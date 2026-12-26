// الأساسيات المشتركة: التثبيت على الموبايل، رسائل سريعة، حالة النت، لون شريط المتصفح
(() => {
  const root = document.documentElement;
  let installEvent = null, toastTimer;

  const toast = (text, time = 2600) => {
    document.querySelector('.toast')?.remove();
    clearTimeout(toastTimer);
    const t = Object.assign(document.createElement('div'), { className: 'toast', textContent: text });
    t.setAttribute('role', 'status');
    // لو فيه نافذة مفتوحة الرسالة تبقى جواها علشان تبان فوقها
    (document.querySelector('dialog[open]') || document.body).append(t);
    toastTimer = setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, time);
  };

  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
  const install = async () => {
    if (installed()) return toast('المنصة متثبتة على جهازك بالفعل.');
    if (installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; return; }
    toast(/iphone|ipad|ipod/i.test(navigator.userAgent)
      ? 'في سفاري: دوس زرار المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».'
      : 'من قايمة المتصفح اختار «إضافة إلى الشاشة الرئيسية».', 6000);
  };

  window.qimma = { toast, install, installed };

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  addEventListener('DOMContentLoaded', () => {
    // شريط المتصفح بلون الثيم
    let meta = document.querySelector('meta[name=theme-color]');
    const color = () => meta && (meta.content = !document.body.classList.contains('login') && root.dataset.theme === 'light' ? '#faf7f0' : '#100d09');
    new MutationObserver(color).observe(root, { attributeFilter: ['data-theme'] });
    color();

    let bar;
    const net = () => {
      if (!navigator.onLine && !bar) {
        bar = Object.assign(document.createElement('div'), { className: 'offline', textContent: 'مفيش نت دلوقتي. بعض الحاجات مش هتشتغل لحد ما يرجع.' });
        bar.setAttribute('role', 'alert');
        document.body.append(bar);
      } else if (navigator.onLine && bar) { bar.remove(); bar = null; toast('النت رجع.'); }
    };
    addEventListener('online', net); addEventListener('offline', net);
    net();

    document.querySelectorAll('[data-install]').forEach(b => { b.hidden = installed(); b.onclick = install; });
  });
})();
