// DRACOLIA — quêtes : 3 quotidiennes, 4 hebdomadaires et des succès à paliers.
// Récompenses multipliées selon le niveau du joueur (×(1 + niv × 0,15)).
import { DRAGONS, DRAGON, STAGES } from './data.js';
import { S, today, addXP, save } from './state.js';
const POOL_D = [
  { id: 'collect', n: 'Récolte {g} pièces d\'or', g: 600, r: { gold: 200 } },
  { id: 'feed', n: 'Nourris tes dragons {g} fois', g: 3, r: { gold: 150, food: 150 } },
  { id: 'hatch', n: 'Fais éclore {g} œuf', g: 1, r: { gems: 3 } },
  { id: 'breed', n: 'Lance {g} croisement', g: 1, r: { gold: 250 } },
  { id: 'win', n: 'Gagne {g} combats', g: 2, r: { gold: 200, gems: 2 } },
  { id: 'farm', n: 'Récolte {g} parcelles à la Ferme', g: 2, r: { food: 300 } },
  { id: 'ult', n: 'Lance {g} ultimes en combat', g: 2, r: { gems: 3 } },
  { id: 'stars3', n: 'Gagne un combat avec 3 étoiles', g: 1, r: { gold: 300 } },
];
const POOL_W = [
  { id: 'win', n: 'Gagne {g} combats', g: 15, r: { gems: 20, gold: 800 } },
  { id: 'breed', n: 'Lance {g} croisements', g: 5, r: { gems: 15, gold: 600 } },
  { id: 'hatch', n: 'Fais éclore {g} œufs', g: 5, r: { gems: 15, food: 800 } },
  { id: 'collect', n: 'Récolte {g} pièces d\'or', g: 12000, r: { gems: 20 } },
  { id: 'feed', n: 'Nourris tes dragons {g} fois', g: 25, r: { gems: 15, gold: 600 } },
  { id: 'ult', n: 'Lance {g} ultimes', g: 15, r: { gems: 15, food: 800 } },
];
// succès : valeur actuelle + paliers + gemmes par palier
const legends = () => DRAGONS.filter(d => d.legend && S.owned[d.id]).length;
export const ACH = [
  { id: 'species', n: 'Collectionneur', d: 'Découvre {g} espèces', v: () => DRAGONS.filter(d => S.owned[d.id]).length, t: [5, 10, 15, 20, 25, DRAGONS.length], gems: [5, 10, 15, 20, 30, 60] },
  { id: 'level', n: 'Éleveur', d: 'Monte un dragon au niveau {g}', v: () => Math.max(0, ...S.dragons.map(d => d.lvl)), t: [5, 10, 15, 20], gems: [5, 10, 20, 30] },
  { id: 'stages', n: 'Conquérant', d: 'Gagne {g} étapes de la carte', v: () => Object.keys(S.stages).length, t: [3, 10, 20, STAGES.length], gems: [5, 15, 25, 50] },
  { id: 'stars', n: 'Étoile montante', d: 'Obtiens {g} étoiles', v: () => Object.values(S.stages).reduce((a, b) => a + b, 0), t: [15, 45, 75, STAGES.length * 3], gems: [5, 15, 25, 50] },
  { id: 'habs', n: 'Architecte', d: 'Atteins {g} niveaux d\'habitats au total', v: () => Object.values(S.habs).reduce((a, h) => a + (h.built ? h.lvl : 0), 0), t: [4, 8, 14, 20], gems: [5, 10, 15, 25] },
  { id: 'legend', n: 'Légende vivante', d: 'Obtiens {g} dragons légendaires', v: legends, t: [1, 3, 5, DRAGONS.filter(d => d.legend).length], gems: [15, 25, 40, 80] },
  { id: 'wins', n: 'Champion', d: 'Gagne {g} combats', v: () => S.stats.wins, t: [10, 50, 150, 400], gems: [5, 10, 20, 40] },
  { id: 'bred', n: 'Généticien', d: 'Lance {g} croisements', v: () => S.stats.bred, t: [5, 25, 75, 200], gems: [5, 10, 20, 40] },
];
export const scale = () => 1 + S.lvl * .15;
const rnd = seed => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1e6, 7);
export const weekId = () => { const d = new Date(); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function pick(pool, n, seed) { const r = rnd(hash(seed)); return pool.map(p => [r(), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, p]) => p); }
export function ensure() {
  if (!S.q) S.q = { day: '', daily: [], week: '', weekly: [], ach: {} };
  const t = today(), w = weekId();
  if (S.q.day !== t) { S.q.day = t; S.q.daily = pick(POOL_D, 3, t + S.created).map(p => ({ id: p.id, k: POOL_D.indexOf(p), n: 0, c: 0 })); }
  if (S.q.week !== w) { S.q.week = w; S.q.weekly = pick(POOL_W, 4, w + S.created).map(p => ({ id: p.id, k: POOL_W.indexOf(p), n: 0, c: 0 })); }
  return S.q;
}
export const defD = q => POOL_D[q.k], defW = q => POOL_W[q.k];
export function track(ev, n = 1) {
  const Q = ensure(); let done = 0;
  for (const [list, def] of [[Q.daily, defD], [Q.weekly, defW]]) for (const q of list) { const D0 = def(q); if (q.id !== ev || q.c) continue; const was = q.n >= D0.g; q.n = Math.min(D0.g, q.n + n); if (!was && q.n >= D0.g) done++; }
  if (done && typeof window !== 'undefined' && window.__questDone) window.__questDone(done);
}
export const rewardOf = r => { const k = scale(); return { gold: r.gold ? Math.round(r.gold * k) : 0, food: r.food ? Math.round(r.food * k) : 0, gems: r.gems || 0 }; };
export function claim(kind, i) {
  const Q = ensure(); const q = (kind === 'd' ? Q.daily : Q.weekly)[i]; const D0 = (kind === 'd' ? defD : defW)(q);
  if (!q || q.c || q.n < D0.g) return null; q.c = 1; const r = rewardOf(D0.r); S.gold += r.gold; S.food += r.food; S.gems += r.gems; addXP(kind === 'd' ? 15 : 60); save(); return r;
}
export function achTier(a) { return (ensure().ach[a.id] || 0); } // nombre de paliers déjà réclamés
export function achClaimable(a) { const k = achTier(a); return k < a.t.length && a.v() >= a.t[k]; }
export function claimAch(a) { if (!achClaimable(a)) return null; const k = achTier(a); S.q.ach[a.id] = k + 1; const r = { gems: a.gems[k], gold: Math.round(300 * (k + 1) * scale()) }; S.gems += r.gems; S.gold += r.gold; addXP(30); save(); return r; }
export function claimableCount() {
  const Q = ensure(); return Q.daily.filter(q => !q.c && q.n >= defD(q).g).length + Q.weekly.filter(q => !q.c && q.n >= defW(q).g).length + ACH.filter(achClaimable).length;
}
