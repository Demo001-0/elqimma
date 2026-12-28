# منصة القمّة

## الملفات
- `*.html` : صفحات المنصة (البداية `index.html`، ولوحة الأستاذ `iluv1.html`)
- `css/shared/` و`js/shared/` : المشترك بين الصفحات (مفاتيح Supabase في `js/shared/config.js`)
- `css/pages/` و`js/pages/` : الدخول، «حسابي»، المكتبة، لوحة التحكم
- `css/reader/` و`js/reader/` : صفحة القراءة
- `js/home/` : الصفحة الرئيسية
- `supabase/` : ملفات قاعدة البيانات بالترتيب
- `tools/` : تشفير الكتب
- `assets/` : اللوجو وأغلفة الكتب

## التشغيل
1. في SQL Editor شغّل `supabase/01-setup.sql`.
2. حط الـ URL ومفتاح anon في `js/shared/config.js`.
3. ارفع الفولدر على Netlify أو Vercel.
4. اعمل حساب الأستاذ من المنصة.
**مهم:** بعد الخطوة 1 شغّل كمان `supabase/04-new-books.sql` مرة واحدة، وإلا هيظهر 6 كتب بس من 12.
5. حط إيميله في آخر سطر في `02-dashboard.sql` وشغّله، وبعده `03-protect.sql`.
- بعد `03-protect.sql` شغّل `05-study.sql` علشان علامات وملاحظات الطلاب تتحفظ على حسابهم.
6. لكل كتاب: افتح `tools/encrypt.html` في Chrome أو Edge، اختار رقم الكتاب والـ PDF وفولدر الموقع، وبعدين ارفع الموقع والزق الـ SQL في SQL Editor.

## الكابتشا
بعد رفع الموقع شغّل `supabase/08-captcha.sql` مرة واحدة. الرقم بيتولّد ويتأكد منه في قاعدة البيانات، على التسجيل بس.

## صفحات الكتب
- `books/{id}/{n}.bin`: صفحات WebP مشفّرة بـ AES-GCM، وكل كتاب ليه مفتاح في جدول `book_keys`.
- المفتاح والـ PDF الأصلي ما يتحطوش في فولدر الموقع ولا في git.

## إعدادات Supabase
- للدخول فوراً بعد التسجيل: اقفل Confirm email.
- علشان "نسيت كلمة السر": ضيف رابط `reset.html` في Redirect URLs واربط Custom SMTP.


## دخول الزائر
الزائر بيقرا من غير حساب (`supabase/16-guest-read.sql`).
الزائر بيتصفح ويقرا من غير ما يتعمل له حساب، ومن غير أدوات المذاكرة.
1. في Supabase: Authentication ← Sign In / Providers ← اقفل Allow anonymous sign-ins.
2. شغّل `supabase/14-no-guest-accounts.sql` في SQL Editor.
