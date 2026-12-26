import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore, meetingsOverlap} from '../src/lms.mjs';
import {makeMasarServer} from '../server.mjs';

// Sunday 2026-12-20 07:00 UTC = 09:00 in Asia/Hebron.
const NOW = Date.parse('2026-12-20T07:00:00Z');
const clock = () => NOW;

function stubUsers(list) {
  const byId = new Map(list.map((u) => [u.id, u]));
  const byName = new Map(list.map((u) => [u.username, u]));
  return {byId: (id) => byId.get(id) || null, byUsername: (n) => byName.get(String(n).toLowerCase()) || null};
}
const admin = {id: 'admin-id', name: 'الأدمن', username: 'admin', role: 'admin'};
const teacher1 = {id: 't1', name: 'د. سارة', username: 'dr.sara', role: 'teacher'};
const teacher2 = {id: 't2', name: 'د. عمر', username: 'dr.omar', role: 'teacher'};
const student1 = {id: 's1', name: 'طالب أول', username: 'student1', role: 'student'};
const student2 = {id: 's2', name: 'طالب ثانٍ', username: 'student2', role: 'student'};
const ALL = [admin, teacher1, teacher2, student1, student2];

async function withStore(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-sections-test-'));
  try {
    const store = new LmsStore(dir, {clock, users: stubUsers(ALL), timezone: 'Asia/Hebron'});
    await fn({dir, store});
  } finally {
    await rm(dir, {force: true, recursive: true});
  }
}
const courseInput = (code) => ({
  code, titleAr: `مقرر ${code}`, term: '2026/2027-1', creditHours: 3,
});

test('v10 data migrates losslessly: default section receives enrollments and teachers', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-migrate-test-'));
  try {
    const v10 = {
      version: 1,
      courses: [{
        id: 'course-1', code: 'CS 201', titleAr: 'هياكل البيانات', titleEn: '',
        description: '', term: '2026/2027-1', creditHours: 3, status: 'active',
        teacherIds: ['t1'], createdBy: 'admin',
        createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z',
      }],
      enrollments: [{
        id: 'enroll-1', courseId: 'course-1', studentId: 's1', status: 'active',
        enrolledBy: 'admin', enrolledAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      }],
      announcements: [], resources: [],
      assignments: [{
        id: 'asg-1', courseId: 'course-1', authorId: 't1', title: 'واجب قديم',
        instructions: '', dueAt: '2027-01-01T00:00:00.000Z', maxScore: 100,
        status: 'published', createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      }],
      submissions: [], gradeItems: [], gradeScores: [], files: [],
      quizzes: [], quizAttempts: [], audit: [],
    };
    await writeFile(join(dir, 'lms.json'), JSON.stringify(v10));
    const store = new LmsStore(dir, {clock, users: stubUsers(ALL)});
    const sections = store.listSections(admin, 'course-1').sections;
    assert.equal(sections.length, 1);
    assert.equal(sections[0].name, 'شعبة 1');
    assert.equal(sections[0].enrolledCount, 1);
    assert.deepEqual(sections[0].teachers.map((t) => t.id), ['t1']);
    const detail = store.courseDetail(student1, 'course-1');
    assert.equal(detail.course.mySection.name, 'شعبة 1');
    assert.equal(detail.assignments[0].title, 'واجب قديم'); // untouched
    // Migration is persisted and stable across reloads.
    const saved = JSON.parse(await readFile(join(dir, 'lms.json'), 'utf8'));
    assert.equal(saved.version, 2);
    assert.equal(saved.enrollments[0].sectionId, sections[0].id);
    const reloaded = new LmsStore(dir, {clock, users: stubUsers(ALL)});
    assert.equal(reloaded.listSections(admin, 'course-1').sections[0].id, sections[0].id);
  } finally {
    await rm(dir, {force: true, recursive: true});
  }
});

