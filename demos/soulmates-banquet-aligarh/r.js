// r.js : roshniyon ka engine. Main page aur mehmaan ka card, dono isi se chalte hain.
(() => {
'use strict';
const R = window.R = {};
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t,
  sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) },
  rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };   // har roshni ka apna pakka number
Object.assign(R, { clamp, mix, sm, rnd });

/* ---------- WebGL ke chhote auzaar ---------- */
R.gl = cv => cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
R.prog = (g, vs, fs) => {
  const P = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
    const x = g.createShader(t); g.shaderSource(x, '#version 300 es\n' + s); g.compileShader(x);
    if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x));
    g.attachShader(P, x);
  }
  g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) console.error(g.getProgramInfoLog(P)); const L = {};
  const f = n => n in L ? L[n] : L[n] = g.getUniformLocation(P, n); f.use = () => g.useProgram(P); return f;
};
R.VQ = 'layout(location=0)in vec2 p;out vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
R.full = g => {
  const a = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, b);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
  return () => { g.bindVertexArray(a); g.drawArrays(g.TRIANGLES, 0, 3) };
};
R.bind = (g, i, T) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T.t) };
// src: photo ka pata, canvas, ya kuch nahi. wrap: ulta-seedha dohrana (kamre ki chhat aur farsh badhane ke liye)
R.tex = (g, src, o = {}) => {
  const T = { t: g.createTexture(), w: 1, h: 1, ok: 0 };
  g.bindTexture(g.TEXTURE_2D, T.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([10, 12, 20, 255]));
  T.put = (im, mip = 1) => {
    g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, T.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.alpha);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
    if (mip) g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
    const w = o.wrap ? g.MIRRORED_REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w);
    T.w = im.videoWidth || im.naturalWidth || im.width; T.h = im.videoHeight || im.naturalHeight || im.height; T.ok = 1;
  };
  if (typeof src === 'string') { const im = new Image(); im.src = src; im.decode().then(() => { T.put(im); o.cb && o.cb(T) }).catch(() => { }) } else if (src) T.put(src);
  return T;
};

/* ---------- kaagaz ke shabd se roshniyon ki jagah ---------- */
R.fit = (x, t, font, w, h) => {
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = font.replace('$', 100);
  const m = x.measureText(t), a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, k = Math.min(w / Math.max(1, l + r), h / Math.max(1, a + d));
  return { px: 100 * k, dx: (l - r) / 2 * k, dy: (a - d) / 2 * k };
};
const dil = t => [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17];
R.dil = dil;
R.dilPts = (cx, cy, r, n) => {            // dil ka kinaara, barabar doori par n bulb
  const P = [], L = [0]; for (let i = 0; i <= 240; i++) { P.push(dil(i / 240 * 2 * Math.PI)); if (i) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])) }
  const o = []; for (let k = 0, i = 0; k < n; k++) { const q = L[240] * k / n; while (L[i + 1] < q) i++; const f = (q - L[i]) / (L[i + 1] - L[i] || 1); o.push([cx + r * mix(P[i][0], P[i + 1][0], f), cy + r * mix(P[i][1], P[i + 1][1], f)]) } return o;
};
const lc = document.createElement('canvas');
// L: [{t:'नेहा', h:.4, c:0}, {dil:1, h:.2, c:1}, ...]. wapas: [[x, y, rang], ...] (w x h ke andar, upar-baayan kona 0,0)
R.likh = (L, w, h, max, font, st = 4.4) => {
  w = Math.max(20, Math.ceil(w)); h = Math.max(20, Math.ceil(h)); lc.width = w; lc.height = h;
  const x = lc.getContext('2d', { willReadFrequently: true }), rows = []; let y = 0, ar = 0;
  for (const l of L) {
    const hh = l.h * h, yy = y; y += hh; x.clearRect(0, 0, w, h); x.fillStyle = '#fff';
    if (l.dil) { rows.push({ l, cy: yy + hh / 2, r: hh * .46 }); continue }
    const f = R.fit(x, l.t, l.f || font, w * (l.w || 1), hh * .94); x.font = (l.f || font).replace('$', f.px); x.fillText(l.t, w / 2 + f.dx, yy + hh / 2 + f.dy);
    const d = x.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 110) n++; ar += n; rows.push({ l, d });
  }
  const s = Math.max(st, Math.sqrt(ar / (.866 * max)) * 1.015), o = [];
  for (const q of rows) {
    if (q.l.dil) { o.dil = { x: w / 2, y: q.cy, r: q.r }; if (!q.l.khali) for (const p of R.dilPts(w / 2, q.cy, q.r, q.l.n || 26)) o.push([p[0], p[1], q.l.c || 0]); continue }
    for (let r = 0, yy = s * .4; yy < h; yy += s * .866, r++) for (let xx = r & 1 ? s * .5 : 0; xx < w; xx += s) if (q.d[((yy | 0) * w + (xx | 0)) * 4 + 3] > 110) o.push([xx, yy, q.l.c || 0]);
  }
  o.step = s; return o;
};

