"""python make_arenas.py -> arenas/Arena_<Key>.js (one per boss)
BLOCK-BUILT BOSS ARENAS (owner: "build the arena with claude design too" + "this looks just like volcano just green"):
every arena its OWN shape + setting -
  Volcano = a ROUND basalt island in a lava sea: jagged rock rim, volcano spires behind, lava geysers.
  Jungle  = a SQUARE temple courtyard: stone tiles + moss, corner pillars with serpent statues, steps down to a swamp,
            block jungle trees, vines, glowing mushrooms.
  Crystal = a HEXAGON geode platform in a crystal cave: crystal stalactites hanging over the rim, crystal pillars,
            glowing veins in the floor, dark cave water.
  Shadow  = a broken platform FLOATING IN THE VOID: a huge glowing rune circle on the floor, broken chunks drifting
            round it, a ring of floating crowns, pillars of purple fire.
1 unit = 1 stud. The arena's centre is (0, 0, 0) and the PLAYABLE FLOOR's top is y = 0 (the server's floor is there:
everything here is looks; nothing walkable sticks up inside radius 64 except low floor detail <= 0.3 high).
Pieces: root ("Body") = floor + rim + scenery (one piece; the arena never moves)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

COMMON = """const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
"""

A = {}

A["Volcano"] = """
const BAS = S(0x3a2a24), BAS2 = S(0x2a1e1a), BAS3 = S(0x4e3a30), ROCK = S(0x241814), LAVA = G(0xff6a1a), LAVA2 = G(0xffc04a), LAVA3 = G(0xff3a10);
// the lava SEA: a huge glowing disc way below, with darker crust rafts floating on it
disc(LAVA3, 260, -14, 2);
for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, d = 90 + rnd() * 150; bx(root, BAS2, Math.cos(a) * d - 6, Math.cos(a) * d + 6, -14, -12.6, Math.sin(a) * d - 4, Math.sin(a) * d + 4, [0, a, 0]); }
// the ISLAND: a round basalt top, a thicker body under it stepping out like a cliff
disc(BAS, R + 6, 0, 3);
disc(BAS2, R + 10, -3.05, 6);
disc(ROCK, R + 4, -9.1, 6);
// glowing lava cracks across the floor (flat, 0.1 high) - a branching star from the middle
for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3; for (let j = 0; j < 4; j++) { const d = 12 + j * 12; put(root, box(11, 0.12, 0.9), j % 2 ? LAVA : LAVA2, [Math.cos(a + j * 0.12) * d, 0.04, Math.sin(a + j * 0.12) * d], [0, -(a + j * 0.12), 0]); } }
// the jagged RIM: rocks round the edge, pointing up and out
ringOf(30, R + 7, (x, z, a, i) => put(root, slope(5, 7 + (i % 3) * 4, 5), i % 2 ? BAS3 : ROCK, [x, 2, z], [-0.25, -a + Math.PI / 2, 0]));
// VOLCANO SPIRES behind the island (out at r ~140), smoking glowing craters
[[0.6, 150, 70], [2.1, 140, 55], [3.5, 160, 85], [4.9, 145, 60]].forEach(([a, d, h]) => {
  const x = Math.cos(a) * d, z = Math.sin(a) * d;
  for (let i = 0; i < 6; i++) { const w = 46 - i * 7; bx(root, i % 2 ? BAS2 : BAS, x - w / 2, x + w / 2, -14 + i * h / 6, -14 + (i + 1) * h / 6, z - w / 2, z + w / 2, [0, a, 0]); }
  bx(root, LAVA, x - 4, x + 4, -14 + h, -12 + h, z - 4, z + 4);
  [-1, 1].forEach((sd) => bx(root, LAVA2, x + sd * 6 - 1, x + sd * 6 + 1, -14, -14 + h * 0.9, z - 1, z + 1, [0, a, sd * 0.12]));
});
// lava GEYSERS round the island (tall glowing columns out in the sea)
ringOf(6, 100, (x, z, a, i) => { bx(root, BAS2, x - 4, x + 4, -14, -10, z - 4, z + 4); bx(root, LAVA, x - 1.6, x + 1.6, -10, 6 + (i % 3) * 8, z - 1.6, z + 1.6); bx(root, LAVA2, x - 2.4, x + 2.4, 6 + (i % 3) * 8, 9 + (i % 3) * 8, z - 2.4, z + 2.4); });
"""

A["Jungle"] = """
const TILE = S(0x8a8e70), TILE2 = S(0x767a5e), TILE3 = S(0x5e6250), MOSS = S(0x4c8a2c), MOSS2 = S(0x3a6e22), STEP = S(0x6a6e56),
  BARK = S(0x5a3e24), LEAF = S(0x3e8a2e), LEAF2 = S(0x2e6e22), SWAMP = S(0x2a4a2e), SNAKE = S(0x3a7a3e), MUSH = S(0xd8d0b0), TOX = G(0x7aff3a), TOX2 = G(0xd2ff6a);
