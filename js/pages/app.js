const ready = SUPABASE_URL.startsWith('http');   // لو المفاتيح لسه متحطتش: وضع معاينة
const db = ready ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = id => document.getElementById(id);
const demo = [['english','اللغة الإنجليزية','#5fc3a0'],['geography','الجغرافيا','#d2ae7c'],['biology','الأحياء','#a35fe0'],
  ['history','التاريخ','#c98a45'],['physics','الفيزياء','#4fc0c8'],['chemistry','الكيمياء','#7fbf6a'],['arabic','اللغة العربية','#c99a5b'],['tafsir','التفسير','#74abd9'],
  ['tawhid','التوحيد','#d98cae'],['hadith','الحديث','#d6b27e'],['fiqh','الفقه الشافعي','#7cc487'],['mirath','الميراث','#62c2bd']]
  .map(([k,title,color]) => ({title, color, cover:`assets/${k}.webp`}));

const arabic = m => /saving new user/i.test(m) ? 'تعذّر إنشاء الحساب. حاول مرة أخرى بالرقم الجديد.'
  : /Invalid login/i.test(m) ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
  : /already registered/i.test(m) ? 'هذا البريد مسجّل من قبل، سجّل الدخول.'
  : /not confirmed/i.test(m) ? 'أكّد بريدك أولًا من الرسالة التي وصلتك.'
  : /not authorized|sending .*email/i.test(m) ? 'تعذّر إرسال الرسالة. تواصل مع إدارة المنصة.'
  : /rate limit/i.test(m) ? 'محاولات كثيرة، انتظر قليلًا ثم حاول مرة أخرى.'
  : 'حدثت مشكلة. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.';

// كابتشا من عندنا: قاعدة البيانات بترسم الرقم وبتتأكد منه (supabase/08-captcha.sql)
function captcha() {
  const box = document.createElement('div');
  box.className = 'captcha su'; box.hidden = true;
  box.innerHTML = `<div class="cap-row"><svg class="cap-img" viewBox="0 0 200 60" role="img" aria-label="صورة فيها 5 أرقام"><path/></svg>
<button type="button" aria-label="رقم جديد"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg></button></div>
<label class="field"><span class="sr">اكتب الرقم الظاهر أعلاه</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/></svg><input name="captcha" placeholder="اكتب الرقم الظاهر أعلاه" inputmode="numeric" autocomplete="off" maxlength="5" dir="ltr"></label>`;
  document.querySelector('.pw').after(box);
  const input = box.querySelector('input'), path = box.querySelector('path');
  let id = null, turn = 0;
  const load = async () => {
    if (!db) return;
    const mine = ++turn;
    id = null; input.value = ''; path.setAttribute('d', '');
    const { data, error } = await db.rpc('new_captcha');
    if (mine !== turn) return;   // اتطلب رقم أحدث
    if (error) return $('msg').textContent = 'تعذّر تحميل رمز التحقق. اضغط على زر التحديث.';
    id = data.id; path.setAttribute('d', data.d);
  };
  box.querySelector('button').onclick = load;
  const solve = async () => (await db.rpc('check_captcha', { p_id: id, p_answer: input.value })).data === true ? id : null;
  return { load, solve };
}

// حساب زائر قديم لسه متسجّل على الجهاز: نخرّجه ويتعامل كزائر من غير حساب
async function currentSession() {
  const { session } = (await db.auth.getSession()).data;
  if (!session?.user.is_anonymous) return session;
  await db.auth.signOut({ scope: 'local' });
  return null;
}

async function authPage() {
  let signup = false;
  const guard = captcha();
  if (db && await currentSession()) return goHome();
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
    const { name, email, password } = Object.fromEntries(new FormData(e.target));
    $('submit').disabled = true;
    const captcha_id = signup ? await guard.solve() : undefined;
    if (signup && !captcha_id) {
      guard.load();
      $('submit').disabled = false;
      $('msg').textContent = 'الرقم غير صحيح. اكتب الرقم الجديد.';
      return $('msg').scrollIntoView({ block: 'center' });
    }
    const { data, error } = signup
      ? await db.auth.signUp({ email, password, options: { data: { full_name: name, captcha_id } } })
      : await db.auth.signInWithPassword({ email, password });
    $('submit').disabled = false;
    if (error && signup) guard.load();
    // إيميل مسجّل من قبل: Supabase بيرجّع خطأ، أو (لو تأكيد البريد مفعّل) مستخدم من غير identities
    if (signup && (/already registered/i.test(error?.message) || data?.user?.identities?.length === 0)) return offerReset(email);
    if (error) $('msg').textContent = arabic(error.message);
    else if (data.session) goHome();
    else $('msg').textContent = 'أرسلنا رسالة إلى بريدك، أكّد الحساب ثم سجّل الدخول.';
    $('msg').scrollIntoView({ block: 'nearest' });
  };
}

