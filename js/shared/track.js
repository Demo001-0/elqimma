// أول دخول: ثانوي عام ولا أزهري، وبعدين الشعبة. الاختيار بيتحفظ على الجهاز وبيحدد المواد
(() => {
  const langs = ['اللغة العربية', 'اللغة الإنجليزية'];
  const subjects = {
    sci: ['الأحياء', 'الفيزياء', 'الكيمياء', ...langs],
    art: ['التاريخ', 'الجغرافيا', ...langs],
  };
  // الأزهري: مواد الشعبة، وبعدها الشرعية والعربية (مشتركة بين علمي وأدبي)
  const azhShared = [
    ['المواد الشرعية', ['الحديث', 'التوحيد', 'التفسير', 'الفقه الشافعي', 'الميراث']],
    ['المواد العربية', ['الأدب والنصوص', 'البلاغة', 'الصرف', 'النحو']]
  ];
  const azhar = {
    sci: [['المواد العلمية', ['الفيزياء', 'الكيمياء', 'الأحياء', 'اللغة الإنجليزية']], ...azhShared],
    art: [['المواد الأدبية', ['التاريخ', 'الجغرافيا', 'اللغة الإنجليزية']], ...azhShared]
  };
  const titles = groups => groups.flatMap(g => g[1]);
  const known = [...Object.values(subjects).flat(), ...titles(azhShared)];
  const names = { gen: 'ثانوي عام', azh: 'ثانوي أزهري', sci: 'علمي', art: 'أدبي' };
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  // الزائر (مش عامل دخول) بيشوف كل المواد ومابيتسألش عن شعبته
  const user = () => {
    try {
      const key = Object.keys(localStorage).find(k => /^sb-.+-auth-token$/.test(k));
      const u = key && JSON.parse(localStorage.getItem(key))?.user;
      return u && !u.is_anonymous ? u : null;
    } catch { return null; }
  };
  const me = user();
  const member = () => !!me;
  // الاختيار تبع الحساب مش الجهاز: كل حساب جديد بيتسأل، واللي اختار قبل كده يلاقي شعبته على أي جهاز
  const valid = p => ['gen', 'azh'].includes(p?.type) && ['sci', 'art'].includes(p?.branch);
  let local;
  try { local = JSON.parse(localStorage.getItem('track')); } catch {}
  let pick = null;
  if (me) pick = [me.user_metadata?.track, local?.uid === me.id && local].find(valid) || null;
  const groups = pick?.type === 'azh' ? azhar[pick.branch] : [];
  const mine = pick && (pick.type === 'azh' ? titles(groups) : subjects[pick.branch]);
  // المكتبة بتسأل هنا. أي مادة جديدة مش في القوايم بتظهر للكل
  window.track = {
    label: () => pick ? `${names[pick.type]}، ${names[pick.branch]}` : '',
    change: () => open(true),
    groups: () => groups,
    has: title => !mine || !known.includes(title) || mine.includes(title),
    ask: () => { if (!pick && member()) open(false); }   // بتفتح النافذة لو لسه ما اختارش
  };

  const icon = d => `<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`;
  const option = (value, title, hint, d) => `<button type="button" data-v="${value}">${icon(d)}<b>${title}</b><small>${hint}</small></button>`;

  function open(canClose) {
    const box = document.createElement('dialog');
    box.className = 'track-pop';
    let type;
    const step = (n, title, options) => {
      box.innerHTML = `<div class="logo"></div><div class="track-dots" data-n="${n}"><i></i><i></i></div>
        <h2>${title}</h2><div class="track-options">${options}</div>
        ${n === 2 ? '<button type="button" class="track-back">رجوع</button>' : canClose ? '<button type="button" class="track-back">إغلاق</button>' : ''}`;
      const back = box.querySelector('.track-back');
      if (back) back.onclick = () => n === 2 ? first() : box.close();
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => n === 1 ? second(b.dataset.v) : save(b.dataset.v));
    };
    const first = () => step(1, 'ماذا تدرس؟',
      option('gen', names.gen, 'مدارس التربية والتعليم', 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6') +
      option('azh', names.azh, 'المعاهد الأزهرية', 'M4 21V11c0-4 4-5 8-8 4 3 8 4 8 8v10zM9 21v-5a3 3 0 0 1 6 0v5'));
    const second = v => {
      type = v;
      step(2, 'وما شعبتك؟',
        option('sci', names.sci, 'علوم ومعامل', 'M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.4 2h11.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7.5 15h9') +
        option('art', names.art, 'آداب', 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zm0 0v14'));
    };
    const save = async branch => {
      box.querySelectorAll('button').forEach(b => b.disabled = true);
      try { localStorage.setItem('track', JSON.stringify({ type, branch, uid: me.id })); } catch { return box.close(); }
      // نسخة على الحساب نفسه. لو النت قطع، نسخة الجهاز تكفي
      try { await supabase.createClient(SUPABASE_URL, SUPABASE_KEY).auth.updateUser({ data: { track: { type, branch } } }); } catch {}
      location.reload();
    };
    let closable = canClose;
    box.addEventListener('cancel', e => { if (!closable) e.preventDefault(); });
    box.onclose = () => box.remove();
    first();
    document.body.append(box);
    box.tabIndex = -1;
    box.showModal();
    box.focus();   // من غير ما أول كارت يبان كأنه متحدد
  }

  // الصفحة الرئيسية: نشيل اللي مش بتاعه (قبل ما السلايدر يتبني)
  if (pick && $('.track')) {
    all('.track .card').forEach(c => {
      const g = c.dataset.g.split(' ');
      const keep = pick.type !== 'azh' ? g.includes(pick.branch)
        : g.includes('din') || (g.includes(pick.branch) && !c.querySelector('img[src*="arabic.webp"]'));
      if (!keep) c.remove();
    });
    all('#sections, .filters, .numbers').forEach(e => e.remove());
    const covers = all('.track .card img:not(.blur)');
    all('.orbit img').forEach((img, i) => img.src = covers[i].getAttribute('src'));
    $('.shead p').textContent = 'هذه هي موادك.';
  }
  const menu = $('body.acc header .menu');   // المكتبة و«حسابي»: الزرار جوه القايمة
  const spot = menu || $('.shead');
  if (pick && spot) {
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'track-chip';
    chip.innerHTML = `<span>شعبتي</span> <span class="track-val">${names[pick.branch]}</span>`;
    chip.onclick = () => {
      menu?.classList.remove('open');
      $('.burger')?.setAttribute('aria-expanded', false);
      open(true);
    };
    if (!menu) spot.append(chip);
    else {
      chip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/></svg><span>${chip.innerHTML}</span>`;
      menu.querySelector('#logout').before(chip);
    }
  }
  // النافذة ما بتظهرش غير بعد الدخول: المكتبة و«حسابي» بينادوا track.ask() بعد ما يتأكدوا إن الحساب مش أستاذ
})();
