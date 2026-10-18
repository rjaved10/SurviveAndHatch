// META {"name":"Treadmill Lv16 Legend","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ffd34a","bg":"#1a1430","cam":[16,11,19],"look":[0,5.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV16 LEGEND: polished gold + pearl with royal blue. Gold pods set with diamond studs, a jewelled
// console wearing a crown, two HUGE layered angel wings (pearl primaries, sky-white secondaries, gold coverts) fanning
// out behind the console, a crowned golden arch over the back of the belt with a diamond keystone and a glowing
// trace, and twin rocket boosters with gold rings and fire nozzles out the back.
// fx: flames out of both boosters, glitter off the arch crown.
const GOLD = S(0xf2b51c), GOLD2 = S(0xc98a12), GOLD3 = S(0x8f5e08), PEARL = S(0xf1eadb), PEARL2 = S(0xd9d2c4),
  SKY = S(0xdce6f6), BLUE = S(0x2a4fb8), BLUE2 = S(0x1a2f78), STEEL = S(0xc4c8d4), DARK = S(0x2a2438);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const GC = joint('GlowC', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DIA = G(0xa8f4ff), HALO = G(0xffe27a), FIRE = G(0xff8a2a);
const TILT = -0.349;
const gemS = (parent, p, r, mat, sy) => { const g = new T.OctahedronGeometry(r, 0); g.scale(1, sy || 1.25, 1); put(parent, g, mat, p); };
const bezel = (p, r, n) => { // a gold bezel + diamond on a side face (n = +-1 along x, or 'z' for a -Z face)
  if (n === 'z') { put(root, new T.CylinderGeometry(r * 1.4, r * 1.4, 0.14, 8), GOLD2, p, [Math.PI / 2, 0, 0]); gemS(GA, [p[0], p[1], p[2] - 0.12], r, DIA); return; }
  put(root, new T.CylinderGeometry(r * 1.4, r * 1.4, 0.14, 8), GOLD2, p, [0, 0, Math.PI / 2]);
  gemS(GA, [p[0] + n * 0.12, p[1], p[2]], r, DIA);
};
const crown = (c, r, h, pts, gemMat, sx) => { // a gold crown standing on c
  const cyl = (rt, rb, hh) => { const g = new T.CylinderGeometry(rt, rb, hh, 10); g.scale(sx || 1, 1, 1); return g; };
  put(root, cyl(r * 0.8, r * 0.8, h * 0.55), BLUE, [c[0], c[1] + h * 0.3, c[2]]);
  put(root, cyl(r, r * 0.92, h * 0.34), GOLD, [c[0], c[1] + h * 0.17, c[2]]);
  for (let i = 0; i < pts; i++) {
    const a = i / pts * Math.PI * 2, x = c[0] + Math.sin(a) * r * 0.92 * (sx || 1), z = c[2] - Math.cos(a) * r * 0.92;
    spike(root, [x, c[1] + h * 0.25, z], [Math.sin(a) * 0.2, 1, -Math.cos(a) * 0.2], h * 0.8, r * 0.26, GOLD, 4);
    put(GA, ball(r * 0.13, 0), gemMat, [x + Math.sin(a) * h * 0.15, c[1] + h * 1.05, z - Math.cos(a) * h * 0.15]);
  }
  put(root, ball(r * 0.3, 1), GOLD, [c[0], c[1] + h * 0.85, c[2]]);
  put(root, box(r * 0.1, r * 0.55, r * 0.1), GOLD, [c[0], c[1] + h * 0.85 + r * 0.45, c[2]]);
  put(root, box(r * 0.34, r * 0.1, r * 0.1), GOLD, [c[0], c[1] + h * 0.85 + r * 0.52, c[2]]);
};

// ---------- CHASSIS ----------
put(root, box(5.0, 0.7, 11.8), DARK, [0, 0.35, 0]); // deck under the belt
[-5.75, 5.75].forEach((z) => limb(root, [-2.45, 0.46, z], [2.45, 0.46, z], 0.42, 0.42, STEEL, 8));
[-1, 1].forEach((sd) => {
  const x = sd * 3.42;
  put(root, box(1.75, 1.7, 12.6), GOLD, [x, 0.85, 0.1]); // gold side pod
  limb(root, [sd * 3.98, 1.62, -6.2], [sd * 3.98, 1.62, 6.4], 0.5, 0.5, GOLD, 8);
  put(root, box(1.35, 0.26, 12.4), PEARL, [sd * 3.2, 1.8, 0.1]); // pearl top plate
  put(GB, box(0.2, 0.1, 12.0), HALO, [sd * 2.62, 1.95, 0.1]); // glowing inner edge
  put(root, box(0.14, 0.75, 12.2), BLUE, [sd * 4.5, 0.75, 0.1]); // royal blue band
  for (let k = 0; k < 6; k++) bezel([sd * 4.6, 0.75, -5.0 + k * 2.0], 0.2, sd); // diamond studs
  put(root, box(0.16, 0.12, 12.2), GOLD2, [sd * 4.52, 1.2, 0.1]);
  put(root, box(0.16, 0.12, 12.2), GOLD2, [sd * 4.52, 0.3, 0.1]);
  // console tower (pearl with gold corners)
  put(root, box(1.25, 6.4, 1.7), PEARL, [sd * 3.3, 3.2, -5.35]);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(root, box(0.16, 6.4, 0.16), GOLD, [sd * 3.3 + a * 0.6, 3.2, -5.35 + b * 0.82]));
  put(root, box(1.3, 0.34, 1.9), GOLD, [sd * 3.32, 6.5, -5.35]);
  bezel([sd * 3.3, 3.6, -6.25], 0.26, 'z');
  // gold handlebar with pearl grips
  limb(root, [sd * 2.8, 4.6, -4.75], [sd * 2.8, 4.6, -2.1], 0.15, 0.15, GOLD, 6);
  limb(root, [sd * 2.8, 1.9, -2.6], [sd * 2.8, 4.6, -2.6], 0.13, 0.13, GOLD, 6);
  put(root, blob(0.2, 0.2, 0.7, 1), PEARL, [sd * 2.82, 4.6, -2.3]);
});
put(root, box(7.6, 1.4, 1.2), GOLD, [0, 0.7, -6.6]); // nose
put(root, box(7.2, 0.3, 1.0), PEARL, [0, 1.5, -6.6]);
put(root, box(5.4, 0.5, 0.1), BLUE, [0, 0.75, -7.22]);
[-2, -1, 0, 1, 2].forEach((k) => bezel([k * 1.1, 0.75, -7.28], 0.16, 'z'));
put(root, box(7.4, 0.8, 0.9), PEARL2, [0, 0.4, 6.85]); // rear bumper
put(root, box(4.8, 3.0, 1.2), PEARL2, [0, 2.2, -5.25]); // dash
put(GB, box(3.6, 0.12, 0.08), HALO, [0, 1.6, -4.62]);
put(root, box(5.8, 4.0, 0.6), DARK, [0, 5.27, -4.96], [TILT, 0, 0]); // SCREEN HOUSING
put(root, box(6.4, 4.6, 0.4), GOLD, [0, 5.15, -5.3], [TILT, 0, 0]); // gold bezel
[-1, 1].forEach((sd) => put(GB, box(0.12, 4.3, 0.12), HALO, [sd * 3.05, 5.2, -5.05], [TILT, 0, 0]));
put(root, box(7.6, 0.8, 1.5), GOLD, [0, 7.65, -5.95]); // top cap
put(root, box(7.8, 0.2, 1.6), GOLD2, [0, 7.2, -5.95]);
put(GB, box(6.0, 0.12, 0.1), HALO, [0, 7.4, -5.18]);
crown([0, 8.05, -5.95], 1.15, 1.5, 7, DIA, 1.25);
// a big diamond on the back of the console (seen from the -Z side)
{
  const n = [0, Math.sin(0.349), Math.cos(0.349)], up = [0, Math.cos(0.349), -Math.sin(0.349)], c = [0, 5.0, -5.6];
  const at = (a, b, f) => [a, c[1] + b * up[1] + f * n[1], c[2] + b * up[2] + f * n[2]];
  put(root, new T.CylinderGeometry(1.25, 1.25, 0.16, 8), BLUE, at(0, 0, 0), [Math.PI / 2 + TILT, 0, 0]);
  put(root, new T.TorusGeometry(1.3, 0.12, 4, 16), GOLD2, at(0, 0, -0.08), [TILT, 0, 0]);
  const g = new T.OctahedronGeometry(0.85, 0); g.scale(0.8, 1.2, 0.5);
  put(GA, g, DIA, at(0, 0, -0.2), [TILT, 0, 0]);
}

