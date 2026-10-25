// META {"name":"Carnivorous Plant","rarity":"Cosmic","egg":"Jungle","anim":"Kraken","accent":"#a8ff2a","bg":"#0c140c","cam":[8,6.0,-12],"look":[0,3.2,-0.3]}
// ==== MODEL START
// CARNIVOROUS PLANT v3 (Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A MAN-EATING MONSTER PLANT reared
// up like a striking cobra on a thorny S-bent stem of blocks (glowing hot-pink vein rings at the knuckles). Its huge
// plum-black trap head is a stepped block dome gaping wide: a blood-red lip band, long ivory fang spires and thorn
// lashes round the rim, a fleshy roof veined hot pink, glowing acid-green nectar strands dripping into a glowing nectar
// pool in the stepped jaw. Narrow angled glowing slit eyes glare from the steps of the trap under thorn brows, more lurk
// in the block bulb at its base. Two thorny whip-vines rear up beside the head with hooked tips, jagged stepped leaves
// with glowing midribs, gnarled thorny roots. COSMIC: spiky spore pods orbit on a turning ring and a crown of thorns
// spins overhead.
const STEM = S(0x1f3a1c), STEM2 = S(0x152a14), STEM3 = S(0x2b4a24), LEAF = S(0x24401e), LEAF2 = S(0x1a3216);
const TRAP = S(0x3c1238), TRAP2 = S(0x2a0c28), LIP = S(0x9a1236), FLESH = S(0x6a1028), FANG = S(0xe2d6b4), THORN = S(0x3a0c1c);
const NECTAR = G(0xa8ff2a), HOT = G(0xff2a7a), EYEG = G(0xe4ff3a), WHITEG = G(0xf4ffd0), DARK = P(0x050305);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: thorns, fangs, hooks)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
// a SEG: a block from a to b (w x h cross-section)
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a GLARING eye on a face that looks along -Z (or +-X with ry): dark socket, glowing slit, hot pupil, angry brow
const glare = (parent, at, len, sd, ry) => {
  const r = (rz) => [0, ry || 0, rz];
  const o = (k) => [at[0] - Math.sin(ry || 0) * k, at[1], at[2] - Math.cos(ry || 0) * k];
  put(parent, box(len * 1.2, len * 0.5, 0.06), DARK, o(0), r(sd * 0.35));
  put(parent, box(len, len * 0.18, 0.06), EYEG, o(0.03), r(sd * 0.35));
  put(parent, box(len * 0.18, len * 0.14, 0.05), WHITEG, o(0.06), r(sd * 0.35));
  put(parent, box(len * 1.35, len * 0.24, len * 0.35), TRAP2, [o(0.02)[0], at[1] + len * 0.32, o(0.02)[2]], r(sd * 0.5));
};
// ---- ROOTS: a block bulb and seven gnarled thorny roots gripping the floor
put(root, box(2.2, 1.0, 1.6), STEM2, [0, 0.6, 0.1]);
put(root, box(1.6, 1.0, 2.2), STEM2, [0, 0.6, 0.1]);
put(root, box(1.5, 0.4, 1.5), STEM, [0, 1.25, 0.1]);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
  const P0 = [ca * 0.8, 0.45, 0.1 + sa * 0.8], P1 = [ca * 1.7, 0.28, 0.1 + sa * 1.7], P2 = [ca * 2.6, 0.13, 0.1 + sa * 2.6];
  seg(root, P0, P1, 0.42, 0.36, k % 2 ? STEM : STEM2);
  seg(root, P1, P2, 0.28, 0.24, k % 2 ? STEM2 : STEM);
  spire(root, THORN, [P1[0], P1[1] + 0.12, P1[2]], 0.14, 0.32, [ca * 0.3, 1, sa * 0.3], 2);
}
// lurking eyes in the bulb
glare(root, [-0.42, 0.85, -1.03], 0.32, -1);
glare(root, [0.42, 0.85, -1.03], 0.32, 1);
glare(root, [0, 0.45, -1.03], 0.26, 0);
// ---- STEM: an S-bend reared back like a striking cobra, glowing vein rings at the knuckles, thorns
const stem = [[0, 1.0, 0.15], [0, 2.0, 0.7], [0, 3.1, 0.75], [0, 3.95, 0.35], [0, 4.45, 0.0]];
for (let i = 0; i < stem.length - 1; i++) {
  const w = 1.05 - i * 0.07;
  seg(root, stem[i], stem[i + 1], w, w, i % 2 ? STEM3 : STEM);
  if (i > 0) {
    put(root, box(w + 0.12, 0.3, w + 0.12), STEM2, stem[i]);
    put(root, box(w + 0.16, 0.08, w + 0.16), HOT, stem[i]);
  }
}
[[0, 1.6, 0.45], [0, 2.6, 0.75], [0, 3.55, 0.6]].forEach((p, i) => [0, 1, 2, 3].forEach((k) => {
  const a = k * Math.PI / 2 + i * 0.8, c = Math.cos(a), s = Math.sin(a);
  spire(root, k % 2 ? THORN : STEM3, [p[0] + c * 0.45, p[1], p[2] + s * 0.45], 0.16, 0.42, [c, 0.45, s], 2);
}));
// ---- JAGGED BASE LEAVES: stepped blades with glowing midribs and saw teeth
const leaf = (base, a, len, tilt, mat) => {
  const g = new T.Group(); const q = loc(root, base);
  g.position.set(q[0], q[1], q[2]);
  g.rotation.order = 'YXZ';
  g.rotation.set(-tilt, Math.atan2(Math.cos(a), Math.sin(a)), 0);
  root.add(g);
  const m = (geo, mt, x, y, z, ry) => { const k = new T.Mesh(geo, mt); k.position.set(x, y, z); k.rotation.y = ry || 0; g.add(k); };
  m(box(0.85, 0.09, len * 0.5), mat, 0, 0, len * 0.27);
  m(box(0.55, 0.09, len * 0.4), mat, 0, 0, len * 0.7);
  m(box(0.08, 0.06, len * 0.85), NECTAR, 0, 0.065, len * 0.47);
  [-1, 1].forEach((s) => [0.25, 0.55].forEach((u) => m(box(0.2, 0.08, 0.2), mat, s * (u < 0.4 ? 0.47 : 0.32), 0, len * u, Math.PI / 4)));
  m(box(0.3, 0.09, 0.3), mat, 0, 0, len * 0.92, Math.PI / 4);
};
[[Math.PI / 2, 1.8, 0.45], [Math.PI / 2 + 1.2, 1.7, 0.55], [Math.PI / 2 - 1.2, 1.7, 0.55], [Math.PI + 0.5, 1.6, 0.5], [-0.5, 1.6, 0.5]].forEach(([a, len, t], i) =>
  leaf([Math.cos(a) * 0.75, 1.1, 0.1 + Math.sin(a) * 0.75], a, len, t, i % 2 ? LEAF2 : LEAF));
