// Bulk account import (phase 9): CSV/TSV parsing, preview validation and
// commit for the admin panel. Admin-only at the HTTP layer; this module
// never persists plaintext passwords — generated/provided temporary
// passwords exist only in the commit response (one-time credentials sheet)
// and as scrypt hashes in the users store.
import {AuthError, generateTemporaryPassword, hashPasswordAsync, normalizeUsername,
  validateName, validatePassword, validateUsername} from './auth.mjs';

export const MAX_IMPORT_ROWS = 1000;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

const HEADER_ALIASES = {
  name: ['الاسم الكامل', 'الاسم', 'full_name', 'fullname', 'name'],
  username: ['اسم المستخدم', 'الرقم الجامعي', 'username', 'user_name', 'student_id', 'id'],
  role: ['الدور', 'role'],
  password: ['كلمة المرور المؤقتة', 'كلمة المرور', 'password', 'temp_password', 'temporary_password'],
  courses: ['المقررات', 'رموز المقررات', 'courses', 'course_codes', 'course'],
  section: ['الشعبة', 'section'],
  department: ['القسم', 'رمز القسم', 'department', 'department_code', 'dept'],
};
const normalizeHeader = (value) => String(value ?? '')
  .replace(/^﻿/u, '').trim().toLowerCase().replace(/[\s_]+/gu, ' ');
const ALIAS_TO_FIELD = new Map();
for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
  for (const alias of aliases) ALIAS_TO_FIELD.set(normalizeHeader(alias), field);
}

const ROLE_ALIASES = new Map([
  ['student', 'student'], ['طالب', 'student'], ['طالبة', 'student'],
  ['teacher', 'teacher'], ['دكتور', 'teacher'], ['دكتورة', 'teacher'],
  ['مدرس', 'teacher'], ['مدرّس', 'teacher'], ['مدرسة', 'teacher'], ['أستاذ', 'teacher'],
  ['admin', 'admin'], ['أدمن', 'admin'], ['ادمن', 'admin'], ['مشرف', 'admin'], ['إدارة', 'admin'],
  ['registrar', 'registrar'], ['شؤون الطلبة', 'registrar'], ['شؤون طلبة', 'registrar'],
  ['مسجل', 'registrar'], ['المسجل', 'registrar'], ['مسجّل', 'registrar'],
  ['department_head', 'department_head'], ['head', 'department_head'],
  ['رئيس قسم', 'department_head'], ['رئيس القسم', 'department_head'], ['رئيسة قسم', 'department_head'],
  ['assistant', 'assistant'], ['ta', 'assistant'], ['مساعد', 'assistant'],
  ['مساعد مدرس', 'assistant'], ['مساعد مدرّس', 'assistant'], ['معيد', 'assistant'],
]);
import {ROLE_LABEL_AR} from './permissions.mjs';
export {ROLE_LABEL_AR};

