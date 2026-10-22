// META {"name":"Shadow King","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#b06aff","bg":"#0a0614","cam":[-30,15,-38],"look":[0,11,0]}
// ==== MODEL START
// THE SHADOW KING (Shadow's guardian, redesigned - owner: "everything from now on 10000x cooler"): a tall, gaunt king
// of darkness lounging on a FLOATING THRONE of black stone + violet flame. A towering crown of black spikes burning with
// violet fire, a high-collared CLOAK flowing down into wisps of shadow, dark armour with glowing violet runes, long
// clawed gauntlets - one resting on a sceptre topped by a glowing eye. His face: a pale skull-like mask in his hood, a
// VILLAIN'S GRIN - wide, fanged, glowing from inside - under narrow glowing slit eyes. Shadow orbs drift round the
// throne. Eyes / Lids / Jaw are own pieces. Faces -Z, the throne floats ~2 off the ground, ~24 tall.
const DARK = S(0x1a1428), DARK2 = S(0x261d3a), DARK3 = S(0x352a50), STONE = S(0x2a2434), STONE2 = S(0x3a3248), CLOAK = S(0x2a1a44), CLOAK2 = S(0x3e2766);
const MASK = S(0xd8d0e8), MASK2 = S(0xb8aed0), GOLDV = S(0xb08a3a), FIRE = G(0xb06aff), FIRE2 = G(0xe0b0ff), RUNE = G(0x9a5cff), EYE = G(0xc040ff), GRIN = G(0xa030ff);
const VOIDC = P(0x05030a), WHITE = P(0xffffff), ORB = G(0x7a3aff);
const THRONE = bone('Throne', null, [0, 4, 0]);
const HIPS = bone('Hips', 'Throne', [0, 7.0, 0.6]);
const CHEST = bone('Chest', 'Hips', [0, 9.6, 0.8]);
const HEAD = bone('Head', 'Chest', [0, 15.2, 0.2]);
const JAW = bone('Jaw', 'Head', [0, 15.6, -1.6]);
const EYES = bone('Eyes', 'Head', [0, 17.4, -2.1]);
const LIDS = bone('Lids', 'Head', [0, 17.4, -2.1]);
const SH = {}, EL = {}, HA = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 3.6, 13.4, 0.8]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 5.6, 10.4, -0.4]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 6.4, 8.4, -2.6]);
});
// ---- the FLOATING THRONE: a black stone seat, a towering spiked back, armrests, violet fire licking under it
put(THRONE, box(9.0, 1.6, 7.0), STONE, [0, 4.6, 1.0]); // the seat block (y 3.8..5.4)
put(THRONE, box(9.6, 0.5, 7.4), STONE2, [0, 5.65, 1.0]); // its cushion edge (y 5.4..5.9)
put(THRONE, box(9.0, 12.0, 1.6), STONE, [0, 11.4, 4.4]); // the tall back (y 5.4..17.4, z 3.6..5.2)
for (let k = 0; k < 5; k++) spike(THRONE, [-3.6 + k * 1.8, 17.4, 4.4], [(k - 2) * 0.18, 1, 0], 2.8 - Math.abs(k - 2) * 0.5 + 1.2, 0.6, k % 2 ? STONE2 : STONE, 4); // its spiked crest
[-1, 1].forEach((sd) => {
  put(THRONE, box(1.4, 2.2, 6.4), STONE2, [sd * 4.9, 6.9, 0.6]); // armrests (y 5.8..8.0)
  put(THRONE, ball(0.8, 1), RUNE, [sd * 4.9, 8.4, -2.4]); // glowing orbs on their ends
  put(THRONE, box(0.3, 8, 0.2), RUNE, [sd * 3.0, 11.4, 3.55]); // rune lines up the back
});
put(THRONE, box(5.6, 0.3, 0.2), RUNE, [0, 15.6, 3.55]);
for (let k = 0; k < 7; k++) { // violet fire licking up from under the floating throne
  const a = k / 7 * Math.PI * 2;
  spike(THRONE, [Math.cos(a) * 3.6, 3.8, 1.0 + Math.sin(a) * 3.0], [0, -1, 0], 2.4 + (k % 3) * 0.8, 0.7, k % 2 ? FIRE : FIRE2, 5);
}
// ---- the KING, seated: legs down off the seat, a long armoured torso, the high-collared CLOAK
[-1, 1].forEach((sd) => {
  limb(HIPS, [sd * 1.6, 6.4, -0.6], [sd * 1.9, 6.0, -3.6], 1.1, 0.95, DARK2, 6); // thighs, forward along the seat
  limb(HIPS, [sd * 1.9, 6.0, -3.6], [sd * 2.0, 2.2, -4.0], 0.9, 0.8, DARK, 6); // shins hanging down
  put(HIPS, box(1.6, 0.8, 2.4), DARK3, [sd * 2.0, 1.8, -4.6]); // pointed boots
  spike(HIPS, [sd * 2.0, 1.8, -5.8], [0, 0, -1], 1.0, 0.4, DARK3, 4);
});
put(CHEST, box(5.4, 6.8, 3.4), DARK2, [0, 12.4, 0.6]); // the torso (y 9.0..15.8, z -1.1..2.3)
put(CHEST, box(4.4, 4.0, 0.3), DARK3, [0, 12.8, -1.25]); // the chest plate
put(CHEST, new T.OctahedronGeometry(0.8, 0), RUNE, [0, 13.4, -1.5]).scale.set(0.8, 1.2, 0.4); // a rune gem on it
[[-1.4, 11.6], [1.4, 11.6], [0, 10.6]].forEach(([x, y]) => put(CHEST, box(0.9, 0.18, 0.15), RUNE, [x, y, -1.48]));
// the CLOAK: draped from the shoulders, falling down behind + over the throne seat into shadow wisps
put(CHEST, box(7.4, 8.4, 0.5), CLOAK, [0, 11.6, 2.6], [0.12, 0, 0]); // hanging behind
for (let k = 0; k < 6; k++) spike(CHEST, [-3.0 + k * 1.2, 7.6, 3.0], [0, -1, 0.3], 2.4 + (k % 2) * 1.0, 0.6, k % 2 ? CLOAK : CLOAK2, 4); // shadow wisps off its hem
// the HIGH COLLAR rising behind the head, spiked
[-1, 1].forEach((sd) => { const c = put(CHEST, box(2.6, 4.4, 0.4), CLOAK2, [sd * 2.0, 17.2, 1.4]); c.rotation.set(0.25, sd * -0.5, sd * 0.25); spike(CHEST, [sd * 3.0, 19.4, 1.9], [sd * 0.4, 1, 0.3], 1.6, 0.4, CLOAK2, 4); });
// ---- the HEAD: a dark hood, the pale skull-like MASK in it, narrow glowing slit eyes, a TOWERING CROWN of fire
put(HEAD, box(4.0, 4.6, 3.8), CLOAK, [0, 17.6, 0.2]); // the hood (y 15.3..19.9, z -1.7..2.1)
put(HEAD, box(3.2, 3.6, 0.4), MASK, [0, 17.3, -1.9]); // the mask (z -1.7..-2.1)
put(HEAD, box(3.2, 0.5, 0.45), MASK2, [0, 18.4, -1.95], [0, 0, 0]); // its brow ridge
[-1, 1].forEach((sd) => put(HEAD, box(1.6, 0.9, 0.2), VOIDC, [sd * 0.8, 17.6, -2.12], [0, 0, sd * 0.3])); // deep black eye sockets (the eyes glow out of them)
// slit eyes (own bone): narrow, glowing, slanted in (a villain's look)
[-1, 1].forEach((sd) => {
  put(EYES, box(1.2, 0.32, 0.4), EYE, [sd * 0.8, 17.6, -2.2], [0, 0, sd * 0.3]); // (thick)
  put(LIDS, box(1.25, 0.4, 0.45), MASK2, [sd * 0.8, 17.6, -2.22], [0, 0, sd * 0.3]);
});
// the CROWN: a ring of tall black spikes, each burning with violet fire at its tip
put(HEAD, new T.CylinderGeometry(2.1, 2.2, 0.8, 10), GOLDV, [0, 20.3, 0.2]); // the band (y 19.9..20.7)
for (let k = 0; k < 7; k++) {
  const a = (k - 3) * 0.42 + Math.PI / 2; // round the front half, tallest in the middle
  const p = [Math.cos(a) * 1.9, 20.7, 0.2 - Math.sin(a) * 1.9];
  const h = 3.4 - Math.abs(k - 3) * 0.6;
  spike(HEAD, p, [Math.cos(a) * 0.15, 1, -Math.sin(a) * 0.15], h, 0.42, DARK, 4);
  spike(HEAD, [p[0], p[1] + h * 0.85, p[2]], [0, 1, 0], 1.2, 0.3, k % 2 ? FIRE : FIRE2, 4); // its flame
}
// the JAW (own bone): the mask's lower half - a WIDE villain's GRIN, fangs, glowing from inside
put(JAW, box(3.0, 1.2, 0.4), MASK, [0, 15.8, -1.9]); // y 15.2..16.4
put(JAW, box(2.9, 0.75, 0.1), VOIDC, [0, 16.12, -2.12]); // the black of the grin behind the glow + teeth
for (let k = 0; k < 9; k++) { // the grin: a glowing curve, sharp teeth along it
  const x = -1.2 + k * 0.3, y = 16.0 + x * x * 0.12;
  put(JAW, box(0.32, 0.2, 0.1), GRIN, [x, y - 0.1, -2.18]);
  if (k % 2 === 0) spike(JAW, [x, y + 0.18, -2.2], [0, -1, 0], 0.32, 0.12, WHITE, 4);
}
[-1, 1].forEach((sd) => spike(JAW, [sd * 0.75, 16.15, -2.2], [0, -1, 0], 0.6, 0.14, WHITE, 4)); // two longer fangs
// ---- arms: long, gaunt, armoured, clawed gauntlets - the right one grips a SCEPTRE with a glowing eye on top
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  put(SH[s], box(2.4, 1.4, 2.6), DARK3, [sd * 3.8, 14.2, 0.8]); // pauldrons
  spike(SH[s], [sd * 4.6, 14.8, 0.8], [sd * 0.6, 1, 0], 1.4, 0.4, DARK3, 4);
  limb(SH[s], [sd * 3.6, 13.4, 0.8], [sd * 5.6, 10.4, -0.4], 0.75, 0.65, DARK2, 6);
  limb(EL[s], [sd * 5.6, 10.4, -0.4], [sd * 6.4, 8.4, -2.6], 0.65, 0.7, DARK3, 6);
  put(EL[s], new T.TorusGeometry(0.75, 0.12, 4, 12), RUNE, [sd * 6.1, 9.2, -1.6]).rotation.set(0.9, 0, 0);
  put(HA[s], blob(0.8, 0.6, 0.8, 1), DARK3, [sd * 6.4, 8.2, -2.8]);
  for (let k = 0; k < 3; k++) spike(HA[s], [sd * 6.4 + (k - 1) * 0.4, 7.8, -3.4], [0, -0.6, -1], 1.0, 0.13, DARK3, 4); // claws
});
// the SCEPTRE (right hand): a black staff, a cage at the top holding a glowing EYE
limb(HA.R, [6.4, 2.0, -3.0], [6.4, 13.6, -3.0], 0.22, 0.22, DARK, 6);
put(HA.R, new T.TorusGeometry(0.8, 0.12, 4, 12), GOLDV, [6.4, 14.4, -3.0]).rotation.y = 0;
put(HA.R, new T.TorusGeometry(0.8, 0.12, 4, 12), GOLDV, [6.4, 14.4, -3.0]).rotation.y = Math.PI / 2;
put(HA.R, ball(0.6, 2), FIRE2, [6.4, 14.4, -3.0]);
put(HA.R, ball(0.28, 1), VOIDC, [6.4, 14.4, -3.55]);
// shadow orbs drifting round the throne
[[-6.6, 12.0, 2.0], [6.8, 15.0, 3.0], [-5.0, 17.4, 4.6], [5.8, 6.6, 3.6]].forEach(([x, y, z], i) => { put(THRONE, ball(0.7, 1), ORB, [x, y, z]); put(THRONE, ball(0.32, 1), VOIDC, [x, y, z - 0.6]); });

