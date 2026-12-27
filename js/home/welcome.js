(() => {
  const all = s => [...document.querySelectorAll(s)];
  const tabs = all('.views button'), scenes = all('.scene');
  let current = 0, timer;
  const show = i => {
    current = i;
    scenes.forEach((s, n) => s.hidden = n !== i);
    tabs.forEach((t, n) => t.setAttribute('aria-pressed', n === i));
  };
  tabs.forEach((t, i) => t.onclick = () => { clearInterval(timer); show(i); });
  show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show((current + 1) % scenes.length), 4000);

  all('.card').forEach(f => f.onpointerenter = f.onfocus = () => document.documentElement.style.setProperty('--c', f.dataset.c));

  // صاحب الحساب يدخل على حسابه على طول، والأدمن على لوحة التحكم. الجديد والزائر يشوفوا الصفحة الرئيسية
  if (SUPABASE_URL.startsWith('http')) {
    const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    db.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      if (session.user.is_anonymous) return db.auth.signOut({ scope: 'local' });
      // index.html#reviews: الطالب جاي من «حسابي» يكتب رأيه، فيفضل هنا
      if (location.hash !== '#reviews') return location.replace((await db.rpc('is_admin')).data === true ? 'iluv1.html' : 'account.html');
      all('.card, .avatar').forEach(a => a.href = 'library.html');
      all('.join, header .link').forEach(a => { a.href = 'account.html'; a.textContent = 'ادخل إلى لوحتك'; });
    });
  }

  // عناوين الأقسام (بتظهر على الهاتف بس)
  const groups = { sci: 'علمي', 'sci art': 'علمي وأدبي', art: 'أدبي', din: 'الثانوي الأزهري' };
  let group;
  all('.card').forEach(c => {
    if (c.dataset.g === group) return;
    group = c.dataset.g;
    const h = document.createElement('h3');
    h.className = 'group'; h.dataset.g = group; h.textContent = groups[group];
    c.before(h);
  });

  // سلايدر الكتب
  const track = document.querySelector('.track'), arrows = all('.slider .nav');
  const sign = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  // عرض الكارت الواحد، وعدد الكروت اللي باينة في المرة
  const card = () => track.querySelector('.card:not([hidden])').offsetWidth + 20;
  const per = () => Math.max(1, Math.floor((track.clientWidth + 22) / card()));
  const stride = () => card() * per();
  const count = () => Math.max(1, Math.ceil(track.querySelectorAll('.card:not([hidden])').length / per()));
  const page = () => {
    const x = Math.abs(track.scrollLeft);
    return x >= track.scrollWidth - track.clientWidth - 2 && x > 2 ? count() - 1 : Math.round(x / stride());
  };
  const go = i => track.scrollTo({ left: sign() * ((i + count()) % count()) * stride() });
  const build = () => arrows.forEach(a => a.hidden = count() < 2);
  arrows.forEach(a => a.onclick = () => go(page() + (a.classList.contains('next') ? 1 : -1)));
  all('.filters button').forEach(b => b.onclick = () => {
    all('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    all('.card').forEach(c => c.hidden = b.dataset.f !== 'all' && !c.dataset.g.split(' ').includes(b.dataset.f));
    all('.group').forEach(h => h.hidden = !all('.card').some(c => !c.hidden && c.dataset.g === h.dataset.g));
    track.scrollLeft = 0;
    build();
  });
  addEventListener('resize', build);
  build();
})();
