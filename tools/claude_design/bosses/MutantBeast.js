// META {"name":"Mutant Beast","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#9dff3d","bg":"#161a0c","cam":[-30,14,-36],"look":[0,9,0]}
// ==== MODEL START
// THE MUTANT BEAST (Wasteland's guardian, redesigned - owner: "everything from now on 10000x cooler"): a hulking
// TWO-HEADED mutant wolf from the toxic wastes. Patchy olive fur with bald scarred patches, glowing radioactive green
// sores + veins, a row of jagged bone spikes down its back, metal scrap bolted on (a rusty collar, a riveted plate on
// one shoulder), a third mutated ARM sprouting from its back clutching a leaking barrel. Its BIG head is a FURIOUS
// snarling brute (one tusk, heavy brows, the jaw drops); the SMALL head beside it is a goofy happy idiot (crossed eyes,
// tongue lolling) - two moods in one beast. Eyes / Lids / Jaw are own pieces. Faces -Z, ground y = 0, ~18 tall.
const FUR = S(0x6a6a3a), FUR2 = S(0x55552c), FUR3 = S(0x7e7e48), SKIN = S(0x9a7a6a), SCAR = S(0xb88a7a), BONE = S(0xe8e0c8), BONE2 = S(0xc8bfa4);
const RUST = S(0x9a5a2a), RUST2 = S(0x7a4420), METAL = S(0x6a6e74), BARREL = S(0xd8b02a), DARK = P(0x10140a), WHITE = P(0xffffff);
const RAD = G(0x9dff3d), RAD2 = G(0xd6ff5a), EYE = G(0xffe14a), EYE2 = G(0xff5a3a), TONGUE = S(0xe86a8a), GUM = S(0xb04a5a);
const BODY = bone('Body', null, [0, 8, 0]);
const NECK = bone('Neck', 'Body', [-0.8, 10, -3.6]);
const HEAD = bone('Head', 'Neck', [-1.0, 12.4, -6.0]);
const JAW = bone('Jaw', 'Head', [-1.0, 11.4, -6.8]);
const EYES = bone('Eyes', 'Head', [-1.0, 13.6, -8.4]);
const LIDS = bone('Lids', 'Head', [-1.0, 13.6, -8.4]);
const HEAD2 = bone('Head2', 'Body', [3.6, 11.4, -3.8]);
const ARM3 = bone('Arm3', 'Body', [1.0, 11.4, 2.4]);
const TAIL = bone('Tail', 'Body', [0, 9.0, 5.4]);
const LG = {}, KN = {};
[['FL', -1, -3.0], ['FR', 1, -3.0], ['BL', -1, 3.6], ['BR', 1, 3.6]].forEach(([n, sd, z]) => {
  LG[n] = bone('Leg' + n, 'Body', [sd * 2.8, 7.2, z]);
  KN[n] = bone('Knee' + n, 'Leg' + n, [sd * 3.0, 3.4, z + (z < 0 ? -0.6 : 0.8)]);
});
// ---- the BODY: a huge hunched barrel-chest, haunches lower at the back, fur, bald scarred patches, glowing sores
put(BODY, blob(4.4, 3.6, 6.4, 1), FUR, [0, 8.6, 0.2]);
put(BODY, blob(4.6, 4.0, 3.4, 1), FUR3, [0, 9.4, -2.8]); // the massive shoulders/chest
[[2.6, 9.8, 1.6, 1.4], [-3.0, 8.2, 2.4, 1.1], [1.0, 6.4, -3.2, 1.2]].forEach(([x, y, z, r]) => { const p = put(BODY, blob(r, r * 0.8, r * 0.3, 1), SCAR, [x, y, z]); p.lookAt(x * 3, y, z * 3); }); // bald patches
[[3.4, 10.6, 0.8], [-3.6, 9.0, 1.2], [2.2, 7.2, -4.2], [-1.6, 11.8, 2.6], [3.8, 8.4, 3.0]].forEach((p, i) => put(BODY, ball(0.45 - (i % 2) * 0.12, 1), RAD, p)); // radioactive sores
[[-3.8, 10.2, -1.6, -3.4, 7.4, 1.8], [3.9, 10.4, -1.0, 3.6, 7.6, 2.4]].forEach(([x1, y1, z1, x2, y2, z2]) => limb(BODY, [x1, y1, z1], [x2, y2, z2], 0.12, 0.1, RAD2, 4)); // glowing veins
for (let k = 0; k < 6; k++) spike(BODY, [0, 12.2 - k * 0.35, -2.2 + k * 1.3], [0, 1, 0.3], 1.8 - k * 0.15, 0.4, k % 2 ? BONE : BONE2, 4); // bone spikes down its back
// scrap metal: a riveted plate bolted on its left shoulder, a rusty collar
put(BODY, box(0.5, 2.8, 3.0), METAL, [-4.4, 9.8, -2.6], [0, 0, 0.2]);
[[-4.68, 10.8, -3.6], [-4.68, 10.8, -1.6], [-4.68, 8.8, -3.6], [-4.68, 8.8, -1.6]].forEach((p) => put(BODY, ball(0.18, 1), RUST, p));
// ---- legs: thick, digitigrade, clawed
Object.entries(LG).forEach(([n, B]) => {
  const sd = n.endsWith('L') ? -1 : 1, z = n.startsWith('F') ? -3.0 : 3.6, zk = z + (z < 0 ? -0.6 : 0.8);
  limb(B, [sd * 2.8, 7.6, z], [sd * 3.0, 3.4, zk], 1.5, 1.0, FUR2, 6);
  limb(KN[n], [sd * 3.0, 3.4, zk], [sd * 3.0, 0.8, z - 0.4], 0.9, 0.8, FUR, 6);
  put(KN[n], box(2.0, 0.8, 2.4), FUR3, [sd * 3.0, 0.4, z - 0.8]);
  for (let k = 0; k < 3; k++) spike(KN[n], [sd * 3.0 + (k - 1) * 0.6, 0.3, z - 2.0], [0, -0.3, -1], 0.7, 0.18, BONE, 4); // claws
});
// ---- the BIG HEAD: on a thick neck, a brutish skull, heavy brows, a rusty collar round the neck
limb(NECK, [-0.8, 10.4, -3.6], [-1.0, 12.4, -6.0], 2.0, 1.7, FUR3, 7);
put(NECK, new T.TorusGeometry(1.9, 0.4, 6, 14), RUST2, [-0.9, 11.4, -4.8]).rotation.x = 0.9; // the collar
[0, 1.2, -1.2].forEach((o) => spike(NECK, [-0.9 + o, 12.4, -4.2], [o * 0.4, 1, 0.6], 0.7, 0.18, METAL, 4)); // collar spikes
put(HEAD, box(4.0, 3.2, 3.6), FUR, [-1.0, 13.0, -7.0]); // the skull (z -5.2..-8.8)
put(HEAD, box(3.0, 1.6, 2.2), FUR3, [-1.0, 12.4, -9.6]); // the snout (z -8.5..-10.7)
put(HEAD, box(1.2, 0.6, 0.4), DARK, [-1.0, 12.9, -10.85]); // the nose
[-1, 1].forEach((sd) => { const e = spike(HEAD, [-1.0 + sd * 1.6, 14.6, -6.6], [sd * 0.5, 1, 0.4], 1.8, 0.6, FUR2, 4); }); // torn ears
// its eyes (own bone): small, burning, under a HEAVY brow scowling down hard
[-1, 1].forEach((sd) => {
  put(EYES, box(1.0, 0.6, 0.4), EYE2, [-1.0 + sd * 1.2, 13.6, -8.95]); // (thick)
  put(EYES, box(0.25, 0.3, 0.08), DARK, [-1.0 + sd * 1.2, 13.6, -9.18]);
  put(HEAD, box(1.7, 0.6, 0.7), FUR2, [-1.0 + sd * 1.2, 14.25, -8.95], [0, 0, sd * 0.4]); // the brow, slammed down in a V
  put(LIDS, box(1.05, 0.65, 0.45), FUR2, [-1.0 + sd * 1.2, 13.6, -8.97]);
});
// the JAW (own bone): a snarl - gums, jagged teeth, one big tusk jutting up out of it
put(JAW, box(2.8, 0.9, 2.2), FUR2, [-1.0, 11.2, -9.4]); // y 10.75..11.65
put(JAW, box(2.6, 0.3, 0.1), GUM, [-1.0, 11.6, -10.55]);
for (let k = 0; k < 4; k++) spike(JAW, [-2.1 + k * 0.7, 11.6, -10.55], [0, 1, 0], 0.5, 0.15, BONE, 4);
spike(JAW, [-2.0, 11.6, -10.3], [-0.2, 1, -0.1], 1.6, 0.32, BONE2, 5); // the tusk
// ---- the SMALL HEAD: a goofy happy little head on its own neck to the right - crossed eyes, tongue lolling
limb(HEAD2, [2.6, 10.4, -3.4], [3.8, 11.6, -5.0], 1.1, 0.9, FUR3, 6);
put(HEAD2, box(2.2, 1.9, 2.2), FUR, [3.9, 12.0, -5.6]);
put(HEAD2, box(1.6, 1.0, 1.3), FUR3, [3.9, 11.6, -7.2]);
put(HEAD2, box(0.6, 0.35, 0.2), DARK, [3.9, 11.9, -7.9]);
[-1, 1].forEach((sd) => {
  put(HEAD2, box(0.7, 0.75, 0.3), WHITE, [3.9 + sd * 0.55, 12.6, -6.8]); // big round eyes...
  put(HEAD2, box(0.3, 0.35, 0.1), DARK, [3.9 + sd * 0.55 - sd * 0.15, 12.55, -6.98]); // ...CROSSED
  spike(HEAD2, [3.9 + sd * 0.8, 13.0, -5.4], [sd * 0.8, 1, 0], 1.0, 0.35, FUR2, 4); // floppy ears
});
chain(HEAD2, [[3.9, 11.1, -7.6], [4.1, 10.3, -8.0], [4.0, 9.5, -7.8]], 0.3, 0.22, TONGUE, 5); // tongue lolling out
// ---- the THIRD ARM: a mutated arm sprouting from its back, clutching a leaking radioactive barrel overhead
chain(ARM3, [[1.0, 11.6, 2.4], [2.4, 14.0, 2.6], [2.8, 15.8, 1.6]], 0.8, 0.6, SKIN, 6);
put(ARM3, blob(0.9, 0.8, 0.9, 1), SKIN, [2.8, 16.0, 1.4]);
put(ARM3, new T.CylinderGeometry(1.3, 1.3, 2.6, 12), BARREL, [2.8, 17.4, 1.2]); // the barrel
[16.5, 18.3].forEach((y) => put(ARM3, new T.TorusGeometry(1.32, 0.1, 4, 18), RUST2, [2.8, y, 1.2]).rotation.x = Math.PI / 2);
put(ARM3, box(1.0, 1.0, 0.1), DARK, [2.8, 17.4, -0.12]); // a ☢ plate (dark) on it
put(ARM3, ball(0.3, 1), RAD, [2.8, 17.4, -0.2]);
[[2.0, 15.6, 0.4], [2.2, 14.6, 0.6], [2.4, 13.6, 0.8]].forEach((p, i) => put(ARM3, ball(0.3 - i * 0.06, 1), RAD2, p)); // goo dripping out of it
// ---- the TAIL: ragged, a glowing tip
chain(TAIL, [[0, 9.0, 5.4], [0, 10.4, 7.4], [0.6, 11.8, 8.6], [1.2, 12.4, 9.0]], 0.9, 0.3, FUR2, 6);
put(TAIL, ball(0.5, 1), RAD, [1.2, 12.5, 9.1]);

