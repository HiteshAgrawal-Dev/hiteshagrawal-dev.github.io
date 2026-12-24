// Kamre ka hisaab: kitne desk aayenge, kahan rakhe jayenge. Sab meter mein.
export const DESK = [1.2, .7], CHAIR_ZONE = .9, AISLE = .9, BLOCK = 2 * DESK[1] + 2 * CHAIR_ZONE;
export function plan(o) {
  const { w, l, people, meet, boss, rec, store } = o, items = [], add = (t, x, z, r = 0, zone = 'team') => items.push({ t, x, z, r, zone });
  const front = rec ? 2.7 : 1.2, wall = store ? .5 : 0; let back = wall; const L = -w / 2, B = -l / 2, need = [];
  // peeche ki patti: meeting table aur manager ka desk
  const both = meet && boss, side = both && w >= 6.9;
  if (meet || boss) back += both && !side ? 6 : 3.1;
  const miss = l - front - back < CHAIR_ZONE + DESK[1] - .001;
  if (meet) { const x = L + 1.9, z = B + wall + 1.5; add('meet', x, z, 0, 'meet'); for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1; add('visitor', x + (i % 3 - 1) * .74, z + s * .88, s < 0 ? 0 : Math.PI, 'meet'); } }
  if (boss) { const x = side ? L + 5.3 : L + 1.7, z = B + wall + (both && !side ? 4.4 : 1.55); add('exec', x, z, 0, 'boss'); add('chair', x, z - .82, 0, 'boss'); add('visitor', x - .38, z + .86, Math.PI, 'boss'); add('visitor', x + .38, z + .86, Math.PI, 'boss'); }
  if (rec) { const x = L + 1.35, z = l / 2 - 1.55; add('rec', x, z, 0, 'rec'); add('chair', x, z - .62, 0, 'rec'); }
  if (store) { const n = Math.min(Math.max(1, Math.ceil(people / 6)), Math.floor((w - .4) / .84)); for (let i = 0; i < n; i++) add('shelf', L + .62 + i * .84, B + .23, 0, 'store'); }
  // desk ki jagah
  const cols = []; let x = L + .08, run = 0; while (x + DESK[0] <= w / 2 - AISLE + .001) { cols.push(x + DESK[0] / 2); x += DESK[0]; if (++run === 6) { x += AISLE; run = 0; } }
  const seats = []; let z = B + back, room = l / 2 - front - z;
  while (room >= BLOCK - .001) { const c = z + BLOCK / 2; for (const s of [-1, 1]) for (const cx of cols) seats.push([cx, c + s * DESK[1] / 2, s]); z += BLOCK; room -= BLOCK; }
  if (room >= CHAIR_ZONE + DESK[1] - .001) for (const cx of cols) seats.push([cx, z + CHAIR_ZONE + DESK[1] / 2, -1]);
  const cap = miss ? 0 : seats.length, n = Math.min(people, cap);
  for (let i = 0; i < n; i++) { const [cx, cz, s] = seats[i]; add('desk', cx, cz, s < 0 ? 0 : Math.PI); add('chair', cx, cz + s * .56, s < 0 ? 0 : Math.PI); }
  return { items, cap, seated: n, front, back };
}
// kamra chhota ho to kitna lamba chahiye
export function better(o) { for (let l = o.l; l <= 24; l += .5) if (plan({ ...o, l }).cap >= o.people) return { w: o.w, l }; for (let w = o.w; w <= 20; w += .5) for (let l = o.l; l <= 24; l += .5) if (plan({ ...o, w, l }).cap >= o.people) return { w, l }; return null; }
