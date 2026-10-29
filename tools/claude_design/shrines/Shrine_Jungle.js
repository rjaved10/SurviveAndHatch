// META {"name":"Shrine_Jungle","rarity":"Kit","egg":"Shrine","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[16,14,-24],"look":[0,9,0]}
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

const ST = S(0x8a9a7c), ST2 = S(0x6e7e62), JADE = S(0x2fb07c), JADE2 = S(0x1e8a5c), GOLD = S(0xf4c43a), GOLD2 = S(0xcf981e);
const SNK = S(0x46b04a), SNK2 = S(0x2c7e38), BELLY = S(0xf0d77a), HOOD = S(0x1e6a32), VINE = S(0x2d7a28), LEAF = S(0x4fbf3c), FANG = S(0xffffff), TONG = P(0xff3a6a), DK = P(0x101010);
const TOX = G(0x5aff2a), TOX2 = G(0xc8ff4a), FLW = G(0xff3ac8), FLW2 = G(0xffd23a);
// --- the stepped temple
bx(root, ST2, -7, 7, 0, 1.2, -7, 7);
bx(root, ST, -6, 6, 1.2, 2.4, -6, 6);
inl(root, GOLD2, -6.25, 6.25, 2.4, 2.65, -6.25, 6.25);
// carved blocks on the temple faces (two-tone)
mx((s) => [-4.5, -1.5, 1.5, 4.5].forEach((t) => inl(root, ST2, s * 6, s * 6.1, 1.5, 2.1, t - 0.9, t + 0.9)));
// the jade altar block in the middle (cobras coil either side of it)
bx(root, JADE2, -3.3, 3.3, 2.65, 3.6, -3.3, 3.3);
bx(root, JADE, -2.8, 2.8, 3.6, 6.4, -2.8, 2.8);
inl(root, GOLD, -3.1, 3.1, 6.4, 6.85, -3.1, 3.1);
bx(root, JADE2, -2.2, 2.2, 6.85, 7.6, -2.2, 2.2);
inl(root, GOLD2, -1.6, 1.6, 7.6, 7.9, -1.6, 1.6);
inl(root, TOX, -1.2, 1.2, 7.9, 8.0, -1.2, 1.2);                       // a venom pool on top
// carved gold serpent-idol face + glowing eyes on the altar front
const AF = -2.8;
inl(root, GOLD, -1.9, 1.9, 5.5, 5.9, AF - 0.12, AF); inl(root, GOLD, -0.25, 0.25, 4.0, 5.5, AF - 0.12, AF);
inl(root, GOLD, -1.0, 1.0, 3.75, 4.15, AF - 0.12, AF);
mx((s) => { inl(root, TOX, s * 0.8, s * 1.4, 4.6, 5.1, AF - 0.1, AF); inl(root, GOLD, s * 1.55, s * 1.95, 3.9, 5.5, AF - 0.12, AF);
  pyr(root, GOLD, 0.35, 0.5, [s * 0.6, 3.75, AF - 0.06], [0, -1, 0]); });
