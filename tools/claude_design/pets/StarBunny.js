// META {"name":"Star Bunny","rarity":"Rare","egg":"Cosmic","anim":"Bunny","accent":"#ffe46a","bg":"#120e2a","cam":[0,3.2,11.5],"look":[0,1.9,0]}
// ==== MODEL START
// STAR BUNNY (Rare, Cosmic): a chubby midnight-violet LOP bunny lying in a cosy loaf, its long floppy ears hanging
// down its cheeks, each ending in a glowing gold STAR. A glowing crescent moon on its forehead, lavender muzzle and
// belly, a sprinkle of pale constellation freckles over its back, and a tiny ringed planet for a tail.
const FUR = S(0x5a46b8), FUR2 = S(0x41318f), LAV = S(0xc3b4ff), LAV2 = S(0xa896f0), PINK = P(0xff9fc8);
const PLAN = S(0xf2a54a), PLAN2 = S(0xd9822e), RING = S(0xffd88a), DOT = P(0xfff3c4);
const STAR = G(0xffe46a), MOON = G(0x8ff3ff);
const starGeo = (r, d) => {
  const sh = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r;
    if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
// a point ON an ellipsoid (centre C, radii R) in direction d, and its outward normal
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
// BODY: a round loaf, lavender belly
const BC = [0, 1.3, 0.4], BR = [1.4, 1.1, 1.65];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.05, 0.5, 1.3, 1), LAV2, [0, 0.55, 0.2]);
put(root, blob(0.85, 0.75, 0.45, 2), LAV, [0, 1.25, -1.0]);
// constellation freckles over the back
[[0.35, 0.9, -0.1], [-0.3, 0.92, 0.3], [0.15, 0.8, 0.75], [-0.55, 0.7, -0.35], [0.62, 0.62, 0.45], [-0.2, 0.75, 1.0]].forEach((d, i) => {
  const s = surf(BC, BR, d, 0.0);
  const m = put(root, flat(i % 2 ? 0.09 : 0.12, 0.04, i % 2 ? 0.09 : 0.12, 1), DOT, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
});
// TAIL: a tiny ringed planet that slowly turns
const tail = joint('Tail', [0, 1.45, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
put(tail, ball(0.42, 1), PLAN, [0, 1.5, 2.3]);
put(tail, flat(0.3, 0.06, 0.3, 1), PLAN2, [0, 1.84, 2.28]);
const pr = new T.TorusGeometry(0.66, 0.06, 4, 18);
pr.rotateX(Math.PI / 2);
put(tail, pr, RING, [0, 1.5, 2.3], [0.35, 0, 0.25]);
// LEGS: tucked front paws + big flat hind feet sticking out at the sides
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.6, 0.6, -0.9], { type: 'leg', phase: sd });
  put(F, blob(0.32, 0.26, 0.48, 1), FUR, [sd * 0.62, 0.28, -1.2]);
  put(F, blob(0.28, 0.14, 0.24, 1), LAV, [sd * 0.62, 0.14, -1.55]);
  [-1, 0, 1].forEach((t) => put(F, ball(0.07, 1), PINK, [sd * 0.62 + t * 0.12, 0.1, -1.76]));
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.0, 0.8, 0.8], { type: 'leg', phase: -sd });
  put(B, blob(0.55, 0.5, 0.75, 1), FUR, [sd * 1.08, 0.72, 0.85]);
  put(B, blob(0.34, 0.18, 0.78, 1), FUR2, [sd * 1.2, 0.18, 0.35]);
  put(B, blob(0.28, 0.12, 0.3, 1), LAV, [sd * 1.2, 0.13, -0.25]);
});
// HEAD (tilts)
const head = joint('Head', [0, 1.9, -0.9], { type: 'move', axis: [0, 0, 1], amp: 0.09, speed: 1.5 });
const HC = [0, 2.55, -1.45], HR = [1.28, 1.1, 1.05];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
put(head, blob(0.6, 0.4, 0.4, 2), LAV, [0, 2.15, -2.22]);
[-1, 1].forEach((sd) => put(head, blob(0.3, 0.26, 0.26, 1), LAV, [sd * 0.24, 2.12, -2.42]));
put(head, blob(0.15, 0.11, 0.08, 1), P(0xff7ac0), [0, 2.36, -2.6]);
put(head, ball(0.04, 1), P(0xffffff), [0.05, 2.41, -2.67]);
const smile = new T.TorusGeometry(0.1, 0.025, 4, 8, Math.PI);
smile.rotateZ(Math.PI);
[-1, 1].forEach((sd) => put(head, smile, P(0x2a1a4a), [sd * 0.1, 2.08, -2.64]));
[-1, 1].forEach((sd) => {
  const e = surf(HC, HR, [sd * 0.42, 0.2, -1], -0.06);
  eye(head, e.p, [e.n[0] * 0.8, e.n[1], e.n[2]], 0.36, 0x2a1a5a);
  const ck = put(head, flat(0.19, 0.05, 0.14, 1), P(0xff8fd0), [sd * 0.82, 2.18, -2.08]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
});
// the glowing crescent moon on its forehead
{
  const s = surf(HC, HR, [0, 0.72, -0.7], -0.02);
  const cr = new T.TorusGeometry(0.24, 0.07, 4, 12, Math.PI * 1.15);
  const m = put(head, cr, MOON, s.p);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n));
  m.rotateZ(-Math.PI * 0.08);
}
// LOP EARS: up off the crown then flopping down past the cheeks, a glowing star on each tip (they swing)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.75, 3.45, -1.25], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 2.0, phase: sd });
  // the ear: a long flat slab over the crown, then a long hanging lop past the cheek
  put(e, blob(0.66, 0.26, 0.46, 1), FUR, [sd * 1.08, 3.62, -1.2], [0, 0, -sd * 0.12]);
  put(e, blob(0.3, 0.32, 0.47, 1), FUR, [sd * 1.55, 3.4, -1.2], [0, 0, sd * 0.6]);
  put(e, blob(0.27, 1.02, 0.5, 1), FUR2, [sd * 1.66, 2.5, -1.2], [0, 0, sd * 0.06]);
  put(e, blob(0.1, 0.82, 0.36, 1), P(0xb48aff), [sd * 1.42, 2.42, -1.2], [0, 0, sd * 0.06]);
  const st = put(e, starGeo(0.42, 0.14), STAR, [sd * 1.72, 1.45, -1.45]);
  st.quaternion.setFromUnitVectors(V(0, 0, 1), V(sd * 0.55, 0, -1).normalize());
});
// ---- ITS OWN TRICKS
act('Star Hop', 1.5, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.05, t1: 1.3 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'bump', t0: 0.1, t1: 1.3 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'bump', t0: 0.1, t1: 1.3 },
]);
act('Moon Nod', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.8, t1: 1.8 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 1.8 },
]);
act('Ear Twirl', 1.6, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Sleepy Loaf', 2.4, [
  { p: 'body', k: 'lift', a: -0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.06, c: 'wave', f: 1, t0: 0.4, t1: 2.2 },
]);
// ==== MODEL END
