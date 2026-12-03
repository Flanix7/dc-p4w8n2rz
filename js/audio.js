// DRACOLIA — sons générés en code (WebAudio), aucun fichier audio.
import { S } from './state.js';
let ctx; const A = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
addEventListener('pointerdown', () => A(), { once: true });
function tone(f, d = .12, type = 'sine', v = .18, t0 = 0, slide = 0) {
  const c = A(); if (!c || !S.sound) return; const t = c.currentTime + t0; const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
}
function noise(d = .2, v = .2, t0 = 0, hp = 800, lp = 6000) {
  const c = A(); if (!c || !S.sound) return; const t = c.currentTime + t0; const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate); const a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
  const s = c.createBufferSource(); s.buffer = b; const f1 = c.createBiquadFilter(); f1.type = 'highpass'; f1.frequency.value = hp; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = lp;
  const g = c.createGain(); g.gain.value = v; s.connect(f1).connect(f2).connect(g).connect(c.destination); s.start(t);
}
export const sfx = {
  tap: () => tone(660, .06, 'triangle', .12),
  coin: () => { tone(988, .08, 'square', .07); tone(1319, .18, 'square', .07, .07); },
  coins: () => { for (let i = 0; i < 5; i++) tone(900 + i * 140, .1, 'square', .05, i * .05); },
  buy: () => { tone(523, .1, 'triangle', .14); tone(784, .16, 'triangle', .14, .08); },
  error: () => tone(200, .18, 'sawtooth', .08, 0, .7),
  crack: () => { noise(.08, .3, 0, 1500); tone(300, .05, 'square', .06); },
  hatch: () => { noise(.25, .25, 0, 600); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .14, .1 + i * .09)); },
  legend: () => { [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'sawtooth', .06, i * .1)); tone(1568, 1.2, 'triangle', .14, .8); },
  breed: () => { [440, 554, 659, 880].forEach((f, i) => tone(f, .25, 'sine', .14, i * .12)); },
  hit: () => { noise(.12, .3, 0, 300, 3000); tone(160, .12, 'square', .1, 0, .5); },
  crit: () => { noise(.18, .35, 0, 200, 4000); tone(110, .25, 'sawtooth', .14, 0, .4); },
  fire: () => noise(.35, .28, 0, 200, 2200),
  water: () => { noise(.3, .2, 0, 600, 3000); tone(700, .25, 'sine', .08, 0, .5); },
  zap: () => { for (let i = 0; i < 4; i++) tone(1200 - i * 200, .05, 'sawtooth', .08, i * .04); },
  leaf: () => { tone(500, .2, 'triangle', .1, 0, 1.6); noise(.2, .1, 0, 2000); },
  heal: () => [659, 880, 1175].forEach((f, i) => tone(f, .25, 'sine', .12, i * .07)),
  shield: () => tone(440, .35, 'triangle', .12, 0, 1.5),
  ult: () => { tone(80, 1.2, 'sawtooth', .16, 0, 6); noise(1, .25, .2, 200, 5000); [523, 784, 1047].forEach((f, i) => tone(f, .6, 'square', .05, .6 + i * .12)); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .15, i * .12)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, .35, 'triangle', .14, i * .2)),
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .07, i * .08)),
  whoosh: () => noise(.3, .18, 0, 400, 1800),
};
export const elSfx = el => ({ feu: sfx.fire, eau: sfx.water, foudre: sfx.zap, nature: sfx.leaf }[el] || sfx.hit)();
