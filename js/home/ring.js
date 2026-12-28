// كاروسيل الكتب 3D: دايرة أغلفة بتتسحب وتلف. البيانات من كروت ‎.track المخفية، فالفلاتر واختيار الشعبة شغالين زي ما هم
(() => {
  const mount = document.getElementById('ring');
  if (!mount) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover:none) and (pointer:coarse)').matches;   // الهاتف: سحب بس من غير أسهم
  const EVERY = 6500, HOVER_EVERY = 2500, DEG_PER_PX = touch ? .42 : .34;
  const chev = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  mount.innerHTML = `
    <div class="kr-card">
      <div class="kr-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="المواد">
        <div class="kr-bgnum" aria-hidden="true"></div>
        <div class="kr-floor" aria-hidden="true"></div><div class="kr-floor f2" aria-hidden="true"></div>
        <div class="kr-tilt"><div class="kr-ring"></div></div>
        <div class="kr-nav"><button type="button" class="kr-arrow kr-prev" aria-label="السابق">${chev('M15 5l-7 7 7 7')}</button><button type="button" class="kr-arrow kr-next" aria-label="التالي">${chev('M9 5l7 7-7 7')}</button></div>
        <div class="kr-hint" aria-hidden="true"><i></i><span>اسحب للاستكشاف</span></div>
      </div>
      <div class="kr-panel">
        <div class="kr-n"><b></b><span></span></div>
        <div class="kr-info"><span class="kr-chip"></span><h3></h3><small></small></div>
        <a class="kr-go" href="login.html?signup">افتح الكتاب</a>
      </div>
    </div>`;
  const q = s => mount.querySelector(s);
  const stage = q('.kr-stage'), ring = q('.kr-ring'), tilt = q('.kr-tilt'), hint = q('.kr-hint');

  let books = [], els = [], n = 0, step = 36, R = 400, ang = reduce ? 0 : -230, target = ang;
  let dragging = false, moved = 0, idle = Date.now(), vis = false, hover = false, raf = 0, last = 0, shown = -1;
  let tx = 0, ty = 0, stx = 0, sty = 0, sx = 0, a0 = 0, lx = 0, lt = 0, v = 0;
  const norm = a => ((a % 360) + 540) % 360 - 180;

  const size = () => {
    if (!n) return;
    const W = stage.clientWidth, w = W < 520 ? 150 : W < 900 ? 175 : 220, gap = W < 520 ? 22 : 30;
    R = Math.round(((w + gap) / 2) / Math.tan(Math.PI / n));
    stage.style.setProperty('--w', `${w}px`);
    stage.style.setProperty('--h', `${Math.round(w * 848 / 600)}px`);   // نفس نسبة الغلاف
    els.forEach((el, i) => { el.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; });
    kick();
  };

  const show = i => {
    if (i === shown) return;
    shown = i;
    const card = books[i % books.length], [group, pages] = card.querySelectorAll(':scope > span');
    const num = String(i % books.length + 1).padStart(2, '0');
    q('.kr-n b').textContent = num;
    q('.kr-n span').textContent = `/ ${books.length}`;
    q('.kr-bgnum').textContent = num;
    q('.kr-chip').textContent = group.textContent;
    q('.kr-info h3').textContent = card.querySelector('h3').textContent;
    q('.kr-info small').textContent = pages?.textContent || '';
    q('.kr-go').href = card.getAttribute('href');
  };

  const frame = now => {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    last = now;
    let moving = false;
    if (!dragging) {
      const d = target - ang;
      if (Math.abs(d) > .03) { ang += d * (reduce ? 1 : 1 - Math.exp(-dt * (hover && !touch ? 8 : 5.2))); moving = true; }
      else ang = target;
    }
    const ease = 1 - Math.exp(-dt * 6), ntx = stx + (tx - stx) * ease, nty = sty + (ty - sty) * ease;
    if (Math.abs(ntx - stx) > .0005 || Math.abs(nty - sty) > .0005) moving = true;
    stx = ntx; sty = nty;
    ring.style.transform = `translate3d(0,0,${-R}px) rotateY(${ang.toFixed(2)}deg)`;
    tilt.style.transform = `rotateX(${(-5 - sty * 5).toFixed(2)}deg) rotateY(${(stx * 4).toFixed(2)}deg)`;
    els.forEach((el, i) => {
      const a = norm(i * step + ang), c = (Math.cos(a * Math.PI / 180) + 1) / 2;
      el.style.opacity = (.32 + .68 * c ** 1.3).toFixed(2);
      el.style.visibility = Math.abs(a) > 100 ? 'hidden' : '';
      el.classList.toggle('on', Math.abs(a) < step / 2);
    });
    if (n) show(((Math.round(-target / step) % n) + n) % n);
    if (vis && (moving || dragging)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const goTo = i => { target += norm(-i * step - target); idle = Date.now(); kick(); };
  const bump = d => { target += d * step; idle = Date.now(); kick(); };

  // بيتبني من الكروت الظاهرة: لو القسم مواده قليلة بنكررها علشان الدايرة تفضل مليانة
  const build = () => {
    books = [...document.querySelectorAll('.track .card')].filter(c => !c.hidden);
    mount.hidden = !books.length;
    if (!books.length) return;
    n = books.length * Math.ceil(10 / books.length);
    step = 360 / n;
    ring.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const card = books[i % books.length], img = card.querySelector('img:not(.blur)');
      const a = document.createElement('a'), face = document.createElement('span'), pic = document.createElement('img');
      a.className = 'kr-item';
      a.href = card.getAttribute('href');
      a.draggable = false;
      a.setAttribute('aria-label', card.querySelector('h3').textContent);
      if (i >= books.length) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
      face.className = 'kr-face';
      pic.src = img.getAttribute('src'); pic.alt = ''; pic.draggable = false; pic.decoding = 'async';
      face.append(pic); a.append(face);
      return a;
    }));
    els = [...ring.children];
    ang = reduce ? 0 : -120; target = 0; shown = -1; idle = Date.now();
    size();
  };

  ring.addEventListener('click', e => {
    const item = e.target.closest('.kr-item');
    if (!item) return;
    e.preventDefault();
    if (moved > 6) return;
    const i = els.indexOf(item);
    // صاحب الحساب الرابط بتاعه بيتغير للمكتبة، فبنقراه وقت الضغط
    if (item.classList.contains('on')) location.assign(books[i % books.length].getAttribute('href'));
    else goTo(i);
  });
  q('.kr-go').addEventListener('click', e => { e.preventDefault(); location.assign(books[shown % books.length].getAttribute('href')); });
  ring.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) goTo(els.indexOf(e.target)); });

  stage.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('.kr-arrow')) return;
    dragging = true; moved = 0; sx = lx = e.clientX; a0 = ang; lt = performance.now(); v = 0; idle = Date.now();
    stage.classList.add('drag'); hint.classList.add('gone'); kick();
  });
  addEventListener('pointermove', e => {
    if (dragging) {
      const dx = e.clientX - sx, now = performance.now();
      moved = Math.max(moved, Math.abs(dx)); ang = target = a0 + dx * DEG_PER_PX;
      if (now > lt) v = v * .6 + ((e.clientX - lx) * DEG_PER_PX / (now - lt)) * .4;
      lx = e.clientX; lt = now; idle = Date.now(); kick();
    } else if (e.pointerType === 'mouse' && vis && !reduce) {
      const r = stage.getBoundingClientRect(), clamp = x => Math.max(-1, Math.min(1, x));
      tx = clamp(((e.clientX - r.left) / r.width - .5) * 2);
      ty = clamp(((e.clientY - r.top) / r.height - .5) * 2);
      kick();
    }
  }, { passive: true });
  const up = () => {
    if (!dragging) return;
    dragging = false; stage.classList.remove('drag');
    target = Math.round((ang + v * 240) / step) * step; idle = Date.now(); kick();
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  stage.addEventListener('mouseenter', () => { hover = true; });
  stage.addEventListener('mouseleave', () => { hover = false; tx = ty = 0; kick(); });
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); bump(1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); bump(-1); }
  });
  q('.kr-prev').onclick = () => bump(1);
  q('.kr-next').onclick = () => bump(-1);
  document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', build));
  addEventListener('resize', size);

  build();
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { idle = Date.now(); kick(); } }, { threshold: .2 }).observe(stage);
  if (!reduce && !touch) setInterval(() => { if (vis && hover && !dragging && !document.hidden) bump(-1); }, HOVER_EVERY);
  if (!reduce) setInterval(() => { if (vis && !hover && !dragging && !document.hidden && Date.now() - idle > EVERY) bump(-1); }, 600);
})();
