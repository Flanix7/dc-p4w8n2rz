// DRACOLIA v0.5 — modes de jeu : Tour infinie, Mines de cristal (matériaux), Atelier (runes + cuisine),
// Arène (JcJ asynchrone contre équipes « instantané »), saisons classées, boss mondial du week-end,
// événements (dragon de la semaine, Noël), expéditions, échanges par code.
import { DRAGON, DRAGONS, ELEMENTS, EL_KEYS, RUNES, RARITY, BOSSES } from './data.js';
import { S, D, emit, now, addRune, addEgg, addXP, fmtN, fmtT, power, newDragon, autoPlace, touchHab } from './state.js';
import { drawD, dragonSVG, elIcon, starChip, ICON, runeSVG, eggSVG } from './art.js';
import { modal, sheet, toast, confetti, h } from './ui.js';
import { sfx } from './audio.js';
import { openBattle } from './battle.js';
import { track } from './quests.js';
import { rng, hash, pickR, dayKey, weekNo, monthKey, isDecember, isWeekend, ghostName, ghostTeam, teamLvl, teamPower, pickTeam, foesHtml, rewHtml, encode, decode, copyText, HUBI } from './kit.js';

const W8 = ['clair', 'pluie', 'canicule', 'orage', 'brume', 'blizzard'];
export const ESS = n => `<b class="essi">✦</b> ${n}`;
const fight = (st, done) => { sfx.whoosh(); openBattle(st, S.team.slice(), (r, R) => { emit('battle'); done && done(r, R); }, S.reserve); };
const closeAll = () => document.querySelectorAll('.sheet,.modal').forEach(m => m.remove());

// ================= Tour infinie =================
export function towerFloor(f) {
  const r = rng('tour' + f); const boss = f % 10 === 0; const lvl = Math.round(2 + f * .82);
  const foes = ghostTeam(r, lvl, f < 4 ? 2 : 3);
  const st = { n: `Tour · étage ${f}`, w: W8[f % 6], foes, custom: 1, em: f > 45 ? +(1 + (f - 45) * .025).toFixed(3) : 1 };
  if (boss) { const b = ['b1', 'b2', 'b3'][(f / 10 - 1) % 3]; st.boss = b; st.bossN = ['Sentinelle de braise', 'Gardienne des racines', 'Œil du prisme'][(f / 10 - 1) % 3] + ` (étage ${f})`; st.bossD = BOSSES[b].d; st.bm = { [b]: [1.5 + f * .012, 1.05] }; if (foes.length < 3) foes.push(foes[0]); foes[1] = [['solarion', 'gaiadra', 'prismael'][(f / 10 - 1) % 3], lvl + 1, Math.min(3, Math.floor(f / 20))]; }
  const rw = { gold: 120 + f * 45, food: 60 + f * 22, ess: 1 + Math.floor(f / 4), gems: f % 5 === 0 ? 4 + Math.floor(f / 5) : 0 };
  return { st, rw, boss };
}
export function towerScreen() {
  const f = (S.tower.best || 0) + 1; const { st, rw, boss } = towerFloor(f);
  const m = sheet(`Tour infinie <small class="stc">record : ${S.tower.best || 0}</small>`, `<div class="tower">
    <div class="tw-col">${[f + 2, f + 1, f, f - 1, f - 2].filter(x => x > 0).map(x => `<div class="tw-fl ${x === f ? 'cur' : x < f ? 'done' : ''} ${x % 10 === 0 ? 'boss' : ''}"><b>${x}</b>${x % 10 === 0 ? '<em>BOSS</em>' : x % 5 === 0 ? '<em>coffre</em>' : ''}</div>`).join('')}</div>
    <div class="tw-i"><h3>Étage ${f}${boss ? ' · BOSS' : ''}</h3>${foesHtml(st.foes)}${rewHtml(rw)}
    <p class="muted c small">Les étages montent sans fin. Tous les 5 étages : gemmes. Tous les 10 : un boss. Essence ✦ pour les étoiles !</p>
    <button class="btn orange big" id="twGo">Monter à l'étage ${f}</button></div></div>`, 'tower');
  m.querySelector('#twGo').onclick = async () => {
    if (!await pickTeam(`Tour · étage ${f}`, foesHtml(st.foes))) return; m.remove();
    st.onEnd = (r) => { if (r !== 'win') return { title: `Étage ${f} : défaite`, html: '<p>Renforce ton équipe (étoiles, runes, plats) et réessaie !</p>' };
      S.tower.best = Math.max(S.tower.best || 0, f); track('tower'); if (f === 50) { S.deco.inv.trophee = (S.deco.inv.trophee || 0) + 1; }
      return { ...rw, xp: 30 + f * 4, title: `Étage ${f} conquis !`, html: f % 10 === 0 ? '<p><b>Boss de la Tour vaincu !</b></p>' : '' }; };
    fight(st, () => towerScreen());
  };
}

