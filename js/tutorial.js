// DRACOLIA — tutoriel guidé (5 premières minutes) avec Lumo, petit dragon-fée guide (personnage original).
// L'anneau et le projecteur sont calés sur le getBoundingClientRect de la vraie cible,
// recalculés à chaque frame et au resize / scroll / orientation.
import { S, save, emit, now } from './state.js';
import { feedCost } from './data.js';
import { sfx, buzz, unlockAudio } from './audio.js';
import { $, h, modal, confetti, toast } from './ui.js';
const G = 'img/guide.webp';
const present = el => {
  if (!el || !el.isConnected) return false;
  const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity === 0) return false;
  if (el.classList.contains('hidden') || el.disabled) return false;
  return true;
};
const vis = el => {
  if (!present(el)) return false;
  const r = el.getBoundingClientRect();
  return r.width > 8 && r.height > 8 && r.bottom > 8 && r.top < innerHeight - 8 && r.right > 8 && r.left < innerWidth - 8;
};
function ensureInView(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const topM = 88, botM = 100;
  if (r.top >= topM && r.bottom <= innerHeight - botM && r.left >= 4 && r.right <= innerWidth - 4) return;
  if (ensureInView._t && Date.now() - ensureInView._t < 280) return;
  ensureInView._t = Date.now();
  try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); }
  catch (e) { try { el.scrollIntoView(); } catch (e2) { } }
}
// la cible est-elle recouverte par une feuille / une modale qui n'est pas son ancêtre ?
function covered(el) {
  const layers = [...document.querySelectorAll('.sheet, .modal, .reveal, #battle.on')].filter(x => !x.classList.contains('out') && x.style.display !== 'none');
  const top = layers[layers.length - 1];
  if (top && !top.contains(el) && el !== top) return top;
  return null;
}

