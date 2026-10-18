// META {"name":"Treadmill Lv21 Mythic","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff6ae0","bg":"#1a1430","cam":[17,11,19],"look":[0,5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV21 MYTHIC: a machine cut from living prism crystal. Pearly lavender crystal body trimmed in gold, a
// six-band RAINBOW running down both pods and over the visor, clusters of crystal growing out of the pods with
// glowing tips, CRYSTAL WINGS of five long prism shards fanning out of the console towers, a six-band rainbow
// arch over the back crowned by a giant prism, a jewelled gold crown on the console holding a floating prism on a
// beam of light inside a glowing ring, and twin crystal boosters at the back.
// Glow: A pink (gems, crystal tips), B cyan (trim lines, arch edge), C gold (beams, crown), D violet (boosters, cores).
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
const CRY = S(0xd3d8ff), CRY2 = S(0xa9b1f0), CRY3 = S(0x7d7fd8), GOLD = S(0xffc93a), GOLD2 = S(0xd9961a),
  DECK = S(0x3a3560), HOUS = S(0x2a2650);
const PAST = [S(0xff86bd), S(0xffad6e), S(0xffe070), S(0x7fe6a6), S(0x82bcff)];
const RB = [S(0xff4d6d), S(0xff9a2e), S(0xffe14a), S(0x45d97a), S(0x3fa0ff), S(0x9a5bff)];
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC'), GD = glowJ('GlowD');
const PINK = G(0xff6ae0), CYAN = G(0x6af2ff), GLD = G(0xffe58a), VIO = G(0xc08bff);

chassis({ M: CRY, M2: CRY2, TR: GOLD, DK: DECK, HS: HOUS, GR: CRY3, H: 2.3 });
const H = 2.3;

// ---------- PODS: rainbow bands, glow trim, crystal clusters ----------
mir((s) => {
  RB.forEach((m, k) => bx(root, m, s * 4.55, s * 4.62, 0.38 + k * 0.27, 0.62 + k * 0.27, -5.2, 5.7));
  bx(GB, CYAN, s * 2.5, s * 2.66, H + 0.22, H + 0.32, -5.5, 6.0); // glowing inner edge along the belt
  bx(GB, CYAN, s * 4.4, s * 4.5, H + 0.22, H + 0.32, -5.5, 6.0);
  // crystal clusters growing out of the pod tops, glowing tips
  [-0.4, 2.6].forEach((z, i) => {
    put(root, blob(0.9, 0.45, 0.9, 1), CRY3, [s * 3.5, H + 0.25, z]);
    crystal(root, [s * 3.5, H + 0.2, z], [s * 0.35, 1, 0.05], 2.9 - i * 0.3, 0.36, CRY, PINK, GA);
    crystal(root, [s * 3.7, H + 0.2, z + 0.45], [s * 0.85, 1, 0.45], 1.7, 0.26, CRY2, CYAN, GB);
    crystal(root, [s * 3.3, H + 0.2, z - 0.45], [s * 0.4, 1, -0.6], 1.5, 0.22, CRY2, PINK, GA);
  });
  // gems on the outer panel
  [-4.2, 4.6].forEach((z) => { put(root, cyl(0.42, 0.42, 0.12, 8), GOLD, [s * 4.64, 1.15, z], [0, 0, Math.PI / 2]); gemO(GA, [s * 4.72, 1.15, z], 0.3, PINK, 1.3); });
});

// ---------- CONSOLE: towers, nose, visor rainbow, glow trim ----------
mir((s) => {
  bx(GB, CYAN, s * 3.98, s * 4.06, 0.6, 7.2, -4.62, -4.5); // tower front edge lines
  bx(GB, CYAN, s * 2.66, s * 2.74, 3.7, 7.2, -4.62, -4.5);
  put(root, cyl(0.5, 0.5, 0.14, 8), GOLD, [s * 4.05, 5.6, -5.75], [0, 0, Math.PI / 2]);
  gemO(GA, [s * 4.14, 5.6, -5.75], 0.36, PINK, 1.4);
  // crystal shoulder spikes on the towers
  crystal(root, [s * 3.6, 7.6, -6.6], [s * 0.6, 1, -0.4], 1.6, 0.3, CRY2, CYAN, GB);
});
RB.forEach((m, k) => bx(root, m, -4.0, 4.0, 7.46 + k * 0.12, 7.56 + k * 0.12, -5.06, -4.98)); // rainbow on the visor front
bx(root, GOLD, -4.2, 4.2, 8.2, 8.4, -7.2, -4.9); // gold top trim
tbx(GB, CYAN, 6.2, 0.1, 0.1, 0, 2.06, 0.14); // a glowing line round the bezel
tbx(GB, CYAN, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GB, CYAN, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
// nose: gold band, a big jewel in a gold bezel, rainbow under it
bx(root, GOLD, -4.2, 4.2, 2.3, 2.5, -7.9, -6.5);
put(root, cyl(0.85, 0.85, 0.2, 8), GOLD, [0, 1.25, -7.85], [Math.PI / 2, 0, 0]);
gemO(GA, [0, 1.25, -8.0], 0.62, PINK, 1.3);
mir((s) => RB.forEach((m, k) => bx(root, m, s * 1.2, s * 3.9, 0.3 + k * 0.14, 0.4 + k * 0.14, -7.86, -7.8)));

// the back of the console: a gold sun emblem with a pink jewel and rainbow rays
{ const c = scr(0, 0.1, -1.68); put(root, cyl(1.25, 1.25, 0.16, 12), GOLD, c, [70 * DEG, 0, 0]);
  put(GA, new T.OctahedronGeometry(0.62, 0), PINK, scr(0, 0.1, -1.95));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const p = scr(Math.cos(a) * 1.75, 0.1 + Math.sin(a) * 1.55, -1.7);
    put(root, box(0.2, 0.75, 0.1), RB[i % 6], p, [TL, 0, a - Math.PI / 2]); } }
