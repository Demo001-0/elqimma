// ملاحظات الطالب بتتحفظ على الجهاز وبتتزامن مع حسابه (js/shared/notes-sync.js)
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
  const key = `notes-${session.user.id}`;
  // بنقرا من جديد قبل كل تعديل عشان تبويب تاني ما يتمسحش شغله
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
  const write = change => {
    try { const all = change(read()); localStorage.setItem(key, JSON.stringify(all)); notes = mine(all); sync(); return true; }
    catch { fail(); return false; }
  };
  const mine = all => all.filter(n => n.book_id === book && !n.deleted);
  const insert = note => write(all => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, book_id: book, created_at: new Date().toISOString(), ...note }, ...all]);
  const update = (id, body) => write(all => all.map(n => n.id === id ? { ...n, body, synced: false } : n));
  const remove = id => write(all => all.map(n => n.id === id ? { ...n, deleted: true } : n));
  let notes = mine(read()), editing = null, draftPage = null, shown = null;

  const box = el('textarea', { rows: 3, maxLength: 1000, placeholder: t('ملاحظة جديدة', 'New note'), ariaLabel: t('ملاحظة جديدة', 'New note') });
  const add = el('button', { type: 'button', className: 'mn-save' });
  const cancel = el('button', { type: 'button', hidden: true }, t('إلغاء', 'Cancel'));
  const status = el('p', { role: 'status' });
  const list = el('ul', {});
  const heading = el('h3', {});
  root.append(el('h2', {}, t('ملاحظة جديدة', 'New note')), box, el('div', { className: 'mn-row' }, add, cancel), status, heading, list);

  const reset = () => { editing = draftPage = null; box.value = ''; cancel.hidden = true; paint(); };
  const fail = () => status.textContent = t('لم يتم الحفظ. مساحة المتصفح ممتلئة أو التخزين مقفول.', 'Not saved. Browser storage is full or blocked.');

  function card(note) {
    const edit = el('button', { type: 'button' }, t('تعديل', 'Edit'));
    const del = el('button', { type: 'button' }, t('مسح', 'Delete'));
    edit.onclick = () => { editing = note; box.value = note.body; cancel.hidden = false; paint(); box.focus(); };
    del.onclick = () => {
      // ضغطة تانية للتأكيد
      if (!del.dataset.sure) {
        del.dataset.sure = 1; del.textContent = t('تأكيد المسح', 'Confirm delete');
        return setTimeout(() => { delete del.dataset.sure; del.textContent = t('مسح', 'Delete'); }, 3000);
      }
      if (!remove(note.id)) return;
      if (editing?.id === note.id) reset(); else paint();
    };
    return el('li', {}, el('p', { dir: 'auto' }, note.body), el('div', { className: 'mn-row' }, edit, del));
  }

  const pins = () => notes.filter(n => n.x != null);
  const view = document.getElementById('view');
  const stars = sheet => {
    sheet.querySelectorAll('.pin').forEach(p => p.remove());
    if (!sheet.querySelector('canvas')) return;   // النجمة بتترسم بعد ما الصفحة تتحمّل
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
    const finish = ok => { if (!ok) return info.textContent = status.textContent; box.close(); paint(); };
    box.onkeydown = e => e.stopPropagation();
    box.onclose = () => box.remove();
    close.onclick = () => box.close();
    save.onclick = () => {
      const body = text.value.trim();
      if (!body) return text.focus();
      finish(note ? update(note.id, body) : insert({ ...spot, body }));
    };
    del.onclick = () => {
      if (confirm(t('تمسح الملاحظة دي؟', 'Delete this note?'))) finish(remove(note.id));
    };
    document.body.append(box);
    box.showModal();
    text.focus();
  }

  // كل ملاحظات الكتاب مرتبة بالصفحة، والضغطة بتودّيك للصفحة
  addEventListener('notes:list', () => {
    const pop = el('dialog', { className: 'toc notes-list' });
    const head = el('div', { className: 'rm-top' }, el('b', {}, t('ملحوظاتي', 'My notes')),
      el('button', { type: 'button', className: 'rm-close', ariaLabel: t('إغلاق', 'Close'), onclick: () => pop.close() }, '✕'));
    const rows = [...notes].sort((a, b) => a.page - b.page).map(n => el('button', {
      type: 'button', className: 'toc-row',
      onclick: () => { pop.close(); if (n.x != null) showPins(true); go(n.page); }
    }, el('span', { dir: 'auto' }, `${n.x != null ? '★ ' : ''}${n.body}`), el('small', {}, t(`صفحة ${n.page}`, `Page ${n.page}`))));
    pop.append(head, ...(rows.length ? rows : [el('p', {}, t('لسه مفيش ملاحظات في الكتاب ده.', 'No notes in this book yet.'))]));
    pop.onclick = e => { if (e.target === pop) pop.close(); };
    pop.onkeydown = e => e.stopPropagation();
    pop.onclose = () => pop.remove();
    document.body.append(pop);
    pop.showModal();
  });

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

  // زرار العين في الهيدر: بيخفي النجوم ويظهرها، والاختيار بيتحفظ على الجهاز
  const eye = el('button', { type: 'button', className: 'pins-toggle' });
  eye.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/><path class="slash" d="M4 4l16 16"/></svg>';
  const showPins = (on, save = true) => {
    document.body.classList.toggle('hide-pins', !on);
    eye.setAttribute('aria-pressed', String(on));
    eye.title = on ? t('إخفاء النجوم', 'Hide stars') : t('إظهار النجوم', 'Show stars');
    eye.setAttribute('aria-label', eye.title);
    if (save) try { localStorage.setItem('pins-hidden', on ? '' : '1'); } catch {}
  };
  let hidden = false;
  try { hidden = localStorage.getItem('pins-hidden') === '1'; } catch {}
  showPins(!hidden, false);
  eye.onclick = () => {
    showPins(document.body.classList.contains('hide-pins'));
    window.qimma?.toast(eye.getAttribute('aria-pressed') === 'true' ? t('النجوم ظاهرة.', 'Stars shown.') : t('النجوم مخفية.', 'Stars hidden.'));
  };
  document.querySelector('body.reading > header h1')?.after(eye);
  // لو بيضيف ملاحظة جديدة نظهر النجوم، علشان يشوف اللي كتبها
  addEventListener('notes:pin', () => showPins(true));

  const pinButton = el('button', { type: 'button', onclick: () => dispatchEvent(new Event('notes:pin')) }, t('★ ملاحظة على مكان في الصفحة', '★ Note on a spot'));
  status.before(el('div', { className: 'mn-row mn-spot' }, pinButton));

  function paint() {
    allStars();
    shown = current();
    const page = editing?.page || draftPage || shown;
    add.textContent = editing ? t(`احفظ التعديل (صفحة ${page})`, `Save changes (page ${page})`) : t(`احفظ في صفحة ${page}`, `Save to page ${page}`);
    const here = notes.filter(n => n.page === shown && n.x == null);
    const starred = pins().filter(n => n.page === shown).map(n => el('li', {}, el('p', { dir: 'auto' }, `★ ${n.body}`),
      el('div', { className: 'mn-row' }, el('button', { type: 'button', onclick: () => popup(n) }, t('فتح', 'Open')))));
    const all = [...starred, ...here.map(card)];
    heading.textContent = t(`ملاحظات صفحة ${shown}`, `Notes on page ${shown}`) + (all.length ? ` (${all.length})` : '');
    list.replaceChildren(...(all.length ? all : [el('li', { className: 'mn-empty' }, t('لا توجد ملاحظات في هذه الصفحة.', 'No notes on this page.'))]));
  }

  // الملاحظة تفضل مربوطة بالصفحة اللي بدأ يكتب فيها
  box.oninput = () => { if (!editing) { draftPage = box.value ? draftPage || current() : null; paint(); } };
  box.onkeydown = e => e.stopPropagation();
  cancel.onclick = reset;
  add.onclick = () => {
    const body = box.value.trim();
    if (!body) return box.focus();
    status.textContent = '';
    if (editing ? update(editing.id, body) : insert({ page: draftPage || current(), body })) reset();
  };

  // بعد المزامنة نعيد رسم القائمة والنجوم
  async function sync() {
    const ok = await window.syncNotes(api, session.user.id);
    notes = mine(read());
    paint();
    status.textContent = ok ? t('ملاحظاتك محفوظة في حسابك.', 'Your notes are saved to your account.')
      : t('محفوظة على الجهاز، وهتترفع لحسابك لما الاتصال يرجع.', 'Saved on this device. It will upload when you reconnect.');
  }
  addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  paint();
  sync();
  setInterval(() => {
    if (!panel.hidden && current() !== shown) paint();
  }, 400);
})();
