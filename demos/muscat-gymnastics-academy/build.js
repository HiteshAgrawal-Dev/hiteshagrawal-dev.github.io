// Builds the Gymnastics Academy Oman sample pages from shared parts.  Run: node build.js
// All facts come from their Instagram (Dec 2026), their old site gymnastics.om (Wayback, 2023-2025)
// and their Winter Camp poster. Nothing invented: anything not confirmed is marked "please confirm".
const fs = require('fs');
const WA = '96899311552', TEL = '+96899311552', TEL_T = '+968 9931 1552';
const MAIL = 'gymnastics.muscat@gmail.com';
const IG = 'https://www.instagram.com/gymnastics_acad_om/';
const FB = 'https://www.facebook.com/61565669135830/';
const MAP_HAIL = 'https://www.google.com/maps/search/?api=1&query=Gymnastics+Academy+Al+Hail+South+Muscat';
const MAP_QURUM = 'https://www.google.com/maps/search/?api=1&query=Gymnastics+Academy+Qurum+Muscat';
const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>';

const V = Date.now().toString(36);
const NAV = [['index.html', 'Home'], ['programs.html', 'Classes'], ['team.html', 'Team & medals'], ['camp.html', 'Winter Camp'], ['contact.html', 'Contact']];

const head = (title, desc, page, extra = '') => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#151a3c">
<link rel="icon" href="img/logo-mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css?v=${V}">${extra}
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'SportsClub', name: 'Gymnastics Academy Oman',
  alternateName: 'Muscat Gymnastics Academy', sport: 'Gymnastics', telephone: TEL, email: MAIL,
  url: 'https://hiteshagrawal-dev.github.io/demos/muscat-gymnastics-academy/',
  address: { '@type': 'PostalAddress', addressLocality: 'Muscat', addressCountry: 'OM' },
  areaServed: ['Al Hail South', 'Qurum', 'Muscat'], sameAs: [IG, FB]
})}</script>
</head><body class="p-${page.replace('.html', '')}">
<div class="note"><span class="long">Free sample website made for <b>Gymnastics Academy Oman</b> by Hitesh. Every photo and video is from your own Instagram or your old website.</span><span class="short">Free sample site for <b>Gymnastics Academy</b> by Hitesh</span></div>
<header class="hdr"><div class="wrap">
<a class="brand" href="index.html"><img src="img/logo-mark.png" alt="" width="40" height="37"><span>Gymnastics Academy<small>Muscat, Oman</small></span></a>
<nav class="nav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${h === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<a class="btn btn-lime hdr-cta" data-wa="Hi Gymnastics Academy, I'd like to ask about classes for my child.">${waIcon}<span>WhatsApp</span></a>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<main>`;

const foot = (scripts = '') => `</main>
<footer><div class="wrap">
<div><img src="img/logo-full.png" alt="Gymnastics Academy logo" width="64" height="68" loading="lazy"><p>Gymnastics for girls and boys up to 17, and adults.<br>Al Hail South &amp; Qurum, Muscat.</p></div>
<div><b>Talk to us</b><a href="tel:${TEL}">${TEL_T}</a><a href="mailto:${MAIL}">${MAIL}</a><a href="${IG}" target="_blank" rel="noopener">Instagram @gymnastics_acad_om</a><a href="${FB}" target="_blank" rel="noopener">Facebook</a></div>
<div><b>Pages</b>${NAV.slice(1).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
</div><p class="wrap small">Sample site by Hitesh Agrawal, ${new Date().getFullYear()}. Photos and videos: Gymnastics Academy Oman.</p></footer>
<nav class="dock" aria-label="Quick actions"><a href="tel:${TEL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.5.6 3.6a1 1 0 0 1-.2 1Z"/></svg>Call</a><a class="d-wa" data-wa="Hi Gymnastics Academy, I'd like to ask about classes for my child.">${waIcon}WhatsApp</a><a href="camp.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 8h14v10H5V10Z"/></svg>Winter Camp</a></nav>
<a class="fab" data-wa="Hi Gymnastics Academy, I'd like to ask about classes for my child." aria-label="WhatsApp Gymnastics Academy">${waIcon}</a>
<script src="js/gsap.min.js"></script><script src="js/ScrollTrigger.min.js"></script><script src="js/lenis.min.js"></script>
<script>window.WA='${WA}'</script>
<script src="js/site.js?v=${V}"></script>${scripts}
</body></html>`;

