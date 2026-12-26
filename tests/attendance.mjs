// Phase 11: attendance sessions, marking, rotating-code check-in, excuses,
// percentages/thresholds, register/reports and role scoping.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore} from '../src/lms.mjs';
import {can} from '../src/permissions.mjs';
import {makeMasarServer} from '../server.mjs';

const PW = 'correct horse battery';
const denied = (fn, status = 403) => assert.throws(fn, (err) => err.status === status);
// 2026-12-21 is a Monday; Asia/Hebron is UTC+2, so 07:00Z = 09:00 local.
const MON_0900 = Date.UTC(2026, 11, 21, 7, 0);

async function fixture(fn, startMs = MON_0900) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-attendance-test-'));
  let now = startMs;
  const clock = () => now;
  const store = new UserStore(dir, {clock});
  const mk = (name, username, role, extra = {}) => store.createUser(
    {name, username, role, password: PW, mustChangePassword: false, ...extra}, null);
  const admin = mk('الأدمن', 'admin', 'admin');
  const lms = new LmsStore(dir, {users: store, clock, timezone: 'Asia/Hebron'});
  const cs = lms.createDepartment(admin, {name: 'علوم الحاسوب', code: 'CS'});
  const math = lms.createDepartment(admin, {name: 'الرياضيات', code: 'MATH'});
  const registrar = mk('شؤون الطلبة', 'registrar1', 'registrar');
  const head = mk('رئيس قسم الحاسوب', 'head.cs', 'department_head', {departmentId: cs.id});
  const teacher = mk('دكتور الحاسوب', 'dr.cs', 'teacher', {departmentId: cs.id});
  const teacher2 = mk('دكتور ثانٍ', 'dr.two', 'teacher', {departmentId: cs.id});
  const ta = mk('مساعد المدرّس', 'ta.cs', 'assistant', {departmentId: cs.id});
  const students = [1, 2, 3, 4, 5].map((n) => mk(`طالب ${n}`, `student${n}`, 'student'));
  const course = lms.createCourse(admin, {
    code: 'CS101', titleAr: 'مقدمة الحاسوب', term: '2026-1', creditHours: 3,
    departmentId: cs.id, section: {name: 'شعبة 1', capacity: 30},
  });
  const otherCourse = lms.createCourse(admin, {
    code: 'MATH101', titleAr: 'تفاضل', term: '2026-1', creditHours: 3,
    departmentId: math.id, section: {name: 'شعبة 1', capacity: 30},
  });
  const sec1 = lms.sectionsOf(course.id)[0];
  const sec2 = lms.createSection(admin, course.id, {name: 'شعبة 2', capacity: 30});
  lms.assignSectionTeacher(admin, sec1.id, 'dr.cs');
  lms.assignSectionTeacher(admin, sec2.id, 'dr.two');
  lms.assignSectionAssistant(admin, sec1.id, 'ta.cs');
  const meeting = lms.addMeeting(admin, sec1.id,
    {day: 1, start: '09:00', end: '10:00', type: 'lecture', room: 'A1'}).meeting
    || lms.sectionById(sec1.id).meetings[0];
  lms.addMeeting(admin, sec2.id, {day: 1, start: '11:00', end: '12:00', type: 'lecture'});
  for (const s of students.slice(0, 4)) {
    lms.enrollStudents(admin, course.id, [s.username], {sectionId: sec1.id});
  }
  lms.enrollStudents(admin, course.id, ['student5'], {sectionId: sec2.id});
  const setNow = (ms) => { now = ms; };
  try {
    await fn({
      dir, store, lms, admin, registrar, head, teacher, teacher2, ta,
      students, course, otherCourse, sec1, sec2, meeting, setNow,
      advance: (ms) => { now += ms; },
    });
  } finally { await rm(dir, {force: true, recursive: true}); }
}
const markAll = (lms, actor, sessionId, rows) =>
  lms.markAttendance(actor, sessionId, {records: rows});

