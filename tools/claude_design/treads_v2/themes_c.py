"""Treadmill levels 27-38, block-built (make_treads.py) - the ENDGAME machines, each crazier than Divine (26). Same
frame + hooks as themes_a/b. Over the belt (|x| < 2.4, z > -4.4) everything stays above y 8.4; these may reach
x +-13.5 and y ~23. EXTRA (below) is prepended to every body: ring3 (tilted rings), beam/path, gball, gem3, disc, zig."""

EXTRA = r"""
// ---- themes_c helpers (levels 27-38) ----
const OUT = (x, y, z, r) => { r = r || 0; return !(Math.abs(x) < 2.4 + r && y < 8.4 + r && z > -4.4 - r); }; // true = clear of the belt
const QE = (e) => new T.Quaternion().setFromEuler(new T.Euler(e[0] || 0, e[1] || 0, e[2] || 0, 'XYZ'));
const EU = (q) => { const e = new T.Euler().setFromQuaternion(q, 'XYZ'); return [e.x, e.y, e.z]; };
const blk = (m, glow, sx, sy, sz, p, r) => (glow ? put(gl(m), box(sx, sy, sz), G(m), p, r) : put(root, box(sx, sy, sz), m, p, r));
// a ring of blocks round (cx,cy,cz) in the XY plane turned by euler e ([PI/2,0,0] = flat); th = radial, d = through the plane
const ring3 = (cx, cy, cz, R, n, th, d, m, glow, e, a0, a1) => {
  e = e || [0, 0, 0]; a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? 2 * PI : a1;
  const full = Math.abs(a1 - a0 - 2 * PI) < 1e-6, q = QE(e), L = Math.abs(a1 - a0) * R / n + 0.1;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (full ? i / n : i / Math.max(1, n - 1));
    const v = new T.Vector3(Math.sin(a) * R, Math.cos(a) * R, 0).applyQuaternion(q), p = [cx + v.x, cy + v.y, cz + v.z];
    if (!OUT(p[0], p[1], p[2], L / 2)) continue;
    blk(m, glow, L, th, d, p, EU(q.clone().multiply(QE([0, 0, -a]))));
  }
};
const ringPt = (c, R, a, e) => { const v = new T.Vector3(Math.sin(a) * R, Math.cos(a) * R, 0).applyQuaternion(QE(e)); return [c[0] + v.x, c[1] + v.y, c[2] + v.z]; };
// a block from point a to point b (w across, d deep)
const beam = (m, glow, a, b, w, d, ext) => {
  ext = ext || 0;
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / L, dy / L, dz / L));
  return blk(m, glow, w, L + ext, d === undefined ? w : d, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], EU(q));
};
const path = (m, glow, pts, w, d) => { for (let i = 0; i + 1 < pts.length; i++) beam(m, glow, pts[i], pts[i + 1], w, d, w * 0.6); };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const gball = (h1, h2, x, y, z, r, n) => { n = n || 7; for (let i = 0; i < n; i++) { const yy = -1 + (i + 0.5) / n * 2, w = Math.sqrt(Math.max(1 - yy * yy, 0.08)) * r, h = r * 2 / n + 0.02, hx = (i % 3 === 1) ? h2 : h1; GB(hx, x - w, x + w, y + yy * r - h / 2, y + yy * r + h / 2, z - w * 0.62, z + w * 0.62); GB(hx, x - w * 0.62, x + w * 0.62, y + yy * r - h / 2, y + yy * r + h / 2, z - w, z + w); } };
// a stepped DIAMOND: r = half width, h = full height
const gem3 = (m, glow, x, y, z, r, h, n) => { n = n || 4; const lh = h / (2 * n + 1); for (let i = -n; i <= n; i++) { const w = r * (1 - Math.abs(i) / (n + 1)) * 2; blk(m, glow, w, lh + 0.02, w, [x, y + i * lh, z], [0, PI / 4, 0]); } };
// a filled DISC in the XY plane (horizontal slabs), d deep
const disc = (m, x, y, z, R, d, n) => { n = n || 12; for (let i = 0; i < n; i++) { const yy = -R + (i + 0.5) * (2 * R / n), w = Math.sqrt(Math.max(R * R - yy * yy, 0.01)); B(m, x - w, x + w, y + yy - R / n - 0.01, y + yy + R / n + 0.01, z - d / 2, z + d / 2); } };
// a lightning bolt zig-zag from a to b
const zig = (hex, a, b, n, amp, w) => { const pts = []; for (let i = 0; i <= n; i++) { const p = lerp3(a, b, i / n), k = (i === 0 || i === n) ? 0 : (i % 2 ? amp : -amp); pts.push([p[0] + k, p[1], p[2] + k * 0.5]); } path(hex, true, pts, w || 0.22); };
"""

THEMES = {}