const H = 64; // the courtyard half-size (square; the server's circle sits inside it)
// the SWAMP all round, far below (dark water with lily pads + glowing algae)
bx(root, SWAMP, -260, 260, -16, -14, -260, 260);
for (let k = 0; k < 40; k++) { const x = (rnd() - 0.5) * 480, z = (rnd() - 0.5) * 480; if (Math.abs(x) < 90 && Math.abs(z) < 90) continue; bx(root, k % 3 ? MOSS2 : TOX, x - 2, x + 2, -14, -13.7, z - 2, z + 2, [0, rnd() * 3, 0]); }
// the COURTYARD: a grid of stone tiles (alternating shades), moss creeping in at the edges
for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const x = -H + i * 8, z = -H + j * 8; bx(root, (i + j) % 2 ? TILE : TILE2, x + 0.15, x + 7.85, -2, 0, z + 0.15, z + 7.85); if ((i === 0 || i === 15 || j === 0 || j === 15) && (i * 7 + j * 3) % 4 === 0) bx(root, MOSS, x + 0.5, x + 7.5, 0, 0.1, z + 0.5, z + 7.5); }
bx(root, TILE3, -H, H, -2.4, -2, -H, H); // the grout under the tiles
// a carved serpent coil inlaid in the middle (flat, glowing eyes)
ringOf(16, 14, (x, z, a, i) => bx(root, i % 2 ? SNAKE : MOSS2, x - 2.2, x + 2.2, 0, 0.12, z - 2.2, z + 2.2, [0, -a, 0]));
bx(root, TOX, -1.5, 1.5, 0, 0.14, -1.5, 1.5);
// STEPS down off every side to the swamp
for (let s = 1; s <= 6; s++) [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz]) => { const w = H + s * 4; if (dx) bx(root, STEP, dx * (w - 4), dx * w, -2 - s * 2, -s * 2, -w, w); else bx(root, STEP, -w, w, -2 - s * 2, -s * 2, dz * (w - 4), dz * w); });
// 4 corner PILLARS, each with a coiled stone serpent rearing on top
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
  const x = sx * (H + 6), z = sz * (H + 6);
  bx(root, TILE3, x - 6, x + 6, -2, 2, z - 6, z + 6);
  bx(root, TILE2, x - 4.5, x + 4.5, 2, 30, z - 4.5, z + 4.5);
  [8, 18].forEach((y) => bx(root, MOSS, x - 4.8, x + 4.8, y, y + 1, z - 4.8, z + 4.8));
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; bx(root, SNAKE, x + Math.cos(a) * 3 - 1.6, x + Math.cos(a) * 3 + 1.6, 30 + k * 1.6, 32 + k * 1.6, z + Math.sin(a) * 3 - 1.6, z + Math.sin(a) * 3 + 1.6); }
  bx(root, SNAKE, x - 2.5, x + 2.5, 44, 49, z - 2.5, z + 2.5);
  [-1, 1].forEach((e) => bx(root, TOX, x + e * 1.2 - 0.5, x + e * 1.2 + 0.5, 46.5, 47.5, z - 2.7, z - 2.4));
});
// JUNGLE TREES round the outside (block trunks + stacked leaf layers), vines hanging
const tree = (x, z, h) => { bx(root, BARK, x - 4, x + 4, -14, -14 + h, z - 4, z + 4); bx(root, BARK, x - 5, x + 5, -14, -10, z - 5, z + 5); [[26, 0], [20, 6], [12, 11]].forEach(([w, dy], k) => bx(root, k === 1 ? LEAF2 : LEAF, x - w / 2, x + w / 2, -14 + h + dy - 3, -14 + h + dy + 4, z - w / 2, z + w / 2)); for (let v = 0; v < 4; v++) bx(root, LEAF2, x - 9 + v * 6 - 0.5, x - 9 + v * 6 + 0.5, -14 + h - 12, -14 + h - 2, z + 10, z + 11); };
ringOf(12, 118, (x, z, a, i) => tree(x, z, 26 + (i % 4) * 5));
ringOf(9, 165, (x, z, a, i) => tree(x, z, 34 + (i % 3) * 6));
// glowing MUSHROOMS round the courtyard's foot
ringOf(20, 90, (x, z, a, i) => { bx(root, MUSH, x - 0.8, x + 0.8, -14, -10 + (i % 3), z - 0.8, z + 0.8); bx(root, i % 2 ? TOX : TOX2, x - 2.6, x + 2.6, -10 + (i % 3), -8.6 + (i % 3), z - 2.6, z + 2.6); });
"""

A["Crystal"] = """
const CAVE = S(0x2e2642), CAVE2 = S(0x3a3052), CAVE3 = S(0x221c34), GEO = S(0x5a4a86), GEO2 = S(0x7a62b0), WATER = S(0x141026), CRY = G(0x6ae8ff), CRY2 = G(0xc08aff), CRY3 = G(0xe8f8ff);
const shard = (x, y, z, h, w, m, rx, rz) => { put(root, box(w, h, w), m, [x, y + h / 2, z], [rx || 0, 0, rz || 0]); };
// the dark cave WATER far below
disc(WATER, 280, -18, 2);
// the GEODE: a hexagon platform - 3 rotated boxes make the six sides - in rings: dark rock rim, violet geode band, the floor
const hex = (mat, r, y, th) => { for (let i = 0; i < 3; i++) put(root, box(r * 1.732, th, r), mat, [0, y - th / 2 - i * 0.03, 0], [0, i * Math.PI / 3, 0]); };
hex(CAVE3, R + 16, -4, 14);
hex(GEO, R + 8, -0.4, 4);
hex(CAVE, R + 2, 0, 0.6);
// glowing crystal VEINS across the floor (flat), meeting at a crystal flower in the middle
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.52; for (let j = 0; j < 5; j++) put(root, box(10, 0.1, 0.8), j % 2 ? CRY : CRY2, [Math.cos(a) * (8 + j * 10), 0.05, Math.sin(a) * (8 + j * 10)], [0, -a + (j % 2 ? 0.25 : -0.25), 0]); }
put(root, box(6, 0.12, 6), CRY3, [0, 0.06, 0], [0, Math.PI / 4, 0]);
// the RIM: clusters of crystals growing out of the geode edge, leaning outwards
ringOf(18, R + 9, (x, z, a, i) => { const m = i % 3 === 0 ? CRY : i % 3 === 1 ? CRY2 : CRY3; shard(x, -1, z, 8 + (i % 4) * 4, 3.4, m, Math.sin(a) * 0.35, -Math.cos(a) * 0.35); shard(x + Math.cos(a + 1.6) * 3, -1, z + Math.sin(a + 1.6) * 3, 5 + (i % 3) * 2, 2.2, i % 2 ? CRY2 : CRY, Math.sin(a) * 0.5, -Math.cos(a) * 0.5); });
// 6 great CRYSTAL PILLARS at the corners of the hexagon
ringOf(6, R + 20, (x, z, a, i) => { bx(root, CAVE2, x - 7, x + 7, -18, 4, z - 7, z + 7); shard(x, 4, z, 34 + (i % 3) * 8, 6, i % 2 ? CRY : CRY2); shard(x + 3, 4, z - 2, 20, 3.5, CRY3, 0.2, 0.2); });
// the CAVE WALL (v2 - "make the wall jagged rock covered in glowing crystal clusters"): 30 jagged rock columns round
// the cave, each a stack of 3-4 tilted, shrinking chunks with sloped faces, CRYSTAL CLUSTERS bursting out of them
// (3-5 shards, leaning in toward the arena), glowing veins down the faces
const ROCKS = [CAVE, CAVE2, CAVE3];
ringOf(30, 165, (x, z, a, i) => {
  const w = 30 + (i % 3) * 6, h0 = 50 + ((i * 7) % 5) * 14;
  let y = -18, ww = w;
  for (let k = 0; k < 4; k++) {
    const hh = h0 / 4 + (k === 0 ? 10 : 0);
    put(root, box(ww, hh, ww * 0.8), ROCKS[(i + k) % 3], [x * (1 - k * 0.02), y + hh / 2, z * (1 - k * 0.02)], [((i + k) % 3 - 1) * 0.12, -a + k * 0.35, ((i + k) % 2 ? 0.1 : -0.1)]);
    y += hh; ww *= 0.78;
  }
  put(root, slope(ww * 1.2, 14, ww), ROCKS[i % 3], [x * 0.98, y + 5, z * 0.98], [0, -a + Math.PI / 2, 0]); // (a jagged peak)
  // crystal clusters bursting out of the rock, facing the arena
  // (v3: BIG clusters - the v2 ones were too small to read from the arena)
  const n = 6 + (i % 3), ix = -Math.cos(a), iz = -Math.sin(a);
  for (let k = 0; k < n; k++) {
    const cy = -10 + ((i * 13 + k * 17) % 70), off = (k - n / 2) * 5, len = 16 + ((i + k) % 4) * 6;
    const px = x + ix * (w * 0.45) + Math.sin(a) * off, pz = z + iz * (w * 0.45) - Math.cos(a) * off;
    shard(px, cy, pz, len, 4.5 + (k % 3) * 1.2, (i + k) % 3 === 0 ? CRY : (i + k) % 3 === 1 ? CRY2 : CRY3, iz * 0.8, -ix * 0.8);
  }
  // a huge crystal at the foot of every other column, leaning in over the cave water
  if (i % 2 === 0) shard(x + ix * (w * 0.6), -18, z + iz * (w * 0.6), 44 + (i % 4) * 8, 8, i % 4 ? CRY2 : CRY, iz * 0.45, -ix * 0.45);
  // a glowing vein running down the face
  put(root, box(1, h0 * 0.7, 1), i % 2 ? CRY2 : CRY, [x + ix * (w * 0.4), -18 + h0 * 0.35, z + iz * (w * 0.4)], [0, -a, 0.15]);
});
// STALACTITES: two rings hanging from the unseen ceiling, rock with a glowing crystal tip, more + longer than before
ringOf(28, R + 30, (x, z, a, i) => { const len = 14 + (i % 4) * 7; bx(root, CAVE2, x - 2.6, x + 2.6, 78 - len, 78, z - 2.6, z + 2.6, [0, a, 0]); bx(root, CAVE3, x - 1.6, x + 1.6, 78 - len - 4, 78 - len, z - 1.6, z + 1.6, [0, a, 0]); put(root, box(1.8, 4, 1.8), i % 2 ? CRY : CRY2, [x, 78 - len - 6, z], DIA); });
ringOf(18, R + 62, (x, z, a, i) => { const len = 22 + (i % 3) * 10; bx(root, CAVE, x - 3.5, x + 3.5, 92 - len, 92, z - 3.5, z + 3.5, [0, -a, 0]); put(root, box(2.6, 7, 2.6), i % 3 ? CRY3 : CRY, [x, 92 - len - 4, z], DIA); });
"""

A["Shadow"] = """
// ===== THE SHADOW KING'S ARENA v3 - THE FINAL BOSS (owner: "its literally the last boss it should be insane") =====
// The fight floor is the TOP OF A COLOSSAL FLOATING CROWN: a gold crown band round the rim (short jewelled points,
// two tall gate spires), under it a tiered obsidian ziggurat stepping in and down into a jagged spire hanging over a
// spiral VOID GALAXY. Four colossal SHADOW HANDS rise from the void and grip the crown's rim (the King's "Shadow
// Hands" attack). Six faceless crowned TITANS kneel on floating plinths round it, bowing in, hands on greatswords.
// A broken bridge + stair lead to a gothic THRONE (-Z) under a crown and a huge ECLIPSE. Shattered planets and moons,
// colossal taut chains, crystal islets, a broken stairway into nowhere, stars.
// Angles (ringOf: x = cos a * r, z = sin a * r): 270 deg = -Z = the gate / bridge / throne; 90 = +Z = the broken
// stairway; 0 / 180 = the chains; 45 / 135 / 225 / 315 = the hands; 22.5 / 67.5 / 112.5 / 157.5 / 202.5 / 337.5 = titans.
// Nothing inside r 68 sticks up above y 0.2 (floor inlays only).
// (Roblox imports at most ~20k triangles per mesh: the arena is split into pieces - Body (the crown platform),
// Hands (hands + titans), Throne (bridge, throne, eclipse), Sky (chains, stairway, islets), Planets (planets, moons, galaxy))
let SEC = root;
const OBS = S(0x1c1624), OBS2 = S(0x2a2236), OBS3 = S(0x120e18), OBS4 = S(0x382c4a),
  GOLD = S(0xc89a3a), GOLD2 = S(0xe8c060), GOLD3 = S(0x9a7228),
  STONE = S(0x4a4060), STONE2 = S(0x2e2840), STONE3 = S(0x5a4e72),
  HAND = S(0x24143a), HAND2 = S(0x382252), VELVET = S(0x4a1a6a),
  CHAIN = S(0x3e3850), CHAIN2 = S(0x2a2636), ECL = S(0x050307),
  ROCK = S(0x3a3050), ROCK2 = S(0x56486e), ROCK3 = S(0x6a5a80),
  RUNE = G(0xb06aff), RUNE2 = G(0xff4fd8), VOID = G(0x8a3aff), VIO = G(0x5a2aff), CORE = G(0xff2a9a), EMBER = G(0xff7a1a), STAR = G(0xffffff);
