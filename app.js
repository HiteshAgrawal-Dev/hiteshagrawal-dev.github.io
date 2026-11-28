// Portfolio UI (everything except the 3D canvases)
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const C = window.CONFIG;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => /^https:\/\/[a-z0-9.-]+(\/|$)/i.test(u) ? u : "";
  const ext = 'target="_blank" rel="noopener noreferrer"';

  // ---------- smooth scroll ----------
  gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) { window.lenis = new Lenis({ lerp: 0.09 }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const go = id => window.lenis ? lenis.scrollTo(id, { offset: -10 }) : document.querySelector(id).scrollIntoView();
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; e.preventDefault(); go(id); });
  ScrollTrigger.create({ start: 60, onUpdate: s => $("#nav").classList.toggle("solid", s.scroll() > 60) });

  // ---------- text ----------
  $("#brandName").textContent = C.name;
  $("#avail").textContent = C.availability;
  // split headline into words for the reveal
  const h1 = $("#h1");
  h1.innerHTML = h1.innerHTML.split(/(<i[^>]*>.*?<\/i>|\s+)/).filter(Boolean).map(p => /^\s+$/.test(p) ? " " : `<span class="w"><span>${p}</span></span>`).join("");
  if (!reduce) gsap.to("#h1 .w>span", { y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.2 });
  else $$("#h1 .w>span").forEach(s => s.style.transform = "none");
  if (!reduce) $$(".reveal").forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
  else $$(".reveal").forEach(el => { el.style.opacity = 1; el.style.transform = "none"; });

  const words = ["Websites", "3D & WebGL", "AI assistants", "Online stores", "WhatsApp leads", "Automations", "SEO & AI search", "Care plans"];
  const row = words.map(w => `<span>${w}</span><span>✦</span>`).join(""); $("#mq").innerHTML = row + row;

  // ---------- selected work captions (the 3D laptop follows these) ----------
  document.documentElement.style.setProperty("--steps", C.work.length);
  $("#wkAll").textContent = String(C.work.length).padStart(2, "0");
  $("#wkList").innerHTML = C.work.map((w, i) => {
    const u = safeUrl(w.url);
    return `<article data-i="${i}" style="--acc:${esc(w.accent)}">
      <span class="kind">${esc(w.kind)}</span><h3>${esc(w.name)}</h3><p>${esc(w.line)}</p>
      <div class="tags">${w.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
      ${u ? `<a class="btn btn-line" href="${u}" ${ext}>Open live site <span class="arr">↗</span></a>` : `<a class="btn btn-line" href="#contact">Ask for a preview <span class="arr">↗</span></a>`}
      ${w.note ? `<span class="note">${esc(w.note)}</span>` : ""}</article>`;
  }).join("");
  $("#wkDots").innerHTML = C.work.map(() => "<i><b></b></i>").join("");

  // ---------- need finder ----------
  const NEEDS = [
    { k: "A new website", h: "A website built around one job.", p: "Design, build, CMS, speed and SEO, live in 7–20 days. Every site gets one idea that makes it different from the competition.", see: [["Velvet Crumbs", C.work[0].url], ["Avlune", C.work[2].url]] },
    { k: "3D product view", h: "Let people turn it in their hands.", p: "Real-time 3D in the browser: product viewers, scroll stories that come apart, AR on phones. No app needed.", see: [["Try the 3D lab", "#lab"], ["P-ARCH", C.work[5].url]] },
    { k: "AI assistant", h: "An assistant that answers and sells.", p: "A website or WhatsApp assistant trained on your products and FAQs. It answers at 3am and hands warm leads to you.", see: [["Roamie", C.work[1].url], ["OHFOO chat order", "https://ohfoo-bakery.netlify.app"]] },
    { k: "Online store", h: "A store that feels like a brand.", p: "Shopify or custom checkout, styled product pages, offers and order tracking.", see: [["Avlune", C.work[2].url], ["Zentr", C.work[3].url]] },
    { k: "Leads on WhatsApp", h: "Every enquiry lands on your phone.", p: "Booking, quote and order forms that arrive on WhatsApp with all the details filled in. Plus automatic follow-ups.", see: [["MUN Nail & Beauty", C.demos[0].url], ["C'est la Vie", C.demos[1].url]] },
    { k: "Found on Google & AI", h: "Show up when people search.", p: "Technical SEO, Google Business, schema and content that AI assistants can quote. Measured monthly.", see: [["Talk to me", "#contact"]] }
  ];
  let need = 0;
  function renderNeed() {
    $("#needs").innerHTML = NEEDS.map((n, i) => `<button type="button" aria-pressed="${i === need}">${esc(n.k)}</button>`).join("");
    const n = NEEDS[need];
    $("#answer").innerHTML = `<div><h4>${esc(n.h)}</h4><p>${esc(n.p)}</p></div><div class="see">${n.see.map(([t, u]) => u.startsWith("#") ? `<a class="btn btn-line" href="${u}">${esc(t)} <span class="arr">↗</span></a>` : `<a class="btn btn-line" href="${safeUrl(u)}" ${ext}>${esc(t)} <span class="arr">↗</span></a>`).join("")}<a class="btn btn-lime" href="#contact" data-need="${need}">Ask about this</a></div>`;
  }
  $("#needs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; need = [...$("#needs").children].indexOf(b); renderNeed(); });
  $("#answer").addEventListener("click", e => { const b = e.target.closest("[data-need]"); if (b) $("#needSel").value = NEEDS[+b.dataset.need].k; });
  renderNeed();
  $("#needSel").innerHTML = NEEDS.map(n => `<option>${esc(n.k)}</option>`).join("") + "<option>Something else</option>";

  // ---------- small business demos ----------
  $("#dgrid").innerHTML = C.demos.map(d => `<a class="demo" href="${safeUrl(d.url)}" ${ext}>
      <div class="phone"><div class="scr"><img loading="lazy" src="${esc(d.img)}" alt="${esc(d.name)} website on a phone"></div></div>
      <h4>${esc(d.name)}</h4><span class="pl">${esc(d.place)}</span><br><span class="ft">${esc(d.feature)}</span><p>${esc(d.what)}</p></a>`).join("");

  // ---------- services ----------
  const SV = [
    ["Websites that convert", "Custom design and build, made to turn visitors into enquiries.", ["Design + development", "CMS you can edit", "Speed, SEO, analytics"]],
    ["3D & WebGL", "Products and spaces people can turn, open and explore in the browser.", ["Product viewers & AR", "Scroll-driven 3D stories", "Optimised for phones"]],
    ["AI assistants", "Website and WhatsApp assistants trained on your business.", ["Answers FAQs 24/7", "Captures and qualifies leads", "Hands off to you"]],
    ["Automations", "The boring work, done automatically.", ["Forms to WhatsApp / Sheets / CRM", "Follow-ups and reminders", "Invoices and reports"]],
    ["Search & AI visibility", "Be the answer on Google and in AI assistants.", ["Technical SEO & schema", "Google Business profile", "Monthly reports"]],
    ["Care plans", "Your site stays fast, safe and fresh.", ["Hosting & updates", "Security checks", "Small changes every month"]]
  ];
  $("#sgrid").innerHTML = SV.map(([h, p, l], i) => `<div class="s reveal"><i class="glow"></i><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${h}</h3><p>${p}</p><ul>${l.map(x => `<li>${x}</li>`).join("")}</ul></div>`).join("");
  $$(".s").forEach(s => s.addEventListener("pointermove", e => { const r = s.getBoundingClientRect(), g = s.querySelector(".glow"); g.style.left = (e.clientX - r.left) + "px"; g.style.top = (e.clientY - r.top) + "px"; }));
  if (!reduce) $$(".s.reveal").forEach((el, i) => gsap.to(el, { opacity: 1, y: 0, duration: 1, delay: (i % 3) * 0.08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } }));

  // ---------- faq ----------
  const FAQ = [
    ["How long does a website take?", "Most sites go live in 7 to 20 days. Bigger builds with 3D, stores or AI get a shared timeline before we start."],
    ["Do you work with clients outside India?", "Yes. I have built for businesses in Ireland, Singapore, Hong Kong and Dubai. We talk on WhatsApp, email or a video call, at a time that suits your timezone."],
    ["How much does it cost?", "It depends on what you need. You get a fixed quote within 24 hours of our first chat, so there are no surprises later."],
    ["Can I edit the site myself?", "Yes. You can get a simple CMS for text, photos and products, and a short walkthrough so you are never stuck."],
    ["Is my site safe?", "Sites are built with a strict content security policy, no trackers, safe links and self-hosted code. Care plans include regular checks."],
    ["Do you use AI to build?", "Yes, openly. AI helps me move fast and test more ideas. Every design decision, check and fix is still done by a person: me."]
  ];
  $("#faqList").innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");

  // ---------- contact ----------
  $("#mail").textContent = C.email;
  const wa = (C.whatsapp || "").replace(/\D/g, "");
  if (wa) { $("#waNum").textContent = "+" + wa; $("#waLink").href = "https://wa.me/" + wa; } else { $("#waRow").remove(); $("#sendWa").remove(); }
  $("#copyMail").addEventListener("click", async e => { try { await navigator.clipboard.writeText(C.email); e.target.textContent = "Copied"; e.target.classList.add("ok"); setTimeout(() => { e.target.textContent = "Copy"; e.target.classList.remove("ok"); }, 1800); } catch (x) { location.href = "mailto:" + C.email; } });
  const tick = () => { $("#clock").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: C.timezone, hour: "2-digit", minute: "2-digit" }).format(new Date()); };
  tick(); setInterval(tick, 30000);
  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), via = e.submitter && e.submitter.dataset.via;
    if (!String(f.get("name") || "").trim()) { e.target.name.focus(); return; }
    const body = [`Hi Hitesh, I'm ${f.get("name")}${f.get("biz") ? " from " + f.get("biz") : ""}.`, `I need: ${f.get("need")}`, `Budget: ${f.get("budget")}`, `When: ${f.get("when")}`, f.get("msg") ? `\n${f.get("msg")}` : ""].join("\n");
    if (via === "wa" && wa) window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(body), "_blank", "noopener,noreferrer");
    else location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent("Project enquiry: " + f.get("need")) + "&body=" + encodeURIComponent(body);
  });

  // ---------- cursor + magnetic buttons ----------
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
    const c = $(".cur"), xT = gsap.quickTo(c, "x", { duration: 0.2 }), yT = gsap.quickTo(c, "y", { duration: 0.2 });
    addEventListener("pointermove", e => { c.style.opacity = 1; xT(e.clientX); yT(e.clientY); });
    document.addEventListener("pointerover", e => c.classList.toggle("big", !!e.target.closest("a,button,summary,.demo")));
    $$(".mag").forEach(el => {
      el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.3 }); });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,.4)" }));
    });
  }
})();
