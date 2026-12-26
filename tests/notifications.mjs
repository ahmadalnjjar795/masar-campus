import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {LmsStore} from '../src/lms.mjs';
import {makeMasarServer} from '../server.mjs';

let now = Date.parse('2026-12-20T07:00:00Z');
const clock = () => now;
const iso = (ms) => new Date(ms).toISOString();
const HOUR = 3600 * 1000;

function stubUsers(list) {
  const byId = new Map(list.map((u) => [u.id, u]));
  const byName = new Map(list.map((u) => [u.username, u]));
  return {
    users: list,
    byId: (id) => byId.get(id) || null,
    byUsername: (n) => byName.get(String(n).toLowerCase()) || null,
  };
}
const admin = {id: 'admin-id', name: 'الأدمن', username: 'admin', role: 'admin', status: 'active'};
const teacher1 = {id: 't1', name: 'د. سارة', username: 'dr.sara', role: 'teacher', status: 'active'};
const teacher2 = {id: 't2', name: 'د. عمر', username: 'dr.omar', role: 'teacher', status: 'active'};
const student1 = {id: 's1', name: 'طالب أول', username: 'student1', role: 'student', status: 'active'};
const student2 = {id: 's2', name: 'طالب ثانٍ', username: 'student2', role: 'student', status: 'active'};
const student3 = {id: 's3', name: 'طالب ثالث', username: 'student3', role: 'student', status: 'active'};
const ALL = [admin, teacher1, teacher2, student1, student2, student3];

async function withStore(fn) {
  now = Date.parse('2026-12-20T07:00:00Z');
  const dir = await mkdtemp(join(tmpdir(), 'masar-notify-test-'));
  try {
    const store = new LmsStore(dir, {clock, users: stubUsers(ALL), timezone: 'Asia/Hebron'});
    await fn({dir, store});
  } finally {
    await rm(dir, {force: true, recursive: true});
  }
}
function setupCourse(store) {
  const course = store.createCourse(admin, {
    code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1', creditHours: 3,
  });
  store.assignTeacher(admin, course.id, 'dr.sara');
  store.enrollStudents(admin, course.id, ['student1', 'student2']);
  return course;
}
const byType = (store, user, type) =>
  store.listNotifications(user, {limit: 200}).notifications.filter((n) => n.type === type);

