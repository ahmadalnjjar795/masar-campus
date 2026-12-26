import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {makeMasarServer} from '../server.mjs';

const ADMIN_PW = 'admin own password';
const T0 = Date.parse('2026-12-21T09:00:00Z');

async function withServer(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-quiz-test-'));
  let now = T0;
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
        ...(body === undefined ? {} : {'content-type': 'application/json'}),
        ...(method === 'GET' ? {} : {origin: base}),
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
  const adminCookie = (await login('admin', ADMIN_PW)).cookie;
  const makeUser = async (role, username, name = username) => {
    const created = await call('/api/admin/users', {
      method: 'POST', cookie: adminCookie,
      body: {name, username, role, password: 'temporary password'},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const session = await login(username, 'temporary password');
    const changed = await call('/api/auth/change-password', {
      method: 'POST', cookie: session.cookie,
      body: {currentPassword: 'temporary password', newPassword: `${username} own password`},
    });
    assert.equal(changed.status, 200);
    return {id: created.json.user.id, username, cookie: session.cookie};
  };
  // Course with teacher + enrolled students, ready for quizzes.
  const setupCourse = async ({students = ['student1', 'student2']} = {}) => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const otherTeacher = await makeUser('teacher', 'dr.omar', 'د. عمر');
    const made = {};
    for (const name of students) made[name] = await makeUser('student', name, `طالب ${name}`);
    const outsider = await makeUser('student', 'outsider', 'طالب خارجي');
    const created = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {code: 'CS 201', titleAr: 'هياكل البيانات', term: '2026/2027-1', creditHours: 3},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const courseId = created.json.course.id;
    await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.sara'},
    });
    await call(`/api/lms/courses/${courseId}/enroll`, {
      method: 'POST', cookie: adminCookie, body: {usernames: students},
    });
    return {teacher, otherTeacher, outsider, students: made, courseId};
  };
  try {
    await fn({
      dir, base, call, login, adminCookie, makeUser, setupCourse,
      advance: (ms) => { now += ms; }, setNow: (value) => { now = value; }, now: () => now,
    });
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
}

const iso = (ms) => new Date(ms).toISOString();
function quizBody(overrides = {}) {
  return {
    title: 'اختبار قصير 1',
    description: 'أجب عن كل الأسئلة.',
    openAt: iso(T0 - 3600e3),
    closeAt: iso(T0 + 24 * 3600e3),
    durationMinutes: 30,
    attemptsAllowed: 2,
    shuffleQuestions: false,
    shuffleChoices: false,
    resultsPolicy: 'immediate',
    status: 'published',
    questions: [
      {type: 'single', text: 'ما تعقيد البحث الثنائي؟', points: 2, explanation: 'يقسم المجال نصفين كل مرة.',
        choices: [{text: 'O(log n)', correct: true}, {text: 'O(n)', correct: false}, {text: 'O(n²)', correct: false}]},
      {type: 'true_false', text: 'الشجرة الثنائية الكاملة متوازنة دائماً.', points: 1, correctIsTrue: false},
      {type: 'multi', text: 'اختر البنى الخطية', points: 4,
        choices: [{text: 'مصفوفة', correct: true}, {text: 'قائمة مرتبطة', correct: true},
          {text: 'شجرة', correct: false}, {text: 'رسم بياني', correct: false}]},
      {type: 'short', text: 'ما اسم بنية LIFO؟', points: 3, acceptedAnswers: ['المكدس', 'stack']},
      {type: 'essay', text: 'اشرح الفرق بين المكدس والطابور.', points: 10},
    ],
    ...overrides,
  };
}
async function createQuiz(call, teacher, courseId, overrides) {
  const res = await call(`/api/lms/courses/${courseId}/quizzes`, {
    method: 'POST', cookie: teacher.cookie, body: quizBody(overrides),
  });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.quiz;
}

