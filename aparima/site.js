// Big Blue Fiji v3 (concept): boat explorer, trip planner + calendar, 7 din ka forecast,
// "Ask the skipper" chat, packages aur WhatsApp booking.
// Prices aur asli availability Big Blue Fiji khud daalega; demo mein sample data hai.
// 3D map (three.js ~1.3 MB) sirf tab load ho jab planner paas aaye; baaki site turant chale
let mapMod = null, lastRoute = null;
function setRoute(r) { lastRoute = r; if (mapMod) mapMod.setRoute(r); }
const loadMap = () => { if (loadMap.done) return; loadMap.done = true; import("./map.js").then(m => { mapMod = m; if (lastRoute) m.setRoute(lastRoute); }).catch(() => {}); };
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { loadMap(); o.disconnect(); } }, { rootMargin: "900px 0px" }).observe(document.getElementById("route3d"));

const WA = "6797725679";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = t => String(t).replace(/[\u202A-\u202E\u2066-\u2069\u200E\u200F]/g, "");
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

// ================= nav =================
const nav = $("#nav");
const onScroll = () => nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// ================= boat explorer =================
const ZONES = {
  deck: { img: "deck", alt: "A white catamaran at anchor in a turquoise lagoon with its small tender alongside", t: "Deck and flybridge", p: "The covered cockpit is where everyone ends up: a big table, lounge seats, and swim steps at the back for jumping in. Up top, the flybridge has the helm and the best view on board.", f: ["Shade all day", "Swim steps at the stern", "Helm with a view"] },
  saloon: { img: "saloon", alt: "Cushioned lounge seats under a long window looking out to sea", t: "Saloon and galley", p: "Indoor lounge with windows all round. The crew cooks here, so lunch comes straight from the galley to the cockpit table. A cool spot at midday and a dry one if it rains.", f: ["All-round windows", "Galley on the main deck", "Indoor dining"] },
  cabins: { img: "cabin", alt: "A made double bed in a boat cabin with windows looking out at an island", t: "Guest cabins", p: "Cabins sit down in the two hulls, away from the deck noise. Each has a double bed, a hatch for fresh air and its own bathroom. Up to six guests sleep on board.", f: ["Double beds", "Private bathrooms", "Sleeps up to 6"] },
  tramp: { img: "trampoline", alt: "Close-up of the rope netting of a catamaran trampoline", t: "Trampoline", p: "The nets between the two bows. Lie in the sun, watch for dolphins on the way out, and jump straight into the lagoon at anchor.", f: ["Sunbathing", "Dolphin watching", "Jump in at anchor"] }
};
// photos pehle se load kar lo taaki tab badalte hi turant dikhe
addEventListener("load", () => Object.values(ZONES).forEach(z => { const i = new Image(); i.src = `media/${z.img}-${innerWidth < 900 ? 1100 : 1600}.webp`; }), { once: true });
const tourImg = $("#tourImg");
function showZone(k) {
  const z = ZONES[k];
  $$("#zoneTabs button").forEach(b => { const on = b.dataset.z === k; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
  $$("#deckplan .zone").forEach(g => g.classList.toggle("on", g.dataset.z === k));
  $("#zoneT").textContent = z.t; $("#zoneP").textContent = z.p;
  $("#zoneF").innerHTML = z.f.map(x => `<li>${esc(x)}</li>`).join("");
  tourImg.classList.add("swap");
  setTimeout(() => {
    tourImg.srcset = `media/${z.img}-800.webp 800w, media/${z.img}-1100.webp 1100w, media/${z.img}-1600.webp 1600w`;
    tourImg.sizes = "(max-width: 1020px) 90vw, 60vw";
    tourImg.src = `media/${z.img}-1600.webp`; tourImg.alt = z.alt;
    tourImg.classList.remove("swap");
  }, reduceMotion ? 0 : 180);
}
$("#zoneTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showZone(b.dataset.z); });
$$("#deckplan .zone").forEach(g => {
  g.addEventListener("click", () => showZone(g.dataset.z));
  g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showZone(g.dataset.z); } });
});
showZone("deck");

