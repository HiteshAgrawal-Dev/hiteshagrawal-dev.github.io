// Builds the 5 static pages from shared parts. Run: node build.js
const fs = require('fs');
const ARR = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const nav = [['index.html', 'Home'], ['events.html', 'Events'], ['case-studies.html', 'Case studies'], ['services.html', 'Services'], ['contact.html', 'Contact']];

const head = (title, desc) => `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=Inter+Tight:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"EventPlanner","name":"LK Entertainment Marketing (M) Sdn Bhd","telephone":"+60167640795","email":"Lye@lkevent.co","url":"https://eventplannermy.com/","address":{"@type":"PostalAddress","streetAddress":"No 37, Jalan Sutera Merah 3, Taman Sutera","postalCode":"81200","addressLocality":"Johor Bahru","addressRegion":"Johor","addressCountry":"MY"},"areaServed":["Johor Bahru","Kuala Lumpur","Malaysia"]}</script>
</head><body>
<div class="curtain" aria-hidden="true"><i></i><i></i><div class="cnt">0</div><div class="cap">LK Entertainment, event management</div></div>
<div class="ribbon">Free sample website made for <b>LK Entertainment</b> by Hitesh. All photos and facts are from your own website.</div>
`;
const header = cur => `<header class="hdr"><div class="wrap">
<a class="logo" href="index.html" aria-label="LK Entertainment home"><i>LK</i>LK ENTERTAINMENT</a>
<nav class="menu" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${h === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<div class="drawer">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<p>+60 16-764 0795 · Lye@lkevent.co</p></div>
`;
const fcta = `<section class="fcta pad"><div class="wrap">
<h2 class="disp split">Let's run your show</h2>
<div class="row"><p class="lead">Tell us the date, the guests and the kind of night you want. Our planners reply on WhatsApp with a plan and a no-obligation quote.</p>
<a class="magnet" data-wa="Hi LK, I'd like to discuss an event.">WhatsApp<br>our planners</a></div>
</div></section>`;
const footer = `<footer><div class="wrap">
<div><a class="logo" href="index.html" style="color:#fff"><i>LK</i>LK ENTERTAINMENT</a><p style="margin-top:14px;max-width:34ch">Event management and marketing in Johor Bahru and Kuala Lumpur. More than 10 years, 1528 events.</p></div>
<div><h4>Pages</h4>${nav.map(([h, t]) => `<a href="${h}">${t}</a><br>`).join('')}</div>
<div><h4>Johor Bahru HQ</h4><a href="tel:+60167640795">+60 16-764 0795</a><br><a href="mailto:Lye@lkevent.co">Lye@lkevent.co</a></div>
<div><h4>Kuala Lumpur</h4><a href="tel:+60122612886">+60 12-261 2886</a><br><a href="mailto:Lynn@lkevent.co">Lynn@lkevent.co</a></div>
<div class="bot"><span>© LK Entertainment Marketing (M) Sdn Bhd. Photos: LK Entertainment.</span><span>Sample site by Hitesh</span></div>
</div></footer>
<a class="wa-f" data-wa="Hi LK, I'd like to ask about an event." aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg></a>
<div class="toast" role="status"></div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="js/site.js"></script>
</body></html>`;
const page = (file, title, desc, body) => fs.writeFileSync(file, head(title, desc) + header(file) + '<main>' + body + '</main>\n' + fcta + footer);

