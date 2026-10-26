// META {"name":"Pen Preview 3 Steel","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#4ab8ff","bg":"#1c2028","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 3 - STEEL v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
