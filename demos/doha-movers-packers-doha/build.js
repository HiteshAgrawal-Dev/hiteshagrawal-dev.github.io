// Builds the Doha Movers & Packers sample pages from shared parts.  Run: node build.js
const fs = require('fs');
const V = Date.now().toString(36); // cache-buster so phones get the new css/js
const WA = '97450541313', TEL = '+97450541313', TEL_T = '+974 5054 1313';
const REVIEW = 'https://g.page/r/CaWzf14ztu4PEBM/review';
const MAPS = 'https://www.google.com/maps/search/?api=1&query=ATL+LOGISTICS+Doha&query_place_id=ChIJv35FDvzRRT4RpbN_XjO27g8';
const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>';

const NAV = [['index.html', 'Home'], ['services.html', 'Services'], ['plan.html', 'Plan my move'], ['abroad.html', 'Leaving Qatar'], ['contact.html', 'Contact']];

const head = (title, desc, page, extra = '') => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#13285a">
<link rel="icon" href="img/logo-truck.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css?v=${V}">${extra}
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'MovingCompany', name: 'Doha Movers & Packers', alternateName: 'ATL Movers & Packers',
  telephone: TEL, areaServed: 'Qatar', url: 'https://hiteshagrawal-dev.github.io/demos/doha-movers-packers-doha/',
  address: { '@type': 'PostalAddress', streetAddress: 'Building 183, Street 100, Zone 56', addressLocality: 'Doha', addressCountry: 'QA' },
  sameAs: ['https://www.facebook.com/dohamoversandpackers/']
})}</script>
</head><body class="${page === 'index.html' ? 'home' : ''}">
<div class="ribbon"><span class="long">Free sample website made for <b>Doha Movers &amp; Packers</b> by Hitesh. Wording is a draft for you to check. ATL details are from your Facebook posts and Google profile. Videos: Pexels (free licence). 3D: Blender renders.</span><span class="short">Free sample site for <b>Doha Movers &amp; Packers</b> by Hitesh</span></div>
<header class="hdr"><div class="wrap">
<a class="brand" href="index.html"><img src="img/logo-truck.png" alt="" width="52" height="28"><span>Doha Movers &amp; Packers<small>ATL Movers &amp; Packers · Doha, Qatar</small></span></a>
<nav class="nav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${h === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<a class="btn btn-ink" href="tel:${TEL}">Call ${TEL_T}</a>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<main>`;

const foot = (scripts = '') => `</main>
<footer><div class="wrap">
<div><b style="color:#fff">Doha Movers &amp; Packers</b><br>Building 183, Street 100, Zone 56, Doha, Qatar<br><a href="tel:${TEL}">${TEL_T}</a></div>
<div><a href="services.html">Services</a><br><a href="plan.html">Plan my move</a><br><a href="abroad.html">Leaving Qatar</a><br><a href="contact.html">Contact</a></div>
<div>Sample site by Hitesh Agrawal, ${new Date().getFullYear()}</div>
</div></footer>
<a class="fab" data-wa="Hi Doha Movers, I'd like a quote for a move." aria-label="WhatsApp Doha Movers">${waIcon}</a>
<script src="js/gsap.min.js"></script><script src="js/ScrollTrigger.min.js"></script><script src="js/lenis.min.js"></script>
<script>window.WA='${WA}';window.REVIEW='${REVIEW}'</script>
${scripts.includes('loader') ? scripts : ''}<script src="js/site.js?v=${V}"></script>${scripts.includes('loader') ? '' : scripts}
</body></html>`;

const endCta = `<section class="cta-end"><div class="wrap">
<h2 class="split">Moving soon? Get a written quote before anyone lifts a box.</h2>
<div class="ctas"><a class="btn btn-ink" href="plan.html">Plan my move</a><a class="btn btn-line" data-wa="Hi Doha Movers, I'm moving soon and would like a quote.">${waIcon} WhatsApp us</a></div>
</div></section>`;

