// META {"name":"Molten Guardian","rarity":"Mythic","egg":"Boss","anim":"Boss","accent":"#ff7a1a","bg":"#1a0e0a","cam":[-42,26,-58],"look":[0,12,0]}
// ==== MODEL START
// THE MOLTEN GUARDIAN (boss of the Volcano gate) - the Volcano's kaiju-style DINOSAUR (owner: "that is not a
// dinosaur"), rebuilt for real animation: near-black hide, a boxy head on a thick neck with a long snout full of
// white teeth, angry yellow eyes under glowing brows, red-orange plates down its head, back and tail, little arms with
// bone claws, a red belly band, yellow glowing slits down its sides, thick clawed legs, a long 4-part tail.
// Same size as the old one (~23 tall, ~31 long). Faces -Z, ground at y = 0.
const HIDE = S(0x1d1311), HIDE2 = S(0x2a1b18), HIDE3 = S(0x352320);
const PLATE = S(0xc8321e), PLATE2 = S(0xe8561c), BAND = S(0x9c1f16);
const BONE_ = P(0xf2e8d6), TEETH = P(0xfff4d6), DARK = P(0x0c0606);
const LAVA = G(0xff7a1a), GOLD = G(0xffcd4f), EYE = G(0xffdb3c);
const slit = (parent, x, y, z, h) => put(parent, box(0.12, h, 0.35), GOLD, [x, y, z]);
// a blocky back plate: red, its top edge glowing orange
const plate = (parent, x, y, z, h, lean) => {
  put(parent, box(0.8, h, 1.7), PLATE, [x, y + h / 2, z], [lean || 0, 0, 0]);
  put(parent, box(0.85, h * 0.32, 1.2), PLATE2, [x, y + h * 0.95, z], [lean || 0, 0, 0]);
  put(parent, ball(0.28, 1), GOLD, [x, y + h * 1.2, z]);
};
// ---- the skeleton
const HIPS = bone('Hips', null, [0, 10, 1.5]);
const SPINE = bone('Spine', 'Hips', [0, 12, -1]);
const CHEST = bone('Chest', 'Spine', [0, 13.5, -4]);
const NECK = bone('Neck', 'Chest', [0, 16, -6.5]);
const HEAD = bone('Head', 'Neck', [0, 17.5, -9]);
const JAW = bone('Jaw', 'Head', [0, 16.2, -10.5]);
const EYES = bone('Eyes', 'Head', [0, 19.75, -13.0]);
const LIDS = bone('Lids', 'Head', [0, 19.75, -13.0]);
const SH = {}, EL = {}, HA = {}, HI = {}, KN = {}, FO = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 3.2, 12.4, -6.4]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 3.6, 10.6, -7.6]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 3.6, 9.5, -8.8]);
  HI[s] = bone('Hip' + s, 'Hips', [sd * 3.1, 8.8, 0.8]);
  KN[s] = bone('Knee' + s, 'Hip' + s, [sd * 3.3, 5.6, -1.4]);
  FO[s] = bone('Foot' + s, 'Knee' + s, [sd * 3.3, 2.1, 0.9]);
});
const T1 = bone('Tail1', 'Hips', [0, 10.2, 4.6]);
const T2 = bone('Tail2', 'Tail1', [0, 8.8, 8.6]);
const T3 = bone('Tail3', 'Tail2', [0, 6.9, 12.2]);
const T4 = bone('Tail4', 'Tail3', [0, 4.8, 15.2]);

