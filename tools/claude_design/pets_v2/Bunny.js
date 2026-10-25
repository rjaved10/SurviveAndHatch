// META {"name":"Bunny","rarity":"Rare","egg":"Meadow","anim":"Bunny","accent":"#ffd84a","bg":"#18241a","cam":[5,4.0,-9.5],"look":[0,2.8,0]}
// ==== MODEL START
// BUNNY v3 (Rare) - BLOCK BUILT (BLOCK_GUIDE.md). A honey-tan bunny sitting up tall: hips / chest / neck blocks with
// a darker back, a cream belly; a big head with a darker crown cap, cream cheek puffs, a pink nose, buck teeth, wide
// flat brown eyes, rosy cheeks + whiskers; tall stepped ears leaning out with pink insides and darker tips; big hind
// feet with toe beans; a stepped cotton tail. Theme: a DAISY CROWN (block vine ring + daisies with glowing gold
// centres) and a glowing four-leaf clover charm on a pink ribbon collar.
const FUR = S(0xd9954f), FUR2 = S(0xb8743a), FUR3 = S(0x9a5e2c), CRM = S(0xfbe6c8), CRM2 = S(0xecd0a6);
const VINE = S(0x4f9a3a), RIB = S(0xe8506a), RIB2 = S(0xc23a54), PETAL = S(0xfff8ee);
const WHT = P(0xffffff), BLK = P(0x140c08), IRIS = P(0x3a2414), PINK = P(0xff9fb4), NOSE = P(0xff6f8f), DRK = P(0x7a3a2a), EARIN = P(0xffa8bc);
const GOLD = G(0xffd84a), CLOVER = G(0x7dff6a);
// BODY: sitting up - hips, chest, neck; a darker back, a cream belly
put(root, box(1.9, 1.3, 1.7), FUR, [0, 1.0, 0.45]);
put(root, box(1.6, 1.1, 1.3), FUR, [0, 2.0, 0.1]);
put(root, box(1.2, 0.5, 1.0), FUR, [0, 2.65, -0.15]);
put(root, box(1.5, 1.5, 0.12), FUR2, [0, 1.35, 1.33]);
put(root, box(1.3, 0.9, 0.12), FUR2, [0, 2.1, 0.79]);
put(root, box(1.1, 1.0, 0.1), CRM, [0, 2.0, -0.6]);
put(root, box(1.25, 0.85, 0.1), CRM, [0, 1.0, -0.45]);
// TAIL: a stepped cotton block
const tail = joint('Tail', [0, 1.1, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 4 });
put(tail, box(0.75, 0.75, 0.5), CRM, [0, 1.15, 1.55]);
put(tail, box(0.5, 0.5, 0.25), CRM2, [0, 1.2, 1.88]);
// HIND LEGS: big haunches + long flat feet with toe beans
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.05, 1.4, 0.65], { type: 'leg', phase: sd });
  put(L, box(0.6, 1.05, 1.15), FUR, [sd * 1.05, 0.8, 0.55]);
  put(L, box(0.62, 0.5, 0.7), FUR2, [sd * 1.06, 1.15, 0.65]); // darker top of the haunch
  put(L, box(0.5, 0.26, 1.3), FUR, [sd * 1.0, 0.13, 0.05]);
  put(L, box(0.52, 0.22, 0.32), CRM2, [sd * 1.0, 0.12, -0.7]);
  [-1, 0, 1].forEach((t) => put(L, box(0.1, 0.08, 0.04), PINK, [sd * 1.0 + t * 0.15, 0.12, -0.88]));
});
// FRONT PAWS: little arms down in front of the belly
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.5, 1.52, -0.82], { type: 'leg', phase: -sd });
  put(L, box(0.42, 1.15, 0.42), FUR, [sd * 0.5, 0.95, -0.82]);
  put(L, box(0.5, 0.28, 0.6), CRM2, [sd * 0.5, 0.14, -0.92]);
  [-1, 0, 1].forEach((t) => put(L, box(0.09, 0.08, 0.04), PINK, [sd * 0.5 + t * 0.14, 0.12, -1.23]));
});
// COLLAR: a pink ribbon, a bow and a glowing four-leaf clover charm
put(root, box(1.3, 0.22, 1.1), RIB, [0, 2.62, -0.15]);
[-1, 1].forEach((sd) => put(root, box(0.3, 0.2, 0.08), RIB2, [sd * 0.2, 2.6, -0.74], [0, 0, sd * 0.45]));
put(root, box(0.04, 0.3, 0.04), RIB2, [0, 2.4, -0.72]);
[[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([dx, dy]) => put(root, box(0.18, 0.18, 0.06), CLOVER, [dx * 0.12, 2.1 + dy * 0.12, -0.72], [0, 0, Math.PI / 4]));
// HEAD (tilts)
const head = joint('Head', [0, 2.75, -0.3], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.8 });
put(head, box(1.9, 1.4, 1.5), FUR, [0, 3.5, -0.5]);
put(head, box(1.6, 0.18, 1.3), FUR2, [0, 4.25, -0.45]); // crown cap
put(head, box(1.94, 0.2, 0.3), FUR2, [0, 3.98, -1.1]); // brow
[-1, 1].forEach((sd) => put(head, box(0.5, 0.5, 0.4), CRM, [sd * 0.24, 3.05, -1.42])); // cheek puffs
put(head, box(0.32, 0.2, 0.14), NOSE, [0, 3.3, -1.66]);
put(head, box(0.07, 0.07, 0.04), WHT, [0.06, 3.35, -1.74]);
put(head, box(0.04, 0.2, 0.05), DRK, [0, 3.1, -1.645]);
[-1, 1].forEach((sd) => put(head, box(0.13, 0.2, 0.06), WHT, [sd * 0.075, 2.72, -1.58])); // buck teeth
[-1, 1].forEach((sd) => {
  put(head, box(0.52, 0.36, 0.06), WHT, [sd * 0.48, 3.62, -1.28]);
  put(head, box(0.26, 0.3, 0.06), IRIS, [sd * 0.37, 3.6, -1.315]);
  put(head, box(0.13, 0.16, 0.05), BLK, [sd * 0.35, 3.59, -1.345]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.41, 3.68, -1.37]);
  put(head, box(0.26, 0.12, 0.05), PINK, [sd * 0.74, 3.18, -1.28]); // cheeks
  [3.0, 3.12].forEach((y) => put(head, box(0.5, 0.03, 0.03), DRK, [sd * 0.68, y, -1.5])); // whiskers
});
// EARS: tall stepped blocks leaning out, pink insides, darker tips (they twitch)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.42, 4.2, -0.5], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 2.6, phase: sd });
  const xo = (y) => sd * (0.5 + (y - 4.5) * 0.12);
  put(e, box(0.52, 0.6, 0.32), FUR, [xo(4.5), 4.5, -0.5], [0, 0, -sd * 0.12]);
  put(e, box(0.48, 0.8, 0.28), FUR, [xo(5.15), 5.15, -0.5], [0, 0, -sd * 0.12]);
  put(e, box(0.4, 0.5, 0.26), FUR, [xo(5.75), 5.75, -0.5], [0, 0, -sd * 0.12]);
  put(e, box(0.34, 0.22, 0.24), FUR3, [xo(6.08), 6.08, -0.5], [0, 0, -sd * 0.12]);
  put(e, box(0.26, 1.4, 0.05), EARIN, [xo(5.25), 5.25, -0.665], [0, 0, -sd * 0.12]);
});
// DAISY CROWN: a block vine ring round the head + daisies with glowing gold centres
put(head, box(2.0, 0.14, 0.14), VINE, [0, 4.15, -1.3]);
put(head, box(2.0, 0.14, 0.14), VINE, [0, 4.15, 0.3]);
[-1, 1].forEach((sd) => put(head, box(0.14, 0.14, 1.74), VINE, [sd * 1.0, 4.15, -0.5]));
const daisy = (at, ry, r) => {
  put(head, box(r * 2.4, r * 0.7, 0.06), PETAL, at, [0, ry, 0]);
  put(head, box(r * 0.7, r * 2.4, 0.06), PETAL, at, [0, ry, 0]);
  put(head, box(r * 1.9, r * 0.6, 0.05), PETAL, at, [0, ry, Math.PI / 4]);
  put(head, box(r * 1.9, r * 0.6, 0.05), PETAL, at, [0, ry, -Math.PI / 4]);
  const dx = Math.sin(ry) * -0.05, dz = Math.cos(ry) * -0.05;
  put(head, box(r * 0.8, r * 0.8, 0.1), GOLD, [at[0] + dx, at[1], at[2] + dz], [0, ry, 0]);
};
daisy([0, 4.22, -1.4], 0, 0.22);
[-1, 1].forEach((sd) => {
  daisy([sd * 0.62, 4.2, -1.4], 0, 0.16);
  daisy([sd * 1.1, 4.2, -0.75], sd * -Math.PI / 2, 0.16);
  daisy([sd * 1.1, 4.2, -0.05], sd * -Math.PI / 2, 0.15);
  put(head, box(0.24, 0.05, 0.12), VINE, [sd * 1.12, 4.04, -0.4], [0, 0, sd * 0.4]); // leaves
});
daisy([0, 4.2, 0.4], Math.PI, 0.16);
// ---- ITS OWN TRICKS
act('Binky', 1.4, [
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 1, t0: 0.1, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'bump', t0: 0.2, t1: 1.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.15, t1: 0.9 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.15, t1: 0.9 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
]);
act('Flower Sniff', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.05, c: 'wave', f: 7, t0: 0.3, t1: 1.7 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0.2, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'hold', t0: 0.2, t1: 1.8 },
]);
act('Foot Thump', 1.6, [
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 3, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.4 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.4 },
]);
act('Ear Flop', 1.8, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.5, t0: 0.2, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
