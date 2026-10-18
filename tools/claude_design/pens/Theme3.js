// META {"name":"Pen Theme 3 Steel","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#3ab8ff","bg":"#16191e","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
// PEN THEME 3 - STEEL (pen levels 7-9): a heavy industrial compound. Dark gunmetal posts on bolted base plates with
// yellow/black hazard sleeves and a caged warning light, twin steel I-beam rails with X-bracing and a hazard band,
// a truss gantry gate with hazard-striped chords, hydraulic rams on the legs and spinning-beacon warning lights,
// and lattice pylons at the corners carrying a big blue spotlight. Glow: warning orange + spotlight blue.
// Pieces: Post (root) x = 0 | Rail x 3.5..12.5 | Arch x = 24 | Pillar x = 40.
const GUN = S(0x3d434b), GUN2 = S(0x2b3036), STEEL = S(0x6f7782), BOLT = S(0xa3abb5), HAZY = S(0xf2c21a),
  HAZK = S(0x1d1d20), WARN = G(0xff6a1a), WARN2 = G(0xffb03a), BLUE = G(0x3ab8ff), BLUE2 = G(0xbfe9ff);
const Y = V(0, 1, 0);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(x1 - x0, y1 - y0, z1 - z0), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
// a yellow/black hazard-striped panel lying ON a face: c = face centre (world), n = outward normal, w x h panel
const hazard = (par, c, n, w, h, step) => {
  const N = V(n[0], n[1], n[2]).normalize(), U = Y.clone().cross(N);
  const g = new T.Group(); const q = loc(par, c); g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(U, Y, N)); par.add(g);
  const add = (geo, mat, x, y, z, rz) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz || 0; g.add(m); };
  add(box(w, h, 0.04), HAZY, 0, 0, 0.02);
  const st = step || 0.5;
  for (let c0 = -w / 2 - h; c0 < w / 2; c0 += st) {
    const t0 = Math.max(0, -w / 2 - c0), t1 = Math.min(h, w / 2 - c0);
    const len = (t1 - t0) * Math.SQRT2 - 0.17;
    if (len < 0.12) continue;
    const tm = (t0 + t1) / 2;
    add(box(len, st * 0.36, 0.05), HAZK, c0 + tm, -h / 2 + tm, 0.07, Math.PI / 4); // (0.07: well clear of the plate - no z-fighting flicker)
  }
};
// a bolt head sticking out of a face
const bolt = (par, p, n, r) => { const m = spike(par, p, n, 0.1, r || 0.1, BOLT, 6); return m; };
// a warning beacon: dark base, glowing dome + white-hot core, a cage of 4 bars and a cap
const beacon = (par, x, y, z, s) => {
  put(par, new T.CylinderGeometry(0.42 * s, 0.48 * s, 0.25 * s, 8), GUN2, [x, y + 0.125 * s, z]);
  put(par, new T.CylinderGeometry(0.32 * s, 0.34 * s, 0.55 * s, 8), WARN, [x, y + 0.52 * s, z]);
  put(par, ball(0.17 * s, 1), WARN2, [x, y + 0.55 * s, z]);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; limb(par, [x + Math.sin(a) * 0.4 * s, y + 0.25 * s, z + Math.cos(a) * 0.4 * s], [x + Math.sin(a) * 0.4 * s, y + 0.82 * s, z + Math.cos(a) * 0.4 * s], 0.04 * s, 0.04 * s, GUN2, 4); }
  put(par, new T.CylinderGeometry(0.2 * s, 0.46 * s, 0.14 * s, 8), GUN2, [x, y + 0.88 * s, z]);
};

