// Bold sample site: scroll-scrubbed renovation render, sketch-to-render morph, before/after, cost calculator, HDB planner.
const WA = '6588984255';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = m => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const setWa = (a, m) => { if (!a) return; a.href = wa(m); a.target = '_blank'; a.rel = 'noopener'; };
$$('[data-wa]').forEach(a => setWa(a, a.dataset.wa));
$$('form').forEach(f => f.addEventListener('submit', e => e.preventDefault()));
$('.burger')?.addEventListener('click', () => { const o = document.documentElement.classList.toggle('nav-open'); $('.burger').setAttribute('aria-expanded', o); });
addEventListener('scroll', () => $('.hdr')?.classList.toggle('up', scrollY > 30), { passive: true });

// ---------- middleman calculator ----------
function calc(root) {
  const bud = $('#bud', root); if (!bud) return;
  const f = () => {
    const B = +bud.value, m = +$('#mk', root).value / 100, s = +$('#sb', root).value / 100, pm = .06;   // pm share is an example
    const work = B / (1 + m + s), direct = work * (1 + pm), diff = B - direct;
    $('#budo', root).textContent = money(B); $('#mko', root).textContent = Math.round(m * 100) + '%'; $('#sbo', root).textContent = Math.round(s * 100) + '%';
    $('#idt', root).textContent = money(B); $('#dt', root).textContent = money(direct);
    const g = (id, v) => { const e = $(id, root); e.style.flexGrow = v; e.textContent = v / B > .09 ? e.dataset.l || e.textContent : ''; };
    ['#b1w', '#b1s', '#b1m', '#b2w', '#b2p'].forEach(id => { const e = $(id, root); e.dataset.l = e.dataset.l || e.textContent; });
    g('#b1w', work); g('#b1s', work * s); g('#b1m', work * m); g('#b2w', work); g('#b2p', work * pm);
    $('#b2w', root).parentElement.style.width = (direct / B * 100) + '%';
    $('#sv', root).textContent = money(diff); $('#svp', root).textContent = Math.round(diff / B * 100) + '% of your budget, with the assumptions above';
    setWa($('#calcwa', root), `Hi Bold, my renovation budget is about ${money(B)}. Could you give me an itemised quote so I can compare?`);
  };
  $$('input', root).forEach(i => i.addEventListener('input', f)); f();
}
$$('.calc').forEach(calc);

// ---------- HDB planner ----------
const hp = $('#hp');
if (hp) {
  const PH = ['12-25', '01-01'];
  const iso = d => d.toISOString().slice(0, 10);
  const d0 = new Date(); d0.setDate(d0.getDate() + 14); $('#kd').value = iso(d0);
  const fmt = d => d.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  function f() {
    const start = new Date(($('#kd').value || iso(new Date())) + 'T00:00'), type = $('#ft').value;
    const want = $$('#hp input:checked').map(i => i.value);
    $('#days').innerHTML = Array.from({ length: 14 }, (_, i) => {
      const d = add(start, i), md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const wk = d.getDay() === 0 || d.getDay() === 6, ph = PH.includes(md);
      const cls = ph ? 'no' : wk ? 'quiet' : 'ok';
      return `<div class="${cls}">${d.toLocaleDateString('en-SG', { weekday: 'short' })}<b>${d.getDate()}</b></div>`;
    }).join('');
    const weeks = (want.includes('hack') ? 1 : 0) + (want.includes('carp') ? 3 : 1) + (want.includes('elec') ? 1 : 0) + (want.includes('paint') ? 1 : 0);
    const steps = [[0, 'Stage 1, before', 'Set your budget, design consultation and 3D renderings'],
      [7, 'Stage 2, prep', 'Final measurements, pick tiles and fittings, secure HDB permits if needed'],
      [21, 'Stage 3, build', (want.includes('hack') ? 'Hacking and wet works on weekdays 9am–5pm, ' : '') + 'carpentry made off-site in our workshop' + (want.includes('paint') ? ', then painting' : '')],
      [21 + weeks * 7, 'Stage 4, handover', 'Defect inspection, deep cleaning, keys back to you']];
    $('#tl').innerHTML = steps.map(s => `<li><time>${fmt(add(start, s[0]))}</time><span><b>${s[1]}</b><br>${s[2]}</span></li>`).join('') +
      (type === 'new' ? `<li><time>${fmt(add(start, 90))}</time><span><b>3-month mark</b><br>New flats: renovation should be done within 3 months of HDB approval</span></li>` : '');
    setWa($('#planwa'), `Hi Bold, I'm planning a renovation for my ${type === 'new' ? 'new BTO' : 'resale'} flat starting ${fmt(start)}. Works: ${want.join(', ') || 'not sure yet'}. Could we talk?`);
  }
  hp.addEventListener('input', f); hp.addEventListener('change', f); f();
}

