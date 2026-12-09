// Builds the Supreme Houzz sample pages from shared parts. Run: node build.js
// Facts only from their Facebook page, Instagram, Meta ads and Hometrust listing (10 Dec 2026).
const fs = require('fs');
const nav = [['index.html', 'Home'], ['packages.html', 'Packages'], ['projects.html', 'Projects'], ['about.html', 'About'], ['aftercare.html', 'Aftercare'], ['contact.html', 'Contact']];
const pic = (n, alt, cls = '', lazy = true) => `<picture><source srcset="img/${n}.webp" type="image/webp"><img src="img/${n}.jpg" alt="${alt}" width="720" height="1280"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}${cls ? ` class="${cls}"` : ''}></picture>`;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-src https://www.google.com; connect-src 'self'; base-uri 'self'; form-action 'none'";

const head = (title, desc) => `<!DOCTYPE html>
<html lang="en-SG"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${title}</title><meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="img/kitchen-hob.jpg">
<script src="js/boot.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..700&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css"><link rel="icon" href="data:,">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"HomeAndConstructionBusiness","name":"Supreme Houzz Design","alternateName":"Prestige 至上家设计","telephone":"+6588226074","email":"admin@supremehouzz.sg","foundingDate":"2019","address":{"@type":"PostalAddress","streetAddress":"8 Burn Road #01-01","addressLocality":"Singapore","addressCountry":"SG"},"areaServed":"Singapore","sameAs":["https://www.facebook.com/supreme.houzzdesign","https://www.instagram.com/supremehouzz/"]}</script>
</head><body>
<div class="curtain" aria-hidden="true"><i></i><i></i><i></i><div class="mark">Supreme Houzz</div></div>
<div class="ribbon">Free sample website made for <b>Supreme Houzz Design</b> by Hitesh. Photos are frames from your own Instagram reels; facts are from your Facebook page, ads and Hometrust listing.</div>
`;
const header = cur => `<header class="hdr"><div class="wrap">
<a class="logo" href="index.html" aria-label="Supreme Houzz home"><b>Supreme Houzz</b><span>Interior design</span></a>
<nav class="menu" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${h === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<a class="cta" data-wa="Hi Supreme Houzz, I'd like to book a design consultation.">Book a consultation</a>
<button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
</div></header>
<div class="drawer">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<p>+65 8822 6074<br>admin@supremehouzz.sg</p></div>
`;
const fcta = `<section class="fcta pad"><div class="wrap">
<h2 class="disp h-l split">Tell us about your home</h2>
<div class="row"><p class="lead">Flat type, key collection date and a rough budget is enough to start. A design manager replies on WhatsApp and books your consultation.</p>
<a class="magnet" data-wa="Hi Supreme Houzz, I'd like to talk about renovating my home.">WhatsApp a<br>designer</a></div>
</div></section>`;
const footer = `<footer><div class="wrap">
<div><a class="logo" href="index.html" style="color:#fff"><b>Supreme Houzz</b></a><p style="margin-top:14px;max-width:36ch">Interior design and renovation for Singapore homes, HDB to condo, since 2019. HDB licence HB-09-6240G.</p></div>
<div><h4>Pages</h4>${nav.map(([h, t]) => `<a href="${h}">${t}</a><br>`).join('')}</div>
<div><h4>Talk to us</h4><a href="tel:+6588226074">+65 8822 6074</a><br><a href="mailto:admin@supremehouzz.sg">admin@supremehouzz.sg</a><br><a href="https://www.instagram.com/supremehouzz/" rel="noopener" target="_blank">Instagram</a>, <a href="https://www.facebook.com/supreme.houzzdesign" rel="noopener" target="_blank">Facebook</a></div>
<div><h4>Visit</h4>8 Burn Road #01-01<br>Singapore<br><span style="color:#8f897e">Showroom listed on Hometrust: 377 Balestier Road</span></div>
<div class="bot"><span>© Supreme Houzz Design. Photos: Supreme Houzz Design (Instagram).</span><span>Sample site by Hitesh</span></div>
</div></footer>
<a class="wa-f" data-wa="Hi Supreme Houzz, I have a question about my renovation." aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4.9 2.9.8 3.4.7.5-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg></a>
<div class="toast" role="status"></div>
<script src="js/gsap.min.js" defer></script><script src="js/ScrollTrigger.min.js" defer></script><script src="js/lenis.min.js" defer></script><script src="js/site.js" defer></script>
</body></html>`;
const page = (file, title, desc, body) => fs.writeFileSync(file, head(title, desc) + header(file) + '<main>' + body + '</main>\n' + fcta + footer);