// ---------------- POST (root, x = 0) ----------------
bx(root, GUN2, -0.9, 0.9, 0, 0.25, -0.9, 0.9);                          // base plate
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => put(root, new T.CylinderGeometry(0.11, 0.11, 0.14, 6), BOLT, [a * 0.7, 0.32, b * 0.7]));
bx(root, GUN, -0.58, 0.58, 0.25, 4.35, -0.58, 0.58);                     // the post
[[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([nx, nz]) => hazard(root, [nx * 0.58, 1.05, nz * 0.58], [nx, 0, nz], 1.16, 1.2, 0.42));
[2.55, 3.8].forEach((y) => {                                              // bolted collars
  bx(root, STEEL, -0.66, 0.66, y, y + 0.22, -0.66, 0.66);
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([nx, nz]) => [-0.35, 0.35].forEach((f) => bolt(root, [nx * 0.66 + (nz ? f : 0), y + 0.11, nz * 0.66 + (nx ? f : 0)], [nx, 0, nz], 0.07)));
});
bx(root, STEEL, -0.75, 0.75, 4.35, 4.6, -0.75, 0.75);                    // cap plate
put(root, new T.CylinderGeometry(0.22, 0.26, 0.4, 8), WARN, [0, 4.8, 0]); // little caged warning light
for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; limb(root, [Math.sin(a) * 0.33, 4.6, Math.cos(a) * 0.33], [Math.sin(a) * 0.33, 5.05, Math.cos(a) * 0.33], 0.035, 0.035, GUN2, 4); }
put(root, new T.CylinderGeometry(0.18, 0.4, 0.14, 8), GUN2, [0, 5.1, 0]);

// ---------------- RAIL (x 3.5 .. 12.5, uniform along X) ----------------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
// top I-beam (y 3.6 .. 4.3)
bx(RAIL, STEEL, 3.5, 12.5, 4.17, 4.3, -0.45, 0.45);
bx(RAIL, GUN, 3.5, 12.5, 3.73, 4.17, -0.1, 0.1);
bx(RAIL, STEEL, 3.5, 12.5, 3.6, 3.73, -0.45, 0.45);
// bottom I-beam (y 2.2 .. 2.8) with a hazard band on both faces of its web
bx(RAIL, STEEL, 3.5, 12.5, 2.68, 2.8, -0.38, 0.38);
bx(RAIL, GUN, 3.5, 12.5, 2.32, 2.68, -0.1, 0.1);
bx(RAIL, STEEL, 3.5, 12.5, 2.2, 2.32, -0.38, 0.38);
[-1, 1].forEach((sd) => hazard(RAIL, [8, 2.5, sd * 0.1], [0, 0, sd], 9, 0.36, 0.34));
// X-bracing between the beams in 6 bays, with vertical stiffeners at the bay joints
for (let b = 0; b < 6; b++) {
  const x0 = 3.5 + b * 1.5, x1 = x0 + 1.5;
  limb(RAIL, [x0 + 0.12, 2.82, 0], [x1 - 0.12, 3.58, 0], 0.065, 0.065, GUN2, 4);
  limb(RAIL, [x0 + 0.12, 3.58, 0], [x1 - 0.12, 2.82, 0], 0.065, 0.065, GUN2, 4);
  put(RAIL, blob(0.13, 0.13, 0.13, 0), BOLT, [(x0 + x1) / 2, 3.2, 0]);
  if (b > 0) bx(RAIL, GUN, x0 - 0.07, x0 + 0.07, 2.8, 3.6, -0.16, 0.16);
}
// rivets along the top flange
for (let x = 3.875; x < 12.5; x += 0.75) [-0.3, 0.3].forEach((z) => put(RAIL, new T.CylinderGeometry(0.06, 0.06, 0.06, 6), BOLT, [x, 4.32, z]));

