// META {"name":"Treadmill Lv2 Barn","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#d8433a","bg":"#1d1716","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV2 - BARN: a little red barn on a belt. Red plank pods with white barn-door X braces and white trim,
// a barn-door console front, a gabled shingle roof over the console with a white fascia and a rooster weathervane,
// hay bales on the back corners, a hanging lantern and white-striped grips. Still plain (no glow, no fx).
const RED = S(0xc8392f), RED2 = S(0x96281f), WHITE = S(0xf2ede2), ROOF = S(0x4a3a35), ROOF2 = S(0x3a2d29),
  HAY = S(0xe6c25c), HAY2 = S(0xc79f3e), WOOD = S(0x7a5030), IRON = S(0x3f4046), DECK = S(0x2f2a27), LAMP = P(0xffd37a);
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
// a barn-door panel on a side face (x = xf, facing sd): white frame + X brace, z0..z1, y0..y1
const barnDoor = (xf, sd, z0, z1, y0, y1) => {
  const t = 0.12, x0 = xf, x1 = xf + sd * 0.1;
  bx(root, WHITE, x0, x1, y0, y0 + t * 1.4, z0, z1); bx(root, WHITE, x0, x1, y1 - t * 1.4, y1, z0, z1);
  bx(root, WHITE, x0, x1, y0, y1, z0, z0 + t * 1.4); bx(root, WHITE, x0, x1, y0, y1, z1 - t * 1.4, z1);
  const h = y1 - y0 - t * 2.8, w = z1 - z0 - t * 2.8, L = Math.hypot(h, w), a = Math.atan2(h, w);
  [-1, 1].forEach((k) => put(root, box(0.1, t * 1.4, L), WHITE, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [k * a, 0, 0]));
};

// ---- deck + rear roller
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, WOOD, 0.42, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 8);
[-1, 1].forEach((sd) => cyl(root, IRON, 0.22, 0.2, [sd * 2.5, 0.48, 5.75], [0, 0, Math.PI / 2], 8));

// ---- side pods: red planks, white trim cap, barn-door panels, stone-ish feet
[-1, 1].forEach((sd) => {
  bx(root, RED, sd * 2.5, sd * 3.95, 0.2, 1.55, -4.4, 5.6);
  [0.62, 1.05].forEach((y) => bx(root, RED2, sd * 3.95, sd * 4.0, y, y + 0.06, -4.3, 5.5)); // plank lines
  bx(root, WHITE, sd * 2.55, sd * 4.1, 1.55, 1.75, -4.4, 5.75);        // white trim cap
  bx(root, ROOF2, sd * 2.6, sd * 3.95, 0, 0.22, -4.3, 5.5);            // dark base board
  [[-3.9, -0.6], [-0.3, 2.6], [2.9, 5.3]].forEach(([z0, z1]) => barnDoor(sd * 4.0, sd, z0, z1, 0.3, 1.5));
  // hay bale on the back corner, twine bands
  bx(root, HAY, sd * 2.65, sd * 3.95, 1.75, 2.65, 4.0, 5.5);
  [4.35, 5.15].forEach((z) => bx(root, HAY2, sd * 2.6, sd * 4.0, 1.72, 2.7, z - 0.06, z + 0.06));
  bx(root, HAY2, sd * 2.75, sd * 3.85, 2.65, 2.78, 4.1, 5.4);
});

// ---- rear step: a white-trimmed plank board
bx(root, RED2, -4.0, 4.0, 0, 0.5, 6.15, 7.0);
bx(root, WHITE, -4.05, 4.05, 0.5, 0.62, 6.1, 7.05);