// ---- THORNY WHIP-VINES rearing up beside the head, hooked tips (they sway)
[-1, 1].forEach((sd) => {
  const b = [sd * 0.7, 1.35, 0.1];
  const vj = joint(sd < 0 ? 'VineN' : 'VineP', b, { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4, phase: sd });
  const pts = [b, [sd * 1.7, 2.4, 0.3], [sd * 2.2, 3.6, -0.1], [sd * 2.0, 4.5, -0.8], [sd * 1.55, 4.65, -1.4], [sd * 1.35, 4.25, -1.75]];
  for (let i = 0; i < pts.length - 1; i++) {
    const w = 0.4 - i * 0.06;
    seg(vj, pts[i], pts[i + 1], w, w, STEM2);
    if (i > 0) spire(vj, i % 2 ? THORN : STEM3, pts[i], 0.14, 0.4, [sd, 0.3, i % 2 ? 0.5 : -0.5], 2);
  }
  spire(vj, THORN, pts[5], 0.18, 0.45, [0, -1, -0.4], 3);
  put(vj, box(0.2, 0.2, 0.2), HOT, pts[5], DIA);
});
// ---- THE TRAP HEAD (hinged at the back). Built gaping: the upper trap tilts up, the jaw drops.
const HG = [0, 4.45, 0.0];
const head = joint('Head', HG, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const up = new T.Group(); up.userData.joint = HG; up.rotation.x = 0.32; head.add(up);
const HC = [0, 4.55, -1.45];
put(up, box(2.9, 0.35, 3.2), TRAP, [0, 4.73, HC[2]]);
put(up, box(2.5, 0.35, 2.8), TRAP, [0, 5.06, HC[2] + 0.1]);
put(up, box(1.9, 0.3, 2.1), TRAP2, [0, 5.37, HC[2] + 0.2]);
put(up, box(1.2, 0.2, 1.3), TRAP, [0, 5.6, HC[2] + 0.3]);
put(up, box(3.0, 0.16, 3.3), LIP, [0, 4.62, HC[2]]); // lip band
put(up, box(2.7, 0.08, 3.0), FLESH, [0, 4.52, HC[2]]); // fleshy roof
put(up, box(2.0, 0.7, 1.2), TRAP2, [0, 4.6, -0.1]); // the hinge
[-0.55, 0, 0.55].forEach((x) => put(up, box(0.07, 0.05, 2.2), HOT, [x, 4.47, -1.6])); // glowing roof veins
// fangs + lashes round the rim (front + sides)
for (let k = 0; k < 13; k++) {
  const a = Math.PI + 0.2 + (k / 12) * (Math.PI - 0.4), c = Math.cos(a), s = Math.sin(a);
  const ex = Math.abs(c) > Math.abs(s) * 0.93 ? Math.sign(c) * 1.38 : c / Math.abs(s) * 1.38 * 0.93;
  const ez = Math.abs(c) > Math.abs(s) * 0.93 ? HC[2] + s / Math.abs(c) * 1.38 : HC[2] - 1.53;
  spire(up, FANG, [ex * 0.95, 4.56, HC[2] + (ez - HC[2]) * 0.95], k % 2 ? 0.14 : 0.2, k % 2 ? 0.4 : 0.65, [-c * 0.15, -1, -s * 0.15], 3);
  spire(up, THORN, [ex * 1.06, 4.64, HC[2] + (ez - HC[2]) * 1.04], 0.1, 0.55, [c, 0.15, s], 2);
}
// nectar strands dripping from the roof
[[-0.65, -2.35, 0.55], [-0.2, -2.6, 0.75], [0.3, -2.55, 0.65], [0.7, -2.2, 0.45]].forEach(([x, z, l]) => {
  put(up, box(0.09, l, 0.09), NECTAR, [x, 4.48 - l / 2, z]);
  put(up, box(0.17, 0.2, 0.17), NECTAR, [x, 4.45 - l, z]);
});
// GLARING EYES on the steps of the trap + thorn brows, a ridge of thorns down the back
[-1, 1].forEach((sd) => {
  glare(up, [sd * 0.5, 5.36, HC[2] + 0.2 - 1.08], 0.55, sd);
  glare(up, [sd * 1.0, 5.04, HC[2] + 0.1 - 1.43], 0.4, sd);
  glare(up, [sd * 0.98, 5.37, HC[2] + 0.35], 0.36, sd, -sd * Math.PI / 2);
  spire(up, THORN, [sd * 0.75, 5.5, HC[2] - 0.7], 0.18, 0.65, [sd * 0.6, 0.7, 0.5], 3);
  spire(up, THORN, [sd * 1.2, 5.15, HC[2] - 1.15], 0.14, 0.45, [sd * 0.7, 0.6, 0.5], 3);
});
[[5.7, -1.15], [5.7, -0.7], [5.5, -0.3]].forEach(([y, z], i) => spire(up, THORN, [0, y - 0.05, z], 0.24, 0.75 - i * 0.12, [0, 0.8, 0.6], 3));
// ---- JAW: the lower trap, a glowing nectar pool, fangs up
const JHG = [0, 4.3, 0.0];
const jaw = joint('Jaw', JHG, { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.4, phase: Math.PI });
const lo = new T.Group(); lo.userData.joint = JHG; lo.rotation.x = -0.26; jaw.add(lo);
const JC = [0, 4.3, -1.4];
put(lo, box(2.7, 0.3, 3.0), TRAP2, [0, 4.15, JC[2]]);
put(lo, box(2.2, 0.3, 2.5), TRAP2, [0, 3.86, JC[2] + 0.05]);
put(lo, box(1.5, 0.25, 1.7), TRAP, [0, 3.6, JC[2] + 0.1]);
put(lo, box(2.8, 0.14, 3.1), LIP, [0, 4.22, JC[2]]);
put(lo, box(2.4, 0.08, 2.65), NECTAR, [0, 4.31, JC[2]]); // nectar pool
put(lo, box(1.0, 0.1, 1.2), WHITEG, [0, 4.34, JC[2] + 0.2]);
put(lo, box(2.0, 0.6, 1.0), TRAP2, [0, 4.1, -0.2]);
for (let k = 0; k < 11; k++) {
  const a = Math.PI + 0.3 + (k / 10) * (Math.PI - 0.6), c = Math.cos(a), s = Math.sin(a);
  const ex = Math.abs(c) > Math.abs(s) * 0.92 ? Math.sign(c) * 1.28 : c / Math.abs(s) * 1.28 * 0.92;
  const ez = Math.abs(c) > Math.abs(s) * 0.92 ? JC[2] + s / Math.abs(c) * 1.28 : JC[2] - 1.42;
  spire(lo, FANG, [ex * 0.95, 4.3, JC[2] + (ez - JC[2]) * 0.95], k % 2 ? 0.13 : 0.18, k % 2 ? 0.34 : 0.55, [-c * 0.15, 1, -s * 0.15], 3);
  spire(lo, THORN, [ex * 1.08, 4.2, JC[2] + (ez - JC[2]) * 1.06], 0.1, 0.5, [c, -0.2, s], 2);
}
// ---- SPORE PODS orbiting on a turning ring
const SP = [0, 2.7, 0];
const spores = joint('Spores', SP, { type: 'move', axis: [0.15, 1, 0.1], amp: 0, speed: 0, spin: 0.8 });
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2, h = Math.sin(k * 2.1) * 0.45, r = 2.95;
  const p = [SP[0] + Math.cos(a) * r, SP[1] + h, SP[2] + Math.sin(a) * r], s = 0.42 - (k % 3) * 0.06;
  put(spores, box(s, s, s), k % 2 ? NECTAR : HOT, p, DIA);
  [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach((d) => spire(spores, THORN, [p[0] + d[0] * s * 0.4, p[1] + d[1] * s * 0.4, p[2] + d[2] * s * 0.4], 0.1, 0.25, d, 2));
}
for (let k = 0; k < 32; k++) {
  const a = (k / 32) * Math.PI * 2;
  put(spores, box(0.58, 0.05, 0.05), NECTAR, [SP[0] + Math.cos(a) * 2.95, SP[1], SP[2] + Math.sin(a) * 2.95], [0, -a - Math.PI / 2, 0]);
}
// ---- CROWN OF THORNS spinning over the head
const HL = [0, 6.7, -1.0];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  const p = [HL[0] + c * 0.85, HL[1], HL[2] + s * 0.85];
  put(halo, box(0.56, 0.14, 0.14), HOT, p, [0, -a - Math.PI / 2, 0]);
  spire(halo, k % 2 ? THORN : NECTAR, p, 0.16, k % 2 ? 0.45 : 0.75, [c * 0.4, 1, s * 0.4], 3);
  spire(halo, THORN, p, 0.1, 0.32, [c, -0.4, s], 2);
}
// ---- VFX (positions are where the parts sit at rest: the drip falls from the front fangs of the gaping trap)
const fang = V(0, 4.0, -2.95).sub(V(...HG)).applyAxisAngle(V(1, 0, 0), 0.32).add(V(...HG));
fx('Head', [fang.x, fang.y, fang.z], 'drip', { color: 0xb6ff3a, color2: 0x5aa010, rate: 7, light: 5 });
fx('Spores', SP, 'bubbles', { onPart: true, color: 0xc6ff6a, color2: 0xff7ab0, rate: 8 });
fx('body', [0, 2.5, 0.5], 'souls', { onPart: true, color: 0x9dff2a, color2: 0x2a6a10, rate: 6 });
fx('body', [0, 2.5, 0.3], 'aura', { onPart: true, color: 0xff2a7a, color2: 0x2a0018, rate: 4 });
fx('Halo', HL, 'sparks', { color: 0xff4a8a, color2: 0xe4ff3a, rate: 10, light: 4 });
// ---- ITS OWN TRICKS
act('Chomp Frenzy', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.24, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 8, t0: 0.2, t1: 1.8 },
  { p: 'VineN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'VineP', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
act('Cobra Strike', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.75 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.75 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.32, c: 'hold', t0: 0.8, t1: 1.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.26, c: 'hold', t0: 0.8, t1: 1.5 },
  { p: 'VineN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'VineP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.4 },
]);
act('Devour Roar', 2.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'VineN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'VineP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.3 },
]);
act('Thorn Whirl', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.9 },
  { p: 'Spores', k: 'rot', ax: [0.15, 1, 0.1], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'VineN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'VineP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0.1, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 1.9 },
]);
// ==== MODEL END
