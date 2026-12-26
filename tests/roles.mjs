// Phase 10: departments, preset roles (registrar / department head /
// teaching assistant) and capability enforcement server-side.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore} from '../src/lms.mjs';
import {can, capabilitiesFor, rolesMatrix} from '../src/permissions.mjs';
import {commitImport, previewImport} from '../src/import.mjs';
import {makeMasarServer} from '../server.mjs';

const PW = 'correct horse battery';
const denied = (fn, status = 403) => assert.throws(fn, (err) => err.status === status);

async function fixture(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-roles-test-'));
  const store = new UserStore(dir);
  const mk = (name, username, role, extra = {}) => store.createUser(
    {name, username, role, password: PW, mustChangePassword: false, ...extra}, null);
  const admin = mk('الأدمن', 'admin', 'admin');
  const lms = new LmsStore(dir, {users: store});
  const cs = lms.createDepartment(admin, {name: 'علوم الحاسوب', code: 'CS'});
  const math = lms.createDepartment(admin, {name: 'الرياضيات', code: 'MATH'});
  const registrar = mk('شؤون الطلبة', 'registrar1', 'registrar');
  const head = mk('رئيس قسم الحاسوب', 'head.cs', 'department_head', {departmentId: cs.id});
  const teacher = mk('دكتور الحاسوب', 'dr.cs', 'teacher', {departmentId: cs.id});
  const teacher2 = mk('دكتور الرياضيات', 'dr.math', 'teacher', {departmentId: math.id});
  const ta = mk('مساعد المدرّس', 'ta.cs', 'assistant', {departmentId: cs.id});
  const student1 = mk('طالب أول', 'student1', 'student');
  const student2 = mk('طالب ثانٍ', 'student2', 'student');
  const student3 = mk('طالب ثالث', 'student3', 'student');
  const courseCs = lms.createCourse(admin, {
    code: 'CS101', titleAr: 'مقدمة الحاسوب', term: '2026-1', creditHours: 3,
    departmentId: cs.id, section: {name: 'شعبة 1', capacity: 30},
  });
  const section2 = lms.createSection(admin, courseCs.id, {name: 'شعبة 2', capacity: 30});
  const courseMath = lms.createCourse(admin, {
    code: 'MATH101', titleAr: 'تفاضل', term: '2026-1', creditHours: 3,
    departmentId: math.id, section: {name: 'شعبة 1', capacity: 30},
  });
  const secCs1 = lms.sectionsOf(courseCs.id)[0];
  lms.assignSectionTeacher(admin, secCs1.id, 'dr.cs');
  lms.assignSectionTeacher(admin, courseMath.id && lms.sectionsOf(courseMath.id)[0].id, 'dr.math');
  lms.enrollStudents(admin, courseCs.id, ['student1'], {sectionId: secCs1.id});
  lms.enrollStudents(admin, courseCs.id, ['student2'], {sectionId: section2.id});
  lms.enrollStudents(admin, courseMath.id, ['student3']);
  try {
    await fn({
      dir, store, lms, admin, cs, math, registrar, head, teacher, teacher2, ta,
      student1, student2, student3, courseCs, courseMath, secCs1, section2,
    });
  } finally { await rm(dir, {force: true, recursive: true}); }
}

test('capability matrix: presets are explicit and scoped', () => {
  assert.equal(can({role: 'admin', status: 'active'}, 'system.settings'), true);
  assert.equal(can({role: 'registrar', status: 'active'}, 'users.create_student'), true);
  assert.equal(can({role: 'registrar', status: 'active'}, 'users.create_staff'), false);
  assert.equal(can({role: 'registrar', status: 'active'}, 'grading.assignments'), false);
  assert.equal(can({role: 'department_head', status: 'active'}, 'dept.analytics'), true);
  assert.equal(can({role: 'department_head', status: 'active'}, 'users.view_all'), false);
  assert.equal(can({role: 'assistant', status: 'active'}, 'grading.essays'), true);
  assert.equal(can({role: 'assistant', status: 'active'}, 'qbank.access'), false);
  assert.equal(can({role: 'assistant', status: 'active'}, 'content.create'), false);
  assert.equal(can({role: 'student', status: 'disabled'}, 'transcript.view'), false);
  const matrix = rolesMatrix({admin: 1, assistant: 2});
  assert.equal(matrix.roles.length, 6);
  assert.equal(matrix.roles.find((r) => r.role === 'assistant').count, 2);
  assert.ok(capabilitiesFor('teacher').includes('qbank.access'));
});

