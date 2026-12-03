// DRACOLIA v0.5 — notifications locales (œufs, croisements, expéditions, récompense du jour).
// Android : plugin Capacitor LocalNotifications. PWA : API Notification si l'onglet est ouvert (au mieux).
import { S, now } from './state.js';
const LN = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
let pending = [];
async function perm() { const p = LN(); if (p) { try { const r = await p.requestPermissions(); return r.display === 'granted'; } catch (e) { return false; } }
  if ('Notification' in window) { if (Notification.permission === 'granted') return true; if (Notification.permission !== 'denied') return (await Notification.requestPermission()) === 'granted'; } return false; }
export async function enableNotif(on) { S.notif = !!on; if (on) return perm(); return false; }
// planifie : [{id, at (ms), title, body}]
export async function plan(list) { if (!S.notif) return; list = list.filter(x => x.at > now() + 30e3).slice(0, 20); const p = LN();
  if (p) { try { const ids = (await p.getPending()).notifications.map(n => ({ id: n.id })); if (ids.length) await p.cancel({ notifications: ids }); if (list.length) await p.schedule({ notifications: list.map(x => ({ id: x.id, title: x.title, body: x.body, schedule: { at: new Date(x.at), allowWhileIdle: true } })) }); } catch (e) { } return; }
  pending.forEach(clearTimeout); pending = [];
  if ('Notification' in window && Notification.permission === 'granted') for (const x of list) if (x.at - now() < 6 * 3600e3) pending.push(setTimeout(() => { if (document.hidden) try { new Notification(x.title, { body: x.body, icon: 'icons/icon-192.png' }); } catch (e) { } }, x.at - now())); }
export function planAll() { const L = []; let id = 1;
  for (const e of S.eggs) L.push({ id: id++, at: e.start + e.dur * 1000, title: 'Un œuf va éclore ! 🥚', body: 'Viens accueillir ton nouveau dragon dans la couveuse.' });
  if (S.breed && S.breed.end) L.push({ id: 50, at: S.breed.end, title: 'Croisement terminé 💞', body: 'Un nouvel œuf t\'attend !' });
  for (const x of S.exps || []) if (x.end) L.push({ id: 60 + (id++), at: x.end, title: 'Expédition terminée 🧭', body: 'Tes dragons sont rentrés avec des trésors.' });
  const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(10, 0, 0, 0); L.push({ id: 99, at: +t, title: 'Ta récompense du jour est prête 🎁', body: 'Ne casse pas ta série de connexion !' });
  plan(L); }
window.__notifyPlan = planAll;
