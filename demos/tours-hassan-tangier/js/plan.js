// Plan my day: sabse chhota raasta, asli drive time, aur wapsi ka hisaab
import { createMap } from './map3d.js';
const G = window.GEO, $ = i => document.getElementById(i), PL = window.PLACES, START = { port: 'Cruise port, Tangier city', hotel: 'Hotel in Tangier', air: 'Tangier airport', med: 'Tanger Med port' }, SHORT = { port: 'Cruise port', hotel: 'Hotel', air: 'Airport', med: 'Tanger Med' };
const f = $('f'), q = new URLSearchParams(location.search), BUF = 1.2; let plan, map, T = 0, play = true, pins = [], last = 0;
const hm = m => { m = Math.round(m / 5) * 5; const h = Math.floor(m / 60) % 24; return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); }, dur = m => { m = Math.round(m / 5) * 5; const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' h' : '') + (h && r ? ' ' : '') + (r || !h ? r + ' min' : ''); }, mins = t => { const a = t.split(':'); return +a[0] * 60 + +a[1]; };
const drv = (a, b) => G.min[G.k.indexOf(a)][G.k.indexOf(b)] * BUF;
// har mumkin kram jaanchta hai
function best(st, ids) { let b = 1e9, o = [], n = 0; const go = (l, left, t) => { if (!left.length) { n++; t += l.length ? drv(l[l.length - 1], st) : 0; if (t < b) { b = t; o = l; } return; } left.forEach((x, i) => go([...l, x], left.filter((_, k) => k !== i), t + drv(l.length ? l[l.length - 1] : st, x))); }; go([], ids, 0); return { o, n }; }
function make(st, ids, t0, slow) { const { o, n } = best(st, ids); let t = t0, prev = st; const ev = [{ id: st, a: t0, b: t0 }]; o.forEach(x => { const d = drv(prev, x), s = PL[x].stay * slow; ev.push({ id: x, d, a: t + d, b: t + d + s }); t += d + s; prev = x; }); const d = o.length ? drv(prev, st) : 0; ev.push({ id: st, d, a: t + d, b: t + d }); return { ev, n, o, end: t + d }; }
function read() { const d = new FormData(f); return { st: d.get('from'), t0: mins(d.get('start') || '09:00'), t1: mins(d.get('back') || '17:00'), ids: d.getAll('s'), who: d.getAll('w'), n: +d.get('n') || 2, date: d.get('date') }; }
function wa(x) { return 'Hi Hassan! I made this plan on your website.\n\n' + (x.date ? 'Date: ' + new Date(x.date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '\n' : '') + 'People: ' + x.n + (x.who.length ? ' (' + x.who.join(', ') + ')' : '') + '\nPickup: ' + START[x.st] + ', ' + hm(x.t0) + '\nStops: ' + plan.o.map(i => PL[i].n).join(', ') + '\nBack by: ' + hm(x.t1) + '\n\nAre you free, and what is the price?'; }
function go() {
  const x = read(), slow = x.who.length ? 1.25 : 1; let over = x.t1 <= x.t0; plan = make(x.st, x.ids, x.t0, slow); const left = x.t1 - plan.end, need = x.st === 'port' || x.st === 'med' ? 60 : 15, R = $('res'), ok = x.ids.length;
  R.className = 'res' + (over || left < 0 ? ' no' : left < need ? ' may' : ''); R.textContent = ''; const b = document.createElement('b'), p = document.createElement('p'); R.append(b, p);
  if (!ok) { R.className = 'res may'; b.textContent = 'Pick your first stop'; p.textContent = 'Choose one or more places and the route appears on the map.'; }
  else if (over) { b.textContent = 'Check your times'; p.textContent = 'The return time is before the start time.'; }
  else {
    b.textContent = left < 0 ? 'Too much for one day' : left < need ? 'Possible, but tight' : 'You will be back with ' + dur(left) + ' to spare'; p.textContent = 'Back at ' + hm(plan.end) + '. ' + (left < 0 ? 'That is ' + dur(-left) + ' late.' : left < need ? (need === 60 ? 'Before a ship, keep at least one hour free.' : 'Leave a little more room for traffic.') : (plan.n > 1 ? plan.n.toLocaleString('en') + ' possible orders compared. This one has the least driving.' : 'Includes 20% extra for traffic.'));
    if (left < need && x.ids.length > 1) { // sabse kam cheez hatakar jo fit ho
      let c = null; for (let m = (1 << x.ids.length) - 1; m; m--) { const s = x.ids.filter((_, i) => m >> i & 1), z = make(x.st, s, x.t0, slow); if (x.t1 - z.end >= need && (!c || s.length > c.length)) c = s; }
      if (c) { const u = document.createElement('button'); u.type = 'button'; u.className = 'b s'; u.textContent = 'Make it fit: skip ' + x.ids.filter(i => !c.includes(i)).map(i => PL[i].n).join(', '); u.onclick = () => { f.querySelectorAll('[name=s]').forEach(e => e.checked = c.includes(e.value)); go(); }; R.append(u); }
    }
  }
  const L = $('line'); L.textContent = ''; if (ok) plan.ev.forEach((e, i) => { const li = document.createElement('li'), t = document.createElement('time'), d = document.createElement('div'), s = document.createElement('small'), end = i === plan.ev.length - 1; t.textContent = hm(e.a); d.append(!i ? 'Hassan picks you up' : end ? 'Back where you started' : PL[e.id].n); s.textContent = !i ? START[x.st] : dur(e.d) + ' drive' + (end ? '' : ', then ' + dur(e.b - e.a) + ' here'); d.append(s); li.append(t, d); L.append(li); });
  $('send').href = 'https://wa.me/212638987960?text=' + encodeURIComponent(wa(x)); $('send').hidden = !ok; $('share').hidden = !ok;
  const u = new URLSearchParams(new FormData(f)); u.delete('date'); history.replaceState(0, '', '?' + u); if (map) paint();
}
function paint() { const r = plan.ev.map(e => e.id); map.route(plan.o.length ? r : [r[0]]); pins.forEach(p => p[1].remove()); pins = [...new Set(r)].map(id => { const e = document.createElement('div'); e.className = 'pin'; e.textContent = START[id] ? SHORT[id] : PL[id].n; $('view').append(e); return [id, e]; }); T = 0; play = true; $('play').textContent = 'Pause'; const P = r.map(i => G.P[i]), u = P.map(p => p[0]), v = P.map(p => p[1]), a = Math.min(...u), b = Math.max(...u), c = Math.min(...v), d = Math.max(...v); box = { c: [(a + b) / 2, (c + d) / 2 + .01], s: Math.max((b - a) * 10, (d - c) * 10.8, .35) }; }
let box = { c: [.36, .3], s: 1 };
function at(t) { const E = plan.ev, m = map.marks; if (!plan.o.length) return 0; for (let i = 1; i < E.length; i++) { if (t < E[i].a) return m[i - 1] + (m[i] - m[i - 1]) * Math.max(0, Math.min(1, (t - E[i - 1].b) / (E[i].a - E[i - 1].b || 1))); if (t <= E[i].b) return m[i]; } return map.total; }
function loop(now) {
  requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const E = plan.ev, A = E[0].a, B = E[E.length - 1].b, len = B - A || 1, moving = E.some((e, i) => i && A + T * len < e.a && A + T * len >= E[i - 1].b);
  if (play && plan.o.length) { T += dt / (moving ? 13 : 5); if (T > 1.12) T = 0; $('sl').value = Math.min(1, T) * 1000; } const t = A + Math.min(1, T) * len; $('clk').textContent = hm(t);
  const tall = cv.clientWidth / cv.clientHeight < 1.3; map.draw(at(t), { d: Math.min(15, box.s * (tall ? 2.5 : 2.1) + .8), az: .25 + Math.sin(now / 16000) * .28, el: .92, look: box.c, sy: tall ? .1 : .07, car: 1.15 }, t / 60, dt);
  const used = []; pins.forEach(([id, e]) => { const s = map.screen(id); let y = s[1] - 46; while (used.some(o => Math.abs(o[0] - s[0]) < 96 && Math.abs(o[1] - y) < 27)) y -= 28; used.push([s[0], y]); e.classList.toggle('off', !s[2]); e.style.transform = `translate(${s[0].toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`; });
}
// link se aaya hua plan
for (const k of ['from', 'start', 'back', 'n']) if (q.get(k) && f.elements[k]) f.elements[k].value = q.get(k); if (q.has('s')) f.querySelectorAll('[name=s]').forEach(e => e.checked = q.getAll('s').includes(e.value)); if (q.has('w')) f.querySelectorAll('[name=w]').forEach(e => e.checked = q.getAll('w').includes(e.value));
f.addEventListener('input', go); f.addEventListener('submit', e => e.preventDefault());
document.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { const d = b.dataset.day.split('|'); f.elements.start.value = d[0]; f.elements.back.value = d[1]; f.querySelectorAll('[name=s]').forEach(e => e.checked = d[2].split(',').includes(e.value)); go(); });
$('play').onclick = () => { play = !play; $('play').textContent = play ? 'Pause' : 'Play'; }; $('sl').oninput = e => { play = false; $('play').textContent = 'Play'; T = e.target.value / 1000; };
$('share').onclick = async () => { const o = $('share').textContent; try { navigator.share && matchMedia('(pointer:coarse)').matches ? await navigator.share({ title: 'Our day in Tangier', url: location.href }) : (await navigator.clipboard.writeText(location.href), $('share').textContent = 'Link copied'); } catch (e) { if (e.name !== 'AbortError') $('share').textContent = 'Copy the link from the address bar'; } setTimeout(() => $('share').textContent = o, 2200); };
const cv = $('map'); go();
try { map = await createMap(cv, { wide: .013 }); paint(); document.body.classList.add('on3d'); requestAnimationFrame(loop); window.__m = map; } catch (e) { document.body.classList.add('no3d'); console.warn('3D nahi chala', e); }