# 27 CELESTIAL FORGE: a star-smith's forge - iron + brass, a giant ANVIL with a star-metal blade, two raised FORGE
# HAMMERS, side furnaces, crucibles pouring molten metal, and a newborn STAR held in brass armillary rings
THEMES[27] = ("Celestial Forge", "#ff8a2a", "#140c0a", "[22,14,25]", r"""
const IRON = S(0x2b2d36), IRON2 = S(0x41444f), IRON3 = S(0x1c1d24), STEEL = S(0xa0a6bc), STEEL2 = S(0x6a7088), BRASS = S(0xe0a83a), BRASS2 = S(0xa8742a), BRICK = S(0x6a3a30), BRICK2 = S(0x8a4a38);
const DECK = IRON3, DECK2 = BRASS2, ROLL = STEEL, ROLL2 = IRON3, BASE = IRON3, BODY = IRON, BODY2 = IRON3, CAP = IRON2,
  TRIM = BRASS, BAR = STEEL, BAR2 = IRON3, GRIP = IRON2, TOW = IRON, TOW2 = IRON3, HOUS = IRON3, FRAME_M = BRASS;
const MOL = 0xff6a1a, HOT = 0xffc23a, STAR = 0x6ae8ff, WHI = 0xfff6e0;
H.podDeco = (sd) => {
  GB(MOL, sd * 4.04, sd * 4.1, 0.56, 0.72, -4.2, 5.4);
  for (let z = -3.8; z <= 5.0; z += 1.1) B(BRASS, sd * 4.0, sd * 4.14, 0.88, 1.08, z - 0.12, z + 0.12);
  // star-metal INGOTS stacked on the pod
  [[0.6, 0, STAR], [1.8, 0, HOT], [3.0, 0, STAR], [1.2, 1, WHI], [2.4, 1, STAR], [1.8, 2, HOT]].forEach(([z, k, hx]) => GB(hx, sd * 2.95, sd * 3.75, 1.46 + k * 0.36, 1.78 + k * 0.36, z - 0.5, z + 0.5));
  // a brick FURNACE on the pod's flank, its mouth glowing, a chimney with a flame
  B(BRICK, sd * 4.1, sd * 5.9, 0, 2.6, -3.6, -0.6);
  [0.9, 1.8].forEach((y) => B(BRICK2, sd * 4.08, sd * 5.94, y, y + 0.14, -3.64, -0.56));
  B(IRON2, sd * 4.05, sd * 6.05, 2.6, 2.9, -3.75, -0.45);
  B(IRON3, sd * 5.86, sd * 5.96, 0.3, 1.9, -2.9, -1.3);
  GB(MOL, sd * 5.9, sd * 6.0, 0.45, 1.75, -2.75, -1.45); GB(HOT, sd * 5.96, sd * 6.04, 0.6, 1.2, -2.4, -1.8);
  B(IRON2, sd * 5.0 - 0.32, sd * 5.0 + 0.32, 2.9, 4.6, -1.5, -0.86);
  flame(MOL, HOT, sd * 5.0, 4.6, -1.18, 0.8);
};
H.towerTop = (sd, x, y, z) => { B(BRASS2, x - 0.75, x + 0.75, y, y + 0.3, z - 0.75, z + 0.75); B(IRON2, x - 0.5, x + 0.5, y + 0.3, y + 0.9, z - 0.5, z + 0.5); GC(STAR, 0.5, 0.5, 0.5, [x, y + 1.2, z], DIA); };
H.crest = () => { // the GIANT ANVIL, a star-metal blade glowing on it
  B(IRON2, -2.0, 2.0, 8.0, 8.7, -6.7, -5.2);
  B(IRON, -1.2, 1.2, 8.7, 9.7, -6.4, -5.5);
  B(STEEL2, -3.2, 2.6, 9.7, 10.7, -6.7, -5.2);
  B(STEEL, -3.2, 2.6, 10.7, 10.85, -6.7, -5.2);
  C(STEEL2, 1.3, 0.9, 1.2, [3.2, 10.3, -5.95]); C(STEEL2, 0.8, 0.6, 0.8, [4.1, 10.45, -5.95]); C(STEEL2, 0.5, 0.35, 0.5, [4.6, 10.6, -5.95]); // horn
  B(STEEL2, -3.9, -3.2, 10.1, 10.7, -6.4, -5.5);
  GB(HOT, -2.4, 1.8, 10.85, 11.1, -6.15, -5.75); GB(WHI, -2.0, 1.4, 11.1, 11.22, -6.05, -5.85); B(BRASS2, 1.8, 2.8, 10.85, 11.2, -6.12, -5.78);
};
H.big = () => {
  SIDES.forEach((sd) => {
    // a giant FORGE HAMMER, raised over the anvil on an iron post beside each tower
    B(IRON3, sd * 4.45, sd * 6.0, 0, 0.5, -6.85, -5.05);
    B(IRON2, sd * 4.75, sd * 5.65, 0.5, 9.0, -6.4, -5.5);
    [2.6, 5.6].forEach((y) => B(BRASS, sd * 4.7, sd * 5.7, y, y + 0.24, -6.45, -5.45));
    B(BRASS2, sd * 4.6, sd * 5.8, 9.0, 9.8, -6.55, -5.35);
    const a0 = [sd * 5.2, 9.4, -5.95], a1 = [sd * 7.5, 15.4, -5.95], ph = Math.atan2(2.3, 6.0);
    beam(STEEL2, false, a0, a1, 0.55, 0.55);
    [0.3, 0.6].forEach((t) => beam(BRASS, false, lerp3(a0, a1, t - 0.03), lerp3(a0, a1, t + 0.03), 0.7, 0.7));
    const hc = [a1[0] + sd * Math.sin(ph) * 0.9, a1[1] + Math.cos(ph) * 0.9, -5.95], rz = -sd * ph, ux = Math.cos(ph), uy = -sd * Math.sin(ph);
    blk(IRON2, false, 4.0, 2.0, 2.0, hc, [0, 0, rz]); blk(BRASS2, false, 4.1, 0.3, 2.1, hc, [0, 0, rz]);
    [-1, 1].forEach((k) => { blk(BRASS, false, 0.3, 2.2, 2.2, [hc[0] + k * ux * 1.3, hc[1] + k * uy * 1.3, hc[2]], [0, 0, rz]); blk(STAR, true, 0.16, 1.5, 1.5, [hc[0] + k * ux * 2.06, hc[1] + k * uy * 2.06, hc[2]], [0, 0, rz]); });
    // a CRUCIBLE on a gantry at the back corner, tipped, pouring a molten stream into a trough
    B(IRON3, sd * 4.3, sd * 6.7, 0, 0.5, 3.3, 6.3);
    B(IRON2, sd * 4.3, sd * 6.7, 0.5, 0.95, 3.3, 3.6); B(IRON2, sd * 4.3, sd * 6.7, 0.5, 0.95, 6.0, 6.3);
    B(IRON2, sd * 4.3, sd * 4.6, 0.5, 0.95, 3.6, 6.0); B(IRON2, sd * 6.4, sd * 6.7, 0.5, 0.95, 3.6, 6.0);
    GB(MOL, sd * 4.6, sd * 6.4, 0.5, 0.82, 3.6, 6.0);
    B(IRON3, sd * 6.6, sd * 7.8, 0, 0.5, 4.2, 5.4); B(IRON2, sd * 6.8, sd * 7.6, 0.5, 8.3, 4.4, 5.2);
    B(IRON2, sd * 5.4, sd * 7.6, 7.8, 8.3, 4.5, 5.1); B(STEEL2, sd * 5.8, sd * 6.0, 7.0, 7.8, 4.7, 4.9);
    const cc = [sd * 5.9, 6.4, 4.8], nx = -sd * Math.sin(0.5), ny = Math.cos(0.5);
    blk(BRICK2, false, 1.5, 1.3, 1.5, cc, [0, 0, sd * 0.5]);
    blk(MOL, true, 1.2, 0.1, 1.2, [cc[0] + nx * 0.62, cc[1] + ny * 0.62, cc[2]], [0, 0, sd * 0.5]);
    GB(HOT, sd * 4.8, sd * 5.1, 0.8, 6.7, 4.65, 4.95);
  });
  // a newborn STAR floating over the anvil in brass armillary rings, a beam of star-light holding it up
  const sc = [0, 15.6, -5.95];
  gball(HOT, WHI, sc[0], sc[1], sc[2], 1.55, 9);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + PI / 8, L = i % 2 ? 0.8 : 1.4; GC(MOL, 0.34, L, 0.34, [Math.sin(a) * (1.55 + L / 2), sc[1] + Math.cos(a) * (1.55 + L / 2), sc[2]], [0, 0, -a]); }
  ring3(sc[0], sc[1], sc[2], 3.0, 26, 0.3, 0.38, BRASS, false, [0.5, 0, 0]);
  ring3(sc[0], sc[1], sc[2], 3.5, 30, 0.26, 0.34, BRASS2, false, [PI / 2, 0, 0.6]);
  ring3(sc[0], sc[1], sc[2], 4.0, 34, 0.16, 0.16, STAR, true, [0.25, 1.15, 0]);
  GB(STAR, -0.1, 0.1, 11.22, 14.2, -6.05, -5.85);
};
H.back = () => SIDES.forEach((sd) => torch(sd * 3.5, 0, 6.5, IRON2, MOL, HOT));
H.fx = () => { fx('body', [0, 11.3, -5.95], 'sparks', { color: 0xffc23a, color2: 0xffffff, rate: 12 }); fx('body', [0, 15.2, -5.95], 'embers', { color: 0xff6a1a, color2: 0xffc23a, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 5.0, 5.6, -1.18], 'smoke', { rate: 4 })); };
""")
# 28 DRAGON ENGINE: a mechanical dragon - steel + jade armour + gold, a segmented NECK rearing over the console with a
# furnace-mouthed HEAD, piston WINGS with glowing energy membranes, a curled tail and a green exhaust
THEMES[28] = ("Dragon Engine", "#7aff4a", "#0a1410", "[22,14,26]", r"""
const STL = S(0x5d6474), STL2 = S(0x3c414e), STL3 = S(0x262a33), JADE = S(0x1f9070), JADE2 = S(0x136650), JADE3 = S(0x2ab890), GOLD = S(0xe8b440), GOLD2 = S(0xb08020), CHR = S(0xc4ccdc);
const DECK = STL3, DECK2 = GOLD2, ROLL = CHR, ROLL2 = STL3, BASE = STL3, BODY = JADE2, BODY2 = STL3, CAP = STL,
  TRIM = GOLD, BAR = CHR, BAR2 = STL3, GRIP = STL2, TOW = JADE2, TOW2 = STL3, HOUS = STL3, FRAME_M = GOLD;
const GRN = 0x7aff4a, TEAL = 0x3affd8, EYE = 0xffa22a, WHT = 0xffffff;
H.podDeco = (sd) => {
  for (let i = 0; i < 10; i++) { const z = -4.1 + i * 0.95; B(i % 2 ? JADE : JADE3, sd * 4.0, sd * 4.13, 0.45 + (i % 2) * 0.1, 1.2, z, z + 0.85); } // armour scales
  GB(GRN, sd * 2.5, sd * 2.56, 1.46, 1.52, -4.3, 5.6);
  [0.6, 2.4, 4.2].forEach((z) => { B(STL2, sd * 3.25 - 0.32, sd * 3.25 + 0.32, 1.46, 2.0, z - 0.32, z + 0.32); B(CHR, sd * 3.25 - 0.13, sd * 3.25 + 0.13, 2.0, 3.0, z - 0.13, z + 0.13); B(GOLD, sd * 3.25 - 0.36, sd * 3.25 + 0.36, 3.0, 3.25, z - 0.36, z + 0.36); GB(GRN, sd * 3.25 - 0.36, sd * 3.25 + 0.36, 1.6, 1.7, z - 0.36, z + 0.36); }); // pistons
};
H.towerTop = (sd, x, y, z) => { B(STL2, x - 0.8, x + 0.8, y, y + 0.6, z - 0.8, z + 0.8); GB(GRN, x - 0.84, x + 0.84, y + 0.24, y + 0.34, z - 0.84, z + 0.84); };
H.crest = () => {
  // the NECK: armoured vertebrae from a socket behind the console, rearing up and over it
  B(STL3, -1.8, 1.8, 0, 1.0, -8.3, -6.9); B(STL2, -1.5, 1.5, 1.0, 8.4, -8.0, -6.9);
  [3.0, 5.6].forEach((y) => B(GOLD, -1.56, 1.56, y, y + 0.24, -8.06, -6.88));
  const pts = curvePts([[0, 8.0, -7.45], [0, 11.2, -8.4], [0, 14.4, -7.6], [0, 16.1, -5.4], [0, 16.4, -3.9]], 10);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], m = lerp3(a, b, 0.5), dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz), n = [0, dz / L, -dy / L];
    beam(STL2, false, a, b, 1.3, 1.3, 0.3); beam(JADE, false, lerp3(a, b, 0.15), lerp3(a, b, 0.85), 1.65, 1.0);
    C(GOLD, 0.25, 0.8, 0.8, [0, m[1] + n[1] * 0.75, m[2] + n[2] * 0.75], [PI / 4, 0, 0]);
    [-1, 1].forEach((s) => GC(GRN, 0.1, 0.36, 0.36, [s * 0.85, m[1], m[2]]));
  }
  // the HEAD: a steel skull, jade plates, a dropped jaw with a furnace inside, amber eyes, chrome horns
  const hy = 16.35, hz = -3.6;
  B(STL, -1.2, 1.2, hy - 0.8, hy + 0.9, hz - 1.0, hz + 1.6);
  B(JADE, -1.3, 1.3, hy + 0.5, hy + 1.1, hz - 1.1, hz + 1.2);
  B(STL2, -0.85, 0.85, hy - 0.5, hy + 0.4, hz + 1.6, hz + 3.6);
  B(JADE3, -0.9, 0.9, hy + 0.4, hy + 0.62, hz + 1.5, hz + 3.3);
  B(STL3, -0.8, 0.8, hy - 1.3, hy - 0.88, hz + 0.5, hz + 3.4);
  GB(GRN, -0.62, 0.62, hy - 0.88, hy - 0.5, hz + 0.9, hz + 3.3);
  for (let z = hz + 1.5; z < hz + 3.4; z += 0.5) [-1, 1].forEach((s) => { B(CHR, s * 0.7 - 0.1, s * 0.7 + 0.1, hy - 0.75, hy - 0.5, z - 0.1, z + 0.1); B(CHR, s * 0.7 - 0.1, s * 0.7 + 0.1, hy - 0.88, hy - 0.66, z + 0.15, z + 0.35); });
  [-1, 1].forEach((s) => {
    GB(EYE, s * 1.18, s * 1.26, hy + 0.05, hy + 0.42, hz + 0.6, hz + 1.25);
    GB(TEAL, s * 0.35 - 0.12, s * 0.35 + 0.12, hy + 0.1, hy + 0.3, hz + 3.58, hz + 3.66);
    beam(CHR, false, [s * 0.8, hy + 0.9, hz - 0.5], [s * 1.7, hy + 2.3, hz - 2.4], 0.42, 0.42); beam(GOLD, false, [s * 1.7, hy + 2.3, hz - 2.4], [s * 1.9, hy + 2.6, hz - 3.2], 0.3, 0.3);
    B(JADE2, s * 1.2, s * 1.45, hy - 0.6, hy + 0.5, hz - 0.8, hz + 0.6); // cheek plates
  });
};
H.big = () => {
  SIDES.forEach((sd) => {
    // a PISTON WING: steel arm + finger struts, ribbed energy membranes between them
    B(STL2, sd * 3.3, sd * 4.9, 8.3, 10.2, -6.6, -5.0); C(GOLD, 1.1, 1.1, 1.1, [sd * 4.6, 9.6, -5.8], DIA);
    const sh = [sd * 4.6, 9.6, -5.9], wr = [sd * 7.2, 14.2, -6.5];
    beam(STL, false, sh, wr, 0.75, 0.75, 0.4); beam(CHR, false, [sd * 4.3, 8.6, -5.9], lerp3(sh, wr, 0.7), 0.3, 0.3);
    C(GOLD, 0.9, 0.9, 0.9, wr, DIA);
    const tips = [[sd * 10.6, 16.8, -7.0], [sd * 11.6, 13.0, -7.0], [sd * 11.0, 9.6, -6.8], [sd * 9.2, 6.8, -6.4]];
    tips.forEach((t) => { beam(STL2, false, wr, t, 0.42, 0.42, 0.2); C(GOLD, 0.5, 0.5, 0.5, lerp3(wr, t, 0.5), DIA); beam(GOLD, false, t, lerp3(wr, t, 1.12), 0.3, 0.3); });
    for (let j = 0; j + 1 < tips.length; j++) for (let k = 0, t = 0.2; t < 0.97; t += 0.065, k++) beam(k % 2 ? JADE2 : TEAL, k % 2 === 0, lerp3(wr, tips[j], t), lerp3(wr, tips[j + 1], t), 0.3, 0.12);
  });
  // the TAIL curling round the back-left corner, a glowing blade at its tip
  const tp = curvePts([[0, 0.95, 6.6], [-1.4, 0.95, 8.2], [-3.8, 1.05, 8.8], [-5.8, 1.7, 7.8], [-6.6, 3.2, 6.0], [-6.3, 4.8, 4.4]], 16);
  for (let i = 0; i + 1 < tp.length; i++) { const w = 1.3 - i * 0.055; beam(STL2, false, tp[i], tp[i + 1], w, w, 0.3); if (i % 2 === 0) beam(JADE, false, lerp3(tp[i], tp[i + 1], 0.2), lerp3(tp[i], tp[i + 1], 0.8), w * 1.2, w * 0.7); }
  const tl = tp[tp.length - 1]; GC(GRN, 0.8, 0.8, 0.8, [tl[0], tl[1] + 0.3, tl[2]], DIA); GC(TEAL, 0.3, 1.2, 0.3, [tl[0], tl[1] + 1.1, tl[2]]);
  // the EXHAUST at the back-right
  B(STL2, 2.9, 4.1, 0, 1.2, 6.0, 7.1); beam(CHR, false, [3.5, 1.0, 6.55], [3.9, 3.4, 7.8], 0.7, 0.7); B(GOLD, 3.4, 4.4, 3.3, 3.55, 7.3, 8.3);
  flame(GRN, TEAL, 3.9, 3.55, 7.8, 1.0);
};
H.fx = () => { fx('body', [0, 15.5, -1.0], 'flame', { color: 0x7aff4a, color2: 0x3affd8, rate: 12 }); fx('body', [3.9, 4.2, 7.8], 'smoke', { rate: 5 }); SIDES.forEach((sd) => fx('body', [sd * 9.5, 12.0, -6.8], 'sparks', { color: 0x3affd8, color2: 0xffffff, rate: 6 })); };
""")

