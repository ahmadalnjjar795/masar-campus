var lf = [
    { view: `dashboard`, icon: Sd, ar: `لوحة التحكم`, en: `Dashboard` },
    { view: `courses`, icon: Yu, ar: `مقرراتي`, en: `My courses` },
    { view: `exams`, icon: hd, ar: `الاختبارات`, en: `Exams` },
    { view: `grades`, icon: yd, ar: `الدرجات`, en: `Grades` },
    { view: `schedule`, icon: $u, ar: `المواعيد والجدول`, en: `Dates & timetable` },
    { view: `announcements`, icon: Ed, ar: `الإعلانات`, en: `Announcements` },
    { view: `profile`, icon: qd, ar: `الملف الشخصي`, en: `Profile` },
    { view: `lab`, icon: Ld, ar: `مختبر البوابة`, en: `Portal lab` },
  ],
  uf = {
    dashboard: { ar: `لوحة التحكم`, en: `Dashboard` },
    courses: { ar: `مقرراتي`, en: `My courses` },
    course: { ar: `تفاصيل المقرر`, en: `Course details` },
    exams: { ar: `الاختبارات`, en: `Exams` },
    grades: { ar: `الدرجات`, en: `Grades` },
    schedule: { ar: `المواعيد والجدول`, en: `Dates & timetable` },
    announcements: { ar: `الإعلانات`, en: `Announcements` },
    profile: { ar: `الملف الشخصي`, en: `Profile` },
    lab: { ar: `مختبر البوابة`, en: `Portal lab` },
    notFound: { ar: `رابط غير موجود`, en: `Link not found` },
  };
