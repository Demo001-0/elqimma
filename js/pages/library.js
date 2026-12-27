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

  // البحث والفلترة والترتيب
  let filter = '', favs;
  try { favs = new Set(JSON.parse(read('favs')) || []); } catch { favs = new Set(); }
  const search = Object.assign(el('input'), { type: 'search', placeholder: matchMedia('(pointer:fine)').matches ? 'ابحث عن مادة (اضغط /)' : 'ابحث عن مادة', ariaLabel: 'ابحث عن مادة' });
  const sort = el('select');
  sort.ariaLabel = 'الترتيب';
  [['', 'الترتيب الأصلي'], ...(admin ? [] : [['most', 'الأكثر إنجازًا'], ['least', 'الأقل إنجازًا']]), ['name', 'الاسم']].forEach(([v, t]) => sort.append(new Option(t, v)));
  const grid = el('div', `lb-grid${read('libview') === 'list' ? ' list' : ''}`);
  const view = btn('lb-chip', 'تغيير العرض', () => keep('libview', grid.classList.toggle('list') ? 'list' : 'grid'));
  const chips = el('div', 'lb-chips');
  [['', 'الكل'], ...[...new Set(group)].map(g => [g, g]), ['fav', 'المفضلة'], ...(admin ? [] : [['now', 'قيد القراءة']])].forEach(([key, text]) => {
    const c = btn('lb-chip', text, () => { filter = key; paint(); });
    c.dataset.key = key;
    chips.append(c);
  });

  const cards = books.map((bk, i) => {
    const bar = el('i');
    bar.style.width = `${done(i)}%`;
    const fav = btn('lb-fav', '', () => {
      favs.has(bk.title) ? favs.delete(bk.title) : favs.add(bk.title);
      keep('favs', JSON.stringify([...favs]));
      paint();
    });
    fav.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
    fav.ariaLabel = `المفضلة: ${bk.title}`;
    const main = btn('lb-open', '', () => open(i));
    main.append(el('span', 'lb-cover', img(bk.cover)), el('span', 'lb-meta', el('small', '', group[i] || ''), el('b', '', bk.title),
      el('small', '', !bk.pages ? 'لم يُرفع بعد' : page[i] ? `${done(i)}% · صفحة ${page[i]}` : `${bk.pages} صفحة`), ...(admin ? [] : [el('span', 'lb-bar', bar)])));
    const card = el('article', 'lb-card', main, fav);
    card.style.setProperty('--k', bk.color || '#554fe0');
    return card;
  });

  const empty = el('p', 'lb-empty', 'لا توجد نتائج.');
  function paint() {
    const q = search.value.trim();
    let list = books.map((_, i) => i).filter(i => books[i].title.includes(q) &&
      (!filter || (filter === 'fav' ? favs.has(books[i].title) : filter === 'now' ? page[i] > 0 : group[i] === filter)));
    if (sort.value) list.sort((a, z) => sort.value === 'name' ? books[a].title.localeCompare(books[z].title, 'ar') : (done(z) - done(a)) * (sort.value === 'most' ? 1 : -1));
    cards.forEach((c, i) => c.lastChild.setAttribute('aria-pressed', favs.has(books[i].title)));
    [...chips.children].forEach(c => c.setAttribute('aria-pressed', c.dataset.key === filter));
    grid.replaceChildren(...(list.length ? list.map(i => cards[i]) : [empty]));
  }
  search.oninput = sort.onchange = paint;
  addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== search) { e.preventDefault(); search.focus(); } });
  paint();
  document.body.classList.add('lib-v2');
  document.getElementById('msg').textContent = '';
  document.getElementById('cards').before(el('div', 'lb', hero, el('div', 'lb-tools', search, sort, view), chips, grid));
});