// ---------------- HOME ----------------
const home = head('Movers and Packers in Doha, Qatar | Doha Movers & Packers',
  'House, villa and office moving in Doha and across Qatar. Packing, furniture dismantling and set-up, written quotes on WhatsApp. Call +974 5054 1313.', 'index.html',
  '<link rel="preload" as="image" href="seq/f_0001.webp">') + `
<div id="intro" hidden><canvas></canvas><button type="button" class="skip">Skip intro</button></div>
<div class="reel"><div class="stage">
<canvas id="seq" aria-label="3D render: a Doha living room is packed into boxes and emptied"></canvas>
<div class="shade"></div>
<div class="beat" data-b="1"><div class="wrap">
<h1>Movers and packers in Doha, from the first box to the last screw.</h1>
<p>Flats, villas and offices across Qatar. We pack, carry, move and set your home up again.</p>
<div class="ctas"><a class="btn btn-sky" href="plan.html">Plan my move in 1 minute</a><a class="telink" href="tel:${TEL}">or call ${TEL_T}</a></div>
</div></div>
<div class="beat" data-b="2"><div class="wrap"><h2>Packed room by room, labelled box by box.</h2><p>Every box says which room it goes to, so unpacking takes hours, not weeks.</p></div></div>
<div class="beat" data-b="3"><div class="wrap"><h2>Moved, set up, nothing left behind.</h2><p>The old place empty, the new one ready to live in.</p><div class="ctas"><a class="btn btn-sky" href="plan.html">Plan my move</a></div></div></div>
<div class="meter"><i></i></div>
<div class="label" aria-hidden="true"><div class="lt"><img src="img/logo-truck.png" alt="" width="40" height="22"><span>Doha Movers &amp; Packers</span></div><div class="lr"><span>Room</span><b>Living</b></div><div class="lb"><span>Box</span><b><i id="bx">00</i><small>of 11</small></b></div><div class="ls" id="lst">Your home, as it is</div></div>
<div class="steps"><div class="wrap"><ol><li class="on"><b>01</b>Your home</li><li><b>02</b>Packed</li><li><b>03</b>Moved</li></ol></div></div>
</div></div>

<section><div class="wrap">
<div class="split-row"><div><p class="kicker">What people ask us before they book</p><h2 class="split">Four worries every move in Doha starts with.</h2></div>
<p class="lead">If you have moved in Doha before, you probably know these. Here is how we answer each one before moving day.</p></div>
<div class="worries">
<div><q>“Will my things arrive in one piece?”</q><p>Furniture is wrapped before it leaves the room, glass and TVs are packed on their own, and every box is sealed and labelled with its room.</p></div>
<div><q>“Will the price change on the day?”</q><p>You get an itemised quote on WhatsApp before we come: crew, truck, packing material and any extras, in Qatari riyals.</p></div>
<div><q>“Who puts the beds back together?”</q><p>We take apart beds, wardrobes and tables at the old place and put them back together at the new one.</p></div>
<div><q>“Will the crew actually turn up?”</q><p>You get the crew lead's name and number the day before, and a message when the truck leaves.</p></div>
</div>
</div></section>

<section class="day"><div class="wrap head">
<p class="kicker">Moving day, step by step</p><h2 class="split">Five steps. One crew. No surprises.</h2>
</div>
<div class="track" data-lenis-prevent-touch tabindex="0" aria-label="Moving day steps, swipe sideways">
<div class="panel"><img src="seq/f_0001.webp" alt="3D render of a furnished Doha living room before the move" loading="lazy"><div class="cap"><span class="n">01</span><h3>We see the home</h3><p>A short visit or a video call, so the quote is based on what you actually own.</p></div></div>
<div class="panel"><img src="seq/f_0040.webp" alt="3D render of boxes being stacked in the living room" loading="lazy"><div class="cap"><span class="n">02</span><h3>Written quote on WhatsApp</h3><p>Itemised, in QAR. You say yes when you are ready, not on the doorstep.</p></div></div>
<div class="panel"><video src="vid/v7463914.mp4" poster="vid/v7463914.jpg" muted loop playsinline preload="none" aria-label="Mover sealing a box with tape"></video><div class="cap"><span class="n">03</span><h3>Pack and label</h3><p>Room by room. Each box sealed and marked for its new room.</p></div></div>
<div class="panel"><video src="vid/v7464106.mp4" poster="vid/v7464106.jpg" muted loop playsinline preload="none" aria-label="Two movers carrying a sofa"></video><div class="cap"><span class="n">04</span><h3>Carry and move</h3><p>Wrapped furniture, loaded in order, moved across Doha the same day.</p></div></div>
<div class="panel"><video src="vid/v7463959.mp4" poster="vid/v7463959.jpg" muted loop playsinline preload="none" aria-label="Mover stacking labelled boxes in a new home"></video><div class="cap"><span class="n">05</span><h3>Set up again</h3><p>Beds and wardrobes rebuilt, boxes in the right rooms, rubbish taken away.</p></div></div>
</div>
<div class="trk-nav wrap"><button type="button" class="prev" aria-label="Previous step">&#8249;</button><span class="dots" aria-hidden="true"></span><span class="hint">Swipe</span><button type="button" class="next" aria-label="Next step">&#8250;</button></div>
</section>

<section class="load"><div class="wrap">
<div class="split-row"><div><p class="kicker">Truck plan</p><h2 class="split">Every piece placed before the truck arrives.</h2></div>
<p class="lead">Pick a home. The planner tries 2,600 ways to load it and keeps the tightest, using annealing, the same idea quantum annealers use for packing problems. Faint shapes are the layouts it is still weighing; they fade as it settles.</p></div>
<div class="ld"><div class="chips ld-pick" role="radiogroup" aria-label="Home size"><label><input type="radio" name="ldh" value="s"><span>Studio</span></label><label><input type="radio" name="ldh" value="f2" checked><span>2-bed flat</span></label><label><input type="radio" name="ldh" value="v3"><span>3-bed villa</span></label><label><input type="radio" name="ldh" value="v5"><span>5+ bed villa</span></label></div>
<canvas aria-label="Top view of the truck floor with every item placed"></canvas>
<p class="ld-out" aria-live="polite"></p>
<div class="ld-foot"><button type="button" class="btn btn-line ld-again">Shuffle and solve again</button><span>Sample furniture sizes and a 5.0 × 2.2 m truck floor. The crew confirms after the survey.</span></div></div>
<p style="margin-top:26px"><a class="btn btn-ink" href="plan.html">Plan my move with my own details</a></p>
</div></section>

<section><div class="wrap">
<div class="split-row"><div><p class="kicker">Services</p><h2 class="split">Whatever you are moving, from a studio to a seven-bedroom villa.</h2></div>
<p class="lead">Residential moves, office relocation, packing and shifting, all from one team in Doha.</p></div>
<div class="svc">
<a href="services.html#home"><img src="seq/f_0012.webp" alt="" loading="lazy"><div><h3>Flat moves</h3><p>Studios to 3-bedroom apartments, with or without a lift.</p></div></a>
<a href="services.html#villa"><img src="seq/f_0060.webp" alt="" loading="lazy"><div><h3>Villa moves</h3><p>Big homes, many rooms, one planned day.</p></div></a>
<a href="services.html#office"><img src="vid/v7463959.jpg" alt="" loading="lazy" style="object-position:50% 30%"><div><h3>Office relocation</h3><p>Desks, files and IT moved after hours so work doesn't stop.</p></div></a>
</div>
</div></section>

<section class="abroad"><div class="wrap split-row">
<div><p class="kicker">Leaving Qatar?</p><h2 class="split">Your boxes can go door to door, not just across town.</h2></div>
<div><p class="lead">We are ATL Movers &amp; Packers, so the same ATL group that ships cargo door to door to the Gulf, India and China can take your boxes there too, and store them in Doha while you are between homes.</p>
<div class="routes"><span class="home">Doha</span><span>Dubai</span><span>Riyadh</span><span>Jeddah</span><span>Kuwait</span><span>Bahrain</span><span>India</span><span>China</span></div>
<p style="margin-top:26px"><a class="btn btn-ink" href="abroad.html">How moving abroad works</a></p></div>
</div></section>

<section><div class="wrap">
<p class="kicker">On Google</p><h2 class="split">Rated by the people we work for.</h2>
<div class="proof">
<div class="stat"><b>4.6</b><span>Google rating, ATL (Zone 56, Doha)</span></div>
<div class="stat"><b data-count="87">87</b><span>Google reviews</span></div>
<div><a class="btn btn-line" href="${MAPS}" target="_blank" rel="noopener">Read the reviews</a></div>
</div>
</div></section>
` + endCta + foot(`<script src="js/loader.js?v=${V}"></script>`);