test('capabilities: attendance presets per role', () => {
  const as = (role) => ({role, status: 'active'});
  assert.equal(can(as('teacher'), 'attendance.take'), true);
  assert.equal(can(as('teacher'), 'attendance.excuse_decide'), true);
  assert.equal(can(as('assistant'), 'attendance.take'), true);
  assert.equal(can(as('assistant'), 'attendance.excuse_decide'), false);
  assert.equal(can(as('admin'), 'attendance.take'), false);
  assert.equal(can(as('admin'), 'attendance.excuse_decide'), false);
  assert.equal(can(as('admin'), 'attendance.policy'), true);
  assert.equal(can(as('admin'), 'attendance.unlock'), true);
  assert.equal(can(as('registrar'), 'attendance.reports'), true);
  assert.equal(can(as('registrar'), 'attendance.unlock'), true);
  assert.equal(can(as('registrar'), 'attendance.policy'), false);
  assert.equal(can(as('registrar'), 'attendance.take'), false);
  assert.equal(can(as('department_head'), 'attendance.reports'), true);
  assert.equal(can(as('department_head'), 'attendance.unlock'), false);
  assert.equal(can(as('student'), 'attendance.view_course'), false);
});

test('sessions: materialize, ad-hoc, cancel exclusion, roster by enrollment, partial mark', async () => {
  await fixture(async ({lms, admin, teacher, students, course, sec1, meeting, setNow}) => {
    // Wrong weekday rejected; correct Monday materializes once (idempotent).
    assert.throws(() => lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-22', meetingId: meeting.id}), /يوم الاثنين/);
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    assert.equal(session.roster.length, 4);
    assert.equal(session.complete, false);
    const again = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    assert.equal(again.session.id, session.id);
    // Partial save: 2 marked, 2 unmarked.
    let result = markAll(lms, teacher, session.id, [
      {studentId: students[0].id, status: 'present'},
      {studentId: students[1].id, status: 'absent', note: 'دون عذر'},
    ]);
    assert.equal(result.session.markedCount, 2);
    assert.equal(result.session.complete, false);
    assert.equal(result.session.counts.unmarked, 2);
    // Absence notification same day, exactly once even after re-marking.
    const absentNotes = () => lms.data.notifications.filter(
      (n) => n.userId === students[1].id && n.type === 'attendance.absent');
    assert.equal(absentNotes().length, 1);
    markAll(lms, teacher, session.id, [{studentId: students[1].id, status: 'present'}]);
    markAll(lms, teacher, session.id, [{studentId: students[1].id, status: 'absent'}]);
    assert.equal(absentNotes().length, 1);
    // Bulk «الكل حاضر» shape: mark everyone, complete.
    result = markAll(lms, teacher, session.id,
      students.slice(0, 4).map((s) => ({studentId: s.id, status: 'present'})));
    assert.equal(result.session.complete, true);
    // Outsider student cannot be marked.
    assert.throws(() => markAll(lms, teacher, session.id,
      [{studentId: students[4].id, status: 'present'}]), /خارج قائمة الشعبة/);
    // Ad-hoc session + cancellation excludes it from percentages.
    const adhoc = lms.createAdhocSession(teacher, sec1.id, {
      date: '2026-12-21', start: '12:00', end: '13:00',
      type: 'discussion', title: 'جلسة تعويضية',
    }).session;
    markAll(lms, teacher, adhoc.id,
      students.slice(0, 4).map((s) => ({studentId: s.id, status: 'absent'})));
    let mine = lms.attendanceCourse(students[0], course.id);
    assert.equal(mine.summary.sessionsHeld, 2);
    assert.equal(mine.summary.absencePercent, 50);
    lms.cancelAttendanceSession(teacher, adhoc.id, {reason: 'تعطل القاعة'});
    mine = lms.attendanceCourse(students[0], course.id);
    assert.equal(mine.summary.sessionsHeld, 1);
    assert.equal(mine.summary.absencePercent, 0);
    assert.throws(() => markAll(lms, teacher, adhoc.id,
      [{studentId: students[0].id, status: 'present'}]), /ملغاة/);
    // Late enrollee is not on earlier rosters.
    setNow(Date.UTC(2026, 11, 28, 7, 0)); // next Monday
    const lateStudent = lms.users.createUser(
      {name: 'طالب متأخر التسجيل', username: 'student9', role: 'student',
        password: PW, mustChangePassword: false}, admin);
    lms.enrollStudents(admin, course.id, ['student9'], {sectionId: sec1.id});
    const next = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-28', meetingId: meeting.id}).session;
    assert.equal(next.roster.length, 5);
    const old = lms.getAttendanceSession(teacher, session.id).session;
    assert.equal(old.roster.length, 4);
    const lateSummary = lms.attendanceCourse(lateStudent, course.id).summary;
    assert.equal(lateSummary.sessionsHeld, 1); // only the new session
    assert.ok(lms.data.audit.some((a) => a.action === 'attendance.mark'));
  });
});

test('edit window: locks after 7 days, registrar unlocks with audit', async () => {
  await fixture(async ({lms, teacher, registrar, students, sec1, meeting, setNow}) => {
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, teacher, session.id, [{studentId: students[0].id, status: 'present'}]);
    setNow(Date.UTC(2026, 11, 28, 7, 0)); // exactly 7 days later: still editable
    markAll(lms, teacher, session.id, [{studentId: students[0].id, status: 'late'}]);
    setNow(Date.UTC(2026, 11, 29, 7, 0)); // day 8: locked
    assert.throws(() => markAll(lms, teacher, session.id,
      [{studentId: students[0].id, status: 'present'}]),
      (err) => err.code === 'locked' && err.status === 409);
    denied(() => lms.unlockAttendanceSession(teacher, session.id));
    const unlocked = lms.unlockAttendanceSession(registrar, session.id);
    assert.equal(unlocked.session.locked, false);
    markAll(lms, teacher, session.id, [{studentId: students[0].id, status: 'present'}]);
    assert.ok(lms.data.audit.some((a) => a.action === 'attendance.session.unlock'
      && a.actor.username === 'registrar1'));
    // Future session cannot be marked.
    const future = lms.createAdhocSession(teacher, sec1.id, {
      date: '2027-01-04', start: '09:00', end: '10:00', type: 'lecture',
    }).session;
    assert.throws(() => markAll(lms, teacher, future.id,
      [{studentId: students[0].id, status: 'present'}]), /مستقبلية/);
  });
});

