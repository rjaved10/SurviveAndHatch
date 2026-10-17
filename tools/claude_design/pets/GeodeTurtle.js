// META {"name":"Geode Turtle","rarity":"Mythic","egg":"Crystal","anim":"Slime","accent":"#c77dff","bg":"#1c1430","cam":[0,4.2,15],"look":[0,2.6,0]}
// ==== MODEL START
// GEODE TURTLE: a chunky turtle whose shell is a cracked-open geode: dark stone armour plates with glowing violet
// cracks between them and runes on top, an amethyst crystal cluster bursting out of the shell, a floating
// spinning gem with orbiting shards above it, crystal horns, big shiny eyes and a happy teal face.
const SKIN = S(0x3fb7a6), SKIN2 = S(0x2a8f84), BELLY = S(0xf2d58a), BELLY2 = S(0xd9b765);
const STONE = S(0x6a6390), STONE2 = S(0x564f7c), STONE3 = S(0x7d75a6), RIM = S(0x8f86b8);
const AME = S(0x9b5cff), AME2 = S(0x7a3fe0);
const GV = G(0xc77dff), GP = G(0xff7ae8), GC = G(0x7af2ff);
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
// a hexagonal crystal: prism + pointed tip, from base p along dir
const crystal = (parent, p, dir, len, rad, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.72, p[1] + d.y * len * 0.72, p[2] + d.z * len * 0.72];
  limb(parent, p, end, rad, rad, mat, 6);
  spike(parent, end, dir, len * 0.28, rad, tipMat || mat, 6);
};
// ---- SHELL: a glowing violet core, covered by stone plates (the gaps between them are the glowing cracks)
const SC = [0, 1.85, 0.25], SR = [2.25, 1.65, 2.55];
const core = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
core.scale(SR[0] * 0.97, SR[1] * 0.97, SR[2] * 0.97);
put(root, core, GV, SC);
sphereDirs(64).forEach((d, i) => {
  if (d[1] < -0.06) return;
  if (d[1] > 0.8) return; // (the top is the open geode)
  const s = surf(SC, SR, d, 0.02);
  const r = 0.5 + ((i * 5) % 3) * 0.02;
  const m = put(root, new T.CylinderGeometry(r * 0.9, r, 0.3, 6), [STONE, STONE2, STONE3][i % 3], s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  m.rotateY(i * 0.9);
  if (i % 4 === 1) { // a glowing rune on some plates
    const q = surf(SC, SR, d, 0.17);
    const rn = put(root, new T.TorusGeometry(0.2, 0.045, 3, 6), GV, q.p);
    rn.quaternion.setFromUnitVectors(V(0, 0, 1), V(...q.n));
    const bar = put(root, box(0.06, 0.06, 0.32), GV, q.p);
    bar.quaternion.setFromUnitVectors(V(0, 0, 1), V(...q.n));
  }
});
// rim of the geode opening: a craggy stone ring
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const d = [Math.cos(a) * 0.62, 0.8, Math.sin(a) * 0.62];
  const s = surf(SC, SR, d, -0.05);
  const m = put(root, blob(0.42, 0.3, 0.32, 1), k % 2 ? RIM : STONE3, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  m.rotateY(-a);
}
// AMETHYST CLUSTER bursting out of the top
const TOP = [SC[0], SC[1] + SR[1] * 0.86, SC[2]];
put(root, blob(1.25, 0.35, 1.45, 1), AME2, [TOP[0], TOP[1] - 0.05, TOP[2]]);
crystal(root, [0, TOP[1], TOP[2]], [0, 1, 0.05], 1.9, 0.34, AME, GP);
[[0.55, 0.0, 0.32, 1.35], [-0.5, 0.35, 0.3, 1.25], [0.15, -0.6, 0.27, 1.2], [-0.35, -0.45, 0.25, 1.05], [0.6, 0.55, 0.24, 1.05], [-0.75, -0.05, 0.22, 0.9], [0.1, 0.75, 0.24, 1.1], [0.85, -0.45, 0.2, 0.8], [-0.8, 0.7, 0.2, 0.8]].forEach(([x, z, r, len], i) => {
  const b = [x, TOP[1] - 0.05, TOP[2] + z];
  crystal(root, b, [x * 0.9, 1, z * 0.8], len, r, i % 2 ? AME : AME2, i % 3 === 0 ? GC : GP);
});
// crystal shards breaking out of the shell's flanks
[[1, 0.25, -0.5], [1, 0.3, 0.45], [0.75, 0.15, 1]].forEach(([x, y, z], i) => {
  [-1, 1].forEach((sd) => {
    const b = surf(SC, SR, [sd * x, y, z], -0.1);
    crystal(root, b.p, [b.n[0], b.n[1] + 0.9, b.n[2]], 0.8 - i * 0.1, 0.15, i % 2 ? AME2 : AME, i % 2 ? GC : GP);
  });
});
// shell skirt (the lower edge) + belly plate
const skirt = new T.TorusGeometry(1, 0.2, 4, 20); skirt.rotateX(Math.PI / 2); skirt.scale(SR[0] * 1.0, 1, SR[2] * 1.0);
put(root, skirt, STONE2, [SC[0], SC[1] - 0.18, SC[2]]);
put(root, blob(SR[0] * 0.92, 0.55, SR[2] * 0.9, 1), BELLY, [SC[0], SC[1] - 0.45, SC[2]]);
// ---- HEAD (bobs): a round teal head with crystal horns
const head = joint('Head', [0, 1.75, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.6 });
limb(head, [0, 1.6, -1.8], [0, 2.2, -2.7], 0.7, 0.66, SKIN, 8);
const HC = [0, 2.65, -3.2], HR = [1.32, 1.15, 1.12];
put(head, blob(HR[0], HR[1], HR[2], 2), SKIN, HC);
onSurf(head, blob(0.75, 0.25, 0.5, 1), BELLY, HC, HR, [0, -0.8, -0.65], -0.15); // pale chin
[-1, 1].forEach((sd) => {
  const e = surf(HC, HR, [sd * 0.5, 0.25, -1], -0.06);
  eye(head, e.p, [e.n[0] * 0.8, e.n[1], e.n[2]], 0.42, 0x4a1f8a);
  onSurf(head, flat(0.18, 0.05, 0.13, 1), P(0xff86b0), HC, HR, [sd * 0.78, -0.2, -0.9], -0.01);
  onSurf(head, flat(0.05, 0.04, 0.04, 1), P(0x1d3a36), HC, HR, [sd * 0.12, -0.05, -1], -0.01); // nostrils
  // crystal horns
  const hb = surf(HC, HR, [sd * 0.45, 0.85, -0.2], -0.08);
  crystal(head, hb.p, [sd * 0.5, 1, 0.3], 1.05, 0.17, AME, GP);
  // stone brow plates with glowing seams
  onSurf(head, new T.CylinderGeometry(0.28, 0.3, 0.12, 6), STONE3, HC, HR, [sd * 0.45, 0.65, -0.55], -0.02);
});
crystal(head, surf(HC, HR, [0, 1, -0.1], -0.08).p, [0, 1, 0.15], 0.7, 0.13, AME, GP);
const smile = new T.TorusGeometry(0.2, 0.045, 4, 10, Math.PI); smile.rotateZ(Math.PI);
put(head, smile, P(0x163a34), surf(HC, HR, [0, -0.3, -1], -0.01).p);
put(head, flat(0.09, 0.03, 0.06, 1), P(0xff7a9a), surf(HC, HR, [0, -0.42, -1], 0.0).p, [1.4, 0, 0]);
// ---- LEGS: chunky stumps with stone knee plates and glowing claw tips
[[-1.25, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.55;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.2, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.3, z], [x * 1.08, 0.3, z], 0.5, 0.48, SKIN, 7);
    put(L, blob(0.56, 0.32, 0.62, 1), SKIN2, [x * 1.08, 0.3, z - 0.05]);
    const kp = put(L, new T.CylinderGeometry(0.3, 0.34, 0.12, 6), STONE3, [x * 1.08 + sd * 0.42, 0.95, z]);
    kp.rotation.set(0, 0, -sd * Math.PI / 2);
    [-1, 0, 1].forEach((t) => spike(L, [x * 1.08 + t * 0.24, 0.12, z - 0.55], [0, -0.15, -1], 0.24, 0.09, GV, 5));
  });
});
// little tail
const tail = joint('Tail', [0, 1.3, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 3.0 });
put(tail, cone(0.32, 0.95, 6), SKIN, [0, 1.25, 3.05], [Math.PI / 2 + 0.25, 0, 0]);
// ---- FLOATING GEM: spins above the crystals, three shards orbit with it
const gem = joint('Gem', [0, 5.6, 0.25], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.6 });
const oct = new T.OctahedronGeometry(0.5, 0); oct.scale(1, 1.5, 1);
put(gem, oct, GP, [0, 5.6, 0.25]);
const oct2 = new T.OctahedronGeometry(0.62, 0); oct2.scale(1, 1.5, 1);
put(gem, oct2, AME2, [0, 5.6, 0.25], [0, Math.PI / 4, 0]);
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2;
  const o = new T.OctahedronGeometry(0.2, 0); o.scale(1, 1.6, 1);
  put(gem, o, k === 1 ? GC : GV, [Math.cos(a) * 1.25, 5.6 + (k - 1) * 0.15, 0.25 + Math.sin(a) * 1.25]);
}
// ---- ITS OWN TRICKS
act('Geode Flip', 2.0, [
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
]);
act('Crystal Pulse', 1.8, [
  { p: 'body', k: 'lift', a: 0.35, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Gem', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 1.7 },
]);
act('Shell Tuck', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 2, t0: 0.4, t1: 1.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Stomp Quake', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 8, t0: 0.7, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Gem', k: 'lift', a: 0.6, c: 'wave', f: 4, t0: 0.7, t1: 1.6 },
]);
// ==== MODEL END
