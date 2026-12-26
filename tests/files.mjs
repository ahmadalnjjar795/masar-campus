import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {makeMasarServer} from '../server.mjs';

const ADMIN_PW = 'admin own password';
const PDF = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.from('lecture content '.repeat(50))]);
const TXT = Buffer.from('إجابة الطالب في ملف نصي\n'.repeat(20), 'utf8');

async function withServer(fn, fileLimits) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-files-test-'));
  const clock = () => Date.parse('2026-12-21T09:00:00Z');
  const store = new UserStore(dir, {clock});
  store.createUser({name: 'الأدمن', username: 'admin', role: 'admin', password: ADMIN_PW, mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir, clock, fileLimits});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, {method = 'GET', body, cookie} = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(body === undefined ? {} : {'content-type': 'application/json', origin: base}),
        ...(method === 'DELETE' ? {origin: base} : {}),
        ...(cookie ? {cookie} : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'manual',
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* binary/html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const upload = async (path, cookie, filename, bytes) => {
    const res = await fetch(base + path, {
      method: 'POST',
      headers: {
        origin: base, cookie,
        'content-type': 'application/octet-stream',
        'x-file-name': encodeURIComponent(filename),
      },
      body: bytes,
      redirect: 'manual',
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* ignore */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const download = async (path, cookie) => {
    const res = await fetch(base + path, {headers: cookie ? {cookie} : {}, redirect: 'manual'});
    return {status: res.status, headers: res.headers, bytes: Buffer.from(await res.arrayBuffer())};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  const adminCookie = (await login('admin', ADMIN_PW)).cookie;
  const makeUser = async (role, username, name = username) => {
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name, username, role, password: 'temporary password'},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const session = await login(username, 'temporary password');
    await call('/api/auth/change-password', {
      method: 'POST', cookie: session.cookie,
      body: {currentPassword: 'temporary password', newPassword: `${username} own password`},
    });
    return {id: created.json.user.id, username, cookie: session.cookie};
  };
  const setupCourse = async () => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const otherTeacher = await makeUser('teacher', 'dr.omar', 'د. عمر');
    const student1 = await makeUser('student', 'student1', 'طالب أول');
    const student2 = await makeUser('student', 'student2', 'طالب ثانٍ');
    const outsider = await makeUser('student', 'outsider', 'طالب خارجي');
    const {json: {course}} = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1', creditHours: 3},
    });
    await call(`/api/lms/courses/${course.id}/teachers`, {method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'}});
    await call(`/api/lms/courses/${course.id}/enroll`, {method: 'POST', cookie: adminCookie, body: {usernames: 'student1\nstudent2'}});
    return {teacher, otherTeacher, student1, student2, outsider, course};
  };
  try {
    await fn({dir, base, call, upload, download, login, adminCookie, makeUser, setupCourse});
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
}

test('lecture upload: enrolled student downloads exact bytes; outsiders and anonymous denied without metadata', async () => {
  await withServer(async ({dir, base, call, upload, download, adminCookie, setupCourse}) => {
    const {teacher, otherTeacher, student1, outsider, course} = await setupCourse();

    // Only the assigned teacher uploads lectures (not admin, not students).
    assert.equal((await upload(`/api/lms/courses/${course.id}/files`, adminCookie, 'lec.pdf', PDF)).status, 403);
    assert.equal((await upload(`/api/lms/courses/${course.id}/files`, student1.cookie, 'lec.pdf', PDF)).status, 403);
    assert.equal((await upload(`/api/lms/courses/${course.id}/files`, otherTeacher.cookie, 'lec.pdf', PDF)).status, 403);

    const up = await upload(
      `/api/lms/courses/${course.id}/files?title=${encodeURIComponent('المحاضرة الأولى')}`,
      teacher.cookie, 'محاضرة 1.pdf', PDF);
    assert.equal(up.status, 201, up.text);
    assert.equal(up.json.file.name, 'محاضرة 1.pdf');
    assert.equal(up.json.file.title, 'المحاضرة الأولى');
    assert.equal(up.json.file.size, PDF.length);
    assert.equal(up.json.file.sha256, createHash('sha256').update(PDF).digest('hex'));
    const fileId = up.json.file.id;

    // Stored under a random id in data/files, never under the original name.
    const stored = await readdir(join(dir, 'files'));
    assert.deepEqual(stored, [fileId]);

    // Course detail lists it for members, with limits.
    const detail = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(detail.json.files.length, 1);
    assert.equal(detail.json.fileLimits.lectureMaxBytes, 100 * 1024 * 1024);

    // Exact bytes back, safe headers.
    const got = await download(`/api/lms/files/${fileId}/download`, student1.cookie);
    assert.equal(got.status, 200);
    assert.ok(got.bytes.equals(PDF));
    assert.match(got.headers.get('content-disposition'), /^attachment;/);
    assert.equal(got.headers.get('x-content-type-options'), 'nosniff');
    assert.match(got.headers.get('cache-control'), /private/);
    const inline = await download(`/api/lms/files/${fileId}/download?inline=1`, student1.cookie);
    assert.match(inline.headers.get('content-disposition'), /^inline;/);
    assert.equal(inline.headers.get('content-security-policy'), 'sandbox');
    // Range request (video seeking).
    const ranged = await fetch(`${base}/api/lms/files/${fileId}/download?inline=1`, {
      headers: {cookie: student1.cookie, range: 'bytes=0-9'},
    });
    assert.equal(ranged.status, 206);
    assert.equal(Buffer.from(await ranged.arrayBuffer()).length, 10);
    assert.match(ranged.headers.get('content-range'), new RegExp(`^bytes 0-9/${PDF.length}$`));

    // Denied: unenrolled student, other teacher, anonymous — 404, no name leak.
    for (const cookie of [outsider.cookie, otherTeacher.cookie, undefined]) {
      const denied = await download(`/api/lms/files/${fileId}/download`, cookie);
      assert.ok([401, 404].includes(denied.status), `status ${denied.status}`);
      assert.equal(denied.bytes.includes(Buffer.from('محاضرة')), false);
      assert.equal(denied.bytes.equals(PDF), false);
    }
    // Admin oversight download works.
    assert.equal((await download(`/api/lms/files/${fileId}/download`, adminCookie)).status, 200);

    // Delete: other teacher/student cannot; admin can (oversight), disk+metadata gone.
    assert.equal((await call(`/api/lms/files/${fileId}`, {method: 'DELETE', cookie: otherTeacher.cookie})).status, 403);
    assert.equal((await call(`/api/lms/files/${fileId}`, {method: 'DELETE', cookie: student1.cookie})).status, 403);
    assert.equal((await call(`/api/lms/files/${fileId}`, {method: 'DELETE', cookie: adminCookie})).status, 200);
    assert.deepEqual(await readdir(join(dir, 'files')), []);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, student1.cookie)).status, 404);
    const after = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(after.json.files.length, 0);
  });
});

