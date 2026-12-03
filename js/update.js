// DRACOLIA — mises à jour : (1) PWA : nouveau service worker -> toast « Nouvelle version disponible »,
// (2) APK : contenu du jeu téléchargé en direct depuis l'hébergement web, (3) nouvelle version de l'APK.
import { VERSION } from './data.js';
import { modal, toast } from './ui.js';
export const REMOTE = 'https://flanix7.github.io/dc-p4w8n2rz/';
const ua = navigator.userAgent.match(/DracoliaAPK\/(\d+)/);
export const isApp = !!ua; export const shellCode = ua ? +ua[1] : 0;
async function getJSON(url) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); }

export function newVersionToast(onTap) {
  let t = document.querySelector('#upd'); if (t) return;
  t = document.createElement('button'); t.id = 'upd'; t.innerHTML = '✨ Nouvelle version disponible <b>Mettre à jour</b>'; document.body.append(t);
  t.onclick = () => { t.remove(); onTap(); };
}
export function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) newVersionToast(() => w.postMessage('skip')); });
    if (reg.waiting && navigator.serviceWorker.controller) newVersionToast(() => reg.waiting.postMessage('skip'));
    reg.addEventListener('updatefound', () => watch(reg.installing));
    setInterval(() => reg.update().catch(() => { }), 10 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { }); });
  }).catch(() => { });
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloading) return; reloading = true; location.reload(); });
}
export async function checkUpdates({ manual = false } = {}) {
  let remote; try { remote = await getJSON(REMOTE + 'version.json?t=' + Date.now()); } catch { if (manual) toast('Impossible de vérifier (pas de connexion ?)'); return 'offline'; }
  if (isApp && remote.apk && remote.apk.versionCode > shellCode && remote.apk.url) {
    const k = 'dr.skipApk';
    if (manual || localStorage.getItem(k) != remote.apk.versionCode) {
      const r = await modal({ title: 'Nouvelle version de Dracolia', sub: `La version ${remote.apk.versionName} de l'appli est disponible.<br>${remote.apk.notes || ''}`, actions: [{ label: 'Télécharger', cls: 'orange', value: 'dl' }, { label: 'Plus tard', cls: 'soft', value: 'later' }], closable: false });
      if (r === 'dl') window.open(remote.apk.url, '_blank'); else localStorage.setItem(k, remote.apk.versionCode);
      return 'apk';
    }
  }
  if (isApp && remote.build) {
    let local = {}; try { local = JSON.parse(localStorage.getItem('dr.live') || '{}'); } catch { }
    let bundled = {}; try { bundled = await getJSON('version.json?b=1'); } catch { }
    const known = { ...(bundled.files || {}), ...(local.files || {}) };
    const changed = Object.keys(remote.files || {}).filter(f => known[f] !== remote.files[f]);
    if (changed.length && 'caches' in window) {
      try {
        const got = await Promise.all(changed.map(async f => { const r = await fetch(REMOTE + f + '?t=' + remote.build, { cache: 'no-store' }); if (!r.ok) throw f; return [f, r]; }));
        const cache = await caches.open('dracolia-live');
        for (const [f, r] of got) await cache.put(new URL(f, location.href).href, r);
        localStorage.setItem('dr.live', JSON.stringify({ build: remote.build, files: { ...known, ...remote.files } }));
        newVersionToast(() => location.reload());
        return 'live';
      } catch (e) { if (manual) toast('Mise à jour impossible pour le moment'); return 'error'; }
    }
    if (manual) toast('Tu as déjà la dernière version !'); return 'ok';
  }
  if (manual) { if (remote.web && remote.web !== VERSION) toast('Une nouvelle version arrive : relance le jeu.'); else toast('Tu as déjà la dernière version !'); }
  return 'ok';
}
