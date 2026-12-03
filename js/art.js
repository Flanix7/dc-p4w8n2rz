// DRACOLIA — tout le dessin est fait en code (SVG). Aucun asset externe.
import { DRAGON, ELEMENTS } from './data.js';
let UID = 0;
const shade = (hex, k) => { // k<0 assombrit, k>0 éclaircit
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
};

// Icônes d'élément (petits médaillons)
export function elIcon(el, s = 22) {
  const E = ELEMENTS[el]; const id = 'ei' + (UID++);
  const glyph = {
    feu: '<path d="M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.6 1.6-3.4-.1 1.4.4 2.3 1.2 2.6C10 8 11 6 12 3z" fill="#FFF3C4"/>',
    eau: '<path d="M12 3.5C9.5 7.5 7.5 9.8 7.5 12.6a4.5 4.5 0 0 0 9 0c0-2.8-2-5.1-4.5-9.1z" fill="#E6F8FF"/>',
    foudre: '<path d="M13.6 2.8 7.5 13h4l-1.4 8.2L16.6 10.6h-4.1z" fill="#FFF3A0"/>',
    nature: '<path d="M6.5 17.5C6 10 11 5.5 18 5.5c.3 7.4-4.4 12-11.5 12z" fill="#E9FFC8"/><path d="M7 17.2 14 10" stroke="#2E7D32" stroke-width="1.3"/>',
  }[el];
  return `<svg class="eli" width="${s}" height="${s}" viewBox="0 0 24 24"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${E.l}"/><stop offset=".45" stop-color="${E.c}"/><stop offset="1" stop-color="${E.d}"/></radialGradient></defs><circle cx="12" cy="12" r="11" fill="${id ? `url(#${id})` : E.c}" stroke="#3B2A12" stroke-width="1.2"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="#FFD86B" stroke-width="1"/>${glyph}</svg>`;
}

export const ICON = {
  gold: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#E8A317" stroke="#7A4B06" stroke-width="1.3"/><circle cx="12" cy="12" r="8" fill="#FFD24A"/><path d="M8 7.5a6 6 0 0 1 7-1" stroke="#FFF6C4" stroke-width="1.6" fill="none" stroke-linecap="round"/><text x="12" y="16.3" font-size="11" font-weight="800" text-anchor="middle" fill="#A86A08" font-family="Fredoka,sans-serif">D</text></svg>`,
  gem: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 13L2 9z" fill="#B44CFF" stroke="#4A1080" stroke-width="1.2"/><path d="M2 9h20M6 3l3 6 3-6 3 6 3-6M9 9l3 13 3-13" stroke="#E7B8FF" stroke-width=".9" fill="none"/><path d="M6.5 4.5 5 8" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  food: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M14.5 3.5c4 0 6.5 3 6 6.6-.5 4-4.4 6.6-8.4 6.2l-3.2 3.2a2 2 0 1 1-2.8-2.8l-.6-.6a2 2 0 1 1 2.8-2.8l3.3-3.3c-.6-3.8 1.4-6.5 2.9-6.5z" fill="#E34A3A" stroke="#6E1610" stroke-width="1.2"/><ellipse cx="15.5" cy="8.5" rx="3" ry="2" fill="#FF9C86" opacity=".8"/><circle cx="6" cy="18" r="1" fill="#FFF1E0"/></svg>`,
  star: (s, on = true) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="${on ? '#FFD23F' : '#5A6478'}" stroke="${on ? '#9A5A00' : '#2A3040'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  clock: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#3B2A12" stroke-width="2"/><path d="M12 7v5l3 2" stroke="#3B2A12" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  lock: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2.5" fill="#FFC83D" stroke="#6A4300" stroke-width="1.4"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="#6A4300" stroke-width="2" fill="none"/></svg>`,
  gear: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.2 5-1.8-.4a6.8 6.8 0 0 1-.7 1.7l1 1.6-1.9 1.9-1.6-1a6.8 6.8 0 0 1-1.7.7l-.4 1.8h-2.7l-.4-1.8a6.8 6.8 0 0 1-1.7-.7l-1.6 1-1.9-1.9 1-1.6a6.8 6.8 0 0 1-.7-1.7l-1.8-.4v-2.7l1.8-.4c.2-.6.4-1.2.7-1.7l-1-1.6 1.9-1.9 1.6 1c.5-.3 1.1-.5 1.7-.7l.4-1.8h2.7l.4 1.8c.6.2 1.2.4 1.7.7l1.6-1 1.9 1.9-1 1.6c.3.5.5 1.1.7 1.7l1.8.4z" fill="#E8EEF8" stroke="#2A3550" stroke-width="1.2"/></svg>`,
  friends: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="8.5" cy="8" r="3.6" fill="#FFD9A8" stroke="#5A3410" stroke-width="1.2"/><circle cx="16.5" cy="9" r="3" fill="#FFD9A8" stroke="#5A3410" stroke-width="1.2"/><path d="M2 20c0-4 3-6.4 6.5-6.4S15 16 15 20z" fill="#3BA3FF" stroke="#123E7A" stroke-width="1.2"/><path d="M13.5 14.5c.9-.6 2-1 3-1 3 0 5.5 2 5.5 5.5h-6" fill="#4CC94A" stroke="#1E5A20" stroke-width="1.2"/></svg>`,
  sound: (s, on) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#E8EEF8" stroke="#2A3550" stroke-width="1.2" stroke-linejoin="round"/>${on ? '<path d="M15 8.5a5 5 0 0 1 0 7M17.5 6a8.5 8.5 0 0 1 0 12" stroke="#E8EEF8" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="m15 9 6 6m0-6-6 6" stroke="#FF6A6A" stroke-width="2.2" stroke-linecap="round"/>'}</svg>`,
  gift: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="2" fill="#FF5A7A" stroke="#7A1030" stroke-width="1.2"/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#FF7A94" stroke="#7A1030" stroke-width="1.2"/><path d="M12 7v14" stroke="#FFD23F" stroke-width="3"/><path d="M12 7c-2-4-6-4-6-1.5S10 7 12 7zm0 0c2-4 6-4 6-1.5S14 7 12 7z" fill="#FFD23F" stroke="#8A5A00" stroke-width="1"/></svg>`,
  shield: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" fill="#7FD8FF" stroke="#124A7A" stroke-width="1.4"/></svg>`,
  bolt: s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M14 2 5 14h6l-2 8 10-13h-6z" fill="#FFD23F" stroke="#7A5200" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
};

export function runeSVG(rune, s = 40) {
  const id = 'rn' + (UID++);
  return `<svg width="${s}" height="${s}" viewBox="0 0 40 40"><defs><radialGradient id="${id}" cx=".35" cy=".3"><stop offset="0" stop-color="${shade(rune.c, .6)}"/><stop offset="1" stop-color="${shade(rune.c, -.35)}"/></radialGradient></defs><path d="M20 2 36 12v16L20 38 4 28V12z" fill="url(#${id})" stroke="#2A1A08" stroke-width="2"/><path d="M20 6 32 14v12L20 34 8 26V14z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/><path d="M14 13 20 27 26 13M16 19h8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></svg>`;
}

export { dragonSVG, BODY } from './dragon.js';

// ---------- Œuf ----------
export function eggSVG(spId, opt = {}) {
  const u = 'e' + (UID++); const myst = !spId; const L = myst ? null : DRAGON[spId].look;
  const a = myst ? (opt.c || '#FFC93D') : L.c1, b = myst ? shade(opt.c || '#FFC93D', -.45) : L.c2, sp = myst ? '#FFF1A8' : L.c4;
  const crack = opt.crack ? `<path d="M30 52 l8 6 6-8 7 7 6-6 8 6 5-5" stroke="#3A2408" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` : '';
  return `<svg class="egg" viewBox="0 0 100 120" ${opt.size ? `width="${opt.size}" height="${opt.size * 1.2}"` : ''}><defs><radialGradient id="${u}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="${shade(a, .6)}"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
  <ellipse cx="50" cy="112" rx="30" ry="6" fill="rgba(0,0,0,.25)"/>
  <path d="M50 6 C74 6 90 44 90 72 C90 96 72 112 50 112 C28 112 10 96 10 72 C10 44 26 6 50 6Z" fill="url(#${u})" stroke="${shade(b, -.4)}" stroke-width="3"/>
  ${myst ? `<text x="50" y="84" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="52" fill="#5A3A0A" opacity=".85">?</text>` : `<path d="M22 60 C30 52 38 64 46 56 C54 48 62 62 70 54 C76 50 82 56 86 60" stroke="${sp}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="34" cy="86" r="6" fill="${sp}" opacity=".85"/><circle cx="64" cy="92" r="4.5" fill="${sp}" opacity=".85"/><circle cx="70" cy="34" r="4" fill="${sp}" opacity=".7"/>`}
  ${crack}
  <ellipse cx="34" cy="34" rx="8" ry="13" transform="rotate(25 34 34)" fill="#fff" opacity=".55"/></svg>`;
}

export { islandBG, habitatSVG, nestSVG, arenaBG, pedestal, skillIcon } from './scene.js';
export { shade } from './dragon.js';
