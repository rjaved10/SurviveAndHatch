// META {"name":"Gingerbread Titan","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#ff7ac8","bg":"#2a1220","cam":[-30,15,-38],"look":[0,11,0]}
// ==== MODEL START
// THE GINGERBREAD TITAN (Candy's guardian, redesigned - owner: "everything from now on 10000x cooler"): a HUGE
// gingerbread man, thick + chunky like a cookie, white ICING piping round every edge, gumdrop buttons down his chest,
// a big BITE missing from the top of his head (crumbs + a jam filling showing), icing swirls on his cheeks, a frosted
// pink bow tie. His face: a big MANIC CHEERFUL icing grin (too happy), round button eyes made of chocolate drops with
// icing glints, icing brows raised high. He swings a giant CANDY-CANE club and holds a PEPPERMINT shield. Rainbow
// sprinkles all over. Eyes / Lids / Jaw are own pieces. Faces -Z, ground y = 0, ~23 tall.
const DOUGH = S(0xc77a3a), DOUGH2 = S(0xb0652c), DOUGH3 = S(0xd98e4a), ICE = S(0xfff6f0), ICE2 = S(0xffd6ea), JAM = S(0xd8304f);
const CHOC = S(0x3e2414), CHOC2 = S(0x5a3420), RED = S(0xe8304a), GREEN = S(0x3ec24a), PINK = S(0xff7ac8), MINTW = S(0xfffafa);
const GUM1 = S(0xff4a6a), GUM2 = S(0x4ad1ff), GUM3 = S(0xffd34a), GUM4 = S(0x9a5cff), DARK = P(0x1a0c06), WHITE = P(0xffffff), GLINT = G(0xffffff), SUGAR = G(0xffe9f6);
// ---- skeleton (biped, chunky)
const HIPS = bone('Hips', null, [0, 6, 0]);
const SPINE = bone('Spine', 'Hips', [0, 8, 0]);
const CHEST = bone('Chest', 'Spine', [0, 10, 0]);
const HEAD = bone('Head', 'Chest', [0, 16.2, 0]);
const JAW = bone('Jaw', 'Head', [0, 17.4, -1.6]);
const EYES = bone('Eyes', 'Head', [0, 20.0, -1.75]);
const LIDS = bone('Lids', 'Head', [0, 20.0, -1.75]);
const SH = {}, EL = {}, HA = {}, HI = {}, KN = {}, FO = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 5.4, 14.2, 0]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 8.0, 12.0, 0]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 9.8, 9.6, -0.4]);
  HI[s] = bone('Hip' + s, 'Hips', [sd * 2.6, 5.4, 0]);
  KN[s] = bone('Knee' + s, 'Hip' + s, [sd * 3.0, 3.0, 0]);
  FO[s] = bone('Foot' + s, 'Knee' + s, [sd * 3.2, 0.9, -0.2]);
});
// icing piping: a row of little white blobs along a line (on a surface)
const pipe = (B, a, b, n, r) => { for (let k = 0; k <= n; k++) { const u = k / n; put(B, ball(r || 0.26, 1), ICE, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); } };
const sprinkle = (B, p, i) => put(B, box(0.42, 0.13, 0.13), [GUM1, GUM2, GUM3, GREEN, GUM4][i % 5], p, [0, 0, (i * 1.7) % 3]);