// Si une feuille/modale recouvre la vraie cible et ne contient aucun sélecteur de l'étape, on la ferme
// (ex. la fiche dragon qui se rouvre après « Nourrir » alors que l'étape suivante est le menu Croisement).
function clearBlocking(sels) {
  const nowMs = Date.now();
  if (clearBlocking._t && nowMs - clearBlocking._t < 500) return;
  // Si la feuille du dessus contient déjà la cible (même hors écran), on la garde.
  const layers = [...document.querySelectorAll('.sheet, .modal, .reveal')].filter(x => !x.classList.contains('out') && x.style.display !== 'none');
  const top = layers[layers.length - 1];
  if (top && sels.some(ss => [...top.querySelectorAll(ss)].some(present))) return;
  for (const s of sels) {
    for (const el of document.querySelectorAll(s)) {
      if (!present(el)) continue;
      const cov = covered(el);
      if (!cov) continue;
      if (cov.id === 'battle' || cov.classList.contains('battle')) continue;
      if (sels.some(ss => [...cov.querySelectorAll(ss)].some(present))) return;
      clearBlocking._t = nowMs;
      const x = cov.querySelector('.mx');
      if (x) x.click(); else cov.remove();
      return;
    }
  }
}
const first = sels => {
  for (const s of sels) {
    const els = [...document.querySelectorAll(s)].filter(el => present(el) && !covered(el));
    if (els.length) return els[0];
  }
  return null;
};
const braisi = () => S.dragons.find(d => d.sp === 'braisillon');
const STEPS = [
  { txt: 'Salut ! Moi c\'est <b>Lumo</b>, gardien de l\'archipel de Dracolia. Je vais t\'apprendre à devenir un grand dresseur de dragons !', next: 'Allons-y !' },
  { txt: 'Ton premier œuf est prêt ! Touche la <b>couveuse</b>, puis fais-le éclore.', t: ['.rv-b:not(.hidden)', '.eslot.ready [data-h]', '.sheet.hatchery .btn.orange', '.reveal .rv-d', '.reveal .rv-egg', '#nestW', '#nestTag'],
    enter: () => { const e = S.eggs.find(x => x.id === 'starter') || S.eggs[0]; if (e) { e.start = now() - e.dur * 1000 - 1000; emit('egg'); } else if (!S.stats.hatched) S.stats.hatched = 1; },
    done: () => S.stats.hatched >= 1 && !document.querySelector('.reveal') },
  { txt: 'Gouttelin est un dragon d\'<b>Eau</b> : il lui faut un habitat. Construis le <b>Bassin de cristal</b> !', t: ['.modal .btn.orange', '.modal .mact .btn:not(.soft):not(.red)', '.habw[data-el="eau"] .buildtag', '.habw[data-el="eau"]'],
    enter: () => { if (S.gold < 400) { S.gold = 400; emit('gold'); } }, done: () => S.habs.eau.built && !document.querySelector('.modal') },
  { txt: 'Tes dragons produisent de l\'<b>or</b>. Touche la bulle dorée pour le récolter !', t: ['.bub[data-el="feu"]:not(.hidden)', '.bub:not(.hidden)'],
    enter: s => { document.querySelectorAll('.sheet').forEach(x => x.remove()); S.habs.feu.last = now() - 12 * 60000; s.g0 = S.gold; emit('hab'); }, done: s => S.gold > s.g0 },
  { txt: 'Nourris <b>Braisillon</b> pour le faire grandir. Il faut le <b>niveau 3</b> pour croiser un dragon. Touche-le, puis « Nourrir ».', t: ['#dFeed:not([disabled])', '.idrg[data-uid="{b}"]'],
    enter: () => { const f = S.dragons.find(d => d.sp === 'feuillu'); if (f && f.lvl < 3) f.lvl = 3; const b = braisi(); if (b) { const need = feedCost(b.lvl) + feedCost(b.lvl + 1); if (S.food < need) S.food = need; } emit('feed'); },
    done: () => (braisi()?.lvl || 0) >= 3 },
  { txt: 'Maintenant, le <b>croisement</b> ! Braisillon (Feu) + Feuillu (Nature) peuvent donner un hybride… Ouvre Croisement et touche « CROISER ».', t: ['#brGo:not([disabled])', '.sheet.breeding .bped.pick', '#nav [data-n="breed"]'],
    enter: () => { document.querySelectorAll('.sheet').forEach(x => x.remove()); const b = braisi(), f = S.dragons.find(d => d.sp === 'feuillu'); if (b && f && window.__setBreed) window.__setBreed(b.uid, f.uid); },
    done: () => !!S.breed || S.stats.bred > 0, leave: () => { if (S.breed) { S.breed.end = Math.min(S.breed.end, now() + 6000); emit('breed'); } } },
  { txt: 'Les deux dragons font connaissance… L\'œuf est presque prêt : récupère-le !', t: ['.rv-b:not(.hidden)', '#brGet', '.reveal .rv-egg', '#breedTag.ready', '#breedTag', '#nav [data-n="breed"]'],
    enter: () => { if (S.breed) { S.breed.end = now() - 1; emit('breed'); } const sh = document.querySelector('.sheet.breeding'); if (sh && !sh.querySelector('#brGet')) { const x = sh.querySelector('.mx'); if (x) x.click(); else sh.remove(); } },
    done: () => !S.breed && !document.querySelector('.reveal'), leave: () => { const e = S.eggs[S.eggs.length - 1]; if (e && e.dur > 20) { e.dur = 20; e.start = now(); emit('egg'); } } },
  { txt: 'Place au <b>combat</b> ! Ouvre la carte, choisis l\'étape 1, puis touche une attaque et une cible. Astuce : Feu bat Nature !', t: ['.modal.win .btn, .modal.lose .btn, .modal.vic .btn', '.bslot.e.tgt', '#battle.on .skills .sk:not(.off)', '#battle.on .acts .ac.rech:not(.off)', '.modal.prep .btn.orange', '.modal.prep .mact .btn', '.node[data-i="0"]:not(.lock)', '#nav [data-n="battle"]'],
    done: () => S.stats.battles >= 1 && !document.querySelector('#battle.on') && !document.querySelector('.modal.win, .modal.lose, .modal.vic, .modal.prep') },
  { txt: 'Bravo, dresseur ! Chaque jour, de nouvelles <b>quêtes</b> t\'attendent ici, avec des récompenses de plus en plus grosses.', t: ['#btnQuests'],
    enter: () => document.querySelectorAll('.sheet').forEach(x => x.remove()), done: () => !!document.querySelector('.sheet.quests') },
  { txt: 'Tu sais tout ! Ton œuf hybride éclora bientôt. 31 dragons, 30 étapes et 3 boss t\'attendent. Voici <b>20 gemmes</b> pour bien commencer !', next: 'Merci Lumo !', end: true, enter: () => document.querySelectorAll('.sheet, .modal').forEach(x => x.remove()) },
];
let box = null, ring = null, spot = null, target = null, cur = -1, st = {}, raf = 0, ro = null;
window.__tuClick = () => {
  const s = STEPS[cur]; if (!s || !s.t) return false;
  const sel = s.t.map(x => x.replace('{b}', braisi()?.uid || ''));
  clearBlocking(sel);
  target = first(sel); window.__tuTarget = target;
  if (target && target.isConnected) { ensureInView(target); target.click(); return true; }
  return false;
};
export const tutoActive = () => S.tu < 99 && cur >= 0;
export function startTutorial() {
  if (S.tu >= 99) return false; if (typeof S.tu !== 'number' || S.tu < 0) S.tu = 0;
  try { unlockAudio(true); } catch (e) { }
  box = h(`<div id="tuto"><div class="tu-b"><img class="tu-g" src="${G}" alt="Lumo"><div class="tu-t"><b class="tu-n">Lumo</b><p></p><div class="tu-a"><button class="tu-skip">Passer</button><button class="btn orange mini tu-next hidden"></button></div></div></div></div>`);
  ring = h('<div id="turing" class="hidden"><i></i><span class="tu-hand">👆</span></div>');
  spot = h('<div id="tuspot" class="hidden"><div class="tu-mask tu-m-t"></div><div class="tu-mask tu-m-b"></div><div class="tu-mask tu-m-l"></div><div class="tu-mask tu-m-r"></div><div class="tu-cut"></div></div>');
  document.body.append(spot, ring, box);
  box.querySelector('.tu-skip').onclick = async ev => { ev.stopPropagation(); if (await modal({ title: 'Passer le tutoriel ?', sub: 'Tu pourras relire l\'aide dans Réglages › Comment jouer.', actions: [{ label: 'Passer', cls: 'red', value: 1 }, { label: 'Continuer', cls: 'soft', value: 0 }] })) finish(false); };
  box.querySelector('.tu-next').onclick = ev => { ev.stopPropagation(); sfx.tap(); const s = STEPS[cur]; if (s.end) return finish(true); go(cur + 1); };
  const onMask = ev => { ev.preventDefault(); ev.stopPropagation(); if (ring) { ring.classList.remove('pulse'); void ring.offsetWidth; ring.classList.add('pulse'); } sfx.tick(); };
  spot.querySelectorAll('.tu-mask').forEach(m => { m.addEventListener('pointerdown', onMask, { capture: true }); m.addEventListener('click', onMask, { capture: true }); });
  go(S.tu);
  const relayout = () => layout();
  addEventListener('resize', relayout); addEventListener('orientationchange', relayout); addEventListener('scroll', relayout, true);
  if (window.visualViewport) { visualViewport.addEventListener('resize', relayout); visualViewport.addEventListener('scroll', relayout); }
  ro = new ResizeObserver(relayout); ro.observe(document.documentElement);
  const mo = new MutationObserver(() => layout()); mo.observe(document.body, { childList: true, subtree: true });
  box._mo = mo; box._relayout = relayout;
  const loop = () => { if (cur >= 0) { tick(); raf = requestAnimationFrame(loop); } }; raf = requestAnimationFrame(loop);
  return true;
}
function go(i) {
  const prev = STEPS[cur]; if (prev && prev.leave) prev.leave(st);
  cur = i; S.tu = i; save(); st = {}; target = null; const s = STEPS[i]; if (!s) return finish(true);
  if (s.enter) s.enter(st);
  const p = box.querySelector('p'); p.innerHTML = s.txt; const nb = box.querySelector('.tu-next'); nb.classList.toggle('hidden', !s.next); if (s.next) nb.textContent = s.next;
  box.classList.remove('tpop'); void box.offsetWidth; box.classList.add('tpop'); sfx.pop(); buzz(10);
  requestAnimationFrame(() => layout());
}
function tick() {
  const s = STEPS[cur]; if (!s || !box) return;
  if (s.done && s.done(st)) { sfx.quest(); return go(cur + 1); }
  const hidden = s.hideIn && document.querySelector(s.hideIn);
  box.classList.toggle('mini', !!hidden);
  if (hidden) { hideHint(); return; }
  const sel = (s.t || []).map(x => x.replace('{b}', braisi()?.uid || ''));
  if (sel.length) clearBlocking(sel);
  target = sel.length ? first(sel) : null; window.__tuTarget = target;
  if (target) ensureInView(target);
  layout();
}
function targetRect(el) {
  // Ne resserrer que les grandes cases dragon (.idrg) autour du sprite ; le nid, la bulle, les boutons restent entiers.
  if (el.classList && el.classList.contains('idrg')) {
    const inner = el.querySelector('svg.drg, image');
    if (inner) {
      const a = el.getBoundingClientRect(), b = inner.getBoundingClientRect();
      if (b.width > 24 && b.height > 24) {
        const L = Math.max(a.left, b.left - 4), T = Math.max(a.top, b.top - 4);
        const R = Math.min(a.right, b.right + 4), Btm = Math.min(a.bottom, b.bottom + 4);
        if (R - L > 28 && Btm - T > 28) return { left: L, top: T, width: R - L, height: Btm - T, right: R, bottom: Btm };
      }
    }
  }
  return el.getBoundingClientRect();
}
function hideHint() {
  target = null;
  if (ring) ring.classList.add('hidden');
  if (spot) spot.classList.add('hidden');
  box && box.classList.remove('top', 'mid');
  box && box.style.removeProperty('--tu-left');
}
function layout() {
  if (!box || cur < 0) return;
  const s = STEPS[cur]; if (!s) return;
  if (s.hideIn && document.querySelector(s.hideIn)) { hideHint(); return; }
  const el = target;
  if (!el) { hideHint(); box.classList.remove('top', 'mid'); return; }
  const r = targetRect(el);
  const toastEl = document.querySelector('#toast.on');
  if (toastEl) {
    if (document.querySelector('.reveal')) toastEl.classList.remove('on');
    else {
      const a = toastEl.getBoundingClientRect();
      if (!(a.right < r.left - 6 || a.left > r.right + 6 || a.bottom < r.top - 6 || a.top > r.bottom + 6)) toastEl.classList.remove('on');
    }
  }
  const pad = Math.max(8, Math.min(14, Math.round(Math.min(r.width, r.height) * .12)));
  const L = Math.max(4, r.left - pad), T = Math.max(4, r.top - pad);
  const W = Math.min(innerWidth - 8, r.width + pad * 2), H = Math.min(innerHeight - 8, r.height + pad * 2);
  ring.classList.remove('hidden');
  const prev = layout._r;
  const jumped = !prev || Math.abs(prev.L - L) > 36 || Math.abs(prev.T - T) > 36 || Math.abs(prev.W - W) > 36 || Math.abs(prev.H - H) > 36;
  ring.style.transition = jumped ? 'none' : '';
  const cutEl = spot.querySelector('.tu-cut');
  if (cutEl) cutEl.style.transition = jumped ? 'none' : '';
  layout._r = { L, T, W, H };
  Object.assign(ring.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px' });
  const rad = Math.max(12, Math.min(24, Math.round(Math.min(W, H) / 4)));
  ring.style.borderRadius = rad + 'px';
  // projecteur + masques (les clics hors de la cible sont bloqués)
  spot.classList.remove('hidden');
  const cut = spot.querySelector('.tu-cut');
  Object.assign(cut.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px', borderRadius: rad + 'px' });
  const [mt, mb, ml, mr] = ['.tu-m-t', '.tu-m-b', '.tu-m-l', '.tu-m-r'].map(k => spot.querySelector(k));
  Object.assign(mt.style, { left: '0', top: '0', width: '100%', height: T + 'px' });
  Object.assign(mb.style, { left: '0', top: T + H + 'px', width: '100%', height: Math.max(0, innerHeight - T - H) + 'px' });
  Object.assign(ml.style, { left: '0', top: T + 'px', width: L + 'px', height: H + 'px' });
  Object.assign(mr.style, { left: L + W + 'px', top: T + 'px', width: Math.max(0, innerWidth - L - W) + 'px', height: H + 'px' });
  // bulle : jamais par-dessus la cible (en combat : ennemis en haut → bulle en bas, compétences → bulle en haut)
  const midY = r.top + r.height / 2;
  const inBat = !!document.querySelector('#battle.on');
  let wantTop = inBat ? midY > innerHeight * .45 : midY > innerHeight * .5;
  box.classList.remove('mid');
  box.classList.toggle('top', wantTop);
  const overlaps = (a, b) => !(a.right < b.left - 8 || a.left > b.right + 8 || a.bottom < b.top - 8 || a.top > b.bottom + 8);
  let br = box.getBoundingClientRect();
  if (br.width && overlaps(r, br)) {
    wantTop = !wantTop;
    box.classList.toggle('top', wantTop);
    br = box.getBoundingClientRect();
    if (overlaps(r, br)) { box.classList.remove('top'); box.classList.add('mid'); }
  }
}
function finish(rewarded) {
  if (raf) cancelAnimationFrame(raf); raf = 0;
  try { ro && ro.disconnect(); box?._mo && box._mo.disconnect(); } catch (e) { }
  if (box && box._relayout) {
    removeEventListener('resize', box._relayout); removeEventListener('orientationchange', box._relayout); removeEventListener('scroll', box._relayout, true);
    if (window.visualViewport) { visualViewport.removeEventListener('resize', box._relayout); visualViewport.removeEventListener('scroll', box._relayout); }
  }
  const s = STEPS[cur]; if (s && s.leave) s.leave(st);
  S.tu = 99; cur = -1; if (rewarded) { S.gems += 20; confetti(60); sfx.level(); toast('+20 gemmes ! Amuse-toi bien sur Dracolia.'); }
  emit('tuto'); box?.remove(); ring?.remove(); spot?.remove(); box = ring = spot = target = null; if (window.__afterTuto) window.__afterTuto();
}