$("#zoneTabs").addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const tabs = $$("#zoneTabs button"), i = tabs.findIndex(b => b.getAttribute("aria-selected") === "true");
  const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; showZone(n.dataset.z); n.focus();
});

// ================= hero video =================
const vid = $("#heroVid"), vbtn = $("#vidBtn");
function setVid(play) { if (play) vid.play().catch(() => {}); else vid.pause(); vbtn.textContent = play ? "Pause video" : "Play video"; vbtn.setAttribute("aria-pressed", String(!play)); }
vbtn.addEventListener("click", () => setVid(vid.paused));
// video page load hone ke BAAD shuru karo, taaki dheeme internet par buttons pehle chalein
const startVideo = () => {
  vid.src = matchMedia("(min-width: 641px)").matches ? (innerWidth >= 1100 ? "media/hero-1080.mp4" : "media/hero-720.mp4") : "media/hero-phone.mp4";
  if (!reduceMotion && vbtn.getAttribute("aria-pressed") !== "true") setVid(true);
};
if (document.readyState === "complete") startVideo(); else addEventListener("load", startVideo, { once: true });
if (reduceMotion) { vbtn.textContent = "Play video"; vbtn.setAttribute("aria-pressed", "true"); }
// screen se bahar ho to video rok do (battery bachao)
new IntersectionObserver(([e]) => { if (vbtn.getAttribute("aria-pressed") === "true") return; e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); }).observe(vid);

// ================= planner =================
const STOPS = {
  denarau: { n: "Denarau Marina", lat: -17.7735, lon: 177.3827, t: [], d: "Board, meet the crew, safety briefing." },
  cloud: { n: "Cloudbreak", lat: -17.865, lon: 177.185, t: ["surf"], d: "World-class left-hander on the outer reef. Surfers paddle out from the boat." },
  malolo: { n: "Malolo reefs", lat: -17.76, lon: 177.15, t: ["snorkel", "dive", "fish"], d: "Shallow coral gardens and reef drop-offs." },
  castaway: { n: "Castaway Island", lat: -17.736, lon: 177.128, t: ["beach", "snorkel"], d: "White-sand beach and an easy house reef." },
  monuriki: { n: "Monuriki", lat: -17.609, lon: 177.034, t: ["beach", "snorkel", "hike"], d: "The island from the film Cast Away. Swim ashore and explore the beach." },
  mana: { n: "Mana Island", lat: -17.67, lon: 177.10, t: ["snorkel", "dive", "village"], d: "Clear water, turtles and a village visit on shore." },
  navadra: { n: "Navadra", lat: -17.46, lon: 177.05, t: ["fish", "spear", "beach"], d: "Remote, uninhabited island with blue-water fishing nearby." },
  waya: { n: "Waya Island", lat: -17.29, lon: 177.12, t: ["hike", "village", "snorkel"], d: "Hike to the ridge for the view, then a sevusevu at the village." },
  kuata: { n: "Kuata", lat: -17.36, lon: 177.15, t: ["dive", "snorkel", "spear"], d: "Reef walls and a good chance of reef sharks." },
  drawaqa: { n: "Drawaqa passage", lat: -17.17, lon: 177.22, t: ["snorkel", "dive"], d: "Manta rays feed in the channel.", manta: true },
  naviti: { n: "Naviti", lat: -17.13, lon: 177.25, t: ["fish", "spear", "beach", "village"], d: "Quiet bays and trolling for dinner between islands." },
  bluelag: { n: "Blue Lagoon", lat: -16.94, lon: 177.37, t: ["beach", "snorkel"], d: "Glassy turquoise lagoon. Sunset and a night at anchor." },
  sawailau: { n: "Sawa-i-Lau caves", lat: -16.86, lon: 177.47, t: ["hike", "snorkel"], d: "Swim through limestone caves lit from above." }
};
const REACH = {
  0: ["cloud", "malolo", "castaway", "mana"],
  3: ["cloud", "malolo", "castaway", "mana", "monuriki", "navadra"],
  5: ["cloud", "malolo", "mana", "monuriki", "navadra", "kuata", "waya", "drawaqa"],
  7: ["cloud", "malolo", "mana", "monuriki", "navadra", "kuata", "waya", "drawaqa", "naviti", "bluelag", "sawailau"]
};
const LIKE_NAME = { surf: "Surf", dive: "Dive", snorkel: "Snorkel", fish: "Fishing", spear: "Spearfishing", beach: "Beaches", hike: "Island hikes", village: "Village visit" };
const st = { len: 3, guests: 2, likes: new Set(["snorkel", "beach", "village"]), month: 0, start: null };

