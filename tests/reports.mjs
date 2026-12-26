import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore, meanOf, medianOf, distributionOf} from '../src/lms.mjs';
import {makeMasarServer} from '../server.mjs';

const BASE = Date.parse('2026-12-20T07:00:00Z');
let now = BASE;
const clock = () => now;
const iso = (ms) => new Date(ms).toISOString();
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

function stubUsers(list) {
  const byId = new Map(list.map((u) => [u.id, u]));
  const byName = new Map(list.map((u) => [u.username, u]));
  return {
    users: list,
    byId: (id) => byId.get(id) || null,
    byUsername: (n) => byName.get(String(n).toLowerCase()) || null,
  };
}
function makeUsers() {
  const user = (id, name, username, role, lastLoginAt) => ({
    id, name, username, role, status: 'active', lastLoginAt,
    createdAt: iso(BASE - 60 * DAY),
  });
  return {
    admin: user('admin-id', 'الأدمن', 'admin', 'admin', iso(BASE)),
    teacher1: user('t1', 'د. سارة', 'dr.sara', 'teacher', iso(BASE - DAY)),
    teacher2: user('t2', 'د. عمر', 'dr.omar', 'teacher', iso(BASE - 40 * DAY)),
    s1: user('s1', 'طالب أول', 'student1', 'student', iso(BASE - DAY)),
    s2: user('s2', 'طالب ثانٍ', 'student2', 'student', iso(BASE - 20 * DAY)),
    s3: user('s3', 'طالب ثالث', 'student3', 'student', iso(BASE - 2 * DAY)),
    s4: user('s4', 'طالب رابع', 'student4', 'student', null),
    s5: user('s5', 'طالب خامس', 'student5', 'student', iso(BASE - DAY)),
    s6: user('s6', 'طالب سادس', 'student6', 'student', iso(BASE - 3 * DAY)),
  };
}