// ---------- ANGEL WINGS behind the console ----------
// The wings rise from behind the console towers and sweep BACK along both sides over the pods (a throne of
// wings framing the runner). Each wing is a sheet in the (z, y) plane, flaring outward as it rises.
const wx = (sd, y, z) => sd * (4.35 + 0.13 * (y - 6.7) + 0.06 * (z + 6.0));
const feather = (parent, sd, q, al, L, w, th, mat, off) => { // q = [y, z] on the arm, al = angle from +z toward +y
  const cy = q[0] + Math.sin(al) * L / 2, cz = q[1] + Math.cos(al) * L / 2;
  put(parent, blob(th, w / 2, L / 2, 1), mat, [wx(sd, cy, cz) + sd * off, cy, cz], [-al, 0, 0]);
};
[-1, 1].forEach((sd) => {
  put(root, ball(0.75, 1), GOLD, [sd * 4.1, 6.7, -6.0]); // wing shoulder: a gold boss behind the tower
  bezel([sd * 4.1, 6.7, -6.72], 0.24, 'z');
  const arm = curvePts([[6.7, -6.0], [10.4, -5.4], [13.0, -3.2], [14.1, -0.2], [14.3, 1.6]].map(([y, z]) => [0, y, z]), 12).map((v) => [v[1], v[2]]);
  // the arm: a gold bone along the leading edge with a glowing gold line on its crest
  chain(root, arm.map(([y, z]) => [wx(sd, y, z), y, z]), 0.4, 0.2, GOLD, 6);
  for (let i = 0; i < arm.length - 1; i++) {
    const [y0, z0] = arm[i], [y1, z1] = arm[i + 1];
    put(GB, box(0.1, 0.1, Math.hypot(y1 - y0, z1 - z0) + 0.05), HALO, [wx(sd, (y0 + y1) / 2, (z0 + z1) / 2), (y0 + y1) / 2 + 0.36, (z0 + z1) / 2], [-Math.atan2(y1 - y0, z1 - z0), 0, 0]);
  }
  const NF = 11;
  for (let i = 0; i < NF; i++) {
    const t = i / (NF - 1), q = arm[Math.min(arm.length - 1, Math.round(t * (arm.length - 1)))];
    const al = (-84 + t * 98) * Math.PI / 180; // hanging down at the shoulder -> streaming back and up at the tip
    const L = 3.2 + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) * 2.6 - t * t * 0.6;
    feather(root, sd, q, al, L, 1.3, 0.2, i % 2 ? PEARL : SKY, 0);
    feather(root, sd, q, al + 0.06, L * 0.64, 1.3, 0.2, i % 2 ? SKY : PEARL2, 0.28);
    feather(root, sd, q, al + 0.1, L * 0.3, 0.9, 0.13, i % 2 ? GOLD : GOLD2, 0.45);
    // a glowing gold quill down each primary (inner face, toward the runner)
    const cy = q[0] + Math.sin(al) * L * 0.55, cz = q[1] + Math.cos(al) * L * 0.55;
    put(GB, box(0.06, 0.08, L * 0.6), HALO, [wx(sd, cy, cz) - sd * 0.2, cy, cz], [-al, 0, 0]);
  }
  const tip = arm[arm.length - 1];
  gemS(GA, [wx(sd, tip[0], tip[1]), tip[0] + 0.5, tip[1] + 0.2], 0.4, DIA);
});

