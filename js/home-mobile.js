// الصفحة الرئيسية على الموبايل: رف كتب بيتقلّب، زرار عائم، وتوقيتات فصول الإعلان
(() => {
  const all = s => [...document.querySelectorAll(s)];
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const phone = matchMedia('(max-width:600px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // توقيت كل فصل جنب اسمه
  all('.chapters button').forEach(b => {
    const t = Math.floor(+b.dataset.t);
    b.append(make('small', { textContent: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, className: 'm-only' }));
  });

  // رف الكتب
  const slider = document.querySelector('.slider'), track = slider.querySelector('.track');
  const nav = make('div', { className: 'deck-nav' });
  const dots = make('div', { className: 'deck-dots' });
  dots.setAttribute('aria-hidden', 'true');
  const toggle = make('button', { type: 'button', textContent: 'اعرض كل الكتب مرة واحدة' });
  toggle.setAttribute('aria-pressed', false);
  nav.append(dots, toggle);
  slider.after(nav);

  const cards = () => all('.track .card').filter(c => !c.hidden);
  let centered = null, inView = false;

  function paintDeck() {
    if (!phone.matches || slider.classList.contains('all')) return;
    const box = track.getBoundingClientRect(), mid = box.left + box.width / 2;
    const list = cards();
    let best = null, bestD = Infinity;
    list.forEach(c => {
      const d = (c.offsetLeft - track.offsetLeft) - track.scrollLeft + c.offsetWidth / 2 - box.width / 2;
      // offsetLeft بيتحسب من أقرب عنصر أب متموضع، فبنستخدم المستطيل الفعلي
      const r = c.getBoundingClientRect(), n = Math.max(-1, Math.min(1, (r.left + r.width / 2 - mid) / c.offsetWidth));
      c.style.setProperty('--d', n.toFixed(3));
      c.style.setProperty('--ad', Math.abs(n).toFixed(3));
      c.style.setProperty('--z', Math.abs(n) < .5 ? 2 : 1);
      const dist = Math.abs(r.left + r.width / 2 - mid);
      if (dist < bestD) { bestD = dist; best = c; }
    });
    centered = best;
    if (dots.children.length !== list.length) dots.replaceChildren(...list.map(() => make('i', {})));
    [...dots.children].forEach((d, i) => d.classList.toggle('on', list[i] === best));
    if (inView && best) root.style.setProperty('--c', best.dataset.c);
  }

  let waiting = false;
  const soon = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; paintDeck(); });
  };
  track.addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  all('.filters button').forEach(b => b.addEventListener('click', soon));

  // اللمس على كارت جنبي يجيبه للنص الأول بدل ما يفتحه
  track.addEventListener('click', e => {
    const card = e.target.closest('.card');
    if (!card || !phone.matches || slider.classList.contains('all') || card === centered) return;
    e.preventDefault();
    card.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  });

  toggle.onclick = () => {
    const on = slider.classList.toggle('all');
    toggle.setAttribute('aria-pressed', on);
    toggle.textContent = on ? 'ارجع للرف' : 'اعرض كل الكتب مرة واحدة';
    cards().forEach(c => c.removeAttribute('style'));
    track.scrollLeft = 0;
    if (!on) soon();
    document.getElementById('subjects').scrollIntoView({ block: 'start' });
  };

  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (!phone.matches) return;
    if (inView) paintDeck(); else root.style.removeProperty('--c');
  }, { rootMargin: '-35% 0px -35% 0px' }).observe(document.getElementById('subjects'));
  paintDeck();

  // الزرار العائم: يظهر بعد الهيرو ويختفي لما زرار «اعمل حساب» الأخير يبان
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
