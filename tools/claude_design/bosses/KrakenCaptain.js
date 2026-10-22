// META {"name":"Captain Kraken","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#3fd6ff","bg":"#071824","cam":[-30,14,-38],"look":[0,10,0]}
// ==== MODEL START
// THE KRAKEN (Abyss's guardian, redesigned - owner: "everything from now on 10000x cooler"): CAPTAIN KRAKEN - a huge
// old sea-monster pirate. A giant domed octopus head of deep teal + coral with barnacles + glowing biolume spots, a
// battered TRICORN HAT with a skull badge and a feather, an EYEPATCH over one eye and a big squinting glowing eye in the
// other, a gold earring, a gruff GRIN with a gold tooth (its own jaw), a seaweed beard. It sits on a mass of curling
// tentacles; two raised arms - one hefting a barnacled ANCHOR, the other a lantern. Eyes / Lids / Jaw own pieces.
// Faces -Z, ground y = 0, ~22 tall.
const SKIN = S(0x1f7a86), SKIN2 = S(0x165e68), SKIN3 = S(0x2a9aa6), BELLY = S(0xf08a6a), BELLY2 = S(0xd96c52), SUCK = S(0xffb79a);
const HAT = S(0x2a2230), HAT2 = S(0x3b3044), GOLD = S(0xffc93c), GOLD2 = S(0xe0a020), BONE = P(0xf2ead8), PATCH = P(0x14101a);
const BARN = S(0xd8d0c0), WEED = S(0x2f8a3c), WEED2 = S(0x1f6a2c), IRON = S(0x5a6068), RUST = S(0x8a5a3a);
const BIO = G(0x3fd6ff), BIO2 = G(0x9ff6ff), EYE = G(0xffe14a), DARK = P(0x0a0d12), WHITE = P(0xffffff), LAMP = G(0xffd27a), FEATHER = S(0xe04a6a);
const BODY = bone('Hips', null, [0, 6, 0]);
const HEAD = bone('Head', 'Hips', [0, 11, 0]);
const JAW = bone('Jaw', 'Head', [0, 11.6, -4.0]);
const EYES = bone('Eyes', 'Head', [0, 14.4, -5.6]);
const LIDS = bone('Lids', 'Head', [0, 14.4, -5.6]);
const SH = {}, EL = {}, HA = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Hips', [sd * 4.8, 9.0, -1.2]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 8.0, 11.6, -2.4]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 9.4, 15.0, -2.8]);
});
const TEN = [];
for (let i = 0; i < 6; i++) TEN.push(bone('Tent' + (i + 1), 'Hips', [Math.cos(i / 6 * Math.PI * 2 + 0.52) * 3.4, 4.0, Math.sin(i / 6 * Math.PI * 2 + 0.52) * 3.4]));
// a tentacle: a tapering chain, coral suckers along its underside, curling at the tip
const tentacle = (B, pts, r1, r2) => {
  chain(B, pts, r1, r2, SKIN, 7);
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], r = r1 + (r2 - r1) * (i / (pts.length - 1));
    put(B, ball(r * 0.42, 1), SUCK, [p[0], p[1] - r * 0.78, p[2]]);
  }
};

