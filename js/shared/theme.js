// كل حساب ليه تقدّمه: لما الحساب يتغيّر على نفس الجهاز، نركن بيانات القديم ونرجّع بيانات الجديد
(() => {
  try {
    const token = Object.keys(localStorage).find(k => /^sb-.+-auth-token$/.test(k));
    const now = (token && JSON.parse(localStorage.getItem(token))?.user?.id) || 'guest';
    const before = localStorage.getItem('owner') || 'old';   // old: بيانات قديمة مش معروف صاحبها
    if (before === now) return;
    const mine = Object.keys(localStorage).filter(k => /^(page-\d+|last|streak|planner)$/.test(k));
    if (mine.length) localStorage.setItem(`keep-${before}`, JSON.stringify(Object.fromEntries(mine.map(k => [k, localStorage.getItem(k)]))));
    mine.forEach(k => localStorage.removeItem(k));
    Object.entries(JSON.parse(localStorage.getItem(`keep-${now}`)) || {}).forEach(([k, v]) => localStorage.setItem(k, v));
    localStorage.setItem('owner', now);
  } catch {}
})();
(() => {
  const root = document.documentElement;
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  root.dataset.theme = saved || 'dark';

  addEventListener('DOMContentLoaded', () => {
    const btn = document.createElement('button');
    btn.id = 'theme'; btn.type = 'button';
    btn.innerHTML = `<svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>
      <svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z"/></svg>`;
    const label = () => btn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن');
    btn.onclick = () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch {}
      label();
    };
    label();
    const logout = document.getElementById('logout');
    logout ? logout.before(btn) : document.body.append(btn);
  });
})();