// ---------- ROCKET BOOSTERS out the back ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.42, y = 1.25;
  limb(root, [x, y, 5.6], [x, y, 7.4], 0.85, 0.85, PEARL, 10);
  put(root, ball(0.86, 1), PEARL, [x, y, 5.6]);
  [5.9, 6.6, 7.3].forEach((z) => put(root, new T.TorusGeometry(0.88, 0.1, 4, 12), GOLD, [x, y, z]));
  limb(root, [x, y, 7.4], [x, y, 8.0], 0.62, 0.82, GOLD2, 10); // nozzle
  put(GC, new T.CylinderGeometry(0.6, 0.6, 0.06, 10), FIRE, [x, y, 7.98], [Math.PI / 2, 0, 0]);
  spike(GC, [x, y, 7.9], [0, 0, 1], 1.1, 0.42, FIRE, 6); // flame cone
  [0, 1, 2, 3].forEach((k) => { // tail fins
    const a = k * Math.PI / 2 + Math.PI / 4;
    put(root, box(0.1, 0.7, 1.1), GOLD, [x + Math.cos(a) * 1.0, y + Math.sin(a) * 1.0, 6.9], [0, 0, a + Math.PI / 2]);
  });
});

// ---------- THE CROWNED ARCH over the back of the belt ----------
const AZ = 4.6, ACY = 5.8, AXX = 4.75, AYY = 4.2, NV = 14;
[-1, 1].forEach((sd) => {
  put(root, box(1.6, 0.6, 1.6), GOLD2, [sd * AXX, 0.3, AZ]);
  put(root, box(1.15, 5.6, 1.15), PEARL, [sd * AXX, 3.4, AZ]);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(root, box(0.15, 5.6, 0.15), GOLD, [sd * AXX + a * 0.56, 3.4, AZ + b * 0.56]));
  put(root, box(1.45, 0.4, 1.45), GOLD, [sd * AXX, ACY + 0.2, AZ]);
  bezel([sd * (AXX + 0.6), 3.2, AZ], 0.24, sd);
  put(root, box(1.4, 0.3, 1.4), GOLD, [sd * AXX, 0.75, AZ]);
});
for (let i = 0; i < NV; i++) {
  const t0 = Math.PI - i / NV * Math.PI, t1 = Math.PI - (i + 1) / NV * Math.PI, tm = (t0 + t1) / 2;
  const p0 = [Math.cos(t0) * AXX, ACY + Math.sin(t0) * AYY], p1 = [Math.cos(t1) * AXX, ACY + Math.sin(t1) * AYY];
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const nx = -Math.sin(ang), ny = Math.cos(ang), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  put(root, box(len + 0.08, 0.7, 1.2), i % 2 ? GOLD2 : GOLD, [mx + nx * 0.2, my + ny * 0.2, AZ], [0, 0, ang]);
  put(root, box(len + 0.06, 0.36, 0.9), PEARL, [mx - nx * 0.3, my - ny * 0.3, AZ], [0, 0, ang]);
  [-1, 1].forEach((fz) => put(GB, box(len, 0.09, 0.07), HALO, [mx - nx * 0.5, my - ny * 0.5, AZ + fz * 0.46], [0, 0, ang]));
  if (i % 2 === 0 && i !== 6) gemS(GA, [Math.cos(tm) * (AXX + 0.62), ACY + Math.sin(tm) * (AYY + 0.62), AZ], 0.24, DIA);
}
put(root, box(1.5, 1.6, 1.4), GOLD, [0, ACY + AYY + 0.3, AZ]); // keystone
bezel([0, ACY + AYY + 0.25, AZ + 0.75], 0.32, 'z');
{ const g = new T.OctahedronGeometry(0.32, 0); g.scale(1, 1.25, 0.6); put(GA, g, DIA, [0, ACY + AYY + 0.25, AZ + 0.86]); }
put(root, box(2.6, 0.3, 1.5), GOLD2, [0, ACY + AYY + 1.25, AZ]);
crown([0, ACY + AYY + 1.4, AZ], 1.0, 1.5, 7, DIA, 1.3);
// a halo ring hovering on the crown's cross
put(GB, new T.TorusGeometry(1.2, 0.1, 4, 20), HALO, [0, ACY + AYY + 3.6, AZ], [Math.PI / 2 - 0.25, 0, 0]);
limb(root, [0, ACY + AYY + 2.9, AZ], [0, ACY + AYY + 3.6, AZ], 0.06, 0.06, GOLD, 4);

// (the anti-flicker pad grows grounded pieces a hair below y 0: clamp them back onto the ground)
root.updateMatrixWorld(true);
root.traverse((o) => {
  if (!o.isMesh) return;
  const a = o.geometry.attributes.position, inv = o.matrixWorld.clone().invert(), v = new T.Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
    if (v.y < 0) { v.y = 0; v.applyMatrix4(inv); a.setXYZ(i, v.x, v.y, v.z); }
  }
});
[-1, 1].forEach((sd) => fx('body', [sd * 3.42, 1.25, 8.6], 'flame', { color: 0xff7a1a, color2: 0xffe08a, rate: 12, light: 5 }));
fx('body', [0, ACY + AYY + 3.0, AZ], 'glitter', { color: 0xffe27a, color2: 0xa8f4ff, rate: 10, light: 6 });
// ==== MODEL END