// ---------- shared blocks ----------
const REELS = [
  ['rings', 'Rings in the boys\' class, coach holding steady'],
  ['floor', 'Floor routine at competition'],
  ['studio', 'Studio session: lines, turns and balance'],
  ['spot', 'Coach guiding a bridge, hands on'],
  ['vault', 'Vault and handstand drills in the main hall'],
  ['beam', 'Warm-up line before beam work'],
  ['team', 'The team after a competition, Oman flag out'],
];
const reelRail = (title, sub) => `<section class="rail-sec" id="reels"><div class="wrap rail-head">
<div><h2 class="split">${title}</h2><p class="lede">${sub}</p></div>
<div class="rail-btns"><button class="rb" data-dir="-1" aria-label="Previous video">&#8592;</button><button class="rb" data-dir="1" aria-label="Next video">&#8594;</button></div>
</div>
<div class="rail" tabindex="0" aria-label="Videos from the academy, swipe sideways">
${REELS.map(([v, c]) => `<figure class="clip"><video muted loop playsinline preload="none" poster="vid/${v}.jpg" data-src="vid/${v}.mp4"></video><figcaption>${c}</figcaption></figure>`).join('\n')}
<a class="clip more" href="${IG}" target="_blank" rel="noopener"><span>400+ more on<br><b>@gymnastics_acad_om</b></span></a>
</div>
<p class="wrap swipe-hint" aria-hidden="true">Swipe &#8596;</p>
</section>`;

const finder = `<section class="finder" id="finder"><canvas class="qwave" aria-hidden="true"></canvas><div class="wrap">
<div class="f-head"><h2 class="split">Which class fits your child?</h2><p class="lede">Answer three things. You get the group to ask for, and a ready WhatsApp message.</p></div>
<form class="f-grid" onsubmit="return false">
<fieldset><legend>How old?</legend>
<div class="age"><output id="ageOut">6 years</output><input type="range" id="age" min="2" max="18" step="1" value="6" aria-label="Age"></div>
<p class="hintline">Slide to the right end for adult classes.</p></fieldset>
<fieldset><legend>Done gymnastics before?</legend>
<label class="chip"><input type="radio" name="exp" value="new" checked><span>Never</span></label>
<label class="chip"><input type="radio" name="exp" value="some"><span>A little</span></label>
<label class="chip"><input type="radio" name="exp" value="comp"><span>Wants to compete</span></label></fieldset>
<fieldset><legend>What does your child love?</legend>
<label class="chip"><input type="radio" name="love" value="art" checked><span>Flips &amp; bars</span></label>
<label class="chip"><input type="radio" name="love" value="rhy"><span>Dance &amp; ribbon</span></label>
<label class="chip"><input type="radio" name="love" value="acro"><span>Balances with a partner</span></label></fieldset>
<fieldset><legend>Nearest hall</legend>
<label class="chip"><input type="radio" name="hall" value="Al Hail South" checked><span>Al Hail South</span></label>
<label class="chip"><input type="radio" name="hall" value="Qurum"><span>Qurum</span></label></fieldset>
</form>
<div class="result" aria-live="polite">
<video id="fVid" muted loop playsinline autoplay poster="vid/floor.jpg" src="vid/floor.mp4"></video>
<div class="r-body"><p class="r-k">Ask for</p><h3 id="fName">Artistic gymnastics, Level 1</h3><p id="fWhy">For beginners: rolls, cartwheels, bars and beam, step by step.</p>
<div class="r-btns"><a class="btn btn-lime" id="fGo">${waIcon} Ask about this class</a><button type="button" class="btn btn-line" id="fShare">Share with family</button></div><p class="small" id="fShared" aria-live="polite"></p>
<p class="small">A suggestion only. Coaches confirm the right group at the first class.</p></div>
</div>
</div></section>`;

