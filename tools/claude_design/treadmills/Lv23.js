// META {"name":"Treadmill Lv23 Thunder","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ffe62a","bg":"#141826","cam":[19,12,21],"look":[0,6,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV23 THUNDER: a storm engine. Storm-grey armoured body with electric-yellow trim and lightning bolts
// crackling down the pods. A HUGE THUNDERCLOUD hangs over the whole machine like a roof - it sits on the console and
// on two giant TESLA COILS at the back corners, its belly lit violet from inside, and a glowing EYE OF THE STORM
// stares down at the runner from its front edge. Lightning bolts strike out of the cloud down to copper strike
// plates beside the pods, and great LIGHTNING-BOLT WINGS (yellow bolts outlined in dark storm metal) blast out of
// the console towers.
// Glow: A electric yellow (bolts, trim), B cyan (coil tops, eye, capacitors), C white-hot (cores), D violet (cloud belly).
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
const STM = S(0x4a5266), STM2 = S(0x2c3242), STM3 = S(0x1c202c), VOLT = S(0xffd21f), STEEL = S(0x9aa3b5),
  COP = S(0xd0773a), COP2 = S(0x9c5228), CL1 = S(0x8a93a8), CL2 = S(0x6b7388), CL3 = S(0xb3bbcc), CL4 = S(0x4c5366);
const GA = glowJ('GlowA'), GB = glowJ('GlowB'), GC = glowJ('GlowC'), GD = glowJ('GlowD');
const YEL = G(0xffe62a), CYA = G(0x5ae0ff), WHT = G(0xf4fbff), VIO = G(0x9a6bff);
const rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); }; // deterministic jitter
const H = 2.4;
chassis({ M: STM, M2: STM2, TR: VOLT, DK: STM3, HS: STM3, GR: STM3, H });

// a flat zig-zag lightning bolt in a vertical plane through pts (XY-ish), w wide, d deep
const bolt = (par, pts, w, d, mat, rotY) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz), ww = w * (1 - 0.55 * i / (pts.length - 1));
    const m = put(par, box(ww, len + ww * 0.6, d), mat, lerp3(a, b, 0.5));
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx, dy, dz).normalize());
    if (rotY) m.rotateY(rotY);
  }
};
// a zig-zag path from a to b with n kinks of amplitude amp (side vector sv)
const zig = (a, b, n, amp, sv) => {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp;
    out.push([a[0] + (b[0] - a[0]) * t + sv[0] * k, a[1] + (b[1] - a[1]) * t + sv[1] * k, a[2] + (b[2] - a[2]) * t + sv[2] * k]);
  }
  return out;
};

// ---------- PODS: lightning crackling down the outer faces, capacitors, trim ----------
mir((s) => {
  bolt(GA, zig([s * 4.6, 2.0, -5.0], [s * 4.6, 0.5, 5.6], 9, 0.35, [0, 1, 0]).map((p, i) => [p[0], i % 2 ? 1.75 : 0.65, p[2]]), 0.24, 0.1, YEL);
  bx(GA, YEL, s * 2.5, s * 2.64, H + 0.22, H + 0.3, -5.4, 6.0);
  bx(GA, YEL, s * 4.4, s * 4.5, H + 0.22, H + 0.3, -5.4, 6.0);
  // capacitor canisters on the pod tops, glowing cyan bands
  [-0.4, 2.2].forEach((z) => {
    put(root, cyl(0.55, 0.6, 1.5, 10), STEEL, [s * 3.5, H + 0.97, z]);
    put(root, cyl(0.62, 0.62, 0.18, 10), STM2, [s * 3.5, H + 0.35, z]);
    put(GB, cyl(0.58, 0.58, 0.16, 10), CYA, [s * 3.5, H + 1.15, z]);
    put(root, cyl(0.4, 0.55, 0.3, 10), STM2, [s * 3.5, H + 1.85, z]);
    limb(root, [s * 3.5, H + 2.0, z], [s * 3.5, H + 2.55, z], 0.07, 0.07, COP, 5);
    put(GB, ball(0.16, 1), CYA, [s * 3.5, H + 2.6, z]);
  });
  // copper strike plates on the ground beside the pods, where the cloud's lightning lands
  [-1.6, 3.4].forEach((z) => {
    put(root, cyl(0.85, 0.95, 0.25, 10), COP2, [s * 6.4, 0.18, z]);
    put(root, cyl(0.55, 0.65, 0.2, 10), COP, [s * 6.4, 0.38, z]);
    put(GC, cyl(0.3, 0.3, 0.06, 8), WHT, [s * 6.4, 0.5, z]);
  });
});

