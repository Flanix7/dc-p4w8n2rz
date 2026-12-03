// DRACOLIA — écrans : île, couveuse, croisement, marché, album, carte de combat, fiches.
import { DRAGON, DRAGONS, ELEMENTS, EL_KEYS, RARITY, SKILLS, HABITATS, HAB_MAX, habSlots, habCap, habUpCost, habMult, goldPerMin, feedCost, MAX_LVL, CROPS, EGG_SHOP, RUNES, RUNE_PRICE, STAGES, WEATHER, COMBOS, SECRETS, HYBRID_OF, breedOdds, rollBreed, DAILY, ULT_NAMES, xpNeed, VERSION, TALENT, TALENTS, CHAPTERS, BOSSES, DECOS, DECO_BONUS, SKINS, EXPANSIONS } from './data.js';
import { accountHTML, bindAccount } from './cloud.js';
import { setLang } from './i18n.js';
import { enableNotif, planAll } from './notify.js';
import { capLvl, canAscend, ascend, dupsOf, essValue } from './state.js';
import { STAR_COST, capOf } from './data.js';
import { S, D, emit, save, now, newDragon, habDragons, habRate, habGold, collect, touchHab, freeSlot, canLiveIn, autoPlace, feed, stats, power, sellValue, release, slots, decoCount, decoSlots, addRune, equipRune, eggLeft, speedCost, addEgg, hatch, dailyReady, claimDaily, fmtT, fmtN, addXP, reset } from './state.js';
import { drawD, starChip, stageOf, STAGE_N, dragonSVG, eggSVG, habitatSVG, nestSVG, islandBG, elIcon, ICON, runeSVG, skillIcon, decoSVG, isletSVG } from './art.js';
import { sfx, vol, applyVol, buzz } from './audio.js';
import { $, h, sleep, toast, modal, sheet, fly, bump, confetti } from './ui.js';
import { openBattle } from './battle.js';
import { ensure as qEnsure, defD, defW, rewardOf, claim as qClaim, ACH, achTier, achClaimable, claimAch, claimableCount, track, weekId } from './quests.js';
import { FRIENDS_ENABLED, socialInfo, demoFriends } from './social.js';

const RCH = r => `<span class="rch r-${r}">${RARITY[r].n}</span>`;
const elsHtml = (els, s = 18) => els.map(e => elIcon(e, s)).join('');
const BREED_MIN = 3;

// ================= HUD =================
export function renderHUD() {
  $('#lvlVal').textContent = S.lvl; $('#xpRing').style.setProperty('--p', (S.xp / xpNeed(S.lvl) * 100).toFixed(1));
  $('#goldVal').textContent = fmtN(S.gold); $('#gemVal').textContent = fmtN(S.gems); $('#foodVal').textContent = fmtN(S.food);
  $('#btnDaily').classList.toggle('dot', dailyReady());
  $('#btnSound').innerHTML = ICON.sound(24, S.sound);
}

// ================= Île =================
// particules d'ambiance autour des habitats (braises, bulles, étincelles, lucioles)
function ambient() {
  const pts = []; const add = (cls, x, y, n, dx = 60, dy = 40) => { for (let i = 0; i < n; i++) pts.push(`<i class="amb ${cls}" style="left:${x + Math.random() * dx}px;top:${y + Math.random() * dy}px;animation-delay:-${(Math.random() * 4).toFixed(2)}s"></i>`); };
  add('a-ember', 60, 210, 6, 70, 50); add('a-bub', 50, 560, 5, 90, 40); add('a-spark', 250, 180, 5, 90, 80); add('a-fly', 240, 480, 6, 120, 120);
  return `<div class="ambl">${pts.join('')}</div>`;
}
const HAB_POS = { feu: [2, 150], foudre: [198, 150], eau: [2, 440], nature: [198, 440] };
// emplacements de décoration (centre x, bas y) : 5 de base + 3 avec l'Îlot des Jardins
const DECO_POS = [[192, 332], [70, 440], [322, 440], [118, 476], [272, 476], [30, 398], [362, 398], [192, 254]];
const skinOf = el => (S.skin && S.skin[el]) || 'classique';
export function renderIsland() {
  const isl = $('#isl');
  if (!isl.dataset.bg) { isl.innerHTML = islandBG() + '<div id="islLayer"></div>' + ambient(); isl.dataset.bg = 1; }
  const L = $('#islLayer'); let html = '';
  for (const el of EL_KEYS) {
    const H = S.habs[el]; const [x, y] = HAB_POS[el]; const ds = habDragons(el);
    html += `<div class="habw ${H.built ? '' : 'unbuilt'} ${el === 'foudre' || el === 'nature' ? 'rc' : ''}" data-el="${el}" style="left:${x}px;top:${y}px">
      <div class="habart sk-${skinOf(el)}">${habitatSVG(el, H.lvl, H.built)}${H.built && skinOf(el) !== 'classique' ? '<i class="skfx"></i>' : ''}</div>
      ${H.built ? ds.map((d, i) => `<div class="idrg n${i}" data-uid="${d.uid}" style="--dl:${i * .4}s">${drawD(d, { flip: el === 'foudre' || el === 'nature' })}</div>`).join('') : `<div class="buildtag">${ICON.lock(16)} ${HABITATS[el].n}<br><b>${fmtN(HABITATS[el].build)}</b> ${ICON.gold(14)}</div>`}
      ${H.built ? `<div class="hlab">${HABITATS[el].n} <b>${H.lvl}</b></div><div class="bub hidden" data-el="${el}">${ICON.gold(26)}<b></b></div>` : ''}
    </div>`;
  }
  const egg = S.eggs[0]; const ready = S.eggs.some(e => eggLeft(e) <= 0);
  html += `<div class="nestw" id="nestW"><div class="nart">${nestSVG(S.eggs.map(e => e.sp))}</div><div class="ntag ${ready ? 'ready' : ''}" id="nestTag">${S.eggs.length ? (ready ? 'Éclosion prête !' : fmtT(eggLeft(egg))) : 'Couveuse'}</div></div>`;
  if (S.breed) html += `<div class="breedtag" id="breedTag">${ICON.clock(14)} <span></span></div>`;
  const ds = S.deco || { slots: [] };
  for (let i = 0; i < decoSlots(); i++) { const id = ds.slots[i]; const [x, y] = DECO_POS[i]; if (id) html += `<div class="decow" data-i="${i}" style="left:${x - 26}px;top:${y - 60}px">${decoSVG(id)}</div>`; }
  for (const [k, x, n] of [['jardins', 0, 'Jardins'], ['sanctuaire', 294, 'Sanctuaire']]) { const b = S.exp && S.exp[k]; html += `<div class="isletw ${b ? 'built' : ''} ${k}" data-k="${k}" style="left:${x}px;top:672px">${isletSVG(k, b)}<span>${b ? n : 'Extension'}</span></div>`; }
  L.innerHTML = html;
  L.querySelectorAll('.decow').forEach(d => d.onclick = () => decoSheet(+d.dataset.i));
  L.querySelectorAll('.isletw').forEach(d => d.onclick = () => { sfx.tap(); isletSheet(d.dataset.k); });
  L.querySelectorAll('.habw').forEach(w => w.onclick = e => { if (e.target.closest('.idrg')) return; tapHab(w.dataset.el, w); });
  L.querySelectorAll('.idrg').forEach(d => d.onclick = () => { sfx.tap(); dragonSheet(D(d.dataset.uid)); });
  $('#nestW').onclick = () => { sfx.tap(); hatcheryScreen(); };
  if ($('#breedTag')) $('#breedTag').onclick = () => breedScreen();
  tickIsland();
}
export function tickIsland() {
  for (const el of EL_KEYS) { const b = document.querySelector(`.bub[data-el="${el}"]`); if (!b) continue; const g = habGold(el); b.classList.toggle('hidden', g < 1); b.querySelector('b').textContent = '+' + fmtN(g); b.classList.toggle('full', g >= habCap(S.habs[el].lvl)); }
  const t = $('#nestTag'); if (t) { const ready = S.eggs.some(e => eggLeft(e) <= 0); t.classList.toggle('ready', ready); t.textContent = S.eggs.length ? (ready ? 'Éclosion prête !' : fmtT(Math.min(...S.eggs.map(eggLeft)))) : 'Couveuse'; }
  const bt = $('#breedTag'); if (bt && S.breed) { const l = Math.max(0, (S.breed.end - now()) / 1000); bt.querySelector('span').textContent = l > 0 ? 'Croisement ' + fmtT(l) : 'Œuf prêt !'; bt.classList.toggle('ready', l <= 0); }
}
function tapHab(el, w) {
  const H = S.habs[el];
  if (!H.built) return buildHab(el);
  const g = collect(el);
  if (g > 0) { sfx.coins(); fly(w.querySelector('.bub') || w, '#goldPill', ICON.gold(22), Math.min(8, 3 + Math.floor(g / 50))); setTimeout(() => bump('#goldPill'), 600); emit('gold'); tickIsland(); return; }
  sfx.tap(); habSheet(el);
}
async function buildHab(el) {
  const c = HABITATS[el].build; sfx.tap();
  const ok = await modal({ title: `Construire : ${HABITATS[el].n}`, art: `<div class="mhab">${habitatSVG(el, 1)}</div>`, sub: `Habitat ${ELEMENTS[el].n}. Accueille ${slots(1)} dragons ${ELEMENTS[el].n.toLowerCase()} (et hybrides).`, actions: [{ label: `Construire · ${fmtN(c)} ${ICON.gold(18)}`, cls: 'orange', value: 1, disabled: S.gold < c }, { label: 'Plus tard', cls: 'soft', value: 0 }] });
  if (!ok) return; if (S.gold < c) return sfx.error();
  S.gold -= c; S.habs[el] = { lvl: 1, built: true, last: now() }; addXP(30); sfx.buy(); confetti(30);
  // place les dragons en réserve qui peuvent y vivre
  for (const d of S.dragons.filter(d => !d.hab && canLiveIn(d.sp, el))) if (freeSlot(el)) d.hab = el;
  emit('hab'); toast(`${HABITATS[el].n} construit !`);
}
function habSheet(el) {
  const H = S.habs[el]; const ds = habDragons(el); const cap = habCap(H.lvl); const up = H.lvl < HAB_MAX ? habUpCost(H.lvl) : 0;
  const m = sheet(`${HABITATS[el].n} · niv. ${H.lvl}`, `<div class="hsh"><div class="mhab">${habitatSVG(el, H.lvl)}</div>
   <div class="kv"><span>Production</span><b>${fmtN(habRate(el))} ${ICON.gold(16)}/min</b></div><div class="kv"><span>Coffre</span><b>${fmtN(habGold(el))} / ${fmtN(cap)}</b></div><div class="kv"><span>Places</span><b>${ds.length} / ${slots(H.lvl)}</b></div>
   <h3>Apparence</h3><div class="skins">${SKINS.map(k => { const own = k.id === 'classique' || (S.skins && S.skins[el + ':' + k.id]); const on = skinOf(el) === k.id; return `<button class="skb ${on ? 'on' : ''}" data-sk="${k.id}"><div class="skp sk-${k.id}">${habitatSVG(el, H.lvl)}</div><b>${k.n}</b><small>${on ? 'Équipée' : own ? 'Choisir' : k.gems ? k.gems + ' ' + ICON.gem(12) : fmtN(k.gold) + ' ' + ICON.gold(12)}</small></button>`; }).join('')}</div>
   <h3>Dragons ici</h3><div class="dlist">${ds.map(d => dCard(d)).join('') || '<p class="muted">Aucun dragon.</p>'}</div>
   <h3>Réserve compatible</h3><div class="dlist">${S.dragons.filter(d => d.hab !== el && canLiveIn(d.sp, el)).map(d => dCard(d, `<button class="btn mini" data-mv="${d.uid}" ${freeSlot(el) ? '' : 'disabled'}>Installer ici</button>`)).join('') || '<p class="muted">Aucun autre dragon compatible.</p>'}</div>
   ${H.lvl < HAB_MAX ? `<button class="btn orange big" id="hUp" ${S.gold < up ? 'disabled' : ''}>Améliorer niv. ${H.lvl + 1} · ${fmtN(up)} ${ICON.gold(18)}</button><p class="muted c">Niv. ${H.lvl + 1} : coffre ${fmtN(habCap(H.lvl + 1))}, ${slots(H.lvl + 1)} places, production x${habMult(H.lvl + 1).toFixed(2).replace('.', ',')}</p>` : '<p class="c"><b>Niveau maximum !</b></p>'}</div>`);
  m.querySelectorAll('.dcard[data-uid]').forEach(c => c.onclick = e => { if (e.target.closest('button')) return; dragonSheet(D(c.dataset.uid)); });
  m.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const d = D(b.dataset.mv); if (d.hab) touchHab(d.hab); touchHab(el); d.hab = el; sfx.buy(); emit('hab'); m.remove(); habSheet(el); });
  m.querySelectorAll('[data-sk]').forEach(b => b.onclick = async () => { const k = SKINS.find(x => x.id === b.dataset.sk); S.skins = S.skins || {}; S.skin = S.skin || {}; const key = el + ':' + k.id; const own = k.id === 'classique' || S.skins[key];
    if (!own) { const c = k.gems ? `${k.gems} ${ICON.gem(18)}` : `${fmtN(k.gold)} ${ICON.gold(18)}`; const can = k.gems ? S.gems >= k.gems : S.gold >= k.gold;
      const ok = await modal({ title: `Apparence ${k.n}`, art: `<div class="mhab skin sk-${k.id}">${habitatSVG(el, H.lvl)}<i class="skfx"></i></div>`, sub: k.d, actions: [{ label: `Acheter · ${c}`, cls: 'orange', value: 1, disabled: !can }, { label: 'Annuler', cls: 'soft', value: 0 }] }); if (!ok) return;
      if (k.gems) { if (S.gems < k.gems) return sfx.error(); S.gems -= k.gems; } else { if (S.gold < k.gold) return sfx.error(); S.gold -= k.gold; } S.skins[key] = 1; confetti(25); }
    S.skin[el] = k.id; sfx.buy(); emit('hab'); m.remove(); habSheet(el); });
  const u = m.querySelector('#hUp'); if (u) u.onclick = () => { if (S.gold < up) return; touchHab(el); S.gold -= up; H.lvl++; addXP(20 * H.lvl); sfx.level(); confetti(25); emit('hab'); m.remove(); habSheet(el); toast(`${HABITATS[el].n} niveau ${H.lvl} !`); };
}
function dCard(d, extra = '') {
  const sp = DRAGON[d.sp];
  return `<div class="dcard" data-uid="${d.uid}"><div class="dc-art">${drawD(d)}</div><div class="dc-i"><b>${sp.n} ${starChip(d.star)}</b><span>${elsHtml(sp.els, 16)} niv. ${d.lvl} ${RCH(sp.r)}</span><small>${d.hab ? HABITATS[d.hab].n : 'Réserve'} · ${fmtN(goldPerMin(d.sp, d.lvl))} ${ICON.gold(12)}/min</small></div>${extra}</div>`;
}

