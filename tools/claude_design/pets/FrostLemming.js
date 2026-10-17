// META {"name":"Frost Lemming","rarity":"Uncommon","egg":"Frozen","anim":"Rat","accent":"#8ff0ff","bg":"#141e2c","cam":[0,3.2,11],"look":[0,1.6,0]}
// ==== MODEL START
// FROST LEMMING: a low, perfectly round SNOWBALL of a lemming - frost-blue fluff with a chestnut stripe down its
// back and a chestnut cap, no neck at all, just a big shiny-eyed face on the front of the ball with a pink nose,
// rosy cheeks and two buck teeth. Spiky frosty fur tufts (icy-white tips) burst out of its cheeks, crown, shoulders
// and hips, it scurries on tiny chestnut paws, and its one glowing accent is its tail: a cluster of glowing icicles.
const FRO = S(0x9ccbf0), FRO2 = S(0x7eb2e2), FRO3 = S(0xb7dcf7), BRN = S(0x7a4a32), BRN2 = S(0x5e3624);
const MZL = S(0xe6e2f6), ICE = S(0xe2f4ff), PINK = P(0xff8fa8);
const ICY = G(0x8ff0ff);
// a frosty tuft: a little fan of fat spikes round dir, each with an icy tip
const tuft = (parent, at, dir, n, len, rad) => {
  const d = V(...dir).normalize();
  const side = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0).cross(d).normalize();
  const up = d.clone().cross(side).normalize();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.4;
    const dd = d.clone().add(side.clone().multiplyScalar(Math.cos(a) * 0.62)).add(up.clone().multiplyScalar(Math.sin(a) * 0.62)).normalize();
    const L = len * (k % 2 ? 0.85 : 1);
    spike(parent, at, [dd.x, dd.y, dd.z], L, rad, k % 2 ? FRO2 : FRO, 5);
    spike(parent, [at[0] + dd.x * L * 0.72, at[1] + dd.y * L * 0.72, at[2] + dd.z * L * 0.72], [dd.x, dd.y, dd.z], L * 0.38, rad * 0.42, ICE, 5);
  }
  spike(parent, at, [d.x, d.y, d.z], len * 1.15, rad * 0.9, FRO3, 5);
  spike(parent, [at[0] + d.x * len * 0.85, at[1] + d.y * len * 0.85, at[2] + d.z * len * 0.85], [d.x, d.y, d.z], len * 0.42, rad * 0.4, ICE, 5);
};
// ---- THE SNOWBALL BODY
const BC = [0, 1.5, 0.15], BR = [1.55, 1.42, 1.6];
put(root, blob(BR[0], BR[1], BR[2], 2), FRO, BC);
// fluffy lumps so it reads as packed snow-fluff, not a smooth ball
sphereDirs(34).forEach((d, i) => {
  if (d[1] < -0.3 || d[2] < -0.45 || Math.abs(d[0]) < 0.22) return; // (not on the face, belly or the stripe)
  const p = [BC[0] + d[0] * BR[0] * 0.93, BC[1] + d[1] * BR[1] * 0.93, BC[2] + d[2] * BR[2] * 0.93];
  tuft(root, p, [d[0], d[1] + 0.2, d[2] + 1.0], 4, 0.58 + (i % 3) * 0.06, 0.2);
});
// the chestnut back stripe, from the cap over the spine to the tail
curvePts([[0, 2.82, -0.5], [0, 2.92, 0.2], [0, 2.62, 1.05], [0, 2.0, 1.62]], 7).forEach((p, i) => {
  const m = put(root, blob(0.55 - i * 0.03, 0.12, 0.5, 1), i % 2 ? BRN2 : BRN, p);
  const n = V(p[0] - BC[0], (p[1] - BC[1]) / BR[1], (p[2] - BC[2]) / BR[2]).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), n);
});
// frosty tufts on the shoulders + hips
[-1, 1].forEach((sd) => {
  tuft(root, [sd * 1.35, 2.0, -0.25], [sd * 1, 0.5, 0.1], 4, 0.55, 0.17);
  tuft(root, [sd * 1.3, 1.75, 0.95], [sd * 1, 0.35, 0.55], 4, 0.5, 0.16);
});
// ---- HEAD (the front of the ball; nods): face, chestnut cap, cheek tufts
const head = joint('Head', [0, 1.6, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.4 });
const HC = [0, 1.65, -1.05];
put(head, blob(1.18, 1.05, 0.95, 2), FRO3, HC);
put(head, blob(0.4, 0.1, 0.62, 1), BRN, [0, 2.66, -1.1], [-0.3, 0, 0]); // chestnut cap (joins the stripe)
put(head, blob(0.55, 0.42, 0.4, 1), MZL, [0, 1.35, -1.85]); // muzzle
put(head, blob(0.15, 0.11, 0.1, 1), PINK, [0, 1.52, -2.24]); // nose
put(head, ball(0.04, 1), P(0xffffff), [0.04, 1.58, -2.33]);
const smile = new T.TorusGeometry(0.09, 0.026, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x5a3040), [0, 1.33, -2.22]);
[-1, 1].forEach((sd) => put(head, box(0.09, 0.15, 0.05), P(0xffffff), [sd * 0.05, 1.17, -2.17]));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.46, 1.92, -1.8], [sd * 0.35, 0.12, -1], 0.27, 0x15284a);
  const ck = put(head, flat(0.2, 0.05, 0.15, 1), PINK, [sd * 0.78, 1.45, -1.78]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.5, 0, -1).normalize());
  // tiny round ears tucked in the fluff
  put(head, blob(0.24, 0.22, 0.12, 1), BRN2, [sd * 0.78, 2.45, -0.95], [0, sd * 0.3, sd * 0.3]);
  put(head, blob(0.15, 0.13, 0.06, 1), PINK, [sd * 0.79, 2.44, -1.03], [0, sd * 0.3, sd * 0.3]);
  // frosty cheek tufts sticking out sideways
  tuft(head, [sd * 1.05, 1.45, -1.3], [sd * 1, -0.1, -0.35], 4, 0.5, 0.16);
  // whiskers (icy)
  [0.05, -0.07].forEach((dy) => limb(head, [sd * 0.38, 1.4 + dy, -2.12], [sd * 0.95, 1.48 + dy * 2.5, -2.22], 0.02, 0.015, P(0xcfe9ff), 4));
});
tuft(head, [0, 2.7, -1.25], [0, 1, -0.25], 5, 0.5, 0.15); // frosty crown tuft
// ---- ICICLE TAIL (flicks): a chestnut stub ending in a cluster of glowing icicles
const tail = joint('Tail', [0, 1.55, 1.65], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 3.0 });
put(tail, blob(0.3, 0.28, 0.3, 1), BRN, [0, 1.5, 1.82]);
[[0, -0.2, 1, 1.45, 0.22], [0.35, -0.4, 1, 1.0, 0.16], [-0.35, -0.4, 1, 1.0, 0.16], [0, 0.35, 1, 0.9, 0.15], [0.2, -0.9, 0.6, 0.8, 0.14], [-0.2, -0.9, 0.6, 0.75, 0.13]].forEach(([x, y, z, l, r]) => {
  spike(tail, [0, 1.48, 1.92], [x, y, z], l, r, ICY, 5);
});
// ---- FEET: tiny chestnut paws peeking out under the ball
[[-0.65, 'F'], [0.85, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.82;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.5, z], { type: 'leg', phase: sd });
    limb(L, [x, 0.55, z], [x * 1.03, 0.18, z - 0.03], 0.2, 0.18, BRN2, 6);
    put(L, blob(0.23, 0.13, 0.32, 1), BRN, [x * 1.03, 0.13, z - 0.12]);
    [-1, 0, 1].forEach((t) => spike(L, [x * 1.03 + t * 0.1, 0.08, z - 0.38], [0, -0.2, -1], 0.14, 0.04, ICE, 4));
  });
});
// ---- ITS OWN TRICKS
act('Snowball Roll', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.2, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Frost Shiver', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 9, t0: 0, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.5 },
]);
act('Burrow Peek', 2.4, [
  { p: 'body', k: 'lift', a: -0.9, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 1, t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 1.35, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 1.35, t1: 2.2 },
]);
act('Icicle Flick', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.45, c: 'bump', t0: 0.7, t1: 1.3 },
]);
// ==== MODEL END
