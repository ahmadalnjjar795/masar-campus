import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {LoginLimiter, UserStore, generateTemporaryPassword, hashPassword, verifyPassword} from '../src/auth.mjs';
import {makeMasarServer} from '../server.mjs';

const PW = 'correct horse battery';
async function withServer(fn, {clock} = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-auth-test-'));
  const store = new UserStore(dir, clock ? {clock} : {});
  const admin = store.createUser({name: 'الأدمن', username: 'admin', role: 'admin', password: PW, mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir, ...(clock ? {clock} : {})});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, {method = 'GET', body, cookie, origin = base} = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(body === undefined ? {} : {'content-type': 'application/json', origin}),
        ...(cookie ? {cookie} : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try { await fn({dir, store, admin, base, call, login}); }
  finally { await new Promise((ok) => server.close(ok)); await rm(dir, {force: true, recursive: true}); }
}

test('password hashing: scrypt verify, wrong password rejected, no plaintext stored', async () => {
  const hash = hashPassword(PW);
  assert.match(hash, /^scrypt\$/);
  assert.equal(verifyPassword(PW, hash), true);
  assert.equal(verifyPassword('wrong password here', hash), false);
  assert.equal(verifyPassword(PW, 'garbage'), false);
  assert.ok(generateTemporaryPassword().length >= 10);
  await withServer(async ({dir}) => {
    const raw = await readFile(join(dir, 'users.json'), 'utf8');
    assert.equal(raw.includes(PW), false);
  });
});

test('login flow: generic failure, cookie flags, must-change gate, change password', async () => {
  await withServer(async ({call, login}) => {
    assert.equal((await call('/api/auth/status')).json.hasUsers, true);
    assert.equal((await call('/')).status, 302);
    assert.equal((await call('/')).headers.get('location'), '/login');
    const bad = await login('admin', 'not the password');
    assert.equal(bad.status, 401);
    assert.equal(bad.json.error, 'invalid_credentials');
    const unknown = await login('nobody', 'not the password');
    assert.equal(unknown.json.error, 'invalid_credentials'); // no enumeration
    const adminLogin = await login('admin', PW);
    assert.equal(adminLogin.status, 200);
    assert.match(adminLogin.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/);
    assert.equal(adminLogin.json.redirect, '/admin');
    const adminCookie = adminLogin.cookie;

    // Admin creates a student with a generated temporary password.
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name: 'طالب تجريبي', username: 'student1', role: 'student', generate: true},
    });
    assert.equal(created.status, 201);
    assert.ok(created.json.temporaryPassword.length >= 10);
    assert.equal(created.json.user.passwordHash, undefined);

    const studentLogin = await login('student1', created.json.temporaryPassword);
    assert.equal(studentLogin.status, 200);
    assert.equal(studentLogin.json.mustChangePassword, true);
    assert.equal(studentLogin.json.redirect, '/change-password');
    // Gated until the temporary password is changed.
    assert.equal((await call('/api/demo/state', {cookie: studentLogin.cookie})).status, 403);
    assert.equal((await call('/', {cookie: studentLogin.cookie})).headers.get('location'), '/change-password');
    const changed = await call('/api/auth/change-password', {
      method: 'POST', cookie: studentLogin.cookie,
      body: {currentPassword: created.json.temporaryPassword, newPassword: 'my own new password'},
    });
    assert.equal(changed.status, 200);
    assert.equal((await call('/api/demo/state', {cookie: studentLogin.cookie})).status, 200);
    // Weak new password is rejected with an Arabic message.
    const weak = await call('/api/auth/change-password', {
      method: 'POST', cookie: studentLogin.cookie,
      body: {currentPassword: 'my own new password', newPassword: 'short'},
    });
    assert.equal(weak.status, 400);
    assert.match(weak.json.message, /10/);
  });
});

