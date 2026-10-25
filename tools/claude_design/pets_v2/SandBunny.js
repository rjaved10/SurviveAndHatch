// META {"name":"Sand Bunny","rarity":"Common","egg":"Desert","anim":"Bunny","accent":"#ffb33a","bg":"#2a2014","cam":[5,3.6,-9.5],"look":[0,2.5,0]}
// ==== MODEL START
// SAND BUNNY v3 (Common) - BLOCK BUILT (BLOCK_GUIDE.md). A sandy-gold desert bunny sitting up: big hips + a chest,
// a cream belly bib, a skull with a darker brow and two dune stripes, a cream muzzle with a pink nose and buck
// teeth, wide flat eyes, very long stepped ears (pink insides, dark sand tips), a teal scarf with a fluttering end
// and a little glowing amber sun gem on the knot, big flat hind feet and a cream cotton tail.
const SAND = S(0xe6b866), SAND2 = S(0xcc9746), DUNE = S(0xa8702e), CRM = S(0xfcefd6), CRM2 = S(0xeedcb6);
const PINK = S(0xffa0b4), TEAL = S(0x2ab3a6), TEAL2 = S(0x1c8a80), SUN = G(0xffb33a);
const WHT = P(0xffffff), BLK = P(0x1a1208), DRK = P(0x6a4420), NOSE = P(0xff7a9a);
// BODY: big round-ish hips, a narrower chest, a darker back, a cream belly bib
put(root, box(1.75, 1.15, 1.55), SAND, [0, 0.72, 0.25]);
put(root, box(1.5, 0.35, 1.35), SAND, [0, 1.42, 0.2]);
put(root, box(1.4, 0.95, 1.15), SAND, [0, 1.95, 0.05]);
put(root, box(1.2, 1.6, 0.12), SAND2, [0, 1.35, 0.98]); // darker back
put(root, box(1.0, 1.55, 0.12), CRM, [0, 1.25, -0.6]); // belly bib
put(root, box(0.8, 0.1, 0.06), CRM2, [0, 0.9, -0.68]);
put(root, box(0.8, 0.1, 0.06), CRM2, [0, 1.35, -0.68]);
// SCARF: a band round the neck, a knot with the glowing sun gem, a fluttering end
put(root, box(1.5, 0.26, 1.25), TEAL, [0, 2.42, 0.02]);
put(root, box(1.54, 0.06, 1.29), TEAL2, [0, 2.32, 0.02]);
put(root, box(0.42, 0.36, 0.2), TEAL2, [0.35, 2.36, -0.66]);
put(root, box(0.24, 0.24, 0.08), SUN, [0.35, 2.38, -0.79], [0, 0, Math.PI / 4]);
put(root, box(0.3, 0.6, 0.1), TEAL, [0.55, 1.98, -0.68], [0, 0, -0.25]);
put(root, box(0.3, 0.12, 0.11), TEAL2, [0.62, 1.72, -0.69], [0, 0, -0.25]);
// HEAD (nods): skull, darker brow + dune stripes, cream muzzle, pink nose, buck teeth, cheeks
const head = joint('Head', [0, 2.5, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.2 });
put(head, box(1.65, 1.3, 1.4), SAND, [0, 3.15, -0.15]);
put(head, box(1.7, 0.22, 0.4), SAND2, [0, 3.7, -0.7]);
put(head, box(1.45, 0.14, 1.2), SAND2, [0, 3.84, -0.1]); // crown cap
put(head, box(0.12, 0.3, 0.06), DUNE, [-0.12, 3.62, -0.92]);
put(head, box(0.12, 0.3, 0.06), DUNE, [0.12, 3.62, -0.92]);
put(head, box(0.85, 0.48, 0.3), CRM, [0, 2.75, -0.98]); // muzzle
put(head, box(0.6, 0.3, 0.2), CRM, [0, 2.62, -1.15]);
put(head, box(0.26, 0.18, 0.1), NOSE, [0, 2.9, -1.17]);
put(head, box(0.5, 0.04, 0.05), DRK, [0, 2.6, -1.27]); // mouth line
put(head, box(0.1, 0.16, 0.05), WHT, [-0.06, 2.5, -1.26]); // buck teeth
put(head, box(0.1, 0.16, 0.05), WHT, [0.06, 2.5, -1.26]);
put(head, box(0.95, 0.2, 0.9), CRM2, [0, 2.48, -0.6]); // chin
[-1, 1].forEach((sd) => {
  put(head, box(0.32, 0.42, 0.5), CRM, [sd * 0.72, 2.75, -0.75]); // cheeks
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.43, 3.25, -0.88]);
  put(head, box(0.22, 0.26, 0.06), BLK, [sd * 0.31, 3.23, -0.915]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.35, 3.3, -0.95]);
  [0.05, -0.05].forEach((dy, i) => put(head, box(0.22, 0.03, 0.03), DRK, [sd * 0.62, 2.82 + dy, -1.03], [0, 0, sd * (i ? 0.2 : -0.2)])); // whiskers
});
// EARS (long, stepped, they flop a little)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.42, 3.85, -0.2], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.4, phase: sd });
  const x = sd * 0.48;
  put(e, box(0.5, 0.55, 0.32), SAND, [x, 4.05, -0.2]);
  put(e, box(0.5, 0.95, 0.3), SAND, [x + sd * 0.04, 4.75, -0.2]);
  put(e, box(0.44, 0.55, 0.28), DUNE, [x + sd * 0.07, 5.45, -0.2]);
  put(e, box(0.28, 1.35, 0.05), PINK, [x + sd * 0.03, 4.65, -0.37]); // pink inside
});
// FRONT PAWS (little, tucked at the chest) + BIG HIND FEET
[-1, 1].forEach((sd) => {
  const F = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.42, 1.15, -0.72], { type: 'leg', phase: sd });
  put(F, box(0.36, 1.0, 0.36), SAND2, [sd * 0.42, 0.65, -0.72]);
  put(F, box(0.42, 0.2, 0.5), CRM, [sd * 0.42, 0.1, -0.82]);
  [-0.08, 0.08].forEach((dx) => put(F, box(0.03, 0.1, 0.04), DRK, [sd * 0.42 + dx, 0.11, -1.06]));
  const B = joint('LegB' + (sd < 0 ? 'N' : 'P'), [sd * 0.88, 1.17, 0.35], { type: 'leg', phase: -sd });
  put(B, box(0.5, 0.95, 1.05), SAND, [sd * 0.88, 0.7, 0.35]);
  put(B, box(0.06, 0.6, 0.7), SAND2, [sd * 1.15, 0.75, 0.35]);
  put(B, box(0.48, 0.24, 1.2), CRM, [sd * 0.9, 0.12, -0.1]);
  [-0.1, 0.1].forEach((dx) => put(B, box(0.03, 0.12, 0.04), DRK, [sd * 0.9 + dx, 0.13, -0.71]));
});
// COTTON TAIL
const tail = joint('Tail', [0, 1.0, 1.0], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 5 });
put(tail, box(0.55, 0.55, 0.4), CRM, [0, 1.0, 1.15]);
put(tail, box(0.38, 0.38, 0.2), CRM2, [0, 1.0, 1.4]);
// ---- ITS OWN TRICKS
act('Binky', 1.2, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.1, t1: 0.8 },
]);
act('Ear Twitch', 1.4, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'bump', t0: 0.4, t1: 0.8 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.8, t1: 1.4 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.8, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.4, t0: 0, t1: 1.4 },
]);
act('Dune Dig', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 5, t0: 0.2, t1: 1.6 },
]);
act('Sun Stretch', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 1.9 },
]);
// ==== MODEL END
