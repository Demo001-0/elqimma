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

  const dict = Object.fromEntries(`شعبتي|My branch
منصة القمّة|Al-Qimma Platform
آراء الطلاب|Student reviews
تقييمك|Your rating
رأيك|Your review
أرسل رأيك|Send review
وصلت إلى صفحة 42|You’re on page 42
لم يُرفع بعد|Not uploaded yet
تعرّف علينا|About us
نوع الدخول|Log-in type
نظرة عامة|Overview
فتح الكتب في آخر 7 أيام|Book opens in the last 7 days
الفهرس|Contents
تعديل الفهرس|Edit contents
إضافة فهرس|Add contents
حفظ الفهرس|Save contents
إلغاء|Cancel
اكتب كل درس في سطر: رقم الصفحة في القارئ ثم العنوان.|One lesson per line: the reader page number, then the title.
5 الوحدة الأولى|5 Unit one
تم حفظ الفهرس.|Contents saved.
السبت|Saturday
الأحد|Sunday
الاثنين|Monday
الثلاثاء|Tuesday
الأربعاء|Wednesday
الخميس|Thursday
الجمعة|Friday
قيد المراجعة|Pending
المنشورة|Published
المرفوضة|Rejected
لا توجد آراء هنا.|No reviews here.
الكتاب|Book
الصفحات|Pages
مرات الفتح|Opens
طلاب فتحوه|Students who opened it
آخر فتح|Last opened
كل الطلاب|All students
المفعّلون|Active
الموقوفون|Suspended
تنزيل القائمة PDF|Download list as PDF
آخر كتاب|Last book
آخر دخول لكتاب|Last book opened on
أقسام اللوحة|Dashboard sections
حالة الرأي|Review status
حالة الحساب|Account status
كن أول من يشارك رأيه.|Be the first to share a review.
رأيك قيد المراجعة.|Your review is pending.
رأيك منشور. أي تعديل سيعود للمراجعة.|Your review is published. Edits go back to review.
لم يُنشر رأيك. يمكنك تعديله وإرساله من جديد.|Your review wasn’t published. You can edit and resend it.
اكتب 10 حروف على الأقل.|Write at least 10 characters.
زائر|Guest
تعذّر الإرسال، حاول مرة أخرى.|Couldn’t send. Try again.
وصلنا رأيك، وسيظهر بعد المراجعة.|Got your review. It will appear after approval.
ادخل إلى لوحتك|Open your dashboard
نشر|Publish
تم نشر الرأي.|Review published.
إخفاء|Hide
رفض|Reject
تم رفض الرأي.|Review rejected.
تم حذف الرأي.|Review deleted.
حذف هذا الرأي نهائيًا؟|Delete this review permanently?
شغّل ملف supabase/10-reviews.sql أولًا.|Run supabase/10-reviews.sql first.
مفعّل|Active
موقوف|Suspended
منصة القمّة: قائمة الطلاب|Al-Qimma: student list
آخر كتاب فتحته.|Last opened.
الصفحة مخفية. اضغط هنا للعودة.|Page hidden. Tap to return.
تعذّر الاتصال. تأكد من الإنترنت ثم حدّث الصفحة.|Connection failed. Check your internet and refresh.
القراءة للطلاب المسجّلين.|Reading is for registered students.
أنشئ حسابًا أو سجّل الدخول|Create an account or log in
الكتاب غير متاح لحسابك. لو الحساب متوقف تواصل مع الأستاذ.|This book isn’t available to your account. If it’s suspended, contact your teacher.
صلِّ على النبي ﷺ|Send blessings upon the Prophet ﷺ
الحفظ على هذا الجهاز فقط.|Saved on this device only.
خذ استراحة 5 دقائق.|Take a 5-minute break.
منصة القمّة|Al-Qimma Platform
القمّة|Al-Qimma
المكتبة|Library
حسابي|My account
اختار قسمك|Choose your section
اضغط على القسم لعرض مواده.|Tap a section to see its subjects.
تسجيل الخروج|Log out
لوحة التحكم|Dashboard
الكتب|Books
اللون|Color
الغلاف|Cover
ملف PDF|PDF file
أضف الكتاب|Add book
الطلاب|Students
الاسم|Name
البريد الإلكتروني|Email
تاريخ التسجيل|Joined
الحالة|Status
اسم المادة|Subject name
ابحث بالاسم أو البريد الإلكتروني|Search by name or email
تسجيل الدخول|Log in
طريقك للقمّة|Your way to the top
كتب الصف الثالث الثانوي، العلمي والأدبي، وكذلك الثانوي الأزهري. على الهاتف أو الحاسوب.|Third-year secondary books for science, arts and Al-Azhar students. On your phone or laptop.
أنشئ حسابًا|Create account
تعرّف على المنصة من الداخل|See inside the platform
القارئ|Reader
اختر مادتك|Pick your subject
تصفّح الكتب، وافتح ما تريد مذاكرته.|Flip through the books and open the one you want to study.
اقرأ وتابع من حيث توقفت|Read and pick up where you left off
يتذكّر القارئ آخر صفحة وصلت إليها على جهازك.|The reader remembers your last page on this device.
كيف تبدأ؟|How to start
خطة كاملة من أول دخول حتى ليلة الامتحان.|A full plan, from your first visit to the night before the exam.
أنشئ حسابًا باسمك وبريدك. الدخول كزائر للقراءة فقط، أما أدوات المذاكرة وحفظ مكانك فتحتاج حسابًا.|Create an account with your name and email. Guests can read only; study tools and saving your place need an account.
اختر نوع دراستك وشعبتك، لتظهر لك موادك فقط.|Pick your school type and branch so you only see your subjects.
أضف المنصة إلى الشاشة الرئيسية لتفتحها كأي تطبيق.|Add the platform to your home screen and open it like any app.
مرة واحدة|Once
جهّز مكانك|Set up your space
من «حسابي» افتح «خطة المذاكرة» واكتب مهامًا صغيرة ومحددة، مثل: الفيزياء من صفحة 20 إلى 30.|In My account, open Study plan and write small, specific tasks, such as: Physics, pages 20 to 30.
وزّع موادك على الأيام، وابدأ كل يوم بالأصعب وأنت في أفضل تركيزك.|Spread your subjects across the days, and start each day with the hardest one while you are fresh.
اترك يومًا خفيفًا للمراجعة وتعويض ما فاتك.|Keep one light day for review and catching up.
أول كل أسبوع|Start of each week
خطّط لأسبوعك|Plan your week
دقيقتان|2 minutes
استعد|Get ready
افتح كتابك، واقرأ دعاء المذاكرة، واختر الإضاءة المريحة، وشغّل مؤقّت التركيز.|Open your book, read the study prayer, choose comfortable lighting and start the focus timer.
18 دقيقة|18 minutes
افهم|Understand
اقرأ بتركيز، وظلّل الفكرة الأساسية فقط، واكتب ما لم تفهمه في ملاحظة الصفحة.|Read with focus, highlight only the key idea, and write what you did not understand in a page note.
5 دقائق|5 minutes
سمّع لنفسك|Test yourself
أبعد عينيك عن الشاشة وقل أهم النقاط من ذاكرتك، ثم ارجع وتأكد، واكتب ما نسيته.|Look away and say the main points from memory, then check and write down what you missed.
استرح|Rest
اضغط «توقفت هنا»، ثم قم من مكانك وابتعد عن الهاتف.|Press “Stopped here”, then get up and step away from your phone.
كل يوم|Every day
جلسة المذاكرة المثالية|The ideal study session
آخر اليوم|End of day
اقرأ ملاحظات اليوم من دفتر ملاحظاتك.|Read today’s notes in your notebook.
اليوم التالي|Next day
سمّع العناوين والقوانين قبل أن تفتح الصفحة.|Recall headings and rules before opening the page.
بعد 3 أيام|After 3 days
حل أسئلة الدرس دون النظر إلى الإجابة.|Solve the lesson questions without looking at the answers.
بعد أسبوع|After a week
راجع ما أخطأت فيه فقط.|Review only what you got wrong.
لكل درس|For every lesson
راجع قبل أن تنسى|Review before you forget
من «لوحتي» راجع نسبة إنجازك وأيام نشاطك.|On your Dashboard, check your progress and active days.
علّم المهام المنتهية، وانقل الباقي إلى الأسبوع الجديد.|Tick finished tasks and move the rest to the new week.
المادة الأقل إنجازًا تأخذ وقتًا أكبر في الأسبوع القادم.|Give your weakest subject more time next week.
آخر كل أسبوع|End of each week
قيّم نفسك|Check yourself
ابدأ بدفتر ملاحظاتك، ثم الصفحات التي ظلّلتها.|Start with your notebook, then the pages you highlighted.
حل امتحانًا شاملًا بوقت محدد وكأنك في اللجنة.|Take a full exam against the clock, as if in the exam hall.
ليلة الامتحان: مراجعة خفيفة ونوم كافٍ.|The night before: a light review and enough sleep.
قبل الامتحان|Before the exam
المراجعة الأخيرة|The final review
القاعدة الذهبية: قليل كل يوم أفضل من كثير مرة واحدة.|The golden rule: a little every day beats a lot all at once.
باسمك وبريدك.|With your name and email.
اختر المادة|Choose a subject
من رف الكتب.|From the bookshelf.
ذاكر|Study
اقرأ الكتاب وتابع من حيث توقفت.|Read the book and continue where you stopped.
المواد|Subjects
اللغة الإنجليزية|English
الجغرافيا|Geography
الأحياء|Biology
التاريخ|History
الفيزياء|Physics
الكيمياء|Chemistry
هل أنت جاهز للبدء؟|Ready to start?
مكتبتك|Your library
جارٍ تحميل الكتب…|Loading books…
القمّة، تصميم محمود هاني زيدان|Al-Qimma, designed by Mahmoud Hany Zidan
افتح الكتاب|Open book
كتب القمّة في مكان واحد، تصميم محمود هاني زيدان|Al-Qimma books in one place, designed by Mahmoud Hany Zidan
تسجيل الدخول|Log in
حساب جديد|Sign up
الاسم بالكامل|Full name
البريد الإلكتروني|Email
كلمة المرور|Password
دخول|Log in
هل نسيت كلمة المرور؟|Forgot password?
تعرّف على المنصة|About the platform
رقم مصري مكوّن من 11 رقمًا|11-digit Egyptian number
العودة إلى المكتبة|Back to library
التالية|Next
السابقة|Previous
ملء الشاشة|Full screen
التقدم في الكتاب|Reading progress
رقم الصفحة|Page number
تصغير|Zoom out
تكبير|Zoom in
كلمة مرور جديدة|New password
احفظ كلمة المرور|Save password
العودة إلى تسجيل الدخول|Back to log in
كلمة المرور الجديدة|New password
لحظة…|One moment…
الحسابات المفعّلة|Active accounts
مرات فتح الكتب|Book opens
افتح الموقع عبر https ليفتح الكتاب.|Open the site over https to read this book.
حذف|Delete
تم حذف الكتاب.|Book deleted.
مفعّل، إيقاف|Active. Deactivate
موقوف، تفعيل|Inactive. Activate
تم تغيير حالة الطالب.|Student status updated.
اربط Supabase أولًا.|Connect Supabase first.
تمت إضافة الكتاب.|Book added.
طالب تجريبي|Sample student
البريد الإلكتروني أو كلمة المرور غير صحيحة.|Wrong email or password.
هذا البريد مسجّل من قبل، سجّل الدخول.|This email is already registered. Log in.
أكّد بريدك أولًا من الرسالة التي وصلتك.|Confirm your email first using the message we sent.
محاولات كثيرة، انتظر قليلًا ثم حاول مرة أخرى.|Too many attempts. Wait a moment and try again.
حدثت مشكلة. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.|Something went wrong. Check your connection and try again.
إنشاء الحساب|Create account
أرسلنا رسالة إلى بريدك، أكّد الحساب ثم سجّل الدخول.|We emailed you. Confirm your account, then log in.
حسابك موقوف. تواصل مع إدارة المنصة لتفعيله.|Your account is inactive. Contact the platform team to activate it.
تعذّر تحميل الكتب. حدّث الصفحة وحاول مرة أخرى.|Books didn’t load. Refresh and try again.
لا توجد كتب بعد، ستُضاف قريبًا.|No books yet. They’re coming soon.
اختر المادة من الرف، أو اسحب الكتاب.|Pick a subject from the shelf, or swipe the book.
وضع المعاينة: اربط Supabase لتفتح الكتب.|Preview mode: connect Supabase to open books.
صورة فيها 5 أرقام|Image with 5 digits
رقم جديد|New number
اكتب الرقم الظاهر أعلاه|Type the number above
الرقم غير صحيح. اكتب الرقم الجديد.|Wrong number. Type the new one.
تعذّر إرسال الرسالة. تواصل مع إدارة المنصة.|Could not send the email. Contact the platform admin.
تعذّر تحميل رمز التحقق. اضغط على زر التحديث.|The captcha didn’t load. Press the refresh button.
تعذّر إنشاء الحساب. حاول مرة أخرى بالرقم الجديد.|Couldn’t create the account. Try again with the new number.
لم يُرفع الكتاب بعد.|This book hasn’t been uploaded yet.
اكتب بريدك أولًا.|Enter your email first.
إذا كان البريد مسجّلًا، فستصلك رسالة تحتوي على رابط.|If the email is registered, you’ll get a link.
تعذّر فتح الصفحة، حاول مرة أخرى.|The page didn’t open. Try again.
وضع المعاينة: يحتاج القارئ إلى Supabase وملف PDF.|Preview mode: the reader needs Supabase and a PDF.
انتهت صلاحية الرابط. اطلب رابطًا جديدًا من صفحة الدخول.|The link expired. Request a new one from the log-in page.
لم تتغير كلمة المرور. جرّب كلمة مختلفة.|Password not changed. Try a different one.
تم تغيير كلمة المرور. يمكنك الدخول الآن.|Password changed. You can log in now.
تفعيل الوضع الفاتح|Switch to light mode
تفعيل الوضع الداكن|Switch to dark mode
إظهار كلمة المرور|Show password
إخفاء كلمة المرور|Hide password
المادة التالية|Next subject
المادة السابقة|Previous subject
طريقك|Your way
للقمّة|to the top
المنصة|Platform
المواد|Subjects
6 مواد|6 subjects
طالب يشير إلى العنوان|Student pointing at the headline
اختر مادتك وابدأ|Pick your subject and start
16 كتابًا، اختر القسم واعرض موادك.|16 books. Pick your section.
الكل|All
علمي|Science
دعاء المذاكرة|Study supplication
آمين، ابدأ المذاكرة|Ameen, start studying
تراجع عن آخر تظليل|Undo last highlight
تغيير لون القلم|Change pen color
قلم التظليل|Highlighter
مؤقّت التركيز|Focus timer
اسحب على الصفحة للتظليل. أغلق القلم لتتمكن من التمرير.|Drag to highlight. Turn the pen off to scroll.
انتهت الاستراحة، هيا نتابع.|Break is over. Let’s continue.
أحسنت! خذ استراحة 5 دقائق.|Well done! Take a 5-minute break.
الصفحات المتبقية:|Pages left:
صباح الخير|Good morning
مساء الخير|Good evening
تابع القراءة|Continue reading
ابدأ من هنا|Start here
تابع من هنا|Resume
إنجازك الكلي|Overall progress
اقتراح لك|Suggested for you
صفحة|Page
ماذا تدرس؟|What do you study?
وما شعبتك؟|And your branch?
ثانوي عام|General Secondary
مدارس التربية والتعليم|Ministry of Education schools
المعاهد الأزهرية|Al-Azhar institutes
علوم ومعامل|Sciences and labs
آداب|Arts
رجوع|Back
تغيير|Change
ابحث عن مادة|Search for a subject
تغيير العرض|Change view
لا توجد نتائج.|No results.
هذه هي موادك.|These are your subjects.
4 كتب|4 books
5 كتب|5 books
أدبي|Arts
لغات|Languages
السابق|Previous
التالي|Next
16 كتابًا|16 books
الصف الثالث الثانوي|Third secondary
علمي وأدبي|Science and Arts
ثانوي أزهري|Al-Azhar Secondary
مرّر على التظليل اللي عايز تمسحه.|Swipe over the highlight you want to erase.
ممحاة|Eraser
تراجع عن آخر خطوة|Undo
الرقم السري (6 أرقام)|PIN (6 digits)
رقم سري من 6 أرقام|6-digit PIN
رقم سري من 6 أرقام (لو نسيت كلمة المرور)|6-digit PIN (if you forget your password)
الرقم السري سهل جدًا. اختر رقمًا غيره.|That PIN is too easy. Choose another.
البريد أو الرقم السري غير صحيح. بعد 5 محاولات يُقفل لمدة يوم.|Wrong email or PIN. After 5 tries it locks for a day.
تعذّر تغيير كلمة المرور. تواصل مع إدارة المنصة.|Could not change the password. Contact the platform admin.
المواد العلمية|Science subjects
المواد الأدبية|Arts subjects
المواد الشرعية|Religious subjects
المواد العربية|Arabic subjects
الثانوي الأزهري|Al-Azhar Secondary
اللغة العربية|Arabic
التفسير|Tafsir
التوحيد|Tawhid
الحديث|Hadith
الفقه الشافعي|Shafi’i Fiqh
الميراث|Inheritance Law
النحو|Arabic Grammar
الصرف|Arabic Morphology
البلاغة|Arabic Rhetoric
الأدب والنصوص|Literature and Texts
أقسام دراسية|Study sections
كتاب متاح|Books available
كتب للثانوي الأزهري|Al-Azhar Secondary books
شرح بالعامية|Plain-language explanations
حل خطوة بخطوة|Step-by-step solutions
كيف تعرف المطلوب؟|What is the question asking?
لماذا هذه هي الإجابة؟|Why is this the answer?
مقارنات|Comparisons
بنك أسئلة|Question bank
امتحانات شاملة|Full exams
اسمك|Your name
مراجعة وملخص|Review and summary
الإعلان|The ad
دقيقة ونصف تعرّفك على سلسلة القمّة من الداخل.|A minute and a half inside the Al-Qimma series.
شغّل بالصوت من البداية|Play from the start with sound
هل تريد مشاهدة ميزة معينة؟|Looking for a specific feature?
▶ شرح المنصة|▶ How it works
ادخل كزائر|Continue as guest
الصفحة الرئيسية|Home page
هذا البريد مسجّل من قبل. إذا نسيت كلمة المرور فأعد تعيينها.|This email already has an account. If you forgot the password, reset it.
إعادة تعيين كلمة المرور|Reset password
لا يوجد تظليل في هذه الصفحة.|No highlights on this page.
تم مسح تظليل الصفحة.|Page highlights erased.
لا يوجد تظليل في هذا الكتاب.|No highlights in this book.
سيُمسح كل التظليل في هذا الكتاب. هل أنت متأكد؟|All highlights in this book will be erased. Are you sure?
تم مسح كل التظليل.|All highlights erased.
اقرأ الكتاب|Read the book
اضبط الورقة|Set your paper
علّم وراجع|Mark and revise
ضع علامة واكتب ملاحظتك، وتجدها في دفتر المراجعة.|Bookmark a page, write a note, and find it in your revision notebook.
خطوات المذاكرة|Study steps
قانون أوم|Ohm’s law
اسحب للاستكشاف|Drag to explore
388 صفحة|388 pages
228 صفحة|228 pages
278 صفحة|278 pages
256 صفحة|256 pages
اختر الكتاب الذي تريد مذاكرته.|Pick the book you want to study.
مواد أخرى|Other subjects
أهلاً بعودتك!|Welcome back!
سجّل دخولك وتابع مذاكرتك|Log in and continue studying
أنشئ حسابك|Create your account
خطوة واحدة وتبدأ المذاكرة|One step and you can start studying
ليس لديك حساب؟|No account yet?
لديك حساب بالفعل؟|Already have an account?
كتب الصف الثالث الثانوي في مكان واحد، على الهاتف أو الحاسوب.|Third-year secondary books in one place, on your phone or laptop.
علمي وأدبي وثانوي أزهري|Science, Arts and Al-Azhar
وحل خطوة بخطوة|with step-by-step solutions
بنك أسئلة|Question bank
وامتحانات شاملة|and full exams
افهم، ذاكر، تفوّق.|Understand, study, arrive.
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
القائمة|Menu
الرئيسية|Home
ادخل إلى مكتبتك|Go to your library
عرض جميع الكتب دفعة واحدة|Show all books at once
العودة إلى الرف|Back to the shelf
اختر الشاشة|Choose a screen
دفتر المراجعة|Revision notebook
ورق القراءة|Reading paper
كل علاماتك وملاحظاتك مجموعة في مكان واحد لتراجع منه.|All your bookmarks and notes in one place to revise from.
يتذكّر القارئ آخر صفحة وصلت إليها.|The reader remembers your last page.
اختر شكل الورقة|Pick your paper
ذاكر ليلًا أو نهارًا دون أن تُجهد عينيك.|Study day or night without straining your eyes.
راجع هذا القانون قبل الامتحان|Revise this law before the exam
هذا الرسم مهم|This diagram matters
احفظ التعريف|Memorise the definition
الفيزياء، صفحة 42|Physics, page 42
الأحياء، صفحة 18|Biology, page 18
الفقه الشافعي، صفحة 7|Shafi’i Fiqh, page 7
إضاءة عادية|Normal light
ورق دافئ|Warm paper
وضع ليلي|Night mode
الأسئلة الشائعة|Common questions
واتساب|WhatsApp
اتصال|Call
هل أحتاج إلى تنزيل برنامج؟|Do I need to install anything?
لا، تعمل المنصة من المتصفح. وإن شئت، أضفها إلى الشاشة الرئيسية لتفتح كأي تطبيق.|No, it runs in your browser. You can also add it to your home screen and open it like an app.
لمن هذه الكتب؟|Who are the books for?
للصف الثالث الثانوي، العلمي والأدبي، وكذلك الثانوي الأزهري.|Third-year secondary students: science, arts and Al-Azhar.
هل يمكنني المتابعة من جهاز آخر؟|Can I continue on another device?
نعم، سجّل بالحساب نفسه وستجد آخر صفحة وعلاماتك وملاحظاتك.|Yes. Log in with the same account to find your last page, bookmarks and notes.
هل يمكنني تنزيل الكتاب بصيغة PDF؟|Can I download a book as a PDF?
لا، القراءة داخل المنصة فقط.|No, reading happens inside the platform.
نسيت كلمة المرور، ماذا أفعل؟|I forgot my password. What do I do?
من صفحة الدخول اكتب بريدك واضغط «هل نسيت كلمة المرور؟».|On the log-in page, type your email and tap “Forgot password?”.
الدخول|Log in
ثبّت المنصة على هاتفك|Install on your phone
المنصة مثبّتة على جهازك بالفعل.|The platform is already installed.
في سفاري: اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».|In Safari, tap Share, then “Add to Home Screen”.
من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».|From the browser menu, choose “Add to Home screen”.
لا يوجد اتصال بالإنترنت الآن. لن تعمل بعض الخصائص حتى يعود.|You’re offline. Some things won’t work until you’re back.
عاد الاتصال بالإنترنت.|You’re back online.
إغلاق|Close
اسحب للتنقل بين الصفحات|Drag to move between pages
تغيير ورق القراءة|Change reading paper
حدّدنا أنك توقفت هنا.|Marked where you stopped.
أزلنا علامة «توقفت هنا».|Removed the “stopped here” mark.
لمسة لإخفاء الأدوات، ولمستان للتكبير.|Tap to hide the tools, double-tap to zoom.
أنت تذاكر منذ 30 دقيقة. خذ استراحة 5 دقائق.|30 minutes in. Take a 5-minute break.
راجع علاماتك|Review your bookmarks
تابع هنا|Stay here
وصلت للقمّة!|You reached the summit!
أنهيت آخر صفحة في الكتاب.|You finished the last page of the book.
توقفت هنا|Stopped here
ملاحظات|Notes
علاماتك|Your bookmarks
ملاحظة الصفحة|Page note
اكتب ملاحظتك على هذه الصفحة|Write a note on this page
★ أزل العلامة|★ Remove bookmark
☆ ضع علامة|☆ Add bookmark
تم الحفظ.|Saved.
الحفظ على هذا الجهاز فقط حاليًا.|Saved on this device only for now.
ستُحذف الملاحظة المكتوبة على هذه الصفحة. هل أنت متأكد؟|The note on this page will be deleted. Are you sure?`.split('\n').map(line => line.split('|')));

  const word = s => dict[s] || s;
  const rules = [
    [/^حسابي \| القمّة$/, () => 'My account | Al-Qimma'],
    [/^(\d+) صفحة$/, (_, n) => `${n} pages`],
    [/^(\d+)% · صفحة (\d+)$/, (_, d, n) => `${d}% · page ${n}`],
    [/^(\d+) (?:كتاب|كتب)$/, (_, n) => `${n} books`],
    [/^(\d) من 5$/, (_, n) => `${n} out of 5`],
    [/^صفحة (\d+) لم تُفتح\./, (_, n) => `Page ${n} didn’t open. Scroll down and back up to reload.`],
    [/^وصلت إلى صفحة (\d+)\.$/, (_, n) => `You’re on page ${n}.`],
    [/^لم تتم العملية: (.*)$/, (_, m) => `Action failed: ${m}`],
    [/^تعذّر تحميل البيانات: (.*)$/, (_, m) => `Couldn’t load data: ${m}`],
    [/^العدد: (\d+) · التاريخ: (.+)$/, (_, n, d) => `Count: ${n} · Date: ${d}`],
    [/^صفحة (\d+)(: [\s\S]*)?$/, (_, n, note) => `Page ${n}${note || ''}`],
    [/^ملاحظتك على صفحة (\d+)$/, (_, n) => `Your note on page ${n}`],
    [/^أعدناك إلى صفحة (\d+)\.$/, (_, n) => `Back to page ${n}.`],
    [/^أنت تذاكر منذ (\d+) دقيقة\.( خذ استراحة 5 دقائق\.)?$/, (_, m, rest) => `Studying for ${m} min.${rest ? ' Take a 5-minute break.' : ''}`],
    [/^أهلًا (.+)$/, (_, n) => `Hi, ${n}`],
    [/^غلاف (.+)$/, (_, n) => `${word(n)} cover`],
    [/^كتاب (.+)$/, (_, n) => `${word(n)} book`],
    [/^(آخر كتاب فتحته\.)? ?(?:وصلت إلى صفحة (\d+)\.)?$/, (_, last, page) => [last && 'Last opened.', page && `You’re on page ${page}.`].filter(Boolean).join(' ')],
    [/^من (\d+)$/, (_, n) => `of ${n}`],
    [/^(.+) \((\d+) صفحة\)$/, (_, t, n) => `${word(t)} (${n} pages)`],
    [/^تحذف كتاب (.+)؟$/, (_, t) => `Delete the ${word(t)} book?`],
    [/^بأداة التشفير، رقم (\d+)$/, (_, n) => `Encryption tool, ID ${n}`],
    [/^(لم تتم العملية|تعذّر تحميل البيانات): (.*)$/, (_, k, m) => `${k === 'لم تتم العملية' ? 'That didn’t work' : 'Data didn’t load'}: ${m}`],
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
  addEventListener('DOMContentLoaded', () => { document.title = tr(document.title); });   // عنوان التبويب
  const ask = window.confirm.bind(window);
  window.confirm = message => ask(tr(message));
})();
