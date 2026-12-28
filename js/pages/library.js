// الشكل الجديد للمكتبة. فتح الكتاب بيعدّي على كروت app.js المخفية علشان نفس القواعد تتطبق
addEventListener('library:ready', async ({ detail: books }) => {
  const admin = document.body.classList.contains('is-admin');   // من غير تقدّم قراءة للأستاذ
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const el = (tag, cls = '', ...kids) => { const n = document.createElement(tag); n.className = cls; n.append(...kids); return n; };
  const btn = (cls, text, onclick) => Object.assign(el('button', cls, text), { type: 'button', onclick });
  const img = src => Object.assign(el('img'), { src, alt: '', loading: 'lazy' });

  const group = [];
  let title = '';
  [...document.getElementById('cards').children].forEach(n => {
    if (n.tagName === 'H2') return title = n.textContent;
    group[n.querySelector('b').dataset.book] = title;
  });

  const page = books.map(b => admin ? 0 : +read(`page-${b.id}`) || 0);
  let lastId = admin ? undefined : books.find(b => b.file_path && b.file_path === read('last'))?.id;
  if (db && !admin) {
    const { data } = await db.from('study').select('book_id,page,updated_at').order('updated_at');
    data?.forEach(r => { const i = books.findIndex(b => b.id === r.book_id); if (i >= 0) { page[i] = r.page; lastId = r.book_id; } });
  }
  const done = i => books[i].pages ? Math.min(100, Math.round(page[i] / books[i].pages * 100)) : 0;
  const open = i => {
    const card = document.querySelector(`#cards b[data-book="${i}"]`).closest('button');
    card.click();
    document.getElementById('msg').textContent = card.querySelector('small').textContent;
  };

  // الواجهة الرئيسية: الكتاب الكبير اللي app.js بيشغّله
  const hero = document.getElementById('stage');

  // البحث: أيقونة في الهيدر جنب الحساب، بتفتح خانة تحت الهيدر
  const header = document.querySelector('body > header'), menu = header.querySelector('.menu');
  const search = Object.assign(el('input'), { type: 'search', placeholder: 'ابحث عن مادة', ariaLabel: 'ابحث عن مادة' });
  const bar = el('div', 'findbar', search);
  bar.hidden = true;
  bar.dir = document.documentElement.dir;
  const find = btn('find', '', () => toggle(bar.hidden));
  find.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4"/></svg>';
  find.ariaLabel = 'ابحث عن مادة';
  find.setAttribute('aria-expanded', false);
  header.append(bar);
  const toggle = open => {
    bar.hidden = !open;
    find.setAttribute('aria-expanded', open);
    if (open) search.focus();
    else if (search.value) { search.value = ''; paint(); }
  };
  // على الهاتف جنب أيقونة الحساب، وعلى الديسكتوب جنب «حسابي»
  const phone = matchMedia('(max-width:1050px)');
  const place = () => (phone.matches ? header.querySelector('.hbtn') : menu.querySelector('a[href^="account.html"]') || menu.lastElementChild).after(find);
  phone.addEventListener('change', place);
  place();

  const grid = el('div', `lb-grid${read('libview') === 'list' ? ' list' : ''}`);
  const view = btn('', '', () => {
    keep('libview', grid.classList.toggle('list') ? 'list' : 'grid');
    menu.classList.remove('open');
    header.querySelector('.burger').setAttribute('aria-expanded', false);
  });
  view.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg><span>تغيير العرض</span>';
  // على الهاتف جوه قايمة البرجر، وعلى الديسكتوب فوق الكتب
  const tools = el('div', 'lb-tools');
  const placeView = () => {
    view.className = phone.matches ? 'lb-view' : 'lb-chip';
    if (phone.matches) menu.querySelector('#logout').before(view);
    else tools.append(view);
    tools.hidden = phone.matches;
  };
  phone.addEventListener('change', placeView);
  placeView();

  const cards = books.map((bk, i) => {
    const line = el('i');
    line.style.width = `${done(i)}%`;
    const main = btn('lb-open', '', () => open(i));
    main.append(el('span', 'lb-cover', img(bk.cover)), el('span', 'lb-meta', el('small', '', group[i] || ''), el('b', '', bk.title),
      el('small', '', !bk.pages ? 'لم يُرفع بعد' : page[i] ? `${done(i)}% · صفحة ${page[i]}` : `${bk.pages} صفحة`), ...(admin ? [] : [el('span', 'lb-bar', line)])));
    const card = el('article', 'lb-card', main);
    card.style.setProperty('--k', bk.color || '#554fe0');
    return card;
  });

  const empty = el('p', 'lb-empty', 'لا توجد نتائج.');
  function paint() {
    const q = search.value.trim();
    const list = cards.filter((_, i) => books[i].title.includes(q));
    grid.replaceChildren(...(list.length ? list : [empty]));
  }
  search.oninput = paint;
  addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== search) { e.preventDefault(); toggle(true); }
    if (e.key === 'Escape' && !bar.hidden) toggle(false);
  });
  // لمسة بره الخانة وهي فاضية تقفلها
  addEventListener('click', e => { if (!bar.hidden && !search.value && !bar.contains(e.target) && !find.contains(e.target)) toggle(false); });
  paint();
  document.body.classList.add('lib-v2');
  document.getElementById('msg').textContent = '';
  document.getElementById('cards').before(el('div', 'lb', hero, tools, grid));
});
