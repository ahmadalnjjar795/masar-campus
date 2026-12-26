// Masar Campus v19 (Vercel): Neon JSONB transaction layer against an
// in-memory fake driver, Vercel Blob direct-upload flow against a mocked
// SDK, polling + cron auth, and a full smoke run through the Vercel
// function handler (setup -> accounts -> course -> blob file -> quiz ->
// attendance -> polling). No live Vercel/Neon/Blob is touched.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PgStateBackend, tokenHash} from '../src/db.mjs';
import {BlobAdapter, blobConfigured} from '../src/blob.mjs';
import {handleRequest} from '../api/index.mjs';
import {CONTENT_SECURITY_POLICY, MASAR_VERSION} from '../server.mjs';

// ---------- fake Postgres driver (pattern-matches src/db.mjs SQL) ----------
class FakePg {
  constructor() {
    this.state = new Map(); // key -> {data, version}
    this.sessions = new Map();
    this.limits = new Map();
    this.queries = [];
    this.mutex = Promise.resolve();
  }
  clientFactory = async () => {
    let releaseLock = null;
    const query = async (sql, params = []) => {
      this.queries.push(sql);
      const q = sql.replace(/\s+/g, ' ').trim();
      if (q.startsWith('CREATE TABLE') || q.startsWith('INSERT INTO masar_migrations')) return {rows: []};
      if (q === 'BEGIN') {
        // Simulate SELECT ... FOR UPDATE serialisation.
        let release;
        const next = new Promise((ok) => { release = ok; });
        const prev = this.mutex;
        this.mutex = prev.then(() => next);
        await prev;
        releaseLock = release;
        return {rows: []};
      }
      if (q === 'COMMIT' || q === 'ROLLBACK') { releaseLock?.(); releaseLock = null; return {rows: []}; }
      if (q.startsWith('INSERT INTO masar_state')) {
        const [key, json] = params;
        if (!this.state.has(key)) this.state.set(key, {data: JSON.parse(json), version: 1});
        return {rows: []};
      }
      if (q.startsWith('SELECT key, data, version FROM masar_state')) {
        return {rows: params[0].filter((k) => this.state.has(k)).map((k) => ({
          key: k, data: structuredClone(this.state.get(k).data), version: this.state.get(k).version,
        }))};
      }
      if (q.startsWith('UPDATE masar_state')) {
        const [key, json] = params;
        const row = this.state.get(key);
        row.data = JSON.parse(json); row.version += 1;
        return {rows: []};
      }
      if (q.startsWith('SELECT token_hash')) {
        return {rows: [...this.sessions.entries()]
          .filter(([, s]) => s.expires_at > params[0])
          .map(([token_hash, s]) => ({token_hash, ...s}))};
      }
      if (q.startsWith('INSERT INTO masar_sessions')) {
        this.sessions.set(params[0], {user_id: params[1], expires_at: params[2]});
        return {rows: []};
      }
      if (q.startsWith('DELETE FROM masar_sessions WHERE token_hash')) {
        this.sessions.delete(params[0]); return {rows: []};
      }
      if (q.startsWith('DELETE FROM masar_sessions WHERE expires_at')) {
        for (const [k, s] of this.sessions) if (s.expires_at <= params[0]) this.sessions.delete(k);
        return {rows: []};
      }
      if (q.startsWith('SELECT key, failures')) {
        return {rows: [...this.limits.entries()].map(([key, v]) => ({key, ...v}))};
      }
      if (q.startsWith('INSERT INTO masar_login_limits')) {
        this.limits.set(params[0], {failures: params[1], locked_until: params[2]});
        return {rows: []};
      }
      if (q.startsWith('DELETE FROM masar_login_limits')) {
        this.limits.delete(params[0]); return {rows: []};
      }
      throw new Error(`FakePg: unhandled SQL: ${q}`);
    };
    return {query, release: async () => { releaseLock?.(); }};
  };
}

// ---------- mocked @vercel/blob SDK ----------
function mockBlobSdk() {
  const store = new Map(); // pathname -> {bytes, contentType}
  const calls = {issue: [], presign: [], del: []};
  const sdk = {
    async issueSignedToken(options) {
      calls.issue.push(options);
      return {delegationToken: 'delegation', clientSigningToken: 'signing', validUntil: options.validUntil};
    },
    async presignUrl(_token, options) {
      calls.presign.push(options);
      return {presignedUrl: `https://blob.test/${encodeURIComponent(options.pathname)}?op=${options.operation}`};
    },
    async head(pathname) {
      const entry = store.get(pathname);
      if (!entry) throw new Error('not found');
      return {
        size: entry.bytes.length, pathname, contentType: entry.contentType,
        etag: 'etag-1', uploadedAt: new Date(), url: `https://blob.test/${pathname}`,
        downloadUrl: '', contentDisposition: '', cacheControl: '',
      };
    },
    async get(pathname) {
      const entry = store.get(pathname);
      if (!entry) return null;
      return {
        statusCode: 200,
        stream: new ReadableStream({
          start(controller) { controller.enqueue(entry.bytes); controller.close(); },
        }),
        blob: {pathname, contentType: entry.contentType, size: entry.bytes.length, etag: 'etag-1'},
      };
    },
    async del(pathnames) {
      for (const pathname of [].concat(pathnames)) { calls.del.push(pathname); store.delete(pathname); }
    },
  };
  return {sdk, store, calls};
}