// ---------- CONSOLE: bolt emblem, yellow trim, storm horns ----------
bx(root, VOLT, -4.2, 4.2, 2.3, 2.5, -7.9, -6.5);
bx(root, VOLT, -4.2, 4.2, 8.2, 8.4, -7.2, -4.9);
tbx(GA, YEL, 6.2, 0.1, 0.1, 0, 2.06, 0.14);
tbx(GA, YEL, 6.2, 0.1, 0.1, 0, -2.06, 0.14);
mir((s) => tbx(GA, YEL, 0.1, 4.2, 0.1, s * 3.18, 0, 0.14));
mir((s) => {
  bx(GA, YEL, s * 2.75, s * 2.85, 0.6, 7.2, -7.08, -7.0);
  bolt(GA, [[s * 4.08, 6.8, -6.4], [s * 4.08, 5.2, -5.4], [s * 4.08, 4.6, -6.2], [s * 4.08, 2.6, -5.0]], 0.34, 0.1, YEL, Math.PI / 2);
});
// a big bolt on the nose + one on the back of the console, in steel rings
bolt(GA, [[0.5, 2.2, -7.86], [-0.35, 1.25, -7.86], [0.35, 1.05, -7.86], [-0.45, 0.3, -7.86]], 0.36, 0.1, YEL);
{ put(root, cyl(1.35, 1.35, 0.18, 12), STEEL, scr(0, 0.1, -1.68), [70 * DEG, 0, 0]);
  put(root, cyl(1.1, 1.1, 0.12, 12), STM3, scr(0, 0.1, -1.75), [70 * DEG, 0, 0]);
  const b = [[0.45, 1.0], [-0.3, 0.15], [0.3, -0.05], [-0.45, -0.9]].map(([u, v]) => scr(u, v + 0.1, -1.85));
  bolt(GA, b, 0.36, 0.1, YEL); }

// ---------- TESLA COILS at the back corners (they hold up the cloud) ----------
const CX = 4.95, CZ = 5.7, CTOP = 9.6;
mir((s) => {
  bx(root, STM2, s * 4.0, s * 5.9, 0, 0.6, CZ - 1.0, CZ + 1.0);
  put(root, cyl(0.85, 1.0, 0.8, 10), STEEL, [s * CX, 1.0, CZ]);
  limb(root, [s * CX, 1.3, CZ], [s * CX, CTOP - 0.6, CZ], 0.42, 0.34, STM, 10);
  for (let k = 0; k < 9; k++) { // copper winding rings, getting smaller toward the top
    const y = 1.9 + k * 0.78, r = 0.95 - k * 0.04;
    put(root, tor(r, 0.13, 5, 14), k % 2 ? COP : COP2, [s * CX, y, CZ], [Math.PI / 2, 0, 0]);
  }
  put(root, tor(1.05, 0.28, 6, 16), STEEL, [s * CX, CTOP - 0.5, CZ], [Math.PI / 2, 0, 0]); // toroid cap
  put(GB, ball(0.75, 1), CYA, [s * CX, CTOP, CZ]);
  put(GC, ball(0.38, 1), WHT, [s * CX, CTOP, CZ + 0.55]);
  // arcs of lightning jumping from the coil to the pod
  bolt(GA, zig([s * (CX - 0.7), CTOP - 0.4, CZ], [s * 3.5, H + 0.3, CZ - 1.3], 5, 0.35, [s, 0, 0]), 0.16, 0.1, YEL);
});

// ---------- THE THUNDERCLOUDS: a storm head over the console, a cloud arch over the back ----------
const puff = (x, y, z, r, m) => put(root, blob(r * 1.1, r * 0.7, r, 1), m, [x, y, z]);
// the storm head on the console (bottom sits on the visor, never over the belt below y 8.4)
for (let i = 0; i < 9; i++) { // lower ring
  const a = i / 9 * Math.PI * 2, x = Math.cos(a) * 3.6, z = -6.1 + Math.sin(a) * 1.9;
  puff(x, 9.7 + rnd(i) * 0.4, z, 1.5 + rnd(i + 20) * 0.4, i % 2 ? CL2 : CL4);
}
for (let i = 0; i < 7; i++) { // middle ring
  const a = i / 7 * Math.PI * 2 + 0.4, x = Math.cos(a) * 2.6, z = -6.1 + Math.sin(a) * 1.4;
  puff(x, 11.3 + rnd(i + 40) * 0.5, z, 1.6 + rnd(i + 60) * 0.4, i % 3 ? CL1 : CL2);
}
puff(-1.2, 12.9, -6.4, 1.8, CL3); puff(1.4, 13.1, -5.7, 1.7, CL3); puff(0.2, 14.0, -6.2, 1.5, CL1);
puff(0, 9.0, -6.2, 2.0, CL4);
put(GD, blob(2.6, 0.35, 1.2, 1), VIO, [0, 9.15, -5.0]); // violet light in the cloud's belly
mir((s) => put(GD, blob(0.9, 0.35, 0.9, 1), VIO, [s * 3.6, 9.25, -4.7]));
// THE EYE OF THE STORM on the storm head's face, glaring down at the runner over the screen
{ const E = [0, 11.2, -3.55];
  put(root, tor(1.25, 0.32, 6, 18), STM3, E);
  put(root, tor(1.65, 0.2, 5, 18), STEEL, [E[0], E[1], E[2] - 0.15]);
  put(GB, blob(1.0, 1.0, 0.45, 1), CYA, E);
  put(root, blob(0.36, 0.7, 0.12, 1), STM3, [E[0], E[1], E[2] + 0.36]); // slit pupil
  put(GC, blob(0.14, 0.4, 0.1, 1), WHT, [E[0], E[1], E[2] + 0.45]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; spike(root, [E[0] + Math.cos(a) * 1.7, E[1] + Math.sin(a) * 1.7, E[2] - 0.1], [Math.cos(a), Math.sin(a), 0], 0.75, 0.22, VOLT, 4); } }
