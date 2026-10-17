// META {"name":"Ember Salamander","rarity":"Rare","egg":"Volcano","anim":"Fox","accent":"#ff8a1f","bg":"#2a1612","cam":[0,3.2,11],"look":[0,1.5,0.4]}
// ==== MODEL START
// EMBER SALAMANDER: a chubby charcoal-violet salamander with a big round head and a wide happy smile, huge
// ember eyes, a warm orange belly, glowing lava spots all over, sprawled clawed legs, and little living flames
// burning on its back and on the tip of its curly tail.
const CHAR = S(0x3c3656), CHAR2 = S(0x2c2742), CHAR3 = S(0x4d4670), BELLY = S(0xe07a3a), CLAW = S(0x6a4a5e);
const SPOT = G(0xff8a1f), FL1 = G(0xff6a12), FL2 = G(0xffd23a);
const onSurf = (c, r, d) => { // point + normal on an ellipsoid (centre c, radii r) in direction d
  const u = V(d[0], d[1], d[2]).normalize();
  return [[c[0] + u.x * r[0], c[1] + u.y * r[1], c[2] + u.z * r[2]], V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize()];
};
const spot = (parent, c, r, d, s) => {
  const [p, n] = onSurf(c, r, d);
  const m = put(parent, flat(s, 0.06, s * 0.8, 1), SPOT, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), n);
};
const flame = (parent, at, s, lean) => { // a little living flame: orange outer, yellow heart
  put(parent, blob(0.3 * s, 0.32 * s, 0.3 * s, 1), FL1, at);
  spike(parent, [at[0], at[1] + 0.1 * s, at[2]], [0, 1, lean], 0.85 * s, 0.27 * s, FL1, 6);
  spike(parent, [at[0] + 0.15 * s, at[1], at[2] + 0.05 * s], [0.6, 1, lean], 0.5 * s, 0.15 * s, FL1, 5);
  spike(parent, [at[0] - 0.15 * s, at[1], at[2] - 0.02 * s], [-0.6, 1, lean], 0.45 * s, 0.14 * s, FL1, 5);
  put(parent, blob(0.2 * s, 0.22 * s, 0.2 * s, 1), FL2, [at[0], at[1] + 0.05 * s, at[2] - 0.12 * s]);
  spike(parent, [at[0], at[1] + 0.12 * s, at[2] - 0.12 * s], [0, 1, lean], 0.5 * s, 0.17 * s, FL2, 5);
};
// BODY
const BC = [0, 1.38, 0.35], BR = [1.12, 0.86, 1.55];
put(root, blob(BR[0], BR[1], BR[2], 2), CHAR, BC);
put(root, blob(0.92, 0.45, 1.3, 1), BELLY, [0, 0.95, 0.3]);
[[0.6, 0.6, -0.3, 0.26], [-0.55, 0.65, 0.15, 0.22], [0.5, 0.7, 0.6, 0.2], [-0.6, 0.55, 0.85, 0.24], [0.15, 0.95, 0.2, 0.18], [0.75, 0.3, 0.35, 0.2], [-0.8, 0.3, -0.3, 0.2], [-0.15, 0.9, -0.55, 0.16]]
  .forEach(([x, y, z, s]) => spot(root, BC, BR, [x, y, z], s));
flame(root, [0, 2.12, 1.05], 1.25, 0.35);
// HEAD (nods)
const head = joint('Head', [0, 1.55, -1.0], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.2 });
const HC = [0, 1.85, -1.75], HR = [1.32, 1.05, 1.1];
put(head, blob(HR[0], HR[1], HR[2], 2), CHAR, HC);
put(head, blob(1.0, 0.4, 0.66, 1), BELLY, [0, 1.12, -1.85]); // orange chin
[[0.25, 0.9, -0.1, 0.25], [-0.35, 0.85, 0.2, 0.18], [0.45, 0.75, 0.35, 0.14], [-0.85, 0.5, 0.2, 0.17], [0.9, 0.45, 0.1, 0.15]].forEach(([x, y, z, s]) => spot(head, HC, HR, [x, y, z], s));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.55, 2.18, -2.68], [sd * 0.4, 0.3, -1], 0.44, 0x2a0a12);
  const ck = put(head, flat(0.2, 0.05, 0.14, 1), P(0xff7f8f), [sd * 0.98, 1.7, -2.45]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0, -1).normalize());
  put(head, ball(0.05, 1), P(0x1a1424), [sd * 0.18, 1.86, -2.84]);
});
// a wide happy smile hugging the face
const sm = [];
for (let k = 0; k <= 8; k++) {
  const t = -1 + k / 4, x = 0.62 * t, y = 1.55 + 0.2 * t * t;
  const q = 1 - (x / HR[0]) ** 2 - ((y - HC[1]) / HR[1]) ** 2;
  sm.push([x, y, HC[2] - HR[2] * Math.sqrt(Math.max(q, 0)) - 0.01]);
}
chain(head, sm, 0.04, 0.04, P(0x1a1424), 4);
// LEGS (sprawled, three-clawed feet)
[[-0.65, 'F'], [1.2, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const hip = [sd * 0.78, 1.2, z];
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), hip, { type: 'leg', phase: fb === 'F' ? sd : -sd });
    const knee = [sd * 1.5, 1.05, z];
    const foot = [sd * 1.75, 0.16, z - 0.1];
    put(L, blob(0.5, 0.36, 0.42, 1), CHAR, [sd * 1.1, 1.12, z], [0, 0, -sd * 0.3]);
    limb(L, knee, foot, 0.27, 0.2, CHAR2, 7);
    put(L, ball(0.27, 1), CHAR, knee);
    put(L, blob(0.32, 0.15, 0.3, 1), CHAR2, [foot[0], 0.15, foot[2] - 0.05]);
    [-1, 0, 1].forEach((c) => spike(L, [foot[0] + c * 0.15, 0.1, foot[2] - 0.25], [c * 0.6 + sd * 0.15, -0.15, -1], 0.3, 0.07, CLAW, 5));
    spot(L, knee, [0.27, 0.27, 0.27], [sd * 0.4, 1, 0], 0.11);
  });
});
// TAIL (swishes): thick, curling up, burning at the tip
const tail = joint('Tail', [0, 1.3, 1.8], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
const tp = curvePts([[0, 1.3, 1.6], [0, 1.1, 2.5], [0.15, 1.15, 3.3], [0.1, 1.55, 3.95], [0, 2.0, 4.1]], 10);
chain(tail, tp, 0.6, 0.18, CHAR, 7);
[2, 4, 6, 8].forEach((i, k) => {
  const r = 0.6 - (i / 10) * 0.42;
  spot(tail, tp[i], [r, r, r], [k % 2 ? 0.5 : -0.5, 1, 0], 0.12 + r * 0.12);
});
flame(tail, [0, 2.2, 4.1], 1.0, 0.2);
// ---- ITS OWN TRICKS
act('Flame Flare', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 5, t0: 0.4, t1: 1.7 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 2.0 },
]);
act('Tail Chase', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Lava Wiggle', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
]);
act('Pounce', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.35, t1: 1.05 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.35, t1: 1.2 },
]);
// ==== MODEL END
