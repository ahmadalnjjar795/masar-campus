import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore} from '../src/lms.mjs';
import {commitImport, importHistory, parseDelimited, previewImport} from '../src/import.mjs';
import {makeMasarServer} from '../server.mjs';

const PW = 'correct horse battery';

async function fixture(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-import-test-'));
  const store = new UserStore(dir);
  const admin = store.createUser(
    {name: 'الأدمن', username: 'admin', role: 'admin', password: PW, mustChangePassword: false}, null);
  const lms = new LmsStore(dir, {users: store});
  try { await fn({dir, store, lms, admin}); }
  finally { await rm(dir, {force: true, recursive: true}); }
}
function course(lms, admin, code, {capacity = null, meetings = []} = {}) {
  return lms.createCourse(admin, {
    code, titleAr: `مقرر ${code}`, titleEn: code, term: '2026-1', creditHours: 3,
    section: {name: 'شعبة 1', capacity, meetings},
  });
}

test('CSV parsing: BOM, semicolon/tab delimiters, quoted commas/newlines, Arabic headers, limits', async () => {
  const semi = '﻿الاسم الكامل;اسم المستخدم;الدور\r\n"أحمد, محمد";ahmad.m;طالب\r\nسارة خالد;;طالبة\r\n';
  const parsed = parseDelimited(semi);
  assert.equal(parsed.delimiter, ';');
  assert.equal(parsed.records[0].name, 'أحمد, محمد');
  assert.equal(parsed.records.length, 2);

  const tsv = 'full_name\tusername\trole\n"Line one\nLine two"\tuser.one\tstudent\n';
  const parsedTsv = parseDelimited(tsv);
  assert.equal(parsedTsv.delimiter, '\t');
  assert.match(parsedTsv.records[0].name, /Line one\nLine two/);

  assert.throws(() => parseDelimited('username,role\nx,student'), /الاسم الكامل/);
  const many = ['full_name', ...Array.from({length: 1001}, (_, i) => `طالب ${i}`)].join('\n');
  assert.throws(() => parseDelimited(many), /1000/);
  assert.throws(() => parseDelimited('full_name\n"unclosed'), /مقتبس/);
});

test('preview: validation reasons, duplicates, generated usernames, weak passwords, admin flag', async () => {
  await fixture(async ({store, lms, admin}) => {
    store.createUser({name: 'موجود', username: 'std20261', role: 'student', password: PW}, admin);
    store.createUser({name: 'قديم', username: 'existing1', role: 'student', password: PW}, admin);
    const text = [
      'الاسم الكامل,اسم المستخدم,الدور,كلمة المرور المؤقتة',
      'طالب جديد,,طالب,',
      'طالب آخر,,طالب,',
      'حساب موجود,existing1,طالب,',
      'مكرر أول,dup.user,طالب,',
      'مكرر ثانٍ,dup.user,طالب,',
      'كلمة ضعيفة,weak.user,طالب,short',
      'دور غريب,odd.user,مدير,',
      'أدمن جديد,new.admin,أدمن,',
      'اسم مستخدم سيئ,Bad User!,طالب,',
    ].join('\n');
    const preview = previewImport(store, lms, {text, options: {}});
    const byRow = new Map(preview.rows.map((r) => [r.row, r]));
    // Generated usernames continue after existing std20261, no collisions.
    assert.equal(byRow.get(2).username, 'std20262');
    assert.equal(byRow.get(3).username, 'std20263');
    assert.equal(byRow.get(2).status, 'ready');
    assert.equal(byRow.get(4).status, 'duplicate-existing');
    assert.equal(byRow.get(6).status, 'duplicate-in-file');
    assert.equal(byRow.get(7).status, 'invalid');
    assert.match(byRow.get(7).errors.join(' '), /10 أحرف/);
    assert.equal(byRow.get(8).status, 'invalid');
    assert.match(byRow.get(8).errors.join(' '), /غير معروف/);
    assert.equal(byRow.get(9).requiresAdminConfirmation, true);
    assert.equal(byRow.get(10).status, 'invalid');
    assert.equal(preview.summary.admins, 1);
    // Preview never leaks provided passwords back.
    assert.equal(JSON.stringify(preview.rows).includes('short'), false);
  });
});

