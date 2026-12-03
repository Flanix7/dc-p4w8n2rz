// DRACOLIA v0.5 — menu « Aventures » : tous les modes de jeu réunis, avec badges.
import { S, now, emit } from './state.js';
import { sheet, toast } from './ui.js';
import { sfx } from './audio.js';
import { HUBI, isWeekend, isDecember, dayKey } from './kit.js';
import { towerScreen, dungeonScreen, craftScreen, arenaScreen, worldBossScreen, eventScreen, expeditionScreen, tradeScreen, tierBadge, featured } from './modes.js';
import { clanScreen, marketPlayers } from './social5.js';
import { profileScreen, petsScreen, worldsScreen, calendarScreen, codexScreen, secretScreen, storyScreen, secretState, avatarSVG, titleName } from './extras.js';
import { gamesScreen, photoScreen } from './games.js';
const T = [
  ['Combats', [['tower', 'Tour infinie', towerScreen, 3], ['arena', 'Arène', arenaScreen, 4], ['dungeon', 'Mines', dungeonScreen, 5], ['wboss', 'Boss mondial', worldBossScreen, 8, () => isWeekend() ? 'Ce week-end !' : 'Sam.–dim.'], ['event', 'Événement', () => eventScreen('week'), 2], ['xmas', 'Noël', () => eventScreen('noel'), 1, null, () => isDecember()]]],
  ['Social', [['clan', 'Clan', () => clanScreen(), 4], ['trade', 'Échanges', tradeScreen, 3], ['market', 'Marché joueurs', () => marketPlayers(), 6]]],
  ['Explorer', [['worlds', 'Mondes', worldsScreen, 5], ['exp', 'Expéditions', expeditionScreen, 3, () => { const d = (S.exps || []).filter(x => x.end <= now()).length; return d ? d + ' de retour !' : ''; }], ['games', 'Mini-jeux', gamesScreen, 2], ['photo', 'Photo', photoScreen, 2]]],
  ['Collection', [['codex', 'Codex', codexScreen, 1], ['craft', 'Atelier', () => craftScreen(), 4], ['pets', 'Compagnons', petsScreen, 3], ['secret', 'Défi secret', secretScreen, 3, () => { const s = secretState(); return s.done && !s.got ? 'Récompense !' : ''; }], ['cal', 'Calendrier', calendarScreen, 1], ['story', 'Histoire', storyScreen, 1], ['profile', 'Profil', profileScreen, 1]]],
];
export function hubScreen() {
  const m = sheet('Aventures', `<button class="hubme" id="hbMe">${avatarSVG(S.av, 54)}<div><b>${S.name || 'Dresseur'}</b><small>« ${titleName()} » · niv. ${S.lvl}</small></div>${tierBadge(S.pvp.r, 40)}</button>
    ${T.map(([g, items]) => `<h3 class="hubg">${g}</h3><div class="hub">${items.filter(it => !it[5] || it[5]()).map(([k, n, , lvl, note]) => { const lock = S.lvl < lvl; const nt = note && note(); return `<button class="hubt ${lock ? 'lock' : ''} ${nt && /!/.test(nt) ? 'hot' : ''}" data-k="${k}"><span class="hi">${HUBI[k] || ''}</span><b>${n}</b>${lock ? `<small>Niv. ${lvl}</small>` : nt ? `<small>${nt}</small>` : ''}</button>`; }).join('')}</div>`).join('')}`, 'hubs');
  const all = T.flatMap(x => x[1]);
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const it = all.find(x => x[0] === b.dataset.k); if (S.lvl < it[3]) { sfx.error(); return toast(`Se débloque au niveau ${it[3]}.`); } sfx.tap(); m.remove(); it[2](); });
  m.querySelector('#hbMe').onclick = () => { m.remove(); profileScreen(); };
}
export const hubBadge = () => (S.exps || []).some(x => x.end <= now()) || (() => { const s = secretState(); return s.done && !s.got; })();
