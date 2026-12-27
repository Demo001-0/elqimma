// تصعيب تصوير الشاشة: علامة مائية باسم الطالب + إخفاء الصفحات وقت محاولة التصوير
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .pg:not(:empty)::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background-image:var(--wm)}
    body.shield .pg canvas{visibility:hidden}
    body.shield::after{content:'الصفحة مخفية. دوس هنا علشان ترجع.';position:fixed;top:50%;left:50%;translate:-50% -50%;z-index:99;padding:14px 20px;border-radius:12px;background:#000d;color:#fff;font-weight:700;text-align:center}`;
  document.head.append(css);

  const hide = () => document.body.classList.add('shield');
  const show = () => document.body.classList.remove('shield');

  addEventListener('blur', hide);                 // أداة القص أو برنامج تاني خد التركيز
  addEventListener('focus', show);
  addEventListener('pointerdown', show);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  addEventListener('keydown', e => { if (e.key === 'Meta' || e.key === 'PrintScreen') hide(); });
  addEventListener('keyup', e => {
    if (e.key !== 'PrintScreen') return;
    hide();
    navigator.clipboard?.writeText('').catch(() => {});   // نحاول نمسح الصورة من الحافظة
  });

  // العلامة المائية
  const safe = t => String(t).replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);
  const mark = text => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="190"><text x="130" y="95" text-anchor="middle" transform="rotate(-28 130 95)" font-family="sans-serif" font-size="15" font-weight="700" fill="#808080" fill-opacity=".28">${safe(text)}</text></svg>`;
    document.documentElement.style.setProperty('--wm', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  };
  mark('القمّة');
  (async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const { data: me } = await db.from('students').select('full_name,phone').eq('id', session.user.id).maybeSingle();
    mark([me?.full_name, me?.phone].filter(Boolean).join(' - ') || session.user.email);
  })();
})();