test('departments: CRUD, course assignment, delete guard, head sees own only', async () => {
  await fixture(async ({lms, admin, registrar, head, cs, courseCs}) => {
    assert.equal(lms.listDepartments(admin).departments.length, 2);
    assert.deepEqual(lms.listDepartments(head).departments.map((d) => d.code), ['CS']);
    assert.equal(lms.listDepartments(registrar).departments.length, 2);
    denied(() => lms.createDepartment(registrar, {name: 'قسم جديد', code: 'NEW'}));
    denied(() => lms.createDepartment(head, {name: 'قسم جديد', code: 'NEW'}));
    assert.throws(() => lms.createDepartment(admin, {name: 'مكرر', code: 'cs'}), /مستخدم مسبقاً/);
    assert.throws(() => lms.deleteDepartment(admin, cs.id), /لا يمكن حذف/);
    const empty = lms.createDepartment(admin, {name: 'قسم فارغ', code: 'EMPTY'});
    assert.equal(lms.deleteDepartment(admin, empty.id).deleted, true);
    const summary = lms.listCourses(admin, {departmentId: cs.id});
    assert.deepEqual(summary.map((c) => c.code), ['CS101']);
    assert.equal(summary[0].department.code, 'CS');
    assert.equal(courseCs.departmentId, cs.id);
  });
});

test('registrar: enroll/drop/transfer + reports/transcript, no grading/content/settings', async () => {
  await fixture(async ({lms, registrar, courseCs, courseMath, student1, student3, secCs1, section2}) => {
    // Sees every course and timetable.
    assert.equal(lms.listCourses(registrar).length, 2);
    assert.ok(lms.courseDetail(registrar, courseMath.id));
    // Enrol + transfer + drop work with the same rules.
    const report = lms.enrollStudents(registrar, courseMath.id, ['student1']);
    assert.equal(report.added.length, 1);
    const enrollment = lms.enrollmentOf(student1.id, courseCs.id);
    assert.equal(lms.transferStudent(registrar, courseCs.id, enrollment.id, section2.id).sectionId, section2.id);
    assert.equal(lms.setEnrollmentStatus(registrar, courseCs.id, enrollment.id, 'dropped').status, 'dropped');
    // Reports + unofficial transcript allowed; settings not.
    assert.ok(lms.adminReports(registrar).atRisk !== undefined);
    assert.ok(lms.studentTranscript(registrar, student3.id).rows.length >= 1);
    denied(() => lms.setPassThreshold(registrar, {passThreshold: 50}));
    // No content, grading, bank, course creation.
    denied(() => lms.addAnnouncement(registrar, courseCs.id, {title: 'إعلان', body: 'نص'}));
    denied(() => lms.createCourse(registrar, {code: 'X101', titleAr: 'مقرر', term: '2026-1'}));
    denied(() => lms.listQuestionBank(registrar, courseCs.id));
    denied(() => lms.createAssignment(registrar, courseCs.id,
      {title: 'واجب', dueAt: new Date(Date.now() + 86400000).toISOString(), maxScore: 10}));
    // Broadcast: students only.
    assert.equal(lms.broadcastPreview(registrar, {audience: 'role:student'}).recipientCount, 3);
    denied(() => lms.broadcastPreview(registrar, {audience: 'all'}));
    denied(() => lms.adminBroadcast(registrar, {audience: 'role:teacher', title: 'عنوان', body: 'نص'}));
    const sent = lms.adminBroadcast(registrar,
      {audience: 'role:student', title: 'تنبيه تسجيل', body: 'راجعوا جداولكم'});
    assert.equal(sent.delivered, 3);
    void secCs1;
  });
});