// ---------- invoke the Vercel handler without a socket ----------
function invoke(injected, path, {method = 'GET', body, cookie, headers = {}} = {}) {
  return new Promise((resolvePromise, rejectPromise) => {
    const payload = body === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(body));
    const req = {
      method,
      url: `/api/index?__path=${encodeURIComponent(path.split('?')[0])}`
        + (path.includes('?') ? `&${path.split('?')[1]}` : ''),
      headers: {
        host: 'masar.test', 'x-forwarded-proto': 'https', 'x-forwarded-host': 'masar.test',
        ...(body === undefined ? {} : {'content-type': 'application/json'}),
        ...(method === 'GET' ? {} : {origin: 'https://masar.test'}),
        ...(cookie ? {cookie} : {}),
        ...headers,
      },
      async *[Symbol.asyncIterator]() { if (payload.length) yield payload; },
    };
    const res = {
      statusCode: 200, headers: {}, headersSent: false, chunks: [],
      setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
      writeHead(status) { this.statusCode = status; this.headersSent = true; },
      end(chunk) {
        if (chunk) this.chunks.push(Buffer.from(chunk));
        const text = Buffer.concat(this.chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch { /* html */ }
        resolvePromise({status: this.statusCode, json, text, headers: this.headers});
      },
    };
    handleRequest(req, res, injected).catch(rejectPromise);
  });
}

const PDF = Buffer.from('%PDF-1.4\n% masar test\n1 0 obj\n<<>>\nendobj\n%%EOF\n');

test('db: locked transaction serialises concurrent writers, sessions hashed', async () => {
  const fake = new FakePg();
  const backend = new PgStateBackend({clientFactory: fake.clientFactory});
  const push = (name) => backend.withRequest(async (state) => {
    await new Promise((ok) => setTimeout(ok, 20));
    state.docs.users.audit.push({id: name});
    state.sessions.set(tokenHash(`token-${name}`), {userId: name, ends: Date.now() + 3600e3});
  });
  await Promise.all([push('a'), push('b'), push('c')]);
  assert.deepEqual(fake.state.get('users').data.audit.map((x) => x.id).sort(), ['a', 'b', 'c']);
  assert.ok(fake.queries.some((q) => q.includes('FOR UPDATE')));
  assert.ok([...fake.sessions.keys()].every((k) => /^[a-f0-9]{64}$/.test(k)));
  assert.ok(!fake.sessions.has('token-a'));
  // Rollback leaves state untouched.
  await assert.rejects(backend.withRequest(async (state) => {
    state.docs.users.audit.push({id: 'lost'});
    throw new Error('boom');
  }));
  assert.ok(!fake.state.get('users').data.audit.some((x) => x.id === 'lost'));
});

test('blob adapter: presigned private upload/download constraints', async () => {
  const {sdk, calls} = mockBlobSdk();
  const blob = new BlobAdapter({sdk});
  const signed = await blob.authorizeUpload({pathname: 'masar/c/f.pdf', ext: 'pdf', size: 1234});
  assert.equal(signed.contentType, 'application/pdf');
  assert.equal(calls.issue[0].maximumSizeInBytes, 1234);
  assert.deepEqual(calls.issue[0].allowedContentTypes, ['application/pdf']);
  assert.deepEqual(calls.issue[0].operations, ['put']);
  assert.equal(calls.presign[0].access, 'private');
  assert.equal(calls.presign[0].allowOverwrite, false);
  const url = await blob.signedDownloadUrl('masar/c/f.pdf');
  assert.match(url, /op=get/);
  assert.equal(calls.presign[1].access, 'private');
  assert.equal(blobConfigured({BLOB_STORE_ID: 'store_x'}), true);
  assert.equal(blobConfigured({}), false);
});