# 29 TIME MACHINE: brass + teal clockwork - a GIANT CLOCK behind the console, an HOURGLASS in gyro rings on top, meshing
# gears on the pods and behind the clock, two tilted orbit rings, and a TIME-VORTEX gate over the back of the belt
THEMES[29] = ("Time Machine", "#5af0ff", "#0a1a20", "[22,14,26]", r"""
const BR = S(0xd6a44a), BR2 = S(0xa87a30), BR3 = S(0xf2d080), TEAL = S(0x1f5a6a), TEAL2 = S(0x143f4c), DARK = S(0x1a1f2a), IVY = S(0xf2ead4);
const DECK = TEAL2, DECK2 = BR2, ROLL = BR, ROLL2 = BR2, BASE = BR2, BODY = TEAL, BODY2 = TEAL2, CAP = BR,
  TRIM = BR3, BAR = BR, BAR2 = BR2, GRIP = DARK, TOW = TEAL, TOW2 = TEAL2, HOUS = DARK, FRAME_M = BR;
const CY = 0x5af0ff, AMB = 0xffb43a, VI = 0xb07aff, WHI = 0xffffff;
const gear = (cx, cy, cz, R, nt, M1, M2, e, hubHex) => { // a toothed gear in the XY plane turned by e
  e = e || [0, 0, 0]; const q = QE(e);
  ring3(cx, cy, cz, R, Math.max(12, Math.round(R * 8)), 0.5, 0.4, M1, false, e);
  for (let i = 0; i < nt; i++) { const a = (i + 0.5) / nt * 2 * PI, v = new T.Vector3(Math.sin(a) * (R + 0.4), Math.cos(a) * (R + 0.4), 0).applyQuaternion(q); blk(M1, false, 0.44, 0.5, 0.36, [cx + v.x, cy + v.y, cz + v.z], EU(q.clone().multiply(QE([0, 0, -a])))); }
  for (let k = 0; k < 3; k++) blk(M2, false, 0.3, R * 2, 0.3, [cx, cy, cz], EU(q.clone().multiply(QE([0, 0, k * PI / 3]))));
  const hs = Math.max(R * 0.45, 0.8); blk(M2, false, hs, hs, 0.55, [cx, cy, cz], EU(q));
  if (hubHex) blk(hubHex, true, hs * 0.5, hs * 0.5, 0.62, [cx, cy, cz], EU(q.clone().multiply(QE([0, 0, PI / 4]))));
};
H.podDeco = (sd) => {
  gear(sd * 4.45, 2.75, 1.6, 2.0, 16, BR, BR2, [0, PI / 2, 0], AMB);
  gear(sd * 4.85, 2.0, -2.5, 1.2, 10, BR2, BR, [0, PI / 2, 0], CY);
  B(DARK, sd * 4.05, sd * 4.75, 2.5, 3.0, 1.35, 1.85); B(DARK, sd * 4.05, sd * 5.15, 1.75, 2.25, -2.75, -2.25);
  [0.8, 2.6, 4.4].forEach((z, i) => { const x = sd * 3.3; B(BR2, x - 0.45, x + 0.45, 1.46, 1.7, z - 0.45, z + 0.45); GB(i === 1 ? AMB : CY, x - 0.28, x + 0.28, 1.7, 2.9, z - 0.28, z + 0.28); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => B(BR, x + a * 0.33 - 0.05, x + a * 0.33 + 0.05, 1.7, 2.9, z + b * 0.33 - 0.05, z + b * 0.33 + 0.05)); B(BR2, x - 0.45, x + 0.45, 2.9, 3.1, z - 0.45, z + 0.45); B(BR3, x - 0.15, x + 0.15, 3.1, 3.35, z - 0.15, z + 0.15); }); // time vials
};
H.towerTop = (sd, x, y, z) => lantern(x, y, z, BR2, AMB);
const CK = [0, 11.2, -7.6], CR = 4.2;
H.crest = () => {
  // the GIANT CLOCK on a pedestal behind the console: face, two brass rims, hour marks, hands
  B(TEAL2, -1.4, 1.4, 0, 7.6, -8.3, -7.0); [2.4, 5.0].forEach((y) => B(BR, -1.46, 1.46, y, y + 0.24, -8.36, -6.94));
  disc(IVY, CK[0], CK[1], CK[2], CR, 0.3, 14);
  ring3(CK[0], CK[1], CK[2], CR + 0.3, 40, 0.6, 0.55, BR, false);
  ring3(CK[0], CK[1], CK[2], CR + 0.85, 46, 0.4, 0.42, BR2, false);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, r = CR - 0.55, big = i % 3 === 0; blk(big ? CY : DARK, big, big ? 0.36 : 0.24, big ? 0.9 : 0.6, 0.12, [Math.sin(a) * r, CK[1] + Math.cos(a) * r, CK[2] + 0.2], [0, 0, -a]); }
  const hand = (a, L, w, m, glow, dz) => blk(m, glow, w, L, 0.12, [Math.sin(a) * L * 0.42, CK[1] + Math.cos(a) * L * 0.42, CK[2] + dz], [0, 0, -a]);
  hand(-PI / 3, 2.5, 0.42, DARK, false, 0.24); hand(PI / 3, 3.6, 0.3, DARK, false, 0.38); hand(PI * 0.88, 3.3, 0.12, AMB, true, 0.5);
  blk(BR3, false, 0.75, 0.75, 0.4, [0, CK[1], CK[2] + 0.55], [0, 0, PI / 4]); GC(AMB, 0.3, 0.3, 0.3, [0, CK[1], CK[2] + 0.78], DIA);
  // the HOURGLASS on the clock's crown, in two gyro rings
  const hy = CK[1] + CR + 0.95, hz = CK[2];
  B(BR2, -0.6, 0.6, hy - 0.3, hy, hz - 0.6, hz + 0.6);
  B(BR, -1.0, 1.0, hy, hy + 0.3, hz - 1.0, hz + 1.0);
  [0.75, 0.62, 0.48, 0.32, 0.18, 0.32, 0.48, 0.62, 0.75].forEach((w, i) => GB(i < 3 ? AMB : CY, -w, w, hy + 0.3 + i * 0.32, hy + 0.62 + i * 0.32, hz - w, hz + w));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => B(BR2, a * 0.85 - 0.1, a * 0.85 + 0.1, hy + 0.3, hy + 3.18, hz + b * 0.85 - 0.1, hz + b * 0.85 + 0.1));
  B(BR, -1.0, 1.0, hy + 3.18, hy + 3.48, hz - 1.0, hz + 1.0); GC(WHI, 0.45, 0.45, 0.45, [0, hy + 3.8, hz], DIA);
  ring3(0, hy + 1.74, hz, 1.75, 18, 0.16, 0.2, BR3, false, [0.7, 0, 0]);
  ring3(0, hy + 1.74, hz, 2.05, 20, 0.12, 0.12, VI, true, [PI / 2, 0.8, 0]);
};
H.big = () => {
  // the TIME-VORTEX gate over the back of the belt: three rings, amber ticks, a spiral to a white core
  pylons(TEAL, BR2, BR, 8.6);
  const vc = [0, 13.3, 4.5];
  ring3(vc[0], vc[1], vc[2], 3.9, 32, 0.6, 0.6, BR, false);
  ring3(vc[0], vc[1], vc[2], 3.15, 26, 0.45, 0.45, TEAL2, false);
  ring3(vc[0], vc[1], vc[2], 2.5, 22, 0.22, 0.3, VI, true);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; GC(AMB, 0.34, 0.34, 0.34, [Math.sin(a) * 4.35, vc[1] + Math.cos(a) * 4.35, vc[2]], DIA); }
  for (let i = 0; i < 26; i++) { const t = i / 26, a = t * 4 * PI, r = 0.35 + t * 1.8, s = 0.34 - t * 0.12; GC(t < 0.3 ? WHI : CY, s, s, 0.2, [Math.sin(a) * r, vc[1] + Math.cos(a) * r, vc[2]], [0, 0, -a]); }
  // clockwork behind the clock + two tilted orbit rings round it
  SIDES.forEach((sd) => {
    gear(sd * 5.5, 8.8, -8.3, 1.8, 14, BR2, BR, [0, 0, 0], CY);
    gear(sd * 6.4, 13.4, -8.3, 1.3, 10, BR, BR2, [0, 0, 0], AMB);
    B(BR2, 0, sd * 5.5, 8.6, 9.0, -8.6, -8.0);
    beam(BR2, false, [sd * 5.5, 8.8, -8.6], [sd * 6.4, 13.4, -8.6], 0.4, 0.3);
  });
  ring3(CK[0], CK[1], CK[2], 6.6, 50, 0.4, 0.4, BR3, false, [0.35, 0, 0]);
  ring3(CK[0], CK[1], CK[2], 7.1, 54, 0.16, 0.16, VI, true, [0.5, 0.3, 0]);
};
H.back = () => SIDES.forEach((sd) => { B(BR2, sd * 3.0, sd * 4.0, 0, 0.4, 6.0, 7.0); lantern(sd * 3.5, 0.4, 6.5, BR2, CY); });
H.fx = () => { fx('body', [0, 13.3, 4.5], 'stars', { color: 0x5af0ff, color2: 0xb07aff, rate: 10 }); fx('body', [0, 17.5, -7.6], 'glitter', { color: 0xffb43a, color2: 0xffffff, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 4.6, 2.8, 1.6], 'sparks', { color: 0xffb43a, color2: 0xffffff, rate: 4 })); };
""")

# 30 BLACK HOLE CORE: a contained singularity - a BLACK SPHERE ringed by a white photon ring and a blazing tilted
# ACCRETION DISC, fed by a violet gravity-well funnel, gripped by two containment CLAWS, a dashed lensing ring behind
THEMES[30] = ("Black Hole Core", "#9a4aff", "#05040a", "[23,15,27]", r"""
const VD = S(0x0c0a14), VD2 = S(0x1a1626), VD3 = S(0x2c2642), MET = S(0x74749a), MET2 = S(0x4a4a66), ROCK = S(0x3a3448), ROCK2 = S(0x5a5070), ROCK3 = S(0x7a5a4a);
const DECK = VD, DECK2 = MET2, ROLL = MET, ROLL2 = VD, BASE = VD2, BODY = VD2, BODY2 = VD, CAP = VD3,
  TRIM = MET2, BAR = MET, BAR2 = VD, GRIP = VD3, TOW = VD2, TOW2 = VD, HOUS = VD, FRAME_M = MET;
const ORG = 0xff7a1a, YEL = 0xffd84a, VIO = 0x9a4aff, WHI = 0xffffff;
const HC = [0, 14.2, -6.0], DISK = [0.72, 0, 0.18];
H.podDeco = (sd) => {
  GB(VIO, sd * 4.04, sd * 4.11, 0.48, 0.56, -4.2, 5.4);
  for (let z = -3.6; z <= 5.0; z += 1.2) GB(VIO, sd * 4.05, sd * 4.11, 0.56, 1.12, z - 0.05, z + 0.05);
  [1.0, 3.0, 5.0].forEach((z) => { B(MET2, sd * 3.25 - 0.4, sd * 3.25 + 0.4, 1.46, 1.7, z - 0.4, z + 0.4); shard(VIO, sd * 3.25, 1.7, z, 0.9, 0.34, 0); });
};
H.towerTop = (sd, x, y, z) => { B(MET2, x - 0.6, x + 0.6, y, y + 0.4, z - 0.6, z + 0.6); shard(VIO, x, y + 0.4, z, 1.2, 0.42, -sd * 0.15); };
H.crest = () => {
  // the GRAVITY WELL: a funnel of rings off the header, violet light falling into the hole
  for (let k = 0; k < 8; k++) ring3(HC[0], 8.2 + k * 0.48, -5.95, 0.8 + k * 0.3, 10 + k * 2, 0.26, 0.22, k % 2 ? VIO : VD3, k % 2 === 1, [PI / 2, 0, 0]);
  GB(VIO, -0.35, 0.35, 8.0, 12.4, -6.3, -5.6);
  vball(HC[0], HC[1], HC[2], 2.7, VD, VD2, 11); // the BLACK HOLE
  ring3(HC[0], HC[1], HC[2], 3.15, 34, 0.26, 0.3, WHI, true); // its photon ring
  // the ACCRETION DISC
  [[3.65, YEL, 0.6], [4.35, ORG, 0.7], [5.05, YEL, 0.34], [5.65, VD3, 0.75], [6.3, ORG, 0.3]].forEach(([R, m, th], i) => ring3(HC[0], HC[1], HC[2], R, Math.round(R * 6), th, 0.22, m, i !== 3, DISK));
  for (let i = 0; i < 18; i++) { // debris being pulled in
    const a = i / 18 * 2 * PI + 0.2, r = 6.9 + (i % 3) * 0.4, p = ringPt(HC, r, a, DISK), s = 0.45 + (i % 4) * 0.14;
    if (!OUT(p[0], p[1], p[2], s)) continue;
    if (i % 3 === 2) GC(ORG, s * 0.6, s * 0.6, s * 0.6, p, DIA); else C(i % 2 ? ROCK : (i % 4 ? ROCK2 : ROCK3), s, s * 0.8, s, p, [i * 0.7, i * 1.3, i * 0.4]);
  }
};
H.big = () => {
  // a dashed LENSING ring behind (its light bent round the hole)
  for (let k = 0; k < 4; k++) ring3(0, 13.0, -7.4, 7.0, 12, 0.2, 0.2, VIO, true, [0, 0, 0], k * PI / 2 + 0.12, (k + 1) * PI / 2 - 0.12);
  SIDES.forEach((sd) => {
    // a CONTAINMENT CLAW rising behind each tower, its prongs gripping the disc's rim
    const tgt = ringPt(HC, 6.6, sd * PI / 2, DISK), top = [tgt[0] + sd * 1.1, tgt[1] - 1.2, tgt[2]];
    const pts = [[sd * 5.4, 0.5, -7.4], [sd * 6.3, 4.8, -7.6], [sd * 6.3, 9.2, -7.4], top];
    B(VD3, sd * 4.4, sd * 6.4, 0, 0.6, -8.4, -6.4);
    path(MET2, false, pts, 1.0, 1.0);
    [1, 2].forEach((i) => C(MET, 1.3, 1.3, 1.3, pts[i], DIA));
    [0.45, -0.45].forEach((dy) => beam(MET, false, top, [tgt[0] + sd * 0.25, tgt[1] + dy, tgt[2]], 0.42, 0.42, 0.2));
    GC(VIO, 0.7, 0.7, 0.7, [tgt[0] + sd * 0.5, tgt[1], tgt[2]], DIA);
  });
};
H.back = () => SIDES.forEach((sd) => { B(VD2, sd * 3.0, sd * 4.1, 0, 0.5, 6.0, 7.0); sshard(VD3, sd * 3.55, 0.5, 6.5, 2.2, 0.6, 0); GB(VIO, sd * 3.5, sd * 3.6, 0.7, 2.4, 6.78, 6.84); });
H.fx = () => { fx('body', HC, 'aura', { color: 0x9a4aff, color2: 0x0c0a14, rate: 3 }); fx('body', [4.0, 14.6, -5.0], 'embers', { color: 0xff7a1a, color2: 0xffd84a, rate: 12 }); fx('body', [-4.0, 13.8, -7.0], 'embers', { color: 0xffd84a, color2: 0xff7a1a, rate: 10 }); fx('body', [0, 14.2, -3.2], 'sparks', { color: 0xffffff, color2: 0x9a4aff, rate: 6 }); };
""")

