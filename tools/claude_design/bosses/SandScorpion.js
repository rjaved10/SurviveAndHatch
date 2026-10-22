// META {"name":"Sand Scorpion","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#ffb02e","bg":"#241a10","cam":[-26,18,-30],"look":[0,5,0]}
// ==== MODEL START
// THE SAND SCORPION (Desert's guardian, redesigned - owner: "same creatures, way better"): a big sandstone-gold
// scorpion with turquoise temple-carving bands, two huge pincers (the inner finger of each snaps: PinchL / PinchR),
// a segmented tail curling up over its back to a glowing amber stinger, eight jointed legs, and a face - big glowing
// eyes under angry brow plates, chelicerae, a little gem on its crown. Its eyes are their own piece (Eyes: they POP
// when it notices you). Faces -Z, ground y = 0.
const SAND = S(0xe2ad4f), SAND2 = S(0xc98b34), SAND3 = S(0xf2c978), DARK = S(0x6b4220), DARK2 = S(0x8a5a2b);
const TURQ = S(0x2fc7bd), TURQ2 = S(0x1f9a93), CLAWT = S(0x4a2d16), BLK = P(0x140c06), WHITE = P(0xffffff);
const EYE = G(0xffa020), STING = G(0xffb02e), GEM = G(0x3ff0e2), DOT = G(0xffe9a8);
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateX(Math.PI / 2); return g; };
// ---- skeleton
const BODY = bone('Body', null, [0, 3.6, 0]);
const HEAD = bone('Head', 'Body', [0, 3.8, -3.8]);
const EYES = bone('Eyes', 'Head', [0, 4.25, -6.7]);
const LIDS = bone('Lids', 'Head', [0, 4.25, -6.7]); // (closed eyes: shown only while it sleeps - BossClient swaps Eyes / Lids)
const GASP = bone('Gasp', 'Head', [0, 3.0, -6.8]); // (the shocked open mouth: shown only in its cartoon take)
const T1 = bone('Tail1', 'Body', [0, 3.9, 4.6]);
const T2 = bone('Tail2', 'Tail1', [0, 5.6, 7.4]);
const T3 = bone('Tail3', 'Tail2', [0, 8.6, 8.6]);
const T4 = bone('Tail4', 'Tail3', [0, 11.6, 7.8]);
const ST = bone('Sting', 'Tail4', [0, 13.4, 5.6]);
const ARM = {}, CLAW = {}, PIN = {}, LEG = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  ARM[s] = bone('Arm' + s, 'Body', [sd * 2.6, 3.8, -3.6]);
  CLAW[s] = bone('Claw' + s, 'Arm' + s, [sd * 5.6, 4.2, -7.4]);
  PIN[s] = bone('Pinch' + s, 'Claw' + s, [sd * 4.9, 4.2, -9.8]);
  for (let i = 1; i <= 4; i++) LEG[s + i] = bone('Leg' + s + i, 'Body', [sd * 3.0, 3.3, -2.0 + (i - 1) * 1.7]);
});

// ---- body (every piece sits ON a surface - owner: "make sure there are no overlapping things"):
// the carapace (z -3.8..1.0), three stepped abdomen plates behind it (1.0..4.6), a belly plate under them all
put(BODY, box(6.4, 2.6, 4.8), SAND, [0, 3.6, -1.4]); // y 2.3..4.9
put(BODY, box(5.6, 0.6, 4.4), SAND3, [0, 5.2, -1.4]); // on top: y 4.9..5.5
put(BODY, box(5.6, 0.2, 0.6), TURQ, [0, 5.6, -3.0]); // a turquoise stripe on the top plate: y 5.5..5.7
put(BODY, box(5.6, 0.2, 0.6), TURQ, [0, 5.6, 0.2]);
[[1.65, 1.3, 5.8, 2.4], [2.9, 1.2, 5.2, 2.2], [4.05, 1.1, 4.4, 2.0]].forEach(([z, d, w, h], i) => {
  const base = 2.3; // all sit on the belly
  put(BODY, box(w, h, d), i % 2 ? SAND2 : SAND, [0, base + h / 2, z]);
  put(BODY, box(w - 0.6, 0.4, d - 0.2), i % 2 ? SAND3 : SAND2, [0, base + h + 0.2, z]); // its ridge, on top
});
put(BODY, box(5.2, 0.5, 8.2), DARK2, [0, 2.05, 0.3]); // the belly: y 1.8..2.3, z -3.8..4.4
// little spikes up the carapace's back ridge (on the top plate, between the stripes)
for (let i = 0; i < 3; i++) spike(BODY, [0, 5.5, -2.2 + i * 0.85], [0, 1, 0.3], 0.8, 0.26, DARK2, 4);

