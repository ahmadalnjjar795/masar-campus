// Masar Campus server — phase 4 LMS: official accounts (phase 1), real
// courses linked to those accounts (phase 2), secure file uploads for
// lectures and assignment submissions (phase 3), and online quizzes/exams
// tied to courses and accounts (phase 4), and course sections with a
// weekly lecture timetable (phase 5), and in-app notifications with
// private messaging (phase 6, SSE live updates + polling fallback), and
// reports/analytics with documented definitions (phase 7), a question
// bank with random draw (phase 8), and production deployment hardening
// (deployment hardening: /healthz, security headers, HOST env, graceful
// shutdown), bulk account import (phase 9), departments + preset roles
// with capability permissions (phase 10), and attendance with rotating-
// code self check-in and excuse requests (phase 11).
// The old practice/lab portal remains as a clearly labelled demo at /.
// Dependency-free Node >= 22.
import {createServer} from 'node:http';
import {createReadStream, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync, copyFileSync, statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash, randomBytes, randomUUID, timingSafeEqual} from 'node:crypto';
import {tokenHash} from './src/db.mjs';
import {blobConfigured} from './src/blob.mjs';
import {m5Actors} from './src/lab-data.mjs';
import {M5Error, m5Change, m5OpenFile, m5Scoped, m5Seed} from './src/lab-rules.mjs';
import {AuthError, LoginLimiter, ROLE_TO_ACTOR, UserStore, authMessage, generateTemporaryPassword, publicUser} from './src/auth.mjs';
import {LmsError, LmsStore} from './src/lms.mjs';
import {INLINE_EXTENSIONS, formatBytes, magicMatches} from './src/files.mjs';
import {commitImport, importHistory, importTemplateCsv, previewImport, usersExportCsv} from './src/import.mjs';
import {ADMIN_SHELL_ROLES, ROLE_LABEL_AR, can, capabilitiesFor, rolesMatrix} from './src/permissions.mjs';

const base = dirname(fileURLToPath(import.meta.url));
const hostDir = join(base, 'dist', 'hosted');
const pagesDir = join(base, 'src', 'pages');
const types = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4'};
const portalFiles = new Set(['/index.html', '/portal.mjs', '/portal.css', '/manifest.webmanifest', '/sw.js', '/offline.html', '/media/l1.mp4', '/media/l3.mp4', '/media/l1-poster.webp', '/media/l3-poster.webp', ...Array.from({length: 6}, (_, i) => `/media/course-${i + 1}.webp`)]);
const publicFiles = new Set(['/icon-192.png', '/icon-512.png', '/offline.html']);
const pageFiles = {'/setup': 'setup.html', '/login': 'login.html', '/change-password': 'change-password.html', '/admin': 'admin.html', '/app': 'app.html', '/auth.css': 'auth.css', '/auth.js': 'auth.js', '/admin.js': 'admin.js', '/app.js': 'app.js', '/app.css': 'app.css', '/notify.js': 'notify.js', '/notify.css': 'notify.css'};
const SESSION_HOURS = 8;
const sessionSeconds = SESSION_HOURS * 60 * 60;
export const MASAR_VERSION = '19.0.0';
// CSP note: the app still uses a few inline <script> blocks (login,
// change-password, portal bootstrap) and inline style attributes, plus
// Google Fonts, so script/style keep 'unsafe-inline'. Everything else is
// locked to same-origin; object/frame/base/form targets are denied.
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self' https://vercel.com https://*.blob.vercel-storage.com",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
// In production the public origin must be HTTPS (Caddy terminates TLS and
// proxies to this server); plain HTTP would mean insecure session cookies
// and broken origin checks. Localhost is exempt for local testing.
export function productionOriginProblem({origin, nodeEnv} = {}) {
  if (nodeEnv !== 'production') return null;
  if (!origin) return 'MASAR_ORIGIN is not set';
  let url;
  try { url = new URL(origin); } catch { return `MASAR_ORIGIN is not a valid URL: ${origin}`; }
  if (url.protocol === 'https:') return null;
  if (url.protocol === 'http:' && ['localhost', '127.0.0.1', '::1'].includes(url.hostname)) return null;
  return `MASAR_ORIGIN must be https:// in production (got ${origin})`;
}

function savePracticeBackup(dir, state) {
  mkdirSync(dir, {recursive: true, mode: 0o700});
  const active = join(dir, 'practice.json');
  const next = join(dir, 'practice.next');
  writeFileSync(next, JSON.stringify(state, null, 2), {mode: 0o600});
  for (let i = 3; i >= 2; i--) {
    const before = join(dir, `practice.backup-${i - 1}.json`);
    if (existsSync(before)) copyFileSync(before, join(dir, `practice.backup-${i}.json`));
  }
  if (existsSync(active)) copyFileSync(active, join(dir, 'practice.backup-1.json'));
  renameSync(next, active);
}
function loadPracticeState(dir, now) {
  if (!dir || !existsSync(join(dir, 'practice.json'))) return m5Seed(now);
  const s = JSON.parse(readFileSync(join(dir, 'practice.json'), 'utf8'));
  if (!s.term || !Array.isArray(s.sections) || !Array.isArray(s.audit) || !s.quiz) throw Error('Invalid practice data, restore a backup before starting.');
  return s;
}
function sendJson(res, code, payload) {
  res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(payload));
}
function sendError(res, err) {
  if (err instanceof AuthError || err instanceof LmsError) return sendJson(res, err.status, {error: err.code, message: err.message});
  if (err instanceof M5Error) return sendJson(res, err.status, {error: err.message});
  console.error('Masar server error:', err.code || err.name);
  return sendJson(res, 500, {error: 'network', message: 'حدث خطأ في الخادم. حاول مجدداً.'});
}
async function readBody(req, limit = 16384) {
  if (String(req.headers['content-type'] || '').split(';')[0].trim() !== 'application/json') throw new AuthError('field', 415, 'صيغة الطلب غير صالحة.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new AuthError('field', 413, 'حجم الطلب كبير جداً.');
    chunks.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error();
    return parsed;
  } catch { throw new AuthError('field', 400, 'تحقق من الحقول المطلوبة.'); }
}
function sessionCookieValue(req) {
  return (req.headers.cookie || '').split(/;\s*/u).find((x) => /^masar_session=[a-f0-9]{64}$/u.test(x))?.split('=')[1];
}


// Streams a raw-body upload to a temp file inside the files directory,
// hashing as it goes and enforcing the size/quota cap during streaming.
// The whole file is never buffered in memory. On any failure the partial
// temp file is removed. Transport is a raw body (not multipart) with the
// filename in the X-File-Name header (percent-encoded) — simpler and safer
// to parse dependency-free, and XHR gives the client upload progress.
async function streamUpload(req, filesDir, {maxBytes, quotaRemaining}) {
  const cap = Math.min(maxBytes, quotaRemaining);
  const declared = Number(req.headers['content-length']);
  if (Number.isFinite(declared) && declared > cap) {
    throw new LmsError(declared > maxBytes ? 'file_too_large' : 'quota', 413,
      declared > maxBytes
        ? `الملف كبير جداً. الحد الأقصى ${formatBytes(maxBytes)}.`
        : 'تجاوزت حصة تخزين المقرر. احذف ملفات قديمة أو تواصل مع الأدمن لرفع الحصة.');
  }
  mkdirSync(filesDir, {recursive: true, mode: 0o700});
  const tmpPath = join(filesDir, `.upload-${randomUUID()}`);
  const hash = createHash('sha256');
  const out = createWriteStream(tmpPath, {mode: 0o600});
  let size = 0;
  let head = Buffer.alloc(0);
  try {
    for await (const chunk of req) {
      size += chunk.length;
      if (size > cap) {
        throw new LmsError(size > maxBytes ? 'file_too_large' : 'quota', 413,
          size > maxBytes
            ? `الملف كبير جداً. الحد الأقصى ${formatBytes(maxBytes)}.`
            : 'تجاوزت حصة تخزين المقرر. احذف ملفات قديمة أو تواصل مع الأدمن لرفع الحصة.');
      }
      hash.update(chunk);
      if (head.length < 512) head = Buffer.concat([head, chunk]).subarray(0, 512);
      if (!out.write(chunk)) await new Promise((resolveDrain) => out.once('drain', resolveDrain));
    }
    await new Promise((resolveEnd, rejectEnd) => out.end((err) => (err ? rejectEnd(err) : resolveEnd())));
  } catch (err) {
    out.destroy();
    rmSync(tmpPath, {force: true});
    if (err instanceof LmsError) throw err;
    throw new LmsError('upload_failed', 400, 'فشل رفع الملف. تحقق من الاتصال وحاول مجدداً.');
  }
  if (size === 0) {
    rmSync(tmpPath, {force: true});
    throw new LmsError('field', 400, 'الملف فارغ. اختر ملفاً صالحاً وحاول مجدداً.');
  }
  return {tmpPath, size, sha256: hash.digest('hex'), head};
}