// ---------------- SERVICES ----------------
const svcItem = (id, img, title, text, list, isVid) => `<div class="split-row" id="${id}" style="align-items:center;margin-top:90px">
<div>${isVid ? `<video src="vid/${img}.mp4" poster="vid/${img}.jpg" muted loop playsinline preload="none" style="border-radius:14px;width:100%;aspect-ratio:4/3;object-fit:cover"></video>` : `<img src="${img}" alt="" loading="lazy" style="border-radius:14px;width:100%;aspect-ratio:4/3;object-fit:cover">`}</div>
<div><h2 class="split" style="font-size:clamp(32px,4vw,54px)">${title}</h2><p class="lead" style="margin-top:16px">${text}</p>
<ul style="margin:22px 0 0 18px;line-height:2">${list.map(x => `<li>${x}</li>`).join('')}</ul>
<p style="margin-top:26px"><a class="btn btn-ink" href="plan.html">Plan this move</a></p></div></div>`;
const services = head('Moving services in Doha: flats, villas, offices, packing | Doha Movers & Packers',
  'Flat and villa moves, office relocation, packing, furniture dismantling and assembly, storage and moving abroad from Doha.', 'services.html') + `
<div class="page-hero wrap"><p class="kicker">Services</p><h1 class="split">One crew for the whole move.</h1><p class="lead" style="margin-top:20px">Pick what you need, or let us handle everything from the first box to the last screw.</p></div>
<section style="padding-top:0"><div class="wrap">
${svcItem('home', 'seq/f_0012.webp', 'Flat moves', 'Studios to 3-bedroom apartments anywhere in Doha: West Bay, The Pearl, Lusail, Al Sadd and beyond.', ['Packing material brought to you', 'Lift booking reminders for towers', 'Furniture wrapped before it leaves'])}
${svcItem('villa', 'seq/f_0060.webp', 'Villa moves', 'Many rooms, a big garden, maybe a majlis. We plan villa moves room by room so nothing is forgotten.', ['Bigger crew so the move finishes the same day', 'Wardrobes, beds and dining tables taken apart and rebuilt', 'Outdoor furniture and plants moved too'])}
${svcItem('pack', 'v7463914', 'Packing and labelling', 'Want to pack yourself? We drop off boxes and tape. Want us to pack? We do it room by room.', ['Boxes, tape, bubble wrap and blankets', 'Fragile items packed on their own', 'Every box labelled with its new room'], true)}
${svcItem('furniture', 'v7464106', 'Furniture dismantling and assembly', 'Most of the stress of a move is the furniture. We take it apart, move it and put it back together.', ['Beds, wardrobes, tables, shelves', 'TV and curtain fixing on request', 'Old furniture taken away on request'], true)}
${svcItem('office', 'v7463959', 'Office relocation', 'Desks, files, IT and meeting rooms moved after hours or at the weekend, so Monday starts as normal.', ['Labelled by team and desk', 'Weekend and night moves', 'Storage for what you don\'t need yet'], true)}
${svcItem('storage', 'seq/f_0096.webp', 'Storage in Doha', 'Between homes, renovating or leaving for the summer? Keep your things safe in ATL storage in Doha.', ['Short and long stays', 'Packed and listed before it goes in', 'Delivered back when you are ready'])}
</div></section>` + endCta + foot();