test('commit: creates accounts + credentials once, enrols with capacity/conflict outcomes, idempotent re-import', async () => {
  await fixture(async ({dir, store, lms, admin}) => {
    course(lms, admin, 'CS101', {capacity: 1});
    course(lms, admin, 'MATH101', {
      meetings: [{day: 0, start: '09:00', end: '10:00', type: 'lecture', room: 'A1'}],
    });
    course(lms, admin, 'PHYS101', {
      meetings: [{day: 0, start: '09:30', end: '10:30', type: 'lecture', room: 'A2'}],
    });
    const text = [
      'الاسم الكامل,اسم المستخدم,الدور,المقررات,الشعبة',
      'طالب أول,stud.one,طالب,CS101|MATH101,شعبة 1',
      'طالب ثانٍ,stud.two,طالب,CS101,شعبة 1',
      'طالب ثالث,stud.three,طالب,MATH101|PHYS101,',
      'دكتور جديد,dr.new,دكتور,CS101,',
      'طالب مقرر مفقود,stud.four,طالب,NOPE101,',
    ].join('\n');
    const result = await commitImport(store, lms, admin, {text, options: {}});
    assert.equal(result.counts.created, 5);
    assert.equal(result.credentials.length, 5);
    const one = result.credentials.find((c) => c.username === 'stud.one');
    assert.ok(one.temporaryPassword.length >= 10);
    const user = store.byUsername('stud.one');
    assert.equal(user.mustChangePassword, true);
    // Generated password actually logs in (hash matches), then must change.
    assert.equal(store.authenticate('stud.one', one.temporaryPassword).id, user.id);
    const outcomes = new Map(result.outcomes.map((o) => [o.username, o]));
    assert.equal(outcomes.get('stud.one').enrollments.filter((e) => e.status === 'added').length, 2);
    // CS101 capacity 1: second student reported full, account still created.
    assert.equal(outcomes.get('stud.two').enrollments[0].status, 'full');
    // Overlapping MATH/PHYS meetings: second enrolment conflicts.
    assert.equal(outcomes.get('stud.three').enrollments[1].status, 'conflict');
    assert.equal(outcomes.get('dr.new').enrollments[0].status, 'ignored');
    assert.equal(outcomes.get('stud.four').enrollments[0].status, 'error');
    // No plaintext passwords persisted or audited.
    const usersRaw = await readFile(join(dir, 'users.json'), 'utf8');
    for (const cred of result.credentials) {
      assert.equal(usersRaw.includes(cred.temporaryPassword), false);
    }
    assert.equal(importHistory(store).length, 1);
    // Idempotent re-import in skip mode creates nothing new.
    const again = await commitImport(store, lms, admin, {text, options: {}});
    assert.equal(again.counts.created, 0);
    assert.equal(again.counts.skipped, 5);
    assert.equal(again.credentials.length, 0);
    // Blank-username rows are idempotent too: the generated account is
    // matched by name+role+prefix instead of minting a new username.
    const blank = 'full_name,role\nطالب بلا اسم مستخدم,student\n';
    const firstBlank = await commitImport(store, lms, admin, {text: blank, options: {}});
    assert.equal(firstBlank.counts.created, 1);
    const secondBlank = await commitImport(store, lms, admin, {text: blank, options: {}});
    assert.equal(secondBlank.counts.created, 0);
    assert.equal(secondBlank.counts.skipped, 1);
    assert.equal(secondBlank.outcomes[0].username, firstBlank.outcomes[0].username);
  });
});

