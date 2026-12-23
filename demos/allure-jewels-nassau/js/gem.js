// gem.js - live 3D gemstones and ring, no video and no Blender.
// A cut stone is a convex solid, so the shader follows each light ray from facet to facet
// (refraction, total internal reflection, colour absorbed on the way) instead of faking it.
import * as THREE from './vendor/three.module.min.js';

/* ---------- light: one function drives the stone, the metal and the page ---------- */
// uT: 0 = morning sun, 0.5 = noon, 1 = candlelight
const ENV = /* glsl */`
uniform float uT;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
vec3 warmth(float t){ return mix(mix(vec3(.90,.97,1.08), vec3(1.05,1.01,.96), smoothstep(0.,.5,t)), vec3(1.20,.70,.34), smoothstep(.55,1.,t)); }
float box(vec3 d, vec3 c, float w, float h){
  vec3 u = normalize(cross(c, vec3(.01,1.,.02))), v = cross(u, c);
  float z = dot(d, c); if (z <= 0.) return 0.;
  vec2 q = vec2(dot(d,u), dot(d,v)) / z;
  return smoothstep(w, w*.86, abs(q.x)) * smoothstep(h, h*.86, abs(q.y));
}
vec3 env(vec3 d){
  float e = smoothstep(.55, 1., uT);
  vec3 w = warmth(uT);
  float up = d.y*.5+.5;
  vec3 c = w * mix(.05, mix(.46,.17,e), smoothstep(.28,.95,up));
  c += w * .16 * smoothstep(-.1,-.9,d.y) * (1.-.5*e);
  float az = mix(-1.15, .75, uT), el = mix(.55, .95, sin(uT*3.14159));
  vec3 sun = normalize(vec3(sin(az)*cos(el), sin(el), cos(az)*cos(el)));
  c += w * mix(7.5, 2.6, e) * box(d, sun, .34, .26);
  c += w * mix(3.4, 1.1, e) * box(d, normalize(vec3(-.95,.35,-.25)), .20, .8);
  c += w * mix(2.6, .8, e) * box(d, normalize(vec3(.9,.25,.35)), .13, .9);
  c += w * mix(2.8, 1.0, e) * box(d, normalize(vec3(.1,.98,-.2)), .55, .12);
  // shop spotlights by day, candle flames by night: small and very bright, they make the fire
  vec2 g = vec2(atan(d.z, d.x)*3.2, d.y*6.5), id = floor(g), f = fract(g)-.5;
  float r = hash(id), on = step(mix(.72,.62,e), r) * smoothstep(-.15,.2,d.y);
  vec2 o = (vec2(hash(id+3.1), hash(id+7.7))-.5)*.5;
  c += w * on * mix(13., 24., e) * smoothstep(.15, .04, length(f-o));
  return c;
}`;

