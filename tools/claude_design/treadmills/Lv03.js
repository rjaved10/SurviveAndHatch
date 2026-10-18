// META {"name":"Treadmill Lv3 Garden","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#5fbf48","bg":"#161d16","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV3 - GARDEN: a garden-shed machine overgrown with life. Leaf-green body with cream trim, planter-box
// side pods full of round hedge bushes dotted with flowers, terracotta pots with big sunflowers on the back
// corners, vines climbing the console towers, and a hedge crown on top with pink and yellow blooms. No glow yet.
const GRN = S(0x4f9e3c), GRN2 = S(0x3b7a2e), CREAM = S(0xefe4c4), LEAF = S(0x5fbf48), LEAF2 = S(0x3f9134),
  LEAF3 = S(0x77d158), POT = S(0xc66a3a), POT2 = S(0x9c4f29), SOIL = S(0x4a3324), PINK = S(0xff7fb0),
  YEL = S(0xffd23f), PURP = S(0xa47cff), ORNG = S(0xff9a3a), SUN = S(0xffc21f), SUNC = S(0x6b3f1e), DECK = S(0x2f332b);
const TILT = -20 * Math.PI / 180, /* (the live screen leans its top AWAY from the runner, -Z) */ cT = Math.cos(TILT), sT = Math.sin(TILT);
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => (y0 = Math.max(y0, 0.05), put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot));
const cyl = (par, mat, r, h, p, rot, seg) => put(par, new T.CylinderGeometry(r, r, h, seg || 8), mat, p, rot);
const scr = (u, v, w) => [u, 5.4 + v * cT - w * sT, -4.6 + v * sT + w * cT];
const sbx = (par, mat, u0, u1, v0, v1, w0, w1) => put(par, box(u1 - u0, v1 - v0, w1 - w0), mat, scr((u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2), [TILT, 0, 0]);
// a flower: 5 petals round a centre, facing direction n (roughly up/out), radius r
const flower = (p, n, r, petal, centre) => {
  const N = V(n[0], n[1], n[2]).normalize();
  const g = new T.Group(); g.position.set(p[0], p[1], p[2]); g.quaternion.setFromUnitVectors(V(0, 0, 1), N); root.add(g);
  for (let k = 0; k < 5; k++) {
    const a = k * 2 * Math.PI / 5, m = new T.Mesh(box(r * 0.95, r * 0.6, r * 0.18), petal);
    m.position.set(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0); m.rotation.z = a; g.add(m);
  }
  const c = new T.Mesh(blob(r * 0.42, r * 0.42, r * 0.28, 0), centre || YEL); c.position.z = r * 0.12; g.add(c);
};
const FL = [PINK, PURP, ORNG, PINK, YEL];

// ---- deck + rear roller
bx(root, DECK, -2.45, 2.45, 0, 0.74, -5.5, 5.6);
cyl(root, GRN2, 0.42, 4.9, [0, 0.48, 5.75], [0, 0, Math.PI / 2], 8);
[-1, 1].forEach((sd) => cyl(root, CREAM, 0.22, 0.2, [sd * 2.5, 0.48, 5.75], [0, 0, Math.PI / 2], 8));

// ---- planter-box pods: green box, cream rim + slats, soil, round bushes with flowers
[-1, 1].forEach((sd) => {
  bx(root, GRN, sd * 2.5, sd * 3.95, 0.15, 1.45, -4.4, 5.6);
  bx(root, CREAM, sd * 2.5, sd * 4.08, 1.45, 1.62, -4.45, 5.7);
  bx(root, GRN2, sd * 2.6, sd * 3.95, 0, 0.18, -4.3, 5.5);
  for (let k = 0; k < 6; k++) bx(root, CREAM, sd * 3.95, sd * 4.04, 0.25, 1.4, -3.9 + k * 1.75 - 0.09, -3.9 + k * 1.75 + 0.09); // slats
  bx(root, SOIL, sd * 2.7, sd * 3.85, 1.62, 1.72, -4.2, 3.9);
  for (let k = 0; k < 5; k++) {                                         // bushes along the planter
    const z = -3.6 + k * 1.75, s = 0.72 + (k % 2) * 0.12;
    put(root, blob(s * 0.85, s * 0.85, s * 1.05, 1), k % 2 ? LEAF : LEAF2, [sd * 3.35, 1.75 + s * 0.6, z]);
    flower([sd * (3.35 + s * 0.55), 1.75 + s * 0.95, z + 0.2], [sd, 0.8, 0.2], 0.5, FL[k % 5], k % 2 ? YEL : S(0xffffff));
  }
  // terracotta pot with a sunflower on the back corner
  put(root, new T.CylinderGeometry(0.72, 0.52, 1.1, 8), POT, [sd * 3.25, 2.2, 4.85]);
  cyl(root, POT2, 0.8, 0.22, [sd * 3.25, 2.75, 4.85], null, 8);
  cyl(root, SOIL, 0.62, 0.06, [sd * 3.25, 2.86, 4.85], null, 8);
  limb(root, [sd * 3.25, 2.85, 4.85], [sd * 3.45, 4.6, 4.95], 0.09, 0.08, LEAF2, 5);
  put(root, flat(0.5, 0.08, 0.25, 0), LEAF, [sd * 3.6, 3.6, 4.9], [0, 0, sd * 0.5]);
  put(root, flat(0.5, 0.08, 0.25, 0), LEAF, [sd * 3.0, 3.95, 4.9], [0, 0, -sd * 0.5]);
  const sp = [sd * 3.5, 4.85, 5.05], g = new T.Group(); g.position.set(...sp); g.rotation.x = 0.35; root.add(g);
  for (let k = 0; k < 10; k++) {
    const a = k * 2 * Math.PI / 10, m = new T.Mesh(box(0.5, 0.22, 0.08), SUN);
    m.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0); m.rotation.z = a; g.add(m);
  }
  const c = new T.Mesh(blob(0.36, 0.36, 0.16, 1), SUNC); c.position.z = 0.06; g.add(c);
});

