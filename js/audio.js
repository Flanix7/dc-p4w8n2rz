// DRACOLIA — sons : échantillons libres CC0 (web/snd, voir CREDITS.md) + sons générés en code (WebAudio) en secours.
// Bus : master (coupure) → effets (volume effets) / musique (volume musique, voir music.js).
// iOS / Android : le contexte n'est débloqué que dans un geste utilisateur (touchstart / pointerdown / click).
import { S } from './state.js';
let ctx, master, sfxBus, musBus, rev, unlocked = false, silentEl;
export const vol = () => {
  if (!S.vol || typeof S.vol !== 'object') S.vol = { music: .55, sfx: .85 };
  if (S.vol.music == null) S.vol.music = .55;
  if (S.vol.sfx == null) S.vol.sfx = .85;
  return S.vol;
};
export const soundOn = () => S.sound !== false;
export function A() {
  if (typeof window === 'undefined') return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e2) { return null; } }
    master = ctx.createGain(); master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(comp); musBus = ctx.createGain(); musBus.connect(comp);
    rev = ctx.createConvolver(); const len = Math.max(1, Math.floor(ctx.sampleRate * 1.6)), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    rev.buffer = ir; const rg = ctx.createGain(); rg.gain.value = .22; rev.connect(rg).connect(musBus);
    applyVol();
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
  return ctx;
}
export function applyVol() { if (!ctx) return; const v = vol(); master.gain.value = soundOn() ? 1 : 0; sfxBus.gain.value = v.sfx; musBus.gain.value = v.music * .55; }
export const buses = () => ({ ctx: A(), mus: musBus, rev });
export const audioUnlocked = () => unlocked && ctx && ctx.state === 'running';

// URL des samples : relative au module (PWA Pages et APK Capacitor)
function sndURL(n, ext) {
  try { if (typeof import.meta !== 'undefined' && import.meta.url) return new URL('../snd/' + n + '.' + ext, import.meta.url).href; } catch (e) { }
  return new URL('snd/' + n + '.' + ext, (typeof document !== 'undefined' && document.baseURI) || (typeof location !== 'undefined' ? location.href : '')).href;
}
async function decodeBuf(c, raw) {
  const copy = raw.slice(0);
  try { const p = c.decodeAudioData(copy); if (p && typeof p.then === 'function') return await p; } catch (e) { }
  return new Promise((res, rej) => { try { c.decodeAudioData(raw.slice(0), res, rej); } catch (e) { rej(e); } });
}
const BUF = {}, LOAD = {};
export function loadSnd(n) {
  if (BUF[n]) return Promise.resolve(BUF[n]);
  if (LOAD[n]) return LOAD[n];
  const c = A(); if (!c || typeof fetch === 'undefined') return Promise.resolve(null);
  LOAD[n] = (async () => {
    let last;
    for (const ext of ['mp3', 'm4a']) {
      try {
        const r = await fetch(sndURL(n, ext), { cache: 'force-cache' });
        if (!r.ok) { last = r.status; continue; }
        const b = await decodeBuf(c, await r.arrayBuffer());
        if (b && b.length) return (BUF[n] = b);
      } catch (e) { last = e; }
    }
    delete LOAD[n];
    return null;
  })();
  return LOAD[n];
}
export const sndBuf = n => BUF[n];
function smp(n, v = .8, rate = 1, dest) { const c = A(); if (!c || !soundOn()) return true; const b = BUF[n]; if (!b) { loadSnd(n); return false; }
  try { const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; const g = c.createGain(); g.gain.value = v; s.connect(g).connect(dest || sfxBus); s.start(); return true; } catch (e) { return false; } }

