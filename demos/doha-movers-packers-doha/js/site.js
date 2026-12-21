// Doha Movers sample: scroll-scrubbed Blender render, move planner -> WhatsApp + bookings desk.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = m => 'https://wa.me/' + window.WA + '?text=' + encodeURIComponent(m);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const setWa = (a, m) => { if (!a) return; a.href = wa(m); a.target = '_blank'; a.rel = 'noopener'; };
$$('[data-wa]').forEach(a => setWa(a, a.dataset.wa));
$('.burger')?.addEventListener('click', () => { const o = document.documentElement.classList.toggle('nav-open'); $('.burger').setAttribute('aria-expanded', o); });
addEventListener('scroll', () => $('.hdr')?.classList.toggle('up', scrollY > 30), { passive: true });

// ---------- videos play only when on screen ----------
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
$$('video').forEach(v => vio.observe(v));

// ---------- scroll-scrubbed render (96 Blender frames) ----------
const cv = $('#seq'), N = 96, frames = [];
let cur = 1;
const fname = i => `seq/f_${String(i).padStart(4, '0')}.webp`;
function draw(i) {
  if (!cv) return; let k = i; while (k > 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
  const im = frames[k]; if (!im) return; const c = cv.getContext('2d');
  const r = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
  // phones: keep the box stack (left-centre of the render) in view
  const fx = innerWidth < 700 ? .38 : .5;
  c.drawImage(im, (cv.width - w) * fx, (cv.height - h) / 2, w, h);
}
if (cv) {
  const step = matchMedia('(max-width: 700px)').matches ? 2 : 1;
  for (let i = 1; i <= N; i += step) { const im = new Image(); im.decoding = 'async'; im.src = fname(i); frames[i] = im; if (i === 1) im.onload = () => size(); }
  if (step === 2) { const im = new Image(); im.src = fname(N); frames[N] = im; }
  function size() { const d = Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; draw(cur); }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; size(); });
  let shown = 0; window.__seq = p => { cur = Math.max(1, Math.min(N, Math.round(1 + p * (N - 1)))); if (cur !== shown) { shown = cur; draw(cur); } };
}

// ---------- shipping label: counts boxes as they land in the render ----------
let lastBox = -1;
function label(f) {
  const bx = $('#bx'); if (!bx) return;
  const n = f < 24 ? 0 : Math.min(11, Math.floor((f - 24) / 4) + 1);   // box k lands on frame 24 + 4k
  if (n !== lastBox) { bx.textContent = String(n).padStart(2, '0'); const L = $('.label'); L.classList.remove('bump'); void L.offsetWidth; if (n) L.classList.add('bump'); lastBox = n; }
  $('#lst').textContent = f < 20 ? 'Your home, as it is' : f < 66 ? 'Packing, room by room' : f < 88 ? 'Furniture going to the truck' : 'All 11 boxes sealed and ready';
}
// floating WhatsApp appears once the hero is done (home page)
const fab = $('.fab'), reel = $('.reel');
if (fab && reel) addEventListener('scroll', () => fab.classList.toggle('show', scrollY > reel.offsetTop + reel.offsetHeight - innerHeight * 1.2), { passive: true });

// ---------- intro: Blender box opening, once per visit ----------
const intro = $('#intro');
if (intro && !RM && !sessionStorage.getItem('dmIntro')) {
  intro.hidden = false; document.documentElement.classList.add('lock');
  const c = $('canvas', intro), ctx = c.getContext('2d'), NI = 40, ims = [];
  const fit = () => { const d = Math.min(devicePixelRatio, 2); c.width = innerWidth * d; c.height = innerHeight * d; };
  fit();
  const paint = im => { if (!im || !im.naturalWidth) return; const r = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; ctx.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); };
  let loaded = 0, started = false, done = false;
  const finish = () => { if (done) return; done = true; sessionStorage.setItem('dmIntro', '1'); intro.classList.add('out'); document.documentElement.classList.remove('lock'); setTimeout(() => intro.remove(), 700); };
  const play = () => {
    if (started) return; started = true; const t0 = performance.now(), dur = 2300;
    const tick = t => { const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      paint(ims[Math.min(NI - 1, Math.round(e * (NI - 1)))]); if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 150); };
    requestAnimationFrame(tick);
  };
  for (let i = 1; i <= NI; i++) { const im = new Image(); im.src = 'seq/i_' + String(i).padStart(4, '0') + '.webp'; im.onload = im.onerror = () => { if (i === 1) paint(im); if (++loaded === NI) setTimeout(play, 350); }; ims.push(im); }
  setTimeout(() => loaded > 10 ? play() : finish(), 4000);   // slow network: don't hold people back
  $('.skip', intro).addEventListener('click', finish);
} else if (intro) intro.remove();

