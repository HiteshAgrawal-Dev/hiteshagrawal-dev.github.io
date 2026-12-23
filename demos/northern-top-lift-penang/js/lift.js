// lift.js - a live 3D forklift that shows whether a machine can carry the load.
// Modelled in code after the 2.5 ton truck in their yard. Units are metres. +x is the fork side, front axle at x = 0.
import * as THREE from './vendor/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 900px)').matches;

/* ---------- the sum: moment about the front axle, plus a simple allowance for height ---------- */
// t = rated tonnes, a = front axle to fork face (m), lc = load centre the rating is given at (m), k = drawing scale
export const CLASSES = [
  { t: 1, a: .40, lc: .5, k: .88 }, { t: 1.5, a: .41, lc: .5, k: .92 }, { t: 2.5, a: .46, lc: .5, k: 1 }, { t: 3, a: .48, lc: .5, k: 1.05 }, { t: 3.5, a: .49, lc: .5, k: 1.08 }, { t: 4.5, a: .54, lc: .5, k: 1.18 },
  { t: 5, a: .56, lc: .6, k: 1.25 }, { t: 7, a: .60, lc: .6, k: 1.38 }, { t: 8, a: .65, lc: .6, k: 1.45 }, { t: 11.5, a: .78, lc: .6, k: 1.62 }, { t: 15, a: .85, lc: .6, k: 1.75 }, { t: 21, a: 1, lc: 1.2, k: 1.95 }];
export const capacity = (c, h, depth) => c.t * (c.a + c.lc) / (c.a + Math.max(depth / 2, c.lc)) * (h <= 3 ? 1 : Math.max(.5, 1 - .075 * (h - 3)));
export function choose(load, h, depth) { return CLASSES.find(c => capacity(c, h, depth) >= load * 1.05) || null; }

