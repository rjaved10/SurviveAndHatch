// META {"name":"Pen Theme 2 Stone","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ff8a2a","bg":"#1f2226","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker: see pet_lib put)
// PEN THEME 2 - STONE (pen levels 4-6): old castle masonry. Posts of stacked, slightly skewed grey blocks with mossy
// tops and a ball finial, a stone balustrade rail (coping + squat balusters + base beam), a proper stone archway with
// a ring of voussoirs, a big keystone, a cornice with battlements and wall torches, and corner braziers on fluted
// columns burning with real fire. Glow: fire orange/yellow only.
// Pieces: Post (root) x = 0 | Rail x 3.5..12.5 | Arch x = 24 | Pillar x = 40.
let _s = 23; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const ST = S(0x8f8e8a), ST2 = S(0x77767a), ST3 = S(0xa3a19a), STD = S(0x4c4b50), MOSS = S(0x5f9e36), MOSS2 = S(0x437c27),
  IRON = S(0x2f2b29), WOODT = S(0x6b4528), FIRE = G(0xff7a1a), FIRE2 = G(0xffcf4a);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
// a moss cushion sitting on a top face (y = top), clumpy
const moss = (par, x, y, z, w, d) => {
  put(par, blob(w / 2, 0.14, d / 2, 1), MOSS, [x, y + 0.04, z]);
  put(par, blob(w / 3.2, 0.12, d / 3.2, 1), MOSS2, [x + w * 0.2, y + 0.1, z - d * 0.1]);
};
// a wall torch on a face: iron bracket, wooden handle, glowing flame. n = outward direction [x, z] of the face
const torch = (par, x, y, z, n) => {
  const [nx, nz] = n, P = (o, h) => [x + nx * o, y + h, z + nz * o];
  put(par, box(0.28 + Math.abs(nx) * -0.16 + 0.0, 0.4, 0.28 + Math.abs(nz) * -0.16), IRON, P(0.06, 0));
  limb(par, P(0.1, -0.1), P(0.45, 0.75), 0.08, 0.1, WOODT, 5);
  put(par, new T.CylinderGeometry(0.17, 0.13, 0.22, 6), IRON, P(0.47, 0.78), [-nz * 0.4, 0, nx * 0.4]);
  spike(par, P(0.5, 0.82), [nx * 0.15, 1, nz * 0.15], 0.85, 0.26, FIRE, 5);
  spike(par, P(0.5, 0.85), [nx * 0.1, 1, nz * 0.1], 0.55, 0.15, FIRE2, 5);
};

// ---------------- POST (root, x = 0) ----------------
bx(root, ST2, -0.9, 0.9, 0, 0.6, -0.9, 0.9);                          // base block
bx(root, STD, -0.82, 0.82, 0.6, 0.66, -0.82, 0.82);                     // mortar line
[[0.66, 1.78, 0.07], [1.84, 2.96, -0.06], [3.02, 4.08, 0.05]].forEach(([y0, y1, ry], i) => {
  put(root, box(1.42, y1 - y0, 1.42), i % 2 ? ST3 : ST, [0, (y0 + y1) / 2, 0], [0, ry, 0]);
  bx(root, STD, -0.74, 0.74, y1, y1 + 0.06, -0.74, 0.74);
});
bx(root, ST2, -0.86, 0.86, 4.14, 4.6, -0.86, 0.86);                      // cap slab
bx(root, ST, -0.6, 0.6, 4.6, 4.78, -0.6, 0.6);
put(root, ball(0.42, 1), ST3, [0, 5.15, 0]);                            // ball finial
moss(root, -0.35, 4.6, 0.3, 0.9, 0.8);
moss(root, 0.5, 0.6, -0.5, 0.7, 0.6);
// a few cracks + chips
limb(root, [0.72, 2.6, -0.3], [0.72, 2.1, 0.1], 0.03, 0.03, STD, 4);
limb(root, [-0.3, 1.5, -0.72], [0.1, 1.1, -0.72], 0.03, 0.03, STD, 4);
// moss dripping down one corner
chain(root, [[-0.72, 4.15, 0.72], [-0.74, 3.6, 0.74], [-0.72, 3.15, 0.72]], 0.12, 0.07, MOSS2, 5);

