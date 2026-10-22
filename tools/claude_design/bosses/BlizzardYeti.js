// META {"name":"Blizzard Yeti","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#8fd8ff","bg":"#13202c","cam":[-30,15,-40],"look":[0,9,0]}
// ==== MODEL START
// THE BLIZZARD YETI v2 (owner: "make it look 1000x times better"): a hulking, hunched gorilla-yeti.
// * silhouette: a huge furry shoulder HUMP, the head slung low in FRONT of the chest, long knuckle-dragging arms,
//   short thick legs
// * SHAG: rows of fur strands (cones based on a surface, hanging down + out) layered over the hump, back, sides,
//   arms, hips and head - white with icy-blue tips
// * the face: a deep blue mask under a heavy furry brow, glowing ice eyes (Eyes - they POP; Lids shut them asleep),
//   a big underbite JAW (own bone) with two huge tusks and a frosty beard hung with icicles
// * ram horns curling round its head, a crown of ice crystals, glowing ice crystals bursting out of its forearms
// Every piece sits on / against another - nothing pokes through. 22 bones. Faces -Z, ground y = 0, ~21 tall.
const FUR = S(0xf4f8fc), FUR2 = S(0xe2ebf5), FURB = S(0xc9e2f6), SKIN = S(0x7fb0d9), SKIN2 = S(0x5d8fbf), MASK = S(0x93c0e4);
const HORN = S(0x6b7f99), HORN2 = S(0x52627a), HORN3 = S(0x8597b0), CLAW = P(0x1f2a36), DARK = P(0x0c121a), WHITE = P(0xffffff);
const ICE = G(0x8fe6ff), ICE2 = G(0xd2f6ff), EYE = G(0x5fe8ff), MOUTH = P(0x241a2e), TUSK = S(0xf3efe2);
// ---- skeleton
const HIPS = bone('Hips', null, [0, 5.5, 0.4]);
const SPINE = bone('Spine', 'Hips', [0, 7.4, 0.4]);
const CHEST = bone('Chest', 'Spine', [0, 9.7, 0.5]);
const HEAD = bone('Head', 'Chest', [0, 15.0, -3.6]);
const JAW = bone('Jaw', 'Head', [0, 13.6, -4.6]);
const EYES = bone('Eyes', 'Head', [0, 16.2, -8.4]);
const LIDS = bone('Lids', 'Head', [0, 16.2, -8.4]);
const SH = {}, EL = {}, HA = {}, HI = {}, KN = {}, FO = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 7.0, 14.4, 0.4]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 8.8, 9.2, -0.4]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 9.0, 3.4, -1.0]);
  HI[s] = bone('Hip' + s, 'Hips', [sd * 2.7, 4.6, 0.4]);
  KN[s] = bone('Knee' + s, 'Hip' + s, [sd * 2.9, 2.6, 0.2]);
  FO[s] = bone('Foot' + s, 'Knee' + s, [sd * 2.9, 0.6, -0.4]);
});
// SHAG: a fur strand = a 4-sided cone from p (on a surface) along d; colour cycles white / pale / icy tip
const SHAGC = [FUR, FUR2, FURB];
let shagN = 0;
const shag = (B, p, d, len, r) => spike(B, p, d, len, r || 0.55, SHAGC[(shagN++) % 3], 4);
// a row of strands along a line a -> b, each hanging along d
const shagRow = (B, a, b, n, d, len, r) => {
  for (let k = 0; k < n; k++) {
    const u = n === 1 ? 0.5 : k / (n - 1);
    shag(B, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], d, len * (0.8 + ((k * 5) % 3) * 0.15), r);
  }
};

// ---- hips + belly (short, under the big chest)
put(HIPS, box(7.2, 2.4, 5.2), FUR2, [0, 5.5, 0.4]); // y 4.3..6.7, z -2.2..3.0
put(SPINE, box(8.2, 3.0, 5.8), FUR, [0, 8.2, 0.4]); // y 6.7..9.7, z -2.5..3.3
put(SPINE, box(4.6, 2.6, 0.3), SKIN, [0, 8.2, -2.65]); // belly skin on its front
put(SPINE, box(4.6, 0.12, 0.06), SKIN2, [0, 8.2, -2.83]); // a fold line across it
[-1, 1].forEach((sd) => shagRow(HIPS, [sd * 3.6, 6.2, -1.6], [sd * 3.6, 6.2, 2.4], 3, [sd, -0.8, 0], 1.3)); // hip shag
shagRow(HIPS, [-3.0, 4.3, -2.2], [3.0, 4.3, -2.2], 5, [0, -1, -0.25], 1.0, 0.5); // a fur hem hanging off the hips' front edge