# 31 PHOENIX THRONE: crimson + gold + living fire - a tall THRONE behind the console, a PHOENIX perched on it with huge
# flame-tipped WINGS raised, burning tail plumes, and a SUNRISE ARCH of fire feathers over the back of the belt
THEMES[31] = ("Phoenix Throne", "#ff6a1a", "#1c0806", "[23,15,27]", r"""
const CRIM = S(0xb01e2c), CRIM2 = S(0x7a1420), CRIM3 = S(0xe0383c), GOLD = S(0xffc23a), GOLD2 = S(0xd08a1a), GOLD3 = S(0xffe08a), OBS = S(0x2a1418), OBS2 = S(0x441c22), FLM = S(0xf06a24);
const DECK = OBS, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = CRIM, BODY2 = CRIM2, CAP = GOLD,
  TRIM = GOLD2, BAR = GOLD, BAR2 = GOLD2, GRIP = CRIM2, TOW = CRIM, TOW2 = CRIM2, HOUS = OBS, FRAME_M = GOLD;
const FR = 0xff4a1a, OR = 0xff9a2a, YL = 0xffe24a, WH = 0xfff4d0;
H.podDeco = (sd) => {
  for (let i = 0, z = -4.1; z < 5.3; z += 0.6, i++) GB(i % 2 ? FR : OR, sd * 4.04, sd * 4.1, 0.4, 0.75 + (i % 3) * 0.2, z, z + 0.5); // a wave of flames
  B(GOLD, sd * 3.98, sd * 4.12, 1.12, 1.22, -4.3, 5.6);
  torch(sd * 3.25, 1.46, 4.6, GOLD2, OR, YL);
};
H.towerTop = (sd, x, y, z) => { B(GOLD3, x - 0.7, x + 0.7, y, y + 0.3, z - 0.7, z + 0.7); flame(FR, YL, x, y + 0.3, z, 1.2); };
const PY = 15.2, PZ = -7.1;
H.crest = () => {
  // the THRONE: a crimson back framed in gold, a fire emblem, gold steps on top
  B(CRIM2, -3.0, 3.0, 0, 8.0, -7.6, -6.88);
  B(CRIM, -3.4, 3.4, 8.0, 12.8, -7.6, -6.8);
  SIDES.forEach((sd) => B(GOLD, sd * 3.4, sd * 3.9, 0, 13.3, -7.7, -6.72));
  B(GOLD, -3.9, 3.9, 12.8, 13.3, -7.7, -6.7);
  B(GOLD2, -2.6, 2.6, 13.3, 13.7, -7.5, -6.8); B(GOLD3, -1.6, 1.6, 13.7, 14.0, -7.4, -6.9);
  B(CRIM3, -2.8, 2.8, 8.6, 12.3, -6.84, -6.72);
  GC(FR, 1.6, 1.6, 0.12, [0, 10.3, -6.66], [0, 0, PI / 4]); GC(OR, 1.1, 1.1, 0.14, [0, 10.6, -6.62], [0, 0, PI / 4]); GC(YL, 0.6, 0.6, 0.16, [0, 10.9, -6.58], [0, 0, PI / 4]);
  // the PHOENIX perched on top
  B(CRIM3, -1.1, 1.1, PY - 1.4, PY + 1.2, PZ - 0.9, PZ + 0.9);
  B(FLM, -0.8, 0.8, PY - 1.0, PY + 0.9, PZ + 0.85, PZ + 1.15); GB(YL, -0.5, 0.5, PY - 0.6, PY + 0.6, PZ + 1.1, PZ + 1.24);
  B(CRIM3, -0.6, 0.6, PY + 1.2, PY + 2.0, PZ - 0.5, PZ + 0.6);
  B(CRIM3, -0.75, 0.75, PY + 2.0, PY + 3.2, PZ - 0.6, PZ + 0.9);
  B(FLM, -0.6, 0.6, PY + 2.0, PY + 2.4, PZ - 0.4, PZ + 0.95);
  put(root, slope(0.6, 0.6, 1.0), GOLD, [0, PY + 2.5, PZ + 1.4], [0, PI, 0]);
  SIDES.forEach((s) => GB(WH, s * 0.74, s * 0.8, PY + 2.6, PY + 2.85, PZ + 0.3, PZ + 0.62));
  [[0, FR, 0.0], [-0.3, OR, 0.25], [0.3, YL, -0.25]].forEach(([x, hx, dx]) => beam(hx, true, [x, PY + 3.0, PZ - 0.2], [x + dx, PY + 4.5, PZ - 1.6], 0.3, 0.3));
  [-0.5, 0.5].forEach((x) => B(GOLD, x - 0.25, x + 0.25, 13.95, PY - 1.3, PZ + 0.3, PZ + 1.2)); // talons
  // the WINGS: nine flame-tipped primaries each side (crimson root, orange body, yellow tip) + gold coverts
  SIDES.forEach((sd) => {
    for (let i = 0; i < 9; i++) {
      const a = -0.3 + i * 0.13, L = 8.4 - i * 0.35, ca = Math.cos(a), sa = Math.sin(a), x0 = sd * 1.0, y0 = PY + 0.4 + i * 0.05, zz = PZ - 0.3 - i * 0.12;
      const seg = (t0, t1, m, glow, w) => blk(m, glow, (t1 - t0) * L + 0.06, w, 0.35, [x0 + sd * ca * L * (t0 + t1) / 2, y0 + sa * L * (t0 + t1) / 2, zz], [0, 0, sd * a]);
      seg(0, 0.45, i % 2 ? CRIM : CRIM2, false, 0.7); seg(0.45, 0.78, OR, true, 0.6); seg(0.78, 1.0, YL, true, 0.48);
      blk(i % 2 ? GOLD : GOLD3, false, L * 0.4, 0.75, 0.4, [x0 + sd * ca * L * 0.2, y0 + sa * L * 0.2, zz + 0.3], [0, 0, sd * a]);
    }
  });
  // TAIL PLUMES pouring down the back of the throne
  for (let k = -2; k <= 2; k++) {
    const pts = [[k * 0.3, 13.9, -7.9 - k * 0.08], [k * 0.9, 11.0, -8.9], [k * 1.3, 6.5, -9.4], [k * 1.6, 2.4, -9.3], [k * 1.75, 0.4, -8.9]];
    path(k % 2 ? CRIM : CRIM3, false, pts.slice(0, 3), 0.55, 0.3); beam(OR, true, pts[2], pts[3], 0.5, 0.3, 0.3); beam(YL, true, pts[3], pts[4], 0.42, 0.3, 0.2);
  }
};
H.big = () => { // the SUNRISE ARCH over the back of the belt: gold posts, a gold arc, fire feathers radiating
  SIDES.forEach((sd) => { B(GOLD2, sd * 4.1, sd * 5.2, 0, 0.5, 3.9, 5.1); B(CRIM, sd * 4.25, sd * 4.95, 0.5, 8.6, 4.15, 4.85); [2.6, 5.4].forEach((y) => B(GOLD, sd * 4.2, sd * 5.0, y, y + 0.24, 4.1, 4.9)); });
  ring3(0, 8.6, 4.5, 4.6, 17, 0.6, 0.7, GOLD, false, [0, 0, 0], -PI / 2, PI / 2);
  ring3(0, 8.6, 4.5, 4.05, 15, 0.4, 0.5, CRIM2, false, [0, 0, 0], -PI / 2, PI / 2);
  for (let k = 0; k < 11; k++) { const a = -PI / 2 + (k + 0.5) / 11 * PI, L = k % 2 ? 1.6 : 2.4, ca = Math.cos(a), sa = Math.sin(a); blk(CRIM3, false, 0.5, L * 0.5, 0.4, [sa * (4.9 + L * 0.25), 8.6 + ca * (4.9 + L * 0.25), 4.5], [0, 0, -a]); blk(k % 2 ? YL : OR, true, 0.42, L * 0.5, 0.36, [sa * (4.9 + L * 0.75), 8.6 + ca * (4.9 + L * 0.75), 4.5], [0, 0, -a]); }
};
H.back = () => SIDES.forEach((sd) => torch(sd * 3.5, 0, 6.5, OBS2, FR, YL));
H.fx = () => { fx('body', [0, PY, PZ + 1.3], 'flame', { color: 0xff4a1a, color2: 0xffe24a, rate: 12 }); SIDES.forEach((sd) => fx('body', [sd * 8.0, 15.0, -7.4], 'embers', { color: 0xff9a2a, color2: 0xffe24a, rate: 10 })); fx('body', [0, 14.0, 4.5], 'embers', { color: 0xff4a1a, color2: 0xffe24a, rate: 8 }); };
""")

