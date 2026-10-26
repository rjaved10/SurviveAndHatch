// META {"name":"Pen Preview 1 Farm","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ffc24a","bg":"#24301a","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 1 - FARM v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
// ==== MODEL END