// ---------------- RAIL (x 3.5 .. 12.5, uniform along X) ----------------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
bx(RAIL, ST2, 3.5, 12.5, 2.2, 2.62, -0.42, 0.42);                       // base beam
bx(RAIL, ST, 3.5, 12.5, 3.72, 4.0, -0.5, 0.5);                           // coping, wide lower course
bx(RAIL, ST3, 3.5, 12.5, 4.0, 4.3, -0.38, 0.38);                         // coping, top course
bx(RAIL, STD, 3.5, 12.5, 3.66, 3.72, -0.36, 0.36);                       // shadow line under the coping
for (let x = 5.0; x < 12.4; x += 1.5) bx(RAIL, STD, x - 0.03, x + 0.03, 4.0, 4.31, -0.39, 0.39); // block joints on the top course
for (let i = 0; i < 12; i++) { // squat turned balusters
  const x = 3.875 + i * 0.75;
  put(RAIL, new T.CylinderGeometry(0.17, 0.22, 1.1, 6), ST3, [x, 3.17, 0]);
  put(RAIL, blob(0.28, 0.24, 0.28, 0), ST, [x, 3.0, 0]);
  bx(RAIL, ST, x - 0.25, x + 0.25, 3.58, 3.68, -0.25, 0.25);
  bx(RAIL, ST, x - 0.25, x + 0.25, 2.62, 2.72, -0.25, 0.25);
}
// moss growing along the coping (seeded, kept off the joins)
for (let i = 0; i < 6; i++) moss(RAIL, R(4.2, 11.8), 4.3, R(-0.15, 0.15), R(0.6, 1.1), 0.55);

// ---------------- ARCH (the gate, x = 24) ----------------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const SPRING = 7.45, AI = 4.9, BI = 1.55, TH = 1.05; // arch springs at y 7.3; intrados semi-axes AI x BI; ring thickness
[-1, 1].forEach((sd) => {
  const cx = 24 + sd * 5.8;
  bx(ARCH, ST2, cx - 0.9, cx + 0.9, 0, 0.75, -1.05, 1.05);                // plinth
  let y = 0.75;
  [1.25, 1.1, 1.25, 1.1, 1.25].forEach((h, i) => {                     // stacked leg blocks
    const w = i % 2 ? 0.74 : 0.8;
    bx(ARCH, i % 2 ? ST3 : ST, cx - w, cx + w, y + 0.06, y + h, -0.85, 0.85);
    bx(ARCH, STD, cx - 0.72, cx + 0.72, y, y + 0.06, -0.78, 0.78);
    y += h;
  });
  bx(ARCH, ST2, cx - 0.9, cx + 0.9, y, SPRING, -1.05, 1.05);              // impost block the arch springs from
  // wall torches on both faces of each leg
  torch(ARCH, cx + sd * 0.8, 4.7, 0, [sd, 0]);
  moss(ARCH, cx + sd * 0.45, SPRING, 0.4, 0.7, 0.9);                    // moss on the impost ledge
  moss(ARCH, cx + sd * 0.2, 0.75, -0.55, 0.9, 0.6);
});
// voussoir ring (an elliptical arch of wedge blocks), alternating shades, gaps read as mortar
const N = 11;
const ell = (t, a, b) => [24 + a * Math.cos(t), SPRING + b * Math.sin(t)];
for (let i = 0; i < N; i++) {
  if (i === (N - 1) / 2) continue;                                      // keystone goes here
  const t0 = Math.PI * i / N, t1 = Math.PI * (i + 1) / N, tm = (t0 + t1) / 2;
  const m0 = ell(t0, AI + TH / 2, BI + TH / 2), m1 = ell(t1, AI + TH / 2, BI + TH / 2);
  const [ix, iy] = ell(tm, AI, BI), [ox, oy] = ell(tm, AI + TH, BI + TH);
  const len = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) - 0.08, dep = Math.hypot(ox - ix, oy - iy);
  const ang = Math.atan2(m1[1] - m0[1], m1[0] - m0[0]);
  put(ARCH, box(len, dep, 1.9), i % 2 ? ST3 : ST, [(ix + ox) / 2, (iy + oy) / 2, 0], [0, 0, ang + Math.PI]);
}
// spandrel masonry between the ring and the cornice (columns of blocks, behind the proud voussoirs)
const TOP = 9.95;
for (let c = -6; c <= 6; c++) {
  const x0 = 24 + c * 0.95 - 0.47, x1 = x0 + 0.92, dx = Math.min(Math.abs(x0 - 24), Math.abs(x1 - 24));
  const ext = dx < AI + TH ? SPRING + (BI + TH) * Math.sqrt(1 - (dx / (AI + TH)) ** 2) - 0.35 : SPRING;
  if (TOP - ext > 0.1) bx(ARCH, c % 2 ? ST2 : ST, x0, x1, Math.max(SPRING, ext), TOP, -0.75, 0.75);
}
// keystone: a big sandstone wedge breaking up through the cornice, wider at the top, carved diamond + crest
const KEY = S(0xc2b49a), KEY2 = S(0x9c8f78);
put(ARCH, new T.CylinderGeometry(1.27, 0.85, 2.5, 4), KEY, [24, 9.85, 0], [0, Math.PI / 4, 0]).scale.set(1, 1, 1.22);
[-1, 1].forEach((sd) => {
  put(ARCH, blob(0.34, 0.5, 0.04, 0), KEY2, [24, 9.95, sd * 1.03]);
  put(ARCH, blob(0.16, 0.26, 0.03, 0), FIRE, [24, 9.95, sd * 1.07]);    // an ember-lit rune in the carving
});
bx(ARCH, KEY2, 23.0, 25.0, 11.1, 11.32, -0.8, 0.8);                      // crest cap
// cornice + battlements
bx(ARCH, ST2, 17.0, 31.0, TOP, TOP + 0.5, -1.1, 1.1);
bx(ARCH, STD, 17.1, 30.9, TOP - 0.05, TOP, -1.0, 1.0);
for (let k = -3; k <= 3; k++) {
  if (k === 0) continue;
  const x = 24 + k * 2.0;
  bx(ARCH, k % 2 ? ST : ST3, x - 0.5, x + 0.5, TOP + 0.5, TOP + 1.2, -0.75, 0.75);
}
moss(ARCH, 20.5, TOP + 0.5, 0.3, 1.6, 0.8);
moss(ARCH, 27.2, TOP + 0.5, -0.4, 1.3, 0.7);
moss(ARCH, 22.4, TOP + 0.5, -0.5, 0.9, 0.5);
// moss curtains hanging off the cornice edges
[[19.6, -1], [21.4, -1], [26.9, -1], [28.4, 1], [20.6, 1]].forEach(([x, sd], i) => {
  for (let k = 0; k < 3; k++) chain(ARCH, [[x + k * 0.3, TOP + 0.05, sd * 0.96], [x + k * 0.3, TOP - 0.3 - (k % 2) * 0.3, sd * 0.95], [x + k * 0.3 + 0.05, TOP - 0.55 - ((k + i) % 3) * 0.25, sd * 0.92]], 0.13, 0.07, (k + i) % 2 ? MOSS : MOSS2, 5);
});