// --- déblocage iOS / WebView : à chaque geste, pas une seule fois ---
function beepSilent(c) {
  try {
    const b = c.createBuffer(1, 1, c.sampleRate || 22050); const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = 0.001; s.connect(g).connect(c.destination); s.start(0);
  } catch (e) { }
}
function htmlUnlock() {
  try {
    if (!silentEl && typeof document !== 'undefined') {
      silentEl = document.createElement('audio');
      silentEl.setAttribute('playsinline', ''); silentEl.setAttribute('webkit-playsinline', '');
      silentEl.preload = 'auto'; silentEl.loop = false; silentEl.volume = 0.01;
      // WAV silencieux (1 échantillon) — pas un <audio> de musique : juste pour débloquer la session iOS
      silentEl.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      document.documentElement.appendChild(silentEl);
    }
    if (silentEl) { const p = silentEl.play(); if (p && p.catch) p.catch(() => { }); setTimeout(() => { try { silentEl.pause(); silentEl.currentTime = 0; } catch (e) { } }, 80); }
  } catch (e) { }
}
export function unlockAudio(fromGesture = true) {
  const c = A(); if (!c) return;
  if (fromGesture) { beepSilent(c); htmlUnlock(); }
  const after = () => {
    const nowOk = c.state === 'running';
    if (nowOk && !unlocked) { unlocked = true; preloadAll(); }
    if (nowOk) { try { document.dispatchEvent(new CustomEvent('dr-audio-resume', { detail: { first: unlocked } })); } catch (e) { } }
  };
  try { const p = c.resume(); if (p && p.then) p.then(after).catch(() => { }); else after(); } catch (e) { after(); }
}
function preloadAll() {
  const all = new Set(); Object.values(SMP).forEach(([n]) => [].concat(n).forEach(x => all.add(x)));
  ['page', 'tab', 'win', 'm-island', 'm-battle', 'm-boss', 'amb-forest', 'roar1', 'roar2', 'roar3', 'cute1', 'cute2', 'click', 'coin', 'coins'].forEach(x => all.add(x));
  all.forEach(n => loadSnd(n));
}
function bindUnlock() {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  const evs = ['touchstart', 'pointerdown', 'mousedown', 'click', 'keydown'];
  const on = () => unlockAudio(true);
  evs.forEach(ev => document.addEventListener(ev, on, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) unlockAudio(false); });
  addEventListener('pageshow', () => unlockAudio(false));
  addEventListener('focus', () => unlockAudio(false));
  // Capacitor : retour au premier plan
  try { const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (App && App.addListener) App.addListener('appStateChange', s => { if (s.isActive) unlockAudio(false); }); } catch (e) { }
  document.addEventListener('resume', () => unlockAudio(false));
}
bindUnlock();