/* ---------- helpers ---------- */
function rbox(w, h, d, r = .02, seg = 2) { // box with soft edges
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r;
  s.moveTo(x, y); s.lineTo(x + W, y); s.lineTo(x + W, y + H); s.lineTo(x, y + H); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, steps: 1 }); g.translate(0, 0, -(d - 2 * r) / 2); return g;
}
function side(fn, width, b = .02) { const s = new THREE.Shape(); fn(s); const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -(width - 2 * b) / 2); return g; }
const poly = p => s => { p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); };
function text(lines, w, h, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = o.color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach(([t, f, y]) => { x.font = f; x.fillText(t, w / 2, y); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function noiseTex(base, spread, n, rep) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const r = rnd() * 2.2 + .3, a = rnd() * spread; x.fillStyle = rnd() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; x.beginPath(); x.arc(rnd() * 512, rnd() * 512, r, 0, 7); x.fill(); }
  for (let i = 0; i < 16; i++) { const X = rnd() * 512, Y = rnd() * 512, R = 40 + rnd() * 110, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(0,0,0,${spread * .5})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }

export function createLift(host, o = {}) {
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { host.classList.add('no3d'); return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(R.domElement); R.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 120);

  /* light: an open-sided workshop like theirs, bright sky at one side */
  const env = new THREE.Scene(), eb = (c, i, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); env.add(m); };
  env.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8d9a98, side: THREE.BackSide }))); eb('#ffffff', 7, 0, 16, 4, 16, .4, 3); eb('#ffffff', 5, 0, 15, -6, 16, .4, 2); eb('#eaf4ff', 4.5, -8, 5, 18, 26, 9, .4); eb('#fff3df', 3, 19, 6, 2, .4, 9, 12); eb('#2c3331', 1, 0, -9, 0, 50, .5, 50); eb('#1d2624', 1, -19, 4, -8, .4, 8, 14);
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = .78;
  const sun = new THREE.DirectionalLight(0xfff4e2, 2.2); sun.position.set(3.4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -5, right: 6, top: 8, bottom: -4, near: 1, far: 24 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5; scene.add(sun, sun.target); sun.target.position.set(0, 1, 0);

  const M = (color, rough = .5, metal = 0, x = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...x });
  const mat = { body: M(0x0d4a43, .34, 0, { clearcoat: .7, clearcoatRoughness: .18 }), accent: M(0xe88410, .36, 0, { clearcoat: .7, clearcoatRoughness: .2 }), black: M(0x17191a, .55), steel: M(0x24272a, .42, .55), rubber: M(0x151516, .92), chrome: M(0xdfe3e6, .14, 1), seat: M(0x121314, .72), hose: M(0x0c0c0d, .7), glass: M(0xfff6df, .2, 0, { emissive: 0xfff0c0, emissiveIntensity: .7 }), amber: M(0xff8a00, .3, 0, { emissive: 0xff7a00, emissiveIntensity: .35 }), rack: M(0x1f5fa8, .45, .1), beam: M(0xf2761b, .45, .1), wood: M(0xb98a55, .85), card: M(0xc79b67, .88), strap: M(0x1b1b1b, .5), line: M(0xf5c21b, .7) };
  const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; if (p) p.add(k); return k; };
  const bar = (a, b, w, d, m, p) => { const L = a.distanceTo(b), k = mesh(rbox(w, L, d, Math.min(w, d) * .22), m, 0, 0, 0, p); k.position.copy(a).add(b).multiplyScalar(.5); k.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return k; };
  const tube = (pts, r, m, p) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => V(...q))), 24, r, 8), m, 0, 0, 0, p);

  /* ---------- truck ---------- */
  const truck = new THREE.Group(), pivot = new THREE.Group(), body = new THREE.Group(); scene.add(truck); truck.add(pivot); pivot.add(body);
  mesh(rbox(1.75, .34, .80, .03), mat.black, -.72, .40, 0, body);
  mesh(side(poly([[-.40, .27], [-1.24, .27], [-1.24, .60], [-.46, .60]]), 1.08, .025), mat.accent, 0, 0, 0, body);
  mesh(side(poly([[-.42, .60], [-1.24, .60], [-1.24, .685], [-.42, .685]]), 1.07, .012), mat.black, 0, 0, 0, body);
  mesh(side(s => { s.moveTo(-.58, .68); s.lineTo(-1.30, .68); s.lineTo(-1.32, 1.06); s.quadraticCurveTo(-1.32, 1.11, -1.26, 1.11); s.lineTo(-.72, 1.075); s.quadraticCurveTo(-.64, 1.07, -.62, .99); s.closePath(); }, .96, .035), mat.body, 0, 0, 0, body);
  // counterweight with the wheel arch cut out
  mesh(side(s => { s.moveTo(-1.26, .62); s.lineTo(-1.26, 1.05); s.quadraticCurveTo(-1.27, 1.16, -1.38, 1.17); s.lineTo(-1.84, 1.155); s.quadraticCurveTo(-2.03, 1.13, -2.07, .95); s.lineTo(-2.13, .50); s.quadraticCurveTo(-2.14, .33, -2.03, .30); s.lineTo(-1.965, .30); s.absarc(-1.6, .27, .365, .08, Math.PI - .08, false); s.lineTo(-1.24, .30); s.closePath(); }, 1.10, .045).translate(0, 0, 0), mat.accent, 0, 0, 0, body);
  mesh(rbox(.10, .28, .52, .03), mat.black, -2.075, .74, 0, body); for (let i = 0; i < 5; i++) mesh(rbox(.02, .018, .46, .005), mat.steel, -2.13, .65 + i * .045, 0, body);
  mesh(new THREE.CylinderGeometry(.035, .035, .30, 14), mat.steel, -1.98, .36, 0, body);
  // front cowl, fenders, floor
  mesh(side(s => { s.moveTo(-.44, .60); s.lineTo(-.40, .56); s.absarc(0, .35, .44, 2.55, .75, true); s.lineTo(.30, .80); s.quadraticCurveTo(.30, .98, .18, 1.02); s.lineTo(.02, 1.13); s.lineTo(-.12, 1.13); s.lineTo(-.20, .74); s.lineTo(-.44, .72); s.closePath(); }, .74, .025), mat.body, 0, 0, 0, body);
  for (const z of [.505, -.505]) { const f = side(s => { s.absarc(0, .35, .455, 2.62, .50, true); s.absarc(0, .35, .415, .50, 2.62, false); s.closePath(); }, .27, .008); mesh(f, mat.body, 0, 0, z, body); mesh(rbox(.30, .035, .20, .01), mat.steel, -.56, .33, z * .98, body); }
  mesh(rbox(.44, .03, .84, .01), mat.steel, -.40, .735, 0, body);
  // dash, wheel, levers, seat
  const dash = mesh(rbox(.20, .15, .62, .03), mat.black, -.08, 1.16, 0, body); dash.rotation.z = .35; for (const z of [-.14, .02]) { const g = mesh(new THREE.CylinderGeometry(.045, .045, .012, 24), mat.chrome, -.155, 1.20, z, body); g.rotation.z = Math.PI / 2 - .35; }
  bar(V(-.16, 1.02, .04), V(-.36, 1.30, .04), .06, .06, mat.black, body); const wheel = new THREE.Group(); wheel.position.set(-.375, 1.325, .04); wheel.rotation.z = .62; body.add(wheel); const tw = mesh(new THREE.TorusGeometry(.185, .017, 12, 44), mat.black, 0, 0, 0, wheel); tw.rotation.x = Math.PI / 2; for (const a of [0, 2.1, 4.2]) bar(V(0, 0, 0), V(Math.cos(a) * .18, .0, Math.sin(a) * .18), .02, .02, mat.black, wheel); mesh(new THREE.SphereGeometry(.026, 12, 10), mat.black, .15, .04, .10, wheel);
  for (const z of [-.24, -.30, -.36]) { bar(V(-.14, 1.16, z), V(-.27, 1.35, z), .013, .013, mat.chrome, body); mesh(new THREE.SphereGeometry(.024, 12, 10), mat.black, -.275, 1.36, z, body); }
  mesh(rbox(.46, .13, .50, .055, 4), mat.seat, -.93, 1.175, 0, body); const sb = mesh(rbox(.12, .56, .48, .055, 4), mat.seat, -1.20, 1.45, 0, body); sb.rotation.z = .17; const sb2 = mesh(rbox(.05, .30, .34, .024, 3), mat.seat, -1.125, 1.47, 0, body); sb2.rotation.z = .17;
  // overhead guard
  for (const z of [.44, -.44]) { bar(V(.04, 1.0, z), V(-.30, 2.06, z), .075, .055, mat.body, body); bar(V(-1.36, 1.08, z), V(-1.42, 2.06, z), .075, .055, mat.body, body); bar(V(-.27, 2.075, z), V(-1.47, 2.075, z), .06, .06, mat.body, body); const l = mesh(new THREE.CylinderGeometry(.075, .06, .06, 24), mat.black, -.21, 1.93, z * 1.17, body); l.rotation.z = -Math.PI / 2; const g = mesh(new THREE.CylinderGeometry(.062, .062, .01, 24), mat.glass, -.176, 1.93, z * 1.17, body); g.rotation.z = Math.PI / 2; }
  for (const x of [-.27, -1.47]) bar(V(x, 2.075, -.47), V(x, 2.075, .47), .06, .06, mat.body, body); for (let i = 1; i < 9; i++) bar(V(-.27 - i * .133, 2.085, -.44), V(-.27 - i * .133, 2.085, .44), .022, .035, mat.body, body);
  mesh(new THREE.CylinderGeometry(.05, .055, .09, 20), mat.amber, -1.40, 2.15, .30, body);
  tube([[-1.45, 1.1, -.36], [-1.52, 1.35, -.40], [-1.53, 1.9, -.40], [-1.56, 2.0, -.40]], .028, mat.steel, body);
  // decals: their name and the size of truck
  const decal = new THREE.MeshPhysicalMaterial({ transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -2 }), tag = [1, -1].map(z => { const p = new THREE.Mesh(new THREE.PlaneGeometry(.56, .14), decal); p.position.set(-.965, .90, z * .4865); if (z < 0) p.rotation.y = Math.PI; body.add(p); return p; });

  /* wheels: lathe tyre with real lugs */
  const wheels = []; function makeWheel(r, w, x, z) {
    const g = new THREE.Group(), i = r * .56, pf = [[i, -w * .42], [r * .80, -w * .5], [r * .95, -w * .44], [r * .975, -w * .30], [r * .975, w * .30], [r * .95, w * .44], [r * .80, w * .5], [i, w * .42]].map(p => new THREE.Vector2(...p)); const t = mesh(new THREE.LatheGeometry(pf, 56), mat.rubber, 0, 0, 0, g); t.rotation.x = Math.PI / 2;
    const n = 22, lug = new THREE.InstancedMesh(rbox(r * .13, r * .07, w * .52, .006, 1), mat.rubber, n * 2), q = new THREE.Object3D(); lug.castShadow = true; for (let k = 0; k < n * 2; k++) { const s = k % 2 ? 1 : -1, a = (k / (n * 2)) * Math.PI * 2; q.position.set(Math.cos(a) * r * .975, Math.sin(a) * r * .975, s * w * .23); q.rotation.set(0, 0, 0); q.rotateZ(a - Math.PI / 2); q.rotateY(s * .42); q.updateMatrix(); lug.setMatrixAt(k, q.matrix); } g.add(lug);
    const o = z > 0 ? 1 : -1, rim = mesh(new THREE.LatheGeometry([[0, .02], [i * .42, .02], [i * .5, .035], [i * .82, -.02], [i * .92, .05], [i * 1.03, .06], [i * 1.03, -.02], [0, -.02]].map(p => new THREE.Vector2(p[0], p[1])), 40), mat.accent, 0, 0, o * w * .28, g); rim.rotation.x = o * Math.PI / 2; const hub = mesh(new THREE.CylinderGeometry(i * .30, i * .34, .07, 24), mat.black, 0, 0, o * (w * .28 + .035), g); hub.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const b = mesh(new THREE.CylinderGeometry(.014, .014, .02, 6), mat.chrome, Math.cos(k * 1.0472) * i * .58, Math.sin(k * 1.0472) * i * .58, o * (w * .28 + .02), g); b.rotation.x = Math.PI / 2; }
    g.position.set(x, r, z); body.add(g); wheels.push({ g, r }); return g; }
  makeWheel(.35, .235, 0, .505); makeWheel(.35, .235, 0, -.505); makeWheel(.27, .20, -1.6, .44); makeWheel(.27, .20, -1.6, -.44);

  /* mast: rails slide inside each other, forks ride on the last one */
  const mast = new THREE.Group(); mast.position.set(.24, .30, 0); body.add(mast); const stages = [new THREE.Group(), new THREE.Group(), new THREE.Group()], car = new THREE.Group(); stages.forEach(s => mast.add(s)); mast.add(car); let railH = 0, nS = 2, rods = [];
  function buildMast(H, n) {
    if (Math.abs(H - railH) < .01 && n === nS && stages[0].children.length) return; railH = H; nS = n; rods = [];
    stages.forEach((s, i) => { s.traverse(m => m.geometry && m.geometry.dispose()); s.clear(); if (i >= n) return; const z = .385 - i * .062, y0 = -.22;
      for (const o of [1, -1]) { mesh(rbox(.105, H, .028, .006, 1), mat.steel, .12, y0 + H / 2, o * z, s); mesh(rbox(.022, H, .06, .005, 1), mat.steel, .072, y0 + H / 2, o * (z - .02), s); mesh(rbox(.022, H, .06, .005, 1), mat.steel, .168, y0 + H / 2, o * (z - .02), s); }
      mesh(rbox(.06, .10, z * 2, .012), mat.steel, .06, y0 + H - .06, 0, s); mesh(rbox(.06, .09, z * 2, .012), mat.steel, .06, y0 + .20 + i * .05, 0, s); if (!i) mesh(rbox(.05, .07, z * 2, .012), mat.steel, .05, y0 + H * .55, 0, s);
      if (i < n - 1) for (const o of [1, -1]) { mesh(new THREE.CylinderGeometry(.032, .032, H * .86, 16), mat.steel, .025, y0 + H * .46, o * (z - .10 - i * .04), s); const rod = mesh(new THREE.CylinderGeometry(.021, .021, 1, 16), mat.chrome, .025, 0, o * (z - .10 - i * .04), s); rods.push({ rod, base: y0 + H * .88 }); } });
  }
  for (const y of [.09, .47]) mesh(rbox(.05, .11, .94, .012), mat.steel, .235, y, 0, car); for (const z of [.30, -.30]) mesh(rbox(.05, .50, .07, .012), mat.steel, .20, .29, z, car);
  for (const y of [.62, 1.12]) mesh(rbox(.03, .045, 1.02, .01), mat.black, .235, y, 0, car); for (let i = 0; i < 9; i++) mesh(rbox(.022, .66, .022, .005, 1), mat.black, .235, .82, -.49 + i * .1225, car);
  for (const z of [.255, -.255]) { mesh(side(s => { s.moveTo(.262, .56); s.lineTo(.305, .56); s.lineTo(.307, .075); s.quadraticCurveTo(.31, .048, .34, .046); s.lineTo(1.30, .016); s.quadraticCurveTo(1.35, .012, 1.35, .004); s.lineTo(1.30, 0); s.lineTo(.30, 0); s.quadraticCurveTo(.262, 0, .262, .04); s.closePath(); }, .125, .004), mat.black, 0, 0, z, car); }
  const chains = [.10, -.10].map(z => mesh(rbox(.012, 1, .035, .003, 1), mat.steel, .19, 0, z, mast));

  /* load */
  const load = new THREE.Group(); let loadKey = ''; const label = new THREE.MeshPhysicalMaterial({ roughness: .8 });
  function buildLoad(kg, depth) { const key = kg + '|' + depth; if (key === loadKey) return; loadKey = key; load.traverse(m => m.geometry && m.geometry.dispose()); load.clear(); const D = depth, W = 1.12;
    for (let i = 0; i < 3; i++) mesh(rbox(D, .09, .10, .008, 1), mat.wood, D / 2, .045, (i - 1) * .50, load); const n = Math.max(6, Math.round(D / .16)); for (let i = 0; i < n; i++) mesh(rbox(D / n * .72, .022, W, .004, 1), mat.wood, (i + .5) * D / n, .102, 0, load);
    const q = clamp(Math.log(kg / 300) / Math.log(60)), rows = 2 + Math.round(q * 2), bh = .27 + q * .10, nx = Math.max(2, Math.round(D / .56)), nz = 2; let k = 0;
    for (let y = 0; y < rows; y++) for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const j = Math.sin(++k * 12.9) * .5; const m = mesh(rbox(D / nx * .965, bh * .985, W / nz * .965, .012, 2), mat.card, (a + .5) * D / nx + j * .006, .113 + bh * (y + .5), (b + .5) * W / nz - W / 2 + j * .008, load); m.rotation.y = j * .014; mesh(rbox(D / nx * .967, .003, .05, .001, 1), mat.wood, m.position.x, .113 + bh * (y + 1) - .002, m.position.z, load); }
    const top = .113 + bh * rows; for (const x of [D * .28, D * .72]) { mesh(rbox(.03, .006, W + .01, .002, 1), mat.strap, x, top + .003, 0, load); for (const z of [1, -1]) mesh(rbox(.03, top - .1, .006, .002, 1), mat.strap, x, .1 + (top - .1) / 2, z * (W / 2 + .001), load); }
    if (label.map) label.map.dispose(); label.map = text([[kg >= 1000 ? (kg / 1000).toLocaleString('en', { maximumFractionDigits: 2 }) + ' t' : kg + ' kg', '700 118px "Barlow Condensed", Arial Narrow, sans-serif', 84]], 384, 160, { bg: '#fdfdf8', color: '#141a19' }); label.needsUpdate = true; for (const z of [1, -1]) { const p = mesh(new THREE.PlaneGeometry(.50, .21), label, D / 2, .113 + bh * (rows - .5), z * (W / 2 + .012), load); if (z < 0) p.rotation.y = Math.PI; p.castShadow = false; }
    load.userData.h = top; }
  car.add(load); load.position.set(.31, .045, 0);

  /* rack and floor */
  const rack = new THREE.Group(); scene.add(rack); let rackKey = '';
  function buildRack(h) { const key = h.toFixed(1); if (key === rackKey) return; rackKey = key; rack.traverse(m => m.geometry && m.geometry.dispose()); rack.clear(); const T = h + 1.5, X = 0;
    for (const z of [1.02, -1.02]) for (const x of [X, X + 1.05]) { mesh(rbox(.085, T, .07, .008, 1), mat.rack, x, T / 2, z, rack); mesh(rbox(.17, .012, .15, .003, 1), mat.steel, x, .006, z, rack); }
    for (const z of [1.02, -1.02]) { const n = Math.ceil(T / .8); for (let i = 0; i < n; i++) { const a = i * T / n + .05, b = (i + 1) * T / n - .05; bar(V(X, i % 2 ? b : a, z), V(X + 1.05, i % 2 ? a : b, z), .03, .03, mat.rack, rack); } }
    const lv = [h]; for (let y = h - 1.75; y > .9; y -= 1.75) lv.push(y); for (const y of lv) { for (const x of [X, X + 1.05]) mesh(rbox(.05, .12, 1.98, .01, 1), mat.beam, x, y - .06, 0, rack); for (let i = 0; i < 9; i++) mesh(rbox(1.04, .012, .10, .002, 1), mat.steel, X + .525, y - .004, -.86 + i * .215, rack); } }
  const FL = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshStandardMaterial({ map: noiseTex('#a9afaa', .10, 5200, 9), roughness: .88, transparent: true, alphaMap: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#bbb'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })() })); FL.rotation.x = -Math.PI / 2; FL.receiveShadow = true; scene.add(FL);
  for (const z of [1.55, -1.55]) { const l = mesh(new THREE.PlaneGeometry(9, .09), mat.line, -1, .004, z, scene); l.rotation.x = -Math.PI / 2; l.castShadow = false; }

  /* ---------- state and motion ---------- */
  const st = { kg: 1800, h: 3, depth: 1.1, cls: CLASSES[2], over: 0, orbit: -.62, pitch: .15, ...o }, cur = { x: calm ? 0 : -7, lift: .06, k: st.cls.k, tilt: 0, tip: 0, orbit: st.orbit, pitch: st.pitch, dist: 9, cy: 1.5, spin: 0 }; let arrived = calm ? 1 : 0, shake = 0, hold = 0;
  const paint = c => c.t <= 1.5 ? [0xc9341d, 0x8d9594] : c.t < 4.6 ? [0x0d4a43, 0xe88410] : [0x26302f, 0xc62a20];
  function apply() { const c = st.cls, n = st.h > 3.3 ? 3 : 2; buildMast(Math.max(1.98, (st.h / n + .55) / c.k), n); buildLoad(st.kg, st.depth); buildRack(st.h); const [b, a] = paint(c); mat.body.color.set(b); mat.accent.color.set(a); if (decal.map) decal.map.dispose(); decal.map = text([[`TOPLIFT ${String(c.t * 10).replace('.', '')}`, '700 92px "Barlow Condensed", Arial Narrow, sans-serif', 66]], 512, 128); decal.needsUpdate = true; wake(); }
  let W = 0, H = 0, vis = true, raf = 0, last = 0, slow = 0, dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 2), drag = null, dirty = 3;
  function size() { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; dirty = 3; }
  function frame(now) { raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const e = s => 1 - Math.exp(-dt * s);
    const c = st.cls, over = st.over, px = cur.x; cur.x = lerp(cur.x, 0, e(1.7)); if (Math.abs(cur.x) < .02) { arrived = 1; } if (arrived) hold += dt; const up = hold > .25 || calm;
    const tgt = !up ? .06 : over ? Math.min(st.h, .55) : st.h, dl = tgt - cur.lift, v = clamp(dl * 2.2, -1.6, 1.3) * dt; cur.lift = calm ? tgt : Math.abs(dl) < .004 ? tgt : cur.lift + v;
    cur.k = lerp(cur.k, c.k, e(5)); cur.tilt = lerp(cur.tilt, over ? .02 : cur.lift > .3 ? -.045 : 0, e(3)); const tipT = over && cur.lift > .16 ? clamp(.05 + (over - 1) * .16, .05, .15) : 0; cur.tip = lerp(cur.tip, tipT, e(tipT ? 2.6 : 6)); shake = tipT ? Math.sin(now * .011) * .006 : 0;
    for (const w of wheels) w.g.rotation.z -= (cur.x - px) / (w.r * cur.k);
    truck.scale.setScalar(cur.k); truck.position.x = cur.x; pivot.rotation.z = -(cur.tip + shake); mast.rotation.z = -cur.tilt;
    const lift = Math.max(0, cur.lift - .045) / cur.k, per = lift / nS; stages.forEach((s, i) => { s.position.y = per * i; }); car.position.y = per * nS - .26; rods.forEach(({ rod, base }) => { rod.scale.y = Math.max(.02, per); rod.position.y = base + per / 2 - .02; }); const cT = per * (nS - 1) + railH - .34, cB = car.position.y + .5; chains.forEach(m => { m.scale.y = Math.max(.05, cT - cB); m.position.y = (cT + cB) / 2; });
    load.scale.setScalar(1 / cur.k); rack.position.x = lerp(rack.position.x, (.24 + .31) * c.k + st.depth + .86, e(5));
    // camera keeps the whole job in view
    const top = Math.max(st.h + 1.5, 2.3 * c.k + .4), wide = 2.2 * c.k + rack.position.x + 1.9, tn = Math.tan(cam.fov * Math.PI / 360), sp = W / H, pad = st.pad || 1; const dist = Math.max(top / 2 / tn, wide / 2 / tn / sp * .93) * 1.12 * pad; cur.dist = lerp(cur.dist, dist, e(3)); cur.cy = lerp(cur.cy, top / 2 - .12, e(3)); cur.orbit = lerp(cur.orbit, st.orbit, e(6)); cur.pitch = lerp(cur.pitch, st.pitch, e(6));
    const cx = (rack.position.x + 1.1 - 2.2 * cur.k) / 2, a = cur.orbit, p = cur.pitch, D = cur.dist; cam.position.set(cx + Math.sin(a) * Math.cos(p) * D * -1, cur.cy + Math.sin(p) * D, Math.cos(a) * Math.cos(p) * D); cam.lookAt(cx, cur.cy, 0); cam.near = D * .2; cam.far = D * 4; cam.updateProjectionMatrix();
    const m = Math.max(5, top * .8); if (Math.abs(sun.shadow.camera.top - m) > .3) { Object.assign(sun.shadow.camera, { left: -m, right: m, top: m, bottom: -m * .7 }); sun.shadow.camera.updateProjectionMatrix(); }
    R.render(scene, cam); if (!host.classList.contains('live')) host.classList.add('live'); st.onframe && st.onframe(cur, tipT);
    if (dt > .034) { if (++slow > 24 && dpr > .8) { dpr *= .8; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    const moving = Math.abs(cur.x) > .002 || Math.abs(dl) > .004 || Math.abs(cur.tip - tipT) > .0008 || tipT || Math.abs(cur.k - c.k) > .001 || Math.abs(cur.dist - dist) > .004 || Math.abs(cur.orbit - st.orbit) > .0008 || Math.abs(cur.pitch - st.pitch) > .0008 || Math.abs(cur.tilt + .045) > .001 && !over || hold < .5; if (moving) dirty = 3; if (dirty-- > 0) raf = requestAnimationFrame(frame); }
  const wake = () => { dirty = Math.max(dirty, 3); if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const el = R.domElement; el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, st.orbit, st.pitch]; try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } }); el.addEventListener('pointermove', e => { if (!drag) return; st.orbit = drag[2] + (e.clientX - drag[0]) * .007; st.pitch = clamp(drag[3] + (e.clientY - drag[1]) * .004, .02, 1.0); wake(); }); for (const v of ['pointerup', 'pointercancel']) el.addEventListener(v, () => { drag = null; });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); host.classList.remove('live'); host.classList.add('no3d'); vis = false; });
  new ResizeObserver(() => { size(); wake(); }).observe(host); new IntersectionObserver(x => { vis = x[0].isIntersecting; wake(); }).observe(host); document.addEventListener('visibilitychange', wake);
  apply(); size(); wake(); if (document.fonts) document.fonts.load('700 90px "Barlow Condensed"').then(() => { loadKey = ''; apply(); }).catch(() => {});
  return { state: st, set(n) { const wasOver = st.over; Object.assign(st, n); if (wasOver !== st.over && st.over) cur.lift = Math.min(cur.lift, .4); apply(); } };
}
