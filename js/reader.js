const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const say = text => $('msg').textContent = text;
const id = Number(new URLSearchParams(location.search).get('book'));
const key = `page-${id}`;
let total = 0, page = 1, zoom = 1, turn = 0;

const sheets = [], files = new Map();
let ratio = 600 / 848, measured = false;

// حجم الصفحة: تظهر كاملة على الشاشة، والتكبير فوق ده
function layout() {
  const view = $('view'), top = view.getBoundingClientRect().top + scrollY;
  const room = Math.max(240, innerHeight - top - document.querySelector('footer').offsetHeight - 28);
  const width = Math.min(view.clientWidth - 16, room * ratio) * zoom;
  for (const s of sheets) { s.style.width = `${width}px`; s.style.aspectRatio = ratio; }
}

// الصفحة بتتحمّل لما الطالب يقرب منها بس، علشان الباندويدث
async function load(s) {
  if (!s.near || s.firstChild || s.busy) return;
  s.busy = true;
  const n = +s.dataset.n;
  try {
    let data = files.get(n);
    if (!data) {
      const res = await db.storage.from('pages').download(`${id}/${n}.jpg`);
      if (res.error) throw res.error;
      files.set(n, data = res.data);
    }
    const img = await createImageBitmap(data);
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    if (s.near) s.append(canvas);
    if (!measured) {
      measured = true; ratio = img.width / img.height;
      layout(); go(page);
    }
    say('');
  } catch {
    say(`صفحة ${n} ما فتحتش. انزل واطلع تاني علشان تتحمّل.`);
  }
  s.busy = false;
}

const watcher = new IntersectionObserver(list => list.forEach(e => {
  const s = e.target;
  s.near = e.isIntersecting;
  if (s.near) setTimeout(load, 150, s);
  else s.replaceChildren();
}), { rootMargin: '150% 0px' });

function build() {
  for (let n = 1; n <= total; n++) {
    const s = document.createElement('div');
    s.className = 'pg'; s.dataset.n = n;
    sheets.push(s);
  }
  $('view').replaceChildren(...sheets);
  layout();
  sheets.forEach(s => watcher.observe(s));
}

function setPage(n) {
  page = n;
  if (document.activeElement !== $('num')) $('num').value = n;
  $('done').value = n;
  try { localStorage.setItem(key, n); } catch {}
  studyPage();
  dispatchEvent(new CustomEvent('reader:page', { detail: n }));
}

function go(n) {
  if (!sheets.length) return;
  n = Math.min(Math.max(1, Math.round(n) || 1), total);
  sheets[n - 1].scrollIntoView({ block: 'start', behavior: 'instant' });
  setPage(n);
}

// رقم الصفحة الحالية من مكان الاسكرول
let waiting = false;
addEventListener('scroll', () => {
  if (waiting || !sheets.length) return;
  waiting = true;
  requestAnimationFrame(() => {
    waiting = false;
    const line = Math.min(innerHeight * .4, sheets[0].offsetHeight * .5);
    let lo = 0, hi = total - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sheets[mid].getBoundingClientRect().bottom > line) hi = mid; else lo = mid + 1;
    }
    if (lo + 1 !== page) setPage(lo + 1);
  });
}, { passive: true });

$('num').onchange = e => { e.target.blur(); go(+e.target.value); };
const rezoom = step => { zoom = Math.min(Math.max(zoom + step, .5), 2.5); const at = page; layout(); go(at); };
$('in').onclick = () => rezoom(.25);
$('out').onclick = () => rezoom(-.25);
$('notes').onclick = () => $('study').classList.toggle('open');
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'ArrowLeft') go(page + 1);
  if (e.key === 'ArrowRight') go(page - 1);
});
let timer, lastWidth = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === lastWidth) return;   // شريط المتصفح في الموبايل ما ينططش الصفحة
  lastWidth = innerWidth;
  clearTimeout(timer);
  timer = setTimeout(() => { const at = page; layout(); go(at); }, 200);
});

(async () => {
  if (!db) return say('وضع المعاينة: القارئ محتاج Supabase وملف PDF.');
  const { data: { session } } = await db.auth.getSession();
  if (!session) return location.replace('index.html');
  const { data: book } = await db.from('books').select('*').eq('id', id).maybeSingle();
  if (!book) return location.replace('library.html');
  document.documentElement.style.setProperty('--c', book.color);
  $('title').textContent = book.title;
  total = book.pages;
  if (!total) return say('الكتاب لسه مترفعش.');
  $('done').max = $('num').max = total;
  $('total').textContent = `من ${total}`;
  let saved = 1;
  try { saved = +localStorage.getItem(key) || 1; } catch {}
  const resume = await studyLoad(session.user.id, saved);
  const start = Number(new URLSearchParams(location.search).get('page')) || resume;
  page = Math.min(Math.max(1, start), total);
  build();
  go(page);
  studyShow();
  dispatchEvent(new Event('reader:ready'));
})();

// تصعيب الحفظ والطباعة
addEventListener('contextmenu', e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && /^Key[SP]$/.test(e.code)) e.preventDefault(); });
