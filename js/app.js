const ready = SUPABASE_URL.startsWith('http');   // لو المفاتيح لسه متحطتش: وضع معاينة
const db = ready ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const demo = [['english','اللغة الإنجليزية','#5fc3a0'],['geography','الجغرافيا','#d2ae7c'],['biology','الأحياء','#a35fe0'],
  ['history','التاريخ','#c98a45'],['physics','الفيزياء','#4fc0c8'],['chemistry','الكيمياء','#7fbf6a'],['arabic','اللغة العربية','#c99a5b'],['tafsir','التفسير','#74abd9'],
  ['tawhid','التوحيد','#d98cae'],['hadith','الحديث','#d6b27e'],['fiqh','الفقه الشافعي','#7cc487'],['mirath','الميراث','#62c2bd']]
  .map(([k,title,color]) => ({title, color, cover:`assets/${k}.webp`}));

const arabic = m => /saving new user/i.test(m) ? 'ما قدرناش نعمل الحساب. جرّب تاني بالرقم الجديد.'
  : /Invalid login/i.test(m) ? 'البريد أو كلمة السر غلط.'
  : /already registered/i.test(m) ? 'البريد ده متسجل قبل كده، سجّل دخول.'
  : /not confirmed/i.test(m) ? 'أكّد بريدك الأول من الرسالة اللي وصلتك.'
  : /rate limit/i.test(m) ? 'محاولات كتير، استنى شوية وجرّب تاني.'
  : 'حصلت مشكلة. اتأكد من النت وجرّب تاني.';

// كابتشا من عندنا: قاعدة البيانات بترسم الرقم وبتتأكد منه (supabase/8-captcha.sql)
function captcha() {
  const box = document.createElement('div');
  box.className = 'captcha su'; box.hidden = true;
  box.innerHTML = `<div class="cap-row"><svg class="cap-img" viewBox="0 0 200 60" role="img" aria-label="صورة فيها 5 أرقام"><path/></svg>
<button type="button" aria-label="رقم جديد"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg></button></div>
<label class="field"><span class="sr">اكتب الرقم اللي فوق</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/></svg><input name="captcha" placeholder="اكتب الرقم اللي فوق" inputmode="numeric" autocomplete="off" maxlength="5" dir="ltr"></label>`;
  document.querySelector('.pw').after(box);
  const input = box.querySelector('input'), path = box.querySelector('path');
  let id = null, turn = 0;
  const load = async () => {
    if (!db) return;
    const mine = ++turn;
    id = null; input.value = ''; path.setAttribute('d', '');
    const { data, error } = await db.rpc('new_captcha');
    if (mine !== turn) return;   // اتطلب رقم أحدث
    if (error) return $('msg').textContent = 'الكابتشا ما حمّلتش. دوس على زرار التحديث.';
    id = data.id; path.setAttribute('d', data.d);
  };
  box.querySelector('button').onclick = load;
  const solve = async () => (await db.rpc('check_captcha', { p_id: id, p_answer: input.value })).data === true ? id : null;
  return { load, solve };
}

async function authPage() {
  let signup = false;
  const guard = captcha();
  if (db && (await db.auth.getSession()).data.session) return location.replace('library.html');
  document.querySelectorAll('[data-mode]').forEach(tab => tab.onclick = () => {
    signup = tab.dataset.mode === 'signup';
    document.body.classList.toggle('signing', signup);
    $('form').elements.password.autocomplete = signup ? 'new-password' : 'current-password';
    document.querySelectorAll('.su').forEach(el => { el.hidden = !signup; el.querySelector('input').required = signup; });
    $('submit').textContent = signup ? 'إنشاء الحساب' : 'دخول';
    $('msg').textContent = '';
    if (signup) guard.load();
  });
  if (location.search === '?signup') document.querySelector('[data-mode=signup]').click();
  $('form').onsubmit = async e => {
    e.preventDefault();
    if (!db) return location.assign('library.html');
    const { name, phone, email, password } = Object.fromEntries(new FormData(e.target));
    $('submit').disabled = true;
    const captcha_id = signup ? await guard.solve() : undefined;
    if (signup && !captcha_id) {
      guard.load();
      $('submit').disabled = false;
      return $('msg').textContent = 'الرقم غلط. اكتب الرقم الجديد.';
    }
    const { data, error } = signup
      ? await db.auth.signUp({ email, password, options: { data: { full_name: name, phone, captcha_id } } })
      : await db.auth.signInWithPassword({ email, password });
    $('submit').disabled = false;
    if (error && signup) guard.load();
    if (error) $('msg').textContent = arabic(error.message);
    else if (data.session) location.replace('library.html');
    else $('msg').textContent = 'بعتنالك رسالة على بريدك، أكّد الحساب وبعدين سجّل دخول.';
  };
}

