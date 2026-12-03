// DRACOLIA — décors dessinés en code : île en couches, habitats détaillés, couveuse, arènes par météo, icônes d'attaques.
import { eggSVG } from './art.js';
let UID = 0;
const R = (a, b, i) => a + ((Math.sin(i * 127.1 + a * 3.7) * 43758.5453) % 1 + 1) % 1 * (b - a); // pseudo-aléatoire stable

// ================= Île =================
function cloud(x, y, s, o = 1, c1 = '#fff', c2 = '#D8E8FF') {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="8" rx="56" ry="12" fill="${c2}"/><circle cx="-30" cy="0" r="18" fill="${c1}"/><circle cx="-8" cy="-12" r="24" fill="${c1}"/><circle cx="20" cy="-6" r="20" fill="${c1}"/><circle cx="40" cy="2" r="13" fill="${c1}"/><ellipse cx="0" cy="6" rx="52" ry="9" fill="${c1}"/><path d="M-40 -2 C-34 -14 -20 -20 -10 -20" stroke="#fff" stroke-width="4" fill="none" opacity=".8" stroke-linecap="round"/></g>`;
}
function farIsle(x, y, s, o, tint = '#7FB0E0') {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-46 0 C-36 -8 36 -8 46 0 C38 8 26 22 14 34 C8 46 2 56 0 64 C-4 52 -10 42 -18 34 C-30 22 -40 10 -46 0Z" fill="${tint}"/><path d="M-48 0 C-36 -10 36 -10 48 0 C36 5 -36 5 -48 0Z" fill="#9AD6A0"/><path d="M-20 -6 l6 -20 l6 20 M4 -6 l8 -28 l8 28" fill="#B0C8E8"/><circle cx="-26" cy="-6" r="7" fill="#8ACB8A"/></g>`;
}
export function islandBG() {
  const u = 'is' + (UID++);
  const tufts = Array.from({ length: 38 }, (_, i) => { const x = R(20, 370, i), y = R(300, 640, i + 9); return `<path d="M${x} ${y} q2 -9 4 -1 q2 -11 4 0 q3 -8 4 1" stroke="#2E8A2E" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; }).join('');
  const flowers = Array.from({ length: 22 }, (_, i) => { const x = R(26, 364, i + 50), y = R(320, 640, i + 70); const c = ['#FF8FC8', '#B46BFF', '#FFE04A', '#FFFFFF'][i % 4]; return `<g transform="translate(${x} ${y})"><circle cx="-2.5" cy="0" r="2.6" fill="${c}"/><circle cx="2.5" cy="0" r="2.6" fill="${c}"/><circle cx="0" cy="-2.5" r="2.6" fill="${c}"/><circle cx="0" cy="2.5" r="2.6" fill="${c}"/><circle r="1.6" fill="#FFB21E"/></g>`; }).join('');
  const patches = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${R(40, 350, i + 3)}" cy="${R(330, 620, i + 4)}" rx="${R(30, 60, i)}" ry="${R(10, 18, i + 1)}" fill="#B8F08A" opacity=".35"/>`).join('');
  const bushes = [[30, 470], [360, 480], [60, 640], [330, 640], [180, 300], [240, 650]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="8" rx="22" ry="6" fill="rgba(0,60,0,.25)"/><circle cx="-10" cy="0" r="11" fill="url(#${u}bu)" stroke="#1E5A20" stroke-width="1.6"/><circle cx="8" cy="-2" r="13" fill="url(#${u}bu)" stroke="#1E5A20" stroke-width="1.6"/><circle cx="0" cy="-9" r="10" fill="url(#${u}bu)" stroke="#1E5A20" stroke-width="1.6"/><circle cx="4" cy="-12" r="2" fill="#FF8FC8"/><circle cx="-8" cy="-4" r="1.8" fill="#fff"/></g>`).join('');
  const stones = [[195, 520], [190, 552], [200, 584], [192, 616], [198, 648], [194, 676], [203, 494]].map(([x, y], i) => `<ellipse cx="${x + R(-6, 6, i)}" cy="${y}" rx="${R(12, 16, i)}" ry="7" fill="url(#${u}st)" stroke="#6A5A40" stroke-width="1.6"/>`).join('');
  const roots = Array.from({ length: 9 }, (_, i) => { const x = R(60, 330, i + 30); return `<path d="M${x} ${700 + R(0, 20, i)} c${R(-8, 8, i)} 20 ${R(-14, 14, i + 1)} 34 ${R(-6, 6, i + 2)} ${R(40, 70, i + 3)}" stroke="#5A3A1E" stroke-width="${R(2, 4, i)}" fill="none" stroke-linecap="round" opacity=".85"/>`; }).join('');
  const vines = Array.from({ length: 6 }, (_, i) => { const x = R(40, 350, i + 60), l = R(40, 90, i); return `<path d="M${x} 680 q-6 ${l / 2} 2 ${l}" stroke="#3E9A3A" stroke-width="2.4" fill="none"/>${[.3, .6, .9].map(t => `<ellipse cx="${x - 2 + t * 4}" cy="${680 + l * t}" rx="4" ry="2.4" fill="#5BC94E" transform="rotate(${t * 90 - 40} ${x} ${680 + l * t})"/>`).join('')}`; }).join('');
  return `<div class="isl-sky"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs>
   <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F74D8"/><stop offset=".45" stop-color="#5CB2F6"/><stop offset=".8" stop-color="#A8DCFF"/><stop offset="1" stop-color="#E4F5FF"/></linearGradient>
   <radialGradient id="${u}sun"><stop offset="0" stop-color="#FFFFF4"/><stop offset=".25" stop-color="#FFF6B8"/><stop offset=".6" stop-color="#FFE58A" stop-opacity=".35"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient>
   <linearGradient id="${u}mtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CC8F0"/><stop offset="1" stop-color="#CFE8FF"/></linearGradient></defs>
   <rect width="390" height="844" fill="url(#${u}sky)"/>
   <g class="rays" style="transform-origin:318px 92px">${Array.from({ length: 10 }, (_, i) => `<path d="M318 92 L${318 + Math.cos(i * .63) * 700} ${92 + Math.sin(i * .63) * 700} L${318 + Math.cos(i * .63 + .14) * 700} ${92 + Math.sin(i * .63 + .14) * 700}Z" fill="#FFFBE0" opacity=".09"/>`).join('')}</g>
   <circle cx="318" cy="92" r="110" fill="url(#${u}sun)"/><circle cx="318" cy="92" r="34" fill="#FFFDE8"/>
   <path d="M-10 520 L40 430 L80 470 L130 400 L180 460 L230 410 L280 470 L330 420 L400 500 L400 600 L-10 600Z" fill="url(#${u}mtn)" opacity=".55"/>
  </svg></div>
  <div class="isl-far">${'<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">' + farIsle(206, 214, .62, .7) + farIsle(46, 300, .4, .55) + farIsle(352, 330, .46, .6) + farIsle(30, 760, .6, .7, '#6A9AD0') + farIsle(360, 790, .5, .65, '#6A9AD0') + cloud(60, 130, .9, .9) + cloud(250, 250, .6, .75) + cloud(170, 50, .45, .7) + '</svg>'}</div>
  <div class="isl-main"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs>
   <linearGradient id="${u}rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A7050"/><stop offset=".5" stop-color="#6A4630"/><stop offset="1" stop-color="#33200F"/></linearGradient>
   <linearGradient id="${u}cliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5236"/><stop offset="1" stop-color="#4A2E1A"/></linearGradient>
   <radialGradient id="${u}grass" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#A8EC72"/><stop offset=".6" stop-color="#6CCB4C"/><stop offset="1" stop-color="#3E9A36"/></radialGradient>
   <radialGradient id="${u}bu" cx=".35" cy=".3"><stop offset="0" stop-color="#9BE86A"/><stop offset="1" stop-color="#2E8A2E"/></radialGradient>
   <linearGradient id="${u}st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4E8CC"/><stop offset="1" stop-color="#BFA882"/></linearGradient>
   <linearGradient id="${u}fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8FAFF"/><stop offset=".7" stop-color="#8AD6FF" stop-opacity=".8"/><stop offset="1" stop-color="#8AD6FF" stop-opacity="0"/></linearGradient></defs>
   <path d="M18 668 C60 712 126 724 195 726 C262 724 330 712 372 668 C362 740 304 772 262 804 C232 832 212 862 195 904 C178 862 152 832 122 804 C82 772 28 740 18 668Z" fill="url(#${u}rock)"/>
   <path d="M40 700 C90 730 150 740 195 742 C250 740 300 730 350 700 M70 748 C120 770 270 770 320 748 M120 800 C160 816 230 816 270 800" stroke="#2A170A" stroke-width="2.4" fill="none" opacity=".45"/>
   <path d="M100 720 l-8 30 l10 20 M290 724 l6 26 l-8 22 M195 744 l4 40" stroke="#2A170A" stroke-width="2" fill="none" opacity=".5"/>
   ${roots}
   <path d="M12 628 C60 672 126 686 195 688 C262 686 330 672 378 628 L372 668 C330 712 262 724 195 726 C126 724 60 712 18 668Z" fill="url(#${u}cliff)" stroke="#2A170A" stroke-width="2"/>
   ${vines}
   <path d="M8 318 C30 262 120 240 195 240 C276 240 360 262 382 318 C392 400 390 560 378 628 C330 672 262 686 195 688 C126 686 60 672 12 628 C0 560 0 400 8 318Z" fill="url(#${u}grass)" stroke="#2A6A22" stroke-width="2.5"/>
   <path d="M14 316 C36 266 120 246 195 246 C272 246 354 266 376 316" stroke="#D4FFA0" stroke-width="3" fill="none" opacity=".7"/>
   ${patches}${tufts}
   <path d="M195 470 C186 520 210 560 196 600 C186 630 200 650 196 688" stroke="#C8A878" stroke-width="40" fill="none" stroke-linecap="round" opacity=".55"/>${stones}
   ${bushes}${flowers}
   <g class="falls"><path d="M112 680 C112 720 114 780 112 860 L132 860 C130 780 130 720 130 682Z" fill="url(#${u}fall)"/><path d="M116 690 V860 M122 686 V860 M127 690 V860" stroke="#fff" stroke-width="2" stroke-dasharray="10 16" class="flow" opacity=".8"/>
   <path d="M262 676 C262 716 264 776 262 840 L280 840 C278 776 278 716 278 678Z" fill="url(#${u}fall)"/><path d="M266 684 V840 M271 680 V840 M276 684 V840" stroke="#fff" stroke-width="2" stroke-dasharray="10 16" class="flow" opacity=".8"/>
   <ellipse cx="121" cy="686" rx="16" ry="5" fill="#E8FAFF" opacity=".8"/><ellipse cx="270" cy="680" rx="14" ry="5" fill="#E8FAFF" opacity=".8"/></g>
  </svg></div>
  <div class="isl-front"><svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice">${cloud(-10, 800, 1.3, .9)}${cloud(380, 830, 1.2, .85)}${cloud(200, 870, 1.1, .7)}</svg></div>
  <div class="isl-pt">${Array.from({ length: 14 }, (_, i) => `<i class="pollen" style="left:${R(0, 380, i + 90)}px;top:${R(220, 700, i + 91)}px;animation-delay:-${R(0, 9, i)}s;animation-duration:${R(7, 12, i + 2)}s"></i>`).join('')}</div>`;
}

// ================= Habitats =================
const gid = () => 'h' + (UID++);
export function habitatSVG(el, lvl = 1, built = true) {
  const u = gid(); const L = Math.max(1, Math.min(5, lvl));
  const isle = (top = '#8A6440', grass = null) => `<path d="M14 150 C14 136 186 136 186 150 C182 166 158 176 140 186 C124 194 112 198 100 200 C88 198 76 194 60 186 C42 176 18 166 14 150Z" fill="url(#${u}rk)" stroke="#2E1A0C" stroke-width="2.5"/><path d="M40 168 l6 14 M72 182 l2 12 M128 182 l-2 12 M160 168 l-6 12" stroke="#2E1A0C" stroke-width="2" opacity=".5"/><ellipse cx="100" cy="148" rx="86" ry="17" fill="${grass || top}" stroke="#2E1A0C" stroke-width="2.5"/><path d="M22 146 C50 136 150 136 178 146" stroke="#fff" stroke-width="2" opacity=".25" fill="none"/>`;
  const defs = `<defs><linearGradient id="${u}rk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A6440"/><stop offset="1" stop-color="#3A2414"/></linearGradient>
  <linearGradient id="${u}cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A4A34"/><stop offset=".45" stop-color="#5A3424"/><stop offset="1" stop-color="#2A140C"/></linearGradient>
  <linearGradient id="${u}lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4A0"/><stop offset=".4" stop-color="#FFA020"/><stop offset="1" stop-color="#E83A10"/></linearGradient>
  <radialGradient id="${u}glow"><stop offset="0" stop-color="#FF9A30" stop-opacity=".8"/><stop offset="1" stop-color="#FF4A00" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FEBFF"/><stop offset=".5" stop-color="#3AB0F0"/><stop offset="1" stop-color="#155AB0"/></linearGradient>
  <linearGradient id="${u}cl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4FDFF"/><stop offset=".5" stop-color="#9FE6FF"/><stop offset=".51" stop-color="#5AB8F0"/><stop offset="1" stop-color="#2A72C8"/></linearGradient>
  <radialGradient id="${u}cg"><stop offset="0" stop-color="#BFF4FF" stop-opacity=".9"/><stop offset="1" stop-color="#5AC8FF" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}pc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F0D8FF"/><stop offset=".5" stop-color="#B47AFF"/><stop offset=".51" stop-color="#8A44E8"/><stop offset="1" stop-color="#4A1A9A"/></linearGradient>
  <linearGradient id="${u}tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A7AA8"/><stop offset=".4" stop-color="#6A5A8A"/><stop offset="1" stop-color="#3A2C5A"/></linearGradient>
  <linearGradient id="${u}gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF2A0"/><stop offset=".5" stop-color="#FFC83D"/><stop offset="1" stop-color="#B87A08"/></linearGradient>
  <radialGradient id="${u}win"><stop offset="0" stop-color="#FFF0FF"/><stop offset=".5" stop-color="#C88AFF"/><stop offset="1" stop-color="#6A2AC8"/></radialGradient>
  <radialGradient id="${u}cld" cx=".4" cy=".3"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C8C0E8"/></radialGradient>
  <radialGradient id="${u}storm" cx=".4" cy=".3"><stop offset="0" stop-color="#8A7AB8"/><stop offset="1" stop-color="#3A2C6A"/></radialGradient>
  <radialGradient id="${u}leaf" cx=".35" cy=".3"><stop offset="0" stop-color="#B8F27A"/><stop offset=".6" stop-color="#5CBF44"/><stop offset="1" stop-color="#2A7A2A"/></radialGradient>
  <linearGradient id="${u}bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A87A4A"/><stop offset=".5" stop-color="#7A5230"/><stop offset="1" stop-color="#4A2E16"/></linearGradient>
  <radialGradient id="${u}gr" cx=".5" cy=".4"><stop offset="0" stop-color="#9AE06A"/><stop offset="1" stop-color="#4AA83A"/></radialGradient></defs>`;
  if (!built) return `<svg viewBox="0 0 200 200" class="hab">${defs}${isle('#B89466')}<ellipse cx="100" cy="146" rx="70" ry="12" fill="#A88454" stroke="#5A3A1A" stroke-width="2" stroke-dasharray="6 5"/>
    <path d="M62 146 L62 96 M138 146 L138 96 M56 100 H144 M62 120 L138 100 M62 100 L138 120" stroke="#8A5A2A" stroke-width="6" stroke-linecap="round"/><path d="M62 146 L62 96 M138 146 L138 96 M56 100 H144" stroke="#C89A5A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M86 146 C86 128 114 128 114 146Z" fill="#7A5A3A" stroke="#3A2414" stroke-width="2"/><rect x="92" y="78" width="16" height="22" rx="2" fill="#F4E2B0" stroke="#5A3A1A" stroke-width="2"/><path d="M100 100 V112" stroke="#5A3A1A" stroke-width="3"/><text x="100" y="94" font-size="14" text-anchor="middle" font-weight="700" fill="#8A4A10" font-family="Fredoka,sans-serif">!</text></svg>`;
  let body = '';
  if (el === 'feu') {
    const top = 64 - L * 7, w = 22 + L * 2;
    body = isle('#6A4630') + `<ellipse cx="100" cy="${top + 40}" rx="70" ry="60" fill="url(#${u}glow)" class="hglow"/>
    <path d="M26 148 L${100 - w} ${top + 6} C${100 - w + 6} ${top - 4} ${100 + w - 6} ${top - 4} ${100 + w} ${top + 6} L174 148Z" fill="url(#${u}cone)" stroke="#1E0E06" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M44 140 L${100 - w + 6} ${top + 22} M156 140 L${100 + w - 4} ${top + 26} M70 146 L84 ${top + 50} M128 146 L118 ${top + 56}" stroke="#2A140C" stroke-width="2" opacity=".55"/>
    <path d="M40 132 L${100 - w + 4} ${top + 12}" stroke="#A87050" stroke-width="2.4" opacity=".6"/>
    <ellipse cx="100" cy="${top + 4}" rx="${w}" ry="7" fill="url(#${u}lava)" stroke="#1E0E06" stroke-width="2.4"/>
    <g class="lavaf"><path d="M${92} ${top + 8} C88 ${top + 40} 96 ${top + 64} 82 ${148} L92 148 C104 ${top + 66} 98 ${top + 40} ${102} ${top + 9}Z" fill="url(#${u}lava)" stroke="#9A2A08" stroke-width="1.4"/>
    <path d="M${110} ${top + 8} C116 ${top + 34} 112 ${top + 54} 128 ${top + 80} C134 ${top + 90} 132 120 140 148 L148 148 C140 116 142 ${top + 88} 134 ${top + 76} C122 ${top + 54} 124 ${top + 32} ${116} ${top + 7}Z" fill="url(#${u}lava)" stroke="#9A2A08" stroke-width="1.4"/>
    ${L >= 3 ? `<path d="M${96 - w / 2} ${top + 10} C78 ${top + 46} 66 ${top + 70} 54 140 L62 142 C74 ${top + 72} 84 ${top + 48} ${100 - w / 2 + 6} ${top + 9}Z" fill="url(#${u}lava)" stroke="#9A2A08" stroke-width="1.4"/>` : ''}</g>
    <ellipse cx="100" cy="150" rx="40" ry="7" fill="url(#${u}lava)" opacity=".9"/>
    <g class="smoke"><circle cx="100" cy="${top - 14}" r="${11 + L}" fill="#8A7A74" opacity=".75"/><circle cx="112" cy="${top - 28}" r="${10 + L}" fill="#A8988E" opacity=".6"/><circle cx="94" cy="${top - 42}" r="${9 + L}" fill="#C8BCB4" opacity=".45"/></g>
    ${Array.from({ length: 3 + L }, (_, i) => `<circle cx="${100 + R(-w, w, i)}" cy="${top}" r="${R(1.4, 2.6, i)}" fill="#FFD04A" class="ember" style="animation-delay:-${R(0, 2, i + 4)}s"/>`).join('')}
    ${[[34, 142], [164, 140], [150, 150]].slice(0, 1 + Math.floor(L / 2)).map(([x, y]) => `<path d="M${x - 9} ${y} L${x - 3} ${y - 18} L${x + 2} ${y - 6} L${x + 6} ${y - 14} L${x + 9} ${y}Z" fill="#3A2418" stroke="#1E0E06" stroke-width="1.6"/><path d="M${x - 3} ${y - 16} L${x} ${y - 2}" stroke="#FF8A2A" stroke-width="1.6"/>`).join('')}`;
  } else if (el === 'eau') {
    const crys = [[40, 136, 30], [56, 142, 20], [150, 132, 36], [166, 140, 22], [130, 140, 18], [74, 134, 26], [100, 128, 42]].slice(0, 3 + L);
    body = isle('#7A9A6A', `url(#${u}gr)`) + `<ellipse cx="100" cy="134" rx="80" ry="34" fill="url(#${u}cg)" class="hglow"/>
    <ellipse cx="100" cy="142" rx="72" ry="20" fill="#8A8A9A" stroke="#3A3A4A" stroke-width="2.6"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<ellipse cx="${100 + Math.cos(a) * 68}" cy="${142 + Math.sin(a) * 18}" rx="9" ry="5" fill="#B4B4C4" stroke="#4A4A5A" stroke-width="1.4"/>`; }).join('')}
    <ellipse cx="100" cy="140" rx="60" ry="14" fill="url(#${u}wat)" stroke="#124A7A" stroke-width="2"/>
    <ellipse cx="84" cy="136" rx="22" ry="3.6" fill="#fff" opacity=".55" class="shimmer"/><ellipse cx="120" cy="143" rx="12" ry="2.4" fill="#fff" opacity=".45" class="shimmer" style="animation-delay:-1.2s"/>
    <ellipse cx="100" cy="140" rx="10" ry="3" fill="none" stroke="#fff" stroke-width="1.4" class="ripple"/><ellipse cx="70" cy="142" rx="8" ry="2.4" fill="none" stroke="#fff" stroke-width="1.2" class="ripple" style="animation-delay:-1.4s"/>
    <g transform="translate(128 144)"><ellipse rx="9" ry="3.6" fill="#4CC94A" stroke="#1E5A20" stroke-width="1.2"/><circle cx="2" cy="-3" r="3" fill="#FF8FC8" stroke="#8A2A5A" stroke-width="1"/></g>
    ${crys.map(([x, y, h], i) => `<g class="crys" style="animation-delay:-${i * .5}s"><ellipse cx="${x}" cy="${y - h / 2}" rx="${h * .5}" ry="${h * .7}" fill="url(#${u}cg)"/><path d="M${x - 7} ${y} L${x - 7} ${y - h + 8} L${x} ${y - h} L${x + 7} ${y - h + 8} L${x + 7} ${y}Z" fill="url(#${u}cl)" stroke="#0E3A70" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x} ${y - h} L${x} ${y} M${x - 7} ${y - h + 8} L${x} ${y - h + 12} L${x + 7} ${y - h + 8}" stroke="#fff" stroke-width="1" opacity=".7" fill="none"/><path d="M${x - 4} ${y - 4} L${x - 4} ${y - h + 10}" stroke="#fff" stroke-width="1.6" opacity=".85"/></g>`).join('')}
    ${Array.from({ length: 2 + L }, (_, i) => `<circle cx="${R(50, 150, i + 7)}" cy="138" r="${R(1.6, 3, i)}" fill="none" stroke="#E8FAFF" stroke-width="1.2" class="bubble" style="animation-delay:-${R(0, 3, i)}s"/>`).join('')}`;
  } else if (el === 'foudre') {
    const th = 64 + L * 8, tx = 74, tw = 52, ty = 132 - th;
    body = `<g class="cloudbob"><ellipse cx="100" cy="160" rx="84" ry="20" fill="#9A90C0" opacity=".5"/>${[[30, 146, 22], [58, 152, 26], [100, 156, 30], [142, 152, 26], [170, 146, 20], [80, 140, 22], [122, 140, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}cld)" stroke="#8A80B0" stroke-width="2"/>`).join('')}<ellipse cx="100" cy="142" rx="78" ry="12" fill="#F4F0FF"/></g>
    <rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="url(#${u}tw)" stroke="#1E1438" stroke-width="2.8"/>
    ${Array.from({ length: Math.floor(th / 12) }, (_, i) => `<path d="M${tx} ${ty + 10 + i * 12} H${tx + tw} M${tx + (i % 2 ? 14 : 26)} ${ty + i * 12 - 2} V${ty + 10 + i * 12} M${tx + (i % 2 ? 38 : 8)} ${ty + i * 12 - 2} V${ty + 10 + i * 12}" stroke="#2A1F4A" stroke-width="1.2" opacity=".6"/>`).join('')}
    <path d="M${tx - 6} ${ty} h${tw + 12} v-10 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-6z" fill="#7A6A9A" stroke="#1E1438" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${tx + 2} ${ty - 10} C${tx + 4} ${ty - 34} ${tx + tw - 4} ${ty - 34} ${tx + tw - 2} ${ty - 10}Z" fill="url(#${u}gd)" stroke="#6A4300" stroke-width="2.4"/><path d="M100 ${ty - 30} V${ty - 52}" stroke="#6A4300" stroke-width="3"/><path d="M100 ${ty - 56} l-5 8 h4 l-3 8 9 -10 h-4 l3 -6z" fill="#FFE45C" stroke="#6A4300" stroke-width="1.2"/>
    <path d="M${tx + 8} ${ty - 14} C${tx + 12} ${ty - 28} ${tx + 20} ${ty - 30} ${tx + 26} ${ty - 30}" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>
    ${Array.from({ length: Math.min(3, L) }, (_, i) => `<rect x="${tx + 18}" y="${ty + 14 + i * 22}" width="16" height="14" rx="7" fill="url(#${u}win)" stroke="#2A1F4A" stroke-width="2" class="winglow" style="animation-delay:-${i * .7}s"/>`).join('')}
    <path d="M${tx} ${ty + 4} l-10 6 v18 l10 -4z" fill="#B44CFF" stroke="#2A1F4A" stroke-width="1.6"/>
    <g class="stormc"><circle cx="58" cy="${ty - 30}" r="16" fill="url(#${u}storm)"/><circle cx="80" cy="${ty - 40}" r="20" fill="url(#${u}storm)"/><circle cx="128" cy="${ty - 38}" r="18" fill="url(#${u}storm)"/><circle cx="148" cy="${ty - 28}" r="14" fill="url(#${u}storm)"/><ellipse cx="104" cy="${ty - 24}" rx="54" ry="10" fill="#4A3C7A"/></g>
    <path d="M140 ${ty - 20} l-12 18 h9 l-10 20 l20 -26 h-9 l8 -12z" fill="#FFF36A" stroke="#B48A00" stroke-width="1.2" class="bolt"/>
    <path d="M60 ${ty - 18} l-8 12 h6 l-6 12 l14 -16 h-6 l5 -8z" fill="#FFF36A" stroke="#B48A00" stroke-width="1.2" class="bolt" style="animation-delay:-1.1s"/>
    ${[[44, 142], [156, 142], [64, 148], [138, 150]].slice(0, 1 + L).map(([x, y], i) => `<path d="M${x - 5} ${y} L${x - 3} ${y - 18} L${x} ${y - 24} L${x + 3} ${y - 18} L${x + 5} ${y}Z" fill="url(#${u}pc)" stroke="#2A1F4A" stroke-width="1.5"/>`).join('')}`;
  } else {
    const cr = 34 + L * 4;
    body = isle('#5FC24E', `url(#${u}gr)`) + `<path d="M84 146 C70 150 56 148 48 142 M116 146 C130 150 144 148 152 142 M92 148 C88 156 80 160 72 160" stroke="#4A2E16" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M82 146 C84 120 80 100 76 ${86 - L * 2} L124 ${86 - L * 2} C120 100 116 120 118 146Z" fill="url(#${u}bark)" stroke="#2A170A" stroke-width="2.6"/>
    <path d="M90 140 C92 124 90 112 88 100 M104 142 C104 126 106 112 104 98 M112 138 C112 124 114 112 116 102" stroke="#3A2010" stroke-width="1.6" fill="none" opacity=".6"/><ellipse cx="104" cy="120" rx="5" ry="7" fill="#2A1408"/>
    <g class="sway2">${[[100, 64 - L * 6, cr], [62, 82 - L * 4, cr * .7], [138, 82 - L * 4, cr * .7], [80, 50 - L * 6, cr * .62], [124, 50 - L * 6, cr * .62]].map(([x, y, r]) => `<circle cx="${x}" cy="${y + 4}" r="${r}" fill="#2A7A2A"/>`).join('')}
    ${[[62, 82 - L * 4, cr * .7], [138, 82 - L * 4, cr * .7], [100, 64 - L * 6, cr], [80, 50 - L * 6, cr * .62], [124, 50 - L * 6, cr * .62]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}leaf)" stroke="#1E5A20" stroke-width="2.4"/><path d="M${x - r * .6} ${y - r * .2} a${r * .7} ${r * .7} 0 0 1 ${r * .7} ${-r * .55}" stroke="#E0FFB0" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`).join('')}
    ${Array.from({ length: 4 + L * 2 }, (_, i) => `<g transform="translate(${R(50, 150, i + 11)} ${R(30 - L * 6, 96 - L * 3, i + 12)})"><circle r="3.4" cx="-2.4" fill="${i % 3 ? '#FF8FC8' : '#C88AFF'}"/><circle r="3.4" cx="2.4" fill="${i % 3 ? '#FF8FC8' : '#C88AFF'}"/><circle r="3.4" cy="-2.4" fill="${i % 3 ? '#FFA8D6' : '#D8A8FF'}"/><circle r="1.6" fill="#FFE04A"/></g>`).join('')}
    ${[[56, 100], [146, 98], [120, 108]].map(([x, y]) => `<path d="M${x} ${y - 10} q-4 16 2 30" stroke="#3E9A3A" stroke-width="2" fill="none"/><ellipse cx="${x - 1}" cy="${y + 6}" rx="3.4" ry="2" fill="#6AD04A"/><ellipse cx="${x + 1}" cy="${y + 16}" rx="3.4" ry="2" fill="#6AD04A"/>`).join('')}</g>
    <g transform="translate(150 144)"><path d="M-5 0 v-6 h10 v6z" fill="#F4E8D0" stroke="#5A3A1A" stroke-width="1.2"/><path d="M-10 -6 C-10 -16 10 -16 10 -6Z" fill="#E8402A" stroke="#5A1010" stroke-width="1.4"/><circle cx="-3" cy="-10" r="1.6" fill="#fff"/><circle cx="4" cy="-9" r="1.2" fill="#fff"/></g>
    ${Array.from({ length: 2 + L }, (_, i) => `<circle cx="${R(40, 160, i + 33)}" cy="${R(40, 120, i + 34)}" r="2" fill="#F4FF8A" class="firefly" style="animation-delay:-${R(0, 4, i)}s"/>`).join('')}`;
  }
  return `<svg viewBox="0 0 200 200" class="hab">${defs}${body}</svg>`;
}

export function nestSVG(eggs = []) {
  const u = gid(); const cols = ['#E8402A', '#2F8BFF', '#A64CFF', '#FFC83D', '#4CC94A'];
  const straw = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI; return `<path d="M${80 - Math.cos(a) * 62} ${82 + Math.sin(a) * 6} q${R(-10, 10, i)} -8 ${R(14, 26, i)} ${R(-4, 4, i + 1)}" stroke="${i % 2 ? '#E8C070' : '#B88A3A'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join('');
  return `<svg viewBox="0 0 160 140" class="nest"><defs><linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9A8A7A"/><stop offset=".4" stop-color="#7A6A5A"/><stop offset="1" stop-color="#3E3226"/></linearGradient>
  <radialGradient id="${u}n" cx=".5" cy=".4"><stop offset="0" stop-color="#E8C070"/><stop offset="1" stop-color="#9A6A2A"/></radialGradient></defs>
  <ellipse cx="80" cy="128" rx="66" ry="10" fill="rgba(0,0,0,.28)"/>
  <path d="M18 82 h124 v32 c0 12 -124 12 -124 0z" fill="url(#${u}p)" stroke="#2E2418" stroke-width="3"/>
  <path d="M18 96 c40 10 84 10 124 0" stroke="#2E2418" stroke-width="1.6" fill="none" opacity=".6"/>
  ${[0, 1, 2, 3, 4].map(i => `<circle cx="${32 + i * 24}" cy="${106 + (i === 0 || i === 4 ? -2 : 0)}" r="11" fill="${cols[i]}" opacity=".35" class="gemglow" style="animation-delay:-${i * .4}s"/><circle cx="${32 + i * 24}" cy="${106 + (i === 0 || i === 4 ? -2 : 0)}" r="6.5" fill="${cols[i]}" stroke="#2E2418" stroke-width="2"/><circle cx="${30 + i * 24}" cy="${104 + (i === 0 || i === 4 ? -2 : 0)}" r="2" fill="#fff" opacity=".8"/>`).join('')}
  <ellipse cx="80" cy="82" rx="64" ry="14" fill="#8A8070" stroke="#2E2418" stroke-width="3"/>
  <ellipse cx="80" cy="80" rx="58" ry="12" fill="url(#${u}n)" stroke="#5A3A10" stroke-width="2.4"/>
  ${(eggs.length ? eggs : [null, null, null]).slice(0, 3).map((e, i) => `<g transform="translate(${28 + i * 36} ${22 + (i === 1 ? -10 : 0)}) scale(.4)"><g class="${eggs.length ? 'nestegg' : ''}" style="animation-delay:-${i * .7}s">${eggSVG(e, { plain: true }).replace('<svg', '<svg width="100" height="120"')}</g></g>`).join('')}
  ${straw}</svg>`;
}

// ================= Arènes par météo =================
const ARENA = {
  clair: { sky: ['#2A86E8', '#9AD6FF'], floor: ['#A8E07A', '#4A9A3A'], ring: '#9A9AAA', far: '#8AC0F0' },
  pluie: { sky: ['#3A5A80', '#8AA8C8'], floor: ['#5A8A5A', '#2A4A3A'], ring: '#6A7A8A', far: '#5A7898' },
  canicule: { sky: ['#E8601E', '#FFC86A'], floor: ['#A8683A', '#5A2A14'], ring: '#7A5A4A', far: '#C8703A' },
  orage: { sky: ['#1E1440', '#5A4A9A'], floor: ['#4A4A6A', '#1E1A30'], ring: '#5A5A7A', far: '#3A2C6A' },
  brume: { sky: ['#3A8A7A', '#B8E8C8'], floor: ['#5AA85A', '#1E5A3A'], ring: '#7A8A7A', far: '#6AA890' },
  blizzard: { sky: ['#8AB8E0', '#E8F6FF'], floor: ['#E8F6FF', '#9AC0E0'], ring: '#A8C0D8', far: '#B8D4EE' },
};
export function arenaBG(w = 'clair') {
  const A = ARENA[w] || ARENA.clair; const u = gid();
  const side = {
    clair: `${cloud(60, 110, .8)}${cloud(320, 160, .6)}${farIsle(320, 230, .5, .8, A.far)}${farIsle(70, 250, .4, .7, A.far)}`,
    pluie: `${cloud(80, 90, 1.1, .9, '#8A98B0', '#5A6880')}${cloud(300, 120, 1, .9, '#7A88A0', '#4A5870')}${farIsle(330, 240, .5, .6, A.far)}`,
    canicule: `<circle cx="300" cy="110" r="60" fill="#FFF0A0" opacity=".7"/><path d="M-10 300 L60 180 L100 230 L150 160 L210 250 L270 190 L330 240 L400 170 L400 320 L-10 320Z" fill="#7A2A14" opacity=".75"/><path d="M150 160 L158 176 M60 180 L66 196" stroke="#FF8A2A" stroke-width="4"/>`,
    orage: `${cloud(70, 90, 1.2, .95, '#4A3C7A', '#2A1E50')}${cloud(300, 110, 1.1, .95, '#3E3070', '#22163E')}${cloud(190, 60, .9, .9, '#5A4A8A', '#2A1E50')}<path d="M250 120 l-14 30 h10 l-12 34 l26 -42 h-10 l10 -22z" fill="#FFF36A" class="bolt"/>`,
    brume: `${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 48 - 10} 330 l24 -${R(90, 150, i)} l24 ${R(90, 150, i)}z" fill="#1E5A3A" opacity="${R(.35, .7, i + 1)}"/>`).join('')}<rect y="250" width="390" height="120" fill="#E8FFF0" opacity=".25"/>`,
    blizzard: `<path d="M-10 300 L50 200 L90 240 L150 170 L210 240 L260 190 L320 250 L400 180 L400 320 L-10 320Z" fill="#F4FAFF" opacity=".9"/><path d="M50 200 l10 14 M150 170 l12 18 M260 190 l10 16" stroke="#B8D4EE" stroke-width="4"/>`,
  }[w];
  const floorFx = {
    pluie: Array.from({ length: 7 }, (_, i) => `<ellipse cx="${R(40, 350, i + 2)}" cy="${R(420, 760, i + 3)}" rx="${R(16, 30, i)}" ry="5" fill="#8AC8FF" opacity=".35" class="shimmer"/>`).join(''),
    canicule: Array.from({ length: 6 }, (_, i) => { const x = R(30, 360, i + 5), y = R(420, 780, i + 6); return `<path d="M${x} ${y} l14 6 l10 -4 l12 8" stroke="#FF7A1E" stroke-width="3" fill="none" class="hglow"/>`; }).join(''),
    blizzard: Array.from({ length: 6 }, (_, i) => { const x = R(30, 360, i + 5), y = R(420, 780, i + 6); return `<path d="M${x - 6} ${y} L${x} ${y - 22} L${x + 6} ${y}Z" fill="#E8FAFF" stroke="#7AA8D0" stroke-width="1.5"/>`; }).join(''),
    brume: Array.from({ length: 8 }, (_, i) => `<circle cx="${R(30, 360, i + 15)}" cy="${R(420, 780, i + 16)}" r="3" fill="#FF8FC8"/>`).join(''),
    orage: '', clair: Array.from({ length: 10 }, (_, i) => `<circle cx="${R(30, 360, i + 15)}" cy="${R(420, 780, i + 16)}" r="2.6" fill="${i % 2 ? '#FFE04A' : '#fff'}"/>`).join(''),
  }[w];
  return `<svg class="arena-bg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A.sky[0]}"/><stop offset="1" stop-color="${A.sky[1]}"/></linearGradient>
  <radialGradient id="${u}f" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="${A.floor[0]}"/><stop offset="1" stop-color="${A.floor[1]}"/></radialGradient>
  <radialGradient id="${u}r" cx=".5" cy=".5"><stop offset="0" stop-color="#BFF4FF"/><stop offset="1" stop-color="#3AA8FF" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}rk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5A40"/><stop offset="1" stop-color="#2A1A0E"/></linearGradient></defs>
  <rect width="390" height="844" fill="url(#${u}s)"/>${side}
  <path d="M-40 380 C40 300 350 300 430 380 L430 900 L-40 900Z" fill="url(#${u}rk)"/>
  <ellipse cx="195" cy="520" rx="300" ry="250" fill="url(#${u}f)"/>
  <ellipse cx="195" cy="520" rx="300" ry="250" fill="none" stroke="#fff" stroke-width="3" opacity=".15"/>
  ${floorFx}
  <ellipse cx="195" cy="560" rx="230" ry="70" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 14" opacity=".18"/>
  ${[[34, 330], [356, 340], [24, 600], [366, 600]].map(([x, y]) => `<path d="M${x - 14} ${y} l6 -46 l10 -8 l12 54z" fill="#8A8A9A" stroke="#3A3A4A" stroke-width="2.4"/><path d="M${x - 4} ${y - 40} l2 30" stroke="#BFF0FF" stroke-width="2" opacity=".6"/>`).join('')}
  </svg>`;
}
export function pedestal(el) {
  const k = ['feu', 'eau', 'foudre', 'nature'].includes(el) ? el : 'nature';
  return `<img class="ped" src="img/ped/${k}.webp" alt="" draggable="false">`;
}

// ================= Icônes d'attaques =================
const GLYPH = {
  claw: '<path d="M8 20 C10 13 13 8 17 5 M12 21 C14 15 17 10 21 8 M16 22 C18 18 20 15 23 13" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  breath: '<path d="M4 12 C8 8 12 9 14 12 C12 15 8 16 4 12Z" fill="#fff"/><path d="M13 12 C16 8 20 6 22 4 C21 9 22 12 22 12 C22 12 21 15 22 20 C20 18 16 16 13 12Z" fill="#fff" opacity=".85"/>',
  rain: '<path d="M6 6 l3 7 M12 4 l3 7 M18 6 l3 7 M8 14 l3 7 M15 13 l3 7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  boost: '<path d="M12 3 l7 8 h-4 v9 h-6 v-9 h-4z" fill="#fff"/>',
  bite: '<path d="M4 8 C8 4 16 4 20 8 L17 10 L15 8 L13 10 L11 8 L9 10 L7 8Z M4 16 C8 20 16 20 20 16 L17 14 L15 16 L13 14 L11 16 L9 14 L7 16Z" fill="#fff"/>',
  ice: '<path d="M12 3 V21 M4 7.5 L20 16.5 M20 7.5 L4 16.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M10 5 l2 2 2-2 M10 19 l2 -2 2 2" stroke="#fff" stroke-width="1.6" fill="none"/>',
  wave: '<path d="M3 16 C6 10 10 10 12 14 C14 18 18 18 21 12 M3 11 C6 5 10 5 12 9 C14 13 18 13 21 7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  heal: '<path d="M12 21 S3 15 3 9 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 9 C21 15 12 21 12 21Z" fill="#fff"/><path d="M12 10 v6 M9 13 h6" stroke="#4CC94A" stroke-width="2.2"/>',
  tail: '<path d="M4 18 C10 18 12 12 10 8 C14 8 18 10 20 14 L22 10 L21 17 L15 16 L18 14 C16 12 14 12 13 12 C13 16 10 20 4 20Z" fill="#fff"/>',
  bolt: '<path d="M14 2 L5 14 h6 l-2 8 10 -13 h-6z" fill="#fff"/>',
  chain: '<path d="M3 8 L9 12 L7 14 L13 18 M11 4 L17 9 L15 11 L21 16" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/>',
  shield: '<path d="M12 3 L5 6 v5 c0 5 3 8.5 7 10 4 -1.5 7 -5 7 -10 V6z" fill="#fff"/><path d="M12 6 v12" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/>',
  vine: '<path d="M4 20 C8 14 6 10 12 8 C16 7 18 4 20 3" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 12 C6 10 5 8 6 6 C9 7 10 9 9 12Z M15 8 C17 10 19 10 21 9 C19 6 17 6 15 8Z" fill="#fff"/>',
  thorns: '<path d="M4 18 C8 16 14 16 20 18" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M6 17 l-1 -6 3 5 M11 16 l0 -8 2 8 M16 16 l2 -6 0 6" fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="6" r="2.4" fill="#fff"/>',
  flower: '<g fill="#fff"><circle cx="12" cy="7" r="3.6"/><circle cx="17" cy="11" r="3.6"/><circle cx="15" cy="17" r="3.6"/><circle cx="9" cy="17" r="3.6"/><circle cx="7" cy="11" r="3.6"/></g><circle cx="12" cy="12.5" r="2.6" fill="#FFD23F"/>',
  bark: '<path d="M6 4 h12 v16 h-12z" fill="#fff"/><path d="M9 6 v12 M12 5 v14 M15 6 v12" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>',
  star: '<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#fff"/>',
  rest: '<path d="M4 14 a8 8 0 0 0 16 0" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M12 3 l-4 7 h3 l-2 6 6 -8 h-3 l2 -5z" fill="#fff"/>',
  duo: '<circle cx="8" cy="9" r="4" fill="#fff"/><circle cx="16" cy="9" r="4" fill="#fff" opacity=".8"/><path d="M2 21 c0 -5 3 -7 6 -7 s6 2 6 7z M10 21 c0 -5 3 -7 6 -7 s6 2 6 7z" fill="#fff"/>',
};
const SKG = { griffe: 'claw', souffle: 'breath', braises: 'rain', rage: 'boost', morsure: 'bite', jetglace: 'ice', maree: 'wave', source: 'heal', queue: 'tail', eclair: 'bolt', chaine: 'chain', statique: 'shield', liane: 'vine', epines: 'thorns', floraison: 'flower', ecorce: 'bark', vapeur: 'wave', magma: 'breath', cendre: 'flower', tempete: 'wave', marais: 'thorns', orageli: 'bolt', soleil: 'star', abysse: 'ice', aurore: 'heal', neant: 'star', rest: 'rest', duo: 'duo', ult: 'star' };
const ECOL = { feu: ['#FFB86A', '#E8401A', '#7A1A00'], eau: ['#9FE6FF', '#1E82E8', '#0A3A80'], foudre: ['#E0B8FF', '#8A44E8', '#3A1080'], nature: ['#C8F28A', '#3AA83A', '#1A5A1A'] };
export function skillIcon(id, el, s = 36) {
  const [a, b, c] = ECOL[el] || ECOL.feu; const u = gid();
  return `<svg class="ski" width="${s}" height="${s}" viewBox="0 0 40 40"><defs><radialGradient id="${u}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2A0"/><stop offset=".5" stop-color="#E8A820"/><stop offset="1" stop-color="#8A5A08"/></linearGradient></defs>
  <circle cx="20" cy="20" r="19" fill="url(#${u}r)" stroke="#4A2A00" stroke-width="1.4"/><circle cx="20" cy="20" r="15.5" fill="url(#${u})" stroke="#4A2A00" stroke-width="1.2"/>
  <g transform="translate(8 8)" filter="none">${GLYPH[SKG[id] || 'claw']}</g><ellipse cx="15" cy="11" rx="8" ry="4" fill="#fff" opacity=".3"/></svg>`;
}

// ================= v0.4 : décorations de l'île (dessinées en code) =================
export function decoSVG(id, size) {
  const u = 'dc' + (UID++); const W = size ? `width="${size}" height="${size}"` : '';
  const sh = `<ellipse cx="30" cy="66" rx="20" ry="4" fill="rgba(0,40,0,.28)"/>`;
  const art = {
    lanterne: `${sh}<rect x="22" y="56" width="16" height="9" rx="2" fill="#A8A090" stroke="#4A4438" stroke-width="1.6"/><rect x="27" y="36" width="6" height="21" fill="#B8B0A0" stroke="#4A4438" stroke-width="1.6"/><path d="M18 36h24l-4-12H22z" fill="#C8C0B0" stroke="#4A4438" stroke-width="1.6"/><rect x="23" y="24" width="14" height="10" fill="#FFE08A" stroke="#4A4438" stroke-width="1.6" class="dglow"/><path d="M16 24h28L30 12z" fill="#8A8070" stroke="#4A4438" stroke-width="1.6" stroke-linejoin="round"/><circle cx="30" cy="29" r="9" fill="#FFE08A" opacity=".35" class="dglow"/>`,
    champis: `${sh}${[[14, 60, 9, '#E83A3A'], [30, 56, 12, '#FF5A4A'], [46, 61, 8, '#E83A3A'], [22, 64, 6, '#FFB0C8'], [39, 65, 6, '#FFB0C8']].map(([x, y, r, c]) => `<rect x="${x - r * .25}" y="${y - r * .6}" width="${r * .5}" height="${r * .9}" rx="2" fill="#FFF3DD" stroke="#6A4A2A" stroke-width="1.2"/><path d="M${x - r} ${y - r * .5} a${r} ${r * .8} 0 0 1 ${r * 2} 0z" fill="${c}" stroke="#6A1A10" stroke-width="1.4"/><circle cx="${x - r * .35}" cy="${y - r * .85}" r="${r * .18}" fill="#fff"/><circle cx="${x + r * .35}" cy="${y - r * .7}" r="${r * .14}" fill="#fff"/>`).join('')}`,
    banniere: `${sh}<rect x="28" y="6" width="4" height="60" rx="2" fill="#8A5A2A" stroke="#4A2A10" stroke-width="1.2"/><circle cx="30" cy="6" r="3.5" fill="#FFD23F" stroke="#6A4300" stroke-width="1.2"/><path d="M32 10h22l-6 10 6 10H32z" fill="#3BA3FF" stroke="#123E7A" stroke-width="1.6" stroke-linejoin="round" class="dflag"/><path d="M38 16c3 3 6 3 9 0M38 23c3 3 6 3 9 0" stroke="#FFD23F" stroke-width="2" fill="none"/>`,
    arbre: `${sh}<path d="M27 66c2-10 0-20-3-30h12c-3 10-5 20-3 30z" fill="#7A4A2A" stroke="#3A2010" stroke-width="1.6"/><circle cx="20" cy="30" r="13" fill="#FFB0D0" stroke="#B04A7A" stroke-width="1.6"/><circle cx="40" cy="28" r="14" fill="#FFC2DA" stroke="#B04A7A" stroke-width="1.6"/><circle cx="30" cy="17" r="14" fill="#FFD0E4" stroke="#B04A7A" stroke-width="1.6"/>${[[16, 26], [36, 20], [44, 32], [26, 34], [30, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}`,
    fontaine: `${sh}<ellipse cx="30" cy="58" rx="24" ry="8" fill="#B8C8D8" stroke="#3A4A5A" stroke-width="1.6"/><ellipse cx="30" cy="56" rx="19" ry="5" fill="#6AD8FF"/><rect x="26" y="30" width="8" height="26" fill="#C8D4E0" stroke="#3A4A5A" stroke-width="1.6"/><ellipse cx="30" cy="30" rx="12" ry="4" fill="#C8D4E0" stroke="#3A4A5A" stroke-width="1.6"/><path d="M30 28c-2-8 0-14 0-18M30 12c-6 2-10 8-12 16M30 12c6 2 10 8 12 16" stroke="#A8E6FF" stroke-width="2.4" fill="none" stroke-linecap="round" class="dwater"/>`,
    arche: `${sh}<path d="M10 66V30a20 20 0 0 1 40 0v36h-7V30a13 13 0 0 0-26 0v36z" fill="#5BC94E" stroke="#1E5A20" stroke-width="1.6"/>${[[12, 40], [12, 54], [16, 24], [26, 12], [38, 13], [46, 26], [48, 42], [48, 56]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="${['#FF8FC8', '#FFE04A', '#B46BFF', '#fff'][i % 4]}" stroke="#7A2A5A" stroke-width="1"/>`).join('')}`,
    totem: `${sh}<rect x="20" y="10" width="20" height="56" rx="3" fill="#8A5A2A" stroke="#3A2010" stroke-width="1.6"/>${[['#FF6A2B', 16], ['#2FA8FF', 29], ['#9B5CFF', 42], ['#4CC94A', 55]].map(([c, y]) => `<circle cx="30" cy="${y}" r="5.5" fill="${c}" stroke="#fff" stroke-width="1.6" class="dglow"/>`).join('')}<path d="M14 12h32l-4-6H18z" fill="#FFD23F" stroke="#6A4300" stroke-width="1.4"/>`,
    statue: `${sh}<rect x="14" y="54" width="32" height="12" rx="2" fill="#B8B0A0" stroke="#4A4438" stroke-width="1.6"/><path d="M20 54c0-10 4-18 10-22-4-6-2-14 4-16l6-6 2 7c4 2 6 7 4 12l-6-1c2 6 4 14 0 26z" fill="#D0C8B8" stroke="#4A4438" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 40c-8-4-12-12-10-20 4 6 10 8 14 8" fill="#C0B8A8" stroke="#4A4438" stroke-width="1.6"/><circle cx="38" cy="18" r="1.6" fill="#4A4438"/>`,
    cristal: `${sh}<defs><linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0F8FF"/><stop offset=".5" stop-color="#9AD8FF"/><stop offset="1" stop-color="#B48CFF"/></linearGradient></defs><path d="M30 4l10 22-4 38H24l-4-38z" fill="url(#${u}c)" stroke="#3A4A8A" stroke-width="1.6" stroke-linejoin="round" class="dglow"/><path d="M14 40l6-10 4 34h-8zM46 40l-6-10-4 34h8z" fill="url(#${u}c)" stroke="#3A4A8A" stroke-width="1.4" opacity=".9"/><path d="M30 4v60M26 20l4 6 4-6" stroke="#fff" stroke-width="1.4" opacity=".7" fill="none"/>`,
    oeufor: `${sh}<defs><radialGradient id="${u}g" cx=".35" cy=".3"><stop offset="0" stop-color="#FFF6C4"/><stop offset=".5" stop-color="#FFD23F"/><stop offset="1" stop-color="#C07A00"/></radialGradient></defs><rect x="16" y="56" width="28" height="10" rx="3" fill="#8A5A2A" stroke="#3A2010" stroke-width="1.6"/><path d="M30 8c11 0 18 18 18 30 0 11-8 19-18 19s-18-8-18-19C12 26 19 8 30 8z" fill="url(#${u}g)" stroke="#6A4300" stroke-width="1.8" class="dglow"/><path d="M18 34l6-4 6 4 6-4 6 4" stroke="#FF8A1E" stroke-width="2" fill="none"/><ellipse cx="24" cy="20" rx="3" ry="5" fill="#fff" opacity=".7"/>`,
    sapin: `${sh}<rect x="27" y="56" width="6" height="10" fill="#7A4A2A" stroke="#3A2010" stroke-width="1.4"/><path d="M30 4l14 20h-6l10 14h-7l9 18H10l9-18h-7l10-14h-6z" fill="#2E8B3E" stroke="#12401A" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 22l8-3 8 3M17 36l13-4 13 4M13 50l17-5 17 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>${[[22, 30, '#FF3B3B'], [38, 42, '#FFD23F'], [26, 47, '#3BA3FF'], [35, 26, '#FF8FC8'], [20, 52, '#FFD23F'], [42, 53, '#FF3B3B']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" class="dglow"/>`).join('')}<path d="M30 0l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#FFD23F" stroke="#8A5A00" stroke-width="1"/>`,
    bonhomme: `${sh}<circle cx="30" cy="52" r="14" fill="#fff" stroke="#9AB0C8" stroke-width="1.6"/><circle cx="30" cy="30" r="10" fill="#fff" stroke="#9AB0C8" stroke-width="1.6"/><rect x="21" y="12" width="18" height="10" rx="2" fill="#2A2A3A"/><rect x="17" y="20" width="26" height="3" rx="1.5" fill="#2A2A3A"/><circle cx="26" cy="28" r="1.6" fill="#1A1A2A"/><circle cx="34" cy="28" r="1.6" fill="#1A1A2A"/><path d="M30 31l7 2-7 1z" fill="#FF8A1E"/><path d="M21 38q9 5 18 0l-2 4q-7 3-14 0z" fill="#D8303A"/><circle cx="30" cy="48" r="1.8" fill="#2A2A3A"/><circle cx="30" cy="55" r="1.8" fill="#2A2A3A"/>`,
    trophee: `${sh}<rect x="18" y="56" width="24" height="10" rx="2" fill="#8A5A2A" stroke="#3A2010" stroke-width="1.4"/><path d="M18 12h24v14c0 9-5 16-12 16s-12-7-12-16z" fill="#FFD23F" stroke="#8A5A00" stroke-width="1.6"/><path d="M18 16h-7c0 8 4 12 8 12M42 16h7c0 8-4 12-8 12" fill="none" stroke="#8A5A00" stroke-width="2.4"/><rect x="27" y="42" width="6" height="14" fill="#E8B800" stroke="#8A5A00" stroke-width="1.4"/><path d="M30 18l2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#fff" opacity=".85"/>`,
  }[id] || '';
  return `<svg class="deco d-${id}" viewBox="0 0 60 70" ${W}>${art}</svg>`;
}
// îlots d'extension flottants (à côté de l'île)
export function isletSVG(kind, built) {
  const u = 'il' + (UID++);
  const base = `<defs><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A6040"/><stop offset="1" stop-color="#3A2410"/></linearGradient><radialGradient id="${u}g" cx=".5" cy=".3"><stop offset="0" stop-color="#A8EC72"/><stop offset="1" stop-color="#4AAA3A"/></radialGradient></defs>
   <path d="M6 40c10-6 78-6 88 0-4 14-18 22-28 30-6 6-10 14-16 22-6-8-10-16-16-22C24 62 10 54 6 40z" fill="url(#${u}r)" stroke="#2A170A" stroke-width="1.8"/>
   <ellipse cx="50" cy="40" rx="45" ry="11" fill="url(#${u}g)" stroke="#2A6A22" stroke-width="1.8"/>`;
  const top = !built ? `<g opacity=".9"><circle cx="50" cy="26" r="13" fill="rgba(0,0,0,.45)" stroke="#fff" stroke-width="2"/><path d="M44 26v-4a6 6 0 0 1 12 0v4" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="42" y="26" width="16" height="10" rx="2" fill="#fff"/></g>`
    : kind === 'jardins' ? `${[[22, 38], [40, 40], [58, 40], [76, 38]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="3.5" fill="#7A4A2A"/><path d="M${x - 4} ${y - 1}q2-8 4-1q2-9 4 0" stroke="#3E9A3A" stroke-width="2" fill="none"/><circle cx="${x}" cy="${y - 7}" r="2.4" fill="${['#FF5A4A', '#FFD23F', '#FF8FC8', '#B46BFF'][i]}"/>`).join('')}<path d="M80 34V18l8 6-8 4" fill="#FF6A2B" stroke="#6A2A00" stroke-width="1.2"/>`
    : `<path d="M30 38V24h40v14" fill="#F4E8CC" stroke="#6A5A40" stroke-width="1.6"/><path d="M26 24l24-14 24 14z" fill="#3BA3FF" stroke="#123E7A" stroke-width="1.6" stroke-linejoin="round"/>${[34, 44, 56, 66].map(x => `<rect x="${x - 2}" y="25" width="4" height="13" fill="#E0D0B0" stroke="#6A5A40" stroke-width="1"/>`).join('')}<path d="M50 4l4 8-4 4-4-4z" fill="#B48CFF" stroke="#3A2A8A" stroke-width="1.2" class="dglow"/>`;
  return `<svg class="islet" viewBox="0 0 100 96">${base}${top}</svg>`;
}
