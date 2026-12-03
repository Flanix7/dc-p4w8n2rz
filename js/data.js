// DRACOLIA — données du jeu (dragons, compétences, croisements, combats, économie).
export const VERSION = '0.5.1';

export const ELEMENTS = {
  feu:    { n: 'Feu',    c: '#FF6A2B', d: '#B8260E', l: '#FFC46B' },
  eau:    { n: 'Eau',    c: '#2FA8FF', d: '#1556B8', l: '#A8E6FF' },
  foudre: { n: 'Foudre', c: '#9B5CFF', d: '#5427B0', l: '#FFE45C' },
  nature: { n: 'Nature', c: '#4CC94A', d: '#1E7A2E', l: '#C8F28A' },
};
export const EL_KEYS = ['feu', 'eau', 'foudre', 'nature'];

// Cycle : feu > nature > eau > feu, foudre > eau ; nature résiste à la foudre.
const ADV = { feu: { nature: 1.5, eau: 0.7, feu: 0.85 }, eau: { feu: 1.5, nature: 0.7, eau: 0.85 }, nature: { eau: 1.5, feu: 0.7, foudre: 1.3, nature: 0.85 }, foudre: { eau: 1.5, nature: 0.7, foudre: 0.85 } };
export function elemMult(atkEl, defEls) {
  let m = 1; for (const d of defEls) m *= (ADV[atkEl] && ADV[atkEl][d]) || 1;
  return Math.max(0.5, Math.min(2.25, m));
}

export const RARITY = {
  commun:     { n: 'Commun',     c: '#9AA8B8', hatch: 2 * 60,   gold: 6,  gems: 3 },
  rare:       { n: 'Rare',       c: '#3BA3FF', hatch: 10 * 60,  gold: 10, gems: 5 },
  epique:     { n: 'Épique',     c: '#B45CFF', hatch: 30 * 60,  gold: 15, gems: 10 },
  legendaire: { n: 'Légendaire', c: '#FFB21E', hatch: 3 * 3600, gold: 32, gems: 25 },
};

// ---------- Compétences ----------
// tgt: one | all | self | ally | allies ; fx: effet de statut {st, ch, t}
export const SKILLS = {
  // Feu
  griffe:   { n: 'Griffe ardente',    el: 'feu', cost: 0, pow: 40, tgt: 'one', d: 'Attaque de base.' },
  souffle:  { n: 'Souffle de feu',    el: 'feu', cost: 3, pow: 62, tgt: 'one', fx: { st: 'brulure', ch: .45, t: 3 }, d: '45 % de brûlure.' },
  braises:  { n: 'Pluie de braises',  el: 'feu', cost: 5, pow: 42, tgt: 'all', fx: { st: 'brulure', ch: .3, t: 2 }, d: 'Touche tous les ennemis.' },
  rage:     { n: 'Rage du volcan',    el: 'feu', cost: 2, pow: 0, tgt: 'self', fx: { st: 'boost', ch: 1, t: 3 }, d: '+35 % d\'attaque (3 tours).' },
  // Eau
  morsure:  { n: 'Morsure aqua',      el: 'eau', cost: 0, pow: 40, tgt: 'one', d: 'Attaque de base.' },
  jetglace: { n: 'Jet glacé',         el: 'eau', cost: 3, pow: 55, tgt: 'one', fx: { st: 'gel', ch: .3, t: 1 }, d: '30 % de gel (passe un tour).' },
  maree:    { n: 'Raz-de-marée',      el: 'eau', cost: 5, pow: 44, tgt: 'all', d: 'Touche tous les ennemis.' },
  source:   { n: 'Source vive',       el: 'eau', cost: 3, pow: 0, tgt: 'allies', heal: .16, fx: { st: 'soin', ch: 1, t: 2 }, d: 'Soigne l\'équipe + régénération.' },
  // Foudre
  queue:    { n: 'Coup de queue',     el: 'foudre', cost: 0, pow: 40, tgt: 'one', d: 'Attaque de base.' },
  eclair:   { n: 'Éclair',            el: 'foudre', cost: 3, pow: 60, tgt: 'one', fx: { st: 'paralysie', ch: .35, t: 2 }, d: '35 % de paralysie.' },
  chaine:   { n: 'Chaîne foudroyante', el: 'foudre', cost: 5, pow: 40, tgt: 'all', fx: { st: 'paralysie', ch: .2, t: 2 }, d: 'Touche tous les ennemis.' },
  statique: { n: 'Champ statique',    el: 'foudre', cost: 2, pow: 0, tgt: 'allies', shield: .12, d: 'Bouclier pour l\'équipe.' },
  // Nature
  liane:    { n: 'Coup de liane',     el: 'nature', cost: 0, pow: 40, tgt: 'one', d: 'Attaque de base.' },
  epines:   { n: 'Épines toxiques',   el: 'nature', cost: 3, pow: 46, tgt: 'one', fx: { st: 'poison', ch: .75, t: 3 }, d: '75 % de poison.' },
  floraison:{ n: 'Floraison',         el: 'nature', cost: 4, pow: 0, tgt: 'allies', heal: .2, d: 'Soigne toute l\'équipe.' },
  ecorce:   { n: 'Écorce',            el: 'nature', cost: 2, pow: 0, tgt: 'self', shield: .3, d: 'Gros bouclier sur soi.' },
  // Hybrides (signatures)
  vapeur:   { n: 'Vapeur brûlante',   el: 'eau', cost: 4, pow: 50, tgt: 'all', fx: { st: 'brulure', ch: .35, t: 2 }, d: 'Brûle tout le monde.' },
  magma:    { n: 'Magma électrique',  el: 'feu', cost: 4, pow: 70, tgt: 'one', fx: { st: 'paralysie', ch: .3, t: 2 }, d: 'Gros coup + paralysie.' },
  cendre:   { n: 'Cendres fertiles',  el: 'nature', cost: 4, pow: 45, tgt: 'one', heal: .1, d: 'Frappe et soigne l\'équipe.' },
  tempete:  { n: 'Tempête marine',    el: 'foudre', cost: 4, pow: 48, tgt: 'all', fx: { st: 'gel', ch: .15, t: 1 }, d: 'Touche tous, 15 % de gel.' },
  marais:   { n: 'Vase du marais',    el: 'nature', cost: 4, pow: 50, tgt: 'one', fx: { st: 'poison', ch: 1, t: 4 }, d: 'Poison garanti.' },
  orageli:  { n: 'Lierre d\'orage',   el: 'foudre', cost: 4, pow: 56, tgt: 'one', fx: { st: 'paralysie', ch: .45, t: 2 }, d: '45 % de paralysie.' },
  // Légendaires
  soleil:   { n: 'Éruption solaire',  el: 'feu', cost: 6, pow: 75, tgt: 'all', fx: { st: 'brulure', ch: .5, t: 3 }, d: 'Brûle tous les ennemis.' },
  abysse:   { n: 'Gouffre abyssal',   el: 'eau', cost: 6, pow: 72, tgt: 'all', fx: { st: 'gel', ch: .25, t: 1 }, d: 'Gel de zone.' },
  aurore:   { n: 'Voile d\'aurore',   el: 'nature', cost: 5, pow: 0, tgt: 'allies', heal: .25, shield: .15, d: 'Soin + bouclier d\'équipe.' },
  neant:    { n: 'Faille d\'Éternyx', el: 'foudre', cost: 6, pow: 95, tgt: 'one', d: 'Coup dévastateur.' },
  // v0.4 : signatures des nouvelles espèces
  seisme:   { n: 'Séisme de lave',    el: 'feu', cost: 5, pow: 80, tgt: 'one', fx: { st: 'brulure', ch: .5, t: 3 }, d: 'Coup énorme, 50 % de brûlure.' },
  givrelame:{ n: 'Lame de givre',     el: 'eau', cost: 4, pow: 62, tgt: 'one', fx: { st: 'gel', ch: .4, t: 1 }, d: '40 % de gel.' },
  nuee:     { n: 'Nuée d\'orage',     el: 'foudre', cost: 5, pow: 46, tgt: 'all', fx: { st: 'paralysie', ch: .3, t: 2 }, d: 'Touche tous, 30 % de paralysie.' },
  eclosion: { n: 'Éclosion',          el: 'nature', cost: 4, pow: 0, tgt: 'allies', heal: .13, shield: .08, d: 'Soin + petit bouclier d\'équipe.' },
  racines:  { n: 'Racines du monde',  el: 'nature', cost: 6, pow: 70, tgt: 'all', fx: { st: 'poison', ch: .6, t: 3 }, d: 'Touche tous, 60 % de poison.' },
  lunaire:  { n: 'Rayon lunaire',     el: 'eau', cost: 6, pow: 70, tgt: 'all', fx: { st: 'gel', ch: .3, t: 1 }, d: 'Touche tous, 30 % de gel.' },
  prisme:   { n: 'Prisme éclatant',   el: 'feu', cost: 6, pow: 62, tgt: 'all', heal: .1, d: 'Touche tous et soigne l\'équipe.' },
};

