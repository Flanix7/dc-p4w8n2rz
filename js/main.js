// DRACOLIA — démarrage.
import { S, onChange, emit, eggLeft, save, now } from './state.js';
import { ICON, eggSVG } from './art.js';
import { renderHUD, renderIsland, tickIsland, marketScreen, breedScreen, hatcheryScreen, mapScreen, albumScreen, dailyScreen, friendsScreen, settingsScreen, howTo, questsScreen, dragonsScreen, claimableCount } from './screens.js';
import { registerSW, checkUpdates, isApp } from './update.js';
import { sfx, applyVol } from './audio.js';
import './music.js';
import { startTutorial } from './tutorial.js';
import { DRAGONS } from './data.js';
import { $, toast, modal } from './ui.js';
import { xpNeed } from './data.js';
import { hubScreen, hubBadge } from './hub.js';
import { HUBI } from './kit.js';
import { avatarSVG, profileScreen, loginTick, storyCheck, renderWeather, checkTitles, worldsScreen, WORLDS } from './extras.js';
import { planAll } from './notify.js';
import { applyLang } from './i18n.js';

const NAV = {
  market: `<svg viewBox="0 0 48 48"><path d="M8 20h32v20H8z" fill="#FFF3DD" stroke="#5A3410" stroke-width="2.5"/><path d="M6 10h36l3 10H3z" fill="#FF4A4A" stroke="#5A1010" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 10 10 20M20 10l-1 10M28 10l1 10M36 10l2 10" stroke="#fff" stroke-width="4"/><path d="M3 20c0 4 7 4 7 0 0 4 7 4 7 0 0 4 7 4 7 0 0 4 7 4 7 0 0 4 7 4 7 0 0 4 7 4 7 0" fill="#FF4A4A" stroke="#5A1010" stroke-width="2"/><rect x="18" y="27" width="12" height="13" fill="#3BA3FF" stroke="#123E7A" stroke-width="2"/></svg>`,
  breed: `<svg viewBox="0 0 48 48"><path d="M24 42S5 30 5 17A10 10 0 0 1 24 12a10 10 0 0 1 19 5c0 13-19 25-19 25z" fill="#FF3B5C" stroke="#7A0A22" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 15a5 5 0 0 1 6-3" stroke="#FFC2CE" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  hatch: eggSVG('braisillon'),
  battle: `<svg viewBox="0 0 48 48"><path d="M8 6l22 22-4 4L4 10V6z" fill="#E8EEF8" stroke="#2A3550" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 6 18 28l4 4L44 10V6z" fill="#E8EEF8" stroke="#2A3550" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 30l6 6-5 5-6-6zM36 30l-6 6 5 5 6-6z" fill="#FFC83D" stroke="#6A4300" stroke-width="2.4"/><path d="M10 26l12 12M38 26 26 38" stroke="#8A5A20" stroke-width="4" stroke-linecap="round"/></svg>`,
  album: `<svg viewBox="0 0 48 48"><path d="M8 6h28a4 4 0 0 1 4 4v32H12a4 4 0 0 1-4-4z" fill="#C8322A" stroke="#5A0E0A" stroke-width="2.6"/><path d="M8 38a4 4 0 0 1 4-4h28" stroke="#5A0E0A" stroke-width="2.6" fill="#F4E2B0"/><rect x="15" y="12" width="18" height="12" rx="2" fill="#FFC83D" stroke="#6A4300" stroke-width="2"/><path d="M19 18h10" stroke="#6A4300" stroke-width="2"/></svg>`,
};

