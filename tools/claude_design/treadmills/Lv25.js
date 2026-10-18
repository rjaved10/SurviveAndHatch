// META {"name":"Treadmill Lv25 Shadow Emperor","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff3ac8","bg":"#0c0812","cam":[19,12,21],"look":[0,6.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV25 SHADOW EMPEROR: black obsidian and hot pink. A GIANT CROWNED SKULL sits on the console glaring
// down at the runner with blazing pink eyes, jaws open on a pink glow, a black spiked crown on its head and a DARK
// HALO of blades behind it. Two colossal SHADOW HANDS rise out of the ground at the back corners and curl their
// clawed fingers over the belt until the pink claw tips almost meet, a heavy chain sagging between their wrists;
// smaller shadow hands claw up out of the pods. Tattered shadow WINGS with violet-lit bones spread from the
// towers, and two emperor's STAFFS with caged pink orbs stand at the front corners.
// Glow: A hot pink (eyes, cracks, claws, orbs), B violet (wing bones, halo), C white-pink (cores), D deep purple (shadow fire).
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
const SH = S(0x14101c), SH2 = S(0x231a30), SH3 = S(0x3b2d4e), MET = S(0x5a4870), BONE = S(0xe6dcc8), BONE2 = S(0xb9ad98),
  PNK = S(0xd8329f), DARK = P(0x050307);
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC'), GD = glowJ('GlowD');
const PINK = G(0xff3ac8), VIOL = G(0xa04aff), CORE = G(0xffb8ec), DPUR = G(0x6a2aff);
const H = 2.5;
chassis({ M: SH2, M2: SH, TR: MET, DK: SH, HS: SH, GR: SH3, H });

// a shadow hand: palm at P (blob), fingers [base, mid, mid, tip] lists, claws glow pink
const finger = (pts, r1, r2) => {
  chain(root, pts, r1, r2, SH2, 5);
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  spike(GA, b, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], r2 * 3.4, r2 * 0.95, PINK, 5);
};
// a little skull: bone dome, dark sockets with pink eyes; faces along +z or -z (fz) or +-x (fx)
const miniSkull = (c, r, nx, nz) => {
  put(root, blob(r, r * 0.9, r, 1), BONE, c);
  put(root, blob(r * 0.7, r * 0.4, r * 0.7, 0), BONE2, [c[0] + nx * r * 0.35, c[1] - r * 0.7, c[2] + nz * r * 0.35]);
  [-1, 1].forEach((e) => {
    const p = [c[0] + nx * r * 0.82 + (nz ? e * r * 0.38 : 0), c[1] + r * 0.05, c[2] + nz * r * 0.82 + (nx ? e * r * 0.38 : 0)];
    put(root, blob(r * 0.27, r * 0.24, r * 0.27, 0), DARK, p);
    put(GA, ball(r * 0.14, 0), PINK, [p[0] + nx * r * 0.1, p[1], p[2] + nz * r * 0.1]);
  });
};