const months = []; { const d = new Date(); d.setDate(1); for (let i = 0; i < 12; i++) { months.push(new Date(d)); d.setMonth(d.getMonth() + 1); } }
const monthName = m => m.toLocaleString("en", { month: "long", year: "numeric" });

function syncControls() {
  $$("#len button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === st.len));
  $$("#likes button").forEach(b => b.setAttribute("aria-pressed", st.likes.has(b.dataset.v)));
  $("#gOut").textContent = st.guests;
}
$("#len").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.len = +b.dataset.v; st.start = null; render(); });
$("#likes").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const v = b.dataset.v; st.likes.has(v) ? st.likes.delete(v) : st.likes.add(v); render(); });
$("#gMinus").addEventListener("click", () => { st.guests = Math.max(1, st.guests - 1); render(); });
$("#gPlus").addEventListener("click", () => { st.guests = Math.min(maxGuests(), st.guests + 1); render(); });
const maxGuests = () => st.len === 0 ? 12 : 6; // overnight mein 6 hi so sakte hain

const hav = (a, b) => { const R = 3440.1, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
function makePlan() {
  const reach = REACH[st.len], likes = st.likes;
  const mantaSeason = [4, 5, 6, 7, 8, 9].includes(months[st.month].getMonth());
  const score = k => STOPS[k].t.filter(t => likes.has(t)).length + (STOPS[k].manta && mantaSeason ? 1.5 : 0) - (STOPS[k].manta && !mantaSeason ? 1 : 0);
  const days = [];
  if (st.len === 0) {
    const pick = reach.slice().sort((a, b) => score(b) - score(a)).slice(0, 2).sort((a, b) => reach.indexOf(a) - reach.indexOf(b));
    days.push({ title: "Day cruise", stops: ["denarau", ...pick, "denarau"] });
  } else {
    const n = st.len, chosen = reach.filter(k => score(k) > 0 || k === reach[reach.length - 1]);
    const pool = chosen.length >= n ? chosen : reach;
    const step = pool.length / n;
    const seq = []; for (let i = 0; i < n; i++) seq.push(pool[Math.min(pool.length - 1, Math.floor(i * step + step / 2))]);
    days.push({ title: "Day 1", stops: ["denarau", seq[0]] });
    for (let i = 1; i < n; i++) days.push({ title: `Day ${i + 1}`, stops: [seq[i - 1], seq[i]] });
    days.push({ title: `Day ${n + 1}`, stops: [seq[n - 1], "denarau"] });
  }
  let nm = 0; const route = [];
  days.forEach(d => d.stops.forEach((k, i) => { if (route[route.length - 1] !== k) route.push(k); if (i) nm += hav(STOPS[d.stops[i - 1]], STOPS[k]) * 1.15; }));
  return { days, nm, route, mantaSeason };
}

// ---------- sample availability (asli calendar baad mein owner ke bookings se judega) ----------
// har mahine 3 booking blocks (2-5 din ke), seeded taaki har baar same dikhe
const bookCache = {};
function booked(y, m, d) {
  const key = y * 12 + m;
  if (!bookCache[key]) {
    let s = key * 9301 + 49297; const rnd = () => (s = (s * 233280 + 49297) % 2147483647) / 2147483647;
    const set = new Set(), days = new Date(y, m + 1, 0).getDate();
    for (let b = 0; b < 3; b++) { const len = 2 + Math.floor(rnd() * 4), start = 1 + Math.floor(rnd() * (days - len)); for (let i = 0; i < len; i++) set.add(start + i); }
    bookCache[key] = set;
  }
  return bookCache[key].has(d);
}
function renderCal() {
  const m = months[st.month], y = m.getFullYear(), mo = m.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const need = st.len === 0 ? 1 : st.len + 1;
  let html = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(d => `<span class="dow">${d}</span>`).join("");
  for (let i = 0; i < first; i++) html += `<span></span>`;
  let nFree = 0;
  for (let d = 1; d <= days; d++) {
    const date = new Date(y, mo, d), past = date < today, isB = booked(y, mo, d);
    let fits = !past && !isB;
    if (fits) for (let k = 1; k < need; k++) { const n = new Date(y, mo, d + k); if (booked(n.getFullYear(), n.getMonth(), n.getDate())) { fits = false; break; } }
    const sel = st.start && st.start.getTime() <= date.getTime() && date.getTime() < st.start.getTime() + need * 864e5;
    if (fits) nFree++;
    const cls = past ? "past" : isB ? "booked" : fits ? "free" : "short";
    const label = `${d} ${m.toLocaleString("en", { month: "long" })}: ${past ? "past" : isB ? "booked" : fits ? "available" : "not enough free days for this trip"}`;
    html += `<button type="button" class="${cls}${sel ? " sel" : ""}" data-d="${d}" ${fits ? "" : "disabled"} aria-label="${label}">${d}</button>`;
  }
  $("#cal").innerHTML = html;
  $("#calMonth").textContent = monthName(m);
  $("#calPrev").disabled = st.month === 0; $("#calNext").disabled = st.month === months.length - 1;
  return nFree;
}
$("#cal").addEventListener("click", e => { const b = e.target.closest("button.free"); if (!b) return; const m = months[st.month]; st.start = new Date(m.getFullYear(), m.getMonth(), +b.dataset.d); render(); });
$("#calPrev").addEventListener("click", () => { st.month = Math.max(0, st.month - 1); render(); });
$("#calNext").addEventListener("click", () => { st.month = Math.min(months.length - 1, st.month + 1); render(); });

const fmtDate = d => d.toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
function datesText() {
  if (!st.start) return "";
  if (st.len === 0) return fmtDate(st.start);
  const end = new Date(st.start); end.setDate(end.getDate() + st.len);
  return `${fmtDate(st.start)} to ${fmtDate(end)}`;
}

let plan;
function render() {
  st.guests = Math.min(st.guests, maxGuests());
  syncControls();
  $("#gPlus").disabled = st.guests >= maxGuests(); $("#gMinus").disabled = st.guests <= 1;
  plan = makePlan();
  const p = plan;
  $("#gNote").textContent = st.len > 0 && st.guests >= 6 ? "Overnight trips sleep up to 6. For a bigger group, pick a day cruise." : st.len === 0 ? "Day cruises can take a bigger group." : "Up to 6 guests sleep on board.";
  $("#iTitle").textContent = st.len === 0 ? "Day cruise" : `${st.len} nights aboard Aparima`;
  $("#iNm").textContent = `${Math.round(p.nm)} nautical miles`;
  if (st.len === 0) {
    const mid = p.days[0].stops.slice(1, -1), when = ["Morning", "Afternoon"];
    $("#iDays").innerHTML = `<li><b>8:30 am, Denarau Marina</b><span>${esc(STOPS.denarau.d)}</span></li>` +
      mid.map((k, i) => `<li><b>${when[i] || "Later"}, ${esc(STOPS[k].n)}</b><span>${esc(STOPS[k].d)}</span></li>`).join("") +
      `<li><b>Sunset, back to Denarau</b><span>Sail home with a drink as the sun goes down.</span></li>`;
  } else $("#iDays").innerHTML = p.days.map(d => {
    const to = d.stops[d.stops.length - 1], s = STOPS[to];
    const desc = to === "denarau" ? "Sail back to Denarau with a last swim on the way." : s.d;
    const manta = s.manta ? (p.mantaSeason ? " It's manta season, so there's a good chance to see them." : " Mantas are mostly seen May to October.") : "";
    return `<li><b>${esc(d.title)}, ${esc(to === "denarau" ? "back to Denarau" : s.n)}</b><span>${esc(desc + manta)}</span></li>`;
  }).join("");
  const nFree = renderCal();
  $("#pickDates").textContent = st.start ? datesText() : nFree ? "Pick a start day on the calendar" : "No free dates left for this trip this month. Try the next month.";
  $("#pickDates").classList.toggle("set", !!st.start);
  setRoute(p.route.map(k => ({ n: STOPS[k].n, lat: STOPS[k].lat, lon: STOPS[k].lon, home: k === "denarau" })));
  updateSummary();
}

// packages planner ko set karte hain
$$("[data-pack]").forEach(b => b.addEventListener("click", () => {
  const [len, likes] = b.dataset.pack.split("|");
  st.len = +len; st.likes = new Set(likes.split(",")); st.start = null;
  if (b.dataset.guests) st.guests = +b.dataset.guests;
  render();
  $("#plan").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}));

// ================= booking summary + WhatsApp =================
function planText(name, extra) {
  const likes = [...st.likes].map(k => LIKE_NAME[k]).join(", ") || "anything";
  const lines = [`Bula! I'm ${name}. I'd like to plan a trip on Aparima.`, "",
    `Trip: ${st.len === 0 ? "Day cruise" : st.len + " nights"}, ${st.guests} guest${st.guests > 1 ? "s" : ""}`,
    `Dates: ${st.start ? datesText() : monthName(months[st.month]) + " (flexible)"}`,
    `Interests: ${likes}`,
    `Draft route: ${plan.route.map(k => STOPS[k].n).join(" > ")} (about ${Math.round(plan.nm)} nm)`];
  if (extra) lines.push("", extra);
  return lines.join("\n");
}
function updateSummary() {
  $("#sumTrip").textContent = `${st.len === 0 ? "Day cruise" : st.len + " nights"}, ${st.guests} guest${st.guests > 1 ? "s" : ""}`;
  $("#sumDates").textContent = st.start ? datesText() : `${monthName(months[st.month])}, dates open`;
  $("#sumLikes").textContent = [...st.likes].map(k => LIKE_NAME[k]).join(", ") || "Anything goes";
}
$("#f").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target), name = clean(f.get("name") || "").trim();
  if (!name) { $("#fErr").textContent = "Add your name so the skipper knows who's asking."; e.target.elements.name.focus(); return; }
  $("#fErr").textContent = "";
  window.open(waLink(planText(name, clean(f.get("msg") || "").trim())), "_blank", "noopener,noreferrer");
});

