// META {"name":"Frost Owl","rarity":"Rare","egg":"Frozen","anim":"Owl","accent":"#8feaff","bg":"#141c2a","cam":[4,3.4,-8],"look":[0,2.0,0]}
// ==== MODEL START
// FROST OWL v3 (Rare) - BLOCK BUILT in the owner's reference style (the Puppy v3 rules: layered blocks, two-tone,
// wedges, real proportions). A stocky icy-blue owl: a broad chest over a round-ish lower body, a darker back + crown
// cap, a white heart-shaped face disc under a V brow, wide flat eyes (blue iris tucked in), a stepped gold beak,
// wedge ear tufts, slab wings with white feather bars, chevron marks down its pale belly, gold toes. Rare flair: a
// GLOWING ice-crystal crown of diamond blocks and glowing snowflake diamonds on its cheeks.
const ICE = S(0x7cc6f2), ICE2 = S(0x4f98d2), SNOW = S(0xe8f6ff), GOLD = S(0xffc23d), GOLD2 = S(0xe0a020);
const WHT = P(0xffffff), BLK = P(0x10202e), IRIS = P(0x2a6aa8), CRY = G(0x9ff0ff), FLK = G(0xd8fbff);
const wdg = (sx, sy, sz) => { // a block with one sloped face: full height at +Z, nothing at -Z
  const sh = new T.Shape();
  sh.moveTo(-sz / 2, -sy / 2);
  sh.lineTo(sz / 2, -sy / 2);
  sh.lineTo(sz / 2, sy / 2);
  sh.lineTo(-sz / 2, -sy / 2);
  const g = new T.ExtrudeGeometry(sh, { depth: sx, bevelEnabled: false });
  g.rotateY(-Math.PI / 2);
  g.translate(sx / 2, 0, 0);
  return g;
};
// BODY: lower body + broad chest, a darker back, a pale belly with chevron feather marks
put(root, box(1.5, 1.1, 1.3), ICE, [0, 0.85, 0.05]);
put(root, box(1.6, 0.7, 1.35), ICE, [0, 1.7, 0.0]);
put(root, box(1.3, 1.4, 0.12), ICE2, [0, 1.25, 0.72]);
put(root, box(1.1, 1.3, 0.1), SNOW, [0, 1.15, -0.68]);
[[0, 1.55], [-0.28, 1.25], [0.28, 1.25], [0, 0.95], [-0.28, 0.65], [0.28, 0.65]].forEach(([x, y]) => {
  put(root, box(0.16, 0.07, 0.05), ICE2, [x - 0.06, y, -0.75], [0, 0, 0.5]);
  put(root, box(0.16, 0.07, 0.05), ICE2, [x + 0.06, y, -0.75], [0, 0, -0.5]);
});
// tail: a wedge out the back-bottom
put(root, wdg(1.0, 0.25, 0.7), ICE2, [0, 0.45, 0.95]);
// feet + toes
[-1, 1].forEach((sd) => {
  put(root, box(0.44, 0.16, 0.4), GOLD, [sd * 0.38, 0.08, -0.15]);
  [-0.13, 0, 0.13].forEach((dx) => put(root, box(0.1, 0.12, 0.22), GOLD2, [sd * 0.38 + dx, 0.06, -0.44]));
});
// WINGS: slabs with white feather bars, a tip piece hanging lower at the back
[-1, 1].forEach((sd) => {
  const W = joint('Wing' + (sd < 0 ? 'N' : 'P'), [sd * 0.82, 1.8, 0.05], { type: 'wing', sd });
  put(W, box(0.22, 1.3, 1.1), ICE2, [sd * 0.88, 1.2, 0.1]);
  put(W, box(0.2, 0.45, 0.6), ICE2, [sd * 0.88, 0.4, 0.35]);
  [1.0, 1.35].forEach((y) => put(W, box(0.04, 0.09, 0.9), SNOW, [sd * 1.0, y, 0.1]));
});
// HEAD
const head = joint('Head', [0, 2.0, 0], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 0.9 });
put(head, box(1.8, 1.35, 1.5), ICE, [0, 2.75, -0.05]);
put(head, box(1.6, 0.18, 1.3), ICE2, [0, 3.5, 0]); // crown cap
[-1, 1].forEach((sd) => {
  put(head, box(0.75, 0.82, 0.1), SNOW, [sd * 0.4, 2.68, -0.83]); // the face disc (two halves = a heart)
  put(head, box(0.62, 0.14, 0.12), ICE2, [sd * 0.36, 3.18, -0.86], [0, 0, -sd * 0.3]); // V brow
  // wide flat eyes, the iris tucked in
  put(head, box(0.5, 0.36, 0.06), WHT, [sd * 0.4, 2.78, -0.9]);
  put(head, box(0.28, 0.3, 0.06), IRIS, [sd * 0.33, 2.76, -0.935]);
  put(head, box(0.13, 0.15, 0.05), BLK, [sd * 0.31, 2.75, -0.97]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.37, 2.83, -0.995]);
  // wedge ear tufts
  put(head, wdg(0.32, 0.55, 0.42), ICE2, [sd * 0.66, 3.82, -0.25]);
  // glowing snowflake diamonds on the cheeks
  put(head, box(0.2, 0.2, 0.06), FLK, [sd * 0.78, 2.3, -0.84], [0, 0, Math.PI / 4]);
});
// stepped gold beak
put(head, box(0.3, 0.22, 0.3), GOLD, [0, 2.45, -0.95]);
put(head, box(0.18, 0.16, 0.2), GOLD2, [0, 2.28, -1.0]);
// the glowing ice crystal crown: diamond blocks on the cap
put(head, box(0.42, 0.42, 0.42), CRY, [0, 3.78, -0.05], [0, Math.PI / 4, Math.PI / 4]);
put(head, box(0.26, 0.26, 0.26), CRY, [-0.38, 3.66, -0.05], [0, Math.PI / 4, Math.PI / 4]);
put(head, box(0.26, 0.26, 0.26), CRY, [0.38, 3.66, -0.05], [0, Math.PI / 4, Math.PI / 4]);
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
