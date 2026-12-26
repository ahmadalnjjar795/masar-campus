import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {UserStore} from '../src/auth.mjs';
import {makeMasarServer} from '../server.mjs';

const ADMIN_PW = 'admin own password';
const T0 = Date.parse('2026-12-21T09:00:00Z');
const iso = (ms) => new Date(ms).toISOString();

async function withServer(fn, {rng} = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'masar-qbank-test-'));
  let now = T0;
  const clock = () => now;
  const store = new UserStore(dir, {clock});
  store.createUser({name: 'الأدمن', username: 'admin', role: 'admin', password: ADMIN_PW, mustChangePassword: false}, null);
  const server = makeMasarServer({dataDir: dir, clock, rng});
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
    try { json = JSON.parse(text); } catch { /* gift/csv */ }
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
  const makeCourse = async (code, teacherUsername, students = []) => {
    const created = await call('/api/lms/courses', {
      method: 'POST', cookie: adminCookie,
      body: {code, titleAr: `مقرر ${code}`, term: '2026/2027-1', creditHours: 3},
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const courseId = created.json.course.id;
    if (teacherUsername) {
      await call(`/api/lms/courses/${courseId}/teachers`, {
        method: 'POST', cookie: adminCookie, body: {username: teacherUsername},
      });
    }
    if (students.length) {
      await call(`/api/lms/courses/${courseId}/enroll`, {
        method: 'POST', cookie: adminCookie, body: {usernames: students},
      });
    }
    return courseId;
  };
  const setup = async () => {
    const teacher = await makeUser('teacher', 'dr.sara', 'د. سارة');
    const coTeacher = await makeUser('teacher', 'dr.omar', 'د. عمر');
    const otherTeacher = await makeUser('teacher', 'dr.lina', 'د. لينا');
    const student1 = await makeUser('student', 'student1', 'طالب أول');
    const student2 = await makeUser('student', 'student2', 'طالب ثانٍ');
    const courseId = await makeCourse('CS 201', 'dr.sara', ['student1', 'student2']);
    await call(`/api/lms/courses/${courseId}/teachers`, {
      method: 'POST', cookie: adminCookie, body: {username: 'dr.omar'},
    });
    return {teacher, coTeacher, otherTeacher, student1, student2, courseId};
  };
  try {
    await fn({dir, base, call, login, adminCookie, makeUser, makeCourse, setup,
      advance: (ms) => { now += ms; }});
  } finally {
    await new Promise((ok) => server.close(ok));
    await rm(dir, {force: true, recursive: true});
  }
}

const singleQ = (text, extra = {}) => ({
  type: 'single', text, points: 2, difficulty: 'medium', tags: ['أشجار'],
  choices: [{text: `صحيح: ${text}`, correct: true}, {text: 'خاطئ أ', correct: false},
    {text: 'خاطئ ب', correct: false}],
  explanation: 'لأن هذا هو الصحيح.',
  ...extra,
});
async function addCategory(call, teacher, courseId, name, parentId = null) {
  const res = await call(`/api/lms/courses/${courseId}/question-bank/categories`, {
    method: 'POST', cookie: teacher.cookie, body: {name, parentId},
  });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.category;
}
async function addBankQuestion(call, teacher, courseId, body) {
  const res = await call(`/api/lms/courses/${courseId}/question-bank/questions`, {
    method: 'POST', cookie: teacher.cookie, body,
  });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return res.json.question;
}
function quizBody(overrides = {}) {
  return {
    title: 'اختبار من البنك', description: '',
    openAt: iso(T0 - 3600e3), closeAt: iso(T0 + 24 * 3600e3),
    durationMinutes: 30, attemptsAllowed: 2,
    shuffleQuestions: false, shuffleChoices: false,
    resultsPolicy: 'immediate', status: 'published',
    questions: [], randomSlots: [],
    ...overrides,
  };
}

test('bank CRUD, categories, permissions, duplicates, bulk and copies', async () => {
  await withServer(async ({call, adminCookie, makeCourse, setup}) => {
    const {teacher, coTeacher, otherTeacher, student1, courseId} = await setup();
    const bankPath = `/api/lms/courses/${courseId}/question-bank`;

    // Students and unassigned teachers have no bank access at all; the
    // correct answers in the bank must never leak to them.
    for (const cookie of [student1.cookie, otherTeacher.cookie]) {
      assert.equal((await call(bankPath, {cookie})).status, 403);
      assert.equal((await call(`${bankPath}/questions`, {
        method: 'POST', cookie, body: singleQ('سؤال ممنوع؟'),
      })).status, 403);
    }
    // Admin reads (oversight) but cannot write.
    assert.equal((await call(bankPath, {cookie: adminCookie})).status, 200);
    assert.equal((await call(`${bankPath}/questions`, {
      method: 'POST', cookie: adminCookie, body: singleQ('سؤال أدمن؟'),
    })).status, 403);

    const chapter = await addCategory(call, teacher, courseId, 'الفصل الأول');
    const trees = await addCategory(call, teacher, courseId, 'الأشجار', chapter.id);
    assert.equal(trees.path, 'الفصل الأول / الأشجار');
    // Duplicate category name at same level, and third-level nesting, fail.
    assert.equal((await call(`${bankPath}/categories`, {
      method: 'POST', cookie: teacher.cookie, body: {name: 'الفصل الأول'},
    })).status, 409);
    assert.equal((await call(`${bankPath}/categories`, {
      method: 'POST', cookie: teacher.cookie, body: {name: 'أعمق', parentId: trees.id},
    })).status, 400);

    const q1 = await addBankQuestion(call, teacher, courseId,
      singleQ('ما تعقيد البحث في شجرة متوازنة؟', {categoryId: trees.id, difficulty: 'easy'}));
    const q2 = await addBankQuestion(call, coTeacher, courseId, {
      type: 'essay', text: 'اشرح دوران شجرة AVL.', points: 10,
      categoryId: trees.id, difficulty: 'hard', tags: ['AVL', 'أشجار'],
    });
    assert.equal(q1.categoryName, 'الفصل الأول / الأشجار');
    assert.equal(q1.stats.quizUses, 0);

    // Near-identical text (punctuation/diacritics differ) is a duplicate.
    const dup = await call(`${bankPath}/questions`, {
      method: 'POST', cookie: teacher.cookie,
      body: singleQ('ما تعقيد البحث في شجرة متوازنة'),
    });
    assert.equal(dup.status, 409);
    assert.match(dup.json.message, /شبه مطابق/);
    const dupAllowed = await call(`${bankPath}/questions`, {
      method: 'POST', cookie: teacher.cookie,
      body: {...singleQ('ما تعقيد البحث في شجرة متوازنة'), allowDuplicate: true},
    });
    assert.equal(dupAllowed.status, 201);

    // Filters: category (incl. children), type, difficulty, tag, search.
    const byChapter = await call(`${bankPath}?categoryId=${chapter.id}`, {cookie: teacher.cookie});
    assert.equal(byChapter.json.questions.length, 2);
    assert.equal((await call(`${bankPath}?type=essay`, {cookie: teacher.cookie})).json.questions.length, 1);
    assert.equal((await call(`${bankPath}?difficulty=easy`, {cookie: teacher.cookie})).json.questions.length, 1);
    assert.equal((await call(`${bankPath}?tag=AVL`, {cookie: teacher.cookie})).json.questions.length, 1);
    assert.equal((await call(`${bankPath}?q=${encodeURIComponent('AVL')}`, {cookie: teacher.cookie})).json.questions.length, 1);

    // Co-teacher may edit (shared bank, audited); duplicate + bulk move/archive.
    const edited = await call(`/api/lms/bank-questions/${q1.id}`, {
      method: 'PATCH', cookie: coTeacher.cookie, body: {difficulty: 'hard'},
    });
    assert.equal(edited.status, 200);
    assert.equal(edited.json.question.difficulty, 'hard');
    const copy = await call(`/api/lms/bank-questions/${q2.id}/duplicate`, {
      method: 'POST', cookie: teacher.cookie, body: {},
    });
    assert.equal(copy.status, 201);
    const bulk = await call(`${bankPath}/bulk`, {
      method: 'POST', cookie: teacher.cookie,
      body: {ids: [copy.json.question.id, dupAllowed.json.question.id], action: 'archive'},
    });
    assert.equal(bulk.json.affected, 2);
    assert.equal((await call(bankPath, {cookie: teacher.cookie})).json.totalQuestions, 2);
    assert.equal((await call(`${bankPath}?includeArchived=1`, {cookie: teacher.cookie})).json.questions.length, 4);

    // Copy a bank question to another course the teacher teaches.
    const course2 = await makeCourse('CS 301', 'dr.sara');
    const copied = await call(`/api/lms/bank-questions/${q1.id}/copy`, {
      method: 'POST', cookie: teacher.cookie, body: {targetCourseId: course2},
    });
    assert.equal(copied.status, 201, JSON.stringify(copied.json));
    assert.equal((await call(`/api/lms/bank-questions/${q1.id}/copy`, {
      method: 'POST', cookie: teacher.cookie, body: {targetCourseId: course2},
    })).status, 409); // duplicate in target
    // A teacher not assigned to the target cannot copy into it.
    assert.equal((await call(`/api/lms/bank-questions/${q1.id}/copy`, {
      method: 'POST', cookie: coTeacher.cookie, body: {targetCourseId: course2},
    })).status, 403);

    // Copy a whole quiz's questions into the bank, skipping duplicates.
    const quiz = await call(`/api/lms/courses/${courseId}/quizzes`, {
      method: 'POST', cookie: teacher.cookie,
      body: quizBody({questions: [
        {type: 'true_false', text: 'المكدس بنية LIFO.', points: 1, correctIsTrue: true},
        singleQ('ما تعقيد البحث في شجرة متوازنة؟'),
      ]}),
    });
    assert.equal(quiz.status, 201, JSON.stringify(quiz.json));
    const toBank = await call(`/api/lms/quizzes/${quiz.json.quiz.id}/copy-to-bank`, {
      method: 'POST', cookie: teacher.cookie, body: {categoryId: chapter.id},
    });
    assert.equal(toBank.status, 201, JSON.stringify(toBank.json));
    assert.equal(toBank.json.report.created, 1);
    assert.equal(toBank.json.report.skippedDuplicates, 1);

    // Category delete: parent with children blocked; leaf with questions
    // needs an explicit move target.
    assert.equal((await call(`/api/lms/question-categories/${chapter.id}`, {
      method: 'DELETE', cookie: teacher.cookie, body: {moveToCategoryId: null},
    })).status, 409);
    assert.equal((await call(`/api/lms/question-categories/${trees.id}`, {
      method: 'DELETE', cookie: teacher.cookie, body: {},
    })).status, 409);
    const moved = await call(`/api/lms/question-categories/${trees.id}`, {
      method: 'DELETE', cookie: teacher.cookie, body: {moveToCategoryId: chapter.id},
    });
    assert.equal(moved.status, 200);
    assert.equal(moved.json.movedQuestions, 3); // q1 + q2 + archived essay copy
  });
});

test('random draw: deterministic, distinct, snapshot isolation, scoring and stats', async () => {
  // rng() === 0 makes Fisher-Yates deterministic. The fixed Q1 is excluded
  // from the pool, so pool [2..6] shuffles to [3,4,5,6,2]: draw = Q3+Q4.
  await withServer(async ({call, setup}) => {
    const {teacher, student1, student2, courseId} = await setup();
    const bankPath = `/api/lms/courses/${courseId}/question-bank`;
    const cat = await addCategory(call, teacher, courseId, 'الفصل الأول');
    const bank = [];
    for (let i = 1; i <= 6; i++) {
      bank.push(await addBankQuestion(call, teacher, courseId,
        singleQ(`سؤال البنك رقم ${i}؟`, {categoryId: cat.id, points: 5})));
    }
    const fixed = bank[0];

    // Pool too small: draft saves, publishing is rejected naming the pool.
    const tooBig = quizBody({
      status: 'draft',
      randomSlots: [{categoryId: cat.id, count: 7, points: 3}],
    });
    const draft = await call(`/api/lms/courses/${courseId}/quizzes`, {
      method: 'POST', cookie: teacher.cookie, body: tooBig,
    });
    assert.equal(draft.status, 201, JSON.stringify(draft.json));
    const publishFail = await call(`/api/lms/quizzes/${draft.json.quiz.id}`, {
      method: 'PATCH', cookie: teacher.cookie, body: {status: 'published'},
    });
    assert.equal(publishFail.status, 409);
    assert.match(publishFail.json.message, /الفصل الأول/);
    assert.match(publishFail.json.message, /6/);

    // Fixed bank question (snapshot) + random slot of 2 × 3 points.
    const created = await call(`/api/lms/courses/${courseId}/quizzes`, {
      method: 'POST', cookie: teacher.cookie,
      body: quizBody({
        questions: [{...singleQ(fixed.text, {points: 4}), bankQuestionId: fixed.id}],
        randomSlots: [{categoryId: cat.id, count: 2, points: 3}],
      }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const quiz = created.json.quiz;
    assert.equal(quiz.questionCount, 3);
    assert.equal(quiz.totalPoints, 10);
    assert.equal(quiz.randomSlots[0].poolSize, 6);
    assert.equal(quiz.randomSlots[0].noRandomness, false);

    const start1 = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student1.cookie, body: {},
    });
    assert.equal(start1.status, 201, JSON.stringify(start1.json));
    const drawn1 = start1.json.questions.filter((q) => q.text.includes('سؤال البنك'));
    // Fixed Q1 plus drawn Q2+Q3 (deterministic), all distinct, no correct flags.
    assert.deepEqual(start1.json.questions.map((q) => q.text),
      ['سؤال البنك رقم 1؟', 'سؤال البنك رقم 3؟', 'سؤال البنك رقم 4؟']);
    assert.equal(new Set(drawn1.map((q) => q.id)).size, 3);
    assert.ok(!JSON.stringify(start1.json).includes('"correct"'));

    // Edit + delete bank questions after publish: the frozen pool and the
    // started attempt must not change.
    await call(`/api/lms/bank-questions/${bank[2].id}`, {
      method: 'PATCH', cookie: teacher.cookie,
      body: {text: 'نص معدّل بعد النشر؟', allowDuplicate: true},
    });
    await call(`/api/lms/bank-questions/${bank[3].id}`, {
      method: 'DELETE', cookie: teacher.cookie,
    });
    const resumed = await call(`/api/lms/attempts/${start1.json.attempt.id}`, {cookie: student1.cookie});
    assert.deepEqual(resumed.json.questions.map((q) => q.text),
      ['سؤال البنك رقم 1؟', 'سؤال البنك رقم 3؟', 'سؤال البنك رقم 4؟']);

    // Answer everything correctly (correct choice text is known to the test).
    for (const q of start1.json.questions) {
      const correct = q.choices.find((c) => c.text.startsWith('صحيح:'));
      const saved = await call(`/api/lms/attempts/${start1.json.attempt.id}/answers`, {
        method: 'POST', cookie: student1.cookie,
        body: {questionId: q.id, choiceId: correct.id},
      });
      assert.equal(saved.status, 200, JSON.stringify(saved.json));
    }
    const submitted = await call(`/api/lms/attempts/${start1.json.attempt.id}/submit`, {
      method: 'POST', cookie: student1.cookie, body: {},
    });
    assert.equal(submitted.json.result.totalScore, 10);
    assert.equal(submitted.json.result.questions.filter((q) => q.source === 'random').length, 2);
    assert.ok(submitted.json.result.questions
      .filter((q) => q.source === 'random').every((q) => q.categoryName === 'الفصل الأول'));

    // Second student still draws from the frozen published pool (Q2 text
    // original, deleted Q3 still drawable), never the fixed Q1 again.
    const start2 = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
      method: 'POST', cookie: student2.cookie, body: {},
    });
    assert.equal(start2.status, 201, JSON.stringify(start2.json));
    assert.deepEqual(start2.json.questions.map((q) => q.text),
      ['سؤال البنك رقم 1؟', 'سؤال البنك رقم 3؟', 'سؤال البنك رقم 4؟']);

    // Edit-lock extends to random slots once attempts exist.
    const locked = await call(`/api/lms/quizzes/${quiz.id}`, {
      method: 'PATCH', cookie: teacher.cookie,
      body: {randomSlots: [{categoryId: cat.id, count: 3, points: 3}]},
    });
    assert.equal(locked.status, 409);

    // Teacher results + bank stats aggregate drawn questions.
    const results = await call(`/api/lms/quizzes/${quiz.id}/results`, {cookie: teacher.cookie});
    const randomStats = results.json.questionStats.filter((row) => row.source === 'random');
    assert.equal(randomStats.length, 2);
    assert.ok(randomStats.every((row) => row.drawnCount === 1 && row.averagePercent === 100));
    const bankAfter = await call(bankPath, {cookie: teacher.cookie});
    const q2After = bankAfter.json.questions.find((q) => q.id === bank[2].id);
    assert.equal(q2After.stats.timesDrawn, 2); // both students drew it (deterministic rng)
    assert.equal(q2After.stats.averagePercent, 100);
    assert.ok(q2After.stats.quizUses >= 1);
    assert.ok(q2After.stats.lastUsedAt);
  }, {rng: () => 0});
});

