// رحلة القمّة: الكوينز (اسمها points في قاعدة البيانات) بتتحسب هناك (supabase/17-gamification.sql)
(() => {
  if (typeof db === 'undefined' || !db) return;
  const t = (ar, en) => document.documentElement.lang === 'en' ? en : ar;
  const el = (tag, cls = '', ...kids) => { const n = document.createElement(tag); n.className = cls; n.append(...kids); return n; };
  const student = async () => { const u = (await db.auth.getSession()).data.session?.user; return u && !u.is_anonymous; };

  const levels = [[0, t('السفح', 'Foothill')], [300, t('المخيم الأول', 'First camp')], [1000, t('المنحدر', 'The slope')],
    [2500, t('المخيم العالي', 'High camp')], [5000, t('قرب القمّة', 'Near the summit')], [10000, t('القمّة', 'The summit')]];

  const coin = () => Object.assign(el('img', 'gm-coin'), { src: 'assets/game/coin.webp', alt: t('كوين', 'coins') });
  const coins = n => el('span', 'gm-coins', String(n), coin());

  // الميداليات: نفس الصور في كارت المكتبة وفي شرح اللعبة
  const badge = (path, name, got) => {
    const i = el('i');
    i.innerHTML = path ? `<img src="assets/game/medal-blank.webp" alt=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
      : '<img src="assets/game/medal.webp" alt="">';
    return el('span', got ? 'got' : '', i, name);
  };
  const medals = [
    ['', t('أول 100 صفحة', 'First 100 pages'), g => g.pages >= 100],
    ['M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 2 2 0-3 0-5 1-7z', t('Streak 7 أيام', '7-day streak'), g => g.best >= 7],
    ['M5 21V4h13l-3 4 3 4H5', t('أول كتاب', 'First book'), g => g.finished >= 1],
    ['M4 20h4L19 9l-4-4L4 16zM13 7l4 4', t('صاحب ملاحظات', 'Note taker'), g => g.notes]];

  const rankName = i => `Level ${i + 1} · ${levels[i][1]}`;

  let ready;   // الكتاب اتفتح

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
        const pop = el('div', 'gm-pop', '+10', coin());
        document.body.append(pop);
        setTimeout(() => pop.remove(), 2200);
      }, 30000);
    };
    addEventListener('reader:page', e => { n = e.detail; wait(); });
    document.addEventListener('visibilitychange', wait);
    ready = new Promise(done => addEventListener('reader:ready', done, { once: true }));
    addEventListener('DOMContentLoaded', readerGame);
    return;
  }

  // الهدف اليومي (على الجهاز ده) + المستوى والكوينز في قائمة القارئ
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

    intro(menu, ready);
    const rank = el('div', 'rm-rank'), text = el('span'), bar = el('progress');
    const step = (label, by) => {
      const b = el('button', '', label);
      b.type = 'button';
      b.setAttribute('aria-label', by > 0 ? t('كبّر المهمة', 'Make the quest bigger') : t('صغّر المهمة', 'Make the quest smaller'));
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
      text.textContent = t(`مهمة اليوم: ${n} من ${s.target} صفحات`, `Daily quest: ${n} of ${s.target} pages`);
      bar.max = s.target; bar.value = Math.min(n, s.target);
      chip.textContent = `${n}/${s.target}`;
      chip.classList.toggle('done', n >= s.target);
      chip.setAttribute('aria-label', text.textContent);
    }
    function save(s) {
      if (!s.done && s.pages.length >= s.target) {
        s.done = true;
        const pop = el('dialog', 'gm-chest');
        pop.innerHTML = '<div class="shine"></div><div class="box"><img class="open" src="assets/game/chest-open.webp" alt=""><img class="closed" src="assets/game/chest.webp" alt=""></div>';
        const ok = el('button', 'gold', t('كمّل', 'Keep going'));
        ok.type = 'button'; ok.onclick = () => pop.close();
        pop.append(el('b', '', t('المهمة خلصت، عاش!', 'Quest complete, well done!')), ok);
        pop.onclose = () => pop.remove();
        menu.close();
        document.body.append(pop);
        pop.showModal();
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
      rank.replaceChildren(el('div', 'gm-top', el('b', '', rankName(at)), coins(g.points)), line,
        el('small', '', next ? t(`فاضلك ${next[0] - g.points} كوين وتطلع Level ${at + 2}`, `${next[0] - g.points} coins to Level ${at + 2}`) : t('Max Level! وصلت للقمّة', 'Max level! You reached the summit')));
    }

    addEventListener('game:read', ({ detail: n }) => {
      const s = load(), mark = `${id}:${n}`;
      if (!s.pages.includes(mark)) { s.pages.push(mark); save(s); }
    });
    new MutationObserver(() => { if (menu.open) { paint(load()); ranking(); } }).observe(menu, { attributeFilter: ['open'] });
    paint(load());
    ranking();
  }

  // شرح اللعبة: بيظهر أول مرة الطالب يفتح كتاب، ويتفتح تاني من قائمة القارئ
  async function intro(menu, ready) {
    const seen = `gm-intro-${(await db.auth.getSession()).data.session.user.id}`;
    function open() {
      if (document.querySelector('.gm-intro')) return;
      const pop = el('dialog', 'gm-intro');
      const hero = Object.assign(el('img'), { src: 'assets/game/climber.webp', alt: '' });
      const point = (title, body) => el('li', '', el('b', '', title), el('span', '', body));
      const list = el('ul', '',
        point(t('اطلع الجبل', 'Climb the mountain'), t(`كل كوين بيقربك من Level جديد، من «${levels[0][1]}» لحد «${levels.at(-1)[1]}».`, `Every coin takes you to the next level, from “${levels[0][1]}” to “${levels.at(-1)[1]}”.`)),
        point(t('خلّص مهمة اليوم', 'Finish the daily quest'), t('10 صفحات، وتقدر تغيّرها من القائمة. خلّصها وافتح صندوق الجوائز.', '10 pages, adjustable from the menu. Finish it to open the loot chest.')),
        point(t('افتح الإنجازات', 'Unlock achievements'), t('كل Achievement ليه ميدالية، وكمان تشالنج 50 صفحة كل أسبوع.', 'Each achievement has its own medal, plus a weekly 50-page challenge.')));
      // صور الإنجازات زي ما هتظهر للطالب لما يحققها
      const [climb, goal, win] = list.children;
      climb.prepend(Object.assign(coin(), { className: 'gm-prize', alt: '' }));
      goal.prepend(Object.assign(el('img', 'gm-prize'), { src: 'assets/game/chest-open.webp', alt: '' }));
      win.append(el('div', 'gm-badges', ...medals.map(([path, name]) => badge(path, name, true))));
      const ok = el('button', 'gold', t('يلا نلعب', 'Let’s play'));
      ok.type = 'button'; ok.onclick = () => pop.close();
      pop.append(hero, el('h2', '', t('مذاكرتك بقت لعبة', 'Your studying is now a game')), list,
        el('small', '', t('تقدر ترجع للشرح ده في أي وقت من القائمة.', 'You can reopen this any time from the menu.')), ok);
      pop.onclose = () => { try { localStorage.setItem(seen, '1'); } catch {} pop.remove(); };
      document.body.append(pop);
      pop.tabIndex = -1;
      pop.showModal();
      pop.focus();
      pop.scrollTop = 0;
    }

    // زرار في قائمة القارئ
    const label = t('المذاكرة بقت لعبة؟', 'Studying is a game now?');
    const item = el('button', 'rm-item');
    item.type = 'button';
    item.dataset.label = label;
    item.setAttribute('aria-label', label);
    item.innerHTML = '<svg class="rm-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3m-5 4v4m-4 2h8"/></svg>';
    item.onclick = open;
    menu.querySelectorAll('.rm-list')[1].prepend(item);

    await ready;
    try { if (localStorage.getItem(seen)) return; } catch {}
    // لو فيه نافذة تانية مفتوحة (زي الدعاء) نستنى لما تتقفل
    const wait = () => document.querySelector('dialog[open]') ? setTimeout(wait, 500) : open();
    setTimeout(wait, 600);
  }

  // صفحة «حسابي»: رصيد الكوينز صغير جوه اللوحة الزرقا
  async function wallet(me) {
    if (!await student() || (await db.rpc('is_admin')).data === true) return;
    const { data: g, error } = await db.rpc('my_game');
    if (error || !g) return;
    const at = levels.filter(l => g.points >= l[0]).length - 1;
    const chip = el('p', 'gm-wallet', coins(g.points), el('span', '', rankName(at)));
    // account.js ممكن يكون لسه بيرسم اللوحة
    const put = () => { const name = me.querySelector('.ac-name'); name?.append(chip); return !!name; };
    if (!put()) new MutationObserver((_, seen) => put() && seen.disconnect()).observe(me, { childList: true });
  }

  const show = async () => {
    const lb = document.querySelector('.lb');
    if (!lb || document.body.classList.contains('is-admin')) return;
    // تحت لوحة «كمّل» علشان زرار المذاكرة يفضل أول حاجة
    const place = n => { const top = lb.querySelector('.smart'); top ? top.after(n) : lb.prepend(n); };
    if (!await student()) {
      const join = Object.assign(el('a', 'gold', t('أنشئ حسابًا', 'Sign up')), { href: 'login.html?signup' });
      return place(el('div', 'gm', el('b', '', t('ابدأ رحلتك للقمّة كوينزك وشاراتك بتتحفظ بحساب.', 'Start your climb An account saves your coins and badges.')), join));
    }
    const { data: g, error } = await db.rpc('my_game');
    if (error || !g) return;
    const at = levels.filter(l => g.points >= l[0]).length - 1, next = levels[at + 1];
    const share = next ? (g.points - levels[at][0]) / (next[0] - levels[at][0]) : 1;
    const progress = Math.min(1, (at + share) / (levels.length - 1));

    const hill = el('div', 'gm-hill');
    const img = (name, x, y, w, h, cls = '') => `<image class="${cls}" href="assets/game/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    hill.innerHTML = `<svg viewBox="300 -70 750 760" aria-hidden="true">${img('cloud', 310, 90, 210, 130, 'cloud')}${img('mountain', 0, 0, 1344, 756)}
      ${img('flag-pole', 640, -15, 130, 115, 'flag')}<path class="climbed" pathLength="1" d="M450 648L520 603L600 574L690 548L760 515L785 488L755 455L690 430L610 414L575 392L595 366L660 344L740 325L800 295L808 262L770 215L715 165L670 132L622 136"/>
      <g class="me"><g class="bob">${img('climber', -70, -168, 140, 180)}</g></g>${img('cloud', 850, 190, 170, 105, 'cloud two')}</svg>`;
    const bar = el('progress'); bar.max = 1; bar.value = share;
    place(el('div', 'gm',
      el('div', 'gm-top', el('b', '', rankName(at)), coins(g.points)),
      hill, bar,
      el('small', '', next ? t(`فاضلك ${next[0] - g.points} كوين وتطلع Level ${at + 2}`, `${next[0] - g.points} coins to Level ${at + 2}`) : t('Max Level! وصلت للقمّة', 'Max level! You reached the summit')),
      el('small', '', t(`تشالنج الأسبوع: ${Math.min(g.week, 50)} من 50 صفحة`, `Weekly challenge: ${Math.min(g.week, 50)} of 50 pages`)),
      Object.assign(el('progress'), { max: 50, value: g.week }),
      el('div', 'gm-badges', ...medals.map(([path, name, got]) => badge(path, name, got(g))))));

    const line = document.querySelector('.smart-streak');
    if (line && g.streak) line.textContent = t(`Streak: ${g.streak} يوم`, `Study streak: ${g.streak} days`);

    // العلم بيطلع الجبل
    const path = hill.querySelector('.climbed'), me = hill.querySelector('.me'), length = path.getTotalLength();
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let start;
    const climb = now => {
      start ??= now;
      const k = still ? 1 : Math.min(1, (now - start) / 3200), v = progress * (1 - (1 - k) ** 3);
      const p = path.getPointAtLength(v * length);
      const ahead = path.getPointAtLength(Math.min(length, v * length + 8));
      me.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${k < 1 && ahead.x < p.x ? -1 : 1} 1)`);
      hill.classList.toggle('walking', k < 1);
      path.style.strokeDasharray = `${v} 1`;
      if (k < 1) requestAnimationFrame(climb);
    };
    requestAnimationFrame(climb);
  };
  const me = document.getElementById('me');
  if (me) return wallet(me);
  // المكتبة ممكن تكون اترسمت قبل ما الملف ده يتحمّل
  if (document.querySelector('.lb')) show(); else addEventListener('library:painted', show, { once: true });
})();
