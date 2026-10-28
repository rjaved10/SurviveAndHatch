// META {"name":"Treadmill Lv27 Celestial Forge","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff8a2a","bg":"#140c0a","cam":[22,14,25],"look":[0,4.5,0]}
// ==== MODEL START
// TREADMILL LV27 - CELESTIAL FORGE: BLOCK-BUILT (tools/claude_design/treads_v2/make_treads.py)

ZF_PAD = 0.012; // (anti-flicker - keep this line)
const PI = Math.PI, DIA = [PI / 4, 0, PI / 4], SIDES = [-1, 1];
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const B = (mat, x0, x1, y0, y1, z0, z1, rot) => bx(root, mat, x0, x1, y0, y1, z0, z1, rot);
const C = (mat, sx, sy, sz, p, rot) => put(root, box(sx, sy, sz), mat, p, rot); // a box by its centre
// the live screen's own space: u across, v up the screen, w out of it toward the runner
const TILT = -20 * PI / 180, cT = Math.cos(TILT), sT = Math.sin(TILT);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
// GLOW: one colour per part (pet_export) -> every glow colour gets its own joint GlowA.. (max 4 per level)
const GJ = {}; let gjN = 0;
const gl = (hex) => { if (!GJ[hex]) { if (gjN >= 4) throw new Error('more than 4 glow colours'); GJ[hex] = joint('Glow' + 'ABCD'[gjN++], [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); } return GJ[hex]; };
const GB = (hex, x0, x1, y0, y1, z0, z1, rot) => bx(gl(hex), G(hex), x0, x1, y0, y1, z0, z1, rot);
const GC = (hex, sx, sy, sz, p, rot) => put(gl(hex), box(sx, sy, sz), G(hex), p, rot);
const H = {}; // the theme's hooks: podDeco(sd) towerTop(sd, x, y, z) crest() back() big() fx()
// ---- shared block helpers (materials passed in) ----
const lantern = (x, y, z, IRON, hex) => { // y = bottom
  B(IRON, x - 0.34, x + 0.34, y, y + 0.14, z - 0.34, z + 0.34);
  GB(hex, x - 0.26, x + 0.26, y + 0.14, y + 0.66, z - 0.26, z + 0.26);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => B(IRON, x + a * 0.29 - 0.05, x + a * 0.29 + 0.05, y + 0.14, y + 0.66, z + b * 0.29 - 0.05, z + b * 0.29 + 0.05));
  B(IRON, x - 0.4, x + 0.4, y + 0.66, y + 0.8, z - 0.4, z + 0.4);
  B(IRON, x - 0.2, x + 0.2, y + 0.8, y + 0.95, z - 0.2, z + 0.2);
};
const gable = (x, y, z, len, depth, h, R1, R2) => { // a shingle roof along X, ridge at y + h
  put(root, slope(len, h, depth / 2), R1, [x, y + h / 2, z - depth / 4]);
  put(root, slope(len, h, depth / 2), R1, [x, y + h / 2, z + depth / 4], [0, PI, 0]);
  [1, 2].forEach((k) => { const t = k / 3; SIDES.forEach((sd) => B(R2, x - len / 2, x + len / 2, y + h * t - 0.04, y + h * t + 0.04, z + sd * (depth / 2) * (1 - t) - 0.06, z + sd * (depth / 2) * (1 - t) + 0.06)); });
  B(R2, x - len / 2 - 0.1, x + len / 2 + 0.1, y + h - 0.1, y + h + 0.16, z - 0.18, z + 0.18);
};
const torch = (x, y, z, IRON, h1, h2) => { // an iron fire bowl, y = its base
  B(IRON, x - 0.42, x + 0.42, y, y + 0.3, z - 0.42, z + 0.42);
  B(IRON, x - 0.52, x + 0.52, y + 0.3, y + 0.44, z - 0.52, z + 0.52);
  GB(h1, x - 0.36, x + 0.36, y + 0.44, y + 0.92, z - 0.36, z + 0.36);
  GB(h2, x - 0.2, x + 0.2, y + 0.92, y + 1.3, z - 0.2, z + 0.2);
};
const shard = (hex, x, y, z, h, w, rz) => { // a glowing crystal leaning by rz (round Z), its tip a diamond
  rz = rz || 0;
  GC(hex, w, h, w, [x - Math.sin(rz) * h / 2, y + Math.cos(rz) * h / 2, z], [0, 0, rz]);
  GC(hex, w * 0.7, w * 0.7, w * 0.7, [x - Math.sin(rz) * h, y + Math.cos(rz) * h, z], DIA);
};
const sshard = (mat, x, y, z, h, w, rz) => { rz = rz || 0; C(mat, w, h, w, [x - Math.sin(rz) * h / 2, y + Math.cos(rz) * h / 2, z], [0, 0, rz]); C(mat, w * 0.7, w * 0.7, w * 0.7, [x - Math.sin(rz) * h, y + Math.cos(rz) * h, z], DIA); };
const crown = (x, y, z, w, M1, M2, hA, hB) => { // a block crown, y = its base
  B(M1, x - w / 2, x + w / 2, y, y + w * 0.3, z - w * 0.36, z + w * 0.36);
  B(M2, x - w / 2 - 0.04, x + w / 2 + 0.04, y, y + w * 0.08, z - w * 0.38, z + w * 0.38);
  [-0.4, 0, 0.4].forEach((t, i) => { const h = i === 1 ? w * 0.55 : w * 0.38; B(M1, x + t * w - w * 0.1, x + t * w + w * 0.1, y + w * 0.3, y + w * 0.3 + h, z - w * 0.1, z + w * 0.1); if (hA) GC(i === 1 ? hA : hB, w * 0.16, w * 0.16, w * 0.16, [x + t * w, y + w * 0.3 + h + w * 0.08, z], DIA); });
};
const vball = (x, y, z, r, A, Bm, n) => { // a VOXEL ball: plus-shaped layers, banded
  n = n || 7;
  for (let i = 0; i < n; i++) {
    const yy = -1 + (i + 0.5) / n * 2, w = Math.sqrt(Math.max(1 - yy * yy, 0.08)) * r, h = r * 2 / n + 0.02, m = (i % 3 === 1) ? Bm : A;
    B(m, x - w, x + w, y + yy * r - h / 2, y + yy * r + h / 2, z - w * 0.62, z + w * 0.62);
    B(m, x - w * 0.62, x + w * 0.62, y + yy * r - h / 2, y + yy * r + h / 2, z - w, z + w);
  }
};
const ringXY = (x, y, z, R, n, th, d, matOrHex, glow, a0, a1) => { // blocks round a circle (or an arc a0..a1) in the XY plane at z
  a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? 2 * PI : a1;
  const full = Math.abs(a1 - a0 - 2 * PI) < 1e-6;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (full ? i / n : i / (n - 1)), px = x + Math.sin(a) * R, py = y + Math.cos(a) * R, L = (a1 - a0) * R / n + 0.08;
    if (glow) GC(matOrHex, L, th, d, [px, py, z], [0, 0, -a]); else C(matOrHex, L, th, d, [px, py, z], [0, 0, -a]);
  }
};
const wing = (sd, x0, y, z, len, n, M1, M2, tipHex, spread) => { // a feathered wing fanning UP and out of x0
  spread = spread || 0.15;
  for (let i = 0; i < n; i++) {
    const a = 0.08 + i * spread, L = len * (1 - i * 0.08), ca = Math.cos(a), sa = Math.sin(a), y0 = y + i * 0.1;
    C(i % 2 ? M2 : M1, L, 0.55, 0.6, [x0 + sd * ca * L / 2, y0 + sa * L / 2, z + (i % 2) * 0.12], [0, 0, sd * a]);
    C(i % 2 ? M1 : M2, L * 0.5, 0.6, 0.5, [x0 + sd * ca * L * 0.25, y0 + sa * L * 0.25, z + 0.3], [0, 0, sd * a]);
    if (tipHex) GC(tipHex, 0.42, 0.42, 0.42, [x0 + sd * ca * (L + 0.1), y0 + sa * (L + 0.1), z], DIA);
  }
};
const star4 = (hex, x, y, z, s) => { GB(hex, x - s, x + s, y - s * 0.22, y + s * 0.22, z - 0.06, z + 0.06); GB(hex, x - s * 0.22, x + s * 0.22, y - s, y + s, z - 0.06, z + 0.06); };
const star4x = (hex, x, y, z, s) => { GB(hex, x - 0.06, x + 0.06, y - s * 0.22, y + s * 0.22, z - s, z + s); GB(hex, x - 0.06, x + 0.06, y - s, y + s, z - s * 0.22, z + s * 0.22); };
const stripes = (M1, M2, x0, x1, y0, y1, z0, z1, alongZ, step) => { // alternating blocks (hazard / candy cane / chequer)
  const L = alongZ ? z1 - z0 : x1 - x0, n = Math.max(2, Math.round(Math.abs(L) / (step || 0.5)));
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = i % 2 ? M2 : M1; if (alongZ) B(m, x0, x1, y0, y1, z0 + L * a, z0 + L * b); else B(m, x0 + L * a, x0 + L * b, y0, y1, z0, z1); }
};
const pylons = (M1, M2, M3, top) => { // two posts beside the back of the belt + a beam over it (y >= 8.6)
  SIDES.forEach((sd) => {
    B(M2, sd * 3.7 - 0.8, sd * 3.7 + 0.8, 0, 0.4, 3.7, 5.3);
    B(M1, sd * 3.7 - 0.52, sd * 3.7 + 0.52, 0.4, top, 3.98, 5.02);
    [2.4, 5.0, 7.4].forEach((y) => { if (y < top - 0.4) B(M3, sd * 3.7 - 0.57, sd * 3.7 + 0.57, y, y + 0.2, 3.93, 5.07); });
  });
  B(M1, -4.5, 4.5, top, top + 0.75, 3.9, 5.1);
  B(M3, -4.6, 4.6, top, top + 0.14, 3.85, 5.15);
};
const flame = (hA, hB, x, y, z, s) => { GB(hA, x - 0.32 * s, x + 0.32 * s, y, y + 0.5 * s, z - 0.32 * s, z + 0.32 * s); GB(hB, x - 0.18 * s, x + 0.18 * s, y + 0.5 * s, y + 0.95 * s, z - 0.18 * s, z + 0.18 * s); GC(hB, 0.16 * s, 0.16 * s, 0.16 * s, [x, y + 1.1 * s, z], DIA); };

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

