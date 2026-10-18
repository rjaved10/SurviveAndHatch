// META {"name":"Pen Theme 5 Neon","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ff2ea6","bg":"#0c0a18","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker: see pet_lib put)
// PEN THEME 5 NEON (pen levels 13-15): matte black cyber hardware lit by hot pink + electric cyan neon. Posts are
// black blocks with neon corner strips, neon bands and a spinning-cube beacon on top; rails are black beams carrying
// glowing neon tubes with struts between; the gate is a black cyber frame with angled fins, neon chevrons up the
// legs, scanner strips lining the opening and a big glowing RING on top; the corners are tall light towers ringed
// with neon and topped with a cyan beacon + antenna.
// fx: sparks off the tower beacon, pink glitter off the gate ring.
const BLK = S(0x16151f), BLK2 = S(0x272536), BLK3 = S(0x3a3750), PINK = G(0xff2ea6), CYAN = G(0x22f0ff),
  VIO = G(0x9b4dff), WHITE = G(0xe8fbff);
const hexCol = (parent, p, r1, r2, h, mat) => put(parent, new T.CylinderGeometry(r2, r1, h, 6), mat, p);

// ---------- POST (root, x = 0) ----------
put(root, box(1.8, 0.4, 1.8), BLK2, [0, 0.2, 0]);
put(root, box(1.55, 0.12, 1.55), CYAN, [0, 0.46, 0]); // glowing base seam
put(root, box(1.45, 0.25, 1.45), BLK2, [0, 0.645, 0]);
put(root, box(1.2, 3.3, 1.2), BLK, [0, 2.42, 0]);
// neon corner strips: pink on the front corners, cyan on the back
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(root, box(0.14, 3.1, 0.14), b < 0 ? PINK : CYAN, [a * 0.6, 2.4, b * 0.6]));
// two neon bands round the shaft
put(root, box(1.28, 0.1, 1.28), VIO, [0, 1.55, 0]);
put(root, box(1.28, 0.1, 1.28), VIO, [0, 3.35, 0]);
// angled cap + beacon cube
put(root, box(1.6, 0.25, 1.6), BLK2, [0, 4.17, 0]);
put(root, new T.CylinderGeometry(0.55, 0.78, 0.3, 4), BLK3, [0, 4.45, 0], [0, Math.PI / 4, 0]);
limb(root, [0, 4.55, 0], [0, 4.85, 0], 0.08, 0.08, VIO, 6);
put(root, box(0.5, 0.5, 0.5), CYAN, [0, 5.0, 0], [0.62, 0.785, 0]);

// ---------- RAIL (x 3.5 .. 12.5) ----------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(RAIL, box(9, 0.25, 0.55), BLK2, [8, 4.175, 0]); // top beam
put(RAIL, box(9, 0.25, 0.55), BLK2, [8, 2.325, 0]); // bottom beam
put(RAIL, box(9, 0.12, 0.35), BLK, [8, 3.99, 0]);
put(RAIL, box(9, 0.12, 0.35), BLK, [8, 2.51, 0]);
limb(RAIL, [3.5, 3.78, 0], [12.5, 3.78, 0], 0.13, 0.13, PINK, 8); // neon tubes (flat ends)
limb(RAIL, [3.5, 2.72, 0], [12.5, 2.72, 0], 0.13, 0.13, CYAN, 8);
limb(RAIL, [3.5, 3.25, 0], [12.5, 3.25, 0], 0.06, 0.06, VIO, 6);
for (let i = 0; i < 6; i++) { // black struts with glowing clips
  const x = 4.25 + i * 1.5;
  put(RAIL, box(0.22, 1.6, 0.4), BLK, [x, 3.25, 0]);
  put(RAIL, box(0.26, 0.1, 0.44), WHITE, [x, 3.25, 0]);
}