test('check-in: rotating code, late threshold, rate limit, expiry, override, no code leak', async () => {
  await fixture(async ({lms, teacher, students, course, sec1, meeting, advance}) => {
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    // Student payloads never contain a code or secret.
    let studentView = lms.attendanceCourse(students[0], course.id);
    assert.equal(studentView.openCheckins.length, 0);
    const opened = lms.openCheckin(teacher, session.id, {minutes: 30});
    assert.match(opened.code, /^\d{6}$/);
    studentView = lms.attendanceCourse(students[0], course.id);
    assert.equal(studentView.openCheckins.length, 1);
    const serialized = JSON.stringify(studentView);
    assert.ok(!serialized.includes(opened.code));
    assert.ok(!serialized.includes('secret'));
    // Wrong codes: 5 failures lock further attempts for 5 minutes.
    for (let i = 0; i < 5; i++) {
      assert.throws(() => lms.studentCheckin(students[2], session.id, {code: '000000'}),
        (err) => err.status === 400 || opened.code === '000000');
    }
    if (opened.code !== '000000') {
      assert.throws(() => lms.studentCheckin(students[2], session.id,
        {code: lms.checkinCode(teacher, session.id).code}),
        (err) => err.status === 429);
      advance(5 * 60 * 1000 + 1000);
    }
    // On time (09:05 local) = present; idempotent.
    advance(0);
    const codeNow = lms.checkinCode(teacher, session.id).code;
    const first = lms.studentCheckin(students[0], session.id, {code: codeNow});
    assert.equal(first.status, 'present');
    assert.equal(lms.studentCheckin(students[0], session.id, {code: codeNow}).already, true);
    // After start+15min = late.
    advance(16 * 60 * 1000);
    const lateCode = lms.checkinCode(teacher, session.id).code;
    assert.equal(lms.studentCheckin(students[1], session.id, {code: lateCode}).status, 'late');
    // Teacher override afterwards.
    markAll(lms, teacher, session.id, [{studentId: students[1].id, status: 'absent'}]);
    assert.equal(lms.getAttendanceSession(teacher, session.id).session.roster
      .find((r) => r.studentId === students[1].id).status, 'absent');
    // Closed check-in rejects.
    lms.closeCheckin(teacher, session.id);
    assert.throws(() => lms.studentCheckin(students[3], session.id, {code: lateCode}),
      (err) => err.code === 'checkin_closed');
    // Expired check-in rejects.
    lms.openCheckin(teacher, session.id, {minutes: 5});
    const expiring = lms.checkinCode(teacher, session.id).code;
    advance(6 * 60 * 1000);
    assert.equal(lms.checkinCode(teacher, session.id).open, false);
    assert.throws(() => lms.studentCheckin(students[3], session.id, {code: expiring}),
      (err) => err.code === 'checkin_closed');
    // Student from another section gets 404, not the session.
    denied(() => lms.studentCheckin(students[4], session.id, {code: expiring}), 404);
  });
});

