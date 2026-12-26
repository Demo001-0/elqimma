// العربي هو الأساس، ولما اللغة تبقى إنجليزي بنترجم النصوص وقت ظهورها
(() => {
  let lang = 'ar';
  try { lang = localStorage.getItem('lang') || 'ar'; } catch {}
  const root = document.documentElement;

  addEventListener('DOMContentLoaded', () => {
    const btn = Object.assign(document.createElement('button'), { id: 'lang', type: 'button', textContent: lang === 'en' ? 'ع' : 'EN' });
    btn.setAttribute('aria-label', lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    btn.onclick = () => {
      try { localStorage.setItem('lang', lang === 'en' ? 'ar' : 'en'); location.reload(); } catch {}
    };
    document.getElementById('theme').after(btn);
  });
  if (lang !== 'en') return;
  root.lang = 'en'; root.dir = 'ltr';

  const dict = Object.fromEntries(`منصة القمّة|Al-Qimma Platform
القمّة|Al-Qimma
المكتبة|Library
حسابي|My account
اختار قسمك|Choose your section
دوس على القسم علشان تشوف مواده.|Tap a section to see its subjects.
تسجيل الخروج|Log out
لوحة التحكم|Dashboard
الكتب|Books
اللون|Color
الغلاف|Cover
ملف PDF|PDF file
ضيف الكتاب|Add book
الطلاب|Students
الاسم|Name
الموبايل|Phone
الإيميل|Email
تاريخ التسجيل|Joined
الحالة|Status
اسم المادة|Subject name
دوّر بالاسم أو الموبايل أو الإيميل|Search by name, phone or email
سجّل دخول|Log in
طريقك للقمّة|Your way to the top
كتب الصف الثالث الثانوي، علمي وأدبي، وكمان الثانوي الأزهري. على الموبايل أو اللابتوب.|Third-year secondary books for science, arts and Al-Azhar students. On your phone or laptop.
اعمل حساب|Create account
شوف المنصة من جوه|See inside the platform
القارئ|Reader
اختار مادتك|Pick your subject
قلّب بين الكتب، وافتح اللي عايز تذاكره.|Flip through the books and open the one you want to study.
اقرأ وكمّل من مكانك|Read and pick up where you left off
القارئ بيفتكر آخر صفحة وصلت لها على جهازك.|The reader remembers your last page on this device.
تبدأ إزاي؟|How to start
باسمك ورقم موبايلك وبريدك.|With your name, phone number and email.
اختار المادة|Choose a subject
من رف الكتب.|From the bookshelf.
ذاكر|Study
اقرأ الكتاب وكمّل من مكان ما وقفت.|Read the book and continue where you stopped.
المواد|Subjects
اللغة الإنجليزية|English
الجغرافيا|Geography
الأحياء|Biology
التاريخ|History
الفيزياء|Physics
الكيمياء|Chemistry
جاهز تبدأ؟|Ready to start?
مكتبتك|Your library
بنحمّل الكتب…|Loading books…
القمّة، تصميم محمود هاني زيدان|Al-Qimma, designed by Mahmoud Hany Zidan
افتح الكتاب|Open book
كتب القمّة في مكان واحد، تصميم محمود هاني زيدان|Al-Qimma books in one place, designed by Mahmoud Hany Zidan
تسجيل الدخول|Log in
حساب جديد|Sign up
الاسم بالكامل|Full name
رقم الموبايل|Phone number
البريد الإلكتروني|Email
كلمة السر|Password
دخول|Log in
نسيت كلمة السر؟|Forgot password?
اتعرّف على المنصة|About the platform
رقم مصري من 11 رقم|11-digit Egyptian number
ارجع للمكتبة|Back to library
التالية|Next
السابقة|Previous
ملء الشاشة|Full screen
التقدم في الكتاب|Reading progress
رقم الصفحة|Page number
تصغير|Zoom out
تكبير|Zoom in
كلمة سر جديدة|New password
احفظ كلمة السر|Save password
ارجع لتسجيل الدخول|Back to log in
كلمة السر الجديدة|New password
لحظة…|One moment…
الحسابات المفعّلة|Active accounts
مرات فتح الكتب|Book opens
افتح الموقع بـ https علشان الكتاب يفتح.|Open the site over https to read this book.
امسح|Delete
اتمسح الكتاب.|Book deleted.
مفعّل، إيقاف|Active. Deactivate
موقوف، تفعيل|Inactive. Activate
اتغيرت حالة الطالب.|Student status updated.
اربط Supabase الأول.|Connect Supabase first.
اتضاف الكتاب.|Book added.
طالب تجريبي|Sample student
البريد أو كلمة السر غلط.|Wrong email or password.
البريد ده متسجل قبل كده، سجّل دخول.|This email is already registered. Log in.
أكّد بريدك الأول من الرسالة اللي وصلتك.|Confirm your email first using the message we sent.
محاولات كتير، استنى شوية وجرّب تاني.|Too many attempts. Wait a moment and try again.
حصلت مشكلة. اتأكد من النت وجرّب تاني.|Something went wrong. Check your connection and try again.
إنشاء الحساب|Create account
بعتنالك رسالة على بريدك، أكّد الحساب وبعدين سجّل دخول.|We emailed you. Confirm your account, then log in.
حسابك موقوف. كلّم إدارة المنصة علشان تفعّله.|Your account is inactive. Contact the platform team to activate it.
الكتب محمّلتش. حدّث الصفحة وجرّب تاني.|Books didn’t load. Refresh and try again.
لسه مفيش كتب، هتنزل قريب.|No books yet. They’re coming soon.
اختار المادة من الرف، أو اسحب الكتاب.|Pick a subject from the shelf, or swipe the book.
وضع المعاينة: اربط Supabase علشان الكتب تفتح.|Preview mode: connect Supabase to open books.
صورة فيها 5 أرقام|Image with 5 digits
رقم جديد|New number
اكتب الرقم اللي فوق|Type the number above
الرقم غلط. اكتب الرقم الجديد.|Wrong number. Type the new one.
الكابتشا ما حمّلتش. دوس على زرار التحديث.|The captcha didn’t load. Press the refresh button.
ما قدرناش نعمل الحساب. جرّب تاني بالرقم الجديد.|Couldn’t create the account. Try again with the new number.
الكتاب لسه مترفعش.|This book hasn’t been uploaded yet.
اكتب بريدك الأول.|Enter your email first.
لو البريد متسجل، هتوصلك رسالة فيها رابط.|If the email is registered, you’ll get a link.
الصفحة ما فتحتش، جرّب تاني.|The page didn’t open. Try again.
وضع المعاينة: القارئ محتاج Supabase وملف PDF.|Preview mode: the reader needs Supabase and a PDF.
الرابط انتهى. اطلب رابط جديد من صفحة الدخول.|The link expired. Request a new one from the log-in page.
كلمة السر ماتغيرتش. جرّب كلمة مختلفة.|Password not changed. Try a different one.
اتغيرت كلمة السر. تقدر تدخل دلوقتي.|Password changed. You can log in now.
شغّل الوضع الفاتح|Switch to light mode
شغّل الوضع الداكن|Switch to dark mode
إظهار كلمة السر|Show password
إخفاء كلمة السر|Hide password
المادة التالية|Next subject
المادة السابقة|Previous subject
طريقك|Your way
للقمّة|to the top
المنصة|Platform
المواد|Subjects
6 مواد|6 subjects
طالب بيشاور ناحية العنوان|Student pointing at the headline
اختار مادتك وابدأ|Pick your subject and start
12 كتاب، اختار القسم وشوف موادك.|12 books. Pick your section.
الكل|All
علمي|Science
أدبي|Arts
لغات|Languages
السابق|Previous
التالي|Next
12 كتاب|12 books
ثالثة ثانوي|Third secondary
علمي وأدبي|Science and Arts
ثانوي أزهري|Al-Azhar Secondary
الثانوي الأزهري|Al-Azhar Secondary
اللغة العربية|Arabic
التفسير|Tafsir
التوحيد|Tawhid
الحديث|Hadith
الفقه الشافعي|Shafi’i Fiqh
الميراث|Inheritance Law
أقسام دراسية|Study sections
كتاب متاح|Books available
كتب للثانوي الأزهري|Al-Azhar Secondary books
شرح بالعامية|Plain-language explanations
حل خطوة بخطوة|Step-by-step solutions
إزاي تعرف المطلوب؟|What is the question asking?
ليه دي الإجابة؟|Why is this the answer?
مقارنات|Comparisons
بنك أسئلة|Question bank
امتحانات شاملة|Full exams
مراجعة وملخص|Review and summary
الإعلان|The ad
دقيقة ونص تعرّفك على سلسلة القمّة من جوه.|A minute and a half inside the Al-Qimma series.
شغّل بالصوت من الأول|Play from the start with sound
عايز تشوف ميزة معينة؟|Looking for a specific feature?
▶ شوف الإعلان|▶ Watch the ad
388 صفحة|388 pages
228 صفحة|228 pages
278 صفحة|278 pages
256 صفحة|256 pages
اختار الكتاب اللي عايز تذاكره.|Pick the book you want to study.
مواد تانية|Other subjects
أهلاً بعودتك!|Welcome back!
سجّل دخولك وكمّل مذاكرتك|Log in and continue studying
اعمل حسابك|Create your account
خطوة واحدة وتبدأ المذاكرة|One step and you can start studying
معندكش حساب؟|No account yet?
عندك حساب بالفعل؟|Already have an account?
كتب الصف الثالث الثانوي في مكان واحد، على الموبايل أو اللابتوب.|Third-year secondary books in one place, on your phone or laptop.
علمي وأدبي وثانوي أزهري|Science, Arts and Al-Azhar
وحل خطوة بخطوة|with step-by-step solutions
بنك أسئلة|Question bank
وامتحانات شاملة|and full exams
افهم، ذاكر، اوصل.|Understand, study, arrive.
تصميم محمود هاني زيدان|Designed by Mahmoud Hany Zidan
135 صفحة|135 pages
157 صفحة|157 pages
197 صفحة|197 pages
320 صفحة|320 pages
140 صفحة|140 pages
342 صفحة|342 pages
276 صفحة|276 pages
379 صفحة|379 pages
شغّل الفيديو|Play video
طريقك تجاه التميّز|Your way to excellence
القايمة|Menu
الرئيسية|Home
ادخل مكتبتك|Go to your library
اعرض كل الكتب مرة واحدة|Show all books at once
ارجع للرف|Back to the shelf
اختار الشاشة|Choose a screen
دفتر المراجعة|Revision notebook
ورق القراءة|Reading paper
كل علاماتك وملاحظاتك متجمعة في مكان واحد تراجع منه.|All your bookmarks and notes in one place to revise from.
القارئ بيفتكر آخر صفحة وصلت لها.|The reader remembers your last page.
اختار شكل الورقة|Pick your paper
ذاكر بالليل أو بالنهار من غير ما عينك تتعب.|Study day or night without straining your eyes.
راجع القانون ده قبل الامتحان|Revise this law before the exam
الرسمة دي مهمة|This diagram matters
احفظ التعريف|Memorise the definition
الفيزياء، صفحة 42|Physics, page 42
الأحياء، صفحة 18|Biology, page 18
الفقه الشافعي، صفحة 7|Shafi’i Fiqh, page 7
إضاءة عادية|Normal light
ورق دافي|Warm paper
وضع ليلي|Night mode
أسئلة بتتكرر|Common questions
محتاج أنزّل برنامج؟|Do I need to install anything?
لأ، المنصة بتشتغل من المتصفح. ولو حابب، ضيفها على الشاشة الرئيسية وتفتح زي أي تطبيق.|No, it runs in your browser. You can also add it to your home screen and open it like an app.
الكتب لمين؟|Who are the books for?
للصف الثالث الثانوي، علمي وأدبي، وكمان الثانوي الأزهري.|Third-year secondary students: science, arts and Al-Azhar.
أقدر أكمّل من جهاز تاني؟|Can I continue on another device?
أيوه، سجّل بنفس الحساب وهتلاقي آخر صفحة وعلاماتك وملاحظاتك.|Yes. Log in with the same account to find your last page, bookmarks and notes.
ينفع أنزّل الكتاب PDF؟|Can I download a book as a PDF?
لأ، القراءة بتبقى جوه المنصة.|No, reading happens inside the platform.
نسيت كلمة السر، أعمل إيه؟|I forgot my password. What do I do?
من صفحة الدخول اكتب بريدك ودوس «نسيت كلمة السر؟».|On the log-in page, type your email and tap “Forgot password?”.
الدخول|Log in
ثبّت المنصة على موبايلك|Install on your phone
المنصة متثبتة على جهازك بالفعل.|The platform is already installed.
في سفاري: دوس زرار المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».|In Safari, tap Share, then “Add to Home Screen”.
من قايمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».|From the browser menu, choose “Add to Home screen”.
مفيش نت دلوقتي. بعض الحاجات مش هتشتغل لحد ما يرجع.|You’re offline. Some things won’t work until you’re back.
النت رجع.|You’re back online.
قفل|Close
اسحب للتنقل بين الصفحات|Drag to move between pages
غيّر ورق القراءة|Change reading paper
علّمنا إنك وقفت هنا.|Marked where you stopped.
شيلنا علامة «وقفت هنا».|Removed the “stopped here” mark.
لمسة تخفي الأدوات، ولمستين للتكبير.|Tap to hide the tools, double-tap to zoom.
بقالك 25 دقيقة. خد راحة 5 دقايق.|25 minutes in. Take a 5-minute break.
راجع علاماتك|Review your bookmarks
كمّل هنا|Stay here
وصلت للقمّة!|You reached the summit!
خلصت آخر صفحة في الكتاب.|You finished the last page of the book.
وقفت هنا|Stopped here
ملاحظات|Notes
علاماتك|Your bookmarks
ملاحظة الصفحة|Page note
اكتب ملاحظتك على الصفحة دي|Write a note on this page
★ شيل العلامة|★ Remove bookmark
☆ حط علامة|☆ Add bookmark
اتحفظ.|Saved.
الحفظ على الجهاز ده بس حالياً.|Saved on this device only for now.
الملاحظة اللي على الصفحة دي هتتمسح. متأكد؟|The note on this page will be deleted. Are you sure?`.split('\n').map(line => line.split('|')));

  const word = s => dict[s] || s;
  const rules = [
    [/^صفحة (\d+)(: [\s\S]*)?$/, (_, n, note) => `Page ${n}${note || ''}`],
    [/^ملاحظتك على صفحة (\d+)$/, (_, n) => `Your note on page ${n}`],
    [/^رجعناك لصفحة (\d+)\.$/, (_, n) => `Back to page ${n}.`],
    [/^بتذاكر من (\d+) دقيقة\.( خد راحة 5 دقايق\.)?$/, (_, m, rest) => `Studying for ${m} min.${rest ? ' Take a 5-minute break.' : ''}`],
    [/^أهلاً يا (.+)$/, (_, n) => `Hi, ${n}`],
    [/^غلاف (.+)$/, (_, n) => `${word(n)} cover`],
    [/^كتاب (.+)$/, (_, n) => `${word(n)} book`],
    [/^(آخر كتاب فتحته\.)? ?(?:وصلت لصفحة (\d+)\.)?$/, (_, last, page) => [last && 'Last opened.', page && `You’re on page ${page}.`].filter(Boolean).join(' ')],
    [/^من (\d+)$/, (_, n) => `of ${n}`],
    [/^(.+) \((\d+) صفحة\)$/, (_, t, n) => `${word(t)} (${n} pages)`],
    [/^تمسح كتاب (.+)؟$/, (_, t) => `Delete the ${word(t)} book?`],
    [/^بأداة التشفير، رقم (\d+)$/, (_, n) => `Encryption tool, ID ${n}`],
    [/^(العملية ماتمتش|البيانات محمّلتش): (.*)$/, (_, k, m) => `${k === 'العملية ماتمتش' ? 'That didn’t work' : 'Data didn’t load'}: ${m}`],
    [/^بنفتح الكتاب…$/, () => 'Opening the book…']
  ];
  const tr = text => {
    const key = text.trim();
    if (!/[\u0621-\u064a]/.test(key)) return text;
    if (dict[key]) return text.replace(key, dict[key]);
    for (const [re, fn] of rules) if (re.test(key)) return text.replace(key, key.replace(re, fn));
    return text;
  };

  const attrs = ['placeholder', 'aria-label', 'title', 'alt', 'data-name'];
  const fix = node => {
    if (node.nodeType === 3) {
      if (/^(SCRIPT|STYLE)$/.test(node.parentNode?.nodeName)) return;
      const next = tr(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node.nodeType === 1) {
      for (const a of attrs) {
        const old = node.getAttribute(a);
        if (old && node.id !== 'lang' && tr(old) !== old) node.setAttribute(a, tr(old));
      }
      node.childNodes.forEach(fix);
    }
  };
  new MutationObserver(list => list.forEach(m => m.type === 'childList' ? m.addedNodes.forEach(fix) : fix(m.target)))
    .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attrs });
  const ask = window.confirm.bind(window);
  window.confirm = message => ask(tr(message));
})();