// ---------- PODS: pink cracks, spikes, mini skulls, small shadow hands clawing up ----------
mir((s) => {
  bx(GA, PINK, s * 2.5, s * 2.64, H + 0.22, H + 0.3, -5.4, 6.0);
  bx(root, PNK, s * 4.3, s * 4.6, 0.05, 0.3, -5.5, 6.0);
  // a jagged pink crack running down the outer panel
  const CR = [[-5.0, 1.2], [-3.9, 1.8], [-2.9, 0.9], [-1.5, 1.6], [-0.2, 0.7], [1.0, 1.7], [2.4, 1.0], [3.6, 1.9], [5.2, 1.1]];
  for (let i = 0; i < CR.length - 1; i++) limb(GA, [s * 4.57, CR[i][1], CR[i][0]], [s * 4.57, CR[i + 1][1], CR[i + 1][0]], 0.07, 0.07, PINK, 4);
  [-3.2, 3.4].forEach((z) => miniSkull([s * 4.75, 1.3, z], 0.5, s, 0));
  for (let k = 0; k < 5; k++) spike(root, [s * 4.4, H + 0.15, -4.6 + k * 2.4], [s * 0.6, 1, 0.3], 0.9, 0.24, SH3, 4);
  // a shadow hand clawing up out of the pod
  const PC = [s * 3.5, H + 0.7, 1.4];
  limb(root, [s * 3.5, H, 1.6], PC, 0.42, 0.38, SH2, 7);
  put(root, blob(0.5, 0.55, 0.6, 1), SH2, [PC[0], PC[1] + 0.3, PC[2]]);
  [-0.42, -0.14, 0.14, 0.42].forEach((dz, k) => finger(curvePts([[PC[0], PC[1] + 0.7, PC[2] + dz], [PC[0] + s * 0.25, PC[1] + 1.5 + (k % 3 ? 0.2 : 0), PC[2] + dz * 1.4], [PC[0] + s * 0.05, PC[1] + 2.2 + (k % 3 ? 0.25 : 0), PC[2] + dz * 1.6 - 0.3]], 3), 0.15, 0.1));
  finger([[PC[0] - s * 0.35, PC[1] + 0.3, PC[2] - 0.3], [PC[0] - s * 0.55, PC[1] + 0.9, PC[2] - 0.7]], 0.14, 0.1);
});

