// META {"name":"Tornado Ferret","rarity":"Legendary","egg":"Storm","anim":"Fox","accent":"#7ff3ff","bg":"#141c2c","cam":[6,4.0,-10],"look":[0,2.3,0.4]}
// ==== MODEL START
// TORNADO FERRET v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A long slinky storm-grey ferret: chest / long middle
// / hips with a darker saddle, a white chest + belly + throat, a neck; a skull with a darker brow, a stepped white
// muzzle, white cheek blocks, glowing cyan almond eyes, coral-lined stepped ears and a wild white tuft of slopes,
// gold-framed storm-pilot goggles with GLOWING cyan lenses pushed up on its forehead. Its stepped tail curls up into a
// spinning block TORNADO funnel wrapped in a glowing wind spiral with whirling debris. Legendary trim: glowing square
// wind swirls on its flanks, a glowing lightning zig-zag down its spine, a gold collar with a lightning pendant,
// gold cuffs with glowing bands.
const FUR = S(0x4f5677), FUR2 = S(0x3b405c), FUR3 = S(0x646c90), WHT = S(0xe6e9f2), WHT2 = S(0xc9cfdd), EAR = S(0xff8a84);
const GOLD = S(0xffc63d), GOLD2 = S(0xd8962a), CLOUD = S(0xb6c4e2), CLOUD2 = S(0x8d9fc8), STRAP = S(0x4a3a6a), LEAF = S(0x6fd35b), CLAW = S(0xf2dca0);
const SOCK = P(0x0e1020), BLK = P(0x0a0a14), SHINE = P(0xffffff), NOSE = P(0x5a2a30), DRK = P(0x2a2a3a);
const WIND = G(0x7ff3ff), BOLT = G(0xffe95a), GEM = G(0xb47bff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// BODY: a long low ferret body, a darker saddle, white belly + chest
put(root, box(1.4, 1.3, 1.1), FUR, [0, 1.75, -1.35]);
put(root, box(1.3, 1.15, 1.8), FUR, [0, 1.6, 0.1]);
put(root, box(1.4, 1.25, 1.0), FUR, [0, 1.65, 1.5]);
put(root, box(1.0, 0.12, 3.6), FUR2, [0, 2.24, 0.1]);
put(root, box(0.95, 0.12, 3.4), WHT, [0, 1.0, 0.1]);
put(root, box(1.0, 1.0, 0.12), WHT, [0, 1.68, -1.92]);
// neck with a white throat
bar(root, [0, 2.0, -1.5], [0, 2.65, -2.1], 1.0, 0.95, FUR);
bar(root, [0, 1.85, -1.85], [0, 2.45, -2.45], 0.6, 0.5, WHT);
// glowing square wind swirls on the flanks
[-1, 1].forEach((sd) => {
  const x = sd * 0.68;
  // a square spiral: [horizontal?, centre dz, centre dy, length]
  [[1, 0, 0.4, 0.95], [0, 0.45, 0.03, 0.8], [1, 0.08, -0.35, 0.8], [0, -0.3, -0.07, 0.62], [1, -0.05, 0.2, 0.55], [0, 0.2, 0.05, 0.36]].forEach(([hz, dz, dy, l]) => {
    put(root, box(0.06, hz ? 0.08 : l, hz ? l : 0.08), WIND, [x, 1.6 + dy, 0.1 + dz]);
  });
});
// a glowing lightning zig-zag down the spine
[[-1.1, 0.2, 0.5], [-0.55, -0.2, -0.5], [0.0, 0.2, 0.5], [0.55, -0.2, -0.5], [1.1, 0.2, 0.5], [1.6, 0, 0]].forEach(([z, x, r]) => put(root, box(0.12, 0.06, 0.6), BOLT, [x * 0.6, 2.33, z], [0, r, 0]));
// gold collar + a glowing lightning pendant
bar(root, [0, 2.2, -1.65], [0, 2.4, -1.85], 1.1, 1.05, GOLD, 0.05);
put(root, box(0.26, 0.26, 0.12), GOLD2, [0, 2.0, -2.2]);
put(root, box(0.1, 0.3, 0.08), BOLT, [0.05, 1.8, -2.24], [0, 0, -0.4]);
put(root, box(0.2, 0.08, 0.08), BOLT, [0, 1.68, -2.24]);
put(root, box(0.1, 0.3, 0.08), BOLT, [-0.04, 1.52, -2.24], [0, 0, -0.4]);
// tail: stepped blocks curling up from the hips (the tornado sits on its tip)
const TPT = [[0, 1.85, 1.9], [0, 2.1, 2.5], [0, 2.6, 2.95], [0, 3.15, 3.15]];
for (let i = 0; i < TPT.length - 1; i++) bar(root, TPT[i], TPT[i + 1], 0.7 - i * 0.08, 0.7 - i * 0.08, i % 2 ? FUR3 : FUR, 0.25);
put(root, box(0.55, 0.3, 0.55), WHT2, [0, 3.25, 3.15]);
// HEAD (looks around)
const head = joint('Head', [0, 2.75, -2.0], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.4 });
put(head, box(1.6, 1.28, 1.4), FUR, [0, 3.15, -2.5]);
put(head, box(1.3, 0.16, 1.1), FUR2, [0, 3.84, -2.45]); // crown
put(head, box(1.55, 0.2, 0.3), FUR2, [0, 3.62, -3.05]); // brow
put(head, box(0.85, 0.45, 0.5), WHT, [0, 2.85, -3.35]); // muzzle
put(head, box(0.55, 0.35, 0.3), WHT, [0, 2.88, -3.7]); // muzzle tip
put(head, box(0.3, 0.2, 0.14), NOSE, [0, 3.02, -3.86]);
put(head, box(0.5, 0.04, 0.05), DRK, [0, 2.75, -3.86]);
[-1, 1].forEach((sd) => {
  put(head, box(0.4, 0.5, 0.6), WHT, [sd * 0.62, 2.8, -2.95]); // cheeks
  // glowing almond eyes: dark socket, cyan iris tucked in, a pupil, an angled brow
  put(head, box(0.52, 0.3, 0.06), SOCK, [sd * 0.4, 3.32, -3.19]);
  put(head, box(0.3, 0.24, 0.06), WIND, [sd * 0.33, 3.31, -3.225]);
  put(head, box(0.1, 0.12, 0.05), BLK, [sd * 0.31, 3.3, -3.26]);
  put(head, box(0.06, 0.06, 0.04), SHINE, [sd * 0.38, 3.37, -3.28]);
  put(head, box(0.55, 0.1, 0.1), FUR2, [sd * 0.4, 3.5, -3.22], [0, 0, -sd * 0.22]);
  // whiskers
  [0.05, -0.07].forEach((dy) => put(head, box(0.55, 0.03, 0.03), WHT2, [sd * 0.7, 2.92 + dy, -3.45], [0, sd * 0.2, sd * dy * 2]));
  // stepped round ears, coral inside
  put(head, box(0.5, 0.42, 0.25), FUR2, [sd * 0.68, 3.85, -2.2], [0, 0, -sd * 0.3]);
  put(head, box(0.34, 0.25, 0.22), FUR2, [sd * 0.78, 4.12, -2.2], [0, 0, -sd * 0.3]);
  put(head, box(0.3, 0.3, 0.05), EAR, [sd * 0.7, 3.92, -2.34], [0, 0, -sd * 0.3]);
});
// a wild white tuft of slopes sweeping back
[[-0.25, 0.3], [0, 0], [0.25, -0.3]].forEach(([x, ry], i) => put(head, slope(0.3, 0.45 - (i % 2) * -0.1, 0.65), i % 2 ? WHT : WHT2, [x, 3.95, -2.15], [0, ry, 0]));
// GOGGLES pushed up on the forehead: a strap, gold frames, glowing lenses, a gem on the bridge
put(head, box(1.58, 0.16, 1.43), STRAP, [0, 3.62, -2.48]);
[-1, 1].forEach((sd) => {
  put(head, box(0.56, 0.5, 0.18), GOLD, [sd * 0.36, 3.9, -3.02], [-0.5, 0, 0]);
  put(head, box(0.4, 0.34, 0.06), WIND, [sd * 0.36, 3.94, -3.12], [-0.5, 0, 0]);
  put(head, box(0.12, 0.12, 0.04), SHINE, [sd * 0.3, 4.0, -3.16], [-0.5, 0, 0]);
});
put(head, box(0.2, 0.1, 0.14), GOLD2, [0, 3.9, -3.02], [-0.5, 0, 0]);
put(head, box(0.14, 0.14, 0.14), GEM, [0, 3.98, -3.1], [Math.PI / 4, 0, Math.PI / 4]);
// TORNADO (spins on the tail tip): a stepped funnel of cloud blocks, a glowing wind spiral, whirling debris
const TW = [0, 3.2, 3.15];
const tw = joint('Twister', TW, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 3.2 });
for (let k = 0; k < 7; k++) {
  const w = 0.42 + k * 0.15;
  put(tw, box(w, 0.3, w), k % 2 ? CLOUD : CLOUD2, [TW[0] + (k % 2 ? 0.07 : -0.07), TW[1] + 0.25 + k * 0.27, TW[2]], [0, k * 0.35, 0]);
}
for (let i = 0; i < 14; i++) {
  const u = i / 13, a = u * Math.PI * 4, r = 0.38 + u * 0.55;
  put(tw, box(0.16, 0.1, 0.32), WIND, [TW[0] + Math.cos(a) * r, TW[1] + 0.25 + u * 1.65, TW[2] + Math.sin(a) * r], [0, -a, 0]);
}
[[0, 'leaf'], [2.1, 'bolt'], [4.2, 'puff']].forEach(([a, kind]) => {
  const p = [TW[0] + Math.cos(a) * 1.1, TW[1] + 1.95, TW[2] + Math.sin(a) * 1.1];
  if (kind === 'leaf') put(tw, box(0.4, 0.06, 0.2), LEAF, p, [0.4, a, 0.5]);
  if (kind === 'puff') put(tw, box(0.36, 0.3, 0.32), CLOUD, p, [0, a, 0]);
  if (kind === 'bolt') {
    put(tw, box(0.1, 0.3, 0.08), BOLT, [p[0] + 0.05, p[1] + 0.12, p[2]], [0, 0, -0.4]);
    put(tw, box(0.1, 0.3, 0.08), BOLT, [p[0] - 0.05, p[1] - 0.12, p[2]], [0, 0, -0.4]);
  }
});
// LEGS: short chunky legs, dark paws, little claws, gold cuffs with a glowing band
[[-1.3, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    // legs vs body (BLOCK_GUIDE rule 8): front legs 0.1 inside the chest, back legs proud haunches
    const x = sd * (fb === 'F' ? 0.4 : 0.52);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.35 : 1.7, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, box(0.52, 0.8, 0.7), FUR, [x, 1.3, z]);
    put(L, box(fb === 'F' ? 0.4 : 0.42, 1.2, 0.42), FUR2, [x, 0.75, z]);
    put(L, box(0.5, 0.18, 0.6), FUR2, [x, 0.09, z - 0.08]);
    [-0.13, 0, 0.13].forEach((dx) => put(L, box(0.07, 0.07, 0.14), CLAW, [x + dx, 0.06, z - 0.43]));
    put(L, box(0.5, 0.16, 0.5), GOLD, [x, 0.48, z]);
    put(L, box(0.52, 0.05, 0.52), WIND, [x, 0.6, z]);
  });
});
// ---- ITS OWN TRICKS
act('Tornado Spin', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.1, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.1, t1: 2.3 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Gust Dash', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.3, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Weasel War Dance', 2.2, [
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.55, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 1.1, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 1.1, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Storm Rear', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.05, t1: 2.1 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 2.5, t0: 0.3, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 2.5, t0: 0.3, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Twister', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
