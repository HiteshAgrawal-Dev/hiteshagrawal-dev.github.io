// main.js : hall ki kahani (scroll), kitne mehmaan, card ka studio, mehmaanon ki ginti, do phone
(() => {
'use strict';
const { clamp, mix, sm, rnd } = R, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), BASE = location.href.split(/[?#]/)[0].replace(/index\.html$/, ''), CARD = BASE + 'card/', HALL = '917078374399';
if (Q.get('u') && Q.get('v') || Q.get('c')) { location.replace('card/' + location.search); return }   // purane link bhi chalein
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } } };
const aaj = R.iso(new Date()), C = Object.assign({ f: 'shaadi', ds: '0', d: '2027-02-20' > aaj ? '2027-02-20' : R.iso(new Date(Date.now() + 45 * 864e5)), t: '19:30', p: '', k: '', u: '', v: '' }, ls.get('soul-card') || {});
if (!C.k) C.k = Math.random().toString(36).slice(2, 8); if (C.d < aaj) C.d = R.iso(new Date(Date.now() + 45 * 864e5));
const naam = () => ({ ...C, u: C.u || 'नेहा', v: C.v || 'अर्जुन' }), pehla = s => { s = R.saaf(s, 40); return s.length > 9 && s.includes(' ') ? s.split(' ')[0] : s };