// ================= Fiche dragon =================
export function dragonSheet(d) {
  if (!d) return; const sp = DRAGON[d.sp]; const s = stats(d); const fc = feedCost(d.lvl);
  const combos = COMBOS.filter(c => c.a === d.sp || c.b === d.sp);
  const inTeam = S.team.includes(d.uid);
  const m = sheet(sp.n, `<div class="dsh r-${sp.r}"><div class="dsh-art ${sp.legend ? 'legend' : ''}">${drawD(d)}</div>
   <div class="dsh-tags">${elsHtml(sp.els, 22)} ${RCH(sp.r)} <span class="lv">Niv. ${d.lvl}/${capLvl(d)}</span> <span class="stg-t">${STAGE_N[stageOf(d.lvl)]}</span>${starChip(d.star)}${d.chroma ? '<span class="chroma-t">✦ Chromatique</span>' : ''}</div>
   <div class="evo">${[1, 7, 15].map((l, i) => `<div class="evs ${stageOf(d.lvl) === i ? 'on' : stageOf(d.lvl) > i ? 'done' : ''}"><div class="evs-a">${dragonSVG(d.sp, { lvl: l, chroma: d.chroma })}</div><small>${STAGE_N[i]} · niv. ${l}</small></div>`).join('<i class="evarr">›</i>')}</div>
   <p class="lore">${sp.lore}</p>
   ${TALENT[d.sp] ? `<div class="talent"><span class="tal-i">✦</span><div><b>Talent : ${TALENTS[TALENT[d.sp]].n}</b><small>${TALENTS[TALENT[d.sp]].d}</small></div></div>` : ''}
   <div class="statg"><div><small>PV</small><b>${s.hp}</b></div><div><small>ATQ</small><b>${s.atk}</b></div><div><small>DÉF</small><b>${s.def}</b></div><div><small>VIT</small><b>${s.spd}</b></div><div><small>Or/min</small><b>${fmtN(goldPerMin(d.sp, d.lvl))}</b></div><div><small>Puissance</small><b>${power(d)}</b></div></div>
   ${d.lvl >= capLvl(d) && (d.star || 0) < 3 ? `<button class="btn gold big" id="dAsc">${ICON.star(20)} Élever à ${(d.star || 0) + 1}★</button>` : `<button class="btn orange big" id="dFeed" ${d.lvl >= capLvl(d) || S.food < fc ? 'disabled' : ''}>${d.lvl >= capLvl(d) ? 'Niveau max · 3★' : `Nourrir · ${fmtN(fc)} ${ICON.food(18)}`}</button>`}
   ${(d.star || 0) < 3 ? `<p class="muted c small">Au niveau ${capLvl(d)}, élève-le à ${(d.star || 0) + 1}★ : plus de PV, d'attaque, de défense, et niveau max ${capOf((d.star || 0) + 1)}.</p>` : ''}
   <h3>Runes</h3><div class="runes">${[0, 1].map(i => { const r = d.runes[i] && S.runes.find(x => x.id === d.runes[i]); return `<button class="rslot" data-slot="${i}">${r ? runeSVG(RUNES[r.k], 40) + `<span>${RUNES[r.k].n}</span>` : '<i>+</i><span>Emplacement libre</span>'}</button>`; }).join('')}</div>
   <h3>Attaques</h3><div class="sklist">${sp.sk.map(id => { const k = SKILLS[id]; return `<div class="skl">${skillIcon(id, k.el, 34)}<div><b>${k.n}</b> <em>${k.cost ? k.cost + ' ⚡' : 'gratuit'}</em><br><small>${k.pow ? 'Puissance ' + k.pow + ' · ' : ''}${k.d}</small></div></div>`; }).join('')}
   <div class="skl ult">${ICON.star(26)}<div><b>Ultime : ${ULT_NAMES[d.sp]}</b><br><small>Se déclenche quand la jauge dorée est pleine.</small></div></div></div>
   ${combos.length ? `<h3>Duos</h3>${combos.map(c => { const o = c.a === d.sp ? c.b : c.a; return `<div class="skl duo"><div class="mini-d">${S.owned[o] ? dragonSVG(o) : `<div class="sil">${dragonSVG(o)}</div>`}</div><div><b>${c.n}</b> avec ${S.owned[o] ? DRAGON[o].n : '???'}<br><small>${c.cost} ⚡ · ${c.pow ? 'Puissance ' + c.pow : 'Soutien'}</small></div></div>`; }).join('')}` : ''}
   <div class="row2"><button class="btn ${inTeam ? 'soft' : 'blue'}" id="dTeam">${inTeam ? 'Retirer de l\'équipe' : 'Mettre dans l\'équipe'}</button><button class="btn soft" id="dMove">Changer d'habitat</button></div>
   <button class="btn red ghost" id="dSell">Libérer · +${fmtN(sellValue(d))} ${ICON.gold(16)}</button></div>`);
  const asc = m.querySelector('#dAsc'); if (asc) asc.onclick = () => ascendModal(d, () => { m.remove(); dragonSheet(d); });
  const fb = m.querySelector('#dFeed'); if (fb) fb.onclick = () => { const st0 = stageOf(d.lvl); if (feed(d)) { if (stageOf(d.lvl) !== st0) { emit('feed'); m.remove(); return evolveAnim(d).then(() => dragonSheet(d)); } sfx.level(); const a = m.querySelector('.dsh-art'); a.classList.remove('grow'); void a.offsetWidth; a.classList.add('grow'); emit('feed'); setTimeout(() => { m.remove(); dragonSheet(d); }, 380); } else sfx.error(); };
  m.querySelector('#dTeam').onclick = () => { if (inTeam) S.team = S.team.filter(u => u !== d.uid); else { if (S.reserve === d.uid) S.reserve = null; if (S.team.length >= 3) S.team.shift(); S.team.push(d.uid); } sfx.tap(); emit('team'); m.remove(); dragonSheet(d); };
  m.querySelector('#dMove').onclick = async () => {
    const opts = EL_KEYS.filter(el => canLiveIn(d.sp, el) && S.habs[el].built);
    const v = await modal({ title: 'Changer d\'habitat', sub: 'Choisis où installer ' + sp.n + '.', actions: [...opts.map(el => ({ label: `${HABITATS[el].n} (${habDragons(el).length}/${slots(S.habs[el].lvl)})`, cls: d.hab === el ? 'soft' : 'blue', value: el, disabled: d.hab !== el && !freeSlot(el) })), { label: 'Réserve', cls: 'soft', value: 'res' }] });
    if (!v) return; if (d.hab) touchHab(d.hab); if (v === 'res') d.hab = null; else { touchHab(v); d.hab = v; } emit('hab'); m.remove(); dragonSheet(d);
  };
  m.querySelectorAll('.rslot').forEach(b => b.onclick = () => runePicker(d, +b.dataset.slot, () => { m.remove(); dragonSheet(d); }));
  m.querySelector('#dSell').onclick = async () => {
    if (S.dragons.length <= 1) { sfx.error(); return toast('Impossible : c\'est ton dernier dragon !'); }
    const same = S.dragons.filter(x => x.sp === d.sp).length; const warn = [inTeam || S.reserve === d.uid ? 'Il sera retiré de ton équipe.' : '', d.runes.some(Boolean) ? 'Ses runes reviendront dans ton inventaire.' : '', same === 1 ? 'C\'est ton seul ' + sp.n + ' (il restera dans l\'Album).' : '', sp.legend ? '<b>Attention : dragon légendaire !</b>' : ''].filter(Boolean).join('<br>');
    const ok = await modal({ title: `Libérer ${sp.n} ?`, art: `<div class="sp-art">${drawD(d)}</div>`, sub: `<p>Il retournera vivre en liberté sur l'archipel. Tu recevras <b>${fmtN(sellValue(d))}</b> ${ICON.gold(16)}.</p>${warn ? `<p class="muted">${warn}</p>` : ''}`, actions: [{ label: 'Libérer', cls: 'red', value: 1 }, { label: 'Garder', cls: 'soft', value: 0 }] });
    if (!ok) return; const v = release(d); sfx.coins(); emit('hab'); m.remove(); toast(`${sp.n} est libre ! +${fmtN(v)} or`); if (window.__dragonsRefresh) window.__dragonsRefresh();
  };
}
async function runePicker(d, slot, done) {
  const free = S.runes.filter(r => !r.on || r.on === d.uid);
  if (!S.runes.length) return toast('Tu n\'as pas encore de rune. Gagne des combats ou passe au Marché.');
  const v = await modal({ title: 'Choisir une rune', sub: `<div class="rpick">${free.map(r => `<button class="rp" data-r="${r.id}">${runeSVG(RUNES[r.k], 36)}<b>${RUNES[r.k].n}</b><small>${RUNES[r.k].d}${r.on === d.uid ? ' · équipée' : ''}</small></button>`).join('') || '<p class="muted">Toutes tes runes sont déjà équipées sur d\'autres dragons.</p>'}</div>`,
    actions: [{ label: 'Retirer la rune', cls: 'soft', value: 'none' }], onOpen: (m, close) => m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => close(b.dataset.r)) });
  if (!v) return; equipRune(d, slot, v === 'none' ? null : v); sfx.buy(); emit('rune'); done();
}

