const CACHE = 'duanma-shell-v39';
const SHELL = ['./', 'index.html', 'config.js', 'css/app.css', 'js/app.js', 'js/store.js', 'js/crypto.js', 'js/stickers.js', 'js/cache.js', 'js/wardrobe.js', 'js/rooms.js', 'js/cat.js', 'js/poses.js', 'js/rig.js', 'js/rigart.js', 'js/props.js', 'js/moves.js', 'js/actor.js', 'js/acts.js', 'js/plan.js', 'js/gem.js', 'js/matcha.js', 'js/mood.js', 'js/deed.js', 'js/open.js', 'js/face.js', 'js/push.js', 'js/live.js', 'js/places.js', 'js/vn.js', 'js/map.js', 'widget/duanma.js', 'img/cat/rig.webp', 'img/cat/1.webp', 'img/cat/head.webp', 'js/art.js', 'js/decor.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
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
let turn = Promise.resolve();
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json() || {}; } catch { d = {}; }
  turn = turn.catch(() => {}).then(async () => {
    await self.registration.showNotification(d.t || 'Dự án ma', { body: d.b || 'Có tin mới', icon: 'icons/icon-192.png', data: { go: d.o || 'chat' }, tag: d.g || 'duanma', renotify: !d.g || !!d.r });
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => c.visibilityState === 'visible');
    const shown = await self.registration.getNotifications().catch(() => []);
    if (open.length) {
      shown.forEach((n) => n.close());
      open.forEach((c) => c.postMessage({ fresh: 1 }));
    } else if (self.navigator.setAppBadge) await self.navigator.setAppBadge(shown.length || 1).catch(() => {});
  });
  e.waitUntil(turn);
});
self.addEventListener('notificationclick', (e) => {
  const go = (e.notification.data || {}).go || 'chat';
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
    const c = l[0];
    if (!c) return self.clients.openWindow(`./#${go}`);
    c.postMessage({ go });
    return c.focus();
  }));
});
