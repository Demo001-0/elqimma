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
  db.rpc('is_admin').then(({ data }) => data && document.getElementById('logout').insertAdjacentHTML('beforebegin', '<a href="iluv1.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>لوحة التحكم</a>'));
  const [me, books, study, opens] = await Promise.all([
    db.from('students').select('*').eq('id', uid).maybeSingle(),
    db.from('books').select('*').order('id'),
    db.from('study').select('*').eq('user_id', uid).order('updated_at', { ascending: false }),
    db.from('opens').select('book_id,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(1000)
  ]);
  if (books.error || study.error) return fail();
  const info = me.data || {}, meta = user.user_metadata;
  const name = info.full_name || meta.full_name || user.email;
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
  main.replaceChildren(
    h('div', 'who', h('div', 'face', name[0]), h('div', '', h('h1', '', name),
      h('p', '', user.email), h('p', '', info.phone || meta.phone || ''),
      h('p', '', t('معنا منذ ', 'Member since ') + date(user.created_at)),
      h('p', '', info.active === false ? t('الحساب موقوف، تواصل مع الإدارة.', 'Account paused. Contact the administration.') : t('الحساب مفعّل', 'Account active')))),
    h('div', 'sum', stat(rows.filter(r => r.s).length, t('مادة بدأتها', 'subjects started')),
      stat(notes.length, t('علامة وملاحظة', 'bookmarks and notes')),
      stat(last28.filter(d => days.has(d.toDateString())).length, t('يوم نشاط في آخر 4 أسابيع', 'active days in the last 4 weeks'))),
    h('h2', '', t('تقدّمك في كل مادة', 'Your progress in each subject')), covers, panel,
    h('h2', '', t('أيام نشاطك', 'Your active days')),
    h('div', 'days', ...last28.map(d => { const i = h('i', days.has(d.toDateString()) ? 'on' : ''); i.title = date(d); return i; })),
    h('p', '', t('آخر 28 يوم', 'Last 28 days')),
    h('h2', '', t('دفتر ملاحظاتك', 'Your notebook')),
    ...(notes.length ? notes : [h('p', '', t('ضع علامة على أي صفحة أثناء المذاكرة، وستجدها هنا.', 'Bookmark any page while studying and it will show up here.'))])
  );
  const start = Math.max(0, rows.findIndex(r => r.b.id === study.data[0]?.book_id));
  if (rows.length) pick(rows[start], covers.children[start]);
})();
