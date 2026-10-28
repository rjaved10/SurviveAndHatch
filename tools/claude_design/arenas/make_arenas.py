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
const OBS = S(0x1c1624), OBS2 = S(0x2a2236), OBS3 = S(0x120e18), GOLD = S(0xc89a3a), GOLD2 = S(0xe8c060), RUNE = G(0xb06aff), RUNE2 = G(0xff4fd8), SOUL = G(0xe0c8ff), STAR = G(0xffffff);
// the VOID: no ground - just stars scattered far below and around
for (let k = 0; k < 120; k++) { const a = rnd() * 6.28, d = 120 + rnd() * 260, y = -160 + rnd() * 260; put(root, box(1.2, 1.2, 1.2), k % 5 ? STAR : RUNE, [Math.cos(a) * d, y, Math.sin(a) * d], DIA); }
// the PLATFORM: a round obsidian disc, broken at the edge - a ring of slabs with gaps, crumbling underneath
disc(OBS, R + 4, 0, 2);
disc(OBS2, R - 4, -2.05, 6);
disc(OBS3, R - 20, -8.1, 10);
for (let k = 0; k < 10; k++) { const a = rnd() * 6.28, d = R + 4 + rnd() * 4; bx(root, OBS2, Math.cos(a) * d - 4, Math.cos(a) * d + 4, -6, -1, Math.sin(a) * d - 3, Math.sin(a) * d + 3, [0.3, a, 0.2]); }
for (let k = 0; k < 6; k++) { const d = R - 30 + k * 4; bx(root, OBS3, -5, 5, -18 - k * 6, -8 - k * 6, -5 + k, 5 + k); } // the crumbling root under it
// THE RUNE CIRCLE on the floor: two glowing rings + rune marks between them + a star in the middle (flat, low)
ringOf(48, 50, (x, z, a, i) => put(root, box(7, 0.1, 0.9), RUNE, [x, 0.05, z], [0, -a + Math.PI / 2, 0]));
ringOf(32, 34, (x, z, a, i) => put(root, box(7, 0.1, 0.9), RUNE2, [x, 0.06, z], [0, -a + Math.PI / 2, 0]));
ringOf(12, 42, (x, z, a, i) => { put(root, box(0.8, 0.12, 4), RUNE, [x, 0.07, z], [0, -a + 0.5, 0]); put(root, box(0.8, 0.12, 4), RUNE, [x, 0.07, z], [0, -a - 0.5, 0]); });
// a CROWN emblem inlaid in the middle (flat): a band and five points
put(root, box(22, 0.12, 4), RUNE2, [0, 0.08, 6], []);
for (let k = 0; k < 5; k++) { const x = -10 + k * 5; put(root, box(2.2, 0.12, 6 + (k % 2) * 4), RUNE2, [x, 0.08, 2 - (k % 2) * 2], []); put(root, box(2, 0.13, 2), SOUL, [x, 0.09, -2 - (k % 2) * 4], [0, Math.PI / 4, 0]); }
// BROKEN CHUNKS drifting round the platform at different heights
ringOf(12, 96, (x, z, a, i) => { const y = -20 + (i % 4) * 14; bx(root, i % 2 ? OBS : OBS2, x - 6, x + 6, y, y + 4, z - 5, z + 5, [0.2 * (i % 3), a, 0.15]); if (i % 3 === 0) put(root, box(2, 2, 2), SOUL, [x, y + 6, z], DIA); });
// PILLARS of purple fire round the rim (gold-banded obsidian columns, a glowing flame on top)
ringOf(8, R + 12, (x, z, a, i) => { bx(root, OBS3, x - 4, x + 4, -10, 20, z - 4, z + 4); [2, 12].forEach((y) => bx(root, GOLD, x - 4.3, x + 4.3, y, y + 1, z - 4.3, z + 4.3)); bx(root, RUNE, x - 3, x + 3, 20, 25, z - 3, z + 3); bx(root, RUNE2, x - 1.8, x + 1.8, 25, 29, z - 1.8, z + 1.8); put(root, box(1.4, 1.4, 1.4), SOUL, [x, 30.5, z], DIA); });
// the RING OF FLOATING CROWNS high over the arena
ringOf(10, 80, (x, z, a, i) => { const y = 46 + (i % 2) * 6; bx(root, GOLD, x - 4, x + 4, y, y + 2, z - 4, z + 4); for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; bx(root, GOLD2, x + Math.cos(b) * 3 - 0.5, x + Math.cos(b) * 3 + 0.5, y + 2, y + 4 + (k % 2) * 1.5, z + Math.sin(b) * 3 - 0.5, z + Math.sin(b) * 3 + 0.5); } put(root, box(1.4, 1.4, 1.4), RUNE2, [x, y + 1, z - 4.2], DIA); });
// ===== THE FINAL BOSS (owner: "yes exactly final boss needs to crazy") =====
const THR = S(0x16101e), THR2 = S(0x261c34), CHAIN = S(0x3a3444), CHAIN2 = S(0x24202c), ECL = S(0x050307), CORONA = G(0xf2e2ff), CORONA2 = G(0xc07aff), VOID = G(0x8a3aff);
// THE THRONE: a colossal obsidian-and-gold throne FLOATING behind the arena (the -Z side), as tall as a tower - a
// stepped seat, armrests ending in glowing orbs, a towering back with a spiked crown top, runes down it, void
// energy pouring off its underside
{
  const tz = -150, ty = 30; // (its seat front sits ~R+60 behind the platform's edge)
  bx(root, THR, -30, 30, ty - 6, ty + 10, tz - 18, tz + 22);           // the seat block
  bx(root, GOLD, -31, 31, ty + 10, ty + 12, tz - 19, tz + 23);         // gold trim round the seat
  bx(root, THR2, -26, 26, ty + 12, ty + 16, tz - 14, tz + 18);         // the cushion
  [-1, 1].forEach((sd) => {                                            // armrests + orbs
    bx(root, THR, sd * 30 - 6, sd * 30 + 6, ty + 10, ty + 28, tz - 16, tz + 22);
    bx(root, GOLD2, sd * 30 - 6.5, sd * 30 + 6.5, ty + 28, ty + 30, tz - 16.5, tz + 22.5);
    put(root, box(8, 8, 8), RUNE, [sd * 30, ty + 35, tz + 18], DIA);
  });
  // the towering back: stacked, narrowing slabs with a gold edge, runes glowing up the middle
  for (let k = 0; k < 5; k++) { const w = 60 - k * 8, y0 = ty + 12 + k * 22; bx(root, k % 2 ? THR2 : THR, -w / 2, w / 2, y0, y0 + 22, tz - 26, tz - 14); bx(root, GOLD, -w / 2 - 0.6, w / 2 + 0.6, y0 + 20, y0 + 22, tz - 26.5, tz - 13.5); }
  for (let k = 0; k < 9; k++) put(root, box(3, 6, 1), k % 2 ? RUNE : RUNE2, [0, ty + 22 + k * 11, tz - 13.4], []);
  // the spiked crown top
  for (let k = 0; k < 7; k++) { const x = -18 + k * 6, h = 12 + (k % 2 ? 0 : 10) + (k === 3 ? 14 : 0); put(root, slope(5, h, 5), k === 3 ? GOLD2 : GOLD, [x, ty + 122 + h / 2, tz - 20], [0, 0, 0]); if (k % 2 === 0) put(root, box(3, 3, 3), RUNE2, [x, ty + 124 + h, tz - 20], DIA); }
  // void energy pouring off its underside (glowing chunks falling away)
  for (let k = 0; k < 14; k++) { const x = -26 + (k * 37) % 52, y = ty - 10 - (k % 5) * 9, z = tz - 14 + (k * 23) % 34; put(root, box(3 + (k % 3), 3 + (k % 3), 3 + (k % 3)), k % 3 ? VOID : RUNE2, [x, y, z], DIA); }
}
// GIANT CHAINS hanging out of the darkness down to the platform's rim: 6 chains, each link a flat ring of 4 blocks,
// links alternating flat / edge-on, sagging slightly
const link = (p, ang, flat, m) => { const r = 3.2, t = 1.1; // (a link = 4 bars round a hole)
  const c = Math.cos(ang + (flat ? 0 : Math.PI / 2)), s2 = Math.sin(ang + (flat ? 0 : Math.PI / 2));
  [[-r, 0, t, r * 2.6], [r, 0, t, r * 2.6]].forEach(([ox, oy, sx, sy]) => put(root, box(sx, sy, t * 1.4), m, [p[0] + ox * c, p[1] + oy, p[2] - ox * s2], [0, ang + (flat ? 0 : Math.PI / 2), 0]));
  [[0, r * 1.3], [0, -r * 1.3]].forEach(([ox, oy]) => put(root, box(r * 2 + t, t, t * 1.4), m, [p[0] + ox * c, p[1] + oy, p[2] - ox * s2], [0, ang + (flat ? 0 : Math.PI / 2), 0]));
};
ringOf(6, R + 6, (x, z, a, i) => {
  const top = [x * 2.2, 260, z * 2.2], bot = [x, 1, z]; // (from high + far out, down to the rim)
  const n = 34;
  for (let k = 0; k <= n; k++) {
    const u = k / n, sag = Math.sin(u * Math.PI) * 10;
    link([top[0] + (bot[0] - top[0]) * u, top[1] + (bot[1] - top[1]) * u - sag, top[2] + (bot[2] - top[2]) * u], a, k % 2 === 0, k % 2 ? CHAIN : CHAIN2);
  }
  // the shackle where it bites into the platform: a gold clamp + a glowing rune
  bx(root, GOLD, x - 4, x + 4, -2, 3, z - 4, z + 4, [0, -a, 0]);
  put(root, box(2.4, 2.4, 2.4), RUNE2, [x, 4.5, z], DIA);
});
// THE ECLIPSE: a huge black moon in the sky behind the throne with a blazing white-violet corona round it (two rings
// of glowing blocks + long flares)
{
  const ez = -330, ey = 170, er = 70;
  put(root, new T.CylinderGeometry(er, er, 4, 48), ECL, [0, ey, ez], [Math.PI / 2, 0, 0]);
  ringOf(56, er + 4, (x, y, a, i) => put(root, box(9, 4, 3), i % 2 ? CORONA : CORONA2, [x, ey + y, ez + 3], [0, 0, a + Math.PI / 2]));
  ringOf(40, er + 12, (x, y, a, i) => { if (i % 2) put(root, box(4, 14 + (i % 4) * 8, 2), i % 4 === 1 ? CORONA2 : VOID, [x * (1 + (i % 4) * 0.05), ey + y * (1 + (i % 4) * 0.05), ez + 2], [0, 0, a + Math.PI / 2]); });
}
"""

for key, body in A.items():
    head = '// META {"name":"Arena_%s","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}\n// ==== MODEL START\n' % key
    head += "// %s BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)\n" % key.upper()
    open(os.path.join(HERE, "Arena_%s.js" % key), "w", encoding="utf-8").write(head + COMMON + body + "// ==== MODEL END\n")
    print("Arena_" + key)
