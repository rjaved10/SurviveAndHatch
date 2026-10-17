// META {"name":"Ice Yak","rarity":"Epic","egg":"Frozen","anim":"Bear","accent":"#9ff4ff","bg":"#141c2a","cam":[0,4.0,15],"look":[0,2.7,0]}
// ==== MODEL START
// ICE YAK: a big shaggy frost-blue yak with a long fur skirt, a fluffy fringe over big shiny blue eyes, a soft
// blue muzzle, ivory horns with gold bands, glowing ice crystals growing from its head and down its hump,
// glowing icicle charms hanging from its chin and frosted hooves.
const FUR = S(0xa9bff0), FUR2 = S(0x8aa2e0), FUR3 = S(0xc3d2f7), MUZ = S(0x6f9ad6), MUZ2 = S(0x5a84c4);
const HORN = S(0xf1e6c8), GOLD = S(0xf0b93a), HOOF = S(0x3b3550), EAR = S(0xff8c6a);
const ICEG = G(0x9ff4ff), ICEG2 = G(0x6fd8ff);
const crystal = (parent, at, dir, len, r, mat) => { // a long faceted ice crystal from at along dir
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(r, len / 2, r);
  const m = new T.Mesh(g, mat);
  const d = V(...dir).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, at);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len * 0.42));
  parent.add(m);
  return m;
};
// BODY + hump
const BC = [0, 2.45, 0.35], BR = [1.5, 1.35, 1.95];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.25, 0.95, 1.05, 2), FUR, [0, 3.3, -0.55]);
// the shaggy skirt: tufts hanging down all round the body
sphereDirs(150).forEach((d, i) => {
  if (d[1] > 0.55 || d[1] < -0.75) return;
  if (d[2] < -0.75 && Math.abs(d[0]) < 0.5) return; // (leave room for the head)
  const base = [BC[0] + d[0] * BR[0] * 0.95, BC[1] + d[1] * BR[1] * 0.95, BC[2] + d[2] * BR[2] * 0.95];
  const dir = V(d[0] * 0.35, -1, d[2] * 0.35).normalize();
  const len = 0.95 + ((i * 29) % 5) * 0.08;
  spike(root, base, [dir.x, dir.y, dir.z], len, 0.36, i % 3 === 0 ? FUR2 : i % 3 === 1 ? FUR : FUR3, 5);
});
// glowing ice crystals growing along the hump + back
[[0, 4.15, -0.6, 0.9, 0.2, [0, 1, -0.2]], [0.32, 4.0, -0.15, 0.65, 0.16, [0.4, 1, 0]], [-0.32, 4.0, -0.15, 0.65, 0.16, [-0.4, 1, 0]],
 [0, 3.8, 0.4, 0.7, 0.17, [0, 1, 0.2]], [0.3, 3.6, 0.9, 0.5, 0.13, [0.5, 1, 0.2]], [-0.3, 3.6, 0.9, 0.5, 0.13, [-0.5, 1, 0.2]], [0, 3.45, 1.35, 0.45, 0.12, [0, 1, 0.5]]]
  .forEach(([x, y, z, l, r, d], i) => crystal(root, [x, y - 0.15, z], d, l, r, i % 2 ? ICEG2 : ICEG));