const planner = `<div class="planner">
<form class="pform" onsubmit="return false">
<div class="fld"><span class="lb" id="tl">Type of event</span><div class="types" id="types" role="group" aria-labelledby="tl"></div></div>
<div class="fld two"><div><label for="date">Date</label><input type="date" id="date"></div><div><label for="start">Starts at</label><input type="time" id="start" value="19:00" step="900"></div></div>
<div class="fld"><label for="guests">Guests</label><div class="rng"><input type="range" id="guests" min="30" max="3000" step="10" value="300"><output id="gout">300</output></div></div>
<div class="fld"><label for="city">Where</label><select id="city"><option>Johor Bahru</option><option>Kuala Lumpur</option><option>Elsewhere in Johor</option><option>Other city</option></select></div>
<div class="fld" style="margin:0"><span class="lb">LK should also handle</span><div class="adds" id="adds">
<label><input type="checkbox" value="emcee" checked>Emcee</label><label><input type="checkbox" value="av" checked>Sound &amp; lighting</label><label><input type="checkbox" value="talent">Artists</label><label><input type="checkbox" value="deco">Stage &amp; deco</label><label><input type="checkbox" value="fireworks">Fireworks</label><label><input type="checkbox" value="photo">Photo &amp; video</label></div></div>
</form>
<div class="sheet" aria-live="polite">
<div class="sh-top"><div><h3 id="stitle">Grand opening</h3><p id="smeta"></p></div><div class="cd"><b id="days">--</b><span id="dlabel">days to go</span></div></div>
<ol class="cues" id="cues"></ol>
<div class="sh-ft"><a class="btn btn-k" href="#" id="send">Send this plan on WhatsApp ${ARR}</a><button class="btn btn-o" type="button" id="copy">Copy</button>
<p>Draft only. Your planner adjusts timings to your venue. <span class="tag" style="margin:0">LK</span> marks what our crew handles.</p></div>
</div></div>`;

const quote = (q, n, r) => `<figure class="rise"><blockquote>“${q}”</blockquote><figcaption><b>${n}</b>${r}</figcaption></figure>`;
const logos = 'komtar_jbcc_logo.png desaru-coast.png rf.png kerry.png cimb.jpg sunway.png double_tree_logo_small.png hard-rock.png setia.png uem.png marks-spencer.png harvey-norman.png touch-go.png fortinet.png zouk.png johor-fc.png'.split(' ');
const logoRow = `<div class="logos"><div class="tr">${[...logos, ...logos].map(l => `<img src="img/logo/${l}" alt="" loading="lazy">`).join('')}</div></div>`;

const types = [
  ['opening', 'Opening & launching ceremony', 'The first impression matters. Lion dance, VIP launch, ribbon and fireworks.', 'mgmt.jpg'],
  ['concert', 'Concert', 'Artist booking, stage, sound and lighting for crowds and countdowns.', 'concert2.jpg'],
  ['dinner', 'Annual & gala dinner', 'Appreciation nights with shows, awards and lucky draws.', 'dinner2.jpg'],
  ['corporate', 'Conference & seminar', 'Registration to keynote to group photo, run on time.', 'corp1.jpg'],
  ['roadshow', 'Roadshow & brand activation', 'Your brand in high foot-traffic malls, city after city.', 'road1.jpg'],
  ['festive', 'Festive event', 'Merdeka, Deepavali, Chinese New Year and Christmas for malls and developers.', 'fest1.jpg'],
  ['run', 'Charity run & sport', 'CSR runs from race kit to flag-off to prize giving.', 'run1.jpg']];

