import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {makeMasarServer} from '../server.mjs';

const ADMIN_PW = 'admin own password';
async function withServer(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-lms-test-'));
  let now = Date.parse('2026-12-21T09:00:00Z');
  const clock = () => now;
  const store = new UserStore(dir, {clock});
  store.createUser({name: 'الأدمن', username: 'admin', role: 'admin', password: ADMIN_PW, mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir, clock});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, {method = 'GET', body, cookie} = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(body === undefined ? {} : {'content-type': 'application/json', origin: base}),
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
  const adminCookie = (await login('admin', ADMIN_PW)).cookie;
  // Creates an account through the admin API and completes first-login change.
  const makeUser = async (role, username, name = username) => {
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name, username, role, password: 'temporary password'},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const session = await login(username, 'temporary password');
    assert.equal(session.json.redirect, '/change-password');
    const changed = await call('/api/auth/change-password', {
      method: 'POST', cookie: session.cookie,
      body: {currentPassword: 'temporary password', newPassword: `${username} own password`},
    });
    assert.equal(changed.status, 200);
    assert.equal(changed.json.redirect, '/app'); // phase 2 landing
    return {id: created.json.user.id, username, cookie: session.cookie};
  };
  try {
    await fn({dir, base, call, login, adminCookie, makeUser, advance: (ms) => { now += ms; }, now: () => now});
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
}
const courseBody = {code: 'CS 201', titleAr: 'هياكل البيانات', titleEn: 'Data Structures', term: '2026/2027-1', creditHours: 3};

test('admin creates course, assigns teacher, bulk-enrolls with a clear report; visibility is account-scoped', async () => {
  await withServer(async ({call, adminCookie, makeUser}) => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const otherTeacher = await makeUser('teacher', 'dr.omar', 'د. عمر');
    const student1 = await makeUser('student', 'student1', 'طالب أول');
    const student2 = await makeUser('student', 'student2', 'طالب ثانٍ');
    const outsider = await makeUser('student', 'outsider', 'طالب خارجي');

    // Only admin creates courses; anonymous is rejected.
    assert.equal((await call('/api/lms/courses')).status, 401);
    assert.equal((await call('/api/lms/courses', {method: 'POST', cookie: teacher.cookie, body: courseBody})).status, 403);
    assert.equal((await call('/api/lms/courses', {method: 'POST', cookie: student1.cookie, body: courseBody})).status, 403);

    const created = await call('/api/lms/courses', {method: 'POST', cookie: adminCookie, body: courseBody});
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const courseId = created.json.course.id;
    // Same code in the same term clashes; another term is fine.
    assert.equal((await call('/api/lms/courses', {method: 'POST', cookie: adminCookie, body: courseBody})).status, 409);
    assert.equal((await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie, body: {...courseBody, term: '2026/2027-2'},
    })).status, 201);
    // Validation messages are Arabic.
    const bad = await call('/api/lms/courses', {method: 'POST', cookie: adminCookie, body: {code: 'X'}});
    assert.equal(bad.status, 400);
    assert.match(bad.json.message, /[\u0600-\u06FF]/);

    // Assign teacher: student account and unknown username are rejected.
    assert.equal((await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'student1'},
    })).status, 400);
    assert.equal((await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'ghost'},
    })).status, 404);
    assert.equal((await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: teacher.cookie, body: {username: 'dr.sara'},
    })).status, 403); // teacher cannot self-assign
    assert.equal((await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
    })).status, 200);

    // Bulk enroll report: added / already / not found / not a student.
    const enroll = await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie,
      body: {usernames: 'student1\nstudent2, student1\nghost\ndr.sara'},
    });
    assert.equal(enroll.status, 200, JSON.stringify(enroll.json));
    assert.deepEqual(enroll.json.report.added.map((x) => x.username), ['student1', 'student2']);
    assert.deepEqual(enroll.json.report.notFound, ['ghost']);
    assert.deepEqual(enroll.json.report.notStudent, [{username: 'dr.sara', role: 'teacher'}]);
    const again = await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie, body: {usernames: ['student1']},
    });
    assert.deepEqual(again.json.report.alreadyEnrolled, ['student1']);
    // Teacher cannot enroll.
    assert.equal((await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: teacher.cookie, body: {usernames: ['outsider']},
    })).status, 403);

    // Visibility: enrolled student + assigned teacher see it; others do not.
    const studentDash = await call('/api/lms/dashboard', {cookie: student1.cookie});
    assert.deepEqual(studentDash.json.courses.map((c) => c.code), ['CS 201']);
    assert.equal((await call('/api/lms/dashboard', {cookie: outsider.cookie})).json.courses.length, 0);
    assert.equal((await call(`/api/lms/courses/${courseId}`, {cookie: outsider.cookie})).status, 403);
    assert.equal((await call(`/api/lms/courses/${courseId}`, {cookie: otherTeacher.cookie})).status, 403);
    assert.equal((await call(`/api/lms/courses/${courseId}`, {cookie: teacher.cookie})).status, 200);
    assert.equal((await call(`/api/lms/courses/${courseId}`, {cookie: adminCookie})).status, 200);
    assert.equal((await call('/api/lms/courses', {cookie: otherTeacher.cookie})).json.courses.length, 0);
    const adminList = await call('/api/lms/courses?q=هياكل&term=2026/2027-1', {cookie: adminCookie});
    assert.equal(adminList.json.courses.length, 1);

    // Student privacy: no member list, no classmates' usernames, teacher name only.
    const detail = await call(`/api/lms/courses/${courseId}`, {cookie: student1.cookie});
    assert.equal(detail.json.members, null);
    assert.equal(detail.json.classmateCount, 1);
    assert.equal(JSON.stringify(detail.json).includes('student2'), false);
    assert.equal(JSON.stringify(detail.json).includes('dr.sara'), false);
    assert.equal(detail.json.course.teachers[0].name, 'د. سارة');
    // Staff do see members.
    const staffDetail = await call(`/api/lms/courses/${courseId}`, {cookie: teacher.cookie});
    assert.equal(staffDetail.json.members.students.length, 2);
    assert.ok(student2.id);
  });
});