test('update mode, reset passwords, last-admin/self protections, admin confirmation, fail mode', async () => {
  await fixture(async ({store, lms, admin}) => {
    store.createUser({name: 'اسم قديم', username: 'keep.me', role: 'student', password: PW}, admin);
    const text = 'full_name,username,role\nاسم محدّث,keep.me,teacher\nأدمن مستورد,imp.admin,admin\n';
    // Without admin confirmation the admin row fails, the update succeeds.
    const first = await commitImport(store, lms, admin,
      {text, options: {duplicateMode: 'update'}});
    assert.equal(first.counts.updated, 1);
    assert.equal(first.counts.failed, 1);
    assert.equal(store.byUsername('keep.me').role, 'teacher');
    assert.equal(store.byUsername('imp.admin'), null);
    assert.equal(first.credentials.length, 0); // no reset requested
    // With confirmation + reset, credentials include the reset account.
    const second = await commitImport(store, lms, admin, {
      text: 'full_name,username,role\nاسم محدّث,keep.me,teacher\nأدمن مستورد,imp.admin,admin\n',
      options: {duplicateMode: 'update', resetPasswords: true, confirmAdmins: true},
    });
    assert.equal(second.counts.created, 1);
    assert.equal(second.credentials.length, 2);
    const reset = second.credentials.find((c) => c.username === 'keep.me');
    assert.equal(store.authenticate('keep.me', reset.temporaryPassword).mustChangePassword, true);
    // Demoting the importing admin themself via update is refused per row.
    const self = await commitImport(store, lms, admin, {
      text: 'full_name,username,role\nالأدمن,admin,student\n',
      options: {duplicateMode: 'update'},
    });
    assert.equal(self.counts.failed, 1);
    assert.equal(store.byUsername('admin').role, 'admin');
    // Fail mode: any problem aborts before creating anything.
    const before = store.users.length;
    await assert.rejects(() => commitImport(store, lms, admin, {
      text: 'full_name,username\nجديد كلياً,brand.new\nمكرر,keep.me\n',
      options: {duplicateMode: 'fail'},
    }), /إيقاف الاستيراد/);
    assert.equal(store.users.length, before);
    assert.equal(store.byUsername('brand.new'), null);
  });
});

test('HTTP: admin-only import endpoints, template/export/history, imported student login flow', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-import-http-'));
  const store = new UserStore(dir);
  store.createUser({name: 'الأدمن', username: 'admin', role: 'admin', password: PW, mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, {method = 'GET', body, cookie} = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {...(body === undefined ? {} : {'content-type': 'application/json', origin: base}),
        ...(cookie ? {cookie} : {})},
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* csv/html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try {
    const text = 'الاسم الكامل,اسم المستخدم,الدور\nطالب مستورد,imp.student,طالب\n';
    assert.equal((await call('/api/admin/users/import/preview',
      {method: 'POST', body: {text}})).status, 401);
    const adminCookie = (await login('admin', PW)).cookie;
    const template = await call('/api/admin/users/import/template.csv', {cookie: adminCookie});
    assert.equal(template.status, 200);
    assert.match(template.text, /الاسم الكامل/);
    const preview = await call('/api/admin/users/import/preview',
      {method: 'POST', cookie: adminCookie, body: {text, options: {}}});
    assert.equal(preview.json.summary.ready, 1);
    const commit = await call('/api/admin/users/import/commit',
      {method: 'POST', cookie: adminCookie, body: {text, options: {}}});
    assert.equal(commit.json.counts.created, 1);
    const temp = commit.json.credentials[0].temporaryPassword;
    const studentLogin = await login('imp.student', temp);
    assert.equal(studentLogin.json.mustChangePassword, true);
    // Student cannot use admin import endpoints.
    assert.equal((await call('/api/admin/users/import/preview',
      {method: 'POST', cookie: studentLogin.cookie, body: {text}})).status, 403);
    const changed = await call('/api/auth/change-password', {
      method: 'POST', cookie: studentLogin.cookie,
      body: {currentPassword: temp, newPassword: 'my own new password'},
    });
    assert.equal(changed.status, 200);
    const exported = await call('/api/admin/users/export.csv', {cookie: adminCookie});
    assert.match(exported.text, /imp\.student/);
    assert.equal(exported.text.includes('scrypt$'), false);
    const history = await call('/api/admin/users/import/history', {cookie: adminCookie});
    assert.equal(history.json.history.length, 1);
    assert.match(history.json.history[0].detail, /أُنشئ 1/);
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