// ---------- ARCH (gate, x = 24) ----------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
[-1, 1].forEach((sd) => {
  const x = 24 + sd * 5.8;
  put(ARCH, box(1.9, 0.45, 2.0), BLK2, [x, 0.225, 0]);
  put(ARCH, box(1.6, 7.0, 1.7), BLK, [x, 3.95, 0]);
  put(ARCH, box(1.7, 0.12, 1.8), CYAN, [x, 0.5, 0]);
  // scanner strip lining the opening (inner face)
  put(ARCH, box(0.08, 6.4, 0.3), CYAN, [x - sd * 0.82, 3.9, 0]);
  // outer armour plate + its edge neon
  put(ARCH, box(0.3, 5.4, 1.4), BLK2, [x + sd * 0.9, 3.6, 0]);
  put(ARCH, box(0.06, 5.0, 0.1), PINK, [x + sd * 1.06, 3.6, 0.6]);
  put(ARCH, box(0.06, 5.0, 0.1), PINK, [x + sd * 1.06, 3.6, -0.6]);
  // neon chevrons up the front + back faces, framed by edge strips
  [-1, 1].forEach((fz) => {
    [-1, 1].forEach((e) => put(ARCH, box(0.1, 6.6, 0.06), e === sd ? VIO : CYAN, [x + e * 0.7, 3.95, fz * 0.86]));
    for (let k = 0; k < 4; k++) {
      const y = 1.5 + k * 1.3;
      [-1, 1].forEach((h) => put(ARCH, box(0.62, 0.12, 0.08), k % 2 ? CYAN : PINK, [x + h * 0.26, y + 0.18, fz * 0.86], [0, 0, h * 0.6]));
    }
  });
  // angled fins sweeping up + out at the top corners
  put(ARCH, box(0.5, 2.6, 1.3), BLK2, [x + sd * 0.95, 8.7, 0], [0, 0, -sd * 0.5]);
  put(ARCH, box(0.08, 2.5, 0.08), PINK, [x + sd * 1.2, 8.75, 0.66], [0, 0, -sd * 0.5]);
  put(ARCH, box(0.08, 2.5, 0.08), PINK, [x + sd * 1.2, 8.75, -0.66], [0, 0, -sd * 0.5]);
  // warning blinkers on the fin tips
  put(ARCH, box(0.35, 0.35, 0.35), CYAN, [x + sd * 1.6, 9.85, 0]);
});
// crossbeam: black slab, neon underline, vents
put(ARCH, box(13.4, 1.1, 1.9), BLK, [24, 7.95, 0]);
put(ARCH, box(12.0, 0.12, 2.0), PINK, [24, 7.35, 0]);
put(ARCH, box(12.8, 0.3, 2.1), BLK2, [24, 8.6, 0]);
[-1, 1].forEach((fz) => put(ARCH, box(12.0, 0.08, 0.06), CYAN, [24, 8.6, fz * 1.06]));
[-1, 1].forEach((fz) => {
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) <= 1) continue;
    put(ARCH, box(0.5, 0.18, 0.06), i % 2 ? CYAN : VIO, [24 + i * 0.95, 7.95, fz * 0.96]);
  }
});
// the RING: black housing + two glowing rings + a hologram core, on a stepped mount
put(ARCH, box(4.2, 0.35, 1.5), BLK2, [24, 8.9, 0]);
put(ARCH, box(2.0, 0.3, 1.2), BLK3, [24, 9.2, 0]);
// (the ring sinks into its mount, so it stands on the gate)
put(ARCH, new T.TorusGeometry(1.32, 0.22, 6, 26), BLK, [24, 9.8, 0]);
put(ARCH, new T.TorusGeometry(1.32, 0.12, 5, 26), PINK, [24, 9.8, 0.2]);
put(ARCH, new T.TorusGeometry(1.32, 0.12, 5, 26), PINK, [24, 9.8, -0.2]);
put(ARCH, new T.TorusGeometry(0.85, 0.07, 4, 20), CYAN, [24, 9.8, 0]);
// inner hologram: a diamond + crosshair bars
put(ARCH, box(0.7, 0.7, 0.12), CYAN, [24, 9.8, 0], [0, 0, 0.785]);
put(ARCH, box(0.3, 0.3, 0.16), WHITE, [24, 9.8, 0], [0, 0, 0.785]);
put(ARCH, box(1.7, 0.05, 0.05), VIO, [24, 9.8, 0]);
put(ARCH, box(0.05, 1.7, 0.05), VIO, [24, 9.8, 0]);

// ---------- PILLAR (corner light tower, x = 40) ----------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(PIL, box(2.5, 0.5, 2.5), BLK2, [40, 0.25, 0]);
put(PIL, box(2.2, 0.1, 2.2), PINK, [40, 0.55, 0]);
put(PIL, box(2.0, 0.4, 2.0), BLK, [40, 0.8, 0]);
hexCol(PIL, [40, 3.6, 0], 0.85, 0.6, 5.2, BLK);
// four corner struts (a tower frame)
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => limb(PIL, [40 + a * 0.85, 1.0, b * 0.85], [40 + a * 0.5, 6.1, b * 0.5], 0.11, 0.08, BLK3, 4));
// neon rings up the tower
[1.7, 2.7, 3.7, 4.7, 5.6].forEach((y, k) => {
  const r = 0.85 - (y - 1) / 5.2 * 0.25 + 0.05;
  put(PIL, new T.CylinderGeometry(r, r, 0.12, 6), k % 2 ? CYAN : PINK, [40, y, 0]);
});
// beacon head
put(PIL, box(1.5, 0.25, 1.5), BLK2, [40, 6.3, 0]);
put(PIL, box(1.1, 0.8, 1.1), CYAN, [40, 6.82, 0]);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(PIL, box(0.16, 0.85, 0.16), BLK, [40 + a * 0.58, 6.82, b * 0.58]));
put(PIL, box(0.5, 0.82, 0.5), WHITE, [40, 6.82, 0]);
put(PIL, new T.CylinderGeometry(0.55, 0.9, 0.35, 4), BLK2, [40, 7.4, 0], [0, Math.PI / 4, 0]);
limb(PIL, [40, 7.55, 0], [40, 8.2, 0], 0.06, 0.04, BLK3, 5);
put(PIL, ball(0.13, 1), PINK, [40, 8.25, 0]);

fx('Pillar', [40, 6.9, 0], 'sparks', { color: 0x22f0ff, color2: 0xff2ea6, rate: 8, light: 6 });
fx('Arch', [24, 9.8, 0], 'glitter', { color: 0xff5ec4, color2: 0x7ff6ff, rate: 7 });
// ==== MODEL END
