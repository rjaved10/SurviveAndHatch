// META {"name":"Treadmill Lv24 Cosmic Throne","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#9a6bff","bg":"#0a0c26","cam":[19,12,21],"look":[0,6.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV24 COSMIC THRONE: the runner runs toward a throne of the cosmos. A towering midnight-blue THRONE BACK
// rises behind the screen, framed in gold, full of glowing stars and a violet-pink nebula, crowned by a blazing sun;
// gold pillars topped with planets stand at its sides and a tilted gold ORBIT RING with riding moons circles it.
// Star-feather WINGS (midnight blades edged in gold, studded with stars) fan out of the towers. Over the back of the
// belt stands the GALAXY ARCH: gold rims round a glowing nebula band, four planets (one ringed) on gold stalks, and a
// spiral galaxy for a keystone. The armrest pods carry gold-linked constellations.
// Glow: A violet (nebula), B pink (nebula), C star gold (stars, sun), D cyan (edge lines, moons).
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
const SP = S(0x1b2366), SP2 = S(0x2d3a99), SP3 = S(0x10143d), GOLD = S(0xffc83a), GOLD2 = S(0xd18d14),
  PL1 = S(0xff8c3a), PL2 = S(0x3aa8ff), PL3 = S(0x6be07a), PL4 = S(0xf0506e), RING = S(0xf2d38a), PL5 = S(0xb07aff);
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC'), GD = glowJ('GlowD');
const NEB = G(0x9a6bff), NEB2 = G(0xff6ad0), STAR = G(0xffe39a), CYN = G(0x5ad8ff);
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return x - Math.floor(x); };
const H = 2.5;
chassis({ M: SP, M2: SP2, TR: GOLD, DK: SP3, HS: SP3, GR: SP3, H });
const twinkle = (par, p, r) => { const g = new T.OctahedronGeometry(r, 0); g.scale(1, 1.6, 0.6); return put(par, g, STAR, p); };

// ---------- ARMREST PODS: gold rail, constellations on the sides, planet finials ----------
mir((s) => {
  bx(GD, CYN, s * 2.5, s * 2.64, H + 0.22, H + 0.3, -5.4, 6.0);
  bx(root, GOLD2, s * 4.3, s * 4.6, 0.05, 0.35, -5.5, 6.0);
  // constellations: stars linked by gold lines on the outer panel
  const CON = [[-4.6, 1.9], [-3.3, 1.1], [-2.0, 1.6], [-0.8, 0.8], [0.6, 1.5], [2.0, 1.0], [3.2, 1.9], [4.6, 1.2]];
  CON.forEach(([z, y], i) => {
    twinkle(GC, [s * 4.6, y, z], 0.17 + (i % 3) * 0.04);
    if (i < CON.length - 1) { const [z2, y2] = CON[i + 1]; limb(root, [s * 4.58, y, z], [s * 4.58, y2, z2], 0.04, 0.04, GOLD, 4); }
  });
  // planet finials on the front corners of the armrests
  put(root, cyl(0.35, 0.5, 0.4, 8), GOLD, [s * 3.6, H + 0.42, -1.0]);
  put(root, ball(0.55, 1), s > 0 ? PL2 : PL4, [s * 3.6, H + 1.12, -1.0]);
  put(root, tor(0.8, 0.07, 4, 16), RING, [s * 3.6, H + 1.12, -1.0], [1.2, 0, s * 0.3]);
});