test('excuses: submit with attachment, TA cannot decide, approve changes denominator, reject keeps absent', async () => {
  await fixture(async ({dir, lms, teacher, ta, students, course, sec1, meeting}) => {
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, teacher, session.id, [
      {studentId: students[0].id, status: 'absent'},
      {studentId: students[1].id, status: 'absent'},
      {studentId: students[2].id, status: 'present'},
    ]);
    // Present student cannot request an excuse.
    assert.throws(() => lms.submitExcuse(students[2], session.id,
      {reason: 'كنت مريضاً'}), /للغياب المسجل فقط/);
    const {excuse} = lms.submitExcuse(students[0], session.id,
      {reason: 'مرض موثق بتقرير طبي'});
    assert.throws(() => lms.submitExcuse(students[0], session.id,
      {reason: 'طلب ثانٍ'}), /قيد المراجعة/);
    // Attachment through the file infra (5MB cap, magic checked by server).
    const context = lms.authorizeExcuseUpload(students[0], excuse.id, 'medical.pdf');
    assert.equal(context.maxBytes, 5 * 1024 * 1024);
    await mkdir(lms.filesDir, {recursive: true});
    await writeFile(join(lms.filesDir, 'excuse-file-1'), '%PDF-fake');
    const registered = lms.registerUploadedFile(students[0], context, {
      storedName: 'excuse-file-1', size: 9, sha256: 'x'.repeat(64),
    });
    assert.equal(registered.excuse.attachment.name, 'medical.pdf');
    // Download: owner + teacher + admin only; TA and classmates get 404.
    assert.ok(lms.fileForDownload(teacher, 'excuse-file-1'));
    denied(() => lms.fileForDownload(ta, 'excuse-file-1'), 404);
    denied(() => lms.fileForDownload(students[1], 'excuse-file-1'), 404);
    // Teacher notified; TA sees the request but cannot decide.
    assert.ok(lms.data.notifications.some((n) => n.userId === teacher.id
      && n.type === 'attendance.excuse_request'));
    const taView = lms.attendanceCourse(ta, course.id);
    assert.equal(taView.pendingExcuses, 1);
    assert.equal(taView.excuses[0].attachment.downloadUrl, undefined);
    denied(() => lms.decideExcuse(ta, excuse.id, {decision: 'approved'}));
    const before = lms.attendanceCourse(students[0], course.id).summary;
    assert.equal(before.absencePercent, 100);
    const decided = lms.decideExcuse(teacher, excuse.id,
      {decision: 'approved', note: 'شفاك الله'});
    assert.equal(decided.summary.excused, 1);
    assert.equal(decided.summary.denominator, 0);
    assert.equal(decided.summary.absencePercent, null);
    assert.ok(lms.data.notifications.some((n) => n.userId === students[0].id
      && n.type === 'attendance.excuse_decision'));
    // Reject path keeps the absence counted.
    const second = lms.submitExcuse(students[1], session.id,
      {reason: 'ازدحام مروري'}).excuse;
    const rejected = lms.decideExcuse(teacher, second.id,
      {decision: 'rejected', note: 'غير كافٍ'});
    assert.equal(rejected.summary.absent, 1);
    assert.equal(rejected.summary.absencePercent, 100);
    void dir;
  });
});

