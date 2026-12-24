'use strict';
// Call Ghadi: shehar -> wahan ka time, chhutti, aur call karna hai ya nahi. Sab kuch phone mein hi chalta hai.
const $ = i => document.getElementById(i), G = window.G, IN = 'Asia/Kolkata';
const T = G.t.split('\n').map(r => { const [n, c, z, a] = r.split('|'); return { n, c, z: G.z[z], a: a ? a.split(',') : [] }; });
const low = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.'’-]/g, ' ').replace(/\s+/g, ' ').trim();
for (const t of T) { t.k = low(t.n); t.ak = t.a.map(low); }
// kaam ke din. JS: 0=Ravi ... 5=Shukra 6=Shani
const FS = 'OM QA KW BH SA JO EG LY IQ YE DZ SD SY BD MV PS IL'.split(' '), OFF = { IR: [5], AF: [5], DJ: [5], SO: [5], NP: [6], BN: [5, 0] };
const CITYFS = ['Kota Bharu', 'Kuala Terengganu', 'Alor Setar', 'Sungai Petani'];
const offDays = p => CITYFS.includes(p.n) && p.c === 'MY' ? [5, 6] : OFF[p.c] || (FS.includes(p.c) ? [5, 6] : [6, 0]);
const PRAY = 'AE PK MY ID MV BN TR MA TN SN BD NG'.split(' ');           // Shukravaar namaaz
const XMAS = c => (G.h[c] || []).some(h => h[0] === '261225');           // jahan Christmas ki chhutti hai
const NOEVE = 'IN BD PK LK MY ID JO SY EG LB'.split(' ');   // Christmas chhutti hai, par ek din pehle office poora din khule
const DIN = ['Ravivaar', 'Somvaar', 'Mangalvaar', 'Budhvaar', 'Guruvaar', 'Shukravaar', 'Shanivaar'], MA = 'Jan Feb Mar Apr May June July Aug Sept Oct Nov Dec'.split(' ');
const DF = {}; const df = z => DF[z] ||= new Intl.DateTimeFormat('en-GB', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const at = (z, ms) => { const o = {}; for (const p of df(z).formatToParts(ms)) o[p.type] = p.value; const d = new Date(Date.UTC(+o.year, o.month - 1, +o.day)); return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour, m: +o.minute, s: +o.second, wd: d.getUTCDay(), id: o.year.slice(2) + o.month + o.day, md: o.month + o.day, u: Date.UTC(+o.year, o.month - 1, +o.day, +o.hour, +o.minute) }; };
const clock = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`, pretty = s => s.replace(/ \(estimated\)/g, ', chaand par nirbhar').replace(/ \+ /g, ', ');
function holiday(c, id) { const h = (G.h[c] || []).find(x => x[0] === id); return h && h[1]; }
// ek pal ka faisla: go / may / no + wajah
function judge(p, ms) {
  const t = at(p.z, ms), x = t.h + t.m / 60, h = holiday(p.c, t.id);
  if (h) return ['no', `Aaj wahan chhutti hai: ${pretty(h)}`, 'Aaj mat karo'];
  if (offDays(p).includes(t.wd)) return ['no', `${DIN[t.wd]} ko wahan office band rehte hain`, 'Aaj mat karo'];
  if (x < 8) return ['no', x < 5 ? 'Wahan raat hai, log so rahe hain' : 'Wahan abhi subah subah hai', 'Abhi mat karo'];
  if (x >= 19.5) return ['no', 'Wahan raat ho gayi, office band', 'Abhi mat karo'];
  const eve = !NOEVE.includes(p.c) && (t.md === '1224' && XMAS(p.c)) || !NOEVE.includes(p.c) && t.md === '1231' && !!holiday(p.c, String(t.y + 1).slice(2) + '0101');
  if (eve && x >= 13) return ['may', `Kal tyohaar hai, kai office dopahar ko band ho jaate hain`, 'Shayad na uthayein'];
  if (p.c === 'AE' && t.wd === 5 && x >= 12) return ['may', 'UAE mein Shukravaar aadha din hota hai', 'Shayad na uthayein'];
  if (PRAY.includes(p.c) && t.wd === 5 && x >= 12 && x < 14.5) return ['may', 'Shukravaar ki namaaz ka waqt hai', 'Thoda ruko'];
  if (x < 9.25) return ['may', 'Office abhi khul rahe hain', 'Thoda ruko'];
  if (x >= 13 && x < 14) return ['may', 'Wahan khaane ka time hai', 'Thoda ruko'];
  if (x >= 17.5) return ['may', 'Office band hone ka time hai', 'Shayad na uthayein'];
  if (eve) return ['go', 'Kal tyohaar hai, isliye dopahar 1 baje se pehle hi karo', 'Haan, abhi call karo'];
  if (XMAS(p.c) && !NOEVE.includes(p.c) && (t.md > '1225' || t.md < '0104') && t.md !== '1231') return ['go', 'Office time hai. Par saal ke aakhir mein kuch log chhutti par hote hain', 'Haan, abhi call karo'];
  return ['go', 'Wahan office ka time chal raha hai', 'Haan, abhi call karo'];
}
const Q = 9e5;   // 15 minute
function window_(p, ms) { let a = Math.floor(ms / Q) * Q; if (judge(p, ms)[0] === 'go') { let b = a; while (judge(p, b)[0] === 'go') b += Q; return [ms, b, 1]; } for (let i = 0; i < 1400; i++, a += Q) if (a > ms && judge(p, a)[0] === 'go') { let b = a; while (judge(p, b)[0] === 'go') b += Q; return [a, b, 0]; } }
const dayName = (z, ms, now) => { const a = at(z, ms), n = at(z, now), k = Math.round((Date.UTC(a.y, a.mo - 1, a.d) - Date.UTC(n.y, n.mo - 1, n.d)) / 864e5); return k === 0 ? 'Aaj' : k === 1 ? 'Kal' : `${DIN[a.wd]} ${a.d} ${MA[a.mo - 1]}`; };
const tm = (z, ms) => { const a = at(z, ms); return clock(a.h, a.m); };
// ghadi ka chehra: din mein safed, raat mein gehra
function face(cv, t) {
  const g = cv.getContext('2d'), R = 200, day = t.h >= 6 && t.h < 18, ink = day ? '#16211c' : '#fff'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 400, 400); g.translate(R, R);
  g.fillStyle = day ? '#fff' : '#101c33'; g.beginPath(); g.arc(0, 0, 192, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = day ? 'rgba(22,33,28,.16)' : 'rgba(255,255,255,.3)'; g.stroke();
  g.fillStyle = ink; g.font = '700 38px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, s = Math.sin(a), c = -Math.cos(a), b = i % 5 === 0; g.strokeStyle = ink; g.globalAlpha = b ? 1 : .38; g.lineWidth = b ? 6 : 3; g.beginPath(); g.moveTo(s * 180, c * 180); g.lineTo(s * (b ? 164 : 172), c * (b ? 164 : 172)); g.stroke(); g.globalAlpha = 1; if (b) g.fillText(String(i / 5 || 12), s * 137, c * 137 + 2); }
  const hand = (a, l, w, col) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(-Math.sin(a) * 22, Math.cos(a) * 22); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); };
  hand((t.h % 12 + t.m / 60) * Math.PI / 6, 86, 15, ink); hand((t.m + t.s / 60) * Math.PI / 30, 138, 9, ink); hand(t.s * Math.PI / 30, 152, 4, '#e2452f'); g.fillStyle = '#e2452f'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
}
const SHORT = { uae: 'AE', uk: 'GB', usa: 'US', dubai: null, ksa: 'SA', england: 'GB', 'संयुक्त अरब अमीरात': 'AE', 'केन्या': 'KE', 'ओमान': 'OM', 'कतर': 'QA', 'थाईलैंड': 'TH', 'मलेशिया': 'MY', 'श्रीलंका': 'LK', 'दक्षिण अफ्रीका': 'ZA', 'मालदीव': 'MV', 'सऊदी अरब': 'SA', 'कुवैत': 'KW', 'बहरीन': 'BH', 'तंजानिया': 'TZ', 'मॉरीशस': 'MU', 'सिंगापुर': 'SG' };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } phone(); } };
// Android app ke andar: widget ko shehar batao
const row = p => [p.n, p.c, p.z]; function phone() { try { if (window.Phone) window.Phone.save(JSON.stringify(my.map(k => row(find(...k.split("|"))))), JSON.stringify(row(P))); } catch { /* */ } }
const find = (n, c) => T.find(t => t.n === n && t.c === c), key = p => p.n + '|' + p.c;
let my = store.get('my', ['Nairobi|KE', 'Bangkok|TH', 'Salalah|OM', 'Abu Dhabi|AE', 'Nassau|BS']).filter(k => find(...k.split('|')));
let P = (() => { const u = new URLSearchParams(location.search).get('q'); return (u && search(u)[0]) || find(...store.get('last', 'Nairobi|KE').split('|')) || T[0]; })(), minute = -1;
function slow(now) {
  const [s, why, ans] = judge(P, now), t = at(P.z, now), i = at(IN, now), w = window_(P, now); document.body.dataset.s = s; document.querySelector('meta[name=theme-color]').content = { go: '#0b6b41', may: '#f3ab1b', no: '#a5231c' }[s];
  $('ans').textContent = ans; $('why').textContent = why; $('n2').textContent = P.n + ', ' + G.c[P.c]; $('d1').textContent = `${DIN[i.wd]}, ${i.d} ${MA[i.mo - 1]}`; $('d2').textContent = `${DIN[t.wd]}, ${t.d} ${MA[t.mo - 1]}`;
  const m = Math.round((t.u - i.u) / 6e4), a = Math.abs(m), hm = [Math.floor(a / 60) && Math.floor(a / 60) + ' ghante', a % 60 && a % 60 + ' minute'].filter(Boolean).join(' '); $('diff').textContent = m === 0 ? 'Wahan aur India ka time ek hi hai' : `${P.n} India se ${hm} ${m < 0 ? 'peeche' : 'aage'} hai`;
  $('next').innerHTML = ''; const h = document.createElement('h2'), b = document.createElement('b'), pp = document.createElement('p'); pp.className = 's';
  if (w) { h.textContent = w[2] ? 'Kab tak call kar sakte ho' : 'Agla sahi time (India)'; b.textContent = w[2] ? `Aaj ${tm(IN, w[1])} tak` : `${dayName(IN, w[0], now)}, ${tm(IN, w[0])} se ${tm(IN, w[1])}`; pp.textContent = `Us waqt wahan ${tm(P.z, w[2] ? w[1] : w[0])}${w[2] ? ' honge' : ' se ' + tm(P.z, w[1]) + ' ka time hoga'}`; } $('next').append(h, b, pp);
  const st = now - (i.h * 3600 + i.m * 60 + i.s) * 1e3; $('bar').innerHTML = Array.from({ length: 48 }, (_, k) => `<i class="${{ go: 'g', may: 'a', no: 'r' }[judge(P, st + k * 18e5 + 6e4)[0]]}"></i>`).join('') + `<u style="left:${(now - st) / 864e3}%"></u>`; $('tick').innerHTML = ['12 AM', '6 AM', '12 PM', '6 PM', '12 AM'].map(x => `<span>${x}</span>`).join('');
  const H = (G.h[P.c] || []).filter(x => x[0] >= t.id).slice(0, 4); $('hol').innerHTML = ''; for (const x of H) { const li = document.createElement('li'), c = document.createElement('b'), d = document.createElement('span'); c.textContent = x[0] === t.id ? 'Aaj' : `${+x[0].slice(4)} ${MA[x[0].slice(2, 4) - 1]}`; d.textContent = pretty(x[1]); li.append(c, d); $('hol').append(li); } if (!H.length) $('hol').innerHTML = '<li>Iski jaankari nahi hai</li>';
  $('my').innerHTML = ''; for (const k of my) { const p = find(...k.split('|')), j = judge(p, now), li = document.createElement('li'), go = document.createElement('button'), del = document.createElement('button'); go.type = del.type = 'button'; go.className = 'go'; go.innerHTML = `<i class="${j[0]}"></i><b></b><em>${tm(p.z, now)}</em><small></small>`; go.querySelector('b').textContent = p.n; go.querySelector('small').textContent = j[1]; go.onclick = () => pick(p); del.className = 'del'; del.textContent = '✕'; del.setAttribute('aria-label', p.n + ' hatao'); del.onclick = () => { my = my.filter(z => z !== k); store.set('my', my); minute = -1; }; li.append(go, del); $('my').append(li); }
  $('save').hidden = my.includes(key(P));
}
function tick() { const now = Date.now() + (window.__shift || 0), t = at(P.z, now), i = at(IN, now); face($('c1'), i); face($('c2'), t); $('t1').textContent = clock(i.h, i.m); $('t2').textContent = clock(t.h, t.m); const m = Math.floor(now / 6e4); if (m !== minute) { minute = m; slow(now); } }
function pick(p) { P = p; store.set('last', key(p)); minute = -1; $('q').value = ''; $('x').hidden = true; shut(); $('q').blur(); tick(); scrollTo({ top: 0 }); }
// khoj: shehar, desh, Hindi naam, aur chhoti spelling galti
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; }
function search(raw) {
  const [a, b] = raw.split(','), q = low(a).replace(/^st /, 'saint '), qc = b ? low(b) : ''; if (!q) return []; const out = [], cs = Object.entries(G.c), many = q.length > 1 ? cs.filter(c => low(c[1]).startsWith(q)).map(c => c[0]) : [], cc = SHORT[q] || SHORT[a.trim()] || (cs.find(c => low(c[1]) === q) || cs.find(c => q.length > 2 && low(c[1]).startsWith(q)) || [])[0], parts = q.split(' ');
  const last = parts.length > 1 && (SHORT[parts.at(-1)] || (cs.find(c => low(c[1]) === parts.at(-1)) || cs.find(c => low(c[1]) === parts.slice(-2).join(' ')) || [])[0]);
  for (let i = 0; i < T.length; i++) { const t = T[i]; let s = t.k === q ? 0 : t.ak.includes(q) ? 1 : t.k.startsWith(q) ? 2 : t.ak.some(x => x.startsWith(q)) ? 3 : t.c === cc ? 4 : last && t.c === last && q.startsWith(t.k) ? 0 : 9; if (qc && s < 9 && !low(G.c[t.c]).startsWith(qc) && SHORT[qc] !== t.c) s += 5; if (s < 9) out.push([s === 0 && i > 4000 ? 2 : s, i, t]); }
  if (!out.length && q.length > 3) for (let i = 0; i < 9000; i++) { const d = lev(q, T[i].k); if (d <= (q.length > 6 ? 2 : 1)) out.push([d, i, T[i]]); }
  const lead = many.map(c => T.findIndex(t => t.c === c)).filter(i => i >= 0).slice(0, 5); for (const i of lead) { const o = out.find(x => x[1] === i); if (o) o[0] = Math.min(o[0], 1.5); else out.push([1.5, i, T[i]]); }
  return out.sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, 7).map(x => x[2]);
}
let R = [], sel = 0; const shut = () => { $('l').hidden = true; $('q').setAttribute('aria-expanded', 'false'); };
function show() { const v = $('q').value.trim(); $('x').hidden = !v; if (!v) return shut(); R = search(v); sel = 0; $('l').innerHTML = ''; if (!R.length) { const li = document.createElement('li'); li.textContent = 'Nahi mila. Bade shehar ya desh ka naam likho'; $('l').append(li); } R.forEach((p, i) => { const li = document.createElement('li'), s = document.createElement('small'); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === 0); li.textContent = p.n; s.textContent = G.c[p.c] + ', ' + tm(p.z, Date.now()); li.append(s); li.onpointerdown = e => e.preventDefault(); li.onclick = () => pick(p); $('l').append(li); }); $('l').hidden = false; $('q').setAttribute('aria-expanded', 'true'); }
$('q').oninput = show; $('q').onfocus = show; $('q').onblur = () => setTimeout(shut, 150); $('x').onclick = () => { $('q').value = ''; show(); $('q').focus(); };
$('q').onkeydown = e => { if (/Arrow(Up|Down)/.test(e.key) && R.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + R.length) % R.length; [...$('l').children].forEach((x, i) => x.setAttribute('aria-selected', i === sel)); } if (e.key === 'Escape') shut(); };
$('f').onsubmit = e => { e.preventDefault(); if (!$('l').hidden && R[sel]) pick(R[sel]); };
$('save').onclick = () => { my = [key(P), ...my.filter(k => k !== key(P))].slice(0, 20); store.set('my', my); minute = -1; tick(); };
let ip; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ip = e; $('inst').hidden = false; }); $('inst').onclick = async () => { if (ip) { ip.prompt(); await ip.userChoice; ip = null; $('inst').hidden = true; } }; addEventListener('appinstalled', () => { $('inst').hidden = true; });
if (window.Phone) $('kaise').hidden = true; else if (/Android/.test(navigator.userAgent)) $('apk').hidden = false;
tick(); phone(); setInterval(() => { if (!document.hidden) tick(); }, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { minute = -1; tick(); } });
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => { });
