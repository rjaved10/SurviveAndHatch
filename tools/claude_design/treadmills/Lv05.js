// META {"name":"Treadmill Lv5 Arcade","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#2fd8c8","bg":"#101a1f","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV5 - ARCADE: the console is an arcade cabinet. Teal and white body, a glowing marquee on top with a
// pixel heart, stepped "pixel" tower tops, joystick + button panels on the pods, rows of pixel lights in magenta,
// yellow and cyan down the sides, a coin door and a big pixel invader on the back of the cabinet.
// Glow: magenta (GlowA), yellow (GlowB), cyan (GlowC).
const TEAL = S(0x22c2b4), TEAL2 = S(0x16867f), WHITE = S(0xf0f4f7), DARK = S(0x1b2230), DARK2 = S(0x283246),
  RED = S(0xff4a4a), STICK = S(0x2a2a30), DECK = S(0x20242c);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const MAG = G(0xff4fd2), YEL = G(0xffe23a), CYN = G(0x3fe6ff);
const LIGHTS = [[GA, MAG], [GB, YEL], [GC, CYN]];
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
const extX = (par, mat, pts, x0, x1) => {
  const sh = new T.Shape(); sh.moveTo(-pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => sh.lineTo(-p[0], p[1]));
  return put(par, new T.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }), mat, [x0, 0, 0], [0, Math.PI / 2, 0]);
};
// pixel art on a vertical plane facing -Z (z = zf): rows top->bottom, '#' = pixel, centred at (cx, cy), pixel size p
const pixels = (rows, cx, cy, p, zf, par, mat) => rows.forEach((r, j) => [...r].forEach((ch, i) => {
  if (ch === '#') put(par, box(p * 0.92, p * 0.92, 0.1), mat, [cx + (i - (r.length - 1) / 2) * p, cy - (j - (rows.length - 1) / 2) * p, zf]);
}));

// ---- deck + rear roller
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, WHITE, 0.4, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 10);

// ---- pods: white body on a teal base, teal top rail, a strip of pixel lights, control panels up front
[-1, 1].forEach((sd) => {
  bx(root, TEAL2, sd * 2.5, sd * 4.05, 0, 0.4, -4.4, 5.9);
  bx(root, WHITE, sd * 2.5, sd * 3.95, 0.4, 1.45, -4.4, 5.6);
  bx(root, TEAL, sd * 2.5, sd * 4.05, 1.45, 1.7, -4.45, 5.7);
  bx(root, DARK, sd * 3.95, sd * 4.0, 0.62, 1.22, -4.0, 5.3);          // dark light strip backing
  for (let k = 0; k < 9; k++) {
    const [par, m] = LIGHTS[k % 3];
    bx(par, m, sd * 3.99, sd * 4.07, 0.7, 1.14, -3.75 + k * 1.05 - 0.22, -3.75 + k * 1.05 + 0.22);
  }
  // control panel: a sloped dark slab with a joystick and 3 buttons, on the pod just behind the console
  extX(root, DARK2, [[-4.4, 1.7], [-1.9, 1.7], [-1.9, 2.0], [-4.4, 2.5]], sd > 0 ? 2.55 : -4.05, sd > 0 ? 4.05 : -2.55);
  const ty = (z) => 2.0 + (z + 1.9) / -2.5 * 0.5;                    // panel top height at z
  cyl(root, STICK, 0.07, 0.75, [sd * 3.3, ty(-3.6) + 0.35, -3.6], null, 6);
  put(root, ball(0.22, 1), RED, [sd * 3.3, ty(-3.6) + 0.78, -3.6]);
  [[-2.75, 0], [-2.3, 1], [-2.75, 2]].forEach(([z, c], i) => {
    const x = sd * (2.9 + i * 0.4); const [par, m] = LIGHTS[c];
    cyl(root, DARK, 0.17, 0.08, [x, ty(z) + 0.04, z], null, 8);
    cyl(par, m, 0.13, 0.12, [x, ty(z) + 0.1, z], null, 8);
  });
});

