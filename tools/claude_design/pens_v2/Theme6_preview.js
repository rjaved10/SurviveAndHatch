// META {"name":"Pen Preview 6 Royal","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ffcc4a","bg":"#2a1440","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 6 - ROYAL v2: BLOCK-BUILT (tools/claude_design/pens_v2/make_pens.py)
// a box by its extents
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];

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
