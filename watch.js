// Procedural skeleton watch (three.js). Units = millimetres. No downloads: all finishes are drawn in canvas.
// buildWatch() -> { group, layers, setExplode(p), setTime(date), tick(t, dt), lume, anchors }
import * as THREE from "three";

// ---------- hand-finishing textures ----------
function canvasTex(size, draw, rep = 1, srgb = true) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rep, rep);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// perlage = overlapping circular grains (main plate)
const perlage = canvasTex(512, (g, s) => {
  g.fillStyle = "#8a8f97"; g.fillRect(0, 0, s, s); const step = 46;
  for (let y = -step; y < s + step; y += step * 0.7) for (let x = -step; x < s + step; x += step * 0.7) {
    const gr = g.createRadialGradient(x, y, 2, x, y, step * 0.6);
    gr.addColorStop(0, "#d3d7de"); gr.addColorStop(0.5, "#7b8089"); gr.addColorStop(0.8, "#b8bdc5"); gr.addColorStop(1, "rgba(120,125,133,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, step * 0.6, 0, Math.PI * 2); g.fill();
  }
}, 0.1);
// Cotes de Geneve = soft parallel waves (bridges)
const cotes = canvasTex(512, (g, s) => {
  for (let x = 0; x < s; x++) { const v = 0.5 + 0.5 * Math.cos((x / s) * Math.PI * 2 * 5); const c = Math.round(140 + v * 95); g.fillStyle = "rgb(" + c + "," + (c + 2) + "," + (c + 6) + ")"; g.fillRect(x, 0, 1, s); }
}, 0.07);
cotes.rotation = 0.7;
// brushed lines (case flanks, caseback)
const brushed = canvasTex(512, (g, s) => {
  g.fillStyle = "#9a9a9a"; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 5000; i++) { const y = Math.random() * s, c = 110 + Math.random() * 120; g.fillStyle = "rgba(" + c + "," + c + "," + c + ",0.22)"; g.fillRect(0, y, s, Math.random() * 1.3); }
}, 0.06, false);
// printed chapter ring (transparent canvas covers -19.3..19.3 mm, used on a RingGeometry)
const dialT = canvasTex(1024, (g, s) => {
  const C = s / 2, k = s / 38.6;
  g.fillStyle = "#dfe2e8"; g.textAlign = "center"; g.textBaseline = "middle";
  const arcText = (txt, r, size, mid, spacing) => {
    g.font = "600 " + (size * k) + "px Georgia, serif"; let a = mid - spacing * (txt.length - 1) / 2;
    for (const ch of txt) { g.save(); g.translate(C + Math.sin(a) * r * k, C - Math.cos(a) * r * k); g.rotate(a); g.fillText(ch, 0, 0); g.restore(); a += spacing; }
  };
  const arcTextBottom = (txt, r, size, spacing) => {
    g.font = "600 " + (size * k) + "px Georgia, serif"; let a = Math.PI + spacing * (txt.length - 1) / 2;
    for (const ch of txt) { g.save(); g.translate(C + Math.sin(a) * r * k, C - Math.cos(a) * r * k); g.rotate(a + Math.PI); g.fillText(ch, 0, 0); g.restore(); a -= spacing; }
  };
  arcText("LUXURY SOUQ", 15.85, 0.82, 0, 0.088);
  arcTextBottom("DUBAI · MMXIII", 15.85, 0.62, 0.07);
}, 1);


