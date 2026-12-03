// DRACOLIA v0.5 — mini-jeux (course, pêche, chasse au trésor) et mode photo.
import { DRAGON } from './data.js';
import { S, D, emit, now, fmtN, stats } from './state.js';
import { drawD, dragonSVG, ICON } from './art.js';
import { modal, sheet, toast, confetti, h } from './ui.js';
import { sfx } from './audio.js';
import { track } from './quests.js';
import { rng, dayKey, pickR, ghostName } from './kit.js';
import { WORLDS, worldArt, avatarSVG } from './extras.js';

const PLAYS = 3;
const left = k => { const m = S.mg[k + 'D'] === dayKey() ? S.mg[k + 'N'] || 0 : 0; return PLAYS - m; };
const use = k => { const d = dayKey(); if (S.mg[k + 'D'] !== d) { S.mg[k + 'D'] = d; S.mg[k + 'N'] = 0; } S.mg[k + 'N']++; };
export function gamesScreen() {
  const G = [['race', 'Course de dragons', 'Appuie au bon moment pour booster ton dragon et battre 3 rivaux.'], ['fish', 'Pêche au lagon', 'Attends que ça morde… et ferre au bon moment ! Rapporte de la nourriture.'], ['dig', 'Chasse au trésor', '5 coups de pelle pour trouver le coffre caché. Chaud ou froid ?']];
  const m = sheet('Mini-jeux', G.map(([k, n, d]) => `<div class="mrow mg-${k}"><div class="mr-a mg-ic">${{ race: '🏁', fish: '🎣', dig: '🗺️' }[k]}</div><div class="mr-i"><b>${n}</b><small>${d}</small><small>${left(k)} / ${PLAYS} parties aujourd'hui</small></div><button class="btn orange" data-g="${k}" ${left(k) > 0 ? '' : 'disabled'}>Jouer</button></div>`).join(''), 'games');
  m.querySelectorAll('[data-g]').forEach(b => b.onclick = async () => { const k = b.dataset.g; if (left(k) <= 0) return; m.remove(); await ({ race, fish, dig })[k](); gamesScreen(); });
}
async function pickOne(title) { const list = [...S.dragons].sort((a, b) => b.lvl - a.lvl).slice(0, 30);
  return modal({ title, sub: `<div class="plist">${list.map(d => `<button class="pl" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b><small>vit. ${stats(d).spd}</small></button>`).join('')}</div>`, onOpen: (mm, close) => mm.querySelectorAll('[data-u]').forEach(x => x.onclick = () => close(x.dataset.u)) }); }
// --- course : jauge oscillante, 5 boosts ---
async function race() { const uid = await pickOne('Choisis ton coureur'); if (!uid) return; const me = D(uid); use('race'); track('minigame');
  const spd = stats(me).spd; const r = rng('race' + now()); const riv = [0, 1, 2].map(() => ({ n: ghostName(r), sp: pickR(r, Object.keys(DRAGON).filter(k => !DRAGON[k].legend)), v: 1 + r() * .5 + Math.min(.4, S.lvl / 60) }));
  const o = h(`<div class="race"><div class="rc-sky"></div><div class="rc-lanes">${[{ n: 'Toi', sp: me.sp, me: 1 }, ...riv].map((x, i) => `<div class="lane"><span>${x.n}</span><div class="rc-d" id="rd${i}">${x.me ? drawD(me) : dragonSVG(x.sp, { lvl: 10 })}</div></div>`).join('')}<i class="rc-fin"></i></div>
    <div class="rc-gauge"><i class="rc-z"></i><b class="rc-n"></b></div><button class="btn orange big" id="rcB">BOOST !</button><p class="muted c small" id="rcT">Appuie quand l'aiguille est dans la zone verte (5 boosts).</p></div>`); document.body.append(o);
  const pos = [0, 0, 0, 0]; const vel = [1 + spd / 60, ...riv.map(x => x.v)]; let t = 0, needle = 0, dir = 1, boosts = 5, done = false, boostT = 0;
  return new Promise(res => { const step = () => { if (done) return; t++; needle += dir * 2.2; if (needle > 100 || needle < 0) dir *= -1; o.querySelector('.rc-n').style.left = needle + '%';
      for (let i = 0; i < 4; i++) { pos[i] += vel[i] * (i === 0 && boostT > 0 ? 2.2 : 1) * .18 * (0.9 + Math.random() * .2); o.querySelector('#rd' + i).style.left = Math.min(88, pos[i]) + '%'; } boostT--;
      const win = pos.findIndex(p => p >= 88); if (win >= 0) { done = true; const place = 1 + pos.slice(1).filter(p => p > pos[0]).length; const gold = [0, 1500, 800, 400, 200][place] + S.lvl * 30; const gems = place === 1 ? 5 : 0; S.gold += gold; S.gems += gems; emit('gold'); place === 1 ? (sfx.win(), confetti(40)) : sfx.coins();
        setTimeout(async () => { o.remove(); await modal({ title: place === 1 ? '1re place !' : `${place}e place`, sub: `<p>+${fmtN(gold)} or${gems ? ` et ${gems} gemmes` : ''}</p>`, actions: [{ label: 'OK', cls: 'green', value: 1 }] }); res(); }, 600); return; }
      requestAnimationFrame(step); };
    o.querySelector('#rcB').onclick = () => { if (!boosts || done) return; boosts--; const good = needle > 40 && needle < 60; if (good) { boostT = 40; sfx.whoosh(); } else { boostT = 8; sfx.tap(); } o.querySelector('#rcT').textContent = `${good ? 'Parfait !' : 'Raté…'} Boosts restants : ${boosts}`; }; step(); }); }
