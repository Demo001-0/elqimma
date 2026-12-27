// دخول الزائر: من غير حساب ولا جلسة، بيتصفح ويقرا، وتقدّمه بيتحفظ على جهازه بس
(() => {
  const btn = document.getElementById('guest');
  if (btn) btn.onclick = () => location.assign('library.html');
})();
