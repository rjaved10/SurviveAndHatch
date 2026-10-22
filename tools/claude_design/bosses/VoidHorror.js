// META {"name":"Void Horror","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#c77dff","bg":"#0d0a1c","cam":[-30,16,-40],"look":[0,11,0]}
// ==== MODEL START
// THE VOID HORROR (Cosmic's guardian, redesigned - owner: "everything from now on 10000x cooler"): an alien from the
// space between the stars. A huge bulbous BRAIN-head of deep violet with glowing magenta ridges, THREE hypnotic eyes
// (spiralling pupils - it is trying to hypnotise you), a crown of floating crystal shards over it, a writhing BEARD of
// little tentacles where a mouth would be. Its body is a hooded MANTLE that is a window into space - dark with
// glowing stars + a swirling galaxy on its chest. Six long tentacles hang below it (it floats), and a ring of tiny
// orbiting planets circles its head. Eyes (POP) / Lids (asleep) / Gasp (its beard flares in its take) are own pieces.
// Faces -Z, ground y = 0, ~24 tall.
const SKIN = S(0x4b2a7a), SKIN2 = S(0x3a1f62), SKIN3 = S(0x6a3fa3), VOIDC = S(0x120c2a), VOID2 = S(0x1d1440), MANT = S(0x2a1a55);
const RIDGE = G(0xff5ad8), STAR = G(0xffffff), STAR2 = G(0x9fd8ff), GAL = G(0xc77dff), GAL2 = G(0x6fe8ff), EYEW = G(0xf2fff0);
const PUP = P(0x1a0838), CRYS = G(0x8ff7ff), PL1 = S(0xff8a3d), PL2 = S(0x4fd1a5), PL3 = S(0xffd65a), RINGC = S(0xe8c37a);
// ---- skeleton: no legs - it floats; tentacles hang from its mantle
const BODY = bone('Hips', null, [0, 9, 0]);
const CHEST = bone('Chest', 'Hips', [0, 12, 0]);
const HEAD = bone('Head', 'Chest', [0, 17, -0.5]);
const EYES = bone('Eyes', 'Head', [0, 20, -4.9]);
const LIDS = bone('Lids', 'Head', [0, 20, -4.9]);
const GASP = bone('Gasp', 'Head', [0, 17.6, -4.6]);
const SH = {}, EL = {}, HA = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 4.6, 14.4, 0]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 6.6, 11.6, -1.2]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 7.4, 8.8, -2.2]);
});
const TEN = [];
for (let i = 0; i < 6; i++) TEN.push(bone('Tent' + (i + 1), 'Hips', [Math.cos(i / 6 * Math.PI * 2 + 0.26) * 2.6, 6.2, Math.sin(i / 6 * Math.PI * 2 + 0.26) * 2.2]));