// ---- chest: a huge hunched barrel, the shoulder hump on top of it, blue skin on its front
put(CHEST, box(13.0, 6.0, 8.0), FUR, [0, 12.7, 0.5]); // y 9.7..15.7, x -6.5..6.5, z -3.5..4.5
put(CHEST, box(10.0, 3.0, 5.0), FUR2, [0, 17.2, 1.8]); // the HUMP: y 15.7..18.7, z -0.7..4.3
put(CHEST, box(7.0, 1.2, 3.6), FURB, [0, 19.3, 2.0]); // its crest: y 18.7..19.9
put(CHEST, box(7.4, 3.6, 0.3), SKIN, [0, 11.9, -3.65]); // chest skin: y 10.1..13.7 on the front (z -3.5..-3.8)
put(CHEST, box(0.14, 3.4, 0.06), SKIN2, [0, 11.9, -3.83]); // pec line
put(CHEST, box(7.2, 0.14, 0.06), SKIN2, [0, 12.2, -3.83]);
// shag: over the hump's edges + crest, down the back, along the chest's sides and its bottom edge
shagRow(CHEST, [-4.8, 18.7, -0.7], [4.8, 18.7, -0.7], 7, [0, -0.5, -1], 1.4); // the hump's front lip, over the shoulders
shagRow(CHEST, [-3.4, 19.9, 0.4], [3.4, 19.9, 0.4], 5, [0, 0.2, -1], 1.2); // crest, sweeping forward
for (let i = 0; i < 4; i++) shagRow(CHEST, [-5.5, 18.0 - i * 2.2, 4.5], [5.5, 18.0 - i * 2.2, 4.5], 6, [0, -0.7, 1], 1.6); // the back
for (let i = 0; i < 2; i++) [-1, 1].forEach((sd) => shagRow(CHEST, [sd * 6.5, 12.4 - i * 1.6, -2.6], [sd * 6.5, 12.4 - i * 1.6, 3.6], 4, [sd, -0.7, 0], 1.4)); // sides (below the shoulders)
shagRow(CHEST, [-6.0, 9.7, -3.0], [6.0, 9.7, -3.0], 8, [0, -1, -0.35], 1.2, 0.5); // fur hanging off the chest's bottom edge
// ice crystals bursting out of the hump's back
[[-2.8, 0.9], [0, 1.35], [2.8, 0.9]].forEach(([x, k]) => {
  spike(CHEST, [x, 18.2, 4.3], [x * 0.1, 0.8, 0.6], 3.0 * k, 0.75 * k, ICE, 5);
  spike(CHEST, [x + 0.9, 17.4, 4.3], [x * 0.1 + 0.3, 0.5, 0.8], 1.6 * k, 0.4 * k, ICE2, 5);
});

