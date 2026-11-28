// 3D: hero devices (laptop + phone) whose screens show the work as you scroll, and the watch lab
import * as THREE from "three";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { buildWatch } from "./watch.js?v=1";

const C = window.CONFIG;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

// shared studio lighting (dark room + softboxes = crisp reflections on metal)
function studioEnv(renderer) {
  const pm = new THREE.PMREMGenerator(renderer), env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.MeshBasicMaterial({ color: 0x070707, side: THREE.BackSide })));
  const box = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  box(120, 18, 0, 60, 40, 5); box(18, 90, -70, 0, 30, 2.6); box(18, 90, 75, 10, -10, 2); box(80, 10, 0, -55, 50, 1); box(30, 30, 40, 40, 70, 3.5);
  return pm.fromScene(env, 0.02).texture;
}

// screen material: wipes from texture A to B
function screenMat() {
  return new THREE.ShaderMaterial({
    uniforms: { a: { value: null }, b: { value: null }, t: { value: 0 }, glow: { value: 1 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `uniform sampler2D a; uniform sampler2D b; uniform float t; uniform float glow; varying vec2 vUv;
      void main(){ float d = vUv.x * 0.75 + (1.0 - vUv.y) * 0.25; float e = smoothstep(t - 0.06, t + 0.06, d);
        vec4 ca = texture2D(a, vUv), cb = texture2D(b, vUv); vec4 c = mix(cb, ca, e);
        float edge = 1.0 - smoothstep(0.0, 0.05, abs(d - t)); c.rgb += vec3(0.83, 1.0, 0.25) * edge * step(0.001, t) * step(t, 1.05) * 0.6;
        gl_FragColor = vec4(c.rgb * glow, 1.0);
        #include <colorspace_fragment>
      }`,
    toneMapped: false
  });
}

const loader = new THREE.TextureLoader();
const texCache = {};
function tex(url) {
  if (texCache[url]) return texCache[url];
  const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (texCache[url] = t);
}
// phone fallback: a card with the project name
function cardTex(w) {
  const c = document.createElement("canvas"); c.width = 460; c.height = 1000; const g = c.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, "#151518"); gr.addColorStop(1, "#0b0b0d"); g.fillStyle = gr; g.fillRect(0, 0, 460, 1000);
  g.fillStyle = w.accent; g.beginPath(); g.arc(230, 380, 120, 0, Math.PI * 2); g.globalAlpha = 0.18; g.fill(); g.globalAlpha = 1;
  g.fillStyle = "#F2F0EA"; g.font = "800 58px 'Bricolage Grotesque', sans-serif"; g.textAlign = "center"; g.fillText(w.name.split(" ")[0], 230, 400);
  g.font = "500 24px Geist, sans-serif"; g.fillStyle = "#9B988F"; g.fillText(w.kind.slice(0, 30), 230, 450);
  g.fillStyle = w.accent; g.font = "700 22px Geist, sans-serif"; g.fillText(w.url ? "● LIVE" : "● CONCEPT", 230, 560);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// =============== hero + work stage ===============
(function heroStage() {
  const canvas = $("#gl"), stage = $("#stage");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 1000);
  const key = new THREE.DirectionalLight(0xfff3e0, 1.6); key.position.set(-30, 50, 60); scene.add(key);

  const alu = new THREE.MeshPhysicalMaterial({ color: 0xb9bcc3, metalness: 1, roughness: 0.32, clearcoat: 0.3 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x1a1b1f, metalness: 0.6, roughness: 0.45 });
  const ti = new THREE.MeshPhysicalMaterial({ color: 0x2a2b30, metalness: 1, roughness: 0.25, clearcoat: 0.6 });

  // laptop: base + hinged lid with screen
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(32, 1.3, 22, 4, 0.6), alu); laptop.add(base);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(28, 10), dark); deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0.66, -3.5); laptop.add(deck);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.2), new THREE.MeshPhysicalMaterial({ color: 0xa9acb3, metalness: 1, roughness: 0.5 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.66, 6); laptop.add(pad);
  const hinge = new THREE.Group(); hinge.position.set(0, 0.6, -11); laptop.add(hinge);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(32, 21, 0.8, 4, 0.5), alu); lid.position.set(0, 10.5, 0); hinge.add(lid);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(31, 20), new THREE.MeshBasicMaterial({ color: 0x050506 })); bezel.position.set(0, 10.5, 0.41); hinge.add(bezel);
  const lapMat = screenMat();
  const lapScreen = new THREE.Mesh(new THREE.PlaneGeometry(29, 18.1), lapMat); lapScreen.position.set(0, 10.9, 0.42); hinge.add(lapScreen);
  hinge.rotation.x = -0.18;   // opened slightly past upright
  scene.add(laptop);

  // phone
  const phone = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(8.2, 17, 0.9, 6, 1.2), ti); phone.add(body);
  const pBez = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 16.6), new THREE.MeshBasicMaterial({ color: 0x050506 })); pBez.position.z = 0.46; phone.add(pBez);
  const phMat = screenMat();
  const phScreen = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 15.8), phMat); phScreen.position.z = 0.47; phone.add(phScreen);
  const isle = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.7, 0.1, 3, 0.34), new THREE.MeshBasicMaterial({ color: 0x000000 })); isle.position.set(0, 7.2, 0.5); phone.add(isle);
  scene.add(phone);

  // screens
  const work = C.work;
  const lapTex = work.map(w => tex(w.img));
  const phTex = work.map(w => w.phone ? tex(w.phone) : cardTex(w));
  const heroPhone = tex(C.demos[0].img);
  lapMat.uniforms.a.value = lapTex[0]; lapMat.uniforms.b.value = lapTex[0];
  phMat.uniforms.a.value = heroPhone; phMat.uniforms.b.value = heroPhone;

  let mobile = false;
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); mobile = w < 900; }
  addEventListener("resize", resize); resize();

  // scroll
  let P = 0, cur = -1;
  ScrollTrigger.create({ trigger: "#story", start: "top top", end: "bottom bottom", scrub: true, onUpdate: s => { P = s.progress; } });
  const heroEl = $("#hero"), workEl = $("#workLayer"), cue = $("#cue"), halo = $("#halo");
  const arts = [...document.querySelectorAll("#wkList article")], bars = [...document.querySelectorAll("#wkDots b")];
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const wipe = { l: null, p: null };
  function show(i) {
    const w = work[i];
    [["l", lapMat, lapTex[i]], ["p", phMat, phTex[i]]].forEach(([k, m, t]) => {
      if (wipe[k]) wipe[k].progress(1);
      m.uniforms.a.value = m.uniforms.b.value === m.uniforms.a.value ? m.uniforms.a.value : m.uniforms.b.value;
      m.uniforms.b.value = t; m.uniforms.t.value = 0;
      wipe[k] = gsap.to(m.uniforms.t, { value: 1.1, duration: reduce ? 0 : 0.9, ease: "power2.inOut", onComplete() { m.uniforms.a.value = t; m.uniforms.t.value = 0; wipe[k] = null; } });
    });
    arts.forEach((a, j) => a.classList.toggle("on", j === i));
    $("#wkNow").textContent = String(i + 1).padStart(2, "0");
    halo.style.setProperty("--acc", w.accent);
    document.querySelector("#stage").style.setProperty("--acc", w.accent);
  }

  const mouse = { x: 0, y: 0 }, mo = { x: 0, y: 0 };
  addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
  let visible = true; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);

  const N = work.length;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    mo.x += (mouse.x - mo.x) * 0.05; mo.y += (mouse.y - mo.y) * 0.05;
    const heroShare = 1 / (N + 1.2);                       // first part of the scroll = hero
    const into = sm(heroShare * 0.35, heroShare, P);       // 0 hero -> 1 work mode
    const wp = Math.max(0, (P - heroShare) / (1 - heroShare));
    const idx = P < heroShare * 0.9 ? -1 : Math.min(N - 1, Math.floor(wp * N));
    if (idx !== cur) { cur = idx; if (idx >= 0) show(idx); else { arts.forEach(a => a.classList.remove("on")); } }
    bars.forEach((b, i) => b.style.height = Math.min(1, Math.max(0, wp * N - i)) * 100 + "%");

    // layout: hero devices right; work mode devices move right and turn a little per project
    const t = now / 1000, step = cur < 0 ? 0 : cur;
    const sideX = mobile ? 0 : 17, sideY = mobile ? (cur < 0 ? 26 : 22) : -1;
    laptop.position.set(sideX + (mobile ? 0 : 2) , sideY - 4 + Math.sin(t * 0.8) * 0.4, 0);
    laptop.rotation.set(0.32 + mo.y * 0.12, -0.55 + mo.x * 0.3 + into * (step % 2 ? -0.12 : 0.1), 0);
    phone.position.set(sideX + (mobile ? 13 : 15), sideY - 5 + Math.sin(t * 1.1 + 1) * 0.6, 12);
    phone.rotation.set(0.05 + mo.y * 0.1, -0.35 + mo.x * 0.3, 0.05);
    if (mobile) { laptop.scale.setScalar(0.62); phone.scale.setScalar(0.62); phone.position.set(9, sideY + 1, 8); }
    hinge.rotation.x = -0.18 - (1 - sm(0, heroShare * 0.4, P + 0.05)) * 0;   // lid stays open
    camera.position.set(0, mobile ? 4 : 2, mobile ? 135 : 104); camera.lookAt(0, mobile ? 6 : 0, 0);
    renderer.render(scene, camera);

    heroEl.style.opacity = 1 - sm(heroShare * 0.25, heroShare * 0.7, P);
    heroEl.style.pointerEvents = P > heroShare * 0.5 ? "none" : "";
    workEl.style.opacity = sm(heroShare * 0.6, heroShare, P) * (1 - sm(0.985, 1, P));
    cue.style.opacity = 1 - sm(0.005, 0.03, P);
  }
  requestAnimationFrame(frame);
})();

