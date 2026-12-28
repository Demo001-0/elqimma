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

  // صاحب الحساب يدخل على حسابه على طول، والأدمن على لوحة التحكم. الجديد والزائر يشوفوا الصفحة الرئيسية
  if (SUPABASE_URL.startsWith('http')) {
    const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    db.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      if (session.user.is_anonymous) return db.auth.signOut({ scope: 'local' });
      // index.html#reviews: الطالب جاي من «حسابي» يكتب رأيه، فيفضل هنا
      if (location.hash !== '#reviews') return location.replace((await db.rpc('is_admin')).data === true ? 'iluv1.html' : 'account.html');
      all('#guest').forEach(b => b.remove());   // صاحب الحساب مش محتاج دخول الزائر
      all('.card, .avatar').forEach(a => a.href = 'library.html');
      all('.join, header .link').forEach(a => { a.href = 'account.html'; a.textContent = 'ادخل إلى لوحتك'; });
    });
  }

  // فلاتر الأقسام (الكاروسيل في ring.js بيتبني من الكروت الظاهرة)
  all('.filters button').forEach(b => b.onclick = () => {
    all('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    all('.card').forEach(c => c.hidden = b.dataset.f !== 'all' && !c.dataset.g.split(' ').includes(b.dataset.f));
  });
})();
