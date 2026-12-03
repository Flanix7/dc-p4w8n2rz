// DRACOLIA v0.5 — compte & sauvegarde cloud. Tant que config.js est vide : mode local uniquement,
// avec export / import de la sauvegarde par code (copier-coller ou fichier).
import { S, save, migrate } from './state.js';
import { FIREBASE, PROVIDERS, ONLINE } from './config.js';
import { modal, toast } from './ui.js';
import { copyText } from './kit.js';
const KEY = 'dracolia.save.v1';
export const cloudReady = () => ONLINE;
export function accountHTML() {
  const g = ONLINE && PROVIDERS.google, f = ONLINE && PROVIDERS.facebook;
  return `<div class="acct"><p class="muted small">${ONLINE ? 'Connecte-toi pour sauvegarder ta partie dans le cloud.' : 'Comptes en ligne : bientôt disponibles. Ta partie est sauvegardée sur cet appareil ; utilise l\'export pour la transférer.'}</p>
    <button class="btn sso g" id="ssoG" ${g ? '' : 'disabled'}><svg viewBox="0 0 24 24" width="18" height="18"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853"/><path d="M6.4 14a6 6 0 0 1 0-4V7.4H3.1a10 10 0 0 0 0 9.2z" fill="#FBBC05"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#EA4335"/></svg> Connexion Google ${g ? '' : '<em>Bientôt</em>'}</button>
    <button class="btn sso f" id="ssoF" ${f ? '' : 'disabled'}><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.4 21v-7h2.3l.4-2.8h-2.7V9.5c0-.8.3-1.4 1.4-1.4h1.4V5.6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2.1H8.3V14h2.3v7z" fill="#fff"/></svg> Connexion Facebook ${f ? '' : '<em>Bientôt</em>'}</button>
    <div class="row2"><button class="btn soft" id="svEx">Exporter ma sauvegarde</button><button class="btn soft" id="svIm">Importer une sauvegarde</button></div></div>`;
}
export function bindAccount(root) {
  const ex = root.querySelector('#svEx'), im = root.querySelector('#svIm');
  if (ex) ex.onclick = async () => { save(); const raw = localStorage.getItem(KEY) || ''; const code = 'DRASAVE-' + btoa(unescape(encodeURIComponent(raw)));
    await modal({ title: 'Exporter ma sauvegarde', sub: `<p class="muted small">Copie ce code et colle-le sur ton autre appareil (Paramètres › Importer).</p><textarea class="code" readonly>${code}</textarea>`, actions: [{ label: 'Copier', cls: 'orange', value: 1 }, { label: 'Fermer', cls: 'soft', value: 0 }], onOpen: (m, close) => { m.querySelector('[data-i="0"]').onclick = async () => { await copyText(code); toast('Code copié !'); close(1); }; } }); };
  if (im) im.onclick = async () => { let v = '';
    const ok = await modal({ title: 'Importer une sauvegarde', sub: `<p class="muted small">⚠️ Remplace ta partie actuelle sur cet appareil.</p><textarea class="code" id="imT" placeholder="DRASAVE-…"></textarea>`, actions: [{ label: 'Importer', cls: 'red', value: 1 }, { label: 'Annuler', cls: 'soft', value: 0 }], onOpen: m => m.querySelector('#imT').oninput = e => v = e.target.value.trim() });
    if (!ok) return; try { const raw = decodeURIComponent(escape(atob(v.replace(/^DRASAVE-/, '')))); const o = JSON.parse(raw); if (!o || o.v !== 1 || !Array.isArray(o.dragons)) throw 0; migrate(o); localStorage.setItem(KEY, JSON.stringify(o)); toast('Sauvegarde importée, redémarrage…'); setTimeout(() => location.reload(), 800); } catch (e) { toast('Code invalide.'); } };
}