// v19 context: everything one request needs. Local mode builds it once
// from the filesystem; the Vercel function builds it per request from the
// Neon transaction (see api/index.mjs). Sessions are keyed by the SHA-256
// hash of the cookie token in both modes, so raw tokens are never stored.
export function makeLocalContext({dataDir, clock = () => Date.now(), origin, loginLimiter, fileLimits, timezone, rng, blob = null, cronSecret = null, setupToken = null} = {}) {
  const dir = dataDir || mkdtempSync(join(tmpdir(), 'masar-auth-'));
  const removedFiles = [];
  const store = new UserStore(dir, {clock});
  const lms = new LmsStore(dir, {
    clock, users: store, fileLimits, timezone, rng,
    onFileRemoved: (file) => removedFiles.push(file),
  });
  return {
    store, lms, practice: loadPracticeState(dataDir, clock()),
    sessions: new Map(), limiter: loginLimiter || new LoginLimiter({clock}),
    dataDir: dir, origin, clock, blob,
    fileMode: blob ? 'blob' : 'local',
    cronSecret, setupToken, removedFiles,
  };
}

export function makeMasarHandler(ctx) {
  const {store, lms, sessions, limiter, clock} = ctx;
  const dataDir = ctx.dataDir || null;
  const origin = ctx.origin;
  let practice = ctx.practice;
  const syncPractice = () => { ctx.practice = practice; };

  function currentUser(req) {
    const token = sessionCookieValue(req);
    const key = token ? tokenHash(token) : null;
    const session = key && sessions.get(key);
    if (!session) return {token, session: null, user: null};
    if (session.ends <= clock()) { sessions.delete(key); return {token, session: null, user: null}; }
    const user = store.byId(session.userId);
    if (!user || user.status !== 'active') { sessions.delete(key); return {token, session: null, user: null}; }
    return {token, session, user};
  }
  function invalidateUserSessions(userId, exceptToken = null) {
    const exceptKey = exceptToken ? tokenHash(exceptToken) : null;
    for (const [key, session] of sessions) {
      if (session.userId === userId && key !== exceptKey) sessions.delete(key);
    }
  }
  function requireUser(req) {
    const {user, token} = currentUser(req);
    if (!user) throw new AuthError('sign_in', 401, authMessage('sign_in'));
    return {user, token};
  }
  function requireReadyUser(req) {
    const auth = requireUser(req);
    if (auth.user.mustChangePassword) throw new AuthError('must_change_password', 403, authMessage('must_change_password'));
    return auth;
  }
  function requireAdmin(req) {
    const auth = requireReadyUser(req);
    if (auth.user.role !== 'admin') throw new AuthError('forbidden', 403, authMessage('forbidden'));
    return auth;
  }
  const landingFor = (user) => ADMIN_SHELL_ROLES.includes(user.role) ? '/admin' : '/app';
  const meView = (user) => ({
    ...publicUser(user),
    roleLabel: ROLE_LABEL_AR[user.role] || user.role,
    capabilities: capabilitiesFor(user.role),
    department: user.departmentId ? (() => {
      const d = lms.departmentById(user.departmentId);
      return d ? {id: d.id, name: d.name, code: d.code} : null;
    })() : null,
  });

  return async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;
      const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
      const correctOrigin = origin
        || `${forwardedProto === 'https' ? 'https' : 'http'}://${req.headers['x-forwarded-host'] || req.headers.host}`;
      const secure = correctOrigin.startsWith('https:');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
      if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      // Health check for Docker/uptime monitors: no auth, no private data.
      if (path === '/healthz' && ['GET', 'HEAD'].includes(req.method)) {
        const payload = JSON.stringify({ok: true, service: 'masar-campus', version: MASAR_VERSION});
        res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(payload)});
        return res.end(req.method === 'HEAD' ? undefined : payload);
      }
      if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)
        && (req.headers.origin !== correctOrigin || req.headers['sec-fetch-site'] === 'cross-site')) {
        throw new AuthError('forbidden', 403, authMessage('forbidden'));
      }
      const setSessionCookie = (value, age) => res.setHeader('Set-Cookie',
        `masar_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`);
      const redirect = (to) => { res.writeHead(302, {Location: to}); res.end(); };
      const serveFile = (file, ext) => {
        let size;
        try { size = statSync(file).size; } catch { throw new AuthError('not_found', 404, 'الصفحة غير موجودة.'); }
        res.setHeader('Content-Type', types[ext]);
        res.writeHead(200, {'Content-Length': size});
        if (req.method === 'HEAD') res.end();
        else createReadStream(file).on('error', () => res.destroy()).pipe(res);
      };

      // ---------- Cron (reminders + pending-upload cleanup) ----------
      if (path === '/api/cron/reminders' && req.method === 'GET') {
        const secret = ctx.cronSecret || '';
        const given = String(req.headers.authorization || '').replace(/^Bearer\s+/u, '');
        const ok = secret && given.length === secret.length
          && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
        if (!ok) throw new AuthError('forbidden', 401, 'غير مصرح.');
        const created = lms.generateReminders();
        const expired = lms.prunePendingUploads();
        for (const pending of expired) {
          ctx.removedFiles.push({storage: 'blob', blobPathname: pending.pathname});
        }
        return sendJson(res, 200, {ok: true, remindersCreated: created, expiredUploads: expired.length});
      }
      // ---------- First-admin setup (one-time, token-guarded) ----------
      if (path === '/api/setup/status' && req.method === 'GET') {
        return sendJson(res, 200, {needsSetup: !store.hasUsers, setupEnabled: !store.hasUsers, tokenRequired: Boolean(ctx.setupToken)});
      }
      if (path === '/api/setup/admin' && req.method === 'POST') {
        if (store.hasUsers) throw new AuthError('forbidden', 403, 'تم إنشاء الحسابات مسبقاً. سجّل الدخول بحساب الأدمن.');
        const input = await readBody(req);
        // Token is required only when one is configured (production).
        // Local first run without a token: the /setup button creates the admin.
        if (ctx.setupToken) {
          const given = String(input.setupToken || '');
          if (given.length !== ctx.setupToken.length
            || !timingSafeEqual(Buffer.from(given), Buffer.from(ctx.setupToken))) {
            throw new AuthError('forbidden', 403, 'رمز الإعداد غير صحيح.');
          }
        }
        const user = store.createUser(
          {name: input.name, username: input.username, role: 'admin', password: input.password, mustChangePassword: false},
          {id: null, username: 'system:setup'});
        store.log('admin.bootstrap', {id: null, username: 'system:setup'}, user);
        store.save();
        return sendJson(res, 201, {user: publicUser(user), redirect: '/login'});
      }

      // ---------- Auth API ----------
      if (path === '/api/auth/status' && req.method === 'GET') {
        return sendJson(res, 200, {hasUsers: store.hasUsers});
      }
      if (path === '/api/auth/login' && req.method === 'POST') {
        const input = await readBody(req);
        const username = typeof input.username === 'string' ? input.username.trim().toLowerCase() : '';
        const key = `${username}|${req.socket?.remoteAddress || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()}`;
        limiter.check(key);
        let user;
        try {
          user = store.authenticate(username, input.password);
        } catch (err) {
          if (err.code === 'invalid_credentials' && limiter.fail(key)) {
            store.log('login.locked', username || 'unknown', store.byUsername(username));
            store.save();
          }
          throw err;
        }
        limiter.succeed(key);
        for (const [key, session] of sessions) if (session.ends <= clock()) sessions.delete(key);
        if (sessions.size >= 5000) throw new AuthError('network', 503, 'الخادم مشغول حالياً. حاول بعد قليل.');
        const token = randomBytes(32).toString('hex');
        sessions.set(tokenHash(token), {userId: user.id, ends: clock() + sessionSeconds * 1000});
        setSessionCookie(token, sessionSeconds);
        return sendJson(res, 200, {
          user: meView(user),
          mustChangePassword: user.mustChangePassword,
          redirect: user.mustChangePassword ? '/change-password' : landingFor(user),
        });
      }
      if (path === '/api/auth/logout' && req.method === 'POST') {
        await readBody(req).catch(() => ({}));
        const token = sessionCookieValue(req);
        if (token) sessions.delete(tokenHash(token));
        setSessionCookie('', 0);
        return sendJson(res, 200, {signedOut: true});
      }
      if (path === '/api/auth/me' && req.method === 'GET') {
        const {user} = requireUser(req);
        return sendJson(res, 200, {user: meView(user)});
      }
      if (path === '/api/auth/change-password' && req.method === 'POST') {
        const {user, token} = requireUser(req);
        const input = await readBody(req);
        store.changeOwnPassword(user, input.currentPassword, input.newPassword);
        invalidateUserSessions(user.id, token);
        return sendJson(res, 200, {user: meView(user), redirect: landingFor(user)});
      }

      // ---------- Admin API ----------
      if (path.startsWith('/api/admin/')) {
        // Phase 10: /api/admin/* is the scoped staff shell. Every route
        // below checks its own capability; admin has them all.
        const {user: admin} = requireReadyUser(req);
        if (!ADMIN_SHELL_ROLES.includes(admin.role)) {
          throw new AuthError('forbidden', 403, authMessage('forbidden'));
        }
        const need = (capability, message) => {
          if (!can(admin, capability)) {
            throw new AuthError('forbidden', 403, message || authMessage('forbidden'));
          }
        };
        if (path === '/api/admin/dashboard' && req.method === 'GET') {
          return sendJson(res, 200, {
            user: meView(admin),
            stats: admin.role === 'department_head' ? null : store.stats(),
            courseStats: lms.stats(),
            departments: lms.listDepartments(admin).departments,
            recentAudit: admin.role === 'admin'
              ? store.audit.slice(-10).reverse()
              : admin.role === 'registrar'
                ? store.audit.filter((e) => e.actor?.id === admin.id).slice(-10).reverse()
                : [],
            recentCourseAudit: admin.role === 'admin'
              ? lms.audit.slice(-20).reverse()
              : lms.audit.filter((e) => e.actor?.id === admin.id).slice(-20).reverse(),
          });
        }
        if (path === '/api/admin/roles' && req.method === 'GET') {
          need('users.view_all', 'صفحة الأدوار والصلاحيات للأدمن وشؤون الطلبة فقط.');
          return sendJson(res, 200, rolesMatrix(store.stats().byRole));
        }
        if (path === '/api/admin/departments' && req.method === 'GET') {
          return sendJson(res, 200, lms.listDepartments(admin));
        }
        if (path === '/api/admin/departments' && req.method === 'POST') {
          need('departments.manage', 'إدارة الأقسام للأدمن فقط.');
          return sendJson(res, 201, {department: lms.createDepartment(admin, await readBody(req))});
        }
        const deptMatch = path.match(/^\/api\/admin\/departments\/([0-9a-f-]{36})$/u);
        if (deptMatch && req.method === 'PATCH') {
          need('departments.manage', 'إدارة الأقسام للأدمن فقط.');
          return sendJson(res, 200, {department: lms.updateDepartment(admin, deptMatch[1], await readBody(req))});
        }
        if (deptMatch && req.method === 'DELETE') {
          need('departments.manage', 'إدارة الأقسام للأدمن فقط.');
          return sendJson(res, 200, lms.deleteDepartment(admin, deptMatch[1]));
        }
        if (path === '/api/admin/audit' && req.method === 'GET') {
          if (!can(admin, 'audit.view') && !can(admin, 'audit.view_own')) {
            throw new AuthError('forbidden', 403, 'سجل النشاط للأدمن (كاملاً) وشؤون الطلبة (إجراءاتها فقط).');
          }
          const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 50));
          const entries = can(admin, 'audit.view')
            ? store.audit : store.audit.filter((e) => e.actor?.id === admin.id);
          return sendJson(res, 200, {audit: entries.slice(-limit).reverse()});
        }
        if (path === '/api/admin/users' && req.method === 'GET') {
          need('users.view_all', 'عرض الحسابات للأدمن وشؤون الطلبة فقط.');
          return sendJson(res, 200, {
            users: store.listUsers({
              q: url.searchParams.get('q') || '',
              role: url.searchParams.get('role') || '',
              status: url.searchParams.get('status') || '',
            }).map((u) => ({
              ...u, roleLabel: ROLE_LABEL_AR[u.role] || u.role,
              department: u.departmentId ? (() => {
                const d = lms.departmentById(u.departmentId);
                return d ? {id: d.id, name: d.name, code: d.code} : null;
              })() : null,
            })),
            departments: lms.listDepartments(admin).departments,
          });
        }
        if (path === '/api/admin/users' && req.method === 'POST') {
          const input = await readBody(req);
          if (input.role === 'student') {
            need('users.create_student', 'إنشاء حسابات الطلاب للأدمن وشؤون الطلبة فقط.');
          } else {
            need('users.create_staff', 'إنشاء حسابات الموظفين والدكاترة والأدمن للأدمن فقط.');
          }
          const departmentId = input.departmentId || null;
          if (departmentId && !lms.departmentById(departmentId)) {
            throw new AuthError('field', 400, 'القسم المختار غير موجود.');
          }
          if (input.role === 'department_head' && !departmentId) {
            throw new AuthError('field', 400, 'حساب رئيس القسم يحتاج اختيار قسمه أولاً. أنشئ القسم من قسم «الأقسام» إن لم يوجد.');
          }
          const generated = input.generate === true || !input.password;
          const password = generated ? generateTemporaryPassword() : input.password;
          const user = store.createUser(
            {name: input.name, username: input.username, role: input.role, password,
              mustChangePassword: true, departmentId},
            admin,
          );
          return sendJson(res, 201, {
            user: publicUser(user),
            ...(generated ? {temporaryPassword: password} : {}),
          });
        }
        // ---- bulk account import (phase 9) ----
        if (path === '/api/admin/users/import/template.csv' && req.method === 'GET') {
          if (!can(admin, 'users.import_students')) {
            throw new AuthError('forbidden', 403, 'الاستيراد الجماعي للأدمن وشؤون الطلبة (طلاب فقط) فقط.');
          }
          res.writeHead(200, {'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="masar-import-template.csv"',
            'Cache-Control': 'private, no-store'});
          return res.end(importTemplateCsv());
        }
        if (path === '/api/admin/users/export.csv' && req.method === 'GET') {
          need('users.view_all', 'تصدير قائمة المستخدمين للأدمن وشؤون الطلبة فقط.');
          store.log('users.export', admin, null, `تصدير قائمة المستخدمين (${store.users.length} حساباً)`);
          store.save();
          res.writeHead(200, {'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': 'attachment; filename="masar-users.csv"',
            'Cache-Control': 'private, no-store'});
          return res.end(usersExportCsv(store, lms));
        }
        if (path === '/api/admin/users/import/history' && req.method === 'GET') {
          if (!can(admin, 'users.import_students')) {
            throw new AuthError('forbidden', 403, 'الاستيراد الجماعي للأدمن وشؤون الطلبة فقط.');
          }
          const history = importHistory(store);
          return sendJson(res, 200, {history: admin.role === 'admin'
            ? history : history.filter((h) => h.by === admin.username)});
        }
        if (path === '/api/admin/users/import/preview' && req.method === 'POST') {
          if (!can(admin, 'users.import_students')) {
            throw new AuthError('forbidden', 403, 'الاستيراد الجماعي للأدمن وشؤون الطلبة (طلاب فقط) فقط.');
          }
          const input = await readBody(req, 3145728);
          const {_rows, ...preview} = previewImport(store, lms, input, admin);
          return sendJson(res, 200, preview);
        }
        if (path === '/api/admin/users/import/commit' && req.method === 'POST') {
          if (!can(admin, 'users.import_students')) {
            throw new AuthError('forbidden', 403, 'الاستيراد الجماعي للأدمن وشؤون الطلبة (طلاب فقط) فقط.');
          }
          const input = await readBody(req, 3145728);
          return sendJson(res, 200, await commitImport(store, lms, admin, input));
        }
        const userMatch = path.match(/^\/api\/admin\/users\/([0-9a-f-]{36})(\/reset-password)?$/u);
        if (userMatch && req.method === 'PATCH' && !userMatch[2]) {
          need('users.edit', 'تعديل الحسابات والأدوار والأقسام للأدمن فقط.');
          const input = await readBody(req);
          if (input.departmentId && !lms.departmentById(input.departmentId)) {
            throw new AuthError('field', 400, 'القسم المختار غير موجود.');
          }
          const targetBefore = store.byId(userMatch[1]);
          const nextRole = input.role || targetBefore?.role;
          const nextDept = input.departmentId !== undefined
            ? input.departmentId : targetBefore?.departmentId;
          if (nextRole === 'department_head' && !nextDept) {
            throw new AuthError('field', 400, 'حساب رئيس القسم يحتاج قسماً مرتبطاً به.');
          }
          const {user, changed} = store.updateUser(admin, userMatch[1], input);
          if (changed.includes('status') && user.status === 'disabled') invalidateUserSessions(user.id);
          if (changed.includes('role')) invalidateUserSessions(user.id);
          return sendJson(res, 200, {user: publicUser(user)});
        }
        if (userMatch && req.method === 'POST' && userMatch[2]) {
          const target = store.byId(userMatch[1]);
          if (!target) throw new AuthError('not_found', 404, authMessage('not_found'));
          if (target.role === 'student') {
            need('users.reset_student_password', 'إعادة تعيين كلمات مرور الطلاب للأدمن وشؤون الطلبة فقط.');
          } else {
            need('users.reset_staff_password', 'إعادة تعيين كلمات مرور الموظفين والدكاترة للأدمن فقط.');
          }
          const input = await readBody(req);
          const generated = input.generate === true || !input.password;
          const password = generated ? generateTemporaryPassword() : input.password;
          const user = store.resetPassword(admin, userMatch[1], password);
          invalidateUserSessions(user.id);
          return sendJson(res, 200, {
            user: publicUser(user),
            ...(generated ? {temporaryPassword: password} : {}),
          });
        }
        if (path === '/api/admin/broadcast/preview' && req.method === 'POST') {
          return sendJson(res, 200, lms.broadcastPreview(admin, await readBody(req)));
        }
        if (path === '/api/admin/broadcast' && req.method === 'POST') {
          return sendJson(res, 200, lms.adminBroadcast(admin, await readBody(req)));
        }
        if (path === '/api/admin/reports' && req.method === 'GET') {
          need('messages.reports', 'بلاغات الرسائل للأدمن فقط.');
          return sendJson(res, 200, lms.listReports(admin));
        }
        const reportMatch = path.match(/^\/api\/admin\/reports\/([0-9a-f-]{36})(\/dismiss)?$/u);
        if (reportMatch && req.method === 'GET' && !reportMatch[2]) {
          need('messages.reports', 'بلاغات الرسائل للأدمن فقط.');
          return sendJson(res, 200, lms.reportDetail(admin, reportMatch[1]));
        }
        if (reportMatch && req.method === 'POST' && reportMatch[2]) {
          need('messages.reports', 'بلاغات الرسائل للأدمن فقط.');
          await readBody(req).catch(() => ({}));
          return sendJson(res, 200, lms.dismissReport(admin, reportMatch[1]));
        }
        // ---- reports & analytics (phase 7); message reports stay above ----
        const analyticsFilters = () => ({
          term: url.searchParams.get('term') || '',
          courseId: url.searchParams.get('courseId') || '',
          sectionId: url.searchParams.get('sectionId') || '',
          status: url.searchParams.get('status') || '',
          from: url.searchParams.get('from') || '',
          to: url.searchParams.get('to') || '',
          studentId: url.searchParams.get('studentId') || '',
        });
        if (path === '/api/admin/analytics' && req.method === 'GET') {
          return sendJson(res, 200, lms.adminReports(admin, analyticsFilters()));
        }
        if (path === '/api/admin/analytics/settings' && req.method === 'PUT') {
          need('system.settings', 'إعدادات النظام للأدمن فقط.');
          return sendJson(res, 200, {settings: lms.setPassThreshold(admin, await readBody(req))});
        }
        if (path === '/api/admin/analytics/transcript' && req.method === 'GET') {
          return sendJson(res, 200, lms.studentTranscript(
            admin, url.searchParams.get('studentId') || ''));
        }
        // ---- attendance reports & policy (phase 11) ----
        if (path === '/api/admin/attendance' && req.method === 'GET') {
          return sendJson(res, 200, lms.attendanceOverview(admin, {
            term: url.searchParams.get('term') || '',
            courseId: url.searchParams.get('courseId') || '',
            sectionId: url.searchParams.get('sectionId') || '',
            departmentId: url.searchParams.get('departmentId') || '',
          }));
        }
        if (path === '/api/admin/attendance/export.csv' && req.method === 'GET') {
          const out = lms.attendanceOverviewCsv(admin, {
            term: url.searchParams.get('term') || '',
            courseId: url.searchParams.get('courseId') || '',
            sectionId: url.searchParams.get('sectionId') || '',
            departmentId: url.searchParams.get('departmentId') || '',
          });
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${out.filename}"`,
            'Cache-Control': 'private, no-store',
          });
          return res.end(out.csv);
        }
        if (path === '/api/admin/attendance/policy' && req.method === 'PUT') {
          need('attendance.policy', 'سياسة الحضور العامة للأدمن فقط.');
          return sendJson(res, 200, {policy: lms.setAbsenceThreshold(admin, await readBody(req))});
        }
        if (path === '/api/admin/attendance/holiday-cancel' && req.method === 'POST') {
          need('attendance.unlock', 'إلغاء محاضرات العطل للأدمن وشؤون الطلبة فقط.');
          return sendJson(res, 200, {report: lms.holidayCancelAttendance(admin, await readBody(req))});
        }
        const analyticsCsv = path.match(
          /^\/api\/admin\/analytics\/export\/(courses|at-risk|teachers|transcript)\.csv$/u);
        if (analyticsCsv && req.method === 'GET') {
          const out = lms.reportCsv(admin, analyticsCsv[1], analyticsFilters());
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${out.filename}"`,
            'Cache-Control': 'private, no-store',
          });
          return res.end(out.csv);
        }
        throw new AuthError('not_found', 404, 'الصفحة غير موجودة.');
      }

      // ---------- LMS courses API (real courses, account-scoped) ----------
      if (path.startsWith('/api/lms/')) {
        const {user} = requireReadyUser(req);
        const body = () => readBody(req, 524288);
        // ---- notifications & messaging (phase 6) ----
        if (path === '/api/lms/events' && req.method === 'GET') {
          // v19 polling endpoint (replaces the SSE stream, which cannot
          // outlive a Vercel Function): the bell polls this every ~20s.
          // Reminder generation is opportunistic here and on notification
          // reads, plus the daily cron sweep.
          lms.generateReminders();
          const latest = lms.listNotifications(user, {limit: 1}).notifications[0] || null;
          return sendJson(res, 200, {
            kind: 'poll', unread: lms.unreadCounts(user.id), latest,
            serverTime: new Date(clock()).toISOString(),
          });
        }
        if (path === '/api/lms/notifications' && req.method === 'GET') {
          return sendJson(res, 200, lms.listNotifications(user, {
            limit: url.searchParams.get('limit') || 50,
            unreadOnly: url.searchParams.get('unread') === '1',
          }));
        }
        if (path === '/api/lms/notifications/read-all' && req.method === 'POST') {
          await body().catch(() => ({}));
          return sendJson(res, 200, lms.markAllNotificationsRead(user));
        }
        if (path === '/api/lms/notifications/read' && req.method === 'DELETE') {
          return sendJson(res, 200, lms.clearReadNotifications(user));
        }
        const notificationMatch = path.match(/^\/api\/lms\/notifications\/([0-9a-f-]{36})(\/read)?$/u);
        if (notificationMatch && req.method === 'POST' && notificationMatch[2]) {
          await body().catch(() => ({}));
          return sendJson(res, 200, lms.markNotificationRead(user, notificationMatch[1]));
        }
        if (notificationMatch && req.method === 'DELETE' && !notificationMatch[2]) {
          return sendJson(res, 200, lms.deleteNotification(user, notificationMatch[1]));
        }
        if (path === '/api/lms/notification-preferences' && req.method === 'GET') {
          return sendJson(res, 200, lms.notificationPreferences(user));
        }
        if (path === '/api/lms/notification-preferences' && req.method === 'PUT') {
          return sendJson(res, 200, lms.setNotificationPreferences(user, await body()));
        }
        if (path === '/api/lms/messages/contacts' && req.method === 'GET') {
          return sendJson(res, 200, lms.listContacts(user, {q: url.searchParams.get('q') || ''}));
        }
        if (path === '/api/lms/messages/conversations' && req.method === 'GET') {
          return sendJson(res, 200, lms.listConversations(user, {q: url.searchParams.get('q') || ''}));
        }
        if (path === '/api/lms/messages/conversations' && req.method === 'POST') {
          return sendJson(res, 201, lms.startConversation(user, await body()));
        }
        if (path === '/api/lms/messages/blocks' && req.method === 'GET') {
          return sendJson(res, 200, lms.listBlocks(user));
        }
        if (path === '/api/lms/messages/blocks' && req.method === 'POST') {
          return sendJson(res, 200, lms.blockUser(user, await body()));
        }
        const blockMatch = path.match(/^\/api\/lms\/messages\/blocks\/([0-9a-f-]{36})$/u);
        if (blockMatch && req.method === 'DELETE') {
          return sendJson(res, 200, lms.unblockUser(user, blockMatch[1]));
        }
        const conversationMatch = path.match(/^\/api\/lms\/messages\/conversations\/([0-9a-f-]{36})(\/messages)?$/u);
        if (conversationMatch && req.method === 'GET' && !conversationMatch[2]) {
          return sendJson(res, 200, lms.getConversation(user, conversationMatch[1]));
        }
        if (conversationMatch && req.method === 'POST' && conversationMatch[2]) {
          return sendJson(res, 201, lms.sendMessage(user, conversationMatch[1], await body()));
        }
        const reportMsgMatch = path.match(/^\/api\/lms\/messages\/([0-9a-f-]{36})\/report$/u);
        if (reportMsgMatch && req.method === 'POST') {
          return sendJson(res, 201, lms.reportMessage(user, reportMsgMatch[1], await body()));
        }
        if (path === '/api/lms/dashboard' && req.method === 'GET') {
          return sendJson(res, 200, {user: meView(user), ...lms.dashboard(user)});
        }
        // ---- student progress & unofficial transcript (phase 7) ----
        if (path === '/api/lms/progress' && req.method === 'GET') {
          return sendJson(res, 200, lms.studentProgress(user));
        }
        if (path === '/api/lms/progress/transcript.csv' && req.method === 'GET') {
          const out = lms.transcriptCsv(user, user.id);
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${out.filename}"`,
            'Cache-Control': 'private, no-store',
          });
          return res.end(out.csv);
        }
        if (path === '/api/lms/timetable' && req.method === 'GET') {
          return sendJson(res, 200, lms.timetable(user, {
            day: url.searchParams.get('day') ?? '',
            courseId: url.searchParams.get('courseId') || '',
            teacherId: url.searchParams.get('teacherId') || '',
            room: url.searchParams.get('room') || '',
            q: url.searchParams.get('q') || '',
          }));
        }
        if (path === '/api/lms/timetable.ics' && req.method === 'GET') {
          res.writeHead(200, {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': 'attachment; filename="masar-timetable.ics"',
            'Cache-Control': 'private, no-store',
          });
          return res.end(lms.timetableIcs(user));
        }
        if (path === '/api/lms/courses' && req.method === 'GET') {
          return sendJson(res, 200, {
            courses: lms.listCourses(user, {
              q: url.searchParams.get('q') || '',
              term: url.searchParams.get('term') || '',
              status: url.searchParams.get('status') || '',
              teacherId: url.searchParams.get('teacherId') || '',
              departmentId: url.searchParams.get('departmentId') || '',
            }),
            departments: ['admin', 'registrar', 'department_head'].includes(user.role)
              ? lms.listDepartments(user).departments : [],
            terms: lms.terms(user),
          });
        }
        if (path === '/api/lms/courses' && req.method === 'POST') {
          return sendJson(res, 201, {course: lms.createCourse(user, await body())});
        }
        // ---- question bank (phase 8) ----
        const qbankMatch = path.match(
          /^\/api\/lms\/courses\/([0-9a-f-]{36})\/question-bank(?:\/(questions|categories|bulk|import|export))?$/u);
        if (qbankMatch) {
          const [, courseId, sub] = qbankMatch;
          if (!sub && req.method === 'GET') {
            return sendJson(res, 200, lms.listQuestionBank(user, courseId, {
              q: url.searchParams.get('q') || '',
              categoryId: url.searchParams.get('categoryId') || '',
              type: url.searchParams.get('type') || '',
              difficulty: url.searchParams.get('difficulty') || '',
              tag: url.searchParams.get('tag') || '',
              includeArchived: url.searchParams.get('includeArchived') || '',
            }));
          }
          if (sub === 'questions' && req.method === 'POST') {
            return sendJson(res, 201, {question: lms.createBankQuestion(user, courseId, await body())});
          }
          if (sub === 'categories' && req.method === 'POST') {
            return sendJson(res, 201, {category: lms.createQuestionCategory(user, courseId, await body())});
          }
          if (sub === 'bulk' && req.method === 'POST') {
            return sendJson(res, 200, lms.bulkBankQuestions(user, courseId, await body()));
          }
          if (sub === 'import' && req.method === 'POST') {
            return sendJson(res, 200, {report: lms.importQuestionBank(
              user, courseId, await readBody(req, 2097152))});
          }
          if (sub === 'export' && req.method === 'GET') {
            const out = lms.exportQuestionBank(user, courseId, {
              format: url.searchParams.get('format') || 'gift',
              categoryId: url.searchParams.get('categoryId') || null,
            });
            res.writeHead(200, {
              'Content-Type': out.contentType,
              'Content-Disposition': `attachment; filename="${out.filename}"`,
              'Cache-Control': 'private, no-store',
            });
            return res.end(out.text);
          }
        }
        const bankQuestionMatch = path.match(
          /^\/api\/lms\/bank-questions\/([0-9a-f-]{36})(?:\/(duplicate|copy))?$/u);
        if (bankQuestionMatch) {
          const [, questionId, sub] = bankQuestionMatch;
          if (!sub && req.method === 'PATCH') {
            return sendJson(res, 200, {question: lms.updateBankQuestion(user, questionId, await body())});
          }
          if (!sub && req.method === 'DELETE') {
            return sendJson(res, 200, lms.deleteBankQuestion(user, questionId));
          }
          if (sub === 'duplicate' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 201, {question: lms.duplicateBankQuestion(user, questionId)});
          }
          if (sub === 'copy' && req.method === 'POST') {
            return sendJson(res, 201, {question: lms.copyBankQuestionToCourse(user, questionId, await body())});
          }
        }
        const qCategoryMatch = path.match(/^\/api\/lms\/question-categories\/([0-9a-f-]{36})$/u);
        if (qCategoryMatch) {
          if (req.method === 'PATCH') {
            return sendJson(res, 200, {category: lms.updateQuestionCategory(user, qCategoryMatch[1], await body())});
          }
          if (req.method === 'DELETE') {
            const input = await body().catch(() => ({}));
            return sendJson(res, 200, lms.deleteQuestionCategory(user, qCategoryMatch[1], input));
          }
        }
        const courseMatch = path.match(/^\/api\/lms\/courses\/([0-9a-f-]{36})(?:\/(teachers|teachers\/remove|enroll|announcements|resources|assignments|grade-items|gradebook|quizzes|sections|message-students|analytics|analytics\.csv))?$/u);
        if (courseMatch) {
          const [, courseId, sub] = courseMatch;
          if (!sub && req.method === 'GET') return sendJson(res, 200, lms.courseDetail(user, courseId));
          if (!sub && req.method === 'PATCH') return sendJson(res, 200, {course: lms.updateCourse(user, courseId, await body())});
          if (sub === 'gradebook' && req.method === 'GET') return sendJson(res, 200, lms.gradebook(user, courseId));
          if (sub === 'analytics' && req.method === 'GET') {
            return sendJson(res, 200, lms.courseAnalytics(user, courseId));
          }
          if (sub === 'analytics.csv' && req.method === 'GET') {
            const out = lms.courseProgressCsv(user, courseId);
            res.writeHead(200, {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': `attachment; filename="${out.filename}"`,
              'Cache-Control': 'private, no-store',
            });
            return res.end(out.csv);
          }
          if (sub === 'teachers' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {course: lms.assignTeacher(user, courseId, input.username, input)});
          }
          if (sub === 'sections' && req.method === 'GET') {
            return sendJson(res, 200, lms.listSections(user, courseId));
          }
          if (sub === 'sections' && req.method === 'POST') {
            return sendJson(res, 201, {section: lms.createSection(user, courseId, await body())});
          }
          if (sub === 'teachers/remove' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {course: lms.removeTeacher(user, courseId, input.teacherId)});
          }
          if (sub === 'enroll' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {report: lms.enrollStudents(user, courseId, input.usernames, input)});
          }
          if (sub === 'announcements' && req.method === 'POST') {
            return sendJson(res, 201, {announcement: lms.addAnnouncement(user, courseId, await body())});
          }
          if (sub === 'resources' && req.method === 'POST') {
            return sendJson(res, 201, {resource: lms.addResource(user, courseId, await body())});
          }
          if (sub === 'assignments' && req.method === 'POST') {
            return sendJson(res, 201, {assignment: lms.createAssignment(user, courseId, await body())});
          }
          if (sub === 'quizzes' && req.method === 'POST') {
            return sendJson(res, 201, {quiz: lms.createQuiz(user, courseId, await body())});
          }
          if (sub === 'grade-items' && req.method === 'POST') {
            return sendJson(res, 201, {gradeItem: lms.createGradeItem(user, courseId, await body())});
          }
          if (sub === 'message-students' && req.method === 'POST') {
            return sendJson(res, 200, lms.messageCourseStudents(user, courseId, await body()));
          }
        }
        const enrollmentMatch = path.match(/^\/api\/lms\/courses\/([0-9a-f-]{36})\/enrollments\/([0-9a-f-]{36})\/(status|transfer)$/u);
        if (enrollmentMatch && req.method === 'POST') {
          const input = await body();
          if (enrollmentMatch[3] === 'transfer') {
            return sendJson(res, 200, {enrollment: lms.transferStudent(
              user, enrollmentMatch[1], enrollmentMatch[2], input.sectionId, input)});
          }
          return sendJson(res, 200, {enrollment: lms.setEnrollmentStatus(
            user, enrollmentMatch[1], enrollmentMatch[2], input.status, input)});
        }
        // ---- sections & meetings (phase 5) ----
        const sectionMatch = path.match(/^\/api\/lms\/sections\/([0-9a-f-]{36})(?:\/(teachers|teachers\/remove|assistants|assistants\/remove|meetings))?$/u);
        if (sectionMatch) {
          const [, sectionId, sub] = sectionMatch;
          if (!sub && req.method === 'PATCH') {
            return sendJson(res, 200, {section: lms.updateSection(user, sectionId, await body())});
          }
          if (sub === 'teachers' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {section: lms.assignSectionTeacher(user, sectionId, input.username, input)});
          }
          if (sub === 'teachers/remove' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {section: lms.removeSectionTeacher(user, sectionId, input.teacherId)});
          }
          if (sub === 'assistants' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {section: lms.assignSectionAssistant(user, sectionId, input.username)});
          }
          if (sub === 'assistants/remove' && req.method === 'POST') {
            const input = await body();
            return sendJson(res, 200, {section: lms.removeSectionAssistant(user, sectionId, input.assistantId)});
          }
          if (sub === 'meetings' && req.method === 'POST') {
            return sendJson(res, 201, {section: lms.addMeeting(user, sectionId, await body())});
          }
        }
        const meetingMatch = path.match(/^\/api\/lms\/sections\/([0-9a-f-]{36})\/meetings\/([0-9a-f-]{36})$/u);
        if (meetingMatch) {
          if (req.method === 'PATCH') {
            return sendJson(res, 200, {section: lms.updateMeeting(user, meetingMatch[1], meetingMatch[2], await body())});
          }
          if (req.method === 'DELETE') {
            return sendJson(res, 200, {section: lms.deleteMeeting(user, meetingMatch[1], meetingMatch[2])});
          }
        }
        const assignmentMatch = path.match(/^\/api\/lms\/assignments\/([0-9a-f-]{36})(?:\/(submit|submissions))?$/u);
        if (assignmentMatch) {
          const [, assignmentId, sub] = assignmentMatch;
          if (!sub && req.method === 'PATCH') return sendJson(res, 200, {assignment: lms.updateAssignment(user, assignmentId, await body())});
          if (sub === 'submit' && req.method === 'POST') return sendJson(res, 200, {submission: lms.submitAssignment(user, assignmentId, await body())});
          if (sub === 'submissions' && req.method === 'GET') return sendJson(res, 200, lms.listSubmissions(user, assignmentId));
        }
        const submissionMatch = path.match(/^\/api\/lms\/submissions\/([0-9a-f-]{36})\/grade$/u);
        if (submissionMatch && req.method === 'POST') {
          return sendJson(res, 200, {submission: lms.gradeSubmission(user, submissionMatch[1], await body())});
        }
        const gradeItemMatch = path.match(/^\/api\/lms\/grade-items\/([0-9a-f-]{36})\/scores$/u);
        if (gradeItemMatch && req.method === 'POST') {
          return sendJson(res, 200, lms.setGradeScore(user, gradeItemMatch[1], await body()));
        }


        // ---- quizzes (phase 4) ----
        const quizMatch = path.match(/^\/api\/lms\/quizzes\/([0-9a-f-]{36})(?:\/(duplicate|preview|attempts|results|results\.csv|copy-to-bank))?$/u);
        if (quizMatch) {
          const [, quizId, sub] = quizMatch;
          if (!sub && req.method === 'GET') return sendJson(res, 200, lms.quizDetail(user, quizId));
          if (!sub && req.method === 'PATCH') return sendJson(res, 200, {quiz: lms.updateQuiz(user, quizId, await body())});
          if (!sub && req.method === 'DELETE') return sendJson(res, 200, lms.deleteQuiz(user, quizId));
          if (sub === 'duplicate' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 201, {quiz: lms.duplicateQuiz(user, quizId)});
          }
          if (sub === 'preview' && req.method === 'GET') return sendJson(res, 200, lms.previewQuiz(user, quizId));
          if (sub === 'copy-to-bank' && req.method === 'POST') {
            return sendJson(res, 201, {report: lms.copyQuizToBank(user, quizId, await body())});
          }
          if (sub === 'attempts' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 201, lms.startAttempt(user, quizId));
          }
          if (sub === 'results' && req.method === 'GET') return sendJson(res, 200, lms.quizResults(user, quizId));
          if (sub === 'results.csv' && req.method === 'GET') {
            const csv = lms.quizResultsCsv(user, quizId);
            res.writeHead(200, {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': `attachment; filename="quiz-results-${quizId}.csv"`,
              'Cache-Control': 'private, no-store',
            });
            return res.end(csv);
          }
        }
        const attemptMatch = path.match(/^\/api\/lms\/attempts\/([0-9a-f-]{36})(?:\/(answers|submit|grade-essay))?$/u);
        if (attemptMatch) {
          const [, attemptId, sub] = attemptMatch;
          if (!sub && req.method === 'GET') return sendJson(res, 200, lms.getAttempt(user, attemptId));
          if (sub === 'answers' && req.method === 'POST') {
            return sendJson(res, 200, lms.saveAnswer(user, attemptId, await body()));
          }
          if (sub === 'submit' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 200, lms.submitAttempt(user, attemptId));
          }
          if (sub === 'grade-essay' && req.method === 'POST') {
            return sendJson(res, 200, {attempt: lms.gradeEssay(user, attemptId, await body())});
          }
        }

        // ---- attendance (phase 11) ----
        const courseAttendanceMatch = path.match(
          /^\/api\/lms\/courses\/([0-9a-f-]{36})\/attendance(\/policy)?$/u);
        if (courseAttendanceMatch && req.method === 'GET' && !courseAttendanceMatch[2]) {
          return sendJson(res, 200, lms.attendanceCourse(user, courseAttendanceMatch[1]));
        }
        if (courseAttendanceMatch && req.method === 'PUT' && courseAttendanceMatch[2]) {
          return sendJson(res, 200,
            lms.setCourseAbsenceThreshold(user, courseAttendanceMatch[1], await body()));
        }
        const sectionAttendanceMatch = path.match(
          /^\/api\/lms\/sections\/([0-9a-f-]{36})\/attendance\/(sessions|adhoc|register|register\.csv)$/u);
        if (sectionAttendanceMatch && req.method === 'POST'
          && sectionAttendanceMatch[2] === 'sessions') {
          return sendJson(res, 200,
            lms.openAttendanceSession(user, sectionAttendanceMatch[1], await body()));
        }
        if (sectionAttendanceMatch && req.method === 'POST'
          && sectionAttendanceMatch[2] === 'adhoc') {
          return sendJson(res, 201,
            lms.createAdhocSession(user, sectionAttendanceMatch[1], await body()));
        }
        if (sectionAttendanceMatch && req.method === 'GET'
          && sectionAttendanceMatch[2] === 'register') {
          return sendJson(res, 200, lms.attendanceRegister(user, sectionAttendanceMatch[1]));
        }
        if (sectionAttendanceMatch && req.method === 'GET'
          && sectionAttendanceMatch[2] === 'register.csv') {
          const out = lms.attendanceRegisterCsv(user, sectionAttendanceMatch[1]);
          res.writeHead(200, {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${out.filename}"`,
            'Cache-Control': 'private, no-store',
          });
          return res.end(out.csv);
        }
        const sessionMatch = path.match(
          /^\/api\/lms\/attendance\/sessions\/([0-9a-f-]{36})(?:\/(mark|cancel|uncancel|unlock|checkin|checkin\/open|checkin\/code|checkin\/close|excuse))?$/u);
        if (sessionMatch) {
          const sessionId = sessionMatch[1];
          const sub = sessionMatch[2];
          if (!sub && req.method === 'GET') {
            return sendJson(res, 200, lms.getAttendanceSession(user, sessionId));
          }
          if (sub === 'mark' && req.method === 'POST') {
            return sendJson(res, 200, lms.markAttendance(user, sessionId, await body()));
          }
          if (sub === 'cancel' && req.method === 'POST') {
            return sendJson(res, 200,
              lms.cancelAttendanceSession(user, sessionId, await body()));
          }
          if (sub === 'uncancel' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 200, lms.uncancelAttendanceSession(user, sessionId));
          }
          if (sub === 'unlock' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 200, lms.unlockAttendanceSession(user, sessionId));
          }
          if (sub === 'checkin/open' && req.method === 'POST') {
            return sendJson(res, 200, lms.openCheckin(user, sessionId, await body()));
          }
          if (sub === 'checkin/code' && req.method === 'GET') {
            return sendJson(res, 200, lms.checkinCode(user, sessionId));
          }
          if (sub === 'checkin/close' && req.method === 'POST') {
            await body().catch(() => ({}));
            return sendJson(res, 200, lms.closeCheckin(user, sessionId));
          }
          if (sub === 'checkin' && req.method === 'POST') {
            return sendJson(res, 200, lms.studentCheckin(user, sessionId, await body()));
          }
          if (sub === 'excuse' && req.method === 'POST') {
            return sendJson(res, 201, lms.submitExcuse(user, sessionId, await body()));
          }
        }
        const excuseMatch = path.match(
          /^\/api\/lms\/attendance\/excuses\/([0-9a-f-]{36})\/decide$/u);
        if (excuseMatch && req.method === 'POST') {
          return sendJson(res, 200, lms.decideExcuse(user, excuseMatch[1], await body()));
        }

        // ---- files: direct-to-Blob in production, raw-body locally ----
        // POST with a JSON body {name, size, title?, description?} starts
        // an upload: permissions/quota are checked, and the response tells
        // the browser either to PUT straight to private Blob storage with
        // a presigned URL (then POST /api/lms/uploads/<id>/complete), or
        // (local dev fallback) to re-POST the raw bytes as before.
        const isJsonRequest = String(req.headers['content-type'] || '')
          .split(';')[0].trim() === 'application/json';
        const startUpload = async (authorize, meta = {}) => {
          const input = await body();
          const context = authorize(input.name);
          if (ctx.fileMode === 'unconfigured') {
            throw new LmsError('upload_failed', 503, 'تخزين الملفات غير مهيأ بعد. أنشئ مخزن Vercel Blob خاصاً واربطه بالمشروع ثم أعد النشر (راجع VERCEL-DEPLOY-AR.md).');
          }
          if (ctx.fileMode !== 'blob' || !ctx.blob) {
            // Still validate size/quota now so the UI fails fast.
            lms.reserveUpload(user, context, {size: input.size, ...meta});
            lms.discardPendingUpload(lms.data.pendingUploads.at(-1).id);
            return {mode: 'local'};
          }
          const pending = lms.reserveUpload(user, context, {
            size: input.size,
            title: input.title ?? meta.title ?? '',
            description: input.description ?? meta.description ?? '',
          });
          try {
            const signed = await ctx.blob.authorizeUpload({
              pathname: pending.pathname, ext: pending.ext, size: pending.size,
            });
            return {
              mode: 'blob', uploadId: pending.id,
              presignedUrl: signed.presignedUrl, contentType: signed.contentType,
              expiresAt: signed.expiresAt,
            };
          } catch (err) {
            lms.discardPendingUpload(pending.id);
            console.error('Blob authorize failed:', err.code || err.name);
            throw new LmsError('upload_failed', 502, 'تعذّر تجهيز رفع الملف إلى التخزين. حاول مجدداً.');
          }
        };
        const handleRawUpload = async (context, meta) => {
          if (ctx.fileMode === 'unconfigured') {
            throw new LmsError('upload_failed', 503, 'تخزين الملفات غير مهيأ بعد. أنشئ مخزن Vercel Blob خاصاً واربطه بالمشروع ثم أعد النشر (راجع VERCEL-DEPLOY-AR.md).');
          }
          if (ctx.fileMode === 'blob') {
            throw new LmsError('upload_failed', 400, 'رفع الملفات يتم مباشرة إلى التخزين. حدّث الصفحة وحاول مجدداً.');
          }
          const uploaded = await streamUpload(req, lms.filesDir, context);
          try {
            if (!magicMatches(context.ext, uploaded.head)) {
              throw new LmsError('file_type', 415,
                'محتوى الملف لا يطابق نوعه المعلن، فتم رفضه لأسباب أمنية. تأكد أن الملف سليم وحاول مجدداً.');
            }
            const storedName = randomUUID();
            const finalPath = join(lms.filesDir, storedName);
            renameSync(uploaded.tmpPath, finalPath);
            try {
              return lms.registerUploadedFile(user, context, {
                storedName, size: uploaded.size, sha256: uploaded.sha256, ...meta,
              });
            } catch (err) {
              rmSync(finalPath, {force: true});
              throw err;
            }
          } catch (err) {
            rmSync(uploaded.tmpPath, {force: true});
            throw err;
          }
        };
        const completeMatch = path.match(/^\/api\/lms\/uploads\/([0-9a-f-]{36})\/complete$/u);
        if (completeMatch && req.method === 'POST') {
          await body().catch(() => ({}));
          if (ctx.fileMode !== 'blob' || !ctx.blob) {
            throw new LmsError('upload_failed', 400, 'إكمال الرفع المباشر غير متاح في الوضع المحلي.');
          }
          const pending = lms.pendingUploadFor(user, completeMatch[1]);
          let verified;
          try {
            verified = await ctx.blob.verifyUpload(pending.pathname);
          } catch {
            throw new LmsError('upload_failed', 400, 'لم يصل الملف إلى التخزين بعد. أعد رفع الملف.');
          }
          if (!magicMatches(pending.ext, verified.head)) {
            lms.discardPendingUpload(pending.id);
            ctx.removedFiles.push({storage: 'blob', blobPathname: pending.pathname});
            throw new LmsError('file_type', 415,
              'محتوى الملف لا يطابق نوعه المعلن، فتم رفضه لأسباب أمنية. تأكد أن الملف سليم وحاول مجدداً.');
          }
          try {
            const result = lms.completePendingUpload(user, pending, {
              size: verified.size, etag: verified.etag,
            });
            return sendJson(res, pending.kind === 'submission' ? 200 : 201, result);
          } catch (err) {
            lms.discardPendingUpload(pending.id);
            ctx.removedFiles.push({storage: 'blob', blobPathname: pending.pathname});
            throw err;
          }
        }
        const lectureUpload = path.match(/^\/api\/lms\/courses\/([0-9a-f-]{36})\/files$/u);
        if (lectureUpload && req.method === 'POST' && isJsonRequest) {
          return sendJson(res, 200, await startUpload(
            (name) => lms.authorizeLectureUpload(user, lectureUpload[1], name)));
        }
        if (lectureUpload && req.method === 'POST') {
          const context = lms.authorizeLectureUpload(user, lectureUpload[1], req.headers['x-file-name']);
          const result = await handleRawUpload(context, {
            title: url.searchParams.get('title') || '',
            description: url.searchParams.get('description') || '',
          });
          return sendJson(res, 201, result);
        }
        const submissionUpload = path.match(/^\/api\/lms\/assignments\/([0-9a-f-]{36})\/submission-file$/u);
        if (submissionUpload && req.method === 'POST' && isJsonRequest) {
          return sendJson(res, 200, await startUpload(
            (name) => lms.authorizeSubmissionUpload(user, submissionUpload[1], name)));
        }
        if (submissionUpload && req.method === 'POST') {
          const context = lms.authorizeSubmissionUpload(user, submissionUpload[1], req.headers['x-file-name']);
          const result = await handleRawUpload(context, {});
          return sendJson(res, 200, result);
        }
        if (submissionUpload && req.method === 'DELETE') {
          return sendJson(res, 200, lms.removeSubmissionFile(user, submissionUpload[1]));
        }
        const excuseUpload = path.match(
          /^\/api\/lms\/attendance\/excuses\/([0-9a-f-]{36})\/file$/u);
        if (excuseUpload && req.method === 'POST' && isJsonRequest) {
          return sendJson(res, 200, await startUpload(
            (name) => lms.authorizeExcuseUpload(user, excuseUpload[1], name)));
        }
        if (excuseUpload && req.method === 'POST') {
          const context = lms.authorizeExcuseUpload(user, excuseUpload[1],
            req.headers['x-file-name']);
          const result = await handleRawUpload(context, {});
          return sendJson(res, 201, result);
        }
        const fileMatch = path.match(/^\/api\/lms\/files\/([0-9a-f-]{36})(\/download)?$/u);
        if (fileMatch && req.method === 'DELETE' && !fileMatch[2]) {
          return sendJson(res, 200, lms.deleteLectureFile(user, fileMatch[1]));
        }
        if (fileMatch && fileMatch[2] && ['GET', 'HEAD'].includes(req.method)) {
          const {file, path: filePath} = lms.fileForDownload(user, fileMatch[1]);
          if (file.storage === 'blob' || file.blobPathname) {
            if (!ctx.blob) throw new LmsError('not_found', 404, 'الملف غير متاح حالياً. تواصل مع الأدمن.');
            const signedUrl = await ctx.blob.signedDownloadUrl(file.blobPathname);
            res.writeHead(302, {Location: signedUrl, 'Cache-Control': 'private, no-store'});
            return res.end();
          }
          let size;
          try { size = statSync(filePath).size; } catch {
            throw new LmsError('not_found', 404, 'الملف غير موجود على الخادم. تواصل مع الأدمن.');
          }
          const inline = url.searchParams.get('inline') === '1' && INLINE_EXTENSIONS.has(file.ext);
          const fallback = file.name.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '');
          res.setHeader('Content-Type', file.mime);
          res.setHeader('Content-Disposition',
            `${inline ? 'inline' : 'attachment'}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(file.name)}`);
          res.setHeader('X-Content-Type-Options', 'nosniff');
          if (inline) res.setHeader('Content-Security-Policy', 'sandbox');
          res.setHeader('Cache-Control', 'private, no-store');
          res.setHeader('Accept-Ranges', 'bytes');
          const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/u);
          if (range) {
            const start = Number(range[1]);
            const end = range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
            if (start > end || start >= size) {
              res.writeHead(416, {'Content-Range': `bytes */${size}`});
              return res.end();
            }
            res.writeHead(206, {'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1});
            if (req.method === 'HEAD') return res.end();
            return createReadStream(filePath, {start, end}).on('error', () => res.destroy()).pipe(res);
          }
          res.writeHead(200, {'Content-Length': size});
          if (req.method === 'HEAD') return res.end();
          return createReadStream(filePath).on('error', () => res.destroy()).pipe(res);
        }
        throw new AuthError('not_found', 404, 'الصفحة غير موجودة.');
      }

      // ---------- Practice/lab API (demo data, role comes from the account) ----------
      if (path.startsWith('/api/demo/')) {
        if (path === '/api/demo/session' || path === '/api/demo/logout') {
          // Open role selection is gone in server mode; logout is the auth logout.
          if (path === '/api/demo/logout' && req.method === 'POST') {
            await readBody(req).catch(() => ({}));
            const token = sessionCookieValue(req);
            if (token) sessions.delete(tokenHash(token));
            setSessionCookie('', 0);
            return sendJson(res, 200, {signedOut: true});
          }
          throw new AuthError('forbidden', 403, 'اختيار الدور غير متاح. سجّل الدخول بحسابك الرسمي.');
        }
        const {user} = requireReadyUser(req);
        const actor = m5Actors[ROLE_TO_ACTOR[user.role]];
        if (path === '/api/demo/state' && req.method === 'GET') {
          return sendJson(res, 200, m5Scoped(practice, actor));
        }
        if (path === '/api/demo/action' && req.method === 'POST') {
          const input = await readBody(req);
          const next = m5Change(practice, actor, input, {now: clock()});
          if (dataDir && ctx.fileMode === 'local') savePracticeBackup(dataDir, next);
          practice = next; syncPractice();
          return sendJson(res, 200, m5Scoped(practice, actor));
        }
        const file = path.match(/^\/api\/demo\/file\/([a-z0-9-]{1,64})$/u);
        if (file && req.method === 'GET') return sendJson(res, 200, m5OpenFile(practice, actor, file[1]));
        throw new AuthError('not_found', 404, 'الصفحة غير موجودة.');
      }

      // ---------- Pages & static files ----------
      if (!['GET', 'HEAD'].includes(req.method)) throw new AuthError('not_found', 404, 'الصفحة غير موجودة.');
      const {user} = currentUser(req);

      if (path === '/setup') {
        if (store.hasUsers) return redirect('/login');
        return serveFile(join(pagesDir, 'setup.html'), 'html');
      }
      if (path === '/login') {
        if (user && !user.mustChangePassword) return redirect(landingFor(user));
        if (user) return redirect('/change-password');
        return serveFile(join(pagesDir, 'login.html'), 'html');
      }
      if (path === '/change-password') {
        if (!user) return redirect('/login');
        return serveFile(join(pagesDir, 'change-password.html'), 'html');
      }
      if (path === '/admin') {
        if (!user) return redirect('/login');
        if (user.mustChangePassword) return redirect('/change-password');
        if (!ADMIN_SHELL_ROLES.includes(user.role)) {
          res.writeHead(403, {'Content-Type': 'text/html; charset=utf-8'});
          return res.end('<!doctype html><html lang="ar" dir="rtl"><meta charset="UTF-8"><title>غير مصرح</title><body style="font-family:system-ui;padding:2rem"><h1>403 — لوحة التحكم للإدارة وشؤون الطلبة ورؤساء الأقسام</h1><p>حسابك لا يملك صلاحية دخول لوحة التحكم.</p><p><a href="/app">العودة إلى مقرراتي</a></p></body></html>');
        }
        return serveFile(join(pagesDir, 'admin.html'), 'html');
      }
      if (path === '/app') {
        if (!user) return redirect('/login');
        if (user.mustChangePassword) return redirect('/change-password');
        return serveFile(join(pagesDir, 'app.html'), 'html');
      }
      if (pageFiles[path] && !['/setup', '/login', '/change-password', '/admin', '/app'].includes(path)) {
        const ext = pageFiles[path].split('.').at(-1);
        return serveFile(join(pagesDir, pageFiles[path]), ext);
      }
      if (publicFiles.has(path)) {
        return serveFile(join(hostDir, path), path.split('.').at(-1));
      }
      if (path === '/' || portalFiles.has(path)) {
        if (!user) return redirect('/login');
        if (user.mustChangePassword) return redirect('/change-password');
        let file = path === '/'
          ? (existsSync(join(pagesDir, 'portal.html')) ? join(pagesDir, 'portal.html') : join(hostDir, 'index.html'))
          : join(hostDir, path);
        const ext = file.split('.').at(-1);
        if (['mjs', 'css'].includes(ext)) {
          res.setHeader('Vary', 'Accept-Encoding');
          if (/(?:^|,\s*)gzip(?:\s*,|$)/i.test(req.headers['accept-encoding'] || '') && existsSync(file + '.gz')) {
            file += '.gz';
            res.setHeader('Content-Encoding', 'gzip');
          }
        }
        if (ext === 'mp4') {
          let size;
          try { size = statSync(file).size; } catch { throw new AuthError('not_found', 404, 'الملف غير موجود.'); }
          res.setHeader('Content-Type', types.mp4);
          res.setHeader('Accept-Ranges', 'bytes');
          const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/u);
          if (range) {
            const start = Number(range[1]);
            const end = range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
            if (start > end || start >= size) { res.writeHead(416, {'Content-Range': `bytes */${size}`}); return res.end(); }
            res.writeHead(206, {'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1});
            if (req.method === 'HEAD') return res.end();
            return createReadStream(file, {start, end}).on('error', () => res.destroy()).pipe(res);
          }
        }
        return serveFile(file, ext);
      }
      throw new AuthError('not_found', 404, 'الصفحة غير موجودة.');
    } catch (err) {
      if (res.headersSent) { res.destroy(); return; }
      sendError(res, err);
    } finally {
      syncPractice();
    }
  };
}

