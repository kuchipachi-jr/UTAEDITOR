// オフライン用。つながるときは新しい版を取り、つながらないときは保存した版で開く
const V = 'utaeditor-7c69ff891f', FILES = ['./', './manifest.json', './js-yaml.min.js', './icon-180.png', './icon-192.png', './icon-512.png'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('utaeditor-') && k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(V), old = await c.match(key, { ignoreSearch: true }); if (!page && old) return old;
    const net = fetch(e.request, page ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok && page) c.put('./', r.clone()); return r; });
    if (!old) return net; return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(r => setTimeout(r, 4000, old))]);
  })());
});
