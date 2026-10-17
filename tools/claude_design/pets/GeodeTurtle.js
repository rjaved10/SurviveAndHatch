// META {"name":"Geode Turtle","rarity":"Mythic","egg":"Crystal","anim":"Slime","accent":"#c24bff","bg":"#120c1e","cam":[0,4.4,16],"look":[0,2.6,0]}
// ==== MODEL START
// GEODE TURTLE (Mythic): a crystal-armoured WAR TORTOISE. A heavy obsidian shell split by glowing violet magma
// cracks, a jagged ridge of amethyst spikes down its spine and a huge shard cluster bursting from the top,
// serrated plates round the rim. A low, wedge-shaped snapping-turtle head thrust forward: hooked beak with
// serrated edges, a dropped jaw with a glowing magenta throat, narrow glowing slit eyes under heavy brow plates,
// crystal crest raking back. Thick armoured legs planted wide with hooked claws, a spiked crystal tail, and a
// spinning crown of jagged shards hovering over the shell. VFX: crystal glitter, crackling sparks, violet aura,
// glowing breath from the throat.
const SKIN = S(0x35274f), SKIN2 = S(0x22183a), SCALE = S(0x47336a), BELLY = S(0x4a3260);
const OBS = S(0x1d1530), OBS2 = S(0x281d40), OBS3 = S(0x33264f), RIM = S(0x3d2c5c);
const AME = S(0x7b2fe0), AME2 = S(0x5418b0), AME3 = S(0x9a4cff);
const BEAK = S(0x241c30), BONE = S(0xbfb2c8), CLAW = S(0x15111d);
const GV = G(0xb84bff), GP = G(0xff3ad0), GC = G(0xff7af0);
// (local helpers: a point ON an ellipsoid surface in direction d + its outward normal)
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
// a jagged crystal: 5-sided prism + a sharp tip, from base p along dir
const crystal = (parent, p, dir, len, rad, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.6, p[1] + d.y * len * 0.6, p[2] + d.z * len * 0.6];
  limb(parent, p, end, rad * 0.85, rad, mat, 5);
  spike(parent, end, dir, len * 0.4, rad, tipMat || mat, 5);
};
// ---- SHELL: a glowing violet core under obsidian plates (the gaps = glowing magma cracks)
const SC = [0, 1.95, 0.35], SR = [2.35, 1.75, 2.7];
const core = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
core.scale(SR[0] * 0.97, SR[1] * 0.97, SR[2] * 0.97);
put(root, core, GV, SC);
sphereDirs(90).forEach((d, i) => {
  if (d[1] < -0.06) return;
  const s = surf(SC, SR, d, 0.02);
  const r = 0.44 + ((i * 5) % 3) * 0.03;
  const m = put(root, new T.CylinderGeometry(r * 0.82, r, 0.34, 6), [OBS, OBS2, OBS3][i % 3], s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  m.rotateY(i * 0.9);
  if (i % 5 === 2 && d[1] > 0.15) { // glowing war-runes on some plates
    const q = surf(SC, SR, d, 0.2);
    const bar = put(root, box(0.07, 0.06, 0.42), GP, q.p);
    bar.quaternion.setFromUnitVectors(V(0, 1, 0), V(...q.n));
    bar.rotateY(0.6);
    const bar2 = put(root, box(0.07, 0.06, 0.42), GP, q.p);
    bar2.quaternion.setFromUnitVectors(V(0, 1, 0), V(...q.n));
    bar2.rotateY(-0.6);
  }
});
// BIG SHARD CLUSTER bursting from the top, raking back
const TOP = surf(SC, SR, [0, 1, 0.05], -0.15).p;
put(root, blob(1.0, 0.35, 1.2, 1), AME2, TOP);
crystal(root, TOP, [0, 1, 0.3], 3.0, 0.42, AME, GP);
[[0.55, 0.0, 0.3, 1.7], [-0.55, 0.15, 0.3, 1.6], [0.2, -0.55, 0.26, 1.35], [-0.3, -0.5, 0.24, 1.25], [0.45, 0.6, 0.26, 1.5], [-0.4, 0.65, 0.24, 1.45], [0.85, 0.35, 0.2, 1.0], [-0.85, 0.3, 0.2, 1.0]].forEach(([x, z, r, len], i) => {
  crystal(root, [TOP[0] + x * 0.8, TOP[1] - 0.05, TOP[2] + z * 0.8], [x * 1.1, 1, z * 0.6 + 0.35], len * 1.3, r * 1.15, i % 2 ? AME : AME3, i % 3 === 0 ? GC : GP);
});
// DORSAL RIDGE: big jagged spikes down the spine, front and back of the cluster
[[-0.72, 1.15, 0.24], [-0.5, 1.45, 0.28], [0.42, 1.5, 0.28], [0.62, 1.25, 0.25], [0.8, 0.95, 0.2]].forEach(([z, len, r], i) => {
  const b = surf(SC, SR, [0, 1 - Math.abs(z) * 0.55, z], -0.12);
  crystal(root, b.p, [0, b.n[1] + 0.3, b.n[2] + 0.55], len * 1.25, r * 1.1, i % 2 ? AME2 : AME, GP);
});
// SIDE RIDGES: two rows of shards raking outward + back, and flank shards breaking out of the shell
[-1, 1].forEach((sd) => {
  [[-0.55, 1.0], [-0.1, 1.15], [0.35, 1.05], [0.75, 0.85]].forEach(([z, len], i) => {
    const b = surf(SC, SR, [sd * 0.62, 0.62, z], -0.1);
    crystal(root, b.p, [b.n[0] * 1.2, b.n[1] + 0.2, b.n[2] + 0.5], len * 1.3, 0.22, i % 2 ? AME : AME3, i % 2 ? GC : GP);
  });
  [[-0.5, 0.75], [0.1, 0.85], [0.6, 0.7]].forEach(([z, len], i) => {
    const b = surf(SC, SR, [sd * 1, 0.18, z], -0.1);
    crystal(root, b.p, [b.n[0], b.n[1] + 0.35, b.n[2] + 0.3], len, 0.15, i % 2 ? AME2 : AME, GP);
  });
});
// serrated rim (the lower edge of the shell): a heavy band + saw-teeth pointing out
const skirt = new T.TorusGeometry(1, 0.24, 4, 22); skirt.rotateX(Math.PI / 2); skirt.scale(SR[0] * 1.0, 1, SR[2] * 1.0);
put(root, skirt, RIM, [SC[0], SC[1] - 0.12, SC[2]]);
for (let k = 0; k < 20; k++) {
  const a = (k / 20) * Math.PI * 2 + 0.16;
  const ca = Math.cos(a), sa = Math.sin(a);
  if (sa < -0.75) continue; // (not under the neck)
  spike(root, [SC[0] + ca * SR[0] * 1.02, SC[1] - 0.12, SC[2] + sa * SR[2] * 1.02], [ca, -0.15, sa], sa > 0.5 ? 0.6 : 0.42, 0.18, k % 2 ? OBS3 : RIM, 4);
}
put(root, blob(SR[0] * 0.92, 0.6, SR[2] * 0.9, 1), BELLY, [SC[0], SC[1] - 0.42, SC[2]]);
// ---- NECK (part of the body; the head joint sits on its end): thick, wrinkled, spiked collar plates
limb(root, [0, 1.85, -1.6], [0, 1.95, -2.6], 0.82, 0.74, SKIN, 8);
for (let k = 0; k < 3; k++) put(root, new T.TorusGeometry(0.76 - k * 0.03, 0.07, 4, 12), SKIN2, [0, 1.88 + k * 0.03, -1.9 - k * 0.3], [Math.PI / 2 - 0.1, 0, 0]);
[-1, 1].forEach((sd) => {
  spike(root, [sd * 0.6, 2.35, -2.1], [sd * 0.8, 0.6, 0.5], 0.55, 0.16, AME2, 5);
  spike(root, [sd * 0.75, 1.95, -1.9], [sd * 1, 0.2, 0.6], 0.5, 0.14, AME, 5);
});
// ---- HEAD (low and forward): wedge skull, hooked beak, heavy brows, glowing slit eyes, crystal crest
const head = joint('Head', [0, 1.95, -2.6], { type: 'move', axis: [0, 1, 0], amp: 0.06, speed: 1.2 });
const HC = [0, 2.05, -3.4];
limb(head, [0, 1.95, -2.5], [0, 2.0, -3.1], 0.72, 0.8, SKIN, 8);
put(head, blob(1.08, 0.7, 1.15, 1), SKIN, HC);
put(head, blob(0.9, 0.42, 0.95, 1), SCALE, [0, 2.5, -3.25]); // armoured skull cap
// crystal helmet plates on the skull + crest raking back
[[-0.4, 0.75], [0, 1.0], [0.4, 0.75]].forEach(([x, len], i) => crystal(head, [x, 2.7, -3.1], [x * 0.8, 0.8, 1], len, 0.15, i === 1 ? AME : AME3, GP));
[-1, 1].forEach((sd) => crystal(head, [sd * 0.72, 2.45, -3.0], [sd * 0.9, 0.45, 1], 0.95, 0.16, AME2, GP));
// heavy brow ridge (a V pointing down at the middle = a permanent scowl)
[-1, 1].forEach((sd) => {
  put(head, box(0.78, 0.26, 0.5), SKIN2, [sd * 0.42, 2.55, -4.12], [-0.2, sd * 0.35, sd * 0.38]);
  spike(head, [sd * 0.8, 2.66, -3.95], [sd * 0.8, 0.4, 0.6], 0.42, 0.11, SKIN2, 4); // brow horn
  // eye: dark socket, glowing slit
  put(head, box(0.6, 0.28, 0.16), P(0x07050b), [sd * 0.5, 2.3, -4.25], [0, -sd * 0.55, sd * 0.3]);
  put(head, box(0.52, 0.13, 0.08), GP, [sd * 0.51, 2.3, -4.33], [0, -sd * 0.55, sd * 0.3]);
  put(head, box(0.1, 0.07, 0.04), G(0xffd8ff), [sd * 0.44, 2.28, -4.39], [0, -sd * 0.55, sd * 0.3]); // hot core
  // cheek plates
  onSurf(head, new T.CylinderGeometry(0.3, 0.34, 0.12, 6), SCALE, HC, [1.08, 0.7, 1.15], [sd * 1, -0.15, -0.45], -0.03);
});
// UPPER BEAK: a heavy wedge ending in a vicious hook, saw-tooth edge
put(head, box(1.02, 0.46, 1.0), BEAK, [0, 2.02, -4.55], [0.12, 0, 0]);
put(head, box(0.8, 0.36, 0.55), BEAK, [0, 1.98, -5.05], [0.3, 0, 0]);
spike(head, [0, 2.0, -5.25], [0, -1, -0.45], 0.62, 0.22, BEAK, 4); // the hook
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.06, 0.08), P(0x07050b), [sd * 0.16, 2.12, -5.28]); // nostrils
  for (let k = 0; k < 4; k++) spike(head, [sd * (0.42 - k * 0.04), 1.8, -4.2 - k * 0.24], [0, -1, -0.15], 0.24, 0.07, BONE, 4);
});
// glowing throat inside the open mouth
put(head, blob(0.62, 0.38, 0.75, 1), GP, [0, 1.62, -3.75]);
put(head, blob(0.4, 0.25, 0.5, 1), G(0xffc8ff), [0, 1.62, -3.95]);
// ---- JAW: dropped open, saw-teeth up, glowing tongue
const jaw = joint('Jaw', [0, 1.75, -3.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
put(jaw, box(1.0, 0.3, 1.7), BEAK, [0, 1.28, -4.05], [-0.32, 0, 0]);
put(jaw, box(0.94, 0.3, 1.2), SKIN, [0, 1.3, -3.4], [-0.25, 0, 0]);
spike(jaw, [0, 0.98, -4.85], [0, 0.6, -1], 0.4, 0.18, BEAK, 4); // chin hook
put(jaw, blob(0.32, 0.08, 0.6, 1), GV, [0, 1.48, -3.95], [-0.32, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const z = -3.7 - k * 0.27, y = 1.42 - k * 0.09;
    spike(jaw, [sd * (0.4 - k * 0.04), y, z], [0, 1, 0.1], 0.22, 0.065, BONE, 4);
  }
});
// ---- LEGS: thick, armoured, planted wide; crystal elbow spikes; three hooked claws
[[-1.35, 'F'], [1.85, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.65;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.35, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.45, z], [x + sd * 0.35, 0.35, z - 0.1], 0.6, 0.52, SKIN, 7);
    put(L, blob(0.66, 0.36, 0.72, 1), SKIN2, [x + sd * 0.35, 0.36, z - 0.12]);
    // scale plates on the forearm
    for (let k = 0; k < 3; k++) put(L, new T.CylinderGeometry(0.26, 0.3, 0.12, 6), SCALE, [x + sd * (0.5 + k * 0.08), 1.25 - k * 0.32, z - 0.25], [Math.PI / 2 - 0.3, 0, -sd * 0.4]);
    crystal(L, [x + sd * 0.45, 1.05, z + 0.1], [sd * 1, 0.3, 0.6], 0.65, 0.13, AME, GP); // elbow spike
    // three big hooked claws
    [-1, 0, 1].forEach((t) => {
      const cx = x + sd * 0.35 + t * 0.3;
      limb(L, [cx, 0.3, z - 0.6], [cx + t * 0.05, 0.19, z - 0.92], 0.12, 0.1, CLAW, 5);
      spike(L, [cx + t * 0.05, 0.19, z - 0.92], [0, -0.75, -0.6], 0.24, 0.1, CLAW, 4);
    });
  });
});
// ---- SPIKED CRYSTAL TAIL
const tail = joint('Tail', [0, 1.55, 2.9], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.0 });
const tp = curvePts([[0, 1.55, 2.9], [0, 1.25, 3.6], [0, 0.85, 4.2], [0, 0.6, 4.6]], 5);
chain(tail, tp, 0.42, 0.14, SKIN, 6);
[1, 2, 3, 4].forEach((i) => crystal(tail, [tp[i][0], tp[i][1] + 0.3 - i * 0.05, tp[i][2]], [0, 1, 0.6], 0.55 - i * 0.06, 0.13, i % 2 ? AME : AME3, GP));
spike(tail, tp[5], [0, -0.2, 1], 0.5, 0.15, AME, 5);
// ---- SHARD CROWN: a spinning ring of jagged shards hovering over the cluster, a dark gem at its heart
const GY = 6.6;
const gem = joint('Gem', [0, GY, 0.55], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.8 });
const oct = new T.OctahedronGeometry(0.42, 0); oct.scale(1, 1.6, 1);
put(gem, oct, GP, [0, GY, 0.55]);
const oct2 = new T.OctahedronGeometry(0.52, 0); oct2.scale(1, 1.6, 1);
put(gem, oct2, AME2, [0, GY, 0.55], [0, Math.PI / 4, 0]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 1.35, GY + (k % 2 ? 0.15 : -0.15), 0.55 + Math.sin(a) * 1.35];
  spike(gem, p, [-Math.sin(a), 0.15, Math.cos(a)], 0.7, 0.16, k % 2 ? AME3 : AME, 4); // blades curving round
  put(gem, ball(0.12, 0), GV, p);
}
// ---- VFX
fx('body', [TOP[0], TOP[1] + 1.2, TOP[2] + 0.3], 'glitter', { color: 0xe39cff, color2: 0xff4fd8, rate: 12, spread: 120 });
fx('Gem', [0, GY, 0.55], 'sparks', { color: 0xff3ad0, color2: 0xffd8ff, rate: 10, light: 6 });
fx('body', SC, 'aura', { onPart: true, color: 0x9b3cff, color2: 0x35085e, rate: 4 });
fx('Head', [0, 1.7, -4.6], 'embers', { color: 0xff3ad0, color2: 0xc24bff, rate: 12, speed: [0.8, 1.6], accel: [0, 0.6, -1.0], light: 4 });
// ---- ITS OWN TRICKS
act('Snapping Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.18, c: 'bump', t0: 0.25, t1: 1.1 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.25, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 0.55 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 6, t0: 0.55, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.25, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.25, t1: 1.0 },
]);
act('Crystal Quake', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.38, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.9, t1: 1.8 },
  { p: 'Gem', k: 'lift', a: 1.2, c: 'bump', t0: 0.8, t1: 2.0 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.8, t1: 2.0 },
]);
act('Buzzsaw Shell', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.5, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('War Roar', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 7, t0: 0.4, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0.2, t1: 1.8 },
]);
// ==== MODEL END
