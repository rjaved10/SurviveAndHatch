// META {"name":"Rad Rat","rarity":"Legendary","egg":"Wasteland","anim":"Bunny","accent":"#7dff2a","bg":"#10140a","cam":[7.5,4.8,-12],"look":[0,2.5,0.4]}
// ==== MODEL START
// RAD RAT v3 (LEGENDARY) - BLOCK BUILT (BLOCK_GUIDE.md). The mutant RAT KING of the wasteland, crouched on huge
// hopping hind legs: stepped scruffy dark fur (hips + raised chest, a darker back with slope fur tufts, a lighter
// belly), glowing green mutation pustules + zig-zag veins, rusty scrap shoulder armour with hazard stripes + rivets,
// a glowing toxic canister strapped to its back with tubes into its body, a crown of rusty bolts on a crimped
// bottle-cap rim with a glowing toxic shard, big ragged slab ears with nut earrings, burning green slit eyes under a
// heavy brow, a long two-step snout with yellowed incisors. Its extra feature: a long segmented TAIL of blocks ringed
// with glowing bands, ending in a spiked toxic barb.
const FUR = S(0x5a4a32), FUR2 = S(0x3e3222), FUR3 = S(0x6e5c40), SKIN = S(0x9a7a7a), SKIN2 = S(0x7a5c5c);
const RUST = S(0x8a4a22), RUST2 = S(0x5e3014), HAZ = S(0xe8c020), MET = S(0x4b4f58), MET2 = S(0x2e3138), TOOTH = P(0xf0e0a0), DARK = P(0x0a0806);
const TOX = G(0x7dff2a), TOX2 = G(0xd0ff7a), TOX3 = G(0x3adf1a);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const fEye = (parent, x, y, z, sd, w, gmat, bmat) => {
  put(parent, box(w, w * 0.5, 0.08), DARK, [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(w * 0.85, w * 0.2, 0.06), gmat, [x, y - 0.01, z - 0.05], [0, 0, sd * 0.3]);
  put(parent, box(w * 0.35, w * 0.1, 0.05), G(0xffffff), [x - sd * w * 0.12, y - 0.04, z - 0.08], [0, 0, sd * 0.3]);
  put(parent, box(w * 1.25, w * 0.26, 0.32), bmat, [x + sd * 0.02, y + w * 0.34, z + 0.04], [0, 0, sd * 0.45]);
};
// ---- BODY: hunched, front raised
put(root, box(2.0, 1.8, 1.7), FUR, [0, 2.0, 0.65]);
put(root, box(1.85, 1.75, 1.3), FUR, [0, 2.65, -0.65], [0.15, 0, 0]);
put(root, box(1.5, 0.9, 2.4), FUR3, [0, 1.25, 0.1]); // lighter belly
put(root, box(1.3, 1.3, 0.1), FUR3, [0, 2.4, -1.35], [0.15, 0, 0]); // chest
put(root, box(1.5, 0.14, 1.8), FUR2, [0, 2.97, 0.6]); // darker back
// scruffy slope fur tufts leaning back over the back
[[-0.5, 3.05, -0.2], [0.5, 3.05, -0.2], [0, 3.35, -0.55], [-0.6, 3.0, 0.5], [0.6, 3.0, 0.5], [-0.3, 3.0, 1.25], [0.3, 3.0, 1.25]].forEach(([x, y, z], i) => {
  put(root, slope(0.4, 0.5, 0.5), i % 3 ? FUR2 : FUR3, [x, y + 0.2, z], [0, 0, x * 0.4]);
});
// glowing mutation pustules + zig-zag veins
[[1, 2.3, 0.3, 0.26], [-1, 2.0, 0.9, 0.22], [1, 1.7, 1.1, 0.18], [-1, 2.75, -0.5, 0.2], [1, 2.9, -0.8, 0.16]].forEach(([sd, y, z, r]) => {
  put(root, box(0.12, r, r), TOX, [sd * 1.02, y, z]);
  put(root, box(0.1, r * 0.45, r * 0.45), TOX2, [sd * 1.1, y + r * 0.1, z - r * 0.1]);
});
[-1, 1].forEach((sd) => {
  bar(root, [sd * 1.02, 2.6, 0.9], [sd * 1.02, 2.2, 1.2], 0.05, 0.07, TOX3);
  bar(root, [sd * 1.02, 2.2, 1.2], [sd * 1.02, 1.8, 0.9], 0.05, 0.07, TOX3);
  bar(root, [sd * 1.02, 1.8, 0.9], [sd * 1.02, 1.45, 1.25], 0.05, 0.07, TOX3);
});
// RUSTY SCRAP ARMOUR: shoulder plates with hazard stripes, rivets, a bolt spike
[-1, 1].forEach((sd) => {
  put(root, box(0.6, 0.25, 1.2), RUST, [sd * 0.85, 3.5, -0.7], [0, 0, -sd * 0.45]);
  put(root, box(0.3, 0.7, 1.15), RUST2, [sd * 1.08, 3.05, -0.7]);
  for (let k = 0; k < 4; k++) put(root, box(0.12, 0.72, 0.16), k % 2 ? MET2 : HAZ, [sd * 1.25, 3.05, -1.1 + k * 0.27], [0.4, 0, 0]);
  [-0.45, 0.45].forEach((z) => put(root, box(0.1, 0.1, 0.1), MET, [sd * 1.25, 2.68, -0.7 + z]));
  put(root, slope(0.2, 0.2, 0.5), MET, [sd * 1.15, 3.75, -0.8], [Math.PI / 2, 0, -sd * 0.7]);
});
// TOXIC CANISTER strapped on the back, tubes into the body
const CN = [0, 3.85, 0.75];
put(root, box(0.8, 1.2, 0.8), TOX, CN, [0.3, 0, 0]);
put(root, box(0.95, 0.2, 0.95), MET2, [CN[0], CN[1] + 0.58, CN[2] - 0.18], [0.3, 0, 0]);
put(root, box(0.95, 0.2, 0.95), MET2, [CN[0], CN[1] - 0.58, CN[2] + 0.18], [0.3, 0, 0]);
[-1, 1].forEach((sd) => put(root, box(0.08, 1.0, 0.08), MET, [sd * 0.42, CN[1], CN[2] - 0.42], [0.3, 0, 0]));
put(root, slope(0.22, 0.22, 0.35), RUST, [CN[0], CN[1] + 0.85, CN[2] - 0.25], [Math.PI / 2 + 0.3, 0, 0]);
put(root, box(2.1, 0.18, 0.3), RUST2, [0, 2.95, 0.95]); // the strap over the back
[-1, 1].forEach((sd) => put(root, box(0.1, 1.6, 0.3), RUST2, [sd * 1.03, 2.15, 0.95]));
put(root, box(0.35, 0.35, 0.12), MET, [0, 1.5, 1.52]); // buckle
[-1, 1].forEach((sd) => {
  bar(root, [sd * 0.35, 3.35, 0.95], [sd * 0.8, 3.15, 1.2], 0.12, 0.12, MET2);
  bar(root, [sd * 0.8, 3.15, 1.2], [sd * 1.0, 2.6, 1.15], 0.12, 0.12, MET2);
});
// ---- HIND LEGS: big hopping haunches, long feet
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.05, 2.25, 1.0], { type: 'leg', phase: sd });
  put(L, box(0.8, 1.4, 1.5), FUR, [sd * 1.05, 1.55, 1.0]);
  put(L, box(0.84, 0.14, 1.0), FUR2, [sd * 1.06, 2.2, 1.05]);
  put(L, box(0.45, 0.8, 0.45), FUR2, [sd * 1.08, 0.6, 1.35]);
  put(L, box(0.5, 0.12, 0.5), RUST, [sd * 1.08, 0.7, 1.35]);
  put(L, box(0.55, 0.24, 1.5), SKIN2, [sd * 1.08, 0.12, 0.75]);
  [-1, 0, 1].forEach((c) => put(L, slope(0.12, 0.12, 0.25), DARK, [sd * 1.08 + c * 0.17, 0.08, -0.12], [0, 0, 0]));
});
// ---- FRONT LEGS: thin clawed arms, rusty bracers
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.75, 2.45, -1.1], { type: 'leg', phase: sd });
  put(L, box(0.55, 0.7, 0.6), FUR, [sd * 0.75, 2.1, -1.1]);
  bar(L, [sd * 0.75, 1.9, -1.15], [sd * 0.8, 0.25, -1.4], 0.36, 0.36, FUR3);
  put(L, box(0.44, 0.45, 0.44), RUST, [sd * 0.79, 0.85, -1.33]);
  put(L, box(0.14, 0.14, 0.06), TOX, [sd * 0.79, 0.85, -1.57]);
  put(L, box(0.42, 0.18, 0.55), SKIN, [sd * 0.8, 0.09, -1.55]);
  [-1, 0, 1].forEach((c) => put(L, slope(0.08, 0.1, 0.2), DARK, [sd * 0.8 + c * 0.13, 0.06, -1.9]));
});
// ---- TAIL: long, segmented blocks with glowing bands, spiked toxic barb
const tail = joint('Tail', [0, 2.0, 1.5], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = [[0, 1.9, 1.6], [0, 1.55, 2.35], [0, 1.45, 3.15], [0, 1.65, 3.9], [0, 2.2, 4.5], [0, 2.95, 4.75], [0, 3.7, 4.6], [0, 4.3, 4.2]];
for (let i = 0; i < tp.length - 1; i++) {
  const w = 0.42 - i * 0.035;
  bar(tail, tp[i], tp[i + 1], w, w, i % 2 ? SKIN : SKIN2);
  if (i % 2 === 1) bar(tail, [tp[i][0], tp[i][1], tp[i][2]], [(tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2], w + 0.1, w + 0.1, TOX).scale.set(1, 0.3, 1);
}
const TT = tp[tp.length - 1];
put(tail, box(0.45, 0.7, 0.45), TOX, [TT[0], TT[1] + 0.2, TT[2] - 0.1], [0, Math.PI / 4, 0]);
put(tail, box(0.3, 0.3, 0.3), TOX2, [TT[0], TT[1] + 0.65, TT[2] - 0.1], [Math.PI / 4, 0, Math.PI / 4]);
[-1, 1].forEach((sd) => put(tail, slope(0.14, 0.14, 0.45), MET, [TT[0] + sd * 0.4, TT[1] + 0.2, TT[2] - 0.1], [0, sd * Math.PI / 2, 0]));
put(tail, slope(0.14, 0.14, 0.45), MET, [TT[0], TT[1] + 0.2, TT[2] + 0.3], [0, Math.PI, 0]);
// ---- HEAD: long snout, incisors, slit eyes, ragged ears, bolt crown
const head = joint('Head', [0, 3.25, -1.35], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.6 });
put(head, box(1.65, 1.35, 1.5), FUR, [0, 3.8, -1.95]);
put(head, box(1.0, 0.65, 0.9), FUR3, [0, 3.5, -3.0]); // snout
put(head, box(0.7, 0.5, 0.55), FUR3, [0, 3.48, -3.65]); // snout tip
put(head, box(0.35, 0.25, 0.14), SKIN2, [0, 3.62, -3.95]); // nose
put(head, box(0.1, 0.1, 0.06), TOX, [0, 3.62, -4.04]);
put(head, box(0.75, 0.25, 0.9), FUR2, [0, 3.05, -3.1], [-0.15, 0, 0]); // lower jaw
put(head, box(0.9, 0.05, 0.05), DARK, [0, 3.22, -3.6]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.16, 0.45, 0.1), TOOTH, [sd * 0.09, 3.05, -3.88], [-0.1, 0, 0]); // big yellowed incisors
  fEye(head, sd * 0.43, 4.0, -2.73, sd, 0.5, TOX, FUR2);
  [3.5, 3.38].forEach((y) => put(head, box(0.8, 0.03, 0.03), FUR2, [sd * 0.7, y, -3.5], [0, sd * 0.3, sd * (y - 3.44) * 2]));
  // ragged ears: big slabs, pink inside, a notch, a nut earring
  put(head, box(0.12, 1.0, 1.0), FUR2, [sd * 1.05, 4.6, -1.6], [0, -sd * 0.4, -sd * 0.4]);
  put(head, box(0.06, 0.7, 0.7), SKIN, [sd * 1.0, 4.6, -1.7], [0, -sd * 0.4, -sd * 0.4]);
  put(head, box(0.14, 0.25, 0.25), DARK, [sd * 1.28, 4.98, -1.5], [0, -sd * 0.4, -sd * 0.4 + 0.785]);
  put(head, box(0.16, 0.16, 0.16), MET, [sd * 1.4, 4.1, -1.75]);
  put(head, box(0.04, 0.12, 0.04), DARK, [sd * 1.4, 4.1, -1.84]);
  bar(head, [sd * 0.6, 3.6, -2.72], [sd * 0.85, 3.35, -2.3], 0.05, 0.05, TOX3); // a glowing scar vein
});
// BOLT CROWN: a crimped bottle-cap rim, rusty bolts, a glowing toxic shard
put(head, box(1.3, 0.28, 1.3), RUST, [0, 4.6, -1.95]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const ex = Math.cos(a), ez = Math.sin(a);
  const sc = 0.68 / Math.max(Math.abs(ex), Math.abs(ez));
  put(head, box(0.14, 0.32, 0.14), k % 2 ? RUST2 : HAZ, [ex * sc, 4.58, -1.95 + ez * sc]);
}
[[-0.4, -2.4], [0, -2.5], [0.4, -2.4], [-0.45, -1.7], [0.45, -1.7]].forEach(([x, z], k) => {
  const h = k === 1 ? 0.8 : 0.55;
  put(head, box(0.12, h, 0.12), MET, [x, 4.74 + h / 2, z]);
  put(head, box(0.24, 0.12, 0.24), MET2, [x, 4.76 + h, z]);
});
put(head, box(0.32, 0.6, 0.32), TOX, [0, 5.1, -1.95], [0, Math.PI / 4, 0]);
put(head, box(0.22, 0.22, 0.22), TOX2, [0, 5.5, -1.95], [Math.PI / 4, 0, Math.PI / 4]);
// ---- VFX
fx('Head', [0, 2.95, -3.55], 'drip', { rate: 5, color: 0x7dff2a, color2: 0x3adf1a, light: 3 });
fx('body', [CN[0], CN[1] + 0.85, CN[2] - 0.3], 'bubbles', { rate: 5, color: 0xb8ff6a, color2: 0x7dff2a });
// ---- ITS OWN TRICKS
act('Toxic Hop', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.35, t1: 1.4 },
]);
act('Gnaw', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 9, t0: 0.15, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Barb Whip', 1.6, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 1.2, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Rad Rage', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.3, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.8 },
]);
// ==== MODEL END