/* =====================================================  KAHANI  */
const cv = $('#c'), g = R.gl(cv), dia = $('#dia'), pn = $('#pn'), notes = $$('.no'); let W = 1, H = 1, D = 1, q = 1, avg = 16, fc = 0, Pt = 0, Pq = 0, dikh = 1, T = 0, last = 0, gin = 400, sky = () => { };
const sc = () => { const r = dia.getBoundingClientRect(), d = r.height - H - pn.offsetHeight * .5; Pt = clamp(-r.top / d * 6, 0, 6) };
if (g) {
  const N = 1400, GU = 1000, P = R.prog(g, R.VQ, R.PHOTO), full = R.full(g), L = R.Lights(g, N, 120), G = R.Glow(g), TX = {}, SON = [1, .80, .46], GUL = [1, .24, .40], SAF = [.88, .94, 1], FN = '800 $px "Anek Devanagari"';
  // P: phone par, Q: chaudi screen par. k: photo ka kitna hissa, (x,y): photo ka bindu, a: wo screen par kitni oonchai par. po: agla darwaaza
  const SC = [
    { f: 'lawn', ar: 1.7778, m: 0, P: [.60, .475, .655, .585], Q: [1, .5, .655, .74], po: [.458, .545, .052, .09] },
    { f: 'gate', ar: 1.5, m: 0, P: [.60, .53, .66, .60], Q: [.98, .5, .6, .6], po: [.525, .50, .085, .16] },
    { f: 'raasta', ar: 2.162, m: 1, P: [.36, .48, .56, .50], Q: [.80, .48, .5, .5], po: [.48, .59, .078, .14] },
    { f: 'khana', ar: 1.7778, m: 0, P: [.58, .47, .68, .585], Q: [.98, .5, .6, .6], po: [.471, .595, .05, .09] },
    { f: 'hall', ar: 1.5, m: 1, P: [.42, .44, .52, .50], Q: [.95, .5, .5, .5], po: [.335, .39, .075, .08] },
    { f: 'stage', ar: 1.7778, m: 1, P: [.315, .5, .47, .47], Q: [.92, .5, .42, .46], po: [.5, .4, .2, .2] },
    { f: 'lawn', ar: 1.7778, m: 0, P: [.62, .475, .655, .345], Q: [1, .5, .655, .50], po: [.458, .545, .052, .09] }];
  const CN = [0, 100, 180, 300, 420, 422, 0], JG = ['', 'दरवाज़े से अंदर', 'रास्ते पर', 'खाने के लॉन में', 'हॉल में बैठ गए', 'और दो लोग स्टेज पर', 'मेहमान लॉन पर']; let V = [];
  SC.forEach((s, i) => { if (TX[s.f]) return; TX[s.f] = R.tex(g); setTimeout(() => { const t = R.tex(g, s.f + '.webp', { wrap: 1, cb: () => TX[s.f] = t }) }, i ? 250 + 160 * i : 0) });
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; D = Math.min(devicePixelRatio || 1, 1.6) * q; cv.width = Math.round(W * D); cv.height = Math.round(H * D); const w = sm(.62, 1.45, W / H); V = SC.map(s => ({ ar: s.ar, po: s.po, m: s.m, f: s.f, k: mix(s.P[0], s.Q[0], w), x: mix(s.P[1], s.Q[1], w), y: mix(s.P[2], s.Q[2], w), a: mix(s.P[3], s.Q[3], w) })); jagah(); sc() };
  // zameen par ek chaukona: u daayein-baayein, v paas se door
  const zam = (z, u, v) => { const wn = z[1][0] - z[0][0], wf = z[2][0] - z[3][0], w = 1 / mix(1 / wn, 1 / wf, v), p = (wn - w) / (wn - wf); return [mix(mix(z[0][0], z[1][0], u), mix(z[3][0], z[2][0], u), p), mix(mix(z[0][1], z[1][1], u), mix(z[3][1], z[2][1], u), p), w / wn] };
  const ZG = [[.22, 1.0], [.82, 1.0], [.59, .655], [.44, .655]], ZR = [[.18, 1.0], [.76, 1.0], [.595, .76], [.375, .76]], ZL = [[.06, 1.04], [.90, 1.04], [.78, .672], [.20, .672]], ZH1 = [[-.02, .92], [.80, .86], [.47, .485], [.05, .485]], ZH2 = [[.70, .63], [1.0, .65], [.80, .495], [.49, .495]], ZK = [[.16, .73, .055], [.04, .74, .03], [.66, .715, .03], [.75, .80, .10], [.92, .74, .06], [.84, .71, .05], [.47, .70, .05], [.30, .76, .10], [.52, .82, .16]];
  // har drishya mein har roshni ki jagah: photo ke bindu mein [u, v, size, chamak, rang]
  const J = SC.map(() => new Float32Array(N * 5)), set = (s, i, u, v, z, a, c = 0) => J[s].set([u, v, z, a, c], i * 5), RG = [SON, GUL, SAF], lv = new Float32Array(N);
  const jagah = () => {
    for (let i = 0; i < N; i++) {
      const a = rnd(i), b = rnd(i + 311), c = rnd(i + 97); for (let s = 1; s < 6; s++) set(s, i, 0, 0, 0, 0);
      if (i < CN[3]) { const k = ZK[i % 9], r = Math.sqrt(a), an = b * 6.283, v = k[1] + Math.sin(an) * k[2] * r * .55, z = sm(.66, .95, v); set(3, i, k[0] + Math.cos(an) * k[2] * r, v - .03 - z * .05, 11 + 12 * z, .95) }
      if (i < CN[4]) { const l = i % 3, z = l ? zam(ZH1, (Math.floor(a * 7) + .5 + (c - .5) * .5) / 7, (Math.floor(b * 9) + .4 + (c - .5) * .3) / 9) : zam(ZH2, (Math.floor(a * 5) + .5) / 5, (Math.floor(b * 7) + .5) / 7); set(4, i, z[0], z[1] - .055 * z[2], 10 + 18 * z[2], .95) }
      if (i < CN[5]) { if (i < 2) set(5, i, .5, .60, 54, 1, i); else { const l = i % 3, an = Math.PI * (1.04 - 1.08 * ((i - 2) / 420)), r = .215 + l * .026; set(5, i, .5 + Math.cos(an) * r * mix(.62, 1, sm(.62, 1.45, W / H)), .70 - Math.sin(an) * r * 1.85, 11, .92) } }
    } lawnBharo(); sky(1);
  };
  const lawnBharo = () => { const n = gin, r = Math.max(4, Math.round(Math.sqrt(n / 2.1))), m = Math.ceil(n / r); for (let i = 0; i < GU; i++) { if (i >= n) { set(6, i, .47, .66, 6, 0); continue } const a = i % m, b = Math.floor(i / m), z = zam(ZL, (a + .5 + (b & 1 ? .25 : -.25)) / m, (b + .3) / (r + .2)); set(6, i, z[0] + (rnd(i) - .5) * .006, z[1] - .016 * z[2], mix(7, 15, z[2]), 1) } };
  // aasmaan mein likhna: s = 0 (shuru) ya 6 (aakhir)
  let bari = 0, kab = 0, key = ['', ''];
  const likho = (s, Ls, cs, from) => {
    const v = V[s], V0 = R.view(v, W, H, 0), ch = W / H > 1, top = Math.max(s ? 20 : 70, H * (s ? .05 : .115)), bh = W / v.k / v.ar * .36, h = Math.max(70, H * v.a - bh - top - 8), w = Math.min(W * .88, h * (ch ? 6.6 : 3.4)), p = R.likh(Ls, w, h, N - from, FN, 4.5), n = p.length; p.sort((a, b) => a[0] - b[0]); const id = []; for (let i = from; i < N; i++) id.push(i); id.sort((a, b) => L.x[a] - L.x[b]); const use = new Set();
    for (let j = 0; j < n; j++) { const i = id[Math.floor(j * id.length / n)], x = (W - w) / 2 + p[j][0], y = top + p[j][1]; use.add(i); set(s, i, (x / W - .5) * V0[2] + V0[0], (y / H - .5) * V0[3] + V0[1], p[j][2] === 1 ? 17 : 13.5, 1, p[j][2]) }
    for (const i of id) if (!use.has(i)) { if (s) set(s, i, rnd(i) * .9, -.2, 8, 0); else { const z = zam(ZL, rnd(i), rnd(i + 9)); set(s, i, z[0], z[1] - .01, 5 + 8 * z[2], .55) } }
  };
  sky = phir => {
    if (!V.length) return; const ch = W / H > 1, a = pehla(C.u), b = pehla(C.v), do2 = C.u || C.v, n = naam();
    if (bari === 0 && !do2) likho(0, ch ? [{ t: 'The SOULMATES', h: 1, c: 0 }] : [{ t: 'SOUL', h: .5, c: 0 }, { t: 'MATES', h: .5, c: 0 }], 0, 300);
    else likho(0, ch ? [{ t: pehla(n.u) + ' ♥ ' + pehla(n.v), h: 1, c: 0 }] : [{ t: pehla(n.u), h: .37, c: 0 }, { dil: 1, h: .26, c: 1, n: 30 }, { t: pehla(n.v), h: .37, c: 0 }], 0, 300);
    for (let i = 0; i < 300; i++) { const z = zam(ZL, rnd(i), rnd(i + 9)); set(0, i, z[0], z[1] - .01, 5 + 9 * z[2], .6) }
    const [dn, mh] = R.din(C.d, { day: 'numeric', month: 'long' }).split(' '); likho(6, [{ t: dn + ' ' + mh, h: 1, c: 2 }], 0, GU); kab = T + (do2 ? 1e9 : bari ? 5.2 : 4.2);
  };
  addEventListener('ginti', () => lawnBharo());
  const px = (A, i, s) => J[s][i * 5 + A];
  const frame = ms => {
    requestAnimationFrame(frame); const t = ms / 1000; let dt = t - last; last = t; if (!dikh || document.hidden) return; if (dt > .25) dt = .016; dt = clamp(dt, .001, .034); T += dt;
    avg += (dt * 1000 - avg) * .05; if (++fc > 70 && avg > 23 && q > .56) { q *= .82; fc = 0; avg = 16; size() }
    Pq += (Pt - Pq) * (1 - Math.exp(-dt * 13)); if (Math.abs(Pt - Pq) < .0004) Pq = Pt; if (T > kab && Pq < .5) { bari ^= 1; sky() }
    const s = Math.min(5, Math.floor(Pq)), f = Pq - s, cu = s === 5 ? 1 : 0, A = V[s], B = V[s + 1], z = cu ? .10 * f : .24 * f + .76 * sm(.40, 1, f), e = sm(.38, .97, f), a = R.view(A, W, H, z), b0 = R.view(B, W, H, 0), sB = cu ? 1 : Math.pow(a[4] / a[2], .62), b = [b0[0], b0[1], b0[2] / sB, b0[3] / sB], pc = cu ? [.5, .5] : [(A.po[0] - a[0]) / a[2] + .5, (A.po[1] - a[1]) / a[3] + .5], zA = Math.pow(A.k / a[2], .7), zB = Math.pow(sB, .7), tr = e * (1 - e) * 4;
    // chalte hue mehmaan (darwaaza aur raasta)
    for (const [S, Z, n, sp] of [[1, ZG, CN[1], .055], [2, ZR, CN[2], .05]]) if (S === s || S === s + 1) for (let i = 0; i < n; i++) { const v = (rnd(i + 41) + T * sp * (.7 + .6 * rnd(i + 8))) % 1, m = zam(Z, .07 + .86 * rnd(i + 23), v); if (v < lv[i] - .5) { const k = S === s ? [((m[0] - a[0]) / a[2] + .5) * W, ((m[1] - a[1]) / a[3] + .5) * H] : [((m[0] - b[0]) / b[2] + pc[0]) * W, ((m[1] - b[1]) / b[3] + pc[1]) * H]; L.put(i, k[0], k[1]); L.a[i] = 0 } lv[i] = v; set(S, i, m[0], m[1] - .055 * m[2], 9 + 23 * m[2], sm(0, .10, v) * sm(1, .86, v)) }
    // do roshniyan ek doosre ke paas
    if (s >= 4) { const r = .085 * (1 - sm(5.0, 5.34, Pq)) + .020, w = T * 1.3; set(5, 0, .5 + Math.cos(w) * r, .60 + Math.sin(w) * r * .5, 54, 1, 0); set(5, 1, .5 - Math.cos(w) * r, .60 - Math.sin(w) * r * .5, 54, 1, 1) }
    const Ja = J[s], Jb = J[s + 1], cx = pc[0] * W, cy = pc[1] * H;
    for (let i = 0; i < N; i++) {
      const k = i * 5, aa = Ja[k + 3], ab = e > 0 ? Jb[k + 3] : 0; if (aa < .01 && ab < .01) { L.ta[i] = 0; if (L.a[i] < .01) { L.x[i] = L.tx[i] = cx; L.y[i] = L.ty[i] = cy; L.vx[i] = L.vy[i] = 0 } continue }
      const h = clamp(e * 1.45 - rnd(i) * .45), u = h * h * (3 - 2 * h); let xa = ((Ja[k] - a[0]) / a[2] + .5) * W, ya = ((Ja[k + 1] - a[1]) / a[3] + .5) * H, xb = ((Jb[k] - b[0]) / b[2] + pc[0]) * W, yb = ((Jb[k + 1] - b[1]) / b[3] + pc[1]) * H; if (aa < .01) { xa = cx; ya = cy } if (ab < .01) { xb = xa; yb = ya }
      L.to(i, mix(xa, xb, u), mix(ya, yb, u), mix(Ja[k + 2] * zA, (ab < .01 ? Ja[k + 2] : Jb[k + 2]) * zB, u) * (1 + .5 * tr * (rnd(i + 5) > .8)), mix(aa, ab, u), RG[u > .5 ? Jb[k + 4] : Ja[k + 4]]);
    }
    L.step(T, dt, fx, fy, fr && (Pq < .4 || Pq > 5.6) ? 78 : 0, mix(1, 3.4, sm(.04, .3, Math.min(Pq, 6 - Pq))));
    G.render(L, W, H); g.viewport(0, 0, cv.width, cv.height); P.use(); R.bind(g, 0, TX[A.f]); R.bind(g, 1, TX[B.f]); R.bind(g, 2, G); g.uniform1i(P('A'), 0); g.uniform1i(P('B'), 1); g.uniform1i(P('L'), 2);
    g.uniform4f(P('va'), a[0], a[1], a[2], a[3]); g.uniform4f(P('vb'), ...b); const gw = mix(1, Math.max(a[2] / A.po[2], a[3] / A.po[3]) * .5 * 1.55, e * e); g.uniform4f(P('po'), A.po[0], A.po[1], A.po[2] * gw, A.po[3] * gw); g.uniform2f(P('pc'), pc[0], pc[1]); g.uniform2f(P('R'), W, H); g.uniform1f(P('e'), e); g.uniform1f(P('bl'), cu ? 0 : .20 * sm(.44, .74, f) * sm(1, .84, f)); g.uniform1f(P('cu'), cu); g.uniform1f(P('t'), T); g.uniform1f(P('ma'), A.m); g.uniform1f(P('mb'), B.m); g.uniform1f(P('la'), R.lod(TX[A.f], a[2], W, D)); g.uniform1f(P('lb'), R.lod(TX[B.f], b[2], W, D)); g.uniform1f(P('gr'), mix(.92, .35, sm(5.3, 5.9, Pq))); g.uniform3f(P('wv'), 0, 0, -1); full(); L.draw(W, H, D);
    // likhai
    for (const n of notes) { const i = +n.dataset.i, d = Pq - i, o = i ? sm(-.34, -.10, d) * (1 - sm(.24, .46, d)) : 1 - sm(.16, .36, d); n.style.opacity = o; n.style.visibility = o > .01 ? 'visible' : 'hidden'; n.style.transform = `translateY(${(-d * 46).toFixed(1)}px)` }
    const nn = Math.round(Pq > 5 ? mix(CN[5], gin, sm(5.35, 5.85, Pq)) : mix(CN[s], CN[s + 1], sm(.42, .92, f))); if (nn !== hnn) { hnn = nn; $('#hn').textContent = nn.toLocaleString('en-IN') } const jj = Math.round(Pq); if (jj !== hjj) { hjj = jj; $('#hj').textContent = JG[jj] || 'मेहमान आ चुके' } $('#hu').style.opacity = sm(.42, .62, Pq) * (1 - sm(5.25, 5.5, Pq)); const tb = Pq > 5.35; if (tb !== tbb) { tbb = tb; $('#tq').style.opacity = tb ? 0 : 1; $('#tq').style.visibility = tb ? 'hidden' : 'visible' }
  };
  let hnn = -1, hjj = -1, tbb = null, fx = 0, fy = 0, fr = 0; const mv = e => { const b = cv.getBoundingClientRect(); fx = e.clientX - b.left; fy = e.clientY - b.top };
  cv.addEventListener('pointerdown', e => { fr = 1; mv(e) }); cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') fr = 1; mv(e) }); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(x, () => fr = 0);
  const go = () => { size(); for (let i = 0; i < N; i++) { const z = zam(ZL, rnd(i), rnd(i + 9)), v = R.view(V[0], W, H, 0); L.put(i, ((z[0] - v[0]) / v[2] + .5) * W, ((z[1] - v[1]) / v[3] + .5) * H) } requestAnimationFrame(frame) };
  Promise.race([document.fonts.load('800 60px "Anek Devanagari"', 'नेहाअर्जुन SOULMATES0123'), new Promise(r => setTimeout(r, 2200))]).then(go, go);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dikh = 0 }); cv.addEventListener('webglcontextrestored', () => location.reload());
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(cv.clientWidth - W) > 2 || Math.abs(cv.clientHeight - H) > 40) size(); sc() }, 140) }); new IntersectionObserver(e => { dikh = e[0].isIntersecting; fc = 0 }, { rootMargin: '60px' }).observe(dia);
} else { cv.replaceWith(Object.assign(new Image(), { src: 'lawn.webp', style: 'width:100%;height:100%;object-fit:cover' })); H = innerHeight; notes.forEach((n, i) => { if (!i) { n.style.opacity = 1; n.style.visibility = 'visible' } else n.remove() }); dia.style.height = '200svh' }
addEventListener('scroll', sc, { passive: true }); sc();

