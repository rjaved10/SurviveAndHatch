// META {"name":"Treadmill Lv6 Candy","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff8cc8","bg":"#1f1520","cam":[13,9,15],"look":[0,4,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV6 - CANDY: a sweet-shop machine. Pink pods glazed with dripping cream icing and sprinkles, gumdrops
// along the top, frosted cupcakes with glowing cherries on the back corners, mint-and-white candy-cane towers and
// handlebars, a chocolate-bar console front, and a giant glowing swirl lollipop on top flanked by two small ones.
// Glow: pink swirl + gum lights (GlowA), mint icing line (GlowB), cherries (GlowC).
const PINK = S(0xff8cc8), PINK2 = S(0xe0609f), MINT = S(0x8ff0d2), MINT2 = S(0x52c9a6), CREAM = S(0xfff3e6),
  CHOC = S(0x6e3f2a), CHOC2 = S(0x4e2a1b), RED = S(0xff4a5a), YEL = S(0xffe066), BLUE = S(0x7ec8ff), LIL = S(0xc49bff),
  WRAP = S(0xff9fb0), DECK = S(0x2b2028);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GPINK = G(0xff5fb8), GMINT = G(0x6bffd0), GCHERRY = G(0xff2a48);
const SPR = [RED, YEL, BLUE, MINT2, LIL, CREAM];
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
// a vertical candy-cane post: bands of a / b from y0 to y1, radius r, at (x, z)
const canePost = (x, z, y0, y1, r, a, b) => {
  const n = Math.round((y1 - y0) / 0.8);
  for (let k = 0; k < n; k++) cyl(root, k % 2 ? b : a, r, (y1 - y0) / n, [x, y0 + (k + 0.5) * (y1 - y0) / n, z], [0, 0, k % 2 ? 0.0 : 0], 8);
};
// a lollipop facing +Z: stick from the base up, a swirl disc (rings alternating pink glow / cream)
const lolly = (x, y, z, R, stickFrom) => {
  cyl(root, CREAM, 0.14 * R, y - stickFrom, [x, (y + stickFrom) / 2, z], null, 6);
  cyl(root, PINK2, R, 0.36 * R, [x, y, z], [Math.PI / 2, 0, 0], 12);
  const sides = R > 1 ? [-1, 1] : [1];                                 // (small ones: front face only - budget)
  for (let k = 0; k < 3; k++) {
    const rr = R * (0.82 - k * 0.27);
    sides.forEach((f) => put(k % 2 ? root : GA, new T.TorusGeometry(rr, 0.09 * R, 3, 12), k % 2 ? CREAM : GPINK, [x, y, z + f * 0.19 * R]));
  }
  sides.forEach((f) => put(GA, ball(0.14 * R, 0), GPINK, [x, y, z + f * 0.19 * R]));
};

// ---- deck + rear roller
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, MINT2, 0.4, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 10);

// ---- pods: pink body on a chocolate base, cream icing with drips, sprinkles, gumdrops, a mint glow line
[-1, 1].forEach((sd) => {
  bx(root, CHOC, sd * 2.5, sd * 4.05, 0, 0.35, -4.4, 5.8);
  bx(root, PINK, sd * 2.5, sd * 3.95, 0.35, 1.4, -4.4, 5.6);
  bx(root, CREAM, sd * 2.5, sd * 4.12, 1.4, 1.68, -4.45, 5.7);
  for (let k = 0; k < 8; k++) {                                        // drips over the outer edge
    const z = -3.9 + k * 1.3, L = 0.3 + ((k * 7) % 5) * 0.09;
    put(root, blob(0.22, L, 0.2, 0), CREAM, [sd * 4.06, 1.42 - L * 0.55, z]);
  }
  bx(GB, GMINT, sd * 2.52, sd * 2.62, 1.48, 1.62, -4.3, 5.5);          // mint glow line on the inner edge
  for (let k = 0; k < 11; k++) {                                       // sprinkles on the icing
    const z = -4.1 + k * 0.88, x = sd * (2.85 + ((k * 5) % 4) * 0.28);
    put(root, box(0.1, 0.08, 0.36), SPR[k % 6], [x, 1.73, z], [0, k * 0.9, 0]);
  }
  [-2.6, 0.2, 3.0].forEach((z, k) => {                                 // gumdrops
    put(root, new T.CylinderGeometry(0.28, 0.48, 0.55, 8), [MINT, YEL, LIL][k], [sd * 3.35, 1.95, z]);
    put(root, ball(0.28, 0), [MINT, YEL, LIL][k], [sd * 3.35, 2.2, z]);
  });
  // cupcake on the back corner: ribbed wrapper, frosting tiers, a glowing cherry
  put(root, new T.CylinderGeometry(0.75, 0.55, 0.8, 10), WRAP, [sd * 3.3, 2.08, 4.9]);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; put(root, box(0.1, 0.8, 0.08), PINK2, [sd * 3.3 + Math.cos(a) * 0.66, 2.08, 4.9 + Math.sin(a) * 0.66], [0, -a, 0.12]); }
  put(root, blob(0.85, 0.42, 0.85, 1), CREAM, [sd * 3.3, 2.65, 4.9]);
  put(root, blob(0.6, 0.38, 0.6, 1), PINK, [sd * 3.3, 3.0, 4.9]);
  put(root, new T.ConeGeometry(0.4, 0.55, 8), CREAM, [sd * 3.3, 3.45, 4.9]);
  put(GC, ball(0.24, 1), GCHERRY, [sd * 3.3, 3.85, 4.9]);
  limb(root, [sd * 3.3, 4.05, 4.9], [sd * 3.45, 4.45, 5.0], 0.03, 0.03, CHOC2, 4);
});