// Hand-computed fixture (see assertions):
// Course A percentages: s1 90.24, s2 42.86, s3 74.19, s4 null,
// s5 83.33, s6 56.67 -> average 69.46, median 74.19, pass 60%.
async function buildFixture() {
  now = BASE - 96 * HOUR;
  const dir = await mkdtemp(join(tmpdir(), 'masar-reports-test-'));
  const u = makeUsers();
  const store = new LmsStore(dir, {
    clock, users: stubUsers(Object.values(u)), timezone: 'Asia/Hebron',
  });
  const courseA = store.createCourse(u.admin, {
    code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1',
    creditHours: 3, section: {name: 'شعبة 1', capacity: 4},
  });
  store.assignTeacher(u.admin, courseA.id, 'dr.sara');
  const section2 = store.createSection(u.admin, courseA.id, {
    name: 'شعبة 2', capacity: 2, teacherUsernames: ['dr.omar'],
  });
  store.enrollStudents(u.admin, courseA.id,
    ['student1', 'student2', 'student3', 'student4']);
  store.enrollStudents(u.admin, courseA.id, ['student5', 'student6'],
    {sectionId: section2.id});

  const assignments = [17, 18, 19].map((day, i) => store.createAssignment(
    u.teacher1, courseA.id, {
      title: `الواجب ${i + 1}`, dueAt: iso(Date.parse(`2026-12-${day}T07:00:00Z`)),
      maxScore: 100, status: 'published',
    }));
  const midterm = store.createGradeItem(u.teacher1, courseA.id,
    {title: 'الامتحان النصفي', maxScore: 100});
  const quiz = store.createQuiz(u.teacher1, courseA.id, {
    title: 'اختبار قصير', openAt: iso(BASE - 80 * HOUR),
    closeAt: iso(BASE + 48 * HOUR), durationMinutes: 30, attemptsAllowed: 1,
    resultsPolicy: 'immediate', status: 'published',
    questions: [{type: 'single', text: 'سؤال؟', points: 10,
      choices: [{text: 'أ', correct: true}, {text: 'ب', correct: false}]}],
  });

  // Early submissions (before every deadline), then grading.
  now = BASE - 80 * HOUR;
  const scores = {
    s1: [100, 80, 90], s2: [50, null, null], s3: [80, 70, null],
    s4: ['ungraded', null, null], s5: [null, 90, 80], s6: ['late', 60, null],
  };
  for (const [key, list] of Object.entries(scores)) {
    list.forEach((score, i) => {
      if (score === null || score === 'late') return;
      const submission = store.submitAssignment(u[key], assignments[i].id,
        {text: `إجابة ${key}`});
      if (score !== 'ungraded') {
        store.gradeSubmission(u.teacher1, submission.id, {score, feedback: ''});
      }
    });
  }
  for (const [key, score] of Object.entries(
    {s1: 90, s2: 40, s3: 70, s5: 80, s6: 50})) {
    store.setGradeScore(u.teacher1, midterm.id, {studentId: u[key].id, score});
  }
  // s6 submits assignment 1 late, at BASE.
  now = BASE;
  const late = store.submitAssignment(u.s6, assignments[0].id, {text: 'متأخر'});
  assert.equal(late.late, true);
  store.gradeSubmission(u.teacher1, late.id, {score: 60, feedback: ''});
  // Quiz: s1 + s3 correct (100%), s2 wrong (0%).
  for (const [key, correct] of [['s1', true], ['s2', false], ['s3', true]]) {
    const started = store.startAttempt(u[key], quiz.id);
    const question = quiz.questions[0];
    store.saveAnswer(u[key], started.attempt.id, {
      questionId: question.id,
      choiceId: question.choices[correct ? 0 : 1].id,
    });
    store.submitAttempt(u[key], started.attempt.id);
  }

  // Course B (another term): s1 graded 80, s3 enrolled then dropped.
  const courseB = store.createCourse(u.admin, {
    code: 'MATH 101', titleAr: 'تفاضل وتكامل', term: '2026/2027-2', creditHours: 4,
  });
  store.assignTeacher(u.admin, courseB.id, 'dr.omar');
  store.enrollStudents(u.admin, courseB.id, ['student1', 'student3']);
  const itemB = store.createGradeItem(u.teacher2, courseB.id,
    {title: 'اختبار فصلي', maxScore: 100});
  store.setGradeScore(u.teacher2, itemB.id, {studentId: u.s1.id, score: 80});
  store.createAssignment(u.teacher2, courseB.id, {
    title: 'واجب قادم', dueAt: iso(BASE + 72 * HOUR), maxScore: 100,
    status: 'published',
  });
  const dropped = store.data.enrollments
    .find((e) => e.courseId === courseB.id && e.studentId === u.s3.id);
  store.setEnrollmentStatus(u.admin, courseB.id, dropped.id, 'dropped');

  // One message for activity volume; s6 becomes disabled afterwards.
  const thread = store.startConversation(u.teacher1, {userId: u.s1.id});
  store.sendMessage(u.teacher1, thread.conversation.id, {body: 'أحسنت'});
  u.s6.status = 'disabled';
  return {dir, store, u, courseA, courseB, section2};
}

test('report helpers: mean, median, distribution', () => {
  assert.equal(meanOf([]), null);
  assert.equal(meanOf([10, 20, 60]), 30);
  assert.equal(medianOf([5, 1, 9]), 5);
  assert.equal(medianOf([10, 20, 30, 41]), 25);
  assert.deepEqual(distributionOf([0, 49.9, 50, 59, 60, 100]).map((b) => b.count),
    [2, 2, 1, 0, 0, 1]);
});

