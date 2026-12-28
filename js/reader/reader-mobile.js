// إضافات القارئ: شريط سحب، إخفاء الأدوات بلمسة، تكبير بلمستين، لوحة ملاحظات، واحتفال آخر صفحة
(() => {
  const el = id => document.getElementById(id);
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const body = document.body, view = el('view'), panel = el('study'), foot = document.querySelector('footer');
  const toast = text => window.qimma?.toast(text);
  const once = key => { try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); } catch {} return true; };

  // ----- لوحة الملاحظات من تحت -----
  const handle = make('div', { className: 'sheet-handle' });
  const close = make('button', { type: 'button', className: 'sheet-close', textContent: 'إغلاق' });
  panel.prepend(handle, close);
  const shut = () => panel.classList.remove('open');
  close.onclick = shut;
  let dragY = null;
  panel.addEventListener('touchstart', e => { dragY = panel.scrollTop <= 0 && !e.target.closest('textarea') ? e.touches[0].clientY : null; }, { passive: true });
  panel.addEventListener('touchend', e => { if (dragY !== null && e.changedTouches[0].clientY - dragY > 80) shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

  // ----- لمسة تخفي الأدوات، ولمستين للتكبير -----
  let lastTap = 0, tapTimer;
  view.addEventListener('click', e => {
    if (!sheets.length) return;
    if (panel.classList.contains('open')) return shut();
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer);
      lastTap = 0;
      return zoomAt(e);
    }
    lastTap = now;
    tapTimer = setTimeout(() => body.classList.toggle('immersive'), 300);
  });

  // التكبير بيفضل مركّز على المكان اللي الطالب لمسه
  function zoomAt({ target, clientX, clientY }) {
    const sheet = target.closest('.pg');
    if (!sheet) return;
    const r = sheet.getBoundingClientRect();
    const fx = (clientX - r.left) / r.width, fy = (clientY - r.top) / r.height;
    rezoom(zoom > 1 ? 1 - zoom : .75);
    const n = sheet.getBoundingClientRect();
    scrollBy({ top: n.top + fy * n.height - clientY, behavior: 'instant' });
    view.scrollLeft += n.left + fx * n.width - clientX;
  }

  // ----- بعد ما الكتاب يحمّل -----
  addEventListener('reader:ready', () => {
    // شريط السحب: الصفحة بتتحمّل لما تسيب الشريط بس، علشان الباندويدث
    const wrap = make('div', { className: 'scrub' });
    const range = make('input', { type: 'range', min: 1, max: total, value: page });
    range.setAttribute('aria-label', 'اسحب للتنقل بين الصفحات');
    const bubble = make('output', {});
    wrap.append(range, bubble);
    foot.prepend(wrap);
    layout(); go(page);   // الشريط زوّد ارتفاع الأدوات، فنظبط مقاس الصفحة
    let dragging = false;
    range.oninput = () => { dragging = true; wrap.classList.add('on'); bubble.textContent = `صفحة ${range.value}`; };
    range.onchange = () => { dragging = false; wrap.classList.remove('on'); go(+range.value); };

    // ورق القراءة بزرار واحد
    const paper = make('button', { type: 'button', id: 'paperbtn' });
    paper.setAttribute('aria-label', 'تغيير ورق القراءة');
    paper.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
    paper.onclick = () => { el('mode').click(); setTimeout(() => toast(el('mode').textContent)); };
    el('notes').before(paper);

    el('stop').addEventListener('click', () => toast(el('stop').getAttribute('aria-pressed') === 'true'
      ? 'حدّدنا أنك توقفت هنا.' : 'أزلنا علامة «توقفت هنا».'));

    let previous = page, finishTimer;
    addEventListener('reader:page', ({ detail: n }) => {
      if (!dragging) range.value = n;
      clearTimeout(finishTimer);
      // الاحتفال لما توصل لآخر صفحة وانت بتقرا، مش لما تنط عليها
      if (n === total && total > 3 && previous >= total - 3 && previous < total) finishTimer = setTimeout(finish, 1500);
      previous = n;
    });

    if (page > 1 && !guest) toast(`أعدناك إلى صفحة ${page}.`);
    else if (once('reader-tip')) toast('لمسة لإخفاء الأدوات، ولمستان للتكبير.');
  });

  addEventListener('study:minute', ({ detail: m }) => { if (!guest && m % 30 === 0) toast('أنت تذاكر منذ 30 دقيقة. خذ استراحة 5 دقائق.'); });

  // ----- وصلت للقمّة -----
  function finish() {
    if (guest || !once(`done-${id}`)) return;
    const pop = make('dialog', { className: 'summit-pop' });
    pop.innerHTML = '<svg viewBox="0 0 150 100" aria-hidden="true"><path style="fill:var(--kd6b27e);fill-opacity:.2" d="M0 100L52 38l20 20 22-28 56 70z"/><path fill="none" style="stroke:var(--kd6b27e)" stroke-width="3" d="M94 30V4"/><path style="fill:var(--kd6b27e)" d="M95 4l26 8-26 9z"/></svg>';
    const review = make('button', { type: 'button', className: 'gold', textContent: 'راجع علاماتك' });
    const back = make('a', { href: 'library.html', className: 'link', textContent: 'العودة إلى المكتبة' });
    const stay = make('button', { type: 'button', textContent: 'تابع هنا' });
    review.style.cssText = stay.style.cssText = 'width:100%;margin-bottom:8px';
    review.onclick = () => { pop.close(); body.classList.remove('immersive'); panel.classList.add('open'); };
    stay.onclick = () => pop.close();
    pop.append(make('h2', { textContent: 'وصلت للقمّة!' }), make('p', { textContent: 'أنهيت آخر صفحة في الكتاب.' }), review, stay, back);
    pop.onclose = () => pop.remove();
    body.append(pop);
    pop.showModal();
  }
})();