/* ---------- facets: each cut is a list of planes n.x = d ---------- */
const D2R = Math.PI / 180, S = Math.sin, C = Math.cos;
const support = { // how far the outline reaches in direction a
  round: () => 1,
  cushion: a => Math.pow(Math.pow(Math.abs(C(a)), 1.42) + Math.pow(Math.abs(S(a)), 1.42), 1 / 1.42) * .97
};
function brilliant(h) {
  const P = [], g = .022, tb = .56, top = g + (1 - tb) * Math.tan(34.5 * D2R);
  const add = (az, tilt, r, y, dn) => P.push([S(tilt) * C(az), dn ? -C(tilt) : C(tilt), S(tilt) * S(az), S(tilt) * r * h(az) + C(tilt) * y]);
  P.push([0, 1, 0, top]);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 8;
    add(a, 34.5 * D2R, 1, g); add(b, 21 * D2R, tb * C(Math.PI / 8), top); add(a, 40.8 * D2R, 1, g, 1); }
  for (let i = 0; i < 16; i++) { const a = (i + .5) * Math.PI / 8;
    add(a, 41 * D2R, .997, g); add(a, 42.3 * D2R, .997, g, 1); P.push([C(a), 0, S(a), .99 * h(a)]); }
  return P;
}
function step() { // emerald cut: long flat steps
  const P = [], g = .03, L = 1.38, W = 1, cc = (L + W) / Math.SQRT2 - .2; P.push([0, 1, 0, g + .27]);
  const dirs = [[0, W], [Math.PI, W], [Math.PI / 2, L], [-Math.PI / 2, L], [Math.PI / 4, cc], [3 * Math.PI / 4, cc], [-Math.PI / 4, cc], [-3 * Math.PI / 4, cc]];
  for (const [a, R] of dirs) {
    P.push([C(a), 0, S(a), R]);
    for (const [t, dr, y] of [[48, 0, g], [38, .10, g + .11], [27, .21, g + .196]]) P.push([S(t * D2R) * C(a), C(t * D2R), S(t * D2R) * S(a), S(t * D2R) * (R - dr) + C(t * D2R) * y]);
    for (const [t, dr, y] of [[53, 0, g], [45, .26, .345 + g], [37, .55, .635 + g]]) P.push([S(t * D2R) * C(a), -C(t * D2R), S(t * D2R) * S(a), S(t * D2R) * (R - dr) + C(t * D2R) * y]);
  }
  return P;
}
const scaleP = (P, x, z) => P.map(([a, b, c, d]) => { a /= x; c /= z; const l = Math.hypot(a, b, c); return [a / l, b / l, c / l, d / l]; });
const CUTS = { round: () => brilliant(support.round), cushion: () => brilliant(support.cushion), oval: () => scaleP(brilliant(support.round), .86, 1.24), emerald: () => scaleP(step(), .84, .84), melee: () => {
  const P = [[0, 1, 0, .32]]; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.push([S(.6) * C(a), C(.6), S(.6) * S(a), S(.6) + C(.6) * .02], [S(.71) * C(a), -C(.71), S(.71) * S(a), S(.71) + C(.71) * .02]); } return P; } };
export const OUTLINE = { round: [1, 1], cushion: [.97, .97], oval: [.86, 1.24], emerald: [.84, 1.16] };

