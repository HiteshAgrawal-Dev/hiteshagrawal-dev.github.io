// Home: scroll karo to van asli sadak par chalti hai
import { createMap } from './map3d.js';
const ROUTE = ['port', 'kasbah', 'hafa', 'spartel', 'hercules', 'asilah', 'chef', 'port'], G = window.GEO, NAME = { port: 'Tangier port', kasbah: 'Kasbah', hafa: 'Café Hafa', spartel: 'Cap Spartel', hercules: 'Hercules Cave', asilah: 'Asilah', chef: 'Chefchaouen' };
// har jagah ka camera: d doori, az disha (3.14 = uttar se), el oonchai, h ghadi
const V = [{ d: 4.6, az: 3.02, el: .36, h: 8 }, { d: 1.25, az: 2.75, el: .55, h: 9.5 }, { d: 1.15, az: 3.3, el: .48, h: 10.5 }, { d: 1.35, az: 3.85, el: .42, h: 12 }, { d: 1.3, az: 4.45, el: .46, h: 13.5 }, { d: 2, az: 4.75, el: .5, h: 15.5 }, { d: 1.9, az: 5.4, el: .5, h: 17.6 }, { d: 5.4, az: 3.3 + 0, el: .4, h: 19.4 }];
const sec = document.querySelector('.drive'), acts = [...document.querySelectorAll('.act')], cv = document.getElementById('map'), leg = document.querySelector('.leg'), stage = document.querySelector('.stage');
const sm = t => t * t * (3 - 2 * t), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
let map, vis = true, cur = 0, pins = {}, last = 0, shown = -1;
function where() { // 0 = shuru, 1 = pehli jagah, ... scroll ko raste mein badalta hai
  const y = scrollY - sec.offsetTop, H = innerHeight; let a = 0; acts.forEach((x, i) => { if (y >= x.offsetTop - acts[0].offsetTop - H * .2) a = i; });
  const A = acts[a], t = (y - (A.offsetTop - acts[0].offsetTop)) / (A.offsetHeight - H * .2); return a + cl((t - .42) / .52);
}
function panels(p) { const n = Math.round(p), near = Math.abs(p - n) < .2 ? n : -1; if (near === shown) return; shown = near; acts.forEach((x, i) => { const s = x.querySelector('.stop'); if (s) s.classList.toggle('on', i === near); }); }
function loop(now) {
  requestAnimationFrame(loop); if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  cur += (where() - cur) * (1 - Math.exp(-dt * 6)); const i = Math.min(ROUTE.length - 2, Math.floor(cur)), f = cl(cur - i), t = sm(f), m = map.marks, s = mix(m[i], m[i + 1], t), a = V[i], b = V[i + 1], L = m[i + 1] - m[i], wide = innerWidth > 860;
  const hump = Math.sin(Math.PI * t) * Math.min(3.4, L * .42), start = cl(1 - cur * 1.4), v = { d: mix(a.d, b.d, t) + hump, az: mix(a.az, b.az, t), el: mix(a.el, b.el, t) + hump * .07, sx: wide ? mix(-.2, -.15, start) : 0, sy: wide ? .02 : mix(.12, .25, start), car: 1.45 };
  if (start > 0) { v.look = [.375, .33]; v.mix = 1 - start; } if (cur > 6.5) v.sx = wide ? -.2 : 0;
  map.draw(s, v, mix(a.h, b.h, t), dt); panels(cur);
  const used = []; for (const id in pins) { const q = map.screen(id), k = ROUTE.indexOf(id), on = q[2] && (wide || start < .1) && (start > .1 ? ['port', 'spartel', 'asilah', 'chef'].includes(id) : Math.abs(cur - k) < .72 || id === 'port' && cur > 6.2) && !(cur < .9 && start <= .1 && id === 'port'); let y = q[1] - 54; if (on) { while (used.some(o => Math.abs(o[0] - q[0]) < 120 && Math.abs(o[1] - y) < 34)) y -= 35; used.push([q[0], y]); } pins[id].style.opacity = on ? 1 : 0; pins[id].style.transform = `translate(${q[0].toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`; }
  const mv = f > .02 && f < .98 && cur < 6.98; leg.style.opacity = cur > .06 && cur < 6.98 ? 1 : 0; const from = G.k.indexOf(ROUTE[i]), to = G.k.indexOf(ROUTE[i + 1]); const mn = G.min[from][to]; leg.children[0].textContent = NAME[ROUTE[i]] + ' to ' + NAME[ROUTE[i + 1]]; leg.children[1].style.setProperty('--p', t.toFixed(3)); leg.children[2].textContent = 'About ' + (mn >= 60 ? Math.floor(mn / 60) + ' h ' + mn % 60 + ' min' : mn + ' min') + ', ' + G.km[from][to] + ' km'; leg.dataset.mv = mv;
}
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw 0;
  map = await createMap(cv); map.route(ROUTE); for (const id of [...new Set(ROUTE)]) { const e = document.createElement('div'); e.className = 'pin'; e.textContent = NAME[id]; stage.append(e); pins[id] = e; }
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(stage); cur = where(); document.body.classList.add('on3d'); acts.forEach(x => x.querySelectorAll('img').forEach(i => i.loading = 'eager')); requestAnimationFrame(loop); window.__m = map;
} catch (e) { document.body.classList.add('no3d'); console.warn('3D nahi chala', e); addEventListener('scroll', () => panels(where()), { passive: true }); }
