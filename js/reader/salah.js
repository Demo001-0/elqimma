// كل 5 دقايق مذاكرة: تذكير صغير بالصلاة على النبي، من غير ما يغطي صفحة الكتاب
(() => {
  const note = Object.assign(document.createElement('div'), { className: 'salah', textContent: 'صلِّ على النبي ﷺ' });
  note.setAttribute('role', 'status');
  const header = document.querySelector('body.reading > header'), body = document.body;
  const wide = matchMedia('(min-width:1000px)');   // فيه مكان فاضي جنب الصفحة
  let waiting = false, timer;

  const hide = () => { note.remove(); header.classList.remove('reminding'); };
  function show() {
    const hidden = body.classList.contains('immersive');
    // الأدوات مستخبية على شاشة صغيرة: نستنى لما ترجع بدل ما نغطي الصفحة
    if (hidden && !wide.matches) return waiting = true;
    waiting = false;
    clearTimeout(timer);
    note.classList.toggle('floating', hidden);
    if (hidden) body.append(note);
    else { header.querySelector('h1').after(note); header.classList.add('reminding'); }
    timer = setTimeout(hide, 8000);
  }
  addEventListener('study:minute', ({ detail: minute }) => { if (minute % 5 === 0) show(); });
  new MutationObserver(() => {
    if (waiting && !body.classList.contains('immersive')) show();
  }).observe(body, { attributeFilter: ['class'] });
})();
