// META {"name":"Pen Preview 2 Stone","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ff8a2a","bg":"#22261e","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 2 - STONE v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
