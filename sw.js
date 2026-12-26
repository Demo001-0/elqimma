// النت الأول دايماً، والنسخة المحفوظة بس لما النت يقطع. كده أي تحديث ترفعه يوصل على طول.
// بيانات Supabase مش بتتحفظ هنا، وصفحات الكتب (books/) ليها مخزن لوحدها (qimma-books) في reader.js.
const CACHE = 'qimma-v1';
const BOOKS = new URL('books/', self.registration.scope).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'qimma-books').map(k => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const mine = url.origin === location.origin;
  const lib = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (req.method !== 'GET' || (!mine && !lib) || req.headers.has('range') || url.pathname.endsWith('.mp4') || (mine && url.pathname.startsWith(BOOKS))) return;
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
