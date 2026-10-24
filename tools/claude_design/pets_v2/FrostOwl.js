// META {"name":"Frost Owl","rarity":"Rare","egg":"Frozen","anim":"Owl","accent":"#8feaff","bg":"#141c2a","cam":[4,3.2,-8],"look":[0,1.9,0]}
// ==== MODEL START
// FROST OWL v2 (Rare) - BLOCK BUILT (owner's reference: boxy brick animals, studs on flat sides, square eyes). An icy
// blue block owl: a big box head with a white face plate, big square eyes, a gold beak block, little ear-tuft blocks,
// a GLOWING ice-crystal crown (diamond blocks), glowing snowflake cheek blocks, slab wings, a pale belly and gold feet.
const ICE = S(0x7cc6f2), ICE2 = S(0x5aa4dc), SNOW = S(0xe8f6ff), GOLD = S(0xffc23d);
const WHT = P(0xffffff), BLK = P(0x10202e), IRIS = P(0x2a6aa8), CRY = G(0x9ff0ff), FLK = G(0xd8fbff);
// BODY + belly
put(root, box(1.5, 1.5, 1.3), ICE, [0, 1.05, 0.05]);
put(root, box(1.05, 1.1, 0.1), SNOW, [0, 1.0, -0.62]);
[[-0.25, 1.25], [0.25, 1.25], [0, 0.95], [-0.25, 0.65], [0.25, 0.65]].forEach(([x, y]) => put(root, box(0.22, 0.12, 0.06), S(0xc4e4f8), [x, y, -0.69]));
// tail slab
put(root, box(0.9, 0.18, 0.6), ICE2, [0, 0.55, 0.85], [0.45, 0, 0]);
// feet
[-1, 1].forEach((sd) => put(root, box(0.42, 0.18, 0.55), GOLD, [sd * 0.38, 0.09, -0.2]));
// WINGS: slabs on the sides
[-1, 1].forEach((sd) => {
  const W = joint('Wing' + (sd < 0 ? 'N' : 'P'), [sd * 0.78, 1.55, 0.05], { type: 'wing', sd });
  put(W, box(0.22, 1.2, 1.0), ICE2, [sd * 0.86, 1.05, 0.08]);
  put(W, box(0.2, 0.4, 0.7), ICE2, [sd * 0.86, 0.35, 0.15]);
});
// HEAD
const head = joint('Head', [0, 1.8, 0], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 0.9 });
put(head, box(1.75, 1.4, 1.5), ICE, [0, 2.5, -0.05]);
put(head, box(1.5, 0.95, 0.1), SNOW, [0, 2.45, -0.84]); // face plate
[-1, 1].forEach((sd) => {
  put(head, box(0.5, 0.52, 0.06), WHT, [sd * 0.38, 2.55, -0.91]);
  put(head, box(0.3, 0.32, 0.06), IRIS, [sd * 0.34, 2.5, -0.95]);
  put(head, box(0.14, 0.16, 0.05), BLK, [sd * 0.32, 2.48, -0.99]);
  // ear tufts
  put(head, box(0.32, 0.5, 0.32), ICE2, [sd * 0.68, 3.35, -0.25], [0, 0, -sd * 0.35]);
  // glowing snowflake cheek blocks
  put(head, box(0.22, 0.22, 0.06), FLK, [sd * 0.72, 2.05, -0.86], [0, 0, Math.PI / 4]);
});
put(head, box(0.3, 0.32, 0.3), GOLD, [0, 2.18, -0.98]); // beak
// the glowing ice crystal crown: diamond blocks
put(head, box(0.42, 0.42, 0.42), CRY, [0, 3.48, -0.05], [0, Math.PI / 4, Math.PI / 4]);
put(head, box(0.26, 0.26, 0.26), CRY, [-0.38, 3.32, -0.05], [0, Math.PI / 4, Math.PI / 4]);
put(head, box(0.26, 0.26, 0.26), CRY, [0.38, 3.32, -0.05], [0, Math.PI / 4, Math.PI / 4]);
// ---- ITS OWN TRICKS
act('Head Spin', 1.6, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.4 },
]);
act('Flap Hop', 1.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'wave', f: 6, t0: 0, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'wave', f: 6, t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.1, t1: 1.3 },
]);
act('Fluff Up', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.9, t1: 1.6 },
]);
// ==== MODEL END