// ---- rear step: a mossy plank with little pebbles
bx(root, CREAM, -4.0, 4.0, 0, 0.5, 6.15, 7.0);
bx(root, GRN2, -4.05, 4.05, 0.5, 0.6, 6.1, 7.05);

// ---- console: green dash with a cream lattice, towers wrapped in vines, the housing, a hedge crown
bx(root, GRN, -2.95, 2.95, 0, 3.4, -6.6, -5.5);
bx(root, CREAM, -3.0, 3.0, 3.4, 3.58, -6.72, -5.3);
bx(root, GRN2, -2.95, 2.95, 3.55, 7.35, -6.4, -6.1);
bx(root, GRN2, -4.0, 4.0, 0, 0.45, -7.0, -5.4);
for (let k = -2; k <= 2; k++) {                                          // lattice on the dash front
  put(root, box(0.14, 3.6, 0.08), CREAM, [k * 1.1, 1.9, -6.65], [0, 0, 0.6]);
  put(root, box(0.14, 3.6, 0.08), CREAM, [k * 1.1, 1.9, -6.68], [0, 0, -0.6]);
}
bx(root, CREAM, -2.95, 2.95, 0.45, 0.6, -6.75, -6.55);
[-1, 1].forEach((sd) => {
  bx(root, GRN, sd * 2.9, sd * 3.95, 0, 7.35, -6.4, -4.4);
  bx(root, CREAM, sd * 3.8, sd * 4.05, 0.05, 7.35, -4.6, -4.3);
  bx(root, CREAM, sd * 3.8, sd * 4.05, 0.05, 7.35, -6.5, -6.2);
  // a vine spiralling up the outside of the tower, with leaves
  const pts = [];
  for (let k = 0; k <= 8; k++) { const y = 0.6 + k * 0.82, a = k * 0.9; pts.push([sd * (4.1 + 0.08 * Math.sin(a)), y, -5.4 + 0.75 * Math.cos(a)]); }
  for (let k = 0; k < pts.length - 1; k++) limb(root, pts[k], pts[k + 1], 0.1, 0.1, LEAF2, 5);
  pts.forEach((p, k) => { if (k % 2 === 1) put(root, flat(0.34, 0.08, 0.2, 0), k % 2 ? LEAF : LEAF3, [p[0] + sd * 0.12, p[1] + 0.12, p[2]], [0.4, 0, sd * (0.6 + 0.2 * (k % 3))]); });
  flower([sd * 4.2, 4.9, -5.6], [sd, 0.2, 0.2], 0.45, sd > 0 ? PINK : PURP);
  // handlebar: a green bar with cream grip, a little leaf at the end
  limb(root, [sd * 3.2, 4.6, -4.35], [sd * 3.2, 4.6, -1.7], 0.17, 0.17, GRN2, 8);
  cyl(root, CREAM, 0.22, 1.4, [sd * 3.2, 4.6, -2.5], [Math.PI / 2, 0, 0], 8);
  put(root, flat(0.32, 0.08, 0.2, 0), LEAF, [sd * 3.2, 4.85, -1.75], [0, 0.6, sd * 0.5]);
});
put(root, box(5.8, 4.0, 0.6), GRN2, [0, 5.27, -4.96], [TILT, 0, 0]);
sbx(root, CREAM, -2.98, -2.66, -2.25, 1.95, -0.2, 0.08);
sbx(root, CREAM, 2.66, 2.98, -2.25, 1.95, -0.2, 0.08);
sbx(root, CREAM, -2.98, 2.98, 1.76, 1.98, -0.34, -0.06);
sbx(root, CREAM, -2.98, 2.98, -2.25, -1.76, -0.2, 0.08);
// planter box on top + a hedge crown with blooms
bx(root, GRN, -4.1, 4.1, 7.35, 8.0, -6.55, -4.45);
bx(root, CREAM, -4.2, 4.2, 8.0, 8.15, -6.65, -4.35);
bx(root, SOIL, -3.9, 3.9, 8.1, 8.2, -6.4, -4.6);
[[-3.0, 0.85], [-1.5, 1.0], [0, 1.15], [1.5, 1.0], [3.0, 0.85]].forEach(([x, s], k) => {
  put(root, blob(s, s * 0.9, s * 0.95, 1), k % 2 ? LEAF2 : LEAF, [x, 8.2 + s * 0.65, -5.5]);
  put(root, blob(s * 0.5, s * 0.45, s * 0.5, 0), LEAF3, [x + 0.2, 8.2 + s * 1.2, -5.25]);
});
[[-2.25, 9.3, -4.75, PINK], [-0.7, 9.55, -4.65, YEL], [0.75, 9.6, -4.7, PURP], [2.25, 9.3, -4.75, ORNG], [0, 10.15, -5.4, PINK], [-3.0, 9.0, -6.3, YEL], [3.0, 9.0, -6.3, PINK]].forEach(([x, y, z, m], k) =>
  flower([x, y, z], [x * 0.15, 0.7, z > -5.5 ? 0.7 : -0.7], 0.55, m, k % 2 ? S(0xffffff) : YEL));
// ==== MODEL END