function solid(P) { // corner points of the solid, then one fan per facet
  const V = P.map(() => []), n = P.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const a = P[i], b = P[j], c = P[k];
    const x = b[1] * c[2] - b[2] * c[1], y = b[2] * c[0] - b[0] * c[2], z = b[0] * c[1] - b[1] * c[0], det = a[0] * x + a[1] * y + a[2] * z;
    if (Math.abs(det) < 1e-6) continue;
    const p = [0, 1, 2].map(m => (a[3] * [x, y, z][m] + b[3] * [c[1] * a[2] - c[2] * a[1], c[2] * a[0] - c[0] * a[2], c[0] * a[1] - c[1] * a[0]][m] + c[3] * [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]][m]) / det);
    if (Math.hypot(...p) > 4 || P.some(q => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] > q[3] + 1e-5)) continue;
    for (const f of [i, j, k]) if (!V[f].some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-4)) V[f].push(p);
  }
  const pos = [], nor = [];
  P.forEach((q, f) => { const v = V[f]; if (v.length < 3) return;
    const N = new THREE.Vector3(q[0], q[1], q[2]), O = v.reduce((s, p) => s.add(new THREE.Vector3(...p)), new THREE.Vector3()).divideScalar(v.length);
    const U = new THREE.Vector3(...v[0]).sub(O).normalize(), W = new THREE.Vector3().crossVectors(N, U);
    const s = v.map(p => { const r = new THREE.Vector3(...p).sub(O); return [Math.atan2(r.dot(W), r.dot(U)), p]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    for (let i = 0; i < s.length; i++) { pos.push(O.x, O.y, O.z, ...s[i], ...s[(i + 1) % s.length]); for (let m = 0; m < 3; m++) nor.push(q[0], q[1], q[2]); } });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return G;
}
const cache = {}; const cut = k => cache[k] || (cache[k] = (P => ({ P: P.map(p => new THREE.Vector4(...p)), geo: solid(P) }))(CUTS[k]()));

/* ---------- stones: colour absorbed per unit, along three crystal axes ---------- */
export const STONES = {
  diamond:     { ior: 2.417, disp: .044, a: [.015, .012, .010] },
  tanzanite:   { ior: 1.695, disp: .022, a: [1.75, 1.18, .10], b: [.72, 1.60, .16], c: [.50, 1.30, .62] },
  sapphire:    { ior: 1.768, disp: .018, a: [2.30, 1.35, .16], b: [2.0, 1.0, .20] },
  emerald:     { ior: 1.580, disp: .016, a: [2.1, .34, .92], b: [1.8, .30, 1.05] },
  ruby:        { ior: 1.768, disp: .018, a: [.12, 2.30, 1.55], b: [.16, 2.0, 1.75] },
  alexandrite: { ior: 1.749, disp: .016, a: [1.45, .34, .62], b: [1.2, .46, .80], n: [.10, 1.75, .42] },
  topaz:       { ior: 1.620, disp: .020, a: [.05, .05, .04], film: 1 },
  larimar:     { ior: 1.55, opaque: 1 }
};

const VERT = /* glsl */`
varying vec3 vP, vN, vCam, vW0, vW1, vW2;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = m * instanceMatrix;
  #endif
  vP = position; vN = normal;
  mat3 r = mat3(m); float s2 = dot(r[0], r[0]); float s = sqrt(s2);
  vCam = transpose(r) * (cameraPosition - m[3].xyz) / s2;   // camera seen from inside the stone
  vW0 = r[0]/s; vW1 = r[1]/s; vW2 = r[2]/s;
  gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.);
}`;
const FRAG = /* glsl */`
precision highp float;
uniform vec4 uP[NP]; uniform float uIor, uDisp, uDens, uFilm, uGain; uniform vec3 uA, uB, uC, uNight; uniform float uShift;
varying vec3 vP, vN, vCam, vW0, vW1, vW2;
${ENV}
vec3 look(vec3 d){ return env(normalize(mat3(vW0,vW1,vW2)*d)); }
float fres(float c, float n){ float r = (n-1.)/(n+1.); r *= r; return r + (1.-r)*pow(1.-clamp(c,0.,1.),5.); }
vec3 film(float x){ return .55 + .55*cos(6.2831*(vec3(1.,1.12,1.3)*x*1.6 + vec3(.02,.30,.62))); }
void main(){
  vec3 n = normalize(vN), rd = normalize(vP - vCam);
  float c0 = -dot(rd, n), F = fres(c0, uIor);
  vec3 col = look(reflect(rd, n)) * F, thr = vec3(1.-F), ro = vP, dir = refract(rd, n, 1./uIor);
  if (uFilm > .5) thr *= mix(vec3(1.), film(c0 + n.x*.35 + n.z*.2), .62);
  float ev = uShift * smoothstep(.35,.85,uT);
  vec3 A = mix(uA,uNight,ev), B = mix(uB,uNight,ev), CC = mix(uC,uNight*.9,ev);
  for (int i=0;i<NB;i++){
    float t = 1e6; vec3 nn = n;
    for (int j=0;j<NP;j++){ float dn = dot(dir, uP[j].xyz); if (dn > 1e-4){ float q = (uP[j].w - dot(ro, uP[j].xyz))/dn; if (q < t){ t = q; nn = uP[j].xyz; } } }
    t = max(t, 0.); ro += dir*t;
    vec3 d2 = dir*dir;
    thr *= exp(-(A*d2.x + B*d2.z + CC*d2.y) * t * uDens);
    float ci = dot(dir, nn);
    vec3 o = refract(dir, -nn, uIor);
    if (dot(o,o) > 0.){
      float fi = fres(sqrt(max(0., 1.-uIor*uIor*(1.-ci*ci))), uIor);
      vec3 e = look(o);
      vec3 oR = refract(dir, -nn, uIor-uDisp), oB = refract(dir, -nn, uIor+uDisp);
      if (dot(oR,oR) > 0.) e.r = look(oR).r;
      e.b = dot(oB,oB) > 0. ? look(oB).b : e.b*.4;
      if (uFilm > .5) e *= mix(vec3(1.), film(ci*1.3 + .2), .5);
      col += thr*(1.-fi)*e; thr *= fi;
    }
    if (max(thr.r, max(thr.g, thr.b)) < .01) break;
    dir = reflect(dir, nn);
  }
  col += thr * look(dir) * .4;
  gl_FragColor = vec4(col*uGain, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const LARI = /* glsl */`
precision highp float; uniform float uGain;
varying vec3 vP, vN, vCam, vW0, vW1, vW2;
${ENV}
float h3(vec3 p){ return fract(sin(dot(p, vec3(17.1, 71.7, 113.5)))*43758.5453); }
float ns(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
void main(){
  mat3 W = mat3(vW0,vW1,vW2); vec3 n = normalize(vN), rd = normalize(vP-vCam), p = vP*2.1;
  float w = fb(p+3.*fb(p*.8)), v = abs(fb(p*1.5+5.*w)-.5);          // sea-and-foam pattern
  vec3 base = mix(vec3(.05,.42,.55), vec3(.36,.76,.82), smoothstep(.3,.65,w));
  base = mix(base, vec3(.93,.97,.95), smoothstep(.055,.0,v)*.6 + smoothstep(.66,.84,w)*.45);
  vec3 wn = normalize(W*n);
  vec3 dif = warmth(uT) * (.35+.75*clamp(wn.y*.6+.5,0.,1.)) * mix(1.15,.6,smoothstep(.55,1.,uT));
  float F = fres0(-dot(rd,n));
  gl_FragColor = vec4((base*dif + env(normalize(W*reflect(rd,n)))*F)*uGain, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace('void main(){', 'float fres0(float c){ return .045+.955*pow(1.-clamp(c,0.,1.),5.); }\nvoid main(){');

const lerp = (a, b, t) => a + (b - a) * t, v3 = a => new THREE.Vector3(...a);
function gemMat(kind, shape, bounces, T) {
  const P = cut(shape).P, s = STONES[kind];
  if (s.opaque) return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: LARI, uniforms: { uT: T, uGain: { value: 1 } } });
  return new THREE.ShaderMaterial({ defines: { NP: P.length, NB: bounces }, vertexShader: VERT, fragmentShader: FRAG,
    uniforms: { uT: T, uP: { value: P }, uIor: { value: s.ior }, uDisp: { value: s.disp }, uDens: { value: .92 }, uFilm: { value: s.film || 0 }, uGain: { value: 1.12 }, uA: { value: v3(s.a) }, uB: { value: v3(s.b || s.a) }, uC: { value: v3(s.c || s.b || s.a) }, uNight: { value: v3(s.n || s.a) }, uShift: { value: s.n ? 1 : 0 } } });
}

/* ---------- the stage ---------- */
export const METALS = { white: 0xe6e8ee, yellow: 0xf6cb74, rose: 0xf7bca4 };
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const small = matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createStage(host, o = {}) {
  if (!webgl) { host.classList.add('no3d'); return null; }
  const st = { stone: 'tanzanite', shape: 'oval', metal: 'yellow', band: 'pave', size: 1, t: .12, solo: false, explode: 0, rx: .62, ry: -.5, zoom: 1, mm: 0, ...o };
  let R; try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { host.classList.add('no3d'); return null; }
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.14; host.appendChild(R.domElement);
  R.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 400), T = { value: st.t };
  const root = new THREE.Group(), ring = new THREE.Group(), head = new THREE.Group(), gemG = new THREE.Group(); root.add(ring); scene.add(root);

  // metal mirrors the same room as the stone
  const room = new THREE.Scene(); room.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uT: T }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d; ${ENV} void main(){ gl_FragColor=vec4(env(normalize(d))*1.22,1.); }` })));
  const pm = new THREE.PMREMGenerator(R); let envRT = null, envT = -9;
  const metal = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .09, color: METALS[st.metal] }), headMetal = metal.clone();
  function light() { if (Math.abs(T.value - envT) < .035 && envRT) return; const n = pm.fromScene(room, .012, .1, 50); scene.environment = n.texture; if (envRT) envRT.dispose(); envRT = n; envT = T.value; }

  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(12,10,60,.42)'); gr.addColorStop(1, 'rgba(12,10,60,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false })); shade.rotation.x = -Math.PI / 2; scene.add(shade);

  const RI = 8.3; let gem = null, melee = null;
  function build() {
    for (const g of [ring, head, gemG]) { g.traverse(m => { if (m.isMesh && !Object.values(cache).some(c => c.geo === m.geometry)) m.geometry.dispose(); }); g.clear(); }
    const k = STONES[st.stone], r = 3.5 * Math.cbrt(st.size), [ox, oz] = OUTLINE[st.shape] || [1, 1];
    let geo = cut(st.shape).geo;
    if (k.opaque) { geo = new THREE.SphereGeometry(1, 64, 40, 0, 6.2832, 0, Math.PI); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * ox, p.getY(i) * (p.getY(i) > 0 ? .52 : .18), p.getZ(i) * oz); geo.computeVertexNormals(); }
    gem = new THREE.Mesh(geo, gemMat(st.stone, st.shape, small ? 5 : 7, T)); gem.scale.setScalar(r); gemG.add(gem); melee = null;
    if (!st.solo) {
      const w = st.band === 'plain' ? 2.3 : 2.0, th = 1.55, pr = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, e = v => Math.sign(v) * Math.pow(Math.abs(v), .62); pr.push(new THREE.Vector2(RI + th / 2 + e(C(a)) * th / 2, e(S(a)) * w / 2)); }
      const b = new THREE.Mesh(new THREE.LatheGeometry(pr, small ? 120 : 200), metal); b.rotation.x = Math.PI / 2; ring.add(b);
      if (st.band === 'pave') {
        const c = cut('melee'), N = 15, mr = .80; melee = new THREE.InstancedMesh(c.geo, gemMat('diamond', 'melee', 3, T), N * 2); const q = new THREE.Object3D(), beads = [];
        for (let i = 0; i < N * 2; i++) { const side = i < N ? 1 : -1, a = side * (.30 + (i % N) * .102), rr = RI + th + .10; q.position.set(S(a) * rr, C(a) * rr, 0); q.rotation.set(0, 0, -a); q.scale.setScalar(mr); q.updateMatrix(); melee.setMatrixAt(i, q.matrix); for (const z of [-.72, .72]) beads.push([S(a + side * .051) * (rr + .03), C(a + side * .051) * (rr + .03), z]); }
        ring.add(melee); const bd = new THREE.InstancedMesh(new THREE.SphereGeometry(.24, 10, 8), metal, beads.length); beads.forEach((p, i) => { q.position.set(...p); q.rotation.set(0, 0, 0); q.scale.setScalar(1); q.updateMatrix(); bd.setMatrixAt(i, q.matrix); }); ring.add(bd);
      }
      // white-gold head with four claws, like the ring in their photo
      const y0 = RI + 1.1, gy = y0 + r * (k.opaque ? .62 : .98); gemG.userData.y = gy;
      const cx = st.shape === 'emerald' ? .80 : .70, cz = cx;
      for (const [sx1, sz1] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const X = sx1 * r * ox * cx, Z = sz1 * r * oz * cz, curve = new THREE.CatmullRomCurve3([[X * .22, y0 - .5, Z * .16], [X * .62, y0 + (gy - y0) * .42, Z * .60], [X * 1.03, gy - .15 * r, Z * 1.03], [X * 1.05, gy + .10 * r, Z * 1.05], [X * .90, gy + (k.opaque ? .24 : .19) * r, Z * .90]].map(v3));
        head.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, .37, 10), headMetal)); const tip = new THREE.Mesh(new THREE.SphereGeometry(.40, 14, 10), headMetal); tip.position.copy(curve.getPoint(1)); head.add(tip);
      }
      for (const [f, h] of [[.60, .42], [.30, .12]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, .30 / (r * f), 10, 72), headMetal); t.rotation.x = Math.PI / 2; t.scale.set(r * ox * f, r * oz * f, r * f); t.position.y = y0 + (gy - y0) * h; head.add(t); }
      ring.add(head);
    } else gemG.userData.y = 0;
    ring.add(gemG); headMetal.color.set(st.metal === 'yellow' ? METALS.white : METALS[st.metal]); metal.color.set(METALS[st.metal]); dirty = 2;
  }

  let W = 0, H = 0, dirty = 2, vis = true, raf = 0, last = 0, slow = 0, dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 2);
  function size() { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = 2; }
  const cur = { rx: st.rx, ry: st.ry, e: st.explode, z: st.zoom, t: st.t }; let idle = 0, drag = null;
  function frame(now) {
    raf = 0; if (!vis || document.hidden) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const k = 1 - Math.exp(-dt * 7);
    if (!drag && !calm && st.spin !== false) idle += dt;
    const ax = st.rx + S(idle * .55) * .10, ay = st.ry + S(idle * .4) * (st.solo ? .55 : .30);
    const d = Math.abs(cur.rx - ax) + Math.abs(cur.ry - ay) + Math.abs(cur.e - st.explode) + Math.abs(cur.z - st.zoom) + Math.abs(cur.t - st.t);
    if (d < .0006 && !dirty) return; if (dirty) dirty--;
    cur.rx = lerp(cur.rx, ax, k); cur.ry = lerp(cur.ry, ay, k); cur.e = lerp(cur.e, st.explode, k); cur.z = lerp(cur.z, st.zoom, k); cur.t = lerp(cur.t, st.t, k); T.value = cur.t; light();
    root.rotation.set(cur.rx, cur.ry, 0, 'XYZ'); const e = cur.e; gemG.position.y = (gemG.userData.y || 0) + e * 9; head.position.y = e * 4; ring.position.y = st.solo ? 0 : -3.2 - e * 4.5;
    // frame the piece; in real-size mode the camera matches true millimetres on this screen
    const fit = st.solo ? 11.5 * Math.cbrt(st.size) : 29 + e * 15, tn = Math.tan(cam.fov * D2R / 2);
    const dist = st.mm ? (H / st.mm) / (2 * tn) : Math.max(fit / (2 * tn), fit * .96 / (2 * tn * cam.aspect)) / cur.z;
    cam.near = dist * .3; cam.far = dist * 3; cam.position.set((st.shift || 0) * -dist * tn * cam.aspect, (st.lift || 0) * -dist * tn, dist); cam.updateProjectionMatrix();
    shade.position.set(0, st.solo ? -5.2 : -14.6 - e * 5, 0); shade.scale.set(st.solo ? 12 : 24, st.solo ? 8 : 14, 1); shade.material.opacity = st.mm ? 0 : lerp(1, .55, cur.t) * (1 - e * .5);
    R.render(scene, cam); if (!host.classList.contains('live')) host.classList.add('live');
    // if this device struggles, draw fewer pixels instead of stuttering
    if (dt > .034) { if (++slow > 24 && dpr > .8) { dpr *= .8; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
  }
  const wake = () => { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const el = R.domElement; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { if (st.drag === false) return; drag = [e.clientX, e.clientY, st.rx, st.ry]; try { el.setPointerCapture(e.pointerId); } catch { /* old browser */ } });
  el.addEventListener('pointermove', e => { if (!drag) return; st.ry = drag[3] + (e.clientX - drag[0]) * .009; st.rx = Math.max(-.7, Math.min(1.5, drag[2] + (e.clientY - drag[1]) * .007)); wake(); });
  for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { drag = null; });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); host.classList.remove('live'); host.classList.add('no3d'); vis = false; });
  new ResizeObserver(() => { size(); wake(); }).observe(host); new IntersectionObserver(x => { vis = x[0].isIntersecting; wake(); }, { rootMargin: '120px' }).observe(host); document.addEventListener('visibilitychange', wake);
  build(); size(); wake();
  return { state: st, snap() { R.render(scene, cam); return el.toDataURL('image/webp', .9); }, set(n) { const re = ['stone', 'shape', 'metal', 'band', 'size', 'solo'].some(k => k in n && n[k] !== st[k]); Object.assign(st, n); if (re) build(); dirty = 2; wake(); }, get dpr() { return dpr; } };
}
