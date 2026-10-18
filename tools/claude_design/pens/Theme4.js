// META {"name":"Pen Theme 4 Crystal","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#5ef2ff","bg":"#141a2c","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker: see pet_lib put)
// PEN THEME 4 CRYSTAL (pen levels 10-12): pale lilac-grey stone carved in clean blocks, cracked open by glowing
// cyan crystal. Posts wear a crystal crown, rails are two stone beams with a row of glowing diamond shards held
// between them, the gate is a stone arch bristling with crystal spikes that cradles a big FLOATING gem inside a glow
// ring, and the corners are crystal clusters bursting out of a stone plinth.
// fx: glitter off the floating gem and the corner cluster.
const STONE = S(0xc0b6dc), STONE2 = S(0x968cbc), STONE3 = S(0x6a5f94), XTAL = S(0x2fb6dc), XTAL2 = S(0x1f7fb0),
  GLOW = G(0x5ef2ff), GLOW2 = G(0xb6fbff), LILAC = G(0xc49bff);
const crystal = (parent, base, dir, len, rad, mat) => { // a hexagonal crystal: prism + pointed tip
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const mid = [base[0] + d.x * len * 0.68, base[1] + d.y * len * 0.68, base[2] + d.z * len * 0.68];
  limb(parent, base, mid, rad, rad, mat, 6);
  spike(parent, mid, dir, len * 0.32, rad, mat, 6);
};
const diamond = (parent, p, w, h, mat) => { const g = new T.OctahedronGeometry(1, 0); g.scale(w, h, w); return put(parent, g, mat, p); };

// ---------- POST (root, x = 0) ----------
put(root, box(1.8, 0.45, 1.8), STONE2, [0, 0.225, 0]);
put(root, box(1.5, 0.3, 1.5), STONE, [0, 0.6, 0]);
put(root, box(1.25, 3.0, 1.25), STONE, [0, 2.25, 0]);
put(root, box(1.4, 0.22, 1.4), STONE2, [0, 2.3, 0]); // carved band
// glowing crystal vein inlaid down all four faces
[[0, 0.63, 0], [0, -0.63, 0], [0.63, 0, 1], [-0.63, 0, 1]].forEach(([x, z, r]) => {
  put(root, box(r ? 0.08 : 0.26, 1.1, r ? 0.26 : 0.08), GLOW, [x, 3.15, z]);
  put(root, box(r ? 0.08 : 0.2, 0.9, r ? 0.2 : 0.08), GLOW, [x, 1.45, z]);
});
put(root, box(1.65, 0.3, 1.65), STONE2, [0, 3.9, 0]);
put(root, box(1.4, 0.3, 1.4), STONE3, [0, 4.2, 0]);
put(root, box(1.0, 0.25, 1.0), STONE2, [0, 4.45, 0]);
// crystal crown
crystal(root, [0, 4.4, 0], [0, 1, 0], 1.25, 0.3, GLOW);
crystal(root, [0.2, 4.45, 0.15], [0.55, 1, 0.3], 0.75, 0.17, XTAL);
crystal(root, [-0.2, 4.45, -0.15], [-0.5, 1, -0.35], 0.7, 0.16, XTAL);
crystal(root, [-0.15, 4.45, 0.22], [-0.3, 1, 0.6], 0.55, 0.13, XTAL2);
crystal(root, [0.18, 4.45, -0.22], [0.35, 1, -0.6], 0.55, 0.13, XTAL2);

// ---------- RAIL (x 3.5 .. 12.5) ----------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(RAIL, box(9, 0.45, 0.62), STONE, [8, 4.05, 0]);
put(RAIL, box(9, 0.14, 0.72), STONE2, [8, 4.33, 0]);
put(RAIL, box(9, 0.4, 0.62), STONE, [8, 2.42, 0]);
put(RAIL, box(9, 0.12, 0.7), STONE2, [8, 2.2 + 0.06, 0]);
put(RAIL, box(9, 0.1, 0.2), GLOW, [8, 2.66, 0]); // glowing seam along the lower beam
for (let i = 0; i < 6; i++) {
  const x = 4.25 + i * 1.5;
  diamond(RAIL, [x, 3.23, 0], 0.32, 0.6, i % 2 ? GLOW : XTAL);
  // little crystal studs along the top beam
  crystal(RAIL, [x, 4.38, 0], [0, 1, 0], 0.3, 0.1, XTAL);
}

