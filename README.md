# منصة القمّة

## الملفات
- `*.html` : صفحات المنصة (البداية `index.html`)
- `css/` : التنسيق
- `js/` : الكود، ومفاتيح Supabase في `js/config.js`
- `assets/` : اللوجو وأغلفة الكتب
- `supabase/` : ملفات قاعدة البيانات

## التشغيل
1. في SQL Editor شغّل `supabase/1-setup.sql`.
2. حط الـ URL ومفتاح anon في `js/config.js`.
3. ارفع الفولدر على Netlify أو Vercel.
4. اعمل حساب الأستاذ من المنصة.
**مهم:** بعد الخطوة 1 شغّل كمان `supabase/4-new-books.sql` مرة واحدة، وإلا هيظهر 6 كتب بس من 12.
5. حط إيميله في آخر سطر في `2-dashboard.sql` وشغّله، وبعده `3-protect.sql`.
- بعد `3-protect.sql` شغّل `5-study.sql` علشان علامات وملاحظات الطلاب تتحفظ على حسابهم.
6. من لوحة التحكم ارفع ملف PDF لكل كتاب.

## إعدادات Supabase
- للدخول فوراً بعد التسجيل: اقفل Confirm email.
- علشان "نسيت كلمة السر": ضيف رابط `reset.html` في Redirect URLs واربط Custom SMTP.