/* ---------- roshniyan: har ek ka wazan hai, wo apni jagah khud daud kar jaati hai ---------- */
const PV = 'layout(location=0)in vec3 a;layout(location=1)in vec4 c;uniform vec2 R;uniform float D,gm;out vec4 k;void main(){k=c;float z=a.z;if(gm>.5){z=min(z,34.);k.a*=min(a.z*a.z/225.,24.);}gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.);gl_PointSize=min(z*D,300.);}',
  PF = 'precision mediump float;in vec4 k;uniform highp float gm;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float h=1.-d;if(gm>.5){o=vec4(k.rgb*k.a*h*h*gm*.01,1.);return;}float q=smoothstep(.30,.08,d);o=vec4((k.rgb*h*h*h*.62+mix(k.rgb,vec3(1.),.62)*q*1.15)*k.a,1.);}';
R.Lights = (g, N, M = 0) => {
  const F = () => new Float32Array(N), s = { N, M, x: F(), y: F(), vx: F(), vy: F(), s: F(), a: F(), r: F(), g: F(), b: F(), tx: F(), ty: F(), ts: F(), ta: F(), tr: F(), tg: F(), tb: F(), w: F(), q: new Array(N), k: F(), n: 0 };
  for (let i = 0; i < N; i++) { s.k[i] = 24 + rnd(i + .5) * 26; s.r[i] = s.tr[i] = 1; s.g[i] = s.tg[i] = .8; s.b[i] = s.tb[i] = .5 }
  // abhi (w=0) ya thodi der baad (w = ghadi ka samay) nayi jagah
  s.to = (i, x, y, sz, a, c, w = 0) => { if (w) { s.w[i] = w; s.q[i] = [x, y, sz, a, c] } else { s.w[i] = 0; s.tx[i] = x; s.ty[i] = y; s.ts[i] = sz; s.ta[i] = a; if (c) { s.tr[i] = c[0]; s.tg[i] = c[1]; s.tb[i] = c[2] } } };
  s.put = (i, x, y) => { s.x[i] = s.tx[i] = x; s.y[i] = s.ty[i] = y; s.vx[i] = s.vy[i] = 0 };
  const ch = []; for (let i = 0; i < M; i++) ch.push({ l: 9, d: 1, x: 0, y: 0, vx: 0, vy: 0, c: [1, 1, 1], s: 10 }); let ci = 0;
  s.phat = (x, y, n, sp, cs, sz = 13) => { for (let i = 0; i < n && M; i++) { const c = ch[ci = (ci + 1) % M], a = Math.random() * 6.283, v = sp * Math.sqrt(.25 + .75 * Math.random()); c.x = x; c.y = y; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v; c.l = 0; c.d = 1.3 + Math.random() * 1.1; c.c = cs[Math.random() * cs.length | 0]; c.s = sz * (.7 + Math.random() * .6) } };
  const buf = new Float32Array((N + M) * 7), vb = g.createBuffer(), va = g.createVertexArray();
  g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, buf.byteLength, g.DYNAMIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 28, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 28, 12); g.bindVertexArray(null);
  const P = R.prog(g, PV, PF);
  s.step = (t, dt, fx = 0, fy = 0, fr = 0, km = 1) => {
    const e = Math.min(1, dt * 7); let m = 0;
    for (let i = 0; i < N; i++) {
      if (s.w[i] && t >= s.w[i]) { const q = s.q[i]; s.to(i, q[0], q[1], q[2], q[3], q[4]) }
      const k = s.k[i] * km, c = 1.66 * Math.sqrt(k); let ax = (s.tx[i] - s.x[i]) * k - s.vx[i] * c, ay = (s.ty[i] - s.y[i]) * k - s.vy[i] * c;
      if (fr) { const dx = s.x[i] - fx, dy = s.y[i] - fy, d = Math.hypot(dx, dy) + .01; if (d < fr) { const f = (1 - d / fr) * 5200 / d; ax += dx * f; ay += dy * f } }
      s.vx[i] += ax * dt; s.vy[i] += ay * dt; s.x[i] += s.vx[i] * dt; s.y[i] += s.vy[i] * dt;
      s.s[i] += (s.ts[i] - s.s[i]) * e; s.a[i] += (s.ta[i] - s.a[i]) * e; s.r[i] += (s.tr[i] - s.r[i]) * e; s.g[i] += (s.tg[i] - s.g[i]) * e; s.b[i] += (s.tb[i] - s.b[i]) * e;
      if (s.a[i] < .006) continue;
      const o = m++ * 7, j = s.s[i] * .045; buf[o] = s.x[i] + Math.sin(t * 1.7 + i * 2.4) * j; buf[o + 1] = s.y[i] + Math.cos(t * 1.3 + i * 1.7) * j; buf[o + 2] = s.s[i]; buf[o + 3] = s.r[i]; buf[o + 4] = s.g[i]; buf[o + 5] = s.b[i]; buf[o + 6] = s.a[i] * (.88 + .12 * Math.sin(t * 5 + i * 9.1));
    }
    for (const c of ch) { c.l += dt; if (c.l >= c.d) continue; const q = Math.exp(-1.9 * dt); c.vx *= q; c.vy = c.vy * q + 62 * dt; c.x += c.vx * dt; c.y += c.vy * dt; const f = 1 - c.l / c.d, o = m++ * 7; buf[o] = c.x; buf[o + 1] = c.y; buf[o + 2] = c.s * (.6 + .6 * f); buf[o + 3] = c.c[0]; buf[o + 4] = c.c[1]; buf[o + 5] = c.c[2]; buf[o + 6] = Math.min(1, f * 1.7) * (f < .35 ? .55 + .45 * Math.sin(c.l * 60 + c.x) : 1) }
    s.n = m; g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferSubData(g.ARRAY_BUFFER, 0, buf, 0, m * 7);
  };
  s.raw = (fn, n) => { for (let i = 0; i < n; i++) fn(i, buf, i * 7); s.n = n; g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferSubData(g.ARRAY_BUFFER, 0, buf, 0, n * 7) };   // seedha hisaab (do phone jodne wala khel)
  s.draw = (W, H, D, gm = 0) => { P.use(); g.uniform2f(P('R'), W, H); g.uniform1f(P('D'), D); g.uniform1f(P('gm'), gm); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(va); g.drawArrays(g.POINTS, 0, s.n); g.disable(g.BLEND) };
  return s;
};