test('teacher content, assignment flow, grading, gradebook totals and privacy', async () => {
  await withServer(async ({call, adminCookie, makeUser, now}) => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const student1 = await makeUser('student', 'student1', 'طالب أول');
    const student2 = await makeUser('student', 'student2', 'طالب ثانٍ');
    const {json: {course}} = await call('/api/lms/courses', {method: 'POST', cookie: adminCookie, body: courseBody});
    await call(`/api/lms/courses/${course.id}/teachers`, {method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'}});
    await call(`/api/lms/courses/${course.id}/enroll`, {method: 'POST', cookie: adminCookie, body: {usernames: 'student1\nstudent2'}});

    // Announcements/resources: teacher only, URL validated, XSS payload stored
    // verbatim in JSON and escaped by the client renderer.
    const xss = '<script>alert(1)</script>';
    const ann = await call(`/api/lms/courses/${course.id}/announcements`, {
      method: 'POST', cookie: teacher.cookie, body: {title: xss, body: 'أهلاً بكم'},
    });
    assert.equal(ann.status, 201);
    assert.equal(ann.json.announcement.title, xss);
    const appJs = await readFile(new URL('../src/pages/app.js', import.meta.url), 'utf8');
    assert.ok(appJs.includes('esc(a.title)'), 'announcement title must be escaped in the UI');
    assert.equal((await call(`/api/lms/courses/${course.id}/announcements`, {
      method: 'POST', cookie: student1.cookie, body: {title: 'x', body: 'y'},
    })).status, 403);
    assert.equal((await call(`/api/lms/courses/${course.id}/announcements`, {
      method: 'POST', cookie: adminCookie, body: {title: 'من الأدمن', body: 'نص'},
    })).status, 403); // admin oversight is read-only for content
    assert.equal((await call(`/api/lms/courses/${course.id}/resources`, {
      method: 'POST', cookie: teacher.cookie, body: {title: 'شرير', url: 'javascript:alert(1)'},
    })).status, 400);
    assert.equal((await call(`/api/lms/courses/${course.id}/resources`, {
      method: 'POST', cookie: teacher.cookie,
      body: {title: 'محاضرة مرئية', url: 'https://example.edu/lecture', description: 'الأسبوع الأول'},
    })).status, 201);

    // Draft assignment is invisible to students; publishing reveals it.
    const due = new Date(now() + 24 * 3600 * 1000).toISOString();
    const draft = await call(`/api/lms/courses/${course.id}/assignments`, {
      method: 'POST', cookie: teacher.cookie,
      body: {title: 'واجب الأشجار', instructions: 'حلّل', dueAt: due, maxScore: 20, status: 'draft'},
    });
    assert.equal(draft.status, 201);
    const assignmentId = draft.json.assignment.id;
    let detail = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(detail.json.assignments.length, 0);
    assert.equal((await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'إجابة'},
    })).status, 403);
    await call(`/api/lms/assignments/${assignmentId}`, {method: 'PATCH', cookie: teacher.cookie, body: {status: 'published'}});
    detail = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(detail.json.assignments.length, 1);
    assert.equal(detail.json.assignments[0].mySubmission, null);

    // Submit, edit before grading, other student sees nothing of it.
    const submitted = await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'إجابتي الأولى'},
    });
    assert.equal(submitted.status, 200);
    assert.equal(submitted.json.submission.late, false);
    const submissionId = submitted.json.submission.id;
    const edited = await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'إجابتي المعدّلة'},
    });
    assert.equal(edited.json.submission.text, 'إجابتي المعدّلة');
    const otherDetail = await call(`/api/lms/courses/${course.id}`, {cookie: student2.cookie});
    assert.equal(otherDetail.json.assignments[0].mySubmission, null);
    assert.equal(JSON.stringify(otherDetail.json).includes('إجابتي المعدّلة'), false);
    assert.equal((await call(`/api/lms/assignments/${assignmentId}/submissions`, {cookie: student2.cookie})).status, 403);

    // Teacher sees and grades; score range enforced; admin cannot grade.
    const subs = await call(`/api/lms/assignments/${assignmentId}/submissions`, {cookie: teacher.cookie});
    assert.equal(subs.json.submissions.length, 1);
    assert.equal(subs.json.submissions[0].student.username, 'student1');
    assert.equal((await call(`/api/lms/submissions/${submissionId}/grade`, {
      method: 'POST', cookie: teacher.cookie, body: {score: 25},
    })).status, 400);
    assert.equal((await call(`/api/lms/submissions/${submissionId}/grade`, {
      method: 'POST', cookie: adminCookie, body: {score: 18},
    })).status, 403);
    assert.equal((await call(`/api/lms/assignments/${assignmentId}/submissions`, {cookie: adminCookie})).status, 200);
    const graded = await call(`/api/lms/submissions/${submissionId}/grade`, {
      method: 'POST', cookie: teacher.cookie, body: {score: 18, feedback: 'عمل ممتاز'},
    });
    assert.equal(graded.status, 200);
    // Locked after grading.
    assert.equal((await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'محاولة بعد التصحيح'},
    })).status, 409);
    detail = await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie});
    assert.equal(detail.json.assignments[0].mySubmission.score, 18);
    assert.equal(detail.json.assignments[0].mySubmission.feedback, 'عمل ممتاز');

    // Manual grade item + gradebook totals (18/20 + 40/50 = 58/70 = 82.86%).
    const item = await call(`/api/lms/courses/${course.id}/grade-items`, {
      method: 'POST', cookie: teacher.cookie, body: {title: 'الامتحان النصفي', maxScore: 50},
    });
    assert.equal(item.status, 201);
    assert.equal((await call(`/api/lms/grade-items/${item.json.gradeItem.id}/scores`, {
      method: 'POST', cookie: teacher.cookie, body: {studentId: student1.id, score: 40},
    })).status, 200);
    assert.equal((await call(`/api/lms/grade-items/${item.json.gradeItem.id}/scores`, {
      method: 'POST', cookie: teacher.cookie, body: {studentId: student1.id, score: 99},
    })).status, 400);
    const book = await call(`/api/lms/courses/${course.id}/gradebook`, {cookie: teacher.cookie});
    const row = book.json.rows.find((r) => r.student.username === 'student1');
    assert.equal(row.earned, 58);
    assert.equal(row.gradedMax, 70);
    assert.equal(row.percentage, 82.86);
    // Student gradebook contains only their own row.
    const myBook = await call(`/api/lms/courses/${course.id}/gradebook`, {cookie: student2.cookie});
    assert.equal(myBook.json.rows.length, 1);
    assert.equal(myBook.json.rows[0].student.name, 'طالب ثانٍ');
    assert.equal(JSON.stringify(myBook.json).includes('student1'), false);
  });
});

