// النت الأول دايماً، والنسخة المحفوظة بس لما النت يقطع. كده أي تحديث ترفعه يوصل على طول.
// صفحات الكتب وبيانات Supabase مش بتتحفظ خالص.
const CACHE = 'qimma-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const mine = url.origin === location.origin;
  const lib = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (req.method !== 'GET' || (!mine && !lib) || req.headers.has('range') || url.pathname.endsWith('.mp4')) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(async () => (await caches.match(req, { ignoreSearch: req.mode === 'navigate' })) || Response.error())
  );
});