# 32 CRYSTAL TITAN: a stone-and-crystal COLOSSUS rising behind the console, LIFTING A CRYSTAL BARBELL over the runner -
# glowing crystal veins, a heart gem, crystal pauldrons, a crystal crown, crystal clusters everywhere
THEMES[32] = ("Crystal Titan", "#6af0ff", "#100c1e", "[23,15,27]", r"""
const ST = S(0x3e3656), ST2 = S(0x564c72), ST3 = S(0x28223a), ST4 = S(0x6e6290), CRY = S(0x8ae0ff), CRY2 = S(0x4aa8e8), AME = S(0xc08aff), AME2 = S(0x8a5ae0), SIL = S(0xcdd4ea);
const DECK = ST3, DECK2 = ST2, ROLL = SIL, ROLL2 = ST3, BASE = ST3, BODY = ST, BODY2 = ST3, CAP = ST2,
  TRIM = AME2, BAR = SIL, BAR2 = ST3, GRIP = ST2, TOW = ST, TOW2 = ST3, HOUS = ST3, FRAME_M = AME;
const CY = 0x6af0ff, PK = 0xff6ae0, WH = 0xffffff, VI = 0xb48aff;
const discYZ = (m, x, t, cy, cz, R, n) => { for (let i = 0; i < n; i++) { const yy = -R + (i + 0.5) * (2 * R / n), w = Math.sqrt(Math.max(R * R - yy * yy, 0.01)); B(m, x - t / 2, x + t / 2, cy + yy - R / n - 0.01, cy + yy + R / n + 0.01, cz - w, cz + w); } };
H.podDeco = (sd) => {
  B(AME2, sd * 3.98, sd * 4.08, 0.4, 0.55, -4.2, 5.4);
  shard(CY, sd * 3.4, 1.46, 4.6, 1.4, 0.5, -sd * 0.3); shard(PK, sd * 3.0, 1.46, 3.8, 0.9, 0.36, sd * 0.2); sshard(CRY2, sd * 3.6, 1.46, 3.6, 1.1, 0.42, -sd * 0.5);
  sshard(AME, sd * 3.3, 1.46, 1.2, 1.0, 0.4, -sd * 0.25); shard(VI, sd * 3.7, 1.46, 0.6, 0.7, 0.3, -sd * 0.6);
};
H.towerTop = (sd, x, y, z) => { B(ST2, x - 0.65, x + 0.65, y, y + 0.3, z - 0.65, z + 0.65); shard(PK, x, y + 0.3, z, 1.1, 0.42, -sd * 0.2); shard(CY, x + sd * 0.35, y + 0.3, z + 0.3, 0.7, 0.3, -sd * 0.6); };
H.crest = () => {
  // the TITAN's body behind the console: a rock base with crystals, hips, torso, chest plates, crystal veins, a heart gem
  B(ST3, -4.8, 4.8, 0, 1.2, -10.6, -6.9);
  B(ST3, -3.2, 3.2, 1.2, 6.0, -9.6, -7.0);
  B(ST, -3.6, 3.6, 6.0, 14.0, -9.8, -7.0);
  B(ST4, -3.7, 3.7, 6.0, 6.6, -9.9, -6.95);
  SIDES.forEach((s) => B(ST2, s * 0.15, s * 3.8, 10.2, 14.2, -7.15, -6.9));
  gem3(WH, true, 0, 12.0, -6.8, 0.95, 2.4, 3);
  [[-2.4, 12.6, 0.5], [2.2, 11.4, -0.6], [-1.6, 10.8, -0.3], [2.6, 13.2, 0.4], [-2.9, 8.2, 0.8], [2.5, 7.6, -0.5]].forEach(([x, y, a], i) => blk(i % 2 ? CY : VI, true, 0.18, 2.2, 0.06, [x, y, y > 10 ? -6.86 : -6.97], [0, 0, a]));
  sshard(CRY2, 4.2, 1.2, -9.0, 1.6, 0.6, 0.4); sshard(CRY2, -4.2, 1.2, -9.0, 1.6, 0.6, -0.4); shard(VI, 3.6, 1.2, -10.1, 1.2, 0.4, 0.2); shard(CY, -3.8, 1.2, -10.1, 1.3, 0.45, -0.3);
  // shoulders + crystal pauldrons
  SIDES.forEach((sd) => {
    B(ST2, sd * 3.4, sd * 6.0, 12.4, 14.8, -9.4, -7.0);
    sshard(CRY, sd * 4.6, 14.8, -8.2, 2.2, 0.8, -sd * 0.35); sshard(AME, sd * 5.5, 14.8, -8.6, 1.6, 0.6, -sd * 0.7);
    shard(PK, sd * 3.9, 14.8, -7.6, 1.4, 0.45, -sd * 0.15); shard(CY, sd * 5.3, 14.6, -7.5, 1.0, 0.4, -sd * 0.9);
  });
  // the HEAD: a glowing visor, a crystal crown
  B(ST3, -1.0, 1.0, 14.0, 14.8, -9.0, -7.6);
  B(ST2, -1.5, 1.5, 14.8, 17.2, -9.4, -7.2);
  B(ST4, -1.6, 1.6, 16.3, 16.7, -7.4, -7.0);
  B(ST3, -1.2, 1.2, 14.8, 15.4, -7.5, -7.1);
  GB(CY, -1.2, 1.2, 15.65, 16.2, -7.3, -7.1);
  SIDES.forEach((s) => GB(WH, s * 0.25, s * 0.75, 15.78, 16.08, -7.14, -7.04));
  shard(VI, 0, 17.2, -8.3, 1.8, 0.5, 0); SIDES.forEach((s) => { shard(PK, s * 0.8, 17.2, -8.3, 1.2, 0.4, -s * 0.25); shard(CY, s * 1.3, 17.2, -8.3, 0.8, 0.35, -s * 0.5); });
};
H.big = () => {
  SIDES.forEach((sd) => {
    // the ARMS: shoulder -> elbow -> fist, gripping the bar
    const sh = [sd * 4.9, 13.4, -8.2], el = [sd * 6.9, 9.6, -5.4], wr = [sd * 6.0, 10.7, 0.6];
    beam(ST, false, sh, el, 1.7, 1.7, 0.6); C(ST4, 1.9, 1.9, 1.9, el, [0, PI / 4, 0]); GC(PK, 0.8, 0.8, 0.8, [el[0] + sd * 0.9, el[1], el[2]], DIA);
    beam(ST2, false, el, wr, 1.5, 1.5, 0.5); beam(CRY2, false, lerp3(el, wr, 0.6), lerp3(el, wr, 0.75), 1.7, 1.7);
    B(ST4, sd * 4.7, sd * 6.5, 10.1, 11.9, 0.6, 2.4); [0.95, 1.5, 2.05].forEach((z) => GC(CY, 0.3, 0.3, 0.3, [sd * 4.68, 11.5, z], DIA));
    // the crystal PLATES
    discYZ(CRY2, sd * 7.0, 0.5, 11.0, 1.5, 2.3, 10); ring3(sd * 7.0, 11.0, 1.5, 2.45, 22, 0.2, 0.56, CY, true, [0, PI / 2, 0]);
    discYZ(AME, sd * 7.8, 0.5, 11.0, 1.5, 1.8, 8); ring3(sd * 7.8, 11.0, 1.5, 1.95, 18, 0.2, 0.56, PK, true, [0, PI / 2, 0]);
    B(SIL, sd * 8.2, sd * 8.6, 10.5, 11.5, 1.0, 2.0);
  });
  B(SIL, -9.0, 9.0, 10.78, 11.22, 1.28, 1.72); // the BAR over the runner
};
H.back = () => SIDES.forEach((sd) => { B(ST3, sd * 3.0, sd * 4.1, 0, 0.5, 6.0, 7.0); shard(CY, sd * 3.5, 0.5, 6.5, 1.5, 0.5, -sd * 0.2); sshard(AME, sd * 3.2, 0.5, 6.2, 1.0, 0.4, sd * 0.3); shard(PK, sd * 3.8, 0.5, 6.8, 0.8, 0.3, -sd * 0.5); });
H.fx = () => { fx('body', [0, 12.0, -6.2], 'glitter', { color: 0x6af0ff, color2: 0xffffff, rate: 10 }); fx('body', [0, 18.6, -8.3], 'stars', { color: 0xb48aff, color2: 0xff6ae0, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 7.4, 11.0, 1.5], 'sparks', { color: 0x6af0ff, color2: 0xffffff, rate: 5 })); };
""")

# 33 STORM GOD: navy + silver + electric blue - a living TORNADO towering behind the console crowned with lightning,
# storm clouds either side striking lightning rods, a dashed WIND RING round the whole machine
THEMES[33] = ("Storm God", "#4ac8ff", "#0a0e1c", "[24,15,28]", r"""
const NV = S(0x1e2a4a), NV2 = S(0x2c3c66), NV3 = S(0x141c34), SIL = S(0xc4ccdf), SIL2 = S(0x8a94b0), CLD = S(0x8a92ae), CLD2 = S(0x5e6684), CLD3 = S(0xc4cade), GOLD = S(0xe8c050);
const DECK = NV3, DECK2 = SIL2, ROLL = SIL, ROLL2 = NV3, BASE = NV3, BODY = NV, BODY2 = NV3, CAP = NV2,
  TRIM = SIL2, BAR = SIL, BAR2 = NV3, GRIP = NV2, TOW = NV, TOW2 = NV3, HOUS = NV3, FRAME_M = SIL;
const BL = 0x4ac8ff, WH = 0xffffff, YE = 0xffe62a, VI = 0x8a6aff;
const TZ = -9.4;
const puff = (x, y, z, s) => { B(CLD, x - 1.4 * s, x + 1.4 * s, y, y + 0.8 * s, z - 1.0 * s, z + 1.0 * s); B(CLD3, x - 0.9 * s, x + 0.7 * s, y + 0.6 * s, y + 1.4 * s, z - 0.8 * s, z + 0.8 * s); B(CLD2, x + 0.3 * s, x + 1.6 * s, y + 0.3 * s, y + 1.1 * s, z - 0.7 * s, z + 0.9 * s); B(CLD2, x - 1.8 * s, x - 0.6 * s, y + 0.2 * s, y + 0.9 * s, z - 0.6 * s, z + 0.6 * s); B(CLD3, x - 0.4 * s, x + 0.6 * s, y - 0.2 * s, y + 0.1 * s, z - 0.6 * s, z + 0.6 * s); };
H.podDeco = (sd) => {
  const zz = []; for (let i = 0; i <= 10; i++) zz.push([sd * 4.09, i % 2 ? 1.0 : 0.55, -4.0 + i * 0.92]); path(BL, true, zz, 0.12, 0.08);
  [1.2, 3.6].forEach((z) => { B(SIL2, sd * 3.25 - 0.3, sd * 3.25 + 0.3, 1.46, 1.7, z - 0.3, z + 0.3); B(SIL, sd * 3.25 - 0.1, sd * 3.25 + 0.1, 1.7, 3.2, z - 0.1, z + 0.1); GC(BL, 0.36, 0.36, 0.36, [sd * 3.25, 3.4, z], DIA); });
};
H.towerTop = (sd, x, y, z) => { B(SIL2, x - 0.6, x + 0.6, y, y + 0.3, z - 0.6, z + 0.6); B(SIL, x - 0.2, x + 0.2, y + 0.3, y + 2.0, z - 0.2, z + 0.2); B(GOLD, x - 0.3, x + 0.3, y + 1.0, y + 1.2, z - 0.3, z + 0.3); GC(YE, 0.5, 0.5, 0.5, [x, y + 2.25, z], DIA); };
H.crest = () => {
  B(NV2, -2.6, 2.6, 8.0, 9.0, -6.6, -5.3); B(SIL2, -2.7, 2.7, 9.0, 9.15, -6.65, -5.25);
  blk(YE, true, 0.34, 0.8, 0.12, [-0.15, 8.72, -5.25], [0, 0, -0.45]); blk(YE, true, 0.7, 0.2, 0.12, [0.0, 8.5, -5.25]); blk(YE, true, 0.34, 0.8, 0.12, [0.15, 8.28, -5.25], [0, 0, -0.45]);
  // the TORNADO: 30 stacked rings, widening and wobbling as they rise, glowing streaks among them
  for (let k = 0; k < 30; k++) {
    const t = k / 29, y = 0.3 + k * 0.62, r = 0.5 + 4.2 * Math.pow(t, 1.6), xo = 0.7 * Math.sin(k * 0.45) * t, zo = TZ + 0.4 * Math.cos(k * 0.45) * t;
    ring3(xo, y, zo, r, Math.max(8, Math.round(r * 5)), 0.55, 0.5, [CLD, CLD2, CLD3][k % 3], false, [PI / 2, 0, k * 0.3]);
    if (k % 3 === 1 && k > 2) ring3(xo, y + 0.3, zo, r + 0.35, Math.max(8, Math.round(r * 5)), 0.16, 0.12, k % 2 ? BL : WH, true, [PI / 2, 0, k * 0.3 + 0.2]);
  }
  const top = [0.7 * Math.sin(29 * 0.45), 0.3 + 29 * 0.62, TZ + 0.4 * Math.cos(29 * 0.45)];
  gball(BL, WH, top[0], top[1] - 0.6, top[2], 1.1, 5); // the storm's EYE
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, ca = Math.cos(a), sa = Math.sin(a), s = [top[0] + sa * 4.6, top[1] + 0.2, top[2] + ca * 4.6]; zig(YE, s, [s[0] + sa * 1.6, s[1] + 1.6, s[2] + ca * 1.6], 3, 0.22, 0.2); } // a crown of bolts
};
H.big = () => {
  SIDES.forEach((sd) => {
    // a LIGHTNING ROD beside each pod, struck from a storm cloud
    B(NV3, sd * 4.7, sd * 6.1, 0, 0.6, 0.8, 2.2); B(SIL, sd * 5.2, sd * 5.6, 0.6, 9.6, 1.3, 1.7);
    [3.0, 6.0].forEach((y) => B(GOLD, sd * 5.1, sd * 5.7, y, y + 0.24, 1.2, 1.8));
    GC(BL, 0.6, 0.6, 0.6, [sd * 5.4, 9.95, 1.5], DIA);
    puff(sd * 8.0, 12.2, -1.5, 1.2); puff(sd * 9.4, 13.6, -4.2, 0.9);
    zig(YE, [sd * 7.6, 12.1, -1.2], [sd * 5.4, 10.2, 1.5], 4, 0.3, 0.22);
    zig(BL, [sd * 9.2, 13.4, -4.0], [sd * 8.2, 12.3, -2.2], 2, 0.2, 0.16);
  });
  // the WIND RING round the whole machine, in gusts
  for (let k = 0; k < 5; k++) { ring3(0, 9.6, -1.2, 8.0, 9, 0.3, 0.22, SIL, false, [PI / 2, 0, 0], k * 2 * PI / 5 + 0.15, (k + 1) * 2 * PI / 5 - 0.15); ring3(0, 9.6, -1.2, 7.6, 8, 0.14, 0.14, VI, true, [PI / 2, 0, 0], k * 2 * PI / 5 + 0.3, (k + 1) * 2 * PI / 5 - 0.3); }
};
H.back = () => SIDES.forEach((sd) => { B(NV3, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); B(SIL, sd * 3.35, sd * 3.65, 0.5, 3.4, 6.35, 6.65); GC(BL, 0.5, 0.5, 0.5, [sd * 3.5, 3.7, 6.5], DIA); });
H.fx = () => { fx('body', [0, 18.0, TZ], 'lightning', { color: 0x4ac8ff, color2: 0xffffff, rate: 12 }); SIDES.forEach((sd) => fx('body', [sd * 5.4, 10.0, 1.5], 'lightning', { color: 0xffe62a, color2: 0xffffff, rate: 8 })); fx('body', [0, 11.0, TZ], 'smoke', { rate: 5 }); };
""")