// ---------- before / after ----------
const ba = $('#ba');
if (ba) {
  const set = x => { const r = ba.getBoundingClientRect(), p = Math.max(0, Math.min(1, (x - r.left) / r.width)); $('.after', ba).style.clipPath = `inset(0 0 0 ${p * 100}%)`; $('.knob', ba).style.left = p * 100 + '%'; };
  let on = false;
  ba.addEventListener('pointerdown', e => { on = true; ba.setPointerCapture(e.pointerId); set(e.clientX); });
  ba.addEventListener('pointermove', e => on && set(e.clientX));
  ba.addEventListener('pointerup', () => on = false);
}

// ---------- sketch to keys tabs ----------
const phone = $('#phone');
const KT = { k1: ['k1-sketch', 'k1-elev', 'k1-internal', 'k1-material', 'k1-render'], k2: ['k2-sketch', 'k2-sketch', 'k2-material', 'k2-material', 'k2-render'], k3: ['k3-sketch', 'k3-sketch', 'k3-material', 'k3-material', 'k3-render'] };
let step = 0;
const showStep = i => { step = i; $$('img', phone).forEach((im, k) => im.classList.toggle('on', k === i)); $$('#steps2 li').forEach((li, k) => li.classList.toggle('on', k <= i)); };
$$('.ktabs button').forEach(b => b.addEventListener('click', () => {
  $$('.ktabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('picture', phone).forEach((p, k) => { const n = KT[b.dataset.k][k]; p.querySelector('source').srcset = 'img/' + n + '.webp'; p.querySelector('img').src = 'img/' + n + '.jpg'; });
  showStep(step);
}));

// ---------- videos play only when visible ----------
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { threshold: .4 });
$$('.vids video:not([controls])').forEach(v => vio.observe(v));

// ---------- scroll-scrubbed render ----------
const cv = $('#seq');
const N = 96, frames = [];
function loadFrames(step) {
  for (let i = 1; i <= N; i += step) { const im = new Image(); im.decoding = 'async'; im.src = `seq/r${String(i).padStart(4, '0')}.webp`; frames[i] = im; }
}
function draw(i) {
  if (!cv) return; let k = i; while (k > 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
  const im = frames[k]; if (!im) return; const c = cv.getContext('2d');
  const r = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
  c.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
}
if (cv) {
  const size = () => { const d = Math.min(devicePixelRatio, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; draw(cur); };
  let cur = 1; loadFrames(matchMedia('(max-width: 700px)').matches ? 2 : 1);
  frames[1].onload = () => { size(); };
  addEventListener('resize', size);
  window.__seq = p => { cur = Math.max(1, Math.min(N, Math.round(1 + p * (N - 1)))); draw(cur); };
}

// ---------- motion ----------
function split(el) { const w = el.textContent.trim().split(/\s+/); el.innerHTML = w.map(x => `<span style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em"><span class="word" style="display:inline-block">${x}</span></span>`).join(' '); return $$('.word', el); }
if (RM || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add('no-anim'); window.__seq && window.__seq(1); $$('.beat').forEach(b => b.style.opacity = b.dataset.b === '2' ? 1 : 0); }
else {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = window.Lenis ? new Lenis({ lerp: .09 }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  // hero: frames + beats
  if (cv) {
    const beats = $$('.beat');
    ScrollTrigger.create({ trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
      const p = s.progress; window.__seq(p);
      $('.meter i').style.height = p * 100 + '%'; $('#pct').textContent = Math.round(Math.min(1, Math.max(0, (p - .08) / .78)) * 100) + '%';
      beats.forEach((b, i) => { const c = [.1, .5, .9][i], d = Math.abs(p - c); const o = Math.max(0, 1 - d / .16); b.style.opacity = i === 2 && p > .9 ? 1 : o; b.style.transform = `translateY(${(1 - o) * 30}px)`; });
    } });
    beats[0].style.opacity = 1;
  }
  // headings
  $$('.split').forEach(el => { const w = split(el); gsap.from(w, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 86%' } }); });
  // sketch to keys pinned on desktop
  if (phone && matchMedia('(min-width: 1001px)').matches) {
    ScrollTrigger.create({ trigger: '.s2k', start: 'top top', end: '+=220%', pin: true, scrub: true, onUpdate: s => { const i = Math.min(4, Math.floor(s.progress * 5)); if (i !== step) showStep(i); } });
  } else if (phone) { let i = 0; setInterval(() => { i = (i + 1) % 5; showStep(i); }, 1800); }
  // rise
  $$('.trust div, .vids figure, .guides a, .contact div, .card, .bar').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  // before/after auto-hint
  if (ba) ScrollTrigger.create({ trigger: ba, start: 'top 70%', once: true, onEnter: () => { const o = { p: 50 }; gsap.to(o, { p: 18, duration: .9, yoyo: true, repeat: 1, ease: 'power2.inOut', onUpdate: () => { $('.after', ba).style.clipPath = `inset(0 0 0 ${o.p}%)`; $('.knob', ba).style.left = o.p + '%'; } }); } });
  addEventListener('load', () => ScrollTrigger.refresh());
}