// ---- the MANTLE: a tall hooded robe-body that is a window into space (dark, glowing stars, a galaxy on its chest)
put(CHEST, new T.CylinderGeometry(4.2, 5.2, 7.0, 10), MANT, [0, 12.2, 0]); // y 8.7..15.7
put(BODY, new T.CylinderGeometry(5.2, 3.6, 2.8, 10), MANT, [0, 7.3, 0]); // its lower hem, narrowing (y 5.9..8.7)
put(CHEST, new T.CylinderGeometry(4.25, 5.25, 6.0, 10, 1, true), VOIDC, [0, 12.2, 0]).scale.set(1.0, 1, 1.0); // (inner starfield)
put(CHEST, box(6.6, 5.4, 0.3), VOIDC, [0, 12.0, -4.85], [-0.14, 0, 0]); // the space window on its front
for (let k = 0; k < 22; k++) { // stars in it
  const x = Math.sin(k * 12.9) * 2.9, y = 12 + Math.cos(k * 7.3) * 2.4;
  put(CHEST, box(0.2 + (k % 3) * 0.08, 0.2 + (k % 3) * 0.08, 0.1), k % 4 ? STAR : STAR2, [x, y, -5.0 - (y - 12) * 0.14]);
}
// a swirling galaxy in the middle of the window: a glowing core + two spiral arms of dots
put(CHEST, ball(0.55, 1), GAL, [0, 12.2, -5.15]);
for (let arm = 0; arm < 2; arm++) for (let k = 1; k < 9; k++) {
  const a = arm * Math.PI + k * 0.55, r = k * 0.28;
  put(CHEST, box(0.24, 0.24, 0.1), k % 2 ? GAL2 : GAL, [Math.cos(a) * r, 12.2 + Math.sin(a) * r * 0.8, -5.1 - Math.sin(a) * r * 0.1]);
}
// glowing magenta rim lines on the mantle's edges
put(CHEST, box(6.8, 0.22, 0.2), RIDGE, [0, 9.25, -5.25], [-0.14, 0, 0]);
put(CHEST, new T.TorusGeometry(4.25, 0.16, 4, 30), RIDGE, [0, 15.7, 0]).rotation.x = Math.PI / 2;
// the hood: a high collar rising behind the head, star-speckled
put(CHEST, new T.CylinderGeometry(1.8, 2.6, 1.6, 10), SKIN2, [0, 16.5, -0.5]); // the neck (y 15.7..17.3)
// ---- arms: thin, long, elegant, sleeves of the mantle, three-fingered hands with glowing tips
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  limb(SH[s], [sd * 4.4, 14.4, 0], [sd * 6.6, 11.6, -1.2], 1.2, 1.4, MANT, 6); // the sleeve
  put(SH[s], new T.TorusGeometry(1.3, 0.12, 4, 16), RIDGE, [sd * 6.5, 11.75, -1.15]).rotation.set(1.2, 0, sd * 0.6);
  limb(EL[s], [sd * 6.6, 11.6, -1.2], [sd * 7.4, 8.8, -2.2], 0.6, 0.5, SKIN, 6); // the forearm
  put(HA[s], blob(0.8, 0.6, 0.8, 1), SKIN3, [sd * 7.4, 8.6, -2.3]);
  [-0.5, 0, 0.5].forEach((o, i) => {
    const tip = [sd * 7.5 + o, 7.0 - (i === 1 ? 0.4 : 0), -2.9];
    limb(HA[s], [sd * 7.4 + o * 0.6, 8.2, -2.4], tip, 0.2, 0.12, SKIN2, 4);
    put(HA[s], ball(0.2, 1), RIDGE, tip);
  });
});

// ---- the HEAD: a huge bulbous brain-dome, lobes, glowing magenta ridges in the grooves between them
put(HEAD, blob(4.2, 3.4, 4.4, 2), SKIN, [0, 20.4, -0.6]); // the dome (y ~17..23.8)
[[-1.9, 22.2, 0.2, 2.2], [1.9, 22.2, 0.2, 2.2], [0, 23.0, -1.0, 2.0], [0, 22.0, 2.0, 2.1]].forEach(([x, y, z, r]) => put(HEAD, blob(r, r * 0.75, r * 0.9, 1), SKIN3, [x, y, z])); // brain lobes
[[-0.0, 24.2, -1.8, 0, 20.6, -4.2], [-2.6, 23.6, 0.6, -3.8, 20.8, -1.4], [2.6, 23.6, 0.6, 3.8, 20.8, -1.4]].forEach(([x1, y1, z1, x2, y2, z2]) =>
  chain(HEAD, [[x1, y1, z1], [(x1 + x2) / 2, (y1 + y2) / 2 + 0.6, (z1 + z2) / 2 - 0.5], [x2, y2, z2]], 0.16, 0.12, RIDGE, 4)); // glowing grooves