// ---------------- PLANNER ----------------
const AREAS = ['West Bay', 'The Pearl', 'Lusail', 'Al Sadd', 'Bin Mahmoud', 'Najma', 'Old Airport', 'Al Waab', 'Ain Khaled', 'Al Gharrafa', 'Madinat Khalifa', 'Duhail', 'Al Rayyan', 'Al Wakrah', 'Al Khor', 'Mesaieed', 'Umm Salal'];
const opts = a => a.map(x => `<option>${x}</option>`).join('');
const chip = (name, val, label, checked, type = 'radio') => `<label><input type="${type}" name="${name}" value="${val}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
const plan = head('Plan your move in Doha: crew, trucks, boxes and price | Doha Movers & Packers',
  'Free move planner for Doha: pick your home and areas, get crew size, trucks, boxes, a day-by-day plan and a sample price, then send it to us on WhatsApp.', 'plan.html') + `
<div class="page-hero wrap"><p class="kicker">Move planner</p><h1 class="split">Your move, planned in one minute.</h1><p class="lead" style="margin-top:20px">Pick your home and where you are going. You get the crew, trucks, boxes, a day-by-day plan and a price range, then send it to us on WhatsApp.</p></div>
<section style="padding-top:0"><div class="wrap">
<div class="planner" id="planner">
<form class="form" id="pf">
<fieldset><legend>What are you moving?</legend><div class="chips">
${chip('home', 's', 'Studio / 1 bed', 0)}${chip('home', 'f2', '2-bed flat', 1)}${chip('home', 'f3', '3-bed flat', 0)}${chip('home', 'v3', '3-bed villa', 0)}${chip('home', 'v4', '4-bed villa', 0)}${chip('home', 'v5', '5+ bed villa', 0)}${chip('home', 'o', 'Office', 0)}
</div></fieldset>
<fieldset class="row2"><div><label class="t" for="from">From</label><select id="from">${opts(AREAS)}</select></div><div><label class="t" for="to">To</label><select id="to">${opts(AREAS.slice(2).concat(AREAS.slice(0, 2)))}</select></div></fieldset>
<fieldset class="row2"><div><label class="t" for="floor">Floor (old home)</label><input id="floor" type="number" min="0" max="60" value="4" inputmode="numeric"></div>
<div><span class="t" style="display:block;font-weight:600;margin-bottom:10px">Lift?</span><div class="chips">${chip('lift', '1', 'Yes', 1)}${chip('lift', '0', 'No', 0)}</div></div></fieldset>
<fieldset><label class="t" for="date">Moving day</label><input id="date" type="date"></fieldset>
<fieldset><legend>Who packs?</legend><div class="chips">${chip('pack', 'us', 'You pack everything', 1)}${chip('pack', 'me', 'I pack, you move', 0)}</div></fieldset>
<fieldset><legend>Extras</legend><div class="chips">
${chip('x', 'ac', 'AC units off and on', 0, 'checkbox')}${chip('x', 'tv', 'TV and curtains fixed', 0, 'checkbox')}${chip('x', 'heavy', 'Piano or safe', 0, 'checkbox')}${chip('x', 'store', 'Storage for a while', 0, 'checkbox')}${chip('x', 'clean', 'Old home cleaned', 0, 'checkbox')}
</div></fieldset>
<fieldset class="row2"><div><label class="t" for="nm">Your name</label><input id="nm" type="text" autocomplete="name" placeholder="Optional"></div><div><label class="t" for="ph">Your mobile</label><input id="ph" type="tel" autocomplete="tel" placeholder="Optional"></div></fieldset>
</form>
<aside class="sheet" aria-live="polite">
<figure class="pic"><img id="o-pic" src="seq/f_0038.webp" alt="3D render of your boxes stacked in the room" width="1280" height="720"><figcaption id="o-cap"></figcaption></figure>
<div class="tag"><h3>Move sheet</h3><span id="ref"></span></div>
<dl>
<dt>Home</dt><dd id="o-home"></dd><dt>Route</dt><dd id="o-route"></dd>
<dt>Crew</dt><dd id="o-crew"></dd><dt>Trucks</dt><dd id="o-trucks"></dd>
<dt>Boxes</dt><dd id="o-boxes"></dd><dt>Time on the day</dt><dd id="o-hours"></dd>
</dl>
<div class="price"><span>Price range<small>Sample numbers, Doha Movers confirm after a survey</small></span><b id="o-price"></b></div>
<ol id="o-plan"></ol>
<div id="o-note"></div>
<p style="margin-top:20px"><a class="btn btn-ink" id="sendwa" style="width:100%">${waIcon} Send this to Doha Movers</a></p>
</aside>
</div>
<div class="load-plan"><p class="kicker" style="margin-top:60px">Your truck plan</p><h2 class="split" style="font-size:clamp(30px,4vw,52px)">Where every piece goes on the truck.</h2>
<p class="lead" style="margin-top:14px">Worked out from your choices above by trying 2,600 loading orders (annealing, the method quantum annealers use for packing). It updates when you change your home or extras.</p>
<div class="ld">
<canvas aria-label="Top view of the truck floor with every item placed"></canvas>
<p class="ld-out" aria-live="polite"></p>
<div class="ld-foot"><button type="button" class="btn btn-line ld-again">Shuffle and solve again</button><span>Sample furniture sizes and a 5.0 × 2.2 m truck floor. The crew confirms after the survey.</span></div></div></div>
</div></section>` + foot(`<script src="js/loader.js?v=${V}"></script>`);

// ---------------- ABROAD ----------------
const abroad = head('Moving abroad from Qatar: door-to-door cargo and storage | Doha Movers & Packers',
  'Leaving Qatar? Door-to-door cargo from Doha to UAE, Saudi Arabia, Kuwait, Bahrain, India and China, with packing and storage, through the ATL group.', 'abroad.html') + `
