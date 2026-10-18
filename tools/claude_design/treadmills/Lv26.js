// META {"name":"Treadmill Lv26 Divine","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ffe680","bg":"#2a2440","cam":[20,12,22],"look":[0,7,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV26 DIVINE - the most insane thing in the game. A heavenly machine of ivory marble and gold. THREE
// PAIRS of huge feathered angel wings blaze out of the console (gold-tipped, rainbow-banded); behind them stands a
// GIANT HALO - a gold sunburst ring with blazing rays framing the whole console - and over the console a crystal
// STAR on a gold spire wears its own floating halo. Over the back of the belt rises the DOUBLE ARCH: an outer gold
// sunray arch around an inner six-band rainbow, on fluted marble columns, crowned by a radiant winged star circled
// by two floating rings. Rainbow-banded pods with glowing gems, and twin gold thrusters with rainbow fire.
// Glow: A gold light (rays, gems, lines), B warm white (halo core, star), C pink, D cyan (rainbow accents).
// ---------- shared kit helpers (top tier Lv21-26) ----------
const DEG = Math.PI / 180, TL = -20 * DEG; // the screen's lean: face tipped up toward the runner (top back toward -Z)
const C20 = Math.cos(20 * DEG), S20 = Math.sin(20 * DEG);
// a point in the SCREEN's frame: u = right (x), v = up the screen, d = out of its face (toward the runner)
const scr = (u, v, d) => [u, 5.4 + v * C20 + d * S20, -4.6 - v * S20 + d * C20];
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => { // (a box from the ground starts at 0.05: the anti-flicker pad must not push it under the floor)
  if (y0 === 0) y0 = 0.05;
  return put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
};
const tbx = (par, mat, w, h, t, u, v, d) => put(par, box(w, h, t), mat, scr(u, v, d), [TL, 0, 0]); // a box lying in the screen's plane
const mir = (f) => [-1, 1].forEach(f);
const glowJ = (n) => joint(n, [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 8);
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
// a torus in the XY plane (an arch / halo seen from the runner), squashed or stretched in z by zs
const tor = (R, r, rs, ts, arc, zs) => { const g = new T.TorusGeometry(R, r, rs || 4, ts || 24, arc || Math.PI * 2); if (zs) g.scale(1, 1, zs); return g; };
// a flat convex plate through world points (wing membranes, feathers, blades), th thick
const slab = (par, pts, th, mat) => {
  const P = pts.map((p) => V(p[0], p[1], p[2]));
  const n = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize().multiplyScalar(th / 2);
  const A = P.map((p) => p.clone().add(n)), B = P.map((p) => p.clone().sub(n));
  const tri = [];
  const t = (a, b, c) => tri.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 1; i < P.length - 1; i++) { t(A[0], A[i], A[i + 1]); t(B[0], B[i + 1], B[i]); }
  for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; t(A[i], B[i], B[j]); t(A[i], B[j], A[j]); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(tri, 3));
  g.computeVertexNormals();
  return put(par, g, mat, [0, 0, 0]);
};
// a hexagonal crystal: prism + pointed tip (tip can be glow in its own joint)
const crystal = (par, base, dir, len, r, mat, tipMat, tipPar) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const tipL = r * 1.9, bodyL = len - tipL;
  const e = [base[0] + d.x * bodyL, base[1] + d.y * bodyL, base[2] + d.z * bodyL];
  limb(par, base, e, r, r, mat, 6);
  spike(tipPar || par, e, dir, tipL, r, tipMat || mat, 6);
  return e;
};
const gemO = (par, p, r, mat, sy) => { const g = new T.OctahedronGeometry(r, 0); g.scale(1, sy || 1.4, 1); return put(par, g, mat, p); };
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// THE CHASSIS every top-tier kit shares: deck under the belt, side pods, console towers, dash, nose, the screen
// housing (+ bezel and back block), visor cap, handlebars at y 4.6, rear step + bumper corners.
// o: { M main, M2 dark, TR trim, DK deck, HS housing, GR grips, H pod height }
const chassis = (o) => {
  const H = o.H;
  bx(root, o.DK, -2.55, 2.55, 0, 0.72, -5.7, 5.9); // deck under the belt
  mir((s) => {
    bx(root, o.M, s * 2.5, s * 4.3, 0, H, -5.8, 6.3); // side pod
    bx(root, o.TR, s * 2.5, s * 4.42, H, H + 0.22, -5.7, 6.2); // pod top trim
    bx(root, o.M2, s * 4.3, s * 4.55, 0.2, H - 0.3, -5.4, 5.9); // outer panel
    bx(root, o.M2, s * 2.6, s * 4.0, 0, 7.4, -7.0, -4.5); // console tower
    bx(root, o.TR, s * 2.6, s * 4.1, 3.3, 3.6, -7.05, -4.45); // tower band
    // handlebar: from the tower, a grip, a strut down to the pod
    limb(root, [s * 3.1, 4.6, -4.5], [s * 3.1, 4.6, -1.3], 0.15, 0.15, o.TR, 8);
    put(root, cylZ(0.25, 1.1, 8), o.GR, [s * 3.1, 4.6, -1.95]);
    put(root, ball(0.27, 1), o.TR, [s * 3.1, 4.6, -1.3]);
    limb(root, [s * 3.15, H + 0.2, -2.0], [s * 3.1, 4.5, -2.5], 0.12, 0.12, o.TR, 6);
    bx(root, o.M2, s * 2.5, s * 4.45, 0, 1.3, 6.2, 7.1); // rear bumper corner
  });
  bx(root, o.M2, -2.5, 2.5, 0, 0.6, 5.9, 7.1); // rear step (low: the runner steps over it)
  bx(root, o.M2, -2.6, 2.6, 0.72, 3.4, -7.0, -4.85); // dash under the screen
  bx(root, o.M, -4.1, 4.1, 0, 2.3, -7.8, -6.6); // nose
  put(root, box(5.8, 4.0, 0.6), o.HS, [0, 5.27, -4.96], [TL, 0, 0]); // SCREEN HOUSING
  tbx(root, o.M2, 6.2, 4.6, 1.0, 0, 0, -1.15); // back block
  tbx(root, o.TR, 6.6, 0.36, 0.5, 0, 1.98, -0.15); // bezel
  tbx(root, o.TR, 6.6, 0.36, 0.5, 0, -1.98, -0.15);
  mir((s) => tbx(root, o.TR, 0.36, 4.3, 0.5, s * 3.1, 0, -0.15));
  bx(root, o.M, -4.1, 4.1, 7.4, 8.2, -7.1, -5.0); // visor cap
};
const MAR = S(0xefe8d8), MAR2 = S(0xd6cdb8), MAR3 = S(0xbfb49a), GOLD = S(0xffc93a), GOLD2 = S(0xd99a1c), GOLD3 = S(0xa86f10),
  DECK = S(0x8a7550), HOUS = S(0x2e2a4a), SKY = S(0x9fd2ff);