// ---- head: slung low in front of the chest (z -8.3..-3.5), the face mask, a heavy brow, ram horns, ice crown
put(HEAD, box(6.8, 4.4, 4.8), FUR, [0, 16.2, -5.9]); // y 14.0..18.4, z -8.3..-3.5
put(HEAD, box(5.0, 0.4, 3.8), MOUTH, [0, 13.8, -6.1]); // the roof of its mouth under the head: y 13.6..14.0
put(HEAD, box(5.4, 3.0, 0.3), MASK, [0, 15.7, -8.45]); // face mask: y 14.2..17.2, z -8.3..-8.6
put(HEAD, box(7.2, 1.2, 1.4), FUR2, [0, 17.8, -9.0]); // the heavy BROW shelf: y 17.2..18.4, z -8.3..-9.7
shagRow(HEAD, [-3.4, 17.2, -9.4], [-2.6, 17.2, -9.4], 2, [-0.4, -1, -0.3], 0.9, 0.4); // brow shag at its ends only
shagRow(HEAD, [2.6, 17.2, -9.4], [3.4, 17.2, -9.4], 2, [0.4, -1, -0.3], 0.9, 0.4);
[-1, 1].forEach((sd) => put(HEAD, box(2.6, 0.7, 0.15), HORN2, [sd * 1.45, 17.5, -9.78], [0, 0, sd * 0.42])); // heavy furious brows, on the brow shelf's front (a deep V)
put(HEAD, box(1.4, 0.9, 0.6), SKIN2, [0, 15.0, -8.9]); // the nose on the mask: y 14.55..15.45
put(HEAD, box(0.3, 0.3, 0.06), DARK, [-0.35, 14.75, -9.23]);
put(HEAD, box(0.3, 0.3, 0.06), DARK, [0.35, 14.75, -9.23]);
put(HEAD, box(7.4, 1.4, 5.4), FUR2, [0, 19.1, -5.9]); // shaggy top: y 18.4..19.8
shagRow(HEAD, [-3.7, 18.4, -8.1], [-3.7, 18.4, -7.0], 2, [-1, -0.6, 0], 1.2); // shag down the head's sides (in front of the horns)
shagRow(HEAD, [3.7, 18.4, -8.1], [3.7, 18.4, -7.0], 2, [1, -0.6, 0], 1.2);
// the ice crown: crystals out of the top
[[-1.6, 0.8, -0.25], [0, 1.2, 0], [1.6, 0.8, 0.25]].forEach(([x, k, lean]) => spike(HEAD, [x, 19.8, -6.4], [lean, 1, -0.15], 2.6 * k, 0.6 * k, ICE, 5));
[[-2.6, 0.5], [2.6, 0.5]].forEach(([x, k]) => spike(HEAD, [x, 19.8, -5.0], [x * 0.15, 1, 0.2], 2.6 * k, 0.6 * k, ICE2, 5));
// ram horns: out of the head's sides, back over the ears, down and curling forward
[-1, 1].forEach((sd) => {
  put(HEAD, box(1.0, 2.0, 2.0), HORN2, [sd * 3.9, 17.4, -5.6]); // the horn's root block, on the head's side
  chain(HEAD, [[sd * 4.4, 17.6, -5.6], [sd * 5.8, 18.6, -4.6], [sd * 6.6, 17.6, -3.2], [sd * 6.6, 15.6, -3.4], [sd * 6.0, 14.6, -4.8], [sd * 5.6, 15.2, -6.0]], 0.75, 0.3, HORN, 5);
  [[5.8, 18.6, -4.6], [6.6, 16.6, -3.3]].forEach((q, i) => put(HEAD, ball(0.72 - i * 0.08, 1), i ? HORN2 : HORN3, [sd * q[0], q[1], q[2]])); // ridges
});
// eyes (own bone) on the mask, under the brow
[-1, 1].forEach((sd) => {
  // FEROCIOUS (owner: "why do all the facial expressions look the same"): small, deep-set, burning eyes glaring
  // out from under the heavy brow - a beast, not a grumpy face
  put(EYES, box(1.7, 1.2, 0.2), DARK, [sd * 1.45, 16.3, -8.7]); // socket: y 15.7..16.9, z -8.6..-8.8
  put(EYES, box(0.85, 0.5, 0.4), EYE, [sd * 1.3, 16.45, -8.95]); // a small hot glint of an eye (thick so it shows)
  put(EYES, box(0.2, 0.2, 0.06), WHITE, [sd * 1.3 + 0.22, 16.55, -9.18]);
  put(LIDS, box(1.7, 1.2, 0.2), SKIN2, [sd * 1.45, 16.3, -8.7]);
  put(LIDS, box(1.3, 0.16, 0.06), DARK, [sd * 1.45, 16.1, -8.83]);
});
// the jaw (own bone): a big underbite under the head (z -9.0..-4.6), lower fangs, two TUSKS, a frosty beard
put(JAW, box(6.0, 1.6, 4.4), MASK, [0, 12.8, -6.8]); // y 12.0..13.6, z -9.0..-4.6
for (let k = 0; k < 4; k++) spike(JAW, [-1.2 + k * 0.8, 13.6, -8.7], [0, 1, 0], 0.5, 0.18, WHITE, 4); // lower teeth (y 13.6..14.1)
[-1, 1].forEach((sd) => {
  spike(JAW, [sd * 2.4, 13.4, -9.25], [sd * 0.25, 1, -0.25], 2.6, 0.42, TUSK, 5); // the tusks, up past the mask
});
shagRow(JAW, [-2.6, 12.0, -8.6], [2.6, 12.0, -8.6], 6, [0, -1, -0.2], 1.6, 0.5); // the beard
[-1.6, 0, 1.6].forEach((x, i) => spike(JAW, [x, 12.0, -7.4], [0, -1, 0], 1.6 - (i % 2) * 0.5, 0.25, ICE2, 4)); // icicles in it