test('random essay slot, different draws across attempts, gradebook integration', async () => {
  let tick = 0;
  const rng = () => { tick = (tick + 37) % 100; return tick / 100; };
  await withServer(async ({call, setup}) => {
    const {teacher, student1, student2, courseId} = await setup();
    const cat = await addCategory(call, teacher, courseId, 'مقالات');
    for (let i = 1; i <= 4; i++) {
      await addBankQuestion(call, teacher, courseId, {
        type: 'essay', text: `سؤال مقال رقم ${i}: ناقش.`, points: 10,
        categoryId: cat.id, difficulty: 'hard', tags: [],
      });
    }
    const singleCat = await addCategory(call, teacher, courseId, 'اختيار');
    for (let i = 1; i <= 8; i++) {
      await addBankQuestion(call, teacher, courseId,
        singleQ(`سؤال اختيار رقم ${i}؟`, {categoryId: singleCat.id, points: 1}));
    }
    const created = await call(`/api/lms/courses/${courseId}/quizzes`, {
      method: 'POST', cookie: teacher.cookie,
      body: quizBody({
        randomSlots: [
          {categoryId: singleCat.id, count: 3, points: 2},
          {categoryId: cat.id, type: 'essay', difficulty: 'hard', count: 1, points: 10},
        ],
      }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.json));
    const quiz = created.json.quiz;
    assert.equal(quiz.questionCount, 4);
    assert.equal(quiz.totalPoints, 16);

    const draws = [];
    for (const student of [student1, student2]) {
      const start = await call(`/api/lms/quizzes/${quiz.id}/attempts`, {
        method: 'POST', cookie: student.cookie, body: {},
      });
      assert.equal(start.status, 201, JSON.stringify(start.json));
      const texts = start.json.questions.map((q) => q.text);
      assert.equal(new Set(texts).size, 4); // distinct within the attempt
      draws.push(texts.join('|'));
      for (const q of start.json.questions) {
        const body = q.type === 'essay'
          ? {questionId: q.id, text: 'إجابة مقالية وافية.'}
          : {questionId: q.id, choiceId: q.choices.find((c) => c.text.startsWith('صحيح:')).id};
        await call(`/api/lms/attempts/${start.json.attempt.id}/answers`, {
          method: 'POST', cookie: student.cookie, body,
        });
      }
      const submitted = await call(`/api/lms/attempts/${start.json.attempt.id}/submit`, {
        method: 'POST', cookie: student.cookie, body: {},
      });
      assert.equal(submitted.json.result.totalScore, null); // essay pending
      assert.equal(submitted.json.result.pendingManual, true);
      const essay = submitted.json.result.questions.find((q) => q.type === 'essay');
      assert.equal(essay.source, 'random');
      const graded = await call(`/api/lms/attempts/${start.json.attempt.id}/grade-essay`, {
        method: 'POST', cookie: teacher.cookie,
        body: {questionId: essay.id, score: 8, feedback: 'جيد.'},
      });
      assert.equal(graded.status, 200, JSON.stringify(graded.json));
      assert.equal(graded.json.attempt.totalScore, 14); // 3×2 + 8
    }
    assert.notEqual(draws[0], draws[1]); // independent draws

    // Gradebook sees the quiz total including random slots.
    const gradebook = await call(`/api/lms/courses/${courseId}/gradebook`, {cookie: teacher.cookie});
    const quizItem = gradebook.json.items.find((item) => item.type === 'quiz');
    assert.equal(quizItem.maxScore, 16);
  }, {rng});
});

test('GIFT and JSON import/export round-trip, malformed input, duplicates', async () => {
  await withServer(async ({call, makeCourse, setup}) => {
    const {teacher, student1, courseId} = await setup();
    const bankPath = `/api/lms/courses/${courseId}/question-bank`;
    const cat = await addCategory(call, teacher, courseId, 'الفصل الأول');
    await addBankQuestion(call, teacher, courseId,
      singleQ('ما تعقيد البحث الثنائي؟', {categoryId: cat.id, points: 2, difficulty: 'easy'}));
    await addBankQuestion(call, teacher, courseId, {
      type: 'true_false', text: 'المكدس بنية LIFO.', points: 1, correctIsTrue: true,
      categoryId: cat.id, difficulty: 'easy', tags: [],
    });
    await addBankQuestion(call, teacher, courseId, {
      type: 'multi', text: 'اختر البنى الخطية', points: 4, categoryId: cat.id,
      difficulty: 'medium', tags: ['بنى'],
      choices: [{text: 'مصفوفة', correct: true}, {text: 'قائمة مرتبطة', correct: true},
        {text: 'شجرة', correct: false}, {text: 'رسم بياني', correct: false}],
    });
    await addBankQuestion(call, teacher, courseId, {
      type: 'short', text: 'ما اسم بنية LIFO؟', points: 3, categoryId: cat.id,
      difficulty: 'medium', tags: [], acceptedAnswers: ['المكدس', 'stack'],
    });
    await addBankQuestion(call, teacher, courseId, {
      type: 'essay', text: 'اشرح الفرق بين المكدس والطابور.', points: 10,
      categoryId: cat.id, difficulty: 'hard', tags: ['مقال'],
    });

    const gift = await call(`${bankPath}/export?format=gift`, {cookie: teacher.cookie});
    assert.equal(gift.status, 200);
    assert.match(gift.text, /\$CATEGORY: الفصل الأول/);
    assert.match(gift.text, /=صحيح\\: ما تعقيد البحث الثنائي؟/);
    assert.match(gift.text, /\{TRUE/);
    assert.match(gift.text, /~%50%مصفوفة/);
    assert.match(gift.text, /=المكدس =stack/);
    assert.equal((await call(`${bankPath}/export?format=gift`, {cookie: student1.cookie})).status, 403);

    // Import the GIFT into a fresh course: preview first, then real import.
    const course2 = await makeCourse('CS 302', 'dr.sara');
    const bank2 = `/api/lms/courses/${course2}/question-bank`;
    const preview = await call(`${bank2}/import`, {
      method: 'POST', cookie: teacher.cookie,
      body: {format: 'gift', text: gift.text, dryRun: true},
    });
    assert.equal(preview.json.report.parsed, 5, JSON.stringify(preview.json));
    assert.equal(preview.json.report.imported, 5);
    assert.equal((await call(bank2, {cookie: teacher.cookie})).json.totalQuestions, 0);
    const imported = await call(`${bank2}/import`, {
      method: 'POST', cookie: teacher.cookie, body: {format: 'gift', text: gift.text},
    });
    assert.equal(imported.json.report.imported, 5, JSON.stringify(imported.json));
    assert.equal(imported.json.report.errors.length, 0);
    const after = await call(bank2, {cookie: teacher.cookie});
    assert.equal(after.json.totalQuestions, 5);
    const byType = Object.fromEntries(after.json.questions.map((q) => [q.type, q]));
    assert.equal(byType.single.choices.find((c) => c.correct).text, 'صحيح: ما تعقيد البحث الثنائي؟');
    assert.equal(byType.single.points, 2);
    assert.equal(byType.single.difficulty, 'easy');
    assert.equal(byType.true_false.choices.find((c) => c.correct).text, 'صح');
    assert.deepEqual(byType.multi.choices.filter((c) => c.correct).map((c) => c.text),
      ['مصفوفة', 'قائمة مرتبطة']);
    assert.deepEqual(byType.short.acceptedAnswers, ['المكدس', 'stack']);
    assert.equal(byType.essay.difficulty, 'hard');
    assert.ok(after.json.categories.some((c) => c.name === 'الفصل الأول'));

    // Re-import: duplicates skipped by default, imported anyway on request.
    const again = await call(`${bank2}/import`, {
      method: 'POST', cookie: teacher.cookie, body: {format: 'gift', text: gift.text},
    });
    assert.equal(again.json.report.imported, 0);
    assert.equal(again.json.report.skippedDuplicates, 5);
    const anyway = await call(`${bank2}/import`, {
      method: 'POST', cookie: teacher.cookie,
      body: {format: 'gift', text: gift.text, duplicateHandling: 'import'},
    });
    assert.equal(anyway.json.report.imported, 5);

    // Malformed GIFT: good question imports, bad ones reported per question.
    const course3 = await makeCourse('CS 303', 'dr.sara');
    const messy = [
      '::جيد::سؤال سليم؟ {=صح ~خطأ}',
      '::سيئ::سؤال بإجابتين صحيحتين؟ {=أ =ب ~ج}',
      'سؤال بلا قوسين إطلاقاً',
    ].join('\n\n');
    const messyReport = await call(`/api/lms/courses/${course3}/question-bank/import`, {
      method: 'POST', cookie: teacher.cookie, body: {format: 'gift', text: messy},
    });
    assert.equal(messyReport.json.report.imported, 1, JSON.stringify(messyReport.json));
    assert.ok(messyReport.json.report.errors.length >= 2);
    // Oversize import is rejected.
    assert.equal((await call(`/api/lms/courses/${course3}/question-bank/import`, {
      method: 'POST', cookie: teacher.cookie,
      body: {format: 'gift', text: 'x'.repeat(1_000_001)},
    })).status, 413);
    // Students cannot import.
    assert.equal((await call(`${bankPath}/import`, {
      method: 'POST', cookie: student1.cookie, body: {format: 'gift', text: messy},
    })).status, 403);

    // JSON round-trip keeps difficulty/tags/category.
    const jsonExport = await call(`${bankPath}/export?format=json`, {cookie: teacher.cookie});
    assert.equal(jsonExport.status, 200);
    const course4 = await makeCourse('CS 304', 'dr.sara');
    const jsonImport = await call(`/api/lms/courses/${course4}/question-bank/import`, {
      method: 'POST', cookie: teacher.cookie,
      body: {format: 'json', text: jsonExport.text},
    });
    assert.equal(jsonImport.json.report.imported, 5, JSON.stringify(jsonImport.json));
    const bank4 = await call(`/api/lms/courses/${course4}/question-bank`, {cookie: teacher.cookie});
    const essay = bank4.json.questions.find((q) => q.type === 'essay');
    assert.equal(essay.difficulty, 'hard');
    assert.deepEqual(essay.tags, ['مقال']);
    assert.equal(essay.categoryName, 'الفصل الأول');
  });
});
