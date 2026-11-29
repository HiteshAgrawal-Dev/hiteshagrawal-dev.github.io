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
    { id: "lex", name: "Lex Interface", kind: "Law firm, India", url: "https://lex-website-tawny.vercel.app", frames: 4,
      line: "A calm, confident site for a new-generation Indian law firm, with practice areas, the team and a simple way to reach them.",
      tags: ["Legal", "Corporate", "Responsive"] },
    { id: "adeel", name: "Adeel", kind: "Property advisor, Dubai", url: "https://adeel-property-preview.vercel.app", frames: 6,
      line: "A personal site concept for a Dubai property advisor. Buyers build a short property brief and compare off-plan, ready and commercial options.",
      tags: ["Real estate", "Lead capture", "Video"], note: "Concept" },
    { id: "porsche", name: "Porsche Lab", kind: "Interactive history", url: "https://everymatrix-porchelab.netlify.app", frames: 6,
      line: "The story of Porsche told as you scroll, from the first sketches to cars you can turn around in 3D.",
      tags: ["3D", "Storytelling", "Animation"], note: "Fan concept, not affiliated with Porsche" },
    { id: "velvet", name: "Velvet Crumbs", kind: "B2B bakery, Hong Kong and Macau", url: "https://timely-elf-a1ca9e.netlify.app", frames: 2,
      line: "An editorial site for a premium viennoiserie supplier, with collections and partner enquiries written for chefs and hotels.",
      tags: ["Editorial", "B2B", "Animation"], team: true },
    { id: "roamie", name: "Roamie", kind: "AI travel planner", url: "https://roamie-three.vercel.app", frames: 1,
      line: "An AI product that plans complete trips across flights, trains and cruises, with a cinematic video landing page.",
      tags: ["AI product", "Web app", "Video"], team: true },
    { id: "avlune", name: "Avlune", kind: "Fashion store", url: "https://avlune-fashion-store.netlify.app", frames: 5,
      line: "A moody storefront with a styling studio, so shoppers can put a look together before they buy.",
      tags: ["E-commerce", "D2C", "Styling studio"], team: true },
    { id: "parch", name: "P-ARCH", kind: "Architecture studio", url: "https://p-arch-sigma.vercel.app", frames: 1,
      line: "A live 3D carousel of villas, salons, gyms and towers that visitors can spin through.",
      tags: ["3D", "React", "Portfolio"], team: true }
  ]
};
