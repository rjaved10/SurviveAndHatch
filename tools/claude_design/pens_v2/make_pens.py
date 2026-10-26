"""python make_pens.py -> pens_v2/Theme<N>.js (the KIT) + pens_v2/Theme<N>_preview.js (a little pen to look at)
BLOCK-BUILT PEN THEMES (owner 2026-10-25: "now we lowkey need a redesign of the pen styles" -> the same 6 themes, in
the block style of the new pets: layered blocks, two-tone, slopes, small glow accents; fences + gate + corners, the
pen floor, the collect pad + the upgrade sign). 1 design unit = 1 stud. Each theme defines builder functions:
  post(x, z) | rail(x0, x1, z) (along X, y 2.2 .. 4.3) | arch(x, z) (legs at x +- 5.8, the opening |dx| < 4.8, y < 7.2
  kept clear) | pillar(x, z) | pad(x, z) (a frame round the 5 x 5 collect pad, low enough to walk on) |
  signFrame(x, z) (round the 8 x 5 upgrade board centred at y 3.6 - its front face stays clear) | tile(x, z) (an 8 x 8
  floor tile, rendered top-down into the floor texture)
The KIT places them like PEN_BRIEF.md (Post x 0, Rail x 3.5..12.5, Arch x 24, Pillar x 40) plus Pad x 58,
SignFrame x 74, Tile x 92 as their own joints."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

COMMON = """// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
"""

THEMES = {
    1: ("Farm", "#ffc24a", "#24301a", """
const WOOD = S(0xc0874a), WOOD2 = S(0x9a6436), WOODD = S(0x6e4423), ROPE = S(0xd9b77a), ROPE2 = S(0xb08f58),
  ROOF = S(0xc8442e), ROOF2 = S(0x8e2e22), HAY = S(0xe8c25a), HAY2 = S(0xc99d3a), IRON = S(0x3a3330),
  STONE = S(0x9a948a), STONE2 = S(0x7e786e), LAMP = G(0xffc24a), PLANK = S(0xd09658), PLANK2 = S(0xb57c42), GAP = S(0x5a3a1e), GRASS = S(0x7cc84a), GRASS2 = S(0x62ae3a);
