// META {"name":"Axolotl","rarity":"Mythic","egg":"Abyss","anim":"Slime","accent":"#ff3aa0","bg":"#08061a","cam":[0,3.6,17],"look":[0,2.0,-0.4]}
// ==== MODEL START
// AXOLOTL (MYTHIC, menacing): the ABYSSAL AXOLOTL, a deep-trench horror crawling low. Abyss-black skin glowing
// with bioluminescent spots, a huge flat head split by a gaping maw of needle fangs over a glowing throat, small
// glaring orb eyes under bony brows plus a row of pit-eyes, and three pairs of feathery external GILLS flaring
// out like burning hot-pink antlers. Bone armour plates with glowing cracks down its back, a spined dorsal fin
// running into a long finned tail ending in a bone blade, webbed clawed feet, and a crown of drifting bone
// shards and abyss-lights spinning over it.
const SKIN = S(0x1e1530), SKIN2 = S(0x130d22), SKIN3 = S(0x2c2048), BELLY = S(0x3a2a5a), BONE = S(0x6a5f86), BONE2 = S(0x463d60);
const FANG = S(0xe8e2ff), CLAW = S(0x0c0814), FIN = S(0x3a1a4a), DARK = P(0x040208);
const PINK = G(0xff3aa0), PINK2 = G(0xffb0dc), CYAN = G(0x3affe8), CYAN2 = G(0xc8fff8);
// point on an ellipsoid (centre c, radii r) in direction d
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
// ---- BODY: long and low, belly near the ground
const BC = [0, 1.6, 0.4], BR = [1.2, 0.88, 2.2];
put(root, blob(BR[0], BR[1], BR[2], 2), SKIN, BC);
put(root, blob(1.0, 0.4, 1.9, 1), BELLY, [0, 0.95, 0.35]);
// bioluminescent spots along the flanks
sphereDirs(30).forEach((d, i) => {
  if (Math.abs(d[0]) < 0.5 || d[1] < -0.3 || d[1] > 0.55) return;
  put(root, ball(0.09 + (i % 3) * 0.03, 1), i % 2 ? CYAN : PINK, on(BC, BR, d, 0.01));
});
// BONE ARMOUR PLATES down the back with glowing cracks + spines
for (let k = 0; k < 4; k++) {
  const z = -1.2 + k * 0.95, c = on(BC, BR, [0, 1, (z - BC[2]) / BR[2] * 1.4], -0.05);
  put(root, blob(0.95 - k * 0.1, 0.24, 0.55, 0), k % 2 ? BONE2 : BONE, c);
  [-1, 1].forEach((sd) => limb(root, [c[0] + sd * 0.1, c[1] + 0.2, c[2] - 0.35], [c[0] + sd * 0.55, c[1] + 0.08, c[2] + 0.2], 0.045, 0.035, PINK, 3));
}
// the spined dorsal fin: bone spines with a glowing membrane edge
const DF = [];
for (let k = 0; k < 7; k++) {
  const z = -1.4 + k * 0.6, y = on(BC, BR, [0, 1, (z - BC[2]) / BR[2] * 1.3])[1];
  const len = 1.0 - Math.abs(k - 2.5) * 0.12;
  spike(root, [0, y - 0.05, z], [0, 1, 0.45], len, 0.13, BONE, 4);
  DF.push([0, y + len * 0.82, z + len * 0.37]);
  put(root, blob(0.05, len * 0.42, 0.42, 1), FIN, [0, y + len * 0.35, z + 0.25], [0.42, 0, 0]);
}
chain(root, DF, 0.05, 0.05, PINK, 3);
// ---- LEGS: short, splayed, webbed clawed feet
[[-1.0, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 1.0, 1.25, z], { type: 'leg', phase: sd });
    limb(L, [sd * 0.95, 1.3, z], [sd * 1.75, 0.75, z - 0.15], 0.38, 0.28, SKIN3, 7);
    limb(L, [sd * 1.75, 0.75, z - 0.15], [sd * 2.0, 0.25, z - 0.35], 0.28, 0.22, SKIN3, 7);
    put(L, ball(0.12, 1), CYAN, [sd * 1.78, 0.98, z - 0.12]);
    spike(L, [sd * 1.6, 1.0, z + 0.05], [sd * 0.4, 0.8, 0.5], 0.45, 0.1, BONE, 4); // elbow spine
    put(L, blob(0.5, 0.12, 0.45, 1), FIN, [sd * 2.05, 0.12, z - 0.55]); // web
    [-0.6, -0.2, 0.2, 0.6].forEach((a) => {
      const ux = Math.sin(a) * sd, uz = -Math.cos(a);
      chain(L, [[sd * 2.0, 0.2, z - 0.4], [sd * 2.0 + ux * 0.45, 0.14, z - 0.4 + uz * 0.45], [sd * 2.0 + ux * 0.75, 0.05, z - 0.4 + uz * 0.75]], 0.07, 0.02, CLAW, 4);
    });
  });
});
// ---- TAIL: long, finned, tipped with a bone blade
const tail = joint('Tail', [0, 1.6, 2.4], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 1.8 });
const tp = curvePts([[0, 1.6, 2.4], [0.15, 1.55, 3.3], [-0.1, 1.45, 4.2], [0.05, 1.35, 5.0]], 6);
chain(tail, tp, 0.7, 0.22, SKIN, 7);
for (let i = 0; i < tp.length - 1; i++) {
  const h = 0.9 - i * 0.12;
  put(tail, blob(0.05, h * 0.55, 0.55, 1), FIN, [tp[i][0], tp[i][1] + 0.55 + h * 0.3, tp[i][2] + 0.25]);
  put(tail, blob(0.05, h * 0.38, 0.55, 1), FIN, [tp[i][0], tp[i][1] - 0.4 - h * 0.15, tp[i][2] + 0.25]);
  limb(tail, [tp[i][0], tp[i][1] + 0.55 + h * 0.8, tp[i][2]], [tp[i + 1][0], tp[i + 1][1] + 0.5 + (h - 0.12) * 0.8, tp[i + 1][2]], 0.04, 0.04, PINK, 3);
  if (i % 2 === 0) [-1, 1].forEach((sd) => put(tail, ball(0.08, 1), CYAN, [tp[i][0] + sd * (0.62 - i * 0.07), tp[i][1], tp[i][2]]));
}
const TT = tp[tp.length - 1];
spike(tail, TT, [0, 0.05, 1], 1.1, 0.24, BONE, 4);
spike(tail, [TT[0], TT[1] + 0.05, TT[2] + 0.1], [0, 0.6, 1], 0.6, 0.1, BONE2, 4);
spike(tail, [TT[0], TT[1] - 0.05, TT[2] + 0.1], [0, -0.5, 1], 0.5, 0.1, BONE2, 4);
// ---- HEAD: huge, flat and wide; a gaping maw of needle fangs over a glowing throat; glaring orb eyes
const head = joint('Head', [0, 1.9, -1.45], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.9 });
const HC = [0, 1.95, -2.2], HR = [1.5, 0.82, 1.15];
put(head, blob(HR[0], HR[1], HR[2], 2), SKIN, HC);
put(head, blob(1.35, 0.32, 0.95, 1), BELLY, [0, 1.05, -2.35]); // lower jaw
// the maw: a dark gape across the front with a glowing throat
put(head, blob(1.25, 0.32, 0.42, 1), DARK, [0, 1.42, -2.95]);
put(head, blob(0.8, 0.17, 0.14, 1), CYAN, [0, 1.42, -3.28]);
put(head, blob(0.4, 0.09, 0.08, 1), CYAN2, [0, 1.42, -3.36]);
for (let k = -6; k <= 6; k++) {
  const a = k / 6, x = Math.sin(a * 1.2) * 1.2, z = -3.25 + (1 - Math.cos(a * 1.2)) * 0.95;
  spike(head, [x, 1.72, z], [x * 0.05, -1, -0.1], k % 2 ? 0.32 : 0.48, 0.06, FANG, 4);
  if (k % 2 === 0) spike(head, [x * 0.95, 1.15, z + 0.05], [0, 1, -0.1], 0.36, 0.055, FANG, 4);
}
// bony brows + orb eyes high on the sides, and a row of pit-eyes along the snout
put(head, box(2.0, 0.2, 0.4), BONE2, [0, 2.62, -2.8], [0.25, 0, 0]);
[-1, 1].forEach((sd) => {
  styledEye('orb', head, [sd * 0.95, 2.45, -2.9], [sd * 0.6, 0.25, -1], 0.3, 0x3affe8, BONE2);
  [0, 1, 2].forEach((k) => put(head, ball(0.07, 1), PINK, [sd * (0.25 + k * 0.22), 2.25 - k * 0.05, -3.25 + k * 0.1]));
  spike(head, [sd * 1.0, 2.75, -2.6], [sd * 0.6, 0.8, 0.3], 0.5, 0.12, BONE, 4); // brow horns
});
{ // a glowing crack over the crown of the head
  const cr = [on(HC, HR, [-0.5, 0.85, -0.2], 0.02), on(HC, HR, [-0.15, 0.95, 0.1], 0.02), on(HC, HR, [0.2, 0.9, -0.15], 0.02), on(HC, HR, [0.5, 0.85, 0.15], 0.02)];
  chain(head, cr, 0.05, 0.04, PINK, 3);
}
// ---- GILLS: three feathery fronds per side flaring out like burning antlers
const gillTips = [];
[-1, 1].forEach((sd) => {
  const G0 = [sd * 1.25, 2.35, -1.6];
  const Gj = joint(sd < 0 ? 'GillN' : 'GillP', G0, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.2, phase: sd });
  put(Gj, blob(0.45, 0.42, 0.5, 1), SKIN3, G0);
  [[0.9, 0.95, 0.15, 2.0], [1.05, 0.25, 0.35, 2.2], [0.85, -0.35, 0.5, 1.8]].forEach(([ox, oy, oz, len], k) => {
    const pts = curvePts([G0, [G0[0] + sd * ox * 0.6, G0[1] + oy * 0.5 + 0.25, G0[2] + oz * 0.5], [G0[0] + sd * ox * len * 0.75, G0[1] + oy * len * 0.6 + 0.45, G0[2] + oz * len * 0.6]], 5);
    chain(Gj, pts, 0.16, 0.06, SKIN2, 5);
    // glowing fringe filaments along the frond
    for (let i = 1; i < pts.length; i++) {
      [1, -1].forEach((s2) => spike(Gj, pts[i], [sd * 0.2, s2 * 0.9, s2 * 0.25 + 0.4], 0.45 - i * 0.05, 0.06, i % 2 ? PINK : PINK2, 3));
    }
    const tip = pts[pts.length - 1];
    spike(Gj, tip, [sd * ox, oy + 0.3, oz], 0.4, 0.09, PINK, 4);
    gillTips.push(tip);
  });
});
// ---- ABYSS CROWN: bone shards + glowing abyss-lights drifting round above it
const AC = [0, 4.1, -0.3];
const crown = joint('Crown', AC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2, R = 1.9;
  const p = [Math.cos(a) * R, AC[1] + (k % 2 ? 0.3 : -0.1), AC[2] + Math.sin(a) * R];
  if (k % 2) {
    put(crown, ball(0.26, 1), k % 4 === 1 ? CYAN : PINK, p);
    put(crown, new T.TorusGeometry(0.34, 0.05, 4, 10), BONE2, p, [Math.PI / 2, 0, a]);
  } else {
    spike(crown, [p[0], p[1] - 0.35, p[2]], [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3], 0.9, 0.2, BONE, 4);
    spike(crown, [p[0], p[1] - 0.35, p[2]], [0, -1, 0], 0.4, 0.17, BONE2, 4);
  }
}
// ---- VFX
fx('body', [0, 1.8, 0.4], 'bubbles', { onPart: true, rate: 8, color: 0xbff4ff, color2: 0xffffff });
fx('GillP', gillTips[1], 'souls', { rate: 8, color: 0xff3aa0, color2: 0x8a1a6a, light: 5 });
fx('Head', [0, 1.1, -3.4], 'drip', { rate: 5, color: 0x3affe8, color2: 0x0a8a7a, light: 4 });
fx('body', [0, 1.6, 0.4], 'aura', { onPart: true, rate: 4, color: 0x8a2aff, color2: 0x12062a });
// ---- ITS OWN TRICKS
act('Abyss Maw', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.4, t1: 1.9 },
  { p: 'GillN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'GillP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Gill Flare', 2.0, [
  { p: 'GillN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'GillP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'Crown', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Crown', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 1.8 },
]);
act('Tail Lash', 1.8, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Deep Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.45, t1: 1.15 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.15 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.0, t1: 1.5 },
]);
// ==== MODEL END