test('overlap logic: partial and contained clash, back-to-back and other days do not', () => {
  const a = {day: 0, start: '10:00', end: '11:00'};
  assert.equal(meetingsOverlap(a, {day: 0, start: '10:30', end: '11:30'}), true);
  assert.equal(meetingsOverlap(a, {day: 0, start: '10:15', end: '10:45'}), true);
  assert.equal(meetingsOverlap(a, {day: 0, start: '09:00', end: '12:00'}), true);
  assert.equal(meetingsOverlap(a, {day: 0, start: '11:00', end: '12:00'}), false);
  assert.equal(meetingsOverlap(a, {day: 0, start: '09:00', end: '10:00'}), false);
  assert.equal(meetingsOverlap(a, {day: 1, start: '10:00', end: '11:00'}), false);
});

test('sections: capacity, student/teacher/room conflicts with audited override, transfer, bulk report', async () => {
  await withStore(async ({store}) => {
    const courseA = store.createCourse(admin, {
      ...courseInput('CS 201'),
      section: {name: 'شعبة 1', capacity: 1, room: 'R1',
        meetings: [{day: 0, start: '10:00', end: '11:00', type: 'lecture'}]},
    });
    const [secA1] = store.listSections(admin, courseA.id).sections;
    store.assignSectionTeacher(admin, secA1.id, 'dr.sara');
    // Adjacent meeting in the same room is fine.
    const secA2 = store.createSection(admin, courseA.id, {
      name: 'شعبة 2', capacity: 30, room: 'R1', teacherUsernames: ['dr.omar'],
      meetings: [{day: 0, start: '11:00', end: '12:00', type: 'lab'}],
    });
    // Duplicate section name in the same course is rejected.
    assert.throws(() => store.createSection(admin, courseA.id, {name: 'شعبة 1'}),
      (err) => err.code === 'code_taken');

    // Capacity: section 1 holds one student; bulk report says full.
    let report = store.enrollStudents(admin, courseA.id, ['student1'], {sectionId: secA1.id});
    assert.equal(report.added.length, 1);
    report = store.enrollStudents(admin, courseA.id, ['student2'], {sectionId: secA1.id});
    assert.equal(report.added.length, 0);
    assert.equal(report.full.length, 1);
    assert.match(report.full[0].message, /ممتلئة/);
    report = store.enrollStudents(admin, courseA.id, ['student2'], {sectionId: secA2.id});
    assert.equal(report.added.length, 1);

    // Student conflict: course B overlaps student1's Sunday 10:00 lecture.
    const courseB = store.createCourse(admin, {
      ...courseInput('MATH 101'),
      section: {name: 'شعبة 1', room: 'R2',
        meetings: [{day: 0, start: '10:30', end: '11:30', type: 'lecture'}]},
    });
    report = store.enrollStudents(admin, courseB.id, ['student1']);
    assert.equal(report.added.length, 0);
    assert.equal(report.conflicts.length, 1);
    assert.match(report.conflicts[0].message, /تعارض جدول/);
    assert.match(report.conflicts[0].message, /CS 201/);
    // Explicit admin override enrolls and is reported + audited.
    report = store.enrollStudents(admin, courseB.id, ['student1'], {overrideConflicts: true});
    assert.equal(report.added.length, 1);
    assert.equal(report.overridden.length, 1);
    assert.ok(store.audit.some((a) => a.action === 'enrollment.add' && /تجاوز تعارض/.test(a.detail)));

    // Teacher conflict: dr.sara already teaches Sun 10:00-11:00.
    const [secB] = store.listSections(admin, courseB.id).sections;
    assert.throws(() => store.assignSectionTeacher(admin, secB.id, 'dr.sara'),
      (err) => err.code === 'conflict' && /تعارض دكتور/.test(err.message));
    const assigned = store.assignSectionTeacher(admin, secB.id, 'dr.sara', {overrideConflicts: true});
    assert.ok(assigned.teachers.some((t) => t.id === 't1'));

    // Room conflict: R1 is busy Sun 10:00-11:00; an online meeting is fine.
    assert.throws(() => store.createSection(admin, courseB.id, {
      name: 'شعبة 2', room: 'r1',
      meetings: [{day: 0, start: '10:15', end: '11:15', type: 'lecture'}],
    }), (err) => err.code === 'conflict' && /تعارض قاعة/.test(err.message));
    const online = store.createSection(admin, courseB.id, {
      name: 'شعبة 2',
      meetings: [{day: 0, start: '10:15', end: '11:15', type: 'lecture',
        onlineUrl: 'https://meet.example.com/math'}],
    });
    assert.equal(online.meetings[0].room, '');

    // Transfer: full section rejects; after raising capacity it works;
    // lowering capacity below enrollment is blocked.
    const members = store.courseDetail(admin, courseA.id).members.students;
    const s2Enrollment = members.find((m) => m.username === 'student2');
    assert.throws(
      () => store.transferStudent(admin, courseA.id, s2Enrollment.enrollmentId, secA1.id),
      (err) => err.code === 'section_full');
    store.updateSection(admin, secA1.id, {capacity: 2});
    const moved = store.transferStudent(admin, courseA.id, s2Enrollment.enrollmentId, secA1.id);
    assert.equal(moved.sectionName, 'شعبة 1');
    assert.throws(() => store.updateSection(admin, secA1.id, {capacity: 1}),
      (err) => err.status === 409 && /خفض سعة/.test(err.message));
    // Teacher/student cannot manage sections.
    assert.throws(() => store.createSection(teacher1, courseA.id, {name: 'شعبة 9'}),
      (err) => err.status === 403);
    assert.throws(() => store.addMeeting(student1, secA1.id,
      {day: 1, start: '09:00', end: '10:00'}), (err) => err.status === 403);
  });
});

