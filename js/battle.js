// DRACOLIA — combats 3 contre 3 au tour par tour.
// Énergie + recharge, vitesse et barre d'ordre des tours, statuts, cycle des éléments,
// combos d'équipe, jauge d'ultime, météo d'arène, runes.
import { DRAGON, SKILLS, ULTS, ULT_NAMES, COMBOS, STATUS, WEATHER, STAGES, ELEMENTS, elemMult, RUNES, TALENT, TALENTS, BOSSES } from './data.js';
import { S, D, stats, addXP, addRune, emit } from './state.js';
import { dragonSVG, elIcon, arenaBG, pedestal, ICON, runeSVG, skillIcon } from './art.js';
import { sfx, elSfx, buzz } from './audio.js';
import { playMusic, jingle } from './music.js';
import { track } from './quests.js';
import { modal, toast, $, h, sleep, confetti } from './ui.js';

const EN_MAX = 10, EN_START = 3, EN_TURN = 2, EN_RECH = 3;
const rnd = Math.random;

function mkUnit(side, i, sp, lvl, d, star = 0) {
  const base = d ? stats(d) : stats({ sp, lvl, runes: [], star });
  const tal = TALENT[sp], T = TALENTS[tal] || {};
  const u = { side, i, sp, lvl, uid: d?.uid, n: DRAGON[sp].n, els: DRAGON[sp].els, max: base.hp, hp: base.hp, atk: base.atk, def: base.def, spd: base.spd,
    en: EN_START, ult: 0, ct: rnd() * 20, st: {}, procs: base.procs.slice(), regen: base.regen, ultRate: 1 + base.ult, guard: false, alive: true, skills: DRAGON[sp].sk.slice(),
    tal, crit: .08 + (base.crit || 0), turns: 0, star: d ? d.star || 0 : star, chroma: d?.chroma };
  // v0.5 : plats cuisinés et compagnon (côté joueur)
  if (side === 'p' && typeof window !== 'undefined' && window.__buffs) { const b = window.__buffs(); if (b.atk) u.atk = Math.round(u.atk * (1 + b.atk)); if (b.hp) { u.max = Math.round(u.max * (1 + b.hp)); u.hp = u.max; } if (b.def) u.def = Math.round(u.def * (1 + b.def)); if (b.spd) u.spd += b.spd; if (b.crit) u.crit += b.crit; }
  // talents passifs
  if (T.proc) u.procs.push(T.proc);
  if (tal === 'vif') u.spd = Math.round(u.spd * 1.12 * 10) / 10;
  if (tal === 'energie') u.en += 2;
  if (tal === 'etoile') u.ultRate += .3;
  if (tal === 'seve') u.regen += .04;
  if (tal === 'sang') u.crit += .1;
  if (tal === 'ecaille') u.st.bouclier = { amt: Math.round(u.max * .12), t: 99 };
  return u;
}
export function makeBattle(stageIdx, teamUids, reserveUid) {
  const st = typeof stageIdx === 'object' ? stageIdx : STAGES[stageIdx]; const W = WEATHER[st.w];
  const P = teamUids.map((u, i) => { const d = D(u); return mkUnit('p', i, d.sp, d.lvl, d); });
  const E = st.foes.map(([sp, lvl, star], i) => mkUnit('e', i, sp, lvl + (st.boss && i === 1 ? 1 : 0), null, star || 0));
  if (st.em) E.forEach(u => { u.max = Math.round(u.max * st.em); u.hp = u.max; u.atk = Math.round(u.atk * st.em); });
  const BM = (st.bm && st.bm[st.boss]) || { b1: [1.35, 1], b2: [2, 1.1], b3: [2.2, 1.2] }[st.boss];
  if (st.boss) E.forEach((u, i) => { const k = BM[i === 1 ? 0 : 1]; u.max = Math.round(u.max * k); u.hp = u.max; if (i === 1) { u.boss = st.boss; u.phase = 1; if (u.st.bouclier) u.st.bouclier.amt = Math.round(u.max * .12); } });
  const rd = reserveUid && !teamUids.includes(reserveUid) && D(reserveUid);
  const R = rd ? mkUnit('p', 3, rd.sp, rd.lvl, rd) : null;
  return { stageIdx, st, W, wk: st.w, P, E, R, all: [...P, ...E], log: [], turn: 0, over: false };
}
// Réserve : le 4e dragon remplace le premier allié K.O.
export function reserveIn(B) {
  if (!B.R || B.Rin) return null; const k = B.P.findIndex(u => !u.alive); if (k < 0 || B.E.every(u => !u.alive)) return null;
  const old = B.P[k], r = B.R; r.i = old.i; r.ct = 0; B.P[k] = r; B.all = B.all.map(u => u === old ? r : u); B.Rin = true; return { old, r };
}
const effSpd = (B, u) => u.spd * (u.st.paralysie ? .7 : 1) * (B.W.spd || 1);
function advance(B) {
  const alive = B.all.filter(u => u.alive);
  let best = null, bt = Infinity;
  for (const u of alive) { const t = (100 - u.ct) / effSpd(B, u); if (t < bt) { bt = t; best = u; } }
  for (const u of alive) u.ct += effSpd(B, u) * bt;
  best.ct = 100; return best;
}
export function predictOrder(B, n = 7) {
  const sim = B.all.filter(u => u.alive).map(u => ({ u, ct: u.ct, s: effSpd(B, u) })); const out = [];
  if (B.cur) { out.push(B.cur); const c = sim.find(x => x.u === B.cur); if (c) c.ct -= 100; }
  while (out.length < n && sim.length) { let best = null, bt = Infinity; for (const x of sim) { const t = (100 - x.ct) / x.s; if (t < bt) { bt = t; best = x; } } for (const x of sim) x.ct += x.s * bt; out.push(best.u); best.ct -= 100; }
  return out;
}
const foesOf = (B, u) => (u.side === 'p' ? B.E : B.P).filter(x => x.alive);
const alliesOf = (B, u) => (u.side === 'p' ? B.P : B.E).filter(x => x.alive);
export function comboFor(B, u) {
  const team = alliesOf(B, u);
  for (const c of COMBOS) { if (u.sp === c.a || u.sp === c.b) { const other = u.sp === c.a ? c.b : c.a; const p = team.find(x => x !== u && x.sp === other); if (p) return { ...c, partner: p, combo: true }; } }
  return null;
}