// ================= Couveuse =================
export function hatcheryScreen() {
  const m = sheet('Couveuse', `<div class="hatch" id="hatchL"></div>`, 'hatchery');
  const draw = () => {
    const L = m.querySelector('#hatchL'); if (!L) return;
    L.innerHTML = Array.from({ length: S.hatchSlots }, (_, i) => { const e = S.eggs[i];
      if (!e) return `<div class="eslot empty"><div class="eart">${eggSVG(null, { c: '#C8C8D8' })}</div><b>Emplacement libre</b><small>Croise des dragons ou achète un œuf au Marché.</small></div>`;
      const l = eggLeft(e); const sp = DRAGON[e.sp];
      return `<div class="eslot ${l <= 0 ? 'ready' : ''}"><div class="eart wob">${eggSVG(e.sp)}</div><b>Œuf ${sp.els.map(x => ELEMENTS[x].n).join('-')}</b> ${RCH(sp.r)}<div class="tm">${l > 0 ? ICON.clock(18) + ' ' + fmtT(l) : 'Prêt !'}</div>
      ${l > 0 ? `<button class="btn purple" data-sp="${i}">Accélérer · ${speedCost(l)} ${ICON.gem(18)}</button>` : `<button class="btn orange" data-h="${i}">Faire éclore !</button>`}</div>`; }).join('')
      + (S.hatchSlots < 3 ? `<button class="btn soft" id="slot3">Débloquer un 3e emplacement · 60 ${ICON.gem(18)}</button>` : '');
    L.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const e = S.eggs[+b.dataset.h]; m.remove(); hatchAnim(e); });
    L.querySelectorAll('[data-sp]').forEach(b => b.onclick = async () => { const e = S.eggs[+b.dataset.sp]; const c = speedCost(eggLeft(e)); if (S.gems < c) { sfx.error(); return toast('Pas assez de gemmes. Gagne-en en combat, avec la récompense du jour et en découvrant des dragons.'); } S.gems -= c; e.dur = 0; e.start = now() - 1; sfx.buy(); emit('egg'); draw(); });
    const s3 = L.querySelector('#slot3'); if (s3) s3.onclick = () => { if (S.gems < 60) { sfx.error(); return toast('Il faut 60 gemmes.'); } S.gems -= 60; S.hatchSlots = 3; sfx.buy(); emit('egg'); draw(); };
  };
  draw(); const iv = setInterval(() => { if (!document.body.contains(m)) return clearInterval(iv); draw(); }, 1000);
}
export async function hatchAnim(e) {
  const sp = DRAGON[e.sp]; const ov = h(`<div class="reveal r-${sp.r}"><div class="rays"></div><div class="rv-egg">${eggSVG(e.sp)}</div><div class="rv-d hidden">${dragonSVG(e.sp)}</div><div class="rv-t hidden"></div><button class="btn orange big rv-b hidden">Génial !</button></div>`);
  document.body.append(ov); const egg = ov.querySelector('.rv-egg');
  for (let i = 0; i < 3; i++) { await sleep(420); egg.classList.remove('shk'); void egg.offsetWidth; egg.classList.add('shk'); sfx.crack(); if (i === 1) egg.innerHTML = eggSVG(e.sp, { crack: true }); }
  await sleep(500); egg.classList.add('burst'); ov.classList.add('flsh'); (sp.legend ? sfx.legend : sfx.hatch)();
  const res = hatch(e); emit('hatch');
  await sleep(260); ov.querySelector('.rv-d').classList.remove('hidden'); ov.classList.add('go'); confetti(sp.legend ? 90 : 45, [sp.look.c1, sp.look.c4, sp.look.c3, '#FFD23F', '#fff']);
  const t = ov.querySelector('.rv-t'); t.innerHTML = `${res.isNew ? '<span class="new">NOUVEAU !</span>' : ''}<h2>${sp.n}</h2><div>${elsHtml(sp.els, 24)} ${RCH(sp.r)}</div><p>${sp.lore}</p>${res.gems ? `<p class="rew">${ICON.gem(20)} +${res.gems} pour la découverte</p>` : ''}<small>${res.place ? 'Installé dans : ' + HABITATS[res.place].n : 'Pas de place : il attend dans la Réserve. Construis ou améliore un habitat.'}</small>`;
  await sleep(350); t.classList.remove('hidden'); const b = ov.querySelector('.rv-b'); b.classList.remove('hidden');
  await new Promise(r => b.onclick = r); sfx.tap(); ov.classList.add('out'); setTimeout(() => ov.remove(), 250);
}

