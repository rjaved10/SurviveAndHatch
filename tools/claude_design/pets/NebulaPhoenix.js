// META {"name":"Nebula Phoenix","rarity":"Cosmic","egg":"Cosmic","anim":"Bird","accent":"#ff3ad0","bg":"#0a0518","cam":[0,5.6,26],"look":[0,5.6,0.6]}
// ==== MODEL START
// NEBULA PHOENIX (COSMIC): a star-eating phoenix of living nebula. A slender deep-indigo body on a long
// serpent S-neck, a narrow armoured head with a spear beak split open on a magenta star-fire throat, two burning
// slit eyes and a glaring THIRD EYE on its brow, long flame plumes raking back from its skull. Its wings rise
// straight up in a tight V of nebula flame-feathers (indigo, magenta cores, gold star tips), and a long COMET
// TRAIL of plumes streams far behind it, studded with burning stars. A crown of four-point stars spins over its
// head and three ringed planets circle it.
const IND = S(0x2a1652), IND2 = S(0x1a0d36), IND3 = S(0x3b2172), MAG = S(0x7a1f78), MAG2 = S(0x5a1660);
const GOLD = S(0xc89a3a), GOLD2 = S(0x8e6a26), DARK = P(0x050210);
const GP = G(0xff3ad0), GG = G(0xffd34a), GW = G(0xfff3fb), GV = G(0x8a4bff);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const blade = (parent, base, dir, len, wid, thick, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const o = new T.OctahedronGeometry(1, 0); o.scale(wid, thick, len / 2);
  const m = new T.Mesh(o, mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a nebula flame-feather: indigo blade, magenta glowing core, a gold star at the tip
const flameFeather = (parent, base, dir, len, wid, mat, upv, star) => {
  blade(parent, base, dir, len, wid, 0.12, mat, upv);
  blade(parent, along(base, nrm(dir), len * 0.1), dir, len * 0.8, wid * 0.35, 0.15, GP, upv);
  const tip = along(base, nrm(dir), len);
  if (star) spike(parent, along(base, nrm(dir), len * 0.85), dir, 0.55, 0.12, GG, 4);
  return tip;
};
// a four-point star
const star4 = (parent, p, r, mat, rot) => {
  const a = new T.OctahedronGeometry(r, 0); a.scale(0.28, 1, 0.28);
  const b = new T.OctahedronGeometry(r, 0); b.scale(1, 0.28, 0.28);
  put(parent, a, mat, p, rot); put(parent, b, mat, p, rot);
};
// ---- BODY: slender, upright, indigo with a magenta-veined breast and gold armour bands
const BC = [0, 4.7, 0.3];
put(root, blob(0.95, 1.35, 1.05, 2), IND, BC, [-0.28, 0, 0]);
put(root, blob(0.72, 1.0, 0.6, 1), MAG2, [0, 4.55, -0.45], [-0.3, 0, 0]); // breast
for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) { // breast plumes
  blade(root, [k * 0.32, 5.3 - r * 0.5, -0.88 + r * 0.04 + Math.abs(k) * 0.14], [k * 0.1, -1, -0.3], 0.75, 0.22, 0.08, (k + r) % 2 ? IND3 : MAG, [0, 0.3, -1]);
}
[[5.15, -0.92], [4.15, -0.82]].forEach(([y, z]) => put(root, box(0.6, 0.06, 0.06), GP, [0, y - 0.25, z - 0.05], [-0.3, 0, 0]));
put(root, new T.TorusGeometry(0.98, 0.09, 4, 16), GOLD, [0, 4.05, 0.45], [Math.PI / 2 - 0.3, 0, 0]); // gold belt
// ---- NECK: a long serpent S-curve, gold collar rings, plumes along the back of it
const NK = curvePts([[0, 5.6, -0.25], [0, 6.5, -0.2], [0, 7.2, -0.75], [0, 7.75, -1.15]], 6);
chain(root, NK, 0.55, 0.42, IND, 7);
[1, 3].forEach((i) => { const r = put(root, new T.TorusGeometry(0.5 - i * 0.02, 0.07, 4, 12), GOLD, NK[i]); r.quaternion.setFromUnitVectors(V(0, 0, 1), V(...nrm([NK[i + 1][0] - NK[i - 1][0], NK[i + 1][1] - NK[i - 1][1], NK[i + 1][2] - NK[i - 1][2]]))); });
[1, 2, 3, 4, 5].forEach((i) => spike(root, [NK[i][0], NK[i][1] + 0.1, NK[i][2] + 0.4], [0, 0.4, 1], 0.7, 0.13, i % 2 ? IND3 : MAG, 4));
// ---- HEAD: narrow armoured skull, spear beak gaping on star-fire, two slit eyes + a third eye, flame plumes
const head = joint('Head', [0, 7.75, -1.15], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 0.8 });
const HC = [0, 8.15, -1.55];
put(head, blob(0.62, 0.6, 0.9, 2), IND, HC);
put(head, blob(0.5, 0.2, 0.75, 1), GOLD, [0, 8.62, -1.6], [0.08, 0, 0]); // gold skull plate
const BK = curvePts([[0, 8.1, -2.3], [0, 8.0, -3.0], [0, 7.85, -3.65]], 4);
chain(head, BK, 0.27, 0.04, GOLD, 5); // upper spear beak
put(head, blob(0.18, 0.08, 0.7, 1), GOLD2, [0, 7.6, -2.65], [0.42, 0, 0]); // lower beak, gaping
put(head, blob(0.18, 0.1, 0.5, 1), GP, [0, 7.82, -2.5], [0.2, 0, 0]); // star-fire throat
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.4, 8.25, -2.1], [sd * 0.6, 0.05, -1], 0.24, 0xff3ad0, GOLD2);
  spike(head, [sd * 0.45, 7.8, -1.4], [sd * 0.4, -0.5, 0.6], 0.6, 0.1, GOLD2, 4); // jaw horns
  // flame plumes raking back from the skull, magenta cores, star tips
  [[0.22, 8.7, -1.45, 2.4, 0.9], [0.42, 8.5, -1.15, 2.0, 0.55], [0.55, 8.2, -0.9, 1.6, 0.2]].forEach(([x, y, z, l, up], i) => {
    flameFeather(head, [sd * x, y, z], [sd * (0.25 + i * 0.2), up, 1], l, 0.34, i % 2 ? MAG : IND3, [sd, 0.3, 0], true);
  });
});
// the THIRD EYE on its brow, glaring under a gold lid
styledEye('orb', head, [0, 8.65, -2.2], [0, 0.45, -1], 0.2, 0xffd34a, GOLD);
const CR = [0, 8.8, -1.25];
flameFeather(head, CR, [0, 1, 0.55], 2.2, 0.4, MAG, [1, 0, 0], true); // central crest plume
// ---- WINGS: rising in a tight V of flame-feathers, swept back
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.8, 5.45, 0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 1.95, 6.9, 1.0], wr = [sd * 2.55, 8.55, 1.65];
  const F = [sd * 0.45, 0.05, -1]; // feathers show their faces to the front: two tall flame fans
  chain(W, [sh, el, wr], 0.3, 0.16, IND3, 7);
  put(W, ball(0.26, 1), GOLD, el);
  put(W, ball(0.24, 1), GOLD, wr);
  spike(W, el, [sd * 0.6, 0.2, -0.8], 0.6, 0.12, GOLD2, 4);
  // primaries: from the wrist, flaring up and back like flames
  for (let k = 0; k < 7; k++) {
    const a = k / 6;
    const dir = [sd * (0.1 + a * 1.0), 1 - a * 0.6, 0.3 + a * 0.2];
    const len = 3.6 - Math.abs(a - 0.3) * 1.4;
    const base = [wr[0] - sd * a * 0.2, wr[1] - a * 0.6, wr[2] + a * 0.3];
    const tip = flameFeather(W, base, dir, len, 0.5, k % 2 ? IND : IND3, F, true);
    if (k === 1) WT[sd] = tip;
  }
  // secondaries: from the forearm, flaring out and back
  for (let k = 0; k < 6; k++) {
    const u = (k + 0.5) / 6;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u + 0.15];
    flameFeather(W, base, [sd * 1.0, -0.15 + u * 0.35, 0.45], 1.7 + u * 1.3, 0.48, k % 2 ? MAG2 : IND, F, k % 2 === 0);
  }
  // coverts
  for (let k = 0; k < 6; k++) {
    const u = (k + 0.3) / 6;
    const base = [sh[0] + (wr[0] - sh[0]) * u, sh[1] + (wr[1] - sh[1]) * u, sh[2] + (wr[2] - sh[2]) * u];
    blade(W, base, [sd * 1.0, -0.25, 0.3], 1.1, 0.34, 0.1, k % 2 ? MAG : IND3, F);
  }
});
// ---- LEGS (dangling while it hovers): slim indigo legs, gold shins, raking gold talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.45, 3.75, 0.5], { type: 'leg', phase: sd });
  put(L, blob(0.38, 0.5, 0.42, 1), IND2, [sd * 0.48, 3.6, 0.5]);
  limb(L, [sd * 0.5, 3.25, 0.5], [sd * 0.55, 2.3, 0.3], 0.13, 0.1, GOLD, 6);
  put(L, new T.TorusGeometry(0.14, 0.04, 4, 8), GV, [sd * 0.53, 2.75, 0.4], [Math.PI / 2, 0, 0]);
  [-0.5, 0, 0.5].forEach((a) => {
    const b = [sd * 0.55, 2.25, 0.3];
    chain(L, [b, [b[0] + Math.sin(a) * 0.3, 2.1, b[2] - Math.cos(a) * 0.3], [b[0] + Math.sin(a) * 0.45, 1.8, b[2] - Math.cos(a) * 0.45]], 0.07, 0.025, GOLD2, 4);
  });
});
// ---- COMET TRAIL (sways): long plumes streaming far behind, studded with burning stars
const tail = joint('Tail', [0, 4.0, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 1.0 });
put(tail, blob(0.5, 0.42, 0.55, 1), IND2, [0, 4.0, 1.3]);
const TT = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const L = 5.6 - Math.abs(k) * 0.7;
  const pts = curvePts([[k * 0.15, 4.0, 1.4], [k * 0.45, 3.85 + Math.abs(k) * 0.1, 1.4 + L * 0.35], [k * 0.75, 3.95 - Math.abs(k) * 0.25, 1.4 + L * 0.7], [k * 0.95, 4.4 - Math.abs(k) * 0.45, 1.4 + L]], 6);
  chain(tail, pts, 0.32, 0.06, k % 2 ? IND3 : IND, 5);
  chain(tail, pts.slice(1, 6).map((p) => [p[0], p[1] + 0.22, p[2]]), 0.1, 0.03, k % 2 ? GV : GP, 4);
  for (let i = 2; i < pts.length - 1; i++) blade(tail, pts[i], [k * 0.3, -0.25, 1], 1.0, 0.36 - i * 0.03, 0.08, k % 2 ? MAG2 : IND3, [0, 1, 0]);
  star4(tail, pts[pts.length - 1], 0.42, GG, [0, 0, 0.4 * k]);
  if (k === 0) TT.push(pts[pts.length - 1]);
});
// ---- STAR CROWN (spins) over its head
const SCR = [0, 10.2, -1.3];
const halo = joint('Halo', SCR, { type: 'move', axis: [0, 1, 0], spin: 1.3 });
const hr = new T.TorusGeometry(1.0, 0.05, 3, 24); hr.rotateX(Math.PI / 2);
put(halo, hr, GV, SCR);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  star4(halo, [SCR[0] + Math.cos(a) * 1.0, SCR[1] + 0.05, SCR[2] + Math.sin(a) * 1.0], 0.36, k % 2 ? GW : GG, [0, -a, 0]);
}
// ---- THREE RINGED PLANETS (orbit)
const OC = [0, 4.8, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.75 });
const PL = [];
[[0x2a1652, GP], [0x5a1660, GG], [0x1a0d36, GV]].forEach(([col, rim], k) => {
  const a = (k / 3) * Math.PI * 2 + 0.5, R = 3.9;
  const p = [Math.cos(a) * R, OC[1] - 1.0 + k * 1.1, OC[2] + Math.sin(a) * R];
  PL.push(p);
  put(orbit, ball(0.5 - k * 0.06, 1), S(col), p);
  const rr = new T.TorusGeometry(0.82 - k * 0.08, 0.07, 3, 18); rr.rotateX(Math.PI / 2 + 0.45);
  put(orbit, rr, rim, p, [0, a, 0]);
  put(orbit, ball(0.12, 1), GW, [p[0] + Math.cos(a + 1) * 0.6, p[1] + 0.4, p[2] + Math.sin(a + 1) * 0.6]); // a little moon
});
// ---- VFX
fx('body', [0, 4.7, 0.3], 'aura', { onPart: true, color: 0xb03aff, color2: 0x2a0a5a, rate: 4 });
fx('Tail', TT[0], 'stars', { color: 0xfff3a0, color2: 0xff7ae0, rate: 10, speed: [0.3, 0.8], accel: [0, 0, 1.2] });
fx('Head', [0, 7.8, -2.9], 'flame', { color: 0xff3ad0, color2: 0xffd34a, rate: 14, size: [0.35, 0.05], spread: 15, light: 6 });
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
