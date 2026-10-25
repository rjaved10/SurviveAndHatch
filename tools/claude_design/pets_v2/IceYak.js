// META {"name":"Ice Yak","rarity":"Epic","egg":"Frozen","anim":"Bear","accent":"#9ff4ff","bg":"#141c2a","cam":[7,4.6,-10.5],"look":[0,2.5,0]}
// ==== MODEL START
// ICE YAK v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A big shaggy frost-blue yak: a long body block with a hump and a
// darker back, a long fur SKIRT of hanging blocks all round it (two shades); a big fluffy head with a fringe of blocks
// over wide flat blue eyes, cheek fluff, a soft blue muzzle + jaw, a beard; stepped ivory horns out-then-up with gold
// bands. Epic flair: glowing ice crystals (stepped spires) growing from its crown and down its hump, glowing icicle
// charms under the chin, frosted hooves with glowing ice rings, a fluffy tassel tail.
const FUR = S(0xa9bff0), FUR2 = S(0x8aa2e0), FUR3 = S(0xc3d2f7), MUZ = S(0x6f9ad6), MUZ2 = S(0x5a84c4);
const HORN = S(0xf1e6c8), GOLD = S(0xf0b93a), HOOF = S(0x3b3550), EAR = S(0xff8c6a);
const WHT = P(0xffffff), BLK = P(0x10182a), IRIS = P(0x3a8ae8), NOS = P(0x22284a);
const ICEG = G(0x9ff4ff), ICEG2 = G(0x6fd8ff);
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: crystals, horn tips, icicles)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
// BODY + hump + a darker back
put(root, box(2.7, 2.05, 1.5), FUR, [0, 2.65, -0.55]); // chest
put(root, box(2.5, 1.85, 1.1), FUR, [0, 2.6, 0.6]);
put(root, box(2.6, 1.95, 1.2), FUR, [0, 2.62, 1.3]); // hips
put(root, box(2.74, 0.4, 1.2), FUR2, [0, 3.35, -0.5]); // darker shoulders
put(root, box(2.2, 0.6, 1.5), FUR, [0, 3.75, -0.45]);
put(root, box(1.8, 0.14, 1.5), FUR2, [0, 4.1, -0.45]);
put(root, box(2.0, 0.14, 1.8), FUR2, [0, 3.58, 0.95]);
// the shaggy skirt: hanging blocks all round (front, sides, back)
for (let i = 0; i < 8; i++) {
  const z = -1.1 + i * 0.4, len = 1.0 + ((i * 3) % 4) * 0.1;
  [-1, 1].forEach((sd) => put(root, box(0.32, len, 0.44), i % 2 ? FUR3 : FUR, [sd * 1.36, 2.35 - len / 2, z]));
}
for (let i = 0; i < 7; i++) {
  const x = -1.08 + i * 0.36, len = 1.0 + ((i * 5) % 4) * 0.1;
  put(root, box(0.4, len, 0.3), i % 2 ? FUR3 : FUR, [x, 2.35 - len / 2, -1.36]);
  put(root, box(0.4, len, 0.3), i % 2 ? FUR : FUR3, [x, 2.35 - len / 2, 1.96]);
}
// glowing ice crystals along the hump + back
[[0, 4.1, -0.6, 0.95, 0.4, [0, 1, -0.2]], [0.45, 4.0, -0.2, 0.7, 0.32, [0.4, 1, 0]], [-0.45, 4.0, -0.2, 0.7, 0.32, [-0.4, 1, 0]],
 [0, 3.6, 0.45, 0.75, 0.34, [0, 1, 0.2]], [0.5, 3.6, 0.95, 0.55, 0.26, [0.5, 1, 0.2]], [-0.5, 3.6, 0.95, 0.55, 0.26, [-0.5, 1, 0.2]], [0, 3.6, 1.45, 0.5, 0.24, [0, 1, 0.5]]]
  .forEach(([x, y, z, l, w, d], i) => spire(root, i % 2 ? ICEG2 : ICEG, [x, y - 0.05, z], w, l, d, 3));
