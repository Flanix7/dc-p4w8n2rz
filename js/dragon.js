// DRACOLIA — dragons dessinés en code (SVG) : 6 morphologies, ombrage en couches, liseré lumineux,
// reflets brillants, écailles, détails élémentaires lumineux et animations d'attente (respiration,
// clignement, battements d'ailes, queue). Aucun asset externe.
import { DRAGON } from './data.js';
let UID = 0;
export const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
};
const RIM = { feu: '#FFE07A', eau: '#C8F6FF', foudre: '#FFF27A', nature: '#E8FFB0' };
const EYE = { feu: '#E0520E', eau: '#1E7FE8', foudre: '#FFB21E', nature: '#3E9A2A' };
// morphologie par espèce
export const BODY = { braisillon: 'sit', gouttelin: 'sit', etincelle: 'sit', feuillu: 'sit', pyrocorne: 'quad', cendrelis: 'quad', eternyx: 'quad',
  marevoile: 'serpent', tempetin: 'serpent', abyssor: 'serpent', voltigrif: 'wyvern', fulgurain: 'wyvern', solarion: 'wyvern',
  sylvecorne: 'stocky', marecor: 'stocky', vaporis: 'crest', tempelierre: 'crest', aurelia: 'crest' };

const P = (x, y) => `${x.toFixed ? +x.toFixed(1) : x} ${y.toFixed ? +y.toFixed(1) : y}`;
function wingD(R, W, F, B, s) {
  const sc = p => [R[0] + (p[0] - R[0]) * s, R[1] + (p[1] - R[1]) * s];
  const w = sc(W), f = F.map(sc), b = sc(B);
  const pull = (a, c, k) => [(a[0] + c[0]) / 2 + (w[0] - (a[0] + c[0]) / 2) * k, (a[1] + c[1]) / 2 + (w[1] - (a[1] + c[1]) / 2) * k];
  let d = `M${P(...R)} Q${P(R[0] + (w[0] - R[0]) * .4 + (w[1] - R[1]) * .12, R[1] + (w[1] - R[1]) * .55)} ${P(...w)} L${P(...f[0])}`;
  for (let i = 1; i < f.length; i++) { const c = pull(f[i - 1], f[i], .28); d += ` Q${P(...c)} ${P(...f[i])}`; }
  const c = pull(f[f.length - 1], b, .2); d += ` Q${P(...c)} ${P(...b)} Z`;
  const bones = f.map(p => `M${P(...w)} L${P(...p)}`).join(' ');
  return { d, bones, arm: `M${P(...R)} Q${P(R[0] + (w[0] - R[0]) * .4 + (w[1] - R[1]) * .12, R[1] + (w[1] - R[1]) * .55)} ${P(...w)}`, w };
}
// ---- géométrie des 6 morphologies (vue 3/4, tournée vers la droite, viewBox 200x200) ----
const T = {
  sit: {
    head: [112, 66, 1, 0], snout: 0,
    wings: { b: [[88, 98], [52, 40], [[14, 30], [8, 62], [22, 92]], [70, 112]], f: [[130, 94], [166, 36], [[196, 28], [198, 62], [186, 92]], [142, 112]] },
    tail: 'M80 160 C60 172 40 170 30 150 C26 142 28 132 34 128 C34 140 44 154 62 152 C70 150 76 146 82 142Z', tip: [31, 129, -40],
    body: 'M76 98 C66 118 64 150 76 170 C88 186 124 186 136 170 C148 150 142 116 128 96 C118 82 88 82 76 98Z',
    belly: 'M90 108 C84 126 86 156 98 174 C112 178 126 170 130 150 C132 130 126 112 118 102 C108 98 96 100 90 108Z', plates: [[92, 124, 126], [90, 138, 130], [92, 152, 128], [96, 165, 124]],
    farLegs: [], legs: ['M72 168 C62 168 58 182 66 188 C78 192 92 190 94 182 C94 172 84 164 72 168Z', 'M130 166 C142 164 150 176 146 186 C138 192 122 192 118 184 C114 176 120 168 130 166Z'],
    claws: [[66, 190], [76, 192], [86, 191], [126, 192], [134, 192], [142, 190]],
    arms: ['M96 120 C88 130 88 146 96 152 C102 156 108 150 106 144 C104 136 106 128 104 122Z', 'M124 118 C134 126 136 142 130 150 C124 156 116 150 118 144 C120 136 116 128 118 122Z'],
    neck: 'M92 98 C90 84 96 74 106 72 C118 72 126 82 124 98Z', spine: [[80, 96, -70], [74, 114, -95], [72, 134, -110], [74, 152, -125]], ground: [102, 188, 58],
  },
  quad: {
    head: [156, 60, .8, -6], snout: 10,
    wings: { b: [[100, 100], [78, 42], [[38, 34], [28, 64], [50, 92]], [92, 106]], f: [[116, 98], [104, 30], [[64, 14], [52, 42], [70, 78]], [112, 106]] },
    tail: 'M64 124 C40 130 22 128 12 108 C8 98 14 90 22 88 C20 102 30 114 46 114 C54 114 60 112 68 110Z', tip: [16, 92, -60],
    body: 'M56 122 C54 98 86 88 118 90 C146 92 164 106 162 128 C160 150 138 162 108 162 C78 162 58 148 56 122Z',
    belly: 'M70 140 C88 158 132 160 152 140 C150 154 130 164 108 164 C86 164 74 156 70 140Z', plates: [[84, 152, 96], [104, 157, 116], [126, 156, 138]],
    farLegs: ['M84 140 C80 156 82 170 84 184 L98 184 C98 172 98 160 100 148Z', 'M142 138 C140 156 142 170 142 184 L156 184 C156 170 156 156 158 142Z'],
    legs: ['M62 124 C52 144 56 166 62 186 L84 188 C86 176 84 164 90 152 C94 136 80 120 62 124Z', 'M128 132 C122 150 124 168 124 186 L146 188 C148 172 146 158 152 144 C156 128 138 122 128 132Z'],
    claws: [[64, 190], [72, 191], [80, 190], [126, 190], [134, 191], [142, 190]],
    arms: [], neck: 'M124 100 C134 82 144 70 156 62 L176 76 C166 84 160 96 158 114Z', spine: [[64, 104, -100], [82, 92, -80], [102, 88, -75], [122, 90, -60], [140, 78, -40]], ground: [104, 188, 70],
  },
  serpent: {
    head: [134, 54, .84, 0], snout: 6,
    wings: { b: [[118, 100], [86, 70], [[56, 62], [54, 84], [74, 100]], [112, 110]], f: [[132, 104], [164, 86], [[190, 80], [190, 100], [172, 114]], [138, 116]] },
    tail: 'M50 170 C34 172 18 164 12 148 C10 140 16 134 22 134 C22 146 30 156 46 156Z', tip: [18, 136, -80],
    body: 'M40 168 C30 148 52 134 92 134 C142 134 172 146 166 166 C160 184 112 190 80 188 C56 186 44 180 40 168Z',
    neck: 'M116 156 C88 138 84 106 98 84 C108 70 122 64 134 62 L154 80 C142 88 134 100 132 116 C130 132 140 142 156 148Z',
    belly: 'M104 146 C92 126 94 102 106 86 L122 92 C112 106 110 122 116 140 Z', plates: [[56, 178, 90]],
    farLegs: [], legs: [], claws: [], arms: [], spine: [[100, 92, -150], [96, 108, -170], [98, 124, 170], [60, 138, -80], [86, 134, -90], [140, 138, -90]], ground: [100, 188, 72],
  },
  wyvern: {
    head: [130, 46, .74, -6], snout: 14,
    wings: { b: [[98, 100], [54, 30], [[6, 16], [2, 56], [14, 96], [42, 122]], [90, 124]], f: [[126, 98], [168, 26], [[198, 6], [200, 50], [190, 90], [164, 118]], [132, 122]] },
    tail: 'M96 162 C76 178 46 182 26 176 C16 172 12 166 14 160 C30 168 54 166 74 156 C84 150 92 146 98 140Z', tip: [14, 162, 190],
    body: 'M88 104 C78 124 80 152 92 168 C104 180 128 178 136 162 C144 142 138 118 128 102 C120 90 96 90 88 104Z',
    belly: 'M100 108 C94 126 96 152 104 170 C116 172 126 162 128 146 C130 128 124 112 118 104Z', plates: [[100, 124, 124], [98, 138, 128], [100, 152, 126]],
    farLegs: [], legs: ['M86 150 C74 158 74 176 80 186 L100 188 C100 178 98 170 104 164 C108 154 98 144 86 150Z', 'M126 148 C140 152 142 172 138 186 L120 188 C120 178 122 170 116 164 C112 154 116 146 126 148Z'],
    claws: [[82, 190], [90, 191], [98, 190], [122, 190], [130, 191], [138, 189]],
    arms: [], neck: 'M104 104 C98 84 104 64 116 52 L136 60 C126 70 124 86 126 102Z', spine: [[96, 76, -100], [92, 96, -100], [84, 118, -110], [84, 140, -120]], ground: [108, 188, 60],
  },
  stocky: {
    head: [110, 70, .96, 0], snout: 2,
    wings: { b: [[76, 100], [50, 62], [[24, 56], [20, 82], [38, 98]], [70, 110]], f: [[140, 98], [168, 60], [[190, 54], [196, 78], [180, 96]], [146, 110]] },
    tail: 'M62 160 C42 172 22 168 14 150 C10 140 14 132 22 130 C22 144 32 154 50 150 C56 148 60 146 64 142Z', tip: [20, 132, -60],
    body: 'M50 132 C48 100 76 86 104 86 C134 86 160 102 158 134 C156 164 134 182 104 182 C76 182 52 164 50 132Z',
    belly: 'M72 116 C64 140 70 168 90 178 C104 182 122 180 134 168 C146 150 142 124 130 110 C112 104 86 104 72 116Z', plates: [[74, 126, 136], [70, 142, 140], [74, 158, 136], [84, 171, 124]],
    farLegs: [], legs: ['M60 160 C46 164 44 182 54 190 C68 194 86 192 88 182 C88 170 76 156 60 160Z', 'M146 158 C160 160 164 178 156 188 C144 194 124 192 120 184 C116 172 130 156 146 158Z'],
    claws: [[54, 192], [64, 194], [74, 193], [134, 193], [144, 193], [154, 191]],
    arms: ['M78 122 C68 132 70 150 80 154 C88 158 94 150 90 144 C88 136 90 128 88 124Z', 'M134 122 C146 130 146 148 138 154 C130 158 124 150 128 144 C130 136 126 128 128 124Z'],
    neck: '', spine: [[56, 112, -110], [56, 132, -120], [60, 150, -130], [74, 96, -80], [92, 88, -80]], ground: [104, 190, 66],
  },
  crest: {
    head: [112, 64, .96, 0], snout: 2, frill: true,
    wings: { b: [[88, 100], [56, 50], [[20, 44], [14, 74], [28, 100]], [72, 114]], f: [[130, 96], [164, 46], [[194, 40], [198, 72], [184, 100]], [142, 114]] },
    tail: 'M84 166 C70 182 44 186 26 172 C18 164 20 154 28 150 C32 162 46 170 64 166 C72 164 78 160 84 154Z', tip: [26, 152, -110],
    body: 'M78 100 C68 120 68 150 78 170 C90 186 124 186 134 170 C146 150 140 118 126 98 C116 86 90 86 78 100Z',
    belly: 'M92 110 C86 128 88 156 98 174 C112 178 124 170 128 150 C130 130 124 114 116 104 C106 100 96 102 92 110Z', plates: [[92, 126, 126], [90, 140, 128], [92, 154, 126], [96, 166, 122]],
    farLegs: [], legs: ['M74 168 C64 168 60 182 68 188 C80 192 94 190 96 182 C96 172 86 164 74 168Z', 'M128 166 C140 164 148 176 144 186 C136 192 120 192 116 184 C112 176 118 168 128 166Z'],
    claws: [[68, 190], [78, 192], [88, 191], [124, 192], [132, 192], [140, 190]],
    arms: ['M98 120 C90 130 90 146 98 152 C104 156 110 150 108 144 C106 136 108 128 106 122Z', 'M122 118 C132 126 134 142 128 150 C122 156 114 150 116 144 C118 136 114 128 116 122Z'],
    neck: 'M94 100 C92 86 98 76 108 74 C120 74 126 84 124 100Z', spine: [[82, 98, -70], [76, 116, -95], [74, 136, -110], [76, 154, -125]], ground: [102, 188, 56],
  },
};