test('events notify the right recipients, respect preferences, hide scores', async () => {
  await withStore(async ({store}) => {
    const course = setupCourse(store);
    // Enrollment + teacher assignment are system notifications.
    assert.equal(byType(store, student1, 'enrollment.add').length, 1);
    assert.equal(byType(store, teacher1, 'section.teacher_assigned').length, 1);
    // System category cannot be muted.
    store.setNotificationPreferences(student2, {muted: ['announcements', 'system']});
    const prefs = store.notificationPreferences(student2).categories;
    assert.equal(prefs.find((c) => c.category === 'announcements').muted, true);
    assert.equal(prefs.find((c) => c.category === 'system').muted, false);

    store.addAnnouncement(teacher1, course.id, {title: 'تنبيه مهم', body: 'المحاضرة غداً في القاعة 3'});
    assert.equal(byType(store, student1, 'announcement.create').length, 1);
    assert.equal(byType(store, student2, 'announcement.create').length, 0); // muted
    assert.equal(byType(store, teacher1, 'announcement.create').length, 0); // actor
    assert.equal(byType(store, student3, 'announcement.create').length, 0); // not enrolled

    const assignment = store.createAssignment(teacher1, course.id, {
      title: 'الواجب الأول', dueAt: iso(now + 72 * HOUR), maxScore: 100, status: 'published',
    });
    assert.equal(byType(store, student1, 'assignment.publish').length, 1);
    const submission = store.submitAssignment(student1, assignment.id, {text: 'إجابتي'});
    store.gradeSubmission(teacher1, submission.id, {score: 95, feedback: 'أحسنت'});
    const graded = byType(store, student1, 'submission.graded');
    assert.equal(graded.length, 1);
    assert.doesNotMatch(`${graded[0].title} ${graded[0].body}`, /95/); // no score leak
    assert.equal(byType(store, student2, 'submission.graded').length, 0);

    // Lecture uploads collapse into one unread notification within 10 min.
    for (const name of ['lecture-1.pdf', 'lecture-2.pdf']) {
      const context = store.authorizeLectureUpload(teacher1, course.id, name);
      store.registerUploadedFile(teacher1, context, {
        storedName: `file-${name}`, size: 100, sha256: 'x'.repeat(64), title: name,
      });
    }
    const fileNotes = byType(store, student1, 'lecture.file.upload');
    assert.equal(fileNotes.length, 1);
    assert.equal(fileNotes[0].count, 2);

    // Quiz publish + essay grading + results release (hidden policy).
    const quiz = store.createQuiz(teacher1, course.id, {
      title: 'اختبار قصير', openAt: iso(now - HOUR), closeAt: iso(now + 48 * HOUR),
      durationMinutes: 30, attemptsAllowed: 1, resultsPolicy: 'hidden', status: 'published',
      questions: [
        {type: 'single', text: 'سؤال؟', points: 10,
          choices: [{text: 'أ', correct: true}, {text: 'ب', correct: false}]},
        {type: 'essay', text: 'اشرح', points: 10},
      ],
    });
    assert.equal(byType(store, student1, 'quiz.publish').length, 1);
    const started = store.startAttempt(student1, quiz.id);
    store.saveAnswer(student1, started.attempt.id,
      {questionId: quiz.questions[1].id, text: 'شرحي'});
    store.submitAttempt(student1, started.attempt.id);
    store.gradeEssay(teacher1, started.attempt.id,
      {questionId: quiz.questions[1].id, score: 8, feedback: 'جيد'});
    const essayNotes = byType(store, student1, 'quiz.essay.graded');
    assert.equal(essayNotes.length, 1);
    assert.doesNotMatch(`${essayNotes[0].title} ${essayNotes[0].body}`, /\b8\b/);
    assert.equal(byType(store, student1, 'quiz.results').length, 0); // still hidden
    store.updateQuiz(teacher1, quiz.id, {resultsReleased: true});
    assert.equal(byType(store, student1, 'quiz.results').length, 1);
    assert.equal(byType(store, student2, 'quiz.results').length, 0); // no attempt

    // Unread / read / mark-all / delete / clear-read.
    const before = store.unreadCounts(student1.id).notifications;
    assert.ok(before > 3);
    const first = store.listNotifications(student1).notifications[0];
    store.markNotificationRead(student1, first.id);
    assert.equal(store.unreadCounts(student1.id).notifications, before - 1);
    store.markAllNotificationsRead(student1);
    assert.equal(store.unreadCounts(student1.id).notifications, 0);
    const cleared = store.clearReadNotifications(student1);
    assert.ok(cleared.deleted >= before);
    assert.equal(store.listNotifications(student1).notifications.length, 0);
    assert.throws(() => store.markNotificationRead(student1, first.id),
      (err) => err.status === 404);
    // Another user's notification is invisible.
    const other = store.listNotifications(student2).notifications[0];
    assert.throws(() => store.deleteNotification(student1, other.id),
      (err) => err.status === 404);
  });
});

test('reminders: due-soon and quiz windows are deduped and skip submitters', async () => {
  await withStore(async ({store}) => {
    const course = setupCourse(store);
    const assignment = store.createAssignment(teacher1, course.id, {
      title: 'واجب قريب', dueAt: iso(now + 12 * HOUR), maxScore: 10, status: 'published',
    });
    store.submitAssignment(student1, assignment.id, {text: 'سلّمت'});
    const opening = store.createQuiz(teacher1, course.id, {
      title: 'يفتح قريباً', openAt: iso(now + 6 * HOUR), closeAt: iso(now + 30 * HOUR),
      durationMinutes: 20, resultsPolicy: 'after_close', status: 'published',
      questions: [{type: 'true_false', text: 'عبارة', points: 5, correctIsTrue: true}],
    });
    const closing = store.createQuiz(teacher1, course.id, {
      title: 'يُغلق قريباً', openAt: iso(now - HOUR), closeAt: iso(now + 5 * HOUR),
      durationMinutes: 20, resultsPolicy: 'after_close', status: 'published',
      questions: [{type: 'true_false', text: 'عبارة', points: 5, correctIsTrue: true}],
    });
    const started = store.startAttempt(student1, closing.id);
    store.submitAttempt(student1, started.attempt.id);

    store.generateReminders();
    store.generateReminders(); // dedupe: second sweep adds nothing
    assert.equal(byType(store, student1, 'assignment.due_soon').length, 0); // submitted
    assert.equal(byType(store, student2, 'assignment.due_soon').length, 1);
    assert.equal(byType(store, student1, 'quiz.opening_soon').length, 1);
    assert.equal(byType(store, student2, 'quiz.opening_soon').length, 1);
    assert.equal(byType(store, student1, 'quiz.closing_soon').length, 0); // submitted
    assert.equal(byType(store, student2, 'quiz.closing_soon').length, 1);
    assert.ok(opening.id && closing.id);

    // after_close results become visible after close: one notification.
    now += 6 * HOUR;
    store.generateReminders();
    store.generateReminders();
    assert.equal(byType(store, student1, 'quiz.results').length, 1);
    assert.equal(byType(store, student2, 'quiz.results').length, 0);
  });
});