const campStrip = `<section class="camp-strip"><div class="wrap">
<div class="cs-l"><p class="cs-k" id="campState">Winter Camp</p><h2>Winter Camp, two batches: 20 to 23 Dec and 27 to 30 Dec.</h2><p>Sunday to Wednesday, 4:30 to 6:30 PM, Muscat. All levels. Optional swimming, extra fee.</p></div>
<div class="cs-r"><a class="btn btn-lime" href="camp.html">Book a spot</a></div>
</div></section>`;

const endCta = `<section class="cta-end"><canvas class="ribbon-c" aria-hidden="true"></canvas><div class="wrap">
<h2 class="split">Watch your child's first cartwheel happen here.</h2>
<div class="ctas"><a class="btn btn-lime" href="programs.html#finder">Find the right class</a><a class="btn btn-line" data-wa="Hi Gymnastics Academy, I'd like to book a first class for my child.">${waIcon} WhatsApp us</a></div>
</div></section>`;

// ---------------- HOME ----------------
const home = head('Gymnastics Classes in Muscat for Kids & Adults | Gymnastics Academy Oman',
  'Gymnastics classes in Muscat for girls and boys from 2.5 to 17 years, and adults. Baby gym, artistic, rhythmic, acrobatic and a competition team. Al Hail South and Qurum. WhatsApp +968 9931 1552.', 'index.html',
  '<link rel="preload" as="image" href="vid/squad.jpg">') + `
<section class="hero">
<canvas class="ribbon-c" id="heroRibbon" aria-hidden="true"></canvas>
<div class="wrap hero-grid">
<div class="hero-copy">
<p class="kicker"><span class="dot"></span><span id="openNow">Muscat, Oman</span></p>
<h1 class="split">Gymnastics in Muscat for girls and boys, from 2.5 years up.</h1>
<p class="lede">Baby gym to the competition team, plus adult classes. Two halls: Al Hail South and Qurum.</p>
<div class="ctas"><a class="btn btn-lime" href="#finder">Find the right class</a><a class="btn btn-line" href="#reels">Watch a class</a></div>
<p class="tryme" aria-hidden="true">Move your finger or mouse here. That ribbon is from our logo.</p>
</div>
<figure class="hero-vid"><video autoplay muted loop playsinline poster="vid/squad.jpg" src="vid/squad.mp4"></video><figcaption>Our main hall, handstand line-up</figcaption></figure>
</div>
</section>

<section class="facts"><div class="wrap facts-grid">
<div><b class="num" data-to="9800" data-plus="+">9,800+</b><span>people follow us on Instagram</span></div>
<div><b class="num">2.5 to 17</b><span>years, girls and boys, plus adult classes</span></div>
<div><b class="num" data-to="2018">2018</b><span>competing abroad since Dubai 2018</span></div>
<div><b class="num">2</b><span>halls in Muscat: Al Hail South &amp; Qurum</span></div>
</div></section>

${campStrip}

${reelRail('See a real class before you visit.', 'Straight from our halls. Swipe through, every clip is our own students and coaches.')}

<section class="progs"><div class="wrap">
<h2 class="split">Four kinds of gymnastics under one roof.</h2>
<div class="prog-grid">
<a class="prog" href="programs.html#baby"><img src="img/gym-hall.jpg" alt="Main hall with red floor and blue mats" loading="lazy"><div><h3>Baby Gym</h3><p>The youngest start here, from 2.5 years.</p></div></a>
<a class="prog" href="programs.html#artistic"><img src="vid/rings.jpg" alt="Boy on the rings with coach" loading="lazy"><div><h3>Artistic</h3><p>Floor, bars, rings, beam and vault.</p></div></a>
<a class="prog" href="programs.html#rhythmic"><img src="img/studio.jpg" alt="Student training in the mirror studio" loading="lazy"><div><h3>Rhythmic</h3><p>Dance, flexibility and apparatus.</p></div></a>
<a class="prog" href="programs.html#acrobatic"><img src="vid/spot.jpg" alt="Coach guiding a bridge" loading="lazy"><div><h3>Acrobatic</h3><p>Balances, partner work and strength.</p></div></a>
</div>
<p class="more-line"><a href="programs.html">Levels 1 to 3, competition team and adult classes &#8594;</a></p>
</div></section>

${finder}

<section class="medals-tease"><div class="wrap mt-grid">
<figure class="mt-img"><img src="img/team-flag.jpg" alt="Academy team with medals and the Oman flag" loading="lazy"></figure>
<div><h2 class="split">Our gymnasts compete in Dubai, Doha and Abu Dhabi.</h2>
<p class="lede">From Dubai in 2018 to Oman's first gymnastics championship in March 2022, and medals again this December.</p>
<a class="btn btn-ink" href="team.html">See the team's story</a></div>
</div></section>

<section class="faq"><div class="wrap">
<h2 class="split">Parents usually ask</h2>
<details><summary>What age can my child start?</summary><p>From 2.5 years in Baby Gym. Classes go up to 17 years, and there are adult classes too.</p></details>
<details><summary>Do you teach boys?</summary><p>Yes. Girls and boys both train here, including rings and bars.</p></details>
<details><summary>Where are the classes?</summary><p>Two halls in Muscat: Al Hail South and Qurum. Send us a WhatsApp for the exact location pin.</p></details>
<details><summary>When are classes?</summary><p>Our old website listed Sunday to Thursday 3:00 to 7:30 PM, Saturday 10:00 AM to 1:00 PM, Friday off. Please message us for this term's timetable.</p></details>
<details><summary>Can my child try a class first?</summary><p>Message us on WhatsApp with your child's age and we'll tell you the next class they can join.</p></details>
</div></section>

${endCta}
` + foot();