// rooms for the 3D ring and gallery: [img, caption, filter]
const rooms = [['kitchen-hob', 'Kitchen, small family home', 'kitchen'], ['living-marble', 'Living room, antique charm meets modern', 'living'], ['bed-cove', 'Bedroom with cove lighting', 'bedroom'],
  ['kitchen-halo', 'Kitchen with halo pendant', 'kitchen'], ['living-leather', 'Living room, woody warmth', 'living'], ['dining', 'Dining, HDB maisonette', 'living'],
  ['maisonette-stair', 'Maisonette upper floor', 'living'], ['bath', 'Bathroom vanity', 'bath'], ['study', 'Study corner', 'bedroom'],
  ['kids-room', "Children's room", 'bedroom'], ['office-wall', 'Office feature wall, commercial project', 'office'], ['living-grey', 'Living room, small family home', 'living'],
  ['bed-cosy', 'Master bedroom', 'bedroom'], ['door-walnut', 'Walnut entrance door', 'living'], ['bath-green', 'Bathroom in green tiles', 'bath']];

const kitItems = [
  ['20 ft high-grade laminated kitchen cabinet', '10 ft top, 10 ft bottom'], ['ABS trimming on all doors', ''], ['Soft-closing hinges on every door', ''],
  ['Free internal PVC finish', 'Colour or woodgrain'], ['10 ft premium quartz worktop', 'Free upgrade to sintered slab'], ['2-tier stainless steel dish rack', 'Glass door and hydraulic system'],
  ['Free hood, hob, sink and tap', 'Worth $1,288']];