// ================= Croisement =================
let bsel = [null, null];
export function setBreedSel(a, b) { bsel = [a, b]; }
window.__setBreed = setBreedSel;
export function breedScreen() {
  const m = sheet('Croisement', '<div id="brL"></div>', 'breeding');
  const draw = () => {
    const L = m.querySelector('#brL'); if (!L) return;
    if (S.breed) {
      const l = Math.max(0, (S.breed.end - now()) / 1000); const [a, b] = S.breed.par;
      L.innerHTML = `<div class="bstage"><div class="bped l"><img class="bpimg" src="img/ped/${DRAGON[a].els[0]}.webp" alt="">${dragonSVG(a)}<span>${elsHtml(DRAGON[a].els, 26)}</span></div><div class="begg spin">${eggSVG(null)}<div class="swirl"></div></div><div class="bped r"><img class="bpimg" src="img/ped/${DRAGON[b].els[0]}.webp" alt="">${dragonSVG(b, { flip: true })}<span>${elsHtml(DRAGON[b].els, 26)}</span></div></div>
      <div class="btimer">${l > 0 ? fmtT(l) : 'Œuf prêt !'}</div>
      ${l > 0 ? `<button class="btn purple big" id="brSpeed">Accélérer · ${speedCost(l)} ${ICON.gem(20)}</button><p class="muted c">${DRAGON[a].n} et ${DRAGON[b].n} font connaissance…</p>` : `<button class="btn orange huge" id="brGet">RÉCUPÉRER L'ŒUF</button>`}`;
      const sb = L.querySelector('#brSpeed'); if (sb) sb.onclick = () => { const c = speedCost(l); if (S.gems < c) { sfx.error(); return toast('Pas assez de gemmes.'); } S.gems -= c; S.breed.end = now(); sfx.buy(); emit('breed'); draw(); };
      const gb = L.querySelector('#brGet'); if (gb) gb.onclick = async () => { if (S.eggs.length >= S.hatchSlots) { sfx.error(); return toast('La couveuse est pleine. Fais d\'abord éclore un œuf.'); } const res = S.breed.res; S.breed = null; addEgg(res); S.stats.bred++; emit('breed'); m.remove(); await breedReveal(res); hatcheryScreen(); };
      return;
    }
    const [a, b] = bsel.map(u => u && D(u)); const odds = a && b ? breedOdds(a.sp, b.sp) : null;
    const dur = odds ? Math.max(30, Math.round(RARITY[DRAGON[odds[0].id].r].hatch * .25)) : 0;
    L.innerHTML = `<div class="bstage"><button class="bped l pick ${a ? '' : 'nop'}" data-s="0"><img class="bpimg" src="img/ped/${a ? DRAGON[a.sp].els[0] : 'feu'}.webp" alt="">${a ? drawD(a) + `<span>${elsHtml(DRAGON[a.sp].els, 26)}</span>` : '<i>+</i><small>Choisir</small>'}</button>
      <div class="begg">${eggSVG(null)}<div class="swirl"></div></div>
      <button class="bped r pick ${b ? '' : 'nop'}" data-s="1"><img class="bpimg" src="img/ped/${b ? DRAGON[b.sp].els[0] : 'eau'}.webp" alt="">${b ? drawD(b, { flip: true }) + `<span>${elsHtml(DRAGON[b.sp].els, 26)}</span>` : '<i>+</i><small>Choisir</small>'}</button></div>
      <div class="btimer">${odds ? '≈ ' + fmtT(dur) : '--:--'}</div>
      <button class="btn orange huge" id="brGo" ${odds ? '' : 'disabled'}>CROISER</button>
      <button class="btn soft friendb" id="brFriend">${ICON.friends(20)} Emprunter le dragon d'un ami <em>bientôt</em></button>
      ${odds ? `<h3>Résultats possibles</h3><div class="odds">${odds.map(o => { const known = S.owned[o.id] || S.seen[o.id]; const sp = DRAGON[o.id]; return `<div class="od ${known ? '' : 'unk'}"><div class="od-a ${known ? '' : 'sil'}">${dragonSVG(o.id)}</div><b>${known ? sp.n : '???'}</b><small>${o.p < .095 && sp.legend ? 'secret' : Math.round(o.p * 100) + ' %'}</small></div>`; }).join('')}</div>` : `<p class="muted c">Choisis deux dragons de niveau ${BREED_MIN} ou plus.<br>Feu + Eau, Foudre + Nature… chaque mélange donne un hybride. Certains duos rares cachent des légendaires !</p>`}`;
    L.querySelectorAll('.pick').forEach(p => p.onclick = () => pickBreeder(+p.dataset.s, draw));
    L.querySelector('#brFriend').onclick = () => friendsScreen();
    L.querySelector('#brGo').onclick = () => {
      if (!a || !b) return; const res = rollBreed(a.sp, b.sp); const d2 = Math.max(30, Math.round(RARITY[DRAGON[res].r].hatch * .25));
      S.breed = { par: [a.sp, b.sp], res, start: now(), end: now() + d2 * 1000 }; bsel = [null, null]; addXP(15); track('breed'); sfx.breed(); emit('breed');
      const e = L.querySelector('.begg'); e.classList.add('pulse'); setTimeout(draw, 700);
    };
  };
  draw(); const iv = setInterval(() => { if (!document.body.contains(m)) return clearInterval(iv); if (S.breed) { const t = m.querySelector('.btimer'); const l = Math.max(0, (S.breed.end - now()) / 1000); if (t) t.textContent = l > 0 ? fmtT(l) : 'Œuf prêt !'; if (l <= 0 && !m.querySelector('#brGet')) draw(); } }, 1000);
}
async function pickBreeder(slot, done) {
  const other = bsel[1 - slot];
  const list = S.dragons.filter(d => d.uid !== other);
  const v = await modal({ title: 'Choisir un parent', sub: `<div class="plist">${list.map(d => { const ok = d.lvl >= BREED_MIN; return `<button class="pl ${ok ? '' : 'off'}" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>${elsHtml(DRAGON[d.sp].els, 14)} niv. ${d.lvl}${ok ? '' : ` · niv. ${BREED_MIN} requis`}</small></button>`; }).join('')}</div>`,
    actions: [], onOpen: (m, close) => m.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { if (b.classList.contains('off')) { sfx.error(); toast(`Nourris ce dragon jusqu'au niveau ${BREED_MIN} pour le croiser.`); return; } close(b.dataset.u); }) });
  if (!v) return; bsel[slot] = v; sfx.tap(); done();
}
async function breedReveal(sp) {
  const D0 = DRAGON[sp]; const ov = h(`<div class="reveal r-${D0.r}"><div class="rays"></div><div class="rv-egg spinin">${eggSVG(null)}</div><div class="rv-t hidden"></div><button class="btn orange big rv-b hidden">À la couveuse !</button></div>`);
  document.body.append(ov); const egg = ov.querySelector('.rv-egg'); sfx.whoosh();
  await sleep(1100); ov.classList.add('flsh'); egg.innerHTML = eggSVG(sp); egg.classList.add('popin'); (D0.legend ? sfx.legend : sfx.breed)(); confetti(D0.legend ? 80 : 30, [D0.look.c1, D0.look.c4, '#FFD23F']);
  const t = ov.querySelector('.rv-t'); t.innerHTML = `<h2>Œuf ${RARITY[D0.r].n.toLowerCase()} !</h2><div>${elsHtml(D0.els, 26)} ${RCH(D0.r)}</div><p>Il éclora dans ${fmtT(RARITY[D0.r].hatch)}.</p>${D0.legend ? '<p class="new">UN ŒUF LÉGENDAIRE !!</p>' : ''}`;
  await sleep(500); t.classList.remove('hidden'); const b = ov.querySelector('.rv-b'); b.classList.remove('hidden');
  await new Promise(r => b.onclick = r); ov.remove();
}