function tone(f, d = .12, type = 'sine', v = .18, t0 = 0, slide = 0, dest) {
  const c = A(); if (!c || !soundOn()) return; const t = c.currentTime + t0; const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(g).connect(dest || sfxBus); o.start(t); o.stop(t + d + .05);
}
function noise(d = .2, v = .2, t0 = 0, hp = 800, lp = 6000) {
  const c = A(); if (!c || !soundOn()) return; const t = c.currentTime + t0; const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate); const a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
  const s = c.createBufferSource(); s.buffer = b; const f1 = c.createBiquadFilter(); f1.type = 'highpass'; f1.frequency.value = hp; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp;
  const g = c.createGain(); g.gain.value = v; s.connect(f1).connect(f2).connect(g).connect(sfxBus); s.start(t);
}
export const sfx = {
  tap: () => { tone(660, .06, 'triangle', .1); tone(990, .04, 'sine', .05, .02); },
  coin: () => { tone(988, .08, 'square', .07); tone(1319, .18, 'square', .07, .07); },
  coins: () => { for (let i = 0; i < 5; i++) tone(900 + i * 140, .1, 'square', .05, i * .05); tone(2637, .3, 'sine', .04, .25); },
  buy: () => { tone(523, .1, 'triangle', .14); tone(784, .16, 'triangle', .14, .08); tone(1047, .2, 'sine', .06, .14); },
  error: () => { tone(200, .18, 'sawtooth', .07, 0, .7); tone(150, .2, 'square', .04, .06, .8); },
  crack: () => { noise(.08, .3, 0, 1500); tone(300, .05, 'square', .06); },
  hatch: () => { noise(.25, .25, 0, 600); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .14, .1 + i * .09)); tone(2093, .6, 'sine', .05, .55); },
  legend: () => { [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'sawtooth', .05, i * .1)); tone(1568, 1.2, 'triangle', .14, .8); noise(1.2, .08, .7, 3000, 9000); },
  breed: () => { [440, 554, 659, 880].forEach((f, i) => tone(f, .25, 'sine', .14, i * .12)); },
  hit: () => { noise(.12, .3, 0, 300, 3000); tone(160, .12, 'square', .1, 0, .5); },
  crit: () => { noise(.22, .4, 0, 200, 5000); tone(110, .3, 'sawtooth', .16, 0, .35); tone(1760, .15, 'square', .05, .02, .5); },
  boom: () => { tone(70, .5, 'sine', .3, 0, .4); noise(.4, .25, 0, 60, 900); },
  fire: () => { noise(.35, .28, 0, 200, 2200); tone(220, .3, 'sawtooth', .04, 0, .5); },
  water: () => { noise(.3, .2, 0, 600, 3000); tone(700, .25, 'sine', .08, 0, .5); tone(1100, .12, 'sine', .05, .1, .6); },
  zap: () => { for (let i = 0; i < 5; i++) tone(1400 - i * 220, .05, 'sawtooth', .07, i * .035); noise(.1, .15, 0, 3000); },
  leaf: () => { tone(500, .2, 'triangle', .1, 0, 1.6); noise(.2, .1, 0, 2000); tone(900, .15, 'sine', .05, .08, 1.3); },
  heal: () => [659, 880, 1175, 1568].forEach((f, i) => tone(f, .28, 'sine', .1, i * .07)),
  shield: () => { tone(440, .35, 'triangle', .12, 0, 1.5); tone(880, .3, 'sine', .05, .05, 1.2); },
  ult: () => { tone(80, 1.2, 'sawtooth', .16, 0, 6); noise(1, .25, .2, 200, 5000); [523, 784, 1047].forEach((f, i) => tone(f, .6, 'square', .05, .6 + i * .12)); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .15, i * .12)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, .35, 'triangle', .14, i * .2)),
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .07, i * .08)),
  whoosh: () => noise(.3, .18, 0, 400, 1800),
  star: (i = 0) => { const f = [1047, 1319, 1568][i] || 1568; tone(f, .35, 'triangle', .14); tone(f * 2, .4, 'sine', .06, .04); noise(.25, .06, 0, 5000, 10000); },
  tick: () => tone(1800, .03, 'square', .025),
  quest: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .22, 'triangle', .1, i * .08)); tone(2349, .5, 'sine', .04, .35); },
  boss: () => { tone(55, 1.4, 'sawtooth', .18, 0, .9); tone(82, 1.4, 'square', .08, .05, .9); noise(1.2, .15, 0, 80, 800); },
  pop: () => tone(880, .08, 'sine', .1, 0, 1.8),
};
// échantillons CC0 : remplacent (ou complètent, 'mix') les sons générés dès qu'ils sont chargés
const SMP = { tap: ['click', .5], coins: ['coins', .8], coin: ['coin', .7], hit: [['hit', 'swing', 'swing2'], .7, 1], crit: ['slash', .9, 1], ult: [['roar1', 'roar2', 'roar3'], .9, 1], boss: ['bossroar', 1, 1], hatch: [['cute1', 'cute2'], .8, 1], whoosh: ['swing2', .5], heal: ['magic', .45, 1], shield: ['spell', .35, 1], level: ['eat', .5, 1] };
for (const [k, [n, v, mix]] of Object.entries(SMP)) { const f = sfx[k]; sfx[k] = (...a) => { const nn = Array.isArray(n) ? n[Math.floor(Math.random() * n.length)] : n; const ok = smp(nn, v, .94 + Math.random() * .12); if (!ok || mix) return f(...a); }; }
sfx.roar = () => smp(['roar1', 'roar2', 'roar3', 'cute1', 'cute2'][Math.floor(Math.random() * 5)], .7, 1.05 + Math.random() * .2) || sfx.pop();
sfx.page = () => smp('page', .5) || sfx.tap();
const HAP = { coins: 15, buy: 12, error: [20, 30, 20], hatch: [30, 50, 80], legend: [50, 50, 100, 50, 150], level: [20, 40, 20], breed: 25, quest: [15, 30, 15] };
for (const [k, p] of Object.entries(HAP)) { const f = sfx[k]; sfx[k] = (...a) => { buzz(p); return f(...a); }; }
export const elSfx = el => ({ feu: sfx.fire, eau: sfx.water, foudre: sfx.zap, nature: sfx.leaf }[el] || sfx.hit)();
export function buzz(p = 20) { if (S.haptic === false || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
