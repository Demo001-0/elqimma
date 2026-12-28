// رحلة القمّة: النقاط بتتحسب في قاعدة البيانات (supabase/17-gamification.sql)
(() => {
  if (typeof db === 'undefined' || !db) return;
  const t = (ar, en) => document.documentElement.lang === 'en' ? en : ar;
  const el = (tag, cls = '', ...kids) => { const n = document.createElement(tag); n.className = cls; n.append(...kids); return n; };
  const student = async () => { const u = (await db.auth.getSession()).data.session?.user; return u && !u.is_anonymous; };

  const levels = [[0, t('السفح', 'Foothill')], [300, t('المخيم الأول', 'First camp')], [1000, t('المنحدر', 'The slope')],
    [2500, t('المخيم العالي', 'High camp')], [5000, t('قرب القمّة', 'Near the summit')], [10000, t('القمّة', 'The summit')]];

  // القارئ: الصفحة بتتحسب لو فضلت مفتوحة قدامك 30 ثانية
  if (document.body.classList.contains('reading')) {
    let timer, n = 0;
    const wait = () => {
      clearTimeout(timer);
      if (document.hidden || !n) return;
      timer = setTimeout(async () => {
        if (!await student()) return;
        dispatchEvent(new CustomEvent('game:read', { detail: n }));
        const { data } = await db.rpc('read_page', { p_book: id, p_page: n });
        if (data !== true) return;
        const pop = el('div', 'gm-pop', t('+10 نقاط', '+10 points'));
        document.body.append(pop);
        setTimeout(() => pop.remove(), 2200);
      }, 30000);
    };
    addEventListener('reader:page', e => { n = e.detail; wait(); });
    document.addEventListener('visibilitychange', wait);
    addEventListener('DOMContentLoaded', readerGame);
    return;
  }

  // الهدف اليومي (على الجهاز ده) + المستوى والنقاط في قائمة القارئ
  async function readerGame() {
    const menu = document.querySelector('.rmenu'), burger = document.querySelector('.rm-burger');
    if (!menu || !await student()) return;
    const key = `goal-${(await db.auth.getSession()).data.session.user.id}`;
    const load = () => {
      let s = {};
      try { s = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
      const d = new Date().toLocaleDateString('en-CA');
      return s.d === d ? s : { d, pages: [], target: s.target || 10, done: false };
    };

    const rank = el('div', 'rm-rank'), text = el('span'), bar = el('progress');
    const step = (label, by) => {
      const b = el('button', '', label);
      b.type = 'button';
      b.setAttribute('aria-label', by > 0 ? t('زوّد الهدف', 'Raise the goal') : t('قلّل الهدف', 'Lower the goal'));
      b.onclick = () => { const s = load(); s.target = Math.min(50, Math.max(5, s.target + by)); save(s); };
      return b;
    };
    menu.querySelector('.rm-top').after(el('div', 'gm rm-game', rank, el('div', 'rm-goal', text, step('−', -5), step('+', 5)), bar));
    const chip = el('button', 'rm-goalchip');
    chip.type = 'button';
    chip.onclick = () => burger.click();
    burger.before(chip);

    function paint(s) {
      const n = s.pages.length;
      text.textContent = t(`هدف النهارده: ${n} من ${s.target} صفحات`, `Today’s goal: ${n} of ${s.target} pages`);
      bar.max = s.target; bar.value = Math.min(n, s.target);
      chip.textContent = `${n}/${s.target}`;
      chip.classList.toggle('done', n >= s.target);
      chip.setAttribute('aria-label', text.textContent);
    }
    function save(s) {
      if (!s.done && s.pages.length >= s.target) {
        s.done = true;
        window.qimma?.toast(t('خلّصت هدف النهارده، عاش!', 'Daily goal reached, well done!'));
      }
      try { localStorage.setItem(key, JSON.stringify(s)); } catch {}
      paint(s);
    }
    async function ranking() {
      const { data: g, error } = await db.rpc('my_game');
      if (error || !g) return;
      const at = levels.filter(l => g.points >= l[0]).length - 1, next = levels[at + 1];
      const line = el('progress');
      line.max = 1; line.value = next ? (g.points - levels[at][0]) / (next[0] - levels[at][0]) : 1;
      rank.replaceChildren(el('div', 'gm-top', el('b', '', levels[at][1]), el('span', '', t(`${g.points} نقطة`, `${g.points} points`))), line,
        el('small', '', next ? t(`فاضلك ${next[0] - g.points} نقطة وتوصل «${next[1]}»`, `${next[0] - g.points} points to “${next[1]}”`) : t('وصلت للقمّة', 'You reached the summit')));
    }

    addEventListener('game:read', ({ detail: n }) => {
      const s = load(), mark = `${id}:${n}`;
      if (!s.pages.includes(mark)) { s.pages.push(mark); save(s); }
    });
    new MutationObserver(() => { if (menu.open) { paint(load()); ranking(); } }).observe(menu, { attributeFilter: ['open'] });
    paint(load());
    ranking();
  }

  const show = async () => {
    const lb = document.querySelector('.lb');
    if (!lb || document.body.classList.contains('is-admin')) return;
    // تحت لوحة «كمّل» علشان زرار المذاكرة يفضل أول حاجة
    const place = n => { const top = lb.querySelector('.smart'); top ? top.after(n) : lb.prepend(n); };
    if (!await student()) {
      const join = Object.assign(el('a', 'gold', t('أنشئ حسابًا', 'Sign up')), { href: 'login.html?signup' });
      return place(el('div', 'gm', el('b', '', t('ابدأ رحلتك للقمّة نقاطك وشاراتك بتتحفظ بحساب.', 'Start your climb An account saves your points and badges.')), join));
    }
    const { data: g, error } = await db.rpc('my_game');
    if (error || !g) return;
    const at = levels.filter(l => g.points >= l[0]).length - 1, next = levels[at + 1];
    const share = next ? (g.points - levels[at][0]) / (next[0] - levels[at][0]) : 1;
    const progress = Math.min(1, (at + share) / (levels.length - 1));

    const hill = el('div', 'gm-hill');
    hill.innerHTML = '<svg viewBox="0 0 300 110" aria-hidden="true"><path class="rock" d="M0 110L70 60l30 18 80-64 40 40 25-12 55 68z"/><path class="way" pathLength="1" d="M8 104L70 66l30 16 80-62"/><path class="climbed" pathLength="1" d="M8 104L70 66l30 16 80-62"/><g class="me"><circle r="7"/><path d="M0 -6V-24l14 5-14 5"/></g></svg>';
    const bar = el('progress'); bar.max = 1; bar.value = share;
    const badge = (path, name, got) => {
      const i = el('i');
      i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
      return el('span', got ? 'got' : '', i, name);
    };
    place(el('div', 'gm',
      el('div', 'gm-top', el('b', '', levels[at][1]), el('span', '', t(`${g.points} نقطة`, `${g.points} points`))),
      hill, bar,
      el('small', '', next ? t(`فاضلك ${next[0] - g.points} نقطة وتوصل «${next[1]}»`, `${next[0] - g.points} points to “${next[1]}”`) : t('وصلت للقمّة', 'You reached the summit')),
      el('small', '', t(`تحدي الأسبوع: ${Math.min(g.week, 50)} من 50 صفحة`, `Weekly challenge: ${Math.min(g.week, 50)} of 50 pages`)),
      Object.assign(el('progress'), { max: 50, value: g.week }),
      el('div', 'gm-badges',
        badge('M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zm0 0v14', t('أول 100 صفحة', 'First 100 pages'), g.pages >= 100),
        badge('M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 2 2 0-3 0-5 1-7z', t('أسبوع متواصل', '7-day streak'), g.best >= 7),
        badge('M5 21V4h13l-3 4 3 4H5', t('أول كتاب', 'First book'), g.finished >= 1),
        badge('M4 20h4L19 9l-4-4L4 16zM13 7l4 4', t('صاحب ملاحظات', 'Note taker'), g.notes))));

    const line = document.querySelector('.smart-streak');
    if (line && g.streak) line.textContent = t(`أيام المذاكرة المتتالية: ${g.streak}`, `Study streak: ${g.streak} days`);

    // العلم بيطلع الجبل
    const path = hill.querySelector('.climbed'), me = hill.querySelector('.me'), length = path.getTotalLength();
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let start;
    const climb = now => {
      start ??= now;
      const k = still ? 1 : Math.min(1, (now - start) / 1600), v = progress * (1 - (1 - k) ** 3);
      const p = path.getPointAtLength(v * length);
      me.setAttribute('transform', `translate(${p.x} ${p.y})`);
      path.style.strokeDasharray = `${v} 1`;
      if (k < 1) requestAnimationFrame(climb);
    };
    requestAnimationFrame(climb);
  };
  // المكتبة ممكن تكون اترسمت قبل ما الملف ده يتحمّل
  if (document.querySelector('.lb')) show(); else addEventListener('library:painted', show, { once: true });
})();
