// DRACOLIA — état du joueur, sauvegarde localStorage, économie.
import { track } from './quests.js';
import { DRAGON, HABITATS, habSlots, habCap, habMult, goldPerMin, RARITY, xpNeed, feedCost, MAX_LVL, RUNES, DAILY, DECO_BONUS } from './data.js';
const KEY = 'dracolia.save.v1';
export const now = () => Date.now();
let uidc = 1;
export function newDragon(sp, lvl = 1) { return { uid: 'g' + now().toString(36) + (uidc++) + Math.random().toString(36).slice(2, 5), sp, lvl, runes: [null, null], hab: null, born: now() }; }

function fresh() {
  const t = now();
  const s = {
    v: 1, created: t, name: 'Dresseur', lvl: 1, xp: 0, gold: 400, gems: 20, food: 150,
    habs: { feu: { lvl: 1, built: true, last: t }, nature: { lvl: 1, built: true, last: t }, eau: { lvl: 0, built: false, last: t }, foudre: { lvl: 0, built: false, last: t } },
    dragons: [], eggs: [], hatchSlots: 2, breed: null, farm: [null, null, null],
    runes: [], seen: {}, owned: {}, stages: {}, daily: { last: '', streak: 0 }, tu: 0, team: [], reserve: null, deco: { inv: {}, slots: [null, null, null, null, null, null, null, null] }, skin: {}, skins: {}, exp: {}, sound: true, vol: { music: .55, sfx: .85 }, haptic: true, tuto: 0, stats: { battles: 0, wins: 0, bred: 0, hatched: 0 },
    friends: [], // voir social.js
  };
  const a = newDragon('braisillon', 2); a.hab = 'feu'; const b = newDragon('feuillu', 2); b.hab = 'nature';
  s.dragons.push(a, b); s.owned.braisillon = 1; s.owned.feuillu = 1; s.seen.braisillon = 1; s.seen.feuillu = 1;
  s.eggs.push({ sp: 'gouttelin', start: t, dur: 30, id: 'starter' }); // œuf cadeau de bienvenue (30 s)
  s.team = [a.uid, b.uid];
  return s;
}
export let S = load();
export function load() { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && r.v === 1) { const o = { ...fresh(), ...r }; if (!('tu' in r)) o.tu = 99; /* parties d'avant la v0.4 : pas de tutoriel */ return o; } } catch (e) { } return fresh(); }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
export function reset() { localStorage.removeItem(KEY); S = fresh(); save(); }
setInterval(save, 5000);
addEventListener('visibilitychange', () => { if (document.hidden) save(); });

const listeners = new Set();
export const onChange = f => listeners.add(f);
export const emit = (what) => { listeners.forEach(f => f(what)); save(); };

