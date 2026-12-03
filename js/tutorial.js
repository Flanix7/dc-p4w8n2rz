// DRACOLIA — tutoriel guidé (5 premières minutes) avec Lumo, petit dragon-fée guide (personnage original).
// Non bloquant : bulle + anneau qui pointe l'élément à toucher ; la progression suit l'état du jeu.
import { S, save, emit, now } from './state.js';
import { feedCost } from './data.js';
import { sfx, buzz } from './audio.js';
import { $, h, modal, confetti, toast } from './ui.js';
const G = 'img/guide.webp';
const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
const first = sels => { for (const s of sels) { const els = [...document.querySelectorAll(s)].filter(vis); if (els.length) return els[els.length - 1]; } return null; };
const braisi = () => S.dragons.find(d => d.sp === 'braisillon');
const STEPS = [
  { txt: 'Salut ! Moi c\'est <b>Lumo</b>, gardien de l\'archipel de Dracolia. Je vais t\'apprendre à devenir un grand dresseur de dragons !', next: 'Allons-y !' },
  { txt: 'Ton premier œuf est prêt ! Touche la <b>couveuse</b>, puis fais-le éclore.', t: ['.rv-b', '.eslot.ready [data-h]', '#nestW'],
    enter: () => { const e = S.eggs.find(x => x.id === 'starter') || S.eggs[0]; if (e) { e.start = now() - e.dur * 1000 - 1000; emit('egg'); } else if (!S.stats.hatched) S.stats.hatched = 1; },
    done: () => S.stats.hatched >= 1 && !document.querySelector('.reveal') },
  { txt: 'Gouttelin est un dragon d\'<b>Eau</b> : il lui faut un habitat. Construis le <b>Bassin de cristal</b> !', t: ['.modal .btn.orange', '.habw[data-el="eau"] .buildtag', '.habw[data-el="eau"]'],
    enter: () => { if (S.gold < 400) { S.gold = 400; emit('gold'); } }, done: () => S.habs.eau.built && !document.querySelector('.modal') },
  { txt: 'Tes dragons produisent de l\'<b>or</b>. Touche la bulle dorée pour le récolter !', t: ['.bub[data-el="feu"]:not(.hidden)'],
    enter: s => { document.querySelectorAll('.sheet').forEach(x => x.remove()); S.habs.feu.last = now() - 12 * 60000; s.g0 = S.gold; emit('hab'); }, done: s => S.gold > s.g0 },
  { txt: 'Nourris <b>Braisillon</b> pour le faire grandir. Il faut le <b>niveau 3</b> pour croiser un dragon. Touche-le, puis « Nourrir ».', t: ['#dFeed:not([disabled])', '.idrg[data-uid="{b}"]'],
    enter: () => { const f = S.dragons.find(d => d.sp === 'feuillu'); if (f && f.lvl < 3) f.lvl = 3; const b = braisi(); if (b) { const need = feedCost(b.lvl) + feedCost(b.lvl + 1); if (S.food < need) S.food = need; } emit('feed'); },
    done: () => (braisi()?.lvl || 3) >= 3 },
  { txt: 'Maintenant, le <b>croisement</b> ! Braisillon (Feu) + Feuillu (Nature) peuvent donner un hybride… Ouvre Croisement et touche « CROISER ».', t: ['#brGo:not([disabled])', '#nav [data-n="breed"]'],
    enter: () => { document.querySelectorAll('.sheet').forEach(x => x.remove()); const b = braisi(), f = S.dragons.find(d => d.sp === 'feuillu'); if (b && f && window.__setBreed) window.__setBreed(b.uid, f.uid); },
    done: () => !!S.breed || S.stats.bred > 0, leave: () => { if (S.breed) { S.breed.end = Math.min(S.breed.end, now() + 6000); emit('breed'); } } },
  { txt: 'Les deux dragons font connaissance… L\'œuf est presque prêt : récupère-le !', t: ['.rv-b', '#brGet', '#breedTag', '#nav [data-n="breed"]'],
    done: () => !S.breed && !document.querySelector('.reveal'), leave: () => { const e = S.eggs[S.eggs.length - 1]; if (e && e.dur > 20) { e.dur = 20; e.start = now(); emit('egg'); } } },
  { txt: 'Place au <b>combat</b> ! Ouvre la carte, choisis l\'étape 1, puis touche une attaque et une cible. Astuce : Feu bat Nature !', t: ['.modal.prep .btn.orange', '.node[data-i="0"]', '#nav [data-n="battle"]'],
    hideIn: '#battle.on', done: () => S.stats.battles >= 1 && !document.querySelector('#battle.on') && !document.querySelector('.modal') },
  { txt: 'Bravo, dresseur ! Chaque jour, de nouvelles <b>quêtes</b> t\'attendent ici, avec des récompenses de plus en plus grosses.', t: ['#btnQuests'],
    enter: () => document.querySelectorAll('.sheet').forEach(x => x.remove()), done: () => !!document.querySelector('.sheet.quests') },
  { txt: 'Tu sais tout ! Ton œuf hybride éclora bientôt. 31 dragons, 30 étapes et 3 boss t\'attendent. Voici <b>20 gemmes</b> pour bien commencer !', next: 'Merci Lumo !', end: true },
];
let box = null, ring = null, timer = null, cur = -1, st = {};
export const tutoActive = () => S.tu < 99 && cur >= 0;
export function startTutorial() {
  if (S.tu >= 99) return false; if (typeof S.tu !== 'number' || S.tu < 0) S.tu = 0;
  box = h(`<div id="tuto"><div class="tu-b"><img class="tu-g" src="${G}" alt="Lumo"><div class="tu-t"><b class="tu-n">Lumo</b><p></p><div class="tu-a"><button class="tu-skip">Passer</button><button class="btn orange mini tu-next hidden"></button></div></div></div></div>`);
  ring = h('<div id="turing" class="hidden"><i></i><span class="tu-hand">👆</span></div>');
  document.body.append(box, ring);
  box.querySelector('.tu-skip').onclick = async () => { if (await modal({ title: 'Passer le tutoriel ?', sub: 'Tu pourras relire l\'aide dans Réglages › Comment jouer.', actions: [{ label: 'Passer', cls: 'red', value: 1 }, { label: 'Continuer', cls: 'soft', value: 0 }] })) finish(false); };
  box.querySelector('.tu-next').onclick = () => { sfx.tap(); const s = STEPS[cur]; if (s.end) return finish(true); go(cur + 1); };
  go(S.tu); timer = setInterval(tick, 300); return true;
}
function go(i) {
  const prev = STEPS[cur]; if (prev && prev.leave) prev.leave(st);
  cur = i; S.tu = i; save(); st = {}; const s = STEPS[i]; if (!s) return finish(true);
  if (s.enter) s.enter(st);
  const p = box.querySelector('p'); p.innerHTML = s.txt; const nb = box.querySelector('.tu-next'); nb.classList.toggle('hidden', !s.next); if (s.next) nb.textContent = s.next;
  box.classList.remove('tpop'); void box.offsetWidth; box.classList.add('tpop'); sfx.pop(); buzz(10);
}
function tick() {
  const s = STEPS[cur]; if (!s) return;
  if (s.done && s.done(st)) { sfx.quest(); return go(cur + 1); }
  const hidden = s.hideIn && document.querySelector(s.hideIn); box.classList.toggle('mini', !!hidden);
  const sel = (s.t || []).map(x => x.replace('{b}', braisi()?.uid || ''));
  let el = !hidden && sel.length ? first(sel) : null;
  // si une fenêtre recouvre la cible, on pointe d'abord sa croix de fermeture
  const layers = [...document.querySelectorAll('.sheet, .modal, .reveal')].filter(x => !x.classList.contains('out')); const top = layers[layers.length - 1];
  if (el && top && !top.contains(el)) el = top.querySelector('.mx') || null;
  else if (!el && top && sel.length && !hidden) el = top.querySelector('.mx') || null;
  if (!el) { ring.classList.add('hidden'); box.classList.remove('top'); return; }
  const r = el.getBoundingClientRect(); const pad = 8; ring.classList.remove('hidden');
  Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  box.classList.toggle('top', r.top + r.height / 2 > innerHeight * .55);
}
function finish(rewarded) {
  clearInterval(timer); timer = null; const s = STEPS[cur]; if (s && s.leave) s.leave(st);
  S.tu = 99; cur = -1; if (rewarded) { S.gems += 20; confetti(60); sfx.level(); toast('+20 gemmes ! Amuse-toi bien sur Dracolia.'); }
  emit('tuto'); box?.remove(); ring?.remove(); box = ring = null; if (window.__afterTuto) window.__afterTuto();
}