// Ultimes (jauge à 100 %)
export const ULTS = {
  feu:    { n: 'Météore infernal', el: 'feu', pow: 110, tgt: 'all', fx: { st: 'brulure', ch: .8, t: 3 } },
  eau:    { n: 'Tsunami glacial', el: 'eau', pow: 100, tgt: 'all', fx: { st: 'gel', ch: .4, t: 1 } },
  foudre: { n: 'Jugement céleste', el: 'foudre', pow: 105, tgt: 'all', fx: { st: 'paralysie', ch: .6, t: 2 } },
  nature: { n: 'Cœur de la forêt', el: 'nature', pow: 70, tgt: 'all', heal: .35 },
};

// Combos d'équipe : deux espèces précises dans l'équipe débloquent une attaque en duo.
export const COMBOS = [
  { a: 'braisillon', b: 'gouttelin', n: 'Geyser bouillant', el: 'eau', cost: 6, pow: 85, tgt: 'all', fx: { st: 'brulure', ch: .5, t: 2 } },
  { a: 'etincelle', b: 'gouttelin', n: 'Courant électrique', el: 'foudre', cost: 6, pow: 70, tgt: 'all', fx: { st: 'paralysie', ch: .6, t: 2 } },
  { a: 'braisillon', b: 'feuillu', n: 'Feu de joie', el: 'feu', cost: 6, pow: 60, tgt: 'all', heal: .15 },
  { a: 'feuillu', b: 'etincelle', n: 'Orage d\'été', el: 'nature', cost: 6, pow: 75, tgt: 'all', fx: { st: 'poison', ch: .6, t: 3 } },
  { a: 'pyrocorne', b: 'voltigrif', n: 'Plasma', el: 'feu', cost: 7, pow: 120, tgt: 'one', fx: { st: 'paralysie', ch: .5, t: 2 } },
  { a: 'marevoile', b: 'sylvecorne', n: 'Mangrove sacrée', el: 'nature', cost: 6, pow: 0, tgt: 'allies', heal: .3, shield: .2 },
  { a: 'vaporis', b: 'tempelierre', n: 'Cyclone d\'aurore', el: 'foudre', cost: 7, pow: 95, tgt: 'all', fx: { st: 'gel', ch: .3, t: 1 } },
  { a: 'solarion', b: 'abyssor', n: 'Éclipse', el: 'eau', cost: 8, pow: 140, tgt: 'all' },
  { a: 'magmaroc', b: 'floracine', n: 'Terre brûlée', el: 'feu', cost: 7, pow: 95, tgt: 'all', fx: { st: 'poison', ch: .5, t: 3 } },
  { a: 'givrelune', b: 'nimbrel', n: 'Orage polaire', el: 'foudre', cost: 7, pow: 90, tgt: 'all', fx: { st: 'gel', ch: .35, t: 1 } },
  { a: 'thermalis', b: 'lotalis', n: 'Source thermale', el: 'eau', cost: 6, pow: 0, tgt: 'allies', heal: .32, fx: { st: 'soin', ch: 1, t: 2 } },
  { a: 'brasevolt', b: 'ronceclair', n: 'Ronces ardentes', el: 'nature', cost: 7, pow: 100, tgt: 'all', fx: { st: 'brulure', ch: .5, t: 2 } },
  { a: 'automnelle', b: 'voltameduse', n: 'Feux follets', el: 'foudre', cost: 6, pow: 80, tgt: 'all', fx: { st: 'paralysie', ch: .4, t: 2 } },
  { a: 'gaiadra', b: 'celestys', n: 'Harmonie céleste', el: 'nature', cost: 8, pow: 0, tgt: 'allies', heal: .45, shield: .25 },
  { a: 'prismael', b: 'eternyx', n: 'Lumière stellaire', el: 'feu', cost: 8, pow: 150, tgt: 'all' },
];