const D2R = Math.PI / 180;
const grp = (par, p, rot) => { const g = new T.Group(); g.position.set(p[0], p[1], p[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
const seg = (par, mat, a, b, w, d) => { // a box from point a to point b (w = its x thickness, d = its z thickness)
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const m = put(par, box(w, L, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx / L, dy / L, dz / L));
  return m;
};
const pyr = (par, mat, r, h, p, down) => put(par, new T.ConeGeometry(r, h, 4), mat, p, [down ? Math.PI : 0, Math.PI / 4, 0]); // a square pyramid
const gem = (par, mat, s, p) => put(par, box(s, s, s), mat, p, DIA);
const cyl = (mat, r, y0, y1, n) => put(SEC, new T.CylinderGeometry(r, r, y1 - y0, n || 16), mat, [0, (y0 + y1) / 2, 0]);
const near = (a, b, tol) => { let d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d < tol; };

// ---------------- THE VOID: stars all round ----------------
for (let k = 0; k < 150; k++) {
  const u = rnd() * 2 - 1, t = rnd() * 6.283, d = 430 + rnd() * 260, rr = Math.sqrt(1 - u * u); if (rr * d < 90) continue;
  put(SEC, box(1, 1, 1).scale(1.2 + (k % 3) * 0.7, 1.2 + (k % 3) * 0.7, 1.2 + (k % 3) * 0.7), k % 7 === 0 ? STAR : k % 3 === 0 ? RUNE2 : k % 3 === 1 ? RUNE : VOID, [Math.cos(t) * rr * d, u * d * 0.8, Math.sin(t) * rr * d], DIA);
}

// ---------------- THE FLOOR (top y = 0, r 68.6) + flat inlays (<= 0.2 high) ----------------
disc(OBS, R + 4.6, 0, 2);
ringOf(32, 58, (x, z, a, i) => { if (i % 2) put(SEC, box(9, 0.06, 11), OBS4, [x, 0.03, z], [0, -a, 0]); });   // a ring of paler slabs
ringOf(64, 65.4, (x, z, a, i) => put(SEC, box(1.4, 0.1, 6.8), GOLD, [x, 0.05, z], [0, -a, 0]));              // gold inlay ring
ringOf(56, 50, (x, z, a, i) => put(SEC, box(0.9, 0.1, 6.2), RUNE, [x, 0.05, z], [0, -a, 0]));                 // the rune circle
ringOf(40, 36, (x, z, a, i) => put(SEC, box(0.9, 0.11, 6.2), RUNE2, [x, 0.06, z], [0, -a, 0]));
ringOf(16, 43, (x, z, a, i) => put(SEC, box(2.4, 0.12, 2.4), i % 2 ? VOID : RUNE2, [x, 0.07, z], [0, -a + Math.PI / 4, 0]));
ringOf(8, 24, (x, z, a, i) => put(SEC, box(16, 0.1, 0.8), RUNE, [x, 0.05, z], [0, -a, 0]));                  // spokes
ringOf(24, 14, (x, z, a, i) => put(SEC, box(0.8, 0.1, 4), VOID, [x, 0.04, z], [0, -a, 0]));                   // inner ring
// the KING'S CROWN emblem in the middle (points toward the throne, -Z)
put(SEC, box(30, 0.12, 5), RUNE2, [0, 0.07, 8], []);
for (let k = 0; k < 5; k++) { const x = -14 + k * 7; put(SEC, box(3, 0.12, 8 + (k % 2) * 5), RUNE2, [x, 0.1, 2 - (k % 2) * 2.5], []); put(SEC, box(2.8, 0.12, 2.8), k === 2 ? EMBER : VOID, [x, 0.13, -3.4 - (k % 2) * 5], [0, Math.PI / 4, 0]); }
// glowing CRACKS running in from the broken rim
for (let k = 0; k < 7; k++) { const a0 = (k / 7) * 6.283 + 0.4; let r = 68, a = a0; for (let j = 0; j < 3; j++) { const r2 = r - 5 - (j * 3) % 5, a2 = a + (j % 2 ? 0.06 : -0.05); const x1 = Math.cos(a) * r, z1 = Math.sin(a) * r, x2 = Math.cos(a2) * r2, z2 = Math.sin(a2) * r2; const L = Math.hypot(x2 - x1, z2 - z1); put(SEC, box(L + 0.6, 0.12, 0.7), VOID, [(x1 + x2) / 2, 0.06, (z1 + z2) / 2], [0, -Math.atan2(z2 - z1, x2 - x1), 0]); r = r2; a = a2; } }

// ---------------- THE CROWN BAND round the rim (r 68.6 -> 74.6, y -18 -> 3), gate gap at 270 ----------------
const TITANS = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
const GATE = 9; // (half-width of the gap, degrees)
ringOf(48, 71.6, (x, z, a, i) => {
  const deg = a / D2R; if (near(deg, 270, GATE)) return;
  put(SEC, box(6, 21, 9.9), i % 2 ? GOLD : GOLD3, [x, -7.5, z], [0, -a, 0]);
  put(SEC, box(7, 1.6, 10.2), GOLD2, [x * 1.004, 3.2, z * 1.004], [0, -a, 0]);                                    // the lip
  put(SEC, box(7, 1.6, 10.2), GOLD2, [x * 1.004, -17.6, z * 1.004], [0, -a, 0]);                                  // the foot
  const g = grp(SEC, [0, 0, 0], [0, -a, 0]);
  bx(g, OBS3, 74.4, 75.2, -12, -3, -2.6, 2.6);                                                                       // a jewel setting
  gem(g, i % 3 ? RUNE2 : VOID, 3.4, [75.4, -7.5, 0]);
});
// the crown's POINTS (short, jewelled; some snapped off) - every 11.25 deg, skipping the hands / chains / gate / stair
for (let k = 0; k < 32; k++) {
  const deg = k * 11.25; if ([45, 135, 225, 315].some((h) => near(deg, h, 14)) || near(deg, 0, 5) || near(deg, 180, 5) || near(deg, 90, 5) || near(deg, 270, 18) || TITANS.some((t) => near(deg, t, 3))) continue;
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]), tall = k % 2 === 0, broken = (k * 7) % 5 === 1;
  const h = tall ? 9 : 5;
  bx(g, GOLD, 69.2, 74, 3.8, 3.8 + h, -3.4, 3.4);
  if (broken) { put(g, box(4.4, 3, 6.4), GOLD3, [71.6, 4.6 + h, 0], [0.4, 0, 0.3]); gem(g, VOID, 2, [71.6, 10 + h, 0]); pyr(g, GOLD2, 3.6, 7, [71.6, 15 + h, 0.6]).rotation.set(0.35, 0.5, 0.25); }
  else { pyr(g, GOLD2, 4.4, tall ? 8 : 5, [71.6, 3.8 + h + (tall ? 4 : 2.5), 0]); gem(g, tall ? RUNE2 : VOID, 2.2, [74.3, 3.8 + h * 0.55, 0]); }
}
// the GATE: two tall crown spires flanking the gap, jewels up them, purple flame on top
[-1, 1].forEach((sd) => {
  const x = sd * 17.5, z = -77.5;
  bx(SEC, OBS3, x - 4.5, x + 4.5, -18, 52, z - 4.5, z + 4.5);
  [-18, 3, 20, 36, 50].forEach((y) => bx(SEC, GOLD, x - 5.1, x + 5.1, y, y + 2, z - 5.1, z + 5.1));
  [10, 28, 43].forEach((y) => gem(SEC, RUNE2, 3, [x, y, z + 4.8]));
  bx(SEC, GOLD2, x - 3.4, x + 3.4, 52, 58, z - 3.4, z + 3.4);
  pyr(SEC, GOLD2, 4.6, 12, [x, 64, z]);
  gem(SEC, VOID, 5, [x, 75, z]); gem(SEC, RUNE2, 2.6, [x, 82, z]);
});

// ---------------- THE ZIGGURAT under it: tiers stepping in + down, gold lips, glowing cracks ----------------
const TIERS = [[-2, 16, 70, OBS2], [-17, 14, 64, OBS], [-30, 16, 56, OBS2], [-45, 18, 46, OBS3], [-62, 20, 36, OBS], [-81, 24, 27, OBS2], [-104, 28, 18, OBS3]];
TIERS.forEach(([top, h, r, m], ti) => {
  cyl(m, r, top - h - 0.6, top, 16);
  if (ti > 0) cyl(ti % 2 ? GOLD3 : GOLD, r + 0.9, top - 2.2, top - 0.5, 16);
  // cracks at the face centres (three's cylinder face i centre = angle 90 - (i + 0.5) * 22.5 deg in ringOf terms)
  for (let i = 0; i < 16; i++) {
    if ((i + ti) % 3) continue;
    const a = Math.PI / 2 - (i + 0.5) / 16 * Math.PI * 2, d = r * Math.cos(Math.PI / 16) + 0.12;
    const g = grp(SEC, [0, 0, 0], [0, -a, 0]);
    let y = top - 3, zz = 0;
    for (let j = 0; j < 3; j++) { const L = (h - 4) / 3, t = j % 2 ? 0.35 : -0.35; put(g, box(0.3, L + 1, 0.9), j === 1 ? RUNE2 : VOID, [d, y - L / 2, zz + Math.sin(t) * L / 2], [t, 0, 0]); y -= L; zz += Math.sin(t) * L; }
  }
});
// the JAGGED SPIRE hanging into the void, + secondary shards + void cubes falling off it
pyr(SEC, OBS3, 17, 150, [0, -132 - 75, 0], true);
gem(SEC, CORE, 7, [0, -286, 0]);
for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.3, len = 50 + (k % 3) * 22; const m = put(SEC, new T.ConeGeometry(7, len, 4), k % 2 ? OBS : OBS2, [Math.cos(a) * 16, -96 - len / 2, Math.sin(a) * 16]); m.rotation.set(Math.PI + Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25 * -1); }
for (let k = 0; k < 16; k++) { const a = rnd() * 6.283, d = 10 + rnd() * 30, y = -120 - rnd() * 170; gem(SEC, k % 3 ? VOID : RUNE2, 2 + rnd() * 3, [Math.cos(a) * d, y, Math.sin(a) * d]); }
// broken chunks drifting off the structure
for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 + 0.17, d = 82 + (k * 13) % 40, y = -30 - (k * 23) % 90; if ([45, 135, 225, 315].some((h) => near(a / D2R, h, 12))) continue; put(SEC, box(6 + k % 4 * 2, 4 + k % 3, 6 + k % 3 * 2), k % 2 ? OBS2 : OBS4, [Math.cos(a) * d, y, Math.sin(a) * d], [0.3 * (k % 3), a, 0.2 * (k % 2)]); if (k % 3 === 0) gem(SEC, VOID, 2.2, [Math.cos(a) * d, y - 6, Math.sin(a) * d]); }