// ---------------- HOME ----------------
page('index.html', 'Supreme Houzz Design | Interior Design for Singapore HDB & Condo Homes', 'Supreme Houzz Design: interior design and renovation in Singapore since 2019. Kitchen package from $4,034 nett, resale packages, 836 Facebook reviews, HDB licence HB-09-6240G.', `
<div class="wrap"><section class="hero">
<div class="copy">
<h1 class="disp h-xl split">Homes that feel finished</h1>
<p class="lead">Interior design and renovation for Singapore homes, from new HDB flats to condos. One design manager from the first sketch to the day you get your keys back.</p>
<div class="acts"><a class="btn btn-f" href="packages.html#builder">Build your kitchen package</a><a class="btn btn-o" href="projects.html">See our homes</a></div>
<div class="lic"><div><b>836</b>Facebook reviews</div><div><b>100%</b>recommend us</div><div><b>2019</b>designing since</div></div>
</div>
<div class="tri" aria-label="Recent homes">
<figure data-depth="-14">${pic('living-marble', 'Living room with marble-look floor', '', false)}<figcaption>Living room</figcaption></figure>
<figure data-depth="10">${pic('kitchen-hob', 'Dark kitchen with built-in hob', '', false)}<figcaption>Kitchen</figcaption></figure>
<figure data-depth="-26">${pic('bed-cove', 'Bedroom with cove lighting', '', false)}<figcaption>Bedroom</figcaption></figure>
</div>
</section></div>

<section class="statement pad"><div class="wrap">
<p>We don't hard sell. We listen, we understand, and we design.</p>
<div class="small" style="margin-top:20px">From our Instagram</div>
<div class="nums">
<div><b data-n="836">836</b><span>reviews on Facebook</span></div>
<div><b data-n="100" data-s="%">100%</b><span>recommend, Facebook</span></div>
<div><b data-n="6">6</b><span>design managers</span></div>
<div><b>$25k+</b><span>budgets from $25k to $170k, Hometrust</span></div>
</div></div></section>

<section class="pkg dark"><div class="wrap grid">
<div class="shot">${pic('kitchen-halo', 'Kitchen with halo pendant by Supreme Houzz')}<div class="price"><small>Kitchen package</small><b data-count="4034">$4,034</b><small>NETT, no hidden costs</small></div></div>
<div>
<h2 class="disp h-m split">Kitchen package, $4,034 nett</h2>
<p class="lead" style="margin-top:22px">No hidden costs, no minimum purchase. Everything in the package, line by line.</p>
<ol>${kitItems.map(i => `<li><span>${i[0]}${i[1] ? `<small>${i[1]}</small>` : ''}</span></li>`).join('')}</ol>
<p class="note">Offer as advertised on our Facebook page. Usually around $10k.</p>
<a class="btn btn-b" href="packages.html#builder" style="margin-top:26px">Customise this kitchen</a>
</div></div></section>

<section class="arc pad"><div class="wrap head">
<h2 class="disp h-l split">Rooms we've handed over</h2>
<p class="lead">Kitchens, living rooms, bedrooms and offices from homes we finished. Drag to turn.</p>
</div>
<div class="ring" aria-label="Gallery of finished rooms, drag to rotate"><div class="spin">
${rooms.slice(0, 12).map(r => `<figure>${pic(r[0], r[1])}<figcaption>${r[1]}</figcaption></figure>`).join('')}
</div></div><p class="hint">Drag, or keep scrolling</p></section>

<section class="pad" style="background:var(--ivory-2)"><div class="wrap">
<h2 class="disp h-l split">Two ways to start</h2>
<div class="cmp">
<article><h3>Kitchen package</h3><p class="small">For a full kitchen makeover</p><div class="amt">$4,034</div><span class="small">NETT</span>
<ul><li>20 ft laminated cabinet, soft-close hinges</li><li>10 ft quartz worktop, free sintered upgrade</li><li>Free hood, hob, sink and tap worth $1,288</li><li>No hidden costs, no minimum purchase</li></ul>
<a class="btn btn-f" href="packages.html#builder">Build your kitchen</a></article>
<article class="f"><h3>Resale renovation package</h3><p class="small" style="color:rgba(243,238,229,.7)">For resale homeowners</p><div class="amt">$22,888</div><span class="small">NETT, plus a free 55" PRISM TV</span>
<ul><li>Design consultation and space planning</li><li>Design proposal with 3D drawing</li><li>Project management with a detailed timeline</li><li>5 years warranty on workmanship, with after-sales service</li><li>Lifetime warranty on all BLUM mechanisms</li></ul>
<a class="btn btn-b" data-wa="Hi Supreme Houzz, I'd like to know more about the $22,888 resale package.">Ask about this package</a></article>
</div></div></section>

<section class="pad"><div class="wrap">
<h2 class="disp h-l split">How a renovation runs</h2>
<div class="steps">
<div><b>1</b><h3>Consultation</h3><p>We hear out your ideas and your budget, then plan the space.</p></div>
<div><b>2</b><h3>Proposal and 3D</h3><p>A design proposal with 3D drawings, so you see it before we build it.</p></div>
<div><b>3</b><h3>Build</h3><p>Project management with a detailed timeline and regular progress updates.</p></div>
<div><b>4</b><h3>Handover and aftercare</h3><p>Keys back, and a clear way to report anything that needs fixing.</p></div>
</div></div></section>

<section class="split2 dark">
<div class="im">${pic('living-leather', 'Living room with leather sofa', '', true).replace('<img', '<img data-par="8"')}</div>
<div class="tx"><h2 class="disp h-m split">Something not right after handover?</h2>
<p class="lead">Report a defect in a minute with a photo. You get a ticket number, your designer is told straight away, and you can see where it stands.</p>
<div><a class="btn btn-b" href="aftercare.html">Report a defect</a></div></div>
</section>

<section class="pad"><div class="wrap proof">
<div class="big"><b data-n="836">836</b><p class="lead">reviews on our Facebook page, 100% of them recommend Supreme Houzz.</p></div>
<div><p class="small" style="margin:0 0 6px">What homeowners mention most, from Hometrust's summary of 66 reviews</p>
<ul><li>Quick replies to messages and issues</li><li>Regular progress updates, so you don't have to chase</li><li>Designers who take your needs and budget into account</li></ul></div>
</div></section>
`);