// --- pêche ---
const FISH = [['Ablette dorée', 120, '#FFD23F'], ['Truite d\'azur', 200, '#3BA3FF'], ['Poisson-lanterne', 350, '#FF9A3A'], ['Carpe arc-en-ciel', 600, '#B45CFF']];
async function fish() { use('fish'); track('minigame'); let tries = 3, total = 0, caught = [];
  const o = h(`<div class="fish"><div class="fs-sky">${worldArt(S.world || 'aube', 800, 400)}</div><div class="fs-ui"><div class="fs-av">${avatarSVG(S.av, 90)}</div><svg class="fs-line" viewBox="0 0 100 200"><path d="M10 10 Q60 40 60 150" stroke="#fff" stroke-width="1.5" fill="none"/></svg><div class="fs-bob" id="fsB"></div></div><p class="fs-t" id="fsT">Lance ta ligne…</p><button class="btn blue big" id="fsG">Lancer</button><small class="fs-c" id="fsC">3 lancers</small></div>`); document.body.append(o);
  const B = o.querySelector('#fsG'), T = o.querySelector('#fsT'), bob = o.querySelector('#fsB'); let state = 'idle', biteAt = 0, timer;
  return new Promise(res => { B.onclick = async () => {
    if (state === 'idle') { state = 'wait'; B.textContent = 'Ferrer !'; T.textContent = 'Patience…'; bob.className = 'fs-bob in'; const w = 1200 + Math.random() * 3000; timer = setTimeout(() => { state = 'bite'; biteAt = now(); bob.className = 'fs-bob bite'; T.textContent = 'Ça mord !!!'; sfx.pop(); timer = setTimeout(() => { if (state === 'bite') { state = 'miss'; finish(false); } }, 700); }, w); return; }
    if (state === 'wait') { clearTimeout(timer); state = 'miss'; return finish(false, 'Trop tôt !'); }
    if (state === 'bite') { clearTimeout(timer); const rt = now() - biteAt; state = 'got'; const q = rt < 250 ? 3 : rt < 400 ? 2 : rt < 550 ? 1 : 0; return finish(true, null, FISH[Math.min(3, q + (Math.random() < .15 ? 1 : 0))]); } };
    const finish = async (ok, why, f) => { tries--; bob.className = 'fs-bob'; if (ok) { caught.push(f[0]); total += f[1]; sfx.coin(); T.innerHTML = `Tu as pêché : <b style="color:${f[2]}">${f[0]}</b> (+${f[1]} nourriture)`; } else { sfx.error(); T.textContent = why || 'Il s\'est échappé…'; }
      o.querySelector('#fsC').textContent = `${tries} lancer${tries > 1 ? 's' : ''}`; B.textContent = 'Lancer'; state = 'idle';
      if (!tries) { B.disabled = true; S.food += total; emit('food'); setTimeout(async () => { o.remove(); await modal({ title: 'Fin de la pêche', sub: `<p>${caught.length ? caught.join(', ') : 'Rien cette fois…'}</p><p>+${total} nourriture</p>`, actions: [{ label: 'OK', cls: 'green', value: 1 }] }); res(); }, 900); } }; }); }
