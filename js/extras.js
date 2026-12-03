// DRACOLIA v0.5 — profil & avatar, titres, compagnons, montures, mondes, calendrier, codex, histoire, défi secret, météo de l'île.
import { DRAGON, DRAGONS, RARITY, HYBRID_OF, SECRETS, ELEMENTS, STAGES, xpNeed } from './data.js';
import { S, D, emit, now, newDragon, autoPlace, touchHab, addXP, fmtN, fmtT, today, addEgg } from './state.js';
import { drawD, dragonSVG, starChip, stageOf, ICON, elIcon } from './art.js';
import { modal, sheet, toast, confetti, h } from './ui.js';
import { sfx } from './audio.js';
import { openBattle } from './battle.js';
import { track } from './quests.js';
import { rng, hash, pickR, dayKey, weekNo, isDecember, ghostTeam, teamLvl, pickTeam, foesHtml, rewHtml } from './kit.js';
import { DISHES, buffLeft, MAT, matIcon, expBusy } from './modes.js';

// ---------------- Avatar ----------------
const SKIN = ['#FFE0C4', '#F6C79E', '#D9A070', '#A8714A', '#6E4528'];
const HC = ['#2A1A10', '#6A3A1A', '#C8862A', '#F2D35A', '#E8E8F0', '#D8402A', '#3A6AE0', '#B45CFF'];
const OUT = [['#3B7BFF', '#1A3A8A'], ['#FF5A3C', '#8A1A0A'], ['#4CC94A', '#1A5A1A'], ['#9B5CFF', '#4A1A8A'], ['#FFD23F', '#8A6A0A'], ['#2A2A3A', '#000']];
const HATS = ['Aucun', 'Bandeau', 'Chapeau d\'explorateur', 'Bonnet d\'hiver', 'Casque à cornes', 'Couronne'];
const HAIRS = ['Court', 'Hérissé', 'Long', 'Queue de cheval', 'Chignon'];
export function avatarSVG(a = S.av, s = 120) {
  const sk = SKIN[a.skin % SKIN.length], hc = HC[a.hc % HC.length], [o1, o2] = OUT[a.out % OUT.length];
  const hair = [`<path d="M30 40c0-16 10-24 20-24s20 8 20 24c-6-6-14-8-20-8s-14 2-20 8z" fill="${hc}"/>`, `<path d="M28 40l4-16 6 6 4-12 6 9 6-10 4 12 6-6 4 17c-6-6-14-8-20-8s-14 2-20 8z" fill="${hc}"/>`, `<path d="M28 64V38c0-14 10-22 22-22s22 8 22 22v26l-8-4V40c-6-6-24-6-28 0v20z" fill="${hc}"/>`, `<path d="M30 40c0-16 10-24 20-24s20 8 20 24c-6-6-14-8-20-8s-14 2-20 8z" fill="${hc}"/><path d="M68 30c10 4 12 18 6 28-2-8-4-14-8-18z" fill="${hc}"/>`, `<path d="M30 40c0-16 10-24 20-24s20 8 20 24c-6-6-14-8-20-8s-14 2-20 8z" fill="${hc}"/><circle cx="50" cy="12" r="9" fill="${hc}"/>`][a.hair % 5];
  const hat = ['', `<path d="M29 32c12-5 30-5 42 0v6c-12-5-30-5-42 0z" fill="#FF3B5C" stroke="#5A0A1A" stroke-width="1.5"/>`, `<path d="M20 30h60l-6 4H26z" fill="#8A5A2A" stroke="#3A2010" stroke-width="1.5"/><path d="M32 30c0-12 8-16 18-16s18 4 18 16z" fill="#B07A3A" stroke="#3A2010" stroke-width="1.5"/><path d="M32 26h36" stroke="#3A2010" stroke-width="3"/>`, `<path d="M28 34c0-14 10-22 22-22s22 8 22 22z" fill="#E8403A" stroke="#6A0A0A" stroke-width="1.5"/><path d="M27 32h46v6H27z" fill="#fff"/><circle cx="50" cy="10" r="6" fill="#fff"/>`, `<path d="M30 34c0-14 9-20 20-20s20 6 20 20z" fill="#9AA4B8" stroke="#2A3040" stroke-width="1.5"/><path d="M30 26c-8-2-12-10-10-18 4 6 8 8 12 10zM70 26c8-2 12-10 10-18-4 6-8 8-12 10z" fill="#F4E8D0" stroke="#5A4A30" stroke-width="1.5"/>`, `<path d="M32 28l4-14 7 8 7-12 7 12 7-8 4 14z" fill="#FFD23F" stroke="#7A5A00" stroke-width="1.5"/><circle cx="50" cy="20" r="2.5" fill="#FF3B5C"/>`][a.hat % 6];
  return `<svg class="avsvg" viewBox="0 0 100 110" width="${s}" height="${s * 1.1}"><path d="M18 110c0-22 14-34 32-34s32 12 32 34z" fill="${o1}" stroke="${o2}" stroke-width="2"/><path d="M42 78l8 10 8-10" fill="none" stroke="#fff" stroke-width="3"/><path d="M50 88v20" stroke="${o2}" stroke-width="2"/><rect x="44" y="64" width="12" height="14" fill="${sk}"/>
    <ellipse cx="50" cy="44" rx="21" ry="24" fill="${sk}" stroke="#5A3A20" stroke-width="1.5"/><ellipse cx="42" cy="47" rx="3" ry="4" fill="#2A1A10"/><ellipse cx="58" cy="47" rx="3" ry="4" fill="#2A1A10"/><circle cx="43" cy="45.5" r="1.2" fill="#fff"/><circle cx="59" cy="45.5" r="1.2" fill="#fff"/><path d="M44 57q6 5 12 0" fill="none" stroke="#7A3A20" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="54" r="3.5" fill="#FF8A8A" opacity=".45"/><circle cx="64" cy="54" r="3.5" fill="#FF8A8A" opacity=".45"/>${hair}${hat}</svg>`;
}
// ---------------- Titres ----------------
export const TITLES = {
  novice: ['Novice', 'Commencer l\'aventure'], eleveur: ['Éleveur', '10 croisements'], chasseur: ['Chasseur', '50 victoires'], grimpeur: ['Grimpeur', 'Étage 20 de la Tour'], sommet: ['Maître de la Tour', 'Étage 50 de la Tour'],
  champion: ['Champion', 'Ligue Or en arène'], legende: ['Légende', 'Ligue Légende en arène'], savant: ['Savant', '50 % du codex'], archiviste: ['Archiviste', '100 % du codex'], chroma: ['Chasseur de couleurs', 'Obtenir un chromatique'],
  etoile: ['Étoilé', 'Un dragon 3★'], clan: ['Frère d\'armes', 'Rejoindre un clan'], fidele: ['Fidèle', '30 jours de connexion'], noel: ['Lutin des neiges', 'Événement de Noël'], heros: ['Héros de Dracolia', 'Finir l\'histoire'],
};
export function checkTitles() { const T = S.titles; const got = [];
  const cond = { eleveur: S.stats.bred >= 10, chasseur: S.stats.wins >= 50, grimpeur: S.tower.best >= 20, sommet: S.tower.best >= 50, champion: S.pvp.best >= 1300, legende: S.pvp.best >= 1800, savant: codexPct() >= 50, archiviste: codexPct() >= 100, chroma: (S.stats.chroma || 0) > 0 || S.dragons.some(d => d.chroma), etoile: S.dragons.some(d => d.star >= 3), clan: !!S.clan, fidele: S.login.days >= 30, heros: !!S.story.c3 };
  for (const [k, v] of Object.entries(cond)) if (v && !T[k]) { T[k] = 1; got.push(TITLES[k][0]); }
  if (got.length) toast(`Nouveau titre : <b>${got.join(', ')}</b>`); }
