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
  magmaroc: 'stocky', givrelune: 'wyvern', nimbrel: 'serpent', floracine: 'quad', thermalis: 'stocky', brasevolt: 'quad', automnelle: 'crest', voltameduse: 'serpent', lotalis: 'crest', ronceclair: 'stocky', gaiadra: 'quad', celestys: 'wyvern', prismael: 'sit' };

// v0.3 : sprites illustrés (art original, img/dr/*.webp) + animations en code par-dessus
const RSCALE = { commun: .8, rare: .9, epique: .93, legendaire: 1 };
const FLOAT = { serpent: 1 };
export function dragonSVG(spId, opt = {}) {
  const sp = DRAGON[spId]; if (!sp) return ''; const u = 'k' + (UID++); const t = BODY[spId] || 'sit';
  const k = RSCALE[sp.r] || .85, w = 200 * k, x = (200 - w) / 2, y = 196 - w;
  const dl = (UID * .37 % 3).toFixed(2);
  const L = sp.look; const glow = { feu: '#FF9A3A', eau: '#6AD8FF', foudre: '#C890FF', nature: '#9BE05A' }[sp.els[0]];
  const aura = sp.legend ? `<g class="dr-aura"><circle cx="100" cy="112" r="96" fill="url(#${u}au)"/><g class="dr-rays" style="transform-origin:100px 112px">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M100 112 L${100 + Math.cos(a) * 100} ${112 + Math.sin(a) * 100} L${100 + Math.cos(a + .13) * 100} ${112 + Math.sin(a + .13) * 100}Z" fill="${L.c4}" opacity=".22"/>`; }).join('')}</g>
  ${[[30, 60], [170, 70], [40, 150], [165, 140], [100, 24]].map(([a, b], i) => `<path d="M${a} ${b - 6} l1.8 4.2 4.5 .4-3.4 3 1 4.5-3.9-2.4-3.9 2.4 1-4.5-3.4-3 4.5-.4z" fill="#FFF6C4" class="dr-tw" style="animation-delay:${i * .35}s"/>`).join('')}</g>` : '';
  return `<svg class="drg spr t-${t} r-${sp.r}" viewBox="0 0 200 200" ${opt.size ? `width="${opt.size}" height="${opt.size}"` : ''} style="--dl:-${dl}s" aria-label="${sp.n}"><defs>
  <radialGradient id="${u}au"><stop offset="0" stop-color="${L.c4}" stop-opacity=".55"/><stop offset=".6" stop-color="${glow}" stop-opacity=".18"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}sh"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  ${aura}<ellipse class="dr-shadow" cx="100" cy="194" rx="${58 * k}" ry="${9 * k}" fill="url(#${u}sh)"/>
  <g ${opt.flip ? 'transform="translate(200 0) scale(-1 1)"' : ''}><g class="dr-body ${FLOAT[t] ? 'dr-float' : 'dr-breath'}"><image href="img/dr/${spId}.webp" x="${x}" y="${y}" width="${w}" height="${w}" preserveAspectRatio="xMidYMax meet"/></g></g></svg>`;
}
