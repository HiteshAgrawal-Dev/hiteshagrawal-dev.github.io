import { createStage, calm } from './gem.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WA = '12428164806', wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`, page = document.body.dataset.p;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .01, rootMargin: '0px 0px -6% 0px' }); $$('.rv,.cur').forEach(e => io.observe(e));

/* light: colours of the page at each hour, and what to call it */
const K = [[0, [226, 234, 247], [196, 214, 238]], [.5, [251, 246, 235], [240, 226, 203]], [.75, [214, 142, 110], [104, 48, 78]], [1, [66, 26, 52], [22, 9, 30]]];
const HOURS = [[.16, 'Morning on the dock'], [.38, 'Late morning, Bay Street'], [.62, 'Noon on the beach'], [.82, 'Sunset'], [1.1, 'Dinner by candle']];
function tint(el, t) { let i = K.findIndex(k => k[0] >= t); i = Math.max(1, i); const a = K[i - 1], b = K[i], f = (t - a[0]) / (b[0] - a[0]), m = j => `rgb(${a[j].map((v, n) => Math.round(v + (b[j][n] - v) * f))})`; el.style.setProperty('--bg1', m(1)); el.style.setProperty('--bg2', m(2)); el.style.setProperty('--lt', t > .66 ? '#fff' : '#1c1b5e'); }
const hour = t => HOURS.find(h => t <= h[0])[1];
function dial(box, st, lit, cb) { const i = $('input', box), o = $('output', box); const go = () => { const t = i.value / 100; if (st) st.set({ t }); tint(lit, t); o.textContent = hour(t); i.setAttribute('aria-valuetext', hour(t)); cb && cb(t); }; i.addEventListener('input', go); go(); return v => { i.value = Math.round(v * 100); go(); }; }

const low = innerWidth <= 900 ? { lift: .15, zoom: .88 } : { lift: .06 };
const NAME = { diamond: 'diamond', tanzanite: 'tanzanite', sapphire: 'sapphire', emerald: 'emerald', ruby: 'ruby', alexandrite: 'alexandrite', topaz: 'mystic topaz', larimar: 'larimar' };

if (page === 'home') {
  const lit = $('.story .pin'), wide = () => innerWidth > 900;
  const st = createStage($('.story .stage'), { stone: 'diamond', shape: 'oval', metal: 'yellow', shift: wide() ? .42 : 0, zoom: 1 });
  let touched = 0; const setT = dial($('.story .dial'), st, lit); $('.story .dial input').addEventListener('pointerdown', () => { touched = 1; });
  const fab = $('.wa'), says = $$('.say'), story = $('.story'), walk = $('.walk'), wi = $('.walk img');
  const scenes = [{ stone: 'diamond', explode: 0, rx: .62, ry: -.5, t: .1 }, { stone: 'diamond', explode: 1, rx: .42, ry: -.8, t: .42 }, { stone: 'tanzanite', explode: 0, rx: 1.0, ry: .35, t: .12 }, { stone: 'alexandrite', explode: 0, rx: .8, ry: .5, t: 1 }];
  let cur = -1; const on = () => {
    const r = story.getBoundingClientRect(); fab.classList.toggle('off', r.bottom > innerHeight * .5); const p = clamp(-r.top / (r.height - innerHeight)), n = Math.min(3, Math.floor(p * 4 * .999));
    if (n !== cur) { cur = n; says.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; }); const { t, ...s } = scenes[n]; st && st.set({ ...s, shift: wide() ? .42 : 0 }); if (!touched || n === 3 || n === 2) { touched = 0; setT(t); } }
    const w = walk.getBoundingClientRect(), q = clamp(-w.top / (w.height - innerHeight)); if (!calm) wi.style.transform = `scale(${1 + q * .55})`;
  }; addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on();
}