// ---------------- HOME ----------------
page('index.html', 'LK Entertainment | Event Management in Johor Bahru & Kuala Lumpur', 'Event planner in Johor Bahru and Kuala Lumpur: grand openings, concerts, annual dinners, conferences, roadshows, festive events and charity runs. 10+ years, 1528 events.', `
<section class="hero">
<div class="bg"><img src="img/concert1.jpg" alt="Crowd at a concert produced by LK Entertainment"></div>
<div class="live"><span class="dot"></span>Johor Bahru <b id="clock">--:--</b></div>
<div class="wrap in">
<h1 class="disp h-xl split">We run the show</h1>
<div class="row"><p>Event management in Johor Bahru and Kuala Lumpur. Grand openings, concerts, annual dinners and roadshows, planned and run by one in-house crew.</p>
<a class="btn btn-y" href="#plan">Plan my event ${ARR}</a></div>
</div><div class="scrollcue"></div>
</section>

<section class="statement pad"><div class="wrap">
<p>For more than ten years, malls, developers, hotels and global brands have trusted us with the nights their guests remember. Stage, sound, artists, decoration and the run sheet, all from one team.</p>
<div class="nums" style="margin-top:80px">
<div><b data-n="1528">1528</b><span>events produced</span></div>
<div><b data-n="786">786</b><span>clients</span></div>
<div><b data-n="23">23</b><span>people in-house</span></div>
<div><b data-n="10000" data-s="+">10,000+</b><span>event tools we own</span></div>
</div></div></section>

<section class="expand"><div class="frame"><img src="img/fest1.jpg" alt="Merdeka festive concert crowd"></div>
<div class="over"><h2 class="disp h-l split">Every crowd counts</h2></div></section>

<div class="mq yb"><div class="tr">${[0, 1].map(() => '<span>Grand openings</span><span>Concerts</span><span>Annual dinners</span><span>Roadshows</span><span>Festive events</span><span>Charity runs</span>').join('')}</div></div>

<section class="hz"><div class="track">
<div class="intro"><h2 class="disp h-l split">Seven kinds of nights</h2><p class="lead" style="margin-top:24px">Scroll through the events we plan most. Each one has its own crew, its own checklist and its own run sheet.</p>
<a class="btn btn-y" href="events.html" style="margin-top:30px">See all events ${ARR}</a></div>
${types.map((t, i) => `<a class="panel" href="events.html"><div class="im"><img src="img/${t[3]}" alt="${t[1]}" loading="lazy"></div><div class="tx"><div><span class="n">0${i + 1} / 07</span><h3>${t[1]}</h3></div><p>${t[2]}</p></div></a>`).join('')}
</div></section>

<section class="pad"><div class="wrap">
<h2 class="disp h-l split">Case studies</h2><p class="lead rise" style="margin:26px 0 60px">What the client needed, what our crew did, how the day went.</p>
<div class="stack">
<article class="card"><div class="ph"><img src="img/rf.jpg" alt="Officiating ceremony at the Opera House opening" loading="lazy"></div><div class="bd"><div><span class="yr">2019 · R&amp;F Group</span><h3>Permaisuri Zarith Sofiah Opera House grand opening</h3></div>
<dl><div><dt>The brief</dt><dd>The first opera house in Johor Bahru needed an opening night to match it.</dd></div><div><dt>On the day</dt><dd>An officiating ceremony with VIP guests on stage.</dd></div></dl><a class="btn btn-k" href="case-studies.html">Read the case ${ARR}</a></div></article>
<article class="card"><div class="ph"><img src="img/kerry1.jpg" alt="Kerry engagement day guests" loading="lazy"></div><div class="bd"><div><span class="yr">20 June 2019 · Kerry Ingredients</span><h3>Quality &amp; Food Safety Engagement Day</h3></div>
<dl><div><dt>The brief</dt><dd>Clients flew in from the Philippines, Indonesia, Thailand and Hong Kong to see Kerry's process up close.</dd></div><div><dt>What we did</dt><dd>Planning, coordination, logistics, venue management and execution at DoubleTree by Hilton JB.</dd></div></dl><a class="btn btn-k" href="case-studies.html">Read the case ${ARR}</a></div></article>
<article class="card"><div class="ph"><img src="img/deepavali.jpg" alt="Umbrella canopy over Little India" loading="lazy"></div><div class="bd"><div><span class="yr">2018 · Little India JB</span><h3>Deepavali celebration at Little India</h3></div>
<dl><div><dt>The brief</dt><dd>The Little India business community wanted to celebrate Deepavali and give thanks for a good year.</dd></div><div><dt>On the day</dt><dd>The street turned into a canopy of colour for the festival.</dd></div></dl><a class="btn btn-y" href="case-studies.html">Read the case ${ARR}</a></div></article>
</div></div></section>

<section class="k pad" id="plan"><div class="wrap">
<h2 class="disp h-l split">Get your run sheet</h2>
<p class="lead rise" style="margin-top:26px">Every event we run follows a cue sheet. Pick your event and get a draft programme with timings in seconds, then send it to our planners.</p>
${planner}
</div></section>

<section class="pad"><div class="wrap">
<h2 class="disp h-m split" style="margin-bottom:40px">Trusted by the brands of Johor</h2></div>${logoRow}
<div class="wrap"><div class="quotes">
${quote('The team is very committed and passionate to carry out all the events for us. We look forward to work more with LK Entertainment.', 'Adeline Chng', 'Senior Marketing Manager, Komtar JBCC')}
${quote('A very supportive team in our event in the park. Very committed and passionate.', 'Affizal Abas', 'Senior Manager Show &amp; Entertainment, Adventure Waterpark Desaru Coast')}
${quote('Engaged LK for more than 4 years. They keep expanding scope and ideas, at reasonable prices that match our sales and marketing objectives.', 'Owen Gwee', 'Assisting Marketing Manager, BRDB Sdn Bhd')}
</div></div></section>`);

