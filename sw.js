// Kwota offline worker: keeps the app files on the device so it opens without internet.
const CACHE = 'kwota-v1.5.1';
const FILES = ["./", "./index.html", "./config.js", "./jspdf.umd.min.js", "./manifest.webmanifest", "./icon-192-v15.png", "./icon-512-v15.png", "./icon-maskable-512-v15.png", "./apple-touch-icon-v15.png", "./kwota-icon.png", "./kwota-word.png", "./logo-drive.png", "./logo-onedrive.png", "./logo-dropbox.png", "./terms.html", "./privacy.html", "./auth.html", "./fonts/pjs-500.woff2", "./fonts/pjs-600.woff2", "./fonts/pjs-700.woff2", "./fonts/pjs-800.woff2", "./fonts/pjs-ext-500.woff2", "./fonts/pjs-ext-600.woff2", "./fonts/pjs-ext-700.woff2", "./fonts/pjs-ext-800.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin && !url.hostname.includes('fonts.')) return; // the relay and other sites go straight to the network
  // config.js and pages: try the network first so changes arrive, fall back to the copy on the device
  if (url.pathname.endsWith('/config.js') || e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
