// Masar Campus LMS courses area (/app): dashboards + course pages per role.
// All user content is escaped before insertion; permissions are enforced by
// the server on every API call — this UI only hides what a role cannot do.
(function () {
  const ROLE_LABEL = {admin: 'أدمن', registrar: 'شؤون الطلبة / المسجّل',
    department_head: 'رئيس القسم', teacher: 'دكتور/مدرّس',
    assistant: 'مساعد مدرّس', student: 'طالب'};
  let departments = [];
  const can = (cap) => Boolean(me && (me.capabilities || []).includes(cap));
  const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const MEETING_TYPES = {lecture: 'محاضرة', lab: 'مختبر', discussion: 'نقاش'};
  function meetingLine(m) {
    const where = m.onlineUrl
      ? `<a href="${esc(m.onlineUrl)}" target="_blank" rel="noopener noreferrer">🌐 لقاء عبر الإنترنت ↗</a>`
      : (m.room ? `📍 ${esc(m.room)}` : '📍 لم تُحدد قاعة');
    return `<span>🗓️ ${esc(m.dayName || DAY_NAMES[m.day])}</span>
      <span dir="ltr">${esc(m.start)}–${esc(m.end)}</span>
      <span>${esc(m.typeLabel || MEETING_TYPES[m.type] || '')}</span><span>${where}</span>`;
  }
  function lectureEntryHtml(e) {
    return `<div class="item-card timetable-entry ${e.state === 'ongoing' ? 'entry-ongoing' : ''}">
      <strong>${esc(e.courseCode)} — ${esc(e.courseTitle)}</strong>
      <span class="badge badge-student">${esc(e.sectionName)}</span>
      ${e.state === 'ongoing' ? '<span class="badge badge-published">جارية الآن</span>' : ''}
      ${e.state === 'done' ? '<span class="badge badge-dropped">انتهت</span>' : ''}
      <div class="course-meta">${meetingLine(e)}
      ${e.teachers && e.teachers.length ? `<span>👨‍🏫 ${e.teachers.map(esc).join('، ')}</span>` : ''}
      </div>
      <div class="row-actions">
      <a href="#/course/${e.courseId}">فتح المقرر</a>
      ${e.attendance && me && ['teacher', 'assistant'].includes(me.role)
        ? `<a class="btn btn-primary btn-small" href="#/course/${e.courseId}/attendance?section=${e.sectionId}&date=${e.attendance.date}&meeting=${e.meetingId}">✅ أخذ الحضور</a>` : ''}
      ${e.attendance && me && me.role === 'student' && e.attendance.checkinOpen && !e.attendance.myStatus
        ? `<a class="btn btn-primary btn-small" href="#/course/${e.courseId}/attendance">🔢 تسجيل حضوري بالرمز</a>` : ''}
      ${e.attendance && me && me.role === 'student' && e.attendance.myStatus
        ? `<span class="badge ${{present: 'badge-published', absent: 'badge-dropped', late: 'badge-temp', excused: 'badge-student'}[e.attendance.myStatus]}">حضوري اليوم: ${{present: 'حاضر', absent: 'غائب', late: 'متأخر', excused: 'بعذر'}[e.attendance.myStatus]}</span>` : ''}
      ${e.attendance && e.attendance.sessionStatus === 'cancelled'
        ? '<span class="badge badge-archived">محاضرة ملغاة</span>' : ''}
      </div></div>`;
  }
  let me = null;
  let currentCourseId = null;
  let currentFileLimits = {};
  let builderQuestions = [];
  let attemptTimer = null;
  let attemptState = null;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const fmtDate = (iso) => iso ? new Intl.DateTimeFormat('ar-EG', {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(iso)) : '—';
  const fmtBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} بايت`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} كيلوبايت`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} ميغابايت`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} غيغابايت`;
  };
  const ALLOWED_EXTS = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'md', 'csv',
    'png', 'jpg', 'jpeg', 'gif', 'webp', 'mp3', 'mp4', 'webm', 'zip'];
  const ACCEPT_ATTR = ALLOWED_EXTS.map((e) => `.${e}`).join(',');
  function fileIcon(ext) {
    if (ext === 'pdf') return '📕';
    if (['doc', 'docx', 'txt', 'md'].includes(ext)) return '📄';
    if (['ppt', 'pptx'].includes(ext)) return '📊';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return '📈';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return '🖼️';
    if (ext === 'mp3') return '🎧';
    if (['mp4', 'webm'].includes(ext)) return '🎬';
    if (ext === 'zip') return '🗜️';
    return '📎';
  }
  // Client pre-checks mirror the server rules; the server is authoritative.
  function checkFile(file, maxBytes) {
    const ext = (file.name.split('.').at(-1) || '').toLowerCase();
    if (!ALLOWED_EXTS.includes(ext)) {
      throw new Error('نوع الملف غير مسموح. الأنواع المسموحة: PDF وWord وPowerPoint وExcel ونصوص وصور وصوت وفيديو وZIP.');
    }
    if (file.size === 0) throw new Error('الملف فارغ. اختر ملفاً صالحاً.');
    if (maxBytes && file.size > maxBytes) {
      throw new Error(`الملف كبير جداً (${fmtBytes(file.size)}). الحد الأقصى ${fmtBytes(maxBytes)}.`);
    }
  }
  // v19 upload flow: ask the server to authorise the upload first
  // (permission + quota + size checks). In production the server returns a
  // presigned URL and the file PUTs straight to private Blob storage with
  // progress, then we ask the server to verify and register it. In local
  // development the server answers mode:"local" and we fall back to the
  // original raw-body upload. Title/description travel in the authorise
  // body (and in the query string for the local fallback).
  function xhrUpload(method, path, file, {headers = {}, onProgress} = {}) {
    return new Promise((resolvePromise, rejectPromise) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, path);
      for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) onProgress(event.loaded / event.total);
      });
      xhr.addEventListener('load', () => {
        let data = {};
        try { data = JSON.parse(xhr.responseText); } catch { /* ignore */ }
        if (xhr.status === 401 && path.startsWith('/api/')) {
          location.href = '/login'; rejectPromise(new Error('انتهت الجلسة.')); return;
        }
        if (xhr.status >= 200 && xhr.status < 300) resolvePromise(data);
        else rejectPromise(new Error(data.message || 'فشل رفع الملف. حاول مجدداً.'));
      });
      xhr.addEventListener('error', () => rejectPromise(new Error('تعذّر الاتصال أثناء الرفع. تحقق من الاتصال وحاول مجدداً.')));
      xhr.send(file);
    });
  }
  async function uploadFile(path, file, {onProgress, title = '', description = ''} = {}) {
    const started = await api('POST', path, {
      name: file.name, size: file.size, title, description,
    });
    if (started.mode === 'blob') {
      await xhrUpload('PUT', started.presignedUrl, file, {
        headers: {'Content-Type': started.contentType || file.type || 'application/octet-stream'},
        onProgress,
      });
      return api('POST', `/api/lms/uploads/${started.uploadId}/complete`, {});
    }
    const params = new URLSearchParams({title, description});
    const separator = path.includes('?') ? '&' : '?';
    return xhrUpload('POST', `${path}${separator}${params}`, file, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
      },
      onProgress,
    });
  }
  function fileActionsHtml(file, {canDelete = false} = {}) {
    return `<div class="row-actions">
      ${file.previewable
        ? `<a class="btn btn-ghost btn-small" href="${file.downloadUrl}?inline=1" target="_blank" rel="noopener noreferrer">👁️ معاينة</a>`
        : ''}
      <a class="btn btn-ghost btn-small" href="${file.downloadUrl}">⬇️ تنزيل</a>
      ${canDelete
        ? `<button type="button" class="btn btn-danger btn-small" data-action="delete-lecture-file" data-id="${file.id}">حذف الملف</button>`
        : ''}
    </div>`;
  }
  function lectureFileHtml(file, {canDelete}) {
    return `<div class="item-card file-card">
      <div class="file-icon" aria-hidden="true">${fileIcon(file.ext)}</div>
      <div class="file-main">
        <h4>${esc(file.title || file.name)}</h4>
        ${file.title ? `<div class="logo-sub"><bdi>${esc(file.name)}</bdi></div>` : ''}
        ${file.description ? `<p>${esc(file.description)}</p>` : ''}
        <div class="course-meta">
          <span class="badge badge-student">${esc(file.ext.toUpperCase())}</span>
          <span>${fmtBytes(file.size)}</span>
          <span>رفعه ${esc(file.uploadedByName)} · ${fmtDate(file.uploadedAt)}</span>
        </div>
        ${fileActionsHtml(file, {canDelete})}
      </div>
    </div>`;
  }
  function attachmentHtml(file) {
    if (!file) return '';
    return `<div class="attachment-box">
      <span aria-hidden="true">${fileIcon(file.ext)}</span>
      <span><strong>الملف المرفق:</strong> <bdi>${esc(file.name)}</bdi>
      <span class="logo-sub">(${fmtBytes(file.size)} · ${fmtDate(file.uploadedAt)})</span></span>
      ${fileActionsHtml(file)}
    </div>`;
  }
  const view = document.getElementById('view');

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch(path, {
        method,
        headers: body === undefined ? {} : {'Content-Type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
      });
    } catch { throw new Error('تعذّر الاتصال بالخادم. تحقق من الاتصال وحاول مجدداً.'); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { location.href = '/login'; throw new Error('انتهت الجلسة.'); }
    if (!res.ok) throw new Error(data.message || 'تعذّر تنفيذ الطلب.');
    return data;
  }
  function toast(message) {
    const box = document.getElementById('toast');
    box.textContent = message; box.hidden = false;
    clearTimeout(box._timer);
    box._timer = setTimeout(() => { box.hidden = true; }, 3500);
  }
  function fail(err) { window.MasarAuth.showAlert('app-alert', err.message || 'حدث خطأ غير متوقع.'); }
  function clearFail() { window.MasarAuth.showAlert('app-alert', ''); }
  function setTitle(title, nav) {
    document.getElementById('page-title').textContent = title;
    document.querySelectorAll('.side-nav a[data-nav]').forEach((a) => {
      if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.getElementById('sidebar').classList.remove('open');
  }

  function deadlineInfo(iso) {
    const diff = new Date(iso).getTime() - Date.now();
    if (diff < 0) return {cls: 'deadline-over', text: `انتهى الموعد (${fmtDate(iso)})`};
    if (diff < 48 * 3600 * 1000) return {cls: 'deadline-soon', text: `يُسلَّم قريباً: ${fmtDate(iso)}`};
    return {cls: 'deadline-ok', text: `آخر موعد: ${fmtDate(iso)}`};
  }
  function statusBadge(course) {
    return course.status === 'archived'
      ? '<span class="badge badge-archived">مؤرشف — قراءة فقط</span>'
      : '<span class="badge badge-active">فعّال</span>';
  }
  function courseCard(course) {
    const teachers = course.teachers.length
      ? course.teachers.map((t) => esc(t.name)).join('، ')
      : 'لم يُسند دكتور بعد';
    return `<article class="course-card">
      <div style="display:flex;justify-content:space-between;gap:.6rem;align-items:start">
        <span class="badge badge-${course.myRole}">${ROLE_LABEL[course.myRole]}</span>
        <span class="course-code">${esc(course.code)}</span>
      </div>
      <h3><a href="#/course/${course.id}">${esc(course.titleAr)}</a></h3>
      ${course.titleEn ? `<div class="logo-sub" dir="ltr" style="text-align:end">${esc(course.titleEn)}</div>` : ''}
      <div class="course-meta">
        <span>📅 ${esc(course.term)}</span><span>⏱️ ${course.creditHours} ساعة معتمدة</span>
        <span>👨‍🏫 ${teachers}</span><span>👥 ${course.studentCount} طالب</span>
      </div>
      ${course.mySection ? `<div class="course-meta"><span>🧩 ${esc(course.mySection.name)}</span>
        ${course.mySection.meetings.map((m) => `<span>🗓️ ${esc(m.dayName)} <span dir="ltr">${esc(m.start)}–${esc(m.end)}</span>${m.room ? ` · 📍 ${esc(m.room)}` : ''}</span>`).join('')}</div>` : ''}
      ${course.mySections && course.mySections.length ? `<div class="course-meta"><span>🧩 شُعبي: ${course.mySections.map((x) => esc(x.name)).join('، ')}</span></div>` : ''}
      ${['admin', 'registrar', 'department_head'].includes(me.role) ? `<div class="course-meta"><span>🧩 ${course.sectionCount} شعبة</span>${course.department ? `<span>🏛️ ${esc(course.department.name)}</span>` : ''}</div>` : ''}
      <div>${statusBadge(course)}</div>
      <div class="row-actions"><a class="btn btn-primary btn-small" href="#/course/${course.id}">فتح المقرر</a></div>
    </article>`;
  }
  function emptyCourses() {
    if (me.role === 'admin') {
      return `<div class="empty"><p><strong>لا توجد مقررات بعد.</strong></p>
        <p>أنشئ أول مقرر، ثم أسند إليه دكتوراً وسجّل الطلاب فيه.</p>
        <a class="btn btn-primary" href="#/new-course">➕ إنشاء مقرر</a></div>`;
    }
    if (me.role === 'assistant') {
      return `<div class="empty"><p><strong>لم تُسند إليك شُعب بعد.</strong></p>
        <p>عندما يسندك الأدمن أو دكتور المقرر إلى شعبة ستظهر هنا، وستصحح تسليمات طلابها وتنشر الإعلانات وترفع المحاضرات.</p></div>`;
    }
    if (me.role === 'department_head') {
      return `<div class="empty"><p><strong>لا مقررات مرتبطة بقسمك بعد.</strong></p>
        <p>اطلب من الأدمن ربط مقررات القسم بقسمك لتظهر هنا مع تقاريرها.</p></div>`;
    }
    if (me.role === 'teacher') {
      return `<div class="empty"><p><strong>لم تُسند إليك مقررات بعد.</strong></p>
        <p>عندما يسند إليك الأدمن مقرراً سيظهر هنا، وستتمكن من نشر الإعلانات والمصادر والواجبات وتصحيح التسليمات.</p></div>`;
    }
    return `<div class="empty"><p><strong>لم تُسجَّل في مقررات بعد.</strong></p>
      <p>تواصل مع إدارة الجامعة لتسجيلك في مقرراتك، وستظهر هنا فور تسجيلك.</p></div>`;
  }

  // ---------- dashboard ----------
  async function renderDashboard() {
    setTitle('لوحتي', 'dashboard');
    const data = await api('GET', '/api/lms/dashboard');
    let html = `<p class="logo-sub">مرحباً ${esc(me.name)} — ${ROLE_LABEL[me.role]}. هذه مقرراتك الحقيقية المرتبطة بحسابك.</p>`;
    if (me.role === 'admin' && data.stats) {
      const s = data.stats;
      html += `<div class="stat-grid">
        ${[[s.courses, 'إجمالي المقررات'], [s.activeCourses, 'مقررات فعّالة'], [s.archivedCourses, 'مؤرشفة'],
           [s.enrollments, 'تسجيلات طلاب فعّالة'], [s.assignments, 'واجبات منشورة'], [s.pendingGrading, 'تسليمات بانتظار التصحيح'],
           [s.sections ?? 0, 'شُعب'], [s.meetings ?? 0, 'مواعيد أسبوعية'], [s.rooms ?? 0, 'قاعات مستخدمة']]
          .map(([n, l]) => `<div class="stat-card"><div class="num">${n}</div><div class="label">${l}</div></div>`).join('')}
      </div>
      <div class="row-actions"><a class="btn btn-primary" href="#/new-course">➕ إنشاء مقرر</a>
      <a class="btn btn-ghost" href="#/timetable">🗓️ الجدول العام</a>
      <a class="btn btn-ghost" href="/admin">🛠️ إدارة الحسابات</a></div>`;
    }
    if (['student', 'teacher', 'assistant'].includes(me.role)) {
      html += `<section class="panel"><h2>🗓️ محاضرات اليوم</h2>
        ${data.pendingExcuses ? `<div class="alert alert-warn">📩 ${data.pendingExcuses} طلب عذر غياب قيد المراجعة في مقرراتك. افتح حضور المقرر للبت فيه.</div>` : ''}
        ${data.openCheckins && data.openCheckins.length
          ? `<div class="alert alert-info">🔢 التسجيل الذاتي مفتوح الآن في: ${data.openCheckins.map((s) => `<a href="#/course/${s.courseId}/attendance">${esc(s.courseCode)}</a>`).join('، ')}</div>` : ''}
        <p class="logo-sub">بتوقيت ${esc(data.timezone || 'Asia/Hebron')}.</p>`;
      html += data.todayLectures && data.todayLectures.length
        ? `<div class="item-list">${data.todayLectures.map(lectureEntryHtml).join('')}</div>`
        : '<div class="empty">لا محاضرات اليوم. يومك حر!</div>';
      if (data.nextLecture) {
        const n = data.nextLecture;
        html += `<p><strong>${n.ongoing ? 'المحاضرة الجارية الآن' : 'المحاضرة التالية'}:</strong>
          ${esc(n.courseCode)} — ${esc(n.courseTitle)} (${esc(n.sectionName)}) ·
          ${esc(n.dayName)} <span dir="ltr">${esc(n.start)}–${esc(n.end)}</span>
          ${n.room ? `· 📍 ${esc(n.room)}` : ''}${n.onlineUrl ? ' · 🌐 عبر الإنترنت' : ''}</p>`;
      }
      html += '<div class="row-actions"><a class="btn btn-primary btn-small" href="#/timetable">🗓️ جدولي الأسبوعي كاملاً</a></div></section>';
    }
    if (me.role === 'student') {
      html += `<section class="panel"><h2>⏰ واجبات قادمة</h2>`;
      html += data.upcoming && data.upcoming.length
        ? `<div class="item-list">${data.upcoming.map((a) => {
            const d = deadlineInfo(a.dueAt);
            return `<div class="item-card"><strong>${esc(a.title)}</strong>
              <span class="badge badge-student">${esc(a.courseCode)}</span>
              <div class="deadline ${d.cls}">${d.text}</div>
              <div class="logo-sub">${a.submitted ? (a.score !== null ? `سلّمت وحصلت على ${a.score} من ${a.maxScore}` : 'سلّمت — بانتظار التصحيح') : 'لم تسلّم بعد'}${a.late ? ' · <span class="badge badge-late">متأخر</span>' : ''}</div>
              <a href="#/course/${a.courseId}">فتح المقرر</a></div>`;
          }).join('')}</div>`
        : '<div class="empty">لا واجبات قادمة حالياً. أحسنت!</div>';
      html += '</section>';
      html += `<section class="panel"><h2>🧪 اختبارات قادمة ومفتوحة</h2>`;
      html += data.upcomingQuizzes && data.upcomingQuizzes.length
        ? `<div class="item-list">${data.upcomingQuizzes.map((q) => `<div class="item-card">
            <strong>${esc(q.title)}</strong> <span class="badge badge-student">${esc(q.courseCode)}</span>
            <div class="logo-sub">${quizStateLabel(q)} · المدة ${q.durationMinutes} دقيقة ·
            المحاولات المستعملة ${q.attemptsUsed}${q.attemptsAllowed ? ` من ${q.attemptsAllowed}` : ' (غير محدودة)'}</div>
            <a href="#/quiz/${q.id}">${q.inProgressAttemptId ? 'متابعة المحاولة الجارية' : 'فتح الاختبار'}</a></div>`).join('')}</div>`
        : '<div class="empty">لا اختبارات قادمة أو مفتوحة حالياً.</div>';
      html += '</section>';
      if (data.gradesSummary && data.gradesSummary.length) {
        html += `<section class="panel"><h2>📊 ملخص علاماتي</h2><div class="item-list">${
          data.gradesSummary.map((g) => `<div class="item-card"><strong>${esc(g.titleAr)}</strong>
            <span class="badge badge-student">${esc(g.code)}</span>
            <div>${g.percentage === null ? 'لا علامات مسجلة بعد' : `نسبتي حتى الآن: <strong>${g.percentage}%</strong> (من البنود المصححة)`}</div></div>`).join('')
        }</div></section>`;
      }
    }
    if (['teacher', 'assistant'].includes(me.role) && data.pendingSubmissions) {
      html += `<section class="panel"><h2>📝 تسليمات بانتظار التصحيح (${data.pendingSubmissions.count})</h2>`;
      html += data.pendingSubmissions.recent.length
        ? `<div class="item-list">${data.pendingSubmissions.recent.map((s) => `<div class="item-card">
            <strong>${esc(s.assignmentTitle)}</strong> <span class="badge badge-teacher">${esc(s.courseCode)}</span>
            <div class="logo-sub">${esc(s.studentName)} · سلّم ${fmtDate(s.submittedAt)}${s.late ? ' · <span class="badge badge-late">متأخر</span>' : ''}</div>
            <a href="#/course/${s.courseId}">فتح المقرر للتصحيح</a></div>`).join('')}</div>`
        : '<div class="empty">لا تسليمات بانتظار التصحيح. عمل رائع!</div>';
      html += '</section>';
    }
    if (['teacher', 'assistant'].includes(me.role) && data.pendingEssayGrading) {
      html += `<section class="panel"><h2>✍️ أسئلة مقال بانتظار التصحيح (${data.pendingEssayGrading.count})</h2>`;
      html += data.pendingEssayGrading.recent.length
        ? `<div class="item-list">${data.pendingEssayGrading.recent.map((a) => `<div class="item-card">
            <strong>${esc(a.quizTitle)}</strong> <span class="badge badge-teacher">${esc(a.courseCode)}</span>
            <div class="logo-sub">${esc(a.studentName)} · سلّم ${fmtDate(a.submittedAt)}</div>
            <a href="#/quiz/${a.quizId}/results">فتح النتائج للتصحيح</a></div>`).join('')}</div>`
        : '<div class="empty">لا أسئلة مقال بانتظار التصحيح.</div>';
      html += '</section>';
    }
    html += `<section><h2>${['admin', 'registrar'].includes(me.role) ? 'كل المقررات' : me.role === 'department_head' ? 'مقررات قسمي' : 'مقرراتي'}</h2>`;
    html += data.courses.length
      ? `<div class="course-grid">${data.courses.map(courseCard).join('')}</div>`
      : emptyCourses();
    html += '</section>';
    html += `<section class="panel"><h2>📣 أحدث الإعلانات</h2>`;
    html += data.recentAnnouncements.length
      ? `<div class="item-list">${data.recentAnnouncements.map((a) => `<div class="item-card">
          <strong>${esc(a.title)}</strong> <span class="badge badge-student">${esc(a.courseCode)}</span>
          <p>${esc(a.body)}</p><div class="logo-sub">${esc(a.authorName)} · ${fmtDate(a.createdAt)}</div></div>`).join('')}</div>`
      : '<div class="empty">لا إعلانات بعد.</div>';
    html += '</section>';
    view.innerHTML = html;
  }

  // ---------- courses list ----------
  async function renderCourses() {
    setTitle(['admin', 'registrar'].includes(me.role) ? 'كل المقررات' : me.role === 'department_head' ? 'مقررات قسمي' : 'مقرراتي', 'courses');
    view.innerHTML = `<form id="course-filters" class="toolbar">
        <div class="field"><label for="f-q">بحث بالرمز أو الاسم</label>
          <input id="f-q" type="search" placeholder="مثال: CS 201 أو هياكل البيانات"></div>
        <div class="field" style="flex:0 1 12rem"><label for="f-term">الفصل</label>
          <select id="f-term"><option value="">كل الفصول</option></select></div>
        <div class="field" style="flex:0 1 12rem"><label for="f-status">الحالة</label>
          <select id="f-status"><option value="">الكل</option><option value="active">فعّال</option>
          <option value="archived">مؤرشف</option></select></div>
        ${['admin', 'registrar', 'department_head'].includes(me.role)
          ? `<div class="field" style="flex:0 1 14rem"><label for="f-department">القسم</label>
             <select id="f-department"><option value="">كل الأقسام</option></select></div>` : ''}
        ${me.role === 'admin' ? '<a class="btn btn-primary" href="#/new-course">➕ مقرر جديد</a>' : ''}
      </form><div id="course-results"><div class="empty">جارٍ التحميل…</div></div>`;
    const load = async () => {
      const params = new URLSearchParams({
        q: document.getElementById('f-q').value.trim(),
        term: document.getElementById('f-term').value,
        status: document.getElementById('f-status').value,
        departmentId: document.getElementById('f-department')?.value || '',
      });
      const data = await api('GET', `/api/lms/courses?${params}`);
      const termSelect = document.getElementById('f-term');
      const current = termSelect.value;
      termSelect.innerHTML = '<option value="">كل الفصول</option>'
        + data.terms.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
      termSelect.value = current;
      const deptSelect = document.getElementById('f-department');
      if (deptSelect && data.departments) {
        const deptCurrent = deptSelect.value;
        deptSelect.innerHTML = '<option value="">كل الأقسام</option>'
          + data.departments.map((d) => `<option value="${d.id}">${esc(d.name)} (${esc(d.code)})</option>`).join('');
        deptSelect.value = deptCurrent;
      }
      document.getElementById('course-results').innerHTML = data.courses.length
        ? `<div class="course-grid">${data.courses.map(courseCard).join('')}</div>`
        : emptyCourses();
    };
    let timer;
    document.getElementById('f-q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => load().catch(fail), 250); });
    document.getElementById('f-term').addEventListener('change', () => load().catch(fail));
    document.getElementById('f-status').addEventListener('change', () => load().catch(fail));
    document.getElementById('f-department')?.addEventListener('change', () => load().catch(fail));
    await load();
  }

  // ---------- create course (admin) ----------
  function courseFormFields(prefix, course = {}) {
    return `<div class="form-grid">
      <div class="field"><label for="${prefix}-code">رمز المقرر *</label>
        <input id="${prefix}-code" required maxlength="20" dir="ltr" placeholder="CS 201" value="${esc(course.code || '')}">
        <span class="hint">يجب ألا يتكرر الرمز في الفصل نفسه.</span></div>
      <div class="field"><label for="${prefix}-term">الفصل الدراسي *</label>
        <input id="${prefix}-term" required maxlength="40" placeholder="2026/2027 - الفصل الأول" value="${esc(course.term || '')}"></div>
      <div class="field"><label for="${prefix}-titleAr">اسم المقرر بالعربية *</label>
        <input id="${prefix}-titleAr" required maxlength="120" value="${esc(course.titleAr || '')}"></div>
      <div class="field"><label for="${prefix}-titleEn">الاسم بالإنجليزية (اختياري)</label>
        <input id="${prefix}-titleEn" maxlength="120" dir="ltr" value="${esc(course.titleEn || '')}"></div>
      <div class="field"><label for="${prefix}-creditHours">الساعات المعتمدة</label>
        <input id="${prefix}-creditHours" type="number" min="0" max="30" step="0.5" value="${course.creditHours ?? 3}"></div>
      <div class="field"><label for="${prefix}-department">القسم</label>
        <select id="${prefix}-department">
          <option value="">دون قسم</option>
          ${departments.map((d) => `<option value="${d.id}" ${course.departmentId === d.id ? 'selected' : ''}>${esc(d.name)} (${esc(d.code)})</option>`).join('')}
        </select>
        <span class="hint">ربط المقرر بقسم يجعله ظاهراً في نطاق رئيس ذلك القسم.</span></div>
    </div>
    <div class="field"><label for="${prefix}-description">وصف المقرر</label>
      <textarea id="${prefix}-description" maxlength="2000">${esc(course.description || '')}</textarea></div>`;
  }
  function readCourseForm(prefix) {
    return {
      code: document.getElementById(`${prefix}-code`).value,
      term: document.getElementById(`${prefix}-term`).value,
      titleAr: document.getElementById(`${prefix}-titleAr`).value,
      titleEn: document.getElementById(`${prefix}-titleEn`).value,
      creditHours: Number(document.getElementById(`${prefix}-creditHours`).value),
      departmentId: document.getElementById(`${prefix}-department`)?.value || null,
      description: document.getElementById(`${prefix}-description`).value,
    };
  }
  function renderNewCourse() {
    setTitle('إنشاء مقرر', 'new-course');
    if (me.role !== 'admin') {
      view.innerHTML = '<div class="empty">إنشاء المقررات من صلاحية الأدمن فقط.</div>';
      return;
    }
    view.innerHTML = `<section class="panel"><h2>➕ مقرر جديد</h2>
      <p class="logo-sub">يُنشأ المقرر مع شعبة أولى؛ بعد الإنشاء ستسند إليها دكتوراً وتسجّل الطلاب وتضيف مواعيد المحاضرات وشُعباً أخرى من صفحة المقرر.</p>
      <form id="create-course-form">${courseFormFields('nc')}
      <fieldset class="builder-question"><legend>🧩 الشعبة الأولى</legend>
        <div class="form-grid">
          <div class="field"><label for="nc-section-name">اسم الشعبة</label>
          <input id="nc-section-name" maxlength="60" value="شعبة 1"></div>
          <div class="field"><label for="nc-section-capacity">السعة (فارغ = غير محدودة)</label>
          <input id="nc-section-capacity" type="number" min="1" max="10000" step="1"></div>
          <div class="field"><label for="nc-section-room">القاعة الافتراضية</label>
          <input id="nc-section-room" maxlength="80" placeholder="مثال: قاعة 3 — مبنى العلوم"></div>
        </div></fieldset>
      <button type="submit" class="btn btn-primary">إنشاء المقرر</button></form></section>`;
  }

  // ---------- course detail ----------
  function gradebookHtml(detail, {editable}) {
    const book = detail.gradebook;
    if (!book.items.length) {
      return '<div class="empty">لا بنود علامات بعد. تظهر هنا الواجبات المنشورة وبنود العلامات اليدوية (مثل الامتحانات والمشاركة).</div>';
    }
    if (!book.rows.length) return '<div class="empty">لا طلاب مسجلين بعد.</div>';
    const manualIds = new Set(detail.gradeItems.map((g) => g.id));
    const head = book.items.map((i) => `<th class="num">${esc(i.title)}<br><span class="logo-sub">من ${i.maxScore}</span></th>`).join('');
    const rows = book.rows.map((row) => {
      const cells = book.items.map((item) => {
        const score = row.scores[item.key];
        if (editable && item.type === 'item' && manualIds.has(item.id)) {
          return `<td class="num"><input class="score-input" type="number" min="0" max="${item.maxScore}" step="0.5"
            value="${score === null ? '' : score}" placeholder="—" aria-label="علامة ${esc(row.student.name)} في ${esc(item.title)}"
            data-grade-item="${item.id}" data-student="${row.student.id}"></td>`;
        }
        return `<td class="num">${score === null ? '—' : score}</td>`;
      }).join('');
      return `<tr><td><strong>${esc(row.student.name)}</strong>
        ${row.student.username ? `<br><bdi dir="ltr" class="logo-sub">${esc(row.student.username)}</bdi>` : ''}
        ${row.status === 'dropped' ? ' <span class="badge badge-dropped">مسحوب</span>' : ''}</td>
        ${cells}<td class="num"><strong>${row.earned}</strong> / ${row.totalMax}</td>
        <td class="num">${row.percentage === null ? '—' : `${row.percentage}%`}</td></tr>`;
    }).join('');
    return `<div class="gradebook-wrap" tabindex="0" aria-label="دفتر العلامات"><table>
      <thead><tr><th>${book.mineOnly ? 'علاماتي' : 'الطالب'}</th>${head}
      <th class="num">المجموع</th><th class="num">النسبة*</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p class="logo-sub">* النسبة محسوبة من البنود المصححة فقط، فلا يُحتسب العمل غير المصحح صفراً.</p>`;
  }

  function assignmentHtml(detail, a) {
    const d = deadlineInfo(a.dueAt);
    const archived = detail.course.status === 'archived';
    let html = `<div class="item-card" id="assignment-${a.id}">
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap">
        <h4>${esc(a.title)}</h4>
        <span>${a.status === 'draft' ? '<span class="badge badge-draft">مسودة — غير ظاهرة للطلاب</span>' : '<span class="badge badge-published">منشور</span>'}</span>
      </div>
      ${a.instructions ? `<p>${esc(a.instructions)}</p>` : ''}
      <div class="course-meta"><span class="deadline ${d.cls}">${d.text}</span>
      <span>العلامة القصوى: ${a.maxScore}</span>
      ${me.role !== 'student' ? `<span>التسليمات: ${a.submissionCount} · مصححة: ${a.gradedCount} · بانتظار التصحيح: ${a.pendingCount}</span>` : ''}</div>`;
    if (me.role === 'student') {
      const mine = a.mySubmission;
      if (mine) {
        html += `<div class="alert ${mine.score !== null ? 'alert-ok' : 'alert-info'}">
          ${mine.score !== null
            ? `علامتك: <strong>${mine.score} من ${a.maxScore}</strong>${mine.feedback ? `<br>ملاحظة الدكتور: ${esc(mine.feedback)}` : ''}`
            : 'تم استلام تسليمك وهو بانتظار التصحيح.'}
          <br><span class="logo-sub">آخر تسليم: ${fmtDate(mine.updatedAt)}${mine.late ? ' · سُلّم بعد الموعد (متأخر)' : ''}</span></div>
          ${mine.text ? `<div class="submission-text">${esc(mine.text)}</div>` : ''}
          ${attachmentHtml(mine.file)}`;
      }
      if (!archived && (!mine || mine.score === null)) {
        html += `<form class="submit-form" data-assignment="${a.id}">
          <div class="field"><label for="submit-${a.id}">${mine ? 'تعديل تسليمك (متاح حتى التصحيح)' : 'إجابتك'}</label>
          <textarea id="submit-${a.id}" maxlength="20000" placeholder="اكتب إجابتك هنا… (أو أرفق ملفاً، أو الاثنين)">${mine ? esc(mine.text) : ''}</textarea>
          <span class="hint">التسليم بعد الموعد مقبول لكنه يُعلَّم «متأخراً». يكفي نص أو ملف مرفق واحد على الأقل.</span></div>
          <div class="field"><label for="submit-file-${a.id}">${mine && mine.file ? 'استبدال الملف المرفق' : 'إرفاق ملف (اختياري)'}</label>
          <input id="submit-file-${a.id}" type="file" accept="${ACCEPT_ATTR}">
          <span class="hint">الحد الأقصى لحجم ملف التسليم يظهر في قسم المحاضرات والملفات.</span></div>
          <div class="progress-wrap" hidden><progress class="upload-progress" max="1" value="0"></progress>
          <span class="progress-label logo-sub"></span></div>
          <div class="row-actions">
          <button type="submit" class="btn btn-primary">${mine ? 'حفظ التعديل' : 'تسليم الواجب'}</button>
          ${mine && mine.file
            ? `<button type="button" class="btn btn-danger" data-action="remove-submission-file" data-id="${a.id}">حذف الملف المرفق</button>`
            : ''}
          </div></form>`;
      }
    } else {
      html += `<div class="row-actions" style="margin-top:.6rem">
        <button type="button" class="btn btn-ghost btn-small" data-action="view-submissions" data-id="${a.id}">عرض التسليمات (${a.submissionCount})</button>
        ${me.role === 'teacher' && !archived
          ? (a.status === 'draft'
            ? `<button type="button" class="btn btn-primary btn-small" data-action="publish-assignment" data-id="${a.id}">نشر الواجب</button>`
            : `<button type="button" class="btn btn-ghost btn-small" data-action="unpublish-assignment" data-id="${a.id}">إعادة إلى مسودة</button>`)
          : ''}
      </div><div id="subs-${a.id}"></div>`;
    }
    return html + '</div>';
  }

  function sectionHtml(detail, section, {isAdmin, archived}) {
    const c = detail.course;
    const cap = section.capacity === null
      ? `${section.enrolledCount} طالب · سعة غير محدودة`
      : `${section.enrolledCount}/${section.capacity} طالب · متبقٍ ${section.seatsLeft} مقعد`;
    let html = `<div class="item-card section-card">
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap">
        <h4>🧩 ${esc(section.name)}${section.isMySection ? ' <span class="badge badge-published">شعبتي</span>' : ''}
        ${section.isMine ? ' <span class="badge badge-teacher">أدرّسها</span>' : ''}</h4>
        ${section.status === 'archived'
          ? '<span class="badge badge-archived">مؤرشفة — قراءة فقط</span>'
          : '<span class="badge badge-active">فعّالة</span>'}
      </div>
      <div class="course-meta"><span>👥 ${cap}</span>
      ${section.room ? `<span>📍 القاعة الافتراضية: ${esc(section.room)}</span>` : ''}
      <span>👨‍🏫 ${section.teachers.length ? section.teachers.map((t) => esc(t.name)).join('، ') : 'لم يُسند دكتور بعد'}</span>
      ${section.assistants && section.assistants.length
        ? `<span>🧑‍🏫 مساعدون: ${section.assistants.map((t) => esc(t.name)).join('، ')}</span>` : ''}</div>
      ${section.capacity ? `<div class="fill-bar" role="img" aria-label="نسبة امتلاء الشعبة ${section.fillRate}%">
        <span style="width:${Math.min(100, section.fillRate)}%"></span></div>` : ''}
      ${section.notes ? `<p>${esc(section.notes)}</p>` : ''}
      ${section.meetings.length
        ? `<div class="item-list">${section.meetings.map((m) => `<div class="item-card meeting-row">
            <div class="course-meta">${meetingLine(m)}</div>
            ${isAdmin && !archived && section.status === 'active'
              ? `<button type="button" class="btn btn-danger btn-small" data-action="delete-meeting"
                  data-id="${m.id}" data-section="${section.id}">حذف الموعد</button>` : ''}
          </div>`).join('')}</div>`
        : '<div class="empty">لا مواعيد محاضرات مجدولة لهذه الشعبة بعد.</div>'}`;
    if (isAdmin && !archived && section.status === 'active') {
      html += `<details class="section-admin"><summary>🛠️ إدارة ${esc(section.name)}</summary>
        <form class="edit-section-form" data-section="${section.id}">
          <div class="form-grid">
            <div class="field"><label>اسم الشعبة</label>
            <input name="name" required maxlength="60" value="${esc(section.name)}"></div>
            <div class="field"><label>السعة (فارغ = غير محدودة)</label>
            <input name="capacity" type="number" min="1" max="10000" step="1"
              value="${section.capacity === null ? '' : section.capacity}"></div>
            <div class="field"><label>القاعة الافتراضية</label>
            <input name="room" maxlength="80" value="${esc(section.room || '')}"></div>
            <div class="field"><label>ملاحظات</label>
            <input name="notes" maxlength="1000" value="${esc(section.notes || '')}"></div>
          </div>
          <div class="row-actions"><button type="submit" class="btn btn-primary btn-small">حفظ الشعبة</button>
          <button type="button" class="btn btn-danger btn-small" data-action="archive-section"
            data-id="${section.id}">أرشفة الشعبة</button></div>
        </form>
        <form class="assign-section-teacher-form" data-section="${section.id}">
          <div class="form-grid">
            <div class="field"><label>إسناد دكتور لهذه الشعبة (اسم المستخدم)</label>
            <input name="username" required dir="ltr" placeholder="teacher.username"></div>
            <label class="check-row"><input type="checkbox" name="overrideConflicts">
            تجاوز تعارض الجدول إن وجد (يُسجَّل في سجل النشاط)</label>
          </div>
          <button type="submit" class="btn btn-ghost btn-small">إسناد الدكتور للشعبة</button>
          ${section.teachers.map((t) => `<button type="button" class="btn btn-danger btn-small"
            data-action="remove-section-teacher" data-id="${t.id}" data-section="${section.id}">
            إلغاء إسناد ${esc(t.name)}</button>`).join('')}
        </form>
        <form class="assign-section-assistant-form" data-section="${section.id}">
          <div class="form-grid">
            <div class="field"><label>إسناد مساعد مدرّس لهذه الشعبة (اسم المستخدم)</label>
            <input name="username" required dir="ltr" placeholder="ta.username"></div>
          </div>
          <button type="submit" class="btn btn-ghost btn-small">إسناد المساعد للشعبة</button>
          ${(section.assistants || []).map((t) => `<button type="button" class="btn btn-danger btn-small"
            data-action="remove-section-assistant" data-id="${t.id}" data-section="${section.id}">
            إلغاء إسناد ${esc(t.name)}</button>`).join('')}
        </form>
        <form class="add-meeting-form" data-section="${section.id}">
          <div class="form-grid">
            <div class="field"><label>اليوم</label><select name="day">
              ${DAY_NAMES.map((d, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${d}</option>`).join('')}
            </select></div>
            <div class="field"><label>من</label><input name="start" required type="time" value="10:00"></div>
            <div class="field"><label>إلى</label><input name="end" required type="time" value="11:00"></div>
            <div class="field"><label>النوع</label><select name="type">
              ${Object.entries(MEETING_TYPES).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}
            </select></div>
            <div class="field"><label>القاعة (فارغ = الافتراضية)</label>
            <input name="room" maxlength="80"></div>
            <div class="field"><label>أو رابط لقاء عبر الإنترنت</label>
            <input name="onlineUrl" type="url" dir="ltr" placeholder="https://…"></div>
            <label class="check-row"><input type="checkbox" name="overrideConflicts">
            تجاوز تعارض دكتور/قاعة إن وجد (يُسجَّل)</label>
          </div>
          <button type="submit" class="btn btn-primary btn-small">➕ إضافة موعد أسبوعي</button>
        </form>
      </details>`;
    }
    if (isAdmin && !archived && section.status === 'archived') {
      html += `<div class="row-actions"><button type="button" class="btn btn-ghost btn-small"
        data-action="unarchive-section" data-id="${section.id}">إلغاء أرشفة الشعبة</button></div>`;
    }
    if (!isAdmin && me.role === 'teacher' && !archived && section.status === 'active') {
      html += `<details class="section-admin"><summary>🧑‍🏫 مساعدو ${esc(section.name)}</summary>
        <form class="assign-section-assistant-form" data-section="${section.id}">
          <div class="form-grid">
            <div class="field"><label>إسناد مساعد مدرّس (اسم المستخدم)</label>
            <input name="username" required dir="ltr" placeholder="ta.username"></div>
          </div>
          <button type="submit" class="btn btn-ghost btn-small">إسناد المساعد للشعبة</button>
          ${(section.assistants || []).map((t) => `<button type="button" class="btn btn-danger btn-small"
            data-action="remove-section-assistant" data-id="${t.id}" data-section="${section.id}">
            إلغاء إسناد ${esc(t.name)}</button>`).join('')}
        </form></details>`;
    }
    return html + '</div>';
  }

  async function renderCourse(courseId) {
    currentCourseId = courseId;
    const detail = await api('GET', `/api/lms/courses/${courseId}`);
    currentFileLimits = detail.fileLimits || {};
    const c = detail.course;
    const archived = c.status === 'archived';
    const isTeacher = me.role === 'teacher';
    const isAdmin = me.role === 'admin';
    const isAssistant = me.role === 'assistant';
    const isRegistrar = me.role === 'registrar';
    const canEnroll = can('enrollments.manage');
    setTitle(c.titleAr, 'courses');
    const teachers = c.teachers.length ? c.teachers.map((t) => esc(t.name)).join('، ') : 'لم يُسند دكتور بعد';
    let html = `<div class="course-head">
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap">
        <span class="course-code" style="text-align:start">${esc(c.code)}</span>${statusBadge(c)}</div>
      <h2>${esc(c.titleAr)}</h2>
      ${c.titleEn ? `<div class="logo-sub" dir="ltr" style="text-align:end">${esc(c.titleEn)}</div>` : ''}
      ${c.description ? `<p>${esc(c.description)}</p>` : ''}
      <div class="course-meta"><span>📅 ${esc(c.term)}</span><span>⏱️ ${c.creditHours} ساعة معتمدة</span>
      <span>👨‍🏫 ${teachers}</span><span>👥 ${c.studentCount} طالب مسجل</span>
      ${me.role === 'student' ? `<span>زملاؤك في المقرر: ${detail.classmateCount}</span>` : ''}</div>
    </div>
    <nav class="section-nav" aria-label="أقسام المقرر">
      ${[['sections', '🧩 الشُعب والمواعيد'], ['attendance', '✅ الحضور والغياب'], ['messaging', '💬 المراسلة'], ['announcements', '📣 الإعلانات'], ['lectures', '🎬 المحاضرات والملفات'], ['resources', '📎 روابط خارجية'], ['assignments', '📝 الواجبات'], ['quizzes', '🧪 الاختبارات الإلكترونية'],
         ['grades', me.role === 'student' ? '📊 علاماتي' : '📊 دفتر العلامات'],
         ...(detail.members ? [['members', '👥 الأعضاء']] : []),
         ...((isAdmin || isRegistrar) ? [['manage', isAdmin ? '🛠️ إدارة المقرر' : '🛠️ التسجيل']] : [])]
        .map(([id, label]) => `<a href="#/course/${c.id}" data-scroll="${id}">${label}</a>`).join('')}
    </nav>`;
    if (isTeacher || isAdmin || isRegistrar || me.role === 'department_head') {
      html += `<div class="row-actions no-print">
        <a class="btn btn-primary btn-small" href="#/course/${c.id}/analytics">📊 تحليلات المقرر</a>
      </div>`;
    }
    if (isAssistant) {
      html += '<div class="alert alert-info">أنت مساعد مدرّس في هذا المقرر: تصحح تسليمات طلاب شُعبك المسندة ومقالاتهم، وتنشر الإعلانات وترفع المحاضرات. إنشاء الواجبات والاختبارات وبنك الأسئلة من صلاحية الدكتور.</div>';
    }
    if (me.role === 'department_head') {
      html += '<div class="alert alert-info">اطّلاع إشرافي لرئيس القسم: مقررات قسمك وتقاريرها للقراءة فقط، دون تعديل محتوى أو علامات.</div>';
    }
    if (archived) html += '<div class="alert alert-warn">هذا المقرر مؤرشف وهو للقراءة فقط: لا تسليمات أو إعلانات جديدة.</div>';

    // Sections & meetings (phase 5). Content stays course-level.
    html += `<section class="panel" id="sec-sections"><h2>🧩 الشُعب ومواعيد المحاضرات</h2>
      <p class="logo-sub">المواعيد بتوقيت ${esc(detail.timezone || 'Asia/Hebron')}، وتتكرر أسبوعياً.
      الإعلانات والملفات والواجبات والاختبارات على مستوى المقرر كاملاً.</p>`;
    if (isAdmin && !archived) {
      html += `<form id="create-section-form"><div class="form-grid">
        <div class="field"><label for="cs-name">اسم الشعبة الجديدة</label>
        <input id="cs-name" required maxlength="60" placeholder="مثال: شعبة 2"></div>
        <div class="field"><label for="cs-capacity">السعة (فارغ = غير محدودة)</label>
        <input id="cs-capacity" type="number" min="1" max="10000" step="1"></div>
        <div class="field"><label for="cs-room">القاعة الافتراضية</label>
        <input id="cs-room" maxlength="80"></div>
        <div class="field"><label for="cs-teacher">دكتور الشعبة (اسم مستخدم، اختياري)</label>
        <input id="cs-teacher" dir="ltr" placeholder="teacher.username"></div>
        </div>
        <button type="submit" class="btn btn-primary">➕ إنشاء شعبة</button>
        <span class="hint">أضف مواعيدها الأسبوعية من «إدارة الشعبة» بعد إنشائها.</span></form>`;
    }
    html += detail.sections && detail.sections.length
      ? `<div class="item-list">${detail.sections.map((sec) =>
          sectionHtml(detail, sec, {isAdmin, archived})).join('')}</div>`
      : '<div class="empty">لا شُعب في هذا المقرر بعد.</div>';
    html += '</section>';

    // Attendance (phase 11): summary + entry to the full attendance page.
    const att = detail.attendance || {};
    html += `<section class="panel" id="sec-attendance"><h2>✅ الحضور والغياب</h2>`;
    if (me.role === 'student' && att.mySummary) {
      const s = att.mySummary;
      html += `<p>نسبة حضوري: <strong>${s.attendancePercent === null ? '—' : `${s.attendancePercent}٪`}</strong>
        · نسبة الغياب: <strong>${s.absencePercent === null ? '—' : `${s.absencePercent}٪`}</strong>
        (الحد ${s.threshold}٪) · جلسات منعقدة: ${s.sessionsHeld}
        ${s.state === 'over' ? '<span class="badge badge-dropped">⚠️ تجاوزت حد الغياب — حرمان تنبيهي</span>'
          : s.state === 'approaching' ? '<span class="badge badge-temp">قريب من حد الغياب</span>' : ''}</p>
        ${att.openCheckin ? '<div class="alert alert-info">🔢 التسجيل الذاتي بالرمز مفتوح الآن لجلسة اليوم.</div>' : ''}`;
    } else {
      html += `<p class="logo-sub">جلسات منعقدة: ${att.sessionsHeld ?? 0} · ملغاة: ${att.sessionsCancelled ?? 0}
        · حد الغياب الفعّال: ${att.policy?.effectiveThreshold ?? 25}٪
        ${att.pendingExcuses ? `· <strong>${att.pendingExcuses} طلب عذر قيد المراجعة</strong>` : ''}</p>`;
    }
    html += `<div class="row-actions"><a class="btn btn-primary btn-small"
      href="#/course/${c.id}/attendance">${me.role === 'student' ? 'حضوري وسجل جلساتي' : 'فتح الحضور والغياب'}</a></div></section>`;

    // Messaging (phase 6): student messages course teachers; teacher
    // broadcasts to course/section students into private threads.
    html += `<section class="panel" id="sec-messaging"><h2>💬 المراسلة</h2>`;
    if (me.role === 'student') {
      html += c.teachers.length ? `<p class="logo-sub">راسل دكتور المقرر مباشرة. رسائلك خاصة بينك وبينه.</p>
        <div class="row-actions">${c.teachers.map((t) => `
          <button type="button" class="btn btn-primary btn-small"
            data-action="message-teacher" data-id="${t.id}">💬 مراسلة ${esc(t.name)}</button>`).join('')}
          <a class="btn btn-ghost btn-small" href="#/messages">كل رسائلي</a></div>`
        : '<div class="empty">لم يُسند دكتور إلى هذا المقرر بعد. يمكنك مراسلة الإدارة من صفحة الرسائل.</div>';
    } else if ((isTeacher || isAssistant) && !archived) {
      html += `<form id="course-broadcast-form">
        <p class="logo-sub">أرسل رسالة إلى طلاب المقرر أو شعبة بعينها. تصل كل طالب في
        محادثته الخاصة معك، وردوده خاصة بك ولا يرى الطلاب بعضهم بعضاً.</p>
        <div class="field" style="max-width:22rem">
          <label for="cb-section">المستلمون</label>
          <select id="cb-section">
            <option value="" data-count="${c.studentCount}">كل طلاب المقرر (${c.studentCount})</option>
            ${detail.sections.filter((sec) => sec.status === 'active')
              .map((sec) => `<option value="${sec.id}" data-count="${sec.enrolledCount}">${esc(sec.name)} (${sec.enrolledCount} طالب)</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="cb-body">نص الرسالة</label>
          <textarea id="cb-body" required maxlength="2000" placeholder="مثال: تذكير بموعد المحاضرة التعويضية…"></textarea>
        </div>
        <div class="row-actions">
          <button type="submit" class="btn btn-primary">إرسال إلى الطلاب</button>
          <a class="btn btn-ghost" href="#/messages">كل رسائلي</a>
        </div>
      </form>`;
    } else {
      html += `<p class="logo-sub">المراسلة بين الدكتور وطلاب المقرر خاصة بهم.
        <a href="#/messages">افتح رسائلك</a> أو <a href="/admin#broadcast">أرسل إعلان إدارة</a>.</p>`;
    }
    html += '</section>';

    // Announcements
    html += `<section class="panel" id="sec-announcements"><h2>📣 الإعلانات</h2>`;
    if ((isTeacher || isAssistant) && !archived) {
      html += `<form id="announcement-form"><div class="field"><label for="an-title">عنوان الإعلان</label>
        <input id="an-title" required maxlength="160"></div>
        <div class="field"><label for="an-body">نص الإعلان</label>
        <textarea id="an-body" required maxlength="5000"></textarea></div>
        <button type="submit" class="btn btn-primary">نشر الإعلان</button></form>`;
    }
    html += detail.announcements.length
      ? `<div class="item-list">${detail.announcements.map((a) => `<div class="item-card">
          <h4>${esc(a.title)}</h4><p>${esc(a.body)}</p>
          <div class="logo-sub">${esc(a.authorName)} · ${fmtDate(a.createdAt)}</div></div>`).join('')}</div>`
      : '<div class="empty">لا إعلانات في هذا المقرر بعد.</div>';
    html += '</section>';


    // Lectures & files (phase 3)
    const limits = detail.fileLimits || {};
    html += `<section class="panel" id="sec-lectures"><h2>🎬 المحاضرات والملفات</h2>
      <p class="logo-sub">حد ملف المحاضرة ${fmtBytes(limits.lectureMaxBytes || 0)}،
      وحد ملف تسليم الواجب ${fmtBytes(limits.submissionMaxBytes || 0)}،
      وحصة تخزين المقرر ${fmtBytes(limits.courseQuotaBytes || 0)}
      (المستعمل: ${fmtBytes(limits.courseStorageBytes || 0)}).
      الأنواع المسموحة: PDF وWord وPowerPoint وExcel ونصوص وصور وصوت وفيديو وZIP.</p>`;
    if ((isTeacher || isAssistant) && !archived) {
      html += `<form id="lecture-upload-form">
        <div class="form-grid">
          <div class="field"><label for="lf-title">عنوان المحاضرة/الملف (اختياري)</label>
          <input id="lf-title" maxlength="160" placeholder="مثال: المحاضرة الثالثة — الأشجار الثنائية"></div>
          <div class="field"><label for="lf-description">وصف قصير (اختياري)</label>
          <input id="lf-description" maxlength="1000"></div>
        </div>
        <div class="dropzone" id="lecture-dropzone" tabindex="0" role="button"
          aria-label="اسحب ملف المحاضرة هنا أو اختره من جهازك">
          <p>📤 اسحب ملف المحاضرة وأفلته هنا، أو</p>
          <label class="btn btn-ghost" for="lf-file">اختيار ملف من الجهاز</label>
          <input id="lf-file" type="file" accept="${ACCEPT_ATTR}" class="visually-hidden">
          <p class="logo-sub" id="lf-chosen">لم يُختر ملف بعد.</p>
        </div>
        <div class="progress-wrap" hidden><progress class="upload-progress" max="1" value="0"></progress>
        <span class="progress-label logo-sub"></span></div>
        <button type="submit" class="btn btn-primary">رفع المحاضرة/الملف</button>
      </form>`;
    }
    html += detail.files && detail.files.length
      ? `<div class="item-list">${detail.files.map((f) => lectureFileHtml(f, {
          canDelete: !archived && (isTeacher || isAdmin || isAssistant),
        })).join('')}</div>`
      : `<div class="empty">${isTeacher
          ? 'لا ملفات محاضرات بعد. ارفع أول محاضرة من النموذج أعلاه.'
          : 'لا ملفات محاضرات مرفوعة في هذا المقرر بعد.'}</div>`;
    html += '</section>';

    // Resources
    html += `<section class="panel" id="sec-resources"><h2>📎 روابط خارجية</h2>`;
    if (isTeacher && !archived) {
      html += `<form id="resource-form"><div class="form-grid">
        <div class="field"><label for="rs-title">عنوان المصدر</label><input id="rs-title" required maxlength="160"></div>
        <div class="field"><label for="rs-url">الرابط (http/https)</label>
        <input id="rs-url" required type="url" dir="ltr" placeholder="https://…"></div></div>
        <div class="field"><label for="rs-description">وصف قصير</label>
        <input id="rs-description" maxlength="1000"></div>
        <button type="submit" class="btn btn-primary">إضافة المصدر</button>
        <span class="hint">للمحاضرات والملفات نفسها استخدم قسم «المحاضرات والملفات» أعلاه.</span></form>`;
    }
    html += detail.resources.length
      ? `<div class="item-list">${detail.resources.map((r) => `<div class="item-card">
          <h4><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a></h4>
          ${r.description ? `<p>${esc(r.description)}</p>` : ''}
          <div class="logo-sub">${esc(r.authorName)} · ${fmtDate(r.createdAt)}</div></div>`).join('')}</div>`
      : '<div class="empty">لا مصادر بعد.</div>';
    html += '</section>';

    // Assignments
    html += `<section class="panel" id="sec-assignments"><h2>📝 الواجبات</h2>`;
    if (isTeacher && !archived) {
      html += `<form id="assignment-form"><div class="form-grid">
        <div class="field"><label for="as-title">عنوان الواجب</label><input id="as-title" required maxlength="160"></div>
        <div class="field"><label for="as-due">آخر موعد للتسليم</label>
        <input id="as-due" required type="datetime-local"></div>
        <div class="field"><label for="as-max">العلامة القصوى</label>
        <input id="as-max" required type="number" min="0.5" max="1000" step="0.5" value="100"></div>
        <div class="field"><label for="as-status">الحالة</label>
        <select id="as-status"><option value="published">منشور للطلاب</option>
        <option value="draft">مسودة</option></select></div></div>
        <div class="field"><label for="as-instructions">التعليمات</label>
        <textarea id="as-instructions" maxlength="5000"></textarea></div>
        <button type="submit" class="btn btn-primary">إنشاء الواجب</button></form>`;
    }
    html += detail.assignments.length
      ? `<div class="item-list">${detail.assignments.map((a) => assignmentHtml(detail, a)).join('')}</div>`
      : `<div class="empty">${isTeacher ? 'لا واجبات بعد. أنشئ أول واجب من النموذج أعلاه.' : 'لا واجبات منشورة بعد.'}</div>`;
    html += '</section>';

    // Quizzes (phase 4)
    html += `<section class="panel" id="sec-quizzes"><h2>🧪 الاختبارات الإلكترونية</h2>`;
    if (isTeacher || isAdmin) {
      html += `<div class="row-actions">
        ${isTeacher && !archived ? `<a class="btn btn-primary" href="#/course/${c.id}/quiz/new">➕ إنشاء اختبار إلكتروني</a>` : ''}
        <a class="btn btn-ghost" href="#/course/${c.id}/qbank">🗂️ بنك الأسئلة${isAdmin ? ' (اطّلاع)' : ''}</a>
      </div>`;
    }
    html += detail.quizzes && detail.quizzes.length
      ? `<div class="item-list">${detail.quizzes.map((q) => quizCardHtml(q)).join('')}</div>`
      : `<div class="empty">${isTeacher
          ? 'لا اختبارات بعد. أنشئ أول اختبار إلكتروني من الزر أعلاه.'
          : 'لا اختبارات إلكترونية منشورة في هذا المقرر بعد.'}</div>`;
    html += '</section>';

    // Grades
    html += `<section class="panel" id="sec-grades"><h2>${me.role === 'student' ? '📊 علاماتي في هذا المقرر' : '📊 دفتر العلامات'}</h2>`;
    if (isTeacher && !archived) {
      html += `<form id="grade-item-form"><div class="form-grid">
        <div class="field"><label for="gi-title">بند علامات يدوي (امتحان، مشاركة…)</label>
        <input id="gi-title" required maxlength="160" placeholder="مثال: الامتحان النصفي"></div>
        <div class="field"><label for="gi-max">العلامة القصوى</label>
        <input id="gi-max" required type="number" min="0.5" max="1000" step="0.5" value="100"></div></div>
        <button type="submit" class="btn btn-ghost">إضافة البند</button>
        <span class="hint">بعد إضافته اكتب علامة كل طالب في الجدول وستُحفظ تلقائياً.</span></form>`;
    }
    html += gradebookHtml(detail, {editable: (isTeacher || isAssistant) && !archived});
    html += '</section>';

    // Members (staff)
    if (detail.members) {
      html += `<section class="panel" id="sec-members"><h2>👥 الأعضاء</h2>
        <h3>الدكاترة المسند إليهم المقرر</h3>
        ${detail.members.teachers.length
          ? `<div class="item-list">${detail.members.teachers.map((t) => `<div class="item-card">
              <strong>${esc(t.name)}</strong> <bdi dir="ltr" class="logo-sub">${esc(t.username || '')}</bdi>
              ${isAdmin ? `<button type="button" class="btn btn-danger btn-small" data-action="remove-teacher" data-id="${t.id}">إلغاء الإسناد</button>` : ''}
              </div>`).join('')}</div>`
          : '<div class="empty">لم يُسند دكتور إلى هذا المقرر بعد.</div>'}
        <h3>الطلاب المسجلون (${detail.members.students.filter((s) => s.status === 'active').length} فعّال)</h3>
        <div class="field" style="max-width:16rem"><label for="members-section-filter">تصفية حسب الشعبة</label>
          <select id="members-section-filter"><option value="">كل الشُعب</option>
          ${detail.sections.map((sec) => `<option value="${sec.id}">${esc(sec.name)}</option>`).join('')}
          </select></div>
        ${detail.members.students.length
          ? `<div class="table-wrap"><table><thead><tr><th>الطالب</th><th>اسم المستخدم</th><th>الشعبة</th>
              <th>الحالة</th><th>تاريخ التسجيل</th>${canEnroll ? '<th>إجراءات</th>' : ''}</tr></thead>
              <tbody>${detail.members.students.map((s) => `<tr data-section-row="${s.sectionId || ''}">
                <td><strong>${esc(s.name)}</strong></td>
                <td><bdi dir="ltr">${esc(s.username || '')}</bdi></td>
                <td>${esc(s.sectionName || '—')}</td>
                <td>${s.status === 'active' ? '<span class="badge badge-active">مسجل</span>' : '<span class="badge badge-dropped">مسحوب</span>'}</td>
                <td>${fmtDate(s.enrolledAt)}</td>
                ${canEnroll ? `<td><div class="row-actions">${s.status === 'active'
                  ? `<label class="visually-hidden" for="transfer-${s.enrollmentId}">نقل إلى شعبة</label>
                     <select id="transfer-${s.enrollmentId}" class="transfer-select">
                       ${detail.sections.filter((sec) => sec.status === 'active' && sec.id !== s.sectionId)
                         .map((sec) => `<option value="${sec.id}">${esc(sec.name)}</option>`).join('')}
                     </select>
                     <button type="button" class="btn btn-ghost btn-small" data-action="transfer-student"
                       data-id="${s.enrollmentId}">نقل شعبة</button>
                     <button type="button" class="btn btn-danger btn-small" data-action="drop-student" data-id="${s.enrollmentId}">سحب من المقرر</button>`
                  : `<button type="button" class="btn btn-ghost btn-small" data-action="reactivate-student" data-id="${s.enrollmentId}">إعادة تسجيل</button>`}</div></td>` : ''}
              </tr>`).join('')}</tbody></table></div>`
          : '<div class="empty">لا طلاب مسجلين بعد.</div>'}
      </section>`;
    }

    // Admin management; registrar gets enrollment management only.
    if (isAdmin || isRegistrar) {
      html += `<section class="panel" id="sec-manage"><h2>🛠️ ${isAdmin ? 'إدارة المقرر (أدمن)' : 'تسجيل الطلاب (شؤون الطلبة)'}</h2>
        ${isAdmin ? `<form id="edit-course-form">${courseFormFields('ec', c)}
          <div class="row-actions"><button type="submit" class="btn btn-primary">حفظ تعديلات المقرر</button>
          ${archived
            ? '<button type="button" class="btn btn-ghost" data-action="unarchive">إلغاء الأرشفة</button>'
            : '<button type="button" class="btn btn-danger" data-action="archive">أرشفة المقرر</button>'}
          </div></form>
        <hr>` : ''}
        ${isAdmin ? `<form id="assign-teacher-form"><div class="form-grid"><div class="field">
          <label for="at-username">إسناد دكتور (اسم المستخدم)</label>
          <input id="at-username" required dir="ltr" placeholder="teacher.username"></div>
          <div class="field"><label for="at-section">إلى شعبة</label>
          <select id="at-section">${detail.sections.filter((sec) => sec.status === 'active')
            .map((sec) => `<option value="${sec.id}">${esc(sec.name)}</option>`).join('')}</select></div>
          <label class="check-row"><input type="checkbox" id="at-override">
          تجاوز تعارض جدول الدكتور إن وجد (يُسجَّل)</label></div>
          <button type="submit" class="btn btn-primary">إسناد الدكتور</button></form>
        <hr>` : ''}
        <form id="enroll-form"><div class="form-grid">
          <div class="field"><label for="en-section">التسجيل في شعبة</label>
          <select id="en-section">${detail.sections.filter((sec) => sec.status === 'active')
            .map((sec) => `<option value="${sec.id}">${esc(sec.name)}${sec.capacity === null ? '' : ` (${sec.enrolledCount}/${sec.capacity})`}</option>`).join('')}</select></div>
          ${isAdmin ? `<label class="check-row"><input type="checkbox" id="en-override">
          تجاوز تعارض جدول الطالب إن وجد (يُسجَّل)</label>` : '<span class="hint">تعارضات الجدول تمنع التسجيل؛ تجاوزها من صلاحية الأدمن.</span>'}</div>
          <div class="field">
          <label for="en-usernames">تسجيل طلاب (اسم مستخدم في كل سطر، أو مفصولة بفواصل)</label>
          <textarea id="en-usernames" required dir="ltr" placeholder="student1&#10;student2&#10;student3"></textarea>
          <span class="hint">ستحصل على تقرير: من أُضيف، ومن كان مسجلاً، ومن لم يُوجد، ومن ليس طالباً، ومن رُفض لامتلاء الشعبة أو تعارض الجدول.</span></div>
          <button type="submit" class="btn btn-primary" ${archived ? 'disabled title="المقرر مؤرشف"' : ''}>تسجيل الطلاب</button></form>
        <div id="enroll-report"></div>
        <p class="logo-sub">${isAdmin
          ? 'الأدمن للاطّلاع والإشراف على المحتوى والتسليمات والعلامات؛ النشر والتصحيح من صلاحية الدكتور المسند إليه المقرر ومساعده.'
          : 'شؤون الطلبة تدير التسجيل والنقل والسحب فقط؛ محتوى المقرر والعلامات من صلاحية الدكتور ومساعده.'}</p>
      </section>`;
    }
    view.innerHTML = html;
    const dropzone = document.getElementById('lecture-dropzone');
    if (dropzone) {
      const fileInput = document.getElementById('lf-file');
      const chosen = document.getElementById('lf-chosen');
      const form = document.getElementById('lecture-upload-form');
      const showChosen = (file) => {
        chosen.textContent = file ? `الملف المختار: ${file.name} (${fmtBytes(file.size)})` : 'لم يُختر ملف بعد.';
      };
      fileInput.addEventListener('change', () => { form._droppedFile = null; showChosen(fileInput.files[0]); });
      dropzone.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); }
      });
      for (const eventName of ['dragenter', 'dragover']) {
        dropzone.addEventListener(eventName, (event) => {
          event.preventDefault();
          dropzone.classList.add('dropzone-active');
        });
      }
      for (const eventName of ['dragleave', 'drop']) {
        dropzone.addEventListener(eventName, (event) => {
          event.preventDefault();
          dropzone.classList.remove('dropzone-active');
        });
      }
      dropzone.addEventListener('drop', (event) => {
        const file = event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) { form._droppedFile = file; showChosen(file); }
      });
    }
  }

  async function loadSubmissions(assignmentId) {
    const box = document.getElementById(`subs-${assignmentId}`);
    box.innerHTML = '<div class="empty">جارٍ التحميل…</div>';
    const data = await api('GET', `/api/lms/assignments/${assignmentId}/submissions`);
    if (!data.submissions.length) {
      box.innerHTML = '<div class="empty">لا تسليمات بعد.</div>';
      return;
    }
    box.innerHTML = `<div class="item-list">${data.submissions.map((s) => `<div class="item-card">
      <strong>${esc(s.student.name)}</strong> <bdi dir="ltr" class="logo-sub">${esc(s.student.username || '')}</bdi>
      ${s.late ? '<span class="badge badge-late">متأخر</span>' : ''}
      <div class="logo-sub">سلّم ${fmtDate(s.submittedAt)}${s.updatedAt !== s.submittedAt ? ` · عدّل ${fmtDate(s.updatedAt)}` : ''}</div>
      ${s.text ? `<div class="submission-text">${esc(s.text)}</div>` : '<div class="logo-sub">تسليم بملف مرفق دون نص.</div>'}
      ${attachmentHtml(s.file)}
      ${s.score !== null
        ? `<div class="alert alert-ok">العلامة: <strong>${s.score} من ${data.assignment.maxScore}</strong>
           ${s.feedback ? `<br>التغذية الراجعة: ${esc(s.feedback)}` : ''}
           <br><span class="logo-sub">صحّحها ${esc(s.gradedBy || '')} · ${fmtDate(s.gradedAt)}</span></div>`
        : '<div class="alert alert-warn">بانتظار التصحيح</div>'}
      ${['teacher', 'assistant'].includes(me.role) ? `<form class="grade-form" data-submission="${s.id}">
        <div class="form-grid">
          <div class="field"><label>العلامة (من ${data.assignment.maxScore})</label>
          <input name="score" required type="number" min="0" max="${data.assignment.maxScore}" step="0.5"
            value="${s.score === null ? '' : s.score}"></div>
          <div class="field"><label>تغذية راجعة للطالب</label>
          <input name="feedback" maxlength="2000" value="${esc(s.feedback || '')}"></div>
        </div>
        <button type="submit" class="btn btn-primary btn-small">${s.score === null ? 'حفظ العلامة' : 'تعديل العلامة'}</button>
      </form>` : ''}
    </div>`).join('')}</div>`;
  }

  function enrollReportHtml(report) {
    const list = (title, items, render) => items.length
      ? `<p><strong>${title} (${items.length}):</strong></p><ul>${items.map(render).join('')}</ul>` : '';
    return `<div class="report-box" role="status"><strong>تقرير التسجيل${report.section ? ` في ${esc(report.section.name)}` : ''}</strong>
      ${list('✅ أُضيفوا', report.added, (x) => `<li>${esc(x.name)} (<bdi dir="ltr">${esc(x.username)}</bdi>)</li>`)}
      ${list('↩️ أُعيد تفعيل تسجيلهم', report.reactivated, (x) => `<li>${esc(x.name)} (<bdi dir="ltr">${esc(x.username)}</bdi>)</li>`)}
      ${list('ℹ️ كانوا مسجلين مسبقاً', report.alreadyEnrolled, (x) => `<li><bdi dir="ltr">${esc(x)}</bdi></li>`)}
      ${list('❌ أسماء مستخدم غير موجودة', report.notFound, (x) => `<li><bdi dir="ltr">${esc(x)}</bdi></li>`)}
      ${list('⚠️ ليست حسابات طلاب', report.notStudent, (x) => `<li><bdi dir="ltr">${esc(x.username)}</bdi> (${ROLE_LABEL[x.role] || esc(x.role)})</li>`)}
      ${list('🚫 رُفضوا لامتلاء الشعبة', report.full || [], (x) => `<li>${esc(x.name)} (<bdi dir="ltr">${esc(x.username)}</bdi>) — ${esc(x.message)}</li>`)}
      ${list('🗓️ رُفضوا لتعارض الجدول', report.conflicts || [], (x) => `<li>${esc(x.name)} (<bdi dir="ltr">${esc(x.username)}</bdi>) — ${esc(x.message)}</li>`)}
      ${list('⚠️ سُجّلوا مع تجاوز تعارض', report.overridden || [], (x) => `<li>${esc(x.name)} (<bdi dir="ltr">${esc(x.username)}</bdi>) — ${esc(x.message)}</li>`)}
    </div>`;
  }

  // ---------- quizzes (phase 4) ----------
  const QUESTION_TYPES = {
    single: 'اختيار من متعدد (إجابة واحدة)',
    true_false: 'صح / خطأ',
    multi: 'اختيار متعدد (أكثر من إجابة)',
    short: 'إجابة قصيرة (تصحيح تلقائي)',
    essay: 'سؤال مقال (تصحيح يدوي)',
  };
  const RESULTS_POLICY_LABEL = {
    immediate: 'تظهر النتيجة والإجابات الصحيحة فور التسليم',
    after_close: 'تظهر النتيجة بعد إغلاق الاختبار',
    hidden: 'النتيجة مخفية حتى ينشرها الدكتور',
  };
  function quizStateLabel(q) {
    if (q.archived) return 'مؤرشف';
    if (q.state === 'draft') return 'مسودة — غير ظاهر للطلاب';
    if (q.state === 'upcoming') return `يفتح في ${fmtDate(q.openAt)}`;
    if (q.state === 'closed') return `أُغلق في ${fmtDate(q.closeAt)}`;
    return `مفتوح الآن حتى ${fmtDate(q.closeAt)}`;
  }
  function quizCardHtml(q) {
    let extra = '';
    if (me.role === 'student') {
      extra = `<div class="logo-sub">محاولاتك: ${q.attemptsUsed}${q.attemptsAllowed ? ` من ${q.attemptsAllowed}` : ' (غير محدودة)'}
        ${q.bestScore !== null && q.bestScore !== undefined ? ` · أفضل علامة: <strong>${q.bestScore} من ${q.totalPoints}</strong>` : ''}
        ${q.pendingManual ? ' · بانتظار تصحيح سؤال المقال' : ''}</div>`;
    } else {
      extra = `<div class="logo-sub">المحاولات: ${q.attemptCount} · المسلّمة: ${q.submittedCount}
        ${q.pendingEssayCount ? ` · بانتظار تصحيح المقال: ${q.pendingEssayCount}` : ''}</div>`;
    }
    return `<div class="item-card">
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap">
        <h4>${esc(q.title)}</h4>
        <span>${q.archived ? '<span class="badge badge-archived">مؤرشف</span>'
          : q.state === 'draft' ? '<span class="badge badge-draft">مسودة</span>'
          : q.state === 'open' ? '<span class="badge badge-published">مفتوح الآن</span>'
          : q.state === 'upcoming' ? '<span class="badge badge-late">قادم</span>'
          : '<span class="badge badge-archived">مغلق</span>'}</span>
      </div>
      ${q.description ? `<p>${esc(q.description)}</p>` : ''}
      <div class="course-meta"><span>${quizStateLabel(q)}</span>
      <span>⏱️ المدة: ${q.durationMinutes} دقيقة</span>
      <span>الأسئلة: ${q.questionCount} · العلامة الكاملة: ${q.totalPoints}</span></div>
      ${extra}
      <div class="row-actions" style="margin-top:.6rem">
        <a class="btn btn-primary btn-small" href="#/quiz/${q.id}">${me.role === 'student'
          ? (q.inProgressAttemptId ? 'متابعة المحاولة' : 'فتح الاختبار') : 'إدارة الاختبار'}</a>
        ${me.role !== 'student' ? `<a class="btn btn-ghost btn-small" href="#/quiz/${q.id}/results">النتائج والإحصائيات</a>` : ''}
      </div></div>`;
  }
  function toLocalInput(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  function blankQuestion(type = 'single') {
    return {
      type, text: '', points: 1, explanation: '',
      choices: [{text: '', correct: true}, {text: '', correct: false}],
      correctIsTrue: true, acceptedAnswers: '',
    };
  }
  function builderQuestionHtml(q, index, locked) {
    const dis = locked ? 'disabled' : '';
    let body = '';
    if (q.type === 'single' || q.type === 'multi') {
      body = `<div class="choice-list">${q.choices.map((choice, ci) => `
        <div class="choice-row">
          <label class="choice-correct">
            <input type="${q.type === 'single' ? 'radio' : 'checkbox'}" name="correct-${index}"
              data-choice-correct="${ci}" ${choice.correct ? 'checked' : ''} ${dis}>
            صحيحة</label>
          <input type="text" data-choice-text="${ci}" maxlength="1000" placeholder="نص الخيار ${ci + 1}"
            value="${esc(choice.text)}" ${dis} aria-label="خيار ${ci + 1} للسؤال ${index + 1}">
          <button type="button" class="btn btn-danger btn-small" data-action="builder-remove-choice"
            data-q="${index}" data-c="${ci}" ${dis}>حذف الخيار</button>
        </div>`).join('')}</div>
        <button type="button" class="btn btn-ghost btn-small" data-action="builder-add-choice" data-q="${index}" ${dis}>➕ إضافة خيار</button>
        ${q.type === 'multi' ? '<p class="hint">التصحيح تناسبي: علامة × max(0، (الصحيحة المختارة − الخاطئة المختارة) ÷ عدد الصحيحة).</p>' : ''}`;
    } else if (q.type === 'true_false') {
      body = `<div class="field"><label>الإجابة الصحيحة</label>
        <select data-q-field="correctIsTrue" ${dis}>
          <option value="true" ${q.correctIsTrue ? 'selected' : ''}>صح</option>
          <option value="false" ${!q.correctIsTrue ? 'selected' : ''}>خطأ</option>
        </select></div>`;
    } else if (q.type === 'short') {
      body = `<div class="field"><label>الإجابات المقبولة (إجابة في كل سطر)</label>
        <textarea data-q-field="acceptedAnswers" maxlength="5000" ${dis}
          placeholder="المكدس&#10;stack">${esc(Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers.join('\n') : q.acceptedAnswers || '')}</textarea>
        <span class="hint">يُصحَّح تلقائياً بعد تطبيع النص (تشكيل وتطويل وحالة الأحرف والمسافات).</span></div>`;
    } else {
      body = '<p class="hint">سؤال مقال: يكتب الطالب إجابة نصية ويصحّحها الدكتور يدوياً مع تغذية راجعة.</p>';
    }
    return `<fieldset class="builder-question" data-question="${index}">
      <legend>السؤال ${index + 1}${q.bankQuestionId ? ' 🗂️ من بنك الأسئلة (نسخة مجمّدة)' : ''}</legend>
      <div class="form-grid">
        <div class="field"><label>نوع السؤال</label>
          <select data-q-field="type" ${dis}>${Object.entries(QUESTION_TYPES)
            .map(([value, label]) => `<option value="${value}" ${q.type === value ? 'selected' : ''}>${label}</option>`).join('')}
          </select></div>
        <div class="field"><label>العلامة</label>
          <input type="number" data-q-field="points" min="0.25" max="1000" step="0.25" value="${q.points}" ${dis}></div>
      </div>
      <div class="field"><label>نص السؤال</label>
        <textarea data-q-field="text" maxlength="4000" required ${dis}>${esc(q.text)}</textarea></div>
      ${body}
      <div class="field"><label>شرح الإجابة (يظهر مع النتائج، اختياري)</label>
        <input type="text" data-q-field="explanation" maxlength="2000" value="${esc(q.explanation || '')}" ${dis}></div>
      <div class="row-actions">
        <button type="button" class="btn btn-ghost btn-small" data-action="builder-move" data-q="${index}" data-dir="-1" ${dis}>⬆️ نقل لأعلى</button>
        <button type="button" class="btn btn-ghost btn-small" data-action="builder-move" data-q="${index}" data-dir="1" ${dis}>⬇️ نقل لأسفل</button>
        <button type="button" class="btn btn-danger btn-small" data-action="builder-remove-question" data-q="${index}" ${dis}>حذف السؤال</button>
      </div>
    </fieldset>`;
  }
  function readBuilderQuestions() {
    document.querySelectorAll('.builder-question').forEach((box) => {
      const index = Number(box.dataset.question);
      const q = builderQuestions[index];
      if (!q) return;
      q.type = box.querySelector('[data-q-field="type"]').value;
      q.points = Number(box.querySelector('[data-q-field="points"]').value);
      q.text = box.querySelector('[data-q-field="text"]').value;
      q.explanation = box.querySelector('[data-q-field="explanation"]').value;
      if (q.type === 'single' || q.type === 'multi') {
        q.choices = [...box.querySelectorAll('[data-choice-text]')].map((input) => {
          const ci = Number(input.dataset.choiceText);
          return {
            text: input.value,
            correct: box.querySelector(`[data-choice-correct="${ci}"]`)?.checked === true,
          };
        });
      } else if (q.type === 'true_false') {
        q.correctIsTrue = box.querySelector('[data-q-field="correctIsTrue"]').value === 'true';
      } else if (q.type === 'short') {
        q.acceptedAnswers = box.querySelector('[data-q-field="acceptedAnswers"]').value;
      }
    });
    return builderQuestions;
  }
  function renderBuilderQuestions(locked) {
    const box = document.getElementById('builder-questions');
    if (box) box.innerHTML = builderQuestions.map((q, i) => builderQuestionHtml(q, i, locked)).join('');
    renderBuilderTotal();
  }
  // ---------- question bank (phase 8) ----------
  const DIFFICULTY_LABEL = {easy: 'سهل', medium: 'متوسط', hard: 'صعب'};
  let builderRandomSlots = [];
  let builderBank = null;
  let bankFilters = {};
  function bankCategoryOptions(categories, selected = '', {allLabel = null, uncategorized = false} = {}) {
    return `${allLabel ? `<option value="" ${!selected ? 'selected' : ''}>${allLabel}</option>` : ''}
      ${uncategorized ? `<option value="" ${!selected ? 'selected' : ''}>دون تصنيف</option>` : ''}
      ${categories.map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.path)} (${c.questionCount})</option>`).join('')}`;
  }
  function bankQuestionCard(q, data) {
    const readOnly = data.readOnly;
    const s = q.stats || {};
    return `<div class="item-card">
      <div style="display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap">
        <h4>${readOnly ? '' : `<label class="check-row" style="display:inline-flex">
          <input type="checkbox" class="bank-select" value="${q.id}" aria-label="اختيار السؤال للإجراءات الجماعية"></label> `}
          ${esc(q.text)}</h4>
        <span>${q.archived ? '<span class="badge badge-archived">مؤرشف</span>' : ''}
        <span class="badge badge-student">${QUESTION_TYPES[q.type]}</span>
        <span class="badge badge-draft">${DIFFICULTY_LABEL[q.difficulty]}</span></span>
      </div>
      <div class="course-meta">
        <span>🗂️ ${esc(q.categoryName)}</span><span>${q.points} علامة افتراضية</span>
        ${q.tags.length ? `<span>🏷️ ${q.tags.map(esc).join('، ')}</span>` : ''}
        <span>استُخدم في ${s.quizUses || 0} اختبار · سُحب ${s.timesDrawn || 0} مرة
        ${s.averagePercent !== null && s.averagePercent !== undefined ? ` · متوسط ${s.averagePercent}%` : ''}
        ${s.lastUsedAt ? ` · آخر استخدام ${fmtDate(s.lastUsedAt)}` : ''}</span>
        <span>أضافه ${esc(q.createdByName)}</span>
      </div>
      ${q.choices.length ? `<ul class="result-choices">${q.choices.map((c) =>
        `<li class="${c.correct ? 'choice-right' : ''}">${c.correct ? '✅' : '•'} ${esc(c.text)}</li>`).join('')}</ul>` : ''}
      ${q.acceptedAnswers.length ? `<p class="logo-sub">الإجابات المقبولة: ${q.acceptedAnswers.map(esc).join('، ')}</p>` : ''}
      ${q.explanation ? `<p class="logo-sub">💡 ${esc(q.explanation)}</p>` : ''}
      ${readOnly ? '' : `<div class="row-actions">
        <a class="btn btn-ghost btn-small" href="#/course/${q.courseId}/qbank/${q.id}/edit">✏️ تعديل</a>
        <button type="button" class="btn btn-ghost btn-small" data-action="bank-duplicate" data-id="${q.id}">نسخ</button>
        <button type="button" class="btn btn-ghost btn-small" data-action="bank-archive" data-id="${q.id}"
          data-archived="${q.archived ? '1' : ''}">${q.archived ? 'إلغاء الأرشفة' : 'أرشفة'}</button>
        <button type="button" class="btn btn-danger btn-small" data-action="bank-delete" data-id="${q.id}">حذف</button>
        ${data.myCourses && data.myCourses.length ? `
          <label class="visually-hidden" for="bank-copy-${q.id}">نسخ إلى مقرر آخر</label>
          <select id="bank-copy-${q.id}">${data.myCourses.map((c) =>
            `<option value="${c.id}">${esc(c.code)} — ${esc(c.titleAr)}</option>`).join('')}</select>
          <button type="button" class="btn btn-ghost btn-small" data-action="bank-copy-course" data-id="${q.id}">نسخ إلى مقرر</button>` : ''}
      </div>`}
    </div>`;
  }
  async function renderQuestionBank(courseId) {
    currentCourseId = courseId;
    const params = new URLSearchParams(bankFilters);
    const data = await api('GET', `/api/lms/courses/${courseId}/question-bank?${params}`);
    const c = data.course;
    const readOnly = data.readOnly;
    setTitle(`بنك أسئلة ${c.code}`, 'courses');
    const f = bankFilters;
    view.innerHTML = `<section class="panel">
      <h2>🗂️ بنك أسئلة ${esc(c.code)} — ${esc(c.titleAr)}</h2>
      <p class="logo-sub">أسئلة قابلة لإعادة الاستخدام في اختبارات هذا المقرر: أضفها ثابتة كما هي،
      أو اسحب منها عشوائياً حسب التصنيف والصعوبة عند بناء الاختبار. دكاترة المقرر يتشاركون البنك،
      وتعديل سؤال في البنك لا يغيّر اختباراً منشوراً ولا محاولة بدأت.
      ${readOnly ? 'أنت في وضع الاطّلاع فقط.' : ''}</p>
      <div class="row-actions">
        <a class="btn btn-ghost btn-small" href="#/course/${courseId}">عودة إلى المقرر</a>
        ${readOnly ? '' : `<a class="btn btn-primary btn-small" href="#/course/${courseId}/qbank/new">➕ سؤال جديد في البنك</a>`}
        <a class="btn btn-ghost btn-small" href="/api/lms/courses/${courseId}/question-bank/export?format=gift${f.categoryId ? `&categoryId=${f.categoryId}` : ''}">⬇️ تصدير GIFT (Moodle)</a>
        <a class="btn btn-ghost btn-small" href="/api/lms/courses/${courseId}/question-bank/export?format=json${f.categoryId ? `&categoryId=${f.categoryId}` : ''}">⬇️ تصدير JSON</a>
      </div>
      <div class="stat-grid">
        <div class="stat-card"><div class="num">${data.totalQuestions}</div><div class="label">سؤال فعّال في البنك</div></div>
        <div class="stat-card"><div class="num">${data.categories.length}</div><div class="label">تصنيف</div></div>
        <div class="stat-card"><div class="num">${data.questions.length}</div><div class="label">نتيجة مطابقة للتصفية</div></div>
      </div>
      <form id="bank-filters" class="toolbar">
        <div class="field"><label for="bf-q">بحث في نص السؤال أو الوسوم</label>
          <input id="bf-q" type="search" value="${esc(f.q || '')}" placeholder="مثال: مكدس"></div>
        <div class="field" style="flex:0 1 14rem"><label for="bf-category">التصنيف</label>
          <select id="bf-category">${bankCategoryOptions(data.categories, f.categoryId || '', {allLabel: 'كل التصنيفات'})}</select></div>
        <div class="field" style="flex:0 1 11rem"><label for="bf-type">النوع</label>
          <select id="bf-type"><option value="">كل الأنواع</option>
          ${Object.entries(QUESTION_TYPES).map(([v, l]) =>
            `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field" style="flex:0 1 10rem"><label for="bf-difficulty">الصعوبة</label>
          <select id="bf-difficulty"><option value="">الكل</option>
          ${Object.entries(DIFFICULTY_LABEL).map(([v, l]) =>
            `<option value="${v}" ${f.difficulty === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field" style="flex:0 1 10rem"><label for="bf-tag">وسم</label>
          <input id="bf-tag" value="${esc(f.tag || '')}"></div>
        <label class="check-row"><input type="checkbox" id="bf-archived" ${f.includeArchived ? 'checked' : ''}>
          إظهار المؤرشفة</label>
        <button type="submit" class="btn btn-primary">تصفية</button>
      </form>
    </section>
    <section class="panel"><h2>التصنيفات</h2>
      ${data.categories.length ? `<div class="item-list">${data.categories.map((cat) => `
        <div class="item-card"><strong>${esc(cat.path)}</strong>
          <span class="logo-sub">${cat.questionCount} سؤال فعّال (مع الفرعية)</span>
          ${readOnly ? '' : `<div class="row-actions">
            <button type="button" class="btn btn-ghost btn-small" data-action="bank-category-rename"
              data-id="${cat.id}" data-name="${esc(cat.name)}">إعادة تسمية</button>
            <button type="button" class="btn btn-danger btn-small" data-action="bank-category-delete"
              data-id="${cat.id}" data-name="${esc(cat.path)}">حذف التصنيف</button>
          </div>`}
        </div>`).join('')}</div>` : '<div class="empty">لا تصنيفات بعد. أنشئ تصنيفاً مثل «الفصل الأول» لتنظيم الأسئلة والسحب العشوائي.</div>'}
      ${readOnly ? '' : `<form id="bank-category-form"><div class="form-grid">
        <div class="field"><label for="bc-name">تصنيف جديد</label>
          <input id="bc-name" required maxlength="80" placeholder="مثال: الفصل الأول"></div>
        <div class="field"><label for="bc-parent">داخل تصنيف (اختياري، مستوى واحد)</label>
          <select id="bc-parent"><option value="">تصنيف رئيسي</option>
          ${data.categories.filter((cat) => !cat.parentId).map((cat) =>
            `<option value="${cat.id}">${esc(cat.name)}</option>`).join('')}</select></div>
        </div><button type="submit" class="btn btn-primary">➕ إنشاء التصنيف</button></form>`}
    </section>
    <section class="panel"><h2>الأسئلة</h2>
      ${readOnly || !data.questions.length ? '' : `<div class="row-actions" id="bank-bulk-bar">
        <span class="logo-sub" id="bank-selected-count">لم يُختر سؤال</span>
        <label class="visually-hidden" for="bank-bulk-category">نقل المختارة إلى تصنيف</label>
        <select id="bank-bulk-category">${bankCategoryOptions(data.categories, '', {uncategorized: true})}</select>
        <button type="button" class="btn btn-ghost btn-small" data-action="bank-bulk-move">نقل المختارة</button>
        <button type="button" class="btn btn-ghost btn-small" data-action="bank-bulk-archive">أرشفة المختارة</button>
        <button type="button" class="btn btn-danger btn-small" data-action="bank-bulk-delete">حذف المختارة</button>
      </div>`}
      ${data.questions.length
        ? `<div class="item-list">${data.questions.map((q) => bankQuestionCard(q, data)).join('')}</div>`
        : '<div class="empty">لا أسئلة مطابقة. أضف سؤالاً جديداً أو استورد أسئلة بصيغة GIFT من Moodle.</div>'}
    </section>
    ${readOnly ? '' : `<section class="panel"><h2>استيراد أسئلة (GIFT / JSON)</h2>
      <p class="logo-sub">الصق محتوى ملف GIFT من Moodle أو اختر ملفاً، عاين النتيجة أولاً ثم استورد.
      الحد الأقصى 500 سؤال و1MB. النص المستورد يُعامل كنص عادي آمن.</p>
      <form id="bank-import-form">
        <div class="form-grid">
          <div class="field"><label for="bi-format">الصيغة</label>
            <select id="bi-format"><option value="gift">GIFT (Moodle)</option>
            <option value="json">JSON (مسار)</option></select></div>
          <div class="field"><label for="bi-category">التصنيف الهدف</label>
            <select id="bi-category">${bankCategoryOptions(data.categories, '', {allLabel: 'حسب تصنيفات الملف / دون تصنيف'})}</select></div>
          <div class="field"><label for="bi-duplicates">الأسئلة المكررة</label>
            <select id="bi-duplicates"><option value="skip">تخطّي المكررة</option>
            <option value="import">استيرادها رغم التكرار</option></select></div>
          <div class="field"><label for="bi-file">أو اختر ملفاً (.txt / .gift / .json)</label>
            <input id="bi-file" type="file" accept=".txt,.gift,.json,text/plain,application/json"></div>
        </div>
        <div class="field"><label for="bi-text">محتوى الأسئلة</label>
          <textarea id="bi-text" rows="8" dir="auto"
            placeholder="::سؤال::ما تعقيد البحث الثنائي؟ {=O(log n) ~O(n) ~O(n²)}"></textarea></div>
        <div class="row-actions">
          <button type="button" class="btn btn-ghost" data-action="bank-import-preview">👁️ معاينة الاستيراد</button>
          <button type="submit" class="btn btn-primary">استيراد الأسئلة</button>
        </div>
        <div id="bank-import-report" aria-live="polite"></div>
      </form>
    </section>`}`;
    view.querySelectorAll('.bank-select').forEach((box) => box.addEventListener('change', () => {
      const count = view.querySelectorAll('.bank-select:checked').length;
      const label = document.getElementById('bank-selected-count');
      if (label) label.textContent = count ? `اخترت ${count} سؤال` : 'لم يُختر سؤال';
    }));
  }
  function bankImportReportHtml(report) {
    return `<div class="report-box" style="margin-top:.8rem">
      <strong>${report.dryRun ? 'معاينة الاستيراد' : 'نتيجة الاستيراد'}:</strong>
      قُرئ ${report.parsed} سؤال · ${report.dryRun ? 'سيُستورد' : 'استُورد'} ${report.imported}
      · تُخطّي ${report.skippedDuplicates} مكرر · ${report.errors.length} خطأ
      ${report.preview.length ? `<ul>${report.preview.map((row) =>
        `<li>${esc(row.text)} <span class="logo-sub">(${QUESTION_TYPES[row.type] || row.type} · ${esc(row.categoryPath)}${row.duplicate ? ' · مكرر' : ''})</span></li>`).join('')}</ul>` : ''}
      ${report.errors.length ? `<div class="alert alert-warn"><strong>أخطاء:</strong><ul>
        ${report.errors.map((e) => `<li>السؤال ${e.index}: ${esc(e.reason)}${e.excerpt ? ` — «${esc(e.excerpt)}»` : ''}</li>`).join('')}
        </ul></div>` : ''}
    </div>`;
  }
  async function renderBankQuestionEditor(courseId, questionId = null) {
    if (me.role !== 'teacher') {
      view.innerHTML = '<div class="empty">تحرير بنك الأسئلة للدكتور المسند إليه المقرر فقط.</div>';
      return;
    }
    currentCourseId = courseId;
    const data = await api('GET', `/api/lms/courses/${courseId}/question-bank?includeArchived=1`);
    const existing = questionId ? data.questions.find((q) => q.id === questionId) : null;
    if (questionId && !existing) throw new Error('سؤال البنك غير موجود.');
    builderQuestions = [existing ? {
      ...existing,
      correctIsTrue: existing.type === 'true_false'
        ? existing.choices.find((c) => c.correct)?.text === 'صح' : true,
      acceptedAnswers: existing.acceptedAnswers.join('\n'),
    } : blankQuestion()];
    setTitle(existing ? 'تعديل سؤال في البنك' : 'سؤال جديد في البنك', 'courses');
    view.innerHTML = `<section class="panel">
      <h2>🗂️ ${existing ? 'تعديل سؤال في بنك الأسئلة' : 'سؤال جديد في بنك الأسئلة'}</h2>
      <p class="logo-sub">تعديل سؤال البنك لا يغيّر اختباراً منشوراً ولا محاولة بدأت؛
      كل اختبار ومحاولة يحتفظان بنسختهما المجمّدة.</p>
      <form id="bank-question-form" data-course="${courseId}" data-question="${questionId || ''}">
        <div class="form-grid">
          <div class="field"><label for="bq-category">التصنيف</label>
            <select id="bq-category">${bankCategoryOptions(data.categories, existing?.categoryId || '', {uncategorized: true})}</select></div>
          <div class="field"><label for="bq-difficulty">الصعوبة</label>
            <select id="bq-difficulty">${Object.entries(DIFFICULTY_LABEL).map(([v, l]) =>
              `<option value="${v}" ${(existing?.difficulty || 'medium') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div class="field"><label for="bq-tags">وسوم (تفصلها فواصل)</label>
            <input id="bq-tags" maxlength="300" value="${esc((existing?.tags || []).join('، '))}"
              placeholder="أشجار، تعقيد"></div>
        </div>
        <div id="builder-questions"></div>
        <div class="row-actions">
          <button type="submit" class="btn btn-primary">${existing ? 'حفظ التعديل' : 'إضافة إلى البنك'}</button>
          <a class="btn btn-ghost" href="#/course/${courseId}/qbank">عودة إلى بنك الأسئلة</a>
        </div>
      </form></section>`;
    renderBuilderQuestions(false);
  }
  function randomSlotPoolSize(slot) {
    if (!builderBank) return null;
    return builderBank.questions.filter((q) => !q.archived
      && (!slot.categoryId || q.categoryId === slot.categoryId
        || builderBank.categories.find((c) => c.id === q.categoryId)?.parentId === slot.categoryId)
      && (!slot.difficulty || q.difficulty === slot.difficulty)
      && (!slot.type || q.type === slot.type)).length;
  }
  function renderRandomSlots(locked) {
    const box = document.getElementById('builder-random-slots');
    if (!box) return;
    const dis = locked ? 'disabled' : '';
    box.innerHTML = builderRandomSlots.map((slot, index) => {
      const pool = randomSlotPoolSize(slot);
      return `<fieldset class="builder-question" data-slot="${index}">
        <legend>🎲 خانة سحب عشوائي ${index + 1}</legend>
        <div class="form-grid">
          <div class="field"><label>التصنيف</label>
            <select data-slot-field="categoryId" ${dis}>
              ${bankCategoryOptions(builderBank?.categories || [], slot.categoryId || '', {allLabel: 'كل بنك الأسئلة'})}
            </select></div>
          <div class="field"><label>الصعوبة (اختياري)</label>
            <select data-slot-field="difficulty" ${dis}><option value="">أي صعوبة</option>
            ${Object.entries(DIFFICULTY_LABEL).map(([v, l]) =>
              `<option value="${v}" ${slot.difficulty === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div class="field"><label>النوع (اختياري)</label>
            <select data-slot-field="type" ${dis}><option value="">أي نوع</option>
            ${Object.entries(QUESTION_TYPES).map(([v, l]) =>
              `<option value="${v}" ${slot.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div class="field"><label>عدد الأسئلة المسحوبة</label>
            <input type="number" data-slot-field="count" min="1" max="50" step="1" value="${slot.count}" ${dis}></div>
          <div class="field"><label>علامة كل سؤال</label>
            <input type="number" data-slot-field="points" min="0.25" max="1000" step="0.25" value="${slot.points}" ${dis}></div>
        </div>
        <p class="hint">الأسئلة المؤهلة في البنك الآن: ${pool === null ? '—' : pool}
          ${pool !== null && pool < slot.count
            ? '⚠️ أقل من المطلوب؛ لن يُنشر الاختبار حتى تضيف أسئلة أو تقلّل العدد.'
            : pool !== null && pool === slot.count
              ? '⚠️ تساوي المطلوب تماماً؛ لن تكون هناك عشوائية حقيقية بين الطلاب.' : ''}
          تُجمَّد مجموعة الأسئلة المؤهلة عند النشر، ويُسحب لكل طالب عند بدء محاولته.</p>
        ${locked ? '' : `<div class="row-actions">
          <button type="button" class="btn btn-danger btn-small" data-action="builder-remove-slot" data-q="${index}">حذف خانة السحب</button>
        </div>`}
      </fieldset>`;
    }).join('');
    renderBuilderTotal();
  }
  function readRandomSlots() {
    document.querySelectorAll('[data-slot]').forEach((box) => {
      const slot = builderRandomSlots[Number(box.dataset.slot)];
      if (!slot) return;
      slot.categoryId = box.querySelector('[data-slot-field="categoryId"]').value || null;
      slot.difficulty = box.querySelector('[data-slot-field="difficulty"]').value || null;
      slot.type = box.querySelector('[data-slot-field="type"]').value || null;
      slot.count = Number(box.querySelector('[data-slot-field="count"]').value);
      slot.points = Number(box.querySelector('[data-slot-field="points"]').value);
    });
    return builderRandomSlots;
  }
  function renderBuilderTotal() {
    const total = document.getElementById('builder-total');
    if (!total) return;
    const fixed = builderQuestions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
    const random = builderRandomSlots.reduce(
      (sum, slot) => sum + (Number(slot.count) || 0) * (Number(slot.points) || 0), 0);
    const count = builderQuestions.length
      + builderRandomSlots.reduce((sum, slot) => sum + (Number(slot.count) || 0), 0);
    total.textContent = `— ${count} سؤال · العلامة الكاملة: ${Math.round((fixed + random) * 100) / 100}`;
  }
  async function renderQuizBuilder(courseId, quizId = null) {
    if (me.role !== 'teacher') {
      view.innerHTML = '<div class="empty">إنشاء الاختبارات وتعديلها للدكتور المسند إليه المقرر فقط.</div>';
      return;
    }
    let quiz = null;
    if (quizId) {
      const data = await api('GET', `/api/lms/quizzes/${quizId}`);
      quiz = data.quiz;
      courseId = quiz.courseId;
      builderQuestions = quiz.questions.map((q) => ({
        ...q,
        correctIsTrue: q.type === 'true_false' ? q.choices.find((c) => c.correct)?.text === 'صح' : true,
        acceptedAnswers: q.acceptedAnswers.join('\n'),
      }));
    } else {
      builderQuestions = [blankQuestion()];
    }
    currentCourseId = courseId;
    builderRandomSlots = (quiz?.randomSlots || []).map((slot) => ({...slot}));
    builderBank = await api('GET', `/api/lms/courses/${courseId}/question-bank`).catch(() => null);
    const locked = Boolean(quiz && quiz.attemptCount > 0);
    setTitle(quiz ? `تعديل اختبار: ${quiz.title}` : 'إنشاء اختبار إلكتروني', 'courses');
    const now = Date.now();
    view.innerHTML = `<section class="panel"><h2>🧪 ${quiz ? 'تعديل الاختبار' : 'اختبار إلكتروني جديد'}</h2>
      ${locked ? `<div class="alert alert-warn">بدأ الطلاب هذا الاختبار (${quiz.attemptCount} محاولة)،
        فالأسئلة والإعدادات مقفلة. يمكنك فقط تمديد موعد الإغلاق أو تغيير سياسة النتائج ونشرها،
        أو نسخ الاختبار إلى واحد جديد قابل للتعديل.</div>` : ''}
      <form id="quiz-builder-form" data-course="${courseId}" data-quiz="${quizId || ''}" data-locked="${locked ? '1' : ''}">
        <div class="field"><label for="qz-title">عنوان الاختبار *</label>
          <input id="qz-title" required maxlength="160" value="${esc(quiz?.title || '')}" ${locked ? 'disabled' : ''}></div>
        <div class="field"><label for="qz-description">التعليمات للطلاب</label>
          <textarea id="qz-description" maxlength="5000" ${locked ? 'disabled' : ''}>${esc(quiz?.description || '')}</textarea></div>
        <div class="form-grid">
          <div class="field"><label for="qz-open">يفتح في *</label>
            <input id="qz-open" required type="datetime-local" ${locked ? 'disabled' : ''}
              value="${toLocalInput(quiz?.openAt || new Date(now).toISOString())}"></div>
          <div class="field"><label for="qz-close">يغلق في *</label>
            <input id="qz-close" required type="datetime-local"
              value="${toLocalInput(quiz?.closeAt || new Date(now + 7 * 24 * 3600e3).toISOString())}"></div>
          <div class="field"><label for="qz-duration">المدة بالدقائق *</label>
            <input id="qz-duration" required type="number" min="1" max="1440" step="1"
              value="${quiz?.durationMinutes ?? 30}" ${locked ? 'disabled' : ''}></div>
          <div class="field"><label for="qz-attempts">المحاولات المسموحة</label>
            <select id="qz-attempts" ${locked ? 'disabled' : ''}>
              ${[1, 2, 3, 4, 5, 0].map((n) => `<option value="${n}" ${(quiz?.attemptsAllowed ?? 1) === n ? 'selected' : ''}>${n === 0 ? 'غير محدودة' : n}</option>`).join('')}
            </select><span class="hint">تُحتسب أفضل محاولة في دفتر العلامات.</span></div>
          <div class="field"><label for="qz-policy">إظهار النتائج</label>
            <select id="qz-policy">${Object.entries(RESULTS_POLICY_LABEL)
              .map(([value, label]) => `<option value="${value}" ${(quiz?.resultsPolicy || 'immediate') === value ? 'selected' : ''}>${label}</option>`).join('')}
            </select></div>
        </div>
        <div class="form-grid">
          <label class="check-row"><input type="checkbox" id="qz-shuffle-q" ${quiz?.shuffleQuestions ? 'checked' : ''} ${locked ? 'disabled' : ''}>
            خلط ترتيب الأسئلة لكل طالب</label>
          <label class="check-row"><input type="checkbox" id="qz-shuffle-c" ${quiz?.shuffleChoices ? 'checked' : ''} ${locked ? 'disabled' : ''}>
            خلط ترتيب الخيارات لكل طالب</label>
          ${quiz && quiz.resultsPolicy === 'hidden' ? `<label class="check-row">
            <input type="checkbox" id="qz-release" ${quiz.resultsReleased ? 'checked' : ''}>
            نشر النتائج للطلاب الآن</label>` : ''}
        </div>
        <h3>الأسئلة الثابتة وخانات السحب العشوائي <span class="logo-sub" id="builder-total"></span></h3>
        <div id="builder-questions"></div>
        <div id="builder-random-slots"></div>
        ${locked ? '' : `<div class="row-actions">
          <button type="button" class="btn btn-ghost" data-action="builder-add-question">➕ إضافة سؤال</button>
          <button type="button" class="btn btn-ghost" data-action="builder-add-slot">🎲 إضافة خانة سحب عشوائي من البنك</button>
          <a class="btn btn-ghost" href="#/course/${courseId}/qbank">🗂️ إدارة بنك الأسئلة</a>
        </div>
        ${builderBank && builderBank.questions.length ? `<details class="panel" style="margin-top:.8rem">
          <summary><strong>إضافة أسئلة ثابتة من بنك الأسئلة</strong>
            <span class="logo-sub">(تُنسخ نسخة مجمّدة إلى الاختبار)</span></summary>
          <div class="item-list" style="margin-top:.6rem">${builderBank.questions.map((q) => `
            <label class="item-card check-row" style="align-items:flex-start">
              <input type="checkbox" class="bank-pick" value="${q.id}">
              <span><strong>${esc(q.text)}</strong><br>
              <span class="logo-sub">${QUESTION_TYPES[q.type]} · ${DIFFICULTY_LABEL[q.difficulty]} ·
              ${esc(q.categoryName)} · ${q.points} علامة</span></span>
            </label>`).join('')}</div>
          <div class="row-actions"><button type="button" class="btn btn-primary btn-small"
            data-action="builder-add-from-bank">إضافة المختارة إلى الاختبار</button></div>
        </details>` : `<p class="hint">بنك أسئلة هذا المقرر فارغ. أضف أسئلة من
          <a href="#/course/${courseId}/qbank">بنك الأسئلة</a> لتسحب منها عشوائياً أو تضيفها ثابتة.</p>`}`}
        <div class="row-actions" style="margin-top:1rem">
          ${locked
            ? '<button type="submit" class="btn btn-primary" data-save-status="keep">حفظ التمديد/سياسة النتائج</button>'
            : `<button type="submit" class="btn btn-ghost" data-save-status="draft">حفظ كمسودة</button>
               <button type="submit" class="btn btn-primary" data-save-status="published">حفظ ونشر للطلاب</button>`}
          <a class="btn btn-ghost" href="#/course/${courseId}">عودة إلى المقرر</a>
        </div>
      </form></section>`;
    renderBuilderQuestions(locked);
    renderRandomSlots(locked);
  }
  function attemptResultHtml(result, quiz) {
    if (!result || result.status !== 'submitted') return '';
    if (result.withheld) {
      return `<div class="alert alert-info">تم استلام محاولتك${result.autoSubmitted ? ' تلقائياً عند انتهاء الوقت' : ''}.
        ${quiz.resultsPolicy === 'after_close'
          ? `ستظهر نتيجتك والإجابات الصحيحة بعد إغلاق الاختبار (${fmtDate(quiz.closeAt)}).`
          : 'النتيجة مخفية حالياً وستظهر عندما ينشرها الدكتور.'}
        ${result.pendingManual ? '<br>فيه سؤال مقال بانتظار تصحيح الدكتور.' : ''}</div>`;
    }
    const questions = (result.questions || []).map((q, index) => {
      const picked = q.type === 'multi' ? (q.answer.choiceIds || [])
        : q.answer.choiceId ? [q.answer.choiceId] : [];
      const choices = q.choices.length ? `<ul class="result-choices">${q.choices.map((c) => `
        <li class="${c.correct ? 'choice-right' : picked.includes(c.id) ? 'choice-wrong' : ''}">
          ${c.correct ? '✅' : picked.includes(c.id) ? '❌' : '•'} ${esc(c.text)}
          ${picked.includes(c.id) ? '<span class="logo-sub">(اختيارك)</span>' : ''}</li>`).join('')}</ul>` : '';
      return `<div class="item-card">
        <h4>${index + 1}. ${esc(q.text)}
          ${q.source === 'random' ? `<span class="badge badge-draft">🎲 سحب عشوائي${q.categoryName ? ` من «${esc(q.categoryName)}»` : ''}</span>` : ''}</h4>
        <div class="course-meta"><span>${QUESTION_TYPES[q.type]}</span>
        <span>علامتك: <strong>${q.score === null ? 'بانتظار التصحيح' : q.score}</strong> من ${q.points}</span></div>
        ${choices}
        ${q.type === 'short' ? `<p>إجابتك: <strong>${esc(q.answer.text || '—')}</strong>
          <br><span class="logo-sub">الإجابات المقبولة: ${q.acceptedAnswers.map(esc).join(' / ')}</span></p>` : ''}
        ${q.type === 'essay' ? `<div class="submission-text">${esc(q.answer.text || '—')}</div>
          ${q.feedback ? `<p>ملاحظة الدكتور: ${esc(q.feedback)}</p>` : ''}` : ''}
        ${q.explanation ? `<p class="logo-sub">💡 ${esc(q.explanation)}</p>` : ''}
      </div>`;
    }).join('');
    return `<div class="alert ${result.pendingManual ? 'alert-warn' : 'alert-ok'}">
      ${result.pendingManual
        ? 'سُلّمت محاولتك، وفيها سؤال مقال بانتظار تصحيح الدكتور؛ ستظهر العلامة النهائية بعد تصحيحه.'
        : `علامتك النهائية: <strong>${result.totalScore} من ${result.totalPoints}</strong>`}
      ${result.autoSubmitted ? '<br>سُلّمت تلقائياً عند انتهاء الوقت بما حفظته.' : ''}
      <br><span class="logo-sub">وقت التسليم: ${fmtDate(result.submittedAt)}</span></div>
      <div class="item-list">${questions}</div>`;
  }
  async function renderQuizDetail(quizId) {
    const data = await api('GET', `/api/lms/quizzes/${quizId}`);
    const q = data.quiz;
    currentCourseId = q.courseId;
    setTitle(q.title, 'courses');
    let html = `<div class="course-head"><h2>🧪 ${esc(q.title)}</h2>
      ${q.description ? `<p>${esc(q.description)}</p>` : ''}
      <div class="course-meta"><span>${quizStateLabel(q)}</span>
      <span>⏱️ المدة: ${q.durationMinutes} دقيقة</span>
      <span>الأسئلة: ${q.questionCount} · العلامة الكاملة: ${q.totalPoints}</span>
      <span>${RESULTS_POLICY_LABEL[q.resultsPolicy]}</span></div>
      <div class="row-actions" style="margin-top:.7rem">
        <a class="btn btn-ghost btn-small" href="#/course/${q.courseId}">عودة إلى المقرر</a></div></div>`;
    if (me.role === 'student') {
      const canStart = q.state === 'open' && !q.inProgressAttemptId
        && (q.attemptsAllowed === 0 || q.attemptsUsed < q.attemptsAllowed);
      html += `<section class="panel"><h2>محاولاتي</h2>
        <p>المحاولات المستعملة: ${q.attemptsUsed}${q.attemptsAllowed ? ` من ${q.attemptsAllowed}` : ' (غير محدودة)'}
        ${q.bestScore !== null ? ` · أفضل علامة: <strong>${q.bestScore} من ${q.totalPoints}</strong>` : ''}</p>
        ${q.inProgressAttemptId
          ? `<div class="alert alert-warn">عندك محاولة جارية. عد إليها قبل انتهاء وقتها؛ إجاباتك المحفوظة بانتظارك.</div>
             <a class="btn btn-primary" href="#/attempt/${q.inProgressAttemptId}">متابعة المحاولة الجارية</a>`
          : canStart
            ? `<button type="button" class="btn btn-primary" data-action="start-attempt" data-id="${q.id}">▶️ بدء المحاولة</button>
               <p class="hint">يبدأ العدّاد فور البدء (${q.durationMinutes} دقيقة) ويُسلَّم تلقائياً عند انتهائه.
               تُحفظ إجاباتك تلقائياً أثناء الحل.</p>`
            : `<div class="empty">${q.state === 'upcoming' ? `لم يفتح الاختبار بعد. يفتح في ${fmtDate(q.openAt)}.`
                : q.state === 'closed' ? 'أُغلق هذا الاختبار.'
                : 'استنفدت محاولاتك المسموحة في هذا الاختبار.'}</div>`}
      </section>`;
      if (data.myAttempts && data.myAttempts.length) {
        html += data.myAttempts.map((attempt, index) => `<section class="panel">
          <h2>نتيجة المحاولة ${index + 1}</h2>${attemptResultHtml(attempt, q)}</section>`).join('');
      }
    } else {
      html += `<section class="panel"><h2>إدارة الاختبار</h2>
        <div class="course-meta"><span>المحاولات: ${q.attemptCount}</span>
        <span>المسلّمة: ${q.submittedCount}</span>
        <span>بانتظار تصحيح المقال: ${q.pendingEssayCount}</span></div>
        <div class="row-actions" style="margin-top:.8rem">
          <a class="btn btn-primary btn-small" href="#/quiz/${q.id}/results">النتائج والإحصائيات</a>
          ${me.role === 'teacher' ? `
            <a class="btn btn-ghost btn-small" href="#/quiz/${q.id}/edit">تعديل الاختبار والأسئلة</a>
            <button type="button" class="btn btn-ghost btn-small" data-action="preview-quiz" data-id="${q.id}">👁️ معاينة كطالب</button>
            <button type="button" class="btn btn-ghost btn-small" data-action="duplicate-quiz" data-id="${q.id}">نسخ الاختبار</button>
            <button type="button" class="btn btn-ghost btn-small" data-action="copy-quiz-to-bank" data-id="${q.id}">🗂️ نسخ أسئلته إلى البنك</button>
            <a class="btn btn-ghost btn-small" href="#/course/${q.courseId}/qbank">🗂️ بنك الأسئلة</a>
            ${q.resultsPolicy === 'hidden' && !q.resultsReleased
              ? `<button type="button" class="btn btn-primary btn-small" data-action="release-results" data-id="${q.id}">نشر النتائج للطلاب</button>` : ''}
            <button type="button" class="btn btn-danger btn-small" data-action="delete-quiz" data-id="${q.id}">
              ${q.attemptCount ? 'أرشفة الاختبار' : 'حذف الاختبار'}</button>`
          : '<span class="logo-sub">الأدمن للاطّلاع فقط؛ التعديل والتصحيح للدكتور.</span>'}
        </div>
        <div id="quiz-preview"></div>
      </section>
      ${(q.randomSlots || []).length ? `<section class="panel"><h2>🎲 خانات السحب العشوائي</h2>
        <div class="item-list">${q.randomSlots.map((slot) => `<div class="item-card">
          <strong>اسحب ${slot.count} سؤال من «${esc(slot.categoryName)}»</strong>
          <div class="course-meta">
            ${slot.difficulty ? `<span>الصعوبة: ${DIFFICULTY_LABEL[slot.difficulty]}</span>` : ''}
            ${slot.type ? `<span>النوع: ${QUESTION_TYPES[slot.type]}</span>` : ''}
            <span>${slot.points} علامة لكل سؤال</span>
            <span>المجموعة المجمّدة عند النشر: ${slot.poolSize ?? '—'} سؤال مؤهل</span>
            ${slot.noRandomness ? '<span>⚠️ المجموعة تساوي المطلوب؛ لا عشوائية حقيقية</span>' : ''}
          </div></div>`).join('')}</div>
        <p class="logo-sub">يُسحب لكل طالب عند بدء محاولته وتُجمَّد أسئلته داخل محاولته.</p></section>` : ''}
      <section class="panel"><h2>الأسئلة الثابتة (${q.questions.length})</h2>
        <div class="item-list">${q.questions.map((question, index) => `<div class="item-card">
          <h4>${index + 1}. ${esc(question.text)}</h4>
          <div class="course-meta"><span>${QUESTION_TYPES[question.type]}</span><span>${question.points} علامة</span></div>
          ${question.choices.length ? `<ul class="result-choices">${question.choices.map((c) =>
            `<li class="${c.correct ? 'choice-right' : ''}">${c.correct ? '✅' : '•'} ${esc(c.text)}</li>`).join('')}</ul>` : ''}
          ${question.type === 'short' ? `<p class="logo-sub">الإجابات المقبولة: ${question.acceptedAnswers.map(esc).join(' / ')}</p>` : ''}
          ${question.explanation ? `<p class="logo-sub">💡 ${esc(question.explanation)}</p>` : ''}
        </div>`).join('')}</div></section>`;
    }
    view.innerHTML = html;
  }
  function attemptQuestionHtml(question, index, answer = {}) {
    let control = '';
    if (question.type === 'single' || question.type === 'true_false') {
      control = question.choices.map((choice) => `<label class="answer-choice">
        <input type="radio" name="answer-${question.id}" value="${choice.id}"
          ${answer.choiceId === choice.id ? 'checked' : ''}> <span>${esc(choice.text)}</span></label>`).join('');
    } else if (question.type === 'multi') {
      control = question.choices.map((choice) => `<label class="answer-choice">
        <input type="checkbox" name="answer-${question.id}" value="${choice.id}"
          ${(answer.choiceIds || []).includes(choice.id) ? 'checked' : ''}> <span>${esc(choice.text)}</span></label>`).join('')
        + '<p class="hint">اختر كل الإجابات الصحيحة. التصحيح تناسبي مع خصم الاختيارات الخاطئة.</p>';
    } else if (question.type === 'short') {
      control = `<input type="text" name="answer-${question.id}" maxlength="1000"
        value="${esc(answer.text || '')}" placeholder="اكتب إجابة قصيرة" autocomplete="off">`;
    } else {
      control = `<textarea name="answer-${question.id}" maxlength="20000"
        placeholder="اكتب إجابتك هنا…">${esc(answer.text || '')}</textarea>`;
    }
    return `<fieldset class="attempt-question" id="attempt-q-${question.id}" data-question="${question.id}" data-type="${question.type}">
      <legend>السؤال ${index + 1} من ${attemptState.questions.length} · ${question.points} علامة</legend>
      <p class="attempt-question-text">${esc(question.text)}</p>
      <div class="answer-controls">${control}</div>
      <div class="row-actions">
        <button type="button" class="btn btn-ghost btn-small" data-action="flag-question" data-id="${question.id}"
          aria-pressed="${answer.flagged ? 'true' : 'false'}">${answer.flagged ? '🚩 معلَّم للمراجعة' : '🏳️ تعليم للمراجعة'}</button>
        <span class="logo-sub save-state" data-save-state="${question.id}"></span>
      </div>
    </fieldset>`;
  }
  function readAttemptAnswer(questionId) {
    const box = document.querySelector(`.attempt-question[data-question="${questionId}"]`);
    const question = attemptState.questions.find((q) => q.id === questionId);
    const flagged = attemptState.answers[questionId]?.flagged === true;
    if (question.type === 'single' || question.type === 'true_false') {
      return {questionId, flagged, choiceId: box.querySelector('input:checked')?.value || null};
    }
    if (question.type === 'multi') {
      return {questionId, flagged, choiceIds: [...box.querySelectorAll('input:checked')].map((i) => i.value)};
    }
    return {questionId, flagged, text: box.querySelector('textarea, input').value};
  }
  function isAnswered(question, answer) {
    if (!answer) return false;
    if (question.type === 'single' || question.type === 'true_false') return Boolean(answer.choiceId);
    if (question.type === 'multi') return (answer.choiceIds || []).length > 0;
    return Boolean((answer.text || '').trim());
  }
  function refreshNavigator() {
    document.querySelectorAll('[data-nav-question]').forEach((chip) => {
      const question = attemptState.questions.find((q) => q.id === chip.dataset.navQuestion);
      const answer = attemptState.answers[question.id];
      chip.classList.toggle('nav-answered', isAnswered(question, answer));
      chip.classList.toggle('nav-flagged', answer?.flagged === true);
    });
  }
  const saveTimers = {};
  function scheduleSave(questionId) {
    const state = document.querySelector(`[data-save-state="${questionId}"]`);
    if (state) state.textContent = 'جارٍ الحفظ…';
    clearTimeout(saveTimers[questionId]);
    saveTimers[questionId] = setTimeout(async () => {
      try {
        const answer = readAttemptAnswer(questionId);
        attemptState.answers[questionId] = answer;
        const data = await api('POST', `/api/lms/attempts/${attemptState.attempt.id}/answers`, answer);
        attemptState.remainingSeconds = data.remainingSeconds;
        if (state) state.textContent = '✓ حُفظ تلقائياً';
        refreshNavigator();
      } catch (err) {
        if (state) state.textContent = '⚠️ لم يُحفظ';
        fail(err);
        if (/انتهى وقت|سُلّمت/.test(err.message)) renderAttempt(attemptState.attempt.id).catch(fail);
      }
    }, 500);
  }
  async function renderAttempt(attemptId) {
    const data = await api('GET', `/api/lms/attempts/${attemptId}`);
    if (data.result) {
      attemptState = null;
      setTitle(data.quiz.title, 'courses');
      view.innerHTML = `<section class="panel"><h2>🧪 ${esc(data.quiz.title)}</h2>
        ${attemptResultHtml(data.result, data.quiz)}
        <div class="row-actions"><a class="btn btn-primary" href="#/quiz/${data.quiz.id}">عودة إلى الاختبار</a>
        <a class="btn btn-ghost" href="#/course/${data.quiz.courseId}">عودة إلى المقرر</a></div></section>`;
      return;
    }
    attemptState = {...data, remainingSeconds: data.attempt.remainingSeconds};
    currentCourseId = data.quiz.courseId;
    setTitle(data.quiz.title, 'courses');
    view.innerHTML = `<section class="panel attempt-shell">
      <div class="attempt-head">
        <div><h2>🧪 ${esc(data.quiz.title)}</h2>
        ${data.quiz.description ? `<p>${esc(data.quiz.description)}</p>` : ''}
        <p class="logo-sub">تُحفظ إجاباتك تلقائياً. يُسلَّم الاختبار تلقائياً عند انتهاء الوقت.</p></div>
        <div class="attempt-timer" role="timer" aria-label="الوقت المتبقي">
          <span class="logo-sub">الوقت المتبقي</span><strong id="attempt-countdown">--:--</strong></div>
      </div>
      <nav class="question-nav" aria-label="التنقل بين الأسئلة">${data.questions.map((q, index) =>
        `<button type="button" class="question-chip" data-nav-question="${q.id}"
          data-action="goto-question">${index + 1}</button>`).join('')}</nav>
      <p class="logo-sub">الأخضر = أُجيب عنه، 🚩 = معلَّم للمراجعة.</p>
      <form id="attempt-form">${data.questions.map((q, index) =>
        attemptQuestionHtml(q, index, data.answers[q.id] || {})).join('')}
        <div class="row-actions" style="margin-top:1rem">
          <button type="submit" class="btn btn-primary">تسليم الاختبار نهائياً</button>
          <span class="logo-sub" id="attempt-unanswered"></span>
        </div>
      </form></section>`;
    refreshNavigator();
    const updateCountdown = () => {
      const el = document.getElementById('attempt-countdown');
      if (!el || !attemptState) { clearInterval(attemptTimer); return; }
      const seconds = Math.max(0, attemptState.remainingSeconds);
      const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
      const ss = String(seconds % 60).padStart(2, '0');
      el.textContent = `${mm}:${ss}`;
      el.parentElement.classList.toggle('timer-urgent', seconds <= 300);
      if (seconds <= 0) {
        clearInterval(attemptTimer);
        api('POST', `/api/lms/attempts/${attemptId}/submit`, {})
          .then(() => renderAttempt(attemptId)).catch(fail);
        return;
      }
      attemptState.remainingSeconds -= 1;
    };
    clearInterval(attemptTimer);
    updateCountdown();
    attemptTimer = setInterval(updateCountdown, 1000);
  }
  async function renderQuizResults(quizId) {
    const data = await api('GET', `/api/lms/quizzes/${quizId}/results`);
    const q = data.quiz;
    currentCourseId = q.courseId;
    setTitle(`نتائج: ${q.title}`, 'courses');
    const s = data.stats;
    view.innerHTML = `<section class="panel"><h2>📊 نتائج «${esc(q.title)}»</h2>
      <div class="stat-grid">
        ${[[s.submitted, 'محاولات مسلّمة'], [s.studentsAttempted, 'طلاب حاولوا'],
           [s.inProgress, 'محاولات جارية'], [s.averageScore ?? '—', `متوسط العلامة من ${s.totalPoints}`],
           [s.pendingEssayCount, 'بانتظار تصحيح المقال']]
          .map(([n, l]) => `<div class="stat-card"><div class="num">${n}</div><div class="label">${l}</div></div>`).join('')}
      </div>
      <div class="row-actions">
        <a class="btn btn-ghost btn-small" href="/api/lms/quizzes/${q.id}/results.csv">⬇️ تصدير النتائج CSV (Excel)</a>
        <a class="btn btn-ghost btn-small" href="#/quiz/${q.id}">عودة إلى الاختبار</a>
        ${me.role === 'teacher' && q.resultsPolicy === 'hidden' && !q.resultsReleased
          ? `<button type="button" class="btn btn-primary btn-small" data-action="release-results" data-id="${q.id}">نشر النتائج للطلاب</button>` : ''}
      </div>
      <h3>الطلاب (أفضل محاولة)</h3>
      ${data.students.length ? `<div class="table-wrap"><table>
        <thead><tr><th>الطالب</th><th>المحاولات</th><th>أفضل علامة</th><th>الحالة</th><th>آخر تسليم</th></tr></thead>
        <tbody>${data.students.map((row) => `<tr>
          <td><strong>${esc(row.student.name)}</strong><br><bdi dir="ltr" class="logo-sub">${esc(row.student.username || '')}</bdi></td>
          <td class="num">${row.attemptsUsed}</td>
          <td class="num">${row.bestScore === null ? '—' : `${row.bestScore} / ${s.totalPoints}`}</td>
          <td>${row.pendingManual ? 'بانتظار تصحيح المقال' : row.inProgress ? 'محاولة جارية' : 'مكتمل'}</td>
          <td>${fmtDate(row.lastSubmittedAt)}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">لا محاولات بعد.</div>'}
      <h3>إحصائيات الأسئلة</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>السؤال</th><th>النوع</th><th>ظهر في محاولات</th><th>أجاب عنه</th><th>نسبة العلامة الكاملة</th><th>متوسط العلامة</th><th>المتوسط %</th></tr></thead>
        <tbody>${data.questionStats.map((row, index) => `<tr>
          <td>${index + 1}. ${esc(row.text)}
            ${row.source === 'random' ? `<span class="badge badge-draft">🎲 عشوائي${row.categoryName ? ` · ${esc(row.categoryName)}` : ''}</span>` : ''}</td>
          <td>${QUESTION_TYPES[row.type]}</td>
          <td class="num">${row.drawnCount ?? row.answeredCount}</td>
          <td class="num">${row.answeredCount}</td>
          <td class="num">${row.percentFullCredit === null ? '— (يدوي)' : `${row.percentFullCredit}%`}</td>
          <td class="num">${row.averageScore === null ? '—' : `${row.averageScore} / ${row.points}`}</td>
          <td class="num">${row.averagePercent === null || row.averagePercent === undefined ? '—' : `${row.averagePercent}%`}</td></tr>`).join('')}
        </tbody></table></div>
    </section>
    <section class="panel"><h2>المحاولات بالتفصيل</h2>
      ${data.attempts.length ? data.attempts.map((attempt) => `<div class="item-card">
        <h4>${esc(attempt.student.name)} <bdi dir="ltr" class="logo-sub">${esc(attempt.student.username || '')}</bdi></h4>
        <div class="course-meta"><span>بدأ ${fmtDate(attempt.startedAt)}</span>
        <span>${attempt.status === 'submitted' ? `سلّم ${fmtDate(attempt.submittedAt)}${attempt.autoSubmitted ? ' (تلقائياً)' : ''}` : 'جارية الآن'}</span>
        ${attempt.timeTakenSeconds !== null && attempt.timeTakenSeconds !== undefined
          ? `<span>المدة المستغرقة: ${Math.floor(attempt.timeTakenSeconds / 60)} دقيقة و${attempt.timeTakenSeconds % 60} ثانية</span>` : ''}</div>
        ${attempt.status === 'submitted' ? attemptResultHtml(attempt, q) : '<p class="logo-sub">المحاولة جارية ولم تُسلَّم بعد.</p>'}
        ${['teacher', 'assistant'].includes(me.role) && attempt.status === 'submitted'
          ? (attempt.questions || []).filter((question) => question.type === 'essay').map((question) => `
            <form class="essay-grade-form" data-attempt="${attempt.id}" data-question="${question.id}">
              <h4>تصحيح سؤال المقال: ${esc(question.text)}</h4>
              <div class="form-grid">
                <div class="field"><label>العلامة (من ${question.points})</label>
                <input name="score" required type="number" min="0" max="${question.points}" step="0.25"
                  value="${question.score === null ? '' : question.score}"></div>
                <div class="field"><label>تغذية راجعة</label>
                <input name="feedback" maxlength="2000" value="${esc(question.feedback || '')}"></div>
              </div>
              <button type="submit" class="btn btn-primary btn-small">${question.score === null ? 'حفظ علامة المقال' : 'تعديل علامة المقال'}</button>
            </form>`).join('') : ''}
      </div>`).join('') : '<div class="empty">لا محاولات بعد.</div>'}
    </section>`;
  }


  // ---------- weekly timetable (phase 5) ----------
  async function renderTimetable() {
    setTitle(me.role === 'admin' ? 'الجدول العام' : 'جدولي', 'timetable');
    const isAdmin = me.role === 'admin';
    view.innerHTML = `
      <div class="row-actions">
        <a class="btn btn-primary" href="/api/lms/timetable.ics">⬇️ تنزيل تقويم .ics</a>
        <button type="button" class="btn btn-ghost" id="print-timetable">🖨️ طباعة الجدول</button>
      </div>
      <p class="logo-sub">المواعيد أسبوعية متكررة. ملف .ics يولّد أحداثاً أسبوعية لستة عشر أسبوعاً من اليوم.</p>
      ${isAdmin ? `<form id="timetable-filters" class="toolbar">
        <div class="field"><label for="tt-q">بحث بالمقرر أو الشعبة</label>
        <input id="tt-q" type="search" placeholder="CS 201"></div>
        <div class="field" style="flex:0 1 11rem"><label for="tt-day">اليوم</label>
        <select id="tt-day"><option value="">كل الأيام</option>
        ${DAY_NAMES.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></div>
        <div class="field" style="flex:0 1 14rem"><label for="tt-course">المقرر</label>
        <select id="tt-course"><option value="">كل المقررات</option></select></div>
        <div class="field" style="flex:0 1 14rem"><label for="tt-teacher">الدكتور</label>
        <select id="tt-teacher"><option value="">كل الدكاترة</option></select></div>
        <div class="field" style="flex:0 1 12rem"><label for="tt-room">القاعة</label>
        <select id="tt-room"><option value="">كل القاعات</option></select></div>
      </form>` : ''}
      <div id="timetable-results"><div class="empty">جارٍ التحميل…</div></div>`;
    document.getElementById('print-timetable')
      .addEventListener('click', () => window.print());
    const load = async () => {
      const params = new URLSearchParams();
      if (isAdmin) {
        params.set('q', document.getElementById('tt-q').value.trim());
        params.set('day', document.getElementById('tt-day').value);
        params.set('courseId', document.getElementById('tt-course').value);
        params.set('teacherId', document.getElementById('tt-teacher').value);
        params.set('room', document.getElementById('tt-room').value);
      }
      const data = await api('GET', `/api/lms/timetable?${params}`);
      if (isAdmin) {
        const fill = (id, items, label) => {
          const select = document.getElementById(id);
          const current = select.value;
          select.innerHTML = `<option value="">${label}</option>`
            + items.map((x) => `<option value="${esc(x.value)}">${esc(x.label)}</option>`).join('');
          select.value = current;
        };
        fill('tt-course', (data.courses || []).map((c) => ({value: c.id, label: `${c.code} — ${c.titleAr}`})), 'كل المقررات');
        fill('tt-teacher', (data.teachers || []).map((t) => ({value: t.id, label: t.name})), 'كل الدكاترة');
        fill('tt-room', (data.rooms || []).map((r) => ({value: r, label: r})), 'كل القاعات');
      }
      const box = document.getElementById('timetable-results');
      if (!data.meetings.length) {
        box.innerHTML = `<div class="empty"><p><strong>لا مواعيد محاضرات ${isAdmin ? 'مطابقة' : 'في جدولك'} بعد.</strong></p>
          <p>${me.role === 'student'
            ? 'عندما يسجّلك الأدمن في شُعب لها مواعيد ستظهر هنا.'
            : me.role === 'teacher'
              ? 'عندما يسند إليك الأدمن شُعباً لها مواعيد ستظهر هنا.'
              : 'أنشئ شُعباً وأضف مواعيدها الأسبوعية من صفحات المقررات.'}</p></div>`;
        return;
      }
      // Sunday-Thursday always; Friday/Saturday only when meetings exist.
      const visibleDays = data.days.filter((d) => d.day <= 4 || d.entries.length);
      box.innerHTML = `
        ${data.nextLecture ? `<section class="panel"><h2>${data.nextLecture.ongoing ? '🔴 المحاضرة الجارية الآن' : '⏭️ المحاضرة التالية'}</h2>
          ${lectureEntryHtml(data.nextLecture)}</section>` : ''}
        <p class="logo-sub">بتوقيت ${esc(data.timezone)}.</p>
        <div class="timetable-grid" role="table" aria-label="الجدول الأسبوعي">
          ${visibleDays.map((d) => `<section class="timetable-day ${d.isToday ? 'day-today' : ''}">
            <h3>${esc(d.name)}${d.isToday ? ' <span class="badge badge-published">اليوم</span>' : ''}</h3>
            ${d.entries.length
              ? d.entries.map(lectureEntryHtml).join('')
              : '<div class="empty">يوم حر — لا محاضرات.</div>'}
          </section>`).join('')}
        </div>`;
    };
    if (isAdmin) {
      let timer;
      document.getElementById('tt-q').addEventListener('input', () => {
        clearTimeout(timer); timer = setTimeout(() => load().catch(fail), 250);
      });
      for (const id of ['tt-day', 'tt-course', 'tt-teacher', 'tt-room']) {
        document.getElementById(id).addEventListener('change', () => load().catch(fail));
      }
    }
    await load();
  }

  // ---------- events ----------
  view.addEventListener('submit', async (event) => {
    const form = event.target;
    event.preventDefault();
    clearFail();
    try {
      if (form.id === 'message-form') {
        const body = document.getElementById('message-body').value;
        await api('POST', `/api/lms/messages/conversations/${form.dataset.conversation}/messages`, {body});
        await renderMessages(form.dataset.conversation);
      } else if (form.id === 'prefs-form') {
        const muted = Object.keys(CATEGORY_LABEL).filter((category) => {
          const box = form.elements[`pref-${category}`];
          return box && !box.disabled && !box.checked;
        });
        await api('PUT', '/api/lms/notification-preferences', {muted});
        toast('تم حفظ إعدادات الإشعارات.');
      } else if (form.id === 'course-broadcast-form') {
        const sectionId = document.getElementById('cb-section').value || undefined;
        const body = document.getElementById('cb-body').value;
        const countText = document.getElementById('cb-section')
          .selectedOptions[0]?.dataset.count || '';
        if (!confirm(`إرسال هذه الرسالة إلى ${countText} طالباً؟ ستصل كل طالب في محادثته الخاصة معك، وردودهم خاصة بك.`)) return;
        const data = await api('POST', `/api/lms/courses/${currentCourseId}/message-students`,
          {sectionId, body});
        toast(`تم إرسال الرسالة إلى ${data.delivered} طالباً.`);
        await renderCourse(currentCourseId);
      } else if (form.id === 'create-course-form') {
        const capacity = document.getElementById('nc-section-capacity').value;
        const {course} = await api('POST', '/api/lms/courses', {
          ...readCourseForm('nc'),
          section: {
            name: document.getElementById('nc-section-name').value || 'شعبة 1',
            capacity: capacity === '' ? null : Number(capacity),
            room: document.getElementById('nc-section-room').value,
          },
        });
        toast('تم إنشاء المقرر. أسند إليه دكتوراً وسجّل الطلاب الآن.');
        location.hash = `#/course/${course.id}`;
      } else if (form.id === 'edit-course-form') {
        await api('PATCH', `/api/lms/courses/${currentCourseId}`, readCourseForm('ec'));
        toast('تم حفظ تعديلات المقرر.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'assign-teacher-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/teachers`, {
          username: document.getElementById('at-username').value,
          sectionId: document.getElementById('at-section').value || undefined,
          overrideConflicts: document.getElementById('at-override').checked,
        });
        toast('تم إسناد الدكتور إلى المقرر.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'enroll-form') {
        const {report} = await api('POST', `/api/lms/courses/${currentCourseId}/enroll`, {
          usernames: document.getElementById('en-usernames').value,
          sectionId: document.getElementById('en-section').value || undefined,
          overrideConflicts: document.getElementById('en-override')?.checked === true,
        });
        await renderCourse(currentCourseId);
        document.getElementById('enroll-report').innerHTML = enrollReportHtml(report);
        document.getElementById('sec-manage').scrollIntoView();
        toast('اكتمل تسجيل الطلاب. راجع التقرير.');
      } else if (form.id === 'create-section-form') {
        const capacity = document.getElementById('cs-capacity').value;
        const teacher = document.getElementById('cs-teacher').value.trim();
        await api('POST', `/api/lms/courses/${currentCourseId}/sections`, {
          name: document.getElementById('cs-name').value,
          capacity: capacity === '' ? null : Number(capacity),
          room: document.getElementById('cs-room').value,
          teacherUsernames: teacher ? [teacher] : [],
        });
        toast('تم إنشاء الشعبة. أضف مواعيدها من «إدارة الشعبة».');
        await renderCourse(currentCourseId);
      } else if (form.classList.contains('edit-section-form')) {
        const capacity = form.elements.capacity.value;
        await api('PATCH', `/api/lms/sections/${form.dataset.section}`, {
          name: form.elements.name.value,
          capacity: capacity === '' ? null : Number(capacity),
          room: form.elements.room.value,
          notes: form.elements.notes.value,
        });
        toast('تم حفظ تعديلات الشعبة.');
        await renderCourse(currentCourseId);
      } else if (form.classList.contains('assign-section-teacher-form')) {
        await api('POST', `/api/lms/sections/${form.dataset.section}/teachers`, {
          username: form.elements.username.value,
          overrideConflicts: form.elements.overrideConflicts.checked,
        });
        toast('تم إسناد الدكتور إلى الشعبة.');
        await renderCourse(currentCourseId);
      } else if (form.classList.contains('assign-section-assistant-form')) {
        await api('POST', `/api/lms/sections/${form.dataset.section}/assistants`, {
          username: form.elements.username.value,
        });
        toast('تم إسناد مساعد المدرّس إلى الشعبة.');
        await renderCourse(currentCourseId);
      } else if (form.classList.contains('add-meeting-form')) {
        await api('POST', `/api/lms/sections/${form.dataset.section}/meetings`, {
          day: Number(form.elements.day.value),
          start: form.elements.start.value,
          end: form.elements.end.value,
          type: form.elements.type.value,
          room: form.elements.room.value,
          onlineUrl: form.elements.onlineUrl.value,
          overrideConflicts: form.elements.overrideConflicts.checked,
        });
        toast('تمت إضافة الموعد الأسبوعي.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'lecture-upload-form') {
        const fileInput = document.getElementById('lf-file');
        const file = fileInput.files[0] || form._droppedFile;
        if (!file) throw new Error('اختر ملفاً أو اسحبه إلى منطقة الرفع أولاً.');
        checkFile(file, currentFileLimits.lectureMaxBytes);
        const lectureTitle = document.getElementById('lf-title').value;
        const lectureDescription = document.getElementById('lf-description').value;
        const wrap = form.querySelector('.progress-wrap');
        const bar = form.querySelector('.upload-progress');
        const label = form.querySelector('.progress-label');
        if (wrap) wrap.hidden = false;
        await uploadFile(`/api/lms/courses/${currentCourseId}/files`, file, {
          title: lectureTitle, description: lectureDescription,
          onProgress: (ratio) => {
            if (bar) bar.value = ratio;
            if (label) label.textContent = `جارٍ رفع الملف… ${Math.round(ratio * 100)}%`;
          },
        });
        toast('تم رفع المحاضرة/الملف بنجاح.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'announcement-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/announcements`, {
          title: document.getElementById('an-title').value,
          body: document.getElementById('an-body').value,
        });
        toast('تم نشر الإعلان.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'resource-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/resources`, {
          title: document.getElementById('rs-title').value,
          url: document.getElementById('rs-url').value,
          description: document.getElementById('rs-description').value,
        });
        toast('تمت إضافة المصدر.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'assignment-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/assignments`, {
          title: document.getElementById('as-title').value,
          instructions: document.getElementById('as-instructions').value,
          dueAt: new Date(document.getElementById('as-due').value).toISOString(),
          maxScore: Number(document.getElementById('as-max').value),
          status: document.getElementById('as-status').value,
        });
        toast('تم إنشاء الواجب.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'grade-item-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/grade-items`, {
          title: document.getElementById('gi-title').value,
          maxScore: Number(document.getElementById('gi-max').value),
        });
        toast('تمت إضافة بند العلامات.');
        await renderCourse(currentCourseId);
      } else if (form.classList.contains('submit-form')) {
        const assignmentId = form.dataset.assignment;
        const text = document.getElementById(`submit-${assignmentId}`).value;
        const fileInput = document.getElementById(`submit-file-${assignmentId}`);
        const file = fileInput && fileInput.files[0];
        if (!text.trim() && !file) {
          throw new Error('اكتب إجابة نصية أو أرفق ملفاً؛ لا يمكن تسليم واجب فارغ.');
        }
        if (file) checkFile(file, currentFileLimits.submissionMaxBytes);
        // Text first (when present), then the attachment. A file-only
        // submission is created by the upload itself.
        if (text.trim()) {
          await api('POST', `/api/lms/assignments/${assignmentId}/submit`, {text});
        }
        if (file) {
          const wrap = form.querySelector('.progress-wrap');
          const bar = form.querySelector('.upload-progress');
          const label = form.querySelector('.progress-label');
          if (wrap) wrap.hidden = false;
          await uploadFile(`/api/lms/assignments/${assignmentId}/submission-file`, file, {
            onProgress: (ratio) => {
              if (bar) bar.value = ratio;
              if (label) label.textContent = `جارٍ رفع الملف… ${Math.round(ratio * 100)}%`;
            },
          });
        }
        toast('تم استلام تسليمك بنجاح.');
        await renderCourse(currentCourseId);
      } else if (form.id === 'bank-filters') {
        bankFilters = {
          q: document.getElementById('bf-q').value.trim(),
          categoryId: document.getElementById('bf-category').value,
          type: document.getElementById('bf-type').value,
          difficulty: document.getElementById('bf-difficulty').value,
          tag: document.getElementById('bf-tag').value.trim(),
          ...(document.getElementById('bf-archived').checked ? {includeArchived: '1'} : {}),
        };
        await renderQuestionBank(currentCourseId);
      } else if (form.id === 'bank-category-form') {
        await api('POST', `/api/lms/courses/${currentCourseId}/question-bank/categories`, {
          name: document.getElementById('bc-name').value,
          parentId: document.getElementById('bc-parent').value || null,
        });
        toast('تم إنشاء التصنيف.');
        await renderQuestionBank(currentCourseId);
      } else if (form.id === 'bank-question-form') {
        const [q] = readBuilderQuestions();
        const payload = {
          type: q.type, text: q.text, points: Number(q.points), explanation: q.explanation,
          choices: q.choices, correctIsTrue: q.correctIsTrue, acceptedAnswers: q.acceptedAnswers,
          categoryId: document.getElementById('bq-category').value || null,
          difficulty: document.getElementById('bq-difficulty').value,
          tags: document.getElementById('bq-tags').value,
        };
        const save = (allowDuplicate) => form.dataset.question
          ? api('PATCH', `/api/lms/bank-questions/${form.dataset.question}`, {...payload, allowDuplicate})
          : api('POST', `/api/lms/courses/${form.dataset.course}/question-bank/questions`,
            {...payload, allowDuplicate});
        try {
          await save(false);
        } catch (err) {
          if (!/شبه مطابق/.test(err.message)
            || !confirm(`${err.message}\n\nحفظ السؤال رغم التكرار؟`)) throw err;
          await save(true);
        }
        toast('تم حفظ السؤال في بنك الأسئلة.');
        location.hash = `#/course/${form.dataset.course}/qbank`;
      } else if (form.id === 'bank-import-form') {
        const data = await api('POST', `/api/lms/courses/${currentCourseId}/question-bank/import`, {
          format: document.getElementById('bi-format').value,
          categoryId: document.getElementById('bi-category').value || null,
          duplicateHandling: document.getElementById('bi-duplicates').value,
          text: document.getElementById('bi-text').value,
        });
        document.getElementById('bank-import-report').innerHTML = bankImportReportHtml(data.report);
        toast(`استُورد ${data.report.imported} سؤال إلى البنك.`);
        const reportHtml = document.getElementById('bank-import-report').innerHTML;
        await renderQuestionBank(currentCourseId);
        const box = document.getElementById('bank-import-report');
        if (box) box.innerHTML = reportHtml;
      } else if (form.id === 'quiz-builder-form') {
        const status = event.submitter?.dataset.saveStatus || 'draft';
        if (form.dataset.locked) {
          await api('PATCH', `/api/lms/quizzes/${form.dataset.quiz}`, {
            closeAt: new Date(document.getElementById('qz-close').value).toISOString(),
            resultsPolicy: document.getElementById('qz-policy').value,
            ...(document.getElementById('qz-release')
              ? {resultsReleased: document.getElementById('qz-release').checked} : {}),
          });
          toast('تم حفظ التمديد وسياسة النتائج.');
          location.hash = `#/quiz/${form.dataset.quiz}`;
        } else {
          const questions = readBuilderQuestions().map((q) => ({
            type: q.type, text: q.text, points: Number(q.points), explanation: q.explanation,
            choices: q.choices, correctIsTrue: q.correctIsTrue,
            acceptedAnswers: q.acceptedAnswers,
            ...(q.bankQuestionId ? {bankQuestionId: q.bankQuestionId} : {}),
          }));
          const randomSlots = readRandomSlots().map((slot) => ({
            id: slot.id, categoryId: slot.categoryId, difficulty: slot.difficulty,
            type: slot.type, count: Number(slot.count), points: Number(slot.points),
          }));
          const payload = {
            title: document.getElementById('qz-title').value,
            description: document.getElementById('qz-description').value,
            openAt: new Date(document.getElementById('qz-open').value).toISOString(),
            closeAt: new Date(document.getElementById('qz-close').value).toISOString(),
            durationMinutes: Number(document.getElementById('qz-duration').value),
            attemptsAllowed: Number(document.getElementById('qz-attempts').value),
            resultsPolicy: document.getElementById('qz-policy').value,
            shuffleQuestions: document.getElementById('qz-shuffle-q').checked,
            shuffleChoices: document.getElementById('qz-shuffle-c').checked,
            questions, randomSlots, status,
          };
          const saved = form.dataset.quiz
            ? await api('PATCH', `/api/lms/quizzes/${form.dataset.quiz}`, payload)
            : await api('POST', `/api/lms/courses/${form.dataset.course}/quizzes`, payload);
          toast(status === 'published' ? 'تم نشر الاختبار للطلاب.' : 'تم حفظ الاختبار كمسودة.');
          location.hash = `#/quiz/${saved.quiz.id}`;
        }
      } else if (form.id === 'attempt-form') {
        const unanswered = attemptState.questions
          .filter((q) => !isAnswered(q, readAttemptAnswer(q.id)));
        if (!confirm(unanswered.length
          ? `عندك ${unanswered.length} سؤال بلا إجابة. تسليم الاختبار نهائياً رغم ذلك؟`
          : 'تسليم الاختبار نهائياً؟ لا يمكن تعديل الإجابات بعد التسليم.')) return;
        // Flush latest answers, then submit.
        for (const q of attemptState.questions) {
          clearTimeout(saveTimers[q.id]);
          await api('POST', `/api/lms/attempts/${attemptState.attempt.id}/answers`, readAttemptAnswer(q.id))
            .catch(() => {});
        }
        clearInterval(attemptTimer);
        await api('POST', `/api/lms/attempts/${attemptState.attempt.id}/submit`, {});
        toast('تم تسليم الاختبار بنجاح.');
        await renderAttempt(attemptState.attempt.id);
      } else if (form.classList.contains('essay-grade-form')) {
        await api('POST', `/api/lms/attempts/${form.dataset.attempt}/grade-essay`, {
          questionId: form.dataset.question,
          score: Number(form.elements.score.value),
          feedback: form.elements.feedback.value,
        });
        toast('تم حفظ علامة سؤال المقال وتحديث المجموع.');
        await renderQuizResults(location.hash.split('/')[2]);
      } else if (form.classList.contains('grade-form')) {
        await api('POST', `/api/lms/submissions/${form.dataset.submission}/grade`, {
          score: Number(form.elements.score.value),
          feedback: form.elements.feedback.value,
        });
        toast('تم حفظ العلامة.');
        await renderCourse(currentCourseId);
      }
    } catch (err) { fail(err); }
  });

  view.addEventListener('click', async (event) => {
    const scrollLink = event.target.closest('a[data-scroll]');
    if (scrollLink) {
      event.preventDefault();
      document.getElementById(`sec-${scrollLink.dataset.scroll}`)?.scrollIntoView({behavior: 'smooth'});
      return;
    }
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    clearFail();
    try {
      const {action, id} = btn.dataset;
      if (action === 'notify-open') {
        await api('POST', `/api/lms/notifications/${id}/read`, {}).catch(() => {});
        if (btn.dataset.link) location.hash = btn.dataset.link;
      } else if (action === 'notify-read') {
        await api('POST', `/api/lms/notifications/${id}/read`, {});
        await renderNotifications();
      } else if (action === 'notify-delete') {
        await api('DELETE', `/api/lms/notifications/${id}`);
        toast('تم حذف الإشعار.');
        await renderNotifications();
      } else if (action === 'notify-read-all') {
        await api('POST', '/api/lms/notifications/read-all', {});
        await renderNotifications();
      } else if (action === 'notify-clear-read') {
        const data = await api('DELETE', '/api/lms/notifications/read');
        toast(`تم حذف ${data.deleted} إشعاراً مقروءاً.`);
        await renderNotifications();
      } else if (action === 'start-conversation') {
        const data = await api('POST', '/api/lms/messages/conversations', {userId: id});
        location.hash = `#/messages/${data.conversation.id}`;
      } else if (action === 'message-teacher') {
        const data = await api('POST', '/api/lms/messages/conversations',
          {userId: id, courseId: currentCourseId});
        location.hash = `#/messages/${data.conversation.id}`;
      } else if (action === 'block-user') {
        if (!confirm('حظر هذا الحساب؟ لن تصلك رسائله بعد الحظر.')) return;
        await api('POST', '/api/lms/messages/blocks', {userId: id});
        toast('تم حظر الحساب.');
        await route();
      } else if (action === 'unblock-user') {
        await api('DELETE', `/api/lms/messages/blocks/${id}`);
        toast('تم إلغاء الحظر.');
        await route();
      } else if (action === 'report-message') {
        const reason = prompt('سبب الإبلاغ عن هذه الرسالة (سيظهر للإدارة مع المحادثة):');
        if (!reason) return;
        await api('POST', `/api/lms/messages/${id}/report`, {reason});
        toast('تم إرسال البلاغ إلى الإدارة. شكراً لك.');
      } else if (action === 'view-submissions') await loadSubmissions(id);
      else if (action === 'delete-lecture-file') {
        if (!confirm('حذف هذا الملف نهائياً من المقرر؟ لن يستطيع الطلاب تنزيله بعد الحذف.')) return;
        await api('DELETE', `/api/lms/files/${id}`);
        toast('تم حذف الملف.');
        await renderCourse(currentCourseId);
      } else if (action === 'remove-submission-file') {
        if (!confirm('حذف الملف المرفق بتسليمك؟')) return;
        await api('DELETE', `/api/lms/assignments/${id}/submission-file`);
        toast('تم حذف الملف المرفق.');
        await renderCourse(currentCourseId);
      }
      else if (action === 'publish-assignment' || action === 'unpublish-assignment') {
        await api('PATCH', `/api/lms/assignments/${id}`,
          {status: action === 'publish-assignment' ? 'published' : 'draft'});
        toast(action === 'publish-assignment' ? 'تم نشر الواجب للطلاب.' : 'أُعيد الواجب إلى مسودة.');
        await renderCourse(currentCourseId);
      } else if (action === 'remove-teacher') {
        if (!confirm('إلغاء إسناد هذا الدكتور من المقرر؟ سيفقد الوصول إليه فوراً.')) return;
        await api('POST', `/api/lms/courses/${currentCourseId}/teachers/remove`, {teacherId: id});
        toast('تم إلغاء الإسناد.');
        await renderCourse(currentCourseId);
      } else if (action === 'drop-student' || action === 'reactivate-student') {
        if (action === 'drop-student' && !confirm('سحب هذا الطالب من المقرر؟ سيفقد الوصول إليه، وتبقى تسليماته وعلاماته محفوظة.')) return;
        await api('POST', `/api/lms/courses/${currentCourseId}/enrollments/${id}/status`,
          {status: action === 'drop-student' ? 'dropped' : 'active'});
        toast(action === 'drop-student' ? 'تم سحب الطالب من المقرر.' : 'تمت إعادة تسجيل الطالب.');
        await renderCourse(currentCourseId);
      } else if (action === 'start-attempt') {
        if (!confirm('بدء المحاولة الآن؟ يبدأ العدّاد فوراً ولا يمكن إيقافه.')) return;
        const data = await api('POST', `/api/lms/quizzes/${id}/attempts`, {});
        location.hash = `#/attempt/${data.attempt.id}`;
      } else if (action === 'goto-question') {
        document.getElementById(`attempt-q-${btn.dataset.navQuestion}`)
          ?.scrollIntoView({behavior: 'smooth', block: 'start'});
      } else if (action === 'flag-question') {
        const answer = readAttemptAnswer(id);
        answer.flagged = !(attemptState.answers[id]?.flagged === true);
        attemptState.answers[id] = answer;
        btn.setAttribute('aria-pressed', String(answer.flagged));
        btn.textContent = answer.flagged ? '🚩 معلَّم للمراجعة' : '🏳️ تعليم للمراجعة';
        refreshNavigator();
        scheduleSave(id);
      } else if (action === 'preview-quiz') {
        const data = await api('GET', `/api/lms/quizzes/${id}/preview`);
        document.getElementById('quiz-preview').innerHTML = `<div class="report-box">
          <strong>👁️ معاينة كطالب</strong> <span class="logo-sub">(لا تُنشئ محاولة ولا تظهر الإجابات الصحيحة)</span>
          <div class="item-list">${data.questions.map((q, index) => `<div class="item-card">
            <h4>${index + 1}. ${esc(q.text)}</h4>
            <div class="course-meta"><span>${QUESTION_TYPES[q.type]}</span><span>${q.points} علامة</span></div>
            ${q.choices.length ? `<ul class="result-choices">${q.choices.map((c) =>
              `<li>• ${esc(c.text)}</li>`).join('')}</ul>` : ''}
          </div>`).join('')}</div></div>`;
      } else if (action === 'duplicate-quiz') {
        const data = await api('POST', `/api/lms/quizzes/${id}/duplicate`, {});
        toast('تم نسخ الاختبار كمسودة جديدة قابلة للتعديل.');
        location.hash = `#/quiz/${data.quiz.id}/edit`;
      } else if (action === 'release-results') {
        if (!confirm('نشر نتائج هذا الاختبار للطلاب الآن؟')) return;
        await api('PATCH', `/api/lms/quizzes/${id}`, {resultsReleased: true});
        toast('تم نشر النتائج للطلاب.');
        await route();
      } else if (action === 'delete-quiz') {
        if (!confirm('حذف هذا الاختبار؟ إن كانت فيه محاولات طلاب فسيُؤرشف بدل حذفه حفاظاً على النتائج.')) return;
        const data = await api('DELETE', `/api/lms/quizzes/${id}`);
        toast(data.archived ? 'أُرشف الاختبار حفاظاً على محاولات الطلاب ونتائجهم.' : 'تم حذف الاختبار.');
        location.hash = `#/course/${currentCourseId}`;
      } else if (action === 'bank-duplicate') {
        await api('POST', `/api/lms/bank-questions/${id}/duplicate`, {});
        toast('تم نسخ السؤال في البنك.');
        await renderQuestionBank(currentCourseId);
      } else if (action === 'bank-archive') {
        await api('PATCH', `/api/lms/bank-questions/${id}`, {archived: btn.dataset.archived !== '1'});
        toast(btn.dataset.archived === '1' ? 'تم إلغاء أرشفة السؤال.' : 'تمت أرشفة السؤال ولن يُسحب في اختبارات جديدة.');
        await renderQuestionBank(currentCourseId);
      } else if (action === 'bank-delete') {
        if (!confirm('حذف هذا السؤال من البنك نهائياً؟ الاختبارات المنشورة والمحاولات السابقة تحتفظ بنسخها المجمّدة ولا تتأثر.')) return;
        await api('DELETE', `/api/lms/bank-questions/${id}`);
        toast('تم حذف السؤال من البنك.');
        await renderQuestionBank(currentCourseId);
      } else if (action === 'bank-copy-course') {
        const select = document.getElementById(`bank-copy-${id}`);
        if (!select) return;
        try {
          await api('POST', `/api/lms/bank-questions/${id}/copy`, {targetCourseId: select.value});
        } catch (err) {
          if (!/شبه مطابق/.test(err.message) || !confirm(`${err.message}\n\nالنسخ رغم التكرار؟`)) throw err;
          await api('POST', `/api/lms/bank-questions/${id}/copy`,
            {targetCourseId: select.value, allowDuplicate: true});
        }
        toast('تم نسخ السؤال إلى بنك المقرر المختار.');
      } else if (action === 'bank-category-rename') {
        const name = prompt('اسم التصنيف الجديد:', btn.dataset.name || '');
        if (!name) return;
        await api('PATCH', `/api/lms/question-categories/${id}`, {name});
        toast('تمت إعادة تسمية التصنيف.');
        await renderQuestionBank(currentCourseId);
      } else if (action === 'bank-category-delete') {
        if (!confirm(`حذف تصنيف «${btn.dataset.name}»؟ الأسئلة داخله ستنتقل إلى «دون تصنيف».`)) return;
        try {
          await api('DELETE', `/api/lms/question-categories/${id}`, {});
        } catch (err) {
          if (!/سؤال/.test(err.message)
            || !confirm(`${err.message}\n\nنقل الأسئلة إلى «دون تصنيف» وحذف التصنيف؟`)) throw err;
          await api('DELETE', `/api/lms/question-categories/${id}`, {moveToCategoryId: null});
        }
        toast('تم حذف التصنيف.');
        await renderQuestionBank(currentCourseId);
      } else if (action.startsWith('bank-bulk-')) {
        const ids = [...document.querySelectorAll('.bank-select:checked')].map((box) => box.value);
        if (!ids.length) throw new Error('اختر سؤالاً واحداً على الأقل أولاً.');
        const bulkAction = action.replace('bank-bulk-', '');
        if (bulkAction === 'delete' && !confirm(`حذف ${ids.length} سؤال مختار من البنك نهائياً؟`)) return;
        const data = await api('POST', `/api/lms/courses/${currentCourseId}/question-bank/bulk`, {
          ids, action: bulkAction,
          ...(bulkAction === 'move'
            ? {categoryId: document.getElementById('bank-bulk-category').value || null} : {}),
        });
        toast(`تم تنفيذ الإجراء على ${data.affected} سؤال.`);
        await renderQuestionBank(currentCourseId);
      } else if (action === 'bank-import-preview') {
        const data = await api('POST', `/api/lms/courses/${currentCourseId}/question-bank/import`, {
          format: document.getElementById('bi-format').value,
          categoryId: document.getElementById('bi-category').value || null,
          duplicateHandling: document.getElementById('bi-duplicates').value,
          text: document.getElementById('bi-text').value,
          dryRun: true,
        });
        document.getElementById('bank-import-report').innerHTML = bankImportReportHtml(data.report);
      } else if (action === 'copy-quiz-to-bank') {
        const data = await api('POST', `/api/lms/quizzes/${id}/copy-to-bank`, {});
        toast(`نُسخ ${data.report.created} سؤال إلى بنك الأسئلة`
          + `${data.report.skippedDuplicates ? ` وتُخطّي ${data.report.skippedDuplicates} مكرر` : ''}.`);
      } else if (action.startsWith('builder-')) {
        readBuilderQuestions();
        const qi = Number(btn.dataset.q);
        if (action === 'builder-add-question') builderQuestions.push(blankQuestion());
        else if (action === 'builder-remove-question') {
          readRandomSlots();
          if (builderQuestions.length <= 1 && !builderRandomSlots.length) {
            throw new Error('يجب أن يبقى سؤال واحد على الأقل (أو خانة سحب عشوائي).');
          }
          builderQuestions.splice(qi, 1);
        } else if (action === 'builder-add-slot') {
          readRandomSlots();
          builderRandomSlots.push({categoryId: null, difficulty: null, type: null, count: 5, points: 1});
          renderRandomSlots(false);
          return;
        } else if (action === 'builder-remove-slot') {
          readRandomSlots();
          builderRandomSlots.splice(qi, 1);
          renderRandomSlots(false);
          return;
        } else if (action === 'builder-add-from-bank') {
          readRandomSlots();
          const picked = [...document.querySelectorAll('.bank-pick:checked')].map((box) => box.value);
          if (!picked.length) throw new Error('اختر سؤالاً واحداً على الأقل من بنك الأسئلة.');
          for (const id of picked) {
            const source = builderBank.questions.find((q) => q.id === id);
            if (!source) continue;
            builderQuestions.push({
              ...JSON.parse(JSON.stringify(source)), bankQuestionId: source.id,
              correctIsTrue: source.type === 'true_false'
                ? source.choices.find((c) => c.correct)?.text === 'صح' : true,
              acceptedAnswers: source.acceptedAnswers.join('\n'),
            });
          }
          toast(`أُضيف ${picked.length} سؤال من البنك كنسخ مجمّدة.`);
        } else if (action === 'builder-add-choice') {
          builderQuestions[qi].choices.push({text: '', correct: false});
        } else if (action === 'builder-remove-choice') {
          if (builderQuestions[qi].choices.length <= 2) throw new Error('يجب أن يبقى خياران على الأقل.');
          builderQuestions[qi].choices.splice(Number(btn.dataset.c), 1);
        } else if (action === 'builder-move') {
          const target = qi + Number(btn.dataset.dir);
          if (target < 0 || target >= builderQuestions.length) return;
          [builderQuestions[qi], builderQuestions[target]] =
            [builderQuestions[target], builderQuestions[qi]];
        }
        renderBuilderQuestions(false);
        renderRandomSlots(false);
      } else if (action === 'delete-meeting') {
        if (!confirm('حذف هذا الموعد الأسبوعي من الشعبة؟')) return;
        await api('DELETE', `/api/lms/sections/${btn.dataset.section}/meetings/${id}`);
        toast('تم حذف الموعد.');
        await renderCourse(currentCourseId);
      } else if (action === 'archive-section' || action === 'unarchive-section') {
        if (action === 'archive-section' && !confirm('أرشفة هذه الشعبة؟ ستصبح للقراءة فقط: لا تسجيل أو نقل أو تعديل مواعيد فيها، ويبقى جدول طلابها ظاهراً.')) return;
        await api('PATCH', `/api/lms/sections/${id}`,
          {status: action === 'archive-section' ? 'archived' : 'active'});
        toast(action === 'archive-section' ? 'تمت أرشفة الشعبة.' : 'تم إلغاء أرشفة الشعبة.');
        await renderCourse(currentCourseId);
      } else if (action === 'remove-section-teacher') {
        if (!confirm('إلغاء إسناد هذا الدكتور من هذه الشعبة؟')) return;
        await api('POST', `/api/lms/sections/${btn.dataset.section}/teachers/remove`, {teacherId: id});
        toast('تم إلغاء الإسناد من الشعبة.');
        await renderCourse(currentCourseId);
      } else if (action === 'remove-section-assistant') {
        if (!confirm('إلغاء إسناد هذا المساعد من هذه الشعبة؟')) return;
        await api('POST', `/api/lms/sections/${btn.dataset.section}/assistants/remove`,
          {assistantId: id});
        toast('تم إلغاء إسناد المساعد من الشعبة.');
        await renderCourse(currentCourseId);
      } else if (action === 'transfer-student') {
        const select = document.getElementById(`transfer-${id}`);
        if (!select || !select.value) throw new Error('لا توجد شعبة أخرى فعّالة للنقل إليها.');
        try {
          await api('POST', `/api/lms/courses/${currentCourseId}/enrollments/${id}/transfer`,
            {sectionId: select.value});
        } catch (err) {
          if (me.role !== 'admin' || !/تعارض/.test(err.message)
            || !confirm(`${err.message}\n\nتجاوز التعارض ونقل الطالب رغم ذلك؟ سيُسجَّل التجاوز في سجل النشاط.`)) throw err;
          await api('POST', `/api/lms/courses/${currentCourseId}/enrollments/${id}/transfer`,
            {sectionId: select.value, overrideConflicts: true});
        }
        toast('تم نقل الطالب إلى الشعبة المختارة.');
        await renderCourse(currentCourseId);
      } else if (action === 'archive' || action === 'unarchive') {
        if (action === 'archive' && !confirm('أرشفة المقرر؟ سيصبح للقراءة فقط للطلاب والدكتور.')) return;
        await api('PATCH', `/api/lms/courses/${currentCourseId}`,
          {status: action === 'archive' ? 'archived' : 'active'});
        toast(action === 'archive' ? 'تمت أرشفة المقرر.' : 'تم إلغاء الأرشفة.');
        await renderCourse(currentCourseId);
      }
    } catch (err) { fail(err); }
  });

  view.addEventListener('input', (event) => {
    const box = event.target.closest('.attempt-question');
    if (box && attemptState) {
      attemptState.answers[box.dataset.question] = readAttemptAnswer(box.dataset.question);
      refreshNavigator();
      scheduleSave(box.dataset.question);
    }
  });
  view.addEventListener('change', async (event) => {
    if (event.target.id === 'members-section-filter') {
      const wanted = event.target.value;
      document.querySelectorAll('tr[data-section-row]').forEach((row) => {
        row.hidden = Boolean(wanted) && row.dataset.sectionRow !== wanted;
      });
      return;
    }
    if (event.target.id === 'bi-file') {
      const file = event.target.files[0];
      if (file) {
        if (file.size > 1024 * 1024) { fail(new Error('ملف الاستيراد كبير جداً (الحد الأقصى 1MB).')); return; }
        document.getElementById('bi-text').value = await file.text();
        if (file.name.toLowerCase().endsWith('.json')) document.getElementById('bi-format').value = 'json';
        toast('قُرئ الملف. عاين الاستيراد قبل تنفيذه.');
      }
      return;
    }
    if (event.target.closest('[data-slot]')) {
      readBuilderQuestions();
      readRandomSlots();
      renderRandomSlots(false);
      return;
    }
    const typeSelect = event.target.closest('select[data-q-field="type"]');
    if (typeSelect) {
      readBuilderQuestions();
      const index = Number(typeSelect.closest('.builder-question').dataset.question);
      const old = builderQuestions[index];
      const fresh = blankQuestion(typeSelect.value);
      builderQuestions[index] = {...fresh, text: old.text, points: old.points, explanation: old.explanation};
      renderBuilderQuestions(false);
      return;
    }
    const attemptBox = event.target.closest('.attempt-question');
    if (attemptBox && attemptState) {
      attemptState.answers[attemptBox.dataset.question] = readAttemptAnswer(attemptBox.dataset.question);
      refreshNavigator();
      scheduleSave(attemptBox.dataset.question);
      return;
    }
    const input = event.target.closest('input[data-grade-item]');
    if (!input) return;
    clearFail();
    try {
      await api('POST', `/api/lms/grade-items/${input.dataset.gradeItem}/scores`, {
        studentId: input.dataset.student,
        score: input.value === '' ? null : Number(input.value),
      });
      toast('تم حفظ العلامة.');
      const scrollY = window.scrollY;
      await renderCourse(currentCourseId);
      window.scrollTo(0, scrollY);
    } catch (err) { fail(err); }
  });

  // ---------- notifications, messages, settings (phase 6) ----------
  const CATEGORY_LABEL = {
    announcements: 'إعلانات المقررات', assignments: 'الواجبات ومواعيدها',
    quizzes: 'الاختبارات الإلكترونية', grades: 'العلامات والتصحيح',
    files: 'ملفات المحاضرات', messages: 'الرسائل', attendance: 'الحضور والغياب والأعذار',
    system: 'إعلانات الإدارة والتسجيل',
  };
  let currentConversationId = null;
  async function renderNotifications() {
    setTitle('الإشعارات', 'notifications');
    const data = await api('GET', '/api/lms/notifications?limit=100');
    const items = data.notifications;
    view.innerHTML = `<section class="panel">
      <div style="display:flex;justify-content:space-between;gap:.7rem;flex-wrap:wrap;align-items:center">
        <h2>🔔 إشعاراتي ${data.unread.notifications ? `<span class="badge badge-published">${data.unread.notifications} غير مقروء</span>` : ''}</h2>
        <div class="row-actions">
          <button type="button" class="btn btn-ghost btn-small" data-action="notify-read-all">تعليم الكل كمقروء</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="notify-clear-read">حذف المقروءة</button>
          <a class="btn btn-ghost btn-small" href="#/settings">⚙️ إعدادات الإشعارات</a>
        </div>
      </div>
      ${items.length ? `<div class="item-list">${items.map((n) => `
        <article class="item-card notify-page-item ${n.read ? '' : 'notify-unread'}">
          <span class="notify-icon" aria-hidden="true">${window.MasarNotify.categoryIcon(n.category)}</span>
          <div class="notify-main">
            <strong>${esc(n.title)}${n.count > 1 ? ` <span class="badge badge-student">×${n.count}</span>` : ''}</strong>
            <span class="badge badge-student">${esc(CATEGORY_LABEL[n.category] || n.category)}</span>
            ${n.read ? '' : '<span class="badge badge-published">غير مقروء</span>'}
            <p>${esc(n.body)}</p>
            <div class="logo-sub">${window.MasarNotify.relativeTime(n.updatedAt || n.createdAt)} · ${fmtDate(n.updatedAt || n.createdAt)}</div>
            <div class="row-actions">
              ${n.link ? `<button type="button" class="btn btn-primary btn-small"
                data-action="notify-open" data-id="${n.id}" data-link="${esc(n.link)}">فتح</button>` : ''}
              ${n.read ? '' : `<button type="button" class="btn btn-ghost btn-small"
                data-action="notify-read" data-id="${n.id}">تعليم كمقروء</button>`}
              <button type="button" class="btn btn-danger btn-small"
                data-action="notify-delete" data-id="${n.id}">حذف</button>
            </div>
          </div>
        </article>`).join('')}</div>`
        : '<div class="empty"><p><strong>لا إشعارات بعد.</strong></p><p>ستصلك هنا إعلانات مقرراتك، ومواعيد الواجبات والاختبارات، ونتائج التصحيح، ورسائلك الجديدة.</p></div>'}
    </section>`;
  }
  function conversationItemHtml(c, activeId) {
    return `<a class="conversation-item ${c.unread ? 'unread' : ''} ${c.id === activeId ? 'active' : ''}"
        href="#/messages/${c.id}">
      <span class="avatar" aria-hidden="true">${esc((c.other.name || '؟').trim().charAt(0))}</span>
      <span class="conversation-main">
        <strong>${esc(c.other.name)} <span class="badge badge-${c.other.role}">${ROLE_LABEL[c.other.role] || ''}</span>
        ${c.unread ? `<span class="badge badge-published">${c.unread} جديد</span>` : ''}</strong>
        ${c.context ? `<span class="logo-sub">${esc(c.context)}</span>` : ''}
        <span class="conversation-preview">${c.lastMessage
          ? `${c.lastMessage.mine ? 'أنت: ' : ''}${esc(c.lastMessage.body)}`
          : 'لا رسائل بعد — ابدأ المحادثة.'}</span>
        ${c.lastMessageAt ? `<span class="logo-sub">${window.MasarNotify.relativeTime(c.lastMessageAt)}</span>` : ''}
      </span>
    </a>`;
  }
  async function renderMessages(activeId = null) {
    setTitle('الرسائل', 'messages');
    currentConversationId = activeId;
    const [listData, contactsData] = await Promise.all([
      api('GET', '/api/lms/messages/conversations'),
      api('GET', '/api/lms/messages/contacts'),
    ]);
    let threadHtml = `<div class="empty"><p><strong>اختر محادثة أو ابدأ واحدة جديدة.</strong></p>
      <p>${me.role === 'student'
        ? 'يمكنك مراسلة دكاترة مقرراتك وإدارة الجامعة. لا توجد مراسلة بين الطلاب حفاظاً على الخصوصية.'
        : me.role === 'teacher'
          ? 'يمكنك مراسلة طلاب مقرراتك، وزملائك الدكاترة في المقررات المشتركة، والإدارة.'
          : 'يمكنك مراسلة أي حساب. المحادثات الخاصة لا تظهر للإدارة إلا إذا أُبلِغ عنها.'}</p></div>`;
    if (activeId) {
      const data = await api('GET', `/api/lms/messages/conversations/${activeId}`);
      const other = data.conversation.other;
      let lastDay = '';
      const messagesHtml = data.messages.length ? data.messages.map((m) => {
        const day = new Intl.DateTimeFormat('ar-EG', {dateStyle: 'full'}).format(new Date(m.createdAt));
        const separator = day !== lastDay ? `<div class="day-separator">${esc(day)}</div>` : '';
        lastDay = day;
        return `${separator}<div class="message-row ${m.mine ? 'mine' : ''}">
          <div class="message-bubble">
            ${m.broadcastLabel ? `<span class="badge badge-student">${esc(m.broadcastLabel)}</span>` : ''}
            <p>${esc(m.body)}</p>
            <div class="message-meta">
              <span>${esc(m.mine ? 'أنت' : m.senderName)}</span>
              <time>${fmtDate(m.createdAt)}</time>
              ${m.mine ? `<span>${m.seenAt ? `✓✓ شوهدت ${window.MasarNotify.relativeTime(m.seenAt)}` : '✓ أُرسلت'}</span>` : ''}
            </div>
          </div>
          ${m.mine ? '' : `<div class="message-actions">
            <button type="button" data-action="report-message" data-id="${m.id}"
              aria-label="الإبلاغ عن هذه الرسالة للإدارة">🚩 إبلاغ</button>
          </div>`}
        </div>`;
      }).join('') : '<div class="empty">لا رسائل بعد. اكتب أول رسالة بالأسفل.</div>';
      threadHtml = `<section class="panel thread-panel" aria-label="المحادثة">
        <div class="thread-head">
          <span class="avatar" aria-hidden="true">${esc((other.name || '؟').trim().charAt(0))}</span>
          <div style="flex:1 1 auto;min-width:0">
            <strong>${esc(other.name)}</strong>
            <span class="badge badge-${other.role}">${ROLE_LABEL[other.role] || ''}</span>
            ${data.conversation.context ? `<div class="logo-sub">${esc(data.conversation.context)}</div>` : ''}
          </div>
          ${other.role !== 'admin' ? (data.blockedByMe
            ? `<button type="button" class="btn btn-ghost btn-small" data-action="unblock-user" data-id="${other.id}">إلغاء الحظر</button>`
            : `<button type="button" class="btn btn-danger btn-small" data-action="block-user" data-id="${other.id}">حظر</button>`) : ''}
        </div>
        <div class="thread-messages" id="thread-messages">${messagesHtml}</div>
        ${data.blockedByMe
          ? '<div class="alert alert-warn">لقد حظرت هذا الحساب، فلن تصلك رسائله. ألغِ الحظر إن أردت استئناف المراسلة.</div>'
          : data.canSend ? `<form id="message-form" data-conversation="${activeId}">
              <label class="visually-hidden" for="message-body">نص الرسالة</label>
              <div class="composer">
                <textarea id="message-body" required maxlength="2000" rows="2"
                  placeholder="اكتب رسالتك… (Enter للإرسال، Shift+Enter لسطر جديد)"></textarea>
                <button type="submit" class="btn btn-primary">إرسال</button>
              </div>
              <span class="hint">الحد الأقصى 2000 حرف. الرسائل نصية فقط في هذه المرحلة.</span>
            </form>`
          : '<div class="alert alert-warn">لم تعد مراسلة هذا الحساب متاحة حالياً.</div>'}
      </section>`;
    }
    view.innerHTML = `<div class="messages-layout">
      <section class="panel" aria-label="المحادثات">
        <h2>💬 محادثاتي ${listData.unread.messages ? `<span class="badge badge-published">${listData.unread.messages} غير مقروءة</span>` : ''}</h2>
        <div class="field">
          <label for="conv-search">بحث بالاسم أو المقرر</label>
          <input id="conv-search" type="search" placeholder="مثال: سارة أو CS 201">
        </div>
        <div class="conversation-list" id="conversation-list">
          ${listData.conversations.length
            ? listData.conversations.map((c) => conversationItemHtml(c, activeId)).join('')
            : '<div class="empty">لا محادثات بعد.</div>'}
        </div>
        <h3>محادثة جديدة</h3>
        <div class="field">
          <label for="contact-search">بحث في جهات الاتصال المسموحة</label>
          <input id="contact-search" type="search" placeholder="ابحث بالاسم أو رمز المقرر">
        </div>
        <div class="conversation-list" id="contact-list">
          ${contactsData.contacts.length ? contactsData.contacts.map((c) => `
            <button type="button" class="contact-item" data-action="start-conversation" data-id="${c.id}">
              <span class="avatar" aria-hidden="true">${esc((c.name || '؟').trim().charAt(0))}</span>
              <span class="conversation-main">
                <strong>${esc(c.name)} <span class="badge badge-${c.role}">${ROLE_LABEL[c.role] || ''}</span></strong>
                ${c.context ? `<span class="logo-sub">${esc(c.context)}</span>` : ''}
              </span>
            </button>`).join('')
            : '<div class="empty">لا جهات اتصال مسموحة بعد. تظهر هنا حسابات مقرراتك والإدارة.</div>'}
        </div>
      </section>
      <div>${threadHtml}</div>
    </div>`;
    const thread = document.getElementById('thread-messages');
    if (thread) thread.scrollTop = thread.scrollHeight;
    const composer = document.getElementById('message-body');
    if (composer) {
      composer.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          document.getElementById('message-form').requestSubmit();
        }
      });
    }
    let convTimer = null;
    document.getElementById('conv-search').addEventListener('input', (event) => {
      clearTimeout(convTimer);
      convTimer = setTimeout(async () => {
        const data = await api('GET',
          `/api/lms/messages/conversations?q=${encodeURIComponent(event.target.value)}`);
        document.getElementById('conversation-list').innerHTML = data.conversations.length
          ? data.conversations.map((c) => conversationItemHtml(c, currentConversationId)).join('')
          : '<div class="empty">لا محادثات مطابقة لبحثك.</div>';
      }, 250);
    });
    let contactTimer = null;
    document.getElementById('contact-search').addEventListener('input', (event) => {
      clearTimeout(contactTimer);
      contactTimer = setTimeout(async () => {
        const data = await api('GET',
          `/api/lms/messages/contacts?q=${encodeURIComponent(event.target.value)}`);
        document.getElementById('contact-list').innerHTML = data.contacts.length
          ? data.contacts.map((c) => `
            <button type="button" class="contact-item" data-action="start-conversation" data-id="${c.id}">
              <span class="avatar" aria-hidden="true">${esc((c.name || '؟').trim().charAt(0))}</span>
              <span class="conversation-main">
                <strong>${esc(c.name)} <span class="badge badge-${c.role}">${ROLE_LABEL[c.role] || ''}</span></strong>
                ${c.context ? `<span class="logo-sub">${esc(c.context)}</span>` : ''}
              </span>
            </button>`).join('')
          : '<div class="empty">لا جهات اتصال مطابقة لبحثك.</div>';
      }, 250);
    });
  }
  async function renderSettings() {
    setTitle('إعدادات الإشعارات', 'settings');
    const [prefs, blocks] = await Promise.all([
      api('GET', '/api/lms/notification-preferences'),
      api('GET', '/api/lms/messages/blocks'),
    ]);
    view.innerHTML = `<section class="panel">
      <h2>⚙️ إعدادات الإشعارات</h2>
      <p class="logo-sub">اختر أنواع الإشعارات التي تريد استلامها داخل المنصة.
      إعلانات الإدارة وإشعارات التسجيل لا يمكن كتمها حتى لا تفوتك قرارات رسمية.
      الإشعارات داخل المنصة فقط حالياً، ولا تُرسل بالبريد أو كإشعارات هاتف.</p>
      <form id="prefs-form">
        ${prefs.categories.map((c) => `
          <label class="pref-row">
            <span><strong>${window.MasarNotify.categoryIcon(c.category)} ${esc(CATEGORY_LABEL[c.category] || c.category)}</strong>
            ${c.mutable ? '' : '<span class="logo-sub"> — لا يمكن كتمها</span>'}</span>
            <input type="checkbox" name="pref-${c.category}" ${c.muted ? '' : 'checked'}
              ${c.mutable ? '' : 'disabled'} aria-label="استلام إشعارات ${esc(CATEGORY_LABEL[c.category] || c.category)}">
          </label>`).join('')}
        <div class="row-actions" style="margin-top:1rem">
          <button type="submit" class="btn btn-primary">حفظ الإعدادات</button>
        </div>
      </form>
    </section>
    <section class="panel">
      <h2>🚫 الحسابات المحظورة</h2>
      ${blocks.blocks.length ? `<div class="item-list">${blocks.blocks.map((b) => `
        <div class="item-card" style="display:flex;gap:.8rem;align-items:center;flex-wrap:wrap">
          <strong style="flex:1 1 auto">${esc(b.name)}
            <span class="badge badge-${b.role}">${ROLE_LABEL[b.role] || ''}</span></strong>
          <button type="button" class="btn btn-ghost btn-small"
            data-action="unblock-user" data-id="${b.userId}">إلغاء الحظر</button>
        </div>`).join('')}</div>`
        : '<div class="empty">لا حسابات محظورة. يمكنك حظر أي حساب (عدا الإدارة) من داخل المحادثة معه.</div>'}
    </section>`;
  }

  // ---------- routing & boot ----------
  // ---------- reports & analytics (phase 7) ----------
  const pctText = (value) => value === null || value === undefined ? '—' : `${value}٪`;
  function barChartHtml(rows) {
    const peak = Math.max(1, ...rows.map((r) => r.value || 0));
    return `<div class="chart" role="img" aria-label="${esc(rows.map((r) => `${r.label}: ${r.display}`).join('، '))}">
      ${rows.map((r) => `<div class="chart-row">
        <span class="chart-label">${esc(r.label)}</span>
        <span class="chart-track"><span class="chart-bar ${r.cls || ''}"
          style="width:${Math.min(100, ((r.value || 0) / peak) * 100)}%"></span></span>
        <span class="chart-value">${esc(r.display)}</span></div>`).join('')}
    </div>`;
  }
  function definitionsHtml(definitions) {
    return `<details class="definitions"><summary>ℹ️ تعريفات المؤشرات وكيف تُحسب</summary>
      <ul>${Object.values(definitions).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>`;
  }
  // ---------- attendance (phase 11) ----------
  const ATT_STATUS = {present: 'حاضر', absent: 'غائب', late: 'متأخر',
    excused: 'غياب بعذر', unmarked: 'غير مرصود', cancelled: 'ملغاة',
    'not-enrolled': '—'};
  const ATT_BADGE = {present: 'badge-published', absent: 'badge-dropped',
    late: 'badge-temp', excused: 'badge-student', unmarked: 'badge-archived',
    cancelled: 'badge-archived'};
  let attTimer = null;
  let attState = null;
  function attSummaryHtml(summary, policy) {
    if (!summary) return '';
    const stateBadge = summary.state === 'over'
      ? '<span class="badge badge-dropped">⚠️ تجاوز حد الغياب — حرمان تنبيهي</span>'
      : summary.state === 'approaching'
        ? '<span class="badge badge-temp">قريب من حد الغياب</span>'
        : '<span class="badge badge-published">ضمن حد الغياب</span>';
    return `<div class="stat-grid">
      ${[[pctText(summary.attendancePercent), 'نسبة الحضور'],
         [pctText(summary.absencePercent), `نسبة الغياب (الحد ${summary.threshold}٪)`],
         [summary.sessionsHeld, 'جلسات منعقدة'],
         [`${summary.present} / ${summary.late} / ${summary.absent} / ${summary.excused}`,
          'حاضر / متأخر / غائب / بعذر'],
         [summary.unmarked, 'غير مرصود']]
        .map(([num, label]) => `<div class="stat-card"><div class="num" style="font-size:1.4rem">${esc(num)}</div><div class="label">${label}</div></div>`).join('')}
      </div>
      <p>${stateBadge}
      ${summary.state === 'over'
        ? ' علم الحرمان تنبيهي فقط حالياً ولا يمنع العلامات أو الاختبارات تلقائياً. راجع دكتور المقرر أو شؤون الطلبة.'
        : summary.state === 'approaching'
          ? ' انتبه: غياب إضافي قد يتجاوز بك الحد.' : ''}</p>
      <div class="progress-track" role="img"
        aria-label="نسبة الحضور ${pctText(summary.attendancePercent)}">
        <span class="progress-fill ${summary.state === 'over' ? 'below' : ''}"
          style="width:${summary.attendancePercent ?? 0}%"></span></div>
      ${policy ? `<p class="logo-sub">${esc(policy.definition)}</p>` : ''}`;
  }
  function attSessionLine(s) {
    return `<strong>${esc(s.date)}</strong> · ${esc(s.dayName)}
      <span dir="ltr">${esc(s.start)}–${esc(s.end)}</span> · ${esc(s.typeLabel)}
      ${s.title ? `· ${esc(s.title)}` : ''} · ${esc(s.sectionName)}
      ${s.status === 'cancelled'
        ? `<span class="badge badge-archived">محاضرة ملغاة${s.cancelReason ? `: ${esc(s.cancelReason)}` : ''}</span>`
        : `<span class="badge ${s.complete ? 'badge-published' : 'badge-temp'}">${s.complete ? 'مكتمل' : 'غير مكتمل'} ${s.markedCount}/${s.rosterCount}</span>`}
      ${s.locked ? '<span class="badge badge-archived">🔒 مقفل</span>' : ''}
      ${s.checkin && s.checkin.open ? '<span class="badge badge-published">التسجيل الذاتي مفتوح</span>' : ''}`;
  }
  async function renderAttendance(courseId, params = {}) {
    currentCourseId = courseId;
    clearInterval(attTimer);
    const data = await api('GET', `/api/lms/courses/${courseId}/attendance`);
    attState = {courseId, data, session: null};
    const c = data.course;
    setTitle(`حضور ${c.code}`, 'courses');
    let html = `<div class="course-head">
      <span class="course-code" style="text-align:start">${esc(c.code)}</span>
      <h2>✅ الحضور والغياب — ${esc(c.titleAr)}</h2>
      <div class="course-meta"><span>📅 ${esc(c.term)}</span>
      <span>حد الغياب الفعّال: ${data.policy.effectiveThreshold}٪</span>
      <span>بتوقيت ${esc(data.timezone)}</span></div>
      <div class="row-actions no-print">
        <a class="btn btn-ghost btn-small" href="#/course/${c.id}">عودة إلى المقرر</a>
        <button type="button" class="btn btn-ghost btn-small" id="att-print">🖨️ طباعة</button>
      </div></div>
      <details class="definitions"><summary>ℹ️ تعريفات الحضور وسياساته</summary>
      <ul>${Object.values(data.definitions).map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>`;

    if (data.role === 'student') {
      html += `<section class="panel"><h2>حضوري في هذا المقرر</h2>
        ${attSummaryHtml(data.summary, data.policy)}</section>`;
      if (data.openCheckins.length) {
        html += `<section class="panel"><h2>🔢 التسجيل الذاتي مفتوح الآن</h2>
          ${data.openCheckins.map((s) => `<form class="att-checkin-form" data-session="${s.id}">
            <p>${attSessionLine(s)}</p>
            ${s.myStatus
              ? `<p>حالتك المسجلة: <span class="badge ${ATT_BADGE[s.myStatus]}">${ATT_STATUS[s.myStatus]}</span></p>`
              : `<div class="toolbar"><div class="field" style="flex:0 1 14rem">
                  <label for="att-code-${s.id}">رمز الحضور من الدكتور (6 أرقام)</label>
                  <input id="att-code-${s.id}" required inputmode="numeric" pattern="[0-9]{6}"
                    maxlength="6" dir="ltr" autocomplete="one-time-code" placeholder="000000"></div>
                  <button type="submit" class="btn btn-primary">تسجيل حضوري</button></div>
                 <p class="hint">الرمز يتجدد كل دقيقة ويعرضه الدكتور في القاعة. بعد بدء المحاضرة بـ${data.policy.lateMinutes} دقيقة تُسجل متأخراً.</p>`}
          </form>`).join('')}</section>`;
      }
      html += `<section class="panel"><h2>سجل جلساتي</h2>`;
      html += data.sessions.length ? `<div class="item-list">${data.sessions.map((s) => `
        <div class="item-card"><p>${attSessionLine(s)}</p>
          <p>حالتك: ${s.myStatus
            ? `<span class="badge ${ATT_BADGE[s.myStatus]}">${ATT_STATUS[s.myStatus]}</span>`
            : '<span class="badge badge-archived">غير مرصود بعد</span>'}
          ${s.excuse ? `<span class="badge ${s.excuse.status === 'approved' ? 'badge-published' : s.excuse.status === 'rejected' ? 'badge-dropped' : 'badge-temp'}">طلب عذر: ${{pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض'}[s.excuse.status]}</span>` : ''}</p>
          ${s.myStatus === 'absent' && (!s.excuse || s.excuse.status === 'rejected')
            ? `<form class="att-excuse-form" data-session="${s.id}">
                <div class="field"><label for="exc-reason-${s.id}">طلب عذر عن هذا الغياب (خلال ${data.policy.editDays} أيام)</label>
                <textarea id="exc-reason-${s.id}" required minlength="3" maxlength="2000"
                  placeholder="مثال: مرض موثق بتقرير طبي…"></textarea></div>
                <div class="field"><label for="exc-file-${s.id}">مرفق اختياري (تقرير طبي… حتى 5 ميغابايت)</label>
                <input id="exc-file-${s.id}" type="file" accept="${ACCEPT_ATTR}"></div>
                <button type="submit" class="btn btn-primary btn-small">إرسال طلب العذر</button>
              </form>` : ''}
          ${s.excuse && s.excuse.status === 'pending'
            ? `<p class="logo-sub">سببك: ${esc(s.excuse.reason)}${s.excuse.attachment ? ` · مرفق: ${esc(s.excuse.attachment.name)}` : ''}</p>` : ''}
          ${s.excuse && s.excuse.decisionNote
            ? `<p class="logo-sub">ملاحظة الدكتور: ${esc(s.excuse.decisionNote)}</p>` : ''}
        </div>`).join('')}</div>`
        : '<div class="empty">لا جلسات حضور مرصودة في شعبتك بعد.</div>';
      html += '</section>';
      view.innerHTML = html;
      bindAttendanceStudent();
      return;
    }

    // Staff view.
    const takeSections = data.sections.filter((sec) => sec.isMine || data.canTake && sec.isMine);
    html += `<section class="panel no-print"><h2>أخذ الحضور</h2>`;
    if (data.canTake) {
      html += `<form id="att-open-form"><div class="toolbar">
        <div class="field"><label for="att-section">الشعبة</label>
          <select id="att-section" required>
            ${data.sections.map((sec) => `<option value="${sec.id}">${esc(sec.name)} (${sec.enrolledCount} طالب)</option>`).join('')}
          </select></div>
        <div class="field" style="flex:0 1 13rem"><label for="att-date">تاريخ الجلسة</label>
          <input id="att-date" type="date" required value="${esc(params.date || data.today)}"></div>
        <div class="field"><label for="att-meeting">اللقاء الأسبوعي</label>
          <select id="att-meeting" required></select></div>
        <button type="submit" class="btn btn-primary">فتح جلسة الحضور</button>
      </div><p class="hint">تُنشأ الجلسة عند فتحها أول مرة من موعد الشعبة الأسبوعي، ولا تُولَّد جلسات الفصل مسبقاً.</p></form>
      <details><summary>➕ جلسة إضافية (تعويضية)</summary>
        <form id="att-adhoc-form"><div class="toolbar">
          <div class="field" style="flex:0 1 13rem"><label for="adh-date">التاريخ</label>
            <input id="adh-date" type="date" required value="${esc(data.today)}"></div>
          <div class="field" style="flex:0 1 9rem"><label for="adh-start">البدء</label>
            <input id="adh-start" type="time" required></div>
          <div class="field" style="flex:0 1 9rem"><label for="adh-end">الانتهاء</label>
            <input id="adh-end" type="time" required></div>
          <div class="field" style="flex:0 1 11rem"><label for="adh-type">النوع</label>
            <select id="adh-type"><option value="lecture">محاضرة</option>
            <option value="lab">مختبر</option><option value="discussion">نقاش</option></select></div>
          <div class="field"><label for="adh-title">العنوان</label>
            <input id="adh-title" maxlength="160" placeholder="مثال: محاضرة تعويضية"></div>
          <button type="submit" class="btn btn-ghost">إنشاء الجلسة الإضافية</button>
        </div></form></details>`;
    } else {
      html += '<p class="logo-sub">اطّلاع فقط: أخذ الحضور لدكتور الشعبة أو مساعده، وفتح القفل وإلغاء العطل من لوحة الإدارة.</p>';
    }
    if (me.role === 'teacher' || me.role === 'admin') {
      html += `<form id="att-policy-form"><div class="toolbar">
        <div class="field" style="flex:0 1 16rem">
          <label for="att-threshold">حد غياب هذا المقرر ٪ (تشديد فقط، فارغ = العام ${data.policy.globalThreshold}٪)</label>
          <input id="att-threshold" type="number" min="1" max="100" step="0.5"
            value="${data.policy.courseOverride ?? ''}"></div>
        <button type="submit" class="btn btn-ghost">حفظ حد المقرر</button>
      </div></form>`;
    }
    html += '</section><div id="att-session-box"></div>';

    html += `<section class="panel"><h2>جلسات الحضور (${data.sessions.length})</h2>`;
    html += data.sessions.length ? `<div class="item-list">${data.sessions.map((s) => `
      <div class="item-card"><p>${attSessionLine(s)}</p>
        <div class="row-actions no-print">
          <button type="button" class="btn btn-ghost btn-small att-open-session"
            data-id="${s.id}">${data.canTake ? 'فتح الرصد' : 'عرض الرصد'}</button>
          ${can('attendance.unlock') && s.locked
            ? `<button type="button" class="btn btn-ghost btn-small att-unlock" data-id="${s.id}">🔓 فتح القفل 24 ساعة</button>` : ''}
        </div></div>`).join('')}</div>`
      : '<div class="empty">لا جلسات حضور بعد. افتح جلسة من موعد شعبة أعلاه.</div>';
    html += '</section>';

    if (data.excuses.length) {
      html += `<section class="panel"><h2>طلبات أعذار الغياب (${data.pendingExcuses} قيد المراجعة)</h2>
        <div class="item-list">${data.excuses.map((e) => `<div class="item-card">
          <p><strong>${esc(e.studentName)}</strong> · ${esc(e.sectionName)} · جلسة ${esc(e.sessionDate)}
          <span class="badge ${e.status === 'approved' ? 'badge-published' : e.status === 'rejected' ? 'badge-dropped' : 'badge-temp'}">${{pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض'}[e.status]}</span></p>
          <p>${esc(e.reason)}</p>
          ${e.attachment ? `<p class="logo-sub">مرفق: ${esc(e.attachment.name)} (${fmtBytes(e.attachment.size)})
            ${e.attachment.downloadUrl ? `<a href="${e.attachment.downloadUrl}">⬇️ تنزيل</a>
              ${e.attachment.previewable ? `· <a href="${e.attachment.downloadUrl}?inline=1" target="_blank" rel="noopener noreferrer">👁️ معاينة</a>` : ''}` : '(التنزيل للدكتور والأدمن والطالب)'}</p>` : ''}
          ${e.decisionNote ? `<p class="logo-sub">ملاحظة القرار: ${esc(e.decisionNote)}${e.decidedByName ? ` — ${esc(e.decidedByName)}` : ''}</p>` : ''}
          ${e.status === 'pending' && data.canDecideExcuses
            ? `<form class="att-decide-form" data-id="${e.id}"><div class="toolbar">
                <div class="field"><label for="dec-note-${e.id}">ملاحظة (اختيارية)</label>
                <input id="dec-note-${e.id}" maxlength="1000"></div>
                <button type="submit" class="btn btn-primary btn-small" value="approved">✔️ اعتماد العذر</button>
                <button type="submit" class="btn btn-danger btn-small" value="rejected">رفض</button>
              </div></form>`
            : e.status === 'pending' ? '<p class="logo-sub">البت في العذر لدكتور المقرر فقط.</p>' : ''}
        </div>`).join('')}</div></section>`;
    }

    html += `<section class="panel"><h2>سجل الشعبة ونسب الطلاب</h2>
      <form id="att-register-form" class="toolbar no-print">
        <div class="field"><label for="att-reg-section">الشعبة</label>
          <select id="att-reg-section">
            ${data.sections.map((sec) => `<option value="${sec.id}">${esc(sec.name)}</option>`).join('')}
          </select></div>
        <button type="submit" class="btn btn-ghost">عرض السجل الشبكي</button>
        <a class="btn btn-ghost" id="att-reg-csv" href="#">⬇️ تصدير CSV</a>
      </form><div id="att-register-box"></div>
      ${data.atRiskByAbsence.length
        ? `<div class="alert alert-warn">⚠️ ${data.atRiskByAbsence.length} طالب تجاوز حد الغياب: ${data.atRiskByAbsence.map((s) => `${esc(s.name)} (${s.summary.absencePercent}٪)`).join('، ')}</div>` : ''}
      <div class="table-wrap"><table>
        <thead><tr><th>الطالب</th><th>الشعبة</th><th>حاضر</th><th>متأخر</th>
        <th>غائب</th><th>بعذر</th><th>غير مرصود</th><th>جلسات</th>
        <th>الحضور %</th><th>الغياب %</th><th>الحالة</th></tr></thead>
        <tbody>${data.students.map((s) => `<tr>
          <td><strong>${esc(s.name)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(s.username || '')}</bdi>${s.enrollmentStatus === 'dropped' ? ' · مسحوب' : ''}</div></td>
          <td>${esc(s.sectionName || '—')}</td>
          <td>${s.summary.present}</td><td>${s.summary.late}</td>
          <td>${s.summary.absent}</td><td>${s.summary.excused}</td>
          <td>${s.summary.unmarked}</td><td>${s.summary.sessionsHeld}</td>
          <td>${pctText(s.summary.attendancePercent)}</td>
          <td>${pctText(s.summary.absencePercent)}</td>
          <td>${s.summary.state === 'over'
            ? '<span class="badge badge-dropped">تجاوز الحد</span>'
            : s.summary.state === 'approaching'
              ? '<span class="badge badge-temp">قريب من الحد</span>'
              : '<span class="badge badge-published">ضمن الحد</span>'}</td>
        </tr>`).join('') || '<tr><td colspan="11">لا طلاب مسجلين بعد.</td></tr>'}
        </tbody></table></div></section>`;
    view.innerHTML = html;
    bindAttendanceStaff(params);
    void takeSections;
  }
  function bindAttendanceStudent() {
    document.getElementById('att-print')?.addEventListener('click', () => window.print());
    view.querySelectorAll('.att-checkin-form').forEach((form) => {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        try {
          clearFail();
          const code = form.querySelector('input').value.trim();
          const result = await api('POST',
            `/api/lms/attendance/sessions/${form.dataset.session}/checkin`, {code});
          toast(result.already
            ? `حضورك مسجل مسبقاً: ${result.statusLabel}`
            : `تم تسجيل حضورك: ${result.statusLabel}`);
          await renderAttendance(attState.courseId);
        } catch (err) { fail(err); }
      });
    });
    view.querySelectorAll('.att-excuse-form').forEach((form) => {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        try {
          clearFail();
          const sessionId = form.dataset.session;
          const reason = document.getElementById(`exc-reason-${sessionId}`).value;
          const file = document.getElementById(`exc-file-${sessionId}`).files[0];
          if (file) checkFile(file, 5 * 1024 * 1024);
          const {excuse} = await api('POST',
            `/api/lms/attendance/sessions/${sessionId}/excuse`, {reason});
          if (file) {
            await uploadFile(`/api/lms/attendance/excuses/${excuse.id}/file`, file);
          }
          toast('تم إرسال طلب العذر إلى دكتور المقرر.');
          await renderAttendance(attState.courseId);
        } catch (err) { fail(err); }
      });
    });
  }
  function attMeetingOptions() {
    const sectionId = document.getElementById('att-section')?.value;
    const date = document.getElementById('att-date')?.value;
    const select = document.getElementById('att-meeting');
    if (!select) return;
    const section = attState.data.sections.find((s) => s.id === sectionId);
    const weekday = date ? new Date(`${date}T00:00:00Z`).getUTCDay() : null;
    const meetings = (section?.meetings || []).filter((m) => m.day === weekday);
    select.innerHTML = meetings.length
      ? meetings.map((m) => `<option value="${m.id}">${esc(m.dayName)} ${esc(m.start)}–${esc(m.end)} · ${esc(m.typeLabel)}${m.room ? ` · ${esc(m.room)}` : ''}</option>`).join('')
      : '<option value="">لا لقاء أسبوعي في هذا اليوم لهذه الشعبة</option>';
    select.disabled = !meetings.length;
  }
  async function showAttendanceSession(sessionId) {
    const {session, policy} = await api('GET', `/api/lms/attendance/sessions/${sessionId}`);
    attState.session = session;
    const box = document.getElementById('att-session-box');
    const editable = attState.data.canTake && !session.locked
      && session.status === 'held' && session.date <= attState.data.today;
    box.innerHTML = `<section class="panel"><h2>رصد جلسة ${esc(session.date)}</h2>
      <p>${attSessionLine(session)}</p>
      ${session.locked ? `<div class="alert alert-warn">🔒 انتهت مهلة التعديل (${policy.editDays} أيام). اطلب من الأدمن أو شؤون الطلبة فتح القفل.</div>` : ''}
      ${session.status === 'cancelled' ? '<div class="alert alert-warn">هذه المحاضرة ملغاة ولا تدخل نسب الحضور.</div>' : ''}
      <div class="row-actions no-print">
        ${editable ? '<button type="button" class="btn btn-ghost btn-small" id="att-all-present">✔️ الكل حاضر</button>' : ''}
        ${editable && session.date === attState.data.today && !session.checkin.open
          ? `<label class="check-row">فتح التسجيل الذاتي
              <select id="att-checkin-minutes">
                <option value="5">5 دقائق</option><option value="10" selected>10 دقائق</option>
                <option value="15">15 دقيقة</option><option value="30">30 دقيقة</option>
              </select></label>
             <button type="button" class="btn btn-primary btn-small" id="att-checkin-open">🔢 فتح رمز الحضور</button>` : ''}
        ${session.checkin.open
          ? '<button type="button" class="btn btn-danger btn-small" id="att-checkin-close">إغلاق التسجيل الذاتي</button>' : ''}
        ${attState.data.canTake && session.status === 'held' && !session.locked
          ? '<button type="button" class="btn btn-danger btn-small" id="att-cancel">إلغاء المحاضرة</button>' : ''}
        ${session.status === 'cancelled' && (attState.data.canTake || can('attendance.unlock'))
          ? '<button type="button" class="btn btn-ghost btn-small" id="att-uncancel">إلغاء الإلغاء</button>' : ''}
        ${can('attendance.unlock') && session.locked
          ? '<button type="button" class="btn btn-ghost btn-small" id="att-unlock">🔓 فتح القفل 24 ساعة</button>' : ''}
      </div>
      <div id="att-code-box"></div>
      <form id="att-mark-form">
        <p class="logo-sub" id="att-marked-count"></p>
        <div class="table-wrap"><table>
          <thead><tr><th>الطالب</th><th>الحالة</th><th>ملاحظة</th><th>المصدر</th></tr></thead>
          <tbody>${session.roster.map((row) => `<tr>
            <td><strong>${esc(row.name)}</strong>
              <div class="logo-sub"><bdi dir="ltr">${esc(row.username || '')}</bdi>${row.enrollmentStatus === 'dropped' ? ' · مسحوب لاحقاً' : ''}</div></td>
            <td><div class="att-status-group" role="radiogroup" aria-label="حالة ${esc(row.name)}">
              ${Object.entries(ATT_STATUS).filter(([k]) => !['unmarked', 'cancelled', 'not-enrolled'].includes(k))
                .map(([value, label]) => `<label class="att-status-opt">
                  <input type="radio" name="att-${row.studentId}" value="${value}"
                    ${row.status === value ? 'checked' : ''} ${editable ? '' : 'disabled'}>
                  <span class="badge ${ATT_BADGE[value]}">${label}</span></label>`).join('')}
              <label class="att-status-opt">
                <input type="radio" name="att-${row.studentId}" value="unmarked"
                  ${!row.status ? 'checked' : ''} ${editable ? '' : 'disabled'}>
                <span class="badge badge-archived">غير مرصود</span></label>
            </div></td>
            <td><input class="att-note" data-student="${row.studentId}" maxlength="300"
              value="${esc(row.note || '')}" ${editable ? '' : 'disabled'}
              aria-label="ملاحظة ${esc(row.name)}"></td>
            <td class="logo-sub">${row.source
              ? ({manual: 'رصد يدوي', checkin: 'تسجيل ذاتي', excuse: 'عذر مقبول'}[row.source] || row.source)
                + (row.markedByName ? ` · ${esc(row.markedByName)}` : '')
              : '—'}</td>
          </tr>`).join('') || '<tr><td colspan="4">لا طلاب على قائمة هذه الجلسة.</td></tr>'}
          </tbody></table></div>
        ${editable ? '<button type="submit" class="btn btn-primary">حفظ الرصد</button>' : ''}
      </form></section>`;
    const updateCount = () => {
      const total = session.roster.length;
      const marked = session.roster.filter((row) =>
        box.querySelector(`input[name="att-${row.studentId}"]:checked`)?.value !== 'unmarked').length;
      document.getElementById('att-marked-count').textContent =
        `مرصود ${marked} من ${total}${marked === total && total ? ' — مكتمل ✔️' : ' — غير مكتمل'}. الحفظ صريح، ويمكن الحفظ الجزئي.`;
    };
    updateCount();
    box.querySelectorAll('input[type="radio"]').forEach((radio) =>
      radio.addEventListener('change', updateCount));
    document.getElementById('att-all-present')?.addEventListener('click', () => {
      for (const row of session.roster) {
        const radio = box.querySelector(
          `input[name="att-${row.studentId}"][value="present"]`);
        if (radio) radio.checked = true;
      }
      updateCount();
      toast('عُلّم الكل حاضراً. عدّل الاستثناءات ثم احفظ.');
    });
    document.getElementById('att-mark-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        clearFail();
        const records = session.roster.map((row) => ({
          studentId: row.studentId,
          status: box.querySelector(`input[name="att-${row.studentId}"]:checked`)?.value || 'unmarked',
          note: box.querySelector(`.att-note[data-student="${row.studentId}"]`)?.value || '',
        }));
        const result = await api('POST',
          `/api/lms/attendance/sessions/${session.id}/mark`, {records});
        toast(`حُفظ الرصد: ${result.session.markedCount} من ${result.session.rosterCount}.`);
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    const refreshCode = async () => {
      try {
        const codeData = await api('GET',
          `/api/lms/attendance/sessions/${session.id}/checkin/code`);
        const codeBox = document.getElementById('att-code-box');
        if (!codeBox) { clearInterval(attTimer); return; }
        if (!codeData.open) {
          codeBox.innerHTML = '<div class="alert alert-warn">التسجيل الذاتي مغلق أو انتهت مدته.</div>';
          clearInterval(attTimer);
          return;
        }
        codeBox.innerHTML = `<div class="att-code-display" role="status"
          aria-label="رمز الحضور الحالي">
          <div class="logo-sub">رمز الحضور — اعرضه على الشاشة، يتجدد بعد ${codeData.rotatesInSeconds} ثانية</div>
          <div class="att-code" dir="ltr">${esc(codeData.code)}</div>
          <div class="logo-sub">ينتهي التسجيل الذاتي ${fmtDate(codeData.expiresAt)} ·
          سجّل ذاتياً حتى الآن: ${codeData.checkedInCount}</div></div>`;
      } catch { /* next tick retries */ }
    };
    if (session.checkin.open && attState.data.canTake) {
      await refreshCode();
      clearInterval(attTimer);
      attTimer = setInterval(refreshCode, 5000);
    }
    document.getElementById('att-checkin-open')?.addEventListener('click', async () => {
      try {
        clearFail();
        const minutes = Number(document.getElementById('att-checkin-minutes').value);
        await api('POST', `/api/lms/attendance/sessions/${session.id}/checkin/open`,
          {minutes});
        toast('فُتح التسجيل الذاتي. اعرض الرمز على الشاشة.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-checkin-close')?.addEventListener('click', async () => {
      try {
        clearFail();
        clearInterval(attTimer);
        await api('POST', `/api/lms/attendance/sessions/${session.id}/checkin/close`, {});
        toast('أُغلق التسجيل الذاتي.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-cancel')?.addEventListener('click', async () => {
      const reason = prompt('سبب إلغاء المحاضرة (اختياري):', '');
      if (reason === null) return;
      try {
        clearFail();
        await api('POST', `/api/lms/attendance/sessions/${session.id}/cancel`, {reason});
        toast('أُلغيت المحاضرة ولن تدخل نسب الحضور.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-uncancel')?.addEventListener('click', async () => {
      try {
        clearFail();
        await api('POST', `/api/lms/attendance/sessions/${session.id}/uncancel`, {});
        toast('أُعيدت المحاضرة إلى منعقدة.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-unlock')?.addEventListener('click', async () => {
      try {
        clearFail();
        await api('POST', `/api/lms/attendance/sessions/${session.id}/unlock`, {});
        toast('فُتح قفل الجلسة 24 ساعة.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    box.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  function bindAttendanceStaff(params = {}) {
    document.getElementById('att-print')?.addEventListener('click', () => window.print());
    if (params.section) {
      const select = document.getElementById('att-section');
      if (select) select.value = params.section;
    }
    attMeetingOptions();
    if (params.meeting) {
      const select = document.getElementById('att-meeting');
      if (select && [...select.options].some((o) => o.value === params.meeting)) {
        select.value = params.meeting;
      }
    }
    document.getElementById('att-section')?.addEventListener('change', attMeetingOptions);
    document.getElementById('att-date')?.addEventListener('change', attMeetingOptions);
    document.getElementById('att-open-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        clearFail();
        const sectionId = document.getElementById('att-section').value;
        const {session} = await api('POST',
          `/api/lms/sections/${sectionId}/attendance/sessions`, {
            date: document.getElementById('att-date').value,
            meetingId: document.getElementById('att-meeting').value,
          });
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-adhoc-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        clearFail();
        const sectionId = document.getElementById('att-section').value;
        const {session} = await api('POST',
          `/api/lms/sections/${sectionId}/attendance/adhoc`, {
            date: document.getElementById('adh-date').value,
            start: document.getElementById('adh-start').value,
            end: document.getElementById('adh-end').value,
            type: document.getElementById('adh-type').value,
            title: document.getElementById('adh-title').value,
          });
        toast('أُنشئت الجلسة الإضافية.');
        await renderAttendance(attState.courseId);
        await showAttendanceSession(session.id);
      } catch (err) { fail(err); }
    });
    document.getElementById('att-policy-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        clearFail();
        const value = document.getElementById('att-threshold').value;
        await api('PUT', `/api/lms/courses/${attState.courseId}/attendance/policy`,
          {absenceThreshold: value === '' ? null : Number(value)});
        toast('حُفظ حد غياب المقرر.');
        await renderAttendance(attState.courseId);
      } catch (err) { fail(err); }
    });
    view.querySelectorAll('.att-open-session').forEach((btn) => {
      btn.addEventListener('click', () =>
        showAttendanceSession(btn.dataset.id).catch(fail));
    });
    view.querySelectorAll('.att-unlock').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          clearFail();
          await api('POST', `/api/lms/attendance/sessions/${btn.dataset.id}/unlock`, {});
          toast('فُتح قفل الجلسة 24 ساعة.');
          await renderAttendance(attState.courseId);
        } catch (err) { fail(err); }
      });
    });
    view.querySelectorAll('.att-decide-form').forEach((form) => {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        try {
          clearFail();
          const decision = event.submitter?.value || 'approved';
          await api('POST', `/api/lms/attendance/excuses/${form.dataset.id}/decide`, {
            decision,
            note: document.getElementById(`dec-note-${form.dataset.id}`).value,
          });
          toast(decision === 'approved' ? 'اعتُمد العذر وأصبح الغياب بعذر.' : 'رُفض طلب العذر.');
          await renderAttendance(attState.courseId);
        } catch (err) { fail(err); }
      });
    });
    const regCsv = document.getElementById('att-reg-csv');
    const updateRegCsv = () => {
      const sectionId = document.getElementById('att-reg-section')?.value;
      if (regCsv && sectionId) {
        regCsv.href = `/api/lms/sections/${sectionId}/attendance/register.csv`;
      }
    };
    updateRegCsv();
    document.getElementById('att-reg-section')?.addEventListener('change', updateRegCsv);
    document.getElementById('att-register-form')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        clearFail();
        const sectionId = document.getElementById('att-reg-section').value;
        const data = await api('GET', `/api/lms/sections/${sectionId}/attendance/register`);
        document.getElementById('att-register-box').innerHTML = data.sessions.length
          ? `<div class="table-wrap att-register-wrap"><table>
              <thead><tr><th>الطالب</th>
              ${data.sessions.map((s) => `<th title="${esc(s.date)} ${esc(s.start)}">${esc(s.date.slice(5))}<br><span dir="ltr">${esc(s.start)}</span></th>`).join('')}
              <th>الحضور %</th><th>الغياب %</th></tr></thead>
              <tbody>${data.rows.map((r) => `<tr>
                <td><strong>${esc(r.name)}</strong></td>
                ${r.cells.map((cell) => `<td><span class="badge ${ATT_BADGE[cell] || 'badge-archived'}">${ATT_STATUS[cell] || cell}</span></td>`).join('')}
                <td>${pctText(r.summary.attendancePercent)}</td>
                <td>${pctText(r.summary.absencePercent)}</td></tr>`).join('')}
              </tbody></table></div>
              <p class="logo-sub">سجل ${esc(data.section.name)} · أُنشئ ${fmtDate(data.generatedAt)} · قابل للطباعة والتصدير CSV.</p>`
          : '<div class="empty">لا جلسات حضور في هذه الشعبة بعد.</div>';
      } catch (err) { fail(err); }
    });
  }

  async function renderProgress() {
    setTitle('تقدّمي', 'progress');
    const data = await api('GET', '/api/lms/progress');
    const threshold = data.settings.passThreshold;
    let html = `<div class="print-head"><h1>كشف علامات غير رسمي — مسار الجامعي</h1>
      <p>${esc(me.name)} · أُنشئ في ${fmtDate(data.generatedAt)} · حد النجاح ${threshold}٪</p></div>
      <section class="panel">
      <h2>📈 تقدّمي</h2>
      <p class="logo-sub">نسبك على البنود المصححة فقط؛ البنود غير المصححة أو المخفية النتائج
      تظهر كبيانات غير مكتملة ولا تُحسب صفراً.</p>
      <div class="stat-grid">
        ${[[pctText(data.weightedAverage), 'المتوسط المرجح التقريبي'],
           [`${data.countedCredits}/${data.totalCredits}`, 'ساعات محسوبة/كل الساعات'],
           [data.upcomingDeadlines, 'مواعيد قادمة'],
           [data.courses.length, 'مقرراتي الفعّالة']]
          .map(([num, label]) => `<div class="stat-card"><div class="num" style="font-size:1.5rem">${esc(num)}</div><div class="label">${label}</div></div>`).join('')}
      </div>
      <p class="logo-sub">${esc(data.definitions.weightedAverage)}
      ${data.allFinal ? 'كل علاماتك مكتملة حالياً.' : 'ما زالت لديك بنود غير مكتملة، فالمتوسط تقريبي.'}</p>
      ${definitionsHtml(data.definitions)}
      </section>`;
    html += data.courses.length ? `<div class="course-grid">${data.courses.map((c) => `
      <article class="course-card">
        <div style="display:flex;justify-content:space-between;gap:.6rem">
          <span class="course-code">${esc(c.code)}</span>
          <span class="badge ${c.percentage === null ? 'badge-temp'
            : c.percentage >= threshold ? 'badge-published' : 'badge-dropped'}">
            ${c.percentage === null ? 'لا علامات بعد' : pctText(c.percentage)}</span>
        </div>
        <h3><a href="#/course/${c.courseId}">${esc(c.titleAr)}</a></h3>
        <div class="course-meta"><span>📅 ${esc(c.term)}</span>
          <span>⏱️ ${c.creditHours} ساعة معتمدة</span>
          ${c.sectionName ? `<span>🧩 ${esc(c.sectionName)}</span>` : ''}</div>
        <div class="progress-track" role="img"
          aria-label="نسبتك في ${esc(c.code)}: ${pctText(c.percentage)}">
          <span class="progress-fill ${c.percentage !== null && c.percentage < threshold ? 'below' : ''}"
            style="width:${c.percentage ?? 0}%"></span></div>
        <div class="course-meta">
          <span>بنود مصححة: ${c.gradedCount}/${c.totalItems}</span>
          ${c.incompleteCount ? `<span>غير مكتملة: ${c.incompleteCount}</span>` : ''}
          <span>تسليمات: ${c.completedAssignments}</span>
          <span>مفقودة: ${c.missingAssignments}</span>
          <span>متوسط الاختبارات: ${pctText(c.quizAverage)}</span>
          <span>مواعيد قادمة: ${c.upcomingDeadlines}</span>
          ${c.classAverage !== null
            ? `<span>متوسط الصف (تجميعي، ${c.classCohort} طالباً): ${pctText(c.classAverage)}</span>`
            : '<span>متوسط الصف يظهر عند وجود 5 طلاب ذوي علامات أو أكثر</span>'}
        </div>
        ${c.attendance ? `<div class="course-meta">
          <span>✅ الحضور: <strong>${pctText(c.attendance.attendancePercent)}</strong></span>
          <span>الغياب: ${pctText(c.attendance.absencePercent)} (الحد ${c.attendance.threshold}٪)</span>
          <span>جلسات: ${c.attendance.sessionsHeld}</span>
          ${c.attendance.state === 'over'
            ? '<span class="badge badge-dropped">⚠️ تجاوزت حد الغياب</span>'
            : c.attendance.state === 'approaching'
              ? '<span class="badge badge-temp">قريب من حد الغياب</span>' : ''}
          <a href="#/course/${c.courseId}/attendance">سجل حضوري</a>
        </div>` : ''}
      </article>`).join('')}</div>`
      : '<div class="empty">لم تُسجَّل في مقررات فعّالة بعد. تواصل مع إدارة الجامعة لتسجيلك.</div>';
    const t = data.transcript;
    html += `<section class="panel">
      <h2>🧾 كشف علامات غير رسمي</h2>
      <div class="alert alert-warn">⚠️ ${esc(data.definitions.transcript)}</div>
      <div class="row-actions no-print">
        <a class="btn btn-ghost btn-small" href="/api/lms/progress/transcript.csv">⬇️ تصدير CSV</a>
        <button type="button" class="btn btn-ghost btn-small" onclick="window.print()">🖨️ طباعة الكشف</button>
      </div>
      ${t.rows.length ? `<div class="table-wrap"><table>
        <thead><tr><th>المقرر</th><th>الفصل</th><th>الساعات</th><th>الشعبة</th>
        <th>النسبة</th><th>بنود مصححة</th><th>النتيجة</th></tr></thead>
        <tbody>${t.rows.map((r) => `<tr>
          <td><strong>${esc(r.titleAr)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(r.code)}</bdi></div></td>
          <td>${esc(r.term)}</td><td>${r.creditHours}</td><td>${esc(r.sectionName || '—')}</td>
          <td>${pctText(r.percentage)}</td><td>${r.gradedCount}/${r.totalItems}</td>
          <td>${esc(r.result)}</td></tr>`).join('')}</tbody></table></div>
        <p><strong>المتوسط المرجح التقريبي: ${pctText(t.weightedAverage)}</strong>
        (${t.countedCredits} ساعة محسوبة من ${t.totalCredits})</p>`
        : '<div class="empty">لا مقررات في كشفك بعد.</div>'}
    </section>`;
    view.innerHTML = html;
  }

  let analyticsStudents = [];
  function analyticsStudentRows() {
    const q = document.getElementById('ca-search')?.value.trim().toLowerCase() || '';
    const onlyRisk = document.getElementById('ca-risk')?.checked;
    const sort = document.getElementById('ca-sort')?.value || 'name';
    let rows = analyticsStudents.filter((s) =>
      (!q || s.name.toLowerCase().includes(q) || (s.username || '').includes(q)
        || s.sectionName.includes(q))
      && (!onlyRisk || s.reasons.length));
    rows = [...rows].sort((a, b) => sort === 'percentage'
      ? (a.percentage ?? 999) - (b.percentage ?? 999)
      : sort === 'missing' ? b.missingCount - a.missingCount
        : a.name.localeCompare(b.name, 'ar'));
    return rows.length ? rows.map((s) => `<tr>
      <td><strong>${esc(s.name)}</strong><div class="logo-sub"><bdi dir="ltr">${esc(s.username || '')}</bdi></div></td>
      <td>${esc(s.sectionName || '—')}</td><td>${pctText(s.percentage)}</td>
      <td>${s.gradedCount}/${s.totalItems}${s.incompleteCount ? ` (${s.incompleteCount} غير مكتملة)` : ''}</td>
      <td>${s.submittedCount}</td><td>${s.missingCount}</td><td>${s.lateCount}</td>
      <td>${pctText(s.quizAverage)}</td>
      <td>${s.lastSubmissionAt ? fmtDate(s.lastSubmissionAt) : '—'}</td>
      <td>${s.reasons.length
        ? `<ul class="risk-reasons">${s.reasons.map((r) => `<li>${esc(r.text)}</li>`).join('')}</ul>`
        : '—'}</td></tr>`).join('')
      : '<tr><td colspan="10">لا طلاب مطابقين للبحث/التصفية.</td></tr>';
  }
  async function renderCourseAnalytics(courseId) {
    currentCourseId = courseId;
    const data = await api('GET', `/api/lms/courses/${courseId}/analytics`);
    const c = data.course;
    const m = data.metrics;
    analyticsStudents = data.students;
    setTitle(`تحليلات ${c.code}`, 'courses');
    const cards = [
      [m.enrolled, 'مسجلون فعلياً'], [pctText(m.average), 'المتوسط'],
      [pctText(m.median), 'الوسيط'], [pctText(m.passRate), 'نسبة النجاح'],
      [pctText(m.submissionRate), 'نسبة التسليم'], [pctText(m.lateRate), 'نسبة التأخير'],
      [pctText(m.quizAverage), 'متوسط الاختبارات'],
      [pctText(m.quizCompletionRate), 'إكمال الاختبارات'],
      [m.pendingGrading, 'بانتظار التصحيح'],
      [m.incompleteStudents, 'طلاب ببيانات غير مكتملة'],
      ...(data.attendance ? [
        [pctText(data.attendance.averageAttendance), 'متوسط الحضور'],
        [data.attendance.sessionsHeld, 'جلسات حضور منعقدة'],
        [data.attendance.studentsOver.length, 'تجاوزوا حد الغياب'],
        [data.attendance.pendingExcuses, 'أعذار قيد المراجعة'],
      ] : []),
    ];
    let html = `<div class="print-head"><h1>تحليلات مقرر ${esc(c.code)} — ${esc(c.titleAr)}</h1>
      <p>أُنشئ في ${fmtDate(data.generatedAt)} · حد النجاح ${data.settings.passThreshold}٪</p></div>
      <div class="course-head">
        <span class="course-code" style="text-align:start">${esc(c.code)}</span>
        <h2>📊 تحليلات المقرر — ${esc(c.titleAr)}</h2>
        <div class="course-meta"><span>📅 ${esc(c.term)}</span>
        <span>👥 ${m.enrolled} طالب مسجل</span>
        ${data.readOnly ? '<span class="badge badge-temp">اطّلاع أدمن — قراءة فقط</span>' : ''}</div>
        <div class="row-actions no-print">
          <a class="btn btn-ghost btn-small" href="#/course/${c.id}">عودة إلى المقرر</a>
          <a class="btn btn-ghost btn-small" href="/api/lms/courses/${c.id}/analytics.csv">⬇️ تصدير تقدّم الطلاب CSV</a>
          <button type="button" class="btn btn-ghost btn-small" onclick="window.print()">🖨️ طباعة</button>
        </div>
      </div>
      <div class="stat-grid">${cards.map(([num, label]) =>
        `<div class="stat-card"><div class="num" style="font-size:1.5rem">${esc(num)}</div><div class="label">${label}</div></div>`).join('')}</div>
      ${definitionsHtml(data.definitions)}
      <section class="panel"><h2>توزيع العلامات</h2>
        ${barChartHtml(m.distribution.map((b) => ({
          label: b.label, value: b.count, display: `${b.count} طالب`,
          cls: b.max <= data.settings.passThreshold ? 'danger' : '',
        })))}
        <p class="logo-sub">بلا علامات بعد: ${m.noGradesCount} طالب · بيانات غير مكتملة: ${m.incompleteStudents} طالب.</p>
      </section>`;
    if (m.sections.length > 1) {
      html += `<section class="panel"><h2>مقارنة الشُعب</h2><div class="table-wrap"><table>
        <thead><tr><th>الشعبة</th><th>مسجلون/سعة</th><th>الامتلاء</th><th>المتوسط</th>
        <th>الوسيط</th><th>النجاح</th><th>التسليم</th></tr></thead>
        <tbody>${m.sections.map((sec) => `<tr><td>${esc(sec.name)}</td>
          <td>${sec.enrolled}${sec.capacity ? `/${sec.capacity}` : ''}</td>
          <td>${pctText(sec.fillPercent)}</td><td>${pctText(sec.average)}</td>
          <td>${pctText(sec.median)}</td><td>${pctText(sec.passRate)}</td>
          <td>${pctText(sec.submissionRate)}</td></tr>`).join('')}</tbody></table></div></section>`;
    }
    html += `<section class="panel"><h2>الواجبات</h2>
      ${data.assignments.length ? `<div class="table-wrap"><table>
        <thead><tr><th>الواجب</th><th>الموعد</th><th>تسليم</th><th>تأخير</th>
        <th>مصحح</th><th>متوسط المصحح</th></tr></thead>
        <tbody>${data.assignments.map((a) => `<tr><td>${esc(a.title)}</td>
          <td>${fmtDate(a.dueAt)}</td>
          <td>${a.submitted}/${a.enrolled} (${pctText(a.submissionRate)})</td>
          <td>${a.late} (${pctText(a.lateRate)})</td>
          <td>${a.graded}${a.pending ? ` · ${a.pending} بانتظار التصحيح` : ''}</td>
          <td>${pctText(a.averagePercent)}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty">لا واجبات منشورة في هذا المقرر بعد.</div>'}
      </section>
      <section class="panel"><h2>الاختبارات الإلكترونية</h2>
      ${data.quizzes.length ? `<div class="table-wrap"><table>
        <thead><tr><th>الاختبار</th><th>إكمال</th><th>المتوسط</th><th>مقال بانتظار التصحيح</th><th></th></tr></thead>
        <tbody>${data.quizzes.map((q) => `<tr><td>${esc(q.title)}</td>
          <td>${q.completedStudents}/${q.enrolled} (${pctText(q.completionRate)})</td>
          <td>${pctText(q.averagePercent)}</td><td>${q.pendingEssays}</td>
          <td><a href="${esc(q.resultsLink)}">النتائج وإحصائيات الأسئلة</a></td></tr>`).join('')}
        </tbody></table></div>`
        : '<div class="empty">لا اختبارات منشورة في هذا المقرر بعد.</div>'}
      </section>
      <section class="panel"><h2>تقدّم الطلاب</h2>
        <div class="toolbar no-print">
          <div class="field"><label for="ca-search">بحث بالاسم أو الشعبة</label>
            <input id="ca-search" type="search" placeholder="مثال: أحمد أو شعبة 1"></div>
          <div class="field" style="flex:0 1 13rem"><label for="ca-sort">الفرز</label>
            <select id="ca-sort">
              <option value="name">الاسم</option>
              <option value="percentage">النسبة (الأدنى أولاً)</option>
              <option value="missing">المفقود (الأكثر أولاً)</option>
            </select></div>
          <label class="check-row"><input type="checkbox" id="ca-risk"> المعرّضون للخطر فقط</label>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>الطالب</th><th>الشعبة</th><th>النسبة</th><th>بنود مصححة</th>
          <th>تسليمات</th><th>مفقودة</th><th>متأخرة</th><th>متوسط الاختبارات</th>
          <th>آخر تسليم</th><th>أسباب الخطر</th></tr></thead>
          <tbody id="ca-students"></tbody>
        </table></div>
      </section>`;
    view.innerHTML = html;
    const refresh = () => {
      document.getElementById('ca-students').innerHTML = analyticsStudentRows();
    };
    refresh();
    document.getElementById('ca-search').addEventListener('input', refresh);
    document.getElementById('ca-sort').addEventListener('change', refresh);
    document.getElementById('ca-risk').addEventListener('change', refresh);
  }

  async function route() {
    clearFail();
    clearInterval(attemptTimer);
    clearInterval(attTimer);
    const hash = location.hash || '#/';
    try {
      const courseMatch = hash.match(/^#\/course\/([0-9a-f-]{36})$/u);
      const analyticsMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/analytics$/u);
      const attendanceMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/attendance(?:\?(.*))?$/u);
      const newQuizMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/quiz\/new$/u);
      const qbankMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/qbank$/u);
      const qbankNewMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/qbank\/new$/u);
      const qbankEditMatch = hash.match(/^#\/course\/([0-9a-f-]{36})\/qbank\/([0-9a-f-]{36})\/edit$/u);
      const quizEditMatch = hash.match(/^#\/quiz\/([0-9a-f-]{36})\/edit$/u);
      const quizResultsMatch = hash.match(/^#\/quiz\/([0-9a-f-]{36})\/results$/u);
      const quizMatch = hash.match(/^#\/quiz\/([0-9a-f-]{36})$/u);
      const attemptMatch = hash.match(/^#\/attempt\/([0-9a-f-]{36})$/u);
      const conversationMatch = hash.match(/^#\/messages\/([0-9a-f-]{36})$/u);
      if (qbankEditMatch) await renderBankQuestionEditor(qbankEditMatch[1], qbankEditMatch[2]);
      else if (qbankNewMatch) await renderBankQuestionEditor(qbankNewMatch[1]);
      else if (qbankMatch) await renderQuestionBank(qbankMatch[1]);
      else if (analyticsMatch) await renderCourseAnalytics(analyticsMatch[1]);
      else if (attendanceMatch) {
        const params = Object.fromEntries(
          new URLSearchParams(attendanceMatch[2] || ''));
        await renderAttendance(attendanceMatch[1], params);
      }
      else if (newQuizMatch) await renderQuizBuilder(newQuizMatch[1]);
      else if (quizEditMatch) await renderQuizBuilder(null, quizEditMatch[1]);
      else if (quizResultsMatch) await renderQuizResults(quizResultsMatch[1]);
      else if (quizMatch) await renderQuizDetail(quizMatch[1]);
      else if (attemptMatch) await renderAttempt(attemptMatch[1]);
      else if (courseMatch) await renderCourse(courseMatch[1]);
      else if (conversationMatch) await renderMessages(conversationMatch[1]);
      else if (hash === '#/messages') await renderMessages();
      else if (hash === '#/notifications') await renderNotifications();
      else if (hash === '#/settings') await renderSettings();
      else if (hash === '#/timetable') await renderTimetable();
      else if (hash === '#/progress') await renderProgress();
      else if (hash === '#/courses') await renderCourses();
      else if (hash === '#/new-course') renderNewCourse();
      else await renderDashboard();
    } catch (err) {
      fail(err);
      view.innerHTML = '<div class="empty">تعذّر تحميل الصفحة. حدّث الصفحة أو عد إلى <a href="#/">لوحتك</a>.</div>';
    }
  }
  window.addEventListener('hashchange', route);
  document.getElementById('menu-btn').addEventListener('click', (event) => {
    const open = document.getElementById('sidebar').classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api('POST', '/api/auth/logout', {}).catch(() => {});
    location.href = '/login';
  });

  (async () => {
    try {
      const data = await api('GET', '/api/auth/me');
      me = data.user;
      if (me.mustChangePassword) { location.href = '/change-password'; return; }
      document.getElementById('me-name').textContent = me.name;
      document.getElementById('me-meta').innerHTML =
        `<bdi dir="ltr">${esc(me.username)}</bdi> · ${ROLE_LABEL[me.role]}`;
      document.getElementById('side-role').textContent =
        `منصة التعلم — ${ROLE_LABEL[me.role] || me.role}`;
      document.getElementById('nav-progress').hidden = me.role !== 'student';
      document.getElementById('nav-new-course').hidden = me.role !== 'admin';
      document.getElementById('nav-admin').hidden =
        !['admin', 'registrar', 'department_head'].includes(me.role);
      document.getElementById('nav-admin').textContent =
        me.role === 'admin' ? '🛠️ لوحة تحكم الأدمن'
          : me.role === 'registrar' ? '🛠️ لوحة شؤون الطلبة' : '🛠️ لوحة رئيس القسم';
      if (['admin', 'registrar', 'department_head'].includes(me.role)) {
        try {
          const deptData = await api('GET', '/api/admin/departments');
          departments = deptData.departments;
        } catch { departments = []; }
      }
      window.MasarNotify.init({appBase: ''});
      window.addEventListener('masar-live', async (event) => {
        const payload = event.detail || {};
        const hash = location.hash || '#/';
        if (payload.kind === 'message'
          && hash === `#/messages/${payload.conversationId}`) {
          await renderMessages(payload.conversationId).catch(() => {});
        } else if (payload.kind === 'message' && hash === '#/messages') {
          await renderMessages().catch(() => {});
        } else if (payload.kind === 'notification' && hash === '#/notifications') {
          await renderNotifications().catch(() => {});
        }
      });
      await route();
    } catch { location.href = '/login'; }
  })();
})();
