// Supreme Houzz sample site: motion + tools. Needs gsap, ScrollTrigger, Lenis (self-hosted). Falls back to a static page.
const WA = '6588226074';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = m => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const toast = t => { const e = $('.toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2200); };
const setWa = (a, msg) => { a.href = wa(msg); a.target = '_blank'; a.rel = 'noopener'; a.dataset.msg = msg; };

$$('[data-wa]').forEach(a => setWa(a, a.dataset.wa));
$('.burger')?.addEventListener('click', () => { const o = document.documentElement.classList.toggle('nav-open'); $('.burger').setAttribute('aria-expanded', o); });

$$('form').forEach(f => f.addEventListener('submit', e => e.preventDefault()));
// chip groups: one pressed at a time
$$('.chips').forEach(g => $$('button', g).forEach(b => b.addEventListener('click', () => {
  $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); g.dispatchEvent(new Event('change', { bubbles: true }));
})));
const chip = (root, g) => ($('[data-g="' + g + '"] [aria-pressed="true"]', root) || {}).textContent || '';

// gallery filter
$$('.filters button').forEach(b => b.addEventListener('click', () => {
  $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.gal figure').forEach(f => f.classList.toggle('hide', b.dataset.f !== 'all' && f.dataset.t !== b.dataset.f));
  window.ScrollTrigger && ScrollTrigger.refresh();
}));

// ---------- kitchen package builder ----------
const kb = $('#kb');
if (kb) {
  const BASE = 4034, PER_FT = 180; // base from the ad; per-ft is a sample
  const inc = ['20 ft laminated cabinet', 'ABS trimming, soft-close hinges', 'Internal PVC, colour or woodgrain', '2-tier dish rack, glass door, hydraulic', 'Free hood, hob, sink and tap ($1,288)'];
  const d = new Date(); d.setMonth(d.getMonth() + 3);
  $('#keys').value = d.toISOString().slice(0, 10); $('#keys').min = new Date().toISOString().slice(0, 10);
  function render() {
    const len = +$('#len').value, top = chip(kb, 'top'), home = chip(kb, 'home'), kind = chip(kb, 'kind');
    const adds = $$('.adds input:checked', kb).map(i => [[...i.parentElement.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(), +i.dataset.p]);
    $('#lenout').textContent = '+' + len + ' ft';
    const total = BASE + len * PER_FT + adds.reduce((s, a) => s + a[1], 0);
    $('#ktot').textContent = money(total);
    $('#kmeta').textContent = home + ', ' + kind.toLowerCase();
    const rows = [['Kitchen package', money(BASE)], ['Worktop: ' + top.replace(' (free upgrade)', ''), 'included'], ...inc.map(i => [i, 'included'])];
    if (len) rows.push(['Extra cabinet, ' + len + ' ft (sample $' + PER_FT + '/ft)', money(len * PER_FT)]);
    adds.forEach(a => rows.push([a[0] + ' (sample)', money(a[1])]));
    $('#klist').innerHTML = rows.map(r => `<li><span>${r[0]}</span><span>${r[1]}</span></li>`).join('');
    const keys = $('#keys').value ? new Date($('#keys').value + 'T00:00').toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) : 'not sure yet';
    const nm = $('#nm').value.trim();
    const msg = `Hi Supreme Houzz${nm ? ', this is ' + nm : ''}. I built a kitchen on your website:\n\nHome: ${home}, ${kind}\nKey collection: ${keys}\nWorktop: ${top}\nExtra cabinet: +${len} ft\nAdd-ons: ${adds.map(a => a[0]).join(', ') || 'none'}\nEstimate shown: ${money(total)} NETT\n\nCan a designer confirm the price and book a consultation?`;
    setWa($('#ksend'), msg);
    if (window.gsap && !RM) gsap.fromTo('#ktot', { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .45, ease: 'power3.out' });
  }
  kb.addEventListener('input', render); kb.addEventListener('change', render);
  $('#kcopy').onclick = () => navigator.clipboard.writeText($('#ksend').dataset.msg).then(() => toast('Summary copied'), () => toast('Copy not allowed here'));
  render();
}

// ---------- defect desk ----------
const dd = $('#dd');
if (dd) {
  const nd = new Date(), id = 'SH-' + String(nd.getFullYear()).slice(2) + String(nd.getMonth() + 1).padStart(2, '0') + String(nd.getDate()).padStart(2, '0') + '-' + String(Math.floor(1000 + Math.random() * 9000));
  $('#tk').textContent = id;
  function render() {
    const room = chip(dd, 'room'), issue = chip(dd, 'issue'), urg = chip(dd, 'urg');
    const fast = urg.startsWith('Urgent');
    const steps = [['Logged', 'Ticket ' + id + ' created', 1], ['Designer notified', 'Your design manager gets it right away', 1],
      ['Site check booked', fast ? 'Within 24 hours for water or safety issues' : 'Within 48 hours', 0], ['Fixed and closed', 'You confirm on WhatsApp before we close it', 0]];
    $('#tl').innerHTML = steps.map(s => `<li class="${s[2] ? 'on' : ''}"><span>${s[0]}<small>${s[1]}</small></span></li>`).join('');
    const nm = $('#dn').value.trim(), unit = $('#du').value.trim(), txt = $('#dt').value.trim();
    const msg = `Aftercare ticket ${id}\n\nName: ${nm || '-'}\nUnit: ${unit || '-'}\nWhere: ${room}\nIssue: ${issue}\nUrgency: ${urg}\nDetails: ${txt || '-'}\n\nI'll send photos in this chat.`;
    setWa($('#dsend'), msg);
  }
  dd.addEventListener('input', render); dd.addEventListener('change', render); render();
}

// ---------- 3D ring ----------
function ring(onScroll) {
  const r = $('.ring'); if (!r) return;
  const spin = $('.spin', r), items = $$('figure', spin), n = items.length;
  let rot = 0, vel = 0, dragging = false, lastX = 0, scrollRot = 0;
  const layout = () => {
    const w = items[0].offsetWidth, rad = Math.round((w * 1.12) / (2 * Math.tan(Math.PI / n)));
    items.forEach((f, i) => { f.style.transform = `translate(-50%,-50%) rotateY(${i * 360 / n}deg) translateZ(${rad}px)`; });
    spin.dataset.rad = rad;
  };
  const apply = () => { spin.style.transform = `translateZ(-${spin.dataset.rad}px) rotateY(${rot + scrollRot}deg)`; };
  layout(); apply(); addEventListener('resize', () => { layout(); apply(); });
  r.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; r.classList.add('drag'); r.setPointerCapture(e.pointerId); });
  r.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * .25; rot += vel; apply(); });
  const up = () => { dragging = false; r.classList.remove('drag'); };
  r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up);
  const tick = () => { if (!dragging && Math.abs(vel) > .01) { vel *= .94; rot += vel; apply(); } requestAnimationFrame(tick); };
  if (!RM) tick();
  if (onScroll) onScroll(v => { scrollRot = v; apply(); });
}

