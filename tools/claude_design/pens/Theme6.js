// META {"name":"Pen Theme 6 Royal","rarity":"Kit","egg":"Pen","anim":"Kit","accent":"#ffc93a","bg":"#1a0a2a","cam":[20,9,26],"look":[20,3,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker: see pet_lib put)
// PEN THEME 6 ROYAL (pen levels 16-18, the best): polished gold + royal purple. Posts are purple shafts edged in gold
// with a jewelled band and a little jewelled crown; rails are a gold handrail over a purple velvet band, gold
// balusters and velvet swags with gold tassels; the gate is a GRAND golden arch - fluted gold columns on purple
// pedestals with hanging royal banners, a curved gold archivolt with a jewelled keystone, a purple frieze set with
// gems, velvet festoons, flaming gold urns on the corners and a big jewelled crown with a glowing star on top; the
// corners are gold obelisks on purple pedestals topped by a glowing star in a gold ring.
// fx: glitter off the crown, star sparkles off the obelisk star.
const GOLD = S(0xf2b51c), GOLD2 = S(0xcf8c0e), GOLD3 = S(0x9a6106), PUR = S(0x5b1d9e), PUR2 = S(0x3d1072),
  VEL = S(0x7b2cc8), VEL2 = S(0x5a1a99), RUBY = G(0xff2a5c), SAPH = G(0x3f8cff), EMER = G(0x2bffa8),
  STAR = G(0xfff0a0), AMETH = G(0xd07aff), FLAME = G(0xffb02a);
const swag = (parent, pts, r, mat) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r, r, mat, 5); };
const oct = (rt, rb, h) => new T.CylinderGeometry(rt, rb, h, 8);
const gem = (parent, p, r, mat, n) => { // a cut gem in a gold bezel, facing along n ([0,0,+-1] or [+-1,0,0])
  const q = [p[0] + n[0] * 0.06, p[1], p[2] + n[2] * 0.06];
  const rot = n[0] ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0];
  put(parent, new T.CylinderGeometry(r * 1.35, r * 1.35, 0.12, 8), GOLD2, p, rot);
  const g = new T.OctahedronGeometry(r, 0); g.scale(n[0] ? 0.6 : 1, 1, n[2] ? 0.6 : 1);
  put(parent, g, mat, q);
};
const crown = (parent, c, r, h, pts, gems, topStar, sx) => { // a jewelled crown standing on c (sx: wider in x)
  sx = sx || 1;
  const cyl = (rt, rb, hh, seg) => { const g = new T.CylinderGeometry(rt, rb, hh, seg); g.scale(sx, 1, 1); return g; };
  put(parent, cyl(r * 0.82, r * 0.82, h * 0.6, 10), VEL, [c[0], c[1] + h * 0.3, c[2]]); // velvet cap
  put(parent, cyl(r, r * 0.92, h * 0.32, 10), GOLD, [c[0], c[1] + h * 0.16, c[2]]); // band
  put(parent, blob(r * 0.6 * sx, r * 0.6, r * 0.6, 0), VEL2, [c[0], c[1] + h * 0.55, c[2]]);
  for (let i = 0; i < pts; i++) {
    const a = i / pts * Math.PI * 2;
    const x = c[0] + Math.sin(a) * r * 0.92 * sx, z = c[2] - Math.cos(a) * r * 0.92;
    spike(parent, [x, c[1] + h * 0.25, z], [Math.sin(a) * 0.2, 1, -Math.cos(a) * 0.2], h * 0.75, r * 0.26, GOLD, 4);
    put(parent, ball(r * 0.14, 0), gems[i % gems.length], [x + Math.sin(a) * h * 0.13, c[1] + h * 0.98, z - Math.cos(a) * h * 0.13]);
    put(parent, blob(r * 0.12, r * 0.16, r * 0.12, 0), gems[(i + 1) % gems.length], [c[0] + Math.sin(a + Math.PI / pts) * r * sx, c[1] + h * 0.16, c[2] - Math.cos(a + Math.PI / pts) * r]);
  }
  if (topStar) { // a glowing star-gem on a gold stem
    limb(parent, [c[0], c[1] + h * 0.7, c[2]], [c[0], c[1] + h * 0.9, c[2]], r * 0.07, r * 0.07, GOLD, 5);
    const g = new T.OctahedronGeometry(r * 0.2, 0); g.scale(1, 1.3, 0.7);
    put(parent, g, STAR, [c[0], c[1] + h * 0.9 + r * 0.2, c[2]]);
    return;
  }
  // orb + cross on top
  put(parent, ball(r * 0.28, 1), GOLD, [c[0], c[1] + h * 0.95, c[2]]);
  put(parent, box(r * 0.1, r * 0.5, r * 0.1), GOLD, [c[0], c[1] + h * 0.95 + r * 0.45, c[2]]);
  put(parent, box(r * 0.32, r * 0.1, r * 0.1), GOLD, [c[0], c[1] + h * 0.95 + r * 0.5, c[2]]);
};
const star = (parent, c, r, mat) => { // a 3D glowing star: 6 long spikes + 8 short diagonal ones + a core
  put(parent, ball(r * 0.38, 1), mat, c);
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => spike(parent, c, d, r * (d[2] ? 0.7 : 1), r * 0.2, mat, 4));
  [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]].forEach((d) => spike(parent, c, d, r * 0.55, r * 0.13, mat, 4));
};

