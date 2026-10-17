// META {"name":"Storm Wolf","rarity":"Mythic","egg":"Storm","anim":"Wolf","accent":"#b04bff","bg":"#0a0a1c","cam":[0,3.6,17],"look":[0,2.7,-0.2]}
// ==== MODEL START
// STORM WOLF (MYTHIC, menacing): a lean storm-navy hunter prowling low, hackles up. A mane and spine of jagged
// lightning-shard fur glowing violet at the tips, storm-iron armour (a horned helm with blade ears, pauldrons and a
// chest plate) split by crackling violet cracks, narrow white-violet slit eyes, a long snarling snout with an open
// jaw of fangs and a violet storm throat, electric veins running down its legs, a tail shaped like a lightning
// bolt, and three ball-lightning orbs chained together by bolts circling it.
const FUR = S(0x2a2f4a), FUR2 = S(0x1c2034), FUR3 = S(0x3a4266), BELLY = S(0x4a5378);
const IRON = S(0x3a3550), IRON2 = S(0x24202f), FANG = S(0xe2dcf0), CLAW = S(0x121018), DARK = P(0x05040a);
const VIO = G(0xb04bff), ELEC = G(0x7ff4ff), WHT = G(0xf0e8ff);
// a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.7, mat, 4);
};
// a shard of jagged fur: dark spike with a glowing tip
const shard = (parent, at, dir, len, rad, mat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  spike(parent, at, dir, len, rad, mat || FUR2, 4);
  spike(parent, [at[0] + d.x * len * 0.62, at[1] + d.y * len * 0.62, at[2] + d.z * len * 0.62], dir, len * 0.4, rad * 0.42, VIO, 4);
};
// ---- BODY: lean, deep-chested, prowling low (shoulders above hips)
put(root, blob(0.98, 0.9, 1.85, 2), FUR, [0, 2.5, 0.35]);
put(root, blob(1.05, 1.1, 0.95, 1), FUR, [0, 2.75, -1.1]); // deep chest
put(root, blob(0.7, 0.4, 1.4, 1), BELLY, [0, 1.75, 0.1]);
// hackles: a crest of lightning-shard fur down the spine, tallest at the shoulders
for (let k = 0; k < 9; k++) {
  const z = -1.5 + k * 0.42, y = 3.85 - Math.abs(k - 1.5) * 0.12 - k * 0.04;
  shard(root, [0, y - 0.4, z], [0, 1, 0.55 + k * 0.05], 1.75 - k * 0.12, 0.3);
  [-1, 1].forEach((sd) => { if (k % 2 === 0 && k < 8) shard(root, [sd * 0.45, y - 0.5, z + 0.1], [sd * 0.7, 1, 0.5], 0.85 - k * 0.05, 0.18, FUR3); });
}
// a big ruff of shard fur round the neck
for (let k = 0; k < 11; k++) {
  const a = Math.PI * (-0.15 + 1.3 * k / 10);
  shard(root, [Math.cos(a) * 0.75, 2.95 + Math.sin(a) * 0.75, -1.55], [Math.cos(a) * 0.9, Math.sin(a) * 0.8, 0.75], 1.1, 0.26, k % 2 ? FUR2 : FUR3);
}
// shaggy shard fur all over the flanks
sphereDirs(30).forEach((d, i) => {
  if (Math.abs(d[0]) < 0.45 || d[1] < -0.35) return;
  shard(root, [d[0] * 0.92, 2.5 + d[1] * 0.85, 0.35 + d[2] * 1.75], [d[0] * 0.6, d[1] * 0.4, 1], 0.65, 0.18, i % 2 ? FUR3 : FUR2);
});
// flank fur shards (swept back)
[-1, 1].forEach((sd) => {
  [[-0.6, 2.4], [0.2, 2.2], [0.95, 2.3]].forEach(([z, y]) => shard(root, [sd * 0.9, y, z], [sd * 0.5, -0.2, 1], 0.75, 0.2, FUR3));
});
// STORM-IRON ARMOUR: pauldrons with violet cracks + blade spikes, a chest plate, a back plate
const crack = (parent, a, b, side) => zig(parent, a, b, 3, 0.09, side, VIO, 0.05);
[-1, 1].forEach((sd) => {
  const pc = [sd * 1.0, 3.1, -1.15];
  put(root, blob(0.62, 0.48, 0.72, 0), IRON, pc, [0, 0, -sd * 0.5]);
  put(root, blob(0.66, 0.12, 0.76, 1), IRON2, [sd * 1.15, 2.82, -1.15], [0, 0, -sd * 0.5]);
  crack(root, [sd * 1.42, 3.2, -1.6], [sd * 1.5, 2.95, -0.65], [0, 1, 0]);
  for (let k = 0; k < 2; k++) spike(root, [sd * (1.2 + k * 0.05), 3.35 - k * 0.08, -1.4 + k * 0.45], [sd * 0.8, 1, 0.3], 0.7 - k * 0.15, 0.15, IRON2, 4);
  put(root, blob(0.5, 0.36, 0.7, 0), IRON, [sd * 0.85, 2.85, 1.3], [0, 0, -sd * 0.4]); // hip guard
  crack(root, [sd * 1.15, 2.95, 0.9], [sd * 1.2, 2.7, 1.7], [0, 1, 0]);
});
put(root, blob(0.72, 0.62, 0.26, 0), IRON, [0, 2.45, -1.95], [0.2, 0, 0]); // chest plate
zig(root, [0.02, 2.95, -2.18], [-0.02, 2.0, -2.05], 3, 0.15, [1, 0, 0], VIO, 0.07);
// neck
limb(root, [0, 2.95, -1.4], [0, 3.15, -1.95], 0.68, 0.55, FUR, 8);
// ---- LEGS: long lean legs, iron greaves, electric veins, black claws (back legs bent like a wolf's)
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.62, 2.35, -1.2], { type: 'leg', phase: sd });
  limb(F, [sd * 0.62, 2.5, -1.2], [sd * 0.7, 1.15, -1.35], 0.4, 0.28, FUR, 7);
  limb(F, [sd * 0.7, 1.15, -1.35], [sd * 0.72, 0.3, -1.45], 0.28, 0.24, FUR, 7);
  put(F, new T.CylinderGeometry(0.3, 0.33, 0.5, 6), IRON, [sd * 0.71, 0.75, -1.4]);
  zig(F, [sd * 0.95, 2.2, -1.25], [sd * 0.98, 1.1, -1.35], 3, 0.07, [0, 0, 1], ELEC, 0.04);
  put(F, blob(0.34, 0.2, 0.45, 1), FUR2, [sd * 0.72, 0.2, -1.6]);
  [-1, 0, 1].forEach((c) => spike(F, [sd * 0.72 + c * 0.17, 0.15, -1.98], [c * 0.2, -0.4, -1], 0.3, 0.07, CLAW, 4));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.68, 2.45, 1.35], { type: 'leg', phase: -sd });
  put(B, blob(0.55, 0.75, 0.7, 1), FUR, [sd * 0.7, 2.3, 1.4]); // thigh
  limb(B, [sd * 0.72, 2.0, 1.55], [sd * 0.75, 1.15, 2.0], 0.36, 0.26, FUR, 7);
  limb(B, [sd * 0.75, 1.15, 2.0], [sd * 0.75, 0.3, 1.75], 0.24, 0.22, FUR, 7);
  put(B, new T.CylinderGeometry(0.27, 0.3, 0.42, 6), IRON, [sd * 0.75, 0.7, 1.85], [0.28, 0, 0]);
  spike(B, [sd * 0.75, 1.2, 2.2], [0, 0.3, 1], 0.4, 0.1, IRON2, 4); // hock spur
  zig(B, [sd * 1.15, 2.4, 1.35], [sd * 1.0, 1.25, 2.05], 3, 0.07, [0, 0, 1], ELEC, 0.04);
  put(B, blob(0.32, 0.2, 0.45, 1), FUR2, [sd * 0.75, 0.2, 1.55]);
  [-1, 0, 1].forEach((c) => spike(B, [sd * 0.75 + c * 0.16, 0.15, 1.15], [c * 0.2, -0.4, -1], 0.28, 0.07, CLAW, 4));
});
// ---- TAIL: a jagged lightning-bolt of shard fur with a crackling core
const tail = joint('Tail', [0, 2.75, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
const tb = [[0, 2.75, 2.1], [0, 3.35, 2.75], [0, 3.05, 3.15], [0, 3.85, 3.75], [0, 3.55, 4.05], [0, 4.4, 4.6]];
chain(tail, tb, 0.24, 0.1, FUR2, 5);
chain(tail, tb.map((p) => [p[0], p[1] + 0.05, p[2] + 0.02]), 0.1, 0.06, VIO, 4);
for (let i = 0; i < tb.length; i++) [-1, 1].forEach((sd) => { spike(tail, tb[i], [sd * 0.8, 0.4, 0.6], 0.7 - i * 0.06, 0.16, FUR3, 4); spike(tail, tb[i], [sd * 0.3, -0.5, 0.8], 0.55 - i * 0.05, 0.14, FUR2, 4); });
spike(tail, tb[5], [0, 0.85, 0.6], 0.6, 0.16, ELEC, 4);
// ---- HEAD (low + forward): long wolf skull, snarling jaw, slit eyes, horned storm helm, blade ears
const head = joint('Head', [0, 3.05, -1.85], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
const HC = [0, 3.15, -2.45];
put(head, blob(0.72, 0.66, 0.78, 2), FUR, HC);
put(head, blob(0.4, 0.32, 0.8, 1), FUR, [0, 2.98, -3.3], [-0.12, 0, 0]); // long snout
put(head, blob(0.2, 0.13, 0.13, 1), DARK, [0, 3.18, -4.05], [0.3, 0, 0]); // nose
put(head, blob(0.36, 0.12, 0.7, 1), FUR2, [0, 2.48, -3.15], [-0.45, 0, 0]); // dropped jaw
put(head, box(0.5, 0.1, 0.75), VIO, [0, 2.68, -3.15], [-0.28, 0, 0]); // storm light in the jaws
put(head, blob(0.3, 0.2, 0.25, 1), WHT, [0, 2.78, -2.65]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.32 - k * 0.04), 2.75, -3.05 - k * 0.3], [0, -1, -0.1], k === 0 ? 0.42 : 0.26, k === 0 ? 0.08 : 0.055, FANG, 4);
    spike(head, [sd * (0.26 - k * 0.04), 2.45 - k * 0.12, -3.0 - k * 0.28], [0, 1, 0.1], 0.24, 0.05, FANG, 4);
  }
  put(head, box(0.34, 0.05, 0.08), FUR2, [sd * 0.2, 3.25, -3.6], [0.2, 0, sd * 0.4]); // snarl crease
  styledEye('slit', head, [sd * 0.38, 3.38, -3.05], [sd * 0.5, 0.05, -1], 0.3, 0xd8b0ff, IRON);
  // cheek ruff shards
  [0, 1].forEach((k) => shard(head, [sd * 0.62, 2.95 - k * 0.3, -2.35 + k * 0.1], [sd * 1, -0.2 - k * 0.4, 0.6], 0.7, 0.17, FUR3));
  // tall blade ears swept back, glowing edge
  spike(head, [sd * 0.42, 3.65, -2.25], [sd * 0.35, 1, 0.65], 1.15, 0.24, IRON2, 4);
  limb(head, [sd * 0.46, 3.75, -2.35], [sd * 0.78, 4.6, -1.7], 0.04, 0.03, ELEC, 3);
});
// the storm helm: a brow plate over the skull + two forward-swept horn blades + a bolt rune
put(head, blob(0.66, 0.3, 0.7, 1), IRON, [0, 3.62, -2.55]);
put(head, box(0.3, 0.14, 0.75), IRON2, [0, 3.45, -3.25], [-0.25, 0, 0]); // nose guard
zig(head, [0.02, 3.92, -2.4], [-0.02, 3.58, -3.0], 3, 0.08, [1, 0, 0], VIO, 0.05);
[-1, 1].forEach((sd) => {
  const hp = curvePts([[sd * 0.4, 3.75, -2.7], [sd * 0.8, 4.15, -2.6], [sd * 1.0, 4.6, -2.85], [sd * 0.95, 4.95, -3.25]], 5);
  chain(head, hp, 0.15, 0.04, IRON2, 5);
});
// ---- BALL LIGHTNING: three crackling orbs circling it, chained together by bolts
const OC = [0, 3.2, 0.3];
const orbs = joint('Orbs', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.8 });
const OP = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.5;
  const p = [Math.cos(a) * 2.7, OC[1] + 1.1 + (k === 1 ? 0.3 : 0), OC[2] + Math.sin(a) * 2.7];
  OP.push(p);
  put(orbs, ball(0.36, 1), VIO, p);
  put(orbs, ball(0.2, 1), WHT, [p[0], p[1] + 0.05, p[2]]);
  put(orbs, new T.TorusGeometry(0.42, 0.07, 4, 10), IRON2, p, [Math.PI / 2 + 0.3, 0, k]); // a storm-iron cage band
  for (let j = 0; j < 4; j++) { const b = (j / 4) * Math.PI * 2; spike(orbs, p, [Math.cos(b), j % 2 ? 0.6 : -0.6, Math.sin(b)], 0.6, 0.08, ELEC, 3); }
}
for (let k = 0; k < 3; k++) {
  const a = OP[k], b = OP[(k + 1) % 3];
  zig(orbs, a, b, 6, 0.22, [0, 1, 0], ELEC, 0.05);
}
// ---- VFX
fx('Head', [0, 4.4, -2.0], 'lightning', { rate: 12, color: 0xb04bff, color2: 0x7ff4ff, light: 5 });
fx('Tail', [0, 4.9, 4.9], 'lightning', { rate: 10, color: 0x7ff4ff, color2: 0xffffff });
fx('Orbs', OP[0], 'sparks', { rate: 12, color: 0xd8b0ff, color2: 0x7ff4ff, light: 5 });
fx('body', [0, 2.6, 0.2], 'aura', { onPart: true, rate: 4, color: 0x8a3aff, color2: 0x1a0a4a });
// ---- ITS OWN TRICKS
act('Thunder Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.95, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.5, t1: 2.0 },
  { p: 'Orbs', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbs', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Lightning Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.8, t1: 1.4 },
]);
act('Static Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Orbs', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
]);
act('Storm Snap', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 3, t0: 0, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 1.5 },
]);
// ==== MODEL END
