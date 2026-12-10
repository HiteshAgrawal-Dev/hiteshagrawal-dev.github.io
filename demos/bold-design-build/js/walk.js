// 3D walkthrough of an HDB living room + kitchen. Same layout as the Blender render.
// A "renovation edge" sweeps along x: behind it every surface swaps from the old finish to the new one.
// Desktop: click + WASD/arrows + mouse. Phone: drag to look, hold the arrows to walk. VR: Enter VR + left stick.
import * as THREE from './three/three.module.min.js';
import { PointerLockControls } from './three/PointerLockControls.js';
import { VRButton } from './three/VRButton.js';
import { GLTFLoader } from './three/GLTFLoader.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const stage = document.getElementById('walk');
const L = 7, W = 4.2, H = 2.6;                       // room size in metres (x = length, z = width)
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(stage.clientWidth, stage.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#dfe8ee');
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .55;

const camera = new THREE.PerspectiveCamera(70, stage.clientWidth / stage.clientHeight, .05, 50);
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
rig.position.set(.6, 0, 2.1); camera.position.y = 1.55; camera.rotation.order = 'YXZ'; camera.rotation.y = -Math.PI / 2;

// ---------- renovation material ----------
const loader = new THREE.TextureLoader();
const tex = n => { const t = loader.load('tex/' + n + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const U = { edge: { value: -1.0 } };               // shared by every material
function reno({ oldTex = null, oldTint = '#ffffff', oldScale = 1, oldRough = .7, newTex = null, newTint = '#ffffff', newScale = 1, newRough = .6 }) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uEdge: U.edge, tOld: { value: oldTex }, tNew: { value: newTex }, hasOld: { value: !!oldTex }, hasNew: { value: !!newTex },
      cOld: { value: new THREE.Color(oldTint) }, cNew: { value: new THREE.Color(newTint) }, sOld: { value: oldScale }, sNew: { value: newScale }, rOld: { value: oldRough }, rNew: { value: newRough } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform float uEdge; uniform sampler2D tOld; uniform sampler2D tNew; uniform bool hasOld; uniform bool hasNew;
      uniform vec3 cOld; uniform vec3 cNew; uniform float sOld; uniform float sNew; uniform float rOld; uniform float rNew;
      vec2 puv(){ vec3 n = abs(vWn); return n.y > .5 ? vWp.xz : (n.x > .5 ? vWp.zy : vWp.xy); }
      float renoF(){ float wob = .22 * sin(vWp.y * 3.1 + vWp.z * 2.3) + .12 * sin(vWp.z * 7.0 + vWp.y * 5.0); return 1.0 - smoothstep(uEdge - .14, uEdge + .14, vWp.x + wob); }`)
      .replace('#include <map_fragment>', `
      vec2 uvw = puv(); float rf = renoF();
      vec3 co = hasOld ? texture2D(tOld, uvw * sOld).rgb * cOld : cOld;
      vec3 cn = hasNew ? texture2D(tNew, uvw * sNew).rgb * cNew : cNew;
      diffuseColor.rgb *= mix(co, cn, rf);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(rOld, rNew, renoF());');
  };
  return m;
}
const T = { tilesOld: tex('floor_tiles_06'), floorNew: tex('laminate_floor_02'), wallOld: tex('beige_wall_002'), marble: tex('marble_01'),
  mosaic: tex('dirty_tiles'), oak: tex('laminate_floor_03'), granite: tex('granite_tile'), rug: tex('curly_teddy_natural') };
const M = {
  floor: reno({ oldTex: T.tilesOld, oldTint: '#efe4cc', oldScale: .9, oldRough: .35, newTex: T.floorNew, newTint: '#fff5e8', newScale: .45, newRough: .55 }),
  wall: reno({ oldTex: T.wallOld, oldTint: '#ead6aa', oldScale: .8, oldRough: .9, newTint: '#f1eee8', newRough: .9 }),
  ceil: reno({ oldTint: '#b9ad97', newTint: '#f4f2ee', oldRough: 1, newRough: 1 }),
  cab: reno({ oldTint: '#6b2a17', oldRough: .35, newTint: '#a8af9c', newRough: .6 }),       // cherry laminate -> sage
  oak: reno({ oldTint: '#8a6a4a', oldRough: .45, newTex: T.oak, newTint: '#ffe9cf', newScale: .9, newRough: .5 }),
  top: reno({ oldTex: T.granite, oldTint: '#b49a8a', oldScale: 1.6, oldRough: .25, newTex: T.marble, newTint: '#ffffff', newScale: .5, newRough: .15 }),
  splash: reno({ oldTex: T.mosaic, oldTint: '#e8e6dc', oldScale: 3, oldRough: .25, newTex: T.marble, newTint: '#ffffff', newScale: .5, newRough: .12 }),
};
const black = new THREE.MeshStandardMaterial({ color: '#141414', roughness: .5 });
const steel = new THREE.MeshStandardMaterial({ color: '#9aa0a6', metalness: 1, roughness: .3 });
const glowMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffd4a0', emissiveIntensity: 0 });

const box = (x, y, z, sx, sy, sz, mat, cast = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
};
// shell (three: y up; z = room width)
box(L / 2, -.05, W / 2, L, .1, W, M.floor, false); box(L / 2, H + .05, W / 2, L, .1, W, M.ceil, false);
box(L / 2, H / 2, -.05, L, H, .1, M.wall, false); box(L / 2, H / 2, W + .05, L, H, .1, M.wall, false); box(-.05, H / 2, W / 2, .1, H, W, M.wall, false);
box(L + .05, H / 2, .3, .1, H, .6, M.wall, false); box(L + .05, H / 2, (3.6 + W) / 2, .1, H, W - 3.6, M.wall, false);
box(L + .05, .375, 2.1, .1, .75, 3, M.wall, false); box(L + .05, (2.3 + H) / 2, 2.1, .1, H - 2.3, 3, M.wall, false);
[.6, 1.6, 2.6, 3.6].forEach(z => box(L + .02, 1.525, z, .06, 1.55, .05, black));
const sky = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshBasicMaterial({ color: '#cfe3f2' })); sky.position.set(L + .6, 1.5, 2.1); sky.rotation.y = -Math.PI / 2; scene.add(sky);
// kitchen (z = 0 wall, x 4.2..6.6)
const k0 = 4.2, k1 = 6.6, kc = (k0 + k1) / 2;
box(kc, .43, .3, k1 - k0, .86, .6, M.cab); box(kc, .88, .31, k1 - k0 + .02, .04, .64, M.top); box(kc, 1.2, .015, k1 - k0, .6, .03, M.splash, false);
box((k0 + k1 - .9) / 2, 1.95, .18, k1 - k0 - .9, .7, .36, M.oak); box(k1 - .45, 1.95, .25, .8, .3, .5, steel); box(5.0, .885, .32, .7, .02, .42, steel);
// living: tv wall + console, rug, art, table
box(2.4, .25, .22, 2.2, .4, .42, M.oak); box(2.4, 1.25, .04, 1.45, .82, .04, black);
const rugM = new THREE.MeshStandardMaterial({ map: T.rug, color: '#f3ece0', roughness: 1 }); T.rug.repeat.set(3, 2);
box(2.4, .006, 2.6, 2.4, .012, 1.7, rugM, false); box(2.4, 1.6, W - .03, 1.14, .74, .03, black, false); box(2.4, 1.6, W - .05, 1.08, .68, .02, new THREE.MeshStandardMaterial({ color: '#d9cbb0', roughness: 1 }), false);
box(5.5, .74, 2.6, 1.6, .04, .9, M.oak); [[-.72, -.37], [-.72, .37], [.72, -.37], [.72, .37]].forEach(([dx, dz]) => box(5.5 + dx, .36, 2.6 + dz, .04, .72, .04, black));
// lights
const cove = box(L / 2, H - .02, W / 2, L - 1, .02, .05, glowMat, false);
[[1.2, 1.2], [1.2, 3], [3.4, 1.2], [3.4, 3], [4.8, .6], [6, .6]].forEach(([x, z]) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .01, 20), glowMat); d.position.set(x, H - .006, z); scene.add(d); });
const sun = new THREE.DirectionalLight('#fff4e2', 3.2); sun.position.set(12, 6, 3.2); sun.target.position.set(3, 0, 2); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight('#eef4ff', '#d8c8b0', .6));
const warm = new THREE.PointLight('#ffcf9a', 0, 9, 1.6); warm.position.set(3.5, 2.3, 2.1); scene.add(warm);
// furniture (Poly Haven CC0), pops in when the edge passes
const props = [];
const gl = new GLTFLoader();
[['mid_century_lounge_chair', 2.9, 3.45, -150, .85], ['modern_coffee_table_01', 2.4, 2.55, 0, .9], ['dining_chair_02', 5.5, 2.0, 0, .5], ['dining_chair_02', 5.5, 3.2, 180, .5],
 ['nettle_plant', 6.55, 3.8, 0, .6], ['modern_ceiling_lamp_01', 5.5, 2.6, 0, .5, H - .02]].forEach(([n, x, z, rot, fit, y = 0]) =>
  gl.load('mod/' + n + '.glb', g => {
    const o = g.scene; const b = new THREE.Box3().setFromObject(o); const sz = b.getSize(new THREE.Vector3());
    const s = fit / Math.max(sz.x, sz.z); o.scale.setScalar(s); o.rotation.y = THREE.MathUtils.degToRad(rot);
    const pivot = new THREE.Group(); pivot.add(o); pivot.position.set(x, y, z);
    if (y > 0) o.position.y = -sz.y * s;   // hang from ceiling
    o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    pivot.userData.x = x; pivot.scale.setScalar(.001); scene.add(pivot); props.push(pivot);
  }));

