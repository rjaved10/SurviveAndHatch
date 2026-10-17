// META {"name":"Magma Rhino","rarity":"Mythic","egg":"Volcano","anim":"Bear","accent":"#ff6a1a","bg":"#24100c","cam":[0,4.6,19],"look":[0,3.0,0]}
// ==== MODEL START
// MAGMA RHINO: a chunky rhino clad in banded obsidian armour split by glowing magma cracks, armoured legs with
// lava slots, shoulder pads with spikes, a row of dark back spikes with molten tips, a huge glowing molten horn,
// a mane of living flame, big cute ember eyes and glowing nostrils - and molten rocks orbiting round it.
const ARM = S(0x3d3846), ARM2 = S(0x2b2731), ARM3 = S(0x524b5c), SKIN = S(0x34303c), EAR = S(0xc23a2a), HOOF = S(0x221f27);
const LAVA = G(0xff6a1a), LAVA2 = G(0xffb02e), HORN = G(0xff7a1a), HORN2 = G(0xffd03a);
// a magma crack running over an ellipsoid surface (centre c, radii r) through directions ds
const crack = (parent, c, r, ds, w) => {
  const pts = ds.map((d) => { const u = V(...d).normalize(); return [c[0] + u.x * (r[0] + 0.02), c[1] + u.y * (r[1] + 0.02), c[2] + u.z * (r[2] + 0.02)]; });
  chain(parent, pts, w || 0.06, w || 0.06, LAVA, 4);
};
const flame = (parent, at, dir, s) => { // a tongue of fire: orange outer, yellow core
  spike(parent, at, dir, 0.9 * s, 0.24 * s, LAVA, 5);
  spike(parent, [at[0], at[1] + 0.05, at[2] - 0.05], dir, 0.55 * s, 0.15 * s, LAVA2, 5);
};
// BODY: barrel + three armour bands with magma cracks
const BC = [0, 2.65, 0.3], BR = [1.7, 1.5, 2.35];
put(root, blob(BR[0], BR[1], BR[2], 2), SKIN, BC);
const bands = [[-0.95, 1.86, 1.66, 0.85], [0.35, 1.9, 1.7, 0.85], [1.55, 1.78, 1.58, 0.8]];
bands.forEach(([z, rx, ry, rz], i) => {
  const c = [0, 2.7, z];
  put(root, blob(rx, ry, rz, 2), i === 1 ? ARM : ARM3, c);
  const sd = i % 2 ? 1 : -1;
  crack(root, c, [rx, ry, rz], [[sd * 0.9, 0.2, -0.2], [sd * 0.75, 0.45, 0.1], [sd * 0.55, 0.55, -0.15], [sd * 0.3, 0.85, 0.05], [sd * 0.05, 1, -0.1]], 0.065);
  crack(root, c, [rx, ry, rz], [[-sd * 0.95, -0.1, 0.1], [-sd * 0.8, 0.3, -0.15], [-sd * 0.7, 0.55, 0.1], [-sd * 0.4, 0.8, -0.1]], 0.06);
  crack(root, c, [rx, ry, rz], [[-sd * 0.8, 0.3, -0.15], [-sd * 0.9, 0.35, -0.5]], 0.05);
});
// back spikes with molten tips
[[-1.1, 3.95, 1.0], [0.25, 4.15, 1.15], [1.45, 3.95, 0.9]].forEach(([z, y, l]) => {
  spike(root, [0, y, z], [0, 1, 0.35], l, 0.36, ARM2, 5);
  spike(root, [0, y + l * 0.62, z + l * 0.21], [0, 1, 0.35], l * 0.42, 0.15, LAVA2, 5);
});
// shoulder pads with spikes
[-1, 1].forEach((sd) => {
  const c = [sd * 1.55, 3.05, -1.0];
  put(root, blob(0.62, 0.72, 0.9, 1), ARM3, c);
  crack(root, c, [0.62, 0.72, 0.9], [[sd, 0.3, -0.6], [sd, 0.1, -0.1], [sd, 0.4, 0.3], [sd, 0.1, 0.7]], 0.05);
  spike(root, [sd * 2.05, 3.25, -1.0], [sd, 0.45, -0.15], 0.75, 0.25, ARM2, 5);
});
// TAIL (swishes) with a flame tip
const tail = joint('Tail', [0, 2.9, 2.55], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
chain(tail, [[0, 2.95, 2.5], [0, 2.6, 2.95], [0, 2.1, 3.15]], 0.16, 0.1, ARM2, 6);
flame(tail, [0, 2.1, 3.15], [0, -0.4, 1], 1.0);
// LEGS: thick, armoured greaves with lava slots, three-toed feet
[[-1.15, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.1;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.2, z], { type: 'leg', phase: sd });
    limb(L, [x, 2.35, z], [x, 0.4, z], 0.6, 0.55, SKIN, 8);
    put(L, new T.CylinderGeometry(0.66, 0.7, 0.85, 8), ARM, [x, 0.95, z]);
    put(L, new T.CylinderGeometry(0.72, 0.72, 0.12, 8), ARM3, [x, 1.4, z]);
    [-0.35, 0, 0.35].forEach((a, k) => put(L, box(0.1, 0.32 - (k % 2) * 0.1, 0.06), LAVA, [x + Math.sin(a) * 0.68, 0.95, z - Math.cos(a) * 0.68], [0, -a, 0]));
    put(L, blob(0.66, 0.3, 0.66, 1), HOOF, [x, 0.3, z]);
    [-1, 0, 1].forEach((c) => put(L, blob(0.22, 0.2, 0.2, 1), ARM2, [x + c * 0.36, 0.2, z - 0.55 + Math.abs(c) * 0.12]));
  });
});
// HEAD (nods): armoured head, muzzle, big ember eyes, glowing nostrils, huge molten horn, flame mane
const head = joint('Head', [0, 3.0, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const HC = [0, 2.95, -2.75], HR = [1.12, 1.02, 1.25];
put(head, blob(HR[0], HR[1], HR[2], 2), SKIN, HC);
put(head, blob(0.88, 0.72, 0.8, 2), SKIN, [0, 2.5, -3.6]); // muzzle
put(head, blob(0.75, 0.3, 0.62, 1), ARM2, [0, 2.0, -3.45]); // jaw
put(head, blob(0.95, 0.42, 0.85, 2), ARM, [0, 3.6, -2.9], [-0.25, 0, 0]); // brow armour
crack(head, [0, 3.6, -2.9], [0.95, 0.42, 0.85], [[-0.6, 0.6, -0.5], [-0.2, 0.8, -0.55], [0.1, 0.7, -0.7], [0.5, 0.75, -0.45]], 0.05);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.6, 3.12, -3.68], [sd * 0.5, 0.05, -1], 0.38, 0x4a0808);
  const rg = put(head, new T.TorusGeometry(0.42, 0.05, 4, 14), LAVA, [sd * 0.61, 3.12, -3.66]);
  rg.quaternion.setFromUnitVectors(V(0, 0, 1), V(sd * 0.5, 0.05, -1).normalize());
  put(head, blob(0.12, 0.09, 0.08, 1), LAVA2, [sd * 0.3, 2.62, -4.36]);
  const ck = put(head, flat(0.2, 0.04, 0.13, 1), P(0xff6a5a), [sd * 0.85, 2.6, -3.75]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0, -0.8).normalize());
  // pointed ears
  spike(head, [sd * 0.75, 3.65, -2.35], [sd * 0.45, 1, 0.15], 0.75, 0.28, ARM3, 5);
  spike(head, [sd * 0.78, 3.68, -2.45], [sd * 0.45, 1, 0.15], 0.55, 0.16, EAR, 5);
});
const smile = new T.TorusGeometry(0.24, 0.04, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x140c10), [0, 2.32, -4.3], [0.45, 0, 0]);
// the molten horn (big + small) with an armour ring at its root
const hp = curvePts([[0, 2.95, -4.0], [0, 3.55, -4.45], [0, 4.35, -4.6], [0, 5.1, -4.3]], 9);
chain(head, hp, 0.5, 0.06, HORN, 8);
spike(head, hp[hp.length - 1], [0, 0.7, 0.75], 0.35, 0.07, HORN2, 5);
const hr = put(head, new T.TorusGeometry(0.48, 0.1, 4, 14), ARM2, hp[1]);
hr.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, hp[2][1] - hp[0][1], hp[2][2] - hp[0][2]).normalize());
chain(head, curvePts([[0, 3.5, -3.55], [0, 3.95, -3.75], [0, 4.25, -3.6]], 4), 0.24, 0.05, HORN2, 6);
// flame mane over the crown + down the neck
[[0, 3.85, -2.55, [0, 1, 0.5], 1.1], [0.32, 3.75, -2.35, [0.35, 1, 0.6], 0.9], [-0.32, 3.75, -2.35, [-0.35, 1, 0.6], 0.9],
 [0, 3.95, -2.05, [0, 1, 0.8], 1.0], [0.25, 3.85, -1.75, [0.3, 1, 0.9], 0.75], [-0.25, 3.85, -1.75, [-0.3, 1, 0.9], 0.75]]
  .forEach(([x, y, z, d, s]) => flame(head, [x, y, z], d, s));