test('messaging: contact rules, broadcast privacy, block, report, rate limit', async () => {
  await withStore(async ({store}) => {
    const course = setupCourse(store);
    // Student↔student and unenrolled-teacher contact are denied.
    assert.throws(() => store.startConversation(student1, {userId: student2.id}),
      (err) => err.status === 403);
    assert.throws(() => store.startConversation(student1, {userId: teacher2.id}),
      (err) => err.status === 403);
    assert.equal(store.listContacts(student1).contacts.some((c) => c.id === student2.id), false);
    assert.equal(store.listContacts(student1).contacts.some((c) => c.id === teacher1.id), true);
    // No usernames leak into messaging contacts.
    assert.equal(JSON.stringify(store.listContacts(student1)).includes('dr.sara'), false);

    const {conversation} = store.startConversation(student1,
      {userId: teacher1.id, courseId: course.id});
    const sent = store.sendMessage(student1, conversation.id, {body: 'مرحباً دكتور، عندي سؤال'});
    assert.equal(sent.message.seenAt, null);
    assert.equal(store.unreadCounts(teacher1.id).messages, 1);
    assert.equal(byType(store, teacher1, 'message.new').length, 1);
    const thread = store.getConversation(teacher1, conversation.id);
    assert.equal(thread.messages.length, 1);
    assert.equal(store.unreadCounts(teacher1.id).messages, 0);
    // Read receipt now visible to the student.
    const studentThread = store.getConversation(student1, conversation.id);
    assert.ok(studentThread.messages[0].seenAt);
    store.sendMessage(teacher1, conversation.id, {body: 'أهلاً بك، تفضل'});

    // Teacher broadcast: private per-student threads, replies stay private.
    const broadcast = store.messageCourseStudents(teacher1, course.id,
      {body: 'تذكير: المحاضرة غداً'});
    assert.equal(broadcast.delivered, 2);
    const s2Conversations = store.listConversations(student2).conversations;
    assert.equal(s2Conversations.length, 1);
    const s2Thread = store.getConversation(student2, s2Conversations[0].id);
    assert.equal(s2Thread.messages.at(-1).broadcastLabel.includes('رسالة جماعية'), true);
    store.sendMessage(student2, s2Conversations[0].id, {body: 'رد خاص من الطالب الثاني'});
    const s1Thread = store.getConversation(student1, conversation.id);
    assert.equal(s1Thread.messages.some((m) => m.body.includes('رد خاص')), false);

    // Admin broadcast targeting by role and by course, with preview counts.
    assert.equal(store.broadcastPreview(admin, {audience: 'role:student'}).recipientCount, 3);
    const sentBroadcast = store.adminBroadcast(admin, {
      audience: 'role:student', title: 'عطلة رسمية', body: 'الخميس عطلة',
    });
    assert.equal(sentBroadcast.delivered, 3);
    assert.equal(byType(store, student3, 'message.new')
      .some((n) => n.title.includes('إعلان الإدارة')), true);
    assert.equal(store.listConversations(teacher1).conversations
      .some((c) => c.other.id === admin.id), false); // teachers not targeted
    assert.equal(store.broadcastPreview(admin, {audience: `course:${course.id}`}).recipientCount, 3);
    assert.throws(() => store.adminBroadcast(teacher1, {audience: 'all', title: 'x', body: 'y'}),
      (err) => err.status === 403);

    // Blocking: student blocks teacher, teacher cannot send; admin unblockable.
    store.blockUser(student1, {userId: teacher1.id});
    assert.throws(() => store.sendMessage(teacher1, conversation.id, {body: 'هل تسمعني؟'}),
      (err) => err.status === 403);
    assert.throws(() => store.blockUser(student1, {userId: admin.id}),
      (err) => err.status === 403);
    store.unblockUser(student1, teacher1.id);
    store.sendMessage(teacher1, conversation.id, {body: 'عدنا'});

    // Reporting: only the reported thread is visible to admin.
    const teacherMessage = store.getConversation(student1, conversation.id)
      .messages.find((m) => !m.mine);
    const report = store.reportMessage(student1, teacherMessage.id, {reason: 'إساءة لفظية'});
    assert.throws(() => store.reportMessage(student1, teacherMessage.id, {reason: 'مجدداً'}),
      (err) => err.status === 409);
    const reports = store.listReports(admin).reports;
    assert.equal(reports.length, 1);
    assert.equal(reports[0].reported.id, teacher1.id);
    const detail = store.reportDetail(admin, report.id);
    assert.ok(detail.messages.some((m) => m.reported));
    assert.throws(() => store.listReports(teacher1), (err) => err.status === 403);
    store.dismissReport(admin, report.id);
    assert.equal(store.listReports(admin).reports[0].status, 'dismissed');

    // Rate limit: 20 messages/minute/user, the 21st is rejected.
    const {conversation: adminThread} = store.startConversation(student3, {userId: admin.id});
    for (let i = 0; i < 20; i++) {
      store.sendMessage(student3, adminThread.id, {body: `رسالة ${i + 1}`});
    }
    assert.throws(() => store.sendMessage(student3, adminThread.id, {body: 'واحدة زائدة'}),
      (err) => err.status === 429);
    assert.throws(() => store.sendMessage(student3, adminThread.id, {body: '   '}),
      (err) => err.status === 400);
  });
});

