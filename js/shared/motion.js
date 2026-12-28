// الحركة في كل الصفحات. بتقف لوحدها لو الجهاز مفعّل «تقليل الحركة»
(() => {
  // أيام المذاكرة المتتالية: بتتحسب من تقليب الصفحات في القارئ
  const day = back => new Date(Date.now() - back * 864e5).toLocaleDateString('en-CA');
  addEventListener('reader:page', () => {
    try {
      const s = JSON.parse(localStorage.getItem('streak')) || {};
      if (s.d !== day(0)) localStorage.setItem('streak', JSON.stringify({ d: day(0), n: s.d === day(1) ? s.n + 1 : 1 }));
    } catch {}
  });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !window.IntersectionObserver) return;

  const rise = (n, delay = 0) => n.animate([{ opacity: 0, translate: '0 28px', scale: .96 }, { opacity: 1, translate: '0 0', scale: 1 }],
    { duration: 650, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  const io = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, i) => {
    io.unobserve(e.target);
    e.target.classList.remove('mv-wait');
    rise(e.target, Math.min(i, 8) * 80);
  }), { rootMargin: '0px 0px -40px' });
  const targets = 'section h2, .shead, .plan>li, .faq details, .tour, .rv-list figure, .smart, .stat, .login-card';
  const seen = new WeakSet();
  const scan = () => document.querySelectorAll(targets).forEach(n => {
    if (seen.has(n)) return;
    seen.add(n); n.classList.add('mv-wait'); io.observe(n);
  });
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });

  if (!document.body.classList.contains('reading')) {
    const bar = Object.assign(document.createElement('div'), { className: 'mv-bar' });
    document.body.append(bar);
    addEventListener('scroll', () => bar.style.scale = `${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)} 1`, { passive: true });
  }
  addEventListener('pointerdown', e => {
    if (!e.target.closest('button, .gold') || document.body.classList.contains('reading')) return;
    const r = Object.assign(document.createElement('span'), { className: 'mv-ripple' });
    r.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
    document.body.append(r);
    setTimeout(() => r.remove(), 650);
  });
  // ميل ثلاثي الأبعاد للكتب مع الماوس (ديسكتوب بس)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let last;
    addEventListener('pointermove', e => {
      const card = e.target.closest?.('.lb-card, .smart');
      if (last && last !== card) last.style.transform = '';
      if (!(last = card)) return;
      const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      card.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) translateY(-4px)`;
    });
  }
})();
