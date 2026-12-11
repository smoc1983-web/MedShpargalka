const PREFIX = 'medshpargalka-arisha-';
const CACHE = PREFIX + '0.10.1';
const FILES = ['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
const INDEX = new URL('./index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.respondWith((async()=>{
      try {
        const response = await fetch(req);
        if (response.ok && (response.headers.get('content-type')||'').includes('text/html') && [new URL('./',self.registration.scope).pathname,new URL(INDEX).pathname].includes(url.pathname)) {
          const cache=await caches.open(CACHE); await cache.put(INDEX,response.clone());
        }
        if (response.ok) return response;
        return (await caches.match(INDEX)) || response;
      } catch (e) { return (await caches.match(INDEX)) || Response.error(); }
    })());
  } else {
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
  }
});
