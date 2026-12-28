// تقييم النجوم للكتاب المعروض في المكتبة
(async () => {
  const stage = document.getElementById('stage'), open = document.getElementById('open');
  if (!stage || !open || !SUPABASE_URL.startsWith('http')) return;
  const en = document.documentElement.lang === 'en', t = (ar, e) => en ? e : ar;
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const img = kind => el('img', { src: `assets/game/star-${kind}.webp`, alt: '' });
  const star = () => el('span', { className: 'rt-star' }, img('empty'), img('full'));
  const fill = (stars, value) => stars.forEach((s, i) => s.querySelector('img:last-child').style.clipPath = `inset(0 ${en ? 100 - Math.max(0, Math.min(1, value - i)) * 100 : 0}% 0 ${en ? 0 : 100 - Math.max(0, Math.min(1, value - i)) * 100}%)`);

  const api = window.db || supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data: { session } } = await api.auth.getSession();
  const [books, summary, own] = await Promise.all([
    api.from('books').select('id,title,cover'),
    api.rpc('book_ratings_summary'),
    session ? api.from('book_ratings').select('book_id,stars').eq('user_id', session.user.id) : { data: [] }
  ]);
  if (books.error || summary.error || own.error) return console.warn('ratings:', books.error || summary.error || own.error);
  let stats = summary.data;
  const mine = new Map(own.data.map(r => [String(r.book_id), r.stars]));

  const avg = [1, 2, 3, 4, 5].map(star);
  const text = el('small', {});
  const buttons = [1, 2, 3, 4, 5].map(n => el('button', { type: 'button', ariaLabel: t(`قيّم ${n} من 5`, `Rate ${n} of 5`) }, star()));
  const picks = buttons.map(b => b.firstChild);
  const status = el('small', { role: 'status' });
  const box = el('div', { className: 'rt', hidden: true },
    el('div', { className: 'rt-row rt-avg' }, ...avg, text),
    el('div', { className: 'rt-row' }, el('small', {}, t('تقييمك', 'Your rating')), ...buttons), status);
  open.before(box);

  let id = null, busy = false;
  // بنعرف الكتاب من الغلاف، ولو مفيش فمن الاسم
  function current() {
    const src = document.getElementById('cover')?.getAttribute('src'), name = document.getElementById('title')?.textContent.trim();
    const book = books.data.find(b => b.cover === src) || books.data.find(b => b.title === name);
    return book ? String(book.id) : null;
  }
  function paint() {
    box.hidden = !id;
    const s = stats.find(x => x.book_id === id);
    fill(avg, s ? Number(s.average) : 0);
    text.textContent = s ? t(`${s.average} من 5 (${s.total} تقييم)`, `${s.average} of 5 (${s.total} ratings)`) : t('لسه مفيش تقييمات', 'No ratings yet');
    fill(picks, mine.get(id) || 0);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', mine.get(id) === i + 1));
  }
  const refresh = () => { const next = current(); if (next !== id) { id = next; status.textContent = ''; paint(); } };

  buttons.forEach((b, i) => {
    b.onkeydown = e => e.stopPropagation();
    b.onpointerenter = () => session && fill(picks, i + 1);
    b.onpointerleave = () => fill(picks, mine.get(id) || 0);
    b.onclick = async () => {
      if (!session) return status.textContent = t('سجّل الدخول عشان تقيّم.', 'Sign in to rate.');
      if (busy) return;
      busy = true;
      const book = id;
      const { error } = await api.from('book_ratings').upsert({ user_id: session.user.id, book_id: book, stars: i + 1 }, { onConflict: 'user_id,book_id' });
      busy = false;
      if (error) return status.textContent = t('لم يتم الحفظ، حاول مرة أخرى.', 'Not saved, try again.');
      mine.set(book, i + 1);
      const again = await api.rpc('book_ratings_summary');
      if (!again.error) stats = again.data;
      paint();
      if (book === id) status.textContent = t('تم حفظ تقييمك.', 'Rating saved.');
    };
  });

  new MutationObserver(refresh).observe(stage, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src'] });
  refresh();
})();
