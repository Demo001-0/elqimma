const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const msg = document.getElementById('msg');
document.getElementById('reset').onsubmit = async e => {
  e.preventDefault();
  if (!db) return msg.textContent = 'اربط Supabase أولًا.';
  const { email, pin, password } = Object.fromEntries(new FormData(e.target));
  const button = e.target.querySelector('button.gold');
  button.disabled = true;
  const { data, error } = await db.rpc('reset_with_pin', { p_email: email, p_pin: pin, p_password: password });
  button.disabled = false;
  if (error) return msg.textContent = 'تعذّر تغيير كلمة المرور. تواصل مع إدارة المنصة.';
  if (data !== true) return msg.textContent = 'البريد أو الرقم السري غير صحيح. بعد 5 محاولات يُقفل لمدة يوم.';
  msg.textContent = 'تم تغيير كلمة المرور. يمكنك الدخول الآن.';
  const login = await db.auth.signInWithPassword({ email, password });
  if (!login.error) location.replace('library.html');
};
