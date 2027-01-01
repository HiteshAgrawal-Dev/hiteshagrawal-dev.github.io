// card.js : mehmaan ka card. Ek cheez kam hai, mehmaan use lagata hai, tab card poora hota hai.
(() => {
'use strict';
const { clamp, mix, sm, rnd } = R, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], cv = $('#c'), g = R.gl(cv), Q = new URLSearchParams(location.search), PV = Q.has('pv');
const BASE = location.href.split(/[?#]/)[0].replace(/index\.html$/, ''), HOME = new URL('../', BASE).href, HALL = { n: 'The SOULMATES', j: 'बाईपास रोड, अलीगढ़', m: 'https://www.google.com/maps/search/?api=1&query=The%20SOULMATES%20Banquet%20and%20Marriage%20Hall&query_place_id=ChIJ8TEWPACldDkRjhJ3Fj8Mo78' };
const C = { f: 'shaadi', ds: '0', d: '2027-02-20', t: '19:30', p: '', k: '', u: 'नेहा', v: 'अर्जुन', g: '' };
const lagao = o => { for (const k in o) if (o[k] || k === 'g' || k === 'p') C[k] = R.saaf(o[k], 60); if (!/^\d{4}-\d\d-\d\d$/.test(C.d)) C.d = '2027-02-20'; if (!/^\d\d:\d\d$/.test(C.t)) C.t = '19:30'; if (!R.KN[C.f]) C.f = 'shaadi' };
lagao(R.cardPadho(Q));
if (!g) { document.body.textContent = ''; const p = document.createElement('p'); p.style.cssText = 'padding:30vh 24px;text-align:center;font-size:1.5rem'; p.textContent = `${C.u} और ${C.v}, ${R.din(C.d)}, ${R.baje(C.t)} से। ${HALL.n}, ${HALL.j}`; document.body.append(p); return }

/* ---------- sabka saajha haal ---------- */
const S = { t: 0, dt: .016, W: 1, H: 1, A: 1, B: 1, D: 1, x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, held: 0, fly: 0, done: 0, t0: -1, tl: [0, 0], fx: 0, fy: 0, fr: 0 };
const full = R.full(g), pehla = s => { s = R.saaf(s, 40); return s.length > 9 && s.includes(' ') ? s.split(' ')[0] : s };   // aasmaan mein pehla naam
const since = () => S.done ? S.t - S.t0 : -1;
const aks = (w, h, font, L, bl, pad = 0) => {                 // akshar: laal = saaf, hara = dhundhla (ubhaar ke liye)
  const s = 2, a = document.createElement('canvas'); a.width = Math.ceil(w * s); a.height = Math.ceil(h * s); const x = a.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, a.width, a.height); x.scale(s, s); x.globalCompositeOperation = 'lighter'; let y = h * pad;
  for (const l of L) { const hh = l.h * h * (1 - 2 * pad), cy = y + hh / 2; y += hh; const f = R.fit(x, l.t, l.f || font, w * (l.w || .92), hh * (l.k || .84)); x.font = (l.f || font).replace('$', f.px); x.shadowColor = 'transparent'; x.fillStyle = '#f00'; x.fillText(l.t, w / 2 + f.dx, cy + f.dy); x.shadowColor = '#0f0'; x.shadowBlur = bl * s; x.shadowOffsetX = w * 4 * s; x.fillStyle = '#0f0'; x.fillText(l.t, w / 2 + f.dx - w * 4, cy + f.dy); x.shadowOffsetX = 0; x.shadowBlur = 0 }
  return a;
};
const naamL = f2 => [{ t: pehla(C.u), h: .40 }, { t: 'और', h: .17, w: .3, k: .62, f: f2 }, { t: pehla(C.v), h: .40 }], poora = () => [{ t: R.KN[C.f][0], h: .18, k: .66 }, { t: pehla(C.u), h: .345 }, { t: 'और', h: .13, w: .3, k: .62 }, { t: pehla(C.v), h: .345 }];

/* =====================================================  1. AASMAAN : jhaalar mein ek bulb kam  */
const aasmaan = () => {
  const N = 800, HN = 22, P = R.prog(g, R.VQ, R.PHOTO), A = R.tex(g, '../lawn.webp', { wrap: 1 }), L = R.Lights(g, N, 280), G = R.Glow(g), FN = '800 $px "Anek Devanagari"';
  const SON = [1, .80, .46], GUL = [1, .22, .36], THAND = [.34, .42, .62], SAF = [.86, .93, 1];
  let box, gp, hp = [], ids = [], loop = -1, kab = 0, jhap = 0, dua = null, jod = null;
  const SC = { ar: 1.7778, k: .6, x: .475, y: .655, a: .6, po: [.458, .545, .05, .085] };
  const lay = () => {
    const { W, H, A } = S, ch = W / H > 1; SC.k = ch ? 1 : A > 420 ? .6 : .8; SC.a = Math.min(.9, (A + 16) / H); const w = Math.min(W * .86, H * (ch ? 1.25 : .9)), y = Math.max(64, H * .105), h = A - W / SC.k / 1.7778 * .355 - y + (ch ? 60 : 0); box = { x: (W - w) / 2, y, w, h: Math.max(90, h), ch };
  };
  const lawn = i => { const { W, H } = S, V = R.view(SC, W, H), v = Math.pow(rnd(i + 5), 1.5), q = R.px(V, W, H, mix(mix(.02, 1, rnd(i)), mix(.16, .80, rnd(i)), v), mix(1.02, .685, v)); return [q[0], q[1], mix(13, 5, v)] };
  // shabd banao: baayein se daayein sabse paas wali roshniyan jaati hain
  const shakal = (Ls, c, t, dl = 0) => {
    const p = R.likh(Ls, box.w, box.h, N - 1 - HN, FN); p.sort((a, b) => a[0] - b[0]); ids.sort((a, b) => L.x[a] - L.x[b]); const n = p.length, m = ids.length, use = new Set();
    for (let j = 0; j < n; j++) { const i = ids[Math.floor(j * m / n)], q = p[j]; use.add(i); L.to(i, box.x + q[0], box.y + q[1], 13.5, 1, c[q[2]], t + dl * (q[0] / box.w) + rnd(i) * .25) }
    for (const i of ids) if (!use.has(i)) { const q = lawn(i); L.to(i, q[0], q[1], q[2], .8, SON, t + rnd(i) * .3) } return p;
  };
  const naam = k => box.ch ? [{ t: pehla(C.u) + '          ' + pehla(C.v), h: 1, c: 0 }] : [{ t: pehla(C.u), h: .37, c: 0 }, { dil: 1, h: .26, khali: 1 }, { t: pehla(C.v), h: .37, c: 0 }];
  const dilJagah = p => { let r, x = S.W / 2; if (box.ch) { const a = p.map(q => q[0]).sort((m, n) => m - n); let b = 0, c = box.w / 2; for (let i = 1; i < a.length; i++) if (a[i] - a[i - 1] > b) { b = a[i] - a[i - 1]; c = (a[i] + a[i - 1]) / 2 } x = box.x + c; r = Math.min(box.h * .22, b * .40) } else r = p.dil.r; gp = [x, box.ch ? box.y + box.h * .5 : box.y + p.dil.y]; hp = R.dilPts(gp[0], gp[1], r, HN) };
  const shuru = () => {                               // bulb lage hain, bijli nahi
    lay(); ids = []; for (let i = HN + 1; i < N; i++) ids.push(i);
    const p = R.likh(naam(), box.w, box.h, N - 1 - HN, FN); dilJagah(p); p.sort((a, b) => a[0] - b[0]); const use = new Set(), m = ids.length;
    p.forEach((q, j) => { const i = ids[Math.floor(j * m / p.length)]; use.add(i); L.put(i, box.x + q[0], box.y + q[1]); L.a[i] = 0; L.to(i, box.x + q[0], box.y + q[1], 9, .30, THAND) });
    for (const i of ids) if (!use.has(i)) { const q = lawn(i); L.put(i, q[0], q[1]); L.a[i] = 0; L.to(i, q[0], q[1], q[2], 0, THAND) }
    hp.forEach((q, j) => { L.put(j + 1, q[0], q[1]); L.a[j + 1] = 0; L.to(j + 1, q[0], q[1], 13, .55, [.60, .34, .46]) }); loop = -1; jhap = S.t + 1.1;
  };
  const jalao = () => {                                // mehmaan ki roshni lagi, bijli daudi
    const t = S.t; for (let i = 1; i < N; i++) { const d = Math.hypot(L.tx[i] - gp[0], L.ty[i] - gp[1]); L.to(i, L.tx[i], L.ty[i], i <= HN ? 19 : L.ta[i] > .1 ? 13.5 : L.ts[i], i <= HN || L.ta[i] > .1 ? 1 : .8, i <= HN ? GUL : SON, t + .12 + d / 620) }
    L.phat(gp[0], gp[1], 60, 260, [SON, GUL, SAF], 12); loop = 0; kab = t + 7;
  };
  const agla = () => {
    const dd = Math.ceil((new Date(C.d + 'T' + C.t) - Date.now()) / 864e5), [dn, mh] = R.din(C.d, { day: 'numeric', month: 'long' }).split(' '), X = [[naam(), [SON], 6.5], [box.ch ? [{ t: dn + ' ' + mh, h: 1, c: 0 }] : [{ t: dn, h: .56, c: 0 }, { t: mh, h: .44, c: 0 }], [SAF], 4.6]];
    if (dd > 0) X.push([box.ch ? [{ t: 'बस ' + dd + ' दिन', h: 1, c: 0 }] : [{ t: 'बस ' + dd, h: .54, c: 0 }, { t: 'दिन', h: .42, c: 0 }], [[1, .62, .34]], 4]); if (C.g) X.push([box.ch ? [{ t: C.g, h: 1, c: 0 }] : [{ t: C.g, h: .5, c: 0 }, { t: 'आइएगा', h: .42, c: 0 }], [SON], 4.6]);
    loop = (loop + 1) % X.length; const q = X[loop]; shakal(q[0], q[1], S.t, .5); const nm = loop === 0;
    for (let i = 0; i < HN; i++) { const p = nm ? hp[i] : [S.W * (.06 + .88 * rnd(i + 3)), box.y + box.h * rnd(i + 60)]; L.to(i + 1, p[0], p[1], nm ? 19 : 12, nm ? 1 : .0, GUL, S.t + (nm ? .5 : 0)) } kab = S.t + q[2];
  };
  const chunna = (x, y) => { const i = dua.q[dua.n++ % dua.q.length]; L.to(i, x, y, 15, 1, SAF) };
  return {
    font: [FN, C.u + C.v], txt: ['एक रोशनी कम है।', 'वो आप हैं।', 'अपनी रोशनी लगाइए'], gap: () => gp, home: () => [S.W / 2, S.B - 54], start: shuru, finish: jalao, resize: () => { const d = S.done; shuru(); if (d) { jalao(); kab = S.t } },
    likho: on => { if (on) { dua = { n: 0, q: [...Array(N - 1).keys()].map(i => i + 1).sort((a, b) => rnd(a) - rnd(b)) }; for (let i = 1; i < N; i++) { const q = lawn(i); L.to(i, q[0], q[1], q[2], .8, SON, S.t + rnd(i) * .4) } } else { dua = null; kab = S.t } }, bindu: chunna, mita: () => { dua.n = 0; for (let i = 1; i < N; i++) { const q = lawn(i); L.to(i, q[0], q[1], q[2], .8, SON) } }, box: () => box,
    jodo: o => { jod = o; if (o) { const K = o.K; o.T = R.likh([{ t: pehla(C.u) + ' ♥ ' + pehla(C.v), h: 1, c: 0 }], 400 * K * .88, 330, N, FN, 5).map(q => [q[0] + 400 * K * .06, q[1] + 60]) } else kab = S.t },
    draw: () => {
      const { W, H, D, t, dt } = S, n = since();
      if (jod) {
        const K = jod.K, sc = W / 400, T = (((Date.now() + jod.of) / 1000) % 16 + 16) % 16, oy = (H - 720 * sc) * .45;
        L.raw((i, b, o) => { const q = R.jodPath(i, T, K, jod.T); b[o] = (q[0] - jod.i * 400) * sc; b[o + 1] = q[1] * sc + oy; b[o + 2] = q[2] * sc; b[o + 3] = 1; b[o + 4] = .8; b[o + 5] = .48; b[o + 6] = q[3] }, N);
      } else {
        // pehle se hi bijli aane ki koshish karti hai, par ek bulb kam hai
        if (!S.done && t > jhap) { const f = (t - jhap) / .34; if (f > 1) { jhap = t + 2.6 + rnd(t | 0) * 1.4; for (let i = 1; i < N; i++) if (L.ta[i] > .1) { const c = i <= HN ? [.60, .34, .46] : THAND; L.ta[i] = i <= HN ? .55 : .30; L.tr[i] = c[0]; L.tg[i] = c[1]; L.tb[i] = c[2] } } else { const on = (Math.sin(f * 21) > .1 ? .62 : .25); for (let i = 1; i < N; i++) if (L.ta[i] > .1) { L.a[i] = mix(L.a[i], on, .5); L.r[i] = 1; L.g[i] = .74; L.b[i] = .42 } } }
        const pz = S.done ? 46 + 5 * Math.sin(t * 2.4) : 84 + 9 * Math.sin(t * 3); L.to(0, S.x, S.y, dua ? 20 : pz, dua || loop > 0 ? 0 : 1, SON); L.x[0] = S.x; L.y[0] = S.y;
        if (S.done && !dua && t > kab) agla();
        for (const q of [.9, 1.5, 2.2, 3.0, 3.9]) if (n > q && n - dt <= q) L.phat(W * (.18 + .64 * rnd(q * 9)), H * (.14 + .20 * rnd(q * 5)), 64, 190 + 90 * rnd(q), rnd(q * 3) > .5 ? [SON, SAF] : [GUL, [1, .55, .2]], 12);
        L.step(t, dt, S.fx, S.fy, S.fr && S.done && !dua ? 76 : 0);
      }
      G.render(L, W, H); g.viewport(0, 0, cv.width, cv.height); P.use(); R.bind(g, 0, A); g.uniform1i(P('A'), 0); g.uniform1i(P('B'), 0); R.bind(g, 2, G); g.uniform1i(P('L'), 2);
      let V; if (jod) { const k = .9 / jod.K, as = W / H, K2 = 1.7778 / as; V = [.05 + k * (jod.i + .5), .655 + (.5 - .74) * k * K2, k, k * K2] } else { V = R.view(SC, W, H, S.done ? sm(0, 9, n) * .07 : 0); V[0] += S.tl[0] * .012; V[1] += S.tl[1] * .008 }
      g.uniform4f(P('va'), V[0], V[1], V[2], V[3]); g.uniform4f(P('vb'), 0, 0, 1, 1); g.uniform4f(P('po'), .458, .545, .05, .085); g.uniform2f(P('pc'), .5, .5); g.uniform2f(P('R'), W, H); g.uniform1f(P('e'), 0); g.uniform1f(P('bl'), 0); g.uniform1f(P('cu'), 0); g.uniform1f(P('t'), t); g.uniform1f(P('gr'), .5); g.uniform1f(P('ma'), 0); g.uniform1f(P('mb'), 0); g.uniform1f(P('la'), R.lod(A, V[2], W, D)); g.uniform1f(P('lb'), 0);
      const fl = n > .25 && n < 1.1 && Math.sin(n * 47) > .55 ? .4 : 1; g.uniform3f(P('wv'), gp[0], gp[1], jod ? -1 : S.done ? (n > 3 ? -1 : n * 720 * fl) : 0); full(); L.draw(W, H, D);
    }
  };
};

/* =====================================================  2. SHEESHMAHAL : aakhri sheesha  */
const sheesha = () => {
  const P = R.prog(g, R.VQ, `precision highp float;in vec2 v;out vec4 o;uniform sampler2D E,F,T,K;uniform vec2 R,M,tl,pp;uniform vec4 bx;uniform float mr,t,wv,dn,cm,D;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 env(vec2 u,float l,float w){vec3 a=textureLod(E,u,l).rgb,b=textureLod(F,u,l).rgb;a=mix(a,b,w);a=a*a*1.5;if(cm>.01){vec3 k=textureLod(K,vec2(1.-u.x,u.y),l*.5).rgb;a=mix(a,k*k*1.45,cm*.9);}return a;}
vec3 sona(vec2 n){vec2 e=.5+n*.36+tl*.20;float l=dot(textureLod(E,e,5.).rgb,vec3(.35,.55,.1));l=smoothstep(.10,.82,l+.16*dot(n,vec2(-.5,-.85)));vec3 c=mix(vec3(.17,.062,.008),vec3(1.,.64,.20),l);return mix(c,vec3(1.,.93,.70),smoothstep(.80,1.,l));}
vec3 gol(vec2 q,float r,float l){vec2 n=q/r;float z=dot(n,n);vec3 c=env(.5+n*.44*(.72+.28*z)+tl*.10,l,.0);c*=.82+.32*(1.-z);c+=vec3(1.)*pow(max(0.,1.-length(n-vec2(-.42,-.50)-tl*.25)*2.3),3.)*.9;return c*(1.-.55*smoothstep(.72,1.,z));}
void main(){vec2 p=v*R,q=p-M;float r=length(q),a=atan(q.y,q.x)/6.2831853+.5,r1=mr*2.55,r2=mr*5.6,n=r<r1?18.:r<r2?36.:72.,m=n/6.2831853;
 float w=log(max(r,1.)/mr)*m,u=a*n;vec2 s=vec2(u+w,u-w),id=floor(s),f=s-id-.5,k=vec2(mod(id.x,n)+.5,id.x-id.y+.5);float h1=h(k),h2=h(k.yx+3.7),h3=h(k*1.7+9.1);
 float un=r/(m*1.41421),d=(.5-max(abs(f.x),abs(f.y)))*un;vec2 er=q/max(r,1.),et=vec2(-er.y,er.x),lc=(et*(f.x+f.y)+er*(f.x-f.y))*.5,tn=vec2(h1,h2)-.5;
 float l=clamp(log2(1600.*.30/(un*D)),0.,6.);vec3 c=env(.5+tn*.74+lc*.34+tl*.26,l,step(.55,h3))*(.66+.55*h2);c=mix(c,vec3(dot(c,vec3(.33))),.12)*vec3(.96,1.,1.06);c=pow(c,vec3(1.22))*1.34;
 if(h3>.905)c=mix(c,c*vec3(1.9,.10,.16)+vec3(.05,.0,.004),.9);else if(h3>.82)c=mix(c,c*vec3(.10,1.05,.62)+vec3(.0,.022,.012),.88);
 float sp=max(0.,1.-length(tn*1.5+lc*1.3+tl*1.5-vec2(sin(t*.43+h3*6.3)*.42,cos(t*.36+h1*6.3)*.42))*1.15);sp*=sp;sp*=sp;sp*=sp;c+=vec3(1.,.96,.86)*sp*3.2;
 vec2 nr=normalize(abs(f.x)>abs(f.y)?sign(f.x)*(et+er):sign(f.y)*(et-er));float bv=dot(nr,vec2(-.50,-.86));c*=.55+.45*smoothstep(0.,min(5.,un*.25),d);c+=bv*exp(-d*d/5.)*.20*(.3+c);
 float jo=clamp(un*.045,.55,1.7);c=mix(c,sona(nr*.75)*.9,1.-smoothstep(jo,jo+.9,d));
 // sone ki patti aur moti
 for(int i=0;i<3;i++){float rr=i==0?mr*1.0+7.:i==1?r1:r2,b=abs(r-rr),bw=i==0?8.:6.5;if(b<bw){float np=floor(rr*6.2831853/(bw*2.1)),ap=(fract(a*np)-.5)*6.2831853*rr/np;vec2 z=vec2(ap,r-rr)/(bw*.62);float zz=dot(z,z);vec3 gd=sona(er*(r-rr)/bw);if(zz<1.)gd=mix(vec3(.55,.52,.50),vec3(1.1,1.06,1.),clamp(.55-.5*z.y+.2*sqrt(1.-zz),0.,1.))*(1.-.5*zz);c=gd*smoothstep(bw,bw-1.2,b);}else c*=1.-.5*exp(-(b-bw)*.35);}
 float dm=r,on=wv<0.?0.:smoothstep(wv,wv-130.,dm),fr=wv<0.?0.:exp(-pow((dm-wv+70.)/46.,2.));
 // beech ki jagah
 if(r<mr){if(dn>.5)c=gol(q,mr,cm>.01?.4:2.)*1.12;else c=vec3(.010,.012,.018)*(1.+r/mr)+vec3(1.,.72,.34)*exp(-pow((r-mr*(.55+.30*fract(t*.7)))/3.,2.))*(1.-fract(t*.7))*.55;}
 // naam ki takhti
 vec2 b=p-bx.xy;vec2 dd=abs(b)-bx.zw;float pl=length(max(dd,0.))+min(max(dd.x,dd.y),0.);pl=max(pl,30.-length(abs(b)-bx.zw));
 c*=1.-.62*exp(-max(pl,0.)*.075)*step(0.,pl);
 if(pl<6.){vec2 gn=normalize(vec2(dFdx(pl),-dFdy(pl))+1e-5);if(pl>-6.)c=sona(gn*sin(pl*.262));else{
   c=vec3(.004,.052,.062)*(1.15-.55*length(b/bx.zw))+env(.5+b/R*.5+tl*.16,5.5,.0)*.055;c=mix(c,sona(gn*.5),smoothstep(1.3,.5,abs(pl+12.)));
   vec2 tu=b/bx.zw*.5+.5,px=1.2/(bx.zw*2.);float sh=texture(T,tu-vec2(2.,5.)/(bx.zw*2.)).g;c*=1.-.62*sh;
   float gx=texture(T,tu+vec2(px.x,0.)).g-texture(T,tu-vec2(px.x,0.)).g,gy=texture(T,tu+vec2(0.,px.y)).g-texture(T,tu-vec2(0.,px.y)).g;float mk=texture(T,tu).r;
   c=mix(c,sona(clamp(-vec2(gx,gy)*5.5,-1.,1.))*1.12,smoothstep(.25,.75,mk));on=max(on,0.);}}
 vec3 dk=c*vec3(.028,.036,.060)+c*vec3(1.,.90,.72)*exp(-dot(p-pp,p-pp)/(110.*110.))*(1.-dn)*.62;c=mix(dk,c,on)+vec3(1.,.90,.68)*fr*(pl<-5.?.10:.55)*(.35+c)*step(1.,wv);
 // haath wala sheesha
 if(dn<.5){vec2 y=p-pp;float z=length(y),rp=mr*.94;float s2=length(y-vec2(4.,11.));c*=1.-.6*smoothstep(rp+16.,rp-6.,s2);if(z<rp+5.){c=z<rp-2.?gol(y,rp,1.6)*1.25:sona(y/z*(z-rp)/4.)*1.2;}c+=vec3(1.,.86,.6)*exp(-max(0.,z-rp)*.07)*.10;}
 vec2 e=v-.5;c*=1.-dot(e,e)*.55;c=c*(1.+c*.3)/(1.+c*.62);o=vec4(sqrt(clamp(c*1.16,0.,1.))+(h(p+fract(t))-.5)/255.,1.);}`);
  const E = R.tex(g, '../raasta.webp', { wrap: 1 }), F = R.tex(g, '../hall.webp', { wrap: 1 }), T = R.tex(g), K = R.tex(g, null, { wrap: 1 }); let M = [0, 0], bx = [0, 0, 1, 1], mr = 50, mrT = 50, vid = null, cm = 0;
  const FN = '400 $px "Rozha One"';
  const lay = () => { const { W, H } = S, y1 = S.A - 9, y0 = y1 - clamp(y1 * .5, 118, 240); mrT = Math.min(W * .135, H * .078, (y0 - 30) * .36); M = [W / 2, y0 - 34 - mrT]; if (!vid) mr = mrT; const w = Math.min(W * .84, 430); bx = [W / 2, (y0 + y1) / 2, w / 2, (y1 - y0) / 2]; T.put(aks(w, y1 - y0, FN, poora(), 4, .07)) };
  const band = () => { if (vid) { vid.srcObject?.getTracks().forEach(x => x.stop()); vid = null } };
  addEventListener('pagehide', band); document.addEventListener('visibilitychange', () => { if (document.hidden) { band(); $('#c0').textContent = 'शीशों में खुद को देखिए' } });
  return {
    font: [FN, C.u + C.v + 'और'], txt: ['एक शीशा कम है।', 'वो आप हैं।', 'आखिरी शीशा लगाइए'], gap: () => M, home: () => [S.W / 2, S.B - mrT - 14], start: lay, resize: lay, finish: () => { },
    // camera sirf phone ke andar chalta hai, kahin jaata nahi
    cam: async () => { if (vid) { band(); return 0 } try { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480, height: 480 }, audio: false }); vid = document.createElement('video'); vid.playsInline = vid.muted = true; vid.srcObject = st; await vid.play(); return 1 } catch (e) { band(); return -1 } }, off: band,
    draw: () => {
      const { W, H, D, t, dt } = S, n = since(); cm = mix(cm, vid && vid.readyState > 1 ? 1 : 0, Math.min(1, dt * 3)); mr = mix(mr, mrT * (vid ? 1.5 : 1), Math.min(1, dt * 3)); if (vid && vid.readyState > 1) K.put(vid);
      g.viewport(0, 0, cv.width, cv.height); P.use(); R.bind(g, 0, E); R.bind(g, 1, F); R.bind(g, 2, T); R.bind(g, 3, K); g.uniform1i(P('E'), 0); g.uniform1i(P('F'), 1); g.uniform1i(P('T'), 2); g.uniform1i(P('K'), 3);
      g.uniform2f(P('R'), W, H); g.uniform2f(P('M'), ...M); g.uniform2f(P('tl'), ...S.tl); g.uniform2f(P('pp'), S.x, S.y); g.uniform4f(P('bx'), ...bx); g.uniform1f(P('mr'), mr); g.uniform1f(P('t'), t); g.uniform1f(P('D'), D); g.uniform1f(P('wv'), S.done ? n * 640 + 40 : -1); g.uniform1f(P('dn'), S.done); g.uniform1f(P('cm'), cm); full();
    }
  };
};