// ---- the body: a thick cookie slab torso (front z -1.6), gumdrop buttons, icing round its edge, a bow tie
put(HIPS, box(7.4, 2.4, 3.2), DOUGH, [0, 6.0, 0]); // y 4.8..7.2
put(SPINE, box(7.8, 2.8, 3.2), DOUGH, [0, 8.6, 0]); // y 7.2..10.0
put(CHEST, box(9.4, 6.2, 3.2), DOUGH, [0, 13.1, 0]); // y 10.0..16.2, z -1.6..1.6
pipe(CHEST, [-4.7, 16.0, -1.65], [4.7, 16.0, -1.65], 14); // icing along its top edge
pipe(SPINE, [-3.9, 7.4, -1.65], [3.9, 7.4, -1.65], 11); // ... and the belt line
[[0, 14.6], [0, 12.6], [0, 10.6], [0, 8.6]].forEach(([x, y], i) => { // gumdrop buttons
  const B = y > 10 ? CHEST : SPINE;
  const g = put(B, new T.SphereGeometry(0.75, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), [GUM1, GUM3, GUM2, GREEN][i], [x, y, -1.6]); g.rotation.x = -Math.PI / 2;
  put(B, ball(0.12, 1), SUGAR, [x + 0.25, y + 0.25, -2.2]);
});
// the frosted pink bow tie
[-1, 1].forEach((sd) => { const w = put(CHEST, new T.ConeGeometry(1.1, 2.0, 4), PINK, [sd * 1.1, 15.6, -1.9]); w.rotation.z = sd * Math.PI / 2; });
put(CHEST, ball(0.55, 1), ICE2, [0, 15.6, -2.0]);
for (let k = 0; k < 10; k++) sprinkle(CHEST, [-3.6 + (k % 5) * 1.8 + (k > 4 ? 0.9 : 0), 11.0 + (k > 4 ? 3.2 : 0.4), -1.68], k); // sprinkles on the cookie
// ---- the HEAD: a big round cookie (a thick disc facing forward), a BITE out of its top-right, icing round its edge
const head = put(HEAD, new T.CylinderGeometry(4.2, 4.2, 3.0, 24), DOUGH3, [0, 20.2, 0]); head.rotation.x = Math.PI / 2; // front face at z -1.5
put(HEAD, box(2.6, 1.8, 2.8), DOUGH, [0, 16.8, 0]); // the neck
const ring = put(HEAD, new T.TorusGeometry(4.0, 0.26, 5, 32, Math.PI * 1.55), ICE, [0, 20.2, -1.55]); ring.rotation.z = Math.PI * 0.62; // icing round the edge (gap where the bite is)
// the BITE: a scalloped notch out of its top-right (dark crumbly inside + jam), crumbs falling
[[2.4, 23.4], [3.4, 22.6], [1.4, 24.0]].forEach(([x, y], i) => { const b = put(HEAD, new T.CylinderGeometry(0.95, 0.95, 3.1, 10), DOUGH2, [x, y, 0]); b.rotation.x = Math.PI / 2; }); // (the bitten edge, darker)
put(HEAD, box(1.6, 0.4, 2.0), JAM, [2.5, 23.0, -0.2], [0, 0, 0.6]); // jam showing in the bite
// cheeks: icing swirls (spirals of piping)
[-1, 1].forEach((sd) => { for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.15 + k * 0.12; put(HEAD, ball(0.14, 1), ICE2, [sd * 2.6 + Math.cos(a) * r, 18.8 + Math.sin(a) * r, -1.6]); } });
// eyes (own bone): big chocolate-drop button eyes with icing glints, icing brows RAISED high (manic cheer)
[-1, 1].forEach((sd) => {
  const e = put(EYES, new T.SphereGeometry(0.95, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), CHOC, [sd * 1.5, 20.0, -1.5]); e.rotation.x = -Math.PI / 2; // (sticks 0.95 out of the face)
  put(EYES, ball(0.28, 1), GLINT, [sd * 1.5 + 0.35, 20.35, -2.3]);
  put(LIDS, box(1.9, 0.45, 0.6), CHOC2, [sd * 1.5, 20.0, -1.8]); // (asleep: shut into a dark line)
  pipe(HEAD, [sd * 0.7, 22.0, -1.6], [sd * 2.4, 22.5, -1.6], 4, 0.22); // icing brows, raised high
});
// the JAW (own bone): a huge icing GRIN - a wide curved piped smile, a dark mouth behind it, white candy teeth
for (let k = 0; k < 11; k++) {
  const x = -2.5 + k * 0.5, y = 17.9 + x * x * 0.12;
  put(JAW, box(0.55, 0.9, 0.2), DARK, [x, y - 0.25, -1.6]); // the mouth
  put(JAW, ball(0.22, 1), ICE, [x, y - 0.75, -1.72]); // the icing lower lip
  if (k > 0 && k < 10) put(JAW, box(0.4, 0.35, 0.2), WHITE, [x, y + 0.08, -1.72]); // teeth
}
// ---- arms: chunky cookie arms, icing cuffs, the CANDY CANE club in the right hand, a PEPPERMINT shield on the left
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  limb(SH[s], [sd * 4.7, 14.2, 0], [sd * 8.0, 12.0, 0], 1.6, 1.5, DOUGH, 6);
  limb(EL[s], [sd * 8.0, 12.0, 0], [sd * 9.8, 9.6, -0.4], 1.5, 1.4, DOUGH, 6);
  pipe(EL[s], [sd * 9.0, 10.9, -1.2], [sd * 9.0, 10.9, 1.0], 5, 0.2); // icing cuff
  put(HA[s], blob(1.5, 1.4, 1.5, 1), DOUGH3, [sd * 10.0, 9.0, -0.5]);
  // legs: thick cookie legs, icing zig-zag on the boots
  limb(HI[s], [sd * 2.6, 5.4, 0], [sd * 3.0, 3.0, 0], 1.7, 1.6, DOUGH, 6);
  put(KN[s], box(3.4, 2.2, 3.0), DOUGH, [sd * 3.0, 2.0, 0]);
  put(FO[s], box(3.8, 1.0, 4.4), DOUGH2, [sd * 3.2, 0.5, -0.4]);
  for (let k = 0; k < 4; k++) put(FO[s], ball(0.2, 1), ICE, [sd * 3.2 - 1.4 + k * 0.95, 1.05 + (k % 2) * 0.12, -2.65]);
});
// the CANDY CANE club: a long red + white striped shaft, the hook at the top
const CX = 10.0;
for (let k = 0; k < 9; k++) put(HA.R, new T.CylinderGeometry(0.55, 0.55, 1.0, 10), k % 2 ? RED : MINTW, [CX, 6.0 + k * 1.0, -0.5]);
put(HA.R, new T.TorusGeometry(1.4, 0.55, 8, 14, Math.PI), RED, [CX + 1.4, 15.0, -0.5]); // the hook
put(HA.R, ball(0.56, 1), MINTW, [CX + 2.8, 15.0, -0.5]);
// the PEPPERMINT shield: a big disc with red + white swirl slices, a wrapper twist each side
const PS = [-11.2, 9.4, -0.4];
for (let k = 0; k < 8; k++) {
  const g = new T.CylinderGeometry(2.8, 2.8, 0.6, 12, 1, false, k / 8 * Math.PI * 2, Math.PI * 2 / 8);
  const sl = put(HA.L, g, k % 2 ? RED : MINTW, PS); sl.rotation.z = Math.PI / 2;
}
[-1, 1].forEach((sd) => { const t = put(HA.L, new T.ConeGeometry(0.9, 1.6, 6), ICE2, [PS[0], PS[1], PS[2] + sd * 3.5]); t.rotation.x = sd * -Math.PI / 2; });