// ---------- ARCH (gate, x = 24) ----------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
[-1, 1].forEach((sd) => {
  const x = 24 + sd * 5.8;
  put(ARCH, box(2.0, 0.5, 2.0), STONE2, [x, 0.25, 0]);
  put(ARCH, box(1.6, 6.5, 1.6), STONE, [x, 3.75, 0]);
  [1.6, 3.6, 5.6].forEach((y) => put(ARCH, box(1.72, 0.22, 1.72), STONE2, [x, y, 0]));
  // crystal veins up the front + back faces
  [-1, 1].forEach((fz) => {
    put(ARCH, box(0.24, 1.6, 0.08), GLOW, [x, 2.6, fz * 0.81]);
    put(ARCH, box(0.24, 1.4, 0.08), GLOW, [x, 4.6, fz * 0.81]);
  });
  put(ARCH, box(1.85, 0.3, 1.85), STONE3, [x, 7.15, 0]); // capital
  // big crystal cluster bursting from the OUTER foot of each leg (away from the opening)
  crystal(ARCH, [x + sd * 0.5, 0.3, 0], [sd * 0.6, 1, 0], 2.6, 0.36, GLOW);
  crystal(ARCH, [x + sd * 0.6, 0.3, 0.35], [sd * 0.45, 1, 0.22], 1.7, 0.26, XTAL);
  crystal(ARCH, [x + sd * 0.6, 0.3, -0.35], [sd * 0.45, 1, -0.22], 1.5, 0.25, XTAL2);
  crystal(ARCH, [x + sd * 0.8, 0.3, 0.15], [sd * 1, 0.55, 0.1], 1.2, 0.2, XTAL);
  crystal(ARCH, [x + sd * 0.8, 0.3, -0.25], [sd * 1, 0.4, -0.2], 0.9, 0.16, LILAC);
  // shards breaking out of the outer face, higher up
  crystal(ARCH, [x + sd * 0.7, 4.3, 0.1], [sd * 1, 0.9, 0.1], 1.0, 0.2, GLOW);
  crystal(ARCH, [x + sd * 0.7, 4.2, -0.3], [sd * 1, 0.4, -0.3], 0.7, 0.15, XTAL);
  // crystals jutting from the outer top corners of the beam
  crystal(ARCH, [x + sd * 0.6, 8.2, 0], [sd * 0.8, 1, 0], 2.0, 0.32, GLOW);
  crystal(ARCH, [x + sd * 0.4, 8.5, 0.3], [sd * 0.3, 1, 0.2], 1.2, 0.22, XTAL);
  crystal(ARCH, [x + sd * 0.4, 8.5, -0.3], [sd * 0.3, 1, -0.2], 1.1, 0.2, XTAL2);
});
// crossbeam + stepped crest
put(ARCH, box(13.6, 0.95, 1.9), STONE, [24, 7.8, 0]);
put(ARCH, box(13.9, 0.18, 2.0), STONE2, [24, 7.36, 0]);
[-1, 1].forEach((fz) => {
  put(ARCH, box(10.4, 0.12, 0.1), GLOW, [24, 7.62, fz * 0.97]);
  // a row of diamond shards set into the beam face
  for (let i = -4; i <= 4; i++) diamond(ARCH, [24 + i * 1.2, 8.0, fz * 0.92], 0.18, 0.28, i % 2 ? XTAL : GLOW);
});
put(ARCH, box(11.0, 0.55, 1.6), STONE2, [24, 8.55, 0]);
put(ARCH, box(5.0, 0.35, 1.4), STONE3, [24, 8.98, 0]);
// crystal spikes along the crest, tall in the middle
for (let i = -4; i <= 4; i++) {
  if (Math.abs(i) <= 1) continue;
  const x = 24 + i * 1.15, h = 0.55 + (4 - Math.abs(i)) * 0.2;
  crystal(ARCH, [x, 8.8, 0], [i * 0.08, 1, 0], h, 0.16, i % 2 ? XTAL : XTAL2);
}
// the cradle: four prongs reaching up round the floating gem
[[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
  crystal(ARCH, [24 + a * 0.6, 9.1, b * 0.35], [a * 0.6, 1, b * 0.3], 1.0, 0.15, XTAL);
});
[-1, 1].forEach((sd) => crystal(ARCH, [24 + sd * 1.45, 9.1, 0], [sd * 1, 1, 0], 1.0, 0.18, GLOW));
// the BIG floating gem (just above the cradle) inside a glow ring
diamond(ARCH, [24, 10.15, 0], 0.72, 0.8, GLOW);
diamond(ARCH, [24, 10.15, 0], 0.4, 0.62, GLOW2);
{ const ring = new T.TorusGeometry(1.0, 0.08, 4, 20); ring.scale(1.25, 0.89, 1); put(ARCH, ring, LILAC, [24, 10.15, 0]); }

