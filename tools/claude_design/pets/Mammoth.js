// META {"name":"Mammoth","rarity":"Legendary","egg":"Frozen","anim":"Bear","accent":"#8feaff","bg":"#141c2a","cam":[0,5.2,19],"look":[0,3.5,0]}
// ==== MODEL START
// MAMMOTH: a huge shaggy chestnut mammoth with a white-tipped mohawk, big shiny eyes, flappy ears, a curling trunk
// and giant ivory tusks with gold rings + glowing gems. On its back: a royal blue saddle blanket with gold trim and
// glowing frost runes, crowned by a cluster of glowing ice crystals and a floating, spinning ice shard.
// Frost-glow toenails.
const FUR = S(0x8a4a2a), FUR2 = S(0x6b3620), FUR3 = S(0xa8623a), SKIN = S(0x7a4a36), SKIN2 = S(0x5e3828);
const TUSK = S(0xf3ecd8), WHITE = S(0xeef3fb), GOLD = S(0xf2b93a), GOLD2 = S(0xc98b1e), BLUE = S(0x2f5fae), BLUE2 = S(0x234a8a);
const ICEG = G(0x8feaff), ICEG2 = G(0x5fd0ff), RUNE = G(0x7ff6ff), NAIL = G(0xc9f7ff);
const crystal = (parent, at, dir, len, r, mat) => {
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
// BODY + shaggy coat
const BC = [0, 3.3, 0.4], BR = [2.0, 1.85, 2.45];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.6, 1.3, 1.2, 2), FUR, [0, 4.0, -1.3]); // the high shoulders
sphereDirs(170).forEach((d, i) => {
  if (d[1] > 0.45 || d[1] < -0.8) return;
  if (d[2] < -0.8 && Math.abs(d[0]) < 0.55) return;
  const base = [BC[0] + d[0] * BR[0] * 0.95, BC[1] + d[1] * BR[1] * 0.95, BC[2] + d[2] * BR[2] * 0.95];
  const dir = V(d[0] * 0.35, -1, d[2] * 0.35).normalize();
  const len = 1.15 + ((i * 31) % 5) * 0.09;
  spike(root, base, [dir.x, dir.y, dir.z], len, 0.42, i % 3 === 0 ? FUR2 : i % 3 === 1 ? FUR : FUR3, 5);
});
// mohawk: brown spikes with white frosty tips from the brow, down the neck to the saddle
const mh = curvePts([[0, 5.75, -2.75], [0, 5.95, -2.0], [0, 5.55, -1.2], [0, 5.25, -0.6]], 9);
mh.forEach((p, i) => {
  const dir = V(0, 1, 0.55 + i * 0.05).normalize();
  const len = 0.95 - i * 0.04;
  [-1, 0, 1].forEach((c) => {
    if (c && i % 2) return;
    const d2 = V(dir.x + c * 0.45, dir.y, dir.z).normalize();
    const b = [p[0] + c * 0.2, p[1] - 0.25, p[2]];
    spike(root, b, [d2.x, d2.y, d2.z], len, 0.26, c ? FUR3 : FUR2, 5);
    spike(root, [b[0] + d2.x * len * 0.78, b[1] + d2.y * len * 0.78, b[2] + d2.z * len * 0.78], [d2.x, d2.y, d2.z], 0.32, 0.11, WHITE, 5);
  });
});
// SADDLE: royal blue blanket, gold trim, glowing frost runes, ice crystal cluster
put(root, blob(1.7, 0.32, 1.3, 2), BLUE, [0, 5.02, 0.7]);
{
  const tr = new T.TorusGeometry(1, 0.08, 4, 28);
  tr.rotateX(Math.PI / 2);
  tr.scale(1.62, 1, 1.24);
  put(root, tr, GOLD, [0, 5.12, 0.7]);
}
[-1, 1].forEach((sd) => {
  put(root, blob(0.22, 1.0, 1.1, 1), BLUE, [sd * 1.92, 4.2, 0.7], [0, 0, sd * 0.28]);
  put(root, blob(0.12, 0.82, 0.92, 1), BLUE2, [sd * 2.06, 4.18, 0.7], [0, 0, sd * 0.28]);
  limb(root, [sd * 2.18, 3.27, -0.2], [sd * 2.18, 3.27, 1.6], 0.08, 0.08, GOLD, 5); // gold hem
  // runes: a glowing diamond + bars on each flap
  const rp = [sd * 2.17, 4.12, 0.7];
  const dm = put(root, new T.OctahedronGeometry(0.24, 0), RUNE, rp);
  dm.scale.set(0.35, 1, 1);
  dm.rotation.z = sd * 0.28;
  [[-0.55, 0], [0.55, 0], [0, 0.55], [0, -0.55]].forEach(([dz, dy]) => put(root, box(0.06, dy ? 0.22 : 0.06, dz ? 0.22 : 0.06), RUNE, [rp[0] - sd * dy * 0.28, rp[1] + dy, rp[2] + dz], [0, 0, sd * 0.28]));
  // gold tassels on the corners
  [-0.2, 1.6].forEach((z) => { limb(root, [sd * 2.18, 3.27, z], [sd * 2.22, 2.9, z], 0.05, 0.05, GOLD2, 4); put(root, ball(0.13, 1), GOLD, [sd * 2.22, 2.85, z]); });
});
put(root, new T.CylinderGeometry(0.62, 0.75, 0.3, 8), GOLD, [0, 5.25, 0.7]);
[[0, 5.35, 0.7, [0, 1, 0], 1.5, 0.3], [0.38, 5.32, 0.55, [0.6, 1, -0.2], 1.0, 0.22], [-0.38, 5.32, 0.55, [-0.6, 1, -0.2], 1.0, 0.22],
 [0.2, 5.32, 1.05, [0.3, 1, 0.6], 0.9, 0.2], [-0.25, 5.32, 1.0, [-0.4, 1, 0.5], 0.8, 0.18], [0, 5.32, 0.3, [0, 1, -0.6], 0.75, 0.17]]
  .forEach(([x, y, z, d, l, r], i) => crystal(root, [x, y, z], d, l, r, i % 2 ? ICEG2 : ICEG));
