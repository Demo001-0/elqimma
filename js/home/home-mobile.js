// الصفحة الرئيسية على الهاتف: زرار عائم
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // الزرار العائم: يظهر بعد الهيرو ويختفي لما زرار «أنشئ حسابًا» الأخير يبان
  const dock = document.querySelector('.dock');
  const hero = document.querySelector('.hero .cta'), last = document.querySelector('.final');
  const orbit = document.querySelector('.orbit');
  const onScroll = () => {
    const past = hero.getBoundingClientRect().bottom < 0;
    const atEnd = last.getBoundingClientRect().top < innerHeight;
    dock.classList.toggle('show', past && !atEnd);
    if (!calm && scrollY < innerHeight) orbit.style.setProperty('--sy', `${scrollY}px`);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