// LEGS: short + sturdy under the skirt, frosted hooves with a glowing ice ring
[[-0.85, 'F'], [1.4, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.8;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.65, z], { type: 'leg', phase: sd });
    put(L, box(0.66, 1.3, 0.66), FUR2, [x, 1.0, z]);
    put(L, box(0.74, 0.1, 0.74), ICEG2, [x, 0.38, z]);
    put(L, box(0.7, 0.32, 0.76), HOOF, [x, 0.16, z - 0.02]);
    put(L, box(0.05, 0.2, 0.06), P(0x1c1828), [x, 0.16, z - 0.41]); // split hoof
  });
});
// HEAD (nods)
const head = joint('Head', [0, 3.0, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
put(head, box(1.8, 1.6, 1.4), FUR, [0, 3.1, -2.3]);
put(head, box(1.84, 0.2, 1.1), FUR2, [0, 3.95, -2.2]); // darker crown
put(head, box(1.2, 0.75, 0.6), MUZ, [0, 2.6, -3.2]); // muzzle
put(head, box(1.0, 0.3, 0.5), MUZ2, [0, 2.15, -3.1]); // jaw
put(head, box(0.6, 0.04, 0.05), NOS, [0, 2.3, -3.37]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.2, 0.12, 0.05), NOS, [sd * 0.28, 2.78, -3.52]); // nostrils
  // wide flat blue eyes under the fringe
  put(head, box(0.48, 0.3, 0.06), WHT, [sd * 0.45, 3.24, -3.03]);
  put(head, box(0.24, 0.26, 0.06), IRIS, [sd * 0.36, 3.22, -3.065]);
  put(head, box(0.12, 0.14, 0.05), BLK, [sd * 0.34, 3.21, -3.095]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.4, 3.29, -3.12]);
  put(head, box(0.4, 0.8, 0.8), FUR3, [sd * 0.95, 2.8, -2.5]); // cheek fluff
  // ears
  put(head, box(0.5, 0.25, 0.35), FUR, [sd * 1.08, 3.45, -2.1]);
  put(head, box(0.3, 0.14, 0.05), EAR, [sd * 1.12, 3.45, -2.29]);
  // horns: out then up in steps, gold bands
  put(head, box(0.6, 0.34, 0.34), HORN, [sd * 1.15, 3.75, -2.15]);
  put(head, box(0.12, 0.42, 0.42), GOLD, [sd * 1.0, 3.75, -2.15]);
  put(head, box(0.42, 0.36, 0.3), HORN, [sd * 1.55, 3.88, -2.15]);
  put(head, box(0.32, 0.45, 0.28), HORN, [sd * 1.72, 4.22, -2.15]);
  put(head, box(0.36, 0.1, 0.32), GOLD, [sd * 1.72, 4.12, -2.15]);
  spire(head, HORN, [sd * 1.74, 4.42, -2.15], 0.26, 0.55, [sd * 0.1, 1, 0], 3);
  // ice crystals on the crown
  spire(head, ICEG, [sd * 0.42, 3.95, -2.15], 0.36, 1.0, [sd * 0.4, 1, -0.1], 3);
  spire(head, ICEG2, [sd * 0.72, 3.9, -1.85], 0.26, 0.6, [sd * 0.9, 1, 0.2], 3);
});
// fluffy fringe falling over the brow + a tuft on top
for (let k = 0; k < 7; k++) put(head, box(0.24, k % 2 ? 0.42 : 0.52, 0.2), k % 2 ? FUR : FUR3, [-0.66 + k * 0.22, k % 2 ? 3.68 : 3.63, -3.06]);
put(head, box(0.6, 0.3, 0.6), FUR3, [0, 4.1, -2.4]);
// beard + glowing icicle charms under the chin
put(head, box(0.8, 0.5, 0.4), FUR3, [0, 1.85, -3.0]);
[-0.28, 0, 0.28].forEach((x, i) => spire(head, ICEG, [x, 1.62, -3.05], 0.16, i === 1 ? 0.5 : 0.36, [0, -1, 0], 3));
// TAIL (swishes): a rope + a fluffy tassel
const tail = joint('Tail', [0, 2.75, 2.25], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.6 });
put(tail, box(0.26, 0.26, 0.5), FUR2, [0, 2.75, 2.2]);
put(tail, box(0.24, 0.6, 0.24), FUR2, [0, 2.45, 2.42]);
put(tail, box(0.48, 0.8, 0.44), FUR3, [0, 1.85, 2.45]);
// ---- ITS OWN TRICKS
act('Snow Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0, t1: 1.6 },
]);
act('Horn Charge', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.9, t1: 1.4 },
]);
act('Frost Bellow', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.5, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Big Stomp', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.7, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.65, t1: 1.2 },
]);
// ==== MODEL END
