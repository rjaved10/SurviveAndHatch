// META {"name":"Pen Theme 1 Farm","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ffc24a","bg":"#24301a","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker: see pet_lib put)
// PEN THEME 1 - FARM (pen levels 1-3): warm, cosy farmyard. Chunky honey-wood posts with a pyramid cap and a rope
// lashing, two planks + a twisted rope for rails, a wooden gate with a little red shingle roof and a hanging lantern,
// and corner hay-bale stacks with a lantern post. One glow colour only: warm lantern gold.
// Pieces: Post (root) x = 0 | Rail x 3.5..12.5 | Arch x = 24 | Pillar x = 40.
let _s = 7; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const WOOD = S(0xc0874a), WOOD2 = S(0x9a6436), WOODD = S(0x6e4423), ROPE = S(0xd9b77a), ROPE2 = S(0xb08f58),
  ROOF = S(0xb8402e), ROOF2 = S(0x8e2e22), HAY = S(0xe8c25a), HAY2 = S(0xc99d3a), IRON = S(0x3a3330),
  STONE = S(0x8f8a80), LAMP = G(0xffc24a);
// a box by its extents (world units)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
// a little hanging/standing lantern: iron cap + base, glowing body, four corner bars
const lantern = (par, x, y, z, s) => { // y = bottom
  bx(par, IRON, x - 0.32 * s, x + 0.32 * s, y, y + 0.12 * s, z - 0.32 * s, z + 0.32 * s);
  bx(par, LAMP, x - 0.24 * s, x + 0.24 * s, y + 0.12 * s, y + 0.62 * s, z - 0.24 * s, z + 0.24 * s);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => bx(par, IRON, x + a * 0.27 * s - 0.05 * s, x + a * 0.27 * s + 0.05 * s, y + 0.12 * s, y + 0.62 * s, z + b * 0.27 * s - 0.05 * s, z + b * 0.27 * s + 0.05 * s));
  put(par, cone(0.42 * s, 0.32 * s, 4), IRON, [x, y + 0.78 * s, z], [0, Math.PI / 4, 0]);
  put(par, new T.TorusGeometry(0.1 * s, 0.035 * s, 4, 8), IRON, [x, y + 1.0 * s, z]);
};

// ---------------- POST (root, x = 0) ----------------
bx(root, STONE, -0.8, 0.8, 0, 0.35, -0.8, 0.8);                    // flat stone footing
bx(root, WOOD, -0.6, 0.6, 0.35, 4.4, -0.6, 0.6);                     // the post
bx(root, WOOD2, -0.66, 0.66, 0.35, 0.8, -0.66, 0.66);                // darker foot band
[-1, 1].forEach((sd) => bx(root, WOODD, -0.62, 0.62, 1.4 + sd * 0.0 + (sd > 0 ? 1.5 : 0), 1.5 + (sd > 0 ? 1.5 : 0), -0.62, 0.62)); // grain grooves
for (let k = 0; k < 3; k++) put(root, new T.TorusGeometry(0.93, 0.09, 4, 4), k % 2 ? ROPE2 : ROPE, [0, 3.55 + k * 0.17, 0], [Math.PI / 2, 0, Math.PI / 4]); // rope lashing
bx(root, WOOD2, -0.75, 0.75, 4.4, 4.6, -0.75, 0.75);                 // cap plate
put(root, cone(0.98, 0.75, 4), WOODD, [0, 4.97, 0], [0, Math.PI / 4, 0]); // pyramid cap
put(root, ball(0.14, 1), WOOD2, [0, 5.38, 0]);                       // knob
// little hay tufts at the foot
for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; spike(root, [Math.sin(a) * 0.72, 0.3, Math.cos(a) * 0.72], [Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5], 0.45, 0.09, HAY, 4); }

// ---------------- RAIL (x 3.5 .. 12.5, uniform along X) ----------------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
bx(RAIL, WOOD, 3.5, 12.5, 3.75, 4.3, -0.17, 0.17);                    // top plank
bx(RAIL, WOOD2, 3.5, 12.5, 3.75, 3.84, -0.2, 0.2);                    // its darker underside lip
bx(RAIL, WOOD, 3.5, 12.5, 2.2, 2.72, -0.17, 0.17);                     // bottom plank
bx(RAIL, WOOD2, 3.5, 12.5, 2.2, 2.29, -0.2, 0.2);
[0.08, -0.08].forEach((dz) => { // grain lines on both faces
  bx(RAIL, WOODD, 3.5, 12.5, 4.02, 4.06, dz * 2.2 - 0.02, dz * 2.2 + 0.02);
  bx(RAIL, WOODD, 3.5, 12.5, 2.45, 2.49, dz * 2.2 - 0.02, dz * 2.2 + 0.02);
});
// a thick twisted rope run straight between the planks: a round core with slanted twist ridges every 0.3
put(RAIL, new T.CylinderGeometry(0.16, 0.16, 9, 8), ROPE, [8, 3.24, 0], [0, 0, Math.PI / 2]);
for (let x = 3.7; x <= 12.31; x += 0.3) put(RAIL, box(0.09, 0.23, 0.23), ROPE2, [x, 3.24, 0], [0.785, 0, 0.5]);