// ---------- Dragons (18 espèces originales) ----------
// st: pv / atq / def / vit de base ; look : palette + formes pour le dessin en code.
export const DRAGONS = [
  { id: 'braisillon', n: 'Braisillon', r: 'commun', els: ['feu'], st: [260, 52, 34, 14], sk: ['griffe', 'souffle', 'braises', 'rage'], lore: 'Petit dragon de braise qui éternue des étincelles.',
    look: { c1: '#F0482A', c2: '#8E1A10', c3: '#FFC56B', c4: '#FF9A2E', horn: 0, wing: 1, spikes: 4, deco: 'feu' } },
  { id: 'pyrocorne', n: 'Pyrocorne', r: 'rare', els: ['feu'], st: [300, 62, 38, 15], sk: ['griffe', 'souffle', 'braises', 'rage'], lore: 'Ses cornes de lave brillent la nuit.',
    look: { c1: '#C9271E', c2: '#5E0D0A', c3: '#FFB347', c4: '#3A2A2A', horn: 2, wing: 1.15, spikes: 6, deco: 'feu' } },
  { id: 'gouttelin', n: 'Gouttelin', r: 'commun', els: ['eau'], st: [280, 46, 38, 13], sk: ['morsure', 'jetglace', 'maree', 'source'], lore: 'Il fait des bulles quand il est content.',
    look: { c1: '#38A9F5', c2: '#1A4FA0', c3: '#BDEBFF', c4: '#7FD8FF', horn: 1, wing: 1, spikes: 4, deco: 'eau' } },
  { id: 'marevoile', n: 'Marévoile', r: 'rare', els: ['eau'], st: [320, 52, 44, 13], sk: ['morsure', 'jetglace', 'maree', 'source'], lore: 'Ses ailes sont des voiles de cristal.',
    look: { c1: '#1E7FD6', c2: '#0C3570', c3: '#9FE2FF', c4: '#C8F4FF', horn: 0, wing: 1.25, spikes: 6, deco: 'eau' } },
  { id: 'etincelle', n: 'Étincelle', r: 'commun', els: ['foudre'], st: [240, 50, 32, 18], sk: ['queue', 'eclair', 'chaine', 'statique'], lore: 'Impossible de le caresser sans prendre un petit coup.',
    look: { c1: '#9A5BFF', c2: '#4A1F9E', c3: '#F2D46B', c4: '#FFD23F', horn: 1, wing: 1, spikes: 4, deco: 'foudre' } },
  { id: 'voltigrif', n: 'Voltigrif', r: 'rare', els: ['foudre'], st: [270, 60, 34, 20], sk: ['queue', 'eclair', 'chaine', 'statique'], lore: 'Il chevauche les orages comme des vagues.',
    look: { c1: '#6E3BE0', c2: '#2A0F6E', c3: '#FFE27A', c4: '#FFC21A', horn: 2, wing: 1.2, spikes: 6, deco: 'foudre' } },
  { id: 'feuillu', n: 'Feuillu', r: 'commun', els: ['nature'], st: [300, 44, 42, 12], sk: ['liane', 'epines', 'floraison', 'ecorce'], lore: 'Une fleur lui pousse sur la tête au printemps.',
    look: { c1: '#5BC94E', c2: '#22702A', c3: '#E2F59A', c4: '#9BE05A', horn: 0, wing: .95, spikes: 4, deco: 'nature' } },
  { id: 'sylvecorne', n: 'Sylvecorne', r: 'rare', els: ['nature'], st: [340, 50, 48, 11], sk: ['liane', 'epines', 'floraison', 'ecorce'], lore: 'Gardien des vieux arbres, il dort cent ans.',
    look: { c1: '#3A9E3E', c2: '#174D1E', c3: '#D4EE8A', c4: '#8A5A2B', horn: 2, wing: 1.1, spikes: 6, deco: 'nature' } },
  // Hybrides
  { id: 'vaporis', n: 'Vaporis', r: 'epique', els: ['feu', 'eau'], st: [310, 58, 40, 15], sk: ['griffe', 'vapeur', 'jetglace', 'source'], lore: 'Né du feu et de l\'eau, il fume en permanence.',
    look: { c1: '#F27A8A', c2: '#7A2350', c3: '#CFF3FF', c4: '#7FD8FF', horn: 1, wing: 1.1, spikes: 5, deco: ['feu', 'eau'] } },
  { id: 'fulgurain', n: 'Fulgurain', r: 'epique', els: ['feu', 'foudre'], st: [290, 66, 36, 17], sk: ['griffe', 'magma', 'eclair', 'rage'], lore: 'Sa lave crépite d\'électricité.',
    look: { c1: '#FF8A1E', c2: '#5A1C8C', c3: '#FFE07A', c4: '#9B5CFF', horn: 2, wing: 1.1, spikes: 5, deco: ['feu', 'foudre'] } },
  { id: 'cendrelis', n: 'Cendrelis', r: 'epique', els: ['feu', 'nature'], st: [320, 56, 42, 13], sk: ['liane', 'cendre', 'souffle', 'floraison'], lore: 'Là où il marche, les fleurs repoussent.',
    look: { c1: '#E0A23A', c2: '#6B3A12', c3: '#FFE7A8', c4: '#5BC94E', horn: 0, wing: 1.05, spikes: 5, deco: ['nature', 'feu'] } },
  { id: 'tempetin', n: 'Tempêtin', r: 'epique', els: ['eau', 'foudre'], st: [300, 58, 38, 18], sk: ['morsure', 'tempete', 'eclair', 'statique'], lore: 'Il fait gronder la mer quand il baille.',
    look: { c1: '#3C6CF0', c2: '#1B1F7A', c3: '#C9F0FF', c4: '#FFD23F', horn: 1, wing: 1.15, spikes: 5, deco: ['eau', 'foudre'] } },
  { id: 'marecor', n: 'Marécor', r: 'epique', els: ['eau', 'nature'], st: [350, 50, 48, 11], sk: ['morsure', 'marais', 'floraison', 'ecorce'], lore: 'Il vit dans les marais et adore la boue.',
    look: { c1: '#2FB59A', c2: '#0F5A4A', c3: '#DDF7B0', c4: '#7FD8FF', horn: 0, wing: 1, spikes: 5, deco: ['nature', 'eau'] } },
  { id: 'tempelierre', n: 'Tempêlierre', r: 'epique', els: ['foudre', 'nature'], st: [310, 60, 40, 16], sk: ['liane', 'orageli', 'epines', 'statique'], lore: 'Des lianes chargées d\'éclairs l\'entourent.',
    look: { c1: '#7FCF3A', c2: '#3A1F7A', c3: '#F4F2A0', c4: '#9B5CFF', horn: 1, wing: 1.1, spikes: 5, deco: ['nature', 'foudre'] } },
  // v0.4 — épiques d'un seul élément
  { id: 'magmaroc', n: 'Magmaroc', r: 'epique', els: ['feu'], st: [370, 64, 50, 11], sk: ['griffe', 'seisme', 'braises', 'rage'], lore: 'Un rocher vivant qui dort dans la lave et ronfle des volcans.',
    look: { c1: '#5A2A1A', c2: '#1E0A06', c3: '#FF8A1E', c4: '#FFC46B' } },
  { id: 'givrelune', n: 'Givrelune', r: 'epique', els: ['eau'], st: [320, 60, 42, 17], sk: ['morsure', 'givrelame', 'maree', 'source'], lore: 'Elle ne sort que les nuits de pleine lune pour geler les lacs.',
    look: { c1: '#A8D8FF', c2: '#3A6EA8', c3: '#FFFFFF', c4: '#D8F4FF' } },
  { id: 'nimbrel', n: 'Nimbrel', r: 'epique', els: ['foudre'], st: [290, 64, 36, 20], sk: ['queue', 'nuee', 'eclair', 'statique'], lore: 'Il vit dans un nuage d\'orage qui le suit partout.',
    look: { c1: '#B48CFF', c2: '#4A2A8A', c3: '#FFE45C', c4: '#E8E0FF' } },
  { id: 'floracine', n: 'Floracine', r: 'epique', els: ['nature'], st: [340, 54, 46, 14], sk: ['liane', 'epines', 'eclosion', 'ecorce'], lore: 'Ses bois se couvrent de fleurs de cerisier au printemps.',
    look: { c1: '#9BE0A0', c2: '#2E7A3E', c3: '#FFC2DA', c4: '#FFE8F2' } },
  // v0.4 — seconds hybrides
  { id: 'thermalis', n: 'Thermalis', r: 'epique', els: ['feu', 'eau'], st: [360, 54, 52, 11], sk: ['morsure', 'vapeur', 'souffle', 'source'], lore: 'Sa carapace est une source chaude où se baignent les oiseaux.',
    look: { c1: '#E8403A', c2: '#7A1410', c3: '#9FE2FF', c4: '#FFB0A0' } },
  { id: 'brasevolt', n: 'Brasevolt', r: 'epique', els: ['feu', 'foudre'], st: [300, 68, 38, 17], sk: ['queue', 'magma', 'braises', 'statique'], lore: 'Ses rayures crépitent comme des braises sous l\'orage.',
    look: { c1: '#E05A1E', c2: '#5A1C0A', c3: '#FFD23F', c4: '#B45CFF' } },
  { id: 'automnelle', n: 'Automnelle', r: 'epique', els: ['feu', 'nature'], st: [320, 60, 40, 15], sk: ['liane', 'cendre', 'braises', 'floraison'], lore: 'Quand elle passe, les feuilles prennent les couleurs de l\'automne.',
    look: { c1: '#D8501E', c2: '#6A2A0A', c3: '#FFC46B', c4: '#FF8A3A' } },
  { id: 'voltameduse', n: 'Voltaméduse', r: 'epique', els: ['eau', 'foudre'], st: [290, 60, 38, 18], sk: ['morsure', 'tempete', 'jetglace', 'statique'], lore: 'Elle flotte dans une bulle d\'eau chargée d\'électricité.',
    look: { c1: '#3A7AF0', c2: '#14307A', c3: '#C8E8FF', c4: '#D8B0FF' } },
  { id: 'lotalis', n: 'Lotalis', r: 'epique', els: ['eau', 'nature'], st: [340, 52, 46, 14], sk: ['liane', 'marais', 'source', 'floraison'], lore: 'Une fleur de lotus géante pousse sur son dos.',
    look: { c1: '#2FB5A8', c2: '#0F5A54', c3: '#FFB0D0', c4: '#A8F0E0' } },
  { id: 'ronceclair', n: 'Ronceclair', r: 'epique', els: ['foudre', 'nature'], st: [350, 60, 48, 12], sk: ['queue', 'orageli', 'ecorce', 'chaine'], lore: 'Des ronces violettes chargées d\'éclairs couvrent son dos.',
    look: { c1: '#3E6A2A', c2: '#1A2E10', c3: '#C890FF', c4: '#E8D0FF' } },
  // Légendaires (combos secrets)
  { id: 'solarion', n: 'Solarion', r: 'legendaire', els: ['feu', 'nature'], st: [380, 74, 48, 17], sk: ['griffe', 'soleil', 'souffle', 'floraison'], lore: 'Il serait né d\'un rayon du premier lever de soleil.', legend: true,
    look: { c1: '#FFB21E', c2: '#A2400A', c3: '#FFF2B0', c4: '#FFFFFF', horn: 2, wing: 1.3, spikes: 7, deco: 'feu', crown: true } },
  { id: 'abyssor', n: 'Abyssor', r: 'legendaire', els: ['eau', 'foudre'], st: [400, 70, 52, 15], sk: ['morsure', 'abysse', 'eclair', 'statique'], lore: 'Le seigneur des fosses marines, réveillé par l\'orage.', legend: true,
    look: { c1: '#1B3F9E', c2: '#0A1240', c3: '#7FF0FF', c4: '#3BF0FF', horn: 2, wing: 1.3, spikes: 7, deco: ['eau', 'foudre'], crown: true } },
  { id: 'aurelia', n: 'Aurélia', r: 'legendaire', els: ['nature', 'eau'], st: [390, 64, 50, 18], sk: ['liane', 'aurore', 'jetglace', 'epines'], lore: 'Elle danse dans les aurores du nord de l\'archipel.', legend: true,
    look: { c1: '#F07BD8', c2: '#5A2390', c3: '#D8FFF4', c4: '#7FFFD4', horn: 1, wing: 1.35, spikes: 7, deco: ['nature', 'eau'], crown: true } },
  { id: 'eternyx', n: 'Éternyx', r: 'legendaire', els: ['foudre', 'feu'], st: [420, 80, 50, 16], sk: ['queue', 'neant', 'braises', 'chaine'], lore: 'Le dragon des étoiles. Personne ne l\'a jamais vu deux fois.', legend: true,
    look: { c1: '#2A1E4A', c2: '#0B0618', c3: '#C9A8FF', c4: '#FFD23F', horn: 2, wing: 1.4, spikes: 8, deco: 'foudre', crown: true, stars: true } },
  { id: 'gaiadra', n: 'Gaïadra', r: 'legendaire', els: ['nature', 'feu'], st: [440, 70, 56, 13], sk: ['liane', 'racines', 'souffle', 'ecorce'], lore: 'Un arbre millénaire pousse sur son dos. On dit qu\'elle a planté la première forêt.', legend: true,
    look: { c1: '#4A7A2A', c2: '#1E3A10', c3: '#FFC46B', c4: '#FFE08A', crown: true } },
  { id: 'celestys', n: 'Célestys', r: 'legendaire', els: ['eau', 'foudre'], st: [390, 74, 46, 19], sk: ['morsure', 'lunaire', 'eclair', 'source'], lore: 'Elle glisse entre les nuages et la mer, plus légère qu\'un flocon.', legend: true,
    look: { c1: '#E8EEFF', c2: '#8A9AD8', c3: '#FFFFFF', c4: '#C8D8FF', crown: true } },
  { id: 'prismael', n: 'Prismaël', r: 'legendaire', els: ['feu', 'eau'], st: [410, 76, 50, 17], sk: ['griffe', 'prisme', 'jetglace', 'statique'], lore: 'Son corps de cristal mélange le feu et l\'eau en arcs-en-ciel.', legend: true,
    look: { c1: '#FF8A5A', c2: '#5AC8FF', c3: '#FFFFFF', c4: '#FFE0F8', crown: true } },
];
// v0.5 : dragon d'événement de Noël (ne se croise pas, s'obtient avec les flocons de l'événement)
DRAGONS.push({ id: 'givrenoel', n: 'Givrenoël', r: 'epique', els: ['eau', 'nature'], event: 1, st: [330, 58, 44, 17], sk: ['morsure', 'givrelame', 'racines', 'source'], lore: 'Né sous la première neige de décembre, il porte une écharpe tricotée et une lanterne au bout de la queue pour guider les dragons perdus.',
  look: { c1: '#EAF4FF', c2: '#7FA8D8', c3: '#FFFFFF', c4: '#D8303A', horn: 1, wing: 1, spikes: 3, deco: 'eau' } });