test('admin reports: hand-computed metrics, at-risk reasons, workload, activity', async () => {
  const {dir, store, u, courseA, courseB} = await buildFixture();
  try {
    const data = store.adminReports(u.admin);
    assert.equal(data.settings.passThreshold, 60);
    assert.match(data.definitions.percentage, /المصححة فقط/);
    assert.deepEqual(
      [data.overview.users.total, data.overview.users.active,
       data.overview.users.disabled], [9, 8, 1]);
    assert.equal(data.overview.courses, 2);
    assert.equal(data.overview.sections, 3);
    assert.equal(data.overview.enrollments, 7);
    assert.equal(data.overview.averageSectionFill, 100);
    assert.equal(data.overview.pendingGrading.total, 1);
    assert.equal(data.overview.pendingGrading.oldestPendingAgeDays, 3.33);

    const a = data.courses.find((c) => c.courseId === courseA.id);
    assert.equal(a.enrolled, 6);
    assert.equal(a.gradedStudents, 5);
    assert.equal(a.noGradesCount, 1);
    assert.equal(a.average, 69.46);
    assert.equal(a.median, 74.19);
    assert.equal(a.passRate, 60);
    assert.equal(a.submissionRate, 61.11); // 11 of 18 due slots
    assert.equal(a.lateRate, 9.09); // 1 of 11 submissions
    assert.equal(a.quizAverage, 66.67);
    assert.equal(a.quizCompletionRate, 50);
    assert.deepEqual(a.distribution.map((b) => b.count), [1, 1, 0, 1, 1, 1]);
    const sec1 = a.sections.find((s) => s.name === 'شعبة 1');
    const sec2 = a.sections.find((s) => s.name === 'شعبة 2');
    assert.equal(sec1.average, 69.1);
    assert.equal(sec1.passRate, 66.67);
    assert.equal(sec1.fillPercent, 100);
    assert.equal(sec2.average, 70);
    assert.equal(sec2.passRate, 50);

    const b = data.courses.find((c) => c.courseId === courseB.id);
    assert.equal(b.enrolled, 1); // dropped enrollment excluded
    assert.equal(b.droppedCount, 1);
    assert.equal(b.average, 80);
    assert.equal(data.terms.length, 2);
    assert.equal(data.terms.find((t) => t.term === '2026/2027-2').average, 80);

    // At-risk: s2 (4 explicit reasons), s4 (missing only).
    // s6 is below threshold but disabled, so excluded from at-risk.
    assert.deepEqual(data.atRisk.map((r) => r.username), ['student2', 'student4']);
    assert.deepEqual(data.atRisk[0].reasons.map((r) => r.code),
      ['low_average', 'missing_assignments', 'low_quiz_average', 'no_login']);
    assert.deepEqual(data.atRisk[1].reasons.map((r) => r.code),
      ['missing_assignments']);
    assert.equal(data.atRisk[1].lastLoginAt, null);

    const t1 = data.teachers.find((t) => t.username === 'dr.sara');
    assert.deepEqual([t1.courses, t1.sections, t1.students, t1.pendingGrading,
      t1.assignmentsPublished, t1.quizzesPublished], [1, 1, 4, 1, 3, 1]);
    assert.equal(t1.oldestPendingAgeDays, 3.33);
    const t2 = data.teachers.find((t) => t.username === 'dr.omar');
    assert.deepEqual([t2.courses, t2.sections, t2.students, t2.pendingGrading],
      [2, 2, 3, 0]);

    assert.equal(data.activity.loginsLast7Days.total, 6);
    assert.equal(data.activity.loginsLast30Days.total, 7);
    assert.equal(data.activity.neverLoggedIn, 1);
    assert.equal(data.activity.weeks.reduce((sum, w) => sum + w.submissions, 0), 11);
    assert.equal(data.activity.weeks.reduce((sum, w) => sum + w.quizAttempts, 0), 3);
    assert.equal(data.activity.weeks.reduce((sum, w) => sum + w.messages, 0), 1);

    // Filters: term, course+section, archived.
    assert.equal(store.adminReports(u.admin, {term: '2026/2027-2'}).courses.length, 1);
    const secOnly = store.adminReports(u.admin,
      {courseId: courseA.id, sectionId: sec2.sectionId});
    assert.equal(secOnly.courses[0].enrolled, 2);
    store.updateCourse(u.admin, courseB.id, {status: 'archived'});
    const archived = store.adminReports(u.admin, {status: 'archived'});
    assert.deepEqual(archived.courses.map((c) => c.code), ['MATH 101']);
    assert.equal(archived.atRisk.length, 0);

    // Pass threshold setting changes pass rate consistently.
    store.setPassThreshold(u.admin, {passThreshold: 50});
    const lowered = store.adminReports(u.admin, {courseId: courseA.id});
    assert.equal(lowered.settings.passThreshold, 50);
    assert.equal(lowered.courses[0].passRate, 80);
    assert.throws(() => store.setPassThreshold(u.teacher1, {passThreshold: 10}),
      (err) => err.status === 403);
    store.setPassThreshold(u.admin, {passThreshold: 60});

    // CSV exports: BOM, Arabic headers, exact values, audit without names.
    const coursesCsv = store.reportCsv(u.admin, 'courses');
    assert.ok(coursesCsv.csv.startsWith('\uFEFF'));
    assert.match(coursesCsv.csv, /المتوسط %/);
    assert.match(coursesCsv.csv, /69\.46/);
    const riskCsv = store.reportCsv(u.admin, 'at-risk');
    assert.match(riskCsv.csv, /student2/);
    assert.doesNotMatch(riskCsv.csv, /student6/); // disabled excluded
    assert.match(store.reportCsv(u.admin, 'teachers').csv, /dr\.sara/);
    const transcriptCsv = store.reportCsv(u.admin, 'transcript',
      {studentId: u.s1.id});
    assert.match(transcriptCsv.csv, /غير رسمي/);
    assert.match(transcriptCsv.csv, /90\.24/);
    const exportsLog = store.audit.filter((e) => e.action === 'report.export');
    assert.equal(exportsLog.length, 4);
    assert.doesNotMatch(JSON.stringify(exportsLog), /student1|طالب أول/);

    // Permissions.
    assert.throws(() => store.adminReports(u.s1), (err) => err.status === 403);
    assert.throws(() => store.adminReports(u.teacher1), (err) => err.status === 403);
    assert.throws(() => store.reportCsv(u.s1, 'courses'), (err) => err.status === 403);
  } finally {
    await rm(dir, {force: true, recursive: true});
  }
});