test('percentages: hand-computed fixture, threshold crossing notified once, at-risk reason', async () => {
  // Start before the first Monday session so enrollments predate it.
  await fixture(async ({lms, teacher, students, course, sec1, meeting, setNow}) => {
    const mondays = ['2026-11-16', '2026-11-23', '2026-11-30', '2026-12-07', '2026-12-14'];
    const statuses = ['present', 'late', 'absent', 'excused', 'absent'];
    for (let i = 0; i < mondays.length; i++) {
      setNow(Date.parse(`${mondays[i]}T07:00:00Z`));
      const {session} = lms.openAttendanceSession(teacher, sec1.id,
        {date: mondays[i], meetingId: meeting.id});
      markAll(lms, teacher, session.id, [
        {studentId: students[0].id, status: statuses[i]},
        {studentId: students[1].id, status: 'present'},
      ]);
      if (i === 3) {
        // present+late+absent+excused: denominator 3, absence 33.33 but
        // fewer than 4 counted sessions, so not over the bar yet.
        const mid = lms.attendanceCourse(students[0], course.id).summary;
        assert.equal(mid.denominator, 3);
        assert.equal(mid.state, 'approaching');
      }
    }
    const summary = lms.attendanceCourse(students[0], course.id).summary;
    // held 5, excused 1 -> denominator 4; present+late 2 -> 50%; absent 2 -> 50%.
    assert.deepEqual(
      [summary.sessionsHeld, summary.present, summary.late, summary.absent,
        summary.excused, summary.unmarked, summary.denominator,
        summary.attendancePercent, summary.absencePercent, summary.state, summary.barred],
      [5, 1, 1, 2, 1, 0, 4, 50, 50, 'over', true]);
    const warnings = () => lms.data.notifications.filter(
      (n) => n.userId === students[0].id && n.type === 'attendance.threshold');
    assert.equal(warnings().length, 1);
    // Another absence does not re-notify (no new crossing).
    setNow(Date.UTC(2026, 11, 21, 7, 0));
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, teacher, session.id, [{studentId: students[0].id, status: 'absent'}]);
    assert.equal(warnings().length, 1);
    // At-risk + progress carry the explicit absence reason/summary.
    const reports = lms.adminReports(lms.users.byUsername('admin'));
    const risk = reports.atRisk.find((r) => r.studentId === students[0].id);
    assert.ok(risk.reasons.some((r) => r.code === 'absence_over_threshold'));
    const progress = lms.studentProgress(students[0]);
    assert.equal(progress.courses[0].attendance.state, 'over');
    // Per-course tighter threshold; looser than global rejected.
    assert.throws(() => lms.setCourseAbsenceThreshold(teacher, course.id,
      {absenceThreshold: 40}), /تشديده فقط/);
    lms.setCourseAbsenceThreshold(teacher, course.id, {absenceThreshold: 10});
    assert.equal(lms.attendancePolicy(lms.courseById(course.id)).effectiveThreshold, 10);
    assert.equal(lms.attendanceCourse(students[1], course.id).summary.state, 'ok');
  }, Date.UTC(2026, 10, 15, 7, 0));
});