const RB = [S(0xff4d6d), S(0xff9a2e), S(0xffe14a), S(0x45d97a), S(0x3fa0ff), S(0x9a5bff)];
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC'), GD = glowJ('GlowD');
const LGT = G(0xffe680), WHT = G(0xfff6d8), PNK = G(0xff6ad5), CYN = G(0x6af0ff);
const H = 2.6;
chassis({ M: MAR, M2: MAR2, TR: GOLD, DK: DECK, HS: HOUS, GR: GOLD2, H });
const gemG = (p, r, k) => gemO([GA, GC, GD][k % 3], p, r, [LGT, PNK, CYN][k % 3], 1.35);

// ---------- PODS: six-band rainbow, gold filigree, glowing gems ----------
mir((s) => {
  RB.forEach((m, k) => bx(root, m, s * 4.55, s * 4.62, 0.42 + k * 0.28, 0.66 + k * 0.28, -5.2, 5.7));
  bx(root, GOLD, s * 4.3, s * 4.66, 0.05, 0.38, -5.5, 6.0);
  bx(root, GOLD, s * 4.3, s * 4.66, 2.12, 2.3, -5.5, 6.0);
  bx(GA, LGT, s * 2.5, s * 2.64, H + 0.22, H + 0.3, -5.4, 6.0);
  bx(GD, CYN, s * 4.4, s * 4.5, H + 0.22, H + 0.3, -5.4, 6.0);
  [-4.0, -1.2, 1.6, 4.4].forEach((z, k) => {
    put(root, cyl(0.42, 0.42, 0.12, 8), GOLD, [s * 4.66, 2.6 - 0.1, z], [0, 0, Math.PI / 2]);
    gemG([s * 4.76, 2.55, z], 0.26, k);
    // little gold urns on the pod tops with a flame of light
    if (k % 2) return;
    put(root, cyl(0.3, 0.42, 0.3, 8), GOLD2, [s * 3.7, H + 0.4, z + 1.3]);
    put(root, blob(0.36, 0.3, 0.36, 1), GOLD, [s * 3.7, H + 0.7, z + 1.3]);
    put(GA, blob(0.18, 0.36, 0.18, 0), LGT, [s * 3.7, H + 1.1, z + 1.3]);
  });
});