function detectDelimiter(text) {
  const firstLine = text.split(/\r\n|\r|\n/u).find((line) => line.trim()) || '';
  const counts = {',': 0, ';': 0, '\t': 0};
  let quoted = false;
  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') { if (quoted && firstLine[i + 1] === '"') i++; else quoted = !quoted; }
    else if (!quoted && ch in counts) counts[ch]++;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

// Proper delimited-text parser: quoted fields, embedded delimiters/newlines,
// doubled quotes, CRLF. Returns array of rows (arrays of strings).
export function parseDelimited(rawText) {
  if (typeof rawText !== 'string') {
    throw new AuthError('field', 400, 'الصق بيانات CSV أو ارفع ملفاً أولاً.');
  }
  if (Buffer.byteLength(rawText, 'utf8') > MAX_IMPORT_BYTES) {
    throw new AuthError('field', 413, 'حجم ملف الاستيراد كبير جداً (الحد الأقصى 2 ميغابايت). قسّم الملف إلى دفعات أصغر.');
  }
  const text = rawText.replace(/^﻿/u, '');
  if (!text.trim()) throw new AuthError('field', 400, 'الملف فارغ. الصق البيانات أو ارفع ملف CSV فيه صف عناوين وصفوف حسابات.');
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let fieldQuoted = false;
  const pushField = () => { row.push(fieldQuoted ? field : field.trim()); field = ''; fieldQuoted = false; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field.trim() === '') {
      quoted = true; fieldQuoted = true; field = '';
    } else if (ch === delimiter) pushField();
    else if (ch === '\r') { if (text[i + 1] === '\n') i++; pushRow(); }
    else if (ch === '\n') pushRow();
    else field += ch;
  }
  if (quoted) throw new AuthError('field', 400, 'يوجد حقل مقتبس غير مغلق في الملف. تحقق من علامات الاقتباس.');
  if (field !== '' || row.length) pushRow();
  const nonEmpty = rows.filter((r) => r.some((c) => String(c).trim() !== ''));
  if (nonEmpty.length < 2) {
    throw new AuthError('field', 400, 'الملف يحتاج صف عناوين وصف حساب واحداً على الأقل.');
  }
  const [header, ...dataRows] = nonEmpty;
  if (dataRows.length > MAX_IMPORT_ROWS) {
    throw new AuthError('field', 413, `عدد الصفوف ${dataRows.length} يتجاوز الحد الأقصى ${MAX_IMPORT_ROWS} صف في الاستيراد الواحد. قسّم الملف إلى دفعات.`);
  }
  const fields = [];
  const unknownColumns = [];
  header.forEach((title, index) => {
    const fieldName = ALIAS_TO_FIELD.get(normalizeHeader(title));
    if (fieldName && !fields.includes(fieldName)) fields[index] = fieldName;
    else { fields[index] = null; if (String(title).trim()) unknownColumns.push(String(title).trim()); }
  });
  if (!fields.includes('name')) {
    throw new AuthError('field', 400, 'صف العناوين يجب أن يحتوي عمود «الاسم الكامل» أو full_name. نزّل القالب الجاهز من صفحة الاستيراد.');
  }
  const records = dataRows.map((cells, index) => {
    const record = {row: index + 2};
    fields.forEach((fieldName, col) => {
      if (fieldName) record[fieldName] = String(cells[col] ?? '').trim();
    });
    return record;
  });
  return {records, delimiter, unknownColumns};
}

function cleanOptions(input = {}) {
  const duplicateMode = ['skip', 'update', 'fail'].includes(input.duplicateMode)
    ? input.duplicateMode : 'skip';
  const defaultRole = ROLE_ALIASES.get(String(input.defaultRole || 'student').trim().toLowerCase()) || 'student';
  let usernamePrefix = String(input.usernamePrefix ?? 'std2026').trim().toLowerCase();
  if (!/^[a-z][a-z0-9._-]{1,19}$/u.test(usernamePrefix)) {
    throw new AuthError('field', 400, 'بادئة اسم المستخدم المولّد يجب أن تبدأ بحرف إنجليزي وتتكون من أحرف صغيرة وأرقام (مثال: std2026).');
  }
  return {
    duplicateMode,
    defaultRole,
    usernamePrefix,
    autoPassword: input.autoPassword !== false,
    enroll: input.enroll !== false,
    resetPasswords: input.resetPasswords === true,
    confirmAdmins: input.confirmAdmins === true,
  };
}