const QIC = `<svg viewBox="0 0 48 48" width="28" height="28"><path d="M12 6h22a4 4 0 0 1 4 4v30H16a4 4 0 0 1-4-4z" fill="#FFF3D0" stroke="#6A4300" stroke-width="2.6"/><path d="M8 10a4 4 0 0 1 8 0v26a4 4 0 0 0 4 4H12a4 4 0 0 1-4-4z" fill="#E8C878" stroke="#6A4300" stroke-width="2.6"/><path d="M20 16h12M20 23h12M20 30h8" stroke="#8A5A20" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="36" r="8" fill="#FFD23F" stroke="#6A4300" stroke-width="2.4"/><path d="m32.5 36 2.5 2.5 4.5-5" stroke="#6A4300" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
const DIC = `<img src="img/dr/braisillon.webp" alt="" style="width:40px;height:40px;object-fit:contain;margin-top:4px">`;
function badges() {
  const t = now();
  $('#marketDot').classList.toggle('hidden', !S.farm.some(f => f && f.end <= t));
  $('#breedDot').classList.toggle('hidden', !(S.breed && S.breed.end <= t));
  $('#hatchDot').classList.toggle('hidden', !S.eggs.some(e => eggLeft(e) <= 0));
  const hd = $('#hubDot'); if (hd) hd.classList.toggle('hidden', !hubBadge());
  const q = claimableCount(); const b = $('#btnQuests'); let i = b.querySelector('.nbadge'); if (!i) { i = document.createElement('i'); i.className = 'nbadge'; b.append(i); } i.textContent = q; i.classList.toggle('hidden', !q);
}
// écran de chargement : précharge les images (barre + astuces), 0,9 s minimum, 7 s maximum
const TIPS = ['Feu bat Nature, Nature bat Eau, Eau bat Feu… et Foudre bat Eau !', 'Un 4e dragon en réserve remplace le premier K.O. en combat.', 'Chaque dragon a un talent passif : lis-le dans sa fiche.', 'Les décorations de l\'île augmentent ta production d\'or.', 'Deux dragons rares d\'un même élément peuvent donner un œuf épique.', 'Certains duos de dragons débloquent une attaque commune.', 'Les quêtes du jour rapportent plus quand ton niveau monte.', '3 étoiles : gagne un combat sans perdre aucun dragon.', 'Les boss ont chacun leur stratégie : observe-les !', 'Range ou libère tes dragons en double dans « Mes dragons ».'];
function loading() {
  const urls = [...DRAGONS.map(d => `img/dr/${d.id}.webp`), 'img/guide.webp', ...['feu', 'eau', 'foudre', 'nature'].map(e => `img/ped/${e}.webp`), 'img/egg/myst.webp', 'img/egg/legend.webp'];
  let n = 0; const bar = $('#ldI'), tip = $('#ldTip'); let k = Math.floor(Math.random() * TIPS.length); const showTip = () => { if (tip) tip.textContent = '💡 ' + TIPS[k++ % TIPS.length]; }; showTip(); const ti = setInterval(showTip, 2200);
  const one = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { n++; if (bar) bar.style.width = (n / urls.length * 100) + '%'; r(); }; i.src = u; });
  const t0 = Date.now();
  return Promise.race([Promise.all(urls.map(one)), new Promise(r => setTimeout(r, 7000))]).then(() => new Promise(r => setTimeout(r, Math.max(0, 900 - (Date.now() - t0))))).then(() => { clearInterval(ti); const l = $('#ldT'); if (l) l.textContent = 'C\'est prêt !'; });
}
function boot() {
  document.body.classList.toggle("calm", !!S.calm);
  $('#icGold').innerHTML = ICON.gold(26); $('#icGem').innerHTML = ICON.gem(26); $('#icFood').innerHTML = ICON.food(26);
  $('#btnDaily').innerHTML = ICON.gift(26); $('#btnFriends').innerHTML = ICON.friends(26); $('#btnGear').innerHTML = ICON.gear(26);
  document.querySelectorAll('#nav button').forEach(b => { b.querySelector('.nb').innerHTML = NAV[b.dataset.n]; b.onclick = () => { sfx.tap(); ({ market: () => marketScreen(), breed: breedScreen, hatch: hatcheryScreen, battle: mapScreen, album: () => albumScreen() })[b.dataset.n](); }; });
  $('#btnDaily').onclick = () => { sfx.tap(); dailyScreen(false); };
  $('#btnQuests').innerHTML = QIC; $('#btnDragons').innerHTML = DIC;
  $('#btnQuests').onclick = () => { sfx.tap(); questsScreen(); };
  $('#btnDragons').onclick = () => { sfx.tap(); dragonsScreen(); };
  window.__questDone = n => { sfx.quest(); toast(`${ICON.star(18)} Quête terminée ! Récupère ta récompense dans Quêtes.`); badges(); };
  $('#btnFriends').onclick = () => { sfx.tap(); friendsScreen(); };
  $('#btnSound').onclick = () => { S.sound = !S.sound; applyVol(); emit('sound'); sfx.tap(); };
  $('#btnGear').onclick = () => { sfx.tap(); settingsScreen(checkUpdates); };
  $('#btnHub').querySelector('.fab-i').innerHTML = HUBI.worlds; $('#btnHub').onclick = () => { sfx.tap(); hubScreen(); };
  const avc = () => { $('#avChip').innerHTML = avatarSVG(S.av, 34); }; avc(); $('#avChip').onclick = () => { sfx.tap(); profileScreen(); };
  onChange(w => { if (w === 'av') avc(); if (w === 'battle') { setTimeout(() => storyCheck(), 400); checkTitles(); } if (['egg', 'breed', 'exp', 'hatch'].includes(w)) planAll(); if (w === 'daily' || w === 'gems' || w === 'gold') loginTick(); });
  const wl = () => { for (const [k, W] of Object.entries(WORLDS)) if (S.lvl >= W.lvl && !S.worlds[k]) { S.worlds[k] = 1; toast(`Nouveau monde débloqué : <b>${W.n}</b> ! (Aventures › Mondes)`, 4000); } };
  $('#lvlB').onclick = () => toast(`Niveau ${S.lvl} · ${S.xp}/${xpNeed(S.lvl)} XP<br>Chaque niveau donne 5 gemmes.`);
  onChange(w => { renderHUD(); if (['hab', 'hatch', 'breed', 'feed', 'egg', 'team', 'battle'].includes(w)) renderIsland(); });
  const fit = () => { const k = Math.max(innerWidth / 390, innerHeight / 844); $('#isl').style.transform = `translate(-50%,-50%) scale(${k})`; };
  addEventListener('resize', fit); fit();
  renderHUD(); renderIsland();
  let lastLvl = S.lvl;
  onChange(() => badges()); badges();
  setInterval(() => { tickIsland(); badges(); if (S.lvl !== lastLvl) { lastLvl = S.lvl; sfx.level(); toast(`Niveau ${S.lvl} ! +5 gemmes`); } renderHUD(); }, 1000);
  setInterval(() => { renderWeather(); wl(); loginTick(); }, 30000); renderWeather();
  loading().then(async () => { $('#splash').classList.add('out'); setTimeout(() => $('#splash').remove(), 600);
    window.__afterTuto = () => setTimeout(async () => { await dailyScreen(true); loginTick(); storyCheck(); }, 600);
    if (S.tu < 99) { S.tuto = 1; startTutorial(); return; }
    await dailyScreen(true); loginTick(); wl(); await storyCheck(); planAll();
  });
  applyLang();
  registerSW(); if (isApp) setTimeout(() => checkUpdates(), 2500);
  window.__dr = { S, emit, renderIsland };
}
boot();