// ================= Mines de cristal (matériaux) + Atelier =================
export const MAT = { eclat_feu: ['Éclat de braise', '#FF6A2B'], eclat_eau: ['Éclat de marée', '#2FA8FF'], eclat_foudre: ['Éclat d\'orage', '#9B5CFF'], eclat_nature: ['Éclat de sève', '#4CC94A'], poudre: ['Poudre d\'étoile', '#FFD23F'] };
export const matIcon = (k, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M12 2l7 7-7 13-7-13z" fill="${MAT[k][1]}" stroke="#2A1A06" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 2l-2 7h4z" fill="#fff" opacity=".55"/></svg>`;
const DG = [{ n: 'Galerie', lvl: 8, k: 1 }, { n: 'Caverne', lvl: 16, k: 2 }, { n: 'Abîme', lvl: 26, k: 3.4 }];
export const dungeonEl = () => { const g = new Date().getDay(); return g === 0 ? 'all' : EL_KEYS[(g - 1) % 4]; };
export function dungeonScreen() {
  const el = dungeonEl(); const t = S.mg.dg && S.mg.dg.d === dayKey() ? S.mg.dg.n : 0; const left = 6 - t;
  const m = sheet('Mines de cristal', `<p class="muted c">Aujourd'hui : ${el === 'all' ? '<b>toutes les galeries</b> (dimanche)' : `galerie ${elIcon(el, 18)} <b>${ELEMENTS[el].n}</b>`} · ${left} expéditions restantes</p>
    <div class="mats">${Object.keys(MAT).map(k => `<span class="mat">${matIcon(k)} <b>${S.mats[k] || 0}</b><small>${MAT[k][0]}</small></span>`).join('')}</div>
    ${DG.map((g, i) => `<div class="mrow"><div class="mr-a">${matIcon(el === 'all' ? 'poudre' : 'eclat_' + el, 40)}</div><div class="mr-i"><b>${g.n} · niv. ${g.lvl}</b><small>Éclats ×${Math.round(3 * g.k)} · poudre ×${Math.round(2 * g.k)} · ${ESS(Math.round(2 * g.k))}</small></div><button class="btn orange" data-g="${i}" ${left > 0 ? '' : 'disabled'}>Entrer</button></div>`).join('')}
    <button class="btn blue big" id="dgCraft">Atelier : runes et cuisine</button>`, 'dungeon');
  m.querySelector('#dgCraft').onclick = () => { m.remove(); craftScreen(); };
  m.querySelectorAll('[data-g]').forEach(b => b.onclick = async () => {
    const g = DG[+b.dataset.g]; const els = el === 'all' ? EL_KEYS : [el]; const foes = ghostTeam(rng('dg' + dayKey() + g.n + t), g.lvl, 3, { els });
    const st = { n: `Mines · ${g.n}`, w: 'brume', foes, custom: 1 };
    if (!await pickTeam(`Mines · ${g.n}`, foesHtml(foes))) return; m.remove();
    st.onEnd = r => { S.mg.dg = { d: dayKey(), n: (S.mg.dg && S.mg.dg.d === dayKey() ? S.mg.dg.n : 0) + 1 }; if (r !== 'win') return { title: 'Retraite des mines…' };
      const drops = {}; for (const e of els) { const k = 'eclat_' + e; drops[k] = Math.round(3 * g.k / els.length * (el === 'all' ? 2 : 1)) + (Math.random() < .4 ? 1 : 0); }
      drops.poudre = Math.round(2 * g.k); for (const [k, v] of Object.entries(drops)) S.mats[k] = (S.mats[k] || 0) + v; track('dungeon');
      return { gold: 150 * g.k | 0, ess: Math.round(2 * g.k), xp: 25 * g.k | 0, title: 'Butin des mines !', html: `<div class="mats">${Object.entries(drops).filter(([, v]) => v).map(([k, v]) => `<span class="mat">${matIcon(k)} <b>+${v}</b><small>${MAT[k][0]}</small></span>`).join('')}</div>` }; };
    fight(st, () => dungeonScreen());
  });
}
// recettes de runes
const RREC = { force: { poudre: 6, eclat_feu: 2 }, garde: { poudre: 6, eclat_nature: 2 }, vie: { poudre: 6, eclat_eau: 2 }, vent: { poudre: 6, eclat_foudre: 3 }, braise: { eclat_feu: 8, poudre: 4 }, givre: { eclat_eau: 9, poudre: 4 }, seve: { eclat_nature: 8, poudre: 4 }, eclat: { eclat_foudre: 6, poudre: 8 } };
const RGOLD = { force: 300, garde: 300, vie: 300, vent: 350, braise: 500, givre: 600, seve: 500, eclat: 700 };
export const DISHES = {
  ragout: { n: 'Ragoût braisé', d: '+12 % d\'attaque', atk: .12, food: 400, mats: { eclat_feu: 2 } },
  soupe: { n: 'Soupe de nuage', d: '+12 % de PV', hp: .12, food: 400, mats: { eclat_eau: 2 } },
  tarte: { n: 'Tarte foudroyante', d: '+2 vitesse, +5 % critique', spd: 2, crit: .05, food: 450, mats: { eclat_foudre: 2 } },
  salade: { n: 'Salade sylvestre', d: '+15 % de défense', def: .15, food: 350, mats: { eclat_nature: 2 } },
  festin: { n: 'Festin du dragon', d: '+8 % attaque, PV et défense', atk: .08, hp: .08, def: .08, food: 1500, mats: { poudre: 5 } },
};
export const buffLeft = () => S.buff ? Math.max(0, S.buff.n - (S.stats.battles - S.buff.at)) : 0;
const dishSVG = (k, s = 44) => { const c = { ragout: '#C8401A', soupe: '#6AD8FF', tarte: '#C890FF', salade: '#7FD06A', festin: '#FFD23F' }[k]; return `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><ellipse cx="24" cy="34" rx="20" ry="7" fill="#fff" stroke="#6A5A4A" stroke-width="2"/><path d="M8 30c0-9 7-14 16-14s16 5 16 14z" fill="${c}" stroke="#4A2A10" stroke-width="2"/><circle cx="18" cy="24" r="2.4" fill="#fff" opacity=".7"/><path d="M18 12c0-3 3-3 3-6M27 12c0-3 3-3 3-6" fill="none" stroke="#9AA8C0" stroke-width="2" stroke-linecap="round"/></svg>`; };
const hasMats = c => Object.entries(c).every(([k, v]) => (S.mats[k] || 0) >= v);
const payMats = c => Object.entries(c).forEach(([k, v]) => S.mats[k] -= v);
const costH = c => Object.entries(c).map(([k, v]) => `<span class="${(S.mats[k] || 0) >= v ? '' : 'no'}">${matIcon(k, 14)}${v}</span>`).join(' ');
export function craftScreen(tab = 'rune') {
  const m = sheet('Atelier', `<div class="tabs"><button class="tab ${tab === 'rune' ? 'on' : ''}" data-t="rune">Runes</button><button class="tab ${tab === 'cook' ? 'on' : ''}" data-t="cook">Cuisine</button></div>
    <div class="mats">${Object.keys(MAT).map(k => `<span class="mat">${matIcon(k)} <b>${S.mats[k] || 0}</b></span>`).join('')}<span class="mat">${ICON.food(20)} <b>${fmtN(S.food)}</b></span></div><div id="crL"></div>`, 'craft');
  const L = m.querySelector('#crL');
  if (tab === 'rune') { L.innerHTML = `<p class="muted c small">Les matériaux viennent des Mines de cristal. Équipe tes runes depuis la fiche d'un dragon.</p>` + Object.entries(RREC).map(([k, c]) => `<div class="mrow"><div class="mr-a">${runeSVG(RUNES[k], 40)}</div><div class="mr-i"><b>${RUNES[k].n}</b><small>${RUNES[k].d}</small><small class="cst">${costH(c)} · ${ICON.gold(14)}${RGOLD[k]}</small></div><button class="btn orange" data-r="${k}" ${hasMats(c) && S.gold >= RGOLD[k] ? '' : 'disabled'}>Forger</button></div>`).join('');
    L.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const k = b.dataset.r; if (!hasMats(RREC[k]) || S.gold < RGOLD[k]) return sfx.error(); payMats(RREC[k]); S.gold -= RGOLD[k]; addRune(k); sfx.buy(); confetti(18); track('craft'); emit('rune'); toast(`${RUNES[k].n} forgée !`); m.remove(); craftScreen('rune'); }); }
  else { const bl = buffLeft(); L.innerHTML = `<p class="muted c small">Un plat donne un bonus à toute ton équipe pendant 3 combats. ${bl ? `<b>En cours : ${DISHES[S.buff.k].n} (${bl} combat${bl > 1 ? 's' : ''})</b>` : ''}</p>` + Object.entries(DISHES).map(([k, c]) => `<div class="mrow"><div class="mr-a">${dishSVG(k)}</div><div class="mr-i"><b>${c.n}</b><small>${c.d} · 3 combats</small><small class="cst">${ICON.food(14)}${c.food} ${costH(c.mats)}</small></div><button class="btn orange" data-c="${k}" ${hasMats(c.mats) && S.food >= c.food ? '' : 'disabled'}>Cuisiner</button></div>`).join('');
    L.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = DISHES[b.dataset.c]; if (!hasMats(c.mats) || S.food < c.food) return sfx.error(); payMats(c.mats); S.food -= c.food; S.buff = { k: b.dataset.c, n: 3, at: S.stats.battles }; sfx.buy(); track('cook'); emit('food'); toast(`${c.n} prêt : ${c.d} pour 3 combats !`); m.remove(); craftScreen('cook'); }); }
  m.querySelectorAll('.tab').forEach(t => t.onclick = () => { m.remove(); craftScreen(t.dataset.t); });
}