SEC = joint('Hands', [0, 0, 0], {});
// ---------------- THE SHADOW HANDS: colossal, rising out of the void, fingers arching high over the rim and
// clawing down onto the crown's lip (local x = out from the centre; nothing reaches inside r 68.5) ----------------
[45, 135, 225, 315].forEach((deg, hk) => {
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]), sd = hk % 2 ? 1 : -1;
  bx(g, HAND, 76, 92, -42, 8, -23, 23);
  bx(g, HAND2, 77.5, 91, 6, 11, -22, 22);                                          // the palm against the band
  bx(g, HAND2, 91.5, 95, -26, 6, -22, 22);                                         // the knuckle ridge (back of the hand)
  [-18, -6, 6, 18].forEach((fz0, f) => {
    const kn = [26, 32, 34, 28][f], fz = fz0 * 1.0, w = 7.4;                     // knuckle height (middle fingers longest)
    seg(g, HAND, [87, 2, fz], [82, kn, fz * 1.04], 9, w + 1);                      // proximal: rising up the outside, leaning in
    bx(g, HAND2, 77.5, 87.5, kn - 3.5, kn + 4.5, fz * 1.04 - w / 2 - 0.8, fz * 1.04 + w / 2 + 0.8); // the big knuckle
    seg(g, HAND, [81, kn + 1, fz * 1.05], [72.6, kn - 5, fz * 1.06], 7.4, w);      // middle: arching in over the rim
    bx(g, HAND2, 69, 76.4, kn - 10, kn - 3.4, fz * 1.06 - w / 2 + 0.2, fz * 1.06 + w / 2 - 0.2); // the second knuckle
    seg(g, HAND, [72.8, kn - 9, fz * 1.06], [71.6, 9.5, fz * 1.06], 5.4, w - 1.4); // distal: down onto the lip
    pyr(g, RUNE2, 3.6, 10, [71.6, 6.2, fz * 1.06], true);                           // the claw, biting into the gold
    bx(g, RUNE2, 68.85, 69.25, kn - 9.4, kn - 4, fz * 1.06 - 0.9, fz * 1.06 + 0.9); // glowing knuckle seam facing in
    seg(g, VOID, [90.6, -4, fz], [86.8, kn - 4, fz * 1.04], 0.4, 1.6);             // glowing seam up the back of the finger
    bx(g, VOID, 95.05, 95.4, -24, 4, fz - 0.7, fz + 0.7);                          // tendon on the back of the hand
  });
  // the thumb, clamped along the band's face
  seg(g, HAND, [86, -26, sd * 21], [80, -12, sd * 34], 9, 9);
  bx(g, HAND2, 74.4, 82, -15, -5, sd * 34 - 4.5, sd * 34 + 4.5);
  pyr(g, RUNE2, 3.2, 7, [77.5, -10, sd * 41.5]).rotation.set(sd * Math.PI / 2, Math.PI / 4, 0);
  // the wrist + forearm out of the void, glowing veins, dissolving into cubes far down
  bx(g, HAND, 78, 96, -66, -38, -18.5, 18.5);
  bx(g, HAND2, 77.5, 96.5, -58, -54, -19, 19);                                      // a shadow bracer seam
  seg(g, HAND, [88, -55, 0], [148, -230, 0], 30, 32);
  seg(g, HAND2, [134, -185, 0], [172, -305, 0], 36, 38);
  const dx = 60, dy = -175, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;      // (the forearm's outer-face normal)
  [-9, 0, 9].forEach((vz, v) => seg(g, v === 1 ? RUNE2 : VOID, [88 + nx * 15.2, -60 + ny * 15.2 + v * 8, vz], [140 + nx * 15.2, -215 + ny * 15.2 - v * 6, vz * 0.7], 0.6, 1.6));
  for (let k = 0; k < 10; k++) gem(g, k % 2 ? HAND2 : VOID, 3 + (k % 3) * 2.5, [172 + (k % 4) * 10 - 15, -305 - (k * 17) % 60, (k % 3 - 1) * 22]);
});