// ---------------- ARCH (the gate, x = 24) ----------------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const CB = 7.4, CT = 9.5; // truss bottom / top
[-1, 1].forEach((sd) => {
  const cx = 24 + sd * 5.8;
  bx(ARCH, GUN2, cx - 0.9, cx + 0.9, 0, 0.3, -1.05, 1.05);                // base plate
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => put(ARCH, new T.CylinderGeometry(0.12, 0.12, 0.16, 6), BOLT, [cx + a * 0.68, 0.38, b * 0.84]));
  bx(ARCH, GUN, cx - 0.72, cx + 0.72, 0.3, CT, -0.72, 0.72);            // box column up to the top chord
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([nx, nz]) => hazard(ARCH, [cx + nx * 0.72, 1.35, nz * 0.72], [nx, 0, nz], 1.44, 1.8, 0.45));
  [3.1, 5.4].forEach((y) => {                                             // bolted collars
    bx(ARCH, STEEL, cx - 0.8, cx + 0.8, y, y + 0.24, -0.8, 0.8);
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([nx, nz]) => [-0.4, 0.4].forEach((f) => bolt(ARCH, [cx + nx * 0.8 + (nz ? f : 0), y + 0.12, nz * 0.8 + (nx ? f : 0)], [nx, 0, nz], 0.07)));
  });
  // hydraulic rams on the front and back faces of each column
  [-1, 1].forEach((fz) => {
    const z = fz * 0.9;
    bx(ARCH, STEEL, cx - 0.25, cx + 0.25, 2.2, 2.45, fz * 0.72, z);
    bx(ARCH, STEEL, cx - 0.25, cx + 0.25, 6.6, 6.85, fz * 0.72, z);
    put(ARCH, new T.CylinderGeometry(0.18, 0.18, 2.6, 8), GUN2, [cx, 3.75, z]);
    put(ARCH, new T.CylinderGeometry(0.1, 0.1, 1.8, 6), BOLT, [cx, 5.9, z]);
  });
  // a beacon on top of each column
  bx(ARCH, STEEL, cx - 0.8, cx + 0.8, CT, CT + 0.15, -0.8, 0.8);
  beacon(ARCH, cx, CT + 0.15, 0, 1.0);
});
// the truss gantry: top + bottom chords (I-sections), hazard stripes on the bottom chord, zig-zag web
[-1, 1].forEach((fz) => {
  const z = fz * 0.55;
  bx(ARCH, STEEL, 17.2, 30.8, CT - 0.2, CT, z - 0.3, z + 0.3);
  bx(ARCH, GUN, 17.2, 30.8, CT - 0.5, CT - 0.2, z - 0.1, z + 0.1);
  bx(ARCH, STEEL, 17.2, 30.8, CB + 0.55, CB + 0.7, z - 0.3, z + 0.3);
  bx(ARCH, GUN, 17.2, 30.8, CB, CB + 0.55, z - 0.22, z + 0.22);
  hazard(ARCH, [24, CB + 0.28, z + fz * 0.22], [0, 0, fz], 9.8, 0.5, 0.45);
  for (let i = 0; i < 9; i++) {                                           // zig-zag web members
    const xa = 19.0 + i * 1.11, xb = xa + 1.11, up = i % 2 === 0;
    limb(ARCH, [xa, up ? CB + 0.7 : CT - 0.5, z], [xb, up ? CT - 0.5 : CB + 0.7, z], 0.09, 0.09, GUN2, 4);
  }
});
for (let i = 0; i <= 9; i++) bx(ARCH, STEEL, 19.0 + i * 1.11 - 0.07, 19.0 + i * 1.11 + 0.07, CT - 0.5, CT - 0.2, -0.55, 0.55); // cross ties
bx(ARCH, GUN2, 17.2, 30.8, CB + 0.55, CB + 0.66, -0.6, 0.6);                // deck plate between the chords
// big centre warning sign: a yellow plate with black chevrons, glowing orange strip lights above and below
bx(ARCH, GUN2, 22.1, 25.9, CB + 0.75, CT - 0.55, -0.95, 0.95);
[-1, 1].forEach((fz) => {
  bx(ARCH, HAZY, 22.25, 25.75, CB + 0.88, CT - 0.68, fz * 0.95, fz * 0.99);
  [-1, 0, 1].forEach((k) => {                                              // chevrons >>>  (pointing the walk-in way)
    const x = 24 + k * 0.85;
    put(ARCH, box(0.62, 0.17, 0.04), HAZK, [x, CB + 1.35, fz * 1.07], [0, 0, -0.75]); // (in front of the plate: it flickered)
    put(ARCH, box(0.62, 0.17, 0.04), HAZK, [x, CB + 0.95, fz * 1.07], [0, 0, 0.75]);
  });
  bx(ARCH, WARN, 22.25, 25.75, CT - 0.66, CT - 0.6, fz * 1.0, fz * 1.12); // (wholly in front of the sign box: its top face z-fought the box's)
});
// centre beacon on top of the gantry, bigger, on a little mast
bx(ARCH, STEEL, 23.4, 24.6, CT, CT + 0.2, -0.6, 0.6);
beacon(ARCH, 24, CT + 0.2, 0, 1.35);
fx('Arch', [24, CT + 0.9, 0], 'sparks', { color: 0xffa040, color2: 0xffffff, rate: 6, light: 6 });

