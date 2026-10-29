// META {"name":"Arena_Jungle","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}
// ==== MODEL START
// JUNGLE BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };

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
// ==== MODEL END