// ---------- move planner ----------
const pf = $('#pf');
if (pf) {
  const HOMES = { // crew, trucks, boxes, hours, price range QAR (sample, from public Doha guides)
    s: ['Studio / 1 bed', 3, 1, 20, 3, 600, 950], f2: ['2-bed flat', 4, 1, 40, 4, 1000, 1600], f3: ['3-bed flat', 5, 2, 60, 5, 1500, 2300],
    v3: ['3-bed villa', 6, 2, 80, 6, 2500, 3800], v4: ['4-bed villa', 7, 2, 110, 7, 3000, 5000], v5: ['5+ bed villa', 8, 3, 140, 8, 4500, 7000],
    o: ['Office', 6, 2, 90, 6, 2500, 5500]
  };
  const FAR = ['Al Wakrah', 'Al Khor', 'Mesaieed', 'Umm Salal'];
  const EXTRA = { ac: ['AC units off and on', 150, 400], tv: ['TV and curtains fixed', 100, 250], heavy: ['Piano or safe', 300, 600], store: ['Storage', 300, 900], clean: ['Old home cleaned', 250, 600] };
  const iso = d => d.toISOString().slice(0, 10);
  const d0 = new Date(); d0.setDate(d0.getDate() + 10); $('#date').value = iso(d0);
  const fmt = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const qar = n => 'QAR ' + (Math.round(n / 50) * 50).toLocaleString('en-US');
  let last = null;
  function f() {
    const k = $('input[name=home]:checked', pf).value, H = HOMES[k];
    const villa = k[0] === 'v', from = $('#from').value, to = $('#to').value, floor = villa ? 0 : +$('#floor').value || 0, lift = $('input[name=lift]:checked', pf).value === '1';
    const self = $('input[name=pack]:checked', pf).value === 'me', xs = $$('input[name=x]:checked', pf).map(i => i.value);
    const day = new Date(($('#date').value || iso(d0)) + 'T00:00');
    let crew = H[1] + (!lift && floor > 1 ? 1 : 0), hours = H[4] + (FAR.includes(from) || FAR.includes(to) ? 1 : 0) + (!lift && floor > 1 ? 1 : 0) - (self ? 1 : 0);
    let lo = H[5] * (self ? .82 : 1) + (!lift && floor > 1 ? 200 : 0) + (FAR.includes(from) || FAR.includes(to) ? 250 : 0);
    let hi = H[6] * (self ? .82 : 1) + (!lift && floor > 1 ? 400 : 0) + (FAR.includes(from) || FAR.includes(to) ? 450 : 0);
    xs.forEach(x => { lo += EXTRA[x][1]; hi += EXTRA[x][2]; });
    const summer = [5, 6, 7, 8].includes(day.getMonth()), fri = day.getDay() === 5;
    const start = summer ? '7:00 am' : '8:00 am';
    const ref = 'DM-' + String(day.getMonth() + 1).padStart(2, '0') + String(day.getDate()).padStart(2, '0') + '-' + k.toUpperCase();
    $('#ref').textContent = ref;
    $('#o-home').textContent = H[0] + (k !== 'o' && !villa ? `, floor ${floor}${lift ? ', lift' : ', no lift'}` : '');
    $('#o-route').textContent = from === to ? from + ' (same area)' : from + ' to ' + to;
    const LR = window.DMLoad ? DMLoad.peek(k, xs) : null, nT = LR ? LR.best.trucks.length : H[2];
    if (window.DMLoad && !LR) DMLoad.solveAsync(k, xs).then(() => f());
    $('#o-crew').textContent = crew + ' movers'; $('#o-trucks').textContent = LR ? nT + (nT > 1 ? ' trucks' : ' truck') + ' (truck plan below)' : 'working it out…';
    $('#o-boxes').textContent = 'about ' + H[3] + (self ? ', dropped off for you' : ', packed by us');
    $('#o-hours').textContent = hours + '–' + (hours + 2) + ' hours, start ' + start;
    $('#o-price').textContent = qar(lo) + '–' + qar(hi).replace('QAR ', '');
    const PIC = { s: 30, f2: 38, f3: 46, v3: 54, v4: 62, v5: 74, o: 58 }, pic = $('#o-pic'), src = 'seq/f_' + String(PIC[k]).padStart(4, '0') + '.webp';
    if (pic && !pic.src.endsWith(src)) { pic.classList.add('fade'); const n = new Image(); n.onload = () => { pic.src = src; pic.classList.remove('fade'); }; n.src = src; }
    $('#o-cap') && ($('#o-cap').textContent = 'About ' + H[3] + ' boxes for a ' + H[0].toLowerCase());
    const steps = [[-7, 'Survey', 'Short visit or video call, then your written quote on WhatsApp'],
      [-2, self ? 'Boxes arrive' : 'Crew confirmed', self ? `About ${H[3]} boxes, tape and bubble wrap dropped off` : 'Crew lead\'s name and number sent to you'],
      [0, 'Moving day', `Crew of ${crew} arrives ${start}. Pack, wrap, load, move${xs.includes('ac') ? ', AC units off and on' : ''}`],
      [0, 'Set up', 'Beds and wardrobes rebuilt, boxes placed in their rooms'],
      [1, 'Check-in', 'A call to make sure everything is where it should be']];
    $('#o-plan').innerHTML = steps.map(s => `<li><time>${fmt(add(day, s[0]))}</time><span><b>${s[1]}</b><br>${s[2]}</span></li>`).join('');
    $('#o-note').innerHTML = (summer ? '<p class="note">Summer move: we start early to finish before the hottest part of the day.</p>' : '') +
      (fri ? '<p class="note">Friday move: please check your building allows moves on Friday.</p>' : '');
    const name = $('#nm').value.trim(), ph = $('#ph').value.trim();
    const msg = `Hi Doha Movers, here is my move plan (${ref}):\n` +
      `Home: ${$('#o-home').textContent}\nRoute: ${$('#o-route').textContent}\nDay: ${fmt(day)}\n` +
      `Packing: ${self ? 'I pack, you move' : 'you pack everything'}\n` + (xs.length ? `Extras: ${xs.map(x => EXTRA[x][0]).join(', ')}\n` : '') +
      (LR ? `Truck plan: ${nT} truck${nT > 1 ? 's' : ''}\n` : '') + `Planner estimate: ${$('#o-price').textContent}\n` + (name ? `Name: ${name}\n` : '') + 'Could you confirm the price and book a survey?';
    setWa($('#sendwa'), msg);
    last = { ref, name, ph, home: H[0], route: $('#o-route').textContent, day: iso(day), est: $('#o-price').textContent, status: 'New', at: Date.now() };
  }
  const fl = () => { const v = $('input[name=home]:checked', pf).value[0] === 'v'; $('#floor').closest('fieldset').style.display = v ? 'none' : ''; };
  pf.addEventListener('input', () => { fl(); f(); }); pf.addEventListener('change', () => { fl(); f(); }); fl(); f();
  // truck plan under the sheet: re-solve only when the home or the extras change
  const ldEl = $('.load-plan .ld');
  if (ldEl && window.DMLoad) {
    const args = () => ({ home: $('input[name=home]:checked', pf).value, extras: $$('input[name=x]:checked', pf).map(i => i.value) });
    const L = DMLoad.mount(ldEl, args); let sig = '', tmr;
    const go = anim => { const a = args(), g = a.home + a.extras.join(); if (g === sig) return; sig = g; L.run(anim); };
    pf.addEventListener('change', () => { clearTimeout(tmr); tmr = setTimeout(() => go(true), 250); });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); sig = ''; go(true); } }, { threshold: .3 }).observe(ldEl);
    go(false);
  }
  // save to the bookings desk (demo: this device only)
  $('#sendwa').addEventListener('click', () => {
    try { const L = JSON.parse(localStorage.getItem('dm_moves') || '[]'); L.unshift(last); localStorage.setItem('dm_moves', JSON.stringify(L.slice(0, 50))); } catch (e) {}
  });
}

