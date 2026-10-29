// META {"name":"Shrine_Crystal","rarity":"Kit","egg":"Shrine","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[16,14,-24],"look":[0,9,0]}
// ==== MODEL START

ZF_PAD = 0.012;
const PI = Math.PI;
// a box from corner to corner (world coords; inside a joint put() converts)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
// a box by centre + size
const C = (par, mat, sx, sy, sz, p, rot) => put(par, box(sx, sy, sz), mat, p, rot);
// INLAYS / thin decor: built with NO pad, laid exactly flush on a face (the parent's own pad sinks them a hair, < 0.05,
// so they never fill a shared volume, and never share a plane with it either)
const nopad = (f) => { const z = ZF_PAD; ZF_PAD = 0; const m = f(); ZF_PAD = z; return m; };
const inl = (...a) => nopad(() => bx(...a));
const Ci = (...a) => nopad(() => C(...a));
const put0 = (...a) => nopad(() => put(...a));
// mirrored pair (x and -x)
const mx = (f) => [-1, 1].forEach(f);
// a square pyramid (4-sided cone turned so its faces line up with the boxes): base centre p, pointing along dir
const pyr = (par, mat, w, h, p, dir) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const g = new T.ConeGeometry(w * 0.7071, h, 4); g.rotateY(PI / 4);
  const m = new T.Mesh(g, mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(par, p);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(h / 2));
  par.add(m); return m;
};
// an octagonal prism / frustum (gem facets), a flat face to the front: r = corner radius
const oct = (par, mat, rTop, rBot, y0, y1, p) => { const g = new T.CylinderGeometry(rTop, rBot, y1 - y0, 8); g.rotateY(PI / 8);
  return put(par, g, mat, [p ? p[0] : 0, (y0 + y1) / 2, p ? p[2] : 0]); };
