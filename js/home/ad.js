// الإعلان: علامة تشغيل عادية، وفصول تنط على ثانيتها
(() => {
  const video = document.querySelector('#ad video'), play = document.querySelector('.play');
  const chapters = [...document.querySelectorAll('.chapters button')];
  const start = time => {
    const seek = () => { video.currentTime = time; };
    if (video.readyState) seek(); else video.addEventListener('loadedmetadata', seek, { once: true });
    video.play().catch(() => {});
  };
  video.addEventListener('play', () => { play.hidden = true; video.controls = true; });
  video.addEventListener('timeupdate', () => {
    const now = chapters.filter(c => video.currentTime >= +c.dataset.t).pop();
    chapters.forEach(c => c.setAttribute('aria-current', c === now));
  });
  play.onclick = () => video.play().catch(() => {});
  chapters.forEach(c => c.onclick = () => {
    start(+c.dataset.t);
    video.scrollIntoView({ block: 'center' });
  });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) video.pause(); }, { threshold: .4 }).observe(video);
})();
