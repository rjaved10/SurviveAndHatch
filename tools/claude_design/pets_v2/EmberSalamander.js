// META {"name":"Ember Salamander","rarity":"Rare","egg":"Volcano","anim":"Fox","accent":"#ff8a1f","bg":"#2a1612","cam":[5.5,3.4,-9],"look":[0,1.4,0.4]}
// ==== MODEL START
// EMBER SALAMANDER v3 (Rare) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby charcoal-violet salamander: a low wide body
// (chest / middle / hips) with a darker back, a warm orange belly + bib, glowing lava spot slabs all over; a big
// wide head with a darker brow, an orange jaw, a wide happy smile line, wide flat eyes with ember irises and pink
// cheeks; sprawled block legs with three slope claws, and a thick stepped tail curling up. Rare flair: little
// living flames (stacked glow blocks) burning on its back and on the tip of its tail.
const CHAR = S(0x3c3656), CHAR2 = S(0x2c2742), CHAR3 = S(0x4d4670), BELLY = S(0xe07a3a), BELLY2 = S(0xc8642a), CLAW = S(0x6a4a5e);
const SPOT = G(0xff8a1f), FL1 = G(0xff6a12), FL2 = G(0xffd23a);
const WHT = P(0xffffff), BLK = P(0x1a1424), IRIS = P(0x8a1a12), CHK = P(0xff7f8f), MTH = P(0x1a1424);
const flameB = (parent, at, s) => { // a little living flame of stacked glow blocks: orange outer, yellow heart
  put(parent, box(0.55 * s, 0.45 * s, 0.55 * s), FL1, [at[0], at[1], at[2]]);
  put(parent, box(0.4 * s, 0.45 * s, 0.4 * s), FL1, [at[0], at[1] + 0.4 * s, at[2] + 0.05 * s], [0, 0.4, 0]);
  put(parent, box(0.24 * s, 0.4 * s, 0.24 * s), FL1, [at[0], at[1] + 0.78 * s, at[2] + 0.1 * s], [0, 0.8, 0]);
  put(parent, box(0.36 * s, 0.4 * s, 0.36 * s), FL2, [at[0], at[1] + 0.12 * s, at[2] - 0.16 * s]);
  put(parent, box(0.2 * s, 0.3 * s, 0.2 * s), FL2, [at[0], at[1] + 0.45 * s, at[2] - 0.14 * s], [0, 0.4, 0]);
  [-1, 1].forEach((k) => put(parent, box(0.18 * s, 0.32 * s, 0.18 * s), FL1, [at[0] + k * 0.3 * s, at[1] + 0.22 * s, at[2]], [0, 0, -k * 0.35]));
};
// BODY: chest, middle, hips, darker back, orange belly + bib, glowing lava spots
put(root, box(1.9, 1.15, 1.1), CHAR, [0, 1.3, -0.45]);
put(root, box(2.15, 1.3, 1.1), CHAR, [0, 1.35, 0.45]);
put(root, box(1.85, 1.1, 0.95), CHAR, [0, 1.3, 1.4]);
put(root, box(1.55, 0.16, 2.7), CHAR2, [0, 2.05, 0.45]); // darker back
put(root, box(1.6, 0.16, 2.6), BELLY, [0, 0.66, 0.45]); // belly
put(root, box(1.4, 0.75, 0.1), BELLY, [0, 1.15, -1.02]); // bib
put(root, box(1.42, 0.08, 0.12), BELLY2, [0, 1.15, -1.02]);
[[0.5, -0.3, 0.4], [-0.45, 0.15, 0.32], [0.4, 0.95, 0.3], [-0.5, 1.3, 0.36], [0.05, 0.6, 0.26]].forEach(([x, z, s]) => put(root, box(s, 0.06, s), SPOT, [x, 2.15, z], [0, 0.4, 0]));
[-1, 1].forEach((sd) => [[1.55, -0.3, 0.3], [1.2, 0.5, 0.34], [1.55, 1.3, 0.28]].forEach(([y, z, s]) => put(root, box(0.06, s, s), SPOT, [sd * (z > 0 && z < 1 ? 1.1 : 0.98), y, z])));
flameB(root, [0, 2.35, 1.0], 1.15);
// HEAD (nods): wide skull, darker brow, orange jaw, wide smile, wide flat eyes, cheeks
const head = joint('Head', [0, 1.55, -1.0], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.2 });
put(head, box(2.2, 1.3, 1.35), CHAR, [0, 2.0, -1.6]);
put(head, box(1.9, 0.3, 1.15), CHAR3, [0, 2.75, -1.5]); // crown
put(head, box(2.25, 0.2, 0.35), CHAR2, [0, 2.6, -2.15]); // brow
put(head, box(1.8, 0.62, 0.4), CHAR, [0, 1.62, -2.42]); // muzzle
put(head, box(1.5, 0.14, 0.38), CHAR3, [0, 1.98, -2.4]); // muzzle top step
put(head, box(1.9, 0.4, 1.4), BELLY, [0, 1.15, -1.85]); // jaw
put(head, box(1.6, 0.12, 0.1), BELLY2, [0, 1.36, -2.55]);
put(head, box(1.2, 0.06, 0.06), MTH, [0, 1.55, -2.63]); // wide smile
[-1, 1].forEach((sd) => {
  put(head, box(0.06, 0.2, 0.06), MTH, [sd * 0.63, 1.62, -2.63]); // smile corners turned up
  put(head, box(0.62, 0.42, 0.06), WHT, [sd * 0.55, 2.27, -2.3]);
  put(head, box(0.28, 0.34, 0.06), IRIS, [sd * 0.41, 2.25, -2.335]);
  put(head, box(0.14, 0.2, 0.05), BLK, [sd * 0.39, 2.24, -2.37]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.45, 2.34, -2.395]);
  put(head, box(0.3, 0.16, 0.05), CHK, [sd * 0.7, 1.75, -2.63]);
  put(head, box(0.08, 0.06, 0.06), MTH, [sd * 0.18, 2.02, -2.6]); // nostril
  put(head, box(0.06, 0.3, 0.3), SPOT, [sd * 1.12, 2.1, -1.3]);
  // gill frills: three stepped slabs fanning out behind the cheeks, glowing tips
  [[2.45, 0.5], [2.05, 0.1], [1.65, -0.3]].forEach(([y, rz]) => {
    put(head, box(0.5, 0.18, 0.22), CHAR3, [sd * 1.28, y, -1.05], [0, 0, sd * rz]);
    put(head, box(0.16, 0.16, 0.2), SPOT, [sd * 1.55, y + Math.sin(rz) * 0.25 * 1, -1.05], [0, 0, sd * rz]);
  });
});
[[0.45, -1.3, 0.3], [-0.4, -1.6, 0.24], [0.0, -1.0, 0.2]].forEach(([x, z, s]) => put(head, box(s, 0.06, s), SPOT, [x, 2.95, z], [0, 0.5, 0]));
// LEGS (sprawled, three slope claws)
[[-0.55, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 1.45, 1.4, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, box(0.8, 0.45, 0.55), CHAR, [sd * 1.45, 1.15, z]);
    put(L, box(0.5, 0.5, 0.5), CHAR3, [sd * 1.85, 1.0, z]);
    put(L, box(0.4, 0.8, 0.4), CHAR2, [sd * 1.9, 0.5, z]);
    put(L, box(0.62, 0.2, 0.62), CHAR2, [sd * 1.92, 0.1, z - 0.06]);
    put(L, box(0.06, 0.2, 0.2), SPOT, [sd * 2.11, 1.05, z]);
    [-1, 0, 1].forEach((c) => put(L, slope(0.12, 0.14, 0.26), CLAW, [sd * 1.92 + c * 0.2, 0.08, z - 0.48]));
  });
});
// TAIL (swishes): thick stepped blocks, curling up, burning at the tip
const tail = joint('Tail', [0, 1.3, 1.8], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
[[0, 1.25, 2.05, 1.05, 0.9, 0], [0, 1.12, 2.7, 0.85, 0.75, 0], [0.05, 1.12, 3.25, 0.68, 0.62, -0.2], [0.05, 1.38, 3.68, 0.56, 0.52, -0.7], [0, 1.78, 3.85, 0.48, 0.45, -1.2]].forEach(([x, y, z, s, d, rx], i) => {
  put(tail, box(s, s, d), CHAR, [x, y, z], [rx, 0, 0]);
  put(tail, box(s * 0.75, 0.1, d * 0.8), CHAR2, [x, y + s / 2 + 0.02, z], [rx, 0, 0]);
  if (i % 2 === 1) put(tail, box(s * 0.35, 0.06, s * 0.35), SPOT, [x, y + s / 2 + 0.08, z], [rx, 0, 0]);
});
flameB(tail, [0, 2.15, 3.9], 0.9);
// ---- ITS OWN TRICKS
act('Flame Flare', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 5, t0: 0.4, t1: 1.7 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 2.0 },
]);
act('Tail Chase', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Lava Wiggle', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
]);
act('Pounce', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.35, t1: 1.2 },
]);
// ==== MODEL END