/* =====================================================  NAAM aur TAREEKH : sab jagah ek saath  */
let st; const bhej = phir => { clearTimeout(st); st = setTimeout(() => { ls.set('soul-card', C); sky(); ifr?.contentWindow?.postMessage({ t: 'card', d: { ...naam(), g: abhi }, phir }, location.origin); linkk() }, 320) };
const tx = (id, k) => { const e = $(id); e.value = C[k]; e.addEventListener('input', () => { C[k] = R.saaf(e.value, 22); for (const o of pair[k]) if ($(o) !== e) $(o).value = C[k]; bhej() }) }, pair = { u: ['#u0', '#u'], v: ['#v0', '#v'] };
for (const k of ['u', 'v']) for (const id of pair[k]) tx(id, k);
const tar = ['#fd', '#kd']; for (const id of tar) { const e = $(id); e.min = aaj; e.value = C.d; e.addEventListener('change', () => { if (!e.value) return; C.d = e.value; for (const o of tar) $(o).value = C.d; puchh(); bhej() }) }
$('#kf').value = C.f; $('#kf').onchange = e => { C.f = e.target.value; bhej() }; $('#kt').value = C.t; $('#kt').onchange = e => { C.t = e.target.value || '19:30'; bhej() }; $('#kp').value = C.p; $('#kp').oninput = e => { C.p = e.target.value.replace(/[^\d+]/g, '').slice(0, 15); bhej() };
const puchh = () => { const n = naam(), kn = $('#fk').value, x = ['नमस्ते The SOULMATES, मैंने आपकी वेबसाइट देखी।', `काम: ${kn}`, `तारीख: ${R.din(C.d)}`, `मेहमान: लगभग ${gin}`, 'क्या यह तारीख खाली है?']; $('#wa').href = `https://wa.me/${HALL}?text=${encodeURIComponent(x.join('\n'))}` };
const nr = $('#nr'), sl = () => { gin = +nr.value; $('#no').textContent = gin.toLocaleString('en-IN'); nr.style.setProperty('--v', (gin - 50) / 9.5 + '%'); dispatchEvent(new Event('ginti')); puchh() }; nr.oninput = sl; $('#fk').onchange = puchh; sl();

