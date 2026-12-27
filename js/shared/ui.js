(() => {
  const $ = s => document.querySelector(s);
  const make = (tag, props) => Object.assign(document.createElement(tag), props);

  // غبار دهبي متحرك
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cv = make('canvas', { id: 'dust', ariaHidden: 'true' }), g = cv.getContext('2d');
    document.body.prepend(cv);
    const dots = Array.from({ length: 45 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .6, v: Math.random() * .0007 + .0002 }));
    const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
    addEventListener('resize', fit); fit();
    (function draw() {
      g.clearRect(0, 0, cv.width, cv.height);
      g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--gold');
      for (const d of dots) {
        d.y = (d.y - d.v + 1) % 1;
        g.globalAlpha = .15 + d.r / 6;
        g.beginPath(); g.arc(d.x * cv.width, d.y * cv.height, d.r, 0, 7); g.fill();
      }
      requestAnimationFrame(draw);
    })();
  }

  // إظهار كلمة المرور
  document.querySelectorAll('input[type=password]').forEach(input => {
    const btn = make('button', { type: 'button', className: 'peek', textContent: 'إظهار كلمة المرور' });
    btn.onclick = () => {
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور';
    };
    (input.closest('label') || input).after(btn);
  });

  // المكتبة: أسهم تقليب واسم المادة في الخلفية
  if ($('#zone')) {
    [['ArrowLeft', 'next', 'المادة التالية', 'M15 5l-7 7 7 7'], ['ArrowRight', 'prev', 'المادة السابقة', 'M9 5l7 7-7 7']].forEach(([key, cls, label, path]) => {
      const btn = make('button', { type: 'button', className: `arrow ${cls}`, ariaLabel: label });
      btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;
      btn.onclick = () => dispatchEvent(new KeyboardEvent('keydown', { key }));
      $('#zone').append(btn);
    });
    new MutationObserver(() => $('#stage').dataset.name = $('#title').textContent).observe($('#title'), { childList: true });
  }
})();