// ---------- Résolution ----------
function stChance(B, st, ch) { return Math.min(1, ch * ((B.W.st && B.W.st[st]) || 1)); }
function applyStatus(B, tgt, fx, out) {
  if (!fx || !tgt.alive) return; if (rnd() > stChance(B, fx.st, fx.ch)) return;
  if (fx.st === 'poison') { const p = tgt.st.poison; tgt.st.poison = { t: Math.max(fx.t, p ? p.t : 0), stack: p ? Math.min(4, p.stack + 1) : 1 }; }
  else tgt.st[fx.st] = { t: fx.t };
  out.push({ kind: 'status', u: tgt, status: fx.st });
}
function dmgCalc(B, a, t, sk) {
  const boost = a.st.boost ? 1.35 : 1; const m = elemMult(sk.el, t.els); const w = (B.W.mod[sk.el] || 1);
  const crit = rnd() < (a.crit || .08);
  const tm = (a.tal === 'rage' && a.hp / a.max < .4 ? 1.3 : 1) * (a.tal === 'chasseur' && t.hp / t.max < .5 ? 1.2 : 1) * (a.tal === 'elementaire' && a.els.includes(sk.el) ? 1.1 : 1) * (sk.boss ? 1 : 1);
  let d = sk.pow * (2 * a.atk * boost / (a.atk * boost + t.def)) * 1.1 * m * w * tm * (crit ? 1.5 : 1) * (.9 + rnd() * .2) * (t.guard ? .72 : 1);
  return { d: Math.max(1, Math.round(d)), m, crit };
}
function dealDamage(B, a, t, amount) {
  let d = amount; if (t.st.bouclier) { const ab = Math.min(t.st.bouclier.amt, d); t.st.bouclier.amt -= ab; d -= ab; if (t.st.bouclier.amt <= 0) delete t.st.bouclier; }
  t.hp = Math.max(0, t.hp - d);
  if (a && a !== t && t.tal === 'epines' && d > 0 && a.alive) { const r = Math.max(1, Math.round(d * .12)); a.hp = Math.max(1, a.hp - r); t._thorn = r; }
  if (a) { a.ult = Math.min(100, a.ult + amount / t.max * 55 * a.ultRate); }
  t.ult = Math.min(100, t.ult + amount / t.max * 45 * t.ultRate);
  if (t.hp <= 0) { t.alive = false; t.st = {}; }
  return d;
}
function heal(B, t, frac, src) { const v = Math.round(t.max * frac * (B.W.heal || 1) * (src && src.tal === 'soigneur' ? 1.25 : 1)); const real = Math.min(v, t.max - t.hp); t.hp += real; return real; }
// Exécute une action : renvoie la liste d'événements à animer.
export function act(B, a, action, target) {
  const ev = []; let sk;
  a.guard = false;
  if (action === 'recharge') { a.en = Math.min(EN_MAX, a.en + EN_RECH); a.guard = true; ev.push({ kind: 'recharge', a }); a.ult = Math.min(100, a.ult + 6 * a.ultRate); return { sk: { n: 'Recharge', el: a.els[0] }, ev }; }
  a.turns = (a.turns || 0) + 1;
  // actions spéciales des boss
  if (action === 'enrage') { a.enraged = true; a.st.boost = { t: 99 }; ev.push({ kind: 'phase', u: a, txt: 'ENRAGÉ !' }); return { sk: { n: 'Colère solaire', el: 'feu', pow: 0 }, ev }; }
  if (action === 'bossheal') { a.healed = true; for (const t of alliesOf(B, a)) { const v = heal(B, t, .3, a); if (v) ev.push({ kind: 'heal', u: t, v }); } ev.push({ kind: 'phase', u: a, txt: 'Sève ancestrale !' }); return { sk: { n: 'Sève ancestrale', el: 'nature', pow: 0 }, ev }; }
  if (action === 'mark') { target.st.marque = { t: 3 }; a.markT = target; ev.push({ kind: 'status', u: target, status: 'marque' }); return { sk: { n: 'Œil du prisme', el: 'feu', pow: 0 }, ev }; }
  if (action === 'ult') { const U = ULTS[a.els[0]]; sk = { ...U, n: ULT_NAMES[a.sp] || U.n, ult: true }; a.ult = 0; }
  else if (action === 'smash') { sk = { n: 'Rayon prismatique', el: 'feu', pow: 160, tgt: 'one', ult: true }; target = a.markT && a.markT.alive ? a.markT : target; if (target) delete target.st.marque; a.markT = null; }
  else if (action === 'combo') { const c = comboFor(B, a); sk = c; a.en -= c.cost; c.partner.en = Math.max(0, c.partner.en - 2); }
  else { sk = { ...SKILLS[action], id: action }; a.en -= sk.cost; a.ult = Math.min(100, a.ult + 8 * a.ultRate); }
  const foes = foesOf(B, a), allies = alliesOf(B, a);
  let targets = [];
  if (sk.tgt === 'one') targets = [target && target.alive ? target : foes[0]];
  else if (sk.tgt === 'all') targets = foes;
  else if (sk.tgt === 'self') targets = [a];
  else if (sk.tgt === 'allies') targets = allies;
  for (const t of targets) {
    if (!t) continue;
    if (sk.pow > 0 && t.side !== a.side) {
      const r = dmgCalc(B, a, t, sk); const real = dealDamage(B, a, t, r.d);
      ev.push({ kind: 'dmg', a, u: t, d: r.d, real, m: r.m, crit: r.crit, el: sk.el });
      if (t._thorn) { ev.push({ kind: 'dot', u: a, d: t._thorn, st: 'epines' }); t._thorn = 0; }
      if (t.alive) { applyStatus(B, t, sk.fx, ev); for (const p of a.procs) applyStatus(B, t, p, ev); }
      if (!t.alive) ev.push({ kind: 'ko', u: t });
    }
  }
  const supTargets = (sk.tgt === 'one' || sk.tgt === 'all') ? allies : targets;
  if (sk.heal) for (const t of supTargets) { const v = heal(B, t, sk.heal, a); if (v) ev.push({ kind: 'heal', u: t, v }); }
  if (sk.shield) for (const t of supTargets) { const amt = Math.round(t.max * sk.shield); t.st.bouclier = { amt: (t.st.bouclier?.amt || 0) + amt, t: 3 }; ev.push({ kind: 'shield', u: t, v: amt }); }
  if (sk.fx && sk.pow === 0) for (const t of targets) applyStatus(B, t, sk.fx, ev);
  return { sk, ev, targets };
}
// Début de tour : énergie, dégâts sur la durée, statuts qui font passer le tour.
export function startTurn(B, u) {
  const ev = []; u.en = Math.min(EN_MAX, u.en + EN_TURN);
  if (u.st.brulure) { const d = dealDamage(B, null, u, Math.round(u.max * .06)); ev.push({ kind: 'dot', u, d, st: 'brulure' }); }
  if (u.alive && u.st.poison) { const ps = u.st.poison; ps.stack = Math.min(4, ps.stack + 1); const d = dealDamage(B, null, u, Math.round(u.max * .035 * (ps.stack - 1))); ev.push({ kind: 'dot', u, d, st: 'poison' }); }
  if (u.alive && u.st.soin) { const v = heal(B, u, .08); if (v) ev.push({ kind: 'heal', u, v }); }
  if (u.alive && u.regen) { const v = heal(B, u, u.regen); if (v) ev.push({ kind: 'heal', u, v }); }
  if (!u.alive) { ev.push({ kind: 'ko', u }); return { ev, skip: true }; }
  if (u.boss === 'b3' && u.phase === 1 && u.hp / u.max < .5) { u.phase = 2; B.W = WEATHER.orage; B.wk = 'orage'; u.spd = Math.round(u.spd * 1.3 * 10) / 10; u.st = Object.fromEntries(Object.entries(u.st).filter(([k]) => k === 'bouclier' || k === 'boost')); ev.push({ kind: 'phase', u, txt: 'Phase 2 : l\'orage éclate !', weather: 'orage' }); }
  let skip = false;
  if (u.st.gel) { skip = 'gel'; delete u.st.gel; }
  else if (u.st.paralysie && rnd() < .35) skip = 'paralysie';
  return { ev, skip };
}
export function endTurn(B, u) {
  for (const k of Object.keys(u.st)) { if (k === 'gel') continue; u.st[k].t--; if (u.st[k].t <= 0) delete u.st[k]; }
  u.ct -= 100;
}
export function checkEnd(B) { if (!B.E.some(u => u.alive)) return 'win'; if (!B.P.some(u => u.alive)) return 'lose'; return null; }
// IA simple mais pas bête : avantage d'élément, soins quand l'équipe souffre, ultime dès que prête.
export function aiChoose(B, u) {
  const foes = foesOf(B, u), allies = alliesOf(B, u); const n = (u.turns || 0) + 1;
  if (u.boss === 'b1') { if (!u.enraged && u.hp / u.max < .5) return { action: 'enrage' }; if (n % 5 === 0) return { action: 'ult' }; }
  if (u.boss === 'b2') {
    if (!u.healed && u.hp / u.max < .5) return { action: 'bossheal' };
    u.en = EN_MAX; const id = ['racines', 'souffle', 'liane', 'ecorce'][(n - 1) % 4];
    const low = foes.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; return { action: id, target: low };
  }
  if (u.boss === 'b3') {
    if (u.markT && u.markT.alive) return { action: 'smash', target: u.markT };
    if (n % 3 === 1) { const t = foes.slice().sort((a, b) => b.atk - a.atk)[0]; if (t) return { action: 'mark', target: t }; }
  }
  if (u.ult >= 100) return { action: 'ult' };
  const bestT = el => foes.slice().sort((a, b) => (elemMult(el, b.els) - elemMult(el, a.els)) || (a.hp / a.max - b.hp / b.max))[0];
  const c = comboFor(B, u); let best = { action: 'recharge', score: u.en < 3 ? 30 : 5 };
  const consider = (action, sk) => {
    if (u.en < sk.cost) return; let sc = 0;
    if (sk.pow) { const t = sk.tgt === 'one' ? bestT(sk.el) : null; const ts = t ? [t] : foes; sc = ts.reduce((a, x) => a + sk.pow * elemMult(sk.el, x.els) * (B.W.mod[sk.el] || 1) * (x.hp / x.max < .3 ? 1.3 : 1), 0); if (sk.fx) sc += 12; best = sc > best.score ? { action, target: t, score: sc } : best; }
    else { const hurt = allies.filter(x => x.hp / x.max < .55).length; if (sk.heal) sc = hurt * 45; if (sk.shield) sc = Math.max(sc, (sk.tgt === 'self' ? (u.hp / u.max < .6 ? 50 : 10) : 25)); if (sk.fx?.st === 'boost') sc = u.st.boost ? 0 : 45; sc *= .9 + rnd() * .3; if (sc > best.score) best = { action, score: sc }; }
  };
  for (const id of u.skills) consider(id, SKILLS[id]);
  if (c && u.en >= c.cost) consider('combo', c);
  return best;
}

