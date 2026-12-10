// Builds the Bold Design & Build sample pages. Run: node build.js
// Facts: Bold's Facebook page, Instagram (bio, Bold Guide posts, Project Showcase reels) and Meta ads, 10 Dec 2026.
const fs = require('fs');
const WA_TXT = "Hi Bold, I'd like a quote for my renovation.";
const nav = [['index.html', 'Home'], ['walk.html', '3D walk'], ['tools.html', 'Cost & HDB tools'], ['projects.html', 'Our work'], ['contact.html', 'Contact']];
const pic = (n, alt, lazy = true, extra = '') => `<picture><source srcset="img/${n}.webp" type="image/webp"><img src="img/${n}.jpg" alt="${alt}"${lazy ? ' loading="lazy" decoding="async"' : ''}${extra}></picture>`;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self'; frame-src https://www.google.com; connect-src 'self' blob: data:; worker-src 'self' blob:; base-uri 'self'; form-action 'none'";
const head = (title, desc, extra = '') => `<!DOCTYPE html>
<html lang="en-SG"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${title}</title><meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="img/k1-render.jpg">
<link rel="icon" href="data:,"><script src="js/boot.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400..800,0..100,0..1&family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">${extra}
<script type="application/ld+json">{"@context":"https://schema.org","@type":"HomeAndConstructionBusiness","name":"Bold Design & Build","telephone":"+6588984255","email":"wearebold@boldesign.sg","url":"https://boldesign.sg","address":{"@type":"PostalAddress","streetAddress":"68 Kaki Bukit Ave 6, #02-13/14, Ark @ KB","postalCode":"417896","addressLocality":"Singapore","addressCountry":"SG"},"areaServed":"Singapore","sameAs":["https://www.facebook.com/bold.design.sg","https://www.instagram.com/bold.design.sg/"]}</script>
</head><body>
<div class="ribbon">Free sample website made for <b>Bold Design &amp; Build</b> by Hitesh. Photos and videos are from your own Instagram; the 3D flat is a concept made for this sample.</div>
`;
const header = cur => `<header class="hdr"><div class="wrap">
<a class="logo" href="index.html" aria-label="Bold Design and Build home"><b>BOLD</b><span>Design &amp; Build</span></a>
<nav class="menu" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${h === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<div class="drawer">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<p>+65 8898 4255<br>wearebold@boldesign.sg</p></div>
`;
const fcta = `<section class="fcta pad olive"><div class="wrap">
<h2 class="disp h-l">Send us your floor plan</h2>
<div class="row"><p class="lead">A photo of your floor plan and a rough budget is enough. We reply on WhatsApp with what's possible and a tailored, itemised quote, not a fixed package.</p>
<a class="btn btn-s" data-wa="Hi Bold, here's my floor plan. Could you give me a quote?">WhatsApp your floor plan</a></div>
</div></section>`;
const footer = (scripts) => `<footer><div class="wrap">
<div><a class="logo" href="index.html"><b>BOLD</b></a><p style="margin-top:14px;max-width:36ch">Direct renovation contractor with local in-house carpentry. Built On Living Desire.</p></div>
<div><h4>Pages</h4>${nav.map(([h, t]) => `<a href="${h}">${t}</a><br>`).join('')}</div>
<div><h4>Talk to us</h4><a href="tel:+6588984255">+65 8898 4255</a><br><a href="mailto:wearebold@boldesign.sg">wearebold@boldesign.sg</a><br><a href="https://www.instagram.com/bold.design.sg/" target="_blank" rel="noopener">Instagram</a>, <a href="https://www.facebook.com/bold.design.sg" target="_blank" rel="noopener">Facebook</a></div>
<div><h4>Workshop</h4>68 Kaki Bukit Ave 6<br>#02-13/14, Ark @ KB<br>Singapore 417896</div>
<div class="bot"><span>© Bold Design &amp; Build. Photos and videos: Bold Design &amp; Build (Instagram). 3D textures and furniture: Poly Haven (CC0).</span><span>Sample site by Hitesh</span></div>
</div></footer>
<a class="wa-f" data-wa="${WA_TXT}" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg></a>
<div class="toast" role="status"></div>
${scripts}
</body></html>`;
const STD = '<script src="js/gsap.min.js" defer></script><script src="js/ScrollTrigger.min.js" defer></script><script src="js/lenis.min.js" defer></script><script src="js/site.js" defer></script>';
const page = (file, title, desc, body, opts = {}) => fs.writeFileSync(file, head(title, desc, opts.head || '') + (opts.bare ? '' : header(file)) + '<main>' + body + '</main>\n' + (opts.bare ? '' : fcta) + footer(opts.scripts || STD));