// ---------- THE THRONE BACK behind the screen ----------
const TZ = -6.6;
bx(root, SP2, -3.9, 3.9, 8.4, 12.6, TZ - 0.5, TZ + 0.5);
slab(root, [[-3.9, 12.5, TZ], [3.9, 12.5, TZ], [2.2, 14.2, TZ], [0, 14.9, TZ], [-2.2, 14.2, TZ]], 1.0, SP2); // pointed crest
bx(root, SP3, -3.3, 3.3, 8.9, 12.6, TZ + 0.45, TZ + 0.6); // starry inner panel (faces the runner)
slab(root, [[-3.3, 12.5, TZ + 0.52], [3.3, 12.5, TZ + 0.52], [1.85, 13.85, TZ + 0.52], [0, 14.45, TZ + 0.52], [-1.85, 13.85, TZ + 0.52]], 0.16, SP3);
// gold frame round it
[[-3.9, 8.4, -3.9, 12.5], [3.9, 8.4, 3.9, 12.5], [-3.9, 12.5, -2.2, 14.2], [-2.2, 14.2, 0, 14.9], [0, 14.9, 2.2, 14.2], [2.2, 14.2, 3.9, 12.5]].forEach(([x0, y0, x1, y1]) =>
  limb(root, [x0, y0, TZ + 0.55], [x1, y1, TZ + 0.55], 0.22, 0.22, GOLD, 6));
limb(root, [-3.9, 8.5, TZ + 0.55], [3.9, 8.5, TZ + 0.55], 0.2, 0.2, GOLD, 6);
// the nebula swirl + stars on the panel
[[-1.4, 10.4, 1.3, NEB, GA], [0.9, 11.4, 1.5, NEB2, GB], [0.2, 9.6, 0.9, NEB2, GB], [-0.6, 12.6, 0.9, NEB, GA]].forEach(([x, y, r, m, par]) =>
  put(par, blob(r * 1.2, r * 0.55, 0.08, 1), m, [x, y, TZ + 0.66], [0, 0, x * 0.4]));
for (let i = 0; i < 16; i++) twinkle(GC, [-3.0 + rnd(i) * 6.0, 9.1 + rnd(i + 30) * 4.6 - Math.abs(-3.0 + rnd(i) * 6.0) * 0.35, TZ + 0.72], 0.1 + rnd(i + 60) * 0.12);
// a crescent moon on the panel
put(root, cyl(0.85, 0.85, 0.12, 14), RING, [1.8, 9.7, TZ + 0.68], [Math.PI / 2, 0, 0]);
put(root, cyl(0.72, 0.72, 0.14, 14), SP3, [2.15, 9.85, TZ + 0.72], [Math.PI / 2, 0, 0]);
// the SUN on the crest
{ const C = [0, 14.55, TZ + 0.3];
  put(root, tor(1.05, 0.16, 5, 18), GOLD, C);
  put(GC, ball(0.85, 1), STAR, C);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; spike(root, [Math.cos(a) * 1.05, C[1] + Math.sin(a) * 1.05, C[2]], [Math.cos(a), Math.sin(a), 0], i % 2 ? 0.55 : 0.95, 0.2, GOLD, 4); } }