export const DRAGON = Object.fromEntries(DRAGONS.map(d => [d.id, d]));
export const ULT_OF = d => ULTS[d.els[0]];
export const ULT_NAMES = { givrenoel: 'Nuit de neige étoilée', braisillon: 'Étincelle géante', pyrocorne: 'Météore infernal', gouttelin: 'Grande vague', marevoile: 'Tsunami glacial', etincelle: 'Foudre en boule', voltigrif: 'Jugement céleste', feuillu: 'Cœur de la forêt', sylvecorne: 'Racines millénaires', vaporis: 'Geyser géant', fulgurain: 'Volcan d\'orage', cendrelis: 'Phénix des bois', tempetin: 'Œil du cyclone', marecor: 'Marée verte', tempelierre: 'Forêt foudroyée', solarion: 'Supernova', abyssor: 'Abysse éternel', aurelia: 'Aurore boréale', eternyx: 'Pluie d\'étoiles', magmaroc: 'Cœur de magma', givrelune: 'Nuit de givre', nimbrel: 'Super-cellule', floracine: 'Printemps éternel', thermalis: 'Geyser sacré', brasevolt: 'Fournaise d\'orage', automnelle: 'Tempête de feuilles', voltameduse: 'Méduse géante', lotalis: 'Lotus millénaire', ronceclair: 'Ronces de foudre', gaiadra: 'Forêt originelle', celestys: 'Pluie de comètes', prismael: 'Arc-en-ciel absolu' };