test('HTTP: notifications, messages, polling auth and counts', async () => {
  now = Date.parse('2026-12-20T07:00:00Z');
  const dir = await mkdtemp(join(tmpdir(), 'masar-notify-http-'));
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
    try { json = JSON.parse(text); } catch { /* html/sse */ }
    return {status: res.status, json, text, headers: res.headers};
  };
  const login = async (username, password) => {
    const res = await call('/api/auth/login', {method: 'POST', body: {username, password}});
    return {...res, cookie: res.headers.get('set-cookie')?.split(';')[0]};
  };
  try {
    assert.equal((await call('/api/lms/events')).status, 401);
    assert.equal((await call('/api/lms/notifications')).status, 401);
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
      return {cookie: session.cookie, id: created.json.user.id};
    };
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const student = await makeUser('student', 'student1', 'طالب أول');
    const student2User = await makeUser('student', 'student2', 'طالب ثانٍ');

    const created = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1', creditHours: 3},
    });
    const courseId = created.json.course.id;
    await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
    });
    await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie, body: {usernames: ['student1', 'student2']},
    });
    await call(`/api/lms/courses/${courseId}/announcements`, {
      method: 'POST', cookie: teacher.cookie, body: {title: 'أهلاً بكم', body: 'بداية الفصل'},
    });
    const notes = await call('/api/lms/notifications', {cookie: student.cookie});
    assert.equal(notes.status, 200);
    assert.ok(notes.json.notifications.some((n) => n.type === 'announcement.create'));
    assert.ok(notes.json.unread.notifications >= 2); // enrollment + announcement

    // Student cannot message another student over HTTP either.
    const denied = await call('/api/lms/messages/conversations', {
      method: 'POST', cookie: student.cookie, body: {userId: student2User.id},
    });
    assert.equal(denied.status, 403);
    const started = await call('/api/lms/messages/conversations', {
      method: 'POST', cookie: student.cookie, body: {userId: teacher.id, courseId},
    });
    assert.equal(started.status, 201, JSON.stringify(started.json));
    const conversationId = started.json.conversation.id;
    const sent = await call(`/api/lms/messages/conversations/${conversationId}/messages`, {
      method: 'POST', cookie: student.cookie, body: {body: 'سؤال عن المحاضرة'},
    });
    assert.equal(sent.status, 201, JSON.stringify(sent.json));
    const teacherNotes = await call('/api/lms/notifications', {cookie: teacher.cookie});
    assert.ok(teacherNotes.json.notifications.some((n) => n.type === 'message.new'));
    assert.equal(teacherNotes.json.unread.messages, 1);

    // v19 polling: authenticated poll returns unread counts + latest.
    const poll = await call('/api/lms/events', {cookie: student.cookie});
    assert.equal(poll.status, 200);
    assert.equal(poll.json.kind, 'poll');
    assert.ok(Number.isInteger(poll.json.unread.notifications));
    assert.ok(poll.json.latest && poll.json.latest.id);
    assert.equal((await call('/api/lms/events')).status, 401);

    // Admin broadcast preview + send over HTTP; student forbidden.
    const preview = await call('/api/admin/broadcast/preview', {
      method: 'POST', cookie: adminCookie, body: {audience: 'role:student'},
    });
    assert.equal(preview.json.recipientCount, 2);
    assert.equal((await call('/api/admin/broadcast', {
      method: 'POST', cookie: student.cookie,
      body: {audience: 'all', title: 'x', body: 'y'},
    })).status, 403);
    const broadcast = await call('/api/admin/broadcast', {
      method: 'POST', cookie: adminCookie,
      body: {audience: 'role:student', title: 'تنبيه إداري', body: 'راجعوا الجدول'},
    });
    assert.equal(broadcast.json.delivered, 2);
  } finally {
    server.closeAllConnections?.();
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
});
