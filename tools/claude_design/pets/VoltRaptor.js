// META {"name":"Volt Raptor","rarity":"Legendary","egg":"Thunderstorm","anim":"Fox","accent":"#5ff6ff","bg":"#0c1024","cam":[0,5.2,17],"look":[0,3.5,0.6]}
// ==== MODEL START
// VOLT RAPTOR (LEGENDARY): a lean storm-indigo velociraptor stalking on two powerful legs, body level, tail held
// out straight behind. A long reptile skull with glaring cyan reptile eyes under brass brow plates, a half-open jaw
// of ivory teeth with storm light crackling in the mouth, a tall FEATHER CREST down its head and neck crackling with
// electricity (glowing tips). Glowing lightning-bolt stripes down its flanks, thighs and tail, feathered forearms
// with hooked claws, and huge ivory SICKLE CLAWS raised on each foot. Ornate brass storm gear: a brass collar set
// with glowing capacitor orbs, brass pauldrons, bracers and greaves, a brass snout band, brass tail rings, and a
// brass STORM DYNAMO on its back - a wheel of glowing orbs that spins as it charges up.
const SC = S(0x2a3470), SC2 = S(0x1b2152), SC3 = S(0x36438a), BELLY = S(0x8e98cc), BELLY2 = S(0x737fb8);
const BRASS = S(0xdaa442), BRASS2 = S(0xa8762a), IVORY = S(0xe8dfc4), CLAW = S(0xd9cfae), DARK = P(0x070a16);
const FEA = S(0x3a2f7a), FEA2 = S(0x2a2260);
const VOLT = G(0x5ff6ff), CORE = G(0xe8ffff);
// a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.7, mat, 4);
};
// a flat feather blade from base along dir, with a glowing tip
const feather = (parent, base, dir, len, w, mat, flatAx) => {
  const d = V(...dir).normalize();
  const m = put(parent, blob(w, len / 2, 0.07, 1), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  if (flatAx) { const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), flatAx); m.quaternion.multiply(q); }
  spike(parent, [base[0] + d.x * len * 0.82, base[1] + d.y * len * 0.82, base[2] + d.z * len * 0.82], [d.x, d.y, d.z], len * 0.32, w * 0.55, VOLT, 4);
  return m;
};
// ---- BODY: lean, level torso, deep chest
const BC = [0, 3.7, 0.35], BR = [0.95, 0.98, 1.75];
put(root, blob(BR[0], BR[1], BR[2], 2), SC, BC, [0.1, 0, 0]);
put(root, blob(0.86, 0.95, 0.95, 2), SC, [0, 3.85, -0.95], [0.2, 0, 0]); // chest
put(root, blob(0.68, 0.55, 1.45, 1), BELLY, [0, 3.2, -0.25], [0.15, 0, 0]); // pale belly
put(root, blob(0.6, 0.62, 0.5, 1), BELLY, [0, 3.55, -1.6], [0.4, 0, 0]); // pale throat-chest
// glowing bolt stripes down both flanks
[-1, 1].forEach((sd) => {
  [[-0.7, 0.85], [0.2, 0.95], [1.1, 0.85]].forEach(([z, h]) => {
    zig(root, [sd * 0.78, 4.4, z], [sd * 0.92, 4.4 - h * 1.1, z + 0.25], 3, 0.12, [0, 0, 1], VOLT, 0.06);
  });
});
// ---- NECK with a feathered ridge
const NK = curvePts([[0, 4.0, -1.35], [0, 4.65, -1.85], [0, 5.25, -2.1]], 5);
chain(root, NK, 0.58, 0.45, SC, 8);
NK.forEach((p, i) => { if (i > 0) put(root, blob(0.4, 0.4, 0.3, 1), BELLY2, [0, p[1] - 0.22, p[2] - 0.28]); });
[[0, 4.95, -1.3, 0.85], [0, 4.6, -0.95, 0.8], [0, 4.4, -0.45, 0.65]].forEach(([x, y, z, l], i) => {
  feather(root, [x, y, z], [0, 1, 0.8], l, 0.2, i % 2 ? FEA2 : FEA, Math.PI / 2);
});
// ---- BRASS STORM GEAR: collar with capacitor orbs, pauldrons
{
  const col = put(root, new T.TorusGeometry(0.6, 0.11, 5, 16), BRASS, [0, 4.3, -1.6]);
  col.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.55, -0.5).normalize());
  [-1.1, -0.4, 0.4, 1.1].forEach((a) => {
    const p = [Math.sin(a) * 0.6, 4.3 - Math.cos(a) * 0.42, -1.6 - Math.cos(a) * 0.42];
    put(root, ball(0.13, 1), CORE, p);
    put(root, new T.TorusGeometry(0.13, 0.04, 4, 8), BRASS2, p);
  });
}
[-1, 1].forEach((sd) => {
  put(root, blob(0.55, 0.22, 0.6, 1), BRASS, [sd * 0.78, 4.35, -1.1], [0, 0, -sd * 0.6]);
  put(root, blob(0.5, 0.12, 0.55, 1), BRASS2, [sd * 0.9, 4.18, -1.1], [0, 0, -sd * 0.6]);
  put(root, ball(0.1, 1), VOLT, [sd * 0.97, 4.4, -1.1]);
});
// ---- STORM DYNAMO: a brass mount on the back with a spinning wheel of glowing orbs
const DY = [0, 5.35, 0.45];
put(root, new T.CylinderGeometry(0.3, 0.45, 0.45, 8), BRASS2, [0, 4.6, 0.45]);
[-1, 1].forEach((sd) => {
  limb(root, [sd * 0.35, 4.6, 0.45], [sd * 0.2, DY[1], DY[2]], 0.07, 0.07, BRASS, 5);
  put(root, ball(0.12, 1), BRASS, [sd * 0.2, DY[1], DY[2]]);
});
const dyn = joint('Dynamo', DY, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 2.2 });
{
  const ring = new T.TorusGeometry(0.62, 0.08, 5, 18);
  ring.rotateY(Math.PI / 2);
  put(dyn, ring, BRASS, DY);
  put(dyn, ball(0.2, 1), CORE, DY);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const p = [DY[0], DY[1] + Math.cos(a) * 0.62, DY[2] + Math.sin(a) * 0.62];
    limb(dyn, DY, p, 0.04, 0.04, BRASS2, 4);
    put(dyn, ball(0.14, 1), VOLT, p);
  }
}
// ---- HEAD (stalks): long reptile skull, half-open jaw, storm light in the mouth, feather crest
const head = joint('Head', [0, 5.2, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
put(head, blob(0.6, 0.56, 0.78, 2), SC, [0, 5.55, -2.55]);
put(head, blob(0.42, 0.34, 0.8, 1), SC, [0, 5.35, -3.4], [0.08, 0, 0]); // long snout
put(head, blob(0.36, 0.15, 0.7, 1), SC2, [0, 4.88, -3.05], [-0.22, 0, 0]); // dropped lower jaw
put(head, blob(0.38, 0.12, 0.62, 1), BELLY2, [0, 4.8, -2.95], [-0.22, 0, 0]);
put(head, box(0.42, 0.08, 0.95), VOLT, [0, 5.03, -3.1], [-0.1, 0, 0]); // storm light in the mouth
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) {
    const z = -2.75 - k * 0.24;
    spike(head, [sd * (0.33 - k * 0.02), 5.12 + k * 0.01, z], [sd * 0.1, -1, -0.1], 0.2 + (k === 1 ? 0.08 : 0), 0.05, IVORY, 4); // upper teeth
    spike(head, [sd * (0.28 - k * 0.02), 4.92 - k * 0.07, z + 0.12], [sd * 0.05, 1, 0.1], 0.14, 0.04, IVORY, 4); // lower teeth
  }
  put(head, box(0.12, 0.05, 0.1), DARK, [sd * 0.14, 5.52, -4.12], [0.3, 0, -sd * 0.4]); // nostril slits
  styledEye('reptile', head, [sd * 0.42, 5.68, -2.95], [sd * 0.85, 0.15, -0.55], 0.21, 0x5ff6ff, BRASS2);
  // brass cheek plates
  put(head, blob(0.3, 0.2, 0.42, 1), BRASS, [sd * 0.5, 5.38, -2.45], [0, sd * 0.25, 0]);
  put(head, ball(0.07, 1), VOLT, [sd * 0.62, 5.4, -2.45]);
});
// brass snout band with a glowing bolt gem
{
  const band = new T.TorusGeometry(0.45, 0.06, 4, 14, Math.PI);
  const m = put(head, band, BRASS, [0, 5.32, -3.55]);
  m.rotation.set(0, Math.PI / 2, 0);
  m.rotateOnAxis(V(1, 0, 0), 0);
  zig(head, [0, 5.78, -3.45], [0, 5.62, -3.85], 2, 0.06, [1, 0, 0], VOLT, 0.05);
}
// the FEATHER CREST: tall blades rising back off the skull and down the nape, glowing tips (it crackles)
const crestTop = [];
[[0, 5.95, -2.85, [0, 1, 0.25], 0.95], [0, 6.0, -2.5, [0, 1, 0.55], 1.25], [0, 5.92, -2.15, [0, 0.9, 0.85], 1.15], [0, 5.65, -1.85, [0, 0.6, 1], 0.95]]
  .forEach(([x, y, z, d, l], i) => {
    feather(head, [x, y, z], d, l, 0.24, i % 2 ? FEA2 : FEA, Math.PI / 2);
    const dd = V(...d).normalize();
    crestTop.push([x, y + dd.y * l, z + dd.z * l]);
  });
