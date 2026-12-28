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
    const flip = () => keep('libview', grid.classList.toggle('list') ? 'list' : 'grid');
    document.startViewTransition ? document.startViewTransition(flip) : flip();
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
    // البحث يتجاهل الهمزات والتشكيل والتاء المربوطة: «احياء» تلاقي «الأحياء»
    const plain = s => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const list = cards.filter((_, i) => plain(books[i].title).includes(plain(q)));
    // طالب الأزهر: كل مجموعة مواد تحت عنوانها
    const groups = admin ? [] : window.track?.groups() || [];
    let items = list;
    if (groups.length) {
      const left = new Set(list);
      const section = (name, found) => found.length ? [el('h2', 'lb-head', name), ...found] : [];
      items = groups.flatMap(([name, titles]) => section(name, titles.flatMap(t => {
        const c = cards[books.findIndex(b => b.title === t)];
        return left.delete(c) ? [c] : [];
      })));
      items.push(...section('مواد أخرى', [...left]));
    }
    grid.classList.toggle('grouped', groups.length > 0);
    grid.replaceChildren(...(items.length ? items : [empty]));
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) list.forEach((c, i) => c.animate(
      [{ opacity: 0, translate: '0 30px', scale: .9 }, { opacity: 1, translate: '0 0', scale: 1 }],
      { duration: 500, delay: Math.min(i, 10) * 70, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' }));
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

  // اللوحة الذكية: تقدّمك، أيام المذاكرة، وإيه اللي تذاكره دلوقتي
  let smart = '';
  const ready = books.map((b, i) => i).filter(i => books[i].pages);
  if (!admin && ready.length) {
    const en = document.documentElement.lang === 'en', t = (a, e) => en ? e : a;
    const total = Math.round(ready.reduce((s, i) => s + done(i), 0) / ready.length);
    let streak = {};
    try { streak = JSON.parse(read('streak')) || {}; } catch {}
    const recent = [0, 1].map(n => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA'));
    const days = recent.includes(streak.d) ? streak.n : 0;
    const last = ready.find(i => books[i].id === lastId);
    const weak = ready.filter(i => i !== last && done(i) < 100).sort((a, b) => done(a) - done(b))[0];
    const hour = new Date().getHours();
    const ring = el('div', 'smart-ring', `${total}%`);
    const acts = el('div', 'smart-acts');
    if (last !== undefined) acts.append(btn('', t(`كمّل ${books[last].title}`, `Continue ${books[last].title}`), () => open(last)));
    if (weak !== undefined) acts.append(btn('', t(`محتاجة اهتمام: ${books[weak].title}`, `Needs attention: ${books[weak].title}`), () => open(weak)));
    smart = el('div', 'smart', ring, el('div', '',
      el('h2', '', hour < 12 ? t('صباح الخير، يلا نبدأ', 'Good morning') : t('مساء الخير، جاهز للمذاكرة؟', 'Good evening')),
      el('p', 'smart-streak', days ? t(`أيام المذاكرة المتتالية: ${days}`, `Study streak: ${days} days`) : t('افتح كتاب النهارده وابدأ سلسلة أيامك.', 'Open a book today to start a streak.'))), acts);
    requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty('--v', total)));
  }
  document.getElementById('msg').textContent = '';
  document.getElementById('cards').before(el('div', 'lb', smart, hero, tools, grid));
  dispatchEvent(new Event('library:painted'));
});
