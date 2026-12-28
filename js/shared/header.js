// هيدر الهاتف: الزراير بتتنقل جوه القائمة
addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('header .menu'), burger = document.querySelector('.burger');
  const login = document.querySelector('header .link'), header = menu.parentNode;
  const theme = document.getElementById('theme'), lang = document.getElementById('lang');
  const phone = matchMedia('(max-width:1050px)');
  const place = () => {
    if (phone.matches) menu.append(...[login, lang, theme].filter(Boolean));
    else {
      login && header.insertBefore(login, header.querySelector('.hbtn'));
      header.append(...[theme, lang].filter(Boolean));
    }
  };
  const toggle = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.onclick = () => toggle(!menu.classList.contains('open'));
  addEventListener('click', e => { if (e.target.closest('.menu a') || !e.target.closest('.menu, .burger')) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  phone.addEventListener('change', place);
  place();

  // اللينك النشط حسب مكانك في الصفحة
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const spy = () => {
    const now = (scrollY > 40 && links.filter(a => document.querySelector(a.hash)?.getBoundingClientRect().top <= 160).pop()) || links[0];
    links.forEach(a => a.setAttribute('aria-current', a === now));
  };
  addEventListener('scroll', spy, { passive: true });
  spy();
});