test('teacher analytics and student progress with cohort privacy', async () => {
  const {dir, store, u, courseA, courseB} = await buildFixture();
  try {
    const analytics = store.courseAnalytics(u.teacher1, courseA.id);
    assert.equal(analytics.metrics.average, 69.46);
    assert.equal(analytics.assignments.length, 3);
    assert.equal(analytics.assignments[0].submitted, 5); // s5 missing
    assert.equal(analytics.assignments[0].late, 1);
    assert.equal(analytics.quizzes[0].completionRate, 50);
    assert.equal(analytics.quizzes[0].averagePercent, 66.67);
    const s4 = analytics.students.find((s) => s.username === 'student4');
    assert.equal(s4.percentage, null);
    assert.equal(s4.incompleteCount, 5);
    assert.deepEqual(s4.reasons.map((r) => r.code), ['missing_assignments']);
    assert.match(store.courseProgressCsv(u.teacher1, courseA.id).csv, /أسباب الخطر/);
    // Teacher of section 2 may view course A; neither teacher may view
    // a course they are not assigned to; students never see analytics.
    assert.ok(store.courseAnalytics(u.teacher2, courseA.id));
    assert.throws(() => store.courseAnalytics(u.teacher1, courseB.id),
      (err) => err.status === 403);
    assert.throws(() => store.courseAnalytics(u.s1, courseA.id),
      (err) => err.status === 403);
    assert.ok(store.courseAnalytics(u.admin, courseB.id).readOnly);

    const progress = store.studentProgress(u.s1);
    const progA = progress.courses.find((c) => c.courseId === courseA.id);
    const progB = progress.courses.find((c) => c.courseId === courseB.id);
    assert.equal(progA.percentage, 90.24);
    assert.equal(progA.classAverage, 69.46); // cohort of 5 graded students
    assert.equal(progA.classCohort, 5);
    assert.equal(progB.classAverage, null); // cohort below 5: suppressed
    assert.equal(progress.weightedAverage, 84.39); // (90.24*3 + 80*4) / 7
    assert.equal(progress.upcomingDeadlines, 1);
    assert.equal(progress.transcript.unofficial, true);
    assert.equal(progress.transcript.rows.length, 2);
    assert.throws(() => store.studentProgress(u.teacher1),
      (err) => err.status === 403);
    assert.throws(() => store.studentTranscript(u.s1, u.s2.id),
      (err) => err.status === 403);
    assert.equal(store.studentTranscript(u.admin, u.s1.id).rows.length, 2);
    assert.match(store.transcriptCsv(u.s1, u.s1.id).csv, /كشف غير رسمي/);

    const progress4 = store.studentProgress(u.s4);
    assert.equal(progress4.courses[0].percentage, null);
    assert.equal(progress4.courses[0].incompleteCount, 5);
    assert.equal(progress4.courses[0].missingAssignments, 2);
    assert.equal(progress4.weightedAverage, null);
  } finally {
    await rm(dir, {force: true, recursive: true});
  }
});