export const titleName = () => (TITLES[S.title] || TITLES.novice)[0];
export function profileScreen() {
  checkTitles(); const a = S.av;
  const m = sheet('Profil du dresseur', `<div class="prof"><div class="prof-av" id="pfA">${avatarSVG(a, 120)}</div><div><input id="pfN" maxlength="16" value="${(S.name || 'Dresseur').replace(/"/g, '')}"><div class="ttl">« ${titleName()} »</div>
    <div class="pfl">Niveau <b>${S.lvl}</b><div class="xpb"><i style="width:${S.xp / xpNeed(S.lvl) * 100}%"></i></div><small>${fmtN(S.xp)} / ${fmtN(xpNeed(S.lvl))} XP</small></div></div></div>
    <div class="pfst"><span><b>${S.dragons.length}</b>dragons</span><span><b>${S.stats.wins}</b>victoires</span><span><b>${S.tower.best}</b>étage max</span><span><b>${S.pvp.best}</b>record arène</span><span><b>${codexPct()} %</b>codex</span></div>
    <h3>Apparence</h3>${[['skin', 'Peau', SKIN.length], ['hair', 'Coiffure', 5, HAIRS], ['hc', 'Couleur', HC.length], ['out', 'Tenue', OUT.length], ['hat', 'Chapeau', 6, HATS]].map(([k, n, max, names]) => `<div class="avr"><span>${n}</span><button class="btn soft sm" data-k="${k}" data-d="-1">◀</button><em id="avv-${k}">${names ? names[a[k] % max] : (a[k] % max) + 1}</em><button class="btn soft sm" data-k="${k}" data-d="1">▶</button></div>`).join('')}
    <h3>Titres</h3><div class="ttls">${Object.entries(TITLES).map(([k, [n, d]]) => `<button class="tt ${S.titles[k] ? '' : 'lock'} ${S.title === k ? 'on' : ''}" data-t="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`, 'profile');
  const MAX = { skin: SKIN.length, hair: 5, hc: HC.length, out: OUT.length, hat: 6 }, NM = { hair: HAIRS, hat: HATS };
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'hat' && a.hat + +b.dataset.d === 5 && !S.titles.legende && !S.titles.sommet && !S.titles.heros) { toast('La couronne se débloque avec un titre de prestige (Légende, Maître de la Tour ou Héros).'); } a[k] = (a[k] + +b.dataset.d + MAX[k]) % MAX[k]; if (k === 'hat' && a.hat === 5 && !S.titles.legende && !S.titles.sommet && !S.titles.heros) a.hat = (a.hat + +b.dataset.d + 6) % 6; m.querySelector('#avv-' + k).textContent = NM[k] ? NM[k][a[k]] : a[k] + 1; m.querySelector('#pfA').innerHTML = avatarSVG(a, 120); sfx.tap(); emit('av'); });
  m.querySelector('#pfN').onchange = e => { S.name = e.target.value.trim().replace(/[<>&"]/g, '').slice(0, 16) || 'Dresseur'; emit('av'); };
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (!S.titles[b.dataset.t]) return toast(TITLES[b.dataset.t][1]); S.title = b.dataset.t; sfx.tap(); emit('av'); m.remove(); profileScreen(); });
}
// ---------------- Compagnons ----------------
export const PETS = {
  lumi: { n: 'Lumi la luciole', d: '+8 % d\'or des habitats', gold: .08, cost: { gold: 3000 }, c: '#FFE45A' },
  pikou: { n: 'Pikou le hérisson', d: '+8 % de défense en combat', def: .08, cost: { gold: 6000 }, c: '#B07A4A' },
  flammi: { n: 'Flammi le renardeau', d: '+6 % d\'attaque en combat', atk: .06, cost: { gems: 40 }, c: '#FF7A2A' },
  bulle: { n: 'Bulle le poisson-ballon', d: '+8 % de PV en combat', hp: .08, cost: { gems: 40 }, c: '#6AD8FF' },
  plume: { n: 'Plume la chouette', d: '+15 % d\'XP de combat', xp: .15, cost: { lvl: 10, gold: 8000 }, c: '#C8B0FF' },
  givrou: { n: 'Givrou le pingouin', d: '+1 vitesse, +3 % critique', spd: 1, crit: .03, cost: { event: 1 }, c: '#E8F4FF' },
};
export function petSVG(k, s = 56) { const c = PETS[k].c;
  const body = { lumi: `<ellipse cx="24" cy="30" rx="8" ry="10" fill="${c}"/><circle cx="24" cy="30" r="14" fill="${c}" opacity=".3"/><ellipse cx="16" cy="20" rx="7" ry="4" fill="#fff" opacity=".7"/><ellipse cx="32" cy="20" rx="7" ry="4" fill="#fff" opacity=".7"/><circle cx="24" cy="18" r="6" fill="#4A3A2A"/>`,
    pikou: `<path d="M8 34c0-14 8-22 18-22s16 8 16 22z" fill="#6A4A2A"/><path d="M10 30l-4-6 7 1-3-7 7 3 0-7 5 5 3-7 3 7 5-5 1 7 6-3-2 7" fill="#6A4A2A"/><ellipse cx="34" cy="32" rx="10" ry="8" fill="#E8C8A0"/><circle cx="42" cy="31" r="2" fill="#2A1A10"/>`,
    flammi: `<path d="M8 40c4-18 30-18 32 0z" fill="${c}"/><path d="M14 26l-4-12 10 8zM34 26l4-12-10 8z" fill="${c}"/><circle cx="24" cy="28" r="11" fill="${c}"/><path d="M17 33c4 4 10 4 14 0-2 6-12 6-14 0z" fill="#fff"/><path d="M40 38c6-4 6-12 2-16 0 6-2 10-6 12z" fill="#FFD23F"/>`,
    bulle: `<circle cx="24" cy="26" r="15" fill="${c}"/><path d="M38 26l8-7v14z" fill="${c}"/><g fill="#2A6A9A">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${14 + i * 4}" cy="${i % 2 ? 14 : 38}" r="1.5"/>`).join('')}</g>`,
    plume: `<ellipse cx="24" cy="30" rx="14" ry="15" fill="${c}"/><path d="M12 18l4 8M36 18l-4 8" stroke="#6A4AA0" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="26" r="6" fill="#fff"/><circle cx="30" cy="26" r="6" fill="#fff"/><path d="M22 32l2 4 2-4z" fill="#FFB02A"/>`,
    givrou: `<ellipse cx="24" cy="30" rx="13" ry="16" fill="#2A3A5A"/><ellipse cx="24" cy="33" rx="9" ry="12" fill="#fff"/><path d="M21 22l3 4 3-4z" fill="#FFB02A"/><path d="M12 18c4-6 20-6 24 0z" fill="#E8403A"/>` }[k];
  return `<svg viewBox="0 0 48 48" width="${s}" height="${s}"><g fill="#2A1A10">${body}</g><circle cx="20" cy="24" r="1.8" fill="#2A1A10"/><circle cx="28" cy="24" r="1.8" fill="#2A1A10"/></svg>`; }
// bonus combat combinés (plat cuisiné + compagnon) — lus par battle.js
window.__buffs = () => { const b = { atk: 0, hp: 0, def: 0, spd: 0, crit: 0 }; if (buffLeft() > 0) { const d = DISHES[S.buff.k]; for (const k in b) if (d && d[k]) b[k] += d[k]; } const p = S.pet && PETS[S.pet]; if (p) for (const k in b) if (p[k]) b[k] += p[k]; return b; };
export const petGold = () => (S.pet && PETS[S.pet].gold) || 0;
export const petXp = () => (S.pet && PETS[S.pet].xp) || 0;
export function petsScreen() {
  const m = sheet('Compagnons', `<p class="muted c small">Un compagnon t'accompagne et donne un bonus permanent. Un seul actif à la fois.</p>${Object.entries(PETS).map(([k, p]) => { const own = S.pets[k]; const c = p.cost; const can = c.event ? 0 : (!c.lvl || S.lvl >= c.lvl) && (!c.gold || S.gold >= c.gold) && (!c.gems || S.gems >= c.gems);
    return `<div class="mrow ${S.pet === k ? 'sel' : ''}"><div class="mr-a pet-a">${petSVG(k, 52)}</div><div class="mr-i"><b>${p.n}</b><small>${p.d}</small></div>${own ? `<button class="btn ${S.pet === k ? 'green' : 'blue'}" data-u="${k}">${S.pet === k ? 'Actif' : 'Choisir'}</button>` : c.event ? '<button class="btn soft" disabled>Événement</button>' : `<button class="btn orange" data-b="${k}" ${can ? '' : 'disabled'}>${c.lvl && S.lvl < c.lvl ? 'Niv. ' + c.lvl : c.gold ? ICON.gold(14) + ' ' + fmtN(c.gold) : ICON.gem(14) + ' ' + c.gems}</button>`}</div>`; }).join('')}`, 'pets');
  m.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { S.pet = S.pet === b.dataset.u ? null : b.dataset.u; sfx.tap(); emit('pet'); m.remove(); petsScreen(); });
  m.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = b.dataset.b, c = PETS[k].cost; if (c.gold) { if (S.gold < c.gold) return sfx.error(); S.gold -= c.gold; } if (c.gems) { if (S.gems < c.gems) return sfx.error(); S.gems -= c.gems; } S.pets[k] = 1; S.pet = k; sfx.hatch(); confetti(30); track('pet'); emit('pet'); m.remove(); petsScreen(); });
}
// ---------------- Mondes, habitats spéciaux, montures ----------------
export const WORLDS = {
  aube: { n: 'Îles de l\'Aube', lvl: 1, sky: ['#7FD0FF', '#C8F0FF'], sea: '#2FA8FF', land: '#7FC46A', hab: null, d: 'Ton île de départ, douce et ensoleillée.' },
  brumes: { n: 'Archipel des Brumes', lvl: 6, sky: ['#8AA0C8', '#D8E0F0'], sea: '#3A6A8A', land: '#5A9A6A', hab: { n: 'Marais des brumes', els: ['eau', 'nature'], mat: 'eclat_eau' }, d: 'Brouillards, lotus géants et geysers chauds.' },
  givres: { n: 'Terres Givrées', lvl: 12, sky: ['#A8C8E8', '#F0F8FF'], sea: '#5A8AB0', land: '#E8F0F8', hab: { n: 'Grotte de glace', els: ['eau', 'foudre'], mat: 'eclat_foudre' }, d: 'Glaciers, aurores et cristaux qui chantent.' },
  celeste: { n: 'Cime Céleste', lvl: 18, sky: ['#3A2A7A', '#E8A0D8'], sea: '#6A4AB0', land: '#C8A0E8', hab: { n: 'Volcan d\'étoiles', els: ['feu', 'foudre'], mat: 'eclat_feu' }, d: 'Îles flottantes au-dessus des nuages.' },
};
export function worldArt(k, w = 320, hgt = 150) { const W = WORLDS[k]; const r = rng('wa' + k);
  const extra = { aube: `<circle cx="260" cy="34" r="18" fill="#FFE45A"/>`, brumes: `<g fill="#fff" opacity=".55">${[30, 120, 210].map(x => `<ellipse cx="${x}" cy="${90 + r() * 10}" rx="60" ry="10"/>`).join('')}</g>`, givres: `<path d="M20 40c60-30 120 10 180-10s80-10 110 0" stroke="#7FFFC8" stroke-width="6" fill="none" opacity=".5"/><path d="M60 110l14-34 14 34zM200 110l18-44 18 44z" fill="#fff" stroke="#8AB0D8" stroke-width="2"/>`, celeste: `<g fill="#fff">${Array.from({ length: 14 }, () => `<circle cx="${r() * 320}" cy="${r() * 60}" r="${.8 + r() * 1.4}"/>`).join('')}</g><ellipse cx="240" cy="60" rx="34" ry="10" fill="${W.land}"/><path d="M206 60l34 26 34-26z" fill="#8A6AB0"/>` }[k];
  return `<svg viewBox="0 0 320 150" width="${w}" height="${hgt}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="wg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${W.sky[0]}"/><stop offset="1" stop-color="${W.sky[1]}"/></linearGradient></defs><rect width="320" height="150" fill="url(#wg${k})"/><rect y="110" width="320" height="40" fill="${W.sea}"/>${extra}<path d="M40 120c20-40 80-50 120-40s90 10 120 40z" fill="${W.land}" stroke="#2A3A2A" stroke-width="2" opacity=".95"/></svg>`; }
const MAXWH = 3;
function whRate(k) { const w = S.wh[k]; if (!w) return 0; return (w.uids || []).map(D).filter(Boolean).reduce((a, d) => a + (4 + d.lvl * 1.5) * (1 + (d.star || 0) * .25), 0); } // or / min
function whGain(k) { const w = S.wh[k]; if (!w) return { gold: 0, mats: 0 }; const min = Math.min(12 * 60, (now() - w.last) / 60000); return { gold: Math.floor(whRate(k) * min), mats: Math.floor(min / 90 * (w.uids || []).length) }; }
export const whBusy = uid => Object.values(S.wh || {}).some(w => w && (w.uids || []).includes(uid));
export function worldsScreen() {
  for (const [k, W] of Object.entries(WORLDS)) if (S.lvl >= W.lvl && !S.worlds[k]) { S.worlds[k] = 1; setTimeout(() => toast(`Nouveau monde débloqué : <b>${W.n}</b> !`), 300); }
  const m = sheet('Mondes de Dracolia', `<p class="muted c small">Chaque monde se débloque avec ton niveau et a son propre habitat spécial, son gardien et ses vols d'exploration.</p>${Object.entries(WORLDS).map(([k, W]) => { const ok = S.worlds[k]; return `<button class="wcard ${ok ? '' : 'lock'} ${S.world === k ? 'on' : ''}" data-w="${k}"><div class="wc-art">${worldArt(k)}</div><div class="wc-i"><b>${W.n}</b><small>${ok ? W.d : `${ICON.lock(14)} Niveau ${W.lvl}`}</small>${ok && W.hab ? `<small>Habitat : ${W.hab.n}</small>` : ''}</div></button>`; }).join('')}`, 'worlds');
  m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const k = b.dataset.w; if (!S.worlds[k]) { sfx.error(); return toast(`Atteins le niveau ${WORLDS[k].lvl}.`); } sfx.whoosh(); S.world = k; emit('world'); m.remove(); worldSheet(k); });
}
export function worldSheet(k) {
  const W = WORLDS[k]; const day = dayKey(); const g = S.mg['g' + k] === day; const fl = S.mg['f' + k] || 0; const flLeft = Math.max(0, fl + 4 * 3600e3 - now());
  const w = W.hab ? (S.wh[k] || (S.wh[k] = { uids: [], last: now() })) : null; const gn = w ? whGain(k) : null; const mnt = S.mount && D(S.mount);
  const m = sheet(W.n, `<div class="wc-art big">${worldArt(k, 360, 160)}</div>
    ${W.hab ? `<h3>${W.hab.n}</h3><p class="muted small">Habitat spécial : accueille ${MAXWH} dragons ${W.hab.els.map(e => ELEMENTS[e].n).join(' ou ')}. Produit de l'or et des ${MAT[W.hab.mat][0].toLowerCase()} (12 h max).</p>
      <div class="whs">${Array.from({ length: MAXWH }, (_, i) => { const d = w.uids[i] && D(w.uids[i]); return `<button class="whs-s" data-s="${i}">${d ? drawD(d) + `<small>${DRAGON[d.sp].n}</small>` : '<em>+</em>'}</button>`; }).join('')}</div>
      <div class="row2"><span class="muted">${fmtN(whRate(k) * 60)} or/h</span><button class="btn green" id="whC" ${gn.gold ? '' : 'disabled'}>Récolter ${ICON.gold(14)} ${fmtN(gn.gold)}${gn.mats ? ` + ${gn.mats} ${matIcon(W.hab.mat, 14)}` : ''}</button></div>` : '<p class="muted c">Ton île principale : habitats, ferme et couveuse t\'y attendent.</p>'}
    <h3>Vol d'exploration</h3><p class="muted small">Monte sur ton dragon et survole le monde pour trouver des trésors (toutes les 4 h). ${mnt ? `Monture : <b>${DRAGON[mnt.sp].n}</b> ${starChip(mnt.star)}` : 'Choisis d\'abord une monture (dragon Adulte, niv. 15+).'}</p>
    <div class="row2"><button class="btn soft" id="mtP">Changer de monture</button><button class="btn orange" id="flyB" ${mnt && !flLeft ? '' : 'disabled'}>${flLeft ? fmtT(flLeft / 1000) : 'S\'envoler !'}</button></div>
    ${k !== 'aube' ? `<h3>Gardien du monde</h3><div class="mrow"><div class="mr-i"><b>Gardien des ${W.n.split(' ').pop()}</b><small>1 combat par jour · récompenses : gemmes, essence, ${MAT[W.hab.mat][0].toLowerCase()}</small></div><button class="btn red" id="gdB" ${g ? 'disabled' : ''}>${g ? 'Vaincu' : 'Défier'}</button></div>` : ''}`, 'world w-' + k);
  const re = () => { m.remove(); worldSheet(k); };
  m.querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { const i = +b.dataset.s; if (w.uids[i]) { const c = whGain(k); w.uids.splice(i, 1); if (c.gold) { S.gold += c.gold; } w.last = now(); emit('hab'); return re(); }
    const ok = S.dragons.filter(d => W.hab.els.some(e => DRAGON[d.sp].els.includes(e)) && !w.uids.includes(d.uid) && !S.team.includes(d.uid) && S.reserve !== d.uid && !expBusy(d.uid) && !whBusy(d.uid));
    if (!ok.length) return toast(`Aucun dragon ${W.hab.els.map(e => ELEMENTS[e].n).join('/')} libre (hors équipe).`);
    const v = await modal({ title: W.hab.n, sub: `<div class="plist">${ok.map(d => `<button class="pl" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>niv. ${d.lvl}</small></button>`).join('')}</div>`, onOpen: (mm, close) => mm.querySelectorAll('[data-u]').forEach(x => x.onclick = () => close(x.dataset.u)) });
    if (!v) return; const c = whGain(k); S.gold += c.gold; w.last = now(); w.uids.push(v); sfx.pop(); emit('hab'); re(); });
  const wc = m.querySelector('#whC'); if (wc) wc.onclick = () => { const c = whGain(k); S.gold += c.gold; S.mats[W.hab.mat] = (S.mats[W.hab.mat] || 0) + c.mats; w.last = now(); sfx.coins(); emit('gold'); re(); };
  m.querySelector('#mtP').onclick = () => mountPicker(re);
  m.querySelector('#flyB').onclick = () => { if (!mnt || flLeft) return; flight(k, mnt, () => { S.mg['f' + k] = now(); emit('fly'); re(); }); };
  const gd = m.querySelector('#gdB'); if (gd) gd.onclick = async () => { const lv = Math.max(teamLvl() + 2, W.lvl + 4); const foes = ghostTeam(rng('gd' + k + day), lv, 3, { els: W.hab.els }); foes[1][2] = Math.min(3, Math.floor(lv / 12)); const st = { n: `Gardien · ${W.n}`, w: { brumes: 'brume', givres: 'blizzard', celeste: 'orage' }[k], foes, custom: 1, boss: 'b' + (1 + (hash(k) % 3)), bm: { b1: [3, 1.1], b2: [3, 1.1], b3: [3, 1.1] }, bossN: `Gardien des ${W.n.split(' ').pop()}`, bossD: 'Un gardien ancien qui protège ce monde.' };
    if (!await pickTeam(st.n, foesHtml(foes) + rewHtml({ gems: 15, ess: 8 }))) return; document.querySelectorAll('.sheet').forEach(x => x.remove());
    st.onEnd = r => { if (r !== 'win') return { title: 'Le gardien résiste…' }; S.mg['g' + k] = day; S.mats[W.hab.mat] = (S.mats[W.hab.mat] || 0) + 3; track('guardian'); return { gems: 15, ess: 8, gold: 800 + lv * 40, xp: 60, title: 'Gardien vaincu !', html: `<p>+3 ${MAT[W.hab.mat][0]}</p>` }; };
    openBattle(st, S.team.slice(), () => emit('battle'), S.reserve); };
}
async function mountPicker(done) { const ok = S.dragons.filter(d => stageOf(d.lvl) === 2);
  if (!ok.length) return toast('Il te faut un dragon Adulte (niveau 15+) pour voler.');
  const v = await modal({ title: 'Choisir une monture', sub: `<p class="muted small">Plus ta monture a d'étoiles, plus tu trouves de trésors en vol.</p><div class="plist">${ok.map(d => `<button class="pl ${S.mount === d.uid ? 'on' : ''}" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>niv. ${d.lvl} ${starChip(d.star)}</small></button>`).join('')}</div>`, onOpen: (mm, close) => mm.querySelectorAll('[data-u]').forEach(x => x.onclick = () => close(x.dataset.u)) });
  if (v) { S.mount = v; sfx.roar && sfx.roar(); emit('mount'); done(); } }