// Sequential generated usernames: prefix + number, continuing after the
// highest existing suffix for that prefix, skipping collisions.
function usernameGenerator(store, prefix, reserved) {
  let next = 1;
  const pattern = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(\\d+)$`, 'u');
  for (const user of store.users) {
    const match = pattern.exec(user.username);
    if (match) next = Math.max(next, Number(match[1]) + 1);
  }
  return () => {
    let candidate;
    do { candidate = `${prefix}${next++}`; }
    while (reserved.has(candidate) || store.byUsername(candidate));
    reserved.add(candidate);
    return candidate;
  };
}

function findCourse(lms, code) {
  const needle = code.trim().toLowerCase();
  const matches = lms.data.courses.filter((c) => c.code.toLowerCase() === needle);
  const active = matches.filter((c) => c.status === 'active');
  if (active.length === 1) return {course: active[0]};
  if (active.length > 1) {
    return {error: `رمز المقرر ${code} موجود في أكثر من فصل فعّال (${active.map((c) => c.term).join('، ')})؛ لا يمكن تحديد المقصود تلقائياً.`};
  }
  if (matches.length) return {error: `المقرر ${code} مؤرشف، فلا يمكن التسجيل فيه.`};
  return {error: `المقرر ${code} غير موجود. أنشئه أولاً أو صحّح الرمز.`};
}

function planEnrollments(lms, record, role, options) {
  const plan = [];
  const warnings = [];
  if (!options.enroll || !record.courses) return {plan, warnings};
  const codes = [...new Set(record.courses.split(/[|;]+/u).map((c) => c.trim()).filter(Boolean))];
  if (!codes.length) return {plan, warnings};
  if (role !== 'student') {
    warnings.push('عمود المقررات يُستخدم لتسجيل الطلاب فقط؛ تم تجاهله لهذا الحساب.');
    for (const code of codes) plan.push({code, status: 'ignored',
      message: 'التسجيل في المقررات للطلاب فقط.'});
    return {plan, warnings};
  }
  for (const code of codes) {
    const {course, error} = findCourse(lms, code);
    if (error) { plan.push({code, status: 'error', message: error}); continue; }
    let section = null;
    if (record.section) {
      section = lms.sectionsOf(course.id)
        .find((s) => s.name.toLowerCase() === record.section.toLowerCase()) || null;
      if (!section) {
        plan.push({code, courseId: course.id, status: 'error',
          message: `الشعبة «${record.section}» غير موجودة في مقرر ${course.code}.`});
        continue;
      }
      if (section.status !== 'active') {
        plan.push({code, courseId: course.id, status: 'error',
          message: `الشعبة «${section.name}» في مقرر ${course.code} مؤرشفة.`});
        continue;
      }
    }
    plan.push({code: course.code, courseId: course.id,
      sectionId: section?.id || null, sectionName: section?.name || null, status: 'planned'});
  }
  return {plan, warnings};
}

// Validates every row without changing anything. Used for preview and
// re-run authoritatively at commit time.
export function previewImport(store, lms, input = {}, actor = null) {
  const options = cleanOptions(input.options || {});
  const {records, delimiter, unknownColumns} = parseDelimited(input.text);
  const reserved = new Set();
  const generateUsername = usernameGenerator(store, options.usernamePrefix, reserved);
  const seenInFile = new Map();
  const rows = records.map((record) => {
    const errors = [];
    const warnings = [];
    let name = '';
    try { name = validateName(record.name); } catch (err) { errors.push(err.message); }
    let role = options.defaultRole;
    if (record.role) {
      role = ROLE_ALIASES.get(record.role.trim().toLowerCase()) || null;
      if (!role) errors.push(`الدور «${record.role}» غير معروف. استخدم: طالب، دكتور، مساعد مدرّس، شؤون الطلبة، رئيس قسم، أدمن.`);
    }
    if (actor?.role === 'registrar' && role && role !== 'student') {
      errors.push('شؤون الطلبة تستورد حسابات الطلاب فقط؛ حسابات الموظفين والدكاترة من صلاحية الأدمن.');
    }
    let department = null;
    if (record.department) {
      department = lms.departmentByCode(record.department);
      if (!department) {
        errors.push(`القسم «${record.department}» غير موجود. أنشئه أولاً من لوحة التحكم أو صحّح رمزه.`);
      }
    }
    if (role === 'department_head' && !department && !record.department) {
      errors.push('حساب رئيس القسم يحتاج عمود «القسم» برمز قسم موجود.');
    }
    let username = normalizeUsername(record.username || '');
    let usernameGenerated = false;
    if (username) {
      try { validateUsername(username); } catch (err) { errors.push(err.message); }
      if (reserved.has(username) || seenInFile.has(username)) {
        // handled below as duplicate-in-file
      } else reserved.add(username);
    } else {
      // Idempotent re-import: a blank-username row whose name+role already
      // has a generated account (same prefix) maps back to that account
      // instead of minting a fresh username on every import.
      const prefixPattern = new RegExp(
        `^${options.usernamePrefix.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}\\d+$`, 'u');
      const prior = name && role ? store.users.find((u) =>
        u.name === name && u.role === role && prefixPattern.test(u.username)
        && !seenInFile.has(u.username)) : null;
      username = prior ? prior.username : generateUsername();
      usernameGenerated = true;
      if (prior) reserved.add(username);
    }
    const passwordProvided = Boolean(record.password);
    if (passwordProvided && username) {
      try { validatePassword(record.password, username); } catch (err) { errors.push(err.message); }
    }
    if (!passwordProvided && !options.autoPassword) {
      errors.push('لا توجد كلمة مرور في الصف والتوليد التلقائي متوقف. فعّل التوليد أو اكتب كلمة مرور مؤقتة.');
    }
    let status = 'ready';
    if (seenInFile.has(username)) {
      status = 'duplicate-in-file';
      errors.push(`اسم المستخدم ${username} مكرر داخل الملف (ظهر أولاً في الصف ${seenInFile.get(username)}).`);
    } else {
      seenInFile.set(username, record.row);
      const existing = store.byUsername(username);
      if (existing) status = 'duplicate-existing';
    }
    if (errors.length && status === 'ready') status = 'invalid';
    if (errors.length && status === 'duplicate-existing') status = 'invalid';
    const {plan, warnings: enrollWarnings} = role
      ? planEnrollments(lms, record, role, options) : {plan: [], warnings: []};
    warnings.push(...enrollWarnings);
    for (const item of plan) if (item.status === 'error') warnings.push(item.message);
    return {
      row: record.row, name: name || record.name || '', username, usernameGenerated,
      role, roleLabel: role ? ROLE_LABEL_AR[role] : record.role,
      departmentId: department?.id || null,
      departmentLabel: department ? `${department.code} — ${department.name}` : (record.department || ''),
      passwordSource: passwordProvided ? 'provided' : 'auto',
      password: record.password || '',
      courses: plan.map(({code, sectionName, status: s, message}) => ({
        code, sectionName, status: s, ...(message ? {message} : {}),
      })),
      enrollmentPlan: plan,
      status, errors, warnings,
      requiresAdminConfirmation: role === 'admin',
    };
  });
  const summary = {
    total: rows.length,
    ready: rows.filter((r) => r.status === 'ready').length,
    duplicateExisting: rows.filter((r) => r.status === 'duplicate-existing').length,
    duplicateInFile: rows.filter((r) => r.status === 'duplicate-in-file').length,
    invalid: rows.filter((r) => r.status === 'invalid').length,
    admins: rows.filter((r) => r.role === 'admin' && r.status !== 'invalid').length,
    enrollmentsPlanned: rows.reduce((n, r) => n + r.enrollmentPlan.filter((p) => p.status === 'planned').length, 0),
  };
  return {
    options, delimiter: delimiter === '\t' ? 'tab' : delimiter,
    unknownColumns,
    warnings: unknownColumns.length
      ? [`تم تجاهل أعمدة غير معروفة: ${unknownColumns.join('، ')}`] : [],
    rows: rows.map(({password, enrollmentPlan, ...rest}) => rest),
    summary,
    _rows: rows,
  };
}

async function hashAll(passwords) {
  const hashes = new Array(passwords.length);
  let index = 0;
  const workers = Array.from({length: Math.min(8, passwords.length)}, async () => {
    while (index < passwords.length) {
      const current = index++;
      hashes[current] = await hashPasswordAsync(passwords[current]);
    }
  });
  await Promise.all(workers);
  return hashes;
}

export async function commitImport(store, lms, actor, input = {}) {
  const preview = previewImport(store, lms, input, actor);
  const {options} = preview;
  const rows = preview._rows;
  if (options.duplicateMode === 'fail'
    && rows.some((r) => r.status !== 'ready')) {
    throw new AuthError('field', 409,
      'وضع «إيقاف الاستيراد كاملاً عند أي مشكلة» مفعّل، وفي الملف صفوف مكررة أو غير صالحة. صحّحها ثم أعد المعاينة.');
  }
  // Decide each row's action and final password before hashing anything.
  const decisions = rows.map((row) => {
    if (row.status === 'invalid' || row.status === 'duplicate-in-file') {
      return {row, action: 'failed', message: row.errors.join(' ')};
    }
    if (row.requiresAdminConfirmation && !options.confirmAdmins) {
      return {row, action: 'failed',
        message: 'هذا الصف ينشئ/يمنح دور أدمن؛ فعّل تأكيد حسابات الأدمن صراحة قبل التنفيذ.'};
    }
    if (row.status === 'duplicate-existing') {
      if (options.duplicateMode === 'skip') {
        return {row, action: 'skipped', message: 'الحساب موجود مسبقاً؛ تم تخطيه.'};
      }
      const existing = store.byUsername(row.username);
      const needsPassword = options.resetPasswords;
      return {row, action: 'update', existing,
        password: needsPassword ? (row.password || generateTemporaryPassword()) : null,
        passwordGenerated: needsPassword && !row.password};
    }
    return {row, action: 'create',
      password: row.password || generateTemporaryPassword(),
      passwordGenerated: !row.password};
  });
  const toHash = decisions.filter((d) => d.password);
  const hashes = await hashAll(toHash.map((d) => d.password));
  toHash.forEach((d, i) => { d.passwordHash = hashes[i]; });

  const credentials = [];
  const outcomes = [];
  const enrollQueue = new Map(); // courseId|sectionId -> {courseId, sectionId, usernames:[], rows:[]}
  for (const decision of decisions) {
    const {row} = decision;
    const base = {row: row.row, name: row.name, username: row.username, role: row.role,
      enrollments: []};
    if (decision.action === 'failed' || decision.action === 'skipped') {
      outcomes.push({...base, outcome: decision.action === 'failed' ? 'failed' : 'skipped',
        message: decision.message});
      continue;
    }
    try {
      let user;
      if (decision.action === 'create') {
        user = store.createUser({
          name: row.name, username: row.username, role: row.role,
          departmentId: row.departmentId || null,
          password: decision.password, passwordHash: decision.passwordHash,
          mustChangePassword: true,
        }, actor, {save: false, log: false});
        credentials.push({name: user.name, username: user.username, role: user.role,
          roleLabel: ROLE_LABEL_AR[user.role], temporaryPassword: decision.password});
        outcomes.push({...base, outcome: 'created',
          message: decision.passwordGenerated
            ? 'أُنشئ الحساب بكلمة مرور مؤقتة مولّدة (في ورقة بيانات الدخول).'
            : 'أُنشئ الحساب بكلمة المرور المؤقتة من الملف.'});
      } else {
        const {changed} = store.updateUser(actor, decision.existing.id,
          {name: row.name, role: row.role,
            ...(row.departmentId ? {departmentId: row.departmentId} : {})},
          {save: false, log: false});
        user = decision.existing;
        if (decision.password) {
          store.setPassword(user, decision.password,
            {mustChangePassword: true, passwordHash: decision.passwordHash});
          credentials.push({name: user.name, username: user.username, role: user.role,
            roleLabel: ROLE_LABEL_AR[user.role], temporaryPassword: decision.password});
        }
        outcomes.push({...base, outcome: 'updated',
          message: changed.length || decision.password
            ? `حُدّث الحساب الموجود (${[...changed, ...(decision.password ? ['password'] : [])].join('، ')}).`
            : 'الحساب موجود ولا تغييرات مطلوبة.'});
      }
      if (user.role === 'student') {
        for (const plan of row.enrollmentPlan) {
          if (plan.status === 'error') {
            outcomes[outcomes.length - 1].enrollments.push(
              {code: plan.code, status: 'error', message: plan.message});
            continue;
          }
          const key = `${plan.courseId}|${plan.sectionId || ''}`;
          if (!enrollQueue.has(key)) {
            enrollQueue.set(key, {courseId: plan.courseId, sectionId: plan.sectionId,
              usernames: [], targets: []});
          }
          const queue = enrollQueue.get(key);
          queue.usernames.push(user.username);
          queue.targets.push({outcome: outcomes[outcomes.length - 1], code: plan.code});
        }
      } else {
        for (const plan of row.enrollmentPlan) {
          outcomes[outcomes.length - 1].enrollments.push(
            {code: plan.code, status: 'ignored', message: 'التسجيل في المقررات للطلاب فقط.'});
        }
      }
    } catch (err) {
      outcomes.push({...base, outcome: 'failed', message: err.message || 'تعذّر تنفيذ الصف.'});
    }
  }
  store.save();

  // Enrolments via the existing engine: capacity/conflict rules apply.
  for (const queue of enrollQueue.values()) {
    try {
      const report = lms.enrollStudents(actor, queue.courseId, queue.usernames,
        queue.sectionId ? {sectionId: queue.sectionId} : {});
      const byUsername = new Map();
      for (const x of report.added) byUsername.set(x.username, {status: 'added', message: `سُجّل في ${report.section.name}.`});
      for (const x of report.reactivated) byUsername.set(x.username, {status: 'reactivated', message: `أُعيد تسجيله في ${report.section.name}.`});
      for (const username of report.alreadyEnrolled) byUsername.set(username, {status: 'already', message: 'مسجل في المقرر أصلاً.'});
      for (const x of report.full) byUsername.set(x.username, {status: 'full', message: x.message});
      for (const x of report.conflicts) byUsername.set(x.username, {status: 'conflict', message: x.message});
      for (const target of queue.targets) {
        const result = byUsername.get(target.outcome.username)
          || {status: 'error', message: 'تعذّر التسجيل في المقرر.'};
        target.outcome.enrollments.push({code: target.code, ...result});
      }
    } catch (err) {
      for (const target of queue.targets) {
        target.outcome.enrollments.push(
          {code: target.code, status: 'error', message: err.message || 'تعذّر التسجيل في المقرر.'});
      }
    }
  }

  const counts = {
    total: outcomes.length,
    created: outcomes.filter((o) => o.outcome === 'created').length,
    updated: outcomes.filter((o) => o.outcome === 'updated').length,
    skipped: outcomes.filter((o) => o.outcome === 'skipped').length,
    failed: outcomes.filter((o) => o.outcome === 'failed').length,
    enrolled: outcomes.reduce((n, o) => n + o.enrollments
      .filter((e) => ['added', 'reactivated'].includes(e.status)).length, 0),
    enrollmentIssues: outcomes.reduce((n, o) => n + o.enrollments
      .filter((e) => ['full', 'conflict', 'error'].includes(e.status)).length, 0),
  };
  store.log('users.import', actor, null,
    `استيراد جماعي: أُنشئ ${counts.created}، حُدّث ${counts.updated}، تُخطّي ${counts.skipped}، فشل ${counts.failed}، تسجيلات ${counts.enrolled} (الوضع: ${options.duplicateMode})`);
  store.save();
  return {counts, outcomes, credentials, options};
}

const csvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n\r]/u.test(text) ? `"${text.replace(/"/gu, '""')}"` : text;
};
export const toCsv = (rows) => `﻿${rows.map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n`;