// ---------- Croisement ----------
export const HYBRID_OF = { 'eau|feu': ['vaporis', 'thermalis'], 'feu|foudre': ['fulgurain', 'brasevolt'], 'feu|nature': ['cendrelis', 'automnelle'], 'eau|foudre': ['tempetin', 'voltameduse'], 'eau|nature': ['marecor', 'lotalis'], 'foudre|nature': ['tempelierre', 'ronceclair'] };
// [commun, rare, épique] ; l'épique ne sort que si les deux parents sont rares ou mieux
export const BASE_OF = { feu: ['braisillon', 'pyrocorne', 'magmaroc'], eau: ['gouttelin', 'marevoile', 'givrelune'], foudre: ['etincelle', 'voltigrif', 'nimbrel'], nature: ['feuillu', 'sylvecorne', 'floracine'] };
// Combos secrets : paire de parents (dans n'importe quel ordre), chance, niveau min des parents.
export const SECRETS = [
  { a: 'pyrocorne', b: 'sylvecorne', res: 'solarion', ch: .08, hint: 'Deux gardiens rares : le feu et la forêt…' },
  { a: 'marevoile', b: 'voltigrif', res: 'abyssor', ch: .08, hint: 'La mer rare rencontre l\'orage rare…' },
  { a: 'marecor', b: 'cendrelis', res: 'aurelia', ch: .06, hint: 'Deux hybrides de nature, l\'un d\'eau, l\'autre de feu…' },
  { a: 'fulgurain', b: 'tempetin', res: 'eternyx', ch: .05, hint: 'Deux hybrides de foudre, sous un ciel d\'étoiles…' },
  { a: 'floracine', b: 'magmaroc', res: 'gaiadra', ch: .07, hint: 'Le printemps fleuri rencontre la roche en fusion…' },
  { a: 'givrelune', b: 'nimbrel', res: 'celestys', ch: .07, hint: 'La lune de givre danse avec le nuage d\'orage…' },
  { a: 'thermalis', b: 'lotalis', res: 'prismael', ch: .05, hint: 'Une source chaude et une fleur d\'eau, sous l\'arc-en-ciel…' },
];
const key2 = (a, b) => [a, b].sort().join('|');
// Renvoie la table des résultats possibles [{id, p}] pour deux espèces parents.
export function breedOdds(spA, spB) {
  const A = DRAGON[spA], B = DRAGON[spB]; const out = {};
  const add = (id, p) => { out[id] = (out[id] || 0) + p; };
  let rest = 1;
  const sec = SECRETS.find(s => key2(s.a, s.b) === key2(spA, spB));
  if (sec) { add(sec.res, sec.ch); rest -= sec.ch; }
  const els = [...new Set([...A.els, ...B.els])];
  if (els.length === 1) {
    const [c, r, e] = BASE_OF[els[0]]; const hi = A.r !== 'commun' && B.r !== 'commun';
    const pe = hi ? .12 : 0; const pr = (A.r !== 'commun' || B.r !== 'commun') ? .3 : .15;
    if (pe) add(e, rest * pe); add(r, rest * (1 - pe) * pr); add(c, rest * (1 - pe) * (1 - pr));
  } else {
    const pairs = []; for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { const h = HYBRID_OF[key2(els[i], els[j])]; if (h) pairs.push(...h); }
    const pH = A.els.length + B.els.length > 2 ? .5 : .45;
    for (const h of pairs) add(h, rest * pH / pairs.length);
    // sinon un dragon de base d'un des éléments
    const bases = els; const pRare = .12;
    for (const e of bases) { add(BASE_OF[e][1], rest * (1 - pH) * pRare / bases.length); add(BASE_OF[e][0], rest * (1 - pH) * (1 - pRare) / bases.length); }
  }
  return Object.entries(out).map(([id, p]) => ({ id, p })).sort((a, b) => b.p - a.p);
}
export function rollBreed(spA, spB, rnd = Math.random) {
  const t = breedOdds(spA, spB); let x = rnd();
  for (const o of t) { if ((x -= o.p) <= 0) return o.id; } return t[t.length - 1].id;
}