// ---- console: barn-door dash, red towers with white corner boards, the screen housing, a gabled roof
bx(root, RED, -2.95, 2.95, 0, 3.4, -6.6, -5.5);
bx(root, WHITE, -3.0, 3.0, 3.4, 3.58, -6.72, -5.3);
bx(root, RED2, -2.95, 2.95, 3.55, 7.35, -6.4, -6.1);                    // back wall
bx(root, ROOF2, -4.0, 4.0, 0, 0.45, -7.0, -5.4);                        // nose skirt
// barn doors on the front of the dash (facing -Z)
[-1, 1].forEach((sd) => {
  const x0 = sd * 0.08, x1 = sd * 2.75, z = -6.6;
  const t = 0.17, y0 = 0.5, y1 = 3.25;
  [[x0, x1, y0, y0 + t], [x0, x1, y1 - t, y1], [x0, x0 + sd * t, y0, y1], [x1 - sd * t, x1, y0, y1]].forEach(([a, b, c, d]) => bx(root, WHITE, a, b, c, d, z - 0.1, z));
  const w = Math.abs(x1 - x0) - 2 * t, h = y1 - y0 - 2 * t, L = Math.hypot(w, h), a = Math.atan2(h, w);
  put(root, box(L, t, 0.1), WHITE, [(x0 + x1) / 2, (y0 + y1) / 2, z - 0.05], [0, 0, sd * a]);
  put(root, box(L, t, 0.1), WHITE, [(x0 + x1) / 2, (y0 + y1) / 2, z - 0.05], [0, 0, -sd * a]);
  cyl(root, IRON, 0.08, 0.6, [sd * 0.35, 1.9, -6.72], null, 6);        // door handles
});
[-1, 1].forEach((sd) => {
  bx(root, RED, sd * 2.9, sd * 3.95, 0, 7.35, -6.4, -4.4);
  [1.6, 3.2, 4.8].forEach((y) => bx(root, RED2, sd * 3.95, sd * 4.0, y, y + 0.06, -6.3, -4.5));
  bx(root, WHITE, sd * 3.8, sd * 4.08, 0.05, 7.35, -4.55, -4.32);        // white corner boards
  bx(root, WHITE, sd * 3.8, sd * 4.08, 0.05, 7.35, -6.48, -6.25);
  // handlebar: a red-and-white striped pole on an iron bracket
  bx(root, IRON, sd * 2.95, sd * 3.45, 4.3, 4.9, -4.45, -4.25);
  limb(root, [sd * 3.2, 4.6, -4.3], [sd * 3.2, 4.6, -1.7], 0.18, 0.18, WHITE, 8);
  for (let k = 0; k < 4; k++) cyl(root, RED, 0.2, 0.22, [sd * 3.2, 4.6, -3.5 + k * 0.5], [Math.PI / 2, 0, 0], 8);
  cyl(root, RED2, 0.23, 0.1, [sd * 3.2, 4.6, -1.68], [Math.PI / 2, 0, 0], 8);
});
put(root, box(5.8, 4.0, 0.6), RED2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, WHITE, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, WHITE, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
// loft beam + gabled roof (overhangs toward the runner, high above the belt)
bx(root, RED, -4.1, 4.1, 7.35, 8.05, -6.55, -4.45);
bx(root, WHITE, -4.2, 4.2, 7.9, 8.12, -6.65, -4.35);
const RISE = 1.75, HALF = 4.6, ang = Math.atan2(RISE, HALF), slope = Math.hypot(RISE, HALF);
[-1, 1].forEach((sd) => {
  put(root, box(slope + 0.2, 0.28, 3.2), ROOF, [sd * HALF / 2, 8.2 + RISE / 2, -5.5], [0, 0, -sd * ang]);
  for (let k = 0; k < 3; k++) {                                        // shingle rows
    const f = 0.2 + k * 0.3, x = sd * HALF * (1 - f), y = 8.2 + RISE * f + 0.17;
    put(root, box(0.55, 0.12, 3.25), ROOF2, [x, y, -5.5], [0, 0, -sd * ang]);
  }
  put(root, box(slope + 0.25, 0.22, 0.14), WHITE, [sd * HALF / 2, 8.12 + RISE / 2, -3.85], [0, 0, -sd * ang]); // fascia
  put(root, box(slope + 0.25, 0.22, 0.14), WHITE, [sd * HALF / 2, 8.12 + RISE / 2, -7.15], [0, 0, -sd * ang]);
});
// gable face (red triangle) at the front of the roof, white loft window
const gable = new T.Shape(); gable.moveTo(-HALF + 0.3, 0); gable.lineTo(HALF - 0.3, 0); gable.lineTo(0, RISE - 0.15); gable.lineTo(-HALF + 0.3, 0);
[-4.62, -7.0].forEach((z) => put(root, new T.ExtrudeGeometry(gable, { depth: 0.2, bevelEnabled: false }), RED, [0, 8.12, z]));
bx(root, WHITE, -0.55, 0.55, 8.45, 9.25, -4.42, -4.36);
bx(root, ROOF2, -0.4, 0.4, 8.57, 9.13, -4.36, -4.3);
bx(root, ROOF, -0.12, 0.12, 10.0, 10.15, -6.9, -4.1);                    // ridge cap
cyl(root, ROOF, 0.18, 3.2, [0, 9.98, -5.5], [Math.PI / 2, 0, 0], 6);
// rooster weathervane on the ridge
cyl(root, IRON, 0.05, 1.3, [0, 10.6, -5.5], null, 6);
bx(root, IRON, -0.6, 0.6, 10.75, 10.82, -5.53, -5.47);
put(root, box(0.15, 0.4, 0.6), IRON, [0, 11.15, -5.5]);                   // body
put(root, box(0.15, 0.3, 0.25), IRON, [0, 11.45, -5.75]);                 // head
put(root, box(0.12, 0.45, 0.3), IRON, [0, 11.3, -5.15], [0.5, 0, 0]);    // tail
spike(root, [0.6, 10.78, -5.5], [1, 0, 0], 0.3, 0.12, IRON, 4);
// a hanging lantern on the front corner
[-1].forEach((sd) => {
  bx(root, IRON, sd * 3.6, sd * 4.5, 6.8, 6.88, -4.75, -4.65);
  cyl(root, IRON, 0.03, 0.4, [sd * 4.4, 6.6, -4.7], null, 4);
  cyl(root, IRON, 0.25, 0.1, [sd * 4.4, 6.38, -4.7], null, 6);
  cyl(root, LAMP, 0.2, 0.45, [sd * 4.4, 6.1, -4.7], null, 6);
  cyl(root, IRON, 0.25, 0.08, [sd * 4.4, 5.84, -4.7], null, 6);
});
// ==== MODEL END