// ---- head: a block on the carapace's front (z -6.6..-3.8), a crown plate on top, a gem on that
put(HEAD, box(5.0, 2.4, 2.8), SAND, [0, 3.9, -5.2]); // y 2.7..5.1, front face z = -6.6
put(HEAD, box(4.4, 0.6, 2.6), SAND3, [0, 5.4, -5.2]); // y 5.1..5.7
put(HEAD, new T.OctahedronGeometry(0.45, 0), GEM, [0, 6.15, -5.2]); // sits on the crown plate
// the face, all on the front face (z -6.6): brows above the eyes, a mouth with two fangs below
[-1, 1].forEach((sd) => {
  // SNEAKY (owner: "why do all the facial expressions look the same"): the left brow cocked UP, the right one low
  // and slanted down over its squint - a sly, scheming look
  put(HEAD, box(1.8, 0.38, 0.3), DARK, [sd * 1.2, sd < 0 ? 5.6 : 4.95, -6.75], [0, 0, sd < 0 ? -0.12 : 0.3]);
});
// a SLY lopsided grin: a mouth line curling up on the right, ONE fang poking down at that side
put(HEAD, box(1.6, 0.28, 0.1), BLK, [0.2, 3.0, -6.65], [0, 0, 0.18]);
put(HEAD, box(0.6, 0.28, 0.1), BLK, [1.15, 3.28, -6.65], [0, 0, 0.7]); // the up-curl
spike(HEAD, [0.75, 2.98, -6.7], [0, -1, -0.1], 0.6, 0.17, WHITE, 4); // the one fang
// the SHOCKED SQUIGGLE (own bone, shown only during its take): a sand plate over the sly grin + fang, a thin wavy
// zig-zag mouth on it
put(GASP, box(2.6, 1.1, 0.12), SAND, [0, 2.95, -6.78]); // covers the grin + fang (z -6.72..-6.84)
for (let k = 0; k < 6; k++) put(GASP, box(0.5, 0.17, 0.06), BLK, [-1.03 + k * 0.41, 2.95, -6.87], [0, 0, k % 2 ? -0.6 : 0.6]); // (one joined zig-zag)
// eyes (own bone - they POP): dark socket, amber eye on it, a slit pupil + a glint on that
[-1, 1].forEach((sd) => {
  // narrowed, SHIFTY eyes: a squint, both pupils slid to one side (it's eyeing you up)
  put(EYES, box(1.7, 0.95, 0.2), BLK, [sd * 1.2, 4.2, -6.7]); // y 3.72..4.68
  put(EYES, box(1.35, 0.6, 0.3), EYE, [sd * 1.2, 4.2, -6.9]); // (thick so it shows)
  put(EYES, box(0.3, 0.55, 0.06), BLK, [sd * 1.2 - 0.38, 4.2, -7.08]); // pupil, slid sideways
  put(EYES, box(0.2, 0.2, 0.06), WHITE, [sd * 1.2 + 0.4, 4.35, -7.08]); // glint
});

// closed eyes (own bone, Lids): in the same spot as the open ones - only one of the two shows at a time
[-1, 1].forEach((sd) => {
  put(LIDS, box(1.7, 0.95, 0.3), SAND2, [sd * 1.2, 4.2, -6.75]); // the lid, over the socket
  put(LIDS, box(1.3, 0.2, 0.06), BLK, [sd * 1.2, 4.1, -6.93]); // the shut line
  put(LIDS, box(0.25, 0.2, 0.06), BLK, [sd * 1.2 + sd * 0.72, 4.22, -6.93], [0, 0, -sd * 0.6]); // its outer corner, curling up
});

// ---- tail: four chunky segments arcing up and over, knuckle joints, a glowing stinger on a bulb
const segs = [[T1, [0, 3.9, 4.6], [0, 5.6, 7.4], 2.0], [T2, [0, 5.6, 7.4], [0, 8.6, 8.6], 1.8], [T3, [0, 8.6, 8.6], [0, 11.6, 7.8], 1.6], [T4, [0, 11.6, 7.8], [0, 13.4, 5.6], 1.45]];
segs.forEach(([B, a, b, r], i) => {
  limb(B, a, b, r, r * 0.88, i % 2 ? SAND2 : SAND, 6);
  put(B, ball(r * 0.95, 1), i % 2 ? TURQ : SAND3, a); // the knuckle (turquoise every other one)
});
put(ST, blob(1.5, 1.3, 1.6, 1), SAND3, [0, 13.4, 5.6]);
spike(ST, [0, 13.0, 4.3], [0, -0.55, -1], 2.6, 0.55, STING, 5); // the stinger, glowing, pointing forward + down

