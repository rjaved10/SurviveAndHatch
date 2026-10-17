// ==== LIB START
// Shared helpers for every Claude Design pet (pasted into each board by make_board.py, and run again by
// pet_export.js so the exported mesh is exactly the board). Needs: T (three r128), S(hex) studded material,
// P(hex) plain material (eyes, glints, cheeks), G(hex) glow material (-> Neon in Roblox).
// Coordinates are always WORLD (design units, ground at y = 0, the pet faces -Z). Inside a joint the helpers
// convert to the joint's space, so moving parts are built exactly like the body.
const V = (x, y, z) => new T.Vector3(x, y, z);
const root = new T.Group();
const parts = []; // { name, g, motion }
// THE PET'S OWN TRICKS (played on the board AND in the game: exported as data, ClientFX plays the same curves).
// act(name, seconds, tracks); a track = { p: 'body' | part name, k: 'rot' | 'lift', ax: [x,y,z] (rot axis),
//   a: amount (radians, or design units for lift), c: 'bump' | 'hold' | 'wave' | 'ramp', f: waves per second,
//   t0, t1: when (seconds) }
const acts = [];
const act = (name, dur, tracks) => acts.push({ name, dur, tracks });
const actEnv = (tr, t) => {
  const u = (t - (tr.t0 || 0)) / ((tr.t1 ?? 1e9) - (tr.t0 || 0));
  if (u < 0 || u > 1) return 0;
  const ss = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
  if (tr.c === 'bump') return Math.sin(Math.PI * u);
  if (tr.c === 'ramp') return ss(u);
  const hold = ss(u / 0.2) * ss((1 - u) / 0.2);
  if (tr.c === 'wave') return hold * Math.sin(2 * Math.PI * (tr.f || 1) * (t - (tr.t0 || 0)));
  return hold;
};
const loc = (parent, p) => (parent.userData.joint ? [p[0] - parent.userData.joint[0], p[1] - parent.userData.joint[1], p[2] - parent.userData.joint[2]] : p);
const joint = (name, pos, motion) => { // a moving part (Roblox: its own MeshPart, swinging round pos)
  const g = new T.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.userData.joint = pos;
  root.add(g);
  parts.push({ name, g, motion: motion || {} });
  return g;
};
const put = (parent, geo, mat, p, rot) => {
  const m = new T.Mesh(geo, mat);
  if (p) { const q = loc(parent, p); m.position.set(q[0], q[1], q[2]); }
  if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(m);
  return m;
};
const blob = (sx, sy, sz, det) => { const g = new T.IcosahedronGeometry(1, det ?? 1); g.scale(sx, sy, sz); return g; };
const ball = (r, det) => blob(r, r, r, det ?? 2);
const box = (sx, sy, sz) => new T.BoxGeometry(sx, sy, sz);
const cone = (rad, h, seg) => new T.ConeGeometry(rad, h, seg || 5);
const spike = (parent, p, dir, len, rad, mat, seg) => { // a cone from p pointing along dir
  const m = new T.Mesh(cone(rad, len, seg || 5), mat);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, p);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return m;
};
const limb = (parent, a, b, r1, r2, mat, seg) => { // a faceted tapering segment from a to b
  const A = V(...loc(parent, a)), B = V(...loc(parent, b));
  const d = B.clone().sub(A);
  const m = new T.Mesh(new T.CylinderGeometry(r2, r1, d.length(), seg || 7), mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(d.multiplyScalar(0.5));
  parent.add(m);
  return m;
};
const chain = (parent, pts, r1, r2, mat, seg) => { // a tube through points, round knuckles at the bends
  for (let i = 0; i < pts.length - 1; i++) {
    const ra = r1 + (r2 - r1) * (i / (pts.length - 1)), rb = r1 + (r2 - r1) * ((i + 1) / (pts.length - 1));
    limb(parent, pts[i], pts[i + 1], ra, rb, mat, seg);
    if (i > 0) put(parent, blob(ra, ra, ra, 1), mat, pts[i]);
  }
};
const curvePts = (arr, n) => new T.CatmullRomCurve3(arr.map((a) => V(a[0], a[1], a[2]))).getPoints(n).map((v) => [v.x, v.y, v.z]);
const flat = (sx, sy, sz, det) => blob(sx, sy, sz, det ?? 1); // (a squashed blob: spots, patches, leaves)
// a cute cartoon eye on a surface: white, big dark pupil, two glints. at = centre, n = outward normal
const eye = (parent, at, n, r, irisHex) => {
  const N = V(n[0], n[1], n[2]).normalize();
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), N);
  parent.add(g);
  const m = (geo, mat, z, x, y) => { const k = new T.Mesh(geo, mat); k.position.set(x || 0, y || 0, z); g.add(k); return k; };
  m(blob(r, r * 1.1, r * 0.45, 2), P(0xffffff), 0);
  m(blob(r * 0.78, r * 0.88, r * 0.4, 2), P(irisHex ?? 0x1a1420), r * 0.12, 0, -r * 0.06);
  m(blob(r * 0.26, r * 0.26, r * 0.12, 1), P(0xffffff), r * 0.42, r * 0.28, r * 0.32);
  m(blob(r * 0.13, r * 0.13, r * 0.08, 1), P(0xffffff), r * 0.42, -r * 0.24, -r * 0.3);
  return g;
};
// points spread evenly over a sphere (Fibonacci): [x,y,z] unit vectors
const sphereDirs = (n) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
    out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return out;
};
// ==== LIB END
