// Masar Campus LMS courses module (phases 2-3): real courses linked to the
// official accounts from phase 1. Dependency-free JSON store with atomic
// writes and rotating backups, mirroring the users store.
//
// Permission model (enforced here, server-side, on every call):
// - admin: creates/edits/archives courses, assigns teachers, enrolls/drops
//   students, and has read/oversight access to every course, its members,
//   submissions and gradebook. Admin does NOT grade or post course content.
// - teacher: only courses they are assigned to. Posts announcements and
//   resources, creates/publishes assignments, grades submissions, manages
//   manual grade items. Cannot create courses or enroll students.
// - student: only courses they are actively enrolled in. Sees teacher names
//   and a classmate count (never other students' names/usernames), submits
//   assignments, and sees only their own submissions and grades.
// Archived courses are read-only for teachers and students; admin can
// unarchive. Late submissions are accepted and flagged late; a submission
// can be edited until it is graded, after which it is locked.
//
// Phase 4 quizzes: per-course online quizzes/exams tied to accounts. The
// server is authoritative for windows, deadlines, scoring and result
// visibility; correct answers are never sent to students until the quiz's
// results policy allows. Best submitted attempt counts in the gradebook.
//
// Phase 5 sections & timetable: each course has sections (شُعب) with
// capacity, section teachers and weekly meetings; enrollment is into a
// section. Course content stays course-level. Existing v10 data migrates
// automatically: a default «شعبة 1» per course receives its enrollments
// and teacher assignments. Conflict checks (student/teacher/room) block by
// default; admin may explicitly override, which is audit-logged.
//
// Phase 6 notifications & messaging: server-generated notifications with
// per-user category preferences, reminder sweeps with dedupe keys, and
// private direct messaging with strict contact rules (no student-student),
// teacher course/section broadcasts delivered as private per-student
// threads, admin broadcasts, blocking and reporting. Admins cannot read
// private conversations except threads reported to them. Messages are
// text-only this phase (no attachments) to avoid weakening file security.
//
// Phase 7 reports & analytics: admin reports, teacher course analytics and
// student progress with documented metric definitions (see README-AR).
// Percentages are over graded items only; missing work is reported as
// incomplete/missing counts, never silently zero. At-risk flags always
// carry explicit reasons. Class averages for students are aggregate-only
// and suppressed below a 5-student cohort. Transcripts are unofficial.
//
// Phase 8 question bank: per-course bank with categories, difficulty and
// tags. Quizzes may add fixed bank questions (snapshot copies) and random
// slots («draw N from category X»). At publish time each random slot
// freezes a snapshot of its eligible pool; at attempt start the server
// draws distinct questions and snapshots them into the attempt, so later
// bank edits/deletes never affect published quizzes or attempts. GIFT and
// JSON import/export provide Moodle interoperability.
//
// Phase 11 attendance: dated sessions materialize lazily from section
// meetings (or ad-hoc), statuses present/absent/late/excused, optional
// rotating-code self check-in, excuse requests with attachments, absence
// threshold policy (global + tighter per-course override), register grid,
// reports and at-risk integration. Attendance % = (present+late) / held
// sessions excluding cancelled and excused; unmarked counts in the
// denominator (not present) and is shown explicitly. The «حرمان» (barred)
// flag is informational only this phase — it never blocks grades/quizzes.
//
// Phase 3 files: lecture files (teacher uploads) and submission attachments
// (student uploads) live under <dataDir>/files/<random-id> with metadata in
// this store. Admin may delete lecture files in oversight mode (audited),
// but still cannot upload course content or grade. Archived courses accept
// no uploads or deletes; downloads remain available to members.
import {createHash, randomBytes, randomInt, randomUUID, timingSafeEqual} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {INLINE_EXTENSIONS, MIME_BY_EXT, fileLimitsFromEnv, formatBytes, sanitizeFilename} from './files.mjs';
import {can} from './permissions.mjs';

export class LmsError extends Error {
  constructor(code, status = 400, message) {
    super(message || code);
    this.code = code;
    this.status = status;
  }
}
const fail = (code, status, message) => { throw new LmsError(code, status, message); };

const cleanText = (value, {min = 0, max, label}) => {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min) fail('field', 400, `${label} مطلوب (${min} أحرف على الأقل).`);
  if (text.length > max) fail('field', 400, `${label} طويل جداً (الحد الأقصى ${max} حرف).`);
  return text;
};
const cleanNumber = (value, {min, max, label, integer = false}) => {
  const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof num !== 'number' || !Number.isFinite(num) || num < min || num > max || (integer && !Number.isInteger(num))) {
    fail('field', 400, `${label} يجب أن يكون رقماً بين ${min} و${max}.`);
  }
  return Math.round(num * 100) / 100;
};
function cleanDueDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) fail('field', 400, 'أدخل موعد تسليم صالحاً.');
  return date.toISOString();
}
function cleanUrl(value) {
  const raw = cleanText(value, {min: 1, max: 2000, label: 'رابط المصدر'});
  let url;
  try { url = new URL(raw); } catch { fail('field', 400, 'رابط المصدر غير صالح.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    fail('field', 400, 'رابط المصدر يجب أن يبدأ بـ http:// أو https:// دون بيانات دخول.');
  }
  return url.toString();
}
const round2 = (n) => Math.round(n * 100) / 100;

// Phase 7 report helpers (pure, hand-verifiable).
export const meanOf = (values) => values.length
  ? round2(values.reduce((sum, v) => sum + v, 0) / values.length) : null;
export function medianOf(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return round2(sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
}
export const DISTRIBUTION_BUCKETS = [
  {label: '0–49', min: 0, max: 50}, {label: '50–59', min: 50, max: 60},
  {label: '60–69', min: 60, max: 70}, {label: '70–79', min: 70, max: 80},
  {label: '80–89', min: 80, max: 90}, {label: '90–100', min: 90, max: 101},
];
export function distributionOf(percentages) {
  return DISTRIBUTION_BUCKETS.map((bucket) => ({
    ...bucket,
    count: percentages.filter((p) => p >= bucket.min && p < bucket.max).length,
  }));
}
const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
export const buildCsv = (rows) => `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;

// Phase 5: days are 0=Sunday .. 6=Saturday (Arab universities commonly
// teach Sunday-Thursday). Meeting times are local wall-clock HH:MM in the
// configured timezone (MASAR_TIMEZONE, default Asia/Hebron).
export const DAY_NAMES_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const MEETING_TYPE_LABEL = {lecture: 'محاضرة', lab: 'مختبر', discussion: 'نقاش'};
const DAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const toMinutes = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return h * 60 + m; };
export function meetingsOverlap(a, b) {
  return a.day === b.day && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}
function cleanTime(value, label) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/u.test(text)) fail('field', 400, `${label} يجب أن يكون وقتاً بصيغة HH:MM (مثال 09:30).`);
  return text;
}
function cleanCapacity(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'string' ? Number(value) : value;
  if (!Number.isInteger(num) || num < 1 || num > 10000) {
    fail('field', 400, 'سعة الشعبة يجب أن تكون عدداً صحيحاً بين 1 و10000، أو فارغة لغير محدودة.');
  }
  return num;
}
function localParts(ms, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (t) => parts.find((x) => x.type === t)?.value;
  const day = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6}[get('weekday')];
  return {
    day, year: Number(get('year')), month: Number(get('month')), date: Number(get('day')),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}
// Phase 11 date helpers: attendance dates are local calendar dates
// (YYYY-MM-DD) in MASAR_TIMEZONE; weekday math is pure UTC on the date.
export const ATTENDANCE_STATUS_LABEL = {
  present: 'حاضر', absent: 'غائب', late: 'متأخر', excused: 'غياب بعذر',
};
export const ATTENDANCE_LATE_MINUTES = 15;
export const ATTENDANCE_EDIT_DAYS = 7;
export const ATTENDANCE_MIN_SESSIONS_FOR_BAR = 4;
function cleanDate(value, label = 'التاريخ') {
  const text = typeof value === 'string' ? value.trim() : '';
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})$/u);
  if (!m) fail('field', 400, `${label} يجب أن يكون بصيغة YYYY-MM-DD.`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1
    || d.getUTCDate() !== Number(m[3])) {
    fail('field', 400, `${label} غير صالح.`);
  }
  return text;
}
const dateWeekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const daysBetween = (from, to) => Math.round(
  (new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000);
const icsEscape = (text) => String(text ?? '')
  .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function icsFold(line) {
  const out = [];
  let rest = line;
  while (new TextEncoder().encode(rest).length > 73) {
    let cut = 73;
    while (new TextEncoder().encode(rest.slice(0, cut)).length > 73) cut--;
    out.push(rest.slice(0, cut));
    rest = ` ${rest.slice(cut)}`;
  }
  out.push(rest);
  return out.join('\r\n');
}

const EMPTY = () => ({
  version: 2, courses: [], sections: [], enrollments: [], announcements: [], resources: [],
  assignments: [], submissions: [], gradeItems: [], gradeScores: [], files: [],
  quizzes: [], quizAttempts: [], questionCategories: [], bankQuestions: [], audit: [],
  notifications: [], notificationPrefs: [], conversations: [], messages: [],
  messageBlocks: [], messageReports: [], departments: [], settings: {},
  attendanceSessions: [], attendanceRecords: [], excuseRequests: [], pendingUploads: [],
});
export const emptyLmsData = EMPTY;

export class LmsStore {
  // `users` is the phase-1 UserStore, used to resolve accounts and roles.
  constructor(dataDir, {clock = () => Date.now(), users, fileLimits, timezone, passThreshold, rng,
    initialData = null, persist = null, onFileRemoved = null} = {}) {
    this.rng = typeof rng === 'function' ? rng : null; // injectable for tests
    this.passThresholdOption = passThreshold;
    this.dir = dataDir;
    this.clock = clock;
    this.users = users;
    this.file = dataDir ? join(dataDir, 'lms.json') : null;
    this.filesDir = dataDir ? join(dataDir, 'files') : null;
    // v19: in-memory mode for the Neon/Postgres transaction (see auth.mjs).
    this.persist = persist !== null ? persist : !initialData;
    this.dirty = false;
    this.onFileRemoved = onFileRemoved;
    this.fileLimits = {...fileLimitsFromEnv(), ...(fileLimits || {})};
    this.timezone = timezone || process.env.MASAR_TIMEZONE || 'Asia/Hebron';
    try { new Intl.DateTimeFormat('en-US', {timeZone: this.timezone}); }
    catch { this.timezone = 'Asia/Hebron'; }
    this.data = initialData ? this.#normalize(initialData) : this.#load();
    if (this.migrated) this.save();
    // Phase 6: server registers a sink to push live events over SSE.
    this.eventSink = null;
    this.messageRate = new Map(); // userId -> [timestamps] (in-memory)
    this.checkinRate = new Map(); // userId -> [failed check-in timestamps]
  }
  #load() {
    if (!existsSync(this.file)) return EMPTY();
    return this.#normalize(JSON.parse(readFileSync(this.file, 'utf8')));
  }
  #normalize(parsed) {
    const keys = Object.keys(EMPTY()).filter((k) => k !== 'version' && k !== 'settings');
    // `files` was added in phase 3; older data files simply have none yet.
    if (!parsed || keys.some((k) => parsed[k] !== undefined && !Array.isArray(parsed[k]))) {
      throw new Error('Invalid LMS data file. Restore an lms.backup-*.json backup before starting.');
    }
    for (const key of keys) if (!Array.isArray(parsed[key])) parsed[key] = [];
    // Phase 7: report settings (pass threshold) live beside the arrays.
    if (!parsed.settings || typeof parsed.settings !== 'object' || Array.isArray(parsed.settings)) {
      parsed.settings = {};
    }
    // Phase 5 migration (v10 -> v11), lossless and automatic: every course
    // gets a default «شعبة 1» holding its teacher assignments, and every
    // enrollment moves into its course's first section. Assignments,
    // submissions, files, quizzes and grades are untouched.
    this.migrated = false;
    for (const course of parsed.courses) {
      if (!Array.isArray(course.teacherIds)) course.teacherIds = [];
      if (course.departmentId === undefined) { course.departmentId = null; this.migrated = true; }
      if (course.absenceThresholdOverride === undefined) {
        course.absenceThresholdOverride = null; this.migrated = true;
      }
      let sections = parsed.sections.filter((x) => x.courseId === course.id);
      if (!sections.length) {
        const section = {
          id: randomUUID(), courseId: course.id, name: 'شعبة 1', capacity: null,
          status: 'active', teacherIds: [...course.teacherIds], room: '', notes: '',
          meetings: [], createdAt: course.createdAt || this.now(), updatedAt: this.now(),
        };
        parsed.sections.push(section);
        sections = [section];
        this.migrated = true;
      }
      for (const section of sections) {
        if (!Array.isArray(section.teacherIds)) section.teacherIds = [];
        if (!Array.isArray(section.meetings)) section.meetings = [];
        if (section.capacity === undefined) section.capacity = null;
        if (!section.status) section.status = 'active';
        if (!Array.isArray(section.taIds)) { section.taIds = []; this.migrated = true; }
      }
      const union = [...new Set(sections.flatMap((x) => x.teacherIds))];
      // Preserve any course-level teacher not yet in a section (pre-migration).
      for (const id of course.teacherIds) if (!union.includes(id)) union.push(id);
      course.teacherIds = union;
    }
    for (const enrollment of parsed.enrollments) {
      const sections = parsed.sections.filter((x) => x.courseId === enrollment.courseId);
      if (!sections.some((x) => x.id === enrollment.sectionId)) {
        enrollment.sectionId = sections[0]?.id || null;
        this.migrated = true;
      }
    }
    if (parsed.version !== 2) { parsed.version = 2; this.migrated = true; }
    return parsed;
  }
  save() {
    this.dirty = true;
    if (!this.persist) return;
    mkdirSync(this.dir, {recursive: true, mode: 0o700});
    const next = join(this.dir, 'lms.next');
    writeFileSync(next, JSON.stringify(this.data, null, 2), {mode: 0o600});
    for (let i = 3; i >= 2; i--) {
      const before = join(this.dir, `lms.backup-${i - 1}.json`);
      if (existsSync(before)) copyFileSync(before, join(this.dir, `lms.backup-${i}.json`));
    }
    if (existsSync(this.file)) copyFileSync(this.file, join(this.dir, 'lms.backup-1.json'));
    renameSync(next, this.file);
  }
  get audit() { return this.data.audit; }
  now() { return new Date(this.clock()).toISOString(); }
  log(action, actor, detail) {
    this.data.audit.push({
      id: randomUUID(), at: this.now(), action,
      actor: actor ? {id: actor.id, username: actor.username, role: actor.role} : null,
      ...(detail ? {detail: String(detail).slice(0, 200)} : {}),
    });
    if (this.data.audit.length > 1000) this.data.audit = this.data.audit.slice(-1000);
  }

  // ---------- lookups & permission helpers ----------
  courseById(id) { return this.data.courses.find((c) => c.id === id) || null; }
  #requireCourse(id) {
    const course = this.courseById(id);
    if (!course) fail('not_found', 404, 'المقرر غير موجود.');
    return course;
  }
  isTeacher(user, course) { return user.role === 'teacher' && course.teacherIds.includes(user.id); }
  // Phase 10 scopes -------------------------------------------------------
  departmentById(id) { return this.data.departments.find((d) => d.id === id) || null; }
  departmentByCode(code) {
    const needle = String(code || '').trim().toLowerCase();
    return this.data.departments.find((d) => d.code.toLowerCase() === needle) || null;
  }
  isDeptHeadOf(user, course) {
    return user.role === 'department_head' && Boolean(user.departmentId)
      && course.departmentId === user.departmentId;
  }
  assistantSections(user, courseId = null) {
    if (user.role !== 'assistant') return [];
    return this.data.sections.filter((x) => (x.taIds || []).includes(user.id)
      && (!courseId || x.courseId === courseId));
  }
  isAssistant(user, course) {
    return user.role === 'assistant' && this.assistantSections(user, course.id).length > 0;
  }
  // Students a TA may grade/message: active enrollments in assigned sections.
  #assistantStudentIds(user, course) {
    const sectionIds = new Set(this.assistantSections(user, course.id).map((x) => x.id));
    return new Set(this.data.enrollments
      .filter((e) => e.courseId === course.id && e.status === 'active' && sectionIds.has(e.sectionId))
      .map((e) => e.studentId));
  }
  #requireTeacherOrAssistant(user, course, capability) {
    if (this.isTeacher(user, course)) return;
    if (this.isAssistant(user, course) && can(user, capability)) return;
    fail('forbidden', 403, 'هذا الإجراء للدكتور المسند إليه المقرر'
      + (capability ? ' أو مساعد المدرّس المسند إلى شُعبه' : '') + ' فقط.');
  }
  #requireEnrollmentsManager(user) {
    if (!can(user, 'enrollments.manage')) {
      fail('forbidden', 403, 'إدارة التسجيل للأدمن وشؤون الطلبة فقط.');
    }
  }
  enrollmentOf(studentId, courseId) {
    return this.data.enrollments.find((e) => e.studentId === studentId && e.courseId === courseId) || null;
  }
  isEnrolled(user, course) {
    if (user.role !== 'student') return false;
    const enrollment = this.enrollmentOf(user.id, course.id);
    return Boolean(enrollment && enrollment.status === 'active');
  }
  canView(user, course) {
    return user.role === 'admin' || can(user, 'courses.view_all')
      || this.isDeptHeadOf(user, course)
      || this.isTeacher(user, course) || this.isAssistant(user, course)
      || this.isEnrolled(user, course);
  }
  #requireView(user, courseId) {
    const course = this.#requireCourse(courseId);
    if (!this.canView(user, course)) {
      // Scoped staff outside their scope get 404: no existence leakage.
      if (['department_head', 'assistant'].includes(user.role)) {
        fail('not_found', 404, 'المقرر غير موجود.');
      }
      fail('forbidden', 403, 'ليس لديك صلاحية الوصول إلى هذا المقرر.');
    }
    return course;
  }
  #requireAdmin(user) {
    if (user.role !== 'admin') fail('forbidden', 403, 'هذا الإجراء للأدمن فقط.');
  }
  #requireTeacher(user, course) {
    if (!this.isTeacher(user, course)) {
      fail('forbidden', 403, user.role === 'admin'
        ? 'الأدمن للاطّلاع والإشراف فقط؛ محتوى المقرر والتصحيح من صلاحية الدكتور المسند إليه المقرر.'
        : 'هذا الإجراء للدكتور المسند إليه هذا المقرر فقط.');
    }
  }
  #requireWritable(course) {
    if (course.status === 'archived') fail('archived', 409, 'هذا المقرر مؤرشف وهو للقراءة فقط. اطلب من الأدمن إلغاء الأرشفة للتعديل.');
  }
  #userName(id) { return this.users?.byId(id)?.name || 'حساب محذوف'; }
  #teacherList(user, course) {
    return course.teacherIds.map((id) => {
      const teacher = this.users?.byId(id);
      const base = {id, name: teacher?.name || 'حساب محذوف'};
      // Students see teacher names only, never usernames.
      return user.role === 'student' ? base : {...base, username: teacher?.username || null};
    });
  }
  #activeEnrollments(courseId) {
    return this.data.enrollments.filter((e) => e.courseId === courseId && e.status === 'active');
  }

  // ---------- sections & timetable helpers (phase 5) ----------
  sectionsOf(courseId) {
    return this.data.sections.filter((x) => x.courseId === courseId)
      .sort((a, b) => a.name.localeCompare(b.name, 'ar', {numeric: true}));
  }
  sectionById(id) { return this.data.sections.find((x) => x.id === id) || null; }
  #requireSection(id) {
    const section = this.sectionById(id);
    if (!section) fail('not_found', 404, 'الشعبة غير موجودة.');
    return section;
  }
  #sectionActiveCount(sectionId) {
    return this.data.enrollments.filter((e) => e.sectionId === sectionId && e.status === 'active').length;
  }
  #syncCourseTeachers(course) {
    course.teacherIds = [...new Set(this.sectionsOf(course.id).flatMap((x) => x.teacherIds))];
  }
  #defaultSection(course) {
    const sections = this.sectionsOf(course.id);
    return sections.find((x) => x.status === 'active') || sections[0] || null;
  }
  #meetingRoom(section, meeting) {
    if (meeting.onlineUrl) return '';
    return (meeting.room || section.room || '').trim();
  }
  #validateMeeting(input = {}) {
    const day = typeof input.day === 'string' ? Number(input.day) : input.day;
    if (!Number.isInteger(day) || day < 0 || day > 6) fail('field', 400, 'اختر يوماً صالحاً من أيام الأسبوع.');
    const start = cleanTime(input.start, 'وقت البدء');
    const end = cleanTime(input.end, 'وقت الانتهاء');
    if (toMinutes(end) <= toMinutes(start)) fail('field', 400, 'وقت انتهاء المحاضرة يجب أن يكون بعد وقت بدئها.');
    const type = input.type || 'lecture';
    if (!MEETING_TYPE_LABEL[type]) fail('field', 400, 'نوع اللقاء يجب أن يكون محاضرة أو مختبراً أو نقاشاً.');
    const onlineUrl = input.onlineUrl ? cleanUrl(input.onlineUrl) : '';
    return {
      day, start, end, type,
      room: onlineUrl ? '' : cleanText(input.room ?? '', {max: 80, label: 'القاعة'}),
      onlineUrl,
    };
  }
  #validateMeetings(raw) {
    if (raw === undefined) return [];
    if (!Array.isArray(raw) || raw.length > 14) fail('field', 400, 'مواعيد الشعبة يجب أن تكون قائمة بحد أقصى 14 لقاءً أسبوعياً.');
    const meetings = raw.map((m) => ({id: m.id || randomUUID(), ...this.#validateMeeting(m)}));
    for (let i = 0; i < meetings.length; i++) {
      for (let j = i + 1; j < meetings.length; j++) {
        if (meetingsOverlap(meetings[i], meetings[j])) {
          fail('conflict', 409,
            `تعارض داخل الشعبة نفسها: لقاءان متداخلان يوم ${DAY_NAMES_AR[meetings[i].day]} (${meetings[i].start}–${meetings[i].end} و${meetings[j].start}–${meetings[j].end}).`);
        }
      }
    }
    return meetings;
  }
  #validateSectionFields(input, course, existing = {}) {
    const name = cleanText(input.name ?? existing.name ?? 'شعبة 1', {min: 1, max: 60, label: 'اسم الشعبة'});
    const clash = this.sectionsOf(course.id).find((x) => x.id !== existing.id
      && x.name.toLowerCase() === name.toLowerCase());
    if (clash) fail('code_taken', 409, `توجد شعبة باسم «${name}» في هذا المقرر مسبقاً.`);
    return {
      name,
      capacity: cleanCapacity(input.capacity !== undefined ? input.capacity : existing.capacity),
      room: cleanText(input.room ?? existing.room ?? '', {max: 80, label: 'القاعة الافتراضية'}),
      notes: cleanText(input.notes ?? existing.notes ?? '', {max: 1000, label: 'ملاحظات الشعبة'}),
    };
  }
  #conflictLabel(course, section, meeting) {
    return `${course.code} · ${section.name} · ${DAY_NAMES_AR[meeting.day]} ${meeting.start}–${meeting.end}`;
  }
  // Conflicts of a set of proposed meetings for a section, by kind.
  #meetingConflicts({section, meetings, teacherIds = [], excludeMeetingId = null, checkTeachers = true, checkRooms = true}) {
    const conflicts = [];
    const course = this.courseById(section.courseId);
    for (const meeting of meetings) {
      if (checkTeachers) {
        for (const teacherId of teacherIds) {
          for (const other of this.data.sections) {
            if (other.status !== 'active' || !other.teacherIds.includes(teacherId)) continue;
            for (const m of other.meetings) {
              if (other.id === section.id && m.id === excludeMeetingId) continue;
              if (other.id === section.id) continue; // internal overlap validated separately
              if (meetingsOverlap(meeting, m)) {
                conflicts.push({
                  type: 'teacher',
                  message: `تعارض دكتور: ${this.#userName(teacherId)} يدرّس في الوقت نفسه ${this.#conflictLabel(this.courseById(other.courseId), other, m)}.`,
                });
              }
            }
          }
        }
      }
      if (checkRooms) {
        const room = this.#meetingRoom(section, meeting).toLowerCase();
        if (room) {
          for (const other of this.data.sections) {
            if (other.status !== 'active') continue;
            const otherCourse = this.courseById(other.courseId);
            if (!otherCourse || otherCourse.status !== 'active') continue;
            for (const m of other.meetings) {
              if (other.id === section.id && m.id === excludeMeetingId) continue;
              if (other.id === section.id) continue;
              if (this.#meetingRoom(other, m).toLowerCase() === room && meetingsOverlap(meeting, m)) {
                conflicts.push({
                  type: 'room',
                  message: `تعارض قاعة: «${this.#meetingRoom(section, meeting)}» محجوزة في الوقت نفسه لـ${this.#conflictLabel(otherCourse, other, m)}.`,
                });
              }
            }
          }
        }
      }
    }
    // De-duplicate identical messages.
    return [...new Map(conflicts.map((c) => [c.message, c])).values()];
  }
  #studentConflicts(studentId, targetSection, {excludeEnrollmentId = null} = {}) {
    const conflicts = [];
    for (const enrollment of this.data.enrollments) {
      if (enrollment.studentId !== studentId || enrollment.status !== 'active') continue;
      if (enrollment.id === excludeEnrollmentId) continue;
      if (enrollment.sectionId === targetSection.id) continue;
      const other = this.sectionById(enrollment.sectionId);
      if (!other || other.status !== 'active') continue;
      const otherCourse = this.courseById(other.courseId);
      if (!otherCourse || otherCourse.status !== 'active') continue;
      for (const meeting of targetSection.meetings) {
        for (const m of other.meetings) {
          if (meetingsOverlap(meeting, m)) {
            conflicts.push({
              type: 'student',
              message: `تعارض جدول للطالب: ${this.#conflictLabel(otherCourse, other, m)} يتداخل مع ${DAY_NAMES_AR[meeting.day]} ${meeting.start}–${meeting.end} في الشعبة المطلوبة.`,
            });
          }
        }
      }
    }
    return [...new Map(conflicts.map((c) => [c.message, c])).values()];
  }
  #assertConflicts(conflicts, override) {
    if (conflicts.length && !override) {
      fail('conflict', 409,
        `${conflicts.map((c) => c.message).join(' ')} يمكن للأدمن التجاوز صراحةً إن كان ذلك مقصوداً.`);
    }
    return conflicts.length > 0;
  }
  #assertCapacity(section) {
    if (section.capacity !== null && this.#sectionActiveCount(section.id) >= section.capacity) {
      fail('section_full', 409,
        `الشعبة «${section.name}» ممتلئة (${this.#sectionActiveCount(section.id)}/${section.capacity}). اختر شعبة أخرى أو ارفع السعة.`);
    }
  }
  #sectionView(user, section) {
    const course = this.courseById(section.courseId);
    const enrolledCount = this.#sectionActiveCount(section.id);
    const myEnrollment = user.role === 'student' ? this.enrollmentOf(user.id, section.courseId) : null;
    return {
      id: section.id, courseId: section.courseId,
      courseCode: course?.code || '', courseTitle: course?.titleAr || '',
      name: section.name, capacity: section.capacity, status: section.status,
      room: section.room, notes: section.notes,
      teachers: section.teacherIds.map((id) => {
        const teacher = this.users?.byId(id);
        const base = {id, name: teacher?.name || 'حساب محذوف'};
        return user.role === 'student' ? base : {...base, username: teacher?.username || null};
      }),
      enrolledCount,
      seatsLeft: section.capacity === null ? null : Math.max(0, section.capacity - enrolledCount),
      fillRate: section.capacity ? round2((enrolledCount / section.capacity) * 100) : null,
      assistants: (section.taIds || []).map((id) => {
        const ta = this.users?.byId(id);
        const base = {id, name: ta?.name || 'حساب محذوف'};
        return user.role === 'student' ? base : {...base, username: ta?.username || null};
      }),
      isMine: (user.role === 'teacher' && section.teacherIds.includes(user.id))
        || (user.role === 'assistant' && (section.taIds || []).includes(user.id)),
      isMySection: Boolean(myEnrollment && myEnrollment.sectionId === section.id && myEnrollment.status === 'active'),
      meetings: [...section.meetings]
        .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start))
        .map((m) => ({
          ...m, dayName: DAY_NAMES_AR[m.day], typeLabel: MEETING_TYPE_LABEL[m.type],
          room: this.#meetingRoom(section, m),
        })),
      createdAt: section.createdAt, updatedAt: section.updatedAt,
    };
  }
  listSections(user, courseId) {
    const course = this.#requireView(user, courseId);
    let sections = this.sectionsOf(course.id);
    if (user.role === 'student') {
      const mine = this.enrollmentOf(user.id, course.id);
      sections = sections.filter((x) => x.id === mine?.sectionId);
    }
    if (user.role === 'assistant') {
      sections = sections.filter((x) => (x.taIds || []).includes(user.id));
    }
    return {sections: sections.map((x) => this.#sectionView(user, x)), timezone: this.timezone};
  }

  courseSummary(user, course) {
    return {
      id: course.id, code: course.code, titleAr: course.titleAr, titleEn: course.titleEn,
      description: course.description, term: course.term, creditHours: course.creditHours,
      status: course.status, departmentId: course.departmentId || null,
      department: course.departmentId
        ? (() => { const d = this.departmentById(course.departmentId);
            return d ? {id: d.id, name: d.name, code: d.code} : null; })()
        : null,
      teachers: this.#teacherList(user, course),
      teacherCount: course.teacherIds.length,
      studentCount: this.#activeEnrollments(course.id).length,
      myRole: user.role === 'admin' ? 'admin'
        : this.isTeacher(user, course) ? 'teacher'
        : this.isAssistant(user, course) ? 'assistant'
        : ['registrar', 'department_head'].includes(user.role) ? user.role : 'student',
      sectionCount: this.sectionsOf(course.id).length,
      mySection: user.role === 'student'
        ? (() => { const e = this.enrollmentOf(user.id, course.id);
            const sec = e ? this.sectionById(e.sectionId) : null;
            return sec ? {id: sec.id, name: sec.name,
              meetings: this.#sectionView(user, sec).meetings} : null; })()
        : null,
      mySections: user.role === 'teacher' || user.role === 'assistant'
        ? this.sectionsOf(course.id).filter((x) => x.teacherIds.includes(user.id)
            || (x.taIds || []).includes(user.id))
            .map((x) => ({id: x.id, name: x.name}))
        : [],
      createdAt: course.createdAt, updatedAt: course.updatedAt,
    };
  }
  visibleCourses(user) {
    return this.data.courses.filter((c) => this.canView(user, c));
  }
  listCourses(user, {q = '', term = '', status = '', teacherId = '', departmentId = ''} = {}) {
    const needle = String(q).trim().toLowerCase();
    return this.visibleCourses(user)
      .filter((c) => !term || c.term === term)
      .filter((c) => !status || c.status === status)
      .filter((c) => !teacherId || c.teacherIds.includes(teacherId))
      .filter((c) => !departmentId || c.departmentId === departmentId)
      .filter((c) => !needle || c.code.toLowerCase().includes(needle)
        || c.titleAr.toLowerCase().includes(needle) || (c.titleEn || '').toLowerCase().includes(needle))
      .sort((a, b) => a.term.localeCompare(b.term) || a.code.localeCompare(b.code))
      .map((c) => this.courseSummary(user, c));
  }
  terms(user) {
    return [...new Set(this.visibleCourses(user).map((c) => c.term))].sort();
  }

  // ---------- course administration (admin) ----------
  #validateCourseFields(input, existing = {}) {
    const code = cleanText(input.code ?? existing.code, {min: 2, max: 20, label: 'رمز المقرر'}).replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(code)) fail('field', 400, 'رمز المقرر: أحرف وأرقام ومسافة وشرطة فقط.');
    const fields = {
      code,
      titleAr: cleanText(input.titleAr ?? existing.titleAr, {min: 2, max: 120, label: 'اسم المقرر بالعربية'}),
      titleEn: cleanText(input.titleEn ?? existing.titleEn ?? '', {max: 120, label: 'اسم المقرر بالإنجليزية'}),
      description: cleanText(input.description ?? existing.description ?? '', {max: 2000, label: 'وصف المقرر'}),
      term: cleanText(input.term ?? existing.term, {min: 1, max: 40, label: 'الفصل الدراسي'}),
      creditHours: cleanNumber(input.creditHours ?? existing.creditHours ?? 3, {min: 0, max: 30, label: 'الساعات المعتمدة'}),
    };
    const departmentId = input.departmentId !== undefined
      ? (input.departmentId || null) : (existing.departmentId || null);
    if (departmentId && !this.departmentById(departmentId)) {
      fail('field', 400, 'القسم المختار غير موجود. اختر قسماً من القائمة أو اتركه فارغاً.');
    }
    fields.departmentId = departmentId;
    const clash = this.data.courses.find((c) => c.id !== existing.id
      && c.term === fields.term && c.code.toLowerCase() === fields.code.toLowerCase());
    if (clash) fail('code_taken', 409, `رمز المقرر «${fields.code}» مستخدم مسبقاً في فصل «${fields.term}».`);
    return fields;
  }
  createCourse(actor, input = {}) {
    this.#requireAdmin(actor);
    const fields = this.#validateCourseFields(input);
    const course = {
      id: randomUUID(), ...fields, status: 'active', teacherIds: [],
      createdBy: actor.username, createdAt: this.now(), updatedAt: this.now(),
    };
    // Every course starts with one section; admin may name/size it now and
    // add more sections and meetings afterwards.
    const sectionInput = input.section || {};
    const sectionFields = this.#validateSectionFields(
      {name: 'شعبة 1', ...sectionInput}, course);
    const meetings = this.#validateMeetings(sectionInput.meetings);
    const section = {
      id: randomUUID(), courseId: course.id, ...sectionFields, status: 'active',
      teacherIds: [], taIds: [], meetings, createdAt: this.now(), updatedAt: this.now(),
    };
    const conflicts = this.#meetingConflicts({section, meetings});
    const overridden = this.#assertConflicts(conflicts, input.overrideConflicts === true);
    this.data.courses.push(course);
    this.data.sections.push(section);
    this.log('course.create', actor,
      `${course.code} · ${course.term} · ${section.name}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.save();
    return this.courseSummary(actor, course);
  }
  updateCourse(actor, courseId, patch = {}) {
    this.#requireAdmin(actor);
    const course = this.#requireCourse(courseId);
    const fields = this.#validateCourseFields({...course, ...patch}, course);
    Object.assign(course, fields);
    let action = 'course.update';
    if (patch.status !== undefined && patch.status !== course.status) {
      if (!['active', 'archived'].includes(patch.status)) fail('field', 400, 'حالة المقرر غير صالحة.');
      course.status = patch.status;
      action = patch.status === 'archived' ? 'course.archive' : 'course.unarchive';
    }
    course.updatedAt = this.now();
    this.log(action, actor, `${course.code} · ${course.term}`);
    this.save();
    return this.courseSummary(actor, course);
  }
  assignTeacher(actor, courseId, username, options = {}) {
    this.#requireAdmin(actor);
    const course = this.#requireCourse(courseId);
    const section = options.sectionId
      ? this.#requireSection(options.sectionId)
      : this.#defaultSection(course);
    if (!section || section.courseId !== course.id) fail('not_found', 404, 'الشعبة غير موجودة في هذا المقرر.');
    this.assignSectionTeacher(actor, section.id, username, options);
    return this.courseSummary(actor, course);
  }
  removeTeacher(actor, courseId, teacherId) {
    this.#requireAdmin(actor);
    const course = this.#requireCourse(courseId);
    if (!course.teacherIds.includes(teacherId)) fail('not_found', 404, 'هذا الدكتور غير مسند إليه المقرر.');
    for (const section of this.sectionsOf(course.id)) {
      section.teacherIds = section.teacherIds.filter((id) => id !== teacherId);
      section.updatedAt = this.now();
    }
    this.#syncCourseTeachers(course);
    course.updatedAt = this.now();
    this.log('course.teacher.remove', actor, `${course.code} ← ${this.users?.byId(teacherId)?.username || teacherId}`);
    this.save();
    return this.courseSummary(actor, course);
  }

  // ---------- departments (phase 10) ----------
  #departmentView(dept) {
    const courses = this.data.courses.filter((c) => c.departmentId === dept.id);
    const members = (this.users?.users || []).filter((u) => u.departmentId === dept.id);
    return {
      id: dept.id, name: dept.name, code: dept.code,
      courseCount: courses.length,
      teacherCount: members.filter((u) => u.role === 'teacher').length,
      headCount: members.filter((u) => u.role === 'department_head').length,
      memberCount: members.length,
      createdAt: dept.createdAt, updatedAt: dept.updatedAt,
    };
  }
  listDepartments(user) {
    if (user.role === 'department_head') {
      const own = user.departmentId ? this.departmentById(user.departmentId) : null;
      return {departments: own ? [this.#departmentView(own)] : []};
    }
    if (!can(user, 'departments.manage') && !can(user, 'courses.view_all')) {
      fail('forbidden', 403, 'الأقسام للأدمن وشؤون الطلبة ورؤساء الأقسام فقط.');
    }
    return {departments: this.data.departments
      .slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'))
      .map((d) => this.#departmentView(d))};
  }
  #validateDepartmentFields(input, existing = {}) {
    const name = cleanText(input.name ?? existing.name, {min: 2, max: 120, label: 'اسم القسم'});
    const code = cleanText(input.code ?? existing.code, {min: 2, max: 20, label: 'رمز القسم'})
      .replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(code)) {
      fail('field', 400, 'رمز القسم: أحرف وأرقام ومسافة وشرطة فقط.');
    }
    const clash = this.data.departments.find((d) => d.id !== existing.id
      && d.code.toLowerCase() === code.toLowerCase());
    if (clash) fail('code_taken', 409, `رمز القسم «${code}» مستخدم مسبقاً.`);
    return {name, code};
  }
  createDepartment(actor, input = {}) {
    if (!can(actor, 'departments.manage')) fail('forbidden', 403, 'إدارة الأقسام للأدمن فقط.');
    const fields = this.#validateDepartmentFields(input);
    const dept = {id: randomUUID(), ...fields, createdAt: this.now(), updatedAt: this.now()};
    this.data.departments.push(dept);
    this.log('department.create', actor, `${dept.code} — ${dept.name}`);
    this.save();
    return this.#departmentView(dept);
  }
  updateDepartment(actor, departmentId, patch = {}) {
    if (!can(actor, 'departments.manage')) fail('forbidden', 403, 'إدارة الأقسام للأدمن فقط.');
    const dept = this.departmentById(departmentId);
    if (!dept) fail('not_found', 404, 'القسم غير موجود.');
    Object.assign(dept, this.#validateDepartmentFields({...dept, ...patch}, dept));
    dept.updatedAt = this.now();
    this.log('department.update', actor, `${dept.code} — ${dept.name}`);
    this.save();
    return this.#departmentView(dept);
  }
  deleteDepartment(actor, departmentId) {
    if (!can(actor, 'departments.manage')) fail('forbidden', 403, 'إدارة الأقسام للأدمن فقط.');
    const dept = this.departmentById(departmentId);
    if (!dept) fail('not_found', 404, 'القسم غير موجود.');
    const courseCount = this.data.courses.filter((c) => c.departmentId === dept.id).length;
    const memberCount = (this.users?.users || []).filter((u) => u.departmentId === dept.id).length;
    if (courseCount || memberCount) {
      fail('field', 409, `لا يمكن حذف قسم «${dept.name}» وفيه ${courseCount} مقرراً و${memberCount} حساباً. انقلها إلى قسم آخر أولاً.`);
    }
    this.data.departments = this.data.departments.filter((d) => d.id !== dept.id);
    this.log('department.delete', actor, `${dept.code} — ${dept.name}`);
    this.save();
    return {deleted: true, id: dept.id};
  }
  // Teaching assistants: assigned to sections by admin or the course teacher.
  assignSectionAssistant(actor, sectionId, username) {
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)) {
      fail('forbidden', 403, 'إسناد مساعد المدرّس للأدمن أو دكتور المقرر فقط.');
    }
    this.#requireWritable(course);
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط.');
    const ta = this.users?.byUsername(username || '');
    if (!ta) fail('not_found', 404, 'لا يوجد حساب بهذا اسم المستخدم.');
    if (ta.role !== 'assistant') {
      fail('field', 400, `الحساب «${ta.username}» ليس مساعد مدرّس. أنشئه أولاً بدور «مساعد مدرّس» من لوحة التحكم.`);
    }
    section.taIds = section.taIds || [];
    if (section.taIds.includes(ta.id)) fail('already', 409, 'هذا المساعد مسند إلى هذه الشعبة مسبقاً.');
    section.taIds.push(ta.id);
    section.updatedAt = this.now();
    course.updatedAt = this.now();
    this.log('section.assistant.add', actor, `${course.code} · ${section.name} ← ${ta.username}`);
    this.#notify([ta.id], {
      category: 'system', type: 'section.assistant_assigned',
      title: `أُسندت إليك مساعدة ${section.name} في مقرر ${course.code}`,
      body: `${course.code} — ${course.titleAr} · ${section.name}. يمكنك تصحيح تسليمات طلاب هذه الشعبة ونشر الإعلانات ورفع المحاضرات.`,
      link: this.#courseLink(course), courseId: course.id, actor,
    });
    this.save();
    return this.#sectionView(actor, section);
  }
  removeSectionAssistant(actor, sectionId, assistantId) {
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)) {
      fail('forbidden', 403, 'إلغاء إسناد مساعد المدرّس للأدمن أو دكتور المقرر فقط.');
    }
    if (!(section.taIds || []).includes(assistantId)) {
      fail('not_found', 404, 'هذا المساعد غير مسند إلى هذه الشعبة.');
    }
    section.taIds = section.taIds.filter((id) => id !== assistantId);
    section.updatedAt = this.now();
    course.updatedAt = this.now();
    this.log('section.assistant.remove', actor,
      `${course.code} · ${section.name} ← ${this.users?.byId(assistantId)?.username || assistantId}`);
    this.save();
    return this.#sectionView(actor, section);
  }

  // ---------- section administration (admin) ----------
  createSection(actor, courseId, input = {}) {
    this.#requireAdmin(actor);
    const course = this.#requireCourse(courseId);
    this.#requireWritable(course);
    const fields = this.#validateSectionFields(input, course);
    const meetings = this.#validateMeetings(input.meetings);
    const teacherIds = [];
    for (const username of input.teacherUsernames || []) {
      const teacher = this.users?.byUsername(username || '');
      if (!teacher) fail('not_found', 404, `لا يوجد حساب باسم المستخدم «${username}».`);
      if (teacher.role !== 'teacher') fail('field', 400, `الحساب «${teacher.username}» ليس دكتوراً/مدرّساً.`);
      if (!teacherIds.includes(teacher.id)) teacherIds.push(teacher.id);
    }
    const section = {
      id: randomUUID(), courseId: course.id, ...fields, status: 'active',
      teacherIds, taIds: [], meetings, createdAt: this.now(), updatedAt: this.now(),
    };
    const conflicts = this.#meetingConflicts({section, meetings, teacherIds});
    const overridden = this.#assertConflicts(conflicts, input.overrideConflicts === true);
    this.data.sections.push(section);
    this.#syncCourseTeachers(course);
    course.updatedAt = this.now();
    this.log('section.create', actor,
      `${course.code} · ${section.name}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.#notify(teacherIds, {
      category: 'system', type: 'section.teacher_assigned',
      title: `أُسندت إليك ${section.name} في مقرر ${course.code}`,
      body: `${course.code} — ${course.titleAr} · ${section.name}.`,
      link: this.#courseLink(course), courseId: course.id, actor,
    });
    this.save();
    return this.#sectionView(actor, section);
  }
  updateSection(actor, sectionId, patch = {}) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireWritable(course);
    if (section.status === 'archived' && patch.status !== 'active') {
      fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط. ألغِ أرشفتها أولاً للتعديل.');
    }
    const fields = this.#validateSectionFields({...section, ...patch}, course, section);
    if (fields.capacity !== null && fields.capacity < this.#sectionActiveCount(section.id)) {
      fail('field', 409,
        `لا يمكن خفض سعة الشعبة إلى ${fields.capacity} وفيها ${this.#sectionActiveCount(section.id)} طالباً مسجلاً. انقل بعض الطلاب أولاً.`);
    }
    const meetings = patch.meetings !== undefined
      ? this.#validateMeetings(patch.meetings) : section.meetings;
    const candidate = {...section, ...fields, meetings};
    // Only re-check conflicts when times/room actually change, so a
    // capacity/name edit is not blocked by a previously overridden clash.
    const scheduleChanged = patch.meetings !== undefined || fields.room !== section.room;
    const conflicts = scheduleChanged ? this.#meetingConflicts({
      section: candidate, meetings, teacherIds: section.teacherIds,
    }) : [];
    const overridden = this.#assertConflicts(conflicts, patch.overrideConflicts === true);
    Object.assign(section, fields, {meetings});
    let action = 'section.update';
    if (patch.status !== undefined && patch.status !== section.status) {
      if (!['active', 'archived'].includes(patch.status)) fail('field', 400, 'حالة الشعبة غير صالحة.');
      section.status = patch.status;
      action = patch.status === 'archived' ? 'section.archive' : 'section.unarchive';
    }
    section.updatedAt = this.now();
    course.updatedAt = this.now();
    this.log(action, actor,
      `${course.code} · ${section.name}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.save();
    return this.#sectionView(actor, section);
  }
  assignSectionTeacher(actor, sectionId, username, options = {}) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireWritable(course);
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط.');
    const teacher = this.users?.byUsername(username || '');
    if (!teacher) fail('not_found', 404, 'لا يوجد حساب بهذا اسم المستخدم.');
    if (teacher.role !== 'teacher') fail('field', 400, `الحساب «${teacher.username}» ليس دكتوراً/مدرّساً، فلا يمكن إسناد الشعبة إليه.`);
    if (section.teacherIds.includes(teacher.id)) fail('already', 409, 'هذا الدكتور مسند إليه هذه الشعبة مسبقاً.');
    const conflicts = this.#meetingConflicts({
      section, meetings: section.meetings, teacherIds: [teacher.id], checkRooms: false,
    });
    const overridden = this.#assertConflicts(conflicts, actor.role === 'admin' && options.overrideConflicts === true);
    section.teacherIds.push(teacher.id);
    section.updatedAt = this.now();
    this.#syncCourseTeachers(course);
    course.updatedAt = this.now();
    this.log('section.teacher.add', actor,
      `${course.code} · ${section.name} ← ${teacher.username}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.#notify([teacher.id], {
      category: 'system', type: 'section.teacher_assigned',
      title: `أُسندت إليك ${section.name} في مقرر ${course.code}`,
      body: `${course.code} — ${course.titleAr} · ${section.name}.`,
      link: this.#courseLink(course), courseId: course.id, actor,
    });
    this.save();
    return this.#sectionView(actor, section);
  }
  removeSectionTeacher(actor, sectionId, teacherId) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    if (!section.teacherIds.includes(teacherId)) fail('not_found', 404, 'هذا الدكتور غير مسند إليه هذه الشعبة.');
    section.teacherIds = section.teacherIds.filter((id) => id !== teacherId);
    section.updatedAt = this.now();
    this.#syncCourseTeachers(course);
    course.updatedAt = this.now();
    this.log('section.teacher.remove', actor,
      `${course.code} · ${section.name} ← ${this.users?.byId(teacherId)?.username || teacherId}`);
    this.save();
    return this.#sectionView(actor, section);
  }
  addMeeting(actor, sectionId, input = {}) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireWritable(course);
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط.');
    const meeting = {id: randomUUID(), ...this.#validateMeeting(input)};
    this.#validateMeetings([...section.meetings, meeting]);
    const conflicts = this.#meetingConflicts({
      section, meetings: [meeting], teacherIds: section.teacherIds,
    });
    const overridden = this.#assertConflicts(conflicts, input.overrideConflicts === true);
    section.meetings.push(meeting);
    section.updatedAt = this.now();
    this.log('section.meeting.add', actor,
      `${course.code} · ${section.name} · ${DAY_NAMES_AR[meeting.day]} ${meeting.start}–${meeting.end}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.save();
    return this.#sectionView(actor, section);
  }
  updateMeeting(actor, sectionId, meetingId, patch = {}) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireWritable(course);
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط.');
    const index = section.meetings.findIndex((m) => m.id === meetingId);
    if (index < 0) fail('not_found', 404, 'الموعد غير موجود في هذه الشعبة.');
    const meeting = {id: meetingId, ...this.#validateMeeting({...section.meetings[index], ...patch})};
    this.#validateMeetings(section.meetings.map((m, i) => (i === index ? meeting : m)));
    const conflicts = this.#meetingConflicts({
      section, meetings: [meeting], teacherIds: section.teacherIds, excludeMeetingId: meetingId,
    });
    const overridden = this.#assertConflicts(conflicts, patch.overrideConflicts === true);
    section.meetings[index] = meeting;
    section.updatedAt = this.now();
    this.log('section.meeting.update', actor,
      `${course.code} · ${section.name} · ${DAY_NAMES_AR[meeting.day]} ${meeting.start}–${meeting.end}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.save();
    return this.#sectionView(actor, section);
  }
  deleteMeeting(actor, sectionId, meetingId) {
    this.#requireAdmin(actor);
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireWritable(course);
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة وهي للقراءة فقط.');
    const meeting = section.meetings.find((m) => m.id === meetingId);
    if (!meeting) fail('not_found', 404, 'الموعد غير موجود في هذه الشعبة.');
    section.meetings = section.meetings.filter((m) => m.id !== meetingId);
    section.updatedAt = this.now();
    this.log('section.meeting.delete', actor,
      `${course.code} · ${section.name} · ${DAY_NAMES_AR[meeting.day]} ${meeting.start}–${meeting.end}`);
    this.save();
    return this.#sectionView(actor, section);
  }
  transferStudent(actor, courseId, enrollmentId, sectionId, options = {}) {
    this.#requireEnrollmentsManager(actor);
    const course = this.#requireCourse(courseId);
    this.#requireWritable(course);
    const enrollment = this.data.enrollments.find((e) => e.id === enrollmentId && e.courseId === course.id);
    if (!enrollment) fail('not_found', 404, 'التسجيل غير موجود في هذا المقرر.');
    if (enrollment.status !== 'active') fail('field', 409, 'لا يمكن نقل طالب مسحوب؛ أعد تسجيله أولاً.');
    const target = this.#requireSection(sectionId);
    if (target.courseId !== course.id) fail('not_found', 404, 'الشعبة المطلوبة ليست من شُعب هذا المقرر.');
    if (target.status !== 'active') fail('archived', 409, 'الشعبة المطلوبة مؤرشفة، فلا يمكن النقل إليها.');
    if (enrollment.sectionId === target.id) fail('already', 409, 'الطالب مسجل في هذه الشعبة أصلاً.');
    this.#assertCapacity(target);
    const conflicts = this.#studentConflicts(enrollment.studentId, target,
      {excludeEnrollmentId: enrollment.id});
    const overridden = this.#assertConflicts(conflicts, actor.role === 'admin' && options.overrideConflicts === true);
    const from = this.sectionById(enrollment.sectionId);
    enrollment.sectionId = target.id;
    enrollment.updatedAt = this.now();
    this.log('enrollment.transfer', actor,
      `${course.code}: ${this.users?.byId(enrollment.studentId)?.username || enrollment.studentId} ${from?.name || '?'} ← ${target.name}${overridden ? ' · تجاوز تعارض' : ''}`);
    this.#notify([enrollment.studentId], {
      category: 'system', type: 'enrollment.transfer',
      title: `نُقلت إلى ${target.name} في مقرر ${course.code}`,
      body: `${course.code} — ${course.titleAr}. تحقق من جدولك الجديد.`,
      link: '#/timetable', courseId: course.id, actor,
    });
    this.save();
    return {id: enrollment.id, sectionId: target.id, sectionName: target.name, overridden};
  }
  enrollStudents(actor, courseId, usernamesInput, options = {}) {
    this.#requireEnrollmentsManager(actor);
    const course = this.#requireCourse(courseId);
    this.#requireWritable(course);
    const section = options.sectionId
      ? this.#requireSection(options.sectionId)
      : this.#defaultSection(course);
    if (!section || section.courseId !== course.id) fail('not_found', 404, 'الشعبة غير موجودة في هذا المقرر.');
    if (section.status !== 'active') fail('archived', 409, 'هذه الشعبة مؤرشفة، فلا يمكن التسجيل فيها. اختر شعبة فعّالة.');
    const raw = Array.isArray(usernamesInput)
      ? usernamesInput
      : String(usernamesInput ?? '').split(/[\n,;]+/u);
    const usernames = [...new Set(raw.map((u) => String(u).trim().toLowerCase()).filter(Boolean))];
    if (!usernames.length) fail('field', 400, 'أدخل اسم مستخدم واحداً على الأقل.');
    if (usernames.length > 500) fail('field', 400, 'الحد الأقصى 500 اسم مستخدم في المرة الواحدة.');
    const report = {
      section: {id: section.id, name: section.name},
      added: [], reactivated: [], alreadyEnrolled: [], notFound: [], notStudent: [],
      full: [], conflicts: [], overridden: [],
    };
    for (const username of usernames) {
      const student = this.users?.byUsername(username);
      if (!student) { report.notFound.push(username); continue; }
      if (student.role !== 'student') { report.notStudent.push({username, role: student.role}); continue; }
      const existing = this.enrollmentOf(student.id, course.id);
      if (existing && existing.status === 'active') { report.alreadyEnrolled.push(username); continue; }
      if (section.capacity !== null && this.#sectionActiveCount(section.id) >= section.capacity) {
        report.full.push({username, name: student.name,
          message: `الشعبة «${section.name}» ممتلئة (${section.capacity}/${section.capacity}).`});
        continue;
      }
      const conflicts = this.#studentConflicts(student.id, section,
        {excludeEnrollmentId: existing?.id || null});
      if (conflicts.length && !(actor.role === 'admin' && options.overrideConflicts === true)) {
        report.conflicts.push({username, name: student.name,
          message: conflicts.map((c) => c.message).join(' ')});
        continue;
      }
      if (conflicts.length) {
        report.overridden.push({username, name: student.name,
          message: conflicts.map((c) => c.message).join(' ')});
      }
      if (existing) {
        existing.status = 'active';
        existing.sectionId = section.id;
        existing.enrolledBy = actor.username;
        existing.enrolledAt = this.now();
        existing.droppedAt = null;
        existing.updatedAt = this.now();
        report.reactivated.push({username, name: student.name});
      } else {
        this.data.enrollments.push({
          id: randomUUID(), courseId: course.id, sectionId: section.id,
          studentId: student.id, status: 'active',
          enrolledBy: actor.username, enrolledAt: this.now(), updatedAt: this.now(),
        });
        report.added.push({username, name: student.name});
      }
    }
    if (report.added.length || report.reactivated.length) {
      course.updatedAt = this.now();
      this.log('enrollment.add', actor,
        `${course.code} · ${section.name}: +${report.added.length} جديد، ${report.reactivated.length} إعادة تفعيل${report.overridden.length ? `، تجاوز تعارض لـ${report.overridden.length}` : ''}`);
      this.#notify(
        [...report.added, ...report.reactivated]
          .map((x) => this.users?.byUsername(x.username)?.id),
        {
          category: 'system', type: 'enrollment.add',
          title: `تم تسجيلك في مقرر ${course.code} — ${section.name}`,
          body: `${course.code} — ${course.titleAr}. افتح المقرر لعرض المحاضرات والواجبات.`,
          link: this.#courseLink(course), courseId: course.id, actor,
        });
      this.save();
    }
    return report;
  }
  setEnrollmentStatus(actor, courseId, enrollmentId, status, options = {}) {
    this.#requireEnrollmentsManager(actor);
    const course = this.#requireCourse(courseId);
    if (!['active', 'dropped'].includes(status)) fail('field', 400, 'حالة التسجيل غير صالحة.');
    const enrollment = this.data.enrollments.find((e) => e.id === enrollmentId && e.courseId === course.id);
    if (!enrollment) fail('not_found', 404, 'التسجيل غير موجود في هذا المقرر.');
    if (enrollment.status !== status) {
      let overridden = false;
      if (status === 'active') {
        this.#requireWritable(course);
        const section = this.sectionById(enrollment.sectionId) || this.#defaultSection(course);
        if (!section || section.status !== 'active') {
          fail('archived', 409, 'شعبة هذا الطالب مؤرشفة، فلا يمكن إعادة تسجيله فيها. انقله إلى شعبة فعّالة بعد إعادة التسجيل أو ألغِ أرشفة الشعبة.');
        }
        enrollment.sectionId = section.id;
        this.#assertCapacity(section);
        overridden = this.#assertConflicts(
          this.#studentConflicts(enrollment.studentId, section, {excludeEnrollmentId: enrollment.id}),
          actor.role === 'admin' && options.overrideConflicts === true);
      }
      enrollment.status = status;
      // Phase 11: drop date bounds the attendance roster for past sessions.
      enrollment.droppedAt = status === 'dropped' ? this.now() : null;
      enrollment.updatedAt = this.now();
      this.log(status === 'dropped' ? 'enrollment.drop' : 'enrollment.reactivate', actor,
        `${course.code} ← ${this.users?.byId(enrollment.studentId)?.username || enrollment.studentId}${overridden ? ' · تجاوز تعارض' : ''}`);
      this.#notify([enrollment.studentId], {
        category: 'system',
        type: status === 'dropped' ? 'enrollment.drop' : 'enrollment.reactivate',
        title: status === 'dropped'
          ? `تم سحبك من مقرر ${course.code}`
          : `أُعيد تسجيلك في مقرر ${course.code}`,
        body: `${course.code} — ${course.titleAr}. تواصل مع الإدارة إن كان هذا غير متوقع.`,
        link: status === 'dropped' ? '#/courses' : this.#courseLink(course),
        courseId: course.id, actor,
      });
      this.save();
    }
    return {id: enrollment.id, status: enrollment.status, sectionId: enrollment.sectionId};
  }

  // ---------- course content (teacher) ----------
  addAnnouncement(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacherOrAssistant(actor, course, 'content.announce');
    this.#requireWritable(course);
    const item = {
      id: randomUUID(), courseId: course.id, authorId: actor.id,
      title: cleanText(input.title, {min: 2, max: 160, label: 'عنوان الإعلان'}),
      body: cleanText(input.body, {min: 1, max: 5000, label: 'نص الإعلان'}),
      createdAt: this.now(),
    };
    this.data.announcements.push(item);
    this.log('announcement.create', actor, course.code);
    this.#notify(
      [...this.#enrolledStudentIds(course.id), ...course.teacherIds],
      {
        category: 'announcements', type: 'announcement.create',
        title: `إعلان جديد في ${course.code}: ${item.title}`,
        body: item.body.slice(0, 200),
        link: this.#courseLink(course), courseId: course.id, actor,
      });
    this.save();
    return this.#announcementView(item);
  }
  addResource(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const item = {
      id: randomUUID(), courseId: course.id, authorId: actor.id,
      title: cleanText(input.title, {min: 2, max: 160, label: 'عنوان المصدر'}),
      description: cleanText(input.description ?? '', {max: 1000, label: 'وصف المصدر'}),
      url: cleanUrl(input.url),
      createdAt: this.now(),
    };
    this.data.resources.push(item);
    this.log('resource.create', actor, course.code);
    this.save();
    return this.#resourceView(item);
  }
  createAssignment(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const status = input.status === 'draft' ? 'draft' : 'published';
    const item = {
      id: randomUUID(), courseId: course.id, authorId: actor.id,
      title: cleanText(input.title, {min: 2, max: 160, label: 'عنوان الواجب'}),
      instructions: cleanText(input.instructions ?? '', {max: 5000, label: 'تعليمات الواجب'}),
      dueAt: cleanDueDate(input.dueAt),
      maxScore: cleanNumber(input.maxScore ?? 100, {min: 0.5, max: 1000, label: 'العلامة القصوى'}),
      status, createdAt: this.now(), updatedAt: this.now(),
    };
    this.data.assignments.push(item);
    this.log(status === 'published' ? 'assignment.publish' : 'assignment.create', actor, `${course.code}: ${item.title}`);
    if (status === 'published') {
      this.#notify(this.#enrolledStudentIds(course.id), {
        category: 'assignments', type: 'assignment.publish',
        title: `واجب جديد في ${course.code}: ${item.title}`,
        body: `${course.code} — ${course.titleAr}. آخر موعد للتسليم: ${item.dueAt}.`,
        link: this.#courseLink(course), courseId: course.id, actor,
      });
    }
    this.save();
    return this.#assignmentView(actor, item);
  }
  updateAssignment(actor, assignmentId, patch = {}) {
    const item = this.data.assignments.find((a) => a.id === assignmentId);
    if (!item) fail('not_found', 404, 'الواجب غير موجود.');
    const course = this.#requireCourse(item.courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    if (patch.title !== undefined) item.title = cleanText(patch.title, {min: 2, max: 160, label: 'عنوان الواجب'});
    if (patch.instructions !== undefined) item.instructions = cleanText(patch.instructions, {max: 5000, label: 'تعليمات الواجب'});
    if (patch.dueAt !== undefined) item.dueAt = cleanDueDate(patch.dueAt);
    if (patch.maxScore !== undefined) {
      const maxScore = cleanNumber(patch.maxScore, {min: 0.5, max: 1000, label: 'العلامة القصوى'});
      const highest = Math.max(0, ...this.data.submissions
        .filter((s) => s.assignmentId === item.id && s.score !== null).map((s) => s.score));
      if (maxScore < highest) fail('field', 400, `العلامة القصوى لا يمكن أن تقل عن أعلى علامة مسجلة (${highest}).`);
      item.maxScore = maxScore;
    }
    let action = 'assignment.update';
    if (patch.status !== undefined && patch.status !== item.status) {
      if (!['draft', 'published'].includes(patch.status)) fail('field', 400, 'حالة الواجب غير صالحة.');
      if (patch.status === 'draft' && this.data.submissions.some((s) => s.assignmentId === item.id)) {
        fail('field', 409, 'لا يمكن إعادة الواجب إلى مسودة بعد وجود تسليمات.');
      }
      item.status = patch.status;
      action = patch.status === 'published' ? 'assignment.publish' : 'assignment.update';
    }
    item.updatedAt = this.now();
    this.log(action, actor, `${course.code}: ${item.title}`);
    if (action === 'assignment.publish') {
      this.#notify(this.#enrolledStudentIds(course.id), {
        category: 'assignments', type: 'assignment.publish',
        title: `واجب جديد في ${course.code}: ${item.title}`,
        body: `${course.code} — ${course.titleAr}. آخر موعد للتسليم: ${item.dueAt}.`,
        link: this.#courseLink(course), courseId: course.id, actor,
      });
    }
    this.save();
    return this.#assignmentView(actor, item);
  }

  // ---------- submissions & grading ----------
  submitAssignment(actor, assignmentId, input = {}) {
    const item = this.data.assignments.find((a) => a.id === assignmentId);
    if (!item) fail('not_found', 404, 'الواجب غير موجود.');
    const course = this.#requireCourse(item.courseId);
    if (!this.isEnrolled(actor, course)) fail('forbidden', 403, 'التسليم للطلاب المسجلين في هذا المقرر فقط.');
    this.#requireWritable(course);
    if (item.status !== 'published') fail('forbidden', 403, 'هذا الواجب غير منشور بعد.');
    const text = cleanText(input.text ?? '', {max: 20000, label: 'نص التسليم'});
    const late = this.clock() > new Date(item.dueAt).getTime();
    let submission = this.data.submissions.find((s) => s.assignmentId === item.id && s.studentId === actor.id);
    if (submission && submission.score !== null) fail('graded', 409, 'تم تصحيح تسليمك، فلا يمكن تعديله. تواصل مع الدكتور إن لزم.');
    if (!text && !submission?.fileId) {
      fail('field', 400, 'اكتب إجابة نصية أو أرفق ملفاً؛ لا يمكن تسليم واجب فارغ.');
    }
    if (submission) {
      submission.text = text;
      submission.updatedAt = this.now();
      submission.late = late;
      this.log('submission.update', actor, `${course.code}: ${item.title}${late ? ' (متأخر)' : ''}`);
    } else {
      submission = {
        id: randomUUID(), assignmentId: item.id, courseId: course.id, studentId: actor.id,
        text, fileId: null, submittedAt: this.now(), updatedAt: this.now(), late,
        score: null, feedback: '', gradedBy: null, gradedAt: null,
      };
      this.data.submissions.push(submission);
      this.log('submission.create', actor, `${course.code}: ${item.title}${late ? ' (متأخر)' : ''}`);
    }
    this.save();
    return this.#submissionView(submission, {withStudent: false});
  }
  listSubmissions(actor, assignmentId) {
    const item = this.data.assignments.find((a) => a.id === assignmentId);
    if (!item) fail('not_found', 404, 'الواجب غير موجود.');
    const course = this.#requireCourse(item.courseId);
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)
      && !this.isAssistant(actor, course)) {
      fail('forbidden', 403, 'تسليمات الطلاب للدكتور المسند إليه المقرر ومساعده وللأدمن (اطّلاع) فقط.');
    }
    const allowedStudents = actor.role === 'assistant'
      ? this.#assistantStudentIds(actor, course) : null;
    return {
      assignment: this.#assignmentView(actor, item),
      submissions: this.data.submissions
        .filter((s) => s.assignmentId === item.id
          && (!allowedStudents || allowedStudents.has(s.studentId)))
        .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
        .map((s) => this.#submissionView(s, {withStudent: true})),
    };
  }
  gradeSubmission(actor, submissionId, input = {}) {
    const submission = this.data.submissions.find((s) => s.id === submissionId);
    if (!submission) fail('not_found', 404, 'التسليم غير موجود.');
    const course = this.#requireCourse(submission.courseId);
    this.#requireTeacherOrAssistant(actor, course, 'grading.assignments');
    if (actor.role === 'assistant'
      && !this.#assistantStudentIds(actor, course).has(submission.studentId)) {
      fail('not_found', 404, 'التسليم غير موجود.');
    }
    this.#requireWritable(course);
    const item = this.data.assignments.find((a) => a.id === submission.assignmentId);
    submission.score = cleanNumber(input.score, {min: 0, max: item.maxScore, label: 'العلامة'});
    submission.feedback = cleanText(input.feedback ?? '', {max: 2000, label: 'التغذية الراجعة'});
    submission.gradedBy = actor.username;
    submission.gradedAt = this.now();
    this.log('submission.grade', actor,
      `${course.code}: ${item.title} ← ${this.users?.byId(submission.studentId)?.username || submission.studentId}`);
    this.#notify([submission.studentId], {
      category: 'grades', type: 'submission.graded',
      title: `تم تصحيح واجبك «${item.title}»`,
      body: `مقرر ${course.code} — ${course.titleAr}. افتح المقرر لعرض علامتك والتغذية الراجعة.`,
      link: this.#courseLink(course), courseId: course.id, actor,
    });
    this.save();
    return this.#submissionView(submission, {withStudent: true});
  }

  // ---------- manual grade items ----------
  createGradeItem(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const item = {
      id: randomUUID(), courseId: course.id,
      title: cleanText(input.title, {min: 2, max: 160, label: 'عنوان بند العلامات'}),
      maxScore: cleanNumber(input.maxScore ?? 100, {min: 0.5, max: 1000, label: 'العلامة القصوى'}),
      createdBy: actor.username, createdAt: this.now(),
    };
    this.data.gradeItems.push(item);
    this.log('gradeitem.create', actor, `${course.code}: ${item.title}`);
    this.save();
    return item;
  }
  setGradeScore(actor, gradeItemId, input = {}) {
    const item = this.data.gradeItems.find((g) => g.id === gradeItemId);
    if (!item) fail('not_found', 404, 'بند العلامات غير موجود.');
    const course = this.#requireCourse(item.courseId);
    this.#requireTeacherOrAssistant(actor, course, 'grading.scores');
    this.#requireWritable(course);
    const student = this.users?.byId(input.studentId || '');
    if (actor.role === 'assistant' && student
      && !this.#assistantStudentIds(actor, course).has(student.id)) {
      fail('not_found', 404, 'هذا الطالب غير مسجل في شُعبك المسندة.');
    }
    if (!student || !this.enrollmentOf(student.id, course.id)) {
      fail('not_found', 404, 'هذا الطالب غير مسجل في المقرر.');
    }
    let record = this.data.gradeScores.find((s) => s.gradeItemId === item.id && s.studentId === student.id);
    const isNewScore = !record;
    if (input.score === null || input.score === '') {
      if (record) this.data.gradeScores = this.data.gradeScores.filter((s) => s !== record);
      record = null;
    } else {
      const score = cleanNumber(input.score, {min: 0, max: item.maxScore, label: 'العلامة'});
      if (!record) {
        record = {id: randomUUID(), gradeItemId: item.id, courseId: course.id, studentId: student.id};
        this.data.gradeScores.push(record);
      }
      record.score = score;
      record.updatedBy = actor.username;
      record.updatedAt = this.now();
    }
    this.log('grade.score', actor, `${course.code}: ${item.title} ← ${student.username}`);
    if (record && isNewScore) {
      this.#notify([student.id], {
        category: 'grades', type: 'grade.score',
        title: `سُجّلت علامة «${item.title}» في ${course.code}`,
        body: `مقرر ${course.code} — ${course.titleAr}. افتح المقرر لعرض علاماتك.`,
        link: this.#courseLink(course), courseId: course.id, actor,
      });
    }
    this.save();
    return {gradeItemId: item.id, studentId: student.id, score: record ? record.score : null};
  }

  // ---------- views ----------
  #announcementView(item) {
    return {...item, authorName: this.#userName(item.authorId)};
  }
  #resourceView(item) {
    return {...item, authorName: this.#userName(item.authorId)};
  }
  #submissionView(submission, {withStudent}) {
    const student = this.users?.byId(submission.studentId);
    const attachment = submission.fileId ? this.#fileById(submission.fileId) : null;
    return {
      id: submission.id, assignmentId: submission.assignmentId, courseId: submission.courseId,
      text: submission.text, file: attachment ? this.#fileView(attachment) : null,
      submittedAt: submission.submittedAt, updatedAt: submission.updatedAt,
      late: submission.late, score: submission.score, feedback: submission.feedback,
      gradedBy: submission.gradedBy, gradedAt: submission.gradedAt,
      ...(withStudent ? {student: {id: submission.studentId, name: student?.name || 'حساب محذوف', username: student?.username || null}} : {}),
    };
  }
  #assignmentView(user, item) {
    const submissions = this.data.submissions.filter((s) => s.assignmentId === item.id);
    const mine = user.role === 'student'
      ? submissions.find((s) => s.studentId === user.id) : null;
    return {
      id: item.id, courseId: item.courseId, title: item.title, instructions: item.instructions,
      dueAt: item.dueAt, maxScore: item.maxScore, status: item.status,
      createdAt: item.createdAt, updatedAt: item.updatedAt,
      ...(user.role === 'student'
        ? {mySubmission: mine ? this.#submissionView(mine, {withStudent: false}) : null}
        : {
          submissionCount: submissions.length,
          gradedCount: submissions.filter((s) => s.score !== null).length,
          pendingCount: submissions.filter((s) => s.score === null).length,
        }),
    };
  }
  #gradebookItems(course) {
    const assignments = this.data.assignments
      .filter((a) => a.courseId === course.id && a.status === 'published')
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
      .map((a) => ({key: `assignment:${a.id}`, type: 'assignment', id: a.id, title: a.title, maxScore: a.maxScore}));
    const manual = this.data.gradeItems
      .filter((g) => g.courseId === course.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((g) => ({key: `item:${g.id}`, type: 'item', id: g.id, title: g.title, maxScore: g.maxScore}));
    const quizzes = this.data.quizzes
      .filter((q) => q.courseId === course.id && q.status === 'published' && !q.archived)
      .sort((a, b) => a.openAt.localeCompare(b.openAt))
      .map((q) => ({
        key: `quiz:${q.id}`, type: 'quiz', id: q.id, title: q.title,
        maxScore: this.#quizTotalPoints(q),
      }));
    return [...assignments, ...quizzes, ...manual];
  }
  #gradebookRow(course, items, enrollment, {withUsername, viewer = null}) {
    const scores = {};
    let earned = 0;
    let gradedMax = 0;
    for (const item of items) {
      let score = null;
      if (item.type === 'assignment') {
        score = this.data.submissions.find((s) => s.assignmentId === item.id && s.studentId === enrollment.studentId)?.score ?? null;
      } else if (item.type === 'quiz') {
        const quiz = this.#quizById(item.id);
        // Withhold from students until the results policy allows; pending
        // essay grading also yields no total yet. Best attempt counts.
        if (quiz && !(viewer?.role === 'student' && !this.#resultsVisible(quiz))) {
          const done = this.#quizAttempts(item.id)
            .filter((a) => a.studentId === enrollment.studentId && a.status === 'submitted'
              && a.totalScore !== null);
          score = done.length ? Math.max(...done.map((a) => a.totalScore)) : null;
        }
      } else {
        score = this.data.gradeScores.find((s) => s.gradeItemId === item.id && s.studentId === enrollment.studentId)?.score ?? null;
      }
      scores[item.key] = score;
      if (score !== null) { earned += score; gradedMax += item.maxScore; }
    }
    const student = this.users?.byId(enrollment.studentId);
    return {
      student: {
        id: enrollment.studentId, name: student?.name || 'حساب محذوف',
        ...(withUsername ? {username: student?.username || null} : {}),
      },
      enrollmentId: enrollment.id, status: enrollment.status,
      sectionId: enrollment.sectionId || null,
      sectionName: this.sectionById(enrollment.sectionId)?.name || '', scores,
      earned: round2(earned), gradedMax: round2(gradedMax),
      totalMax: round2(items.reduce((sum, i) => sum + i.maxScore, 0)),
      // Percentage is over graded items only, so ungraded work does not
      // silently count as zero. Documented in README-AR.
      percentage: gradedMax ? round2((earned / gradedMax) * 100) : null,
    };
  }
  gradebook(user, courseId) {
    const course = this.#requireView(user, courseId);
    const items = this.#gradebookItems(course);
    if (user.role === 'student') {
      const enrollment = this.enrollmentOf(user.id, course.id);
      return {items, rows: [this.#gradebookRow(course, items, enrollment, {withUsername: false, viewer: user})], mineOnly: true};
    }
    const allowedStudents = user.role === 'assistant'
      ? this.#assistantStudentIds(user, course) : null;
    const rows = this.data.enrollments
      .filter((e) => e.courseId === course.id
        && (!allowedStudents || allowedStudents.has(e.studentId)))
      .sort((a, b) => this.#userName(a.studentId).localeCompare(this.#userName(b.studentId), 'ar'))
      .map((e) => this.#gradebookRow(course, items, e, {withUsername: true, viewer: user}));
    return {items, rows, mineOnly: false};
  }
  courseDetail(user, courseId) {
    const course = this.#requireView(user, courseId);
    const staff = user.role !== 'student';
    const assignments = this.data.assignments
      .filter((a) => a.courseId === course.id && (staff || a.status === 'published'))
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
      .map((a) => this.#assignmentView(user, a));
    return {
      course: this.courseSummary(user, course),
      readOnly: !this.isTeacher(user, course) && !this.isAssistant(user, course),
      sections: this.listSections(user, course.id).sections,
      timezone: this.timezone,
      announcements: this.data.announcements
        .filter((a) => a.courseId === course.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((a) => this.#announcementView(a)),
      resources: this.data.resources
        .filter((r) => r.courseId === course.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => this.#resourceView(r)),
      files: this.data.files
        .filter((f) => f.courseId === course.id && f.kind === 'lecture')
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
        .map((f) => this.#fileView(f)),
      fileLimits: {...this.fileLimits, courseStorageBytes: this.courseStorageBytes(course.id)},
      assignments,
      quizzes: this.data.quizzes
        .filter((q) => q.courseId === course.id
          && (staff || (q.status === 'published' && !q.archived)))
        .sort((a, b) => a.openAt.localeCompare(b.openAt))
        .map((q) => { if (user.role === 'student') this.#sweepExpired(q, user.id); return this.#quizSummary(user, q); }),
      gradeItems: staff
        ? this.data.gradeItems.filter((g) => g.courseId === course.id)
        : [],
      gradebook: this.gradebook(user, course.id),
      members: staff ? {
        teachers: this.#teacherList(user, course),
        students: this.data.enrollments
          .filter((e) => e.courseId === course.id
            && (user.role !== 'assistant' || this.#assistantStudentIds(user, course).has(e.studentId)))
          .sort((a, b) => this.#userName(a.studentId).localeCompare(this.#userName(b.studentId), 'ar'))
          .map((e) => {
            const student = this.users?.byId(e.studentId);
            const section = this.sectionById(e.sectionId);
            return {
              enrollmentId: e.id, id: e.studentId, name: student?.name || 'حساب محذوف',
              username: student?.username || null, status: e.status, enrolledAt: e.enrolledAt,
              sectionId: e.sectionId || null, sectionName: section?.name || '',
            };
          }),
      } : null,
      attendance: {
        policy: this.attendancePolicy(course),
        sessionsHeld: this.data.attendanceSessions.filter(
          (s) => s.courseId === course.id && s.status === 'held').length,
        sessionsCancelled: this.data.attendanceSessions.filter(
          (s) => s.courseId === course.id && s.status === 'cancelled').length,
        mySummary: user.role === 'student'
          ? this.#attendanceSummary(course, user.id) : null,
        pendingExcuses: user.role === 'student' ? null
          : this.data.excuseRequests.filter(
              (e) => e.courseId === course.id && e.status === 'pending').length,
        openCheckin: user.role === 'student'
          ? this.data.attendanceSessions.some((s) =>
              s.courseId === course.id && s.date === this.#localToday().date
              && this.#checkinState(s).open
              && this.enrollmentOf(user.id, course.id)?.sectionId === s.sectionId)
          : false,
      },
      classmateCount: Math.max(0, this.#activeEnrollments(course.id).length - (user.role === 'student' ? 1 : 0)),
    };
  }
  dashboard(user) {
    this.generateReminders();
    const courses = this.visibleCourses(user)
      .filter((c) => c.status === 'active' || user.role === 'admin')
      .sort((a, b) => a.code.localeCompare(b.code));
    const courseIds = new Set(courses.map((c) => c.id));
    const courseLabel = (id) => {
      const c = this.courseById(id);
      return c ? {courseId: c.id, courseCode: c.code, courseTitle: c.titleAr} : {};
    };
    const recentAnnouncements = this.data.announcements
      .filter((a) => courseIds.has(a.courseId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8)
      .map((a) => ({...this.#announcementView(a), ...courseLabel(a.courseId)}));
    const result = {
      unread: this.unreadCounts(user.id),
      courses: courses.map((c) => this.courseSummary(user, c)),
      recentAnnouncements,
      terms: this.terms(user),
    };
    if (user.role === 'student') {
      result.upcoming = this.data.assignments
        .filter((a) => courseIds.has(a.courseId) && a.status === 'published')
        .map((a) => {
          const mine = this.data.submissions.find((s) => s.assignmentId === a.id && s.studentId === user.id);
          return {
            id: a.id, title: a.title, dueAt: a.dueAt, maxScore: a.maxScore,
            submitted: Boolean(mine), late: mine?.late || false,
            score: mine?.score ?? null, ...courseLabel(a.courseId),
          };
        })
        .filter((a) => !a.submitted || new Date(a.dueAt).getTime() >= this.clock())
        .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
        .slice(0, 10);
      result.upcomingQuizzes = this.data.quizzes
        .filter((q) => courseIds.has(q.courseId) && q.status === 'published' && !q.archived)
        .map((q) => ({...this.#quizSummary(user, q), ...courseLabel(q.courseId)}))
        .filter((q) => q.state === 'open' || q.state === 'upcoming' || q.inProgressAttemptId)
        .sort((a, b) => a.openAt.localeCompare(b.openAt))
        .slice(0, 10);
      result.gradesSummary = courses.map((c) => {
        const book = this.gradebook(user, c.id);
        return {courseId: c.id, code: c.code, titleAr: c.titleAr, percentage: book.rows[0]?.percentage ?? null};
      });
    }
    if (user.role === 'teacher' || user.role === 'assistant') {
      const pending = this.data.submissions
        .filter((s) => courseIds.has(s.courseId) && s.score === null
          && (user.role !== 'assistant'
            || this.#assistantStudentIds(user, this.courseById(s.courseId)).has(s.studentId)))
        .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
      result.pendingSubmissions = {
        count: pending.length,
        recent: pending.slice(0, 8).map((s) => {
          const item = this.data.assignments.find((a) => a.id === s.assignmentId);
          return {
            id: s.id, assignmentId: s.assignmentId, assignmentTitle: item?.title || '',
            studentName: this.#userName(s.studentId), submittedAt: s.submittedAt, late: s.late,
            ...courseLabel(s.courseId),
          };
        }),
      };
    }
    if (user.role === 'teacher' || user.role === 'assistant') {
      const pendingEssays = this.data.quizAttempts
        .filter((a) => courseIds.has(a.courseId) && a.status === 'submitted' && a.totalScore === null
          && (user.role !== 'assistant'
            || this.#assistantStudentIds(user, this.courseById(a.courseId)).has(a.studentId)));
      result.pendingEssayGrading = {
        count: pendingEssays.length,
        recent: pendingEssays.slice(0, 8).map((a) => ({
          attemptId: a.id, quizId: a.quizId,
          quizTitle: this.#quizById(a.quizId)?.title || '',
          studentName: this.#userName(a.studentId), submittedAt: a.submittedAt,
          ...courseLabel(a.courseId),
        })),
      };
    }
    if (['student', 'teacher', 'assistant'].includes(user.role)) {
      const tt = this.timetable(user);
      result.timezone = this.timezone;
      const {date: today} = this.#localToday();
      result.today = today;
      // Phase 11: annotate today's lectures with attendance state so the
      // dashboard can offer «أخذ الحضور» (teacher/TA) or check-in (student).
      result.todayLectures = tt.todayLectures.map((entry) => {
        const session = this.data.attendanceSessions.find((s) =>
          s.sectionId === entry.sectionId && s.date === today
          && s.meetingId === entry.meetingId);
        return {
          ...entry,
          attendance: {
            date: today,
            sessionId: session?.id || null,
            sessionStatus: session?.status || null,
            checkinOpen: session ? this.#checkinState(session).open : false,
            myStatus: user.role === 'student' && session
              ? (this.data.attendanceRecords.find((r) =>
                  r.sessionId === session.id && r.studentId === user.id)?.status || null)
              : null,
          },
        };
      });
      result.nextLecture = tt.nextLecture;
      if (user.role === 'student') {
        result.openCheckins = this.data.attendanceSessions
          .filter((s) => s.date === today && this.#checkinState(s).open
            && this.enrollmentOf(user.id, s.courseId)?.sectionId === s.sectionId
            && this.enrollmentOf(user.id, s.courseId)?.status === 'active')
          .map((s) => this.#sessionView(user, s));
      }
      if (user.role === 'teacher' || user.role === 'assistant') {
        result.pendingExcuses = this.data.excuseRequests.filter((e) => {
          if (e.status !== 'pending') return false;
          const course = this.courseById(e.courseId);
          if (!course) return false;
          if (user.role === 'teacher') return this.isTeacher(user, course);
          const session = this.#sessionById(e.sessionId);
          return session && (this.sectionById(session.sectionId)?.taIds || [])
            .includes(user.id);
        }).length;
      }
    }
    if (user.role === 'admin') {
      result.stats = this.stats();
      result.recentAudit = this.data.audit.slice(-10).reverse();
    }
    return result;
  }

  // ---------- timetable (phase 5) ----------
  #timetableScope(user) {
    if (user.role === 'admin' || can(user, 'courses.view_all')) return this.data.sections;
    if (user.role === 'department_head') {
      return this.data.sections.filter((x) => {
        const course = this.courseById(x.courseId);
        return course && this.isDeptHeadOf(user, course);
      });
    }
    if (user.role === 'teacher') {
      return this.data.sections.filter((x) => x.teacherIds.includes(user.id));
    }
    if (user.role === 'assistant') {
      return this.data.sections.filter((x) => (x.taIds || []).includes(user.id));
    }
    const mine = new Set(this.data.enrollments
      .filter((e) => e.studentId === user.id && e.status === 'active')
      .map((e) => e.sectionId));
    return this.data.sections.filter((x) => mine.has(x.id));
  }
  #timetableEntries(user, {day = '', courseId = '', teacherId = '', room = '', q = ''} = {}) {
    const needle = String(q).trim().toLowerCase();
    const entries = [];
    for (const section of this.#timetableScope(user)) {
      const course = this.courseById(section.courseId);
      if (!course) continue;
      if (courseId && course.id !== courseId) continue;
      if (teacherId && !section.teacherIds.includes(teacherId)) continue;
      if (needle && !course.code.toLowerCase().includes(needle)
        && !course.titleAr.toLowerCase().includes(needle)
        && !section.name.toLowerCase().includes(needle)) continue;
      for (const meeting of section.meetings) {
        if (day !== '' && meeting.day !== Number(day)) continue;
        const effectiveRoom = this.#meetingRoom(section, meeting);
        if (room && effectiveRoom.toLowerCase() !== String(room).trim().toLowerCase()) continue;
        entries.push({
          sectionId: section.id, sectionName: section.name, sectionStatus: section.status,
          courseId: course.id, courseCode: course.code, courseTitle: course.titleAr,
          courseStatus: course.status, term: course.term,
          meetingId: meeting.id, day: meeting.day, dayName: DAY_NAMES_AR[meeting.day],
          start: meeting.start, end: meeting.end, type: meeting.type,
          typeLabel: MEETING_TYPE_LABEL[meeting.type],
          room: effectiveRoom, onlineUrl: meeting.onlineUrl || '',
          teachers: section.teacherIds.map((id) => this.#userName(id)),
          teacherIds: user.role === 'student' ? [] : [...section.teacherIds],
          enrolledCount: this.#sectionActiveCount(section.id),
          capacity: section.capacity,
        });
      }
    }
    return entries.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start)
      || a.courseCode.localeCompare(b.courseCode));
  }
  timetable(user, filters = {}) {
    const entries = this.#timetableEntries(user, filters);
    const all = this.#timetableEntries(user);
    const local = localParts(this.clock(), this.timezone);
    const todayLectures = all.filter((e) => e.day === local.day)
      .map((e) => ({
        ...e,
        state: local.minutes >= toMinutes(e.end) ? 'done'
          : local.minutes >= toMinutes(e.start) ? 'ongoing' : 'upcoming',
      }));
    let nextLecture = null;
    for (let offset = 0; offset <= 7 && !nextLecture; offset++) {
      const day = (local.day + offset) % 7;
      const candidates = all.filter((e) => e.day === day
        && (offset > 0 || toMinutes(e.end) > local.minutes))
        .sort((a, b) => a.start.localeCompare(b.start));
      if (candidates.length) {
        const entry = candidates[0];
        nextLecture = {
          ...entry, dayOffset: offset,
          ongoing: offset === 0 && local.minutes >= toMinutes(entry.start),
          startsInMinutes: offset * 1440 + toMinutes(entry.start) - local.minutes,
        };
      }
    }
    const days = DAY_NAMES_AR.map((name, day) => ({
      day, name, isToday: day === local.day,
      entries: entries.filter((e) => e.day === day),
    }));
    return {
      timezone: this.timezone, todayDay: local.day,
      days, meetings: entries, todayLectures, nextLecture,
      rooms: ['admin', 'registrar', 'department_head'].includes(user.role)
        ? [...new Set(all.map((e) => e.room).filter(Boolean))].sort() : [],
      teachers: ['admin', 'registrar', 'department_head'].includes(user.role)
        ? [...new Map(all.flatMap((e) => e.teacherIds.map((id) => [id, this.#userName(id)])))]
            .map(([id, name]) => ({id, name})).sort((a, b) => a.name.localeCompare(b.name, 'ar'))
        : [],
      courses: ['admin', 'registrar', 'department_head'].includes(user.role)
        ? [...new Map(all.map((e) => [e.courseId,
            {id: e.courseId, code: e.courseCode, titleAr: e.courseTitle}])).values()]
            .sort((a, b) => a.code.localeCompare(b.code))
        : [],
    };
  }
  timetableIcs(user) {
    const entries = this.#timetableEntries(user);
    const local = localParts(this.clock(), this.timezone);
    const stamp = new Date(this.clock()).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    // No term end date is stored yet, so recurrence runs 16 weeks from export.
    const until = new Date(this.clock() + 16 * 7 * 24 * 3600 * 1000)
      .toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Masar Campus//Timetable//AR',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-TIMEZONE:${this.timezone}`,
      `X-WR-CALNAME:${icsEscape(user.role === 'admin' ? 'جدول مسار الجامعي' : `جدولي — ${user.name}`)}`,
    ];
    for (const entry of entries) {
      const offset = (entry.day - local.day + 7) % 7;
      const first = new Date(Date.UTC(local.year, local.month - 1, local.date + offset));
      const ymd = `${first.getUTCFullYear()}${String(first.getUTCMonth() + 1).padStart(2, '0')}${String(first.getUTCDate()).padStart(2, '0')}`;
      const start = entry.start.replace(':', '') + '00';
      const end = entry.end.replace(':', '') + '00';
      lines.push(
        'BEGIN:VEVENT',
        `UID:masar-${entry.sectionId}-${entry.meetingId}@masar-campus`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=${this.timezone}:${ymd}T${start}`,
        `DTEND;TZID=${this.timezone}:${ymd}T${end}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${DAY_CODES[entry.day]};UNTIL=${until}`,
        `SUMMARY:${icsEscape(`${entry.courseCode} ${entry.courseTitle} — ${entry.sectionName}`)}`,
        `LOCATION:${icsEscape(entry.onlineUrl || entry.room || '')}`,
        `DESCRIPTION:${icsEscape(`${entry.typeLabel} · ${entry.sectionName}${entry.teachers.length ? ` · ${entry.teachers.join('، ')}` : ''}`)}`,
        ...(entry.onlineUrl ? [`URL:${entry.onlineUrl}`] : []),
        'END:VEVENT',
      );
    }
    lines.push('END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  // ---------- attendance (phase 11) ----------
  // Sessions materialize lazily per dated meeting occurrence (no term
  // pre-generation). Roster = enrollments in the section whose enrollment
  // date is on/before the session date and who had not dropped before it
  // (droppedAt is recorded from phase 11; older drops without a date are
  // excluded unless they already have a record in the session, and anyone
  // with a record always stays on that session's roster — this covers
  // transfers, whose section history is not stored).
  #localToday() {
    const p = localParts(this.clock(), this.timezone);
    const date = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.date).padStart(2, '0')}`;
    return {date, minutes: p.minutes, day: p.day};
  }
  #localDateOf(iso) {
    if (!iso) return null;
    const p = localParts(new Date(iso).getTime(), this.timezone);
    return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.date).padStart(2, '0')}`;
  }
  #absenceThresholdGlobal() {
    const raw = this.data.settings?.absenceThreshold
      ?? process.env.MASAR_ABSENCE_THRESHOLD ?? 25;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 && value <= 100 ? round2(value) : 25;
  }
  #absenceThreshold(course) {
    const global = this.#absenceThresholdGlobal();
    const override = course?.absenceThresholdOverride;
    return override === null || override === undefined
      ? global : Math.min(global, override);
  }
  attendancePolicy(course = null) {
    return {
      globalThreshold: this.#absenceThresholdGlobal(),
      courseOverride: course?.absenceThresholdOverride ?? null,
      effectiveThreshold: this.#absenceThreshold(course),
      lateMinutes: ATTENDANCE_LATE_MINUTES,
      editDays: ATTENDANCE_EDIT_DAYS,
      minSessionsForBar: ATTENDANCE_MIN_SESSIONS_FOR_BAR,
      definition: 'نسبة الحضور = (حاضر + متأخر) ÷ الجلسات المنعقدة مستبعداً الملغاة والغياب بعذر. غير المرصود يدخل المقام ولا يُحسب حاضراً ويظهر عدده صراحة. نسبة الغياب = غائب ÷ المقام نفسه.',
    };
  }
  setAbsenceThreshold(actor, input = {}) {
    if (!can(actor, 'attendance.policy')) {
      fail('forbidden', 403, 'سياسة الحضور العامة للأدمن فقط.');
    }
    const value = cleanNumber(input.absenceThreshold, {min: 1, max: 100, label: 'حد الغياب'});
    this.data.settings = {...(this.data.settings || {}), absenceThreshold: value};
    this.log('attendance.policy', actor, `absenceThreshold=${value}`);
    this.save();
    return this.attendancePolicy();
  }
  setCourseAbsenceThreshold(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)) {
      fail('forbidden', 403, 'حد غياب المقرر للدكتور المسند إليه المقرر أو الأدمن فقط.');
    }
    if (input.absenceThreshold === null || input.absenceThreshold === '') {
      course.absenceThresholdOverride = null;
    } else {
      const value = cleanNumber(input.absenceThreshold, {min: 1, max: 100, label: 'حد غياب المقرر'});
      if (value > this.#absenceThresholdGlobal()) {
        fail('field', 400,
          `حد غياب المقرر يمكن تشديده فقط: يجب ألا يتجاوز الحد العام (${this.#absenceThresholdGlobal()}٪). ارفع الحد العام من سياسة الحضور أولاً إن لزم.`);
      }
      course.absenceThresholdOverride = value;
    }
    course.updatedAt = this.now();
    this.log('attendance.course_policy', actor,
      `${course.code}: absenceThresholdOverride=${course.absenceThresholdOverride ?? 'global'}`);
    this.save();
    return {courseId: course.id, policy: this.attendancePolicy(course)};
  }
  #sessionById(id) {
    return this.data.attendanceSessions.find((s) => s.id === id) || null;
  }
  #requireSession(id) {
    const session = this.#sessionById(id);
    if (!session) fail('not_found', 404, 'جلسة الحضور غير موجودة.');
    return session;
  }
  // 'take' = teacher of the section / TA assigned to it; 'view' = scoped
  // oversight (admin, registrar, dept head, course teacher, TA of course).
  #attendanceAccess(user, course, section = null) {
    if (section && can(user, 'attendance.take')) {
      if (user.role === 'teacher' && section.teacherIds.includes(user.id)) return 'take';
      if (user.role === 'assistant' && (section.taIds || []).includes(user.id)) return 'take';
    }
    if (!can(user, 'attendance.view_course')) return null;
    if (user.role === 'admin' || user.role === 'registrar') return 'view';
    if (this.isDeptHeadOf(user, course)) return 'view';
    if (this.isTeacher(user, course)) return 'view';
    if (this.isAssistant(user, course)
      && (!section || (section.taIds || []).includes(user.id))) return 'view';
    return null;
  }
  #requireAttendanceView(user, course, section = null) {
    const access = this.#attendanceAccess(user, course, section);
    if (!access) {
      if (['department_head', 'assistant'].includes(user.role)) {
        fail('not_found', 404, 'المقرر غير موجود.');
      }
      fail('forbidden', 403, 'ليس لديك صلاحية عرض حضور هذا المقرر.');
    }
    return access;
  }
  #requireAttendanceTake(actor, course, section) {
    if (this.#attendanceAccess(actor, course, section) !== 'take') {
      fail('forbidden', 403,
        'أخذ الحضور لدكتور الشعبة أو مساعد المدرّس المسند إليها فقط. الإدارة وشؤون الطلبة للاطّلاع والتقارير وفتح القفل.');
    }
    this.#requireWritable(course);
    if (section.status !== 'active') {
      fail('archived', 409, 'هذه الشعبة مؤرشفة، فلا يمكن أخذ حضورها.');
    }
  }
  #isOnRoster(session, studentId) {
    if (this.data.attendanceRecords.some(
      (r) => r.sessionId === session.id && r.studentId === studentId)) return true;
    const enrollment = this.enrollmentOf(studentId, session.courseId);
    if (!enrollment || enrollment.sectionId !== session.sectionId) return false;
    if (this.#localDateOf(enrollment.enrolledAt) > session.date) return false;
    if (enrollment.status === 'active') return true;
    const dropped = this.#localDateOf(enrollment.droppedAt);
    return Boolean(dropped && dropped > session.date);
  }
  #rosterForSession(session) {
    const ids = new Set();
    for (const e of this.data.enrollments) {
      if (e.courseId === session.courseId && e.sectionId === session.sectionId
        && this.#isOnRoster(session, e.studentId)) ids.add(e.studentId);
    }
    for (const r of this.data.attendanceRecords) {
      if (r.sessionId === session.id) ids.add(r.studentId);
    }
    return [...ids].map((studentId) => {
      const student = this.users?.byId(studentId);
      const enrollment = this.enrollmentOf(studentId, session.courseId);
      return {
        studentId, name: student?.name || 'حساب محذوف',
        username: student?.username || null,
        enrollmentStatus: enrollment?.status || 'dropped',
      };
    }).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }
  #recordsOf(sessionId) {
    return new Map(this.data.attendanceRecords
      .filter((r) => r.sessionId === sessionId).map((r) => [r.studentId, r]));
  }
  #sessionLocked(session) {
    const {date: today} = this.#localToday();
    if (today <= addDays(session.date, ATTENDANCE_EDIT_DAYS)) return false;
    return !(session.unlockedUntil
      && new Date(session.unlockedUntil).getTime() > this.clock());
  }
  #checkinState(session) {
    const c = session.checkin;
    if (!c?.open) return {open: false};
    if (new Date(c.expiresAt).getTime() <= this.clock()) return {open: false, expired: true};
    return {open: true, expiresAt: c.expiresAt, minutes: c.minutes};
  }
  #sessionView(user, session, {withRoster = false} = {}) {
    const course = this.courseById(session.courseId);
    const section = this.sectionById(session.sectionId);
    const records = this.#recordsOf(session.id);
    const roster = this.#rosterForSession(session);
    const counts = {present: 0, absent: 0, late: 0, excused: 0, unmarked: 0};
    for (const row of roster) {
      const record = records.get(row.studentId);
      counts[record ? record.status : 'unmarked'] += 1;
    }
    const mine = user.role === 'student' ? records.get(user.id) : null;
    return {
      id: session.id, courseId: session.courseId, sectionId: session.sectionId,
      meetingId: session.meetingId || null, adhoc: !session.meetingId,
      courseCode: course?.code || '', courseTitle: course?.titleAr || '',
      sectionName: section?.name || '',
      date: session.date, dayName: DAY_NAMES_AR[dateWeekday(session.date)],
      start: session.start, end: session.end, type: session.type,
      typeLabel: MEETING_TYPE_LABEL[session.type] || session.type,
      title: session.title || '', note: session.note || '',
      room: session.room || '', onlineUrl: session.onlineUrl || '',
      status: session.status, cancelReason: session.cancelReason || '',
      counts, rosterCount: roster.length,
      markedCount: roster.length - counts.unmarked,
      complete: roster.length > 0 && counts.unmarked === 0,
      locked: this.#sessionLocked(session),
      unlockedUntil: session.unlockedUntil || null,
      checkin: this.#checkinState(session),
      myStatus: user.role === 'student' ? (mine?.status || null) : undefined,
      ...(withRoster ? {
        roster: roster.map((row) => {
          const record = records.get(row.studentId);
          return {
            ...row, status: record?.status || null,
            statusLabel: record ? ATTENDANCE_STATUS_LABEL[record.status] : 'غير مرصود',
            note: record?.note || '', source: record?.source || null,
            markedByName: record ? this.#userName(record.markedBy) : null,
            markedAt: record?.markedAt || null,
          };
        }),
      } : {}),
      createdAt: session.createdAt, updatedAt: session.updatedAt,
    };
  }
  #newSession(actor, course, section, fields) {
    const session = {
      id: randomUUID(), courseId: course.id, sectionId: section.id,
      status: 'held', cancelReason: '', checkin: null, unlockedUntil: null,
      createdBy: actor.id, createdAt: this.now(), updatedAt: this.now(),
      ...fields,
    };
    this.data.attendanceSessions.push(session);
    return session;
  }
  // Materialize (or fetch) the dated occurrence of a weekly meeting.
  openAttendanceSession(actor, sectionId, input = {}) {
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireAttendanceTake(actor, course, section);
    const date = cleanDate(input.date, 'تاريخ الجلسة');
    const meeting = section.meetings.find((m) => m.id === input.meetingId);
    if (!meeting) fail('not_found', 404, 'اللقاء الأسبوعي غير موجود في هذه الشعبة.');
    if (meeting.day !== dateWeekday(date)) {
      fail('field', 400,
        `هذا اللقاء يوم ${DAY_NAMES_AR[meeting.day]}، والتاريخ المختار يوم ${DAY_NAMES_AR[dateWeekday(date)]}. اختر تاريخاً يوافق يوم اللقاء.`);
    }
    let session = this.data.attendanceSessions.find((s) =>
      s.sectionId === section.id && s.date === date && s.meetingId === meeting.id);
    if (!session) {
      session = this.#newSession(actor, course, section, {
        meetingId: meeting.id, date, start: meeting.start, end: meeting.end,
        type: meeting.type, title: '', note: '',
        room: this.#meetingRoom(section, meeting), onlineUrl: meeting.onlineUrl || '',
      });
      this.log('attendance.session.open', actor,
        `${course.code} · ${section.name} · ${date} ${meeting.start}–${meeting.end}`);
      this.save();
    }
    return {session: this.#sessionView(actor, session, {withRoster: true}),
      policy: this.attendancePolicy(course)};
  }
  createAdhocSession(actor, sectionId, input = {}) {
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    this.#requireAttendanceTake(actor, course, section);
    const date = cleanDate(input.date, 'تاريخ الجلسة');
    const start = cleanTime(input.start, 'وقت البدء');
    const end = cleanTime(input.end, 'وقت الانتهاء');
    if (toMinutes(end) <= toMinutes(start)) {
      fail('field', 400, 'وقت انتهاء الجلسة يجب أن يكون بعد وقت بدئها.');
    }
    const type = input.type || 'lecture';
    if (!MEETING_TYPE_LABEL[type]) {
      fail('field', 400, 'نوع الجلسة يجب أن يكون محاضرة أو مختبراً أو نقاشاً.');
    }
    const session = this.#newSession(actor, course, section, {
      meetingId: null, date, start, end, type,
      title: cleanText(input.title ?? '', {max: 160, label: 'عنوان الجلسة'}),
      note: cleanText(input.note ?? '', {max: 1000, label: 'ملاحظة الجلسة'}),
      room: cleanText(input.room ?? section.room ?? '', {max: 80, label: 'القاعة'}),
      onlineUrl: '',
    });
    this.log('attendance.session.adhoc', actor,
      `${course.code} · ${section.name} · ${date} ${start}–${end}${session.title ? ` · ${session.title}` : ''}`);
    this.save();
    return {session: this.#sessionView(actor, session, {withRoster: true}),
      policy: this.attendancePolicy(course)};
  }
  getAttendanceSession(user, sessionId) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    if (user.role === 'student') {
      if (!this.isEnrolled(user, course) || !this.#isOnRoster(session, user.id)) {
        fail('not_found', 404, 'جلسة الحضور غير موجودة.');
      }
      return {session: this.#sessionView(user, session),
        policy: this.attendancePolicy(course)};
    }
    this.#requireAttendanceView(user, course, section);
    return {session: this.#sessionView(user, session, {withRoster: true}),
      policy: this.attendancePolicy(course)};
  }
  #assertSessionEditable(session) {
    if (session.status === 'cancelled') {
      fail('cancelled', 409, 'هذه المحاضرة ملغاة، فلا يُرصد حضورها. ألغِ الإلغاء أولاً إن انعقدت فعلاً.');
    }
    const {date: today} = this.#localToday();
    if (session.date > today) {
      fail('field', 400, 'لا يمكن رصد حضور جلسة مستقبلية قبل انعقادها.');
    }
    if (this.#sessionLocked(session)) {
      fail('locked', 409,
        `انتهت مهلة تعديل الحضور (${ATTENDANCE_EDIT_DAYS} أيام بعد الجلسة). اطلب من الأدمن أو شؤون الطلبة فتح القفل.`);
    }
  }
  #attendanceSummary(course, studentId) {
    const {date: today} = this.#localToday();
    const counts = {present: 0, absent: 0, late: 0, excused: 0, unmarked: 0};
    let held = 0;
    for (const session of this.data.attendanceSessions) {
      if (session.courseId !== course.id || session.status !== 'held'
        || session.date > today) continue;
      if (!this.#isOnRoster(session, studentId)) continue;
      held += 1;
      const record = this.data.attendanceRecords.find(
        (r) => r.sessionId === session.id && r.studentId === studentId);
      counts[record ? record.status : 'unmarked'] += 1;
    }
    const denominator = held - counts.excused;
    const threshold = this.#absenceThreshold(course);
    const attendancePercent = denominator > 0
      ? round2(((counts.present + counts.late) / denominator) * 100) : null;
    const absencePercent = denominator > 0
      ? round2((counts.absent / denominator) * 100) : null;
    const over = denominator >= ATTENDANCE_MIN_SESSIONS_FOR_BAR
      && absencePercent !== null && absencePercent > threshold;
    const approaching = !over && absencePercent !== null
      && absencePercent >= threshold - 5;
    return {
      sessionsHeld: held, ...counts, denominator,
      attendancePercent, absencePercent, threshold,
      state: over ? 'over' : approaching ? 'approaching' : 'ok',
      barred: over,
    };
  }
  #notifyAbsenceCrossing(actor, course, session, studentId, before) {
    const after = this.#attendanceSummary(course, studentId);
    if (after.state === 'over' && before.state !== 'over') {
      this.#notify([studentId], {
        category: 'attendance', type: 'attendance.threshold',
        title: `⚠️ تجاوزت حد الغياب في ${course.code}`,
        body: `نسبة غيابك في ${course.code} — ${course.titleAr} أصبحت ${after.absencePercent}٪ متجاوزة حد ${after.threshold}٪. راجع دكتور المقرر أو شؤون الطلبة. علم الحرمان تنبيهي حالياً ولا يمنع العلامات أو الاختبارات تلقائياً.`,
        link: `#/course/${course.id}/attendance`, courseId: course.id, actor,
        dedupeKey: `attendance-threshold:${course.id}:${session.id}:${studentId}`,
      });
    }
    return after;
  }
  markAttendance(actor, sessionId, input = {}) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    this.#requireAttendanceTake(actor, course, section);
    this.#assertSessionEditable(session);
    const rows = Array.isArray(input.records) ? input.records : null;
    if (!rows || !rows.length || rows.length > 2000) {
      fail('field', 400, 'أرسل قائمة رصد من 1 إلى 2000 طالب.');
    }
    const rosterIds = new Set(this.#rosterForSession(session).map((r) => r.studentId));
    const seen = new Set();
    for (const row of rows) {
      if (!row || !rosterIds.has(row.studentId) || seen.has(row.studentId)) {
        fail('field', 400, 'قائمة الرصد تحتوي طالباً خارج قائمة الشعبة أو مكرراً.');
      }
      seen.add(row.studentId);
      if (![...Object.keys(ATTENDANCE_STATUS_LABEL), 'unmarked'].includes(row.status)) {
        fail('field', 400, 'حالة حضور غير صالحة: حاضر أو غائب أو متأخر أو غياب بعذر أو غير مرصود.');
      }
      cleanText(row.note ?? '', {max: 300, label: 'ملاحظة الحضور'});
    }
    const before = new Map(rows.map((r) => [r.studentId,
      this.#attendanceSummary(course, r.studentId)]));
    const transitions = {};
    const newlyAbsent = [];
    for (const row of rows) {
      const existing = this.data.attendanceRecords.find(
        (r) => r.sessionId === session.id && r.studentId === row.studentId);
      const oldStatus = existing?.status || 'unmarked';
      if (oldStatus !== row.status) {
        const key = `${oldStatus}->${row.status}`;
        transitions[key] = (transitions[key] || 0) + 1;
      }
      if (row.status === 'unmarked') {
        if (existing) {
          this.data.attendanceRecords = this.data.attendanceRecords
            .filter((r) => r.id !== existing.id);
        }
        continue;
      }
      if (row.status === 'absent' && oldStatus !== 'absent') newlyAbsent.push(row.studentId);
      const note = cleanText(row.note ?? '', {max: 300, label: 'ملاحظة الحضور'});
      if (existing) {
        existing.status = row.status;
        existing.note = note;
        existing.source = 'manual';
        existing.markedBy = actor.id;
        existing.updatedAt = this.now();
      } else {
        this.data.attendanceRecords.push({
          id: randomUUID(), sessionId: session.id, courseId: course.id,
          sectionId: section.id, studentId: row.studentId, status: row.status,
          note, source: 'manual', markedBy: actor.id,
          markedAt: this.now(), updatedAt: this.now(),
        });
      }
    }
    session.updatedAt = this.now();
    const {date: today} = this.#localToday();
    if (session.date === today && newlyAbsent.length) {
      this.#notify(newlyAbsent, {
        category: 'attendance', type: 'attendance.absent',
        title: `سُجّلت غائباً عن محاضرة ${course.code} اليوم`,
        body: `${course.code} — ${course.titleAr} · ${section.name} · ${session.start}–${session.end}. إن كان لديك عذر، قدّم طلب عذر من صفحة حضور المقرر خلال ${ATTENDANCE_EDIT_DAYS} أيام.`,
        link: `#/course/${course.id}/attendance`, courseId: course.id, actor,
        dedupeKey: `attendance-absent:${session.id}`,
      });
    }
    for (const row of rows) {
      this.#notifyAbsenceCrossing(actor, course, session, row.studentId,
        before.get(row.studentId));
    }
    const changed = Object.values(transitions).reduce((a, b) => a + b, 0);
    this.log('attendance.mark', actor,
      `${course.code} · ${section.name} · ${session.date}: ${rows.length} رصد، ${changed} تغيير (${Object.entries(transitions).map(([k, v]) => `${k}:${v}`).join('، ') || 'دون تغيير'})`);
    this.save();
    return {session: this.#sessionView(actor, session, {withRoster: true}),
      policy: this.attendancePolicy(course)};
  }
  cancelAttendanceSession(actor, sessionId, input = {}) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    const staffOverride = can(actor, 'attendance.unlock');
    if (!staffOverride) {
      this.#requireAttendanceTake(actor, course, section);
      if (this.#sessionLocked(session)) {
        fail('locked', 409, 'انتهت مهلة التعديل. إلغاء جلسة قديمة للأدمن أو شؤون الطلبة فقط.');
      }
    }
    if (session.status !== 'cancelled') {
      session.status = 'cancelled';
      session.cancelReason = cleanText(input.reason ?? '', {max: 300, label: 'سبب الإلغاء'});
      if (session.checkin) session.checkin = null;
      session.updatedAt = this.now();
      this.log('attendance.session.cancel', actor,
        `${course.code} · ${section.name} · ${session.date}${session.cancelReason ? ` · ${session.cancelReason}` : ''}`);
      this.save();
    }
    return {session: this.#sessionView(actor, session, {withRoster: actor.role !== 'student'})};
  }
  uncancelAttendanceSession(actor, sessionId) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    if (!can(actor, 'attendance.unlock')) {
      this.#requireAttendanceTake(actor, course, section);
      if (this.#sessionLocked(session)) {
        fail('locked', 409, 'انتهت مهلة التعديل. إعادة جلسة قديمة للأدمن أو شؤون الطلبة فقط.');
      }
    }
    if (session.status === 'cancelled') {
      session.status = 'held';
      session.cancelReason = '';
      session.updatedAt = this.now();
      this.log('attendance.session.uncancel', actor,
        `${course.code} · ${section.name} · ${session.date}`);
      this.save();
    }
    return {session: this.#sessionView(actor, session, {withRoster: actor.role !== 'student'})};
  }
  unlockAttendanceSession(actor, sessionId) {
    if (!can(actor, 'attendance.unlock')) {
      fail('forbidden', 403, 'فتح قفل جلسات الحضور للأدمن وشؤون الطلبة فقط.');
    }
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    session.unlockedUntil = new Date(this.clock() + 24 * 3600 * 1000).toISOString();
    session.updatedAt = this.now();
    this.log('attendance.session.unlock', actor,
      `${course.code} · ${section.name} · ${session.date} (24 ساعة)`);
    this.save();
    return {session: this.#sessionView(actor, session, {withRoster: true})};
  }
  // Bulk holiday cancellation: materializes cancelled sessions for every
  // meeting occurrence in the range. Sessions already marked are skipped
  // and reported, never silently erased.
  holidayCancelAttendance(actor, input = {}) {
    if (!can(actor, 'attendance.unlock')) {
      fail('forbidden', 403, 'إلغاء محاضرات العطل للأدمن وشؤون الطلبة فقط.');
    }
    const from = cleanDate(input.from, 'تاريخ بداية العطلة');
    const to = cleanDate(input.to, 'تاريخ نهاية العطلة');
    if (to < from) fail('field', 400, 'تاريخ نهاية العطلة يجب ألا يسبق بدايتها.');
    if (daysBetween(from, to) > 30) {
      fail('field', 400, 'الحد الأقصى لإلغاء العطلة الجماعي 31 يوماً في المرة الواحدة.');
    }
    const reason = cleanText(input.reason ?? 'عطلة رسمية', {min: 1, max: 300, label: 'سبب الإلغاء'});
    const report = {from, to, reason, created: 0, cancelled: 0,
      alreadyCancelled: 0, skippedWithRecords: 0};
    for (const section of this.data.sections) {
      if (section.status !== 'active') continue;
      const course = this.courseById(section.courseId);
      if (!course || course.status !== 'active') continue;
      if (input.departmentId && course.departmentId !== input.departmentId) continue;
      if (input.courseId && course.id !== input.courseId) continue;
      for (let date = from; date <= to; date = addDays(date, 1)) {
        for (const meeting of section.meetings) {
          if (meeting.day !== dateWeekday(date)) continue;
          const existing = this.data.attendanceSessions.find((s) =>
            s.sectionId === section.id && s.date === date && s.meetingId === meeting.id);
          if (!existing) {
            const session = this.#newSession(actor, course, section, {
              meetingId: meeting.id, date, start: meeting.start, end: meeting.end,
              type: meeting.type, title: '', note: '',
              room: this.#meetingRoom(section, meeting),
              onlineUrl: meeting.onlineUrl || '',
            });
            session.status = 'cancelled';
            session.cancelReason = reason;
            report.created += 1;
          } else if (existing.status === 'cancelled') {
            report.alreadyCancelled += 1;
          } else if (this.data.attendanceRecords.some((r) => r.sessionId === existing.id)) {
            report.skippedWithRecords += 1;
          } else {
            existing.status = 'cancelled';
            existing.cancelReason = reason;
            existing.checkin = null;
            existing.updatedAt = this.now();
            report.cancelled += 1;
          }
        }
      }
    }
    this.log('attendance.holiday_cancel', actor,
      `${from}..${to} · ${reason}: أُنشئت ملغاة ${report.created}، أُلغيت ${report.cancelled}، تُخطيت مرصودة ${report.skippedWithRecords}`);
    this.save();
    return report;
  }
  // ----- self check-in with a rotating code (phase 11) -----
  // The code derives from a per-opening secret that never leaves the
  // server; students only ever receive open/closed state. No GPS: it is
  // spoofable and a privacy burden. A shared code can still be relayed by
  // a present student — rotation (60s) + short window + rate limiting
  // bound the risk; the teacher can always override afterwards.
  #checkinCodeFor(session, windowOffset = 0) {
    const window = Math.floor(this.clock() / 60000) + windowOffset;
    const digest = createHash('sha256')
      .update(`${session.checkin.secret}:${window}`).digest();
    return String(digest.readUInt32BE(0) % 1000000).padStart(6, '0');
  }
  openCheckin(actor, sessionId, input = {}) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    this.#requireAttendanceTake(actor, course, section);
    this.#assertSessionEditable(session);
    const {date: today} = this.#localToday();
    if (session.date !== today) {
      fail('field', 400, 'التسجيل الذاتي بالرمز لجلسة اليوم فقط.');
    }
    const minutes = cleanNumber(input.minutes ?? 10,
      {min: 5, max: 30, integer: true, label: 'مدة فتح التسجيل الذاتي (دقائق)'});
    session.checkin = {
      open: true, secret: randomBytes(32).toString('hex'),
      openedAt: this.now(), minutes,
      expiresAt: new Date(this.clock() + minutes * 60000).toISOString(),
    };
    session.updatedAt = this.now();
    this.log('attendance.checkin.open', actor,
      `${course.code} · ${section.name} · ${session.date} (${minutes} دقيقة)`);
    this.save();
    return this.checkinCode(actor, sessionId);
  }
  checkinCode(actor, sessionId) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    this.#requireAttendanceTake(actor, course, section);
    const state = this.#checkinState(session);
    if (!state.open) return {open: false, expired: Boolean(state.expired)};
    return {
      open: true, code: this.#checkinCodeFor(session),
      expiresAt: state.expiresAt, minutes: state.minutes,
      rotatesInSeconds: 60 - Math.floor((this.clock() % 60000) / 1000),
      checkedInCount: this.data.attendanceRecords.filter(
        (r) => r.sessionId === session.id && r.source === 'checkin').length,
    };
  }
  closeCheckin(actor, sessionId) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const section = this.sectionById(session.sectionId);
    this.#requireAttendanceTake(actor, course, section);
    if (session.checkin) {
      session.checkin = null;
      session.updatedAt = this.now();
      this.log('attendance.checkin.close', actor,
        `${course.code} · ${section.name} · ${session.date}`);
      this.save();
    }
    return {open: false};
  }
  studentCheckin(actor, sessionId, input = {}) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const enrollment = this.enrollmentOf(actor.id, course.id);
    if (actor.role !== 'student' || !enrollment || enrollment.status !== 'active'
      || enrollment.sectionId !== session.sectionId) {
      fail('not_found', 404, 'جلسة الحضور غير موجودة.');
    }
    const {date: today, minutes: nowMinutes} = this.#localToday();
    if (session.status === 'cancelled') {
      fail('cancelled', 409, 'هذه المحاضرة ملغاة، فلا تسجيل حضور لها.');
    }
    if (session.date !== today || !this.#checkinState(session).open) {
      fail('checkin_closed', 409, 'التسجيل الذاتي غير مفتوح لهذه الجلسة الآن. اسأل الدكتور عن الرمز أو راجع حضورك معه.');
    }
    const existing = this.data.attendanceRecords.find(
      (r) => r.sessionId === session.id && r.studentId === actor.id);
    if (existing && ['present', 'late'].includes(existing.status)) {
      return {already: true, status: existing.status,
        statusLabel: ATTENDANCE_STATUS_LABEL[existing.status]};
    }
    if (existing?.status === 'excused') {
      fail('conflict', 409, 'غيابك عن هذه الجلسة مسجل بعذر مقبول، فلا حاجة للتسجيل الذاتي.');
    }
    const failures = (this.checkinRate.get(actor.id) || [])
      .filter((t) => this.clock() - t < 5 * 60000);
    if (failures.length >= 5) {
      fail('rate_limited', 429, 'محاولات رمز خاطئة كثيرة. انتظر 5 دقائق ثم حاول مجدداً، أو راجع الدكتور.');
    }
    const code = String(input.code ?? '').trim();
    const valid = /^\d{6}$/u.test(code) && [0, -1].some((offset) =>
      timingSafeEqual(Buffer.from(code), Buffer.from(this.#checkinCodeFor(session, offset))));
    if (!valid) {
      failures.push(this.clock());
      this.checkinRate.set(actor.id, failures);
      fail('field', 400, 'الرمز غير صحيح أو انتهت صلاحيته (يتجدد كل دقيقة). اطلب الرمز الحالي من الدكتور.');
    }
    this.checkinRate.delete(actor.id);
    const before = this.#attendanceSummary(course, actor.id);
    const status = nowMinutes > toMinutes(session.start) + ATTENDANCE_LATE_MINUTES
      ? 'late' : 'present';
    if (existing) {
      existing.status = status;
      existing.source = 'checkin';
      existing.markedBy = actor.id;
      existing.updatedAt = this.now();
    } else {
      this.data.attendanceRecords.push({
        id: randomUUID(), sessionId: session.id, courseId: course.id,
        sectionId: session.sectionId, studentId: actor.id, status,
        note: '', source: 'checkin', markedBy: actor.id,
        markedAt: this.now(), updatedAt: this.now(),
      });
    }
    session.updatedAt = this.now();
    this.log('attendance.checkin', actor, `${course.code} · ${session.date} · ${status}`);
    this.save();
    void before;
    return {already: false, status, statusLabel: ATTENDANCE_STATUS_LABEL[status],
      summary: this.#attendanceSummary(course, actor.id)};
  }
  // ----- excuse requests (phase 11) -----
  #excuseView(user, excuse) {
    const session = this.#sessionById(excuse.sessionId);
    const course = this.courseById(excuse.courseId);
    const file = excuse.fileId ? this.#fileById(excuse.fileId) : null;
    const canDownload = file && (user.id === excuse.studentId
      || user.role === 'admin' || this.isTeacher(user, course));
    return {
      id: excuse.id, sessionId: excuse.sessionId, courseId: excuse.courseId,
      courseCode: course?.code || '', courseTitle: course?.titleAr || '',
      sectionName: session ? this.sectionById(session.sectionId)?.name || '' : '',
      sessionDate: session?.date || '', sessionStart: session?.start || '',
      studentId: excuse.studentId, studentName: this.#userName(excuse.studentId),
      reason: excuse.reason, status: excuse.status,
      decisionNote: excuse.decisionNote || '',
      decidedByName: excuse.decidedBy ? this.#userName(excuse.decidedBy) : null,
      decidedAt: excuse.decidedAt || null, createdAt: excuse.createdAt,
      attachment: file ? {
        name: file.name, ext: file.ext, size: file.size,
        ...(canDownload ? {downloadUrl: `/api/lms/files/${file.id}/download`,
          previewable: INLINE_EXTENSIONS.has(file.ext)} : {}),
      } : null,
    };
  }
  submitExcuse(actor, sessionId, input = {}) {
    const session = this.#requireSession(sessionId);
    const course = this.#requireCourse(session.courseId);
    const record = this.data.attendanceRecords.find(
      (r) => r.sessionId === session.id && r.studentId === actor.id);
    if (actor.role !== 'student' || !this.isEnrolled(actor, course) || !record) {
      fail('not_found', 404, 'جلسة الحضور غير موجودة.');
    }
    if (record.status !== 'absent') {
      fail('conflict', 409,
        `طلب العذر للغياب المسجل فقط، وحالتك في هذه الجلسة: ${ATTENDANCE_STATUS_LABEL[record.status]}.`);
    }
    const {date: today} = this.#localToday();
    if (today > addDays(session.date, ATTENDANCE_EDIT_DAYS)) {
      fail('locked', 409,
        `انتهت مهلة طلب العذر (${ATTENDANCE_EDIT_DAYS} أيام بعد الجلسة). راجع شؤون الطلبة.`);
    }
    if (this.data.excuseRequests.some((e) => e.sessionId === session.id
      && e.studentId === actor.id && e.status === 'pending')) {
      fail('conflict', 409, 'لديك طلب عذر قيد المراجعة لهذه الجلسة مسبقاً.');
    }
    const excuse = {
      id: randomUUID(), sessionId: session.id, courseId: course.id,
      studentId: actor.id,
      reason: cleanText(input.reason, {min: 3, max: 2000, label: 'سبب الغياب'}),
      fileId: null, status: 'pending', decisionNote: '',
      decidedBy: null, decidedAt: null,
      createdAt: this.now(), updatedAt: this.now(),
    };
    this.data.excuseRequests.push(excuse);
    this.#notify(course.teacherIds, {
      category: 'attendance', type: 'attendance.excuse_request',
      title: `طلب عذر غياب جديد في ${course.code}`,
      body: `${actor.name} طلب عذراً عن جلسة ${session.date} في ${course.code} — ${course.titleAr}. راجعه من صفحة حضور المقرر.`,
      link: `#/course/${course.id}/attendance`, courseId: course.id, actor,
    });
    this.log('attendance.excuse.submit', actor, `${course.code} · ${session.date}`);
    this.save();
    return {excuse: this.#excuseView(actor, excuse)};
  }
  authorizeExcuseUpload(actor, excuseId, rawName) {
    const excuse = this.data.excuseRequests.find((e) => e.id === excuseId);
    if (!excuse || excuse.studentId !== actor.id) {
      fail('not_found', 404, 'طلب العذر غير موجود.');
    }
    if (excuse.status !== 'pending') {
      fail('conflict', 409, 'تم البت في طلب العذر، فلا يمكن تغيير مرفقه.');
    }
    const course = this.#requireCourse(excuse.courseId);
    const {name, ext} = this.#validateUploadName(rawName);
    const replacing = excuse.fileId ? (this.#fileById(excuse.fileId)?.size || 0) : 0;
    return {
      kind: 'excuse', course, excuse, name, ext,
      maxBytes: 5 * 1024 * 1024,
      quotaRemaining: this.#checkQuota(course, 0, replacing),
    };
  }
  decideExcuse(actor, excuseId, input = {}) {
    const excuse = this.data.excuseRequests.find((e) => e.id === excuseId);
    if (!excuse) fail('not_found', 404, 'طلب العذر غير موجود.');
    const course = this.#requireCourse(excuse.courseId);
    // Teacher only: the TA may view requests for assigned sections but
    // does not decide them (documented policy).
    if (!can(actor, 'attendance.excuse_decide') || !this.isTeacher(actor, course)) {
      fail('forbidden', 403, 'البت في أعذار الغياب لدكتور المقرر فقط.');
    }
    if (excuse.status !== 'pending') {
      fail('conflict', 409, 'تم البت في هذا الطلب مسبقاً.');
    }
    const decision = input.decision;
    if (!['approved', 'rejected'].includes(decision)) {
      fail('field', 400, 'قرار العذر يجب أن يكون اعتماداً أو رفضاً.');
    }
    const session = this.#requireSession(excuse.sessionId);
    const before = this.#attendanceSummary(course, excuse.studentId);
    excuse.status = decision;
    excuse.decisionNote = cleanText(input.note ?? '', {max: 1000, label: 'ملاحظة القرار'});
    excuse.decidedBy = actor.id;
    excuse.decidedAt = this.now();
    excuse.updatedAt = this.now();
    if (decision === 'approved') {
      const record = this.data.attendanceRecords.find(
        (r) => r.sessionId === session.id && r.studentId === excuse.studentId);
      if (record) {
        record.status = 'excused';
        record.source = 'excuse';
        record.markedBy = actor.id;
        record.updatedAt = this.now();
      }
      session.updatedAt = this.now();
    }
    this.#notify([excuse.studentId], {
      category: 'attendance', type: 'attendance.excuse_decision',
      title: decision === 'approved'
        ? `قُبل عذر غيابك في ${course.code}`
        : `رُفض طلب عذر الغياب في ${course.code}`,
      body: `${course.code} — ${course.titleAr} · جلسة ${session.date}.`
        + (excuse.decisionNote ? ` ملاحظة الدكتور: ${excuse.decisionNote}` : '')
        + (decision === 'approved' ? ' أصبح غيابك بعذر ولا يدخل نسبة الغياب.' : ' بقي الغياب محسوباً.'),
      link: `#/course/${course.id}/attendance`, courseId: course.id, actor,
    });
    this.log(`attendance.excuse.${decision}`, actor,
      `${course.code} · ${session.date} · ${this.users?.byId(excuse.studentId)?.username || excuse.studentId}`);
    this.save();
    void before;
    return {excuse: this.#excuseView(actor, excuse),
      summary: this.#attendanceSummary(course, excuse.studentId)};
  }
  // ----- attendance views & reports (phase 11) -----
  attendanceCourse(user, courseId) {
    const course = this.#requireView(user, courseId);
    const policy = this.attendancePolicy(course);
    const sections = this.listSections(user, course.id).sections;
    const sectionIds = new Set(sections.map((s) => s.id));
    const sessions = this.data.attendanceSessions
      .filter((s) => s.courseId === course.id && sectionIds.has(s.sectionId))
      .sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));
    const base = {
      course: this.courseSummary(user, course), policy, sections,
      timezone: this.timezone, today: this.#localToday().date,
      definitions: {
        percentage: policy.definition,
        late: `المتأخر يُحسب حاضراً في النسبة ويُتتبع عدده منفصلاً. التسجيل الذاتي بعد بدء الجلسة بـ${ATTENDANCE_LATE_MINUTES} دقيقة يُسجل متأخراً.`,
        threshold: `حد الغياب الفعّال لهذا المقرر ${policy.effectiveThreshold}٪. عند تجاوزه بعد ${ATTENDANCE_MIN_SESSIONS_FOR_BAR} جلسات محسوبة على الأقل يظهر علم «حرمان» تنبيهياً فقط: لا يمنع العلامات أو الاختبارات تلقائياً في هذه المرحلة.`,
        editWindow: `يمكن تعديل رصد الجلسة خلال ${ATTENDANCE_EDIT_DAYS} أيام بعد تاريخها، ثم يُقفل ويحتاج فتحه الأدمن أو شؤون الطلبة. طلب العذر خلال ${ATTENDANCE_EDIT_DAYS} أيام أيضاً.`,
        checkin: 'التسجيل الذاتي برمز من 6 أرقام يتجدد كل دقيقة ويعرضه الدكتور في القاعة. لا يوجد تتبع موقع. الرمز قد يُمرَّر من طالب حاضر، فالتجدد وقصر المدة يحدّان الخطر ولا يلغيانه، والدكتور يستطيع تصحيح أي رصد بعدها.',
      },
    };
    if (user.role === 'student') {
      const enrollment = this.enrollmentOf(user.id, course.id);
      const myExcuses = this.data.excuseRequests
        .filter((e) => e.courseId === course.id && e.studentId === user.id);
      return {
        ...base, role: 'student',
        summary: this.#attendanceSummary(course, user.id),
        sessions: sessions
          .filter((s) => this.#isOnRoster(s, user.id))
          .map((s) => ({
            ...this.#sessionView(user, s),
            excuse: (() => {
              const e = myExcuses.find((x) => x.sessionId === s.id
                && x.status === 'pending')
                || myExcuses.filter((x) => x.sessionId === s.id).at(-1);
              return e ? this.#excuseView(user, e) : null;
            })(),
          })),
        openCheckins: sessions
          .filter((s) => s.sectionId === enrollment?.sectionId
            && s.date === base.today && this.#checkinState(s).open)
          .map((s) => this.#sessionView(user, s)),
      };
    }
    const access = this.#requireAttendanceView(user, course);
    const studentIds = new Set();
    for (const e of this.data.enrollments) {
      if (e.courseId === course.id && e.status === 'active'
        && sectionIds.has(e.sectionId)) studentIds.add(e.studentId);
    }
    for (const r of this.data.attendanceRecords) {
      if (r.courseId === course.id && sectionIds.has(r.sectionId)) {
        studentIds.add(r.studentId);
      }
    }
    const students = [...studentIds].map((studentId) => {
      const student = this.users?.byId(studentId);
      const enrollment = this.enrollmentOf(studentId, course.id);
      return {
        studentId, name: student?.name || 'حساب محذوف',
        username: student?.username || null,
        sectionId: enrollment?.sectionId || null,
        sectionName: this.sectionById(enrollment?.sectionId)?.name || '',
        enrollmentStatus: enrollment?.status || 'dropped',
        summary: this.#attendanceSummary(course, studentId),
      };
    }).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    const excuses = this.data.excuseRequests
      .filter((e) => e.courseId === course.id)
      .filter((e) => {
        const session = this.#sessionById(e.sessionId);
        return session && sectionIds.has(session.sectionId);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((e) => this.#excuseView(user, e));
    return {
      ...base, role: user.role, access,
      canTake: can(user, 'attendance.take'),
      canDecideExcuses: can(user, 'attendance.excuse_decide')
        && this.isTeacher(user, course),
      sessions: sessions.map((s) => this.#sessionView(user, s)),
      students,
      atRiskByAbsence: students.filter((s) => s.summary.state === 'over'),
      excuses,
      pendingExcuses: excuses.filter((e) => e.status === 'pending').length,
    };
  }
  attendanceRegister(user, sectionId) {
    const section = this.#requireSection(sectionId);
    const course = this.#requireCourse(section.courseId);
    if (user.role === 'student') {
      fail('forbidden', 403, 'سجل حضور الشعبة للدكتور والمساعد والإدارة فقط. حضورك في صفحة حضور المقرر.');
    }
    this.#requireAttendanceView(user, course, section);
    const sessions = this.data.attendanceSessions
      .filter((s) => s.sectionId === section.id)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
    const studentIds = new Set();
    for (const s of sessions) {
      for (const row of this.#rosterForSession(s)) studentIds.add(row.studentId);
    }
    for (const e of this.data.enrollments) {
      if (e.sectionId === section.id && e.status === 'active') studentIds.add(e.studentId);
    }
    const rows = [...studentIds].map((studentId) => {
      const student = this.users?.byId(studentId);
      return {
        studentId, name: student?.name || 'حساب محذوف',
        username: student?.username || null,
        cells: sessions.map((s) => {
          if (s.status === 'cancelled') return 'cancelled';
          if (!this.#isOnRoster(s, studentId)) return 'not-enrolled';
          const record = this.data.attendanceRecords.find(
            (r) => r.sessionId === s.id && r.studentId === studentId);
          return record?.status || 'unmarked';
        }),
        summary: this.#attendanceSummary(course, studentId),
      };
    }).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    return {
      course: this.courseSummary(user, course),
      section: this.#sectionView(user, section),
      policy: this.attendancePolicy(course),
      sessions: sessions.map((s) => this.#sessionView(user, s)),
      rows,
      generatedAt: this.now(),
    };
  }
  attendanceRegisterCsv(user, sectionId) {
    const data = this.attendanceRegister(user, sectionId);
    const cellLabel = {present: 'حاضر', absent: 'غائب', late: 'متأخر',
      excused: 'بعذر', unmarked: 'غير مرصود', cancelled: 'ملغاة',
      'not-enrolled': '—'};
    const rows = [[
      'الطالب', 'اسم المستخدم',
      ...data.sessions.map((s) => `${s.date} ${s.start}`),
      'حاضر', 'متأخر', 'غائب', 'بعذر', 'غير مرصود', 'جلسات منعقدة',
      'نسبة الحضور %', 'نسبة الغياب %', 'الحالة',
    ], ...data.rows.map((r) => [
      r.name, r.username || '',
      ...r.cells.map((c) => cellLabel[c] || c),
      r.summary.present, r.summary.late, r.summary.absent, r.summary.excused,
      r.summary.unmarked, r.summary.sessionsHeld,
      r.summary.attendancePercent ?? '', r.summary.absencePercent ?? '',
      r.summary.state === 'over' ? 'تجاوز حد الغياب (حرمان تنبيهي)'
        : r.summary.state === 'approaching' ? 'قريب من حد الغياب' : 'ضمن الحد',
    ])];
    this.log('attendance.export', user,
      `${data.course.code} · ${data.section.name}: register rows=${data.rows.length}`);
    this.save();
    return {
      filename: `masar-attendance-${data.course.code.replace(/\s+/g, '-')}.csv`,
      csv: buildCsv(rows), rows: data.rows.length,
    };
  }
  #attendanceOverviewForCourses(courses, {sectionId = ''} = {}) {
    const {date: today} = this.#localToday();
    const courseRows = [];
    const studentsOver = [];
    let totalPresentLate = 0;
    let totalDenominator = 0;
    let totalSessions = 0;
    let totalCancelled = 0;
    for (const course of courses) {
      const sections = this.sectionsOf(course.id)
        .filter((sec) => !sectionId || sec.id === sectionId);
      const sectionRows = [];
      for (const section of sections) {
        const sessions = this.data.attendanceSessions.filter(
          (s) => s.sectionId === section.id && s.date <= today);
        const held = sessions.filter((s) => s.status === 'held');
        totalSessions += held.length;
        totalCancelled += sessions.length - held.length;
        let presentLate = 0;
        let denominator = 0;
        const counts = {present: 0, absent: 0, late: 0, excused: 0, unmarked: 0};
        for (const session of held) {
          const records = this.#recordsOf(session.id);
          for (const row of this.#rosterForSession(session)) {
            const status = records.get(row.studentId)?.status || 'unmarked';
            counts[status] += 1;
            if (status !== 'excused') denominator += 1;
            if (status === 'present' || status === 'late') presentLate += 1;
          }
        }
        totalPresentLate += presentLate;
        totalDenominator += denominator;
        sectionRows.push({
          sectionId: section.id, sectionName: section.name,
          sessionsHeld: held.length,
          sessionsCancelled: sessions.length - held.length,
          enrolled: this.#sectionActiveCount(section.id),
          counts,
          averageAttendance: denominator > 0
            ? round2((presentLate / denominator) * 100) : null,
        });
      }
      const enrolled = this.data.enrollments.filter(
        (e) => e.courseId === course.id && e.status === 'active'
          && (!sectionId || e.sectionId === sectionId));
      for (const e of enrolled) {
        const summary = this.#attendanceSummary(course, e.studentId);
        if (summary.state === 'over') {
          const student = this.users?.byId(e.studentId);
          studentsOver.push({
            studentId: e.studentId, name: student?.name || 'حساب محذوف',
            username: student?.username || null,
            courseId: course.id, courseCode: course.code,
            courseTitle: course.titleAr,
            sectionName: this.sectionById(e.sectionId)?.name || '',
            absencePercent: summary.absencePercent,
            attendancePercent: summary.attendancePercent,
            absent: summary.absent, denominator: summary.denominator,
            threshold: summary.threshold,
          });
        }
      }
      const coursePresentLate = sectionRows.reduce(
        (sum, sec) => sum + sec.counts.present + sec.counts.late, 0);
      const courseDenominator = sectionRows.reduce((sum, sec) =>
        sum + sec.counts.present + sec.counts.late + sec.counts.absent
        + sec.counts.unmarked, 0);
      courseRows.push({
        courseId: course.id, code: course.code, titleAr: course.titleAr,
        term: course.term, status: course.status,
        departmentId: course.departmentId || null,
        departmentName: course.departmentId
          ? this.departmentById(course.departmentId)?.name || '' : '',
        enrolled: enrolled.length,
        sessionsHeld: sectionRows.reduce((sum, sec) => sum + sec.sessionsHeld, 0),
        sessionsCancelled: sectionRows.reduce(
          (sum, sec) => sum + sec.sessionsCancelled, 0),
        averageAttendance: courseDenominator > 0
          ? round2((coursePresentLate / courseDenominator) * 100) : null,
        threshold: this.#absenceThreshold(course),
        studentsOver: studentsOver.filter((s) => s.courseId === course.id).length,
        sections: sectionRows,
      });
    }
    return {
      generatedAt: this.now(),
      policy: this.attendancePolicy(),
      totals: {
        courses: courses.length, sessionsHeld: totalSessions,
        sessionsCancelled: totalCancelled,
        averageAttendance: totalDenominator > 0
          ? round2((totalPresentLate / totalDenominator) * 100) : null,
        studentsOver: studentsOver.length,
        pendingExcuses: this.data.excuseRequests.filter((e) =>
          e.status === 'pending'
          && courses.some((c) => c.id === e.courseId)).length,
      },
      courses: courseRows,
      studentsOver: studentsOver.sort(
        (a, b) => b.absencePercent - a.absencePercent
          || a.name.localeCompare(b.name, 'ar')),
    };
  }
  attendanceOverview(actor, filtersInput = {}) {
    if (!can(actor, 'attendance.reports')) {
      fail('forbidden', 403, 'تقارير الحضور للأدمن وشؤون الطلبة ورئيس القسم (لقسمه) فقط.');
    }
    let courses = this.data.courses;
    if (actor.role === 'department_head') {
      courses = courses.filter((c) => this.isDeptHeadOf(actor, c));
    }
    if (filtersInput.term) courses = courses.filter((c) => c.term === filtersInput.term);
    if (filtersInput.departmentId) {
      courses = courses.filter((c) => c.departmentId === filtersInput.departmentId);
    }
    if (filtersInput.courseId) {
      courses = courses.filter((c) => c.id === filtersInput.courseId);
      if (!courses.length) fail('not_found', 404, 'المقرر غير موجود.');
    }
    const sectionId = String(filtersInput.sectionId || '');
    if (sectionId && !this.sectionById(sectionId)) {
      fail('not_found', 404, 'الشعبة غير موجودة.');
    }
    return {
      ...this.#attendanceOverviewForCourses(courses, {sectionId}),
      filters: {
        term: filtersInput.term || '', courseId: filtersInput.courseId || '',
        sectionId, departmentId: filtersInput.departmentId || '',
      },
      departments: this.listDepartments(actor).departments,
      terms: [...new Set(courses.map((c) => c.term))].sort(),
    };
  }
  attendanceOverviewCsv(actor, filtersInput = {}) {
    const data = this.attendanceOverview(actor, filtersInput);
    const rows = [[
      'المقرر', 'الرمز', 'الفصل', 'القسم', 'الشعبة', 'مسجلون',
      'جلسات منعقدة', 'جلسات ملغاة', 'متوسط الحضور %', 'حد الغياب %',
      'طلاب تجاوزوا الحد',
    ]];
    for (const course of data.courses) {
      for (const sec of course.sections) {
        rows.push([
          course.titleAr, course.code, course.term, course.departmentName,
          sec.sectionName, sec.enrolled, sec.sessionsHeld, sec.sessionsCancelled,
          sec.averageAttendance ?? '', course.threshold, course.studentsOver,
        ]);
      }
    }
    this.log('attendance.export', actor, `overview rows=${rows.length - 1}`);
    this.save();
    return {filename: 'masar-attendance-overview.csv',
      csv: buildCsv(rows), rows: rows.length - 1};
  }

  // ---------- files (phase 3): lectures & submission attachments ----------
  #fileById(id) { return this.data.files.find((f) => f.id === id) || null; }
  #fileView(file) {
    return {
      id: file.id, kind: file.kind, courseId: file.courseId,
      assignmentId: file.assignmentId || null, submissionId: file.submissionId || null,
      title: file.title || '', description: file.description || '',
      name: file.name, ext: file.ext, mime: file.mime, size: file.size,
      sha256: file.sha256, previewable: INLINE_EXTENSIONS.has(file.ext),
      uploadedByName: this.#userName(file.uploadedBy),
      uploadedAt: file.uploadedAt,
      downloadUrl: `/api/lms/files/${file.id}/download`,
    };
  }
  #validateUploadName(rawName) {
    const clean = sanitizeFilename(rawName);
    if (!clean) {
      fail('file_type', 415,
        'نوع الملف غير مسموح. الأنواع المسموحة: PDF وWord وPowerPoint وExcel ونصوص وصور وصوت وفيديو وZIP. لا تُقبل الملفات التنفيذية أو HTML أو SVG.');
    }
    return clean;
  }
  #checkQuota(course, incomingBytes, replacingBytes = 0) {
    const used = this.courseStorageBytes(course.id) - replacingBytes;
    if (used + incomingBytes > this.fileLimits.courseQuotaBytes) {
      fail('quota', 413,
        `تجاوزت حصة تخزين المقرر (${formatBytes(this.fileLimits.courseQuotaBytes)}). المستعمل حالياً ${formatBytes(used)}. احذف ملفات قديمة أو تواصل مع الأدمن لرفع الحصة.`);
    }
    return this.fileLimits.courseQuotaBytes - used;
  }
  // Authorises an upload before any bytes are read. Returns a context the
  // server streams against; registerUploadedFile() commits the metadata.
  authorizeLectureUpload(actor, courseId, rawName) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacherOrAssistant(actor, course, 'content.upload');
    this.#requireWritable(course);
    const {name, ext} = this.#validateUploadName(rawName);
    return {
      kind: 'lecture', course, name, ext,
      maxBytes: this.fileLimits.lectureMaxBytes,
      quotaRemaining: this.#checkQuota(course, 0),
    };
  }
  authorizeSubmissionUpload(actor, assignmentId, rawName) {
    const item = this.data.assignments.find((a) => a.id === assignmentId);
    if (!item) fail('not_found', 404, 'الواجب غير موجود.');
    const course = this.#requireCourse(item.courseId);
    if (!this.isEnrolled(actor, course)) fail('forbidden', 403, 'إرفاق الملفات للطلاب المسجلين في هذا المقرر فقط.');
    this.#requireWritable(course);
    if (item.status !== 'published') fail('forbidden', 403, 'هذا الواجب غير منشور بعد.');
    const existing = this.data.submissions
      .find((s) => s.assignmentId === item.id && s.studentId === actor.id);
    if (existing && existing.score !== null) {
      fail('graded', 409, 'تم تصحيح تسليمك، فلا يمكن تغيير المرفق. تواصل مع الدكتور إن لزم.');
    }
    const {name, ext} = this.#validateUploadName(rawName);
    const replacing = existing?.fileId ? (this.#fileById(existing.fileId)?.size || 0) : 0;
    return {
      kind: 'submission', course, assignment: item, name, ext,
      maxBytes: this.fileLimits.submissionMaxBytes,
      quotaRemaining: this.#checkQuota(course, 0, replacing),
    };
  }
  // Commits a fully streamed, magic-checked file. `storedName` is the random
  // on-disk name chosen by the server; the file already sits in filesDir.
  registerUploadedFile(actor, context, {storedName, size, sha256 = null, title = '', description = '', blobPathname = null, etag = null}) {
    const {course} = context;
    // Re-check permissions/quota at commit time (state may have changed
    // while a large file was streaming).
    if (context.kind === 'lecture') {
      this.#requireTeacherOrAssistant(actor, course, 'content.upload');
      this.#requireWritable(course);
      this.#checkQuota(course, size);
    } else if (context.kind === 'excuse') {
      // Re-validate the excuse is still the actor's and pending.
      const excuse = this.data.excuseRequests.find((e) => e.id === context.excuse.id);
      if (!excuse || excuse.studentId !== actor.id || excuse.status !== 'pending') {
        fail('conflict', 409, 'طلب العذر لم يعد قيد المراجعة، فلا يمكن تغيير مرفقه.');
      }
      context.excuse = excuse;
      const replacing = excuse.fileId ? (this.#fileById(excuse.fileId)?.size || 0) : 0;
      this.#checkQuota(course, size, replacing);
    } else {
      if (!this.isEnrolled(actor, course)) fail('forbidden', 403, 'إرفاق الملفات للطلاب المسجلين في هذا المقرر فقط.');
      this.#requireWritable(course);
    }
    const file = {
      id: storedName, kind: context.kind, courseId: course.id,
      assignmentId: context.assignment?.id || null, submissionId: null,
      excuseId: context.excuse?.id || null,
      title: cleanText(title ?? '', {max: 160, label: 'عنوان المحاضرة/الملف'}),
      description: cleanText(description ?? '', {max: 1000, label: 'وصف الملف'}),
      name: context.name, ext: context.ext, mime: MIME_BY_EXT[context.ext],
      size, sha256, blobPathname, etag, storage: blobPathname ? 'blob' : 'local',
      uploadedBy: actor.id, uploadedAt: this.now(),
    };
    let submission = null;
    if (context.kind === 'submission') {
      const item = context.assignment;
      submission = this.data.submissions
        .find((s) => s.assignmentId === item.id && s.studentId === actor.id);
      if (submission && submission.score !== null) {
        fail('graded', 409, 'تم تصحيح تسليمك، فلا يمكن تغيير المرفق. تواصل مع الدكتور إن لزم.');
      }
      const replacing = submission?.fileId ? this.#fileById(submission.fileId) : null;
      this.#checkQuota(course, size, replacing?.size || 0);
      const late = this.clock() > new Date(item.dueAt).getTime();
      if (!submission) {
        submission = {
          id: randomUUID(), assignmentId: item.id, courseId: course.id, studentId: actor.id,
          text: '', fileId: null, submittedAt: this.now(), updatedAt: this.now(), late,
          score: null, feedback: '', gradedBy: null, gradedAt: null,
        };
        this.data.submissions.push(submission);
      }
      if (replacing) this.#removeFileRecord(replacing);
      submission.fileId = file.id;
      submission.updatedAt = this.now();
      submission.late = late;
      file.submissionId = submission.id;
      this.log(replacing ? 'submission.file.replace' : 'submission.file.upload', actor,
        `${course.code}: ${item.title} — ${file.name} (${formatBytes(size)})${late ? ' (متأخر)' : ''}`);
    } else if (context.kind === 'excuse') {
      const excuse = context.excuse;
      const replacing = excuse.fileId ? this.#fileById(excuse.fileId) : null;
      if (replacing) this.#removeFileRecord(replacing);
      excuse.fileId = file.id;
      excuse.updatedAt = this.now();
      this.log(replacing ? 'attendance.excuse.file.replace' : 'attendance.excuse.file.upload',
        actor, `${course.code}: ${file.name} (${formatBytes(size)})`);
    } else {
      this.log('lecture.file.upload', actor,
        `${course.code}: ${file.title || file.name} (${formatBytes(size)})`);
      this.#notify(this.#enrolledStudentIds(course.id), {
        category: 'files', type: 'lecture.file.upload',
        title: `ملف محاضرة جديد في ${course.code}`,
        body: `${file.title || file.name} · مقرر ${course.code} — ${course.titleAr}.`,
        link: this.#courseLink(course), courseId: course.id, actor,
        collapseKey: `lecture-file:${course.id}:${actor.id}`,
      });
    }
    this.data.files.push(file);
    this.save();
    return {
      file: this.#fileView(file),
      ...(submission ? {submission: this.#submissionView(submission, {withStudent: false})} : {}),
      ...(context.kind === 'excuse'
        ? {excuse: this.#excuseView(actor, context.excuse)} : {}),
    };
  }
  #removeFileRecord(file) {
    this.data.files = this.data.files.filter((f) => f.id !== file.id);
    if (file.storage === 'blob' || file.blobPathname) {
      // The caller deletes the blob after the surrounding transaction
      // commits, so a rolled-back request never loses the file bytes.
      try { this.onFileRemoved?.(file); } catch { /* orphan cleanup is best-effort */ }
    } else if (this.filesDir) {
      try { rmSync(join(this.filesDir, file.id), {force: true}); } catch { /* already gone */ }
    }
  }
  // ----- v19 direct-to-Blob uploads: reserve -> browser PUT -> complete --
  pendingUploadBytes(courseId) {
    const now = this.clock();
    return (this.data.pendingUploads || [])
      .filter((u) => u.courseId === courseId && new Date(u.expiresAt).getTime() > now)
      .reduce((sum, u) => sum + (u.size || 0), 0);
  }
  reserveUpload(actor, context, {size, title = '', description = ''} = {}) {
    const bytes = Number(size);
    if (!Number.isInteger(bytes) || bytes <= 0) {
      fail('field', 400, 'حجم الملف غير صالح. اختر ملفاً صالحاً وحاول مجدداً.');
    }
    if (bytes > context.maxBytes) {
      fail('file_too_large', 413, `الملف كبير جداً. الحد الأقصى ${formatBytes(context.maxBytes)}.`);
    }
    const reserved = this.pendingUploadBytes(context.course.id);
    if (bytes > context.quotaRemaining - reserved) {
      fail('quota', 413, 'تجاوزت حصة تخزين المقرر. احذف ملفات قديمة أو تواصل مع الأدمن لرفع الحصة.');
    }
    const id = randomUUID();
    const pending = {
      id, kind: context.kind, courseId: context.course.id,
      assignmentId: context.assignment?.id || null,
      excuseId: context.excuse?.id || null,
      actorId: actor.id, name: context.name, ext: context.ext,
      size: bytes,
      title: cleanText(title ?? '', {max: 160, label: 'عنوان المحاضرة/الملف'}),
      description: cleanText(description ?? '', {max: 1000, label: 'وصف الملف'}),
      pathname: `masar/${context.course.id}/${id}.${context.ext}`,
      createdAt: this.now(),
      expiresAt: new Date(this.clock() + 30 * 60 * 1000).toISOString(),
    };
    if (!Array.isArray(this.data.pendingUploads)) this.data.pendingUploads = [];
    this.data.pendingUploads.push(pending);
    this.save();
    return pending;
  }
  pendingUploadFor(actor, uploadId) {
    const pending = (this.data.pendingUploads || []).find((u) => u.id === uploadId);
    if (!pending || pending.actorId !== actor.id) {
      fail('not_found', 404, 'جلسة الرفع غير موجودة. أعد رفع الملف.');
    }
    if (new Date(pending.expiresAt).getTime() <= this.clock()) {
      this.discardPendingUpload(uploadId);
      fail('conflict', 409, 'انتهت مهلة رفع الملف. أعد المحاولة.');
    }
    return pending;
  }
  discardPendingUpload(uploadId) {
    const before = (this.data.pendingUploads || []).length;
    this.data.pendingUploads = (this.data.pendingUploads || []).filter((u) => u.id !== uploadId);
    if (this.data.pendingUploads.length !== before) this.save();
  }
  prunePendingUploads() {
    const now = this.clock();
    const expired = (this.data.pendingUploads || [])
      .filter((u) => new Date(u.expiresAt).getTime() <= now);
    if (expired.length) {
      this.data.pendingUploads = this.data.pendingUploads
        .filter((u) => new Date(u.expiresAt).getTime() > now);
      this.save();
    }
    return expired;
  }
  // Commits a direct upload after the server verified the blob exists with
  // the declared size. Permissions/quota are re-checked by re-authorising
  // and by registerUploadedFile, exactly as in the streamed local flow.
  completePendingUpload(actor, pending, {size, etag = null} = {}) {
    if (size !== pending.size) {
      fail('field', 400, 'حجم الملف المرفوع لا يطابق الحجم المعلن. أعد رفع الملف.');
    }
    let context;
    if (pending.kind === 'lecture') {
      context = this.authorizeLectureUpload(actor, pending.courseId, pending.name);
    } else if (pending.kind === 'submission') {
      context = this.authorizeSubmissionUpload(actor, pending.assignmentId, pending.name);
    } else {
      context = this.authorizeExcuseUpload(actor, pending.excuseId, pending.name);
    }
    const result = this.registerUploadedFile(actor, context, {
      storedName: pending.id, size, sha256: null, etag,
      blobPathname: pending.pathname,
      title: pending.title, description: pending.description,
    });
    this.discardPendingUpload(pending.id);
    return result;
  }
  deleteLectureFile(actor, fileId) {
    const file = this.#fileById(fileId);
    if (!file || file.kind !== 'lecture') fail('not_found', 404, 'الملف غير موجود.');
    const course = this.#requireCourse(file.courseId);
    // Assigned teacher, or admin in oversight mode (audited). Other
    // teachers/students cannot delete lecture files.
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)
      && !(this.isAssistant(actor, course) && file.uploadedBy === actor.id)) {
      fail('forbidden', 403, 'حذف ملفات المحاضرات للدكتور المسند إليه المقرر أو الأدمن فقط (والمساعد يحذف ملفاته هو).');
    }
    this.#requireWritable(course);
    this.#removeFileRecord(file);
    this.log('lecture.file.delete', actor, `${course.code}: ${file.title || file.name} (${formatBytes(file.size)})`);
    this.save();
    return {deleted: true, id: file.id};
  }
  removeSubmissionFile(actor, assignmentId) {
    const item = this.data.assignments.find((a) => a.id === assignmentId);
    if (!item) fail('not_found', 404, 'الواجب غير موجود.');
    const course = this.#requireCourse(item.courseId);
    if (!this.isEnrolled(actor, course)) fail('forbidden', 403, 'هذا الإجراء لصاحب التسليم المسجل في المقرر فقط.');
    this.#requireWritable(course);
    const submission = this.data.submissions
      .find((s) => s.assignmentId === item.id && s.studentId === actor.id);
    if (!submission?.fileId) fail('not_found', 404, 'لا يوجد ملف مرفق بتسليمك.');
    if (submission.score !== null) fail('graded', 409, 'تم تصحيح تسليمك، فلا يمكن حذف المرفق.');
    const file = this.#fileById(submission.fileId);
    if (file) this.#removeFileRecord(file);
    submission.fileId = null;
    submission.updatedAt = this.now();
    this.log('submission.file.delete', actor, `${course.code}: ${item.title} — ${file?.name || ''}`);
    // A submission with neither text nor file no longer exists.
    if (!submission.text) {
      this.data.submissions = this.data.submissions.filter((s) => s.id !== submission.id);
      this.save();
      return {deleted: true, submission: null};
    }
    this.save();
    return {deleted: true, submission: this.#submissionView(submission, {withStudent: false})};
  }
  // Permission-checked download lookup. Returns metadata + absolute path.
  // Denials are 404 so file existence/metadata never leaks to outsiders.
  fileForDownload(user, fileId) {
    const file = this.#fileById(fileId);
    if (!file) fail('not_found', 404, 'الملف غير موجود.');
    const course = this.courseById(file.courseId);
    let allowed = false;
    if (course) {
      if (file.kind === 'lecture') {
        allowed = this.canView(user, course);
      } else if (file.kind === 'excuse') {
        // Excuse attachments are private: owner, course teacher, admin.
        allowed = user.role === 'admin' || this.isTeacher(user, course)
          || (user.role === 'student' && file.uploadedBy === user.id);
      } else {
        allowed = user.role === 'admin'
          || this.isTeacher(user, course)
          || (this.isAssistant(user, course)
            && this.#assistantStudentIds(user, course).has(file.uploadedBy))
          || (user.role === 'student' && file.uploadedBy === user.id && this.isEnrolled(user, course));
      }
    }
    if (!allowed) fail('not_found', 404, 'الملف غير موجود.');
    return {file, path: this.filesDir ? join(this.filesDir, file.id) : null};
  }

  // ---------- quizzes (phase 4) ----------
  // Policies (documented in README-AR):
  // - Server clock is authoritative. Attempt deadline = min(start+duration,
  //   closeAt). Expired in-progress attempts auto-submit on next access;
  //   answers after the deadline are rejected. A manual submit arriving
  //   within 5 seconds after the deadline is still accepted as manual.
  // - Best submitted attempt counts in the gradebook.
  // - Multiple-select: proportional credit,
  //   points * max(0, (correct picks - wrong picks) / total correct).
  // - Short answer: normalized (trim, case-fold, collapse spaces, strip
  //   Arabic diacritics/tatweel, unify alef/ya forms) exact match against
  //   the teacher's accepted answers.
  // - Results policies: immediate | after_close | hidden (teacher releases).
  //   Until results are visible, student payloads contain no correct
  //   answers, explanations or scores (including the gradebook).
  // - Once attempts exist, questions/points/settings lock; only extending
  //   closeAt, changing results policy/release and archiving remain, audited.
  //   Deleting a quiz with attempts soft-archives it instead.
  #quizById(id) { return this.data.quizzes.find((q) => q.id === id) || null; }
  #requireQuiz(id) {
    const quiz = this.#quizById(id);
    if (!quiz) fail('not_found', 404, 'الاختبار غير موجود.');
    return quiz;
  }
  #quizAttempts(quizId) { return this.data.quizAttempts.filter((a) => a.quizId === quizId); }
  #quizTotalPoints(quiz) {
    return round2(quiz.questions.reduce((sum, q) => sum + q.points, 0)
      + (quiz.randomSlots || []).reduce((sum, slot) => sum + slot.count * slot.points, 0));
  }
  #quizQuestionCount(quiz) {
    return quiz.questions.length + (quiz.randomSlots || []).reduce((sum, slot) => sum + slot.count, 0);
  }
  #attemptQuestions(quiz, attempt) {
    return Array.isArray(attempt?.questions) && attempt.questions.length
      ? attempt.questions : quiz.questions;
  }
  #resultsVisible(quiz) {
    if (quiz.resultsPolicy === 'immediate') return true;
    if (quiz.resultsPolicy === 'after_close') return this.clock() >= new Date(quiz.closeAt).getTime();
    return Boolean(quiz.resultsReleased); // hidden until teacher releases
  }
  #validateQuestions(rawQuestions, {allowEmpty = false} = {}) {
    if (!Array.isArray(rawQuestions) || (rawQuestions.length < 1 && !allowEmpty)) {
      fail('field', 400, 'أضف سؤالاً واحداً على الأقل إلى الاختبار (أو خانة سحب عشوائي من بنك الأسئلة).');
    }
    if (rawQuestions.length > 200) fail('field', 400, 'الحد الأقصى 200 سؤال في الاختبار الواحد.');
    const types = ['single', 'true_false', 'multi', 'short', 'essay'];
    return rawQuestions.map((raw, index) => {
      const label = `السؤال ${index + 1}`;
      const type = raw?.type;
      if (!types.includes(type)) fail('field', 400, `${label}: نوع السؤال غير صالح.`);
      const question = {
        id: typeof raw.id === 'string' && /^[0-9a-f-]{36}$/u.test(raw.id) ? raw.id : randomUUID(),
        type,
        text: cleanText(raw.text, {min: 1, max: 4000, label: `${label} — نص السؤال`}),
        points: cleanNumber(raw.points ?? 1, {min: 0.25, max: 1000, label: `${label} — العلامة`}),
        choices: [],
        acceptedAnswers: [],
        explanation: cleanText(raw.explanation ?? '', {max: 2000, label: `${label} — شرح الإجابة`}),
        ...(typeof raw.bankQuestionId === 'string' && /^[0-9a-f-]{36}$/u.test(raw.bankQuestionId)
          ? {bankQuestionId: raw.bankQuestionId} : {}),
      };
      if (type === 'true_false') {
        const correctIsTrue = raw.correctIsTrue === true
          || (Array.isArray(raw.choices) && raw.choices.find((c) => c?.correct)?.text === 'صح');
        question.choices = [
          {id: randomUUID(), text: 'صح', correct: correctIsTrue},
          {id: randomUUID(), text: 'خطأ', correct: !correctIsTrue},
        ];
        if (raw.correctIsTrue === undefined && !Array.isArray(raw.choices)) {
          fail('field', 400, `${label}: حدّد إن كانت العبارة صحيحة أم خاطئة.`);
        }
      } else if (type === 'single' || type === 'multi') {
        if (!Array.isArray(raw.choices) || raw.choices.length < 2 || raw.choices.length > 10) {
          fail('field', 400, `${label}: أضف خيارين على الأقل (10 كحد أقصى).`);
        }
        question.choices = raw.choices.map((choice, choiceIndex) => ({
          id: typeof choice?.id === 'string' && /^[0-9a-f-]{36}$/u.test(choice.id) ? choice.id : randomUUID(),
          text: cleanText(choice?.text, {min: 1, max: 1000, label: `${label} — الخيار ${choiceIndex + 1}`}),
          correct: choice?.correct === true,
        }));
        const correctCount = question.choices.filter((c) => c.correct).length;
        if (type === 'single' && correctCount !== 1) {
          fail('field', 400, `${label}: سؤال الاختيار الواحد يحتاج إجابة صحيحة واحدة بالضبط.`);
        }
        if (type === 'multi' && correctCount < 1) {
          fail('field', 400, `${label}: حدّد إجابة صحيحة واحدة على الأقل.`);
        }
      } else if (type === 'short') {
        const accepted = Array.isArray(raw.acceptedAnswers)
          ? raw.acceptedAnswers
          : String(raw.acceptedAnswers ?? '').split(/\n+/u);
        question.acceptedAnswers = [...new Set(accepted
          .map((a) => cleanText(a, {max: 500, label: `${label} — إجابة مقبولة`}))
          .filter(Boolean))].slice(0, 20);
        if (!question.acceptedAnswers.length) {
          fail('field', 400, `${label}: أضف إجابة مقبولة واحدة على الأقل للتصحيح التلقائي.`);
        }
      }
      return question;
    });
  }
  #validateQuizFields(input, existing = {}) {
    const pick = (key, fallback) => (input[key] !== undefined ? input[key] : (existing[key] ?? fallback));
    const openAt = cleanDueDate(pick('openAt'));
    const closeAt = cleanDueDate(pick('closeAt'));
    if (new Date(closeAt).getTime() <= new Date(openAt).getTime()) {
      fail('field', 400, 'موعد إغلاق الاختبار يجب أن يكون بعد موعد فتحه.');
    }
    const attemptsAllowed = cleanNumber(pick('attemptsAllowed', 1),
      {min: 0, max: 5, integer: true, label: 'عدد المحاولات المسموحة (0 يعني غير محدود)'});
    const resultsPolicy = pick('resultsPolicy', 'immediate');
    if (!['immediate', 'after_close', 'hidden'].includes(resultsPolicy)) {
      fail('field', 400, 'سياسة إظهار النتائج غير صالحة.');
    }
    return {
      title: cleanText(pick('title'), {min: 2, max: 160, label: 'عنوان الاختبار'}),
      description: cleanText(pick('description', ''), {max: 5000, label: 'تعليمات الاختبار'}),
      openAt, closeAt,
      durationMinutes: cleanNumber(pick('durationMinutes', 60),
        {min: 1, max: 1440, integer: true, label: 'مدة الاختبار بالدقائق'}),
      attemptsAllowed,
      shuffleQuestions: pick('shuffleQuestions', false) === true,
      shuffleChoices: pick('shuffleChoices', false) === true,
      resultsPolicy,
    };
  }
  // ---------- question bank (phase 8) ----------
  // Co-teachers of a course share its bank (view/use/edit, audited); other
  // teachers and students have no access and never see correct answers.
  // Admin is read-only oversight. Fixed bank questions enter a quiz as
  // snapshot copies; random slots freeze their eligible pool at publish
  // time and each attempt snapshots its drawn questions, so bank edits or
  // deletes afterwards never change a published quiz or an attempt.
  static DIFFICULTY_LABEL = {easy: 'سهل', medium: 'متوسط', hard: 'صعب'};
  #categoryById(id) { return this.data.questionCategories.find((c) => c.id === id) || null; }
  #bankQuestionById(id) { return this.data.bankQuestions.find((q) => q.id === id) || null; }
  #requireBankRead(user, course) {
    if (user.role !== 'admin' && !this.isTeacher(user, course)) {
      fail('forbidden', 403, 'بنك الأسئلة لدكاترة هذا المقرر وللأدمن (اطّلاع) فقط.');
    }
  }
  #requireBankWrite(actor, course) {
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
  }
  #categoryPath(category) {
    if (!category) return 'دون تصنيف';
    const parent = category.parentId ? this.#categoryById(category.parentId) : null;
    return parent ? `${parent.name} / ${category.name}` : category.name;
  }
  #bankStats(questionId) {
    let quizUses = 0;
    for (const quiz of this.data.quizzes) {
      if (quiz.questions.some((q) => q.bankQuestionId === questionId)) quizUses++;
      else if ((quiz.randomSlots || []).some((slot) =>
        (slot.poolSnapshot || []).some((q) => q.bankQuestionId === questionId))) quizUses++;
    }
    let drawn = 0; let scored = 0; let percentSum = 0; let full = 0; let lastUsedAt = null;
    for (const attempt of this.data.quizAttempts) {
      for (const q of attempt.questions || []) {
        if (q.bankQuestionId !== questionId) continue;
        drawn++;
        const at = attempt.submittedAt || attempt.startedAt;
        if (!lastUsedAt || at > lastUsedAt) lastUsedAt = at;
        const score = attempt.scores?.[q.id]?.score;
        if (attempt.status === 'submitted' && score !== null && score !== undefined && q.points > 0) {
          scored++;
          percentSum += (score / q.points) * 100;
          if (score >= q.points) full++;
        }
      }
    }
    return {
      quizUses, timesDrawn: drawn,
      averagePercent: scored ? round2(percentSum / scored) : null,
      percentFullCredit: scored ? round2((full / scored) * 100) : null,
      lastUsedAt,
    };
  }
  #bankQuestionView(q) {
    return {
      id: q.id, courseId: q.courseId, categoryId: q.categoryId || null,
      categoryName: this.#categoryPath(q.categoryId ? this.#categoryById(q.categoryId) : null),
      type: q.type, text: q.text, points: q.points,
      choices: q.choices.map((c) => ({...c})),
      acceptedAnswers: [...q.acceptedAnswers], explanation: q.explanation,
      difficulty: q.difficulty, difficultyLabel: LmsStore.DIFFICULTY_LABEL[q.difficulty],
      tags: [...q.tags], archived: Boolean(q.archived),
      createdBy: q.createdBy, createdByName: this.#userName(q.createdBy),
      createdAt: q.createdAt, updatedAt: q.updatedAt,
      stats: this.#bankStats(q.id),
    };
  }
  listQuestionBank(user, courseId, filters = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankRead(user, course);
    const q = String(filters.q || '').trim().toLowerCase();
    const questions = this.data.bankQuestions
      .filter((item) => item.courseId === course.id)
      .filter((item) => filters.includeArchived === true || filters.includeArchived === '1' || !item.archived)
      .filter((item) => !filters.categoryId || item.categoryId === filters.categoryId
        || this.#categoryById(item.categoryId)?.parentId === filters.categoryId)
      .filter((item) => !filters.type || item.type === filters.type)
      .filter((item) => !filters.difficulty || item.difficulty === filters.difficulty)
      .filter((item) => !filters.tag || item.tags.includes(String(filters.tag).trim()))
      .filter((item) => !q || item.text.toLowerCase().includes(q)
        || item.tags.some((tag) => tag.toLowerCase().includes(q)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((item) => this.#bankQuestionView(item));
    const categories = this.data.questionCategories
      .filter((c) => c.courseId === course.id)
      .sort((a, b) => this.#categoryPath(a).localeCompare(this.#categoryPath(b), 'ar'))
      .map((c) => ({
        id: c.id, name: c.name, parentId: c.parentId || null,
        path: this.#categoryPath(c),
        questionCount: this.data.bankQuestions.filter((item) =>
          item.courseId === course.id && !item.archived
          && (item.categoryId === c.id || this.#categoryById(item.categoryId)?.parentId === c.id)).length,
        createdAt: c.createdAt, updatedAt: c.updatedAt,
      }));
    return {
      course: this.courseSummary(user, course), categories, questions,
      totalQuestions: this.data.bankQuestions.filter((item) => item.courseId === course.id && !item.archived).length,
      readOnly: user.role === 'admin' || course.status === 'archived',
      myCourses: user.role === 'teacher'
        ? this.data.courses.filter((c) => c.id !== course.id && this.isTeacher(user, c))
          .map((c) => ({id: c.id, code: c.code, titleAr: c.titleAr}))
        : [],
    };
  }
  createQuestionCategory(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankWrite(actor, course);
    const name = cleanText(input.name, {min: 1, max: 80, label: 'اسم التصنيف'});
    let parentId = input.parentId || null;
    if (parentId) {
      const parent = this.#categoryById(parentId);
      if (!parent || parent.courseId !== course.id) fail('not_found', 404, 'التصنيف الأب غير موجود في هذا المقرر.');
      if (parent.parentId) fail('field', 400, 'التصنيفات الفرعية بمستوى واحد فقط.');
    }
    const duplicate = this.data.questionCategories.some((c) => c.courseId === course.id
      && (c.parentId || null) === parentId
      && this.#normalizeShortAnswer(c.name) === this.#normalizeShortAnswer(name));
    if (duplicate) fail('duplicate', 409, `يوجد تصنيف باسم «${name}» في هذا المستوى من بنك أسئلة المقرر.`);
    const category = {
      id: randomUUID(), courseId: course.id, name, parentId,
      createdBy: actor.id, createdAt: this.now(), updatedAt: this.now(),
    };
    this.data.questionCategories.push(category);
    this.log('qbank.category.create', actor, `${course.code}: ${this.#categoryPath(category)}`);
    this.save();
    return {id: category.id, name, parentId, path: this.#categoryPath(category)};
  }
  updateQuestionCategory(actor, categoryId, patch = {}) {
    const category = this.#categoryById(categoryId);
    if (!category) fail('not_found', 404, 'التصنيف غير موجود.');
    const course = this.#requireCourse(category.courseId);
    this.#requireBankWrite(actor, course);
    if (patch.name !== undefined) {
      const name = cleanText(patch.name, {min: 1, max: 80, label: 'اسم التصنيف'});
      const duplicate = this.data.questionCategories.some((c) => c.id !== category.id
        && c.courseId === course.id && (c.parentId || null) === (category.parentId || null)
        && this.#normalizeShortAnswer(c.name) === this.#normalizeShortAnswer(name));
      if (duplicate) fail('duplicate', 409, `يوجد تصنيف باسم «${name}» في هذا المستوى.`);
      category.name = name;
    }
    category.updatedAt = this.now();
    this.log('qbank.category.update', actor, `${course.code}: ${this.#categoryPath(category)}`);
    this.save();
    return {id: category.id, name: category.name, parentId: category.parentId, path: this.#categoryPath(category)};
  }
  deleteQuestionCategory(actor, categoryId, input = {}) {
    const category = this.#categoryById(categoryId);
    if (!category) fail('not_found', 404, 'التصنيف غير موجود.');
    const course = this.#requireCourse(category.courseId);
    this.#requireBankWrite(actor, course);
    const children = this.data.questionCategories.filter((c) => c.parentId === category.id);
    if (children.length) fail('field', 409, 'احذف التصنيفات الفرعية أو انقلها قبل حذف هذا التصنيف.');
    const inside = this.data.bankQuestions.filter((q) => q.courseId === course.id && q.categoryId === category.id);
    if (inside.length && input.moveToCategoryId === undefined) {
      fail('field', 409,
        `في هذا التصنيف ${inside.length} سؤال. اختر تصنيفاً لنقل الأسئلة إليه (أو «دون تصنيف») ثم احذف.`);
    }
    if (inside.length) {
      const targetId = input.moveToCategoryId || null;
      if (targetId) {
        const target = this.#categoryById(targetId);
        if (!target || target.courseId !== course.id || target.id === category.id) {
          fail('not_found', 404, 'تصنيف النقل غير موجود في هذا المقرر.');
        }
      }
      for (const q of inside) { q.categoryId = targetId; q.updatedAt = this.now(); }
    }
    this.data.questionCategories = this.data.questionCategories.filter((c) => c.id !== category.id);
    this.log('qbank.category.delete', actor, `${course.code}: ${category.name}`);
    this.save();
    return {deleted: true, id: category.id, movedQuestions: inside.length};
  }
  #validateBankMeta(input, course, existing = {}) {
    const pick = (key, fallback) => (input[key] !== undefined ? input[key] : (existing[key] ?? fallback));
    const categoryId = pick('categoryId', null) || null;
    if (categoryId) {
      const category = this.#categoryById(categoryId);
      if (!category || category.courseId !== course.id) {
        fail('not_found', 404, 'تصنيف السؤال غير موجود في بنك هذا المقرر.');
      }
    }
    const difficulty = pick('difficulty', 'medium');
    if (!LmsStore.DIFFICULTY_LABEL[difficulty]) {
      fail('field', 400, 'صعوبة السؤال يجب أن تكون: سهل أو متوسط أو صعب.');
    }
    const rawTags = Array.isArray(pick('tags', []))
      ? pick('tags', []) : String(pick('tags', '')).split(/[,،]/u);
    const tags = [...new Set(rawTags.map((tag) =>
      cleanText(tag, {max: 40, label: 'وسم السؤال'})).filter(Boolean))].slice(0, 10);
    return {categoryId, difficulty, tags};
  }
  #normalizedQuestionText(text) {
    return this.#normalizeShortAnswer(text).replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/gu, ' ').trim();
  }
  #duplicateBankQuestion(courseId, text, excludeId = null) {
    const wanted = this.#normalizedQuestionText(text);
    if (!wanted) return null;
    return this.data.bankQuestions.find((q) => q.courseId === courseId && q.id !== excludeId
      && !q.archived && this.#normalizedQuestionText(q.text) === wanted) || null;
  }
  createBankQuestion(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankWrite(actor, course);
    const [base] = this.#validateQuestions([{...input, points: input.points ?? 1}]);
    const meta = this.#validateBankMeta(input, course);
    const duplicate = this.#duplicateBankQuestion(course.id, base.text);
    if (duplicate && input.allowDuplicate !== true) {
      fail('duplicate_question', 409,
        `يوجد سؤال شبه مطابق في بنك هذا المقرر: «${duplicate.text.slice(0, 120)}». `
        + 'عدّل النص أو أكّد الحفظ رغم التكرار.');
    }
    const question = {
      ...base, id: randomUUID(), courseId: course.id, ...meta, archived: false,
      createdBy: actor.id, createdAt: this.now(), updatedAt: this.now(),
    };
    delete question.bankQuestionId;
    this.data.bankQuestions.push(question);
    this.log('qbank.question.create', actor, `${course.code}: ${question.text.slice(0, 80)}`);
    this.save();
    return this.#bankQuestionView(question);
  }
  #requireBankQuestion(id) {
    const question = this.#bankQuestionById(id);
    if (!question) fail('not_found', 404, 'سؤال البنك غير موجود.');
    return question;
  }
  updateBankQuestion(actor, questionId, patch = {}) {
    const existing = this.#requireBankQuestion(questionId);
    const course = this.#requireCourse(existing.courseId);
    this.#requireBankWrite(actor, course);
    const [base] = this.#validateQuestions([{...existing, ...patch, id: existing.id}]);
    const meta = this.#validateBankMeta(patch, course, existing);
    const duplicate = this.#normalizedQuestionText(base.text)
      === this.#normalizedQuestionText(existing.text)
      ? null : this.#duplicateBankQuestion(course.id, base.text, existing.id);
    if (duplicate && patch.allowDuplicate !== true) {
      fail('duplicate_question', 409,
        `يوجد سؤال شبه مطابق في بنك هذا المقرر: «${duplicate.text.slice(0, 120)}». أكّد الحفظ رغم التكرار إن قصدته.`);
    }
    Object.assign(existing, base, meta, {
      id: existing.id, courseId: course.id,
      archived: patch.archived === undefined ? existing.archived : patch.archived === true,
      updatedAt: this.now(),
    });
    delete existing.bankQuestionId;
    this.log('qbank.question.update', actor, `${course.code}: ${existing.text.slice(0, 80)}`);
    this.save();
    return this.#bankQuestionView(existing);
  }
  duplicateBankQuestion(actor, questionId) {
    const existing = this.#requireBankQuestion(questionId);
    const course = this.#requireCourse(existing.courseId);
    this.#requireBankWrite(actor, course);
    const copy = JSON.parse(JSON.stringify(existing));
    copy.id = randomUUID();
    copy.text = `${existing.text} (نسخة)`.slice(0, 4000);
    copy.archived = false;
    copy.createdBy = actor.id;
    copy.createdAt = this.now();
    copy.updatedAt = this.now();
    for (const choice of copy.choices) choice.id = randomUUID();
    this.data.bankQuestions.push(copy);
    this.log('qbank.question.duplicate', actor, `${course.code}: ${existing.text.slice(0, 80)}`);
    this.save();
    return this.#bankQuestionView(copy);
  }
  deleteBankQuestion(actor, questionId) {
    const existing = this.#requireBankQuestion(questionId);
    const course = this.#requireCourse(existing.courseId);
    this.#requireBankWrite(actor, course);
    // Safe for history: quizzes/attempts hold snapshots, never references
    // that need the bank row. Usage stats keep counting drawn snapshots.
    this.data.bankQuestions = this.data.bankQuestions.filter((q) => q.id !== existing.id);
    this.log('qbank.question.delete', actor, `${course.code}: ${existing.text.slice(0, 80)}`);
    this.save();
    return {deleted: true, id: existing.id};
  }
  bulkBankQuestions(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankWrite(actor, course);
    const ids = Array.isArray(input.ids) ? [...new Set(input.ids)].slice(0, 500) : [];
    if (!ids.length) fail('field', 400, 'اختر سؤالاً واحداً على الأقل من البنك.');
    const targets = ids.map((id) => this.#bankQuestionById(id))
      .filter((q) => q && q.courseId === course.id);
    if (targets.length !== ids.length) fail('not_found', 404, 'بعض الأسئلة المختارة غير موجودة في بنك هذا المقرر.');
    const action = input.action;
    if (action === 'delete') {
      const remove = new Set(ids);
      this.data.bankQuestions = this.data.bankQuestions.filter((q) => !remove.has(q.id));
    } else if (action === 'archive' || action === 'unarchive') {
      for (const q of targets) { q.archived = action === 'archive'; q.updatedAt = this.now(); }
    } else if (action === 'move') {
      const categoryId = input.categoryId || null;
      if (categoryId) {
        const category = this.#categoryById(categoryId);
        if (!category || category.courseId !== course.id) fail('not_found', 404, 'تصنيف النقل غير موجود في هذا المقرر.');
      }
      for (const q of targets) { q.categoryId = categoryId; q.updatedAt = this.now(); }
    } else {
      fail('field', 400, 'إجراء جماعي غير صالح.');
    }
    this.log(`qbank.bulk.${action}`, actor, `${course.code}: ${targets.length} سؤال`);
    this.save();
    return {action, affected: targets.length};
  }
  copyBankQuestionToCourse(actor, questionId, input = {}) {
    const existing = this.#requireBankQuestion(questionId);
    const source = this.#requireCourse(existing.courseId);
    this.#requireBankWrite(actor, source);
    const target = this.#requireCourse(input.targetCourseId);
    this.#requireBankWrite(actor, target);
    const categoryId = input.categoryId || null;
    if (categoryId) {
      const category = this.#categoryById(categoryId);
      if (!category || category.courseId !== target.id) fail('not_found', 404, 'التصنيف الهدف غير موجود في المقرر الهدف.');
    }
    const duplicate = this.#duplicateBankQuestion(target.id, existing.text);
    if (duplicate && input.allowDuplicate !== true) {
      fail('duplicate_question', 409, 'يوجد سؤال شبه مطابق في بنك المقرر الهدف. أكّد النسخ رغم التكرار إن قصدته.');
    }
    const copy = JSON.parse(JSON.stringify(existing));
    copy.id = randomUUID();
    copy.courseId = target.id;
    copy.categoryId = categoryId;
    copy.archived = false;
    copy.createdBy = actor.id;
    copy.createdAt = this.now();
    copy.updatedAt = this.now();
    for (const choice of copy.choices) choice.id = randomUUID();
    this.data.bankQuestions.push(copy);
    this.log('qbank.question.copy-course', actor, `${source.code} ← ${target.code}: ${existing.text.slice(0, 60)}`);
    this.save();
    return this.#bankQuestionView(copy);
  }
  copyQuizToBank(actor, quizId, input = {}) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    this.#requireBankWrite(actor, course);
    const categoryId = input.categoryId || null;
    if (categoryId) {
      const category = this.#categoryById(categoryId);
      if (!category || category.courseId !== course.id) fail('not_found', 404, 'تصنيف البنك غير موجود في هذا المقرر.');
    }
    const wanted = Array.isArray(input.questionIds) && input.questionIds.length
      ? quiz.questions.filter((q) => input.questionIds.includes(q.id)) : quiz.questions;
    if (!wanted.length) fail('field', 400, 'لا أسئلة مختارة للنسخ إلى البنك.');
    const report = {created: 0, skippedDuplicates: 0, questions: []};
    for (const source of wanted) {
      if (input.skipDuplicates !== false && this.#duplicateBankQuestion(course.id, source.text)) {
        report.skippedDuplicates++;
        continue;
      }
      const copy = JSON.parse(JSON.stringify(source));
      const bankQuestion = {
        ...copy, id: randomUUID(), courseId: course.id, categoryId,
        difficulty: LmsStore.DIFFICULTY_LABEL[input.difficulty] ? input.difficulty : 'medium',
        tags: [], archived: false, createdBy: actor.id,
        createdAt: this.now(), updatedAt: this.now(),
      };
      delete bankQuestion.bankQuestionId;
      for (const choice of bankQuestion.choices) choice.id = randomUUID();
      this.data.bankQuestions.push(bankQuestion);
      report.created++;
      report.questions.push(this.#bankQuestionView(bankQuestion));
    }
    this.log('qbank.copy-quiz', actor,
      `${course.code}: ${quiz.title} ← ${report.created} سؤال (تخطّي ${report.skippedDuplicates} مكرر)`);
    this.save();
    return report;
  }
  #eligibleBankQuestions(courseId, slot) {
    return this.data.bankQuestions.filter((q) => q.courseId === courseId && !q.archived
      && (!slot.categoryId || q.categoryId === slot.categoryId
        || this.#categoryById(q.categoryId)?.parentId === slot.categoryId)
      && (!slot.difficulty || q.difficulty === slot.difficulty)
      && (!slot.type || q.type === slot.type));
  }
  #validateRandomSlots(course, rawSlots, {publishing = false} = {}) {
    if (rawSlots === undefined || rawSlots === null) return [];
    if (!Array.isArray(rawSlots) || rawSlots.length > 20) {
      fail('field', 400, 'خانات السحب العشوائي يجب أن تكون قائمة بحد أقصى 20 خانة.');
    }
    return rawSlots.map((raw, index) => {
      const label = `خانة السحب ${index + 1}`;
      const categoryId = raw?.categoryId || null;
      let category = null;
      if (categoryId) {
        category = this.#categoryById(categoryId);
        if (!category || category.courseId !== course.id) {
          fail('not_found', 404, `${label}: التصنيف غير موجود في بنك هذا المقرر.`);
        }
      }
      const difficulty = raw?.difficulty || null;
      if (difficulty && !LmsStore.DIFFICULTY_LABEL[difficulty]) {
        fail('field', 400, `${label}: صعوبة غير صالحة.`);
      }
      const type = raw?.type || null;
      if (type && !['single', 'true_false', 'multi', 'short', 'essay'].includes(type)) {
        fail('field', 400, `${label}: نوع سؤال غير صالح.`);
      }
      const slot = {
        id: typeof raw?.id === 'string' && /^[0-9a-f-]{36}$/u.test(raw.id) ? raw.id : randomUUID(),
        categoryId, difficulty, type,
        count: cleanNumber(raw?.count, {min: 1, max: 50, integer: true, label: `${label} — عدد الأسئلة المسحوبة`}),
        points: cleanNumber(raw?.points ?? 1, {min: 0.25, max: 1000, label: `${label} — علامة كل سؤال`}),
      };
      const pool = this.#eligibleBankQuestions(course.id, slot);
      slot.poolSize = pool.length;
      slot.noRandomness = pool.length === slot.count;
      if (publishing) {
        if (pool.length < slot.count) {
          fail('qbank_pool_small', 409,
            `${label}: تصنيف «${category ? this.#categoryPath(category) : 'كل بنك الأسئلة'}»`
            + `${difficulty ? ` (${LmsStore.DIFFICULTY_LABEL[difficulty]})` : ''} فيه ${pool.length} سؤال مؤهل فقط،`
            + ` والمطلوب سحب ${slot.count}. أضف أسئلة إلى البنك أو قلّل العدد قبل النشر.`);
        }
        // Freeze the eligible pool at publish: later bank edits/deletes
        // must not change what this published quiz can draw.
        slot.poolSnapshot = pool.map((q) => ({
          id: q.id, bankQuestionId: q.id, type: q.type, text: q.text,
          points: slot.points,
          choices: q.choices.map((c) => ({...c})),
          acceptedAnswers: [...q.acceptedAnswers], explanation: q.explanation,
          categoryId: q.categoryId || null,
          categoryName: this.#categoryPath(q.categoryId ? this.#categoryById(q.categoryId) : null),
          difficulty: q.difficulty,
        }));
      }
      return slot;
    });
  }
  #randomSlotView(slot) {
    return {
      id: slot.id, categoryId: slot.categoryId || null,
      categoryName: slot.categoryId
        ? this.#categoryPath(this.#categoryById(slot.categoryId)) : 'كل بنك الأسئلة',
      difficulty: slot.difficulty || null, type: slot.type || null,
      count: slot.count, points: slot.points,
      poolSize: slot.poolSnapshot?.length ?? slot.poolSize ?? null,
      noRandomness: Boolean(slot.noRandomness),
    };
  }
  // ---------- question bank import/export (phase 8) ----------
  // GIFT (Moodle) covers single/TF/multi/short/essay; Masar points,
  // difficulty and tags ride in a `// masar:` comment so a Masar→GIFT→
  // Masar round-trip keeps them, while plain Moodle GIFT imports cleanly
  // with defaults. JSON is the full-fidelity Masar format.
  #giftEscape(text) {
    return String(text ?? '').replace(/\\/g, '\\\\')
      .replace(/([~=#{}:])/g, '\\$1').replace(/\r?\n/g, '\\n');
  }
  #giftUnescape(text) {
    return String(text ?? '')
      .replace(/\\n/g, '\n').replace(/\\([~=#{}:\\])/g, '$1').trim();
  }
  #giftQuestion(q) {
    const title = this.#giftEscape(q.text.replace(/\s+/gu, ' ').slice(0, 60));
    const meta = `// masar: points=${q.points} difficulty=${q.difficulty}`
      + `${q.tags.length ? ` tags=${q.tags.join(',')}` : ''}`;
    const feedback = q.explanation ? ` ####${this.#giftEscape(q.explanation)}` : '';
    let body;
    if (q.type === 'true_false') {
      body = `{${q.choices.find((c) => c.correct)?.text === 'صح' ? 'TRUE' : 'FALSE'}${feedback}}`;
    } else if (q.type === 'essay') {
      body = `{${feedback.trim()}}`;
    } else if (q.type === 'short') {
      body = `{${q.acceptedAnswers.map((a) => `=${this.#giftEscape(a)}`).join(' ')}${feedback}}`;
    } else if (q.type === 'single') {
      body = `{${q.choices.map((c) => `${c.correct ? '=' : '~'}${this.#giftEscape(c.text)}`).join(' ')}${feedback}}`;
    } else { // multi: Moodle partial-credit weights
      const correct = q.choices.filter((c) => c.correct);
      const wrong = q.choices.filter((c) => !c.correct);
      let assigned = 0;
      const parts = q.choices.map((c) => {
        if (!c.correct) return `~%-${wrong.length ? Math.round(100 / wrong.length) : 100}%${this.#giftEscape(c.text)}`;
        const isLast = c === correct.at(-1);
        const weight = isLast ? 100 - assigned : Math.round(100 / correct.length);
        assigned += weight;
        return `~%${weight}%${this.#giftEscape(c.text)}`;
      });
      body = `{${parts.join(' ')}${feedback}}`;
    }
    return `${meta}\n::${title}::${this.#giftEscape(q.text)} ${body}`;
  }
  exportQuestionBank(user, courseId, {format = 'gift', categoryId = null} = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankRead(user, course);
    let questions = this.data.bankQuestions.filter((q) => q.courseId === course.id && !q.archived);
    if (categoryId) {
      const category = this.#categoryById(categoryId);
      if (!category || category.courseId !== course.id) fail('not_found', 404, 'التصنيف غير موجود في هذا المقرر.');
      questions = questions.filter((q) => q.categoryId === categoryId
        || this.#categoryById(q.categoryId)?.parentId === categoryId);
    }
    const stamp = this.now().slice(0, 10);
    if (format === 'json') {
      const usedCategoryIds = new Set(questions.map((q) => q.categoryId).filter(Boolean));
      const categories = this.data.questionCategories
        .filter((c) => c.courseId === course.id
          && (!categoryId || usedCategoryIds.has(c.id) || c.id === categoryId
            || usedCategoryIds.has(this.data.questionCategories.find((x) => x.parentId === c.id)?.id)))
        .map((c) => ({name: c.name, parentName: c.parentId ? this.#categoryById(c.parentId)?.name || null : null}));
      return {
        filename: `masar-qbank-${course.code.replace(/\s+/gu, '-')}-${stamp}.json`,
        contentType: 'application/json; charset=utf-8',
        text: JSON.stringify({
          format: 'masar-qbank', version: 1, courseCode: course.code, exportedAt: this.now(),
          categories,
          questions: questions.map((q) => ({
            type: q.type, text: q.text, points: q.points,
            choices: q.choices.map((c) => ({text: c.text, correct: c.correct})),
            acceptedAnswers: [...q.acceptedAnswers], explanation: q.explanation,
            categoryPath: q.categoryId ? this.#categoryPath(this.#categoryById(q.categoryId)) : null,
            difficulty: q.difficulty, tags: [...q.tags],
          })),
        }, null, 2),
      };
    }
    if (format !== 'gift') fail('field', 400, 'صيغة التصدير يجب أن تكون gift أو json.');
    const byCategory = new Map();
    for (const q of questions) {
      const key = q.categoryId || '';
      if (!byCategory.has(key)) byCategory.set(key, []);
      byCategory.get(key).push(q);
    }
    const chunks = [`// Masar Campus question bank — ${course.code} ${course.titleAr} — ${stamp}`];
    for (const [key, list] of [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (key) chunks.push(`$CATEGORY: ${this.#categoryPath(this.#categoryById(key)).replace(/\//g, '/')}`);
      for (const q of list) chunks.push(this.#giftQuestion(q));
    }
    return {
      filename: `masar-qbank-${course.code.replace(/\s+/gu, '-')}-${stamp}.gift.txt`,
      contentType: 'text/plain; charset=utf-8',
      text: `${chunks.join('\n\n')}\n`,
    };
  }
  #parseGift(text) {
    const parsed = [];
    const errors = [];
    let categoryPath = null;
    let meta = {};
    let rest = String(text).replace(/^\uFEFF/u, '');
    let index = 0;
    const unescapedIndexOf = (haystack, needle, from = 0) => {
      for (let i = from; i < haystack.length; i++) {
        if (haystack[i] === needle && haystack[i - 1] !== '\\') return i;
      }
      return -1;
    };
    while (rest.trim()) {
      // Skip blank lines, comments and category directives between questions.
      const lines = rest.split('\n');
      let consumed = 0;
      let skipping = true;
      while (skipping && consumed < lines.length) {
        const line = lines[consumed].trim();
        if (!line) { consumed++; continue; }
        if (line.startsWith('//')) {
          const m = line.match(/masar:\s*points=([\d.]+)(?:\s+difficulty=(easy|medium|hard))?(?:\s+tags=(.+))?$/u);
          if (m) {
            meta = {
              points: Number(m[1]) || 1,
              difficulty: m[2] || 'medium',
              tags: m[3] ? m[3].split(',').map((t) => t.trim()).filter(Boolean) : [],
            };
          }
          consumed++; continue;
        }
        if (line.startsWith('$CATEGORY:')) {
          categoryPath = line.slice('$CATEGORY:'.length).trim() || null;
          consumed++; continue;
        }
        skipping = false;
      }
      rest = lines.slice(consumed).join('\n');
      if (!rest.trim()) break;
      index++;
      const open = unescapedIndexOf(rest, '{');
      const close = open === -1 ? -1 : unescapedIndexOf(rest, '}', open + 1);
      if (open === -1 || close === -1) {
        errors.push({index, reason: 'لا توجد إجابات بين قوسين { } بصيغة GIFT.', excerpt: rest.trim().slice(0, 120)});
        break;
      }
      const before = rest.slice(0, open).trim();
      const inside = rest.slice(open + 1, close);
      rest = rest.slice(close + 1);
      try {
        let questionText = before;
        const titleMatch = questionText.match(/^::([\s\S]*?)::([\s\S]*)$/u);
        if (titleMatch) questionText = titleMatch[2].trim();
        // Optional Moodle format tag like [html] / [moodle] before text.
        questionText = questionText.replace(/^\[(html|moodle|plain|markdown)\]\s*/iu, '');
        questionText = this.#giftUnescape(questionText);
        if (!questionText) throw new Error('نص السؤال فارغ.');
        const [answersPart, ...feedbackParts] = inside.split('####');
        const explanation = feedbackParts.length ? this.#giftUnescape(feedbackParts.join('####')) : '';
        const answers = answersPart.trim();
        const base = {
          text: questionText, explanation,
          points: meta.points || 1, difficulty: meta.difficulty || 'medium',
          tags: meta.tags || [], categoryPath,
        };
        if (!answers) {
          parsed.push({...base, type: 'essay', choices: [], acceptedAnswers: []});
        } else if (/^(TRUE|FALSE|T|F)$/iu.test(answers)) {
          parsed.push({...base, type: 'true_false', correctIsTrue: /^(TRUE|T)$/iu.test(answers), choices: [], acceptedAnswers: []});
        } else {
          const segments = [];
          let current = null;
          for (let i = 0; i < answers.length; i++) {
            const ch = answers[i];
            if ((ch === '=' || ch === '~') && answers[i - 1] !== '\\') {
              if (current) segments.push(current);
              current = {marker: ch, raw: ''};
            } else if (current) current.raw += ch;
            else if (ch.trim()) throw new Error('نص قبل أول إجابة داخل القوسين.');
          }
          if (current) segments.push(current);
          if (!segments.length) throw new Error('لا إجابات داخل القوسين.');
          const choices = segments.map((segment) => {
            let raw = segment.raw.trim();
            let weight = null;
            const weightMatch = raw.match(/^%(-?[\d.]+)%\s*/u);
            if (weightMatch) { weight = Number(weightMatch[1]); raw = raw.slice(weightMatch[0].length); }
            const hash = unescapedIndexOf(raw, '#');
            if (hash !== -1) raw = raw.slice(0, hash);
            return {marker: segment.marker, weight, text: this.#giftUnescape(raw)};
          });
          if (choices.some((c) => !c.text)) throw new Error('إحدى الإجابات فارغة.');
          const hasWeights = choices.some((c) => c.weight !== null);
          if (!hasWeights && choices.every((c) => c.marker === '=')) {
            parsed.push({...base, type: 'short', choices: [], acceptedAnswers: choices.map((c) => c.text)});
          } else if (hasWeights) {
            const mapped = choices.map((c) => ({text: c.text, correct: (c.weight ?? 0) > 0}));
            if (!mapped.some((c) => c.correct)) throw new Error('لا إجابة بوزن موجب في سؤال الأوزان.');
            parsed.push({...base, type: 'multi', choices: mapped, acceptedAnswers: []});
          } else {
            const mapped = choices.map((c) => ({text: c.text, correct: c.marker === '='}));
            const correctCount = mapped.filter((c) => c.correct).length;
            if (correctCount !== 1) {
              throw new Error('سؤال الاختيار يحتاج إجابة صحيحة واحدة بعلامة = وبقية الخيارات بـ ~.');
            }
            parsed.push({...base, type: 'single', choices: mapped, acceptedAnswers: []});
          }
        }
      } catch (err) {
        errors.push({index, reason: err.message, excerpt: before.slice(0, 120)});
      }
      meta = {};
      if (index > 500) {
        errors.push({index, reason: 'تجاوز الاستيراد حد 500 سؤال في المرة الواحدة.', excerpt: ''});
        break;
      }
    }
    return {parsed: parsed.slice(0, 500), errors};
  }
  #ensureCategoryPath(course, pathName, actor) {
    if (!pathName) return null;
    const parts = String(pathName).split('/').map((x) => x.trim()).filter(Boolean).slice(0, 2);
    let parentId = null;
    let current = null;
    for (const name of parts) {
      current = this.data.questionCategories.find((c) => c.courseId === course.id
        && (c.parentId || null) === parentId
        && this.#normalizeShortAnswer(c.name) === this.#normalizeShortAnswer(name));
      if (!current) {
        current = {
          id: randomUUID(), courseId: course.id, name: name.slice(0, 80), parentId,
          createdBy: actor.id, createdAt: this.now(), updatedAt: this.now(),
        };
        this.data.questionCategories.push(current);
      }
      parentId = current.id;
    }
    return current?.id || null;
  }
  importQuestionBank(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireBankWrite(actor, course);
    const format = input.format === 'json' ? 'json' : 'gift';
    const text = typeof input.text === 'string' ? input.text : '';
    if (!text.trim()) fail('field', 400, 'الصق محتوى ملف الأسئلة أو اختر ملفاً لاستيراده.');
    if (text.length > 1_000_000) fail('field', 413, 'محتوى الاستيراد كبير جداً (الحد الأقصى 1MB و500 سؤال).');
    const targetCategoryId = input.categoryId || null;
    if (targetCategoryId) {
      const category = this.#categoryById(targetCategoryId);
      if (!category || category.courseId !== course.id) fail('not_found', 404, 'تصنيف الاستيراد غير موجود في هذا المقرر.');
    }
    let candidates = [];
    let errors = [];
    if (format === 'json') {
      let data;
      try { data = JSON.parse(text); } catch { fail('field', 400, 'محتوى JSON غير صالح. تأكد أنه ملف بنك أسئلة مُصدَّر من مسار.'); }
      if (!data || !Array.isArray(data.questions)) {
        fail('field', 400, 'ملف JSON لا يحتوي قائمة أسئلة (questions) بصيغة بنك مسار.');
      }
      if (data.questions.length > 500) fail('field', 413, 'الحد الأقصى 500 سؤال في الاستيراد الواحد.');
      candidates = data.questions.map((q) => ({
        ...q, categoryPath: q.categoryPath || null,
        difficulty: q.difficulty || 'medium', tags: q.tags || [],
      }));
    } else {
      ({parsed: candidates, errors} = this.#parseGift(text));
    }
    const skipDuplicates = input.duplicateHandling !== 'import';
    const report = {
      format, dryRun: input.dryRun === true,
      parsed: candidates.length, imported: 0, skippedDuplicates: 0,
      errors: [...errors], preview: [],
    };
    const seenInBatch = new Set();
    candidates.forEach((candidate, i) => {
      const normalized = this.#normalizedQuestionText(candidate.text || '');
      const isDuplicate = Boolean(this.#duplicateBankQuestion(course.id, candidate.text || ''))
        || seenInBatch.has(normalized);
      seenInBatch.add(normalized);
      if (report.preview.length < 20) {
        report.preview.push({
          text: String(candidate.text || '').slice(0, 160), type: candidate.type,
          categoryPath: targetCategoryId
            ? this.#categoryPath(this.#categoryById(targetCategoryId)) : (candidate.categoryPath || 'دون تصنيف'),
          duplicate: isDuplicate,
        });
      }
      if (isDuplicate && skipDuplicates) { report.skippedDuplicates++; return; }
      try {
        const [base] = this.#validateQuestions([{...candidate, points: candidate.points ?? 1}]);
        if (report.dryRun) { report.imported++; return; }
        const categoryId = targetCategoryId
          || this.#ensureCategoryPath(course, candidate.categoryPath, actor);
        const meta = this.#validateBankMeta(
          {categoryId, difficulty: candidate.difficulty, tags: candidate.tags}, course);
        const question = {
          ...base, id: randomUUID(), courseId: course.id, ...meta, archived: false,
          createdBy: actor.id, createdAt: this.now(), updatedAt: this.now(),
        };
        delete question.bankQuestionId;
        this.data.bankQuestions.push(question);
        report.imported++;
      } catch (err) {
        report.errors.push({index: i + 1, reason: err.message, excerpt: String(candidate.text || '').slice(0, 120)});
      }
    });
    if (!report.dryRun) {
      this.log('qbank.import', actor,
        `${course.code}: ${format} ← ${report.imported} سؤال (تخطّي ${report.skippedDuplicates} مكرر، ${report.errors.length} خطأ)`);
      this.save();
    }
    return report;
  }
  createQuiz(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const fields = this.#validateQuizFields(input);
    const status = input.status === 'published' ? 'published' : 'draft';
    const randomSlots = this.#validateRandomSlots(course, input.randomSlots,
      {publishing: status === 'published'});
    const questions = this.#validateQuestions(input.questions ?? [],
      {allowEmpty: randomSlots.length > 0});
    if (questions.length + randomSlots.reduce((sum, slot) => sum + slot.count, 0) > 200) {
      fail('field', 400, 'الحد الأقصى 200 سؤال في الاختبار الواحد (ثابتة ومسحوبة عشوائياً).');
    }
    const quiz = {
      id: randomUUID(), courseId: course.id, authorId: actor.id, ...fields, questions, randomSlots,
      status, archived: false, resultsReleased: false,
      createdAt: this.now(), updatedAt: this.now(),
    };
    this.data.quizzes.push(quiz);
    this.log(status === 'published' ? 'quiz.publish' : 'quiz.create', actor, `${course.code}: ${quiz.title}`);
    if (status === 'published') {
      this.#notify(this.#enrolledStudentIds(course.id), {
        category: 'quizzes', type: 'quiz.publish',
        title: `اختبار إلكتروني جديد في ${course.code}: ${quiz.title}`,
        body: `${course.code} — ${course.titleAr}. يفتح في ${quiz.openAt} ويُغلق في ${quiz.closeAt}.`,
        link: `#/quiz/${quiz.id}`, courseId: course.id, actor,
      });
    }
    this.save();
    return this.#quizTeacherView(quiz);
  }
  updateQuiz(actor, quizId, patch = {}) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const hasAttempts = this.#quizAttempts(quiz.id).length > 0;
    const wasPublished = quiz.status === 'published';
    const wasResultsVisible = this.#resultsVisible(quiz);
    let action = 'quiz.update';
    if (hasAttempts) {
      // Locked once students have attempted: only extend closeAt, change
      // results policy/release, or archive. Everything else is rejected.
      const lockedKeys = ['title', 'description', 'openAt', 'durationMinutes',
        'attemptsAllowed', 'shuffleQuestions', 'shuffleChoices', 'questions', 'randomSlots', 'status'];
      const attempted = lockedKeys.filter((key) => patch[key] !== undefined
        && JSON.stringify(patch[key]) !== JSON.stringify(quiz[key]));
      if (attempted.length) {
        fail('quiz_locked', 409,
          'بدأ الطلاب هذا الاختبار، فلا يمكن تعديل أسئلته أو إعداداته. انسخه إلى اختبار جديد إن لزم، أو مدّد موعد الإغلاق فقط.');
      }
      if (patch.closeAt !== undefined) {
        const closeAt = cleanDueDate(patch.closeAt);
        if (new Date(closeAt).getTime() < new Date(quiz.closeAt).getTime()) {
          fail('field', 400, 'بعد بدء المحاولات يمكن تمديد موعد الإغلاق فقط، لا تقصيره.');
        }
        quiz.closeAt = closeAt;
        action = 'quiz.extend';
      }
    } else {
      const fields = this.#validateQuizFields({...quiz, ...patch}, quiz);
      const nextStatus = patch.status !== undefined ? patch.status : quiz.status;
      if (!['draft', 'published'].includes(nextStatus)) fail('field', 400, 'حالة الاختبار غير صالحة.');
      const publishing = nextStatus === 'published';
      // Re-validate (and re-freeze pools) whenever a published quiz is
      // saved before attempts exist, so pool snapshots match the bank.
      const nextSlots = patch.randomSlots !== undefined || publishing
        ? this.#validateRandomSlots(course, patch.randomSlots ?? quiz.randomSlots ?? [], {publishing})
        : (quiz.randomSlots || []);
      const nextQuestions = patch.questions !== undefined
        ? this.#validateQuestions(patch.questions, {allowEmpty: nextSlots.length > 0})
        : quiz.questions;
      if (!nextQuestions.length && !nextSlots.length) {
        fail('field', 400, 'أضف سؤالاً واحداً على الأقل إلى الاختبار (أو خانة سحب عشوائي من بنك الأسئلة).');
      }
      if (nextQuestions.length + nextSlots.reduce((sum, slot) => sum + slot.count, 0) > 200) {
        fail('field', 400, 'الحد الأقصى 200 سؤال في الاختبار الواحد (ثابتة ومسحوبة عشوائياً).');
      }
      Object.assign(quiz, fields);
      quiz.questions = nextQuestions;
      quiz.randomSlots = nextSlots;
      if (patch.status !== undefined && patch.status !== quiz.status) {
        quiz.status = patch.status;
        action = patch.status === 'published' ? 'quiz.publish' : 'quiz.update';
      }
    }
    if (patch.resultsPolicy !== undefined) {
      if (!['immediate', 'after_close', 'hidden'].includes(patch.resultsPolicy)) {
        fail('field', 400, 'سياسة إظهار النتائج غير صالحة.');
      }
      quiz.resultsPolicy = patch.resultsPolicy;
    }
    if (patch.resultsReleased !== undefined) {
      quiz.resultsReleased = patch.resultsReleased === true;
      if (quiz.resultsReleased) action = 'quiz.results.release';
    }
    if (patch.archived !== undefined) {
      quiz.archived = patch.archived === true;
      action = quiz.archived ? 'quiz.archive' : 'quiz.update';
    }
    quiz.updatedAt = this.now();
    this.log(action, actor, `${course.code}: ${quiz.title}`);
    if (!wasPublished && quiz.status === 'published' && !quiz.archived) {
      this.#notify(this.#enrolledStudentIds(course.id), {
        category: 'quizzes', type: 'quiz.publish',
        title: `اختبار إلكتروني جديد في ${course.code}: ${quiz.title}`,
        body: `${course.code} — ${course.titleAr}. يفتح في ${quiz.openAt} ويُغلق في ${quiz.closeAt}.`,
        link: `#/quiz/${quiz.id}`, courseId: course.id, actor,
      });
    }
    if (!wasResultsVisible && this.#resultsVisible(quiz)) {
      const submittedIds = [...new Set(this.#quizAttempts(quiz.id)
        .filter((a) => a.status === 'submitted').map((a) => a.studentId))];
      this.#notify(submittedIds, {
        category: 'grades', type: 'quiz.results',
        title: `أصبحت نتائج اختبار «${quiz.title}» متاحة`,
        body: `مقرر ${course.code} — ${course.titleAr}. افتح الاختبار لعرض نتيجتك.`,
        link: `#/quiz/${quiz.id}`, courseId: course.id, actor,
        dedupeKey: `quiz-results:${quiz.id}`,
      });
    }
    this.save();
    return this.#quizTeacherView(quiz);
  }
  duplicateQuiz(actor, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    const copy = JSON.parse(JSON.stringify(quiz));
    copy.id = randomUUID();
    copy.title = `${quiz.title} (نسخة)`.slice(0, 160);
    copy.status = 'draft';
    copy.archived = false;
    copy.resultsReleased = false;
    copy.authorId = actor.id;
    copy.createdAt = this.now();
    copy.updatedAt = this.now();
    // Fresh question/choice ids so attempts can never cross-reference.
    for (const question of copy.questions) {
      question.id = randomUUID();
      for (const choice of question.choices) choice.id = randomUUID();
    }
    for (const slot of copy.randomSlots || []) slot.id = randomUUID();
    this.data.quizzes.push(copy);
    this.log('quiz.duplicate', actor, `${course.code}: ${quiz.title}`);
    this.save();
    return this.#quizTeacherView(copy);
  }
  deleteQuiz(actor, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    this.#requireTeacher(actor, course);
    this.#requireWritable(course);
    if (this.#quizAttempts(quiz.id).length > 0) {
      // Soft-archive: attempts/results are academic records, never deleted.
      quiz.archived = true;
      quiz.updatedAt = this.now();
      this.log('quiz.archive', actor, `${course.code}: ${quiz.title}`);
      this.save();
      return {deleted: false, archived: true, id: quiz.id};
    }
    this.data.quizzes = this.data.quizzes.filter((q) => q.id !== quiz.id);
    this.log('quiz.delete', actor, `${course.code}: ${quiz.title}`);
    this.save();
    return {deleted: true, archived: false, id: quiz.id};
  }
  #quizState(quiz) {
    const now = this.clock();
    if (quiz.archived) return 'archived';
    if (quiz.status !== 'published') return 'draft';
    if (now < new Date(quiz.openAt).getTime()) return 'upcoming';
    if (now >= new Date(quiz.closeAt).getTime()) return 'closed';
    return 'open';
  }
  #quizSummary(user, quiz) {
    const attempts = this.#quizAttempts(quiz.id);
    const mine = user.role === 'student'
      ? attempts.filter((a) => a.studentId === user.id) : [];
    const submittedMine = mine.filter((a) => a.status === 'submitted');
    const visible = this.#resultsVisible(quiz);
    const best = submittedMine.length
      ? Math.max(...submittedMine.map((a) => a.totalScore ?? -1)) : null;
    return {
      id: quiz.id, courseId: quiz.courseId, title: quiz.title, description: quiz.description,
      status: quiz.status, archived: quiz.archived, state: this.#quizState(quiz),
      openAt: quiz.openAt, closeAt: quiz.closeAt, durationMinutes: quiz.durationMinutes,
      attemptsAllowed: quiz.attemptsAllowed, shuffleQuestions: quiz.shuffleQuestions,
      shuffleChoices: quiz.shuffleChoices, resultsPolicy: quiz.resultsPolicy,
      resultsReleased: quiz.resultsReleased, resultsVisible: visible,
      questionCount: this.#quizQuestionCount(quiz), totalPoints: this.#quizTotalPoints(quiz),
      fixedQuestionCount: quiz.questions.length,
      randomSlotCount: (quiz.randomSlots || []).length,
      randomQuestionCount: (quiz.randomSlots || []).reduce((sum, slot) => sum + slot.count, 0),
      createdAt: quiz.createdAt, updatedAt: quiz.updatedAt,
      ...(user.role === 'student' ? {
        attemptsUsed: submittedMine.length,
        attemptsRemaining: quiz.attemptsAllowed === 0
          ? null : Math.max(0, quiz.attemptsAllowed - submittedMine.length),
        inProgressAttemptId: mine.find((a) => a.status === 'in_progress')?.id || null,
        bestScore: visible && best !== null && best >= 0 ? round2(best) : null,
        pendingManual: submittedMine.some((a) => a.totalScore === null),
      } : {
        attemptCount: attempts.length,
        submittedCount: attempts.filter((a) => a.status === 'submitted').length,
        pendingEssayCount: attempts.filter((a) => a.status === 'submitted' && a.totalScore === null).length,
      }),
    };
  }
  #quizTeacherView(quiz) {
    return {
      ...this.#quizSummary({role: 'teacher'}, quiz),
      questions: quiz.questions.map((q) => ({
        id: q.id, type: q.type, text: q.text, points: q.points,
        choices: q.choices.map((c) => ({...c})),
        acceptedAnswers: [...q.acceptedAnswers], explanation: q.explanation,
        ...(q.bankQuestionId ? {bankQuestionId: q.bankQuestionId} : {}),
      })),
      randomSlots: (quiz.randomSlots || []).map((slot) => this.#randomSlotView(slot)),
    };
  }
  quizDetail(user, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    if (user.role === 'student') {
      if (!this.isEnrolled(user, course) || quiz.status !== 'published' || quiz.archived) {
        fail('not_found', 404, 'الاختبار غير موجود.');
      }
      this.#sweepExpired(quiz, user.id);
      return {
        quiz: this.#quizSummary(user, quiz),
        course: this.courseSummary(user, course),
        myAttempts: this.#quizAttempts(quiz.id)
          .filter((a) => a.studentId === user.id)
          .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
          .map((a) => this.#attemptResultView(user, quiz, a)),
      };
    }
    if (user.role !== 'admin' && !this.isTeacher(user, course)
      && !this.isAssistant(user, course)) {
      fail('forbidden', 403, 'هذا الاختبار للدكتور المسند إليه المقرر ومساعده (اطّلاع وتصحيح مقال) وللأدمن (اطّلاع) فقط.');
    }
    this.#sweepExpired(quiz);
    return {
      quiz: this.#quizTeacherView(quiz),
      course: this.courseSummary(user, course),
      readOnly: user.role !== 'teacher',
    };
  }
  previewQuiz(actor, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    if (actor.role !== 'admin' && !this.isTeacher(actor, course)
      && !this.isAssistant(actor, course)) {
      fail('forbidden', 403, 'معاينة الاختبار للدكتور المسند إليه المقرر ومساعده وللأدمن فقط.');
    }
    // Student-shaped payload: no correct flags, no accepted answers.
    const placeholders = (quiz.randomSlots || []).flatMap((slot) =>
      Array.from({length: slot.count}, (_, i) => ({
        id: `${slot.id}-preview-${i}`, type: slot.type || 'single',
        text: `🎲 سؤال عشوائي ${i + 1} من ${slot.count} يُسحب عند بدء المحاولة من تصنيف `
          + `«${this.#randomSlotView(slot).categoryName}»`
          + `${slot.difficulty ? ` (${LmsStore.DIFFICULTY_LABEL[slot.difficulty]})` : ''}`,
        points: slot.points, choices: [], randomSlot: true,
      })));
    return {
      quiz: this.#quizSummary({role: 'teacher'}, quiz),
      questions: [
        ...quiz.questions.map((q) => this.#questionForStudent(q, q.choices.map((c) => c.id))),
        ...placeholders,
      ],
    };
  }
  #questionForStudent(question, choiceOrder) {
    const byId = new Map(question.choices.map((c) => [c.id, c]));
    return {
      id: question.id, type: question.type, text: question.text, points: question.points,
      choices: (choiceOrder || question.choices.map((c) => c.id))
        .map((id) => byId.get(id)).filter(Boolean)
        .map((c) => ({id: c.id, text: c.text})),
    };
  }
  #shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = this.rng ? Math.min(i, Math.floor(this.rng() * (i + 1))) : randomInt(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  #normalizeShortAnswer(value) {
    return String(value ?? '')
      .normalize('NFKC')
      .replace(/[\u064B-\u065F\u0670\u0640]/gu, '') // diacritics + tatweel
      .replace(/[إأآٱ]/gu, 'ا').replace(/ى/gu, 'ي').replace(/ؤ/gu, 'و').replace(/ئ/gu, 'ي')
      .toLowerCase().replace(/\s+/gu, ' ').trim();
  }
  #scoreAnswer(question, answer) {
    if (!answer) return question.type === 'essay' ? null : 0;
    if (question.type === 'essay') return null; // manual
    if (question.type === 'single' || question.type === 'true_false') {
      const correct = question.choices.find((c) => c.correct);
      return answer.choiceId === correct?.id ? question.points : 0;
    }
    if (question.type === 'multi') {
      const correctIds = new Set(question.choices.filter((c) => c.correct).map((c) => c.id));
      const picked = [...new Set(Array.isArray(answer.choiceIds) ? answer.choiceIds : [])]
        .filter((id) => question.choices.some((c) => c.id === id));
      const hits = picked.filter((id) => correctIds.has(id)).length;
      const misses = picked.length - hits;
      return round2(question.points * Math.max(0, (hits - misses) / correctIds.size));
    }
    if (question.type === 'short') {
      const given = this.#normalizeShortAnswer(answer.text);
      if (!given) return 0;
      return question.acceptedAnswers.some((a) => this.#normalizeShortAnswer(a) === given)
        ? question.points : 0;
    }
    return 0;
  }
  #finalizeAttempt(attempt, quiz, {auto}) {
    attempt.status = 'submitted';
    attempt.submittedAt = this.now();
    attempt.autoSubmitted = auto;
    attempt.scores = attempt.scores || {};
    for (const question of this.#attemptQuestions(quiz, attempt)) {
      const existing = attempt.scores[question.id];
      if (question.type === 'essay') {
        if (!existing) attempt.scores[question.id] = {score: null, feedback: '', gradedBy: null, gradedAt: null};
      } else {
        attempt.scores[question.id] = {
          score: this.#scoreAnswer(question, attempt.answers[question.id]),
          feedback: '', gradedBy: null, gradedAt: null, auto: true,
        };
      }
    }
    this.#recomputeAttemptTotal(attempt, quiz);
  }
  #recomputeAttemptTotal(attempt, quiz) {
    const questions = this.#attemptQuestions(quiz, attempt);
    const pending = questions.some((q) => q.type === 'essay'
      && (attempt.scores?.[q.id]?.score ?? null) === null);
    attempt.pendingManual = pending;
    attempt.totalScore = pending ? null
      : round2(questions.reduce((sum, q) => sum + (attempt.scores?.[q.id]?.score || 0), 0));
  }
  #sweepExpired(quiz, studentId = null) {
    const now = this.clock();
    let changed = false;
    for (const attempt of this.#quizAttempts(quiz.id)) {
      if (studentId && attempt.studentId !== studentId) continue;
      if (attempt.status === 'in_progress' && now > new Date(attempt.deadlineAt).getTime() + 5000) {
        this.#finalizeAttempt(attempt, quiz, {auto: true});
        const student = this.users?.byId(attempt.studentId);
        this.log('quiz.attempt.autosubmit', student || null,
          `${this.courseById(quiz.courseId)?.code || ''}: ${quiz.title} — ${attempt.id}`);
        changed = true;
      }
    }
    if (changed) this.save();
    return changed;
  }
  startAttempt(actor, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    if (!this.isEnrolled(actor, course) || quiz.status !== 'published' || quiz.archived) {
      fail('not_found', 404, 'الاختبار غير موجود.');
    }
    this.#requireWritable(course);
    this.#sweepExpired(quiz, actor.id);
    const mine = this.#quizAttempts(quiz.id).filter((a) => a.studentId === actor.id);
    const inProgress = mine.find((a) => a.status === 'in_progress');
    if (inProgress) return this.#attemptTakingView(actor, quiz, inProgress);
    const now = this.clock();
    if (now < new Date(quiz.openAt).getTime()) {
      fail('quiz_not_open', 403, `لم يفتح هذا الاختبار بعد. يفتح في ${new Date(quiz.openAt).toISOString()}.`);
    }
    if (now >= new Date(quiz.closeAt).getTime()) {
      fail('quiz_closed', 403, 'أُغلق هذا الاختبار وانتهى وقت التقديم.');
    }
    const submitted = mine.filter((a) => a.status === 'submitted').length;
    if (quiz.attemptsAllowed !== 0 && submitted >= quiz.attemptsAllowed) {
      fail('attempts_exhausted', 409, `استنفدت محاولاتك المسموحة في هذا الاختبار (${quiz.attemptsAllowed}).`);
    }
    // Snapshot fixed questions and draw random-slot questions now, frozen
    // into the attempt: later bank/quiz edits cannot change this attempt.
    const attemptQuestions = quiz.questions.map((q) =>
      ({...JSON.parse(JSON.stringify(q)), source: 'fixed'}));
    const drawnBankIds = new Set(attemptQuestions.map((q) => q.bankQuestionId).filter(Boolean));
    for (const slot of quiz.randomSlots || []) {
      const pool = (slot.poolSnapshot && slot.poolSnapshot.length
        ? slot.poolSnapshot
        : this.#eligibleBankQuestions(course.id, slot).map((q) => ({
          id: q.id, bankQuestionId: q.id, type: q.type, text: q.text, points: slot.points,
          choices: q.choices.map((c) => ({...c})),
          acceptedAnswers: [...q.acceptedAnswers], explanation: q.explanation,
          categoryId: q.categoryId || null,
          categoryName: this.#categoryPath(q.categoryId ? this.#categoryById(q.categoryId) : null),
          difficulty: q.difficulty,
        })))
        .filter((q) => !drawnBankIds.has(q.bankQuestionId));
      if (pool.length < slot.count) {
        fail('qbank_pool_small', 409,
          'تعذّر بدء المحاولة: أسئلة بنك الأسئلة المؤهلة لهذا الاختبار لم تعد كافية. تواصل مع دكتور المقرر.');
      }
      for (const drawn of this.#shuffle(pool).slice(0, slot.count)) {
        drawnBankIds.add(drawn.bankQuestionId);
        const snapshot = JSON.parse(JSON.stringify(drawn));
        snapshot.id = randomUUID();
        snapshot.points = slot.points;
        snapshot.source = 'random';
        snapshot.randomSlotId = slot.id;
        for (const choice of snapshot.choices) choice.id = randomUUID();
        attemptQuestions.push(snapshot);
      }
    }
    const questionOrder = (quiz.shuffleQuestions ? this.#shuffle(attemptQuestions) : attemptQuestions)
      .map((q) => q.id);
    const choiceOrder = {};
    for (const question of attemptQuestions) {
      const ids = question.choices.map((c) => c.id);
      choiceOrder[question.id] = quiz.shuffleChoices ? this.#shuffle(ids) : ids;
    }
    const deadline = Math.min(now + quiz.durationMinutes * 60000, new Date(quiz.closeAt).getTime());
    const attempt = {
      id: randomUUID(), quizId: quiz.id, courseId: course.id, studentId: actor.id,
      status: 'in_progress', startedAt: this.now(), deadlineAt: new Date(deadline).toISOString(),
      submittedAt: null, autoSubmitted: false, questionOrder, choiceOrder,
      questions: attemptQuestions,
      answers: {}, scores: {}, totalScore: null, pendingManual: false,
    };
    this.data.quizAttempts.push(attempt);
    this.log('quiz.attempt.start', actor, `${course.code}: ${quiz.title} — ${attempt.id}`);
    this.save();
    return this.#attemptTakingView(actor, quiz, attempt);
  }
  #attemptById(id) { return this.data.quizAttempts.find((a) => a.id === id) || null; }
  #requireOwnAttempt(actor, attemptId) {
    const attempt = this.#attemptById(attemptId);
    if (!attempt || attempt.studentId !== actor.id) fail('not_found', 404, 'المحاولة غير موجودة.');
    const quiz = this.#requireQuiz(attempt.quizId);
    const course = this.#requireCourse(quiz.courseId);
    if (!this.isEnrolled(actor, course)) fail('not_found', 404, 'المحاولة غير موجودة.');
    return {attempt, quiz, course};
  }
  #attemptTakingView(actor, quiz, attempt) {
    const byId = new Map(this.#attemptQuestions(quiz, attempt).map((q) => [q.id, q]));
    return {
      quiz: this.#quizSummary(actor, quiz),
      attempt: {
        id: attempt.id, status: attempt.status, startedAt: attempt.startedAt,
        deadlineAt: attempt.deadlineAt,
        remainingSeconds: Math.max(0, Math.round((new Date(attempt.deadlineAt).getTime() - this.clock()) / 1000)),
        serverNow: this.now(),
      },
      questions: attempt.questionOrder.map((id) => byId.get(id)).filter(Boolean)
        .map((q) => this.#questionForStudent(q, attempt.choiceOrder[q.id])),
      answers: attempt.answers,
    };
  }
  getAttempt(actor, attemptId) {
    const {attempt, quiz} = this.#requireOwnAttempt(actor, attemptId);
    this.#sweepExpired(quiz, actor.id);
    if (attempt.status === 'submitted') {
      return {quiz: this.#quizSummary(actor, quiz), result: this.#attemptResultView(actor, quiz, attempt)};
    }
    return this.#attemptTakingView(actor, quiz, attempt);
  }
  saveAnswer(actor, attemptId, input = {}) {
    const {attempt, quiz, course} = this.#requireOwnAttempt(actor, attemptId);
    this.#requireWritable(course);
    this.#sweepExpired(quiz, actor.id);
    if (attempt.status !== 'in_progress') {
      fail('attempt_submitted', 409, 'سُلّمت هذه المحاولة ولا يمكن تعديل إجاباتها.');
    }
    if (this.clock() > new Date(attempt.deadlineAt).getTime()) {
      this.#finalizeAttempt(attempt, quiz, {auto: true});
      this.log('quiz.attempt.autosubmit', actor, `${course.code}: ${quiz.title} — ${attempt.id}`);
      this.save();
      fail('attempt_expired', 409, 'انتهى وقت الاختبار وسُلّمت محاولتك تلقائياً بما حفظته.');
    }
    const question = this.#attemptQuestions(quiz, attempt).find((q) => q.id === input.questionId);
    if (!question) fail('not_found', 404, 'السؤال غير موجود في هذا الاختبار.');
    const previous = attempt.answers[question.id] || {};
    const answer = {flagged: input.flagged === true, savedAt: this.now()};
    if (question.type === 'single' || question.type === 'true_false') {
      if (input.choiceId !== undefined && input.choiceId !== null
        && !question.choices.some((c) => c.id === input.choiceId)) {
        fail('field', 400, 'الخيار المحدد غير صالح.');
      }
      answer.choiceId = input.choiceId ?? previous.choiceId ?? null;
    } else if (question.type === 'multi') {
      const ids = Array.isArray(input.choiceIds) ? input.choiceIds : (previous.choiceIds || []);
      answer.choiceIds = [...new Set(ids)].filter((id) => question.choices.some((c) => c.id === id));
    } else {
      answer.text = cleanText(input.text ?? previous.text ?? '',
        {max: question.type === 'essay' ? 20000 : 1000, label: 'الإجابة'});
    }
    if (input.flagged === undefined) answer.flagged = previous.flagged === true;
    attempt.answers[question.id] = answer;
    this.save();
    return {
      saved: true, questionId: question.id,
      remainingSeconds: Math.max(0, Math.round((new Date(attempt.deadlineAt).getTime() - this.clock()) / 1000)),
      serverNow: this.now(),
    };
  }
  submitAttempt(actor, attemptId) {
    const {attempt, quiz, course} = this.#requireOwnAttempt(actor, attemptId);
    if (attempt.status === 'submitted') {
      // Idempotent: duplicate submit returns the same result.
      return {quiz: this.#quizSummary(actor, quiz), result: this.#attemptResultView(actor, quiz, attempt)};
    }
    const now = this.clock();
    const deadline = new Date(attempt.deadlineAt).getTime();
    if (now > deadline + 5000) {
      this.#finalizeAttempt(attempt, quiz, {auto: true});
      this.log('quiz.attempt.autosubmit', actor, `${course.code}: ${quiz.title} — ${attempt.id}`);
      this.save();
      return {quiz: this.#quizSummary(actor, quiz), result: this.#attemptResultView(actor, quiz, attempt)};
    }
    this.#finalizeAttempt(attempt, quiz, {auto: false});
    this.log('quiz.attempt.submit', actor, `${course.code}: ${quiz.title} — ${attempt.id}`);
    this.save();
    return {quiz: this.#quizSummary(actor, quiz), result: this.#attemptResultView(actor, quiz, attempt)};
  }
  #attemptResultView(user, quiz, attempt) {
    const staff = user.role !== 'student';
    const visible = staff || this.#resultsVisible(quiz);
    const student = this.users?.byId(attempt.studentId);
    const base = {
      id: attempt.id, quizId: attempt.quizId, status: attempt.status,
      startedAt: attempt.startedAt, deadlineAt: attempt.deadlineAt,
      submittedAt: attempt.submittedAt, autoSubmitted: attempt.autoSubmitted,
      timeTakenSeconds: attempt.submittedAt
        ? Math.max(0, Math.round((new Date(attempt.submittedAt).getTime()
          - new Date(attempt.startedAt).getTime()) / 1000)) : null,
      resultsVisible: visible,
      ...(staff ? {student: {id: attempt.studentId, name: student?.name || 'حساب محذوف', username: student?.username || null}} : {}),
    };
    if (attempt.status !== 'submitted') return base;
    if (!visible) {
      return {...base, totalScore: null, pendingManual: attempt.pendingManual, withheld: true};
    }
    return {
      ...base,
      totalScore: attempt.totalScore,
      totalPoints: this.#quizTotalPoints(quiz),
      pendingManual: attempt.pendingManual,
      questions: this.#attemptQuestions(quiz, attempt).map((question) => {
        const answer = attempt.answers[question.id] || {};
        const score = attempt.scores?.[question.id] || {};
        return {
          id: question.id, type: question.type, text: question.text, points: question.points,
          source: question.source || 'fixed',
          bankQuestionId: question.bankQuestionId || null,
          categoryName: question.categoryName || null,
          choices: question.choices.map((c) => ({id: c.id, text: c.text, correct: c.correct})),
          acceptedAnswers: question.type === 'short' ? [...question.acceptedAnswers] : [],
          explanation: question.explanation,
          answer: {
            choiceId: answer.choiceId ?? null,
            choiceIds: answer.choiceIds || [],
            text: answer.text || '',
          },
          score: score.score ?? null, feedback: score.feedback || '',
          gradedBy: score.gradedBy || null, gradedAt: score.gradedAt || null,
        };
      }),
    };
  }
  quizResults(user, quizId) {
    const quiz = this.#requireQuiz(quizId);
    const course = this.#requireCourse(quiz.courseId);
    if (user.role !== 'admin' && !this.isTeacher(user, course)
      && !this.isAssistant(user, course)) {
      fail('forbidden', 403, 'نتائج الاختبار للدكتور المسند إليه المقرر ومساعده وللأدمن (اطّلاع) فقط.');
    }
    this.#sweepExpired(quiz);
    const allowedStudents = user.role === 'assistant'
      ? this.#assistantStudentIds(user, course) : null;
    const attempts = this.#quizAttempts(quiz.id)
      .filter((a) => !allowedStudents || allowedStudents.has(a.studentId))
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
    const submitted = attempts.filter((a) => a.status === 'submitted');
    const graded = submitted.filter((a) => a.totalScore !== null);
    // Aggregate over attempt snapshots so drawn bank questions appear with
    // their own stats (times drawn, % full marks, average %).
    const statByKey = new Map();
    const statRow = (question) => {
      const key = question.bankQuestionId || question.id;
      if (!statByKey.has(key)) {
        statByKey.set(key, {
          id: question.id, bankQuestionId: question.bankQuestionId || null,
          source: question.source || 'fixed', categoryName: question.categoryName || null,
          type: question.type, text: question.text, points: question.points,
          drawnCount: 0, answeredCount: 0, scoredCount: 0, fullCount: 0,
          scoreSum: 0, percentSum: 0,
        });
      }
      return statByKey.get(key);
    };
    for (const question of quiz.questions) statRow(question);
    for (const attempt of submitted) {
      for (const question of this.#attemptQuestions(quiz, attempt)) {
        const row = statRow(question);
        row.drawnCount++;
        if (attempt.answers[question.id]) row.answeredCount++;
        const score = attempt.scores?.[question.id]?.score;
        if (score !== null && score !== undefined) {
          row.scoredCount++;
          row.scoreSum += score;
          if (question.points > 0) row.percentSum += (score / question.points) * 100;
          if (score >= question.points) row.fullCount++;
        }
      }
    }
    const questionStats = [...statByKey.values()].map((row) => ({
      id: row.id, bankQuestionId: row.bankQuestionId, source: row.source,
      categoryName: row.categoryName, type: row.type, text: row.text, points: row.points,
      drawnCount: row.drawnCount, answeredCount: row.answeredCount,
      percentFullCredit: row.type !== 'essay' && row.scoredCount
        ? round2((row.fullCount / row.scoredCount) * 100) : null,
      averageScore: row.scoredCount ? round2(row.scoreSum / row.scoredCount) : null,
      averagePercent: row.scoredCount ? round2(row.percentSum / row.scoredCount) : null,
    }));
    // Per-student best attempt (gradebook rule).
    const byStudent = new Map();
    for (const attempt of attempts) {
      const row = byStudent.get(attempt.studentId) || {attempts: []};
      row.attempts.push(attempt);
      byStudent.set(attempt.studentId, row);
    }
    const students = [...byStudent.entries()].map(([studentId, row]) => {
      const student = this.users?.byId(studentId);
      const done = row.attempts.filter((a) => a.status === 'submitted');
      const best = done.length ? Math.max(...done.map((a) => a.totalScore ?? -1)) : null;
      return {
        student: {id: studentId, name: student?.name || 'حساب محذوف', username: student?.username || null},
        attemptsUsed: done.length,
        inProgress: row.attempts.some((a) => a.status === 'in_progress'),
        bestScore: best !== null && best >= 0 ? round2(best) : null,
        pendingManual: done.some((a) => a.totalScore === null),
        lastSubmittedAt: done.at(-1)?.submittedAt || null,
      };
    }).sort((a, b) => a.student.name.localeCompare(b.student.name, 'ar'));
    return {
      quiz: this.#quizTeacherView(quiz),
      course: this.courseSummary(user, course),
      readOnly: user.role !== 'teacher',
      stats: {
        attempts: attempts.length, submitted: submitted.length,
        inProgress: attempts.filter((a) => a.status === 'in_progress').length,
        studentsAttempted: byStudent.size,
        averageScore: graded.length
          ? round2(graded.reduce((sum, a) => sum + a.totalScore, 0) / graded.length) : null,
        totalPoints: this.#quizTotalPoints(quiz),
        pendingEssayCount: submitted.filter((a) => a.totalScore === null).length,
      },
      questionStats,
      students,
      attempts: attempts.map((a) => this.#attemptResultView(user, quiz, a)),
    };
  }
  gradeEssay(actor, attemptId, input = {}) {
    const attempt = this.#attemptById(attemptId);
    if (!attempt) fail('not_found', 404, 'المحاولة غير موجودة.');
    const quiz = this.#requireQuiz(attempt.quizId);
    const course = this.#requireCourse(quiz.courseId);
    this.#requireTeacherOrAssistant(actor, course, 'grading.essays');
    if (actor.role === 'assistant'
      && !this.#assistantStudentIds(actor, course).has(attempt.studentId)) {
      fail('not_found', 404, 'المحاولة غير موجودة.');
    }
    this.#requireWritable(course);
    if (attempt.status !== 'submitted') fail('field', 409, 'لا يمكن تصحيح محاولة لم تُسلَّم بعد.');
    const question = this.#attemptQuestions(quiz, attempt).find((q) => q.id === input.questionId);
    if (!question || question.type !== 'essay') fail('not_found', 404, 'سؤال المقال غير موجود في هذا الاختبار.');
    const score = cleanNumber(input.score, {min: 0, max: question.points, label: 'علامة سؤال المقال'});
    attempt.scores = attempt.scores || {};
    attempt.scores[question.id] = {
      score,
      feedback: cleanText(input.feedback ?? '', {max: 2000, label: 'التغذية الراجعة'}),
      gradedBy: actor.username, gradedAt: this.now(),
    };
    this.#recomputeAttemptTotal(attempt, quiz);
    this.log('quiz.essay.grade', actor,
      `${course.code}: ${quiz.title} — ${attempt.id} ← ${this.users?.byId(attempt.studentId)?.username || attempt.studentId}`);
    this.#notify([attempt.studentId], {
      category: 'grades', type: 'quiz.essay.graded',
      title: attempt.totalScore !== null
        ? `اكتمل تصحيح اختبارك «${quiz.title}»`
        : `تم تصحيح سؤال مقال في اختبار «${quiz.title}»`,
      body: this.#resultsVisible(quiz)
        ? `مقرر ${course.code} — ${course.titleAr}. افتح الاختبار لعرض نتيجتك.`
        : `مقرر ${course.code} — ${course.titleAr}. ستظهر النتيجة حسب سياسة إظهار نتائج الاختبار.`,
      link: `#/quiz/${quiz.id}`, courseId: course.id, actor,
    });
    this.save();
    return this.#attemptResultView(actor, quiz, attempt);
  }
  quizResultsCsv(user, quizId) {
    const data = this.quizResults(user, quizId);
    const escCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const lines = [[
      'الطالب', 'اسم المستخدم', 'عدد المحاولات', 'أفضل علامة', 'العلامة الكاملة',
      'النسبة %', 'الحالة', 'آخر تسليم',
    ].map(escCsv).join(',')];
    for (const row of data.students) {
      lines.push([
        row.student.name, row.student.username || '', row.attemptsUsed,
        row.bestScore ?? '', data.stats.totalPoints,
        row.bestScore !== null && data.stats.totalPoints
          ? round2((row.bestScore / data.stats.totalPoints) * 100) : '',
        row.pendingManual ? 'بانتظار تصحيح المقال' : row.inProgress ? 'محاولة جارية' : 'مكتمل',
        row.lastSubmittedAt || '',
      ].map(escCsv).join(','));
    }
    return `\uFEFF${lines.join('\r\n')}\r\n`;
  }

  // ---------- notifications & messaging (phase 6) ----------
  // Categories: announcements | assignments | quizzes | grades | files |
  // messages | system. All except `system` (enrollment + admin broadcasts)
  // can be muted per user; muting is respected at generation time.
  static NOTIFICATION_CATEGORIES = ['announcements', 'assignments', 'quizzes', 'grades', 'files', 'messages', 'attendance', 'system'];
  #prefsOf(userId) {
    return this.data.notificationPrefs.find((x) => x.userId === userId) || {userId, muted: []};
  }
  notificationPreferences(user) {
    const prefs = this.#prefsOf(user.id);
    return {
      categories: LmsStore.NOTIFICATION_CATEGORIES.map((category) => ({
        category, muted: prefs.muted.includes(category),
        mutable: category !== 'system',
      })),
    };
  }
  setNotificationPreferences(user, input = {}) {
    const muted = Array.isArray(input.muted) ? input.muted : [];
    const clean = [...new Set(muted.filter((c) =>
      LmsStore.NOTIFICATION_CATEGORIES.includes(c) && c !== 'system'))];
    let prefs = this.data.notificationPrefs.find((x) => x.userId === user.id);
    if (!prefs) { prefs = {userId: user.id, muted: []}; this.data.notificationPrefs.push(prefs); }
    prefs.muted = clean;
    prefs.updatedAt = this.now();
    this.save();
    return this.notificationPreferences(user);
  }
  #pruneNotifications(userId) {
    const cutoff = this.clock() - 90 * 24 * 3600 * 1000;
    this.data.notifications = this.data.notifications.filter((n) =>
      n.userId !== userId || !n.readAt || new Date(n.readAt).getTime() >= cutoff);
    let mine = this.data.notifications.filter((n) => n.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    while (mine.length > 200) {
      const victim = mine.find((n) => n.readAt) || mine[0];
      this.data.notifications = this.data.notifications.filter((n) => n.id !== victim.id);
      mine = mine.filter((n) => n.id !== victim.id);
    }
  }
  #notificationView(n) {
    return {
      id: n.id, category: n.category, type: n.type, title: n.title, body: n.body,
      link: n.link || null, courseId: n.courseId || null,
      actorName: n.actorName || null, count: n.count || 1,
      createdAt: n.createdAt, updatedAt: n.updatedAt || n.createdAt,
      read: Boolean(n.readAt), readAt: n.readAt || null,
    };
  }
  unreadCounts(userId) {
    return {
      notifications: this.data.notifications.filter((n) => n.userId === userId && !n.readAt).length,
      messages: this.data.messages.filter((m) =>
        m.senderId !== userId && !m.readBy?.[userId]
        && this.#conversationById(m.conversationId)?.participantIds.includes(userId)).length,
    };
  }
  #emit(userId, payload) {
    try { this.eventSink?.(userId, {...payload, unread: this.unreadCounts(userId)}); }
    catch { /* live push is best-effort; polling fallback covers it */ }
  }
  // Core generator. Never notifies the actor, disabled users, or muted
  // categories. dedupeKey makes reminder generation idempotent; collapseKey
  // folds bursts (lecture uploads) into one unread notification for 10 min.
  #notify(recipientIds, {category, type, title, body, link = null, courseId = null,
    actor = null, dedupeKey = null, collapseKey = null}) {
    const created = [];
    for (const userId of [...new Set(recipientIds)]) {
      if (!userId || (actor && userId === actor.id)) continue;
      const recipient = this.users?.byId(userId);
      if (!recipient || recipient.status !== 'active') continue;
      if (category !== 'system' && this.#prefsOf(userId).muted.includes(category)) continue;
      if (dedupeKey && this.data.notifications.some((n) =>
        n.userId === userId && n.dedupeKey === dedupeKey)) continue;
      if (collapseKey) {
        const existing = this.data.notifications.find((n) =>
          n.userId === userId && n.collapseKey === collapseKey && !n.readAt
          && this.clock() - new Date(n.updatedAt || n.createdAt).getTime() < 10 * 60 * 1000);
        if (existing) {
          existing.count = (existing.count || 1) + 1;
          existing.title = title;
          existing.body = `${body} (ملفات جديدة في هذه الدفعة: ${existing.count})`;
          existing.link = link;
          existing.updatedAt = this.now();
          created.push(existing);
          continue;
        }
      }
      const notification = {
        id: randomUUID(), userId, category, type, title, body, link,
        courseId, actorId: actor?.id || null, actorName: actor?.name || null,
        dedupeKey, collapseKey, count: 1,
        createdAt: this.now(), updatedAt: this.now(), readAt: null,
      };
      this.data.notifications.push(notification);
      this.#pruneNotifications(userId);
      created.push(notification);
    }
    for (const n of created) {
      this.#emit(n.userId, {kind: 'notification', notification: this.#notificationView(n)});
    }
    return created;
  }
  #enrolledStudentIds(courseId, sectionId = null) {
    return this.data.enrollments
      .filter((e) => e.courseId === courseId && e.status === 'active'
        && (!sectionId || e.sectionId === sectionId))
      .map((e) => e.studentId);
  }
  #courseLink(course) { return `#/course/${course.id}`; }
  // Reminder sweep: assignment due within 24h (not yet submitted), quiz
  // opening/closing within 24h (no submitted attempt), and after_close quiz
  // results becoming visible. Idempotent via dedupe keys; called on
  // dashboard/notification reads, SSE connect, and a server interval.
  generateReminders() {
    const now = this.clock();
    const horizon = now + 24 * 3600 * 1000;
    let created = 0;
    for (const item of this.data.assignments) {
      if (item.status !== 'published') continue;
      const course = this.courseById(item.courseId);
      if (!course || course.status !== 'active') continue;
      const due = new Date(item.dueAt).getTime();
      if (due <= now || due > horizon) continue;
      const pending = this.#enrolledStudentIds(course.id).filter((studentId) =>
        !this.data.submissions.some((s) => s.assignmentId === item.id && s.studentId === studentId));
      created += this.#notify(pending, {
        category: 'assignments', type: 'assignment.due_soon',
        title: `تذكير: واجب «${item.title}» يُسلَّم خلال 24 ساعة`,
        body: `مقرر ${course.code} — ${course.titleAr}. لم تُسلّم هذا الواجب بعد.`,
        link: this.#courseLink(course), courseId: course.id,
        dedupeKey: `assignment-due:${item.id}:${item.dueAt}`,
      }).length;
    }
    for (const quiz of this.data.quizzes) {
      if (quiz.status !== 'published' || quiz.archived) continue;
      const course = this.courseById(quiz.courseId);
      if (!course || course.status !== 'active') continue;
      const open = new Date(quiz.openAt).getTime();
      const close = new Date(quiz.closeAt).getTime();
      const submittedIds = new Set(this.#quizAttempts(quiz.id)
        .filter((a) => a.status === 'submitted').map((a) => a.studentId));
      const pending = this.#enrolledStudentIds(course.id)
        .filter((studentId) => !submittedIds.has(studentId));
      if (open > now && open <= horizon) {
        created += this.#notify(pending, {
          category: 'quizzes', type: 'quiz.opening_soon',
          title: `تذكير: اختبار «${quiz.title}» يفتح خلال 24 ساعة`,
          body: `مقرر ${course.code} — ${course.titleAr}. مدة الاختبار ${quiz.durationMinutes} دقيقة.`,
          link: `#/quiz/${quiz.id}`, courseId: course.id,
          dedupeKey: `quiz-open:${quiz.id}:${quiz.openAt}`,
        }).length;
      }
      if (close > now && close <= horizon && open <= close) {
        created += this.#notify(pending, {
          category: 'quizzes', type: 'quiz.closing_soon',
          title: `تذكير: اختبار «${quiz.title}» يُغلق خلال 24 ساعة`,
          body: `مقرر ${course.code} — ${course.titleAr}. لم تُسلّم محاولة بعد.`,
          link: `#/quiz/${quiz.id}`, courseId: course.id,
          dedupeKey: `quiz-close:${quiz.id}:${quiz.closeAt}`,
        }).length;
      }
      if (quiz.resultsPolicy === 'after_close' && now >= close && submittedIds.size) {
        created += this.#notify([...submittedIds], {
          category: 'grades', type: 'quiz.results',
          title: `أصبحت نتائج اختبار «${quiz.title}» متاحة`,
          body: `مقرر ${course.code} — ${course.titleAr}. افتح الاختبار لعرض نتيجتك.`,
          link: `#/quiz/${quiz.id}`, courseId: course.id,
          dedupeKey: `quiz-results:${quiz.id}`,
        }).length;
      }
    }
    if (created) this.save();
    return created;
  }
  listNotifications(user, {limit = 50, unreadOnly = false} = {}) {
    this.generateReminders();
    this.#pruneNotifications(user.id);
    const cap = Math.min(200, Math.max(1, Number(limit) || 50));
    const mine = this.data.notifications
      .filter((n) => n.userId === user.id && (!unreadOnly || !n.readAt))
      .sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt));
    return {
      notifications: mine.slice(0, cap).map((n) => this.#notificationView(n)),
      unread: this.unreadCounts(user.id),
    };
  }
  markNotificationRead(user, notificationId) {
    const n = this.data.notifications.find((x) => x.id === notificationId && x.userId === user.id);
    if (!n) fail('not_found', 404, 'الإشعار غير موجود.');
    if (!n.readAt) { n.readAt = this.now(); this.save(); }
    this.#emit(user.id, {kind: 'unread'});
    return {notification: this.#notificationView(n), unread: this.unreadCounts(user.id)};
  }
  markAllNotificationsRead(user) {
    let changed = 0;
    for (const n of this.data.notifications) {
      if (n.userId === user.id && !n.readAt) { n.readAt = this.now(); changed++; }
    }
    if (changed) this.save();
    this.#emit(user.id, {kind: 'unread'});
    return {marked: changed, unread: this.unreadCounts(user.id)};
  }
  deleteNotification(user, notificationId) {
    const before = this.data.notifications.length;
    this.data.notifications = this.data.notifications
      .filter((n) => !(n.id === notificationId && n.userId === user.id));
    if (this.data.notifications.length === before) fail('not_found', 404, 'الإشعار غير موجود.');
    this.save();
    this.#emit(user.id, {kind: 'unread'});
    return {deleted: true, unread: this.unreadCounts(user.id)};
  }
  clearReadNotifications(user) {
    const before = this.data.notifications.length;
    this.data.notifications = this.data.notifications
      .filter((n) => !(n.userId === user.id && n.readAt));
    const deleted = before - this.data.notifications.length;
    if (deleted) this.save();
    return {deleted, unread: this.unreadCounts(user.id)};
  }

  // ----- messaging: strict contact rules, private threads -----
  // student↔teacher only via a shared active enrollment; student↔admin;
  // teacher↔teacher only via a shared course; admin↔anyone;
  // student↔student is disallowed by default (privacy / anti-spam).
  #sharedCourses(a, b) {
    return this.data.courses.filter((course) => {
      const aIn = course.teacherIds.includes(a.id) || this.isAssistant(a, course)
        || this.enrollmentOf(a.id, course.id)?.status === 'active';
      const bIn = course.teacherIds.includes(b.id) || this.isAssistant(b, course)
        || this.enrollmentOf(b.id, course.id)?.status === 'active';
      return aIn && bIn;
    });
  }
  // Phase 10 contact rules on top of phase 6: registrar ↔ students,
  // teachers and admin; department head ↔ own-department teachers,
  // students enrolled in department courses, and admin; assistant ↔
  // students in assigned sections, course teachers, and admin.
  #deptTeacherIds(departmentId) {
    return new Set(this.data.courses
      .filter((c) => c.departmentId === departmentId)
      .flatMap((c) => c.teacherIds));
  }
  #deptStudentIds(departmentId) {
    const courseIds = new Set(this.data.courses
      .filter((c) => c.departmentId === departmentId).map((c) => c.id));
    return new Set(this.data.enrollments
      .filter((e) => e.status === 'active' && courseIds.has(e.courseId))
      .map((e) => e.studentId));
  }
  canMessage(a, b) {
    if (!a || !b || a.id === b.id) return false;
    if (a.status !== 'active' || b.status !== 'active') return false;
    if (a.role === 'admin' || b.role === 'admin') return true;
    if (a.role === 'student' && b.role === 'student') return false;
    const pair = [a.role, b.role];
    if (pair.includes('registrar')) {
      const other = a.role === 'registrar' ? b : a;
      return ['student', 'teacher'].includes(other.role);
    }
    if (pair.includes('department_head')) {
      const head = a.role === 'department_head' ? a : b;
      const other = head === a ? b : a;
      if (!head.departmentId) return false;
      if (other.role === 'teacher') {
        return other.departmentId === head.departmentId
          || this.#deptTeacherIds(head.departmentId).has(other.id);
      }
      if (other.role === 'student') {
        return this.#deptStudentIds(head.departmentId).has(other.id);
      }
      return false;
    }
    if (pair.includes('assistant')) {
      const ta = a.role === 'assistant' ? a : b;
      const other = ta === a ? b : a;
      const sections = this.assistantSections(ta);
      if (other.role === 'student') {
        const sectionIds = new Set(sections.map((x) => x.id));
        return this.data.enrollments.some((e) => e.studentId === other.id
          && e.status === 'active' && sectionIds.has(e.sectionId));
      }
      if (other.role === 'teacher') {
        const courseIds = new Set(sections.map((x) => x.courseId));
        return this.data.courses.some((c) => courseIds.has(c.id)
          && c.teacherIds.includes(other.id));
      }
      return false;
    }
    return this.#sharedCourses(a, b).length > 0;
  }
  #contactView(me, other) {
    const shared = this.#sharedCourses(me, other);
    return {
      id: other.id, name: other.name, role: other.role,
      context: shared.map((c) => `${c.code} — ${c.titleAr}`).join('، ')
        || (other.role === 'admin' ? 'إدارة الجامعة'
          : other.role === 'registrar' ? 'شؤون الطلبة'
          : other.role === 'department_head' ? 'رئيس القسم' : ''),
      courseIds: shared.map((c) => c.id),
      blockedByMe: this.#isBlocked(me.id, other.id),
    };
  }
  listContacts(user, {q = ''} = {}) {
    const needle = String(q || '').trim().toLowerCase();
    const all = (this.users?.users || []).filter((other) =>
      other.id !== user.id && this.canMessage(user, other));
    return {
      contacts: all
        .filter((other) => !needle || other.name.toLowerCase().includes(needle)
          || this.#sharedCourses(user, other).some((c) =>
            c.code.toLowerCase().includes(needle) || c.titleAr.includes(needle)))
        .sort((x, y) => x.name.localeCompare(y.name, 'ar'))
        .slice(0, 100)
        .map((other) => this.#contactView(user, other)),
    };
  }
  #conversationById(id) { return this.data.conversations.find((c) => c.id === id) || null; }
  #directConversation(aId, bId) {
    return this.data.conversations.find((c) =>
      c.participantIds.length === 2
      && c.participantIds.includes(aId) && c.participantIds.includes(bId)) || null;
  }
  #getOrCreateConversation(a, b, {courseId = null, sectionId = null} = {}) {
    let conversation = this.#directConversation(a.id, b.id);
    if (!conversation) {
      conversation = {
        id: randomUUID(), participantIds: [a.id, b.id],
        courseId, sectionId, createdBy: a.id,
        createdAt: this.now(), lastMessageAt: null,
      };
      this.data.conversations.push(conversation);
    } else if (courseId && !conversation.courseId) {
      conversation.courseId = courseId;
      conversation.sectionId = sectionId;
    }
    return conversation;
  }
  #otherParticipant(conversation, userId) {
    const otherId = conversation.participantIds.find((id) => id !== userId);
    return this.users?.byId(otherId) || {id: otherId, name: 'حساب محذوف', role: 'student', status: 'disabled'};
  }
  #conversationView(user, conversation) {
    const other = this.#otherParticipant(conversation, user.id);
    const messages = this.data.messages.filter((m) => m.conversationId === conversation.id);
    const last = messages.at(-1) || null;
    const course = conversation.courseId ? this.courseById(conversation.courseId) : null;
    return {
      id: conversation.id,
      other: {id: other.id, name: other.name, role: other.role},
      context: course ? `${course.code} — ${course.titleAr}` : (other.role === 'admin' ? 'إدارة الجامعة' : ''),
      courseId: conversation.courseId || null,
      lastMessage: last ? {
        body: last.body.slice(0, 140), senderId: last.senderId,
        mine: last.senderId === user.id, broadcastLabel: last.broadcastLabel || null,
        createdAt: last.createdAt,
      } : null,
      lastMessageAt: conversation.lastMessageAt,
      unread: messages.filter((m) => m.senderId !== user.id && !m.readBy?.[user.id]).length,
      blockedByMe: this.#isBlocked(user.id, other.id),
    };
  }
  listConversations(user, {q = ''} = {}) {
    const needle = String(q || '').trim().toLowerCase();
    const mine = this.data.conversations
      .filter((c) => c.participantIds.includes(user.id))
      .map((c) => this.#conversationView(user, c))
      .filter((c) => !needle || c.other.name.toLowerCase().includes(needle)
        || c.context.toLowerCase().includes(needle)
        || (c.lastMessage?.body || '').toLowerCase().includes(needle))
      .sort((a, b) => String(b.lastMessageAt || '').localeCompare(String(a.lastMessageAt || '')));
    return {conversations: mine, unread: this.unreadCounts(user.id)};
  }
  startConversation(user, input = {}) {
    const other = this.users?.byId(input.userId || '');
    if (!other || !this.canMessage(user, other)) {
      fail('forbidden', 403,
        'لا يمكنك مراسلة هذا الحساب. الطالب يراسل دكاترة مقرراته والإدارة فقط، ولا توجد مراسلة بين الطلاب.');
    }
    const conversation = this.#getOrCreateConversation(user, other,
      {courseId: input.courseId || null});
    this.save();
    return {conversation: this.#conversationView(user, conversation)};
  }
  #requireConversation(user, conversationId) {
    const conversation = this.#conversationById(conversationId);
    if (!conversation || !conversation.participantIds.includes(user.id)) {
      fail('not_found', 404, 'المحادثة غير موجودة.');
    }
    return conversation;
  }
  #messageView(user, message) {
    const otherId = this.#conversationById(message.conversationId)
      ?.participantIds.find((id) => id !== message.senderId);
    return {
      id: message.id, conversationId: message.conversationId,
      senderId: message.senderId, senderName: this.#userName(message.senderId),
      mine: message.senderId === user.id, body: message.body,
      broadcastLabel: message.broadcastLabel || null,
      createdAt: message.createdAt,
      seenAt: message.senderId === user.id ? (message.readBy?.[otherId] || null) : null,
    };
  }
  getConversation(user, conversationId) {
    const conversation = this.#requireConversation(user, conversationId);
    const other = this.#otherParticipant(conversation, user.id);
    // Opening the thread marks incoming messages read (read receipts).
    let changed = false;
    for (const m of this.data.messages) {
      if (m.conversationId === conversation.id && m.senderId !== user.id && !m.readBy?.[user.id]) {
        m.readBy = {...(m.readBy || {}), [user.id]: this.now()};
        changed = true;
      }
    }
    if (changed) {
      this.save();
      this.#emit(other.id, {kind: 'message-read', conversationId: conversation.id});
      this.#emit(user.id, {kind: 'unread'});
    }
    return {
      conversation: this.#conversationView(user, conversation),
      canSend: this.canMessage(user, other)
        && !this.#isBlocked(other.id, user.id) && !this.#isBlocked(user.id, other.id),
      blockedByMe: this.#isBlocked(user.id, other.id),
      messages: this.data.messages
        .filter((m) => m.conversationId === conversation.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(-300)
        .map((m) => this.#messageView(user, m)),
    };
  }
  #checkMessageRate(userId) {
    const now = this.clock();
    const recent = (this.messageRate.get(userId) || []).filter((t) => now - t < 60000);
    if (recent.length >= 20) {
      fail('rate_limited', 429, 'أرسلت رسائل كثيرة بسرعة. انتظر دقيقة ثم حاول مجدداً.');
    }
    recent.push(now);
    this.messageRate.set(userId, recent);
  }
  #deliverMessage(sender, recipient, conversation, body, {broadcastLabel = null} = {}) {
    const message = {
      id: randomUUID(), conversationId: conversation.id, senderId: sender.id,
      body, broadcastLabel, createdAt: this.now(), readBy: {[sender.id]: this.now()},
    };
    this.data.messages.push(message);
    conversation.lastMessageAt = message.createdAt;
    this.#notify([recipient.id], {
      category: broadcastLabel && ['admin', 'registrar', 'department_head'].includes(sender.role) ? 'system' : 'messages',
      type: 'message.new',
      title: broadcastLabel
        ? `${broadcastLabel} من ${sender.name}`
        : `رسالة جديدة من ${sender.name}`,
      body: body.slice(0, 160),
      link: `#/messages/${conversation.id}`,
      courseId: conversation.courseId || null, actor: sender,
    });
    this.#emit(recipient.id, {
      kind: 'message', conversationId: conversation.id,
      message: this.#messageView(recipient, message),
    });
    return message;
  }
  sendMessage(user, conversationId, input = {}) {
    const conversation = this.#requireConversation(user, conversationId);
    const other = this.#otherParticipant(conversation, user.id);
    if (!this.canMessage(user, other)) {
      fail('forbidden', 403,
        'لم تعد مراسلة هذا الحساب متاحة (قد يكون التسجيل أو الإسناد تغيّر). تواصل مع الإدارة عند الحاجة.');
    }
    if (this.#isBlocked(other.id, user.id)) {
      fail('blocked', 403, 'لا يمكن إرسال الرسالة إلى هذا الحساب.');
    }
    if (this.#isBlocked(user.id, other.id)) {
      fail('blocked', 403, 'لقد حظرت هذا الحساب. ألغِ الحظر أولاً إن أردت مراسلته.');
    }
    const body = cleanText(input.body, {min: 1, max: 2000, label: 'نص الرسالة'});
    this.#checkMessageRate(user.id);
    const message = this.#deliverMessage(user, other, conversation, body);
    this.save();
    return {message: this.#messageView(user, message), unread: this.unreadCounts(user.id)};
  }
  // Teacher → all enrolled students of a course/section. Delivered into
  // each student's private thread with the teacher; replies stay private
  // and students never see each other.
  messageCourseStudents(actor, courseId, input = {}) {
    const course = this.#requireCourse(courseId);
    this.#requireTeacherOrAssistant(actor, course, 'content.announce');
    this.#requireWritable(course);
    const body = cleanText(input.body, {min: 1, max: 2000, label: 'نص الرسالة'});
    let section = null;
    if (input.sectionId) {
      section = this.#requireSection(input.sectionId);
      if (section.courseId !== course.id) fail('not_found', 404, 'الشعبة غير موجودة في هذا المقرر.');
    }
    if (actor.role === 'assistant') {
      const mine = this.assistantSections(actor, course.id);
      if (section && !mine.some((x) => x.id === section.id)) {
        fail('not_found', 404, 'الشعبة غير موجودة في هذا المقرر.');
      }
      if (!section && mine.length === 1) section = mine[0];
      else if (!section) {
        // Multiple assigned sections: deliver to their students only.
        const ids = [...this.#assistantStudentIds(actor, course)];
        if (!ids.length) fail('field', 400, 'لا طلاب مسجلين لتصلهم الرسالة.');
        this.#checkMessageRate(actor.id);
        let delivered = 0;
        for (const studentId of ids) {
          const student = this.users?.byId(studentId);
          if (!student || student.status !== 'active' || this.#isBlocked(student.id, actor.id)) continue;
          const conversation = this.#getOrCreateConversation(actor, student, {courseId: course.id});
          this.#deliverMessage(actor, student, conversation, body,
            {broadcastLabel: `رسالة جماعية · ${course.code}`});
          delivered++;
        }
        this.log('message.course_broadcast', actor, `${course.code} ← ${delivered} طالباً (مساعد)`);
        this.save();
        return {delivered, recipientCount: ids.length};
      }
    }
    const studentIds = this.#enrolledStudentIds(course.id, section?.id || null);
    if (!studentIds.length) fail('field', 400, 'لا طلاب مسجلين لتصلهم الرسالة.');
    this.#checkMessageRate(actor.id);
    const label = `رسالة جماعية · ${course.code}${section ? ` · ${section.name}` : ''}`;
    let delivered = 0;
    for (const studentId of studentIds) {
      const student = this.users?.byId(studentId);
      if (!student || student.status !== 'active') continue;
      if (this.#isBlocked(student.id, actor.id)) continue;
      const conversation = this.#getOrCreateConversation(actor, student,
        {courseId: course.id, sectionId: section?.id || null});
      this.#deliverMessage(actor, student, conversation, body, {broadcastLabel: label});
      delivered++;
    }
    this.log('message.course_broadcast', actor,
      `${course.code}${section ? ` · ${section.name}` : ''} ← ${delivered} طالباً`);
    this.save();
    return {delivered, recipientCount: studentIds.length};
  }
  // Admin broadcast: notification (system category) + message in each
  // recipient's private thread with the admin. Preview first for the UI
  // confirmation with the exact recipient count.
  #broadcastRecipients(actor, input = {}) {
    const audience = input.audience || 'all';
    // Phase 10 scoped broadcasts, enforced here regardless of UI.
    if (actor.role === 'registrar') {
      if (audience !== 'role:student') {
        fail('forbidden', 403, 'شؤون الطلبة ترسل الإعلانات لكل الطلاب فقط.');
      }
    } else if (actor.role === 'department_head') {
      if (audience !== 'department:teachers') {
        fail('forbidden', 403, 'رئيس القسم يرسل الإعلانات لدكاترة قسمه فقط.');
      }
      if (!actor.departmentId) fail('forbidden', 403, 'حسابك غير مرتبط بقسم بعد. تواصل مع الأدمن.');
      const ids = new Set([...this.#deptTeacherIds(actor.departmentId),
        ...(this.users?.users || [])
          .filter((u) => u.role === 'teacher' && u.departmentId === actor.departmentId)
          .map((u) => u.id)]);
      return [...ids].map((id) => this.users?.byId(id))
        .filter((u) => u && u.status === 'active' && u.id !== actor.id);
    } else if (actor.role !== 'admin') {
      fail('forbidden', 403, 'الإعلانات الجماعية للإدارة وشؤون الطلبة ورؤساء الأقسام فقط.');
    }
    let recipients;
    if (audience === 'all') {
      recipients = (this.users?.users || []).filter((u) => u.status === 'active');
    } else if (audience.startsWith('role:')) {
      const role = audience.slice(5);
      if (!['admin', 'registrar', 'department_head', 'teacher', 'assistant', 'student'].includes(role)) fail('field', 400, 'جمهور الإعلان غير صالح.');
      recipients = (this.users?.users || []).filter((u) => u.status === 'active' && u.role === role);
    } else if (audience.startsWith('course:')) {
      const course = this.#requireCourse(audience.slice(7));
      const ids = new Set([...this.#enrolledStudentIds(course.id), ...course.teacherIds]);
      recipients = [...ids].map((id) => this.users?.byId(id))
        .filter((u) => u && u.status === 'active');
    } else {
      fail('field', 400, 'جمهور الإعلان غير صالح.');
    }
    return recipients.filter((u) => u.id !== actor.id);
  }
  broadcastPreview(actor, input = {}) {
    return {recipientCount: this.#broadcastRecipients(actor, input).length};
  }
  adminBroadcast(actor, input = {}) {
    const recipients = this.#broadcastRecipients(actor, input); // scope first
    const title = cleanText(input.title, {min: 2, max: 160, label: 'عنوان إعلان الإدارة'});
    const body = cleanText(input.body, {min: 1, max: 2000, label: 'نص إعلان الإدارة'});
    if (!recipients.length) fail('field', 400, 'لا مستلمين في الجمهور المختار.');
    this.#checkMessageRate(actor.id);
    for (const recipient of recipients) {
      const conversation = this.#getOrCreateConversation(actor, recipient, {});
      this.#deliverMessage(actor, recipient, conversation, `${title}\n${body}`,
        {broadcastLabel: actor.role === 'department_head' ? 'إعلان رئيس القسم'
          : actor.role === 'registrar' ? 'إعلان شؤون الطلبة' : 'إعلان الإدارة'});
    }
    this.log('message.admin_broadcast', actor,
      `${input.audience || 'all'} ← ${recipients.length} مستلماً: ${title}`);
    this.save();
    return {delivered: recipients.length, recipientCount: recipients.length};
  }
  // ----- blocking & reporting -----
  #isBlocked(blockerId, blockedId) {
    return this.data.messageBlocks.some((b) =>
      b.blockerId === blockerId && b.blockedId === blockedId);
  }
  listBlocks(user) {
    return {
      blocks: this.data.messageBlocks.filter((b) => b.blockerId === user.id)
        .map((b) => {
          const other = this.users?.byId(b.blockedId);
          return {userId: b.blockedId, name: other?.name || 'حساب محذوف',
            role: other?.role || 'student', createdAt: b.createdAt};
        }),
    };
  }
  blockUser(user, input = {}) {
    const other = this.users?.byId(input.userId || '');
    if (!other || other.id === user.id) fail('not_found', 404, 'الحساب غير موجود.');
    if (['admin', 'registrar', 'department_head'].includes(other.role)) fail('forbidden', 403, 'لا يمكن حظر حسابات الإدارة وشؤون الطلبة ورؤساء الأقسام.');
    if (!this.#isBlocked(user.id, other.id)) {
      this.data.messageBlocks.push({blockerId: user.id, blockedId: other.id, createdAt: this.now()});
      this.log('message.block', user, `حظر ${other.username}`);
      this.save();
    }
    return this.listBlocks(user);
  }
  unblockUser(user, blockedId) {
    this.data.messageBlocks = this.data.messageBlocks
      .filter((b) => !(b.blockerId === user.id && b.blockedId === blockedId));
    this.save();
    return this.listBlocks(user);
  }
  reportMessage(user, messageId, input = {}) {
    const message = this.data.messages.find((m) => m.id === messageId);
    const conversation = message && this.#conversationById(message.conversationId);
    if (!message || !conversation || !conversation.participantIds.includes(user.id)) {
      fail('not_found', 404, 'الرسالة غير موجودة.');
    }
    if (message.senderId === user.id) fail('field', 400, 'لا يمكنك الإبلاغ عن رسالتك أنت.');
    const reason = cleanText(input.reason, {min: 3, max: 500, label: 'سبب الإبلاغ'});
    if (this.data.messageReports.some((r) =>
      r.messageId === message.id && r.reporterId === user.id && r.status === 'open')) {
      fail('already', 409, 'أبلغت عن هذه الرسالة مسبقاً وهي قيد مراجعة الإدارة.');
    }
    const report = {
      id: randomUUID(), messageId: message.id, conversationId: conversation.id,
      reporterId: user.id, reportedUserId: message.senderId, reason,
      status: 'open', createdAt: this.now(), resolvedBy: null, resolvedAt: null,
    };
    this.data.messageReports.push(report);
    this.log('message.report', user,
      `إبلاغ عن رسالة من ${this.users?.byId(message.senderId)?.username || message.senderId}`);
    this.save();
    return {reported: true, id: report.id};
  }
  // Admin sees ONLY reported threads (privacy), with reporter + reason.
  listReports(actor) {
    this.#requireAdmin(actor);
    return {
      reports: [...this.data.messageReports]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => ({
          id: r.id, status: r.status, reason: r.reason, createdAt: r.createdAt,
          reporter: {id: r.reporterId, name: this.#userName(r.reporterId)},
          reported: {id: r.reportedUserId, name: this.#userName(r.reportedUserId),
            username: this.users?.byId(r.reportedUserId)?.username || null,
            role: this.users?.byId(r.reportedUserId)?.role || null,
            status: this.users?.byId(r.reportedUserId)?.status || null},
          resolvedBy: r.resolvedBy, resolvedAt: r.resolvedAt,
        })),
    };
  }
  reportDetail(actor, reportId) {
    this.#requireAdmin(actor);
    const report = this.data.messageReports.find((r) => r.id === reportId);
    if (!report) fail('not_found', 404, 'البلاغ غير موجود.');
    const conversation = this.#conversationById(report.conversationId);
    return {
      report: {
        id: report.id, status: report.status, reason: report.reason,
        createdAt: report.createdAt,
        reporter: {id: report.reporterId, name: this.#userName(report.reporterId)},
        reported: {id: report.reportedUserId, name: this.#userName(report.reportedUserId),
          username: this.users?.byId(report.reportedUserId)?.username || null,
          role: this.users?.byId(report.reportedUserId)?.role || null,
          status: this.users?.byId(report.reportedUserId)?.status || null},
      },
      // Only this reported thread is exposed to the admin.
      messages: this.data.messages
        .filter((m) => m.conversationId === conversation?.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((m) => ({
          id: m.id, senderId: m.senderId, senderName: this.#userName(m.senderId),
          body: m.body, broadcastLabel: m.broadcastLabel || null,
          createdAt: m.createdAt, reported: m.id === report.messageId,
        })),
    };
  }
  dismissReport(actor, reportId) {
    this.#requireAdmin(actor);
    const report = this.data.messageReports.find((r) => r.id === reportId);
    if (!report) fail('not_found', 404, 'البلاغ غير موجود.');
    report.status = 'dismissed';
    report.resolvedBy = actor.username;
    report.resolvedAt = this.now();
    this.log('message.report.dismiss', actor, `بلاغ ${report.id}`);
    this.save();
    return {dismissed: true, id: report.id};
  }

  courseStorageBytes(courseId) {
    return this.data.files.filter((f) => f.courseId === courseId)
      .reduce((sum, f) => sum + f.size, 0);
  }
  storageStats() {
    const byCourse = this.data.courses.map((c) => ({
      courseId: c.id, code: c.code, titleAr: c.titleAr,
      files: this.data.files.filter((f) => f.courseId === c.id).length,
      bytes: this.courseStorageBytes(c.id),
    })).filter((c) => c.files > 0).sort((a, b) => b.bytes - a.bytes);
    return {
      totalBytes: this.data.files.reduce((sum, f) => sum + f.size, 0),
      totalFiles: this.data.files.length,
      lectureFiles: this.data.files.filter((f) => f.kind === 'lecture').length,
      submissionFiles: this.data.files.filter((f) => f.kind === 'submission').length,
      excuseFiles: this.data.files.filter((f) => f.kind === 'excuse').length,
      courseQuotaBytes: this.fileLimits.courseQuotaBytes,
      topCourses: byCourse.slice(0, 5),
    };
  }
  // ---------- reports & analytics (phase 7) ----------
  // Definitions (also shown in UI help + README-AR):
  // - Student course percentage: earned / max over GRADED items only
  //   (assignments, quizzes best attempt, manual items). Ungraded or
  //   hidden-result items are «بيانات غير مكتملة», never silent zeros.
  // - Average/median/pass rate: over students who have a percentage.
  //   Pass = percentage >= pass threshold (default 60, admin-configurable).
  // - Submission rate: submissions / (active enrolled x published
  //   assignments whose deadline has passed). Late rate: late / submitted.
  // - Quiz average: pooled best-attempt percentages of graded attempts.
  // - Dropped enrollments are excluded from course metrics; disabled
  //   accounts are excluded from active/at-risk counts, but their
  //   historical grades remain in course aggregates while enrolled.
  // - Activity logins are lastLoginAt-based, not session analytics.
  #passThreshold() {
    const raw = this.data.settings?.passThreshold
      ?? this.passThresholdOption
      ?? process.env.MASAR_PASS_THRESHOLD
      ?? 60;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 && value <= 100 ? round2(value) : 60;
  }
  reportSettings() {
    return {
      passThreshold: this.#passThreshold(),
      source: this.data.settings?.passThreshold !== undefined
        ? 'settings' : (this.passThresholdOption !== undefined
          || process.env.MASAR_PASS_THRESHOLD !== undefined ? 'environment' : 'default'),
      atRiskMinGradedItems: 2,
      atRiskMissingAssignments: 2,
      atRiskNoLoginDays: 14,
      classAverageMinCohort: 5,
      absenceThreshold: this.#absenceThresholdGlobal(),
      attendanceLateMinutes: ATTENDANCE_LATE_MINUTES,
      attendanceEditDays: ATTENDANCE_EDIT_DAYS,
      attendanceMinSessionsForBar: ATTENDANCE_MIN_SESSIONS_FOR_BAR,
    };
  }
  setPassThreshold(actor, input = {}) {
    this.#requireAdmin(actor);
    const value = cleanNumber(input.passThreshold, {min: 0, max: 100, label: 'حد النجاح'});
    this.data.settings = {...(this.data.settings || {}), passThreshold: value};
    this.log('report.settings', actor, `passThreshold=${value}`);
    this.save();
    return this.reportSettings();
  }
  reportDefinitions() {
    return {
      percentage: 'نسبة الطالب في المقرر = العلامات المحققة ÷ العلامات القصوى للبنود المصححة فقط (واجبات، أفضل محاولة اختبار، بنود يدوية). البنود غير المصححة أو المخفية النتائج تظهر كبيانات غير مكتملة ولا تُحسب صفراً.',
      average: 'المتوسط والوسيط ونسبة النجاح تُحسب على الطلاب الذين لديهم نسبة محسوبة فقط، وعدد من لا علامات لهم يظهر منفصلاً.',
      passRate: `الناجح من بلغت نسبته حد النجاح (${this.#passThreshold()}٪) أو تجاوزته.`,
      submissionRate: 'نسبة التسليم = التسليمات ÷ (الطلاب المسجلون فعلياً × الواجبات المنشورة التي انتهى موعدها). نسبة التأخير = التسليمات المتأخرة ÷ كل التسليمات.',
      quizAverage: 'متوسط الاختبارات = متوسط نسب أفضل محاولة مصححة لكل طالب في كل اختبار منشور.',
      sectionFill: 'امتلاء الشعبة = المسجلون فعلياً ÷ سعة الشعبة، والمتوسط هو متوسط نسب الشُعب ذات السعة المحددة.',
      atRisk: 'المعرّض للخطر يظهر دائماً مع أسبابه الصريحة: متوسط مقرر دون حد النجاح مع بندين مصححين على الأقل، أو واجبان مفقودان بعد موعدهما أو أكثر، أو متوسط اختبارات دون حد النجاح، أو تجاوز حد الغياب في مقرر، أو عدم تسجيل دخول منذ 14 يوماً أو أكثر وهو مسجل في مقرر فعّال.',
      attendance: `نسبة الحضور = (حاضر + متأخر) ÷ الجلسات المنعقدة مستبعداً الملغاة والغياب بعذر، وغير المرصود يدخل المقام ولا يُحسب حاضراً. نسبة الغياب = غائب ÷ المقام نفسه. حد الغياب العام ${this.#absenceThresholdGlobal()}٪ ويمكن تشديده لمقرر بعينه. تجاوزه بعد ${ATTENDANCE_MIN_SESSIONS_FOR_BAR} جلسات محسوبة على الأقل يُظهر علم «حرمان» تنبيهياً فقط لا يمنع العلامات أو الاختبارات تلقائياً.`,
      activity: 'نشاط الدخول مبني على آخر تسجيل دخول مسجل لكل حساب، وليس تتبعاً للجلسات أو الصفحات.',
      weightedAverage: 'المتوسط المرجح التقريبي = مجموع (نسبة المقرر × ساعاته المعتمدة) ÷ مجموع الساعات، للمقررات ذات النسبة المحسوبة فقط. ليس معدلاً رسمياً.',
      classAverage: 'متوسط الصف للطالب تجميعي فقط ويظهر إذا كان عدد الطلاب ذوي النسب المحسوبة 5 أو أكثر، دون أسماء أو ترتيب.',
      transcript: 'كشف العلامات غير رسمي: لا توجد بعد دورة اعتماد من شؤون الطلبة، فلا يُستخدم كوثيقة رسمية.',
      dropped: 'التسجيلات المسحوبة مستبعدة من مؤشرات المقرر، والحسابات الموقوفة مستبعدة من عدّادات النشاط والمعرضين للخطر مع بقاء علاماتهم التاريخية في مجاميع المقرر ما دام تسجيلهم فعّالاً.',
    };
  }
  #reportFilters(input = {}) {
    const filters = {
      term: String(input.term || '').trim(),
      courseId: String(input.courseId || '').trim(),
      sectionId: String(input.sectionId || '').trim(),
      status: String(input.status || '').trim(),
      from: String(input.from || '').trim(),
      to: String(input.to || '').trim(),
    };
    if (filters.status && !['active', 'archived'].includes(filters.status)) {
      fail('field', 400, 'حالة المقرر في الفلتر غير صالحة.');
    }
    if (filters.courseId) this.#requireCourse(filters.courseId);
    if (filters.sectionId) {
      const section = this.#requireSection(filters.sectionId);
      if (filters.courseId && section.courseId !== filters.courseId) {
        fail('field', 400, 'الشعبة المختارة لا تنتمي إلى المقرر المختار.');
      }
      if (!filters.courseId) filters.courseId = section.courseId;
    }
    for (const key of ['from', 'to']) {
      if (filters[key] && Number.isNaN(new Date(filters[key]).getTime())) {
        fail('field', 400, 'تاريخ الفلتر غير صالح.');
      }
    }
    if (filters.from && filters.to
      && new Date(filters.from).getTime() > new Date(filters.to).getTime()) {
      fail('field', 400, 'تاريخ البداية يجب أن يسبق تاريخ النهاية.');
    }
    return filters;
  }
  #filteredCourses(filters) {
    return this.data.courses
      .filter((c) => !filters.term || c.term === filters.term)
      .filter((c) => !filters.courseId || c.id === filters.courseId)
      .filter((c) => !filters.status || c.status === filters.status)
      .sort((a, b) => a.term.localeCompare(b.term) || a.code.localeCompare(b.code));
  }
  #studentCourseReport(course, enrollment, viewer = null) {
    const items = this.#gradebookItems(course);
    const row = this.#gradebookRow(course, items, enrollment,
      {withUsername: true, viewer});
    const now = this.clock();
    const assignments = this.data.assignments
      .filter((a) => a.courseId === course.id && a.status === 'published');
    const dueAssignments = assignments.filter((a) => new Date(a.dueAt).getTime() <= now);
    const submissions = this.data.submissions
      .filter((s) => s.courseId === course.id && s.studentId === enrollment.studentId
        && assignments.some((a) => a.id === s.assignmentId));
    const submittedIds = new Set(submissions.map((s) => s.assignmentId));
    const missing = dueAssignments.filter((a) => !submittedIds.has(a.id));
    const quizzes = this.data.quizzes
      .filter((q) => q.courseId === course.id && q.status === 'published' && !q.archived);
    const quizBestPcts = [];
    let quizSubmittedPairs = 0;
    let pendingEssay = false;
    for (const quiz of quizzes) {
      const attempts = this.#quizAttempts(quiz.id)
        .filter((a) => a.studentId === enrollment.studentId && a.status === 'submitted');
      if (attempts.length) quizSubmittedPairs += 1;
      if (attempts.some((a) => a.totalScore === null)) pendingEssay = true;
      if (viewer?.role === 'student' && !this.#resultsVisible(quiz)) continue;
      const graded = attempts.filter((a) => a.totalScore !== null);
      const total = this.#quizTotalPoints(quiz);
      if (graded.length && total > 0) {
        quizBestPcts.push(round2((Math.max(...graded.map((a) => a.totalScore)) / total) * 100));
      }
    }
    const gradedCount = Object.values(row.scores).filter((s) => s !== null).length;
    const student = this.users?.byId(enrollment.studentId);
    const threshold = this.#passThreshold();
    const quizAverage = meanOf(quizBestPcts);
    const reasons = [];
    if (row.percentage !== null && row.percentage < threshold && gradedCount >= 2) {
      reasons.push({
        code: 'low_average', courseId: course.id,
        text: `متوسط ${course.code} ${row.percentage}٪ دون حد النجاح ${threshold}٪ (${gradedCount} بنود مصححة)`,
      });
    }
    if (missing.length >= 2) {
      reasons.push({
        code: 'missing_assignments', courseId: course.id,
        text: `${missing.length} واجبات مفقودة بعد موعدها في ${course.code}`,
      });
    }
    if (quizAverage !== null && quizAverage < threshold) {
      reasons.push({
        code: 'low_quiz_average', courseId: course.id,
        text: `متوسط اختبارات ${course.code} ${quizAverage}٪ دون حد النجاح ${threshold}٪`,
      });
    }
    const attendance = this.#attendanceSummary(course, enrollment.studentId);
    if (attendance.state === 'over') {
      reasons.push({
        code: 'absence_over_threshold', courseId: course.id,
        text: `غياب ${course.code} ${attendance.absencePercent}٪ تجاوز حد الغياب ${attendance.threshold}٪ (${attendance.absent} غياب من ${attendance.denominator} جلسات محسوبة)`,
      });
    }
    return {
      studentId: enrollment.studentId,
      name: student?.name || 'حساب محذوف',
      username: student?.username || null,
      accountStatus: student?.status || 'disabled',
      lastLoginAt: student?.lastLoginAt || null,
      enrollmentId: enrollment.id, enrollmentStatus: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
      sectionId: enrollment.sectionId || null,
      sectionName: this.sectionById(enrollment.sectionId)?.name || '',
      percentage: row.percentage, earned: row.earned, gradedMax: row.gradedMax,
      totalMax: row.totalMax, gradedCount, totalItems: items.length,
      incompleteCount: items.length - gradedCount,
      submittedCount: submissions.length,
      dueAssignmentCount: dueAssignments.length,
      dueSubmittedCount: dueAssignments.filter((a) => submittedIds.has(a.id)).length,
      missingCount: missing.length,
      missingTitles: missing.map((a) => a.title),
      lateCount: submissions.filter((s) => s.late).length,
      lastSubmissionAt: submissions.length
        ? submissions.map((s) => s.submittedAt).sort().at(-1) : null,
      quizAverage, quizBestPcts, quizSubmittedPairs, quizCount: quizzes.length,
      pendingEssay, attendance,
      passed: row.percentage === null ? null : row.percentage >= threshold,
      reasons,
    };
  }
  #aggregateReports(reports) {
    const percentages = reports.map((r) => r.percentage).filter((p) => p !== null);
    const threshold = this.#passThreshold();
    const dueSlots = reports.reduce((sum, r) => sum + r.dueAssignmentCount, 0);
    const dueSubmitted = reports.reduce((sum, r) => sum + r.dueSubmittedCount, 0);
    const submitted = reports.reduce((sum, r) => sum + r.submittedCount, 0);
    const late = reports.reduce((sum, r) => sum + r.lateCount, 0);
    const quizPcts = reports.flatMap((r) => r.quizBestPcts);
    const quizSlots = reports.reduce((sum, r) => sum + r.quizCount, 0);
    const quizPairs = reports.reduce((sum, r) => sum + r.quizSubmittedPairs, 0);
    return {
      enrolled: reports.length,
      gradedStudents: percentages.length,
      noGradesCount: reports.length - percentages.length,
      incompleteStudents: reports.filter((r) => r.incompleteCount > 0).length,
      average: meanOf(percentages),
      median: medianOf(percentages),
      passCount: percentages.filter((p) => p >= threshold).length,
      passRate: percentages.length
        ? round2((percentages.filter((p) => p >= threshold).length / percentages.length) * 100)
        : null,
      distribution: distributionOf(percentages),
      submissionRate: dueSlots ? round2((dueSubmitted / dueSlots) * 100) : null,
      lateRate: submitted ? round2((late / submitted) * 100) : null,
      quizAverage: meanOf(quizPcts),
      quizCompletionRate: quizSlots ? round2((quizPairs / quizSlots) * 100) : null,
      missingTotal: reports.reduce((sum, r) => sum + r.missingCount, 0),
      _percentages: percentages,
    };
  }
  #courseReport(course, {sectionId = ''} = {}) {
    const enrollments = this.data.enrollments
      .filter((e) => e.courseId === course.id && e.status === 'active'
        && (!sectionId || e.sectionId === sectionId));
    const reports = enrollments.map((e) => this.#studentCourseReport(course, e));
    const aggregate = this.#aggregateReports(reports);
    const sections = this.sectionsOf(course.id)
      .filter((sec) => !sectionId || sec.id === sectionId)
      .map((sec) => {
        const secReports = reports.filter((r) => r.sectionId === sec.id);
        const secAgg = this.#aggregateReports(secReports);
        delete secAgg._percentages;
        return {
          sectionId: sec.id, name: sec.name, status: sec.status,
          capacity: sec.capacity,
          fillPercent: sec.capacity
            ? round2((secReports.length / sec.capacity) * 100) : null,
          teachers: sec.teacherIds.map((id) => ({
            id, name: this.#userName(id),
            username: this.users?.byId(id)?.username || null,
          })),
          ...secAgg,
        };
      });
    const capped = sections.filter((sec) => sec.fillPercent !== null);
    const pendingSubmissions = this.data.submissions
      .filter((s) => s.courseId === course.id && s.score === null
        && enrollments.some((e) => e.studentId === s.studentId));
    const pendingEssays = this.data.quizAttempts
      .filter((a) => a.courseId === course.id && a.status === 'submitted'
        && a.totalScore === null
        && enrollments.some((e) => e.studentId === a.studentId));
    return {
      courseId: course.id, code: course.code, titleAr: course.titleAr,
      titleEn: course.titleEn, term: course.term, creditHours: course.creditHours,
      status: course.status,
      teachers: course.teacherIds.map((id) => ({
        id, name: this.#userName(id), username: this.users?.byId(id)?.username || null,
      })),
      droppedCount: this.data.enrollments
        .filter((e) => e.courseId === course.id && e.status === 'dropped').length,
      sectionCount: this.sectionsOf(course.id).length,
      averageSectionFill: capped.length
        ? round2(capped.reduce((sum, sec) => sum + sec.fillPercent, 0) / capped.length)
        : null,
      pendingGrading: pendingSubmissions.length + pendingEssays.length,
      pendingSubmissions: pendingSubmissions.length,
      pendingEssays: pendingEssays.length,
      storageBytes: this.courseStorageBytes(course.id),
      ...aggregate,
      sections,
      _studentReports: reports,
    };
  }
  #atRiskRows(courses) {
    const now = this.clock();
    const byStudent = new Map();
    for (const course of courses.filter((c) => c.status === 'active')) {
      const enrollments = this.data.enrollments
        .filter((e) => e.courseId === course.id && e.status === 'active');
      for (const enrollment of enrollments) {
        const student = this.users?.byId(enrollment.studentId);
        if (!student || student.status !== 'active') continue;
        const report = this.#studentCourseReport(course, enrollment);
        if (!report.reasons.length) {
          // Still track for the no-login check below.
          if (!byStudent.has(student.id)) {
            byStudent.set(student.id, {
              studentId: student.id, name: student.name, username: student.username,
              lastLoginAt: student.lastLoginAt || null, reasons: [], courses: [],
              oldestEnrollmentAt: enrollment.enrolledAt,
            });
          }
          const row = byStudent.get(student.id);
          if (enrollment.enrolledAt < row.oldestEnrollmentAt) {
            row.oldestEnrollmentAt = enrollment.enrolledAt;
          }
          continue;
        }
        if (!byStudent.has(student.id)) {
          byStudent.set(student.id, {
            studentId: student.id, name: student.name, username: student.username,
            lastLoginAt: student.lastLoginAt || null, reasons: [], courses: [],
            oldestEnrollmentAt: enrollment.enrolledAt,
          });
        }
        const row = byStudent.get(student.id);
        if (enrollment.enrolledAt < row.oldestEnrollmentAt) {
          row.oldestEnrollmentAt = enrollment.enrolledAt;
        }
        row.reasons.push(...report.reasons);
        if (!row.courses.some((c) => c.courseId === course.id)) {
          row.courses.push({
            courseId: course.id, code: course.code, titleAr: course.titleAr,
            sectionName: report.sectionName, percentage: report.percentage,
          });
        }
      }
    }
    const rows = [];
    for (const row of byStudent.values()) {
      const lastLogin = row.lastLoginAt ? new Date(row.lastLoginAt).getTime() : null;
      const enrolledSince = new Date(row.oldestEnrollmentAt).getTime();
      const inactive = lastLogin !== null
        ? now - lastLogin >= 14 * 24 * 3600 * 1000
        : now - enrolledSince >= 14 * 24 * 3600 * 1000;
      if (inactive) {
        row.reasons.push({
          code: 'no_login', courseId: null,
          text: row.lastLoginAt
            ? 'لم يسجل الدخول منذ 14 يوماً أو أكثر'
            : 'لم يسجل الدخول بعد رغم تسجيله منذ 14 يوماً أو أكثر',
        });
      }
      if (row.reasons.length) {
        const {oldestEnrollmentAt, ...rest} = row;
        rows.push(rest);
      }
    }
    return rows.sort((a, b) => b.reasons.length - a.reasons.length
      || a.name.localeCompare(b.name, 'ar'));
  }
  #teacherWorkload(courses, actor = null) {
    const courseIds = new Set(courses.map((c) => c.id));
    return (this.users?.users || [])
      .filter((u) => u.role === 'teacher'
        && (actor?.role !== 'department_head'
          || u.departmentId === actor.departmentId
          || this.#deptTeacherIds(actor.departmentId).has(u.id)))
      .map((teacher) => {
        const mine = courses.filter((c) => c.teacherIds.includes(teacher.id));
        const sections = this.data.sections
          .filter((sec) => courseIds.has(sec.courseId) && sec.teacherIds.includes(teacher.id));
        // Students/pending are scoped to the teacher's own sections, so a
        // shared course does not double-count another section's backlog.
        const sectionIds = new Set(sections.map((sec) => sec.id));
        const myEnrollments = this.data.enrollments
          .filter((e) => e.status === 'active' && sectionIds.has(e.sectionId));
        const studentIds = new Set(myEnrollments.map((e) => e.studentId));
        const pendingSubs = this.data.submissions
          .filter((s) => s.score === null && studentIds.has(s.studentId)
            && mine.some((c) => c.id === s.courseId)
            && myEnrollments.some((e) => e.studentId === s.studentId
              && e.courseId === s.courseId));
        const pendingEssays = this.data.quizAttempts
          .filter((a) => a.status === 'submitted' && a.totalScore === null
            && myEnrollments.some((e) => e.studentId === a.studentId
              && e.courseId === a.courseId));
        const pendingTimes = [...pendingSubs.map((s) => s.submittedAt),
          ...pendingEssays.map((a) => a.submittedAt)].sort();
        return {
          teacherId: teacher.id, name: teacher.name, username: teacher.username,
          accountStatus: teacher.status, lastLoginAt: teacher.lastLoginAt || null,
          courses: mine.length, sections: sections.length,
          students: studentIds.size,
          pendingGrading: pendingSubs.length + pendingEssays.length,
          pendingSubmissions: pendingSubs.length,
          pendingEssays: pendingEssays.length,
          oldestPendingAt: pendingTimes[0] || null,
          oldestPendingAgeDays: pendingTimes.length
            ? round2((this.clock() - new Date(pendingTimes[0]).getTime()) / 86400000)
            : null,
          assignmentsPublished: this.data.assignments
            .filter((a) => a.authorId === teacher.id && a.status === 'published'
              && courseIds.has(a.courseId)).length,
          quizzesPublished: this.data.quizzes
            .filter((q) => q.authorId === teacher.id && q.status === 'published'
              && !q.archived && courseIds.has(q.courseId)).length,
        };
      })
      .sort((a, b) => b.pendingGrading - a.pendingGrading
        || a.name.localeCompare(b.name, 'ar'));
  }
  #activityReport(filters, courses, actor = null) {
    const now = this.clock();
    const courseIds = new Set(courses.map((c) => c.id));
    const allUsers = this.users?.users || [];
    const users = actor?.role === 'department_head'
      ? allUsers.filter((u) => u.departmentId === actor.departmentId
        || this.#deptTeacherIds(actor.departmentId).has(u.id)
        || this.#deptStudentIds(actor.departmentId).has(u.id))
      : allUsers;
    const loginWindow = (days) => users.filter((u) => u.lastLoginAt
      && now - new Date(u.lastLoginAt).getTime() <= days * 86400000);
    const byRole = (list) => ({
      total: list.length,
      admins: list.filter((u) => u.role === 'admin').length,
      teachers: list.filter((u) => u.role === 'teacher').length,
      students: list.filter((u) => u.role === 'student').length,
    });
    const end = filters.to ? new Date(filters.to).getTime() : now;
    const start = filters.from
      ? new Date(filters.from).getTime() : end - 55 * 86400000;
    const bucketCount = Math.min(52, Math.max(1, Math.ceil((end - start) / (7 * 86400000)) || 1));
    const inRange = (iso) => {
      const t = new Date(iso).getTime();
      return t >= start && t <= end + 86399999;
    };
    const bucketOf = (iso) => Math.min(bucketCount - 1,
      Math.max(0, Math.floor((new Date(iso).getTime() - start) / (7 * 86400000))));
    const weeks = Array.from({length: bucketCount}, (_, i) => ({
      weekStart: new Date(start + i * 7 * 86400000).toISOString().slice(0, 10),
      submissions: 0, quizAttempts: 0, messages: 0,
    }));
    for (const s of this.data.submissions) {
      if (courseIds.has(s.courseId) && inRange(s.submittedAt)) {
        weeks[bucketOf(s.submittedAt)].submissions += 1;
      }
    }
    for (const a of this.data.quizAttempts) {
      if (a.status === 'submitted' && a.submittedAt
        && courseIds.has(a.courseId) && inRange(a.submittedAt)) {
        weeks[bucketOf(a.submittedAt)].quizAttempts += 1;
      }
    }
    for (const m of this.data.messages) {
      if ((!filters.courseId || m.courseId === filters.courseId) && inRange(m.createdAt)) {
        weeks[bucketOf(m.createdAt)].messages += 1;
      }
    }
    return {
      loginsLast7Days: byRole(loginWindow(7)),
      loginsLast30Days: byRole(loginWindow(30)),
      neverLoggedIn: users.filter((u) => !u.lastLoginAt).length,
      weeks,
    };
  }
  adminReports(actor, filtersInput = {}) {
    if (!can(actor, 'reports.view') && !can(actor, 'dept.analytics')) {
      fail('forbidden', 403, 'التقارير للأدمن وشؤون الطلبة ورئيس القسم (لقسمه) فقط.');
    }
    const filters = this.#reportFilters(filtersInput);
    let courses = this.#filteredCourses(filters);
    if (actor.role === 'department_head') {
      // Hard scope: other departments' courses never enter the report,
      // even if a foreign courseId filter was supplied.
      courses = courses.filter((c) => this.isDeptHeadOf(actor, c));
      if (filters.courseId && !courses.length) {
        fail('not_found', 404, 'المقرر غير موجود.');
      }
    }
    const courseReports = courses.map((course) =>
      this.#courseReport(course, {sectionId: filters.sectionId}));
    const users = this.users?.users || [];
    const cappedSections = courseReports.flatMap((c) => c.sections)
      .filter((sec) => sec.fillPercent !== null);
    const pendingTimes = [
      ...this.data.submissions
        .filter((s) => s.score === null && courses.some((c) => c.id === s.courseId))
        .map((s) => s.submittedAt),
      ...this.data.quizAttempts
        .filter((a) => a.status === 'submitted' && a.totalScore === null
          && courses.some((c) => c.id === a.courseId))
        .map((a) => a.submittedAt),
    ].sort();
    const termsMap = new Map();
    for (const report of courseReports) {
      const term = termsMap.get(report.term)
        || {term: report.term, courses: 0, enrolled: 0, percentages: []};
      term.courses += 1;
      term.enrolled += report.enrolled;
      term.percentages.push(...report._percentages);
      termsMap.set(report.term, term);
    }
    const threshold = this.#passThreshold();
    const terms = [...termsMap.values()].map((term) => ({
      term: term.term, courses: term.courses, enrolled: term.enrolled,
      gradedStudents: term.percentages.length,
      average: meanOf(term.percentages), median: medianOf(term.percentages),
      passRate: term.percentages.length
        ? round2((term.percentages.filter((p) => p >= threshold).length
          / term.percentages.length) * 100) : null,
    })).sort((a, b) => a.term.localeCompare(b.term));
    const cleanCourses = courseReports.map((report) => {
      const {_percentages, _studentReports, ...rest} = report;
      return rest;
    });
    return {
      generatedAt: this.now(),
      filters,
      settings: this.reportSettings(),
      definitions: this.reportDefinitions(),
      overview: {
        users: (() => {
          const scoped = actor.role === 'department_head'
            ? users.filter((u) => u.departmentId === actor.departmentId
              || this.#deptTeacherIds(actor.departmentId).has(u.id)
              || this.#deptStudentIds(actor.departmentId).has(u.id))
            : users;
          const by = (role) => scoped.filter((u) => u.role === role).length;
          return {
            total: scoped.length, admins: by('admin'), registrars: by('registrar'),
            departmentHeads: by('department_head'), teachers: by('teacher'),
            assistants: by('assistant'), students: by('student'),
            active: scoped.filter((u) => u.status === 'active').length,
            disabled: scoped.filter((u) => u.status === 'disabled').length,
          };
        })(),
        courses: courses.length,
        activeCourses: courses.filter((c) => c.status === 'active').length,
        archivedCourses: courses.filter((c) => c.status === 'archived').length,
        sections: courseReports.reduce((sum, c) => sum + c.sections.length, 0),
        enrollments: courseReports.reduce((sum, c) => sum + c.enrolled, 0),
        averageSectionFill: cappedSections.length
          ? round2(cappedSections.reduce((sum, sec) => sum + sec.fillPercent, 0)
            / cappedSections.length) : null,
        storageBytes: courseReports.reduce((sum, c) => sum + c.storageBytes, 0),
        pendingGrading: {
          submissions: courseReports.reduce((sum, c) => sum + c.pendingSubmissions, 0),
          essays: courseReports.reduce((sum, c) => sum + c.pendingEssays, 0),
          total: pendingTimes.length,
          oldestPendingAt: pendingTimes[0] || null,
          oldestPendingAgeDays: pendingTimes.length
            ? round2((this.clock() - new Date(pendingTimes[0]).getTime()) / 86400000)
            : null,
        },
        openMessageReports: actor.role === 'admin'
          ? this.data.messageReports.filter((r) => r.status === 'open').length : 0,
      },
      courses: cleanCourses,
      terms,
      attendance: this.#attendanceOverviewForCourses(courses,
        {sectionId: filters.sectionId}),
      atRisk: this.#atRiskRows(courses),
      teachers: this.#teacherWorkload(courses, actor),
      activity: this.#activityReport(filters, courses, actor),
      filterOptions: {
        terms: [...new Set(courses.map((c) => c.term))].sort(),
        courses: (actor.role === 'department_head' ? courses : this.data.courses)
          .sort((a, b) => a.term.localeCompare(b.term) || a.code.localeCompare(b.code))
          .map((c) => ({
            id: c.id, code: c.code, titleAr: c.titleAr, term: c.term, status: c.status,
          })),
        sections: this.data.sections
          .filter((sec) => actor.role !== 'department_head'
            || courses.some((c) => c.id === sec.courseId))
          .map((sec) => ({
            id: sec.id, courseId: sec.courseId, name: sec.name, status: sec.status,
          })),
      },
    };
  }
  courseAnalytics(user, courseId) {
    const course = this.#requireCourse(courseId);
    if (user.role !== 'admin' && !this.isTeacher(user, course)
      && !can(user, 'reports.view') && !this.isDeptHeadOf(user, course)) {
      if (user.role === 'department_head') fail('not_found', 404, 'المقرر غير موجود.');
      fail('forbidden', 403, 'تحليلات المقرر للدكتور المسند إليه المقرر وللإدارة وشؤون الطلبة ورئيس القسم (اطّلاع) فقط.');
    }
    const report = this.#courseReport(course);
    const {_percentages, _studentReports, ...metrics} = report;
    const enrolledIds = new Set(_studentReports.map((r) => r.studentId));
    const assignments = this.data.assignments
      .filter((a) => a.courseId === course.id && a.status === 'published')
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
      .map((a) => {
        const subs = this.data.submissions
          .filter((s) => s.assignmentId === a.id && enrolledIds.has(s.studentId));
        const graded = subs.filter((s) => s.score !== null);
        return {
          assignmentId: a.id, title: a.title, dueAt: a.dueAt, maxScore: a.maxScore,
          enrolled: _studentReports.length, submitted: subs.length,
          submissionRate: _studentReports.length
            ? round2((subs.length / _studentReports.length) * 100) : null,
          late: subs.filter((s) => s.late).length,
          lateRate: subs.length
            ? round2((subs.filter((s) => s.late).length / subs.length) * 100) : null,
          graded: graded.length, pending: subs.length - graded.length,
          averagePercent: graded.length && a.maxScore
            ? round2((graded.reduce((sum, s) => sum + s.score, 0)
              / graded.length / a.maxScore) * 100) : null,
        };
      });
    const quizzes = this.data.quizzes
      .filter((q) => q.courseId === course.id && q.status === 'published' && !q.archived)
      .sort((a, b) => a.openAt.localeCompare(b.openAt))
      .map((q) => {
        const attempts = this.#quizAttempts(q.id)
          .filter((a) => enrolledIds.has(a.studentId) && a.status === 'submitted');
        const byStudent = new Map();
        for (const attempt of attempts) {
          const list = byStudent.get(attempt.studentId) || [];
          list.push(attempt);
          byStudent.set(attempt.studentId, list);
        }
        const total = this.#quizTotalPoints(q);
        const bestPcts = [...byStudent.values()]
          .map((list) => list.filter((a) => a.totalScore !== null))
          .filter((list) => list.length && total > 0)
          .map((list) => round2((Math.max(...list.map((a) => a.totalScore)) / total) * 100));
        return {
          quizId: q.id, title: q.title, openAt: q.openAt, closeAt: q.closeAt,
          totalPoints: total, enrolled: _studentReports.length,
          completedStudents: byStudent.size,
          completionRate: _studentReports.length
            ? round2((byStudent.size / _studentReports.length) * 100) : null,
          averagePercent: meanOf(bestPcts),
          pendingEssays: attempts.filter((a) => a.totalScore === null).length,
          resultsLink: `#/quiz/${q.id}/results`,
        };
      });
    const students = _studentReports
      .map((r) => {
        const {quizBestPcts, ...rest} = r;
        return rest;
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    const attendanceOverview = this.#attendanceOverviewForCourses([course]);
    return {
      generatedAt: this.now(),
      readOnly: user.role !== 'teacher',
      settings: this.reportSettings(),
      definitions: this.reportDefinitions(),
      course: this.courseSummary(user, course),
      metrics, assignments, quizzes, students,
      attendance: {
        policy: this.attendancePolicy(course),
        ...attendanceOverview.courses[0],
        studentsOver: attendanceOverview.studentsOver,
        pendingExcuses: attendanceOverview.totals.pendingExcuses,
      },
    };
  }
  #transcript(student, viewer) {
    const enrollments = this.data.enrollments
      .filter((e) => e.studentId === student.id)
      .sort((a, b) => {
        const ca = this.courseById(a.courseId);
        const cb = this.courseById(b.courseId);
        return String(ca?.term || '').localeCompare(String(cb?.term || ''))
          || String(ca?.code || '').localeCompare(String(cb?.code || ''));
      });
    const rows = enrollments.map((enrollment) => {
      const course = this.courseById(enrollment.courseId);
      if (!course) return null;
      const report = this.#studentCourseReport(course, enrollment, viewer);
      return {
        courseId: course.id, code: course.code, titleAr: course.titleAr,
        term: course.term, creditHours: course.creditHours,
        courseStatus: course.status, enrollmentStatus: enrollment.status,
        sectionName: report.sectionName, percentage: report.percentage,
        gradedCount: report.gradedCount, totalItems: report.totalItems,
        incompleteCount: report.incompleteCount,
        result: enrollment.status === 'dropped' ? 'منسحب'
          : report.percentage === null ? 'لا علامات بعد'
            : report.incompleteCount > 0
              ? (report.passed ? 'ناجح حتى الآن — غير مكتمل' : 'دون حد النجاح حتى الآن — غير مكتمل')
              : (report.passed ? 'ناجح' : 'راسب'),
      };
    }).filter(Boolean);
    const counted = rows.filter((r) => r.enrollmentStatus === 'active'
      && r.percentage !== null && r.creditHours > 0);
    const countedCredits = counted.reduce((sum, r) => sum + r.creditHours, 0);
    const totalCredits = rows.filter((r) => r.enrollmentStatus === 'active')
      .reduce((sum, r) => sum + r.creditHours, 0);
    return {
      unofficial: true,
      generatedAt: this.now(),
      student: {id: student.id, name: student.name, username: student.username},
      settings: this.reportSettings(),
      definitions: this.reportDefinitions(),
      rows,
      weightedAverage: countedCredits
        ? round2(counted.reduce((sum, r) => sum + r.percentage * r.creditHours, 0)
          / countedCredits) : null,
      countedCredits, totalCredits,
      allFinal: rows.filter((r) => r.enrollmentStatus === 'active')
        .every((r) => r.percentage !== null && r.incompleteCount === 0),
    };
  }
  studentTranscript(actor, studentId) {
    const student = this.users?.byId(studentId || '');
    if (!student || student.role !== 'student'
      || (actor.role !== 'admin' && !can(actor, 'transcript.view')
        && actor.id !== student.id)
      || (actor.role === 'student' && actor.id !== student.id)) {
      fail('forbidden', 403, 'كشف العلامات للطالب نفسه وللأدمن وشؤون الطلبة فقط.');
    }
    return this.#transcript(student,
      ['admin', 'registrar'].includes(actor.role) ? null : actor);
  }
  studentProgress(user) {
    if (user.role !== 'student') {
      fail('forbidden', 403, 'صفحة «تقدّمي» للطلاب فقط.');
    }
    const now = this.clock();
    const enrollments = this.data.enrollments
      .filter((e) => e.studentId === user.id && e.status === 'active');
    const courses = enrollments.map((enrollment) => {
      const course = this.courseById(enrollment.courseId);
      if (!course) return null;
      const report = this.#studentCourseReport(course, enrollment, user);
      // Class average: aggregate only, quiz-policy-safe viewer, >=5 cohort.
      const cohort = this.data.enrollments
        .filter((e) => e.courseId === course.id && e.status === 'active')
        .map((e) => this.#studentCourseReport(course, e, {role: 'student'}).percentage)
        .filter((p) => p !== null);
      const upcomingAssignments = this.data.assignments
        .filter((a) => a.courseId === course.id && a.status === 'published'
          && new Date(a.dueAt).getTime() >= now
          && !this.data.submissions.some((s) => s.assignmentId === a.id
            && s.studentId === user.id)).length;
      const upcomingQuizzes = this.data.quizzes
        .filter((q) => q.courseId === course.id && q.status === 'published' && !q.archived
          && new Date(q.closeAt).getTime() >= now
          && !this.#quizAttempts(q.id).some((a) => a.studentId === user.id
            && a.status === 'submitted')).length;
      return {
        courseId: course.id, code: course.code, titleAr: course.titleAr,
        term: course.term, creditHours: course.creditHours, status: course.status,
        sectionName: report.sectionName, percentage: report.percentage,
        gradedCount: report.gradedCount, totalItems: report.totalItems,
        incompleteCount: report.incompleteCount,
        completedAssignments: report.submittedCount,
        missingAssignments: report.missingCount,
        quizAverage: report.quizAverage,
        classAverage: cohort.length >= 5 ? meanOf(cohort) : null,
        classCohort: cohort.length >= 5 ? cohort.length : null,
        upcomingAssignments, upcomingQuizzes,
        upcomingDeadlines: upcomingAssignments + upcomingQuizzes,
        attendance: report.attendance,
      };
    }).filter(Boolean)
      .sort((a, b) => a.term.localeCompare(b.term) || a.code.localeCompare(b.code));
    const transcript = this.#transcript(user, user);
    return {
      generatedAt: this.now(),
      settings: this.reportSettings(),
      definitions: this.reportDefinitions(),
      courses,
      weightedAverage: transcript.weightedAverage,
      countedCredits: transcript.countedCredits,
      totalCredits: transcript.totalCredits,
      allFinal: transcript.allFinal,
      upcomingDeadlines: courses.reduce((sum, c) => sum + c.upcomingDeadlines, 0),
      transcript,
    };
  }
  #logExport(actor, kind, rows, filters = {}) {
    const parts = [`kind=${kind}`, `rows=${rows}`];
    if (filters.term) parts.push(`term=${filters.term}`);
    if (filters.status) parts.push(`status=${filters.status}`);
    if (filters.courseId) parts.push('course=filtered');
    if (filters.sectionId) parts.push('section=filtered');
    if (filters.from || filters.to) parts.push('range=filtered');
    this.log('report.export', actor, parts.join(' · '));
    this.save();
  }
  reportCsv(actor, kind, filtersInput = {}) {
    if (!can(actor, 'reports.view') && !can(actor, 'dept.analytics')) {
      fail('forbidden', 403, 'تصدير التقارير للأدمن وشؤون الطلبة ورئيس القسم (لقسمه) فقط.');
    }
    if (kind === 'transcript' && actor.role === 'department_head') {
      fail('forbidden', 403, 'كشف علامات الطالب لشؤون الطلبة والأدمن فقط.');
    }
    if (kind === 'transcript') {
      const transcript = this.studentTranscript(actor, filtersInput.studentId || '');
      const rows = [[
        'المقرر', 'الرمز', 'الفصل', 'الساعات المعتمدة', 'الشعبة', 'النسبة %',
        'بنود مصححة', 'كل البنود', 'النتيجة', 'ملاحظة',
      ], ...transcript.rows.map((r) => [
        r.titleAr, r.code, r.term, r.creditHours, r.sectionName,
        r.percentage ?? '', r.gradedCount, r.totalItems, r.result,
        'كشف غير رسمي',
      ])];
      this.#logExport(actor, kind, rows.length - 1);
      return {filename: 'masar-transcript-unofficial.csv', csv: buildCsv(rows), rows: rows.length - 1};
    }
    const data = this.adminReports(actor, filtersInput);
    let rows;
    if (kind === 'courses') {
      rows = [[
        'المقرر', 'الرمز', 'الفصل', 'الحالة', 'الساعات', 'المسجلون', 'ذوو النسب',
        'بلا علامات', 'غير مكتملين', 'المتوسط %', 'الوسيط %', 'نسبة النجاح %',
        'نسبة التسليم %', 'نسبة التأخير %', 'متوسط الاختبارات %',
        'إكمال الاختبارات %', 'متوسط امتلاء الشُعب %', 'بانتظار التصحيح',
      ], ...data.courses.map((c) => [
        c.titleAr, c.code, c.term, c.status === 'archived' ? 'مؤرشف' : 'فعّال',
        c.creditHours, c.enrolled, c.gradedStudents, c.noGradesCount,
        c.incompleteStudents, c.average ?? '', c.median ?? '', c.passRate ?? '',
        c.submissionRate ?? '', c.lateRate ?? '', c.quizAverage ?? '',
        c.quizCompletionRate ?? '', c.averageSectionFill ?? '', c.pendingGrading,
      ])];
    } else if (kind === 'at-risk') {
      rows = [[
        'الطالب', 'اسم المستخدم', 'آخر دخول', 'المقررات المعنية', 'الأسباب',
      ], ...data.atRisk.map((r) => [
        r.name, r.username, r.lastLoginAt || 'غير معروف',
        r.courses.map((c) => c.code).join('، '),
        r.reasons.map((x) => x.text).join('؛ '),
      ])];
    } else if (kind === 'teachers') {
      rows = [[
        'الدكتور', 'اسم المستخدم', 'الحالة', 'مقررات', 'شُعب', 'طلاب',
        'بانتظار التصحيح', 'أقدم انتظار (يوم)', 'واجبات منشورة', 'اختبارات منشورة',
        'آخر دخول',
      ], ...data.teachers.map((t) => [
        t.name, t.username, t.accountStatus === 'active' ? 'فعّال' : 'موقوف',
        t.courses, t.sections, t.students, t.pendingGrading,
        t.oldestPendingAgeDays ?? '', t.assignmentsPublished, t.quizzesPublished,
        t.lastLoginAt || 'غير معروف',
      ])];
    } else {
      fail('field', 400, 'نوع التقرير المطلوب تصديره غير معروف.');
    }
    this.#logExport(actor, kind, rows.length - 1, data.filters);
    return {
      filename: `masar-report-${kind}.csv`, csv: buildCsv(rows), rows: rows.length - 1,
    };
  }
  courseProgressCsv(user, courseId) {
    const data = this.courseAnalytics(user, courseId);
    const rows = [[
      'الطالب', 'اسم المستخدم', 'الشعبة', 'النسبة %', 'بنود مصححة', 'كل البنود',
      'غير مكتملة', 'تسليمات', 'مفقودة', 'متأخرة', 'متوسط الاختبارات %',
      'نسبة الحضور %', 'نسبة الغياب %', 'جلسات منعقدة',
      'آخر تسليم', 'أسباب الخطر',
    ], ...data.students.map((s) => [
      s.name, s.username || '', s.sectionName, s.percentage ?? '',
      s.gradedCount, s.totalItems, s.incompleteCount, s.submittedCount,
      s.missingCount, s.lateCount, s.quizAverage ?? '',
      s.attendance?.attendancePercent ?? '', s.attendance?.absencePercent ?? '',
      s.attendance?.sessionsHeld ?? '',
      s.lastSubmissionAt || '',
      s.reasons.map((r) => r.text).join('؛ '),
    ])];
    this.#logExport(user, 'course-progress', rows.length - 1, {courseId});
    return {
      filename: `masar-course-progress-${data.course.code.replace(/\s+/g, '-')}.csv`,
      csv: buildCsv(rows), rows: rows.length - 1,
    };
  }
  transcriptCsv(user, studentId) {
    const transcript = this.studentTranscript(user, studentId || user.id);
    const rows = [[
      'المقرر', 'الرمز', 'الفصل', 'الساعات المعتمدة', 'الشعبة', 'النسبة %',
      'بنود مصححة', 'كل البنود', 'النتيجة', 'ملاحظة',
    ], ...transcript.rows.map((r) => [
      r.titleAr, r.code, r.term, r.creditHours, r.sectionName,
      r.percentage ?? '', r.gradedCount, r.totalItems, r.result, 'كشف غير رسمي',
    ])];
    this.#logExport(user, 'transcript', rows.length - 1);
    return {
      filename: 'masar-transcript-unofficial.csv', csv: buildCsv(rows),
      rows: rows.length - 1,
    };
  }

  stats() {
    return {
      storage: this.storageStats(),
      courses: this.data.courses.length,
      activeCourses: this.data.courses.filter((c) => c.status === 'active').length,
      archivedCourses: this.data.courses.filter((c) => c.status === 'archived').length,
      enrollments: this.data.enrollments.filter((e) => e.status === 'active').length,
      assignments: this.data.assignments.filter((a) => a.status === 'published').length,
      submissions: this.data.submissions.length,
      pendingGrading: this.data.submissions.filter((s) => s.score === null).length,
      quizzes: this.data.quizzes.filter((q) => q.status === 'published' && !q.archived).length,
      quizAttempts: this.data.quizAttempts.filter((a) => a.status === 'submitted').length,
      pendingEssayGrading: this.data.quizAttempts
        .filter((a) => a.status === 'submitted' && a.totalScore === null).length,
      departments: this.data.departments.length,
      sections: this.data.sections.length,
      activeSections: this.data.sections.filter((x) => x.status === 'active').length,
      meetings: this.data.sections.reduce((sum, x) => sum + x.meetings.length, 0),
      rooms: new Set(this.data.sections.flatMap((x) =>
        x.meetings.map((m) => this.#meetingRoom(x, m)).filter(Boolean))).size,
      notifications: this.data.notifications.length,
      messages: this.data.messages.length,
      conversations: this.data.conversations.length,
      openReports: this.data.messageReports.filter((r) => r.status === 'open').length,
      attendanceSessions: this.data.attendanceSessions.length,
      attendanceRecords: this.data.attendanceRecords.length,
      pendingExcuses: this.data.excuseRequests.filter((e) => e.status === 'pending').length,
      timezone: this.timezone,
    };
  }
}