// --- chasse au trésor ---
async function dig() { use('dig'); track('minigame'); const N = 5; const tx = Math.floor(Math.random() * N), ty = Math.floor(Math.random() * N); let shots = 5, found = false;
  return new Promise(res => { const m = modal({ title: 'Chasse au trésor', sub: `<p class="muted small" id="dgT">Creuse ! Les indices te disent si tu chauffes.</p><div class="dig">${Array.from({ length: N * N }, (_, i) => `<button class="dgc" data-i="${i}"></button>`).join('')}</div><p class="c"><b id="dgN">5</b> coups de pelle</p>`, actions: [{ label: 'Abandonner', cls: 'soft', value: 0 }],
    onOpen: mm => mm.querySelectorAll('.dgc').forEach(b => b.onclick = () => { if (found || !shots || b.classList.contains('dug')) return; const i = +b.dataset.i, x = i % N, y = Math.floor(i / N); const dist = Math.abs(x - tx) + Math.abs(y - ty); shots--; b.classList.add('dug');
      if (!dist) { found = true; b.innerHTML = ICON.gift(28); b.classList.add('win'); const g = 1000 + S.lvl * 60, gm = 8; S.gold += g; S.gems += gm; S.ess += 3; emit('gold'); sfx.hatch(); confetti(40); mm.querySelector('#dgT').innerHTML = `<b>Trésor trouvé !</b> +${fmtN(g)} or, +${gm} gemmes, +3 ✦`; }
      else { b.textContent = dist <= 1 ? '🔥' : dist <= 2 ? '♨️' : dist <= 3 ? '🌤️' : '❄️'; sfx.tap(); mm.querySelector('#dgT').textContent = dist <= 1 ? 'Brûlant !' : dist <= 2 ? 'Chaud !' : dist <= 3 ? 'Tiède…' : 'Froid !'; if (!shots) { S.gold += 200; emit('gold'); mm.querySelector('#dgT').innerHTML = `Raté ! Le coffre était ici 📍 (+200 or de consolation)`; mm.querySelectorAll('.dgc')[ty * N + tx].classList.add('reveal'); } }
      mm.querySelector('#dgN').textContent = shots; }) }); m.then(res); }); }

