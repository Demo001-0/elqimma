const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const say = text => $('msg').textContent = text;
const id = Number(new URLSearchParams(location.search).get('book'));
const key = `page-${id}`;
let total = 0, page = 1, zoom = 1, turn = 0, ver = 0;
let guest = false;   // الزائر بيقرا بس: من غير أدوات ولا حفظ لمكانه

const sheets = [], files = new Map();
let ratio = 600 / 848, measured = false;

// حجم الصفحة: تظهر كاملة على الشاشة، والتكبير فوق ده
function layout() {
  const view = $('view'), top = view.getBoundingClientRect().top + scrollY;
  const room = Math.max(240, innerHeight - top - document.querySelector('footer').offsetHeight - 28);
  // الديسكتوب والموبايل بالعرض: صفحة عريضة وتكمّل بالسكرول. بالطول: الصفحة كاملة على الشاشة
  const wide = innerWidth >= 1024 || innerWidth > innerHeight;   // والموبايل بالعرض كمان: الصفحة تملا الشاشة
  const width = Math.min(view.clientWidth - 16, wide ? 1000 : room * ratio) * zoom;
  for (const s of sheets) { s.style.width = `${width}px`; s.style.aspectRatio = ratio; }
}

// مفتاح الكتاب من جدول book_keys: قاعدة البيانات بترجّعه للمفعّل بس، وما بيتحفظش على الجهاز
let bookKey = null;
async function loadKey() {
  const { data } = await db.from('book_keys').select('key').eq('book_id', id).maybeSingle();
  if (!data) return false;
  const raw = Uint8Array.from(atob(data.key), c => c.charCodeAt(0));
  bookKey = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  return true;
}

// ملف الصفحة: أول 12 بايت هما الـ IV والباقي الصورة المشفّرة
async function decrypt(buffer) {
  const iv = new Uint8Array(buffer, 0, 12), sealed = new Uint8Array(buffer, 12);
  return new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, bookKey, sealed)], { type: 'image/webp' });
}

// الصفحة المشفّرة بتيجي من فولدر الموقع وتتحفظ على الجهاز مشفّرة
async function fetchPage(n) {
  const url = `books/${id}/${n}.bin?v=${ver}`;
  const store = await window.caches?.open('qimma-books').catch(() => null);
  const hit = await store?.match(url);
  if (hit) {
    try { return await decrypt(await hit.arrayBuffer()); }
    catch { await store.delete(url); }   // نسخة بايظة: نحمّلها من جديد
  }
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(res.status);
  const data = await res.arrayBuffer();
  const image = await decrypt(data);   // ما نحفظش غير اللي اتفك فعلاً
  store?.put(url, new Response(data)).catch(() => {});   // لو الجهاز مليان نكمّل عادي
  return image;
}

// الصفحة بتتحمّل لما الطالب يقرب منها بس، علشان الباندويدث
async function load(s) {
  if (!s.near || s.firstChild || s.busy) return;
  s.busy = true;
  const n = +s.dataset.n;
  try {
    let data = files.get(n);
    if (!data) {
      files.set(n, data = await fetchPage(n));
      if (files.size > 12) files.delete(files.keys().next().value);   // ما نملاش ذاكرة الهاتف
    }
    const img = await createImageBitmap(data);
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    img.close();
    if (s.near) s.append(canvas);
    if (!measured) {
      measured = true; ratio = canvas.width / canvas.height;
      layout(); go(page);
    }
    say('');
  } catch {
    say(`صفحة ${n} لم تُفتح. مرّر للأسفل ثم للأعلى لإعادة تحميلها.`);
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
  if (!guest) try { localStorage.setItem(key, n); } catch {}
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
  if (innerWidth === lastWidth) return;   // شريط المتصفح في الهاتف ما ينططش الصفحة
  lastWidth = innerWidth;
  clearTimeout(timer);
  const at = page;   // نمسك رقم الصفحة قبل ما لفّة الشاشة تحرّك الاسكرول
  timer = setTimeout(() => { layout(); go(at); }, 200);
});

(async () => {
  if (!db) return say('وضع المعاينة: يحتاج القارئ إلى Supabase وملف PDF.');
  const { data: { session } } = await db.auth.getSession();
  guest = !session || !!session.user.is_anonymous;
  if (guest) {
    document.body.classList.add('guest');
    $('view').style.setProperty('--paper', 'none');
  }
  const { data: book, error } = await db.from('books').select('*').eq('id', id).maybeSingle();
  if (error) return say('تعذّر الاتصال. تأكد من الإنترنت ثم حدّث الصفحة.');
  if (!book) return location.replace('library.html');
  document.documentElement.style.setProperty('--c', book.color);
  $('title').textContent = book.title;
  total = book.pages;
  ver = book.ver || 0;
  if (!total) return say('لم يُرفع الكتاب بعد.');
  if (!window.crypto?.subtle) return say('افتح الموقع عبر https ليفتح الكتاب.');
  if (guest) {
    say('القراءة للطلاب المسجّلين. ');
    return $('msg').append(Object.assign(document.createElement('a'), { href: 'login.html?signup', textContent: 'أنشئ حسابًا أو سجّل الدخول' }));
  }
  if (!await loadKey()) return say('الكتاب غير متاح لحسابك. لو الحساب متوقف تواصل مع الأستاذ.');
  $('done').max = $('num').max = total;
  $('total').textContent = `من ${total}`;
  let saved = 1;
  if (!guest) try { saved = +localStorage.getItem(key) || 1; } catch {}
  const resume = guest ? 1 : await studyLoad(session.user.id, saved);
  const start = Number(new URLSearchParams(location.search).get('page')) || resume;
  page = Math.min(Math.max(1, start), total);
  build();
  go(page);
  if (!guest) studyShow();
  dispatchEvent(new Event('reader:ready'));
})();

// تصعيب الحفظ والطباعة
addEventListener('contextmenu', e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && /^Key[SP]$/.test(e.code)) e.preventDefault(); });