test('department head: own-department scope only, read-only, dept broadcast', async () => {
  await fixture(async ({lms, head, teacher, courseCs, courseMath, student1}) => {
    assert.deepEqual(lms.listCourses(head).map((c) => c.code), ['CS101']);
    assert.ok(lms.courseDetail(head, courseCs.id));
    denied(() => lms.courseDetail(head, courseMath.id), 404); // no leakage
    const report = lms.adminReports(head);
    assert.deepEqual(report.courses.map((c) => c.code), ['CS101']);
    assert.deepEqual(report.filterOptions.courses.map((c) => c.code), ['CS101']);
    assert.equal(report.teachers.some((t) => t.username === 'dr.math'), false);
    denied(() => lms.adminReports(head, {courseId: courseMath.id}), 404);
    assert.ok(lms.courseAnalytics(head, courseCs.id));
    denied(() => lms.courseAnalytics(head, courseMath.id), 404);
    // Read-only: no content/grading/enrollment/account actions.
    denied(() => lms.addAnnouncement(head, courseCs.id, {title: 'إعلان', body: 'نص'}));
    denied(() => lms.enrollStudents(head, courseCs.id, ['student3']));
    denied(() => lms.listQuestionBank(head, courseCs.id));
    denied(() => lms.studentTranscript(head, student1.id));
    // Timetable scoped to department sections.
    const tt = lms.timetable(head);
    assert.ok(tt.courses.every((c) => c.code === 'CS101'));
    // Broadcast to department teachers only.
    assert.equal(lms.broadcastPreview(head, {audience: 'department:teachers'}).recipientCount, 1);
    denied(() => lms.broadcastPreview(head, {audience: 'role:student'}));
    const sent = lms.adminBroadcast(head,
      {audience: 'department:teachers', title: 'اجتماع القسم', body: 'الأحد العاشرة'});
    assert.equal(sent.delivered, 1);
    assert.equal(lms.canMessage(head, teacher), true);
  });
});

test('assistant: assigned-section grading/announce/upload scope, no quiz/bank/enroll', async () => {
  await fixture(async ({lms, admin, teacher, ta, courseCs, courseMath, secCs1, student1, student2}) => {
    // Unassigned TA sees nothing.
    assert.equal(lms.listCourses(ta).length, 0);
    denied(() => lms.courseDetail(ta, courseCs.id), 404);
    // Teacher assigns TA to section 1 (student1), not section 2 (student2).
    const section = lms.assignSectionAssistant(teacher, secCs1.id, 'ta.cs');
    assert.equal(section.assistants[0].username, 'ta.cs');
    assert.ok(lms.listNotifications(ta).notifications
      .some((n) => n.type === 'section.assistant_assigned'));
    assert.deepEqual(lms.listCourses(ta).map((c) => c.code), ['CS101']);
    const detail = lms.courseDetail(ta, courseCs.id);
    assert.deepEqual(detail.members.students.map((s) => s.username), ['student1']);
    assert.equal(detail.sections.length, 1);
    // Announcement allowed; assignment/quiz/bank/grade-item creation denied.
    assert.ok(lms.addAnnouncement(ta, courseCs.id, {title: 'تنبيه', body: 'محاضرة إضافية'}));
    denied(() => lms.createAssignment(ta, courseCs.id,
      {title: 'واجب', dueAt: new Date(Date.now() + 86400000).toISOString(), maxScore: 10}));
    denied(() => lms.createQuiz(ta, courseCs.id, {title: 'اختبار'}));
    denied(() => lms.listQuestionBank(ta, courseCs.id));
    denied(() => lms.createGradeItem(ta, courseCs.id, {title: 'مشاركة', maxScore: 10}));
    denied(() => lms.enrollStudents(ta, courseCs.id, ['student3']));
    denied(() => lms.courseDetail(ta, courseMath.id), 404);
    // Grading: own-section student yes, other-section student 404.
    const assignment = lms.createAssignment(teacher, courseCs.id, {
      title: 'واجب أول', dueAt: new Date(Date.now() + 86400000).toISOString(),
      maxScore: 20, status: 'published',
    });
    lms.submitAssignment(student1, assignment.id, {text: 'إجابة أولى'});
    lms.submitAssignment(student2, assignment.id, {text: 'إجابة ثانية'});
    const subs = lms.listSubmissions(ta, assignment.id).submissions;
    assert.deepEqual(subs.map((s) => s.student.username), ['student1']);
    const graded = lms.gradeSubmission(ta, subs[0].id, {score: 18, feedback: 'أحسنت'});
    assert.equal(graded.score, 18);
    const otherSub = lms.listSubmissions(teacher, assignment.id).submissions
      .find((s) => s.student.username === 'student2');
    denied(() => lms.gradeSubmission(ta, otherSub.id, {score: 10}), 404);
    // Manual grade scores for existing items, own section only.
    const item = lms.createGradeItem(teacher, courseCs.id, {title: 'مشاركة', maxScore: 10});
    assert.equal(lms.setGradeScore(ta, item.id, {studentId: student1.id, score: 9}).score, 9);
    denied(() => lms.setGradeScore(ta, item.id, {studentId: student2.id, score: 9}), 404);
    // Gradebook rows scoped.
    assert.deepEqual(lms.gradebook(ta, courseCs.id).rows.map((r) => r.student.username), ['student1']);
    // Lecture upload authorized; quiz essay grading scoped.
    assert.equal(lms.authorizeLectureUpload(ta, courseCs.id, 'lecture.pdf').kind, 'lecture');
    const quiz = lms.createQuiz(teacher, courseCs.id, {
      title: 'اختبار مقال', status: 'published',
      openAt: new Date(Date.now() - 3600000).toISOString(),
      closeAt: new Date(Date.now() + 3600000).toISOString(),
      durationMinutes: 30, attemptsAllowed: 1, resultsPolicy: 'immediate',
      questions: [{type: 'essay', text: 'اشرح المكدس', points: 10}],
    });
    const attempt1 = lms.startAttempt(student1, quiz.id);
    const qid = attempt1.questions[0].id;
    lms.saveAnswer(student1, attempt1.attempt.id, {questionId: qid, text: 'إجابة مقال'});
    lms.submitAttempt(student1, attempt1.attempt.id);
    const attempt2 = lms.startAttempt(student2, quiz.id);
    lms.saveAnswer(student2, attempt2.attempt.id,
      {questionId: attempt2.questions[0].id, text: 'إجابة أخرى'});
    lms.submitAttempt(student2, attempt2.attempt.id);
    const results = lms.quizResults(ta, quiz.id);
    assert.deepEqual(results.students.map((s) => s.student.username), ['student1']);
    const gradedEssay = lms.gradeEssay(ta, attempt1.attempt.id,
      {questionId: qid, score: 8, feedback: 'جيد'});
    assert.equal(gradedEssay.totalScore, 8);
    denied(() => lms.gradeEssay(ta, attempt2.attempt.id,
      {questionId: attempt2.questions[0].id, score: 8}), 404);
    // Removing assignment revokes access immediately.
    lms.removeSectionAssistant(admin, secCs1.id, ta.id);
    assert.equal(lms.listCourses(ta).length, 0);
    denied(() => lms.gradeSubmission(ta, subs[0].id, {score: 1}));
  });
});