// mini-séquence de vol : touche les trésors qui passent (12 s)
function flight(k, mnt, done) {
  const W = WORLDS[k]; let got = 0, gold = 0, gems = 0, mats = 0; const bonus = 1 + (mnt.star || 0) * .3;
  const o = h(`<div class="flight"><div class="fl-sky">${worldArt(k, 800, 400)}</div><div class="fl-clouds"></div><div class="fl-mount">${drawD(mnt)}</div><div class="fl-hud"><b id="flT">12</b><span id="flG">0 trésor</span></div><p class="fl-tip">Touche les coffres et les gemmes !</p></div>`); document.body.append(o); sfx.whoosh();
  const lay = o.querySelector('.fl-clouds'); let t = 12; const sp = setInterval(() => { const kind = Math.random() < .15 ? 'gem' : Math.random() < .3 ? 'mat' : 'chest'; const e = h(`<button class="fl-it ${kind}" style="top:${15 + Math.random() * 60}%;animation-duration:${2.4 + Math.random() * 1.6}s">${kind === 'gem' ? ICON.gem(34) : kind === 'mat' ? matIcon(W.hab ? W.hab.mat : 'eclat_feu', 34) : ICON.gift(36)}</button>`);
    e.onclick = () => { got++; if (kind === 'gem') gems += 2; else if (kind === 'mat') mats++; else gold += Math.round((150 + S.lvl * 20) * bonus); sfx.coin(); e.classList.add('pop'); setTimeout(() => e.remove(), 200); o.querySelector('#flG').textContent = `${got} trésor${got > 1 ? 's' : ''}`; };
    e.addEventListener('animationend', () => e.remove()); lay.append(e); }, 520);
  const ti = setInterval(async () => { t--; o.querySelector('#flT').textContent = t; if (t > 0) return; clearInterval(ti); clearInterval(sp);
    S.gold += gold; S.gems += gems; const mk = W.hab ? W.hab.mat : 'eclat_feu'; S.mats[mk] = (S.mats[mk] || 0) + mats; track('fly'); o.remove(); emit('gold');
    await modal({ title: 'Atterrissage !', sub: `<p>${got} trésor(s) trouvés.</p>${rewHtml({ gold, gems })}${mats ? `<p>+${mats} ${MAT[mk][0]}</p>` : ''}`, actions: [{ label: 'Super !', cls: 'green', value: 1 }] }); done(); }, 1000);
}
// ---------------- Calendrier de connexion (7 jours + dragon rare au 30e) ----------------
export function loginTick() { const t = today(); if (S.daily.last === t && S.login.last !== t) { S.login.last = t; S.login.days++; emit('login'); }
  if (S.login.days >= 30 && !S.login.got30) { const ep = DRAGONS.filter(d => d.r === 'epique' && !d.event); const d = newDragon(pickR(rng('l30' + S.created), ep).id, 5); d.chroma = 1; S.dragons.push(d); S.owned[d.sp] = (S.owned[d.sp] || 0) + 1; S.seen[d.sp] = 1; autoPlace(d); S.login.got30 = 1; S.titles.fidele = 1; emit('hab');
    setTimeout(() => modal({ title: '30 jours de fidélité !', art: `<div class="sp-art">${drawD(d)}</div>`, sub: `<p>Merci d'être là chaque jour ! Voici un <b>${DRAGON[d.sp].n} chromatique</b>, couleurs uniques.</p><p>Titre débloqué : <b>Fidèle</b></p>`, actions: [{ label: 'Merveilleux !', cls: 'green', value: 1 }] }), 800); confetti(60); } }
