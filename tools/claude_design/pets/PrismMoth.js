// META {"name":"Prism Moth","rarity":"Cosmic","egg":"Crystal","anim":"Bird","accent":"#ff2fd0","bg":"#0c0818","cam":[0,4.6,21],"look":[0,4.4,0]}
// ==== MODEL START
// PRISM MOTH (COSMIC): a crystal death-moth. A bristling obsidian-plum thorax with a bone-white SKULL marked on
// its back (glowing pinprick eyes in the sockets), a low hunting head with huge glowing magenta compound eyes
// narrowed under armoured brows, crystal fangs and swept-back bladed antennae. Two raptorial SCYTHE forelegs
// with glowing cutting edges, a segmented stinger abdomen, and razor prism wings: dark jewel facets edged in
// light, saw-toothed trailing edges and glowing slit "eyes" that stare from the wings. A crown of crystal
// blades spins above it and a ring of razor shards circles below.
const FUZ = S(0x2a1840), FUZ2 = S(0x1c1030), FUZ3 = S(0x3a2258), INK = S(0x120a1e), INK2 = S(0x0a0612);
const BONE = S(0xd9cfb6), BONE2 = S(0xa89c80), HOLE = P(0x07030c), FANG = S(0xe7dcff);
const FACETS = [S(0x5a1460), S(0x0e4a5e), S(0x3a1f7a), S(0x6e0f2e), S(0x231c46), S(0x1f5470)];
const GM = G(0xff2fd0), GC = G(0x4ff0ff), GV = G(0x9a4dff), GW = G(0xf3dcff);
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
// one flat two-sided triangle (a hair of thickness so both faces show)
const tri = (parent, a, b, c, mat) => {
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C = V(...loc(parent, c));
  const n = new T.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)).normalize().multiplyScalar(0.04);
  const pos = [];
  [[A, B, C, 1], [A, C, B, -1]].forEach(([p, q, r, s]) => [p, q, r].forEach((v) => pos.push(v.x + n.x * s, v.y + n.y * s, v.z + n.z * s)));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