// ---------- CONSOLE trim ----------
bx(root, PNK, -4.2, 4.2, 2.3, 2.45, -7.9, -6.5);
bx(root, MET, -4.2, 4.2, 8.2, 8.4, -7.2, -4.9);
tbx(GA, PINK, 6.2, 0.1, 0.1, 0, 2.06, 0.14);
tbx(GA, PINK, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GA, PINK, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
mir((s) => { bx(GA, PINK, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0); miniSkull([s * 4.15, 5.7, -5.75], 0.45, s, 0); });
miniSkull([0, 1.35, -7.95], 0.62, 0, -1); // a skull on the nose
// the back of the console: a pink sigil
{ put(root, cyl(1.4, 1.4, 0.16, 6), MET, scr(0, 0.1, -1.68), [70 * DEG, 0, 0]);
  put(root, cyl(1.15, 1.15, 0.14, 6), SH, scr(0, 0.1, -1.75), [70 * DEG, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 2, b = a + Math.PI * 2 / 3 * 1;
    limb(GA, scr(Math.cos(a) * 0.95, 0.1 + Math.sin(a) * 0.95, -1.86), scr(Math.cos(b) * 0.95, 0.1 + Math.sin(b) * 0.95, -1.86), 0.07, 0.07, PINK, 4); }
  put(GC, ball(0.25, 1), CORE, scr(0, 0.1, -1.88)); }

// ---------- THE GIANT CROWNED SKULL on the console ----------
const SKY = 11.2, SKZ = -6.0;
const sk = (th, ph, k) => [Math.cos(ph) * Math.sin(th) * 2.3 * (k || 1.02), SKY + 0.4 + Math.cos(th) * 2.1 * (k || 1.02), SKZ + Math.sin(ph) * Math.sin(th) * 2.2 * (k || 1.02)];
// vertebrae holding it up off the visor
[[0, 8.7, -6.7, 1.0], [0, 9.3, -7.1, 0.9]].forEach(([x, y, z, r]) => put(root, blob(r * 1.3, r * 0.5, r, 1), SH3, [x, y, z]));
put(root, blob(2.3, 2.1, 2.2, 2), BONE, [0, SKY + 0.4, SKZ]); // cranium
put(root, box(3.6, 0.5, 0.9), BONE2, [0, SKY + 1.05, SKZ + 1.65], [0.2, 0, 0]); // brow ridge
mir((s) => {
  put(root, blob(0.78, 0.46, 0.45, 1), DARK, [s * 0.88, SKY + 0.35, SKZ + 1.95], [0, 0, -s * 0.38]); // angular sockets
  put(GA, blob(0.42, 0.17, 0.18, 1), PINK, [s * 0.86, SKY + 0.3, SKZ + 2.2], [0, 0, -s * 0.38]); // slit eyes
  put(GC, blob(0.18, 0.07, 0.08, 1), CORE, [s * 0.84, SKY + 0.3, SKZ + 2.36], [0, 0, -s * 0.38]);
  put(root, box(1.05, 0.22, 0.4), SH, [s * 0.92, SKY + 0.88, SKZ + 2.05], [0.15, 0, -s * 0.38]); // angry brow
  put(root, blob(0.55, 0.42, 0.6, 1), BONE2, [s * 1.45, SKY - 0.55, SKZ + 1.3]); // cheekbones
  put(root, blob(0.45, 0.7, 0.9, 1), BONE2, [s * 2.05, SKY + 0.1, SKZ + 0.2]); // temples
});
slab(root, [[0, SKY - 0.25, SKZ + 2.25], [-0.32, SKY - 0.85, SKZ + 2.12], [0.32, SKY - 0.85, SKZ + 2.12]], 0.22, DARK); // nose hole
put(root, box(2.3, 0.5, 1.3), BONE, [0, SKY - 1.2, SKZ + 1.35]); // upper jaw
for (let i = 0; i < 7; i++) put(root, box(0.26, 0.42, 0.22), BONE, [-0.9 + i * 0.3, SKY - 1.58, SKZ + 1.88]);
put(GA, blob(0.95, 0.35, 0.7, 1), PINK, [0, SKY - 1.85, SKZ + 1.2]); // the pink glow in the open mouth
put(root, box(2.1, 0.45, 1.4), BONE2, [0, SKY - 2.3, SKZ + 1.15], [0.22, 0, 0]); // lower jaw, dropped open
for (let i = 0; i < 6; i++) put(root, box(0.24, 0.36, 0.2), BONE, [-0.75 + i * 0.3, SKY - 1.98, SKZ + 1.72], [0.22, 0, 0]);
mir((s) => put(root, box(0.3, 1.2, 0.5), BONE2, [s * 1.05, SKY - 1.75, SKZ + 0.75])); // jaw hinges
// glowing cracks over the cranium
[[[0.35, 0.6], [0.6, 1.0], [0.8, 0.7], [1.0, 1.1]], [[0.3, 2.3], [0.55, 2.1], [0.7, 2.5]], [[0.4, -0.2], [0.65, 0.2], [0.9, -0.1]]].forEach((cr) => {
  for (let i = 0; i < cr.length - 1; i++) limb(GA, sk(cr[i][0], cr[i][1]), sk(cr[i + 1][0], cr[i + 1][1]), 0.06, 0.06, PINK, 4);
});
// the black spiked CROWN
const CRY = SKY + 1.6;
{ const g = cyl(1.98, 2.08, 0.7, 14); g.scale(1, 1, 0.95); put(root, g, SH, [0, CRY, SKZ]); }
{ const g = cyl(2.1, 2.1, 0.16, 14); g.scale(1, 1, 0.95); put(root, g, PNK, [0, CRY - 0.32, SKZ]); }
for (let i = 0; i < 10; i++) {
  const a = i / 10 * Math.PI * 2, x = Math.sin(a) * 2.0, z = SKZ + Math.cos(a) * 1.9;
  const tall = i === 0 ? 2.2 : (i % 2 ? 1.1 : 1.5);
  spike(root, [x, CRY + 0.3, z], [Math.sin(a) * 0.3, 1, Math.cos(a) * 0.3], tall, 0.34, SH3, 4);
  put(GA, new T.OctahedronGeometry(0.17, 0), PINK, [x * 1.07, CRY, z + Math.cos(a) * 0.12]);
}
put(GA, ball(0.36, 1), PINK, [0, CRY + 2.65, SKZ + 2.55]); // orb on the tallest (front) spike
put(GC, ball(0.16, 1), CORE, [0, CRY + 2.65, SKZ + 2.85]);
// the DARK HALO of blades behind the skull
{ const C = [0, SKY + 0.6, SKZ - 2.7];
  limb(root, [0, SKY + 0.6, SKZ - 1.6], C, 0.3, 0.3, SH3, 6);
  put(GB, tor(3.0, 0.14, 4, 36), VIOL, C);
  put(root, tor(3.25, 0.12, 4, 36), SH3, C);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), L = i % 2 ? 1.1 : 1.6;
    slab(root, [[C[0] + c * 3.1 - sn * 0.32, C[1] + sn * 3.1 + c * 0.32, C[2]], [C[0] + c * (3.1 + L) + sn * 0.1, C[1] + sn * (3.1 + L) - c * 0.1, C[2]], [C[0] + c * 3.1 + sn * 0.32, C[1] + sn * 3.1 - c * 0.32, C[2]]], 0.16, i % 2 ? SH3 : SH2);
  } }

