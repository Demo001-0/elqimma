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

  // ملاحظة على مكان في الصفحة: بتتحفظ مع التظليل (study.marks) من غير جداول ولا أعمدة جديدة
  const loaded = () => typeof study !== 'undefined' && !!study;
  const pins = () => loaded() ? study.marks.pins || [] : [];
  const view = document.getElementById('view');
  const stars = sheet => {
    sheet.querySelectorAll('.pin').forEach(p => p.remove());
    pins().filter(n => n.page === Number(sheet.dataset.n)).forEach(n => {
      const star = el('button', { type: 'button', className: 'pin', title: n.body, ariaLabel: t('ملاحظة', 'Note') }, '★');
      star.style.left = `${n.x / 10}%`; star.style.top = `${n.y / 10}%`;
      star.onclick = e => { e.stopPropagation(); popup(n); };
      sheet.append(star);
    });
  };
  const allStars = () => view?.querySelectorAll('.pg').forEach(stars);

  function popup(note, spot) {
    const text = el('textarea', { rows: 4, maxLength: 1000, value: note?.body || '', placeholder: t('اكتب ملاحظتك', 'Write your note') });
    const save = el('button', { type: 'button' }, t('حفظ', 'Save')), close = el('button', { type: 'button' }, t('إلغاء', 'Cancel'));
    const del = el('button', { type: 'button', hidden: !note }, t('مسح', 'Delete'));
    const info = el('p', { role: 'status' });
    const box = el('dialog', { className: 'pin-pop' }, text, info, save, close, del);
    const finish = () => { box.close(); paint(); };
    box.onkeydown = e => e.stopPropagation();
    box.onclose = () => box.remove();
    close.onclick = () => box.close();
    const store = list => { study.marks.pins = list; studyStore(); finish(); };
    save.onclick = () => {
      const body = text.value.trim();
      if (!body) return text.focus();
      if (!loaded()) return info.textContent = t('الكتاب لسه بيحمّل. حاول تاني.', 'The book is still loading. Try again.');
      if (note) { note.body = body; store(pins()); }
      else store([...pins(), { ...spot, body }]);
    };
    del.onclick = () => {
      if (confirm(t('تمسح الملاحظة دي؟', 'Delete this note?'))) store(pins().filter(n => n !== note));
    };
    document.body.append(box);
    box.showModal();
    text.focus();
  }

  const pinning = on => document.body.classList.toggle('pinning', on);
  addEventListener('notes:pin', () => {
    if (document.body.classList.contains('pen')) document.getElementById('pen')?.click();
    panel.classList.remove('open');
    pinning(true);
    window.qimma?.toast(t('المس المكان اللي عايز تكتب عنده.', 'Tap the spot for your note.'));
  });
  view?.addEventListener('click', e => {
    const sheet = e.target.closest('.pg');
    if (!document.body.classList.contains('pinning') || !sheet) return;
    e.stopPropagation();
    pinning(false);
    const r = sheet.getBoundingClientRect(), at = v => Math.max(0, Math.min(1000, Math.round(v * 1000)));
    popup(null, { page: Number(sheet.dataset.n), x: at((e.clientX - r.left) / r.width), y: at((e.clientY - r.top) / r.height) });
  }, true);
  // الصفحات بتتحمّل وتتفضّى وإنت بتقلّب، فالنجوم بتترسم مع كل صفحة
  if (view) new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(x => x.nodeName === 'CANVAS' && stars(x.parentNode))))
    .observe(view, { subtree: true, childList: true });

  const pinButton = el('button', { type: 'button', onclick: () => dispatchEvent(new Event('notes:pin')) }, t('★ ملاحظة على مكان في الصفحة', '★ Note on a spot'));
  root.prepend(el('div', { className: 'mn-row' }, pinButton));

  function paint() {
    allStars();
    shown = current();
    const page = editing?.page || draftPage || shown;
    add.textContent = editing ? t(`احفظ التعديل (صفحة ${page})`, `Save changes (page ${page})`) : t(`احفظ في صفحة ${page}`, `Save to page ${page}`);
    const here = notes.filter(n => n.page === shown);
    const starred = pins().filter(n => n.page === shown).map(n => el('li', {}, el('p', { dir: 'auto' }, `★ ${n.body}`),
      el('div', { className: 'mn-row' }, el('button', { type: 'button', onclick: () => popup(n) }, t('فتح', 'Open')))));
    const all = [...starred, ...here.map(card)];
    list.replaceChildren(...(all.length ? all : [el('li', { className: 'mn-empty' }, t('لا توجد ملاحظات في هذه الصفحة.', 'No notes on this page.'))]));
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
  let ready = loaded();
  setInterval(() => {
    if (panel.hidden || (current() === shown && ready === loaded())) return;
    ready = loaded(); paint();
  }, 400);
})();
