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