// ---------------- THE KNEELING TITANS on floating plinths, bowing in (local -x = toward the arena) ----------------
const titan = (deg) => {
  const a = deg * D2R, g = grp(SEC, [Math.cos(a) * 168, 0, Math.sin(a) * 168], [0, -a, 0]), y0 = -14;
  // plinth: obsidian slab, gold trim, stepped underside + a hanging crystal
  bx(g, STONE2, -40, 26, y0 - 10, y0, -24, 24);
  bx(g, GOLD, -40.7, 26.7, y0 - 3.5, y0 - 1.5, -24.7, 24.7);
  bx(g, STONE2, -32, 18, y0 - 18, y0 - 9.5, -17, 17);
  bx(g, OBS3, -22, 10, y0 - 26, y0 - 17.5, -11, 11);
  pyr(g, VOID, 10, 28, [-6, y0 - 26 - 14, 0], true);
  [[-40.4, y0 - 6.5, -12], [-40.4, y0 - 6.5, 12], [-40.4, y0 - 6.5, 0]].forEach((p, i) => gem(g, i === 2 ? RUNE2 : VOID, 3, p));
  // rear leg (knee down) at +z, front leg (foot planted) at -z
  bx(g, STONE, -3, 22, y0, y0 + 9, 3, 14);
  bx(g, STONE2, 20, 29, y0, y0 + 6, 4, 13);
  seg(g, STONE, [0, y0 + 5, 8.5], [8, y0 + 28, 8.5], 11, 11);
  bx(g, STONE2, -27, -10, y0, y0 + 6, -14.5, -2.5);
  seg(g, STONE, [-18, y0 + 4, -8.5], [-18, y0 + 26, -8.5], 10, 10);
  bx(g, STONE3, -23.5, -12.5, y0 + 21, y0 + 30, -14.5, -2.5);
  seg(g, STONE, [-18, y0 + 26, -8.5], [6, y0 + 30, -8], 11, 11);
  // hips, belt, bowing torso, chest
  bx(g, STONE2, -2, 14, y0 + 24, y0 + 34, -14, 14);
  bx(g, GOLD, -2.6, 14.6, y0 + 29.5, y0 + 32.5, -14.6, 14.6);
  seg(g, STONE, [6, y0 + 31, 0], [-5, y0 + 56, 0], 17, 28);
  seg(g, STONE3, [1, y0 + 42, 0], [-7, y0 + 57, 0], 18, 32);
  put(g, box(0.5, 8, 2.4), RUNE, [-16.4 + 6, y0 + 47, 0], [0, 0, 0.45]);            // a glowing seam down the chest
  // shoulders + pauldrons
  [-1, 1].forEach((s) => {
    bx(g, STONE3, -15, 3, y0 + 50, y0 + 61, s * 13 - 5.5, s * 13 + 5.5);
    bx(g, GOLD, -15.6, 3.6, y0 + 50, y0 + 51.8, s * 13 - 6, s * 13 + 6);
    seg(g, STONE, [-7, y0 + 54, s * 15], [-18, y0 + 41, s * 12], 8, 8);              // upper arm
    seg(g, STONE, [-18, y0 + 41, s * 12], [-29, y0 + 39, s * 4.5], 7.5, 7.5);         // forearm
    bx(g, STONE2, -33, -25, y0 + 35, y0 + 43, s * 1.4 - (s < 0 ? 6 : 0), s * 1.4 + (s > 0 ? 6 : 0)); // the fists on the hilt
  });
  // the bowed, FACELESS head under a crown
  bx(g, STONE2, -14, -4, y0 + 53, y0 + 60, -5, 5);                                   // neck
  const hg = grp(g, [-17, y0 + 58, 0], [0, 0, 0.55]);
  bx(hg, STONE3, -6.5, 6.5, -6.5, 7, -6.5, 6.5);
  bx(hg, ECL, -6.9, -6.3, -4.5, 3.5, -4.6, 4.6);                                     // the void where a face should be
  bx(hg, GOLD, -7.1, 7.1, 5, 8.6, -7.1, 7.1);
  [[-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [-5, 5], [5, -5], [5, 5]].forEach(([px, pz], i) => { bx(hg, GOLD2, px - 1.2, px + 1.2, 8.6, 11.6 + (i < 4 ? 2.5 : 0), pz - 1.2, pz + 1.2); });
  gem(hg, RUNE2, 2.6, [-7.6, 6.8, 0]);
  // the greatsword planted in front, point sunk in the plinth
  bx(g, STONE3, -32, -28, y0 - 4, y0 + 31, -4.5, 4.5);
  bx(g, RUNE, -32.4, -32, y0 + 2, y0 + 28, -1, 1);                                   // the glowing fuller
  bx(g, GOLD, -33.5, -26.5, y0 + 31, y0 + 34, -12, 12);
  bx(g, STONE2, -31, -29, y0 + 34, y0 + 44, -1.2, 1.2);
  gem(g, RUNE2, 4, [-30, y0 + 46.5, 0]);
};
TITANS.forEach(titan);

SEC = joint('Throne', [0, 0, 0], {});
// ---------------- THE BROKEN BRIDGE + STAIR from the gate to the throne (-Z) ----------------
for (let k = 0; k < 7; k++) {
  const z0 = -66 - k * 12, z1 = z0 - 12;
  if (k === 4) continue;                                                              // (gone - fell into the void)
  const g = grp(SEC, [0, k === 5 ? -16 : 0, (z0 + z1) / 2], k === 3 ? [-0.22, 0.06, 0.05] : k === 5 ? [0.35, -0.3, 0.2] : []);
  bx(g, OBS2, -10, 10, -4.4, -0.4, -6, 6);
  [-1, 1].forEach((sd) => bx(g, GOLD3, sd * 10 - 0.8, sd * 10 + 0.8, -4.8, -2.4, -6.05, 6.05));
  bx(g, OBS3, -7, 7, -9, -4.3, -5, 5);
  if (k % 2 === 1 && k !== 5) [-1, 1].forEach((sd) => { bx(g, OBS3, sd * 10 - 1.4, sd * 10 + 1.4, -0.4, 7, -1.4, 1.4); bx(g, GOLD, sd * 10 - 1.9, sd * 10 + 1.9, 7, 8.4, -1.9, 1.9); put(g, box(1.8, 3, 1.8), RUNE, [sd * 10, 10, 0], []); put(g, box(1, 2.4, 1), RUNE2, [sd * 10, 12.6, 0], [0, Math.PI / 4, 0]); });
}
for (let k = 0; k < 9; k++) gem(SEC, k % 2 ? OBS2 : OBS4, 2 + (k % 3) * 1.5, [(k % 3 - 1) * 7, -20 - k * 9, -114 - (k * 5) % 12]); // (its rubble falling)

// ---------------- THE THRONE (-Z), gothic, on a floating dais, a crown above it ----------------
{
  const T0 = grp(SEC, [0, 0, -250]);
  const THR = OBS3, THR2 = OBS2;
  // the dais: 3 tiers + an inverted spire, gold lip, cracks
  bx(T0, OBS, -72, 72, 8, 20, -62, 52);
  bx(T0, GOLD, -72.8, 72.8, 16.5, 19.5, -62.8, 52.8);
  bx(T0, OBS2, -60, 60, -6, 8.5, -52, 42);
  bx(T0, OBS3, -46, 46, -22, -5.5, -40, 30);
  pyr(T0, OBS3, 38, 110, [0, -22 - 55, -5], true);
  [-30, 0, 30].forEach((x, i) => bx(T0, i === 1 ? RUNE2 : VOID, x - 0.6, x + 0.6, -20, 6, 30.2, 30.6));
  // stairs down the dais' front to the bridge
  for (let i = 0; i < 10; i++) { const top = 18 - 2 * i, z0 = 50 + 4.8 * i; bx(T0, i % 2 ? OBS2 : OBS, -22, 22, top - 5, top, z0, z0 + 4.8); bx(T0, GOLD3, -22.6, 22.6, top - 0.8, top - 0.1, z0 + 4.2, z0 + 4.9); }
  // the seat + cushion + armrests
  bx(T0, THR, -40, 40, 20, 48, -20, 36);
  bx(T0, GOLD, -41, 41, 44.5, 48.4, -21, 37);
  bx(T0, VELVET, -34, 34, 48.4, 54, -16, 32);
  bx(T0, RUNE2, -30, 30, 27, 29, 36, 36.6);
  [-1, 1].forEach((sd) => {
    bx(T0, THR2, sd * 36 - 8, sd * 36 + 8, 20, 76, -18, 38);
    bx(T0, GOLD2, sd * 36 - 9, sd * 36 + 9, 76, 79, -19, 41);
    bx(T0, GOLD, sd * 36 - 6, sd * 36 + 6, 79, 84, 30, 42);
    gem(T0, RUNE, 13, [sd * 36, 93, 36]);
    bx(T0, VOID, sd * 36 - 1, sd * 36 + 1, 26, 70, 38, 38.6);
    // the gothic pinnacle towers + outer spires, flying buttresses
    bx(T0, THR2, sd * 60 - 6, sd * 60 + 6, 20, 186, -30, -12);
    [60, 110, 160].forEach((y) => bx(T0, GOLD, sd * 60 - 6.6, sd * 60 + 6.6, y, y + 2.5, -30.6, -11.4));
    bx(T0, VOID, sd * 60 - 1, sd * 60 + 1, 30, 180, -11.6, -11.2);
    bx(T0, THR, sd * 60 - 4.5, sd * 60 + 4.5, 186, 204, -27, -15);
    pyr(T0, GOLD2, 6.5, 34, [sd * 60, 221, -21]); gem(T0, RUNE2, 4.4, [sd * 60, 242, -21]);
    bx(T0, THR, sd * 84 - 5, sd * 84 + 5, 20, 128, -28, -14);
    [50, 100].forEach((y) => bx(T0, GOLD, sd * 84 - 5.6, sd * 84 + 5.6, y, y + 2, -28.6, -13.4));
    pyr(T0, GOLD2, 5.5, 28, [sd * 84, 142, -21]); gem(T0, VOID, 3.6, [sd * 84, 160, -21]);
    seg(T0, THR2, [sd * 79, 112, -21], [sd * 64, 150, -21], 4, 8);
    seg(T0, THR2, [sd * 55, 150, -21], [sd * 36, 176, -21], 5, 8);
    seg(T0, THR2, [sd * 55, 100, -21], [sd * 36, 120, -21], 5, 8);
  });
  // the towering back: a pointed gothic panel, gold edges, lancet windows + a rose window glowing
  bx(T0, THR, -36, 36, 48, 172, -26, -14);
  [-1, 1].forEach((sd) => bx(T0, GOLD, sd * 36 - 1.5, sd * 36 + 1.5, 48, 172, -27, -13));
  [[30, 172, 190], [22, 190, 206], [14, 206, 222], [7, 222, 238]].forEach(([w, y0, y1], i) => { bx(T0, i % 2 ? THR2 : THR, -w, w, y0, y1, -25, -15); bx(T0, GOLD, -w - 0.8, w + 0.8, y1 - 1.8, y1, -25.6, -14.4); });
  pyr(T0, GOLD2, 8, 44, [0, 260, -20]); gem(T0, CORE, 6, [0, 286, -20]);
  [-18, 0, 18].forEach((x, i) => { bx(T0, i === 1 ? RUNE2 : RUNE, x - 3, x + 3, 62, 100 + (i === 1 ? 8 : 0), -13.9, -13.3); put(T0, box(4.3, 4.3, 0.6), i === 1 ? RUNE2 : RUNE, [x, 100 + (i === 1 ? 8 : 0), -13.6], [0, 0, Math.PI / 4]); bx(T0, GOLD, x - 3.8, x + 3.8, 60.5, 62, -13.9, -13.1); });
  ringOf(20, 19, (x, y, a, i) => put(T0, box(6.4, 2.4, 0.6), i % 2 ? RUNE : VOID, [x, 140 + y, -13.6], [0, 0, a + Math.PI / 2]));
  ringOf(10, 10, (x, y, a, i) => put(T0, box(5.6, 2.2, 0.6), RUNE2, [x, 140 + y, -13.5], [0, 0, a + Math.PI / 2]));
  ringOf(10, 15, (x, y, a, i) => put(T0, box(10, 1.2, 0.7), GOLD2, [x * 0.95, 140 + y * 0.95, -13.4], [0, 0, a]));
  gem(T0, EMBER, 4.4, [0, 140, -13]);
  ringOf(24, 23.5, (x, y, a, i) => put(T0, box(6.6, 2.2, 1.4), GOLD, [x, 140 + y, -13.4], [0, 0, a + Math.PI / 2]));
  // THE KING'S CROWN floating over the throne, tilted
  const C = grp(T0, [0, 312, -12], [0.32, 0, 0.08]);
  ringOf(20, 30, (x, z, a, i) => put(C, box(4, 9, 10), i % 2 ? GOLD : GOLD2, [x, 0, z], [0, -a, 0]));
  ringOf(10, 30, (x, z, a, i) => { put(C, box(4.2, 14 + (i % 2) * 8, 6), GOLD2, [x, 8 + (i % 2) * 4, z], [0, -a, 0]); pyr(C, GOLD2, 3.6, 7, [x, 18.5 + (i % 2) * 8, z]); gem(C, i % 2 ? RUNE2 : VOID, 3.4, [x * 1.08, 0, z * 1.08]); });
  gem(C, CORE, 9, [0, 4, 0]);
  // void energy pouring off the dais
  for (let k = 0; k < 18; k++) gem(T0, k % 3 ? VOID : RUNE2, 3 + (k % 3), [-40 + (k * 37) % 80, -30 - (k % 6) * 14, -30 + (k * 23) % 56]);
}

// ---------------- THE ECLIPSE: black sun behind the throne, saturated corona + long flares ----------------
{
  const ez = -400, ey = 270, er = 112;
  put(SEC, new T.CylinderGeometry(er, er, 4, 48), ECL, [0, ey, ez], [Math.PI / 2, 0, 0]);
  ringOf(64, er + 4, (x, y, a, i) => put(SEC, box(12, 5, 3), i % 2 ? RUNE2 : RUNE, [x, ey + y, ez + 3], [0, 0, a + Math.PI / 2]));
  ringOf(48, er + 13, (x, y, a, i) => { if (i % 2) put(SEC, box(5, 18 + (i % 4) * 12, 2), i % 4 === 1 ? RUNE : VOID, [x * (1 + (i % 4) * 0.07), ey + y * (1 + (i % 4) * 0.07), ez + 1], [0, 0, a + Math.PI / 2]); });
  ringOf(12, er + 40, (x, y, a, i) => put(SEC, box(4, 30 + (i % 3) * 16, 2), i % 2 ? VIO : RUNE2, [x * (1 + (i % 3) * 0.12), ey + y * (1 + (i % 3) * 0.12), ez - 1], [0, 0, a + Math.PI / 2]));
}

SEC = joint('Sky', [0, 0, 0], {});
// ---------------- COLOSSAL TAUT CHAINS: two up into the dark, two down into the galaxy ----------------
const linkAt = (p, dir, spin, r, t, m) => {
  const g = new T.Group(); g.position.set(p[0], p[1], p[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), dir).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), spin)); SEC.add(g);
  [-1, 1].forEach((s) => { put(g, box(t, r * 2.6, t * 1.3), m, [s * r, 0, 0]); put(g, box(r * 2 + t, t, t * 1.3), m, [0, s * r * 1.3, 0]); });
};
const chainLine = (a, b, r, m1, m2) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
  const n = Math.floor(L / (r * 2.1));
  for (let k = 0; k <= n; k++) { const u = k / n; linkAt([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], d, k % 2 ? Math.PI / 2 : 0, r, r * 0.38, k % 2 ? m1 : m2); }
};
[0, 180].forEach((deg) => {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  chainLine([c * 82, 4, s * 82], [c * 250, 360, s * 250], 6, CHAIN, CHAIN2);
  chainLine([c * 50, -60, s * 50], [c * 230, -330, s * 230], 6, CHAIN, CHAIN2);
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);                                  // the shackle on the band
  bx(g, GOLD3, 74.2, 82, -14, 6, -8, 8); bx(g, GOLD2, 81.5, 84, -10, 2, -6, 6); gem(g, RUNE2, 3.6, [84.4, -4, 0]);
  bx(g, GOLD3, 44, 56, -64, -54, -7, 7);                                              // (and the one under the structure)
});

