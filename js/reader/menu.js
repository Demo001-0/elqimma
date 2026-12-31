// هيدر القارئ: كل الأدوات متلمّة في قائمة البرجر
// الزراير نفسها بتتنقل جوه القائمة، فشغلها زي ما هو
// الكتاب ممكن يجهز قبل DOMContentLoaded، فنسمع من بدري
const readerReady = new Promise(done => addEventListener('reader:ready', done, { once: true }));
addEventListener('DOMContentLoaded', () => {
  const el = id => document.getElementById(id);
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const t = (ar, en) => document.documentElement.lang === 'en' ? en : ar;
  const icon = d => `<svg class="rm-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const header = document.querySelector('body.reading > header');

  const burger = make('button', { type: 'button', className: 'rm-burger', innerHTML: icon('M4 7h16M4 12h16M4 17h16') });
  burger.setAttribute('aria-label', t('القائمة', 'Menu'));
  document.body.append(burger);   // كورة عايمة برّه الهيدر

  const menu = make('dialog', { className: 'rmenu' });
  const box = make('div', { className: 'rm-box', tabIndex: -1 });
  const top = make('div', { className: 'rm-top' });
  const close = make('button', { type: 'button', className: 'rm-close', textContent: '✕' });
  close.setAttribute('aria-label', t('إغلاق', 'Close'));
  top.append(make('b', { textContent: t('القمّة', 'Al-Qimma') }), close);
  const tools = make('div', { className: 'rm-list' }), settings = make('div', { className: 'rm-list' });
  box.append(top, tools, settings);
  menu.append(box);
  document.body.append(menu);

  const open = () => {
    menu.showModal();
    // القائمة بتنبثق من مكان الكورة
    const b = burger.getBoundingClientRect(), m = menu.getBoundingClientRect();
    menu.style.setProperty('--bx', `${b.left + b.width / 2 - m.left}px`);
    menu.style.setProperty('--by', `${b.top + b.height / 2 - m.top}px`);
    box.focus();
  };
  burger.onclick = open;
  burger.id = 'menu-ball';
  floating(burger);
  close.onclick = () => menu.close();
  // لمسة برّه القائمة تقفلها، وأي أداة بتقفلها ماعدا التكبير والوضع علشان تشوف النتيجة وتكمّل
  menu.addEventListener('click', e => {
    if (e.target === menu || e.target.closest('.rm-item:not(#theme)')) menu.close();
  });

  const item = (node, label, path) => {
    node.classList.add('rm-item');
    node.dataset.label = label;
    node.setAttribute('aria-label', label);
    if (path) node.innerHTML = icon(path);
    return node;
  };

  const stop = item(el('stop'), t('توقفت هنا', 'Stopped here'));
  const notes = item(el('notes'), t('الملاحظات والعلامات', 'Notes and bookmarks'), 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3');
  notes.hidden = true;   // شيلناه من القائمة؛ لإرجاعه امسح السطر ده
  const full = item(el('full'), t('ملء الشاشة', 'Full screen'), 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
  document.addEventListener('fullscreenchange', () => {
    full.dataset.label = document.fullscreenElement ? t('الخروج من ملء الشاشة', 'Exit full screen') : t('ملء الشاشة', 'Full screen');
    full.setAttribute('aria-label', full.dataset.label);
  });

  const zoomRow = make('div', { className: 'rm-zoom' });
  zoomRow.append(make('span', { textContent: t('التكبير', 'Zoom') }), el('out'), el('in'));
  tools.append(stop, notes, full, zoomRow);

  const theme = el('theme');
  const themeLabel = () => item(theme, document.documentElement.dataset.theme === 'dark' ? t('الوضع الفاتح', 'Light mode') : t('الوضع الداكن', 'Dark mode'));
  theme.addEventListener('click', themeLabel);
  themeLabel();
  const lang = item(el('lang'), t('English', 'العربية'), 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0zM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18');
  const link = (href, label, path) => item(make('a', { href }), label, path);
  settings.append(theme, lang,
    link('library.html', t('المكتبة', 'Library'), 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zm0 0v14'),
    link('account.html#me', t('حسابي', 'My account'), 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c1-4 4-6 8-6s7 2 8 6'));

  // القلم والمؤقّت وورق القراءة بيتعملوا بعد ما الكتاب يحمّل
  readerReady.then(() => {
    const paper = el('paperbtn');
    if (paper) notes.before(item(paper, t('ورق القراءة', 'Reading paper')));
    // الفهرس: بيظهر بس لو الأستاذ كتبه للكتاب ده
    const lessons = (window.bookToc || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split('\n')
      .map(line => line.match(/^\s*(\d+)\s*[-–:.)|]*\s*(.+?)\s*$/)).filter(Boolean);
    if (lessons.length) {
      const pop = make('dialog', { className: 'toc' });
      const head = make('div', { className: 'rm-top' });
      head.append(make('b', { textContent: t('الفهرس', 'Contents') }),
        make('button', { type: 'button', className: 'rm-close', textContent: '✕', onclick: () => pop.close() }));
      pop.append(head, ...lessons.map(([, n, title]) => {
        const row = make('button', { type: 'button', className: 'toc-row', onclick: () => { pop.close(); go(+n); } });
        row.append(make('span', { textContent: title }), make('small', { textContent: n }));
        return row;
      }));
      pop.onclick = e => { if (e.target === pop) pop.close(); };
      document.body.append(pop);
      const toc = item(make('button', { type: 'button', id: 'tocbtn' }), t('الفهرس', 'Contents'), 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01');
      toc.onclick = () => pop.showModal();
      tools.prepend(toc);
    }

    const pen = el('pen'), timer = el('focus');
    if (!pen || !timer) return;   // الزائر
    const fabs = pen.parentNode;
    (el('tocbtn') ? el('tocbtn').after.bind(el('tocbtn')) : tools.prepend.bind(tools))(item(pen, t('قلم التظليل', 'Highlighter')), item(timer, ''));


    const pin = make('button', { type: 'button' });
    pin.onclick = () => dispatchEvent(new Event('notes:pin'));
    el('notes').after(item(pin, t('ملاحظة على مكان', 'Note on a spot'), 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z'));

    // قائمة كل الملاحظات (بتترسم في notes.js)
    const all = make('button', { type: 'button' });
    all.onclick = () => dispatchEvent(new Event('notes:list'));
    pin.after(item(all, t('ملحوظاتي', 'My notes'), 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'));

    el('ink-clear').remove();
    pen.after(
      item(el('ink-clear-all'), t('مسح تظليل الكتاب كله', 'Erase all highlights in the book'), 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'));

    // وإنت بتظلّل: التراجع واللون وزرار إنهاء بيفضلوا جنب الصفحة
    const done = make('button', { type: 'button', id: 'pen-done', textContent: '✓' });
    done.setAttribute('aria-label', t('إغلاق القلم', 'Close the highlighter'));
    done.onclick = () => pen.click();
    fabs.append(done);

    const reset = el('focus-reset');
    timer.after(item(reset, t('إنهاء المؤقّت', 'End the timer'), 'M6 6l12 12M18 6L6 18'));

    const paint = () => {
      const on = timer.classList.contains('on');
      timer.dataset.label = on ? (timer.classList.contains('paused') ? t('استئناف المؤقّت', 'Resume the timer') : t('إيقاف مؤقت', 'Pause the timer')) : t('مؤقّت التركيز', 'Focus timer');
      timer.setAttribute('aria-label', timer.dataset.label);
      burger.classList.toggle('timing', on);
      burger.classList.toggle('paused', on && timer.classList.contains('paused'));
      burger.dataset.time = on ? timer.textContent : '';
      burger.classList.toggle('rest', on && timer.classList.contains('rest'));
      burger.style.setProperty('--p', timer.dataset.progress || 1);
      burger.setAttribute('aria-label', on ? `${t('القائمة، المؤقّت', 'Menu, timer')} ${timer.textContent}` : t('القائمة', 'Menu'));
    };
    new MutationObserver(paint).observe(timer, { childList: true, characterData: true, subtree: true, attributeFilter: ['class'] });
    paint();
  });
});

// كورة القائمة: بتتسحب بالماوس أو بالصباع، ومكانها بيتحفظ
function floating(ball) {
  const KEY = 'menu-ball', GAP = 8;
  const clamp = (v, max) => Math.max(GAP, Math.min(max - GAP, v));
  const maxX = () => document.documentElement.clientWidth - ball.offsetWidth;
  const maxY = () => innerHeight - ball.offsetHeight;
  // المكان نسبة من الشاشة (0 لـ 1)، علشان يفضل جوه لو المقاس اتغير
  let pos = { x: 1, y: .65 }, start = null, moved = false;
  try {
    const p = JSON.parse(localStorage.getItem(KEY));
    if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) pos = p;
  } catch {}
  const place = (x, y) => { ball.style.left = `${clamp(x, maxX())}px`; ball.style.top = `${clamp(y, maxY())}px`; };
  const restore = () => place(pos.x * maxX(), pos.y * maxY());

  ball.addEventListener('pointerdown', e => {
    if (e.button) return;
    start = { x: e.clientX, y: e.clientY, left: ball.offsetLeft, top: ball.offsetTop };
    moved = false;
    ball.setPointerCapture(e.pointerId);
  });
  ball.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;   // هزة صغيرة تتحسب ضغطة
    moved = true;
    ball.classList.add('dragging');
    place(start.left + dx, start.top + dy);
  });
  const drop = () => {
    if (!start) return;
    start = null;
    ball.classList.remove('dragging');
    if (!moved) return;
    pos = { x: ball.offsetLeft / maxX(), y: ball.offsetTop / maxY() };
    try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch {}
  };
  ball.addEventListener('pointerup', drop);
  ball.addEventListener('pointercancel', drop);
  // بعد السحب ما تفتحش القائمة (الضغط بالكيبورد detail بتاعه صفر)
  const open = ball.onclick;
  ball.onclick = e => { if (!(moved && e.detail)) open(e); };
  addEventListener('resize', restore);
  restore();
}

// الشاشة ما تطفيش طول ما الكتاب مفتوح
(() => {
  let lock, asking = false;
  const awake = async () => {
    if (asking || document.hidden || (lock && !lock.released)) return;
    asking = true;
    try { lock = await navigator.wakeLock?.request('screen'); } catch {}   // الموبايل ممكن يرفض وقت توفير الطاقة
    asking = false;
  };
  addEventListener('visibilitychange', awake);
  addEventListener('pointerdown', awake);
  awake();
})();
