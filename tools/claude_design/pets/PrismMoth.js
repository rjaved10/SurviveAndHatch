// META {"name":"Prism Moth","rarity":"Cosmic","egg":"Crystal","anim":"Bird","accent":"#ff9df5","bg":"#14112a","cam":[0,4.6,20],"look":[0,4.2,0]}
// ==== MODEL START
// PRISM MOTH (COSMIC): a round fluffy lavender moth that hovers on huge stained-glass crystal wings - every facet
// a different rainbow colour, edged in glowing light with glowing gems at the tips - feathery antennae with
// glowing tips, a prism crystal on its brow, a spinning starlight halo and a ring of crystal shards orbiting below.
const FUZ = S(0xb9a3f0), FUZ2 = S(0x9d85e0), FUZ3 = S(0xd2c2ff), INK = S(0x3a2d6a), INK2 = S(0x2a1f52);
const FACETS = [S(0xff8fd0), S(0x7fe6ff), S(0xfff07a), S(0xb58cff), S(0x8dffc0), S(0xffb07a)];
const GW = G(0xffffff), GC = G(0x7af7ff), GP = G(0xff7ae8), GV = G(0xb07bff), GY = G(0xfff27a);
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
  const n = new T.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)).normalize().multiplyScalar(0.035);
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
// ---- BODY: a fluffy round thorax-head with a striped abdomen tucked behind
const BC = [0, 4.1, 0.0], BR = [1.35, 1.4, 1.3];
put(root, blob(BR[0], BR[1], BR[2], 2), FUZ, BC);
// fluff tufts all over (not on the face)
sphereDirs(56).forEach((d, i) => {
  if (d[2] < -0.45 && d[1] > -0.55 && Math.abs(d[0]) < 0.75) return;
  const s = surf(BC, BR, d, -0.12);
  put(root, blob(0.34, 0.34, 0.34, 1), [FUZ, FUZ2, FUZ3][i % 3], s.p);
});
// fluffy collar ruff round the front-bottom
for (let k = 0; k < 9; k++) {
  const a = -Math.PI * 0.85 + (k / 8) * Math.PI * 0.7 - Math.PI * 0.15;
  const s = surf(BC, BR, [Math.cos(a) * 0.9, -0.6, Math.sin(a) * 0.9], -0.05);
  put(root, blob(0.3, 0.22, 0.3, 1), FUZ3, [s.p[0], s.p[1] - 0.05, s.p[2]]);
}
const AB = [0, 3.15, 1.15];
put(root, blob(0.85, 0.9, 1.0, 2), FUZ2, AB);
[0.75, 1.05, 1.35, 1.65].forEach((z, i) => {
  const r = Math.sqrt(Math.max(0.05, 1 - ((z - AB[2]) / 1.0) ** 2));
  const g = new T.TorusGeometry(0.86 * r, 0.08, 4, 14); g.scale(1, 0.92 / 0.86 * 1, 1);
  put(root, g, i % 2 ? GV : FUZ3, [0, AB[1], z]);
});
spike(root, [0, 3.0, 2.05], [0, -0.4, 1], 0.5, 0.25, FUZ2, 5);
// ---- FACE
[-1, 1].forEach((sd) => {
  const e = surf(BC, BR, [sd * 0.42, 0.12, -1], -0.08);
  eye(root, e.p, [e.n[0] * 0.85, e.n[1], e.n[2]], 0.46, 0x2a1060);
});
[-1, 1].forEach((sd) => onSurf(root, flat(0.24, 0.05, 0.16, 1), P(0xff86c0), BC, BR, [sd * 0.72, -0.25, -0.8], -0.01));
const smile = new T.TorusGeometry(0.13, 0.035, 4, 10, Math.PI); smile.rotateZ(Math.PI);
put(root, smile, P(0x4a2a6a), surf(BC, BR, [0, -0.28, -1], -0.01).p);
// brow prism crystal + two little side crystals
const cb = surf(BC, BR, [0, 0.85, -0.5], -0.1).p;
crystal(root, cb, [0, 1, -0.15], 1.35, 0.22, FACETS[1], GW);
crystal(root, [cb[0] + 0.28, cb[1] - 0.05, cb[2] + 0.1], [0.5, 1, 0], 0.75, 0.13, FACETS[0], GP);
crystal(root, [cb[0] - 0.28, cb[1] - 0.05, cb[2] + 0.1], [-0.5, 1, 0], 0.75, 0.13, FACETS[0], GP);
// ---- ANTENNAE (bob): feathery, glowing tips
[-1, 1].forEach((sd) => {
  const base = surf(BC, BR, [sd * 0.35, 0.9, -0.3], -0.1).p;
  const A = joint(sd < 0 ? 'AntennaN' : 'AntennaP', base, { type: 'move', axis: [1, 0, 0], amp: 0.15, speed: 2.4, phase: sd });
  const pts = curvePts([base, [sd * 0.75, 6.1, -0.75], [sd * 1.25, 6.75, -0.9], [sd * 1.75, 6.95, -0.7]], 8);
  chain(A, pts, 0.07, 0.05, INK, 5);
  for (let i = 2; i < pts.length - 1; i += 1) { // feathery barbs
    const p = pts[i];
    [-1, 1].forEach((t) => limb(A, p, [p[0] + sd * 0.12, p[1] + 0.22 * (t > 0 ? 1 : -0.4), p[2] + t * 0.18], 0.035, 0.02, INK2, 3));
  }
  put(A, ball(0.17, 1), GC, pts[pts.length - 1]);
});
// ---- LEGS: six little dangling legs (it's always flying)
[-0.45, 0.0, 0.45].forEach((z, i) => {
  [-1, 1].forEach((sd) => {
    const hip = surf(BC, BR, [sd * 0.4, -1, z * 0.9], -0.15).p;
    const knee = [hip[0] + sd * 0.35, hip[1] - 0.5, hip[2] + z * 0.3];
    const foot = [knee[0] + sd * 0.05, knee[1] - 0.55, knee[2] + 0.15];
    limb(root, hip, knee, 0.08, 0.07, INK, 5);
    put(root, ball(0.08, 1), INK2, knee);
    limb(root, knee, foot, 0.07, 0.05, INK, 5);
    put(root, ball(0.07, 1), GP, foot);
  });
});
// ---- CRYSTAL WINGS (flap): stained-glass facets, glowing edges, glowing gems at the tips
[-1, 1].forEach((sd) => {
  const sh = [sd * 0.95, 4.45, 0.35];
  const w = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const X = (x, y, z) => [sd * x, y, z];
  // forewing outline (from the root, round the tip) and hindwing outline
  const fore = [X(1.0, 4.75, 0.35), X(2.3, 6.4, 0.15), X(3.7, 7.6, -0.05), X(4.9, 7.35, 0.0), X(5.15, 6.3, 0.15), X(4.6, 5.2, 0.35), X(3.3, 4.55, 0.45), X(1.0, 4.35, 0.4)];
  const hind = [X(1.0, 4.2, 0.45), X(2.6, 4.15, 0.55), X(3.9, 3.7, 0.7), X(4.25, 2.75, 0.85), X(3.4, 1.95, 0.95), X(2.2, 2.25, 0.85), X(1.15, 3.35, 0.6)];
  // facets: a fan of triangles from a heart point in each wing, each facet its own colour
  const fanWing = (outline, heart, off) => {
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length];
      const m = [(a[0] + b[0]) / 2 * 0.55 + heart[0] * 0.45, (a[1] + b[1]) / 2 * 0.55 + heart[1] * 0.45, (a[2] + b[2]) / 2 * 0.55 + heart[2] * 0.45];
      tri(w, heart, a, m, FACETS[(i + off) % 6]);
      tri(w, m, a, b, FACETS[(i + off + 3) % 6]);
      tri(w, heart, m, b, FACETS[(i + off + 1) % 6]);
    }
    // glowing leading + outer edges
    chain(w, outline.slice(1, outline.length - 1), 0.06, 0.05, GC, 4);
  };
  fanWing(fore, X(3.0, 5.85, 0.2), 0);
  fanWing(hind, X(2.6, 3.2, 0.7), 2);
  // wing veins (dark) from the root
  [fore[2], fore[4], hind[3]].forEach((t) => limb(w, X(1.0, 4.45, 0.4), t, 0.07, 0.035, INK2, 4));
  // glowing gem eyespots + tip gems
  [[X(3.6, 6.3, 0.05), GP, 0.32], [X(2.9, 3.0, 0.68), GY, 0.26]].forEach(([p, g, r]) => {
    const gem = new T.OctahedronGeometry(r, 0); gem.scale(1, 1.3, 0.45);
    put(w, gem, g, p);
    const rg = new T.TorusGeometry(r * 1.25, 0.05, 3, 12);
    put(w, rg, GW, p);
  });
  [[fore[3], GW, 0.24], [fore[4], GC, 0.18], [hind[3], GP, 0.18], [hind[4], GW, 0.2]].forEach(([p, g, r]) => {
    const t = new T.OctahedronGeometry(r, 0); t.scale(1, 1.4, 1);
    put(w, t, g, p);
  });
});
// ---- STARLIGHT HALO (spins)
const halo = joint('Halo', [0, 6.75, 0.1], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.5 });
const hr = new T.TorusGeometry(0.95, 0.07, 4, 24); hr.rotateX(Math.PI / 2 - 0.25);
put(halo, hr, S(0xffd66b), [0, 6.75, 0.1]); // (studded gold ring; its stars glow)
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = V(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95).applyAxisAngle(V(1, 0, 0), -0.25);
  const st = new T.OctahedronGeometry(0.16, 0); st.scale(0.5, 1.4, 0.5);
  put(halo, st, k % 2 ? GW : GP, [p.x, 6.75 + p.y, 0.1 + p.z]);
}
// ---- ORBITING SHARDS (spin) circling below it
const orbit = joint('Orbit', [0, 2.15, 0.3], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: -0.9 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [Math.cos(a) * 1.85, 2.15 + Math.sin(a * 2) * 0.2, 0.3 + Math.sin(a) * 1.85];
  const sh = new T.OctahedronGeometry(0.26, 0); sh.scale(0.6, 1.5, 0.6);
  put(orbit, sh, k % 2 ? [GC, GP, GY, GV, GW][k] : FACETS[k], p); // (alternating solid + glowing shards)
}
const or = new T.TorusGeometry(1.85, 0.03, 3, 40); or.rotateX(Math.PI / 2);
put(orbit, or, GV, [0, 2.15, 0.3]);
// ---- ITS OWN TRICKS
act('Flutter Rise', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 6, t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 2.6, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0.2, t1: 2.0 },
  { p: 'AntennaN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'AntennaP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Prism Spin', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0, t1: 2.0 },
]);
act('Wing Shimmer', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.15, c: 'wave', f: 9, t0: 0.3, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.15, c: 'wave', f: 9, t0: 0.3, t1: 1.8 },
  { p: 'Halo', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.0 },
]);
act('Loop the Loop', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: Math.PI * 2, c: 'ramp', t0: 0.1, t1: 1.6 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 5, t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 5, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