// ---- the body: hips, belly (red band), chest - leaning forward like a big theropod
put(HIPS, box(6.6, 5, 6.4), HIDE, [0, 10.2, 2]);
put(HIPS, box(6.9, 1.3, 6.7), BAND, [0, 8.6, 1.8]);
put(SPINE, box(7, 5.6, 5.2), HIDE, [0, 12.2, -1]);
put(SPINE, box(5.2, 4.2, 0.6), HIDE3, [0, 11.4, -3.6]); // belly scales
put(CHEST, box(6.8, 5.6, 5), HIDE, [0, 13.9, -4.6]);
put(CHEST, box(5, 3.6, 0.6), HIDE3, [0, 13.2, -7.1]);
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 3; i++) slit(SPINE, sd * 3.52, 12 - (i % 2) * 0.6, -2.6 + i * 1.3, 1.8);
  for (let i = 0; i < 3; i++) slit(HIPS, sd * 3.32, 10.4 - (i % 2) * 0.6, 0.4 + i * 1.4, 1.8);
  for (let i = 0; i < 2; i++) slit(CHEST, sd * 3.42, 14 - i * 0.5, -5.6 + i * 1.6, 1.6);
});
plate(CHEST, 0, 16.6, -4.6, 2.6, 0.2);
plate(SPINE, 0, 15, -1.4, 2.8, 0.25);
plate(HIPS, 0, 12.7, 1.8, 2.4, 0.3);
// ---- the neck + head: a boxy skull, a long snout, angry eyes, teeth, plates on top
put(NECK, box(4.6, 4.2, 4.4), HIDE2, [0, 16.6, -7]);
plate(NECK, 0, 18.6, -7.4, 2.2, 0.15);
put(HEAD, box(5.6, 4.6, 5), HIDE, [0, 18.6, -10.4]);
put(HEAD, box(4.8, 2.5, 4.4), HIDE2, [0, 17.7, -14.6]); // the snout
put(HEAD, box(4.9, 0.6, 4.5), HIDE3, [0, 19.05, -14.6]);
[-1, 1].forEach((sd) => {
  // (owner: "why is it worried" - the brows must slant DOWN toward the middle: a V, inner ends low = angry)
  // the eyes are their own piece (Eyes - they POP when it notices you); Lids = shut, while it sleeps at its nest
  put(EYES, box(1.6, 0.95, 0.4), EYE, [sd * 1.4, 19.75, -13.08], [0, 0, sd * 0.2]); // (thick so it shows: z -12.88..-13.28)
  put(EYES, box(0.36, 0.8, 0.1), DARK, [sd * 1.2, 19.68, -13.33]); // slit pupil, on the eye's front
  put(LIDS, box(1.7, 1.05, 0.4), HIDE2, [sd * 1.4, 19.75, -13.08], [0, 0, sd * 0.2]); // a scaly lid
  put(LIDS, box(1.4, 0.16, 0.06), DARK, [sd * 1.4, 19.6, -13.31], [0, 0, sd * 0.2]); // the shut line
  put(HEAD, box(1.9, 0.4, 0.24), LAVA, [sd * 1.4, 20.35, -13.0], [0, 0, sd * 0.45]); // angry glowing brows
  put(HEAD, box(0.5, 0.5, 0.2), LAVA, [sd * 1.1, 18.4, -16.85]); // nostrils
  for (let i = 0; i < 4; i++) put(HEAD, box(0.4, 0.75, 0.4), TEETH, [sd * 2.25, 16.25, -16.2 + i * 1.05]); // side teeth
});
for (let i = 0; i < 4; i++) put(HEAD, box(0.42, 0.8, 0.4), TEETH, [-1.4 + i * 0.93, 16.25, -16.75]); // front teeth
put(HEAD, box(4.4, 0.25, 4.2), DARK, [0, 16.45, -14.6]); // the roof of the mouth
plate(HEAD, 0, 20.9, -10.2, 1.9, 0.1);
plate(HEAD, 0, 20.5, -8.4, 1.6, 0.3);
[-1, 1].forEach((sd) => plate(HEAD, sd * 1.6, 20.8, -9.6, 1.3, 0.2));
// the jaw: a heavy lower jaw full of teeth, the glowing lava throat
put(JAW, box(4.4, 1.5, 5.6), HIDE2, [0, 15.5, -13.8]);
for (let i = 0; i < 4; i++) put(JAW, box(0.4, 0.7, 0.4), TEETH, [-1.4 + i * 0.93, 16.55, -16.3]);
[-1, 1].forEach((sd) => { for (let i = 0; i < 3; i++) put(JAW, box(0.4, 0.65, 0.4), TEETH, [sd * 1.95, 16.5, -15.2 + i * 1.1]); });
put(JAW, box(3.4, 0.35, 4.4), LAVA, [0, 16.3, -13.8]);
// ---- the little arms: upper arm, forearm with a red cuff, a hand with two bone claws
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  limb(SH[s], [sd * 3.2, 12.4, -6.4], [sd * 3.6, 10.6, -7.6], 0.95, 0.8, HIDE2, 6);
  limb(EL[s], [sd * 3.6, 10.6, -7.6], [sd * 3.6, 9.5, -8.8], 0.8, 0.7, HIDE2, 6);
  put(EL[s], box(1.7, 0.9, 1.7), BAND, [sd * 3.6, 10.1, -8.2], [0.7, 0, 0]);
  put(HA[s], box(1.3, 1.1, 1.3), HIDE, [sd * 3.6, 9.1, -9.2]);
  for (let k = 0; k < 2; k++) spike(HA[s], [sd * 3.6 + (k - 0.5) * 0.6, 8.7, -9.8], [0, -0.5, -1], 1.3, 0.3, BONE_, 4);
  // the legs: a thick thigh, a shin bent back, a heavy foot with three claws
  limb(HI[s], [sd * 3.1, 8.8, 0.8], [sd * 3.3, 5.6, -1.4], 2.1, 1.75, HIDE, 7);
  slit(HI[s], sd * 5.1, 7.2, -0.3, 2.4);
  limb(KN[s], [sd * 3.3, 5.6, -1.4], [sd * 3.3, 2.1, 0.9], 1.6, 1.3, HIDE2, 7);
  put(FO[s], box(3.4, 1.4, 4.6), HIDE, [sd * 3.3, 0.7, -0.6]);
  for (let k = 0; k < 3; k++) spike(FO[s], [sd * 3.3 + (k - 1) * 1.05, 0.55, -2.9], [0, -0.2, -1], 1.15, 0.36, BONE_, 4);
});
// ---- the tail: four segments, plates + glowing dots along the top, narrowing to a point
chain(T1, [[0, 10.2, 4.6], [0, 8.8, 8.6]], 2.4, 2.0, HIDE, 7);
plate(T1, 0, 11.3, 6.4, 2.0, 0.4);
chain(T2, [[0, 8.8, 8.6], [0, 6.9, 12.2]], 2.0, 1.5, HIDE2, 7);
plate(T2, 0, 9.4, 10.3, 1.6, 0.45);
chain(T3, [[0, 6.9, 12.2], [0, 4.8, 15.2]], 1.5, 1.0, HIDE, 7);
plate(T3, 0, 7.1, 13.6, 1.2, 0.5);
chain(T4, [[0, 4.8, 15.2], [0, 3.2, 18.2]], 1.0, 0.3, HIDE2, 6);
put(T4, ball(0.4, 1), GOLD, [0, 4.9, 16.6]);
fx('Head', [0, 16.4, -14.5], 'embers', { rate: 6 });