// a crystal prism: hexagonal column + pointed tip
const crystal = (parent, p, dir, len, rad, mat, tipMat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.7, p[1] + d.y * len * 0.7, p[2] + d.z * len * 0.7];
  limb(parent, p, end, rad, rad, mat, 6);
  spike(parent, end, dir, len * 0.3, rad, tipMat || mat, 6);
};
const shard = (parent, p, r, mat, rot) => { const o = new T.OctahedronGeometry(r, 0); o.scale(0.42, 1.7, 0.42); return put(parent, o, mat, p, rot); };
// ---- THORAX: bristling dark fur (spines, not fluff) + the SKULL on its back
const BC = [0, 4.25, 0.1], BR = [1.12, 1.05, 1.08];
put(root, blob(BR[0], BR[1], BR[2], 2), FUZ, BC);
sphereDirs(44).forEach((d, i) => {
  if (d[2] < -0.5 && d[1] > -0.5 && Math.abs(d[0]) < 0.8) return; // (keep the neck clear)
  if (d[1] > 0.55 && Math.abs(d[0]) < 0.6 && d[2] < 0.55) return; // (keep the skull clear)
  const s = surf(BC, BR, d, -0.08);
  spike(root, s.p, [s.n[0], s.n[1] + 0.25, s.n[2] + 0.45], i % 3 ? 0.42 : 0.6, 0.15, [FUZ, FUZ2, FUZ3][i % 3], 4);
});
// the death's-head skull (lies on the top of the thorax, its brow toward the head)
onSurf(root, flat(0.66, 0.08, 0.58, 1), BONE, BC, BR, [0, 1, 0.02], -0.03);
onSurf(root, flat(0.42, 0.07, 0.24, 1), BONE2, BC, BR, [0, 1, 0.42], -0.02); // (jaw)
[-1, 1].forEach((sd) => {
  onSurf(root, flat(0.2, 0.06, 0.17, 1), HOLE, BC, BR, [sd * 0.26, 1, -0.06], 0.03);
  put(root, ball(0.065, 0), GM, surf(BC, BR, [sd * 0.26, 1, -0.06], 0.07).p);
});
onSurf(root, new T.ConeGeometry(0.1, 0.06, 3), HOLE, BC, BR, [0, 1, 0.16], 0.02); // (nose hole)
for (let k = -2; k <= 2; k++) onSurf(root, box(0.07, 0.05, 0.11), HOLE, BC, BR, [k * 0.1, 1, 0.42], 0.04); // (teeth gaps)
// ---- ABDOMEN (curls + sways): dark segments with glowing rings and a crystal stinger
const tail = joint('Tail', [0, 3.75, 0.95], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.6 });
const ap = curvePts([[0, 3.8, 0.9], [0, 3.3, 1.8], [0, 2.75, 2.4], [0, 2.3, 2.75]], 4);
[[0.8, FUZ2], [0.68, INK], [0.52, FUZ2], [0.36, INK]].forEach(([r, m], i) => {
  put(tail, blob(r, r * 0.92, r * 0.85, 1), m, ap[i]);
  const ring = new T.TorusGeometry(r * 0.9, 0.06, 4, 12);
  const rm = put(tail, ring, i % 2 ? GV : GM, ap[i]);
  rm.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, -0.6, 1).normalize());
  spike(tail, [ap[i][0], ap[i][1] + r * 0.8, ap[i][2]], [0, 1, 0.7], 0.4 - i * 0.05, 0.1, INK2, 4);
});
crystal(tail, ap[4], [0, -0.7, 1], 0.9, 0.13, FANG, GM);
// ---- HEAD: low, forward, compound eyes narrowed by heavy brows, crystal fangs
const HC = [0, 3.95, -1.1], HR = [0.74, 0.66, 0.62];
put(root, blob(1.0, 0.8, 0.7, 1), FUZ2, [0, 4.05, -0.6]); // (neck ruff)
put(root, blob(HR[0], HR[1], HR[2], 2), INK, HC);
[-1, 1].forEach((sd) => {
  // big glowing compound eye, a darker inner lattice, and an armoured brow that narrows it into a glare
  put(root, blob(0.5, 0.3, 0.4, 1), GM, [sd * 0.5, 3.98, -1.42], [0, sd * 0.3, sd * 0.42]);
  put(root, box(0.85, 0.2, 0.66), INK2, [sd * 0.46, 4.27, -1.47], [0.22, sd * 0.2, sd * 0.55]);
  put(root, box(0.6, 0.1, 0.4), INK2, [sd * 0.55, 3.7, -1.5], [-0.1, sd * 0.25, -sd * 0.2]); // (lower lid)
  spike(root, [sd * 0.75, 4.45, -1.35], [sd * 0.7, 0.4, 0.9], 0.6, 0.1, INK2, 4); // brow spur
  // crystal fangs (chelicerae) hooking down and inward, glowing tips
  const fp = curvePts([[sd * 0.24, 3.55, -1.5], [sd * 0.3, 3.15, -1.75], [sd * 0.12, 2.8, -1.8]], 3);
  chain(root, fp, 0.11, 0.05, FANG, 5);
  spike(root, fp[3], [-sd * 0.4, -1, 0], 0.22, 0.05, GC, 4);
  // little glowing ocelli on the forehead
  put(root, ball(0.06, 0), GC, [sd * 0.15, 4.42, -1.55]);
});
crystal(root, [0, 4.4, -1.3], [0, 1, 0.55], 0.95, 0.13, FACETS[2], GC); // (a dark crystal horn)
// ---- ANTENNAE (bristle): swept back like horns, bladed barbs, glowing tips
[-1, 1].forEach((sd) => {
  const base = [sd * 0.3, 4.45, -1.25];
  const A = joint(sd < 0 ? 'AntennaN' : 'AntennaP', base, { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 2.2, phase: sd });
  const pts = curvePts([base, [sd * 0.75, 5.35, -1.2], [sd * 1.25, 6.2, -0.6], [sd * 1.5, 6.6, 0.25]], 7);
  chain(A, pts, 0.08, 0.05, INK, 5);
  for (let i = 2; i < pts.length - 1; i++) spike(A, pts[i], [sd * 0.5, -0.3, 1], 0.32 - i * 0.02, 0.05, INK2, 3);
  spike(A, pts[pts.length - 1], [sd * 0.2, 0.3, 1], 0.4, 0.07, GM, 4);
});
// ---- SCYTHE FORELEGS (ArmN / ArmP): raised, folded, a curved crystal blade with a glowing edge
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.62, 3.65, -0.75];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', sh, { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.4, phase: sd });
  const el = [sd * 1.15, 4.45, -1.75];
  put(A, ball(0.2, 1), INK, sh);
  limb(A, sh, el, 0.19, 0.16, INK, 6);
  put(A, blob(0.16, 0.1, 0.5, 1), FACETS[0], [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2 + 0.15, (sh[2] + el[2]) / 2]); // armour
  spike(A, [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2 + 0.05, (sh[2] + el[2]) / 2], [0, -1, -0.3], 0.3, 0.06, FANG, 4);
  put(A, ball(0.19, 1), INK2, el);
  const bl = curvePts([el, [sd * 1.25, 4.0, -2.4], [sd * 1.1, 3.2, -2.65], [sd * 0.8, 2.55, -2.35]], 6);
  chain(A, bl, 0.17, 0.05, FACETS[2], 5);
  // the glowing cutting edge (inner side) + serrated teeth
  const edge = bl.map((p) => [p[0] - sd * 0.08, p[1], p[2] + 0.12]);
  chain(A, edge.slice(1), 0.06, 0.03, GC, 4);
  for (let i = 1; i < bl.length - 1; i++) spike(A, edge[i], [-sd * 0.3, 0.2, 1], 0.24, 0.05, FANG, 3);
  spike(A, bl[bl.length - 1], [-sd * 0.4, -0.6, 0.8], 0.35, 0.06, GM, 4); // (hooked tip)
  spike(A, el, [sd * 0.4, 1, 0.3], 0.45, 0.08, INK2, 4); // elbow spur
});
// ---- FOUR DANGLING HIND LEGS: thin, spined, glowing claws
[0.0, 0.5].forEach((z) => {
  [-1, 1].forEach((sd) => {
    const hip = surf(BC, BR, [sd * 0.45, -1, z], -0.12).p;
    const knee = [hip[0] + sd * 0.55, hip[1] - 0.45, hip[2] + 0.1];
    const foot = [knee[0] + sd * 0.1, knee[1] - 0.75, knee[2] + 0.3];
    limb(root, hip, knee, 0.08, 0.07, INK, 5);
    put(root, ball(0.09, 1), INK2, knee);
    spike(root, knee, [sd * 0.4, 0.8, 0.4], 0.25, 0.05, INK2, 3);
    limb(root, knee, foot, 0.07, 0.04, INK, 5);
    spike(root, foot, [0, -1, 0.3], 0.2, 0.05, GM, 3);
  });
});
// ---- RAZOR PRISM WINGS (flap): dark jewel facets, glowing leading edges, saw-tooth trailing edges,
//      and glowing slit "eyes" on the forewings
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.9, 4.6, 0.3], { type: 'wing', sd });
  const X = (x, y, z) => [sd * (1 + (x - 1) * 0.86), 4.6 + (y - 4.6) * 0.86, z]; // (wings at 86%)
  const fore = [X(1.0, 4.95, 0.3), X(2.4, 6.5, 0.1), X(4.0, 7.75, -0.15), X(6.0, 8.5, -0.45), X(5.0, 7.3, -0.1), X(5.35, 6.65, 0.0),
    X(4.25, 6.1, 0.15), X(4.45, 5.4, 0.25), X(3.25, 5.05, 0.35), X(3.3, 4.5, 0.4), X(1.0, 4.45, 0.4)];
  const hind = [X(1.0, 4.2, 0.45), X(2.7, 4.15, 0.6), X(3.95, 3.55, 0.75), X(4.25, 2.75, 0.85), X(3.45, 2.65, 0.85), X(3.75, 1.45, 1.0),
    X(2.65, 2.3, 0.9), X(2.05, 1.95, 0.85), X(1.2, 3.3, 0.6)];
  const fanWing = (outline, heart, off) => {
    for (let i = 0; i < outline.length - 1; i++) {
      const a = outline[i], b = outline[i + 1];
      const m = [(a[0] + b[0]) / 2 * 0.55 + heart[0] * 0.45, (a[1] + b[1]) / 2 * 0.55 + heart[1] * 0.45, (a[2] + b[2]) / 2 * 0.55 + heart[2] * 0.45];
      tri(w, heart, a, m, FACETS[(i + off) % 6]);
      tri(w, m, a, b, FACETS[(i + off + 3) % 6]);
      tri(w, heart, m, b, FACETS[(i + off + 1) % 6]);
    }
    tri(w, heart, outline[outline.length - 1], outline[0], FACETS[off % 6]);
  };
  fanWing(fore, X(3.1, 5.95, 0.2), 0);
  fanWing(hind, X(2.6, 3.15, 0.7), 2);
  chain(w, fore.slice(0, 4), 0.08, 0.05, GC, 4); // glowing leading edge
  chain(w, hind.slice(0, 4), 0.06, 0.05, GV, 4);
  // dark veins from the root to each tooth
  [fore[3], fore[5], fore[7], hind[3], hind[5]].forEach((t) => limb(w, X(1.0, 4.5, 0.4), t, 0.07, 0.03, INK2, 4));
  // razor tips + teeth
  [[fore[3], [sd * 1, 0.4, -0.15], 0.7], [fore[5], [sd * 1, -0.3, 0.1], 0.4], [fore[7], [sd * 1, -0.5, 0.1], 0.35], [hind[5], [sd * 0.2, -1, 0.1], 0.55], [hind[3], [sd * 1, -0.4, 0.1], 0.35]]
    .forEach(([p, d, l]) => spike(w, p, d, l, 0.08, FANG, 4));
  // the staring wing-eye: dark almond + glowing slit, and a smaller one on the hindwing
  [[X(3.5, 6.25, 0.08), 0.62, GM], [X(2.75, 3.05, 0.72), 0.4, GC]].forEach(([p, r, g]) => {
    const al = put(w, blob(r, r * 0.45, 0.08, 1), INK2, p, [0, 0, sd * 0.45]);
    put(w, blob(r * 0.75, r * 0.14, 0.12, 1), g, p, [0, 0, sd * 0.45]);
    put(w, blob(r * 0.2, r * 0.35, 0.14, 0), GW, p);
    return al;
  });
});
// ---- CROWN OF CRYSTAL BLADES (spins) above it
const halo = joint('Halo', [0, 6.7, 0.0], { type: 'move', axis: [0, 1, 0], spin: 1.5 });
const hr = new T.TorusGeometry(0.95, 0.07, 4, 24); hr.rotateX(Math.PI / 2 - 0.2);
put(halo, hr, GV, [0, 6.7, 0.0]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const p = V(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95).applyAxisAngle(V(1, 0, 0), -0.2);
  spike(halo, [p.x, 6.7 + p.y, p.z], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5], k % 2 ? 0.4 : 0.65, 0.1, k % 2 ? GM : FACETS[2], 4);
}
// ---- RAZOR SHARD RING (spins the other way) circling below it
const orbit = joint('Orbit', [0, 2.2, 0.2], { type: 'move', axis: [0, 1, 0], spin: -0.9 });
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const p = [Math.cos(a) * 2.3, 2.2 + Math.sin(a * 2) * 0.2, 0.2 + Math.sin(a) * 2.3];
  shard(orbit, p, k % 2 ? 0.26 : 0.36, k % 2 ? [GC, GM, GV][k % 3] : FACETS[k % 6], [0.5, a, 0.3]);
}
const or = new T.TorusGeometry(2.3, 0.03, 3, 40); or.rotateX(Math.PI / 2);
put(orbit, or, GM, [0, 2.2, 0.2]);
// ---- VFX
fx('WingN', [-3.4, 5.6, 0.3], 'glitter', { onPart: true, color: 0xff6ae0, color2: 0x7af7ff, rate: 10 });
fx('WingP', [3.4, 5.6, 0.3], 'glitter', { onPart: true, color: 0xff6ae0, color2: 0x7af7ff, rate: 10 });
fx('body', [0, 4.2, 0.1], 'aura', { onPart: true, color: 0xb02aff, color2: 0x3a0a5a, rate: 4 });
fx('Orbit', [0, 2.2, 0.2], 'stars', { onPart: true, color: 0xffffff, color2: 0xff7ae8, rate: 7 });
fx('Halo', [0, 6.7, 0.0], 'lightning', { color: 0xff5ae8, color2: 0x9fefff, rate: 10, light: 6 });
// ---- ITS OWN TRICKS
act('Scythe Slash', 1.5, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.6, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'body', k: 'lift', a: -0.5, c: 'bump', t0: 0.4, t1: 1.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 5, t0: 0, t1: 1.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 5, t0: 0, t1: 1.5 },
]);
act('Wing Flare', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Death Dive', 1.8, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.6, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.7, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.7, t1: 1.6 },
]);
act('Razor Cyclone', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
