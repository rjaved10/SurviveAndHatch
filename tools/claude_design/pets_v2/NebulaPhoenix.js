// META {"name":"Nebula Phoenix","rarity":"Cosmic","egg":"Cosmic","anim":"Bird","accent":"#ff3ad0","bg":"#0a0518","cam":[12,8,-20],"look":[0,5.8,0.6]}
// ==== MODEL START
// NEBULA PHOENIX v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A star-eating phoenix of living
// nebula: a deep-indigo block body tilted upright with a magenta breast of overlapping slope plumes and a gold belt,
// a long stepped serpent S-neck of bars with gold collar bands and slope spines, a narrow armoured block head with a
// gold skull plate, a gold spear beak split open on a magenta star-fire throat, two burning slit eyes under gold
// brows and a glaring diamond THIRD EYE on its brow, flame plumes (flat bars with glowing cores + gold star tips)
// raking back from its skull. Wings rise in a tight V of flame-feather bars, a long COMET TRAIL of plume bars streams
// behind it ending in block stars, a crown of four-point block stars spins over its head and three ringed block
// planets circle it.
const IND = S(0x2a1652), IND2 = S(0x1a0d36), IND3 = S(0x3b2172), MAG = S(0x7a1f78), MAG2 = S(0x5a1660);
const GOLD = S(0xc89a3a), GOLD2 = S(0x8e6a26), DARK = P(0x050210);
const GP = G(0xff3ad0), GG = G(0xffd34a), GW = G(0xfff3fb), GV = G(0x8a4bff);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
// (nr, optional: which way the bar's flat h side faces, so a fan of feathers lies flat in one plane and can be layered
// instead of every feather twisting a random way and cutting through its neighbours)
const bar = (parent, a, b, w, mat, h, nr) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  const y = d.normalize();
  if (!nr) { m.quaternion.setFromUnitVectors(V(0, 1, 0), y); return m; }
  const z = V(...nr).sub(y.clone().multiplyScalar(V(...nr).dot(y))).normalize(), x = y.clone().cross(z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
const along = (a, d, s) => { const v = V(d[0], d[1], d[2]).normalize(); return [a[0] + v.x * s, a[1] + v.y * s, a[2] + v.z * s]; };
// a flame-feather: a flat plume bar, a glowing magenta core laid on BOTH its faces (was one thicker glow bar stuck
// through the plume), a gold star slope growing out of the tip (was sunk deep into the plume)
const feather = (parent, base0, dir, len, wid, mat, star, nr, lay) => {
  const base = nr ? along(base0, nr, lay || 0) : base0; // (lay: stacked this far along the fan's face normal)
  const e = along(base, dir, len);
  const m = bar(parent, base, along(base, dir, len * 0.92), wid, mat, 0.12, nr);
  const n = V(0, 0, 1).applyQuaternion(m.quaternion); // the plume's flat face
  [-1, 1].forEach((s) => {
    const o = (p) => [p[0] + n.x * s * 0.07, p[1] + n.y * s * 0.07, p[2] + n.z * s * 0.07];
    bar(parent, o(along(base, dir, len * 0.12)), o(along(base, dir, len * 0.85)), wid * 0.35, GP, 0.04, nr);
  });
  if (star) tip(parent, along(base, dir, len * 0.88), dir, 0.55, 0.2, GG);
  return e;
};
const star4 = (parent, p, r, mat, ry) => { // a four-point star of crossing blocks + a diamond heart
  put(parent, box(0.24 * r, 2 * r, 0.24 * r), mat, p, [0, ry || 0, 0]);
  put(parent, box(2 * r, 0.24 * r, 0.24 * r), mat, p, [0, ry || 0, 0]);
  put(parent, box(0.6 * r, 0.6 * r, 0.3 * r), mat, p, [0, ry || 0, Math.PI / 4]);
};
// ---- BODY: upright, indigo, a magenta breast of slope plumes, gold belt
put(root, box(1.7, 2.3, 1.7), IND, [0, 4.7, 0.3], [-0.28, 0, 0]);
put(root, box(1.4, 1.6, 1.8), IND3, [0, 4.6, 0.2], [-0.28, 0, 0]); // (only shows at the front now - it stuck out front + back)
put(root, box(1.3, 1.9, 0.3), MAG2, [0, 4.75, -0.5], [-0.28, 0, 0]); // breast
for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) { // breast plumes: slopes pointing down, rows overlapping
  tip(root, [k * 0.38, 5.45 - r * 0.55, -0.82 + r * 0.16], [0, -1, -0.28], 0.7, 0.34, (k + r) % 2 ? IND3 : MAG, 0.12);
}
[5.1, 4.2].forEach((y, i) => put(root, box(0.7, 0.07, 0.07), GP, [0, y, -0.86 + i * 0.25], [-0.28, 0, 0])); // glowing veins
put(root, box(1.9, 0.24, 1.95), GOLD, [0, 3.95, 0.5], [-0.28, 0, 0]); // gold belt
put(root, box(0.3, 0.3, 0.1), GG, [0, 3.95, -0.5], [-0.28, 0, Math.PI / 4]); // belt jewel
// ---- NECK: a long stepped S-curve of bars, gold collar bands, slope spines along the back
const NK = [[0, 5.5, -0.15], [0, 6.25, -0.15], [0, 6.95, -0.5], [0, 7.45, -0.95], [0, 7.8, -1.2]];
for (let i = 0; i < NK.length - 1; i++) {
  const w = 0.95 - i * 0.07;
  bar(root, NK[i], NK[i + 1], w, i % 2 ? IND3 : IND);
  // knuckle + gold collar turned to the neck's direction there (they sat square while the neck tilted, so it cut through them)
  const nd = i > 0 ? V(NK[i + 1][0] - NK[i - 1][0], NK[i + 1][1] - NK[i - 1][1], NK[i + 1][2] - NK[i - 1][2]).normalize() : null;
  if (i > 0) put(root, box(w + 0.02, w + 0.02, w + 0.02), IND, NK[i]).quaternion.setFromUnitVectors(V(0, 1, 0), nd);
  if (i === 1 || i === 3) put(root, box(w + 0.14, 0.16, w + 0.14), GOLD, NK[i]).quaternion.setFromUnitVectors(V(0, 1, 0), nd);
  tip(root, [0, NK[i][1] + 0.25, NK[i][2] + 0.35], [0, 0.4, 1], 0.7, 0.22, i % 2 ? IND3 : MAG);
}
// ---- HEAD: narrow armoured skull, spear beak gaping on star-fire, slit eyes + a third eye, flame plumes
const head = joint('Head', [0, 7.75, -1.15], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 0.8 });
const HC = [0, 8.2, -1.55];
put(head, box(1.2, 1.2, 1.5), IND, HC);
put(head, box(1.0, 0.9, 0.4), IND3, [0, 8.1, -0.75]); // back of the skull
put(head, box(0.9, 0.2, 1.3), GOLD, [0, 8.86, -1.6]); // gold skull plate
put(head, box(0.5, 0.14, 0.5), GOLD2, [0, 9.0, -1.5]);
bar(head, [0, 8.0, -2.25], [0, 7.95, -3.3], 0.5, GOLD, 0.34); // upper spear beak
tip(head, [0, 7.93, -3.25], [0, -0.15, -1], 0.6, 0.4, GOLD, 0.3);
bar(head, [0, 7.65, -2.2], [0, 7.3, -3.0], 0.36, GOLD2, 0.16); // lower beak, gaping
put(head, box(0.32, 0.14, 0.7), GP, [0, 7.72, -2.6], [0.2, 0, 0]); // star-fire throat
[-1, 1].forEach((sd) => {
  slitEye(head, sd * 0.32, 8.4, -2.33, sd, 0xff3ad0, GOLD2, 0.72);
  tip(head, [sd * 0.55, 7.8, -1.4], [sd * 0.4, -0.5, 0.6], 0.6, 0.18, GOLD2); // jaw horns
  // flame plumes raking back from the skull
  [[0.22, 8.8, -1.4, 2.4, 0.9], [0.42, 8.55, -1.1, 2.0, 0.55], [0.55, 8.2, -0.9, 1.6, 0.2]].forEach(([x, y, z, l, up], i) => {
    feather(head, [sd * x, y, z], [sd * (0.25 + i * 0.2), up, 1], l, 0.36, i % 2 ? MAG : IND3, true);
  });
});
// the THIRD EYE on its brow: a glowing gold diamond under a gold lid
put(head, box(0.36, 0.36, 0.06), DARK, [0, 8.72, -2.33], [0, 0, Math.PI / 4]);
put(head, box(0.24, 0.24, 0.06), GG, [0, 8.72, -2.37], [0, 0, Math.PI / 4]);
put(head, box(0.08, 0.14, 0.05), DARK, [0, 8.72, -2.41]);
put(head, box(0.55, 0.12, 0.3), GOLD, [0, 8.98, -2.25]);
feather(head, [0, 9.0, -1.25], [0, 1, 0.55], 2.2, 0.42, MAG, true); // central crest plume
// ---- WINGS: rising in a tight V of flame-feathers, swept back
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.8, 5.45, 0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 1.95, 6.9, 1.0], wr = [sd * 2.55, 8.55, 1.65];
  bar(W, sh, el, 0.5, IND3);
  bar(W, el, wr, 0.38, IND3);
  put(W, box(0.5, 0.5, 0.5), GOLD, el);
  put(W, box(0.44, 0.44, 0.44), GOLD, wr);
  tip(W, el, [sd * 0.6, 0.2, -0.8], 0.6, 0.2, GOLD2);
  const WN = [sd * 0.4, 0.13, -0.9]; // the wing's face (its feathers lie flat in it, neighbours shingled on alternate layers)
  for (let k = 0; k < 7; k++) { // primaries from the wrist, flaring up and back like flames
    const a = k / 6;
    const tp = feather(W, [wr[0] - sd * a * 0.2, wr[1] - a * 0.6, wr[2] + a * 0.3], [sd * (0.1 + a * 1.0), 1 - a * 0.6, 0.3 + a * 0.2], 3.6 - Math.abs(a - 0.3) * 1.4, 0.72, k % 2 ? IND : IND3, true, WN, k % 2 ? 0.14 : -0.14);
    if (k === 1) WT[sd] = tp;
  }
  for (let k = 0; k < 6; k++) { // secondaries from the forearm
    const u = (k + 0.5) / 6;
    feather(W, [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u + 0.15], [sd * 1.0, -0.15 + u * 0.35, 0.45], 1.7 + u * 1.3, 0.66, k % 2 ? MAG2 : IND, k % 2 === 0, WN, k % 2 ? -0.42 : -0.7);
  }
  for (let k = 0; k < 6; k++) { // coverts
    const u = (k + 0.3) / 6;
    const b = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u];
    bar(W, b, along(b, [sd * 1.0, -0.25, 0.3], 1.1), 0.55, k % 2 ? MAG : IND3, 0.16);
  }
});
// ---- LEGS (dangling while it hovers): indigo thighs, gold shins with a glowing band, raking gold talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.45, 3.95, 0.5], { type: 'leg', phase: sd });
  put(L, box(0.5, 0.8, 0.6), IND2, [sd * 0.45, 3.55, 0.5]);
  bar(L, [sd * 0.5, 3.25, 0.5], [sd * 0.55, 2.3, 0.3], 0.24, GOLD);
  put(L, box(0.32, 0.1, 0.32), GV, [sd * 0.53, 2.75, 0.4]);
  [-0.5, 0, 0.5].forEach((a) => {
    const b = [sd * 0.55, 2.25, 0.3];
    const m = [b[0] + Math.sin(a) * 0.3, 2.08, b[2] - Math.cos(a) * 0.3];
    bar(L, b, m, 0.12, GOLD2);
    tip(L, m, [Math.sin(a) * 0.3, -1, -Math.cos(a) * 0.6], 0.35, 0.12, GOLD2);
  });
});
// ---- COMET TRAIL (sways): long plume bars streaming far behind, block stars at their ends
const tail = joint('Tail', [0, 4.0, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.0 });
put(tail, box(0.9, 0.8, 0.9), IND2, [0, 4.0, 1.3]);
const TT = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const Ln = 5.6 - Math.abs(k) * 0.7, a = Math.abs(k);
  const pts = [[k * 0.15, 4.0, 1.4], [k * 0.45, 3.85 + a * 0.1, 1.4 + Ln * 0.35], [k * 0.75, 3.95 - a * 0.25, 1.4 + Ln * 0.7], [k * 0.95, 4.4 - a * 0.45, 1.4 + Ln]];
  for (let i = 0; i < pts.length - 1; i++) {
    bar(tail, pts[i], pts[i + 1], 0.55 - i * 0.14, k % 2 ? IND3 : IND, 0.3 - i * 0.06);
    const up = (0.3 - i * 0.06) / 2 + 0.04; // (the glow line laid ON the plume's top - it was half sunk through it)
    bar(tail, [pts[i][0], pts[i][1] + up, pts[i][2]], [pts[i + 1][0], pts[i + 1][1] + up, pts[i + 1][2]], 0.12, k % 2 ? GV : GP);
    if (i > 0) { // side plume: hangs UNDER its own segment (it rose through the glow line on a down-sloping segment)
      const dv = V(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]).normalize();
      const b0 = [pts[i][0], pts[i][1] - (0.3 - i * 0.06) / 2 + 0.02, pts[i][2]];
      bar(tail, b0, along(b0, [dv.x + k * 0.3, dv.y - 0.25, dv.z], 1.0), 0.32, k % 2 ? MAG2 : IND3, 0.08);
    }
  }
  star4(tail, pts[3], 0.42, GG, 0.4 * k);
  if (k === 0) TT.push(pts[3]);
});
// ---- STAR CROWN (spins) over its head
const SCR = [0, 10.4, -1.3];
const halo = joint('Halo', SCR, { type: 'move', axis: [0, 1, 0], spin: 1.3 });
for (let k = 0; k < 10; k++) {
  const a0 = (k / 10) * Math.PI * 2, a1 = ((k + 1) / 10) * Math.PI * 2;
  bar(halo, [SCR[0] + Math.cos(a0), SCR[1], SCR[2] + Math.sin(a0)], [SCR[0] + Math.cos(a1), SCR[1], SCR[2] + Math.sin(a1)], 0.09, GV);
}
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  star4(halo, [SCR[0] + Math.cos(a), SCR[1] + 0.05, SCR[2] + Math.sin(a)], 0.34, k % 2 ? GW : GG, -a + Math.PI / 2);
}
// ---- THREE RINGED PLANETS (orbit)
const OC = [0, 4.8, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.75 });
const PL = [];
[[0x2a1652, GP], [0x5a1660, GG], [0x1a0d36, GV]].forEach(([col, rim], k) => {
  const a = (k / 3) * Math.PI * 2 + 0.5, R = 3.9;
  const p = [Math.cos(a) * R, OC[1] - 1.0 + k * 1.1, OC[2] + Math.sin(a) * R];
  PL.push(p);
  const r = 0.5 - k * 0.06;
  put(orbit, box(r * 1.8, r * 1.8, r * 1.8), S(col), p, [0.3, a, 0.2]);
  put(orbit, box(r * 1.5, r * 2.0, r * 1.5), S(col), p, [0.3, a, 0.2]);
  const g = new T.Group(); g.position.set(...loc(orbit, p)); g.rotation.set(0.45, a, 0); orbit.add(g); // the ring: a square frame
  const R2 = 0.85 - k * 0.08;
  [[0, R2, 2 * R2, 0.12], [0, -R2, 2 * R2, 0.12], [R2, 0, 0.12, 2 * R2], [-R2, 0, 0.12, 2 * R2]].forEach(([x, z, w, d]) => put(g, box(w, 0.06, d), rim, [x, 0, z]));
  put(orbit, box(0.22, 0.22, 0.22), GW, [p[0] + Math.cos(a + 1) * 0.65, p[1] + 0.45, p[2] + Math.sin(a + 1) * 0.65]); // a little moon
});
// ---- VFX
fx('body', [0, 4.7, 0.3], 'aura', { onPart: true, color: 0xb03aff, color2: 0x2a0a5a, rate: 4 });
fx('Tail', TT[0], 'stars', { color: 0xfff3a0, color2: 0xff7ae0, rate: 10, speed: [0.3, 0.8], accel: [0, 0, 1.2] });
fx('Head', [0, 7.75, -2.9], 'flame', { color: 0xff3ad0, color2: 0xffd34a, rate: 14, size: [0.35, 0.05], spread: 15, light: 6 });
fx('WingN', WT[-1], 'glitter', { color: 0xffd34a, color2: 0xff7ae0, rate: 8 });
fx('WingP', WT[1], 'glitter', { color: 0xffd34a, color2: 0xff7ae0, rate: 8 });
// ---- ITS OWN TRICKS
act('Supernova', 2.4, [
  { p: 'body', k: 'lift', a: 1.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.6, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.6, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.4, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.0, t1: 2.0 },
]);
act('Comet Strike', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.6, t1: 1.8 },
]);
act('Star Swallow', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.7, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 2, t0: 1.3, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Halo', k: 'lift', a: -0.6, c: 'bump', t0: 0.6, t1: 1.6 },
]);
act('Nebula Spiral', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 2.1 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2.5, t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 2.5, t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 2, t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
