// ================= Settings: yahan apni details badlo =================
window.CONFIG = {
  name: "Hitesh Agrawal",
  role: "Websites, 3D & AI for brands",
  email: "linklabs.studio@gmail.com",      // apna personal email daalna ho to yahan badlo
  whatsapp: "",                             // e.g. "919876543210" (country code ke saath, + ke bina). Khaali = WhatsApp button chhupa rahega
  availability: "Booking new projects for December 2026",
  timezone: "Asia/Kolkata",

  // Selected work: the 3D laptop shows these, one by one, as you scroll
  work: [
    { id: "velvet", name: "Velvet Crumbs", kind: "B2B bakery brand · Hong Kong & Macau", url: "https://timely-elf-a1ca9e.netlify.app",
      line: "An editorial site for a premium viennoiserie supplier: collections, partner enquiries and a calm, luxury feel built for chefs.",
      tags: ["Editorial", "B2B", "Animation"], img: "img/velvet.webp", phone: null, accent: "#C9A86A" },
    { id: "roamie", name: "Roamie", kind: "AI travel planner", url: "https://roamie-three.vercel.app",
      line: "An AI product that plans complete trips across flights, trains and cruises, with a cinematic video landing page.",
      tags: ["AI product", "Web app", "Video"], img: "img/roamie.webp", phone: null, accent: "#FF6B35" },
    { id: "avlune", name: "Avlune", kind: "D2C fashion store", url: "https://avlune-fashion-store.netlify.app",
      line: "A moody storefront with a styling studio, so shoppers can style a look before they buy.",
      tags: ["E-commerce", "D2C", "Styling studio"], img: "img/avlune.webp", phone: null, accent: "#B9A2F2" },
    { id: "zentr", name: "Zentr", kind: "SaaS for Instagram sellers", url: "https://zentr.onrender.com",
      line: "Orders, not DMs: a structured catalog, instant checkout and real-time tracking in one link.",
      tags: ["SaaS", "Dashboard", "Checkout"], img: "img/zentr.webp", phone: null, accent: "#2DD4BF", note: "Free server, may take ~30s to wake up" },
    { id: "watch", name: "Luxury watch retailer", kind: "Concept · Dubai", url: "",
      line: "A 3D skeleton watch that comes apart layer by layer as you scroll, explaining a 60-point authentication. Plus a 10x loupe, true-size view and Arabic.",
      tags: ["3D / WebGL", "Concept", "Arabic"], img: "img/watch.webp", phone: "img/p-watch.webp", accent: "#E7CF9C", note: "Private concept, preview on request" },
    { id: "parch", name: "P-ARCH", kind: "Architecture studio", url: "https://p-arch-sigma.vercel.app",
      line: "A live 3D carousel of residential, salon, gym and tower projects.",
      tags: ["3D / WebGL", "React"], img: "img/parch.webp", phone: null, accent: "#E07A5F" }
  ],

  // Built for real small businesses abroad (sample sites with one special feature each)
  demos: [
    { name: "MUN Nail & Beauty Spa", place: "Limerick, Ireland", url: "https://mun-nails-limerick.netlify.app", img: "img/p-mun.webp",
      feature: "Try your nails before you book", what: "The same real hand in 16 looks. Scroll paints the nails; tap a look and send it to the salon on WhatsApp." },
    { name: "C'est la Vie", place: "Galway, Ireland", url: "https://cestlavie-galway.netlify.app", img: "img/p-cestlavie.webp",
      feature: "Say it like a local", what: "Tap a pastry to hear its French name, then reserve croissants for a time slot over WhatsApp." },
    { name: "Brainz@Work", place: "Singapore", url: "https://brainzatwork-sg.netlify.app", img: "img/p-brainz.webp",
      feature: "F9 to A1, on scroll", what: "A tuition centre site where the grade climbs as you scroll, with a live class scoreboard." },
    { name: "You Knead Me", place: "Singapore", url: "https://youkneadme-sg.netlify.app", img: "img/p-youkneadme.webp",
      feature: "Pick your sourness", what: "A home bakery where a slider changes the loaf, plus a bread club sign-up." },
    { name: "Zan Learning Studio", place: "Singapore", url: "https://zanlearningstudio.netlify.app", img: "img/p-zan.webp",
      feature: "Grade goal ladder", what: "Parents set the current and goal grade and see real review stories that match." }
  ]
};