test('timetable assembly, today/next, .ics export, privacy and archived read-only', async () => {
  await withStore(async ({store}) => {
    const course = store.createCourse(admin, {
      ...courseInput('CS 201'),
      section: {name: 'شعبة 1', room: 'قاعة 3; مبنى أ',
        meetings: [
          {day: 0, start: '10:00', end: '11:00', type: 'lecture'},
          {day: 2, start: '12:00', end: '13:00', type: 'lab', room: 'مختبر 1'},
        ]},
    });
    const [section] = store.listSections(admin, course.id).sections;
    store.assignSectionTeacher(admin, section.id, 'dr.sara');
    store.enrollStudents(admin, course.id, ['student1']);

    const tt = store.timetable(student1);
    assert.equal(tt.timezone, 'Asia/Hebron');
    assert.equal(tt.todayDay, 0); // Sunday
    assert.equal(tt.todayLectures.length, 1);
    assert.equal(tt.todayLectures[0].state, 'upcoming'); // 09:00 local, starts 10:00
    assert.equal(tt.nextLecture.courseCode, 'CS 201');
    assert.equal(tt.nextLecture.startsInMinutes, 60);
    assert.equal(tt.days[0].entries.length, 1);
    assert.equal(tt.days[2].entries[0].typeLabel, 'مختبر');

    // Teacher sees own timetable with roster count.
    const teacherTt = store.timetable(teacher1);
    assert.equal(teacherTt.meetings.length, 2);
    assert.equal(teacherTt.meetings[0].enrolledCount, 1);
    // Another teacher / unenrolled student see nothing of this course.
    assert.equal(store.timetable(teacher2).meetings.length, 0);
    assert.equal(store.timetable(student2).meetings.length, 0);
    assert.throws(() => store.listSections(student2, course.id),
      (err) => err.status === 403);
    // Student sees only their own section, never other sections/rosters.
    store.createSection(admin, course.id, {name: 'شعبة 2'});
    assert.deepEqual(store.listSections(student1, course.id).sections.map((x) => x.name),
      ['شعبة 1']);

    const ics = store.timetableIcs(student1);
    assert.match(ics, /BEGIN:VCALENDAR/);
    assert.match(ics, /DTSTART;TZID=Asia\/Hebron:20261220T100000/);
    assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=SU;UNTIL=/);
    assert.match(ics, /SUMMARY:CS 201 .*شعبة 1/);
    assert.match(ics, /LOCATION:قاعة 3\\; مبنى أ/); // escaped semicolon
    assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2);

    // Archived section: no meeting edits or enrollment, timetable still shown.
    store.updateSection(admin, section.id, {status: 'archived'});
    assert.throws(() => store.addMeeting(admin, section.id,
      {day: 1, start: '09:00', end: '10:00'}), (err) => err.status === 409);
    assert.throws(() => store.enrollStudents(admin, course.id, ['student2'],
      {sectionId: section.id}), (err) => err.status === 409);
    assert.equal(store.timetable(student1).meetings.length, 2);
  });
});