# 34 GALAXY GATE: white star-stone + deep blue - a STARGATE over the back of the belt with a spiral GALAXY inside,
# chevrons and light-rays, on two great pillars, and a second galaxy portal framing the console from behind
THEMES[34] = ("Galaxy Gate", "#ff4ad8", "#08081e", "[24,15,28]", r"""
const WS = S(0xeceff8), WS2 = S(0xc8cee2), WS3 = S(0x9ca4c0), NV = S(0x1a1e4a), NV2 = S(0x2c3270), NV3 = S(0x101233), TEA = S(0x2ab8c8), TEA2 = S(0x1a8a9a);
const DECK = NV3, DECK2 = WS3, ROLL = WS2, ROLL2 = WS3, BASE = WS3, BODY = WS, BODY2 = WS2, CAP = WS2,
  TRIM = TEA, BAR = WS2, BAR2 = WS3, GRIP = NV2, TOW = WS, TOW2 = WS2, HOUS = NV3, FRAME_M = TEA;
const MG = 0xff4ad8, CY = 0x4af0ff, WH = 0xffffff, VI = 0x9a5aff;
const galaxy = (cx, cy, cz, R, arms) => {
  disc(NV3, cx, cy, cz, R, 0.2, 14);
  for (let k = 0; k < arms; k++) for (let j = 0; j < 16; j++) { const t = j / 15, r = 0.75 + t * (R - 1.0), a = k / arms * 2 * PI + t * 3.8, s = 0.5 - t * 0.22; GC(t < 0.12 ? WH : t < 0.55 ? VI : MG, s, s, 0.14, [cx + Math.sin(a) * r, cy + Math.cos(a) * r, cz + 0.14], [0, 0, -a]); }
  for (let j = 0; j < 10; j++) { const a = j * 2.4, r = 1.2 + (j * 0.37) % (R - 1.4); star4(CY, cx + Math.sin(a) * r, cy + Math.cos(a) * r, cz + 0.16, 0.16); }
  gball(WH, VI, cx, cy, cz + 0.1, 0.6, 5);
};
H.podDeco = (sd) => {
  B(NV2, sd * 3.98, sd * 4.05, 0.42, 1.14, -4.1, 5.3);
  [[-3.4, 0.8], [-2.0, 0.6], [-0.6, 0.95], [0.9, 0.62], [2.3, 0.9], [3.8, 0.66], [4.9, 0.85]].forEach(([z, y], i) => star4x(i % 2 ? CY : WH, sd * 4.08, y, z, 0.2));
  B(TEA, sd * 2.44, sd * 4.06, 1.46, 1.54, -4.45, 5.72);
};
H.towerTop = (sd, x, y, z) => { B(WS2, x - 0.6, x + 0.6, y, y + 0.3, z - 0.6, z + 0.6); B(WS, x - 0.35, x + 0.35, y + 0.3, y + 2.0, z - 0.35, z + 0.35); C(WS2, 0.5, 0.5, 0.5, [x, y + 2.2, z], DIA); GC(CY, 0.36, 0.36, 0.36, [x, y + 2.6, z], DIA); };
H.crest = () => {
  B(TEA2, -3.0, 3.0, 8.0, 8.4, -6.6, -5.3);
  // the CONSOLE PORTAL: a galaxy disc in a stone ring behind the console, on a plinth
  B(WS3, -3.0, 3.0, 0, 2.4, -8.4, -6.95);
  galaxy(0, 7.8, -7.6, 5.0, 3);
  ring3(0, 7.8, -7.6, 5.6, 40, 0.9, 0.8, WS2, false);
  ring3(0, 7.8, -7.55, 5.05, 36, 0.18, 0.86, CY, true);
  for (let k = 0; k < 7; k++) { const a = -PI * 0.75 + k * PI * 0.25; C(WS3, 0.7, 0.6, 0.3, [Math.sin(a) * 5.6, 7.8 + Math.cos(a) * 5.6, -7.15], [0, 0, -a]); }
};
H.big = () => {
  const gc = [0, 14.3, 4.5];
  // the STARGATE over the back of the belt
  galaxy(gc[0], gc[1], gc[2], 4.5, 3);
  ring3(gc[0], gc[1], gc[2], 5.0, 36, 1.0, 0.9, WS, false);
  ring3(gc[0], gc[1], gc[2], 4.45, 32, 0.2, 0.95, MG, true);
  ring3(gc[0], gc[1], gc[2], 5.65, 34, 0.35, 0.7, WS2, false, [0, 0, 0], -2.3, 2.3);
  for (let k = 0; k < 9; k++) { const a = k * 2 * PI / 9; blk(WS3, false, 0.9, 0.7, 0.3, [Math.sin(a) * 5.0, gc[1] + Math.cos(a) * 5.0, gc[2] + 0.55], [0, 0, -a]); GC(CY, 0.42, 0.42, 0.2, [Math.sin(a) * 5.0, gc[1] + Math.cos(a) * 5.0, gc[2] + 0.74], [0, 0, -a + PI / 4]); }
  SIDES.forEach((sd) => {
    // the great PILLARS holding it
    B(WS3, sd * 5.1, sd * 7.0, 0, 0.8, 3.6, 5.4); B(WS, sd * 5.4, sd * 6.7, 0.8, 13.5, 3.9, 5.1);
    [3.5, 7.0, 10.5].forEach((y) => B(TEA, sd * 5.35, sd * 6.75, y, y + 0.3, 3.85, 5.15));
    B(WS2, sd * 5.25, sd * 6.85, 13.5, 14.3, 3.75, 5.25);
    GB(CY, sd * 5.85, sd * 6.25, 1.2, 13.0, 5.1, 5.16);
    // LIGHT RAYS fanning out of the gate
    [[0.75, CY], [1.1, VI], [1.45, MG]].forEach(([a0, hx]) => { const a = sd * a0, L = 3.4, r = 5.8 + L / 2; blk(hx, true, 0.3, L, 0.3, [Math.sin(a) * r, gc[1] + Math.cos(a) * r, gc[2]], [0, 0, -a]); star4(WH, Math.sin(a) * (5.9 + L), gc[1] + Math.cos(a) * (5.9 + L), gc[2], 0.45); });
  });
};
H.back = () => SIDES.forEach((sd) => { B(WS3, sd * 3.0, sd * 4.0, 0, 0.4, 6.0, 7.0); lantern(sd * 3.5, 0.4, 6.5, WS3, CY); });
H.fx = () => { fx('body', [0, 14.3, 4.7], 'stars', { color: 0xffffff, color2: 0xff4ad8, rate: 12 }); fx('body', [0, 14.3, 4.6], 'aura', { color: 0xff4ad8, color2: 0x9a5aff, rate: 3 }); fx('body', [0, 9.5, -7.3], 'stars', { color: 0x4af0ff, color2: 0xffffff, rate: 8 }); fx('body', [0, 19.6, 4.5], 'glitter', { color: 0x4af0ff, color2: 0xffffff, rate: 6 }); };
""")

# 35 SOLAR REACTOR: white ceramic + gold - a captive SUN on a reactor pedestal in three gyroscope rings, corona blades,
# two masts carrying huge SOLAR-PANEL WINGS, coolant tanks and glowing radiator fins
THEMES[35] = ("Solar Reactor", "#ffd23a", "#0c1020", "[25,16,29]", r"""
const CER = S(0xf2f0ea), CER2 = S(0xd4d2cc), GRY = S(0x5a6070), GRY2 = S(0x3a3f4c), GOLD = S(0xffc23a), GOLD2 = S(0xd08a1a), PAN = S(0x1c2c70), PAN2 = S(0x2c4cb0);
const DECK = GRY2, DECK2 = GOLD2, ROLL = CER2, ROLL2 = GRY2, BASE = GRY2, BODY = CER, BODY2 = CER2, CAP = GOLD,
  TRIM = GRY, BAR = CER2, BAR2 = GRY2, GRIP = GRY, TOW = CER, TOW2 = CER2, HOUS = GRY2, FRAME_M = GOLD;
const SUN = 0xffd23a, ORG = 0xff8a1a, WH = 0xffffff, CY = 0x5ae8ff;
const oct = (m, x, y0, y1, z, w) => { C(m, w, y1 - y0, w, [x, (y0 + y1) / 2, z]); C(m, w, y1 - y0, w, [x, (y0 + y1) / 2, z], [0, PI / 4, 0]); };
const goct = (hx, x, y0, y1, z, w) => { GC(hx, w, y1 - y0, w, [x, (y0 + y1) / 2, z]); GC(hx, w, y1 - y0, w, [x, (y0 + y1) / 2, z], [0, PI / 4, 0]); };
const panel = (sd, u0, u1, y0, y1, zA, t, nu, nv) => { // a SOLAR PANEL fanning out from the mast, angled toward the runner
  const ct = Math.cos(t), st = Math.sin(t), r = [0, -sd * t, 0];
  const at = (u, y, w) => [sd * (u0 + (u - u0) * ct) - sd * st * w, y, zA + (u - u0) * st + ct * w];
  const um = (u0 + u1) / 2, ym = (y0 + y1) / 2, du = (u1 - u0) / nu, dv = (y1 - y0) / nv;
  blk(GOLD2, false, u1 - u0, y1 - y0, 0.14, at(um, ym, -0.08), r);
  blk(GRY2, false, u1 - u0, 0.3, 0.3, at(um, ym, -0.35), r);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) blk((i + j) % 2 ? PAN : PAN2, false, du - 0.12, dv - 0.12, 0.1, at(u0 + (i + 0.5) * du, y0 + (j + 0.5) * dv, 0.03), r);
  [y0, y1].forEach((y) => blk(GOLD, false, u1 - u0 + 0.2, 0.18, 0.24, at(um, y, 0), r));
  blk(GOLD, false, 0.18, y1 - y0 + 0.2, 0.24, at(u1, ym, 0), r);
  GC(CY, 0.4, 0.4, 0.4, at(u1 + 0.3, ym, 0), DIA);
};
H.podDeco = (sd) => {
  B(GRY, sd * 4.02, sd * 4.16, 0.95, 1.1, -4.2, 5.4);
  [-2.6, 0.2, 3.0].forEach((z) => GB(ORG, sd * 4.04, sd * 4.12, 0.45, 0.8, z - 0.3, z + 0.3));
  [1.2, 3.6].forEach((z) => { oct(CER, sd * 3.3, 1.46, 3.3, z, 1.0); goct(CY, sd * 3.3, 2.1, 2.6, z, 1.06); oct(GOLD, sd * 3.3, 3.3, 3.55, z, 1.1); });
};
H.towerTop = (sd, x, y, z) => { B(GOLD, x - 0.7, x + 0.7, y, y + 0.3, z - 0.7, z + 0.7); GC(SUN, 0.5, 0.5, 0.5, [x, y + 0.65, z], DIA); };
const SC = [0, 15.4, -6.6];
H.crest = () => {
  // the REACTOR PEDESTAL with coolant bands and a gold cradle
  oct(GRY, 0, 8.0, 9.2, -6.5, 2.6); oct(GOLD, 0, 9.2, 9.6, -6.5, 2.4); oct(CER, 0, 9.6, 12.0, -6.5, 1.9);
  goct(CY, 0, 10.3, 10.5, -6.5, 1.96); goct(CY, 0, 11.1, 11.3, -6.5, 1.96); oct(GOLD, 0, 12.0, 12.5, -6.5, 2.5);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dx, dz]) => beam(GOLD2, false, [dx * 0.9, 12.4, -6.5 + dz * 0.9], [dx * 1.6, 14.0, SC[2] + dz * 1.0], 0.36, 0.36));
  // the captive SUN, its corona blades, three gyroscope rings
  gball(SUN, ORG, SC[0], SC[1], SC[2], 2.6, 9);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, L = i % 2 ? 0.9 : 1.5; GC(i % 2 ? ORG : SUN, 0.35, L, 0.25, [Math.sin(a) * (2.6 + L / 2), SC[1] + Math.cos(a) * (2.6 + L / 2), SC[2]], [0, 0, -a]); }
  ring3(SC[0], SC[1], SC[2], 3.9, 34, 0.42, 0.5, GOLD, false, [0.35, 0, 0]);
  ring3(SC[0], SC[1], SC[2], 4.55, 40, 0.34, 0.45, CER, false, [1.3, 0.5, 0]);
  ring3(SC[0], SC[1], SC[2], 5.1, 44, 0.16, 0.16, CY, true, [0.9, -0.7, 0]);
};
H.big = () => SIDES.forEach((sd) => {
  // a MAST beside each tower carrying two SOLAR-PANEL WINGS, a coolant conduit into the reactor
  B(GRY2, sd * 4.0, sd * 5.3, 0, 0.5, -7.3, -5.8); B(GRY, sd * 4.15, sd * 5.05, 0.5, 15.2, -7.0, -6.1);
  [4.0, 8.0, 12.0].forEach((y) => B(GOLD, sd * 4.1, sd * 5.1, y, y + 0.26, -7.05, -6.05));
  B(GOLD, sd * 4.05, sd * 5.15, 15.2, 15.5, -7.1, -6.0); GC(CY, 0.5, 0.5, 0.5, [sd * 4.6, 15.85, -6.55], DIA);
  panel(sd, 5.05, 12.4, 12.0, 14.8, -6.55, 0.28, 6, 3);
  panel(sd, 5.05, 11.0, 8.4, 11.2, -6.55, 0.28, 5, 3);
  GB(CY, sd * 0.95, sd * 4.15, 10.6, 10.8, -6.65, -6.35);
});
H.back = () => SIDES.forEach((sd) => { // RADIATOR fins glowing with waste heat
  B(GRY2, sd * 2.9, sd * 4.2, 0, 0.4, 6.0, 7.2);
  for (let k = 0; k < 6; k++) { B(GRY, sd * 3.0, sd * 4.1, 0.4 + k * 0.5, 0.68 + k * 0.5, 6.1, 7.1); GB(ORG, sd * 3.15, sd * 3.95, 0.68 + k * 0.5, 0.9 + k * 0.5, 6.25, 6.95); }
  B(GOLD, sd * 2.95, sd * 4.15, 3.4, 3.6, 6.05, 7.15);
});
H.fx = () => { fx('body', SC, 'aura', { color: 0xffd23a, color2: 0xff8a1a, rate: 3 }); fx('body', [0, 18.2, -6.6], 'flame', { color: 0xff8a1a, color2: 0xffd23a, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 9.0, 13.4, -4.8], 'stars', { color: 0x5ae8ff, color2: 0xffffff, rate: 5 })); };
""")