// ================= Arène : JcJ asynchrone + saisons classées =================
export const TIERS = [['Bronze', 0, '#C07A40'], ['Argent', 1150, '#B8C4D8'], ['Or', 1300, '#FFD23F'], ['Platine', 1450, '#7FE0D8'], ['Diamant', 1600, '#7FB8FF'], ['Légende', 1800, '#FF5AA8']];
export const tierOf = r => { let t = 0; TIERS.forEach((x, i) => { if (r >= x[1]) t = i; }); return t; };
export const tierBadge = (r, s = 34) => { const t = tierOf(r); const c = TIERS[t][2]; return `<svg viewBox="0 0 48 48" width="${s}" height="${s}" class="tierb"><path d="M24 3l17 7v12c0 12-8 20-17 23C15 42 7 34 7 22V10z" fill="${c}" stroke="#2A1A06" stroke-width="2.6"/><path d="M24 12l3.6 7.4 8 1-6 5.6 1.6 8L24 30l-7.2 4 1.6-8-6-5.6 8-1z" fill="#fff" opacity=".85"/>${t === 5 ? '<path d="M12 6l4-5 4 4 4-5 4 5 4-4 4 5" fill="#FFD23F" stroke="#2A1A06" stroke-width="1.6"/>' : ''}</svg>`; };
function seasonCheck() {
  const mk = monthKey(); if (S.pvp.season === mk) return null;
  const old = S.pvp.season; S.pvp.season = mk; if (!old) { return null; }
  const t = tierOf(S.pvp.best || 1000); const rw = { gold: 1000 + t * 1500, gems: 10 + t * 15, ess: 5 + t * 10 };
  S.gold += rw.gold; S.gems += rw.gems; S.ess += rw.ess; if (t >= 3) S.titles['saison' + t] = 1;
  S.pvp.r = Math.round(1000 + ((S.pvp.r || 1000) - 1000) * .5); S.pvp.best = S.pvp.r; emit('pvp');
  return { t, rw };
}
const myName = () => S.name && S.name !== 'Dresseur' ? S.name : 'Toi';
function opponents() {
  const day = dayKey(); const k = S.pvp.rf && S.pvp.rf.d === day ? S.pvp.rf.n : 0; const r = rng('arena' + day + k + S.pvp.r);
  return [0, 1, 2].map(i => { const or = Math.round(S.pvp.r + (i - 1) * 60 + (r() - .5) * 40); const lv = Math.max(1, teamLvl() + (or - S.pvp.r) / 45 + (r() - .5)); return { name: ghostName(r), r: or, team: ghostTeam(r, lv, 3), av: Math.floor(r() * 99) }; });
}
export function leaderboard() {
  const mk = monthKey(); const r = rng('lb' + mk); const dd = new Date().getDate();
  const list = Array.from({ length: 60 }, (_, i) => { const base = 1900 - i * 14 - r() * 30; return { name: ghostName(r), r: Math.round(base * (0.85 + dd / 200)), me: 0 }; });
  list.push({ name: myName() + ' (toi)', r: S.pvp.r, me: 1 }); list.sort((a, b) => b.r - a.r); return list;
}
export function arenaScreen() {
  const sc = seasonCheck(); if (sc) setTimeout(() => modal({ title: 'Fin de saison !', art: tierBadge(S.pvp.best, 80), sub: `<p>Ton meilleur rang : <b>${TIERS[sc.t][0]}</b>.</p>${rewHtml(sc.rw)}<p class="muted">Nouvelle saison : ton classement est en partie réinitialisé.</p>`, actions: [{ label: 'Super !', cls: 'orange', value: 1 }] }), 300);
  const day = dayKey(); const used = S.pvp.day === day ? S.pvp.n || 0 : 0; const left = 10 - used;
  const ops = opponents(); const t = tierOf(S.pvp.r); const nx = TIERS[t + 1];
  const end = new Date(); end.setMonth(end.getMonth() + 1, 1); end.setHours(0, 0, 0, 0);
  const m = sheet('Arène', `<div class="arena-h">${tierBadge(S.pvp.r, 64)}<div><b>${TIERS[t][0]} · ${S.pvp.r} pts</b><small>${nx ? `${nx[1] - S.pvp.r} pts pour ${nx[0]}` : 'Rang maximum !'} · ${S.pvp.w} V / ${S.pvp.l} D</small><small>Saison ${monthKey()} · fin dans ${(s => s >= 86400 ? Math.floor(s / 86400) + " j " + Math.floor(s % 86400 / 3600) + " h" : fmtT(s))((end - Date.now()) / 1000)}</small></div></div>
    <div class="tabs"><button class="tab on" data-t="f">Combattre</button><button class="tab" data-t="lb">Classement</button><button class="tab" data-t="code">Codes d'équipe</button><button class="tab" data-t="s">Saison</button></div><div id="arL"></div>`, 'arena');
  const L = m.querySelector('#arL');
  const tabs = {
    f: () => { L.innerHTML = `<p class="muted c small">Équipes « instantané » d'autres dresseurs (fantômes hors-ligne en attendant le serveur). ${left} combats classés restants aujourd'hui.</p>` + ops.map((o, i) => `<div class="opp">${tierBadge(o.r, 36)}<div class="op-i"><b>${o.name}</b><small>${o.r} pts · ${TIERS[tierOf(o.r)][0]}</small><div class="op-t">${o.team.map(([sp, l, s]) => `<span>${dragonSVG(sp, { lvl: l, star: s })}<em>${l}</em></span>`).join('')}</div></div><button class="btn orange" data-o="${i}" ${left > 0 ? '' : 'disabled'}>Défier</button></div>`).join('') + `<button class="btn soft" id="arRf">Nouveaux adversaires</button>`;
      L.querySelector('#arRf').onclick = () => { S.pvp.rf = { d: day, n: (S.pvp.rf && S.pvp.rf.d === day ? S.pvp.rf.n : 0) + 1 }; m.remove(); arenaScreen(); };
      L.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => { const o = ops[+b.dataset.o]; const st = { n: `Arène · ${o.name}`, w: pickR(rng(o.name), W8), foes: o.team, custom: 1 };
        if (!await pickTeam(`Arène · ${o.name}`, `<p class="c">${tierBadge(o.r, 28)} ${o.r} pts</p>` + foesHtml(o.team))) return; m.remove();
        st.onEnd = r => { S.pvp.day = day; S.pvp.n = (S.pvp.day === day ? used : 0) + 1; const diff = (o.r - S.pvp.r) / 20;
          if (r === 'win') { const g = Math.max(10, Math.min(40, Math.round(24 + diff))); S.pvp.r += g; S.pvp.w++; S.pvp.best = Math.max(S.pvp.best || 0, S.pvp.r); track('pvp'); return { gold: 200 + tierOf(S.pvp.r) * 120, ess: 2, xp: 40, title: `Victoire en arène · +${g} pts`, html: `<p class="c">${tierBadge(S.pvp.r, 40)} ${S.pvp.r} pts</p>` }; }
          const l = Math.max(8, Math.min(30, Math.round(16 - diff))); S.pvp.r = Math.max(0, S.pvp.r - l); S.pvp.l++; return { title: `Défaite en arène · −${l} pts`, gold: 50 }; };
        fight(st, () => arenaScreen()); });
    },
    lb: () => { const lb = leaderboard(); const me = lb.findIndex(x => x.me); L.innerHTML = `<p class="muted c small">Classement de la saison (dresseurs simulés hors-ligne). Le classement mondial en ligne arrivera avec le serveur.</p><div class="lb">${lb.slice(0, 30).map((x, i) => `<div class="lbr ${x.me ? 'me' : ''}"><b>${i + 1}</b>${tierBadge(x.r, 22)}<span>${x.name}</span><em>${x.r}</em></div>`).join('')}${me >= 30 ? `<div class="lbr me"><b>${me + 1}</b>${tierBadge(S.pvp.r, 22)}<span>${myName()} (toi)</span><em>${S.pvp.r}</em></div>` : ''}</div>`; },
    code: () => { const mine = encode({ t: 'team', n: myName(), r: S.pvp.r, team: S.team.map(D).filter(Boolean).map(d => [d.sp, d.lvl, d.star || 0]) });
      L.innerHTML = `<p class="muted c small">Partage ce code avec un ami : il pourra affronter ton équipe actuelle. Colle le sien pour l'affronter (combat amical, sans points).</p><h3>Mon code d'équipe</h3><textarea readonly class="code">${mine}</textarea><button class="btn blue" id="cpy">Copier</button><h3>Défier le code d'un ami</h3><textarea id="frc" class="code" placeholder="DRA-…"></textarea><button class="btn orange" id="frGo">Affronter</button>`;
      L.querySelector('#cpy').onclick = () => copyText(mine);
      L.querySelector('#frGo').onclick = async () => { const o = decode(L.querySelector('#frc').value); if (!o || o.t !== 'team' || !Array.isArray(o.team) || !o.team.length) { sfx.error(); return toast('Code invalide.'); }
        const foes = o.team.slice(0, 3).filter(x => DRAGON[x[0]]).map(([sp, l, s]) => [sp, Math.max(1, Math.min(35, l | 0)), Math.max(0, Math.min(3, s | 0))]); const st = { n: `Défi · ${String(o.n).slice(0, 16)}`, w: 'clair', foes, custom: 1 };
        if (!await pickTeam(st.n, foesHtml(foes))) return; m.remove(); st.onEnd = r => r === 'win' ? { gold: 150, xp: 20, title: 'Défi remporté !' } : { title: 'Défi perdu…' }; fight(st, () => arenaScreen()); }; },
    s: () => { L.innerHTML = `<p class="muted c small">Chaque mois, une saison classée. À la fin, tu reçois une récompense selon ton <b>meilleur rang</b>.</p><div class="tiers">${TIERS.map((x, i) => `<div class="tier ${i === t ? 'on' : ''}">${tierBadge(x[1], 40)}<b>${x[0]}</b><small>${x[1]}+ pts</small><small>${ICON.gold(12)}${fmtN(1000 + i * 1500)} · ${ICON.gem(12)}${10 + i * 15} · ✦${5 + i * 10}${i >= 3 ? ' · titre' : ''}</small></div>`).join('')}</div>`; },
  };
  m.querySelectorAll('.tab').forEach(b => b.onclick = () => { m.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); }); tabs.f();
}