/* =====================================================  CARD STUDIO  */
const KH = ['एक बल्ब कम है, इसलिए पूरा हॉल अँधेरे में है। मेहमान अपनी रोशनी लगाता है, आपका हॉल जगमगा उठता है।', 'आखिरी शीशा मेहमान लगाता है। हर शीशे में आपका हॉल दिखता है, और वो चाहे तो खुद को भी देख ले।', 'चाँद पानी में गिरा है, मेहमान उसे आसमान में रखता है। चाँद वही है जो उस रात सच में निकलेगा।', 'एक फूल कम है। मेहमान उसे पिरोता है, गेंदे का परदा खुल जाता है। लड़ियों को हाथ लगाकर देखिए।'];
let ifr = null, abhi = 'शर्मा जी'; const fr = $('#fr'), naap = () => { if (ifr) ifr.style.transform = `scale(${fr.clientWidth / 390})` };
const linkk = () => { const n = naam(); $('#ko').href = R.cardLink(CARD, { ...n, g: '' }); const b = R.cardLink(CARD, { ...n, ds: '0', g: '' }); $('#j1').href = b + '&jod=2,1'; $('#j2').href = 'https://wa.me/?text=' + encodeURIComponent('इसे दूसरे फ़ोन पर खोलिए और दोनों फ़ोन सटाकर रखिए: ' + b + '&jod=2,2') };
const chuno = (i, chup) => { C.ds = String(i); $$('#tm button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('#td').textContent = KH[i]; if (!chup) bhej(1) };
$$('#tm button').forEach((b, i) => b.onclick = () => { chuno(i); if (innerWidth < 900) fr.scrollIntoView({ behavior: 'smooth', block: 'center' }) }); chuno(+C.ds || 0, 1); linkk();
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); ifr = document.createElement('iframe'); ifr.title = 'कार्ड का नमूना'; ifr.src = R.cardLink('card/', { ...naam(), g: abhi }) + '&pv=1'; fr.append(ifr); naap() }, { rootMargin: '500px' }).observe(fr); addEventListener('resize', naap);