// ---------------- PROGRAMS ----------------
const programs = head('Gymnastics Classes & Levels in Muscat | Gymnastics Academy Oman',
  'Baby gym, artistic, rhythmic and acrobatic gymnastics classes in Muscat. Levels 1 to 3, competitive program and adult classes. Find the right class for your child.', 'programs.html') + `
<section class="page-top"><div class="wrap"><h1 class="split">Classes for every age, from first roll to competition.</h1>
<p class="lede">Girls and boys from 2.5 to 17, and adults. Not sure where to start? Use the class finder below.</p></div></section>

<section class="plist"><div class="wrap">
<article class="pl" id="baby"><video muted loop playsinline preload="none" poster="vid/squad.jpg" data-src="vid/squad.mp4"></video><div><p class="pl-k">From 2.5 years</p><h2>Baby Gym</h2><p>The first step into gymnastics for the youngest, from 2.5 years.</p></div></article>
<article class="pl" id="artistic"><video muted loop playsinline preload="none" poster="vid/rings.jpg" data-src="vid/rings.mp4"></video><div><p class="pl-k">Girls &amp; boys</p><h2>Artistic gymnastics</h2><p>Floor, vault, bars, beam, and rings for boys. The classic Olympic style.</p></div></article>
<article class="pl" id="rhythmic"><video muted loop playsinline preload="none" poster="vid/studio.jpg" data-src="vid/studio.mp4"></video><div><p class="pl-k">Dance &amp; apparatus</p><h2>Rhythmic gymnastics</h2><p>Flexibility, turns and leaps in our mirror studio, with apparatus like ribbon and hoop.</p></div></article>
<article class="pl" id="acrobatic"><video muted loop playsinline preload="none" poster="vid/spot.jpg" data-src="vid/spot.mp4"></video><div><p class="pl-k">Strength &amp; balance</p><h2>Acrobatic gymnastics</h2><p>Bridges, handstands and partner balances, built safely with hands-on coaching.</p></div></article>
</div></section>

<section class="ladder"><div class="wrap">
<h2 class="split">How a gymnast moves up</h2>
<ol class="steps">
<li><b>Level 1</b><span>New to gymnastics. Basic shapes, rolls, cartwheels.</span></li>
<li><b>Level 2</b><span>Linking skills, first routines on floor and beam.</span></li>
<li><b>Level 3</b><span>Harder skills and cleaner form, ready for selection.</span></li>
<li><b>Competitive program</b><span>Talented girls and boys train as young athletes. Three competitive programs.</span></li>
</ol>
<p class="small">Level names are from our old website. The short descriptions are a draft for you to check.</p>
<div class="adult"><h3>Adult classes</h3><p>Never too late. Adults train too, at their own pace. Message us for the timing.</p><a class="btn btn-line" data-wa="Hi Gymnastics Academy, I'd like to ask about adult gymnastics classes.">${waIcon} Ask about adult classes</a></div>
</div></section>

${finder}
${endCta}
` + foot();