// ---------------- ARCH (the gate, x = 24) ----------------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
[-1, 1].forEach((sd) => {
  const cx = 24 + sd * 5.8;
  bx(ARCH, STONE, cx - 0.9, cx + 0.9, 0, 0.4, -0.9, 0.9);             // footing stone
  bx(ARCH, WOOD, cx - 0.7, cx + 0.7, 0.4, 8.8, -0.7, 0.7);            // the log leg
  bx(ARCH, WOOD2, cx - 0.76, cx + 0.76, 0.4, 0.9, -0.76, 0.76);       // foot band
  [2.6, 5.0].forEach((y) => bx(ARCH, WOODD, cx - 0.72, cx + 0.72, y, y + 0.1, -0.72, 0.72)); // grain grooves
  for (let k = 0; k < 3; k++) put(ARCH, new T.TorusGeometry(1.05, 0.09, 4, 4), k % 2 ? ROPE2 : ROPE, [cx, 7.0 + k * 0.17, 0], [Math.PI / 2, 0, Math.PI / 4]);
  // knee brace on the OUTSIDE of each leg (keeps the walkway clear)
  limb(ARCH, [cx + sd * 0.6, 6.4, 0], [cx + sd * 1.55, 8.3, 0], 0.17, 0.17, WOOD2, 4);
  // hay tufts at the foot
  for (let i = 0; i < 3; i++) { const a = sd * (0.9 + i * 0.9); spike(ARCH, [cx + Math.sin(a) * 0.85, 0.35, Math.cos(a) * 0.85], [Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5], 0.55, 0.11, i % 2 ? HAY2 : HAY, 4); }
  // a pumpkin by the outer foot
  put(ARCH, blob(0.42, 0.34, 0.42, 1), S(0xe8782a), [cx + sd * 1.05, 0.34, -0.55]);
  limb(ARCH, [cx + sd * 1.05, 0.62, -0.55], [cx + sd * 1.1, 0.85, -0.55], 0.06, 0.05, S(0x4f7a2a), 4);
  // a small side lantern hanging from an iron hook on the outer face of each leg
  bx(ARCH, IRON, cx + sd * 0.7, cx + sd * 1.25, 5.55, 5.65, -0.05, 0.05);
  bx(ARCH, IRON, cx + sd * 1.2, cx + sd * 1.3, 5.2, 5.65, -0.05, 0.05);
  lantern(ARCH, cx + sd * 1.25, 4.45, 0, 0.75);
});
// crossbeam (bottom at 8.2: the walkway below stays clear), a bit longer than the gate
const BB = 8.2, BT = 9.0;
bx(ARCH, WOOD, 16.4, 31.6, BB, BT, -0.75, 0.75);
bx(ARCH, WOOD2, 16.35, 31.65, BB - 0.02, BB + 0.1, -0.8, 0.8); // (a hair proud of the beam: no shared faces)
bx(ARCH, WOODD, 16.37, 31.63, BB + 0.38, BB + 0.46, -0.78, 0.78);
[-1, 1].forEach((sd) => bx(ARCH, WOOD2, 24 + sd * 7.6 - 0.1, 24 + sd * 7.6 + 0.1, BB - 0.05, BT + 0.05, -0.86, 0.86)); // log ends
// shingle roof: two sloped slabs of shingle rows, a ridge beam, eaves overhanging the legs
const PITCH = 0.24, RIDGE = 10.75;
// gable wall under the roof: vertical boards
for (let i = -7; i <= 7; i++) {
  const x = 24 + i * 0.85, h = (RIDGE - 0.2 - BT) * (1 - Math.abs(x - 24) / 7.0) - 0.05;
  if (h > 0.12) bx(ARCH, i % 2 ? WOOD : WOOD2, x - 0.42, x + 0.42, BT, BT + h, -0.35, 0.35);
}
// a round hay-loft window in the gable with a warm glow behind a cross frame
const WY = 9.75;
put(ARCH, new T.CylinderGeometry(0.42, 0.42, 0.74, 10), LAMP, [24, WY, 0], [Math.PI / 2, 0, 0]);
[0.38, -0.38].forEach((z) => {
  put(ARCH, new T.TorusGeometry(0.47, 0.11, 4, 10), WOODD, [24, WY, z]);
  bx(ARCH, WOODD, 23.95, 24.05, WY - 0.45, WY + 0.45, z - 0.05, z + 0.05);
  bx(ARCH, WOODD, 23.55, 24.45, WY - 0.05, WY + 0.05, z - 0.05, z + 0.05);
});
[-1, 1].forEach((sd) => {
  for (let r = 0; r < 4; r++) {
    const u0 = r * 1.8, u1 = u0 + 2.05;                 // distance down the slope from the ridge
    const xm = 24 + sd * ((u0 + u1) / 2) * Math.cos(PITCH), ym = RIDGE - 0.05 - ((u0 + u1) / 2) * Math.sin(PITCH) + r * 0.04;
    put(ARCH, box(u1 - u0, 0.42, 2.2 + r * 0.08), r % 2 ? ROOF2 : ROOF, [xm, ym, 0], [0, 0, -sd * PITCH]); // (each row a bit deeper: the overlapping rows' ends were coplanar and flickered)
  }
});
bx(ARCH, WOODD, 23.55, 24.45, RIDGE - 0.2, RIDGE + 0.32, -1.1, 1.1);    // ridge beam
put(ARCH, cone(0.26, 0.4, 4), WOOD2, [24, RIDGE + 0.52, 0], [0, Math.PI / 4, 0]); // little ridge finial
// the hanging lantern under the middle of the crossbeam (its bottom stays above the walkway, y >= 7.2)
bx(ARCH, IRON, 23.97, 24.03, BB - 0.16, BB, -0.03, 0.03);
lantern(ARCH, 24, 7.3, 0.0, 0.85);
// a horseshoe nailed on the front of the crossbeam (for luck), beside the lantern
[-1, 1].forEach((sd) => put(ARCH, new T.TorusGeometry(0.26, 0.07, 4, 10, Math.PI * 1.4), IRON, [24 + sd * 2.6, BB + 0.45, -0.8], [0, 0, Math.PI * 0.8]));