// ---- rear step plate: a white plate with a pixel arrow pointing in
bx(root, TEAL2, -2.6, 2.6, 0, 0.5, 6.15, 6.95);
bx(root, WHITE, -2.6, 2.6, 0.5, 0.58, 6.2, 6.9);
[[0, 6.4], [-0.3, 6.6], [0.3, 6.6]].forEach(([x, z]) => bx(GC, CYN, x - 0.13, x + 0.13, 0.58, 0.64, z - 0.09, z + 0.09));

// ---- the cabinet: dark front body with a coin door, teal towers with stepped pixel tops, a glowing marquee
bx(root, TEAL2, -2.95, 2.95, 0, 3.4, -6.7, -5.5);
bx(root, WHITE, -3.0, 3.0, 3.4, 3.58, -6.8, -5.3);
bx(root, DARK2, -2.95, 2.95, 3.5, 7.35, -6.4, -6.0);
bx(root, DARK, -1.0, 1.0, 0.6, 2.6, -6.78, -6.7);                        // coin door
[-0.45, 0.45].forEach((x) => { bx(root, STICK, x - 0.22, x + 0.22, 1.7, 2.3, -6.84, -6.76); bx(GA, MAG, x - 0.04, x + 0.04, 1.82, 2.18, -6.88, -6.82); });
bx(GB, YEL, -0.6, 0.6, 0.9, 1.05, -6.84, -6.78);
// big pixel invader on the back of the cabinet (seen from the front)
pixels(['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], 0, 5.45, 0.36, -6.45, GA, MAG);
[-1, 1].forEach((sd) => {
  const x0 = sd > 0 ? 2.9 : -3.95, x1 = sd > 0 ? 3.95 : -2.9;
  bx(root, TEAL, x0, x1, 0, 7.35, -6.5, -4.4);
  bx(root, WHITE, sd * 3.95, sd * 4.02, 0.6, 6.9, -6.2, -4.7);           // white side panel
  for (let k = 0; k < 6; k++) { const [par, m] = LIGHTS[k % 3]; bx(par, m, sd * 4.0, sd * 4.08, 1.2 + k * 0.95, 1.6 + k * 0.95, -5.65, -5.25); }
  bx(GC, CYN, sd * 2.98, sd * 3.85, 0.3, 6.8, -4.42, -4.34);            // cyan edge on the tower front
  // stepped pixel top
  bx(root, TEAL, sd * 3.0, sd * 4.0, 7.35, 7.95, -6.5, -4.45);
  bx(root, TEAL2, sd * 3.4, sd * 4.0, 7.95, 8.55, -6.3, -4.65);
  bx(root, TEAL, sd * 3.65, sd * 4.0, 8.55, 9.15, -6.1, -4.85);
  // handlebar: teal bar, white grip with pixel bands
  limb(root, [sd * 3.25, 4.6, -4.35], [sd * 3.25, 4.6, -1.6], 0.16, 0.16, TEAL2, 8);
  cyl(root, WHITE, 0.23, 1.5, [sd * 3.25, 4.6, -2.45], [Math.PI / 2, 0, 0], 8);
  [-3.0, -1.9].forEach((z, i) => { const [par, m] = LIGHTS[i ? 0 : 2]; cyl(par, m, 0.25, 0.12, [sd * 3.25, 4.6, z], [Math.PI / 2, 0, 0], 8); });
});
put(root, box(5.8, 4.0, 0.6), DARK2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, WHITE, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, WHITE, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, WHITE, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
// marquee: a white box between the pixel tops, glowing yellow face both ways with a pixel heart
bx(root, WHITE, -3.0, 3.0, 7.35, 7.6, -6.5, -4.45);
bx(root, DARK, -3.0, 3.0, 7.6, 9.3, -6.2, -4.75);
bx(GB, YEL, -2.75, 2.75, 7.8, 9.1, -4.78, -4.7);
bx(GB, YEL, -2.75, 2.75, 7.8, 9.1, -6.25, -6.17);
bx(root, WHITE, -3.15, 3.15, 9.3, 9.5, -6.35, -4.6);
pixels(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], 0, 8.45, 0.2, -4.6, root, RED);
pixels(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], 0, 8.45, 0.2, -6.35, root, RED);
// ==== MODEL END
