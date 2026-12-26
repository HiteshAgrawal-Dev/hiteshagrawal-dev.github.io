// Home: scroll karo to plane utarta hai, suitcase van mein jaate hain, phir van poora raasta chalti hai
import { createWorld, X } from './world.js';
const sec = document.querySelector('.drive'), acts = [...document.querySelectorAll('.act')], cv = document.getElementById('map'), leg = document.querySelector('.leg'), stage = document.querySelector('.stage'), LEGS = window.LEGS, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => { t = cl(t); return t * t * (3 - 2 * t); }, mx = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// har manzil: x jagah, h ghadi, c camera, l nazar, f lens (door = van se kitni door)
const K = [
  { x: 0, h: 9, c: [-15, 7.5, 24], l: [3, 5, -22], f: 40 }, // plane utar raha hai
  { x: 0, h: 9.4, c: [-7.4, 2.3, 1.5], l: [-2.1, 1.3, -.15], f: 40 }, // dikki
  { x: 0, h: 9.8, c: [.7, 1.75, 6.6], l: [-.35, 1.12, 0], f: 38 }, // khula darwaza
  { x: X.kasbah - 7, h: 10.8, c: [-19, 11, 27], l: [6, 8.5, -20], f: 42 },
  { x: X.hafa - 4, h: 12, c: [15, 16, 21], l: [-5, -4, -19], f: 44 },
  { x: X.spartel - 5, h: 13.6, c: [-20, 7, 28], l: [4, 8, -24], f: 42 },
  { x: X.hercules - 3, h: 15.2, c: [2, 6.5, 26], l: [3, 1.2, -20], f: 42 },
  { x: X.asilah - 4, h: 16.8, c: [-19, 15, 27], l: [4, 1, -22], f: 43 },
  { x: X.chef, h: 18, c: [-15, 11, -35], l: [-2, 9.5, 16], f: 45 },
  { x: X.end, h: 19.3, c: [-19, 6, 13], l: [16, 6, -9], f: 46 }];
const last = K.length - 1; let world, vis = true, cur = 0, prev = 0, shown = -1, vx = 0;
function where() { // scroll -> 0..9 ; har manzil par thoda rukta hai
  const y = scrollY - sec.offsetTop, o = acts.map(a => a.offsetTop - acts[0].offsetTop); let i = 0; while (i < last && y >= o[i + 1]) i++; if (i >= last) return last; const f = (y - o[i]) / (o[i + 1] - o[i]); return i + cl((f - (i ? .36 : .06)) / (i ? .62 : .92));
}
function panels(p) { const n = Math.round(p), near = Math.abs(p - n) < (n === 1 ? .1 : .16) ? n : -1; if (near === shown) return; shown = near; acts.forEach((x, i) => { const s = x.querySelector('.stop'); if (s) s.classList.toggle('on', i === near); }); }
function loop(now) {
  requestAnimationFrame(loop); if (!vis || document.hidden) return; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
  const to = where(); cur += (to - cur) * (1 - Math.exp(-dt * (calm ? 60 : 5.5))); if (Math.abs(to - cur) < .0004) cur = to; frame(cur, dt); panels(cur);
}
function frame(p, dt) {
  const i = Math.min(last - 1, Math.floor(p)), f = p - i, t = sm(f), a = K[i], b = K[i + 1], wide = innerWidth > 860, gone = i >= 2, x = mix(a.x, b.x, gone ? sm(cl((f - .14) / .84)) : t);
  let c = mx(a.c, b.c, t), l = mx(a.l, b.l, t), fov = mix(a.f, b.f, t), m = gone ? Math.pow(Math.sin(Math.PI * t), 1.2) * (i === 8 ? .3 : i === 7 ? .75 : .9) : 0; // chalte waqt camera peeche aa jaata hai
  if (m) { c = mx(c, [-15.5, 6.2, i === 7 ? 3 : 7.5], m); l = mx(l, [12, 1.6, i === 7 ? 2 : -4], m); fov = mix(fov, 50, m); }
  if (!wide) { const z = i < 1 ? mix(1.35, 1.2, t) : i < 2 ? 1.2 : mix(1.2, 1.32, cl(p - 2)); c = c.map((v, k) => l[k] + (v - l[k]) * z); fov += 7; }
  const start = cl(1 - p * 1.6), s = { x, hour: mix(a.h, b.h, t), cam: c, look: l, fov, load: cl((p - .3) / .6), gate: p < 1.12 ? cl((p - .12) / .16) : 1 - cl((p - 1.12) / .22), door: p < 2.1 ? cl((p - 1.45) / .35) : 1 - cl((p - 2.02) / .12), off: cl((p - 1.02) / 1.1), fly: cl((p - 8.25) / .75), hurry: p > .12, sx: wide ? mix(-.16, -.13, start) * (m ? 1 - m * .7 : 1) : 0, sy: wide ? 0 : mix(.17, .25, start) * (1 - m * .8) };
  if (p > last - .5) s.sx = mix(s.sx, wide ? -.2 : 0, cl((p - last + .5) * 2)), s.sy = wide ? 0 : .2; world.draw(s, dt);
  const L = LEGS[i - 2], on = L && f > .1 && f < .9; leg.style.opacity = on ? 1 : 0; if (L) { if (leg.dataset.i !== String(i)) { leg.dataset.i = i; leg.children[0].textContent = L[0]; leg.children[2].textContent = L[1]; } leg.children[1].style.setProperty('--p', sm(cl((f - .14) / .84)).toFixed(3)); }
}
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw 0;
  world = createWorld(cv); new IntersectionObserver(e => { vis = e[0].isIntersecting; prev = performance.now(); }).observe(stage); cur = where(); if (cur > .2 || calm) world.skip(); document.body.classList.add('on3d'); acts.forEach(x => x.querySelectorAll('img').forEach(i => i.loading = 'eager')); requestAnimationFrame(loop); window.__w = { world, frame, at: () => cur, set: v => { cur = v; } };
} catch (e) { document.body.classList.add('no3d'); console.warn('3D nahi chala', e); addEventListener('scroll', () => panels(where()), { passive: true }); panels(where()); }
