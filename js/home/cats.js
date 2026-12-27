// أقسام الدراسة بعرض دائري 3D: ماوس أو سحب، والضغط بيفتح مواد القسم
(() => {
  const box = document.querySelector('.cats');
  if (!box) return;
  const cards = [...box.children], N = cards.length, last = N - 1;
  const en = document.documentElement.lang === 'en', sign = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  let f = 1, start = null, moved = false;
  const clamp = v => Math.max(0, Math.min(last, v));
  const draw = () => cards.forEach((c, i) => {
    const d = i - f, a = Math.abs(d);
    c.style.transform = `translateX(${d * sign() * 84}%) translateZ(${-a * 150}px) rotateY(${-d * sign() * 34}deg)`;
    c.style.zIndex = 10 - Math.round(a * 3);
    c.style.setProperty('--dim', Math.min(.6, a * .4));
  });
  box.onpointermove = e => {
    if (e.pointerType === 'mouse') {
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      f = clamp(((sign() < 0 ? 1 - x : x) - .25) * 2 * last);
      draw();
    } else if (start) {
      const dx = (e.clientX - start.x) * sign();
      if (Math.abs(dx) > 6) moved = true;
      f = clamp(start.f - dx / (cards[0].offsetWidth * .7));
      draw();
    }
  };
  box.onpointerdown = e => { if (e.pointerType !== 'mouse') { start = { x: e.clientX, f }; moved = false; } };
  box.onpointerup = box.onpointercancel = () => { if (start) { start = null; f = Math.round(f); draw(); } };
  cards.forEach((c, i) => {
    const g = c.dataset.f, n = [...document.querySelectorAll('.track .card')].filter(b => b.dataset.g.split(' ').includes(g)).length;
    c.querySelector('small').textContent = en ? `${n} books` : `${n} ${n > 10 ? 'كتاب' : 'كتب'}`;
    c.onfocus = () => { if (c.matches(':focus-visible')) { f = i; draw(); } };
    c.onclick = e => {
      if (moved) return moved = false;
      if (e.detail && matchMedia('(pointer:coarse)').matches && Math.abs(i - f) > .5) { f = i; return draw(); }
      document.querySelector(`.filters button[data-f="${g}"]`).click();
      document.getElementById('subjects').scrollIntoView({ behavior: 'smooth' });
    };
  });
  draw();
})();