test('messaging rules per new role; student-student still banned', async () => {
  await fixture(async ({lms, admin, registrar, head, teacher, teacher2, ta, student1, student2, student3, secCs1}) => {
    lms.assignSectionAssistant(admin, secCs1.id, 'ta.cs');
    assert.equal(lms.canMessage(registrar, student1), true);
    assert.equal(lms.canMessage(registrar, teacher), true);
    assert.equal(lms.canMessage(registrar, head), false);
    assert.equal(lms.canMessage(registrar, ta), false);
    assert.equal(lms.canMessage(head, teacher), true);
    assert.equal(lms.canMessage(head, teacher2), false);
    assert.equal(lms.canMessage(head, student1), true); // enrolled in dept course
    assert.equal(lms.canMessage(head, student3), false); // math only
    assert.equal(lms.canMessage(ta, student1), true); // assigned section
    assert.equal(lms.canMessage(ta, student2), false); // other section
    assert.equal(lms.canMessage(ta, teacher), true);
    assert.equal(lms.canMessage(student1, student2), false);
    assert.equal(lms.canMessage(student1, registrar), true);
    assert.equal(lms.canMessage(student1, ta), true);
    // TA course broadcast reaches assigned-section students only.
    const sent = lms.messageCourseStudents(ta, lms.data.courses[0].id, {body: 'تذكير'});
    assert.equal(sent.delivered, 1);
  });
});

