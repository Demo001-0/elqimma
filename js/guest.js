// دخول الزائر: جلسة مؤقتة من Supabase من غير إيميل ولا كلمة سر.
// لازم يتحمّل بعد مكتبة supabase وقبل config.js و app.js
(() => {
  const lib = window.supabase, btn = document.getElementById('guest');
  if (!lib || !btn) return;
  let client;
  // بنلقط نفس العميل اللي الموقع بيعمله، من غير ما نكرر المفاتيح هنا
  window.supabase = { ...lib, createClient: (...args) => (client = lib.createClient(...args)) };

  btn.onclick = async () => {
    btn.disabled = true;
    try {
      const { error } = await client.auth.signInAnonymously();
      if (error) throw error;
      location.href = 'library.html';
    } catch (error) {
      // Supabase رفض الدخول (مش متفعّل، أو الكابتشا، أو النت): الزائر برضه يشوف الكتب
      console.warn('guest sign-in failed:', error?.code || error?.message);
      location.href = 'library.html?guest';
    }
  };
})();
