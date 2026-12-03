// 3D Fiji map: asli zameen/samundar ki height (../height.png) + asli satellite photo
// (EOX Sentinel-2 cloudless 2016, CC BY 4.0) upar chadhaya hua.
// Planner ka route isi par banta hai. Canvas screen par dikhe tabhi render hota hai.
import * as THREE from "three";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = innerWidth < 800;
const LO = -2500, HI = 1300;
const LON0 = 1014 / 1024 * 360 - 180, LON1 = 1018 / 1024 * 360 - 180;
const W = 40, D = 60;

const toUV = (lat, lon) => {
  const ty = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 1024;
  return [(lon - LON0) / (LON1 - LON0), (ty - 559) / 6];
};
const toWorld = (lat, lon, y = 0) => { const [u, v] = toUV(lat, lon); return new THREE.Vector3((u - 0.5) * W, y, (v - 0.5) * D); };
const elevY = e => e > 0 ? Math.pow(e, 0.92) * 0.0022 : -Math.min(-e, 60) * 0.0006;

const scene = new THREE.Scene();
const U = { sun: { value: new THREE.Vector3(-0.5, 0.62, 0.45).normalize() }, warm: { value: 0.32 }, fogCol: { value: new THREE.Color(0.72, 0.8, 0.86) }, t: { value: 0 }, fogN: { value: 30 }, fogF: { value: 90 } };