// ---- rear step: a chocolate bar with squares
bx(root, CHOC2, -2.6, 2.6, 0, 0.5, 6.15, 6.95);
for (let i = 0; i < 4; i++) bx(root, CHOC, -2.45 + i * 1.25, -1.35 + i * 1.25, 0.5, 0.62, 6.25, 6.85);

// ---- console: chocolate-bar front, candy-cane towers, the housing, a frosting cap with lollipops
bx(root, CHOC2, -2.95, 2.95, 0, 3.4, -6.6, -5.5);
for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) bx(root, CHOC, -2.75 + i * 1.85, -1.05 + i * 1.85, 0.4 + j * 1.45, 1.7 + j * 1.45, -6.72, -6.6);
bx(root, PINK2, -2.95, 2.95, 3.5, 7.35, -6.4, -6.0);
// a big wrapped candy on the back of the console (seen from the front)
put(root, blob(1.1, 0.75, 0.3, 1), PINK, [0, 5.4, -6.5]);
bx(GA, GPINK, -0.35, 0.35, 4.75, 6.05, -6.82, -6.76);
[-1, 1].forEach((sd) => put(root, new T.ConeGeometry(0.6, 0.9, 6), MINT, [sd * 1.5, 5.4, -6.5], [0, 0, sd * Math.PI / 2]));
[-1, 1].forEach((sd) => {
  const xc = sd * 3.42;
  bx(root, CHOC, sd * 2.9, sd * 3.95, 0, 0.6, -6.5, -4.4);
  canePost(xc, -5.45, 0.6, 7.25, 0.62, MINT, CREAM);                    // candy-cane tower
  bx(root, CREAM, sd * 2.9, sd * 3.0, 0.6, 7.3, -6.3, -4.6);            // inner filler panel (no gap at the housing)
  bx(GB, GMINT, sd * 3.0, sd * 3.85, 0.7, 6.9, -4.86, -4.8);
  // candy-cane handlebar with a hook at the end
  for (let k = 0; k < 5; k++) cyl(root, k % 2 ? PINK : CREAM, 0.18, 0.55, [sd * 3.3, 4.6, -4.55 + 0.28 + k * 0.55], [Math.PI / 2, 0, 0], 8);
  const hook = curvePts([[sd * 3.3, 4.6, -1.8], [sd * 3.3, 4.55, -1.35], [sd * 3.3, 4.2, -1.15], [sd * 3.3, 3.8, -1.3]], 4);
  for (let k = 0; k < hook.length - 1; k++) limb(root, hook[k], hook[k + 1], 0.18, 0.18, k % 2 ? CREAM : PINK, 8);
});
put(root, box(5.8, 4.0, 0.6), PINK2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, CREAM, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, CREAM, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, CREAM, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, CREAM, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
// frosting cap: a pink slab with a cream frosting top and drips, sprinkles
bx(root, PINK, -4.1, 4.1, 7.3, 7.9, -6.55, -4.45);
put(root, blob(4.2, 0.35, 1.2, 1), CREAM, [0, 8.0, -5.5]);
for (let k = 0; k < 9; k++) { const x = -3.6 + k * 0.9, L = 0.3 + ((k * 3) % 4) * 0.1; put(root, blob(0.22, L, 0.18, 0), CREAM, [x, 7.85 - L * 0.4, -4.62]); }
for (let k = 0; k < 12; k++) put(root, box(0.1, 0.08, 0.34), SPR[k % 6], [-3.3 + k * 0.6, 8.32, -5.5 + ((k * 7) % 5 - 2) * 0.2], [0, k * 1.1, 0]);
lolly(0, 10.6, -5.5, 1.75, 8.2);
[-1, 1].forEach((sd) => lolly(sd * 3.2, 9.2, -5.5, 0.75, 8.1));
// ==== MODEL END
