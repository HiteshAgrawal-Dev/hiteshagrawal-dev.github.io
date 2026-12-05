// ================= Settings: yahan apni details badlo =================
// Naya project add karna ho: work list mein ek aur { } block copy karke badlo.
// img/s-<id>.webp = lambi screenshot (960px chaudi), frames = usme kitni screen-height hain.
// img/c-<id>.webp = upar wali photo (hero deck ke liye).
window.CONFIG = {
  name: "Hitesh Agrawal",
  email: "linklabs.studio@gmail.com",       // apna personal email ho to yahan badlo
  whatsapp: "917900440221",                  // country code ke saath, + ke bina
  availability: "Taking new projects for December 2026",
  timezone: "Asia/Kolkata",
  team: { name: "LinkLabs", url: "https://linklabweb.vercel.app" },

  work: [
    { id: "kyte", name: "Kyte", kind: "Fintech app, United States", url: "https://kytepayments.com", frames: 4,
      line: "Every credit card, one due date. I designed and built the site end to end for a US team, from the first sketch to the backend.",
      tags: ["Design", "Frontend", "Backend"] },
    { id: "aparima", name: "Big Blue Fiji", kind: "Catamaran charters, Fiji", url: "https://hiteshagrawal-dev.github.io/aparima/", frames: 6,
      line: "A charter site where guests plan their own island route on a live map, check the best days to sail and ask the skipper before they book.",
      tags: ["Trip planner", "Interactive map", "Travel"], note: "Concept" },
    { id: "lex", name: "Lex Interface", kind: "Law firm, India", url: "https://lex-website-tawny.vercel.app", frames: 4,
      line: "A calm, confident site for a new-generation Indian law firm, with practice areas, the team and a simple way to reach them.",
      tags: ["Legal", "Corporate", "Responsive"] },
    { id: "brainz", name: "Brainz@Work", kind: "Maths tuition, Singapore", url: "https://brainzatwork-sg.netlify.app", frames: 6,
      line: "A tutor's site built around one promise, F9 to A1. Parents check their child's O-Level grades on a scoreboard and book a call on WhatsApp.",
      tags: ["Education", "Lead capture", "WhatsApp"], note: "Concept demo" },
    { id: "mun", name: "MUN Nail and Beauty", kind: "Nail salon, Ireland", url: "https://mun-nails-limerick.netlify.app", frames: 6,
      line: "Clients try nail colours on a hand as they scroll, then book the look they picked straight on WhatsApp.",
      tags: ["Beauty", "Try-on", "Booking"], note: "Concept demo" },
    { id: "zan", name: "Zan Learning Studio", kind: "Tuition centre, Singapore", url: "https://zanlearningstudio.netlify.app", frames: 6,
      line: "A tuition site where parents set their child's goal grade, read real results and find the right class in under a minute.",
      tags: ["Education", "Parents", "Google reviews"], note: "Concept demo" },
    { id: "adeel", name: "Adeel", kind: "Property advisor, Dubai", url: "https://adeel-property-preview.vercel.app", frames: 6,
      line: "A personal site concept for a Dubai property advisor. Buyers build a short property brief and compare off-plan, ready and commercial options.",
      tags: ["Real estate", "Lead capture", "Video"], note: "Concept" },
    { id: "porsche", name: "Porsche Lab", kind: "Interactive history", url: "https://everymatrix-porchelab.netlify.app", frames: 6,
      line: "The story of Porsche told as you scroll, from the first sketches to cars you can turn around in 3D.",
      tags: ["3D", "Storytelling", "Animation"], note: "Fan concept, not affiliated with Porsche" },
    { id: "velvet", name: "Velvet Crumbs", kind: "B2B bakery, Hong Kong and Macau", url: "https://timely-elf-a1ca9e.netlify.app", frames: 2,
      line: "An editorial site for a premium viennoiserie supplier, with collections and partner enquiries written for chefs and hotels.",
      tags: ["Editorial", "B2B", "Animation"], team: true },
    { id: "avlune", name: "Avlune", kind: "Fashion store", url: "https://avlune-fashion-store.netlify.app", frames: 5,
      line: "A moody storefront with a styling studio, so shoppers can put a look together before they buy.",
      tags: ["E-commerce", "D2C", "Styling studio"], team: true }
  ]
};
