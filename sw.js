// DRACOLIA service worker — cache versionné.
// Web/PWA : réseau d'abord + cache de secours (hors-ligne). La nouvelle version attend, puis le jeu affiche
// « Nouvelle version disponible ». APK (localhost) : contenu téléchargé en direct d'abord, sinon fichiers embarqués.
const VERSION = '0.3.0-mx7auolt';
const CACHE = 'dracolia-' + VERSION, LIVE = 'dracolia-live';
const APP = self.location.hostname === 'localhost';
const CORE = ['./', 'index.html', 'css/style.css', 'js/main.js', 'js/data.js', 'js/art.js', 'js/dragon.js', 'js/scene.js', 'js/state.js', 'js/ui.js', 'js/audio.js', 'js/screens.js', 'js/battle.js', 'js/social.js', 'js/update.js', 'manifest.webmanifest', 'fonts/fredoka-latin-600-normal.woff2', 'fonts/fredoka-latin-700-normal.woff2', 'icons/icon-192.png', 'img/dr/abyssor.webp', 'img/dr/aurelia.webp', 'img/dr/braisillon.webp', 'img/dr/cendrelis.webp', 'img/dr/eternyx.webp', 'img/dr/etincelle.webp', 'img/dr/feuillu.webp', 'img/dr/fulgurain.webp', 'img/dr/gouttelin.webp', 'img/dr/marecor.webp', 'img/dr/marevoile.webp', 'img/dr/pyrocorne.webp', 'img/dr/solarion.webp', 'img/dr/sylvecorne.webp', 'img/dr/tempelierre.webp', 'img/dr/tempetin.webp', 'img/dr/vaporis.webp', 'img/dr/voltigrif.webp', 'img/egg/eau-foudre.webp', 'img/egg/eau-nature.webp', 'img/egg/eau.webp', 'img/egg/feu-eau.webp', 'img/egg/feu-foudre.webp', 'img/egg/feu-nature.webp', 'img/egg/feu.webp', 'img/egg/foudre-nature.webp', 'img/egg/foudre.webp', 'img/egg/legend.webp', 'img/egg/myst.webp', 'img/egg/nature.webp', 'img/ped/eau.webp', 'img/ped/feu.webp', 'img/ped/foudre.webp', 'img/ped/nature.webp'];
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