const lantern = (par, x, y, z) => { // y = bottom
  bx(par, IRON, x - 0.34, x + 0.34, y, y + 0.14, z - 0.34, z + 0.34);
  bx(par, LAMP, x - 0.26, x + 0.26, y + 0.14, y + 0.66, z - 0.26, z + 0.26);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => bx(par, IRON, x + a * 0.29 - 0.05, x + a * 0.29 + 0.05, y + 0.14, y + 0.66, z + b * 0.29 - 0.05, z + b * 0.29 + 0.05));
  bx(par, IRON, x - 0.4, x + 0.4, y + 0.66, y + 0.8, z - 0.4, z + 0.4);
  bx(par, IRON, x - 0.22, x + 0.22, y + 0.8, y + 0.95, z - 0.22, z + 0.22);
};
const gable = (par, x, y, z, len, depth, h) => { // a red shingle roof along X, ridge at y + h
  put(par, slope(len, h, depth / 2), ROOF, [x, y + h / 2, z - depth / 4]);
  put(par, slope(len, h, depth / 2), ROOF, [x, y + h / 2, z + depth / 4], [0, Math.PI, 0]);
  for (let k = 1; k < 3; k++) { // shingle rows
    const t = k / 3;
    [-1, 1].forEach((sd) => bx(par, ROOF2, x - len / 2, x + len / 2, y + h * t - 0.04, y + h * t + 0.04, z + sd * (depth / 2) * (1 - t) - 0.06, z + sd * (depth / 2) * (1 - t) + 0.06));
  }
  bx(par, ROOF2, x - len / 2 - 0.1, x + len / 2 + 0.1, y + h - 0.1, y + h + 0.16, z - 0.18, z + 0.18); // ridge cap
};
function post(par, x, z) {
  bx(par, STONE, x - 0.8, x + 0.8, 0, 0.35, z - 0.8, z + 0.8);
  bx(par, STONE2, x - 0.86, x + 0.86, 0, 0.12, z - 0.86, z + 0.86);
  bx(par, WOOD, x - 0.6, x + 0.6, 0.35, 4.4, z - 0.6, z + 0.6);
  bx(par, WOOD2, x - 0.66, x + 0.66, 0.35, 0.85, z - 0.66, z + 0.66);
  [1.6, 2.9].forEach((y) => bx(par, WOODD, x - 0.63, x + 0.63, y, y + 0.08, z - 0.63, z + 0.63));
  bx(par, ROPE, x - 0.7, x + 0.7, 3.45, 3.8, z - 0.7, z + 0.7);
  bx(par, ROPE2, x - 0.72, x + 0.72, 3.58, 3.66, z - 0.72, z + 0.72);
  bx(par, WOOD2, x - 0.76, x + 0.76, 4.4, 4.62, z - 0.76, z + 0.76);
  bx(par, WOODD, x - 0.52, x + 0.52, 4.62, 4.86, z - 0.52, z + 0.52);
  bx(par, WOOD2, x - 0.26, x + 0.26, 4.86, 5.1, z - 0.26, z + 0.26);
}
function rail(par, x0, x1, z) {
  bx(par, WOOD, x0, x1, 3.75, 4.3, z - 0.17, z + 0.17);
  bx(par, WOOD2, x0, x1, 3.75, 3.84, z - 0.2, z + 0.2);
  bx(par, WOOD, x0, x1, 2.2, 2.72, z - 0.17, z + 0.17);
  bx(par, WOOD2, x0, x1, 2.2, 2.29, z - 0.2, z + 0.2);
  [-1, 1].forEach((sd) => { bx(par, WOODD, x0, x1, 4.02, 4.06, z + sd * 0.18 - 0.02, z + sd * 0.18 + 0.02); bx(par, WOODD, x0, x1, 2.45, 2.49, z + sd * 0.18 - 0.02, z + sd * 0.18 + 0.02); });
  bx(par, ROPE, x0, x1, 3.12, 3.36, z - 0.12, z + 0.12); // a rope run between the planks
  for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.6) bx(par, ROPE2, x - 0.05, x + 0.05, 3.08, 3.4, z - 0.14, z + 0.14, [0, 0, 0.5]);
}
function arch(par, x, z) {
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, STONE, cx - 0.9, cx + 0.9, 0, 0.4, z - 0.9, z + 0.9);
    bx(par, WOOD, cx - 0.7, cx + 0.7, 0.4, 8.6, z - 0.7, z + 0.7);
    bx(par, WOOD2, cx - 0.76, cx + 0.76, 0.4, 0.95, z - 0.76, z + 0.76);
    [2.6, 5.0].forEach((y) => bx(par, WOODD, cx - 0.72, cx + 0.72, y, y + 0.1, z - 0.72, z + 0.72));
    bx(par, ROPE, cx - 0.8, cx + 0.8, 6.8, 7.2, z - 0.8, z + 0.8);
    bx(par, WOOD2, cx + sd * 1.0 - 0.18, cx + sd * 1.0 + 0.18, 6.2, 8.4, z - 0.18, z + 0.18, [0, 0, -sd * 0.5]); // knee brace (outside)
  });
  bx(par, WOOD, x - 7.0, x + 7.0, 8.6, 9.5, z - 0.75, z + 0.75); // crossbeam
  bx(par, WOOD2, x - 7.06, x + 7.06, 8.6, 8.72, z - 0.8, z + 0.8);
  bx(par, PLANK, x - 2.4, x + 2.4, 8.7, 9.4, z - 0.86, z - 0.76); // a plank sign on the front
  bx(par, WOODD, x - 2.4, x + 2.4, 8.68, 8.74, z - 0.88, z - 0.76);
  [-2.1, 2.1].forEach((dx) => bx(par, IRON, x + dx - 0.07, x + dx + 0.07, 9.0, 9.14, z - 0.92, z - 0.86)); // nails
  // a little horseshoe on the sign (blocks)
  bx(par, IRON, x - 0.45, x - 0.3, 8.85, 9.3, z - 0.92, z - 0.86); bx(par, IRON, x + 0.3, x + 0.45, 8.85, 9.3, z - 0.92, z - 0.86); bx(par, IRON, x - 0.45, x + 0.45, 8.82, 8.95, z - 0.92, z - 0.86);
  gable(par, x, 9.5, z, 15.2, 2.4, 1.6); // the little red roof
  bx(par, IRON, x - 0.06, x + 0.06, 7.95, 8.6, z - 0.06, z + 0.06); // lantern chain
  lantern(par, x, 7.3, z);
}
function pillar(par, x, z) {
  // two hay bales stacked crosswise, twine bands, a lantern post on top
  bx(par, HAY, x - 1.25, x + 1.25, 0, 1.25, z - 0.85, z + 0.85);
  [-0.6, 0.6].forEach((dx) => bx(par, HAY2, x + dx - 0.08, x + dx + 0.08, 0, 1.28, z - 0.88, z + 0.88));
  bx(par, HAY, x - 0.85, x + 0.85, 1.25, 2.5, z - 1.25, z + 1.25);
  [-0.6, 0.6].forEach((dz) => bx(par, HAY2, x - 0.88, x + 0.88, 1.25, 2.53, z + dz - 0.08, z + dz + 0.08));
  bx(par, WOOD2, x - 0.22, x + 0.22, 2.5, 6.3, z - 0.22, z + 0.22);
  bx(par, WOOD, x - 0.6, x + 0.6, 6.3, 6.5, z - 0.12, z + 0.12); // a little arm
  lantern(par, x, 6.5, z);
}
function pad(par, x, z) { // a plank frame round the pad, corner posts
  [-1, 1].forEach((sd) => { bx(par, PLANK, x - 3.7, x + 3.7, 0, 0.55, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, PLANK2, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.55, z - 2.6, z + 2.6); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { bx(par, WOOD2, x + a * 3.4 - 0.4, x + a * 3.4 + 0.4, 0, 1.0, z + b * 3.4 - 0.4, z + b * 3.4 + 0.4); bx(par, WOODD, x + a * 3.4 - 0.48, x + a * 3.4 + 0.48, 1.0, 1.12, z + b * 3.4 - 0.48, z + b * 3.4 + 0.48); });
}
function signFrame(par, x, z) { // log posts each side of the 8 x 5 board, a little roof over it
  [-1, 1].forEach((sd) => { bx(par, WOOD, x + sd * 4.55 - 0.45, x + sd * 4.55 + 0.45, 0, 7.0, z - 0.5, z + 0.5); bx(par, WOOD2, x + sd * 4.55 - 0.5, x + sd * 4.55 + 0.5, 0, 0.5, z - 0.55, z + 0.55); });
  bx(par, WOOD2, x - 5.1, x + 5.1, 6.1, 6.6, z - 0.55, z + 0.55);
  gable(par, x, 6.6, z, 11.0, 1.8, 1.1);
}
function tile(par, x, z) { // 8 x 8 of farmyard GRASS with patches of straw (owner: "u can u put eggs on wood?")
  bx(par, GRASS, x - 4, x + 4, 0, 0.16, z - 4, z + 4);
  [[-2.4, -1.8, 1.4], [1.8, 2.2, 1.2], [2.6, -2.8, 0.8], [-2.8, 2.6, 0.7]].forEach(([dx, dz, r]) => bx(par, GRASS2, x + dx - r, x + dx + r, 0, 0.18, z + dz - r * 0.7, z + dz + r * 0.7)); // darker grass clumps
  // straw: short thin blocks scattered at angles
  [[-1.2, 0.6, 0.3], [0.4, -0.4, -0.6], [1.4, 1.0, 1.1], [-0.4, -2.2, 0.2], [-3.0, -0.2, -0.9], [3.1, 0.2, 0.7], [0.2, 3.0, -0.3], [-1.8, 3.3, 1.3], [2.0, -3.4, 0.4], [-3.3, -3.2, -0.2]].forEach(([dx, dz, r], i) =>
    put(par, box(1.1, 0.08, 0.14), i % 2 ? HAY : HAY2, [x + dx, 0.2, z + dz], [0, r, 0]));
}
"""),
    2: ("Stone", "#ff8a2a", "#22261e", """
const ST = S(0xa29c90), ST2 = S(0x857f74), ST3 = S(0xbcb6aa), MOSS = S(0x5e9a3a), MOSS2 = S(0x487c2c), IRON = S(0x3a3632),
  WOODT = S(0x6e4a2a), FIRE = G(0xff8a2a), FIRE2 = G(0xffd24a), TILE1 = S(0xa8a296), TILE2 = S(0x96907f), GROUT = S(0x6e685e);
const torch = (par, x, y, z) => { // an iron bowl with a flame, y = its base
  bx(par, IRON, x - 0.45, x + 0.45, y, y + 0.3, z - 0.45, z + 0.45);
  bx(par, IRON, x - 0.55, x + 0.55, y + 0.3, y + 0.45, z - 0.55, z + 0.55);
  bx(par, FIRE, x - 0.38, x + 0.38, y + 0.45, y + 0.95, z - 0.38, z + 0.38);
  bx(par, FIRE2, x - 0.22, x + 0.22, y + 0.95, y + 1.35, z - 0.22, z + 0.22);
  put(par, box(0.18, 0.18, 0.18), FIRE2, [x, y + 1.5, z], DIA);
};
function post(par, x, z) { // stacked stone blocks, offset a little, moss at the foot
  bx(par, ST2, x - 0.9, x + 0.9, 0, 0.5, z - 0.9, z + 0.9);
  bx(par, ST, x - 0.72, x + 0.72, 0.5, 1.7, z - 0.72, z + 0.72);
  bx(par, ST3, x - 0.68, x + 0.68, 1.7, 2.9, z - 0.68, z + 0.68);
  bx(par, ST, x - 0.72, x + 0.72, 2.9, 4.1, z - 0.72, z + 0.72);
  [1.7, 2.9].forEach((y) => bx(par, ST2, x - 0.74, x + 0.74, y - 0.04, y + 0.04, z - 0.74, z + 0.74)); // mortar lines
  bx(par, ST2, x - 0.85, x + 0.85, 4.1, 4.45, z - 0.85, z + 0.85); // capstone
  bx(par, ST3, x - 0.6, x + 0.6, 4.45, 4.7, z - 0.6, z + 0.6);
  bx(par, MOSS, x - 0.95, x + 0.2, 0.45, 0.62, z - 0.95, z - 0.2); // moss
  bx(par, MOSS2, x + 0.2, x + 0.76, 0.45, 0.58, z + 0.3, z + 0.95);
}
function rail(par, x0, x1, z) { // a low stone wall top + a stone rail with moss creeping along
  bx(par, ST, x0, x1, 3.7, 4.25, z - 0.3, z + 0.3);
  bx(par, ST2, x0, x1, 3.66, 3.74, z - 0.32, z + 0.32);
  bx(par, ST3, x0, x1, 2.2, 2.7, z - 0.28, z + 0.28);
  for (let x = x0 + 0.9; x < x1; x += 1.8) bx(par, ST2, x - 0.04, x + 0.04, 2.2, 2.7, z - 0.3, z + 0.3); // block joints
  for (let x = x0 + 1.4; x < x1; x += 3.6) bx(par, MOSS, x - 0.5, x + 0.5, 4.25, 4.33, z - 0.32, z + 0.32);
}
function arch(par, x, z) { // a stone archway with a keystone and torches on the legs
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, ST2, cx - 1.0, cx + 1.0, 0, 0.6, z - 1.0, z + 1.0);
    [[0.6, 2.2, ST], [2.2, 3.8, ST3], [3.8, 5.4, ST], [5.4, 7.0, ST3], [7.0, 8.4, ST]].forEach(([y0, y1, m], i) => bx(par, m, cx - 0.8 + (i % 2) * 0.05, cx + 0.8 - (i % 2) * 0.05, y0, y1, z - 0.8, z + 0.8));
    torch(par, cx - sd * 1.15, 5.0, z - 0.2);
    bx(par, IRON, cx - sd * 0.85 - 0.12, cx - sd * 0.85 + 0.12, 4.6, 5.1, z - 0.32, z - 0.08); // bracket
    bx(par, MOSS, cx - 0.82, cx + 0.82, 0.55, 0.7, z - 0.9, z - 0.3);
  });
  // the arch top: stepped blocks rising to a keystone
  bx(par, ST, x - 6.6, x + 6.6, 8.4, 9.3, z - 0.9, z + 0.9);
  bx(par, ST3, x - 4.8, x + 4.8, 9.3, 10.0, z - 0.85, z + 0.85);
  bx(par, ST, x - 2.6, x + 2.6, 10.0, 10.6, z - 0.8, z + 0.8);
  bx(par, ST2, x - 0.75, x + 0.75, 8.6, 11.2, z - 1.0, z + 1.0); // the keystone
  bx(par, FIRE, x - 0.3, x + 0.3, 9.6, 10.2, z - 1.04, z - 0.98); // a glowing rune on it
  for (let dx = -5.6; dx <= 5.6; dx += 2.8) bx(par, ST2, x + dx - 0.05, x + dx + 0.05, 8.4, 9.3, z - 0.92, z + 0.92);
  bx(par, MOSS, x + 1.2, x + 4.4, 9.98, 10.08, z - 0.86, z + 0.86);
}
function pillar(par, x, z) { // a stone column with a fire brazier
  bx(par, ST2, x - 1.3, x + 1.3, 0, 0.6, z - 1.3, z + 1.3);
  bx(par, ST, x - 1.0, x + 1.0, 0.6, 2.6, z - 1.0, z + 1.0);
  bx(par, ST3, x - 0.92, x + 0.92, 2.6, 4.6, z - 0.92, z + 0.92);
  bx(par, ST, x - 1.0, x + 1.0, 4.6, 6.0, z - 1.0, z + 1.0);
  bx(par, ST2, x - 1.2, x + 1.2, 6.0, 6.4, z - 1.2, z + 1.2);
  bx(par, MOSS, x - 1.32, x + 0.2, 0.55, 0.7, z - 1.32, z - 0.3);
  torch(par, x, 6.4, z);
}
function pad(par, x, z) { // a ring of flagstones, torches at two corners
  [-1, 1].forEach((sd) => { bx(par, ST, x - 3.7, x + 3.7, 0, 0.5, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, ST3, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.5, z - 2.6, z + 2.6); });
  [[-1, -1], [1, 1]].forEach(([a, b]) => { bx(par, ST2, x + a * 3.4 - 0.5, x + a * 3.4 + 0.5, 0, 0.9, z + b * 3.4 - 0.5, z + b * 3.4 + 0.5); torch(par, x + a * 3.4, 0.9, z + b * 3.4); });
}
function signFrame(par, x, z) { // stone pillars + a stone lintel with a moss tuft
  [-1, 1].forEach((sd) => { const cx = x + sd * 4.6; bx(par, ST2, cx - 0.6, cx + 0.6, 0, 0.5, z - 0.6, z + 0.6); bx(par, ST, cx - 0.48, cx + 0.48, 0.5, 6.4, z - 0.5, z + 0.5); });
  bx(par, ST3, x - 5.3, x + 5.3, 6.3, 7.1, z - 0.6, z + 0.6);
  bx(par, ST2, x - 0.7, x + 0.7, 7.1, 7.7, z - 0.55, z + 0.55);
  bx(par, MOSS, x - 4.0, x - 1.4, 7.1, 7.18, z - 0.6, z + 0.6);
}
function tile(par, x, z) { // 8 x 8 of flagstones (2 x 2 slabs, shades varying) with grout + a little moss
  bx(par, GROUT, x - 4, x + 4, 0, 0.12, z - 4, z + 4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bx(par, (i + j * 3) % 3 === 0 ? TILE2 : TILE1, x - 4 + i * 2 + 0.07, x - 2 + i * 2 - 0.07, 0, 0.2, z - 4 + j * 2 + 0.07, z - 2 + j * 2 - 0.07);
  bx(par, MOSS, x - 2.07, x - 1.4, 0, 0.21, z + 1.0, z + 1.6);
  bx(par, MOSS2, x + 1.93, x + 2.4, 0, 0.21, z - 2.6, z - 2.1);
}
"""),
    3: ("Steel", "#4ab8ff", "#1c2028", """
const GUN = S(0x4a5060), GUN2 = S(0x363a46), STEEL = S(0x8a92a2), HAZY = S(0xf5c518), HAZK = S(0x1e1e22), BOLT = S(0xb8c0cc),
  WARN = G(0xff3a2a), SPOT = G(0x6ad0ff), PLATE = S(0x7c8494), PLATE2 = S(0x6a7282), SEAM = S(0x4c5260);
const hazard = (par, x0, x1, y0, y1, z0, z1) => { // yellow + black diagonal stripes as alternating blocks
  const n = Math.max(2, Math.round((x1 - x0) / 0.5));
  for (let i = 0; i < n; i++) bx(par, i % 2 ? HAZK : HAZY, x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, y0, y1, z0, z1);
};
function post(par, x, z) { // a gunmetal post, bolted base plate, a hazard band, a red warning light
  bx(par, GUN2, x - 0.9, x + 0.9, 0, 0.25, z - 0.9, z + 0.9);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => bx(par, BOLT, x + a * 0.68 - 0.1, x + a * 0.68 + 0.1, 0.25, 0.38, z + b * 0.68 - 0.1, z + b * 0.68 + 0.1));
  bx(par, GUN, x - 0.55, x + 0.55, 0.25, 4.3, z - 0.55, z + 0.55);
  [-1, 1].forEach((sd) => bx(par, GUN2, x + sd * 0.45 - 0.06, x + sd * 0.45 + 0.06, 0.3, 4.2, z - 0.57, z + 0.57));
  hazard(par, x - 0.58, x + 0.58, 1.0, 1.5, z - 0.58, z + 0.58);
  bx(par, STEEL, x - 0.66, x + 0.66, 4.3, 4.5, z - 0.66, z + 0.66);
  bx(par, WARN, x - 0.25, x + 0.25, 4.5, 4.85, z - 0.25, z + 0.25);
  bx(par, GUN2, x - 0.32, x + 0.32, 4.85, 4.95, z - 0.32, z + 0.32);
}
function rail(par, x0, x1, z) { // two steel I-beams with bolts
  [[3.85, 4.3], [2.2, 2.65]].forEach(([y0, y1]) => {
    bx(par, STEEL, x0, x1, y0, y0 + 0.1, z - 0.26, z + 0.26);
    bx(par, STEEL, x0, x1, y1 - 0.1, y1, z - 0.26, z + 0.26);
    bx(par, GUN, x0, x1, y0 + 0.1, y1 - 0.1, z - 0.08, z + 0.08);
    for (let x = x0 + 0.6; x < x1; x += 1.2) bx(par, BOLT, x - 0.07, x + 0.07, (y0 + y1) / 2 - 0.07, (y0 + y1) / 2 + 0.07, z - 0.12, z + 0.12);
  });
  hazard(par, x0, x1, 3.2, 3.42, z - 0.05, z + 0.05);
}
function arch(par, x, z) { // an industrial gate: steel towers with hazard bands, an I-beam header, warning lights
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, GUN2, cx - 1.0, cx + 1.0, 0, 0.35, z - 1.0, z + 1.0);
    bx(par, GUN, cx - 0.75, cx + 0.75, 0.35, 8.4, z - 0.75, z + 0.75);
    [-1, 1].forEach((s2) => bx(par, GUN2, cx + s2 * 0.6 - 0.08, cx + s2 * 0.6 + 0.08, 0.4, 8.3, z - 0.78, z + 0.78));
    hazard(par, cx - 0.78, cx + 0.78, 1.0, 1.7, z - 0.78, z + 0.78);
    hazard(par, cx - 0.78, cx + 0.78, 6.0, 6.5, z - 0.78, z + 0.78);
    for (let y = 2.2; y < 5.8; y += 0.9) bx(par, BOLT, cx - 0.1, cx + 0.1, y, y + 0.14, z - 0.84, z - 0.76);
    bx(par, WARN, cx - 0.3, cx + 0.3, 8.9, 9.4, z - 0.3, z + 0.3); // warning lights on top
  });
  bx(par, STEEL, x - 7.0, x + 7.0, 8.4, 8.55, z - 0.9, z + 0.9);
  bx(par, GUN, x - 7.0, x + 7.0, 8.55, 9.15, z - 0.25, z + 0.25);
  bx(par, STEEL, x - 7.0, x + 7.0, 9.15, 9.3, z - 0.9, z + 0.9);
  hazard(par, x - 4.0, x + 4.0, 8.6, 9.1, z - 0.92, z - 0.86);
  bx(par, SPOT, x - 1.0, x + 1.0, 8.0, 8.4, z - 0.5, z + 0.5); // a floodlight under the header
  bx(par, GUN2, x - 1.15, x + 1.15, 8.3, 8.45, z - 0.6, z + 0.6);
}
function pillar(par, x, z) { // a lattice pylon with a blue spotlight
  bx(par, GUN2, x - 1.3, x + 1.3, 0, 0.35, z - 1.3, z + 1.3);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => bx(par, GUN, x + a * 0.85 - 0.16, x + a * 0.85 + 0.16, 0.35, 6.6, z + b * 0.85 - 0.16, z + b * 0.85 + 0.16));
  for (let y = 1.2; y < 6.4; y += 1.3) { bx(par, STEEL, x - 1.0, x + 1.0, y, y + 0.12, z - 1.0, z + 1.0); }
  hazard(par, x - 1.02, x + 1.02, 0.4, 0.8, z - 1.02, z + 1.02);
  bx(par, GUN2, x - 1.1, x + 1.1, 6.6, 6.9, z - 1.1, z + 1.1);
  bx(par, GUN, x - 0.6, x + 0.6, 6.9, 7.6, z - 0.6, z + 0.6);
  bx(par, SPOT, x - 0.45, x + 0.45, 7.0, 7.5, z - 0.62, z - 0.55); // the spotlight's lens
  bx(par, SPOT, x - 0.25, x + 0.25, 7.6, 7.85, z - 0.25, z + 0.25);
}
function pad(par, x, z) { // a hazard-striped steel frame
  [-1, 1].forEach((sd) => { hazard(par, x - 3.7, x + 3.7, 0, 0.45, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, STEEL, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.45, z - 2.6, z + 2.6); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { bx(par, GUN2, x + a * 3.4 - 0.4, x + a * 3.4 + 0.4, 0, 0.8, z + b * 3.4 - 0.4, z + b * 3.4 + 0.4); bx(par, WARN, x + a * 3.4 - 0.18, x + a * 3.4 + 0.18, 0.8, 1.05, z + b * 3.4 - 0.18, z + b * 3.4 + 0.18); });
}
function signFrame(par, x, z) { // steel uprights + an I-beam header with a warning light
  [-1, 1].forEach((sd) => { const cx = x + sd * 4.55; bx(par, GUN2, cx - 0.6, cx + 0.6, 0, 0.3, z - 0.6, z + 0.6); bx(par, GUN, cx - 0.4, cx + 0.4, 0.3, 6.5, z - 0.45, z + 0.45); hazard(par, cx - 0.42, cx + 0.42, 0.6, 1.2, z - 0.47, z + 0.47); });
  bx(par, STEEL, x - 5.2, x + 5.2, 6.3, 6.45, z - 0.6, z + 0.6);
  bx(par, GUN, x - 5.2, x + 5.2, 6.45, 6.95, z - 0.2, z + 0.2);
  bx(par, STEEL, x - 5.2, x + 5.2, 6.95, 7.1, z - 0.6, z + 0.6);
  bx(par, WARN, x - 0.3, x + 0.3, 7.1, 7.5, z - 0.3, z + 0.3);
}
function tile(par, x, z) { // diamond-plate steel: 2 big plates, raised diamond studs, bolted corners
  bx(par, SEAM, x - 4, x + 4, 0, 0.12, z - 4, z + 4);
  [-1, 1].forEach((sd) => bx(par, PLATE, x - 3.94, x + 3.94, 0, 0.2, z + sd * 2 - 1.94, z + sd * 2 + 1.94));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) put(par, box(0.42, 0.06, 0.12), PLATE2, [x - 3.5 + i, 0.22, z - 3.5 + j], [0, (i % 2 ? 0.7 : -0.7), 0]);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => [-2, 2].forEach((zz) => bx(par, BOLT, x + a * 3.6 - 0.12, x + a * 3.6 + 0.12, 0.2, 0.28, z + zz + b * 1.6 - 0.12, z + zz + b * 1.6 + 0.12)));
}
"""),
    4: ("Crystal", "#6ae8ff", "#18202e", """