put(HEAD, box(5.6, 2.8, 0.6), SKIN2, [0, 19.6, -4.4]); // the flat face plate (z -4.1..-4.7)
// THREE hypnotic eyes (own bone): big white glowing eyes, spiralling dark pupils (two below, one in the forehead)
const hypEye = (x, y, r) => {
  put(EYES, box(r * 2, r * 1.7, 0.4), EYEW, [x, y, -4.9]); // (thick so it shows: z -4.7..-5.1)
  // the HYPNOTIC pupil: a dark disc with glowing rings round it (looking into it = you're under its spell)
  put(EYES, new T.CylinderGeometry(r * 0.62, r * 0.62, 0.1, 16).rotateX(Math.PI / 2), PUP, [x, y, -5.13]);
  put(EYES, new T.TorusGeometry(r * 0.42, 0.05, 4, 20), GAL, [x, y, -5.2]);
  put(EYES, new T.TorusGeometry(r * 0.22, 0.05, 4, 16), RIDGE, [x, y, -5.2]);
  put(EYES, box(0.14, 0.14, 0.06), STAR, [x, y, -5.22]);
};
hypEye(-1.35, 19.6, 0.75);
hypEye(1.35, 19.6, 0.75);
hypEye(0, 21.0, 0.55);
[[-1.35, 19.6, 0.75], [1.35, 19.6, 0.75], [0, 21.0, 0.55]].forEach(([x, y, r]) => {
  put(LIDS, box(r * 2, r * 1.7, 0.45), SKIN3, [x, y, -4.92]);
  put(LIDS, box(r * 1.7, 0.14, 0.06), PUP, [x, y - 0.1, -5.18]);
});
// the tentacle BEARD where a mouth would be: little tentacles curling down off the face plate's bottom edge
[-1.8, -0.9, 0, 0.9, 1.8].forEach((x, i) => {
  const len = 2.4 - Math.abs(x) * 0.35;
  chain(HEAD, [[x, 18.3, -4.5], [x * 1.05, 18.3 - len * 0.5, -4.9], [x * 1.1 + (i % 2 ? 0.3 : -0.3), 18.3 - len, -4.6]], 0.3, 0.12, SKIN3, 5);
  put(HEAD, ball(0.14, 1), RIDGE, [x * 1.1 + (i % 2 ? 0.3 : -0.3), 18.3 - len, -4.6]);
});
// the GASP (its take): the beard FLARES - the tentacles fan out wide, a gaping dark mouth shows behind them
put(GASP, box(2.6, 1.0, 0.2), PUP, [0, 18.0, -4.75]);
[-2.4, -1.2, 1.2, 2.4].forEach((x) => chain(GASP, [[x * 0.6, 18.2, -4.8], [x, 17.6, -5.2], [x * 1.4, 17.8, -5.0]], 0.24, 0.1, SKIN3, 4));
// a crown of floating crystal shards over the dome
for (let k = 0; k < 7; k++) {
  const a = (k - 3) * 0.32;
  const c = put(HEAD, new T.OctahedronGeometry(0.5, 0), CRYS, [Math.sin(a) * 3.6, 25.0 + Math.cos(a) * 0.8 - Math.abs(k - 3) * 0.25, -0.6 - Math.cos(a) * 1.2]);
  c.scale.set(0.6, 1.8 - Math.abs(k - 3) * 0.25, 0.6);
}
// a ring of tiny planets orbiting its head
const ORB = [0, 21.2, -0.6];
[[0.3, PL1, 0.65], [1.9, PL2, 0.55], [3.4, PL3, 0.75], [4.9, PL1, 0.45]].forEach(([a, m, r]) => {
  const p = [ORB[0] + Math.cos(a) * 6.4, ORB[1] + Math.sin(a * 2) * 0.8, ORB[2] + Math.sin(a) * 6.4];
  put(HEAD, ball(r, 1), m, p);
  if (r > 0.7) put(HEAD, new T.TorusGeometry(r * 1.6, 0.08, 4, 20), RINGC, p).rotation.set(1.2, 0, 0.3); // a ringed one
});
put(HEAD, new T.TorusGeometry(6.4, 0.06, 3, 50), STAR2, ORB).rotation.x = Math.PI / 2; // the orbit line, faint