/* =====================================================  MEHMAAN  */
const NM = { list: [{ g: 'शर्मा जी', st: 2, n: 4, kh: 0 }, { g: 'बुआ जी', st: 2, n: 6, kh: 0 }, { g: 'इमरान भाई', st: 1 }, { g: 'ऑफ़िस वाले', st: 2, n: 9, kh: 2 }, { g: 'रोहित', st: 0 }], eg: 1 };   // st: 0 bhejna hai, 1 bheja, 2 aa rahe, 3 nahi
let M = ls.get('soul-mehmaan') || NM; const bachao = () => { if (!M.eg) ls.set('soul-mehmaan', M) }, KA = ['शाकाहारी', 'मांसाहारी', 'दोनों तरह का खाना'];
const aana = () => M.list.reduce((a, x) => a + (x.st === 2 ? x.n : 0), 0); let gn = [0, 0, 0];
const suchi = () => {
  $('#gl').replaceChildren(...M.list.map((x, i) => { const l = document.createElement('li'), b = document.createElement('b'), s = document.createElement('small'), d = document.createElement('div'), b1 = document.createElement('button'), b2 = document.createElement('button'); b.textContent = x.g; s.textContent = ['कार्ड भेजना बाकी', 'कार्ड भेजा, जवाब बाकी', `${x.n} लोग आ रहे हैं, ${KA[x.kh || 0]}`, 'नहीं आ पाएँगे'][x.st]; if (x.st === 2) s.className = 'ha'; d.className = 'x'; b1.textContent = 'देखिए'; b1.onclick = () => { abhi = x.g; bhej(1); fr.scrollIntoView({ behavior: 'smooth', block: 'center' }) }; b2.textContent = x.st ? 'फिर भेजें' : 'भेजें'; if (!x.st) b2.className = 's'; b2.onclick = () => dena(i); d.append(b1, b2); l.append(b, d, s); return l }));
  $('#gz').hidden = !M.eg; const n = aana(), v = M.list.filter(x => x.st).length, w = M.list.filter(x => x.st === 1).length, c = naam(), kk = [0, 1, 2].map(k => M.list.reduce((a, x) => a + (x.st === 2 && (x.kh || 0) === k ? x.n : 0), 0)); gino([v, n, w]); ROS.n = n;
  $('#gh').href = `https://wa.me/${HALL}?text=${encodeURIComponent(`नमस्ते The SOULMATES, ${c.u} और ${c.v}, ${R.din(c.d)}। अब तक ${n} मेहमान पक्के हैं। शाकाहारी ${kk[0]}, मांसाहारी ${kk[1]}, दोनों ${kk[2]}।`)}`;
};
const gino = z => { const a = gn.slice(), t0 = performance.now(), f = t => { const k = sm(0, 900, t - t0); gn = z.map((v, i) => Math.round(mix(a[i], v, k))); ['#g1', '#g2', '#g3'].forEach((s, i) => $(s).textContent = gn[i]); if (k < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) };
const dena = i => { const x = M.list[i], c = naam(), l = R.cardLink(CARD, { ...c, g: x.g }), m = `${x.g}, ${c.u} और ${c.v} ${R.KN[c.f][1]} का न्योता है। इस कार्ड में एक चीज़ कम है, वो आप हैं: ${l}`; open(`https://wa.me/${x.tel || ''}?text=${encodeURIComponent(m)}`, '_blank', 'noopener'); if (!x.st) { x.st = 1; bachao(); suchi() } };
const asli = () => { if (M.eg) M = { list: [] } };
const jodna = (g, tel) => { g = R.saaf(g, 30); if (!g) return; asli(); if (!M.list.some(x => x.g === g)) M.list.unshift({ g, tel: tel ? R.tel(tel) : '', st: 0 }); bachao(); suchi() };
$('#ga').onsubmit = e => { e.preventDefault(); const i = $('#gi'); i.value.split(/[,\n]/).forEach(x => jodna(x)); i.value = ''; i.focus() };
if (navigator.contacts?.select) { $('#gp').hidden = false; $('#gp button').onclick = async () => { try { for (const c of await navigator.contacts.select(['name', 'tel'], { multiple: true })) jodna(c.name?.[0] || c.tel?.[0], c.tel?.[0]) } catch (e) { } } }
let tt; const bolo = s => { const t = $('#to'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4200) };
const aaya = (g, n, kh, ok) => { g = R.saaf(g, 30); if (!g) return; let x = M.list.find(y => y.g === g); if (!x) M.list.unshift(x = { g }); x.st = ok ? 2 : 3; x.n = ok ? clamp(n | 0, 1, 30) : 0; x.kh = clamp(kh | 0, 0, 2); bachao(); suchi(); bolo(ok ? `${g}: ${x.n} लोग आ रहे हैं। गिनती में जुड़ गए।` : `${g} नहीं आ पाएँगे।`) };
addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; if (e.data.t === 'jawab') { aaya(e.data.g, e.data.n, e.data.kh, e.data.ok); setTimeout(() => $('#gs').scrollIntoView({ behavior: 'smooth', block: 'center' }), 1100) } });