// ---------------- PACKAGES ----------------
page('packages.html', 'Kitchen & Resale Renovation Packages | Supreme Houzz Design Singapore', 'Build your Supreme Houzz kitchen package online: $4,034 nett base, quartz or sintered worktop, add-ons, and send it to a designer on WhatsApp. Resale package $22,888 nett.', `
<section class="phead"><div class="wrap">
<h1 class="disp h-xl split">Packages</h1>
<p class="lead">Two packages with clear prices. Build your kitchen below and send it to a designer in one tap.</p>
</div></section>
<section class="pad" id="builder" style="padding-top:0"><div class="wrap tool">
<form class="panelx" id="kb">
<div class="fld"><span class="lb">Your home</span><div class="chips" data-g="home"><button type="button" aria-pressed="true">4-room HDB</button><button type="button">3-room HDB</button><button type="button">5-room HDB</button><button type="button">Executive / maisonette</button><button type="button">Condo</button></div></div>
<div class="fld"><span class="lb">New or resale</span><div class="chips" data-g="kind"><button type="button" aria-pressed="true">New home</button><button type="button">Resale</button></div></div>
<div class="fld"><span class="lb">Worktop</span><div class="chips" data-g="top"><button type="button" aria-pressed="true">Premium quartz</button><button type="button">Sintered slab (free upgrade)</button></div></div>
<div class="fld"><label for="len">Extra cabinet length</label><div class="rng"><input type="range" id="len" min="0" max="10" step="1" value="0"><output id="lenout">+0 ft</output></div></div>
<div class="fld adds"><span class="lb">Add-ons <span class="small">(sample prices, your designer confirms)</span></span>
<label><input type="checkbox" value="pantry" data-p="650">Tall pantry unit<em>+$650</em></label>
<label><input type="checkbox" value="led" data-p="220">Under-cabinet LED strip<em>+$220</em></label>
<label><input type="checkbox" value="glass" data-p="380">Glass display cabinet<em>+$380</em></label>
<label><input type="checkbox" value="island" data-p="1600">Island counter<em>+$1,600</em></label></div>
<div class="fld two"><div><label for="keys">Key collection</label><input type="date" id="keys"></div><div><label for="nm">Your name</label><input type="text" id="nm" placeholder="Optional" autocomplete="given-name"></div></div>
</form>
<aside class="recv" aria-live="polite">
<h3>Your kitchen</h3><div class="small" id="kmeta" style="color:rgba(243,238,229,.7)"></div>
<div class="tot" id="ktot">$4,034</div><div class="small" style="color:rgba(243,238,229,.7)">estimate, NETT</div>
<ul id="klist"></ul>
<a class="btn btn-b" id="ksend" style="width:100%;justify-content:center">Send to a designer on WhatsApp</a>
<button class="btn btn-o" type="button" id="kcopy" style="width:100%;justify-content:center;margin-top:10px">Copy summary</button>
<p class="fine">Base package and inclusions as advertised on our Facebook page. Add-on prices are samples for this demo; your designer quotes the final price after measuring.</p>
</aside></div></section>
<section class="pad dark"><div class="wrap">
<h2 class="disp h-l split">Resale package, $22,888 nett</h2>
<p class="lead" style="margin-top:24px">For resale homeowners, with a free 55" PRISM TV.</p>
<div class="cmp" style="grid-template-columns:1fr 1fr">
<article class="f" style="border:1px solid rgba(243,238,229,.16)"><h3>Professional services</h3><ul><li>Design consultation and space planning</li><li>Design proposal and 3D drawing</li><li>Project management and detailed timeline</li></ul></article>
<article class="f" style="border:1px solid rgba(243,238,229,.16)"><h3>Special bonuses</h3><ul><li>5 years warranty with after-sales service on workmanship</li><li>Lifetime warranty for all BLUM mechanisms</li><li>Free 55" PRISM TV</li></ul></article>
</div>
<a class="btn btn-b" style="margin-top:34px" data-wa="Hi Supreme Houzz, I'd like the full list for the $22,888 resale package.">Get the full list on WhatsApp</a>
</div></section>
`);