// ---- détails élémentaires ----
function deco(el, x, y, rot, s, u, big) {
  const g = (inner, cls = '') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><g class="${cls}">${inner}</g></g>`;
  if (el === 'feu') return g(`<ellipse cx="0" cy="-10" rx="${big ? 16 : 11}" ry="${big ? 20 : 15}" fill="url(#${u}gf)"/><path d="M0 4 C-12 -2 -10 -16 -4 -24 C-4 -16 2 -16 1 -22 C8 -16 12 -4 0 4Z" fill="url(#${u}fl)" stroke="#7A1A00" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 2 C-5 -2 -4 -9 -1 -12 C1 -8 4 -6 1 2Z" fill="#FFF6B0"/>`, 'dr-flk');
  if (el === 'eau') return g(`<ellipse cx="0" cy="-10" rx="10" ry="14" fill="url(#${u}gw)"/><path d="M-6 2 L-4 -16 L0 -26 L5 -15 L6 2Z" fill="url(#${u}cr)" stroke="#0E3A70" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 -26 L0 2 M-4 -16 L5 -15" stroke="#fff" stroke-width="1" opacity=".7"/><path d="M-4 -14 L-2 -22" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`, 'dr-shim');
  if (el === 'foudre') return g(`<ellipse cx="0" cy="-10" rx="10" ry="14" fill="url(#${u}gz)"/><path d="M2 2 L-6 -8 L0 -8 L-5 -22 L7 -6 L1 -6 L6 2Z" fill="#FFE44A" stroke="#6A4300" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6" cy="-20" r="1.6" fill="#fff" class="dr-tw"/>`, 'dr-zz');
  return g(`<ellipse cx="0" cy="-10" rx="9" ry="13" fill="url(#${u}gn)"/><path d="M0 4 C-10 -4 -10 -18 0 -26 C10 -18 10 -4 0 4Z" fill="url(#${u}lf)" stroke="#1E5A20" stroke-width="1.5"/><path d="M0 3 L0 -22 M0 -8 L-5 -13 M0 -14 L5 -19 M0 -4 L4 -8" stroke="#1E6A20" stroke-width="1.1" fill="none" opacity=".8"/>`, 'dr-sway');
}

