// META {"name":"Thunder Ram","rarity":"Mythic","egg":"Storm","anim":"Unicorn","accent":"#fff04a","bg":"#0e1220","cam":[8,5,-13],"look":[0,2.8,-0.4]}
// ==== MODEL START
// THUNDER RAM v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A war-ram of black storm-cloud wool, head
// lowered to charge: stepped wool tiers covered in offset wool blocks (darker back, lighter puffs), lightning zig-zags
// crackling across them, iron slope spikes through the wool along its spine; a long dark skull with an iron nose
// guard, narrow crackling slit eyes under black-iron brow plates, a dropped jaw glowing with storm light on slope
// teeth, a ragged slope beard, an iron forehead plate with a bolt rune. Huge SPIRAL HORNS of stepped dark horn blocks,
// ridged, split by glowing cracks, with spurs and crackling tips. Spiked black-iron pauldrons, chest plate and
// greaves cracked with light, heavy hooves, and its own black thundercloud of blocks turning above it, lashing bolts.
const WOOL = S(0x343a52), WOOL2 = S(0x272c40), WOOL3 = S(0x41496a), FACE = S(0x22242e), FACE2 = S(0x17181f);
const HORN = S(0x6a584a), HORN2 = S(0x3a2d26), IRON = S(0x2c3244), IRON2 = S(0x1a1d29), LEG = S(0x23252f), HOOF = S(0x121318);
const STORM = S(0x262a3a), STORM2 = S(0x1b1e2b), TOOTH = S(0xc9c4b0), DARK = P(0x06070c);
const BOLT = G(0xfff04a), ARC = G(0x8ff0ff), EYE = G(0xfffbd0);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
// a lightning zig-zag of bars from a to b (n kinks, wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = i === n ? 0 : (i % 2 ? 1 : -1) * w;
    const p = [a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k];
    bar(parent, prev, p, r, r, mat);
    prev = p;
  }
};
// BODY: wool tiers + offset wool blocks
put(root, box(2.6, 1.9, 1.5), WOOL, [0, 2.55, -0.75]);
put(root, box(2.45, 1.75, 1.4), WOOL, [0, 2.5, 0.65]);
put(root, box(2.55, 1.8, 1.1), WOOL, [0, 2.45, 1.85]);
put(root, box(1.9, 0.2, 3.6), WOOL2, [0, 3.5, 0.5]); // darker back
[[-0.8, 3.55, -0.7], [0.8, 3.55, 0.1], [-0.7, 3.5, 1.1], [0.75, 3.45, 1.9], [0, 3.7, -0.2], [0, 3.6, 1.5]].forEach(([x, y, z], i) => put(root, box(0.8, 0.5, 0.8), i % 2 ? WOOL3 : WOOL2, [x, y, z]));
[-1, 1].forEach((sd) => {
  [[2.9, -0.6], [2.2, 0.4], [2.8, 1.3], [2.1, 2.0]].forEach(([y, z], i) => put(root, box(0.4, 0.7, 0.75), i % 2 ? WOOL3 : WOOL2, [sd * 1.3, y, z]));
  // lightning crackling across the wool
  zig(root, [sd * 1.53, 3.2, -0.6], [sd * 1.53, 2.3, -0.2], 3, 0.15, [0, 0, 1], BOLT, 0.07);
  zig(root, [sd * 1.53, 3.15, 1.1], [sd * 1.53, 2.2, 1.5], 3, 0.15, [0, 0, 1], BOLT, 0.07);
});
// iron spikes jutting through the wool along the spine, glowing tips
[[-0.6, 3.75, 0.85], [0.3, 3.85, 0.95], [1.2, 3.7, 0.8], [2.0, 3.4, 0.6]].forEach(([z, y, l]) => {
  put(root, slope(0.3, 0.4, l), IRON2, [0, y + l / 2, z], [Math.PI / 2 - 0.4, 0, 0]);
  put(root, box(0.12, 0.12, 0.12), BOLT, [0, y + l * 0.95, z + 0.05], [Math.PI / 4, 0, Math.PI / 4]);
  [-1, 1].forEach((sd) => put(root, slope(0.2, 0.3, l * 0.6), IRON, [sd * 0.55, y + l * 0.2, z + 0.1], [Math.PI / 2 - 0.3, 0, -sd * 0.5]));
});
// neck + a ragged wool collar
put(root, box(1.4, 1.2, 1.0), WOOL2, [0, 3.0, -1.55]);
[[0, 3.75], [-0.7, 3.4], [0.7, 3.4], [-0.75, 2.75], [0.75, 2.75]].forEach(([x, y], i) => put(root, box(0.55, 0.55, 0.5), i % 2 ? WOOL : WOOL3, [x, y, -1.4], [0, 0, 0.4]));
// short spiked tail
put(root, box(0.6, 0.6, 0.5), WOOL2, [0, 2.95, 2.55]);
put(root, slope(0.3, 0.3, 0.6), IRON2, [0, 2.95, 3.05], [0, Math.PI, 0]);
// BLACK-IRON ARMOUR: spiked pauldrons + a chest plate, cracked with light
[-1, 1].forEach((sd) => {
  put(root, box(0.55, 0.6, 1.3), IRON, [sd * 1.45, 3.1, -0.8], [0, 0, -sd * 0.35]);
  put(root, box(0.6, 0.14, 1.36), IRON2, [sd * 1.55, 2.75, -0.8], [0, 0, -sd * 0.35]);
  [0, 1, 2].forEach((k) => put(root, slope(0.2, 0.3, 0.7 - k * 0.12), IRON2, [sd * (1.6 + k * 0.03), 3.65 - k * 0.06, -1.2 + k * 0.4], [Math.PI / 2, 0, -sd * 0.6]));
  zig(root, [sd * 1.75, 3.2, -1.3], [sd * 1.75, 2.95, -0.35], 4, 0.1, [0, 1, 0], BOLT, 0.06);
});
put(root, box(1.5, 1.2, 0.2), IRON, [0, 2.25, -1.58]);
put(root, box(1.0, 0.8, 0.1), IRON2, [0, 2.25, -1.7]);
zig(root, [0.05, 2.6, -1.77], [-0.05, 1.85, -1.77], 3, 0.16, [1, 0, 0], BOLT, 0.08);
// HEAD (lowered to charge)
const head = joint('Head', [0, 2.95, -1.6], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.5 });
put(head, box(1.45, 1.3, 1.4), FACE, [0, 3.3, -2.1]);
put(head, box(1.5, 0.22, 0.4), IRON2, [0, 3.72, -2.65]); // brow ridge
put(head, box(0.85, 0.7, 1.1), FACE, [0, 2.95, -3.05], [-0.3, 0, 0]); // long muzzle
put(head, box(0.5, 0.18, 1.1), IRON, [0, 3.33, -3.05], [-0.3, 0, 0]); // iron nose guard
put(head, box(0.75, 0.25, 0.95), FACE2, [0, 2.3, -2.85], [-0.4, 0, 0]); // dropped lower jaw
put(head, box(0.6, 0.12, 0.8), ARC, [0, 2.52, -2.9], [-0.3, 0, 0]); // storm light in the open mouth
put(head, box(0.6, 0.35, 0.2), EYE, [0, 2.65, -2.45]); // glowing throat
[-1, 1].forEach((sd) => {
  [0, 1, 2].forEach((k) => {
    put(head, slope(0.1, 0.1, k === 2 ? 0.32 : 0.22), TOOTH, [sd * (0.3 - k * 0.05), 2.62 - k * 0.12, -2.75 - k * 0.27], [-Math.PI / 2, 0, 0]);
    put(head, slope(0.08, 0.08, 0.18), TOOTH, [sd * (0.27 - k * 0.05), 2.42 - k * 0.15, -2.75 - k * 0.27], [Math.PI / 2, 0, 0]);
  });
  put(head, box(0.18, 0.06, 0.08), DARK, [sd * 0.18, 2.95, -3.62], [0, 0, -sd * 0.5]); // flared nostrils
  // EYE: dark socket, narrow crackling slit (inner end low), heavy iron brow plate
  put(head, box(0.55, 0.28, 0.1), DARK, [sd * 0.45, 3.45, -2.82], [0, 0, sd * 0.3]);
  put(head, box(0.5, 0.11, 0.08), EYE, [sd * 0.45, 3.44, -2.87], [0, 0, sd * 0.3]);
  put(head, box(0.75, 0.22, 0.42), IRON, [sd * 0.46, 3.66, -2.8], [0, 0, sd * 0.45]);
  // swept-back ears under the horns
  put(head, slope(0.2, 0.3, 0.6), FACE2, [sd * 0.85, 3.2, -1.8], [0, Math.PI - sd * 0.6, 0]);
});
// ragged beard of slopes
[-0.2, 0, 0.2].forEach((x, i) => put(head, slope(0.18, 0.18, i === 1 ? 0.6 : 0.45), WOOL2, [x, 2.0, -2.55], [-Math.PI / 2, 0, x]));
// forehead: a wool tuft + an iron plate with a glowing bolt rune
put(head, box(0.8, 0.4, 0.6), WOOL2, [0, 4.05, -1.8]);
put(head, box(0.7, 0.55, 0.14), IRON, [0, 3.95, -2.55], [-0.5, 0, 0]);
zig(head, [0.02, 4.15, -2.66], [-0.02, 3.8, -2.82], 3, 0.1, [1, 0, 0], BOLT, 0.06);
// THE HORNS: a shrinking spiral of stepped horn blocks flaring out from the top of the head, ridged, glowing cracks,
// spurs on the outer rim, a crackling tip
const hornTips = [];
[-1, 1].forEach((sd) => {
  const pts = [], N = 12, C = [3.37, -1.55], a0 = -0.45, R0 = 1.1;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = a0 + t * Math.PI * 2 * 0.8, R = R0 * (1 - 0.38 * t);
    pts.push([sd * (0.55 + 1.3 * Math.sqrt(t)), C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]);
  }
  const rad = (i) => 0.52 - 0.32 * (i / N);
  bar(head, [sd * 0.4, 3.75, -2.0], pts[0], 0.55, 0.55, HORN2); // horn root on the skull
  for (let i = 0; i < N; i++) {
    bar(head, pts[i], pts[i + 1], rad(i), rad(i), HORN);
    if (i % 2 === 0) put(head, box(rad(i) + 0.06, rad(i) * 0.4, rad(i) + 0.06), HORN2, pts[i]).quaternion.setFromUnitVectors(V(0, 1, 0), V(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]).normalize()); // ridge
  }
  // spurs + glowing cracks on the outer face
  [4, 6, 8].forEach((i) => {
    const o = V(0, pts[i][1] - C[0], pts[i][2] - C[1]).normalize();
    const m = put(head, slope(0.18, 0.18, 0.45), HORN2, [pts[i][0], pts[i][1] + o.y * rad(i) * 0.6, pts[i][2] + o.z * rad(i) * 0.6]);
    m.quaternion.setFromUnitVectors(V(0, 0, -1), V(sd * 0.3, o.y, o.z).normalize());
  });
  [[1, 3], [5, 7], [9, 11]].forEach(([i0, i1]) => {
    zig(head, [pts[i0][0] + sd * rad(i0) * 0.56, pts[i0][1], pts[i0][2]], [pts[i1][0] + sd * rad(i1) * 0.56, pts[i1][1], pts[i1][2]], 3, 0.08, [0, 1, 0], BOLT, 0.06);
  });
  const tip = pts[N];
  const td = V(tip[0] - pts[N - 1][0], tip[1] - pts[N - 1][1], tip[2] - pts[N - 1][2]).normalize();
  const tp = [tip[0] + td.x * 0.3, tip[1] + td.y * 0.3, tip[2] + td.z * 0.3];
  const m = put(head, slope(0.24, 0.24, 0.6), ARC, tp);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), td);
  hornTips.push([tip[0] + td.x * 0.6, tip[1] + td.y * 0.6, tip[2] + td.z * 0.6]);
});
// LEGS (0.2 inside the body's sides, pivoting from the top - BLOCK_GUIDE rule 8): glowing cracks, iron greaves, hooves
[[-0.95, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.8;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.9, z], { type: 'leg', phase: sd });
    put(L, box(0.6, 0.9, 0.65), LEG, [x, 1.45, z]);
    put(L, box(0.5, 0.75, 0.5), LEG, [x, 0.65, z]);
    put(L, box(0.62, 0.42, 0.62), IRON, [x, 0.85, z]);
    put(L, slope(0.16, 0.2, 0.4), IRON2, [x, 0.95, z - 0.45], [0.3, 0, 0]);
    put(L, box(0.64, 0.3, 0.72), HOOF, [x, 0.15, z - 0.04]);
    zig(L, [x + sd * 0.31, 1.75, z], [x + sd * 0.31, 1.1, z], 3, 0.08, [0, 0, 1], BOLT, 0.05);
  });
});
// THE THUNDERCLOUD: a black storm cloud of blocks floating above its back, turning, lashing bolts downwards
const CL = [0, 4.95, 0.55];
const cloud = joint('Cloud', CL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
put(cloud, box(1.5, 0.7, 1.4), STORM, CL);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  put(cloud, box(0.8, 0.55 + (k % 2) * 0.15, 0.8), k % 2 ? STORM : STORM2, [CL[0] + Math.cos(a) * 0.85, CL[1] - 0.05 + (k % 2) * 0.12, CL[2] + Math.sin(a) * 0.85], [0, -a, 0]);
}
put(cloud, box(0.8, 0.6, 0.8), STORM2, [CL[0] + 0.15, CL[1] + 0.45, CL[2] - 0.1]);
[0.5, 2.6, 4.7].forEach((a) => {
  const s = [CL[0] + Math.cos(a) * 0.6, CL[1] - 0.3, CL[2] + Math.sin(a) * 0.6];
  zig(cloud, s, [CL[0] + Math.cos(a) * 0.85, s[1] - 0.75, CL[2] + Math.sin(a) * 0.85], 4, 0.13, [Math.sin(a), 0, -Math.cos(a)], BOLT, 0.08);
});
for (let k = 0; k < 12; k++) { // a crackling arc ring
  const a = (k / 12) * Math.PI * 2;
  put(cloud, box(0.08, 0.08, 0.62), ARC, [CL[0] + Math.cos(a) * 1.4, CL[1] - 0.05, CL[2] + Math.sin(a) * 1.4], [0, -a, 0]);
}
// ---- VFX
hornTips.forEach((t, i) => fx('Head', t, 'lightning', { rate: 12, color: 0xfff04a, color2: 0x9ff3ff, light: i === 0 ? 6 : undefined }));
fx('Cloud', [CL[0], CL[1] - 0.5, CL[2]], 'sparks', { rate: 12, color: 0xfff04a, color2: 0x8ff0ff, spread: 60, speed: [1.5, 3] });
fx('body', [0, 2.5, 0.35], 'aura', { onPart: true, rate: 4, color: 0x3a6aff, color2: 0x101a4a });
// ---- ITS OWN TRICKS
act('Thunder Headbutt', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.85, t1: 1.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.65, c: 'bump', t0: 0.85, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.45, c: 'bump', t0: 0.8, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.3, t1: 2.0 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.6, t1: 2.0 },
]);
act('Storm Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'Cloud', k: 'lift', a: -0.5, c: 'bump', t0: 0.2, t1: 2.1 },
]);
act('Call The Storm', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Cloud', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
]);
act('Horn Clash', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.32, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.14, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
