const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const say = text => $('msg').textContent = text;
// textContent دايماً: أسامي الطلاب مدخلات من برّه
const el = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const ok = res => { if (res.error) throw res.error; return res; };
let books = [], students = [], opens = [], reviews = [], noReviews = false, isAdmin = false;
const day = v => v ? new Date(v).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'ar-EG') : '—';

// Supabase بيرجّع ١٠٠٠ صف في المرة
async function all(query) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data } = ok(await query().range(from, from + 999));
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

async function run(job, done) {
  say('لحظة…');
  try { await job(); await load(); say(done); }
  catch (e) { say(`لم تتم العملية: ${e.message}`); }
}

// على الهاتف كل صف بيبقى كارت، فكل خانة محتاجة عنوانها
function label(id) {
  const heads = $(id).closest('table').querySelectorAll('th');
  [...$(id).rows].forEach(tr => [...tr.cells].forEach((td, i) => td.dataset.label = heads[i].textContent));
}

async function load() {
  if (db && isAdmin) {
    [books, students, opens] = await Promise.all([
      all(() => db.from('books').select('*').order('id')),
      all(() => db.from('students').select('*').order('created_at', { ascending: false })),
      all(() => db.from('opens').select('user_id,book_id,created_at').order('id', { ascending: false }))
    ]);
    // حساب الأدمن مش طالب: ما يظهرش في الجدول ولا يتحسب في الأرقام
    const me = (await db.auth.getSession()).data.session.user.id;
    students = students.filter(s => s.id !== me);
    opens = opens.filter(o => o.user_id !== me);
  }
  if (db && isAdmin) {
    try { reviews = await all(() => db.from('reviews').select('*').order('created_at', { ascending: false })); noReviews = false; }
    catch { noReviews = true; }
  }
  showReviews();
  showWeek();
  $('stats').replaceChildren(...[['الطلاب', students.length], ['الحسابات المفعّلة', students.filter(s => s.active).length],
    ['الكتب', books.length], ['مرات فتح الكتب', opens.length]].map(([title, n]) => {
      const card = el('div', '', { className: 'stat' });
      card.append(el('b', n), el('span', title));
      return card;
    }));
  $('list').replaceChildren(...books.map(bookRow));
  label('list');
  showStudents();
}

const row = cells => {
  const tr = el('tr');
  tr.append(...cells.map(c => { const td = el('td'); td.append(c instanceof Node ? c : String(c ?? '')); return td; }));
  return tr;
};

function bookRow(b) {
  const mine = opens.filter(o => o.book_id === b.id);   // الأحدث الأول
  const name = el('div', '', { className: 'bname' });
  name.append(el('img', '', { src: b.cover, alt: '' }), el('b', b.title));
  return row([name, b.pages || 'لم يُرفع بعد', mine.length, new Set(mine.map(o => o.user_id)).size, day(mine[0]?.created_at), `بأداة التشفير، رقم ${b.id}`,
    el('button', b.toc ? 'تعديل الفهرس' : 'إضافة فهرس', { type: 'button', onclick: () => editToc(b) })]);
}

// فهرس الكتاب: سطر لكل درس، رقم الصفحة وبعده العنوان
function editToc(b) {
  const pop = el('dialog', '', { className: 'toc-edit' });
  const text = el('textarea', '', { rows: 12, value: b.toc || '', placeholder: '5 الوحدة الأولى' });
  const save = el('button', 'حفظ الفهرس', { type: 'button', className: 'gold', onclick: () => { pop.close(); run(async () => ok(await db.from('books').update({ toc: text.value.trim() }).eq('id', b.id)), 'تم حفظ الفهرس.'); } });
  pop.style.cssText = 'width:min(92vw,480px);padding:16px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:16px';
  text.style.cssText = 'width:100%;box-sizing:border-box;margin:10px 0;font:inherit;color:var(--text);background:var(--bg)';
  pop.append(el('b', b.title), el('p', 'اكتب كل درس في سطر: رقم الصفحة في القارئ ثم العنوان.'), text, save,
    el('button', 'إلغاء', { type: 'button', onclick: () => pop.close() }));
  pop.onclose = () => pop.remove();
  document.body.append(pop);
  pop.showModal();
}

function showReviews() {
  $('pending').textContent = reviews.filter(r => r.status === 'pending').length || '';
  const items = reviews.filter(r => r.status === $('rvFilter').value).map(r => {
    const card = el('div', '', { className: 'rv-item' });
    const action = (text, job, done, ask) => el('button', text, { type: 'button', onclick: () => { if (!ask || confirm(ask)) run(async () => ok(await job()), done); } });
    const set = status => () => db.from('reviews').update({ status }).eq('id', r.id);
    card.append(el('b', r.name), el('span', ` ${'★'.repeat(r.rating)} · ${day(r.created_at)}`), el('p', r.body));
    if (r.status !== 'approved') card.append(action('نشر', set('approved'), 'تم نشر الرأي.'));
    if (r.status !== 'rejected') card.append(action(r.status === 'approved' ? 'إخفاء' : 'رفض', set('rejected'), 'تم رفض الرأي.'));
    card.append(action('حذف', () => db.from('reviews').delete().eq('id', r.id), 'تم حذف الرأي.', 'حذف هذا الرأي نهائيًا؟'));
    return card;
  });
  $('rvList').replaceChildren(...(items.length ? items : [el('p', noReviews ? 'شغّل ملف supabase/10-reviews.sql أولًا.' : 'لا توجد آراء هنا.')]));
}