async function libraryPage() {
  let books = demo, preview = false, admin = false;   // preview: زائر من غير جلسة، يشوف الكتب بس
  $('logout').onclick = async () => { if (db) await db.auth.signOut(); location.replace('index.html'); };
  if (db) {
    preview = !await currentSession();
    // أي حد مش مسجّل بيدخل كزائر على طول: يتصفح ويقرا
    if (preview) {
      try { sessionStorage.setItem('guest', '1'); } catch {}
      $('logout').lastChild.textContent = 'تسجيل الدخول';
      $('logout').onclick = () => location.assign('login.html');
    }
  }
  if (db && !preview) {
    const { data: { session } } = await db.auth.getSession();
    const name = session.user.user_metadata.full_name;
    if (name) $('hello').textContent = `أهلًا ${name.split(' ')[0]}`;
    admin = (await db.rpc('is_admin')).data === true;
    if (admin) $('logout').insertAdjacentHTML('beforebegin', '<a href="iluv1.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>لوحة التحكم</a>');
    else {
      const { data: me } = await db.from('students').select('active').eq('id', session.user.id).maybeSingle();
      if (me && !me.active) return $('msg').textContent = 'حسابك موقوف. تواصل مع إدارة المنصة لتفعيله.';
    }
  }
  // الأستاذ مش طالب: من غير سؤال الشعبة ولا سجل قراءة
  document.body.classList.toggle('is-admin', admin);
  if (admin) document.querySelector('.track-chip')?.remove();
  else window.track?.ask();
  if (db) {
    const { data, error } = await db.from('books').select('*').order('id');
    // لو جدول الكتب لسه فاضي أو مش موجود، اعرض الأغلفة الثابتة
    if (error) console.error('books:', error.message);
    if (data?.length) books = data;
  }
  if (!admin) books = books.filter(b => window.track?.has(b.title) ?? true);
  if (!books.length) return $('msg').textContent = 'لا توجد كتب بعد، ستُضاف قريبًا.';
  // جاي من ضغطة على كتاب في الصفحة الرئيسية
  const want = new URLSearchParams(location.search).get('open');
  const wanted = books.find(b => b.title === want);
  const phone = matchMedia('(max-width:600px)').matches;
  $('msg').textContent = phone ? 'اختر الكتاب الذي تريد مذاكرته.' : 'اختر المادة من الرف، أو اسحب الكتاب.';
  $('stage').hidden = false;
  const book = $('book');
  let current = 0, last = '';
  try { if (!admin) last = localStorage.getItem('last'); } catch {}

  const show = i => {
    current = (i + books.length) % books.length;
    const b = books[current];
    paint(b.color);
    $('cover').src = b.cover; $('cover').alt = b.title;
    $('title').textContent = b.title;
    let at;
    try { if (!admin) at = localStorage.getItem(`page-${b.id}`); } catch {}
    $('last').textContent = [b.file_path && b.file_path === last ? 'آخر كتاب فتحته.' : '', at ? `وصلت إلى صفحة ${at}.` : ''].join(' ').trim();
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
  show(Math.max(0, books.findIndex(b => wanted ? b === wanted : b.file_path && b.file_path === last)));

  // ميلان الكتاب مع الماوس، والسحب على الهاتف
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
    if (!db) return setTimeout(() => fail('وضع المعاينة: اربط Supabase لتفتح الكتب.'), 900);
    $('open').disabled = true;
    if (!b.pages) return fail('لم يُرفع الكتاب بعد.');
    record(b);
    setTimeout(() => location.assign(`reader.html?book=${b.id}`), 700);
  };
  function record(b) {
    if (admin) return;
    try { localStorage.setItem('last', b.file_path); } catch {}
    if (!preview) db.from('opens').insert({ book_id: b.id }).then();
  }

  // الهاتف: كل كتاب في كارت لوحده، متقسمين بالأقسام
  const section = {
    'الأحياء': 'علمي', 'الفيزياء': 'علمي', 'الكيمياء': 'علمي',
    'اللغة العربية': 'علمي وأدبي', 'اللغة الإنجليزية': 'علمي وأدبي',
    'التاريخ': 'أدبي', 'الجغرافيا': 'أدبي',
    'التفسير': 'الثانوي الأزهري', 'التوحيد': 'الثانوي الأزهري', 'الحديث': 'الثانوي الأزهري',
    'الفقه الشافعي': 'الثانوي الأزهري', 'الميراث': 'الثانوي الأزهري', 'النحو': 'الثانوي الأزهري', 'الصرف': 'الثانوي الأزهري', 'البلاغة': 'الثانوي الأزهري', 'الأدب والنصوص': 'الثانوي الأزهري'
  };
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  ['علمي', 'علمي وأدبي', 'أدبي', 'الثانوي الأزهري', 'مواد أخرى'].forEach(name => {
    const mine = books.filter(b => (section[b.title] || 'مواد أخرى') === name);
    if (!mine.length) return;
    $('cards').append(make('h2', { textContent: name }));
    mine.forEach(b => {
      const card = make('button', { type: 'button', className: 'bcard' });
      let at;
      try { if (!admin) at = localStorage.getItem(`page-${b.id}`); } catch {}
      const note = make('small', { textContent: at ? `وصلت إلى صفحة ${at}.` : '' });
      note.setAttribute('role', 'status');
      card.append(make('img', { src: b.cover, alt: '', loading: 'lazy' }), make('b', { textContent: b.title }), note);
      card.onclick = () => {
        if (!db) return note.textContent = 'وضع المعاينة: اربط Supabase لتفتح الكتب.';
            if (!b.pages) return note.textContent = 'لم يُرفع الكتاب بعد.';
        record(b);
        location.assign(`reader.html?book=${b.id}`);
      };
      card.querySelector('b').dataset.book = books.indexOf(b);
      $('cards').append(card);
    });
  });
  dispatchEvent(new CustomEvent('library:ready', { detail: books }));
  // المكتبة بتترسم كلها الأول، وبعدين نفتح الكتاب المطلوب. فلو رجعت أو النقلة متمتش تلاقي كتبك قدامك
  if (wanted) {
    history.replaceState(null, '', 'library.html');   // الرجوع من الكتاب ما يفتحهوش تاني
    if (db && wanted.pages) {
      record(wanted);
      location.assign(`reader.html?book=${wanted.id}`);
    } else if (db) $('msg').textContent = 'لم يُرفع الكتاب بعد.';
  }
  addEventListener('pageshow', e => { if (e.persisted) show(current); book.classList.remove('opening'); $('open').disabled = false; });
}