const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: U,
  vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float warm; varying vec3 vP; void main(){ float h=clamp(vP.y,0.,1.);
    vec3 c=mix(vec3(.80,.86,.9),vec3(.35,.55,.78),pow(h,.5)); gl_FragColor=vec4(c,1.); }`
}));
scene.add(sky);

// ---------- renderers ----------
function makeView(id, fov) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.6));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 400);
  const v = { canvas, r, cam, visible: false, w: 0, h: 0, pos: new THREE.Vector3(18, 16, 12), look: new THREE.Vector3(0, 0, -6) };
  new IntersectionObserver(es => es.forEach(e => { v.visible = e.isIntersecting; })).observe(canvas);
  return v;
}
const route = makeView("route3d", small ? 50 : 40);
const views = [route].filter(Boolean);
function sizeViews() {
  views.forEach(v => { const b = v.canvas.getBoundingClientRect(); if (b.width === v.w && b.height === v.h) return; v.w = b.width; v.h = b.height; v.r.setSize(b.width, b.height, false); v.cam.aspect = b.width / Math.max(1, b.height); v.cam.updateProjectionMatrix(); });
}
addEventListener("resize", sizeViews);

// ---------- terrain ----------
let heights, HW, HH, ready = false, satReady = false;
const img = new Image();
img.src = small ? "media/height-sm.webp" : "media/height.webp"; // lossless, png se aadha size
img.onload = () => build(img);

function sampleElev(u, v) {
  const x = Math.min(HW - 1.001, Math.max(0, u * (HW - 1))), y = Math.min(HH - 1.001, Math.max(0, v * (HH - 1)));
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * HW + x0;
  return (heights[i] * (1 - fx) + heights[i + 1] * fx) * (1 - fy) + (heights[i + HW] * (1 - fx) + heights[i + HW + 1] * fx) * fy;
}

function build(im) {
  const c = document.createElement("canvas"); HW = c.width = im.width; HH = c.height = im.height;
  const cx = c.getContext("2d", { willReadFrequently: true }); cx.drawImage(im, 0, 0);
  const px = cx.getImageData(0, 0, HW, HH).data;
  heights = new Float32Array(HW * HH);
  const depthTex = new Uint8Array(HW * HH * 4);
  for (let i = 0; i < HW * HH; i++) {
    const e = LO + ((px[i * 4] << 8) | px[i * 4 + 1]) / 65535 * (HI - LO);
    heights[i] = e;
    depthTex[i * 4] = Math.min(1, Math.max(0, -e / 60)) * 255; depthTex[i * 4 + 1] = e > 0 ? 255 : 0; depthTex[i * 4 + 3] = 255;
  }
  // spikes hatao (data ke noise wale pixel)
  { const s2 = new Float32Array(heights); for (let y = 1; y < HH - 1; y++) for (let x = 1; x < HW - 1; x++) { let a = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) a += heights[(y + j) * HW + x + i]; const m = a / 9, i0 = y * HW + x; s2[i0] = heights[i0] > m + 250 ? m : (heights[i0] * 0.4 + m * 0.6); } heights.set(s2); }

  const sx = small ? 240 : 400, sz = small ? 360 : 600;
  const geo = new THREE.PlaneGeometry(W, D, sx, sz); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv, el = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { const e = sampleElev(uv.getX(i), 1 - uv.getY(i)); el[i] = e; pos.setY(i, elevY(e)); }
  geo.setAttribute("aElev", new THREE.BufferAttribute(el, 1));
  geo.computeVertexNormals();
  const sat = new THREE.TextureLoader().load(small ? "media/sat-2k.jpg" : "media/sat-4k.jpg", () => { satReady = true; });
  sat.colorSpace = THREE.SRGBColorSpace; sat.anisotropy = 8;
  scene.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...U, sat: { value: sat } },
    vertexShader: `attribute float aElev; varying float vE; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      void main(){ vE=aElev; vN=normal; vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D sat; uniform vec3 sun; uniform vec3 fogCol; uniform float fogN; uniform float fogF; varying float vE; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      void main(){ vec3 c=texture2D(sat,vUv).rgb;
        if(vE>0.){ vec3 n=normalize(vN); float lit=clamp(dot(n,sun),0.,1.)*.7+.45; c*=lit*1.08; }
        else { c*=1.12; }
        float fd=smoothstep(fogN,fogF,length(vW-cameraPosition)); c=mix(c,fogCol,fd*.85);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })));

  const dTex = new THREE.DataTexture(depthTex, HW, HH, THREE.RGBAFormat); dTex.flipY = false; dTex.magFilter = dTex.minFilter = THREE.LinearFilter; dTex.needsUpdate = true;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, dTex: { value: dTex } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=vec2(uv.x,1.-uv.y); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D dTex; uniform vec3 sun; uniform float t; uniform vec3 fogCol; uniform float fogN; uniform float fogF; varying vec2 vUv; varying vec3 vW;
      void main(){ vec4 s=texture2D(dTex,vUv); if(s.g>.5) discard; float d=s.r;
        vec2 p=vW.xz*9.; vec3 n=normalize(vec3(sin(p.x*1.3+t*1.2)*.05+sin(p.y*.9-t*.8)*.04+sin((p.x+p.y)*2.3+t*1.9)*.025, 1., cos(p.y*1.1+t*1.1)*.05+cos((p.x-p.y)*1.7-t*1.4)*.03));
        vec3 v=normalize(cameraPosition-vW); float fr=pow(1.-max(dot(v,n),0.),5.);
        vec3 r=reflect(-sun,n); float sp=pow(max(dot(r,v),0.),220.)*1.4;
        vec3 sky=vec3(.78,.86,.92);
        float a=fr*.55+sp+.04*smoothstep(.05,.6,d);
        vec3 col=mix(sky,vec3(1.),sp);
        float fd=smoothstep(fogN,fogF,length(vW-cameraPosition)); col=mix(col,fogCol,fd); a=mix(a,0.,fd*.5);
        gl_FragColor=vec4(col,clamp(a,0.,1.)); }`
  }));
  water.position.y = 0.004; scene.add(water);
  const outer = new THREE.Mesh(new THREE.RingGeometry(0.1, 300, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x071a33 }));
  outer.position.y = -0.6; scene.add(outer);

  ready = true;
  if (pending) setRoute(pending);
  document.documentElement.classList.add("map-ready");
  sizeViews();
  requestAnimationFrame(frame);
}

// ---------- route (planner se) ----------
const routeGroup = new THREE.Group(); scene.add(routeGroup);
let curve = null, routeBox = null, pending = null, labels = [];
const labelHost = document.getElementById("routeLabels");

// boat: chhota sail sprite (paas se nakli 3D boat nahi)
const bc = document.createElement("canvas"); bc.width = bc.height = 128; { const g = bc.getContext("2d");
  const grd = g.createRadialGradient(64, 92, 2, 64, 92, 50); grd.addColorStop(0, "rgba(255,255,255,.6)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128); g.fillStyle = "#fff";
  g.beginPath(); g.moveTo(62, 14); g.lineTo(62, 84); g.lineTo(28, 84); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(66, 22); g.lineTo(66, 84); g.lineTo(96, 84); g.closePath(); g.fill();
  g.fillStyle = "#F1EADF"; g.fillRect(30, 88, 68, 7); g.fillStyle = "#A8452A"; g.fillRect(30, 95, 68, 3); }
const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
const boat = new THREE.Sprite(new THREE.SpriteMaterial({ map: btex, depthTest: false, transparent: true }));
boat.scale.set(0.7, 0.7, 1); boat.center.set(0.5, 0.25); boat.renderOrder = 10; scene.add(boat);

const tubeMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { t: U.t },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float t; varying vec2 vUv; void main(){ float x=vUv.x;
    float dash=smoothstep(.35,.5,fract(x*90.-t*.6))*(1.-smoothstep(.85,1.,fract(x*90.-t*.6)));
    gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.62,.45),dash),.55+.45*dash); }`
});

