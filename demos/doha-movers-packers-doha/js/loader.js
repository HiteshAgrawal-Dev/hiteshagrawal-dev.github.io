// Truck loader: packs a home's furniture onto the truck floor with simulated annealing
// (the classical cousin of quantum annealing, used for real packing problems).
// Sizes are typical sample sizes, not a survey.  window.DMLoad.solve(home, extras) -> result
(function () {
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const L = 500, W = 220; // sample truck floor in cm (length x width)
  // [length, width, label, kind]  kind: F furniture, A appliance, B boxes
  const C = {
    sofa3: [210, 90, 'Sofa', 'F'], sofa2: [160, 90, 'Sofa', 'F'], arm: [90, 85, 'Armchair', 'F'],
    mat: [200, 30, 'Mattress', 'F'], flat: [200, 60, 'Bed + wardrobe, flat', 'F'], dine: [180, 50, 'Dining set', 'F'],
    majlis: [200, 80, 'Majlis seats', 'F'], out: [150, 90, 'Outdoor set', 'F'], piano: [150, 60, 'Piano / safe', 'F'],
    fridge: [75, 70, 'Fridge', 'A'], wash: [60, 60, 'Washer', 'A'], tv: [130, 25, 'TV', 'A'], ac: [85, 35, 'AC', 'A'],
    desk: [140, 70, 'Desks', 'F'], chairs: [65, 65, 'Chairs', 'F'], cab: [90, 45, 'Cabinet', 'F'], meet: [240, 40, 'Meeting table', 'F'],
    box: [50, 40, '5 boxes', 'B']
  };
  const INV = {
    s: { sofa2: 1, mat: 1, flat: 1, fridge: 1, wash: 1, tv: 1, box: 4 },
    f2: { sofa3: 1, arm: 1, mat: 2, flat: 2, fridge: 1, wash: 1, tv: 1, dine: 1, box: 8 },
    f3: { sofa3: 1, arm: 2, mat: 3, flat: 3, fridge: 1, wash: 1, tv: 1, dine: 1, box: 12 },
    v3: { sofa3: 1, majlis: 2, arm: 2, mat: 3, flat: 3, fridge: 2, wash: 1, tv: 2, dine: 1, out: 1, box: 16 },
    v4: { sofa3: 1, majlis: 2, arm: 2, mat: 4, flat: 4, fridge: 2, wash: 1, tv: 3, dine: 1, out: 1, box: 22 },
    v5: { sofa3: 2, majlis: 3, arm: 2, mat: 5, flat: 5, fridge: 2, wash: 2, tv: 3, dine: 2, out: 1, box: 28 },
    o: { desk: 5, chairs: 6, cab: 4, meet: 1, fridge: 1, tv: 1, box: 18 }
  };
  function items(home, extras) {
    const inv = Object.assign({}, INV[home] || INV.f2);
    if (extras.includes('ac')) inv.ac = home[0] === 'v' ? 4 : home === 'o' ? 3 : 2;
    if (extras.includes('heavy')) inv.piano = 1;
    const out = [];
    for (const k in inv) for (let i = 0; i < inv[k]; i++) { const c = C[k]; out.push({ l: c[0], w: c[1], t: c[2], k: c[3] }); }
    return out;
  }
  // skyline packing: across the width x in [0,W], each segment remembers how far down the truck it is filled
  function place(sky, rw, rl) {
    let best = null;
    for (let s = 0; s < sky.length; s++) {
      const x = sky[s].x; if (x + rw > W) break;
      let y = 0, e = x + rw;
      for (let j = s; j < sky.length && sky[j].x < e; j++) y = Math.max(y, sky[j].y);
      if (y + rl <= L && (!best || y < best.y)) best = { x, y };
    }
    return best;
  }
  function addSky(sky, x, w, y) {
    const e = x + w, n = [];
    for (const g of sky) {
      const ge = g.x + g.w;
      if (ge <= x || g.x >= e) { n.push(g); continue; }
      if (g.x < x) n.push({ x: g.x, w: x - g.x, y: g.y });
      if (ge > e) n.push({ x: e, w: ge - e, y: g.y });
    }
    n.push({ x, w, y }); n.sort((a, b) => a.x - b.x);
    const m = []; for (const g of n) { const p = m[m.length - 1]; if (p && p.y === g.y) p.w += g.w; else m.push(g); }
    return m;
  }
  function decode(its, order, rot) {
    const trucks = [];
    for (const i of order) {
      const it = its[i]; let o = rot[i] ? [it.l, it.w] : [it.w, it.l]; // [across, along]
      if (o[0] > W) o = [o[1], o[0]];
      let done = false;
      for (const T of trucks) { const p = place(T.sky, o[0], o[1]); if (p) { T.sky = addSky(T.sky, p.x, o[0], p.y + o[1]); T.put.push({ i, x: p.x, y: p.y, a: o[0], b: o[1] }); done = true; break; } }
      if (!done) { const T = { sky: [{ x: 0, w: W, y: 0 }], put: [] }; const p = place(T.sky, o[0], o[1]) || { x: 0, y: 0 }; T.sky = addSky(T.sky, p.x, o[0], p.y + o[1]); T.put.push({ i, x: p.x, y: p.y, a: o[0], b: o[1] }); trucks.push(T); }
    }
    const used = trucks.map(T => Math.max(...T.sky.map(g => g.y)));
    return { trucks, used, E: trucks.length * 100000 + used[used.length - 1] * 60 + used.reduce((a, b) => a + b, 0) };
  }
  // small seeded random, so the same move gives the same plan
  const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const CACHE = {};
  function solve(home, extras = [], seed = 7) {
    const key = home + '|' + extras.filter(x => x === 'ac' || x === 'heavy').sort().join() + '|' + seed;
    if (CACHE[key]) return CACHE[key];
    const its = items(home, extras), n = its.length, R = rng(seed);
    let order = its.map((_, i) => i), rot = its.map(() => 0);
    let cur = decode(its, order, rot);
    const first = cur, snaps = [];
    let best = cur, bestO = order.slice(), bestR = rot.slice();
    const ITER = 2600, T0 = 4000, T1 = 2;
    for (let k = 0; k < ITER; k++) {
      const T = T0 * Math.pow(T1 / T0, k / ITER);
      const o = order.slice(), r = rot.slice(), m = R();
      if (m < .55) { const a = R() * n | 0, b = R() * n | 0; [o[a], o[b]] = [o[b], o[a]]; }
      else if (m < .8) { const a = R() * n | 0; r[a] ^= 1; }
      else { const a = R() * n | 0, b = R() * n | 0; const [v] = o.splice(a, 1); o.splice(b, 0, v); }
      const nx = decode(its, o, r), d = nx.E - cur.E;
      if (d < 0 || R() < Math.exp(-d / T)) { order = o; rot = r; cur = nx; }
      if (cur.E < best.E) { best = cur; bestO = order.slice(); bestR = rot.slice(); }
      if (k % 40 === 0) snaps.push({ s: cur, t: T / T0, k });
    }
    snaps.push({ s: best, t: 0, k: ITER });
    const area = its.reduce((a, it) => a + it.l * it.w, 0);
    return (CACHE[key] = { its, first, best, snaps, ITER, fill: area / (best.trucks.length * L * W), L, W });
  }

  // ---------- drawing ----------
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const COL = { F: ['#1d3a78', '#27498f', '#183369'], A: ['#7d8ba3', '#6c7a93'], B: ['#c49461', '#b98a57'] };
  function draw(cv, res, snapIdx, ghosts) {
    const d = Math.min(devicePixelRatio || 1, 2), cw = cv.clientWidth;
    const nT = Math.max(...res.snaps.map(s => s.s.trucks.length));
    const cab = Math.max(34, cw * .07), tw = cw - cab - 8, th = tw * W / L, gap = 26;
    const h = nT * (th + gap);
    if (cv.height !== Math.round(h * d) || cv.width !== Math.round(cw * d)) { cv.width = cw * d; cv.height = h * d; cv.style.height = h + 'px'; }
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cw, h);
    const sc = tw / L, cur = res.snaps[snapIdx];
        for (let t = 0; t < nT; t++) {
      const oy = t * (th + gap) + 4;
      c.fillStyle = '#13285a'; rr(c, 0, oy + th * .18, cab - 4, th * .64, 6); c.fill();      // cab
      c.fillStyle = '#35a9d6'; c.fillRect(6, oy + th * .26, cab * .35, th * .2);                                      // window
      c.strokeStyle = 'rgba(19,40,90,.35)'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.strokeRect(cab + .5, oy + .5, tw - 1, th - 1); c.setLineDash([]);
      const need = t < cur.s.trucks.length; c.fillStyle = 'rgba(19,40,90,.55)'; c.font = '600 11px Instrument Sans, system-ui'; c.fillText('Truck ' + (t + 1) + (need ? '' : ', not needed'), cab + 6, oy + th + 15);
      if (!need) { c.fillStyle = 'rgba(19,40,90,.05)'; c.fillRect(cab, oy, tw, th); }
    }
    const paint = (s, alpha, labels) => {
      c.globalAlpha = alpha;
      s.trucks.forEach((T, t) => { const oy = t * (th + gap) + 4;
        T.put.forEach(p => { const it = res.its[p.i], x = cab + p.y * sc, y = oy + p.x * sc, w = p.b * sc, hh = p.a * sc;
          const pal = COL[it.k]; c.fillStyle = pal[p.i % pal.length]; c.fillRect(x + 1, y + 1, w - 2, hh - 2);
          if (labels && w > 34 && hh > 13) { c.fillStyle = it.k === 'B' ? '#3b2410' : '#fff'; c.font = '600 ' + Math.min(11, hh * .55) + 'px Instrument Sans, system-ui';
            c.save(); c.beginPath(); c.rect(x + 2, y + 1, w - 4, hh - 2); c.clip(); c.fillText(it.t, x + 4, y + Math.min(hh - 4, 13)); c.restore(); }
        }); });
      c.globalAlpha = 1;
    };
    if (ghosts) for (let g = 1; g <= 3; g++) { const s = res.snaps[Math.max(0, snapIdx - g * 3)]; paint(s.s, .22 * cur.t, false); }  // other layouts it is still weighing
    paint(cur.s, 1, true);
  }

  function mount(el, getArgs, onDone) {
    const cv = el.querySelector('canvas'), out = el.querySelector('.ld-out'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, res = null, seed = 7;
    function text(i, final) {
      const s = res.snaps[i], n = s.s.trucks.length, f = res.first.trucks.length;
      if (!final) { out.innerHTML = `<b>Trying layouts</b> ${s.k.toLocaleString('en-US')} of ${res.ITER.toLocaleString('en-US')} · temperature ${s.t.toFixed(2)} · ${n} truck${n > 1 ? 's' : ''}`; return; }
      out.innerHTML = `<b>Fits in ${n} truck${n > 1 ? 's' : ''}</b>, ${Math.round(res.fill * 100)}% of the floor used, ${res.its.length} items.` +
        (f > n ? ` Loading in the order things come out of the house needed ${f}.` : ' Same number of trucks as the first try, packed tighter.');
    }
    let tok = 0;
    async function run(animate) {
      cancelAnimationFrame(raf); const a = getArgs(), my = ++tok;
      if (!peek(a.home, a.extras, seed)) out.innerHTML = '<b>Working out the truck plan</b>';
      const r = await solveAsync(a.home, a.extras, seed); if (my !== tok) return; res = r; onDone && onDone(res);
      if (!animate || RM) { draw(cv, res, res.snaps.length - 1, false); text(res.snaps.length - 1, true); return; }
      const t0 = performance.now(), dur = 2600;
      const tick = t => { const p = Math.min(1, (t - t0) / dur), i = Math.round((1 - Math.pow(1 - p, 2)) * (res.snaps.length - 1));
        draw(cv, res, i, true); text(i, p >= 1); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    el.querySelector('.ld-again')?.addEventListener('click', () => { seed = (seed * 31 + 11) % 100000; run(true); });
    let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; res && draw(cv, res, res.snaps.length - 1, false); });
    return { run };
  }
  // worker side: same file, no page objects
  if (typeof window === 'undefined') { self.onmessage = e => { const d = e.data; self.postMessage({ id: d.id, key: d.key, res: solve(d.h, d.x, d.s) }); }; return; }
  let wk = null, wid = 0; const wait = {};
  try { wk = new Worker(SRC); wk.onmessage = e => { CACHE[e.data.key] = e.data.res; const p = wait[e.data.id]; delete wait[e.data.id]; p && p(e.data.res); }; wk.onerror = () => { wk = null; }; } catch (e) { wk = null; }
  const keyOf = (h, x, s) => h + '|' + x.filter(v => v === 'ac' || v === 'heavy').sort().join() + '|' + s;
  function solveAsync(h, x = [], s = 7) {
    const key = keyOf(h, x, s); if (CACHE[key]) return Promise.resolve(CACHE[key]);
    if (!wk) return new Promise(r => setTimeout(() => r(solve(h, x, s)), 0));
    return new Promise(r => { const id = ++wid; wait[id] = r; wk.postMessage({ id, key, h, x, s }); });
  }
  const peek = (h, x = [], s = 7) => CACHE[keyOf(h, x, s)] || null;
  window.DMLoad = { solve, solveAsync, peek, mount };
})();