async function libraryPage() {
  let books = demo, preview = false;   // preview: زائر من غير جلسة، يشوف الكتب بس
  $('logout').onclick = async () => { if (db) await db.auth.signOut(); location.replace('index.html'); };
  if (db) {
    const { data: { session } } = await db.auth.getSession();
    preview = !session && location.search === '?guest';
    if (!session && !preview) return location.replace('index.html');
  }
  if (db && !preview) {
    const { data: { session } } = await db.auth.getSession();
    const name = session.user.user_metadata.full_name;
    if (name) $('hello').textContent = `أهلاً يا ${name.split(' ')[0]}`;
    const { data: admin } = await db.rpc('is_admin');
    if (admin) $('logout').insertAdjacentHTML('beforebegin', '<a href="iluv1.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>لوحة التحكم</a>');
    else {
      const { data: me } = await db.from('students').select('active').eq('id', session.user.id).maybeSingle();
      if (me && !me.active) return $('msg').textContent = 'حسابك موقوف. كلّم إدارة المنصة علشان تفعّله.';
    }
    const { data, error } = await db.from('books').select('*').order('id');
    // لو جدول الكتب لسه فاضي أو مش موجود، اعرض الأغلفة الثابتة
    if (error) console.error('books:', error.message);
    if (data?.length) books = data;
  }
  if (!books.length) return $('msg').textContent = 'لسه مفيش كتب، هتنزل قريب.';
  const phone = matchMedia('(max-width:600px)').matches;
  $('msg').textContent = phone ? 'اختار الكتاب اللي عايز تذاكره.' : 'اختار المادة من الرف، أو اسحب الكتاب.';
  $('stage').hidden = false;
  const book = $('book');
  let current = 0, last = '';
  try { last = localStorage.getItem('last'); } catch {}

  const show = i => {
    current = (i + books.length) % books.length;
    const b = books[current];
    paint(b.color);
    $('cover').src = b.cover; $('cover').alt = b.title;
    $('title').textContent = b.title;
    let at;
    try { at = localStorage.getItem(`page-${b.id}`); } catch {}
    $('last').textContent = [b.file_path && b.file_path === last ? 'آخر كتاب فتحته.' : '', at ? `وصلت لصفحة ${at}.` : ''].join(' ').trim();
    [...$('shelf').children].forEach((t, n) => t.setAttribute('aria-pressed', n === current));
    book.classList.remove('turn', 'opening'); void book.offsetWidth; book.classList.add('turn');
  };
  books.forEach((b, i) => {
    const t = document.createElement('button');
    t.innerHTML = '<img alt="">';
    t.firstChild.src = b.cover;
    t.setAttribute('aria-label', b.title);
    t.style.setProperty('--own', b.color);
    t.onclick = () => show(i);
    $('shelf').append(t);
  });
  show(Math.max(0, books.findIndex(b => b.file_path && b.file_path === last)));

  // ميلان الكتاب مع الماوس، والسحب على الموبايل
  const zone = $('zone');
  let startX = null;
  zone.onpointermove = e => {
    if (e.pointerType !== 'mouse') return;
    const r = zone.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    book.style.setProperty('--ry', `${x * 30}deg`);
    book.style.setProperty('--rx', `${-y * 16}deg`);
  };
  zone.onpointerleave = () => book.removeAttribute('style');
  zone.onpointerdown = e => startX = e.clientX;
  zone.onpointerup = e => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) show(current + Math.sign(dx));
  };
  addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(current + 1);
    if (e.key === 'ArrowRight') show(current - 1);
  });

  $('open').onclick = async () => {
    const b = books[current];
    book.classList.remove('turn'); book.classList.add('opening');
    const fail = text => { book.classList.remove('opening'); $('open').disabled = false; $('msg').textContent = text; };
    if (!db) return setTimeout(() => fail('وضع المعاينة: اربط Supabase علشان الكتب تفتح.'), 900);
    if (preview) return location.assign('login.html?signup');
    $('open').disabled = true;
    if (!b.pages) return fail('الكتاب لسه مترفعش.');
    record(b);
    setTimeout(() => location.assign(`reader.html?book=${b.id}`), 700);
  };
  function record(b) {
    try { localStorage.setItem('last', b.file_path); } catch {}
    db.from('opens').insert({ book_id: b.id }).then();
  }

  // الموبايل: كل كتاب في كارت لوحده، متقسمين بالأقسام
  const section = {
    'الأحياء': 'علمي', 'الفيزياء': 'علمي', 'الكيمياء': 'علمي',
    'اللغة العربية': 'علمي وأدبي', 'اللغة الإنجليزية': 'علمي وأدبي',
    'التاريخ': 'أدبي', 'الجغرافيا': 'أدبي',
    'التفسير': 'الثانوي الأزهري', 'التوحيد': 'الثانوي الأزهري', 'الحديث': 'الثانوي الأزهري',
    'الفقه الشافعي': 'الثانوي الأزهري', 'الميراث': 'الثانوي الأزهري'
  };
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  ['علمي', 'علمي وأدبي', 'أدبي', 'الثانوي الأزهري', 'مواد تانية'].forEach(name => {
    const mine = books.filter(b => (section[b.title] || 'مواد تانية') === name);
    if (!mine.length) return;
    $('cards').append(make('h2', { textContent: name }));
    mine.forEach(b => {
      const card = make('button', { type: 'button', className: 'bcard' });
      let at;
      try { at = localStorage.getItem(`page-${b.id}`); } catch {}
      const note = make('small', { textContent: at ? `وصلت لصفحة ${at}.` : '' });
      note.setAttribute('role', 'status');
      card.append(make('img', { src: b.cover, alt: '', loading: 'lazy' }), make('b', { textContent: b.title }), note);
      card.onclick = () => {
        if (!db) return note.textContent = 'وضع المعاينة: اربط Supabase علشان الكتب تفتح.';
        if (preview) return location.assign('login.html?signup');
        if (!b.pages) return note.textContent = 'الكتاب لسه مترفعش.';
        record(b);
        location.assign(`reader.html?book=${b.id}`);
      };
      $('cards').append(card);
    });
  });
  addEventListener('pageshow', e => { if (e.persisted) show(current); book.classList.remove('opening'); $('open').disabled = false; });
}

function paint(color) { document.documentElement.style.setProperty('--c', color); }
document.querySelectorAll('.fan img').forEach(img => img.onpointerenter = img.onclick = () => paint(img.dataset.c));
if ($('forgot')) $('forgot').onclick = async () => {
  const email = $('form').elements.email.value.trim();
  if (!email) return $('msg').textContent = 'اكتب بريدك الأول.';
  if (!db) return $('msg').textContent = 'اربط Supabase الأول.';
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: new URL('reset.html', location.href).href });
  $('msg').textContent = error ? arabic(error.message) : 'لو البريد متسجل، هتوصلك رسالة فيها رابط.';
};
$('form') ? authPage() : libraryPage();