// a group at world point p (inside any parent), rotated: build in its local space
const grp = (par, p, rot) => { const q = loc(par, p), g = new T.Group(); g.position.set(q[0], q[1], q[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
// a crystal: a square column turned 45 deg with a pyramid cap, standing on p, tilted [rx, rz]
const crystal = (par, mat, w, h, p, tilt, yaw) => { const g = grp(par, p, [tilt ? tilt[0] : 0, yaw || 0, tilt ? tilt[1] : 0]);
  put(g, box(w, h, w), mat, [0, h / 2, 0], [0, PI / 4, 0]); const c = new T.ConeGeometry(w * 0.7071, w * 1.3, 4); put(g, c, mat, [0, h + w * 0.65, 0]); return g; };
// a gem: an octagonal bipyramid (crown + pavilion), centre p
const gem = (par, matA, matB, r, hTop, hBot, p, rot) => { const g = grp(par, p, rot);
  const a = new T.CylinderGeometry(r * 0.55, r, hTop, 8); a.rotateY(PI / 8); put(g, a, matA, [0, hTop / 2, 0]);
  const b = new T.CylinderGeometry(r, 0.0001, hBot, 8); b.rotateY(PI / 8); put(g, b, matB, [0, -hBot / 2, 0]); return g; };

const RK = S(0x2e2450), RK2 = S(0x45387a), RK3 = S(0x5a4a9a), SIL = S(0xdfe6f2), SIL2 = S(0xa9b4cc);
const CRY = G(0x3ae6ff), CRY2 = G(0xb45aff), CRY3 = G(0xff4ad8), CRY4 = G(0x4a7aff), WHT = G(0xe8fbff);
// --- the gem-cut pedestal: octagon tiers, facets taper like a cut gem
oct(root, RK, 7.4, 7.6, 0, 1.0);
oct(root, RK2, 6.5, 6.9, 1.0, 1.9);
nopad(() => oct(root, SIL2, 5.0, 5.3, 1.9, 2.4));
oct(root, RK, 4.6, 3.4, 2.4, 4.0);          // pavilion: narrow at the bottom ...
oct(root, RK2, 4.2, 4.6, 4.0, 10.4);          // ... the column
nopad(() => oct(root, SIL, 5.2, 4.6, 10.4, 11.2));  // the silver table band
oct(root, RK3, 4.4, 5.0, 11.2, 11.9);         // the crown facet
nopad(() => oct(root, CRY, 3.6, 3.9, 11.9, 12.05)); // the glowing table top
// glow facet lines on the column faces (laid flush on each leaning face)
for (let i = 0; i < 8; i++) {
  const a = i * PI / 4, ap = 4.4 * Math.cos(PI / 8); // apothem in the middle of the column
  const g = grp(root, [Math.sin(a) * ap, 7.2, -Math.cos(a) * ap], [0, -a, 0]);
  g.rotateX(Math.atan2(0.4 * Math.cos(PI / 8), 6.4));
  put0(g, box(0.36, 3.7, 0.1), i % 2 ? CRY2 : CRY, [0, 0.45, -0.05]);
  put0(g, box(1.6, 0.3, 0.1), i % 2 ? CRY : CRY2, [0, 2.45, -0.05]);
  put0(g, box(0.7, 0.7, 0.1), i % 2 ? CRY3 : CRY4, [0, -2.0, -0.05], [0, 0, PI / 4]);
}
// --- four silver CLAW PRONGS at the diagonals, curling in over the table
for (let i = 0; i < 4; i++) {
  const a = PI / 4 + i * PI / 2, ca = Math.cos(a), sa = Math.sin(a);
  const at = (r, y) => [ca * r, y, sa * r];
  const g = (r, y) => grp(root, at(r, y), [0, -a, 0]); // local x = outward
  put0(g(5.85, 2.15), box(1.4, 0.5, 1.4), SIL2, [0, 0, 0]);          // the foot
  put(g(5.85, 3.35), box(0.9, 1.9, 0.9), SIL, [0, 0, 0]);             // the upright ...
  put0(g(5.85, 4.6), box(1.15, 0.6, 1.15), SIL2, [0, 0, 0]);          // ... a knuckle band ...
  put(g(5.85, 8.35), box(0.9, 6.9, 0.9), SIL, [0, 0, 0]);             // ... the upright
  put0(g(5.225, 4.6), box(0.1, 0.42, 0.42), CRY3, [-0.05, 0, 0], [PI / 4, 0, 0]); // the band's gem (inner face)
  put(g(5.7, 12.35), box(0.85, 1.1, 0.85), SIL, [0, 0, 0]);
  put0(g(5.55, 13.125), box(1.0, 0.45, 1.0), SIL2, [0, 0, 0]);
  put(g(5.35, 13.95), box(0.8, 1.2, 0.8), SIL, [0, 0, 0]);
  put(g(4.95, 15.05), box(0.72, 1.0, 0.72), SIL, [0, 0, 0]);
  pyr(root, SIL, 0.62, 1.8, at(4.85, 15.55), [-ca * 0.8, 1, -sa * 0.8]);
}
// --- crystal clusters bursting out of the base (between the prongs)
const cl = (ang, big) => {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const tl = (dx, dz) => [dz, -dx]; // tilt toward (dx, dz)
  crystal(root, big ? CRY : CRY4, 1.3, big ? 4.2 : 3.0, [ca * 6.0, 1.85, sa * 6.0], tl(ca * 0.38, sa * 0.38));
  mx((t) => crystal(root, t > 0 ? CRY2 : CRY3, t > 0 ? 0.8 : 0.7, (big ? 2.4 : 1.8) * (t > 0 ? 1 : 0.8),
    [ca * 6.0 - sa * 1.15 * t, 1.85, sa * 6.0 + ca * 1.15 * t], tl(ca * 0.55 - sa * 0.3 * t, sa * 0.55 + ca * 0.3 * t)));
};
cl(0, true); cl(PI, true); cl(PI / 2, true); cl(-PI / 2, false);
// --- FLOAT: the heart-gem with orbiting shards (spin radius < 3.4)
const FY = 16.6;
const F = joint('Float', [0, FY, 0], {});
gem(F, CRY, CRY4, 1.9, 1.2, 2.8, [0, FY + 0.2, 0]);
nopad(() => oct(F, WHT, 0.9, 1.04, FY + 1.4, FY + 1.5, [0, 0, 0]));
for (let i = 0; i < 6; i++) {
  const a = i * PI / 3, r = 2.75, y = FY + (i % 2 ? 0.9 : -0.6);
  gem(F, i % 2 ? CRY2 : CRY3, i % 2 ? CRY2 : CRY3, 0.32, 0.45, 0.7, [Math.cos(a) * r, y, Math.sin(a) * r], [0.3 * (i % 2 ? 1 : -1), 0, 0.2]);
}
// ==== MODEL END