test('HTTP: analytics permissions, progress, threshold and CSV export', async () => {
  now = BASE;
  const dir = await mkdtemp(join(tmpdir(), 'masar-reports-http-'));
  const users = new UserStore(dir, {clock});
  users.createUser({name: 'الأدمن', username: 'admin', role: 'admin',
    password: 'admin own password', mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir, clock, timezone: 'Asia/Hebron'});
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
    try { json = JSON.parse(text); } catch { /* csv/html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try {
    assert.equal((await call('/api/admin/analytics')).status, 401);
    const adminCookie = (await login('admin', 'admin own password')).cookie;
    const makeUser = async (role, username, name) => {
      const created = await call('/api/admin/users', {
        method: 'POST', cookie: adminCookie,
        body: {name, username, role, password: 'temporary password'},
      });
      assert.equal(created.status, 201, JSON.stringify(created.json));
      const session = await login(username, 'temporary password');
      await call('/api/auth/change-password', {
        method: 'POST', cookie: session.cookie,
        body: {currentPassword: 'temporary password',
          newPassword: `${username} own password`},
      });
      return {cookie: session.cookie, id: created.json.user.id};
    };
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const student = await makeUser('student', 'student1', 'طالب أول');
    const created = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1', creditHours: 3},
    });
    const courseId = created.json.course.id;
    await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
    });
    await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie, body: {usernames: ['student1']},
    });

    const analytics = await call('/api/admin/analytics', {cookie: adminCookie});
    assert.equal(analytics.status, 200);
    assert.equal(analytics.json.overview.courses, 1);
    assert.equal(analytics.json.settings.passThreshold, 60);
    assert.equal((await call('/api/admin/analytics', {cookie: student.cookie})).status, 403);
    assert.equal((await call('/api/admin/analytics', {cookie: teacher.cookie})).status, 403);

    const courseAnalytics = await call(
      `/api/lms/courses/${courseId}/analytics`, {cookie: teacher.cookie});
    assert.equal(courseAnalytics.status, 200);
    assert.equal(courseAnalytics.json.metrics.enrolled, 1);
    assert.equal((await call(`/api/lms/courses/${courseId}/analytics`,
      {cookie: student.cookie})).status, 403);

    const progress = await call('/api/lms/progress', {cookie: student.cookie});
    assert.equal(progress.status, 200);
    assert.equal(progress.json.courses.length, 1);
    assert.equal(progress.json.transcript.unofficial, true);
    assert.equal((await call('/api/lms/progress', {cookie: teacher.cookie})).status, 403);

    const csv = await call('/api/admin/analytics/export/courses.csv',
      {cookie: adminCookie});
    assert.equal(csv.status, 200);
    assert.match(csv.headers.get('content-type'), /text\/csv/);
    // fetch().text() strips the BOM; verify it on the raw bytes.
    const csvBytes = new Uint8Array(await (await fetch(
      `${base}/api/admin/analytics/export/courses.csv`,
      {headers: {cookie: adminCookie}})).arrayBuffer());
    assert.deepEqual([...csvBytes.slice(0, 3)], [0xEF, 0xBB, 0xBF]);
    assert.match(csv.text, /CS 201/);
    assert.equal((await call('/api/admin/analytics/export/courses.csv',
      {cookie: student.cookie})).status, 403);

    const threshold = await call('/api/admin/analytics/settings', {
      method: 'PUT', cookie: adminCookie, body: {passThreshold: 55},
    });
    assert.equal(threshold.json.settings.passThreshold, 55);
    assert.equal((await call('/api/admin/analytics/settings', {
      method: 'PUT', cookie: student.cookie, body: {passThreshold: 10},
    })).status, 403);
  } finally {
    server.closeAllConnections?.();
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
