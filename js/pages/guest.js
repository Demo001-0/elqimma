// دخول الزائر: من غير حساب ولا جلسة، بيتصفح ويقرا، من غير أدوات مذاكرة ولا حفظ لمكانه
(() => {
  const btn = document.getElementById('guest');
  if (btn) btn.onclick = () => {
    try { sessionStorage.setItem('guest', '1'); } catch {}   // للزيارة دي بس
    location.assign('library.html');
  };
})();
