// META {"name":"Shadow King","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#c060ff","bg":"#140a24","cam":[-26,16,-36],"look":[0,12,0]}
// ==== MODEL START
// THE SHADOW KING - the OLD one rebuilt (owner: "i liked the shadow king ... before", "rebuild it just looking exactly
// like that", "same size same everything make it 10000x cooler"): the towering navy-black king in a long tattered robe,
// gold-framed chest plate with a blazing diamond gem, huge pauldrons with SKULL faces, a gold crown of prongs + violet
// crystals, angry glowing slit eyes under gold brows, a grille of white teeth + tusks, shadow tentacles + a violet halo
// behind his head, cuffed gauntlets with long gold-tipped fingers, a gold sunburst STAFF with a glowing orb. Floating
// skulls + a ring of violet orbs round his feet. Cooler: glowing runes + a violet lining down the robe, rays off the gem,
// crystal-tipped crown, glowing cuff orbs, eye-pop + jaw-drop take. Faces -Z, ground y = 0, ~25 tall (the game scales
// it to the old one's ~145 studs).
const NAVY = S(0x1e1a3a), NAVY2 = S(0x282450), NAVY3 = S(0x16122c), ROBE = S(0x1a1634), ROBE2 = S(0x231e44);
const GOLD = S(0xd8a838), GOLD2 = S(0xb8862a), BONE = S(0xece6f0), BONE2 = S(0xcfc6d8);
const VIO = G(0xc060ff), VIO2 = G(0xe8b8ff), PINK = G(0xff5ae0), GEM = G(0xf4dcff), EYE = G(0xff70f0), VOIDC = P(0x0a0614), BLK = P(0x1a1020);
const HIPS = bone('Hips', null, [0, 10.6, 0]);
const CHEST = bone('Chest', 'Hips', [0, 11.6, 0]);
const HEAD = bone('Head', 'Chest', [0, 16.4, 0]);
const JAW = bone('Jaw', 'Head', [0, 16.9, -0.8]);
const EYES = bone('Eyes', 'Head', [0, 18.8, -2.1]);
const LIDS = bone('Lids', 'Head', [0, 18.8, -2.1]);
const SH = {}, EL = {}, HA = {};
[['L', 1], ['R', -1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 4.3, 15.0, 0.2]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 6.5, 13.0, -0.6]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 6.8, 10.6, -1.3]);
});
// ---- the ROBE: a long blocky tapered robe to the floor, tattered hem, a glowing violet lining down its front split
put(HIPS, new T.CylinderGeometry(3.3, 5.2, 9.6, 8), ROBE, [0, 5.6, 0.2], [0, Math.PI / 8, 0]); // y 0.8..10.4
put(HIPS, new T.CylinderGeometry(5.3, 5.5, 0.8, 8), ROBE2, [0, 1.2, 0.2], [0, Math.PI / 8, 0]); // the heavy hem band
for (let k = 0; k < 16; k++) { // tattered strands hanging off the hem to the floor
  const a = k / 16 * Math.PI * 2;
  put(HIPS, box(0.9, 1.2 + (k % 3) * 0.3, 0.5), k % 2 ? ROBE : NAVY3, [Math.cos(a) * 5.3, 0.6 - (k % 3) * 0.12, 0.2 + Math.sin(a) * 5.3], [0, -a + Math.PI / 2, 0]);
}
const robeZ = (y) => 0.2 - (3.3 + (10.4 - y) / 9.6 * 1.9) * 0.93; // the robe's front face at height y
put(HIPS, box(0.5, 9.0, 0.3), VIO, [0, 5.6, robeZ(5.6) - 0.05], [-0.19, 0, 0]); // the violet lining down the split
[-1, 1].forEach((sd) => put(HIPS, box(0.25, 9.0, 0.3), GOLD, [sd * 0.45, 5.6, robeZ(5.6) - 0.08], [-0.19, 0, 0])); // gold trim either side
[[2.2, 3.2], [-2.4, 4.6], [2.0, 7.4], [-2.0, 8.6]].forEach(([x, y]) => { // glowing runes on the robe
  put(HIPS, box(0.7, 0.16, 0.2), VIO2, [x, y, robeZ(y) + 0.3 - 0.05], [-0.19, 0, 0]);
  put(HIPS, box(0.16, 0.7, 0.2), VIO2, [x, y, robeZ(y) + 0.3 - 0.05], [-0.19, 0, 0]);
});
put(HIPS, box(6.2, 0.7, 3.8), GOLD, [0, 10.35, 0.2]); // the belt
put(HIPS, new T.OctahedronGeometry(0.5, 0), GEM, [0, 10.35, -1.85]); // its gem
// shadow wisps curling off the robe's foot
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; spike(HIPS, [Math.cos(a) * 5.0, 1.4, 0.2 + Math.sin(a) * 5.0], [Math.cos(a), 0.4, Math.sin(a)], 1.8, 0.45, NAVY3, 4); }
// the ring of violet orbs round his feet + floating skulls
for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2; put(HIPS, ball(0.42, 1), VIO, [Math.cos(a) * 8.4, 0.42, Math.sin(a) * 8.4]); }
const skull = (b, p, s) => {
  put(b, box(s, s * 0.9, s), BONE, p);
  [-1, 1].forEach((e) => put(b, box(s * 0.26, s * 0.22, 0.1), PINK, [p[0] + e * s * 0.22, p[1] + s * 0.08, p[2] - s / 2 - 0.04]));
  put(b, box(s * 0.5, s * 0.1, 0.1), BLK, [p[0], p[1] - s * 0.25, p[2] - s / 2 - 0.04]);
};
[[-3.4, 7.2, -3.6, 0.9], [3.8, 4.6, -4.2, 0.8], [6.0, 9.0, 1.0, 0.7], [-6.4, 3.6, 1.6, 0.75], [1.6, 2.4, -5.6, 0.6]].forEach(([x, y, z, s]) => skull(HIPS, [x, y, z], s));
// ---- the CHEST: a gold-framed plate, the blazing diamond gem with rays, gold rivets
put(CHEST, box(6.4, 5.2, 3.6), NAVY, [0, 13.6, 0.2]); // y 11.0..16.2, front z -1.6
put(CHEST, box(5.4, 4.4, 0.25), NAVY2, [0, 13.6, -1.7]);
[[0, 15.8, 5.6, 0.32], [0, 11.4, 5.6, 0.32]].forEach(([x, y, w, h]) => put(CHEST, box(w, h, 0.3), GOLD, [x, y, -1.75]));
[-1, 1].forEach((sd) => put(CHEST, box(0.32, 4.7, 0.3), GOLD, [sd * 2.65, 13.6, -1.75]));
put(CHEST, new T.OctahedronGeometry(1.0, 0), GEM, [0, 13.7, -1.95]).scale.set(1, 1.15, 0.5);
put(CHEST, new T.OctahedronGeometry(1.35, 0), VIO, [0, 13.7, -1.85]).scale.set(1, 1.15, 0.3);
for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; put(CHEST, box(1.6, 0.1, 0.1), VIO2, [Math.cos(a) * 1.9, 13.7 + Math.sin(a) * 1.9, -1.95], [0, 0, a]); } // rays
[[-2.0, 15.2], [2.0, 15.2], [-2.0, 12.0], [2.0, 12.0], [-1.0, 11.9], [1.0, 11.9]].forEach(([x, y]) => put(CHEST, box(0.3, 0.3, 0.2), GOLD2, [x, y, -1.95]));
put(CHEST, new T.OctahedronGeometry(0.35, 0), GEM, [0, 11.4, -2.0]);
// the cape behind him, falling to the floor, tattered
put(CHEST, box(7.6, 13.6, 0.5), ROBE2, [0, 8.6, 2.6], [0.08, 0, 0]);
for (let k = 0; k < 7; k++) put(CHEST, box(0.8, 1.4, 0.4), ROBE2, [-3.0 + k * 1.0, 1.5 - (k % 2) * 0.4, 3.1]);
// ---- the HEAD: a dark block, gold edges, angry glowing slit eyes under gold brows, a grille of white teeth
put(HEAD, box(4.6, 3.8, 4.0), NAVY, [0, 18.4, 0.2]); // y 16.5..20.3, front z -1.8
put(HEAD, box(4.7, 0.3, 4.1), GOLD2, [0, 20.2, 0.2]);
put(HEAD, box(3.8, 1.0, 0.2), BLK, [0, 18.85, -1.85]); // the dark band the eyes burn out of
[-1, 1].forEach((sd) => {
  put(EYES, box(1.25, 0.45, 0.4), EYE, [sd * 0.95, 18.85, -2.05], [0, 0, sd * 0.3]); // angry slit eyes (thick)
  put(LIDS, box(1.4, 0.6, 0.45), NAVY2, [sd * 0.95, 18.85, -2.07], [0, 0, sd * 0.3]);
  put(HEAD, box(1.7, 0.36, 0.35), GOLD, [sd * 0.95, 19.65, -2.0], [0, 0, sd * 0.42]); // gold brows, angled in
});
put(HEAD, box(2.8, 0.9, 0.2), BLK, [0, 17.4, -1.85]); // the mouth
for (let k = 0; k < 6; k++) put(HEAD, box(0.3, 0.62, 0.2), BONE, [-1.1 + k * 0.44, 17.55, -1.98]); // upper teeth grille
// the JAW (own bone): the lower teeth + the chin, two tusks
put(JAW, box(3.4, 0.8, 3.0), NAVY3, [0, 16.3, -0.4]); // the chin block (below the head)
for (let k = 0; k < 5; k++) put(JAW, box(0.3, 0.5, 0.2), BONE2, [-0.88 + k * 0.44, 17.0, -1.98]);
[-1, 1].forEach((sd) => { put(JAW, box(0.42, 0.42, 0.42), BONE, [sd * 1.55, 16.6, -1.75]); spike(JAW, [sd * 1.55, 16.8, -1.75], [sd * 0.2, 1, -0.15], 1.0, 0.24, BONE, 4); });
// the CROWN: a gold band, a ring of gold prongs + violet crystals, a gem at the front
put(HEAD, box(5.0, 1.0, 4.4), GOLD, [0, 20.8, 0.2]);
put(HEAD, new T.OctahedronGeometry(0.5, 0), GEM, [0, 20.85, -2.1]);
for (let k = 0; k < 12; k++) {
  const a = k / 12 * Math.PI * 2, x = Math.cos(a) * 2.2, z = 0.2 + Math.sin(a) * 1.9, front = Math.sin(a) < 0;
  const h = 1.2 + ((k * 7) % 5) * 0.28 + (front ? 0.3 : 0);
  put(HEAD, box(0.45, h, 0.45), k % 3 === 0 ? GOLD2 : GOLD, [x, 21.3 + h / 2, z]);
  put(HEAD, box(0.6, 0.3, 0.6), GOLD2, [x, 21.3 + h, z]); // prong caps
  if (k % 2) spike(HEAD, [x * 0.7, 21.3, (z - 0.2) * 0.7 + 0.2], [x * 0.08, 1, (z - 0.2) * 0.08], 1.6 + (k % 3) * 0.4, 0.28, k % 4 === 1 ? VIO : VIO2, 4); // crystals
}
// shadow tentacles curling up + back off the back of his head, glowing tips; a violet halo behind
[[-1, 0.9], [1, 0.9], [1, 0.3], [-1, 0.3]].forEach(([sd, lift], i) => {
  let p = [sd * 1.4, 19.6 + lift, 2.0];
  const dirs = [[sd * 0.6, 0.8, 0.5], [sd * 0.9, 0.5, 0.3], [sd * 0.9, -0.1, 0.1]];
  dirs.forEach((d, j) => { const L = 1.6 - j * 0.25, q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]; limb(HEAD, p, q, 0.34 - j * 0.07, 0.3 - j * 0.07, j % 2 ? NAVY2 : NAVY3, 5); p = q; });
  put(HEAD, box(0.4, 0.4, 0.4), VIO2, p);
});
put(HEAD, new T.TorusGeometry(3.0, 0.16, 6, 28), VIO, [0, 19.4, 2.8]);
// ---- arms: huge pauldrons with SKULL faces, cuffed gauntlets with glowing orbs, long gold-tipped fingers
[['L', 1], ['R', -1]].forEach(([s, sd]) => {
  put(SH[s], box(3.2, 3.0, 3.6), NAVY2, [sd * 4.6, 15.4, 0.3]); // the pauldron
  put(SH[s], box(3.3, 0.35, 3.7), GOLD, [sd * 4.6, 16.95, 0.3]); // its gold rim
  put(SH[s], box(0.35, 3.0, 0.3), GOLD2, [sd * 6.25, 15.4, -1.4]);
  spike(SH[s], [sd * 5.2, 17.1, 0.3], [sd * 0.3, 1, 0], 1.2, 0.35, GOLD, 4);
  skull(SH[s], [sd * 4.6, 15.3, -1.55], 1.5); // the skull face on its front
  limb(SH[s], [sd * 4.3, 15.0, 0.2], [sd * 6.5, 13.0, -0.6], 0.9, 0.8, NAVY3, 6);
  put(EL[s], box(2.6, 2.4, 2.8), NAVY2, [sd * 6.8, 11.8, -1.0]); // the cuff
  put(EL[s], box(2.7, 0.3, 2.9), GOLD, [sd * 6.8, 10.65, -1.0]);
  put(EL[s], ball(0.5, 1), VIO, [sd * 6.8, 11.9, -2.45]); // its glowing orb
  put(EL[s], new T.TorusGeometry(0.62, 0.1, 4, 12), GOLD2, [sd * 6.8, 11.9, -2.42]);
  spike(EL[s], [sd * 7.3, 13.0, -1.0], [sd * 0.2, 1, 0], 1.0, 0.3, GOLD, 4);
  put(HA[s], box(1.8, 0.9, 1.8), NAVY3, [sd * 6.8, 10.1, -1.3]); // the hand
});
// left hand (+X): four long fingers hanging down, gold tips, claws
for (let k = 0; k < 4; k++) { const x = 6.8 + (k - 1.5) * 0.42; limb(HA.L, [x, 9.8, -1.5], [x, 7.6, -1.9], 0.18, 0.16, NAVY3, 4); put(HA.L, box(0.3, 0.5, 0.3), GOLD, [x, 7.4, -1.95]); }
// right hand (-X) grips the STAFF: a gold pole with bands, a glowing orb, a gold SUNBURST round it
const SX = -6.8, SZ = -3.1;
for (let k = 0; k < 4; k++) put(HA.R, box(0.36, 0.3, 1.4), NAVY3, [SX + 0.45, 9.9 - k * 0.32, SZ + 0.6]); // fingers round it
limb(HA.R, [SX, 0.4, SZ], [SX, 19.2, SZ], 0.26, 0.26, GOLD, 6);
[4.0, 8.4, 12.6, 16.0, 18.6].forEach((y) => put(HA.R, box(0.75, 0.32, 0.75), GOLD2, [SX, y, SZ]));
put(HA.R, ball(0.5, 1), VIO, [SX, 6.2, SZ]);
put(HA.R, ball(1.35, 2), VIO, [SX, 20.6, SZ]);
put(HA.R, ball(0.7, 1), VIO2, [SX - 0.2, 20.9, SZ - 0.75]);
for (let k = 0; k < 9; k++) { // the sunburst: chunky gold rays fanned round the top of the orb
  const a = Math.PI * (-0.12 + k / 8 * 1.24), L = 1.5 + (k % 2) * 0.6;
  const c = [SX + Math.cos(a) * (1.7 + L / 2), 20.6 + Math.sin(a) * (1.7 + L / 2), SZ];
  put(HA.R, box(0.6, L, 0.6), k % 2 ? GOLD2 : GOLD, c, [0, 0, a - Math.PI / 2]);
  put(HA.R, box(0.8, 0.8, 0.8), GOLD, [SX + Math.cos(a) * (1.75 + L), 20.6 + Math.sin(a) * (1.75 + L), SZ]);
}

