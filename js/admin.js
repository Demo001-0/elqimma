const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const say = text => $('msg').textContent = text;
// textContent دايماً: أسامي الطلاب مدخلات من برّه
const el = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const ok = res => { if (res.error) throw res.error; return res; };
let books = [], students = [], opens = [];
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
  catch (e) { say(`العملية ماتمتش: ${e.message}`); }
}

// على الموبايل كل صف بيبقى كارت، فكل خانة محتاجة عنوانها
function label(id) {
  const heads = $(id).closest('table').querySelectorAll('th');
  [...$(id).rows].forEach(tr => [...tr.cells].forEach((td, i) => td.dataset.label = heads[i].textContent));
}

async function load() {
  if (db) {
    [books, students, opens] = await Promise.all([
      all(() => db.from('books').select('*').order('id')),
      all(() => db.from('students').select('*').order('created_at', { ascending: false })),
      all(() => db.from('opens').select('user_id,book_id,created_at').order('id', { ascending: false }))
    ]);
  }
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
  const file = el('input', '', { type: 'file', accept: 'application/pdf', title: 'ارفع أو غيّر ملف PDF' });
  file.onchange = () => run(() => uploadPages(b.id, file.files[0]), 'اترفع الكتاب.');
  const name = el('div', '', { className: 'bname' });
  name.append(el('img', '', { src: b.cover, alt: '' }), el('b', b.title));
  return row([name, b.pages || 'لسه مترفعش', mine.length, new Set(mine.map(o => o.user_id)).size, day(mine[0]?.created_at), file]);
}

function showStudents() {
  const q = $('search').value.trim().toLowerCase();
  $('rows').replaceChildren(...students.filter(s => `${s.full_name} ${s.phone} ${s.email}`.toLowerCase().includes(q)).map(s => {
    const mine = opens.filter(o => o.user_id === s.id);
    const btn = el('button', s.active ? 'مفعّل، إيقاف' : 'موقوف، تفعيل');
    btn.onclick = () => run(async () => ok(await db.from('students').update({ active: !s.active }).eq('id', s.id)), 'اتغيرت حالة الطالب.');
    return row([s.full_name, s.phone, s.email, day(s.created_at), mine.length,
      books.find(b => b.id === mine[0]?.book_id)?.title || '—', day(mine[0]?.created_at), btn]);
  }));
  label('rows');
}

$('search').oninput = showStudents;
$('logout').onclick = async () => { if (db) await db.auth.signOut(); location.replace('index.html'); };

(async () => {
  if (!db) {   // معاينة ببيانات تجريبية
    books = [{ title: 'الفيزياء', cover: 'assets/physics.webp' }];
    students = [{ full_name: 'طالب تجريبي', phone: '01000000000', email: 'test@example.com', created_at: Date.now(), active: true }];
  } else {
    if (!(await db.auth.getSession()).data.session) return location.replace('index.html');
    if (!(await db.rpc('is_admin')).data) return location.replace('library.html');
  }
  load().catch(e => say(`البيانات محمّلتش: ${e.message}`));
})();
