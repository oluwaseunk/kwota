// Kwota offline worker: keeps the app files on the device so it opens without internet.
// 1.5.3: a new version waits until the user taps Update now in Kwota.
const CACHE = 'kwota-v1.5.3';
const FILES = ["./", "./index.html", "./config.js", "./jspdf.umd.min.js", "./manifest.webmanifest", "./icon-192-v15b.png", "./icon-512-v15b.png", "./icon-maskable-512-v15b.png", "./apple-touch-icon-v15b.png", "./kwota-icon.png", "./kwota-word.png", "./logo-drive.png", "./logo-onedrive.png", "./logo-dropbox.png", "./terms.html", "./privacy.html", "./auth.html", "./fonts/pjs-500.woff2", "./fonts/pjs-600.woff2", "./fonts/pjs-700.woff2", "./fonts/pjs-800.woff2", "./fonts/pjs-ext-500.woff2", "./fonts/pjs-ext-600.woff2", "./fonts/pjs-ext-700.woff2", "./fonts/pjs-ext-800.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const mine = req => caches.open(CACHE).then(c => c.match(req, {ignoreSearch: true}));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin && !url.hostname.includes('fonts.')) return; // the relay and other sites go straight to the network
  // config.js and the "what's new" note: network first, so changes arrive
  if (url.pathname.endsWith('/config.js') || url.pathname.endsWith('/whats-new.json')) {
    e.respondWith(fetch(e.request).then(res => { if (res.ok && url.pathname.endsWith('/config.js')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }).catch(() => mine(e.request)));
    return;
  }
  // the app itself comes from this version's own copy, so a new version only takes over after Update now
  if (e.request.mode === 'navigate') {
    e.respondWith(mine('./index.html').then(hit => hit || fetch(e.request)));
    return;
  }
  e.respondWith(mine(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => mine('./index.html'))));
});