test('role scoping: TA assigned only, head department only, registrar/admin oversight', async () => {
  await fixture(async ({lms, admin, registrar, head, teacher, teacher2, ta,
    students, course, otherCourse, sec1, sec2, meeting}) => {
    const {session} = lms.openAttendanceSession(ta, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, ta, session.id, [{studentId: students[0].id, status: 'present'}]);
    // TA cannot take the unassigned section; its register is 404.
    const sec2Meeting = lms.sectionById(sec2.id).meetings[0];
    denied(() => lms.openAttendanceSession(ta, sec2.id,
      {date: '2026-12-21', meetingId: sec2Meeting.id}));
    denied(() => lms.attendanceRegister(ta, sec2.id), 404);
    // Course teacher of another section views but does not take sec1.
    assert.ok(lms.attendanceRegister(teacher2, sec1.id));
    denied(() => markAll(lms, teacher2, session.id,
      [{studentId: students[0].id, status: 'absent'}]));
    // Registrar: overview + register view, no marking, no policy.
    assert.ok(lms.attendanceOverview(registrar).courses.length >= 2);
    assert.ok(lms.attendanceRegister(registrar, sec1.id));
    denied(() => markAll(lms, registrar, session.id,
      [{studentId: students[0].id, status: 'absent'}]));
    denied(() => lms.setAbsenceThreshold(registrar, {absenceThreshold: 20}));
    // Admin: policy yes, marking/deciding no.
    assert.equal(lms.setAbsenceThreshold(admin, {absenceThreshold: 20}).globalThreshold, 20);
    denied(() => markAll(lms, admin, session.id,
      [{studentId: students[0].id, status: 'absent'}]));
    // Head: own department only; other department course is 404 everywhere.
    assert.ok(lms.attendanceCourse(head, course.id));
    assert.deepEqual(lms.attendanceOverview(head).courses.map((c) => c.code), ['CS101']);
    denied(() => lms.attendanceCourse(head, otherCourse.id), 404);
    denied(() => lms.attendanceOverview(head, {courseId: otherCourse.id}), 404);
    denied(() => lms.holidayCancelAttendance(head,
      {from: '2026-12-21', to: '2026-12-21', reason: 'عطلة'}));
    // Student: own summary/history only, no register, no classmates.
    const mine = lms.attendanceCourse(students[0], course.id);
    assert.equal(mine.students, undefined);
    assert.ok(!JSON.stringify(mine).includes(students[1].name));
    denied(() => lms.attendanceRegister(students[0], sec1.id));
    denied(() => lms.getAttendanceSession(students[4], session.id), 404);
    void teacher;
  });
});

test('holiday cancel: bulk range, marked sessions skipped and reported', async () => {
  await fixture(async ({lms, registrar, teacher, students, course, sec1, meeting}) => {
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, teacher, session.id, [{studentId: students[0].id, status: 'present'}]);
    const report = lms.holidayCancelAttendance(registrar, {
      from: '2026-12-21', to: '2026-12-28', reason: 'عطلة رسمية',
    });
    // sec1 marked session skipped; sec1 12-28 created cancelled;
    // sec2 both Mondays created cancelled.
    assert.equal(report.skippedWithRecords, 1);
    assert.equal(report.created, 3);
    const again = lms.holidayCancelAttendance(registrar, {
      from: '2026-12-21', to: '2026-12-28', reason: 'عطلة رسمية',
    });
    assert.equal(again.alreadyCancelled, 3);
    assert.equal(again.skippedWithRecords, 1);
    const mine = lms.attendanceCourse(students[0], course.id).summary;
    assert.equal(mine.sessionsHeld, 1);
    assert.throws(() => lms.holidayCancelAttendance(registrar, {
      from: '2026-12-01', to: '2027-01-15', reason: 'طويلة',
    }), /31 يوماً/);
  });
});

