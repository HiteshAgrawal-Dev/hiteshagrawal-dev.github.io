// Sab page par: photo khulna, halka parallax, WhatsApp button
(function () {
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) x.target.classList.add('on'); }); }, { threshold: .22 });
  document.querySelectorAll('.pl').forEach(function (x) { io.observe(x); });
  var ims = [].slice.call(document.querySelectorAll('.pan img,.pl .im img')), t = 0;
  function move() { t = 0; ims.forEach(function (i) { var r = i.parentElement.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return; var k = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height); i.style.transform = 'translateY(' + (k * (i.closest('.pan') ? 20 : 14) - (i.closest('.pan') ? 0 : 7)).toFixed(2) + '%)'; }); }
  if (!calm && ims.length) { addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(move); }, { passive: true }); addEventListener('resize', move); move(); }
  var a = document.getElementById('ask'); if (a) a.addEventListener('submit', function (e) { e.preventDefault(); location.href = 'plan.html?' + new URLSearchParams(new FormData(a)); });
})();