// ---------- Talents passifs (un par espèce) ----------
export const TALENTS = {
  flamme:  { n: 'Flamme vive', d: '15 % de brûler à chaque attaque.', proc: { st: 'brulure', ch: .15, t: 2 } },
  statik:  { n: 'Électricité statique', d: '12 % de paralyser à chaque attaque.', proc: { st: 'paralysie', ch: .12, t: 2 } },
  givre:   { n: 'Souffle froid', d: '8 % de geler à chaque attaque.', proc: { st: 'gel', ch: .08, t: 1 } },
  toxine:  { n: 'Toxine', d: '20 % d\'empoisonner à chaque attaque.', proc: { st: 'poison', ch: .2, t: 3 } },
  ecaille: { n: 'Écailles dures', d: 'Commence le combat avec un bouclier (12 % des PV).' },
  vif:     { n: 'Vif', d: '+12 % de vitesse.' },
  sang:    { n: 'Sang chaud', d: '+10 % de chances de coup critique.' },
  seve:    { n: 'Sève', d: 'Récupère 4 % des PV à chaque tour.' },
  epines:  { n: 'Épines', d: 'Renvoie 12 % des dégâts reçus.' },
  rage:    { n: 'Fureur', d: '+30 % d\'attaque sous 40 % de PV.' },
  etoile:  { n: 'Étoile', d: 'Jauge d\'ultime +30 % plus rapide.' },
  energie: { n: 'Énergique', d: 'Commence avec 2 ⚡ de plus.' },
  soigneur:{ n: 'Guérisseur', d: 'Ses soins sont 25 % plus forts.' },
  chasseur:{ n: 'Chasseur', d: '+20 % de dégâts sur les cibles sous 50 % de PV.' },
  elementaire: { n: 'Maître élémentaire', d: '+10 % de dégâts avec ses propres éléments.' },
};
export const TALENT = { givrenoel: 'soigneur', braisillon: 'flamme', pyrocorne: 'rage', gouttelin: 'soigneur', marevoile: 'givre', etincelle: 'vif', voltigrif: 'statik', feuillu: 'seve', sylvecorne: 'ecaille',
  vaporis: 'elementaire', fulgurain: 'sang', cendrelis: 'seve', tempetin: 'energie', marecor: 'toxine', tempelierre: 'epines',
  solarion: 'etoile', abyssor: 'givre', aurelia: 'soigneur', eternyx: 'sang',
  magmaroc: 'epines', givrelune: 'givre', nimbrel: 'vif', floracine: 'soigneur', thermalis: 'ecaille', brasevolt: 'rage', automnelle: 'flamme', voltameduse: 'statik', lotalis: 'seve', ronceclair: 'chasseur',
  gaiadra: 'ecaille', celestys: 'etoile', prismael: 'elementaire' };

// ---------- Runes ----------
export const RUNES = {
  force:  { n: 'Rune de Force',  ic: 'R1', c: '#FF5A3C', d: '+15 % d\'attaque', atk: .15 },
  garde:  { n: 'Rune de Garde',  ic: 'R2', c: '#3C8CFF', d: '+18 % de défense', def: .18 },
  vent:   { n: 'Rune du Vent',   ic: 'R3', c: '#5CE0C8', d: '+3 de vitesse', spd: 3 },
  vie:    { n: 'Rune de Vie',    ic: 'R4', c: '#4CC94A', d: '+15 % de PV', hp: .15 },
  braise: { n: 'Rune de Braise', ic: 'R5', c: '#FF8A1E', d: '15 % de brûler à chaque attaque', proc: { st: 'brulure', ch: .15, t: 2 } },
  givre:  { n: 'Rune de Givre',  ic: 'R6', c: '#A8E6FF', d: '10 % de geler à chaque attaque', proc: { st: 'gel', ch: .1, t: 1 } },
  seve:   { n: 'Rune de Sève',   ic: 'R7', c: '#9BE05A', d: 'Soigne 5 % des PV à chaque tour', regen: .05 },
  eclat:  { n: 'Rune d\'Éclat',  ic: 'R8', c: '#FFD23F', d: 'Jauge d\'ultime +25 % plus rapide', ult: .25 },
};
export const RUNE_PRICE = { force: 600, garde: 600, vent: 700, vie: 600, braise: 900, givre: 1100, seve: 900, eclat: 1200 };

// ---------- Statuts ----------
export const STATUS = {
  brulure:   { n: 'Brûlure',   c: '#FF6A2B', d: 'Perd 6 % des PV par tour' },
  gel:       { n: 'Gel',       c: '#8FDcff', d: 'Passe son prochain tour' },
  paralysie: { n: 'Paralysie', c: '#FFD23F', d: '35 % de rater son tour, -30 % vitesse' },
  poison:    { n: 'Poison',    c: '#A64CFF', d: 'Dégâts qui augmentent chaque tour' },
  bouclier:  { n: 'Bouclier',  c: '#7FD8FF', d: 'Absorbe des dégâts' },
  soin:      { n: 'Régénération', c: '#4CC94A', d: 'Récupère 8 % des PV par tour' },
  boost:     { n: 'Boost',     c: '#FF4FA0', d: '+35 % d\'attaque' },
  marque:    { n: 'Marqué',    c: '#FF3B5C', d: 'Va recevoir un coup terrible au prochain tour du boss' },
};