// ================= Boss mondial du week-end =================
const WB_HP = 60000000;
function wbKey() { const d = new Date(); const g = d.getDay(); const k = (g + 1) % 7; d.setDate(d.getDate() - (g === 0 ? 1 : g === 6 ? 0 : k)); return dayKey(d); }
function wbCommunity() { const d = new Date(); const g = d.getDay(); let h = g === 6 ? d.getHours() : g === 0 ? 24 + d.getHours() : g === 5 ? Math.max(0, d.getHours() - 18) - 6 : -1; if (h < 0) return 0; h += d.getMinutes() / 60; const k = Math.min(1, h / 46); return Math.round(WB_HP * (.04 + .9 * (k * k * (3 - 2 * k)))); }
export function worldBossScreen() {
  const key = wbKey(); if (!S.wb || S.wb.k !== key) S.wb = { k: key, dmg: 0, n: 0, cl: {} };
  const on = isWeekend(); const mine = S.wb.dmg; const tot = Math.min(WB_HP, wbCommunity() + mine); const pct = tot / WB_HP;
  const MS = [.25, .5, .75, 1]; const lv = Math.round(teamLvl() + 4);
  const m = sheet('Boss mondial', `<div class="wb ${on ? '' : 'off'}"><div class="wb-art">${dragonSVG('eternyx', { lvl: 20, star: 3, flip: true })}</div><h3>Nébulor, Titan des Nuées</h3>
    <p class="muted c small">Tous les dresseurs l'attaquent ensemble chaque week-end (vendredi 18 h → dimanche minuit). Part des autres joueurs simulée hors-ligne.</p>
    <div class="wbbar"><i style="width:${(100 - pct * 100).toFixed(1)}%"></i><em>${fmtN(WB_HP - tot)} / ${fmtN(WB_HP)} PV</em></div>
    <div class="wbms">${MS.map((x, i) => `<button class="wbm ${pct >= x ? 'ok' : ''} ${S.wb.cl[i] ? 'got' : ''}" data-i="${i}">${Math.round(x * 100)} %<small>${S.wb.cl[i] ? 'Reçu' : pct >= x ? 'Récupérer' : ['10 ✦', '20 gemmes', '25 ✦', 'Œuf épique'][i]}</small></button>`).join('')}</div>
    <p class="c">Tes dégâts : <b>${fmtN(mine)}</b> · essais : ${3 - S.wb.n}/3</p>
    <button class="btn orange big" id="wbGo" ${on && S.wb.n < 3 ? '' : 'disabled'}>${on ? 'Attaquer (temps limité)' : 'Revient vendredi à 18 h'}</button></div>`, 'wboss');
  m.querySelectorAll('.wbm').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (S.wb.cl[i] || pct < MS[i] || !mine) { if (!mine) toast('Participe d\'abord au combat !'); return; } S.wb.cl[i] = 1;
    if (i === 0) S.ess += 10; if (i === 1) S.gems += 20; if (i === 2) S.ess += 25; if (i === 3) { const ep = DRAGONS.filter(d => d.r === 'epique' && !d.event); if (!addEgg(pickR(Math.random, ep).id)) { S.gems += 30; toast('Couveuse pleine : +30 gemmes.'); } }
    sfx.coins(); confetti(30); emit('wb'); m.remove(); worldBossScreen(); });
  m.querySelector('#wbGo').onclick = async () => {
    const foes = [['nimbrel', lv - 2, 1], ['eternyx', lv, 3], ['abyssor', lv - 2, 1]];
    const st = { n: 'Boss mondial', w: 'orage', foes, custom: 1, boss: 'b3', bossN: 'Nébulor, Titan des Nuées', bossD: 'Un titan aux PV immenses. Inflige un maximum de dégâts avant la fin du temps !', bm: { b3: [60, 1.4] }, turnLimit: 54 };
    if (!await pickTeam('Boss mondial', `<p class="c">Inflige un maximum de dégâts avant la fin du temps (≈ 9 actions par dragon).</p>` + foesHtml(foes))) return; m.remove();
    st.onEnd = (r, { dmg }) => { S.wb.dmg += dmg; S.wb.n++; track('wboss'); return { ok: true, title: `${fmtN(dmg)} dégâts !`, gold: Math.min(6000, Math.round(dmg / 3)), ess: 2 + Math.min(12, Math.round(dmg / 2500)), xp: 50, html: '<p>Tes dégâts s\'ajoutent à ceux de la communauté.</p>' }; };
    fight(st, () => worldBossScreen());
  };
}