// the floating ice shard, spinning above the cluster
const shard = joint('Shard', [0, 7.6, 0.7], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
crystal(shard, [0, 7.05, 0.7], [0, 1, 0], 1.1, 0.3, ICEG);
const halo = new T.TorusGeometry(0.55, 0.05, 4, 16);
halo.rotateX(Math.PI / 2);
put(shard, halo, GOLD, [0, 7.5, 0.7], [0.3, 0, 0]);
// LEGS: thick pillars, toenails glowing frost
[[-0.9, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.15;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.4, z], { type: 'leg', phase: sd });
    limb(L, [x, 2.5, z], [x, 0.45, z], 0.66, 0.6, FUR2, 8);
    put(L, blob(0.66, 0.36, 0.66, 1), SKIN2, [x, 0.36, z]);
    [-1, 0, 1].forEach((c) => put(L, blob(0.17, 0.15, 0.13, 1), NAIL, [x + c * 0.32, 0.15, z - 0.58 + Math.abs(c) * 0.1]));
  });
});
// HEAD (nods): big furry head, eyes, tusks with gold rings
const head = joint('Head', [0, 4.3, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
put(head, blob(1.45, 1.4, 1.3, 2), FUR, [0, 4.55, -2.5]);
put(head, blob(1.05, 1.0, 0.6, 2), SKIN, [0, 4.35, -3.25]); // the bare face
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.5, 4.75, -3.72], [sd * 0.4, 0.1, -1], 0.4, 0x14325a);
  const ck = put(head, flat(0.22, 0.05, 0.15, 1), P(0xff98a8), [sd * 0.82, 4.2, -3.5]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // tusks: down, forward, out and up
  const tp = curvePts([[sd * 0.55, 3.75, -3.45], [sd * 0.72, 3.1, -3.95], [sd * 1.15, 2.65, -4.55], [sd * 1.75, 2.85, -4.85], [sd * 2.05, 3.55, -4.6]], 9);
  chain(head, tp, 0.3, 0.07, TUSK, 8);
  const ring = put(head, new T.TorusGeometry(0.31, 0.08, 4, 12), GOLD, tp[2]);
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(tp[3][0] - tp[1][0], tp[3][1] - tp[1][1], tp[3][2] - tp[1][2]).normalize());
  crystal(head, [tp[2][0], tp[2][1] + 0.28, tp[2][2]], [sd * 0.3, 1, -0.4], 0.32, 0.12, ICEG);
});
const smile = new T.TorusGeometry(0.18, 0.04, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x2a1810), [0, 3.62, -3.55], [0.5, 0, 0]);
// a gold brow band with a glowing ice gem
const bb = new T.TorusGeometry(1.0, 0.08, 4, 20, Math.PI * 0.9);
bb.rotateZ(Math.PI * 0.05);
put(head, bb, GOLD, [0, 4.6, -3.25], [0.45, 0, 0]);
crystal(head, [0, 5.48, -3.6], [0, 1, -0.3], 0.5, 0.17, ICEG);
put(head, ball(0.16, 1), GOLD2, [0, 5.5, -3.55]);
// EARS (flap)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 1.3, 4.6, -2.3], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.6, phase: sd });
  put(e, blob(0.75, 0.85, 0.2, 1), SKIN, [sd * 1.75, 4.45, -2.2], [0, -sd * 0.45, 0]);
  put(e, blob(0.55, 0.62, 0.08, 1), P(0xd98a8a), [sd * 1.73, 4.45, -2.36], [0, -sd * 0.45, 0]);
  put(e, blob(0.7, 0.15, 0.22, 1), FUR3, [sd * 1.72, 5.2, -2.15], [0, -sd * 0.45, -sd * 0.15]);
});
// TRUNK (sways + curls)
const trunk = joint('Trunk', [0, 4.0, -3.5], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.2 });
const tk = curvePts([[0, 4.15, -3.5], [0, 3.35, -3.95], [0, 2.5, -4.05], [0, 1.85, -3.85], [0, 1.6, -3.5]], 10);
chain(trunk, tk, 0.5, 0.26, SKIN, 8);
for (let i = 2; i < tk.length - 1; i += 2) {
  const t = new T.TorusGeometry(0.5 - i * 0.022, 0.035, 4, 12);
  const m = put(trunk, t, SKIN2, tk[i]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(tk[i + 1][0] - tk[i - 1][0], tk[i + 1][1] - tk[i - 1][1], tk[i + 1][2] - tk[i - 1][2]).normalize());
}
put(trunk, blob(0.3, 0.22, 0.3, 1), SKIN2, [0, 1.6, -3.42]);
// TAIL (swishes)
const tail = joint('Tail', [0, 3.6, 2.75], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
limb(tail, [0, 3.6, 2.7], [0, 2.7, 3.15], 0.18, 0.12, FUR2, 6);
spike(tail, [0, 2.8, 3.1], [0, -1, 0.25], 0.8, 0.28, FUR3, 5);
// ---- ITS OWN TRICKS
act('Trunk Trumpet', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0.15, t1: 2.25 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 6, t0: 0.6, t1: 1.9 },
  { p: 'EarN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'EarP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Ear Flap', 1.8, [
  { p: 'EarN', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
]);
act('Glacier Stomp', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.9, t1: 1.5 },
  { p: 'Shard', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.85, t1: 1.9 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.85, t1: 1.8 },
]);
act('Snow Spray', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.5, t1: 2.1 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 1.5, t0: 0.5, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 1.5, t0: 0.5, t1: 2.1 },
]);
// ==== MODEL END
