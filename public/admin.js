// Admin control panel logic (Arabic RTL).
(function () {
  const {api, showAlert} = window.MasarAuth;
  const ROLE_LABEL = {admin: 'أدمن', registrar: 'شؤون الطلبة / المسجّل',
    department_head: 'رئيس القسم', teacher: 'دكتور/مدرّس',
    assistant: 'مساعد مدرّس', student: 'طالب'};
  const ACTION_LABEL = {
    'user.create': 'إنشاء حساب', 'user.disable': 'إيقاف حساب', 'user.enable': 'تفعيل حساب',
    'user.role': 'تغيير دور', 'user.update': 'تعديل حساب', 'password.reset': 'إعادة تعيين كلمة مرور',
    'password.change': 'تغيير كلمة مرور', 'login.locked': 'إيقاف محاولات دخول مؤقتاً',
    'admin.bootstrap': 'إنشاء أول أدمن',
    'course.create': 'إنشاء مقرر', 'course.update': 'تعديل مقرر',
    'course.archive': 'أرشفة مقرر', 'course.unarchive': 'إلغاء أرشفة مقرر',
    'course.teacher.add': 'إسناد دكتور لمقرر', 'course.teacher.remove': 'إلغاء إسناد دكتور',
    'enrollment.add': 'تسجيل طلاب في مقرر', 'enrollment.drop': 'سحب طالب من مقرر',
    'enrollment.reactivate': 'إعادة تسجيل طالب', 'announcement.create': 'نشر إعلان مقرر',
    'resource.create': 'إضافة مصدر مقرر', 'assignment.create': 'إنشاء واجب (مسودة)',
    'assignment.publish': 'نشر واجب', 'assignment.update': 'تعديل واجب',
    'submission.create': 'تسليم واجب', 'submission.update': 'تعديل تسليم',
    'submission.grade': 'تصحيح تسليم', 'gradeitem.create': 'إضافة بند علامات',
    'grade.score': 'تسجيل علامة',
    'lecture.file.upload': 'رفع ملف محاضرة', 'lecture.file.delete': 'حذف ملف محاضرة',
    'submission.file.upload': 'إرفاق ملف بتسليم', 'submission.file.replace': 'استبدال مرفق تسليم',
    'submission.file.delete': 'حذف مرفق تسليم',
    'quiz.create': 'إنشاء اختبار (مسودة)', 'quiz.publish': 'نشر اختبار إلكتروني',
    'quiz.update': 'تعديل اختبار', 'quiz.extend': 'تمديد موعد إغلاق اختبار',
    'quiz.duplicate': 'نسخ اختبار', 'quiz.delete': 'حذف اختبار', 'quiz.archive': 'أرشفة اختبار',
    'quiz.results.release': 'نشر نتائج اختبار', 'quiz.attempt.start': 'بدء محاولة اختبار',
    'quiz.attempt.submit': 'تسليم محاولة اختبار',
    'quiz.attempt.autosubmit': 'تسليم محاولة تلقائياً عند انتهاء الوقت',
    'quiz.essay.grade': 'تصحيح سؤال مقال',
    'qbank.category.create': 'إنشاء تصنيف في بنك الأسئلة',
    'qbank.category.update': 'تعديل تصنيف في بنك الأسئلة',
    'qbank.category.delete': 'حذف تصنيف من بنك الأسئلة',
    'qbank.question.create': 'إضافة سؤال إلى بنك الأسئلة',
    'qbank.question.update': 'تعديل سؤال في بنك الأسئلة',
    'qbank.question.duplicate': 'نسخ سؤال في بنك الأسئلة',
    'qbank.question.delete': 'حذف سؤال من بنك الأسئلة',
    'qbank.question.copy-course': 'نسخ سؤال بنك إلى مقرر آخر',
    'qbank.copy-quiz': 'نسخ أسئلة اختبار إلى البنك',
    'qbank.import': 'استيراد أسئلة إلى البنك',
    'qbank.bulk.delete': 'حذف جماعي من بنك الأسئلة',
    'qbank.bulk.archive': 'أرشفة جماعية في بنك الأسئلة',
    'qbank.bulk.unarchive': 'إلغاء أرشفة جماعية في بنك الأسئلة',
    'qbank.bulk.move': 'نقل جماعي في بنك الأسئلة',
    'section.create': 'إنشاء شعبة', 'section.update': 'تعديل شعبة',
    'section.archive': 'أرشفة شعبة', 'section.unarchive': 'إلغاء أرشفة شعبة',
    'section.teacher.add': 'إسناد دكتور لشعبة',
    'section.teacher.remove': 'إلغاء إسناد دكتور من شعبة',
    'section.meeting.add': 'إضافة موعد محاضرة',
    'section.meeting.update': 'تعديل موعد محاضرة',
    'section.meeting.delete': 'حذف موعد محاضرة',
    'enrollment.transfer': 'نقل طالب بين الشُعب',
    'message.course_broadcast': 'رسالة جماعية لطلاب مقرر',
    'message.admin_broadcast': 'إعلان إدارة',
    'message.block': 'حظر حساب في الرسائل',
    'message.report': 'إبلاغ عن رسالة',
    'message.report.dismiss': 'رفض بلاغ رسالة',
    'report.export': 'تصدير تقرير', 'report.settings': 'تعديل حد النجاح',
    'users.import': 'استيراد حسابات جماعي', 'users.export': 'تصدير قائمة المستخدمين',
    'user.department': 'تغيير قسم حساب',
    'department.create': 'إنشاء قسم', 'department.update': 'تعديل قسم',
    'department.delete': 'حذف قسم',
    'section.assistant.add': 'إسناد مساعد مدرّس لشعبة',
    'section.assistant.remove': 'إلغاء إسناد مساعد مدرّس',
    'attendance.session.open': 'فتح جلسة حضور',
    'attendance.session.adhoc': 'جلسة حضور إضافية',
    'attendance.mark': 'رصد حضور',
    'attendance.session.cancel': 'إلغاء محاضرة',
    'attendance.session.uncancel': 'إلغاء إلغاء محاضرة',
    'attendance.session.unlock': 'فتح قفل جلسة حضور',
    'attendance.holiday_cancel': 'إلغاء محاضرات عطلة',
    'attendance.checkin.open': 'فتح التسجيل الذاتي بالرمز',
    'attendance.checkin.close': 'إغلاق التسجيل الذاتي',
    'attendance.checkin': 'تسجيل حضور ذاتي',
    'attendance.excuse.submit': 'طلب عذر غياب',
    'attendance.excuse.approved': 'اعتماد عذر غياب',
    'attendance.excuse.rejected': 'رفض عذر غياب',
    'attendance.excuse.file.upload': 'رفع مرفق عذر',
    'attendance.excuse.file.replace': 'استبدال مرفق عذر',
    'attendance.policy': 'تعديل حد الغياب العام',
    'attendance.course_policy': 'تعديل حد غياب مقرر',
    'attendance.export': 'تصدير تقرير حضور',
  };
  let me = null;
  let users = [];
  let departments = [];
  const can = (cap) => Boolean(me && (me.capabilities || []).includes(cap));

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fmtDate = (iso) => iso ? new Intl.DateTimeFormat('ar-EG', {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(iso)) : '—';
  const fmtBytes = (bytes) => {
    if (!bytes) return '0 بايت';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} ميغابايت`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} غيغابايت`;
  };

  function toast(message) {
    const box = document.getElementById('toast');
    box.textContent = message; box.hidden = false;
    clearTimeout(box._timer);
    box._timer = setTimeout(() => { box.hidden = true; }, 3500);
  }
  function fail(err) { showAlert('admin-alert', err.message || 'حدث خطأ غير متوقع.'); }
  function clearFail() { showAlert('admin-alert', ''); }

  // ---- section routing ----
  const TITLES = {dashboard: 'الرئيسية', users: 'المستخدمون', create: 'إنشاء حساب', audit: 'سجل النشاط',
    broadcast: 'إعلان الإدارة', analytics: 'التقارير والإحصائيات', reports: 'بلاغات الرسائل',
    import: 'استيراد حسابات جماعي', departments: 'الأقسام', roles: 'الأدوار والصلاحيات'};
  function showSection(name) {
    if (!TITLES[name]) name = 'dashboard';
    for (const key of Object.keys(TITLES)) {
      document.getElementById(`section-${key}`).hidden = key !== name;
    }
    document.querySelectorAll('.side-nav a[data-section]').forEach((a) => {
      if (a.dataset.section === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.getElementById('page-title').textContent = TITLES[name];
    document.getElementById('sidebar').classList.remove('open');
    if (name === 'users') loadUsers();
    if (name === 'audit') loadAudit();
    if (name === 'dashboard') loadDashboard();
    if (name === 'broadcast') loadBroadcastCourses();
    if (name === 'analytics') loadAnalytics();
    if (name === 'reports') loadReports();
    if (name === 'import') loadImportHistory();
    if (name === 'departments') loadDepartments();
    if (name === 'roles') loadRoles();
  }
  window.addEventListener('hashchange', () => showSection(location.hash.replace('#', '')));
  document.getElementById('menu-btn').addEventListener('click', (event) => {
    const sidebar = document.getElementById('sidebar');
    const open = sidebar.classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });

  // ---- dashboard ----
  async function loadDashboard() {
    try {
      clearFail();
      const data = await api('/api/admin/dashboard');
      const s = data.stats;
      const cards = s ? [
        [s.total, 'إجمالي الحسابات'], [s.students, 'الطلاب'], [s.teachers, 'الدكاترة/المدرّسون'],
        [s.assistants ?? 0, 'مساعدو المدرّسين'], [s.registrars ?? 0, 'شؤون الطلبة'],
        [s.departmentHeads ?? 0, 'رؤساء الأقسام'], [s.admins, 'الأدمن'],
        [s.active, 'حسابات فعّالة'], [s.disabled, 'حسابات موقوفة'],
      ] : [[data.departments?.[0]?.name || 'قسمي', 'القسم الذي تشرف عليه'],
        [data.departments?.[0]?.courseCount ?? 0, 'مقررات القسم'],
        [data.departments?.[0]?.teacherCount ?? 0, 'دكاترة القسم']];
      const cs = data.courseStats || {};
      const courseCards = [
        [cs.courses ?? 0, 'إجمالي المقررات'], [cs.activeCourses ?? 0, 'مقررات فعّالة'],
        [cs.enrollments ?? 0, 'تسجيلات طلاب'], [cs.pendingGrading ?? 0, 'تسليمات بانتظار التصحيح'],
        [cs.quizzes ?? 0, 'اختبارات إلكترونية منشورة'], [cs.quizAttempts ?? 0, 'محاولات اختبار مسلّمة'],
        [cs.pendingEssayGrading ?? 0, 'أسئلة مقال بانتظار التصحيح'],
        [cs.departments ?? 0, 'أقسام'], [cs.sections ?? 0, 'شُعب'], [cs.meetings ?? 0, 'مواعيد أسبوعية'],
        [cs.rooms ?? 0, 'قاعات مستخدمة'],
        [cs.messages ?? 0, 'رسائل'], [cs.openReports ?? 0, 'بلاغات رسائل مفتوحة'],
      ];
      document.getElementById('stat-grid').innerHTML = [...cards, ...courseCards].map(([num, label]) =>
        `<div class="stat-card"><div class="num">${num}</div><div class="label">${label}</div></div>`).join('');
      const storage = cs.storage || {};
      document.getElementById('storage-summary').innerHTML = `
        <div class="stat-grid">
          ${[[fmtBytes(storage.totalBytes), 'إجمالي حجم الملفات'],
             [storage.totalFiles ?? 0, 'إجمالي الملفات'],
             [storage.lectureFiles ?? 0, 'ملفات محاضرات'],
             [storage.submissionFiles ?? 0, 'مرفقات تسليمات'],
             [fmtBytes(storage.courseQuotaBytes), 'حصة التخزين لكل مقرر']]
            .map(([num, label]) => `<div class="stat-card"><div class="num" style="font-size:1.25rem">${num}</div><div class="label">${label}</div></div>`).join('')}
        </div>
        ${storage.topCourses && storage.topCourses.length
          ? `<h3>أكبر المقررات استهلاكاً للتخزين</h3><ul class="audit-list">${
              storage.topCourses.map((c) => `<li><strong>${esc(c.titleAr)}</strong>
                <span class="badge badge-student">${esc(c.code)}</span>
                <div class="logo-sub">${c.files} ملف · ${fmtBytes(c.bytes)}</div></li>`).join('')}</ul>`
          : '<p class="logo-sub">لا ملفات مرفوعة بعد.</p>'}`;
      const merged = [...(data.recentAudit || []), ...(data.recentCourseAudit || [])]
        .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
      renderAudit(document.getElementById('recent-audit'), merged);
    } catch (err) { fail(err); }
  }
  function auditItem(entry) {
    const actor = entry.actor ? esc(entry.actor.username) : 'النظام';
    const target = entry.target ? ` ← <bdi dir="ltr">${esc(entry.target.username)}</bdi>`
      : (entry.detail ? ` — ${esc(entry.detail)}` : '');
    return `<li><strong>${esc(ACTION_LABEL[entry.action] || entry.action)}</strong>${target}
      <div class="logo-sub">بواسطة <bdi dir="ltr">${actor}</bdi> · <time>${fmtDate(entry.at)}</time></div></li>`;
  }
  function renderAudit(list, entries) {
    list.innerHTML = entries.length ? entries.map(auditItem).join('')
      : '<li>لا نشاط مسجلاً بعد.</li>';
  }
  async function loadAudit() {
    try {
      const data = await api('/api/admin/audit?limit=100');
      renderAudit(document.getElementById('full-audit'), data.audit);
      document.getElementById('audit-empty').hidden = data.audit.length > 0;
    } catch (err) { fail(err); }
  }

  // ---- users ----
  async function loadUsers() {
    const q = document.getElementById('search').value.trim();
    const role = document.getElementById('filter-role').value;
    const status = document.getElementById('filter-status').value;
    const params = new URLSearchParams({q, role, status});
    try {
      clearFail();
      const data = await api(`/api/admin/users?${params}`);
      users = data.users;
      departments = data.departments || departments;
      fillDepartmentSelects();
      const body = document.getElementById('users-body');
      body.innerHTML = users.map((u) => `<tr>
        <td><strong>${esc(u.name)}</strong>${u.mustChangePassword ? ' <span class="badge badge-temp">كلمة مؤقتة</span>' : ''}</td>
        <td><bdi dir="ltr">${esc(u.username)}</bdi></td>
        <td><span class="badge badge-${u.role}">${ROLE_LABEL[u.role] || u.role}</span></td>
        <td>${u.department ? `${esc(u.department.name)} <span class="logo-sub">(${esc(u.department.code)})</span>` : '—'}</td>
        <td><span class="badge badge-${u.status}">${u.status === 'active' ? 'فعّال' : 'موقوف'}</span></td>
        <td>${fmtDate(u.lastLoginAt)}</td>
        <td><div class="row-actions">
          ${can('users.edit') ? `<button type="button" class="btn btn-ghost btn-small" data-act="edit" data-id="${u.id}">تعديل</button>` : ''}
          ${(u.role === 'student' ? can('users.reset_student_password') : can('users.reset_staff_password'))
            ? `<button type="button" class="btn btn-ghost btn-small" data-act="reset" data-id="${u.id}">كلمة مرور جديدة</button>` : ''}
          ${can('users.edit') ? (u.status === 'active'
            ? `<button type="button" class="btn btn-danger btn-small" data-act="disable" data-id="${u.id}" ${me && u.id === me.id ? 'disabled title="لا يمكنك إيقاف حسابك"' : ''}>إيقاف</button>`
            : `<button type="button" class="btn btn-ghost btn-small" data-act="enable" data-id="${u.id}">تفعيل</button>`) : ''}
        </div></td></tr>`).join('');
      document.getElementById('users-empty').hidden = users.length > 0;
    } catch (err) { fail(err); }
  }
  let searchTimer;
  document.getElementById('search').addEventListener('input', () => {
    clearTimeout(searchTimer); searchTimer = setTimeout(loadUsers, 250);
  });
  document.getElementById('filter-role').addEventListener('change', loadUsers);
  document.getElementById('filter-status').addEventListener('change', loadUsers);

  async function patchUser(id, patch, successMessage) {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(patch),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'تعذّر تنفيذ الطلب.');
    toast(successMessage);
    await loadUsers();
    return data;
  }

  document.getElementById('users-body').addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-act]');
    if (!btn) return;
    const user = users.find((u) => u.id === btn.dataset.id);
    if (!user) return;
    clearFail();
    try {
      if (btn.dataset.act === 'disable') {
        if (!confirm(`إيقاف حساب «${user.name}» (${user.username})؟ سيُسجَّل خروجه فوراً ولن يستطيع الدخول.`)) return;
        await patchUser(user.id, {status: 'disabled'}, 'تم إيقاف الحساب.');
      } else if (btn.dataset.act === 'enable') {
        await patchUser(user.id, {status: 'active'}, 'تم تفعيل الحساب.');
      } else if (btn.dataset.act === 'reset') {
        if (!confirm(`تعيين كلمة مرور مؤقتة جديدة لحساب «${user.name}»؟ ستتوقف كلمة مروره الحالية وجلساته فوراً.`)) return;
        const result = await api(`/api/admin/users/${encodeURIComponent(user.id)}/reset-password`, {generate: true});
        showSecret('created-box', user, result.temporaryPassword, 'كلمة المرور المؤقتة الجديدة');
        location.hash = '#create';
        toast('تم تعيين كلمة مرور مؤقتة جديدة.');
      } else if (btn.dataset.act === 'edit') {
        openEdit(user);
      }
    } catch (err) { fail(err); }
  });

  // ---- edit dialog ----
  let editingId = null;
  const dialog = document.getElementById('edit-dialog');
  function openEdit(user) {
    editingId = user.id;
    document.getElementById('e-name').value = user.name;
    document.getElementById('e-role').value = user.role;
    fillDepartmentSelects();
    document.getElementById('e-department').value = user.departmentId || '';
    dialog.showModal();
  }
  document.getElementById('edit-cancel').addEventListener('click', () => dialog.close());
  document.getElementById('edit-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await patchUser(editingId, {
        name: document.getElementById('e-name').value,
        role: document.getElementById('e-role').value,
        departmentId: document.getElementById('e-department').value || null,
      }, 'تم حفظ التعديلات.');
      dialog.close();
    } catch (err) { fail(err); }
  });

  // ---- create user ----
  function showSecret(boxId, user, temporaryPassword, heading) {
    const box = document.getElementById(boxId);
    if (!temporaryPassword) {
      box.innerHTML = `<strong>تم إنشاء حساب ${esc(user.name)}</strong> باسم المستخدم
        <bdi dir="ltr"><code>${esc(user.username)}</code></bdi> وكلمة المرور المؤقتة التي حددتها أنت.
        سلّمهما لصاحب الحساب بطريقة آمنة؛ سيغيّر كلمة المرور عند أول دخول.`;
      box.hidden = false;
      return;
    }
    box.innerHTML = `<strong>${esc(heading)} — تظهر مرة واحدة فقط:</strong>
      <div style="margin-block:.6rem">اسم المستخدم: <bdi dir="ltr"><code>${esc(user.username)}</code></bdi></div>
      <div>كلمة المرور المؤقتة: <code id="temp-password">${esc(temporaryPassword)}</code>
      <button type="button" class="btn btn-ghost btn-small" id="copy-temp">نسخ</button></div>
      <p class="logo-sub">سلّمهما لصاحب الحساب بطريقة آمنة. لن تظهر كلمة المرور مرة أخرى، وسيغيّرها عند أول دخول.</p>`;
    box.hidden = false;
    document.getElementById('copy-temp').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(temporaryPassword);
        toast('تم نسخ كلمة المرور المؤقتة.');
      } catch { toast('تعذّر النسخ التلقائي؛ انسخها يدوياً.'); }
    });
  }
  document.getElementById('generate-btn').addEventListener('click', () => {
    const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const group = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => alphabet[b % alphabet.length]).join('');
    const input = document.getElementById('c-password');
    input.value = `Masar-${group()}-${group()}-${group()}`;
    input.type = 'text';
    toast('تم توليد كلمة مرور مؤقتة في الحقل.');
  });
  document.getElementById('create-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFail();
    const password = document.getElementById('c-password').value;
    const payload = {
      name: document.getElementById('c-name').value,
      username: document.getElementById('c-username').value,
      role: document.getElementById('c-role').value,
      departmentId: document.getElementById('c-department').value || null,
      ...(password ? {password} : {generate: true}),
    };
    const btn = document.getElementById('create-btn');
    btn.disabled = true;
    try {
      const result = await api('/api/admin/users', payload);
      showSecret('created-box', result.user, result.temporaryPassword, 'تم إنشاء الحساب');
      event.target.reset();
      toast('تم إنشاء الحساب بنجاح.');
    } catch (err) { fail(err); }
    finally { btn.disabled = false; }
  });

  // ---- admin broadcast (phase 6) ----
  let broadcastCoursesLoaded = false;
  async function loadBroadcastCourses() {
    if (broadcastCoursesLoaded) return;
    try {
      const data = await api('/api/lms/courses');
      const select = document.getElementById('bc-audience');
      for (const course of data.courses) {
        const option = document.createElement('option');
        option.value = `course:${course.id}`;
        option.textContent = `طلاب ودكتور مقرر ${course.code} — ${course.titleAr}`;
        select.append(option);
      }
      broadcastCoursesLoaded = true;
    } catch (err) { fail(err); }
  }
  async function broadcastCount() {
    const audience = document.getElementById('bc-audience').value;
    const data = await api('/api/admin/broadcast/preview', {audience});
    document.getElementById('bc-count').textContent =
      `عدد المستلمين: ${data.recipientCount}`;
    return data.recipientCount;
  }
  document.getElementById('bc-preview').addEventListener('click', async () => {
    clearFail();
    try { await broadcastCount(); } catch (err) { fail(err); }
  });
  document.getElementById('bc-audience').addEventListener('change', () => {
    document.getElementById('bc-count').textContent = '';
  });
  document.getElementById('broadcast-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFail();
    const btn = document.getElementById('bc-send');
    btn.disabled = true;
    try {
      const count = await broadcastCount();
      if (!confirm(`إرسال إعلان الإدارة إلى ${count} مستلماً؟ سيصلهم كإشعار ورسالة خاصة.`)) return;
      const data = await api('/api/admin/broadcast', {
        audience: document.getElementById('bc-audience').value,
        title: document.getElementById('bc-title').value,
        body: document.getElementById('bc-body').value,
      });
      toast(`تم إرسال الإعلان إلى ${data.delivered} مستلماً.`);
      event.target.reset();
      document.getElementById('bc-count').textContent = '';
    } catch (err) { fail(err); }
    finally { btn.disabled = false; }
  });

  // ---- message reports (phase 6): only reported threads are visible ----
  async function loadReports() {
    const box = document.getElementById('reports-list');
    try {
      clearFail();
      const data = await api('/api/admin/reports');
      box.innerHTML = data.reports.length ? `<div class="item-list">${data.reports.map((r) => `
        <div class="item-card">
          <strong>${r.status === 'open' ? '🚩 بلاغ مفتوح' : '✓ بلاغ مرفوض/منتهٍ'}</strong>
          <span class="badge badge-${r.reported.role || 'student'}">${ROLE_LABEL[r.reported.role] || ''}</span>
          <p>المُبلِّغ: ${esc(r.reporter.name)} · المُبلَّغ عنه: ${esc(r.reported.name)}
            <bdi dir="ltr" class="logo-sub">${esc(r.reported.username || '')}</bdi>
            ${r.reported.status === 'disabled' ? '<span class="badge badge-dropped">حساب موقوف</span>' : ''}</p>
          <p>السبب: ${esc(r.reason)}</p>
          <div class="logo-sub">${fmtDate(r.createdAt)}</div>
          <div class="row-actions">
            <button type="button" class="btn btn-ghost btn-small" data-report-view="${r.id}">عرض المحادثة المُبلَّغ عنها</button>
            ${r.status === 'open' ? `<button type="button" class="btn btn-ghost btn-small" data-report-dismiss="${r.id}">رفض البلاغ</button>` : ''}
            ${r.reported.status === 'active'
              ? `<a class="btn btn-danger btn-small" href="#users">إيقاف الحساب من إدارة المستخدمين</a>` : ''}
          </div>
        </div>`).join('')}</div>`
        : '<div class="empty">لا بلاغات رسائل. عند إبلاغ مستخدم عن رسالة ستظهر هنا المحادثة المُبلَّغ عنها فقط.</div>';
    } catch (err) { fail(err); }
  }
  document.getElementById('reports-list').addEventListener('click', async (event) => {
    const viewBtn = event.target.closest('[data-report-view]');
    const dismissBtn = event.target.closest('[data-report-dismiss]');
    try {
      clearFail();
      if (viewBtn) {
        const data = await api(`/api/admin/reports/${viewBtn.dataset.reportView}`);
        document.getElementById('report-detail').innerHTML = `
          <div class="panel" style="margin-top:1rem">
            <h3>المحادثة المُبلَّغ عنها</h3>
            <p class="logo-sub">المُبلِّغ: ${esc(data.report.reporter.name)} ·
              المُبلَّغ عنه: ${esc(data.report.reported.name)} · السبب: ${esc(data.report.reason)}</p>
            <div class="item-list">${data.messages.map((m) => `
              <div class="item-card" ${m.reported ? 'style="border-color:var(--danger)"' : ''}>
                <strong>${esc(m.senderName)}</strong>
                ${m.broadcastLabel ? `<span class="badge badge-student">${esc(m.broadcastLabel)}</span>` : ''}
                ${m.reported ? '<span class="badge badge-dropped">الرسالة المُبلَّغ عنها</span>' : ''}
                <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(m.body)}</p>
                <div class="logo-sub">${fmtDate(m.createdAt)}</div>
              </div>`).join('')}</div>
          </div>`;
        document.getElementById('report-detail').scrollIntoView({behavior: 'smooth'});
      } else if (dismissBtn) {
        if (!confirm('رفض هذا البلاغ وإغلاقه؟')) return;
        await api(`/api/admin/reports/${dismissBtn.dataset.reportDismiss}/dismiss`, {});
        toast('تم رفض البلاغ.');
        document.getElementById('report-detail').innerHTML = '';
        await loadReports();
      }
    } catch (err) { fail(err); }
  });

  // ---- reports & analytics (phase 7) ----
  const pct = (value) => value === null || value === undefined ? '—' : `${value}٪`;
  function barChart(rows, {max = null} = {}) {
    const peak = max ?? Math.max(1, ...rows.map((r) => r.value || 0));
    return `<div class="chart" role="img" aria-label="${esc(rows.map((r) => `${r.label}: ${r.display}`).join('، '))}">
      ${rows.map((r) => `<div class="chart-row">
        <span class="chart-label">${esc(r.label)}</span>
        <span class="chart-track"><span class="chart-bar ${r.cls || ''}"
          style="width:${Math.min(100, ((r.value || 0) / peak) * 100)}%"></span></span>
        <span class="chart-value">${esc(r.display)}</span></div>`).join('')}
    </div>`;
  }
  function analyticsParams() {
    const params = new URLSearchParams();
    const fields = {term: 'an-term', courseId: 'an-course', sectionId: 'an-section',
      status: 'an-status', from: 'an-from', to: 'an-to'};
    for (const [key, id] of Object.entries(fields)) {
      const value = document.getElementById(id).value;
      if (value) params.set(key, value);
    }
    return params;
  }
  let analyticsOptionsLoaded = false;
  async function loadAnalytics() {
    const body = document.getElementById('analytics-body');
    try {
      clearFail();
      const params = analyticsParams();
      const data = await api(`/api/admin/analytics?${params}`);
      if (!analyticsOptionsLoaded) {
        const fill = (id, options, allLabel) => {
          const select = document.getElementById(id);
          select.innerHTML = `<option value="">${allLabel}</option>` + options
            .map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
        };
        fill('an-term', data.filterOptions.terms.map((t) => ({value: t, label: t})), 'كل الفصول');
        fill('an-course', data.filterOptions.courses.map((c) => ({
          value: c.id, label: `${c.code} — ${c.titleAr} (${c.term})`,
        })), 'كل المقررات');
        fill('an-section', data.filterOptions.sections.map((sec) => {
          const course = data.filterOptions.courses.find((c) => c.id === sec.courseId);
          return {value: sec.id, label: `${course ? course.code : ''} · ${sec.name}`};
        }), 'كل الشُعب');
        document.querySelectorAll('#an-section option').forEach((option) => {
          const sec = data.filterOptions.sections.find((x) => x.id === option.value);
          if (sec) option.dataset.courseId = sec.courseId;
        });
        if (can('users.view_all')) {
          const students = await api('/api/admin/users?role=student');
          fill('an-student', students.users.map((u) => ({
            value: u.id, label: `${u.name} (${u.username})`,
          })), 'اختر طالباً…');
        }
        analyticsOptionsLoaded = true;
      }
      document.getElementById('an-threshold').value = data.settings.passThreshold;
      document.getElementById('an-threshold-source').textContent =
        `المصدر: ${{settings: 'إعداد محفوظ', environment: 'متغير بيئة الخادم', default: 'القيمة الافتراضية'}[data.settings.source] || ''}`;
      const query = params.toString() ? `?${params}` : '';
      document.getElementById('analytics-exports').innerHTML = [
        ['courses', '⬇️ ملخص المقررات CSV'], ['at-risk', '⬇️ المعرّضون للخطر CSV'],
        ['teachers', '⬇️ عبء الدكاترة CSV'],
      ].map(([kind, label]) =>
        `<a class="btn btn-ghost btn-small" href="/api/admin/analytics/export/${kind}.csv${query}">${label}</a>`).join('');
      const filterText = [...params.entries()].map(([k, v]) => `${k}: ${v}`).join(' · ')
        || 'دون فلاتر';
      document.getElementById('analytics-print-head').innerHTML =
        `<h1>تقرير مسار الجامعي</h1><p>أُنشئ في ${fmtDate(data.generatedAt)} · الفلاتر: ${esc(filterText)} · حد النجاح ${data.settings.passThreshold}٪</p>`;
      const o = data.overview;
      const cards = [
        [o.users.total, 'إجمالي الحسابات'], [o.users.students, 'الطلاب'],
        [o.users.teachers, 'الدكاترة'], [o.users.active, 'حسابات فعّالة'],
        [o.users.disabled, 'حسابات موقوفة'], [o.courses, 'مقررات ضمن الفلتر'],
        [o.sections, 'شُعب'], [o.enrollments, 'تسجيلات فعّالة'],
        [pct(o.averageSectionFill), 'متوسط امتلاء الشُعب'],
        [fmtBytes(o.storageBytes), 'حجم الملفات'],
        [o.pendingGrading.total, 'بانتظار التصحيح'],
        [o.openMessageReports, 'بلاغات رسائل مفتوحة'],
      ];
      let html = `<div class="stat-grid">${cards.map(([num, label]) =>
        `<div class="stat-card"><div class="num" style="font-size:1.5rem">${esc(num)}</div>
         <div class="label">${label}</div></div>`).join('')}</div>
        <p class="logo-sub">بانتظار التصحيح: ${o.pendingGrading.submissions} تسليم واجب و${o.pendingGrading.essays} سؤال مقال
        ${o.pendingGrading.oldestPendingAt
          ? `، أقدمها منذ ${o.pendingGrading.oldestPendingAgeDays} يوم (${fmtDate(o.pendingGrading.oldestPendingAt)})` : ''}.</p>
        <details class="definitions"><summary>ℹ️ تعريفات المؤشرات وكيف تُحسب</summary>
        <ul>${Object.values(data.definitions).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>`;

      html += `<div class="panel"><h2>📚 المقررات</h2>`;
      html += data.courses.length ? `<div class="table-wrap"><table>
        <thead><tr><th>المقرر</th><th>مسجلون</th><th>المتوسط</th><th>الوسيط</th>
        <th>النجاح</th><th>التسليم</th><th>التأخير</th><th>الاختبارات</th>
        <th>امتلاء الشُعب</th><th>بيانات غير مكتملة</th></tr></thead>
        <tbody>${data.courses.map((c) => `<tr>
          <td><a href="/app#/course/${c.courseId}"><strong>${esc(c.titleAr)}</strong></a>
            <div class="logo-sub"><bdi dir="ltr">${esc(c.code)}</bdi> · ${esc(c.term)}
            ${c.status === 'archived' ? '· مؤرشف' : ''}</div></td>
          <td>${c.enrolled}</td><td>${pct(c.average)}</td><td>${pct(c.median)}</td>
          <td>${pct(c.passRate)}</td><td>${pct(c.submissionRate)}</td>
          <td>${pct(c.lateRate)}</td><td>${pct(c.quizAverage)}</td>
          <td>${pct(c.averageSectionFill)}</td>
          <td>${c.incompleteStudents} طالب · ${c.noGradesCount} بلا علامات</td>
        </tr>`).join('')}</tbody></table></div>
        ${data.courses.map((c) => `<h3>توزيع علامات ${esc(c.code)} — ${esc(c.titleAr)}</h3>
          ${barChart(c.distribution.map((b) => ({
            label: b.label, value: b.count, display: `${b.count} طالب`,
            cls: b.max <= data.settings.passThreshold ? 'danger' : '',
          })))}
          ${c.sections.length > 1 ? `<div class="table-wrap"><table>
            <thead><tr><th>الشعبة</th><th>مسجلون/سعة</th><th>الامتلاء</th><th>المتوسط</th><th>النجاح</th><th>التسليم</th></tr></thead>
            <tbody>${c.sections.map((sec) => `<tr><td>${esc(sec.name)}</td>
              <td>${sec.enrolled}${sec.capacity ? `/${sec.capacity}` : ''}</td>
              <td>${pct(sec.fillPercent)}</td><td>${pct(sec.average)}</td>
              <td>${pct(sec.passRate)}</td><td>${pct(sec.submissionRate)}</td></tr>`).join('')}
            </tbody></table></div>` : ''}`).join('')}`
        : '<div class="empty">لا مقررات مطابقة للفلاتر.</div>';
      html += '</div>';

      if (data.terms.length > 1) {
        html += `<div class="panel"><h2>📅 مقارنة الفصول</h2><div class="table-wrap"><table>
          <thead><tr><th>الفصل</th><th>مقررات</th><th>مسجلون</th><th>المتوسط</th><th>الوسيط</th><th>النجاح</th></tr></thead>
          <tbody>${data.terms.map((t) => `<tr><td>${esc(t.term)}</td><td>${t.courses}</td>
            <td>${t.enrolled}</td><td>${pct(t.average)}</td><td>${pct(t.median)}</td>
            <td>${pct(t.passRate)}</td></tr>`).join('')}</tbody></table></div></div>`;
      }

      html += `<div class="panel"><h2>⚠️ طلاب معرّضون للخطر (${data.atRisk.length})</h2>
        <p class="logo-sub">كل طالب يظهر مع أسبابه الصريحة فقط، دون درجة خطر غامضة.</p>`;
      html += data.atRisk.length ? `<div class="table-wrap"><table>
        <thead><tr><th>الطالب</th><th>آخر دخول</th><th>المقررات</th><th>الأسباب</th><th>إجراء</th></tr></thead>
        <tbody>${data.atRisk.map((r) => `<tr>
          <td><strong>${esc(r.name)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(r.username)}</bdi></div></td>
          <td>${r.lastLoginAt ? fmtDate(r.lastLoginAt) : 'غير معروف — لم يدخل بعد'}</td>
          <td>${r.courses.map((c) =>
            `<a href="/app#/course/${c.courseId}">${esc(c.code)}</a>`).join('، ') || '—'}</td>
          <td><ul class="risk-reasons">${r.reasons.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul></td>
          <td><button type="button" class="btn btn-ghost btn-small no-print"
            data-message-student="${r.studentId}">💬 مراسلة الطالب</button></td>
        </tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">لا طلاب معرّضين للخطر حسب القواعد المعلنة ضمن الفلاتر الحالية. 🎉</div>';
      html += '</div>';

      html += `<div class="panel"><h2>👨‍🏫 عبء الدكاترة</h2>`;
      html += data.teachers.length ? `<div class="table-wrap"><table>
        <thead><tr><th>الدكتور</th><th>مقررات</th><th>شُعب</th><th>طلاب</th>
        <th>بانتظار التصحيح</th><th>أقدم انتظار</th><th>واجبات منشورة</th><th>اختبارات منشورة</th></tr></thead>
        <tbody>${data.teachers.map((t) => `<tr>
          <td><strong>${esc(t.name)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(t.username)}</bdi>
          ${t.accountStatus === 'disabled' ? '· موقوف' : ''}</div></td>
          <td>${t.courses}</td><td>${t.sections}</td><td>${t.students}</td>
          <td>${t.pendingGrading}</td>
          <td>${t.oldestPendingAt ? `${t.oldestPendingAgeDays} يوم` : '—'}</td>
          <td>${t.assignmentsPublished}</td><td>${t.quizzesPublished}</td>
        </tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">لا حسابات دكاترة بعد.</div>';
      html += '</div>';

      const att = data.attendance;
      if (att) {
        document.getElementById('att-threshold').value = att.policy.globalThreshold;
        html += `<div class="panel"><h2>✅ الحضور والغياب</h2>
          <div class="stat-grid">
            ${[[pct(att.totals.averageAttendance), 'متوسط الحضور'],
               [att.totals.sessionsHeld, 'جلسات منعقدة'],
               [att.totals.sessionsCancelled, 'جلسات ملغاة'],
               [att.totals.studentsOver, 'تجاوزوا حد الغياب'],
               [att.totals.pendingExcuses, 'أعذار قيد المراجعة']]
              .map(([num, label]) => `<div class="stat-card"><div class="num" style="font-size:1.5rem">${esc(num)}</div><div class="label">${label}</div></div>`).join('')}
          </div>
          <p class="logo-sub">${esc(data.definitions.attendance || '')}</p>
          ${att.courses.length ? `<div class="table-wrap"><table>
            <thead><tr><th>المقرر</th><th>القسم</th><th>الشعبة</th><th>مسجلون</th>
            <th>جلسات منعقدة</th><th>ملغاة</th><th>متوسط الحضور</th>
            <th>حد الغياب</th><th>تجاوزوا الحد</th></tr></thead>
            <tbody>${att.courses.flatMap((course) => course.sections.map((sec) => `<tr>
              <td><a href="/app#/course/${course.courseId}/attendance"><strong>${esc(course.titleAr)}</strong></a>
                <div class="logo-sub"><bdi dir="ltr">${esc(course.code)}</bdi></div></td>
              <td>${esc(course.departmentName || '—')}</td>
              <td>${esc(sec.sectionName)}</td><td>${sec.enrolled}</td>
              <td>${sec.sessionsHeld}</td><td>${sec.sessionsCancelled}</td>
              <td>${pct(sec.averageAttendance)}</td>
              <td>${course.threshold}٪</td><td>${course.studentsOver}</td>
            </tr>`)).join('')}</tbody></table></div>`
            : '<div class="empty">لا مقررات ضمن الفلاتر.</div>'}
          ${att.studentsOver.length ? `<h3>⚠️ تجاوزوا حد الغياب (${att.studentsOver.length})</h3>
            <div class="table-wrap"><table>
            <thead><tr><th>الطالب</th><th>المقرر</th><th>الشعبة</th>
            <th>الغياب %</th><th>الحضور %</th><th>غياب/جلسات محسوبة</th><th>إجراء</th></tr></thead>
            <tbody>${att.studentsOver.map((s) => `<tr>
              <td><strong>${esc(s.name)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(s.username || '')}</bdi></div></td>
              <td><a href="/app#/course/${s.courseId}/attendance">${esc(s.courseCode)}</a></td>
              <td>${esc(s.sectionName)}</td><td>${pct(s.absencePercent)}</td>
              <td>${pct(s.attendancePercent)}</td>
              <td>${s.absent}/${s.denominator} (الحد ${s.threshold}٪)</td>
              <td><button type="button" class="btn btn-ghost btn-small no-print"
                data-message-student="${s.studentId}">💬 مراسلة الطالب</button></td>
            </tr>`).join('')}</tbody></table></div>` : ''}
        </div>`;
      }

      const act = data.activity;
      html += `<div class="panel"><h2>📈 النشاط</h2>
        <div class="stat-grid">
          ${[[act.loginsLast7Days.total, 'دخلوا في آخر 7 أيام'],
             [act.loginsLast30Days.total, 'دخلوا في آخر 30 يوماً'],
             [act.loginsLast30Days.students, 'طلاب دخلوا في آخر 30 يوماً'],
             [act.loginsLast30Days.teachers, 'دكاترة دخلوا في آخر 30 يوماً'],
             [act.neverLoggedIn, 'لم يسجلوا الدخول بعد']]
            .map(([num, label]) => `<div class="stat-card"><div class="num" style="font-size:1.5rem">${num}</div><div class="label">${label}</div></div>`).join('')}
        </div>
        <p class="logo-sub">${esc(data.definitions.activity)}</p>
        <h3>تسليمات الواجبات أسبوعياً</h3>
        ${barChart(act.weeks.map((w) => ({label: w.weekStart, value: w.submissions, display: String(w.submissions)})))}
        <h3>محاولات الاختبارات المسلّمة أسبوعياً</h3>
        ${barChart(act.weeks.map((w) => ({label: w.weekStart, value: w.quizAttempts, display: String(w.quizAttempts)})))}
        <h3>الرسائل أسبوعياً</h3>
        ${barChart(act.weeks.map((w) => ({label: w.weekStart, value: w.messages, display: String(w.messages)})))}
      </div>`;
      body.innerHTML = html;
    } catch (err) {
      fail(err);
      body.innerHTML = '<div class="empty">تعذّر تحميل التقارير. تحقق من الفلاتر وحاول مجدداً.</div>';
    }
  }
  document.getElementById('analytics-filters').addEventListener('submit', (event) => {
    event.preventDefault();
    loadAnalytics();
  });
  document.getElementById('an-course').addEventListener('change', (event) => {
    const courseId = event.target.value;
    document.querySelectorAll('#an-section option').forEach((option) => {
      if (!option.value) return;
      option.hidden = Boolean(courseId) && option.dataset.courseId !== courseId;
    });
    document.getElementById('an-section').value = '';
  });
  document.getElementById('an-reset').addEventListener('click', () => {
    for (const id of ['an-term', 'an-course', 'an-section', 'an-status', 'an-from', 'an-to']) {
      document.getElementById(id).value = '';
    }
    loadAnalytics();
  });
  document.getElementById('an-print').addEventListener('click', () => window.print());
  document.getElementById('threshold-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      clearFail();
      const res = await fetch('/api/admin/analytics/settings', {
        method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passThreshold: Number(document.getElementById('an-threshold').value)}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'تعذّر حفظ حد النجاح.');
      toast(`تم حفظ حد النجاح: ${data.settings.passThreshold}٪`);
      await loadAnalytics();
    } catch (err) { fail(err); }
  });
  document.getElementById('attendance-policy-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      clearFail();
      const res = await fetch('/api/admin/attendance/policy', {
        method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          absenceThreshold: Number(document.getElementById('att-threshold').value),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'تعذّر حفظ حد الغياب.');
      toast(`تم حفظ حد الغياب العام: ${data.policy.globalThreshold}٪`);
      await loadAnalytics();
    } catch (err) { fail(err); }
  });
  document.getElementById('holiday-cancel-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const from = document.getElementById('hol-from').value;
    const to = document.getElementById('hol-to').value;
    if (!confirm(`إلغاء كل محاضرات الفترة ${from} إلى ${to}؟ لن تدخل نسب الحضور، والجلسات المرصودة تُتخطى.`)) return;
    try {
      clearFail();
      const data = await api('/api/admin/attendance/holiday-cancel', {
        from, to, reason: document.getElementById('hol-reason').value,
      });
      const r = data.report;
      document.getElementById('hol-result').textContent =
        `أُنشئت جلسات ملغاة: ${r.created} · أُلغيت جلسات موجودة: ${r.cancelled} · ملغاة مسبقاً: ${r.alreadyCancelled} · تُخطيت لأنها مرصودة: ${r.skippedWithRecords}.`;
      toast('تم إلغاء محاضرات العطلة.');
      await loadAnalytics();
    } catch (err) { fail(err); }
  });
  document.getElementById('transcript-export-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const studentId = document.getElementById('an-student').value;
    if (!studentId) { fail(new Error('اختر طالباً أولاً لتصدير كشف علاماته غير الرسمي.')); return; }
    location.href = `/api/admin/analytics/export/transcript.csv?studentId=${encodeURIComponent(studentId)}`;
  });
  document.getElementById('analytics-body').addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-message-student]');
    if (!btn) return;
    try {
      clearFail();
      const data = await api('/api/lms/messages/conversations',
        {userId: btn.dataset.messageStudent});
      location.href = `/app#/messages/${data.conversation.id}`;
    } catch (err) { fail(err); }
  });


  // ---- bulk account import (phase 9) ----
  let importText = '';
  let lastCredentials = [];
  let lastOutcomes = [];
  const IMPORT_STATUS = {ready: 'جاهز', 'duplicate-existing': 'موجود مسبقاً',
    'duplicate-in-file': 'مكرر في الملف', invalid: 'غير صالح'};
  const OUTCOME_LABEL = {created: 'أُنشئ', updated: 'حُدّث', skipped: 'تُخطّي', failed: 'فشل'};
  function importOptions() {
    return {
      defaultRole: document.getElementById('imp-default-role').value,
      usernamePrefix: document.getElementById('imp-prefix').value.trim() || 'std2026',
      duplicateMode: document.getElementById('imp-duplicates').value,
      autoPassword: document.getElementById('imp-auto-password').checked,
      enroll: document.getElementById('imp-enroll').checked,
      resetPasswords: document.getElementById('imp-reset').checked,
      confirmAdmins: document.getElementById('imp-confirm-admins').checked,
    };
  }
  function downloadCsv(filename, rows) {
    const cell = (v) => {
      const text = String(v ?? '');
      return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'],
      {type: 'text/csv;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
  async function loadImportHistory() {
    try {
      const data = await api('/api/admin/users/import/history');
      const list = document.getElementById('import-history');
      document.getElementById('import-history-empty').hidden = data.history.length > 0;
      list.innerHTML = data.history.map((h) =>
        `<li><strong>${esc(fmtDate(h.at))}</strong> · ${esc(h.by || '')}<br>${esc(h.detail)}</li>`).join('');
    } catch (err) { fail(err); }
  }
  document.getElementById('imp-file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { fail(new Error('حجم الملف يتجاوز 2 ميغابايت. قسّمه إلى دفعات أصغر.')); return; }
    importText = await file.text();
    document.getElementById('imp-text').value = '';
    toast(`تم تحميل الملف: ${file.name}`);
  });
  document.getElementById('import-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const pasted = document.getElementById('imp-text').value;
    const text = pasted.trim() ? pasted : importText;
    if (!text.trim()) { fail(new Error('ارفع ملف CSV أو الصق الصفوف أولاً.')); return; }
    try {
      clearFail();
      document.getElementById('import-result').innerHTML = '';
      const data = await api('/api/admin/users/import/preview', {text, options: importOptions()});
      const s = data.summary;
      const rowsHtml = data.rows.map((r) => `<tr>
        <td>${r.row}</td><td>${esc(r.name)}</td>
        <td><bdi dir="ltr">${esc(r.username)}</bdi>${r.usernameGenerated ? ' <span class="badge">مولّد</span>' : ''}</td>
        <td>${esc(r.roleLabel || '')}</td>
        <td>${r.passwordSource === 'provided' ? 'من الملف' : 'توليد تلقائي'}</td>
        <td>${r.courses.map((c) => esc(c.code) + (c.sectionName ? ` (${esc(c.sectionName)})` : '')).join('، ') || '—'}</td>
        <td>${esc(IMPORT_STATUS[r.status] || r.status)}</td>
        <td>${[...r.errors, ...r.warnings].map(esc).join('<br>') || '—'}</td></tr>`).join('');
      document.getElementById('import-preview').innerHTML = `
        <div class="panel" style="margin-top:1rem">
          <h3>معاينة الاستيراد — لم يُنشأ أي حساب بعد</h3>
          <p>الإجمالي: ${s.total} · جاهز: ${s.ready} · موجود مسبقاً: ${s.duplicateExisting} ·
          مكرر في الملف: ${s.duplicateInFile} · غير صالح: ${s.invalid} ·
          حسابات أدمن: ${s.admins} · تسجيلات مقررات مخططة: ${s.enrollmentsPlanned}</p>
          ${data.warnings.map((w) => `<p class="logo-sub">⚠️ ${esc(w)}</p>`).join('')}
          ${s.admins ? '<p class="logo-sub">⚠️ في الملف حسابات بدور أدمن؛ لن تُنفَّذ إلا بتفعيل خانة التأكيد أعلاه.</p>' : ''}
          <div class="table-wrap"><table>
            <thead><tr><th>الصف</th><th>الاسم</th><th>اسم المستخدم</th><th>الدور</th>
            <th>كلمة المرور</th><th>المقررات</th><th>الحالة</th><th>ملاحظات</th></tr></thead>
            <tbody>${rowsHtml}</tbody></table></div>
          <div class="row-actions" style="margin-top:1rem">
            <button type="button" class="btn btn-primary" id="imp-commit">تنفيذ الاستيراد الآن</button>
            <button type="button" class="btn btn-ghost" id="imp-cancel">إلغاء</button>
          </div>
        </div>`;
      document.getElementById('imp-cancel').addEventListener('click', () => {
        document.getElementById('import-preview').innerHTML = '';
      });
      document.getElementById('imp-commit').addEventListener('click', async (btnEvent) => {
        btnEvent.currentTarget.disabled = true;
        try {
          clearFail();
          const result = await api('/api/admin/users/import/commit',
            {text, options: importOptions()});
          lastCredentials = result.credentials;
          lastOutcomes = result.outcomes;
          const c = result.counts;
          document.getElementById('import-preview').innerHTML = '';
          document.getElementById('import-result').innerHTML = `
            <div class="panel" style="margin-top:1rem">
              <h3>نتيجة الاستيراد</h3>
              <p>أُنشئ: ${c.created} · حُدّث: ${c.updated} · تُخطّي: ${c.skipped} ·
              فشل: ${c.failed} · تسجيلات مقررات: ${c.enrolled} ·
              مشاكل تسجيل: ${c.enrollmentIssues}</p>
              ${lastCredentials.length ? `<div class="temp-secret">
                <strong>⚠️ ورقة بيانات الدخول متاحة الآن فقط ولن يمكن تنزيلها لاحقاً.</strong>
                نزّلها واحفظها في مكان آمن، وسلّم كل مستخدم بياناته بطريقة آمنة،
                ثم احذف الملف. كلمات المرور مؤقتة وسيُطلب تغييرها عند أول دخول.
                <div class="row-actions" style="margin-top:.6rem">
                  <button type="button" class="btn btn-primary" id="imp-download-credentials">
                    ⬇️ تنزيل ورقة بيانات الدخول (${lastCredentials.length})</button>
                </div></div>` : ''}
              <div class="row-actions" style="margin-top:.8rem">
                <button type="button" class="btn btn-ghost" id="imp-download-report">⬇️ تنزيل تقرير النتائج CSV</button>
              </div>
              <div class="table-wrap"><table>
                <thead><tr><th>الصف</th><th>الاسم</th><th>اسم المستخدم</th><th>النتيجة</th><th>التفاصيل</th></tr></thead>
                <tbody>${result.outcomes.map((o) => `<tr><td>${o.row}</td><td>${esc(o.name)}</td>
                  <td><bdi dir="ltr">${esc(o.username)}</bdi></td>
                  <td>${esc(OUTCOME_LABEL[o.outcome] || o.outcome)}</td>
                  <td>${esc(o.message)}${o.enrollments.map((e) =>
                    `<br>${esc(e.code)}: ${esc(e.message)}`).join('')}</td></tr>`).join('')}
                </tbody></table></div>
            </div>`;
          const credBtn = document.getElementById('imp-download-credentials');
          if (credBtn) credBtn.addEventListener('click', () => downloadCsv('masar-credentials.csv', [
            ['الاسم الكامل', 'اسم المستخدم', 'الدور', 'كلمة المرور المؤقتة'],
            ...lastCredentials.map((x) => [x.name, x.username, x.roleLabel, x.temporaryPassword]),
          ]));
          document.getElementById('imp-download-report').addEventListener('click', () =>
            downloadCsv('masar-import-report.csv', [
              ['الصف', 'الاسم الكامل', 'اسم المستخدم', 'الدور', 'النتيجة', 'التفاصيل'],
              ...lastOutcomes.map((o) => [o.row, o.name, o.username, ROLE_LABEL[o.role] || o.role,
                OUTCOME_LABEL[o.outcome] || o.outcome,
                [o.message, ...o.enrollments.map((e) => `${e.code}: ${e.message}`)].join(' | ')]),
            ]));
          toast('اكتمل الاستيراد');
          loadImportHistory();
        } catch (err) { fail(err); btnEvent.currentTarget.disabled = false; }
      });
    } catch (err) { fail(err); }
  });

  // ---- departments & roles matrix (phase 10) ----
  function fillDepartmentSelects() {
    for (const id of ['c-department', 'e-department']) {
      const select = document.getElementById(id);
      if (!select) continue;
      const current = select.value;
      select.innerHTML = '<option value="">دون قسم</option>' + departments
        .map((d) => `<option value="${d.id}">${esc(d.name)} (${esc(d.code)})</option>`).join('');
      select.value = current;
    }
  }
  let editingDepartmentId = null;
  async function loadDepartments() {
    try {
      clearFail();
      const data = await api('/api/admin/departments');
      departments = data.departments;
      fillDepartmentSelects();
      const editable = can('departments.manage');
      document.getElementById('department-form').hidden = !editable;
      document.getElementById('departments-body').innerHTML = departments.map((d) => `<tr>
        <td><strong>${esc(d.name)}</strong></td>
        <td><bdi dir="ltr">${esc(d.code)}</bdi></td>
        <td>${d.courseCount}</td><td>${d.teacherCount}</td><td>${d.headCount}</td>
        <td>${d.memberCount}</td>
        <td><div class="row-actions">${editable ? `
          <button type="button" class="btn btn-ghost btn-small" data-dept-edit="${d.id}">تعديل</button>
          <button type="button" class="btn btn-danger btn-small" data-dept-delete="${d.id}">حذف</button>` : '—'}
        </div></td></tr>`).join('');
      document.getElementById('departments-empty').hidden = departments.length > 0;
    } catch (err) { fail(err); }
  }
  document.getElementById('department-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFail();
    const payload = {
      name: document.getElementById('d-name').value,
      code: document.getElementById('d-code').value,
    };
    try {
      if (editingDepartmentId) {
        const res = await fetch(`/api/admin/departments/${editingDepartmentId}`, {
          method: 'PATCH', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || 'تعذّر حفظ القسم.');
        toast('تم حفظ تعديلات القسم.');
      } else {
        await api('/api/admin/departments', payload);
        toast('تم إنشاء القسم.');
      }
      editingDepartmentId = null;
      document.getElementById('d-save').textContent = 'إضافة قسم';
      document.getElementById('d-cancel').hidden = true;
      event.target.reset();
      await loadDepartments();
    } catch (err) { fail(err); }
  });
  document.getElementById('d-cancel').addEventListener('click', () => {
    editingDepartmentId = null;
    document.getElementById('department-form').reset();
    document.getElementById('d-save').textContent = 'إضافة قسم';
    document.getElementById('d-cancel').hidden = true;
  });
  document.getElementById('departments-body').addEventListener('click', async (event) => {
    const editBtn = event.target.closest('[data-dept-edit]');
    const deleteBtn = event.target.closest('[data-dept-delete]');
    try {
      clearFail();
      if (editBtn) {
        const dept = departments.find((d) => d.id === editBtn.dataset.deptEdit);
        if (!dept) return;
        editingDepartmentId = dept.id;
        document.getElementById('d-name').value = dept.name;
        document.getElementById('d-code').value = dept.code;
        document.getElementById('d-save').textContent = 'حفظ التعديلات';
        document.getElementById('d-cancel').hidden = false;
      } else if (deleteBtn) {
        const dept = departments.find((d) => d.id === deleteBtn.dataset.deptDelete);
        if (!confirm(`حذف قسم «${dept?.name || ''}»؟ لا يمكن الحذف إن ارتبطت به مقررات أو حسابات.`)) return;
        const res = await fetch(`/api/admin/departments/${deleteBtn.dataset.deptDelete}`,
          {method: 'DELETE'});
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || 'تعذّر حذف القسم.');
        toast('تم حذف القسم.');
        await loadDepartments();
      }
    } catch (err) { fail(err); }
  });
  async function loadRoles() {
    const box = document.getElementById('roles-body');
    try {
      clearFail();
      const data = await api('/api/admin/roles');
      box.innerHTML = `<div class="table-wrap"><table>
        <thead><tr><th>الصلاحية</th>${data.roles.map((r) =>
          `<th>${esc(r.label)}<div class="logo-sub">${r.count} حساب</div></th>`).join('')}</tr></thead>
        <tbody>${data.capabilities.map((cap) => `<tr>
          <td>${esc(cap.label)}<div class="logo-sub" dir="ltr">${esc(cap.key)}</div></td>
          ${data.roles.map((r) => `<td aria-label="${r.capabilities.includes(cap.key) ? 'مسموح' : 'غير مسموح'}">${r.capabilities.includes(cap.key) ? '✅' : '—'}</td>`).join('')}
        </tr>`).join('')}</tbody></table></div>
        <p class="logo-sub">النطاقات تُفرض أيضاً في الخادم: رئيس القسم لقسمه فقط،
        ومساعد المدرّس لشُعبه المسندة وطلابها فقط.</p>`;
    } catch (err) { fail(err); }
  }

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api('/api/auth/logout', {}).catch(() => {});
    location.href = '/login';
  });

  // ---- boot ----
  (async () => {
    try {
      const data = await api('/api/auth/me');
      me = data.user;
      if (!['admin', 'registrar', 'department_head'].includes(me.role)) {
        location.href = '/app'; return;
      }
      document.getElementById('me-name').textContent = me.name;
      document.getElementById('me-meta').innerHTML =
        `<bdi dir="ltr">${esc(me.username)}</bdi> · ${ROLE_LABEL[me.role]}`
        + (me.department ? ` · ${esc(me.department.name)}` : '');
      document.getElementById('shell-subtitle').textContent =
        me.role === 'admin' ? 'لوحة تحكم الأدمن'
          : me.role === 'registrar' ? 'لوحة شؤون الطلبة' : 'لوحة رئيس القسم';
      // Nav visibility mirrors capabilities; the server enforces regardless.
      const navRules = {
        users: can('users.view_all'),
        create: can('users.create_student'),
        import: can('users.import_students'),
        departments: true,
        roles: can('users.view_all'),
        audit: can('audit.view') || can('audit.view_own'),
        broadcast: true,
        analytics: can('reports.view') || can('dept.analytics'),
        reports: can('messages.reports'),
      };
      document.querySelectorAll('.side-nav a[data-section]').forEach((a) => {
        if (navRules[a.dataset.section] === false) a.hidden = true;
      });
      if (me.role === 'registrar') {
        // Registrar creates/imports students only.
        for (const id of ['c-role', 'imp-default-role']) {
          const select = document.getElementById(id);
          [...select.options].forEach((o) => { if (o.value !== 'student') o.remove(); });
        }
        document.getElementById('bc-audience').innerHTML =
          '<option value="role:student">كل الطلاب</option>';
      }
      if (me.role === 'department_head') {
        document.getElementById('bc-audience').innerHTML =
          '<option value="department:teachers">دكاترة قسمي</option>';
      }
      document.getElementById('threshold-form').hidden = !can('system.settings');
      document.getElementById('attendance-policy-form').hidden =
        !can('attendance.policy') && !can('attendance.reports');
      document.getElementById('att-threshold').disabled = !can('attendance.policy');
      if (!can('attendance.policy')) {
        document.querySelector('#attendance-policy-form button[type="submit"]').hidden = true;
      }
      document.getElementById('holiday-cancel-form').hidden = !can('attendance.unlock');
      document.getElementById('transcript-export-form').hidden = !can('transcript.view');
      try {
        const deptData = await api('/api/admin/departments');
        departments = deptData.departments;
        fillDepartmentSelects();
      } catch { /* departments load again on their section */ }
      window.MasarNotify.init({appBase: '/app'});
      showSection(location.hash.replace('#', '') || 'dashboard');
    } catch { location.href = '/login'; }
  })();
})();