// ================= weather: aaj + 7 din =================
const W = { now: null, days: [] };
const DAYN = d => new Date(d + "T12:00").toLocaleDateString("en", { weekday: "long" });
const dayLabel = (d, i) => i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYN(d.date);
// har activity ka score (bada = behtar). Asli numbers se, koi nakli "best" nahi.
const SCORE = {
  snorkel: d => -(d.wave * 2 + d.wind / 10 + d.rain / 50),
  surf: d => d.swell,
  sail: d => -Math.abs(d.wind - 15) - d.rain / 40
};
const OK = { snorkel: d => d.wave < 1.6 && d.wind < 16, surf: d => d.swell >= 1, sail: d => d.wind >= 8 && d.wind <= 24 };
function bestFor(key) { let b = null, s = -Infinity; W.days.forEach(d => { const v = SCORE[key](d); if (v > s) { s = v; b = d; } }); return b && OK[key](b) ? b : null; }
(async () => {
  try {
    const [inner, outer, wx] = await Promise.all([
      fetch("https://marine-api.open-meteo.com/v1/marine?latitude=-17.75&longitude=177.20&current=wave_height,sea_surface_temperature&daily=wave_height_max&timezone=Pacific%2FFiji&forecast_days=7").then(r => r.json()),
      fetch("https://marine-api.open-meteo.com/v1/marine?latitude=-17.88&longitude=177.17&daily=swell_wave_height_max,swell_wave_period_max&timezone=Pacific%2FFiji&forecast_days=7").then(r => r.json()),
      fetch("https://api.open-meteo.com/v1/forecast?latitude=-17.77&longitude=177.38&current=temperature_2m,wind_speed_10m&daily=wind_speed_10m_max,precipitation_probability_max,temperature_2m_max&wind_speed_unit=kn&timezone=Pacific%2FFiji&forecast_days=7").then(r => r.json())
    ]);
    const num = v => Number.isFinite(v) ? v : null;
    W.now = { wave: num(inner.current?.wave_height), sst: num(inner.current?.sea_surface_temperature), air: num(wx.current?.temperature_2m), wind: num(wx.current?.wind_speed_10m) };
    W.days = (wx.daily?.time || []).filter(t => /^\d{4}-\d{2}-\d{2}$/.test(t)).map((t, i) => ({
      date: t, wave: num(inner.daily?.wave_height_max?.[i]) ?? 1, swell: num(outer.daily?.swell_wave_height_max?.[i]) ?? 0,
      per: outer.daily?.swell_wave_period_max?.[i] ?? 0, wind: num(wx.daily?.wind_speed_10m_max?.[i]) ?? 10,
      rain: wx.daily.precipitation_probability_max?.[i] ?? 0, temp: wx.daily.temperature_2m_max?.[i]
    }));
    renderWeather();
  } catch {
    $("#live").textContent = "Live sea data unavailable right now";
    $("#week").innerHTML = `<li class="muted">The 7-day sea forecast couldn't load. Try again in a minute.</li>`;
  }
})();
function renderWeather() {
  const n = W.now;
  if (n.sst != null) $("#live").innerHTML = `Right now off Denarau: water <b>${Math.round(n.sst)}°C</b>, waves <b>${n.wave != null ? n.wave.toFixed(1) : "–"} m</b>, wind <b>${n.wind != null ? Math.round(n.wind) : "–"} kn</b>`;
  const bs = bestFor("snorkel"), bf = bestFor("surf"), bw = bestFor("sail");
  // hafte ke "best" din pehle, phir baaki din asli numbers se
  const tag = d => {
    const wins = [d === bs && "snorkel", d === bf && "surf", d === bw && "sail"].filter(Boolean);
    const NAME = { snorkel: "snorkelling", surf: "surf", sail: "sailing" };
    if (wins.length) return [wins[0] + " best", "Best day for " + wins.map(w => NAME[w]).join(" and ")];
    if (d.rain >= 60) return ["rain", "Showers likely, sheltered reefs"];
    if (d.swell >= 1.5) return ["surf", "Good surf"];
    if (d.wind >= 15) return ["sail", "Breezy, fast sailing"];
    if (d.wave < 1 && d.wind < 11) return ["snorkel", "Calm, good snorkelling"];
    return ["easy", "Easy island day"];
  };
  $("#week").innerHTML = W.days.map((d, i) => { const [k, txt] = tag(d); return `<li class="${k}"><b>${i === 0 ? "Today" : DAYN(d.date).slice(0, 3)}</b><span class="tag">${txt}</span><span class="nums"><span>${d.wave.toFixed(1)} m waves</span><span>${d.swell.toFixed(1)} m reef swell</span><span>${Math.round(d.wind)} kn wind</span><span>${Math.round(d.rain)}% rain</span></span></li>`; }).join("");
  const nm = d => dayLabel(d, W.days.indexOf(d));
  $("#bestLine").innerHTML = [
    bs ? `Snorkel and dive: <b>${nm(bs)}</b>` : "",
    bf ? `Surf at Cloudbreak: <b>${nm(bf)}</b>` : "Surf: small all week",
    bw ? `Sailing breeze: <b>${nm(bw)}</b>` : ""
  ].filter(Boolean).map(x => `<span>${x}</span>`).join("");
}