test('bulk import: new role aliases + department column; registrar students-only', async () => {
  await fixture(async ({store, lms, admin, registrar}) => {
    const text = [
      'الاسم الكامل,اسم المستخدم,الدور,القسم',
      'مساعد جديد,ta.new,مساعد مدرّس,CS',
      'رئيس جديد,head.new,رئيس قسم,CS',
      'موظف شؤون,reg.new,شؤون الطلبة,',
      'رئيس بلا قسم,head.none,رئيس قسم,',
      'قسم وهمي,ta.bad,مساعد,NOPE',
    ].join('\n');
    const preview = previewImport(store, lms, {text, options: {}}, admin);
    const byUser = new Map(preview.rows.map((r) => [r.username, r]));
    assert.equal(byUser.get('ta.new').role, 'assistant');
    assert.equal(byUser.get('ta.new').status, 'ready');
    assert.equal(byUser.get('head.new').role, 'department_head');
    assert.equal(byUser.get('reg.new').role, 'registrar');
    assert.equal(byUser.get('head.none').status, 'invalid');
    assert.equal(byUser.get('ta.bad').status, 'invalid');
    const result = await commitImport(store, lms, admin, {text, options: {}});
    assert.equal(result.counts.created, 3);
    assert.equal(store.byUsername('ta.new').departmentId, lms.departmentByCode('CS').id);
    // Registrar import: student rows pass, staff rows are invalid.
    const regText = [
      'الاسم الكامل,اسم المستخدم,الدور',
      'طالب مستورد,imp.student,طالب',
      'دكتور مستورد,imp.teacher,دكتور',
    ].join('\n');
    const regPreview = previewImport(store, lms, {text: regText, options: {}}, registrar);
    assert.equal(regPreview.rows[0].status, 'ready');
    assert.equal(regPreview.rows[1].status, 'invalid');
    assert.match(regPreview.rows[1].errors.join(' '), /الطلاب فقط/);
    const regResult = await commitImport(store, lms, registrar, {text: regText, options: {}});
    assert.equal(regResult.counts.created, 1);
    assert.equal(store.byUsername('imp.teacher'), null);
  });
});

test('migration: v16 data loads unchanged, gains departmentId/taIds defaults', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-roles-migrate-'));
  try {
    const store = new UserStore(dir);
    const admin = store.createUser(
      {name: 'الأدمن', username: 'admin', role: 'admin', password: PW, mustChangePassword: false}, null);
    const lms = new LmsStore(dir, {users: store});
    const course = lms.createCourse(admin,
      {code: 'OLD101', titleAr: 'مقرر قديم', term: '2025-1', creditHours: 3});
    // Simulate v16 files: strip phase-10 fields.
    const usersRaw = JSON.parse(await readFile(join(dir, 'users.json'), 'utf8'));
    for (const u of usersRaw.users) delete u.departmentId;
    await writeFile(join(dir, 'users.json'), JSON.stringify(usersRaw));
    const lmsRaw = JSON.parse(await readFile(join(dir, 'lms.json'), 'utf8'));
    delete lmsRaw.departments;
    for (const c of lmsRaw.courses) delete c.departmentId;
    for (const sec of lmsRaw.sections) delete sec.taIds;
    await writeFile(join(dir, 'lms.json'), JSON.stringify(lmsRaw));
    const store2 = new UserStore(dir);
    const lms2 = new LmsStore(dir, {users: store2});
    assert.equal(store2.byUsername('admin').role, 'admin');
    assert.equal(store2.byUsername('admin').departmentId, null);
    assert.deepEqual(lms2.data.departments, []);
    assert.equal(lms2.courseById(course.id).departmentId, null);
    assert.deepEqual(lms2.sectionsOf(course.id)[0].taIds, []);
  } finally { await rm(dir, {force: true, recursive: true}); }
});