// ---- pincers: an upper arm, a forearm, the big claw (a palm + fixed outer finger), the inner finger snaps (Pinch)
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  const elbow = [sd * 5.4, 4.8, -4.6];
  limb(ARM[s], [sd * 2.6, 3.8, -3.6], elbow, 0.75, 0.65, SAND2, 6);
  put(ARM[s], ball(0.8, 1), SAND3, elbow);
  limb(ARM[s], elbow, [sd * 5.6, 4.2, -6.8], 0.7, 0.8, SAND, 6);
  // the claw palm (z -10.0..-6.8, y 3.1..5.3), a plate on top, a turquoise cuff round its back end
  put(CLAW[s], box(3.0, 2.2, 3.2), SAND, [sd * 5.7, 4.2, -8.4]);
  put(CLAW[s], box(2.6, 0.5, 2.6), SAND3, [sd * 5.7, 5.55, -8.7]); // y 5.3..5.8
  put(CLAW[s], box(3.2, 2.4, 0.6), TURQ, [sd * 5.7, 4.2, -7.3]); // the cuff: a ring 0.1 proud all round
  for (let k = 0; k < 2; k++) spike(CLAW[s], [sd * 5.7, 5.8, -9.3 + k * 1.1], [0, 1, 0.2], 0.55, 0.2, DARK2, 4);
  chain(CLAW[s], [[sd * 6.5, 4.2, -9.9], [sd * 6.7, 4.2, -11.4], [sd * 5.9, 4.2, -12.8]], 0.75, 0.35, SAND2, 5);
  spike(CLAW[s], [sd * 5.9, 4.2, -12.8], [-sd * 0.8, 0, -0.6], 1.0, 0.36, CLAWT, 4);
  // the moving (inner) finger
  chain(PIN[s], [[sd * 4.9, 4.2, -9.9], [sd * 4.6, 4.2, -11.3], [sd * 5.1, 4.2, -12.4]], 0.6, 0.3, SAND3, 5);
  spike(PIN[s], [sd * 5.1, 4.2, -12.4], [sd * 0.7, 0, -0.6], 0.8, 0.28, CLAWT, 4);
  // eight legs: up and out to a knee, down to a pointed foot
  for (let i = 1; i <= 4; i++) {
    const z = -2.0 + (i - 1) * 1.7;
    const spread = (i - 2.5) * 0.9;
    const knee = [sd * 5.4, 5.6, z + spread];
    const foot = [sd * 7.6, 0.15, z + spread * 1.6];
    limb(LEG[s + i], [sd * 3.0, 3.3, z], knee, 0.6, 0.55, i % 2 ? SAND2 : SAND, 5);
    put(LEG[s + i], ball(0.62, 1), i % 2 ? TURQ : DARK2, knee);
    limb(LEG[s + i], knee, foot, 0.52, 0.2, i % 2 ? SAND : SAND2, 5);
  }
});