/* ---------- roshni ka asar: bulb jahan hon, ghaas aur deewar wahan sach mein chamke ---------- */
R.Glow = g => {
  const fl = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'), T = { t: g.createTexture() }, f = g.createFramebuffer(); let w = 0, h = 0;
  T.render = (L, W, H) => {
    const nw = 56, nh = Math.max(24, Math.round(56 * H / W)); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, T.t);
    if (nw !== w || nh !== h) { w = nw; h = nh; g.texImage2D(g.TEXTURE_2D, 0, fl ? g.RGBA16F : g.RGBA, w, h, 0, g.RGBA, fl ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T.t, 0) }
    g.bindFramebuffer(g.FRAMEBUFFER, f); g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT);
    L.draw(W, H, w / W * 9, 1.0); g.bindFramebuffer(g.FRAMEBUFFER, null);
  };
  return T;
};

/* ---------- photo ke andar chalna: darwaaze ke paar agli photo ---------- */
R.PHOTO = `precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,L;uniform vec2 R;uniform vec4 va,vb,po;uniform vec2 pc;uniform vec3 wv;uniform float e,bl,la,lb,ma,mb,cu,t,gr;
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// photo jahan khatam ho, wahan raat ka aasmaan (m=0) ya kamre ka aks (m=1)
vec3 shot(sampler2D T,vec2 q,float m,float l){float up=max(0.,-q.y),dn=max(0.,q.y-1.);vec3 a;
 if(m<.5){float y=q.y<0.?.01:dn>0.?1.-abs(mod(dn+.11,.22)-.11):q.y;a=textureLod(T,vec2(q.x,y),l+dn*6.).rgb;vec3 s=textureLod(T,vec2(q.x,.03),6.).rgb;a=mix(a,s,smoothstep(.12,.0,q.y));a*=a;a=mix(a,vec3(.0015,.0021,.0062),smoothstep(0.,.8,up)*.9);}
 else{a=textureLod(T,q,l+(up+dn)*5.).rgb;a*=a*exp(-up*2.6);}
 return a*exp(-dn*3.4);}
void main(){vec2 q=va.xy+(v-.5)*va.zw;vec3 c;
 if(bl>.004){c=vec3(0.);float j=hh(gl_FragCoord.xy);for(int i=0;i<5;i++)c+=shot(A,mix(q,po.xy,(float(i)+j)*.2*bl),ma,la);c*=.2;}else c=shot(A,q,ma,la);
 if(e>.001){vec2 b=vb.xy+(v-pc)*vb.zw;
  if(cu>.5){ // parda beech se khulta hai
   float E=e*e*(3.-2.*e),s=v.x<.5?v.x:1.-v.x,w=.5*(1.-E*1.08*(1.+.16*sin(3.14*v.y)))+.006*E*sin(v.y*23.+t*2.),x=.5*s/max(w,.002);
   vec3 y=shot(A,va.xy+(vec2(v.x<.5?x:1.-x,v.y)-.5)*va.zw,ma,la)*(1.+.55*E*sin(x*95.+v.y*3.))*(1.-.5*E*smoothstep(.0,.5,x));
   vec3 z=shot(B,b,mb,lb)*mix(1.,smoothstep(0.,.09,s-w),.75);c=mix(z,y,smoothstep(.004,-.004,s-w));
  }else{vec2 m=(q-po.xy)/po.zw;float d=pow(pow(abs(m.x),3.)+pow(abs(m.y),3.),.33333)-1.,f=mix(.10,.42,e),w=(1.-smoothstep(-f,f,d))*smoothstep(.0,.20,e);
   c=mix(c,shot(B,b,mb,lb),w);c+=vec3(1.,.60,.26)*exp(-d*d/(f*f*.35))*e*(1.-e)*(1.-e)*1.1;}}
 vec3 fu=c;if(wv.z>=0.){float d=distance(v*R,wv.xy),n=smoothstep(wv.z,wv.z-170.,d);vec3 k=min(c,vec3(.34))*vec3(.060,.078,.135)+vec3(.0005,.0008,.0022);c=mix(k,c,n)+vec3(1.,.72,.38)*exp(-pow((d-wv.z+60.)/55.,2.))*.05*step(1.,wv.z);}
 vec3 l=texture(L,vec2(v.x,1.-v.y)).rgb;c+=fu*l*7.+l*.010;
 vec2 d=v-.5;c*=1.-dot(d,d)*.5;c*=1.-gr*smoothstep(.52,1.,v.y)*.86;
 c=c*(1.+c*.25)/(1.+c*.45);o=vec4(sqrt(clamp(c*1.12,0.,1.))+(hh(v*R+fract(t))-.5)/255.,1.);}`;