// ---- six long tentacles hanging below it, each tipped with a glowing sucker
TEN.forEach((B, i) => {
  const a = i / 6 * Math.PI * 2 + 0.26;
  const p0 = [Math.cos(a) * 2.6, 6.2, Math.sin(a) * 2.2];
  const out = [Math.cos(a), 0, Math.sin(a)];
  chain(B, [p0, [p0[0] + out[0] * 1.4, 4.2, p0[2] + out[2] * 1.4], [p0[0] + out[0] * 2.0, 2.2, p0[2] + out[2] * 1.2], [p0[0] + out[0] * 3.0, 0.9, p0[2] + out[2] * 2.4]], 0.85, 0.22, i % 2 ? SKIN : SKIN2, 6);
  [4.6, 3.0].forEach((y, k) => put(B, ball(0.22, 1), RIDGE, [p0[0] + out[0] * (1.4 + k * 0.6) - out[0] * 0.7, y, p0[2] + out[2] * (1.4 + k * 0.4) - out[2] * 0.7 - 0.3]));
});

// ==== ANIMATIONS (degrees). Tentacles: Z / X swing them; it floats (y bob)
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const mix = (...o) => Object.assign({}, ...o);
const tents = (k) => { const o = {}; for (let i = 1; i <= 6; i++) o['Tent' + i] = [Math.sin(i * 1.7 + k) * 14, 0, Math.cos(i * 1.3 + k) * 14]; return o; };
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, mix(arms(10, 12, 20), tents(0), { Head: [3, -6, 2] }), { y: 0 }),
  A(1.5, mix(arms(4, 18, 30), tents(2.5), { Head: [-2, 6, -2] }), { y: 0.8 }),
] });
anim('Walk', { dur: 1.4, loop: true, keys: [
  A(0, mix(arms(-10, 14, 20), tents(0), { Hips: [10, 0, 0], Head: [-4, 0, 0] }), { y: 0.4 }),
  A(0.7, mix(arms(-14, 20, 26), tents(3), { Hips: [10, 0, 0], Head: [-4, 0, 0] }), { y: 1.0 }),
] });
const sleepPose = (k) => mix(arms(40, -10, 60), tents(k), { Chest: [-10 + k, 0, 0], Head: [-18 + k, 4, 2] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -2.2 }), A(2, sleepPose(2), { y: -1.9 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -2.2 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0] }), { y: -1.6 }, 'o'),
  A(0.75, mix(arms(20, 30, 20), tents(1), { Head: [6, 14, 0] }), { y: 0.6 }, 'b'),
  A(0.95, mix(arms(20, 30, 20), { Head: [6, -14, 0] }), { y: 0.4 }),
  A(1.2, {}),
] });
// ROAR: rises, arms + tentacles flung wide, head thrown back - its brain pulsing
const roar = mix(arms(70, 60, 10), { Chest: [12, 0, 0], Head: [22, 0, 0], Tent1: [40, 0, 30], Tent2: [40, 0, -30], Tent3: [-30, 0, 40], Tent4: [-30, 0, -40], Tent5: [30, 0, 40], Tent6: [30, 0, -40] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.4, mix(arms(30, 10, 60), tents(1), { Chest: [-6, 0, 0], Head: [-10, 0, 0] }), { y: -0.6 }, 'o'),
  A(1.0, roar, { y: 1.6 }, 'b'),
  A(1.2, mix(roar, { Head: [26, 6, 3] }), { y: 1.6 }),
  A(1.4, mix(roar, { Head: [20, -6, -3] }), { y: 1.6 }),
  A(1.7, roar, { y: 1.4 }),
  A(2.3, {}),
] });
// CHARGE: one long arm extended at you, fingers spread (hypnotising), head tilted
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { ShoulderR: [80, 0, 10], ElbowR: [10, 0, 0], ShoulderL: [20, 0, -30], Chest: [-4, -14, 0], Head: [-4, -10, 10] }, { f: 0.4 }, 'b'),
  A(1.1, { ShoulderR: [84, 0, 8], ElbowR: [8, 0, 0], ShoulderL: [20, 0, -30], Chest: [-6, -16, 0], Head: [-6, -12, 12] }, { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
