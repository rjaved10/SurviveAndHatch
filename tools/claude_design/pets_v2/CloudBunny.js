// META {"name":"Cloud Bunny","rarity":"Rare","egg":"Thunderstorm","anim":"Bunny","accent":"#fff04a","bg":"#141a2a","cam":[5,4.2,-9.5],"look":[0,2.8,0]}
// ==== MODEL START
// CLOUD BUNNY v3 (Rare, Thunderstorm) - BLOCK BUILT (BLOCK_GUIDE.md). A lean slate-blue storm hare standing alert:
// chest / middle / higher hips with a darker saddle, a pale belly, big haunches + long hind feet; a big puffy block
// CLOUD MANE round its neck + a cloud bib, a cloud-block tail dripping GLOWING raindrops, long two-tone ears swept
// back by the wind, wide flat eyes, a pale muzzle with a pink nose, and a GLOWING lightning bolt on its forehead.
// Its own little storm cloud of grey blocks floats over its head with a glowing bolt flickering underneath.
const FUR = S(0x5a80d4), FUR2 = S(0x4263ad), FUR3 = S(0x6f93e0), BELLY = S(0xb9c6e2), CLOUD = S(0xdfe7f7), CLOUD2 = S(0xc0cde6);
const STORM = S(0x6f7a99), STORM2 = S(0x58627f), EARIN = S(0xffa8c4);
const WHT = P(0xffffff), BLK = P(0x141a30), IRIS = P(0x2a4c9a), PINK = P(0xff6f9a), DRK = P(0x2a2a4a), TOE = P(0xff9fb8);
const BOLT = G(0xfff04a), RAIN = G(0x5fd8ff);
// a block lightning bolt in the XY plane (three slanted bars), centre c, size s
const zig = (parent, c, s, mat, d) => {
  put(parent, box(0.16 * s, 0.55 * s, d), mat, [c[0] + 0.07 * s, c[1] + 0.26 * s, c[2]], [0, 0, -0.45]);
  put(parent, box(0.36 * s, 0.13 * s, d), mat, [c[0], c[1], c[2]]);
  put(parent, box(0.16 * s, 0.6 * s, d), mat, [c[0] - 0.07 * s, c[1] - 0.28 * s, c[2]], [0, 0, -0.45]);
};
// a glowing raindrop: a diamond + a slope tip on top
const drop = (parent, p, r) => {
  put(parent, box(r, r, r), RAIN, p, [0, Math.PI / 4, Math.PI / 4]);
  put(parent, box(r * 0.45, r * 0.9, r * 0.45), RAIN, [p[0], p[1] + r * 0.7, p[2]]);
};
// BODY: chest, middle, higher hips, a darker saddle, a pale belly
put(root, box(1.3, 1.2, 0.9), FUR, [0, 1.95, -0.5]);
put(root, box(1.2, 1.1, 1.0), FUR, [0, 2.0, 0.35]);
put(root, box(1.4, 1.3, 0.9), FUR, [0, 2.15, 1.15]);
put(root, box(1.0, 0.12, 1.4), FUR2, [0, 2.6, -0.1]);
put(root, box(1.1, 0.12, 0.9), FUR2, [0, 2.84, 1.15]);
put(root, box(0.9, 0.12, 1.9), BELLY, [0, 1.36, 0.35]);
put(root, box(0.9, 0.8, 0.7), FUR, [0, 2.6, -0.8]); // neck
// CLOUD MANE: a ring of puffy blocks round the neck + a cloud bib on the chest
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const s = 0.55 + (k % 3) * 0.08;
  put(root, box(s, s, 0.6), k % 2 ? CLOUD2 : CLOUD, [Math.cos(a) * 0.82, 2.65 + Math.sin(a) * 0.72, -0.85], [0, 0, a]);
}
[[0, 2.1, -1.05, 0.7], [-0.38, 2.3, -1.0, 0.5], [0.38, 2.3, -1.0, 0.5], [0, 1.7, -0.98, 0.5]].forEach(([x, y, z, s]) => put(root, box(s, s, s * 0.8), CLOUD, [x, y, z]));
// TAIL: a cloud-block puff with glowing raindrops dripping off it
const tail = joint('Tail', [0, 2.3, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 3.5 });
put(tail, box(0.8, 0.7, 0.6), CLOUD, [0, 2.45, 1.85]);
put(tail, box(0.5, 0.5, 0.5), CLOUD2, [0.32, 2.3, 2.0]);
put(tail, box(0.5, 0.5, 0.5), CLOUD2, [-0.32, 2.3, 2.0]);
put(tail, box(0.5, 0.45, 0.5), CLOUD, [0, 2.85, 1.95]);
[[-0.22, 1.7, 2.05, 0.16], [0.22, 1.55, 2.15, 0.18]].forEach(([x, y, z, r]) => {
  put(tail, box(0.04, 2.05 - y, 0.04), RAIN, [x, (2.1 + y) / 2, z]);
  drop(tail, [x, y, z], r);
});
// LEGS: long front legs, big hare haunches + long hind feet
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.34, 1.72, -0.6], { type: 'leg', phase: sd });
  put(F, box(0.42, 0.65, 0.46), FUR, [sd * 0.34, 1.4, -0.6]);
  put(F, box(0.36, 1.0, 0.36), FUR3, [sd * 0.34, 0.65, -0.65]);
  put(F, box(0.44, 0.18, 0.55), CLOUD2, [sd * 0.34, 0.09, -0.72]);
  [-0.12, 0, 0.12].forEach((dx) => put(F, box(0.07, 0.07, 0.04), TOE, [sd * 0.34 + dx, 0.1, -1.01]));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.7, 2.3, 1.15], { type: 'leg', phase: -sd });
  put(B, box(0.5, 1.1, 1.15), FUR, [sd * 0.7, 1.75, 1.15]);
  put(B, box(0.06, 0.7, 0.8), FUR2, [sd * 0.97, 1.85, 1.15]); // haunch mark
  put(B, box(0.38, 0.95, 0.38), FUR2, [sd * 0.7, 0.75, 1.45]);
  put(B, box(0.44, 0.2, 1.05), FUR2, [sd * 0.7, 0.1, 1.05]);
  put(B, box(0.4, 0.1, 0.3), CLOUD2, [sd * 0.7, 0.07, 0.48]);
});
// HEAD (tilts): skull, darker brow, pale muzzle, cheek clouds, the forehead bolt
const head = joint('Head', [0, 3.0, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.9 });
put(head, box(1.5, 1.2, 1.25), FUR, [0, 3.55, -1.45]);
put(head, box(1.55, 0.22, 0.32), FUR2, [0, 4.08, -1.95]); // brow
put(head, box(1.3, 0.18, 1.0), FUR2, [0, 4.2, -1.35]); // crown
put(head, box(0.8, 0.45, 0.45), BELLY, [0, 3.18, -2.2]); // muzzle
put(head, box(0.6, 0.2, 0.4), BELLY, [0, 2.92, -2.1]); // jaw
put(head, box(0.26, 0.16, 0.1), PINK, [0, 3.35, -2.45]); // nose
put(head, box(0.04, 0.14, 0.04), DRK, [0, 3.2, -2.44]);
put(head, box(0.42, 0.04, 0.04), DRK, [0, 3.1, -2.44]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.5, 0.32, 0.06), WHT, [sd * 0.4, 3.72, -2.1]);
  put(head, box(0.24, 0.26, 0.06), IRIS, [sd * 0.3, 3.7, -2.135]);
  put(head, box(0.12, 0.16, 0.05), BLK, [sd * 0.28, 3.69, -2.17]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.34, 3.77, -2.19]);
  // wind-swept cloud tufts on the cheeks
  put(head, box(0.45, 0.45, 0.55), CLOUD, [sd * 0.8, 3.3, -1.55]);
  put(head, box(0.35, 0.35, 0.4), CLOUD2, [sd * 0.95, 3.5, -1.2]);
});
zig(head, [0, 4.08, -2.13], 0.6, BOLT, 0.06); // forehead lightning bolt
// EARS: long, two-tone, swept back by the wind
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.42, 4.3, -1.35], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 3.0, phase: sd });
  put(e, box(0.42, 0.4, 0.45), FUR, [sd * 0.45, 4.35, -1.3]);
  put(e, box(0.4, 0.2, 1.5), FUR, [sd * 0.55, 4.72, -0.6], [-0.42, sd * 0.12, 0]);
  put(e, box(0.24, 0.06, 1.15), EARIN, [sd * 0.55, 4.84, -0.66], [-0.42, sd * 0.12, 0]);
  put(e, box(0.42, 0.22, 0.35), FUR2, [sd * 0.62, 5.08, 0.12], [-0.42, sd * 0.12, 0]);
});
// ITS OWN STORM CLOUD: floats + bobs above its head, a glowing bolt beneath
const cloud = joint('Cloud', [0, 5.8, -1.3], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4 });
put(cloud, box(1.4, 0.5, 0.9), STORM, [0, 5.75, -1.3]);
put(cloud, box(0.7, 0.55, 0.7), STORM2, [-0.3, 6.15, -1.3]);
put(cloud, box(0.55, 0.45, 0.6), STORM, [0.32, 6.08, -1.25]);
put(cloud, box(0.5, 0.4, 0.7), STORM2, [0.8, 5.7, -1.3]);
put(cloud, box(0.5, 0.4, 0.7), STORM2, [-0.8, 5.7, -1.3]);
put(cloud, box(1.2, 0.1, 0.8), STORM2, [0, 5.48, -1.3]);
zig(cloud, [0.05, 5.05, -1.3], 0.9, BOLT, 0.12);
// ---- ITS OWN TRICKS
act('Thunder Leap', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.35 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.3, t1: 1.35 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.3, t1: 1.35 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.3, t1: 1.2 },
  { p: 'Cloud', k: 'lift', a: 0.6, c: 'bump', t0: 0.4, t1: 1.5 },
]);
act('Cloud Shake', 1.7, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 7, t0: 0.1, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 1.5 },
]);
act('Storm Spin', 1.6, [
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.1, t1: 1.5 },
]);
act('Alert Ears', 1.8, [
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.1, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 1, t0: 0.3, t1: 1.7 },
]);
// ==== MODEL END