// s: {ar, k (photo ka kitna hissa dikhe), x, y (photo ka bindu), a (wo screen par kahan ho), po:[x,y,aadhi chaudai,aadhi oonchai]}; z: 0 door .. 1 darwaaze par
R.view = (s, W, H, z = 0) => {
  const as = W / H, kE = Math.max(Math.min(2 * s.po[2], 2 * s.po[3] * as / s.ar), s.k / 3.4), k = s.k * Math.pow(kE / s.k, z), h = (1 - k / s.k) / (1 - kE / s.k), K = s.ar / as;
  return [mix(s.x, s.po[0], h), mix(s.y + (.5 - s.a) * s.k * K, s.po[1], h), k, k * K, kE];
};
R.px = (V, W, H, u, v, px = .5, py = .5) => [((u - V[0]) / V[2] + px) * W, ((v - V[1]) / V[3] + py) * H];
R.lod = (T, k, W, D) => Math.max(0, Math.log2(T.w * k / (W * D)) - .2);

/* ---------- card ki chitthi: saari jaankari link mein hi, kahin server par nahi ---------- */
const KEY = ['f', 'ds', 'd', 't', 'p', 'k', 'u', 'v', 'g'];
R.band = a => { const b = new TextEncoder().encode(a.join('\x1f')); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
R.khol = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))).split('\x1f') } catch (e) { return null } };
R.cardLink = (base, c) => base + '?c=' + R.band(KEY.map(k => c[k] ?? ''));
R.cardPadho = q => { const a = q.get('c') && R.khol(q.get('c')), o = {}; if (a) KEY.forEach((k, i) => o[k] = a[i] || ''); else for (const k of KEY) if (q.get(k)) o[k] = q.get(k); return o };
R.KN = { shaadi: ['शुभ विवाह', 'की शादी'], nikah: ['निकाह', 'के निकाह'], walima: ['दावत-ए-वलीमा', 'के वलीमे'], sagai: ['सगाई', 'की सगाई'], reception: ['रिसेप्शन', 'के रिसेप्शन'], haldi: ['हल्दी और संगीत', 'की हल्दी'] };
R.saaf = (s, n = 26) => String(s || '').replace(/[<>\x00-\x1f]/g, '').trim().slice(0, n);
R.iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
R.din = (d, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d + 'T12:00:00').toLocaleDateString('hi-IN', o);
R.baje = t => { const [h, m] = (t || '19:30').split(':').map(Number); return (h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात') + ' ' + (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + ' बजे' };
R.tel = s => { let d = String(s || '').replace(/\D/g, '').replace(/^0+/, ''); return d.length === 10 ? '91' + d : d };

/* ---------- us raat ka asli chaand (suraj aur chaand ki jagah ka hisaab) ---------- */
R.chaand = ms => {
  const r = Math.PI / 180, d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, M = (134.963 + 13.064993 * d) * r, G = (357.529 + .98560028 * d) * r, L = 218.316 + 13.176396 * d, S = 280.459 + .98564736 * d + 1.915 * Math.sin(G) + .02 * Math.sin(2 * G), D = (L - 280.459 - .98564736 * d) * r;
  const l = L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + .658 * Math.sin(2 * D) - .186 * Math.sin(G), e = ((l - S) % 360 + 360) % 360;
  return { e, lit: (1 - Math.cos(e * r)) / 2 };   // e: 0 amavasya, 180 poornima
};

/* ---------- do phone, ek aasmaan: dono phone ek hi ghadi dekhte hain ---------- */
// i: roshni, t: 0..16 second, K: kitne phone, T: shabd ke bindu (400 x 720 ke phone-khaanon mein). wapas [x, y, size, chamak]
R.jodPath = (i, t, K, T) => {
  const a = rnd(i), b = rnd(i + 77.7), c = rnd(i + 191.3), W = 400 * K, q = T[i % T.length], dl = a * 1.5;
  const gx = 40 + 320 * b, gy = 560 + 130 * c, e1 = sm(.2 + dl, 2.6 + dl, t), u = clamp((t - .9 - dl) / 4.6), fx = mix(gx, W - 30 - 300 * (1 - b) * (1 - u), u), fy = 330 + Math.sin(u * 5.2 * K + 1) * 96 + (c - .5) * 86 * (1 + .6 * Math.sin(u * 9 + i));
  const e2 = sm(5 + a * .9, 7.6 + a * .9, t), e3 = clamp((t - 12.6 - q[0] / W * .8) / 2.4);
  let x = mix(mix(gx, fx, e1), q[0], e2), y = mix(mix(gy, fy, e1), q[1], e2), s = mix(15, 13, e2), A = sm(0, .5, t) * (.85 + .15 * Math.sin(t * 6 + i));
  if (e3 > 0) { const an = a * 6.283, v = 60 + 150 * c; x += Math.cos(an) * v * e3; y += Math.sin(an) * v * e3 * .7 + 420 * e3 * e3; A *= 1 - e3 }
  return [x, y, s, A];
};
// server ki ghadi se apni ghadi milao (phone ki ghadiyan aksar kuch second aage-peeche hoti hain)
R.ghadi = async () => {
  let lo = -1e15, hi = 1e15;
  for (let i = 0; i < 12; i++) {
    try { const a = Date.now(), r = await fetch(location.pathname + '?g=' + a + i, { method: 'HEAD', cache: 'no-store' }), b = Date.now(), s = Date.parse(r.headers.get('date')); if (!s) break; const l = s - b, h = s + 1000 - a; if (l > hi || h < lo) { lo = l; hi = h } else { lo = Math.max(lo, l); hi = Math.min(hi, h) } } catch (e) { break }
    if (hi - lo < 130) break; await new Promise(r => setTimeout(r, 47 + 83 * (i % 5)));
  }
  return hi < 1e14 ? (lo + hi) / 2 : 0;
};
})();
