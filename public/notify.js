// Masar Campus: notification bell with short polling (v19, replaces SSE
// which cannot outlive a Vercel Function) and in-app toasts. /app + /admin.
(function () {
  const CATEGORY_ICON = {
    announcements: '📣', assignments: '📝', quizzes: '🧪', grades: '📊',
    files: '🎬', messages: '💬', attendance: '✅', system: '🔔',
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g,
    (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  function relativeTime(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `قبل ${minutes} دقيقة`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `قبل ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `قبل ${days} يوم`;
    return new Intl.DateTimeFormat('ar-EG', {dateStyle: 'medium'}).format(new Date(iso));
  }
  window.MasarNotify = {
    relativeTime,
    categoryIcon: (category) => CATEGORY_ICON[category] || '🔔',
    init({appBase = ''} = {}) {
      const actions = document.querySelector('.top-actions');
      if (!actions || document.getElementById('notify-bell')) return;
      const wrap = document.createElement('div');
      wrap.className = 'notify-wrap';
      wrap.innerHTML = `
        <button type="button" class="icon-btn notify-bell" id="notify-bell"
          aria-label="الإشعارات" aria-haspopup="true" aria-expanded="false">
          🔔<span class="notify-badge" id="notify-badge" hidden></span>
        </button>
        <div class="notify-panel" id="notify-panel" role="menu" hidden>
          <div class="notify-panel-head">
            <strong>الإشعارات</strong>
            <button type="button" class="btn btn-ghost btn-small" id="notify-read-all">تعليم الكل كمقروء</button>
          </div>
          <div class="notify-list" id="notify-list"><div class="empty">جارٍ التحميل…</div></div>
          <a class="notify-all" href="${appBase}#/notifications">عرض كل الإشعارات</a>
        </div>`;
      actions.prepend(wrap);
      const toasts = document.createElement('div');
      toasts.className = 'live-toasts';
      toasts.setAttribute('aria-live', 'polite');
      document.body.append(toasts);

      const bell = wrap.querySelector('#notify-bell');
      const badge = wrap.querySelector('#notify-badge');
      const panel = wrap.querySelector('#notify-panel');
      const list = wrap.querySelector('#notify-list');
      let unread = {notifications: 0, messages: 0};

      function paintBadges() {
        badge.hidden = !unread.notifications;
        badge.textContent = unread.notifications > 99 ? '99+' : String(unread.notifications);
        bell.setAttribute('aria-label',
          unread.notifications ? `الإشعارات، ${unread.notifications} غير مقروء` : 'الإشعارات');
        const navMessages = document.getElementById('nav-messages-badge');
        if (navMessages) {
          navMessages.hidden = !unread.messages;
          navMessages.textContent = unread.messages > 99 ? '99+' : String(unread.messages);
        }
        const navNotifications = document.getElementById('nav-notifications-badge');
        if (navNotifications) {
          navNotifications.hidden = !unread.notifications;
          navNotifications.textContent =
            unread.notifications > 99 ? '99+' : String(unread.notifications);
        }
      }
      async function api(method, path, body) {
        const res = await fetch(path, {
          method, cache: 'no-store',
          headers: body === undefined ? {} : {'Content-Type': 'application/json'},
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || 'تعذّر تنفيذ الطلب.');
        return data;
      }
      function itemHtml(n) {
        return `<button type="button" class="notify-item ${n.read ? '' : 'notify-unread'}"
            data-notify-id="${n.id}" data-link="${esc(n.link || '')}">
          <span class="notify-icon" aria-hidden="true">${CATEGORY_ICON[n.category] || '🔔'}</span>
          <span class="notify-main">
            <strong>${esc(n.title)}${n.count > 1 ? ` <span class="badge badge-student">×${n.count}</span>` : ''}</strong>
            <span class="notify-body">${esc(n.body)}</span>
            <span class="logo-sub">${relativeTime(n.updatedAt || n.createdAt)}${n.read ? '' : ' · غير مقروء'}</span>
          </span>
          ${n.read ? '' : '<span class="notify-dot" aria-hidden="true"></span>'}
        </button>`;
      }
      async function loadPanel() {
        try {
          const data = await api('GET', '/api/lms/notifications?limit=10');
          unread = data.unread;
          paintBadges();
          list.innerHTML = data.notifications.length
            ? data.notifications.map(itemHtml).join('')
            : '<div class="empty">لا إشعارات بعد. ستظهر هنا إعلانات مقرراتك ومواعيد الواجبات والاختبارات ورسائلك.</div>';
        } catch (err) {
          list.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
        }
      }
      async function refreshCounts() {
        try {
          const data = await api('GET', '/api/lms/notifications?limit=1');
          unread = data.unread;
          paintBadges();
        } catch { /* next poll retries */ }
      }
      function navigate(link) {
        if (!link) return;
        if (appBase) { location.href = `${appBase}${link}`; return; }
        if (location.hash === link) window.dispatchEvent(new HashChangeEvent('hashchange'));
        else location.hash = link;
      }
      bell.addEventListener('click', async () => {
        const open = panel.hidden;
        panel.hidden = !open;
        bell.setAttribute('aria-expanded', String(open));
        if (open) await loadPanel();
      });
      document.addEventListener('click', (event) => {
        if (!wrap.contains(event.target)) {
          panel.hidden = true;
          bell.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          panel.hidden = true;
          bell.setAttribute('aria-expanded', 'false');
        }
      });
      list.addEventListener('click', async (event) => {
        const item = event.target.closest('[data-notify-id]');
        if (!item) return;
        panel.hidden = true;
        try {
          const data = await api('POST', `/api/lms/notifications/${item.dataset.notifyId}/read`, {});
          unread = data.unread;
          paintBadges();
        } catch { /* navigation still proceeds */ }
        navigate(item.dataset.link);
      });
      wrap.querySelector('#notify-read-all').addEventListener('click', async () => {
        try {
          const data = await api('POST', '/api/lms/notifications/read-all', {});
          unread = data.unread;
          paintBadges();
          await loadPanel();
        } catch { /* ignore */ }
      });
      function toast(title, body, link) {
        const box = document.createElement('div');
        box.className = 'live-toast';
        box.innerHTML = `<button type="button" class="live-toast-main">
            <strong>${esc(title)}</strong><span>${esc(body || '')}</span>
          </button>
          <button type="button" class="live-toast-close" aria-label="إغلاق التنبيه">✕</button>`;
        box.querySelector('.live-toast-main').addEventListener('click', () => {
          box.remove();
          navigate(link);
        });
        box.querySelector('.live-toast-close').addEventListener('click', () => box.remove());
        toasts.append(box);
        setTimeout(() => box.remove(), 8000);
      }
      function handleEvent(payload) {
        if (payload.unread) { unread = payload.unread; paintBadges(); }
        window.dispatchEvent(new CustomEvent('masar-live', {detail: payload}));
        if (payload.kind === 'notification' && payload.notification) {
          const n = payload.notification;
          toast(n.title, n.body, n.link);
          if (!panel.hidden) loadPanel();
        }
        if (payload.kind === 'message' && payload.message) {
          const inThread = location.hash === `#/messages/${payload.conversationId}`;
          if (!inThread) {
            toast(`رسالة جديدة من ${payload.message.senderName}`,
              payload.message.body.slice(0, 140),
              `#/messages/${payload.conversationId}`);
          }
        }
      }
      // v19 polling: check the lightweight events endpoint every 20s
      // (and when the tab becomes visible again). A newly arrived latest
      // notification becomes a toast, like the old SSE push did.
      let lastLatestId = null;
      let firstPoll = true;
      async function pollEvents() {
        try {
          const data = await api('GET', '/api/lms/events');
          if (data.unread) { unread = data.unread; paintBadges(); }
          const latest = data.latest;
          if (latest && !firstPoll && latest.id !== lastLatestId && !latest.read) {
            handleEvent({kind: 'notification', notification: latest, unread: data.unread});
          } else if (latest && latest.id !== lastLatestId) {
            window.dispatchEvent(new CustomEvent('masar-live', {detail: {kind: 'poll', unread: data.unread}}));
          }
          if (latest) lastLatestId = latest.id;
          firstPoll = false;
        } catch { /* next poll retries */ }
      }
      setInterval(pollEvents, 20000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) pollEvents();
      });
      refreshCounts();
      return {refreshCounts, toast};
    },
  };
})();