const calc = `<div class="calc">
<div class="ctl">
<label for="bud">Your renovation budget <output id="budo">$45,000</output></label><input type="range" id="bud" min="15000" max="120000" step="1000" value="45000">
<label for="mk">Design firm markup (your assumption) <output id="mko">20%</output></label><input type="range" id="mk" min="5" max="40" step="1" value="20">
<label for="sb">Extra subcontractor layer <output id="sbo">10%</output></label><input type="range" id="sb" min="0" max="25" step="1" value="10">
<p class="fine">Move the sliders to match a quote you already have. These are your own assumptions, not industry figures or a promise of savings.</p>
</div>
<div><div class="bars">
<div class="bar"><h4>Through a design firm <b id="idt">$45,000</b></h4><div class="track"><i class="i-work" id="b1w">Actual work</i><i class="i-sub" id="b1s">Sub layer</i><i class="i-mark" id="b1m">Markup</i></div></div>
<div class="bar"><h4>Direct with Bold <b id="dt">$0</b></h4><div class="track"><i class="i-work" id="b2w">Same work, in-house carpentry</i><i class="i-pm" id="b2p">Project manager</i></div></div>
</div>
<div class="save"><span class="mute" style="color:rgba(244,239,228,.7)">Difference with these assumptions</span><b id="sv">$0</b><span id="svp" style="font-size:14px"></span></div>
<p class="fine">Example only. Your real price depends on your layout and materials. Bold quotes every job item by item, so you can compare line by line.</p>
<a class="btn btn-k" id="calcwa" style="margin-top:18px">Ask Bold for an itemised quote</a></div></div>`;

const planner = `<div class="plan">
<form class="card" id="hp">
<label for="kd">Key collection or renovation start date</label><input type="date" id="kd">
<label for="ft">Your flat</label><select id="ft"><option value="new">New flat (BTO)</option><option value="resale">Resale flat</option></select>
<div class="chk"><span style="font-weight:600;font-size:14px;display:block;margin-bottom:6px">What you plan to do</span>
<label><input type="checkbox" value="hack" checked>Hacking or removing tiles</label><label><input type="checkbox" value="carp" checked>Carpentry (kitchen, wardrobes)</label>
<label><input type="checkbox" value="elec">Electrical works</label><label><input type="checkbox" value="paint" checked>Painting</label></div>
</form>
<div class="card">
<h3 class="disp h-m" style="font-size:28px" id="ptitle">Your first two weeks</h3>
<div class="days" id="days"></div>
<div class="legend"><span><i style="background:var(--olive)"></i>Noisy works allowed 9am–5pm</span><span><i style="background:var(--sand)"></i>Quiet works only</span><span><i style="background:#e2ddd2"></i>Public holiday</span></div>
<ol class="tl2" id="tl"></ol>
<p class="fine">Rules summarised from HDB's renovation guidelines: noisy works (hacking, drilling, tile cutting) only on weekdays 9am–5pm, not on weekends or public holidays; a new flat's renovation should be completed within 3 months of approval. Always check your own permit on HDB's site. Public holidays shown: 25 Dec and 1 Jan only.</p>
<a class="btn btn-o" id="planwa" style="margin-top:12px">Send this plan to Bold</a>
</div></div>`;