function df({
  now,
  student: e,
  view: t,
  examCount: n,
  onNavigate: r,
  onLogout: i,
  children: a,
}) {
  const number=T();
  let { t: o, p: s, lang: c, toggleLang: l } = ne(),
    { long: u } = re(),
    [d, f] = (0, b.useState)(!1),
    [authUser, setAuthUser] = (0, b.useState)(null);
  (0, b.useEffect)(() => {
    if (!m5OnHost()) return;
    let active = true;
    fetch('/api/auth/me', {cache: 'no-store'})
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (active && data?.user) setAuthUser(data.user); })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  const roleLabel = authUser ? ({admin: o('أدمن','Admin'), teacher: o('دكتور/مدرّس','Teacher'), student: o('طالب','Student')})[authUser.role] : null;
  let
    p = (0, C.jsx)(`nav`, {
      "aria-label": o(`التنقل الرئيسي`, `Main navigation`),
      className: `flex flex-col gap-1`,
      children: lf.map((e) => {
        let n = e.icon;
        return (0, C.jsxs)(
          `a`,
          {
            href: `#/${e.view}`,
            "aria-current": t === e.view ? "page" : undefined,
            className: `nav-item`,
            "data-active":
              t === e.view || (t === `course` && e.view === `courses`),
            onClick: () => f(!1),
            children: [
              (0, C.jsx)(n, { size: 19, strokeWidth: 1.9 }),
              (0, C.jsx)(`span`, { children: o(e.ar, e.en) }),
            ],
          },
          e.view,
        );
      }),
    }),
    m = (0, C.jsxs)(`div`, {
      className: `flex items-center gap-3`,
      children: [
        (0, C.jsx)(`div`, {
          className: `grid h-11 w-11 place-items-center rounded-2xl bg-gradient-primary text-white shadow-lift`,
          children: (0, C.jsx)(yd, { size: 22, strokeWidth: 2 }),
        }),
        (0, C.jsxs)(`div`, {
          className: `min-w-0`,
          children: [
            (0, C.jsx)(`p`, {
              className: `text-[1.05rem] font-bold leading-tight text-ink-main`,
              children: o(`مسار الجامعي`, `Masar Campus`),
            }),
            (0, C.jsx)(`p`, {
              className: `fs-small text-ink-muted`,
              children: o(`بوابة الطالب`, `Student portal`),
            }),
          ],
        }),
      ],
    }),
    h = (0, C.jsxs)(`div`, {
      className: `mt-auto space-y-3`,
      children: [
        (0, C.jsxs)(`div`, {
          className: `rounded-xl2 border border-line-main bg-primary-mist p-3`,
          children: [
            (0, C.jsx)(`p`, {
              className: `fs-small font-semibold text-primary-deep`,
              children: o(`الفصل الحالي`, `Current semester`),
            }),
            (0, C.jsx)(`p`, {
              className: `fs-small mt-1 text-ink-soft`,
              children: s(Zd),
            }),
          ],
        }),
        authUser?.role === `admin` &&
          (0, C.jsx)(`a`, {
            href: `/admin`,
            className: `btn-primary w-full`,
            children: o(`لوحة تحكم الأدمن`, `Admin control panel`),
          }),
        authUser &&
          (0, C.jsx)(`a`, {
            href: `/change-password`,
            className: `btn-ghost w-full`,
            children: o(`تغيير كلمة المرور`, `Change password`),
          }),
        (0, C.jsxs)(`button`, {
          className: `btn-ghost w-full`,
          onClick: i,
          children: [
            (0, C.jsx)(wd, {
              size: 17,
              strokeWidth: 1.9,
              className: `rtl:rotate-180`,
            }),
            o(`تسجيل الخروج`, `Sign out`),
          ],
        }),
      ],
    });
  (0, b.useEffect)(() => {
    if (!d) return;
    const onKey = (event) => {
      if (event.key === `Escape`) f(!1);
    };
    window.addEventListener(`keydown`, onKey);
    return () => window.removeEventListener(`keydown`, onKey);
  }, [d]);
  return (0, C.jsxs)(`div`, {
    className: `min-h-screen bg-canvas-main`,
    children: [
      (0, C.jsx)(`button`, {
        type: `button`,
        className: `masar-skip-link`,
        onClick: () => {
          const main = document.getElementById(`masar-main`);
          main?.focus({ preventScroll: true });
          main?.scrollIntoView({ block: `start` });
        },
        children: o(`تخطَّ إلى المحتوى`, `Skip to content`),
      }),
      (0, C.jsxs)(`aside`, {
        className: `masar-slim-nav fixed inset-y-0 start-0 z-40 hidden w-[268px] flex-col gap-6 border-e border-line-main bg-white px-4 py-5 lg:flex`,
        children: [m, p, h],
      }),
      (0, C.jsx)(Rc, {
        children:
          d &&
          (0, C.jsxs)(C.Fragment, {
            children: [
              (0, C.jsx)(Du.div, {
                className: `fixed inset-0 z-40 bg-ink-main/30 backdrop-blur-sm lg:hidden`,
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                onClick: () => f(!1),
              }),
              (0, C.jsxs)(Du.aside, {
                className: `fixed inset-y-0 start-0 z-50 flex w-[280px] flex-col gap-6 overflow-y-auto bg-white px-4 py-5 lg:hidden`,
                initial: { x: c === `ar` ? 300 : -300 },
                animate: { x: 0 },
                exit: { x: c === `ar` ? 300 : -300 },
                transition: { type: `spring`, stiffness: 320, damping: 32 },
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `flex items-start justify-between gap-2`,
                    children: [
                      m,
                      (0, C.jsx)(`button`, {
                        "aria-label": o(`إغلاق`, `Close`),
                        className: `masar-touch rounded-lg p-1.5 text-ink-muted hover:bg-line-soft`,
                        onClick: () => f(!1),
                        children: (0, C.jsx)(Yd, { size: 20 }),
                      }),
                    ],
                  }),
                  p,
                  h,
                ],
              }),
            ],
          }),
      }),
      (0, C.jsxs)(`div`, {
        className: `lg:ps-[268px]`,
        children: [
          (0, C.jsx)(`header`, {
            className: `sticky top-0 z-30 border-b border-line-main bg-white/85 backdrop-blur-md`,
            children: (0, C.jsxs)(`div`, {
              className: `masar-portal-header flex items-center gap-3 px-4 py-3 sm:px-6`,
              children: [
                (0, C.jsx)(`button`, {
                  "aria-label": o(`القائمة`, `Menu`),
                  "aria-expanded": d,
                  className: `rounded-xl border border-line-main p-2 text-ink-soft lg:hidden`,
                  onClick: () => f(!0),
                  children: (0, C.jsx)(Ad, { size: 20 }),
                }),
                (0, C.jsxs)(`div`, {
                  className: `min-w-0 flex-1`,
                  children: [
                    (0, C.jsx)(`h1`, {
                      className: `masar-title-wrap text-[1.05rem] font-bold text-ink-main sm:text-[1.2rem]`,
                      children: o(uf[t].ar, uf[t].en),
                    }),
                    masarEl("span", {
                      className:
                        "masar-demo-badge pill bg-primary-mist text-primary",
                      children: o("بيانات تجريبية", "Demo data"),
                    }),
                    (0, C.jsx)(`p`, {
                      className: `fs-small hidden truncate text-ink-muted sm:block`,
                      children: mxIso(u(now)),
                    }),
                  ],
                }),
                (0, C.jsxs)(`button`, {
                  className: `flex items-center gap-1.5 rounded-xl border border-line-main bg-white px-2.5 py-2 text-ink-soft transition hover:border-primary-light hover:text-primary`,
                  onClick: l,
                  "aria-label": o(`تغيير اللغة`, `Switch language`),
                  children: [
                    (0, C.jsx)(td, { size: 16, className: `rotate-90` }),
                    (0, C.jsx)(`span`, {
                      className: `fs-small font-bold`,
                      children: c === `ar` ? `EN` : `ع`,
                    }),
                  ],
                }),
                (0, C.jsxs)(`a`, {
                  href: "#/exams",
                  className: `masar-exam-link relative inline-flex rounded-xl border border-line-main bg-white p-2 text-ink-soft transition hover:text-primary`,
                  "aria-label": `${o(`الاختبارات القادمة`, `Upcoming exams`)}: ${number(n)}`,
                  title: o(`الاختبارات القادمة`, `Upcoming exams`),
                  children: [
                    (0, C.jsx)($u, { size: 19, strokeWidth: 1.9, "aria-hidden": true }),
                    masarEl("span", {className:"masar-exam-label fs-small font-semibold", "aria-hidden":true, children:o("الاختبارات القادمة", "Upcoming exams")}),
                    n > 0 &&
                      (0, C.jsx)(`span`, {
                        className: `absolute -end-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-warn-main px-1 text-[10px] font-bold text-white`,
                        children: number(n),
                      }),
                  ],
                }),
                (0, C.jsxs)(`button`, {
                  className: `flex items-center gap-2 rounded-xl border border-line-main bg-white py-1.5 pe-3 ps-1.5 transition hover:border-primary-light`,
                  onClick: () => r(`profile`),
                  "aria-label": o(`الملف الشخصي`, `Profile`),
                  children: [
                    (0, C.jsx)(`span`, {
                      className: `grid h-8 w-8 place-items-center rounded-lg bg-primary-soft text-[0.72rem] font-bold text-primary`,
                      children: s(e.initials),
                    }),
                    (0, C.jsxs)(`span`, {
                      className: `hidden text-start sm:block`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `block text-[0.82rem] font-bold leading-tight text-ink-main`,
                          children: authUser ? authUser.name : s(e.name),
                        }),
                        (0, C.jsx)(`span`, {
                          className: `block text-[0.7rem] text-ink-muted`,
                          children: authUser ? `${roleLabel} · ${authUser.username}` : mxIso(String(e.studentNo)),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          }),
          (0, C.jsx)(`main`, {
            id: "masar-main",
            tabIndex: -1,
            className: `masar-route-focus mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 sm:py-6`,
            children: a,
          }),
        ],
      }),
    ],
  });
}
function ff({ onSelect: e, gated = false, resetDone = false }) {
  let { t, p: n, lang: r, toggleLang } = ne(),
    i = r === `ar` ? Hu : Wu;
  return (0, C.jsxs)(`div`, {
    className: `min-h-screen bg-canvas-main lg:grid lg:grid-cols-[1.05fr_1fr]`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `masar-signin-hero relative overflow-hidden bg-primary-deep text-white`,
        children: [
          (0, C.jsx)(`img`, {
            src: `data:image/jpeg;base64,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`,
            alt: t(`مكتبة الجامعة`, `University library`),
            className: `absolute inset-0 h-full w-full object-cover opacity-35`,
          }),
          (0, C.jsx)(`div`, {
            className: `absolute inset-0 bg-gradient-to-t from-primary-deep via-primary-deep/80 to-primary-main/40`,
          }),
          (0, C.jsxs)(`div`, {
            className: `masar-hero-inner relative flex h-full flex-col justify-between gap-10 px-5 py-8 sm:px-10 sm:py-12`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `flex items-center gap-3`,
                children: [
                  (0, C.jsx)(`div`, {
                    className: `grid h-11 w-11 place-items-center rounded-2xl bg-white/15 backdrop-blur`,
                    children: (0, C.jsx)(yd, { size: 22 }),
                  }),
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `text-lg font-bold leading-tight`,
                        children: t(`مسار الجامعي`, `Masar Campus`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-white/70`,
                        children: t(`بوابة الطالب`, `Student portal`),
                      }),
                    ],
                  }),
                  mx('button',{type:'button',className:'masar-touch ms-auto rounded-xl border border-white/30 px-2 text-white',onClick:toggleLang,'aria-label':t('تغيير اللغة','Switch language')},r==='ar'?'EN':'ع'),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `max-w-lg`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `pill mb-4 bg-white/15 text-white`,
                    children: n(Zd),
                  }),
                  (0, C.jsx)(`h1`, {
                    className: `fs-hero font-bold`,
                    children: t(
                      `كل ما تحتاجه لدراستك، في مكان واحد.`,
                      `Everything you need for your studies, in one place.`,
                    ),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `mt-4 text-white/80`,
                    children: t(
                      `مقرراتك، دروسك، فيديوهاتك، اختباراتك ودرجاتك — كل شيء منظّم في صفحة واحدة تخصك أنت.`,
                      `Your courses, lessons, videos, exams and grades — all organised in one page that belongs to you.`,
                    ),
                  }),
                  mx('button',{type:'button',className:'masar-account-jump',onClick:()=>{const account=document.getElementById('masar-demo-accounts');account?.focus({preventScroll:true});account?.scrollIntoView({block:'start'});}},t('اذهب إلى الحسابات التجريبية','Go to demo accounts')),
                  (0, C.jsx)(`div`, {
                    className: `masar-signin-features mt-7 grid gap-3 sm:grid-cols-3`,
                    children: [
                      { icon: Yu, ar: `مقررات ودروس`, en: `Courses & lessons` },
                      {
                        icon: $u,
                        ar: `جدول واختبارات`,
                        en: `Timetable & exams`,
                      },
                      { icon: Fd, ar: `درجات تجريبية`, en: `Demo grades` },
                    ].map((e) =>
                      (0, C.jsxs)(
                        `div`,
                        {
                          className: `rounded-xl2 border border-white/15 bg-white/10 p-3 backdrop-blur-sm`,
                          children: [
                            (0, C.jsx)(e.icon, {
                              size: 18,
                              className: `mb-2 text-white/90`,
                              strokeWidth: 1.9,
                            }),
                            (0, C.jsx)(`p`, {
                              className: `fs-small font-semibold`,
                              children: t(e.ar, e.en),
                            }),
                          ],
                        },
                        e.en,
                      ),
                    ),
                  }),
                ],
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-white/60`,
                children: t(
                  `جامعة المثال — بيئة تجريبية للعرض`,
                  `Sample University — demo environment`,
                ),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `masar-signin-lower flex items-center justify-center px-5 py-10 sm:px-8`,
        children: (0, C.jsxs)(`div`, {
          className: `w-full max-w-md`,
          children: [
            (0, C.jsx)(`h2`, {
              id:"masar-demo-accounts",tabIndex:-1,className: `masar-account-box fs-display font-bold text-ink-main`,
              children: t(`تسجيل الدخول`, `Sign in`),
            }),
            (0, C.jsx)(`p`, {
              className: `mt-2 text-ink-soft`,
              children: t(
                `اختر حسابًا تجريبيًا للدخول إلى البوابة مباشرة.`,
                `Pick a demo account to enter the portal instantly.`,
              ),
            }),
            gated && mx(MxUnavailable,{signedOut:true}),
            resetDone && mx("p",{role:"status",className:"mt-2 text-primary font-semibold"},t("أُعيد ضبط نسخة العرض.","Demo data reset.")),
            (0, C.jsx)(`div`, {
              className: `mt-6 space-y-3`,
              children: Xd.map((t, r) =>
                (0, C.jsxs)(
                  Du.button,
                  {
                    initial: { opacity: 0, y: 14 },
                    animate: { opacity: 1, y: 0 },
                    transition: { delay: 0.06 * r, duration: 0.45 },
                    onClick: () => e(t),
                    className: `group flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3.5 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-primary-light hover:shadow-lift`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-[0.8rem] font-bold text-primary`,
                        children: n(t.initials),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `min-w-0 flex-1`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `block masar-title-wrap font-bold text-ink-main`,
                            children: n(t.name),
                          }),
                          (0, C.jsxs)(`span`, {
                            className: `fs-small block masar-title-wrap text-ink-muted`,
                            children: [n(t.major), ` · `, n(t.level)],
                          }),
                        ],
                      }),
                      (0, C.jsx)(i, {
                        size: 18,
                        className: `shrink-0 text-ink-faint transition group-hover:text-primary rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5`,
                      }),
                    ],
                  },
                  t.id,
                ),
              ),
            }),
            (0, C.jsxs)(`div`, {
              className: `mt-6 rounded-xl2 border border-line-main bg-white p-4`,
              children: [
                (0, C.jsx)(`p`, {
                  className: `fs-small font-semibold text-ink-main`,
                  children: t(`حسابك الجامعي؟`, `Your university account?`),
                }),
                (0, C.jsx)(`p`, {
                  className: `fs-small mt-1 text-ink-muted`,
                  children: t(
                    `هذه نسخة تجريبية ببيانات جاهزة — يمكن ربطها بنظام الجامعة الحقيقي لاحقًا.`,
                    `This is a demo build with sample data — it can be connected to your real university system later.`,
                  ),
                }),
              ],
            }),
          ],
        }),
      }),
    ],
  });
}
function pf({ value: e, tone: t = `primary` }) {
  return (0, C.jsx)(`div`, {
    className: `h-2 w-full overflow-hidden rounded-full bg-line-soft`,
    children: (0, C.jsx)(`div`, {
      className: `h-full rounded-full ${t === `accent` ? `bg-accent-main` : t === `warn` ? `bg-warn-main` : `bg-gradient-to-r from-primary-main to-accent-main`} transition-all duration-700`,
      style: { width: `${Math.min(100, Math.max(0, e))}%` },
    }),
  });
}
function mf({ icon: e, label: t, value: n, hint: r, tone: i = `primary` }) {
  return (0, C.jsxs)(`div`, {
    className: `card card-hover p-4`,
    children: [
      (0, C.jsx)(`div`, {
        className: `flex items-start justify-between gap-2`,
        children: (0, C.jsx)(`div`, {
          className: `grid h-10 w-10 shrink-0 place-items-center rounded-xl ${{ primary: `bg-primary-soft text-primary`, accent: `bg-accent-soft text-accent-deep`, warn: `bg-warn-soft text-warn-main`, ink: `bg-line-soft text-ink-soft` }[i]}`,
          children: (0, C.jsx)(e, { size: 19, strokeWidth: 1.9 }),
        }),
      }),
      (0, C.jsx)(`p`, {
        className: `fs-stat mt-3 font-bold text-ink-main`,
        children: n,
      }),
      (0, C.jsx)(`p`, {
        className: `fs-small mt-0.5 font-semibold text-ink-soft`,
        children: t,
      }),
      (0, C.jsx)(`p`, {
        className: `fs-small mt-1 text-ink-muted`,
        children: r,
      }),
    ],
  });
}
function hf({ title: e, action: t }) {
  return (0, C.jsxs)(`div`, {
    className: `mb-3 flex items-center justify-between gap-3`,
    children: [
      (0, C.jsx)(`h2`, {
        className: `fs-subheading font-bold text-ink-main`,
        children: e,
      }),
      t,
    ],
  });
}
function gf({ letter: e }) {
  let { t } = ne();
  return (0, C.jsx)(`span`, {
    className: `pill ${e.startsWith(`A`) ? `bg-accent-soft text-accent-deep` : e.startsWith(`B`) ? `bg-primary-soft text-primary` : e.startsWith(`C`) ? `bg-warn-soft text-warn-main` : e === `—` ? `bg-line-soft text-ink-muted` : `bg-red-50 text-red-600`}`,
    children: e === `—` ? t(`قيد التقييم`, `In progress`) : e,
  });
}
function _f({
  data,
  now,
  student: e,
  onGoExams: n,
  onGoCourses: r,
  onGoSchedule: i,
  nextStudy,onResumeStudy,
}) {
  const { courses: $, schedule: nf, exams } = data;
  let { t: a, p: o, lang: s } = ne(),
    c = T(),
    { weekday: l, time: u } = re(),
    d = s === `ar` ? Hu : Wu,
    f = s === `ar` ? td : rd,
    p = now,
    m = Number(masarHour.format(p)),
    h =
      m < 12
        ? a(`صباح الخير`, `Good morning`)
        : m < 17
          ? a(`مساء النور`, `Good afternoon`)
          : a(`مساء الخير`, `Good evening`),
    g = (nf[masarCalendarDay(p).getUTCDay()] || []).map(item=>item.courseId===mxRoomChange.courseId&&item.kind.en==="Lab"?{...item,room:mxISODate(masarCalendarDay(p))===mxRoomChange.date?mxRoomChange.updated:mxRoomChange.previous}:item),
    _ = masarUpcoming(exams, p),
    v = _[0],
    y = v ? masarDaysUntil(v.date, p) : null,
    b = Math.max(...sf.map((e) => e.hours)),
    x = $.reduce((e, t) => e + t.credits, 0);
  return (0, C.jsxs)(`div`, {
    className: `space-y-6`,
    children: [
      (0, C.jsxs)(Du.section, {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5 },
        className: `relative overflow-hidden rounded-xl3 bg-gradient-primary p-5 text-white shadow-lift sm:p-7`,
        children: [
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full bg-white/15 blur-2xl`,
          }),
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -bottom-24 start-10 h-48 w-48 rounded-full bg-accent-main/30 blur-3xl`,
          }),
          (0, C.jsxs)(`div`, {
            className: `relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `min-w-0`,
                children: [
                  (0, C.jsxs)(`p`, {
                    className: `fs-small font-semibold text-white/75`,
                    children: [h, ` 👋`],
                  }),
                  (0, C.jsx)(`h2`, {
                    className: `fs-display mt-1 font-bold`,
                    children: o(e.name),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `mt-2 text-white/85`,
                    children: [o(e.major), ` · `, o(e.level)],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-4 flex flex-wrap items-center gap-2`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `pill bg-white/15 text-white`,
                        children: o(Zd),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `pill bg-white/15 text-white`,
                        children: [
                          a(`الرقم الجامعي`, `Student ID`),
                          ` `,
                          mxIso(e.studentNo),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-5 flex flex-wrap gap-2`,
                    children: [
                      (0, C.jsxs)(`button`, {
                        onClick: onResumeStudy,
                        className: `masar-touch inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[0.9rem] font-bold text-primary-deep transition hover:bg-white/90`,
                        children: [
                          (0, C.jsx)(Yu, { size: 17 }),
                          a(`متابعة الدراسة`, `Continue studying`),
                        ],
                      }),
                      (0, C.jsxs)(`button`, {
                        onClick: i,
                        className: `masar-touch inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-[0.9rem] font-bold text-white backdrop-blur transition hover:bg-white/20`,
                        children: [
                          (0, C.jsx)(Zu, { size: 17 }),
                          a(`جدول اليوم`, `Today’s timetable`),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `flex shrink-0 items-center gap-4 rounded-xl3 border border-white/20 bg-white/10 p-4 backdrop-blur-md`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `relative grid h-20 w-20 place-items-center`,
                    children: [
                      (0, C.jsxs)(`svg`, {
                        viewBox: `0 0 100 100`,
                        className: `h-20 w-20 -rotate-90`,
                        children: [
                          (0, C.jsx)(`circle`, {
                            cx: `50`,
                            cy: `50`,
                            r: `42`,
                            fill: `none`,
                            stroke: `rgba(255,255,255,0.22)`,
                            strokeWidth: `9`,
                          }),
                          (0, C.jsx)(`circle`, {
                            cx: `50`,
                            cy: `50`,
                            r: `42`,
                            fill: `none`,
                            stroke: `#FFFFFF`,
                            strokeWidth: `9`,
                            strokeLinecap: `round`,
                            strokeDasharray: `${(e.gpa / 4) * 264} 264`,
                          }),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `absolute text-center`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `block text-lg font-bold leading-none`,
                            children: mxIso(e.gpa.toFixed(2)),
                          }),
                          (0, C.jsx)(`span`, {
                            className: `block text-[0.6rem] text-white/70`,
                            children: `GPA`,
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-white/70`,
                        children: mx("a",{href:"#/grades/plan",className:"masar-item-link underline"},a("الساعات المنجزة","Credits earned")),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `text-xl font-bold`,
                        children: [
                          masarPair(c,e.creditsDone,e.creditsTotal),
                        ],
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `fs-small mt-2 text-white/70`,
                        children: [
                          a(`التقدير العام`, `Standing`),
                          `: `,
                          a(`ممتاز`, `Excellent`),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      mx(MxStudyNext,{data,now,next:nextStudy}),
      (0, C.jsxs)(`section`, {
        className: `grid grid-cols-2 gap-3 lg:grid-cols-4`,
        children: [
          (0, C.jsx)(mf, {
            icon: Yu,
            label: a(`المقررات المسجّلة`, `Registered courses`),
            value: c($.length),
            hint: mxDuration(x,"credit",a,c),
          }),
          (0, C.jsx)(mf, {
            icon: hd,
            label: a(`اختبارات قادمة`, `Upcoming exams`),
            value: c(_.length),
            hint: _.length
              ? masarExamTimeZone(a)
              : a(`لا توجد اختبارات قادمة`, `No upcoming exams`),
            tone: `warn`,
          }),
          (0, C.jsx)(mf, {
            icon: yd,
            label: a(`المعدل التراكمي`, `Cumulative GPA`),
            value: e.gpa.toFixed(2),
            hint: a(`من 4.00`, `out of 4.00`),
            tone: `accent`,
          }),
          (0, C.jsx)(mf, {
            icon: Zu,
            label: a(`أقرب اختبار`, `Next exam`),
            value: !v
              ? `—`
              : y === 0
                ? a(`اليوم`, `Today`)
                : mxDuration(y,"day",a,c),
            hint: v
              ? mx("span",null,mxIso(u(v.date))," · ",mxIso($.find((course) => course.id === v.courseId).code))
              : a(`لا توجد اختبارات قادمة`, `No upcoming exams`),
            tone: `ink`,
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        className: `grid gap-4 lg:grid-cols-[1.25fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`محاضرات اليوم`, `Today’s classes`),
                action: (0, C.jsxs)(`button`, {
                  onClick: i,
                  className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
                  children: [
                    a(`الجدول الكامل`, `Full timetable`),
                    (0, C.jsx)(f, { size: 15 }),
                  ],
                }),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mb-3 text-ink-muted`,
                children: l(p),
              }),
              g.length === 0
                ? (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 border border-dashed border-line-main bg-primary-mist p-6 text-center`,
                    children: [
                      (0, C.jsx)(Ld, {
                        size: 22,
                        className: `mx-auto text-primary`,
                      }),
                      (0, C.jsx)(`p`, {
                        className: `mt-2 font-semibold text-ink-main`,
                        children: a(
                          `لا توجد محاضرات اليوم`,
                          `No classes today`,
                        ),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small mt-1 text-ink-muted`,
                        children: a(
                          `يوم جيد للمراجعة والتحضير للاختبارات.`,
                          `A good day to revise and prepare for exams.`,
                        ),
                      }),
                    ],
                  })
                : (0, C.jsx)(`ul`, {
                    className: `space-y-2.5`,
                    children: g.map((e) => {
                      let n = $.find((t) => t.id === e.courseId);
                      return n
                        ? (0, C.jsx)(
                            `li`,
                            {
                              children: (0, C.jsxs)(`a`, {
                                href: masarCoursePath(n.id),
                                className: `flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3 text-start transition hover:border-primary-light hover:bg-primary-mist`,
                                children: [
                                  (0, C.jsxs)(`span`, {
                                    className: `grid w-[70px] shrink-0 place-items-center rounded-xl bg-primary-soft py-1.5 text-primary`,
                                    children: [
                                      (0, C.jsx)(`span`, {
                                        className: `text-[0.82rem] font-bold leading-tight`,
                                        children: mxIso(mxDigits(e.time,s)),
                                      }),
                                      (0, C.jsx)(`span`, {
                                        className: `text-[0.65rem] leading-tight opacity-80`,
                                        children: mxIso(mxDigits(e.end,s)),
                                      }),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `min-w-0 flex-1`,
                                    children: [
                                      (0, C.jsx)(`span`, {
                                        className: `block masar-title-wrap font-semibold text-ink-main`,
                                        children: o(n.title),
                                      }),
                                      (0, C.jsxs)(`span`, {
                                        className: `fs-small flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-muted`,
                                        children: [
                                          (0, C.jsxs)(`span`, {
                                            className: `flex items-center gap-1`,
                                            children: [
                                              (0, C.jsx)(Od, { size: 12 }),
                                              ` `,
                                              o(e.room),
                                            ],
                                          }),
                                          (0, C.jsx)(`span`, {
                                            className: `pill bg-accent-soft px-2 py-0 text-[0.7rem] text-accent-deep`,
                                            children: o(e.kind),
                                          }),
                                        ],
                                      }),
                                    ],
                                  }),
                                  (0, C.jsx)(f, {
                                    size: 16,
                                    className: `shrink-0 text-ink-faint`,
                                  }),
                                ],
                              }),
                            },
                            `${e.courseId}-${e.time}`,
                          )
                        : null;
                    }),
                  }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`اختبارات قادمة`, `Upcoming exams`),
                action: (0, C.jsxs)(`button`, {
                  onClick: n,
                  className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
                  children: [a(`الكل`, `All`), (0, C.jsx)(f, { size: 15 })],
                }),
              }),
              (0, C.jsx)(`ul`, {
                className: `space-y-2.5`,
                children: _.length
                  ? _.slice(0, 3).map((e) => {
                      let t = $.find((t) => t.id === e.courseId),
                        n = masarDaysUntil(e.date, p);
                      return (0, C.jsx)(
                        `li`,
                        {
                          className: `rounded-xl2 border border-line-main p-3`,
                          children: (0, C.jsxs)(`div`, {
                            className: `flex items-start justify-between gap-2`,
                            children: [
                              (0, C.jsxs)(`div`, {
                                className: `min-w-0`,
                                children: [
                                  (0, C.jsx)(`p`, {
                                    className: `masar-title-wrap text-[0.92rem] font-semibold text-ink-main`,
                                    children: o(e.title),
                                  }),
                                  (0, C.jsxs)(`p`, {
                                    className: `fs-small mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-muted`,
                                    children: [
                                      (0, C.jsxs)(`span`, {
                                        className: `flex items-center gap-1`,
                                        children: [
                                          (0, C.jsx)(dd, { size: 12 }),
                                          ` `,
                                          mxIso(u(e.date)),
                                        ],
                                      }),
                                      (0, C.jsx)(`span`, { children: mxIso(t?.code) }),
                                    ],
                                  }),
                                ],
                              }),
                              (0, C.jsx)(`span`, {
                                className: `pill shrink-0 ${n <= 3 ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                                children: masarExamLabel(e, p, a, c),
                              }),
                            ],
                          }),
                        },
                        e.id,
                      );
                    })
                  : masarEl(`li`, { children: masarEmptyExams(a) }),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        children: [
          (0, C.jsx)(hf, {
            title: a(`مقرراتي هذا الفصل`, `This semester’s courses`),
            action: (0, C.jsxs)(`button`, {
              onClick: r,
              className: `masar-touch fs-small flex items-center gap-1 font-semibold text-primary`,
              children: [
                a(`عرض الكل`, `View all`),
                ` `,
                (0, C.jsx)(d, { size: 15 }),
              ],
            }),
          }),
          (0, C.jsx)(`div`, {
            className: `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`,
            children: $.slice(0, 3).map((e, n) =>
              (0, C.jsxs)(
                Du.a,
                {
                  initial: { opacity: 0, y: 14 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay: n * 0.05, duration: 0.4 },
                  href: masarCoursePath(e.id),
                  className: `card card-hover block overflow-hidden text-start`,
                  children: [
                    (0, C.jsxs)(`div`, {
                      className: `relative h-32 overflow-hidden`,
                      children: [
                        (0, C.jsx)(`img`, {
                          src: e.image, decoding: "async", loading: "lazy",
                          alt: o(e.title),
                          className: `h-full w-full object-cover`,
                        }),
                        (0, C.jsx)(`span`, {
                          className: `pill absolute end-3 top-3 bg-white/90 text-primary-deep`,
                          children: mxIso(e.code),
                        }),
                      ],
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `p-4`,
                      children: [
                        (0, C.jsx)(`p`, {
                          className: `masar-title-wrap font-bold text-ink-main`,
                          children: o(e.title),
                        }),
                        (0, C.jsxs)(`p`, {
                          className: `fs-small mt-1 text-ink-muted`,
                          children: [
                            o(e.instructor),
                            ` · `,
                            mxDuration(e.credits,"credit",a,c),
                          ],
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center justify-between gap-2`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold text-ink-soft`,
                              children: a(`التقدم`, `Progress`),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-primary`,
                              children: mxIso(c(e.progress)+a("٪","%")),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1.5`,
                          children: (0, C.jsx)(pf, { value: e.progress }),
                        }),
                      ],
                    }),
                  ],
                },
                e.id,
              ),
            ),
          }),
        ],
      }),
      (0, C.jsxs)(`section`, {
        className: `grid gap-4 lg:grid-cols-[1.15fr_1fr]`,
        children: [
          mx(MxAnnouncements,{data,compact:true}),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: a(`ساعات المذاكرة هذا الأسبوع`, `Study hours this week`),
              }),
              mxNote(a("قيم ثابتة للعرض فقط. لا نقيس وقت المذاكرة في هذه النسخة.","Fixed demo values. This version does not track study time.")),
              (0, C.jsx)(`div`, {
                className: `flex h-40 items-end justify-between gap-2`,
                children: sf.map((e) =>
                  (0, C.jsxs)(
                    `div`,
                    {
                      className: `flex flex-1 flex-col items-center gap-2`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `fs-small font-bold text-ink-soft`,
                          children: mxIso(c(e.hours,1)),
                        }),
                        (0, C.jsx)(`div`, {
                          className: `flex w-full flex-1 items-end`,
                          children: (0, C.jsx)(`div`, {
                            className: `w-full rounded-t-lg bg-gradient-to-t from-primary-main to-primary-light transition-all duration-700`,
                            style: { height: `${(e.hours / b) * 100}%` },
                          }),
                        }),
                        (0, C.jsx)(`span`, {
                          className: `fs-small text-ink-muted`,
                          children: o(e.day),
                        }),
                      ],
                    },
                    e.day.en,
                  ),
                ),
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 flex items-center justify-between rounded-xl2 bg-primary-mist p-3`,
                children: [
                  (0, C.jsxs)(`div`, {
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: a(`إجمالي الأسبوع`, `Weekly total`),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: [
                          mxDuration(Math.round(sf.reduce((e,t)=>e+t.hours,0)*10)/10,"hour",a,c),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`span`, {
                    className: `pill bg-white text-primary`,
                    children: [a(`هدف الأسبوع`, `Weekly goal`), ": ", mxDuration(15,"hour",a,c)],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function vf({ data, search, onSearch }) {
  const $ = data.courses;
  let { t, p: n } = ne(),
    r = T(),
    i=search.query||"", o=search.filter||"all",
    a=query=>onSearch({query,filter:o}), s=filter=>onSearch({query:i,filter}),
    c = (0, b.useMemo)(() => {
      let e=mxSearch(i), code=mxSearch(i,true);
      return $.filter((t) => {
        let n =
            e.length === 0 ||
            (code.length>0&&mxSearch(t.code,true).includes(code)) ||
            [t.title.ar,t.title.en,t.instructor.ar,t.instructor.en].some(name=>mxSearch(name).includes(e)),
          r =
            o === `all`
              ? !0
              : o === `done`
                ? t.progress === 100
                : o===`new` ? !t.done.length : t.done.length>0&&t.done.length<t.lessons.length;
        return n && r;
      });
    }, [i, o, $]);
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card p-4 sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading font-bold text-ink-main`,
                    children: t(`مقررات الفصل`, `Semester courses`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-ink-muted`,
                    children: t(
                      `${r($.length)} مقررات مسجّلة`,
                      `${r($.length)} registered courses`,
                    ),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `masar-course-search w-full rounded-xl border border-line-main bg-white px-3 sm:w-80`,
                children: [
                  (0, C.jsx)(Q, {
                    size: 17,
                    className: `shrink-0 text-ink-faint`,
                  }),
                  (0, C.jsx)(`input`, {
                    value: i,
                    onChange: (e) => a(e.target.value),
                    placeholder: t(
                      `ابحث عن مقرر أو دكتور…`,
                      `Search a course or instructor…`,
                    ),
                    type:"search", "aria-label":t("ابحث عن مقرر أو مدرّس","Search for a course or instructor"),
                    className: `w-full bg-transparent text-[0.9rem] text-ink-main outline-none placeholder:text-ink-faint`,
                  }),
                  i && mxAction(()=>a(""), t("مسح","Clear"), {"aria-label":t("مسح البحث","Clear search")}),
                ],
              }),
            ],
          }),
          (0, C.jsx)(`div`, {
            className: `mt-4 flex flex-wrap gap-2`,
            children: [
              { key: `all`, ar: `كل المقررات`, en: `All courses` },
              { key: `active`, ar: `قيد الدراسة`, en: `In progress` },
              { key: `done`, ar: `مكتملة`, en: `Completed` },
              { key: `new`, ar: `لم تبدأ`, en: `Not started` },
            ].map((e) =>
              (0, C.jsx)(
                `button`,
                {
                  onClick: () => s(e.key),
                  "aria-pressed":o===e.key,
                  className: `masar-touch pill border px-3 py-1.5 transition ${o === e.key ? `border-primary bg-primary-soft text-primary` : `border-line-main bg-white text-ink-muted hover:border-primary-light`}`,
                  children: t(e.ar, e.en),
                },
                e.key,
              ),
            ),
          }),
        ],
      }),
      c.length === 0
        ? (0, C.jsxs)(`div`, {
            className: `card p-10 text-center`,
            children: [
              (0, C.jsx)(Yu, { size: 28, className: `mx-auto text-ink-faint` }),
              (0, C.jsx)(`p`, {
                className: `mt-3 font-semibold text-ink-main`,
                children: $.length?t(`لا توجد نتائج مطابقة`, `No matching courses`):t("لا توجد مقررات مسجّلة","No enrolled courses"),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mt-1 text-ink-muted`,
                children: $.length?t(`جرّب كلمة بحث أخرى أو غيّر الفلتر.`, `Try a different keyword or filter.`):t("راجع الحساب التجريبي أو اختر حسابًا آخر.","Check your demo account or choose another one."),
              }),
              $.length?mxAction(()=>onSearch({query:"",filter:"all"}),t("إعادة البحث والفلاتر","Reset search and filters"),{className:"btn-ghost mt-3"}):mxLink("#/profile",t("الملف الشخصي","Profile")),
            ],
          })
        : (0, C.jsx)(`div`, {
            className: `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`,
            children: c.map((i, a) =>
              (0, C.jsxs)(
                Du.a,
                {
                  initial: { opacity: 0, y: 14 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay: a * 0.04, duration: 0.4 },
                  href: masarCoursePath(i.id),
                  className: `card card-hover block overflow-hidden text-start`,
                  children: [
                    (0, C.jsxs)(`div`, {
                      className: `relative h-36 overflow-hidden`,
                      children: [
                        (0, C.jsx)(`img`, {
                          src: i.image,
                          alt: n(i.title),
                          className: `h-full w-full object-cover`,
                        }),
                        (0, C.jsx)(`div`, {
                          className: `absolute inset-0 bg-gradient-to-t from-ink-main/55 via-transparent to-transparent`,
                        }),
                        (0, C.jsx)(`span`, {
                          className: `pill absolute start-3 top-3 bg-white/90 text-primary-deep`,
                          children: mxIso(i.code),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `absolute bottom-3 end-3 pill bg-white/90 text-ink-main`,
                          children: mxDuration(i.credits,"credit",t,r),
                        }),
                      ],
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `p-4`,
                      children: [
                        (0, C.jsx)(`p`, {
                          className: `font-bold text-ink-main`,
                          children: n(i.title),
                        }),
                        (0, C.jsxs)(`p`, {
                          className: `fs-small mt-1 flex items-center gap-1.5 text-ink-muted`,
                          children: [
                            (0, C.jsx)(qd, { size: 13 }),
                            ` `,
                            n(i.instructor),
                          ],
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center justify-between`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold text-ink-soft`,
                              children: t(`التقدم`, `Progress`),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-primary`,
                              children: mxIso(r(i.progress)+"٪".replace("٪",document.documentElement.lang==="ar"?"٪":"%")),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1.5`,
                          children: (0, C.jsx)(pf, { value: i.progress }),
                        }),
                        (0, C.jsxs)(`div`, {
                          className: `mt-3 flex items-center gap-1.5 text-primary`,
                          children: [
                            (0, C.jsx)(sd, { size: 16 }),
                            (0, C.jsx)(`span`, {
                              className: `fs-small font-semibold`,
                              children: mx("span",null,t("دروس مكتملة: ","Lessons done: "),masarPair(r,i.done.length,i.lessons.length)),
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                },
                i.id,
              ),
            ),
          }),
    ],
  });
}
var yf = { video: sd, reading: hd, quiz: hd, assignment: Ud, slides: Z };
function bf({ courseId: e, tab: u, data, now, onComplete, lessonId, resume, onResume }) {
  const { courses: $, exams } = data;
  let { t: n, p: r, lang: i } = ne(),
    a = T(),
    { short: o, time: s } = re(),
    c = i === `ar` ? Wu : Hu,
    l = $.find((t) => t.id === e),
    [announcement, announce] = b.useState(""),
    opener = b.useRef(null),
    lastTrack = b.useRef(null),
    x = masarUpcoming(exams, now).find((exam) => exam.courseId === e);
  const activeLesson=l?.lessons.find(lesson=>lesson.id===lessonId);
  const position=activeLesson?resume.positions?.[`${e}/${activeLesson.id}`]||0:0;
  b.useEffect(()=>{
    if(activeLesson&&lastTrack.current!==`${e}/${activeLesson.id}`){
      lastTrack.current=`${e}/${activeLesson.id}`;
      onResume(e,activeLesson.id,position);
    }else if(!activeLesson)lastTrack.current=null;
  },[e,activeLesson?.id]);
  function turnLesson(lesson,element,replace=false){
    announce("");
    if(element)opener.current=element;
    history[replace?"replaceState":"pushState"](replace?history.state:{masarFromCourse:true},"",mxLessonPath(e,lesson.id));
    dispatchEvent(new Event("hashchange"));
  }
  function dismiss(){
    if(history.state?.masarFromCourse){history.back();return;}
    history.replaceState(null,"",masarCoursePath(e));
    dispatchEvent(new Event("hashchange"));
  }
  if (!l) return mx(MxUnavailable,{type:"course"});
  if (lessonId&&!activeLesson) return mx(MxUnavailable,{type:"lesson"});
  const activeIndex=l.lessons.indexOf(activeLesson);
  const f = l.done,
    w = l.progress,
    ee = (lessonId) => {
      if (!f.includes(lessonId)) {
        onComplete(e, lessonId);
        const value = a(Math.round(100 * (f.length + 1) / l.lessons.length));
        announce(n(`تم تحديث تقدّم المقرر إلى ${value}٪.`, `Course progress updated to ${value}%.`));
      }
    };
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`a`, {
        href: "#/courses",
        className: `btn-ghost`,
        children: [
          (0, C.jsx)(c, { size: 17 }),
          n(`كل المقررات`, `All courses`),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `relative h-44 sm:h-56`,
            children: [
              (0, C.jsx)(`img`, {
                src: l.image,
                alt: r(l.title),
                className: `h-full w-full object-cover`,
              }),
              (0, C.jsx)(`div`, {
                className: `absolute inset-0 bg-gradient-to-t from-ink-main/85 via-ink-main/45 to-transparent`,
              }),
              (0, C.jsxs)(`div`, {
                className: `absolute inset-x-0 bottom-0 p-4 text-white sm:p-6`,
                children: [
                  (0, C.jsx)(`span`, {
                    className: `pill bg-white/20 text-white backdrop-blur`,
                    children: mxIso(l.code),
                  }),
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading mt-2 font-bold`,
                    children: r(l.title),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `fs-small mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/80`,
                    children: [
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(yd, { size: 14 }),
                          ` `,
                          r(l.instructor),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(Od, { size: 14 }),
                          ` `,
                          r(l.room),
                        ],
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-1.5`,
                        children: [
                          (0, C.jsx)(Yu, { size: 14 }),
                          ` `,
                          mxDuration(l.credits,"credit",n,a),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `grid gap-4 p-4 sm:grid-cols-[1.4fr_1fr] sm:p-5`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`p`, {
                    className: `text-ink-soft`,
                    children: r(l.description),
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `mt-3 flex items-center justify-between`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `fs-small font-semibold text-ink-soft`,
                        children: n(`تقدمك في المقرر`, `Your progress`),
                      }),
                      (0, C.jsxs)(`span`, {
                        className: `fs-small font-bold text-primary`,
                        children: mxIso(a(w)+"٪".replace("٪",document.documentElement.lang==="ar"?"٪":"%")),
                      }),
                    ],
                  }),
                  (0, C.jsx)(`div`, {
                    className: `mt-1.5`,
                    role: "progressbar", "aria-label": n("تقدمك في المقرر", "Your progress"), "aria-valuenow": w,
                    children: (0, C.jsx)(pf, { value: w }),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `grid grid-cols-2 gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`دروس مكتملة`, `Lessons done`),
                      }),
                      (0, C.jsxs)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: masarPair(a,f.length,l.lessons.length),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`الاختبار القادم`, `Next exam`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: x
                          ? mx("span",null,o(x.date)," · ",mxIso(s(x.date)))
                          : n(`لا يوجد`, `None`),
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `masar-fit-actions flex gap-2`,
        children: [
          { key: `content`, ar: `المحتوى`, en: `Content` },
          { key: `materials`, ar: `الملفات`, en: `Materials` },
          { key: `grades`, ar: `الدرجات`, en: `Grades` },
        ].map((tab) => masarEl("a",{
          href:masarCoursePath(e,tab.key),"aria-current":u===tab.key?"page":undefined,
          className:`masar-course-tab pill border px-4 py-2 whitespace-nowrap transition ${u === tab.key ? `border-primary bg-primary text-white` : `border-line-main bg-white text-ink-muted`}`,
          children:n(tab.ar,tab.en),
        },tab.key)),
      }),
      u === `content` && mx(MxCourseOverview,{course:l}),
      u === `content` && mxRow(mxLink(`#/lab/assistant/${e}`,n("مساعد المقرر","Course assistant")),e==="cs201"?mxLink("#/lab/community",n("مجتمع المقرر","Course community")):null),
      u === `content` &&
        (0, C.jsxs)(`div`, {
          className: `card p-4 sm:p-5`,
          children: [
            (0, C.jsx)(hf, { title: n(`المطلوب: دروس المقرر`, `Required: course lessons`) }),
            mxUnits(l,n).map((unit,index)=>mx("section",{key:index,className:"mb-4 last:mb-0"},
              mx("h3",{className:"masar-unit-heading mb-2 font-semibold text-primary"},unit.heading),
              (0, C.jsx)(`ul`, {
              className: `space-y-2.5`,
              children: unit.lessons.map((e) => {
                const t=l.lessons.indexOf(e);
                let i = yf[e.type],
                  o = f.includes(e.id);
                return (0, C.jsx)(
                  `li`,
                  {
                    children: (0, C.jsxs)(`button`, {
                      id:`masar-lesson-${e.id}`,
                      onClick: (event) => turnLesson(e,event.currentTarget),
                      "aria-haspopup": "dialog",
                      className: `flex w-full items-center gap-3 rounded-xl2 border border-line-main bg-white p-3 text-start transition hover:border-primary-light hover:bg-primary-mist`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary`,
                          children: (0, C.jsx)(i, {
                            size: 18,
                            strokeWidth: 1.9,
                          }),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `min-w-0 flex-1`,
                          children: [
                            (0, C.jsxs)(`span`, {
                              className: `block font-semibold text-ink-main masar-lesson-desc`,
                              children: [a(t + 1), `. `, r(e.title)],
                            }),
                            masarEls("span", {className:"masar-lesson-meta fs-small flex items-center text-ink-muted",children:[
                              masarEl("span",{children:masarLessonType(e,n)}),
                              masarEl("span",{"aria-hidden":true,children:"·"}),
                              masarEl("span",{children:masarLessonTiming(l,e,n,a)}),
                            ]}),
                            masarEl("span",{className:"masar-lesson-desc fs-small block text-ink-soft",children:n(...masarLessonInfo(l,e))}),
                          ],
                        }),
                        o
                          ? (0, C.jsx)(ad, {
                              size: 20,
                              className: `shrink-0 text-accent-main`,
                            })
                          : (0, C.jsx)(sd, {
                              size: 20,
                              className: `shrink-0 text-ink-faint`,
                            }),
                      ],
                    }),
                  },
                  e.id,
                );
              }),
            }))),
          ],
        }),
      u === `materials` && masarEl(MasarMaterials, {course:l},l.id),
      (u === `materials` || u === `content`) && mx(MxSolutions,{course:l}),
      u === `grades` && l.grade.max === 0 && mxEmpty(n("لا توجد درجات منشورة","No marks published"),n("ارجع إلى صفحة الدرجات لاختيار فصل آخر.","Go to grades to choose another semester."),mxLink("#/grades",n("صفحة الدرجات","Grades page"))),
      u === `grades` &&
        (0, C.jsxs)(`div`, {
          className: `card overflow-hidden p-4 sm:p-5`,
          children: [
            (0, C.jsx)(hf, {
              title: n(`توزيع درجات المقرر`, `Course grade breakdown`),
            }),
            (0, C.jsx)(`div`, {
              className: `grid gap-3 sm:grid-cols-3`,
              children: l.grade.parts.map((part) =>
                masarEls(
                  "div",
                  {
                    className: "rounded-xl2 border border-line-main p-3",
                    children: [
                      masarEl("p", {
                        className: "fs-small text-ink-muted",
                        children: `${n(part.ar, part.en)} (${a(part.max)})`,
                      }),
                      masarEl("p", {
                        className: `mt-1 font-bold text-ink-main ${part.status === "posted" ? "fs-stat" : "fs-subheading"}`,
                        children: masarPartText(part, n, a),
                      }),
                      part.status !== "notPosted" &&
                        masarEl("div", {
                          className: "mt-2",
                          children: masarEl(pf, {
                            value: (part.score / part.max) * 100,
                            tone: "accent",
                          }),
                        }),
                    ],
                  },
                  part.en,
                ),
              ),
            }),
            (0, C.jsxs)(`div`, {
              className: `mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl2 bg-primary-mist p-4`,
              children: [
                (0, C.jsxs)(`div`, {
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `fs-small text-ink-muted`,
                      children: n(
                        `المجموع من المكونات المقيّمة`,
                        `Total on assessed components`,
                      ),
                    }),
                    (0, C.jsxs)(`p`, {
                      className: `fs-heading font-bold text-ink-main`,
                      children: masarPair(a, l.grade.total, l.grade.max),
                    }),
                  ],
                }),
                (0, C.jsxs)(`span`, {
                  className: `pill bg-white text-primary`,
                  children:
                    l.grade.letter === `—`
                      ? masarGradeStatus(l.grade, n)
                      : l.grade.letter,
                }),
              ],
            }),
          ],
        }),
      u === `grades` && mxCard(n("تفاصيل التقييم والحاسبة","Assessment details and calculator"),mx(MxAssessment,{course:l}),mx(MxGradeGoal,{course:l})),
      masarEl("div", {role:"status", className:"sr-only", children:announcement}),
      activeLesson && mx(MasarLesson, {key:activeLesson.id,course:l,lesson:activeLesson,position,onPosition:seconds=>onResume(e,activeLesson.id,seconds),opener:opener.current, onDismiss:dismiss, onComplete:ee,
        previous:activeIndex>0?()=>turnLesson(l.lessons[activeIndex-1],null,true):null,
        next:activeIndex<l.lessons.length-1?()=>turnLesson(l.lessons[activeIndex+1],null,true):null}),
    ],
  });
}

function xf({ data, now }) {
  const { courses: $, exams: l } = data;
  const upcoming = masarUpcoming(l, now),
    next = upcoming[0];
  let { t, p: n, lang: r } = ne(),
    i = T(),
    { long: a, short: o, time: s } = re();
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      mxLink("#/schedule/exams",t("الاختبارات في صفحة المواعيد","Exams in dates and timetable")),
      (0, C.jsxs)(`div`, {
        className: `card relative overflow-hidden p-5 sm:p-6`,
        children: [
          (0, C.jsx)(`div`, {
            className: `pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary-soft blur-2xl`,
          }),
          (0, C.jsxs)(`div`, {
            className: `relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`,
            children: [
              (0, C.jsxs)(`div`, {
                children: [
                  (0, C.jsx)(`h2`, {
                    className: `fs-heading font-bold text-ink-main`,
                    children: t(`جدول الاختبارات`, `Exam schedule`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-ink-muted`,
                    children: t(
                      `مواعيد تجريبية للفصل الحالي، مرتبة حسب التاريخ.`,
                      `Sample dates for the current semester, in date order.`,
                    ),
                  }),
                  masarEl("p", {
                    className: "fs-small mt-1 text-ink-muted",
                    children: masarExamTimeZone(t),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `flex gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist px-4 py-2 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: t(`اختبارات قادمة`, `Upcoming exams`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-primary`,
                        children: i(upcoming.length),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-warn-soft px-4 py-2 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: t(`الأقرب`, `Next`),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-warn-main`,
                        children: next ? o(next.date) : `—`,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.5fr_1fr]`,
        children: [
          (0, C.jsx)(`div`, {
            className: `space-y-3`,
            children: [
              !next &&
                masarEl(C.Fragment, { children: masarEmptyExams(t) }, "empty"),
              ...l.map((a, o) => {
                let l = $.find((e) => e.id === a.courseId),
                  state = masarExamState(a, now),
                  d =
                    state === "today" ||
                    state === "active" ||
                    (state === "future" && masarDaysUntil(a.date, now) <= 3);
                return (0, C.jsxs)(
                  Du.div,
                  {
                    initial: { opacity: 0, y: 12 },
                    animate: { opacity: 1, y: 0 },
                    transition: { delay: o * 0.05, duration: 0.4 },
                    className: `card card-hover p-4`,
                    children: [
                      (0, C.jsxs)(`div`, {
                        className: `flex items-start gap-3`,
                        children: [
                          (0, C.jsxs)(`div`, {
                            className: `grid w-[66px] shrink-0 place-items-center rounded-xl2 py-2 ${d ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                            children: [
                              (0, C.jsx)(`span`, {
                                className: `text-2xl font-bold leading-none`,
                                children: i(
                                  masarCalendarDay(a.date).getUTCDate(),
                                ),
                              }),
                              (0, C.jsx)(`span`, {
                                className: `fs-small font-semibold leading-tight`,
                                children: a.date.toLocaleDateString(
                                  r === `ar` ? `ar-EG` : `en-GB`,
                                  { month: `short`, timeZone: masarTimeZone },
                                ),
                              }),
                            ],
                          }),
                          (0, C.jsxs)(`div`, {
                            className: `min-w-0 flex-1`,
                            children: [
                              (0, C.jsxs)(`div`, {
                                className: `flex flex-wrap items-center gap-2`,
                                children: [
                                  (0, C.jsx)(`p`, {
                                    className: `font-bold text-ink-main`,
                                    children: n(a.title),
                                  }),
                                  (0, C.jsx)(`span`, {
                                    className: `pill ${d ? `bg-warn-soft text-warn-main` : `bg-primary-soft text-primary`}`,
                                    children: n(a.kind),
                                  }),
                                ],
                              }),
                              (0, C.jsxs)(`p`, {
                                className: `fs-small mt-1 text-ink-muted`,
                                children: [mxIso(l?.code), ` · `, l ? n(l.title) : ``],
                              }),
                              (0, C.jsxs)(`div`, {
                                className: `mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-soft`,
                                children: [
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(dd, { size: 13 }),
                                      ` `,
                                      mxIso(s(a.date)),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(zd, { size: 13 }),
                                      ` `,
                                      mxDuration(a.durationMinutes,"minute",t,i),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(Od, { size: 13 }),
                                      ` `,
                                      n(a.room),
                                    ],
                                  }),
                                  (0, C.jsxs)(`span`, {
                                    className: `fs-small flex items-center gap-1.5`,
                                    children: [
                                      (0, C.jsx)(Md, { size: 13 }),
                                      ` `,
                                      i(a.weight),
                                      `%`,
                                    ],
                                  }),
                                ],
                              }),
                            ],
                          }),
                          (0, C.jsx)(`a`, {
                            href: l ? masarCoursePath(l.id) : undefined,
                            className: `hidden shrink-0 rounded-xl border border-line-main px-3 py-2 text-[0.8rem] font-semibold text-ink-soft transition hover:border-primary-light hover:text-primary sm:block`,
                            children: t(`المقرر`, `Course`),
                          }),
                        ],
                      }),
                      (0, C.jsxs)(`div`, {
                        className: `masar-exam-meta mt-3 flex items-center justify-between rounded-xl bg-primary-mist px-3 py-2`,
                        children: [
                          (0, C.jsx)(`span`, {
                            className: `fs-small font-semibold text-ink-soft`,
                            children: masarExamLabel(a, now, t, i),
                          }),
                          masarEl("a", {
                            className:
                              "masar-exam-mobile masar-touch rounded-xl border border-line-main bg-white px-3 py-2 text-[0.8rem] font-semibold text-ink-soft",
                            href: l ? masarCoursePath(l.id) : undefined,
                            children: t("المقرر", "Course"),
                          }),
                          (0, C.jsx)($u, {
                            size: 15,
                            className: d ? `text-warn-main` : `text-primary`,
                          }),
                        ],
                      }),
                      mx(MxExamInstructions,{exam:a}),
                    ],
                  },
                  a.id,
                );
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `space-y-4`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `card bg-primary-deep p-5 text-white`,
                children: [
                  (0, C.jsx)(Yu, { size: 20, className: `opacity-90` }),
                  (0, C.jsx)(`h3`, {
                    className: `mt-2 font-bold`,
                    children: t(`خطة مراجعة ذكية`, `Smart revision plan`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-1 text-white/80`,
                    children: t(
                      `قسّم المادة إلى 4 جلسات قصيرة بدل جلسة واحدة طويلة، وذاكر كل مادة في نفس توقيت اختبارها.`,
                      `Split each subject into four short sessions instead of one long one, and revise at the same time of day as the exam.`,
                    ),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `fs-small mt-3 text-white/60`,
                    children: next
                      ? a(next.date)
                      : t(`لا توجد اختبارات قادمة`, `No upcoming exams`),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Sf({ student: e, data }) {
  const { courses: $, history: Qd } = data;
  let { t, p: n } = ne(),
    r = T(),
    i = $.reduce((e, t) => e + t.credits, 0),
    possible = $.reduce((sum, c) => sum + c.grade.max, 0),
    a = possible
      ? Math.round(
          (100 * $.reduce((sum, c) => sum + c.grade.total, 0)) / possible,
        )
      : null;
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `grid gap-3 sm:grid-cols-2 xl:grid-cols-4`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card bg-gradient-primary p-4 text-white`,
            children: [
              (0, C.jsx)(yd, { size: 20, className: `opacity-90` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold`,
                children: mxIso(e.gpa.toFixed(2)),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-white/80`,
                children: t(
                  `المعدل التراكمي من 4.00`,
                  `Cumulative GPA out of 4.00`,
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(Yu, { size: 20, className: `text-primary` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: r(e.creditsDone),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(`ساعة معتمدة منجزة`, `Credit hours earned`),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(Vd, { size: 20, className: `text-accent-main` }),
              (0, C.jsxs)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: a === null ? `—` : [r(a), `%`],
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(
                  `النسبة من النقاط المقيّمة`,
                  `Share of assessed points`,
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4`,
            children: [
              (0, C.jsx)(X, { size: 20, className: `text-warn-main` }),
              (0, C.jsx)(`p`, {
                className: `fs-stat mt-2 font-bold text-ink-main`,
                children: r(i),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small text-ink-muted`,
                children: t(`ساعة مسجّلة هذا الفصل`, `Credits this semester`),
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsx)(`div`, {
            className: `p-4 pb-0 sm:p-5 sm:pb-0`,
            children: (0, C.jsx)(hf, {
              title: t(`درجات الفصل الحالي`, `Current semester grades`),
            }),
          }),
          masarEl(MasarGradeList, { courses: $ }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.4fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card overflow-hidden`,
            children: [
              (0, C.jsx)(`div`, {
                className: `p-4 pb-0 sm:p-5 sm:pb-0`,
                children: (0, C.jsx)(hf, {
                  title: t(`فصول سابقة`, `Previous semesters`),
                }),
              }),
              masarEl(MasarGradeList, { courses: Qd, history: true }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: t(
                  `النقاط في التقييمات الحالية`,
                  `Points on current assessments`,
                ),
              }),
              (0, C.jsx)(`ul`, {
                className: `space-y-3`,
                children: $.map((e) =>
                  (0, C.jsxs)(
                    `li`,
                    {
                      children: [
                        (0, C.jsxs)(`div`, {
                          className: `flex items-center justify-between gap-2`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small truncate font-semibold text-ink-soft`,
                              children: mxIso(e.code),
                            }),
                            (0, C.jsxs)(`span`, {
                              className: `fs-small font-bold text-ink-main`,
                              children: masarPair(
                                r,
                                e.grade.total,
                                e.grade.max,
                              ),
                            }),
                          ],
                        }),
                        (0, C.jsx)(`div`, {
                          className: `mt-1`,
                          children: (0, C.jsx)(pf, {
                            value: e.grade.max
                              ? (e.grade.total / e.grade.max) * 100
                              : 0,
                            tone:
                              e.grade.max && e.grade.total / e.grade.max >= 0.8
                                ? `accent`
                                : `primary`,
                          }),
                        }),
                      ],
                    },
                    e.id,
                  ),
                ),
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 rounded-xl2 bg-primary-mist p-3`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `fs-small text-ink-muted`,
                    children: t(`ساعات منجزة من الخطة`, `Plan progress`),
                  }),
                  (0, C.jsxs)(`p`, {
                    className: `mt-0.5 font-bold text-ink-main`,
                    children: [r(e.creditsDone), ` / `, r(e.creditsTotal)],
                  }),
                  (0, C.jsx)(`div`, {
                    className: `mt-2`,
                    children: (0, C.jsx)(pf, {
                      value: (e.creditsDone / e.creditsTotal) * 100,
                      tone: `accent`,
                    }),
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
var Cf = [
    { ar: `الأحد`, en: `Sunday` },
    { ar: `الاثنين`, en: `Monday` },
    { ar: `الثلاثاء`, en: `Tuesday` },
    { ar: `الأربعاء`, en: `Wednesday` },
    { ar: `الخميس`, en: `Thursday` },
    { ar: `الجمعة`, en: `Friday` },
    { ar: `السبت`, en: `Saturday` },
  ],
  wf = [
    `border-primary-light bg-primary-soft text-primary-deep`,
    `border-accent-soft bg-accent-soft text-accent-deep`,
    `border-[#E7DFFF] bg-[#F3EFFF] text-[#5B3DBB]`,
    `border-warn-soft bg-warn-soft text-[#8A5A00]`,
    `border-[#FFE1E8] bg-[#FFF1F4] text-[#B02A46]`,
    `border-[#DCEEFF] bg-[#EFF7FF] text-[#0B5B92]`,
  ];
function Tf({ data, now }) {
  const { courses: $, schedule: nf } = data;
  let { t, p: n } = ne(),
    r = T(),
    i = masarCalendarDay(now).getUTCDay(),
    a = [0, 1, 2, 3, 4],
    o = Object.values(nf)
      .flat()
      .reduce((e, t) => {
        let [n, r] = t.time.split(`:`).map(Number),
          [i, a] = t.end.split(`:`).map(Number);
        return e + (i * 60 + a - (n * 60 + r));
      }, 0);
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            children: [
              (0, C.jsx)(`h2`, {
                className: `fs-heading font-bold text-ink-main`,
                children: t(`الجدول الدراسي`, `Weekly timetable`),
              }),
              (0, C.jsx)(`p`, {
                className: `fs-small mt-1 text-ink-muted`,
                children: n(Zd),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `flex items-center gap-2 rounded-xl2 bg-primary-mist px-3 py-2`,
            children: [
              (0, C.jsx)($u, { size: 17, className: `text-primary` }),
              (0, C.jsxs)(`span`, {
                className: `fs-small font-semibold text-primary-deep`,
                children: [
                  t(`اليوم`, `Today`),
                  `: `,
                  n(Cf[i]),
                  ` · `,
                  masarExamTimeZone(t),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsx)(`div`, {
        className: `hidden gap-3 lg:grid lg:grid-cols-5`,
        children: a.map((r) => {
          let a = nf[r] ?? [],
            o = r === i;
          return (0, C.jsxs)(
            `div`,
            {
              className: `rounded-xl2 border p-3 ${o ? `border-primary-light bg-primary-mist` : `border-line-main bg-white`}`,
              children: [
                (0, C.jsxs)(`div`, {
                  className: `mb-3 flex items-center justify-between`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `font-bold ${o ? `text-primary` : `text-ink-main`}`,
                      children: n(Cf[r]),
                    }),
                    o &&
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary text-white`,
                        children: t(`اليوم`, `today`),
                      }),
                  ],
                }),
                (0, C.jsxs)(`div`, {
                  className: `space-y-2.5`,
                  children: [
                    a.length === 0 &&
                      (0, C.jsx)(`p`, {
                        className: `fs-small py-6 text-center text-ink-faint`,
                        children: t(`لا محاضرات`, `No classes`),
                      }),
                    a.map((t, r) => {
                      let i = $.find((e) => e.id === t.courseId);
                      if (!i) return null;
                      let a = wf[$.indexOf(i) % wf.length];
                      return (0, C.jsxs)(
                        `a`,
                        {
                          href: masarCoursePath(i.id),
                          className: `block w-full rounded-xl border p-2.5 text-start transition hover:-translate-y-0.5 ${a}`,
                          style: { animationDelay: `${r * 40}ms` },
                          children: [
                            (0, C.jsxs)(`p`, {
                              className: `fs-small font-bold opacity-80`,
                              children: mxIso(t.time+" – "+t.end),
                            }),
                            (0, C.jsx)(`p`, {
                              className: `mt-1 text-[0.84rem] font-bold leading-snug text-ink-main`,
                              children: n(i.title),
                            }),
                            (0, C.jsxs)(`p`, {
                              className: `fs-small mt-1 flex items-center gap-1 text-ink-muted`,
                              children: [
                                (0, C.jsx)(Od, { size: 11 }),
                                ` `,
                                n(t.room),
                              ],
                            }),
                            (0, C.jsx)(`p`, {
                              className: `fs-small mt-0.5`,
                              children: n(t.kind),
                            }),
                          ],
                        },
                        `${t.courseId}-${t.time}`,
                      );
                    }),
                  ],
                }),
              ],
            },
            r,
          );
        }),
      }),
      (0, C.jsx)(`div`, {
        className: `space-y-3 lg:hidden`,
        children: a.map((r) => {
          let a = nf[r] ?? [],
            o = r === i;
          return (0, C.jsxs)(
            `div`,
            {
              className: `card p-3.5 ${o ? `border-primary-light` : ``}`,
              children: [
                (0, C.jsxs)(`div`, {
                  className: `mb-2 flex items-center justify-between`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `font-bold text-ink-main`,
                      children: n(Cf[r]),
                    }),
                    o &&
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary text-white`,
                        children: t(`اليوم`, `today`),
                      }),
                  ],
                }),
                a.length === 0
                  ? (0, C.jsx)(`p`, {
                      className: `fs-small py-2 text-ink-faint`,
                      children: t(
                        `لا محاضرات في هذا اليوم`,
                        `No classes on this day`,
                      ),
                    })
                  : (0, C.jsx)(`ul`, {
                      className: `space-y-2`,
                      children: a.map((t) => {
                        let r = $.find((e) => e.id === t.courseId);
                        return r
                          ? (0, C.jsx)(
                              `li`,
                              {
                                children: (0, C.jsxs)(`a`, {
                                  href: masarCoursePath(r.id),
                                  className: `flex w-full items-center gap-3 rounded-xl border border-line-main bg-white p-2.5 text-start`,
                                  children: [
                                    (0, C.jsxs)(`span`, {
                                      className: `flex w-[62px] shrink-0 flex-col items-center rounded-lg bg-primary-soft py-1 text-primary`,
                                      children: [
                                        (0, C.jsx)(`span`, {
                                          className: `text-[0.78rem] font-bold leading-tight`,
                                          children: mxIso(t.time),
                                        }),
                                        (0, C.jsx)(`span`, {
                                          className: `text-[0.62rem] leading-tight opacity-80`,
                                          children: mxIso(t.end),
                                        }),
                                      ],
                                    }),
                                    (0, C.jsxs)(`span`, {
                                      className: `min-w-0 flex-1`,
                                      children: [
                                        (0, C.jsx)(`span`, {
                                          className: `block truncate text-[0.9rem] font-semibold text-ink-main`,
                                          children: n(r.title),
                                        }),
                                        (0, C.jsxs)(`span`, {
                                          className: `fs-small flex items-center gap-2 text-ink-muted`,
                                          children: [
                                            (0, C.jsx)(Od, { size: 11 }),
                                            ` `,
                                            n(t.room),
                                            ` · `,
                                            n(t.kind),
                                          ],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              },
                              `${t.courseId}-${t.time}`,
                            )
                          : null;
                      }),
                    }),
              ],
            },
            r,
          );
        }),
      }),
      (0, C.jsxs)(`div`, {
        className: `card p-4 sm:p-5`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `mb-3 flex items-center gap-2`,
            children: [
              (0, C.jsx)(dd, { size: 17, className: `text-primary` }),
              (0, C.jsx)(`h3`, {
                className: `font-bold text-ink-main`,
                children: t(`ملخص الأسبوع`, `Week summary`),
              }),
            ],
          }),
          (0, C.jsx)(`div`, {
            className: `grid grid-cols-2 gap-3 sm:grid-cols-4`,
            children: [
              {
                ar: `محاضرات`,
                en: `Lectures`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Lecture`).length,
              },
              {
                ar: `معامل`,
                en: `Labs`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Lab`).length,
              },
              {
                ar: `تمارين`,
                en: `Tutorials`,
                value: Object.values(nf)
                  .flat()
                  .filter((e) => e.kind.en === `Tutorial`).length,
              },
              {
                ar: `ساعات أسبوعية`,
                en: `Weekly hours`,
                value: Math.round(o / 60),
              },
            ].map((e) =>
              (0, C.jsxs)(
                `div`,
                {
                  className: `rounded-xl2 bg-primary-mist p-3`,
                  children: [
                    (0, C.jsx)(`p`, {
                      className: `fs-stat font-bold text-ink-main`,
                      children: r(e.value),
                    }),
                    (0, C.jsx)(`p`, {
                      className: `fs-small text-ink-muted`,
                      children: t(e.ar, e.en),
                    }),
                  ],
                },
                e.en,
              ),
            ),
          }),
        ],
      }),
    ],
  });
}
function Ef({ student: e, onLogout: t, onReset, volatile }) {
  let { t: n, p: r, lang: i, toggleLang: a } = ne(),
    o = T(),
    d = [
      { icon: Gd, label: n(`الاسم`, `Full name`), value: r(e.name) },
      { icon: Fd, label: n(`الرقم الجامعي`, `Student ID`), value: e.studentNo },
      { icon: yd, label: n(`التخصص`, `Major`), value: r(e.major) },
      { icon: Yu, label: n(`المستوى`, `Level`), value: r(e.level) },
      {
        icon: Ed,
        label: n(`البريد الجامعي`, `University email`),
        value: e.email,
      },
      {
        icon: Gd,
        label: n(`المرشد الأكاديمي`, `Academic advisor`),
        value: r(e.advisor),
      },
    ];
  return (0, C.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, C.jsxs)(`div`, {
        className: `card overflow-hidden`,
        children: [
          (0, C.jsx)(`div`, { className: `h-24 bg-gradient-primary` }),
          (0, C.jsxs)(`div`, {
            className: `-mt-10 px-4 pb-4 sm:px-6 sm:pb-6`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `flex items-end gap-3`,
                    children: [
                      (0, C.jsx)(`span`, {
                        className: `grid h-20 w-20 shrink-0 place-items-center rounded-xl3 border-4 border-white bg-primary-soft text-xl font-bold text-primary shadow-soft`,
                        children: r(e.initials),
                      }),
                      (0, C.jsxs)(`div`, {
                        className: `pb-1`,
                        children: [
                          (0, C.jsx)(`h2`, {
                            className: `fs-heading font-bold text-ink-main`,
                            children: r(e.name),
                          }),
                          (0, C.jsxs)(`p`, {
                            className: `fs-small text-ink-muted`,
                            children: [r(e.major), ` · `, r(e.level)],
                          }),
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsx)(`span`, {
                    className: `pill bg-accent-soft text-accent-deep`,
                    children: n(`طالب منتظم`, `Active student`),
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-4 grid grid-cols-3 gap-2`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: mxIso(o(e.gpa,2)),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: `GPA`,
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: o(e.creditsDone),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`ساعة منجزة`, `credits`),
                      }),
                    ],
                  }),
                  (0, C.jsxs)(`div`, {
                    className: `rounded-xl2 bg-primary-mist p-3 text-center`,
                    children: [
                      (0, C.jsx)(`p`, {
                        className: `font-bold text-ink-main`,
                        children: o(e.creditsTotal),
                      }),
                      (0, C.jsx)(`p`, {
                        className: `fs-small text-ink-muted`,
                        children: n(`إجمالي الخطة`, `plan total`),
                      }),
                    ],
                  }),
                ],
              }),
              (0, C.jsxs)(`div`, {
                className: `mt-3`,
                children: [
                  (0, C.jsxs)(`div`, {
                    className: `mb-1 flex items-center justify-between`,
                    children: [
                      mx("a",{href:"#/grades/plan",className:"masar-item-link fs-small font-semibold text-primary"},n("تقدم الخطة الدراسية","Study plan progress")),
                      (0, C.jsxs)(`span`, {
                        className: `fs-small font-bold text-primary`,
                        children: [
                          o(Math.round((e.creditsDone / e.creditsTotal) * 100)),
                          `%`,
                        ],
                      }),
                    ],
                  }),
                  (0, C.jsx)(pf, {
                    value: (e.creditsDone / e.creditsTotal) * 100,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      (0, C.jsxs)(`div`, {
        className: `grid gap-4 lg:grid-cols-[1.3fr_1fr]`,
        children: [
          (0, C.jsxs)(`div`, {
            className: `card p-4 sm:p-5`,
            children: [
              (0, C.jsx)(hf, {
                title: n(`البيانات الأكاديمية`, `Academic details`),
              }),
              (0, C.jsx)(`ul`, {
                className: `divide-y divide-line-soft`,
                children: d.map((e) =>
                  (0, C.jsxs)(
                    `li`,
                    {
                      className: `flex items-center gap-3 py-2.5`,
                      children: [
                        (0, C.jsx)(`span`, {
                          className: `grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary`,
                          children: (0, C.jsx)(e.icon, {
                            size: 16,
                            strokeWidth: 1.9,
                          }),
                        }),
                        (0, C.jsxs)(`span`, {
                          className: `min-w-0 flex-1`,
                          children: [
                            (0, C.jsx)(`span`, {
                              className: `fs-small block text-ink-muted`,
                              children: e.label,
                            }),
                            (0, C.jsx)(`span`, {
                              className: `block masar-title-wrap font-semibold text-ink-main`,
                              children: e.value,
                            }),
                          ],
                        }),
                      ],
                    },
                    e.label,
                  ),
                ),
              }),
            ],
          }),
          (0, C.jsxs)(`div`, {
            className: `space-y-4`,
            children: [
              (0, C.jsxs)(`div`, {
                className: `card p-4 sm:p-5`,
                children: [
                  (0, C.jsx)(hf, { title: n(`التفضيلات`, `Preferences`) }),
                  (0, C.jsxs)(`button`, {
                    onClick: a,
                    className: `flex w-full items-center justify-between gap-3 rounded-xl2 border border-line-main p-3 text-start transition hover:border-primary-light`,
                    children: [
                      (0, C.jsxs)(`span`, {
                        className: `flex items-center gap-2`,
                        children: [
                          (0, C.jsx)(_d, {
                            size: 17,
                            className: `text-primary`,
                          }),
                          (0, C.jsxs)(`span`, {
                            children: [
                              (0, C.jsx)(`span`, {
                                className: `block font-semibold text-ink-main`,
                                children: n(
                                  `لغة الواجهة`,
                                  `Interface language`,
                                ),
                              }),
                              (0, C.jsx)(`span`, {
                                className: `fs-small text-ink-muted`,
                                children: i === `ar` ? `العربية` : `English`,
                              }),
                            ],
                          }),
                        ],
                      }),
                      (0, C.jsx)(`span`, {
                        className: `pill bg-primary-soft text-primary`,
                        children: i === `ar` ? `تبديل إلى EN` : `Switch to ع`,
                      }),
                    ],
                  }),
                ],
              }),
              mx(MxDemoData,{onReset,volatile}),
              (0, C.jsxs)(`div`, {
                className: `card p-4 sm:p-5`,
                children: [
                  (0, C.jsx)(`p`, {
                    className: `fs-small text-ink-muted`,
                    children: n(`الفصل الحالي`, `Current semester`),
                  }),
                  (0, C.jsx)(`p`, {
                    className: `mt-1 font-semibold text-ink-main`,
                    children: r(Zd),
                  }),
                  (0, C.jsxs)(`button`, {
                    className: `btn-ghost mt-4 w-full`,
                    onClick: t,
                    children: [
                      (0, C.jsx)(wd, { size: 17, className: `rtl:rotate-180` }),
                      n(`تسجيل الخروج`, `Sign out`),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
// Demo-only records. Never use these profiles or local storage as authentication.
const masarEl = C.jsx,
  masarEls = C.jsxs;
const masarTimeZone = "Asia/Riyadh";
const masarDay = new Intl.DateTimeFormat("en-GB", {
  timeZone: masarTimeZone,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const masarHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: masarTimeZone,
  hour: "numeric",
  hourCycle: "h23",
});
function masarCalendarDay(date) {
  const fields = Object.fromEntries(
    masarDay
      .formatToParts(date)
      .map(({ type, value }) => [type, Number(value)]),
  );
  return new Date(Date.UTC(fields.year, fields.month - 1, fields.day));
}
function masarDaysUntil(date, now) {
  return (masarCalendarDay(date) - masarCalendarDay(now)) / 864e5;
}
function masarExamState(exam, now) {
  if (+now >= +exam.date + exam.durationMinutes * 60000) return "ended";
  if (+now >= +exam.date) return "active";
  return masarDaysUntil(exam.date, now) === 0 ? "today" : "future";
}
function masarExamLabel(exam, now, t, number) {
  switch (masarExamState(exam, now)) {
    case "ended":
      return t("انتهى الاختبار", "Exam ended");
    case "active":
      return t("الاختبار جارٍ", "Exam in progress");
    case "today":
      return t("اليوم", "Today");
    default: return t("قادم · بعد ","Upcoming · in ")+mxDuration(masarDaysUntil(exam.date,now),"day",t,number);
  }
}
function masarUpcoming(exams, now) {
  return exams.filter((exam) => +exam.date > +now);
}
function masarEmptyExams(t) {
  return masarEl("p", {
    className:
      "fs-small rounded-xl2 border border-dashed border-line-main bg-primary-mist p-3 text-ink-muted",
    children: t("لا توجد اختبارات قادمة", "No upcoming exams"),
  });
}
function masarExamTimeZone(t) {
  return t(
    "بتوقيت الجامعة (الرياض · UTC+3)",
    "University time (Riyadh · UTC+3)",
  );
}
const masarQuiz = {
  cs201: {
    question: [
      "ما التعقيد الزمني للمرور مرة واحدة على قائمة فيها n عناصر؟",
      "What is the time complexity of a single pass over a list of n items?",
    ],
    options: ["O(1)", "O(n)", "O(n²)"],
    correct: 1,
    explanation: [
      "المرور مرة واحدة يزور كل عنصر مرة، لذلك يزداد العمل خطيًا مع عدد العناصر.",
      "One pass visits each item once, so the work grows linearly with the number of items.",
    ],
  },
};
function MasarPractice({ lesson, course, onComplete }) {
  const { t } = ne();
  const [notes, setNotes] = b.useState("");
  const [file, setFile] = b.useState(null);
  const [answer, setAnswer] = b.useState(null);
  const [message, setMessage] = b.useState("");
  const fileId = b.useId(), notesId = b.useId();
  const quiz = lesson.type === "quiz" ? masarQuiz[course.id] : null;
  const result = message === "correct" || message === "simulated";
  return masarEls("form", {
    className: "space-y-3",
    onSubmit: (event) => {
      event.preventDefault();
      if (quiz) {
        if (answer === null) return setMessage("choose");
        if (answer !== quiz.correct) return setMessage("try");
        setMessage("correct");
      } else {
        if (!file && !notes.trim()) return setMessage("empty");
        if (
          file &&
          (!/\.pdf$/i.test(file.name) ||
            !file.size ||
            (file.type && file.type !== "application/pdf"))
        )
          return setMessage("file");
        setMessage("simulated");
      }
      onComplete(lesson.id);
    },
    children: [
      masarEls("div", {
        className:
          "rounded-xl2 border border-dashed border-line-main bg-primary-mist p-4",
        children: [
          masarEl("p", {
            className: "font-semibold text-ink-main",
            children: quiz
              ? t("اختبار تدريبي", "Practice quiz")
              : t("محاكاة تسليم الواجب", "Assignment submission simulation"),
          }),
          masarEl("p", {
            className: "fs-small mt-1 text-ink-muted",
            children: quiz
              ? t(
                  "أجب للتدريب. لا تُرسل إجابتك ولا تُحتسب في الدرجات.",
                  "Practice only. Your answer is not sent or counted toward grades.",
                )
              : t(
                  "اختر ملف PDF تجريبيًا أو اكتب ملاحظة. لن يُرسل أو يُحفظ الملف أو نص الملاحظة. التقدّم محلي على هذا المتصفح.",
                  "Choose a sample PDF or enter a note. The file and note are not sent or saved. Progress stays in this browser.",
                ),
          }),
          quiz
            ? masarEls("fieldset", {
                className: "mt-3 space-y-2",
                children: [
                  masarEl("legend", {
                    className: "font-semibold text-ink-main",
                    children: t(...quiz.question),
                  }),
                  ...quiz.options.map((option, index) =>
                    masarEls(
                      "label",
                      {
                        className:
                          "flex cursor-pointer items-center gap-2 rounded-xl border border-line-main bg-white px-3 py-2",
                        children: [
                          masarEl("input", {
                            type: "radio",
                            name: "masar-practice-answer",
                            checked: answer === index,
                            onChange: () => {
                              setAnswer(index);
                              setMessage("");
                            },
                          }),
                          masarEl("bdi", { dir: "ltr", children: option }),
                        ],
                      },
                      index,
                    ),
                  ),
                ],
              })
            : masarEls(C.Fragment, {
                children: [
                  masarEls("div", {className:"mt-3 text-ink-soft", children:[
                    masarEl("label",{htmlFor:fileId,className:"fs-small font-semibold",children:t("ملف PDF تجريبي","Sample PDF file")}),
                    masarEls("span",{className:"masar-file-native fs-small mt-1",children:[
                      masarEl("span",{className:"masar-file-button","aria-hidden":true,children:t("اختر ملفًا","Choose file")}),
                      masarEl("bdi",{"aria-hidden":true,children:file?.name || t("لم يتم اختيار ملف","No file chosen")}),
                      masarEl("input",{id:fileId,type:"file",accept:".pdf,application/pdf",className:"masar-file-overlay",
                        onChange:(event)=>{setFile(event.target.files?.[0] ?? null);setMessage("");}}),
                    ]}),
                  ]}),
                  file &&
                    masarEl("button", {
                      type: "button",
                      className: "fs-small font-semibold text-primary",
                      onClick: (event) => {
                        event.currentTarget.parentElement.querySelector(
                          "input[type=file]",
                        ).value = "";
                        setFile(null);
                        setMessage("");
                      },
                      children: t("أزل الملف", "Remove file"),
                    }),
                  masarEls("label", {
                    className: "mt-3 block text-ink-soft",
                    htmlFor: notesId,
                    children: [
                      masarEl("span", {
                        className: "fs-small font-semibold",
                        children: t("ملاحظة تجريبية", "Sample note"),
                      }),
                      masarEl("textarea", {
                        id: notesId,
                        rows: 3,
                        value: notes,
                        onChange: (event) => {
                          setNotes(event.target.value);
                          setMessage("");
                        },
                        className:
                          "mt-1 w-full resize-none rounded-xl border border-line-main bg-white p-3 text-[0.9rem] outline-none transition focus:border-primary-light",
                      }),
                    ],
                  }),
                ],
              }),
        ],
      }),
      masarEl("button", {
        type: "submit",
        className: "btn-primary w-full",
        children: quiz
          ? t("تحقق من الإجابة", "Check answer")
          : t("جرّب التسليم", "Simulate submission"),
      }),
      masarEl("div", {
        role: "status",
        "aria-live": "polite",
        children: message
          ? masarEl("p", {
              className: `fs-small font-semibold rounded-xl2 p-3 ${result ? "bg-accent-soft text-accent-deep" : "bg-warn-soft text-ink-main"}`,
              children: {
                choose: t("اختر إجابة أولًا.", "Choose an answer first."),
                try: t(
                  "الإجابة غير صحيحة. جرّب مرة أخرى.",
                  "That is not correct. Try again.",
                ),
                empty: t(
                  "أضف ملف PDF أو اكتب ملاحظة قبل المحاكاة.",
                  "Add a PDF or write a note before simulating submission.",
                ),
                file: t(
                  "اختر ملف PDF غير فارغ، أو أزل الملف واكتب ملاحظة.",
                  "Choose a non-empty PDF, or remove the file and enter a note.",
                ),
                correct: quiz ? t(...quiz.explanation) : "",
                simulated: t(
                  "اكتملت المحاكاة. لم يُرسل أي ملف أو ملاحظة.",
                  "Simulation complete. No file or note was sent.",
                ),
              }[message],
            })
          : null,
      }),
    ],
  });
}

function MasarGradeList({ courses, history = false }) {
  const { t, p } = ne(),
    number = T();
  const header = history
    ? [
        [`المقرر`, `Course`],
        [`الساعات`, `Credits`],
        [`الدرجة`, `Score`],
        [`التقدير`, `Grade`],
      ]
    : [
        [`المقرر`, `Course`],
        [`الساعات`, `Credits`],
        ...masarGradeFields,
        [`المجموع`, `Total`],
        [`التقدير`, `Grade`],
      ];
  const rows = courses.map((course) => {
    const score = history
      ? masarPair(number, course.total, 100)
      : masarPair(number, course.grade.total, course.grade.max);
    const letter = history ? course.letter : course.grade.letter;
    const title = masarEls(C.Fragment, {
      children: [
        masarEl("span", {
          className: "masar-grade-title block font-semibold text-ink-main",
          children: p(course.title),
        }),
        masarEl("bdi", {
          dir: "ltr",
          className: "fs-small text-ink-muted",
          children: course.code,
        }),
      ],
    });
    const grade = masarEl(gf, { letter });
    const cells = [
      number(course.credits),
      ...(history
        ? []
        : course.grade.parts.map((part) => masarPartText(part, t, number))),
      score,
      grade,
    ];
    return { key: course.id ?? course.code, title, score, grade, cells };
  });
  return masarEls(C.Fragment, {
    children: [
      masarEl("div", {
        className: `masar-grade-table ${history ? "masar-grade-table-history" : ""} overflow-x-auto px-4 pb-4 sm:px-5 sm:pb-5`,
        children: masarEls("table", {
          className: "table-shell",
          children: [
            masarEl("thead", {
              children: masarEl("tr", {
                children: header.map(([ar, en]) =>
                  masarEl("th", { scope: "col", children: t(ar, en) }, en),
                ),
              }),
            }),
            masarEl("tbody", {
              children: rows.map((row) =>
                masarEls(
                  "tr",
                  {
                    children: [
                      masarEl("td", { children: row.title }),
                      ...row.cells.map((child, i) =>
                        masarEl(
                          "td",
                          {
                            className:
                              i === row.cells.length - 2
                                ? "font-bold text-ink-main"
                                : undefined,
                            children: child,
                          },
                          i,
                        ),
                      ),
                    ],
                  },
                  row.key,
                ),
              ),
            }),
          ],
        }),
      }),
      masarEl("div", {
        className: `masar-grade-cards ${history ? "masar-grade-cards-history" : ""} px-4 pb-4 sm:px-5 sm:pb-5`,
        children: rows.map((row) =>
          masarEls(
            "details",
            {
              className: "masar-grade-card rounded-xl2 border border-line-main",
              children: [
                masarEls("summary", {
                  className: "masar-grade-summary bg-primary-mist",
                  children: [
                    masarEl("span", {
                      className: "masar-grade-header",
                      children: row.title,
                    }),
                    masarEls("span", {
                      className: "masar-grade-status",
                      children: [
                        masarEl("strong", {
                          className: "text-primary",
                          children: row.score,
                        }),
                        row.grade,
                      ],
                    }),
                    masarEl("span", {
                      className: "masar-grade-arrow",
                      "aria-hidden": true,
                      children: "▾",
                    }),
                  ],
                }),
                masarEl("dl", {
                  className: "masar-grade-details",
                  children: row.cells
                    .slice(0, -2)
                    .map((child, i) =>
                      masarEls(
                        "div",
                        {
                          children: [
                            masarEl("dt", {
                              className: "text-ink-muted",
                              children: t(...header[i + 1]),
                            }),
                            masarEl("dd", {
                              className: "font-semibold text-ink-main",
                              children: child,
                            }),
                          ],
                        },
                        i,
                      ),
                    ),
                }),
              ],
            },
            row.key,
          ),
        ),
      }),
    ],
  });
}

/* 07-11: real embedded materials, distinct lessons, native dialogs and file-safe routing. */

const masarLessonDescription = {
  cs201: [masarAsset.video.l1.desc,
    ["اقرأ كيف تعمل العقد، ثم جرّب تتبّع عمليات المكدّس.", "Learn how nodes link together, then trace a series of stack operations."],
    masarAsset.video.l3.desc,
    ["اختبر قدرتك على حساب تكلفة المرور الواحد.", "Check whether you can identify the cost of a single pass."]],
  math210: [
    ["اختر المتغيّر البديل لتبسيط تكامل دالة مركّبة.", "Choose a substitution to simplify the integral of a composite function."],
    ["تعرّف إلى قاعدة التكامل بالأجزاء واختيار العامل الذي تشتقّه.", "Review the integration-by-parts rule and choose which factor to differentiate."],
    ["حدّد النسبة المشتركة ومتى يكون للمتسلسلة الهندسية مجموع نهائي.", "Identify the common ratio and when a geometric series has a finite sum."],
    ["نموذج واجب للتدرّب على اختيار طريقة التكامل.", "A model assignment for choosing an integration technique."]],
  phys102: [
    ["اربط اتجاه القوة الكهربائية بإشارة الشحنتين والمسافة بينهما.", "Relate the direction of electric force to charge signs and separation."],
    ["قارن التيار والجهد والمقاومة المكافئة في التوالي والتوازي.", "Compare current, voltage and equivalent resistance in series and parallel."],
    ["قِس الجهد والتيار واستخرج المقاومة من ميل المنحنى.", "Measure voltage and current and find resistance from the graph’s slope."],
    ["راجع قوانين الدوائر والمجالات قبل الاختبار النهائي.", "Review circuit and field laws before the final exam."]],
  chem101: [
    ["تتبّع اتجاه تغيّر نصف القطر الذري عبر الدورة والمجموعة.", "Trace how atomic radius changes across a period and down a group."],
    ["ارسم بنية لويس لتوضيح مشاركة الإلكترونات في الرابطة.", "Use a Lewis structure to show how bonds share electrons."],
    ["وازن أعداد الذرات بتغيير المعاملات دون تغيير صيغة المركّب.", "Balance the atom counts by changing coefficients, not chemical formulas."]],
  eng203: [
    ["اربط الأطروحة بفقرات تستند إلى أدلة وخاتمة تعود إلى السؤال.", "Connect the thesis to evidence-based paragraphs and a conclusion."],
    ["فرّق بين التوثيق داخل النص والمدخل في قائمة المراجع.", "Distinguish an in-text citation from a reference-list entry."],
    ["راجع الحجة أولًا، ثم ترتيب الفقرات، ثم الصياغة.", "Review the argument first, then paragraph order, then wording."],
    ["جرّب واجهة تسليم مسودة البحث وقائمة المراجع.", "Try the mock submission flow for a draft and reference list."]],
  se220: [
    ["حوّل حاجة المستخدم إلى شرط يمكن التحقّق منه.", "Turn a user need into a requirement that can be checked."],
    ["اختر مخطط UML حسب السؤال: البنية أم التفاعل؟", "Choose a UML diagram based on whether the question is about structure or interaction."],
    ["اعزل وحدة صغيرة واختبر حالة عادية وحالة حدّية.", "Isolate a small unit and test a normal case and a boundary case."],
    ["جرّب واجهة تسليم مرحلة التصميم وتوزيع المهام.", "Try the mock submission flow for the design and work breakdown."]],
};
function masarLessonInfo(course, lesson) {
  const index = course.lessons.findIndex((candidate) => candidate.id === lesson.id);
  return masarLessonDescription[course.id]?.[index] ?? ["", ""];
}
function masarLessonType(lesson, t) {
  return t(...({ video:["فيديو","Video"], reading:["قراءة","Reading"], slides:["شرائح","Slides"], quiz:["اختبار تدريبي","Practice quiz"], assignment:["محاكاة واجب","Assignment simulation"] }[lesson.type]));
}
function masarLessonTiming(course, lesson, t, number) {
  if (course.id !== "cs201") return t("عينة", "Sample");
  if (lesson.type === "video") return mxDuration(masarAsset.video[lesson.id].duration,"second",t,number);
  return lesson.type === "reading" ? t("حوالي ٣ دقائق", "About 3 min") : t("حوالي دقيقة", "About 1 min");
}
function masarCoursePath(id, tab = "content") {
  return `#/courses/${encodeURIComponent(id)}${tab === "content" ? "" : "/" + tab}`;
}
function masarRoute() {
  const hash=location.hash;
  if(!hash||hash==='#/'){
    const view=new URLSearchParams(location.search).get('view');
    return {view:['dashboard','courses','schedule','grades','profile','exams','announcements'].includes(view)?view:'dashboard'};
  }
  const parts=hash.replace(/\/$/,'').split('/');
  if(parts[0]!=='#')return {view:'notFound'};
  const [,view,id,tab,extra]=parts;
  if(view==='courses'&&/^[a-z0-9-]+$/.test(id||'')){
    if(parts.length===5&&tab==='lesson'&&/^[a-z0-9-]+$/.test(extra))return {view:'course',courseId:id,tab:'content',lessonId:extra};
    if(parts.length<=4&&(!tab||['content','materials','grades'].includes(tab)))return {view:'course',courseId:id,tab:tab||'content'};
  }
  if(view==='schedule'&&parts.length<=5&&['all','classes','exams','assignments'].includes(id||'classes')&&(!tab||mxValidDay(tab))&&(!extra||extra==='physics-lab'))return {view,filter:id||'classes',day:tab,session:extra};
  if(view==='lab'&&parts.length===2)return {view};
  if(view==='lab'&&['workflow','services','plan','community','personal','offline','assistant'].includes(id)&&(parts.length===3||id==='assistant'&&parts.length===4&&/^[a-z0-9-]+$/.test(tab)))return {view,tab:id,target:tab};
  if(view==='grades'&&id==='plan'&&parts.length===3)return {view,tab:'plan'};
  if(view==='announcements'&&id==='archive'&&parts.length===3)return {view,tab:'archive'};
  if(view==='announcements'&&id==='item'&&/^[a-z0-9-]+$/.test(tab||'')&&parts.length===4)return {view,announcementId:tab};
  if(parts.length===2&&['dashboard','courses','grades','profile','exams','announcements'].includes(view))return {view};
  return {view:'notFound'};
}
function MasarDialog({ title, context, detail, onDismiss, opener, children }) {
  const { t } = ne();
  const ref = b.useRef(null);
  const titleRef = b.useRef(null);
  const id = b.useId();
  b.useLayoutEffect(() => {
    const node = ref.current;
    const trigger = opener || document.activeElement;
    const overflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    titleRef.current.focus({ preventScroll:true });
    node.scrollTop = 0;
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll:true });
    };
  }, [opener]);
  return masarEls("dialog", {
    ref, className: "masar-dialog bg-white p-4 sm:p-6", "aria-labelledby": id,
    onCancel: (event) => { event.preventDefault(); onDismiss(); },
    onClick: (event) => {
      if (event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onDismiss();
    },
    onKeyDown: (event) => {
      if (event.key !== "Tab") return;
      const node = event.currentTarget;
      const controls = [...node.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), summary, video[controls]')].filter((el)=>el.getClientRects().length);
      const first = controls[0], last = controls.at(-1), active = document.activeElement;
      if (!first || (event.shiftKey && (active === first || active === titleRef.current)) || (!event.shiftKey && active === last && last.tagName !== "VIDEO")) {
        event.preventDefault();
        (event.shiftKey ? last || titleRef.current : first || titleRef.current).focus();
      }
    },
    children: [
      masarEls("div", {className:"flex items-start justify-between gap-3",children:[
        masarEls("div", {className:"min-w-0", children:[
          context && masarEl("p",{className:"fs-small font-semibold text-primary",children:context}),
          masarEl("h2",{id,ref:titleRef,tabIndex:-1,className:"fs-subheading font-bold text-ink-main",children:title}),
          detail && masarEl("p",{className:"fs-small mt-1 text-ink-muted",children:detail}),
        ]}),
        masarEl("button", {type:"button",className:"shrink-0 rounded-lg p-1.5 text-ink-muted hover:bg-line-soft",onClick:onDismiss,"aria-label":t("إغلاق","Close"),children:masarEl(Yd,{size:20,"aria-hidden":true})}),
      ]}),
      masarEl("div", {className:"mt-4 space-y-3",children}),
    ],
  });
}
function MasarSlides({ data }) {
  const { t } = ne(), number = T();
  const [slide, setSlide] = b.useState(0);
  const entry = data[slide];
  return masarEls("section", {className:"masar-learning-panel rounded-xl2 border border-line-main bg-primary-mist p-3", "aria-label":t("شرائح الدرس","Lesson slides"),children:[
    masarEls("div", {role:"status", "aria-atomic":true,children:[
      masarEl("p",{className:"fs-small font-semibold text-primary",children:`${t("شريحة","Slide")} ${number(slide+1)} / ${number(data.length)}`}),
      masarEl("h3",{className:"mt-1 font-bold text-ink-main",children:t(...entry.title)}),
      masarEl("p",{className:"masar-slide-diagram my-2 rounded-xl border border-line-main bg-white p-2 text-center font-semibold text-primary",dir:"ltr",children:entry.diagram}),
      masarEl("p",{className:"fs-small text-ink-soft",children:t(...entry.body)}),
    ]}),
    masarEls("div",{className:"mt-3 flex flex-wrap justify-between gap-2",children:[
      masarEl("button",{type:"button",className:"btn-ghost", "aria-disabled":slide===0,onClick:()=>setSlide(Math.max(0,slide-1)),children:t("السابقة","Previous")}),
      masarEl("button",{type:"button",className:"btn-ghost", "aria-disabled":slide===data.length-1,onClick:()=>setSlide(Math.min(data.length-1,slide+1)),children:t("التالية","Next")}),
    ]}),
  ]});
}
function MasarLessonVideo({ asset, position=0, onPosition }) {
  const { t, lang } = ne();
  const [error, setError] = b.useState(false);
  const last = b.useRef(null);
  const initial=b.useRef(position);
  const store=e=>{const seconds=Math.floor(e.currentTarget.currentTime);if(seconds!==last.current&&seconds>0){last.current=seconds;onPosition?.(seconds);}};
  const tracks = ["ar", "en"].map((code, index)=>{
    const chunks = asset.cues.map((row, i) => `${i+1}\n00:${String(i*8).padStart(2,"0")}.000 --> 00:${String((i+1)*8).padStart(2,"0")}.000\n${row[index]}\n`);
    return masarEl("track", {kind:"captions",srcLang:code,label:code==="ar"?"العربية":"English",default:code===lang,src:"data:text/vtt;charset=utf-8,"+encodeURIComponent("WEBVTT\n\n"+chunks.join("\n"))},code);
  });
  return masarEls(C.Fragment,{children:[
    masarEl("p",{className:"fs-small text-ink-muted",children:t("شرح مرئي بلا صوت، مع تسميات بالعربية والإنجليزية.","Silent visual lesson, with Arabic and English captions.")}),
    masarEls("video",{"aria-label":t(...asset.title),controls:true,playsInline:true,preload:"none",poster:asset.poster,src:asset.src,onLoadedMetadata:e=>{if(initial.current>0&&initial.current<e.currentTarget.duration)e.currentTarget.currentTime=initial.current;},onTimeUpdate:store,onPause:store,onSeeked:store,onError:()=>setError(true),className:"aspect-video w-full rounded-xl2 bg-ink-main",children:tracks},lang),
    error && masarEl("p",{role:"alert",className:"fs-small rounded-xl bg-warn-soft p-2",children:t("تعذّر تشغيل الفيديو. افتح النص أدناه.","The video could not play. Open the transcript below.")}),
    masarEls("details",{className:"rounded-xl2 border border-line-main bg-white p-3",children:[
      masarEl("summary",{className:"cursor-pointer font-semibold text-primary",children:t("نص الفيديو","Video transcript")}),
      masarEl("ol",{className:"masar-content-list mt-2 space-y-2 text-ink-soft",children:asset.cues.map((row,i)=>masarEl("li",{children:t(...row)},i))}),
    ]}),
    masarEls("details",{className:"rounded-xl2 border border-line-main bg-white p-3",children:[
      masarEl("summary",{className:"cursor-pointer font-semibold text-primary",children:t("شرائح المراجعة","Review slides")}),
      masarEl("div",{className:"mt-2",children:masarEl(MasarSlides,{data:masarAsset.slides})}),
    ]}),
  ]});
}
function MasarLesson({ course, lesson, opener, onDismiss, onComplete, previous, next, position, onPosition }) {
  const { t, p } = ne(), number = T();
  const sample = course.id !== "cs201";
  const finished = course.done.includes(lesson.id);
  const activity = lesson.type === "quiz" || lesson.type === "assignment";
  return masarEls(MasarDialog,{title:p(lesson.title),context:p(course.title),opener:opener||document.getElementById(`masar-lesson-${lesson.id}`),onDismiss,
    detail:`${masarLessonType(lesson,t)} · ${masarLessonTiming(course,lesson,t,number)}`,children:[
      masarEl("p",{className:"text-ink-soft",children: mxBidiText(t(...masarLessonInfo(course,lesson)))}),
      sample && masarEl("p",{className:"fs-small rounded-xl bg-primary-mist p-3 text-ink-muted",children:activity
        ? t("هذا تمرين تجريبي، وليس واجبًا جامعيًا منشورًا.","This is a sample activity, not a published university assignment.")
        : t("هذا وصف عينة؛ محتوى الدرس الكامل غير مرفق في نسخة العرض.","This is a sample outline. Full lesson content is not included in this demo.")}),
      !sample && lesson.type === "video" && masarEl(MasarLessonVideo,{asset:masarAsset.video[lesson.id],position,onPosition}),
      !sample && lesson.type === "reading" && masarEl("article",{className:"space-y-3 rounded-xl2 border border-line-main bg-primary-mist p-4 text-ink-soft",children:masarAsset.reading.map((row,i)=>masarEl("p",{children:t(...row)},i))}),
      activity && masarEl(MasarPractice,{lesson,course,onComplete},lesson.id),
      !activity && masarEls("button",{type:"button",className:`w-full ${finished?"btn-ghost":"btn-primary"}`,onClick:()=>{onComplete(lesson.id);onDismiss();},children:[masarEl(ad,{size:17,"aria-hidden":true}),finished?t("تم إنهاء الدرس","Lesson completed"):sample?t("تحديد العينة كمكتملة","Mark sample as completed"):t("تحديد كمكتمل","Mark as completed")]}),
      mx("nav",{className:"masar-action-row border-t border-line-main pt-3","aria-label":t("التنقل بين الدروس","Lesson navigation")},mxAction(previous||(()=>{}),t("الدرس السابق","Previous lesson"),{disabled:!previous}),mxAction(next||(()=>{}),t("الدرس التالي","Next lesson"),{disabled:!next})),
  ]});
}
function masarFileBlob(asset) {
  if (!asset?.bytes64) throw Error("Missing resource");
  const bytes = Uint8Array.from(atob(asset.bytes64), ch=>ch.charCodeAt(0));
  if (bytes.length !== asset.size) throw Error("Incomplete resource");
  return new Blob([bytes],{type:asset.mime});
}
function MasarMaterials({ course }) {
  const { t, p, lang } = ne();
  const [preview,setPreview] = b.useState(null), [message,setMessage] = b.useState(null);
  const fileError = t("تعذّر فتح الملف. الملف غير متوفر في هذه النسخة.","Could not open the file. It is not available in this copy.");
  function action(which, asset, title, opener) {
    try {
      const blob = masarFileBlob(asset);
      setMessage(null);
      if (which === "preview") { setPreview({ asset, title, opener }); return; }
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href=href; link.download=asset.filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(href),30000);
      setMessage({text:t("إذا سمح المتصفح بالتنزيل، ستجد الملف في التنزيلات.","If your browser allows the download, check your downloads.")});
    } catch { setMessage({error:true,text:fileError}); }
  }
  const readDate = new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-GB",{year:"numeric",month:"short",day:"numeric",calendar:"gregory",timeZone:"UTC"});
  return masarEls("div",{className:"card p-4 sm:p-5",children:[
    masarEl(hf,{title:t("ملفات المقرر","Course materials")}),
    masarEl("ul",{className:"space-y-2.5",children:course.materials.map((item)=>{
      const asset=course.id==="cs201"?masarAsset.files[item.id]:null;
      const title=asset?t(...asset.title):p(item.title);
      const metadata=asset?`${asset.type} · ${new Intl.NumberFormat(lang === "ar" ? "ar" : "en",{maximumFractionDigits:1}).format(asset.size/1024)} ${t("ك.ب","KB")} · ${t("تحديث","Updated")} ${readDate.format(new Date(asset.modified))}`:p(item.kind);
      return masarEls("li",{className:"masar-material rounded-xl2 border border-line-main p-3",children:[
        masarEl("span",{className:"masar-material-icon grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent-deep",children:masarEl(hd,{size:18,"aria-hidden":true})}),
        masarEls("div",{className:"masar-material-name min-w-0",children:[
          masarEl("p",{className:"font-semibold text-ink-main",children:title}),
          masarEl("p",{className:"fs-small text-ink-muted",children:metadata}),
        ]}),
        asset ? masarEls("div",{className:"masar-material-actions flex flex-wrap gap-2",children:[
          masarEl("button",{type:"button",className:"btn-ghost","aria-label":`${t("معاينة","Preview")}: ${title}`,onClick:e=>action("preview",asset,title,e.currentTarget),children:t("معاينة","Preview")}),
          masarEl("button",{type:"button",className:"btn-primary","aria-label":`${t("تنزيل","Download")}: ${title}`,onClick:e=>action("download",asset,title,e.currentTarget),children:t("تنزيل","Download")}),
        ]}) : masarEl("p",{className:"masar-material-actions fs-small text-ink-muted",children:t("عينة بلا تنزيل: الملف غير مرفق.","Sample only: no file attached.")}),
      ]},item.id);
    })}),
    masarEl("div",{role:"status",className:message?`fs-small mt-3 rounded-xl2 p-3 ${message.error?"bg-warn-soft":"bg-accent-soft"}`:undefined,children:message?.text}),
    preview && masarEls(MasarDialog,{title:preview.title,context:t("معاينة الملف","File preview"),onDismiss:()=>setPreview(null),opener:preview.opener,children:[
      preview.asset.kind === "slides" ? masarEl(MasarSlides,{data:masarAsset.slides}) : preview.asset.kind === "worksheet"
      ? masarEl("div",{className:"space-y-3 rounded-xl2 border border-line-main bg-primary-mist p-4 text-ink-soft",children:masarAsset.worksheet.map((row,i)=>masarEl("p",{children:t(...row)},i))})
      : masarEl("pre",{className:"masar-code-preview rounded-xl2 bg-primary-mist p-3 text-ink-main",dir:"ltr",children:preview.asset.text}),
      masarEl("button",{type:"button",className:"btn-primary",onClick:e=>action("download",preview.asset,preview.title,e.currentTarget),children:t("تنزيل الملف","Download file")}),
      masarEl("div",{role:"status",className:message?"fs-small text-ink-muted":undefined,children:message?.text}),
    ]}),
  ]});
}
function MasarNotFound({ course = false }) {
  const { t }=ne();
  return masarEls("section",{className:"card p-6 text-center sm:p-10",children:[
    masarEl("h2",{className:"fs-heading font-bold text-ink-main",children:course?t("المقرر غير موجود","Course not found"):t("الصفحة غير موجودة","Page not found")}),
    masarEl("p",{className:"mt-2 text-ink-muted",children:course?t("قد لا يكون هذا المقرر ضمن تسجيل هذا الحساب التجريبي.","This course may not be registered for this demo account."):t("تحقّق من الرابط أو ارجع للوحة التحكم.","Check the link or return to the dashboard.")}),
    masarEl("a",{href:course?"#/courses":"#/dashboard",className:"btn-primary mt-4",children:course?t("الرجوع إلى مقرراتي","Back to my courses"):t("الرجوع إلى لوحة التحكم","Back to dashboard")}),
  ]});
}

/* 12–20: interactive study tools and sample records. All dates and credits below are demo data. */
const mx=(type, props, ...children)=>(children.length>1?masarEls:masarEl)(type, children.length?{...props,children:children.length===1?children[0]:children}:props);
const mxCard=(title,...children)=>mx('section',{className:'card masar-section p-4 sm:p-5'},mx(hf,{title}),...children);
const mxNote=(children)=>mx('p',{className:'fs-small text-ink-muted'},children);
const mxLink=(href,text,primary=false)=>mx('a',{href,className:primary?'btn-primary':'btn-ghost'},text);
const mxAction=(onClick,text,props={})=>mx('button',{type:'button',className:'btn-ghost',onClick,...props},text);
const mxRow=(...children)=>mx('div',{className:'masar-action-row'},...children);
const mxIso=(children,dir='ltr')=>mx('bdi',{dir,className:'masar-number'},children);
const mxDate=(date, lang, extra={})=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{timeZone:masarTimeZone,calendar:'gregory',day:'numeric',month:'long',year:'numeric',...extra}).format(date);
const mxTime=(date,lang)=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{timeZone:masarTimeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
const mxDigits=(text,lang)=>lang==='ar'?String(text).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]):text;
const mxLabel=(text)=>mx('strong',{className:'block text-ink-main'},text);
const mxDayPart=(day,hour)=>new Date(`${day}T${hour}+03:00`);
const mxAddDay=(day,num)=>new Date(+day+num*864e5);
const mxISODate=(day)=>day.toISOString().slice(0,10);
const mxSun=(day)=>mxAddDay(day,-day.getUTCDay());
const mxValidDay=(text)=>/^\d{4}-\d{2}-\d{2}$/.test(text||'') && Number.isFinite(+new Date(text)) && mxISODate(new Date(text))===text;
function mxEmpty(title, body, action){return mx('section',{className:'masar-empty rounded-xl2 border border-dashed border-line-main bg-primary-mist p-4'},mxLabel(title),mxNote(body),action);}
function mxFilters(items,value,onChange,label){return mx('div',{className:'masar-action-row',role:'group','aria-label':label},items.map(([key,text])=>mx('button',{key,type:'button','aria-pressed':value===key,className:'masar-filter pill border px-3',onClick:()=>onChange(key)},text)));}
function mxSearch(text,compacted=false){const key=text.normalize('NFKD').replace(/\p{M}|\u0640/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/ى/gu,'ي').replace(/[٠-٩]/gu,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/gu,c=>String(c.charCodeAt(0)-1776)).toLowerCase().trim().replace(/\s+/gu,' ');return compacted?key.replace(/[^\p{L}\p{N}]/gu,''):key;}
const mxArUnits={day:['يوم','يومين','أيام','يومًا'],hour:['ساعة','ساعتين','ساعات','ساعة'],credit:['ساعة معتمدة','ساعتين معتمدتين','ساعات معتمدة','ساعة معتمدة'],minute:['دقيقة','دقيقتين','دقائق','دقيقة'],second:['ثانية','ثانيتين','ثوانٍ','ثانية'],course:['مقرر','مقررين','مقررات','مقررًا'],lesson:['درس','درسين','دروس','درسًا'],point:['نقطة','نقطتين','نقاط','نقطة']};
function mxDuration(n,unit,t,number){const [one,two,few,many]=mxArUnits[unit], num=number(n,Number.isInteger(n)?0:1), mod=n%100;return t(n===1?(one==='يوم'?'يوم واحد':one):n===2?two:`${num} ${Number.isInteger(n)&&mod>=3&&mod<=10?few:many}`,`${num} ${unit==='credit'?'credit hour':unit}${n===1?'':'s'}`);}
const mxLessonPath=(courseId,lessonId)=>`${masarCoursePath(courseId)}/lesson/${lessonId}`;
const mxResumeKey=(id)=>`masar.resume.v1.${id}`;
function mxReadSession(key,storage='localStorage'){try{const val=JSON.parse(window[storage].getItem(key)||'{}');return val&&typeof val==='object'&&!Array.isArray(val)?val:{};}catch{return {};}}
const mxSearchKey=(id)=>`masar.search.v1.${id}`;
function mxNearestLesson(data,resume){const valid=data.courses.find(c=>c.id===resume?.courseId);const i=valid?.lessons.findIndex(l=>l.id===resume.lessonId)??-1;const seen=valid?.lessons[i];if(seen&&!valid.done.includes(seen.id))return {course:valid,lesson:seen,seconds:resume.seconds||0,resuming:true};const preferred=valid?.lessons.slice(i+1).concat(valid.lessons.slice(0,i)).find(l=>!valid.done.includes(l.id));if(preferred)return {course:valid,lesson:preferred};for(const course of data.courses){const lesson=course.lessons.find(l=>!course.done.includes(l.id));if(lesson)return {course,lesson};}return null;}
const mxAssignmentsSeed={math210:{date:'2026-12-22T18:00:00+03:00'},eng203:{date:'2026-12-24T17:00:00+03:00'},se220:{date:'2026-12-29T18:00:00+03:00'}};
function mxAssignments(data){return data.courses.flatMap(course=>course.lessons.filter(l=>l.type==='assignment'&&mxAssignmentsSeed[course.id]).map(lesson=>({course,lesson,date:new Date(mxAssignmentsSeed[course.id].date),done:course.done.includes(lesson.id)}))).sort((a,b)=>a.date-b.date);}
function mxClock(seconds){const s=Math.max(0,Math.floor(seconds||0));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
function MxStudyNext({data,now,next}){
 const {t,p,lang}=ne();const nextAssignment=mxAssignments(data).find(x=>+x.date>=+now&&!x.done);
 return mx('section',{className:'masar-split'},mxCard(t('كمّل من وين وقفت','Pick up where you left off'),next?mx('div',{className:'space-y-2'},mxNote(mxIso(next.course.code)),mxLabel(p(next.lesson.title)),mxNote(next.resuming&&next.seconds>0?mx('span',null,t('موضع التوقف: ','Saved position: '),mxIso(mxDigits(mxClock(next.seconds),lang))):next.resuming?t('من بداية الدرس الذي فتحته آخر مرة.','From the start of the lesson you last opened.'):t('الخطوة التالية من دروسك غير المكتملة.','Your next unfinished lesson.')),mxLink(mxLessonPath(next.course.id,next.lesson.id),next.resuming?t('استئناف الدرس','Resume lesson'):t('فتح الدرس التالي','Open next lesson'),true)):mxEmpty(t('لا يوجد درس تالٍ','No next lesson'),t('راجع مقرراتك وملفاتها متى شئت.','You can still revisit your courses and files.'),mxLink('#/courses',t('عرض المقررات','View courses')))),mxCard(t('أقرب واجب','Nearest assignment'),nextAssignment?mx('div',{className:'space-y-2'},mxLabel(p(nextAssignment.lesson.title)),mxNote(mx('span',null,mxIso(nextAssignment.course.code),' · ',mxDate(nextAssignment.date,lang),' · ',mxIso(mxTime(nextAssignment.date,lang)))),mxNote(t('موعد تجريبي. لا يُرسل شيء إلى الجامعة.','Demo deadline. Nothing is sent to the university.')),mxLink(mxLessonPath(nextAssignment.course.id,nextAssignment.lesson.id),t('فتح الواجب','Open assignment'))):mxEmpty(t('لا توجد واجبات قادمة','No upcoming assignments'),t('راجع قائمة المواعيد للاطّلاع على الواجبات السابقة.','See the dates page for earlier assignments.'),mxLink('#/schedule/assignments',t('كل الواجبات','All assignments')))));
}
const mxCourseDetails={
 cs201:{goals:[['حلّل تعقيد الحلقات الأساسية.','Analyse the complexity of basic loops.'],['اختر بين قائمة مرتبطة ومكدّس وشجرة بحسب المسألة.','Choose between a linked list, stack and tree for a given problem.']],office:['الأحد، 11:45–12:15','Sunday, 11:45–12:15'],solve:['في شجرة البحث، ابحث عن قيمة أصغر بالانتقال يسارًا وعن قيمة أكبر بالانتقال يمينًا. إذا وصلت إلى فرع فارغ فالقيمة غير موجودة.','In a search tree, go left for a smaller value and right for a larger one. An empty branch means the value is absent.']},
 math210:{goals:[['اختر طريقة التكامل المناسبة وبرّرها.','Choose and justify an integration method.'],['استخدم النسبة المشتركة لتحديد تقارب متسلسلة هندسية.','Use the common ratio to determine whether a geometric series converges.']],office:['الثلاثاء، 14:00–14:30','Tuesday, 14:00–14:30'],solve:['في تكامل 2x cos(x²)، اختر u = x²، فيصبح التكامل تكامل cos(u)، والنتيجة sin(x²) + C.','To integrate 2x cos(x²), set u = x². The integral becomes cos(u) integrated, giving sin(x²) + C.']},
 phys102:{goals:[['ميّز الدوائر المتسلسلة والمتوازية.','Distinguish series and parallel circuits.'],['استخرج المقاومة من قياسات الجهد والتيار.','Derive resistance from voltage and current measurements.']],office:['الأربعاء، 11:00–11:30','Wednesday, 11:00–11:30'],solve:['إذا كان الجهد 6 فولت والتيار 0.5 أمبير، فالمقاومة بقانون أوم هي 12 أوم.','At 6 V and 0.5 A, Ohm’s law gives a resistance of 12 Ω.']},
 chem101:{goals:[['فسّر الاتجاهات الأساسية للجدول الدوري.','Explain basic periodic trends.'],['وازن المعادلات دون تغيير صيغ المركبات.','Balance equations without changing chemical formulas.']],office:['الاثنين، 13:00–13:30','Monday, 13:00–13:30'],solve:['يتوازن تفاعل الهيدروجين مع الأكسجين بالمعاملات 2 و1 و2.','Hydrogen and oxygen form water with coefficients 2, 1 and 2.']},
 eng203:{goals:[['اكتب أطروحة تدعمها أدلة مناسبة.','Develop a thesis supported by evidence.'],['طابِق الاستشهاد داخل النص مع المدخل في قائمة المراجع.','Match each in-text citation to its reference-list entry.']],office:['الخميس، 12:15–12:45','Thursday, 12:15–12:45'],solve:['صيغة استشهاد مختصرة: اسم المؤلف والسنة داخل قوسين. ثم ضع تفاصيل المرجع في القائمة.','For a parenthetical citation, use author and year, then list the full source in the references.']},
 se220:{goals:[['اكتب متطلبات لها شروط قبول واضحة.','Write requirements with clear acceptance criteria.'],['صمّم اختبار وحدة للحالة العادية والحدّية.','Design a unit test for ordinary and boundary cases.']],office:['الاثنين، 10:45–11:15','Monday, 10:45–11:15'],solve:['إذا كان الشرط أن يقبل الحقل 1 إلى 50 حرفًا، اختبر أطوال 0 و1 و50 و51.','If the field accepts 1 to 50 characters, test lengths 0, 1, 50 and 51.']}
};
function mxUnits(course,t){const groups=course.lessons.length>2?[course.lessons.slice(0,2),course.lessons.slice(2)]:[course.lessons];return groups.filter(g=>g.length).map((lessons,i)=>({lessons,heading:i===0?t('الوحدة الأولى: الأساسيات','Unit 1: Foundations'):t('الوحدة الثانية: التطبيق','Unit 2: Apply it')}));}
function MxCourseOverview({course}){
 const {t,p,lang}=ne(),n=T(),info=mxCourseDetails[course.id];
 return mx('details',{className:'card p-4 sm:p-5 masar-disclosure'},mx('summary',{className:'fs-subheading font-bold text-ink-main'},t('المخرجات والخطة الأسبوعية والمدرّس','Outcomes, weekly plan and instructor')),mx('div',{className:'masar-split mt-3'},mx('div',{className:'space-y-2'},mxLabel(t('مخرجات التعلّم','Learning outcomes')),mx('ul',{className:'masar-content-list space-y-2'},info.goals.map((g,i)=>mx('li',{key:i},t(...g)))),mxLabel(t('الخطة الأسبوعية المختصرة','Weekly study outline')),mx('ol',{className:'masar-content-list space-y-1'},course.lessons.map((l,i)=>mx('li',{key:l.id},t(`الأسبوع ${n(i+1)}: `,`Week ${n(i+1)}: `),p(l.title))))),mx('div',{className:'rounded-xl2 bg-primary-mist p-3 space-y-2'},mxLabel(t('المدرّس والساعات المكتبية','Instructor and office hours')),mx('p',null,p(course.instructor)),mx('p',null,mxBidiText(mxDigits(t(...info.office),lang))),mxNote(masarExamTimeZone(t)),mxNote(t('ساعات تجريبية. لا توجد قناة تواصل فعلية في نسخة العرض.','Sample office hours. This demo has no live contact channel.')))));
}
function MxSolutions({course}){const {t}=ne();return mxCard(t('إثرائي: الحلول والمراجعة','Optional: solutions and review'),mx('details',{className:'masar-disclosure rounded-xl2 bg-primary-mist p-3'},mx('summary',{className:'font-semibold text-primary'},t('عرض مثال محلول','Show a worked example')),mx('p',{className:'mt-2 text-ink-soft'},mxBidiText(t(...mxCourseDetails[course.id].solve)))),mxNote(t('ليست جزءًا من متطلبات الإكمال. عند عدم وجود ملف مرفق، سيظهر ذلك صراحةً.','This is not required for completion. Resources without an attachment are marked as samples.')));}
function mxBidiText(value){if(typeof value!=='string')return value;const re=/([A-Z]{2,5}\s?\d{2,4}|\d{8}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|[\d٠-٩۰-۹]+(?::[\d٠-٩۰-۹]{2})?(?:\s*[–−-]\s*[\d٠-٩۰-۹]+(?::[\d٠-٩۰-۹]{2})?)?(?:[.%٫٪][\d٠-٩۰-۹]+|[%٪])?)/gi;return value.split(re).map((p,i)=>i%2?mx('bdi',{key:i,dir:'ltr'},p):p);}
const mxRoomChange={date:'2026-12-20',courseId:'phys102',previous:{ar:'معمل 1',en:'Lab 1'},updated:{ar:'معمل 3',en:'Lab 3'}};
const mxExamNotes={
 cs201:['الاختبار ورقي. ركّز على تتبّع الشجرات وتحليل التعقيد. لا حاجة إلى حاسبة.','Written exam. Review tree tracing and complexity analysis. No calculator needed.'],
 phys102:['أحضر آلة حاسبة علمية غير قابلة للبرمجة. اكتب الوحدات مع كل نتيجة.','Bring a non-programmable scientific calculator. Include units with your answers.'],
 se220:['حضّر مخططات المتطلبات واختبارات الوحدات. ارسم المخططات على ورق الامتحان.','Review requirements diagrams and unit tests. Draw diagrams on the exam paper.'],
 math210:['اختبار قصير عن المتسلسلات. اكتب معيار التقارب الذي استخدمته. لا تُستخدم الحاسبة.','Short quiz on series. State the convergence test you used. No calculator.']
};
function MxExamInstructions({exam}){const {t}=ne();const notes=mxExamNotes[exam.courseId];return notes&&mx('p',{className:'fs-small mt-2 rounded-xl2 bg-primary-mist p-3 text-ink-soft'},mx('strong',null,t('تعليمات الاختبار التجريبية: ','Sample exam instructions: ')),t(...notes));}
const mxAnn=[
 {id:'a3',date:'2026-12-19',scope:'course',courseId:'phys102',issuer:['مختبر الفيزياء','Physics laboratory'],title:['تغيير قاعة معمل الفيزياء','Physics lab room change'],body:['موعد الأحد 20 ديسمبر يبقى كما هو. تنتقل جلسة المعمل من المعمل 1 إلى المعمل 3. هذا التغيير لجلسة واحدة ضمن بيانات العرض.','The Sunday, 20 December session stays at the same time. It moves from Lab 1 to Lab 3 for this one sample session.']},
 {id:'a2',date:'2026-12-18',scope:'department',issuer:['قسم المهارات الأكاديمية','Academic skills department'],title:['ورشة مهارات البحث الأكاديمي','Academic research skills workshop'],body:['مثال على إعلان قسم: ورشة عن اختيار المصادر وكيفية توثيقها في المكتبة المركزية. لا يوجد تسجيل فعلي.','Example department notice: a workshop at the central library on finding and citing sources. There is no real registration.']},
 {id:'a1',date:'2026-12-15',scope:'university',archived:true,issuer:['عمادة القبول والتسجيل','Admissions and registration'],title:['تسجيل المقررات (مثال مؤرشف)','Course registration (archived example)'],body:['مثال محفوظ على إشعار تسجيل. لا يوجد تسجيل متاح من هذا الإعلان، ولا يفتح أي إجراء جامعي.','An archived example of a registration notice. Registration is not available through this notice, and it cannot start a university process.']}
];
function mxScope(scope,t){return ({course:t('المقرر','Course'),department:t('القسم','Department'),university:t('الجامعة','University')})[scope];}
function MxAnnouncements({data,mode='current',id,compact=false}){
 const {t,p,lang}=ne();const available=mxAnn.filter(a=>!a.courseId||data.courses.some(c=>c.id===a.courseId));const [scope,setScope]=b.useState('all');const item=available.find(a=>a.id===id);
 function meta(a){return mx('div',{className:'masar-meta fs-small text-ink-muted'},mx('span',{className:'pill bg-primary-mist text-primary'},mxScope(a.scope,t)),mx('span',null,t(...a.issuer)),mx('time',{dateTime:a.date},mxDate(mxDayPart(a.date,'12:00:00'),lang)));}
 if(id){if(!item)return mx(MxUnavailable,{type:'announcement'});return mxCard(t(...item.title),meta(item),mx('p',{className:'text-ink-soft'},mxBidiText(t(...item.body))),item.courseId&&mxRow(mxLink(`#/schedule/classes/${mxRoomChange.date}/physics-lab`,t('عرض جلسة المعمل في الجدول','Find the lab session on the timetable'),true)),mxRow(mxLink(item.archived?'#/announcements/archive':'#/announcements',t('رجوع إلى القائمة','Back to announcements'))));}
 const rows=available.filter(a=>Boolean(a.archived)===(mode==='archive')&&(scope==='all'||a.scope===scope));
 return mxCard(mode==='archive'?t('أرشيف الإعلانات','Announcement archive'):t('إعلانات الجامعة','University announcements'),compact?null:mxRow(mxLink(mode==='archive'?'#/announcements':'#/announcements/archive',mode==='archive'?t('الإعلانات الحالية','Current announcements'):t('عرض الأرشيف','View archive'))),compact?null:mxFilters([['all',t('الكل','All')],...['university','department','course'].map(k=>[k,mxScope(k,t)])],scope,setScope,t('نطاق الإعلان','Announcement scope')),rows.length?mx('ul',{className:'masar-ann-list'},rows.map(a=>mx('li',{key:a.id},mx('a',{href:`#/announcements/item/${a.id}`,className:'masar-item-link font-semibold text-primary'},t(...a.title)),meta(a),a.courseId&&mxNote(p(data.courses.find(c=>c.id===a.courseId).title))))):mxEmpty(t('لا توجد إعلانات هنا','No announcements here'),t('جرّب نطاقًا آخر.','Try a different scope.'),mxAction(()=>setScope('all'),t('عرض كل النطاقات','Show all scopes'))),compact&&mxRow(mxLink('#/announcements',t('كل الإعلانات والأرشيف','All announcements and archive'))));
}
function mxWeekEvents(data,start){
 const end=mxAddDay(start,7), day0=mxISODate(start), day1=mxISODate(end);
 const courses=Object.fromEntries(data.courses.map(c=>[c.id,c]));
 const classes=Object.entries(data.schedule).flatMap(([day,items])=>{const date=mxISODate(mxAddDay(start,+day));return items.filter(item=>courses[item.courseId]).map((item,i)=>{const isLab=item.courseId===mxRoomChange.courseId&&item.kind.en==='Lab';const changed=isLab&&date===mxRoomChange.date;const begin=mxDayPart(date,item.time+':00'), finish=mxDayPart(date,item.end+':00');return {id:`class-${day}-${i}`,type:'classes',course:courses[item.courseId],room:isLab?(changed?mxRoomChange.updated:mxRoomChange.previous):item.room,previous:changed?mxRoomChange.previous:null,session:changed?'physics-lab':null,kind:item.kind,date,begin,finish};});});
 const exams=data.exams.filter(exam=>courses[exam.courseId]).map(exam=>({id:exam.id,type:'exams',exam,course:courses[exam.courseId],room:exam.room,date:mxISODate(masarCalendarDay(exam.date)),begin:exam.date,finish:new Date(+exam.date+exam.durationMinutes*60000)}));
 const assignments=mxAssignments(data).map(x=>({id:`assignment-${x.course.id}-${x.lesson.id}`,type:'assignments',date:mxISODate(masarCalendarDay(x.date)),begin:x.date,...{lesson:x.lesson,course:x.course,done:x.done}}));
 return [...classes,...exams,...assignments].filter(e=>e.date>=day0&&e.date<day1).sort((a,b)=>a.begin-b.begin);
}
function mxConflictPairs(events){const slots=events.filter(e=>e.finish);const pairs=[];for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){const a=slots[i],b=slots[j];if(+a.begin<+b.finish&&+b.begin<+a.finish)pairs.push([a,b]);}return pairs;}
function MxCalendar({data,now,route}){
 const {t,p,lang}=ne(),n=T();const today=masarCalendarDay(now);const date=route.day?new Date(route.day):today;const start=mxSun(date),selected=mxISODate(date),week=mxWeekEvents(data,start),pairs=mxConflictPairs(week),view=route.filter||'classes';
 const collided=new Set(pairs.flat().map(e=>e.id));const show=week.filter(e=>view==='all'||view===e.type);const target=route.session?show.find(e=>e.session===route.session):null;
 const forward=(filter=view,day=selected)=>`#/schedule/${filter}${day?`/${day}`:''}`;
 function goto(filter,day){location.hash=forward(filter,day);}
 const allLabels=[['all',t('الكل','All')],['classes',t('الجدول الأسبوعي','Weekly timetable')],['exams',t('الاختبارات','Exams')],['assignments',t('الواجبات','Assignments')]];
 b.useEffect(()=>{if(route.session){const el=document.getElementById('masar-'+route.session);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'center'});}}},[route.session,route.day]);
 const name=(e)=>e.exam?p(e.exam.title):e.lesson?p(e.lesson.title):p(e.course.title);
 return mx('div',{className:'space-y-4'},mxCard(t('صفحة المواعيد','Dates and timetable'),mxNote(masarExamTimeZone(t)),mxRow(mxLink(forward(view,mxISODate(mxAddDay(date,-7))),t('الأسبوع السابق','Previous week')),mxLink(forward(view,null),t('اليوم','Today')),mxLink(forward(view,mxISODate(mxAddDay(date,7))),t('الأسبوع التالي','Next week'))),mx('p',{className:'font-semibold text-ink-main','aria-live':'polite'},mx('time',{dateTime:mxISODate(start)},mxDate(start,lang,{year:undefined})),' – ',mx('time',{dateTime:mxISODate(mxAddDay(start,6))},mxDate(mxAddDay(start,6),lang))),mxFilters(allLabels,view,key=>goto(key,route.day||null),t('نوع الموعد','Event type')),mxNote(t('الصفوف الأسبوعية تتكرر في نموذج العرض. مواعيد الاختبارات والواجبات ثابتة. تصدير ICS مؤجّل.','Classes repeat in this demo. Exam and assignment dates are fixed. ICS export is planned for later.'))),
  route.session&&!target&&mx(MxUnavailable,{type:'session'}),
  mxCard(t('تعارض المواعيد','Schedule conflicts'),pairs.length?mx('ul',{className:'space-y-2'},pairs.map(([a,b])=>mx('li',{key:a.id+'-'+b.id,className:'rounded-xl2 bg-warn-soft p-2 fs-small text-ink-main'},mxIso(a.course.code),' + ',mxIso(b.course.code),' · ',mxDate(a.begin,lang),' · ',mxIso(mxTime(b.begin,lang)),' · ',t('يتداخل الموعدان','Overlapping events')))):mxNote(t('لا تعارض بين مواعيد هذا الأسبوع. مهل الواجبات لا تُحسب كفترات محجوزة.','No overlapping events this week. Assignment deadlines are not treated as booked time.'))),
  show.length?[...new Set(show.map(e=>e.date))].map(day=>mx('section',{key:day,className:`card p-4 sm:p-5 ${day===mxISODate(today)?'masar-today':''}`},mx(hf,{title:mx('span',null,mxDate(new Date(day),lang,{weekday:'long',year:undefined}),day===mxISODate(today)&&mx('span',{className:'pill bg-primary-soft text-primary ms-2'},t('اليوم','Today')))}),mx('ul',{className:'masar-calendar-list'},show.filter(e=>e.date===day).map(e=>mx('li',{key:e.id,id:e.session?'masar-'+e.session:undefined,tabIndex:e.session?-1:undefined,className:`rounded-xl2 border border-line-main p-3 ${e.session&&target===e?'masar-room-target':''}`},mx('div',{className:'masar-meta'},mx('span',{className:'pill bg-primary-mist text-primary'},e.kind?p(e.kind):e.exam?p(e.exam.kind):t('واجب','Assignment')),mxIso(mxTime(e.begin,lang)+(e.finish?' – '+mxTime(e.finish,lang):'')),collided.has(e.id)&&mx('span',{className:'pill bg-warn-soft text-ink-main'},t('تعارض','Overlap'))),mx('a',{href:e.lesson?mxLessonPath(e.course.id,e.lesson.id):masarCoursePath(e.course.id),className:'masar-item-link font-bold text-primary'},name(e)),mxNote(mxIso(e.course.code)),e.room&&mx('p',{className:'fs-small text-ink-soft'},mxBidiText(p(e.room))),e.previous&&mx('p',{className:'fs-small font-semibold text-primary'},t('تغيير القاعة: ','Room change: '),mxBidiText(p(e.previous)),t(' ← ',' → '),mxBidiText(p(e.room)),' · ',mx('a',{href:'#/announcements/item/a3',className:'masar-item-link underline'},t('الإعلان','Notice'))),e.exam&&mx('p',{className:'fs-small text-ink-muted'},masarExamLabel(e.exam,now,t,n),' · ',mxIso(n(e.exam.weight)+t('٪','%'))),e.exam&&mx(MxExamInstructions,{exam:e.exam}),e.lesson&&mxNote(e.done?t('مكتمل في المحاكاة','Completed in demo'):+e.begin<+now?t('انتهى موعد العينة؛ ما زالت المحاكاة متاحة.','Sample deadline passed; simulation remains available.'):t('موعد عينة؛ لم يُفتح تسليم جامعي.','Sample due date; no university submission.')))))))
  :mxEmpty(t('لا توجد مواعيد في هذا العرض','No events in this view'),t('غيّر نوع الموعد أو انتقل إلى أسبوع آخر.','Switch event type or choose a different week.'),mxRow(mxLink(forward('all',selected),t('عرض كل الأنواع','Show all event types')),mxLink('#/schedule/classes',t('العودة إلى أسبوع اليوم','Return to this week')))));
}
const mxHistoryTerms={ 'CS 101':'fall25','ENG 101':'fall25','MATH 101':'fall25','PHYS 101':'spring26','IS 110':'spring26' };
const mxGradeTerms={fall25:['خريف 2025','Fall 2025'],spring26:['ربيع 2026','Spring 2026'],current:['خريف 2026 (الحالي)','Fall 2026 (current)']};
const mxGradePublication=['2026-12-06','2026-12-10','2026-12-18'];
function MxAssessment({course}){
  const {t,lang}=ne(),n=T();
  return mx('ul',{className:'masar-assessment-grid'},course.grade.parts.map((part,i)=>{
    const posted=part.status!=='notPosted';
    const review=i===1&&course.id==='cs201'?t('عينة: قيد المراجعة','Sample: under review'):t('عينة: لا توجد مراجعة مفتوحة','Sample: no open review');
    return mx('li',{key:part.en,className:'rounded-xl2 border border-line-main p-3'},mxLabel(t(part.ar,part.en)),mx('p',{className:'font-bold text-primary'},masarPartText(part,t,n)),mxNote(mx('span',null,t('الوزن: ','Weight: '),mxIso(n(part.max)+t('٪','%')))),mxNote(posted?mx('span',null,t('نُشرت في: ','Published: '),mxDate(mxDayPart(mxGradePublication[i],'12:00:00'),lang)):t('لا يوجد تاريخ نشر بعد.','No publication date yet.')),mxNote(posted?review:t('المراجعة غير متاحة قبل النشر.','Review is unavailable until publication.')));
  }));
}
function MxGradeGoal({course}){
 const {t}=ne(),n=T();const [goal,setGoal]=b.useState('85');
 const max=course.grade.parts.reduce((s,p)=>s+p.max,0);const remaining=max-course.grade.max, current=course.grade.total;
 const cleaned=String(goal).trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٫,]/g,'.');
 const target=+cleaned, valid=/^\d+(?:\.\d)?$/.test(cleaned)&&target>=0&&target<=100;
 const needed=Math.max(0,Math.round((target*max/100-current)*10)/10);const format=v=>n(v,Number.isInteger(v)?0:1);
 return mx('div',{className:'space-y-2 rounded-xl2 bg-primary-mist p-3'},mxLabel(t('حاسبة درجة مستهدفة','Target grade calculator')),
  mx('label',{className:'masar-field'},t('الهدف النهائي من 100','Final target out of 100'),mx('input',{type:'text',dir:'ltr',inputMode:'decimal',maxLength:6,value:goal,onChange:e=>setGoal(e.target.value),className:'masar-input', 'aria-invalid':!valid})),
  mx('p',{role:'status',className:'font-semibold text-ink-main'},!valid?t('أدخل هدفًا من 0 إلى 100 (منزلة عشرية واحدة كحد أقصى).','Enter a target from 0 to 100 (at most one decimal place).'):needed>remaining?t(`الهدف غير ممكن: تحتاج ${format(needed)} من ${format(remaining)} نقطة متبقية.`,`Target not reachable: ${format(needed)} points needed with ${format(remaining)} available.`):mx('span',null,t('النقاط المطلوبة من غير المنشور: ','Points needed from unposted assessments: '),masarPair(format,needed,remaining))),
  mxNote(t('نجمع نقاط الأعمال والمنتصف والنهائي من 100. نفترض ثبات الدرجات المنشورة ونحسب الغياب صفرًا. لا إضافات ولا تقريب للدرجة النهائية. هذه محاكاة لا تغيّر الدرجة.','Coursework, midterm and final are worth 100 points together. Posted scores stay fixed and absence counts as zero. No extra credit or final grade rounding. This does not change the grade.')));
}
function MxGrades({data,student}){
 const {t,p,lang}=ne(),n=T();const [term,setTerm]=b.useState('current');
 const [selected,setSelected]=b.useState(null);const current=term==='current';const historic=data.history.filter(c=>term==='all-history'||mxHistoryTerms[c.code]===term);const rows=current?data.courses:historic;
 const chosen=current?rows.find(c=>c.id===selected)??rows[0]:null;
 const earned=data.courses.reduce((sum,c)=>sum+c.grade.total,0), assessed=data.courses.reduce((sum,c)=>sum+c.grade.max,0);
 return mx('div',{className:'space-y-4'},mxCard(t('الدرجات بحسب الفصل','Grades by semester'),mx('label',{className:'masar-field'},t('الفصل','Semester'),mx('select',{'aria-label':t('الفصل','Semester'),value:term,onChange:e=>setTerm(e.target.value),className:'masar-input'},...Object.entries(mxGradeTerms).map(([id,pair])=>mx('option',{key:id,value:id},t(...pair))),mx('option',{value:'empty'},t('صيف 2026 (بلا درجات)','Summer 2026 (no grades)')))),mxNote(t('السجل والدرجات والتواريخ بيانات تجريبية وليست سجلًا رسميًا.','These scores and dates are sample records, not an official transcript.')),mxRow(mxLink('#/grades/plan',t('الساعات المنجزة والخطة الدراسية','Credits earned and study plan')))),
 current&&mx('section',{className:'masar-assessment-grid'},
  mx(mf,{icon:yd,label:t('المعدل التراكمي','Cumulative GPA'),value:mxIso(n(student.gpa,2)),hint:t('قيمة تجريبية ثابتة','Fixed demo value')}),
  mx(mf,{icon:Yu,label:mx('a',{href:'#/grades/plan',className:'masar-item-link underline'},t('الساعات المنجزة','Credits earned')),value:mxIso(n(student.creditsDone)),hint:t('راجع الخطة الدراسية','See study plan')}),
  mx(mf,{icon:Vd,label:t('النسبة من النقاط المقيّمة','Share of assessed points'),value:assessed?mxIso(n(Math.round(earned/assessed*100))+t('٪','%')):'–',hint:assessed?masarPair(n,earned,assessed):t('لا درجات منشورة','No published scores')}),
  mx(mf,{icon:X,label:t('ساعات الفصل','Semester credits'),value:mxIso(n(data.courses.reduce((sum,c)=>sum+c.credits,0))),hint:t('مقررات مسجّلة في العرض','Demo enrollment')})),
 rows.length?mx('section',{className:'card overflow-hidden'},mx('div',{className:'p-4 pb-0 sm:p-5'},mx(hf,{title:t('ملخص الدرجات','Grade summary')})),mx(MasarGradeList,{courses:rows,history:!current}),!current&&mx('div',{className:'p-4'},mxNote(t('السجل التاريخي يضم الدرجة النهائية فقط. لا تفاصيل للتقييمات القديمة في بيانات العرض.','The sample history includes final scores only. Older assessment breakdowns are not part of this demo.')),mxNote(mx('span',null,t('تاريخ النشر التجريبي: ','Sample publication date: '),mxDate(mxDayPart(term==='fall25'?'2025-12-28':'2026-05-30','12:00:00'),lang),' · ',t('لا مراجعة مفتوحة.','No open review.')))))
 :mxEmpty(t('لا توجد درجات لهذا الفصل','No grades for this semester'),t('اختر فصلًا آخر أو راجع مقرراتك.','Choose another semester or view your courses.'),mxRow(mxAction(()=>setTerm('current'),t('الفصل الحالي','Current semester')),mxLink('#/courses',t('مقرراتي','My courses')))),
 current&&chosen&&mxCard(t('تفاصيل كل تقييم','Assessment details'),mx('label',{className:'masar-field'},t('المقرر','Course'),mx('select',{'aria-label':t('المقرر','Course'),value:chosen.id,onChange:e=>setSelected(e.target.value),className:'masar-input'},rows.map(c=>mx('option',{key:c.id,value:c.id,dir:'auto'},`${p(c.title)} (${c.code})`)))),mx(MxAssessment,{course:chosen}),mx(MxGradeGoal,{key:chosen.id,course:chosen})) );
}
const mxPlanSplits={s1:[108,66],s2:[112,84],s3:[108,36]};
function MxPlan({student}){
 const {t,p}=ne(),n=T(),[required,completed]=mxPlanSplits[student.id];
 const lines=[[t('متطلبات إلزامية','Required credits'),required,completed],[t('متطلبات اختيارية','Elective credits'),student.creditsTotal-required,student.creditsDone-completed],[t('الإجمالي','Total'),student.creditsTotal,student.creditsDone]];
 return mx('div',{className:'space-y-4'},mxCard(t('الخطة الدراسية التجريبية','Sample study plan'),mx('p',null,p(student.major)),mxNote(t('توزيع افتراضي للساعات للشرح فقط. لا تعتمد عليه للتسجيل أو التخرج.','Illustrative credit split only. Do not use it for enrollment or graduation decisions.'))),mx('div',{className:'masar-assessment-grid'},lines.map(([title,total,done])=>mx('section',{key:title,className:'card p-4 space-y-2'},mx(hf,{title}),mx('p',null,t('المنجز: ','Earned: '),masarPair(n,done,total)),mx('p',null,t('المتبقي: ','Remaining: '),mxIso(n(total-done))),mx(pf,{value:100*done/total})))),mxLink('#/grades',t('رجوع إلى الدرجات','Back to grades')));
}
function MxUnavailable({type='course',signedOut=false}){
 const {t}=ne();const copy={
  course:[t('المقرر غير متاح لهذا الحساب','Course unavailable to this account'),t('قد لا يكون المقرر ضمن تسجيلك التجريبي أو قد يكون الرابط قديمًا.','The course may not be part of this demo enrollment, or the link may be out of date.'),'#/courses',t('مقرراتي','My courses')],
  lesson:[t('الدرس غير موجود','Lesson not found'),t('تأكد من رابط الدرس أو اختر درسًا من قائمة المقرر.','Check the lesson link or choose a lesson from the course list.'),'#/courses',t('عرض المقررات','View courses')],
  announcement:[t('الإعلان غير متاح','Announcement unavailable'),t('قد يكون الإعلان لمقرر غير مسجّل في هذا الحساب.','This notice may belong to a course this account is not enrolled in.'),'#/announcements',t('قائمة الإعلانات','Announcements')],
  session:[t('الجلسة غير متاحة في هذا العرض','Session unavailable in this view'),t('تحقّق من الحساب التجريبي أو اعرض مواعيد الأسبوع.','Check the demo account or view the weekly schedule.'),'#/schedule',''+t('المواعيد','Timetable')],
  permission:[t('اختر حسابًا لفتح هذه الصفحة','Choose an account to open this page'),t('الرابط يحتاج حساب عرض مسجّل في المقرر. اختر أحد الحسابات أدناه.','This link requires a demo account enrolled in the course. Pick an account below.'),'#masar-demo-accounts',t('اذهب إلى الحسابات','Go to demo accounts')]
 }[signedOut?'permission':type];
 return mxEmpty(copy[0],copy[1],signedOut?null:mxRow(mxLink(copy[2],copy[3]),type==='course'?mxLink('#/profile',t('الملف وتبديل الحساب','Profile and switch account')):null));
}
function MxDemoData({onReset,volatile}){
 const {t}=ne();const [opener,setOpener]=b.useState(null);
 return mxCard(t('بيانات نسخة العرض','Demo data on this device'),mxNote(t('يُحفظ الحساب المختار واللغة وتقدّم الدروس وآخر درس وموضع الفيديو وتفضيلات العرض محلياً. ملاحظات المختبر في التبويب فقط. يعود بحث المقررات في التبويب نفسه فقط.','Your demo account, language, lesson progress, last lesson and video position are kept in this browser. Course search is kept in this tab only.')),mxNote(t('لا تُحفظ الملفات المختارة أو ملاحظات الواجبات أو إجابات التدريبات، ولا يُرسل شيء إلى الجامعة. الدرجات والمواعيد بيانات عرض ثابتة.','Selected files, assignment notes and practice answers are not saved or sent to the university. Grades and dates are fixed demo data.')),volatile&&mx('p',{role:'status',className:'fs-small rounded-xl2 bg-warn-soft p-2'},t('التخزين غير متاح. قد تفقد تقدّمك عند إغلاق الصفحة.','Storage is unavailable. Progress may be lost when you close this page.')),mxRow(mxAction(e=>setOpener(e.currentTarget),t('إعادة ضبط الديمو','Reset demo'),{'aria-haspopup':'dialog'})),opener&&mx(MasarDialog,{title:t('إعادة ضبط نسخة العرض؟','Reset the demo?'),opener,onDismiss:()=>setOpener(null)},mxNote(t('سيُمسح حفظ مسار لكل حساب على هذا المتصفح، وتعود اللغة العربية وبيانات العرض الأولية. لن تُمسح بيانات المواقع الأخرى.','This clears saved Masar data for every demo account in this browser and restores Arabic and the original samples. Other sites’ data is not affected.')),mxRow(mxAction(()=>setOpener(null),t('إلغاء','Cancel')),mxAction(onReset,t('تأكيد إعادة الضبط','Confirm reset'),{className:'btn-primary'}))));
}
function MxBootStatus({error=false}){const {t}=ne();return mx('div',{className:'masar-boot card p-5',role:error?'alert':'status'},mxLabel(error?t('تعذّر فتح مسار','Masar could not open'):t('جارٍ تحميل مسار…','Loading Masar…')),error&&mxNote(t('بيانات العرض لم تُحذف. حاول إعادة التحميل.','Your demo data was not cleared. Try reloading.')),error&&mxRow(mxAction(()=>location.reload(),t('إعادة المحاولة','Try again'))));}
class MxCatch extends b.Component{constructor(props){super(props);this.state={error:false};}static getDerivedStateFromError(){return {error:true};}render(){return this.state.error?mx(MxBootStatus,{error:true}):this.props.children;}}

var Df = `masar.student`;
function Of() {
  const {setLang,t}=ne();
  const [account,setStudent]=b.useState(()=>{
    if(m5OnHost())return Xd[0].id;
    if(new URLSearchParams(location.search).get('demo')==='1')return Xd[0].id;
    try{return localStorage.getItem(Df);}catch{return null;}
  });
  const [volatile,setVolatile]=b.useState(false);
  const [resetDone,setResetDone]=b.useState(false);
  const [route,setRoute]=b.useState(masarRoute);
  const {view,courseId,tab,lessonId}=route;
  const student=Xd.find(item=>item.id===account)??null;
  const prevRoute=b.useRef(null);
  const [allProgress,saveProgress]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,masarReadProgress(s.id)])));
  const [allResume,saveResume]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,mxReadSession(mxResumeKey(s.id))])));
  const [allSearch,saveSearch]=b.useState(()=>Object.fromEntries(Xd.map(s=>[s.id,mxReadSession(mxSearchKey(s.id),'sessionStorage')])));
  const [now,setNow]=b.useState(()=>new Date());
  const [m5Prefs,setM5Prefs]=b.useState({}),[m5Notes,setM5Notes]=b.useState({});
  const m5PrefRef=b.useRef({});m5PrefRef.current=m5Prefs;
  const storedPrefs=m5Prefs[account]??(student?m5Read(m5SettingsKey(account),{}):{});
  const prefs={...m5Defaults,...storedPrefs,favorites:Array.isArray(storedPrefs?.favorites)?storedPrefs.favorites:[]};
  const notes=m5Notes[account]??(student?m5Read(m5SessionNotes(account),{},'sessionStorage'):{});
  const updatePrefs=patch=>{const next={...prefs,...m5PrefRef.current[account],...patch};const all={...m5PrefRef.current,[account]:next};m5PrefRef.current=all;setM5Prefs(all);return m5Write(m5SettingsKey(account),next);};
  const updateNotes=next=>{setM5Notes(all=>({...all,[account]:next}));return m5Write(m5SessionNotes(account),next,'sessionStorage');};
  b.useEffect(()=>{const root=document.documentElement;root.dataset.masarTheme=student&&prefs.theme==='dark'?'dark':'light';root.dataset.masarText=student&&[112,125].includes(prefs.text)?String(prefs.text):'100';},[student,prefs.theme,prefs.text]);
  const progress=allProgress[account]??{};
  const resume=allResume[account]??{};
  const data=b.useMemo(()=>student?masarGetData(account,progress):null,[account,student,progress]);
  function navigate(page){if(location.hash!==`#/${page}`) location.hash=`#/${page}`;}
  function logout(){
    try{localStorage.removeItem(Df);}catch{setVolatile(true);}
    if(m5OnHost()){fetch('/api/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store'}).catch(()=>{}).finally(()=>{location.href='/login';});return;}
    const url=new URL(location.href);url.searchParams.delete('demo');url.searchParams.delete('view');url.hash='#/dashboard';
    history.replaceState(null,'',url);setRoute(masarRoute());setStudent(null);
  }
  function reset(){
    let blocked=false;
    try{localStorage.removeItem(ee);for(const s of Xd){localStorage.removeItem(masarProgressKey(s.id));localStorage.removeItem(mxResumeKey(s.id));}}catch{blocked=true;}
    try{for(const s of Xd)sessionStorage.removeItem(mxSearchKey(s.id));}catch{blocked=true;}
    try{localStorage.removeItem(m5LocalKey);for(const s of Xd){localStorage.removeItem(m5SettingsKey(s.id));sessionStorage.removeItem(m5SessionNotes(s.id));}}catch{blocked=true;}
    setM5Prefs({});setM5Notes({});
    setLang('ar');saveProgress({});saveResume({});saveSearch({});setResetDone(!blocked);if(blocked)setVolatile(true);logout();
  }
  b.useEffect(()=>{
    const sync=()=>setRoute(masarRoute());
    window.addEventListener('hashchange',sync);
    if(!location.hash||location.hash==='#/')history.replaceState(null,'',`#/${masarRoute().view}`);
    sync();return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  b.useEffect(()=>{
    if(!student){prevRoute.current=null;return;}
    const key=`${view}:${courseId||''}:${view==='announcements'?route.announcementId||tab||'':['grades','lab'].includes(view)?tab||'':''}`;
    if(prevRoute.current===key)return;
    if(prevRoute.current!==null&&!lessonId)document.getElementById('masar-main')?.focus({preventScroll:true});
    prevRoute.current=key;
    if(!route.session)window.scrollTo({top:0,behavior:'instant'});
  },[view,courseId,tab,student,lessonId,route.announcementId,route.session]);
  b.useEffect(()=>{
    try{localStorage.getItem(Df);}catch{setVolatile(true);}
    const tick=()=>setNow(new Date());const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
  },[]);
  const complete=(cid,lid)=>{
    const course=data?.courses.find(item=>item.id===cid);
    if(!course||!course.lessons.some(l=>l.id===lid)||course.done.includes(lid))return;
    const next={...progress,[cid]:[...course.done,lid]};
    try{localStorage.setItem(masarProgressKey(account),JSON.stringify(next));}catch{setVolatile(true);}
    saveProgress(all=>({...all,[account]:next}));
  };
  const resumeRef=b.useRef(allResume);
  resumeRef.current=allResume;
  const onResume=(cid,lid,seconds)=>{
    const current=resumeRef.current[account]||{}, key=`${cid}/${lid}`;
    const next={courseId:cid,lessonId:lid,seconds,positions:{...current.positions,[key]:seconds}};
    if(current.courseId===cid&&current.lessonId===lid&&current.seconds===seconds)return;
    const nextAll={...resumeRef.current,[account]:next};
    resumeRef.current=nextAll;
    try{localStorage.setItem(mxResumeKey(account),JSON.stringify(next));}catch{setVolatile(true);}
    saveResume(nextAll);
  };
  const onSearch=next=>{
    try{sessionStorage.setItem(mxSearchKey(account),JSON.stringify(next));}catch{}
    saveSearch(all=>({...all,[account]:next}));
  };
  if(!student)return mx(ff,{gated:view!=='dashboard',resetDone,onSelect:record=>{
    try{localStorage.setItem(Df,record.id);}catch{setVolatile(true);}
    setResetDone(false);setStudent(record.id);
  }});
  const upcoming=masarUpcoming(data.exams,now).length;
  const nextStudy=mxNearestLesson(data,resume);
  return mx(df,{student,view,examCount:upcoming,now,onNavigate:navigate,onLogout:logout},
      view==='dashboard'&&mx(_f,{student,data,now,nextStudy,onGoExams:()=>navigate('exams'),onGoCourses:()=>navigate('courses'),onResumeStudy:()=>navigate(nextStudy?`courses/${nextStudy.course.id}/lesson/${nextStudy.lesson.id}`:'courses'),onGoSchedule:()=>navigate('schedule/classes')}),
      view==='courses'&&mx(vf,{data,search:allSearch[account]||{},onSearch}),
      view==='course'&&mx(bf,{key:`${courseId}/${tab}`,courseId,tab,data,now,onComplete:complete,lessonId,resume,onResume}),
      view==='exams'&&mx(xf,{data,now}),
      view==='grades'&&(tab==='plan'?mx(MxPlan,{student}):mx(MxGrades,{student,data})),
      view==='schedule'&&mx(MxCalendar,{data,now,route}),
      view==='announcements'&&mx(MxAnnouncements,{key:tab||route.announcementId||'current',data,mode:tab,id:route.announcementId}),
      view==='profile'&&mx('div',{className:'space-y-4'},mx(Ef,{student,onLogout:logout,onReset:reset,volatile}),mxRow(mxLink('#/lab/personal',t('تفضيلاتي','My preferences')))),
      view==='lab'&&mx(M5Lab,{key:account,route,student,data,settings:prefs,update:updatePrefs,notes,updateNotes}),
      view==='notFound'&&mx(MasarNotFound,{}));
}
function kf() {
  return mx(te,null,mx(MxCatch,null,mx(Of,{})));
}
(0, x.createRoot)(document.getElementById(`root`)).render(
  (0, C.jsx)(b.StrictMode, { children: (0, C.jsx)(kf, {}) }),
);
