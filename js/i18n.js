// DRACOLIA v0.5 — bascule FR / EN. Le jeu est écrit en français ; en anglais, un observateur remplace
// les textes d'interface connus (boutons, menus, titres). Couverture partielle : les textes longs restent en français.
import { S, emit } from './state.js';
const EN = {
  'Marché': 'Market', 'Croiser': 'Breed', 'Croisement': 'Breeding', 'Couveuse': 'Hatchery', 'Combat': 'Battle', 'Album': 'Album', 'Aventures': 'Adventures', 'Quêtes': 'Quests', 'Mes dragons': 'My dragons',
  'Tour infinie': 'Infinite Tower', 'Mines': 'Mines', 'Atelier': 'Workshop', 'Arène': 'Arena', 'Boss mondial': 'World boss', 'Expéditions': 'Expeditions', 'Événement': 'Event', 'Noël': 'Christmas', 'Clan': 'Clan', 'Clans': 'Clans', 'Mini-jeux': 'Mini-games', 'Mondes': 'Worlds', 'Codex': 'Codex', 'Profil': 'Profile', 'Photo': 'Photo', 'Histoire': 'Story', 'Compagnons': 'Pets', 'Échanges': 'Trades', 'Calendrier': 'Calendar', 'Défi secret': 'Secret challenge', 'Marché joueurs': 'Player market', 'Saison': 'Season',
  'Paramètres': 'Settings', 'Langue': 'Language', 'Son': 'Sound', 'Musique': 'Music', 'Effets': 'Effects', 'Vibrations': 'Haptics', 'Nourrir': 'Feed', 'Vendre': 'Sell', 'Acheter': 'Buy', 'Libérer': 'Release', 'Équipe': 'Team', 'Réserve': 'Reserve', 'Combattre !': 'Fight!', 'Combattre': 'Fight', 'Attaquer': 'Attack', 'Défier': 'Challenge', 'Récupérer': 'Claim', 'Reçu': 'Claimed', 'Jouer': 'Play', 'Annuler': 'Cancel', 'Valider': 'Confirm', 'Fermer': 'Close', 'Retour': 'Back', 'Continuer': 'Continue', 'Super !': 'Great!', 'OK': 'OK',
  'Victoire !': 'Victory!', 'Défaite…': 'Defeat…', 'Habitats': 'Habitats', 'Ferme': 'Farm', 'Décorations': 'Decorations', 'Œufs': 'Eggs', 'Runes': 'Runes', 'Cuisine': 'Cooking', 'Classement': 'Leaderboard', 'Combats': 'Fights', 'Chat': 'Chat', 'Dons': 'Donations', 'Guerre': 'War', 'Membres': 'Members',
  'Bébé': 'Baby', 'Ado': 'Teen', 'Adulte': 'Adult', 'Commun': 'Common', 'Rare': 'Rare', 'Épique': 'Epic', 'Légendaire': 'Legendary', 'Feu': 'Fire', 'Eau': 'Water', 'Foudre': 'Lightning', 'Nature': 'Nature',
  'Apparence': 'Appearance', 'Titres': 'Titles', 'Peau': 'Skin', 'Coiffure': 'Hair', 'Couleur': 'Colour', 'Tenue': 'Outfit', 'Chapeau': 'Hat', 'Choisir': 'Choose', 'Actif': 'Active', 'Envoyer': 'Send', 'Quitter le clan': 'Leave clan', 'Fonder mon clan': 'Found my clan', 'Rejoindre': 'Join',
  'Sauvegarde': 'Save', 'Compte': 'Account', 'Bientôt': 'Soon', 'Connexion Google': 'Google sign-in', 'Connexion Facebook': 'Facebook sign-in', 'Exporter ma sauvegarde': 'Export my save', 'Importer une sauvegarde': 'Import a save', 'Notifications': 'Notifications',
  'S\'envoler !': 'Take off!', 'Changer de monture': 'Change mount', 'Récompenses': 'Rewards', 'Boutique': 'Shop', 'Niveau': 'Level', 'Gemmes': 'Gems', 'Or': 'Gold', 'Nourriture': 'Food', 'Essence': 'Essence', 'Étoiles': 'Stars', 'Élever': 'Ascend', 'Évolution': 'Evolution', 'Gratuit': 'Free', 'Verrouillé': 'Locked', 'Disponible !': 'Available!', 'Voir': 'View', 'Passer': 'Skip',
  'Course de dragons': 'Dragon race', 'Pêche au lagon': 'Lagoon fishing', 'Chasse au trésor': 'Treasure hunt', 'Mode photo': 'Photo mode', 'Enregistrer / partager': 'Save / share', 'Calendrier de connexion': 'Login calendar', 'Défi secret de la semaine': 'Weekly secret challenge', 'Profil du dresseur': 'Trainer profile', 'Mondes de Dracolia': 'Worlds of Dracolia', 'Marché des dresseurs': 'Trainers\' market',
  'Touche pour continuer ▸': 'Tap to continue ▸', 'C\'est prêt !': 'Ready!', 'Chargement…': 'Loading…', 'Éclosion prête !': 'Ready to hatch!', 'Œuf prêt !': 'Egg ready!',
};
const REV = Object.fromEntries(Object.entries(EN).map(([a, b]) => [b, a]));
export const lang = () => S.lang || 'fr';
export const t = s => lang() === 'en' ? EN[s] || s : s;
function swapNode(n, D) { const v = n.nodeValue; const k = v.trim(); if (!k || k.length > 40) return; const r = D[k]; if (r) n.nodeValue = v.replace(k, r); }
function walk(root, D) { const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) swapNode(n, D); if (root.querySelectorAll) root.querySelectorAll('[placeholder]').forEach(e => { const r = D[e.placeholder]; if (r) e.placeholder = r; }); }
let obs;
export function applyLang() { document.documentElement.lang = lang(); if (obs) { obs.disconnect(); obs = null; }
  if (lang() === 'en') { walk(document.body, EN); obs = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') swapNode(m.target, EN); for (const a of m.addedNodes) a.nodeType === 3 ? swapNode(a, EN) : a.nodeType === 1 && walk(a, EN); } }); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  else walk(document.body, REV); }
export function setLang(l) { S.lang = l; emit('lang'); applyLang(); }