test('upload validation: disallowed types, magic mismatch, double extension, traversal name, oversize leaves no partial', async () => {
  await withServer(async ({dir, upload, download, setupCourse}) => {
    const {teacher, student1, course} = await setupCourse();
    const path = `/api/lms/courses/${course.id}/files`;
    for (const name of ['virus.exe', 'page.html', 'image.svg', 'script.js', 'lecture.exe.pdf', 'notes.html.pdf', 'noext']) {
      const res = await upload(path, teacher.cookie, name, PDF);
      assert.equal(res.status, 415, `${name} → ${res.status}`);
      assert.match(res.json.message, /[\u0600-\u06FF]/);
    }
    // Renamed executable content claiming to be a PDF (magic mismatch).
    const fake = await upload(path, teacher.cookie, 'fake.pdf', Buffer.from('MZ\x90\x00 this is not a pdf'));
    assert.equal(fake.status, 415);
    // Binary renamed to .txt.
    const binTxt = await upload(path, teacher.cookie, 'notes.txt', Buffer.from([0x4d, 0x5a, 0, 1, 2, 3]));
    assert.equal(binTxt.status, 415);
    // Empty file.
    assert.equal((await upload(path, teacher.cookie, 'empty.pdf', Buffer.alloc(0))).status, 400);
    // Traversal filename is neutralised to its basename and stored randomly.
    const trav = await upload(path, teacher.cookie, '../../etc/passwd.pdf', PDF);
    assert.equal(trav.status, 201, trav.text);
    assert.equal(trav.json.file.name, 'passwd.pdf');
    const stored = await readdir(join(dir, 'files'));
    assert.deepEqual(stored, [trav.json.file.id]);
    assert.equal((await download(`/api/lms/files/${trav.json.file.id}/download`, student1.cookie)).status, 200);
  }, {lectureMaxBytes: 2048, submissionMaxBytes: 1024, courseQuotaBytes: 1024 * 1024});

  // Oversize: rejected, no partial file left behind.
  await withServer(async ({dir, upload, setupCourse}) => {
    const {teacher, course} = await setupCourse();
    const big = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(5000, 0x61)]);
    const res = await upload(`/api/lms/courses/${course.id}/files`, teacher.cookie, 'big.pdf', big);
    assert.equal(res.status, 413);
    assert.equal(res.json.error, 'file_too_large');
    assert.deepEqual(await readdir(join(dir, 'files')).catch(() => []), []);
  }, {lectureMaxBytes: 2048, submissionMaxBytes: 1024, courseQuotaBytes: 1024 * 1024});
});

