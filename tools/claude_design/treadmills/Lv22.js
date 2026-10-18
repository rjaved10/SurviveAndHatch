// META {"name":"Treadmill Lv22 Dragon","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff6a1a","bg":"#1e0a0a","cam":[19,12,21],"look":[0,6,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV22 DRAGON: the treadmill IS a dragon. Red-scaled body trimmed in gold, clawed dragon feet gripping
// the ground at the four corners, gold spines down the pods and glowing lava vents between the scales. A horned
// dragon HEAD rears up on a thick neck behind the console and glares down over the runner, jaws open, throat
// blazing. Two huge BAT WINGS (gold finger bones, crimson membranes with glowing veins, hooked thumb claws) spread
// out of the shoulders, the spiked TAIL curls up out of the back right corner, arcs high over the back of the belt
// and comes down to the ground on the left ending in a gold spade, and heaps of the dragon's gold hoard sit on the
// back of the pods.
// Glow: A fire orange (throat, vents, furnace), B yellow-hot (eyes, gems), C ember red (wing veins, spade edge).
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
const SCL = S(0xb3202a), SCL2 = S(0x7a1219), SCL3 = S(0x3e0a0e), GOLD = S(0xffbf2e), GOLD2 = S(0xc98612),
  BONE = S(0xf0e2c0), BELLY = S(0xe8a24a), MEMB = S(0x6a121c), MEMB2 = S(0x8f1d26), DARK = P(0x140406);
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC');
const FIRE = G(0xff6a1a), HOT = G(0xffd34a), EMB = G(0xff2a2a);
const H = 2.4;
chassis({ M: SCL, M2: SCL2, TR: GOLD, DK: SCL3, HS: SCL3, GR: SCL3, H });

// ---------- PODS: overlapping scales, lava vents, gold spines ----------
mir((s) => {
  for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) {
    const z = -4.7 + k * 1.6 + row * 0.8, y = 0.75 + row * 0.85;
    if (z > 5.6) continue;
    put(root, blob(0.16, 0.5, 0.78, 1), (k + row) % 2 ? SCL : SCL2, [s * 4.6, y, z], [0.35, 0, 0]);
  }
  bx(GA, FIRE, s * 4.56, s * 4.62, 1.14, 1.3, -5.0, 5.6); // lava seam between the scale rows
  bx(GA, FIRE, s * 2.5, s * 2.64, H + 0.22, H + 0.3, -5.4, 6.0); // glowing edge along the belt
  [-3.4, -0.6, 2.0].forEach((z, k) => {
    spike(root, [s * 3.5, H + 0.15, z], [s * 0.35, 1, 0.55], 1.9 - k * 0.15, 0.45, GOLD, 5);
    spike(root, [s * 3.95, H + 0.15, z + 0.7], [s * 0.6, 1, 0.5], 1.0, 0.28, BONE, 5);
  });
  // DRAGON FEET at the corners: a scaly foot, three bone claws gripping the ground + a dew claw
  [[-7.0, -1], [6.7, 1]].forEach(([z, fz]) => {
    const fx0 = s * 4.75;
    put(root, blob(1.0, 0.7, 1.1, 1), SCL2, [fx0, 0.76, z]);
    put(root, blob(0.8, 0.5, 0.6, 1), SCL, [fx0, 1.25, z - fz * 0.2]);
    [-0.5, 0, 0.5].forEach((dx, i) => {
      const a = [fx0 + s * dx * 0.6 + s * 0.35, 0.45, z + fz * 0.5];
      const b = [fx0 + s * (dx * 1.3 + 0.85), 0.34, z + fz * (1.15 - Math.abs(dx) * 0.4)];
      limb(root, a, b, 0.24, 0.2, SCL2, 6);
      spike(root, b, [s * dx * 0.6, -0.2, fz], 0.7, 0.16, BONE, 5);
    });
    spike(root, [fx0 - s * 0.4, 0.8, z - fz * 0.7], [-s * 0.3, -0.4, -fz], 0.6, 0.16, BONE, 5);
  });
  // the GOLD HOARD heaped on the back of each pod: coins, a goblet, glowing gems
  const hz = 4.6, hx = s * 3.45;
  put(root, blob(1.0, 0.45, 0.95, 1), GOLD2, [hx, H + 0.4, hz]);
  put(root, blob(0.7, 0.4, 0.65, 1), GOLD, [hx - s * 0.1, H + 0.75, hz + 0.1]);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.3, rr = 0.55 + (i % 3) * 0.22;
    put(root, cyl(0.24, 0.24, 0.07, 8), i % 2 ? GOLD : GOLD2, [hx + Math.cos(a) * rr * 0.85, H + 0.62 + (i % 3) * 0.15, hz + Math.sin(a) * rr], [0.6 * Math.sin(a * 3), 0, 0.5 * Math.cos(a * 2)]);
  }
  put(root, cyl(0.28, 0.12, 0.45, 8), GOLD, [hx + s * 0.35, H + 1.2, hz - 0.2]); // goblet
  put(root, cyl(0.06, 0.06, 0.3, 6), GOLD, [hx + s * 0.35, H + 0.85, hz - 0.2]);
  gemO(GB, [hx - s * 0.35, H + 1.15, hz + 0.25], 0.22, HOT, 1.2);
  gemO(GB, [hx + s * 0.3, H + 0.95, hz + 0.6], 0.17, HOT, 1.2);
});