// ---------- home: truck plan demo ----------
const ldHome = $('.load .ld');
if (ldHome && window.DMLoad) {
  const pick = () => ({ home: $('input[name=ldh]:checked', ldHome).value, extras: [] });
  const L = DMLoad.mount(ldHome, pick);
  $$('input[name=ldh]', ldHome).forEach(i => i.addEventListener('change', () => L.run(true)));
  let seen = false; L.run(false);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !seen) { seen = true; o.disconnect(); L.run(true); } }, { threshold: .35 }).observe($('canvas', ldHome));
}

// ---------- moving-day row on phones: arrows, dots, mouse drag ----------
const trk = $('.track'), tnav = $('.trk-nav');
if (trk && tnav) {
  const panels = $$('.panel', trk), dots = $('.dots', tnav);
  dots.innerHTML = panels.map(() => '<i></i>').join('');
  const stepW = () => panels[0].getBoundingClientRect().width + 22;
  const idx = () => Math.round(trk.scrollLeft / stepW());
  const sync = () => { const i = idx(); $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i)); $('.prev', tnav).disabled = i <= 0; $('.next', tnav).disabled = trk.scrollLeft + trk.clientWidth >= trk.scrollWidth - 4; };
  trk.addEventListener('scroll', () => { sync(); tnav.classList.add('used'); }, { passive: true });
  $('.prev', tnav).addEventListener('click', () => trk.scrollBy({ left: -stepW(), behavior: 'smooth' }));
  $('.next', tnav).addEventListener('click', () => trk.scrollBy({ left: stepW(), behavior: 'smooth' }));
  let down = null, moved = false;
  trk.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || innerWidth > 900) return; down = { x: e.clientX, l: trk.scrollLeft }; moved = false; trk.style.scrollSnapType = 'none'; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 5) moved = true; trk.scrollLeft = down.l - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = null; trk.style.scrollSnapType = ''; trk.scrollTo({ left: Math.round(trk.scrollLeft / stepW()) * stepW(), behavior: 'smooth' }); });
  trk.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  sync();
}

