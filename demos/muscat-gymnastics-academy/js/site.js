// Gymnastics Academy Oman sample: ribbon, reels rail, class finder, camp booking, scroll motion.
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wa = t => 'https://wa.me/' + window.WA + '?text=' + encodeURIComponent(t);

  // any element with data-wa opens WhatsApp with that text
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  // mobile menu
  const bur = $('.burger'), nav = $('.nav');
  bur && bur.addEventListener('click', () => { const o = nav.classList.toggle('open'); bur.setAttribute('aria-expanded', o); });

  // ---------- Muscat time: "open now" and camp status ----------
  const muscatNow = () => { const d = new Date(); return new Date(d.getTime() + d.getTimezoneOffset() * 60000 + 4 * 3600000); };
  const m = muscatNow(), day = m.getDay(), hr = m.getHours() + m.getMinutes() / 60;
  const open = (day >= 0 && day <= 4 && hr >= 15 && hr < 19.5) || (day === 6 && hr >= 10 && hr < 13);
  const on = $('#openNow');
  if (on) {
    const hh = String(m.getHours()).padStart(2, '0') + ':' + String(m.getMinutes()).padStart(2, '0');
    on.textContent = 'Muscat ' + hh + (open ? ' · classes usually on now' : (innerWidth < 560 ? ' · WhatsApp us' : ' · message us, we reply after class'));
    if (!open) on.previousElementSibling.classList.add('off');
  }
  // camp batches (Muscat dates)
  const ymd = m.getFullYear() * 10000 + (m.getMonth() + 1) * 100 + m.getDate();
  let camp = 'Winter Camp 2026';
  if (ymd < 20261220) camp = 'Winter Camp starts Sunday 20 Dec';
  else if (ymd <= 20261223) camp = 'Batch 1 is on now · Batch 2 starts 27 Dec';
  else if (ymd < 20261227) camp = 'Batch 2 starts Sunday 27 Dec';
  else if (ymd <= 20261230) camp = 'Batch 2 is on now';
  else camp = 'Winter Camp 2026 is over · ask about the next one';
  ['#campState', '#campState2'].forEach(s => { const e = $(s); if (e) e.textContent = camp; });
  if (ymd > 20261223) { const b1 = $('#b1'); if (b1) { b1.disabled = true; b1.parentElement.style.opacity = .45; } }

  // ---------- lazy videos: load when near, play only when visible ----------
  const vids = $$('video[data-src]');
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: '200px 0px', threshold: .25 });
  vids.forEach(v => io.observe(v));

  // reels rail: arrow buttons (finger swipe is native scrolling)
  $$('.rail-sec').forEach(sec => {
    const rail = $('.rail', sec);
    $$('.rb', sec).forEach(b => b.addEventListener('click', () => {
      const w = rail.querySelector('.clip').getBoundingClientRect().width + 16;
      rail.scrollBy({ left: w * +b.dataset.dir, behavior: 'smooth' });
    }));
  });

  // mouse users can drag the rail too (touch swipe is already native)
  $$('.rail').forEach(rail => {
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; rail.style.scrollSnapType = 'none'; rail.style.cursor = 'grabbing'; });
    addEventListener('pointermove', e => { if (!down) return; moved = Math.abs(e.clientX - sx); rail.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; rail.style.cursor = ''; rail.style.scrollSnapType = ''; });
    rail.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('dragstart', e => e.preventDefault());
  });

  // ---------- class finder ----------
  const age = $('#age');
  if (age) {
    const out = $('#ageOut'), fName = $('#fName'), fWhy = $('#fWhy'), fGo = $('#fGo'), fVid = $('#fVid');
    const val = n => (document.querySelector(`input[name=${n}]:checked`) || {}).value;
    const KIND = { art: 'Artistic gymnastics', rhy: 'Rhythmic gymnastics', acro: 'Acrobatic gymnastics' };
    const VID = { art: 'floor', rhy: 'studio', acro: 'spot' };
    const run = () => {
      const a = +age.value, exp = val('exp'), love = val('love'), hall = val('hall');
      out.textContent = a >= 18 ? 'Adult' : a + (a === 2 ? '.5+ years' : ' years');
      let name, why, vid = VID[love];
      if (a >= 18) { name = 'Adult class'; why = 'Classes for grown-ups, at your own pace. Never too late to start.'; vid = 'vault'; }
      else if (a <= 3) { name = 'Baby Gym'; why = 'The first step for the youngest, from 2.5 years: rolling, climbing and balance.'; vid = 'squad'; }
      else if (exp === 'comp') { name = 'Competitive program (' + KIND[love].split(' ')[0] + ')'; why = 'For children who want to compete. Coaches look at their level first, then guide the next step.'; vid = 'team'; }
      else if (exp === 'some') { name = KIND[love] + ', Level 2 or 3'; why = 'Has some skills already. Coaches check at the first class and place them in the right level.'; }
      else { name = KIND[love] + ', Level 1'; why = love === 'rhy' ? 'For beginners: flexibility, turns and first moves with apparatus.' : love === 'acro' ? 'For beginners: bridges, handstands and simple balances, coach always close.' : 'For beginners: rolls, cartwheels, bars and beam, step by step.'; }
      fName.textContent = name; fWhy.textContent = why;
      const who = a >= 18 ? 'myself (adult)' : 'my child, ' + (a === 2 ? '2.5' : a) + ' years old';
      fGo.href = wa(`Hi Gymnastics Academy, I'm asking for ${who}. Experience: ${({ new: 'never done gymnastics', some: 'a little', comp: 'wants to compete' })[exp]}. Interested in: ${name}. Nearest hall: ${hall}. Which class and time can we join?`);
      fGo.target = '_blank'; fGo.rel = 'noopener';
      if (!fVid.src.endsWith('vid/' + vid + '.mp4')) { fVid.poster = 'vid/' + vid + '.jpg'; fVid.src = 'vid/' + vid + '.mp4'; fVid.play().catch(() => {}); }
    };
    // share the suggestion with family (phone share sheet, or copy)
    $('#fShare').addEventListener('click', async () => {
      const text = 'Gymnastics Academy Muscat suggests "' + fName.textContent + '" for our child. ' + fWhy.textContent;
      const url = location.href.split('#')[0].replace(/[^/]*$/, '') + 'programs.html#finder';
      try {
        if (navigator.share) { await navigator.share({ title: 'Gymnastics Academy', text, url }); return; }
        await navigator.clipboard.writeText(text + ' ' + url); $('#fShared').textContent = 'Copied. Paste it in your family chat.';
      } catch (e) {}
    });
    const qc = () => window.qCollapse && window.qCollapse();
    age.addEventListener('input', qc);
    $$('.f-grid input[type=radio]').forEach(r => r.addEventListener('change', qc));
    age.addEventListener('input', run);
    $$('.f-grid input[type=radio]').forEach(r => r.addEventListener('change', run));
    run();
  }

  // ---------- add a camp batch to the phone calendar (.ics) ----------
  $$('[data-cal]').forEach(btn => btn.addEventListener('click', () => {
    const n = btn.dataset.cal, d = n === '1' ? '20261220' : '20261227';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gymnastics Academy Oman//Camp//EN', 'BEGIN:VEVENT',
      'UID:camp-batch' + n + '-2026@gymnastics-academy-oman', 'DTSTAMP:20261220T000000Z',
      'DTSTART:' + d + 'T123000Z', 'DTEND:' + d + 'T143000Z', 'RRULE:FREQ=DAILY;COUNT=4',
      'SUMMARY:Gymnastics Winter Camp (Batch ' + n + ')', 'LOCATION:Gymnastics Academy\\, Muscat',
      'DESCRIPTION:4:30 to 6:30 PM Muscat time. Questions: WhatsApp +968 9931 1552', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'winter-camp-batch-' + n + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }));

  // ---------- quantum wave: two wave sources interfere behind the class finder.
  // Each choice "collapses" both waves onto the answer card, like a quantum measurement. ----------
  const qcv = $('.qwave');
  if (qcv && !RM) {
    const q = qcv.getContext('2d'), host = qcv.parentElement, dpr = Math.min(devicePixelRatio || 1, 2);
    let W, H, vis = false, col = 0;
    const t0 = performance.now();
    const sz = () => { W = host.clientWidth; H = host.clientHeight; qcv.width = W * dpr; qcv.height = H * dpr; q.setTransform(dpr, 0, 0, dpr, 0, 0); };
    sz(); addEventListener('resize', sz);
    window.qCollapse = () => { col = 1; };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(draw); }).observe(host);
    function draw(now) {
      if (!vis) return;
      if (host.clientHeight !== H) sz();
      const t = (now - t0) / 1000; col *= .965;
      const res = $('.result', host), rr = res.getBoundingClientRect(), hr = host.getBoundingClientRect();
      const tx = rr.left - hr.left + Math.min(rr.width * .3, 160), ty = rr.top - hr.top + rr.height * .5;
      const ax = W * .15 + Math.sin(t * .3) * 40, ay = H * .28, bx = W * .85 + Math.cos(t * .27) * 40, by = H * .6;
      const s1 = [ax + (tx - ax) * col, ay + (ty - ay) * col], s2 = [bx + (tx - bx) * col, by + (ty - by) * col];
      const gap = 28 - col * 14, ph = (t * 16) % gap, R = Math.hypot(W, H);
      q.clearRect(0, 0, W, H); q.lineWidth = 1.2;
      [[s1, '155,207,58'], [s2, '138,43,226']].forEach(([s, c]) => {
        for (let r = ph; r < R; r += gap) {
          q.strokeStyle = 'rgba(' + c + ',' + (.15 * (1 - r / R) + col * .12).toFixed(3) + ')';
          q.beginPath(); q.arc(s[0], s[1], r, 0, Math.PI * 2); q.stroke();
        }
      });
      requestAnimationFrame(draw);
    }
  }

  // ---------- camp booking ----------
  const bk = $('#bk');
  if (bk) {
    const go = $('#bkGo'), prev = $('#bkPrev');
    const upd = () => {
      const n = $('#bkName').value.trim() || '[name]', a = $('#bkAge').value || '[age]';
      const b = (bk.querySelector('input[name=batch]:checked') || {}).value || '';
      const s = (bk.querySelector('input[name=swim]:checked') || {}).value === 'yes';
      const t = `Hi Gymnastics Academy, I'd like to book Winter Camp.\nChild: ${n}, ${a} years\n${b}\nSwimming: ${s ? 'yes please' : 'no'}\nPlease confirm the spot and the fee.`;
      prev.textContent = t; go.href = wa(t); go.target = '_blank'; go.rel = 'noopener';
    };
    bk.addEventListener('input', upd); bk.addEventListener('change', upd); upd();
  }

  // ---------- ribbon: the logo's swirl, drawn as a gymnast's ribbon ----------
  const COLS = [[155, 207, 58], [36, 112, 230], [138, 43, 226]];
  const mix = t => { const i = t < .5 ? 0 : 1, k = t < .5 ? t * 2 : (t - .5) * 2, a = COLS[i], b = COLS[i + 1]; return a.map((x, j) => Math.round(x + (b[j] - x) * k)); };
  function ribbon(cv, interactive) {
    if (RM) return;
    const ctx = cv.getContext('2d'), host = cv.parentElement;
    let W, H, dpr = Math.min(devicePixelRatio || 1, 2), pts = [], tgt = null, last = 0, t0 = performance.now(), visible = true;
    const N = 72;
    const size = () => { const r = host.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    for (let i = 0; i < N; i++) pts.push({ x: W * .5 - i * 6, y: H * .4 });
    if (interactive) {
      const mv = e => { const r = host.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; tgt = { x: p.clientX - r.left, y: p.clientY - r.top }; last = performance.now(); };
      host.addEventListener('pointermove', mv, { passive: true });
      host.addEventListener('touchmove', mv, { passive: true });
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(tick); }).observe(host);
    function tick(now) {
      if (!visible) return;
      const t = (now - t0) / 1000, seg = Math.max(5, Math.min(10, W / 120));
      // idle: the stick traces a slow figure-of-eight, like a ribbon routine
      let hx = W * (.55 + .32 * Math.sin(t * .7)), hy = H * (.45 + .25 * Math.sin(t * 1.4));
      if (tgt && now - last < 2500) { hx = tgt.x; hy = tgt.y; }
      pts[0].x += (hx - pts[0].x) * .14; pts[0].y += (hy - pts[0].y) * .14;
      // rope: each point keeps a fixed distance from the one before, with a little gravity
      for (let i = 1; i < N; i++) {
        const a = pts[i - 1], b = pts[i];
        b.y += .35;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        b.x = a.x + dx / d * seg; b.y = a.y + dy / d * seg;
      }
      const wMax = Math.max(10, Math.min(30, W * .028));
      const Ls = [], Rs = [];
      for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[Math.min(i + 1, N - 1)], o = pts[Math.max(i - 1, 0)];
        const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, k = i / (N - 1);
        // taper at both ends and a slow twist so the ribbon turns over
        const w = wMax * Math.sin(Math.PI * Math.min(1, k * 1.15 + .04)) * Math.cos(t * 2.1 - i * .11);
        Ls.push([p.x + nx * w, p.y + ny * w]); Rs.push([p.x - nx * w, p.y - ny * w]);
      }
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[N - 1].x, pts[N - 1].y);
      g.addColorStop(0, 'rgba(155,207,58,.95)'); g.addColorStop(.5, 'rgba(36,112,230,.85)'); g.addColorStop(1, 'rgba(138,43,226,.55)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(Ls[0][0], Ls[0][1]);
      for (let i = 1; i < N; i++) { const m = [(Ls[i - 1][0] + Ls[i][0]) / 2, (Ls[i - 1][1] + Ls[i][1]) / 2]; ctx.quadraticCurveTo(Ls[i - 1][0], Ls[i - 1][1], m[0], m[1]); }
      for (let i = N - 1; i > 0; i--) { const m = [(Rs[i][0] + Rs[i - 1][0]) / 2, (Rs[i][1] + Rs[i - 1][1]) / 2]; ctx.quadraticCurveTo(Rs[i][0], Rs[i][1], m[0], m[1]); }
      ctx.closePath(); ctx.fill();
      // the stick
      ctx.strokeStyle = 'rgba(21,26,60,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[0].x - 22, pts[0].y - 34); ctx.stroke();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  $$('.ribbon-c').forEach(c => ribbon(c, c.id === 'heroRibbon' || c.closest('.cta-end') || c.closest('.page-top')));

  // ---------- scroll motion ----------
  if (RM || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    // let the reels rail scroll sideways with trackpads
    $$('.rail').forEach(r => r.setAttribute('data-lenis-prevent-touch', ''));
  }

  // split headings into words that rise in
  $$('.split').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    const ws = $$('.w>span', el);
    const inHero = el.closest('.hero,.page-top,.camp-top');
    gsap.from(ws, { yPercent: 105, duration: .9, ease: 'power4.out', stagger: .045, delay: inHero ? .15 : 0,
      scrollTrigger: inHero ? null : { trigger: el, start: 'top 85%' } });
  });

  // hero video grows a little as you scroll away
  const hv = $('.hero-vid');
  if (hv) gsap.to(hv, { scale: 1.08, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // numbers count up
  $$('.num[data-to]').forEach(n => {
    const to = +n.dataset.to, plus = n.dataset.plus || '', o = { v: to > 2000 && to < 2100 ? 2000 : 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 90%' },
      onUpdate: () => { n.textContent = (to > 2000 && to < 2100 ? Math.round(o.v) : Math.round(o.v).toLocaleString('en')) + plus; } });
  });

  // programme cards and images clip in
  gsap.utils.toArray('.prog,.tl-img,.c-card,.steps li').forEach(el => gsap.from(el, { clipPath: 'inset(18% 0 0 0 round 14px)', y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  const mt = $('.mt-img');
  if (mt) gsap.fromTo(mt, { clipPath: 'inset(30% 20% 30% 20% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: mt, start: 'top 85%', end: 'center 55%', scrub: true } });

  // timeline line draws with scroll
  const tl = $('.tl-line i');
  if (tl) gsap.to(tl, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tline', start: 'top 70%', end: 'bottom 70%', scrub: true } });
})();