// ---------------- EVENTS ----------------
const gal = [['hero.jpg', 'concert', 'Countdown concert'], ['rf.jpg', 'opening', 'Opera House opening'], ['concert1.jpg', 'concert', 'Outdoor concert'], ['dinner2.jpg', 'dinner', 'Annual dinner show'], ['deepavali.jpg', 'festive', 'Deepavali, Little India'], ['mgmt.jpg', 'opening', 'Car launch'], ['corp1.jpg', 'corporate', 'Corporate conference'], ['fest1.jpg', 'festive', 'Merdeka celebration'], ['road1.jpg', 'roadshow', 'Mall roadshow'], ['kerry1.jpg', 'corporate', 'Kerry engagement day'], ['dinner1.jpg', 'dinner', 'Themed dinner entrance'], ['concert2.jpg', 'concert', 'Concert stage build'], ['open2.jpg', 'opening', 'Sales gallery opening'], ['run1.jpg', 'run', 'Charity run flag-off'], ['fab.jpg', 'festive', 'Festive light garden'], ['road2.jpg', 'roadshow', 'Family roadshow'], ['corp2.jpg', 'corporate', 'Expo and booths'], ['fest2.jpg', 'festive', 'Festive stage show'], ['open1.jpg', 'opening', 'VIP launch night'], ['opera.jpg', 'opening', 'Opera House walkway'], ['concert3.jpg', 'opening', 'Grand entrance build'], ['fireworks.jpg', 'concert', 'Fireworks finale']];
page('events.html', 'Events | LK Entertainment Johor Bahru', 'Photos of grand openings, concerts, annual dinners, conferences, roadshows, festive events and charity runs by LK Entertainment.', `
<section class="phead"><div class="wrap"><span class="crumb">Events</span><h1 class="disp h-xl split">Nights we ran</h1>
<p class="lead">Every photo on this page is an event our crew planned and ran. Pick a type to see what we have done.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap">
<div class="filters" role="group" aria-label="Filter events"><button aria-pressed="true" data-f="all">All</button>${types.map(t => `<button aria-pressed="false" data-f="${t[0]}">${t[1].split(' &')[0].split(' & ')[0]}</button>`).join('')}</div>
<div class="gal">${gal.map(g => `<figure data-t="${g[1]}" class="rise"><img src="img/${g[0]}" alt="${g[2]}" loading="lazy"><figcaption>${g[2]}</figcaption></figure>`).join('')}</div>
</div></section>`);