/* ---------- mehmaanon ki roshni: unke apne lawn par (2D, halka) ---------- */
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.16, '#ffe9b8'); r.addColorStop(.30, 'rgba(255,190,100,.42)'); r.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return c })(), lawn = new Image(); lawn.src = 'lawn.webp';
const ROS = { n: 0, p: [], on: 0 }; const gc = $('#gc'), gx = gc.getContext('2d');
const ros = t => {
  if (!ROS.on) return; requestAnimationFrame(ros); const d = Math.min(2, devicePixelRatio || 1), w = gc.clientWidth, h = gc.clientHeight; if (gc.width !== Math.round(w * d)) { gc.width = Math.round(w * d); gc.height = Math.round(h * d) } gx.setTransform(d, 0, 0, d, 0, 0); gx.globalCompositeOperation = 'source-over'; gx.fillStyle = '#05070f'; gx.fillRect(0, 0, w, h);
  if (lawn.complete && lawn.width) { const k = Math.max(w / (lawn.width * .78), h / (lawn.height * .86)), iw = lawn.width * k, ih = lawn.height * k; gx.globalAlpha = .62; gx.drawImage(lawn, (w - iw) * .46, h - ih, iw, ih); gx.globalAlpha = 1; }
  while (ROS.p.length < Math.min(400, ROS.n)) { const i = ROS.p.length, v = Math.pow(rnd(i + 2), .8); ROS.p.push({ x: w * (.2 + .6 * Math.random()), y: -20 - Math.random() * 60, tx: .04 + .92 * rnd(i), v, a: 0 }) } if (ROS.p.length > ROS.n) ROS.p.length = ROS.n;
  gx.globalCompositeOperation = 'lighter'; ROS.p.forEach((p, i) => { const tx = (.5 + (p.tx - .5) * mix(.74, 1.1, p.v)) * w, ty = h * mix(.66, .97, p.v); p.x += (tx - p.x) * .05; p.y += (ty - p.y) * .05; p.a += (1 - p.a) * .06; const s = mix(13, 30, p.v) * (1 + .07 * Math.sin(t * .004 + i)); gx.globalAlpha = p.a; gx.drawImage(glow, p.x + Math.sin(t * .001 + i) * 2 - s / 2, p.y - s / 2, s, s) }); gx.globalAlpha = 1;
};
new IntersectionObserver(e => { const o = e[0].isIntersecting; if (o && !ROS.on) { ROS.on = 1; requestAnimationFrame(ros) } else if (!o) ROS.on = 0 }).observe(gc); suchi();

