// DRACOLIA — musique générée en code : séquenceur WebAudio avec anticipation (aucun fichier audio).
// Thèmes : île (majeur, calme), combat (mineur, rapide), boss, + jingles de victoire / défaite.
import { S } from './state.js';
import { A, buses, loadSnd, sndBuf } from './audio.js';
// v0.5 : pistes libres CC0 (web/snd, voir CREDITS.md) ; le séquenceur en code joue en attendant le chargement ou si le fichier manque.
const TRACK = { island: 'm-island', battle: 'm-battle', boss: 'm-boss' };
let amb = null;
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
// mélodies en croches (0 = silence), accords par mesure (MIDI)
const THEMES = {
  island: { bpm: 92, lead: 'triangle', lv: .07, arp: true, drums: 0,
    chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
    mel: [72, 0, 76, 79, 76, 0, 74, 72, 69, 0, 72, 76, 74, 72, 69, 0, 65, 69, 72, 0, 74, 72, 69, 67, 67, 0, 71, 74, 79, 0, 74, 71,
      79, 0, 76, 72, 74, 76, 79, 0, 81, 0, 79, 76, 72, 0, 74, 76, 77, 76, 74, 72, 69, 0, 72, 74, 71, 72, 74, 0, 67, 0, 0, 0] },
  battle: { bpm: 140, lead: 'square', lv: .045, arp: false, drums: 1,
    chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
    mel: [69, 72, 76, 72, 74, 72, 71, 69, 65, 69, 72, 74, 72, 69, 65, 0, 67, 72, 76, 79, 76, 74, 72, 0, 71, 74, 79, 74, 71, 67, 71, 74,
      76, 0, 76, 74, 76, 79, 76, 72, 77, 0, 77, 76, 74, 72, 69, 0, 74, 0, 74, 72, 71, 67, 71, 74, 68, 71, 74, 76, 0, 0, 0, 0] },
  boss: { bpm: 150, lead: 'sawtooth', lv: .03, arp: false, drums: 2,
    chords: [[50, 53, 57], [50, 53, 57], [46, 50, 53], [48, 52, 55], [50, 53, 57], [50, 53, 57], [46, 50, 53], [49, 52, 57]],
    mel: [62, 0, 65, 62, 69, 0, 68, 69, 62, 0, 65, 62, 70, 69, 65, 0, 58, 62, 65, 70, 69, 65, 62, 0, 60, 64, 67, 72, 70, 67, 64, 60,
      74, 0, 72, 70, 69, 0, 65, 62, 74, 0, 77, 74, 81, 0, 77, 74, 70, 69, 67, 65, 62, 0, 58, 62, 61, 64, 69, 0, 73, 0, 0, 0] },
};
let cur = null, step = 0, next = 0, timer = null, out = null, lastName = null;
function note(c, dest, f, t, d, type, v, att = .01) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05); return g;
}
function hit(c, dest, t, kind) {
  if (kind === 'k') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(dest); o.start(t); o.stop(t + .2); return; }
  const len = kind === 's' ? .14 : .04; const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate); const a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = kind === 's' ? 1200 : 7000; const g = c.createGain(); g.gain.value = kind === 's' ? .16 : .05; s.connect(f).connect(g).connect(dest); s.start(t);
}
function schedule() {
  const { ctx: c } = buses(); if (!c || !cur || !out || out.file) return; const T = THEMES[cur]; const e8 = 60 / T.bpm / 2;
  while (next < c.currentTime + .15) {
    const t = next, bar = Math.floor(step / 8) % T.chords.length, s8 = step % 8, ch = T.chords[bar];
    const m = T.mel[step % T.mel.length]; if (m) { note(c, out, mf(m), t, e8 * 1.7, T.lead, T.lv); note(c, out.rev, mf(m + 12), t, e8 * 1.2, 'sine', T.lv * .25); }
    // basse
    if (T.drums ? s8 % 2 === 0 : s8 === 0 || s8 === 4) note(c, out, mf(ch[0] - 12), t, e8 * (T.drums ? 1.6 : 3.5), T.drums ? 'triangle' : 'sine', T.drums ? .16 : .14);
    // accords / arpèges
    if (T.arp) note(c, out, mf(ch[s8 % 3] + 12 * (s8 > 3 ? 1 : 0)), t, e8 * 1.3, 'sine', .035);
    else if (s8 === 0) ch.forEach(n => note(c, out.rev, mf(n), t, e8 * 7.5, 'sawtooth', .012, .2));
    // batterie
    if (T.drums) { if (s8 === 0 || s8 === 4 || (T.drums > 1 && s8 === 6) || s8 === 5 && bar % 2) hit(c, out, t, 'k'); if (s8 === 2 || s8 === 6) hit(c, out, t, 's'); hit(c, out, t, 'h'); }
    else if (s8 % 2 === 1) hit(c, out, t, 'h');
    next += e8; step++;
  }
}
export function playMusic(name) {
  if (name === cur) return; if (name) lastName = name; cur = name; const b = buses(); if (!b.ctx) { cur = null; return; }
  // fondu : ancien bus vers 0, nouveau bus
  if (out) { const o = out; o.gain.setTargetAtTime(0, b.ctx.currentTime, .25); setTimeout(() => { try { o.disconnect(); o.rev.disconnect(); } catch (e) { } }, 1500); out = null; }
  if (!name) return;
  out = b.ctx.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(1, b.ctx.currentTime, .4); out.connect(b.mus);
  out.rev = b.ctx.createGain(); out.rev.connect(out); out.rev.connect(b.rev);
  step = 0; next = b.ctx.currentTime + .1; if (!timer) timer = setInterval(schedule, 40);
  const o = out, tr = TRACK[name];
  const startFile = buf => { if (!buf || out !== o || cur !== name) return; const c = b.ctx; const src = c.createBufferSource(); src.buffer = buf; src.loop = true; const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1.5, c.currentTime, .6); src.connect(g).connect(o); src.start(); o.file = src; o.fg = g; o.disconnect = ((d) => () => { try { src.stop(); } catch (e) { } d.call(o); })(o.disconnect); };
  if (tr) { if (sndBuf(tr)) startFile(sndBuf(tr)); else loadSnd(tr).then(startFile); }
  // ambiance de forêt sous la musique de l'île
  if (amb) { const a = amb; a.g.gain.setTargetAtTime(0, b.ctx.currentTime, .3); setTimeout(() => { try { a.s.stop(); } catch (e) { } }, 1500); amb = null; }
  if (name === 'island') loadSnd('amb-forest').then(buf => { if (!buf || cur !== 'island' || amb) return; const c = b.ctx; const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.5, c.currentTime, 1); s.connect(g).connect(b.mus); s.start(); amb = { s, g }; });
}
export function jingle(kind) {
  const b = buses(); if (!b.ctx || !S.sound) return; const c = b.ctx; const g = c.createGain(); g.connect(b.mus); g.connect(b.rev); const t = c.currentTime + .05;
  if (kind === 'win' && sndBuf('win')) { const s = c.createBufferSource(); s.buffer = sndBuf('win'); const g2 = c.createGain(); g2.gain.value = 1.6; s.connect(g2).connect(b.mus); s.start(); return; }
  if (kind === 'win') {
    [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([m, d]) => { note(c, g, mf(m), t + d, .4, 'square', .06); note(c, g, mf(m - 12), t + d, .4, 'triangle', .08); });
    [60, 64, 67, 72].forEach(m => note(c, g, mf(m), t + .72, 1.6, 'sawtooth', .025, .05)); hit(c, g, t + .72, 'k'); hit(c, g, t + .72, 's');
  } else {
    [[67, 0], [66, .3], [65, .6], [64, .9]].forEach(([m, d]) => { note(c, g, mf(m), t + d, .5, 'triangle', .09); note(c, g, mf(m - 24), t + d, .5, 'sine', .1); });
    [52, 55, 59].forEach(m => note(c, g, mf(m), t + 1.2, 1.5, 'sine', .05, .05));
  }
}
export const musicName = () => cur;
function kickMusic() {
  A();
  const want = window.__inBattle ? 'battle' : (lastName || cur || 'island');
  if (!cur) { playMusic(want); return; }
  // après mise en arrière-plan, les BufferSource iOS/Android sont souvent morts : on relance la piste
  if (out && out.file) {
    try { out.file.start; } catch (e) { const n = cur; cur = null; playMusic(n); return; }
  }
}
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('dr-audio-resume', () => kickMusic());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kickMusic(); });
  addEventListener('pageshow', ev => { if (ev.persisted || !cur) kickMusic(); });
}
