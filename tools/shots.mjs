// Test screenshots: page ko alag scroll jagah par kheenchta hai (desktop ya phone size).
// Chalana: node tools/shots.mjs <url> <out-prefix> <width> <height> <mobile 0|1> <y1,y2,...>
// y values: number = pixels, "#id" = us section tak, "w0.5" = work section ka 50%.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [url, prefix, W = "1440", H = "900", mobile = "0", ys = "0"] = process.argv.slice(2);
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const prof = path.join(process.env.TEMP, "edge-shots");
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9334", `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });
for (let i = 0; i < 40; i++) { try { await (await fetch("http://127.0.0.1:9334/json/version")).json(); break; } catch { await sleep(250); } }
const tabs = await (await fetch("http://127.0.0.1:9334/json/list")).json();
const ws = new WebSocket(tabs.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const pend = new Map(); const logs = [];
ws.addEventListener("message", e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") logs.push("EXCEPTION " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) logs.push(m.params.type + " " + m.params.args.map(a => a.value ?? a.description).join(" "));
  if (m.method === "Log.entryAdded" && m.params.entry.level !== "verbose") logs.push("log " + m.params.entry.level + " " + m.params.entry.text + " " + (m.params.entry.url || ""));
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async expr => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +W, height: +H, deviceScaleFactor: 1, mobile: mobile === "1" });
if (mobile === "1") await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await send("Page.navigate", { url });
await sleep(3500);
for (const y of ys.split(",")) {
  const expr = y.startsWith("#") ? `document.querySelector('${y}').getBoundingClientRect().top+scrollY`
    : y.startsWith("w") ? `(()=>{const t=document.querySelector('#track');return t.getBoundingClientRect().top+scrollY+(t.offsetHeight-innerHeight)*${y.slice(1)}})()` : y;
  await evalJs(`window.scrollTo(0, ${expr}); true`);
  await sleep(1800);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
  fs.writeFileSync(`${prefix}-${y.replace(/[^a-z0-9.]/gi, "")}.jpg`, Buffer.from(shot.result.data, "base64"));
}
console.log(logs.length ? logs.join("\n") : "no console errors");
ws.close(); edge.kill();