// ---------- motion ----------
function split(el) { const w = el.textContent.trim().split(/\s+/); el.innerHTML = w.map(x => `<span style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em"><span class="word" style="display:inline-block">${x}</span></span>`).join(' '); return $$('.word', el); }
if (RM || !window.gsap || !window.ScrollTrigger) {
  document.documentElement.classList.add('no-anim'); window.__seq && window.__seq(1);
  $$('.beat').forEach(b => { b.style.opacity = b.dataset.b === '1' ? 1 : 0; b.classList.toggle('on', b.dataset.b === '1'); });
} else {
  gsap.registerPlugin(ScrollTrigger);
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth <= 900;
  const lenis = window.Lenis && !touch ? new Lenis({ lerp: .09, prevent: n => !!(n.closest && n.closest('.track')) && innerWidth <= 900 }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  if (cv) {
    const beats = $$('.beat'), lis = $$('.reel .steps li');
    beats[0].style.opacity = 1; beats[0].classList.add('on');
    gsap.from('.beat[data-b="1"] h1, .beat[data-b="1"] p, .beat[data-b="1"] .ctas', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .2 });
    ScrollTrigger.create({ trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
      const p = s.progress; window.__seq(p);
      $('.meter i').style.height = p * 100 + '%';
      beats.forEach((b, i) => { const c = [0, .5, .95][i], d = Math.abs(p - c), o = i === 0 ? Math.max(0, 1 - p / .2) : Math.max(0, 1 - d / .17); b.style.opacity = i === 2 && p > .95 ? 1 : o; b.style.transform = (innerWidth < 700 ? '' : 'translateY(-50%) ') + `translateY(${(1 - o) * 30}px)`; b.classList.toggle('on', o > .5); });
      label(cur);
      const st = p < .33 ? 0 : p < .72 ? 1 : 2; lis.forEach((l, i) => l.classList.toggle('on', i === st));
    } });
  }
  // headings rise word by word
  $$('.split').forEach(el => { const w = split(el); gsap.from(w, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 88%' } }); });
  // moving-day track scrolls sideways (desktop)
  const tr = $('.track');
  if (tr && matchMedia('(min-width: 901px)').matches) {
    gsap.to(tr, { x: () => -(tr.scrollWidth - innerWidth + 48), ease: 'none', scrollTrigger: { trigger: '.day', start: 'top top', end: () => '+=' + (tr.scrollWidth - innerWidth + 200), pin: true, scrub: 1, invalidateOnRefresh: true } });
  }
  // worries: each answer slides in, alternate sides
  $$('.worries div').forEach((el, i) => gsap.from(el, { x: i % 2 ? 60 : -60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  // services: image clip reveal
  $$('.svc a, .split-row img, .split-row video').forEach(el => gsap.from(el, { clipPath: 'inset(18% 18% 18% 18% round 14px)', opacity: .3, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  // routes pop in like stops on a line
  gsap.from('.routes span', { y: 20, opacity: 0, stagger: .07, duration: .7, ease: 'back.out(2)', scrollTrigger: { trigger: '.routes', start: 'top 88%' } });
  // counter
  $$('[data-count]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.count, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => el.textContent = Math.round(o.v) }); });
  addEventListener('load', () => ScrollTrigger.refresh());
}
