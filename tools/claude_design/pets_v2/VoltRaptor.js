// META {"name":"Volt Raptor","rarity":"Legendary","egg":"Thunderstorm","anim":"Fox","accent":"#5ff6ff","bg":"#0c1024","cam":[8,6,-12],"look":[0,3.3,0.6]}
// ==== MODEL START
// VOLT RAPTOR v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A lean storm-indigo velociraptor stalking on two
// powerful legs, body level, tail held straight out behind: chest / middle / hips with a darker saddle and a pale
// belly, glowing lightning-bolt ZIGZAG stripes down its flanks, thighs and tail. A long layered reptile skull (cranium,
// stepped snout, jaw hanging half open on ivory teeth with storm light crackling in the mouth), glaring cyan slit eyes
// under brass brow plates, a brass snout band, and a tall FEATHER CREST of slabs down its head and neck with glowing
// tips. Feathered forearms with hooked claws, thick thighs, brass greaves, and huge ivory SICKLE CLAWS raised on each
// foot. Ornate brass storm gear: a brass collar with glowing capacitor cubes, brass pauldrons + bracers, brass tail
// rings, and a brass STORM DYNAMO on its back - a wheel of glowing cubes that spins as it charges up.
const SC = S(0x2a3470), SC2 = S(0x1b2152), SC3 = S(0x36438a), BELLY = S(0x8e98cc), BELLY2 = S(0x737fb8);
const BRASS = S(0xdaa442), BRASS2 = S(0xa8762a), IVORY = S(0xe8dfc4), CLAW = S(0xd9cfae), DARK = P(0x070a16);
const FEA = S(0x3a2f7a), FEA2 = S(0x2a2260), VOLT = G(0x5ff6ff), CORE = G(0xe8ffff);
// a block stretched from a to b (w wide in X, d deep), for limbs + necks
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// a glowing lightning zigzag laid on a side face (x), going from z0 to z1 around height y
const bolt = (parent, x, y, z0, z1, mat) => {
  const n = 3, dz = (z1 - z0) / n;
  for (let i = 0; i < n; i++) put(parent, box(0.05, 0.1, Math.abs(dz) * 1.25), mat, [x, y + (i % 2 ? -0.12 : 0.12), z0 + dz * (i + 0.5)], [i % 2 ? 0.45 : -0.45, 0, 0]);
};
// ---- BODY: deep chest, middle, hips; darker saddle, pale belly
put(root, box(1.55, 1.55, 1.2), SC, [0, 3.75, -0.85]);
put(root, box(1.4, 1.35, 1.3), SC, [0, 3.8, 0.35]);
put(root, box(1.5, 1.35, 1.0), SC, [0, 3.85, 1.45]);
put(root, box(1.1, 0.16, 3.2), SC2, [0, 4.55, 0.35]); // saddle
put(root, box(1.0, 0.14, 2.6), BELLY, [0, 3.07, 0.2]);
put(root, box(1.1, 0.9, 0.1), BELLY, [0, 3.6, -1.48]);
[-1, 1].forEach((sd) => {
  bolt(root, sd * 0.73, 4.0, -0.1, 1.2, VOLT);
  bolt(root, sd * 0.8, 3.5, -1.2, -0.3, VOLT);
});
// NECK rising to the head + brass collar with glowing capacitor cubes
seg(root, [0, 4.0, -1.3], [0, 4.7, -1.85], 0.95, 0.9, SC);
seg(root, [0, 4.6, -1.8], [0, 5.25, -2.1], 0.85, 0.8, SC);
put(root, box(1.05, 0.25, 1.0), BRASS, [0, 4.4, -1.6], [-0.6, 0, 0]);
[-0.35, 0, 0.35].forEach((x) => put(root, box(0.2, 0.2, 0.2), VOLT, [x, 4.15, -2.05], [0, Math.PI / 4, 0]));
// brass pauldrons
[-1, 1].forEach((sd) => {
  put(root, box(0.3, 0.6, 0.9), BRASS, [sd * 0.82, 4.15, -0.95]);
  put(root, box(0.32, 0.16, 0.92), BRASS2, [sd * 0.83, 3.85, -0.95]);
  put(root, box(0.1, 0.18, 0.18), VOLT, [sd * 0.99, 4.2, -0.95], [Math.PI / 4, 0, 0]);
});
// ---- STORM DYNAMO: a brass mount on the back with a spinning wheel of glowing cubes (faces front)
const DY = [0, 5.35, 0.45];
[-1, 1].forEach((sd) => seg(root, [sd * 0.4, 4.55, 0.45], [sd * 0.2, DY[1], DY[2] + 0.2], 0.16, 0.16, BRASS2));
put(root, box(0.6, 0.2, 0.3), BRASS, [0, DY[1], DY[2] + 0.25]);
const dyn = joint('Dynamo', DY, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 2.2 });
put(dyn, box(0.4, 0.4, 0.3), CORE, DY, [0, 0, Math.PI / 4]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(dyn, box(0.28, 0.16, 0.16), BRASS, [DY[0] + Math.cos(a) * 0.62, DY[1] + Math.sin(a) * 0.62, DY[2]], [0, 0, a + Math.PI / 2]);
  if (k % 2 === 0) {
    seg(dyn, DY, [DY[0] + Math.cos(a) * 0.62, DY[1] + Math.sin(a) * 0.62, DY[2]], 0.07, 0.07, BRASS2);
    put(dyn, box(0.2, 0.2, 0.2), VOLT, [DY[0] + Math.cos(a) * 0.82, DY[1] + Math.sin(a) * 0.82, DY[2]], [0, 0, a + Math.PI / 4]);
  }
}
// ---- HEAD: cranium, stepped snout, half-open jaw, teeth, glowing mouth, eyes, crest
const head = joint('Head', [0, 5.2, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
put(head, box(1.15, 0.85, 1.0), SC, [0, 5.45, -2.45]); // cranium
put(head, box(1.2, 0.16, 0.9), SC2, [0, 5.92, -2.45]); // darker cap
put(head, box(0.9, 0.5, 0.8), SC, [0, 5.42, -3.25]); // snout
put(head, box(0.92, 0.12, 0.8), SC2, [0, 5.72, -3.25]);
put(head, box(0.72, 0.42, 0.45), SC3, [0, 5.38, -3.85]); // snout tip
put(head, box(0.2, 0.08, 0.06), DARK, [-0.17, 5.5, -4.08]);
put(head, box(0.2, 0.08, 0.06), DARK, [0.17, 5.5, -4.08]);
put(head, box(0.92, 0.12, 0.2), BRASS, [0, 5.48, -3.55]); // brass snout band
put(head, box(0.8, 0.32, 1.0), BELLY2, [0, 4.95, -2.65]); // throat
put(head, box(0.7, 0.24, 1.2), BELLY2, [0, 4.82, -3.45], [0.22, 0, 0]); // lower jaw, hanging open
put(head, box(0.55, 0.12, 0.95), VOLT, [0, 5.06, -3.35], [0.1, 0, 0]); // storm light in the mouth
[-1, 1].forEach((sd) => {
  [-2.95, -3.25, -3.55, -3.85].forEach((z) => put(head, slope(0.08, 0.16, 0.1), IVORY, [sd * 0.3, 5.1, z], [-Math.PI / 2, 0, 0])); // upper teeth
  [-3.3, -3.6].forEach((z) => put(head, slope(0.08, 0.14, 0.1), IVORY, [sd * 0.26, 4.98 + (z + 3.3) * 0.22, z], [Math.PI / 2, 0, 0])); // lower teeth
  // glaring cyan slit eyes under brass brow plates (on the sides of the skull)
  put(head, box(0.06, 0.32, 0.5), DARK, [sd * 0.58, 5.5, -2.75]);
  put(head, box(0.06, 0.24, 0.4), VOLT, [sd * 0.61, 5.5, -2.77]);
  put(head, box(0.05, 0.22, 0.07), DARK, [sd * 0.64, 5.5, -2.85]);
  put(head, box(0.26, 0.14, 0.7), BRASS, [sd * 0.55, 5.74, -2.8], [0, 0, -sd * 0.25]);
  put(head, slope(0.24, 0.14, 0.3), BRASS2, [sd * 0.55, 5.74, -3.28], [0, 0, -sd * 0.25]);
});
// feather crest down the head + neck: slab feathers standing up, glowing tips
const crestTop = [];
[[6.0, -2.75, 0.5], [6.05, -2.35, 0.65], [5.95, -1.95, 0.7], [5.6, -1.6, 0.6], [5.15, -1.3, 0.5]].forEach(([y, z, l], i) => {
  put(head, box(0.12, l, 0.3), i % 2 ? FEA2 : FEA, [0, y + l / 2, z + 0.05], [-0.5, 0, 0]);
  put(head, box(0.14, 0.2, 0.2), VOLT, [0, y + l * 0.95, z + l * 0.45], [-0.5, 0, 0]);
  crestTop.push([0, y + l, z + l * 0.5]);
});
// ---- ARMS: feathered forearms, brass bracers, hooked claws
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 0.7, 3.95, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.6, phase: sd });
  const sh = [sd * 0.75, 3.95, -1.45], el = [sd * 0.98, 3.3, -1.65], wr = [sd * 0.9, 3.25, -2.4];
  seg(A, sh, el, 0.34, 0.34, SC);
  seg(A, el, wr, 0.3, 0.3, SC3);
  put(A, box(0.1, 0.4, 0.75), FEA, [sd * 1.1, 3.1, -2.0]); // forearm feathers
  put(A, box(0.36, 0.3, 0.3), BRASS, [sd * 0.94, 3.28, -2.0]); // bracer
  [-0.1, 0.1].forEach((dx) => put(A, slope(0.08, 0.1, 0.32), CLAW, [sd * 0.9 + dx, 3.05, -2.55], [-0.9, 0, 0]));
});
// ---- LEGS: thick thigh, shin with brass greave, metatarsus, foot, raised SICKLE claw
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 0.9, 3.5, 0.5], { type: 'leg', phase: sd });
  const x = sd * 0.9;
  const hip = [x, 3.5, 0.5], knee = [x, 2.25, -0.2], ankle = [x, 1.05, 0.72], foot = [x, 0.18, 0.3];
  seg(L, hip, knee, 0.7, 0.9, SC);
  put(L, box(0.72, 0.5, 0.06), SC2, [x, 3.0, 0.75], [0.5, 0, 0]);
  bolt(L, x + sd * 0.37, 2.9, -0.15, 0.6, VOLT);
  seg(L, knee, ankle, 0.42, 0.45, SC3);
  put(L, box(0.5, 0.5, 0.5), BRASS, [x, 1.65, 0.28], [-0.73, 0, 0]); // greave
  seg(L, ankle, foot, 0.34, 0.36, SC2);
  put(L, box(0.5, 0.2, 0.85), SC2, [x, 0.1, -0.05]);
  [-0.14, 0, 0.14].forEach((dx) => put(L, slope(0.1, 0.12, 0.3), CLAW, [x + dx, 0.08, -0.6]));
  // the sickle claw: raised on the inner toe, hooked forward
  put(L, box(0.14, 0.4, 0.18), IVORY, [x - sd * 0.2, 0.38, 0.0], [-0.3, 0, 0]);
  put(L, box(0.12, 0.16, 0.3), IVORY, [x - sd * 0.2, 0.6, -0.18], [0.3, 0, 0]);
  put(L, slope(0.1, 0.16, 0.24), CLAW, [x - sd * 0.2, 0.52, -0.42], [-0.9, 0, 0]);
});
// ---- TAIL: held straight out, stepping thinner, brass rings, glowing bolt stripes, feather tuft
const tail = joint('Tail', [0, 3.95, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.3 });
[[1.0, 0.95, 2.3, 1.0], [0.8, 0.75, 3.2, 1.0], [0.62, 0.58, 4.1, 1.0], [0.46, 0.42, 4.95, 0.9]].forEach(([w, h, z, l], i) => {
  put(tail, box(w, h, l), SC, [0, 3.95 - i * 0.06, z]);
  put(tail, box(w * 0.7, 0.1, l), SC2, [0, 3.95 - i * 0.06 + h / 2 + 0.03, z]);
});
put(tail, box(0.88, 0.2, 0.2), BRASS, [0, 3.89, 2.75]);
put(tail, box(0.56, 0.16, 0.16), BRASS, [0, 3.83, 4.55]);
[-1, 1].forEach((sd) => {
  bolt(tail, sd * 0.42, 3.9, 2.85, 3.65, VOLT);
  put(tail, box(0.08, 0.12, 0.6), FEA, [sd * 0.18, 3.85, 5.6], [0, sd * 0.25, 0]);
});
put(tail, box(0.12, 0.12, 0.7), FEA2, [0, 3.85, 5.65]);
put(tail, box(0.14, 0.14, 0.2), VOLT, [0, 3.85, 6.02]);
// ---- VFX
fx('Head', crestTop[1], 'lightning', { rate: 10, color: 0x5ff6ff, color2: 0xffffff, light: 6 });
fx('Dynamo', DY, 'sparks', { rate: 8, color: 0x5ff6ff, color2: 0xe8ffff, speed: [1.5, 3] });
// ---- ITS OWN TRICKS
act('Volt Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.28, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 0.5, t1: 1.9 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Dynamo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0.2, t1: 2.2 },
]);
act('Sickle Pounce', 1.9, [
  { p: 'body', k: 'lift', a: -0.45, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.65, t1: 1.6 },
]);
act('Static Charge', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Dynamo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 6, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.9, t1: 2.4 },
]);
act('Tail Whip', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 1.2, t1: 1.6 },
]);
// ==== MODEL END