test('late policy, archived read-only, drop/reactivate and disabled account', async () => {
  await withServer(async ({call, adminCookie, makeUser, now, advance}) => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const student1 = await makeUser('student', 'student1', 'طالب أول');
    const {json: {course}} = await call('/api/lms/courses', {method: 'POST', cookie: adminCookie, body: courseBody});
    await call(`/api/lms/courses/${course.id}/teachers`, {method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'}});
    await call(`/api/lms/courses/${course.id}/enroll`, {method: 'POST', cookie: adminCookie, body: {usernames: 'student1'}});
    const assignment = await call(`/api/lms/courses/${course.id}/assignments`, {
      method: 'POST', cookie: teacher.cookie,
      body: {title: 'واجب', dueAt: new Date(now() + 3600 * 1000).toISOString(), maxScore: 10, status: 'published'},
    });
    const assignmentId = assignment.json.assignment.id;
    advance(2 * 3600 * 1000); // past the deadline
    const late = await call(`/api/lms/assignments/${assignmentId}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {text: 'تسليم متأخر'},
    });
    assert.equal(late.status, 200); // late is accepted…
    assert.equal(late.json.submission.late, true); // …and flagged

    // Archive: read-only for teacher/student, admin can unarchive.
    assert.equal((await call(`/api/lms/courses/${course.id}`, {
      method: 'PATCH', cookie: adminCookie, body: {status: 'archived'},
    })).status, 200);
    assert.equal((await call(`/api/lms/courses/${course.id}/announcements`, {
      method: 'POST', cookie: teacher.cookie, body: {title: 'إعلان', body: 'نص'},
    })).status, 409);
    assert.equal((await call(`/api/lms/submissions/${late.json.submission.id}/grade`, {
      method: 'POST', cookie: teacher.cookie, body: {score: 5},
    })).status, 409);
    assert.equal((await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie})).status, 200);
    await call(`/api/lms/courses/${course.id}`, {method: 'PATCH', cookie: adminCookie, body: {status: 'active'}});
    assert.equal((await call(`/api/lms/submissions/${late.json.submission.id}/grade`, {
      method: 'POST', cookie: teacher.cookie, body: {score: 5},
    })).status, 200);

    // Drop removes access immediately; reactivate restores it.
    const members = (await call(`/api/lms/courses/${course.id}`, {cookie: adminCookie})).json.members;
    const enrollmentId = members.students[0].enrollmentId;
    await call(`/api/lms/courses/${course.id}/enrollments/${enrollmentId}/status`, {
      method: 'POST', cookie: adminCookie, body: {status: 'dropped'},
    });
    assert.equal((await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie})).status, 403);
    await call(`/api/lms/courses/${course.id}/enrollments/${enrollmentId}/status`, {
      method: 'POST', cookie: adminCookie, body: {status: 'active'},
    });
    assert.equal((await call(`/api/lms/courses/${course.id}`, {cookie: student1.cookie})).status, 200);

    // Removing the teacher revokes their access.
    await call(`/api/lms/courses/${course.id}/teachers/remove`, {
      method: 'POST', cookie: adminCookie, body: {teacherId: teacher.id},
    });
    assert.equal((await call(`/api/lms/courses/${course.id}`, {cookie: teacher.cookie})).status, 403);

    // Disabled account loses LMS access immediately.
    await call(`/api/admin/users/${student1.id}`, {method: 'PATCH', cookie: adminCookie, body: {status: 'disabled'}});
    assert.equal((await call('/api/lms/dashboard', {cookie: student1.cookie})).status, 401);

    // Audit trail exists and contains no passwords.
    const dash = await call('/api/admin/dashboard', {cookie: adminCookie});
    assert.equal(dash.json.courseStats.courses, 1);
    const actions = dash.json.recentCourseAudit.map((a) => a.action);
    for (const expected of ['course.create', 'enrollment.add', 'submission.create', 'submission.grade']) {
      assert.ok(actions.includes(expected), `lms audit missing ${expected}`);
    }
    assert.equal(JSON.stringify(dash.json).includes('own password'), false);
  });
});
