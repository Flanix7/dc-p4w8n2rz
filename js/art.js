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

// ---------- Dragon ----------
// Pose 3/4 assise, tête chibi, contours épais, dégradés brillants.
export function dragonSVG(spId, opt = {}) {
  const sp = DRAGON[spId]; const L = sp.look; const u = 'd' + (UID++);
  const c1 = L.c1, c2 = L.c2, c3 = L.c3, c4 = L.c4; const ol = shade(c2, -.45);
  const decos = Array.isArray(L.deco) ? L.deco : [L.deco];
  const flip = opt.flip ? ' transform="translate(200,0) scale(-1,1)"' : '';
  const W = L.wing || 1;
  const stroke = `stroke="${ol}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const thin = `stroke="${ol}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  // horns
  const horns = [
    // 0 : cornes courbées vers l'arrière
    `<path d="M92 44 C84 26 72 18 60 16 C70 24 76 34 80 50Z" fill="url(#${u}h)" ${thin}/><path d="M122 40 C126 22 136 12 150 8 C142 18 138 30 134 46Z" fill="url(#${u}h)" ${thin}/>`,
    // 1 : cornes droites pointues
    `<path d="M94 44 L88 14 L104 40Z" fill="url(#${u}h)" ${thin}/><path d="M120 40 L132 10 L132 44Z" fill="url(#${u}h)" ${thin}/>`,
    // 2 : grandes cornes de bélier
    `<path d="M90 46 C70 40 58 22 70 10 C80 2 96 8 92 20 C88 14 78 14 78 22 C80 32 92 34 98 42Z" fill="url(#${u}h)" ${thin}/><path d="M124 40 C142 30 150 12 140 4 C130 -2 118 6 124 16 C126 10 134 10 134 17 C134 26 124 30 118 38Z" fill="url(#${u}h)" ${thin}/>`,
  ][L.horn || 0];
  // spikes on back
  let spikes = ''; const n = L.spikes || 4;
  for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1); const x = 80 - t * 14, y = 92 + t * 60; const s = 13 - t * 4; spikes += `<path d="M${x + 6} ${y - 4} L${x - s} ${y - s * .3} L${x + 4} ${y + 9}Z" fill="${c4}" ${thin}/>`; }
  // tail tip deco
  const tip = { feu: `<path d="M24 150 C10 140 14 122 22 116 C22 126 30 128 30 120 C38 128 40 142 30 152Z" fill="url(#${u}fl)" ${thin}/><path d="M25 146 C20 140 22 132 25 129 C28 135 32 138 29 146Z" fill="#FFF2A0"/>`,
    eau: `<path d="M30 146 C14 150 6 140 8 128 C16 136 24 134 30 128 C30 136 34 142 30 146Z" fill="${c4}" ${thin}/><path d="M30 146 C18 158 22 168 30 170 C30 160 36 156 38 150Z" fill="${shade(c4, -.15)}" ${thin}/>`,
    foudre: `<path d="M34 148 L14 132 L26 132 L12 112 L36 132 L26 132 L40 146Z" fill="#FFE04A" ${thin}/>`,
    nature: `<path d="M30 148 C12 150 4 136 8 120 C22 124 30 134 30 148Z" fill="#7EDB4A" ${thin}/><path d="M29 147 C20 140 15 132 11 124" stroke="#2E7D32" stroke-width="1.6" fill="none"/><path d="M32 148 C30 162 38 170 50 168 C48 158 42 150 32 148Z" fill="#5BC94E" ${thin}/>` }[decos[0]];
  // head deco
  const headDeco = {
    feu: `<path d="M106 34 C100 22 106 14 112 8 C112 16 120 16 118 24 C124 20 126 26 124 34Z" fill="url(#${u}fl)" ${thin}/>`,
    eau: `<path d="M138 62 C154 56 162 62 164 72 C154 68 146 70 140 74Z" fill="${c4}" ${thin}/><path d="M80 60 C66 54 60 60 58 68 C66 66 74 68 80 72Z" fill="${c4}" ${thin}/>`,
    foudre: `<path d="M106 36 L102 22 L110 26 L108 12 L118 30 L110 28 L114 38Z" fill="#FFE04A" ${thin}/>`,
    nature: `<g transform="translate(108 30)"><circle r="5" cx="-6" cy="0" fill="#FF8FC8" ${thin}/><circle r="5" cx="6" cy="0" fill="#FF8FC8" ${thin}/><circle r="5" cx="0" cy="-6" fill="#FFA8D6" ${thin}/><circle r="5" cx="0" cy="6" fill="#FF8FC8" ${thin}/><circle r="3.5" fill="#FFE04A" ${thin}/></g>`,
  }[decos[1] || decos[0]];
  const crown = L.crown ? `<path d="M96 30 L100 16 L108 26 L114 12 L120 26 L128 16 L130 32 Z" fill="url(#${u}g)" ${thin}/><circle cx="114" cy="22" r="2.6" fill="#FF3D7F" stroke="${ol}" stroke-width="1"/>` : '';
  const stars = L.stars ? [[70, 110], [92, 140], [118, 128], [60, 90], [130, 150]].map(([x, y]) => `<path d="M${x} ${y - 4} l1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3z" fill="#FFF6C4" opacity=".9"/>`).join('') : '';
  const aura = sp.legend ? `<circle cx="100" cy="100" r="96" fill="url(#${u}au)" class="aura"/>` : '';
  const wingPath = (s) => `M86 96 C70 ${70 - 30 * s} ${44 - 20 * s} ${44 - 34 * s} ${14 - 10 * s} ${52 - 30 * s} C30 ${64 - 18 * s} 26 ${74 - 10 * s} ${18 - 6 * s} ${92 - 6 * s} C34 88 40 96 36 108 C50 100 58 104 58 116 C68 106 78 108 86 112Z`;
  const fwing = (s) => `M132 92 C146 ${62 - 28 * s} ${168 + 6 * s} ${40 - 30 * s} ${190 + 4 * s} ${46 - 26 * s} C182 ${60 - 14 * s} 186 ${70 - 8 * s} ${194 + 2 * s} ${84 - 4 * s} C180 84 176 92 180 104 C168 96 160 100 160 112 C152 104 142 104 134 110Z`;
  return `<svg class="drg" viewBox="0 0 200 200" ${opt.size ? `width="${opt.size}" height="${opt.size}"` : ''} aria-label="${sp.n}"><defs>
  <radialGradient id="${u}b" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c1, .45)}"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${shade(c2, -.05)}"/></radialGradient>
  <radialGradient id="${u}be" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c3, .55)}"/><stop offset="1" stop-color="${shade(c3, -.18)}"/></radialGradient>
  <linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c4, .35)}"/><stop offset="1" stop-color="${shade(c4, -.3)}"/></linearGradient>
  <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(L.horn === 2 ? c4 : c3, .5)}"/><stop offset="1" stop-color="${shade(L.horn === 2 ? c4 : c3, -.35)}"/></linearGradient>
  <linearGradient id="${u}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF3A10"/><stop offset=".6" stop-color="#FF9A1E"/><stop offset="1" stop-color="#FFE45C"/></linearGradient>
  <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4A8"/><stop offset="1" stop-color="#E89A10"/></linearGradient>
  <radialGradient id="${u}au"><stop offset=".35" stop-color="${shade(c4, .3)}" stop-opacity=".55"/><stop offset="1" stop-color="${c4}" stop-opacity="0"/></radialGradient>
  </defs><g${flip}>
  ${aura}
  <ellipse cx="102" cy="186" rx="58" ry="9" fill="rgba(0,0,0,.22)"/>
  <!-- aile arrière -->
  <path d="${wingPath(W)}" fill="url(#${u}w)" ${stroke} opacity=".95"/>
  <path d="M86 98 C66 80 44 64 ${22 - 6 * W} ${92 - 6 * W} M86 100 C70 92 56 92 36 108 M86 104 C76 100 66 104 58 116" stroke="${shade(c2, -.2)}" stroke-width="2" fill="none" opacity=".55"/>
  <!-- queue -->
  <path d="M80 160 C60 172 40 170 30 150 C26 142 28 132 34 128 C34 140 44 154 62 152 C70 150 76 146 82 142Z" fill="url(#${u}b)" ${stroke}/>
  ${tip}
  ${spikes}
  <!-- corps -->
  <path d="M76 98 C66 118 64 150 76 170 C88 186 124 186 136 170 C148 150 142 116 128 96 C118 82 88 82 76 98Z" fill="url(#${u}b)" ${stroke}/>
  <path d="M90 108 C84 126 86 156 98 174 C112 178 126 170 130 150 C132 130 126 112 118 102 C108 98 96 100 90 108Z" fill="url(#${u}be)" stroke="${shade(c3, -.4)}" stroke-width="1.6"/>
  <path d="M92 124 h34 M90 138 h40 M92 152 h38 M96 165 h30" stroke="${shade(c3, -.32)}" stroke-width="1.6" fill="none" opacity=".7"/>
  <!-- pattes arrière -->
  <path d="M72 168 C62 168 58 182 66 188 C78 192 92 190 94 182 C94 172 84 164 72 168Z" fill="url(#${u}b)" ${stroke}/>
  <path d="M68 188 l-3 3 M76 190 l-1 4 M84 189 l1 4" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M130 166 C142 164 150 176 146 186 C138 192 122 192 118 184 C114 176 120 168 130 166Z" fill="url(#${u}b)" ${stroke}/>
  <path d="M126 190 l-1 4 M134 190 l1 4 M142 188 l3 3" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>
  <!-- bras -->
  <path d="M96 120 C88 130 88 146 96 152 C102 156 108 150 106 144 C104 136 106 128 104 122Z" fill="url(#${u}b)" ${thin}/>
  <path d="M124 118 C134 126 136 142 130 150 C124 156 116 150 118 144 C120 136 116 128 118 122Z" fill="url(#${u}b)" ${thin}/>
  <!-- aile avant -->
  <path d="${fwing(W)}" fill="url(#${u}w)" ${stroke}/>
  <path d="M134 94 C150 76 166 60 ${190 + 4 * W} ${46 - 26 * W} M136 100 C152 92 170 88 ${194 + 2 * W} ${84 - 4 * W} M136 106 C146 102 154 104 160 112" stroke="${shade(c2, -.2)}" stroke-width="2" fill="none" opacity=".55"/>
  <!-- cou + tête -->
  <path d="M92 98 C90 84 96 74 106 72 C118 72 126 82 124 98Z" fill="url(#${u}b)" ${stroke}/>
  ${horns}
  <path d="M74 64 C72 42 90 30 110 30 C132 30 148 42 148 60 C150 66 160 70 162 80 C164 94 150 102 134 102 C120 104 104 104 92 100 C80 94 74 80 74 64Z" fill="url(#${u}b)" ${stroke}/>
  ${headDeco || ''}${crown}
  <!-- museau -->
  <path d="M120 78 C132 72 156 72 162 82 C164 94 150 100 134 100 C124 100 116 94 116 88 C116 84 117 80 120 78Z" fill="url(#${u}be)" stroke="${shade(c3, -.4)}" stroke-width="1.6"/>
  <ellipse cx="148" cy="80" rx="2.4" ry="1.6" fill="${ol}"/><ellipse cx="157" cy="81" rx="2" ry="1.4" fill="${ol}"/>
  <path d="M124 92 C134 98 148 96 156 90" stroke="${ol}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M136 95 l2 4 2-3.6" fill="#fff" stroke="${ol}" stroke-width="1"/>
  <!-- joues -->
  <ellipse cx="96" cy="84" rx="7" ry="4" fill="#FF7A8A" opacity=".45"/>
  <!-- yeux -->
  <ellipse cx="100" cy="62" rx="13" ry="15" fill="#fff" ${thin}/>
  <ellipse cx="103" cy="64" rx="8.5" ry="10.5" fill="${opt.eye || (decos[0] === 'foudre' ? '#FFB21E' : decos[0] === 'eau' ? '#1E6FD8' : decos[0] === 'nature' ? '#3A8A2A' : '#C2410C')}"/>
  <ellipse cx="104" cy="66" rx="4.6" ry="6.4" fill="#120A08"/>
  <circle cx="100" cy="59" r="3.4" fill="#fff"/><circle cx="107" cy="71" r="1.6" fill="#fff"/>
  <ellipse cx="128" cy="60" rx="9" ry="12" fill="#fff" ${thin}/>
  <ellipse cx="130" cy="62" rx="6" ry="8.4" fill="${opt.eye || (decos[0] === 'foudre' ? '#FFB21E' : decos[0] === 'eau' ? '#1E6FD8' : decos[0] === 'nature' ? '#3A8A2A' : '#C2410C')}"/>
  <ellipse cx="131" cy="63.5" rx="3.4" ry="5" fill="#120A08"/>
  <circle cx="128" cy="57.5" r="2.6" fill="#fff"/>
  <path d="M86 46 C92 42 100 42 106 46 M120 44 C126 41 132 42 136 46" stroke="${ol}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <!-- brillance -->
  <path d="M84 50 C86 40 96 34 106 34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>
  <path d="M80 112 C78 124 78 136 80 144" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".35"/>
  ${stars}
  </g></svg>`;
}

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

