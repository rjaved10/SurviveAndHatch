// META {"name":"Mutant Behemoth","rarity":"Secret","egg":"Wasteland","anim":"Titan","accent":"#7dff4a","bg":"#0d140c","cam":[0,5.2,24],"look":[0,4.4,0]}
// ==== MODEL START
// MUTANT BEHEMOTH (SECRET): a hulking toxic mutant colossus (concept: Models/NewPets/menace/MutantBehemoth_7.png).
// Sickly dark-teal hide bulging with glowing green veins, buried under RUSTY SPIKED ARMOUR: giant spiked pauldrons
// with glowing vents, a riveted breastplate holding a pulsing RADIOACTIVE CORE. Its head hangs low between its
// shoulders inside a cracked GAS MASK: round glowing toxic goggles under angry iron brows, a grilled respirator,
// two rusty filter cans and broken tusks. Three glass CANISTERS of glowing ooze are plugged into its back by
// hoses, and its huge knuckle-dragging fists drip toxic goo.
const HIDE = S(0x2e4a40), HIDE2 = S(0x203530), HIDE3 = S(0x3c5e50); // mutated teal-green hide
const RUST = S(0x7a3a1c), RUST2 = S(0x55260f), RUST3 = S(0x9c5228), IRON = S(0x3b3f45), IRON2 = S(0x2a2d32);
const MASK = S(0x56635f), MASK2 = S(0x3f4a47), HOSE = S(0x1d2124), BONE = S(0xd8cfb4), CLAW = S(0x2a2420);
const DARK = P(0x070908), GLASSC = P(0x9ad7a0);
const TOX = G(0x6bff3a), TOX2 = G(0xc4ff5a), TOX3 = G(0x2edc4a);
// ---- local helpers
const loft = (rings, seg) => {
  const P = [];
  const rp = rings.map(([y, w, df, db, zo]) => {
    const pts = [];
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const sq = Math.min(1 / Math.max(Math.abs(c), Math.abs(sn) * 0.92, 0.72), 1.18);
      pts.push([c * w * sq, y, (sn < 0 ? sn * df : sn * db) * sq + zo]);
    }
    return pts;
  });
  for (let r = 0; r < rp.length - 1; r++) for (let k = 0; k < seg; k++) {
    const k2 = (k + 1) % seg, A = rp[r], B = rp[r + 1];
    P.push(...A[k], ...B[k], ...B[k2], ...A[k], ...B[k2], ...A[k2]);
  }
  const cen = (ring) => ring.reduce((s, p) => [s[0] + p[0] / seg, s[1] + p[1] / seg, s[2] + p[2] / seg], [0, 0, 0]);
  const top = rp[rp.length - 1], bot = rp[0], ct = cen(top), cb = cen(bot);
  for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg; P.push(...top[k], ...ct, ...top[k2], ...bot[k], ...bot[k2], ...cb); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return g;
};
const aim = (m, n, up) => {
  const Z = V(n[0], n[1], n[2]).normalize();
  const U = up ? V(up[0], up[1], up[2]) : V(0, 1, 0);
  const X = new T.Vector3().crossVectors(U, Z).normalize();
  const Y = new T.Vector3().crossVectors(Z, X).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
  return m;
};
// a rusty spike on a ringed iron base
const rspike = (parent, p, dir, len, rad) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const b = put(parent, new T.CylinderGeometry(rad * 1.25, rad * 1.35, len * 0.18, 7), IRON2, [p[0] + d.x * len * 0.05, p[1] + d.y * len * 0.05, p[2] + d.z * len * 0.05]);
  b.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  spike(parent, [p[0] + d.x * len * 0.12, p[1] + d.y * len * 0.12, p[2] + d.z * len * 0.12], dir, len, rad, RUST3, 6);
};
// a dripping goo trail: a glowing streak + a hanging drop
const goo = (parent, p, len, w) => {
  put(parent, blob(w, len, w * 0.6, 1), TOX, [p[0], p[1] - len * 0.6, p[2]]);
  put(parent, ball(w * 1.1, 1), TOX2, [p[0], p[1] - len * 1.55, p[2]]);
};
const rivet = (parent, p) => put(parent, ball(0.08, 0), IRON, p);
// ---- BODY: a hunched hulk (massive shoulders + back, head slung low in front)
//            y    halfW frontD backD zOff
const hull = [
  [2.4, 1.3, 1.0, 1.1, 0.35],
  [3.2, 1.85, 1.4, 1.4, 0.35],
  [4.1, 1.95, 1.5, 1.6, 0.2],
  [5.0, 2.4, 1.7, 1.95, 0.05],
  [5.9, 2.8, 1.8, 2.15, -0.1],
  [6.7, 2.6, 1.55, 2.15, -0.05],
  [7.35, 1.85, 1.0, 1.8, 0.15],
  [7.7, 1.0, 0.5, 1.05, 0.35],
];
put(root, loft(hull, 14), HIDE);
const hullAt = (y, a, out) => {
  let i = 0;
  while (i < hull.length - 2 && hull[i + 1][0] < y) i++;
  const A = hull[i], B = hull[i + 1], u = Math.min(Math.max((y - A[0]) / (B[0] - A[0]), 0), 1);
  const L = A.map((v, k) => v + (B[k] - v) * u);
  const c = Math.cos(a), sn = Math.sin(a);
  const sq = Math.min(1 / Math.max(Math.abs(c), Math.abs(sn) * 0.92, 0.72), 1.18);
  const d = sn < 0 ? L[2] : L[3];
  const n = V(c / L[1], 0, sn / d).normalize();
  const o = out || 0;
  return { p: [c * L[1] * sq + n.x * o, y, sn * d * sq + L[4] + n.z * o], n: [n.x, 0, n.z] };
};
const FRONT = -Math.PI / 2, BACK = Math.PI / 2;
// glowing mutant veins branching over the flanks + belly
[-1, 1].forEach((sd) => {
  const a0 = sd < 0 ? Math.PI : 0;
  const pts = [hullAt(6.2, a0 + sd * 0.2, 0.03).p, hullAt(5.5, a0 - sd * 0.15, 0.03).p, hullAt(4.8, a0 + sd * 0.25, 0.03).p, hullAt(4.0, a0 - sd * 0.1, 0.03).p, hullAt(3.3, a0 + sd * 0.3, 0.03).p];
  for (let i = 0; i < pts.length - 1; i++) limb(root, pts[i], pts[i + 1], 0.08, 0.06, TOX3, 4);
  limb(root, pts[2], hullAt(4.3, a0 + sd * 0.7, 0.03).p, 0.06, 0.04, TOX3, 4);
  limb(root, pts[1], hullAt(5.9, a0 - sd * 0.6, 0.03).p, 0.06, 0.04, TOX3, 4);
});
// RIVETED BREASTPLATE with the RADIOACTIVE CORE
const BP = hullAt(5.6, FRONT, 0.1);
put(root, blob(2.05, 1.25, 0.6, 1), RUST, [0, 5.55, BP.p[2] + 0.25]);
put(root, blob(1.75, 0.3, 0.55, 1), RUST2, [0, 6.6, BP.p[2] + 0.35]); // top trim
[-1, 1].forEach((sd) => {
  rspike(root, [sd * 1.3, 6.4, BP.p[2] - 0.05], [sd * 0.5, 0.4, -1], 0.6, 0.15);
  for (let k = 0; k < 3; k++) put(root, box(0.55, 0.14, 1.0), RUST2, [sd * (0.95 + k * 0.05), 4.45 - k * 0.32, BP.p[2] + 0.35 + k * 0.08], [0, sd * 0.25, 0]); // rib plates
});
for (let k = 0; k < 6; k++) rivet(root, [-1.5 + (k % 3) * 1.5 + (k % 3 === 1 ? 0 : 0), k < 3 ? 6.15 : 4.95, BP.p[2] - 0.3]);
const CORE = [0, 5.45, BP.p[2] - 0.4];
put(root, new T.CylinderGeometry(0.85, 0.85, 0.35, 6), IRON2, CORE, [Math.PI / 2, 0, 0]); // hex socket
put(root, new T.TorusGeometry(0.72, 0.12, 4, 6), RUST3, [CORE[0], CORE[1], CORE[2] - 0.2]);
put(root, ball(0.6, 1), TOX, [CORE[0], CORE[1], CORE[2] - 0.15]);
put(root, ball(0.32, 1), TOX2, [CORE[0], CORE[1], CORE[2] - 0.55]);
for (let k = 0; k < 3; k++) { // a radiation trefoil cage over the core
  const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
  limb(root, [Math.cos(a) * 0.15, CORE[1] + Math.sin(a) * 0.15, CORE[2] - 0.62], [Math.cos(a) * 0.82, CORE[1] + Math.sin(a) * 0.82, CORE[2] - 0.35], 0.07, 0.07, IRON, 4);
}
// two small vent lights under the core + glowing hoses looping down to the belt
[-1, 1].forEach((sd) => {
  put(root, new T.CylinderGeometry(0.26, 0.26, 0.2, 8), TOX2, [sd * 0.55, 4.6, BP.p[2] - 0.05], [Math.PI / 2, 0, 0]);
  put(root, new T.TorusGeometry(0.3, 0.07, 4, 8), IRON2, [sd * 0.55, 4.6, BP.p[2] - 0.12]);
  chain(root, curvePts([[sd * 1.2, 5.0, BP.p[2] + 0.1], [sd * 1.55, 4.1, BP.p[2] - 0.15], [sd * 1.0, 3.35, BP.p[2] + 0.1], [sd * 0.45, 3.1, BP.p[2] + 0.25]], 6), 0.14, 0.14, HOSE, 6);
  for (let k = 0; k < 3; k++) put(root, new T.TorusGeometry(0.15, 0.05, 4, 8), TOX3, [sd * (1.45 - k * 0.18), 4.35 - k * 0.4, BP.p[2] - 0.1], [Math.PI / 2, 0, sd * 0.4]);
});
// belt + a rusty plated loin flap dripping goo
const belt = new T.TorusGeometry(1.95, 0.22, 4, 14); belt.rotateX(Math.PI / 2); belt.scale(1, 1, 0.8);
put(root, belt, IRON2, [0, 3.15, 0.3]);
put(root, box(1.2, 1.25, 0.25), RUST2, [0, 2.6, -1.2], [0.15, 0, 0]);
put(root, box(0.55, 0.4, 0.15), RUST3, [0, 3.1, -1.35]);
goo(root, [0.3, 2.05, -1.32], 0.3, 0.1);
goo(root, [-0.35, 2.15, -1.3], 0.22, 0.08);
goo(root, [0.05, 4.3, BP.p[2] - 0.18], 0.25, 0.09);
// spiked collar plates rising behind the head
for (let k = 0; k < 7; k++) {
  const a = BACK + (k - 3) * 0.42, s = hullAt(7.3, a, 0.05);
  const pl = put(root, box(0.85, 0.75, 0.22), k % 2 ? RUST : RUST2, [s.p[0], 7.55, s.p[2]]);
  aim(pl, s.n); pl.rotateX(-0.5);
  if (k % 2 === 0) rspike(root, [s.p[0], 7.8, s.p[2]], [s.n[0] * 0.5, 1, s.n[2] * 0.5 + 0.2], 0.85, 0.2);
}
// BACK: three glass canisters of glowing ooze in iron frames, plugged in by hoses
const CANS = [[0, 6.3, 2.55, 1.6], [-1.25, 5.5, 2.3, 1.3], [1.25, 5.5, 2.3, 1.3]];
const canTop = [];
CANS.forEach(([x, y, z, h], i) => {
  put(root, new T.CylinderGeometry(0.42, 0.42, h, 8), TOX, [x, y, z], [-0.25, 0, 0]);
  put(root, new T.CylinderGeometry(0.47, 0.47, h * 0.15, 8), IRON, [x, y + h * 0.48, z + h * 0.12], [-0.25, 0, 0]);
  put(root, new T.CylinderGeometry(0.47, 0.47, h * 0.15, 8), IRON, [x, y - h * 0.48, z - h * 0.12], [-0.25, 0, 0]);
  [-1, 1].forEach((s2) => limb(root, [x + s2 * 0.45, y - h * 0.48, z - h * 0.12], [x + s2 * 0.45, y + h * 0.48, z + h * 0.12], 0.06, 0.06, IRON2, 4));
  put(root, ball(0.14, 1), TOX2, [x + 0.15, y + 0.15, z - 0.37]); // a bubble
  const top = [x, y + h * 0.56, z + h * 0.14];
  spike(root, top, [0, 1, 0.25], 0.35, 0.16, RUST3, 6); // valve cap
  canTop.push(top);
  // hose from the canister bottom into the back
  const bot = [x, y - h * 0.55, z - h * 0.15];
  chain(root, curvePts([bot, [x * 1.1, bot[1] - 0.45, z - 0.2], [x * 0.9, bot[1] - 0.6, hullAt(bot[1] - 0.6, BACK).p[2] - 0.1]], 4), 0.12, 0.12, HOSE, 6);
  // straps holding the rack
  if (i === 0) [-1, 1].forEach((s2) => limb(root, [s2 * 1.6, 6.9, 1.4], [s2 * 0.35, 6.4, 2.6], 0.1, 0.1, IRON2, 4));
});
// lower-back armour plates + spine spikes on the hump
for (let k = 0; k < 5; k++) {
  const a = BACK + (k - 2) * 0.5, s2 = hullAt(4.1, a, 0.1);
  const pl = put(root, box(1.05, 0.9, 0.24), k % 2 ? RUST2 : RUST, s2.p); aim(pl, s2.n);
  if (k % 2 === 0) rspike(root, s2.p, [s2.n[0], 0.3, s2.n[2]], 0.6, 0.16);
}
[-1, 1].forEach((sd) => {
  const s2 = hullAt(6.2, BACK + sd * 1.0, 0.05);
  const pl = put(root, box(1.1, 1.0, 0.24), RUST2, s2.p); aim(pl, s2.n);
  rspike(root, s2.p, [s2.n[0], 0.6, s2.n[2]], 0.75, 0.18);
});
// hoses from the side canisters arcing over the shoulders to the respirator
[-1, 1].forEach((sd) => {
  chain(root, curvePts([[sd * 1.25, 6.25, 2.5], [sd * 1.4, 7.6, 1.6], [sd * 1.2, 7.7, 0.0], [sd * 0.95, 7.1, -1.2]], 7), 0.13, 0.13, HOSE, 6);
});
// ---- HEAD: low between the shoulders, a cracked gas mask with goggles + respirator
const head = joint('Head', [0, 7.2, -1.4], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.6 });
const HY = 7.3, HZ = -2.1;
put(head, blob(1.2, 1.1, 1.15, 1), HIDE2, [0, HY + 0.15, HZ + 0.25]);
put(head, blob(1.2, 1.05, 0.7, 1), MASK, [0, HY + 0.15, HZ - 0.5]); // mask shell
put(head, box(2.1, 0.32, 0.55), IRON, [0, HY + 1.0, HZ - 0.35], [0.3, 0, 0]); // head strap plate
for (let k = -1; k <= 1; k += 2) rspike(head, [k * 0.45, HY + 1.1, HZ - 0.2], [k * 0.4, 1, 0.5], 0.6, 0.15);
// goggles: rusty rims, glowing toxic lenses, angry iron brows chopped over them
const eyeAt = {};
[-1, 1].forEach((sd) => {
  const E = [sd * 0.52, HY + 0.38, HZ - 1.08];
  eyeAt[sd] = E;
  put(head, new T.CylinderGeometry(0.4, 0.42, 0.3, 10), RUST2, E, [Math.PI / 2 - 0.15, 0, 0]);
  put(head, new T.CylinderGeometry(0.31, 0.31, 0.12, 10), TOX, [E[0], E[1], E[2] - 0.15], [Math.PI / 2 - 0.15, 0, 0]);
  put(head, box(0.3, 0.08, 0.06), TOX2, [E[0] + sd * 0.02, E[1] - 0.04, E[2] - 0.22], [0, 0, sd * 0.42]); // hot slit
  put(head, box(1.05, 0.42, 0.55), IRON2, [sd * 0.5, HY + 0.62, HZ - 1.15], [0.15, 0, sd * 0.45]); // angry brow, covering the goggle top
  for (let k = 0; k < 3; k++) rivet(head, [E[0] + Math.cos(k * 2.1) * 0.42, E[1] + Math.sin(k * 2.1) * 0.42, E[2] - 0.12]);
});
// respirator: a grilled snout, filter cans, broken tusks
put(head, box(0.95, 0.75, 0.75), MASK2, [0, HY - 0.32, HZ - 1.25], [-0.15, 0, 0]);
for (let k = 0; k < 4; k++) put(head, box(0.72, 0.07, 0.08), DARK, [0, HY - 0.08 - k * 0.15, HZ - 1.63 - k * 0.02]);
put(head, box(1.0, 0.16, 0.4), IRON, [0, HY - 0.72, HZ - 1.4]);
[-1, 1].forEach((sd) => {
  const F = [sd * 0.75, HY - 0.5, HZ - 1.05];
  const can = put(head, new T.CylinderGeometry(0.3, 0.3, 0.55, 8), RUST, F); can.rotation.set(Math.PI / 2 - 0.4, 0, sd * 0.7);
  put(head, new T.TorusGeometry(0.31, 0.06, 4, 8), TOX3, F, [Math.PI / 2 - 0.4, 0, sd * 0.7]);
  put(head, new T.CylinderGeometry(0.22, 0.22, 0.1, 8), DARK, [F[0] + sd * 0.2, F[1] - 0.12, F[2] - 0.17], [Math.PI / 2 - 0.4, 0, sd * 0.7]);
  // a tusk curling up past the mask
  chain(head, curvePts([[sd * 0.6, HY - 0.9, HZ - 0.95], [sd * 1.05, HY - 0.8, HZ - 1.5], [sd * 1.2, HY - 0.05, HZ - 1.85]], 5), 0.2, 0.05, BONE, 6);
  // crack in the mask leaking glow
  limb(head, [sd * 0.2, HY + 0.95, HZ - 0.85], [sd * 0.45, HY + 0.7, HZ - 0.95], 0.04, 0.035, TOX, 4);
});
// lower jaw slab under the mask, dripping goo
put(head, box(1.3, 0.35, 0.95), HIDE3, [0, HY - 0.95, HZ - 0.95], [-0.2, 0, 0]);
for (let k = -2; k <= 2; k++) spike(head, [k * 0.22, HY - 0.8, HZ - 1.4], [0, 1, -0.1], 0.25, 0.06, BONE, 4);
goo(head, [0.15, HY - 1.05, HZ - 1.4], 0.25, 0.09);
// ---- ARMS: huge, knuckle-dragging, spiked pauldrons with glowing vents, rusty gauntlets, clawed fists
const fistAt = {};
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 2.6, 6.3, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 0.8, phase: sd * 1.3 });
  put(A, ball(1.05, 1), HIDE, [sd * 2.8, 6.15, -0.1]);
  // pauldron
  put(A, blob(1.5, 0.95, 1.45, 1), RUST, [sd * 3.05, 6.95, -0.05], [0, 0, sd * -0.25]);
  put(A, blob(1.35, 0.4, 1.3, 1), RUST2, [sd * 3.2, 6.35, -0.05], [0, 0, sd * -0.4]);
  put(A, new T.CylinderGeometry(0.42, 0.42, 0.18, 9), TOX, [sd * 4.35, 6.65, -0.1], [0, 0, Math.PI / 2 - sd * 0.4]); // vent
  put(A, new T.TorusGeometry(0.45, 0.09, 4, 9), IRON2, [sd * 4.38, 6.65, -0.1], [0, Math.PI / 2, sd * 0.4]);
  rspike(A, [sd * 2.75, 7.8, -0.55], [sd * 0.25, 1, -0.15], 1.3, 0.3);
  rspike(A, [sd * 3.55, 7.6, 0.25], [sd * 0.7, 1, 0.2], 1.15, 0.27);
  rspike(A, [sd * 3.5, 7.45, -0.85], [sd * 0.6, 0.7, -0.6], 0.9, 0.22);
  for (let k = 0; k < 4; k++) rivet(A, [sd * (3.0 + k * 0.32), 7.55 - k * 0.22, -1.25]);
  // upper arm: bulging muscle with glowing veins + a rusty band
  limb(A, [sd * 3.05, 5.8, -0.2], [sd * 3.45, 4.15, -0.5], 0.92, 0.78, HIDE3, 8);
  limb(A, [sd * 3.25, 5.5, -1.05], [sd * 3.5, 4.6, -1.22], 0.05, 0.04, TOX3, 4);
  limb(A, [sd * 3.5, 4.6, -1.22], [sd * 3.45, 4.0, -1.15], 0.04, 0.035, TOX3, 4);
  put(A, ball(0.75, 1), HIDE2, [sd * 3.45, 4.1, -0.55]);
  // forearm in a spiked rusty gauntlet
  limb(A, [sd * 3.45, 4.0, -0.6], [sd * 3.55, 2.35, -1.0], 0.8, 0.9, HIDE, 8);
  const gn = new T.CylinderGeometry(1.02, 0.95, 1.3, 8);
  put(A, gn, RUST, [sd * 3.52, 2.95, -0.85], [-0.25, 0, 0]);
  put(A, new T.CylinderGeometry(1.06, 1.06, 0.2, 8), IRON2, [sd * 3.52, 3.55, -0.7], [-0.25, 0, 0]);
  for (let k = 0; k < 3; k++) rspike(A, [sd * 4.4, 2.6 + k * 0.42, -0.85 + k * 0.14], [sd * 1, 0.25, 0], 0.65, 0.16);
  // the fist: knuckles, a thumb, dark claws
  const F = [sd * 3.55, 1.45, -1.25];
  fistAt[sd] = F;
  put(A, blob(1.12, 0.95, 1.08, 1), HIDE2, F);
  for (let k = 0; k < 4; k++) {
    put(A, box(0.46, 0.55, 0.55), k % 2 ? HIDE3 : HIDE, [F[0] + (k - 1.5) * 0.5, F[1] + 0.02, F[2] - 0.85]);
    put(A, box(0.5, 0.3, 0.2), IRON, [F[0] + (k - 1.5) * 0.5, F[1] + 0.2, F[2] - 1.18]);
    spike(A, [F[0] + (k - 1.5) * 0.5, F[1] + 0.2, F[2] - 1.25], [0, 0.15, -1], 0.45, 0.12, RUST3, 5);
    spike(A, [F[0] + (k - 1.5) * 0.5, F[1] - 0.25, F[2] - 1.1], [0, -1, -0.3], 0.5, 0.12, CLAW, 5);
  }
  put(A, blob(0.4, 0.48, 0.42, 1), HIDE3, [F[0] - sd * 0.95, F[1] + 0.15, F[2] - 0.4]);
  spike(A, [F[0] - sd * 1.15, F[1] + 0.05, F[2] - 0.7], [-sd * 0.3, -0.4, -1], 0.45, 0.12, CLAW, 5);
  goo(A, [F[0] + sd * 0.6, F[1] - 0.55, F[2] - 0.55], 0.28, 0.1);
  goo(A, [F[0] - sd * 0.2, F[1] - 0.75, F[2] - 0.2], 0.2, 0.08);
});
// ---- LEGS: short, massive, rusty knee guards, three huge clawed toes
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.2, 3.0, 0.45], { type: 'leg', phase: sd });
  put(L, blob(1.1, 1.05, 1.15, 1), HIDE, [sd * 1.4, 2.7, 0.45]);
  limb(L, [sd * 1.5, 2.3, 0.4], [sd * 1.8, 1.15, 0.05], 0.88, 0.75, HIDE3, 8);
  put(L, box(1.0, 0.95, 0.35), RUST, [sd * 1.8, 1.4, -0.68], [0.15, sd * 0.15, 0]);
  rspike(L, [sd * 1.8, 1.45, -0.85], [sd * 0.15, 0.25, -1], 0.6, 0.15);
  limb(L, [sd * 1.8, 1.2, 0.05], [sd * 1.85, 0.5, 0.15], 0.72, 0.78, HIDE, 8);
  put(L, blob(1.0, 0.5, 1.15, 1), HIDE2, [sd * 1.85, 0.5, -0.15]);
  for (let k = -1; k <= 1; k++) {
    put(L, box(0.44, 0.48, 0.7), HIDE3, [sd * 1.85 + k * 0.52, 0.26, -1.05], [0, k * 0.15, 0]);
    spike(L, [sd * 1.85 + k * 0.52, 0.22, -1.4], [0, -0.3, -1], 0.5, 0.15, CLAW, 5);
  }
  put(L, blob(0.12, 0.3, 0.1, 1), TOX, [sd * 2.75, 0.85, 0.1]); // goo on the foot
});
// ---- VFX: toxic goo dripping from the mask + a fist, green smoke + soul wisps venting from the canisters,
// a toxic aura round the body, sparks crackling off the radioactive core (lit)
fx('Head', [0.15, HY - 1.4, HZ - 1.4], 'drip', { color: 0x7dff4a, color2: 0x3dbb1f, rate: 6 });
fx('ArmP', [fistAt[1][0] + 0.6, fistAt[1][1] - 1.0, fistAt[1][2] - 0.55], 'drip', { color: 0x7dff4a, color2: 0x3dbb1f, rate: 4 });
fx('body', canTop[0], 'smoke', { color: 0x4f7a3a, color2: 0x1e2c18, rate: 5 });
fx('body', [0, 6.6, 2.4], 'souls', { color: 0x7dff4a, color2: 0x1ecf3a, rate: 7, light: 5 });
fx('body', [0, 4.8, 0.2], 'aura', { color: 0x4dff2a, color2: 0x0e4a10, rate: 4, onPart: true });
fx('body', [CORE[0], CORE[1], CORE[2] - 0.6], 'sparks', { color: 0xc4ff5a, color2: 0xffffff, rate: 10, light: 7 });
// ---- ITS OWN TRICKS (boss moves)
act('Toxic Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Behemoth Slam', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.7, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.7, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.32, c: 'bump', t0: 0.8, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 0.1, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 1.15, t1: 2.4 },
]);
act('Chest Pound', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'ArmN', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
]);
act('Mutant Charge', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
]);
// ==== MODEL END
