// DRACOLIA v0.5 — outils partagés des nouveaux modes : hasard déterministe, adversaires fantômes,
// choix d'équipe, codes d'échange, icônes du menu Aventures.
import { DRAGON, DRAGONS, ELEMENTS } from './data.js';
import { S, D, emit, power, fmtN } from './state.js';
import { drawD, dragonSVG, elIcon, starChip, ICON } from './art.js';
import { modal, toast } from './ui.js';
import { sfx } from './audio.js';

export const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261) >>> 0;
export function rng(seed) { let x = (typeof seed === "number" ? seed : hash(seed)) || 1; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0 || 1; const f = () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; f(); f(); f(); return f; }
export const pickR = (r, a) => a[Math.floor(r() * a.length)];
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const weekNo = (d = new Date()) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 100 + Math.ceil(((t - y0) / 864e5 + 1) / 7); };
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}`;
export const isDecember = () => new Date().getMonth() === 11;
export const isWeekend = () => { const g = new Date().getDay(); return g === 0 || g === 6 || (g === 5 && new Date().getHours() >= 18); };

// --- joueurs fantômes (noms originaux) ---
const N1 = ['Lina', 'Noé', 'Maël', 'Inès', 'Tom', 'Jade', 'Léo', 'Zoé', 'Sacha', 'Nina', 'Hugo', 'Lou', 'Axel', 'Emma', 'Nils', 'Mila', 'Yanis', 'Rose', 'Enzo', 'Lya', 'Théo', 'Iris', 'Malo', 'Alba', 'Kenzo', 'Elsa', 'Timéo', 'Luna', 'Gabin', 'Nour'];
const N2 = ['Braise', 'Givre', 'Écaille', 'Orage', 'Lune', 'Sève', 'Plume', 'Croc', 'Brume', 'Étoile', 'Volcan', 'Ciel', 'Rune', 'Aube', 'Nuage', 'Corne'];
export const ghostName = r => `${pickR(r, N1)}${pickR(r, N2)}${Math.floor(r() * 90 + 10)}`;
const POOL = DRAGONS.filter(d => !d.event);
// équipe fantôme : niveau visé + étoiles selon la puissance
export function ghostTeam(r, lvl, n = 3, opts = {}) {
  const pool = opts.els ? POOL.filter(d => d.els.some(e => opts.els.includes(e))) : POOL;
  const legOk = lvl >= 14; const out = [];
  for (let i = 0; i < n; i++) { let sp; do { sp = pickR(r, pool); } while (sp.legend && !legOk && r() < .9);
    const l = Math.max(1, Math.round(lvl + (r() - .5) * 3)); const star = l > 20 ? Math.min(3, Math.floor((l - 20) / 5) + 1) : 0; out.push([sp.id, Math.min(35, l), star]); }
  return out;
}
export const teamPower = () => { const t = S.team.map(D).filter(Boolean); return t.length ? Math.round(t.reduce((a, d) => a + power(d), 0) / t.length) : 0; };
export const teamLvl = () => { const t = S.team.map(D).filter(Boolean); return t.length ? t.reduce((a, d) => a + d.lvl, 0) / t.length : 1; };

// --- choix de l'équipe (3 + réserve) avant un combat de mode ---
export async function pickTeam(title, infoHtml, go = 'COMBATTRE !') {
  S.team = S.team.filter(u => D(u)); if (!S.team.length) S.team = S.dragons.slice(0, 3).map(d => d.uid);
  if (S.reserve && (!D(S.reserve) || S.team.includes(S.reserve))) S.reserve = null;
  const busy = u => (S.exps || []).some(e => e.uids.includes(u));
  S.team = S.team.filter(u => !busy(u)); if (S.reserve && busy(S.reserve)) S.reserve = null;
  const ok = await modal({ title, cls: 'prep', sub: `${infoHtml}<h3>Ton équipe <small>(3 + 1 réserve · touche pour changer)</small></h3><div class="team" id="teamPick"></div>`,
    actions: [{ label: go, cls: 'orange big', value: 1 }],
    onOpen: mm => { const draw = () => { const t = mm.querySelector('#teamPick'); t.innerHTML = [0, 1, 2, 3].map(k => { const d = D(k === 3 ? S.reserve : S.team[k]); return `<button class="tm ${k === 3 ? 'res' : ''}" data-k="${k}">${k === 3 ? '<em class="rtag">Réserve</em>' : ''}${d ? `<div class="tm-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>niv. ${d.lvl} ${starChip(d.star)}</small>` : '<i>+</i><small>Vide</small>'}</button>`; }).join('');
      t.querySelectorAll('.tm').forEach(b => b.onclick = async () => { const k = +b.dataset.k; const v = await modal({ title: 'Choisir un dragon', sub: `<div class="plist">${S.dragons.filter(d => !busy(d.uid)).sort((a, b) => power(b) - power(a)).map(d => `<button class="pl ${S.team.includes(d.uid) || S.reserve === d.uid ? 'on' : ''}" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>niv. ${d.lvl} ${starChip(d.star)} · ${power(d)}</small></button>`).join('')}</div>`, actions: [{ label: 'Retirer', cls: 'soft', value: 'x' }], onOpen: (m2, close) => m2.querySelectorAll('[data-u]').forEach(x => x.onclick = () => close(x.dataset.u)) });
        if (!v) return;
        if (k === 3) { if (v === 'x') S.reserve = null; else { const j = S.team.indexOf(v); if (j >= 0) S.team.splice(j, 1, ...(S.reserve ? [S.reserve] : [])); S.reserve = v; } S.team = S.team.filter(Boolean).slice(0, 3); emit('team'); return draw(); }
        const team = S.team.slice(); if (v === 'x') team.splice(k, 1); else { if (S.reserve === v) S.reserve = team[k] || null; const j = team.indexOf(v); if (j >= 0) team.splice(j, 1, team[k]); team[k] = v; } S.team = team.filter(Boolean).slice(0, 3); emit('team'); draw(); }); }; draw(); } });
  if (!ok) return false; if (!S.team.length) { toast('Choisis au moins un dragon.'); return false; } return true;
}
export const foesHtml = foes => `<div class="foes">${foes.map(([sp, l, st], k) => `<div class="fo"><div class="fo-a">${dragonSVG(sp, { flip: true, lvl: l, star: st })}</div><b>${DRAGON[sp].n}</b><small>${DRAGON[sp].els.map(e => elIcon(e, 13)).join('')} niv. ${l} ${starChip(st)}</small></div>`).join('')}</div>`;
export const rewHtml = r => `<div class="rew">${[r.gold && `${ICON.gold(18)} ${fmtN(r.gold)}`, r.food && `${ICON.food(18)} ${fmtN(r.food)}`, r.gems && `${ICON.gem(18)} ${r.gems}`, r.ess && `<b class="essi">✦</b> ${r.ess}`, r.txt].filter(Boolean).join(' · ')}</div>`;

// --- codes (équipe, échange) : JSON compact + somme de contrôle, sans serveur ---
export function encode(obj) { const j = JSON.stringify(obj); const b = btoa(unescape(encodeURIComponent(j))).replace(/=+$/, ''); return 'DRA-' + b + '-' + (hash(j + 'dracolia') % 46656).toString(36).toUpperCase().padStart(3, '0'); }
export function decode(code) { try { const m = String(code).trim().match(/^DRA-([A-Za-z0-9+/]+)-([0-9A-Z]{3})$/); if (!m) return null; const j = decodeURIComponent(escape(atob(m[1]))); if ((hash(j + 'dracolia') % 46656).toString(36).toUpperCase().padStart(3, '0') !== m[2]) return null; return JSON.parse(j); } catch (e) { return null; } }
export async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Code copié !'); } catch (e) { toast('Copie impossible : sélectionne le code à la main.'); } }

// --- icônes du menu Aventures (SVG maison) ---
const G = (d, c1, c2 = '#2A1A06') => `<svg viewBox="0 0 48 48" width="40" height="40"><g stroke="${c2}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${d.replace(/F1/g, c1)}</g></svg>`;
export const HUBI = {
  tower: G('<path d="M16 42V14l8-8 8 8v28z" fill="F1"/><path d="M12 42h24M20 22h8M20 30h8" fill="none"/><path d="M22 42v-6h4v6" fill="#5A3410"/>', '#B48AE8'),
  dungeon: G('<path d="M6 42c2-14 8-24 18-24s16 10 18 24z" fill="#6A5A4A"/><path d="M16 42c1-8 4-13 8-13s7 5 8 13z" fill="#1A1208"/><path d="M14 16l4-8 3 7M30 14l4-7 2 9" fill="F1"/>', '#5CE0FF'),
  arena: G('<path d="M24 6l14 6v10c0 10-6 17-14 20-8-3-14-10-14-20V12z" fill="F1"/><path d="M18 24l4 4 8-9" fill="none" stroke="#fff"/>', '#FF5A5A'),
  wboss: G('<circle cx="24" cy="26" r="15" fill="F1"/><path d="M14 14l-4-8 9 5M34 14l4-8-9 5" fill="#FFD23F"/><circle cx="19" cy="24" r="3" fill="#fff"/><circle cx="29" cy="24" r="3" fill="#fff"/><path d="M18 33q6 4 12 0" fill="none"/>', '#7A3AC8'),
  exp: G('<path d="M8 40l10-26 6 10 6-14 10 30z" fill="F1"/><path d="M30 10v-6l6 2-6 2" fill="#FF5A5A"/>', '#7FC46A'),
  event: G('<path d="M24 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="F1"/>', '#FFD23F'),
  xmas: G('<path d="M24 4l12 16h-6l9 12h-7l8 10H8l8-10H9l9-12h-6z" fill="F1"/><circle cx="20" cy="28" r="2.4" fill="#FF3B3B"/><circle cx="28" cy="36" r="2.4" fill="#FFD23F"/><circle cx="27" cy="20" r="2" fill="#3BA3FF"/>', '#3FAE4A'),
  clan: G('<path d="M10 8h28v18c0 8-6 13-14 16-8-3-14-8-14-16z" fill="F1"/><path d="M24 14l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z" fill="#FFD23F"/>', '#3B7BFF'),
  games: G('<rect x="6" y="14" width="36" height="22" rx="11" fill="F1"/><path d="M15 21v8M11 25h8" fill="none" stroke="#fff"/><circle cx="31" cy="23" r="2.4" fill="#FFD23F"/><circle cx="36" cy="28" r="2.4" fill="#FF5A5A"/>', '#5A6AE8'),
  worlds: G('<circle cx="24" cy="24" r="18" fill="F1"/><path d="M10 18c6 2 8-4 14-2s4 8 10 6M8 28c6-2 10 4 16 2" fill="none" stroke="#fff"/>', '#2FA8FF'),
  codex: G('<path d="M8 8h14c2 0 2 2 2 2s0-2 2-2h14v30H26c-2 0-2 2-2 2s0-2-2-2H8z" fill="F1"/><path d="M24 10v30" fill="none"/>', '#C8322A'),
  craft: G('<path d="M10 38l16-16 4 4-16 16z" fill="#8A5A20"/><path d="M26 10l12 12-6 6-12-12z" fill="F1"/>', '#9AA8C0'),
  cook: G('<path d="M8 22h32c0 10-7 16-16 16S8 32 8 22z" fill="F1"/><path d="M18 16c0-4 4-4 4-8M26 16c0-4 4-4 4-8" fill="none"/>', '#FF8A1E'),
  market: G('<path d="M8 18h32l-3 22H11z" fill="F1"/><path d="M16 18c0-8 16-8 16 0" fill="none"/><circle cx="24" cy="29" r="4" fill="#FFD23F"/>', '#E85AA8'),
  profile: G('<circle cx="24" cy="17" r="9" fill="F1"/><path d="M8 42c0-10 7-15 16-15s16 5 16 15z" fill="F1"/>', '#FFB07A'),
  photo: G('<rect x="6" y="14" width="36" height="24" rx="4" fill="F1"/><circle cx="24" cy="26" r="7" fill="#fff"/><path d="M16 14l3-5h10l3 5" fill="F1"/>', '#5A6A7A'),
  story: G('<path d="M10 6h24l4 4v32H10z" fill="F1"/><path d="M16 16h16M16 23h16M16 30h10" fill="none"/>', '#E8C878'),
  pets: G('<ellipse cx="24" cy="28" rx="14" ry="12" fill="F1"/><circle cx="19" cy="26" r="2.4" fill="#1A1208"/><circle cx="29" cy="26" r="2.4" fill="#1A1208"/><path d="M12 20l-2-10 8 6M36 20l2-10-8 6" fill="F1"/>', '#FFC2CE'),
  trade: G('<path d="M8 18h26l-6-6M40 30H14l6 6" fill="none" stroke-width="3.4"/>', '#4CC94A'),
  season: G('<path d="M14 6h20v8c0 7-4 12-10 12s-10-5-10-12z" fill="F1"/><path d="M24 26v8M16 42h16l-2-8H18z" fill="#8A5A20"/>', '#FFD23F'),
  cal: G('<rect x="8" y="10" width="32" height="30" rx="4" fill="#fff"/><path d="M8 18h32" fill="none"/><rect x="8" y="10" width="32" height="8" fill="F1"/><path d="M16 6v8M32 6v8" fill="none"/><path d="M18 28l4 4 8-8" fill="none" stroke="#4CC94A"/>', '#FF5A5A'),
  secret: G('<path d="M24 42S6 30 6 17A9 9 0 0 1 24 13a9 9 0 0 1 18 4c0 13-18 25-18 25z" fill="F1"/><text x="24" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" stroke="none">?</text>', '#B45CFF'),
  mount: G('<path d="M6 30c8-2 12-10 18-10s10 6 18 4c-4 8-10 12-18 12S10 34 6 30z" fill="F1"/><path d="M22 20l-6-10 10 6M28 21l6-9-1 10" fill="F1"/>', '#3BA3FF'),
};
export const say = t => { toast(t); sfx.tap(); };