[-1, 1].forEach((sd) => feather(head, [sd * 0.3, 5.85, -2.4], [sd * 0.6, 0.9, 0.6], 0.8, 0.17, FEA2, Math.PI / 2));
put(head, blob(0.3, 0.14, 0.7, 1), BRASS, [0, 6.0, -2.45]); // brass crest base
[-1, 1].forEach((sd) => put(head, box(0.4, 0.1, 0.35), BRASS2, [sd * 0.3, 5.92, -2.95], [0, -sd * 0.3, sd * 0.3]));
// ---- ARMS: feathered forearms, brass bracers, hooked claws
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 0.7, 3.95, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.6, phase: sd });
  const sh = [sd * 0.7, 3.95, -1.45], el = [sd * 0.98, 3.3, -1.65], wr = [sd * 0.9, 3.25, -2.4];
  limb(A, sh, el, 0.24, 0.18, SC, 6);
  put(A, ball(0.19, 1), SC, el);
  limb(A, el, wr, 0.18, 0.14, SC, 6);
  const br = put(A, new T.CylinderGeometry(0.2, 0.2, 0.32, 7), BRASS, [sd * 0.94, 3.28, -2.0]);
  br.quaternion.setFromUnitVectors(V(0, 1, 0), V(wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]).normalize());
  [-1, 0, 1].forEach((c) => {
    const cp = curvePts([wr, [wr[0] + c * 0.1, wr[1] - 0.1, wr[2] - 0.25], [wr[0] + c * 0.12, wr[1] - 0.38, wr[2] - 0.32]], 3);
    chain(A, cp, 0.07, 0.03, CLAW, 4);
  });
  feather(A, [el[0] + sd * 0.1, el[1] - 0.05, el[2] - 0.2], [sd * 0.35, -0.6, 0.75], 0.65, 0.16, FEA, 0);
  feather(A, [sd * 0.95, 3.2, -2.15], [sd * 0.35, -0.7, 0.6], 0.55, 0.14, FEA2, 0);
});
// ---- LEGS: muscled thighs with bolt stripes, brass greaves, raised ivory sickle claws
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 0.75, 3.4, 0.5], { type: 'leg', phase: sd });
  const x = sd * 0.9;
  put(L, blob(0.5, 0.9, 0.68, 1), SC3, [sd * 0.88, 3.0, 0.3], [-0.35, 0, 0]); // thigh
  zig(L, [sd * 1.36, 3.55, 0.35], [sd * 1.36, 2.45, 0.0], 3, 0.12, [0, 0, 1], VOLT, 0.055);
  const knee = [x, 2.25, -0.2], ankle = [x, 1.05, 0.72], foot = [x, 0.2, 0.3];
  limb(L, knee, ankle, 0.36, 0.24, SC, 7);
  put(L, ball(0.22, 1), SC, ankle);
  limb(L, ankle, foot, 0.23, 0.18, SC2, 6);
  const gr = put(L, new T.CylinderGeometry(0.29, 0.25, 0.55, 7), BRASS, [x, 1.65, 0.28]);
  gr.quaternion.setFromUnitVectors(V(0, 1, 0), V(ankle[0] - knee[0], ankle[1] - knee[1], ankle[2] - knee[2]).normalize());
  put(L, ball(0.09, 1), VOLT, [x, 1.68, 0.0]);
  put(L, blob(0.3, 0.18, 0.42, 1), SC2, [x, 0.18, 0.15]); // foot
  // two forward toes with small claws
  [0.12, -0.08].forEach((dx, i) => {
    const t0 = [x + sd * dx, 0.14, 0.0], t1 = [x + sd * dx * 1.6, 0.11, -0.55];
    limb(L, t0, t1, 0.11, 0.09, SC2, 5);
    spike(L, t1, [0, -0.3, -1], 0.2, 0.07, CLAW, 4);
  });
  // the SICKLE CLAW: raised, big, curved, on the inner toe
  const sk = curvePts([[x - sd * 0.18, 0.3, 0.05], [x - sd * 0.2, 0.75, -0.15], [x - sd * 0.2, 0.82, -0.55], [x - sd * 0.2, 0.45, -0.8]], 6);
  chain(L, sk, 0.12, 0.03, CLAW, 5);
  put(L, ball(0.13, 1), SC2, sk[0]);
});
// ---- TAIL: long and stiff, bolt chevrons, brass rings, a fan of feathers at the tip
const tail = joint('Tail', [0, 3.95, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.3 });
const TP = curvePts([[0, 3.95, 1.75], [0, 4.05, 3.0], [0, 4.25, 4.2], [0, 4.5, 5.3]], 8);
chain(tail, TP, 0.62, 0.13, SC, 7);
[2, 4, 6].forEach((i) => {
  const r = 0.62 - (0.49 * i) / 8;
  zig(tail, [-r * 0.95, TP[i][1] + r * 0.3, TP[i][2] - 0.15], [r * 0.95, TP[i][1] + r * 0.3, TP[i][2] - 0.15], 4, 0.12, [0, 0.3, 1], VOLT, 0.05);
});
[3, 5].forEach((i) => {
  const r = 0.62 - (0.49 * i) / 8;
  const m = put(tail, new T.TorusGeometry(r + 0.02, 0.06, 4, 12), BRASS, TP[i]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]).normalize());
});
const TT = TP[8];
[-0.9, -0.45, 0, 0.45, 0.9].forEach((a, i) => feather(tail, [TT[0], TT[1], TT[2] - 0.2], [Math.sin(a), 0.15, Math.cos(a)], 1.3 - Math.abs(a) * 0.3, 0.27, i % 2 ? FEA2 : FEA, 0));
// ---- VFX (Legendary: 2)
fx('Head', crestTop[1], 'lightning', { rate: 10, color: 0x5ff6ff, color2: 0xffffff, light: 6 });
fx('Dynamo', DY, 'sparks', { rate: 8, color: 0x5ff6ff, color2: 0xe8ffff, speed: [1.5, 3] });
// ---- ITS OWN TRICKS
act('Volt Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.28, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 0.5, t1: 1.9 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Dynamo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0.2, t1: 2.2 },
]);
act('Sickle Pounce', 1.9, [
  { p: 'body', k: 'lift', a: -0.45, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.65, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.65, t1: 1.6 },
]);
act('Static Charge', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Dynamo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 6, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.9, t1: 2.4 },
]);
act('Tail Whip', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 1.2, t1: 1.6 },
]);
// ==== MODEL END