// ---------- Île ----------
// Fond de l'île : ciel, îlots lointains, roche, herbe, chemin, cascades.
export function islandBG() {
  const isl = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-40 0 C-30 -8 30 -8 40 0 C30 10 20 30 0 46 C-20 30 -30 10 -40 0Z" fill="#8A6A4A"/><path d="M-42 0 C-30 -10 30 -10 42 0 C30 6 -30 6 -42 0Z" fill="#6BCB5A"/></g>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" class="cloud"><ellipse cx="0" cy="0" rx="40" ry="16" fill="#fff"/><ellipse cx="-20" cy="-8" rx="22" ry="16" fill="#fff"/><ellipse cx="14" cy="-14" rx="24" ry="20" fill="#fff"/><ellipse cx="0" cy="6" rx="44" ry="8" fill="#DDEEFF"/></g>`;
  return `<svg class="isl-bg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E8BEA"/><stop offset=".55" stop-color="#7CC6FF"/><stop offset="1" stop-color="#CDEBFF"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#FFFBE0"/><stop offset=".4" stop-color="#FFF1A0"/><stop offset="1" stop-color="#FFF1A0" stop-opacity="0"/></radialGradient>
  <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A7350"/><stop offset="1" stop-color="#4A3020"/></linearGradient>
  <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EE06A"/><stop offset="1" stop-color="#3FA03A"/></linearGradient>
  <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6F8FF"/><stop offset="1" stop-color="#7FD0FF" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="390" height="844" fill="url(#sky)"/>
  <circle cx="320" cy="80" r="70" fill="url(#sun)"/>
  ${cloud(50, 120, .9)}${cloud(300, 210, .7)}${cloud(200, 60, .5)}${cloud(-10, 520, .8)}${cloud(380, 600, .9)}
  ${isl(200, 250, .55, .55)}${isl(330, 330, .35, .45)}${isl(40, 700, .5, .5)}${isl(350, 760, .45, .45)}
  <!-- grande île -->
  <path d="M10 330 C10 300 380 300 380 330 L384 640 C370 700 300 720 260 760 C230 800 200 830 190 844 C170 810 140 790 120 760 C80 720 20 700 6 640Z" fill="url(#rock)"/>
  <path d="M30 650 C50 700 90 720 120 740 M360 650 C340 700 300 720 270 740" stroke="#3A2416" stroke-width="3" fill="none" opacity=".5"/>
  <path d="M0 330 C20 290 370 290 390 330 L390 630 C350 660 300 670 195 672 C90 670 40 660 0 630Z" fill="url(#grass)"/>
  <path d="M0 600 C40 640 120 660 195 662 C270 660 350 640 390 600 L390 640 C350 680 260 690 195 690 C130 690 40 680 0 640Z" fill="#5A3A22"/>
  <path d="M195 470 C186 520 210 560 196 600 C186 630 200 650 196 672" stroke="#E8D3A8" stroke-width="34" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="M195 470 C186 520 210 560 196 600 C186 630 200 650 196 672" stroke="#CDB48A" stroke-width="34" fill="none" stroke-dasharray="4 18" stroke-linecap="round"/>
  <rect x="118" y="660" width="16" height="120" fill="url(#fall)" class="fall"/><rect x="262" y="660" width="14" height="100" fill="url(#fall)" class="fall"/>
  ${Array.from({ length: 26 }, (_, i) => { const x = (i * 73) % 380 + 6, y = 340 + (i * 131) % 270; return `<path d="M${x} ${y} l3 -8 l3 8 M${x + 6} ${y} l2 -6 l2 6" stroke="#2E8A2E" stroke-width="2" fill="none"/>`; }).join('')}
  ${[[60, 600], [330, 590], [150, 640], [250, 630], [40, 450], [356, 470]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#B46BFF"/><circle cx="${x + 8}" cy="${y + 3}" r="3.4" fill="#FF8FC8"/>`).join('')}
  </svg>`;
}

// Habitats (dessinés à leur niveau)
export function habitatSVG(el, lvl = 1, built = true) {
  const u = 'hb' + (UID++);
  if (!built) return `<svg viewBox="0 0 160 120" class="hab"><ellipse cx="80" cy="96" rx="66" ry="18" fill="#7A5A3A" stroke="#3A2416" stroke-width="3"/><ellipse cx="80" cy="92" rx="60" ry="14" fill="#B89466" stroke="#3A2416" stroke-width="2" stroke-dasharray="6 6"/><path d="M60 90 L60 60 M100 90 L100 60 M56 62 H104" stroke="#8A5A2A" stroke-width="5" stroke-linecap="round"/></svg>`;
  const lv = Math.min(5, lvl); const gem = n => Array.from({ length: n }, (_, i) => i);
  const base = `<path d="M10 92 C10 80 150 80 150 92 L140 108 C110 122 50 122 20 108Z" fill="url(#${u}r)" stroke="#3A2416" stroke-width="3"/>`;
  const defs = `<defs><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A6440"/><stop offset="1" stop-color="#3E2614"/></linearGradient>
  <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A3A28"/><stop offset="1" stop-color="#2A140C"/></linearGradient>
  <linearGradient id="${u}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#FF4A10"/></linearGradient>
  <linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6FAFF"/><stop offset=".5" stop-color="#6FD0FF"/><stop offset="1" stop-color="#1E6FC8"/></linearGradient>
  <linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8C8FF"/><stop offset="1" stop-color="#6A2FD0"/></linearGradient>
  <radialGradient id="${u}t" cx=".4" cy=".35"><stop offset="0" stop-color="#9BE86A"/><stop offset="1" stop-color="#2A8A2E"/></radialGradient></defs>`;
  const s = .8 + lv * .06;
  const body = {
    feu: `${base}<path d="M30 90 L62 ${30 - lv * 4} L98 ${30 - lv * 4} L130 90Z" fill="url(#${u}v)" stroke="#2A140C" stroke-width="3"/><path d="M62 ${30 - lv * 4} C70 ${40 - lv * 4} 90 ${40 - lv * 4} 98 ${30 - lv * 4}" fill="#FF7A1E" stroke="#2A140C" stroke-width="2"/><path d="M70 ${34 - lv * 4} C66 50 74 62 60 88 M90 ${34 - lv * 4} C96 54 88 66 104 88" stroke="url(#${u}l)" stroke-width="5" fill="none" stroke-linecap="round"/><g class="smoke"><circle cx="80" cy="${18 - lv * 4}" r="${8 + lv}" fill="#FF9A3E" opacity=".75"/><circle cx="88" cy="${6 - lv * 4}" r="${7 + lv}" fill="#FFB86A" opacity=".55"/><circle cx="74" cy="${-4 - lv * 4}" r="${6 + lv}" fill="#C8B8B0" opacity=".45"/></g>${gem(lv - 1).map(i => `<path d="M${22 + i * 28} 98 l5 -10 5 10z" fill="#FF5A1E" stroke="#2A140C" stroke-width="1.5"/>`).join('')}`,
    eau: `${base}<ellipse cx="80" cy="88" rx="62" ry="14" fill="url(#${u}c)" stroke="#124A7A" stroke-width="3"/><ellipse cx="66" cy="86" rx="24" ry="5" fill="#fff" opacity=".45" class="shimmer"/>${gem(lv + 2).map(i => { const x = 18 + i * (124 / (lv + 1)), h = 20 + ((i * 37) % 3) * 10 + lv * 4; return `<path d="M${x - 7} 88 L${x} ${88 - h} L${x + 7} 88Z" fill="url(#${u}c)" stroke="#124A7A" stroke-width="2"/><path d="M${x - 2} 84 L${x} ${92 - h}" stroke="#fff" stroke-width="1.6" opacity=".8"/>`; }).join('')}`,
    foudre: `${base}<ellipse cx="80" cy="88" rx="64" ry="14" fill="#E8E0F4" stroke="#5A4A7A" stroke-width="2"/><ellipse cx="40" cy="84" rx="26" ry="12" fill="#fff"/><ellipse cx="120" cy="84" rx="28" ry="12" fill="#F4F0FF"/><rect x="62" y="${46 - lv * 6}" width="36" height="${42 + lv * 6}" rx="3" fill="#6A5A8A" stroke="#2A1F4A" stroke-width="3"/><path d="M56 ${46 - lv * 6} h48 l-6 -10 h-36z" fill="#FFC83D" stroke="#6A4300" stroke-width="2.5"/><path d="M80 ${28 - lv * 6} l-6 8 h5 l-3 8 9 -11 h-5 l3 -5z" fill="#FFE45C" stroke="#6A4300" stroke-width="1.4"/><rect x="74" y="${60 - lv * 4}" width="12" height="16" rx="6" fill="#B48CFF" stroke="#2A1F4A" stroke-width="2"/><g class="zap"><path d="M110 ${36 - lv * 5} l-10 14 h8 l-8 14" stroke="#FFF36A" stroke-width="3" fill="none" stroke-linecap="round"/></g>${gem(lv).map(i => `<path d="M${30 + i * 24} 92 l5 -16 5 16z" fill="url(#${u}p)" stroke="#2A1F4A" stroke-width="1.6"/>`).join('')}`,
    nature: `${base}<ellipse cx="80" cy="88" rx="62" ry="13" fill="#5FC24E" stroke="#1E5A20" stroke-width="2"/><path d="M74 88 C74 70 70 56 66 46 L94 46 C90 56 86 70 86 88Z" fill="#8A5A2E" stroke="#3A2010" stroke-width="3"/><g class="sway"><circle cx="80" cy="${34 - lv * 3}" r="${30 + lv * 3}" fill="url(#${u}t)" stroke="#1E5A20" stroke-width="3"/><circle cx="52" cy="${46 - lv * 2}" r="${18 + lv * 2}" fill="url(#${u}t)" stroke="#1E5A20" stroke-width="3"/><circle cx="108" cy="${46 - lv * 2}" r="${18 + lv * 2}" fill="url(#${u}t)" stroke="#1E5A20" stroke-width="3"/>${gem(lv + 2).map(i => `<circle cx="${50 + (i * 23) % 62}" cy="${(30 - lv * 3) + ((i * 17) % 28)}" r="4" fill="#FF8FC8" stroke="#8A2A5A" stroke-width="1"/>`).join('')}</g>`,
  }[el];
  return `<svg viewBox="0 -40 160 160" class="hab" style="--s:${s}">${defs}${body}</svg>`;
}

export function nestSVG(eggs = []) {
  const cols = ['#E8402A', '#2F8BFF', '#A64CFF', '#FFC83D', '#4CC94A'];
  return `<svg viewBox="0 0 160 130" class="nest"><ellipse cx="80" cy="118" rx="64" ry="10" fill="rgba(0,0,0,.25)"/>
  <path d="M20 80 h120 v26 c0 10 -120 10 -120 0z" fill="#7A6A5A" stroke="#2E2418" stroke-width="3"/>
  ${[0, 1, 2, 3, 4].map(i => `<circle cx="${34 + i * 23}" cy="98" r="6.5" fill="${cols[i]}" stroke="#2E2418" stroke-width="2"/><circle cx="${32 + i * 23}" cy="96" r="2" fill="#fff" opacity=".7"/>`).join('')}
  <ellipse cx="80" cy="80" rx="62" ry="13" fill="#C89A52" stroke="#5A3A10" stroke-width="3"/>
  ${(eggs.length ? eggs : [null, null, null]).slice(0, 3).map((e, i) => `<g transform="translate(${30 + i * 34} ${26 + (i === 1 ? -8 : 0)}) scale(.38)">${eggSVG(e, {}).replace('<svg', '<svg width="100" height="120"')}</g>`).join('')}
  <path d="M22 80 C40 90 120 90 138 80" stroke="#8A6020" stroke-width="3" fill="none"/></svg>`;
}

export function arenaBG() {
  return `<svg class="arena-bg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="asky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A8CE8"/><stop offset="1" stop-color="#BFE4FF"/></linearGradient><radialGradient id="aground" cx=".5" cy=".5"><stop offset="0" stop-color="#9AD46A"/><stop offset="1" stop-color="#4A8A3A"/></radialGradient></defs>
  <rect width="390" height="844" fill="url(#asky)"/>
  <ellipse cx="195" cy="470" rx="260" ry="300" fill="url(#aground)"/>
  <ellipse cx="195" cy="420" rx="70" ry="30" fill="#8A8A9A" stroke="#4A4A5A" stroke-width="4"/><ellipse cx="195" cy="416" rx="50" ry="20" fill="#5CC8FF" opacity=".8" class="shimmer"/>
  ${[[40, 300], [350, 330], [30, 560], [360, 560]].map(([x, y]) => `<path d="M${x - 14} ${y} l8 -40 l12 -6 l8 46z" fill="#8A8A9A" stroke="#4A4A5A" stroke-width="3"/>`).join('')}
  </svg>`;
}

export function pedestal(el) {
  const E = ELEMENTS[el] || ELEMENTS.feu;
  return `<svg viewBox="0 0 120 40" class="ped"><ellipse cx="60" cy="24" rx="56" ry="14" fill="#4A4A5A"/><ellipse cx="60" cy="18" rx="56" ry="14" fill="#8A8A9A" stroke="#3A3A4A" stroke-width="3"/><ellipse cx="60" cy="18" rx="40" ry="9" fill="none" stroke="${E.c}" stroke-width="3" opacity=".8"/></svg>`;
}
export { shade };
