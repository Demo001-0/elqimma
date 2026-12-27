// دعاء المذاكرة: بيظهر أول ما الطالب يفتح كتاب
(() => {
  const box = document.createElement('dialog');
  box.className = 'track-pop dua-pop';
  box.tabIndex = -1;
  box.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M40 8a24 24 0 1 0 14 38A20 20 0 0 1 40 8zM49 17l2.4 5.6L57 25l-5.600 2.400L49 33l-2.400-5.600L41 25l5.600-2.400z"/></svg>
    <h2>دعاء المذاكرة</h2>
    <p>«اللهم إني أسألك فهم النبيين، وحفظ المرسلين والملائكة المقربين، اللهم اجعل ألسنتنا عامرة بذكرك، وقلوبنا بخشيتك، وأسرارنا بطاعتك، إنك على كل شيء قدير، وحسبنا الله ونعم الوكيل»</p>
    <button type="button" class="gold">آمين، ابدأ المذاكرة</button>`;
  box.querySelector('button').onclick = () => box.close();
  box.onclose = () => {
    const toast = box.querySelector('.toast');   // رسالة ظهرت والنافذة مفتوحة
    if (toast) document.body.append(toast);
    box.remove();
  };
  document.body.append(box);
  box.showModal();
  box.focus();
})();