// ---------------- PILLAR (pen corners, x = 40) ----------------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const bale = (x0, x1, y0, y1, z0, z1, along) => { // hay bale with two twine bands
  bx(PIL, HAY, x0, x1, y0, y1, z0, z1);
  bx(PIL, HAY2, x0 - 0.02, x1 + 0.02, y0, y0 + 0.12, z0 - 0.02, z1 + 0.02);
  [-0.3, 0.3].forEach((f) => {
    if (along === 'x') { const x = (x0 + x1) / 2 + f * (x1 - x0); bx(PIL, ROPE2, x - 0.07, x + 0.07, y0 - 0.0, y1 + 0.03, z0 - 0.03, z1 + 0.03); }
    else { const z = (z0 + z1) / 2 + f * (z1 - z0); bx(PIL, ROPE2, x0 - 0.03, x1 + 0.03, y0, y1 + 0.03, z - 0.07, z + 0.07); }
  });
};
bale(38.75, 41.25, 0, 1.25, -1.25, 1.25, 'x');
bale(38.9, 41.1, 1.25, 2.45, -1.1, 1.1, 'z');
// straw sticking up out of the bale tops along their edges
for (let i = 0; i < 16; i++) {
  const lvl = i % 2, h = lvl ? 1.0 : 1.15, y = lvl ? 2.45 : 1.25, a = i / 16 * Math.PI * 2 + R(-0.15, 0.15);
  const dx = Math.sin(a), dz = Math.cos(a), m = Math.max(Math.abs(dx), Math.abs(dz)), e = h - 0.12;
  spike(PIL, [40 + dx / m * e, y - 0.05, dz / m * e], [dx * 0.15, 1, dz * 0.15], R(0.3, 0.45), 0.07, i % 3 ? HAY : HAY2, 4);
}
// plump pumpkins sitting against the bottom bale
[[39.1, -0.98, 0.3], [40.95, 0.98, 0.27]].forEach(([x, z, r]) => {
  put(PIL, blob(r, r * 0.8, r, 1), S(0xe8782a), [x, r * 0.8, z]);
  limb(PIL, [x, r * 1.5, z], [x + 0.06, r * 1.5 + 0.18, z], 0.05, 0.04, S(0x4f7a2a), 4);
});
// lantern post out of the top bale, with a little crossarm and a peaked cap
bx(PIL, WOOD, 39.65, 40.35, 2.45, 6.5, -0.35, 0.35);
bx(PIL, WOOD2, 39.58, 40.42, 2.45, 2.8, -0.42, 0.42);
for (let k = 0; k < 2; k++) put(PIL, new T.TorusGeometry(0.6, 0.07, 4, 4), k ? ROPE2 : ROPE, [40, 4.2 + k * 0.14, 0], [Math.PI / 2, 0, Math.PI / 4]);
bx(PIL, WOOD2, 39.35, 40.65, 6.5, 6.7, -0.65, 0.65);                  // lantern shelf
lantern(PIL, 40, 6.7, 0, 1.25);                                        // big lantern on top (to ~7.85)
// a little wooden sign arm with a hanging feed bucket
bx(PIL, WOOD2, 40.35, 41.05, 5.3, 5.5, -0.1, 0.1);
bx(PIL, IRON, 40.92, 40.98, 4.75, 5.3, -0.03, 0.03);
put(PIL, new T.CylinderGeometry(0.28, 0.22, 0.42, 8), IRON, [40.95, 4.55, 0]);
put(PIL, new T.CylinderGeometry(0.24, 0.24, 0.05, 8), HAY, [40.95, 4.75, 0]);
// fireflies drifting round the corner lantern
fx('Pillar', [40, 7.2, 0], 'stars', { color: 0xffd36b, color2: 0xffe9a8, rate: 3, size: [0.18, 0], speed: [0.2, 0.5], light: 6 });
// ==== MODEL END
