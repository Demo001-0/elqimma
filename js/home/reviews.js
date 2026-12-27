(async () => {
  const box = document.getElementById('reviews');
  if (!box || !SUPABASE_URL.startsWith('http')) return;
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const { data, error } = await db.from('reviews').select('name,body,rating').eq('status', 'approved').order('created_at', { ascending: false }).limit(9);
  if (error) return;   // الجدول لسه متعملش: القسم يفضل مخفي
  box.hidden = false;
  if (location.hash === '#reviews') setTimeout(() => box.scrollIntoView(), 300);
  const list = box.querySelector('.rv-list');
  list.replaceChildren(...data.map(r => {
    const card = make('figure', {});
    card.append(make('div', { className: 'rv-stars', textContent: '★'.repeat(r.rating), ariaLabel: `${r.rating} من 5` }),
      make('blockquote', { textContent: r.body }), make('figcaption', { textContent: r.name }));
    return card;
  }));
  if (!data.length) list.append(make('p', { textContent: 'كن أول من يشارك رأيه.' }));

  const form = box.querySelector('form'), note = form.querySelector('[role=status]');
  const user = (await db.auth.getSession()).data.session?.user;
  const guest = !user || user.is_anonymous;
  form.querySelector('.rv-name').hidden = !guest;
  form.hidden = false;
  let mine = guest ? null : (await db.from('reviews').select('id,body,rating,status').eq('user_id', user.id).maybeSingle()).data;
  if (mine) {
    form.body.value = mine.body; form.rating.value = mine.rating;
    note.textContent = { pending: 'رأيك قيد المراجعة.', approved: 'رأيك منشور. أي تعديل سيعود للمراجعة.', rejected: 'لم يُنشر رأيك. يمكنك تعديله وإرساله من جديد.' }[mine.status];
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const btn = form.querySelector('button'), row = { body: form.body.value.trim(), rating: +form.rating.value };
    if (row.body.length < 10) return void (note.textContent = 'اكتب 10 حروف على الأقل.');
    btn.disabled = true;
    // الزائر مش مسموح له يقرا رأيه قبل الموافقة، فبنبعت من غير select
    const res = guest ? await db.from('reviews').insert({ ...row, name: form.author.value.trim() || 'زائر' })
      : await (mine ? db.from('reviews').update(row).eq('id', mine.id) : db.from('reviews').insert(row)).select('id').single();
    btn.disabled = false;
    if (res.error) return void (note.textContent = 'تعذّر الإرسال، حاول مرة أخرى.');
    if (guest) form.reset(); else mine = res.data;
    note.textContent = 'وصلنا رأيك، وسيظهر بعد المراجعة.';
  };
})();