// ---------- motion ----------
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="line" style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em"><span class="word" style="display:inline-block">${w}</span></span>`).join(' ');
  return $$('.word', el);
}
if (RM || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.add('ready', 'no-anim'); ring(); }
else {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = window.Lenis ? new Lenis({ lerp: .085 }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  ScrollTrigger.create({ start: 40, onToggle: s => $('.hdr')?.classList.toggle('up', s.isActive) });

  const splits = $$('.split').map(el => ({ el, w: split(el) }));
  const halves = $$('.curtain i'), mark = $('.curtain .mark');
  const first = !sessionStorage.getItem('sh-seen'); sessionStorage.setItem('sh-seen', 1);
  const intro = gsap.timeline({ onComplete: () => document.documentElement.classList.add('ready') });
  if (first) intro.from(mark, { opacity: 0, y: 20, duration: .7, ease: 'power3.out' }).to(mark, { opacity: 0, y: -20, duration: .4, delay: .35 });
  else gsap.set(mark, { opacity: 0 });
  intro.to(halves, { scaleY: 0, duration: 1.05, ease: 'expo.inOut', stagger: .07 });
  const heroW = splits.find(s => s.el.closest('.hero, .phead'));
  if (heroW) intro.from(heroW.w, { yPercent: 115, duration: 1.15, ease: 'expo.out', stagger: .06 }, '-=.6');
  intro.from('.tri figure', { yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .12 }, '<.1');
  intro.from('.hero .lead, .hero .acts, .hero .lic, .phead .lead, .phead .filters', { y: 26, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out' }, '<.25');
  setTimeout(() => document.documentElement.classList.add('ready'), 4500);

  // page transition
  $$('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || a.target || /^(https?:|mailto:|tel:)/.test(h) || h.includes('#')) return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey) return; e.preventDefault();
      document.documentElement.classList.remove('ready', 'nav-open'); gsap.set(mark, { opacity: 0 });
      gsap.fromTo(halves, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: .7, ease: 'expo.inOut', stagger: .05, onComplete: () => location.href = h });
    });
  });
  addEventListener('pageshow', e => { if (e.persisted) { gsap.set(halves, { scaleY: 0 }); document.documentElement.classList.add('ready'); } });

  // headings rise
  splits.filter(s => s !== heroW).forEach(s => gsap.from(s.w, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: s.el, start: 'top 86%' } }));

  // hero triptych: depth on scroll (each panel at its own speed)
  $$('.tri figure').forEach(f => {
    const d = +f.dataset.depth || 0;
    gsap.to(f, { yPercent: d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo($('img', f), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  // statement words light up
  $$('.statement p').forEach(p => { const w = split(p); gsap.to(w, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: true } }); });

  // pinned kitchen package: items arrive one by one, price counts up
  const pkg = $('.pkg');
  if (pkg && matchMedia('(min-width: 1021px)').matches) {
    const lis = $$('li', pkg), price = $('[data-count]', pkg), o = { v: 0 };
    const tl = gsap.timeline({ scrollTrigger: { trigger: pkg, start: 'top top', end: '+=160%', pin: true, scrub: 1 } });
    tl.fromTo($('.shot', pkg), { clipPath: 'inset(12% 12% 12% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 })
      .fromTo($('.shot img', pkg), { scale: 1.25 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .from(lis, { x: 40, opacity: 0, stagger: .35, duration: .5, ease: 'power2.out' }, .3)
      .to(o, { v: 4034, duration: 2.6, ease: 'none', onUpdate: () => price.textContent = money(o.v) }, .3);
  } else if (pkg) { $$('li', pkg).forEach(li => gsap.from(li, { x: 30, opacity: 0, duration: .8, scrollTrigger: { trigger: li, start: 'top 90%' } })); }

  // ring turns with scroll too
  ring(set => { if ($('.arc')) ScrollTrigger.create({ trigger: '.arc', start: 'top bottom', end: 'bottom top', scrub: true, onUpdate: s => set(s.progress * -120) }); });

  // rise blocks, cards, steps
  $$('.rise, .cmp article, .steps div, .team div, .addr div, .proof li').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  // gallery images clip in
  $$('.gal figure').forEach(f => gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 92%' } }));

  // parallax images
  $$('[data-par]').forEach(el => gsap.fromTo(el, { yPercent: -+el.dataset.par }, { yPercent: +el.dataset.par, ease: 'none', scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } }));

  // counters
  $$('[data-n]').forEach(el => { const n = +el.dataset.n, s = el.dataset.s || '', o = { v: 0 };
    gsap.to(o, { v: n, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-US') + s }); });

  // cursor + magnetic button
  if (FINE) {
    const c = document.createElement('div'); c.className = 'cur'; c.innerHTML = '<span>Drag</span>'; document.body.appendChild(c);
    const xs = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), ys = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    addEventListener('mousemove', e => { xs(e.clientX); ys(e.clientY); });
    $$('.ring').forEach(el => { el.addEventListener('mouseenter', () => c.classList.add('big')); el.addEventListener('mouseleave', () => c.classList.remove('big')); });
    $$('.magnet').forEach(m => { m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * .35, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 }); });
      m.addEventListener('mouseleave', () => gsap.to(m, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' })); });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
}