test('admin panel API: role gates, user management, reset invalidates sessions, last-admin protection', async () => {
  await withServer(async ({call, login, admin}) => {
    const adminCookie = (await login('admin', PW)).cookie;
    // Anonymous and non-admin are rejected.
    assert.equal((await call('/api/admin/users')).status, 401);
    assert.equal((await call('/admin')).headers.get('location'), '/login');

    const teacher = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name: 'دكتور تجريبي', username: 'teacher1', role: 'teacher', password: 'teacher temp pass'},
    });
    assert.equal(teacher.status, 201);
    assert.equal(teacher.json.temporaryPassword, undefined); // typed password is not echoed
    const teacherId = teacher.json.user.id;

    const teacherLogin = await login('teacher1', 'teacher temp pass');
    await call('/api/auth/change-password', {
      method: 'POST', cookie: teacherLogin.cookie,
      body: {currentPassword: 'teacher temp pass', newPassword: 'teacher own password'},
    });
    assert.equal((await call('/api/admin/users', {cookie: teacherLogin.cookie})).status, 403);
    assert.equal((await call('/admin', {cookie: teacherLogin.cookie})).status, 403);
    // Teacher lab role comes from the account, open role switching is gone.
    const state = await call('/api/demo/state', {cookie: teacherLogin.cookie});
    assert.equal(state.json.role, 'instructor');
    assert.equal((await call('/api/demo/session', {method: 'POST', cookie: teacherLogin.cookie, body: {role: 'student'}})).status, 403);

    // Duplicate username and bad role are rejected.
    assert.equal((await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name: 'مكرر', username: 'teacher1', role: 'student', generate: true},
    })).status, 409);
    assert.equal((await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name: 'دور خاطئ', username: 'x1user', role: 'superuser', generate: true},
    })).status, 400);

    // Reset password: old session dies, must change again.
    const reset = await call(`/api/admin/users/${teacherId}/reset-password`, {
      method: 'POST', cookie: adminCookie, body: {generate: true},
    });
    assert.equal(reset.status, 200);
    assert.equal((await call('/api/auth/me', {cookie: teacherLogin.cookie})).status, 401);
    assert.equal((await login('teacher1', 'teacher own password')).status, 401);
    const relogin = await login('teacher1', reset.json.temporaryPassword);
    assert.equal(relogin.json.mustChangePassword, true);

    // Disable: cannot login; enable restores.
    await call('/api/auth/change-password', {
      method: 'POST', cookie: relogin.cookie,
      body: {currentPassword: reset.json.temporaryPassword, newPassword: 'teacher final password'},
    });
    const disabled = await call(`/api/admin/users/${teacherId}`, {
      method: 'PATCH', cookie: adminCookie, body: {status: 'disabled'},
    });
    assert.equal(disabled.status, 200);
    assert.equal((await call('/api/auth/me', {cookie: relogin.cookie})).status, 401);
    assert.equal((await login('teacher1', 'teacher final password')).status, 403);
    await call(`/api/admin/users/${teacherId}`, {method: 'PATCH', cookie: adminCookie, body: {status: 'active'}});
    assert.equal((await login('teacher1', 'teacher final password')).status, 200);

    // Last admin cannot be disabled or demoted; self-action blocked.
    assert.equal((await call(`/api/admin/users/${admin.id}`, {
      method: 'PATCH', cookie: adminCookie, body: {status: 'disabled'},
    })).status, 400);
    assert.equal((await call(`/api/admin/users/${admin.id}`, {
      method: 'PATCH', cookie: adminCookie, body: {role: 'student'},
    })).status, 400);

    // Dashboard stats + audit log (no passwords anywhere).
    const dash = await call('/api/admin/dashboard', {cookie: adminCookie});
    assert.equal(dash.json.stats.total, 2);
    assert.equal(dash.json.stats.teachers, 1);
    const audit = await call('/api/admin/audit', {cookie: adminCookie});
    const actions = audit.json.audit.map((a) => a.action);
    for (const expected of ['user.create', 'password.reset', 'user.disable', 'user.enable']) {
      assert.ok(actions.includes(expected), `audit missing ${expected}`);
    }
    assert.equal(JSON.stringify(audit.json).includes('teacher final password'), false);

    // Search/filter.
    const filtered = await call('/api/admin/users?role=teacher&q=teacher', {cookie: adminCookie});
    assert.equal(filtered.json.users.length, 1);
  });
});

test('login rate limiting locks after repeated failures', async () => {
  const limiter = new LoginLimiter({maxFailures: 3, lockMs: 60000});
  assert.equal(limiter.fail('k'), false);
  assert.equal(limiter.fail('k'), false);
  assert.equal(limiter.fail('k'), true);
  assert.throws(() => limiter.check('k'), /مؤقتاً/);
  limiter.succeed('k');
  limiter.check('k'); // no throw

  await withServer(async ({login, call}) => {
    for (let i = 0; i < 5; i++) assert.equal((await login('admin', 'wrong wrong wrong')).status, 401);
    assert.equal((await login('admin', PW)).status, 429);
    const adminCookie = null;
    assert.equal(adminCookie, null);
    assert.equal((await call('/api/auth/status')).status, 200);
  });
});

test('logout invalidates the session server-side', async () => {
  await withServer(async ({call, login}) => {
    const {cookie} = await login('admin', PW);
    assert.equal((await call('/api/auth/me', {cookie})).status, 200);
    assert.equal((await call('/api/auth/logout', {method: 'POST', cookie, body: {}})).status, 200);
    assert.equal((await call('/api/auth/me', {cookie})).status, 401);
  });
});
