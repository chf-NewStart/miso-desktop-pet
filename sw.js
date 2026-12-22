// site.cjs injects a revision and integrity hashes for this one game.
const bundle = {"revision":"a04e127cc5ff78a44060","files":{"index.html":"sha256-RehLum8qI14II5AjIQM7dcgDya0/jsOgWaBtWxT2M50=","manifest.webmanifest":"sha256-sY/Yj8pcrNouIevcB2rkrVVxaa3N1FWZVROHoyaXCOE=","apple-touch-icon.png":"sha256-zre8aIyF7Ck4L4mAIDlbvzRaNLtsDY49q8dY57QUbOk=","icon-192.png":"sha256-EiFnst8rDotlr+kR3HK0rnKLAZM4MFjTQSfMCo12sbs=","icon-512.png":"sha256-SHxPRLCmg+DSL4JD+0+g33upyq+uQZIYTN4d6I/teK8="}};
const root = self.registration.scope;
const prefix = 'beat-sprint:' + encodeURIComponent(root) + ':';
const current = prefix + bundle.revision;
const page = new URL('index.html', root).href;
const files = new Map(Object.entries(bundle.files).map(([name, integrity]) =>
  [new URL(name, root).href, integrity]));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current);
    // addAll is atomic. A partial deployment leaves the old version intact.
    await cache.addAll(Array.from(files, ([url, integrity]) => new Request(url, {
      integrity, cache: 'reload', credentials: 'omit', redirect: 'error'
    })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== current).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const app = request.mode === 'navigate' &&
    [root, page].includes(url.origin + url.pathname);
  if (!app && !files.has(request.url)) return;
  event.respondWith((async () => {
    if (app) {
      // Revalidate HTML online, and use the installed version offline.
      // Never save server errors, redirects or links outside this build.
      try {
        const response = await fetch(request, {cache: 'no-cache'});
        if (response.status < 500) return response;
      } catch {}
    }
    const saved = await caches.match(app ? page : request.url, {cacheName: current});
    return saved || fetch(request);
  })());
});
