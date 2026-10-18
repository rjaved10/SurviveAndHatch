// META {"name":"Treadmill Lv1 Starter","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#c9884a","bg":"#1d1a17","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV1 - STARTER: a homemade workshop machine. Plank side pods on chunky wooden feet, iron corner
// brackets and nail heads, a plank console with a simple wooden screen frame, rope-wrapped grips, a log roller at
// the back. Plain, warm and clean - the humble start of the ladder. No glow, no fx.
// Space: belt (live) at y 0.85, |x| < 2.3, z -5.4..5.4. Screen (live) 5.2 x 3.4 at (0, 5.4, -4.6), tilted 20 deg.
const WOOD = S(0xb07a46), WOOD2 = S(0x8a5a32), WOOD3 = S(0x6b4426), IRON = S(0x5e6168), IRON2 = S(0x44464c),
  ROPE = S(0xd2b47a), DECK = S(0x3b3027);
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
// screen space: u across, v up the screen, w out of the screen toward the runner
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);

// ---- deck under the belt + log roller at the back
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, WOOD2, 0.42, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 8);
[-1, 1].forEach((sd) => cyl(root, IRON, 0.22, 0.2, [sd * 2.5, 0.48, 5.75], [0, 0, Math.PI / 2], 8));

// ---- side pods: three planks on chunky feet, iron corner brackets + nails
[-1, 1].forEach((sd) => {
  const xi = sd * 2.5, xo = sd * 3.95;
  [[0.25, 0.65, WOOD], [0.68, 1.08, WOOD2], [1.11, 1.5, WOOD]].forEach(([y0, y1, m]) => bx(root, m, xi, xo, y0, y1, -4.4, 5.6));
  bx(root, WOOD3, sd * 2.6, sd * 4.05, 1.5, 1.68, -4.4, 5.7);           // top board, a little lip
  [-3.2, 0.6, 4.6].forEach((z) => {                                    // feet
    bx(root, WOOD3, sd * 2.7, sd * 3.85, 0, 0.3, z - 0.55, z + 0.55);
  });
  [-1.6, 2.6].forEach((z) => {                                         // iron brackets on the outside
    bx(root, IRON, sd * 3.95, sd * 4.05, 0.35, 1.45, z - 0.28, z + 0.28);
    [0.6, 1.2].forEach((y) => cyl(root, IRON2, 0.07, 0.08, [sd * 4.09, y, z], [0, 0, Math.PI / 2], 6));
  });
  [-3.6, -0.5, 2.0, 4.9].forEach((z) => cyl(root, IRON2, 0.07, 0.06, [sd * 3.3, 1.71, z], null, 6)); // nails on top
});

// ---- rear step board (low: the runner steps on from +Z)
bx(root, WOOD2, -4.0, 4.0, 0, 0.55, 6.15, 7.0);
bx(root, WOOD3, -4.0, 4.0, 0.55, 0.62, 6.25, 6.9);
[-3, -1, 1, 3].forEach((x) => cyl(root, IRON2, 0.07, 0.06, [x, 0.65, 6.57], null, 6));

// ---- console: front box, two plank towers, the screen housing, a top board
bx(root, WOOD2, -2.95, 2.95, 0, 3.4, -6.6, -5.5);                     // dash body
bx(root, WOOD, -2.95, 2.95, 3.4, 3.55, -6.7, -5.3);                    // dash top board
bx(root, WOOD3, -4.0, 4.0, 0, 0.5, -7.0, -5.4);                        // nose skirt
bx(root, WOOD2, -2.95, 2.95, 3.55, 7.35, -6.4, -6.1);                    // back wall of the console (closes it from the front)
[-1.45, 0, 1.45].forEach((x) => bx(root, WOOD3, x - 0.07, x + 0.07, 0.5, 3.3, -6.68, -6.55)); // plank seams on the dash
[-1.45, 1.45].forEach((x) => bx(root, WOOD3, x - 0.07, x + 0.07, 3.6, 7.3, -6.46, -6.35));
[-2.2, -0.72, 0.72, 2.2].forEach((x) => [1.0, 2.8].forEach((y) => cyl(root, IRON2, 0.07, 0.06, [x, y, -6.66], [Math.PI / 2, 0, 0], 6)));
[-1, 1].forEach((sd) => {
  bx(root, WOOD, sd * 2.9, sd * 3.95, 0, 7.35, -6.4, -4.4);             // tower
  [1.5, 3.6, 5.7].forEach((y) => bx(root, WOOD3, sd * 2.85, sd * 4.0, y, y + 0.14, -6.45, -4.35)); // plank seams
  bx(root, IRON, sd * 3.95, sd * 4.05, 0.4, 7.0, -4.7, -4.45);           // iron edge strap
  // handlebar: a plain wooden pole off the tower, rope-wrapped grip
  limb(root, [sd * 3.2, 4.6, -4.4], [sd * 3.2, 4.6, -1.7], 0.17, 0.17, WOOD3, 8);
  cyl(root, WOOD3, 0.2, 0.08, [sd * 3.2, 4.6, -1.66], [Math.PI / 2, 0, 0], 8);
  for (let k = 0; k < 5; k++) put(root, new T.TorusGeometry(0.2, 0.06, 4, 10), ROPE, [sd * 3.2, 4.6, -3.2 + k * 0.26]);
  // a simple diagonal brace under the bar
  limb(root, [sd * 3.2, 3.2, -4.4], [sd * 3.2, 4.45, -3.2], 0.09, 0.09, WOOD2, 6);
});
// screen housing (spec: 5.8 x 4.0 x 0.6 at (0, 5.27, -4.96), tilted back 20 deg) + a wooden frame round the screen
put(root, box(5.8, 4.0, 0.6), WOOD2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, WOOD3, -2.95, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, WOOD3, 2.66, 2.95, -2.25, 1.95, -0.2, 0.08);
sbx(root, WOOD3, -2.95, 2.95, 1.76, 1.98, -0.34, -0.06);
sbx(root, WOOD3, -2.95, 2.95, -2.25, -1.76, -0.2, 0.08);
// top board across the towers, with nail heads
bx(root, WOOD, -4.15, 4.15, 7.35, 7.95, -6.55, -4.5);
bx(root, WOOD3, -4.25, 4.25, 7.95, 8.1, -6.65, -4.4);
[-3.4, -1.1, 1.1, 3.4].forEach((x) => cyl(root, IRON2, 0.08, 0.07, [x, 8.13, -5.5], null, 6));
// ==== MODEL END