const PALE = S(0xdfe6f0), PALE2 = S(0xc0c8d6), PALE3 = S(0xf2f6fb), CRY = G(0x6ae8ff), CRY2 = G(0xb38aff), CRY3 = G(0xd8fbff),
  ICEB = S(0x9fd8f0), FLOOR1 = S(0xcfe8f6), FLOOR2 = S(0xb8dcf0);
const shard = (par, x, y, z, h, w, m, tilt) => { // a crystal: a tall block with a pointed slope top
  bx(par, m, x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, tilt);
  put(par, box(w * 0.7, w * 0.7, w * 0.7), m, [x, y + h + w * 0.15, z], DIA);
};
function post(par, x, z) { // pale stone post crowned with a glowing crystal cluster
  bx(par, PALE2, x - 0.85, x + 0.85, 0, 0.4, z - 0.85, z + 0.85);
  bx(par, PALE, x - 0.6, x + 0.6, 0.4, 3.8, z - 0.6, z + 0.6);
  [-1, 1].forEach((sd) => bx(par, PALE2, x + sd * 0.45 - 0.07, x + sd * 0.45 + 0.07, 0.5, 3.7, z - 0.62, z + 0.62));
  bx(par, PALE3, x - 0.72, x + 0.72, 3.8, 4.05, z - 0.72, z + 0.72);
  shard(par, x, 4.05, z, 0.9, 0.5, CRY);
  shard(par, x - 0.32, 4.05, z + 0.1, 0.5, 0.3, CRY2);
  shard(par, x + 0.3, 4.05, z - 0.15, 0.6, 0.3, CRY3);
}
function rail(par, x0, x1, z) { // pale rails studded with little crystals
  bx(par, PALE, x0, x1, 3.9, 4.3, z - 0.2, z + 0.2);
  bx(par, PALE2, x0, x1, 3.86, 3.94, z - 0.22, z + 0.22);
  bx(par, PALE, x0, x1, 2.2, 2.6, z - 0.2, z + 0.2);
  for (let xx = x0 + 0.75; xx < x1 - 0.2; xx += 1.5) { put(par, box(0.3, 0.3, 0.3), (Math.round(xx * 10) % 2) ? CRY : CRY2, [xx, 4.4, z], DIA); bx(par, ICEB, xx - 0.06, xx + 0.06, 2.6, 3.9, z - 0.06, z + 0.06); }
}
function arch(par, x, z) { // crystal arch: pale columns wrapped in crystals, a big floating gem
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, PALE2, cx - 1.0, cx + 1.0, 0, 0.5, z - 1.0, z + 1.0);
    bx(par, PALE, cx - 0.72, cx + 0.72, 0.5, 8.4, z - 0.72, z + 0.72);
    [2.0, 4.6, 7.0].forEach((y) => bx(par, PALE3, cx - 0.8, cx + 0.8, y, y + 0.22, z - 0.8, z + 0.8));
    shard(par, cx + sd * 0.95, 0.5, z, 1.6, 0.5, CRY, [0, 0, -sd * 0.25]); // crystals growing out at the foot (outside)
    shard(par, cx + sd * 1.0, 0.5, z + 0.5, 1.0, 0.36, CRY2, [0, 0, -sd * 0.35]);
    shard(par, cx + sd * 0.9, 5.2, z, 1.0, 0.36, CRY3, [0, 0, -sd * 0.4]);
  });
  bx(par, PALE, x - 6.9, x + 6.9, 8.4, 9.2, z - 0.85, z + 0.85);
  bx(par, PALE3, x - 6.9, x + 6.9, 9.2, 9.4, z - 0.9, z + 0.9);
  for (let dx = -6; dx <= 6; dx += 1.5) shard(par, x + dx, 9.4, z, 0.4 + (Math.abs(dx) < 1 ? 0.6 : (Math.abs(dx) % 3) * 0.2), 0.34, (dx * 2) % 3 ? CRY : CRY2);
  put(par, box(1.3, 1.3, 1.3), CRY, [x, 11.4, z], DIA); // the big floating gem
  put(par, box(0.8, 0.8, 0.8), CRY3, [x, 11.4, z], [0, Math.PI / 4, 0]);
}
function pillar(par, x, z) { // a crystal cluster on a pale base
  bx(par, PALE2, x - 1.3, x + 1.3, 0, 0.5, z - 1.3, z + 1.3);
  bx(par, PALE, x - 1.0, x + 1.0, 0.5, 1.4, z - 1.0, z + 1.0);
  shard(par, x, 1.4, z, 4.8, 1.0, CRY);
  shard(par, x - 0.7, 1.4, z + 0.4, 3.0, 0.6, CRY2, [0, 0, 0.25]);
  shard(par, x + 0.7, 1.4, z - 0.3, 3.4, 0.6, CRY3, [0, 0, -0.2]);
  shard(par, x + 0.1, 1.4, z - 0.75, 2.2, 0.5, CRY2, [-0.25, 0, 0]);
}
function pad(par, x, z) { // pale frame, little crystals on the corners
  [-1, 1].forEach((sd) => { bx(par, PALE, x - 3.7, x + 3.7, 0, 0.45, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, PALE, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.45, z - 2.6, z + 2.6); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b], i) => shard(par, x + a * 3.4, 0.45, z + b * 3.4, 0.7, 0.45, i % 2 ? CRY : CRY2));
}
function signFrame(par, x, z) { // pale columns with crystal caps, a crystal crest
  [-1, 1].forEach((sd) => { const cx = x + sd * 4.6; bx(par, PALE2, cx - 0.6, cx + 0.6, 0, 0.45, z - 0.6, z + 0.6); bx(par, PALE, cx - 0.45, cx + 0.45, 0.45, 6.3, z - 0.48, z + 0.48); shard(par, cx, 6.3, z, 0.8, 0.5, CRY); });
  bx(par, PALE3, x - 4.1, x + 4.1, 6.2, 6.6, z - 0.5, z + 0.5);
  shard(par, x, 6.6, z, 0.9, 0.55, CRY2);
  shard(par, x - 0.7, 6.6, z, 0.5, 0.36, CRY);
  shard(par, x + 0.7, 6.6, z, 0.5, 0.36, CRY);
}
function tile(par, x, z) { // pale icy tiles, a glowing crystal vein crossing them
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bx(par, (i + j) % 2 ? FLOOR1 : FLOOR2, x - 4 + i * 2, x - 2 + i * 2, 0, 0.2, z - 4 + j * 2, z - 2 + j * 2);
  put(par, box(5.0, 0.04, 0.14), CRY, [x - 0.6, 0.22, z + 0.8], [0, 0.5, 0]);
  put(par, box(2.0, 0.04, 0.12), CRY2, [x + 1.8, 0.22, z - 1.6], [0, -0.8, 0]);
  [[-2.5, -2.6], [2.4, 2.8]].forEach(([dx, dz]) => put(par, box(0.3, 0.06, 0.3), CRY3, [x + dx, 0.22, z + dz], [0, Math.PI / 4, 0]));
}
"""),
    5: ("Neon", "#ff4fd8", "#120e1c", """