// ---------------- PILLAR (pen corners, x = 40) ----------------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
bx(PIL, ST2, 38.7, 41.3, 0, 0.6, -1.3, 1.3);                             // plinth
bx(PIL, ST, 38.95, 41.05, 0.6, 1.05, -1.05, 1.05);                       // step
for (let k = 0; k < 4; k++) {                                             // fluted column drums
  const y0 = 1.05 + k * 1.05;
  put(PIL, new T.CylinderGeometry(0.78, 0.82, 0.99, 8), k % 2 ? ST3 : ST, [40, y0 + 0.5, 0], [0, Math.PI / 8, 0]);
  put(PIL, new T.CylinderGeometry(0.7, 0.7, 0.06, 8), STD, [40, y0 + 1.02, 0], [0, Math.PI / 8, 0]);
}
bx(PIL, ST2, 39.0, 41.0, 5.25, 5.75, -1.0, 1.0);                         // capital
bx(PIL, ST, 39.2, 40.8, 5.75, 5.95, -0.8, 0.8);
moss(PIL, 39.45, 0.6, 0.65, 0.9, 0.6);
moss(PIL, 40.5, 5.75, -0.6, 0.8, 0.4);
// iron brazier bowl on three clawed feet, full of glowing coals and a tall fire
put(PIL, new T.LatheGeometry([[0.35, 0], [0.85, 0.3], [1.1, 0.75], [1.15, 0.9], [1.0, 0.9]].map(([r, y]) => new T.Vector2(r, y)), 10), IRON, [40, 6.0, 0]);
put(PIL, new T.TorusGeometry(1.1, 0.08, 4, 10), IRON, [40, 6.88, 0], [Math.PI / 2, 0, 0]);
for (let k = 0; k < 3; k++) { const a = k * 2.094; limb(PIL, [40 + Math.sin(a) * 0.4, 6.05, Math.cos(a) * 0.4], [40 + Math.sin(a) * 0.9, 5.95, Math.cos(a) * 0.9], 0.08, 0.06, IRON, 4); }
put(PIL, new T.CylinderGeometry(1.0, 1.0, 0.1, 10), FIRE, [40, 6.78, 0]);              // coal bed
for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.3; put(PIL, blob(0.24, 0.16, 0.24, 0), k % 2 ? FIRE2 : IRON, [40 + Math.sin(a) * 0.6, 6.88, Math.cos(a) * 0.6]); }
spike(PIL, [40, 6.8, 0], [0, 1, 0], 1.5, 0.72, FIRE, 6);                                   // the main flame
for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; spike(PIL, [40 + Math.sin(a) * 0.5, 6.8, Math.cos(a) * 0.5], [Math.sin(a) * 0.25, 1, Math.cos(a) * 0.25], 0.95, 0.32, FIRE, 5); }
spike(PIL, [40, 6.85, 0], [0, 1, 0], 1.05, 0.42, FIRE2, 6);                                // hot core
fx('Pillar', [40, 7.3, 0], 'flame', { rate: 10, size: [0.7, 0.15], speed: [0.8, 1.6], light: 8 });
fx('Pillar', [40, 7.6, 0], 'embers', { rate: 6, speed: [0.8, 1.6] });
// ==== MODEL END