test('course quota is enforced across lecture and submission files', async () => {
  await withServer(async ({upload, setupCourse}) => {
    const {teacher, course} = await setupCourse();
    const path = `/api/lms/courses/${course.id}/files`;
    const chunk = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(900, 0x62)]);
    assert.equal((await upload(path, teacher.cookie, 'a.pdf', chunk)).status, 201);
    assert.equal((await upload(path, teacher.cookie, 'b.pdf', chunk)).status, 201);
    const third = await upload(path, teacher.cookie, 'c.pdf', chunk);
    assert.equal(third.status, 413);
    assert.equal(third.json.error, 'quota');
  }, {lectureMaxBytes: 100 * 1024, submissionMaxBytes: 100 * 1024, courseQuotaBytes: 2000});
});

test('submission attachments: file-only submit, privacy, replace before grading, lock after grading, delete', async () => {
  await withServer(async ({dir, call, upload, download, adminCookie, setupCourse}) => {
    const {teacher, student1, student2, outsider, course} = await setupCourse();
    const assignment = await call(`/api/lms/courses/${course.id}/assignments`, {
      method: 'POST', cookie: teacher.cookie,
      body: {title: 'واجب', dueAt: '2026-12-25T09:00:00Z', maxScore: 20, status: 'published'},
    });
    const assignmentId = assignment.json.assignment.id;
    const upPath = `/api/lms/assignments/${assignmentId}/submission-file`;

    // Empty text with no file is rejected; file-only submission works.
    assert.equal((await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: '  '},
    })).status, 400);
    const up = await upload(upPath, student1.cookie, 'إجابتي.txt', TXT);
    assert.equal(up.status, 200, up.text);
    assert.equal(up.json.submission.text, '');
    assert.equal(up.json.submission.file.name, 'إجابتي.txt');
    const fileId = up.json.file.id;
    const submissionId = up.json.submission.id;

    // Privacy: owner + teacher + admin yes; classmate + outsider no.
    assert.ok((await download(`/api/lms/files/${fileId}/download`, student1.cookie)).bytes.equals(TXT));
    assert.equal((await download(`/api/lms/files/${fileId}/download`, teacher.cookie)).status, 200);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, adminCookie)).status, 200);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, student2.cookie)).status, 404);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, outsider.cookie)).status, 404);
    // Classmate's course view contains no trace of the attachment.
    const otherDetail = await call(`/api/lms/courses/${course.id}`, {cookie: student2.cookie});
    assert.equal(JSON.stringify(otherDetail.json).includes(fileId), false);
    assert.equal(JSON.stringify(otherDetail.json).includes('إجابتي'), false);
    // Teacher submission list shows the attachment.
    const subs = await call(`/api/lms/assignments/${assignmentId}/submissions`, {cookie: teacher.cookie});
    assert.equal(subs.json.submissions[0].file.id, fileId);
    // Outsider cannot attach to a course they are not enrolled in.
    assert.equal((await upload(upPath, outsider.cookie, 'x.txt', TXT)).status, 403);

    // Replace before grading: old disk file removed, text preserved.
    await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'شرح إضافي'},
    });
    const TXT2 = Buffer.from('نسخة محدثة من الإجابة\n', 'utf8');
    const replaced = await upload(upPath, student1.cookie, 'إجابتي-2.txt', TXT2);
    assert.equal(replaced.status, 200);
    assert.equal(replaced.json.submission.text, 'شرح إضافي');
    assert.notEqual(replaced.json.file.id, fileId);
    assert.deepEqual(await readdir(join(dir, 'files')), [replaced.json.file.id]);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, student1.cookie)).status, 404);

    // Delete attachment (text remains, submission survives), re-attach, grade.
    const removed = await call(upPath, {method: 'DELETE', cookie: student1.cookie});
    assert.equal(removed.status, 200);
    assert.equal(removed.json.submission.file, null);
    assert.deepEqual(await readdir(join(dir, 'files')), []);
    const again = await upload(upPath, student1.cookie, 'final.txt', TXT2);
    assert.equal(again.status, 200);
    const graded = await call(`/api/lms/submissions/${submissionId}/grade`, {
      method: 'POST', cookie: teacher.cookie, body: {score: 17, feedback: 'جيد'},
    });
    assert.equal(graded.status, 200);
    // Locked after grading: replace and delete both rejected.
    assert.equal((await upload(upPath, student1.cookie, 'late.txt', TXT2)).status, 409);
    assert.equal((await call(upPath, {method: 'DELETE', cookie: student1.cookie})).status, 409);
    // Student still sees own graded attachment.
    const detail = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(detail.json.assignments[0].mySubmission.file.name, 'final.txt');
    assert.equal(detail.json.assignments[0].mySubmission.score, 17);
  });
});