// ================= Marché =================
export function marketScreen(tab = 'hab') {
  const m = sheet('Marché', `<div class="tabs">${[['hab', 'Habitats'], ['farm', 'Ferme'], ['egg', 'Œufs'], ['rune', 'Runes'], ['deco', 'Déco']].map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div><div id="mkL"></div>`, 'market');
  m.querySelectorAll('.tab').forEach(t => t.onclick = () => { m.remove(); marketScreen(t.dataset.t); });
  const L = m.querySelector('#mkL');
  const draw = () => {
    if (!document.body.contains(m)) return;
    if (tab === 'hab') L.innerHTML = EL_KEYS.map(el => { const H = S.habs[el]; const c = H.built ? (H.lvl < HAB_MAX ? habUpCost(H.lvl) : 0) : HABITATS[el].build;
      return `<div class="mrow"><div class="mr-a">${habitatSVG(el, Math.max(1, H.lvl), true)}</div><div class="mr-i"><b>${HABITATS[el].n}</b><small>${elIcon(el, 14)} ${H.built ? `Niveau ${H.lvl} · ${habDragons(el).length}/${slots(H.lvl)} dragons` : 'Pas encore construit'}</small></div>
      ${H.built && H.lvl >= HAB_MAX ? '<span class="muted">Max</span>' : `<button class="btn ${H.built ? 'green' : 'orange'}" data-hb="${el}" ${S.gold < c ? 'disabled' : ''}>${H.built ? 'Améliorer' : 'Construire'}<small>${fmtN(c)} ${ICON.gold(14)}</small></button>`}</div>`; }).join('');
    if (tab === 'farm') L.innerHTML = `<p class="muted c">Plante, attends, récolte : la nourriture fait monter tes dragons de niveau.</p>` + S.farm.map((f, i) => {
      if (!f) return `<div class="plot"><div class="soil"></div><div class="pi"><b>Parcelle ${i + 1}</b><div class="crops">${CROPS.map(c => `<button class="btn mini green" data-pl="${i}:${c.id}" ${S.gold < c.cost ? 'disabled' : ''}>${c.n}<small>${fmtT(c.t)} · ${fmtN(c.cost)} ${ICON.gold(12)} → ${fmtN(c.food)} ${ICON.food(12)}</small></button>`).join('')}</div></div></div>`;
      const c = CROPS.find(x => x.id === f.c); const l = Math.max(0, (f.end - now()) / 1000);
      return `<div class="plot"><div class="soil grow g-${f.c} ${l <= 0 ? 'ripe' : ''}"><i></i><i></i><i></i></div><div class="pi"><b>${c.n}</b><small>${l > 0 ? ICON.clock(14) + ' ' + fmtT(l) : 'Prêt à récolter !'}</small>${l > 0 ? '' : `<button class="btn orange" data-hv="${i}">Récolter +${fmtN(c.food)} ${ICON.food(16)}</button>`}</div></div>`; }).join('');
    if (tab === 'egg') L.innerHTML = `<p class="muted c">Œufs de base (les hybrides et légendaires s'obtiennent uniquement par croisement).</p>` + EGG_SHOP.map(o => { const sp = DRAGON[o.sp]; return `<div class="mrow"><div class="mr-a egg">${eggSVG(o.sp)}</div><div class="mr-i"><b>Œuf ${sp.els.map(e => ELEMENTS[e].n).join('')}</b><small>${RCH(sp.r)} éclosion ${fmtT(RARITY[sp.r].hatch)}</small></div><button class="btn orange" data-eg="${o.sp}" ${S.gold < o.cost ? 'disabled' : ''}>Acheter<small>${fmtN(o.cost)} ${ICON.gold(14)}</small></button></div>`; }).join('');
    if (tab === 'rune') L.innerHTML = `<p class="muted c">Chaque dragon a 2 emplacements de rune (ouvre sa fiche pour les équiper).</p>` + Object.entries(RUNES).map(([k, r]) => `<div class="mrow"><div class="mr-a rune">${runeSVG(r, 46)}</div><div class="mr-i"><b>${r.n}</b><small>${r.d} · possédées : ${S.runes.filter(x => x.k === k).length}</small></div><button class="btn orange" data-rn="${k}" ${S.gold < RUNE_PRICE[k] ? 'disabled' : ''}>Acheter<small>${fmtN(RUNE_PRICE[k])} ${ICON.gold(14)}</small></button></div>`).join('');
    if (tab === 'deco') { const inv = S.deco.inv; const placed = decoCount();
      L.innerHTML = `<p class="muted c">Chaque décoration posée sur l'île donne <b>+${DECO_BONUS * 100} % d'or</b> à tous les habitats (actuellement +${Math.round(placed * DECO_BONUS * 100)} %, ${placed}/${decoSlots()} emplacements).</p>`
        + `<div class="mrow exp"><div class="mr-a">${isletSVG('jardins', S.exp.jardins)}</div><div class="mr-i"><b>Extensions de l'île</b><small>Îlot des Jardins, Îlot du Sanctuaire…</small></div><button class="btn blue" id="mkExp">Voir</button></div>`
        + DECOS.filter(o => !o.event || inv[o.id]).map(o => { const n = inv[o.id] || 0; if (o.event) return `<div class="mrow"><div class="mr-a">${decoSVG(o.id)}</div><div class="mr-i"><b>${o.n}</b><small>Événement · en réserve : ${n}</small></div><div class="mbtns"><button class="btn green mini" data-dp="${o.id}">Placer</button></div></div>`; const c = o.gems ? `${o.gems} ${ICON.gem(14)}` : `${fmtN(o.gold)} ${ICON.gold(14)}`; const can = o.gems ? S.gems >= o.gems : S.gold >= o.gold;
          return `<div class="mrow"><div class="mr-a">${decoSVG(o.id)}</div><div class="mr-i"><b>${o.n}</b><small>${n ? `En réserve : ${n}` : 'Décoration'} · +${DECO_BONUS * 100} % d'or</small></div><div class="mbtns">${n ? `<button class="btn green mini" data-dp="${o.id}">Placer</button>` : ''}<button class="btn orange" data-db="${o.id}" ${can ? '' : 'disabled'}>Acheter<small>${c}</small></button></div></div>`; }).join('');
      const ex = L.querySelector('#mkExp'); if (ex) ex.onclick = () => isletSheet('jardins');
      L.querySelectorAll('[data-db]').forEach(b => b.onclick = () => { const o = DECOS.find(x => x.id === b.dataset.db); if (o.gems ? S.gems < o.gems : S.gold < o.gold) return sfx.error(); if (o.gems) S.gems -= o.gems; else S.gold -= o.gold; EL_KEYS.forEach(touchHab);
        const i = placeDeco(o.id); sfx.buy(); buzz(15); emit('hab'); toast(i >= 0 ? `${o.n} placée sur l'île ! (+${DECO_BONUS * 100} % d'or)` : `${o.n} rangée : plus d'emplacement libre.`); draw(); });
      L.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { const id = b.dataset.dp; EL_KEYS.forEach(touchHab); S.deco.inv[id]--; const i = placeDeco(id, true); if (i < 0) { S.deco.inv[id]++; sfx.error(); return toast('Plus d\'emplacement libre sur l\'île. Range une décoration (touche-la sur l\'île).'); } sfx.buy(); emit('hab'); draw(); });
    }
    L.querySelectorAll('[data-hb]').forEach(b => b.onclick = () => { const el = b.dataset.hb; if (!S.habs[el].built) { m.remove(); buildHab(el); } else { m.remove(); habSheet(el); } });
    L.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const [i, c] = b.dataset.pl.split(':'); const C = CROPS.find(x => x.id === c); if (S.gold < C.cost) return sfx.error(); S.gold -= C.cost; S.farm[+i] = { c, end: now() + C.t * 1000 }; sfx.buy(); emit('farm'); draw(); });
    L.querySelectorAll('[data-hv]').forEach(b => b.onclick = () => { const i = +b.dataset.hv; const C = CROPS.find(x => x.id === S.farm[i].c); S.food += C.food; S.farm[i] = null; addXP(3); track('farm'); sfx.coins(); fly(b, '#foodPill', ICON.food(20), 5); setTimeout(() => bump('#foodPill'), 600); emit('farm'); draw(); });
    L.querySelectorAll('[data-eg]').forEach(b => b.onclick = () => { const o = EGG_SHOP.find(x => x.sp === b.dataset.eg); if (S.gold < o.cost) return sfx.error(); if (S.eggs.length >= S.hatchSlots) { sfx.error(); return toast('La couveuse est pleine.'); } S.gold -= o.cost; addEgg(o.sp); sfx.buy(); emit('egg'); toast('Œuf ajouté à la couveuse !'); draw(); });
    L.querySelectorAll('[data-rn]').forEach(b => b.onclick = () => { const k = b.dataset.rn; if (S.gold < RUNE_PRICE[k]) return sfx.error(); S.gold -= RUNE_PRICE[k]; addRune(k); sfx.buy(); emit('rune'); toast(`${RUNES[k].n} achetée ! Équipe-la depuis la fiche d'un dragon.`); draw(); });
  };
  draw(); const iv = setInterval(() => { if (!document.body.contains(m)) return clearInterval(iv); if (tab === 'farm') draw(); }, 1000);
}

// ================= Album =================
export function albumScreen(tab = 'album') {
  const n = DRAGONS.filter(d => S.owned[d.id]).length;
  const m = sheet('Album', `<div class="tabs"><button class="tab ${tab === 'album' ? 'on' : ''}" data-t="album">Espèces ${n}/${DRAGONS.length}</button><button class="tab ${tab === 'mine' ? 'on' : ''}" data-t="mine">Mes dragons (${S.dragons.length})</button><button class="tab ${tab === 'combo' ? 'on' : ''}" data-t="combo">Croisements</button></div><div id="alL"></div>`, 'album');
  m.querySelectorAll('.tab').forEach(t => t.onclick = () => { m.remove(); albumScreen(t.dataset.t); });
  const L = m.querySelector('#alL');
  if (tab === 'album') {
    L.innerHTML = `<div class="agrid">${DRAGONS.map(d => { const own = S.owned[d.id], seen = S.seen[d.id]; return `<button class="acard r-${d.r} ${own ? 'own' : seen ? 'seen' : 'unk'}" data-id="${d.id}"><div class="aa ${own ? '' : 'sil'}">${dragonSVG(d.id)}</div><b>${own || seen ? d.n : '???'}</b><span>${own || seen ? elsHtml(d.els, 14) : '<i class="q">?</i>'}</span></button>`; }).join('')}</div>`;
    L.querySelectorAll('.acard').forEach(c => c.onclick = () => speciesModal(c.dataset.id));
  } else if (tab === 'mine') {
    m.remove(); return dragonsScreen();
  } else {
    const pairs = Object.entries(HYBRID_OF);
    L.innerHTML = `<p class="muted c">Chaque mélange de deux éléments donne une chance d'obtenir un hybride. Les combos secrets restent cachés tant que tu ne les as pas trouvés.</p><div class="ctab">${pairs.map(([k, ids]) => { const [x, y] = k.split('|'); return `<div class="crow">${elIcon(x, 26)}<b>+</b>${elIcon(y, 26)}<b>=</b>${ids.map(id => { const own = S.owned[id]; return `<div class="cr-one"><div class="cr-a ${own ? '' : 'sil'}">${dragonSVG(id)}</div><span>${own ? DRAGON[id].n : '???'}</span></div>`; }).join('<b class="ou">ou</b>')}</div>`; }).join('')}
      ${SECRETS.map(s => { const own = S.owned[s.res]; return `<div class="crow secret"><div class="cr-a ${own ? '' : 'sil'}">${dragonSVG(s.res)}</div><span><b>${own ? DRAGON[s.res].n : 'Légendaire secret'}</b><br><small>${own ? DRAGON[s.a].n + ' + ' + DRAGON[s.b].n + ' (' + Math.round(s.ch * 100) + ' %)' : 'Indice : ' + s.hint}</small></span></div>`; }).join('')}</div>`;
  }
}
function speciesModal(id) {
  const d = DRAGON[id]; const own = S.owned[id], seen = S.seen[id];
  const hint = (() => { const sec = SECRETS.find(s => s.res === id); if (sec) return 'Indice : ' + sec.hint; const hy = Object.entries(HYBRID_OF).find(([, v]) => v.includes(id)); if (hy) return 'Indice : croise un dragon ' + hy[0].split('|').map(e => ELEMENTS[e].n).join(' et un dragon ') + '.'; if (d.r === 'epique') return 'Indice : croise deux dragons ' + ELEMENTS[d.els[0]].n + ' rares (ou mieux).'; return 'Indice : croise deux dragons ' + ELEMENTS[d.els[0]].n + ', ou trouve son œuf au Marché.'; })();
  modal({ title: own || seen ? d.n : '???', art: `<div class="sp-art ${own ? '' : 'sil'}">${dragonSVG(id)}</div>`,
    sub: own || seen ? `<div>${elsHtml(d.els, 22)} ${RCH(d.r)}</div><p>${d.lore}</p><p class="muted">PV ${d.st[0]} · ATQ ${d.st[1]} · DÉF ${d.st[2]} · VIT ${d.st[3]} (niv. 1)</p>${TALENT[id] ? `<p><b>✦ ${TALENTS[TALENT[id]].n}</b> : ${TALENTS[TALENT[id]].d}</p>` : ''}${own ? `<p>Tu en as ${S.dragons.filter(x => x.sp === id).length}.</p>` : `<p class="muted">${hint}</p>`}` : `<p>Pas encore découvert.</p><p class="muted">${hint}</p>`, actions: [{ label: 'Fermer', cls: 'soft', value: 1 }] });
}