function paint(color) { document.documentElement.style.setProperty('--c', color); }
document.querySelectorAll('.fan img').forEach(img => img.onpointerenter = img.onclick = () => paint(img.dataset.c));
// إعادة تعيين كلمة المرور: رابط على البريد، من غير رقم التأكيد
async function sendReset(email) {
  if (!email) return $('msg').textContent = 'اكتب بريدك أولًا.';
  if (!db) return $('msg').textContent = 'اربط Supabase أولًا.';
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: new URL('reset.html', location.href).href });
  $('msg').textContent = error ? arabic(error.message) : 'إذا كان البريد مسجّلًا، فستصلك رسالة تحتوي على رابط.';
  $('msg').scrollIntoView({ block: 'nearest' });
}
function offerReset(email) {
  const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'reset-link', textContent: 'إعادة تعيين كلمة المرور' });
  btn.onclick = () => { btn.disabled = true; sendReset(email); };
  $('msg').textContent = 'هذا البريد مسجّل من قبل. إذا نسيت كلمة المرور فأعد تعيينها.';
  $('msg').append(btn);
  $('msg').scrollIntoView({ block: 'nearest' });
}
if ($('forgot')) $('forgot').onclick = () => sendReset($('form').elements.email.value.trim());
$('form') ? authPage() : libraryPage();

// بعد الدخول: الأستاذ للوحة التحكم، والطالب لمكتبته
async function goHome() {
  location.replace((await db.rpc('is_admin')).data ? 'iluv1.html' : 'library.html');
}
