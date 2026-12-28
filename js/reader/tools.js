// أدوات المذاكرة الإضافية في القارئ: قلم تظليل، مؤقّت تركيز، والصفحات المتبقية
addEventListener('reader:ready', () => {
  if (guest) return;
  const view = document.getElementById('view'), NS = 'http://www.w3.org/2000/svg';
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const toast = text => window.qimma?.toast(text);
  const colors = ['#ffd21f', '#2fd475', '#ff5ca8'];
  let color = 0, lastDrawn = 0;
  study.marks.ink ||= {};   // التظليل بيتحفظ مع العلامات، فيظهر على أي جهاز

  const line = (c, points) => {
    const l = document.createElementNS(NS, 'polyline');
    l.setAttribute('points', points); l.setAttribute('stroke', colors[c]);
    return l;
  };
  const draw = svg => svg.replaceChildren(...(study.marks.ink[svg.dataset.n] || []).map(s => line(...s)));
  function attach(sheet) {
    if (!sheet.querySelector('canvas') || sheet.querySelector('.ink')) return;
    const svg = document.createElementNS(NS, 'svg'), n = sheet.dataset.n;
    svg.setAttribute('class', 'ink'); svg.setAttribute('viewBox', '0 0 1000 1000'); svg.setAttribute('preserveAspectRatio', 'none');
    svg.dataset.n = n;
    draw(svg);
    let points = null, shape;
    const at = e => {
      const r = svg.getBoundingClientRect();
      return `${Math.round((e.clientX - r.left) / r.width * 1000)},${Math.round((e.clientY - r.top) / r.height * 1000)}`;
    };
    svg.onpointerdown = e => {
      if (!e.isPrimary) return;
      svg.setPointerCapture(e.pointerId);
      points = [at(e)]; shape = line(color, points[0]); svg.append(shape);
    };
    svg.onpointermove = e => { if (points) { points.push(at(e)); shape.setAttribute('points', points.join(' ')); } };
    svg.onpointerup = svg.onpointercancel = () => {
      if (points?.length > 1) { (study.marks.ink[n] ||= []).push([color, points.join(' ')]); lastDrawn = n; studyStore(); }
      else shape?.remove();
      points = null;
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
  const undo = button('undo', '↶', 'تراجع عن آخر تظليل');
  const dot = button('ink-color', '●', 'تغيير لون القلم');
  const pen = button('pen', '', 'قلم التظليل');
  pen.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3"/></svg>';
  const timer = button('focus', '', 'مؤقّت التركيز');
  const clockIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm0-12v4l3 2M9 2h6"/></svg>';
  timer.innerHTML = clockIcon;
  dot.style.color = colors[0];
  dot.onclick = () => { color = (color + 1) % colors.length; dot.style.color = colors[color]; };
  pen.onclick = () => {
    const on = document.body.classList.toggle('pen');
    pen.setAttribute('aria-pressed', on);
    if (on) toast('اسحب على الصفحة للتظليل. أغلق القلم لتتمكن من التمرير.');
  };
  undo.onclick = () => {
    const n = study.marks.ink[lastDrawn]?.length ? lastDrawn : page;
    if (!study.marks.ink[n]?.length) return;
    study.marks.ink[n].pop(); studyStore();
    const svg = view.querySelector(`.ink[data-n="${n}"]`);
    if (svg) draw(svg);
  };

  // مسح التظليل من القايمة: الصفحة الحالية بس، أو الكتاب كله (بعد تأكيد)
  const redraw = () => view.querySelectorAll('.ink').forEach(draw);
  button('ink-clear', '', 'مسح تظليل الصفحة').onclick = () => {
    if (!study.marks.ink[page]?.length) return toast('لا يوجد تظليل في هذه الصفحة.');
    delete study.marks.ink[page]; studyStore(); redraw();
    toast('تم مسح تظليل الصفحة.');
  };
  button('ink-clear-all', '', 'مسح تظليل الكتاب كله').onclick = () => {
    if (!Object.values(study.marks.ink).some(s => s.length)) return toast('لا يوجد تظليل في هذا الكتاب.');
    if (!confirm('سيُمسح كل التظليل في هذا الكتاب. هل أنت متأكد؟')) return;
    study.marks.ink = {}; studyStore(); redraw();
    toast('تم مسح كل التظليل.');
  };

  // مؤقّت التركيز: 30 دقيقة مذاكرة وبعدها 5 استراحة
  let end = 0, resting = false, tick;
  const stop = () => { clearInterval(tick); end = 0; resting = false; timer.innerHTML = clockIcon; timer.classList.remove('on'); };
  const start = minutes => { end = Date.now() + minutes * 60000; clearInterval(tick); tick = setInterval(paint, 1000); timer.classList.add('on'); paint(); };
  function paint() {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    timer.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (left) return;
    if (resting) { stop(); return toast('انتهت الاستراحة، هيا نتابع.'); }
    resting = true; toast('أحسنت! خذ استراحة 5 دقائق.'); start(5);
  }
  timer.onclick = () => end ? stop() : start(30);
  document.body.append(box);

  const info = make('p', {});
  info.innerHTML = '<span>الصفحات المتبقية:</span> <b></b>';
  document.getElementById('time').after(info);
  const count = () => info.querySelector('b').textContent = total - page;
  addEventListener('reader:page', count);
  count();
});