// ================= Combat : carte =================
export function mapScreen() {
  const next = STAGES.findIndex((_, i) => !S.stages[i]); const unlocked = next === -1 ? STAGES.length : next + 1;
  const N = STAGES.length, STEP = 120, H = N * STEP + 140; const X = i => i % 2 ? 270 : 120; const Y = i => H - 120 - i * STEP;
  const stars = Object.values(S.stages).reduce((a, b) => a + b, 0);
  const m = sheet(`Combat <small class="stc">${ICON.star(16)} ${stars}/${N * 3}</small>`, `<div class="map" style="height:${H}px"><svg class="mpath" style="top:30px;height:${H}px" viewBox="0 0 390 ${H}" preserveAspectRatio="none"><path d="${STAGES.map((_, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(i)}`).join(' ')}" stroke="#F4E2B0" stroke-width="14" fill="none" stroke-dasharray="2 22" stroke-linecap="round"/></svg>
   ${CHAPTERS.map((c, k) => `<div class="chap ch${k}" style="top:${Y(c.from) + 52}px"><b>${c.n}</b></div>`).join('')}
   ${STAGES.map((s, i) => { const st = S.stages[i] || 0; const lock = i >= unlocked; return `<button class="node ${lock ? 'lock' : ''} ${i === next ? 'next' : ''} ${s.boss ? 'boss' : ''}" data-i="${i}" style="left:${X(i)}px;top:${Y(i)}px">${s.boss ? `<span class="bossart">${dragonSVG(s.foes[1][0])}</span>` : ''}<span class="nn">${lock ? ICON.lock(22) : i + 1}</span><span class="nst">${[1, 2, 3].map(k => ICON.star(14, k <= st)).join('')}</span><span class="nl">${s.boss ? 'BOSS · ' : ''}${s.n}<small>${WEATHER[s.w].n}</small></span></button>`; }).join('')}</div>`, 'mapsh');
  const mp = m.querySelector('.sh-b'); setTimeout(() => { const n = m.querySelector('.node.next') || m.querySelector('.node'); if (n) mp.scrollTop = n.offsetTop - mp.clientHeight / 2; }, 30);
  m.querySelectorAll('.node').forEach(n => n.onclick = () => { const i = +n.dataset.i; if (i >= unlocked) { sfx.error(); return toast('Gagne l\'étape précédente pour débloquer celle-ci.'); } sfx.tap(); prepBattle(i, m); });
}
async function prepBattle(i, mapSheet) {
  const s = STAGES[i]; S.team = S.team.filter(u => D(u)); if (!S.team.length) S.team = S.dragons.slice(0, 3).map(d => d.uid);
  if (S.reserve && (!D(S.reserve) || S.team.includes(S.reserve))) S.reserve = null;
  const W = WEATHER[s.w];
  const go = await modal({ title: `Étape ${i + 1} · ${s.n}`, cls: 'prep', sub: `${s.boss ? `<div class="bossbox"><b>BOSS : ${BOSSES[s.boss].n}</b><small>${BOSSES[s.boss].d}</small></div>` : ''}<div class="wbox w-${s.w}"><b>Météo : ${W.n}</b><small>${W.d}</small></div>
    <h3>Adversaires</h3><div class="foes">${s.foes.map(([sp, l], k) => `<div class="fo ${s.boss && k === 1 ? 'boss' : ''}"><div class="fo-a">${dragonSVG(sp, { flip: true })}</div><b>${S.seen[sp] || S.owned[sp] ? DRAGON[sp].n : '???'}</b><small>${elsHtml(DRAGON[sp].els, 14)} niv. ${l}</small></div>`).join('')}</div>
    <h3>Ton équipe <small>(3 + 1 réserve · touche pour changer)</small></h3><div class="team" id="teamPick"></div>
    <div class="rew">Récompenses : ${ICON.gold(18)} ${s.gold} · ${ICON.food(18)} ${s.food} · ${ICON.gem(18)} ${s.gems}${s.rune ? ` · ${runeSVG(RUNES[s.rune], 18)} ${RUNES[s.rune].n}` : ''}</div>`,
    actions: [{ label: 'COMBATTRE !', cls: 'orange big', value: 1 }],
    onOpen: (mm) => { const draw = () => { const t = mm.querySelector('#teamPick'); t.innerHTML = [0, 1, 2, 3].map(k => { const d = D(k === 3 ? S.reserve : S.team[k]); return `<button class="tm ${k === 3 ? 'res' : ''}" data-k="${k}">${k === 3 ? '<em class="rtag">Réserve</em>' : ''}${d ? `<div class="tm-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>${elsHtml(DRAGON[d.sp].els, 12)} niv. ${d.lvl}</small>` : '<i>+</i><small>Vide</small>'}</button>`; }).join('');
      t.querySelectorAll('.tm').forEach(b => b.onclick = async () => { const k = +b.dataset.k; const v = await modal({ title: 'Choisir un dragon', sub: `<div class="plist">${S.dragons.slice().sort((a, b) => power(b) - power(a)).map(d => `<button class="pl ${S.team.includes(d.uid) || S.reserve === d.uid ? 'on' : ''}" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>${elsHtml(DRAGON[d.sp].els, 14)} niv. ${d.lvl} · ${power(d)}</small></button>`).join('')}</div>`, actions: [{ label: 'Retirer', cls: 'soft', value: 'x' }], onOpen: (m2, close) => m2.querySelectorAll('[data-u]').forEach(x => x.onclick = () => close(x.dataset.u)) });
        if (!v) return;
        if (k === 3) { if (v === 'x') S.reserve = null; else { const j = S.team.indexOf(v); if (j >= 0) { S.team.splice(j, 1, ...(S.reserve ? [S.reserve] : [])); } S.reserve = v; } S.team = S.team.filter(Boolean).slice(0, 3); emit('team'); return draw(); }
        const team = S.team.slice(); if (v === 'x') team.splice(k, 1); else { if (S.reserve === v) S.reserve = team[k] || null; const j = team.indexOf(v); if (j >= 0) team.splice(j, 1, team[k]); team[k] = v; } S.team = team.filter(Boolean).slice(0, 3); emit('team'); draw(); }); }; draw(); } });
  if (!go) return; if (!S.team.length) return toast('Choisis au moins un dragon.');
  mapSheet.remove(); sfx.whoosh(); openBattle(i, S.team.slice(), () => { emit('battle'); mapScreen(); }, S.reserve);
}

// ================= Récompense du jour =================
export async function dailyScreen(auto) {
  if (!dailyReady()) { if (!auto) toast('Reviens demain pour la prochaine récompense !'); return; }
  const day = ((S.daily.last && S.daily.streak) ? S.daily.streak : 0) % 7;
  const lbl = r => r.gold ? `${ICON.gold(26)}<b>${r.gold}</b>` : r.food ? `${ICON.food(26)}<b>${r.food}</b>` : r.gems ? `${ICON.gem(26)}<b>${r.gems}</b>` : r.rune ? `${runeSVG(RUNES[r.rune], 26)}<b>Rune</b>` : `${eggSVG(null, { size: 22 })}<b>Œuf rare</b>`;
  const ok = await modal({ title: 'Récompense du jour', cls: 'daily', sub: `<div class="days">${DAILY.map((r, i) => `<div class="day ${i < day ? 'done' : i === day ? 'today' : ''}"><small>Jour ${i + 1}</small>${lbl(r)}</div>`).join('')}</div><p class="muted c">Connecte-toi chaque jour : le 7e jour donne un œuf rare !</p>`, actions: [{ label: 'Récupérer', cls: 'orange big', value: 1 }] });
  if (!ok) return; const { r } = claimDaily();
  if (r.gold) S.gold += r.gold; if (r.food) S.food += r.food; if (r.gems) S.gems += r.gems; if (r.rune) addRune(r.rune);
  if (r.egg) { const rares = ['pyrocorne', 'marevoile', 'voltigrif', 'sylvecorne']; const sp = rares[Math.floor(Math.random() * 4)]; if (!addEgg(sp)) { S.gems += 15; toast('Couveuse pleine : +15 gemmes à la place.'); } }
  sfx.coins(); confetti(40); emit('daily');
}

// ================= Amis (bientôt) =================
export function friendsScreen() {
  const info = socialInfo();
  const m = sheet('Amis', `<div class="friends"><div class="soon">${ICON.friends(48)}<h3>Bientôt en ligne</h3><p>${info}</p></div>
    <h3>Aperçu</h3>${demoFriends().map(f => `<div class="mrow"><div class="mr-a">${dragonSVG(f.showcase)}</div><div class="mr-i"><b>${f.name}</b><small>Niveau ${f.level} · ${f.dragons} dragons</small></div><button class="btn soft" disabled>Visiter</button></div>`).join('')}
    <p class="muted c">${FRIENDS_ENABLED ? '' : 'Démo hors-ligne : ces îles sont fictives.'}</p></div>`);
}

// ================= Réglages =================
export function settingsScreen(checkUpdates) {
  const m = sheet('Réglages', `<div class="settings">
    <button class="btn soft big" id="stSound">Son : ${S.sound !== false ? 'activé' : 'coupé'}</button>
    <div class="vols"><label>Musique<input type="range" min="0" max="100" value="${Math.round(vol().music * 100)}" id="vMus"></label><label>Effets<input type="range" min="0" max="100" value="${Math.round(vol().sfx * 100)}" id="vSfx"></label></div>
    <button class="btn soft big" id="stHap">Vibrations : ${S.haptic === false ? 'coupées' : 'activées'}</button>
    <button class="btn soft big" id="stCalm">Animations : ${S.calm ? 'réduites' : 'complètes'}</button>
    <div class="row2 lang"><span>Langue</span><button class="btn ${(S.lang||'fr')==='fr'?'orange':'soft'} sm" id="stFR">Français</button><button class="btn ${S.lang==='en'?'orange':'soft'} sm" id="stEN">English</button></div>
    <button class="btn soft big" id="stNot">Notifications : ${S.notif ? 'activées' : 'coupées'}</button>
    <h3>Compte</h3>${accountHTML()}
    <button class="btn blue big" id="stUpd">Vérifier les mises à jour</button>
    <button class="btn soft big" id="stHelp">Comment jouer</button>
    <button class="btn soft big" id="stTuto">Revoir le tutoriel avec Lumo</button>
    <div class="kv"><span>Dragons</span><b>${S.dragons.length}</b></div><div class="kv"><span>Combats gagnés</span><b>${S.stats.wins}/${S.stats.battles}</b></div><div class="kv"><span>Croisements</span><b>${S.stats.bred}</b></div><div class="kv"><span>Éclosions</span><b>${S.stats.hatched}</b></div>
    <p class="muted c">Dracolia ${VERSION} · Flanix Games<br>Jeu 100 % gratuit, sans achat. Les gemmes se gagnent en jouant.<br>Dragons illustrés (art original) · musiques et sons CC0 d'OpenGameArt et Kenney (voir CREDITS.md) · police Fredoka (OFL).</p>
    <button class="btn red" id="stReset">Effacer ma partie</button></div>`);
  m.querySelector('#stSound').onclick = () => { S.sound = !S.sound; applyVol(); emit('sound'); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#vMus').oninput = e => { vol().music = e.target.value / 100; applyVol(); }; m.querySelector('#vMus').onchange = () => save();
  m.querySelector('#vSfx').oninput = e => { vol().sfx = e.target.value / 100; applyVol(); }; m.querySelector('#vSfx').onchange = () => { save(); sfx.coin(); };
  m.querySelector('#stHap').onclick = () => { S.haptic = S.haptic === false; save(); buzz(30); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#stCalm').onclick = () => { S.calm = !S.calm; document.body.classList.toggle('calm', !!S.calm); save(); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#stUpd').onclick = () => checkUpdates({ manual: true });
  bindAccount(m);
  m.querySelector('#stFR').onclick = () => { setLang('fr'); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#stEN').onclick = () => { setLang('en'); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#stNot').onclick = async () => { const ok = await enableNotif(!S.notif); if (S.notif && !ok) toast('Autorise les notifications dans les réglages de ton appareil.'); if (S.notif) planAll(); save(); m.remove(); settingsScreen(checkUpdates); };
  m.querySelector('#stHelp').onclick = () => howTo();
  m.querySelector('#stTuto').onclick = async () => { m.remove(); const t = await import('./tutorial.js'); S.tu = 0; t.startTutorial(); };
  m.querySelector('#stReset').onclick = async () => { if (await modal({ title: 'Tout effacer ?', sub: 'Ta progression sera perdue définitivement.', actions: [{ label: 'Effacer', cls: 'red', value: 1 }, { label: 'Annuler', cls: 'soft', value: 0 }] })) { reset(); location.reload(); } };
}
export function howTo() {
  return modal({ title: 'Bienvenue sur Dracolia !', sub: `<div class="help">
   <p>${ICON.gold(18)} Tes dragons produisent de l'<b>or</b> dans leurs habitats : touche les bulles pour le récolter.</p>
   <p>${ICON.food(18)} Cultive de la <b>nourriture</b> à la Ferme (Marché) et nourris tes dragons pour les faire monter de niveau.</p>
   <p>${eggSVG(null, { size: 16 })} La <b>couveuse</b> fait éclore les œufs. Un œuf de Gouttelin t'attend déjà !</p>
   <p>${elIcon('feu', 16)}+${elIcon('eau', 16)} Le <b>croisement</b> mélange deux dragons (niv. ${BREED_MIN}+) : hybrides et légendaires secrets.</p>
   <p>${ICON.star(18)} <b>Combat</b> : 30 étapes et 3 boss, en 3 contre 3 (+1 réserve). Gagne de l'or, des gemmes et des runes.</p></div>`, actions: [{ label: 'C\'est parti !', cls: 'orange big', value: 1 }] });
}

