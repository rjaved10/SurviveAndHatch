// META {"name":"Lantern Fish","rarity":"Legendary","egg":"Abyss","anim":"Slime","accent":"#7af7ff","bg":"#0c1a2e","cam":[7,5,-10.5],"look":[0,3.6,0]}
// ==== MODEL START
// LANTERN FISH v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby round navy deep-sea angler that floats along:
// a stepped ball of blocks (core, wide middle band, smaller top + bottom layers) with a darker back and a pale blue
// belly, big glowing cyan orb eyes in gold frames under heavy navy lids (Legendary: no cute eyes), a wide dark scowl
// line with fang slopes over a chunky gold-lipped underbite jaw full of little up-teeth, rows of glowing freckles in
// gold rims down its sides, a gold crest of slope spines with glowing tips down its back, gold-ribbed fin fans with
// glowing tips, a fan tail of rays, and its LANTERN: a stepped stalk from its forehead holding a glowing block jewel
// in a gold cage.
const BLU = S(0x2b4fa8), BLU2 = S(0x1f3a80), BELLY = S(0x7fc6f0), BELLY2 = S(0x5fb0e0), FIN = S(0x5b4fd9), FIN2 = S(0x463bb8);
const GOLD = S(0xffc83d), GOLD2 = S(0xe0a020), MOUTH = P(0x2a0f2e), TOOTH = P(0xfff8ee), LID = S(0x15204a), DK = P(0x0b0710);
const GL = G(0x7af7ff), GY = G(0xfff27a), GPK = G(0xff7ae8), GWH = G(0xffffff);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
const bar = (parent, a, b, w, mat, h) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
// a fin fan: flat ray bars spreading from base p, gold ribs, glowing tip blocks
const fan = (parent, p, dirs, len, web, tipMat) => {
  dirs.forEach((d, i) => {
    const D = V(d[0], d[1], d[2]).normalize();
    const L = len * (1 - Math.abs(i - (dirs.length - 1) / 2) * 0.12);
    const e = [p[0] + D.x * L, p[1] + D.y * L, p[2] + D.z * L];
    bar(parent, p, e, 0.1, i % 2 ? FIN : FIN2, web);
    bar(parent, p, e, 0.14, GOLD2, 0.08);
    put(parent, box(0.18, 0.18, 0.18), tipMat, e);
  });
};
// ---- BODY: a stepped ball, a darker back, a pale belly
const BC = [0, 3.5, 0.1];
put(root, box(3.0, 2.6, 3.2), BLU, BC);
put(root, box(3.5, 1.8, 3.0), BLU, BC);
put(root, box(3.0, 1.8, 3.8), BLU, BC);
put(root, box(2.4, 0.4, 2.6), BLU2, [0, 4.9, 0.1]); // the darker top
put(root, box(2.4, 0.4, 2.6), BELLY, [0, 2.1, 0.15]); // pale belly underneath
put(root, box(2.6, 0.9, 0.14), BELLY, [0, 2.75, -1.62]); // pale chin front
[-1, 1].forEach((sd) => {
  put(root, box(0.1, 0.9, 2.2), BELLY, [sd * 1.73, 2.95, 0.15]); // pale lower flanks
  for (let k = 0; k < 5; k++) { // glowing freckle rows in gold rims
    const z = -0.8 + k * 0.42, y = 3.1 + Math.sin(k * 0.9) * 0.08;
    put(root, box(0.08, 0.26, 0.26), GOLD2, [sd * 1.79, y, z]);
    put(root, box(0.08, 0.15, 0.15), k % 2 ? GL : GPK, [sd * 1.83, y, z]);
  }
  [-0.3, 0.3, 0.9].forEach((z) => put(root, box(0.08, 0.12, 0.12), GL, [sd * 1.79, 3.85, z]));
});
// ---- FACE: glaring orb eyes in gold frames under heavy lids, a scowl with fangs
[-1, 1].forEach((sd) => {
  const x = sd * 0.75, y = 3.95, z = -1.92;
  put(root, box(1.05, 1.0, 0.1), GOLD, [x, y, z]);
  put(root, box(0.85, 0.8, 0.1), GL, [x, y, z - 0.04]);
  put(root, box(0.36, 0.36, 0.08), DK, [x - sd * 0.1, y - 0.1, z - 0.09]);
  put(root, box(0.14, 0.14, 0.06), GWH, [x - sd * 0.18, y - 0.02, z - 0.13]);
  put(root, box(1.2, 0.36, 0.4), LID, [x, y + 0.42, z - 0.08], [0, 0, sd * 0.28]); // heavy angry lid
});
put(root, box(2.1, 0.12, 0.06), MOUTH, [0, 2.95, -1.93]); // the scowl
[-1, 1].forEach((sd) => {
  put(root, box(0.3, 0.12, 0.06), MOUTH, [sd * 1.15, 2.88, -1.93], [0, 0, sd * 0.5]);
  tip(root, [sd * 0.35, 2.92, -1.97], [0, -1, -0.2], 0.3, 0.14, TOOTH);
});
// ---- JAW (chomps): a chunky underbite, gold lip, little up-teeth
const jaw = joint('Jaw', [0, 2.75, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
put(jaw, box(2.1, 0.75, 1.2), BELLY2, [0, 2.4, -1.45]);
put(jaw, box(1.6, 0.4, 0.3), BELLY2, [0, 2.3, -2.12]);
put(jaw, box(2.2, 0.14, 1.3), GOLD, [0, 2.8, -1.45]); // gold lip
put(jaw, box(1.7, 0.14, 0.36), GOLD, [0, 2.53, -2.12]);
[-0.55, -0.3, 0.3, 0.55].forEach((x, i) => tip(jaw, [x, 2.85, -2.05], [x * 0.25, 1, -0.15], i % 3 === 0 ? 0.42 : 0.3, 0.16, TOOTH));
// ---- THE LANTERN (sways): a stepped stalk from the forehead, a glowing jewel in a gold cage
const lure = joint('Lure', [0, 4.95, -0.7], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.6 });
const SK = [[0, 4.95, -0.7], [0, 5.85, -0.9], [0, 6.55, -1.6], [0, 6.6, -2.45], [0, 6.25, -2.95]];
for (let i = 0; i < SK.length - 1; i++) {
  bar(lure, SK[i], SK[i + 1], 0.26 - i * 0.03, BLU2);
  if (i > 0) put(lure, box(0.3, 0.3, 0.3), i % 2 ? GOLD : BLU2, SK[i]);
}
const LB = [0, 5.7, -2.95];
put(lure, box(0.7, 0.75, 0.7), GL, LB); // the glowing glass
put(lure, box(0.3, 0.3, 0.06), GWH, [LB[0], LB[1] + 0.05, LB[2] - 0.38]);
put(lure, box(0.86, 0.16, 0.86), BLU2, [LB[0], LB[1] + 0.45, LB[2]]);
put(lure, box(0.86, 0.16, 0.86), BLU2, [LB[0], LB[1] - 0.45, LB[2]]);
put(lure, box(0.5, 0.14, 0.5), GOLD, [LB[0], LB[1] + 0.58, LB[2]]);
[[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => put(lure, box(0.08, 0.8, 0.08), GOLD2, [LB[0] + a * 0.4, LB[1], LB[2] + b * 0.4]));
tip(lure, [LB[0], LB[1] - 0.52, LB[2]], [0, -1, 0], 0.3, 0.2, GOLD);
// ---- GOLD CREST: slope spines down the back with glowing tips + fin webbing
for (let k = 0; k < 5; k++) {
  const b = [0, 5.0, -0.6 + k * 0.42];
  const L = 1.05 - Math.abs(k - 1.5) * 0.15;
  const D = V(0, 1, 0.35 + k * 0.12).normalize();
  bar(root, b, [b[0], b[1] + D.y * L, b[2] + D.z * L], 0.16, GOLD);
  put(root, box(0.2, 0.2, 0.2), k % 2 ? GL : GPK, [b[0], b[1] + D.y * L, b[2] + D.z * L]);
  bar(root, [0, 5.0, b[2] + 0.2], [0, 5.0 + D.y * L * 0.75, b[2] + 0.2 + D.z * L * 0.75], 0.08, FIN, 0.35);
}
// ---- SIDE FINS (flap) - frilly fans
[-1, 1].forEach((sd) => {
  const fb = [sd * 1.78, 3.35, 0.3];
  const f = joint(sd < 0 ? 'FinN' : 'FinP', fb, { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 4, phase: sd });
  put(f, box(0.4, 0.4, 0.4), GOLD, fb);
  fan(f, fb, [[sd, 0.5, 0.5], [sd, 0.15, 0.75], [sd, -0.2, 0.85], [sd, -0.55, 0.75]], 1.25, 0.3, GL);
  const pb = [sd * 0.8, 1.95, 0.4]; // little belly fins
  fan(root, pb, [[sd * 0.5, -1, 0.3], [sd * 0.7, -0.7, 0.6]], 0.6, 0.2, GPK);
});
// ---- TAIL (swishes): a big fan of rays with glowing tips
const tb = [0, 3.55, 1.85];
const tail = joint('Tail', tb, { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 3.2 });
put(tail, box(1.1, 1.1, 0.6), BLU, [0, 3.55, 2.1]);
put(tail, box(0.75, 0.75, 0.4), BLU2, [0, 3.55, 2.5]);
fan(tail, [0, 3.55, 2.55], [[0, 1, 0.55], [0, 0.6, 1], [0, 0.2, 1], [0, -0.2, 1], [0, -0.6, 1], [0, -1, 0.55]], 1.7, 0.4, GL);
// ---- ITS OWN TRICKS
act('Lure Flash', 2.0, [
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Lure', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'FinN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 5, t0: 0, t1: 2.0 },
  { p: 'FinP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'wave', f: 5, t0: 0, t1: 2.0 },
]);
act('Bubble Spin', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.8 },
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Big Chomp', 1.4, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'wave', f: 2.2, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'wave', f: 2.2, t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Deep Dive', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 1.1 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 1.0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 1.0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