const reel = `<section class="reel" aria-label="A dated HDB flat renovated in front of you as you scroll">
<div class="sticky"><canvas id="seq" width="1152" height="648" aria-hidden="true"></canvas><div class="shade"></div>
<div class="tagline">3D concept render made for this sample</div>
<div class="meter"><i></i></div><div class="lbl"><b id="pct">0%</b>renovated</div>
<div class="beat wrap" data-b="0"><h1 class="disp h-xl">Old flat?</h1><p>Checkered floor tiles, cherry laminate, a yellowed wall. Keep scrolling and watch it change.</p></div>
<div class="beat wrap" data-b="1"><h2 class="disp h-xl">No middleman.</h2><p>Bold is a direct contractor. Our own carpenters build in our own workshop, with one project manager from start to handover.</p></div>
<div class="beat wrap" data-b="2"><h2 class="disp h-xl">New home.</h2><p>Same flat, finished. Now walk through it yourself, or see what it could cost.</p>
<div class="acts"><a class="btn btn-s" href="walk.html">Walk through it in 3D</a><a class="btn btn-l" href="#cost" style="color:#fff">See where the money goes</a></div></div>
</div></section>`;

// ---------------- HOME ----------------
page('index.html', 'Bold Design & Build | Direct Renovation Contractor in Singapore, In-house Carpentry', 'Bold Design & Build: direct renovation contractor in Singapore with local in-house carpentry, a dedicated project manager and 3D renderings. BTO, resale and private homes.', `
${reel}
<section class="wrap"><div class="trust">
<div><b>4.8★</b><span>on Google, from our Instagram bio</span></div>
<div><b>In-house</b><span>local carpentry, our own workshop</span></div>
<div><b>1 PM</b><span>dedicated project manager per home</span></div>
<div><b>3D</b><span>renderings before anything is built</span></div>
</div></section>

<section class="pad" id="cost"><div class="wrap">
<h2 class="disp h-l split">Where your money goes</h2>
<p class="lead" style="margin-top:22px">Interior designer expertise at direct contractor rates. Put in a budget and see how a middle layer changes what you pay for the same work.</p>
${calc}
</div></section>

<section class="s2k olive"><div class="wrap grid">
<div class="phone" id="phone">${['k1-sketch', 'k1-elev', 'k1-internal', 'k1-material', 'k1-render'].map((n, i) => pic(n, 'Kitchen design step ' + (i + 1), false, i ? '' : ' class="on"')).join('')}</div>
<div>
<h2 class="disp h-l">From sketch to keys</h2>
<p class="lead" style="margin-top:22px">Every kitchen we design goes through the same five steps. These are from a real Bold project, as shown on our Instagram.</p>
<ol class="steps2" id="steps2">
<li class="on"><span><b>Sketch</b>Layout around your fridge, sink and appliances.</span></li>
<li><span><b>Elevation detail</b>Every cabinet with measurements.</span></li>
<li><span><b>Internal detail</b>Shelves, drawers and storage inside.</span></li>
<li><span><b>Material detail</b>Exact laminate and quartz, with product codes.</span></li>
<li><span><b>3D render</b>See the finished kitchen before we build it.</span></li>
</ol>
<div class="ktabs" role="group" aria-label="Choose a kitchen"><button type="button" aria-pressed="true" data-k="k1">Oak kitchen</button><button type="button" aria-pressed="false" data-k="k2">Sage kitchen</button><button type="button" aria-pressed="false" data-k="k3">Grey kitchen</button></div>
</div></div></section>

<section class="pad"><div class="wrap">
<h2 class="disp h-l split">Drag to renovate</h2>
<p class="lead" style="margin-top:22px">The same 3D flat before and after. Drag the handle.</p>
<div class="ba" id="ba"><img src="seq/still-old.webp" alt="Dated HDB living room before renovation (3D concept)"><img class="after" src="seq/still-new.webp" alt="The same room after renovation (3D concept)">
<div class="knob"><span>⇆</span></div><span class="tg l">Before</span><span class="tg r">After</span></div>
</div></section>

<section class="pad" style="padding-top:0"><div class="wrap">
<h2 class="disp h-l split">Real projects, filmed by us</h2>
<div class="vids">
<figure><video src="vid/clip-0.mp4" muted loop playsinline preload="none" poster="img/bath-real.jpg"></video><figcaption>Calm, minimal, earthy bathroom</figcaption></figure>
<figure><video src="vid/clip-2.mp4" muted loop playsinline preload="none" poster="img/k2-render.jpg"></video><figcaption>Sage kitchen, sketch to render</figcaption></figure>
<figure><video src="vid/clip-4.mp4" muted loop playsinline preload="none" poster="img/k1-render.jpg"></video><figcaption>Oak kitchen, sketch to render</figcaption></figure>
<figure><video src="vid/clip-6.mp4" muted loop playsinline preload="none" poster="img/k3-render.jpg"></video><figcaption>Grey kitchen, sketch to render</figcaption></figure>
</div></div></section>

<section class="wrap"><a class="teaser" href="walk.html" style="text-decoration:none">
<img src="seq/still-new.webp" alt="" loading="lazy">
<div class="in"><h2 class="disp h-l">Walk through it</h2><p style="max-width:50ch;margin:16px 0 22px;color:rgba(255,255,255,.85)">Step inside the 3D flat on your phone, laptop or VR headset, and renovate it room by room with one slider.</p><span class="btn btn-s">Open the 3D walk</span></div>
</a></section>

<section class="pad"><div class="wrap">
<h2 class="disp h-l split">Plan around HDB rules</h2>
<p class="lead" style="margin-top:22px">Pick your start date and see which days noisy works are allowed, plus a simple timeline in our four stages.</p>
${planner}
</div></section>

<section class="pad" style="background:var(--paper-2)"><div class="wrap">
<h2 class="disp h-l split">The Bold Guide</h2>
<p class="lead" style="margin-top:22px">Free tips we share on Instagram for first-time renovators.</p>
<div class="guides">
<a href="https://www.instagram.com/bold.design.sg/" target="_blank" rel="noopener">${pic('guide-timeline', 'Timeline of your home renovation')}<b>Timeline of your renovation</b></a>
<a href="https://www.instagram.com/bold.design.sg/" target="_blank" rel="noopener">${pic('guide-budget', 'Plan your renovation budget')}<b>Plan your budget, with a 10–15% buffer</b></a>
<a href="https://www.instagram.com/bold.design.sg/" target="_blank" rel="noopener">${pic('guide-mistakes', 'Common renovation mistakes')}<b>Common mistakes to avoid</b></a>
<a href="https://www.instagram.com/bold.design.sg/" target="_blank" rel="noopener">${pic('guide-btoresale', 'BTO vs resale renovation costs')}<b>BTO $20k–50k vs resale $40k–80k</b></a>
</div></div></section>
`);