export function importTemplateCsv() {
  return toCsv([
    ['الاسم الكامل', 'اسم المستخدم', 'الدور', 'كلمة المرور المؤقتة', 'المقررات', 'الشعبة', 'القسم'],
    ['طالب تجريبي أول', 'student.example1', 'طالب', '', 'CS101|MATH101', 'شعبة 1', ''],
    ['طالبة تجريبية ثانية', '', 'طالب', '', 'CS101', '', ''],
    ['دكتور تجريبي', 'dr.example', 'دكتور', '', '', '', 'CS'],
    ['مساعد تجريبي', 'ta.example', 'مساعد مدرّس', '', '', '', 'CS'],
  ]);
}

export function usersExportCsv(store, lms = null) {
  const rows = [['اسم المستخدم', 'الاسم الكامل', 'الدور', 'القسم', 'الحالة', 'آخر دخول', 'تاريخ الإنشاء']];
  for (const user of store.listUsers()) {
    const dept = user.departmentId && lms ? lms.departmentById(user.departmentId) : null;
    rows.push([user.username, user.name, ROLE_LABEL_AR[user.role] || user.role,
      dept ? dept.code : '',
      user.status === 'active' ? 'فعّال' : 'موقوف',
      user.lastLoginAt || '', user.createdAt || '']);
  }
  return toCsv(rows);
}

export function importHistory(store, limit = 20) {
  return store.audit.filter((entry) => entry.action === 'users.import')
    .slice(-limit).reverse()
    .map((entry) => ({at: entry.at, by: entry.actor?.username || null, detail: entry.detail || ''}));
}
