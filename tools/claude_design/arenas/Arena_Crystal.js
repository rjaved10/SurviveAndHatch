// META {"name":"Arena_Crystal","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}
// ==== MODEL START
// CRYSTAL BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };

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
// ==== MODEL END
