// META {"name":"Rainbow Slime","rarity":"Mythic","egg":"Meadow","anim":"Slime","accent":"#ff3ad0","bg":"#120a1e","cam":[0,3.6,17],"look":[0,2.6,0]}
// ==== MODEL START
// RAINBOW SLIME (MYTHIC, menacing): a monstrous PRISM OOZE that has eaten a whole army. A heaving mound of dark
// ink-violet goo banded with glowing rainbow streaks, bristling with jagged prism crystals; the dented armour,
// shields and broken swords of its victims are stuck in it, split by rainbow cracks. Three glaring orb eyes under
// sagging goo lids above a huge gaping maw of crystal fangs and a white-hot rainbow throat, drooling. Two spiked
// pseudopod tendrils rear up beside it, and a ring of prism shards spins over its head.
const GOO = S(0x2b1d4f), GOO2 = S(0x1c1236), GOO3 = S(0x3e2a70), IRON = S(0x3a3d4a), IRON2 = S(0x23252e);
const RUST = S(0x5a3a2a), CRYS = S(0x2a2145), FANG = S(0xd9d2ea), DARK = P(0x07040c);
const RB = [G(0xff3a5a), G(0xff9a2a), G(0xffe94a), G(0x4aff7a), G(0x3ac8ff), G(0xb45cff)];
const HOT = G(0xfff2fa), PINK = G(0xff3ad0);
// point on an ellipsoid (centre c, radii r) in direction d (+ out units off the surface)
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
// a jagged prism crystal: dark crystal spike with a glowing core spike + a glowing root
const prism = (parent, at, dir, len, rad, k) => {
  spike(parent, at, dir, len, rad, k % 2 ? CRYS : RB[k % 6], 4); // (every other crystal glows through)
  spike(parent, at, dir, len * 1.15, rad * 0.5, RB[k % 6], 4);
  put(parent, ball(rad * 0.7, 1), RB[(k + 2) % 6], at);
};
// ---- THE OOZE: a heaving mound with a wide puddle skirt, lumps of goo on top
const BC = [0, 2.0, 0.3], BR = [2.6, 2.0, 2.45];
put(root, blob(BR[0], BR[1], BR[2], 2), GOO, BC);
put(root, blob(3.15, 0.55, 3.0, 1), GOO2, [0, 0.55, 0.3]); // puddle skirt
sphereDirs(26).forEach((d, i) => {
  if (d[1] < 0.05 || (d[2] < -0.55 && d[1] < 0.6)) return; // (keep the face clear)
  const p = on(BC, BR, d, -0.25);
  const r = 0.55 + ((i * 5) % 4) * 0.08;
  put(root, blob(r, r * 0.8, r, 1), i % 3 === 0 ? GOO3 : (i % 3 === 1 ? GOO2 : GOO), p);
});
// skirt lumps + puddle drips round the base
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 + 0.3;
  put(root, blob(0.6, 0.35, 0.6, 1), k % 2 ? GOO3 : GOO2, [Math.cos(a) * 2.85, 0.35, 0.3 + Math.sin(a) * 2.7]);
}
// RAINBOW BANDS: glowing streaks arching over the ooze from flank to flank (red at the front -> violet behind)
RB.forEach((m, i) => {
  const z = -0.62 + i * 0.3, pts = [];
  for (let k = 0; k <= 8; k++) {
    const t = 0.12 + (k / 8) * 0.76, a = t * Math.PI;
    pts.push(on(BC, BR, [Math.cos(a), Math.sin(a) * 0.95 + 0.05, z + Math.sin(k * 1.7 + i) * 0.06], 0.02));
  }
  chain(root, pts, 0.14, 0.14, m, 4);
});
// ---- DEVOURED ARMOUR stuck in the goo, split by rainbow cracks: a helmet, a shield, broken swords, plates
const crack = (parent, pts, k) => chain(parent, pts, 0.05, 0.04, RB[k % 6], 4);
[-1, 1].forEach((sd) => {
  // a dented shield half-sunk in each flank
  const sp = on(BC, BR, [sd, 0.05, 0.25], -0.05);
  const sh = put(root, new T.CylinderGeometry(0.85, 0.85, 0.2, 7), IRON, sp);
  sh.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd, 0.1, 0.15).normalize());
  put(root, ball(0.22, 1), IRON2, [sp[0] + sd * 0.12, sp[1], sp[2]]);
  crack(root, [[sp[0] + sd * 0.1, sp[1] + 0.7, sp[2] - 0.2], [sp[0] + sd * 0.14, sp[1] + 0.25, sp[2] + 0.05], [sp[0] + sd * 0.14, sp[1] - 0.2, sp[2] - 0.15], [sp[0] + sd * 0.1, sp[1] - 0.65, sp[2] + 0.15]], sd < 0 ? 0 : 4);
  // armour plates over the shoulders of the ooze
  const pp = on(BC, BR, [sd * 0.6, 0.75, -0.15], -0.05);
  const pl = put(root, blob(0.85, 0.22, 0.75, 0), IRON2, pp);
  pl.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0.75, -0.15).normalize());
  crack(root, [on(BC, BR, [sd * 0.4, 0.85, -0.45], 0.1), on(BC, BR, [sd * 0.6, 0.75, -0.15], 0.17), on(BC, BR, [sd * 0.78, 0.6, 0.15], 0.1)], sd < 0 ? 2 : 3);
});
// broken swords + a spear jammed in the back
[[0.55, 0.7, 0.75, [0.3, 1, 0.5], 1.7], [-0.6, 0.65, 0.8, [-0.45, 1, 0.35], 1.4], [0.05, 0.4, 1.1, [0.05, 0.6, 1], 2.2]].forEach(([x, y, z, d, len], i) => {
  const at = on(BC, BR, [x, y, z], -0.3);
  const u = V(...d).normalize();
  limb(root, at, [at[0] + u.x * len, at[1] + u.y * len, at[2] + u.z * len], 0.1, 0.08, i === 2 ? RUST : IRON, 4);
  const g = [at[0] + u.x * 0.45, at[1] + u.y * 0.45, at[2] + u.z * 0.45];
  if (i < 2) {
    const cg = put(root, box(0.65, 0.1, 0.12), IRON2, g);
    cg.quaternion.setFromUnitVectors(V(0, 1, 0), u);
  } else spike(root, [at[0] + u.x * len, at[1] + u.y * len, at[2] + u.z * len], d, 0.5, 0.16, IRON, 4);
});
// a crushed knight's helmet on the top-back, rainbow light leaking from its visor
const HM = on(BC, BR, [-0.2, 0.85, 0.5], 0.05);
put(root, blob(0.55, 0.5, 0.55, 1), IRON, HM, [0.4, 0.3, -0.3]);
put(root, box(0.6, 0.08, 0.1), RB[2], [HM[0] - 0.05, HM[1], HM[2] - 0.5], [0.3, 0.3, -0.3]);
spike(root, [HM[0], HM[1] + 0.4, HM[2]], [-0.2, 1, 0.3], 0.55, 0.12, IRON2, 4);
// prism crystals erupting from the top + back
[[0, 1, 0.15, 1.9, 0.38], [0.5, 0.85, 0.35, 1.4, 0.3], [-0.55, 0.8, 0.2, 1.5, 0.3], [0.35, 0.7, -0.1, 1.1, 0.24], [-0.3, 0.75, -0.2, 1.0, 0.22],
  [0.75, 0.45, 0.6, 1.0, 0.24], [-0.8, 0.4, 0.55, 1.1, 0.24], [0.15, 0.55, 0.85, 1.2, 0.26], [-0.25, 0.3, 0.95, 0.9, 0.2]].forEach(([x, y, z, len, rad], k) => {
  prism(root, on(BC, BR, [x, y, z], -0.15), [x * 0.9, y + 0.3, z * 0.8], len, rad, k);
});
// ---- THE FACE: three glaring orb eyes under drooping goo lids, a huge gaping maw of crystal fangs
const EYES = [[0, 3.35, -2.05, 0.62], [-1.3, 2.85, -1.75, 0.45], [1.3, 2.85, -1.75, 0.45]];
EYES.forEach(([x, y, z, r]) => {
  const n = [x * 0.45, 0.15, -1];
  put(root, blob(r * 1.35, r * 1.2, r * 0.8, 1), GOO2, [x, y, z + 0.25]); // socket bulge
  styledEye('orb', root, [x, y, z - r * 0.25], n, r, 0xfff27a, GOO3);
});
// the maw: a dark gape, a glowing rainbow throat, rows of jagged crystal fangs, a sagging lower lip
const MC = [0, 1.5, -2.05];
put(root, blob(1.7, 0.85, 0.6, 1), DARK, MC);
put(root, blob(1.15, 0.5, 0.25, 1), PINK, [0, 1.42, -2.42]); // glowing rainbow throat deep in the gape
put(root, blob(0.6, 0.26, 0.15, 1), HOT, [0, 1.42, -2.55]);
put(root, blob(1.55, 0.22, 0.28, 1), GOO3, [0, 2.32, -2.2]); // upper lip roll
put(root, blob(1.85, 0.3, 0.5, 1), GOO3, [0, 0.66, -2.35]); // sagging lower lip
for (let k = -4; k <= 4; k++) {
  const x = k * 0.36, ux = Math.abs(k) / 4;
  spike(root, [x, 2.22 - ux * 0.22, -2.62 + ux * 0.4], [x * 0.04, -1, -0.08], 0.8 - ux * 0.3, 0.15, FANG, 4);
  if (k % 2 === 0) spike(root, [x + 0.18, 0.78 + ux * 0.18, -2.6 + ux * 0.4], [0, 1, -0.08], 0.6 - ux * 0.15, 0.13, FANG, 4);
}
// goo drool strands hanging off the lip (stopping above the floor)
[[-0.9, 0.22], [0.55, 0.28], [1.25, 0.18]].forEach(([x, len]) => {
  put(root, blob(0.1, len, 0.1, 1), PINK, [x, 0.66 - len * 0.6, -2.72]);
});
// ---- PSEUDOPOD TENDRILS: two thick goo tendrils rearing beside the face, each ending in a spiked crystal claw
const TIP = {};
[-1, 1].forEach((sd) => {
  const base = [sd * 2.2, 1.6, -0.6];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', base, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.3, phase: sd * 1.2 });
  const pts = curvePts([base, [sd * 3.1, 2.4, -0.9], [sd * 3.35, 3.6, -1.3], [sd * 3.0, 4.5, -1.95]], 6);
  chain(A, pts, 0.62, 0.32, GOO, 7);
  // rainbow ring bands along the tendril
  [1, 3, 5].forEach((i, k) => {
    const d = V(pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], pts[i + 1][2] - pts[i - 1][2]).normalize();
    const rg = put(A, new T.TorusGeometry(0.58 - i * 0.045, 0.07, 4, 10), RB[(k * 2 + (sd < 0 ? 0 : 1)) % 6], pts[i]);
    rg.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  });
  const T0 = pts[pts.length - 1];
  TIP[sd] = T0;
  put(A, blob(0.45, 0.42, 0.45, 1), GOO3, T0);
  // three crystal talons curling forward + a prism spike
  [[-0.5, 0.2], [0, 0.4], [0.5, 0.2]].forEach(([o, up]) => spike(A, [T0[0] + o * 0.35, T0[1] + 0.05, T0[2] - 0.2], [o * 0.6, up - 0.4, -1], 0.75, 0.13, CRYS, 4));
  prism(A, [T0[0], T0[1] + 0.3, T0[2] + 0.1], [sd * 0.3, 1, 0.3], 0.9, 0.2, sd < 0 ? 4 : 1);
  // little spikes down the outside of the tendril
  [2, 4].forEach((i) => spike(A, [pts[i][0] + sd * 0.4, pts[i][1], pts[i][2]], [sd, 0.3, 0.3], 0.45, 0.13, CRYS, 4));
});
// ---- THE PRISM RING: rainbow shards spinning over its head
const PR = [0, 5.25, 0.3];
const ring = joint('Prism', PR, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.2 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 2.3, PR[1] + (k % 2 ? 0.25 : -0.15), PR[2] + Math.sin(a) * 2.3];
  spike(ring, [p[0], p[1] - 0.45, p[2]], [0, 1, 0], 1.0, 0.24, RB[k], 4);
  spike(ring, [p[0], p[1] - 0.42, p[2]], [0, -1, 0], 0.5, 0.22, RB[k], 4);
  put(ring, new T.CylinderGeometry(0.3, 0.3, 0.16, 4), CRYS, [p[0], p[1] - 0.42, p[2]]); // dark collar
}
const halo = new T.TorusGeometry(2.3, 0.05, 4, 24);
halo.rotateX(Math.PI / 2);
put(ring, halo, HOT, [PR[0], PR[1], PR[2]]);
// ---- VFX
fx('body', [0, 0.9, -2.5], 'drip', { rate: 6, size: [0.22, 0.12], color: 0xff3ad0, color2: 0x7a2aff, light: 5 });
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