// ---------- POST (root, x = 0) ----------
put(root, box(1.8, 0.35, 1.8), GOLD2, [0, 0.175, 0]);
put(root, box(1.6, 0.4, 1.6), PUR2, [0, 0.55, 0]);
put(root, box(1.66, 0.12, 1.66), GOLD, [0, 0.8, 0]);
put(root, box(1.2, 3.1, 1.2), PUR, [0, 2.4, 0]);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(root, box(0.16, 3.1, 0.16), GOLD, [a * 0.58, 2.4, b * 0.58]));
// jewelled band
put(root, box(1.34, 0.42, 1.34), GOLD, [0, 2.75, 0]);
gem(root, [0, 2.75, -0.67], 0.17, RUBY, [0, 0, -1]);
gem(root, [0, 2.75, 0.67], 0.17, RUBY, [0, 0, 1]);
gem(root, [0.67, 2.75, 0], 0.15, SAPH, [1, 0, 0]);
gem(root, [-0.67, 2.75, 0], 0.15, SAPH, [-1, 0, 0]);
put(root, box(1.34, 0.12, 1.34), GOLD2, [0, 1.3, 0]);
// capital + crown
put(root, box(1.5, 0.22, 1.5), GOLD2, [0, 4.06, 0]);
put(root, box(1.7, 0.3, 1.7), GOLD, [0, 4.32, 0]);
put(root, box(1.3, 0.12, 1.3), PUR2, [0, 4.53, 0]);
crown(root, [0, 4.58, 0], 0.48, 0.75, 5, [RUBY, SAPH, EMER]);

