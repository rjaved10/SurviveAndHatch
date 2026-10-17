// META {"name":"Lantern Fish","rarity":"Legendary","egg":"Abyss","anim":"Slime","accent":"#7af7ff","bg":"#0c1a2e","cam":[0,4.2,14],"look":[0,3.6,0]}
// ==== MODEL START
// LANTERN FISH: a chubby round navy deep-sea angler that floats along, a glowing cyan lantern dangling on a curly
// stalk, a big goofy underbite grin with little teeth, huge shiny eyes, rows of glowing freckles down its sides,
// gold-trimmed frilly fins with glowing tips, a gold crest crown and a fan tail with glowing rays.
const BLU = S(0x2b4fa8), BLU2 = S(0x1f3a80), BELLY = S(0x7fc6f0), BELLY2 = S(0x5fb0e0), FIN = S(0x5b4fd9), FIN2 = S(0x463bb8);
const GOLD = S(0xffc83d), GOLD2 = S(0xe0a020), MOUTH = P(0x2a0f2e), TOOTH = P(0xfff8ee);
const GL = G(0x7af7ff), GY = G(0xfff27a), GPK = G(0xff7ae8);
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal; a thing lying on it)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out) => {
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  return m;
};
// a fin fan: rays from base p spreading between two directions, webbing between them, glowing ray tips
const fan = (parent, p, dirs, len, web, rayMat, tipMat) => {
  dirs.forEach((d, i) => {
    const D = V(d[0], d[1], d[2]).normalize();
    const L = len * (1 - Math.abs(i - (dirs.length - 1) / 2) * 0.12);
    const e = [p[0] + D.x * L, p[1] + D.y * L, p[2] + D.z * L];
    limb(parent, p, e, 0.07, 0.05, GOLD2, 4);
    const mid = [p[0] + D.x * L * 0.55, p[1] + D.y * L * 0.55, p[2] + D.z * L * 0.55];
    const w = put(parent, blob(0.09, L * 0.5, web, 1), i % 2 ? rayMat : FIN2, mid);
    w.quaternion.setFromUnitVectors(V(0, 1, 0), D);
    put(parent, ball(0.1, 1), tipMat, e);
  });
};
// ---- BODY: a round, slightly tall ball with a pale belly
const BC = [0, 3.5, 0.1], BR = [1.75, 1.6, 1.9];
put(root, blob(BR[0], BR[1], BR[2], 2), BLU, BC);
onSurf(root, blob(1.3, 0.5, 1.5, 2), BELLY, BC, BR, [0, -1, 0.15], -0.46);
// glowing freckle rows down each side (photophores) with gold rims
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) {
    const d = [sd * 1, -0.42 + Math.sin(k * 0.7) * 0.06, -0.55 + k * 0.32];
    onSurf(root, new T.CylinderGeometry(0.15, 0.15, 0.06, 7), GOLD2, BC, BR, d, -0.02);
    onSurf(root, blob(0.11, 0.06, 0.11, 1), k % 2 ? GL : GPK, BC, BR, d, 0.03);
  }
  for (let k = 0; k < 4; k++) {
    const d = [sd * 1, 0.1, -0.15 + k * 0.38];
    onSurf(root, blob(0.09, 0.05, 0.09, 1), GL, BC, BR, d, 0.0);
  }
});
// ---- FACE: huge eyes, rosy cheeks, the grin's upper lip with little teeth
[-1, 1].forEach((sd) => {
  const e = surf(BC, BR, [sd * 0.48, 0.28, -1], -0.08);
  eye(root, e.p, [e.n[0] * 0.9, e.n[1], e.n[2]], 0.52, 0x0f2a6a);
  // gold ring round each eye
  const ring = put(root, new T.TorusGeometry(0.56, 0.06, 4, 16), GOLD, e.p);
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(e.n[0] * 0.9, e.n[1], e.n[2]).normalize());
  onSurf(root, flat(0.24, 0.05, 0.16, 1), P(0xff86c0), BC, BR, [sd * 0.85, -0.12, -0.9], -0.01);
});
// a wide happy grin: a dark line over the jaw that curls up at the corners, with little fangs
const onBody = (x, y, out) => [x, y, BC[2] - BR[2] * Math.sqrt(Math.max(0, 1 - (x / BR[0]) ** 2 - ((y - BC[1]) / BR[1]) ** 2)) - (out || 0)];
const grinPts = [];
for (let i = 0; i <= 10; i++) { const t = -1 + i / 5; grinPts.push(onBody(t * 0.95, 2.86 + 0.34 * t * t * t * t, 0.04)); }
chain(root, grinPts, 0.09, 0.09, MOUTH, 5);
[-1, 1].forEach((sd) => spike(root, onBody(sd * 0.32, 2.88, -0.02), [0, -1, -0.3], 0.26, 0.09, TOOTH, 4));
// ---- JAW (chomps): a chunky underbite with little up-teeth
const jaw = joint('Jaw', [0, 2.75, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const JC = [0, 2.3, -1.12], JR = [1.08, 0.42, 0.74];
put(jaw, blob(JR[0], JR[1], JR[2], 2), BELLY2, JC);
const lip = new T.TorusGeometry(1.0, 0.08, 4, 16, Math.PI); lip.rotateX(Math.PI / 2); lip.scale(1, 1, 0.68); lip.rotateY(Math.PI);
put(jaw, lip, GOLD, [0, 2.6, -1.1]);
[-0.55, -0.3, 0.3, 0.55].forEach((x, i) => {
  const zz = -1.1 - 0.68 * Math.sqrt(Math.max(0, 1 - x * x));
  spike(jaw, [x, 2.62, zz + 0.06], [x * 0.25, 1, -0.15], i % 3 === 0 ? 0.42 : 0.3, 0.1, TOOTH, 4);
});
// ---- THE LANTERN (sways): curly stalk from the forehead, a jewel bulb in a gold cage
const lure = joint('Lure', [0, 4.95, -0.7], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.6 });
const stalk = curvePts([[0, 4.95, -0.7], [0, 5.75, -0.85], [0, 6.3, -1.45], [0, 6.25, -2.15], [0, 5.85, -2.5]], 10);
chain(lure, stalk, 0.13, 0.08, BLU2, 6);
for (let i = 2; i < stalk.length - 1; i += 3) {
  const r = new T.TorusGeometry(0.13, 0.04, 4, 8); r.rotateX(Math.PI / 2);
  put(lure, r, GOLD, stalk[i]);
}
const LB = [0, 5.25, -2.5];
put(lure, blob(0.46, 0.42, 0.46, 1), GL, LB); // the glowing glass
put(lure, ball(0.2, 1), G(0xffffff), [LB[0], LB[1] + 0.05, LB[2] - 0.36]);
put(lure, new T.CylinderGeometry(0.28, 0.44, 0.2, 8), BLU2, [LB[0], LB[1] + 0.45, LB[2]]);
put(lure, new T.CylinderGeometry(0.44, 0.3, 0.18, 8), BLU2, [LB[0], LB[1] - 0.44, LB[2]]);
put(lure, cone(0.2, 0.3, 6), GOLD, [LB[0], LB[1] + 0.66, LB[2]]);
[0.34, -0.34].forEach((dy) => { const r = new T.TorusGeometry(0.43, 0.04, 3, 14); r.rotateX(Math.PI / 2); put(lure, r, GOLD, [LB[0], LB[1] + dy, LB[2]]); });
for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; limb(lure, [LB[0] + Math.cos(a) * 0.45, LB[1] - 0.34, LB[2] + Math.sin(a) * 0.45], [LB[0] + Math.cos(a) * 0.45, LB[1] + 0.34, LB[2] + Math.sin(a) * 0.45], 0.035, 0.035, GOLD2, 4); }
spike(lure, [LB[0], LB[1] - 0.52, LB[2]], [0, -1, 0], 0.26, 0.1, GOLD, 6);
// ---- GOLD CREST: a crown of spines down the back with glowing tips + webbing
for (let k = 0; k < 5; k++) {
  const d = [0, 1, -0.05 + k * 0.32];
  const b = surf(BC, BR, d, -0.1);
  const L = 1.05 - Math.abs(k - 1.5) * 0.15;
  const dir = [0, 1, 0.35 + k * 0.12];
  spike(root, b.p, dir, L, 0.12, GOLD, 5);
  const D = V(...dir).normalize();
  put(root, ball(0.11, 1), k % 2 ? GL : GPK, [b.p[0] + D.x * L, b.p[1] + D.y * L, b.p[2] + D.z * L]);
  const w = put(root, blob(0.06, L * 0.42, 0.22, 1), FIN, [b.p[0] + D.x * L * 0.4, b.p[1] + D.y * L * 0.4, b.p[2] + D.z * L * 0.4 + 0.15]);
  w.quaternion.setFromUnitVectors(V(0, 1, 0), D);
}
// ---- SIDE FINS (flap) - frilly fans
[-1, 1].forEach((sd) => {
  const fb = surf(BC, BR, [sd * 1, -0.1, 0.1], -0.15).p;
  const f = joint(sd < 0 ? 'FinN' : 'FinP', fb, { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 4, phase: sd });
  put(f, ball(0.22, 1), GOLD, fb);
  fan(f, fb, [[sd, 0.5, 0.5], [sd, 0.15, 0.75], [sd, -0.2, 0.85], [sd, -0.55, 0.75]], 1.15, 0.22, FIN, GL);
  // little belly fins
  const pb = surf(BC, BR, [sd * 0.5, -1, 0.15], -0.1).p;
  fan(root, pb, [[sd * 0.5, -1, 0.3], [sd * 0.7, -0.7, 0.6]], 0.6, 0.14, FIN, GPK);
});
// ---- TAIL (swishes): a big fan of rays with glowing tips
const tb = [0, 3.55, 1.85];
const tail = joint('Tail', tb, { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 3.2 });
limb(tail, [0, 3.55, 1.6], [0, 3.55, 2.3], 0.62, 0.38, BLU, 8);
put(tail, ball(0.4, 1), BLU2, [0, 3.55, 2.3]);
fan(tail, [0, 3.55, 2.35], [[0, 1, 0.55], [0, 0.6, 1], [0, 0.2, 1], [0, -0.2, 1], [0, -0.6, 1], [0, -1, 0.55]], 1.6, 0.3, FIN, GL);
// ---- ITS OWN TRICKS
act('Lure Flash', 2.0, [
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Lure', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'FinN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 5, t0: 0, t1: 2.0 },
  { p: 'FinP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'wave', f: 5, t0: 0, t1: 2.0 },
]);
act('Bubble Spin', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.8 },
  { p: 'Lure', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.6 },
]);
act('Big Chomp', 1.4, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'wave', f: 2.2, t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'wave', f: 2.2, t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Deep Dive', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 1.1 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 1.0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 1.0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 4, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
