// الإعلان: علامة تشغيل عادية، وفصول تنط على ثانيتها
(() => {
  const video = document.querySelector('#ad video'), play = document.querySelector('.play');
  // نسخة تانية من الأيقونات علشان الشريط المتحرك على الموبايل يلف من غير فراغ
  const row = document.querySelector('.chapters');
  [...row.children].forEach(b => {
    const copy = b.cloneNode(true);
    copy.classList.add('copy');
    copy.tabIndex = -1;
    copy.setAttribute('aria-hidden', 'true');
    row.append(copy);
  });
  const chapters = [...row.children];
  const start = time => {
    const seek = () => { video.currentTime = time; };
    if (video.readyState) seek(); else video.addEventListener('loadedmetadata', seek, { once: true });
    video.play().catch(() => {});
  };
  video.addEventListener('play', () => { play.hidden = true; video.controls = true; });
  video.addEventListener('timeupdate', () => {
    const now = chapters.filter(c => video.currentTime >= +c.dataset.t).pop();
    chapters.forEach(c => c.setAttribute('aria-current', c.dataset.t === now?.dataset.t));
  });
  play.onclick = () => video.play().catch(() => {});
  chapters.forEach(c => c.onclick = () => {
    start(+c.dataset.t);
    video.scrollIntoView({ block: 'center' });
  });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) video.pause(); }, { threshold: .4 }).observe(video);
})();