// the cloud arch over the back, from coil top to coil top
const AP = [];
for (let i = 0; i <= 10; i++) { const t = Math.PI - i / 10 * Math.PI; AP.push([Math.cos(t) * CX, CTOP + Math.sin(t) * 3.4, CZ]); }
AP.forEach((p, i) => {
  puff(p[0], p[1] + 0.2, p[2] + (i % 2 ? 0.35 : -0.35), 1.25 + rnd(i + 80) * 0.45, i % 3 ? CL2 : CL1);
  if (i % 2 === 0 && i > 0 && i < 10) puff(p[0] * 0.9, p[1] + 1.1, p[2] - 0.2, 1.1 + rnd(i + 90) * 0.3, CL3);
});
AP.forEach((p, i) => { if (i % 2 && i > 1 && i < 9) put(GD, blob(0.7, 0.3, 0.7, 1), VIO, [p[0], p[1] - 0.75, p[2] + 0.2]); });
// LIGHTNING across the sky between the two clouds, over the runner's head
{ const P = zig([0.6, 12.4, -3.8], [-0.4, 12.6, 5.2], 7, 0.75, [1, 0.45, 0]);
  bolt(GA, P, 0.42, 0.42, YEL); bolt(GC, P, 0.16, 0.5, WHT); }
// LIGHTNING striking out of the clouds down to the strike plates
mir((s) => [[[s * 4.9, 10.2, -5.2], -1.6, -1], [[s * 5.6, 10.0, 5.2], 3.4, 1]].forEach(([top, z, k]) => {
  const P = zig(top, [s * 6.4, 0.55, z], 7, 0.45, [s * 0.6, 0, 0.6]);
  bolt(GA, P, 0.36, 0.16, YEL);
  bolt(GC, P.map((p) => [p[0], p[1], p[2] + 0.04]), 0.13, 0.2, WHT);
  bolt(GA, zig(P[3], [s * 7.8, 3.6, z + k * 1.0], 3, 0.3, [0, 0, 1]), 0.18, 0.1, YEL); // a branch
}));
// bolts shooting UP out of the cloud tops
[[-1.0, 14.4, -6.6, -0.5], [1.2, 14.6, -5.6, 0.4], [0, 14.3, 5.7, 0.2]].forEach(([x, y, z, lean]) =>
  bolt(GA, zig([x, y - 0.6, z], [x + lean * 2, y + 1.6, z], 3, 0.3, [1, 0, 0]), 0.3, 0.12, YEL));

// ---------- LIGHTNING-BOLT WINGS: three huge bolts per side, yellow on dark storm metal ----------
mir((s) => {
  const R0 = [s * 4.2, 7.0, -5.8];
  put(root, ball(0.9, 1), STM2, R0);
  put(GB, ball(0.45, 1), CYA, [s * 4.75, 7.0, -5.6]);
  [[64, 7.2], [38, 5.4], [14, 3.8]].forEach(([a, L], k) => {
    const r = a * DEG, tip = [R0[0] + s * Math.cos(r) * L, R0[1] + Math.sin(r) * L, R0[2] + 0.4 + k * 0.25];
    const sv = [-Math.sin(r) * s, Math.cos(r), 0];
    const P = zig(R0, tip, 4, 0.75, sv);
    bolt(root, P, 1.1, 0.16, STM2); // dark storm-metal outline (the glow bolt pokes out of both faces)
    bolt(GA, P, 0.72, 0.3, YEL);
    spike(root, tip, [tip[0] - R0[0], tip[1] - R0[1], 0], 0.6, 0.3, STEEL, 4);
  });
});

mir((s) => fx('body', [s * CX, CTOP, CZ], 'lightning', { color: 0x9ff0ff, color2: 0xffffff, rate: 12, light: 7 }));
fx('body', [0, 11.2, -3.3], 'lightning', { color: 0xffe62a, color2: 0xffffff, rate: 10, light: 8 });
fx('body', [0, 12.5, 0.7], 'sparks', { color: 0xffe62a, color2: 0x9ff0ff, rate: 10 });
// ==== MODEL END
