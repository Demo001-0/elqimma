// تصعيب تصوير الشاشة: إخفاء الصفحات وقت محاولة التصوير
(() => {
  const css = document.createElement('style');
  css.textContent = `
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

})();