# 36 RAINBOW INFINITY: pearl + every colour - a giant twisting INFINITY RIBBON of seven rainbow bands hovering over
# the whole machine on candy-banded pillars, prisms splitting light into rainbow fans, a prism beam from the console
THEMES[36] = ("Rainbow Infinity", "#ff8ae0", "#1a1430", "[25,16,29]", r"""
const WHT = S(0xffffff), PRL = S(0xf2ecf8), PRL2 = S(0xdcd2ec), SIL = S(0xc8cce0), SIL2 = S(0xa8aec8);
const RB = [S(0xff5a6a), S(0xffa04a), S(0xffe45a), S(0x6ae87a), S(0x5ab4ff), S(0x7a7aff), S(0xc47aff)];
const DECK = SIL2, DECK2 = PRL2, ROLL = SIL, ROLL2 = SIL2, BASE = PRL2, BODY = PRL, BODY2 = PRL2, CAP = WHT,
  TRIM = SIL, BAR = SIL, BAR2 = SIL2, GRIP = PRL2, TOW = PRL, TOW2 = PRL2, HOUS = S(0x8a8ab0), FRAME_M = SIL;
const WG = 0xffffff, PK = 0xff8ae0, CY = 0x8af0ff, YL = 0xfff07a;
const INF = [0, 15.4, -1.2], IA = 10.5;
const lem = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [INF[0] + IA * c / d, INF[1] + IA * s * c / d, INF[2] + 1.3 * s]; };
H.podDeco = (sd) => {
  for (let i = 0, z = -4.2; z < 5.4; z += 0.62, i++) B(RB[i % 7], sd * 3.98, sd * 4.06, 0.4, 1.15, z, z + 0.62);
  [-1.6, 1.0, 3.6].forEach((z, i) => { B(SIL, sd * 3.25 - 0.3, sd * 3.25 + 0.3, 1.46, 1.8, z - 0.3, z + 0.3); gem3([CY, PK, YL][i], true, sd * 3.25, 2.35, z, 0.38, 1.1, 2); });
};
H.towerTop = (sd, x, y, z) => { B(SIL, x - 0.65, x + 0.65, y, y + 0.35, z - 0.65, z + 0.65); gem3(CY, true, x, y + 1.25, z, 0.55, 1.7, 3); };
H.crest = () => {
  // a white PRISM on the console, three beams of light rising into the infinity's crossing
  B(SIL, -1.2, 1.2, 8.0, 8.3, -6.6, -5.3);
  gem3(WG, true, 0, 9.5, -5.95, 0.8, 2.4, 3);
  [[-0.3, PK], [0, YL], [0.3, CY]].forEach(([x, hx]) => beam(hx, true, [x, 10.6, -5.95], [x, INF[1] - 0.4, INF[2] - 1.3], 0.16, 0.16));
};
H.big = () => {
  // the INFINITY RIBBON: seven rainbow bands with glowing white edges, twisting over and under at the crossing
  const N = 80;
  for (let i = 0; i < N; i++) {
    const a = lem(i / N * 2 * PI), b = lem((i + 1) / N * 2 * PI);
    for (let k = 0; k < 7; k++) { const o = (k - 3) * 0.3; beam(RB[k], false, [a[0], a[1], a[2] + o], [b[0], b[1], b[2] + o], 0.62, 0.3, 0.1); }
    [-1.12, 1.12].forEach((o) => beam(WG, true, [a[0], a[1], a[2] + o], [b[0], b[1], b[2] + o], 0.32, 0.1, 0.1));
  }
  // its two candy-banded PILLARS, under the lowest point of each loop
  [1, -1].forEach((sd) => {
    let lo = null; for (let i = 0; i < 400; i++) { const p = lem(i / 400 * 2 * PI); if (Math.sign(p[0]) === sd && (!lo || p[1] < lo[1])) lo = p; }
    const [px, py, pz] = lo, top = py - 0.36;
    B(SIL2, px - 0.9, px + 0.9, 0, 0.6, pz - 0.9, pz + 0.9);
    B(PRL, px - 0.5, px + 0.5, 0.6, top - 0.4, pz - 0.5, pz + 0.5);
    for (let k = 0, y = 1.2; y < top - 1.0; y += 1.0, k++) B(RB[k % 7], px - 0.56, px + 0.56, y, y + 0.4, pz - 0.56, pz + 0.56);
    B(SIL, px - 0.8, px + 0.8, top - 0.4, top, pz - 1.2, pz + 1.2);
    // a PRISM beside the pod splitting light into a RAINBOW FAN on the ground
    B(SIL, sd * 4.1, sd * 4.7, 0, 2.2, 2.2, 2.8); gem3(WG, true, sd * 4.4, 2.75, 2.5, 0.45, 1.1, 2);
    for (let k = 0; k < 7; k++) beam(RB[k], false, [sd * 4.55, 2.6, 2.5], [sd * (6.4 + k * 0.1), 0.18, 0.9 + k * 0.55], 0.22, 0.1);
  });
};
H.back = () => SIDES.forEach((sd) => { B(SIL2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); gem3(PK, true, sd * 3.5, 1.2, 6.5, 0.45, 1.3, 2); });
H.fx = () => { fx('body', [0, INF[1], INF[2]], 'glitter', { color: 0xffffff, color2: 0xff8ae0, rate: 12 }); SIDES.forEach((sd) => fx('body', [sd * 6.5, INF[1] + 1.5, INF[2]], 'stars', { color: 0xfff07a, color2: 0x8af0ff, rate: 8 })); fx('body', [0, 10.6, -5.95], 'glitter', { color: 0xff8ae0, color2: 0x8af0ff, rate: 8 }); };
""")

# 37 VOID EMPEROR: obsidian armour + royal purple + lime - a floating EMPEROR (no body, only void): a giant crowned HELM
# with a lime visor, armoured pauldrons and arms holding two void ORBS, a purple CAPE to the ground, a black ECLIPSE behind
THEMES[37] = ("Void Emperor", "#b04aff", "#06040c", "[26,16,30]", r"""
const OB = S(0x0e0c16), OB2 = S(0x1c1828), OB3 = S(0x2e2840), AR = S(0x3a3a52), AR2 = S(0x55557a), PL = S(0x6a2aa8), PL2 = S(0x4a1a7a), SIL = S(0xa8a8c8);
const DECK = OB, DECK2 = OB3, ROLL = AR2, ROLL2 = OB, BASE = OB2, BODY = AR, BODY2 = OB2, CAP = OB3,
  TRIM = PL, BAR = AR2, BAR2 = OB, GRIP = PL2, TOW = AR, TOW2 = OB2, HOUS = OB, FRAME_M = PL;
const VI = 0xb04aff, LM = 0x9aff3a, BL = 0x3a6aff;
const EC = [0, 13.6, -9.8];
H.podDeco = (sd) => {
  for (let z = -4.0; z < 5.2; z += 1.85) B(AR2, sd * 3.98, sd * 4.1, 0.42, 1.16, z, z + 1.6);
  GB(LM, sd * 4.1, sd * 4.15, 0.76, 0.84, -4.0, 5.2);
  B(PL, sd * 2.44, sd * 4.06, 1.46, 1.56, -4.45, 5.72);
  [0.4, 2.6, 4.8].forEach((z) => sshard(OB3, sd * 3.3, 1.56, z, 1.1, 0.4, -sd * 0.3));
};
H.towerTop = (sd, x, y, z) => { B(AR2, x - 0.6, x + 0.6, y, y + 0.4, z - 0.6, z + 0.6); sshard(OB3, x, y + 0.4, z, 1.5, 0.5, -sd * 0.25); };
H.crest = () => {
  // the ECLIPSE: a black disc in a violet corona with blades of dark light, on a black stand
  B(OB2, -0.8, 0.8, 0, EC[1] - 4.4, EC[2] - 0.4, EC[2] + 0.4);
  disc(OB, EC[0], EC[1], EC[2], 4.6, 0.3, 16);
  ring3(EC[0], EC[1], EC[2], 4.85, 38, 0.4, 0.36, VI, true);
  ring3(EC[0], EC[1], EC[2], 5.3, 40, 0.5, 0.4, OB3, false);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, L = i % 2 ? 1.0 : 1.8, g = i % 2 === 0; blk(g ? VI : OB3, g, g ? 0.3 : 0.42, L, 0.25, [Math.sin(a) * (5.5 + L / 2), EC[1] + Math.cos(a) * (5.5 + L / 2), EC[2]], [0, 0, -a]); }
  // a column of void light rising off the console into the emperor's gorget
  GB(VI, -0.22, 0.22, 8.0, 11.2, -6.12, -5.68); ring3(0, 9.0, -5.9, 0.6, 8, 0.14, 0.14, VI, true, [PI / 2, 0, 0]); ring3(0, 10.1, -5.9, 0.75, 8, 0.14, 0.14, BL, true, [PI / 2, 0, 0]);
  B(OB2, -1.4, 1.4, 11.2, 11.9, -7.4, -4.9); B(OB2, -2.8, 2.8, 11.0, 11.8, -7.6, -5.4);
  // the HELM: face guard, nose guard, a lime visor, swept cheek wings, a crown
  const hy = 13.4, hz = -6.0;
  B(AR, -1.7, 1.7, hy - 1.6, hy + 1.8, hz - 1.7, hz + 1.4);
  B(AR2, -1.8, 1.8, hy - 1.7, hy - 0.4, hz + 0.6, hz + 1.6);
  B(OB, -1.45, 1.45, hy - 0.1, hy + 0.65, hz + 1.36, hz + 1.44);
  SIDES.forEach((s) => { blk(LM, true, 1.0, 0.3, 0.1, [s * 0.75, hy + 0.27, hz + 1.47], [0, 0, s * 0.18]); blk(AR2, false, 2.2, 0.5, 1.2, [s * 2.3, hy + 0.8, hz - 0.2], [0, 0, s * 0.5]); blk(PL, false, 1.6, 0.4, 1.0, [s * 2.6, hy + 1.5, hz - 0.3], [0, 0, s * 0.7]); });
  B(AR2, -0.2, 0.2, hy - 1.7, hy + 0.1, hz + 1.4, hz + 1.7);
  B(PL, -1.75, 1.75, hy + 1.0, hy + 1.3, hz - 1.75, hz + 1.45);
  crown(0, hy + 1.8, hz - 0.15, 2.8, SIL, AR2, VI, LM);
};
H.big = () => {
  SIDES.forEach((sd) => {
    // PAULDRONS
    B(AR, sd * 2.4, sd * 4.9, 11.0, 12.4, -7.8, -5.2); B(PL, sd * 2.6, sd * 5.2, 10.6, 11.1, -7.9, -5.1); B(AR2, sd * 2.9, sd * 4.7, 12.4, 12.9, -7.6, -5.4);
    sshard(AR2, sd * 4.0, 12.9, -6.5, 1.5, 0.45, -sd * 0.35); sshard(SIL, sd * 3.2, 12.9, -6.5, 1.0, 0.35, -sd * 0.1);
    // ARMS holding a void ORB, palm up
    const sh = [sd * 4.3, 11.0, -6.5], el = [sd * 6.6, 8.2, -5.4], wr = [sd * 7.2, 9.6, -2.4];
    beam(AR, false, sh, el, 1.1, 1.1, 0.4); C(AR2, 1.3, 1.3, 1.3, el, DIA); sshard(OB3, el[0] + sd * 0.5, el[1], el[2] - 0.4, 0.9, 0.3, -sd * 1.2);
    beam(AR2, false, el, wr, 1.2, 1.2, 0.4); beam(PL, false, lerp3(el, wr, 0.45), lerp3(el, wr, 0.6), 1.35, 1.35);
    B(AR, sd * 6.5, sd * 7.9, 9.6, 10.1, -2.6, -1.2);
    [[6.55, -2.55], [7.85, -2.55], [6.55, -1.25], [7.85, -1.25]].forEach(([x, z]) => B(AR2, sd * x - 0.12, sd * x + 0.12, 10.1, 10.8, z - 0.12, z + 0.12));
    vball(sd * 7.2, 11.3, -1.9, 0.95, OB, OB3, 7);
    ring3(sd * 7.2, 11.3, -1.9, 1.35, 14, 0.14, 0.14, LM, true, [1.1, 0, sd * 0.3]);
    GC(BL, 0.4, 0.4, 0.4, [sd * 7.2, 11.3, -1.0], DIA);
  });
  // the CAPE falling from the pauldrons to the ground, a violet hem
  for (let k = -7; k <= 7; k++) beam(Math.abs(k) % 2 ? PL : PL2, false, [k * 0.62, 11.0, -7.9 - (Math.abs(k) % 2) * 0.1], [k * 0.95, 0.35, -9.15 - (Math.abs(k) % 2) * 0.1], 1.0, 0.15);
  for (let k = -7; k <= 7; k++) blk(VI, true, 1.0, 0.3, 0.2, [k * 0.95, 0.42, -9.08 - (Math.abs(k) % 2) * 0.1], [0, 0, 0]);
};
H.back = () => SIDES.forEach((sd) => { B(OB2, sd * 3.0, sd * 4.1, 0, 0.5, 6.0, 7.0); sshard(OB3, sd * 3.55, 0.5, 6.5, 2.6, 0.7, 0); GB(LM, sd * 3.5, sd * 3.6, 0.8, 2.6, 6.86, 6.9); });
H.fx = () => { fx('body', EC, 'aura', { color: 0xb04aff, color2: 0x06040c, rate: 3 }); SIDES.forEach((sd) => fx('body', [sd * 7.2, 11.3, -1.9], 'souls', { color: 0x9aff3a, color2: 0x3a6aff, rate: 8 })); fx('body', [0, 13.7, -4.4], 'souls', { color: 0xb04aff, color2: 0x9aff3a, rate: 6 }); };
""")

