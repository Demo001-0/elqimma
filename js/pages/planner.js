// مخطط المذاكرة: خطة لأي مادة + طريقة مذاكرتها. مستقل عن account.js
(() => {
  const types = {
    solve: ['اكتب قوانين الدرس ووحداتها في ورقة واحدة.', 'افهم المثال المحلول، غطّيه، وحلّه لوحدك.', 'حل أسئلة الدرس من غير ما تبص على الإجابة.', 'اعمل دفتر أخطاء: الغلطة وسببها وحلها الصح.'],
    bio: ['ارسم الرسمة وسمّي أجزاءها من ذاكرتك.', 'اربط كل تركيب بوظيفته.', 'اعمل جدول مقارنة للحاجات المتشابهة.', 'اشرح العملية بصوتك خطوة خطوة.'],
    lang: ['قسّم الأسبوع على فروع المادة، وما تسيبش فرع أكتر من أسبوع.', 'راجع 10 كلمات يوميًا وارجع لهم بعد يومين وأسبوع.', 'حل قطعة أو نص كل يومين.', 'اكتب موضوع أو فقرة كل أسبوع وصحّحها.'],
    story: ['اعمل خط زمني أو خريطة ذهنية للدرس.', 'اكتب لكل حدث أو ظاهرة: السبب والنتيجة.', 'ارسم الخريطة بإيدك وحدد عليها الأماكن.', 'سمّع العناوين الأول وبعدها التفاصيل.'],
    sharia: ['اقرأ النص أو المتن وافهم مفرداته.', 'احفظ التعريف والدليل بنصهم.', 'رتّب آراء العلماء أو عناصر الدرس في جدول.', 'سمّع بصوت عالي وبعدها حل أسئلة.'],
    mirath: ['احفظ أصحاب الفروض وشروط كل واحد.', 'حل مسألة كل يوم حتى في يوم الراحة.', 'اعمل جدول للحجب ومين بيحجب مين.', 'راجع حلك: مجموع الأنصبة لازم يطلع مظبوط.'],
    rules: ['افهم القاعدة وبعدها الأمثلة.', 'طبّق على جمل جديدة من عندك.', 'لخّص كل باب في صفحة.', 'اجمع أخطاءك وراجعها آخر الأسبوع.'],
    text: ['افهم معنى النص قبل ما تحفظه.', 'احفظ مقطع صغير وكرّره، وبعدها اللي بعده.', 'اكتب مواطن الجمال لكل مقطع.', 'سمّع النص كله آخر الأسبوع.']
  };
  const books = [['الأحياء',342,'bio'],['الفيزياء',276,'solve'],['الكيمياء',379,'solve'],['اللغة الإنجليزية',278,'lang'],['اللغة العربية',256,'lang'],['التاريخ',388,'story'],['الجغرافيا',228,'story'],['التفسير',135,'sharia'],['التوحيد',157,'sharia'],['الحديث',197,'sharia'],['الفقه الشافعي',320,'sharia'],['الميراث',140,'mirath'],['النحو',347,'rules'],['الصرف',177,'rules'],['البلاغة',264,'rules'],['الأدب والنصوص',238,'text']];
  const el = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
  const list = (items, tag = 'ul') => { const u = el(tag); u.append(...items.map(i => el('li', i))); return u; };
  const field = (label, input) => { const l = el('label', label); l.append(input); return l; };

  const box = el('section', '', { className: 'planner' });
  const subject = el('select');
  subject.append(...books.map(([n], i) => el('option', n, { value: i })));
  const done = el('input', '', { type: 'number', min: 0, value: 0, inputMode: 'numeric' });
  const exam = el('input', '', { type: 'date' });
  const week = el('select');
  week.append(...[3, 4, 5, 6].map(n => el('option', `${n} أيام`, { value: n })));
  week.value = 5;
  const out = el('div');
  const make = el('button', 'اعمل الخطة', { type: 'button', className: 'gold' });
  box.append(el('h2', 'اعمل خطة لأي مادة'), el('p', 'اختار المادة، واكتب وصلت لفين وامتحانك إمتى.'),
    field('المادة', subject), field('خلّصت لحد صفحة', done), field('تاريخ الامتحان', exam), field('أيام المذاكرة في الأسبوع', week), make, out);

  try {
    const s = JSON.parse(localStorage.getItem('planner'));
    if (s) [subject.value, done.value, exam.value, week.value] = s;
  } catch {}

  make.onclick = () => {
    const [name, total, type] = books[subject.value];
    const at = Math.floor(+done.value || 0), today = new Date(); today.setHours(0, 0, 0, 0);
    const days = Math.round((new Date(`${exam.value}T00:00`) - today) / 864e5);
    const fail = text => out.replaceChildren(el('p', text, { role: 'alert' }));
    if (!(days > 0)) return fail('اختار تاريخ امتحان بعد النهارده.');
    if (at < 0 || at >= total) return fail(`اكتب رقم صفحة من 0 لـ ${total - 1}. لو خلّصت الكتاب ابدأ المراجعة.`);
    try { localStorage.setItem('planner', JSON.stringify([subject.value, done.value, exam.value, week.value])); } catch {}
    const review = Math.min(days - 1, Math.max(3, Math.round(days * .2)));
    const study = Math.max(1, Math.floor((days - review) * week.value / 7));
    const left = total - at, per = Math.ceil(left / study);
    const tasks = [];
    for (let i = 0, from = at + 1; i < Math.min(+week.value, study) && from <= total; i++, from += per)
      tasks.push(`اليوم ${i + 1}: ${name} من صفحة ${from} إلى ${Math.min(total, from + per - 1)}`);
    tasks.push('يوم المراجعة: سمّع دروس الأسبوع وحل أسئلتها');
    const copy = el('button', 'انسخ مهام الأسبوع', { type: 'button' });
    copy.onclick = () => navigator.clipboard.writeText(tasks.join('\n')).then(() => copy.textContent = 'اتنسخت', () => copy.textContent = 'انسخها يدويًا');
    out.replaceChildren(
      el('h3', 'خطتك'),
      list([`فاضل ${days} يوم و${left} صفحة.`, `أيام الشرح: ${study} يوم، بمعدل ${per} صفحة في اليوم.`, `آخر ${review} يوم للمراجعة والامتحانات.`]),
      ...(per > 15 ? [el('p', 'المعدل ده تقيل: زوّد يوم في الأسبوع أو قسّم اليوم على جلستين.')] : []),
      el('h3', 'مهام أول أسبوع'), list(tasks), copy,
      el('h3', `إزاي تذاكر ${name}`), list(types[type]),
      el('h3', 'كل جلسة (30 دقيقة)'), list(['دقيقتين: جهّز كتابك وشغّل المؤقّت.', '18 دقيقة: اقرأ وافهم وظلّل الأساسي بس.', '5 دقايق: سمّع من غير ما تبص.', '5 دقايق: استراحة.'], 'ol'),
      el('h3', 'راجع قبل ما تنسى'), list(['آخر اليوم: اقرأ ملاحظاتك.', 'تاني يوم: سمّع العناوين والقوانين.', 'بعد 3 أيام: حل أسئلة الدرس.', 'بعد أسبوع: راجع اللي غلطت فيه.']),
      el('h3', 'فترة المراجعة'), list(['ابدأ بملاحظاتك والصفحات المظللة.', 'حل امتحان كامل بوقت محدد، وراجع أخطاءه.', 'ليلة الامتحان: مراجعة خفيفة ونوم كفاية.']),
      el('p', 'لو فاتك يوم ما تضغطش نفسك: اكتب آخر صفحة وصلتلها واعمل الخطة من جديد.'));
  };
  document.getElementById('me').after(box);
})();