export function calendarScreen() { const n = S.login.days;
  sheet('Calendrier de connexion', `<p class="muted c small">Connecte-toi chaque jour : la récompense quotidienne suit un cycle de 7 jours, et au <b>30e jour</b> un dragon épique chromatique t'attend !</p>
    <div class="cal">${Array.from({ length: 30 }, (_, i) => `<div class="cd ${i < n ? 'ok' : ''} ${i === 29 ? 'big' : ''} ${(i + 1) % 7 === 0 ? 'wk' : ''}"><small>J${i + 1}</small>${i === 29 ? '🐉' : (i + 1) % 7 === 0 ? '🥚' : i < n ? '✓' : ''}</div>`).join('')}</div>
    <p class="c"><b>${Math.min(n, 30)} / 30</b> jours${S.login.got30 ? ' · dragon reçu ✓' : ''}</p>`, 'calendar'); }
// ---------------- Codex ----------------
const EL_LORE = { feu: ['naît au cœur des volcans', 'garde la chaleur de la terre', 'danse dans les flammes du soir'], eau: ['nage dans les lagons de cristal', 'chante avec les vagues', 'dort au fond des sources claires'], foudre: ['chevauche les nuages d\'orage', 'collectionne les éclairs', 'crépite quand il est content'], nature: ['veille sur les vieux arbres', 'fait pousser des fleurs en marchant', 'parle avec les lucioles'] };
const TRAIT = ['est très curieux', 'adore les siestes au soleil', 'protège les plus petits', 'aime faire des courses avec le vent', 'n\'a peur de rien', 'est un peu farceur', 'garde ses trésors dans un nid secret', 'devient très calme sous la pluie'];
export const lore = sp => { const d = DRAGON[sp]; const r = rng('lore' + sp); return `Le ${d.n} ${pickR(r, EL_LORE[d.els[0]])}${d.els[1] ? ` et ${pickR(r, EL_LORE[d.els[1]])}` : ''}. On dit qu'il ${pickR(r, TRAIT)}.${d.legend ? ' Une légende ancienne raconte qu\'il veillait sur Dracolia bien avant les dresseurs.' : ''}`; };
export const codexPct = () => Math.round(DRAGONS.filter(d => S.owned[d.id]).length / DRAGONS.length * 100);
function recipe(sp) { const sec = SECRETS.find(s => s.res === sp || s.sp === sp || s.out === sp); if (sec) return `${DRAGON[sec.a]?.n || sec.a} + ${DRAGON[sec.b]?.n || sec.b}`; const pair = Object.entries(HYBRID_OF).find(([, v]) => v.includes(sp)); if (pair) return `un dragon ${pair[0].split('|').map(e => ELEMENTS[e].n).join(' + un dragon ')}`; return 'en œuf (marché ou couveuse)'; }
export function codexScreen() { const pct = codexPct(); const TIERS = [[25, { gems: 20 }], [50, { gems: 40, ess: 20 }], [75, { gems: 60, ess: 40 }], [100, { gems: 150, ess: 100 }]];
  const m = sheet('Codex', `<div class="cdxh"><b>${pct} %</b><div class="xpb"><i style="width:${pct}%"></i></div><small>${DRAGONS.filter(d => S.owned[d.id]).length} / ${DRAGONS.length} espèces</small></div>
    <div class="wbms">${TIERS.map(([p, r], i) => `<button class="wbm ${pct >= p ? 'ok' : ''} ${S.codexClaim[i] ? 'got' : ''}" data-c="${i}">${p} %<small>${S.codexClaim[i] ? 'Reçu' : `${r.gems} gemmes${r.ess ? ' + ' + r.ess + ' ✦' : ''}`}</small></button>`).join('')}</div>
    <div class="cdx">${DRAGONS.map(d => { const own = S.owned[d.id], seen = S.seen[d.id], hint = S.hints[d.id]; return `<div class="cdx-i ${own ? '' : 'unk'}"><div class="cdx-a">${seen || own ? dragonSVG(d.id, { lvl: 15 }) : '<b>?</b>'}</div><div><b>${seen || own ? d.n : '???'}</b> <small class="r-${d.r}">${RARITY[d.r].n}</small><p>${own ? lore(d.id) : seen ? 'Tu l\'as déjà croisé, mais jamais élevé.' : 'Espèce inconnue.'}</p>
      ${own || hint ? `<p class="hint">🧬 Obtention : ${d.event ? 'événement spécial' : recipe(d.id)}</p>` : `<button class="btn soft sm" data-h="${d.id}">Indice d'élevage · ${ICON.gem(12)} 5</button>`}</div></div>`; }).join('')}</div>`, 'codex');
  m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const i = +b.dataset.c; const [p, r] = TIERS[i]; if (S.codexClaim[i] || pct < p) return; S.codexClaim[i] = 1; S.gems += r.gems; S.ess += r.ess || 0; sfx.coins(); confetti(30); checkTitles(); emit('gems'); m.remove(); codexScreen(); });
  m.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { if (S.gems < 5) return sfx.error(); S.gems -= 5; S.hints[b.dataset.h] = 1; sfx.tap(); emit('gems'); m.remove(); codexScreen(); });
}
// ---------------- Défi d'élevage secret de la semaine ----------------
export function secretOfWeek() { const pool = DRAGONS.filter(d => !d.event && (d.r === 'rare' || d.r === 'epique') && Object.values(HYBRID_OF).flat().includes(d.id)); return pickR(rng('sec' + weekNo()), pool.length ? pool : DRAGONS.filter(d => d.r === 'rare')); }
export function secretState() { const sp = secretOfWeek(); const wk = weekNo(); if (!S.ev.sec || S.ev.sec.wk !== wk) S.ev.sec = { wk, sp: sp.id, base: S.owned[sp.id] || 0, got: 0 }; const s = S.ev.sec; s.done = (S.owned[s.sp] || 0) > s.base; return s; }
export function secretScreen() { const s = secretState(); const d = DRAGON[s.sp];
  const m = sheet('Défi secret de la semaine', `<div class="secb"><div class="sec-a ${s.done ? '' : 'sil'}">${dragonSVG(s.sp, { lvl: 8 })}</div><p>${s.done ? `<b>${d.n}</b> obtenu cette semaine !` : 'Un dragon mystère se cache dans l\'ombre… Fais-le naître par croisement avant dimanche minuit.'}</p>
    <ul class="hints"><li>Éléments : ${d.els.map(e => elIcon(e, 16) + ' ' + ELEMENTS[e].n).join(' + ')}</li><li>Rareté : ${RARITY[d.r].n}</li>${S.ev.sec.h2 ? `<li>Son nom commence par « ${d.n[0]} » et compte ${d.n.length} lettres.</li>` : `<li><button class="btn soft sm" id="sh2">Indice bonus · ${ICON.gem(12)} 3</button></li>`}</ul>
    <button class="btn ${s.done && !s.got ? 'green' : 'soft'} big" id="secC" ${s.done && !s.got ? '' : 'disabled'}>${s.got ? 'Récompense reçue' : 'Récompense : 30 gemmes + 20 ✦ + œuf chromatique'}</button></div>`, 'secret');
  const h2 = m.querySelector('#sh2'); if (h2) h2.onclick = () => { if (S.gems < 3) return sfx.error(); S.gems -= 3; S.ev.sec.h2 = 1; emit('gems'); m.remove(); secretScreen(); };
  m.querySelector('#secC').onclick = () => { if (!s.done || s.got) return; s.got = 1; S.gems += 30; S.ess += 20; const pool = DRAGONS.filter(x => x.r === 'rare' && !x.event); if (addEgg(pickR(Math.random, pool).id, 900)) S.eggs[S.eggs.length - 1].chroma = 1; else S.gems += 20; sfx.legend(); confetti(60); track('secret'); emit('egg'); m.remove(); secretScreen(); };
}
// ---------------- Histoire : scènes de dialogue entre les chapitres ----------------
const CAST = { lumo: { n: 'Lumo', img: 'img/guide.webp' }, mira: { n: 'Mira', av: { skin: 2, hair: 3, hc: 5, out: 3, hat: 1 } }, orvald: { n: 'Orvald l\'Ancien', av: { skin: 1, hair: 2, hc: 4, out: 5, hat: 2 } }, moi: { n: 'Toi' } };
export const STORY = {
  c0: { t: 'Prologue · L\'œuf tombé du ciel', at: () => true, s: [['lumo', 'Bienvenue sur les Îles de l\'Aube ! Cette nuit, une pluie d\'étoiles a fait tomber des œufs partout sur l\'archipel.'], ['moi', 'Des œufs de dragon ? Ici ?'], ['lumo', 'Oui ! Et ils ont besoin d\'un dresseur. Les tiens sont déjà au chaud dans la couveuse.'], ['lumo', 'Mais attention… quelque chose a réveillé Solarion, au cœur de l\'île. Entraîne ton équipe !']] },
  c1: { t: 'Chapitre 1 · La rivale', at: () => S.stages[9], s: [['mira', 'Alors c\'est toi qui as calmé Solarion ? Pas mal… pour un débutant.'], ['moi', 'Et toi, tu es qui ?'], ['mira', 'Mira, dresseuse de l\'Archipel des Brumes. Là-bas, Gaïadra s\'est réveillée elle aussi.'], ['lumo', 'Les brumes cachent un mystère. Il faudra être prudent… et fort !'], ['mira', 'On verra bien qui l\'atteindra la première. À bientôt !']] },
  c2: { t: 'Chapitre 2 · La prophétie', at: () => S.stages[19], s: [['orvald', 'Approche, jeune dresseur. Je suis Orvald, gardien des anciennes histoires.'], ['orvald', 'Solarion, Gaïadra… ils ne sont pas méchants. Ils protègent la Cime Céleste, où dort Prismaël.'], ['mira', 'Prismaël ? Le dragon de lumière des légendes ?'], ['orvald', 'Celui-là même. La pluie d\'étoiles l\'a troublé. Seul un dresseur au cœur sincère peut l\'apaiser.'], ['moi', 'Alors j\'irai. Avec mes dragons.'], ['mira', '…Je viens avec toi. Mais c\'est juste pour voir !']] },
  c3: { t: 'Épilogue · Le ciel apaisé', at: () => S.stages[29], s: [['orvald', 'Le ciel est calme à nouveau. Prismaël veille sur nous, grâce à toi.'], ['mira', 'Bon… tu es vraiment doué. Je te défie à l\'arène quand tu veux !'], ['lumo', 'Et ce n\'est pas fini : la Tour infinie, les mondes lointains, les clans… L\'aventure continue !'], ['moi', 'Allons-y !']] },
};
export async function playScene(k) { const sc = STORY[k]; if (!sc) return;
  const o = h(`<div class="story"><div class="st-t">${sc.t}</div><div class="st-p"></div><div class="st-box"><b class="st-n"></b><p class="st-l"></p><small>Touche pour continuer ▸</small></div><button class="st-skip">Passer</button></div>`); document.body.append(o); sfx.page && sfx.page();
  let i = 0; const show = () => { const [who, line] = sc.s[i]; const c = CAST[who]; o.querySelector('.st-n').textContent = who === 'moi' ? (S.name && S.name !== 'Dresseur' ? S.name : 'Toi') : c.n; o.querySelector('.st-l').textContent = line;
    o.querySelector('.st-p').innerHTML = c.img ? `<img src="${c.img}" alt="">` : avatarSVG(who === 'moi' ? S.av : c.av, 150); o.querySelector('.st-p').className = 'st-p ' + (who === 'moi' ? 'r' : 'l'); };
  show(); await new Promise(res => { o.onclick = e => { if (e.target.classList.contains('st-skip')) { o.remove(); return res(); } i++; if (i >= sc.s.length) { o.remove(); return res(); } sfx.tap(); show(); }; });
  S.story[k] = 1; emit('story'); checkTitles(); }
