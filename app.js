// Portfolio ka saara behaviour: hero deck, pinned work section, contact form.
// Koi bahar ka server / tracker nahi. Sab kuch config.js se aata hai.
(() => {
  "use strict";
  const C = window.CONFIG;
  if (!C) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const outQuint = t => 1 - Math.pow(1 - t, 5);

  // ---------- safety helpers: text ko HTML banne se rokna, sirf https links ----------
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => { try { const x = new URL(u); return x.protocol === "https:" ? x.href : ""; } catch { return ""; } };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const safeId = s => (/^[a-z0-9-]+$/.test(s) ? s : "");
  const work = (C.work || []).filter(w => safeId(w.id));
  const N = work.length;

  // ---------- contact details ----------
  const wa = String(C.whatsapp || "").replace(/\D/g, "");
  const waText = "Hi Hitesh, I saw your portfolio and would like to talk about a project.";
  const waUrl = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(waText)}` : "";
  const prettyWa = wa.length === 12 && wa.startsWith("91") ? `+91 ${wa.slice(2, 7)} ${wa.slice(7)}` : "+" + wa;
  $$(".wa-link, #waBig").forEach(a => {
    if (!waUrl) { a.remove(); return; }
    a.href = waUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
  });
  if (wa) $("#waNum").textContent = prettyWa;
  const mail = $("#mailLink");
  mail.textContent = C.email; mail.href = "mailto:" + C.email;
  $("#copyMail").addEventListener("click", async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(C.email); b.textContent = "Copied"; }
    catch { location.href = "mailto:" + C.email; return; }
    setTimeout(() => { b.textContent = "Copy email"; }, 1800);
  });
  $("#avail").textContent = C.availability || "";
  const team = $("#teamLink");
  if (C.team && safeUrl(C.team.url)) { team.href = safeUrl(C.team.url); team.textContent = C.team.name; }
  const clock = $("#clock");
  const tick = () => { clock.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: C.timezone || "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()); };
  tick(); setInterval(tick, 30000);

  // form: WhatsApp ya email khulta hai, message pehle se likha hua. Kuch bhi server par nahi jaata.
  const form = $("#form"), err = $("#formErr");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(form), via = e.submitter && e.submitter.dataset.via;
    const name = String(f.get("name") || "").trim();
    if (!name) { err.textContent = "Add your name so I know who is writing."; form.elements.name.focus(); return; }
    err.textContent = "";
    const biz = String(f.get("biz") || "").trim(), msg = String(f.get("msg") || "").trim();
    const body = [`Hi Hitesh, I'm ${name}${biz ? " from " + biz : ""}.`, `I need: ${f.get("need")}`, `Budget: ${f.get("budget")}`, msg ? "\n" + msg : ""].join("\n").trim();
    if (via === "wa" && wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(body)}`, "_blank", "noopener,noreferrer");
    else location.href = `mailto:${C.email}?subject=${encodeURIComponent("Project enquiry: " + f.get("need"))}&body=${encodeURIComponent(body)}`;
  });

  // ---------- hero deck: asli sites ke screenshots, patton ki tarah ----------
  const deck = $("#deck");
  const deckIn = document.createElement("div");
  deckIn.className = "deck-in";
  deck.appendChild(deckIn);
  // beech wale slot sabse upar: Kyte beech mein aata hai
  const deckWork = work.slice(0, 8), DN = deckWork.length;
  const slotOrder = [3, 4, 2, 5, 1, 6, 0, 7].slice(0, DN);
  const cards = deckWork.map((w, i) => {
    const el = document.createElement("figure");
    el.className = "card";
    const img = new Image(720, 450);
    img.src = `img/c-${w.id}.webp`; img.alt = ""; img.decoding = "async";
    el.appendChild(img);
    const slot = slotOrder[i] ?? i;
    const k = slot - (DN - 1) / 2;
    el.style.zIndex = String(20 - Math.round(Math.abs(k) * 2));
    deckIn.appendChild(el);
    return { el, k, delay: i * 85, last: "" };
  });

  // ---------- work section ----------
  const track = $("#track"), list = $("#workList"), screen = $("#screen"), meta = $("#meta"), url = $("#url"), bar = $("#bar"), frame = $("#frame");
  track.style.setProperty("--n", N);
  list.innerHTML = work.map((w, i) => `<li><button type="button" data-i="${i}">${esc(w.name)}</button></li>`).join("") + `<li class="count" aria-hidden="true"></li>`;
  screen.innerHTML = work.map((w, i) => {
    const fr = Math.max(1, +w.frames || 1);
    return `<div class="layer${fr < 2 ? " single" : ""}" data-i="${i}"><img src="img/s-${w.id}.webp" width="960" height="${fr * 600}" alt="Screenshot of the ${esc(w.name)} website" loading="lazy" decoding="async"></div>`;
  }).join("") + `<a class="screen-link" id="screenLink" target="_blank" rel="noopener noreferrer"><span>Open live site</span></a>`;
  const screenLink = $("#screenLink");
  const layers = $$(".layer", screen).map((el, i) => { el.style.zIndex = String(i + 1); return { el, img: el.querySelector("img"), frames: Math.max(1, +work[i].frames || 1), last: "" }; });
  const items = $$("li", list).filter(li => !li.classList.contains("count"));
  const count = $(".count", list);

  const renderMeta = w => {
    const bits = [esc(w.kind)];
    if (w.note) bits.push(esc(w.note));
    const href = safeUrl(w.url);
    meta.innerHTML =
      `<p class="meta-kind">${bits.join(". ")}${w.team ? `. <b>Team project with ${esc(C.team?.name || "my team")}</b>` : ""}</p>` +
      `<p class="meta-line">${esc(w.line)}</p>` +
      `<p class="meta-tags">${(w.tags || []).map(esc).join(", ")}</p>` +
      (href ? `<a class="btn btn-paper meta-open" href="${esc(href)}" target="_blank" rel="noopener noreferrer">Open live site</a>` : "");
  };

  let active = -1;
  const setActive = i => {
    if (i === active) return;
    active = i;
    items.forEach((li, j) => li.classList.toggle("on", j === i));
    layers.forEach((l, j) => l.el.classList.toggle("shown", j <= i));
    url.textContent = host(work[i].url);
    const live = safeUrl(work[i].url);
    if (live) { screenLink.href = live; screenLink.setAttribute("aria-label", `Open the live ${work[i].name} website in a new tab`); }
    count.textContent = `${i + 1} of ${N}`;
    renderMeta(work[i]);
  };
  setActive(0);

  // sizes ek baar naapo, resize par dobara
  let vh = innerHeight, heroH = 1, trackTop = 0, trackTotal = 1, screenW = 1, screenH = 1, deckW = 1, deckH = 1;
  const measure = () => {
    vh = innerHeight;
    heroH = $("#hero").offsetHeight || vh;
    const r = track.getBoundingClientRect();
    trackTop = r.top + scrollY;
    trackTotal = Math.max(1, track.offsetHeight - vh);
    screenW = screen.clientWidth; screenH = screen.clientHeight;
    deckW = deck.clientWidth; deckH = deck.clientHeight;
    layers.forEach(l => (l.last = ""));
    cards.forEach(c => (c.last = ""));
  };
  measure();
  addEventListener("resize", measure);
  addEventListener("load", measure);

  // list par click = us project par scroll
  let lenis = null;
  const goTo = y => (lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }));
  list.addEventListener("click", e => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    const i = +b.dataset.i;
    goTo(trackTop + ((i + 0.12) / N) * trackTotal);
  });

  // smooth scroll (motion kam wale users ke liye band)
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      const el = id === "top" ? null : document.getElementById(id);
      if (id !== "top" && !el) return;
      e.preventDefault();
      lenis.scrollTo(el || 0, { duration: 1.2 });
    });
  }

  // pointer tilt (sirf mouse wale desktop par)
  let mx = 0, my = 0, tx = 0, ty = 0;
  if (fine && !reduce) addEventListener("pointermove", e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  // ---------- hero load moment: naam chauda hota hai + patte bant-te hain ----------
  const hero = $("#hero");
  let dealStart = reduce ? -1e9 : Infinity;
  const begin = () => {
    hero.classList.add("in");
    dealStart = performance.now() + 120;
    setTimeout(() => hero.classList.add("settled"), reduce ? 0 : 1400);
  };
  Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, ...cards.map(c => c.el.firstChild.decode().catch(() => 0))]), new Promise(r => setTimeout(r, 1600))]).then(() => requestAnimationFrame(begin));

  const nav = $("#nav");
  let lastNw = "";

  const frameLoop = now => {
    if (lenis) lenis.raf(now);
    const y = scrollY;
    nav.classList.toggle("solid", y > 40);

    // hero: scroll par deck failta hai, naam patla hota hai
    const hp = reduce ? 0 : clamp(y / heroH, 0, 1);
    if (y < heroH + 50) {
      const spread = 1 + hp * 0.9, up = -hp * deckH * 0.35;
      cards.forEach(c => {
        const d = reduce ? 1 : outQuint(clamp((now - dealStart - c.delay) / 950, 0, 1));
        const x = c.k * deckW * 0.135 * spread * d;
        const yy = c.k * c.k * deckH * 0.018 * spread + (1 - d) * vh * 0.9 + up;
        const rot = c.k * 5.5 * spread * d;
        const t = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) rotateX(${((1 - d) * 35).toFixed(1)}deg)`;
        if (t !== c.last) { c.el.style.transform = t; c.el.style.opacity = d.toFixed(3); c.last = t; }
      });
      if (hero.classList.contains("settled")) {
        const nw = (125 - hp * 40).toFixed(1);
        if (nw !== lastNw) { hero.style.setProperty("--nw", nw); lastNw = nw; }
      }
    }
    tx = lerp(tx, mx, 0.08); ty = lerp(ty, my, 0.08);
    if (fine && !reduce) deckIn.style.transform = `rotateY(${(tx * 10).toFixed(2)}deg) rotateX(${(-ty * 8).toFixed(2)}deg)`;

    // work: kaunsa project, aur uske andar kitna scroll hua
    const p = clamp((y - trackTop) / trackTotal, 0, 1);
    const f = p * N, idx = Math.min(N - 1, Math.floor(f));
    const local = clamp((f - idx - 0.1) / 0.78, 0, 1);
    setActive(idx);
    if (y > trackTop - vh && y < trackTop + trackTotal + vh) {
      layers.forEach((l, j) => {
        const lp = j < idx ? 1 : j > idx ? 0 : local;
        let t;
        if (l.frames > 1) {
          const imgH = screenW * l.frames * 0.625;
          t = `translate3d(0,${(-lp * Math.max(0, imgH - screenH)).toFixed(1)}px,0)`;
        } else t = `scale(${(1 + lp * 0.1).toFixed(4)})`;
        if (t !== l.last) { l.img.style.transform = t; l.last = t; }
      });
      bar.style.transform = `scaleX(${local.toFixed(4)})`;
      if (fine && !reduce && innerWidth > 980) {
        frame.style.setProperty("--ry", (-6 + tx * 6).toFixed(2) + "deg");
        frame.style.setProperty("--rx", (3 - ty * 4).toFixed(2) + "deg");
      }
    }
    requestAnimationFrame(frameLoop);
  };
  requestAnimationFrame(frameLoop);
})();