// stops = [{n, lat, lon, home}] (order mein, Denarau shuru aur end)
export function setRoute(stops) {
  if (!ready) { pending = stops; return; }
  routeGroup.children.forEach(o => o.geometry && o.geometry.dispose());
  routeGroup.clear();
  labels.forEach(l => l.el.remove()); labels = [];
  const pts = stops.map(s => toWorld(s.lat, s.lon, 0.05));
  // ek jaisi jagah dobara aaye to curve tootti hai, isliye halka sa hatao
  for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) < 0.05) pts[i].x += 0.08;
  curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  routeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(60, pts.length * 40), 0.04, 6, false), tubeMat));
  const seen = new Set();
  stops.forEach((s, i) => {
    const key = s.n; if (seen.has(key)) return; seen.add(key);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(s.home ? 0.14 : 0.1, s.home ? 0.14 : 0.1, 0.03, 20), new THREE.MeshBasicMaterial({ color: s.home ? 0xa8452a : 0xffffff, depthTest: false, transparent: true }));
    dot.position.copy(pts[i]).setY(0.07); dot.renderOrder = 9; routeGroup.add(dot);
    if (labelHost) { const el = document.createElement("span"); el.className = "rl" + (s.home ? " home" : ""); el.textContent = s.n; labelHost.appendChild(el); labels.push({ el, v: pts[i].clone().setY(0.3), home: s.home }); }
  });
  labels.sort((a, b) => (b.home ? 1 : 0) - (a.home ? 1 : 0));
  routeBox = new THREE.Box3().setFromPoints(pts);
  boatT = 0;
}

// ---------- frame ----------
const clock = new THREE.Clock();
let boatT = 0, last = 0;
const lerp = (a, b, f) => a + (b - a) * f;
const tmpL = new THREE.Vector3(), tmpP = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame);
  if (!views.some(v => v.visible)) return;
  sizeViews();
  const t = clock.getElapsedTime(), dt = Math.min(0.05, t - last); last = t;
  U.t.value = reduce ? 0 : t;
  if (curve) {
    boatT = (boatT + dt * (reduce ? 0 : 0.035)) % 1;
    boat.position.copy(curve.getPoint(boatT)).setY(0.07);
    boat.visible = true;
  } else boat.visible = false;

  // route view: route ke box ko frame karo
  if (route && route.visible && routeBox) {
    const ctr = routeBox.getCenter(new THREE.Vector3()), size = routeBox.getSize(new THREE.Vector3());
    const span = Math.max(size.x, size.z * 0.9, 3.2);
    const dist = span * (small ? 1.3 : 1.3) + 2.5;
    const a = reduce ? 1.2 : 1.2 + Math.sin(t * 0.08) * 0.2;
    // zyada upar se dekho taaki map ka kinara na dikhe
    tmpP.set(ctr.x + Math.cos(a) * dist * 0.2, dist * 1.1, ctr.z + Math.sin(a) * dist * 0.2 + dist * 0.12);
    U.fogN.value = dist * 2.2; U.fogF.value = dist * 4.5;
    route.pos.lerp(tmpP, reduce ? 1 : 0.05); route.look.lerp(ctr, reduce ? 1 : 0.06);
    route.cam.position.copy(route.pos); route.cam.lookAt(route.look);
    route.r.render(scene, route.cam);
    const w = route.w, h = route.h;
    // labels: screen ke andar rakho, aur ek doosre par chadhe to baad wala chhupao
    const boxes = [];
    labels.forEach(l => {
      const p = l.v.clone().project(route.cam);
      let vis = p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02;
      const lw = l.w || (l.w = l.el.offsetWidth || 90), lh = 18;
      let x = (p.x * .5 + .5) * w + 8, y = (-p.y * .5 + .5) * h - 22;
      if (x + lw > w - 6) x = x - lw - 16; // right kinare par label ko left mein le jao
      x = Math.max(6, x); y = Math.max(4, Math.min(h - lh - 4, y));
      if (vis && boxes.some(b => x < b[0] + b[2] + 4 && x + lw + 4 > b[0] && y < b[1] + lh && y + lh > b[1])) vis = l.home ? vis : false;
      if (vis) boxes.push([x, y, lw]);
      l.el.style.opacity = vis ? 1 : 0;
      if (vis) l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    });
  }
}