// ---------- Météo d'arène ----------
export const WEATHER = {
  clair:    { n: 'Ciel clair', d: 'Aucun effet.', mod: {} },
  pluie:    { n: 'Pluie', d: 'Eau +25 %, Feu -25 %', mod: { eau: 1.25, feu: .75 } },
  canicule: { n: 'Canicule', d: 'Feu +25 %, Nature -20 %, brûlures plus fréquentes', mod: { feu: 1.25, nature: .8 }, st: { brulure: 1.5 } },
  orage:    { n: 'Orage', d: 'Foudre +25 %, paralysie x1,5', mod: { foudre: 1.25 }, st: { paralysie: 1.5 } },
  brume:    { n: 'Brume sylvestre', d: 'Nature +25 %, soins +30 %', mod: { nature: 1.25 }, heal: 1.3 },
  blizzard: { n: 'Blizzard', d: 'Gel x2, tout le monde -10 % vitesse', mod: { eau: 1.1 }, st: { gel: 2 }, spd: .9 },
};

// ---------- Carte de combat (30 étapes JcE, 3 chapitres, 3 boss) ----------
export const CHAPTERS = [{ n: 'Chapitre 1 · Îles de l\'Aube', from: 0 }, { n: 'Chapitre 2 · Archipel des Brumes', from: 10 }, { n: 'Chapitre 3 · Cime Céleste', from: 20 }];
export const BOSSES = {
  b1: { n: 'Solarion furieux', d: 'Devient enragé sous 50 % de PV et lance son ultime tous les 4 tours.' },
  b2: { n: 'Gaïadra l\'Ancienne', d: 'Suit un cycle d\'attaques fixe et soigne son équipe une fois à 50 % de PV.' },
  b3: { n: 'Prismaël le Gardien', d: 'À 50 % de PV : l\'orage éclate et il accélère. Il marque une cible avant de la frapper très fort.' },
};
export const STAGES = [
  { n: 'Prairie des Œufs', w: 'clair', foes: [['feuillu', 1], ['braisillon', 1]], gold: 150, gems: 5, food: 100 },
  { n: 'Rivière Chantante', w: 'pluie', foes: [['gouttelin', 2], ['gouttelin', 2], ['feuillu', 1]], gold: 220, gems: 5, food: 150, rune: 'vie' },
  { n: 'Cratère Fumant', w: 'canicule', foes: [['braisillon', 3], ['braisillon', 3], ['pyrocorne', 2]], gold: 300, gems: 8, food: 200 },
  { n: 'Pic des Orages', w: 'orage', foes: [['etincelle', 3], ['voltigrif', 3], ['etincelle', 3]], gold: 380, gems: 8, food: 250, rune: 'force' },
  { n: 'Bois Murmurant', w: 'brume', foes: [['feuillu', 5], ['sylvecorne', 4], ['marecor', 3]], gold: 460, gems: 10, food: 300 },
  { n: 'Lagon de Cristal', w: 'blizzard', foes: [['marevoile', 5], ['gouttelin', 6], ['tempetin', 4]], gold: 560, gems: 10, food: 350, rune: 'givre' },
  { n: 'Forge du Ciel', w: 'canicule', foes: [['fulgurain', 6], ['pyrocorne', 6], ['voltigrif', 6]], gold: 680, gems: 12, food: 400 },
  { n: 'Marais des Brumes', w: 'pluie', foes: [['marecor', 7], ['tempelierre', 7], ['vaporis', 7]], gold: 820, gems: 12, food: 500, rune: 'eclat' },
  { n: 'Temple de l\'Aube', w: 'brume', foes: [['cendrelis', 8], ['tempetin', 8], ['sylvecorne', 9]], gold: 1000, gems: 15, food: 600 },
  { n: 'Cœur de Dracolia', w: 'orage', foes: [['voltigrif', 9], ['solarion', 9], ['abyssor', 8]], gold: 1500, gems: 30, food: 800, rune: 'braise', boss: 'b1' },
  // Chapitre 2 — Archipel des Brumes
  { n: 'Côte des Geysers', w: 'pluie', foes: [['thermalis', 10], ['vaporis', 10], ['gouttelin', 11]], gold: 1600, gems: 15, food: 900 },
  { n: 'Forêt d\'Automne', w: 'canicule', foes: [['automnelle', 11], ['cendrelis', 10], ['feuillu', 12]], gold: 1700, gems: 15, food: 950, rune: 'vie' },
  { n: 'Récif Électrique', w: 'orage', foes: [['voltameduse', 11], ['tempetin', 11], ['marevoile', 11]], gold: 1800, gems: 15, food: 1000 },
  { n: 'Jardin des Lotus', w: 'brume', foes: [['lotalis', 12], ['marecor', 12], ['sylvecorne', 11]], gold: 1900, gems: 16, food: 1050, rune: 'seve' },
  { n: 'Gouffre de Magma', w: 'canicule', foes: [['magmaroc', 12], ['pyrocorne', 13], ['brasevolt', 12]], gold: 2000, gems: 16, food: 1100 },
  { n: 'Lande Ronceuse', w: 'orage', foes: [['ronceclair', 13], ['tempelierre', 13], ['nimbrel', 12]], gold: 2100, gems: 17, food: 1150, rune: 'garde' },
  { n: 'Lac de Lune', w: 'blizzard', foes: [['givrelune', 13], ['marevoile', 14], ['voltameduse', 13]], gold: 2200, gems: 17, food: 1200 },
  { n: 'Serre Géante', w: 'brume', foes: [['floracine', 13], ['lotalis', 12], ['automnelle', 13]], gold: 2300, gems: 18, food: 1250, rune: 'vent' },
  { n: 'Plaine des Tonnerres', w: 'orage', foes: [['nimbrel', 14], ['brasevolt', 14], ['fulgurain', 14]], gold: 2400, gems: 18, food: 1300 },
  { n: 'Sanctuaire de Gaïadra', w: 'brume', foes: [['floracine', 14], ['gaiadra', 15], ['magmaroc', 14]], gold: 3200, gems: 35, food: 1600, rune: 'eclat', boss: 'b2' },
  // Chapitre 3 — Cime Céleste
  { n: 'Pont des Nuages', w: 'clair', foes: [['voltigrif', 15], ['givrelune', 15], ['cendrelis', 15]], gold: 2800, gems: 20, food: 1500 },
  { n: 'Mer d\'Écume', w: 'pluie', foes: [['abyssor', 15], ['thermalis', 15], ['lotalis', 15]], gold: 2950, gems: 20, food: 1550, rune: 'givre' },
  { n: 'Forge Ardente', w: 'canicule', foes: [['solarion', 15], ['magmaroc', 16], ['brasevolt', 16]], gold: 3100, gems: 21, food: 1600 },
  { n: 'Bois d\'Étoiles', w: 'brume', foes: [['aurelia', 16], ['floracine', 16], ['ronceclair', 16]], gold: 3250, gems: 21, food: 1650, rune: 'force' },
  { n: 'Glacier Chantant', w: 'blizzard', foes: [['givrelune', 17], ['celestys', 16], ['voltameduse', 17]], gold: 3400, gems: 22, food: 1700 },
  { n: 'Volcan Sacré', w: 'canicule', foes: [['gaiadra', 17], ['solarion', 17], ['automnelle', 17]], gold: 3550, gems: 22, food: 1750, rune: 'braise' },
  { n: 'Tempête Éternelle', w: 'orage', foes: [['eternyx', 17], ['nimbrel', 18], ['tempetin', 18]], gold: 3700, gems: 23, food: 1800 },
  { n: 'Abysses Lumineuses', w: 'pluie', foes: [['abyssor', 18], ['celestys', 18], ['marevoile', 18]], gold: 3850, gems: 24, food: 1850, rune: 'eclat' },
  { n: 'Seuil du Prisme', w: 'clair', foes: [['prismael', 18], ['eternyx', 18], ['aurelia', 18]], gold: 4000, gems: 25, food: 1900 },
  { n: 'Cœur Prismatique', w: 'clair', foes: [['celestys', 19], ['prismael', 19], ['eternyx', 19]], gold: 6000, gems: 60, food: 2500, rune: 'eclat', boss: 'b3' },
];