// ==== THE MACHINE ====
const call = (f, ...a) => (f ? f(...a) : undefined);
B(DECK, -2.45, 2.45, 0.2, 0.78, -5.5, 5.55);
B(DECK2, -2.55, 2.55, 0, 0.24, -5.6, 5.65);
// the back ROLLER (a diamond-turned block) + axle caps, and a step plate behind it
C(ROLL, 4.7, 0.64, 0.64, [0, 0.6, 5.85], [PI / 4, 0, 0]);
SIDES.forEach((sd) => B(ROLL2, sd * 2.3, sd * 2.55, 0.35, 0.85, 5.6, 6.1));
B(CAP, -2.7, 2.7, 0, 0.36, 6.15, 6.85);
B(TRIM, -2.4, 2.4, 0.36, 0.42, 6.3, 6.7);
SIDES.forEach((sd) => {
  // SIDE POD: plinth, body, cap, a stripe along the outside
  B(BASE, sd * 2.45, sd * 4.1, 0, 0.32, -4.5, 5.8);
  B(BODY, sd * 2.5, sd * 3.95, 0.32, 1.22, -4.4, 5.65);
  B(BODY2, sd * 3.95, sd * 4.01, 0.32, 0.5, -4.3, 5.55);
  B(CAP, sd * 2.44, sd * 4.06, 1.22, 1.46, -4.45, 5.72);
  B(TRIM, sd * 4.0, sd * 4.07, 0.66, 0.9, -4.1, 5.3);
  call(H.podDeco, sd);
  // HANDLEBAR: an upright on the pod, a grip along it
  B(BAR, sd * 2.88, sd * 3.32, 1.46, 4.45, -3.15, -2.71);
  B(BAR2, sd * 2.8, sd * 3.4, 1.46, 1.75, -3.25, -2.61);
  B(GRIP, sd * 2.86, sd * 3.34, 4.35, 4.8, -4.45, -0.9);
  B(BAR, sd * 2.82, sd * 3.38, 4.3, 4.85, -1.15, -0.8);
  // CONSOLE TOWER: base flare, body, two bands, a cap, its topper
  B(TOW2, sd * 2.45, sd * 4.1, 0, 0.5, -6.85, -4.3);
  B(TOW, sd * 2.55, sd * 3.95, 0.5, 7.4, -6.7, -4.4);
  [2.6, 5.6].forEach((y) => B(TRIM, sd * 2.52, sd * 3.98, y, y + 0.24, -6.73, -4.37));
  B(CAP, sd * 2.45, sd * 4.05, 7.4, 7.72, -6.8, -4.3);
  call(H.towerTop, sd, sd * 3.25, 7.72, -5.55);
});
// the dash under the screen, the console's back, the screen HOUSING + FRAME (the live screen sits in it)
B(TOW2, -2.6, 2.6, 0, 3.7, -6.5, -4.5);
B(TRIM, -2.3, 2.3, 1.2, 1.44, -4.53, -4.44);
B(TOW2, -2.6, 2.6, 3.7, 7.4, -6.7, -6.2);
B(BODY2, -2.1, 2.1, 1.0, 6.6, -6.78, -6.66);
[2.0, 5.2].forEach((y) => B(TRIM, -2.6, 2.6, y, y + 0.22, -6.83, -6.75));
sbx(root, HOUS, -2.95, 2.95, -1.95, 1.95, -0.7, -0.09);
sbx(root, FRAME_M, -3.12, -2.63, -2.02, 2.02, -0.2, 0.22);
sbx(root, FRAME_M, 2.63, 3.12, -2.02, 2.02, -0.2, 0.22);
sbx(root, FRAME_M, -3.12, 3.12, 1.73, 2.18, -0.2, 0.22);
sbx(root, FRAME_M, -3.12, 3.12, -2.18, -1.73, -0.2, 0.22);
// the HEADER over the screen (the theme's crest sits on it)
B(CAP, -4.05, 4.05, 7.4, 8.0, -6.85, -5.05);
B(TRIM, -3.9, 3.9, 7.55, 7.85, -5.1, -5.0);
call(H.crest);
call(H.back);
call(H.big);
call(H.fx);

// ---- stand-ins for the LIVE parts (preview only): the belt, its slats, the navy upgrade screen ----
B(S(0x1e2028), -2.3, 2.3, 0.68, 1.03, -5.4, 5.4);
for (let z = -4.6; z < 5; z += 1.8) B(S(0x464a5c), -2.25, 2.25, 1.03, 1.09, z - 0.17, z + 0.17);
sbx(root, P(0x1c2868), -2.6, 2.6, -1.7, 1.7, -0.08, 0.07);
sbx(root, P(0x4696ff), -2.5, 2.5, 0.85, 1.6, 0.07, 0.09);
sbx(root, P(0x3cc850), -1.1, 1.1, -1.5, -0.6, 0.07, 0.09);
// ==== MODEL END
