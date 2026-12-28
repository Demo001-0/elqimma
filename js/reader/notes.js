// ملاحظات الطالب: كل ملاحظة صف لوحدها في جدول student_notes
(async () => {
  const root = document.getElementById('mynotes'), panel = document.getElementById('study'), num = document.getElementById('num');
  const params = new URLSearchParams(location.search), book = params.get('book');
  if (!root || !book || !SUPABASE_URL.startsWith('http')) return;
  const en = document.documentElement.lang === 'en', t = (ar, e) => en ? e : ar;
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const api = window.db || supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data: { session } } = await api.auth.getSession();
  if (!session) return root.append(el('p', {}, t('سجّل الدخول لتكتب ملاحظاتك.', 'Sign in to write notes.')));

  const current = () => Number(num.value) || Number(params.get('page')) || 1;
  let notes = [], editing = null, draftPage = null, shown = null;

  const box = el('textarea', { rows: 3, maxLength: 1000, placeholder: t('ملاحظة جديدة', 'New note'), ariaLabel: t('ملاحظة جديدة', 'New note') });
  const add = el('button', { type: 'button', className: 'mn-save' });
  const cancel = el('button', { type: 'button', hidden: true }, t('إلغاء', 'Cancel'));
  const status = el('p', { role: 'status' });
  const list = el('ul', {});
  root.append(box, el('div', { className: 'mn-row' }, add, cancel), status, list);

  const reset = () => { editing = draftPage = null; box.value = ''; cancel.hidden = true; paint(); };
  const fail = () => status.textContent = t('لم يتم الحفظ. تأكد من الإنترنت وحاول مرة أخرى.', 'Not saved. Check your connection and try again.');

  function card(note) {
    const edit = el('button', { type: 'button' }, t('تعديل', 'Edit'));
    const del = el('button', { type: 'button' }, t('مسح', 'Delete'));
    edit.onclick = () => { editing = note; box.value = note.body; cancel.hidden = false; paint(); box.focus(); };
    del.onclick = async () => {
      // ضغطة تانية للتأكيد
      if (!del.dataset.sure) {
        del.dataset.sure = 1; del.textContent = t('تأكيد المسح', 'Confirm delete');
        return setTimeout(() => { delete del.dataset.sure; del.textContent = t('مسح', 'Delete'); }, 3000);
      }
      del.disabled = true;
      const { error } = await api.from('student_notes').delete().eq('id', note.id);
      if (error) { del.disabled = false; return fail(); }
      notes = notes.filter(n => n !== note);
      if (editing === note) reset(); else paint();
    };
    return el('li', {}, el('p', { dir: 'auto' }, note.body), el('div', { className: 'mn-row' }, edit, del));
  }

  function paint() {
    shown = current();
    const page = editing?.page || draftPage || shown;
    add.textContent = editing ? t(`احفظ التعديل (صفحة ${page})`, `Save changes (page ${page})`) : t(`احفظ في صفحة ${page}`, `Save to page ${page}`);
    const here = notes.filter(n => n.page === shown);
    list.replaceChildren(...(here.length ? here.map(card) : [el('li', { className: 'mn-empty' }, t('لا توجد ملاحظات في هذه الصفحة.', 'No notes on this page.'))]));
  }

  // الملاحظة تفضل مربوطة بالصفحة اللي بدأ يكتب فيها
  box.oninput = () => { if (!editing) { draftPage = box.value ? draftPage || current() : null; paint(); } };
  box.onkeydown = e => e.stopPropagation();
  cancel.onclick = reset;
  add.onclick = async () => {
    const body = box.value.trim();
    if (!body) return box.focus();
    add.disabled = true; status.textContent = '';
    const table = api.from('student_notes');
    const { data, error } = await (editing ? table.update({ body }).eq('id', editing.id)
      : table.insert({ book_id: book, page: draftPage || current(), body })).select().single();
    add.disabled = false;
    if (error) return fail();
    if (editing) editing.body = data.body; else notes.unshift(data);
    reset();
  };

  const { data, error } = await api.from('student_notes').select('*').eq('book_id', book).eq('user_id', session.user.id).order('created_at', { ascending: false });
  if (error) status.textContent = t('تعذّر تحميل ملاحظاتك. حدّث الصفحة.', 'Could not load your notes. Refresh the page.');
  notes = data || [];
  paint();
  setInterval(() => { if (!panel.hidden && current() !== shown) paint(); }, 400);
})();
