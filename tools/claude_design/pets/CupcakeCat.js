// META {"name":"Cupcake Cat","rarity":"Legendary","egg":"Candy","anim":"Cat","accent":"#ff7ad9","bg":"#2a1626","cam":[0,3.6,12.5],"look":[0,2.4,0]}
// ==== MODEL START
// CUPCAKE CAT: a chubby caramel kitty baked into a pleated cupcake wrapper with gold trim and candy jewels,
// its back a big strawberry frosting swirl, wearing a frosting-swirl hat with a gold tiara and a glowing cherry,
// glowing sprinkles everywhere, a candy bead collar with a glowing bell, a candy-cane tail with a glowing heart tip.
const FUR = S(0xf0a86e), FUR2 = S(0xd4844a), CRM = S(0xfff0de), PINK = S(0xff8fc8), PINK2 = S(0xf06bb0);
const WRAP = S(0x46c3e8), WRAP2 = S(0x2a9ccc), CAKE = S(0x9a5a34), GOLD = S(0xffc83d), GOLD2 = S(0xe0a020);
const CANE = S(0xff4f7a), WHITE = S(0xfff7f2);
const SPR = [G(0xff5ad1), G(0x6af2ff), G(0xfff15a), G(0x8dff6a), G(0xb07bff)];
// ---- THE CUPCAKE BODY: pleated wrapper (wider at the top), a cake rim, then the frosting swirl
const WC = [0, 1.3, 0.15];
const wrap = new T.CylinderGeometry(1.55, 1.2, 1.3, 16, 1);
wrap.scale(1, 1, 1.12);
put(root, wrap, WRAP, WC);
for (let k = 0; k < 16; k++) { // pleats: raised ridges all round
  const a = (k / 16) * Math.PI * 2 + Math.PI / 16;
  const c = Math.cos(a), s = Math.sin(a);
  limb(root, [c * 1.22, 0.66, WC[2] + s * 1.22 * 1.12], [c * 1.57, 1.94, WC[2] + s * 1.57 * 1.12], 0.07, 0.08, WRAP2, 4);
}
// gold trim rings + candy jewels round the wrapper
const rim = new T.TorusGeometry(1.58, 0.1, 5, 24); rim.rotateX(Math.PI / 2); rim.scale(1, 1, 1.12);
put(root, rim, GOLD, [0, 1.96, WC[2]]);
const rim2 = new T.TorusGeometry(1.22, 0.08, 5, 24); rim2.rotateX(Math.PI / 2); rim2.scale(1, 1, 1.12);
put(root, rim2, GOLD2, [0, 0.66, WC[2]]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const c = Math.cos(a), s = Math.sin(a);
  const m = put(root, blob(0.15, 0.15, 0.08, 1), SPR[k % 5], [c * 1.43, 1.42, WC[2] + s * 1.43 * 1.12]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(c, -0.2, s * 1.12).normalize());
}
// cake top peeking over the rim
put(root, blob(1.55, 0.42, 1.72, 1), CAKE, [0, 2.05, WC[2]]);
// frosting swirl: stacked squashed rings shrinking upward (over the back), with drips over the rim
[[1.5, 1.66, 2.3, 0.42], [1.22, 1.38, 2.72, 0.38], [0.92, 1.05, 3.1, 0.34], [0.6, 0.7, 3.42, 0.3]].forEach(([rx, rz, y, t], i) => {
  put(root, blob(rx, t, rz, 2), i % 2 ? PINK2 : PINK, [0, y, WC[2] + 0.25 + i * 0.12]);
});
put(root, cone(0.32, 0.55, 6), PINK, [0, 3.78, WC[2] + 0.75], [-0.35, 0, 0]);
[[1.3, 0.5], [0.4, 1.0], [-0.5, 1.15], [-1.25, 0.6], [1.0, 1.25], [-1.05, 1.3], [1.45, -0.3], [-1.45, -0.25]].forEach(([x, z]) => {
  const dx = x, dz = z;
  put(root, blob(0.24, 0.4, 0.24, 1), PINK, [dx * 1.02, 1.98, WC[2] + dz * 1.25]);
  put(root, ball(0.2, 1), PINK, [dx * 1.04, 1.72, WC[2] + dz * 1.27]);
});
// glowing sprinkles scattered over the frosting (deterministic)
sphereDirs(46).forEach((d, i) => {
  if (d[1] < 0.15) return;
  const p = [d[0] * 1.42, 2.25 + d[1] * 1.45, WC[2] + 0.3 + d[2] * 1.5];
  if (p[2] < -0.35 && p[1] > 2.4) return; // (not under the head)
  const m = put(root, box(0.07, 0.07, 0.24), SPR[i % 5], p);
  m.rotation.set(i * 0.7, i * 1.3, i * 0.4);
});
// (local helper: a point ON an ellipsoid surface in direction d, plus its outward normal)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out) => { // a flat thing lying on the surface (its local Y = the normal)
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  return m;
};
// ---- HEAD (nods + tilts): a big round kitty head sitting on the front of the cupcake
const head = joint('Head', [0, 2.6, -0.85], { type: 'move', axis: [0, 0, 1], amp: 0.07, speed: 1.7 });
const HC = [0, 3.45, -0.95], HR = [1.45, 1.22, 1.18];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
// muzzle + chin (cream), nose, "w" mouth
const MZ = surf(HC, HR, [0, -0.5, -1], -0.3).p, MR = [0.82, 0.5, 0.45];
put(head, blob(MR[0], MR[1], MR[2], 2), CRM, MZ);
const nose = surf(MZ, MR, [0, 0.55, -1], -0.03);
put(head, blob(0.16, 0.11, 0.1, 1), P(0xff5f92), nose.p);
put(head, ball(0.045, 1), P(0xffffff), [nose.p[0] + 0.05, nose.p[1] + 0.05, nose.p[2] - 0.08]);
[-1, 1].forEach((sd) => {
  // a snarl: the mouth corners turn DOWN, a little fang pokes out each side (Legendary: never a smile)
  const w = new T.TorusGeometry(0.1, 0.03, 4, 8, Math.PI);
  const m = surf(MZ, MR, [sd * 0.22, 0.0, -1], -0.01);
  put(head, w, P(0x3a0f1a), m.p);
  spike(head, [m.p[0] - sd * 0.04, m.p[1] - 0.02, m.p[2] - 0.02], [0, -1, -0.2], 0.16, 0.045, P(0xfff6ee), 4);
});
[-1, 1].forEach((sd) => {
  const e = surf(HC, HR, [sd * 0.45, 0.2, -1], -0.06);
  styledEye('cat', head, e.p, [e.n[0] * 0.8, e.n[1], e.n[2]], 0.42, 0xff4fa8, S(0x5a2a1a));
  // whiskers
  const wb = surf(MZ, MR, [sd * 0.8, 0.1, -0.6], -0.05).p;
  [0.08, -0.08].forEach((dy) => limb(head, wb, [wb[0] + sd * 0.85, wb[1] + dy * 2.5 + 0.05, wb[2] + 0.12], 0.025, 0.018, P(0x7a4a3a), 4));
  // ears with pink insides, poking out from under the frosting hat
  const eb = surf(HC, HR, [sd * 0.82, 0.55, -0.12], -0.12);
  const ed = V(sd * 0.55, 1, 0.05).normalize();
  spike(head, eb.p, [ed.x, ed.y, ed.z], 1.0, 0.44, FUR, 5);
  spike(head, [eb.p[0] - sd * 0.02, eb.p[1] + 0.06, eb.p[2] - 0.14], [ed.x, ed.y, ed.z], 0.74, 0.26, P(0xffa3c4), 5);
  // tabby stripes on the cheeks
  [0, 1].forEach((j) => onSurf(head, flat(0.3, 0.05, 0.08, 1), FUR2, HC, HR, [sd * 1, 0.05 + j * 0.22, -0.35], -0.02));
});
// FROSTING HAT: a cream rim, a strawberry swirl, glowing sprinkles, a glowing cherry on top
put(head, blob(1.32, 0.3, 1.22, 2), CRM, [0, 4.36, -0.88], [0.12, 0, 0]);
[[1.18, 0.34, 1.08, 4.62, 0.05], [0.9, 0.32, 0.84, 4.94, -0.07], [0.62, 0.3, 0.58, 5.22, 0.06], [0.34, 0.26, 0.32, 5.46, -0.02]].forEach(([rx, ry, rz, y, x], i) => {
  put(head, blob(rx, ry, rz, 2), i % 2 ? PINK2 : PINK, [x, y, -0.84 + i * 0.03], [0.1, 0, 0]);
  const n = 7 - i;
  for (let k = 0; k < n; k++) { // sprinkles round each layer
    const a = (k / n) * Math.PI * 2 + i * 0.6;
    const m = put(head, box(0.06, 0.06, 0.2), SPR[(k + i) % 5], [x + Math.cos(a) * rx * 0.86, y + ry * 0.45, -0.84 + i * 0.03 + Math.sin(a) * rz * 0.86]);
    m.rotation.set(0.3 + k, a, 0.5 * k);
  }
});
put(head, cone(0.2, 0.42, 6), PINK, [0.02, 5.75, -0.8], [-0.4, 0, 0.2]);
put(head, ball(0.32, 1), G(0xff2a55), [-0.2, 5.68, -1.08]);
put(head, ball(0.08, 1), G(0xffffff), [-0.3, 5.82, -1.32]);
limb(head, [-0.2, 5.95, -1.08], [-0.05, 6.4, -0.95], 0.04, 0.03, S(0x5b8a2a), 4);
// tiny gold tiara on the hat rim with a glowing heart jewel
for (let k = -2; k <= 2; k++) {
  const a = k * 0.32;
  const b = [Math.sin(a) * 1.22, 4.45 + 0.0, -0.88 - Math.cos(a) * 1.12];
  spike(head, b, [Math.sin(a) * 0.3, 1, -Math.cos(a) * 0.35], 0.42 - Math.abs(k) * 0.08, 0.12, GOLD, 5);
  put(head, ball(0.08, 1), SPR[(k + 5) % 5], [b[0] + Math.sin(a) * 0.12, b[1] + 0.4 - Math.abs(k) * 0.08, b[2] - Math.cos(a) * 0.14]);
}
const band = new T.TorusGeometry(1.0, 0.07, 4, 16, Math.PI * 0.75); band.rotateX(Math.PI / 2); band.rotateY(Math.PI * 0.375 + Math.PI / 2 - Math.PI);
band.scale(1.22, 1, 1.12);
put(head, band, GOLD2, [0, 4.42, -0.88]);
const heart = put(head, blob(0.22, 0.22, 0.1, 1), G(0xff3d8a), [0, 4.4, -2.12]);
// COLLAR with a glowing gold bell
for (let k = -4; k <= 4; k++) { // a beaded candy collar under the chin
  const a = k * 0.32;
  put(root, ball(0.15, 1), k % 2 ? WHITE : CANE, [Math.sin(a) * 1.0, 2.2 + Math.abs(k) * 0.05, -1.05 - Math.cos(a) * 0.85]);
}
put(root, ball(0.26, 1), G(0xffe066), [0, 1.95, -2.02]);
put(root, box(0.34, 0.05, 0.07), GOLD2, [0, 1.93, -2.27]);
// ---- LEGS: chunky paws poking out under the wrapper
[[-0.5, 'F'], [0.85, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.72;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.85, z], { type: 'leg', phase: sd });
    limb(L, [x, 0.9, z], [x * 1.05, 0.25, z], 0.3, 0.27, FUR, 7);
    put(L, blob(0.34, 0.22, 0.42, 1), FUR, [x * 1.05, 0.2, z - 0.1]);
    [-1, 0, 1].forEach((t) => put(L, ball(0.09, 1), P(0xffa3c4), [x * 1.05 + t * 0.13, 0.12, z - 0.48]));
  });
});
// ---- TAIL: candy-cane striped, curls up, glowing heart tip
const tail = joint('Tail', [0, 1.6, 1.55], { type: 'move', axis: [0, 1, 0], amp: 0.4, speed: 3.0 });
const tp = curvePts([[0, 1.5, 1.55], [0, 1.6, 2.25], [0, 2.4, 2.65], [0, 3.25, 2.5], [0, 3.6, 2.05]], 10);
for (let i = 0; i < tp.length - 1; i++) limb(tail, tp[i], tp[i + 1], 0.24 - i * 0.012, 0.23 - i * 0.012, i % 2 ? WHITE : CANE, 7);
for (let i = 1; i < tp.length - 1; i++) put(tail, ball(0.235 - i * 0.012, 1), i % 2 ? CANE : WHITE, tp[i]);
const tip = tp[tp.length - 1];
[-1, 1].forEach((sd) => put(tail, ball(0.2, 1), G(0xff3d8a), [tip[0] + sd * 0.14, tip[1] + 0.12, tip[2]]));
put(tail, cone(0.27, 0.36, 6), G(0xff3d8a), [tip[0], tip[1] - 0.12, tip[2]], [Math.PI, 0, 0]);
// ---- ITS OWN TRICKS
act('Sprinkle Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 4.5, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 4.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.8 },
]);
act('Cherry Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.4 },
]);
act('Cupcake Twirl', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0, t1: 1.5 },
]);
act('Paw Wave', 1.9, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0.05, t1: 1.85 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 3, t0: 0.4, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.22, c: 'hold', t0: 0.1, t1: 1.8 },
]);
// ==== MODEL END