export async function storyCheck() { for (const k of ['c0', 'c1', 'c2', 'c3']) if (!S.story[k] && STORY[k].at()) { if (k === 'c0' && S.tu < 99) return; await playScene(k); return; } }
export function storyScreen() { const m = sheet('Histoire', `<p class="muted c small">Revois les scènes de l'histoire de Dracolia. De nouveaux chapitres se débloquent en battant les boss de la carte.</p>${Object.entries(STORY).map(([k, sc]) => `<div class="mrow"><div class="mr-i"><b>${sc.t}</b><small>${S.story[k] ? 'Vu' : sc.at() ? 'Disponible !' : 'Verrouillé'}</small></div><button class="btn ${S.story[k] ? 'soft' : 'orange'}" data-k="${k}" ${S.story[k] || sc.at() ? '' : 'disabled'}>Voir</button></div>`).join('')}`, 'storys');
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { m.remove(); await playScene(b.dataset.k); storyScreen(); }); }
// ---------------- Météo et cycle jour/nuit de l'île ----------------
export function islandWeather() { const d = new Date(); const hr = d.getHours() + d.getMinutes() / 60; const r = rng('wx' + dayKey() + Math.floor(d.getHours() / 6));
  const wx = isDecember() ? (r() < .7 ? 'neige' : 'clair') : pickR(r, ['clair', 'clair', 'clair', 'nuages', 'pluie', 'vent']);
  const phase = hr < 6 || hr >= 21 ? 'nuit' : hr < 8 ? 'aube' : hr >= 19 ? 'soir' : 'jour'; return { wx, phase }; }