// ==== ANIMATIONS (degrees): he stays SEATED on the throne (the throne bobs as it floats)
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [ // lounging, drumming his claws on the armrest, head tilting
  A(0, { Chest: [-4, -4, 0], Head: [2, -8, 4], ShoulderL: [10, 0, -10], ElbowL: [0, 0, 0], ShoulderR: [20, 0, 4], Jaw: [0, 0, 0] }, { y: 0 }),
  A(1.5, { Chest: [-4, 4, 0], Head: [-2, 8, -4], ShoulderL: [14, 0, -14], ElbowL: [10, 0, 0], ShoulderR: [20, 0, 4], Jaw: [-6, 0, 0] }, { y: 0.6 }),
] });
anim('Walk', { dur: 1.6, loop: true, keys: [ // the throne glides, tipping into the motion
  A(0, { Throne: [8, 6, 0], Chest: [-6, 0, 0] }, { y: 0.4 }),
  A(0.8, { Throne: [8, -6, 0], Chest: [-6, 0, 0] }, { y: 0.9 }),
] });
const sleepPose = (k) => ({ Chest: [-14 + k, 0, 8], Head: [-20 + k, 10, 12], ShoulderL: [0, 0, -4], ElbowL: [0, 0, 0], ShoulderR: [10, 0, 8], Jaw: [0, 0, 0] }); // slumped on the throne, chin on his chest
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -1.6 }), A(2, sleepPose(3), { y: -1.4 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -1.6 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Jaw: [-16, 0, 0] }), { y: -1.2 }, 'o'),
  A(0.8, { Chest: [6, 0, 0], Head: [6, 14, 0] }, { y: 0.4 }, 'b'),
  A(1.0, { Chest: [6, 0, 0], Head: [6, -14, 0] }),
  A(1.2, {}),
] });
// ROAR: throws his head back in an evil LAUGH, arms spread wide, the throne rising
const laugh = { Chest: [16, 0, 0], Head: [26, 0, 0], Jaw: [-26, 0, 0], ShoulderL: [40, 0, -70], ShoulderR: [60, 0, 50], ElbowL: [-20, 0, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.5, laugh, { y: 2.0 }, 'b'),
  A(0.7, mix(laugh, { Head: [30, 4, 0], Jaw: [-18, 0, 0] }), { y: 2.2 }),
  A(0.9, mix(laugh, { Head: [24, -4, 0], Jaw: [-30, 0, 0] }), { y: 2.2 }),
  A(1.1, mix(laugh, { Head: [30, 4, 0], Jaw: [-18, 0, 0] }), { y: 2.2 }),
  A(1.3, mix(laugh, { Head: [24, -4, 0], Jaw: [-30, 0, 0] }), { y: 2.0 }),
  A(2.3, {}),
] });
// CHARGE: leans forward, the sceptre's eye aimed at you
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { Chest: [-14, -10, 0], Head: [-4, -10, 0], ShoulderR: [80, 0, 10], ElbowR: [-20, 0, 0], ShoulderL: [30, 0, -30], Jaw: [-10, 0, 0] }, { f: 0.6, y: 0.6 }, 'b'),
  A(1.1, { Chest: [-16, -12, 0], Head: [-6, -12, 0], ShoulderR: [84, 0, 8], ElbowR: [-20, 0, 0], ShoulderL: [30, 0, -30], Jaw: [-8, 0, 0] }, { f: 0.7, y: 0.6 }),
  A(1.4, {}),
] });
// ==== MODEL END