// ---------------- CASE STUDIES ----------------
const cs = (yr, title, client, brief, did, day, imgs) => `<article class="cs"><div class="pin"><span class="crumb">${yr} · ${client}</span><h2 class="disp h-m split">${title}</h2>
<dl><div class="rise"><dt>The brief</dt><dd>${brief}</dd></div><div class="rise"><dt>What we did</dt><dd>${did}</dd></div><div class="rise"><dt>On the day</dt><dd>${day}</dd></div></dl>
<a class="btn btn-k rise" style="margin-top:34px" data-wa="Hi LK, I saw the ${title.replace(/&amp;/g, '&')} case study. I'm planning something similar.">Plan something like this ${ARR}</a></div>
<div class="imgs">${imgs.map(i => `<div class="reveal" style="overflow:hidden;border-radius:16px"><img src="img/${i[0]}" alt="${i[1]}" loading="lazy" data-par="6" style="transform:scale(1.15)"></div>`).join('')}</div></article>`;
page('case-studies.html', 'Case studies | LK Entertainment', 'Event case studies by LK Entertainment: Opera House grand opening, Kerry engagement day, Deepavali at Little India JB.', `
<section class="phead"><div class="wrap"><span class="crumb">Case studies</span><h1 class="disp h-xl split">The full story</h1>
<p class="lead">What the client needed, what our crew did and how the day went.</p></div></section>
<section style="padding-bottom:60px"><div class="wrap">
${cs('2019', 'Opera House grand opening', 'R&amp;F Group', 'R&amp;F Group built Permaisuri Zarith Sofiah Opera House, the first opera house in Johor Bahru, and needed an opening night to match it.', 'Event production for the grand opening ceremony.', 'An officiating ceremony with VIP guests on stage, and the venue lit for arrival.', [['rf.jpg', 'Officiating ceremony on stage'], ['opera.jpg', 'Lit walkway at the Opera House']])}
${cs('20 June 2019', 'Quality &amp; Food Safety Engagement Day', 'Kerry Ingredients (M)', 'Kerry invited existing clients from the Philippines, Indonesia, Thailand and Hong Kong for a close-up look at its process, to build trust and future contracts.', 'Event planning, coordination, logistics, venue management and execution at DoubleTree by Hilton Johor Bahru.', 'Guests went through stations on continuous improvement, safety and sustainability, clean label, packaging, quality and food safety, and supply excellence.', [['kerry1.jpg', 'Kerry engagement day group photo'], ['kerry2.jpg', 'Packaging station'], ['emcee.jpg', 'Emcee on stage at the Kerry event']])}
${cs('2018', 'Deepavali at Little India', 'Little India, Johor Bahru', 'The Little India business community wanted to celebrate Deepavali and give thanks for a good year of business.', 'Festive decoration and the celebration programme in Little India.', 'The street turned into a canopy of colour for the festival.', [['deepavali.jpg', 'Umbrella canopy over Little India'], ['fest2.jpg', 'Festive stage show']])}
</div></section>`);