// crystal SPIRES rising off the tower tops + crystal clusters on the nose corners
mir((s) => {
  put(root, blob(0.95, 0.5, 0.95, 1), CRY3, [s * 3.35, 8.35, -6.4]);
  crystal(root, [s * 3.35, 8.3, -6.4], [s * 0.12, 1, -0.08], 4.2, 0.46, CRY, PINK, GA);
  crystal(root, [s * 3.75, 8.3, -6.0], [s * 0.6, 1, 0.1], 2.4, 0.3, CRY2, CYAN, GB);
  crystal(root, [s * 2.95, 8.3, -6.9], [s * 0.2, 1, -0.6], 2.0, 0.28, CRY2, CYAN, GB);
  put(root, tor(0.6, 0.12, 4, 12), GOLD, [s * 3.37, 9.5, -6.42], [Math.PI / 2, 0, 0]);
  crystal(root, [s * 3.7, 2.3, -7.3], [s * 0.5, 1, -0.5], 1.9, 0.3, CRY, PINK, GA);
  crystal(root, [s * 3.2, 2.3, -7.5], [s * 0.1, 1, -0.7], 1.3, 0.22, CRY2, CYAN, GB);
  // glow lines + gold ribs on the tower fronts (-Z faces)
  bx(GB, CYAN, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0);
  bx(GB, CYAN, s * 3.75, s * 3.85, 0.6, 7.2, -7.08, -7.0);
  [1.0, 5.2].forEach((y) => bx(root, GOLD, s * 2.7, s * 4.1, y, y + 0.3, -7.12, -4.45));
});
// ---------- CROWN on the visor + the floating prism on a beam of light ----------
const CZ = -6.05, CY = 8.4;
{ const g = cyl(1.55, 1.45, 0.75, 12); g.scale(1.35, 1, 0.85); put(root, g, GOLD, [0, CY + 0.37, CZ]); }
{ const g = cyl(1.62, 1.62, 0.18, 12); g.scale(1.35, 1, 0.85); put(root, g, GOLD2, [0, CY + 0.1, CZ]); }
for (let i = 0; i < 9; i++) {
  const a = i / 9 * Math.PI * 2, x = Math.sin(a) * 1.5 * 1.35, z = CZ - Math.cos(a) * 1.5 * 0.85;
  const tall = i === 0 ? 1.5 : (i % 2 ? 0.9 : 1.15);
  spike(root, [x, CY + 0.7, z], [Math.sin(a) * 0.25, 1, -Math.cos(a) * 0.2], tall, 0.3, GOLD, 4);
  gemO(i % 2 ? GA : GB, [x * 1.02, CY + 0.42, z - Math.cos(a) * 0.06], 0.17, i % 2 ? PINK : CYAN, 1.2);
}
put(root, cyl(0.4, 0.55, 0.5, 8), GOLD2, [0, CY + 0.95, CZ]);
put(GC, cyl(0.14, 0.14, 2.0, 6), GLD, [0, CY + 2.1, CZ]); // the beam of light
put(GC, tor(0.95, 0.1, 4, 20), GLD, [0, CY + 1.25, CZ], [Math.PI / 2, 0, 0]);
{ const g = new T.OctahedronGeometry(1.15, 0); g.scale(1, 1.65, 1); put(root, g, CRY, [0, CY + 4.2, CZ], [0, Math.PI / 4, 0]); }
{ const g = new T.OctahedronGeometry(0.55, 0); g.scale(1, 1.6, 1); put(GD, g, VIO, [0, CY + 4.2, CZ + 0.62], [0, Math.PI / 4, 0]); }
put(GA, tor(1.75, 0.09, 4, 28), PINK, [0, CY + 4.2, CZ], [0.25, 0, 0.35]); // a glowing ring round the prism
put(GB, tor(1.9, 0.07, 4, 28), CYAN, [0, CY + 4.2, CZ], [-0.3, 0, -0.4]);