// ==== ANIMATIONS (degrees): +X leg = swing it forward; +X spine/chest/hips = rear BACK (up); +X neck/head = look UP;
// -X jaw = open; -X tail = lift it, Y tail = swing it; Z = roll. The Hips are the root: rotating them moves the legs too,
// so a rear-up turns the hip joints back the other way to keep the feet planted.
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const tail = (x, y) => ({ Tail1: [x, y, 0], Tail2: [x * 0.8, y * 1.1, 0], Tail3: [x * 0.6, y * 1.2, 0], Tail4: [x * 0.5, y * 1.3, 0] });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 2.8, loop: true, keys: [
  A(0, mix(arms(4, 6, 10), tail(-3, 9), { Chest: [-2, 0, 0], Neck: [2, -4, 0], Head: [2, -4, 0], Jaw: [-4, 0, 0] })),
  A(1.4, mix(arms(-4, 9, 18), tail(2, -9), { Chest: [2, 0, 0], Neck: [-3, 5, 0], Head: [-2, 4, 0], Jaw: [-10, 0, 0], Spine: [1, 0, 0] }), { y: 0.25 }),
] });
// a heavy stomp: thigh forward, shin folding on the swing, the body rolling onto each leg, the tail swinging against it
anim('Walk', { dur: 1.15, loop: true, keys: [
  A(0, mix(arms(10, 6, 20), tail(-4, -16), { HipL: [28, 0, 0], KneeL: [-8, 0, 0], FootL: [-16, 0, 0], HipR: [-22, 0, 0], KneeR: [-6, 0, 0], FootR: [14, 0, 0], Hips: [0, 5, -3], Chest: [-3, -5, 0], Neck: [-4, 6, 0], Head: [2, 3, 0] }), { y: -0.6 }),
  A(0.29, mix(arms(4, 8, 14), tail(-2, -6), { HipL: [4, 0, 0], KneeL: [-6, 0, 0], HipR: [22, 0, 0], KneeR: [-62, 0, 0], FootR: [22, 0, 0], Hips: [0, 0, 4], Neck: [2, 0, 0] }), { y: 0.7 }),
  A(0.575, mix(arms(10, 6, 20), tail(-4, 16), { HipR: [28, 0, 0], KneeR: [-8, 0, 0], FootR: [-16, 0, 0], HipL: [-22, 0, 0], KneeL: [-6, 0, 0], FootL: [14, 0, 0], Hips: [0, -5, 3], Chest: [-3, 5, 0], Neck: [-4, -6, 0], Head: [2, -3, 0] }), { y: -0.6 }, 'o'),
  A(0.86, mix(arms(4, 8, 14), tail(-2, 6), { HipR: [4, 0, 0], KneeR: [-6, 0, 0], HipL: [22, 0, 0], KneeL: [-62, 0, 0], FootL: [22, 0, 0], Hips: [0, 0, -4], Neck: [2, 0, 0] }), { y: 0.7 }),
] });
// THE ROAR: head drops... then it rears up, neck thrown back, jaws wide, little arms out, shaking the arena
const roarPose = mix(arms(45, 40, 30), tail(-22, 0), { Hips: [10, 0, 0], HipL: [-10, 0, 0], HipR: [-10, 0, 0], Chest: [14, 0, 0], Neck: [32, 0, 0], Head: [22, 0, 0], Jaw: [-55, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.35, mix(arms(-10, 5, 30), tail(10, 0), { Chest: [-10, 0, 0], Neck: [-26, 0, 0], Head: [-12, 0, 0], Jaw: [-8, 0, 0], KneeL: [-24, 0, 0], KneeR: [-24, 0, 0], HipL: [16, 0, 0], HipR: [16, 0, 0] }), { y: -1 }, 'o'),
  A(0.62, roarPose, { y: 0.8 }, 'b'),
  A(0.76, mix(roarPose, { Neck: [36, 4, 3], Head: [25, 0, 0] }), { y: 0.8 }),
  A(0.9, mix(roarPose, { Neck: [29, -4, -3], Head: [20, 0, 0] }), { y: 0.8 }),
  A(1.04, mix(roarPose, { Neck: [36, 4, 3], Head: [25, 0, 0] }), { y: 0.8 }),
  A(1.18, mix(roarPose, { Neck: [29, -4, -3], Head: [20, 0, 0] }), { y: 0.8 }),
  A(1.6, roarPose, { y: 0.6 }),
  A(2.3, mix(arms(4, 6, 12), { Jaw: [-6, 0, 0] })),
] });
// LAVA SLAM (hit 1.2): it crouches, REARS UP tall on its hind legs (tail pressed down, jaws open)... then crashes its
// whole front end down in a stomp that cracks the ground
const rear = mix(arms(110, 35, 20), tail(18, 0), { Hips: [32, 0, 0], HipL: [-30, 0, 0], HipR: [-30, 0, 0], Chest: [14, 0, 0], Neck: [18, 0, 0], Head: [12, 0, 0], Jaw: [-42, 0, 0], FootL: [-14, 0, 0], FootR: [-14, 0, 0] });
anim('LavaSlam', { dur: 1.9, hit: 1.2, keys: [
  A(0, {}),
  A(0.3, mix(arms(-20, 10, 40), tail(6, 0), { Hips: [-6, 0, 0], HipL: [30, 0, 0], HipR: [30, 0, 0], KneeL: [-40, 0, 0], KneeR: [-40, 0, 0], Chest: [-8, 0, 0], Neck: [-14, 0, 0] }), { y: -1.3 }, 'o'),
  A(0.78, rear, { y: 2.2 }, 'b'),
  A(1.02, mix(rear, { Hips: [36, 0, 0], HipL: [-34, 0, 0], HipR: [-34, 0, 0], Neck: [22, 0, 0], Jaw: [-50, 0, 0] }), { y: 2.6 }),
  A(1.2, mix(arms(40, 20, 0), tail(-30, 0), { Hips: [-18, 0, 0], HipL: [48, 0, 0], HipR: [48, 0, 0], KneeL: [-58, 0, 0], KneeR: [-58, 0, 0], FootL: [10, 0, 0], FootR: [10, 0, 0], Chest: [-16, 0, 0], Neck: [-22, 0, 0], Head: [-8, 0, 0], Jaw: [-30, 0, 0] }), { y: -2.4, f: 1.2 }, 'i'),
  A(1.9, mix(arms(30, 18, 10), tail(-10, 0), { Hips: [-14, 0, 0], HipL: [40, 0, 0], HipR: [40, 0, 0], KneeL: [-48, 0, 0], KneeR: [-48, 0, 0], FootL: [8, 0, 0], FootR: [8, 0, 0], Chest: [-12, 0, 0], Neck: [-16, 0, 0], Head: [-6, 0, 0], Jaw: [-16, 0, 0] }), { y: -2, f: 1 }),
] });
// METEOR RAIN (hit 1.4): it throws its head back and bellows at the sky, tail lashing, calling the meteors down
const call = mix(arms(70, 45, 30), tail(-18, 0), { Hips: [14, 0, 0], HipL: [-14, 0, 0], HipR: [-14, 0, 0], Chest: [16, 0, 0], Neck: [48, 0, 0], Head: [28, 0, 0], Jaw: [-60, 0, 0] });
anim('MeteorRain', { dur: 2.1, hit: 1.4, keys: [
  A(0, {}),
  A(0.35, mix(arms(-10, 6, 30), tail(8, 0), { Neck: [-22, 0, 0], Chest: [-8, 0, 0], KneeL: [-22, 0, 0], KneeR: [-22, 0, 0], HipL: [14, 0, 0], HipR: [14, 0, 0] }), { y: -0.9 }, 'o'),
  A(0.7, call, { y: 1 }, 'b'),
  A(0.85, mix(call, tail(-18, 18), { Neck: [52, 4, 0] }), { y: 1 }),
  A(1.0, mix(call, tail(-18, -18), { Neck: [46, -4, 0] }), { y: 1 }),
  A(1.15, mix(call, tail(-18, 18), { Neck: [52, 4, 0] }), { y: 1 }),
  A(1.4, mix(arms(20, 20, 20), tail(4, 0), { Neck: [-10, 0, 0], Head: [-6, 0, 0], Jaw: [-30, 0, 0], Chest: [-6, 0, 0], KneeL: [-18, 0, 0], KneeR: [-18, 0, 0], HipL: [12, 0, 0], HipR: [12, 0, 0] }), { y: -0.6 }, 'i'),
  A(2.1, {}),
] });
// FLAME SWEEP (hit 1.0) = FIRE BREATH: it turns its head away and sucks in a breath (chest swelling)... then sweeps its
// open jaws right across the cone, the whole body and tail following through
anim('FlameSweep', { dur: 1.9, hit: 1.0, keys: [
  A(0, {}),
  A(0.65, mix(arms(10, 20, 30), tail(-6, -26), { Chest: [10, 38, 0], Spine: [4, 14, 0], Neck: [12, 32, 0], Head: [10, 14, 0], Jaw: [-12, 0, 0], HipL: [12, 0, 0], KneeL: [-16, 0, 0] }), { y: 0.5 }, 'b'),
  A(0.95, mix(arms(14, 24, 30), tail(-8, -30), { Chest: [14, 42, 0], Spine: [5, 16, 0], Neck: [16, 36, 0], Head: [12, 16, 0], Jaw: [-18, 0, 0], HipL: [12, 0, 0], KneeL: [-16, 0, 0] }), { y: 0.7 }),
  A(1.32, mix(arms(20, 10, 20), tail(-4, 32), { Chest: [-6, -48, 0], Spine: [-2, -16, 0], Neck: [-12, -42, 0], Head: [-6, -16, 0], Jaw: [-58, 0, 0], HipR: [12, 0, 0], KneeR: [-16, 0, 0] }), { y: -0.4, f: 0.6 }, 'o'),
  A(1.9, {}),
] });
// ERUPTION (hit 1.3): stomp, stomp - then the tail rears high and SLAMS the ground, the jaws snapping at the air
anim('Eruption', { dur: 2.0, hit: 1.3, keys: [
  A(0, {}),
  A(0.22, mix(tail(-6, 0), { HipL: [55, 0, 0], KneeL: [-70, 0, 0], FootL: [18, 0, 0], Hips: [0, 0, 6], Chest: [-4, 0, -3], Neck: [8, 0, 0], Jaw: [-20, 0, 0] }), { y: 0.6 }, 'o'),
  A(0.36, mix({ HipL: [8, 0, 0], KneeL: [-10, 0, 0], Hips: [0, 0, -2], KneeR: [-18, 0, 0], Neck: [-6, 0, 0] }), { y: -0.8 }, 'i'),
  A(0.58, mix(tail(-6, 0), { HipR: [55, 0, 0], KneeR: [-70, 0, 0], FootR: [18, 0, 0], Hips: [0, 0, -6], Chest: [-4, 0, 3], Neck: [8, 0, 0], Jaw: [-20, 0, 0] }), { y: 0.6 }, 'o'),
  A(0.72, mix({ HipR: [8, 0, 0], KneeR: [-10, 0, 0], Hips: [0, 0, 2], KneeL: [-18, 0, 0], Neck: [-6, 0, 0] }), { y: -0.8 }, 'i'),
  A(1.1, mix(arms(30, 20, 30), tail(-45, 0), { Hips: [-10, 0, 0], HipL: [12, 0, 0], HipR: [12, 0, 0], Chest: [-6, 0, 0], Neck: [14, 0, 0], Jaw: [-40, 0, 0] }), { y: 0.6 }, 'b'),
  A(1.3, mix(arms(10, 10, 20), tail(28, 0), { Hips: [-14, 0, 0], HipL: [30, 0, 0], HipR: [30, 0, 0], KneeL: [-40, 0, 0], KneeR: [-40, 0, 0], Chest: [-14, 0, 0], Neck: [-18, 0, 0], Jaw: [-30, 0, 0] }), { y: -1.6 }, 'i'),
  A(2.0, mix(tail(10, 0), { Hips: [-8, 0, 0], HipL: [18, 0, 0], HipR: [18, 0, 0], KneeL: [-26, 0, 0], KneeR: [-26, 0, 0], Neck: [-10, 0, 0] }), { y: -1 }),
] });
// LEAP SLAM (hit 1.9): a deep crouch, it LAUNCHES (neck stretched up, jaws open), tucks its legs up at the top of the
// arc, then dives head-down and lands in a crushing crouch (the game flies it through the air)
anim('LeapSlam', { dur: 2.5, hit: 1.9, keys: [
  A(0, {}),
  A(0.36, mix(arms(-30, 10, 40), tail(18, 0), { Hips: [-10, 0, 0], HipL: [58, 0, 0], HipR: [58, 0, 0], KneeL: [-88, 0, 0], KneeR: [-88, 0, 0], FootL: [26, 0, 0], FootR: [26, 0, 0], Chest: [-10, 0, 0], Neck: [-16, 0, 0], Jaw: [-20, 0, 0] }), { y: -3 }, 'o'),
  A(0.52, mix(arms(90, 30, 10), tail(-20, 0), { Hips: [18, 0, 0], HipL: [-30, 0, 0], HipR: [-30, 0, 0], FootL: [-30, 0, 0], FootR: [-30, 0, 0], Neck: [30, 0, 0], Head: [14, 0, 0], Jaw: [-50, 0, 0] }), { y: 1.5 }, 'i'),
  A(0.95, mix(arms(60, 20, 60), tail(-30, 10), { Hips: [6, 0, 0], HipL: [75, 0, 0], HipR: [75, 0, 0], KneeL: [-110, 0, 0], KneeR: [-110, 0, 0], Neck: [10, 0, 0], Jaw: [-30, 0, 0] })),
  A(1.5, mix(arms(64, 22, 62), tail(-32, -10), { Hips: [4, 0, 0], HipL: [78, 0, 0], HipR: [78, 0, 0], KneeL: [-112, 0, 0], KneeR: [-112, 0, 0], Neck: [8, 0, 0], Jaw: [-34, 0, 0] })),
  A(1.78, mix(arms(30, 20, 10), tail(-10, 0), { Hips: [-22, 0, 0], HipL: [30, 0, 0], HipR: [30, 0, 0], KneeL: [-20, 0, 0], KneeR: [-20, 0, 0], Neck: [-20, 0, 0], Head: [-10, 0, 0], Jaw: [-55, 0, 0] }), {}, 'o'),
  A(1.9, mix(arms(20, 24, 20), tail(14, 0), { Hips: [-16, 0, 0], HipL: [60, 0, 0], HipR: [60, 0, 0], KneeL: [-84, 0, 0], KneeR: [-84, 0, 0], FootL: [24, 0, 0], FootR: [24, 0, 0], Chest: [-14, 0, 0], Neck: [-20, 0, 0], Jaw: [-40, 0, 0] }), { y: -3, f: 0.8 }, 'i'),
  A(2.5, mix(arms(16, 20, 20), tail(8, 0), { Hips: [-12, 0, 0], HipL: [48, 0, 0], HipR: [48, 0, 0], KneeL: [-68, 0, 0], KneeR: [-68, 0, 0], FootL: [18, 0, 0], FootR: [18, 0, 0], Chest: [-10, 0, 0], Neck: [-16, 0, 0], Jaw: [-24, 0, 0] }), { y: -2.3, f: 0.8 }),
] });
// STUNNED (loop): its head hangs low and lolls round, jaw dropped, wobbling on bent knees, tail dragging
anim('Stunned', { dur: 2.2, loop: true, keys: [
  A(0, mix(arms(20, 4, 20), tail(14, 8), { Hips: [-6, 0, 4], Chest: [-10, 0, 4], Neck: [-30, 12, 10], Head: [-16, 10, 14], Jaw: [-34, 0, 0], KneeL: [-26, 0, 0], KneeR: [-16, 0, 0], HipL: [18, 0, 0], HipR: [12, 0, 0] }), { y: -1.3 }),
  A(0.55, mix(arms(24, 2, 24), tail(16, 0), { Hips: [-8, 0, 0], Chest: [-12, 0, 0], Neck: [-36, 0, 0], Head: [-20, 0, 0], Jaw: [-40, 0, 0], KneeL: [-22, 0, 0], KneeR: [-22, 0, 0], HipL: [15, 0, 0], HipR: [15, 0, 0] }), { y: -1.6 }),
  A(1.1, mix(arms(20, 4, 20), tail(14, -8), { Hips: [-6, 0, -4], Chest: [-10, 0, -4], Neck: [-30, -12, -10], Head: [-16, -10, -14], Jaw: [-34, 0, 0], KneeL: [-16, 0, 0], KneeR: [-26, 0, 0], HipL: [12, 0, 0], HipR: [18, 0, 0] }), { y: -1.3 }),
  A(1.65, mix(arms(24, 2, 24), tail(16, 0), { Hips: [-8, 0, 0], Chest: [-12, 0, 0], Neck: [-36, 0, 0], Head: [-20, 0, 0], Jaw: [-40, 0, 0], KneeL: [-22, 0, 0], KneeR: [-22, 0, 0], HipL: [15, 0, 0], HipR: [15, 0, 0] }), { y: -1.6 }),
] });
// FLINCH (a bat hit lands): the head snaps back and away, jaw open in pain
anim('Flinch', { dur: 0.45, keys: [
  A(0, {}),
  A(0.08, mix(arms(-10, 20, 30), tail(-8, 6), { Chest: [8, -6, 0], Neck: [22, -14, 0], Head: [14, -8, 0], Jaw: [-28, 0, 0] }), { y: 0.3, f: -0.6 }, 'o'),
  A(0.45, {}),
] });
// DEATH: it rears back with a last roar, staggers, its legs give way and it topples over onto its side
anim('Death', { dur: 2.6, keys: [
  A(0, {}),
  A(0.35, mix(arms(60, 50, 40), tail(-20, 0), { Hips: [14, 0, 0], HipL: [-14, 0, 0], HipR: [-14, 0, 0], Chest: [14, 0, 0], Neck: [40, 0, 0], Head: [20, 0, 0], Jaw: [-60, 0, 0] }), { y: 0.6, f: -1 }, 'o'),
  A(0.9, mix(arms(40, 60, 50), tail(-6, 20), { Hips: [4, 14, 12], Chest: [6, 10, 8], Neck: [20, 20, 10], Jaw: [-50, 0, 0], KneeL: [-30, 0, 0], HipL: [16, 0, 0] }), { y: 0, f: -1.4 }),
  A(1.6, mix(arms(20, 30, 30), tail(10, 30), { Hips: [-4, 20, 78], HipL: [40, 0, -20], HipR: [10, 0, 20], KneeL: [-40, 0, 0], KneeR: [-20, 0, 0], Chest: [-6, 0, 6], Neck: [-10, 0, 8], Jaw: [-45, 0, 0] }), { y: -4.5, f: -1 }, 'i'),
  A(2.6, mix(arms(10, 40, 20), tail(14, 26), { Hips: [-4, 20, 86], HipL: [30, 0, -26], HipR: [16, 0, 24], KneeL: [-30, 0, 0], KneeR: [-26, 0, 0], Chest: [-4, 0, 6], Neck: [-14, 0, 12], Head: [-8, 0, 10], Jaw: [-36, 0, 0] }), { y: -5.2, f: -1 }),
] });
// LAUGH (you lost): head thrown back, jaws clapping, bouncing on the spot
anim('Laugh', { dur: 0.6, loop: true, keys: [
  A(0, mix(arms(30, 20, 60), tail(-10, 8), { Chest: [10, 0, 0], Neck: [30, 0, 0], Head: [12, 0, 0], Jaw: [-45, 0, 0] }), { y: 0.5 }),
  A(0.3, mix(arms(26, 24, 66), tail(-6, -8), { Chest: [2, 0, 0], Neck: [16, 0, 0], Head: [4, 0, 0], Jaw: [-12, 0, 0] }), { y: -0.2 }, 'o'),
] });
// CHARGE CALL (phase 3: it lunges its head at the lane and roars its disaster on)
anim('Charge', { dur: 1.4, hit: 1.2, keys: [
  A(0, {}),
  A(0.35, mix(arms(40, 30, 10), tail(-14, 0), { Hips: [-8, 0, 0], HipL: [16, 0, 0], HipR: [16, 0, 0], Chest: [-8, -16, 0], Neck: [-6, -14, 0], Head: [6, -6, 0], Jaw: [-55, 0, 0] }), { y: 0.3, f: 0.8 }, 'b'),
  A(1.0, mix(arms(42, 32, 10), tail(-16, 10), { Hips: [-10, 0, 0], HipL: [18, 0, 0], HipR: [18, 0, 0], Chest: [-10, -18, 0], Neck: [-8, -16, 0], Head: [8, -8, 0], Jaw: [-58, 0, 0] }), { y: 0.3, f: 1 }),
  A(1.4, {}),
] });
// SLEEP (loop - the guardian at the nests): lying down, legs folded under it, chin on the ground, tail curled round,
// slow deep breaths (the jaw puffs open a little on each one)
const sleepPose = (k) => mix(arms(40, 10, 70), tail(16, 34), { Hips: [-4, 0, 0], HipL: [70, 0, 0], HipR: [70, 0, 0], KneeL: [-130, 0, 0], KneeR: [-130, 0, 0], FootL: [58, 0, 0], FootR: [58, 0, 0], Chest: [-6 + k, 0, 0], Spine: [k * 0.5, 0, 0], Neck: [-30, 18, 0], Head: [-14, 10, 0], Jaw: [-3 * k, 0, 0] });
anim('Sleep', { dur: 3.6, loop: true, keys: [
  A(0, sleepPose(0), { y: -5.6 }),
  A(1.8, sleepPose(3), { y: -5.3 }),
] });
// WAKE (from Sleep: it jolts up, shakes its head, stands) - then the game plays Roar / the point
anim('Wake', { dur: 1.1, keys: [
  A(0, sleepPose(0), { y: -5.6 }),
  A(0.25, mix(sleepPose(0), { Neck: [10, 0, 0], Head: [10, 0, 0], Jaw: [-30, 0, 0] }), { y: -5.2 }, 'o'),
  A(0.7, mix(arms(10, 10, 20), { Neck: [6, 14, 0], Head: [4, 10, 0], KneeL: [-20, 0, 0], KneeR: [-20, 0, 0], HipL: [14, 0, 0], HipR: [14, 0, 0] }), { y: -0.6 }, 'b'),
  A(0.85, mix(arms(10, 10, 20), { Neck: [6, -14, 0], Head: [4, -10, 0] }), {}),
  A(1.1, {}),
] });
// ==== MODEL END