// ---------------- PILLAR (pen corners, x = 40) ----------------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
bx(PIL, GUN2, 38.76, 41.24, 0, 0.4, -1.24, 1.24);                            // concrete-steel footing
[[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([nx, nz]) => hazard(PIL, [40 + nx * 1.24, 0.2, nz * 1.24], [nx, 0, nz], 2.48, 0.32, 0.36));
const PB = 1.0, PT = 0.5, PH = 6.0;                                       // lattice tower: half width at base / top, height
const pc = (a, b, y) => { const h = PB + (PT - PB) * (y - 0.4) / (PH - 0.4); return [40 + a * h, y, b * h]; };
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
  limb(PIL, pc(a, b, 0.4), pc(a, b, PH), 0.14, 0.11, GUN, 5);
  put(PIL, box(0.4, 0.14, 0.4), STEEL, pc(a, b, 0.47));
});
const LV = [0.4, 2.3, 4.2, PH];
for (let l = 0; l < 3; l++) {
  const y0 = LV[l], y1 = LV[l + 1];
  // each of the 4 faces: a ring beam at the top of the level + an X brace
  [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]].forEach(([p, q]) => {
    limb(PIL, pc(p[0], p[1], y1), pc(q[0], q[1], y1), 0.07, 0.07, STEEL, 4);
    limb(PIL, pc(p[0], p[1], y0 + 0.1), pc(q[0], q[1], y1 - 0.1), 0.05, 0.05, GUN2, 4);
    limb(PIL, pc(q[0], q[1], y0 + 0.1), pc(p[0], p[1], y1 - 0.1), 0.05, 0.05, GUN2, 4);
  });
}
// a blue glow strip running up the middle of the tower (the power line)
limb(PIL, [40, 0.4, 0], [40, PH, 0], 0.12, 0.12, BLUE, 5);
// top platform + rail, the spotlight on a yoke tilted out and up, a blue beacon ring
bx(PIL, STEEL, 39.2, 40.8, PH, PH + 0.2, -0.8, 0.8);
[[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => bx(PIL, GUN2, 40 + a * 0.76 - (a ? 0.04 : 0.8), 40 + a * 0.76 + (a ? 0.04 : 0.8), PH + 0.2, PH + 0.6, b * 0.76 - (b ? 0.04 : 0.8), b * 0.76 + (b ? 0.04 : 0.8)));
put(PIL, new T.CylinderGeometry(0.22, 0.3, 0.3, 8), GUN2, [40, PH + 0.35, 0]);           // turntable
[-1, 1].forEach((sd) => bx(PIL, GUN, 40 + sd * 0.55 - 0.07, 40 + sd * 0.55 + 0.07, PH + 0.45, PH + 1.35, -0.12, 0.12)); // yoke arms
bx(PIL, GUN, 39.45, 40.55, PH + 0.45, PH + 0.58, -0.12, 0.12);
const lamp = new T.Group(); lamp.position.set(0, PH + 1.15, 0); lamp.rotation.x = 0.45; PIL.add(lamp); // tilted toward -z, up
const lm = (geo, mat, x, y, z, rx) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx || 0; lamp.add(m); };
lm(new T.CylinderGeometry(0.48, 0.42, 0.9, 10), GUN, 0, 0, 0, Math.PI / 2);                // housing (axis along z)
lm(new T.CylinderGeometry(0.5, 0.5, 0.1, 10), STEEL, 0, 0, -0.45, Math.PI / 2);           // front rim
lm(new T.CylinderGeometry(0.42, 0.42, 0.06, 10), BLUE, 0, 0, -0.5, Math.PI / 2);          // glowing lens
lm(new T.CylinderGeometry(0.2, 0.2, 0.04, 8), BLUE2, 0, 0, -0.54, Math.PI / 2);           // hot centre
for (let k = 0; k < 3; k++) lm(new T.TorusGeometry(0.45, 0.04, 4, 10), GUN2, 0, 0, 0.05 + k * 0.13); // cooling fins
lm(new T.CylinderGeometry(0.06, 0.06, 0.2, 6), BOLT, 0, 0.55, 0);
put(PIL, new T.TorusGeometry(0.55, 0.06, 4, 12), BLUE, [40, PH + 0.62, 0], [Math.PI / 2, 0, 0]);   // glowing ring round the platform
fx('Pillar', [40, PH + 1.2, -0.6], 'stars', { color: 0x3ab8ff, color2: 0xbfe9ff, rate: 4, light: 8 });
// ==== MODEL END