/* =====================================================  3. CHAAND RAAT : chaand paani mein hai  */
const chaand = () => {
  const P = R.prog(g, R.VQ, `precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,N,T;uniform vec2 R,mo;uniform vec4 va,bx;uniform vec3 dr[10];uniform float mr,t,lu,wv,hz,ph,un,la,dn;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec4 ch(vec2 p){vec2 q=(p-mo)/mr;float r=dot(q,q);if(r>1.04)return vec4(0.);float z=sqrt(max(0.,1.-r)),c=.906,s=.423;vec2 w=vec2(q.x*c+q.y*s,-q.x*s+q.y*c);vec2 u=vec2(atan(w.x,z)/3.14159+.5,asin(clamp(w.y,-1.,1.))/3.14159+.5);vec3 x=textureLod(N,u,.6).rgb;x=pow(x,vec3(1.75))*1.75;float l=smoothstep(-.05,.16,sin(ph)*q.x-cos(ph)*z);return vec4(x*(.016+l)*mix(vec3(1.,.70,.42),vec3(1.,.97,.91),lu),smoothstep(1.03,.97,r));}
vec3 upar(vec2 p,float fin){vec2 q=va.xy+(p/R-.5)*va.zw;float y=q.y;vec3 a=textureLod(A,vec2(q.x,clamp(y,.02,.99)),la).rgb;a*=a;float sk=smoothstep(.285,.20,y);a=mix(a,vec3(.0022,.0034,.0105)*(1.+1.6*smoothstep(-1.,.3,y)),sk);
 float L=dot(a,vec3(.3,.6,.1));a=a*mix(.05,.80,lu)+vec3(.30,.42,.78)*L*lu*.28;
 if(fin>.5){vec2 c=p/19.,i=floor(c),f=c-i-.5-vec2(h(i)-.5,h(i+7.)-.5)*.7;float b=h(i+3.);b=b>.42?pow((b-.42)/.58,6.):0.;a+=vec3(.8,.88,1.)*b*exp(-dot(f,f)*330.)*sk*(.55+.45*sin(t*2.+h(i)*40.))*1.9;}
 float dm=distance(p,mo),cl=fb(vec2(p.x/R.x*1.7+t*.006,p.y/R.x*3.3))*1.15;cl=smoothstep(.44,.84,cl);float gl=(exp(-max(0.,dm-mr)/(mr*.8))*.20+exp(-dm/(R.x*.34))*.11)*un;
 a+=sk*(vec3(.50,.62,.95)*gl+vec3(.42,.50,.72)*cl*(.004+gl*1.7)*lu);return a;}
void main(){vec2 p=v*R;vec3 c;float up=step(mo.y,hz);
 if(p.y<hz){c=upar(p,1.);vec4 m=ch(p);c=mix(c,m.rgb,m.a);c*=mix(1.,.45,smoothstep(8.,0.,hz-p.y));}
 else{float dy=p.y-hz,s=1./(1.+dy*.011);vec2 X=vec2((p.x-R.x*.5)*.017*s,log(1.+dy*.055)*9.);
  float n1=ns(X+vec2(t*.16,-t*.55)),n2=ns(X*vec2(1.7,2.3)+vec2(-t*.21,-t*.9)+7.),n3=ns(X*vec2(2.9,4.6)+vec2(t*.3,-t*1.5)+19.);vec2 w=vec2((n2-.5)*.8+(n3-.5)*.5,(n1-.5)+(n2-.5)*.7+(n3-.5)*.35)*vec2(3.+dy*.030,5.+dy*.060);
  vec2 rp=vec2(0.);for(int i=0;i<10;i++){float ag=t-dr[i].z;if(ag<0.||ag>4.5)continue;vec2 d=(p-dr[i].xy)*vec2(1.,2.1);float l=length(d)+.01,f=l-ag*105.;rp+=d/l*cos(f*.13)*exp(-f*f*.0011)*exp(-ag*1.05)*min(1.,ag*6.);}
  w+=rp*vec2(13.,9.);vec2 m=vec2(p.x+w.x,hz-dy*.92+w.y);c=upar(m,0.)*mix(.95,.50,smoothstep(0.,R.y*.34,dy));c=mix(c,vec3(.0012,.0040,.0105),.18);
  if(up>.5){vec4 q=ch(m);c=mix(c,q.rgb*.85,q.a*.85*(1.-dn));}
  // chaandni ki lakeer
  float wd=mr*.55+dy*.24,col=exp(-pow((p.x+w.x*2.-mo.x)/wd,2.)),gt=smoothstep(.56,.80,n2*.5+n3*.5+length(rp)*.14)*up;c+=vec3(.78,.88,1.)*gt*col*lu*un*mix(.62,.30,dn)*smoothstep(0.,30.,dy);
  // naam paani mein
  vec2 tu=(p+w*vec2(.34,.30)+rp*vec2(7.,6.)-bx.xy)/bx.zw*.5+.5;if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){vec2 T2=texture(T,tu).rg;float on=smoothstep(wv,wv-120.,abs(p.x-R.x*.5)*.8+dy*.5);c*=1.-.86*min(1.,T2.g*1.5)*on;c+=(vec3(.86,.94,1.)*T2.r*(.74+.55*smoothstep(.36,.72,n2*.6+n3*.4))+vec3(.16,.28,.66)*T2.g*.16)*on;c+=vec3(.22,.32,.55)*T2.r*(1.-on)*.030;}
  c+=vec3(.45,.58,.85)*max(0.,dot(rp,vec2(-.4,-.9)))*(.05+.22*lu);
  if(up<.5){vec4 q=ch(p+w*vec2(1.1,.5)+rp*3.);c=mix(c,q.rgb*vec3(.80,.92,1.1),q.a*.96);c+=vec3(.30,.40,.62)*exp(-max(0.,distance(p,mo)-mr)/(mr*.85))*.20;}}
 if(up<.5&&p.y<hz){vec4 q=ch(p);c=mix(c,q.rgb,q.a);}
 vec2 e=v-.5;c*=1.-dot(e,e)*.5;c=c*(1.+c*.25)/(1.+c*.45);o=vec4(sqrt(clamp(c*1.15,0.,1.))+(h(p+fract(t))-.5)/255.,1.);}`);
  const A = R.tex(g, '../lawn.webp'), N = R.tex(g, '../chaand.webp'), T = R.tex(g), dr = new Float32Array(30).fill(-99); let di = 0, V, hz = 300, bx = [0, 0, 1, 1], mr = 50, gp = [0, 0], ld = 0, lp = [0, 0];
  const FN = '700 $px "Amita"', boond = (x, y) => { if (y < hz) return; dr.set([x, y, S.t], di * 3); di = (di + 1) % 10 };
  const SC = { ar: 1.7778, k: .9, x: .505, y: .650, a: .34, po: [.47, .6, .05, .085] };
  const lay = () => { const { W, H } = S, ch = W / H > 1; const kam = S.A < 340; hz = Math.round(S.A * (kam ? .55 : ch ? .62 : .60)); SC.k = ch || kam ? 1 : .70; SC.a = hz / H; V = R.view(SC, W, H); const chh = hz - W / SC.k / 1.7778 * .355; mr = Math.min(W * .105, kam ? chh * .36 : hz * .15); gp = [W * .5, kam ? chh * .46 : Math.max(hz * .36, 58 + mr)]; const w = Math.min(W * .9, 500), y0 = hz + 10, y1 = S.A - 4; bx = [W / 2, (y0 + y1) / 2, w / 2, (y1 - y0) / 2]; T.put(aks(w, y1 - y0, FN, naamL(), 9)) }, mcf = () => R.chaand(new Date(C.d + 'T' + C.t + ':00+05:30').getTime()); let mc = mcf();
  return {
    font: [FN, C.u + C.v + 'और'], txt: ['चाँद अभी पानी में है।', 'आप आएँ, तो निकले।', 'चाँद को आसमान में रखिए'], gap: () => gp, home: () => [S.W / 2, S.B - mr - 28], start: () => { mc = mcf(); lay() }, resize: () => { mc = mcf(); lay() }, finish: () => { boond(S.W / 2, hz + 40) }, chhua: boond, moon: mcf,
    draw: () => {
      const { W, H, D, t, dt } = S, n = since(); if (!S.done && S.y > hz && Math.hypot(S.x - lp[0], S.y - lp[1]) > 26) { boond(S.x, S.y); lp = [S.x, S.y] } if (t > ld) { ld = t + 1.8 + rnd(t) * 2.4; boond(W * rnd(t * 3.1), mix(hz + 30, H * .95, rnd(t * 1.7))) }
      g.viewport(0, 0, cv.width, cv.height); P.use(); R.bind(g, 0, A); R.bind(g, 1, N); R.bind(g, 2, T); g.uniform1i(P('A'), 0); g.uniform1i(P('N'), 1); g.uniform1i(P('T'), 2); g.uniform2f(P('R'), W, H); g.uniform2f(P('mo'), S.x, S.y); g.uniform4f(P('va'), V[0] + S.tl[0] * .01, V[1], V[2], V[3]); g.uniform4f(P('bx'), ...bx); g.uniform3fv(P('dr'), dr);
      g.uniform1f(P('mr'), mr * (S.done ? 1 : 1.06)); g.uniform1f(P('t'), t); g.uniform1f(P('lu'), sm(H * .70, H * .20, S.y)); g.uniform1f(P('wv'), S.done ? n * 190 - 60 : -200); g.uniform1f(P('hz'), hz); g.uniform1f(P('dn'), S.done ? sm(0, 1.2, n) : 0); g.uniform1f(P('ph'), mc.e * Math.PI / 180); g.uniform1f(P('un'), .45 + .55 * mc.lit); g.uniform1f(P('la'), R.lod(A, V[2], W, D)); full();
    }
  };
};