// ---------- PILLAR (corner, x = 40) ----------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(PIL, box(2.5, 0.5, 2.5), STONE2, [40, 0.25, 0]);
put(PIL, box(2.15, 0.4, 2.15), STONE, [40, 0.7, 0]);
put(PIL, new T.CylinderGeometry(0.75, 0.85, 3.6, 6), STONE, [40, 2.7, 0]);
put(PIL, new T.CylinderGeometry(0.88, 0.88, 0.22, 6), STONE2, [40, 2.2, 0]);
// glowing veins spiralling up the shaft
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2 + Math.PI / 6;
  put(PIL, box(0.1, 0.8, 0.22), GLOW, [40 + Math.cos(a) * 0.79, 1.5 + (k % 3) * 1.2, Math.sin(a) * 0.79], [0, -a, 0]);
}
// a bowl the cluster bursts out of
put(PIL, new T.CylinderGeometry(1.2, 0.8, 0.6, 6), STONE2, [40, 4.75, 0]);
put(PIL, new T.CylinderGeometry(1.25, 1.25, 0.15, 6), STONE3, [40, 5.1, 0]);
// the crystal cluster
crystal(PIL, [40, 4.9, 0], [0, 1, 0], 3.2, 0.42, GLOW);
crystal(PIL, [40.35, 5.0, 0.2], [0.45, 1, 0.25], 2.0, 0.28, XTAL);
crystal(PIL, [39.65, 5.0, -0.2], [-0.45, 1, -0.3], 1.9, 0.26, XTAL);
crystal(PIL, [39.8, 5.0, 0.4], [-0.35, 1, 0.55], 1.5, 0.22, GLOW);
crystal(PIL, [40.25, 5.0, -0.4], [0.3, 1, -0.55], 1.6, 0.22, XTAL2);
crystal(PIL, [40.5, 5.0, -0.1], [0.9, 0.8, -0.15], 1.0, 0.16, LILAC);
crystal(PIL, [39.5, 5.0, 0.1], [-0.9, 0.8, 0.15], 1.0, 0.16, XTAL2);
// little shards round the foot
[[1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]].forEach(([dx, dz], i) => {
  crystal(PIL, [40 + dx * 0.9, 0.5, dz * 0.9], [dx * 0.4, 1, dz * 0.4], 0.6, 0.12, i % 2 ? XTAL : GLOW);
});

fx('Arch', [24, 10.25, 0], 'glitter', { color: 0x9ff8ff, color2: 0xffffff, rate: 8, light: 6 });
fx('Pillar', [40, 7.2, 0], 'glitter', { color: 0x7ef0ff, color2: 0xd8b8ff, rate: 6 });
// ==== MODEL END
