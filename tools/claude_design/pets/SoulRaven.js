// META {"name":"Soul Raven","rarity":"Secret","egg":"Shadow","anim":"Bird","accent":"#b45cff","bg":"#110d1e","cam":[0,4.6,20],"look":[0,3.6,0]}
// ==== MODEL START
// SOUL RAVEN: a chubby little black raven with big shiny purple eyes and a hooked beak. Its feathers are layered
// blue-black that fade to violet at the tips and then burn away into glowing purple SOUL FLAMES - a flame crest
// on its head, flaming wing tips and a flaming tail fan. A soul orb glows in its chest (with lit cracks
// round it); a bigger soul orb and two little soul wisps orbit it. Huge half-open wings, fluffy feather pants,
// dark scaly legs with clawed feet.
const INK = S(0x23213b), INK2 = S(0x1a1830), INK3 = S(0x2f2b52), VIO = S(0x5b2bb8), VIO2 = S(0x7a3ae6), BEAK = S(0x34324a);
const LEG = S(0x1b1a2a), CLAW = S(0x4a4766), SOUL = G(0xb45cff), SOUL2 = G(0xe3a6ff), SOUL3 = G(0x8a4dff);
// a feather: a flat tapered leaf from base, pointing along dir, its flat face towards up
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.06, len / 2, 1), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a soul flame: a fat glowing teardrop with a curling tongue on top
const flame = (parent, p, dir, size) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  put(parent, ball(size * 0.55, 1), SOUL, p);
  spike(parent, p, [d.x, d.y, d.z], size * 1.5, size * 0.5, SOUL, 5);
  spike(parent, [p[0] + d.x * size * 0.6 + size * 0.2, p[1] + d.y * size * 0.6, p[2] + d.z * size * 0.6], [d.x + 0.4, d.y, d.z], size * 0.9, size * 0.25, SOUL2, 4);
};
// ---- BODY (a round, tilted-up raven body) + chest feathers fading to violet
put(root, blob(1.55, 1.75, 1.85, 2), INK, [0, 3.0, 0.35], [-0.35, 0, 0]);
for (let r = 0; r < 4; r++) { // overlapping chest-feather scallops
  const n = 5 - (r % 2);
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * 0.48;
    const y = 4.1 - r * 0.55, z = -1.25 - Math.sin(r * 0.6) * 0.15 + Math.abs(x) * 0.35 + r * 0.06;
    const m = put(root, blob(0.3, 0.38, 0.1, 1), r < 2 ? INK3 : r === 2 ? VIO : VIO2, [x, y, z]);
    m.rotation.set(-0.3, x * 0.5, 0);
  }
}
// THE CHEST SOUL ORB with glowing cracks running out of it
put(root, ball(0.52, 2), SOUL, [0, 3.25, -1.55]);
put(root, ball(0.26, 1), SOUL2, [-0.12, 3.38, -1.95]);
put(root, new T.TorusGeometry(0.56, 0.07, 5, 16), INK2, [0, 3.25, -1.6], [0.25, 0, 0]);
[[0.5, 0.35], [-0.55, 0.2], [0.35, -0.5], [-0.4, -0.45], [0.05, 0.65]].forEach(([dx, dy]) => {
  const a = [dx * 1.0, 3.25 + dy * 1.0, -1.5], b = [dx * 1.7, 3.25 + dy * 1.7, -1.32 + Math.abs(dx) * 0.4];
  limb(root, a, b, 0.05, 0.035, SOUL, 4);
  limb(root, b, [b[0] + dy * 0.3, b[1] - dx * 0.3, b[2] + 0.1], 0.035, 0.03, SOUL, 4);
});
// back feathers (layered, down the back)
for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) {
  feather(root, [k * 0.55, 4.0 - r * 0.6, 1.0 + r * 0.35], [k * 0.2, -0.5, 1], 1.1, 0.3, r === 2 ? VIO : INK3, [0, 1, 0.4]);
}
// ---- LEGS (feather pants, scaly legs, clawed feet on the floor)
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.62, 1.65, 0.45], { type: 'leg', phase: sd });
  put(L, blob(0.55, 0.6, 0.6, 1), INK3, [sd * 0.66, 1.62, 0.45]);
  for (let k = 0; k < 3; k++) feather(L, [sd * (0.5 + k * 0.15), 1.4, 0.2 + k * 0.25], [sd * 0.2, -1, 0.1], 0.6, 0.18, k === 1 ? VIO : INK3, [0, 0, -1]);
  limb(L, [sd * 0.66, 1.1, 0.4], [sd * 0.66, 0.2, 0.2], 0.2, 0.15, LEG, 6);
  for (let k = 0; k < 3; k++) put(L, new T.TorusGeometry(0.13, 0.03, 4, 8), CLAW, [sd * 0.66, 0.95 - k * 0.22, 0.36 - k * 0.04], [Math.PI / 2, 0, 0]);
  put(L, ball(0.16, 1), LEG, [sd * 0.66, 0.18, 0.2]);
  [-0.45, 0, 0.45].forEach((a) => { // three toes forward + one back, each with a claw
    const tip = [sd * 0.66 + Math.sin(a) * 0.62, 0.08, 0.2 - Math.cos(a) * 0.62];
    limb(L, [sd * 0.66, 0.12, 0.2], tip, 0.08, 0.06, LEG, 5);
    spike(L, tip, [Math.sin(a), -0.4, -Math.cos(a)], 0.22, 0.06, CLAW, 4);
  });
  limb(L, [sd * 0.66, 0.12, 0.2], [sd * 0.66, 0.08, 0.6], 0.07, 0.06, LEG, 5);
  spike(L, [sd * 0.66, 0.08, 0.6], [0, -0.3, 1], 0.18, 0.05, CLAW, 4);
});
// ---- TAIL FAN (sways): long feathers fading to violet, ending in soul flames
const tail = joint('Tail', [0, 2.2, 1.85], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.6 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.22, -0.32 + Math.abs(k) * 0.03, 1];
  const len = 2.7 - Math.abs(k) * 0.18;
  const base = [k * 0.12, 2.2, 1.8];
  const d = V(...dir).normalize();
  feather(tail, base, dir, len * 0.6, 0.28, INK, [0, 1, 0.3]);
  const mid = [base[0] + d.x * len * 0.55, base[1] + d.y * len * 0.55, base[2] + d.z * len * 0.55];
  feather(tail, mid, dir, len * 0.5, 0.26, Math.abs(k) % 2 ? VIO2 : VIO, [0, 1, 0.3]);
  const tip = [base[0] + d.x * len * 1.02, base[1] + d.y * len * 1.02 + 0.05, base[2] + d.z * len * 1.02];
  if (k % 2 === 0) flame(tail, tip, [d.x * 0.5, 1, d.z * 0.6], 0.28);
  else put(tail, ball(0.12, 1), SOUL2, tip);
}
// ---- HEAD (tilts + bobs, curious)
const head = joint('Head', [0, 4.2, -0.6], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4 });
put(head, blob(1.5, 1.42, 1.45, 2), INK, [0, 4.95, -0.85]);
put(root, blob(1.2, 1.0, 1.15, 1), INK, [0, 4.25, -0.35]); // (the neck: head and body flow together)
put(head, blob(1.0, 0.7, 0.8, 1), INK3, [0, 4.3, -1.35]); // throat ruff
for (let k = -2; k <= 2; k++) feather(head, [k * 0.35, 4.05, -1.65 + Math.abs(k) * 0.2], [k * 0.15, -0.6, -1], 0.6, 0.18, k % 2 ? INK3 : VIO, [0, 1, -0.3]);
// cheek tufts
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) feather(head, [sd * 1.1, 4.9 - k * 0.3, -0.5 + k * 0.15], [sd * 1, -0.2 - k * 0.2, 0.5], 0.7, 0.18, k === 2 ? VIO : INK3, [0, 1, 0]);
});
// beak: a heavy hooked upper beak + a smaller lower beak, a nostril
const bk = curvePts([[0, 4.95, -1.95], [0, 4.92, -2.75], [0, 4.7, -3.4], [0, 4.4, -3.6]], 6);
chain(head, bk, 0.5, 0.07, BEAK, 7);
put(head, blob(0.38, 0.14, 0.75, 1), BEAK, [0, 4.55, -2.6], [0.12, 0, 0]);
put(head, blob(0.3, 0.07, 0.6, 1), S(0x4a4766), [0, 5.2, -2.5], [-0.05, 0, 0]);
[-1, 1].forEach((sd) => put(head, ball(0.05, 1), P(0x0c0b14), [sd * 0.22, 5.1, -2.65]));
// EYES: big shiny purple, with a slanted feather brow (a little bit mischievous)
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.82, 5.22, -1.95], [sd * 0.75, 0.12, -0.7], 0.45, 0x7a2ad6);
  
  feather(head, [sd * 0.38, 5.82, -1.95], [sd * 1, 0.2, 0.3], 0.85, 0.14, INK2, [0, 0.6, -1]);
});
// shaggy nape feathers flowing from the back of the head down onto the back (head + body read as one)
for (let r = 0; r < 2; r++) for (let k = -2; k <= 2; k++) {
  feather(head, [k * 0.42, 5.55 - r * 0.55, 0.15 + r * 0.25], [k * 0.25, -0.75, 1], 1.1 - r * 0.1, 0.24, r === 1 && k % 2 ? VIO : INK3, [0, 1, 0.5]);
}
// crown feathers + the SOUL FLAME CREST
for (let k = 0; k < 5; k++) feather(head, [(k - 2) * 0.22, 6.0, -1.1 + k * 0.08], [(k - 2) * 0.25, 1, 0.6], 0.85 - Math.abs(k - 2) * 0.12, 0.17, k % 2 ? VIO : INK3, [0, 0, -1]);
flame(head, [0, 6.5, -0.75], [0.0, 1, 0.3], 0.72);
flame(head, [-0.5, 6.3, -0.62], [-0.35, 1, 0.35], 0.5);
flame(head, [0.5, 6.3, -0.62], [0.35, 1, 0.35], 0.5);
flame(head, [0.0, 6.15, -0.1], [0.0, 1, 0.9], 0.45);
// ---- HUGE WINGS (half-open): layered coverts, long primaries fading to violet, burning soul-flame tips
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 3.95, 0.15], { type: 'wing', sd });
  const gm = new T.Group(); // (mirror for the -X side)
  gm.scale.x = sd;
  w.add(gm);
  const g = new T.Group(); // (the wing plane, built for the +X side: raised up + swept back)
  g.rotation.set(0.15, -0.55, 0.5);
  gm.add(g);
  const sh = [0, 0, 0], el = [1.35, 0.7, 0.45], wr = [2.55, 0.5, 1.0];
  chain(g, [sh, el, wr], 0.42, 0.22, INK, 6);
  // coverts: three rows of short overlapping feathers along the arm
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 6; k++) {
      const u = k / 5;
      const p = [sh[0] + (wr[0] - sh[0]) * u + 0.1, 0.65 * Math.sin(u * Math.PI) + 0.2 - r * 0.42, sh[2] + (wr[2] - sh[2]) * u + 0.2 + r * 0.1];
      feather(g, p, [0.25, -1, 0.35], 0.75 + r * 0.2, 0.26, r === 0 ? INK3 : r === 1 ? INK : INK2, [0, 0.2, -1]);
    }
  }
  // primaries: a big fan from the wrist, dark base -> violet tips -> soul flames
  for (let k = 0; k < 7; k++) {
    const a = -0.15 - k * 0.24;
    const dir = [Math.cos(a), Math.sin(a), 0.42 + k * 0.1];
    const len = 2.6 - k * 0.18;
    const d = V(...dir).normalize();
    const base = [wr[0] - k * 0.18, wr[1] - k * 0.05, wr[2] + k * 0.05];
    feather(g, base, dir, len * 0.62, 0.3, k % 2 ? INK : INK2, [0, 0.15, -1]);
    const mid = [base[0] + d.x * len * 0.55, base[1] + d.y * len * 0.55, base[2] + d.z * len * 0.55];
    feather(g, mid, dir, len * 0.5, 0.27, k % 2 ? VIO : VIO2, [0, 0.15, -1]);
    limb(g, [base[0] + d.x * len * 0.3, base[1] + d.y * len * 0.3, base[2] + d.z * len * 0.3 - 0.07], [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95 - 0.07], 0.035, 0.03, SOUL3, 4);
    const tip = [base[0] + d.x * len * 1.03, base[1] + d.y * len * 1.03, base[2] + d.z * len * 1.03];
    if (k % 2 === 0) flame(g, tip, [d.x * 0.6, 0.8, d.z], 0.3);
    else put(g, ball(0.12, 1), SOUL2, tip);
  }
  // secondaries hanging from the forearm
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) / 5;
    const base = [el[0] * u * 1.6, 0.25 + 0.3 * Math.sin(u * Math.PI), el[2] * u * 1.6 + 0.3];
    feather(g, base, [0.15, -1, 0.4], 1.8 - k * 0.08, 0.3, k % 2 ? INK : INK2, [0, 0.2, -1]);
    feather(g, [base[0] + 0.05, base[1] - 1.45 + k * 0.06, base[2] + 0.55], [0.15, -1, 0.4], 0.7, 0.26, k % 2 ? VIO2 : VIO, [0, 0.2, -1]);
  }
  // a little soul flame on the shoulder
  flame(g, [0.75, 0.7, 0.1], [0.2, 1, 0.2], 0.24);
});
// ---- THE FLOATING SOUL ORB (orbits its head) + two small soul wisps orbiting the other way
const orb = joint('Orb', [0, 5.2, 0], { type: 'move', axis: [0, 1, 0], spin: 0.9 });
const OP = [2.7, 5.9, -0.9];
put(orb, ball(0.48, 2), SOUL, OP);
put(orb, ball(0.22, 1), SOUL2, [OP[0] - 0.15, OP[1] + 0.15, OP[2] - 0.3]);
put(orb, new T.TorusGeometry(0.66, 0.05, 4, 18), SOUL2, OP, [1.2, 0.3, 0]);
spike(orb, [OP[0], OP[1] + 0.35, OP[2]], [-0.4, 1, 0.3], 0.6, 0.22, SOUL, 5);
const wisps = joint('Wisps', [0, 3.2, 0.2], { type: 'move', axis: [0, 1, 0], spin: -0.7 });
[[2.3, 3.0, 2.2], [5.4, 2.8, 4.0]].forEach(([a, R, y]) => {
  const p = [Math.cos(a) * R, y, 0.2 + Math.sin(a) * R];
  put(wisps, ball(0.24, 1), SOUL2, p);
  spike(wisps, p, [Math.cos(a + 1.6) * 0.6, 0.8, Math.sin(a + 1.6) * 0.6], 0.55, 0.15, SOUL, 4);
});
// ---- ITS OWN TRICKS
act('Wing Burst', 2.3, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.05, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.05, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 3, t0: 0.4, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'wave', f: 3, t0: 0.4, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.2, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.1 },
]);
act('Soul Orb Spin', 2.0, [
  { p: 'Orb', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Wisps', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'Orb', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.0 },
]);
act('Caw!', 1.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.7, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'bump', t0: 0.05, t1: 0.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'bump', t0: 0.05, t1: 0.7 },
]);
act('Shadow Hop', 1.8, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.9, t1: 1.75 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.9, t1: 1.75 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'bump', t0: 0, t1: 0.85 },
]);
// ==== MODEL END