const M = {
  steel:  new THREE.MeshPhysicalMaterial({ color: 0xe2e5ea, metalness: 1, roughness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.05 }),
  brushed:new THREE.MeshPhysicalMaterial({ color: 0xd0d3d9, metalness: 1, roughness: 0.5, roughnessMap: brushed }),
  gold:   new THREE.MeshPhysicalMaterial({ color: 0xe8c47e, metalness: 1, roughness: 0.22, clearcoat: 0.4 }),
  plate:  new THREE.MeshPhysicalMaterial({ color: 0xa4aab3, map: perlage, metalness: 1, roughness: 0.34 }),
  bridge: new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: cotes, metalness: 1, roughness: 0.2, clearcoat: 0.6 }),
  ruby:   new THREE.MeshPhysicalMaterial({ color: 0xc0122e, metalness: 0, roughness: 0.04, clearcoat: 1, sheen: 0.3 }),
  blue:   new THREE.MeshPhysicalMaterial({ color: 0x2149c2, metalness: 1, roughness: 0.18, clearcoat: 1 }),
  dial:   new THREE.MeshPhysicalMaterial({ color: 0x15171b, metalness: 0.5, roughness: 0.38, clearcoat: 0.5 }),
  print:  new THREE.MeshBasicMaterial({ map: dialT, transparent: true, depthWrite: false }),
  lume:   new THREE.MeshStandardMaterial({ color: 0xeeeedd, emissive: 0x5dffa8, emissiveIntensity: 0, roughness: 0.5, toneMapped: false }),
  glass:  new THREE.MeshPhysicalMaterial({ color: 0xeaf2ff, metalness: 0, roughness: 0, transparent: true, opacity: 0.12, clearcoat: 1, envMapIntensity: 3, depthWrite: false }),
};

// ---------- geometry helpers ----------
function gearShape(teeth, r, toothH, spokes = 5, hub = 0.2) {
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, k = i % 4, rr = (k === 1 || k === 2) ? r + toothH : r;
    i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const h = new THREE.Path(); h.absarc(0, 0, r * hub * 0.45, 0, Math.PI * 2, true); s.holes.push(h);
  if (spokes) {
    const r1 = r * hub + 0.1 * r, r2 = r * 0.8, gap = 0.26;
    for (let i = 0; i < spokes; i++) {
      const a0 = (i / spokes) * Math.PI * 2 + gap / 2, a1 = ((i + 1) / spokes) * Math.PI * 2 - gap / 2, p = new THREE.Path();
      p.absarc(0, 0, r2, a0, a1, false); p.absarc(0, 0, r1, a1, a0, true); s.holes.push(p);
    }
  }
  return s;
}
function extrude(shape, depth, bevel, mat) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 32 });
  g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, mat);
}
function cyl(r, h, mat, seg = 48) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.rotation.x = Math.PI / 2; return m; }
function ring(r0, r1, depth, mat, bevel = 0.08) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const h = new THREE.Path(); h.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(h);
  return extrude(s, depth, bevel, mat);
}
function jewel(x, y, z, parent) {
  const j = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.ruby); j.rotation.x = Math.PI / 2; j.position.set(x, y, z); parent.add(j);
  const c = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 10, 28), M.gold); c.position.set(x, y, z); parent.add(c);
}
function screw(x, y, z, parent) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.blue); s.rotation.x = Math.PI / 2; s.scale.z = 0.5; s.position.set(x, y, z); parent.add(s);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.13, 0.5), M.bridge); slot.position.set(x, y, z + 0.18); slot.rotation.z = (x * 7 + y * 3) % 3; parent.add(slot);
}
function bridgeShape(points, width) {
  const s = new THREE.Shape(), left = [], right = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i], q = points[Math.min(i + 1, points.length - 1)], o = points[Math.max(i - 1, 0)];
    const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * width / 2, ny = dx / L * width / 2;
    left.push([p[0] + nx, p[1] + ny]); right.push([p[0] - nx, p[1] - ny]);
  }
  s.moveTo(...left[0]); left.forEach(p => s.lineTo(...p));
  const e = points[points.length - 1], pe = points[points.length - 2], ae = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
  s.absarc(e[0], e[1], width / 2, ae + Math.PI / 2, ae - Math.PI / 2, true);
  right.reverse().forEach(p => s.lineTo(...p));
  const b = points[0], pb = points[1], ab = Math.atan2(b[1] - pb[1], b[0] - pb[0]);
  s.absarc(b[0], b[1], width / 2, ab + Math.PI / 2, ab - Math.PI / 2, true);
  return s;
}