test('register + overview CSV: BOM, Arabic headers, grid cells', async () => {
  await fixture(async ({lms, registrar, teacher, students, sec1, meeting}) => {
    const {session} = lms.openAttendanceSession(teacher, sec1.id,
      {date: '2026-12-21', meetingId: meeting.id});
    markAll(lms, teacher, session.id, [
      {studentId: students[0].id, status: 'present'},
      {studentId: students[1].id, status: 'late'},
      {studentId: students[2].id, status: 'absent'},
    ]);
    const register = lms.attendanceRegister(teacher, sec1.id);
    assert.equal(register.sessions.length, 1);
    assert.equal(register.rows.find((r) => r.studentId === students[3].id).cells[0],
      'unmarked');
    const csv = lms.attendanceRegisterCsv(teacher, sec1.id);
    assert.ok(csv.csv.startsWith('\uFEFF'));
    assert.ok(csv.csv.includes('نسبة الحضور %'));
    assert.ok(csv.csv.includes('حاضر'));
    const overviewCsv = lms.attendanceOverviewCsv(registrar);
    assert.ok(overviewCsv.csv.startsWith('\uFEFF'));
    assert.ok(overviewCsv.csv.includes('متوسط الحضور %'));
    const overview = lms.attendanceOverview(registrar);
    const cs101 = overview.courses.find((c) => c.code === 'CS101');
    // sec1: present+late=2 of denominator 4 (incl. unmarked) = 50%.
    assert.equal(cs101.sections[0].averageAttendance, 50);
  });
});

test('migration: v17 data without attendance arrays loads with defaults', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-attendance-migrate-'));
  try {
    const store = new UserStore(dir);
    const admin = store.createUser(
      {name: 'الأدمن', username: 'admin', role: 'admin', password: PW,
        mustChangePassword: false}, null);
    const before = new LmsStore(dir, {users: store});
    const course = before.createCourse(admin, {
      code: 'CS101', titleAr: 'مقدمة', term: '2026-1', creditHours: 3,
    });
    // Strip phase-11 fields to simulate a v17 data file.
    const raw = JSON.parse(await readFile(join(dir, 'lms.json'), 'utf8'));
    delete raw.attendanceSessions;
    delete raw.attendanceRecords;
    delete raw.excuseRequests;
    for (const c of raw.courses) delete c.absenceThresholdOverride;
    await writeFile(join(dir, 'lms.json'), JSON.stringify(raw));
    const after = new LmsStore(dir, {users: store});
    assert.deepEqual(after.data.attendanceSessions, []);
    assert.deepEqual(after.data.attendanceRecords, []);
    assert.deepEqual(after.data.excuseRequests, []);
    assert.equal(after.courseById(course.id).absenceThresholdOverride, null);
    assert.equal(after.attendancePolicy().globalThreshold, 25);
  } finally { await rm(dir, {force: true, recursive: true}); }
});