// =============== watch lab ===============
(function lab() {
  const canvas = $("#lab3d"), host = $("#labStage");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.environment = studioEnv(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
  const key = new THREE.SpotLight(0xfff1dc, 9000, 0, 0.5, 0.6, 1.2); key.position.set(-40, 60, 80); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 2); rim.position.set(50, -20, -40); scene.add(rim);
  const W = buildWatch(); scene.add(W.group);
  const lumeMats = [W.lume]; W.group.traverse(o => { if (o.isMesh && o.material === W.lume) lumeMats.push(o.material); });
  function resize() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let ex = 0, exT = 0, rotY = -0.5, rotX = 0.35, vy = 0, drag = null, spin = true, lume = 0, lumeT = 0;
  $("#ex").addEventListener("input", e => exT = +e.target.value);
  $("#spin").addEventListener("click", e => { spin = !spin; e.target.setAttribute("aria-pressed", spin); });
  $("#lume").addEventListener("click", e => { lumeT = lumeT ? 0 : 1; e.target.setAttribute("aria-pressed", !!lumeT); });
  host.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; host.setPointerCapture(e.pointerId); });
  host.addEventListener("pointermove", e => { if (!drag) return; vy = (e.clientX - drag.x) * 0.008; rotY += vy; rotX = Math.max(-0.6, Math.min(1.1, rotX + (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY }; });
  host.addEventListener("pointerup", () => { drag = null; });
  // first time it scrolls into view, take it apart once to show what it does
  ScrollTrigger.create({ trigger: host, start: "top 70%", once: true, onEnter: () => { if (reduce) return; gsap.to({ v: 0 }, { v: 1, duration: 2.4, ease: "power2.inOut", yoyo: true, repeat: 1, onUpdate() { exT = this.targets()[0].v; $("#ex").value = exT; } }); } });

  let visible = false; new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(host);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    ex += (exT - ex) * Math.min(1, dt * 6);
    lume += (lumeT - lume) * Math.min(1, dt * 3);
    if (!drag) { vy *= 0.94; rotY += vy + (spin && !reduce ? dt * 0.25 : 0); }
    W.setExplode(ex);
    W.group.rotation.set(rotX * (0.4 + ex * 0.6), rotY - ex * 0.5, 0);
    lumeMats.forEach(m => { m.emissiveIntensity = lume * 1.4; m.color.setRGB(1 - lume * 0.75, 1 - lume * 0.55, 1 - lume * 0.7); });
    scene.environmentIntensity = 1 - lume * 0.93; key.intensity = 9000 * (1 - lume * 0.95); rim.intensity = 2 * (1 - lume * 0.8);
    host.style.background = lume > 0.05 ? "#030304" : "";
    W.setTime(new Date()); W.tick(now / 1000, dt);
    camera.position.set(0, 0, 150 + ex * 70); camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
})();