// LEGS: short + sturdy under the skirt, frosted hooves with a glowing ice ring
[[-0.85, 'F'], [1.4, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.85;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.7, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.8, z], [x, 0.35, z], 0.42, 0.36, FUR2, 7);
    put(L, blob(0.4, 0.22, 0.44, 1), HOOF, [x, 0.21, z - 0.05]);
    const ring = new T.TorusGeometry(0.36, 0.06, 4, 12);
    ring.rotateX(Math.PI / 2);
    put(L, ring, ICEG, [x, 0.46, z]);
  });
});
// HEAD (nods): big fluffy head, blue muzzle, fringe, horns, ears, ice crystals, icicle charms
const head = joint('Head', [0, 3.0, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
put(head, blob(1.22, 1.12, 1.05, 2), FUR, [0, 3.2, -2.2]);
put(head, blob(0.82, 0.62, 0.6, 2), MUZ, [0, 2.6, -2.95]);
put(head, blob(0.6, 0.24, 0.45, 1), MUZ2, [0, 2.17, -2.8]);
[-1, 1].forEach((sd) => put(head, blob(0.14, 0.1, 0.07, 1), P(0x22284a), [sd * 0.28, 2.74, -3.49], [0, sd * 0.3, 0]));
const smile = new T.TorusGeometry(0.18, 0.04, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x22284a), [0, 2.42, -3.44], [0.4, 0, 0]);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.5, 3.35, -3.1], [sd * 0.4, 0.05, -1], 0.38, 0x1d4e8a);
  const ck = put(head, flat(0.2, 0.04, 0.14, 1), P(0xff9fb3), [sd * 0.86, 2.95, -2.88]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // ears
  put(head, blob(0.46, 0.17, 0.26, 1), FUR2, [sd * 1.35, 3.12, -2.1], [0, 0, -sd * 0.35]);
  put(head, blob(0.33, 0.06, 0.17, 1), EAR, [sd * 1.4, 3.1, -2.22], [0.3, 0, -sd * 0.35]);
  // horns: out then up, a gold band at the root
  const hp = curvePts([[sd * 0.8, 3.75, -2.15], [sd * 1.5, 3.88, -2.15], [sd * 2.0, 4.25, -2.1], [sd * 2.12, 4.85, -2.15]], 7);
  chain(head, hp, 0.27, 0.07, HORN, 7);
  const bm = put(head, new T.TorusGeometry(0.25, 0.08, 4, 12), GOLD, hp[1]);
  bm.quaternion.setFromUnitVectors(V(0, 0, 1), V(hp[2][0] - hp[0][0], hp[2][1] - hp[0][1], hp[2][2] - hp[0][2]).normalize());
  // ice crystals on the crown
  crystal(head, [sd * 0.42, 4.05, -2.15], [sd * 0.4, 1, -0.1], 1.1, 0.21, ICEG);
  crystal(head, [sd * 0.7, 3.95, -1.9], [sd * 0.9, 1, 0.2], 0.65, 0.14, ICEG2);
});
// fluffy fringe falling over the brow + a tuft on top
for (let k = 0; k < 7; k++) {
  const x = -0.66 + k * 0.22;
  spike(head, [x, 4.25 - Math.abs(x) * 0.25, -2.75], [x * 0.3, -1, -0.45], 0.6, 0.22, k % 2 ? FUR3 : FUR, 5);
}
[[0, 4.3, -2.2, [0, 1, -0.3]], [0.28, 4.25, -2.0, [0.4, 1, 0]], [-0.28, 4.25, -2.0, [-0.4, 1, 0]]].forEach(([x, y, z, d], i) => spike(head, [x, y - 0.1, z], d, 0.5, 0.2, i ? FUR3 : FUR, 5));
// beard + glowing icicle charms under the chin
spike(head, [0, 2.05, -2.6], [0, -1, -0.2], 0.6, 0.28, FUR3, 5);
[-0.3, 0, 0.3].forEach((x, i) => {
  limb(head, [x, 2.1, -3.12], [x, 1.86, -3.15], 0.03, 0.03, GOLD, 4);
  crystal(head, [x, 1.88, -3.15], [0, -1, 0], i === 1 ? 0.5 : 0.36, 0.08, ICEG);
});
// TAIL (swishes): a long fluffy tassel
const tail = joint('Tail', [0, 2.75, 2.25], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.6 });
limb(tail, [0, 2.75, 2.15], [0, 2.1, 2.55], 0.13, 0.1, FUR2, 5);
spike(tail, [0, 2.2, 2.52], [0, -1, 0.3], 0.7, 0.24, FUR3, 5);
// ---- ITS OWN TRICKS
act('Snow Shake', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.2, c: 'bump', t0: 0, t1: 1.6 },
]);
act('Horn Charge', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.9, t1: 1.4 },
]);
act('Frost Bellow', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.5, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Big Stomp', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.7, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.65, t1: 1.2 },
]);
// ==== MODEL END