/* =====================================================  4. GENDA : maala mein ek phool kam  */
const genda = () => {
  const P = R.prog(g, R.VQ, `precision highp float;in vec2 v;out vec4 o;uniform sampler2D T;uniform vec2 R,tl;uniform vec4 bx;uniform float t,on;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// resham ke kapde ki silwatein
float si(vec2 p){float x=p.x+.10*sin(p.y*1.9+p.x*1.3)+.035*sin(p.y*4.3+1.);return .55*sin(x*7.3+.5*sin(p.y*.8))+.26*sin(x*15.1+1.3+.8*sin(p.y*1.2))+.10*sin(x*31.+p.y*1.1)+.05*sin(x*57.+2.*sin(p.y*2.));}
void main(){vec2 p=v*R/R.x;float e=.0035,a=si(p),gx=(si(p+vec2(e,0.))-a)/e,gy=(si(p+vec2(0.,e))-a)/e;vec3 n=normalize(vec3(-gx*.085,-gy*.085,1.)),l=normalize(vec3(-.52+tl.x*.5,-.55,.66)),hv=normalize(l+vec3(0.,0.,1.));
 float d=max(0.,dot(n,l)),sp=pow(max(0.,dot(n,hv)),26.);vec3 b=vec3(.66,.022,.17),c=b*(.16+1.02*d)+vec3(1.,.38,.52)*sp*.40+b*.20*smoothstep(-.9,.9,a);vec2 f=v*R;c*=.965+.035*sin(f.x*2.6)*sin(f.y*2.6);
 // zari ki kadhai
 vec2 q=f-bx.xy,u=q/bx.zw*.5+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 x=1.3/(bx.zw*2.);float sh=texture(T,u-vec2(2.5,5.)/(bx.zw*2.)).g;c*=1.-.60*sh*on;float hx=texture(T,u+vec2(x.x,0.)).g-texture(T,u-vec2(x.x,0.)).g,hy=texture(T,u+vec2(0.,x.y)).g-texture(T,u-vec2(0.,x.y)).g,m=smoothstep(.2,.7,texture(T,u).r);
  float th=sin((f.x*.82+f.y*1.35)*1.9+sin(f.y*.12)*2.);vec3 z=normalize(vec3(-hx*6.+th*.20,-hy*6.+th*.26,1.));float zd=max(0.,dot(z,l)),zs=pow(max(0.,dot(z,hv)),18.);vec3 k=vec3(.95,.55,.13)*(.22+.95*zd)+vec3(1.,.90,.60)*zs*1.05;c=mix(c,k*(.90+.10*th),m*on);}
 vec2 w=v-.5;c*=1.-dot(w,w)*.72;c=c*(1.+c*.25)/(1.+c*.40);o=vec4(sqrt(clamp(c*1.18,0.,1.))+(h(f)-.5)/255.,1.);}`);
  const SP = R.prog(g, `layout(location=0)in vec2 p;layout(location=1)in vec4 a;layout(location=2)in vec4 b;uniform vec2 R;uniform vec3 sh;out vec2 u;out vec3 k;void main(){float c=cos(a.w),s=sin(a.w);vec2 q=vec2(p.x*b.w,p.y)*a.z*.5;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+a.xy+sh.xy;gl_Position=vec4(q.x/R.x*2.-1.,1.-q.y/R.y*2.,0.,1.);u=(vec2(mod(b.x,4.),floor(b.x/4.))+p*.496+.5)/vec2(4.,3.);k=vec3(b.y,b.z,sh.z);}`,
    `precision mediump float;in vec2 u;in vec3 k;uniform sampler2D T;out vec4 o;void main(){if(k.z>.5){float a=texture(T,u,2.6).a*.36*k.y;o=vec4(0.,0.,0.,a);}else{vec4 c=texture(T,u,-.35);o=vec4(c.rgb*k.x,c.a)*k.y;}}`);
  const FX = R.tex(g, '../phool.webp', { alpha: 1 }), T = R.tex(g), MX = 2600, buf = new Float32Array(MX * 8), va = g.createVertexArray(), vb = g.createBuffer(), qb = g.createBuffer(); let n = 0;
  g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, buf.byteLength, g.DYNAMIC_DRAW); for (const i of [1, 2]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, (i - 1) * 16); g.vertexAttribDivisor(i, 1) } g.bindVertexArray(null);
  const add = (x, y, s, r, tile, br = 1, a = 1, sq = 1) => { if (n >= MX) return; buf.set([x, y, s, r, tile, br, a, sq], n++ * 8) };
  let nc, nr, sx, sg, fs, X, Y, U, Vv, ax, gc, gr, bx = [0, 0, 1, 1], acc = 0, pet = [];
  const FN = '700 $px "Tillana"', I = (c, r) => c * nr + r;
  const lay = () => {
    const { W, H } = S; sx = Math.max(31, Math.min(36, W / 12)); nc = Math.ceil(W / sx) | 1; sx = W / nc; fs = sx * 1.30; sg = sx * .93; nr = Math.ceil(H / sg) + 2; const m = nc * nr; X = new Float32Array(m); Y = new Float32Array(m); U = new Float32Array(m); Vv = new Float32Array(m); ax = new Float32Array(nc);
    for (let c = 0; c < nc; c++) { ax[c] = (c + .5) * sx; for (let r = 0; r < nr; r++) { const i = I(c, r); X[i] = U[i] = ax[c]; Y[i] = Vv[i] = r * sg - sg * .6 } } gc = nc >> 1; gr = Math.round(H * .33 / sg);
    const w = Math.min(W * .70, 460), y0 = sx * 2.15, y1 = S.A - 6; bx = [W / 2, (y0 + y1) / 2, w / 2, (y1 - y0) / 2]; T.put(aks(w, y1 - y0, FN, poora(), 3.2)); pet = []; if (S.done) for (let c = 0; c < nc; c++) ax[c] = side(c);
  };
  const side = c => c < nc / 2 ? -sx * .42 + c * sx * .17 : S.W + sx * .42 - (nc - 1 - c) * sx * .17;
  const phys = (dt, op) => {
    const gx = S.tl[0] * (sen ? 620 : 150), k = dt * dt;
    for (let c = 0; c < nc; c++) {
      if (op >= 0) { const dl = Math.abs(c - gc) / nc * .9; if (op > dl) ax[c] += (side(c) - ax[c]) * (1 - Math.exp(-dt * 3.1)) }
      const wd = Math.sin(S.t * .9 + c * .5) * 26 + Math.sin(S.t * 2.1 + c * 1.9) * 12; X[I(c, 0)] = ax[c]; Y[I(c, 0)] = -sg * .6;
      for (let r = 1; r < nr; r++) { const i = I(c, r), x = X[i], y = Y[i]; let nx = x + (x - U[i]) * .986 + (gx + wd) * k, ny = y + (y - Vv[i]) * .986 + 1900 * k; if (S.fr) { const dx = nx - S.fx, dy = ny - S.fy, d = Math.hypot(dx, dy) + .01, rr = sx * 1.75; if (d < rr) { nx += dx / d * (rr - d) * .32; ny += dy / d * (rr - d) * .10 } } U[i] = x; Vv[i] = y; X[i] = nx; Y[i] = ny }
      for (let q = 0; q < 4; q++) for (let r = 1; r < nr; r++) { const a = I(c, r - 1), b = a + 1, dx = X[b] - X[a], dy = Y[b] - Y[a], d = Math.hypot(dx, dy) || 1, f = (d - sg) / d; if (r === 1) { X[b] -= dx * f; Y[b] -= dy * f } else { X[a] += dx * f * .5; Y[a] += dy * f * .5; X[b] -= dx * f * .5; Y[b] -= dy * f * .5 } }
    }
  };
  return {
    font: [FN, C.u + C.v + 'और'], txt: ['एक फूल कम है।', 'वो आप हैं।', 'अपना फूल लगाइए'], start: lay, resize: lay, gap: () => X ? [X[I(gc, gr)], Y[I(gc, gr)]] : [0, 0], home: () => [S.W / 2, S.B - 50],
    finish: () => { for (let c = 0; c < nc; c++) for (let r = 1; r < nr; r++) U[I(c, r)] += (rnd(c * 3.3 + r) - .5) * 5 },
    draw: () => {
      const { W, H, t, dt } = S, q = since(), op = S.done ? q - .55 : -1; acc = Math.min(acc + dt, .05); while (acc > 1 / 60) { phys(1 / 60, op); acc -= 1 / 60 }
      g.viewport(0, 0, cv.width, cv.height); P.use(); R.bind(g, 0, T); g.uniform1i(P('T'), 0); g.uniform2f(P('R'), W, H); g.uniform2f(P('tl'), ...S.tl); g.uniform4f(P('bx'), ...bx); g.uniform1f(P('t'), t); g.uniform1f(P('on'), S.done ? 1 : 0); full();
      n = 0; const mid = gc; for (let c = 0; c < nc; c++) for (let r = 0; r < nr; r++) {
        if (c === gc && r === gr && !S.done) continue; const i = I(c, r), j = r ? i - 1 : i, a = r ? Math.atan2(Y[i] - Y[j], X[i] - X[j]) - Math.PI / 2 : 0, v = ((r + Math.abs(c - mid) * 1) % 9 + 9) % 9, pila = v > 4; add(X[i], Y[i], fs * (.97 + .07 * rnd(i)), a + (rnd(i * 1.3) - .5) * .8, c === gc && r === gr ? 3 : pila ? 4 + i * 7 % 4 : i * 7 % 3, c === gc && r === gr ? 1.35 : .90 + .14 * rnd(i + 9))
      }
      // upar toran: aam ke patte
      const nl = Math.ceil(W / (sx * .86)); for (let i = 0; i <= nl; i++) { const x = (i + .25) * W / nl; add(x, sx * .95 + 3 * Math.sin(t * 1.1 + i), sx * 2.5, .10 * Math.sin(t * 1.3 + i * .8) + (rnd(i) - .5) * .16 - S.tl[0] * .25, 8 + i % 2, .95, 1, 1.35) } for (let i = 0; i <= nc; i++) add(i * sx, sx * .05, fs * 1.02, i, 4 + i % 4);
      if (S.done && q > .5) { if (pet.length < Math.min(44, W / 11)) if (Math.random() < dt * 34) pet.push({ x: Math.random() * W, y: -30, v: 62 + Math.random() * 70, a: Math.random() * 6, w: Math.random() * 6, s: 15 + Math.random() * 15, k: Math.random() < .68 ? 10 : 11 }); for (const p of pet) { p.y += p.v * dt; p.x += (Math.sin(t * 1.6 + p.w) * 34 + S.tl[0] * 90) * dt; p.a += dt * (1 + p.w * .2); if (p.y > H + 40) { p.y = -30; p.x = Math.random() * W } add(p.x, p.y, p.s, p.a, p.k, 1.05, 1, .35 + .65 * Math.abs(Math.cos(t * 1.9 + p.w * 3))) } }
      if (!S.done) { const [hx, hy] = [X[I(gc, gr)], Y[I(gc, gr)]], z = 1 + .10 * Math.sin(t * 4); add(S.x, S.y, fs * (S.held || S.fly ? 1.5 : 1.95) * (S.held ? 1 : z), Math.sin(t * 1.4) * .25, 3, 1.35) }
      g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferSubData(g.ARRAY_BUFFER, 0, buf, 0, n * 8); SP.use(); R.bind(g, 0, FX); g.uniform1i(SP('T'), 0); g.uniform2f(SP('R'), W, H); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(va);
      g.uniform3f(SP('sh'), sx * .22, sx * .42, 1); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); g.uniform3f(SP('sh'), 0, 0, 0); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); g.disable(g.BLEND);
      ring = !S.done;
    }
  };
};
let ring = 0;

