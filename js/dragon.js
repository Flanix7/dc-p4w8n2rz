// DRACOLIA — dragons : sprites illustrés originaux (img/dr/<espèce>.webp, voir CREDITS.md)
// enveloppés dans un SVG avec ombre, aura des légendaires et animations d'attente en code.
import { DRAGON } from './data.js';
let UID = 0;
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
};
// morphologie par espèce
export const BODY = { braisillon: 'sit', gouttelin: 'sit', etincelle: 'sit', feuillu: 'sit', pyrocorne: 'quad', cendrelis: 'quad', eternyx: 'quad',
  marevoile: 'serpent', tempetin: 'serpent', abyssor: 'serpent', voltigrif: 'wyvern', fulgurain: 'wyvern', solarion: 'wyvern',
  sylvecorne: 'stocky', marecor: 'stocky', vaporis: 'crest', tempelierre: 'crest', aurelia: 'crest',
  magmaroc: 'stocky', givrelune: 'wyvern', nimbrel: 'serpent', floracine: 'quad', thermalis: 'stocky', brasevolt: 'quad', automnelle: 'crest', voltameduse: 'serpent', lotalis: 'crest', ronceclair: 'stocky', gaiadra: 'quad', celestys: 'wyvern', prismael: 'sit', givrenoel: 'sit' };