// the back of the throne (the -Z side): a gold sun emblem in a field of stars
bx(root, SP3, -3.3, 3.3, 8.9, 12.4, TZ - 0.62, TZ - 0.45);
put(root, cyl(1.5, 1.5, 0.16, 14), GOLD, [0, 10.7, TZ - 0.66], [Math.PI / 2, 0, 0]);
put(GC, ball(0.75, 1), STAR, [0, 10.7, TZ - 0.8]);
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; spike(root, [Math.cos(a) * 1.5, 10.7 + Math.sin(a) * 1.5, TZ - 0.66], [Math.cos(a), Math.sin(a), 0], 0.6, 0.18, GOLD, 4); }
for (let i = 0; i < 10; i++) twinkle(GC, [-3.0 + rnd(i + 90) * 6.0, 9.1 + rnd(i + 120) * 3.1, TZ - 0.68], 0.12);
// gold PILLARS at the throne's sides with planets on top
mir((s) => {
  const x = s * 4.55;
  put(root, cyl(0.62, 0.7, 0.5, 8), GOLD2, [x, 7.65, TZ]);
  limb(root, [x, 7.8, TZ], [x, 12.4, TZ], 0.42, 0.42, GOLD, 8);
  for (let k = 0; k < 3; k++) put(root, tor(0.47, 0.08, 4, 10), GOLD2, [x, 8.8 + k * 1.3, TZ], [Math.PI / 2, 0, 0]);
  put(root, cyl(0.7, 0.5, 0.4, 8), GOLD2, [x, 12.55, TZ]);
  put(root, ball(0.95, 1), s > 0 ? PL1 : PL5, [x, 13.65, TZ]);
  put(root, tor(1.5, 0.1, 4, 20), RING, [x, 13.65, TZ], [1.25, 0, s * 0.35]);
  put(GD, tor(1.25, 0.05, 3, 20), CYN, [x, 13.65, TZ], [1.25, 0, s * 0.35]);
});
// a tilted ORBIT RING round the throne top, moons riding it
{ const C = [0, 12.2, -5.7], rot = [1.25, 0.15, 0.18];
  put(root, tor(4.8, 0.13, 4, 44), GOLD, C, rot);
  put(GD, tor(4.6, 0.06, 3, 44), CYN, C, rot);
  const e = new T.Euler(rot[0], rot[1], rot[2]);
  [0.3, 2.3, 3.6, 5.1].forEach((t, i) => {
    const p = V(Math.cos(t) * 4.8, Math.sin(t) * 4.8, 0).applyEuler(e);
    put(i % 2 ? GD : root, ball(0.42, 1), i % 2 ? CYN : [PL3, RING][i / 2 | 0], [C[0] + p.x, C[1] + p.y, C[2] + p.z]);
  }); }

// ---------- STAR-FEATHER WINGS ----------
mir((s) => {
  const R0 = [s * 4.3, 7.3, -5.4];
  put(root, ball(0.9, 1), GOLD, R0);
  [[75, 7.4], [55, 7.1], [35, 5.6], [15, 4.6], [-5, 4.0]].forEach(([a, L], k) => {
    const r = a * DEG, d = [s * Math.cos(r), Math.sin(r), 0.18], n = [-Math.sin(r) * s, Math.cos(r), 0];
    const P = (t, w) => [R0[0] + d[0] * L * t + n[0] * w, R0[1] + d[1] * L * t + n[1] * w, R0[2] + d[2] * L * t + 0.12 * k];
    const pts = [P(0.05, 0), P(0.4, 0.95), P(1, 0), P(0.45, -0.7)];
    slab(root, s > 0 ? pts : [pts[0], pts[3], pts[2], pts[1]], 0.24, k % 2 ? SP : SP2);
    limb(root, P(0.05, 0.05), P(0.4, 0.99), 0.1, 0.1, GOLD, 5);
    limb(root, P(0.4, 0.99), P(1, 0), 0.1, 0.06, GOLD, 5);
    limb(GD, P(0.12, -0.05), P(0.9, 0), 0.05, 0.03, CYN, 4); // glowing quill
    [0.35, 0.62, 0.8].forEach((t, j) => twinkle(GC, (([x, y, z]) => [x, y, z + 0.16])(P(t, 0.18 - j * 0.1)), 0.13 + (j === 1 ? 0.06 : 0)));
  });
});

