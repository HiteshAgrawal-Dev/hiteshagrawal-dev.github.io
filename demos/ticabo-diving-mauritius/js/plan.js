// plan.js : 4 button -> din-ba-din plan -> WhatsApp message (+ Ashley ke board ke liye link). Kuch bhi server par nahi jaata.
(function () {
  var fr = document.documentElement.lang === 'fr', t = function (a, b) { return fr ? b : a; }, $ = function (q) { return document.querySelector(q); }, A = function (q) { return [].slice.call(document.querySelectorAll(q)); };
  var ROOT = 'https://hiteshagrawal-dev.github.io/demos/ticabo-diving-mauritius/', WA = 'https://wa.me/23057857592?text=', P = new URLSearchParams(location.search);
  var clean = function (v, n) { return (v || '').replace(/[^\p{L}\p{M}\d .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n); }, FROM = clean(P.get('from'), 20), STAY = clean(P.get('stay'), 40);
  // upar ki patti: kisne bheja
  var bar = $('#from'); if (FROM || STAY) { bar.hidden = false; bar.textContent = FROM ? t(FROM + ' dived here and sent you this page.', FROM + ' a plongé ici et vous envoie cette page.') : t('Welcome, guests of ' + STAY + '.', 'Bienvenue aux clients de ' + STAY + '.'); }
  var hi = t('Hi Ashley and Rodney! ', 'Bonjour Ashley et Rodney ! ') + (FROM ? t(FROM + ' sent me.', 'Je viens de la part de ' + FROM + '.') : t('I found your website.', 'J’ai trouvé votre site.'));
  A('[data-wa]').forEach(function (a) { a.href = WA + encodeURIComponent(hi + (STAY ? t(' I am staying at ' + STAY + '.', ' Je loge à ' + STAY + '.') : '') + ' '); });
  A('a[data-keep]').forEach(function (a) { if (location.search) a.href = a.getAttribute('href').split('?')[0] + location.search; });
  var F = $('#plan'); if (F) {
    // har dive: naam, gehraai, kyun. Gehraai public dive guides se, aakhri faisla centre ka.
    var S = {
      try1: [t('Your first dive', 'Votre baptême'), t('shallow', 'peu profond'), t('First breaths in shallow water, then the reef next to an instructor.', 'Premières bulles en eau peu profonde, puis le récif à côté d’un moniteur.')],
      try2: [t('A second try dive', 'Un deuxième essai'), t('shallow', 'peu profond'), t('The same calm start, then more time on the reef.', 'Le même départ tranquille, puis plus de temps sur le récif.')],
      ow: [t('Start your licence', 'Commencer le brevet'), '18 m', t('If you loved it, ask how many days the Open Water course takes.', 'Si vous avez aimé, demandez combien de jours dure l’Open Water.')],
      ow2: [t('More of your course', 'La suite du cours'), '18 m', t('Or a free day on the beach. Ashley and Rodney will say how you are doing.', 'Ou une journée à la plage. Ashley et Rodney vous diront où vous en êtes.')],
      ref: [t('Refresh dive', 'Plongée de reprise'), t('shallow', 'peu profond'), t('Mask, buoyancy and breathing again, then an easy reef.', 'Masque, flottabilité, respiration, puis un récif facile.')],
      easy: [t('Easy reef', 'Récif facile'), '18 m', t('Get the feel of the water here. Aquarium is one of the calm sites.', 'Pour prendre ses marques. Aquarium est un des sites calmes.')],
      reef2: [t('Another reef', 'Un autre récif'), '18 m', t('Fourteen of the 18 sites on their board carry the diver’s flag.', 'Quatorze des 18 sites de leur tableau portent le drapeau de plongée.')],
      tug: ['Tug 2', t('about 20 m', 'env. 20 m'), t('The gentlest wreck. Lionfish and groupers live on it.', 'L’épave la plus douce. Rascasses et mérous y vivent.')],
      tugA: ['Tug 2', t('about 20 m', 'env. 20 m'), t('Just past the 18 m Open Water limit, so ask them first.', 'Juste après la limite Open Water de 18 m : demandez-leur d’abord.')],
      cat: ['La Cathédrale', t('17 to 30 m', '17 à 30 m'), t('A reef with a cave. Bring a torch if you have one.', 'Un récif avec une grotte. Prenez une lampe si vous en avez une.')],
      bam: ['Couline Bambou', t('18 to 35 m', '18 à 35 m'), t('A deeper drift dive: you let the current carry you.', 'Une dérive plus profonde : le courant vous porte.')],
      adv: [t('Go deeper, with training', 'Plus profond, avec formation'), '30 m', t('An Advanced course opens Tug 2 and the deeper reefs. Ask for the price.', 'Un cours Advanced ouvre Tug 2 et les récifs profonds. Demandez le prix.')],
      deep: [t('Deep training', 'Formation profonde'), '40 m', t('With it, Kei Sei at about 35 m is yours. Ask for the price.', 'Avec elle, Kei Sei à 35 m environ est à vous. Demandez le prix.')],
      kei: ['Kei Sei', t('about 35 m', 'env. 35 m'), t('Once meant to be a floating restaurant. It sank in 1987.', 'Il devait devenir un restaurant flottant. Il a coulé en 1987.')],
      gab: ['St Gabriel', t('about 38 m', 'env. 38 m'), t('A fishing boat, sunk in 1987. Short dive, so go early.', 'Un bateau de pêche coulé en 1987. Plongée courte, partez tôt.')],
      tia: ['Tian Xiang', t('40 m and more', '40 m et plus'), t('The biggest wreck on this coast. It needs extra training, so ask first.', 'La plus grande épave de cette côte. Il faut une formation en plus : demandez.')]
    };
    var PL = { n: { r: ['try1', 'try2', 'ow', 'ow2'], w: ['try1', 'try2', 'ow', 'ow2'] }, a: { r: ['easy', 'reef2', 'adv', 'cat'], w: ['easy', 'tugA', 'adv', 'cat'] }, b: { r: ['easy', 'cat', 'bam', 'tug'], w: ['easy', 'tug', 'deep', 'cat'] }, c: { r: ['cat', 'bam', 'tug', 'kei'], w: ['tug', 'kei', 'gab', 'tia'] } };
    var LV = { n: t('never dived', 'jamais plongé'), a: t('Open Water or Level 1', 'Open Water ou Niveau 1'), b: t('Advanced Open Water', 'Advanced Open Water'), c: t('Deep, or Level 2 and up', 'Deep, ou Niveau 2 et plus') };
    var W = [28, 28, 28, 27, 26, 25, 24, 24, 25, 26, 27, 27], el = F.elements, v = function (n) { return (el[n].value || '').trim(); }, L = t('en-GB', 'fr-FR'), D = function (d, h) { var o = { weekday: 'short', day: 'numeric', month: 'short' }; if (h) { o.hour = '2-digit'; o.minute = '2-digit'; } return d.toLocaleString(L, o); };
    if (STAY) el.stay.value = STAY; if (P.get('level') && PL[P.get('level')]) el.lv.value = P.get('level'); if (P.get('love') === 'w') el.love.value = 'w'; if (P.get('last') === 'long') el.last.value = 'l';
    var b64 = function (o) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
    var go = function () {
      var lv = v('lv'), nv = lv === 'n', n = +v('days'), long = !nv && v('last') === 'l', k = PL[lv][v('love')].slice(); $('#lastq').hidden = nv; $('#loveq').hidden = nv; if (long) k.unshift('ref'); k = k.slice(0, n);
      var d0 = v('date') ? new Date(v('date') + 'T08:00') : null, ol = $('#days'); ol.textContent = '';
      k.forEach(function (x, i) { var s = S[x], li = document.createElement('li'), b = document.createElement('b'), m = document.createElement('i'), p = document.createElement('span'); b.textContent = (d0 ? D(new Date(+d0 + i * 864e5)) : t('Day ', 'Jour ') + (i + 1)) + ': ' + s[0]; m.textContent = s[1]; p.textContent = s[2]; li.append(b, m, p); ol.append(li); });
      var fx = $('#facts'), f = v('fly') ? new Date(v('fly')) : null, end = d0 ? new Date(+d0 + (n - 1) * 864e5 + 2 * 36e5) : null, need = n > 1 ? 18 : 12, cut = f && new Date(f - need * 36e5), bad = f && end && end > cut, out = [];
      if (d0) out.push(t('The water is around ' + W[d0.getMonth()] + ' °C then.', 'L’eau est à environ ' + W[d0.getMonth()] + ' °C à cette période.'));
      if (f) out.push(bad ? t('The last day is too close to your flight. Finish by ' + D(cut, 1) + '.', 'Le dernier jour est trop proche de votre vol. Terminez avant ' + D(cut, 1) + '.') : t('Flight checked: last dive done by ' + D(cut, 1) + ' (' + need + ' hours, DAN minimum).', 'Vol vérifié : dernière plongée terminée avant ' + D(cut, 1) + ' (' + need + ' heures, minimum DAN).')); fx.textContent = out.join(' '); fx.hidden = !out.length; fx.classList.toggle('no', !!bad);
      var ppl = v('ppl') || '1', M = [hi, ''], who = clean(v('name'), 24); if (who) M.push(t('Name: ', 'Prénom : ') + who); M.push(t('Level: ', 'Niveau : ') + LV[lv]); if (!nv) M.push(t('Last dive: ', 'Dernière plongée : ') + (long ? t('more than a year ago', 'il y a plus d’un an') : t('in the last year', 'dans l’année'))); M.push(t('Divers: ', 'Plongeurs : ') + ppl, '', t('My plan:', 'Mon plan :'));
      k.forEach(function (x, i) { M.push('• ' + (d0 ? D(new Date(+d0 + i * 864e5)) : t('Day ', 'Jour ') + (i + 1)) + ': ' + S[x][0]); }); M.push('');
      if (v('stay')) M.push(t('Staying at: ', 'Logement : ') + v('stay')); if (v('gear')) M.push(t('Gear: ', 'Matériel : ') + v('gear')); if (f) M.push(t('Flight home: ', 'Vol retour : ') + D(f, 1)); if (v('note')) M.push('Note: ' + v('note')); M.push(t('Does this work for you, and what is the price?', 'Est-ce que ça vous va, et à quel prix ?'));
      var o = { n: who, l: lv, g: long ? 1 : 0, p: +ppl, d: v('date'), y: k.map(function (x) { return x; }).join(','), s: v('stay'), e: v('gear'), f: v('fly'), x: v('note'), r: FROM, q: fr ? 1 : 0 }; Object.keys(o).forEach(function (z) { if (!o[z]) delete o[z]; });
      M.push('', t('For Ashley, to save this booking: ', 'Pour Ashley, enregistrer la demande : ') + ROOT + 'crew.html#b=' + b64(o)); $('#send').href = WA + encodeURIComponent(M.join('\n'));
    };
    F.addEventListener('input', go); F.addEventListener('submit', function (e) { e.preventDefault(); }); el.date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); go();
  }
  // dost ko bhejo
  var n = $('#fn'); if (n) { var fm = function () { var w = clean(n.value, 20), u = ROOT + (fr ? 'fr/' : '') + (w ? '?from=' + encodeURIComponent(w) : ''), m = t('I dived with Ashley and Rodney in Flic en Flac. Plan yours here, it takes a minute:', 'J’ai plongé avec Ashley et Rodney à Flic en Flac. Prépare tes plongées ici, ça prend une minute :') + '\n' + u; $('#fmsg').textContent = m; $('#fsend').href = 'https://wa.me/?text=' + encodeURIComponent(m); }; n.addEventListener('input', fm); fm(); $('#fcopy').addEventListener('click', function () { var b = this, o = b.textContent; navigator.clipboard.writeText($('#fmsg').textContent).then(function () { b.textContent = t('Copied', 'Copié'); setTimeout(function () { b.textContent = o; }, 1600); }); }); }
})();