// ==== ANIMATIONS
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 2.4, loop: true, keys: [ // heavy breathing, the small head bobbing happily
  A(0, { Neck: [-4, -4, 0], Head: [2, -4, 0], Head2: [0, 10, 8], Arm3: [0, 0, -4], Tail: [0, 14, 0], Jaw: [-6, 0, 0] }),
  A(1.2, { Neck: [2, 4, 0], Head: [-2, 4, 0], Head2: [0, -10, -8], Arm3: [0, 0, 4], Tail: [0, -14, 0], Jaw: [-2, 0, 0] }, { y: 0.3 }),
] });
anim('Walk', { dur: 0.9, loop: true, keys: [ // a loping gallop
  A(0, { LegFL: [26, 0, 0], LegFR: [16, 0, 0], LegBL: [-22, 0, 0], LegBR: [-14, 0, 0], Body: [4, 0, 0], Neck: [-6, 0, 0], Head2: [10, 0, 10] }, { y: 0.2 }),
  A(0.45, { LegFL: [-20, 0, 0], LegFR: [-12, 0, 0], LegBL: [24, 0, 0], LegBR: [18, 0, 0], KneeBL: [-30, 0, 0], Body: [-4, 0, 0], Neck: [4, 0, 0], Head2: [-10, 0, -10] }, { y: 0.8 }),
] });
const sleepPose = (k) => ({ LegFL: [-60, 0, 0], KneeFL: [110, 0, 0], LegFR: [-60, 0, 0], KneeFR: [110, 0, 0], LegBL: [50, 0, 0], KneeBL: [-100, 0, 0], LegBR: [50, 0, 0], KneeBR: [-100, 0, 0], Neck: [-30 + k, 0, 0], Head: [-10, 0, 0], Head2: [-30, -10, 30], Arm3: [-20, 0, 20] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -4.0 }), A(2, sleepPose(3), { y: -3.8 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -4.0 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Jaw: [-16, 0, 0], Head2: [10, 0, 0] }), { y: -3.4 }, 'o'),
  A(0.8, { Neck: [6, 14, 0], Head2: [0, -20, 10] }, { y: 0.2 }, 'b'),
  A(1.0, { Neck: [6, -14, 0], Head2: [0, 20, -10] }),
  A(1.2, {}),
] });
// ROAR: rears up on its hind legs, big head howling, the third arm hoisting the barrel high, the small head yipping
const rear = { Body: [-28, 0, 0], LegFL: [50, 0, 0], KneeFL: [-70, 0, 0], LegFR: [40, 0, 0], KneeFR: [-60, 0, 0], LegBL: [28, 0, 0], LegBR: [28, 0, 0], Neck: [24, 0, 0], Head: [22, 0, 0], Jaw: [-40, 0, 0], Head2: [20, 0, 20], Arm3: [-20, 0, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.6, rear, { y: 2.4 }, 'b'),
  A(0.85, mix(rear, { Head2: [30, 10, -10] }), { y: 2.4 }),
  A(1.1, mix(rear, { Head2: [20, -10, 20] }), { y: 2.4 }),
  A(1.6, { Neck: [-10, 0, 0], Head: [-6, 0, 0], Jaw: [-20, 0, 0] }, { y: 0 }, 'i'), // slams down
  A(2.3, {}),
] });
anim('Charge', { dur: 1.4, keys: [ // head low, snarling, about to pounce
  A(0, {}),
  A(0.35, { Neck: [-20, 0, 0], Head: [6, 0, 0], Jaw: [-16, 0, 0], LegFL: [16, 0, 0], LegFR: [16, 0, 0], Body: [6, 0, 0] }, { f: 0.5, y: -0.6 }, 'b'),
  A(1.1, { Neck: [-22, 0, 0], Head: [6, 0, 0], Jaw: [-12, 0, 0], LegFL: [18, 0, 0], LegFR: [18, 0, 0], Body: [6, 0, 0] }, { f: 0.6, y: -0.7 }),
  A(1.4, {}),
] });
// ==== MODEL END