// ---------------- THE BROKEN STAIRWAY INTO NOWHERE (+Z, behind the spawn) ----------------
for (let k = 0; k < 16; k++) {
  if (k === 9 || k === 12) continue;                                                  // missing steps
  const z = 80 + k * 6.5, y = 1 + k * 4.2, drift = k > 9 ? (k - 9) * 1.6 : 0;
  const g = grp(SEC, [drift * 0.6, y - drift * 0.5, z + drift], [drift * 0.05, drift * 0.04, drift * 0.03]);
  bx(g, OBS2, -8, 8, -3, 0, -3.5, 3.5); bx(g, GOLD3, -8.4, 8.4, -0.9, -0.2, 2.6, 3.7);
  if (k % 3 === 0) [-1, 1].forEach((sd) => { bx(g, OBS3, sd * 8 - 1, sd * 8 + 1, 0, 6, -1, 1); put(g, box(1.4, 2.2, 1.4), RUNE, [sd * 8, 7.4, 0], DIA); });
  if (k < 10) bx(g, OBS3, -6, 6, -9, -3, -2.5, 2.5);
}

// ---------------- CRYSTAL ISLETS floating high round the arena ----------------
[30, 90, 150].forEach((deg, i) => {
  const a = deg * D2R, x = Math.cos(a) * 125, z = Math.sin(a) * 125, y = 96 + (i % 3) * 18;
  const g = grp(SEC, [x, y, z], [0, a, 0]);
  bx(g, ROCK, -11, 11, -4, 3, -9, 9); bx(g, ROCK2, -7, 7, -9, -3.5, -6, 6); pyr(g, ROCK, 8, 18, [0, -18, 0], true);
  [[0, 0, 22, 4.6, RUNE], [5, 3, 14, 3.4, RUNE2], [-5, -2, 16, 3.6, VOID], [2, -5, 10, 2.6, RUNE]].forEach(([cx, cz, h, w, m]) => pyr(g, m, w, h, [cx, 3 + h / 2 - 1, cz]));
});

