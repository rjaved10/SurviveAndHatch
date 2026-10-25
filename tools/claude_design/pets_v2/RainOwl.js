// META {"name":"Rain Owl","rarity":"Epic","egg":"Storm","anim":"Owl","accent":"#5fe0ff","bg":"#0e1624","cam":[5,4.4,-9.5],"look":[0,2.7,0.2]}
// ==== MODEL START
// RAIN OWL v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A tall, sleek storm-blue owl standing like a cloaked sentinel:
// a lower body + a broad chest, a pale storm-grey belly with rain-streak chevrons, a darker back; a big head with a
// darker crown cap, a DARK heart-shaped face disc framed by a GLOWING rain-blue rim, wide glaring eyes (glowing pale
// iris, pupil tucked in) under heavy angled lids, a hooked stepped gold beak, long horn tufts swept back by the wind
// with glowing tips; long folded wings hanging like a cloak with feather bars, a glowing vein down the edge and
// glowing raindrops dripping off every primary; a long fanned tail with glowing tips; feathered shins + dark talons.
const FEA = S(0x2f4a68), FEA2 = S(0x1f3249), FEA3 = S(0x3e5e82), BELLY = S(0x86a6c4), STREAK = S(0x34506e);
const DISC = S(0x1b2a3c), BEAK = S(0xd2a43a), BEAK2 = S(0xa77c22), TAL = S(0x14161c), LEG = S(0x46607c);
const BLK = P(0x0a1018), RAIN = G(0x5fe0ff), RAIN2 = G(0xbff4ff);
// BODY: lower body + broad chest, a darker back, a pale belly with chevrons
put(root, box(1.4, 1.2, 1.3), FEA, [0, 1.5, 0.15]);
put(root, box(1.6, 0.4, 1.4), FEA, [0, 2.0, 0.12]);
put(root, box(1.75, 1.1, 1.5), FEA, [0, 2.7, 0.1]);
put(root, box(1.4, 2.0, 0.12), FEA2, [0, 2.2, 0.88]); // darker back
put(root, box(1.25, 1.9, 0.1), BELLY, [0, 2.1, -0.65]);
put(root, box(1.0, 0.3, 0.1), BELLY, [0, 0.95, -0.6]);
[[0, 2.8], [-0.32, 2.45], [0.32, 2.45], [0, 2.1], [-0.32, 1.75], [0.32, 1.75], [0, 1.4]].forEach(([x, y], i) => {
  put(root, box(0.18, 0.07, 0.05), STREAK, [x - 0.07, y, -0.72], [0, 0, 0.55]);
  put(root, box(0.18, 0.07, 0.05), STREAK, [x + 0.07, y, -0.72], [0, 0, -0.55]);
  if (i >= 3) put(root, box(0.07, 0.12, 0.05), RAIN2, [x, y - 0.13, -0.73]);
});
// TAIL: a long fan of stepped feathers sweeping back + down, glowing tips
[-2, -1, 0, 1, 2].forEach((k) => {
  const x = k * 0.28, z = 1.3 - Math.abs(k) * 0.08;
  put(root, box(0.26, 0.14, 1.1), k % 2 ? FEA2 : FEA, [x, 0.95 - Math.abs(k) * 0.04, z + 0.3], [0.45, k * 0.15, 0]);
  put(root, box(0.2, 0.1, 0.25), RAIN, [x + k * 0.08, 0.66 - Math.abs(k) * 0.04, z + 0.9], [0.45, k * 0.15, 0]);
});
// HEAD (swivels)
const head = joint('Head', [0, 3.3, 0.05], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 0.9 });
put(head, box(2.3, 1.5, 1.6), FEA, [0, 4.0, 0.0]);
put(head, box(1.9, 0.3, 1.5), FEA2, [0, 3.2, 0.05]); // a darker under-ledge (a chin step)
put(head, box(1.9, 0.18, 1.4), FEA2, [0, 4.72, 0.05]); // crown cap
put(head, box(1.3, 0.14, 1.1), FEA2, [0, 4.85, 0.1]);
// the face disc: two dark halves (a heart) + a glowing rim frame
[-1, 1].forEach((sd) => {
  put(head, box(0.85, 1.05, 0.1), DISC, [sd * 0.44, 3.9, -0.84]);
  put(head, box(0.08, 0.95, 0.06), RAIN, [sd * 0.9, 3.85, -0.88]); // rim sides
  put(head, box(0.55, 0.08, 0.06), RAIN, [sd * 0.55, 4.42, -0.88], [0, 0, -sd * 0.3]); // rim top (a heart's dip)
  put(head, box(0.5, 0.08, 0.06), RAIN, [sd * 0.55, 3.38, -0.88], [0, 0, sd * 0.35]); // rim bottom (a V)
  // glaring eyes: glowing pale iris, pupil tucked in, heavy angled lid
  put(head, box(0.58, 0.4, 0.06), RAIN2, [sd * 0.44, 3.98, -0.92]);
  put(head, box(0.24, 0.32, 0.06), BLK, [sd * 0.3, 3.96, -0.955]);
  put(head, box(0.72, 0.18, 0.14), FEA2, [sd * 0.46, 4.27, -0.94], [0, 0, -sd * 0.22]);
  // cheek ruffs at the sides of the disc
  put(head, box(0.22, 0.95, 0.55), FEA3, [sd * 1.18, 3.8, -0.5]);
  // horn tufts: long stepped feathers swept back + out, glowing tips
  put(head, box(0.42, 0.5, 0.6), FEA2, [sd * 0.75, 4.95, -0.35], [0.5, 0, -sd * 0.25]);
  put(head, box(0.34, 0.45, 0.65), FEA3, [sd * 0.88, 5.28, 0.05], [0.7, 0, -sd * 0.3]);
  put(head, slope(0.26, 0.3, 0.6), RAIN, [sd * 0.97, 5.58, 0.48], [Math.PI - 0.9, 0, -sd * 0.3]);
});
// hooked stepped beak
put(head, box(0.32, 0.25, 0.3), BEAK, [0, 3.72, -0.95]);
put(head, box(0.24, 0.2, 0.2), BEAK, [0, 3.52, -1.05]);
put(head, box(0.16, 0.18, 0.14), BEAK2, [0, 3.36, -1.05]);
// WINGS: long folded slabs hanging like a cloak (flap)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.95, 3.2, 0.15], { type: 'wing', sd });
  put(w, box(0.26, 1.0, 1.4), FEA3, [sd * 1.0, 2.9, 0.2]); // coverts
  put(w, box(0.24, 1.4, 1.4), FEA2, [sd * 1.0, 1.75, 0.3]); // the cloak
  [2.4, 1.95, 1.5].forEach((y) => put(w, box(0.04, 0.08, 1.2), FEA3, [sd * 1.14, y, 0.3])); // feather bars
  put(w, box(0.05, 2.0, 0.08), RAIN, [sd * 1.14, 2.2, -0.42]); // glowing edge vein
  // primaries hanging lower at the back, each dripping a glowing raindrop
  [-0.35, 0.0, 0.35, 0.7].forEach((dz, i) => {
    put(w, box(0.2, 0.55, 0.3), i % 2 ? FEA : FEA2, [sd * 1.0, 0.85 + i * 0.08, 0.3 + dz]);
    put(w, box(0.1, 0.14, 0.1), RAIN, [sd * 1.0, 0.52 + i * 0.08, 0.3 + dz], [0, Math.PI / 4, Math.PI / 4]);
  });
});
// LEGS: feathered shins, dark hooked talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.38; // rule 8: 0.1+ inside the body (0.7)
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 1.02, -0.05], { type: 'leg', phase: sd });
  put(L, box(0.42, 0.75, 0.42), LEG, [x, 0.6, -0.05]);
  put(L, box(0.4, 0.14, 0.4), FEA3, [x, 0.95, -0.05]);
  put(L, box(0.36, 0.14, 0.4), BEAK2, [x, 0.08, -0.15]);
  [-0.13, 0, 0.13].forEach((dx) => {
    put(L, box(0.1, 0.12, 0.28), BEAK2, [x + dx, 0.07, -0.45]);
    put(L, slope(0.08, 0.12, 0.16), TAL, [x + dx, 0.07, -0.66]);
  });
});
// ---- ITS OWN TRICKS
act('Storm Cloak', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.35, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0.2, t1: 2.0 },
]);
act('Full Swivel', 2.4, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 2.4, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -2.4, c: 'hold', t0: 1.2, t1: 2.4 },
]);
act('Downpour Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 7, t0: 0.1, t1: 1.7 },
]);
act('Swoop Hop', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.3, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.3, c: 'bump', t0: 0.3, t1: 1.6 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.4, t1: 1.5 },
]);
// ==== MODEL END