// ---------------- TEAM ----------------
const T = [
  ['2018', 'Dubai', 'Dubai Gymnastics 2018: our gymnasts take part.', 'img/dubai-2018.jpg', 'Academy gymnasts with medals in Dubai, 2018'],
  ['2020', 'Qatar', 'Qatar Gymnastics competition, medals from the Qatar Gymnastics Federation.', 'img/medals-qatar-2022.jpg', 'Medals from the Qatar Gymnastics Federation'],
  ['Mar 2022', 'Muscat', 'Oman\'s first gymnastics championship, 18 March 2022. We were there.', 'img/oman-first-2022.jpg', 'Podium at Oman\'s first gymnastics championship'],
  ['2022', 'Abu Dhabi & Doha', 'Two more trips: Abu Dhabi, then the Doha Stars competition.', 'img/doha-2022.jpg', 'Gymnast on the podium at the Doha competition'],
  ['Nov 2022', 'Dubai', 'Back in Dubai, a full squad with medals and trophies.', 'img/dubai-nov-2022.jpg', 'Academy squad in Dubai, November 2022'],
  ['Dec 2026', 'This season', 'New medals and trophies this December.', 'img/medal-1.jpg', 'Gymnast holding a trophy and medals, December 2026'],
];
const team = head('Competition Team & Medals | Gymnastics Academy Oman, Muscat',
  'Our gymnasts compete in Dubai, Doha, Abu Dhabi and Oman. See the team\'s journey since 2018 and how talented children join the competitive program.', 'team.html') + `
<section class="page-top dark"><canvas class="ribbon-c" aria-hidden="true"></canvas><div class="wrap"><h1 class="split">Competing across the Gulf since 2018.</h1>
<p class="lede">Every photo below is from our own trips.</p></div></section>

<section class="tline"><div class="wrap">
<div class="tl-line" aria-hidden="true"><i></i></div>
${T.map(([y, w, t, img, alt], i) => `<article class="tl ${i % 2 ? 'r' : 'l'}"><div class="tl-txt"><p class="tl-y">${y}</p><h2>${w}</h2><p>${t}</p></div><figure class="tl-img"><img src="${img}" alt="${alt}" loading="lazy"></figure></article>`).join('\n')}
</div></section>

<section class="routines"><div class="wrap">
<h2 class="split">Competition floor, filmed by our coaches.</h2>
<div class="two-vid">
<figure><video muted loop playsinline preload="none" poster="vid/floor.jpg" data-src="vid/floor.mp4"></video><figcaption>Floor routine, competition day</figcaption></figure>
<figure><video muted loop playsinline preload="none" poster="vid/team.jpg" data-src="vid/team.mp4"></video><figcaption>After the medals, flag out</figcaption></figure>
</div>
<div class="join"><h3>How does a child join the team?</h3><p>Our competitive programs turn talented girls and boys into young gymnasts who compete. There are three of them. Ask us how a child gets in.</p>
<a class="btn btn-lime" data-wa="Hi Gymnastics Academy, how can my child join the competitive program?">${waIcon} Ask about the team</a></div>
</div></section>
${endCta}
` + foot();

