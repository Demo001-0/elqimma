const db = SUPABASE_URL.startsWith('http') ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const msg = document.getElementById('msg');
document.getElementById('reset').onsubmit = async e => {
  e.preventDefault();
  if (!db || !(await db.auth.getSession()).data.session) return msg.textContent = 'انتهت صلاحية الرابط. اطلب رابطًا جديدًا من صفحة الدخول.';
  const { error } = await db.auth.updateUser({ password: e.target.elements.password.value });
  msg.textContent = error ? 'لم تتغير كلمة المرور. جرّب كلمة مختلفة.' : 'تم تغيير كلمة المرور. يمكنك الدخول الآن.';
};
