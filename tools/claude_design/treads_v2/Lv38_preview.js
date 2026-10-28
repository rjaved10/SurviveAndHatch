// META {"name":"Treadmill Lv38 Omega Ascension","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff1838","bg":"#050308","cam":[26,16,30],"look":[0,4.5,0]}
// ==== MODEL START
// TREADMILL LV38 - OMEGA ASCENSION: BLOCK-BUILT (tools/claude_design/treads_v2/make_treads.py)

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