/* ---------- jagah ka ghera (jahan cheez lagni hai) ---------- */
const GH = R.prog(g, R.VQ, 'precision highp float;in vec2 v;out vec4 o;uniform vec2 R,p;uniform float t,r;uniform vec3 c;void main(){float d=distance(v*R,p),f=fract(t*.75),q=r*(1.+f*.9);float a=smoothstep(2.6,.6,abs(d-r))*.95+smoothstep(3.,.5,abs(d-q))*(1.-f)*.8;o=vec4(c*a,a*.0);}');
const ghera = (x, y, r, c) => { GH.use(); g.uniform2f(GH('R'), S.W, S.H); g.uniform2f(GH('p'), x, y); g.uniform1f(GH('t'), S.t); g.uniform1f(GH('r'), r); g.uniform3f(GH('c'), ...c); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); full(); g.disable(g.BLEND) };

/* ---------- chalana ---------- */
const MK = [aasmaan, sheesha, chaand, genda], DS = {}, VAR = [['#ffa04d', '#2a1000'], ['#f2c260', '#2b1700'], ['#cfe0ff', '#0b1430'], ['#ffc53d', '#3a0a14']]; let D = null, q = 1, avg = 16, fc = 0, dikh = 1, lastT = 0, mode = '', ready = 0;
const size = () => { const W = cv.clientWidth, H = cv.clientHeight, lim = C.ds === '0' || C.ds === '3' ? 1.75 : 1.4; S.W = W; S.H = H; S.D = Math.min(devicePixelRatio || 1, lim) * q; cv.width = Math.round(W * S.D); cv.height = Math.round(H * S.D) };
const naapo = () => { S.A = S.W >= 900 ? S.H * .84 : S.H - clamp($('#sh').offsetHeight, 200, S.H * .62); document.body.classList.toggle('kam', S.A < 340); S.B = Math.max(S.H * .5, $('#bol').offsetTop) };   // naam isi ke upar rahenge
const ghar = () => { const h = D.home(); S.x = S.px = h[0]; S.y = S.py = h[1]; S.vx = S.vy = 0 };
const bharo = () => {
  const K = R.KN[C.f], i = +C.ds, t = D.txt, dd = Math.ceil((new Date(C.d + 'T' + C.t) - Date.now()) / 864e5); $('#kk').textContent = K[0]; $('#h1').textContent = `${K[0]}: ${C.u} और ${C.v}`; $('#b1').textContent = (C.g ? C.g + ', ' : '') + t[0]; $('#b2').textContent = t[1]; $('#lag').textContent = t[2];
  $('#s1').textContent = R.din(C.d, { weekday: 'long', day: 'numeric', month: 'long' }); $('#s2').textContent = dd > 1 ? `${dd} दिन बाकी` : dd === 1 ? 'कल!' : dd === 0 ? 'आज!' : ''; $('#s3').textContent = `${R.baje(C.t)} से। ${HALL.n}, ${HALL.j}।`;
  const m = D.moon && D.moon(); $('#s4').hidden = !m; if (m) $('#s4').textContent = m.lit < .04 ? 'उस रात असली चाँद छुट्टी पर है, इसलिए रोशनी आप लाइए।' : `यह उसी रात का असली चाँद है, ${Math.round(m.lit * 100)}% रोशन।`;
  $('#d0').hidden = $('#j0').hidden = i !== 0; $('#c0').hidden = i !== 1 || !navigator.mediaDevices; $('#gn').hidden = !!C.g; $('#ra').href = HALL.m; const a = new Date(C.d + 'T' + C.t + ':00+05:30'), z = d => d.toISOString().replace(/[-:]|\.\d+/g, '');
  $('#ca').href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${C.u} और ${C.v}, ${K[0]}`)}&dates=${z(a)}/${z(new Date(+a + 4 * 36e5))}&location=${encodeURIComponent(HALL.n + ', ' + HALL.j)}`;
  document.documentElement.style.setProperty('--a', VAR[i][0]); document.documentElement.style.setProperty('--ai', VAR[i][1]); gin();
};
const kholo = async () => {                            // design chalu karo
  const i = clamp(+C.ds | 0, 0, 3); C.ds = String(i); D?.off?.(); ready = 0; size(); D = DS[i] ??= MK[i](); S.done = S.held = S.fly = 0; S.t0 = -1; mode = ''; document.body.className = ''; document.body.dataset.ds = C.ds; try { await Promise.race([document.fonts.load(D.font[0].replace('$', 60), C.u + C.v + 'और0123'), new Promise(r => setTimeout(r, 2500))]) } catch (e) { }
  bharo(); naapo(); D.start(); ghar(); ready = 1;
};
const lagGaya = () => {
  if (S.done) return; S.done = 1; S.t0 = S.t; S.fly = S.held = 0; const a = D.gap(); S.x = S.px = a[0]; S.y = S.py = a[1]; D.finish(); document.body.classList.remove('utha'); document.body.classList.add('jal'); try { navigator.vibrate?.([70, 60, 30, 40, 30, 60, 70, 50, 70]) } catch (e) { }
  const k = S.t0; setTimeout(() => { if (S.done && S.t0 === k && !mode) document.body.classList.add('khula') }, PV ? 1900 : 2500); PV && parent.postMessage({ t: 'laga' }, location.origin);
};
const udao = () => { if (!S.done && !S.fly) { S.fly = S.t; S.sx = S.x; S.sy = S.y; document.body.classList.add('utha') } };
const loop = ms => {
  requestAnimationFrame(loop); const t = ms / 1000; let dt = t - lastT; lastT = t; if (!dikh || !ready || document.hidden) return; if (dt > .25) dt = .016; S.dt = Math.min(.034, Math.max(.001, dt)); S.t += S.dt;
  avg += (dt * 1000 - avg) * .05; if (++fc > 70 && avg > 23 && q > .56) { q *= .82; fc = 0; avg = 16; size() }   // kamzor phone par bareeki khud kam
  const a = D.gap(), h = D.home();
  if (S.fly) { const k = sm(0, .95, S.t - S.fly), b = Math.sin(k * Math.PI) * S.W * .13; S.x = mix(S.sx, a[0], k) + b; S.y = mix(S.sy, a[1], k); if (k >= 1) lagGaya() }
  else if (!S.done) { const tx = S.held ? S.px : h[0], ty = S.held ? S.py : h[1] + Math.sin(S.t * 2) * 5, K = S.held ? 26 : 9, e = 1 - Math.exp(-S.dt * K); S.x += (tx - S.x) * e; S.y += (ty - S.y) * e } else { S.x = a[0]; S.y = a[1] }
  if (!sen) { S.tl[0] += (Math.sin(S.t * .55) * .22 - S.tl[0]) * .03; S.tl[1] += (Math.cos(S.t * .43) * .16 - S.tl[1]) * .03 }
  if (pk) { pk.hidden = !!S.done; pk.style.left = S.x + 'px'; pk.style.top = S.y + 'px' }
  D.draw(); if (!S.done && C.ds !== '1') ghera(a[0], a[1], C.ds === '2' ? Math.min(S.W * .105, S.H * .09) : C.ds === '3' ? S.W / 26 + 5 : 12, C.ds === '2' ? [.5, .62, .9] : [1, .82, .5]);
};
let sen = 0; addEventListener('deviceorientation', e => { if (e.gamma == null) return; sen = 1; const a = clamp(e.gamma / 32, -1, 1), b = clamp((e.beta - 48) / 38, -1, 1); S.tl[0] += (a - S.tl[0]) * .12; S.tl[1] += (b - S.tl[1]) * .12 });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !S.held) { sen = 1; S.tl[0] = (e.clientX / S.W - .5) * 1.1; S.tl[1] = (e.clientY / S.H - .5) * .9 } });

