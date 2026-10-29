// META {"name":"Shrine_Volcano","rarity":"Kit","egg":"Shrine","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[16,14,-24],"look":[0,9,0]}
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

const OBS = S(0x1e1720), OBS2 = S(0x2c2230), BAS = S(0x4a3a34), BAS2 = S(0x5e4a40), BONE = S(0xf2e4c6), BONE2 = S(0xd2bc96), SCOR = S(0x6a5646);
const LAVA = G(0xff4a10), LAVA2 = G(0xff9a1a), HOT = G(0xffe04a);
// --- the altar: obsidian foot, basalt step, lava seams in the gap
bx(root, OBS, -7, 7, 0, 1, -7, 7);
bx(root, BAS, -6.2, 6.2, 1, 2.2, -6.2, 6.2);
mx((s) => { inl(root, LAVA, s * 6.6 - 0.2, s * 6.6 + 0.2, 1.0, 1.1, -5.4, 5.4); inl(root, LAVA, -5.4, 5.4, 1.0, 1.1, s * 6.6 - 0.2, s * 6.6 + 0.2); });
// lava veins down the basalt step's faces
mx((s) => { [[-4.6, 1.2], [3.8, 1.5]].forEach(([z, h]) => inl(root, LAVA, s * 6.2, s * 6.32, 2.2 - h, 2.2, z - 0.12, z + 0.12)); });
[[-4.8, 1.3], [4.4, 1.0]].forEach(([x, h]) => inl(root, LAVA, x - 0.12, x + 0.12, 2.2 - h, 2.2, -6.32, -6.2));
// basalt step slabs (two-tone) on the step top, around the skull
mx((s) => { inl(root, BAS2, s * 4.1, s * 5.9, 2.2, 2.5, -5.9, -3.6); inl(root, BAS2, s * 4.1, s * 5.9, 2.2, 2.5, -0.4, 2.6); });
// --- obsidian braziers at the back corners, fire on top
mx((s) => {
  bx(root, OBS2, s * 4.3, s * 6.0, 2.2, 3.0, 3.9, 5.6); bx(root, OBS, s * 4.5, s * 5.8, 3.0, 6.2, 4.1, 5.4); bx(root, OBS2, s * 4.2, s * 6.1, 6.2, 6.9, 3.8, 5.7);
  inl(root, LAVA, s * 4.55, s * 5.75, 6.9, 7.05, 4.15, 5.35);
  pyr(root, LAVA2, 0.85, 1.9, [s * 5.3, 7.05, 4.95], [0, 1, 0]); pyr(root, HOT, 0.4, 1.0, [s * 4.78, 7.05, 4.4], [0, 1, 0]);
  [4.0, 5.2].forEach((y) => inl(root, LAVA, s * 5.8, s * 5.92, y, y + 0.25, 4.35, 5.15));
});
// --- the SKULL (faces -Z), lower jaw on the step, upper skull raised: an open roaring mouth
const ZJ = -4.7; // chin front
// lower jaw: a U of bone (two bars + chin + back), lava pooled inside it
mx((s) => bx(root, BONE2, s * 2.3, s * 3.3, 2.2, 3.6, ZJ, 4.4));
bx(root, BONE2, -2.3, 2.3, 2.2, 3.4, ZJ, ZJ + 1.0);
bx(root, BONE2, -2.3, 2.3, 2.2, 3.4, 3.4, 4.4);
inl(root, LAVA, -2.3, 2.3, 2.2, 3.0, ZJ + 1.0, 3.4);
[[-1.2, -2.5], [0.9, -0.6], [-0.3, 1.6], [1.4, 2.6]].forEach(([x, z]) => inl(root, HOT, x - 0.35, x + 0.35, 3.0, 3.12, z - 0.35, z + 0.35));
// lower teeth
[-1.7, -0.7, 0.7, 1.7].forEach((x) => pyr(root, BONE, 0.55, 0.75, [x, 3.4, ZJ + 0.4], [0, 1, 0]));
mx((s) => [-3.4, -2.2, -1.0].forEach((z) => pyr(root, BONE, 0.55, 0.7, [s * 2.8, 3.6, z], [0, 1, 0])));
// jaw hinges at the back
mx((s) => bx(root, BONE2, s * 2.35, s * 3.45, 3.6, 5.4, 1.8, 4.2));
// lava spilling over the chin into the basin
inl(root, LAVA, -0.35, 0.35, 3.4, 3.5, ZJ, ZJ + 1.0); inl(root, LAVA, -0.35, 0.35, 2.8, 3.5, ZJ - 0.1, ZJ);
// the lava basin in front of the chin: a basalt rim, lava inside
bx(root, BAS2, -3.0, 3.0, 2.2, 3.0, -6.3, -5.8); mx((s) => bx(root, BAS2, s * 2.4, s * 3.0, 2.2, 3.0, -5.8, ZJ - 0.05));
inl(root, LAVA, -2.4, 2.4, 2.2, 2.8, -5.8, ZJ - 0.05);
[[-1.4, -5.3], [1.1, -5.1]].forEach(([x, z]) => inl(root, HOT, x - 0.3, x + 0.3, 2.8, 2.9, z - 0.25, z + 0.25));
// upper skull: cranium at the back, a long snout to the front
bx(root, BONE, -3.6, 3.6, 5.4, 9.8, 0.2, 4.8);                 // cranium
bx(root, BONE2, -3.0, 3.0, 9.8, 10.6, 0.8, 4.4);               // crest step
bx(root, BONE, -2.7, 2.7, 5.4, 7.8, -4.8, 0.25);                // snout
bx(root, BONE, -2.2, 2.2, 5.6, 7.3, -5.6, -4.75);               // snout tip
inl(root, BONE2, -0.8, 0.8, 7.8, 8.2, -4.4, 0.2);               // nasal ridge
inl(root, BONE2, -2.75, 2.75, 5.2, 5.4, -4.6, 0.3);             // upper lip line (darker)
// upper teeth hanging into the mouth
[-1.4, -0.45, 0.45, 1.4].forEach((x) => pyr(root, BONE, 0.55, 1.0, [x, 5.6, -5.15], [0, -1, 0]));
mx((s) => [-3.9, -2.8, -1.6, -0.4].forEach((z) => pyr(root, BONE, 0.6, 0.85, [s * 2.3, 5.2, z], [0, -1, 0])));
// nostrils (scorched)
mx((s) => inl(root, SCOR, s * 0.6, s * 1.5, 6.3, 7.0, -5.7, -5.6));
// eye sockets on the cranium front, burning; heavy angry brows
mx((s) => {
  inl(root, OBS, s * 1.0, s * 3.0, 7.95, 9.3, 0.08, 0.2);
  inl(root, LAVA2, s * 1.3, s * 2.7, 8.1, 9.1, -0.02, 0.08);
  inl(root, HOT, s * 1.55, s * 2.1, 8.4, 8.9, -0.08, -0.02);
  Ci(root, BONE2, 2.6, 0.55, 0.7, [s * 2.0, 9.95, -0.15], [0, 0, -s * 0.22]);
  // lava pouring from the eye: along the snout top, over the snout's front, along the tip, down its face, then falling
  inl(root, LAVA, s * 1.75, s * 2.15, 7.8, 7.92, -4.8, 0.06);
  inl(root, LAVA, s * 1.75, s * 2.15, 7.3, 7.92, -4.92, -4.8);
  inl(root, LAVA, s * 1.75, s * 2.15, 7.3, 7.42, -5.6, -4.8);
  inl(root, LAVA, s * 1.75, s * 2.15, 5.6, 7.42, -5.72, -5.6);
  inl(root, LAVA2, s * 1.72, s * 2.18, 2.8, 5.6, -5.72, -5.45);  // the falling lava (lands in the basin)
  // side windows of the skull (burning), scorch marks
  inl(root, OBS, s * 3.6, s * 3.72, 6.0, 8.6, 1.0, 3.8); inl(root, LAVA2, s * 3.72, s * 3.8, 6.4, 8.2, 1.4, 3.4);
  inl(root, SCOR, s * 2.7, s * 2.82, 6.0, 6.7, -3.6, -1.6);
  // crest horns (obsidian) on the back of the skull
  pyr(root, OBS, 1.0, 1.8, [s * 2.2, 10.6, 3.4], [s * 0.35, 1, 0.3]); pyr(root, OBS, 0.8, 1.3, [s * 1.0, 10.6, 3.9], [s * 0.15, 1, 0.4]);
  // bone ridges on the back of the skull
  inl(root, BONE2, s * 0.3, s * 3.3, 6.0, 6.4, 4.8, 4.95); inl(root, BONE2, s * 0.3, s * 3.3, 9.0, 9.4, 4.8, 4.95);
});
// natural lava cracks (a jagged main split + stair-stepped diagonal branches) on the crest top and the back of the skull
const stair = (x, y, dx, dy, n, w) => { const o = []; for (let k = 0; k < n; k++) o.push([x + dx * k, y + dy * k, w]); return o; };
// one long fissure running diagonally across each face, with a short fork (asymmetric: it reads as a crack, not a mark)
const backCrack = [...stair(-2.7, 6.6, 0.24, 0.1, 22, 0.24), ...stair(-0.3, 7.7, -0.2, 0.17, 5, 0.2), ...stair(1.6, 8.3, 0.18, -0.16, 4, 0.2)];
backCrack.forEach(([x, y, w]) => inl(root, LAVA, x - w / 2, x + w / 2, y - w / 2, y + w / 2, 4.8, 4.92));
const topCrack = [...stair(-2.5, 1.2, 0.24, 0.135, 16, 0.24), ...stair(-0.6, 2.5, -0.2, 0.18, 4, 0.2)];
topCrack.forEach(([x, z, w]) => inl(root, LAVA, x - w / 2, x + w / 2, 10.6, 10.72, z - w / 2, z + w / 2));
// --- bone TUSKS sweeping up out of the jaw sides
mx((s) => {
  const segs = [[3.75, 3.3, -3.4, 1.1], [4.45, 4.25, -3.75, 1.0], [4.95, 5.3, -4.0, 0.9], [5.2, 6.4, -4.1, 0.8], [5.2, 7.4, -4.0, 0.7], [4.95, 8.3, -3.8, 0.6]];
  segs.forEach(([x, y, z, w]) => C(root, BONE, w, 1.15, w, [s * x, y, z]));
  pyr(root, BONE, 0.55, 1.3, [s * 4.85, 8.85, -3.7], [-s * 0.35, 1, 0.15]);
  [1, 3].forEach((i) => { const [x, y, z, w] = segs[i]; Ci(root, BONE2, w + 0.12, 0.25, w + 0.12, [s * x, y, z]); }); // bands
});
// --- FLOAT: the magma heart in a cage of rock shards (spins + bobs; keep within r 3.2 of the axis)
const FY = 15.2;
const F = joint('Float', [0, FY, 0], {});
C(F, LAVA, 2.1, 2.1, 2.1, [0, FY, 0], [PI / 4, 0, PI / 4 - 0.17]);
pyr(F, HOT, 1.0, 1.2, [0, FY + 1.75, 0], [0, 1, 0]); pyr(F, LAVA2, 1.0, 1.2, [0, FY - 1.75, 0], [0, -1, 0]);
for (let i = 0; i < 6; i++) {
  const a = i * PI / 3 + 0.3, r = 2.45, up = i % 2 ? 0.55 : -0.45;
  const g = grp(F, [Math.cos(a) * r, FY + up, Math.sin(a) * r], [0, -a, (i % 2 ? 1 : -1) * 0.25]);
  put0(g, box(0.75, 1.9, 0.9), i % 3 === 0 ? OBS : OBS2, [0, 0, 0]);
  put0(g, box(0.1, 1.2, 0.5), LAVA2, [-0.425, 0.1, 0]);          // the glowing inner face
  const c = new T.ConeGeometry(0.5, 0.8, 4); c.rotateY(PI / 4); put0(g, c, i % 3 === 0 ? OBS : OBS2, [0, 1.35, 0]);
}
// ==== MODEL END