// ==== ANIMATIONS (degrees): +X arm/leg = forward/up, -X jaw = open
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 2, loop: true, keys: [ // a bouncy cheerful bob
  A(0, mix(arms(4, 10, 10), { Head: [0, -6, 4], Chest: [0, 0, 2] }), { y: 0 }),
  A(1, mix(arms(-4, 14, 18), { Head: [0, 6, -4], Chest: [0, 0, -2] }), { y: 0.5 }),
] });
anim('Walk', { dur: 1.0, loop: true, keys: [
  A(0, mix(arms(0, 12, 10), { ShoulderL: [-26, 0, -12], ShoulderR: [26, 0, 12], HipL: [26, 0, 0], HipR: [-22, 0, 0], Hips: [0, 6, -3], Head: [0, 6, 4] }), { y: -0.3 }),
  A(0.25, mix(arms(0, 12, 10), { HipR: [20, 0, 0], KneeR: [-44, 0, 0], Hips: [0, 0, 3] }), { y: 0.6 }),
  A(0.5, mix(arms(0, 12, 10), { ShoulderL: [26, 0, -12], ShoulderR: [-26, 0, 12], HipR: [26, 0, 0], HipL: [-22, 0, 0], Hips: [0, -6, 3], Head: [0, -6, -4] }), { y: -0.3 }, 'o'),
  A(0.75, mix(arms(0, 12, 10), { HipL: [20, 0, 0], KneeL: [-44, 0, 0], Hips: [0, 0, -3] }), { y: 0.6 }),
] });
const sleepPose = (k) => mix(arms(20, 18, 30), { HipL: [70, 0, -14], HipR: [70, 0, 14], KneeL: [-100, 0, 0], KneeR: [-100, 0, 0], FootL: [30, 0, 0], FootR: [30, 0, 0], Chest: [-10 + k, 0, 0], Head: [-14 + k * 0.5, 0, 12], Jaw: [0, 0, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -3.2 }), A(2, sleepPose(3), { y: -3.0 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -3.2 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Jaw: [-14, 0, 0] }), { y: -2.8 }, 'o'),
  A(0.75, mix(arms(10, 12, 20), { KneeL: [-20, 0, 0], KneeR: [-20, 0, 0], HipL: [14, 0, 0], HipR: [14, 0, 0], Head: [6, 14, 0] }), { y: -0.4 }, 'b'),
  A(0.95, mix(arms(10, 12, 20), { Head: [6, -14, 0] })),
  A(1.2, {}),
] });
// ROAR: bangs the candy cane on his shield (CLONK CLONK) then raises it high, laughing
const roar = mix({ ShoulderR: [150, 0, 20], ElbowR: [20, 0, 0], ShoulderL: [40, 0, -20] }, { Chest: [12, 0, 0], Head: [20, 0, 0], Jaw: [-30, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.25, { ShoulderR: [90, 0, -30], ElbowR: [60, 0, 0], ShoulderL: [60, 0, 20] }, {}, 'o'),
  A(0.4, { ShoulderR: [70, 0, -50], ElbowR: [50, 0, 0], ShoulderL: [60, 0, 20], Jaw: [-10, 0, 0] }, {}, 'i'),
  A(0.55, { ShoulderR: [90, 0, -30], ElbowR: [60, 0, 0], ShoulderL: [60, 0, 20] }, {}, 'o'),
  A(0.7, { ShoulderR: [70, 0, -50], ElbowR: [50, 0, 0], ShoulderL: [60, 0, 20], Jaw: [-10, 0, 0] }, {}, 'i'),
  A(1.0, roar, { y: 0.8 }, 'b'),
  A(1.2, mix(roar, { Head: [24, 6, 4] }), { y: 0.9 }),
  A(1.4, mix(roar, { Head: [18, -6, -4] }), { y: 0.8 }),
  A(1.7, roar, { y: 0.6 }),
  A(2.3, {}),
] });
anim('Charge', { dur: 1.4, keys: [ // points the candy cane at you
  A(0, {}),
  A(0.35, { ShoulderR: [95, 0, 6], ElbowR: [0, 0, 0], ShoulderL: [30, 0, -10], Chest: [-6, -18, 0], Head: [-4, -10, 6], Jaw: [-14, 0, 0] }, { f: 0.4 }, 'b'),
  A(1.1, { ShoulderR: [98, 0, 4], ElbowR: [0, 0, 0], ShoulderL: [30, 0, -10], Chest: [-8, -20, 0], Head: [-6, -12, 6], Jaw: [-10, 0, 0] }, { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