test('HTTP: scoped shell, registrar/head/TA landings and denials leak nothing', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-roles-http-'));
  const store = new UserStore(dir);
  const mk = (name, username, role, extra = {}) => store.createUser(
    {name, username, role, password: PW, mustChangePassword: false, ...extra}, null);
  const admin = mk('الأدمن', 'admin', 'admin');
  const setup = new LmsStore(dir, {users: store});
  const cs = setup.createDepartment(admin, {name: 'علوم الحاسوب', code: 'CS'});
  const math = setup.createDepartment(admin, {name: 'الرياضيات', code: 'MATH'});
  mk('شؤون الطلبة', 'registrar1', 'registrar');
  mk('رئيس القسم', 'head.cs', 'department_head', {departmentId: cs.id});
  mk('مساعد', 'ta.cs', 'assistant', {departmentId: cs.id});
  mk('دكتور', 'dr.cs', 'teacher', {departmentId: cs.id});
  mk('طالب', 'student1', 'student');
  const courseCs = setup.createCourse(admin, {
    code: 'CS101', titleAr: 'مقدمة', term: '2026-1', creditHours: 3, departmentId: cs.id,
  });
  const courseMath = setup.createCourse(admin, {
    code: 'MATH101', titleAr: 'تفاضل', term: '2026-1', creditHours: 3, departmentId: math.id,
  });
  setup.assignSectionTeacher(admin, setup.sectionsOf(courseCs.id)[0].id, 'dr.cs');
  setup.assignSectionAssistant(admin, setup.sectionsOf(courseCs.id)[0].id, 'ta.cs');
  setup.enrollStudents(admin, courseCs.id, ['student1']);

  const server = makeMasarServer({dataDir: dir});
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
  const login = async (username) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password: PW}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try {
    const reg = await login('registrar1');
    assert.equal(reg.json.redirect, '/admin');
    assert.ok(reg.json.user.capabilities.includes('enrollments.manage'));
    // Registrar: create student yes, teacher no; reset student yes, teacher no.
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: reg.cookie,
      body: {name: 'طالب جديد', username: 'new.student', role: 'student', generate: true},
    });
    assert.equal(created.status, 201);
    assert.equal((await call('/api/admin/users', {
      method: 'POST', cookie: reg.cookie,
      body: {name: 'دكتور جديد', username: 'new.teacher', role: 'teacher', generate: true},
    })).status, 403);
    const users = await call('/api/admin/users', {cookie: reg.cookie});
    const studentRow = users.json.users.find((u) => u.username === 'student1');
    const teacherRow = users.json.users.find((u) => u.username === 'dr.cs');
    assert.equal((await call(`/api/admin/users/${studentRow.id}/reset-password`,
      {method: 'POST', cookie: reg.cookie, body: {generate: true}})).status, 200);
    assert.equal((await call(`/api/admin/users/${teacherRow.id}/reset-password`,
      {method: 'POST', cookie: reg.cookie, body: {generate: true}})).status, 403);
    assert.equal((await call(`/api/admin/users/${studentRow.id}`,
      {method: 'PATCH', cookie: reg.cookie, body: {role: 'teacher'}})).status, 403);
    assert.equal((await call('/api/admin/analytics/settings',
      {method: 'PUT', cookie: reg.cookie, body: {passThreshold: 50}})).status, 403);
    assert.equal((await call('/api/admin/reports', {cookie: reg.cookie})).status, 403);
    // Registrar audit shows own actions only.
    const audit = await call('/api/admin/audit', {cookie: reg.cookie});
    assert.ok(audit.json.audit.length > 0);
    assert.ok(audit.json.audit.every((e) => e.actor.username === 'registrar1'));

    const head = await login('head.cs');
    assert.equal(head.json.redirect, '/admin');
    assert.equal((await call('/api/admin/users', {cookie: head.cookie})).status, 403);
    assert.equal((await call('/api/admin/audit', {cookie: head.cookie})).status, 403);
    const headCourses = await call('/api/lms/courses', {cookie: head.cookie});
    assert.deepEqual(headCourses.json.courses.map((c) => c.code), ['CS101']);
    const foreign = await call(`/api/lms/courses/${courseMath.id}`, {cookie: head.cookie});
    assert.equal(foreign.status, 404);
    assert.equal(foreign.text.includes('MATH101'), false);
    const headAnalytics = await call('/api/admin/analytics', {cookie: head.cookie});
    assert.deepEqual(headAnalytics.json.courses.map((c) => c.code), ['CS101']);

    const ta = await login('ta.cs');
    assert.equal(ta.json.redirect, '/app');
    assert.equal((await call('/admin', {cookie: ta.cookie})).status, 403);
    const taCourses = await call('/api/lms/courses', {cookie: ta.cookie});
    assert.deepEqual(taCourses.json.courses.map((c) => c.code), ['CS101']);
    assert.equal(taCourses.json.courses[0].myRole, 'assistant');
    assert.equal((await call(`/api/lms/courses/${courseCs.id}/quizzes`,
      {method: 'POST', cookie: ta.cookie, body: {title: 'اختبار'}})).status, 403);
    assert.equal((await call(`/api/lms/courses/${courseCs.id}/question-bank`,
      {cookie: ta.cookie})).status, 403);
    assert.equal((await call(`/api/lms/courses/${courseCs.id}/announcements`,
      {method: 'POST', cookie: ta.cookie, body: {title: 'تنبيه', body: 'نص'}})).status, 201);

    // Role change takes effect immediately for existing sessions.
    const adm = await login('admin');
    const taRow = (await call('/api/admin/users?role=assistant', {cookie: adm.cookie}))
      .json.users[0];
    await call(`/api/admin/users/${taRow.id}`,
      {method: 'PATCH', cookie: adm.cookie, body: {role: 'student'}});
    const after = await call('/api/lms/courses', {cookie: ta.cookie});
    assert.equal(after.status, 401); // sessions invalidated on role change
    // Roles matrix endpoint.
    const matrix = await call('/api/admin/roles', {cookie: adm.cookie});
    assert.equal(matrix.json.roles.length, 6);
    assert.equal(matrix.json.roles.find((r) => r.role === 'registrar').count, 1);
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