const BLK = S(0x1c1a24), BLK2 = S(0x2a2734), GRY = S(0x3a3646), PINK = G(0xff4fd8), CYAN = G(0x4fe8ff), PURPN = G(0x9a6aff),
  GRIDB = S(0x16141e);
function post(par, x, z) { // a black post with pink + cyan neon strips and a glowing cap
  bx(par, GRY, x - 0.85, x + 0.85, 0, 0.3, z - 0.85, z + 0.85);
  bx(par, BLK, x - 0.55, x + 0.55, 0.3, 4.3, z - 0.55, z + 0.55);
  [-1, 1].forEach((sd) => bx(par, sd > 0 ? PINK : CYAN, x + sd * 0.56 - 0.06, x + sd * 0.56 + 0.06, 0.6, 4.0, z - 0.12, z + 0.12)); // neon strips on the sides
  bx(par, BLK2, x - 0.66, x + 0.66, 4.3, 4.45, z - 0.66, z + 0.66);
  bx(par, PURPN, x - 0.4, x + 0.4, 4.45, 4.75, z - 0.4, z + 0.4);
  bx(par, BLK2, x - 0.48, x + 0.48, 4.75, 4.85, z - 0.48, z + 0.48);
}
function rail(par, x0, x1, z) { // two black rails with glowing neon tubes along them
  bx(par, BLK, x0, x1, 3.85, 4.25, z - 0.2, z + 0.2);
  bx(par, PINK, x0, x1, 3.98, 4.12, z - 0.24, z + 0.24);
  bx(par, BLK, x0, x1, 2.2, 2.6, z - 0.2, z + 0.2);
  bx(par, CYAN, x0, x1, 2.33, 2.47, z - 0.24, z + 0.24);
  for (let xx = x0 + 1.125; xx < x1; xx += 2.25) bx(par, GRY, xx - 0.07, xx + 0.07, 2.6, 3.85, z - 0.07, z + 0.07);
}
function arch(par, x, z) { // a cyber gate: black towers with neon bands, a glowing ring on the header
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, GRY, cx - 1.0, cx + 1.0, 0, 0.35, z - 1.0, z + 1.0);
    bx(par, BLK, cx - 0.75, cx + 0.75, 0.35, 8.6, z - 0.75, z + 0.75);
    [1.4, 3.4, 5.4, 7.4].forEach((y, i) => bx(par, i % 2 ? CYAN : PINK, cx - 0.78, cx + 0.78, y, y + 0.16, z - 0.78, z + 0.78));
    bx(par, sd > 0 ? PINK : CYAN, cx - sd * 0.78 - 0.06, cx - sd * 0.78 + 0.06, 0.6, 8.2, z - 0.14, z + 0.14); // inner edge strip
  });
  bx(par, BLK, x - 7.0, x + 7.0, 8.6, 9.5, z - 0.85, z + 0.85);
  bx(par, PINK, x - 7.0, x + 7.0, 8.62, 8.74, z - 0.9, z + 0.9);
  bx(par, CYAN, x - 7.0, x + 7.0, 9.36, 9.48, z - 0.9, z + 0.9);
  // the glowing ring: an octagon of short blocks standing on the header
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; put(par, box(0.95, 0.24, 0.24), k % 2 ? PINK : CYAN, [x + Math.cos(a) * 1.15, 11.0 + Math.sin(a) * 1.15, z], [0, 0, a + Math.PI / 2]); }
  bx(par, BLK2, x - 0.3, x + 0.3, 9.5, 9.9, z - 0.3, z + 0.3);
  put(par, box(0.5, 0.5, 0.5), PURPN, [x, 11.0, z], DIA);
}
function pillar(par, x, z) { // a light tower: stacked black blocks with neon rings, a glowing top
  bx(par, GRY, x - 1.25, x + 1.25, 0, 0.35, z - 1.25, z + 1.25);
  [[1.0, 0.35, 2.4], [0.85, 2.4, 4.6], [0.7, 4.6, 6.6]].forEach(([w, y0, y1], i) => { bx(par, BLK, x - w, x + w, y0, y1, z - w, z + w); bx(par, i % 2 ? CYAN : PINK, x - w - 0.03, x + w + 0.03, y1 - 0.25, y1 - 0.1, z - w - 0.03, z + w + 0.03); });
  bx(par, PURPN, x - 0.5, x + 0.5, 6.6, 7.4, z - 0.5, z + 0.5);
  bx(par, BLK2, x - 0.6, x + 0.6, 7.4, 7.55, z - 0.6, z + 0.6);
}
function pad(par, x, z) { // a black frame outlined in neon
  [-1, 1].forEach((sd) => { bx(par, BLK, x - 3.7, x + 3.7, 0, 0.45, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, BLK, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.45, z - 2.6, z + 2.6); });
  [-1, 1].forEach((sd) => { bx(par, PINK, x - 3.7, x + 3.7, 0.45, 0.55, z + sd * 3.66 - 0.06, z + sd * 3.66 + 0.06); bx(par, CYAN, x + sd * 3.66 - 0.06, x + sd * 3.66 + 0.06, 0.45, 0.55, z - 3.7, z + 3.7); });
}
function signFrame(par, x, z) { // black uprights with neon edges, a neon header bar
  [-1, 1].forEach((sd) => { const cx = x + sd * 4.55; bx(par, GRY, cx - 0.6, cx + 0.6, 0, 0.3, z - 0.6, z + 0.6); bx(par, BLK, cx - 0.42, cx + 0.42, 0.3, 6.6, z - 0.45, z + 0.45); bx(par, sd > 0 ? PINK : CYAN, cx - 0.44, cx + 0.44, 0.6, 6.3, z - 0.5, z - 0.44); });
  bx(par, BLK, x - 5.1, x + 5.1, 6.3, 6.9, z - 0.5, z + 0.5);
  bx(par, PINK, x - 5.1, x + 5.1, 6.9, 7.02, z - 0.52, z + 0.52);
  bx(par, CYAN, x - 5.1, x + 5.1, 6.28, 6.36, z - 0.52, z + 0.52);
}
function tile(par, x, z) { // a black floor with a glowing neon grid
  bx(par, GRIDB, x - 4, x + 4, 0, 0.18, z - 4, z + 4);
  [-4, 0].forEach((g) => { bx(par, CYAN, x + g - 0.05, x + g + 0.05, 0, 0.2, z - 4, z + 4); bx(par, PINK, x - 4, x + 4, 0, 0.2, z + g - 0.05, z + g + 0.05); });
  [[-2, -2], [2, 2]].forEach(([dx, dz]) => put(par, box(0.3, 0.21, 0.3), PURPN, [x + dx, 0.1, z + dz], [0, Math.PI / 4, 0]));
}
"""),
    6: ("Royal", "#ffcc4a", "#2a1440", """
