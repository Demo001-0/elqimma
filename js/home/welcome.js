(() => {
  const all = s => [...document.querySelectorAll(s)];
  // رحلة الطالب: 4 خطوات بالترتيب، بتبدأ من الأولى لما القسم يظهر وبتقف لما يختار بنفسه
  const tour = document.querySelector('.tour'), tabs = all('.tour-steps button'), scenes = all('.tour-scene');
  let current = 0, timer, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = i => {
    current = i;
    scenes.forEach((s, n) => s.hidden = n !== i);
    tabs.forEach((t, n) => t.setAttribute('aria-pressed', n === i));
  };
  // الرحلة موجودة في home.html بس
  if (tour) {
  tabs.forEach((t, i) => t.onclick = () => { auto = false; clearInterval(timer); tour.classList.remove('auto'); show(i); });
  show(0);
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    tour.classList.toggle('auto', auto && e.isIntersecting);
    if (!auto || !e.isIntersecting) return;
    show(current);
    timer = setInterval(() => show((current + 1) % scenes.length), 5000);
  }, { threshold: .4 }).observe(tour);
  }

  // الموقع بيفتح على الهيرو للكل، وصاحب الحساب زرار «أنشئ حسابًا» عنده بيبقى «ادخل إلى لوحتك»
  if (SUPABASE_URL.startsWith('http')) {
    const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    db.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      if (session.user.is_anonymous) return db.auth.signOut({ scope: 'local' });
      all('.signin').forEach(a => a.remove());   // مسجّل دخول بالفعل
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
