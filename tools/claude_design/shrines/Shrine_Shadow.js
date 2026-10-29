// META {"name":"Shrine_Shadow","rarity":"Kit","egg":"Shrine","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[16,14,-24],"look":[0,9,0]}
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

const OB = S(0x17121f), OB2 = S(0x261d36), OB3 = S(0x372a4e), GOLD = S(0xf2bc3c), GOLD2 = S(0xc48a22), CHN = S(0x5a5470), DK = S(0x0c0912);
const RUNE = G(0xa24aff), RUNE2 = G(0xff38d0), VOID = G(0x7a2aff), VOID2 = G(0xc890ff);
// --- the base: obsidian steps with a gold band
bx(root, OB, -7, 7, 0, 0.8, -7, 7);
inl(root, GOLD2, -6.6, 6.6, 0.8, 1.05, -6.6, 6.6);
bx(root, OB2, -6.2, 6.2, 1.05, 2.2, -6.2, 6.2);
bx(root, OB, -1.9, 1.9, 0.01, 0.55, -7.9, -7.0); bx(root, OB, -1.9, 1.9, 1.05, 1.6, -6.9, -6.2); // front steps
mx((s) => bx(root, GOLD, s * 1.9, s * 2.25, 0.02, 0.7, -7.9, -7.0));
// glowing runes in the step faces (geometric: dashes + diamonds)
[[-6.2, -1], [6.2, 1]].forEach(([zf, n]) => [-4.6, -2.8, 2.8, 4.6].forEach((x) => {
  inl(root, RUNE, x - 0.6, x + 0.6, 1.3, 1.55, Math.min(zf, zf + n * 0.1), Math.max(zf, zf + n * 0.1));
  nopad(() => C(root, RUNE2, 0.3, 0.3, 0.1, [x, 1.85, zf + n * 0.05], [0, 0, PI / 4])); }));