export function renderWeather() { const isl = document.querySelector('#isl'); if (!isl) return; let o = isl.querySelector('#wxL'); const { wx, phase } = islandWeather(); const key = wx + phase;
  if (o && o.dataset.k === key) return; if (!o) { o = document.createElement('div'); o.id = 'wxL'; isl.append(o); } o.dataset.k = key;
  const n = wx === 'pluie' ? 40 : wx === 'neige' ? 36 : wx === 'vent' ? 10 : 0;
  o.className = `wx ${wx} ph-${phase}`; o.innerHTML = `<div class="wx-tint"></div>${phase === 'nuit' ? `<div class="wx-stars">${Array.from({ length: 30 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 40}%;animation-delay:-${Math.random() * 3}s"></i>`).join('')}</div>` : ''}${wx === 'nuages' ? '<i class="wx-cl c1"></i><i class="wx-cl c2"></i><i class="wx-cl c3"></i>' : ''}${Array.from({ length: n }, () => `<i class="wx-p" style="left:${Math.random() * 100}%;animation-delay:-${(Math.random() * 3).toFixed(2)}s;animation-duration:${(wx === 'neige' ? 5 : 1) + Math.random() * 2}s"></i>`).join('')}`;
  const chip = document.querySelector('#wxChip'); if (chip) chip.textContent = { clair: phase === 'nuit' ? '🌙' : '☀️', nuages: '⛅', pluie: '🌧️', vent: '🍃', neige: '❄️' }[wx]; }