// ORBIT (spins): molten rocks circling the rhino, glowing cores
const orbit = joint('Orbit', [0, 3.2, 0.3], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.3;
  const p = [Math.cos(a) * 3.35, 3.3 + (k % 2 ? 0.55 : -0.2), 0.3 + Math.sin(a) * 3.35];
  put(orbit, blob(0.46, 0.38, 0.42, 1), ARM2, p, [k, k * 0.7, 0]);
  crack(orbit, p, [0.46, 0.38, 0.42], [[-0.6, 0.8, -0.2], [0, 1, 0.3], [0.7, 0.6, -0.1], [0.9, -0.2, 0.3]], 0.05);
  put(orbit, ball(0.24, 1), LAVA, [p[0] + Math.cos(a) * 0.25, p[1] + 0.14, p[2] + Math.sin(a) * 0.25]);
  put(orbit, ball(0.13, 1), LAVA2, [p[0] - Math.sin(a) * 0.55, p[1] - 0.05, p[2] + Math.cos(a) * 0.55]);
  put(orbit, ball(0.08, 1), LAVA2, [p[0] - Math.sin(a) * 0.82, p[1] - 0.08, p[2] + Math.cos(a) * 0.82]);
}
// ---- ITS OWN TRICKS
act('Magma Charge', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0.8, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 1.2, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.0 },
]);
act('Volcanic Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.0, t1: 1.7 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.9, t1: 2.2 },
]);
act('Horn Blaze', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 7, t0: 0.5, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 1, t0: 0, t1: 2.4 },
]);
act('Snort Shake', 1.5, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 4, t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 4, t0: 0.2, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.5 },
]);
// ==== MODEL END