// ================= Mes dragons (gestion) =================
let dsOpt = { sort: 'power', el: 'all', r: 'all' };
export function dragonsScreen() {
  const m = sheet(`Mes dragons <small class="stc">${S.dragons.length}</small>`, `<div class="dfil">
    <div class="chips" id="dsSort">${[['power', 'Puissance'], ['star', 'Étoiles'], ['lvl', 'Niveau'], ['r', 'Rareté'], ['el', 'Élément'], ['new', 'Récents']].map(([k, n]) => `<button class="chip ${dsOpt.sort === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="chips" id="dsEl"><button class="chip ${dsOpt.el === 'all' ? 'on' : ''}" data-k="all">Tous</button>${EL_KEYS.map(e => `<button class="chip ic ${dsOpt.el === e ? 'on' : ''}" data-k="${e}">${elIcon(e, 18)}</button>`).join('')}
    <select id="dsR"><option value="all">Toutes raretés</option>${Object.entries(RARITY).map(([k, r]) => `<option value="${k}" ${dsOpt.r === k ? 'selected' : ''}>${r.n}</option>`).join('')}</select></div></div>
    <div class="dgrid" id="dsL"></div>`, 'dragons');
  const RO = { commun: 0, rare: 1, epique: 2, legendaire: 3 };
  const draw = () => {
    const L = m.querySelector('#dsL'); if (!L) return;
    let list = S.dragons.filter(d => (dsOpt.el === 'all' || DRAGON[d.sp].els.includes(dsOpt.el)) && (dsOpt.r === 'all' || DRAGON[d.sp].r === dsOpt.r));
    const f = { star: (a, b) => (b.star || 0) - (a.star || 0) || b.lvl - a.lvl, power: (a, b) => power(b) - power(a), lvl: (a, b) => b.lvl - a.lvl || power(b) - power(a), r: (a, b) => RO[DRAGON[b.sp].r] - RO[DRAGON[a.sp].r] || b.lvl - a.lvl, el: (a, b) => EL_KEYS.indexOf(DRAGON[a.sp].els[0]) - EL_KEYS.indexOf(DRAGON[b.sp].els[0]) || b.lvl - a.lvl, new: (a, b) => (b.born || 0) - (a.born || 0) }[dsOpt.sort];
    list.sort(f);
    L.innerHTML = list.map(d => { const sp = DRAGON[d.sp]; const fc = feedCost(d.lvl); const tm = S.team.includes(d.uid) ? 'Équipe' : S.reserve === d.uid ? 'Réserve' : '';
      return `<div class="dg r-${sp.r}" data-uid="${d.uid}">${tm ? `<span class="dg-tag ${tm === 'Réserve' ? 'res' : ''}">${tm}</span>` : ''}<span class="dg-r">${d.runes.filter(Boolean).length ? '◆'.repeat(d.runes.filter(Boolean).length) : ''}</span>
      <div class="dg-a">${drawD(d)}</div>${starChip(d.star, 'dgs')}<b>${sp.n}${d.chroma ? ' <i class="chm">✦</i>' : ''}</b><small>${elsHtml(sp.els, 13)} niv. ${d.lvl} · ⚔ ${power(d)}</small>
      <div class="dg-b">${d.lvl >= capLvl(d) && (d.star || 0) < 3 ? `<button class="btn mini gold" data-a="${d.uid}">★ ${(d.star || 0) + 1}</button>` : `<button class="btn mini green" data-f="${d.uid}" ${d.lvl >= capLvl(d) || S.food < fc ? 'disabled' : ''}>${d.lvl >= capLvl(d) ? 'Max' : `+1 · ${fmtN(fc)}${ICON.food(12)}`}</button>`}<button class="btn mini ${tm === 'Équipe' ? 'soft' : 'blue'}" data-t="${d.uid}">${tm === 'Équipe' ? '−' : '+'}⚔</button></div></div>`; }).join('') || '<p class="muted c">Aucun dragon avec ces filtres.</p>';
    L.querySelectorAll('.dg').forEach(c => c.onclick = e => { if (e.target.closest('button')) return; sfx.tap(); dragonSheet(D(c.dataset.uid)); });
    L.querySelectorAll('[data-a]').forEach(b => b.onclick = () => ascendModal(D(b.dataset.a), draw));
    L.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const d = D(b.dataset.f); const s0 = stageOf(d.lvl); if (feed(d)) { if (stageOf(d.lvl) !== s0) evolveAnim(d); sfx.level(); emit('feed'); draw(); const c = L.querySelector(`.dg[data-uid="${d.uid}"]`); if (c) { c.classList.add('grow'); } } else sfx.error(); });
    L.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const u = b.dataset.t; if (S.team.includes(u)) S.team = S.team.filter(x => x !== u); else { if (S.reserve === u) S.reserve = null; if (S.team.length >= 3) { toast('Équipe pleine (3) : le plus ancien est retiré.'); S.team.shift(); } S.team.push(u); } sfx.tap(); emit('team'); draw(); });
  };
  m.querySelectorAll('#dsSort .chip').forEach(c => c.onclick = () => { dsOpt.sort = c.dataset.k; m.querySelectorAll('#dsSort .chip').forEach(x => x.classList.toggle('on', x === c)); sfx.tap(); draw(); });
  m.querySelectorAll('#dsEl .chip').forEach(c => c.onclick = () => { dsOpt.el = c.dataset.k; m.querySelectorAll('#dsEl .chip').forEach(x => x.classList.toggle('on', x === c)); sfx.tap(); draw(); });
  m.querySelector('#dsR').onchange = e => { dsOpt.r = e.target.value; draw(); };
  window.__dragonsRefresh = () => { if (document.body.contains(m)) { m.querySelector('.sh-h h2').innerHTML = `Mes dragons <small class="stc">${S.dragons.length}</small>`; draw(); } };
  draw();
}

// ================= Quêtes =================
export function questsScreen(tab = 'd') {
  const Q = qEnsure();
  const cnt = k => k === 'd' ? Q.daily.filter(q => !q.c && q.n >= defD(q).g).length : k === 'w' ? Q.weekly.filter(q => !q.c && q.n >= defW(q).g).length : ACH.filter(achClaimable).length;
  const m = sheet('Quêtes', `<div class="tabs">${[['d', 'Du jour'], ['w', 'Semaine'], ['a', 'Succès']].map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${n}${cnt(k) ? `<i class="tdot">${cnt(k)}</i>` : ''}</button>`).join('')}</div><div id="qL"></div>`, 'quests');
  m.querySelectorAll('.tab').forEach(t => t.onclick = () => { m.remove(); questsScreen(t.dataset.t); });
  const L = m.querySelector('#qL');
  const rw = r => [r.gold ? `${ICON.gold(16)} ${fmtN(r.gold)}` : '', r.food ? `${ICON.food(16)} ${fmtN(r.food)}` : '', r.gems ? `${ICON.gem(16)} ${r.gems}` : ''].filter(Boolean).join(' ');
  const left = () => { const d = new Date(); const e = tab === 'd' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) : (() => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + (7 - ((d.getDay() + 6) % 7))); return x; })(); return fmtT((e - d) / 1000); };
  if (tab !== 'a') {
    const list = tab === 'd' ? Q.daily : Q.weekly, def = tab === 'd' ? defD : defW;
    L.innerHTML = `<p class="muted c">${ICON.clock(14)} Nouvelles quêtes dans <b>${left()}</b> · récompenses ×${(1 + S.lvl * .15).toFixed(2).replace('.', ',')} (niveau ${S.lvl})</p>` + list.map((q, i) => { const D0 = def(q); const p = Math.min(1, q.n / D0.g); const ok = p >= 1;
      return `<div class="qrow ${q.c ? 'claimed' : ok ? 'ready' : ''}"><div class="qi"><b>${D0.n.replace('{g}', fmtN(D0.g))}</b><div class="qbar"><i style="width:${p * 100}%"></i><span>${fmtN(q.n)} / ${fmtN(D0.g)}</span></div><small>${rw(rewardOf(D0.r))}</small></div>
      ${q.c ? '<span class="qok">✔</span>' : `<button class="btn ${ok ? 'orange' : 'soft'} mini" data-c="${i}" ${ok ? '' : 'disabled'}>Réclamer</button>`}</div>`; }).join('');
    L.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const r = qClaim(tab, +b.dataset.c); if (!r) return; sfx.quest(); buzz(25); fly(b, '#goldPill', ICON.gold(20), 5); if (r.gems) fly(b, '#gemPill', ICON.gem(20), 3); confetti(20); emit('quest'); m.remove(); questsScreen(tab); });
  } else {
    L.innerHTML = ACH.map(a => { const k = achTier(a); const max = k >= a.t.length; const goal = a.t[Math.min(k, a.t.length - 1)]; const v = a.v(); const ok = achClaimable(a);
      return `<div class="qrow ach ${max ? 'claimed' : ok ? 'ready' : ''}"><div class="medal t${Math.min(k, 4)}">${ICON.star(26, k > 0)}<em>${k}/${a.t.length}</em></div><div class="qi"><b>${a.n}</b><small>${a.d.replace('{g}', fmtN(goal))}</small><div class="qbar"><i style="width:${Math.min(1, v / goal) * 100}%"></i><span>${fmtN(Math.min(v, goal))} / ${fmtN(goal)}</span></div></div>
      ${max ? '<span class="qok">✔</span>' : `<button class="btn ${ok ? 'orange' : 'soft'} mini" data-a="${a.id}" ${ok ? '' : 'disabled'}>${ICON.gem(14)} ${a.gems[k]}</button>`}</div>`; }).join('');
    L.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const r = claimAch(ACH.find(a => a.id === b.dataset.a)); if (!r) return; sfx.quest(); buzz(25); fly(b, '#gemPill', ICON.gem(20), 4); confetti(30); emit('quest'); toast(`Succès ! +${r.gems} gemmes, +${fmtN(r.gold)} or`); m.remove(); questsScreen('a'); });
  }
}
export { claimableCount };