test('HTTP: teacher marks, student checks in and excuses, registrar report', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-attendance-http-'));
  const store = new UserStore(dir);
  const mk = (name, username, role, extra = {}) => store.createUser(
    {name, username, role, password: PW, mustChangePassword: false, ...extra}, null);
  const admin = mk('الأدمن', 'admin', 'admin');
  mk('شؤون الطلبة', 'registrar1', 'registrar');
  mk('دكتور', 'dr.cs', 'teacher');
  mk('طالب', 'student1', 'student');
  mk('طالب ثانٍ', 'student2', 'student');
  const setup = new LmsStore(dir, {users: store, timezone: 'Asia/Hebron'});
  const course = setup.createCourse(admin, {
    code: 'CS101', titleAr: 'مقدمة', term: '2026-1', creditHours: 3,
  });
  const sec = setup.sectionsOf(course.id)[0];
  setup.assignSectionTeacher(admin, sec.id, 'dr.cs');
  // Meeting today (whatever weekday the test runs) so check-in is live.
  const local = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Hebron', weekday: 'short', year: 'numeric',
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => local.find((x) => x.type === t)?.value;
  const day = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6}[get('weekday')];
  const today = `${get('year')}-${get('month')}-${get('day')}`;
  const startMinutes = Math.max(0, Number(get('hour')) * 60 + Number(get('minute')) - 5);
  const start = `${String(Math.floor(startMinutes / 60)).padStart(2, '0')}:${String(startMinutes % 60).padStart(2, '0')}`;
  const endMinutes = Math.min(1439, startMinutes + 60);
  const end = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
  setup.addMeeting(admin, sec.id, {day, start, end, type: 'lecture'});
  const meetingId = setup.sectionById(sec.id).meetings[0].id;
  setup.enrollStudents(admin, course.id, ['student1', 'student2']);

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
    try { json = JSON.parse(text); } catch { /* csv/html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username) => {
    const res = await call('/api/auth/login',
      {method: 'POST', body: {username, password: PW}});
    return res.headers.get('set-cookie')?.split(';')[0];
  };
  try {
    const health = await call('/healthz');
    assert.equal(health.json.version, '19.0.0');
    const teacherCookie = await login('dr.cs');
    const studentCookie = await login('student1');
    const student2Cookie = await login('student2');
    const registrarCookie = await login('registrar1');
    const opened = await call(`/api/lms/sections/${sec.id}/attendance/sessions`, {
      method: 'POST', cookie: teacherCookie, body: {date: today, meetingId},
    });
    assert.equal(opened.status, 200);
    const sessionId = opened.json.session.id;
    const checkin = await call(
      `/api/lms/attendance/sessions/${sessionId}/checkin/open`,
      {method: 'POST', cookie: teacherCookie, body: {minutes: 10}});
    assert.equal(checkin.status, 200);
    assert.match(checkin.json.code, /^\d{6}$/);
    // Student course-attendance payload has no code.
    const studentView = await call(`/api/lms/courses/${course.id}/attendance`,
      {cookie: studentCookie});
    assert.equal(studentView.json.openCheckins.length, 1);
    assert.ok(!studentView.text.includes(checkin.json.code));
    const checked = await call(`/api/lms/attendance/sessions/${sessionId}/checkin`, {
      method: 'POST', cookie: studentCookie, body: {code: checkin.json.code},
    });
    assert.equal(checked.json.status, 'present');
    // Teacher marks student2 absent; student2 excuses; teacher approves.
    const users = await call('/api/admin/users?role=student', {cookie: registrarCookie});
    const s2 = users.json.users.find((u) => u.username === 'student2');
    const marked = await call(`/api/lms/attendance/sessions/${sessionId}/mark`, {
      method: 'POST', cookie: teacherCookie,
      body: {records: [{studentId: s2.id, status: 'absent'}]},
    });
    assert.equal(marked.status, 200);
    const excuse = await call(`/api/lms/attendance/sessions/${sessionId}/excuse`, {
      method: 'POST', cookie: student2Cookie, body: {reason: 'ظرف عائلي موثق'},
    });
    assert.equal(excuse.status, 201);
    const decided = await call(
      `/api/lms/attendance/excuses/${excuse.json.excuse.id}/decide`,
      {method: 'POST', cookie: teacherCookie, body: {decision: 'approved'}});
    assert.equal(decided.json.summary.excused, 1);
    // Registrar overview + CSV; student denied admin attendance.
    const overview = await call('/api/admin/attendance', {cookie: registrarCookie});
    assert.equal(overview.status, 200);
    assert.equal(overview.json.totals.sessionsHeld, 1);
    const csv = await call('/api/admin/attendance/export.csv', {cookie: registrarCookie});
    // fetch().text() strips the BOM; BOM itself is unit-tested above.
    assert.ok(csv.text.includes('متوسط الحضور %'));
    assert.equal((await call('/api/admin/attendance', {cookie: studentCookie})).status, 403);
    // Register CSV for teacher.
    const registerCsv = await call(
      `/api/lms/sections/${sec.id}/attendance/register.csv`, {cookie: teacherCookie});
    assert.ok(registerCsv.text.includes('نسبة الحضور %'));
  } finally {
    await server.masarShutdown();
    await rm(dir, {force: true, recursive: true});
  }
});
