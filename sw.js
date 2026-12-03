// DRACOLIA service worker — cache versionné.
// Web/PWA : réseau d'abord + cache de secours (hors-ligne). La nouvelle version attend, puis le jeu affiche
// « Nouvelle version disponible ». APK (localhost) : contenu téléchargé en direct d'abord, sinon fichiers embarqués.
const VERSION = '0.2.0-mx7a87jw';
const CACHE = 'dracolia-' + VERSION, LIVE = 'dracolia-live';
const APP = self.location.hostname === 'localhost';
const CORE = ['./', 'index.html', 'css/style.css', 'js/main.js', 'js/data.js', 'js/art.js', 'js/dragon.js', 'js/scene.js', 'js/state.js', 'js/ui.js', 'js/audio.js', 'js/screens.js', 'js/battle.js', 'js/social.js', 'js/update.js', 'manifest.webmanifest', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => { })); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LIVE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; const u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (APP) { e.respondWith(caches.open(LIVE).then(c => c.match(r.url.split('?')[0]).then(m => m || c.match(r.url))).then(m => m || fetch(r))); return; }
  if (u.pathname.endsWith('version.json')) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; });
    return hit || net.catch(() => c.match('index.html'));
  })));
});