// ---------- edge control ----------
const slider = document.getElementById('reno');
let target = -1, auto = false;
function setEdge(v) { target = v; }
slider?.addEventListener('input', () => { auto = false; setEdge(-1 + (L + 2) * slider.value / 100); });
document.getElementById('play')?.addEventListener('click', () => { hint && (hint.hidden = true); auto = true; U.edge.value = -1; target = -1; });

// ---------- movement ----------
const keys = {};
addEventListener('keydown', e => keys[e.code] = true); addEventListener('keyup', e => keys[e.code] = false);
const plc = new PointerLockControls(camera, renderer.domElement);
const hint = document.getElementById('hint');
renderer.domElement.addEventListener('click', () => { if (matchMedia('(pointer: fine)').matches && !renderer.xr.isPresenting) plc.lock(); });
plc.addEventListener('lock', () => hint && (hint.hidden = true)); plc.addEventListener('unlock', () => hint && (hint.hidden = false));
// touch look
let tx = null, ty = null;
renderer.domElement.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
renderer.domElement.addEventListener('touchmove', e => {
  const t = e.touches[0]; camera.rotation.y -= (t.clientX - tx) * .005; camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - (t.clientY - ty) * .004, -1.2, 1.2); tx = t.clientX; ty = t.clientY;
}, { passive: true });
const hold = (id, code) => { const b = document.getElementById(id); if (!b) return; const on = e => { e.preventDefault(); keys[code] = true; }, off = () => keys[code] = false;
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); };
hold('fwd', 'KeyW'); hold('back', 'KeyS');