// ---------- TATTERED SHADOW WINGS ----------
mir((s) => {
  const SHd = [s * 4.1, 7.3, -6.2], EL = [s * 5.9, 10.6, -5.9], WR = [s * 6.8, 12.6, -5.5];
  const F = [[s * 8.2, 15.3, -5.0], [s * 8.45, 12.4, -4.6], [s * 8.4, 9.2, -4.2], [s * 8.0, 6.4, -3.9], [s * 6.6, 4.5, -3.8]];
  put(root, ball(0.85, 1), SH3, SHd);
  limb(root, SHd, EL, 0.45, 0.36, SH3, 7); limb(GB, SHd, EL, 0.12, 0.1, VIOL, 4);
  limb(root, EL, WR, 0.36, 0.3, SH3, 7);
  put(root, ball(0.4, 1), SH3, EL); put(root, ball(0.36, 1), SH3, WR);
  spike(GA, WR, [-s * 0.3, 1, -0.3], 1.0, 0.2, PINK, 5);
  F.forEach((f) => { limb(root, WR, f, 0.2, 0.09, SH3, 6); limb(GB, lerp3(WR, f, 0.1), lerp3(WR, f, 0.85), 0.08, 0.05, VIOL, 4); spike(root, f, [f[0] - WR[0], f[1] - WR[1], f[2] - WR[2]], 0.6, 0.12, SH3, 4); });
  const tri = (a, b, c, m) => slab(root, [a, b, c], 0.12, m);
  const edge = [EL, ...F, [s * 4.3, 4.6, -5.4]];
  for (let k = 0; k < edge.length - 1; k++) { // deeply torn scallops between the bones
    const a = edge[k], b = edge[k + 1], m = lerp3(lerp3(a, b, 0.5), WR, 0.42);
    tri(WR, a, m, k % 2 ? SH2 : SH);
    tri(WR, m, b, k % 2 ? SH : SH2);
    const tear = lerp3(lerp3(a, b, 0.5), WR, 0.15); // a tattered tongue hanging into the tear
    tri(lerp3(a, m, 0.5), tear, lerp3(m, b, 0.5), SH2);
  }
  tri(SHd, EL, WR, SH);
});