// v0.3 : sprites illustrés (art original, img/dr/*.webp) + animations en code par-dessus
// v0.5 : 3 stades d'évolution (bébé < niv. 7, ado < niv. 15, adulte = art img/dra/*.webp),
//        auras d'étoiles (1★ bronze, 2★ argent + lueur, 3★ or + rayons, particules et diadème), variantes chromatiques.
const RSCALE = { commun: .8, rare: .9, epique: .93, legendaire: 1 };
const FLOAT = { serpent: 1 };
export const stageOf = lvl => (lvl >= 15 ? 2 : lvl >= 7 ? 1 : 0);
export const STAGE_N = ['Bébé', 'Ado', 'Adulte'];
const HAS_ADULT = new Set(['braisillon', 'pyrocorne', 'gouttelin', 'marevoile', 'etincelle', 'voltigrif', 'feuillu', 'sylvecorne', 'vaporis', 'fulgurain', 'cendrelis', 'tempetin', 'marecor', 'tempelierre', 'magmaroc', 'givrelune', 'nimbrel', 'floracine', 'thermalis', 'brasevolt', 'automnelle', 'voltameduse', 'lotalis', 'ronceclair', 'solarion', 'abyssor', 'aurelia', 'eternyx', 'gaiadra', 'celestys', 'prismael']);
const STAR_C = [null, ['#E8A060', '#A0522D', '#FFD0A0'], ['#F4F8FF', '#9AA8C0', '#FFFFFF'], ['#FFE27A', '#D49A00', '#FFF6C4']];
export const chromaHue = sp => 90 + ([...sp].reduce((a, c) => a + c.charCodeAt(0), 0) * 37) % 180;
export function starChip(n, cls = '') { return n ? `<span class="stchip s${n} ${cls}">${'★'.repeat(n)}</span>` : ''; }
// d = dragon du joueur (ou {sp, lvl, star, chroma})
export const drawD = (d, opt = {}) => dragonSVG(d.sp, { ...opt, lvl: d.lvl, star: d.star || 0, chroma: d.chroma });
export function dragonSVG(spId, opt = {}) {
  const sp = DRAGON[spId]; if (!sp) return ''; const u = 'k' + (UID++); const t = BODY[spId] || 'sit';
  const stg = opt.lvl == null ? 1 : stageOf(opt.lvl); const star = opt.star || 0;
  const base = RSCALE[sp.r] || .85; const k = stg === 0 ? base * .68 : stg === 2 ? Math.min(1, base * 1.12) : base;
  const w = 200 * k, x = (200 - w) / 2, y = 196 - w;
  const src = stg === 2 && HAS_ADULT.has(spId) ? `img/dra/${spId}.webp` : `img/dr/${spId}.webp`;
  const dl = (UID * .37 % 3).toFixed(2);
  const L = sp.look; const glow = { feu: '#FF9A3A', eau: '#6AD8FF', foudre: '#C890FF', nature: '#9BE05A' }[sp.els[0]];
  const aura = sp.legend ? `<g class="dr-aura"><circle cx="100" cy="112" r="96" fill="url(#${u}au)"/><g class="dr-rays" style="transform-origin:100px 112px">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M100 112 L${100 + Math.cos(a) * 100} ${112 + Math.sin(a) * 100} L${100 + Math.cos(a + .13) * 100} ${112 + Math.sin(a + .13) * 100}Z" fill="${L.c4}" opacity=".22"/>`; }).join('')}</g>
  ${[[30, 60], [170, 70], [40, 150], [165, 140], [100, 24]].map(([a, b], i) => `<path d="M${a} ${b - 6} l1.8 4.2 4.5 .4-3.4 3 1 4.5-3.9-2.4-3.9 2.4 1-4.5-3.4-3 4.5-.4z" fill="#FFF6C4" class="dr-tw" style="animation-delay:${i * .35}s"/>`).join('')}</g>` : '';
  // --- auras d'étoiles ---
  let sAura = '', sTop = '', sDefs = '', bodyF = '';
  if (star) {
    const [c1, c2, c3] = STAR_C[star]; const cy = 196 - w * .45;
    sDefs = `<radialGradient id="${u}sa"><stop offset="0" stop-color="${c3}" stop-opacity="${.35 + star * .12}"/><stop offset=".55" stop-color="${c1}" stop-opacity="${.18 + star * .06}"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
    sAura = `<g class="st-aura s${star}"><ellipse cx="100" cy="${cy}" rx="${w * .62}" ry="${w * .58}" fill="url(#${u}sa)" class="st-pulse"/>
      <ellipse cx="100" cy="193" rx="${w * .42}" ry="${w * .09}" fill="none" stroke="${c1}" stroke-width="${star + 2.5}" opacity=".95" class="st-ring"/>
      ${star >= 2 ? `<ellipse cx="100" cy="193" rx="${w * .5}" ry="${w * .11}" fill="none" stroke="${c3}" stroke-width="1.5" stroke-dasharray="6 5" opacity=".8" class="st-ring2"/>` : ''}
      ${star >= 3 ? `<g class="st-rays" style="transform-origin:100px ${cy}px">${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = w * .7; return `<path d="M100 ${cy} L${100 + Math.cos(a) * r} ${cy + Math.sin(a) * r} L${100 + Math.cos(a + .16) * r} ${cy + Math.sin(a + .16) * r}Z" fill="${c1}" opacity=".28"/>`; }).join('')}</g>` : ''}</g>`;
    if (star >= 2) { sDefs += `<filter id="${u}gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="${star === 3 ? 6 : 4}" result="b"/><feFlood flood-color="${star === 3 ? '#FFD23F' : '#E8F0FF'}" flood-opacity="${star === 3 ? .95 : .85}"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`; bodyF = `filter="url(#${u}gl)"`; }
    if (star >= 3) sTop = `<g class="st-parts">${[[28, 150], [172, 140], [40, 70], [160, 64], [100, 30], [62, 110], [140, 104]].map(([a, b], i) => `<path d="M${a} ${b - 7} l2 5 5.4 .5-4 3.6 1.2 5.4-4.6-2.9-4.6 2.9 1.2-5.4-4-3.6 5.4-.5z" fill="${i % 2 ? '#FFF6C4' : '#FFD23F'}" class="st-sp" style="animation-delay:${i * .3}s"/>`).join('')}</g>
      <g class="st-crown" transform="translate(100 ${Math.max(14, y + 4)})"><path d="M-15 6 L-15 -5 L-8 1 L0 -10 L8 1 L15 -5 L15 6 Z" fill="#FFD23F" stroke="#8A5A00" stroke-width="1.6" stroke-linejoin="round"/><circle cx="0" cy="-1" r="2.6" fill="#FF4FA0"/><circle cx="-9" cy="2" r="1.6" fill="#3BA3FF"/><circle cx="9" cy="2" r="1.6" fill="#4CC94A"/></g>`;
  }
  const chroma = opt.chroma ? `<filter id="${u}ch"><feColorMatrix type="hueRotate" values="${chromaHue(spId)}"/><feColorMatrix type="saturate" values="1.25"/></filter>` : '';
  const shell = stg === 0 ? `<g class="dr-shell"><path d="M${100 - w * .42} 192 q${w * .1} -${w * .2} ${w * .2} -${w * .05} l${w * .08} -${w * .1} l${w * .07} ${w * .09} l${w * .09} -${w * .08} l${w * .06} ${w * .1} q${w * .1} -${w * .1} ${w * .2} ${w * .04} z" fill="#FFF8E8" stroke="#C8B48A" stroke-width="1.4" opacity=".95"/></g>` : '';
  return `<svg class="drg spr t-${t} r-${sp.r} stg${stg} ${star ? 'star' + star : ''} ${opt.chroma ? 'chroma' : ''}" viewBox="0 0 200 200" ${opt.size ? `width="${opt.size}" height="${opt.size}"` : ''} style="--dl:-${dl}s" aria-label="${sp.n}"><defs>
  <radialGradient id="${u}au"><stop offset="0" stop-color="${L.c4}" stop-opacity=".55"/><stop offset=".6" stop-color="${glow}" stop-opacity=".18"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}sh"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>${sDefs}${chroma}</defs>
  ${aura}${sAura}<ellipse class="dr-shadow" cx="100" cy="194" rx="${58 * k}" ry="${9 * k}" fill="url(#${u}sh)"/>
  <g ${opt.flip ? 'transform="translate(200 0) scale(-1 1)"' : ''}><g class="dr-body ${FLOAT[t] ? 'dr-float' : 'dr-breath'}" ${bodyF}><image href="${src}" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMax meet" ${chroma ? `filter="url(#${u}ch)"` : ''}/></g>${shell}</g>${sTop}</svg>`;
}