// ================= Ask the skipper (FAQ concierge, demo) =================
const KB = [
  { k: "start leave depart marina where denarau pick airport nadi transfer meet", a: "Every trip starts at Denarau Marina, about 20 minutes from Nadi Airport. The crew can help you arrange a transfer." },
  { k: "how many people guests group size big sleep capacity family friends", a: "Up to six guests sleep on board for overnight trips. Day cruises can take a bigger group. Tell me your group size in the planner and it will check." },
  { k: "sail sailing experience know learn help crew skipper", a: "You don't need to sail. The skipper and crew run the boat. If you'd like to help trim the sails or take the helm, just ask." },
  { k: "kids children family baby safe safety life jacket", a: "Families are very welcome. The catamaran is stable and roomy, life jackets come in kids' sizes, and the crew pick calm anchorages and easy snorkels." },
  { k: "weather rain storm cyclone wind rough seasick cancel", a: "If the weather turns, the skipper moves the route to sheltered islands and reefs. Catamarans are steady, so seasickness is rare. Check the 7-day forecast on this page for this week's conditions." },
  { k: "best time season month when dry wet winter summer", a: "May to October is the dry season with steady trade winds. November to April is warmer and often calmer and glassier. Mantas visit the Drawaqa passage mostly May to October." },
  { k: "food meals eat cook vegetarian vegan diet allergy gluten halal", a: "All meals are cooked on board, often with the day's catch. Tell us about any diet or allergy when you send your plan and the crew will plan around it." },
  { k: "drink alcohol beer wine byo soft coffee", a: "Water, soft drinks, coffee and tea are on board. Ask the skipper about drinks packages or bringing your own." },
  { k: "dive diving scuba certified padi gear tank", a: "Guided dives can be arranged with a dive partner. Snorkel gear is on board for everyone. If you're certified, bring your card." },
  { k: "surf surfing cloudbreak board wave", a: "Cloudbreak is on the outer reef, close to the Mamanucas. Surfers paddle out from the boat. The forecast section shows which day this week has the best swell." },
  { k: "fish fishing spear spearfishing catch troll", a: "Rods and lures are on board, and the crew troll between islands. Spearfishing trips can be planned on reefs where it's allowed." },
  { k: "manta ray mantas whale shark dolphin turtle", a: "Mantas feed in the Drawaqa passage, mostly May to October. Turtles and reef sharks are common on the Mamanuca and Yasawa reefs, and dolphins often ride the bow." },
  { k: "cast away castaway monuriki film movie tom hanks", a: "Yes, we can stop at Monuriki, the island from the film Cast Away. It's on most 3 night and longer routes." },
  { k: "cabin bed bathroom shower toilet sleep room privacy", a: "Guest cabins are in the hulls. Each has a double bed and its own bathroom. Scroll up to the boat plan and tap Cabins to see where they are." },
  { k: "village kava sevusevu culture custom dress", a: "Village visits start with a sevusevu, a small kava ceremony. Bring a sulu or sarong to cover knees and shoulders. The crew will guide you." },
  { k: "price cost how much rate quote deposit pay payment", a: "Prices depend on trip length, group size and season. Send your plan from this page and the skipper replies with an exact quote. A deposit holds your dates." },
  { k: "book booking reserve available availability dates calendar free", a: "Pick your trip in the planner, choose a start day on the calendar, and send it on WhatsApp. The skipper confirms availability and the quote." },
  { k: "bring pack packing luggage bag what need", a: "Pack light: swimwear, a hat, reef-safe sunscreen, a light jacket for evenings and a soft bag. Towels, snorkel gear and bedding are on board." },
  { k: "wifi internet phone signal charge power", a: "There's phone signal near most islands, but it's patchy in the outer Yasawas. You can charge phones on board." },
  { k: "honeymoon couple romantic anniversary proposal private", a: "Couples often book the 5 night trip: quiet anchorages, sunset at the Blue Lagoon, dinner on deck. Tell the skipper what you're celebrating." }
];
const STOP_WORDS = new Set("a an the is are do does can i you we my your to of in on for and or it be will with what how when where there any about at me us board onboard aboard boat have has get".split(" "));
function answer(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(w => w && !STOP_WORDS.has(w));
  if (!words.length) return null;
  if (/(weather|forecast|today|tomorrow|this week|conditions|wave|calm)/i.test(q) && W.days.length && W.now.sst != null && W.now.wind != null && W.now.wave != null) {
    const bs = bestFor("snorkel"), n = W.now;
    return `Right now off Denarau the water is ${Math.round(n.sst)}°C with ${n.wave?.toFixed(1)} m waves and ${Math.round(n.wind)} kn of wind. ${bs ? `The calmest day for snorkelling this week looks like ${W.days.indexOf(bs) < 2 ? dayLabel(bs, W.days.indexOf(bs)).toLowerCase() : DAYN(bs.date)}.` : ""} If it gets rough, the skipper moves to sheltered reefs.`;
  }
  const has = re => re.test(q.toLowerCase());
  if (has(/\b(price|prices|cost|costs|how much|rate|rates|quote|budget|expensive|cheap)\b/)) return KB.find(i => i.k.startsWith("price")).a;
  if (has(/what (should|do|to) (i|we)? ?(bring|pack)|what to (bring|pack)|packing/)) return KB.find(i => i.k.startsWith("bring")).a;
  const WEAK = new Set(["bring", "need", "people", "much", "take", "time", "day", "good", "big", "size"]);
  let best = null, score = 0;
  for (const item of KB) {
    const keys = item.k.split(" ");
    const s = words.reduce((a, w) => a + (keys.some(k => k === w || (w.length > 3 && (k.startsWith(w) || w.startsWith(k)))) ? (WEAK.has(w) ? 0.5 : 1) : 0), 0);
    if (s > score) { score = s; best = item; }
  }
  return score >= 1 ? best.a : null;
}
const log = $("#chatLog");
function say(who, html) {
  const el = document.createElement("div"); el.className = "msg " + who; el.innerHTML = html; log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}
function ask(q) {
  q = clean(q).trim().slice(0, 300); if (!q) return;
  say("you", esc(q));
  const typing = say("bot typing", "<i></i><i></i><i></i>");
  setTimeout(() => {
    typing.remove();
    const a = answer(q);
    if (a) say("bot", esc(a));
    else say("bot", `I don't have that one written down. The skipper can answer it directly. <a class="wa" href="${waLink("Bula! A question about Aparima: " + q)}" target="_blank" rel="noopener noreferrer">Send it on WhatsApp</a>`);
  }, 650);
}
$("#chatForm").addEventListener("submit", e => { e.preventDefault(); const i = $("#chatIn"); ask(i.value); i.value = ""; });
$("#chatSugg").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent); });
say("bot", "Bula! I'm the Aparima concierge. Ask me about the trips, the boat, food, kids, weather or prices. If I don't know, I'll pass your question to the skipper.");

render();
