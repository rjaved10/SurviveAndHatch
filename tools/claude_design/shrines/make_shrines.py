"""python make_shrines.py -> shrines/Shrine_<Key>.js
BOSS SHRINES v2 (owner 2026-10-28: "make the shrines 10x better looking plus make sure nothing is overlapping").
The way to start a boss fight: walk up to the gate, a themed shrine stands in front of it with a "FIGHT" prompt.
1 unit = 1 stud, ground y = 0, faces -Z, footprint about 14 x 14, 18-22 tall. Block-built like the pets and gates
(BLOCK_GUIDE.md): layered, two-tone, slopes / pyramids, chunky detail, saturated glow.
Pieces: Body (studded) + GlowBody, and the floating top piece is its own joint 'Float' (the game spins it round the
vertical axis through the joint and bobs it): every Float piece stays inside FLOAT_R of that axis and clear of the base.
  Volcano = the Molten Guardian's FIRE ALTAR: a bone T-rex skull with its jaw open on a basalt + obsidian altar, lava
            pouring from its eye sockets down its snout into a lava basin, lava pooled in its jaw, big bone tusks,
            obsidian fire braziers; floating: a magma heart wrapped in rock shards
  Jungle  = the Venom Serpent's TEMPLE: a stepped jade + gold temple, two big cobras coiled on it rising up with flared
            hoods, vines with glowing flowers; floating: a venom-green crystal held between the two cobras
  Crystal = the Crystal Golem's GEM PEDESTAL: a gem-cut octagonal pedestal held in four silver claw prongs, crystal
            clusters bursting out of the base; floating: a big faceted heart-gem with orbiting shards
  Shadow  = the Shadow King's VOID THRONE: an obsidian + gold altar in front of an empty spiked throne, chains rising
            from four rune pillars to the throne; floating: the King's crown over a void orb in a glowing halo
ZF_PAD is on (every piece grows by a slightly different hair) so flush faces never z-fight.
Check: node ../overlap_check.js Shrine_<Key>.js (each must score < 10)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
COMMON = r"""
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
"""
S = {}

# ----------------------------------------------------------------------------------------------------------- VOLCANO
S["Volcano"] = r"""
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
"""

# ----------------------------------------------------------------------------------------------------------- JUNGLE
S["Jungle"] = r"""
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
"""

# ----------------------------------------------------------------------------------------------------------- CRYSTAL
S["Crystal"] = r"""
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
"""

# ----------------------------------------------------------------------------------------------------------- SHADOW
S["Shadow"] = r"""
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
"""

os.makedirs(HERE, exist_ok=True)
for k, body in S.items():
    head = '// META {"name":"Shrine_%s","rarity":"Kit","egg":"Shrine","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[16,14,-24],"look":[0,9,0]}\n// ==== MODEL START\n' % k
    open(os.path.join(HERE, "Shrine_%s.js" % k), "w", encoding="utf-8", newline="\n").write(head + COMMON + body + "// ==== MODEL END\n")
    print("Shrine_" + k)