// اسم يوم قصير عشان السبع أعمدة يدخلوا في شاشة الموبايل
const dayName = d => document.documentElement.lang === 'en'
  ? d.toLocaleDateString('en-US', { weekday: 'short' })
  : d.toLocaleDateString('ar-EG', { weekday: 'long' }).replace(/^ال/, '');

function showWeek() {
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const counts = days.map(d => opens.filter(o => new Date(o.created_at).toDateString() === d.toDateString()).length);
  const max = Math.max(1, ...counts);
  $('week').replaceChildren(...days.map((d, i) => {
    const col = el('div'), bar = el('i');
    bar.style.height = `${counts[i] / max * 110}px`;
    col.append(el('b', counts[i]), bar, el('span', dayName(d)));
    return col;
  }));
}

const found = () => {
  const q = $('search').value.trim().toLowerCase(), state = $('state').value;
  return students.filter(s => `${s.full_name} ${s.email}`.toLowerCase().includes(q) && (!state || String(s.active) === state));
};

function showStudents() {
  $('rows').replaceChildren(...found().map(s => {
    const mine = opens.filter(o => o.user_id === s.id);
    const btn = el('button', s.active ? 'مفعّل، إيقاف' : 'موقوف، تفعيل');
    btn.onclick = () => run(async () => ok(await db.from('students').update({ active: !s.active }).eq('id', s.id)), 'تم تغيير حالة الطالب.');
    const pass = el('button', 'باسورد جديد');
    pass.onclick = () => {
      const p = prompt(`كلمة مرور جديدة لـ ${s.full_name || s.email} (8 حروف على الأقل)`);
      if (p === null) return;
      if (p.length < 8) return alert('كلمة المرور لازم تكون 8 حروف على الأقل.');
      run(async () => ok(await db.rpc('admin_set_password', { p_user: s.id, p_password: p })), 'تم تغيير كلمة المرور. ابعتها للطالب.');
    };
    const actions = el('span');
    actions.append(btn, ' ', pass);
    return row([s.full_name, s.email, day(s.created_at), mine.length,
      books.find(b => b.id === mine[0]?.book_id)?.title || '—', day(mine[0]?.created_at), actions]);
  }));
  label('rows');
}

$('search').oninput = $('state').onchange = showStudents;
$('rvFilter').onchange = showReviews;
document.querySelectorAll('[data-tab]').forEach(tab => tab.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach(t => t.setAttribute('aria-pressed', t === tab));
  document.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== tab.dataset.tab);
});
// الطباعة من المتصفح بتطلّع العربي مظبوط، ومنها «حفظ بصيغة PDF»
$('pdf').onclick = () => {
  const list = [...found()].sort((a, b) => String(a.full_name ?? '').localeCompare(String(b.full_name ?? ''), 'ar'));
  const report = el('div', '', { id: 'report', dir: 'rtl' });
  const table = el('table'), head = el('thead'), body = el('tbody'), top = el('tr');
  top.append(...['م', 'الاسم', 'البريد الإلكتروني', 'تاريخ التسجيل', 'الحالة'].map(t => el('th', t)));
  head.append(top);
  body.append(...list.map((s, i) => {
    const tr = row([i + 1, s.full_name, s.email, day(s.created_at), s.active ? 'مفعّل' : 'موقوف']);
    tr.cells[2].dir = 'ltr';
    return tr;
  }));
  table.append(head, body);
  report.append(el('h1', 'منصة القمّة: قائمة الطلاب'), el('p', `العدد: ${list.length} · التاريخ: ${day(Date.now())}`), table);
  $('report')?.remove();
  document.body.append(report);
  const title = document.title;
  document.title = `طلاب القمة ${new Date().toISOString().slice(0, 10)}`;   // اسم ملف الـ PDF
  addEventListener('afterprint', () => { document.title = title; report.remove(); }, { once: true });
  print();
};
$('logout').onclick = async () => { if (db) await db.auth.signOut(); location.replace('index.html'); };

(async () => {
  if (!db) {   // معاينة ببيانات تجريبية
    books = [{ title: 'الفيزياء', cover: 'assets/physics.webp' }];
    students = [{ full_name: 'طالب تجريبي', email: 'test@example.com', created_at: Date.now(), active: true }];
  } else {
    // الصفحة تفتح للجميع، والبيانات للأستاذ بس
    isAdmin = !!(await db.auth.getSession()).data.session && (await db.rpc('is_admin')).data === true;
  }
  load().catch(e => say(`تعذّر تحميل البيانات: ${e.message}`));
})();
