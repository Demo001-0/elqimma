// المكتبة الذكية: تابع من حيث توقفت، نسبة الإنجاز، واقتراح المادة التالية
addEventListener('library:ready', async ({ detail: books }) => {
  const store = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const pages = {};
  books.forEach(b => pages[b.id] = +store(`page-${b.id}`) || 0);
  let lastId = books.find(b => b.file_path && b.file_path === store('last'))?.id;
  // لو مسجّل دخول: ناخد تقدّمه من أي جهاز
  if (db) {
    const { data } = await db.from('study').select('book_id,page,updated_at').order('updated_at');
    data?.forEach(r => { if (r.book_id in pages) { pages[r.book_id] = r.page; lastId = r.book_id; } });
  }
  const done = b => b.pages ? Math.min(100, Math.round(pages[b.id] / b.pages * 100)) : 0;
  const cards = [...document.querySelectorAll('.bcard')];
  const card = b => cards.find(c => c.querySelector('b').dataset.book === String(books.indexOf(b)));
  books.forEach(b => {
    if (done(b)) card(b)?.insertAdjacentHTML('beforeend', `<span class="sp-line"><i style="width:${done(b)}%"></i></span>`);
  });

  const last = books.find(b => b.id === lastId && pages[b.id]);
  const main = last || books[0];
  // الاقتراح: أقل مادة متقدّم فيها غير اللي شغال عليها
  const next = books.filter(b => b !== main).sort((a, b) => done(a) - done(b))[0];
  const total = Math.round(books.reduce((n, b) => n + done(b), 0) / books.length);
  const hour = new Date().getHours();
  const box = document.createElement('div');
  box.className = 'smart';
  box.innerHTML = `<article class="sm-hero"><img alt=""><div>
      <small><span>${hour < 12 ? 'صباح الخير' : 'مساء الخير'}</span> · <span>${last ? 'تابع القراءة' : 'ابدأ من هنا'}</span></small>
      <h2></h2>
      ${last ? `<p><span>صفحة</span> ${pages[main.id]}${main.pages ? ` / ${main.pages}` : ''}</p><span class="sp-line"><i style="width:${done(main)}%"></i></span>` : ''}
      <button type="button" class="gold">${last ? 'تابع من هنا' : 'افتح الكتاب'}</button></div></article>
    <div class="sm-side">
      <div class="sm-stat"><div class="sm-ring" style="--v:${total}">${total}%</div><span>إنجازك الكلي</span></div>
      ${next ? '<button type="button" class="sm-next"><small>اقتراح لك</small><b></b></button>' : ''}
    </div>`;
  const hero = box.querySelector('.sm-hero');
  hero.style.setProperty('--own', main.color);
  hero.querySelector('img').src = main.cover;
  hero.querySelector('h2').textContent = main.title;
  const open = b => () => {
    const c = card(b);
    c.click();
    // لو الكتاب مش مرفوع، الرسالة اللي في الكارت ممكن تكون مخفية على الديسك توب
    const note = c.querySelector('small').textContent;
    if (!b.pages && note) window.qimma?.toast(note);
  };
  hero.querySelector('button').onclick = open(main);
  if (next) {
    box.querySelector('.sm-next b').textContent = next.title;
    box.querySelector('.sm-next').onclick = open(next);
  }
  document.getElementById('stage').before(box);
});