// ================= Événements : dragon de la semaine + Noël =================
const FEAT = DRAGONS.filter(d => (d.r === 'epique' || d.r === 'rare') && !d.event && !d.legend);
export const featured = () => FEAT[weekNo() % FEAT.length];
export function eventScreen(kind = isDecember() ? 'noel' : 'week') {
  const wk = 'w' + weekNo(); const xm = 'noel' + new Date().getFullYear();
  const E = kind === 'noel' ? (S.ev[xm] = S.ev[xm] || { tok: 0, n: {}, adv: {} }) : (S.ev[wk] = S.ev[wk] || { tok: 0, n: {} });
  const sp = kind === 'noel' ? DRAGON.givrenoel : featured(); const tokN = kind === 'noel' ? 'flocons' : 'jetons';
  const tokI = kind === 'noel' ? '<b class="flk">❄</b>' : '<b class="tki">✪</b>';
  const used = E.n[dayKey()] || 0; const left = 6 - used;
  const shop = kind === 'noel' ? [{ k: 'egg', n: `Œuf de ${sp.n}`, c: 80 }, { k: 'sapin', n: 'Sapin enneigé (déco)', c: 30 }, { k: 'bonhomme', n: 'Bonhomme de neige (déco)', c: 20 }, { k: 'ess', n: '15 essence ✦', c: 25 }, { k: 'gems', n: '20 gemmes', c: 30 }]
    : [{ k: 'egg', n: `Œuf de ${sp.n}`, c: sp.r === 'epique' ? 70 : 45 }, { k: 'chroma', n: `Œuf chromatique de ${sp.n}`, c: 160 }, { k: 'ess', n: '10 essence ✦', c: 20 }, { k: 'food', n: '800 nourriture', c: 15 }];
  const end = new Date(); end.setDate(end.getDate() + ((8 - end.getDay()) % 7 || 7)); end.setHours(0, 0, 0, 0);
  const m = sheet(kind === 'noel' ? 'Noël à Dracolia' : 'Dragon de la semaine', `<div class="evh ${kind}"><div class="evh-a">${dragonSVG(sp.id, { lvl: 15 })}</div><div><b>${sp.n}</b><small>${kind === 'noel' ? 'Événement de décembre · neige sur l\'île !' : `Jusqu'à dimanche minuit · ${fmtT((end - Date.now()) / 1000)}`}</small><small>${tokI} ${E.tok} ${tokN}</small></div></div>
    ${kind === 'noel' ? `<h3>Calendrier de l'Avent</h3><div class="advent">${Array.from({ length: 24 }, (_, i) => { const d = new Date().getDate(); const ok = d >= i + 1; return `<button class="adv ${E.adv[i + 1] ? 'got' : ok ? 'ok' : ''}" data-a="${i + 1}" ${ok && !E.adv[i + 1] ? '' : 'disabled'}>${i + 1}</button>`; }).join('')}</div>` : ''}
    <h3>Combats d'événement <small>(${left} restants aujourd'hui)</small></h3>
    ${[['Facile', 6, 4], ['Moyen', 13, 8], ['Difficile', 22, 14]].map(([n, l, tk], i) => `<div class="mrow"><div class="mr-a">${dragonSVG(sp.id, { flip: true, lvl: l })}</div><div class="mr-i"><b>${n} · niv. ${l}</b><small>+${tk} ${tokN}</small></div><button class="btn orange" data-f="${i}" ${left > 0 ? '' : 'disabled'}>Combattre</button></div>`).join('')}
    <h3>Boutique ${tokI}</h3>${shop.map(o => `<div class="mrow"><div class="mr-a">${o.k === 'egg' || o.k === 'chroma' ? eggSVG(sp.id) : o.k === 'ess' ? '<b class="essi big">✦</b>' : o.k === 'gems' ? ICON.gem(36) : o.k === 'food' ? ICON.food(36) : `<span class="decop">${''}</span>`}</div><div class="mr-i"><b>${o.n}</b></div><button class="btn orange" data-s="${o.k}" ${E.tok >= o.c ? '' : 'disabled'}>${tokI} ${o.c}</button></div>`).join('')}
    ${isDecember() ? `<div class="tabs"><button class="tab ${kind === 'noel' ? 'on' : ''}" data-k="noel">Noël</button><button class="tab ${kind === 'week' ? 'on' : ''}" data-k="week">Dragon de la semaine</button></div>` : ''}`, 'event');
  m.querySelectorAll('.tabs .tab').forEach(t => t.onclick = () => { m.remove(); eventScreen(t.dataset.k); });
  m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const i = +b.dataset.a; E.adv[i] = 1; const r = i === 24 ? { gems: 50, tok: 20 } : i % 6 === 0 ? { gems: 10, tok: 8 } : { gold: 300 + i * 40, tok: 4 }; S.gold += r.gold || 0; S.gems += r.gems || 0; E.tok += r.tok; sfx.coins(); confetti(20); emit('ev'); toast(`Case ${i} : ${r.gold ? `+${r.gold} or` : `+${r.gems} gemmes`}, +${r.tok} flocons`); m.remove(); eventScreen(kind); });
  m.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => { const [n, l, tk] = [['Facile', 6, 4], ['Moyen', 13, 8], ['Difficile', 22, 14]][+b.dataset.f];
    const r = rng(kind + dayKey() + n + used); const foes = kind === 'noel' ? [['gouttelin', l - 1, 0], ['givrenoel', l, l > 20 ? 1 : 0], ['givrelune', l - 1, 0]] : [[sp.id, l, l > 20 ? 1 : 0], ...ghostTeam(r, l - 1, 2, { els: sp.els })];
    const st = { n: `${kind === 'noel' ? 'Noël' : 'Événement'} · ${n}`, w: kind === 'noel' ? 'blizzard' : 'clair', foes, custom: 1 };
    if (!await pickTeam(st.n, foesHtml(foes))) return; m.remove();
    st.onEnd = res => { E.n[dayKey()] = (E.n[dayKey()] || 0) + 1; if (res !== 'win') return { title: 'Défaite…' }; E.tok += tk; track('event'); return { gold: 100 + l * 20, xp: 30, title: `+${tk} ${tokN} !`, html: `<p class="c">${tokI} ${E.tok} ${tokN}</p>` }; };
    fight(st, () => eventScreen(kind)); });
  m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const o = shop.find(x => x.k === b.dataset.s); if (E.tok < o.c) return sfx.error();
    if (o.k === 'egg' || o.k === 'chroma') { if (!addEgg(sp.id)) { sfx.error(); return toast('La couveuse est pleine.'); } if (o.k === 'chroma') S.eggs[S.eggs.length - 1].chroma = 1; }
    else if (o.k === 'ess') S.ess += kind === 'noel' ? 15 : 10; else if (o.k === 'gems') S.gems += 20; else if (o.k === 'food') S.food += 800; else S.deco.inv[o.k] = (S.deco.inv[o.k] || 0) + 1;
    E.tok -= o.c; sfx.buy(); confetti(20); emit('ev'); toast(`${o.n} obtenu !${o.k === 'sapin' || o.k === 'bonhomme' ? ' (Marché › Déco pour le placer)' : ''}`); m.remove(); eventScreen(kind); });
}

// ================= Expéditions (missions en idle) =================
const EXN = ['la Forêt des Lucioles', 'les Falaises de Sel', 'le Lac Miroir', 'les Ruines Dorées', 'le Volcan Endormi', 'la Mer de Nuages', 'la Grotte Murmurante', 'le Plateau des Vents'];
export function missions() { const r = rng('exp' + dayKey()); return [20, 60, 180, 480].map((min, i) => ({ id: dayKey() + ':' + i, n: pickR(r, EXN), min, el: pickR(r, EL_KEYS), slots: i < 2 ? 2 : 3, k: [1, 2.4, 5.5, 12][i] })); }
export function expRewards(x, uids) { const ds = uids.map(D).filter(Boolean); const pw = ds.reduce((a, d) => a + power(d), 0) / 100; const match = ds.filter(d => DRAGON[d.sp].els.includes(x.el)).length;
  const k = x.k * (1 + match * .15) * (1 + pw * .02); return { gold: Math.round(180 * k), food: Math.round(90 * k), ess: Math.round(.8 * x.k), gems: x.min >= 180 ? Math.round(x.k / 2) : 0, mat: x.min >= 60 ? { ['eclat_' + x.el]: Math.round(x.k / 2), poudre: Math.round(x.k / 3) } : null }; }
export const expBusy = uid => (S.exps || []).some(e => e.uids.includes(uid));
export function expeditionScreen() {
  const ms = missions(); const t = now();
  const m = sheet('Expéditions', `<p class="muted c small">Envoie des dragons (hors équipe) en mission. Ils reviennent avec un butin, même quand le jeu est fermé.</p>
    ${S.exps.length ? `<h3>En cours</h3>${S.exps.map((e, i) => { const done = e.end <= t; return `<div class="mrow exp-run ${done ? 'done' : ''}"><div class="mr-a exp-ds">${e.uids.map(D).filter(Boolean).map(d => drawD(d)).join('')}</div><div class="mr-i"><b>${e.n}</b><small>${done ? 'De retour !' : 'Retour dans ' + fmtT((e.end - t) / 1000)}</small></div><button class="btn ${done ? 'green' : 'soft'}" data-c="${i}" ${done ? '' : 'disabled'}>${done ? 'Butin' : '…'}</button></div>`; }).join('')}` : ''}
    <h3>Missions du jour</h3>${ms.map((x, i) => { const taken = S.exps.some(e => e.id === x.id) || (S.mg.expDone || {})[x.id]; return `<div class="mrow"><div class="mr-a">${elIcon(x.el, 36)}</div><div class="mr-i"><b>Explorer ${x.n}</b><small>${fmtT(x.min * 60)} · ${x.slots} dragons · bonus ${ELEMENTS[x.el].n}</small></div><button class="btn orange" data-m="${i}" ${taken ? 'disabled' : ''}>${taken ? 'Fait' : 'Envoyer'}</button></div>`; }).join('')}`, 'exped');
  m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const e = S.exps[+b.dataset.c]; const r = e.rw; S.gold += r.gold; S.food += r.food; S.ess += r.ess; S.gems += r.gems || 0; if (r.mat) for (const [k, v] of Object.entries(r.mat)) S.mats[k] = (S.mats[k] || 0) + v;
    S.exps = S.exps.filter(x => x !== e); S.mg.expDone = S.mg.expDone || {}; S.mg.expDone[e.id] = 1; track('exp'); sfx.coins(); confetti(25); emit('exp');
    modal({ title: 'Retour d\'expédition !', sub: rewHtml({ ...r, txt: r.mat ? Object.entries(r.mat).map(([k, v]) => `${matIcon(k, 16)}${v}`).join(' ') : '' }), actions: [{ label: 'Super', cls: 'orange', value: 1 }] }).then(() => { m.remove(); expeditionScreen(); }); });
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = async () => { const x = ms[+b.dataset.m]; const free = S.dragons.filter(d => !expBusy(d.uid) && !S.team.includes(d.uid) && S.reserve !== d.uid);
    if (!free.length) return toast('Aucun dragon libre : retire-en un de l\'équipe.'); const sel = new Set();
    const ok = await modal({ title: `Explorer ${x.n}`, sub: `<p class="muted c small">Choisis jusqu'à ${x.slots} dragons. Bonus pour l'élément ${elIcon(x.el, 16)}.</p><div class="plist">${free.map(d => `<button class="pl" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>${DRAGON[d.sp].els.map(e => elIcon(e, 12)).join('')} niv. ${d.lvl}</small></button>`).join('')}</div><p class="c" id="exR"></p>`,
      actions: [{ label: 'Envoyer', cls: 'orange', value: 1 }, { label: 'Annuler', cls: 'soft', value: 0 }],
      onOpen: mm => { const upd = () => { const r = expRewards(x, [...sel]); mm.querySelector('#exR').innerHTML = sel.size ? rewHtml(r) : 'Sélectionne des dragons.'; }; mm.querySelectorAll('[data-u]').forEach(p => p.onclick = () => { const u = p.dataset.u; if (sel.has(u)) sel.delete(u); else if (sel.size < x.slots) sel.add(u); p.classList.toggle('on', sel.has(u)); upd(); }); upd(); } });
    if (!ok || !sel.size) return; const uids = [...sel]; S.exps.push({ id: x.id, n: x.n, uids, start: now(), end: now() + x.min * 60000, rw: expRewards(x, uids) }); sfx.whoosh(); emit('exp'); toast(`Expédition partie : retour dans ${fmtT(x.min * 60)}.`); window.__notifyPlan && window.__notifyPlan(); m.remove(); expeditionScreen(); });
}

// ================= Échanges de dragons par code =================
export function tradeScreen() {
  const m = sheet('Échanges entre amis', `<p class="muted c small">Échange un dragon avec un ami grâce à un code (hors-ligne). <b>Envoyer</b> retire le dragon de ton île et crée un code à usage unique ; ton ami le colle dans <b>Recevoir</b>. L'échange en ligne direct arrivera avec le serveur.</p>
    <div class="tabs"><button class="tab on" data-t="s">Envoyer</button><button class="tab" data-t="r">Recevoir</button></div><div id="trL"></div>`, 'trade');
  const L = m.querySelector('#trL');
  const tabs = {
    s: () => { const ok = S.dragons.filter(d => !S.team.includes(d.uid) && S.reserve !== d.uid && !expBusy(d.uid)); L.innerHTML = ok.length > 0 && S.dragons.length > 1 ? `<div class="plist">${ok.map(d => `<button class="pl" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>niv. ${d.lvl} ${starChip(d.star)}</small></button>`).join('')}</div>` : '<p class="muted c">Aucun dragon échangeable (hors équipe et réserve).</p>';
      L.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { const d = D(b.dataset.u); if (S.dragons.length <= 1) return toast('Impossible : c\'est ton dernier dragon.');
        const go = await modal({ title: `Envoyer ${DRAGON[d.sp].n} ?`, art: `<div class="sp-art">${drawD(d)}</div>`, sub: 'Il quittera ton île. Garde bien le code !', actions: [{ label: 'Créer le code', cls: 'orange', value: 1 }, { label: 'Annuler', cls: 'soft', value: 0 }] }); if (!go) return;
        for (const rid of d.runes) { const r = rid && S.runes.find(x => x.id === rid); if (r) r.on = null; } if (d.hab) touchHab(d.hab);
        const code = encode({ t: 'dr', id: d.uid + Math.random().toString(36).slice(2, 6), sp: d.sp, lvl: d.lvl, star: d.star || 0, chroma: d.chroma ? 1 : 0, from: myName() });
        S.dragons = S.dragons.filter(x => x !== d); S.trades.sent = (S.trades.sent || 0) + 1; emit('hab'); track('trade');
        await modal({ title: 'Code d\'échange', sub: `<textarea readonly class="code">${code}</textarea><p class="muted small">Envoie ce code à ton ami (message, mail…).</p>`, actions: [{ label: 'Copier', cls: 'blue', value: 1 }], onOpen: (mm, close) => { mm.querySelector('.actions .btn').onclick = () => { copyText(code); close(1); }; } }); tabs.s(); }); },
    r: () => { L.innerHTML = `<textarea id="trc" class="code" placeholder="DRA-…"></textarea><button class="btn orange" id="trGo">Recevoir le dragon</button>`;
      L.querySelector('#trGo').onclick = () => { const o = decode(L.querySelector('#trc').value); if (!o || o.t !== 'dr' || !DRAGON[o.sp]) { sfx.error(); return toast('Code invalide.'); } if (S.trades[o.id]) { sfx.error(); return toast('Ce code a déjà été utilisé.'); }
        const d = newDragon(o.sp, Math.max(1, Math.min(35, o.lvl | 0))); d.star = Math.max(0, Math.min(3, o.star | 0)); if (o.chroma) d.chroma = 1; S.dragons.push(d); S.trades[o.id] = 1; S.owned[o.sp] = (S.owned[o.sp] || 0) + 1; S.seen[o.sp] = 1; const p = autoPlace(d); if (p) touchHab(p);
        sfx.hatch(); confetti(40); emit('hab'); modal({ title: `${DRAGON[o.sp].n} est arrivé !`, art: `<div class="sp-art">${drawD(d)}</div>`, sub: `Envoyé par ${String(o.from || 'un ami').slice(0, 20)}.`, actions: [{ label: 'Bienvenue !', cls: 'orange', value: 1 }] }); }; },
  };
  m.querySelectorAll('.tab').forEach(b => b.onclick = () => { m.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b)); tabs[b.dataset.t](); }); tabs.s();
}
export { closeAll };
