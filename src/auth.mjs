// Official accounts for Masar Campus (phase 1 LMS foundation).
// Dependency-free: scrypt password hashing, JSON store with atomic writes
// and rotating backups. Passwords are never stored or returned in plaintext.
import {randomBytes, randomUUID, scrypt, scryptSync, timingSafeEqual} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

import {ROLES} from './permissions.mjs';
export {ROLES};
export const ROLE_TO_ACTOR = {student: 'student', teacher: 'instructor', assistant: 'instructor',
  admin: 'affairs', registrar: 'affairs', department_head: 'affairs'};
export const MIN_PASSWORD_LENGTH = 10;

export class AuthError extends Error {
  constructor(code, status = 400, message) {
    super(message || code);
    this.code = code;
    this.status = status;
  }
}

const MESSAGES = {
  invalid_username: 'اسم المستخدم يجب أن يكون من 3 إلى 32 حرفاً: أحرف إنجليزية صغيرة وأرقام ونقطة وشرطة وشرطة سفلية فقط.',
  invalid_name: 'أدخل الاسم الكامل (حرفان على الأقل).',
  invalid_role: 'الدور غير صالح. اختر: أدمن، شؤون الطلبة، رئيس قسم، دكتور/مدرّس، مساعد مدرّس، أو طالب.',
  username_taken: 'اسم المستخدم مستخدم مسبقاً. اختر اسماً آخر.',
  weak_password: `كلمة المرور قصيرة. يجب أن تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`,
  password_too_long: 'كلمة المرور طويلة جداً (الحد الأقصى 128 حرفاً).',
  password_is_username: 'لا تستخدم اسم المستخدم نفسه كلمةً للمرور.',
  invalid_credentials: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
  account_disabled: 'هذا الحساب موقوف. تواصل مع إدارة الجامعة.',
  locked: 'تم إيقاف محاولات الدخول مؤقتاً بسبب تكرار الخطأ. حاول بعد قليل.',
  not_found: 'الحساب غير موجود.',
  last_admin: 'لا يمكن إيقاف أو تخفيض آخر حساب أدمن فعّال.',
  self_action: 'لا يمكنك إيقاف حسابك أو تخفيض دورك بنفسك.',
  wrong_current_password: 'كلمة المرور الحالية غير صحيحة.',
  same_password: 'كلمة المرور الجديدة يجب أن تختلف عن الحالية.',
  forbidden: 'ليس لديك صلاحية تنفيذ هذا الإجراء.',
  sign_in: 'سجّل الدخول أولاً.',
  must_change_password: 'يجب تغيير كلمة المرور المؤقتة أولاً.',
};
export const authMessage = (code) => MESSAGES[code] || 'تعذّر تنفيذ الطلب.';

export function normalizeUsername(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}
export function validateUsername(username) {
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) throw new AuthError('invalid_username', 400, authMessage('invalid_username'));
  return username;
}
export function validateName(name) {
  const clean = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
  if (clean.length < 2 || clean.length > 80) throw new AuthError('invalid_name', 400, authMessage('invalid_name'));
  return clean;
}
export function validateRole(role) {
  if (!ROLES.includes(role)) throw new AuthError('invalid_role', 400, authMessage('invalid_role'));
  return role;
}
export function validatePassword(password, username = '') {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) throw new AuthError('weak_password', 400, authMessage('weak_password'));
  if (password.length > 128) throw new AuthError('password_too_long', 400, authMessage('password_too_long'));
  if (username && password.toLowerCase() === username.toLowerCase()) throw new AuthError('password_is_username', 400, authMessage('password_is_username'));
  return password;
}