// ---- arms: long + thick, shag down their outsides, glowing ice crystals out of the forearms, big fists
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  put(SH[s], box(4.6, 4.0, 5.0), FUR2, [sd * 7.6, 15.0, 0.4]); // shoulder: y 13.0..17.0
  shagRow(SH[s], [sd * 9.9, 16.4, -1.6], [sd * 9.9, 16.4, 2.4], 3, [sd, -0.8, 0], 1.6);
  limb(SH[s], [sd * 7.6, 13.2, 0.4], [sd * 8.8, 9.2, -0.4], 2.0, 1.8, FUR, 6); // upper arm
  for (let i = 0; i < 3; i++) shag(SH[s], [sd * (8.0 + 1.9 - i * 0.05), 12.3 - i * 1.2, 0.2], [sd, -0.8, 0.1], 1.3);
  put(EL[s], ball(1.85, 1), FUR2, [sd * 8.8, 9.2, -0.4]); // elbow
  limb(EL[s], [sd * 8.8, 9.2, -0.4], [sd * 9.0, 4.4, -0.9], 1.9, 2.3, FUR, 6); // the big forearm
  for (let i = 0; i < 3; i++) shag(EL[s], [sd * (8.9 + 2.0 + i * 0.12), 8.2 - i * 1.3, -0.6], [sd, -0.7, 0], 1.3);
  // ice crystals bursting out of the forearm's outside + top
  spike(EL[s], [sd * 10.9, 6.6, -0.2], [sd, 0.6, 0.3], 2.4, 0.6, ICE, 5);
  spike(EL[s], [sd * 10.5, 7.6, 0.9], [sd * 0.7, 0.9, 0.7], 1.6, 0.45, ICE2, 5);
  spike(EL[s], [sd * 10.8, 5.4, -1.3], [sd, 0.3, -0.5], 1.4, 0.4, ICE2, 5);
  // the fist: a blue block, knuckles, dark claws (y 0.6..3.4: it nearly drags on the ground)
  put(HA[s], box(3.6, 2.8, 3.6), SKIN, [sd * 9.0, 2.0, -1.0]); // y 0.6..3.4, z -2.8..0.8
  put(HA[s], box(3.8, 0.8, 3.8), FURB, [sd * 9.0, 3.8, -1.0]); // fur cuff on top of it: y 3.4..4.2
  for (let k = 0; k < 3; k++) {
    put(HA[s], box(1.0, 0.9, 0.4), SKIN2, [sd * 9.0 + (k - 1) * 1.15, 2.3, -3.0]); // knuckles, on its front
    spike(HA[s], [sd * 9.0 + (k - 1) * 1.15, 1.5, -2.8], [0, -0.3, -1], 1.0, 0.28, CLAW, 4);
  }
  // legs: thick shaggy thighs, block shins, big feet with claws
  limb(HI[s], [sd * 2.7, 4.6, 0.4], [sd * 2.9, 2.6, 0.2], 2.0, 1.8, FUR2, 6);
  shagRow(HI[s], [sd * 4.6, 4.0, -1.0], [sd * 4.6, 4.0, 1.6], 3, [sd, -0.7, 0], 1.2);
  put(KN[s], box(3.8, 2.2, 3.8), FUR, [sd * 2.9, 1.9, 0.2]); // y 0.8..3.0
  shagRow(KN[s], [sd * 2.9 - 1.5, 3.0, -1.7], [sd * 2.9 + 1.5, 3.0, -1.7], 3, [0, -1, -0.5], 1.0, 0.45);
  put(FO[s], box(4.4, 0.8, 5.8), FURB, [sd * 2.9, 0.4, -0.6]); // y 0..0.8, z -3.5..2.3
  for (let k = 0; k < 3; k++) {
    put(FO[s], box(1.1, 0.7, 0.8), FUR2, [sd * 2.9 + (k - 1) * 1.4, 0.35, -3.9]); // toes
    spike(FO[s], [sd * 2.9 + (k - 1) * 1.4, 0.3, -4.3], [0, -0.2, -1], 0.7, 0.22, CLAW, 4);
  }
});

