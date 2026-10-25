// META {"name":"Tesla Mantis","rarity":"Mythic","egg":"Thunderstorm","anim":"Scorpion","accent":"#5af0ff","bg":"#06101a","cam":[9,6,-13],"look":[0,3.6,-0.6]}
// ==== MODEL START
// TESLA MANTIS v3 (Mythic) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: a living storm-engine of a praying mantis,
// reared up to strike. Gunmetal-teal chitin blocks plated like armour, a long block prothorax wound with square
// COPPER COIL collars humming with electric-blue light between them, a wide triangular hunter's head with huge
// glowing block compound eyes (dark facets) under scowling spiked brow plates and hooked fanged mandibles. Two
// colossal serrated block SCYTHE forelimbs are raised to strike, their cutting edges blazing with fang teeth and
// lightning zig-zags. Its antennae are TESLA COILS (copper collars up a dark rod, glowing cubes on top, an arc
// between them), folded wing-case slabs on its long segmented abdomen are veined with current, and a square copper
// tesla ring floats spinning above it.
const CH = S(0x18292e), CH2 = S(0x0e191d), CH3 = S(0x26414a), CH4 = S(0x325662);
const CU = S(0xb4602a), CU2 = S(0x7a3c18), CLAW = S(0x0a1114), FANG = S(0xd9e6e0), DARK = P(0x04080a);
const GE = G(0x5af0ff), GY = G(0xf2ff6a), GW = G(0xe8ffff);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// a square block bar from a to b (w x h cross-section, + ext overhang at each end)
const seg = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h ?? w, d.length() + 2 * (ext ?? 0)), mat, lerp(a, b, 0.5));
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a lightning zig-zag of thin glowing bars from a to b
const zig = (parent, a, b, n, w, side, mat) => {
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = i === n ? 0 : (i % 2 ? 1 : -1) * w;
    const p = add(lerp(a, b, u), side, k);
    seg(parent, prev, p, 0.07, 0.07, mat, 0.03);
    prev = p;
  }
};
// ================= ABDOMEN: long, segmented blocks tipped up behind, glowing bands between =================
const AB = [[0, 2.25, 0.35], [0, 2.18, 1.0], [0, 2.18, 1.65], [0, 2.28, 2.3], [0, 2.45, 2.9], [0, 2.7, 3.45], [0, 3.0, 3.95]];
AB.forEach((p, i) => {
  const r = 0.92 - i * 0.08;
  if (i < AB.length - 1) {
    const q = lerp(p, AB[i + 1], 0.5);
    seg(root, p, AB[i + 1], r * 1.9, r * 1.55, i % 2 ? CH : CH3, -0.06);
    seg(root, lerp(p, AB[i + 1], 0.94), lerp(AB[i + 1], q, 0.0), r * 1.8, r * 1.45, GE, 0.0).scale.set(1, 1, 0.3);
    [-1, 1].forEach((sd) => { if (i % 2 === 0) put(root, slope(0.12, 0.2, 0.42), CH2, [sd * r * 0.98, q[1] - 0.1, q[2]], [0, sd * 0.6, 0]); });
  }
});
put(root, slope(0.36, 0.36, 0.7), CH2, [0, 3.15, 4.3], [0.5, Math.PI, 0]); // tail point
put(root, box(0.16, 0.16, 0.16), GY, [0, 3.05, 4.1]);
// folded wing cases: long armour slabs over the back, a copper rim under, current veins
[-1, 1].forEach((sd) => {
  put(root, box(0.95, 0.12, 3.6), CH4, [sd * 0.42, 3.26, 2.05], [-0.06, 0, sd * 0.14]);
  put(root, box(1.0, 0.08, 3.7), CU2, [sd * 0.44, 3.16, 2.05], [-0.06, 0, sd * 0.14]);
  zig(root, [sd * 0.3, 3.36, 0.45], [sd * 0.5, 3.48, 3.75], 6, 0.13, [1, 0, 0], GE);
  seg(root, [sd * 0.62, 3.32, 1.0], [sd * 0.78, 3.32, 2.6], 0.06, 0.06, GE);
});
// ================= THORAX + PROTHORAX: armoured, wound with square copper coil collars =================
put(root, box(1.6, 1.3, 1.7), CH, [0, 2.3, -0.35]);
put(root, box(1.3, 0.3, 1.4), CH3, [0, 3.05, -0.3]);
const PA = [0, 2.6, -0.8], PB = [0, 4.75, -1.85];
seg(root, PA, PB, 0.85, 0.85, CH, 0.3);
[0.12, 0.3, 0.48, 0.66, 0.84].forEach((u, i) => {
  seg(root, lerp(PA, PB, u - 0.04), lerp(PA, PB, u + 0.04), 1.08 - u * 0.15, 1.08 - u * 0.15, i % 2 ? CU2 : CU);
  seg(root, lerp(PA, PB, u + 0.07), lerp(PA, PB, u + 0.1), 0.95 - u * 0.15, 0.95 - u * 0.15, GE);
});
// armour plates on the back of the prothorax with spikes, a hot stripe on each
[0.22, 0.4, 0.58, 0.76].forEach((u, i) => {
  const p = add(lerp(PA, PB, u), [0, 0.32, 0.32]);
  put(root, box(0.72 - i * 0.06, 0.16, 0.46), CH3, p, [-1.1, 0, 0]);
  put(root, slope(0.16, 0.16, 0.6 - i * 0.07), CH2, add(p, [0, 0.15, 0.25]), [0.55, Math.PI, 0]);
  put(root, box(0.1, 0.05, 0.3), GY, add(p, [0, 0.1, 0.06]), [-1.1, 0, 0]);
});
// a high armour collar of slope spikes where the neck meets the head
for (let k = 0; k < 5; k++) {
  const a = Math.PI * (0.15 + k * 0.175);
  put(root, slope(0.16, 0.16, 0.55), CH3, add(PB, [Math.cos(a) * 0.55, -0.05 + Math.sin(a) * 0.3, 0.3]), [0.6, Math.PI - Math.cos(a) * 0.6, 0]);
}
// ================= HEAD (joint): wide triangle, huge glowing compound eyes, fanged mandibles, tesla antennae ===
const head = joint('Head', PB, { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
put(head, box(2.0, 0.85, 1.1), CH, [0, 5.1, -2.35]);
put(head, box(1.25, 0.6, 0.9), CH3, [0, 4.55, -2.5]); // face plate tapering down
put(head, box(0.75, 0.5, 0.7), CH, [0, 4.08, -2.6]); // jaw block
put(head, box(1.6, 0.18, 0.9), CH2, [0, 5.6, -2.35]); // crown plate
put(head, box(0.5, 0.14, 0.12), GE, [0, 4.0, -2.97]); // glowing maw
// mandibles: hooked bars closing in front of the mouth, fang slopes
[-1, 1].forEach((sd) => {
  seg(head, [sd * 0.3, 4.05, -2.8], [sd * 0.42, 3.72, -3.05], 0.2, 0.2, CH2, 0.08);
  seg(head, [sd * 0.42, 3.72, -3.05], [sd * 0.18, 3.5, -3.18], 0.16, 0.16, CH2, 0.06);
  put(head, slope(0.08, 0.08, 0.28), FANG, [sd * 0.12, 3.42, -3.2], [-Math.PI / 2, 0, 0]);
  put(head, slope(0.08, 0.08, 0.3), FANG, [sd * 0.25, 3.92, -2.97], [-Math.PI / 2, 0, 0]);
});
// compound eyes: big glowing block bulbs at the head corners, dark facets, a spiked scowling brow plate
const E2 = {};
[-1, 1].forEach((sd) => {
  const E = [sd * 1.1, 5.15, -2.42];
  E2[sd] = E;
  put(head, box(0.95, 0.9, 0.95), GE, E);
  put(head, box(0.3, 0.2, 0.08), GW, add(E, [-sd * 0.15, -0.1, -0.5]));
  [-0.25, 0.05, 0.3].forEach((dy, j) => [-0.28, 0.02, 0.3].forEach((dz, k) => { if ((j + k) % 2 === 0) put(head, box(0.06, 0.12, 0.12), DARK, add(E, [sd * 0.48, dy, dz])); }));
  [-0.2, 0.15].forEach((dx) => put(head, box(0.12, 0.12, 0.06), DARK, add(E, [sd * dx, 0.25, -0.48])));
  put(head, box(1.0, 0.24, 0.7), CH2, add(E, [-sd * 0.1, 0.52, -0.15]), [-0.2, 0, sd * 0.42]); // angled scowling brow (inner end low)
  put(head, box(0.85, 0.08, 0.1), GY, add(E, [-sd * 0.08, 0.36, -0.5]), [0, 0, sd * 0.42]); // a hot rim under the brow
  put(head, slope(0.16, 0.16, 0.65), CH2, add(E, [sd * 0.35, 0.75, 0.1]), [Math.PI / 2 - 0.4, 0, -sd * 0.7]); // brow horn
  put(head, box(0.12, 0.12, 0.12), GY, [sd * 0.25, 5.55, -2.85]); // ocelli
});
put(head, box(0.13, 0.13, 0.13), GY, [0, 5.66, -2.85]);
// TESLA ANTENNAE: copper collars up a dark rod, crowned by a glowing cube in a copper plate
const antTips = [];
[-1, 1].forEach((sd) => {
  const ap = [[sd * 0.3, 5.6, -2.55], [sd * 0.5, 6.25, -2.6], [sd * 0.85, 6.9, -2.35], [sd * 1.2, 7.45, -1.9]];
  for (let i = 0; i < ap.length - 1; i++) {
    seg(head, ap[i], ap[i + 1], 0.16, 0.16, CH2, 0.05);
    seg(head, lerp(ap[i], ap[i + 1], 0.45), lerp(ap[i], ap[i + 1], 0.6), 0.32 - i * 0.03, 0.32 - i * 0.03, i % 2 ? CU2 : CU);
  }
  const tip = ap[ap.length - 1];
  put(head, box(0.42, 0.42, 0.42), GW, add(tip, [0, 0.12, 0]), [Math.PI / 4, 0, Math.PI / 4]);
  put(head, box(0.6, 0.1, 0.6), CU, add(tip, [0, -0.12, 0]));
  antTips.push(tip);
});
zig(head, add(antTips[0], [0.2, 0.15, 0]), add(antTips[1], [-0.2, 0.15, 0]), 7, 0.18, [0, 1, 0], GY);
// ================= SCYTHE FORELIMBS (ArmN / ArmP): raised to strike, serrated block blades, blazing edges ======
const quad = (a, c, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); } return o; };
const armTips = {};
[-1, 1].forEach((sd) => {
  const SH = [sd * 0.5, 3.75, -1.45];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', SH, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6, phase: sd > 0 ? 0 : 1.2 });
  const CX = [sd * 1.15, 3.05, -2.2], FE = [sd * 1.55, 4.15, -2.95];
  seg(A, SH, CX, 0.55, 0.55, CH3, 0.15);
  put(A, box(0.62, 0.62, 0.62), CH, CX);
  seg(A, lerp(SH, CX, 0.45), lerp(SH, CX, 0.6), 0.72, 0.72, CU);
  // femur: a thick armoured bar with copper coils, a spine row and an elbow spike
  seg(A, CX, FE, 0.62, 0.62, CH, 0.15);
  put(A, box(0.66, 0.66, 0.66), CH3, FE);
  [0.3, 0.6].forEach((u) => seg(A, lerp(CX, FE, u - 0.05), lerp(CX, FE, u + 0.05), 0.76, 0.76, u < 0.5 ? CU : CU2));
  for (let k = 1; k <= 4; k++) put(A, slope(0.08, 0.1, 0.36 - (k % 2) * 0.12), CLAW, add(lerp(CX, FE, k / 5), [0, -0.1, -0.45]));
  put(A, slope(0.18, 0.18, 0.6), CH2, add(FE, [sd * 0.2, 0.5, 0.2]), [Math.PI / 2 - 0.5, 0, -sd * 0.4]);
  // tibia SCYTHE: blade blocks along a crescent hooking forward and down, a blazing inner edge with fang teeth
  const W = (u, v) => [FE[0], FE[1] + v, FE[2] - u];
  const mid = quad([0, 0.05], [1.7, 0.4], [2.45, -1.95], 7);
  for (let i = 0; i < mid.length - 1; i++) {
    const h = 0.62 - i * 0.065;
    const [u0, v0] = mid[i], [u1, v1] = mid[i + 1];
    seg(A, W(u0, v0), W(u1, v1), 0.2, h, CH2, 0.08);
    // the inner (cutting) side: toward the centre of the curve
    let nu = -(v1 - v0), nv = u1 - u0; const nl = Math.hypot(nu, nv); nu /= nl; nv /= nl;
    if (nu * (1.2 - u0) + nv * (-1.6 - v0) < 0) { nu = -nu; nv = -nv; }
    const o = h / 2;
    seg(A, W(u0 + nu * o, v0 + nv * o), W(u1 + nu * o, v1 + nv * o), 0.12, 0.1, GE, 0.04);
    if (i > 0 && i < mid.length - 1) put(A, slope(0.08, 0.1, 0.28), FANG, W(u0 + nu * (o + 0.12), v0 + nv * (o + 0.12)), [Math.atan2(nv, nu), 0, 0]);
    if (i === 2 || i === 4) put(A, slope(0.12, 0.12, 0.4), CH2, W(u0 - nu * (o + 0.12), v0 - nv * (o + 0.12)), [Math.PI / 2 - 0.4, 0, 0]);
  }
  put(A, box(0.3, 0.8, 0.8), CU, FE); // copper guard at the blade root
  zig(A, W(0.5, 0.0), W(2.15, -1.3), 5, 0.14, [0, 1, 0], GY);
  put(A, slope(0.12, 0.12, 0.45), GW, W(2.45, -2.05), [-Math.PI / 2, 0, 0]);
  armTips[sd] = W(2.45, -1.95);
});
// ================= LEGS: four long spindly block legs, spiky knees, copper bands, glowing joints =================
const leg = (L, sd, hip, knee, foot) => {
  seg(L, hip, knee, 0.42, 0.42, CH, 0.1);
  put(L, box(0.46, 0.46, 0.46), CH3, knee);
  put(L, slope(0.12, 0.12, 0.45), CH2, add(knee, [0, 0.4, 0]), [Math.PI / 2, 0, -sd * 0.3]);
  put(L, box(0.16, 0.16, 0.16), GE, add(knee, [sd * 0.2, -0.12, -0.2]));
  seg(L, knee, add(foot, [0, 0.15, 0]), 0.3, 0.3, CH, 0.05);
  seg(L, lerp(knee, foot, 0.25), lerp(knee, foot, 0.33), 0.42, 0.42, CU);
  put(L, box(0.3, 0.2, 0.45), CH2, add(foot, [0, 0.1, 0]));
  [-1, 1].forEach((c) => put(L, slope(0.08, 0.1, 0.28), CLAW, add(foot, [c * 0.09, 0.06, -0.33])));
};
[-1, 1].forEach((sd) => {
  leg(joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.6, 2.15, -0.55], { type: 'leg', phase: sd }), sd, [sd * 0.6, 2.15, -0.55], [sd * 2.0, 3.05, -1.05], [sd * 2.5, 0, -1.7]);
  leg(joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.6, 2.1, 0.1], { type: 'leg', phase: -sd }), sd, [sd * 0.6, 2.1, 0.1], [sd * 2.2, 2.95, 0.85], [sd * 2.7, 0, 1.8]);
});
// ================= TESLA RING (spins): a floating square copper ring over its back, crackling =================
const RC = [0, 4.9, 2.4];
const ringJ = joint('Coil', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  put(ringJ, box(0.45, 0.4, 0.9), k % 2 ? CU2 : CU, add(RC, [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0]), [0, -a, 0]);
  put(ringJ, box(0.2, 0.1, 0.85), GE, add(RC, [Math.cos(a) * 1.0, 0.25, Math.sin(a) * 1.0]), [0, -a, 0]);
}
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2;
  const p = add(RC, [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0]);
  put(ringJ, box(0.36, 0.36, 0.36), GW, add(p, [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32]), [Math.PI / 4, 0, Math.PI / 4]);
  zig(ringJ, add(p, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]), add(p, [Math.cos(a) * 1.0, -0.35, Math.sin(a) * 1.0]), 3, 0.12, [Math.sin(a), 0, -Math.cos(a)], GY);
}
put(ringJ, box(0.42, 0.42, 0.42), GE, RC, [Math.PI / 4, 0, Math.PI / 4]);
[0, 2.09, 4.19].forEach((a) => seg(ringJ, RC, add(RC, [Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85]), 0.1, 0.1, CU2));
// ================= VFX (4) =================
fx('ArmN', armTips[-1], 'lightning', { color: 0x5af0ff, color2: 0xf2ff6a, rate: 12, light: 5 });
fx('ArmP', armTips[1], 'lightning', { color: 0x5af0ff, color2: 0xf2ff6a, rate: 12, light: 5 });
fx('Head', [(antTips[0][0] + antTips[1][0]) / 2, antTips[0][1] + 0.2, antTips[0][2]], 'lightning', { color: 0xf2ff6a, color2: 0xffffff, rate: 10, size: [0.4, 0.1], light: 6 });
fx('Coil', RC, 'sparks', { onPart: true, color: 0x5af0ff, color2: 0xe8ffff, rate: 10, speed: [1.5, 3] });
// ---- ITS OWN TRICKS
act('Scythe Strike', 1.6, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'bump', t0: 0.6, t1: 1.25 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.5, t1: 1.3 },
]);
act('Tesla Overload', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 14, t0: 0.4, t1: 2.1 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Coil', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Coil', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Lightning Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.55, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
act('Threat Display', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.2, t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 1.2, t0: 0.2, t1: 2.0 },
]);
// ==== MODEL END
