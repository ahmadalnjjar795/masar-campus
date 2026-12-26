// Shared helpers for login / change-password / admin pages.
(function () {
  const storedTheme = localStorage.getItem('masar.authTheme');
  if (storedTheme) document.documentElement.dataset.theme = storedTheme;

  const STRINGS = {
    ar: {
      brand: 'مسار الجامعي', brandSub: 'بوابة التعلم الجامعية',
      heroTitle: 'حسابك الجامعي الرسمي في مكان واحد',
      heroText: 'المقررات والدروس والاختبارات والدرجات والجدول الدراسي، بحساب رسمي تصدره إدارة الجامعة للطلاب والدكاترة.',
      f1: 'مقررات ودروس منظمة لكل شعبة', f2: 'تسليم الواجبات والاختبارات الإلكترونية', f3: 'درجات وجدول وإعلانات محدثة',
      loginTitle: 'تسجيل الدخول', loginLede: 'أدخل اسم المستخدم وكلمة المرور اللذين سلّمتهما لك إدارة الجامعة.',
      username: 'اسم المستخدم', password: 'كلمة المرور', show: 'إظهار', hide: 'إخفاء',
      loginBtn: 'دخول إلى البوابة', loggingIn: 'جارٍ التحقق…',
      noRegister: 'لا يوجد تسجيل ذاتي. تُصدر الحسابات من إدارة الجامعة فقط، ومن نسي كلمة مروره يراجع الإدارة لإعادة تعيينها.',
      setupNeeded: 'لم يُنشأ حساب الأدمن بعد. افتح صفحة /setup وأنشئ أول حساب أدمن برمز الإعداد، أو استخدم أمر npm run create-admin.',
      changeTitle: 'غيّر كلمة المرور المؤقتة',
      changeLede: 'هذه أول مرة تدخل فيها بكلمة مرور مؤقتة. اختر كلمة مرور جديدة خاصة بك للمتابعة.',
      currentPassword: 'كلمة المرور الحالية (المؤقتة)', newPassword: 'كلمة المرور الجديدة', confirmPassword: 'تأكيد كلمة المرور الجديدة',
      passwordHint: '10 أحرف على الأقل، ولا تستخدم اسم المستخدم نفسه.',
      changeBtn: 'حفظ كلمة المرور والدخول', saving: 'جارٍ الحفظ…',
      mismatch: 'كلمتا المرور الجديدتان غير متطابقتين.',
      changeOk: 'تم تغيير كلمة المرور بنجاح.',
      network: 'تعذّر الاتصال بالخادم. تحقق من الاتصال وحاول مجدداً.',
      theme: 'الوضع الداكن/الفاتح', langBtn: 'EN',
    },
    en: {
      brand: 'Masar Campus', brandSub: 'University learning portal',
      heroTitle: 'Your official university account in one place',
      heroText: 'Courses, lessons, exams, grades and your timetable — with an official account issued by the university administration to students and teachers.',
      f1: 'Organised courses and lessons per section', f2: 'Assignment submission and online quizzes', f3: 'Up-to-date grades, timetable and announcements',
      loginTitle: 'Sign in', loginLede: 'Enter the username and password issued to you by the university administration.',
      username: 'Username', password: 'Password', show: 'Show', hide: 'Hide',
      loginBtn: 'Enter the portal', loggingIn: 'Checking…',
      noRegister: 'There is no self-registration. Accounts are issued by the university administration only; if you forgot your password, ask the administration to reset it.',
      setupNeeded: 'The admin account has not been created yet. Open /setup to create the first admin with the setup token, or run: npm run create-admin.',
      changeTitle: 'Change your temporary password',
      changeLede: 'This is your first sign-in with a temporary password. Choose your own new password to continue.',
      currentPassword: 'Current (temporary) password', newPassword: 'New password', confirmPassword: 'Confirm new password',
      passwordHint: 'At least 10 characters, and not your username.',
      changeBtn: 'Save password and continue', saving: 'Saving…',
      mismatch: 'The new passwords do not match.',
      changeOk: 'Password changed successfully.',
      network: 'Could not reach the server. Check your connection and try again.',
      theme: 'Dark/light mode', langBtn: 'عربي',
    },
  };

  let lang = localStorage.getItem('masar.authLang') || 'ar';
  const t = (key) => (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.ar[key] || key;

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.textContent = t('langBtn');
    document.querySelectorAll('.password-toggle').forEach((btn) => {
      const input = btn.parentElement.querySelector('input');
      btn.textContent = input && input.type === 'text' ? t('hide') : t('show');
    });
  }

  async function api(path, body) {
    let res;
    try {
      res = await fetch(path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: body === undefined ? {} : {'Content-Type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: 'no-store',
      });
    } catch { throw new Error(t('network')); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.message || t('network'));
      err.code = data.error; err.status = res.status;
      throw err;
    }
    return data;
  }

  function showAlert(id, message, kind = 'error') {
    const box = document.getElementById(id);
    if (!box) return;
    box.className = `alert alert-${kind}`;
    box.textContent = message;
    box.hidden = !message;
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLang();
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) langBtn.addEventListener('click', () => {
      lang = lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('masar.authLang', lang);
      applyLang();
      document.dispatchEvent(new CustomEvent('masar:lang', {detail: lang}));
    });
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme === 'dark'
        || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
      const next = dark ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('masar.authTheme', next);
    });
    document.querySelectorAll('.password-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = btn.parentElement.querySelector('input');
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.textContent = input.type === 'text' ? t('hide') : t('show');
        input.focus();
      });
    });
  });

  window.MasarAuth = {api, t, showAlert, get lang() { return lang; }};
})();