// ---------------- PROJECTS ----------------
page('projects.html', 'Renovation Projects in Singapore | Supreme Houzz Design', 'Homes by Supreme Houzz Design: HDB kitchens, living rooms, bedrooms and a commercial office, plus project budgets from $25,000 to $170,000.', `
<section class="phead"><div class="wrap">
<h1 class="disp h-xl split">Our homes</h1>
<p class="lead">Frames from the handover videos on our Instagram. Filter by room.</p>
<div class="filters" role="group" aria-label="Filter by room"><button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="kitchen">Kitchens</button><button aria-pressed="false" data-f="living">Living &amp; dining</button><button aria-pressed="false" data-f="bedroom">Bedrooms</button><button aria-pressed="false" data-f="bath">Bathrooms</button><button aria-pressed="false" data-f="office">Office</button></div>
<div class="gal">${rooms.map(r => `<figure data-t="${r[2]}">${pic(r[0], r[1])}<figcaption>${r[1]}</figcaption></figure>`).join('')}</div>
</div></section>
<section class="pad" style="background:var(--ivory-2)"><div class="wrap">
<h2 class="disp h-l split">What projects cost</h2>
<p class="lead rise" style="margin-top:24px">Three of our projects as listed on Hometrust, with the renovation cost.</p>
<table class="tbl rise"><thead><tr><th>Home</th><th>Type</th><th>Renovation cost</th></tr></thead><tbody>
<tr><td>632A Tampines North Drive</td><td>New 4-room HDB</td><td><b>$25,000</b></td></tr>
<tr><td>Blk 221 Choa Chu Kang Central</td><td>Resale Executive HDB</td><td><b>$50,000</b></td></tr>
<tr><td>17 Peck Hay Road</td><td>New condominium</td><td><b>$170,000</b></td></tr>
</tbody></table>
<a class="btn btn-f" style="margin-top:40px" data-wa="Hi Supreme Houzz, I'd like an estimate for my home.">Get an estimate for your home</a>
</div></section>
`);

// ---------------- ABOUT ----------------
page('about.html', 'About Supreme Houzz Design | Singapore Interior Design Since 2019', 'Supreme Houzz Design has designed Singapore homes since 2019. HDB licence HB-09-6240G, six design managers, 836 Facebook reviews.', `
<section class="phead"><div class="wrap">
<h1 class="disp h-xl split">Since 2019</h1>
<p class="lead">Tailor-made, elegant interior design that ensures a high-quality lifestyle for our clients. That is how we describe ourselves, and it's what we work to every day.</p>
</div></section>
<section class="split2">
<div class="im">${pic('living-marble', 'Living room by Supreme Houzz').replace('<img', '<img data-par="8"')}</div>
<div class="tx"><h2 class="disp h-m split">We listen first</h2>
<p class="lead">We don't hard sell. We listen, we understand, and we design. Homeowners on Hometrust most often mention quick replies, regular progress updates and designers who work to their budget.</p>
<div class="lic" style="display:flex;gap:30px;flex-wrap:wrap"><div><b class="disp" style="font-size:34px">HB-09-6240G</b><div class="small">HDB licence</div></div></div></div>
</section>
<section class="pad"><div class="wrap">
<h2 class="disp h-l split">Design managers</h2>
<p class="lead rise" style="margin-top:22px">The designers homeowners name in their Hometrust reviews.</p>
<div class="team">${['Cynthia Ho', 'Jeremy Tan', 'Bryan Lam', 'Ruben Tsang', 'Joel Tan', 'Lipsen Chow'].map(n => `<div><b>${n}</b><span>Design manager</span></div>`).join('')}</div>
</div></section>
`);