SEC = joint('Planets', [0, 0, 0], {});
// ---------------- SHATTERED PLANETS + MOONS (voxel shells; a cut one shows its glowing core) ----------------
const planet = (c, Rr, v, m1, m2, cut, core, rot) => {
  const g = grp(SEC, c, rot), n = Math.ceil(Rr / v), inS = (x, y, z) => Math.hypot(x, y, z) <= Rr;
  const isCut = (x, y, z) => cut && cut(x, y, z);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    const x = i * v, y = j * v, z = k * v, d = Math.hypot(x, y, z);
    if (!inS(x, y, z) || isCut(x, y, z)) continue;
    const nb = [[v, 0, 0], [-v, 0, 0], [0, v, 0], [0, -v, 0], [0, 0, v], [0, 0, -v]];
    const surf = nb.some(([a, b, cc]) => !inS(x + a, y + b, z + cc)), cutF = nb.some(([a, b, cc]) => inS(x + a, y + b, z + cc) && isCut(x + a, y + b, z + cc));
    if (!surf && !cutF) continue;
    let m = ((i * 7 + j * 13 + k * 5) % 5 === 0) ? m2 : m1;
    if (cutF && core) m = d < core ? CORE : d < core * 1.6 ? (((i + j + k) % 2) ? RUNE2 : VOID) : OBS3;
    put(g, box(v, v, v), m, [x, y, z]);
  }
  return g;
};
// A: the big shattered planet (left), a wedge broken out facing the arena, its core blazing; a gold debris ring
{
  const c = [-290, 125, -300], ux = 0.695, uz = 0.719;
  const P = planet(c, 82, 12, ROCK2, ROCK3, (x, y, z) => x * ux + z * uz > 6 && y > -12, 26);
  for (let k = 0; k < 11; k++) { gem(SEC, k % 3 ? ROCK2 : (k % 2 ? RUNE2 : VOID), 16 - k * 0.8, [c[0] + ux * (50 + k * 17), c[1] + 18 + (k % 4) * 9 - k * 1.5, c[2] + uz * (50 + k * 17) + ((k % 3) - 1) * 16]); }
  const rg = grp(SEC, c, [1.05, 0.7, 0.25]);
  ringOf(84, 136, (x, z, a, i) => { if (i % 9 < 2) return; put(rg, box(4, 1.4, 9), i % 4 ? GOLD : RUNE, [x, (i % 3) * 0.3, z], [0, -a, 0]); });
  ringOf(64, 156, (x, z, a, i) => { if (i % 3 === 0) put(rg, box(3, 1.2, 7), i % 2 ? VOID : GOLD3, [x, 0, z], [0, -a, 0]); });
}
// B: a ringed moon (right, high)
planet([250, 190, -300], 34, 7.5, ROCK3, ROCK, null, 0, [0.3, 0.4, 0]);
{ const rg = grp(SEC, [250, 190, -300], [0.9, 0.3, -0.35]); ringOf(56, 56, (x, z, a, i) => put(rg, box(2, 1, 6.4), i % 2 ? RUNE2 : VOID, [x, 0, z], [0, -a, 0])); }
// C: a cracked moon low behind the spawn side; D: a small moon high up
planet([210, -70, 230], 20, 6.5, ROCK2, OBS4, (x, y, z) => y > 8 && x < 4, 10);
planet([-190, 230, 210], 15, 5, ROCK3, ROCK2, null, 0);

