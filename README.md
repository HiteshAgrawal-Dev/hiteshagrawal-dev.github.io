# Hitesh Agrawal — Portfolio (v2)

Live: https://hiteshagrawal-dev.github.io/ (GitHub Pages, `main` branch par push karte hi update ho jaati hai)

Meri personal portfolio website. Naya design: neela (blue) + navy + halka pink, ek hi font (Archivo) jiska naam scroll aur load par chauda/patla hota hai.

## Isme kya hai
- **Hero:** bada naam + mere asli websites ke screenshots patton (cards) ki tarah bant-te hain. Mouse hilane par halka 3D tilt. Koi bhaari 3D model nahi, isliye turant load hota hai.
- **Work section:** scroll karte raho, left mein project ka naam bada hota hai aur right wale browser frame ke andar wahi website scroll hoti hai. Projects: Kyte, Big Blue Fiji, Lex Interface, Brainz@Work, MUN Nails, Zan Learning, Adeel, Porsche Lab, Velvet Crumbs, Avlune. Window par tap karne se asli site naye tab mein khulti hai.
- **How I build:** saaf likha hai ki main kya karta hoon (plan, likhna, test, launch) aur AI kya karta hai (code likhna).
- Services, kaam kaise hota hai (4 steps), FAQ, contact (WhatsApp, email, form jo WhatsApp mein message bana deta hai).

## Apni details / naya project kaise daalein
`config.js` kholo. Email, WhatsApp, availability aur projects ki list wahin hai.
Naye project ke screenshots:
1. `tools/capture.mjs` mein site ka naam + link daalo
2. `node tools/capture.mjs <naam>` chalao (Edge se lambi screenshot `raw/` mein aati hai)
3. Usse `img/s-<naam>.webp` (lambi) aur `img/c-<naam>.webp` (cover) banao

Photo abhi nahi hai (baad mein add karenge).

## Local chalana
`node .claude/serve.mjs . 4330` phir browser mein http://localhost:4330

## Test
`node tools/shots.mjs http://localhost:4330/ out 390 844 1 "0,w0.5,#contact"` — phone size ke screenshots leta hai.

## Security
- Saara code apna (`vendor/lenis.min.js` bhi yahin rakha hai), font bhi self-hosted
- Strict Content-Security-Policy (koi inline script/style nahi), no-referrer, koi tracker/cookie nahi
- Bahar ke saare links `noopener noreferrer`, config ka text HTML banne se pehle escape hota hai
