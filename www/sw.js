const CACHE = 'duanma-shell-v32';
const SHELL = ['./', 'index.html', 'config.js', 'css/app.css', 'js/app.js', 'js/store.js', 'js/crypto.js', 'js/stickers.js', 'js/cache.js', 'js/wardrobe.js', 'js/rooms.js', 'js/cat.js', 'js/poses.js', 'js/rig.js', 'js/rigart.js', 'js/props.js', 'js/moves.js', 'js/actor.js', 'js/acts.js', 'js/plan.js', 'js/gem.js', 'js/matcha.js', 'js/mood.js', 'js/deed.js', 'widget/duanma.js', 'img/cat/rig.webp', 'img/cat/1.webp', 'img/cat/head.webp', 'js/art.js', 'js/decor.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('duanma-shell') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then((res) => { if (res.ok) c.put(e.request, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => c.match('index.html'));
  }));
});
