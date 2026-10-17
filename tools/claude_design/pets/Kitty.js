// META {"name":"Kitty","rarity":"Uncommon","egg":"Meadow","anim":"Cat","accent":"#ffe34d","bg":"#1c2418","cam":[0,3.0,11],"look":[0,2.0,0]}
// ==== MODEL START
// KITTY: a sleek peach-orange tabby with dark-orange stripes over its back and forehead, a cream chest + muzzle,
// big pointy ears with pink insides, a pink "w" mouth and whiskers, a pink daisy tucked behind one ear, a pink
// collar with a little glowing golden bell, slim legs with cream paws and a long striped tail curled up high.
const OR = S(0xf3a15a), OR2 = S(0xd9803c), STR = S(0xbd5e22), CRM = S(0xfcebd6), CRM2 = S(0xf0d5b4);
const PINK = S(0xff8fb8), PINK2 = S(0xe86a9a), BELL = G(0xffe34d);
// (a point ON an ellipsoid surface in direction d + its outward normal; and a flat thing lying on it)
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out, spin) => {
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  if (spin) m.rotateY(spin);
  return m;
};
// BODY: longer + lower than a pup, cream chest + belly
const BC = [0, 1.65, 0.3], BR = [0.95, 0.85, 1.55];
put(root, blob(BR[0], BR[1], BR[2], 2), OR, BC);
put(root, blob(0.68, 0.7, 0.45, 1), CRM, [0, 1.62, -0.95]);
put(root, blob(0.72, 0.42, 1.2, 1), CRM, [0, 1.08, 0.3]);
// tabby stripes: flat dark bands across the back
[-0.45, 0.05, 0.55, 1.0].forEach((z, i) => {
  const k = Math.sqrt(1 - Math.pow((z - BC[2]) / BR[2], 2));
  const arc = new T.TorusGeometry(1, 0.075, 4, 12, Math.PI * 0.62);
  arc.rotateZ(Math.PI * 0.19);
  arc.scale(BR[0] * k * 1.01, BR[1] * k * 1.01, 1);
  put(root, arc, STR, [0, BC[1], z]);
});
// COLLAR + glowing bell
const cb = new T.TorusGeometry(0.66, 0.1, 5, 18);
const cm = put(root, cb, PINK, [0, 2.2, -0.95]);
cm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.8, -0.6).normalize());
put(root, ball(0.17, 1), BELL, [0, 1.86, -1.5]);
put(root, box(0.22, 0.04, 0.05), P(0x8a6a10), [0, 1.82, -1.66]);
// HEAD (tilts): a wide round kitty head
const head = joint('Head', [0, 2.4, -1.1], { type: 'move', axis: [0, 0, 1], amp: 0.09, speed: 1.4 });
const HC = [0, 3.05, -1.3], HR = [1.12, 0.92, 0.92];
put(head, blob(HR[0], HR[1], HR[2], 2), OR, HC);
[-1, 1].forEach((sd) => put(head, blob(0.45, 0.38, 0.5, 1), OR, [sd * 0.82, 2.8, -1.4])); // fluffy cheeks
// forehead stripes (three little bars)
[-0.26, 0, 0.26].forEach((x, i) => onSurf(head, flat(0.08, 0.08, i === 1 ? 0.24 : 0.18, 1), STR, HC, HR, [x, 0.8, -0.6], -0.04));
// muzzle, nose, w mouth, whiskers
put(head, blob(0.36, 0.26, 0.24, 1), CRM, [-0.2, 2.72, -2.07]);
put(head, blob(0.36, 0.26, 0.24, 1), CRM, [0.2, 2.72, -2.07]);
put(head, blob(0.3, 0.2, 0.2, 1), CRM, [0, 2.55, -1.98]);
put(head, blob(0.13, 0.09, 0.08, 1), P(0xff6f9a), [0, 2.9, -2.24]);
[-1, 1].forEach((sd) => {
  const w = new T.TorusGeometry(0.09, 0.025, 4, 8, Math.PI);
  w.rotateZ(Math.PI);
  put(head, w, P(0x5a2a22), [sd * 0.09, 2.74, -2.3]);
  [-0.05, 0.07].forEach((dy) => limb(head, [sd * 0.45, 2.75 + dy, -2.12], [sd * 1.15, 2.78 + dy * 2.5, -1.95], 0.018, 0.012, P(0x5a2a22), 4));
  eye(head, [sd * 0.44, 3.15, -2.0], [sd * 0.35, 0.05, -1], 0.3, 0x2f6a3a);
  const ck = put(head, flat(0.16, 0.05, 0.11, 1), P(0xff9fb8), [sd * 0.75, 2.85, -1.88]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // pointy ears
  const eb = [sd * 0.62, 3.65, -1.25], ed = V(sd * 0.45, 1, 0.05).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 0.85, 0.42, OR, 4);
  spike(head, [eb[0], eb[1] + 0.02, eb[2] - 0.14], [ed.x, ed.y, ed.z], 0.62, 0.26, PINK, 4);
});
// a pink daisy behind its left ear
const DZ = [0.98, 3.65, -1.0];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  put(head, flat(0.15, 0.05, 0.08, 1), PINK, [DZ[0] + Math.cos(a) * 0.17 * 0.6, DZ[1] + Math.sin(a) * 0.17, DZ[2] - 0.02], [Math.PI / 2, 0, a]);
}
put(head, ball(0.08, 1), S(0xffd34d), [DZ[0], DZ[1], DZ[2] - 0.08]);
// LEGS: slim, cream paws
[[-0.8, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.52;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.2, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.35, z], [x, 0.36, z], 0.31, 0.26, fb === 'F' ? OR : OR2, 7);
    put(L, blob(0.33, 0.22, 0.4, 1), CRM2, [x, 0.22, z - 0.1]);
  });
});
// TAIL (sways): long, curled up into a hook, striped, cream tip
const tail = joint('Tail', [0, 2.0, 1.75], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = curvePts([[0, 2.0, 1.75], [0, 2.4, 2.35], [0, 3.3, 2.55], [0, 4.0, 2.3], [0, 4.1, 1.9]], 9);
chain(tail, tp, 0.22, 0.17, OR, 6);
[2, 4, 6].forEach((i) => put(tail, blob(0.24, 0.24, 0.24, 1), STR, tp[i]).scale.set(1, 0.4, 1));
put(tail, ball(0.2, 1), CRM, tp[tp.length - 1]);
// ---- ITS OWN TRICKS
act('Big Stretch', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Paw Swat', 1.4, [
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.5, t1: 0.95 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Pounce', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.6, t1: 1.3 },
]);
act('Happy Purr', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 9, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