if (page === 'stones') {
  const DATA = JSON.parse($('#data').textContent), host = $('.split .stage'); let k = (location.hash.slice(1) in DATA) ? location.hash.slice(1) : 'tanzanite';
  const SH = { emerald: 'emerald', diamond: 'round', ruby: 'cushion', sapphire: 'oval', alexandrite: 'cushion', topaz: 'oval', larimar: 'oval', tanzanite: 'oval' };
  const st = createStage(host, { stone: k, shape: SH[k], solo: true, rx: .95, ry: -.3, ...low }); const setT = dial($('.dial', host), st, host);
  const show = (n, first) => { k = n; const d = DATA[n]; st && st.set({ stone: n, shape: SH[n] }); $('#sn').textContent = d.name; $('#sl').textContent = d.line; $('#sf').innerHTML = d.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join(''); $('#sw').href = wa(`Hi Allure Jewels, I'd like to see your ${NAME[n]} pieces. What do you have at the moment?`); $('#sr').href = `ring.html?s=${n}&c=${SH[n]}`; $$('.pick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === n)); $('#tn').textContent = d.try; $('#tb').onclick = () => { setT(d.to); host.scrollIntoView({ block: 'nearest' }); }; if (!first) history.replaceState(null, '', '#' + n); };
  $$('.pick button').forEach(b => b.onclick = () => show(b.dataset.k)); show(k, 1);
}

/* millimetres on this screen: 1 CSS px is a guess until a bank card is matched */
const mm = { get: () => +((() => { try { return localStorage.getItem('aj-pxmm'); } catch { return 0; } })()) || 0, set(v) { try { localStorage.setItem('aj-pxmm', v); } catch { /* private mode */ } } };

if (page === 'ring') {
  const q = new URLSearchParams(location.search), f = $('#rf'), host = $('.split .stage');
  const pick = (n, v) => { const e = v && $(`input[name=${n}][value="${CSS.escape(v)}"]`, f); if (e) e.checked = true; }; pick('stone', q.get('s')); pick('shape', q.get('c')); pick('metal', q.get('m')); pick('band', q.get('b')); if (q.get('w')) f.size.value = clamp(+q.get('w') || 1.5, .5, 4);
  const val = () => ({ stone: f.stone.value, shape: f.shape.value, metal: f.metal.value, band: f.band.value, size: +f.size.value });
  const st = createStage(host, { ...val(), ...low }); const t0 = clamp(+(q.get('l') || .1)); let t = t0, upd = null; const setT = dial($('.dial', host), st, host, v => { t = v; upd && upd(); });
  const MET = { yellow: 'yellow gold', white: 'white gold', rose: 'rose gold' }, BAND = { pave: 'small diamonds along the band', plain: 'a plain band' };
  upd = () => { const v = val(); st && st.set(v); $('#cz').textContent = v.size.toFixed(2).replace(/0$/, '') + ' ct look'; $('#st').textContent = `${{ oval: 'Oval', round: 'Round', cushion: 'Cushion', emerald: 'Emerald-cut' }[v.shape]} ${NAME[v.stone]}, ${MET[v.metal]}, ${BAND[v.band]}`;
    const u = new URL(location.href.split('?')[0]); u.search = new URLSearchParams({ s: v.stone, c: v.shape, m: v.metal, b: v.band, w: v.size, l: t.toFixed(2) }); $('#sh').dataset.u = u; $('#go').href = wa(`Hi Allure Jewels, I made this ring on your website: ${$('#st').textContent}, about ${v.size} ct.\n${u}\nDo you have something like it, and what would it cost?`); };
  f.addEventListener('input', upd); setT(t0); upd();
  $('#sh').onclick = async () => { const b = $('#sh'), u = b.dataset.u; try { if (navigator.share) await navigator.share({ title: 'A ring I like', url: u }); else { await navigator.clipboard.writeText(u); b.textContent = 'Link copied'; } } catch { /* closed */ } };
  const rs = $('#rs'); rs.onclick = () => { if (!mm.get()) { location.href = 'cruise-day.html#size'; return; } const on = rs.getAttribute('aria-pressed') !== 'true'; rs.setAttribute('aria-pressed', on); rs.textContent = on ? 'Back to close-up' : 'Show at real size'; st && st.set({ mm: on ? mm.get() : 0 }); }; if (!mm.get()) rs.textContent = 'Set up real size (1 min)';
}

if (page === 'day') {
  const f = $('#df'), fmt = m => { m = (m + 1440) % 1440; const h = Math.floor(m / 60), n = m % 60; return `${(h + 11) % 12 + 1}:${String(n).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const run = () => { const [h, m] = (f.aboard.value || '16:30').split(':').map(Number), all = h * 60 + m, walkM = +f.walk.value, stay = +f.stay.value; $('#wk').textContent = walkM + ' min'; let out = all - 45 - walkM; const early = out > 1020; if (early) out = 1020; const arrive = out - stay;
    $('#pl').innerHTML = [[arrive - walkM, 'Leave the ship'], [arrive, 'Walk into Allure Jewels'], [out, early ? 'The store closes at 5 pm' : 'Start walking back'], [all - 45, 'Back at the pier with 45 minutes spare'], [all, 'All aboard']].filter((r, i) => !(early && i === 3)).map(r => `<li><time>${fmt(r[0])}</time><span>${r[1]}</span></li>`).join('');
    const d = f.date.value ? new Date(f.date.value + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : ''; $('#pw').href = wa(`Hi Allure Jewels, I'm visiting Nassau${f.ship.value.trim() ? ' on ' + f.ship.value.trim() : ''}${d ? ' on ' + d : ''}. I'd like to come in around ${fmt(arrive)} to see ${f.what.value}. Could you have a few pieces ready?`); };
  f.addEventListener('input', run); f.addEventListener('submit', e => e.preventDefault()); run();
  const c = $('#cs'), r = $('#rd'); let px = mm.get() || 3.78; c.value = Math.round(px * 100);
  const size = () => { px = c.value / 100; document.documentElement.style.setProperty('--cw', px * 85.6 + 'px'); const d = +r.value / 10; $('.hold').style.setProperty('--rd', px * d + 'px'); const us = Math.round((d - 11.63) / .8128 * 2) / 2; $('#ro').textContent = `US size ${us}`; $('#rm').textContent = `${d.toFixed(1)} mm across the inside`; $('#rw').href = wa(`Hi Allure Jewels, my ring size is about US ${us} (${d.toFixed(1)} mm, measured on my phone). Can you check it when I come in?`); };
  c.addEventListener('input', () => { size(); mm.set(px); $('#cd').hidden = false; }); r.addEventListener('input', size); size();
}