// ---------------- 3D WALK ----------------
page('walk.html', 'Walk Through a Renovated HDB Flat in 3D | Bold Design & Build', 'Step inside a 3D HDB flat and renovate it with one slider. Works on phone, laptop and VR headsets.', `
<div class="walkpage">
<div class="wtop"><a href="index.html">← Bold Design &amp; Build</a><span>3D concept flat made for this sample. Finishes are examples, not a Bold project.</span><span id="vrslot"></span></div>
<div id="walk" aria-label="3D walkthrough of an HDB flat">
<div id="hint">Click to look around · WASD or arrow keys to walk · Esc to stop<br><small>On a phone: drag to look, hold ▲ to walk</small></div>
<span class="tag3d" data-spot="5.4,2.1,0.2">In-house carpentry: oak wall cabinets</span>
<span class="tag3d" data-spot="5.0,0.95,0.4">Sintered-stone style worktop</span>
<span class="tag3d" data-spot="3.5,2.58,2.1">Cove lighting</span>
<span class="tag3d" data-spot="2.0,0.05,1.4">Vinyl flooring over old tiles</span>
<span class="tag3d" data-spot="2.4,0.6,0.25">Built-in TV console</span>
<div class="pad-btns"><button id="fwd" aria-label="Walk forward">▲</button><button id="back" aria-label="Walk back">▼</button></div>
</div>
<div class="wbar"><label for="reno">Old<input type="range" id="reno" min="0" max="100" value="0">New</label>
<button class="btn btn-s" id="play" type="button">Watch it renovate</button><a class="btn btn-l" data-wa="Hi Bold, I tried the 3D walk on your site. Can you do something like this for my flat?" style="color:#fff">Get this for my flat</a></div>
</div>
`, { bare: true, scripts: '<script src="js/site.js" defer></script><script type="module" src="js/walk.js"></script>' });

