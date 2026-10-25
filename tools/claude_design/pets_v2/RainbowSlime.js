// META {"name":"Rainbow Slime","rarity":"Mythic","egg":"Meadow","anim":"Slime","accent":"#ff3ad0","bg":"#120a1e","cam":[9,6,-14],"look":[0,2.6,0]}
// ==== MODEL START
// RAINBOW SLIME v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A monstrous PRISM OOZE that has eaten a whole
// army: a heaving stepped mound of dark ink-violet goo blocks on a wide puddle skirt, banded with glowing rainbow
// stripes arching over it, bristling with jagged prism crystals (tall diamond blocks with glowing cores); the dented
// shields, armour plates, broken swords and a crushed helmet of its victims are stuck in it, split by rainbow cracks.
// Three glaring glowing eyes under sagging goo lids above a huge gaping maw of crystal slope fangs and a white-hot
// rainbow throat, drooling. Two spiked block tendrils rear up beside it, and a ring of prism shards spins overhead.
const GOO = S(0x2b1d4f), GOO2 = S(0x1c1236), GOO3 = S(0x3e2a70), IRON = S(0x3a3d4a), IRON2 = S(0x23252e);
const RUST = S(0x5a3a2a), CRYS = S(0x2a2145), FANG = S(0xd9d2ea), DARK = P(0x07040c);
const RB = [G(0xff3a5a), G(0xff9a2a), G(0xffe94a), G(0x4aff7a), G(0x3ac8ff), G(0xb45cff)];
const HOT = G(0xfff2fa), PINK = G(0xff3ad0), YEL = G(0xfff27a);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
// a jagged prism crystal: a dark diamond block with a glowing core poking out the top + a glowing root
const prism = (parent, at, dir, len, rad, k) => {
  const u = V(dir[0], dir[1], dir[2]).normalize();
  const tip = [at[0] + u.x * len, at[1] + u.y * len, at[2] + u.z * len];
  bar(parent, at, tip, rad, rad, k % 2 ? CRYS : RB[k % 6]).rotateY(Math.PI / 4);
  bar(parent, at, [at[0] + u.x * len * 1.2, at[1] + u.y * len * 1.2, at[2] + u.z * len * 1.2], rad * 0.45, rad * 0.45, RB[k % 6]);
  put(parent, box(rad * 1.3, rad * 0.5, rad * 1.3), RB[(k + 2) % 6], at, [0, Math.PI / 4, 0]);
};
// ---- THE OOZE: a stepped mound on a wide puddle skirt, goo lumps on top
put(root, box(5.6, 0.6, 5.2), GOO2, [0, 0.3, 0.3]); // puddle skirt
put(root, box(4.8, 1.6, 4.4), GOO, [0, 1.4, 0.4]);
put(root, box(4.2, 1.2, 4.0), GOO, [0, 2.75, 0.5]);
put(root, box(3.2, 0.9, 3.2), GOO3, [0, 3.75, 0.6]);
[[-1.2, 4.2, 0.0, 0.9], [1.1, 4.15, 0.8, 0.9], [0, 4.4, 1.3, 0.8], [-1.6, 3.4, 1.8, 0.8], [1.7, 3.3, -0.3, 0.7], [0.3, 4.3, -0.4, 0.7]].forEach(([x, y, z, s], i) => put(root, box(s, s * 0.7, s), i % 2 ? GOO2 : GOO3, [x, y, z], [0, i * 0.4, 0]));
for (let k = 0; k < 10; k++) { // skirt lumps round the base
  const a = (k / 10) * Math.PI * 2 + 0.3;
  if (Math.sin(a) < -0.8) continue;
  put(root, box(0.9, 0.5, 0.9), k % 2 ? GOO3 : GOO2, [Math.cos(a) * 2.6, 0.55, 0.3 + Math.sin(a) * 2.4], [0, -a, 0]);
}
// RAINBOW BANDS: glowing stripes arching over the ooze from flank to flank (red at the front -> violet behind)
RB.forEach((m, i) => {
  const z = -0.9 + i * 0.5;
  [-1, 1].forEach((sd) => {
    put(root, box(0.06, 1.3, 0.2), m, [sd * 2.43, 1.45, z]);
    put(root, box(0.06, 1.0, 0.2), m, [sd * 2.13, 2.75, z]);
    put(root, box(0.6, 0.06, 0.2), m, [sd * 1.85, 3.38, z]);
  });
  put(root, box(3.25, 0.06, 0.2), m, [0, 4.23, z + 0.05]);
});
// ---- DEVOURED ARMOUR stuck in the goo, split by rainbow cracks
[-1, 1].forEach((sd) => {
  // a dented shield half-sunk in each flank (a kite of blocks) with a boss + a crack
  put(root, box(0.2, 1.3, 1.1), IRON, [sd * 2.5, 1.6, 0.8], [0.15, 0, sd * 0.1]);
  put(root, box(0.2, 0.6, 0.6), IRON, [sd * 2.5, 0.85, 0.8], [Math.PI / 4, 0, 0]);
  put(root, box(0.2, 0.32, 0.32), IRON2, [sd * 2.62, 1.6, 0.8]);
  bar(root, [sd * 2.62, 2.2, 0.55], [sd * 2.62, 1.75, 0.95], 0.06, 0.07, RB[sd < 0 ? 0 : 4]);
  bar(root, [sd * 2.62, 1.75, 0.95], [sd * 2.62, 1.2, 0.6], 0.06, 0.07, RB[sd < 0 ? 0 : 4]);
  // armour plates over the shoulders
  put(root, box(1.3, 0.25, 1.2), IRON2, [sd * 1.6, 3.4, -0.6], [0, 0, -sd * 0.35]);
  bar(root, [sd * 1.2, 3.62, -1.0], [sd * 1.9, 3.38, -0.3], 0.06, 0.07, RB[sd < 0 ? 2 : 3]);
});
// broken swords + a spear jammed in the back
[[[0.9, 3.9, 1.0], [0.3, 1, 0.5], 1.7], [[-1.0, 3.8, 1.2], [-0.45, 1, 0.35], 1.4], [[0.1, 3.6, 2.3], [0.05, 0.6, 1], 2.2]].forEach(([at, d, len], i) => {
  const u = V(...d).normalize();
  const end = [at[0] + u.x * len, at[1] + u.y * len, at[2] + u.z * len];
  bar(root, at, end, 0.2, 0.08, i === 2 ? RUST : IRON);
  if (i < 2) bar(root, [at[0] + u.x * 0.4 - 0.35, at[1] + u.y * 0.4, at[2] + u.z * 0.4], [at[0] + u.x * 0.4 + 0.35, at[1] + u.y * 0.4, at[2] + u.z * 0.4], 0.14, 0.14, IRON2);
  else {
    const m = put(root, slope(0.25, 0.25, 0.5), IRON, [end[0] + u.x * 0.2, end[1] + u.y * 0.2, end[2] + u.z * 0.2]);
    m.quaternion.setFromUnitVectors(V(0, 0, -1), u);
  }
});
// a crushed knight's helmet on the top-back, rainbow light leaking from its visor
put(root, box(0.9, 0.8, 0.9), IRON, [-0.6, 4.55, 1.3], [0.3, 0.3, -0.2]);
put(root, box(0.8, 0.1, 0.1), RB[2], [-0.65, 4.55, 0.82], [0.3, 0.3, -0.2]);
put(root, slope(0.18, 0.18, 0.5), IRON2, [-0.6, 5.1, 1.35], [Math.PI / 2, 0.3, 0.2]);
// prism crystals erupting from the top + back
[[0, 4.2, 0.4, [0, 1, 0.1], 1.9, 0.5], [1.1, 4.0, 0.6, [0.45, 1, 0.3], 1.4, 0.4], [-1.2, 4.0, 0.5, [-0.5, 1, 0.2], 1.5, 0.4], [0.8, 4.1, -0.3, [0.3, 1, -0.2], 1.1, 0.32],
  [-0.8, 4.0, -0.3, [-0.3, 1, -0.2], 1.0, 0.3], [1.9, 3.2, 1.5, [0.7, 0.8, 0.5], 1.0, 0.32], [-1.9, 3.2, 1.4, [-0.8, 0.8, 0.5], 1.1, 0.32], [0.6, 3.9, 2.0, [0.2, 0.7, 0.8], 1.2, 0.34]].forEach(([x, y, z, d, len, rad], k) => {
  prism(root, [x, y, z], d, len, rad, k);
});
// ---- THE FACE: three glaring eyes under drooping goo lids, a huge gaping maw of crystal fangs
[[0, 3.15, 0.75], [-1.3, 2.75, 0.55], [1.3, 2.75, 0.55]].forEach(([x, y, r]) => {
  const z = -1.6;
  put(root, box(r * 2.0, r * 1.3, 0.3), GOO2, [x, y, z]); // socket bulge
  put(root, box(r * 1.6, r * 0.75, 0.08), DARK, [x, y - r * 0.08, z - 0.17]);
  put(root, box(r * 1.4, r * 0.45, 0.06), YEL, [x, y - r * 0.12, z - 0.21], [0, 0, x * 0.12]);
  put(root, box(r * 0.18, r * 0.42, 0.05), DARK, [x, y - r * 0.12, z - 0.245]);
  put(root, box(r * 2.2, r * 0.55, 0.6), GOO3, [x, y + r * 0.45, z - 0.15], [0.3, 0, x * 0.15]); // sagging lid
});
// the maw
put(root, box(3.4, 1.3, 0.3), DARK, [0, 1.35, -1.75]);
put(root, box(2.0, 0.7, 0.1), PINK, [0, 1.3, -1.86]); // glowing rainbow throat deep in the gape
put(root, box(1.0, 0.35, 0.08), HOT, [0, 1.3, -1.92]);
put(root, box(3.6, 0.35, 0.5), GOO3, [0, 2.12, -1.95]); // upper lip roll
put(root, box(3.8, 0.45, 0.6), GOO3, [0, 0.6, -2.0]); // sagging lower lip
for (let k = -4; k <= 4; k++) {
  const ux = Math.abs(k) / 4;
  put(root, slope(0.2, 0.2, 0.8 - ux * 0.3), FANG, [k * 0.38, 1.6 + ux * 0.15, -2.1], [-Math.PI / 2, 0, 0]);
  if (k % 2 === 0) put(root, slope(0.18, 0.18, 0.55 - ux * 0.15), FANG, [k * 0.38 + 0.19, 1.05, -2.1], [Math.PI / 2, 0, 0]);
}
// glowing goo drool strands hanging off the lip
[[-0.9, 0.3], [0.55, 0.35], [1.25, 0.25]].forEach(([x, len]) => put(root, box(0.16, len, 0.16), PINK, [x, 0.38 - len / 2 + 0.1, -2.25]));
// ---- PSEUDOPOD TENDRILS: two block tendrils rearing beside the face, each ending in crystal talons
[-1, 1].forEach((sd) => {
  const base = [sd * 2.3, 1.6, -0.6];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', base, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.3, phase: sd * 1.2 });
  const pts = [base, [sd * 3.1, 2.4, -0.9], [sd * 3.35, 3.5, -1.3], [sd * 3.0, 4.4, -1.9]];
  for (let i = 0; i < 3; i++) {
    const w = 1.0 - i * 0.2;
    bar(A, pts[i], pts[i + 1], w, w, GOO);
    put(A, box(w + 0.05, 0.14, w + 0.05), RB[(i * 2 + (sd < 0 ? 0 : 1)) % 6], [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, (pts[i][2] + pts[i + 1][2]) / 2]);
    put(A, slope(0.18, 0.2, 0.45), CRYS, [pts[i + 1][0] + sd * w * 0.5, pts[i + 1][1], pts[i + 1][2]], [0, -sd * Math.PI / 2, 0]);
  }
  const T0 = pts[3];
  put(A, box(0.8, 0.7, 0.8), GOO3, T0);
  [-0.25, 0, 0.25].forEach((o) => put(A, slope(0.16, 0.2, 0.7), CRYS, [T0[0] + o, T0[1] - 0.05, T0[2] - 0.65], [0.3, 0, 0]));
  prism(A, [T0[0], T0[1] + 0.3, T0[2] + 0.1], [sd * 0.3, 1, 0.3], 0.9, 0.3, sd < 0 ? 4 : 1);
});
// ---- THE PRISM RING: rainbow shards spinning over its head
const PR = [0, 5.6, 0.5];
const ring = joint('Prism', PR, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.2 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 2.3, PR[1] + (k % 2 ? 0.25 : -0.15), PR[2] + Math.sin(a) * 2.3];
  put(ring, box(0.35, 1.2, 0.35), RB[k], p, [0, Math.PI / 4, 0]);
  put(ring, box(0.25, 0.25, 0.25), RB[k], [p[0], p[1] + 0.75, p[2]], [Math.PI / 4, 0, Math.PI / 4]);
  put(ring, box(0.5, 0.16, 0.5), CRYS, [p[0], p[1] - 0.2, p[2]]);
}
for (let k = 0; k < 18; k++) {
  const a = (k / 18) * Math.PI * 2;
  put(ring, box(0.06, 0.06, 0.7), HOT, [Math.cos(a) * 2.3, PR[1], PR[2] + Math.sin(a) * 2.3], [0, -a, 0]);
}
// ---- VFX
fx('body', [0, 0.9, -2.3], 'drip', { rate: 6, size: [0.22, 0.12], color: 0xff3ad0, color2: 0x7a2aff, light: 5 });
fx('body', [0, 2.6, 0.3], 'glitter', { onPart: true, rate: 12, color: 0xfff27a, color2: 0x3ac8ff });
fx('body', [0, 2.0, 0.3], 'aura', { onPart: true, rate: 4, color: 0xb45cff, color2: 0x2a0a4a });
fx('Prism', [PR[0] + 2.3, PR[1], PR[2]], 'sparks', { rate: 10, color: 0xff3ad0, color2: 0x4aff7a, light: 4 });
// ---- ITS OWN TRICKS
act('Engulf', 2.2, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.85, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.4, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 1.5, t1: 2.2 },
]);
act('Prism Burst', 2.4, [
  { p: 'Prism', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Prism', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.4, t1: 2.0 },
]);
act('Tendril Lash', 1.8, [
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.4, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.4, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.2, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 1.6 },
]);
act('Ooze Quake', 2.0, [
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'Prism', k: 'lift', a: -0.6, c: 'bump', t0: 0.3, t1: 1.8 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