// ---------- RAIL (x 3.5 .. 12.5) ----------
const RAIL = joint('Rail', [8, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(RAIL, box(9, 0.26, 0.72), GOLD, [8, 4.17, 0]); // gold handrail
put(RAIL, box(9, 0.1, 0.8), GOLD2, [8, 4.25, 0]);
put(RAIL, box(9, 0.32, 0.56), VEL, [8, 3.88, 0]); // purple velvet band
put(RAIL, box(9, 0.08, 0.6), GOLD2, [8, 3.7, 0]);
put(RAIL, box(9, 0.28, 0.66), GOLD, [8, 2.34, 0]); // bottom rail
put(RAIL, box(9, 0.1, 0.5), PUR2, [8, 2.53, 0]);
for (let i = 0; i < 12; i++) { // gold studs along the velvet band
  const x = 3.875 + i * 0.75;
  put(RAIL, box(0.12, 0.12, 0.6), GOLD, [x, 3.88, 0], [0, 0, 0.785]);
}
const BX = (i) => 3.62 + i * 1.46;
for (let i = 0; i <= 6; i++) { // turned gold balusters
  const x = BX(i);
  limb(RAIL, [x, 2.58, 0], [x, 3.66, 0], 0.1, 0.1, GOLD2, 6);
  put(RAIL, blob(0.12, 0.2, 0.12, 0), GOLD, [x, 2.95, 0]);
  put(RAIL, ball(0.11, 0), GOLD, [x, 3.45, 0]);
}
for (let i = 0; i < 6; i++) { // velvet swags between balusters, with a gold tassel
  const a = BX(i), b = BX(i + 1), m = (a + b) / 2;
  swag(RAIL, curvePts([[a + 0.06, 3.62, 0], [m, 3.1, 0], [b - 0.06, 3.62, 0]], 4), 0.13, i % 2 ? VEL : VEL2);
  put(RAIL, blob(0.09, 0.14, 0.09, 0), GOLD, [m, 2.98, 0]);
  spike(RAIL, [m, 2.9, 0], [0, -1, 0], 0.22, 0.09, GOLD2, 5);
}

// ---------- ARCH (the grand gate, x = 24) ----------
const ARCH = joint('Arch', [24, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const AX = 4.85, AH = 1.1, AY = 7.22, TOP = 8.6; // the archivolt's inner curve: y = AY + AH * sqrt(1 - (dx / AX)^2)
const arcY = (dx) => AY + AH * Math.sqrt(Math.max(0, 1 - (dx / AX) * (dx / AX)));
[-1, 1].forEach((sd) => {
  const x = 24 + sd * 5.8;
  // purple pedestal with gold trim + a gem
  put(ARCH, box(1.8, 0.3, 2.1), GOLD2, [x, 0.15, 0]);
  put(ARCH, box(1.6, 1.0, 1.9), PUR, [x, 0.8, 0]);
  put(ARCH, box(1.74, 0.16, 2.04), GOLD, [x, 1.36, 0]);
  [-1, 1].forEach((fz) => gem(ARCH, [x, 0.8, fz * 0.88], 0.2, fz < 0 ? RUBY : SAPH, [0, 0, fz]));
  // fluted gold column (gold shaft + darker flutes)
  put(ARCH, oct(0.6, 0.66, 4.9), GOLD, [x, 3.89, 0]);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2 + Math.PI / 8;
    put(ARCH, box(0.1, 4.3, 0.1), GOLD3, [x + Math.cos(a) * 0.6, 3.89, Math.sin(a) * 0.6], [0, -a, 0]);
  }
  put(ARCH, oct(0.78, 0.82, 0.25), GOLD2, [x, 1.56, 0]);
  put(ARCH, oct(0.72, 0.72, 0.16), PUR2, [x, 1.76, 0]);
  put(ARCH, oct(0.75, 0.75, 0.16), PUR2, [x, 6.1, 0]);
  // capital
  put(ARCH, oct(0.88, 0.66, 0.4), GOLD2, [x, 6.48, 0]);
  put(ARCH, box(1.8, 0.4, 2.0), GOLD, [x, 6.88, 0]);
  // royal banners hanging on the column front + back (crown emblem, pointed foot)
  [-1, 1].forEach((fz) => {
    const z = fz * 0.78;
    put(ARCH, box(1.06, 0.14, 0.14), GOLD2, [x, 6.42, z + fz * 0.08]); // banner rod
    put(ARCH, box(0.96, 2.6, 0.08), VEL, [x, 5.0, z + fz * 0.08]);
    put(ARCH, box(0.08, 2.6, 0.1), GOLD, [x - 0.48, 5.0, z + fz * 0.08]);
    put(ARCH, box(0.08, 2.6, 0.1), GOLD, [x + 0.48, 5.0, z + fz * 0.08]);
    [-1, 1].forEach((h) => put(ARCH, box(0.7, 0.08, 0.08), VEL, [x + h * 0.24, 3.55, z + fz * 0.08], [0, 0, h * 0.6]));
    put(ARCH, box(0.3, 0.3, 0.08), VEL, [x, 3.6, z + fz * 0.08], [0, 0, 0.785]);
    spike(ARCH, [x, 3.6, z + fz * 0.1], [0, -1, 0], 0.4, 0.12, GOLD, 4); // gold tassel
    // gold crown emblem on the banner
    put(ARCH, box(0.5, 0.18, 0.06), GOLD, [x, 4.8, z + fz * 0.13]);
    [-0.2, 0, 0.2].forEach((dx, k) => spike(ARCH, [x + dx, 4.88, z + fz * 0.13], [0, 1, 0], k === 1 ? 0.36 : 0.26, 0.07, GOLD, 4));
    put(ARCH, ball(0.07, 0), RUBY, [x, 5.28, z + fz * 0.14]);
  });
  // flaming gold urn on the corner of the entablature
  put(ARCH, oct(0.38, 0.5, 0.2), GOLD2, [x, 9.6, 0]);
  put(ARCH, blob(0.42, 0.34, 0.42, 1), GOLD, [x, 9.95, 0]);
  put(ARCH, oct(0.4, 0.28, 0.14), GOLD2, [x, 10.27, 0]);
  put(ARCH, blob(0.24, 0.4, 0.24, 0), FLAME, [x, 10.47, 0]);
  put(ARCH, blob(0.12, 0.24, 0.12, 0), STAR, [x, 10.55, 0]);
});
// spandrels: purple wall filling between the arch curve and the entablature, edged in gold
for (let i = 0; i < 14; i++) {
  const x0 = -5.0 + i * (10 / 14), x1 = x0 + 10 / 14, xm = (x0 + x1) / 2;
  const yb = Math.max(arcY(x0), arcY(x1)) + 0.38; // just above the voussoirs
  put(ARCH, box(x1 - x0 + 0.02, TOP - yb, 1.7), PUR, [24 + xm, (yb + TOP) / 2, 0]);
}
[-1, 1].forEach((sd) => put(ARCH, box(1.8, TOP - 7.08, 1.75), PUR2, [24 + sd * 5.8, (7.08 + TOP) / 2, 0])); // wall over the capitals
// the archivolt: gold voussoirs along the curve, jewelled keystone in the middle
const NV = 13;
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AX, Math.sin(t0) * AH], p1 = [Math.cos(t1) * AX, Math.sin(t1) * AH];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang); // outward
  const cx = (p0[0] + p1[0]) / 2 + nx * 0.2, cy = AY + (p0[1] + p1[1]) / 2 + ny * 0.2;
  if (i === (NV - 1) / 2) continue;
  put(ARCH, box(len + 0.04, 0.36, 1.9), i % 2 ? GOLD2 : GOLD, [24 + cx, cy + 0.02, 0], [0, 0, ang]);
  // a glowing amethyst line tracing the arch's inner edge (front + back)
  [-1, 1].forEach((fz) => put(ARCH, box(len, 0.08, 0.06), AMETH, [24 + (p0[0] + p1[0]) / 2 + nx * 0.07, AY + (p0[1] + p1[1]) / 2 + ny * 0.07, fz * 0.97], [0, 0, ang]));
}
// keystone
// big jewelled keystone: hangs down into the curve (still well above the opening) and up through the frieze
{ const k = new T.CylinderGeometry(0.75, 0.5, 1.7, 4, 1); k.rotateY(Math.PI / 4); k.scale(1, 1, 1.9 / 1.06); put(ARCH, k, GOLD, [24, 8.5, 0]); }
put(ARCH, box(1.1, 0.16, 2.04), GOLD2, [24, 9.32, 0]);
// (owner: "overlapping" - a purple bar poked out through the tapered keystone's faces: now a flat purple inset
// sitting ON each face, the ruby in front of it)
[-1, 1].forEach((fz) => {
  put(ARCH, box(0.46, 0.8, 0.06), PUR2, [24, 8.45, fz * 0.95]);
  gem(ARCH, [24, 8.45, fz * 1.02], 0.24, RUBY, [0, 0, fz]);
});
spike(ARCH, [24, 7.66, 0], [0, -1, 0], 0.3, 0.18, GOLD2, 4);
// big sapphires in gold bezels on the wall over each column
[-1, 1].forEach((sd) => [-1, 1].forEach((fz) => gem(ARCH, [24 + sd * 5.8, 7.85, fz * 0.84], 0.3, SAPH, [0, 0, fz])));
// entablature: gold architrave, purple frieze hung with velvet festoons + tassels, gold cornice
put(ARCH, box(13.8, 0.3, 2.0), GOLD2, [24, TOP + 0.15, 0]);
put(ARCH, box(13.6, 0.5, 1.8), PUR2, [24, TOP + 0.55, 0]);
put(ARCH, box(14.2, 0.26, 2.16), GOLD, [24, TOP + 0.93, 0]);
const FX = [-6.5, -4.7, -2.9, -1.1, 1.1, 2.9, 4.7, 6.5];
[-1, 1].forEach((fz) => {
  const z = fz * 0.95;
  FX.forEach((x, i) => {
    put(ARCH, ball(0.14, 0), i % 2 ? RUBY : EMER, [24 + x, TOP + 0.66, z]);
    if (i === FX.length - 1 || i === 3) return;
    const b = FX[i + 1], m = (x + b) / 2;
    swag(ARCH, curvePts([[24 + x + 0.1, TOP + 0.66, z], [24 + m, TOP + 0.3, z], [24 + b - 0.1, TOP + 0.66, z]], 6), 0.085, i % 2 ? VEL2 : VEL);
    spike(ARCH, [24 + m, TOP + 0.26, z], [0, -1, 0], 0.26, 0.08, GOLD, 4);
  });
});
// the grand crown on top with a glowing star
put(ARCH, box(2.6, 0.2, 1.7), GOLD2, [24, TOP + 1.16, 0]);
crown(ARCH, [24, TOP + 1.26, 0], 0.88, 1.15, 9, [RUBY, SAPH, EMER, AMETH], true, 1.45);
[-1, 1].forEach((fz) => gem(ARCH, [24, TOP + 1.45, fz * 0.86], 0.17, fz < 0 ? RUBY : EMER, [0, 0, fz]));
// a gold SUNBURST fanning out behind the crown, rays tipped with glowing glints
for (let i = 1; i <= 7; i++) {
  const t = i / 8 * Math.PI, c = Math.cos(t), sn = Math.sin(t);
  const L = 1 / Math.sqrt((c / 3.6) * (c / 3.6) + (sn / 1.32) * (sn / 1.32));
  const len = L * (i % 2 ? 1 : 0.8);
  const ang = t - Math.PI / 2;
  put(ARCH, box(i % 2 ? 0.42 : 0.28, len, 0.16), i % 2 ? GOLD : GOLD2, [24 + c * len / 2, TOP + 1.2 + sn * len / 2, -0.25], [0, 0, ang]);
  put(ARCH, ball(i % 2 ? 0.2 : 0.14, 0), i % 2 ? STAR : AMETH, [24 + c * len, TOP + 1.2 + sn * len, -0.25]);
}

