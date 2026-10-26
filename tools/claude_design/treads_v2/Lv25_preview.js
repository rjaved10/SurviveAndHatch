// META {"name":"Treadmill Lv25 Shadow Emperor","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff3ac8","bg":"#0c0812","cam":[19,12,22],"look":[0,4.5,0]}
// ==== MODEL START
// TREADMILL LV25 - SHADOW EMPEROR: BLOCK-BUILT (tools/claude_design/treads_v2/make_treads.py)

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

const SH = S(0x14101c), SH2 = S(0x231a30), SH3 = S(0x3b2d4e), MET = S(0x5a4870), BONE = S(0xe6dcc8), BONE2 = S(0xb9ad98), HAND = S(0x1a1424), HAND2 = S(0x2a2038);
const DECK = SH, DECK2 = SH2, ROLL = MET, ROLL2 = SH, BASE = SH2, BODY = SH, BODY2 = SH2, CAP = SH3,
  TRIM = MET, BAR = MET, BAR2 = SH, GRIP = SH, TOW = SH, TOW2 = SH2, HOUS = SH, FRAME_M = SH3;
const PK = 0xff3ac8, PK2 = 0xff9ae8, VI = 0x8a3aff;
H.podDeco = (sd) => {
  GB(PK, sd * 4.04, sd * 4.1, 0.9, 1.0, -4.0, 5.2);
  for (let i = 0; i < 6; i++) { const z = -3.6 + i * 1.7; sshard(SH3, sd * 3.6, 1.46, z, 0.9 + (i % 2) * 0.4, 0.32, -sd * 0.4); }
};
H.towerTop = (sd, x, y, z) => { GB(PK, sd * 3.96, sd * 4.02, 1.0, 7.0, -5.6, -5.5); B(SH3, x - 0.6, x + 0.6, y, y + 0.3, z - 0.6, z + 0.6); sshard(MET, x, y + 0.3, z, 1.4, 0.4, -sd * 0.2); };
H.crest = () => { // a GIANT CROWNED SKULL glaring down, jaws open on a pink glow, a spiked crown, a DARK HALO of blades
  const zf = -5.0;
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; C(i % 2 ? SH3 : MET, 0.4, 2.0, 0.2, [Math.sin(a) * 3.6, 11.2 + Math.cos(a) * 3.6, -6.8], [0, 0, -a]); } // the halo of blades
  ringXY(0, 11.2, -6.75, 2.6, 16, 0.3, 0.3, SH2, false); ringXY(0, 11.2, -6.7, 2.35, 16, 0.12, 0.12, VI, true);
  B(BONE, -2.3, 2.3, 9.4, 12.6, -6.6, zf - 0.2); B(BONE, -1.9, 1.9, 12.6, 13.2, -6.4, zf - 0.5); B(BONE2, -2.4, 2.4, 11.1, 11.6, zf - 0.4, zf); // cranium + brow
  [-1, 1].forEach((sd) => { B(SH, sd * 1.15 - 0.6, sd * 1.15 + 0.6, 10.2, 11.1, zf - 0.4, zf - 0.15); GB(PK, sd * 1.15 - 0.42, sd * 1.15 + 0.42, 10.4, 10.85, zf - 0.2, zf - 0.1); GB(PK2, sd * 1.15 - 0.16, sd * 1.15 + 0.16, 10.52, 10.72, zf - 0.12, zf - 0.06); });
  B(SH, -0.3, 0.3, 9.6, 10.1, zf - 0.4, zf - 0.15);
  B(BONE2, -1.8, 1.8, 8.0, 8.5, zf - 0.6, zf + 0.2); GB(PK, -1.4, 1.4, 8.5, 9.4, zf - 0.5, zf - 0.3); // the open jaw + its glow
  for (let k = -3; k <= 3; k++) { B(BONE, k * 0.46 - 0.17, k * 0.46 + 0.17, 9.15, 9.4, zf - 0.32, zf - 0.12); B(BONE, k * 0.46 - 0.17, k * 0.46 + 0.17, 8.5, 8.75, zf - 0.32, zf - 0.12); }
  B(SH3, -2.0, 2.0, 13.2, 13.6, -6.3, zf - 0.6); for (let k = -2; k <= 2; k++) { sshard(k % 2 ? SH3 : MET, k * 0.85, 13.6, -5.8, k === 0 ? 1.6 : 1.0, 0.36, -k * 0.12); } GC(PK, 0.45, 0.45, 0.45, [0, 14.0, -5.5], DIA); // the black spiked crown
};
H.big = () => { // two colossal SHADOW HANDS rising at the back corners, fingers curling over the belt (high up)
  SIDES.forEach((sd) => {
    const x = sd * 3.9;
    B(HAND2, x - 0.9, x + 0.9, 0, 2.0, 3.6, 5.4); B(HAND, x - 0.8, x + 0.8, 2.0, 6.5, 3.75, 5.25); B(HAND2, x - 0.85, x + 0.85, 6.5, 8.4, 3.7, 5.3); // forearm + palm
    GB(PK, x - sd * 0.82, x - sd * 0.88, 2.4, 6.2, 4.3, 4.7);
    [3.85, 4.25, 4.65, 5.05].forEach((z, i) => { const L = [1.6, 2.0, 1.9, 1.4][i]; C(HAND, 0.32, L, 0.32, [x, 8.4 + L / 2, z], [0, 0, 0]); C(HAND2, L * 0.9, 0.32, 0.32, [x - sd * L * 0.45, 8.4 + L, z], [0, 0, 0]); put(root, slope(0.3, 0.5, 0.3), SH3, [x - sd * (L * 0.9 + 0.1), 8.4 + L - 0.3, z], [PI / 2, 0, sd * PI / 2]); }); // fingers + claws
    C(HAND, 0.4, 1.4, 0.4, [x + sd * 0.5, 7.4, 3.5], [0.5, 0, sd * 0.6]); // thumb
  });
};
H.back = () => SIDES.forEach((sd) => { B(SH2, sd * 3.0, sd * 4.1, 0, 0.6, 5.9, 7.0); GB(PK, sd * 3.1, sd * 4.0, 0.6, 0.66, 6.0, 6.9); });
H.fx = () => { fx('body', [0, 10.6, -4.9], 'souls', { color: 0xff3ac8, color2: 0x8a3aff, rate: 10 }); fx('body', [0, 11.2, -6.7], 'aura', { color: 0xff3ac8, color2: 0x3a0a4a, rate: 3 }); SIDES.forEach((sd) => fx('body', [sd * 3.9, 10.4, 4.5], 'souls', { color: 0x8a3aff, color2: 0xff3ac8, rate: 6 })); };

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
