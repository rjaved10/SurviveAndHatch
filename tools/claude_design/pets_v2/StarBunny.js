// META {"name":"Star Bunny","rarity":"Rare","egg":"Cosmic","anim":"Bunny","accent":"#ffe46a","bg":"#120e2a","cam":[5,3.4,-8.5],"look":[0,1.7,0.2]}
// ==== MODEL START
// STAR BUNNY v3 (Rare, Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby midnight-violet LOP bunny lying in a cosy
// loaf: a wide lower body + a narrower back block with a darker saddle sprinkled with pale constellation freckle
// blocks, a lavender chest + belly; big flat back feet, tucked front paws with pink toe pads. A big skull with a darker
// crown, a lavender muzzle + cheek puffs, a pink nose, buck teeth, wide flat eyes with the pupils tucked in, blush
// blocks. Long block lop ears fold over the crown and hang past its cheeks (lavender inside), each ending in a
// glowing gold block STAR; a glowing crescent moon on its forehead; a tiny block planet with a ring plate for a tail.
const FUR = S(0x5a46b8), FUR2 = S(0x3a2a80), LAV = S(0xc3b4ff), LAV2 = S(0xa896f0), INR = S(0xb48aff);
const PLAN = S(0xf2a54a), PLAN2 = S(0xd9822e), RING = S(0xffd88a), DOT = P(0xfff3c4);
const WHT = P(0xffffff), BLK = P(0x14102a), IRIS = P(0x2a1a5a), PINK = P(0xff9fc8), NOSE = P(0xff7ac0), BLSH = P(0xff8fd0);
const STAR = G(0xffe46a), MOON = G(0x8ff3ff);
// BODY: a loaf - lower body, back block, darker saddle, lavender chest + belly
put(root, box(2.6, 1.0, 3.0), FUR, [0, 0.75, 0.45]);
put(root, box(2.2, 0.72, 2.5), FUR, [0, 1.55, 0.55]);
put(root, box(1.7, 0.14, 2.0), FUR2, [0, 1.92, 0.6]);
put(root, box(2.0, 0.12, 2.5), LAV2, [0, 0.24, 0.4]);
put(root, box(1.5, 0.85, 0.1), LAV, [0, 0.82, -1.08]);
// constellation freckles (pale blocks) over the back
[[0.4, 1.0, 0.0], [-0.35, 1.0, 0.5], [0.15, 1.0, 1.2], [-0.6, 0.8, 1.6], [0.6, 0.8, 1.4]].forEach(([x, , z], i) => put(root, box(i % 2 ? 0.12 : 0.16, 0.05, i % 2 ? 0.12 : 0.16), DOT, [x, Math.abs(x) < 0.85 ? 2.0 : 1.94, z]));
[-1, 1].forEach((sd) => [[1.1, 0.0], [1.4, 0.9]].forEach(([y, z], i) => put(root, box(0.05, i ? 0.12 : 0.16, i ? 0.12 : 0.16), DOT, [sd * 1.13, y + 0.4, z])));
// TAIL: a tiny block planet with a ring plate, slowly turning
const tail = joint('Tail', [0, 1.45, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
put(tail, box(0.68, 0.68, 0.68), PLAN, [0, 1.45, 2.3]);
put(tail, box(0.72, 0.16, 0.72), PLAN2, [0, 1.6, 2.3]);
put(tail, box(1.1, 0.06, 1.1), RING, [0, 1.45, 2.3], [0.25, Math.PI / 4, 0]);
// LEGS: tucked front paws with pink toe pads + big flat hind feet sticking out at the sides
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.62, 0.42, -1.15], { type: 'leg', phase: sd });
  put(F, box(0.56, 0.42, 0.8), FUR, [sd * 0.62, 0.21, -1.15]);
  put(F, box(0.5, 0.2, 0.22), LAV, [sd * 0.62, 0.12, -1.6]);
  [-0.14, 0, 0.14].forEach((t) => put(F, box(0.08, 0.08, 0.04), PINK, [sd * 0.62 + t, 0.12, -1.73]));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.3, 1.19, 0.85], { type: 'leg', phase: -sd });
  put(B, box(0.5, 0.95, 1.15), FUR, [sd * 1.3, 0.72, 0.85]);
  put(B, box(0.06, 0.6, 0.8), FUR2, [sd * 1.58, 0.82, 0.85]);
  put(B, box(0.52, 0.22, 1.25), FUR2, [sd * 1.32, 0.11, 0.25]);
  put(B, box(0.46, 0.18, 0.28), LAV, [sd * 1.32, 0.1, -0.42]);
});
// HEAD (tilts): skull, chubby lower cheeks, narrower crown, darker crown cap + brow
const head = joint('Head', [0, 1.9, -0.9], { type: 'move', axis: [0, 0, 1], amp: 0.09, speed: 1.5 });
put(head, box(1.85, 1.45, 1.55), FUR, [0, 2.6, -1.45]);
put(head, box(2.15, 0.65, 1.3), FUR, [0, 2.15, -1.5]); // chubby cheeks
put(head, box(1.5, 0.3, 1.25), FUR, [0, 3.4, -1.4]); // crown
put(head, box(1.3, 0.12, 1.05), FUR2, [0, 3.58, -1.4]); // darker crown cap
put(head, box(1.9, 0.2, 0.3), FUR2, [0, 3.22, -2.1]); // brow
put(head, box(1.0, 0.5, 0.4), LAV, [0, 2.15, -2.36]); // muzzle
[-1, 1].forEach((sd) => put(head, box(0.42, 0.38, 0.22), LAV, [sd * 0.3, 2.1, -2.62])); // cheek puffs
put(head, box(0.26, 0.15, 0.1), NOSE, [0, 2.36, -2.6]);
put(head, box(0.05, 0.12, 0.05), BLK, [0, 2.22, -2.75]);
put(head, box(0.3, 0.05, 0.05), BLK, [0, 2.14, -2.75]);
put(head, box(0.22, 0.16, 0.12), WHT, [0, 1.86, -2.62]); // buck teeth
put(head, box(0.03, 0.16, 0.13), BLK, [0, 1.86, -2.63]);
[-1, 1].forEach((sd) => {
  put(head, box(0.58, 0.4, 0.06), WHT, [sd * 0.5, 2.78, -2.25]);
  put(head, box(0.28, 0.34, 0.06), IRIS, [sd * 0.38, 2.76, -2.28]);
  put(head, box(0.15, 0.2, 0.05), BLK, [sd * 0.35, 2.75, -2.31]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.43, 2.85, -2.33]);
  put(head, box(0.3, 0.12, 0.05), BLSH, [sd * 0.82, 2.3, -2.17]);
});
// the glowing crescent moon on its forehead (blocks bent round a C)
[100, 140, 180, 220, 260].forEach((d, i) => {
  const a = d * Math.PI / 180, r = 0.24, w = i === 0 || i === 4 ? 0.1 : 0.13;
  put(head, box(w, 0.16, 0.06), MOON, [0.04 + Math.cos(a) * r, 3.0 + Math.sin(a) * r, -2.26], [0, 0, a + Math.PI / 2]);
});
// LOP EARS: up off the crown, folding out, then hanging past the cheeks (lavender inside), a big glowing block
// star on each tip (they swing)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.75, 3.45, -1.25], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 2.0, phase: sd });
  put(e, box(0.5, 0.5, 0.55), FUR2, [sd * 0.6, 3.68, -1.25]);
  put(e, box(0.75, 0.38, 0.6), FUR2, [sd * 1.0, 3.82, -1.25], [0, 0, -sd * 0.35]);
  put(e, box(0.42, 1.75, 0.66), FUR2, [sd * 1.42, 2.82, -1.3], [0, 0, sd * 0.14]);
  put(e, box(0.24, 1.3, 0.05), INR, [sd * 1.4, 2.85, -1.645], [0, 0, sd * 0.14]);
  put(e, box(0.46, 0.3, 0.7), FUR, [sd * 1.56, 1.98, -1.3], [0, 0, sd * 0.14]);
  put(e, box(0.7, 0.22, 0.14), STAR, [sd * 1.6, 1.72, -1.7]);
  put(e, box(0.22, 0.7, 0.14), STAR, [sd * 1.6, 1.72, -1.7]);
  put(e, box(0.4, 0.4, 0.16), STAR, [sd * 1.6, 1.72, -1.68], [0, 0, Math.PI / 4]);
  put(e, box(0.08, 0.3, 0.3), STAR, [sd * 1.6, 1.82, -1.5]);
});
// ---- ITS OWN TRICKS
act('Star Hop', 1.5, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.05, t1: 1.3 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'bump', t0: 0.1, t1: 1.3 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'bump', t0: 0.1, t1: 1.3 },
]);
act('Moon Nod', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.8, t1: 1.8 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 1.8 },
]);
act('Ear Twirl', 1.6, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Sleepy Loaf', 2.4, [
  { p: 'body', k: 'lift', a: -0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.06, c: 'wave', f: 1, t0: 0.4, t1: 2.2 },
]);
// ==== MODEL END