// ---------- CONSOLE: gold trim, glow lines, rainbow on the visor, radiant emblem on the back ----------
bx(root, GOLD, -4.2, 4.2, 2.3, 2.5, -7.9, -6.5);
bx(root, GOLD, -4.2, 4.2, 8.2, 8.4, -7.2, -4.9);
RB.forEach((m, k) => bx(root, m, -4.0, 4.0, 7.46 + k * 0.12, 7.56 + k * 0.12, -5.06, -4.98));
tbx(GA, LGT, 6.2, 0.1, 0.1, 0, 2.06, 0.14);
tbx(GA, LGT, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GA, LGT, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
mir((s) => {
  bx(GA, LGT, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0);
  bx(GA, LGT, s * 3.75, s * 3.85, 0.6, 7.2, -7.08, -7.0);
  [1.0, 5.2].forEach((y) => bx(root, GOLD, s * 2.7, s * 4.1, y, y + 0.3, -7.12, -4.45));
  gemG([s * 4.12, 3.45, -5.75], 0.34, 1);
});
put(root, cyl(0.85, 0.85, 0.2, 8), GOLD, [0, 1.3, -7.85], [Math.PI / 2, 0, 0]);
gemO(GB, [0, 1.3, -8.0], 0.6, WHT, 1.3);
mir((s) => RB.forEach((m, k) => bx(root, m, s * 1.2, s * 3.9, 0.35 + k * 0.14, 0.45 + k * 0.14, -7.86, -7.8)));
{ put(root, cyl(1.3, 1.3, 0.16, 12), GOLD, scr(0, 0.1, -1.68), [70 * DEG, 0, 0]);
  gemO(GB, scr(0, 0.1, -1.95), 0.62, WHT, 1.0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; put(root, box(0.2, 0.8, 0.1), RB[i % 6], scr(Math.cos(a) * 1.8, 0.1 + Math.sin(a) * 1.6, -1.7), [TL, 0, a - Math.PI / 2]); } }

// ---------- THE CRYSTAL STAR on a gold spire over the console, with its own halo ----------
const SZ = -6.05;
put(root, cyl(1.4, 1.55, 0.5, 8), GOLD2, [0, 8.65, SZ]);
put(root, cyl(0.9, 1.3, 0.8, 8), GOLD, [0, 9.3, SZ]);
limb(root, [0, 9.6, SZ], [0, 11.6, SZ], 0.32, 0.22, GOLD, 8);
mir((s) => { const g = new T.OctahedronGeometry(0.42, 0); g.scale(0.7, 1.6, 0.7); put(root, g, GOLD, [s * 0.9, 10.0, SZ]); });
{ const C = [0, 12.5, SZ];
  const g = new T.OctahedronGeometry(1.05, 0); g.scale(1, 1.25, 1); put(GB, g, WHT, C);
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => spike(GA, [C[0] + d[0] * 0.6, C[1] + d[1] * 0.7, C[2] + d[2] * 0.6], d, d[1] ? 1.1 : 0.95, 0.3, LGT, 4));
  put(GA, cyl(0.06, 0.06, 1.0, 5), LGT, [0, 14.2, SZ]);
  put(root, tor(1.55, 0.16, 5, 22), GOLD, [0, 14.75, SZ], [Math.PI / 2 - 0.25, 0, 0]);
  put(GB, tor(1.38, 0.08, 4, 22), WHT, [0, 14.75, SZ], [Math.PI / 2 - 0.25, 0, 0]); }

// ---------- THE GIANT HALO: a gold sunburst ring behind the console ----------
const HY = 10.3, HZ = -8.35, HR = 5.0;
put(root, tor(HR, 0.36, 6, 48), GOLD, [0, HY, HZ]);
put(GB, tor(HR - 0.5, 0.16, 4, 48), WHT, [0, HY, HZ + 0.05]);
put(root, tor(HR - 0.85, 0.12, 4, 48), GOLD2, [0, HY, HZ]);
put(GC, tor(HR - 1.2, 0.07, 4, 48), PNK, [0, HY, HZ + 0.05]); // rainbow light rings inside the halo
put(GD, tor(HR - 1.42, 0.07, 4, 48), CYN, [0, HY, HZ + 0.05]);
for (let i = 0; i < 28; i++) {
  const a = i / 28 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), L = i % 2 ? 0.55 : 0.95;
  if (sn < -0.55) continue; // (the bottom of the ring is hidden behind the console)
  spike(root, [c * (HR + 0.25), HY + sn * (HR + 0.25), HZ], [c, sn, 0], L, 0.2, GOLD, 4);
  if (i % 2 === 0) put(GA, ball(0.13, 0), LGT, [c * (HR + 0.25 + L), HY + sn * (HR + 0.25 + L), HZ]);
}
for (let i = 0; i < 16; i++) { // thin rays of light filling the ring above the console
  const a = i / 16 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
  if (sn < 0.15) continue;
  limb(GA, [c * 2.6, HY + sn * 2.6, HZ], [c * (HR - 0.6), HY + sn * (HR - 0.6), HZ], 0.07, 0.11, LGT, 4);
}
mir((s) => limb(root, [s * 2.9, 6.6, -7.05], [s * 3.6, 6.8, HZ], 0.2, 0.2, GOLD2, 6)); // braces to the towers

