// META {"name":"Vine Monkey","rarity":"Legendary","egg":"Jungle","anim":"Bear","accent":"#ff4fd0","bg":"#0e1a0c","cam":[7,5,-12],"look":[0,3.1,0]}
// ==== MODEL START
// VINE MONKEY v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A lean, long-armed jungle lord walking on its
// knuckles: a front-high block torso of bark-brown fur (darker back, tan bare chest), a mossy mantle with moss
// tufts, living vine bars wrapping its body and arms with leaf slabs and glowing pink block flowers, stepped bark
// pauldrons with gold studs, a gold torc with a glowing lime gem, gold bracers. A layered head: heavy darker brow,
// tan face mask + muzzle, sharp glowing lime eyes sunk under the brow, slope fangs, a stern mouth; a crown wreath
// of leaf slabs on a gold band with a big glowing bloom on top. Its extra feature: a long stepped prehensile TAIL
// curling up and over, swinging a glowing seed lantern in a gold cage.
const FUR = S(0x6b4a2a), FUR2 = S(0x4e341c), FUR3 = S(0x82603a), SKIN = S(0xd8a070), SKIN2 = S(0xb88050);
const MOSS = S(0x4f8a2a), MOSS2 = S(0x3a6a1e), VINE = S(0x2f6a24), LEAF = S(0x58b03a), LEAF2 = S(0x3f9028), BARK = S(0x5a3a22), BARK2 = S(0x3e2716);
const GOLD = S(0xf0b83a), GOLD2 = S(0xc88a1e), DARK = P(0x120a06), FANG = P(0xf6efe0);
const PINK = G(0xff4fd0), PINK2 = G(0xff9ae6), AMB = G(0xffb03a), LIME = G(0xb8ff4a);
const flowerB = (parent, at, s, face) => { // four glowing petal blocks round a glowing amber core, facing -Z or +-X
  const off = (d1, d2) => (face === 'z' ? [at[0] + d1, at[1] + d2, at[2]] : [at[0], at[1] + d2, at[2] + d1]);
  [[0.15, 0], [-0.15, 0], [0, 0.15], [0, -0.15]].forEach(([a, b], i) => put(parent, face === 'z' ? box(0.2 * s, 0.2 * s, 0.06) : box(0.06, 0.2 * s, 0.2 * s), i < 2 ? PINK : PINK2, off(a * s, b * s), face === 'z' ? [0, 0, Math.PI / 4] : [Math.PI / 4, 0, 0]));
  put(parent, box(0.14 * s, 0.14 * s, 0.14 * s), AMB, off(0, 0));
};
// ---- BODY: front-high torso, darker back, bare chest, mossy mantle
put(root, box(2.35, 1.7, 1.55), FUR, [0, 3.6, -0.55]); // chest + shoulders
put(root, box(1.95, 1.45, 1.3), FUR, [0, 3.1, 0.45], [-0.3, 0, 0]);
put(root, box(1.8, 1.35, 1.1), FUR, [0, 2.65, 1.3]); // hips
put(root, box(1.5, 0.15, 1.9), FUR2, [0, 3.75, 0.8], [-0.3, 0, 0]); // darker back
put(root, box(1.35, 1.15, 0.12), SKIN2, [0, 3.35, -1.36]); // bare chest
[3.0, 3.35].forEach((y) => put(root, box(1.1, 0.05, 0.06), BARK2, [0, y, -1.43]));
put(root, box(2.5, 0.45, 1.6), MOSS, [0, 4.6, -0.45]); // moss mantle
put(root, box(2.0, 0.2, 1.2), MOSS2, [0, 4.9, -0.4]);
[[-0.8, -0.8], [0, -0.9], [0.8, -0.8], [-0.5, 0.1], [0.5, 0.1], [-1.0, -0.2], [1.0, -0.2], [0, -0.2]].forEach(([x, z], i) => put(root, slope(0.26, 0.2, 0.32), i % 2 ? MOSS2 : MOSS, [x, 5.1, z], [Math.PI / 2, 0.4 * i, 0])); // moss tufts
// vines wrapping the torso: diagonal bars + leaf slabs + glowing flowers
[-1, 1].forEach((sd) => {
  put(root, box(0.1, 0.12, 1.7), VINE, [sd * 1.0, 3.1, 0.4], [0.6 * sd, 0, 0]);
  put(root, box(0.1, 0.12, 1.4), VINE, [sd * 0.93, 2.7, 1.3], [-0.5 * sd, 0, 0]);
  put(root, box(0.08, 0.32, 0.5), LEAF, [sd * 1.04, 3.5, 0.0], [0.5, 0, 0]);
  put(root, box(0.08, 0.3, 0.45), LEAF2, [sd * 0.97, 2.4, 1.6], [-0.4, 0, 0]);
  flowerB(root, [sd * 1.02, 2.85, 0.75], 1, 'x');
});
// stepped bark pauldrons with gold studs + a leaf + a bloom
[-1, 1].forEach((sd) => {
  put(root, box(0.9, 0.55, 1.1), BARK, [sd * 1.3, 4.35, -0.65], [0, 0, -sd * 0.35]);
  put(root, box(0.95, 0.2, 1.18), BARK2, [sd * 1.5, 4.0, -0.65], [0, 0, -sd * 0.55]);
  [-0.35, 0, 0.35].forEach((z) => put(root, box(0.12, 0.12, 0.12), GOLD, [sd * 1.62, 4.38, -0.65 + z]));
  put(root, box(0.08, 0.36, 0.6), LEAF, [sd * 1.75, 4.5, -1.0], [0.4, 0, -sd * 0.4]);
  flowerB(root, [sd * 1.72, 4.65, -0.4], 1.1, 'x');
});
// a gold torc round the neck with a glowing lime gem
put(root, box(1.4, 0.16, 0.16), GOLD, [0, 4.2, -1.36]);
[-1, 1].forEach((sd) => put(root, box(0.16, 0.16, 0.7), GOLD, [sd * 0.72, 4.2, -1.05]));
put(root, box(0.24, 0.24, 0.24), LIME, [0, 3.98, -1.45], [Math.PI / 4, 0, Math.PI / 4]);
// ---- ARMS (front legs): long, knuckle-walking, vine-wrapped, gold bracers
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.42, 3.7, -0.85], { type: 'leg', phase: sd });
  const x = sd * 1.42;
  put(L, box(0.78, 1.5, 0.78), FUR, [x, 2.95, -0.85]);
  put(L, box(0.62, 0.62, 0.62), FUR2, [x, 2.0, -0.95]); // elbow
  put(L, box(0.7, 1.4, 0.7), FUR3, [x, 1.2, -1.1]);
  put(L, box(0.8, 0.42, 0.8), GOLD2, [x, 0.95, -1.1]); // bracer
  put(L, box(0.84, 0.08, 0.84), GOLD, [x, 1.18, -1.1]);
  put(L, box(0.2, 0.2, 0.08), PINK, [x, 0.95, -1.54], [0, 0, Math.PI / 4]);
  put(L, box(0.8, 0.55, 0.85), SKIN2, [x, 0.28, -1.25]); // knuckle fist
  [-1, 0, 1].forEach((c) => put(L, box(0.2, 0.2, 0.12), SKIN, [x + c * 0.24, 0.28, -1.7]));
  put(L, box(0.84, 0.1, 0.12), VINE, [x, 3.3, -0.85], [0, 0, sd * 0.5]);
  put(L, box(0.84, 0.1, 0.12), VINE, [x, 2.65, -0.85], [0, 0, -sd * 0.5]);
  put(L, box(0.06, 0.3, 0.42), LEAF, [x + sd * 0.42, 3.0, -0.85], [0.4, 0, 0]);
  if (sd > 0) flowerB(L, [x, 3.0, -1.27], 1, 'z');
});
// ---- HIND LEGS: crouched, grasping feet
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.95, 2.57, 1.2], { type: 'leg', phase: -sd });
  const x = sd * 0.95;
  put(L, box(0.85, 1.15, 1.05), FUR, [x, 2.0, 1.2]);
  put(L, box(0.6, 1.2, 0.6), FUR3, [x, 0.9, 1.15]);
  put(L, box(0.65, 0.26, 1.0), SKIN2, [x, 0.13, 0.9]);
  [-1, 0, 1].forEach((c) => put(L, box(0.16, 0.16, 0.14), SKIN, [x + c * 0.2, 0.1, 0.35]));
  put(L, box(0.16, 0.16, 0.2), SKIN, [x + sd * 0.38, 0.12, 0.95]); // grasping thumb
});
// ---- TAIL: long stepped blocks curling up and over, swinging a glowing seed lantern
const tail = joint('Tail', [0, 2.95, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
const TP = [[2.95, 2.0], [3.3, 2.5], [3.9, 2.95], [4.6, 3.2], [5.3, 3.1], [5.8, 2.7], [5.95, 2.2], [5.7, 1.85]];
for (let i = 0; i < TP.length - 1; i++) {
  const [y0, z0] = TP[i], [y1, z1] = TP[i + 1], s = 0.44 - i * 0.025, L = Math.hypot(y1 - y0, z1 - z0) + s * 0.6;
  const rx = Math.atan2(-(y1 - y0), z1 - z0), c = [0, (y0 + y1) / 2, (z0 + z1) / 2];
  put(tail, box(s, s, L), i % 2 ? FUR2 : FUR, c, [rx, 0, 0]);
  if (i === 2 || i === 4) put(tail, box(s + 0.06, s + 0.06, 0.14), VINE, c, [rx, 0, 0]);
  if (i === 3) put(tail, box(0.06, 0.26, 0.4), LEAF2, [s / 2 + 0.03, c[1], c[2]], [rx, 0, 0]);
}
const LP = [0, 4.45, 1.85];
put(tail, box(0.08, 0.95, 0.08), VINE, [0, 5.1, 1.85]);
put(tail, box(0.6, 0.65, 0.6), AMB, LP); // the seed lantern
put(tail, box(0.74, 0.1, 0.74), GOLD2, [0, LP[1] + 0.36, LP[2]]);
put(tail, box(0.74, 0.1, 0.74), GOLD2, [0, LP[1] - 0.36, LP[2]]);
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => put(tail, box(0.08, 0.7, 0.08), GOLD2, [a * 0.33, LP[1], LP[2] + b * 0.33]));
[0, 2.1, 4.2].forEach((a) => put(tail, box(0.2, 0.05, 0.35), LEAF2, [Math.cos(a) * 0.2, LP[1] + 0.48, LP[2] + Math.sin(a) * 0.2], [0.4, a, 0]));
// ---- HEAD: skull, heavy brow, tan face mask + muzzle, deep glowing eyes, fangs, ears, leaf crown + bloom
const head = joint('Head', [0, 4.25, -1.05], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
put(head, box(1.75, 1.55, 1.5), FUR, [0, 4.9, -1.5]);
put(head, box(1.4, 1.05, 0.2), SKIN, [0, 4.72, -2.3]); // face mask
put(head, box(1.0, 0.55, 0.42), SKIN2, [0, 4.3, -2.48]); // muzzle
put(head, box(0.8, 0.2, 0.3), SKIN2, [0, 4.0, -2.35]); // chin
put(head, box(1.6, 0.3, 0.5), FUR2, [0, 5.25, -2.28]); // heavy brow
put(head, box(1.3, 0.16, 0.3), FUR2, [0, 5.45, -2.1]);
put(head, box(0.55, 0.05, 0.05), DARK, [0, 4.15, -2.71]); // stern mouth
[-1, 1].forEach((sd) => {
  put(head, box(0.08, 0.06, 0.05), DARK, [sd * 0.12, 4.47, -2.71]); // nostril
  put(head, slope(0.08, 0.06, 0.2), FANG, [sd * 0.2, 4.06, -2.71], [-Math.PI / 2, 0, 0]);
  // deep eyes: a dark socket under the brow, a sharp glowing lime slit, a white-hot core
  put(head, box(0.5, 0.26, 0.06), DARK, [sd * 0.38, 4.98, -2.42], [0, 0, sd * 0.12]);
  put(head, box(0.36, 0.13, 0.06), LIME, [sd * 0.38, 4.97, -2.45], [0, 0, sd * 0.12]);
  put(head, box(0.12, 0.08, 0.04), G(0xffffff), [sd * 0.32, 4.97, -2.48]);
  // ears + fur whisker tufts
  put(head, box(0.2, 0.5, 0.42), SKIN2, [sd * 0.95, 4.9, -1.45]);
  put(head, box(0.08, 0.3, 0.24), SKIN, [sd * 1.06, 4.9, -1.45]);
  put(head, slope(0.3, 0.22, 0.5), FUR3, [sd * 0.92, 4.5, -1.95], [0, sd * 1.2, 0]);
});
// LEAF CROWN: a gold band, a wreath of leaf slabs, small blooms, a big glowing bloom on top
put(head, box(1.84, 0.14, 1.6), GOLD, [0, 5.62, -1.5]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  put(head, box(0.28, 0.06, 0.5), k % 2 ? LEAF : LEAF2, [Math.cos(a) * 0.95, 5.78, -1.5 + Math.sin(a) * 0.85], [0, -a + Math.PI / 2, 0]).rotateX(-0.6);
}
flowerB(head, [-0.6, 5.62, -2.33], 1, 'z');
flowerB(head, [0.6, 5.62, -2.33], 1, 'z');
const BL = [0, 5.95, -1.45];
put(head, box(0.6, 0.2, 0.6), LEAF2, [BL[0], BL[1] - 0.15, BL[2]]);
for (let k = 0; k < 6; k++) { // the big bloom: glowing petal blocks opening upwards
  const a = (k / 6) * Math.PI * 2;
  put(head, box(0.3, 0.55, 0.08), k % 2 ? PINK : PINK2, [BL[0] + Math.cos(a) * 0.3, BL[1] + 0.22, BL[2] + Math.sin(a) * 0.3], [0, -a + Math.PI / 2, 0]).rotateX(-0.5);
}
put(head, box(0.3, 0.3, 0.3), AMB, [BL[0], BL[1] + 0.18, BL[2]]);
// ---- VFX
fx('Tail', LP, 'glitter', { rate: 8, color: 0xffd36b, color2: 0xb8ff4a, light: 4 });
fx('Head', [BL[0], BL[1] + 0.4, BL[2]], 'embers', { rate: 6, size: [0.14, 0], speed: [0.3, 0.7], color: 0xff9ae6, color2: 0xff4fd0 });
// ---- ITS OWN TRICKS
act('Chest Drum', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.4, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.4, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.0 },
]);
act('Lantern Twirl', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0, t1: 2.0 },
]);
act('Jungle Leap', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.4, t1: 1.5 },
]);
act('Vine Swing', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 2.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
