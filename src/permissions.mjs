// Phase 10: capability-based permissions with preset roles.
// Server routes and the LMS layer check capabilities (never UI hiding
// alone); scope checks (own department, assigned section/course) stay in
// the LMS layer next to the data they protect.
export const ROLES = ['admin', 'registrar', 'department_head', 'teacher', 'assistant', 'student'];
export const ROLE_LABEL_AR = {
  admin: 'أدمن',
  registrar: 'شؤون الطلبة / المسجّل',
  department_head: 'رئيس القسم',
  teacher: 'دكتور/مدرّس',
  assistant: 'مساعد مدرّس',
  student: 'طالب',
};
// Roles that land on the scoped /admin shell instead of /app.
export const ADMIN_SHELL_ROLES = ['admin', 'registrar', 'department_head'];

export const CAPABILITIES = [
  ['users.view_all', 'عرض وبحث كل الحسابات'],
  ['users.create_student', 'إنشاء حسابات طلاب'],
  ['users.create_staff', 'إنشاء حسابات الموظفين والدكاترة والأدمن'],
  ['users.edit', 'تعديل الحسابات والأدوار والأقسام'],
  ['users.reset_student_password', 'إعادة تعيين كلمات مرور الطلاب'],
  ['users.reset_staff_password', 'إعادة تعيين كلمات مرور الموظفين والدكاترة'],
  ['users.import_students', 'استيراد حسابات طلاب جماعياً'],
  ['users.import_all', 'استيراد حسابات بكل الأدوار'],
  ['departments.manage', 'إدارة الأقسام'],
  ['courses.view_all', 'عرض كل المقررات والشُّعب والجداول'],
  ['courses.manage', 'إنشاء المقررات والشُّعب وتعديلها وإسناد الدكاترة'],
  ['enrollments.manage', 'تسجيل الطلاب ونقلهم وسحبهم'],
  ['dept.view', 'اطّلاع إشرافي على مقررات قسمه'],
  ['dept.analytics', 'تقارير وتحليلات القسم'],
  ['reports.view', 'التقارير العامة والطلاب المعرّضون للخطر'],
  ['transcript.view', 'عرض كشف علامات الطالب (غير رسمي)'],
  ['content.create', 'إنشاء الواجبات والاختبارات وبنود العلامات'],
  ['content.announce', 'نشر إعلانات المقرر'],
  ['content.upload', 'رفع ملفات المحاضرات'],
  ['grading.assignments', 'تصحيح تسليمات الواجبات'],
  ['grading.essays', 'تصحيح أسئلة المقال في الاختبارات'],
  ['grading.scores', 'إدخال علامات بنود دفتر العلامات'],
  ['qbank.access', 'الوصول إلى بنك الأسئلة'],
  ['announcements.broadcast_students', 'إعلان لكل الطلاب'],
  ['announcements.broadcast_department', 'إعلان لدكاترة القسم'],
  ['announcements.broadcast_all', 'إعلان لكل المستخدمين'],
  ['system.settings', 'إعدادات النظام (حد النجاح وغيره)'],
  ['audit.view', 'سجل النشاط الكامل'],
  ['audit.view_own', 'سجل إجراءاته هو فقط'],
  ['messages.reports', 'مراجعة بلاغات الرسائل'],
  ['attendance.take', 'أخذ الحضور والغياب (شُعبه/المسندة إليه)'],
  ['attendance.view_course', 'عرض حضور المقرر وسجلّه'],
  ['attendance.reports', 'تقارير الحضور العامة'],
  ['attendance.excuse_decide', 'اعتماد أعذار الغياب أو رفضها'],
  ['attendance.policy', 'سياسة الحضور العامة (حد الغياب)'],
  ['attendance.unlock', 'فتح قفل جلسات الحضور وإلغاء محاضرات العطل'],
];
const ALL = CAPABILITIES.map(([key]) => key);

export const ROLE_CAPABILITIES = {
  // Admin is oversight for course content/grading (teacher/TA only), so
  // those capabilities are deliberately not in the admin preset.
  // Phase 11: admin oversees attendance (view/reports/policy/unlock) but
  // does not take attendance or decide excuses — teacher/TA work.
  admin: ALL.filter((c) => !['content.create', 'content.announce', 'content.upload',
    'grading.assignments', 'grading.essays', 'grading.scores',
    'attendance.take', 'attendance.excuse_decide'].includes(c)),
  registrar: [
    'users.view_all', 'users.create_student', 'users.reset_student_password',
    'users.import_students', 'courses.view_all', 'enrollments.manage',
    'reports.view', 'transcript.view', 'announcements.broadcast_students',
    'audit.view_own',
    'attendance.view_course', 'attendance.reports', 'attendance.unlock',
  ],
  department_head: [
    'dept.view', 'dept.analytics', 'announcements.broadcast_department',
    'attendance.view_course', 'attendance.reports',
  ],
  teacher: [
    'content.create', 'content.announce', 'content.upload',
    'grading.assignments', 'grading.essays', 'grading.scores', 'qbank.access',
    'attendance.take', 'attendance.view_course', 'attendance.excuse_decide',
  ],
  assistant: [
    'content.announce', 'content.upload',
    'grading.assignments', 'grading.essays', 'grading.scores',
    'attendance.take', 'attendance.view_course',
  ],
  student: ['transcript.view'],
};

export function capabilitiesFor(role) {
  return ROLE_CAPABILITIES[role] || [];
}
export function can(user, capability) {
  if (!user || (user.status && user.status !== 'active')) return false;
  return capabilitiesFor(user.role).includes(capability);
}
export function rolesMatrix(counts = {}) {
  return {
    roles: ROLES.map((role) => ({
      role, label: ROLE_LABEL_AR[role], count: counts[role] || 0,
      capabilities: capabilitiesFor(role),
    })),
    capabilities: CAPABILITIES.map(([key, label]) => ({key, label})),
  };
}