test('archived course: uploads and deletes rejected, downloads still work; storage stats for admin', async () => {
  await withServer(async ({call, upload, download, adminCookie, setupCourse}) => {
    const {teacher, student1, course} = await setupCourse();
    const up = await upload(`/api/lms/courses/${course.id}/files`, teacher.cookie, 'lec.pdf', PDF);
    assert.equal(up.status, 201);
    const fileId = up.json.file.id;

    await call(`/api/lms/courses/${course.id}`, {method: 'PATCH', cookie: adminCookie, body: {status: 'archived'}});
    assert.equal((await upload(`/api/lms/courses/${course.id}/files`, teacher.cookie, 'lec2.pdf', PDF)).status, 409);
    assert.equal((await call(`/api/lms/files/${fileId}`, {method: 'DELETE', cookie: teacher.cookie})).status, 409);
    assert.equal((await call(`/api/lms/files/${fileId}`, {method: 'DELETE', cookie: adminCookie})).status, 409);
    assert.equal((await download(`/api/lms/files/${fileId}/download`, student1.cookie)).status, 200);

    const dash = await call('/api/admin/dashboard', {cookie: adminCookie});
    assert.equal(dash.json.courseStats.storage.totalFiles, 1);
    assert.equal(dash.json.courseStats.storage.totalBytes, PDF.length);
    assert.equal(dash.json.courseStats.storage.topCourses[0].code, 'CS 201');
    const actions = dash.json.recentCourseAudit.map((a) => a.action);
    assert.ok(actions.includes('lecture.file.upload'));
    assert.equal(JSON.stringify(dash.json).includes('own password'), false);
  });
});