// ================= Île : décorations & extensions =================
function placeDeco(id, fromInv) {
  const n = decoSlots(); const i = S.deco.slots.slice(0, n).findIndex(x => !x);
  if (i < 0) { if (!fromInv) S.deco.inv[id] = (S.deco.inv[id] || 0) + 1; return -1; }
  S.deco.slots[i] = id; return i;
}
async function decoSheet(i) {
  const id = S.deco.slots[i]; const o = DECOS.find(x => x.id === id); if (!o) return; sfx.tap();
  const v = await modal({ title: o.n, art: `<div class="sp-art">${decoSVG(id)}</div>`, sub: `<p>+${DECO_BONUS * 100} % d'or pour tous les habitats tant qu'elle est sur l'île.</p>`, actions: [{ label: 'Ranger', cls: 'soft', value: 'store' }, { label: 'Marché · Déco', cls: 'blue', value: 'shop' }, { label: 'Fermer', cls: 'soft', value: 0 }] });
  if (v === 'store') { EL_KEYS.forEach(touchHab); S.deco.slots[i] = null; S.deco.inv[id] = (S.deco.inv[id] || 0) + 1; sfx.tap(); emit('hab'); toast('Décoration rangée (Marché › Déco pour la replacer).'); }
  if (v === 'shop') marketScreen('deco');
}
export async function isletSheet(k) {
  const E = EXPANSIONS[k]; const built = S.exp && S.exp[k];
  const other = k === 'jardins' ? 'sanctuaire' : 'jardins';
  if (built) { const v = await modal({ title: E.n, art: `<div class="mhab">${isletSVG(k, true)}</div>`, sub: `<p>${E.d}</p><p class="muted">Extension construite ✔</p>`, actions: [{ label: EXPANSIONS[other].n, cls: 'soft', value: 'o' }, { label: 'Fermer', cls: 'blue', value: 0 }] }); if (v === 'o') isletSheet(other); return; }
  const lockLvl = S.lvl < E.lvl; const can = !lockLvl && S.gold >= E.gold && (!E.gems || S.gems >= E.gems);
  const price = `${fmtN(E.gold)} ${ICON.gold(18)}${E.gems ? ` + ${E.gems} ${ICON.gem(18)}` : ''}`;
  const v = await modal({ title: E.n, art: `<div class="mhab">${isletSVG(k, true)}</div>`, sub: `<p>${E.d}</p>${lockLvl ? `<p class="muted">${ICON.lock(14)} Disponible au niveau ${E.lvl} (tu es niveau ${S.lvl}).</p>` : ''}`,
    actions: [{ label: `Construire · ${price}`, cls: 'orange', value: 1, disabled: !can }, { label: EXPANSIONS[other].n, cls: 'soft', value: 'o' }] });
  if (v === 'o') return isletSheet(other); if (v !== 1 || !can) return;
  S.gold -= E.gold; if (E.gems) S.gems -= E.gems; S.exp[k] = 1; EL_KEYS.forEach(touchHab);
  if (k === 'jardins') S.farm.push(null, null);
  addXP(80); sfx.level(); buzz([30, 40, 30]); confetti(60); emit('hab'); toast(`${E.n} construit !`);
}

// ================= v0.5 : évolution et étoiles =================
export async function evolveAnim(d) {
  const sp = DRAGON[d.sp]; const st = stageOf(d.lvl); sfx.legend(); buzz([30, 60, 90]);
  const ov = h(`<div class="evolve"><div class="ev-rays"></div><div class="ev-old">${dragonSVG(d.sp, { lvl: st === 2 ? 7 : 1, chroma: d.chroma })}</div><div class="ev-new">${drawD(d)}</div><div class="ev-t"><small>ÉVOLUTION !</small><b>${sp.n} devient ${STAGE_N[st].toLowerCase()} !</b><em>Stats +3 % · nouvelle apparence</em></div></div>`);
  document.body.append(ov); confetti(50); await sleep(2600); ov.classList.add('out'); await sleep(300); ov.remove(); toast(`${sp.n} a évolué : ${STAGE_N[st]} !`);
}
export async function ascendModal(d, done) {
  const sp = DRAGON[d.sp]; const st = d.star || 0; const v = canAscend(d); const c = STAR_COST[st + 1]; if (!c) return;
  const dups = dupsOf(d); const before = stats(d); const after = stats({ ...d, star: st + 1 });
  const why = { ess: 'Pas assez d\'essence ✦ (libère des dragons, grimpe la Tour, fais le Donjon).', gold: 'Pas assez d\'or.', dup: `Il faut un autre ${sp.n} (hors équipe) à sacrifier.`, lvl: `Monte-le d'abord au niveau ${capLvl(d)}.` }[v.why] || '';
  const ok = await modal({ title: `Élever ${sp.n} à ${st + 1}★`, cls: 'ascm', art: `<div class="asc-art">${drawD({ ...d, star: st + 1 })}</div>`,
    sub: `<div class="ascst"><div><small>PV</small><b>${before.hp} → <em>${after.hp}</em></b></div><div><small>ATQ</small><b>${before.atk} → <em>${after.atk}</em></b></div><div><small>DÉF</small><b>${before.def} → <em>${after.def}</em></b></div><div><small>VIT</small><b>${before.spd} → <em>${after.spd}</em></b></div><div><small>Niv. max</small><b>${capOf(st)} → <em>${capOf(st + 1)}</em></b></div><div><small>Aura</small><b><em>${['', 'Bronze', 'Argent', 'Or'][st + 1]}</em></b></div></div>
    <div class="asccost"><span class="${S.ess >= c.ess ? 'ok' : 'no'}">✦ ${c.ess} essence <small>(${fmtN(S.ess)})</small></span><span class="${S.gold >= c.gold ? 'ok' : 'no'}">${ICON.gold(16)} ${fmtN(c.gold)}</span>${c.dup ? `<span class="${dups.length ? 'ok' : 'no'}">1 autre ${sp.n} <small>(${dups.length} dispo)</small></span>` : ''}</div>${why ? `<p class="muted c">${why}</p>` : ''}`,
    actions: [{ label: `Élever · ${st + 1}★`, cls: 'gold', value: 1, disabled: !v.ok }, { label: 'Plus tard', cls: 'soft', value: 0 }] });
  if (!ok || !ascend(d)) return; emit('hab');
  const ov = h(`<div class="evolve asc s${d.star}"><div class="ev-rays"></div><div class="ev-new">${drawD(d)}</div><div class="ev-t"><small>ASCENSION !</small><b>${sp.n} ${'★'.repeat(d.star)}</b><em>Aura ${['', 'de bronze', 'd\'argent', 'd\'or'][d.star]} · stats en hausse · niv. max ${capLvl(d)}</em></div></div>`);
  sfx.legend(); buzz([40, 60, 120]); document.body.append(ov); confetti(70, d.star === 3 ? ['#FFD23F', '#FFF6C4', '#FFB300'] : d.star === 2 ? ['#FFFFFF', '#C8D4E8', '#9AA8C0'] : ['#E8A060', '#A0522D', '#FFD0A0']); await sleep(2600); ov.classList.add('out'); await sleep(300); ov.remove(); done && done();
}