test('builder validation, permissions, preview hides correct answers', async () => {
  await withServer(async ({call, adminCookie, setupCourse}) => {
    const {teacher, otherTeacher, outsider, students, courseId} = await setupCourse();
    const student = students.student1;

    // Only the assigned teacher builds; admin/student/other teacher cannot.
    for (const cookie of [adminCookie, student.cookie, otherTeacher.cookie]) {
      assert.equal((await call(`/api/lms/courses/${courseId}/quizzes`, {
        method: 'POST', cookie, body: quizBody(),
      })).status, 403);
    }
    // Validation: no questions, single with 2 correct, bad window, bad duration.
    const invalid = [
      quizBody({questions: []}),
      quizBody({questions: [{type: 'single', text: 'س', points: 1,
        choices: [{text: 'أ', correct: true}, {text: 'ب', correct: true}]}]}),
      quizBody({questions: [{type: 'multi', text: 'س', points: 1,
        choices: [{text: 'أ', correct: false}, {text: 'ب', correct: false}]}]}),
      quizBody({questions: [{type: 'short', text: 'س', points: 1, acceptedAnswers: []}]}),
      quizBody({openAt: iso(T0 + 3600e3), closeAt: iso(T0)}),
      quizBody({durationMinutes: 0}),
      quizBody({attemptsAllowed: 9}),
      quizBody({questions: [{type: 'essay', text: 'س', points: 0}]}),
    ];
    for (const body of invalid) {
      const res = await call(`/api/lms/courses/${courseId}/quizzes`, {
        method: 'POST', cookie: teacher.cookie, body,
      });
      assert.equal(res.status, 400, JSON.stringify(res.json));
      assert.match(res.json.message, /[\u0600-\u06FF]/);
    }

    const quiz = await createQuiz(call, teacher, courseId);
    assert.equal(quiz.totalPoints, 20);
    assert.equal(quiz.questionCount, 5);

    // Preview (teacher + admin) is student-shaped: no correct flags anywhere.
    for (const cookie of [teacher.cookie, adminCookie]) {
      const preview = await call(`/api/lms/quizzes/${quiz.id}/preview`, {cookie});
      assert.equal(preview.status, 200);
      assert.ok(!JSON.stringify(preview.json).includes('"correct"'));
      assert.ok(!JSON.stringify(preview.json).includes('acceptedAnswers'));
    }
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/preview`, {cookie: otherTeacher.cookie})).status, 403);
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/preview`, {cookie: student.cookie})).status, 403);

    // Draft quiz is invisible to students; published appears in course detail.
    const draft = await createQuiz(call, teacher, courseId, {title: 'مسودة', status: 'draft'});
    const detail = await call(`/api/lms/courses/${courseId}`, {cookie: student.cookie});
    assert.deepEqual(detail.json.quizzes.map((q) => q.id), [quiz.id]);
    assert.equal(detail.json.quizzes[0].state, 'open');
    assert.equal((await call(`/api/lms/quizzes/${draft.id}`, {cookie: student.cookie})).status, 404);
    // Unenrolled student sees nothing.
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}`, {cookie: outsider.cookie})).status, 404);
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: outsider.cookie, body: {},
    })).status, 404);
    // Student quiz detail carries no questions/correct data.
    const studentView = await call(`/api/lms/quizzes/${quiz.id}`, {cookie: student.cookie});
    assert.equal(studentView.status, 200);
    assert.ok(!JSON.stringify(studentView.json).includes('"correct"'));
  });
});

test('attempt flow: autosave, resume, scoring per type, essay grading, gradebook best attempt', async () => {
  await withServer(async ({call, setupCourse, advance}) => {
    const {teacher, students, courseId} = await setupCourse();
    const student = students.student1;
    const classmate = students.student2;
    const quiz = await createQuiz(call, teacher, courseId);
    const [qSingle, qTf, qMulti, qShort, qEssay] = quiz.questions;

    const started = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(started.status, 201, JSON.stringify(started.json));
    const attemptId = started.json.attempt.id;
    assert.equal(started.json.questions.length, 5);
    assert.ok(!JSON.stringify(started.json).includes('"correct"'), 'no correct flags while taking');
    assert.ok(started.json.attempt.remainingSeconds > 1700);

    // Starting again resumes the same attempt (disconnect/reload safety).
    const resumed = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(resumed.json.attempt.id, attemptId);

    const save = (body) => call(`/api/lms/attempts/${attemptId}/answers`, {
      method: 'POST', cookie: student.cookie, body,
    });
    const correctChoice = qSingle.choices.find((c) => c.correct);
    assert.equal((await save({questionId: qSingle.id, choiceId: correctChoice.id})).status, 200);
    assert.equal((await save({questionId: qTf.id, choiceId: qTf.choices.find((c) => c.text === 'خطأ').id})).status, 200);
    // Multi: both correct + one wrong => 4 * (2-1)/2 = 2.
    const multiPicks = qMulti.choices.filter((c) => c.correct).map((c) => c.id);
    multiPicks.push(qMulti.choices.find((c) => !c.correct).id);
    assert.equal((await save({questionId: qMulti.id, choiceIds: multiPicks, flagged: true})).status, 200);
    // Short answer with Arabic diacritics/tatweel/spaces normalizes to «المكدس».
    assert.equal((await save({questionId: qShort.id, text: '  المُكـدَّس  '})).status, 200);
    assert.equal((await save({questionId: qEssay.id, text: 'المكدس LIFO والطابور FIFO.'})).status, 200);

    // Classmate cannot read or answer this attempt.
    assert.equal((await call(`/api/lms/attempts/${attemptId}`, {cookie: classmate.cookie})).status, 404);
    assert.equal((await call(`/api/lms/attempts/${attemptId}/answers`, {
      method: 'POST', cookie: classmate.cookie, body: {questionId: qSingle.id, choiceId: correctChoice.id},
    })).status, 404);

    // Resume shows saved answers + flag.
    const again = await call(`/api/lms/attempts/${attemptId}`, {cookie: student.cookie});
    assert.equal(again.json.answers[qMulti.id].flagged, true);
    assert.equal(again.json.answers[qSingle.id].choiceId, correctChoice.id);

    advance(5 * 60e3);
    const submitted = await call(`/api/lms/attempts/${attemptId}/submit`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(submitted.status, 200, JSON.stringify(submitted.json));
    const result = submitted.json.result;
    assert.equal(result.autoSubmitted, false);
    assert.equal(result.timeTakenSeconds, 300);
    // Essay pending => no total yet; auto scores: 2+1+2+3 = 8 of 10 auto points.
    assert.equal(result.totalScore, null);
    assert.equal(result.pendingManual, true);
    const byId = Object.fromEntries(result.questions.map((q) => [q.id, q]));
    assert.equal(byId[qSingle.id].score, 2);
    assert.equal(byId[qTf.id].score, 1);
    assert.equal(byId[qMulti.id].score, 2);
    assert.equal(byId[qShort.id].score, 3);
    assert.equal(byId[qEssay.id].score, null);
    assert.match(byId[qSingle.id].explanation, /يقسم/);

    // Duplicate submit is idempotent; answers are locked.
    const dup = await call(`/api/lms/attempts/${attemptId}/submit`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(dup.status, 200);
    assert.equal((await save({questionId: qSingle.id, choiceId: qSingle.choices[1].id})).status, 409);

    // Teacher results + stats + essay grading; admin read-only.
    const results = await call(`/api/lms/quizzes/${quiz.id}/results`, {cookie: teacher.cookie});
    assert.equal(results.status, 200);
    assert.equal(results.json.stats.submitted, 1);
    assert.equal(results.json.stats.pendingEssayCount, 1);
    assert.equal(results.json.questionStats.find((q) => q.id === qSingle.id).percentFullCredit, 100);
    assert.equal(results.json.questionStats.find((q) => q.id === qMulti.id).percentFullCredit, 0);

    const graded = await call(`/api/lms/attempts/${attemptId}/grade-essay`, {
      method: 'POST', cookie: teacher.cookie,
      body: {questionId: qEssay.id, score: 8, feedback: 'شرح جيد، أضف مثالاً.'},
    });
    assert.equal(graded.status, 200, JSON.stringify(graded.json));
    assert.equal(graded.json.attempt.totalScore, 16); // 8 auto + 8 essay
    // Out-of-range essay score rejected.
    assert.equal((await call(`/api/lms/attempts/${attemptId}/grade-essay`, {
      method: 'POST', cookie: teacher.cookie, body: {questionId: qEssay.id, score: 11},
    })).status, 400);

    // Student now sees total + feedback; gradebook shows 16/20.
    const mine = await call(`/api/lms/quizzes/${quiz.id}`, {cookie: student.cookie});
    assert.equal(mine.json.myAttempts[0].totalScore, 16);
    assert.equal(mine.json.quiz.bestScore, 16);
    const book = await call(`/api/lms/courses/${courseId}/gradebook`, {cookie: student.cookie});
    const quizItem = book.json.items.find((i) => i.type === 'quiz');
    assert.equal(book.json.rows[0].scores[quizItem.key], 16);

    // Second attempt worse => best attempt still counts; third exceeds limit.
    const second = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    const secondId = second.json.attempt.id;
    await call(`/api/lms/attempts/${secondId}/submit`, {method: 'POST', cookie: student.cookie, body: {}});
    const book2 = await call(`/api/lms/courses/${courseId}/gradebook`, {cookie: student.cookie});
    assert.equal(book2.json.rows[0].scores[quizItem.key], 16, 'best attempt counts');
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    })).status, 409);

    // Edit lock after attempts; close extension allowed; delete soft-archives.
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}`, {
      method: 'PATCH', cookie: teacher.cookie, body: {title: 'عنوان جديد'},
    })).status, 409);
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}`, {
      method: 'PATCH', cookie: teacher.cookie, body: {closeAt: iso(T0 + 48 * 3600e3)},
    })).status, 200);
    const dupQuiz = await call(`/api/lms/quizzes/${quiz.id}/duplicate`, {
      method: 'POST', cookie: teacher.cookie, body: {},
    });
    assert.equal(dupQuiz.status, 201);
    assert.equal(dupQuiz.json.quiz.status, 'draft');
    assert.notEqual(dupQuiz.json.quiz.questions[0].id, qSingle.id);
    const deleted = await call(`/api/lms/quizzes/${quiz.id}`, {method: 'DELETE', cookie: teacher.cookie});
    assert.deepEqual(
      {deleted: deleted.json.deleted, archived: deleted.json.archived},
      {deleted: false, archived: true},
    );
  });
});

test('window, deadline auto-submit, results policies withhold scores', async () => {
  await withServer(async ({call, base, adminCookie, setupCourse, advance, setNow}) => {
    const {teacher, students, courseId} = await setupCourse();
    const student = students.student1;
    const simple = [{
      type: 'single', text: '٢+٢؟', points: 5,
      choices: [{text: '٤', correct: true}, {text: '٥', correct: false}],
    }];

    // Upcoming quiz cannot be started.
    const upcoming = await createQuiz(call, teacher, courseId, {
      title: 'قادم', openAt: iso(T0 + 3600e3), closeAt: iso(T0 + 2 * 3600e3), questions: simple,
    });
    assert.equal((await call(`/api/lms/quizzes/${upcoming.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    })).status, 403);

    // Hidden-results quiz: submit, but no score/correct anywhere for student.
    const hidden = await createQuiz(call, teacher, courseId, {
      title: 'مخفي النتائج', resultsPolicy: 'hidden', durationMinutes: 10, questions: simple,
    });
    const started = await call(`/api/lms/quizzes/${hidden.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    const attemptId = started.json.attempt.id;
    const questionId = started.json.questions[0].id;
    const rightChoice = hidden.questions[0].choices.find((c) => c.correct).id;
    await call(`/api/lms/attempts/${attemptId}/answers`, {
      method: 'POST', cookie: student.cookie, body: {questionId, choiceId: rightChoice},
    });
    const submitted = await call(`/api/lms/attempts/${attemptId}/submit`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(submitted.json.result.withheld, true);
    assert.equal(submitted.json.result.totalScore, null);
    assert.ok(!JSON.stringify(submitted.json).includes('"correct"'));
    const book = await call(`/api/lms/courses/${courseId}/gradebook`, {cookie: student.cookie});
    const hiddenItem = book.json.items.find((i) => i.id === hidden.id);
    assert.equal(book.json.rows[0].scores[hiddenItem.key], null, 'gradebook withholds hidden score');
    // Teacher releases results => student sees the score.
    await call(`/api/lms/quizzes/${hidden.id}`, {
      method: 'PATCH', cookie: teacher.cookie, body: {resultsReleased: true},
    });
    const released = await call(`/api/lms/quizzes/${hidden.id}`, {cookie: student.cookie});
    assert.equal(released.json.myAttempts[0].totalScore, 5);
    assert.equal(released.json.quiz.bestScore, 5);

    // After-close policy + deadline auto-submit.
    const timed = await createQuiz(call, teacher, courseId, {
      title: 'مؤقت', resultsPolicy: 'after_close', durationMinutes: 10,
      openAt: iso(T0 - 3600e3), closeAt: iso(T0 + 3600e3), questions: simple,
    });
    const timedStart = await call(`/api/lms/quizzes/${timed.id}/attempts`, {
      method: 'POST', cookie: students.student2.cookie, body: {},
    });
    const timedAttempt = timedStart.json.attempt.id;
    await call(`/api/lms/attempts/${timedAttempt}/answers`, {
      method: 'POST', cookie: students.student2.cookie,
      body: {questionId: timed.questions[0].id, choiceId: timed.questions[0].choices.find((c) => c.correct).id},
    });
    advance(11 * 60e3); // past the 10-minute deadline (+5s grace)
    const lateSave = await call(`/api/lms/attempts/${timedAttempt}/answers`, {
      method: 'POST', cookie: students.student2.cookie,
      body: {questionId: timed.questions[0].id, choiceId: timed.questions[0].choices.find((c) => !c.correct).id},
    });
    assert.equal(lateSave.status, 409, 'no answers after deadline');
    const autoView = await call(`/api/lms/attempts/${timedAttempt}`, {cookie: students.student2.cookie});
    assert.equal(autoView.json.result.autoSubmitted, true);
    assert.equal(autoView.json.result.withheld, true, 'after-close policy still withholding');
    setNow(T0 + 3600e3 + 1000); // quiz closed
    const closedView = await call(`/api/lms/quizzes/${timed.id}`, {cookie: students.student2.cookie});
    assert.equal(closedView.json.myAttempts[0].totalScore, 5, 'saved answer was auto-scored');
    // Cannot start after close.
    assert.equal((await call(`/api/lms/quizzes/${timed.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    })).status, 403);

    // CSV export: teacher + admin, BOM, Arabic header, student row.
    const csv = await call(`/api/lms/quizzes/${hidden.id}/results.csv`, {cookie: teacher.cookie});
    assert.equal(csv.status, 200);
    assert.match(csv.headers.get('content-type'), /text\/csv/);
    // fetch().text() strips the BOM; verify the raw bytes carry it for Excel.
    const rawCsv = await fetch(`${base}/api/lms/quizzes/${hidden.id}/results.csv`,
      {headers: {cookie: teacher.cookie}});
    const bytes = new Uint8Array(await rawCsv.arrayBuffer());
    assert.deepEqual([...bytes.slice(0, 3)], [0xEF, 0xBB, 0xBF]);
    assert.match(csv.text, /الطالب/);
    assert.match(csv.text, /student1/);
    assert.equal((await call(`/api/lms/quizzes/${hidden.id}/results.csv`, {cookie: adminCookie})).status, 200);
    assert.equal((await call(`/api/lms/quizzes/${hidden.id}/results.csv`, {cookie: student.cookie})).status, 403);
    assert.equal((await call(`/api/lms/quizzes/${hidden.id}/results`, {cookie: student.cookie})).status, 403);
  });
});