// ---- the base: a mass of tentacles curling out round it on the ground, the coral underside of its mantle
put(BODY, blob(4.6, 2.8, 4.4, 1), BELLY, [0, 5.0, 0]);
TEN.forEach((B, i) => {
  const a = i / 6 * Math.PI * 2 + 0.52, o = [Math.cos(a), 0, Math.sin(a)], s = [-Math.sin(a), 0, Math.cos(a)];
  const p0 = [o[0] * 3.4, 4.0, o[2] * 3.4];
  tentacle(B, [p0, [o[0] * 6.0, 1.6, o[2] * 6.0], [o[0] * 8.6 + s[0] * 1.4, 0.9, o[2] * 8.6 + s[2] * 1.4], [o[0] * 9.8 + s[0] * 3.0, 1.4, o[2] * 9.8 + s[2] * 3.0], [o[0] * 9.2 + s[0] * 4.0, 2.6, o[2] * 9.2 + s[2] * 4.0]], 1.25, 0.25);
});
// ---- the HEAD: a giant dome of a mantle, barnacles, biolume spots, a coral underside
put(HEAD, blob(5.6, 6.4, 5.4, 2), SKIN2, [0, 13.6, 0.6]); // the dome (y ~7.2..20.0)
put(HEAD, blob(5.0, 2.6, 4.8, 1), SKIN3, [0, 10.6, -0.4]); // the face/cheek mass at its front-bottom
[[-3.6, 17.0, 2.6], [3.2, 18.2, 2.0], [-1.0, 19.4, 3.0], [4.4, 15.0, 3.0], [-4.6, 13.6, 2.4]].forEach(([x, y, z], i) => { // barnacles
  put(HEAD, new T.CylinderGeometry(0.4, 0.7, 0.7, 7), BARN, [x, y, z]).lookAt(x * 3, y * 3 - 30, z * 3);
});
[[-4.6, 16.0, -1.2], [4.8, 15.4, -1.0], [-2.6, 18.6, -1.8], [2.4, 19.0, -1.6], [0, 20.0, 0.6], [-5.2, 12.0, 0.8], [5.2, 12.4, 0.8]].forEach(([x, y, z], i) => {
  const b = put(HEAD, ball(0.42, 1), i % 2 ? BIO : BIO2, [x, y, z]); b.scale.set(1, 1, 0.5); // glowing biolume spots
});
// the face plate: a flatter panel on the dome's front for the features (z ~ -5.4)
put(HEAD, box(7.0, 5.0, 0.6), SKIN3, [0, 13.4, -5.1], [-0.12, 0, 0]);
// the EYEPATCH over its left eye (a dark patch, a strap round the dome)
put(HEAD, box(2.2, 1.9, 0.3), PATCH, [-1.6, 14.4, -5.62], [-0.12, 0, 0.12]);
put(HEAD, box(7.4, 0.3, 0.2), PATCH, [0, 15.6, -5.6], [-0.12, 0, -0.32]); // the strap, slanting across
// its one big glowing eye (own bone): a squint - a heavy lid over its top, a slit pupil
put(EYES, box(2.0, 1.4, 0.5), EYE, [1.7, 14.3, -5.75]); // (thick)
put(EYES, box(0.32, 1.2, 0.08), DARK, [1.7, 14.3, -6.05]);
put(EYES, box(0.35, 0.35, 0.06), WHITE, [2.2, 14.65, -6.06]);
put(HEAD, box(2.4, 0.5, 0.6), SKIN2, [1.7, 15.15, -5.85], [0, 0, 0.18]); // its heavy brow, low over the eye (a squint)
put(LIDS, box(2.0, 1.45, 0.55), SKIN2, [1.7, 14.3, -5.78]);
put(LIDS, box(1.7, 0.15, 0.06), DARK, [1.7, 14.15, -6.07]);
// gold earring on its left side
put(HEAD, new T.TorusGeometry(0.6, 0.13, 5, 14), GOLD, [-5.6, 11.8, -1.6]).rotation.y = Math.PI / 2;
// ---- the JAW (own bone): a gruff GRIN with a GOLD tooth, a seaweed beard hanging off its chin
put(JAW, box(5.2, 1.2, 1.2), SKIN2, [0, 11.0, -4.8]); // the jaw, under the face plate (y 10.4..11.6)
put(JAW, box(4.2, 0.7, 0.1), DARK, [0, 11.35, -5.45]); // the mouth line, a wide grin...
put(JAW, box(0.9, 0.3, 0.1), DARK, [2.4, 11.6, -5.45], [0, 0, 0.5]); // ...lop-sided, up on one side
[-1.4, -0.5, 0.4, 1.3].forEach((x, i) => put(JAW, box(0.55, 0.45, 0.12), i === 2 ? GOLD : BONE, [x, 11.48, -5.53])); // teeth - one GOLD
[-1.8, -0.9, 0, 0.9, 1.8].forEach((x, i) => chain(JAW, [[x, 10.4, -5.0], [x * 1.05, 9.2, -5.3], [x * 1.1 + (i % 2 ? 0.3 : -0.3), 8.0, -5.0]], 0.28, 0.12, i % 2 ? WEED : WEED2, 4)); // seaweed beard
// ---- the TRICORN HAT: a three-cornered pirate hat on top of the dome, a gold trim, a skull badge, a feather
const hatY = 19.3;
put(HEAD, new T.CylinderGeometry(3.6, 4.4, 3.0, 3).rotateY(Math.PI), HAT, [0, hatY + 1.3, 0.4]); // the crown of it (a triangle, a corner at the front)
put(HEAD, new T.CylinderGeometry(6.6, 6.6, 0.5, 3).rotateY(Math.PI), HAT2, [0, hatY - 0.2, 0.4]); // the turned-up brim
put(HEAD, new T.TorusGeometry(6.0, 0.2, 4, 3).rotateX(Math.PI / 2).rotateY(Math.PI / 2 + Math.PI), GOLD, [0, hatY + 0.1, 0.4]); // gold trim round the brim
put(HEAD, ball(0.8, 1), BONE, [0, hatY + 1.3, -2.9]); // the skull badge on the front corner...
[-0.3, 0.3].forEach((x) => put(HEAD, box(0.24, 0.26, 0.1), DARK, [x, hatY + 1.4, -3.66]));
chain(HEAD, [[1.8, hatY + 2.4, 1.0], [3.0, hatY + 4.4, 2.4], [3.4, hatY + 5.6, 4.0]], 0.5, 0.14, FEATHER, 5); // the feather
// ---- arms: two raised tentacle-arms - the right hefts a barnacled ANCHOR, the left holds up a glowing LANTERN
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  tentacle(SH[s], [[sd * 4.4, 8.8, -1.2], [sd * 6.6, 9.6, -2.0], [sd * 8.0, 11.6, -2.4]], 1.1, 0.85);
  tentacle(EL[s], [[sd * 8.0, 11.6, -2.4], [sd * 9.0, 13.4, -2.8], [sd * 9.4, 15.0, -2.8]], 0.85, 0.55);
  put(HA[s], new T.TorusGeometry(0.7, 0.4, 6, 12), SKIN, [sd * 9.4, 15.4, -2.8]).rotation.y = Math.PI / 2; // its tip curled round the handle
});
// the ANCHOR in the right arm: a shank, the ring, the crossbar stock, two curved flukes, barnacles + rust
const AX = 9.4;
put(HA.R, new T.TorusGeometry(0.75, 0.22, 6, 14), IRON, [AX, 16.6, -2.8]).rotation.y = Math.PI / 2;
put(HA.R, box(0.6, 6.6, 0.6), IRON, [AX, 12.6, -2.8]); // the shank (y 9.3..15.9)
put(HA.R, box(3.2, 0.5, 0.5), IRON, [AX, 15.0, -2.8]); // the stock
put(HA.R, new T.TorusGeometry(1.8, 0.3, 6, 16, Math.PI), IRON, [AX, 10.6, -2.8]).rotation.set(0, Math.PI / 2, Math.PI); // the curved arms
[-1, 1].forEach((sd) => spike(HA.R, [AX, 10.6, -2.8 + sd * 1.8], [0, 0.7, sd * 0.4], 1.2, 0.45, IRON, 4)); // the flukes
[[AX + 0.3, 13.4, -2.5], [AX - 0.3, 11.6, -3.1]].forEach((p, i) => put(HA.R, ball(0.32, 1), i ? RUST : BARN, p));
// the LANTERN in the left arm: a little cage, a glowing flame inside
put(HA.L, box(1.3, 1.6, 1.3), LAMP, [-AX, 13.4, -2.8]);
put(HA.L, box(1.6, 0.3, 1.6), GOLD2, [-AX, 14.35, -2.8]);
put(HA.L, box(1.6, 0.3, 1.6), GOLD2, [-AX, 12.45, -2.8]);
[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(([x, z]) => put(HA.L, box(0.16, 1.6, 0.16), GOLD2, [-AX + x, 13.4, -2.8 + z]));
put(HA.L, new T.TorusGeometry(0.4, 0.1, 4, 10), GOLD2, [-AX, 14.75, -2.8]);

// ==== ANIMATIONS
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
const tents = (k) => { const o = {}; for (let i = 1; i <= 6; i++) o['Tent' + i] = [Math.sin(i * 1.7 + k) * 8, Math.cos(i * 1.1 + k) * 10, 0]; return o; };
const arms = (r, l) => ({ ShoulderR: r[0], ElbowR: r[1], ShoulderL: l[0], ElbowL: l[1] });
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, mix(tents(0), arms([[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]), { Head: [2, -5, 2], Jaw: [-4, 0, 0] })),
  A(1.5, mix(tents(2.4), arms([[4, 0, -4], [0, 0, 6]], [[-4, 0, 4], [0, 0, -6]]), { Head: [-2, 5, -2], Jaw: [0, 0, 0] }), { y: 0.3 }),
] });
anim('Walk', { dur: 1.2, loop: true, keys: [
  A(0, mix(tents(0), { Head: [-4, 6, 3], Hips: [0, 8, 0] }), { y: 0.2 }),
  A(0.6, mix(tents(3), { Head: [-4, -6, -3], Hips: [0, -8, 0] }), { y: 0.6 }),
] });
const sleepPose = (k) => mix(tents(k * 0.3), arms([[-30, 0, 20], [0, 0, 30]], [[-30, 0, -20], [0, 0, -30]]), { Head: [-14 + k, 0, 6], Jaw: [0, 0, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -1.4 }), A(2, sleepPose(3), { y: -1.1 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -1.4 }),
  A(0.25, mix(sleepPose(0), { Head: [12, 0, 0], Jaw: [-16, 0, 0] }), { y: -1.0 }, 'o'),
  A(0.75, mix(tents(1), { Head: [6, 14, 0] }), { y: 0.4 }, 'b'),
  A(0.95, { Head: [6, -14, 0] }),
  A(1.2, {}),
] });
// ROAR: raises the anchor + lantern high, head back, a bellow - then SLAMS the anchor down
const roar = mix(arms([[0, 0, -30], [0, 0, -25]], [[0, 0, 30], [0, 0, 25]]), { Head: [16, 0, 0], Jaw: [-34, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.6, roar, { y: 1.0 }, 'b'),
  A(0.8, mix(roar, { Head: [20, 6, 3] }), { y: 1.0 }),
  A(1.0, mix(roar, { Head: [14, -6, -3] }), { y: 1.0 }),
  A(1.25, mix(roar, { Head: [18, 0, 0] }), { y: 1.0 }),
  A(1.55, mix(arms([[0, 0, 40], [0, 0, 30]], [[0, 0, 30], [0, 0, 25]]), { Head: [-6, 0, 0], Jaw: [-20, 0, 0] }), { y: 0 }, 'i'), // SLAM
  A(2.3, {}),
] });
// CHARGE: points the anchor at you
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, mix(arms([[30, 30, 10], [0, 0, 20]], [[0, 0, 0], [0, 0, 0]]), { Head: [-4, -10, 0], Jaw: [-10, 0, 0] }), { f: 0.4 }, 'b'),
  A(1.1, mix(arms([[32, 34, 10], [0, 0, 22]], [[0, 0, 0], [0, 0, 0]]), { Head: [-6, -12, 0], Jaw: [-6, 0, 0] }), { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