// ---------- CONSOLE trim ----------
bx(root, GOLD, -4.2, 4.2, 2.3, 2.5, -7.9, -6.5);
tbx(GD, CYN, 6.2, 0.1, 0.1, 0, 2.06, 0.14);
tbx(GD, CYN, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GD, CYN, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
mir((s) => { bx(GD, CYN, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0); twinkle(GC, [s * 4.08, 5.6, -5.75], 0.3); });
for (let i = 0; i < 7; i++) twinkle(GC, [-3.3 + i * 1.1, 1.2 + (i % 2) * 0.6, -7.86], 0.16);

// ---------- THE GALAXY ARCH over the back ----------
const AZ = 5.4, AY = 5.0;
put(root, tor(5.55, 0.32, 5, 30, Math.PI, 2.0), GOLD, [0, AY, AZ]); // outer gold rim
put(root, tor(4.45, 0.14, 4, 30, Math.PI, 3.6), GOLD2, [0, AY, AZ]); // inner gold rim
put(root, tor(5.0, 0.42, 4, 30, Math.PI, 0.5), SP3, [0, AY, AZ]); // dark band behind the nebula
put(GA, tor(4.75, 0.17, 4, 30, Math.PI, 1.5), NEB, [0, AY, AZ]);
put(GB, tor(5.15, 0.17, 4, 30, Math.PI, 1.5), NEB2, [0, AY, AZ]);
for (let i = 1; i < 14; i++) { const t = i / 14 * Math.PI; twinkle(GC, [Math.cos(t) * 4.95, AY + Math.sin(t) * 4.95, AZ + 0.32], 0.12 + (i % 3) * 0.05); }
mir((s) => {
  bx(root, GOLD2, s * 4.2, s * 6.1, 0, 0.6, AZ - 0.9, AZ + 0.9);
  bx(root, SP2, s * 4.4, s * 5.9, 0.6, AY - 0.3, AZ - 0.6, AZ + 0.6);
  bx(root, GOLD, s * 4.3, s * 6.0, AY - 0.35, AY, AZ - 0.7, AZ + 0.7);
  [1.6, 3.2].forEach((y) => bx(root, GOLD, s * 4.35, s * 5.95, y, y + 0.18, AZ - 0.65, AZ + 0.65));
  twinkle(GC, [s * 5.15, 2.4, AZ + 0.68], 0.25);
  twinkle(GC, [s * 5.15, 2.4, AZ - 0.68], 0.25);
});
// planets on gold stalks round the outside of the arch
[[28, 1.0, PL1, true], [62, 0.8, PL2, false], [118, 0.85, PL3, false], [152, 1.0, PL4, true]].forEach(([a, r, m, ringed]) => {
  const t = a * DEG, b = [Math.cos(t) * 5.8, AY + Math.sin(t) * 5.8, AZ], c = [Math.cos(t) * (6.6 + r), AY + Math.sin(t) * (6.6 + r), AZ];
  limb(root, b, c, 0.12, 0.12, GOLD, 5);
  put(root, ball(r, 1), m, c);
  if (ringed) { put(root, tor(r * 1.6, 0.1, 4, 20), RING, c, [1.2, 0, 0.4]); put(GD, tor(r * 1.35, 0.05, 3, 20), CYN, c, [1.2, 0, 0.4]); }
});
// the spiral GALAXY keystone
{ const C = [0, AY + 6.9, AZ];
  limb(root, [0, AY + 5.6, AZ], [0, AY + 6.0, AZ], 0.25, 0.25, GOLD, 6);
  put(root, cyl(1.9, 1.9, 0.3, 16), SP3, C, [Math.PI / 2, 0, 0]);
  put(root, tor(1.95, 0.14, 4, 24), GOLD, C);
  put(GC, ball(0.5, 1), STAR, C);
  for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 6; k++) {
    const t = arm / 3 * Math.PI * 2 + k * 0.55, rr = 0.45 + k * 0.24;
    mir((fz) => put(k % 2 ? GA : GB, blob(0.22 - k * 0.015, 0.16, 0.06, 1), k % 2 ? NEB : NEB2, [Math.cos(t) * rr, C[1] + Math.sin(t) * rr, AZ + fz * 0.2], [0, 0, t]));
  } }

fx('body', [0, AY + 6.9, AZ], 'stars', { color: 0xffffff, color2: 0xc9a8ff, rate: 8, light: 6 });
fx('body', [0, 14.55, TZ + 0.3], 'glitter', { color: 0xffe39a, color2: 0xffffff, rate: 10, light: 8 });
fx('body', [0, 11.0, TZ + 0.9], 'aura', { color: 0x9a6bff, color2: 0xff6ad0, rate: 3, size: [1.8, 2.6] });
fx('body', [0, 9.2, AZ], 'stars', { color: 0xff9ae0, color2: 0x9ad8ff, rate: 6 });
// ==== MODEL END