export function dragonSVG(spId, opt = {}) {
  const sp = DRAGON[spId]; const L = sp.look; const u = 'k' + (UID++); const B = T[BODY[spId] || 'sit'];
  const c1 = L.c1, c2 = L.c2, c3 = L.c3, c4 = L.c4; const ol = shade(c2, -.5);
  const els = Array.isArray(L.deco) ? L.deco : [L.deco]; const e0 = els[0], e1 = els[1] || els[0];
  const rim = RIM[e0], eye = EYE[e0];
  const defs = []; let ci = 0;
  const skin = (d, fill = `url(#${u}b)`, scales = true, sw = 3.2) => { if (!d) return ''; const id = `${u}c${ci++}`; defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#${u}sh)"/>${scales ? `<path d="${d}" fill="url(#${u}sc)"/>` : ''}<path d="${d}" fill="none" stroke="url(#${u}rim)" stroke-width="7" clip-path="url(#${id})"/><path d="${d}" fill="none" stroke="${ol}" stroke-width="${sw}" stroke-linejoin="round"/>`; };
  const W = (L.wing || 1) * ({ quad: .78, serpent: .9, wyvern: .84 }[BODY[spId]] || 1); const wb = wingD(...B.wings.b, W), wf = wingD(...B.wings.f, W);
  const wing = (w, cls, org) => `<g class="${cls}" style="transform-origin:${org}"><path d="${w.d}" fill="url(#${u}w)"/><path d="${w.d}" fill="url(#${u}wsh)"/><path d="${w.bones}" stroke="${shade(c2, -.25)}" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/><path d="${w.d}" fill="none" stroke="${ol}" stroke-width="3" stroke-linejoin="round"/><path d="${w.arm}" stroke="${ol}" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="${w.arm}" stroke="${c1}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${P(w.w[0], w.w[1])} l-4 -6 l6 3z" fill="${c3}" stroke="${ol}" stroke-width="1.2"/></g>`;
  const [rbx, rby] = B.wings.b[0], [rfx, rfy] = B.wings.f[0];
  // dos : piquants élémentaires
  const spines = B.spine.slice(0, Math.max(3, Math.min(B.spine.length, (L.spikes || 4) - 1))).map(([x, y, a], i) => deco(i % 2 ? e1 : e0, x, y, a + 90, .7 + (sp.legend ? .15 : 0), u)).join('');
  const tip = deco(e0, B.tip[0], B.tip[1], B.tip[2] + 90, 1.25, u, true);
  // tête
  const k = B.snout; const fierce = ['wyvern', 'quad', 'stocky'].includes(BODY[spId]) || sp.legend;
  const horns = [
    `<path d="M92 44 C84 26 72 18 60 16 C70 24 76 34 80 50Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M122 40 C126 22 136 12 150 8 C142 18 138 30 134 46Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M86 40 C80 30 74 25 68 22 M128 34 C132 24 138 18 144 13" stroke="#fff" stroke-width="1.4" opacity=".55" fill="none"/>`,
    `<path d="M94 44 L86 12 L104 40Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M120 40 L134 8 L134 44Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M90 34 L88 18 M128 30 L133 14" stroke="#fff" stroke-width="1.4" opacity=".6"/>`,
    `<path d="M90 46 C70 40 58 22 70 10 C80 2 96 8 92 20 C88 14 78 14 78 22 C80 32 92 34 98 42Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M124 40 C142 30 150 12 140 4 C130 -2 118 6 124 16 C126 10 134 10 134 17 C134 26 124 30 118 38Z" fill="url(#${u}h)" stroke="${ol}" stroke-width="2.2" stroke-linejoin="round"/><path d="M74 14 C70 20 72 28 80 32 M136 8 C142 14 140 22 132 28" stroke="${shade(c4, -.4)}" stroke-width="1.6" fill="none" opacity=".6"/>`,
  ][L.horn || 0];
  const frill = B.frill ? `<g class="dr-frill" style="transform-origin:104px 62px">${[-70, -40, -10, 20, 50].map(a => `<path d="M104 62 L${104 + Math.cos((a - 90) * Math.PI / 180) * 68} ${62 + Math.sin((a - 90) * Math.PI / 180) * 68}" stroke="${ol}" stroke-width="3.4" stroke-linecap="round"/>`).join('')}<path d="M104 62 ${[-70, -40, -10, 20, 50].map((a, i) => { const r = 66; const x = 104 + Math.cos((a - 90) * Math.PI / 180) * r, y = 62 + Math.sin((a - 90) * Math.PI / 180) * r; return `${i ? 'Q' + P(104 + Math.cos((a - 105) * Math.PI / 180) * r * .78, 62 + Math.sin((a - 105) * Math.PI / 180) * r * .78) : 'L'} ${P(x, y)}`; }).join(' ')} Z" fill="url(#${u}w)" stroke="${ol}" stroke-width="2.6" stroke-linejoin="round" opacity=".95"/>${[-70, -40, -10, 20, 50].map(a => `<path d="M104 62 L${104 + Math.cos((a - 90) * Math.PI / 180) * 63} ${62 + Math.sin((a - 90) * Math.PI / 180) * 63}" stroke="${shade(c4, -.35)}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}</g>` : '';
  const headDeco = {
    feu: `<g class="dr-flk"><ellipse cx="114" cy="20" rx="14" ry="16" fill="url(#${u}gf)"/><path d="M106 34 C100 22 106 14 112 8 C112 16 120 16 118 24 C124 20 126 26 124 34Z" fill="url(#${u}fl)" stroke="${ol}" stroke-width="2" stroke-linejoin="round"/><path d="M110 32 C108 26 110 22 113 18 C114 24 118 26 117 32Z" fill="#FFF6B0"/></g>`,
    eau: `<path d="M138 60 C154 54 162 60 164 70 C154 66 146 68 140 72Z" fill="url(#${u}cr)" stroke="${ol}" stroke-width="2"/><path d="M80 58 C66 52 60 58 58 66 C66 64 74 66 80 70Z" fill="url(#${u}cr)" stroke="${ol}" stroke-width="2"/><g class="dr-shim"><path d="M108 36 L112 18 L118 36Z" fill="url(#${u}cr)" stroke="${ol}" stroke-width="1.8"/><path d="M112 20 L113 34" stroke="#fff" stroke-width="1.2"/></g>`,
    foudre: `<g class="dr-zz"><ellipse cx="110" cy="22" rx="12" ry="14" fill="url(#${u}gz)"/><path d="M106 36 L102 22 L110 26 L108 10 L118 30 L110 28 L114 38Z" fill="#FFE44A" stroke="${ol}" stroke-width="1.8" stroke-linejoin="round"/></g>`,
    nature: `<g transform="translate(108 30)"><g class="dr-sway"><path d="M-14 4 C-20 -6 -12 -12 -4 -6Z" fill="url(#${u}lf)" stroke="#1E5A20" stroke-width="1.4"/><circle r="5" cx="-6" cy="0" fill="#FF8FC8" stroke="${ol}" stroke-width="1.5"/><circle r="5" cx="6" cy="0" fill="#FF8FC8" stroke="${ol}" stroke-width="1.5"/><circle r="5" cx="0" cy="-6" fill="#FFA8D6" stroke="${ol}" stroke-width="1.5"/><circle r="5" cx="0" cy="6" fill="#FF8FC8" stroke="${ol}" stroke-width="1.5"/><circle r="3.5" fill="#FFE04A" stroke="${ol}" stroke-width="1.2"/></g></g>`,
  }[e1];
  const crown = L.crown ? `<path d="M96 30 L100 14 L108 25 L114 10 L120 25 L128 14 L130 32 Z" fill="url(#${u}g)" stroke="${ol}" stroke-width="2" stroke-linejoin="round"/><circle cx="114" cy="22" r="2.8" fill="#FF3D7F" stroke="${ol}" stroke-width="1"/><circle cx="102" cy="26" r="1.8" fill="#3BF0FF"/><circle cx="126" cy="26" r="1.8" fill="#3BF0FF"/><path d="M100 18 L101 26" stroke="#fff" stroke-width="1.2" opacity=".8"/>` : '';
  const headShape = `M74 64 C72 42 90 30 110 30 C132 30 148 42 148 60 C150 66 ${160 + k} 70 ${162 + k} 80 C${164 + k} 94 ${150 + k} 102 ${134 + k * .5} 102 C120 104 104 104 92 100 C80 94 74 80 74 64Z`;
  const snout = `M120 78 C132 72 ${156 + k} 72 ${162 + k} 82 C${164 + k} 94 ${150 + k} 100 ${134 + k * .5} 100 C124 100 116 94 116 88 C116 84 117 80 120 78Z`;
  const eyeHtml = (cx, cy, rx, ry, ix, iy, irx, iry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${ol}" stroke-width="2.2"/><ellipse cx="${ix}" cy="${iy}" rx="${irx}" ry="${iry}" fill="url(#${u}eye)"/><ellipse cx="${ix + 1}" cy="${iy + 2}" rx="${irx * .52}" ry="${iry * .6}" fill="#120A08"/><circle cx="${ix - irx * .42}" cy="${iy - iry * .45}" r="${irx * .4}" fill="#fff"/><circle cx="${ix + irx * .45}" cy="${iy + iry * .55}" r="${irx * .2}" fill="#fff"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx + 1}" ry="${ry + 1}" fill="url(#${u}b)" stroke="${ol}" stroke-width="2" class="dr-lid" style="transform:scaleY(0);transform-box:fill-box;transform-origin:50% 0"/>`;
  const brows = fierce ? `<path d="M86 42 C94 44 102 48 108 52 M120 48 C126 44 132 42 138 42" stroke="${ol}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` : `<path d="M86 46 C92 42 100 42 106 46 M120 44 C126 41 132 42 136 46" stroke="${ol}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const [hx, hy, hs, hr] = B.head;
  const head = `<g class="dr-head"><g transform="translate(${hx} ${hy}) rotate(${hr}) scale(${hs}) translate(-112 -66)">${frill}${horns}
    ${skin(headShape)}${headDeco}${crown}
    ${skin(snout, `url(#${u}be)`, false, 1.8)}
    <ellipse cx="${148 + k}" cy="80" rx="2.6" ry="1.7" fill="${ol}"/><ellipse cx="${157 + k}" cy="81" rx="2.1" ry="1.4" fill="${ol}"/>
    <path d="M124 92 C134 98 ${148 + k} 96 ${156 + k} 90" stroke="${ol}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M136 95 l2 4.5 2-4" fill="#fff" stroke="${ol}" stroke-width="1"/>${fierce ? `<path d="M${146 + k} 93 l1.6 4 1.6-4.4" fill="#fff" stroke="${ol}" stroke-width="1"/>` : ''}
    <ellipse cx="96" cy="86" rx="7" ry="4" fill="#FF6A8A" opacity=".4"/>
    ${eyeHtml(100, 62, 13, fierce ? 13 : 15, 103, 64, 8.5, fierce ? 9.5 : 10.5)}${eyeHtml(128, 60, 9, fierce ? 10 : 12, 130, 62, 6, fierce ? 7.4 : 8.4)}
    ${brows}
    <path d="M84 50 C86 40 96 34 106 34" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".6"/><ellipse cx="${140 + k * .5}" cy="77" rx="7" ry="2.4" fill="#fff" opacity=".5"/>${B.frill ? `<path d="M${150 + k} 88 C${170 + k} 92 ${176 + k} 106 ${168 + k} 116 M${146 + k} 92 C${158 + k} 100 ${160 + k} 112 ${152 + k} 120" stroke="${c4}" stroke-width="2.6" fill="none" stroke-linecap="round" class="dr-wh"/>` : ''}</g></g>`;
  const legs = B.legs.map(d => skin(d)).join('');
  const far = B.farLegs.map(d => skin(d, `url(#${u}bd)`, false)).join('');
  const claws = B.claws.map(([x, y]) => `<path d="M${x - 3} ${y - 2} l3 5 l3 -5" fill="#FFF8E8" stroke="${ol}" stroke-width="1.2" stroke-linejoin="round"/>`).join('');
  const plates = B.plates.map(([x, y, x2]) => `<path d="M${x} ${y} Q${(x + x2) / 2} ${y + 4} ${x2} ${y}" stroke="${shade(c3, -.38)}" stroke-width="1.7" fill="none" opacity=".75"/>`).join('');
  const aura = sp.legend ? `<g class="dr-aura"><circle cx="100" cy="104" r="98" fill="url(#${u}au)"/><g class="dr-rays" style="transform-origin:100px 104px">${Array.from({ length: 12 }, (_, i) => `<path d="M100 104 L${100 + Math.cos(i * Math.PI / 6) * 100} ${104 + Math.sin(i * Math.PI / 6) * 100} L${100 + Math.cos(i * Math.PI / 6 + .12) * 100} ${104 + Math.sin(i * Math.PI / 6 + .12) * 100}Z" fill="${shade(c4, .5)}" opacity=".22"/>`).join('')}</g>${[[30, 60], [170, 50], [24, 150], [178, 140], [100, 14]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff" class="dr-tw" style="animation-delay:${i * .37}s"/>`).join('')}</g>` : '';
  const stars = L.stars ? [[72, 112], [92, 142], [116, 128], [62, 132], [130, 150], [104, 160]].map(([x, y], i) => `<path d="M${x} ${y - 4} l1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3z" fill="#FFF6C4" class="dr-tw" style="animation-delay:${i * .3}s"/>`).join('') : '';
  const pat = `<pattern id="${u}sc" width="12" height="9" patternUnits="userSpaceOnUse"><path d="M0 9 A6 6 0 0 1 12 9 M-6 4.5 A6 6 0 0 1 6 4.5 M6 4.5 A6 6 0 0 1 18 4.5" fill="none" stroke="${shade(c2, -.2)}" stroke-opacity=".28" stroke-width="1.1"/></pattern>`;
  const dl = (UID * .37 % 3).toFixed(2);
  const [gx, gy, gr] = B.ground;
  return `<svg class="drg t-${BODY[spId] || 'sit'}" viewBox="0 0 200 200" ${opt.size ? `width="${opt.size}" height="${opt.size}"` : ''} style="--dl:-${dl}s" aria-label="${sp.n}"><defs>
  <radialGradient id="${u}b" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${shade(c1, .5)}"/><stop offset=".42" stop-color="${c1}"/><stop offset="1" stop-color="${shade(c2, .05)}"/></radialGradient>
  <radialGradient id="${u}bd" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="${shade(c1, -.15)}"/><stop offset="1" stop-color="${shade(c2, -.2)}"/></radialGradient>
  <linearGradient id="${u}sh" x1=".2" y1=".1" x2=".85" y2="1"><stop offset=".45" stop-color="${c2}" stop-opacity="0"/><stop offset="1" stop-color="${shade(c2, -.3)}" stop-opacity=".6"/></linearGradient>
  <linearGradient id="${u}rim" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${rim}" stop-opacity=".95"/><stop offset=".35" stop-color="${rim}" stop-opacity="0"/></linearGradient>
  <radialGradient id="${u}be" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c3, .6)}"/><stop offset="1" stop-color="${shade(c3, -.2)}"/></radialGradient>
  <linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c4, .45)}"/><stop offset=".6" stop-color="${c4}"/><stop offset="1" stop-color="${shade(c4, -.35)}"/></linearGradient>
  <linearGradient id="${u}wsh" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${c2}" stop-opacity=".35"/></linearGradient>
  <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(L.horn === 2 ? c4 : c3, .6)}"/><stop offset="1" stop-color="${shade(L.horn === 2 ? c4 : c3, -.4)}"/></linearGradient>
  <linearGradient id="${u}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF3A10"/><stop offset=".55" stop-color="#FF9A1E"/><stop offset="1" stop-color="#FFE45C"/></linearGradient>
  <linearGradient id="${u}cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0FCFF"/><stop offset=".5" stop-color="#7FD8FF"/><stop offset="1" stop-color="#2A7AD8"/></linearGradient>
  <linearGradient id="${u}lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C8F27A"/><stop offset="1" stop-color="#3AA83A"/></linearGradient>
  <radialGradient id="${u}gf"><stop offset="0" stop-color="#FFB040" stop-opacity=".85"/><stop offset="1" stop-color="#FF6A00" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}gw"><stop offset="0" stop-color="#BFF4FF" stop-opacity=".9"/><stop offset="1" stop-color="#3AB4FF" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}gz"><stop offset="0" stop-color="#FFF6A0" stop-opacity=".95"/><stop offset="1" stop-color="#B45CFF" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}gn"><stop offset="0" stop-color="#E8FFB0" stop-opacity=".8"/><stop offset="1" stop-color="#5BC94E" stop-opacity="0"/></radialGradient>
  <radialGradient id="${u}eye" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${shade(opt.eye || eye, .45)}"/><stop offset="1" stop-color="${shade(opt.eye || eye, -.35)}"/></radialGradient>
  <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4A8"/><stop offset="1" stop-color="#E89A10"/></linearGradient>
  <radialGradient id="${u}au"><stop offset=".3" stop-color="${shade(c4, .4)}" stop-opacity=".6"/><stop offset="1" stop-color="${c4}" stop-opacity="0"/></radialGradient>
  ${pat}DEFS</defs><g${opt.flip ? ' transform="translate(200,0) scale(-1,1)"' : ''}>
  ${aura}<ellipse cx="${gx}" cy="${gy}" rx="${gr}" ry="9" fill="rgba(0,0,0,.24)"/>
  ${wing(wb, 'dr-wb', `${rbx}px ${rby}px`)}
  <g class="dr-tail" style="transform-origin:${B.tail.match(/^M(\d+) (\d+)/).slice(1).join('px ')}px">${skin(B.tail)}${tip}</g>
  ${far}
  <g class="dr-breath" style="transform-origin:${gx}px ${gy}px">
  ${spines}
  ${skin(B.body)}${B.neck && BODY[spId] === 'serpent' ? '' : ''}
  ${skin(B.belly, `url(#${u}be)`, false, 1.8)}${plates}
  ${legs}${claws}
  ${B.arms.map(d => skin(d)).join('')}
  ${B.neck ? skin(B.neck) : ''}${BODY[spId] === 'serpent' ? `<path d="M108 90 C99 106 99 124 110 142" stroke="${shade(c3, -.1)}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/><path d="M108 90 C99 106 99 124 110 142" stroke="${shade(c3, -.4)}" stroke-width="9" fill="none" stroke-dasharray="1.5 6" opacity=".6"/>` : ''}
  ${wing(wf, 'dr-wf', `${rfx}px ${rfy}px`)}
  ${head}
  <path d="M${B.body.match(/^M(\d+) (\d+)/)[1] * 1 + 6} ${B.body.match(/^M(\d+) (\d+)/)[2] * 1 + 14} q-4 16 -2 30" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round" opacity=".38"/>
  ${stars}</g></g></svg>`.replace('DEFS', defs.join(''));
}