// ---------- CONSOLE: belly plates on the nose, a furnace grille, gold trim ----------
for (let k = 0; k < 3; k++) bx(root, BELLY, -3.5 + k * 0.15, 3.5 - k * 0.15, 0.3 + k * 0.62, 0.82 + k * 0.62, -7.92, -7.75);
bx(root, GOLD, -4.2, 4.2, 2.3, 2.5, -7.9, -6.5);
bx(root, GOLD, -4.2, 4.2, 8.2, 8.4, -7.2, -4.9);
mir((s) => {
  bx(GA, FIRE, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0);
  for (let k = 0; k < 4; k++) put(root, blob(0.12, 0.45, 0.62, 1), k % 2 ? SCL : SCL2, [s * 4.06, 1.4 + k * 1.45, -5.75]);
  gemO(GB, [s * 4.15, 6.55, -5.75], 0.32, HOT, 1.4);
  spike(root, [s * 3.6, 8.35, -5.4], [s * 0.4, 1, 0.3], 1.4, 0.36, GOLD, 5); // visor horns
});
tbx(GA, FIRE, 6.2, 0.1, 0.1, 0, 2.06, 0.14);
tbx(GA, FIRE, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GA, FIRE, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
// a dragon-eye emblem on the back of the console
{ put(root, cyl(1.3, 1.3, 0.16, 10), GOLD, scr(0, 0.1, -1.68), [70 * DEG, 0, 0]);
  put(GB, blob(1.0, 0.55, 0.12, 1), HOT, scr(0, 0.1, -1.8), [TL, 0, 0]);
  put(root, box(0.22, 0.95, 0.1), DARK, scr(0, 0.1, -1.9), [TL, 0, 0]); }

// ---------- NECK + DRAGON HEAD rearing over the console, glaring down at the runner ----------
const NK = curvePts([[0, 6.6, -7.6], [0, 9.0, -7.7], [0, 11.0, -7.0], [0, 12.0, -6.0]], 5);
chain(root, NK, 1.5, 1.25, SCL, 8);
NK.forEach((p, i) => { if (i > 0 && i < NK.length - 1) put(root, blob(0.85, 0.4, 0.5, 1), BELLY, [p[0], p[1] - 0.3, p[2] + 1.0], [0.4, 0, 0]); });
NK.forEach((p, i) => { if (i < NK.length - 1) spike(root, [p[0], p[1] + 0.6, p[2] - 0.95], [0, 0.6, -1], 1.0 - i * 0.08, 0.32, GOLD, 4); });
const HY = 12.0, HZ = -5.0, K = 1.35; // the head is built at 1.35x around (0, HY, HZ)
const h = (x, y, z) => [x * K, HY + y * K, HZ + z * K];
const hb = (sx, sy, sz) => blob(sx * K, sy * K, sz * K, 1);
put(root, hb(1.55, 1.2, 1.65), SCL, h(0, 0, 0)); // skull
put(root, hb(1.15, 0.55, 1.2), SCL2, h(0, 0.75, -0.2)); // brow mass
put(root, hb(1.0, 0.62, 1.55), SCL, h(0, -0.05, 2.0), [0.12, 0, 0]); // snout, tipped down a little
put(root, hb(0.7, 0.3, 1.2), SCL2, h(0, 0.42, 2.0), [0.12, 0, 0]); // snout ridge
mir((s) => {
  put(root, hb(0.2, 0.08, 0.14), DARK, h(s * 0.4, 0.12, 3.44), [0, 0, -s * 0.5]); // nostrils with a glow inside
  put(GA, hb(0.13, 0.05, 0.08), FIRE, h(s * 0.4, 0.12, 3.5), [0, 0, -s * 0.5]);
  spike(root, h(s * 0.32, 0.3, 3.0), [s * 0.3, 1, 0.3], 0.6 * K, 0.17 * K, BONE, 4); // nose horns
  // EYES: dark socket, glowing slit, heavy brow plate slanting down to the middle
  const E = h(s * 0.98, 0.38, 1.05);
  put(root, hb(0.62, 0.32, 0.22), DARK, E, [0, s * 0.55, -s * 0.3]);
  put(GB, box(0.85 * K, 0.17 * K, 0.1 * K), HOT, [E[0] + s * 0.08, E[1], E[2] + 0.13], [0, s * 0.55, -s * 0.3]);
  put(root, box(1.1 * K, 0.26 * K, 0.5 * K), SCL3, [E[0], E[1] + 0.42, E[2] + 0.05], [0, s * 0.55, -s * 0.6]);
  // great swept-back horns + smaller ones
  chain(root, curvePts([h(s * 0.85, 0.9, -0.4), h(s * 1.6, 1.9, -1.2), h(s * 2.15, 2.65, -2.2), h(s * 2.3, 3.15, -2.9)], 5), 0.42 * K, 0.1, BONE, 6);
  chain(root, curvePts([h(s * 1.25, 0.2, -0.6), h(s * 2.1, 0.5, -1.5), h(s * 2.7, 0.6, -2.5)], 3), 0.26 * K, 0.07, BONE, 5);
  // cheek frills: crimson membrane fins on gold spines
  const F0 = h(s * 1.3, -0.3, -0.3), F1 = h(s * 2.6, -1.0, -1.2), F2 = h(s * 2.7, 0.2, -1.0);
  slab(root, s > 0 ? [F0, F1, F2] : [F0, F2, F1], 0.1, MEMB2);
  limb(root, F0, F2, 0.08, 0.05, GOLD, 4);
  limb(root, F0, F1, 0.08, 0.05, GOLD, 4);
  // fangs from the upper jaw + the lower jaw
  [0.4, 1.1].forEach((dz) => spike(root, h(s * 0.62, -0.5, 2.0 + dz), [0, -1, 0.1], 0.6 * K, 0.14 * K, BONE, 4));
  spike(root, h(s * 0.45, -1.0, 2.5), [0, 1, 0.1], 0.45 * K, 0.12 * K, BONE, 4);
});
// the open lower jaw + a blazing throat
put(root, hb(0.88, 0.32, 1.45), SCL2, h(0, -1.2, 1.75), [0.32, 0, 0]);
put(root, hb(0.75, 0.2, 1.2), BELLY, h(0, -1.4, 1.55), [0.32, 0, 0]);
put(GA, hb(0.62, 0.32, 1.05), FIRE, h(0, -0.6, 1.6), [0.15, 0, 0]);
put(GB, hb(0.3, 0.18, 0.5), HOT, h(0, -0.55, 1.1));
for (let k = 0; k < 4; k++) spike(root, h(0, 1.05 - k * 0.05, -0.3 - k * 0.55), [0, 1, -0.6], (0.8 - k * 0.1) * K, 0.24 * K, GOLD, 4); // crest

// ---------- BAT WINGS ----------
mir((s) => {
  const SH = [s * 4.1, 7.2, -6.1], EL = [s * 6.2, 11.0, -5.6], WR = [s * 7.2, 13.0, -5.0];
  const F = [[s * 8.5, 15.2, -4.6], [s * 8.6, 11.6, -4.0], [s * 8.4, 8.2, -3.5], [s * 7.6, 5.4, -3.2]];
  put(root, ball(0.95, 1), SCL2, SH);
  limb(root, SH, EL, 0.55, 0.42, GOLD, 7);
  put(root, ball(0.48, 1), GOLD2, EL);
  limb(root, EL, WR, 0.42, 0.34, GOLD, 7);
  put(root, ball(0.42, 1), GOLD2, WR);
  spike(root, WR, [s * -0.2, 1, -0.4], 1.1, 0.24, BONE, 5); // thumb claw
  F.forEach((f) => { limb(root, WR, f, 0.24, 0.11, GOLD, 6); spike(root, f, [f[0] - WR[0], f[1] - WR[1], f[2] - WR[2]], 0.5, 0.12, BONE, 4); });
  // membranes with scalloped edges (each gap = two triangles meeting at an inset point)
  const tri = (a, b, c, m) => slab(root, s > 0 ? [a, b, c] : [a, c, b], 0.14, m);
  const edge = [EL, ...F, [s * 4.4, 4.4, -5.0]];
  for (let k = 0; k < edge.length - 1; k++) {
    const a = edge[k], b = edge[k + 1];
    const m = lerp3(lerp3(a, b, 0.5), WR, 0.22);
    tri(WR, a, m, k % 2 ? MEMB : MEMB2);
    tri(WR, m, b, k % 2 ? MEMB2 : MEMB);
    if (k > 0 && k < edge.length - 1) limb(GC, lerp3(WR, a, 0.1), lerp3(WR, m, 0.75), 0.06, 0.04, EMB, 4); // glowing veins
  }
  tri(SH, WR, [s * 4.4, 4.4, -5.0], MEMB); // inner membrane down to the pod
  tri(SH, EL, WR, MEMB2);
  limb(root, [s * 4.4, 4.4, -5.0], SH, 0.2, 0.2, GOLD2, 5);
});

// ---------- THE TAIL: up out of the back right, over the belt, down to the ground on the left ----------
const TP = curvePts([[3.5, 1.3, 6.6], [5.3, 4.0, 6.3], [5.2, 8.2, 5.8], [2.8, 10.6, 5.4], [0, 11.2, 5.3], [-2.8, 10.6, 5.4], [-5.0, 8.4, 5.8], [-5.8, 5.4, 6.4], [-5.6, 2.6, 6.9], [-4.8, 0.75, 7.4]], 26);
chain(root, TP, 1.05, 0.32, SCL, 7);
TP.forEach((p, i) => {
  if (i % 2 || i === 0 || i > TP.length - 3) return;
  const q = TP[Math.min(i + 1, TP.length - 1)], o = TP[i - 1];
  const t = V(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
  const up = V(p[0], p[1] - 4.5, 0).normalize(); // outward from the arch
  const r = 1.05 + (0.32 - 1.05) * (i / (TP.length - 1));
  spike(root, [p[0] + up.x * r * 0.7, p[1] + up.y * r * 0.7, p[2] - 0.0], [up.x - t.x * 0.4, up.y - t.y * 0.4, 0], 0.5 + r * 0.9, r * 0.42, i % 4 ? GOLD : BONE, 4);
  put(root, blob(r * 0.7, r * 0.5, r * 0.85, 1), BELLY, [p[0] - up.x * r * 0.62, p[1] - up.y * r * 0.62, p[2] + 0.1]); // belly plates underneath
});
// the spade on the ground
const SP = TP[TP.length - 1];
slab(root, [[SP[0] + 0.0, 0.42, SP[2] - 0.2], [SP[0] + 1.3, 0.42, SP[2] + 0.9], [SP[0] + 0.3, 0.42, SP[2] + 2.1], [SP[0] - 1.0, 0.42, SP[2] + 1.0]], 0.3, GOLD);
slab(GC, [[SP[0] + 0.0, 0.62, SP[2] + 0.2], [SP[0] + 0.85, 0.62, SP[2] + 0.95], [SP[0] + 0.3, 0.62, SP[2] + 1.65], [SP[0] - 0.6, 0.62, SP[2] + 1.0]], 0.08, EMB);
put(root, blob(0.6, 0.35, 0.7, 1), SCL2, [3.6, 1.2, 6.5]); // tail root on the bumper

fx('body', [0, HY - 0.6, HZ + 3.2], 'flame', { color: 0xff6a1a, color2: 0xffd34a, rate: 12, size: [0.7, 0.15], light: 8 });
fx('body', [0, HY + 0.3, HZ + 3.5], 'smoke', { color: 0x4a3530, color2: 0x1e1414, rate: 4 });
mir((s) => fx('body', [s * 7.2, 10.5, -4.6], 'embers', { color: 0xff5a1a, color2: 0xffc44a, rate: 10, light: 5 }));
// ==== MODEL END