/* ---------- ungli ---------- */
let mv = 0, dp = null, D2 = [], stk = '';
const AK = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', ST = .021;   // likhawat: har kadam ki sirf disha, ek akshar mein
const b12 = n => AK[n >> 6 & 63] + AK[n & 63], u12 = s => AK.indexOf(s[0]) * 64 + AK.indexOf(s[1]);
const xy = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] };
const lakeer = (x, y, naya) => { const B = D.box(), nx = clamp((x - B.x) / B.w), ny = clamp((y - B.y) / B.w, 0, B.h / B.w * 1.15); if (naya || !dp) { if (D2.length > 330) return; dp = [nx, ny]; stk += (stk ? '.' : '') + b12(Math.round(nx * 4095)) + b12(Math.round(ny * 2047)); D2.push(1); D.bindu(B.x + nx * B.w, B.y + ny * B.w); return } let gd = 0; while (Math.hypot(nx - dp[0], ny - dp[1]) >= ST && gd++ < 60 && D2.length < 330) { const a = Math.round((Math.atan2(ny - dp[1], nx - dp[0]) / 6.2831853 + 1) * 64) % 64; dp = [dp[0] + Math.cos(a / 64 * 6.2831853) * ST, dp[1] + Math.sin(a / 64 * 6.2831853) * ST]; stk += AK[a]; D2.push(1); D.bindu(B.x + dp[0] * B.w, B.y + dp[1] * B.w) } };
let pk = null; if (PV) { cv.style.touchAction = 'pan-y'; for (const e of [document.documentElement, document.body]) e.style.overscrollBehavior = 'auto'; pk = document.createElement('div'); pk.style.cssText = 'position:fixed;width:130px;height:130px;margin:-65px 0 0 -65px;touch-action:none;cursor:grab'; cv.after(pk); pk.addEventListener('pointerdown', e => niche(e, 1)); pk.addEventListener('pointermove', e => hile(e)); pk.addEventListener('pointerup', () => chhoda()); pk.addEventListener('pointercancel', () => chhoda()) }
const niche = (e, hi) => { const [x, y] = xy(e); S.fx = x; S.fy = y; S.fr = 1; mv = 0; try { e.currentTarget.setPointerCapture(e.pointerId) } catch (_) { } D?.chhua?.(x, y); if (mode === 'likho') return lakeer(x, y, 1); if (!S.done && !S.fly && (hi || !PV || e.pointerType === 'mouse') && (Math.hypot(x - S.x, y - S.y) < 110 || y > S.H * .5)) { S.held = 1; S.px = x; S.py = y - (e.pointerType === 'mouse' ? 0 : 34); document.body.classList.add('utha') } };
cv.addEventListener('pointerdown', e => niche(e, 0));
const hile = e => { const [x, y] = xy(e); if (!S.fr && e.pointerType !== 'mouse') return; mv += Math.hypot(x - S.fx, y - S.fy); if (S.fr) { S.fx = x; S.fy = y } if (mode === 'likho' && S.fr) return lakeer(x, y); if (S.fr && D?.chhua && S.done && mv > 30) { mv = 0; D.chhua(x, y) } if (S.held) { S.px = x; S.py = y - (e.pointerType === 'mouse' ? 0 : 34); const a = D.gap(); if (Math.hypot(S.px - a[0], S.py - a[1]) < 34) udao() } };
cv.addEventListener('pointermove', hile);
const chhoda = () => { S.fr = 0; dp = null; if (!S.held) return; S.held = 0; const a = D.gap(), h = D.home(), k = Math.hypot(S.x - a[0], S.y - a[1]) / Math.hypot(h[0] - a[0], h[1] - a[1]); if (mv < 9 || k < .62) udao(); else document.body.classList.remove('utha') };
cv.addEventListener('pointerup', chhoda); cv.addEventListener('pointercancel', chhoda); $('#lag').onclick = udao;

