// Lab/practice flow through official accounts (phase 1): the role now comes
// from the authenticated user (student / teacher / admin), not open selection.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {makeMasarServer} from '../server.mjs';
import {UserStore} from '../src/auth.mjs';

test('lab service: account-scoped roles, access gates, published state, backups and session expiry', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-test-'));
  let now = Date.parse('2026-12-20T10:00:00Z');
  const store = new UserStore(dir, {clock: () => now});
  const seed = (name, username, role) => store.createUser(
    {name, username, role, password: `${username} password 1`, mustChangePassword: false}, null);
  seed('طالب', 'student1', 'student');
  seed('دكتور', 'teacher1', 'teacher');
  seed('أدمن', 'admin1', 'admin');
  const server = makeMasarServer({dataDir: dir, clock: () => now});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (path, body, cookie, origin = base) => fetch(`${base}/api/demo/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {...(body === undefined ? {} : {'content-type': 'application/json', origin}), ...(cookie ? {cookie} : {})},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const login = async (username) => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: {'content-type': 'application/json', origin: base},
      body: JSON.stringify({username, password: `${username} password 1`}),
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/);
    return res.headers.get('set-cookie').split(';')[0];
  };
  try {
    assert.equal((await call('state')).status, 401);
    // Open role selection from the demo phase is disabled.
    const student = await login('student1');
    assert.equal((await call('session', {role: 'instructor'}, student)).status, 403);
    const teacher = await login('teacher1');
    const office = await login('admin1');
    const file = await call('file/demo-handout', undefined, student);
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('cache-control'), 'no-store');
    assert.equal((await call('file/demo-handout', undefined, office)).status, 404);
    assert.equal((await call('action', {type: 'grade', score: 8, feedback: 'Fictional'}, student)).status, 403);
    assert.equal((await call('action', {type: 'submit', body: 'A and B'}, student)).status, 200);
    assert.equal((await call('action', {type: 'grade', score: 8, feedback: 'Fictional'}, teacher)).status, 200);
    let s = await (await call('state', undefined, student)).json();
    assert.equal(s.attempt.grade, undefined);
    assert.equal((await call('action', {type: 'requestGrade'}, teacher)).status, 200);
    assert.equal((await call('action', {type: 'publishGrade'}, office)).status, 200);
    s = await (await call('state', undefined, student)).json();
    assert.equal(s.attempt.grade, 8);
    const previous = JSON.parse(await readFile(join(dir, 'practice.backup-1.json'), 'utf8'));
    assert.equal(previous.attempt.status, 'review');
    assert.equal((await readdir(dir)).filter((x) => x.startsWith('practice.backup')).length, 3);
    const media = await fetch(`${base}/media/l1.mp4`, {headers: {cookie: student, range: 'bytes=0-1'}});
    assert.equal(media.status, 206);
    // Media is behind login too.
    const anonMedia = await fetch(`${base}/media/l1.mp4`, {redirect: 'manual'});
    assert.equal(anonMedia.status, 302);
    now += 8 * 60 * 60 * 1000 + 1; // session lifetime
    assert.equal((await call('state', undefined, student)).status, 401);
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
