// META {"name":"Pen Preview 5 Neon","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ff4fd8","bg":"#120e1c","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 5 - NEON v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