/* ---------- jawab ---------- */
let num = 2, kh = 0; const gin = () => { $('#nu').textContent = num; $('#ha').textContent = num === 1 ? 'एक मेहमान आएगा' : `हम ${num} लोग आएँगे` };
$('#mi').onclick = () => { num = Math.max(1, num - 1); gin() }; $('#pl').onclick = () => { num = Math.min(30, num + 1); gin(); if (C.ds === '0') S.fr = 0 };
$$('.kh button').forEach((b, i) => b.onclick = () => { kh = i; $$('.kh button').forEach((x, j) => x.setAttribute('aria-pressed', i === j)) });
const jawab = ok => {
  const nm = C.g || R.saaf($('#gn').value, 30); if (!nm) { $('#gn').focus(); $('#gn').placeholder = 'पहले अपना नाम लिखिए'; return } const K = R.KN[C.f], n = ok ? num : 0, khn = ['शाकाहारी', 'मांसाहारी', 'शाकाहारी और मांसाहारी दोनों'][kh];
  if (PV) { parent.postMessage({ t: 'jawab', g: nm, n, kh, ok }, location.origin); $('#ha').textContent = ok ? 'जवाब घर वालों की गिनती में जुड़ गया' : 'जवाब पहुँच गया'; return }
  const link = HOME + '?r=' + R.band([C.k, nm, n, kh, ok ? 1 : 0]), m = ok ? `${C.u} और ${C.v} ${K[1]} में ${n === 1 ? 'मेरी हाज़िरी पक्की है' : `हम ${n} लोग आएँगे`}। खाना: ${khn}।\n${nm}` : `${C.u} और ${C.v} ${K[1]} में हम नहीं आ पाएँगे। दिल से दुआ।\n${nm}`;
  open(`https://wa.me/${R.tel(C.p)}?text=${encodeURIComponent(m + '\n\nघर वाले यहाँ दबाएँ, गिनती अपने आप जुड़ जाएगी: ' + link)}`, '_blank', 'noopener');
};
$('#ha').onclick = () => jawab(1); $('#na').onclick = () => jawab(0);
$('#c0').onclick = async () => { const r = await D.cam(); $('#c0').textContent = r > 0 ? 'कैमरा बंद करें' : r < 0 ? 'कैमरा नहीं खुला' : 'शीशों में खुद को देखिए'; $('#s4').hidden = r <= 0; if (r > 0) $('#s4').textContent = 'कैमरा सिर्फ़ आपके फ़ोन में चल रहा है, कहीं भेजा नहीं जाता।'; naapo(); D.resize() };