// ---------- THREE PAIRS OF ANGEL WINGS ----------
const feather = (R0, d, n, L, w, z, m) => { // a kite-shaped feather from R0 along d (n = its side vector)
  const P = (t, k) => [R0[0] + d[0] * L * t + n[0] * k, R0[1] + d[1] * L * t + n[1] * k, R0[2] + d[2] * L * t + z];
  slab(root, [P(0.1, 0), P(0.32, w * 0.9), P(0.8, w), P(1, 0.15 * w), P(0.62, -w * 0.45)], 0.18, m); // a broad feather with a rounded leading edge
};
const wingFan = (s, R0, fan, dz, cols, tip, wd) => {
  put(root, ball(0.75, 1), GOLD, R0);
  fan.forEach(([a, L], k) => {
    const r = a * DEG, d = [s * Math.cos(r), Math.sin(r), dz], n = [-s * Math.sin(r), Math.cos(r), 0];
    feather(R0, d, n, L, wd, 0.07 * k, cols[k % cols.length]); // primary
    feather(R0, d, n, L * 0.56, wd * 0.85, 0.07 * k + 0.17, k % 2 ? GOLD : GOLD2); // gold covert over its root
    limb(root, [R0[0] + d[0] * L * 0.4, R0[1] + d[1] * L * 0.4, R0[2] + d[2] * L * 0.4 + 0.07 * k + 0.12], [R0[0] + d[0] * L * 0.46, R0[1] + d[1] * L * 0.46, R0[2] + d[2] * L * 0.46 + 0.07 * k + 0.12], 0.2, 0.2, RB[k % 6], 5); // rainbow band
    if (tip) put(tip[0], ball(0.14, 0), tip[1], [R0[0] + d[0] * L * 0.96, R0[1] + d[1] * L * 0.96, R0[2] + d[2] * L * 0.96 + 0.07 * k + 0.1]);
  });
};
mir((s) => {
  wingFan(s, [s * 4.25, 8.3, -6.1], [[90, 7.2], [82, 7.5], [74, 7.4], [66, 7.0], [58, 6.5], [50, 6.1], [42, 5.8], [35, 5.5], [28, 5.2]], 0.06, [MAR, MAR2], [GA, LGT], 0.95); // upper, the biggest
  wingFan(s, [s * 4.25, 6.6, -5.5], [[30, 5.3], [22, 5.0], [14, 4.8], [6, 4.7], [-2, 4.6], [-10, 4.6], [-18, 4.6]], 0.1, [MAR2, MAR], [GD, CYN], 0.85); // middle, straight out
  wingFan(s, [s * 4.25, 4.9, -4.9], [[-28, 4.3], [-38, 4.15], [-48, 4.0], [-58, 3.85], [-68, 3.6]], 0.35, [MAR, MAR3], [GC, PNK], 0.75); // lower, sweeping down and back
});