// ==== ANIMATIONS (degrees). Legs: Y = swing forward/back, Z = lift (+ lifts the R legs, - the L ones).
// Tail: + X lowers it back + down (uncurls it). Arms: Y swings the pincers in/out, X raises them. Pinch: Y opens.
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
const pinch = (o) => ({ PinchL: [0, o, 0], PinchR: [0, -o, 0] });
const tail = (a, b, c, d) => ({ Tail1: [a, 0, 0], Tail2: [b, 0, 0], Tail3: [c, 0, 0], Tail4: [d, 0, 0] });
const legs = (k) => { // a tripod-ish walk: L1 R2 L3 R4 vs R1 L2 R3 L4
  const o = {};
  for (let i = 1; i <= 4; i++) {
    const ph = (i % 2 ? 1 : -1) * k;
    o['LegL' + i] = [0, 16 * ph, -Math.max(0, ph) * 18];
    o['LegR' + i] = [0, 16 * ph, Math.max(0, -ph) * 18];
  }
  return o;
};
anim('Idle', { dur: 2.4, loop: true, keys: [
  A(0, mix(tail(0, 0, 0, 0), pinch(6), { ArmL: [0, -4, 0], ArmR: [0, 4, 0], Head: [0, -4, 0], Body: [0, 0, 1] })),
  A(1.2, mix(tail(4, -4, 6, 4), pinch(22), { ArmL: [4, 4, 0], ArmR: [4, -4, 0], Head: [2, 4, 0], Body: [0, 0, -1], Sting: [10, 0, 0] }), { y: 0.15 }),
] });
anim('Walk', { dur: 0.7, loop: true, keys: [
  A(0, mix(legs(1), tail(0, 2, 0, 0), pinch(10), { Body: [0, 3, 2], ArmL: [0, 6, 0], ArmR: [0, 6, 0] }), { y: 0.1 }),
  A(0.35, mix(legs(-1), tail(0, -2, 0, 0), pinch(10), { Body: [0, -3, -2], ArmL: [0, -6, 0], ArmR: [0, -6, 0] }), { y: 0.1 }),
] });
// SLEEP: flat on its belly, legs splayed, claws tucked in, tail drooped down behind, slow breathing
const sleepP = (k) => mix(tail(40 + k, 35, 30, 25), pinch(0), {
  ArmL: [-6, 22, 0], ArmR: [-6, -22, 0], Head: [-8 + k * 0.4, 0, 0], Sting: [-20, 0, 0],
  LegL1: [0, 0, -22], LegL2: [0, 0, -22], LegL3: [0, 0, -22], LegL4: [0, 0, -22], LegR1: [0, 0, 22], LegR2: [0, 0, 22], LegR3: [0, 0, 22], LegR4: [0, 0, 22],
});
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepP(0), { y: -1.6 }), A(2, sleepP(4), { y: -1.5 })] });
anim('Wake', { dur: 1.0, keys: [
  A(0, sleepP(0), { y: -1.6 }),
  A(0.2, mix(sleepP(0), { Head: [14, 0, 0] }, tail(20, 15, 10, 10)), { y: -0.6 }, "o"),
  A(0.55, mix(tail(10, 6, 6, 4), pinch(40), { ArmL: [20, -10, 0], ArmR: [20, 10, 0], Head: [8, 0, 0], Sting: [20, 0, 0] }), { y: 0.4 }, 'b'),
  A(1.0, {}),
] });
// ROAR: rears up, both pincers up and SNAPPING, the tail rattling its stinger
const rear = { Body: [-14, 0, 0], Head: [10, 0, 0], ArmL: [55, -20, 0], ArmR: [55, 20, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.35, mix(rear, pinch(50), tail(14, 8, 8, 6), { Sting: [30, 0, 0] }), { y: 0.6 }, 'b'),
  A(0.55, mix(rear, pinch(0), tail(18, 8, 8, 6), { Sting: [10, 0, 0] }), { y: 0.6 }),
  A(0.75, mix(rear, pinch(50), tail(14, 8, 8, 6), { Sting: [30, 0, 0] }), { y: 0.6 }),
  A(0.95, mix(rear, pinch(0), tail(18, 8, 8, 6), { Sting: [10, 0, 0] }), { y: 0.6 }),
  A(1.15, mix(rear, pinch(50), tail(14, 8, 8, 6), { Sting: [30, 0, 0] }), { y: 0.6 }),
  A(1.35, mix(rear, pinch(0), tail(18, 8, 8, 6), { Sting: [10, 0, 0] }), { y: 0.6 }),
  A(1.6, mix(rear, pinch(45), tail(16, 8, 8, 6), { Sting: [24, 0, 0] }), { y: 0.6 }),
  A(2.3, {}),
] });
// CHARGE: points its right pincer at you (open), the tail cocked forward ready to strike
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.3, mix(pinch(0), { ArmR: [10, -18, 0], PinchR: [0, -45, 0], ArmL: [0, 14, 0], Head: [4, -8, 0], Body: [-4, 0, 0] }, tail(16, 10, 10, 10), { Sting: [30, 0, 0] }), { f: 0.5 }, 'b'),
  A(1.1, mix(pinch(0), { ArmR: [12, -20, 0], PinchR: [0, -50, 0], ArmL: [0, 14, 0], Head: [4, -10, 0], Body: [-4, 0, 0] }, tail(18, 10, 10, 10), { Sting: [34, 0, 0] }), { f: 0.6 }),
  A(1.4, {}),
] });
// ==== MODEL END