/* ---------- aasmaan mein dua ---------- */
const likho = on => { mode = on ? 'likho' : ''; document.body.classList.toggle('dua', on); stk = ''; D2 = []; D.likho(on); $('#dt').textContent = 'उँगली से आसमान में लिखिए'; $('#d1').textContent = 'मिटाएँ'; $('#d2').textContent = 'भेजिए' };
$('#d0').onclick = () => likho(1); $('#d1').onclick = () => { if (mode === 'padho' || !stk) { location.hash = ''; mode = ''; document.body.classList.remove('dua'); D.likho(0); if (!S.done) lagGaya(); document.body.classList.add('khula'); return } stk = ''; D2 = []; D.mita() };
$('#d2').onclick = async () => {
  if (mode === 'padho') return $('#d1').onclick(); if (!stk) { $('#dt').textContent = 'पहले उँगली से कुछ लिखिए'; return } const nm = C.g || R.saaf($('#gn').value, 30) || 'एक मेहमान', l = R.cardLink(BASE, { ...C, g: nm }) + '&b=' + stk, m = `${C.u} और ${C.v}, ${nm} ने आपके हॉल के आसमान में कुछ लिखा है: ${l}`;
  if (PV) { $('#dt').textContent = 'दुआ दूल्हा-दुल्हन तक पहुँच गई'; setTimeout(() => likho(0), 1500); return } open(`https://wa.me/${R.tel(C.p)}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
};
const padho = async b => {                            // bheji hui dua: likhne ke kram mein phir se likhi jaati hai
  lagGaya(); mode = 'padho'; document.body.classList.add('dua'); document.body.classList.remove('khula'); $('#dt').textContent = (C.g || 'एक मेहमान') + ' ने आसमान में लिखा'; $('#d1').hidden = true; $('#d2').textContent = 'कार्ड देखिए'; await new Promise(r => setTimeout(r, 1500)); D.likho(1); await new Promise(r => setTimeout(r, 700)); const B = D.box();
  for (const s of b.split('.').slice(0, 60)) { let x = u12(s) / 4095, y = u12(s.slice(2)) / 2047; D.bindu(B.x + x * B.w, B.y + y * B.w); for (const c of s.slice(4, 400)) { const a = AK.indexOf(c) / 64 * 6.2831853; x += Math.cos(a) * ST; y += Math.sin(a) * ST; D.bindu(B.x + x * B.w, B.y + y * B.w); await new Promise(r => setTimeout(r, 16)); if (mode !== 'padho') return } }
};

/* ---------- phone jodna ---------- */
let JK = 2; const jn = $('#jn'), ji = $('#ji'), jt = () => { jn.replaceChildren(...[2, 3, 4, 5].map(k => { const b = document.createElement('button'); b.textContent = k; b.setAttribute('aria-pressed', k === JK); b.onclick = () => { JK = k; jt() }; return b })); ji.replaceChildren(...[...Array(JK).keys()].map(i => { const b = document.createElement('button'); b.textContent = i + 1; b.onclick = () => jodo(i); return b })) };
const jodo = async i => { $('#jo').hidden = true; $('#jb').hidden = false; document.body.classList.add('jod'); mode = 'jod'; try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }) } catch (e) { } size(); naapo(); D.resize(); const o = { K: JK, i, of: 0 }; D.jodo(o); o.of = await R.ghadi(); try { await navigator.wakeLock?.request('screen') } catch (e) { } };
$('#j0').onclick = () => { jt(); $('#jo').hidden = false }; $('#jx').onclick = () => $('#jo').hidden = true; $('#jb').onclick = () => { $('#jb').hidden = true; document.body.classList.remove('jod'); mode = ''; D.jodo(null); document.exitFullscreen?.().catch(() => { }) };

/* ---------- shuru ---------- */
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const w = S.W, h = S.H; size(); naapo(); if (D && (Math.abs(w - S.W) > 2 || Math.abs(h - S.H) > 60)) { D.resize(); if (!S.done) ghar() } }, 120) });
new IntersectionObserver(e => { dikh = e[0].isIntersecting; fc = 0 }).observe(cv);
addEventListener('message', e => { if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.t === 'card') { const same = m.d.ds === C.ds && !m.phir; lagao(m.d); if (same && D) { D.font[1] = C.u + C.v; bharo(); naapo(); D.resize(); if (!S.done) ghar() } else kholo() } if (m.t === 'lagao') udao() });
if (Q.has('n')) num = clamp(+Q.get('n') | 0, 1, 30);
kholo().then(() => { const b = Q.get('b'); if (b && /^[\w.-]{4,6000}$/.test(b)) { if (C.ds !== '0') { C.ds = '0'; kholo().then(() => padho(b)) } else padho(b) } const j = (Q.get('jod') || '').split(',').map(Number); if (j.length === 2 && j[0] > 0) { JK = clamp(j[0], 2, 5); lagGaya(); jodo(clamp(j[1] - 1, 0, JK - 1)) } });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = 0 }); cv.addEventListener('webglcontextrestored', () => location.reload());
requestAnimationFrame(loop); window.CARD = { S, C, udao, lagGaya, kholo, D: () => D };
})();
