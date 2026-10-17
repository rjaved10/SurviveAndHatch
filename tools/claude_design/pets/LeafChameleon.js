// META {"name":"Leaf Chameleon","rarity":"Epic","egg":"Jungle","anim":"Fox","accent":"#c6ff6a","bg":"#12241a","cam":[0,3.0,12.5],"look":[0,2.1,0.2]}
// ==== MODEL START
// LEAF CHAMELEON: a leaf-green chameleon with a big leaf-shaped casque on its head topped with a yellow flower,
// big orange turret eyes, a sly smile, a ridge of leaf spines down its back, bendy legs with grippy split feet
// and a spiral-curled tail. EPIC glow: glowing leaf veins along its flanks + casque, glowing spine tips, a glowing
// flower heart and glowing tail spots. Its sticky tongue hides in its head and whips out for its trick.
const GRN = S(0x5dbb3c), GRN2 = S(0x47a02c), LIME = S(0x9fe05e), DARK = S(0x2f7a22), PET = S(0xffcf2e), PET2 = S(0xffa51f);
const VEIN = G(0xc6ff6a), HEART = G(0xfff27a), TNG = P(0xff7a9a);
// BODY: tall + narrow, a lime belly stripe
const BC = [0, 2.0, 0.2], BR = [0.8, 0.95, 1.5];
put(root, blob(BR[0], BR[1], BR[2], 2), GRN, BC);
put(root, blob(0.55, 0.45, 1.25, 1), LIME, [0, 1.35, 0.15]);
put(root, blob(0.62, 0.7, 0.55, 1), GRN, [0, 2.15, -1.05]); // chest / neck
const onBody = (sd, y, z, out) => {
  const u = 1 - ((y - BC[1]) / BR[1]) ** 2 - ((z - BC[2]) / BR[2]) ** 2;
  return [sd * (BR[0] * Math.sqrt(Math.max(u, 0)) + (out || 0.01)), y, z];
};
// glowing leaf veins on each flank: a midrib with side veins
[-1, 1].forEach((sd) => {
  const mid = [];
  for (let i = 0; i <= 8; i++) { const z = -0.9 + i * 0.28; mid.push(onBody(sd, 2.05 + Math.sin(i * 0.5) * 0.05, z)); }
  chain(root, mid, 0.05, 0.04, VEIN, 4);
  [2, 4, 6].forEach((i) => {
    [1, -1].forEach((up) => {
      const z0 = mid[i][2], y0 = mid[i][1];
      chain(root, [mid[i], onBody(sd, y0 + up * 0.32, z0 + 0.22), onBody(sd, y0 + up * 0.55, z0 + 0.36)], 0.035, 0.025, VEIN, 4);
    });
  });
});
// a ridge of leaf spines down the back, glowing tips
for (let i = 0; i < 8; i++) {
  const z = -0.95 + i * 0.33, u = 1 - ((z - BC[2]) / BR[2]) ** 2;
  const y = BC[1] + BR[1] * Math.sqrt(Math.max(u, 0)) - 0.05;
  const h = 0.42 - Math.abs(i - 3) * 0.04;
  const lf = put(root, blob(0.07, h, 0.18, 1), i % 2 ? DARK : GRN2, [0, y + h * 0.6, z], [0.35, 0, 0]);
  put(root, ball(0.06, 0), VEIN, [0, y + h * 1.45, z + h * 0.32]);
}
// HEAD (looks about): a big head with a tapering snout, a smile line, turret eyes, the leaf casque + flower
const head = joint('Head', [0, 2.3, -1.25], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 1.1 });
put(head, blob(0.78, 0.78, 0.95, 2), GRN, [0, 2.65, -1.75]);
put(head, blob(0.58, 0.5, 0.62, 1), GRN, [0, 2.48, -2.4]);
put(head, blob(0.5, 0.3, 0.75, 1), LIME, [0, 2.2, -2.05]); // pale chin
// smile: a dark curve along the front of the snout + each side of the jaw, turning up at the corner
// (surfZ: the front-most z of the head + snout surface at x, y)
const surfZ = (x, y) => {
  const f = (c, r) => { const u = 1 - (x / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2; return u > 0 ? c[2] - r[2] * Math.sqrt(u) : 9; };
  return Math.min(f([0, 2.48, -2.4], [0.58, 0.5, 0.62]), f([0, 2.65, -1.75], [0.78, 0.78, 0.95]), f([0, 2.2, -2.05], [0.5, 0.3, 0.75]));
};
[-1, 1].forEach((sd) => {
  const sm = [[0.0, 2.3], [0.16, 2.29], [0.32, 2.3], [0.46, 2.33], [0.58, 2.38], [0.66, 2.48], [0.68, 2.6]].map(([x, y]) => [sd * x, y, surfZ(x, y) - 0.015]);
  chain(head, sm, 0.055, 0.055, P(0x123010), 4);
  put(head, ball(0.04, 0), P(0x1f4a18), [sd * 0.13, 2.66, surfZ(0.13, 2.66) + 0.01]); // nostril
  // turret eye: a green dome with a big orange eye looking forward-out
  const T0 = [sd * 0.6, 2.9, -1.95];
  put(head, blob(0.46, 0.46, 0.46, 1), GRN2, T0);
  const n = V(sd * 0.55, 0.08, -0.85).normalize();
  const e = eye(head, [T0[0] + n.x * 0.36, T0[1] + n.y * 0.36, T0[2] + n.z * 0.36], [n.x, n.y, n.z], 0.36, 0xffa51f);
  const pu = new T.Mesh(blob(0.13, 0.15, 0.08, 1), P(0x1a1420));
  pu.position.set(0, -0.02, 0.1);
  e.add(pu);
  const lid = new T.TorusGeometry(0.38, 0.06, 4, 14);
  const lm = put(head, lid, DARK, [T0[0] + n.x * 0.33, T0[1] + n.y * 0.33, T0[2] + n.z * 0.33]);
  lm.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  const ck = put(head, flat(0.15, 0.04, 0.11, 1), P(0xff8fa6), [sd * 0.55, 2.38, -2.55]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.8, 0, -0.6).normalize());
});
// the casque: a big upright leaf on the crown, veined with light
const CQ = [0, 3.65, -1.3];
put(head, blob(0.1, 0.78, 0.6, 1), GRN2, CQ, [0.55, 0, 0]);
chain(head, curvePts([[0, 3.05, -1.72], [0, 3.65, -1.32], [0, 4.25, -0.88]], 4).map((p) => [0.1, p[1], p[2]]), 0.04, 0.03, VEIN, 4);
chain(head, curvePts([[0, 3.05, -1.72], [0, 3.65, -1.32], [0, 4.25, -0.88]], 4).map((p) => [-0.1, p[1], p[2]]), 0.04, 0.03, VEIN, 4);
// the flower on the front of the casque
const FL = [0, 3.42, -1.92];
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  put(head, flat(0.27, 0.15, 0.07, 1), k % 2 ? PET : PET2, [FL[0] + Math.cos(a) * 0.26, FL[1] + Math.sin(a) * 0.26 * Math.cos(0.5), FL[2] + Math.sin(a) * 0.26 * Math.sin(0.5)], [0.5, 0, a]);
}
put(head, ball(0.14, 1), HEART, [FL[0], FL[1], FL[2] - 0.1]);
// TONGUE: tucked inside the head (pointing back from the mouth); its trick swings it out in front
const tongue = joint('Tongue', [0, 2.38, -2.85], { type: 'move', axis: [1, 0, 0], amp: 0, speed: 0 });
limb(tongue, [0, 2.38, -2.85], [0, 2.38, -1.6], 0.08, 0.07, TNG, 5);
put(tongue, ball(0.17, 1), TNG, [0, 2.38, -1.55]);
// LEGS: bendy chameleon legs (elbow out), split grippy feet
[[-0.75, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 0.6, 1.45, z], { type: 'leg', phase: sd });
    const hip = [sd * 0.6, 1.5, z], knee = [sd * 0.95, 0.98, z + (fb === 'F' ? -0.1 : 0.1)], ft = [sd * 0.92, 0.18, z + (fb === 'F' ? -0.18 : 0.12)];
    limb(L, hip, knee, 0.27, 0.21, GRN, 7);
    put(L, ball(0.21, 1), GRN2, knee);
    limb(L, knee, ft, 0.21, 0.17, GRN, 7);
    put(L, ball(0.16, 1), GRN2, ft);
    // split foot: two grippy toe pads
    [-1, 1].forEach((k) => put(L, blob(0.13, 0.1, 0.24, 1), GRN2, [ft[0] + k * 0.13, 0.1, ft[2] - 0.12], [0, k * 0.4, 0]));
  });
});
// TAIL: sweeps back and down, then curls into a tight spiral, glowing spots along it
const tail = joint('Tail', [0, 1.9, 1.55], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.4 });
const TC = [0, 1.18, 2.6];
const tp = [[0, 1.95, 1.55], [0, 1.95, 2.2]];
for (let i = 0; i <= 14; i++) {
  const u = i / 14, a = Math.PI * 0.5 + u * Math.PI * 3.3, r = 0.82 * (1 - u * 0.78);
  tp.push([0, TC[1] + Math.sin(a) * r, TC[2] + Math.cos(a) * r * -1 + 0.0]);
}
chain(tail, tp.slice(1), 0.3, 0.09, GRN, 6);
limb(tail, tp[0], tp[1], 0.36, 0.3, GRN, 7);
[3, 6, 9, 12].forEach((i) => put(tail, ball(0.07, 0), VEIN, [0.22 - i * 0.01, tp[i][1], tp[i][2]]));
[3, 6, 9, 12].forEach((i) => put(tail, ball(0.07, 0), VEIN, [-0.22 + i * 0.01, tp[i][1], tp[i][2]]));
// (everything but the legs was drawn 0.25 higher: lower it onto the legs)
const DROP = 0.25;
root.children.forEach((o) => { if (!o.userData.joint) o.position.y -= DROP; });
parts.forEach((pt) => { if (!pt.name.startsWith('Leg')) { pt.g.position.y -= DROP; pt.g.userData.joint = [pt.g.userData.joint[0], pt.g.userData.joint[1] - DROP, pt.g.userData.joint[2]]; } });
// ---- ITS OWN TRICKS
act('Tongue Flick', 1.6, [
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: Math.PI, c: 'hold', t0: 0.2, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.08, c: 'bump', t0: 0.15, t1: 1.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.2, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.15, c: 'bump', t0: 1.1, t1: 1.6 },
]);
act('Leaf Shimmy', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.12, c: 'wave', f: 6, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
]);
act('Sneaky Sway', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'wave', f: 1.25, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 1.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'hold', t0: 1.2, t1: 2.2 },
]);
act('Tail Spring', 1.6, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.35, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.4 },
]);
// ==== MODEL END