// ---- 10000x COOLER (owner: "make it 10000x better") - same king, turned up:
// violet fire leaking up out of the outer corners of his eyes
[-1, 1].forEach((sd) => {
  spike(EYES, [sd * 1.6, 19.1, -2.05], [sd * 0.35, 1, 0], 1.1, 0.26, VIO2, 4);
  spike(EYES, [sd * 1.75, 19.5, -2.0], [sd * 0.5, 1, 0.1], 0.8, 0.18, VIO, 4);
});
// the robe's hem burns with a violet glow; gold filigree up its sides
put(HIPS, new T.CylinderGeometry(5.56, 5.6, 0.28, 8), VIO, [0, 0.74, 0.2], [0, Math.PI / 8, 0]);
// chains hanging off the belt, a little skull on each
[-1.8, 1.8].forEach((x) => {
  for (let k = 0; k < 4; k++) { const y = 9.7 - k * 0.42; put(HIPS, new T.TorusGeometry(0.22, 0.07, 4, 8), GOLD2, [x, y, robeZ(y) - 0.25], [0, k % 2 ? Math.PI / 2 : 0, 0]); }
  skull(HIPS, [x, 7.9, robeZ(7.9) - 0.45], 0.6);
});
// violet crystal spikes bursting out of the pauldrons + floating shadow shards round his shoulders
[1, -1].forEach((sd) => {
  [[-0.9, 1.4], [0, 1.9], [0.9, 1.2]].forEach(([dz, h], i) => spike(CHEST, [sd * (5.6 + i * 0.1), 17.0, 0.3 + dz], [sd * 0.5, 1, 0], h, 0.32, i % 2 ? VIO : VIO2, 4));
  [[7.6, 17.6, 1.2], [8.6, 14.6, 0.4]].forEach(([x, y, z], i) => { const c = put(CHEST, new T.OctahedronGeometry(0.4 + i * 0.1, 0), VIO2, [sd * x, y, z]); c.scale.set(0.6, 1.5, 0.6); });
});
// a second, rune-ticked halo ring behind the first
put(HEAD, new T.TorusGeometry(3.7, 0.1, 6, 32), VIO2, [0, 19.4, 3.1]);
for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; put(HEAD, box(0.22, 0.6, 0.12), GOLD, [Math.cos(a) * 3.7, 19.4 + Math.sin(a) * 3.7, 3.1], [0, 0, a + Math.PI / 2]); }
// violet flames dancing above the crown
for (let k = 0; k < 5; k++) spike(HEAD, [-1.2 + k * 0.6, 22.6 + (k % 2) * 0.4, 0.2 + (k % 2 ? 0.6 : -0.4)], [0, 1, 0], 1.2 + (k % 3) * 0.4, 0.28, k % 2 ? VIO : VIO2, 4);
// the staff's orb crackles: two gold rings orbiting it, a shard on top
put(HA.R, new T.TorusGeometry(1.75, 0.09, 4, 20), VIO2, [SX, 20.6, SZ], [0.6, 0, 0.4]);
put(HA.R, new T.TorusGeometry(1.95, 0.09, 4, 20), GOLD, [SX, 20.6, SZ], [-0.5, 0.3, -0.3]);
// the free hand's claws glow at the tips
for (let k = 0; k < 4; k++) put(HA.L, box(0.18, 0.4, 0.18), VIO2, [6.8 + (k - 1.5) * 0.42, 6.95, -2.0]);