/* ---------- do phone ka nazaara ---------- */
const jc = $('#jc'), jx = jc.getContext('2d'); if (!jx.roundRect) jx.roundRect = (x, y, w, h) => jx.rect(x, y, w, h); let jo = 0, JT = null, jk = '';
const jod = () => {
  if (!jo) return; requestAnimationFrame(jod); const d = Math.min(2, devicePixelRatio || 1), w = jc.clientWidth, h = jc.clientHeight, n = naam(), ky = pehla(n.u) + ' ♥ ' + pehla(n.v); if (jc.width !== Math.round(w * d)) { jc.width = Math.round(w * d); jc.height = Math.round(h * d) } if (ky !== jk) { jk = ky; JT = R.likh([{ t: ky, h: 1, c: 0 }], 704, 330, 620, '800 $px "Anek Devanagari"', 5).map(p => [p[0] + 48, p[1] + 60]) }
  jx.setTransform(d, 0, 0, d, 0, 0); jx.clearRect(0, 0, w, h); const gp = 16, bw = (w - gp - 20) / 2, bh = h - 8, sx = bw / 400, sy = bh / 720, T = (Date.now() / 1000) % 16;
  for (let j = 0; j < 2; j++) { const x0 = 5 + j * (bw + gp + 10); jx.save(); jx.beginPath(); jx.roundRect(x0, 4, bw, bh, 26); jx.fillStyle = '#05070f'; jx.fill(); jx.clip(); if (lawn.complete && lawn.width) { const k = bw / (lawn.width * .45), ih = lawn.height * k; jx.drawImage(lawn, x0 - lawn.width * k * (.05 + .45 * j), 4 + bh * .76 - ih * .655, lawn.width * k, ih); const gr = jx.createLinearGradient(0, 0, 0, bh * .5); gr.addColorStop(0, '#05070f'); gr.addColorStop(.62, '#05070f'); gr.addColorStop(1, '#05070f00'); jx.fillStyle = gr; jx.fillRect(x0, 4, bw, bh * .5); const g2 = jx.createLinearGradient(0, bh * .86, 0, bh); g2.addColorStop(0, '#05070f00'); g2.addColorStop(1, '#05070f'); jx.fillStyle = g2; jx.fillRect(x0, bh * .84, bw, bh * .2) } jx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 620; i++) { const p = R.jodPath(i, T, 2, JT), x = x0 + (p[0] - j * 400) * sx, s = p[2] * sx * 1.5; if (x < x0 - 20 || x > x0 + bw + 20) continue; jx.globalAlpha = p[3]; jx.drawImage(glow, x - s / 2, 4 + p[1] * sy - s / 2, s, s) } jx.globalAlpha = 1; jx.restore(); jx.beginPath(); jx.roundRect(x0, 4, bw, bh, 26); jx.lineWidth = 3; jx.strokeStyle = '#ffffffb8'; jx.stroke() }
};
new IntersectionObserver(e => { const o = e[0].isIntersecting; if (o && !jo) { jo = 1; requestAnimationFrame(jod) } else if (!o) jo = 0 }).observe(jc);

/* ---------- mehmaan ke jawab wala link khula ---------- */
const r = Q.get('r') && R.khol(Q.get('r')); if (r && r.length >= 5) { if (M.eg) M = { list: [] }; history.replaceState(null, '', BASE); aaya(r[1], +r[2], +r[3], r[4] === '1'); setTimeout(() => $('#mehmaan').scrollIntoView(), 300) }
window.SM = { C, M: () => M, P: () => [Pt, Pq], q: () => [q, avg] };
})();