// ---------------- THE SPIRAL VOID GALAXY far below ----------------
{
  const gy = -345;
  put(SEC, new T.CylinderGeometry(14, 14, 2, 16), CORE, [0, gy, 0]);
  ringOf(14, 22, (x, z, a, i) => gem(SEC, i % 2 ? RUNE2 : CORE, 5, [x, gy, z]));
  for (let j = 0; j < 3; j++) for (let t = 0; t < 40; t++) {
    const u = t / 40, a = j * 2.094 + u * 4.4, r = 34 + u * 300, s = 9 * (1 - u * 0.5);
    const m = u < 0.3 ? RUNE2 : u < 0.62 ? RUNE : VIO;
    put(SEC, box(s, 1, s * 1.5), m, [Math.cos(a) * r, gy - rnd() * 1.5, Math.sin(a) * r], [0, -a, 0]);
    const b = a + (rnd() - 0.5) * 0.25, rr = r + (rnd() - 0.5) * 34;
    put(SEC, box(s * 0.45, 1, s * 0.55), u < 0.5 ? VOID : VIO, [Math.cos(b) * rr, gy - 2 - rnd() * 2, Math.sin(b) * rr], [0, -b, 0]);
  }
  for (let k = 0; k < 50; k++) { const a = rnd() * 6.283, r = 60 + rnd() * 330; put(SEC, box(1.4, 1.4, 1.4), k % 2 ? VOID : RUNE, [Math.cos(a) * r, gy + 2 + rnd() * 10, Math.sin(a) * r], DIA); }
}
"""

for key, body in A.items():
    head = '// META {"name":"Arena_%s","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}\n// ==== MODEL START\n' % key
    head += "// %s BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)\n" % key.upper()
    open(os.path.join(HERE, "Arena_%s.js" % key), "w", encoding="utf-8").write(head + COMMON + body + "// ==== MODEL END\n")
    print("Arena_" + key)