// ---------------- TOOLS ----------------
page('tools.html', 'Renovation Cost & HDB Rules Tools | Bold Design & Build Singapore', 'See how a middle layer changes your renovation cost, and plan your HDB renovation around noisy-work hours and timelines.', `
<section class="phead"><div class="wrap"><h1 class="disp h-xl split">Cost &amp; HDB tools</h1>
<p class="lead">Two free tools for Singapore homeowners: what a middle layer adds to your quote, and how HDB's renovation rules shape your schedule.</p></div></section>
<section class="pad" style="padding-top:0" id="cost"><div class="wrap"><h2 class="disp h-m">Where your money goes</h2>${calc}</div></section>
<section class="pad" style="background:var(--paper-2)"><div class="wrap"><h2 class="disp h-m">HDB renovation planner</h2>${planner}</div></section>
`);

// ---------------- PROJECTS ----------------
page('projects.html', 'Our Work | Kitchens & Bathrooms by Bold Design & Build', 'Kitchens and bathrooms by Bold Design & Build: sketches, elevation and material details, 3D renders and finished photos.', `
<section class="phead"><div class="wrap"><h1 class="disp h-xl split">Our work</h1>
<p class="lead">Kitchens from sketch to render, and finished rooms, all from our Instagram.</p></div></section>
<section class="wrap"><div class="photos">${pic('bed-real', 'Bedroom with cove lighting and timber blinds')}${pic('bath-real', 'Calm, minimal, earthy bathroom with timber vanity')}</div></section>
<section class="pad"><div class="wrap">
<h2 class="disp h-l split">Three kitchens, five steps each</h2>
<div class="guides" style="grid-template-columns:repeat(3,1fr)">
${['k1', 'k2', 'k3'].map(k => `<div>${pic(k + '-render', 'Kitchen 3D render')}<b style="margin-top:12px;display:block">${{ k1: 'Oak kitchen', k2: 'Sage kitchen', k3: 'Grey kitchen' }[k]}</b><div class="photos" style="grid-template-columns:1fr 1fr;margin-top:10px">${pic(k + '-sketch', 'Sketch')}${pic(k + '-material', 'Material detail')}</div></div>`).join('')}
</div></div></section>
<section class="pad" style="padding-top:0"><div class="wrap"><h2 class="disp h-m">Videos</h2><div class="vids">
${[0, 2, 4, 6].map(k => `<figure><video src="vid/clip-${k}.mp4" muted loop playsinline preload="none" controls></video></figure>`).join('')}</div></div></section>
`);

// ---------------- CONTACT ----------------
page('contact.html', 'Contact Bold Design & Build | Kaki Bukit, Singapore', 'WhatsApp Bold Design & Build on +65 8898 4255 or visit our workshop at Ark @ KB, 68 Kaki Bukit Ave 6.', `
<section class="phead"><div class="wrap"><h1 class="disp h-xl split">Visit the workshop</h1>
<p class="lead">See our carpenters at work and the materials in person. Bring your floor plan.</p>
<div class="contact">
<div><h3>WhatsApp or call</h3><a href="tel:+6588984255">+65 8898 4255</a><br><a data-wa="${WA_TXT}">Message us on WhatsApp</a></div>
<div><h3>Email</h3><a href="mailto:wearebold@boldesign.sg">wearebold@boldesign.sg</a></div>
<div><h3>Workshop</h3>68 Kaki Bukit Ave 6, #02-13/14<br>Ark @ KB, Singapore 417896</div>
</div>
<div style="margin-top:50px;border-radius:14px;overflow:hidden;height:420px"><iframe title="Map to Ark @ KB" loading="lazy" style="width:100%;height:100%;border:0" src="https://www.google.com/maps?q=68+Kaki+Bukit+Ave+6+Singapore+417896&output=embed"></iframe></div>
</div></section>
`);
console.log('built');