// ---------- THE DOUBLE ARCH over the back ----------
const AZ = 5.8, AY = 5.1;
RB.forEach((m, k) => put(root, tor(4.65 + (5 - k) * 0.2, 0.1, 4, 28, Math.PI, 5.5), m, [0, AY, AZ]));
put(GB, tor(4.5, 0.08, 4, 28, Math.PI, 6.5), WHT, [0, AY, AZ]);
put(root, tor(5.92, 0.17, 4, 28, Math.PI, 3.4), GOLD, [0, AY, AZ]);
put(root, tor(6.55, 0.36, 5, 30, Math.PI, 1.6), GOLD, [0, AY, AZ]); // the outer gold arch
put(GA, tor(6.15, 0.08, 4, 30, Math.PI, 3.2), LGT, [0, AY, AZ]);
for (let i = 1; i < 18; i++) { // sun rays round the outer arch
  const t = i / 18 * Math.PI, c = Math.cos(t), sn = Math.sin(t);
  spike(root, [c * 6.8, AY + sn * 6.8, AZ], [c, sn, 0], i % 2 ? 0.55 : 0.9, 0.2, GOLD2, 4);
}
mir((s) => {
  bx(root, GOLD2, s * 4.25, s * 7.1, 0, 0.55, AZ - 1.05, AZ + 1.05); // plinth
  bx(root, MAR2, s * 4.4, s * 6.95, 0.55, 1.25, AZ - 0.9, AZ + 0.9);
  bx(root, GOLD, s * 4.35, s * 7.0, 1.25, 1.45, AZ - 0.95, AZ + 0.95);
  const X = s * 5.65;
  put(root, cyl(0.95, 0.95, 3.0, 10), MAR, [X, 2.9, AZ]); // fluted column (1.4 .. 4.4)
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; put(root, box(0.12, 2.7, 0.12), MAR3, [X + Math.cos(a) * 0.95, 2.9, AZ + Math.sin(a) * 0.95]); }
  put(root, cyl(1.25, 1.0, 0.5, 10), GOLD, [X, AY - 0.5, AZ]);
  bx(root, GOLD2, s * 4.3, s * 7.05, AY - 0.3, AY, AZ - 0.95, AZ + 0.95);
  gemG([X, 3.0, AZ + 1.0], 0.3, 0); gemG([X, 3.0, AZ - 1.0], 0.3, 2);
  // a small wing on each column top, sweeping out
  [[60, 2.6], [40, 2.4], [20, 2.1]].forEach(([a, L], k) => { const r = a * DEG; feather([s * 6.8, AY + 0.2, AZ], [s * Math.cos(r), Math.sin(r), 0], [-s * Math.sin(r), Math.cos(r), 0], L, 0.45, 0.1 * k, k % 2 ? MAR2 : MAR); });
});
// the radiant winged star keystone + two floating rings round it
{ const C = [0, AY + 7.35, AZ];
  put(root, cyl(0.7, 1.0, 0.7, 8), GOLD, [0, AY + 6.4, AZ]);
  const g = new T.OctahedronGeometry(1.0, 0); g.scale(1, 1.3, 0.8); put(GB, g, WHT, C);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; spike(GA, [Math.cos(a) * 0.55, C[1] + Math.sin(a) * 0.7, AZ], [Math.cos(a), Math.sin(a), 0], i % 2 ? 0.7 : 1.25, 0.24, LGT, 4); }
  mir((s) => [[35, 2.6], [15, 2.3], [-5, 1.9]].forEach(([a, L], k) => { const r = a * DEG; feather([s * 1.0, C[1] - 0.3, AZ], [s * Math.cos(r), Math.sin(r), 0], [-s * Math.sin(r), Math.cos(r), 0], L, 0.42, -0.15 + 0.08 * k, k % 2 ? GOLD : MAR); }));
  put(GC, tor(1.85, 0.07, 4, 26), PNK, C, [1.1, 0.4, 0]);
  put(GD, tor(2.05, 0.07, 4, 26), CYN, C, [1.1, -0.5, 0.3]); }

// ---------- GOLD THRUSTERS at the back with rainbow fire ----------
mir((s) => {
  put(root, cylZ(0.7, 1.4, 10), GOLD, [s * 3.45, 1.7, 7.0]);
  put(root, cylZ(0.82, 0.3, 10), GOLD2, [s * 3.45, 1.7, 6.4]);
  { const g = cyl(0.58, 0.8, 0.6, 10); g.rotateX(Math.PI / 2); put(root, g, GOLD3, [s * 3.45, 1.7, 7.9]); }
  put(GC, cylZ(0.5, 0.12, 10), PNK, [s * 3.45, 1.7, 8.22]);
  put(GD, cylZ(0.26, 0.14, 8), CYN, [s * 3.45, 1.7, 8.27]);
  bx(root, MAR3, s * 2.9, s * 4.0, 0, 1.0, 6.4, 7.6);
});

fx('body', [0, HY + HR, HZ], 'glitter', { color: 0xffe680, color2: 0xffffff, rate: 12, light: 8 });
fx('body', [0, AY + 7.35, AZ], 'stars', { color: 0xffffff, color2: 0xff9ae8, rate: 10, light: 7 });
mir((s) => fx('body', [s * 3.45, 1.7, 8.5], 'flame', { color: 0xff6ad5, color2: 0x6af0ff, rate: 12, size: [0.5, 0.1] }));
// ==== MODEL END
