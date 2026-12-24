const V = 'rihlat-rooh-__V__', B = '__B__', PRE = __PRE__;
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(PRE.map(u => new Request(u, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rihlat-rooh-') && x !== V && x !== 'rihlat-rooh-media').map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data === 'skip') skipWaiting(); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(B) || u.pathname.startsWith(B + 'admin') || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true, cacheName: V }); if (hit) return hit;
    try {
      const r = await fetch(e.request);
      if (r.ok && /\/(media|og)\//.test(u.pathname)) (await caches.open('rihlat-rooh-media')).put(e.request, r.clone());
      return r;
    } catch (x) { return (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match(B + '404.html') : Response.error()); }
  })());
});