// ---------- CRYSTAL WINGS: five long prism shards fanning from each tower ----------
mir((s) => {
  const R0 = [s * 4.0, 6.7, -5.9];
  put(root, ball(0.85, 1), GOLD, R0);
  gemO(GD, [s * 4.6, 6.7, -5.9], 0.45, VIO, 1.3);
  const tips = [];
  [[78, 6.4], [60, 6.7], [42, 6.3], [25, 5.4], [9, 4.3]].forEach(([a, L], k) => {
    const r = a * DEG, dir = [s * Math.cos(r), Math.sin(r), 0.12 + k * 0.03];
    const tip = crystal(root, R0, dir, L, 0.4 - k * 0.03, k % 2 ? CRY2 : CRY, k % 2 ? CYAN : PINK, k % 2 ? GB : GA);
    // gold collar part-way + a rainbow band on each shard
    put(root, ball(0.48 - k * 0.03, 1), GOLD2, lerp3(R0, tip, 0.18));
    limb(root, lerp3(R0, tip, 0.42), lerp3(R0, tip, 0.48), 0.43 - k * 0.03, 0.43 - k * 0.03, RB[k], 6);
    tips.push(tip);
  });
  // prism-glass membranes between the shards: the wing refracts a pastel rainbow
  for (let k = 0; k < tips.length - 1; k++) slab(root, s > 0 ? [R0, lerp3(R0, tips[k + 1], 0.9), lerp3(R0, tips[k], 0.9)] : [R0, lerp3(R0, tips[k], 0.9), lerp3(R0, tips[k + 1], 0.9)], 0.22, PAST[k]);
  // a lower fan of short shards under the wing
  [[-8, 3.0], [-24, 2.2]].forEach(([a, L], k) => crystal(root, [s * 4.0, 6.0, -5.9], [s * Math.cos(a * DEG), Math.sin(a * DEG), 0.1], L, 0.26, CRY3, k ? CYAN : PINK, k ? GB : GA));
});

// ---------- RAINBOW ARCH over the back with a giant prism on top ----------
const AZ = 5.0, AY = 4.8;
RB.forEach((m, k) => put(root, tor(4.65 + (5 - k) * 0.2, 0.1, 4, 26, Math.PI, 5), m, [0, AY, AZ]));
put(GB, tor(4.5, 0.08, 4, 26, Math.PI, 6), CYAN, [0, AY, AZ]);
put(root, tor(5.88, 0.15, 4, 26, Math.PI, 3.6), GOLD, [0, AY, AZ]);
mir((s) => {
  bx(root, GOLD2, s * 4.35, s * 5.95, 0, 0.5, AZ - 0.8, AZ + 0.8); // pedestal
  bx(root, CRY2, s * 4.5, s * 5.8, 0.5, AY - 0.25, AZ - 0.55, AZ + 0.55); // leg
  bx(root, GOLD, s * 4.4, s * 5.9, AY - 0.3, AY, AZ - 0.65, AZ + 0.65); // capital
  RB.forEach((m, k) => bx(root, m, s * (4.55 + k * 0.2), s * (4.75 + k * 0.2), 0.5, AY - 0.3, AZ - 0.58, AZ + 0.58));
  gemO(GA, [s * 5.15, 2.4, AZ + 0.68], 0.3, PINK, 1.3);
  gemO(GA, [s * 5.15, 2.4, AZ - 0.68], 0.3, PINK, 1.3);
  crystal(root, [s * 5.2, AY + 0.1, AZ], [s * 0.7, 1, 0], 1.4, 0.24, CRY, CYAN, GB);
});
{ const g = cyl(0.55, 0.85, 0.6, 8); put(root, g, GOLD, [0, AY + 6.1, AZ]); }
{ const g = new T.OctahedronGeometry(1.0, 0); g.scale(1, 1.6, 0.8); put(root, g, CRY, [0, AY + 7.8, AZ], [0, 0, 0]); }
{ const g = new T.OctahedronGeometry(0.45, 0); g.scale(1, 1.5, 1); put(GD, g, VIO, [0, AY + 7.8, AZ + 0.55]); put(GD, g, VIO, [0, AY + 7.8, AZ - 0.55]); }
mir((s) => crystal(root, [s * 0.5, AY + 6.3, AZ], [s * 0.9, 1, 0], 1.3, 0.24, CRY2, PINK, GA));

// ---------- CRYSTAL BOOSTERS at the back ----------
mir((s) => {
  put(root, cylZ(0.78, 1.6, 10), CRY2, [s * 3.45, 1.55, 7.0]);
  put(root, cylZ(0.86, 0.3, 10), GOLD, [s * 3.45, 1.55, 6.55]);
  put(root, cylZ(0.9, 0.3, 10), GOLD, [s * 3.45, 1.55, 7.75]);
  put(GD, cylZ(0.6, 0.12, 10), VIO, [s * 3.45, 1.55, 7.93]);
  put(GB, cylZ(0.3, 0.14, 8), CYAN, [s * 3.45, 1.55, 7.97]);
  bx(root, CRY3, s * 2.9, s * 4.0, 0, 0.8, 6.5, 7.6); // booster cradle
});

fx('body', [0, CY + 4.2, CZ], 'glitter', { color: 0xffffff, color2: 0xff9ae8, rate: 10, light: 6 });
mir((s) => fx('body', [s * 3.45, 1.55, 8.2], 'flame', { color: 0xc08bff, color2: 0x6af2ff, rate: 12, size: [0.5, 0.1] }));
// ==== MODEL END