test('HTTP: sections, enrollment into a section, student timetable + .ics, permissions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-sections-http-'));
  const store = new UserStore(dir, {clock});
  store.createUser({name: 'الأدمن', username: 'admin', role: 'admin',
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
    try { json = JSON.parse(text); } catch { /* ics/html */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try {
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
        body: {currentPassword: 'temporary password', newPassword: `${username} own password`},
      });
      return {cookie: session.cookie};
    };
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const student = await makeUser('student', 'student1', 'طالب أول');

    assert.equal((await call('/api/lms/timetable')).status, 401);
    const created = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {...courseInput('CS 201'),
        section: {name: 'شعبة 1', capacity: 40, room: 'R1',
          meetings: [{day: 0, start: '10:00', end: '11:00', type: 'lecture'}]}},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const courseId = created.json.course.id;
    const sec2 = await call(`/api/lms/courses/${courseId}/sections`, {
      method: 'POST', cookie: adminCookie,
      body: {name: 'شعبة 2', capacity: 2, room: 'R2',
        meetings: [{day: 1, start: '12:00', end: '13:30', type: 'lab'}]},
    });
    assert.equal(sec2.status, 201, JSON.stringify(sec2.json));
    // Teacher cannot create/edit sections.
    assert.equal((await call(`/api/lms/courses/${courseId}/sections`, {
      method: 'POST', cookie: teacher.cookie, body: {name: 'شعبة 3'},
    })).status, 403);
    assert.equal((await call(`/api/lms/sections/${sec2.json.section.id}`, {
      method: 'PATCH', cookie: teacher.cookie, body: {capacity: 5},
    })).status, 403);

    await call(`/api/lms/sections/${sec2.json.section.id}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
    });
    const enroll = await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie,
      body: {usernames: ['student1'], sectionId: sec2.json.section.id},
    });
    assert.equal(enroll.json.report.added.length, 1);
    assert.equal(enroll.json.report.section.name, 'شعبة 2');

    const tt = await call('/api/lms/timetable', {cookie: student.cookie});
    assert.equal(tt.status, 200);
    assert.equal(tt.json.meetings.length, 1);
    assert.equal(tt.json.meetings[0].sectionName, 'شعبة 2');
    assert.equal(tt.json.meetings[0].dayName, 'الاثنين');
    assert.equal(tt.json.nextLecture.sectionName, 'شعبة 2');

    const ics = await call('/api/lms/timetable.ics', {cookie: student.cookie});
    assert.equal(ics.status, 200);
    assert.match(ics.headers.get('content-type'), /text\/calendar/);
    assert.match(ics.text, /BYDAY=MO/);
    assert.match(ics.text, /DTSTART;TZID=Asia\/Hebron:20261221T120000/);

    const teacherTt = await call('/api/lms/timetable', {cookie: teacher.cookie});
    assert.equal(teacherTt.json.meetings.length, 1);
    // Admin master schedule filters.
    const filtered = await call('/api/lms/timetable?day=0', {cookie: adminCookie});
    assert.equal(filtered.json.meetings.length, 1);
    assert.equal(filtered.json.meetings[0].sectionName, 'شعبة 1');
    assert.deepEqual(filtered.json.rooms.sort(), ['R1', 'R2']);
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
