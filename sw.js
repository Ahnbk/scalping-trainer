/* 오프라인 캐시: 설치한 앱이 인터넷 없이도 열리게.
   index.html은 늘 새로 받아 보고(실패하면 캐시), 그 안에 적힌 css/js(?v=번호, 늦게 읽는 <link data-lazy> 포함)를 캐시에 담는다.
   ?v= 번호가 바뀌면 새 파일을 받으므로 고친 내용이 반영된다. 사용자 기록(localStorage)은 건드리지 않는다. */
const CACHE = 'scalping-trainer-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

async function cacheAssetsFrom(html, cache) {
  const urls = [...html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css)\?v=\d+)"/g)].map((m) => m[1]);
  await Promise.all(urls.map((u) => cache.match(u).then((hit) => hit || cache.add(u).catch(() => null))));
  // 예전 ?v= 번호 파일은 지운다 (버전마다 쌓이지 않게: 지금 index.html이 쓰는 것만 남김)
  if (!urls.length) return;
  const keep = new Set(urls.map((u) => new URL(u, self.registration.scope).href));
  for (const k of await cache.keys()) if (/\.(js|css)\?v=\w+$/.test(k.url) && !keep.has(k.url)) await cache.delete(k);
}
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    const res = await c.match('./index.html');
    if (res) await cacheAssetsFrom(await res.text(), c);
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (/\/manifest\.webmanifest$/.test(new URL(req.url).pathname)) { // 앱 이름·아이콘 정보는 늘 새로 (실패하면 캐시)
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(async (res) => { if (res.ok) (await caches.open(CACHE)).put(req, res.clone()); return res; }).catch(async () => (await (await caches.open(CACHE)).match(req)) || Response.error()));
    return;
  }
  const isPage = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (isPage) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) { c.put('./index.html', res.clone()); cacheAssetsFrom(await res.clone().text(), c); }
        return res;
      } catch (err) { return (await c.match('./index.html')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) c.put(req, res.clone());
    return res;
  })());
});