mx((s) => [-3.6, 0, 3.6].forEach((z) => { inl(root, RUNE, s * 6.2, s * 6.3, 1.3, 1.55, z - 0.6, z + 0.6); nopad(() => C(root, RUNE2, 0.1, 0.3, 0.3, [s * 6.25, 1.85, z], [PI / 4, 0, 0])); }));
// --- the altar (front middle)
bx(root, OB3, -2.9, 2.9, 2.2, 2.8, -3.3, 1.3);
bx(root, OB2, -2.5, 2.5, 2.8, 6.0, -2.9, 0.9);
inl(root, GOLD, -2.9, 2.9, 6.0, 6.45, -3.3, 1.3);
bx(root, OB3, -1.9, 1.9, 6.45, 7.2, -2.3, 0.3);
inl(root, GOLD2, -2.1, 2.1, 7.2, 7.45, -2.5, 0.5);
inl(root, VOID, -1.5, 1.5, 7.45, 7.57, -1.9, -0.1);
mx((s) => inl(root, GOLD, s * 2.5, s * 2.62, 2.8, 6.0, -2.9, -2.4)); // gold corner trims (side faces)
// the altar face: a crown sigil (gold) over a rune column (glow)
const AF = -2.9;
inl(root, GOLD, -1.4, 1.4, 4.8, 5.15, AF - 0.1, AF); [-1.2, 0, 1.2].forEach((x) => pyr(root, GOLD, 0.4, 0.55, [x, 5.15, AF - 0.05], [0, 1, 0]));
inl(root, RUNE, -0.15, 0.15, 3.0, 4.5, AF - 0.1, AF); nopad(() => C(root, RUNE2, 0.55, 0.55, 0.1, [0, 3.75, AF - 0.15], [0, 0, PI / 4]));
mx((s) => { inl(root, RUNE, s * 0.7, s * 1.5, 3.4, 3.6, AF - 0.1, AF); inl(root, RUNE, s * 0.7, s * 1.5, 3.9, 4.1, AF - 0.1, AF); });
// --- the THRONE behind: seat, armrests, a tall spiked back
bx(root, OB2, -3.6, 3.6, 2.2, 4.6, 1.8, 4.6);                  // seat block
inl(root, OB3, -3.0, 3.0, 4.6, 5.0, 1.9, 4.4);                 // cushion slab
mx((s) => { bx(root, OB, s * 3.0, s * 4.0, 4.6, 6.2, 1.6, 4.6); inl(root, GOLD, s * 2.9, s * 4.1, 6.2, 6.55, 1.5, 4.7); nopad(() => C(root, RUNE2, 0.45, 0.45, 0.45, [s * 3.5, 6.87, 1.9], [PI / 4, 0, PI / 4])); });
bx(root, OB, -3.6, 3.6, 4.6, 13.0, 4.6, 5.8);                  // the back
bx(root, OB2, -2.8, 2.8, 13.0, 15.0, 4.7, 5.7);
bx(root, OB, -1.6, 1.6, 15.0, 16.6, 4.8, 5.6);
pyr(root, GOLD, 1.0, 2.4, [0, 16.6, 5.2], [0, 1, 0]);
mx((s) => {
  pyr(root, GOLD, 0.8, 1.7, [s * 2.2, 15.0, 5.2], [0, 1, 0]);
  pyr(root, GOLD2, 0.8, 1.6, [s * 3.2, 13.0, 5.2], [s * 0.25, 1, 0]);
  inl(root, GOLD, s * 3.6, s * 3.78, 4.6, 13.0, 4.8, 5.6);      // gold edge trims
});
// throne back front face: a gold frame and glowing runes (chevrons + diamond)
const TF = 4.6;
inl(root, GOLD2, -2.6, 2.6, 12.0, 12.3, TF - 0.1, TF); inl(root, GOLD2, -2.6, 2.6, 5.2, 5.5, TF - 0.1, TF);
mx((s) => inl(root, GOLD2, s * 2.3, s * 2.6, 5.5, 12.0, TF - 0.1, TF));
nopad(() => C(root, RUNE2, 1.1, 1.1, 0.1, [0, 10.4, TF - 0.05], [0, 0, PI / 4]));
[7.0, 8.3].forEach((y) => mx((s) => nopad(() => C(root, RUNE, 1.3, 0.24, 0.1, [s * 0.55, y, TF - 0.05], [0, 0, s * 0.5]))));
// back face: gold frame + rune bars
[7.0, 9.0, 11.0].forEach((y) => inl(root, RUNE, -1.4, 1.4, y, y + 0.22, 5.8, 5.9));
inl(root, GOLD2, -2.6, 2.6, 12.0, 12.3, 5.8, 5.9); mx((s) => inl(root, GOLD2, s * 2.3, s * 2.6, 5.5, 12.0, 5.8, 5.9));
// --- rune pillars at the four corners, chains rising from them to the throne
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
  const px = x * 5.6, pz = z * 5.6, top = z < 0 ? 7.4 : 9.4;
  bx(root, OB3, px - 0.75, px + 0.75, 2.2, 2.8, pz - 0.75, pz + 0.75);
  bx(root, OB, px - 0.55, px + 0.55, 2.8, top, pz - 0.55, pz + 0.55);
  inl(root, GOLD, px - 0.75, px + 0.75, top, top + 0.4, pz - 0.75, pz + 0.75);
  const zi = pz - z * 0.55, xi = px - x * 0.55; // inner faces
  inl(root, RUNE, px - 0.12, px + 0.12, 3.4, top - 0.6, Math.min(zi, zi - z * 0.1), Math.max(zi, zi - z * 0.1));
  inl(root, RUNE, Math.min(xi, xi - x * 0.1), Math.max(xi, xi - x * 0.1), 3.4, top - 0.6, pz - 0.12, pz + 0.12);
  nopad(() => C(root, RUNE2, 0.75, 0.75, 0.75, [px, top + 0.4 + 0.53, pz], [PI / 4, 0, PI / 4]));
});
// chains: separate links (alternating flat / edge-on, small gaps) from the pillar tops up to the throne back
const chainLinks = (A, B) => {
  const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d), n = Math.floor(L / 0.9);
  const dir = V(d[0], d[1], d[2]).normalize();
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, m = put0(root, box(0.42, L / n - 0.08, 0.16), CHN, [A[0] + d[0] * u, A[1] + d[1] * u, A[2] + d[2] * u]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), dir); m.rotateY(k % 2 ? PI / 2 : 0);
  }
};
mx((s) => { chainLinks([s * 5.45, 8.95, -5.45], [s * 4.05, 12.5, 4.4]); chainLinks([s * 5.45, 10.95, 5.45], [s * 4.1, 13.2, 5.2]); });
// --- FLOAT: the void orb in a glowing halo, the King's crown above it (spin radius < 2.9)
const FY = 11.4;
const F = joint('Float', [0, FY, 0], {});
C(F, VOID, 1.7, 1.7, 1.7, [0, FY, 0], [PI / 4, 0, PI / 4]);
for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, r = 1.85; Ci(F, i % 2 ? RUNE2 : VOID2, 0.28, 0.28, 2 * r * Math.tan(PI / 8) - 0.04, [Math.cos(a) * r, FY, Math.sin(a) * r], [0, -a, 0]); }
const TR = grp(F, [0, FY, 0], [0.4, 0, 0.25]); // a tilted outer orbit ring
for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, r = 2.45; put0(TR, box(0.22, 0.22, 2 * r * Math.tan(PI / 8) - 0.04), RUNE, [Math.cos(a) * r, 0, Math.sin(a) * r], [0, -a, 0]); }
// the crown: a gold octagon band, spikes, gems
const CY = FY + 2.1;
for (let i = 0; i < 8; i++) {
  const a = i * PI / 4 + PI / 8, r = 1.55, ca = Math.cos(a), sa = Math.sin(a);
  Ci(F, GOLD, 0.34, 0.75, 2 * r * Math.tan(PI / 8) + 0.02, [ca * r, CY, sa * r], [0, -a, 0]);
  const aa = i * PI / 4, rr = 1.62;
  pyr(F, i % 2 ? GOLD2 : GOLD, 0.42, i % 2 ? 0.8 : 1.3, [Math.cos(aa) * rr, CY + 0.375, Math.sin(aa) * rr], [0, 1, 0]);
  if (i % 2 === 0) Ci(F, i % 4 ? RUNE2 : RUNE, 0.32, 0.32, 0.1, [ca * (r + 0.22), CY, sa * (r + 0.22)], [0, -a + PI / 2, PI / 4]);
}
// ==== MODEL END