// ---------------- AFTERCARE ----------------
page('aftercare.html', 'Aftercare & Defect Reporting | Supreme Houzz Design', 'Report a defect after your Supreme Houzz renovation in one minute: get a ticket number, notify your designer, and track it.', `
<section class="phead"><div class="wrap">
<h1 class="disp h-xl split">Aftercare</h1>
<p class="lead">Something not right after handover? Tell us here. You get a ticket number right away and your designer is notified.</p>
</div></section>
<section class="pad" style="padding-top:0"><div class="wrap tool">
<form class="panelx" id="dd">
<div class="fld two"><div><label for="dn">Your name</label><input type="text" id="dn" autocomplete="name"></div><div><label for="du">Block and unit</label><input type="text" id="du" placeholder="e.g. Blk 632A #08-112"></div></div>
<div class="fld"><span class="lb">Where is it</span><div class="chips" data-g="room"><button type="button" aria-pressed="true">Kitchen</button><button type="button">Bathroom</button><button type="button">Bedroom</button><button type="button">Living</button><button type="button">Other</button></div></div>
<div class="fld"><span class="lb">What kind of issue</span><div class="chips" data-g="issue"><button type="button" aria-pressed="true">Cabinet or door</button><button type="button">Hinge or drawer</button><button type="button">Leak or water</button><button type="button">Tiles or flooring</button><button type="button">Electrical or lights</button><button type="button">Paint or wall</button></div></div>
<div class="fld"><span class="lb">How urgent</span><div class="chips" data-g="urg"><button type="button" aria-pressed="true">Can wait a few days</button><button type="button">Soon, it affects daily use</button><button type="button">Urgent, water or safety</button></div></div>
<div class="fld"><label for="dt">Describe it</label><textarea id="dt" placeholder="What happened and when you noticed it. You can send photos in the WhatsApp chat."></textarea></div>
</form>
<aside class="recv" aria-live="polite">
<div class="small" style="color:rgba(243,238,229,.7)">Your ticket</div><div class="ticket" id="tk">SH-0000</div>
<ol class="tl" id="tl"></ol>
<a class="btn btn-b" id="dsend" style="width:100%;justify-content:center">Send to aftercare on WhatsApp</a>
<p class="fine">Demo flow for this sample site. In the live version every ticket also goes into a tracker your team sees, with reminders until it's closed.</p>
</aside></div></section>
`);

// ---------------- CONTACT ----------------
page('contact.html', 'Contact Supreme Houzz Design | Book an Interior Design Consultation', 'Call or WhatsApp Supreme Houzz Design on +65 8822 6074, email admin@supremehouzz.sg, or visit us at 8 Burn Road #01-01, Singapore.', `
<section class="phead"><div class="wrap">
<h1 class="disp h-xl split">Come and see us</h1>
<p class="lead">Book a consultation and bring your floor plan. We'll talk through ideas, budget and timeline.</p>
<div class="addr">
<div><h3>Call or WhatsApp</h3><a href="tel:+6588226074">+65 8822 6074</a><br><a data-wa="Hi Supreme Houzz, I'd like to book a consultation.">Message on WhatsApp</a></div>
<div><h3>Email</h3><a href="mailto:admin@supremehouzz.sg">admin@supremehouzz.sg</a></div>
<div><h3>Visit</h3>8 Burn Road #01-01, Singapore<br><span class="small">Hometrust lists a showroom at 377 Balestier Road. Please confirm before visiting.</span></div>
</div>
<div class="map"><iframe title="Map to 8 Burn Road" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=8+Burn+Road+Singapore&output=embed"></iframe></div>
</div></section>
`);
console.log('built', nav.length, 'pages');
