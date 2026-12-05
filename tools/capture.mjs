// Har website ka lamba screenshot (scroll karke frames jodta hai) — Edge ko DevTools protocol se chalata hai.
// Chalana: node tools/capture.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const sharp = createRequire("C:/Users/1agra/Agency/business_1/tools/")("sharp");

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const OUT = path.resolve("raw"); fs.mkdirSync(OUT, { recursive: true });
const SITES = {
  kyte: "https://kytepayments.com",
  lex: "https://lex-website-tawny.vercel.app",
  adeel: "https://adeel-property-preview.vercel.app",
  porsche: "https://everymatrix-porchelab.netlify.app",
  velvet: "https://timely-elf-a1ca9e.netlify.app",
  roamie: "https://roamie-three.vercel.app",
  avlune: "https://avlune-fashion-store.netlify.app",
  parch: "https://p-arch-sigma.vercel.app",
  aparima: "https://hiteshagrawal-dev.github.io/aparima/",
  zan: "https://zanlearningstudio.netlify.app",
  brainz: "https://brainzatwork-sg.netlify.app",
  mun: "https://mun-nails-limerick.netlify.app"
};
const only = process.argv.slice(2);
const W = 1440, H = 900, FRAMES = 6;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const prof = path.join(process.env.TEMP, "edge-cdp");
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });
let ver; for (let i = 0; i < 40; i++) { try { ver = await (await fetch("http://127.0.0.1:9333/json/version")).json(); break; } catch { await sleep(250); } }
const tabs = await (await fetch("http://127.0.0.1:9333/json/list")).json();
const ws = new WebSocket(tabs.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const pend = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async expr => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
for (const [name, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  await send("Page.navigate", { url });
  await sleep(process.env.WAIT ? +process.env.WAIT : 9000);                                     // let loaders and intro animations finish
  await evalJs(`(document.getAnimations?.()||[]).forEach(a=>{try{a.finish()}catch(e){}}); window.gsap&&gsap.globalTimeline.progress(1); true`);
  await sleep(800);
  const total = await evalJs(`Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)`);
  const step = Math.max(H, Math.min(H * 1.4, (total - H) / (FRAMES - 1)));
  const files = [];
  for (let f = 0; f < FRAMES; f++) {
    const y = Math.round(f * step);
    if (f && y > total - H / 2) break;
    await evalJs(`(window.lenis&&lenis.scrollTo?lenis.scrollTo(${y},{immediate:true}):window.scrollTo(0,${y})), true`);
    await sleep(1600);
    await evalJs(`(document.getAnimations?.()||[]).forEach(a=>{try{a.finish()}catch(e){}}); true`);
    await sleep(300);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 88 });
    const p = path.join(OUT, `${name}-${f}.jpg`); fs.writeFileSync(p, Buffer.from(shot.result.data, "base64")); files.push(p);
  }
  // stitch frames into one tall image
  const parts = files.map((p, i) => ({ input: p, top: i * H, left: 0 }));
  await sharp({ create: { width: W, height: H * files.length, channels: 3, background: "#000" } }).composite(parts).jpeg({ quality: 86 }).toFile(path.join(OUT, `${name}-tall.jpg`));
  console.log(name, "frames", files.length, "page", total);
}
ws.close(); edge.kill();
