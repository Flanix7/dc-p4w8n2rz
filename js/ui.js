// DRACOLIA — petits outils d'interface : modales, toasts, effets.
export const $ = s => document.querySelector(s);
export const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const sleep = ms => new Promise(r => setTimeout(r, ms));
let toastT;
export function toast(msg, ms = 2600) {
  let t = $('#toast'); if (!t) { t = h('<div id="toast"></div>'); document.body.append(t); }
  t.innerHTML = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
// modal({title, sub, art, actions:[{label, cls, value}], closable, cls}) -> Promise(value)
export function modal(o) {
  return new Promise(res => {
    const m = h(`<div class="modal ${o.cls || ''}"><div class="card">${o.closable !== false ? '<button class="mx">✕</button>' : ''}<h2>${o.title || ''}</h2>${o.art ? `<div class="mart">${o.art}</div>` : ''}${o.sub ? `<div class="msub">${o.sub}</div>` : ''}<div class="mact">${(o.actions || []).map((a, i) => `<button class="btn ${a.cls || ''}" data-i="${i}" ${a.disabled ? 'disabled' : ''}>${a.label}</button>`).join('')}</div></div></div>`);
    const close = v => { m.classList.add('out'); setTimeout(() => m.remove(), 180); res(v); };
    m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => close(o.actions[+b.dataset.i].value));
    const x = m.querySelector('.mx'); if (x) x.onclick = () => close(null);
    m.onclick = e => { if (e.target === m && o.closable !== false) close(null); };
    document.body.append(m); if (o.onOpen) o.onOpen(m, close);
  });
}
// Feuille plein écran (sheet) réutilisable
export function sheet(title, html, cls = '') {
  const m = h(`<div class="sheet ${cls}"><div class="sh-in"><div class="sh-h"><h2>${title}</h2><button class="mx">✕</button></div><div class="sh-b">${html}</div></div></div>`);
  m.querySelector('.mx').onclick = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
  document.body.append(m); return m;
}
// Pièces qui volent vers le compteur
export function fly(fromEl, toSel, iconHtml, n = 6) {
  const a = fromEl.getBoundingClientRect(), b = document.querySelector(toSel)?.getBoundingClientRect(); if (!b) return;
  for (let i = 0; i < n; i++) {
    const c = h(`<div class="flyc">${iconHtml}</div>`); document.body.append(c);
    const x0 = a.left + a.width / 2 + (Math.random() - .5) * 40, y0 = a.top + a.height / 2 + (Math.random() - .5) * 30;
    c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.6)`, opacity: 1 }, { transform: `translate(${x0 + (Math.random() - .5) * 60}px,${y0 - 40}px) scale(1.1)`, opacity: 1, offset: .3 }, { transform: `translate(${b.left + b.width / 2 - 10}px,${b.top + b.height / 2 - 10}px) scale(.7)`, opacity: .9 }], { duration: 650 + i * 60, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = () => c.remove();
  }
}
export function bump(sel) { const e = document.querySelector(sel); if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
export function confetti(n = 40, colors = ['#FFD23F', '#FF6A2B', '#2FA8FF', '#4CC94A', '#B45CFF']) {
  for (let i = 0; i < n; i++) {
    const c = h('<i class="conf"></i>'); c.style.background = colors[i % colors.length]; c.style.left = (Math.random() * 100) + 'vw'; document.body.append(c);
    c.animate([{ transform: `translateY(-20px) rotate(0)` }, { transform: `translateY(${innerHeight + 40}px) rotate(${720 * Math.random()}deg) translateX(${(Math.random() - .5) * 120}px)` }], { duration: 1400 + Math.random() * 1200, delay: Math.random() * 300, easing: 'ease-in' }).onfinish = () => c.remove();
  }
}