export function buildWatch() {
  const group = new THREE.Group(), L = {}, anchors = {};
  const mk = name => { const g = new THREE.Group(); g.name = name; group.add(g); L[name] = g; return g; };
  const anchor = (name, layer, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); L[layer].add(o); anchors[name] = o; };

  // caseback with sapphire window + engraved ring
  const back = mk("caseback");
  back.add(ring(13.6, 20.2, 1.4, M.brushed, 0.2));
  back.add(cyl(13.7, 0.8, M.glass));
  for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.6), M.steel); const a = i / 6 * Math.PI * 2; n.position.set(Math.sin(a) * 17.6, Math.cos(a) * 17.6, -0.7); n.rotation.z = -a; back.add(n); }
  back.position.z = -5.4; anchor("serial", "caseback", 0, -17, -1);

  // rotor
  const rotor = mk("rotor");
  const rs = new THREE.Shape(); rs.absarc(0, 0, 17.6, Math.PI * 0.06, Math.PI * 0.94, false); rs.absarc(0, 0, 4.2, Math.PI * 0.94, Math.PI * 0.06, true);
  [[-6, 11, 2.4], [0, 12.6, 2.4], [6, 11, 2.4]].forEach(([x, y, r]) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); rs.holes.push(h); });
  rotor.add(extrude(rs, 0.7, 0.14, M.gold));
  rotor.add(cyl(3.2, 1.1, M.bridge)); jewel(0, 0, 0.62, rotor);
  rotor.position.z = -4.3; anchor("rotor", "rotor", 0, 14, 0.4);

  // main plate (perlage)
  const plate = mk("plate");
  const ps = new THREE.Shape(); ps.absarc(0, 0, 18.5, 0, Math.PI * 2, false);
  [[0, 0, 6.4], [7.2, -7.2, 5.8], [-8.5, 4.5, 4.4], [6.8, 8, 3.2], [-6, -9.2, 3.4]].forEach(([x, y, r]) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); ps.holes.push(p); });
  plate.add(extrude(ps, 0.9, 0.12, M.plate));
  plate.position.z = -3.2; anchor("calibre", "plate", -12, -10, 0.6);

  // gear train
  const train = mk("train"), gears = [];
  const addGear = (x, y, teeth, r, speed, mat = M.gold, spokes = 5) => {
    const g = extrude(gearShape(teeth, r, 0.42, spokes), 0.34, 0.05, mat); g.position.set(x, y, 0); train.add(g);
    const pin = cyl(0.36, 1.8, M.steel, 12); pin.position.set(x, y, 0); train.add(pin); gears.push({ m: g, speed });
  };
  addGear(-7.6, 4.6, 80, 6.2, 0.02); addGear(0, 0, 64, 5.2, -0.06); addGear(6.8, 7.4, 52, 3.6, 0.22); addGear(-5.4, -8.6, 44, 3.1, -0.6);
  addGear(3.2, -4.6, 15, 1.9, 1.6, M.steel, 0);
  const barrel = ring(4.4, 6.0, 1.4, M.bridge, 0.1); barrel.position.set(-7.6, 4.6, -0.6); train.add(barrel);
  train.position.z = -2.2; anchor("train", "train", 6.8, 7.4, 0.3);

  // bridges (Cotes de Geneve) + jewels + blued screws
  const bridges = mk("bridges");
  bridges.add(extrude(bridgeShape([[-14.5, 9.5], [-7.6, 4.6], [0, 0], [6.8, 7.4], [12.4, 12.4]], 3.4), 0.8, 0.26, M.bridge));
  bridges.add(extrude(bridgeShape([[-13.4, -12.4], [-5.4, -8.6], [3.2, -4.6]], 3.0), 0.8, 0.26, M.bridge));
  [[-7.6, 4.6], [0, 0], [6.8, 7.4], [-5.4, -8.6], [3.2, -4.6]].forEach(([x, y]) => jewel(x, y, 0.55, bridges));
  [[-14.5, 9.5], [12.4, 12.4], [-13.4, -12.4], [-11, 7.2], [9.6, 9.9]].forEach(([x, y]) => screw(x, y, 0.6, bridges));
  bridges.position.z = -1.2; anchor("jewels", "bridges", 0, 0, 0.8);

  // balance wheel (beats at 4 Hz) + blued hairspring
  const bal = mk("balance"), wheel = new THREE.Group();
  wheel.add(ring(3.7, 4.3, 0.5, M.gold, 0.06));
  for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 0.3), M.gold); sp.rotation.z = i * Math.PI / 3; wheel.add(sp); }
  for (let i = 0; i < 4; i++) { const sc = cyl(0.42, 0.7, M.gold, 12); const a = i * Math.PI / 2 + 0.4; sc.position.set(Math.cos(a) * 4.3, Math.sin(a) * 4.3, 0); wheel.add(sc); }
  bal.add(wheel);
  const pts = []; for (let i = 0; i < 420; i++) { const t = i / 420, a = t * Math.PI * 2 * 11, r = 0.7 + t * 2.6; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.45)); }
  const hs = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.045, 5), M.blue); bal.add(hs);
  const cock = extrude(bridgeShape([[12.6, -10.6], [7.2, -7.2]], 2.4), 0.6, 0.2, M.bridge); cock.position.set(-7.2, 7.2, 0.9); bal.add(cock);
  jewel(0, 0, 1.25, bal); screw(5.4, -3.4, 1.3, bal);
  bal.position.set(7.2, -7.2, -0.9); anchor("balance", "balance", 0, 0, 1);

  // dial: printed chapter ring + applied indices + lume
  const dial = mk("dial");
  dial.add(ring(15.2, 19.3, 0.5, M.dial, 0.05));
  const pr = new THREE.Mesh(new THREE.RingGeometry(15.2, 19.3, 128), M.print); pr.position.z = 0.32; dial.add(pr);
  dial.add(ring(14.8, 15.3, 0.7, M.steel, 0.05));
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, big = i % 3 === 0;
    const idx = extrude((() => { const s = new THREE.Shape(); const w = big ? 0.55 : 0.4, h = big ? 1.15 : 0.85; s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(-w, h); s.closePath(); return s; })(), 0.5, 0.15, M.steel);
    idx.position.set(Math.sin(a) * 17.65, Math.cos(a) * 17.65, 0.6); idx.rotation.z = -a; dial.add(idx);
    const lu = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.46 : 0.3, big ? 1.6 : 1.1, 0.2), M.lume); lu.position.set(Math.sin(a) * 17.65, Math.cos(a) * 17.65, 1.0); lu.rotation.z = -a; dial.add(lu);
  }
  dial.position.z = 0.9; anchor("dial", "dial", -12, 12, 0.6);

  // hands (dauphine, real time)
  const hands = mk("hands");
  const handShape = (len, w, tail) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -tail); s.lineTo(w / 2, -tail); s.lineTo(w * 0.45, len * 0.8); s.lineTo(0, len); s.lineTo(-w * 0.45, len * 0.8); s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, 0.42, 0, Math.PI * 2, true); s.holes.push(h); return s; };
  const hourH = extrude(handShape(10.5, 1.2, 2), 0.25, 0.08, M.steel); hands.add(hourH);
  const minH = extrude(handShape(15.8, 0.9, 2.4), 0.25, 0.08, M.steel); minH.position.z = 0.5; hands.add(minH);
  const secS = new THREE.Shape(); secS.moveTo(-0.12, -4); secS.lineTo(0.12, -4); secS.lineTo(0.05, 17.6); secS.lineTo(-0.05, 17.6); secS.closePath();
  const secH = extrude(secS, 0.12, 0.02, M.ruby); secH.position.z = 1; hands.add(secH);
  [hourH, minH].forEach(h => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, h === hourH ? 6 : 10, 0.1), M.lume); l.position.set(0, h === hourH ? 5 : 8, 0.3); h.add(l); });
  const cap = cyl(0.9, 0.6, M.steel, 24); cap.position.z = 1.3; hands.add(cap);
  hands.position.z = 2.0;

  // case middle (lathe) + lugs + fluted crown
  const kase = mk("case");
  const prof = [[17.6, -4.6], [20.4, -4.6], [21.6, -3.6], [22, -1], [21.8, 2.2], [20.6, 3.2], [19.4, 3.2]].map(([x, y]) => new THREE.Vector2(x, y));
  const cm = new THREE.Mesh(new THREE.LatheGeometry(prof, 160), M.steel); cm.rotation.x = Math.PI / 2; kase.add(cm);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    // lug side profile: x = -z (depth), y = outward along the strap
    let p = [[4.4, 17.2], [4.0, 23.2], [3.1, 25.6], [1.2, 25.9], [-1.2, 24.6], [-3.4, 19.5], [-3.6, 17.2]];
    p = p.map(([x, y]) => [x, y * sy]); if (sy < 0) p.reverse();
    const s = new THREE.Shape(); s.moveTo(...p[0]); p.slice(1).forEach(q => s.lineTo(...q)); s.closePath();
    const lm = extrude(s, 3.0, 0.7, M.steel); lm.rotation.y = Math.PI / 2; lm.position.set(sx * 9.4, 0, -0.6); kase.add(lm);
  }
  const crownG = new THREE.Group(); crownG.position.set(23.6, 0, -0.6); kase.add(crownG);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3.4, 48), M.steel); crown.rotation.z = Math.PI / 2; crownG.add(crown);
  for (let i = 0; i < 28; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.32), M.steel); const a = i / 28 * Math.PI * 2; k.position.set(0, Math.cos(a) * 2.62, Math.sin(a) * 2.62); k.rotation.x = -a; crownG.add(k); }
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 16), M.brushed); tube.rotation.z = Math.PI / 2; tube.position.set(22.1, 0, -0.6); kase.add(tube);
  anchor("crown", "case", 25.4, 0, -0.6); anchor("lugs", "case", -9.6, 22, -1);

  // bezel + sapphire crystal
  const top = mk("bezel");
  top.add(ring(18.4, 21, 1.6, M.steel, 0.4));
  const cr = cyl(18.7, 0.9, M.glass, 96); cr.position.z = 0.4; top.add(cr);
  top.position.z = 3.8; anchor("crystal", "bezel", 10, 14, 1);

  const order = ["caseback", "rotor", "plate", "train", "bridges", "balance", "dial", "hands", "case", "bezel"];
  const base = {}; order.forEach(n => base[n] = L[n].position.z);
  const spread = { caseback: -30, rotor: -21, plate: -13, train: -6, bridges: 0, balance: 5, dial: 13, hands: 20, case: -2, bezel: 30 };
  function setExplode(p) { const e = p * p * (3 - 2 * p); order.forEach(n => { L[n].position.z = base[n] + spread[n] * e; }); }
  function setTime(d) {
    const h = d.getHours() % 12, m = d.getMinutes(), s = d.getSeconds() + d.getMilliseconds() / 1000;
    hourH.rotation.z = -((h + m / 60) / 12) * Math.PI * 2;
    minH.rotation.z = -((m + s / 60) / 60) * Math.PI * 2;
    secH.rotation.z = -(Math.floor(s * 8) / 8 / 60) * Math.PI * 2;      // sweeps in 8 steps per second (28,800 vph)
  }
  let rotorA = 0;
  function tick(t, dt) {
    wheel.rotation.z = Math.sin(t * Math.PI * 2 * 4) * 2.4;              // balance: 4 Hz
    hs.scale.setScalar(1 + Math.sin(t * Math.PI * 2 * 4) * 0.03);
    gears.forEach(g => g.m.rotation.z += g.speed * dt);
    rotorA += dt * 0.25; rotor.rotation.z = Math.sin(rotorA) * 1.6;
  }
  return { group, layers: L, setExplode, setTime, tick, lume: M.lume, glass: M.glass, anchors };
}