// Local development / test server (filesystem fallback). Production runs
// the same handler inside a Vercel Function — see api/index.mjs.
export function makeMasarServer(options = {}) {
  const ctx = makeLocalContext(options);
  const handler = makeMasarHandler(ctx);
  const server = createServer({requestTimeout: 15 * 60 * 1000, headersTimeout: 60000}, handler);
  const reminderTimer = setInterval(() => {
    try { ctx.lms.generateReminders(); } catch { /* next sweep retries */ }
  }, 5 * 60 * 1000);
  reminderTimer.unref?.();
  server.masarContext = ctx;
  server.masarShutdown = () => new Promise((resolveShutdown) => {
    clearInterval(reminderTimer);
    try { ctx.store.save(); } catch { /* data dir may be read-only in tests */ }
    try { ctx.lms.save(); } catch { /* as above */ }
    if (options.dataDir) { try { savePracticeBackup(options.dataDir, ctx.practice); } catch { /* as above */ } }
    if (!server.listening) return resolveShutdown();
    const force = setTimeout(() => server.closeAllConnections?.(), 10000);
    force.unref?.();
    server.close(() => { clearTimeout(force); resolveShutdown(); });
    server.closeIdleConnections?.();
  });
  return server;
}
// Backwards-compatible name from the demo phase.
export const makePracticeServer = makeMasarServer;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const host = process.env.HOST || '127.0.0.1';
  const nodeEnv = process.env.NODE_ENV || 'development';
  const origin = process.env.MASAR_ORIGIN;
  const problem = productionOriginProblem({origin, nodeEnv});
  if (problem) {
    console.error(`Masar Campus refuses to start in production: ${problem}.`);
    console.error('Set MASAR_ORIGIN=https://your-domain (see VERCEL-DEPLOY-AR.md).');
    process.exit(1);
  }
  const dataDir = process.env.MASAR_DATA_DIR ? resolve(process.env.MASAR_DATA_DIR) : join(base, 'data');
  const server = makeMasarServer({
    dataDir, origin,
    cronSecret: process.env.CRON_SECRET || null,
    setupToken: process.env.MASAR_SETUP_TOKEN || null,
  });
  let shuttingDown = false;
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.on(signal, () => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`Masar Campus: ${signal} received, shutting down gracefully...`);
      server.masarShutdown().then(() => process.exit(0));
      setTimeout(() => process.exit(1), 15000).unref?.();
    });
  }
  server.listen(port, host, () => {
    console.log(`Masar Campus LMS v${MASAR_VERSION} (${nodeEnv}) local mode listening on http://${host}:${port}`);
    console.log('Local filesystem fallback — production uses Neon Postgres + Vercel Blob (VERCEL-DEPLOY-AR.md).');
    console.log(`Accounts data directory: ${dataDir} (keep it private, never publish it)`);
    console.log('First run? Create the admin account with: npm run create-admin');
  });
}