// ---------- Économie ----------
export const HABITATS = {
  feu:    { n: 'Volcan',            build: 0 },
  nature: { n: 'Bosquet ancien',    build: 0 },
  eau:    { n: 'Bassin de cristal', build: 400 },
  foudre: { n: 'Tour d\'orage',     build: 900 },
};
export const HAB_MAX = 5;
export const habSlots = l => [0, 2, 2, 3, 3, 4][l];
export const habCap = l => [0, 300, 800, 1800, 3500, 6000][l];
export const habUpCost = l => [0, 350, 900, 2000, 4200][l];
export const habMult = l => 1 + .15 * (l - 1);
export const goldPerMin = (sp, lvl) => RARITY[DRAGON[sp].r].gold * (1 + .18 * (lvl - 1));
export const MAX_LVL = 20;
// v0.5 : étoiles — au niveau max, un dragon peut s'élever à 1★, 2★ puis 3★ (niveau max +5 à chaque étoile)
export const capOf = star => MAX_LVL + 5 * (star || 0);
export const STAR_MULT = [1, 1.15, 1.32, 1.52]; // PV et attaque
export const STAR_DEF = [1, 1.08, 1.17, 1.27];
export const STAR_COST = [null, { ess: 30, gold: 5000, dup: 0 }, { ess: 70, gold: 15000, dup: 1 }, { ess: 150, gold: 40000, dup: 1 }];
export const ESS_OF = { commun: 2, rare: 5, epique: 10, legendaire: 25 };
export const feedCost = lvl => Math.round(18 * Math.pow(lvl, 1.55));
export const CROPS = [
  { id: 'baies', n: 'Baies sucrées', t: 30, cost: 25, food: 60 },
  { id: 'champi', n: 'Champignons dorés', t: 5 * 60, cost: 120, food: 400 },
  { id: 'fruit', n: 'Fruits du dragon', t: 30 * 60, cost: 450, food: 1800 },
];
export const EGG_SHOP = [
  { sp: 'braisillon', cost: 150 }, { sp: 'gouttelin', cost: 150 }, { sp: 'etincelle', cost: 200 }, { sp: 'feuillu', cost: 150 },
];
export const DAILY = [
  { gold: 300 }, { food: 300 }, { gems: 5 }, { gold: 800 }, { rune: 'vent' }, { gems: 12 }, { egg: 'rare' },
];
// ---------- Île : décorations, apparences d'habitat, extensions ----------
// Chaque décoration posée sur l'île donne +2 % d'or à tous les habitats.
export const DECOS = [
  { id: 'lanterne', n: 'Lanterne de pierre', gold: 600 }, { id: 'champis', n: 'Cercle de champignons', gold: 800 },
  { id: 'banniere', n: 'Bannière de Dracolia', gold: 900 }, { id: 'arbre', n: 'Cerisier en fleurs', gold: 1200 },
  { id: 'fontaine', n: 'Fontaine', gold: 1500 }, { id: 'arche', n: 'Arche fleurie', gold: 2000 },
  { id: 'totem', n: 'Totem des éléments', gold: 2500 }, { id: 'statue', n: 'Statue de dragon', gold: 3000 },
  { id: 'cristal', n: 'Cristal chantant', gems: 25 }, { id: 'oeufor', n: 'Œuf doré géant', gems: 40 },
  { id: 'sapin', n: 'Sapin enneigé', event: 1 }, { id: 'bonhomme', n: 'Bonhomme de neige', event: 1 }, { id: 'trophee', n: 'Trophée de la Tour', event: 1 },
];
export const DECO_BONUS = .02;
export const SKINS = [
  { id: 'classique', n: 'Classique', d: 'L\'apparence d\'origine.' },
  { id: 'nocturne', n: 'Nocturne', gold: 3000, d: 'Ambiance de nuit et lucioles.' },
  { id: 'dore', n: 'Doré', gold: 6000, d: 'Reflets d\'or et paillettes.' },
  { id: 'cristal', n: 'Cristal', gems: 60, d: 'Taillé dans le cristal, scintillant.' },
];
export const EXPANSIONS = {
  jardins: { n: 'Îlot des Jardins', d: '+2 parcelles à la Ferme et +3 emplacements de décoration.', gold: 5000, lvl: 6 },
  sanctuaire: { n: 'Îlot du Sanctuaire', d: '+1 place de dragon dans chaque habitat.', gold: 20000, gems: 80, lvl: 12 },
};
export const xpNeed = l => Math.round(60 * Math.pow(l, 1.5));
