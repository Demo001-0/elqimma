// دخول الزائر: جلسة مؤقتة من Supabase من غير إيميل ولا كلمة سر.
// لازم يتحمّل بعد مكتبة supabase وقبل config.js و app.js
(() => {
  const lib = window.supabase, btn = document.getElementById('guest'), msg = document.getElementById('msg');
  if (!lib || !btn) return;
  let client;
  // بنلقط نفس العميل اللي الموقع بيعمله، من غير ما نكرر المفاتيح هنا
  window.supabase = { ...lib, createClient: (...args) => (client = lib.createClient(...args)) };

  btn.onclick = async () => {
    btn.disabled = true;
    msg.textContent = '';
    try {
      const { error } = await client.auth.signInAnonymously();
      if (error) throw error;
      location.href = 'library.html';
    } catch (error) {
      console.error(error);
      msg.textContent = error?.code === 'anonymous_provider_disabled'
        ? 'دخول الزائر لسه مش متفعّل.'
        : 'ماقدرناش ندخّلك كزائر، جرّب تاني.';
      btn.disabled = false;
    }
  };
})();