const SCRYPT = {N: 16384, r: 8, p: 1, keylen: 64};
export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, SCRYPT.keylen, {N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p});
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$');
}
// Async variant for bulk import: hashing hundreds of temporary passwords
// in parallel (libuv threadpool) instead of blocking the server per user.
export function hashPasswordAsync(password) {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) => {
    scrypt(password, salt, SCRYPT.keylen, {N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p},
      (err, hash) => err ? reject(err) : resolve(
        ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$')));
  });
}
export function verifyPassword(password, stored) {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = scryptSync(String(password ?? ''), Buffer.from(saltB64, 'base64'), expected.length, {N: Number(n), r: Number(r), p: Number(p)});
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
// Verified against for unknown usernames so timing does not reveal existence.
const DUMMY_HASH = hashPassword(randomBytes(24).toString('base64'));

export function generateTemporaryPassword() {
  // Readable groups, e.g. Masar-7KQ2-9XPD-4RTZ (well above the minimum length).
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const group = () => Array.from(randomBytes(4), (b) => alphabet[b % alphabet.length]).join('');
  return `Masar-${group()}-${group()}-${group()}`;
}

export function publicUser(user) {
  if (!user) return null;
  const {passwordHash, ...rest} = user;
  return rest;
}

export const emptyUsersData = () => ({version: 1, users: [], audit: []});

export class UserStore {
  // v19: with `initialData` the store runs purely in memory and the caller
  // (the Neon/Postgres request transaction) persists `store.data` itself;
  // save() then only marks the document dirty. Without it, the original
  // local JSON file behaviour is kept for local development and tests.
  constructor(dataDir, {clock = () => Date.now(), initialData = null, persist = null} = {}) {
    this.dir = dataDir;
    this.clock = clock;
    this.file = dataDir ? join(dataDir, 'users.json') : null;
    this.persist = persist !== null ? persist : !initialData;
    this.dirty = false;
    this.data = initialData ? this.#normalize(initialData) : this.#load();
  }
  #normalize(parsed) {
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.audit)) {
      throw new Error('Invalid users data file. Restore a users.backup-*.json backup before starting.');
    }
    // Phase 10 migration: existing users keep their role and simply gain
    // the preset capabilities of that role; department is unset.
    for (const user of parsed.users) {
      if (user.departmentId === undefined) user.departmentId = null;
    }
    return parsed;
  }
  #load() {
    if (!existsSync(this.file)) return emptyUsersData();
    return this.#normalize(JSON.parse(readFileSync(this.file, 'utf8')));
  }
  save() {
    this.dirty = true;
    if (!this.persist) return;
    mkdirSync(this.dir, {recursive: true, mode: 0o700});
    const next = join(this.dir, 'users.next');
    writeFileSync(next, JSON.stringify(this.data, null, 2), {mode: 0o600});
    for (let i = 3; i >= 2; i--) {
      const before = join(this.dir, `users.backup-${i - 1}.json`);
      if (existsSync(before)) copyFileSync(before, join(this.dir, `users.backup-${i}.json`));
    }
    if (existsSync(this.file)) copyFileSync(this.file, join(this.dir, 'users.backup-1.json'));
    renameSync(next, this.file);
  }
  get users() { return this.data.users; }
  get audit() { return this.data.audit; }
  get hasUsers() { return this.data.users.length > 0; }
  byId(id) { return this.data.users.find((u) => u.id === id) || null; }
  byUsername(username) {
    const clean = normalizeUsername(username);
    return this.data.users.find((u) => u.username === clean) || null;
  }
  activeAdmins() { return this.data.users.filter((u) => u.role === 'admin' && u.status === 'active'); }

  log(action, actor, target, detail) {
    this.data.audit.push({
      id: randomUUID(),
      at: new Date(this.clock()).toISOString(),
      action,
      actor: actor ? {id: actor.id || null, username: actor.username || String(actor), role: actor.role || null} : null,
      target: target ? {id: target.id || null, username: target.username || String(target)} : null,
      ...(detail ? {detail} : {}),
    });
    if (this.data.audit.length > 1000) this.data.audit = this.data.audit.slice(-1000);
  }

  createUser({name, username, role, password, passwordHash, mustChangePassword = true, departmentId = null}, actor, options = {}) {
    const cleanName = validateName(name);
    const cleanUsername = validateUsername(normalizeUsername(username));
    validateRole(role);
    validatePassword(password, cleanUsername);
    if (this.byUsername(cleanUsername)) throw new AuthError('username_taken', 409, authMessage('username_taken'));
    const now = new Date(this.clock()).toISOString();
    const user = {
      id: randomUUID(), name: cleanName, username: cleanUsername, role,
      status: 'active', departmentId: departmentId || null, passwordHash: passwordHash || hashPassword(password),
      mustChangePassword: Boolean(mustChangePassword),
      createdAt: now, updatedAt: now, lastLoginAt: null, passwordChangedAt: now,
      createdBy: actor?.username || null,
    };
    this.data.users.push(user);
    if (options.log !== false) this.log('user.create', actor, user, role);
    if (options.save !== false) this.save();
    return user;
  }

  authenticate(username, password) {
    const user = this.byUsername(username);
    const ok = verifyPassword(password ?? '', user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) throw new AuthError('invalid_credentials', 401, authMessage('invalid_credentials'));
    if (user.status !== 'active') throw new AuthError('account_disabled', 403, authMessage('account_disabled'));
    user.lastLoginAt = new Date(this.clock()).toISOString();
    this.save();
    return user;
  }

  setPassword(user, newPassword, {mustChangePassword = false, passwordHash} = {}) {
    validatePassword(newPassword, user.username);
    user.passwordHash = passwordHash || hashPassword(newPassword);
    user.mustChangePassword = Boolean(mustChangePassword);
    user.passwordChangedAt = new Date(this.clock()).toISOString();
    user.updatedAt = user.passwordChangedAt;
  }

  changeOwnPassword(user, currentPassword, newPassword) {
    if (!verifyPassword(currentPassword ?? '', user.passwordHash)) {
      throw new AuthError('wrong_current_password', 400, authMessage('wrong_current_password'));
    }
    if (currentPassword === newPassword) throw new AuthError('same_password', 400, authMessage('same_password'));
    this.setPassword(user, newPassword, {mustChangePassword: false});
    this.log('password.change', user, user);
    this.save();
    return user;
  }

  resetPassword(actor, targetId, newPassword) {
    const target = this.#require(targetId);
    this.setPassword(target, newPassword, {mustChangePassword: true});
    this.log('password.reset', actor, target);
    this.save();
    return target;
  }

  updateUser(actor, targetId, patch = {}, options = {}) {
    const target = this.#require(targetId);
    const isSelf = actor && actor.id === target.id;
    let changed = [];
    if (patch.name !== undefined) { target.name = validateName(patch.name); changed.push('name'); }
    if (patch.role !== undefined && patch.role !== target.role) {
      validateRole(patch.role);
      if (isSelf) throw new AuthError('self_action', 400, authMessage('self_action'));
      if (target.role === 'admin' && target.status === 'active' && this.activeAdmins().length <= 1) {
        throw new AuthError('last_admin', 400, authMessage('last_admin'));
      }
      target.role = patch.role; changed.push('role');
    }
    if (patch.departmentId !== undefined
      && (patch.departmentId || null) !== (target.departmentId || null)) {
      target.departmentId = patch.departmentId || null; changed.push('department');
    }
    if (patch.status !== undefined && patch.status !== target.status) {
      if (!['active', 'disabled'].includes(patch.status)) throw new AuthError('invalid_role', 400, 'الحالة غير صالحة.');
      if (patch.status === 'disabled') {
        if (isSelf) throw new AuthError('self_action', 400, authMessage('self_action'));
        if (target.role === 'admin' && this.activeAdmins().length <= 1) throw new AuthError('last_admin', 400, authMessage('last_admin'));
      }
      target.status = patch.status; changed.push('status');
    }
    if (changed.length) {
      target.updatedAt = new Date(this.clock()).toISOString();
      const action = changed.includes('status')
        ? (target.status === 'disabled' ? 'user.disable' : 'user.enable')
        : changed.includes('role') ? 'user.role' : changed.includes('department') ? 'user.department' : 'user.update';
      if (options.log !== false) this.log(action, actor, target, changed.join(','));
      if (options.save !== false) this.save();
    }
    return {user: target, changed};
  }

  #require(id) {
    const user = this.byId(id);
    if (!user) throw new AuthError('not_found', 404, authMessage('not_found'));
    return user;
  }

  listUsers({q = '', role = '', status = ''} = {}) {
    const needle = String(q).trim().toLowerCase();
    return this.data.users
      .filter((u) => !role || u.role === role)
      .filter((u) => !status || u.status === status)
      .filter((u) => !needle || u.username.includes(needle) || u.name.toLowerCase().includes(needle))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map(publicUser);
  }

  stats() {
    const by = (fn) => this.data.users.filter(fn).length;
    return {
      total: this.data.users.length,
      admins: by((u) => u.role === 'admin'),
      registrars: by((u) => u.role === 'registrar'),
      departmentHeads: by((u) => u.role === 'department_head'),
      teachers: by((u) => u.role === 'teacher'),
      assistants: by((u) => u.role === 'assistant'),
      students: by((u) => u.role === 'student'),
      byRole: Object.fromEntries(ROLES.map((r) => [r, by((u) => u.role === r)])),
      active: by((u) => u.status === 'active'),
      disabled: by((u) => u.status === 'disabled'),
      mustChangePassword: by((u) => u.mustChangePassword),
    };
  }
}

// In-memory login throttling: N failures for a username+IP key lock it briefly.
export class LoginLimiter {
  constructor({maxFailures = 5, lockMs = 15 * 60 * 1000, clock = () => Date.now()} = {}) {
    this.maxFailures = maxFailures; this.lockMs = lockMs; this.clock = clock;
    this.entries = new Map();
  }
  check(key) {
    const entry = this.entries.get(key);
    if (entry && entry.lockedUntil > this.clock()) {
      throw new AuthError('locked', 429, authMessage('locked'));
    }
  }
  // Returns true when this failure triggered a lock.
  fail(key) {
    const now = this.clock();
    const entry = this.entries.get(key) || {failures: 0, lockedUntil: 0};
    if (entry.lockedUntil && entry.lockedUntil <= now) { entry.failures = 0; entry.lockedUntil = 0; }
    entry.failures += 1;
    let locked = false;
    if (entry.failures >= this.maxFailures) { entry.lockedUntil = now + this.lockMs; locked = true; }
    this.entries.set(key, entry);
    return locked;
  }
  succeed(key) { this.entries.delete(key); }
}