// ================= Interface =================
let B = null, busy = false, pick = null, onDone = null;
const unitEl = u => $(`#bt-${u.side}${u.i}`);
export function openBattle(stageIdx, teamUids, done, reserveUid) {
  B = makeBattle(stageIdx, teamUids, reserveUid); onDone = done; busy = false; pick = null; window.__B = B;
  const root = $('#battle'); root.className = 'battle on w-' + B.wk;
  root.innerHTML = `${arenaBG(B.wk)}<div class="wfx"></div>
  <div class="bt-top"><button class="b-quit" id="btQuit">✕</button><div class="b-title"><b>${B.st.n}</b><span class="wchip">${B.W.n}</span></div>${B.R ? `<div class="rsv" id="btRsv" title="Réserve">${dragonSVG(B.R.sp, { lvl: B.R.lvl, star: B.R.star, chroma: B.R.chroma })}<small>Réserve</small></div>` : ''}<button class="b-info" id="btInfo">?</button></div>
  ${B.E.some(u => u.boss) ? `<div class="bossbar" id="btBoss"><b>${(B.st.bossN || BOSSES[B.st.boss].n)}</b><div class="hp"><i></i></div></div>` : ''}
  <div class="order still" id="btOrder"></div>
  <div class="row foes ${B.st.boss ? 'hasboss' : ''}">${B.E.map(u => slot(u)).join('')}</div>
  <div class="b-log" id="btLog"></div>
  <div class="row mine">${B.P.map(u => slot(u)).join('')}</div>
  <div class="panel" id="btPanel"></div><div class="ultfx" id="ultfx"></div>`;
  $('#btQuit').onclick = async () => { if (await modal({ title: 'Abandonner ?', sub: 'Tu perdras ce combat.', actions: [{ label: 'Abandonner', cls: 'red', value: 1 }, { label: 'Continuer', cls: 'soft', value: 0 }] })) finish('lose'); };
  $('#btInfo').onclick = helpModal;
  for (const u of B.all) unitEl(u).onclick = () => tapUnit(u);
  refresh(); window.__inBattle = 1; playMusic(B.st.boss ? 'boss' : 'battle');
  if (B.st.boss) { bossIntro().then(() => setTimeout(loop, 300)); } else setTimeout(loop, 600);
  log(`Météo : ${B.W.n}. ${B.W.d}`);
}
async function bossIntro() {
  const bo = B.E.find(u => u.boss); const f = h(`<div class="bossintro"><div class="bi-band"><small>BOSS</small><b>${(B.st.bossN || BOSSES[B.st.boss].n)}</b><em>${(B.st.bossD || BOSSES[B.st.boss].d)}</em></div></div>`);
  $('#battle').append(f); sfx.boss(); buzz([30, 60, 30]); unitEl(bo).classList.add('roar'); await sleep(2100); f.classList.add('out'); unitEl(bo).classList.remove('roar'); await sleep(300); f.remove();
}
function slot(u) {
  return `<div class="bslot ${u.side} ${u.boss ? 'boss' : ''}" id="bt-${u.side}${u.i}"><div class="bbar"><span class="bel">${u.els.map(e => elIcon(e, 18)).join('')}</span><div class="hp"><i></i><em></em></div><span class="blv">${u.lvl}</span>${u.star ? `<span class="bst s${u.star}">${'★'.repeat(u.star)}</span>` : ''}</div>
  ${u.side === 'p' ? '<div class="en"><i></i></div><div class="ug"><i></i></div>' : ''}<div class="sts"></div>
  <div class="bdr">${pedestal(u.els[0])}<div class="bart">${dragonSVG(u.sp, { flip: u.side === 'e', lvl: u.lvl, star: u.star, chroma: u.chroma })}</div></div><div class="bnm">${u.n}</div></div>`;
}
function refresh() {
  for (const u of B.all) {
    const el = unitEl(u); el.classList.toggle('ko', !u.alive); el.classList.toggle('cur', B.cur === u);
    el.querySelector('.hp i').style.width = (u.hp / u.max * 100) + '%'; el.querySelector('.hp em').textContent = `${Math.ceil(u.hp)}/${u.max}`;
    el.querySelector('.hp').classList.toggle('low', u.hp / u.max < .3);
    if (u.side === 'p') { el.querySelector('.en i').style.width = (u.en / EN_MAX * 100) + '%'; el.querySelector('.en').dataset.v = u.en; el.querySelector('.ug i').style.width = u.ult + '%'; el.querySelector('.ug').classList.toggle('full', u.ult >= 100); }
    el.querySelector('.sts').innerHTML = Object.keys(u.st).map(k => `<span class="st st-${k}" title="${STATUS[k].n}">${stGlyph(k)}<b>${k === 'poison' ? 'x' + u.st[k].stack : k === 'bouclier' ? '' : u.st[k].t}</b></span>`).join('');
  }
  const bb = $('#btBoss'); if (bb) { const bo = B.E.find(u => u.boss); bb.querySelector('i').style.width = (bo.hp / bo.max * 100) + '%'; bb.classList.toggle('p2', bo.phase === 2 || !!bo.enraged); }
  const ord = predictOrder(B, 7);
  $('#btOrder').innerHTML = `<span class="olab">Ordre</span>` + ord.map((u, i) => `<span class="ob ${u.side} ${i === 0 ? 'now' : ''}">${dragonSVG(u.sp, { flip: u.side === 'e', lvl: u.lvl, star: u.star, chroma: u.chroma })}</span>`).join('');
}
const stGlyph = k => ({ brulure: '🔥', gel: '❄', paralysie: '⚡', poison: '☠', bouclier: '🛡', soin: '✚', boost: '▲', marque: '◎' }[k]);
function log(t) { const l = $('#btLog'); if (!l) return; l.innerHTML = `<span>${t}</span>`; }
function panel() {
  const u = B.cur, p = $('#btPanel');
  if (!u || u.side !== 'p' || busy) { p.innerHTML = `<div class="wait">${u && u.side === 'e' ? 'Tour de l\'adversaire…' : ''}</div>`; return; }
  const c = comboFor(B, u);
  p.innerHTML = `<div class="pnm"><b>${u.n}</b><span class="enlab">${ICON.bolt(16)} ${u.en}/${EN_MAX}</span><span class="hint" id="btHint">${pick ? 'Choisis une cible ↑' : 'Choisis une attaque'}</span></div>
  <div class="skills">${u.skills.map(id => { const s = SKILLS[id]; const E = ELEMENTS[s.el]; return `<button class="sk ${u.en < s.cost ? 'off' : ''} ${pick === id ? 'sel' : ''}" data-a="${id}" style="--c:${E.c};--d:${E.d}"><span class="ski">${skillIcon(id, s.el, 44)}</span><span class="skn">${s.n}</span><span class="skc">${s.cost ? s.cost + '⚡' : 'gratuit'}</span></button>`; }).join('')}</div>
  <div class="acts"><button class="ac rech" data-a="recharge"><i class="ski">${skillIcon('rest', 'foudre', 28)}</i><span>Recharger<small>+${EN_RECH}⚡ et garde</small></span></button>
  ${c ? `<button class="ac duo ${u.en < c.cost ? 'off' : ''}" data-a="combo"><i class="ski">${skillIcon('duo', c.el || u.els[0], 28)}</i><span>Duo : ${c.n}<small>avec ${c.partner.n} · ${c.cost}⚡</small></span></button>` : `<button class="ac duo off" data-a="none"><i class="ski">${skillIcon('duo', u.els[0], 28)}</i><span>Duo<small>aucun partenaire</small></span></button>`}
  <button class="ac ult ${u.ult >= 100 ? 'ready' : 'off'}" data-a="ult"><i class="ski">${skillIcon('ult', u.els[0], 28)}</i><span>ULTIME<small>${u.ult >= 100 ? ULT_NAMES[u.sp] : Math.floor(u.ult) + ' %'}</small></span></button></div>`;
  p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => choose(b.dataset.a, b));
  // appui long = description
  p.querySelectorAll('.sk').forEach(b => { let t; b.onpointerdown = () => { t = setTimeout(() => { const s = SKILLS[b.dataset.a]; toast(`${s.n} : ${s.d}`); }, 450); }; b.onpointerup = b.onpointerleave = () => clearTimeout(t); });
}
function choose(a, btn) {
  const u = B.cur; if (busy || !u || u.side !== 'p') return; sfx.tap();
  if (a === 'none') return toast('Mets les bons duos dans ton équipe pour débloquer une attaque commune (voir l\'Album).');
  if (a === 'ult') { if (u.ult < 100) return toast('La jauge d\'ultime se remplit en attaquant et en encaissant.'); return doAct(u, 'ult'); }
  if (a === 'recharge') return doAct(u, 'recharge');
  if (a === 'combo') { const c = comboFor(B, u); if (u.en < c.cost) return toast('Pas assez d\'énergie.'); return doAct(u, 'combo'); }
  const s = SKILLS[a]; if (u.en < s.cost) { sfx.error(); return toast(`Il faut ${s.cost} ⚡. Recharge ou attends le prochain tour.`); }
  $('#btHint') && ($('#btHint').textContent = s.d);
  if (s.tgt === 'one') { const foes = foesOf(B, u); if (foes.length === 1) return doAct(u, a, foes[0]); pick = a; panel(); $('#btHint').textContent = `${s.d} · Touche une cible ↑`; document.querySelectorAll('.bslot.e:not(.ko)').forEach(e => e.classList.add('tgt')); return; }
  doAct(u, a);
}
function tapUnit(u) {
  if (pick && u.side === 'e' && u.alive) { const a = pick; pick = null; document.querySelectorAll('.tgt').forEach(e => e.classList.remove('tgt')); return doAct(B.cur, a, u); }
  // fiche rapide
  const s = Object.keys(u.st).map(k => `<b>${STATUS[k].n}</b> : ${STATUS[k].d}`).join('<br>') || 'Aucun statut';
  toast(`${u.n} niv. ${u.lvl} · ${u.els.map(e => ELEMENTS[e].n).join('/')} · VIT ${effSpd(B, u).toFixed(1)}<br>${s}`);
}
async function loop() {
  if (!B || B.over) return;
  const r = checkEnd(B); if (r) return finish(r);
  if (B.st.turnLimit && B.turn >= B.st.turnLimit) return finish('time');
  const sw = reserveIn(B); if (sw) await reserveAnim(sw);
  const u = advance(B); B.cur = u; B.turn++; refresh();
  const t = startTurn(B, u); await animate(t.ev); refresh();
  let r2 = checkEnd(B); if (r2) return finish(r2);
  if (t.skip) { log(`${u.n} ${t.skip === 'gel' ? 'est gelé et passe son tour !' : t.skip === 'paralysie' ? 'est paralysé !' : 'est K.O.'}`); if (t.skip !== true) { pop(u, t.skip === 'gel' ? 'Gelé !' : 'Paralysé !', 'stx'); } await sleep(800); if (u.alive) endTurn(B, u); return loop(); }
  if (u.side === 'p') { busy = false; panel(); return; }
  busy = true; panel(); await sleep(650);
  const c = aiChoose(B, u); await run(u, c.action, c.target);
}
async function reserveAnim({ old, r }) {
  const el = unitEl(old); const n = h(slot(r)); el.replaceWith(n); n.onclick = () => tapUnit(r); n.classList.add('enter');
  const rv = $('#btRsv'); if (rv) rv.classList.add('gone'); sfx.whoosh(); log(`<b>${r.n}</b> sort de la réserve !`); pop(r, 'Renfort !', 'lbl'); refresh(); await sleep(800);
}
async function doAct(u, a, target) { busy = true; pick = null; document.querySelectorAll('.tgt').forEach(e => e.classList.remove('tgt')); panel(); await run(u, a, target); }
async function run(u, a, target) {
  const res = act(B, u, a, target); if (u.side === 'p' && a === 'ult') track('ult');
  log(`<b>${u.n}</b> ${a === 'recharge' ? 'se recharge et se met en garde.' : `utilise <b>${res.sk.n}</b> !`}`);
  if (a === 'ult' || a === 'combo') await ultShow(u, res.sk, a === 'combo' ? comboFor(B, u)?.partner || null : null);
  const ue = unitEl(u); ue.classList.add('lunge-' + u.side); setTimeout(() => ue.classList.remove('lunge-' + u.side), 450);
  if (a !== 'recharge') elSfx(res.sk.el); else sfx.shield();
  await sleep(220);
  if (res.targets && res.sk.pow > 0) for (const t of res.targets) if (t && t.side !== u.side) shot(u, t, res.sk.el, res.sk.tgt === 'all' || res.sk.ult);
  if (res.sk.ult && res.targets && res.targets[0] && res.targets[0].side !== u.side) setTimeout(() => punch(res.targets[Math.floor(res.targets.length / 2)] || res.targets[0], 1.07), 330);
  await sleep(res.sk.pow > 0 ? 330 : 100);
  await animate(res.ev); refresh(); await sleep(450);
  endTurn(B, u); B.cur = null; loop();
}
async function animate(ev) {
  for (const e of ev) {
    if (e.kind === 'dmg') { const el = unitEl(e.u); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); (e.crit || e.m > 1.2 ? sfx.crit : sfx.hit)();
      pop(e.u, '-' + e.d, e.crit ? 'crit' : e.m > 1.2 ? 'sup' : e.m < .9 ? 'weak' : ''); if (e.m > 1.2) pop(e.u, 'Super efficace !', 'lbl'); else if (e.m < .9) pop(e.u, 'Peu efficace…', 'lbl');
      if (e.crit) await critFx(e.u); else if (e.m > 1.2) { shake(); punch(e.u, 1.035); }
      if (e.u.side === 'p') buzz(e.crit ? 45 : 18); }
    else if (e.kind === 'dot') { pop(e.u, '-' + e.d, 'dot-' + e.st); }
    else if (e.kind === 'heal') { pop(e.u, '+' + e.v, 'heal'); sfx.heal(); }
    else if (e.kind === 'shield') pop(e.u, '🛡 ' + e.v, 'shield');
    else if (e.kind === 'status') pop(e.u, STATUS[e.status].n + ' !', 'stx st-' + e.status);
    else if (e.kind === 'recharge') pop(e.a, '+' + EN_RECH + ' ⚡', 'en');
    else if (e.kind === 'phase') { pop(e.u, e.txt, 'crit'); log(`<b>${e.u.n}</b> : ${e.txt}`); shake(); if (e.weather) { const root = $('#battle'); root.className = root.className.replace(/w-\w+/, 'w-' + e.weather); root.querySelector('.arena-bg')?.remove(); root.insertAdjacentHTML('afterbegin', arenaBG(e.weather)); const wc = root.querySelector('.wchip'); if (wc) wc.textContent = B.W.n; } await sleep(500); }
    else if (e.kind === 'ko') { const el = unitEl(e.u); el.classList.add('ko'); pop(e.u, 'K.O.', 'crit'); buzz(60); }
    await sleep(e.kind === 'dmg' ? 160 : 90);
  }
  refresh();
}
function pop(u, txt, cls) {
  const el = unitEl(u); if (!el) return; const p = h(`<div class="pop ${cls}">${txt}</div>`); p.style.left = (35 + rnd() * 30) + '%'; p.style.top = (cls === 'lbl' ? 4 : 20 + rnd() * 20) + '%'; el.append(p); setTimeout(() => p.remove(), 1300);
}
function shot(a, t, el, big) {
  const A = unitEl(a).querySelector('.bart').getBoundingClientRect(), T = unitEl(t).querySelector('.bart').getBoundingClientRect();
  const s = h(`<div class="shot el-${el} ${big ? 'big' : ''}"></div>`); document.body.append(s);
  const x0 = A.left + A.width / 2, y0 = A.top + A.height / 2, x1 = T.left + T.width / 2, y1 = T.top + T.height / 2;
  s.animate([{ transform: `translate(${x0}px,${y0}px) scale(.5)` }, { transform: `translate(${x1}px,${y1}px) scale(1.3)` }], { duration: 320, easing: 'ease-in' }).onfinish = () => { s.classList.add('boom'); s.style.transform = `translate(${x1}px,${y1}px)`; setTimeout(() => s.remove(), 380); vfx(x1, y1, el, big); };
}
// effets élémentaires à l'impact (particules légères, nettoyées automatiquement)
function vfx(x, y, el, big) {
  const root = h('<div class="vfx"></div>'); document.body.append(root);
  const ring = h('<div class="vring"></div>'); ring.style.borderColor = ELEMENTS[el].l || '#fff'; root.append(ring);
  ring.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${big ? 6 : 4})`, opacity: 0 }], { duration: 420, easing: 'ease-out' });
  const n = big ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const p = h(`<i class="vp ${el}"></i>`); root.append(p);
    const a = rnd() * Math.PI * 2, d = 30 + rnd() * (big ? 70 : 45);
    let dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    if (el === 'feu') dy -= 30; if (el === 'eau') dy = Math.abs(dy) * .6 - 10; if (el === 'nature') { dx *= 1.3; dy -= 20; }
    const rot = el === 'foudre' ? a * 57 + 90 : rnd() * 360;
    p.animate([{ transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(1.3)`, opacity: 1 }, { transform: `translate(${x + dx * .7}px,${y + dy * .7}px) rotate(${rot + (el === 'nature' ? 160 : 0)}deg) scale(1.1)`, opacity: 1, offset: .55 }, { transform: `translate(${x + dx}px,${y + dy + (el === 'eau' ? 30 : 0)}px) rotate(${rot + (el === 'nature' ? 260 : 0)}deg) scale(.3)`, opacity: 0 }], { duration: 520 + rnd() * 260, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }
  if (el === 'foudre') { // éclair qui tombe sur la cible
    const W = innerWidth; let d = `M${x + 10} 0`, cy = 0; while (cy < y) { cy += 26 + rnd() * 20; d += ` L${x - 14 + rnd() * 28} ${Math.min(cy, y)}`; }
    const b = h(`<svg class="vbolt" viewBox="0 0 ${W} ${innerHeight}" width="${W}" height="${innerHeight}"><path d="${d}" fill="none" stroke="#FFF36A" stroke-width="7" opacity=".5"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`);
    root.append(b); b.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], { duration: 300 });
  }
  setTimeout(() => root.remove(), 900);
}
window.__vfx = vfx;
// caméra : petit zoom vers la cible (désactivé en animations réduites)
function punch(u, k = 1.06) {
  if (document.body.classList.contains('calm')) return; const r = $('#battle'), el = unitEl(u); if (!el) return; const b = el.querySelector('.bart').getBoundingClientRect();
  r.style.transformOrigin = `${b.left + b.width / 2}px ${b.top + b.height / 2}px`;
  r.animate([{ transform: 'scale(1)' }, { transform: `scale(${k})`, offset: .35 }, { transform: 'scale(1)' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
// coup critique : texte géant, éclair blanc, mini ralenti
async function critFx(u) {
  const el = unitEl(u); const fx = h('<div class="critfx"><b>CRITIQUE !</b></div>'); const b = el.querySelector('.bart').getBoundingClientRect();
  fx.style.left = Math.max(95, Math.min(innerWidth - 95, b.left + b.width / 2)) + 'px'; fx.style.top = (b.top + b.height * .35) + 'px'; $('#battle').append(fx);
  const fl = h('<div class="flash soft"></div>'); $('#battle').append(fl); setTimeout(() => fl.remove(), 300); setTimeout(() => fx.remove(), 1100);
  el.classList.add('hitstop'); shake(); punch(u, 1.08); await sleep(180); el.classList.remove('hitstop');
}
function shake() { const r = $('#battle'); r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); }
async function ultShow(u, sk, partner) {
  const E = ELEMENTS[sk.el]; const f = $('#ultfx'); sfx.ult();
  f.innerHTML = `<div class="lb t"></div><div class="lb b"></div><div class="rays" style="--c:${E.c};--l:${E.l}"></div><div class="ultglow" style="--c:${E.c}"></div><div class="ultpts">${Array.from({ length: 26 }, (_, i) => `<i class="up up-${sk.el}" style="--a:${i * 13.8}deg;--d:${(i % 5) * .08}s;--r:${120 + (i * 37) % 90}px"></i>`).join('')}</div><div class="ultart">${dragonSVG(u.sp, { lvl: u.lvl, star: u.star, chroma: u.chroma })}</div>${partner ? `<div class="ultart p2">${dragonSVG(partner.sp)}</div>` : ''}<div class="ultname"><small>${partner ? 'ATTAQUE DUO' : 'ULTIME'}</small>${sk.n}</div>`;
  f.className = 'ultfx on el-' + sk.el; buzz([20, 40, 60]); await sleep(1500); f.classList.add('out'); const fl = h('<div class="flash"></div>'); $('#battle').append(fl); setTimeout(() => fl.remove(), 500); shake();
  const sw = h(`<div class="shockw" style="--c:${E.l}"></div>`); $('#battle').append(sw); setTimeout(() => sw.remove(), 800); sfx.boom(); await sleep(250); f.className = 'ultfx';
}
// v0.5 : fin de combat pour les modes (tour, arène, donjon, événements, boss mondial…) : st.onEnd(r, info) donne les récompenses
async function finishCustom(r) {
  const st = B.st; S.stats.battles++; playMusic(null);
  const lost = B.P.filter(u => !u.alive).length; const stars = r === 'win' ? (lost === 0 ? 3 : lost === 1 ? 2 : 1) : 0;
  const dmg = B.E.reduce((a, u) => a + (u.max - Math.max(0, u.hp)), 0);
  if (r === 'win') { S.stats.wins++; track('win'); if (stars === 3) track('stars3'); }
  const R = st.onEnd(r, { stars, dmg, B }) || {}; const ok = r === 'win' || R.ok;
  S.gold += R.gold || 0; S.food += R.food || 0; S.gems += R.gems || 0; S.ess = (S.ess || 0) + (R.ess || 0); if (R.xp) addXP(Math.round(R.xp * (S.pet === 'plume' ? 1.15 : 1)));
  emit('battle'); if (ok) { jingle('win'); buzz([30, 50, 30]); } else { jingle('lose'); buzz(120); }
  const cnt = (ic, v, k) => v ? `<span class="vr" style="--d:${k * .25}s">${ic}<b data-to="${v}">0</b></span>` : '';
  await modal({ title: R.title || (ok ? 'Victoire !' : 'Défaite…'), cls: ok ? 'win vic' : 'lose', art: ok && r === 'win' ? `<div class="vrays"></div><div class="stars seq">${[1, 2, 3].map(i => `<span class="vst ${i <= stars ? 'got' : ''}" data-i="${i}">${ICON.star(52, i <= stars)}</span>`).join('')}</div>` : (ok ? '<div class="vrays"></div>' : ''),
    sub: `${R.html || ''}<div class="rew vrew">${cnt(ICON.gold(26), R.gold, 0)}${cnt(ICON.food(26), R.food, 1)}${cnt(ICON.gem(26), R.gems, 2)}${R.ess ? `<span class="vr" style="--d:.6s"><em class="xpb ess">✦</em><b data-to="${R.ess}">0</b></span>` : ''}${R.xp ? `<span class="vr" style="--d:.75s"><em class="xpb">XP</em><b data-to="${R.xp}">0</b></span>` : ''}</div>`,
    actions: [{ label: 'Continuer', cls: ok ? 'orange' : 'soft', value: 1 }], closable: false, onOpen: m => ok && winAnim(m) });
  $('#battle').className = 'battle'; $('#battle').innerHTML = ''; $('#battle').style.transformOrigin = ''; window.__inBattle = 0; playMusic('island'); const d = onDone; B = null; d && d(r, R);
}
async function finish(r) {
  if (B.over) return; B.over = true; if (B.st.onEnd) return finishCustom(r); if (r === 'time') r = 'lose'; const st = B.st, idx = B.stageIdx;
  S.stats.battles++; playMusic(null);
  if (r === 'win') {
    S.stats.wins++; jingle('win'); buzz([30, 50, 30]);
    const lost = B.P.filter(u => !u.alive).length; const stars = lost === 0 ? 3 : lost === 1 ? 2 : 1;
    const first = !S.stages[idx]; const prevStars = S.stages[idx] || 0; S.stages[idx] = Math.max(prevStars, stars);
    const gold = first ? st.gold : Math.round(st.gold * .4), food = first ? st.food : Math.round(st.food * .4), gems = first ? st.gems : (stars === 3 && prevStars < 3 ? Math.max(3, Math.round(st.gems / 3)) : stars === 3 ? 1 : 0);
    const xp = first ? 60 + idx * 15 : 20;
    S.gold += gold; S.food += food; S.gems += gems; addXP(Math.round(xp * (S.pet === 'plume' ? 1.15 : 1)));
    let rune = null; if (first && st.rune) { rune = addRune(st.rune); }
    for (const u of B.E) S.seen[u.sp] = 1;
    if (st.boss) S.stats.bosses = (S.stats.bosses || 0) + (first ? 1 : 0);
    track('win'); if (stars === 3) track('stars3'); emit('battle');
    const cnt = (ic, v, k) => v ? `<span class="vr" style="--d:${k * .25}s">${ic}<b data-to="${v}">0</b></span>` : '';
    await modal({ title: st.boss && first ? 'Boss vaincu !' : 'Victoire !', cls: 'win vic', art: `<div class="vrays"></div><div class="stars seq">${[1, 2, 3].map(i => `<span class="vst ${i <= stars ? 'got' : ''}" data-i="${i}">${ICON.star(52, i <= stars)}</span>`).join('')}</div>`,
      sub: `<div class="srules"><span class="${stars >= 1 ? 'ok' : ''}">★ Victoire</span><span class="${stars >= 2 ? 'ok' : ''}">★★ 1 K.O. max</span><span class="${stars >= 3 ? 'ok' : ''}">★★★ aucun K.O.</span></div>
      <div class="rew vrew">${cnt(ICON.gold(26), gold, 0)}${cnt(ICON.food(26), food, 1)}${cnt(ICON.gem(26), gems, 2)}<span class="vr" style="--d:.75s"><em class="xpb">XP</em><b data-to="${xp}">0</b></span></div>${rune ? `<div class="rew rrune">${runeSVG(RUNES[rune.k], 30)} ${RUNES[rune.k].n} obtenue !</div>` : ''}${first ? '' : '<small>Récompenses réduites (étape déjà gagnée)</small>'}`,
      actions: [{ label: 'Continuer', cls: 'orange', value: 1 }], closable: false, onOpen: m => winAnim(m) });
  } else { jingle('lose'); buzz(120); emit('battle'); await modal({ title: 'Défaite…', cls: 'lose', sub: `<p>${['Nourris tes dragons pour les faire monter de niveau.', 'Équipe des runes depuis la fiche d\'un dragon.', 'Profite des avantages d\'élément : Feu > Nature > Eau > Feu, Foudre > Eau.', 'Place un 4e dragon en réserve : il remplace le premier K.O.', 'Les talents passifs changent tout : lis-les dans la fiche de chaque dragon.'][Math.floor(Math.random() * 5)]}</p>`, actions: [{ label: 'Retour', cls: 'soft', value: 1 }], closable: false }); }
  $('#battle').className = 'battle'; $('#battle').innerHTML = ''; $('#battle').style.transformOrigin = ''; window.__inBattle = 0; playMusic('island'); const d = onDone; B = null; d && d(r);
}
async function winAnim(m) {
  const calm = document.body.classList.contains('calm');
  const st = [...m.querySelectorAll(".vst")];
  for (const s of st) { await sleep(calm ? 60 : 320); s.classList.add('vin'); if (s.classList.contains('got')) { sfx.star(+s.dataset.i - 1); if (!calm) confetti(12); } }
  for (const b of m.querySelectorAll('[data-to]')) {
    const to = +b.dataset.to; const t0 = performance.now(), dur = calm ? 1 : 700;
    await new Promise(res => { const f = () => { const k = Math.min(1, (performance.now() - t0) / dur); b.textContent = '+' + Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('fr-FR'); if (k < 1) { sfx.tick(); requestAnimationFrame(f); } else res(); }; f(); });
    b.parentElement.classList.add('done');
  }
}
function helpModal() {
  modal({ title: 'Comment combattre', sub: `<div class="help">
  <p><b>Ordre des tours</b> : la barre du haut montre qui joue ensuite. La <b>vitesse</b> décide.</p>
  <p><b>Énergie ⚡</b> : +${EN_TURN} par tour (max ${EN_MAX}). Les grosses attaques coûtent cher. <b>Recharger</b> donne +${EN_RECH} et réduit les dégâts reçus.</p>
  <p><b>Éléments</b> : ${elIcon('feu', 16)} &gt; ${elIcon('nature', 16)} &gt; ${elIcon('eau', 16)} &gt; ${elIcon('feu', 16)}, et ${elIcon('foudre', 16)} &gt; ${elIcon('eau', 16)}. Les hybrides cumulent forces et faiblesses.</p>
  <p><b>Statuts</b> : 🔥 brûlure, ❄ gel (passe un tour), ⚡ paralysie, ☠ poison, 🛡 bouclier, ✚ régénération, ▲ boost.</p>
  <p><b>Ultime</b> : la jauge dorée se remplit en frappant et en encaissant.</p>
  <p><b>Duo</b> : certaines paires de dragons ont une attaque commune.</p>
  <p><b>Météo</b> : ${B ? B.W.n + ' — ' + B.W.d : ''}</p>
  <p>Appui long sur une attaque pour lire sa description.</p></div>`, actions: [{ label: 'Compris', cls: 'orange', value: 1 }] });
}
