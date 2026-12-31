// أدوات المذاكرة الإضافية في القارئ: قلم تظليل، مؤقّت تركيز، والصفحات المتبقية
addEventListener('reader:ready', () => {
  if (guest) return;
  const view = document.getElementById('view'), NS = 'http://www.w3.org/2000/svg';
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const toast = text => window.qimma?.toast(text);
  // الألوان الجديدة في الآخر: التظليل المحفوظ بيتسجّل برقم اللون
  const colors = ['#ffd21f', '#2fd475', '#ff5ca8', '#35b6ff', '#ff8a1f', '#a66bff'];
  const names = ['أصفر', 'أخضر', 'وردي', 'أزرق', 'برتقالي', 'بنفسجي'];
  let color = 0, erasing = false;
  const past = [];   // حالة الصفحة قبل كل خطوة، علشان «تراجع»
  const keep = n => past.push([n, [...(study.marks.ink[n] || [])]]);
  study.marks.ink ||= {};   // التظليل بيتحفظ مع العلامات، فيظهر على أي جهاز

  const line = (c, points) => {
    const l = document.createElementNS(NS, 'polyline');
    l.setAttribute('points', points); l.setAttribute('stroke', colors[c]);
    return l;
  };
  const draw = svg => svg.replaceChildren(...(study.marks.ink[svg.dataset.n] || []).map(s => line(...s)));
  // الممحاة: بتشيل الجزء اللي تعدّي عليه بس، وتسيب باقي الخط
  const dense = text => text.split(' ').map(q => q.split(',').map(Number)).flatMap((q, i, all) => {
    if (!i) return [q];
    const o = all[i - 1], steps = Math.ceil(Math.hypot(q[0] - o[0], q[1] - o[1]) / 8) || 1;
    return Array.from({ length: steps }, (_, j) => [0, 1].map(k => Math.round(o[k] + (q[k] - o[k]) * (j + 1) / steps)));
  });
  function rub(svg, a, b) {
    const n = svg.dataset.n, r = svg.getBoundingClientRect(), radius = Math.max(14, r.width * .025);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const far = ([x, y]) => {
      const px = x * r.width / 1000 - a[0], py = y * r.height / 1000 - a[1];
      const k = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(px - k * dx, py - k * dy) > radius;
    };
    let hit = false;
    const next = (study.marks.ink[n] || []).flatMap(([c, s]) => {
      const points = dense(s);
      if (points.every(far)) return [[c, s]];
      hit = true;
      const runs = [[]];
      points.forEach(p => far(p) ? runs.at(-1).push(p) : runs.at(-1).length && runs.push([]));
      return runs.filter(x => x.length > 1).map(x => [c, x.join(' ')]);
    });
    if (hit) { study.marks.ink[n] = next; draw(svg); }
    return hit;
  }
  function attach(sheet) {
    if (!sheet.querySelector('canvas') || sheet.querySelector('.ink')) return;
    const svg = document.createElementNS(NS, 'svg'), n = sheet.dataset.n;
    svg.setAttribute('class', 'ink'); svg.setAttribute('viewBox', '0 0 1000 1000'); svg.setAttribute('preserveAspectRatio', 'none');
    svg.dataset.n = n;
    draw(svg);
    let points = null, shape, last = null, rubbed = false;
    const spot = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const erase = e => {
      const now = spot(e), before = [...(study.marks.ink[n] || [])];
      if (rub(svg, last, now) && !rubbed) { past.push([n, before]); rubbed = true; }
      last = now;
    };
    const at = e => {
      const r = svg.getBoundingClientRect();
      return `${Math.round((e.clientX - r.left) / r.width * 1000)},${Math.round((e.clientY - r.top) / r.height * 1000)}`;
    };
    svg.onpointerdown = e => {
      if (!e.isPrimary) return;
      svg.setPointerCapture(e.pointerId);
      if (erasing) { last = spot(e); rubbed = false; return erase(e); }
      points = [at(e)]; shape = line(color, points[0]); svg.append(shape);
    };
    svg.onpointermove = e => {
      if (last) erase(e);
      else if (points) { points.push(at(e)); shape.setAttribute('points', points.join(' ')); }
    };
    svg.onpointerup = svg.onpointercancel = () => {
      if (last) { if (rubbed) studyStore(); }
      else if (points?.length > 1) { keep(n); (study.marks.ink[n] ||= []).push([color, points.join(' ')]); studyStore(); }
      else shape?.remove();
      points = last = null;
    };
    svg.onclick = e => e.stopPropagation();   // وإنت بتظلّل الأدوات ما تستخباش
    sheet.append(svg);
  }
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(x => x.nodeName === 'CANVAS' && attach(x.parentNode))))
    .observe(view, { subtree: true, childList: true });
  view.querySelectorAll('.pg').forEach(attach);

  const box = make('div', { className: 'fabs' });
  const button = (id, text, label) => {
    const b = make('button', { type: 'button', id, textContent: text });
    b.setAttribute('aria-label', label); b.title = label;
    box.append(b);
    return b;
  };
  const undo = button('undo', '↶', 'تراجع عن آخر خطوة');
  const eraser = button('eraser', '', 'ممحاة');
  eraser.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 20h12M4 15l9-10 7 6-8 9H8zM9 10l7 6"/></svg>';
  const palette = make('div', { className: 'inks' });
  box.append(palette);
  const swatches = colors.map((value, i) => {
    const b = make('button', { type: 'button', title: names[i] });
    b.setAttribute('aria-label', `لون ${names[i]}`);
    b.style.setProperty('--ink', value);
    b.onclick = () => { color = i; setEraser(false); };
    palette.append(b);
    return b;
  });
  // يا لون متعلّم يا الممحاة، علشان تبان إنت شغال بإيه
  const setEraser = on => {
    erasing = on;
    eraser.setAttribute('aria-pressed', on);
    swatches.forEach((b, i) => b.setAttribute('aria-pressed', !on && i === color));
  };
  eraser.onclick = () => { setEraser(!erasing); if (erasing) toast('مرّر على التظليل اللي عايز تمسحه.'); };
  setEraser(false);
  const pen = button('pen', '', 'قلم التظليل');
  pen.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3"/></svg>';
  const timer = button('focus', '', 'مؤقّت التركيز');
  const clockIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm0-12v4l3 2M9 2h6"/></svg>';
  timer.innerHTML = clockIcon;
  pen.onclick = () => {
    const on = document.body.classList.toggle('pen');
    pen.setAttribute('aria-pressed', on);
    setEraser(false);
    if (on) toast('اسحب على الصفحة للتظليل. أغلق القلم لتتمكن من التمرير.');
  };
  const redraw = () => view.querySelectorAll('.ink').forEach(draw);
  const dropLast = () => {
    if (!study.marks.ink[page]?.length) return toast('لا يوجد تظليل في هذه الصفحة.');
    keep(page); study.marks.ink[page].pop(); studyStore(); redraw();
  };
  undo.onclick = () => {
    const step = past.pop();
    if (!step) return dropLast();
    study.marks.ink[step[0]] = step[1]; studyStore(); redraw();
  };

  // من القايمة: آخر خط في الصفحة الحالية بس، أو الكتاب كله (بعد تأكيد)
  button('ink-clear', '', 'مسح آخر تظليل').onclick = dropLast;
  button('ink-clear-all', '', 'مسح تظليل الكتاب كله').onclick = () => {
    if (!Object.values(study.marks.ink).some(s => s.length)) return toast('لا يوجد تظليل في هذا الكتاب.');
    if (!confirm('سيُمسح كل التظليل في هذا الكتاب. هل أنت متأكد؟')) return;
    study.marks.ink = {}; past.length = 0; studyStore(); redraw();
    toast('تم مسح كل التظليل.');
  };

  // مؤقّت التركيز: 30 دقيقة مذاكرة وبعدها 5 استراحة
  let end = 0, left = 0, resting = false, tick;   // left: الباقي وهو واقف مؤقتًا
  const reset = button('focus-reset', '✕', 'إنهاء المؤقّت');
  reset.hidden = true;
  const stop = () => { clearInterval(tick); end = left = 0; resting = false; reset.hidden = true; timer.innerHTML = clockIcon; timer.classList.remove('on', 'paused', 'rest'); };
  const pause = () => { left = Math.max(1000, end - Date.now()); clearInterval(tick); end = 0; timer.classList.add('paused'); };
  const start = minutes => { end = Date.now() + minutes * 60000; left = 0; reset.hidden = false; clearInterval(tick); tick = setInterval(paint, 1000); timer.classList.remove('paused'); timer.classList.add('on'); paint(); };
  function paint() {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    timer.dataset.progress = left / ((resting ? 5 : 30) * 60);   // الباقي من 1 لـ 0
    timer.classList.toggle('rest', resting);
    timer.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left) return;
    if (resting) { stop(); return toast('انتهت الاستراحة، هيا نتابع.'); }
    resting = true; toast('أحسنت! خذ استراحة 5 دقائق.'); start(5);
  }
  timer.onclick = () => end ? pause() : start(left ? left / 60000 : 30);
  reset.onclick = stop;
  document.body.append(box);

  const info = make('p', {});
  info.innerHTML = '<span>الصفحات المتبقية:</span> <b></b>';
  document.getElementById('time').after(info);
  const count = () => info.querySelector('b').textContent = total - page;
  addEventListener('reader:page', count);
  count();
});