test('archived course blocks attempts/edits; XSS text stays escaped in payloads', async () => {
  await withServer(async ({call, adminCookie, setupCourse}) => {
    const {teacher, students, courseId} = await setupCourse();
    const student = students.student1;
    const quiz = await createQuiz(call, teacher, courseId, {
      title: '<script>alert(1)</script>',
      questions: [{
        type: 'single', text: '<img src=x onerror=alert(1)>', points: 1,
        choices: [{text: '<b>أ</b>', correct: true}, {text: 'ب', correct: false}],
      }],
    });
    const started = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student.cookie, body: {},
    });
    assert.equal(started.status, 201);
    // Raw text round-trips as data; the UI escapes it (esc() in app.js).
    assert.equal(started.json.questions[0].text, '<img src=x onerror=alert(1)>');

    await call(`/api/lms/courses/${courseId}`, {
      method: 'PATCH', cookie: adminCookie, body: {status: 'archived'},
    });
    assert.equal((await call(`/api/lms/attempts/${started.json.attempt.id}/answers`, {
      method: 'POST', cookie: student.cookie,
      body: {questionId: quiz.questions[0].id, choiceId: quiz.questions[0].choices[0].id},
    })).status, 409);
    assert.equal((await call(`/api/lms/courses/${courseId}/quizzes`, {
      method: 'POST', cookie: teacher.cookie, body: quizBody(),
    })).status, 409);
    // Results still viewable by teacher/admin.
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/results`, {cookie: teacher.cookie})).status, 200);
    assert.equal((await call(`/api/lms/quizzes/${quiz.id}/results`, {cookie: adminCookie})).status, 200);
  });
});
