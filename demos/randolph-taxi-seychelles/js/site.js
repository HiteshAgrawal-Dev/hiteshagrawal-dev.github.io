// Randolph: naam ka board, photo wali sadak, aur booking message
(function () {
  var M = {"K":["ferry","air","market","beau","mission","tea","launay","canopy","taka","intend","royale","sel"],"min":[[0,11,3,10,12,15,22,22,30,34,20,18],[12,0,12,19,20,23,24,12,18,23,8,7],[4,12,0,10,12,15,23,23,30,35,20,19],[11,20,9,0,13,16,24,31,38,43,28,27],[12,20,10,13,0,3,11,20,29,38,24,25],[15,23,13,16,3,0,9,18,26,35,22,23],[22,24,21,24,11,9,0,17,26,35,21,23],[22,13,22,30,20,18,17,0,10,19,5,7],[30,18,30,37,29,26,26,9,0,10,10,13],[34,23,34,42,38,35,35,19,10,0,15,17],[20,8,20,27,24,22,21,5,10,15,0,3],[18,7,18,26,25,23,23,7,13,17,3,0]],"km":[[0,11,1,5,9,11,19,21,28,29,19,18],[11,0,11,14,18,20,23,13,18,18,9,7],[2,11,0,4,8,11,20,21,29,29,20,18],[5,15,4,0,10,12,19,25,32,33,24,22],[9,18,8,10,0,2,9,20,28,33,24,25],[12,20,10,12,2,0,7,18,26,30,22,22],[19,23,17,19,9,7,0,17,25,29,21,21],[21,13,21,24,20,18,17,0,8,13,4,7],[28,18,28,32,28,26,25,8,0,5,9,11],[29,18,29,32,33,30,29,13,5,0,9,12],[19,9,20,23,24,22,21,4,9,9,0,2],[18,7,18,21,25,22,21,7,11,12,2,0]]}, $ = function (q) { return document.querySelector(q); }, F = $('form'), S = $('[data-show]'), sign = $('.sign');
  var N = [].slice.call(document.querySelectorAll('[data-name]')), PL = { ferry: 'Ferry terminal, Victoria', air: 'the airport', hotel: 'my hotel', beau: 'Beau Vallon', royale: 'Anse Royale', taka: 'Anse Takamaka', market: 'Victoria', mission: 'Mission Lodge', intend: 'Anse Intendance' };
  function leg(a, b, k) { return M[k][M.K.indexOf(a)][M.K.indexOf(b)]; }
  function hm(m) { m = Math.round(m / 5) * 5; var h = Math.floor(m / 60), r = m % 60; return (h ? h + ' h ' : '') + (r || !h ? r + ' min' : ''); }
  function go() {
    var d = new FormData(F), a = d.get('from'), b = d.get('to'), day = b === 'day', h = (d.get('hotel') || '').trim(), nm = (d.get('name') || '').trim(), dt = d.get('date'), o = $("#out"), st = d.getAll('s'), t = '', s = '';
    $('.stops').hidden = !day; $('.hot').hidden = a !== 'hotel' && b !== 'hotel';
    if (day) { var home = a === 'air' ? 'air' : 'ferry', r = [home].concat(st, home), m = 0, km = 0; for (var i = 1; i < r.length; i++) { m += leg(r[i - 1], r[i], 'min'); km += leg(r[i - 1], r[i], 'km'); } t = st.length ? 'About ' + hm(m * 1.2) + ' of driving' : 'Pick a place to stop'; s = st.length ? km + ' km for ' + st.length + (st.length === 1 ? ' stop' : ' stops') + ', back where you started' + (a === 'hotel' ? ' (counted from Victoria)' : '') + '. Add your time at each place.' : 'Or let Randolph choose for you.'; }
    else if (a === b) { t = 'Pick two different places'; s = 'The start and the end are the same.'; }
    else if (a === 'hotel' || b === 'hotel') { t = 'Tell him your hotel'; s = 'The drive time depends on where it is.'; }
    else { t = 'About ' + hm(leg(a, b, 'min') * 1.2) + ' in the car'; s = leg(a, b, 'km') + ' km.'; }
    o.querySelector('b').textContent = t; o.querySelector('span').textContent = s;
    var P = function (k) { return k === 'hotel' ? 'my hotel' + (h ? ' (' + h + ')' : '') : PL[k]; };
    $('#send').href = 'https://wa.me/2482776122?text=' + encodeURIComponent('Hi Randolph!' + (nm ? ' This is ' + nm + '.' : '') + ' I found your website.\n\nPickup: ' + P(a) + '\nGoing to: ' + (day ? 'a tour of the island' + (st.length ? '\nStops: ' + st.map(function (k) { return PL[k]; }).join(', ') : '') : P(b)) + (dt ? '\nDate: ' + new Date(dt + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '') + '\nTime: ' + d.get('time') + '\nPeople: ' + d.get('n') + ', bags: ' + d.get('bags') + '\n\nAre you free, and what is the price?');
  }
  N.forEach(function (e) { e.addEventListener('input', function () { N.forEach(function (o) { if (o !== e) o.value = e.value; }); S.textContent = e.value.trim() || 'Your name'; sign.classList.remove('pop'); void sign.offsetWidth; sign.classList.add('pop'); go(); }); });
  F.addEventListener('input', go); F.addEventListener('submit', function (e) { e.preventDefault(); }); go();
  // photo screen bharte hue khulti hai
  var C = [].slice.call(document.querySelectorAll('.st')), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, busy = 0;
  function draw() { busy = 0; var H = innerHeight; C.forEach(function (c) { var y = c.getBoundingClientRect().top; if (y > H * 1.1 || y < -H * 2) return; var k = Math.max(0, Math.min(1, y / H)); c.style.setProperty('--c', (k * 14).toFixed(2) + '%'); c.style.setProperty('--r', (k * 60).toFixed(0) + 'px'); c.firstElementChild.style.setProperty('--y', (-k * 10).toFixed(2) + '%'); c.firstElementChild.style.setProperty('--s', (1 + k * .16).toFixed(3)); }); }
  if (!calm) { addEventListener('scroll', function () { if (!busy) busy = requestAnimationFrame(draw); }, { passive: true }); addEventListener('resize', draw); draw(); }
})();