// ==== ANIMATIONS (degrees): +X arm/leg = forward/up, +X chest/head = lean back/look up, +X jaw = open
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, mix(arms(4, 2, 8), { Chest: [-2, 0, 1], Head: [3, -6, 0], Jaw: [16, 0, 0] })), // (jaw hanging open: a snarl, breathing hard)
  A(1.5, mix(arms(-2, 4, 14), { Chest: [2, 0, -1], Head: [-2, 6, 0], Jaw: [11, 0, 0], Spine: [1, 0, 0] }), { y: 0.25 }),
] });
anim('Walk', { dur: 1.2, loop: true, keys: [
  A(0, mix(arms(0, 4, 14), { ShoulderL: [-28, 0, -4], ShoulderR: [30, 0, 4], HipL: [26, 0, 0], KneeL: [-6, 0, 0], HipR: [-20, 0, 0], FootR: [12, 0, 0], Hips: [0, 6, -3], Chest: [-6, -6, 3], Head: [0, 6, 0] }), { y: -0.4 }),
  A(0.3, mix(arms(0, 4, 14), { HipR: [18, 0, 0], KneeR: [-48, 0, 0], FootR: [18, 0, 0], Hips: [0, 0, 4], Chest: [-6, 0, 0] }), { y: 0.5 }),
  A(0.6, mix(arms(0, 4, 14), { ShoulderL: [30, 0, -4], ShoulderR: [-28, 0, 4], HipR: [26, 0, 0], KneeR: [-6, 0, 0], HipL: [-20, 0, 0], FootL: [12, 0, 0], Hips: [0, -6, 3], Chest: [-6, 6, -3], Head: [0, -6, 0] }), { y: -0.4 }, 'o'),
  A(0.9, mix(arms(0, 4, 14), { HipL: [18, 0, 0], KneeL: [-48, 0, 0], FootL: [18, 0, 0], Hips: [0, 0, -4], Chest: [-6, 0, 0] }), { y: 0.5 }),
] });
// SLEEP: slumped down on its haunches, fists resting on the ground, head sunk on its chest, breathing
const sleepPose = (k) => mix(arms(14, 6, 10), { HipL: [60, 0, -14], HipR: [60, 0, 14], KneeL: [-90, 0, 0], KneeR: [-90, 0, 0], FootL: [30, 0, 0], FootR: [30, 0, 0], Chest: [-10 + k, 0, 0], Head: [-14 + k * 0.5, 6, 4], Jaw: [0, 0, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -2.4 }), A(2, sleepPose(3), { y: -2.2 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -2.4 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Jaw: [16, 0, 0] }), { y: -2.0 }, 'o'),
  A(0.75, mix(arms(10, 8, 20), { KneeL: [-20, 0, 0], KneeR: [-20, 0, 0], HipL: [14, 0, 0], HipR: [14, 0, 0], Head: [6, 14, 0] }), { y: -0.4 }, 'b'),
  A(0.95, mix(arms(10, 8, 20), { Head: [6, -14, 0] })),
  A(1.2, {}),
] });
// ROAR: pounds its chest, then rears up, arms flung wide, jaw WIDE open
const roar = mix(arms(110, 50, 30), { Chest: [18, 0, 0], Head: [24, 0, 0], Jaw: [36, 0, 0], Spine: [8, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.25, mix(arms(80, -14, 100), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.4, mix(arms(70, -24, 120), { Chest: [2, 0, 0], Jaw: [12, 0, 0] }), {}, 'i'),
  A(0.55, mix(arms(80, -14, 100), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.7, mix(arms(70, -24, 120), { Chest: [2, 0, 0], Jaw: [12, 0, 0] }), {}, 'i'),
  A(1.0, roar, { y: 0.8 }, 'b'),
  A(1.15, mix(roar, { Head: [28, 5, 2] }), { y: 0.8 }),
  A(1.3, mix(roar, { Head: [22, -5, -2] }), { y: 0.8 }),
  A(1.45, mix(roar, { Head: [28, 5, 2] }), { y: 0.8 }),
  A(1.7, roar, { y: 0.6 }),
  A(2.3, {}),
] });
// CHARGE: points a clawed fist at you, leaning in, snarling
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { ShoulderR: [90, 0, 6], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -20], Chest: [-8, -18, 0], Head: [-2, -10, 0], Jaw: [18, 0, 0] }, { f: 0.4 }, 'b'),
  A(1.1, { ShoulderR: [93, 0, 4], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -20], Chest: [-10, -20, 0], Head: [-4, -12, 0], Jaw: [14, 0, 0] }, { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