# 38 OMEGA ASCENSION - THE FINAL MACHINE (v2: owner said v1 looked like Divine): black + dark chrome + crimson + electric
# cyan - a jagged RIFT torn open behind the console, held by two colossal clawed REACTOR PYLONS that meet in a spiked
# mechanical CROWN-CORE, an ORRERY of six worlds swung round the whole machine on chrome arms, an omega on the console.
# Glow colours are fully saturated (no white / pastel) so they stay vivid after the bake.
THEMES[38] = ("Omega Ascension", "#ff1838", "#050308", "[26,16,30]", r"""
const BLK = S(0x0b0b10), BLK2 = S(0x17171f), CHR = S(0x5c6274), CHR2 = S(0x8a90a4), CHR3 = S(0x343844), CRIM = S(0x8a0e1e), CRIM2 = S(0x5a0a14);
const DECK = BLK, DECK2 = CHR3, ROLL = CHR2, ROLL2 = BLK, BASE = BLK2, BODY = BLK2, BODY2 = BLK, CAP = CHR3,
  TRIM = CRIM, BAR = CHR2, BAR2 = BLK, GRIP = CRIM2, TOW = BLK2, TOW2 = BLK, HOUS = BLK, FRAME_M = CHR;
const CRM = 0xff1030, CYN = 0x00e0ff, VIO = 0x8a2bff, ORG = 0xff7a00;
const RZ = -8.8, CC = [0, 19.9, -8.8];
H.podDeco = (sd) => {
  for (let z = -4.0; z < 5.2; z += 1.85) { B(CHR3, sd * 3.98, sd * 4.1, 0.42, 1.16, z, z + 1.6); GB(CRM, sd * 4.1, sd * 4.15, 0.5, 1.08, z + 1.6, z + 1.75); }
  GB(CYN, sd * 2.5, sd * 2.58, 1.46, 1.54, -4.3, 5.6);
  [0.6, 2.6, 4.6].forEach((z) => { B(CHR, sd * 3.25 - 0.4, sd * 3.25 + 0.4, 1.46, 1.9, z - 0.4, z + 0.4); GB(CYN, sd * 3.25 - 0.28, sd * 3.25 + 0.28, 1.9, 2.05, z - 0.28, z + 0.28); sshard(CHR2, sd * 3.25, 2.05, z, 0.8, 0.3, 0); });
};
H.towerTop = (sd, x, y, z) => { B(CHR, x - 0.7, x + 0.7, y, y + 0.4, z - 0.7, z + 0.7); GB(CYN, x - 0.5, x + 0.5, y + 0.4, y + 0.55, z - 0.5, z + 0.5); B(CHR3, x - 0.45, x + 0.45, y + 0.55, y + 1.0, z - 0.45, z + 0.45); shard(CRM, x, y + 1.0, z, 1.2, 0.42, -sd * 0.2); };
H.crest = () => {
  // a crimson OMEGA on the console
  B(CHR3, -2.6, 2.6, 8.0, 8.4, -6.6, -5.3);
  ring3(0, 10.0, -5.95, 1.3, 14, 0.46, 0.42, CRM, true, [0, 0, 0], -2.35, 2.35);
  SIDES.forEach((s) => { GB(CRM, s * 0.7, s * 1.75, 8.4, 8.78, -6.15, -5.75); GB(CRM, s * 0.72, s * 1.12, 8.7, 9.3, -6.15, -5.75); });
  // the RIFT: a jagged tear in space behind the console - crimson edge, violet depths, a cyan core
  B(BLK2, -3.6, 3.6, 0, 3.8, RZ - 1.1, RZ + 1.1); B(CHR3, -3.8, 3.8, 3.8, 4.2, RZ - 1.2, RZ + 1.2);
  const N = 24, y0 = 4.2, dy = (18.2 - y0) / N;
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N, y = y0 + i * dy, w = 0.35 + 2.9 * Math.pow(Math.sin(PI * t), 0.8) + (i % 2 ? 0.22 : -0.08);
    GB(CRM, -w, w, y, y + dy + 0.02, RZ - 0.15, RZ + 0.15);
    GB(VIO, -w * 0.64, w * 0.64, y, y + dy + 0.02, RZ + 0.1, RZ + 0.24);
    if (w > 0.9) GB(CYN, -w * 0.26, w * 0.26, y, y + dy + 0.02, RZ + 0.2, RZ + 0.32);
    SIDES.forEach((s) => C(i % 2 ? CHR : CHR3, 0.5 + (i % 3) * 0.15, dy + 0.04, 0.55, [s * (w + 0.25), y + dy / 2, RZ], [0, 0, s * (i % 2 ? 0.3 : -0.2)]));
  }
  // the CROWN-CORE where the pylons meet: a crimson core gem caged in chrome, a crown of pistons bristling up and out
  gem3(CRM, true, CC[0], CC[1], CC[2], 1.3, 3.0, 4);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => B(CHR, CC[0] + dx * 1.0 - 0.3 - Math.abs(dz) * 0.7, CC[0] + dx * 1.0 + 0.3 + Math.abs(dz) * 0.7, CC[1] - 1.2, CC[1] + 1.2, CC[2] + dz * 1.0 - 0.3 - Math.abs(dx) * 0.7, CC[2] + dz * 1.0 + 0.3 + Math.abs(dx) * 0.7));
  B(CHR3, -1.5, 1.5, CC[1] - 1.6, CC[1] - 1.2, CC[2] - 1.5, CC[2] + 1.5); B(CHR3, -1.5, 1.5, CC[1] + 1.2, CC[1] + 1.6, CC[2] - 1.5, CC[2] + 1.5);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * PI + PI / 8, e = 0.75, d = [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], p0 = [CC[0] + d[0] * 1.2, CC[1] + 1.4, CC[2] + d[2] * 1.2], p1 = [p0[0] + d[0] * 2.4, p0[1] + d[1] * 2.4, p0[2] + d[2] * 2.4]; beam(k % 2 ? CHR2 : CHR, false, p0, p1, 0.36, 0.36); GC(k % 2 ? CYN : CRM, 0.4, 0.4, 0.4, [p1[0] + d[0] * 0.2, p1[1] + d[1] * 0.2, p1[2] + d[2] * 0.2], DIA); }
  GC(CYN, 0.6, 0.6, 0.6, [CC[0], CC[1] + 2.4, CC[2]], DIA);
};
H.big = () => {
  SIDES.forEach((sd) => {
    // a colossal clawed REACTOR PYLON either side of the rift, crimson seams, a cyan conduit, bending in to the core
    const pts = [[sd * 5.3, 0.6, RZ], [sd * 5.7, 6.0, RZ], [sd * 5.1, 12.0, RZ], [sd * 3.5, 16.8, RZ], [sd * 1.5, 19.2, RZ]];
    B(CHR3, sd * 4.1, sd * 6.6, 0, 0.8, RZ - 1.4, RZ + 1.4); B(BLK2, sd * 4.4, sd * 6.3, 0.8, 1.4, RZ - 1.1, RZ + 1.1);
    path(BLK2, false, pts, 1.7, 1.7);
    for (let i = 0; i + 1 < pts.length; i++) { beam(CHR, false, lerp3(pts[i], pts[i + 1], 0.2), lerp3(pts[i], pts[i + 1], 0.75), 1.95, 1.2); beam(CYN, true, [pts[i][0], pts[i][1], RZ + 0.95], [pts[i + 1][0], pts[i + 1][1], RZ + 0.95], 0.22, 0.12); }
    [1, 2, 3].forEach((i) => { C(CHR3, 2.1, 2.1, 2.1, pts[i], DIA); GC(CRM, 0.8, 0.8, 0.8, [pts[i][0] + sd * 0.95, pts[i][1], pts[i][2]], DIA); sshard(CHR2, pts[i][0] + sd * 0.9, pts[i][1] + 0.3, pts[i][2], 1.5, 0.45, -sd * 0.9); });
  });
  // the ORRERY: six worlds on chrome arms swung out from the crown-core round the whole machine
  const W = [[8.4, 16.2, 3.2, 1.3, S(0xb0142a), S(0x6a0a18), CRM], [-8.4, 11.4, 1.8, 1.5, S(0x1aa0c0), S(0x0c5a72), CYN], [9.2, 13.6, -3.4, 1.6, S(0x5a1ab0), S(0x2e0a66), VIO],
    [-7.8, 15.0, -5.0, 1.2, S(0x2a2a34), S(0x55585f), CRM], [0, 13.2, 6.8, 1.1, S(0xd0601a), S(0x7a3010), ORG], [4.8, 17.2, 1.4, 1.0, S(0x14806a), S(0x0a4a3c), CYN]];
  W.forEach(([x, y, z, r, A, Bm, hx], i) => {
    const hub = [CC[0], CC[1] - 0.4, CC[2]], p = [x, y, z], end = lerp3(p, hub, r / Math.hypot(x - hub[0], y - hub[1], z - hub[2]));
    beam(CHR2, false, hub, end, 0.24, 0.24); C(CHR, 0.5, 0.5, 0.5, lerp3(hub, end, 0.55), DIA); GC(CYN, 0.3, 0.3, 0.3, lerp3(hub, end, 0.3), DIA);
    vball(x, y, z, r, A, Bm, 7);
    GB(hx, x - r * 1.04, x + r * 1.04, y - 0.09, y + 0.09, z - r * 0.66, z + r * 0.66); GB(hx, x - r * 0.66, x + r * 0.66, y - 0.09, y + 0.09, z - r * 1.04, z + r * 1.04);
    if (i === 2) ring3(x, y, z, r + 0.75, 18, 0.22, 0.2, VIO, true, [1.2, 0, 0.3]);
  });
};
H.back = () => SIDES.forEach((sd) => { B(BLK2, sd * 3.0, sd * 4.1, 0, 0.6, 6.0, 7.0); for (let k = 0; k < 3; k++) GB(k % 2 ? CYN : CRM, sd * 3.15, sd * 3.95, 0.6 + k * 0.4, 0.75 + k * 0.4, 6.15, 6.85); B(CHR, sd * 3.0, sd * 4.1, 1.75, 2.0, 6.0, 7.0); });
H.fx = () => { fx('body', [0, 11.5, RZ + 0.4], 'aura', { color: 0xff1030, color2: 0x8a2bff, rate: 3 }); fx('body', CC, 'lightning', { color: 0x00e0ff, color2: 0xff1030, rate: 12 }); SIDES.forEach((sd) => fx('body', [sd * 3.5, 16.8, RZ], 'sparks', { color: 0x00e0ff, color2: 0xff1030, rate: 6 })); };
""")

# ==== THEMES END
# every body gets the helpers first
THEMES = {n: (a, b, c, d, EXTRA + body) for n, (a, b, c, d, body) in THEMES.items()}
