// صفحة «حسابي»: بيانات الطالب ورحلته في المنهج
(async () => {
  const main = document.getElementById('me'), en = document.documentElement.lang === 'en';
  const t = (ar, e) => en ? e : ar;
  const h = (tag, cls, ...kids) => { const el = document.createElement(tag); el.className = cls; el.append(...kids); return el; };
  const date = d => new Date(d).toLocaleDateString(en ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
  const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
  document.getElementById('logout').onclick = async () => { await db?.auth.signOut(); location.replace('index.html'); };
  const fail = () => main.replaceChildren(h('p', '', t('تعذّر تحميل حسابك. تأكد من اتصالك بالإنترنت وحدّث الصفحة.', 'Could not load your account. Check your connection and refresh.')));
  if (!db) return fail();
  const { data: { session } } = await db.auth.getSession();
  if (!session) return location.replace('login.html');
  const user = session.user, uid = user.id;
  // الأدمن مكانه لوحة التحكم، إلا لو فتح «حسابي» من جواها
  if (location.hash !== '#me' && (await db.rpc('is_admin')).data === true) return location.replace('iluv1.html');
  db.rpc('is_admin').then(({ data }) => data && document.getElementById('logout').insertAdjacentHTML('beforebegin', '<a href="iluv1.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>لوحة التحكم</a>'));
  const [me, books, study, opens] = await Promise.all([
    db.from('students').select('*').eq('id', uid).maybeSingle(),
    db.from('books').select('*').order('id'),
    db.from('study').select('*').eq('user_id', uid).order('updated_at', { ascending: false }),
    db.from('opens').select('book_id,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(1000)
  ]);
  if (books.error || study.error) return fail();
  const info = me.data || {}, meta = user.user_metadata;
  const name = info.full_name || meta.full_name || user.email || t('زائر', 'Guest');
  const rows = books.data.map(b => {
    const s = study.data.find(x => x.book_id === b.id);
    const notes = Object.entries(s?.marks || {}).filter(([k]) => /^\d+$/.test(k));
    const pct = s && b.pages ? Math.min(100, Math.round(s.page / b.pages * 100)) : 0;
    return { b, s, notes, pct, opened: (opens.data || []).filter(o => o.book_id === b.id).length };
  });
  const days = new Set([...(opens.data || []).map(o => o.created_at), ...study.data.map(s => s.updated_at)].map(d => new Date(d).toDateString()));
  const last28 = Array.from({ length: 28 }, (_, i) => new Date(Date.now() - (27 - i) * 864e5));

  const stat = (n, label) => h('span', '', h('b', '', String(n)), label);
  const link = (b, page) => `reader.html?book=${b.id}${page ? `&page=${page}` : ''}`;
  const panel = h('div', 'panel');
  const covers = h('div', 'covers');
  const pick = (r, btn) => {
    [...covers.children].forEach(c => c.setAttribute('aria-pressed', c === btn));
    const a = h('a', 'link', r.s ? t('تابع المذاكرة', 'Continue studying') : t('ابدأ المادة', 'Start this subject'));
    a.href = link(r.b);
    panel.replaceChildren(h('h3', '', r.b.title),
      h('p', '', r.s ? t(`وصلت إلى صفحة ${r.s.page} من ${r.b.pages}. علامات: ${r.notes.length}. آخر مذاكرة: ${date(r.s.updated_at)}.`,
        `Page ${r.s.page} of ${r.b.pages}. Bookmarks: ${r.notes.length}. Last studied: ${date(r.s.updated_at)}.`) : t('لم تبدأ هذه المادة بعد.', 'You have not started this subject yet.')),
      ...(r.opened ? [h('p', '', t(`عدد مرات الفتح: ${r.opened}`, `Times opened: ${r.opened}`))] : []),
      ...(r.b.pages ? [a] : [h('p', '', t('لم يُرفع الكتاب بعد.', 'This book is not uploaded yet.'))]));
  };
  rows.forEach(r => {
    // الغلاف بيتلوّن من تحت لفوق على قد ما الطالب ذاكر
    const img = () => Object.assign(document.createElement('img'), { src: r.b.cover, alt: '', loading: 'lazy' });
    const btn = h('button', 'tome', h('span', 'jacket', img(), img()), h('b', '', r.b.title), h('small', '', `${r.pct}%`));
    btn.type = 'button';
    btn.style.setProperty('--k', r.b.color); btn.style.setProperty('--p', `${r.pct}%`);
    btn.onclick = () => pick(r, btn);
    covers.append(btn);
  });
  const notes = rows.flatMap(r => r.notes.map(([page, text]) => {
    const a = h('a', 'note', h('small', '', `${r.b.title}، ${t('صفحة', 'page')} ${page}`), h('p', '', text || t('علامة بلا ملاحظة', 'Bookmark without a note')));
    a.href = link(r.b, page); a.style.setProperty('--k', r.b.color);
    return a;
  }));
  // ===== لوحة الطالب =====
  let streak = 0;
  const cursor = new Date();
  if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);   // اليوم لسه مخلصش
  while (days.has(cursor.toDateString())) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const started = rows.filter(r => r.s && r.b.pages);
  const total = started.reduce((n, r) => n + r.b.pages, 0);
  const left = started.reduce((n, r) => n + Math.max(0, r.b.pages - r.s.page), 0);
  const overall = total ? Math.round((total - left) / total * 100) : 0;

  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const card = (title, ...kids) => h('section', 'dz-card', h('h2', '', title), ...kids);
  const status = el('p', { role: 'status' });
  // الخطة وتاريخ الامتحان محفوظين في حساب الطالب، فبيظهروا على أي جهاز
  let queue = Promise.resolve();
  const save = data => queue = queue.then(async () => {
    const { error } = await db.auth.updateUser({ data });
    status.textContent = error ? t('تعذّر الحفظ، حاول مرة أخرى.', 'Could not save, try again.') : t('تم الحفظ.', 'Saved.');
  });

  const last = rows.find(r => r.b.id === study.data[0]?.book_id);
  const go = el('a', { className: 'link', href: last ? link(last.b) : 'library.html' }, last ? t('تابع المذاكرة', 'Continue studying') : t('افتح المكتبة', 'Open the library'));
  const hero = card(t('تابع من حيث توقفت', 'Pick up where you left off'),
    h('p', '', last ? t(`${last.b.title}، صفحة ${last.s.page} من ${last.b.pages}`, `${last.b.title}, page ${last.s.page} of ${last.b.pages}`) : t('اختر أول مادة وابدأ.', 'Choose your first subject.')),
    ...(last ? [el('progress', { max: 100, value: last.pct })] : []), go,
    el('a', { className: 'link', href: 'index.html#reviews' }, t('شاركنا رأيك', 'Share your opinion')));

  const count = h('p', 'dz-big');
  const exam = el('input', { type: 'date', value: meta.exam || '' });
  const paintExam = () => {
    if (!exam.value) return count.textContent = t('حدّد موعد امتحانك', 'Set your exam date');
    const n = Math.round((new Date(`${exam.value}T00:00`) - new Date().setHours(0, 0, 0, 0)) / 864e5);
    count.textContent = n < 0 ? t('الموعد فات، حدّثه', 'That date has passed') : n === 0 ? t('امتحانك اليوم، بالتوفيق!', 'Exam day, good luck!')
      : t(`باقي ${n} يوم`, `${n} days left`) + (left ? t(` · حوالي ${Math.ceil(left / n)} صفحة يوميًا`, ` · about ${Math.ceil(left / n)} pages a day`) : '');
  };
  exam.onchange = () => { paintExam(); save({ exam: exam.value }); };
  paintExam();

  let plan = Array.isArray(meta.plan) ? meta.plan : [];
  const list = el('ul', { className: 'dz-tasks' });
  const paintPlan = () => list.replaceChildren(...plan.map((task, i) => {
    const box = el('input', { type: 'checkbox', checked: !!task.done, onchange: () => { task.done = box.checked; paintPlan(); save({ plan }); } });
    const del = el('button', { type: 'button', ariaLabel: t('حذف', 'Delete'), onclick: () => { plan.splice(i, 1); paintPlan(); save({ plan }); } }, '×');
    return el('li', { className: task.done ? 'done' : '' }, el('label', {}, box, el('span', {}, task.text)), del);
  }));
  const input = el('input', { maxLength: 60, placeholder: t('مثال: الفيزياء، الفصل الأول', 'e.g. Physics, chapter 1'), ariaLabel: t('مهمة جديدة', 'New task') });
  const add = () => {
    const text = input.value.trim();
    if (!text) return;
    if (plan.length >= 15) return status.textContent = t('الحد 15 مهمة، احذف المنتهي.', 'Limit is 15 tasks. Delete finished ones.');
    plan.push({ text }); input.value = ''; paintPlan(); save({ plan });
  };
  input.onkeydown = e => { if (e.key === 'Enter') add(); };
  paintPlan();

  const clock = el('p', { className: 'dz-big', dir: 'ltr' }, '25:00');
  let timer;
  const start25 = el('button', { type: 'button', className: 'link' }, t('ابدأ التركيز', 'Start focus'));
  const stop = () => { clearInterval(timer); timer = 0; start25.textContent = t('ابدأ التركيز', 'Start focus'); };
  start25.onclick = () => {
    if (timer) { stop(); clock.textContent = '25:00'; return; }
    const end = Date.now() + 25 * 60000;
    start25.textContent = t('إيقاف', 'Stop');
    timer = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      clock.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      if (!s) { stop(); status.textContent = t('أحسنت! خذ راحة 5 دقائق.', 'Well done! Take a 5-minute break.'); }
    }, 500);
  };

  const btn = (cls, text, onclick) => el('button', { type: 'button', className: cls, onclick }, text);
  const block = (title, ...kids) => card(title, ...kids);
  const paths = {
    book: 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zm0 0v14', check: 'M5 13l4 4L19 7',
    streak: 'M4 17l6-6 4 4 6-8m-5 0h5v5', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    stack: 'M5 4h4v16H5zM10 4h4v16h-4zM16 5l3-1 3 15-3 1z', mark: 'M6 3h12v18l-6-4-6 4z',
    plan: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4', gear: 'M4 7h10m4 0h2M4 17h2m4 0h10M16 5v4M8 15v4'
  };
  const icon = key => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'ac-ico'); svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', paths[key]); svg.append(path);
    return svg;
  };
  const tile = (key, n, label) => h('div', 'ac-tile', h('i', '', icon(key)), h('div', '', h('b', '', String(n)), h('small', '', label)));
  const pass = el('input', { type: 'password', minLength: 8, autocomplete: 'new-password', ariaLabel: t('كلمة مرور جديدة', 'New password'), placeholder: t('كلمة مرور جديدة (8 حروف على الأقل)', 'New password (8+ characters)') });
  const changePass = async () => {
    if (pass.value.length < 8) return status.textContent = t('اكتب 8 حروف على الأقل.', 'Use at least 8 characters.');
    const { error } = await db.auth.updateUser({ password: pass.value });
    status.textContent = error ? t('تعذّر تغيير كلمة المرور. جرّب «نسيت كلمة المرور».', 'Could not change the password. Try “Forgot password”.') : t('تم تغيير كلمة المرور.', 'Password changed.');
    if (!error) pass.value = '';
  };

  const panels = {
    home: [block(t('ملخصك', 'Your summary'), h('div', 'ac-tiles',
        tile('book', rows.filter(r => r.s).length, t('مادة بدأتها', 'subjects started')),
        tile('check', `${overall}%`, t('إنجازك', 'progress')),
        tile('streak', streak, t('أيام متتالية', 'day streak')))),
      h('div', 'dz', hero, card(t('العد التنازلي للامتحان', 'Exam countdown'), count, exam)),
      block(t('دفتر ملاحظاتي', 'My notebook'), h('p', 'dz-big', String(notes.length)), btn('link', t('افتح الدفتر', 'Open notebook'), () => show('notes'))),
      block(t('أيام نشاطك في آخر 28 يوم', 'Active days, last 28'), h('div', 'days', ...last28.map(d => el('i', { className: days.has(d.toDateString()) ? 'on' : '', title: date(d) }))))],
    subjects: [block(t('تقدّمك في كل مادة', 'Your progress'), covers, panel)],
    notes: [block(t('دفتر ملاحظاتي', 'My notebook'), ...(notes.length ? notes : [h('p', '', t('ضع علامة على أي صفحة أثناء المذاكرة، وستجدها هنا.', 'Bookmark any page while studying and it will show up here.'))]))],
    plan: [h('div', 'dz', card(t('خطة مذاكرتي', 'My study plan'), list, input, btn('link', t('أضف', 'Add'), add)), card(t('مؤقّت التركيز', 'Focus timer'), clock, start25))],
    settings: [block(t('بيانات الحساب', 'Account details'), h('p', '', name), h('p', '', user.email || ''), h('p', '', info.phone || meta.phone || ''),
        h('p', '', t('معنا منذ ', 'Member since ') + date(user.created_at)),
        h('p', '', info.active === false ? t('الحساب موقوف، تواصل مع الإدارة.', 'Account paused. Contact the administration.') : t('الحساب مفعّل', 'Account active'))),
      ...(user.email ? [block(t('تغيير كلمة المرور', 'Change password'), pass, btn('link', t('حفظ', 'Save'), changePass))] : [])]
  };
  const content = h('div', 'ac-main');
  const nav = {};
  function show(key) {
    content.replaceChildren(...panels[key]);
    Object.entries(nav).forEach(([k, b]) => b.setAttribute('aria-pressed', k === key));
  }
  [['home', 'grid', t('لوحتي', 'Dashboard')], ['subjects', 'stack', t('موادي', 'My subjects')], ['notes', 'mark', t('دفتر ملاحظاتي', 'Notebook')],
    ['plan', 'plan', t('خطة المذاكرة', 'Study plan')], ['settings', 'gear', t('الإعدادات', 'Settings')]]
    .forEach(([key, pic, text]) => { nav[key] = btn('', text, () => show(key)); nav[key].prepend(icon(pic)); });
  const side = h('nav', 'ac-side', h('small', '', t(`أهلًا، ${name.split(' ')[0]}`, `Hi, ${name.split(' ')[0]}`)), ...Object.values(nav),
    el('a', { href: 'library.html' }, icon('book'), t('المكتبة', 'Library')),
    btn('out', t('تسجيل الخروج', 'Log out'), () => document.getElementById('logout').click()));
  db.rpc('is_admin').then(({ data }) => data && side.append(el('a', { href: 'iluv1.html' }, icon('grid'), t('لوحة الأستاذ', 'Teacher panel'))));

  const banner = h('div', 'ac-banner', h('div', 'face', name[0]),
    h('div', 'ac-name', h('h1', '', name), h('p', '', user.email || '')),
    btn('', t('إعدادات الحساب', 'Account settings'), () => show('settings')),
    el('a', { href: 'library.html' }, t('اذهب إلى المكتبة', 'Go to library')));
  main.replaceChildren(banner, h('div', 'ac-grid', side, h('div', '', status, content)));
  show('home');
  const start = Math.max(0, rows.findIndex(r => r.b.id === study.data[0]?.book_id));
  if (rows.length) pick(rows[start], covers.children[start]);
})();