// ---------------- SERVICES ----------------
const svs = [['Event management', 'Planning, permits, venue, logistics, police and fire safety, security, transport, and running the day.', 'mgmt.jpg'], ['Emcee', 'Hosts who keep the crowd engaged and the programme on time.', 'emcee.jpg'], ['Sound, lighting & stage', 'PA, screens, trusses and lighting from our 10,000+ in-house event tools.', 'pa.jpg'], ['Artists & talent', 'Singers, bands, dancers and celebrity bookings for any stage.', 'talent.jpg'], ['Fabrication & decoration', 'Our in-house art team designs and builds backdrops, sets and installations.', 'fab.jpg'], ['Fireworks', 'Countdowns, openings and finales.', 'fireworks.jpg'], ['Event marketing', 'We publicise your event ahead of time so the right people turn up.', 'road1.jpg']];
page('services.html', 'Services | LK Entertainment event management', 'Event management, emcee, sound and lighting, artists, fabrication and decoration, fireworks and event marketing in Johor Bahru and KL.', `
<section class="phead"><div class="wrap"><span class="crumb">Services</span><h1 class="disp h-xl split">One crew. Every cue.</h1>
<p class="lead">From first idea to teardown, without hiring five vendors. Hover a service to see it on a real LK event.</p></div></section>
<section style="padding-bottom:100px"><div class="wrap svl">
${svs.map((s, i) => `<div class="sv rise" data-img="img/${s[2]}"><span class="n">0${i + 1}</span><h3>${s[0].replace('&', '&amp;')}</h3><div><p>${s[1]}</p><img class="mimg" src="img/${s[2]}" alt="${s[0]}" loading="lazy"></div></div>`).join('')}
</div><div class="sv-img"><img alt=""></div></section>
<section class="expand"><div class="frame"><img src="img/concert2.jpg" alt="Concert stage at night"></div><div class="over"><h2 class="disp h-l split">Built in-house</h2></div></section>
<section class="statement pad"><div class="wrap"><p>The planners who meet you are the ones on site on the day, so nothing gets lost between teams.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap" style="max-width:920px">
<h2 class="disp h-m split" style="margin-bottom:30px">Questions</h2>
<details open><summary>How much does an event cost?</summary><p>It depends on the guests, venue and services. Build a run sheet on the contact page and our planners reply with a no-obligation quote.</p></details>
<details><summary>What do you handle on the day?</summary><p>Arrivals and departures, ticketing and registration, venue, permits, police and fire safety, security, transport and the stage programme.</p></details>
<details><summary>Do you work outside Johor Bahru?</summary><p>Yes. Our HQ is in Johor Bahru and we have a branch in Kuala Lumpur.</p></details>
<details><summary>Are services charged separately?</summary><p>Some are included in the price and some are charged separately. Your planner gives you a quote based on what you need.</p></details>
</div></section>`);

// ---------------- CONTACT ----------------
page('contact.html', 'Contact | LK Entertainment Johor Bahru & KL', 'Contact LK Entertainment in Johor Bahru (HQ) and Kuala Lumpur. WhatsApp +60 16-764 0795.', `
<section class="phead"><div class="wrap"><span class="crumb">Contact</span><h1 class="disp h-xl split">Book the crew</h1>
<p class="lead">Build a draft run sheet below and send it on WhatsApp, or call either office.</p></div></section>
<section style="padding-bottom:100px"><div class="wrap">
<div class="offices">
<div class="office rise"><h3>Johor Bahru HQ</h3><p>No 37, Jalan Sutera Merah 3, Taman Sutera, 81200 Johor Bahru, Johor</p><p><a href="tel:+60167640795">+60 16-764 0795</a> &nbsp; <a href="mailto:Lye@lkevent.co">Lye@lkevent.co</a></p></div>
<div class="office rise"><h3>Kuala Lumpur</h3><p>B1-18-6, Soho Suites KLCC, Jalan Perak, 50450 Kuala Lumpur</p><p><a href="tel:+60122612886">+60 12-261 2886</a> &nbsp; <a href="mailto:Lynn@lkevent.co">Lynn@lkevent.co</a></p></div>
</div>
<iframe class="map" title="Map of LK Entertainment HQ" loading="lazy" src="https://maps.google.com/maps?q=37%20Jalan%20Sutera%20Merah%203%20Taman%20Sutera%2081200%20Johor%20Bahru&z=15&output=embed"></iframe>
</div></section>
<section class="k pad" id="plan"><div class="wrap"><h2 class="disp h-l split">Get your run sheet</h2>${planner}</div></section>
<section class="pad"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:50px;align-items:center">
<div class="reveal" style="border-radius:18px;overflow:hidden"><img src="img/team.webp" alt="The LK Entertainment team" loading="lazy"></div>
<div><h2 class="disp h-m split">Join the crew</h2><p class="lead rise" style="margin-top:20px">Passionate about events? Experienced or not, or looking for an internship, we want to hear from you.</p>
<a class="btn btn-k rise" style="margin-top:26px" data-wa="Hi LK, I'd like to apply to join your events team.">Apply on WhatsApp ${ARR}</a></div></div></section>`);
console.log('built 5 pages');