// ==== ANIMATIONS (degrees)
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3.2, loop: true, keys: [ // looming, breathing, the free hand flexing, head turning slowly
  A(0, { Chest: [0, -4, 0], Head: [-2, -8, 0], ShoulderL: [6, 0, 6], ElbowL: [0, 0, 0], ShoulderR: [0, 0, 0], Jaw: [0, 0, 0] }, { y: 0 }),
  A(1.6, { Chest: [2, 4, 0], Head: [2, 8, 0], ShoulderL: [12, 0, 10], ElbowL: [-10, 0, 0], ShoulderR: [-4, 0, 0], Jaw: [-5, 0, 0] }, { y: 0.4 }),
] });
anim('Walk', { dur: 1.8, loop: true, keys: [ // gliding, robe swaying
  A(0, { Hips: [0, 6, 3], Chest: [-4, -4, 0], ShoulderL: [14, 0, 6] }, { y: 0.2 }),
  A(0.9, { Hips: [0, -6, -3], Chest: [-4, 4, 0], ShoulderL: [-6, 0, 6] }, { y: 0.6 }),
] });
const sleepPose = (k) => ({ Chest: [-10 + k, 0, 3], Head: [-24 + k, 6, 6], ShoulderL: [-4, 0, 4], ElbowL: [0, 0, 0], ShoulderR: [4, 0, -2], Jaw: [0, 0, 0] }); // head bowed on his chest, dozing on his staff
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -0.3 }), A(2, sleepPose(4), { y: -0.1 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -0.3 }),
  A(0.25, mix(sleepPose(0), { Head: [16, 0, 0], Jaw: [-18, 0, 0] }), { y: 0.2 }, 'o'),
  A(0.8, { Chest: [6, 0, 0], Head: [6, 14, 0] }, { y: 0.4 }, 'b'),
  A(1.0, { Chest: [6, 0, 0], Head: [6, -14, 0] }),
  A(1.2, {}),
] });
// ROAR: rears up, the free arm thrown wide, the staff raised high, jaw dropped
const roar = { Chest: [14, 0, 0], Head: [22, 0, 0], Jaw: [-30, 0, 0], ShoulderL: [30, 0, 70], ElbowL: [-30, 0, 0], ShoulderR: [-10, 0, 24], ElbowR: [0, 0, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.5, roar, { y: 1.2 }, 'b'),
  A(0.9, mix(roar, { Head: [26, 4, 0] }), { y: 1.4 }),
  A(1.3, mix(roar, { Head: [20, -4, 0] }), { y: 1.2 }),
  A(2.3, {}),
] });
// CHARGE: the staff's orb thrust at you
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { Chest: [-12, 10, 0], Head: [-4, 10, 0], ShoulderR: [-70, 0, -10], ElbowR: [20, 0, 0], ShoulderL: [20, 0, 20], Jaw: [-12, 0, 0] }, { f: 0.6, y: 0.3 }, 'b'),
  A(1.1, { Chest: [-14, 12, 0], Head: [-6, 12, 0], ShoulderR: [-74, 0, -10], ElbowR: [20, 0, 0], ShoulderL: [20, 0, 20], Jaw: [-10, 0, 0] }, { f: 0.7, y: 0.3 }),
  A(1.4, {}),
] });
// ==== THE BOSS FIGHT (BossFights / BossClient: `hit` = the moment the server's hit lands; +X shoulder = swing the arm
// forward / up in front, ShoulderL +Z / ShoulderR -Z = raise it out to the side, +X chest = lean back, -X jaw = open;
// the staff is in his right hand)
const armsK = (x, z) => ({ ShoulderL: [x, 0, z], ShoulderR: [x, 0, -z] });
// SHADOW HANDS (hit 0.6): a quick summon - both hands thrust down - then he holds them out, fingers curling, steering
// the shadows after you (held while they follow)
const steer = (k) => mix(armsK(50, 30 + 10 * k), { ElbowL: [30, 0, 0], ElbowR: [30, 0, 0], Chest: [-6, 8 * k, 0], Head: [-4, 10 * k, 0], Jaw: [-20, 0, 0] });
anim('ShadowHands', { dur: 2.6, hit: 0.6, keys: [
  A(0, {}),
  A(0.4, mix(armsK(60, 70), { Chest: [10, 0, 0], Head: [12, 0, 0], Jaw: [-24, 0, 0] }), { y: 0.8 }, 'o'),
  A(0.6, mix(armsK(60, 22), { Chest: [-16, 0, 0], Head: [-10, 0, 0], Jaw: [-36, 0, 0] }), { y: -0.4, f: 0.4 }, 'i'),
  A(1.3, steer(1), { y: 0.2 }),
  A(2.0, steer(-1), { y: 0.3 }),
  A(2.6, steer(0), { y: 0.3 }),
] });
// DARKNESS (hit 1.0): the staff raised high over his head, his free arm sweeping the light away - he holds it while the
// arena is dark
const dark = { ShoulderR: [168, 0, -10], ElbowR: [0, 0, 0], ShoulderL: [20, 0, 80], ElbowL: [-20, 0, 0], Chest: [12, 0, 0], Head: [18, 0, 0], Jaw: [-24, 0, 0] };
anim('Darkness', { dur: 2.0, hit: 1.0, keys: [
  A(0, {}),
  A(0.6, mix(dark, { ShoulderL: [60, 0, 20] }), { y: 1.2 }, 'b'),
  A(1.0, dark, { y: 1.6 }, 'o'),
  A(2.0, mix(dark, { Head: [12, 0, 0], Jaw: [-14, 0, 0] }), { y: 1.8 }),
] });
// CROWN BLADES (hit 1.2): he winds round, arms crossed in... then FLINGS them wide, spinning - the blades fly out
anim('CrownBlades', { dur: 1.9, hit: 1.2, keys: [
  A(0, {}),
  A(0.6, mix(armsK(60, -20), { Hips: [0, -40, 0], Chest: [-6, -20, 0], Head: [0, 20, 0], Jaw: [-10, 0, 0] }), { y: 0.4 }, 'o'),
  A(1.0, mix(armsK(64, -26), { Hips: [0, -48, 0], Chest: [-8, -24, 0], Head: [0, 24, 0], Jaw: [-14, 0, 0] }), { y: 0.6 }),
  A(1.2, mix(armsK(10, 90), { Hips: [0, 40, 0], Chest: [6, 20, 0], Head: [8, -10, 0], Jaw: [-36, 0, 0] }), { y: 0.8 }, 'i'),
  A(1.9, mix(armsK(6, 84), { Hips: [0, 10, 0], Chest: [6, 4, 0], Head: [8, 0, 0], Jaw: [-20, 0, 0] }), { y: 0.8 }),
] });
// VOID SLAM (hit 1.6, then EXHAUSTED): he rises up high, both arms + the staff over his head... and SLAMS down
const slam = mix(armsK(70, 18), { Hips: [-14, 0, 0], Chest: [-24, 0, 0], Head: [-8, 0, 0], Jaw: [-34, 0, 0] });
// (hit 3.4: it appears, arms spread wide DRAWING everyone in for the pull, then both arms + the staff up high... SLAM)
anim('VoidSlam', { dur: 4.0, hit: 3.4, keys: [
  A(0, {}),
  A(0.6, mix(armsK(30, 80), { ElbowL: [-30, 0, 0], ElbowR: [-30, 0, 0], Chest: [10, 0, 0], Head: [10, 0, 0], Jaw: [-30, 0, 0] }), { y: 1.5 }, 'o'),
  A(1.6, mix(armsK(40, 70), { ElbowL: [40, 0, 0], ElbowR: [40, 0, 0], Chest: [6, 0, 0], Head: [6, 0, 0], Jaw: [-40, 0, 0] }), { y: 2 }),
  A(2.4, mix(armsK(36, 76), { ElbowL: [-20, 0, 0], ElbowR: [-20, 0, 0], Chest: [8, 0, 0], Head: [8, 0, 0], Jaw: [-44, 0, 0] }), { y: 2.5 }),
  A(3.0, mix(armsK(166, 16), { Chest: [16, 0, 0], Head: [20, 0, 0], Jaw: [-40, 0, 0] }), { y: 4.5 }, 'b'),
  A(3.4, slam, { y: -1.4, f: 0.6 }, 'i'),
  A(4.0, mix(slam, { Jaw: [-20, 0, 0] }), { y: -1.2, f: 0.6 }),
] });
// STUNNED / EXHAUSTED (loop): bent double, leaning on his staff, panting, head hanging, swaying
const tired = (sd) => ({ ShoulderR: [50, 0, -8], ElbowR: [10, 0, 0], ShoulderL: [30, 0, 8 + 4 * sd], Hips: [-12, 0, 3 * sd], Chest: [-22, 0, 4 * sd], Head: [-18, 8 * sd, 10 * sd], Jaw: [-28, 0, 0] });
anim('Stunned', { dur: 2.2, loop: true, keys: [
  A(0, tired(1), { y: -1.2 }),
  A(0.55, mix(tired(0), { Chest: [-26, 0, 0], Jaw: [-36, 0, 0] }), { y: -1.5 }),
  A(1.1, tired(-1), { y: -1.2 }),
  A(1.65, mix(tired(0), { Chest: [-26, 0, 0], Jaw: [-36, 0, 0] }), { y: -1.5 }),
] });
anim('Flinch', { dur: 0.45, keys: [
  A(0, {}),
  A(0.08, mix(armsK(-10, 30), { Chest: [10, -8, 0], Head: [16, -10, 0], Jaw: [-26, 0, 0] }), { y: 0.2, f: -0.6 }, 'o'),
  A(0.45, {}),
] });
// DEATH: he screams at the sky, arms wide, crumples to his knees and slumps forward, the crown tipping
anim('Death', { dur: 2.6, keys: [
  A(0, {}),
  A(0.4, mix(armsK(30, 80), { Chest: [20, 0, 0], Head: [30, 0, 0], Jaw: [-50, 0, 0] }), { y: 1 }, 'o'),
  A(1.0, mix(armsK(20, 70), { Chest: [16, 8, 6], Head: [24, 10, 8], Jaw: [-46, 0, 0] }), { y: 0.6 }),
  A(1.8, mix(armsK(30, 20), { Hips: [-20, 0, 6], Chest: [-30, 0, 4], Head: [-20, 0, 10], Jaw: [-40, 0, 0] }), { y: -4 }, 'i'),
  A(2.6, mix(armsK(40, 14), { Hips: [-34, 0, 8], Chest: [-36, 0, 6], Head: [-26, 0, 14], Jaw: [-30, 0, 0] }), { y: -5.5 }),
] });
anim('Laugh', { dur: 0.6, loop: true, keys: [
  A(0, mix(armsK(20, 40), { Chest: [14, 0, 0], Head: [22, 0, 0], Jaw: [-40, 0, 0] }), { y: 0.5 }),
  A(0.3, mix(armsK(26, 34), { Chest: [4, 0, 0], Head: [8, 0, 0], Jaw: [-10, 0, 0] }), { y: -0.1 }, 'o'),
] });
// ==== MODEL END