// ---------------- CAMP ----------------
const camp = head('Winter Camp 2026 for Kids in Muscat | Gymnastics Academy Oman',
  'Gymnastics Winter Camp in Muscat: 20 to 23 December and 27 to 30 December 2026, Sunday to Wednesday, 4:30 to 6:30 PM. All levels, optional swimming. Book on WhatsApp.', 'camp.html') + `
<section class="camp-top"><div class="wrap camp-grid">
<div><p class="kicker"><span class="dot"></span><span id="campState2">Winter Camp 2026</span></p>
<h1 class="split">Winter Camp. Move, grow, excel.</h1>
<p class="lede">Four afternoons of gymnastics for all levels. Learn the basics, build strength, and finish each day with games and challenges.</p>
<ul class="camp-facts">
<li><b>Batch 1</b> Sun 20 to Wed 23 Dec</li>
<li><b>Batch 2</b> Sun 27 to Wed 30 Dec</li>
<li><b>Time</b> 4:30 to 6:30 PM</li>
<li><b>Where</b> Muscat</li>
<li><b>Extra</b> Optional swimming, additional fee</li>
</ul>
<div class="cal"><button type="button" class="btn btn-line" data-cal="1">Add Batch 1 to calendar</button><button type="button" class="btn btn-line" data-cal="2">Add Batch 2 to calendar</button></div></div>
<figure class="poster"><img src="img/winter-camp.jpg" alt="Gymnastics Academy Winter Camp poster" width="640" height="640"></figure>
</div></section>

<section class="booker"><div class="wrap">
<h2 class="split">Book your child's spot</h2>
<form class="bk" id="bk" onsubmit="return false">
<label>Child's first name<input id="bkName" autocomplete="off" placeholder="e.g. Maryam"></label>
<label>Age<input id="bkAge" type="number" min="3" max="17" placeholder="7"></label>
<fieldset><legend>Batch</legend>
<label class="chip"><input type="radio" name="batch" value="Batch 1 (20 to 23 Dec)" id="b1"><span>20 to 23 Dec</span></label>
<label class="chip"><input type="radio" name="batch" value="Batch 2 (27 to 30 Dec)" id="b2" checked><span>27 to 30 Dec</span></label></fieldset>
<fieldset><legend>Swimming too?</legend>
<label class="chip"><input type="radio" name="swim" value="yes"><span>Yes</span></label>
<label class="chip"><input type="radio" name="swim" value="no" checked><span>No</span></label></fieldset>
<div class="bk-out"><p id="bkPrev" class="bk-prev"></p><a class="btn btn-lime" id="bkGo">${waIcon} Send booking on WhatsApp</a></div>
</form>
<p class="small">The academy replies to confirm the spot and the fee. Or call <a href="tel:${TEL}">${TEL_T}</a>, email <a href="mailto:${MAIL}">${MAIL}</a>.</p>
</div></section>
${reelRail('What camp afternoons look like.', 'Same halls, same coaches.')}
` + foot();

// ---------------- CONTACT ----------------
const contact = head('Contact Gymnastics Academy Oman | Al Hail South & Qurum, Muscat',
  'Call or WhatsApp +968 9931 1552, email gymnastics.muscat@gmail.com. Gymnastics halls in Al Hail South and Qurum, Muscat.', 'contact.html') + `
<section class="page-top"><div class="wrap"><h1 class="split">Come and see a class.</h1><p class="lede">WhatsApp is fastest. Tell us your child's age and nearest hall.</p></div></section>
<section class="contact"><div class="wrap c-grid">
<div class="c-card"><h2>Al Hail South</h2><p>Muscat</p><a class="btn btn-line" href="${MAP_HAIL}" target="_blank" rel="noopener">Open in Google Maps</a></div>
<div class="c-card"><h2>Qurum</h2><p>Muscat</p><a class="btn btn-line" href="${MAP_QURUM}" target="_blank" rel="noopener">Open in Google Maps</a></div>
<div class="c-card wide"><h2>Talk to us</h2>
<p><a href="tel:${TEL}">${TEL_T}</a> (call or WhatsApp)<br><a href="mailto:${MAIL}">${MAIL}</a><br><a href="${IG}" target="_blank" rel="noopener">Instagram @gymnastics_acad_om</a></p>
<a class="btn btn-lime" data-wa="Hi Gymnastics Academy, I'd like to visit and see a class.">${waIcon} WhatsApp us</a></div>
<div class="c-card wide"><h2>Hours</h2><p>Sunday to Thursday: 3:00 to 7:30 PM<br>Saturday: 10:00 AM to 1:00 PM<br>Friday: closed</p><p class="small">From our old website, please confirm. Winter Camp runs 4:30 to 6:30 PM.</p></div>
</div></section>
` + foot();

for (const [f, html] of [['index.html', home], ['programs.html', programs], ['team.html', team], ['camp.html', camp], ['contact.html', contact]]) {
  fs.writeFileSync(__dirname + '/' + f, html);
  console.log('wrote', f, html.length);
}