// ---------- PILLAR (corner gold obelisk, x = 40) ----------
const PIL = joint('Pillar', [40, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
put(PIL, box(2.5, 0.3, 2.5), GOLD2, [40, 0.15, 0]);
put(PIL, box(2.2, 1.0, 2.2), PUR, [40, 0.8, 0]);
put(PIL, box(2.34, 0.18, 2.34), GOLD, [40, 1.39, 0]);
[[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(([a, b], k) => gem(PIL, [40 + a * 1.1, 0.8, b * 1.1], 0.2, k < 2 ? RUBY : SAPH, [a, 0, b]));
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(PIL, ball(0.17, 1), GOLD, [40 + a * 0.98, 1.62, b * 0.98]));
put(PIL, box(1.6, 0.3, 1.6), GOLD2, [40, 1.63, 0]);
// the obelisk: tapered gold shaft with purple inlay panels + a gold pyramidion
put(PIL, new T.CylinderGeometry(0.62, 0.95, 4.6, 4), GOLD, [40, 4.08, 0], [0, Math.PI / 4, 0]);
[[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(([a, b]) => {
  const g = box(Math.abs(a) ? 0.06 : 0.5, 3.4, Math.abs(b) ? 0.06 : 0.5);
  put(PIL, g, PUR2, [40 + a * 0.585, 4.0, b * 0.585], [-b * 0.051, 0, a * 0.051]);
  put(PIL, ball(0.13, 0), [AMETH, EMER, RUBY, SAPH][Math.abs(a) * 2 + (a + b > 0 ? 1 : 0)], [40 + a * 0.55, 5.95, b * 0.55]);
});
put(PIL, new T.CylinderGeometry(0.72, 0.72, 0.16, 4), GOLD2, [40, 6.43, 0], [0, Math.PI / 4, 0]);
put(PIL, new T.ConeGeometry(0.62, 0.7, 4), GOLD, [40, 6.86, 0], [0, Math.PI / 4, 0]);
// the star in its gold ring
star(PIL, [40, 7.6, 0], 0.62, STAR);
put(PIL, new T.TorusGeometry(0.9, 0.06, 4, 18), GOLD, [40, 7.6, 0], [0.5, 0, 0.3]);

fx('Arch', [24, 10.6, 0], 'glitter', { color: 0xffe07a, color2: 0xff9ae0, rate: 9, light: 6 });
fx('Pillar', [40, 7.6, 0], 'stars', { color: 0xfff3b0, color2: 0xd9a0ff, rate: 6, light: 6 });
// ==== MODEL END