// --- Joueur ---
export function addXP(n) {
  S.xp += n; let up = 0;
  while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up++; S.gems += 5; }
  return up;
}
// --- Dragons ---
export const D = uid => S.dragons.find(d => d.uid === uid);
export function habOf(d) { return d.hab; }
export function canLiveIn(sp, el) { const E = DRAGON[sp].els; return DRAGON[sp].legend || E.includes(el); }
export function habDragons(el) { return S.dragons.filter(d => d.hab === el); }
export const slots = l => l ? habSlots(l) + (S.exp && S.exp.sanctuaire ? 1 : 0) : 0;
export const decoCount = () => (S.deco ? S.deco.slots.filter(Boolean).length : 0);
export const decoSlots = () => 5 + (S.exp && S.exp.jardins ? 3 : 0);
export function freeSlot(el) { const h = S.habs[el]; return h.built && habDragons(el).length < slots(h.lvl); }
export function autoPlace(d) { for (const el of DRAGON[d.sp].els.concat(['feu', 'eau', 'foudre', 'nature'])) if (canLiveIn(d.sp, el) && freeSlot(el)) { d.hab = el; return el; } d.hab = null; return null; }
export function habRate(el) { const h = S.habs[el]; if (!h.built) return 0; return habDragons(el).reduce((a, d) => a + goldPerMin(d.sp, d.lvl), 0) * habMult(h.lvl) * (1 + DECO_BONUS * decoCount()); }
export function habGold(el) { const h = S.habs[el]; if (!h.built) return 0; const r = habRate(el); return Math.min(habCap(h.lvl), Math.floor(r * (now() - h.last) / 60000)); }
export function collect(el) { const g = habGold(el); if (g <= 0) return 0; S.gold += g; S.habs[el].last = now(); addXP(Math.max(1, Math.round(g / 25))); track('collect', g); return g; }
// la production continue depuis l'ancien total quand on change un dragon de place
export function touchHab(el) { const g = habGold(el); S.gold += g; S.habs[el].last = now(); return g; }
export function feed(d) { const c = feedCost(d.lvl); if (d.lvl >= MAX_LVL || S.food < c) return false; if (d.hab) touchHab(d.hab); S.food -= c; d.lvl++; addXP(4 + d.lvl); track('feed'); return true; }
export function stats(d, extra = {}) {
  const sp = DRAGON[d.sp]; const [hp, atk, df, spd] = sp.st; const l = d.lvl;
  const o = { hp: Math.round(hp * (1 + .13 * (l - 1))), atk: Math.round(atk * (1 + .1 * (l - 1))), def: Math.round(df * (1 + .1 * (l - 1))), spd: Math.round((spd + l * .4) * 10) / 10, procs: [], regen: 0, ult: 0 };
  for (const rid of (d.runes || [])) { const r = rid && RUNES[S.runes.find(x => x.id === rid)?.k]; if (!r) continue;
    if (r.atk) o.atk = Math.round(o.atk * (1 + r.atk)); if (r.def) o.def = Math.round(o.def * (1 + r.def)); if (r.hp) o.hp = Math.round(o.hp * (1 + r.hp)); if (r.spd) o.spd += r.spd; if (r.proc) o.procs.push(r.proc); if (r.regen) o.regen += r.regen; if (r.ult) o.ult += r.ult; }
  return o;
}
export const power = d => { const s = stats(d); return Math.round(s.hp / 4 + s.atk * 2 + s.def * 1.5 + s.spd * 4); };
export function addRune(k) { const r = { id: 'r' + now().toString(36) + Math.random().toString(36).slice(2, 6), k, on: null }; S.runes.push(r); return r; }
export function equipRune(d, slot, rid) {
  // enlève la rune de son ancien porteur
  for (const x of S.dragons) x.runes = x.runes.map(v => v === rid ? null : v);
  const old = d.runes[slot]; if (old) { const r = S.runes.find(x => x.id === old); if (r) r.on = null; }
  d.runes[slot] = rid; if (rid) { const r = S.runes.find(x => x.id === rid); if (r) r.on = d.uid; }
}
// --- Vente / libération ---
export const SELL = { commun: 40, rare: 120, epique: 350, legendaire: 1200 };
export const sellValue = d => Math.round(SELL[DRAGON[d.sp].r] * (1 + d.lvl * .12));
export function release(d) {
  if (S.dragons.length <= 1) return 0; if (d.hab) touchHab(d.hab);
  for (const rid of d.runes) { const r = rid && S.runes.find(x => x.id === rid); if (r) r.on = null; }
  S.team = S.team.filter(u => u !== d.uid); if (S.reserve === d.uid) S.reserve = null;
  S.dragons = S.dragons.filter(x => x !== d); const v = sellValue(d); S.gold += v; return v;
}
// --- Œufs / couveuse ---
export function eggLeft(e) { return Math.max(0, e.start + e.dur * 1000 - now()) / 1000; }
export const speedCost = sec => Math.max(1, Math.ceil(sec / 180)); // 1 gemme / 3 min
export function addEgg(sp, dur) { if (S.eggs.length >= S.hatchSlots) return false; S.eggs.push({ sp, start: now(), dur: dur ?? RARITY[DRAGON[sp].r].hatch, id: 'e' + now().toString(36) + Math.random().toString(36).slice(2, 5) }); return true; }
export function hatch(e) {
  S.eggs = S.eggs.filter(x => x !== e); const d = newDragon(e.sp, 1); S.dragons.push(d);
  const isNew = !S.owned[e.sp]; S.owned[e.sp] = (S.owned[e.sp] || 0) + 1; S.seen[e.sp] = 1; S.stats.hatched++;
  const place = autoPlace(d); if (place) touchHab(place);
  let gems = 0; if (isNew) { gems = RARITY[DRAGON[e.sp].r].gems; S.gems += gems; }
  if (S.team.length < 3) S.team.push(d.uid);
  track('hatch'); addXP(isNew ? 40 : 15); return { d, isNew, gems, place };
}
// --- Jour ---
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function dailyReady() { return S.daily.last !== today(); }
export function claimDaily() {
  const y = new Date(Date.now() - 864e5); const ys = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
  S.daily.streak = S.daily.last === ys ? S.daily.streak + 1 : 1; S.daily.last = today();
  const day = (S.daily.streak - 1) % 7; const r = DAILY[day]; return { day, r };
}
export function fmtT(sec) { sec = Math.ceil(sec); if (sec >= 3600) return `${Math.floor(sec / 3600)} h ${String(Math.floor(sec % 3600 / 60)).padStart(2, '0')}`; if (sec >= 60) return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; return `${sec} s`; }
export function fmtN(n) { n = Math.floor(n); if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' M'; if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace('.', ',') + ' k'; return n.toLocaleString('fr-FR'); }
