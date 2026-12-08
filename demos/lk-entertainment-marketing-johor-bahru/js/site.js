// LK sample site: motion + tools. Needs gsap, ScrollTrigger, Lenis (CDN). Falls back to a static page if they fail.
const WA = '60167640795';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wa = m => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const toast = t => { const e = $('.toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2200); };

// WhatsApp links
$$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa || "Hi LK, I'd like to ask about an event."); a.target = '_blank'; a.rel = 'noopener'; });

// Johor Bahru clock
const clk = $('#clock');
if (clk) { const f = () => clk.textContent = new Date().toLocaleTimeString('en-MY', { timeZone: 'Asia/Kuala_Lumpur', hour: 'numeric', minute: '2-digit' }); f(); setInterval(f, 30000); }

// mobile menu
$('.burger')?.addEventListener('click', () => { const o = document.documentElement.classList.toggle('nav-open'); $('.burger').setAttribute('aria-expanded', o); });

// split text into lines of words (keeps it simple: each .split block, each word wrapped)
function split(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="line" style="display:inline-block;vertical-align:top"><span class="word">${w}</span></span>`).join(' ');
  return $$('.word', el);
}

// event filter (events page)
$$('.filters button').forEach(b => b.addEventListener('click', () => {
  $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const f = b.dataset.f;
  $$('.gal figure').forEach(g => g.classList.toggle('hide', f !== 'all' && g.dataset.t !== f));
  window.ScrollTrigger && ScrollTrigger.refresh();
}));

// ---------- run sheet planner ----------
const T = {
  opening: { n: 'Grand opening', c: [[-30, 'Guest arrival & registration', 'Welcome desk, photo wall', 'deco'], [0, 'Emcee welcome', 'Programme opens', 'emcee'], [10, 'Lion dance performance', 'Blessing for the new business', 'talent'], [25, 'VIP speech', 'Owner or guest of honour'], [40, 'Launching gimmick', 'Stage reveal with lights and effects', 'av'], [50, 'Ribbon cutting & toast', 'Media photos', 'photo'], [60, 'Fireworks finale', '', 'fireworks'], [65, 'Refreshments & tour', 'Guests explore the space']] },
  concert: { n: 'Concert', c: [[-60, 'Doors open', 'Ticket scan and crowd flow'], [0, 'Opening act', 'Warm-up performance', 'talent'], [30, 'Emcee on stage', 'Sponsor thank-yous', 'emcee'], [40, 'Headline set', 'Full lighting and screen show', 'av'], [130, 'Encore', ''], [145, 'Fireworks finale', '', 'fireworks'], [150, 'Crowd exit', 'Safe dispersal with security']] },
  dinner: { n: 'Annual dinner', c: [[-45, 'Cocktail & arrival', 'Photo wall and welcome drinks', 'photo'], [0, 'Opening video & emcee', 'Theme intro', 'emcee'], [15, 'CEO speech', 'Year in review'], [25, 'Dinner served', 'Live band during courses', 'talent'], [75, 'Awards night', 'Long service and top performers', 'av'], [110, 'Lucky draw', 'Prizes on stage'], [135, 'Toast & closing', 'Group photo', 'photo'], [145, 'Fireworks finale', '', 'fireworks']] },
  corporate: { n: 'Conference', c: [[-45, 'Registration', 'Name tags and seating'], [0, 'Opening address', 'Emcee and organiser', 'emcee'], [15, 'Keynote', 'Slides on LED screen', 'av'], [60, 'Tea break & networking', 'Sponsor booths'], [90, 'Panel session', 'Mics for Q&A', 'av'], [150, 'Closing & group photo', '', 'photo']] },
  roadshow: { n: 'Roadshow', c: [[-90, 'Booth setup at venue', 'Backdrop and product display', 'deco'], [0, 'Activation opens', 'Games and sampling'], [60, 'Emcee stage show', 'Product demo for shoppers', 'emcee'], [120, 'Performance', 'Crowd puller', 'talent'], [180, 'Lucky draw', 'Collect leads for sales'], [240, 'Closing & teardown', '']] },
  festive: { n: 'Festive event', c: [[-60, 'Deco & stalls ready', 'Festive set-up', 'deco'], [0, 'Crowd warm-up', 'Emcee and music', 'emcee'], [20, 'Cultural performance', 'Dance or lion dance', 'talent'], [50, 'Activities & lucky draw', 'Family games'], [90, 'Festive feast', 'Food stalls open'], [120, 'Finale show', 'Lights and music', 'av'], [135, 'Fireworks', '', 'fireworks']] },
  run: { n: 'Charity run', c: [[-60, 'Runner check-in', 'Race kit and bag drop'], [-20, 'Warm-up session', 'On-stage instructor', 'emcee'], [0, 'Flag-off', 'VIP flags off the first wave'], [15, 'Water stations open', 'Every 2.5 km'], [45, 'Finishers arrive', 'Medals and recovery drinks', 'photo'], [90, 'Prize giving', 'Top finishers and cheque handover', 'av']] }
};
if ($('#types')) {
  let type = 'opening';
  const names = { emcee: 'Emcee', av: 'Sound & lighting', talent: 'Artists', deco: 'Stage & deco', fireworks: 'Fireworks', photo: 'Photo & video' };
  $('#types').innerHTML = Object.keys(T).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === type}">${T[k].n}</button>`).join('');
  $$('#types button').forEach(b => b.onclick = () => { type = b.dataset.k; $$('#types button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
  const d = new Date(); d.setDate(d.getDate() + 45);
  const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  $('#date').value = iso(d); $('#date').min = iso(new Date());
  const fmt = m => { m = (m % 1440 + 1440) % 1440; const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
  function render() {
    const t = T[type], adds = $$('#adds input:checked').map(i => i.value), g = +$('#guests').value, city = $('#city').value;
    const [hh, mi] = ($('#start').value || '19:00').split(':').map(Number), s0 = hh * 60 + mi;
    $('#gout').textContent = g.toLocaleString('en-US');
    const cues = t.c.filter(c => c[3] !== 'fireworks' || adds.includes('fireworks'));
    $('#stitle').textContent = t.n; $('#smeta').textContent = g.toLocaleString('en-US') + ' guests, ' + city;
    const dv = $('#date').value ? Math.round((new Date($('#date').value + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5) : null;
    $('#days').textContent = dv == null ? '--' : Math.max(0, dv); $('#dlabel').textContent = dv === 1 ? 'day to go' : 'days to go';
    $('#cues').innerHTML = cues.map((c, i) => `<li style="animation-delay:${i * 50}ms"><time>${fmt(s0 + c[0])}</time><span><b>${c[1]}</b>${c[3] && adds.includes(c[3]) ? '<span class="tag">LK</span>' : ''}${c[2] ? '<small>' + c[2] + '</small>' : ''}</span></li>`).join('');
    const ds = $('#date').value ? new Date($('#date').value + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'not fixed';
    const msg = `Hi LK, I'd like a quote for this event:\n\nEvent: ${t.n}\nDate: ${ds}\nStart: ${fmt(s0)}\nGuests: ${g}\nWhere: ${city}\nPlease handle: ${adds.map(a => names[a]).join(', ') || 'just planning'}\n\nDraft run sheet:\n${cues.map(c => fmt(s0 + c[0]) + '  ' + c[1]).join('\n')}`;
    const s = $('#send'); s.href = wa(msg); s.target = '_blank'; s.rel = 'noopener'; s.dataset.msg = msg;
  }
  ['date', 'start', 'guests', 'city'].forEach(id => $('#' + id).addEventListener('input', render));
  $('#adds').addEventListener('change', render);
  $('#copy').onclick = () => navigator.clipboard.writeText($('#send').dataset.msg).then(() => toast('Run sheet copied'), () => toast('Copy not allowed here'));
  render();
}

// ---------- services hover image ----------
const svImg = $('.sv-img');
if (svImg && FINE) {
  const im = $('img', svImg);
  $$('.sv').forEach(r => { r.addEventListener('mouseenter', () => { im.src = r.dataset.img; svImg.classList.add('on'); }); r.addEventListener('mouseleave', () => svImg.classList.remove('on')); });
  addEventListener('mousemove', e => { svImg.style.left = e.clientX + 24 + 'px'; svImg.style.top = e.clientY - 120 + 'px'; });
}

// ---------- motion ----------
function noMotion() { document.documentElement.classList.add('ready', 'no-anim'); }
if (RM || !window.gsap || !window.ScrollTrigger) { noMotion(); }
else {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = window.Lenis ? new Lenis({ lerp: .09 }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

  // header slides to top after ribbon
  ScrollTrigger.create({ start: 30, onToggle: s => $('.hdr')?.classList.toggle('up', s.isActive) });

  // split headings
  const splits = $$('.split').map(el => ({ el, w: split(el) }));

  // curtain intro (count only on first visit of the session)
  const cur = $('.curtain'), halves = $$('.curtain i'), cnt = $('.curtain .cnt');
  const first = !sessionStorage.getItem('lk-seen'); sessionStorage.setItem('lk-seen', 1);
  const intro = gsap.timeline({ onComplete: () => document.documentElement.classList.add('ready') });
  if (first && cnt) { const o = { v: 0 }; intro.to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => cnt.textContent = Math.round(o.v) }).to([cnt, '.curtain .cap'], { yPercent: -40, opacity: 0, duration: .4 }); }
  else { gsap.set([cnt, '.curtain .cap'], { opacity: 0 }); }
  intro.to(halves, { scaleY: 0, duration: 1, ease: 'expo.inOut', stagger: .08 });
  const heroW = splits.find(s => s.el.closest('.hero, .phead'));
  if (heroW) intro.from(heroW.w, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .05 }, '-=.55');
  intro.from('.hero .bg img, .phead-img img', { scale: 1.25, duration: 2.2, ease: 'expo.out' }, '<-.4');
  intro.from('.hero .row > *, .phead .lead, .phead .btn', { y: 30, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out' }, '<.3');
  setTimeout(() => document.documentElement.classList.add('ready'), 4500); // safety

  // page transition: curtain closes, then navigate
  $$('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || a.target || /^(https?:|mailto:|tel:)/.test(h)) return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey) return; e.preventDefault();
      document.documentElement.classList.remove('ready', 'nav-open'); gsap.set([cnt, '.curtain .cap'], { opacity: 0 });
      gsap.fromTo(halves, { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: .7, ease: 'expo.inOut', stagger: .06, onComplete: () => location.href = h });
    });
  });
  addEventListener('pageshow', e => { if (e.persisted) { gsap.set(halves, { scaleY: 0 }); document.documentElement.classList.add('ready'); } });

  // other split headings rise on scroll
  splits.filter(s => s !== heroW && !s.el.closest('.statement, .expand')).forEach(s =>
    gsap.from(s.w, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: s.el, start: 'top 85%' } }));

  // statement: words light up while scrolling
  $$('.statement p').forEach(p => { const w = split(p); gsap.to(w, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } }); });

  // fade-up blocks
  $$('.rise').forEach(el => gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

  // image reveal (clip wipe)
  $$('.reveal').forEach(el => gsap.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));

  // parallax images
  $$('[data-par]').forEach(el => gsap.fromTo(el, { yPercent: -+el.dataset.par }, { yPercent: +el.dataset.par, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // hero image drifts as you leave
  if ($('.hero')) gsap.to('.hero .bg img', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // expanding frame (pinned)
  $$('.expand').forEach(s => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top top', end: '+=120%', pin: true, scrub: 1 } });
    tl.to($('.frame', s), { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' })
      .to($('.frame img', s), { scale: 1, ease: 'none' }, 0)
      .from($$('.over .word', s), { yPercent: 120, stagger: .05, ease: 'power2.out' }, .35);
  });

  // horizontal event types (desktop)
  ScrollTrigger.matchMedia({
    '(min-width: 761px)': () => {
      const tr = $('.hz .track'); if (!tr) return;
      const dist = () => tr.scrollWidth - innerWidth;
      const tw = gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.hz', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
      $$('.hz .panel .im').forEach(im => gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: im.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    }
  });

  // stacked case cards shrink as the next one arrives
  const cards = $$('.stack .card');
  cards.forEach((c, i) => { if (i === cards.length - 1) return; gsap.to(c, { scale: .92, opacity: .55, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 110px', scrub: true } }); });

  // counters
  $$('[data-n]').forEach(el => { const n = +el.dataset.n, s = el.dataset.s || '', o = { v: 0 };
    gsap.to(o, { v: n, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => el.textContent = Math.round(o.v).toLocaleString('en-US') + s }); });

  // custom cursor + magnetic buttons
  if (FINE) {
    const c = document.createElement('div'); c.className = 'cur'; c.innerHTML = '<span>View</span>'; document.body.appendChild(c);
    const xs = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), ys = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
    addEventListener('mousemove', e => { xs(e.clientX); ys(e.clientY); });
    $$('.panel, .gal figure, .card .ph').forEach(el => { el.addEventListener('mouseenter', () => c.classList.add('big')); el.addEventListener('mouseleave', () => c.classList.remove('big')); });
    $$('.magnet').forEach(m => { m.addEventListener('mousemove', e => { const r = m.getBoundingClientRect(); gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * .35, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 }); });
      m.addEventListener('mouseleave', () => gsap.to(m, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' })); });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
}