<div class="page-hero wrap"><p class="kicker">Leaving Qatar</p><h1 class="split">Your home, packed in Doha, opened at your new door.</h1><p class="lead" style="margin-top:20px">Most movers stop at the border. As part of ATL, we pack in Doha, handle the paperwork and deliver door to door.</p></div>
<section style="padding-top:0"><div class="wrap">
<div class="worries" style="margin-top:0">
<div><q>Pack</q><p>Your home packed and listed in Doha, with fragile items packed on their own.</p></div>
<div><q>Paperwork and customs</q><p>Documentation and customs clearance handled for you, so you are not chasing forms in your last week.</p></div>
<div><q>Ship</q><p>By road, sea or air, to the Gulf, India or China.</p></div>
<div><q>Deliver or store</q><p>Delivered to your new door, or kept in storage until you are ready.</p></div>
</div>
<h2 class="split" style="margin-top:110px;font-size:clamp(32px,4vw,54px)">ATL offices</h2>
<div class="contact">
<div><h3>Doha, Qatar</h3><p>Building 183, Street 100, Zone 56</p></div>
<div><h3>Dubai, UAE</h3><p>Al Khabesi area</p></div>
<div><h3>Riyadh &amp; Jeddah, KSA</h3><p>Warehouses in both cities</p></div>
<div><h3>Kuwait City</h3><p>Elite Tower, Murgab</p></div>
<div><h3>Bahrain</h3><p>Sitra</p></div>
<div><h3>Guangzhou &amp; Yiwu, China</h3><p>Two offices</p></div>
</div>
</div></section>` + endCta + foot();

// ---------------- CONTACT ----------------
const contact = head('Contact Doha Movers & Packers | +974 5054 1313',
  'Call or WhatsApp Doha Movers & Packers on +974 5054 1313. Building 183, Street 100, Zone 56, Doha, Qatar.', 'contact.html') + `