const GOLD = S(0xf5c242), GOLD2 = S(0xc9952a), GOLD3 = S(0xffe08a), PURP = S(0x6a2fa8), PURP2 = S(0x4a1e7a), VELV = S(0x8a2a9c),
  MARBLE = S(0xeee8f4), MARBLE2 = S(0xcfc6dc), GEM = G(0xff4fd8), GEM2 = G(0x6ae0ff), STAR = G(0xfff2a0), CARPET = S(0x5e1f8e), CARPET2 = S(0x4a1872);
const crown = (par, x, y, z, w) => { // a gold crown, y = its base
  bx(par, GOLD, x - w / 2, x + w / 2, y, y + w * 0.3, z - w * 0.36, z + w * 0.36);
  bx(par, GOLD2, x - w / 2 - 0.04, x + w / 2 + 0.04, y, y + w * 0.08, z - w * 0.38, z + w * 0.38);
  [-0.4, 0, 0.4].forEach((t, i) => { const h = i === 1 ? w * 0.55 : w * 0.38; bx(par, GOLD, x + t * w - w * 0.1, x + t * w + w * 0.1, y + w * 0.3, y + w * 0.3 + h, z - w * 0.1, z + w * 0.1); put(par, box(w * 0.16, w * 0.16, w * 0.16), i === 1 ? GEM : GEM2, [x + t * w, y + w * 0.3 + h + w * 0.08, z], DIA); });
  put(par, box(w * 0.2, w * 0.2, w * 0.1), GEM, [x, y + w * 0.15, z - w * 0.37], [0, 0, Math.PI / 4]); // front jewel
};
function post(par, x, z) {
  bx(par, GOLD2, x - 0.9, x + 0.9, 0, 0.3, z - 0.9, z + 0.9);
  bx(par, GOLD, x - 0.75, x + 0.75, 0.3, 0.6, z - 0.75, z + 0.75);
  bx(par, PURP, x - 0.55, x + 0.55, 0.6, 4.0, z - 0.55, z + 0.55);
  [-1, 1].forEach((sd) => bx(par, PURP2, x + sd * 0.4 - 0.08, x + sd * 0.4 + 0.08, 0.7, 3.9, z - 0.57, z + 0.57)); // fluting
  bx(par, GOLD, x - 0.62, x + 0.62, 1.2, 1.36, z - 0.62, z + 0.62);
  bx(par, GOLD, x - 0.75, x + 0.75, 4.0, 4.3, z - 0.75, z + 0.75);
  bx(par, GOLD3, x - 0.6, x + 0.6, 4.3, 4.45, z - 0.6, z + 0.6);
  crown(par, x, 4.45, z, 0.9);
}
function rail(par, x0, x1, z) {
  bx(par, GOLD, x0, x1, 4.0, 4.32, z - 0.2, z + 0.2);
  bx(par, GOLD2, x0, x1, 3.96, 4.04, z - 0.22, z + 0.22);
  bx(par, GOLD, x0, x1, 2.2, 2.5, z - 0.2, z + 0.2);
  bx(par, VELV, x0, x1, 2.55, 3.95, z - 0.08, z + 0.08); // purple velvet drape
  bx(par, GOLD3, x0, x1, 2.55, 2.65, z - 0.1, z + 0.1); // gold fringe
  for (let xx = x0 + 0.75; xx < x1 - 0.2; xx += 1.5) put(par, box(0.26, 0.26, 0.2), GOLD, [xx, 3.25, z], [0, 0, Math.PI / 4]); // gold diamonds
}
function arch(par, x, z) {
  [-1, 1].forEach((sd) => {
    const cx = x + sd * 5.8;
    bx(par, GOLD2, cx - 1.0, cx + 1.0, 0, 0.35, z - 1.0, z + 1.0);
    bx(par, GOLD, cx - 0.85, cx + 0.85, 0.35, 0.8, z - 0.85, z + 0.85);
    bx(par, MARBLE, cx - 0.7, cx + 0.7, 0.8, 7.7, z - 0.7, z + 0.7); // marble column
    [-1, 1].forEach((s2) => bx(par, MARBLE2, cx + s2 * 0.5 - 0.08, cx + s2 * 0.5 + 0.08, 0.9, 7.6, z - 0.72, z + 0.72));
    [2.4, 5.0].forEach((y) => bx(par, GOLD, cx - 0.76, cx + 0.76, y, y + 0.2, z - 0.76, z + 0.76));
    bx(par, GOLD, cx - 0.9, cx + 0.9, 7.7, 8.1, z - 0.9, z + 0.9); // capital
    // a purple banner hanging on the OUTSIDE of each column
    bx(par, PURP, cx + sd * 0.95 - 0.06, cx + sd * 0.95 + 0.06, 3.0, 7.3, z - 0.6, z + 0.6);
    bx(par, GOLD, cx + sd * 0.98 - 0.06, cx + sd * 0.98 + 0.06, 3.0, 7.3, z - 0.66, z - 0.56);
    put(par, box(0.3, 0.3, 0.12), GEM, [cx + sd * 1.03, 5.6, z], [0, 0, 0], );
  });
  bx(par, GOLD, x - 7.0, x + 7.0, 8.1, 8.9, z - 0.95, z + 0.95); // the golden beam
  bx(par, PURP, x - 6.6, x + 6.6, 8.9, 9.6, z - 0.8, z + 0.8);
  bx(par, GOLD3, x - 6.7, x + 6.7, 9.6, 9.8, z - 0.85, z + 0.85);
  for (let dx = -5.5; dx <= 5.5; dx += 1.1) put(par, box(0.22, 0.22, 0.1), dx === 0 ? GEM : GOLD3, [x + dx, 9.25, z - 0.86], [0, 0, Math.PI / 4]);
  [-1, 1].forEach((sd) => put(par, slope(0.6, 1.0, 1.4), GOLD, [x + sd * 6.6, 10.3, z], [0, sd * Math.PI / 2, 0])); // scroll ends
  crown(par, x, 9.8, z, 3.0); // THE CROWN
  put(par, box(0.7, 0.7, 0.7), STAR, [x, 12.1, z], DIA);
}
function pillar(par, x, z) { // a gold + purple obelisk with a glowing star
  bx(par, GOLD2, x - 1.3, x + 1.3, 0, 0.4, z - 1.3, z + 1.3);
  bx(par, GOLD, x - 1.1, x + 1.1, 0.4, 0.8, z - 1.1, z + 1.1);
  const steps = [[1.7, 0.8, 2.0, PURP], [1.5, 2.0, 2.3, GOLD], [1.35, 2.3, 4.0, PURP], [1.15, 4.0, 4.3, GOLD], [1.0, 4.3, 5.8, PURP], [0.8, 5.8, 6.1, GOLD], [0.6, 6.1, 7.0, PURP]];
  steps.forEach(([w, y0, y1, m]) => bx(par, m, x - w / 2, x + w / 2, y0, y1, z - w / 2, z + w / 2));
  put(par, box(0.4, 0.4, 0.06), GEM, [x, 3.1, z - 0.7], [0, 0, Math.PI / 4]);
  put(par, box(0.75, 0.75, 0.75), STAR, [x, 7.6, z], DIA);
  put(par, box(0.5, 0.5, 0.5), GOLD3, [x, 7.6, z], [0, Math.PI / 4, 0]);
}
function pad(par, x, z) { // a gold frame round the pad, a velvet inner band, corner gems
  [-1, 1].forEach((sd) => { bx(par, GOLD, x - 3.7, x + 3.7, 0, 0.5, z + sd * 3.15 - 0.55, z + sd * 3.15 + 0.55); bx(par, GOLD, x + sd * 3.15 - 0.55, x + sd * 3.15 + 0.55, 0, 0.5, z - 2.6, z + 2.6); });
  [-1, 1].forEach((sd) => { bx(par, VELV, x - 2.6, x + 2.6, 0, 0.56, z + sd * 2.7 - 0.12, z + sd * 2.7 + 0.12); bx(par, VELV, x + sd * 2.7 - 0.12, x + sd * 2.7 + 0.12, 0, 0.56, z - 2.6, z + 2.6); });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b], i) => { bx(par, GOLD2, x + a * 3.4 - 0.45, x + a * 3.4 + 0.45, 0, 0.8, z + b * 3.4 - 0.45, z + b * 3.4 + 0.45); put(par, box(0.4, 0.4, 0.4), i % 2 ? GEM : GEM2, [x + a * 3.4, 1.05, z + b * 3.4], DIA); });
}
function signFrame(par, x, z) { // marble columns either side of the board, a golden crest with a crown on top
  [-1, 1].forEach((sd) => { const cx = x + sd * 4.6; bx(par, GOLD, cx - 0.55, cx + 0.55, 0, 0.5, z - 0.6, z + 0.6); bx(par, MARBLE, cx - 0.42, cx + 0.42, 0.5, 6.3, z - 0.48, z + 0.48); bx(par, GOLD, cx - 0.55, cx + 0.55, 6.3, 6.6, z - 0.6, z + 0.6); });
  bx(par, GOLD, x - 5.2, x + 5.2, 6.3, 6.8, z - 0.6, z + 0.6);
  bx(par, PURP, x - 4.6, x + 4.6, 6.8, 7.3, z - 0.5, z + 0.5);
  crown(par, x, 7.3, z, 1.8);
}
function tile(par, x, z) { // a royal carpet: purple, a gold border, a diamond in the middle, gem dots
  bx(par, CARPET, x - 4, x + 4, 0, 0.18, z - 4, z + 4);
  [-1, 1].forEach((sd) => { bx(par, GOLD, x - 4, x + 4, 0, 0.22, z + sd * 3.75 - 0.25, z + sd * 3.75 + 0.25); bx(par, GOLD, x + sd * 3.75 - 0.25, x + sd * 3.75 + 0.25, 0, 0.22, z - 4, z + 4); });
  [-1, 1].forEach((sd) => { bx(par, CARPET2, x - 3.3, x + 3.3, 0, 0.2, z + sd * 3.2 - 0.1, z + sd * 3.2 + 0.1); bx(par, CARPET2, x + sd * 3.2 - 0.1, x + sd * 3.2 + 0.1, 0, 0.2, z - 3.3, z + 3.3); });
  put(par, box(2.4, 0.22, 2.4), GOLD2, [x, 0.11, z], [0, Math.PI / 4, 0]);
  put(par, box(1.6, 0.24, 1.6), CARPET2, [x, 0.12, z], [0, Math.PI / 4, 0]);
  put(par, box(0.6, 0.26, 0.6), GOLD3, [x, 0.13, z], [0, Math.PI / 4, 0]);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => put(par, box(0.4, 0.24, 0.4), GOLD3, [x + a * 2.2, 0.12, z + b * 2.2], [0, Math.PI / 4, 0]));
}
"""),
}

KIT = """
// ---- THE KIT (PEN_BRIEF.md positions + Pad / SignFrame / Tile) ----
post(root, 0, 0);
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
rail(RAIL, 3.5, 12.5, 0);
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
arch(ARCH, 24, 0);
const PILLAR = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
pillar(PILLAR, 40, 0);
const PAD = joint('Pad', [58, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
pad(PAD, 58, 0);
const SIGNF = joint('SignFrame', [74, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
signFrame(SIGNF, 74, 0);
const TILE = joint('Tile', [92, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
tile(TILE, 92, 0);
"""

PREVIEW = """
// ---- A LITTLE PEN to look at: a 40 x 24 floor of tiles, the back fence, the front fence with the gate in the
// middle, corner pillars, the collect pad inside the gate, the upgrade sign + its board left of the gate ----
for (let tx = -16; tx <= 16; tx += 8) for (let tz = -8; tz <= 8; tz += 8) tile(root, tx, tz);
[-12, 12].forEach((zz) => {
  const xs = zz < 0 ? [-20, -11, -2.6] : [-20, -11, -2, 7, 16];
  if (zz < 0) { [2.6, 11, 20].forEach((p) => xs.push(p)); }
  for (let i = 0; i < xs.length; i++) post(root, xs[i], zz);
  for (let i = 0; i + 1 < xs.length; i++) if (!(zz < 0 && xs[i] === -2.6)) rail(root, xs[i] + 0.6, xs[i + 1] - 0.6, zz);
});
arch(root, 0, -12);
[[-20, -12], [20, -12], [-20, 12], [20, 12]].forEach(([px, pz]) => pillar(root, px, pz));
pad(root, 7, -6);
bx(root, G(0x50dc6e), 4.5, 9.5, 0, 0.5, -8.5, -3.5); // (the game's green collect pad)
signFrame(root, -12, -13.6);
bx(root, S(0x1c2868), -16, -8, 1.1, 6.1, -14.0, -13.2); // (the game's navy upgrade board)
"""

for n, (name, accent, bg, body) in THEMES.items():
    head = '// META {"name":"Pen Theme %d %s","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"%s","bg":"%s","cam":[20,9,26],"look":[20,3,0]}\n// ==== MODEL START\n' % (n, name, accent, bg)
    head += "// PEN THEME %d - %s v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)\n" % (n, name.upper())
    open(os.path.join(HERE, "Theme%d.js" % n), "w", encoding="utf-8").write(head + COMMON + body + KIT + "// ==== MODEL END\n")
    open(os.path.join(HERE, "Theme%d_preview.js" % n), "w", encoding="utf-8").write(head.replace("Pen Theme", "Pen Preview") + COMMON + body + PREVIEW + "// ==== MODEL END\n")
    print("Theme%d" % n)