// ---------- THE COLOSSAL SHADOW HANDS: rising out of the ground at the back, fingers curled over the belt ----------
mir((s) => {
  const ARM = curvePts([[s * 5.4, 0.3, 6.0], [s * 5.45, 3.8, 5.9], [s * 5.0, 7.4, 5.7], [s * 4.55, 8.9, 5.6]], 4);
  put(root, blob(1.6, 0.5, 1.5, 1), SH2, [s * 5.4, 0.56, 6.0]); // the shadow pool it rises from
  put(GD, blob(1.25, 0.12, 1.2, 1), DPUR, [s * 5.4, 0.74, 6.0]);
  chain(root, ARM, 1.05, 0.82, SH2, 8);
  ARM.forEach((p, i) => { if (i > 0 && i < ARM.length - 1) { // ragged shadow wisps peeling off the arm
    spike(root, [p[0] + s * 0.7, p[1], p[2] + 0.3], [s * 1, -0.6, 0.5], 1.1, 0.28, SH, 4);
    spike(root, [p[0], p[1] - 0.2, p[2] + 0.75], [s * 0.3, -0.5, 1], 0.9, 0.24, SH, 4);
  } });
  for (let i = 0; i < ARM.length - 2; i++) limb(GA, [ARM[i][0] - s * 0.92, ARM[i][1], ARM[i][2] - 0.2], [ARM[i + 1][0] - s * 0.82, ARM[i + 1][1], ARM[i + 1][2] + 0.15], 0.07, 0.07, PINK, 4); // a pink vein
  put(root, tor(1.0, 0.22, 5, 14), MET, [s * 4.9, 7.6, 5.7], [Math.PI / 2, 0, s * 0.3]); // shackle
  put(root, blob(0.85, 1.05, 1.2, 1), SH2, [s * 4.35, 9.6, 5.6], [0, 0, s * 0.35]); // palm
  [[-0.8, 1.15, 12.2], [-0.27, 0.75, 12.9], [0.27, 0.8, 12.75], [0.8, 1.25, 12.0]].forEach(([dz, tx, ty]) =>
    finger(curvePts([[s * 4.0, 10.4, 5.6 + dz], [s * 3.55, 11.7, 5.6 + dz * 1.15], [s * 2.6, 12.6, 5.6 + dz * 1.2], [s * tx, ty, 5.6 + dz * 1.1]], 4), 0.36, 0.2));
  finger(curvePts([[s * 3.8, 9.4, 4.75], [s * 3.15, 10.0, 4.1], [s * 2.75, 10.9, 3.75]], 3), 0.32, 0.2); // thumb
});
// a heavy chain sagging between the wrists
{ const N = 19;
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = -4.3 + t * 8.6, y = 9.5 - 0.5 * (1 - (x / 4.3) * (x / 4.3));
    put(root, tor(0.24, 0.07, 4, 8), MET, [x, y, 5.05], i % 2 ? [0, Math.PI / 2, 0] : [Math.PI / 2, 0, Math.PI / 2]);
  } }

// ---------- THE EMPEROR'S STAFFS at the front corners ----------
mir((s) => {
  const X = s * 5.1, Z = -7.6;
  put(root, cyl(0.6, 0.75, 0.4, 6), MET, [X, 0.25, Z]);
  limb(root, [X, 0.4, Z], [X, 12.4, Z], 0.16, 0.16, SH3, 6);
  [3.0, 6.5, 9.6].forEach((y) => put(root, cyl(0.26, 0.26, 0.3, 6), PNK, [X, y, Z]));
  miniSkull([X, 11.4, Z], 0.48, 0, 1);
  put(GA, ball(0.55, 1), PINK, [X, 13.25, Z]);
  put(GC, ball(0.25, 1), CORE, [X, 13.25, Z + 0.4]);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; chain(root, curvePts([[X, 12.3, Z], [X + Math.cos(a) * 0.75, 12.9, Z + Math.sin(a) * 0.75], [X + Math.cos(a) * 0.55, 13.8, Z + Math.sin(a) * 0.55], [X + Math.cos(a) * 0.15, 14.2, Z + Math.sin(a) * 0.15]], 4), 0.1, 0.05, SH3, 4); }
});

fx('body', [0, CRY + 2.7, SKZ + 2.5], 'souls', { color: 0xff3ac8, color2: 0x6a2aff, rate: 8, light: 7 });
fx('body', [0, SKY + 0.3, SKZ + 2.4], 'aura', { color: 0xff3ac8, color2: 0x3a0a3a, rate: 3, size: [1.6, 2.4] });
mir((s) => fx('body', [s * 5.1, 13.25, -7.6], 'flame', { color: 0xff3ac8, color2: 0xa04aff, rate: 12, size: [0.55, 0.1], light: 5 }));
// ==== MODEL END
