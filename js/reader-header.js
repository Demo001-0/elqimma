// على الشاشات الكبيرة: زرار الثيم واللغة بيدخلوا جوه هيدر القارئ
(() => {
  const head = document.querySelector('body.reading>header'), wide = matchMedia('(min-width:601px)');
  const place = () => ['theme', 'lang'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) (wide.matches ? head : document.body).append(btn);
  });
  addEventListener('DOMContentLoaded', place);
  addEventListener('load', place);
  wide.addEventListener('change', place);
})();
