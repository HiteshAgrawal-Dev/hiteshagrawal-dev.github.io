// Tangier ka asli 3D naksha: satellite photo + asli oonchai + asli sadken. Home aur planner dono isi se chalte hain.
import * as THREE from './vendor/three.module.min.js';
const G = window.GEO, W = 10, D = 10 * 554 / 512, UP = 2.1 / 10500, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const small = matchMedia('(max-width:760px)').matches || (navigator.deviceMemory || 8) <= 4;
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// din ka samay -> suraj ka rang, disha, aasman
const SKY = [[6, '#f2b28c', '#7f9fb8', '#ffb27a', .75], [8, '#cfe3ea', '#79b4cf', '#ffe2bd', 1], [12, '#d9ebf0', '#5fa9cd', '#fff6e6', 1.12], [16, '#e6e6dc', '#6fabc6', '#ffe9c4', 1.08], [18, '#f6c794', '#7597ab', '#ffc07d', .95], [19.5, '#d98a72', '#3d5870', '#ff9a6b', .62], [21, '#29455c', '#0f2233', '#8fb3d9', .34]];
function sky(h) {
  h = clamp(h, 6, 21); let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++;
  const a = SKY[i], b = SKY[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1), c = k => new THREE.Color(a[k]).lerp(new THREE.Color(b[k]), t);
  const g = (h - 6) / 13.5 * Math.PI, dir = new THREE.Vector3(Math.cos(g) * .95, Math.max(.22, Math.sin(g) * .9), .42).normalize();
  return { low: c(1), high: c(2), sun: c(3), pow: mix(a[4], b[4], t), dir };
}
const VERT = `varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vN=normal;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const FRAG = `precision highp float;uniform sampler2D uT,uH,uA,uB;uniform vec4 uAb,uBb;uniform vec3 uSun,uDir,uLow,uHigh,uCam,uC;uniform float uPow,uTime,uFar;varying vec2 vU;varying vec3 vN,vP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 inset(vec3 c,sampler2D t,vec4 b){vec2 p=(vec2(vU.x,1.-vU.y)-b.xy)/(b.zw-b.xy);vec2 e=smoothstep(vec2(0.),vec2(.06),p)*smoothstep(vec2(0.),vec2(.06),1.-p);return mix(c,texture2D(t,vec2(p.x,1.-p.y)).rgb,e.x*e.y);}
void main(){vec3 c=inset(inset(texture2D(uT,vU).rgb,uA,uAb),uB,uBb);c*=.94+.12*ns(vP.xz*150.);float land=smoothstep(.35,.65,texture2D(uH,vU).b);vec3 n=normalize(vN),v=normalize(uCam-vP);
float cl=smoothstep(.52,.8,ns(vP.xz*.9+uTime*.02)*.65+ns(vP.xz*2.3-uTime*.015)*.35);
vec3 L=c*(uLow*.34+.2+uSun*max(dot(n,uDir),0.)*1.05)*uPow;
vec2 q=vP.xz*64.;float a=ns(q+uTime*.5),b=ns(q*1.9-uTime*.35);vec3 wn=normalize(vec3((a-.5)*.5+(b-.5)*.35,1.,(b-.5)*.5));
float sp=pow(max(dot(reflect(-uDir,wn),v),0.),120.);float fr=pow(1.-max(dot(v,vec3(0,1,0)),0.),3.);
vec3 S=mix(c*(.4+.75*uPow),mix(uHigh,uLow,.35),fr*.5)+uSun*(sp*.07+pow(max(dot(reflect(-uDir,vec3(0,1,0)),v),0.),14.)*.16)*uPow;
vec3 o=mix(S*(1.-cl*.1),L*(1.-cl*.24),land);float d=distance(vP.xz,uC.xz);float f=smoothstep(uFar*.5,uFar,d);
vec2 e=smoothstep(vec2(0.),vec2(.07),vU)*smoothstep(vec2(0.),vec2(.07),1.-vU);o=mix(o,uLow,f*.9);
gl_FragColor=vec4(o,e.x*e.y*(1.-smoothstep(uFar*.82,uFar*1.15,d)));
#include <colorspace_fragment>
}`;

// nakshe ke bahar bhi samundar, taaki kinara kata hua na dikhe
const SEA = `precision highp float;uniform vec3 uLow,uHigh,uCam,uC;uniform float uPow,uFar;varying vec3 vP;void main(){vec3 c=pow(vec3(.0353,.2588,.3843),vec3(2.2)),v=normalize(uCam-vP);float fr=pow(1.-max(v.y,0.),3.);vec3 o=mix(c*(.4+.75*uPow),mix(uHigh,uLow,.35),fr*.5);float d=distance(vP.xz,uC.xz);o=mix(o,uLow,max(smoothstep(uFar*.5,uFar,d)*.9,smoothstep(3.6,5.4,vP.z)));gl_FragColor=vec4(o,1.-smoothstep(uFar*.82,uFar*1.15,d));
#include <colorspace_fragment>
}`;

function van() {
  const g = new THREE.Group(), M = (c, s = 60, o = {}) => new THREE.MeshPhongMaterial({ color: c, shininess: s, specular: 0x99aabb, ...o });
  // side ka naksha (x = lambai, y = oonchai), Vito jaisa: chhoti naak, seedhi chhat
  const body = [[-2.5, .42], [2.42, .42], [2.56, .62], [2.54, 1.02], [2.3, 1.16], [1.62, 1.3], [.98, 1.92], [.7, 1.98], [-2.28, 1.98], [-2.5, 1.8]], shp = p => { const s = new THREE.Shape(); p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; };
  const ex = (p, w, m, b = .07) => { const e = new THREE.ExtrudeGeometry(shp(p), { depth: w, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }); e.translate(0, 0, -w / 2); return new THREE.Mesh(e, m); };
  g.add(ex(body, 1.72, M(0x1b2226, 110)));
  const gl = M(0x49626f, 160, { specular: 0xffffff }); g.add(ex([[-2.3, 1.24], [1.42, 1.24], [.86, 1.82], [-2.3, 1.82]], 1.78, gl, .03));
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.55, .86), gl); ws.position.set(1.36, 1.6, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-.78); ws.position.x += .07; ws.position.y += .05; g.add(ws);
  for (const x of [-1.62, 1.62]) for (const z of [-.86, .86]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .24, 24), M(0x0c0e10, 10)); w.rotation.x = Math.PI / 2; w.position.set(x, .38, z); g.add(w); const r = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .26, 16), M(0xb9c4ca, 120)); r.rotation.x = Math.PI / 2; r.position.copy(w.position); g.add(r); }
  for (const z of [-.68, .68]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .34), new THREE.MeshBasicMaterial({ color: 0xfff4cf })); l.position.set(2.6, .92, z); g.add(l); const t = new THREE.Mesh(new THREE.BoxGeometry(.06, .5, .12), new THREE.MeshBasicMaterial({ color: 0xc4261d })); t.position.set(-2.57, 1.3, z * 1.15); g.add(t); }
  return g;
}

export async function createMap(cv, opt = {}) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const sf = small ? '-s.webp' : '.webp', [hi, gi, ta, tb] = await Promise.all([img('img/height.png'), img('img/m-ground' + sf), img('img/m-tangier' + sf), img('img/m-chef' + sf)]);
  const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 554; const x2 = c2.getContext('2d', { willReadFrequently: true }); x2.drawImage(hi, 0, 0); const px = x2.getImageData(0, 0, 512, 554).data;
  const at = (i, j) => { i = clamp(i, 0, 511); j = clamp(j, 0, 553); const k = (j * 512 + i) * 4; return (px[k] * 256 + px[k + 1]) / 65535 * 2200 * UP; };
  const hgt = (u, v) => { const a = clamp(u, 0, 1) * 511, b = clamp(v, 0, 1) * 553, i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return mix(mix(at(i, j), at(i + 1, j), s), mix(at(i, j + 1), at(i + 1, j + 1), s), t); };
  const pos = (u, v, up = 0) => new THREE.Vector3((u - .5) * W, hgt(u, v) + up, (v - .5) * D);
  const st = small ? 2 : 1, nx = Math.floor(511 / st), ny = Math.floor(553 / st), geo = new THREE.PlaneGeometry(1, 1, nx, ny), P = geo.attributes.position, U = geo.attributes.uv;
  for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const u = i / nx, v = j / ny; P.setXYZ(k, (u - .5) * W, hgt(u, v), (v - .5) * D); U.setXY(k, u, 1 - v); } geo.computeVertexNormals();
  const tex = (i, srgb) => { const t = new THREE.Texture(i); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const un = { uT: { value: tex(gi, 1) }, uH: { value: tex(hi) }, uA: { value: tex(ta, 1) }, uB: { value: tex(tb, 1) }, uAb: { value: new THREE.Vector4(.20259, .2512, .40948, .37404) }, uBb: { value: new THREE.Vector4(.74138, .80492, .94828, .9464) }, uHigh: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3() }, uLow: { value: new THREE.Color() }, uCam: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uPow: { value: 1 }, uTime: { value: 0 }, uFar: { value: 7 } };
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .02, 40); S.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERT, fragmentShader: FRAG, transparent: true })));
  const sg = new THREE.PlaneGeometry(60, 60); sg.rotateX(-Math.PI / 2); sg.translate(0, -.006, 0); const sea = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: un, vertexShader: VERT, fragmentShader: SEA, transparent: true, depthWrite: false })); sea.renderOrder = -1; S.add(sea);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4), hem = new THREE.HemisphereLight(0xdfefff, 0x6b5a44, 1.5); S.add(sun, hem);
  const car = van(); S.add(car); const roads = new THREE.Group(); S.add(roads);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .32, depthWrite: false })); S.add(shadow);

  const leg = (a, b) => { let f = G.R[a + '-' + b], rev = false; if (!f) { f = G.R[b + '-' + a]; rev = true; } if (!f) return [G.P[a], G.P[b]]; const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i] / 1e4, f[i + 1] / 1e4]); return rev ? o.reverse() : o; };
  let path = [], cum = [], marks = [], tube, done, yellow = new THREE.MeshBasicMaterial({ color: 0xffc91f }), pale = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 });
  // sadak ki motai door aur paas ek jaisi dikhe
  [[yellow, .0034], [pale, .0021]].forEach(([m, k]) => m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * (distance(cameraPosition, position) * ${k} - ${(opt.wide || .008).toFixed(4)});`); });
  yellow.customProgramCacheKey = () => 'y'; pale.customProgramCacheKey = () => 'p';
  function route(stops) { // jagahon ki list -> zameen par bichhi sadak
    roads.children.slice().forEach(m => { m.geometry.dispose(); roads.remove(m); }); path = []; marks = [0]; cum = [0]; if (stops.length < 2) { path = [pos(...G.P[stops[0] || 'port'], .02)]; return; }
    const uv = []; stops.slice(1).forEach((b, i) => { const l = leg(stops[i], b); for (let k = uv.length ? 1 : 0; k < l.length; k++) { const p = l[k], q = uv[uv.length - 1]; if (q) { const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / .0022); for (let t = 1; t <= n; t++) uv.push([mix(q[0], p[0], t / n), mix(q[1], p[1], t / n)]); } else uv.push(p); } marks.push(uv.length - 1); });
    path = uv.map(p => pos(p[0], p[1], .016)); for (let k = 0; k < 2; k++) path = path.map((p, i) => i && i < path.length - 1 ? p.clone().multiplyScalar(2).add(path[i - 1]).add(path[i + 1]).multiplyScalar(.25) : p);
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + path[i].distanceTo(path[i - 1])); marks = marks.map(m => cum[m]);
    const cr = new THREE.CatmullRomCurve3(path), seg = Math.min(path.length * 2, small ? 2200 : 4200); cr.arcLengthDivisions = seg;
    tube = new THREE.TubeGeometry(cr, seg, opt.wide || .008, 6); done = tube.clone(); done.userData.seg = seg; const a = new THREE.Mesh(tube, pale), b = new THREE.Mesh(done, yellow); b.scale.setScalar(1); b.position.y = .004; roads.add(a, b);
  }
  const point = s => { s = clamp(s, 0, cum[cum.length - 1]); let a = 0, b = cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= s ? a = m : b = m; } return path[a].clone().lerp(path[b] || path[a], cum[b] > cum[a] ? (s - cum[a]) / (cum[b] - cum[a]) : 0); };
  let dirV = new THREE.Vector3(1, 0, 0), hour = 9, w = 0, h = 0, focus = new THREE.Vector3(), eye = new THREE.Vector3(), first = true;
  const api = {
    THREE, cam, pos, route, get total() { return cum[cum.length - 1] || 0; }, get marks() { return marks; },
    // s = kitni doori chali, v = {d: doori, az: disha, el: oonchai, look: [u,v] ya null}
    draw(s, v, hr, dt = .016) {
      const cw = cv.clientWidth, ch = cv.clientHeight; if (cw !== w || ch !== h) { w = cw; h = ch; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      const p = point(s), q = point(s + .05), b = point(s - .03), dv = q.sub(b); if (dv.lengthSq() > 1e-7) dirV.lerp(dv.normalize(), first ? 1 : .18);
      car.position.copy(p); car.position.y += .006; const sc = clamp(v.d * .0082, .008, .03) * (v.car || 1); car.scale.setScalar(sc); car.lookAt(p.clone().add(new THREE.Vector3(-dirV.z, dirV.y * 0, dirV.x)));
      car.rotation.z += Math.atan2(dirV.y, 1) * .8; shadow.position.copy(p); shadow.position.y += .003; shadow.rotation.set(-Math.PI / 2, 0, -car.rotation.y); shadow.scale.set(sc * 3, sc * 1.4, 1);
      if (done) done.setDrawRange(0, Math.floor(clamp(s / (cum[cum.length - 1] || 1), 0, 1) * done.userData.seg) * 36);
      const f = v.look ? pos(v.look[0], v.look[1]) : p.clone(); if (v.mix != null && v.look) f.lerp(p, v.mix); const k = w / h < .8 ? 1.45 : 1, d = v.d * k; f.y *= .6;
      const e = new THREE.Vector3(Math.sin(v.az) * Math.cos(v.el), Math.sin(v.el), Math.cos(v.az) * Math.cos(v.el)).multiplyScalar(d).add(f); const z = first ? 1 : 1 - Math.exp(-dt * 5); focus.lerp(f, z); eye.lerp(e, z); first = false;
      cam.position.copy(eye); cam.lookAt(focus); cam.setViewOffset(w, h, (v.sx || 0) * w, (v.sy || 0) * h, w, h);
      hour = mix(hour, hr, z); const y = sky(hour); un.uSun.value.copy(y.sun); un.uDir.value.copy(y.dir); un.uLow.value.copy(y.low); un.uHigh.value.copy(y.high); un.uPow.value = y.pow; un.uCam.value.copy(eye); un.uC.value.copy(focus); un.uFar.value = clamp(d * 2.6, 3.2, 14); un.uTime.value = performance.now() / 1000;
      sun.position.copy(y.dir); sun.color.copy(y.sun); sun.intensity = 2.6 * y.pow; hem.intensity = .6 + y.pow; cv.parentElement.style.setProperty('--low', '#' + y.low.getHexString()); cv.parentElement.style.setProperty('--high', '#' + y.high.getHexString()); cv.parentElement.dataset.night = hour > 19.8 ? 1 : 0;
      r.render(S, cam);
    },
    screen(id, up = .03) { const p = pos(...G.P[id], up).project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h, p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1]; },
  };
  return api;
}
