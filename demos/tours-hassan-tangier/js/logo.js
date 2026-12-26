// Tours Hassan ka zinda logo. Kan pehle chhallon (orbit) mein ghoomte hain, phir ek saath "collapse" hokar TH ban jaate hain, phir van aati hai.
(function () {
  var W = 240, H = 172, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, GOLD = '#c59a4e';
  var T = 'M60 12H132V31H127C125 22 121 19 112 19H103V84C103 90 106 92 112 93V97H80V93C86 92 89 90 89 84V19H80C71 19 67 22 65 31H60Z';
  var HH = 'M108 36H130V39C126 40 125 41 125 45V62H147V45C147 41 146 40 142 39V36H164V39C160 40 159 41 159 45V88C159 92 160 93 164 94V97H142V94C146 93 147 92 147 88V68H125V88C125 92 126 93 130 94V97H108V94C112 93 113 92 113 88V45C113 41 112 40 108 39Z';
  var ROAD = 'M70 50C34 62 18 92 50 111C84 130 150 128 212 122L206 108C150 114 104 114 78 101C54 89 54 68 72 54Z', MID = 'M66 55C38 70 34 91 62 106C92 121 148 121 206 115';
  var BODY = 'M-31 -6H-25A7 7 0 0 1 -11 -6H13A7 7 0 0 1 27 -6H31L32 -9V-14L29 -16.5L20 -18.6L12.5 -27H-28.5L-31.5 -25.5Z', WIN = 'M-28.8 -24.8H-15.5V-17.8H-28.8ZM-13.8 -24.8H-1V-17.8H-13.8ZM.8 -24.8H11.4L17.4 -17.8H.8Z';
  var P2 = function (d) { return new Path2D(d); }, ease = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, back = function (t) { t = Math.max(0, Math.min(1, t)); return 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); };
  var svgP = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svgP.setAttribute('d', MID); var LEN = svgP.getTotalLength();

  function van(c, u, dark, t) { // u = sadak par kahan (0-1)
    var s = LEN * u, a = svgP.getPointAtLength(Math.max(0, s - 1.5)), b = svgP.getPointAtLength(Math.min(LEN, s + 1.5)), k = .55 + .45 * ease((u - .3) / .55); c.save(); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2 + 2 + Math.sin(t * 22) * .35 * (u < .84 ? 1 : 0)); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(k, k);
    c.lineWidth = 3.2; c.lineJoin = 'round'; c.strokeStyle = dark ? '#0b1a2c' : '#fff'; c.stroke(P2(BODY)); c.fillStyle = dark ? '#fdfbf5' : '#14243c'; c.fill(P2(BODY)); c.fillStyle = dark ? '#33506d' : '#9fb6c6'; c.fill(P2(WIN)); c.fillStyle = '#c3221c'; c.fillRect(-31, -13.6, 40, 1.7); c.fillStyle = '#ffc91f'; c.fillRect(-31, -11.9, 43, 1.7); c.fillStyle = '#ffe9a6'; c.fillRect(29, -14, 3, 2.4);
    [-18, 20].forEach(function (x) { c.beginPath(); c.arc(x, -5.4, 5.6, 0, 7); c.fillStyle = dark ? '#0b1a2c' : '#0b1420'; c.fill(); c.beginPath(); c.arc(x, -5.4, 2.7, 0, 7); c.fillStyle = GOLD; c.fill(); }); c.restore();
  }
  function still(c, dark, o) { // o.road dash ka khisakna, o.word naam likhna hai ya nahi
    c.fillStyle = dark ? '#e8edf2' : '#14243c'; if (!dark) c.fillStyle = '#14243c'; c.save(); c.fillStyle = dark ? '#5d7690' : '#14243c'; c.fill(P2(ROAD)); c.strokeStyle = '#fff'; c.lineWidth = 2.3; c.setLineDash([9, 7]); c.lineDashOffset = -(o.road || 0); c.stroke(P2(MID)); c.restore();
    c.fillStyle = dark ? '#fdfbf5' : '#14243c'; c.fill(P2(T)); c.save(); c.lineWidth = 2.6; c.strokeStyle = dark ? '#0b1a2c' : '#fff'; c.stroke(P2(HH)); c.restore(); c.fillStyle = GOLD; c.fill(P2(HH));
    if (o.word !== false) { c.textAlign = 'center'; c.fillStyle = dark ? '#fdfbf5' : '#14243c'; c.font = '900 23px Overpass,sans-serif'; try { c.letterSpacing = '1.6px'; } catch (e) { } c.fillText('TOURS HASSAN', 120.8, 150); c.fillStyle = GOLD; c.font = '700 7.6px Overpass,sans-serif'; try { c.letterSpacing = '1.5px'; } catch (e) { } c.fillText('VOYAGEZ EN TOUTE CONFIANCE', 120.7, 165); c.fillRect(4, 162, 31, .9); c.fillRect(206, 162, 31, .9); }
  }

  function QLogo(cv, opt) {
    opt = opt || {}; var dark = !!opt.dark, c = cv.getContext('2d'), N = opt.n || (innerWidth < 760 ? 1500 : 2300), pts = [], t = 0, st = opt.start || 0, last = 0, on = false, S = 1, ox = 0, oy = 0, img, me = this, burst = 0;
    function fit() { var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = r.width || opt.w, h = r.height || opt.h; cv.width = w * d; cv.height = h * d; S = Math.min(cv.width / (W * (opt.pad || 1.7)), cv.height / (H * (opt.pad || 1.7))); ox = cv.width / 2 - W * S / 2; oy = cv.height / 2 - H * S / 2; img = document.createElement('canvas'); img.width = W * S; img.height = H * S; var g = img.getContext('2d'); g.scale(S, S); still(g, dark, {}); }
    function seed() { var g = document.createElement('canvas'), k = 2; g.width = W * k; g.height = H * k; var q = g.getContext('2d', { willReadFrequently: true }); q.scale(k, k); still(q, dark, {}); var d = q.getImageData(0, 0, W * k, H * k).data, A = []; for (var y = 0; y < H * k; y += 1) for (var x = 0; x < W * k; x += 1) { var i = (y * W * k + x) * 4; if (d[i + 3] > 150) A.push([x / k, y / k, d[i], d[i + 1], d[i + 2]]); }
      pts = []; for (var n = 0; n < N; n++) { var p = A[Math.floor((n + .5) / N * A.length)], r = n % 3; pts.push({ x: p[0], y: p[1], col: 'rgb(' + p[2] + ',' + p[3] + ',' + p[4] + ')', r: r, a: Math.random() * 6.283, v: (1.5 - r * .32) * (r === 1 ? -1 : 1), j: Math.random() - .5, d: Math.hypot(p[0] - 120, p[1] - 80) / 420 + Math.random() * .12, gold: Math.random() < .55 }); } }
    function ring(p, tt) { var R = [62, 86, 112][p.r], th = p.a + tt * p.v, wv = Math.sin(th * [7, 9, 12][p.r] - tt * 5) * 3.4, rr = R + wv + p.j * 7, til = [-.5, .42, 0][p.r], x = Math.cos(th) * rr, y = Math.sin(th) * rr * [.42, .4, .86][p.r]; return [120 + x * Math.cos(til) - y * Math.sin(til), 82 + x * Math.sin(til) + y * Math.cos(til), .55 + .45 * Math.sin(th)]; }
    function draw() {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(S, 0, 0, S, ox, oy); var C = opt.spin == null ? 1.05 : opt.spin, q = t - C, fin = ease((q - .62) / .3);
      if (fin < 1) { // teen chhalle aur kan
        c.lineWidth = .5; for (var r = 0; r < 3; r++) { c.strokeStyle = 'rgba(197,154,78,' + (.34 * (1 - ease(q / .3)) * ease(t / .4)).toFixed(3) + ')'; c.beginPath(); c.ellipse(120, 82, [62, 86, 112][r], [62 * .42, 86 * .4, 112 * .86][r], [-.5, .42, 0][r], 0, 6.284); c.stroke(); }
        var z = 1.15, al = 1 - fin; for (var i = 0; i < pts.length; i++) { var p = pts[i], o = ring(p, t), e = back((q - p.d) / .5), k = Math.max(0, Math.min(1, (q - p.d) / .5)); var x = o[0] + (p.x - o[0]) * (q > p.d ? e : 0), y = o[1] + (p.y - o[1]) * (q > p.d ? e : 0); c.globalAlpha = al * ease(t / .35) * (k > 0 ? .6 + .4 * k : .25 + .75 * o[2]); c.fillStyle = k > .55 ? p.col : p.gold ? GOLD : dark ? '#cfe0ee' : '#14243c'; var s = z * (k > .8 ? .95 : .8 + o[2] * .5); c.fillRect(x - s / 2, y - s / 2, s, s); } c.globalAlpha = 1;
        if (q > -.02 && q < .7) { var w = ease(q / .7); c.strokeStyle = 'rgba(255,214,130,' + (.75 * (1 - w)).toFixed(3) + ')'; c.lineWidth = 2.4 * (1 - w) + .3; c.beginPath(); c.arc(120, 82, 8 + w * 170, 0, 6.284); c.stroke(); }
      }
      if (fin > 0) { c.globalAlpha = fin; still(c, dark, { road: Math.max(0, q - .7) * (q < 2.6 ? 16 : 5) }); c.globalAlpha = 1; } var u = .2 + .65 * ease((q - .7) / 1.15); if (q > .7) { c.globalAlpha = ease((q - .7) / .2); van(c, u, dark, t); c.globalAlpha = 1; }
      if (q > 1.7) { var th = t * 1.25, a = ease((q - 1.7) / .8), til = -.5; for (var m = 0; m < 16; m++) { var tt = th - m * .035, xx = Math.cos(tt) * 118, yy = Math.sin(tt) * 44; if (Math.sin(tt) < -.02 && Math.abs(Math.cos(tt)) < .62) continue; c.globalAlpha = a * (1 - m / 16) * .85; c.fillStyle = m ? GOLD : '#ffe2a0'; c.beginPath(); c.arc(120 + xx * Math.cos(til * .3) - yy * Math.sin(til * .3), 78 + xx * Math.sin(til * .3) + yy * Math.cos(til * .3), 1.9 - m * .1, 0, 7); c.fill(); } c.globalAlpha = 1; }
    }
    function loop(n) { if (!on) return; requestAnimationFrame(loop); if (document.hidden) { last = n; return; } var dt = Math.min(.05, (n - last) / 1000); last = n; t += dt; draw(); }
    me.play = function () { if (on) return; on = true; last = performance.now(); requestAnimationFrame(loop); }; me.stop = function () { on = false; }; me.again = function () { t = .05; me.play(); }; me.at = function (x) { t = x; draw(); }; me.done = 1.05 + 2;
    fit(); seed(); if (calm) { t = 9; draw(); me.play = me.again = function () { }; } else { t = st; draw(); } addEventListener('resize', function () { fit(); draw(); });
  }
  window.QLogo = QLogo;
  var ready = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('900 23px Overpass'), document.fonts.load('700 8px Overpass')]).catch(function () { }) : Promise.resolve(), wait = new Promise(function (r) { setTimeout(r, 900); });

  // shuruaati parda: sirf pehli baar, chhute hi hat jaata hai
  var ov = document.querySelector('.intro'); if (ov) { var seen = 0; try { seen = sessionStorage.th; sessionStorage.th = 1; } catch (e) { } if (seen || calm || scrollY > 40) { ov.remove(); window.__intro = 0; } else { window.__intro = 1; var bye = function () { if (!window.__intro) return; window.__intro = 0; ov.classList.add('go'); setTimeout(function () { ov.remove(); }, 700); }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (k) { addEventListener(k, bye, { passive: true, once: true }); }); Promise.race([ready, wait]).then(function () { if (!window.__intro) return; new QLogo(ov.querySelector('canvas'), { dark: true, spin: .75 }).play(); setTimeout(bye, 2500); }); setTimeout(bye, 5000); } }
  // neeche wala bada logo: dabao to phir se bikharta aur judta hai
  document.querySelectorAll('.qlogo').forEach(function (b) { ready.then(function () { var q = new QLogo(b.querySelector('canvas'), { dark: b.dataset.dark === '1', pad: 1.32 }), first = true; new IntersectionObserver(function (e) { if (e[0].isIntersecting) { if (first) { first = false; q.again(); } else q.play(); } else q.stop(); }, { threshold: .35 }).observe(b); b.addEventListener('click', function () { q.again(); }); }); });
})();