const solid = [[k0 - .05, k1 + .05, 0, .72], [1.2, 3.6, 0, .5], [4.6, 6.4, 2.05, 3.15]];   // kitchen run, tv console, dining table (x0,x1,z0,z1)
function tryMove(dx, dz) {
  const p = rig.position.clone(); p.x += dx; p.z += dz;
  p.x = THREE.MathUtils.clamp(p.x, .3, L - .35); p.z = THREE.MathUtils.clamp(p.z, .3, W - .3);
  if (solid.some(([a, b, c, d]) => p.x > a && p.x < b && p.z > c && p.z < d)) return;
  rig.position.copy(p);
}
const dir = new THREE.Vector3(), side = new THREE.Vector3();
renderer.xr.addEventListener('sessionstart', () => { camera.position.y = 0; rig.position.y = 0; });
renderer.xr.addEventListener('sessionend', () => { camera.position.y = 1.55; });

// hotspots (labels follow 3D points)
const tags = [...document.querySelectorAll('[data-spot]')].map(el => ({ el, p: new THREE.Vector3(...el.dataset.spot.split(',').map(Number)) }));
const v3 = new THREE.Vector3();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05);
  if (auto) { target = Math.min(L + 1, target + dt * 1.6); if (slider) slider.value = (target + 1) / (L + 2) * 100; if (target >= L + 1) auto = false; }
  U.edge.value += (target - U.edge.value) * Math.min(1, dt * 4);
  const k = THREE.MathUtils.clamp((U.edge.value - 3) / 4, 0, 1);
  glowMat.emissiveIntensity = k * 6; warm.intensity = k * 6;
  props.forEach(p => { const s = THREE.MathUtils.clamp((U.edge.value - p.userData.x + .3) / .5, 0, 1); p.scale.setScalar(Math.max(.001, s)); });
  // walk
  const sp = (keys.ShiftLeft ? 2.6 : 1.5) * dt;
  camera.getWorldDirection(dir); dir.y = 0; dir.normalize(); side.crossVectors(dir, new THREE.Vector3(0, 1, 0));
  if (keys.KeyW || keys.ArrowUp) tryMove(dir.x * sp, dir.z * sp);
  if (keys.KeyS || keys.ArrowDown) tryMove(-dir.x * sp, -dir.z * sp);
  if (keys.KeyA || keys.ArrowLeft) tryMove(-side.x * sp, -side.z * sp);
  if (keys.KeyD || keys.ArrowRight) tryMove(side.x * sp, side.z * sp);
  if (renderer.xr.isPresenting) {
    const s = renderer.xr.getSession();
    for (const src of s.inputSources) { const a = src.gamepad?.axes; if (!a || a.length < 4) continue;
      if (src.handedness === 'left') { tryMove((dir.x * -a[3] + side.x * a[2]) * sp, (dir.z * -a[3] + side.z * a[2]) * sp); }
      if (src.handedness === 'right' && Math.abs(a[2]) > .6 && !src._t) { rig.rotation.y -= Math.sign(a[2]) * Math.PI / 6; src._t = true; setTimeout(() => src._t = false, 300); } }
  }
  // tags
  if (!renderer.xr.isPresenting) tags.forEach(t => { v3.copy(t.p).project(camera); const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && U.edge.value > t.p.x;
    t.el.style.opacity = vis ? 1 : 0; t.el.style.transform = `translate(${(v3.x * .5 + .5) * stage.clientWidth}px,${(-v3.y * .5 + .5) * stage.clientHeight}px)`; });
  renderer.render(scene, camera);
});
addEventListener('resize', () => { camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(stage.clientWidth, stage.clientHeight); });
if ('xr' in navigator) navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) document.getElementById('vrslot')?.appendChild(VRButton.createButton(renderer)); }).catch(() => {});
setEdge(-1);