<div class="page-hero wrap"><p class="kicker">Contact</p><h1 class="split">Tell us where you are moving.</h1><p class="lead" style="margin-top:20px">WhatsApp is the fastest. Send a few photos of your rooms and we will come back with a quote.</p></div>
<section style="padding-top:0"><div class="wrap">
<div class="contact">
<div><h3>WhatsApp</h3><p><a data-wa="Hi Doha Movers, I'd like a quote. Here are photos of my rooms:">${TEL_T}</a></p></div>
<div><h3>Call</h3><p><a href="tel:${TEL}">${TEL_T}</a></p></div>
<div><h3>Office</h3><p>Building 183, Street 100, Zone 56, Doha, Qatar</p></div>
</div>
<div class="map"><iframe title="Map: Doha Movers & Packers office" loading="lazy" src="https://maps.google.com/maps?q=25.1870546,51.4344288&z=14&output=embed"></iframe></div>
<h2 class="split" style="margin-top:100px;font-size:clamp(32px,4vw,54px)">Questions people ask</h2>
<div class="faq">
<details><summary>How early should I book?</summary><p>A week or two ahead is best, and earlier near the end of the month when most leases end. Short-notice moves are sometimes possible, so message us anyway.</p></details>
<details><summary>Do you bring boxes and packing material?</summary><p>Yes. If you pack yourself, we drop off boxes and tape a few days before.</p></details>
<details><summary>Do you take apart and rebuild furniture?</summary><p>Yes, beds, wardrobes, tables and shelves, at both ends of the move.</p></details>
<details><summary>Can you move AC units?</summary><p>Tell us in the planner or on WhatsApp how many, and we include them in the quote.</p></details>
<details><summary>How do I get a price?</summary><p>Use the <a href="plan.html">move planner</a> or send photos of your rooms on WhatsApp. You get an itemised quote before moving day.</p></details>
<details><summary>Do you move offices on weekends?</summary><p>Yes, after hours and weekend office moves can be arranged so your team loses no working days.</p></details>
</div>
</div></section>` + foot();

// ---------------- ADMIN (sample back office) ----------------
const admin = head('Bookings desk | Doha Movers & Packers', 'Bookings desk', '', '<meta name="robots" content="noindex">') + `
<div class="page-hero wrap" style="padding-bottom:0"><p class="kicker">Bookings desk (sample back office)</p><h1 class="split" style="font-size:clamp(40px,5vw,70px)">Every move request, in one place.</h1>
<p class="lead" style="margin-top:16px">Requests from the move planner land here. Change the status as the job moves along, message the customer, and ask for a Google review when the job is done.</p>
<p class="note" style="max-width:none">Demo: this desk saves on this device only and starts with 3 sample rows. The live version uses a free online database with a login, so your team sees the same list on any phone.</p></div>
<section style="padding-top:20px"><div class="wrap">
<div class="kpis"><div><b id="k-new">0</b>New</div><div><b id="k-sur">0</b>Survey booked</div><div><b id="k-con">0</b>Confirmed</div><div><b id="k-rev">0</b>Review asked</div></div>
<div class="desk"><table><thead><tr><th>Ref</th><th>Customer</th><th>Move</th><th>Day</th><th>Estimate</th><th>Status</th><th>Actions</th></tr></thead><tbody id="rows"></tbody></table></div>
</div></section>` + foot(`<script src="js/admin.js?v=${V}"></script>`);

for (const [f, html] of Object.entries({ 'index.html': home, 'services.html': services, 'plan.html': plan, 'abroad.html': abroad, 'contact.html': contact, 'admin.html': admin })) {
  fs.writeFileSync(__dirname + '/' + f, html);
}
console.log('built 6 pages');
