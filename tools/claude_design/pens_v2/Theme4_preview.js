// META {"name":"Pen Preview 4 Crystal","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#6ae8ff","bg":"#18202e","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 4 - CRYSTAL v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