// ---------------- Mode photo ----------------
const POSES = [{ n: 'Classique', s: 1, r: 0 }, { n: 'Fier', s: 1.15, r: -6 }, { n: 'En vol', s: .9, r: -16, y: -40 }, { n: 'Coucou', s: 1, r: 8, f: 1 }];
export function photoScreen() {
  const sel = S.dragons.slice().sort((a, b) => (b.star - a.star) || (b.lvl - a.lvl)).slice(0, 3).map(d => d.uid); const ps = [0, 0, 0]; let bg = S.world || 'aube', me = 1, frame = 1;
  const m = sheet('Mode photo', `<div class="photo" id="phS"></div>
    <div class="ph-c"><label>Décor</label><div class="row2">${Object.entries(WORLDS).filter(([k]) => S.worlds[k]).map(([k, W]) => `<button class="btn soft sm" data-bg="${k}">${W.n.split(' ').pop()}</button>`).join('')}</div>
    <label>Dragons (touche pour changer de pose)</label><div class="row2" id="phD"></div>
    <div class="row2"><button class="btn soft sm" id="phMe">Dresseur : oui</button><button class="btn soft sm" id="phF">Cadre : oui</button><button class="btn soft sm" id="phX">Changer les dragons</button></div>
    <button class="btn orange big" id="phE">📷 Enregistrer / partager</button></div>`, 'photom');
  const svg = () => { const ds = sel.map(D).filter(Boolean); const W = 360, H = 360; let g = '';
    ds.forEach((d, i) => { const p = POSES[ps[i]]; const x = [30, 170, 100][i] ?? 100, y = [150, 150, 90][i] ?? 120; const k = p.s * (i === 2 ? .8 : 1);
      g += `<g transform="translate(${x + 80} ${y + (p.y || 0) + 100}) rotate(${p.r}) scale(${(p.f ? -1 : 1) * k} ${k}) translate(-80 -100)"><svg width="160" height="160" viewBox="0 0 200 200" overflow="visible">${dragonSVG(d.sp, { lvl: d.lvl, star: d.star, chroma: d.chroma }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><svg width="${W}" height="${H}" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">${worldArt(bg).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>${g}
      ${me ? `<g transform="translate(274 250)"><svg width="80" height="88" viewBox="0 0 100 110">${avatarSVG(S.av, 80).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></g>` : ''}
      ${frame ? `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="14" fill="none" stroke="#FFD23F" stroke-width="6"/><rect x="${W / 2 - 70}" y="${H - 34}" width="140" height="24" rx="12" fill="#2A1A06" opacity=".8"/><text x="${W / 2}" y="${H - 17}" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13" fill="#FFD23F">DRACOLIA · ${(S.name || 'Dresseur').replace(/[<>&]/g, '')}</text>` : ''}</svg>`; };
  const draw = () => { m.querySelector('#phS').innerHTML = svg(); m.querySelector('#phD').innerHTML = sel.map((u, i) => { const d = D(u); return d ? `<button class="btn soft sm" data-p="${i}">${DRAGON[d.sp].n} · ${POSES[ps[i]].n}</button>` : ''; }).join(''); m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { ps[+b.dataset.p] = (ps[+b.dataset.p] + 1) % POSES.length; sfx.tap(); draw(); }); };
  draw();
  m.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { bg = b.dataset.bg; draw(); });
  m.querySelector('#phMe').onclick = e => { me = !me; e.target.textContent = 'Dresseur : ' + (me ? 'oui' : 'non'); draw(); };
  m.querySelector('#phF').onclick = e => { frame = !frame; e.target.textContent = 'Cadre : ' + (frame ? 'oui' : 'non'); draw(); };
  m.querySelector('#phX').onclick = async () => { const v = await modal({ title: 'Choisis jusqu\'à 3 dragons', sub: `<div class="plist">${S.dragons.slice(0, 60).map(d => `<button class="pl ${sel.includes(d.uid) ? 'on' : ''}" data-u="${d.uid}"><div class="pl-a">${drawD(d)}</div><b>${DRAGON[d.sp].n}</b></button>`).join('')}</div>`, actions: [{ label: 'OK', cls: 'green', value: 1 }], onOpen: mm => mm.querySelectorAll('[data-u]').forEach(x => x.onclick = () => { const u = x.dataset.u; const i = sel.indexOf(u); if (i >= 0) sel.splice(i, 1); else if (sel.length < 3) sel.push(u); x.classList.toggle('on', sel.includes(u)); }) }); draw(); };
  m.querySelector('#phE').onclick = async () => { try { const blob = await toPNG(svg()); track('photo'); const file = new File([blob], 'dracolia-photo.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Dracolia' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dracolia-photo.png'; document.body.append(a); a.click(); a.remove(); toast('Photo enregistrée !'); sfx.coin(); } catch (e) { console.warn(e); toast('Impossible de créer la photo sur cet appareil.'); } };
}
// convertit le SVG (avec images webp) en PNG : on intègre les images en data: puis on dessine sur un canvas
async function toPNG(src) { const urls = [...new Set([...src.matchAll(/href="(img\/[^"]+)"/g)].map(x => x[1]))]; const map = {};
  await Promise.all(urls.map(async u => { const b = await (await fetch(u)).blob(); map[u] = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); }));
  let s = src; for (const u of urls) s = s.split(`href="${u}"`).join(`href="${map[u]}"`); s = s.replace(/class="[^"]*"/g, '');
  const img = new Image(); const url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = url; });
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; c.getContext('2d').drawImage(img, 0, 0, 1080, 1080); URL.revokeObjectURL(url); return new Promise(r => c.toBlob(r, 'image/png')); }