mx((s) => inl(root, GOLD, s * 2.8, s * 2.92, 3.9, 5.9, -1.2, 1.2)); // side glyph bars (seen between the coils)
inl(root, GOLD, -1.2, 1.2, 3.9, 5.9, 2.8, 2.92); // back glyph bar
// front stairs up the temple
bx(root, ST, -1.8, 1.8, 0.01, 0.6, -7.8, -7.0); bx(root, ST, -1.8, 1.8, 1.2, 1.8, -6.7, -6.0);
mx((s) => bx(root, GOLD2, s * 1.8, s * 2.25, 0.02, 1.0, -7.8, -7.0));
// --- corner torches on the bottom step
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
  const px = x * 5.6, pz = z * 5.6;
  bx(root, JADE2, px - 0.45, px + 0.45, 2.65, 4.4, pz - 0.45, pz + 0.45);
  inl(root, GOLD, px - 0.6, px + 0.6, 4.4, 4.8, pz - 0.6, pz + 0.6);
  pyr(root, TOX, 0.7, 1.3, [px, 4.8, pz], [0, 1, 0]);
});
// --- vines with glowing flowers down the temple faces (laid flush on the face)
const vine = (x, z, nrm, yTop, yBot, flw) => {
  const z0 = z, z1 = z + nrm * 0.24;
  inl(root, VINE, x - 0.14, x + 0.14, yBot + 0.45, yTop, Math.min(z0, z1), Math.max(z0, z1));
  inl(root, LEAF, x + 0.24, x + 0.78, yTop - 0.75, yTop - 0.45, Math.min(z0, z0 + nrm * 0.2), Math.max(z0, z0 + nrm * 0.2));
  inl(root, LEAF, x - 0.78, x - 0.24, yTop - 1.35 + 0.3 * (yTop - yBot < 1.2), yTop - 1.05 + 0.3 * (yTop - yBot < 1.2), Math.min(z0, z0 + nrm * 0.2), Math.max(z0, z0 + nrm * 0.2));
  inl(root, flw ? FLW : FLW2, x - 0.22, x + 0.22, yBot - 0.03, yBot + 0.45, Math.min(z0, z0 + nrm * 0.3), Math.max(z0, z0 + nrm * 0.3));
};
[[-5.3, 1], [-3.3, 0], [3.3, 1], [5.3, 0]].forEach(([x, f]) => vine(x, -6.0, -1, 2.4, 1.3, f));
[[-4.6, 0], [-2.9, 1], [3.0, 0], [4.7, 1]].forEach(([x, f]) => vine(x, -7.0, -1, 1.2, 0.3, f));
[[-4.0, 1], [4.2, 0]].forEach(([x, f]) => vine(x, 6.0, 1, 2.4, 1.2, f));
[[-3.0, 0], [2.6, 1]].forEach(([x, f]) => vine(x, 7.0, 1, 1.2, 0.3, f));
// moss tops on the bottom step (thin)
inl(root, LEAF, -6.8, -4.6, 1.2, 1.3, -6.8, -6.2); inl(root, LEAF, 4.4, 6.8, 1.2, 1.3, 6.2, 6.8); inl(root, LEAF, 6.2, 6.8, 1.2, 1.3, -2.0, 1.4);
// --- two COBRAS: a square coil on the step, the neck rising, hood flared, head facing front
mx((s) => {
  const cx = s * 4.8, cz = 0.4;
  // the coil: three stacked square rings, smaller as they climb (two-tone bands)
  [[1.3, 2.65, 3.55], [1.12, 3.55, 4.45], [0.92, 4.45, 5.3]].forEach(([h, y0, y1], i) => {
    const m = i % 2 ? SNK2 : SNK, t = 0.75;
    bx(root, m, cx - h, cx + h, y0, y1, cz - h, cz - h + t); bx(root, m, cx - h, cx + h, y0, y1, cz + h - t, cz + h);
    bx(root, m, cx - h, cx - h + t, y0, y1, cz - h + t, cz + h - t); bx(root, m, cx + h - t, cx + h, y0, y1, cz - h + t, cz + h - t);
    inl(root, GOLD, cx - 0.3, cx + 0.3, y0 + 0.3, y1 - 0.3, cz - h - 0.08, cz - h);           // scale marks on the coil front
  });
  // the neck: blocks climbing and leaning in toward the middle
  const neck = [[4.8, 5.3], [4.74, 6.1], [4.66, 6.9], [4.56, 7.7], [4.44, 8.5], [4.3, 9.3], [4.15, 10.1], [4.0, 10.9], [3.88, 11.7], [3.78, 12.5], [3.71, 13.3], [3.68, 14.1]];
  neck.forEach(([x, y], i) => {
    bx(root, i % 2 ? SNK2 : SNK, s * x - 0.5, s * x + 0.5, y, y + 0.8, cz - 0.5, cz + 0.5);
    inl(root, BELLY, s * x - 0.36, s * x + 0.36, y + 0.06, y + 0.74, cz - 0.56, cz - 0.5); // cream belly scales
  });
  // the hood: stepped wide plates behind the head
  const hx = s * 3.75, hz = cz + 0.7;
  bx(root, HOOD, hx - 1.2, hx + 1.2, 12.8, 13.9, hz - 0.2, hz + 0.2);
  bx(root, HOOD, hx - 1.55, hx + 1.55, 13.9, 16.6, hz - 0.2, hz + 0.2);
  bx(root, HOOD, hx - 1.15, hx + 1.15, 16.6, 17.4, hz - 0.2, hz + 0.2);
  bx(root, HOOD, hx - 0.6, hx + 0.6, 17.4, 17.9, hz - 0.2, hz + 0.2);
  // hood front: gold rims down the edges, glowing venom spots up top
  mx((t) => { inl(root, GOLD, hx + t * 1.12, hx + t * 1.5, 14.1, 16.5, hz - 0.28, hz - 0.2); inl(root, TOX2, hx + t * 0.6, hx + t * 1.0, 16.75, 17.2, hz - 0.28, hz - 0.2); });
  // hood back: the cobra's spectacle mark (two gold rings joined)
  mx((t) => { const ox = hx + t * 0.6, y0 = 14.8, y1 = 16;
    inl(root, GOLD, ox - 0.45, ox + 0.45, y0, y0 + 0.2, hz + 0.2, hz + 0.28); inl(root, GOLD, ox - 0.45, ox + 0.45, y1 - 0.2, y1, hz + 0.2, hz + 0.28);
    inl(root, GOLD, ox - 0.45, ox - 0.25, y0 + 0.2, y1 - 0.2, hz + 0.2, hz + 0.28); inl(root, GOLD, ox + 0.25, ox + 0.45, y0 + 0.2, y1 - 0.2, hz + 0.2, hz + 0.28);
     });
  inl(root, GOLD, hx - 0.2, hx + 0.2, 14.6, 14.8, hz + 0.2, hz + 0.28);
  // the head (faces -Z): skull, dark brow cap, snout, open lower jaw, fangs, forked tongue, glowing eyes
  bx(root, SNK, hx - 0.7, hx + 0.7, 14.9, 15.9, cz - 1.5, cz + 0.5);
  inl(root, SNK2, hx - 0.75, hx + 0.75, 15.9, 16.2, cz - 1.3, cz + 0.4);
  bx(root, SNK, hx - 0.5, hx + 0.5, 14.9, 15.5, cz - 2.2, cz - 1.5);
  inl(root, BELLY, hx - 0.5, hx + 0.5, 14.2, 14.55, cz - 2.0, cz - 0.5);
  mx((t) => pyr(root, FANG, 0.22, 0.3, [hx + t * 0.3, 14.9, cz - 2.0], [0, -1, 0]));
  inl(root, TONG, hx - 0.08, hx + 0.08, 14.55, 14.63, cz - 2.6, cz - 1.6);
  mx((t) => Ci(root, TONG, 0.1, 0.08, 0.32, [hx + t * 0.1, 14.59, cz - 2.72], [0, t * 0.5, 0]));
  mx((t) => { inl(root, DK, hx + t * 0.15, hx + t * 0.62, 15.55, 15.85, cz - 1.56, cz - 1.5); inl(root, TOX, hx + t * 0.3, hx + t * 0.6, 15.6, 15.8, cz - 1.6, cz - 1.56); });
  // a vine wound up the neck, a flower on it
  inl(root, VINE, s * 4.72 - 0.5, s * 4.72 + 0.5, 6.4, 6.62, cz + 0.5, cz + 0.6);
  inl(root, VINE, s * 4.3 - 0.5, s * 4.3 + 0.5, 8.9, 9.12, cz + 0.5, cz + 0.6);
  inl(root, FLW, s * 4.3 - 0.2, s * 4.3 + 0.2, 8.4, 8.88, cz + 0.5, cz + 0.68);
});
// --- FLOAT: the venom crystal held between the cobras (spin radius < 2.2)
const FY = 15.4;
const F = joint('Float', [0, FY, 0], {});
gem(F, TOX, TOX, 1.3, 2.3, 2.5, [0, FY, 0]);
for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; Ci(F, TOX2, 0.36, 0.36, 0.36, [Math.cos(a) * 1.6, FY + (i % 2 ? 1.2 : -1.0), Math.sin(a) * 1.6], [PI / 4, 0, PI / 4]); }
// ==== MODEL END
