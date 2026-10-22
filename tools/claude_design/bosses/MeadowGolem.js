// META {"name":"Meadow Golem","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#7ad94a","bg":"#16221a","cam":[-30,17,-40],"look":[0,9,0]}
// ==== MODEL START
// THE MEADOW GOLEM (Meadow's guardian, redesigned 1000x - owner: "same creatures, way better"): a big friendly-grumpy
// stone golem overgrown by the meadow. Mossy grass cap with flowers, a sapling growing out of its head, vines with
// blossoms down its chest, a glowing green crystal heart, stone brow over glowing green eyes with pink blush, huge
// boulder fists wrapped in moss, stumpy legs with grassy toes, a little mushroom on one shoulder, a bird's nest on
// the other. 21-bone skeleton. Faces -Z, ground y = 0, ~19 tall.
const ROCK = S(0x868a85), ROCK2 = S(0x6b6f6a), ROCK3 = S(0x9da098), DARKROCK = S(0x4f524d);
const MOSS = S(0x63c23c), MOSS2 = S(0x4aa22c), GRASS = S(0x82dd4e), BARK = S(0x7b5634), LEAF = S(0x5bd03e), LEAF2 = S(0x48b331);
const SHROOM = S(0xe0463a), SPOT = P(0xfff4e8), STEM = S(0xf0e2c8), NEST = S(0xa77a43), EGGB = P(0x9fd8ff);
const DARK = P(0x161816), CHEEK = P(0xff9fb4), PETAL1 = P(0xffd43b), PETAL2 = P(0xff7eb6), PETAL3 = P(0xb68cff), PETAL4 = P(0xffffff), PETAL5 = P(0xff9b3d);
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateX(Math.PI / 2); return g; };
const EYE = G(0x8dff6a), HEART = G(0x7dff5a), HEART2 = G(0xdfffcf);
// ---- skeleton
const HIPS = bone('Hips', null, [0, 6.2, 0]);
const SPINE = bone('Spine', 'Hips', [0, 8, 0]);
const CHEST = bone('Chest', 'Spine', [0, 9.6, 0]);
const HEAD = bone('Head', 'Chest', [0, 16.2, -0.4]);
const TREE = bone('Sapling', 'Head', [0, 20.8, 0.2]);
const EYES = bone('Eyes', 'Head', [0, 19.1, -3.4]); // (its own piece: they POP out when it notices you - BossClient)
const LIDS = bone('Lids', 'Head', [0, 19.1, -3.4]); // (closed eyes: shown only while it sleeps)
const GASP = bone('Gasp', 'Head', [0, 17.4, -3.5]); // (the shocked open mouth: shown only in its cartoon take)
const SH = {}, EL = {}, HA = {}, HI = {}, KN = {}, FO = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 5.4, 13.4, 0]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 6.6, 9.6, -0.6]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 6.8, 6.4, -1.0]);
  HI[s] = bone('Hip' + s, 'Hips', [sd * 2.4, 5.4, 0]);
  KN[s] = bone('Knee' + s, 'Hip' + s, [sd * 2.5, 3.0, -0.2]);
  FO[s] = bone('Foot' + s, 'Knee' + s, [sd * 2.5, 1.0, 0]);
});
const flower = (parent, p, col, s) => {
  s = s || 1;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    put(parent, ball(0.28 * s, 1), col, [p[0] + Math.cos(a) * 0.32 * s, p[1] + Math.sin(a) * 0.32 * s, p[2]]);
  }
  put(parent, ball(0.22 * s, 1), PETAL1, [p[0], p[1], p[2] - 0.12 * s]);
};
// ---- hips + belly
put(HIPS, box(7.2, 2.8, 5.4), ROCK2, [0, 6.2, 0]);
put(HIPS, box(7.6, 0.8, 5.8), DARKROCK, [0, 4.9, 0]);
put(SPINE, box(7.8, 2.6, 5.6), ROCK, [0, 8.3, 0]);
// ---- the chest: a big boulder torso, cracked plates, the crystal heart, vines + flowers, the grass cap
put(CHEST, box(10.4, 5.6, 6.6), ROCK, [0, 12.2, 0]);
put(CHEST, box(10.8, 1.3, 7), ROCK3, [0, 9.8, 0]);
put(CHEST, box(4.6, 3.6, 0.8), ROCK3, [-2.6, 12.4, -3.4], [0, 0, 0.06]); // a carved plate
put(CHEST, box(3.6, 2.8, 0.8), ROCK2, [2.9, 11.6, -3.4], [0, 0, -0.08]);
// the heart: a glowing green crystal set in a stone ring
put(CHEST, cylZ(1.5, 0.6, 8), DARKROCK, [0.6, 12.8, -3.7]);
const heart = put(CHEST, new T.OctahedronGeometry(1.1, 0), HEART, [0.6, 12.8, -4.0]); heart.scale.set(0.8, 1.2, 0.6);
put(CHEST, ball(0.35, 1), HEART2, [0.6, 12.9, -4.6]);
// the mossy cap draped over the shoulders, grass tufts poking up
put(CHEST, box(11.2, 1.2, 7.4), MOSS, [0, 15.4, 0]);
put(CHEST, box(10.4, 0.9, 7.6), MOSS2, [0, 14.6, -0.1]);
for (let i = 0; i < 9; i++) {
  const x = -4.6 + i * 1.15;
  spike(CHEST, [x, 15.9, -3.2 + (i % 3) * 0.4], [((i * 7) % 5 - 2) * 0.1, 1, 0], 0.9 + (i % 3) * 0.35, 0.22, GRASS, 4);
}
// moss drips down the front
[-3.8, -1.2, 2.2, 4.0].forEach((x, i) => put(CHEST, box(1.0, 1.4 + (i % 2) * 1.0, 0.5), MOSS2, [x, 13.8 - (i % 2) * 0.5, -3.45]));
// vines with blossoms hanging down the chest
[[-4.2, PETAL5], [-1.6, PETAL3], [2.4, PETAL1], [4.4, PETAL2]].forEach(([x, col], i) => {
  const pts = [[x, 14.6, -3.5], [x + 0.4, 12.6, -3.75], [x - 0.3, 10.6, -3.7], [x + 0.2, 9.4, -3.7]];
  chain(CHEST, pts, 0.13, 0.1, LEAF2, 4);
  put(CHEST, flat(0.45, 0.25, 0.12), LEAF, [x + 0.6, 12.0, -3.85], [0, 0, 0.6]);
  flower(CHEST, [x + 0.2, 10.4 - (i % 2) * 0.8, -3.95], col, 1);
});
put(HEAD, box(4.6, 1.6, 4.2), DARKROCK, [0, 15.9, -0.4]); // a stone neck
// ---- the head: a squat block, a heavy stone brow, glowing eyes, blush, a little mouth, grass on top
put(HEAD, box(6.6, 4.6, 5.8), ROCK3, [0, 18.8, -0.4]);
put(HEAD, box(7.0, 0.9, 6.2), ROCK2, [0, 16.7, -0.4]);
put(HEAD, box(7.2, 1.1, 1.4), DARKROCK, [0, 20.2, -3.4], [-0.12, 0, 0]); // brow
[-1, 1].forEach((sd) => {
  put(EYES, box(1.4, 1.0, 0.3), DARK, [sd * 1.5, 19.1, -3.35]);
  put(EYES, box(1.0, 0.6, 0.3), EYE, [sd * 1.5, 19.15, -3.45], [0, 0, sd * 0.15]);
  put(EYES, box(0.3, 0.3, 0.2), HEART2, [sd * 1.5 - 0.25, 19.3, -3.6]);
  put(HEAD, box(1.0, 0.45, 0.2), CHEEK, [sd * 2.4, 18.1, -3.32]);
});
[-1, 1].forEach((sd) => {
  put(LIDS, box(1.4, 1.0, 0.3), ROCK2, [sd * 1.5, 19.1, -3.35]); // the shut lid, over the socket
  put(LIDS, box(1.1, 0.18, 0.06), DARK, [sd * 1.5, 18.95, -3.53]); // the shut line
});
// the GRUMPY FROWN (owner: "the mouth looks bad" - the thin slit baked into a muddy square): a wide dark mouth
// with its corners bent DOWN, a pale stone lip ridge over it, sitting proud of the face so it reads from afar
put(HEAD, box(1.7, 0.42, 0.2), DARK, [0, 17.55, -3.4]); // the middle: y 17.34..17.76
[-1, 1].forEach((sd) => put(HEAD, box(0.62, 0.42, 0.2), DARK, [sd * 1.05, 17.38, -3.4], [0, 0, sd * 0.55])); // corners bent down
put(HEAD, box(2.2, 0.22, 0.24), ROCK3, [0, 17.88, -3.42]); // the stone lip ridge above it
// the SHOCKED SQUIGGLE (own bone, shown only during its take - owner didn't like the big open "O"): a pale stone
// plate covering the frown, a thin wavy zig-zag mouth on it - the classic cartoon "startled" mouth
put(GASP, box(2.5, 0.95, 0.12), ROCK3, [0, 17.5, -3.56]); // covers the frown + its lip (z -3.5..-3.62)
for (let k = 0; k < 6; k++) put(GASP, box(0.5, 0.16, 0.06), DARK, [-1.03 + k * 0.41, 17.5, -3.65], [0, 0, k % 2 ? -0.6 : 0.6]); // (one joined zig-zag)
put(HEAD, box(7.0, 0.8, 6.2), MOSS, [0, 21.35, -0.4]); // grass cap
for (let i = 0; i < 7; i++) spike(HEAD, [-2.7 + i * 0.9, 21.7, -2.6 + (i % 2) * 0.6], [((i * 3) % 5 - 2) * 0.12, 1, 0], 0.7 + (i % 2) * 0.3, 0.2, GRASS, 4);
flower(HEAD, [2.6, 21.9, -2.9], PETAL2, 0.9);
flower(HEAD, [-2.4, 21.9, -2.7], PETAL4, 0.8);
// ---- the sapling: a crooked trunk, two little branches, three leafy blobs (its own bone: it sways)
chain(TREE, [[0, 20.8, 0.2], [0.3, 22.8, 0.1], [-0.2, 24.8, 0.4]], 0.32, 0.22, BARK, 6);
limb(TREE, [0.2, 23, 0.1], [1.6, 24.2, 0.2], 0.16, 0.1, BARK, 5);
limb(TREE, [0.0, 24, 0.2], [-1.4, 25, 0.5], 0.14, 0.09, BARK, 5);
put(TREE, blob(1.7, 1.2, 1.6, 1), LEAF, [-0.2, 25.8, 0.4]);
put(TREE, blob(1.2, 0.9, 1.1, 1), LEAF2, [1.8, 24.8, 0.2]);
put(TREE, blob(1.1, 0.85, 1.0, 1), LEAF, [-1.6, 25.4, 0.6]);
put(TREE, ball(0.25, 1), SHROOM, [0.5, 26.7, -0.4]); // a little red apple
// ---- shoulders, arms, fists
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  put(SH[s], blob(2.3, 1.9, 2.4, 1), ROCK2, [sd * 5.8, 13.6, 0]);
  put(SH[s], blob(2.4, 0.7, 2.5, 1), MOSS, [sd * 5.9, 15.0, 0]);
  limb(SH[s], [sd * 5.4, 13.4, 0], [sd * 6.6, 9.6, -0.6], 1.5, 1.35, ROCK, 6);
  put(EL[s], blob(1.5, 1.3, 1.5, 1), ROCK2, [sd * 6.6, 9.6, -0.6]);
  limb(EL[s], [sd * 6.6, 9.6, -0.6], [sd * 6.8, 6.4, -1.0], 1.45, 1.7, ROCK3, 6);
  // the fist: a big boulder block with knuckles + a moss band
  put(HA[s], box(3.6, 3.2, 3.6), ROCK, [sd * 6.8, 5.0, -1.2]);
  put(HA[s], box(3.8, 0.8, 3.8), MOSS2, [sd * 6.8, 6.5, -1.2]);
  for (let k = 0; k < 3; k++) put(HA[s], box(1.0, 1.0, 0.7), ROCK2, [sd * 6.8 + (k - 1) * 1.15, 4.6, -3.1]);
  // legs: a stout thigh, a block shin, a wide foot with grassy toes
  limb(HI[s], [sd * 2.4, 5.4, 0], [sd * 2.5, 3.0, -0.2], 1.7, 1.55, ROCK2, 6);
  put(KN[s], box(3.2, 2.4, 3.2), ROCK, [sd * 2.5, 2.0, 0]);
  put(FO[s], box(3.8, 1.2, 4.6), ROCK3, [sd * 2.5, 0.6, -0.4]);
  put(FO[s], box(3.9, 0.4, 1.0), MOSS, [sd * 2.5, 1.3, -2.3]);
});
// the mushroom on the left shoulder, the bird's nest (with a blue egg) on the right
put(SH.L, new T.CylinderGeometry(0.35, 0.45, 1.2, 8), STEM, [-6.4, 15.9, 0.6]);
put(SH.L, new T.SphereGeometry(1.0, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), SHROOM, [-6.4, 16.4, 0.6]);
[[0.3, 0.2], [-0.4, 0.3], [0.1, -0.5]].forEach(([dx, dz]) => put(SH.L, ball(0.16, 1), SPOT, [-6.4 + dx, 17.1, 0.6 + dz]));
put(SH.R, new T.TorusGeometry(0.9, 0.35, 6, 12), NEST, [6.2, 15.6, 0.6], [Math.PI / 2, 0, 0]);
put(SH.R, blob(0.4, 0.5, 0.4, 1), EGGB, [6.2, 15.9, 0.6]);