test('vercel handler smoke: setup, accounts, course, blob file, quiz, attendance, polling, cron', async () => {
  const fake = new FakePg();
  const backend = new PgStateBackend({clientFactory: fake.clientFactory});
  const {sdk, store: blobStore, calls} = mockBlobSdk();
  const blob = new BlobAdapter({sdk});
  const injected = {
    backend, blob,
    contextOptions: {setupToken: 'setup-secret-123', cronSecret: 'cron-secret-123', origin: 'https://masar.test'},
  };
  const call = (path, options) => invoke(injected, path, options);

  // Setup guard: wrong token, then correct, then closed forever.
  assert.equal((await call('/api/setup/admin', {
    method: 'POST', body: {name: 'الأدمن', username: 'admin', password: 'admin password 1', setupToken: 'wrong'},
  })).status, 403);
  const setup = await call('/api/setup/admin', {
    method: 'POST', body: {name: 'الأدمن', username: 'admin', password: 'admin password 1', setupToken: 'setup-secret-123'},
  });
  assert.equal(setup.status, 201, setup.text);
  assert.equal((await call('/api/setup/admin', {
    method: 'POST', body: {name: 'ثانٍ', username: 'admin2', password: 'admin password 2', setupToken: 'setup-secret-123'},
  })).status, 403);

  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    assert.equal(res.status, 200, res.text);
    return res.headers['set-cookie'].split(';')[0];
  };
  const adminCookie = await login('admin', 'admin password 1');
  // Session survives a fresh backend instance over the same database.
  const backend2 = new PgStateBackend({clientFactory: fake.clientFactory});
  const me = await invoke({...injected, backend: backend2}, '/api/auth/me', {cookie: adminCookie});
  assert.equal(me.json.user.username, 'admin');

  const makeUser = async (role, username, name) => {
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name, username, role, password: 'temporary password'},
    });
    assert.equal(created.status, 201, created.text);
    const cookie = await login(username, 'temporary password');
    await call('/api/auth/change-password', {
      method: 'POST', cookie,
      body: {currentPassword: 'temporary password', newPassword: `${username} own password`},
    });
    return {cookie, id: created.json.user.id};
  };
  const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
  const student = await makeUser('student', 'student1', 'طالب أول');
  const outsider = await makeUser('student', 'student2', 'طالب خارجي');

  const created = await call('/api/lms/courses', {
    method: 'POST', cookie: adminCookie,
    body: {code: 'CS101', titleAr: 'مقدمة', term: '2026-1', creditHours: 3},
  });
  assert.equal(created.status, 201, created.text);
  const courseId = created.json.course.id;
  await call(`/api/lms/courses/${courseId}/teachers`, {
    method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
  });
  await call(`/api/lms/courses/${courseId}/enroll`, {
    method: 'POST', cookie: adminCookie, body: {usernames: ['student1']},
  });

  // Direct-to-Blob lecture upload: authorise -> PUT bytes -> complete.
  const started = await call(`/api/lms/courses/${courseId}/files`, {
    method: 'POST', cookie: teacher.cookie,
    body: {name: 'lecture.pdf', size: PDF.length, title: 'محاضرة 1'},
  });
  assert.equal(started.status, 200, started.text);
  assert.equal(started.json.mode, 'blob');
  const pathname = decodeURIComponent(new URL(started.json.presignedUrl).pathname.slice(1));
  blobStore.set(pathname, {bytes: PDF, contentType: 'application/pdf'});
  const completed = await call(`/api/lms/uploads/${started.json.uploadId}/complete`, {
    method: 'POST', cookie: teacher.cookie, body: {},
  });
  assert.equal(completed.status, 201, completed.text);
  const fileId = completed.json.file.id;
  assert.equal(completed.json.file.storage, undefined); // pathname never leaks
  // Student downloads via signed redirect; outsider gets 404.
  const download = await call(`/api/lms/files/${fileId}/download`, {cookie: student.cookie});
  assert.equal(download.status, 302);
  assert.match(download.headers.location, /op=get/);
  assert.equal((await call(`/api/lms/files/${fileId}/download`, {cookie: outsider.cookie})).status, 404);
  // Oversize is rejected at authorise time, before any bytes move.
  const oversize = await call(`/api/lms/courses/${courseId}/files`, {
    method: 'POST', cookie: teacher.cookie,
    body: {name: 'big.pdf', size: 200 * 1024 * 1024},
  });
  assert.equal(oversize.status, 413);
  // Magic-byte mismatch at complete deletes the blob and registers nothing.
  const bad = await call(`/api/lms/courses/${courseId}/files`, {
    method: 'POST', cookie: teacher.cookie, body: {name: 'fake.pdf', size: 4},
  });
  const badPath = decodeURIComponent(new URL(bad.json.presignedUrl).pathname.slice(1));
  blobStore.set(badPath, {bytes: Buffer.from('MZ!!'), contentType: 'application/pdf'});
  assert.equal((await call(`/api/lms/uploads/${bad.json.uploadId}/complete`, {
    method: 'POST', cookie: teacher.cookie, body: {},
  })).status, 415);
  assert.ok(!blobStore.has(badPath));

  // Quiz: teacher publishes, student attempts and submits.
  const now = Date.now();
  const quizRes = await call(`/api/lms/courses/${courseId}/quizzes`, {
    method: 'POST', cookie: teacher.cookie,
    body: {
      title: 'اختبار قصير', description: '', openAt: new Date(now - 3600e3).toISOString(),
      closeAt: new Date(now + 24 * 3600e3).toISOString(), durationMinutes: 30,
      attemptsAllowed: 1, shuffleQuestions: false, shuffleChoices: false,
      resultsPolicy: 'immediate', status: 'published',
      questions: [{type: 'single', text: '2+2؟', points: 1, explanation: '',
        choices: [{text: '4', correct: true}, {text: '5', correct: false}]}],
    },
  });
  assert.equal(quizRes.status, 201, quizRes.text);
  const attempt = await call(`/api/lms/quizzes/${quizRes.json.quiz.id}/attempts`, {
    method: 'POST', cookie: student.cookie, body: {},
  });
  assert.ok([200, 201].includes(attempt.status), attempt.text);
  const attemptId = attempt.json.attempt.id;
  const questionId = attempt.json.questions[0].id;
  const choiceId = attempt.json.questions[0].choices[0].id;
  const saved = await call(`/api/lms/attempts/${attemptId}/answers`, {
    method: 'POST', cookie: student.cookie, body: {questionId, choiceId},
  });
  assert.equal(saved.status, 200, saved.text);
  const submitted = await call(`/api/lms/attempts/${attemptId}/submit`, {
    method: 'POST', cookie: student.cookie, body: {},
  });
  assert.equal(submitted.status, 200, submitted.text);

  // Attendance: open today's session from a meeting, student checks in.
  const detail = await call(`/api/lms/courses/${courseId}`, {cookie: teacher.cookie});
  const sectionId = detail.json.sections[0].id;
  const local = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Hebron', weekday: 'short', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => local.find((x) => x.type === t)?.value;
  const day = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6}[get('weekday')];
  const today = `${get('year')}-${get('month')}-${get('day')}`;
  const startMin = Math.max(0, Number(get('hour')) * 60 + Number(get('minute')) - 5);
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const meeting = await call(`/api/lms/sections/${sectionId}/meetings`, {
    method: 'POST', cookie: adminCookie,
    body: {day, start: hhmm(startMin), end: hhmm(Math.min(1439, startMin + 60)), type: 'lecture'},
  });
  assert.ok([200, 201].includes(meeting.status), meeting.text);
  const meetingId = meeting.json.section.meetings.at(-1).id;
  const opened = await call(`/api/lms/sections/${sectionId}/attendance/sessions`, {
    method: 'POST', cookie: teacher.cookie, body: {date: today, meetingId},
  });
  assert.equal(opened.status, 200, opened.text);
  const sessionId = opened.json.session.id;
  const checkin = await call(`/api/lms/attendance/sessions/${sessionId}/checkin/open`, {
    method: 'POST', cookie: teacher.cookie, body: {minutes: 10},
  });
  const checked = await call(`/api/lms/attendance/sessions/${sessionId}/checkin`, {
    method: 'POST', cookie: student.cookie, body: {code: checkin.json.code},
  });
  assert.equal(checked.json.status, 'present');

  // Polling + cron auth.
  const poll = await call('/api/lms/events', {cookie: student.cookie});
  assert.equal(poll.json.kind, 'poll');
  assert.equal((await call('/api/cron/reminders')).status, 401);
  const cron = await call('/api/cron/reminders', {
    headers: {authorization: 'Bearer cron-secret-123'},
  });
  assert.equal(cron.status, 200, cron.text);
  assert.equal(cron.json.ok, true);

  // Deleting the lecture file removes the blob after commit.
  assert.equal((await call(`/api/lms/files/${fileId}`, {
    method: 'DELETE', cookie: teacher.cookie,
  })).status, 200);
  assert.ok(!blobStore.has(pathname));
  assert.ok(calls.del.includes(pathname));
});

test('vercel.json + static assets + CSP are wired for Blob', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.buildCommand, 'node scripts/build-vercel.mjs');
  assert.ok(config.rewrites.some((r) => r.source === '/api/(.*)'));
  assert.ok(config.crons.some((c) => c.path === '/api/cron/reminders'));
  assert.match(CONTENT_SECURITY_POLICY, /\*\.blob\.vercel-storage\.com/);
  assert.equal(MASAR_VERSION, '19.0.0');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.version, '19.0.0');
  assert.ok(pkg.dependencies['@vercel/blob']);
  assert.ok(pkg.dependencies['@neondatabase/serverless']);
});