// ==== ANIMATIONS (degrees): +X arm/leg = forward/up, +X chest/head = lean back/look up. Arms hang at the sides.
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, mix(arms(4, 4, 8), { Chest: [-2, 0, 1], Head: [2, -5, 0], Sapling: [0, 0, 6] })),
  A(1.5, mix(arms(-2, 6, 14), { Chest: [2, 0, -1], Head: [-2, 5, 0], Sapling: [0, 0, -6], Spine: [1, 0, 0] }), { y: 0.2 }),
] });
anim('Walk', { dur: 1.3, loop: true, keys: [
  A(0, mix(arms(0, 6, 14), { ShoulderL: [-22, 0, -6], ShoulderR: [24, 0, 6], HipL: [26, 0, 0], KneeL: [-6, 0, 0], HipR: [-20, 0, 0], FootR: [12, 0, 0], Hips: [0, 5, -3], Chest: [-3, -5, 3], Head: [0, 5, 0], Sapling: [0, 0, 10] }), { y: -0.4 }),
  A(0.33, mix(arms(0, 6, 14), { HipR: [18, 0, 0], KneeR: [-48, 0, 0], FootR: [18, 0, 0], Hips: [0, 0, 4], Chest: [-3, 0, 0], Sapling: [0, 0, 0] }), { y: 0.5 }),
  A(0.65, mix(arms(0, 6, 14), { ShoulderL: [24, 0, -6], ShoulderR: [-22, 0, 6], HipR: [26, 0, 0], KneeR: [-6, 0, 0], HipL: [-20, 0, 0], FootL: [12, 0, 0], Hips: [0, -5, 3], Chest: [-3, 5, -3], Head: [0, -5, 0], Sapling: [0, 0, -10] }), { y: -0.4 }, 'o'),
  A(0.98, mix(arms(0, 6, 14), { HipL: [18, 0, 0], KneeL: [-48, 0, 0], FootL: [18, 0, 0], Hips: [0, 0, -4], Chest: [-3, 0, 0], Sapling: [0, 0, 0] }), { y: 0.5 }),
] });
// SLEEP: sat down cross-legged-ish, slumped, head bowed so the sapling droops, fists resting on the ground, breathing
const sleepPose = (k) => mix(arms(10, 14, 30), { Hips: [0, 0, 0], HipL: [70, 0, -18], HipR: [70, 0, 18], KneeL: [-100, 0, 0], KneeR: [-100, 0, 0], FootL: [30, 0, 0], FootR: [30, 0, 0], Chest: [-14 + k, 0, 0], Head: [-22 + k * 0.5, 8, 4], Sapling: [-8 + k, 0, 6] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -3.6 }), A(2, sleepPose(3), { y: -3.4 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -3.6 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Sapling: [20, 0, 0] }), { y: -3.2 }, 'o'),
  A(0.75, mix(arms(10, 10, 20), { KneeL: [-20, 0, 0], KneeR: [-20, 0, 0], HipL: [14, 0, 0], HipR: [14, 0, 0], Head: [6, 12, 0], Sapling: [0, 0, 14] }), { y: -0.4 }, 'b'),
  A(0.95, mix(arms(10, 10, 20), { Head: [6, -12, 0], Sapling: [0, 0, -14] })),
  A(1.2, {}),
] });
// ROAR (summoning its disaster): it beats its chest - fists pound twice - then throws its arms up and bellows
const roar = mix(arms(150, 35, 20), { Chest: [16, 0, 0], Head: [24, 0, 0], Sapling: [-16, 0, 0], Spine: [6, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.25, mix(arms(70, -10, 100), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.4, mix(arms(60, -20, 120), { Chest: [2, 0, 0] }), {}, 'i'),
  A(0.55, mix(arms(70, -10, 100), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.7, mix(arms(60, -20, 120), { Chest: [2, 0, 0] }), {}, 'i'),
  A(1.0, roar, { y: 0.8 }, 'b'),
  A(1.15, mix(roar, { Head: [28, 4, 2] }), { y: 0.8 }),
  A(1.3, mix(roar, { Head: [22, -4, -2] }), { y: 0.8 }),
  A(1.45, mix(roar, { Head: [28, 4, 2] }), { y: 0.8 }),
  A(1.7, roar, { y: 0.6 }),
  A(2.3, {}),
] });
// CHARGE (pointing its disaster at you): one big fist thrust forward, finger-point, head leaning in
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { ShoulderR: [95, 0, 8], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -20], Chest: [-6, -18, 0], Head: [-4, -10, 0], Sapling: [10, 0, 0] }, { f: 0.4 }, 'b'),
  A(1.1, { ShoulderR: [98, 0, 6], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -20], Chest: [-8, -20, 0], Head: [-6, -12, 0], Sapling: [6, 0, 0] }, { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
