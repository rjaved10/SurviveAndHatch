// META {"name":"Carnivorous Plant","rarity":"Cosmic","egg":"Jungle","anim":"Kraken","accent":"#a8ff2a","bg":"#0c140c","cam":[0,3.8,16],"look":[0,3.1,0]}
// ==== MODEL START
// CARNIVOROUS PLANT (Cosmic): a MAN-EATING MONSTER PLANT reared up like a striking cobra on a thorny S-curved
// stem. Its huge plum-black trap head gapes wide open: blood-red lips, long ivory fangs and lashes all round the
// rim, a fleshy roof veined with hot pink, strands of glowing acid-green nectar dripping into a glowing nectar
// pool in the jaw. Narrow glowing eyes glare from the top of the trap under thorn brows, and more eyes lurk in
// the bulb at its base. Two thorny whip-vines rear up beside the head with hooked tips, jagged serrated leaves,
// gnarled thorny roots. COSMIC: spiky spore pods orbit on a turning ring and a crown of thorns spins overhead.
const STEM = S(0x1f3a1c), STEM2 = S(0x152a14), STEM3 = S(0x2b4a24), LEAF = S(0x24401e), LEAF2 = S(0x1a3216);
const TRAP = S(0x3c1238), TRAP2 = S(0x2a0c28), LIP = S(0x9a1236), FLESH = S(0x6a1028), FANG = S(0xe2d6b4), THORN = S(0x3a0c1c);
const NECTAR = G(0xa8ff2a), HOT = G(0xff2a7a), EYEG = G(0xe4ff3a), WHITEG = G(0xf4ffd0);
// a glaring eye on a surface: dark socket, glowing slit, a hot pupil, a heavy brow; side = which side (+1/-1)
const UP = V(0, 1, 0);
const glare = (parent, at, n, len, side) => {
  const N = V(n[0], n[1], n[2]).normalize();
  const e2 = UP.clone().sub(N.clone().multiplyScalar(UP.dot(N))).normalize();
  const e1 = e2.clone().cross(N).normalize();
  const ang = side * (e1.x > 0 ? 1 : -1) * 0.42;
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(e1, e2, N));
  const piece = (geo, mat, out, dy, extra) => {
    const m = put(parent, geo, mat, [at[0] + N.x * out, at[1] + N.y * out, at[2] + N.z * out]);
    m.quaternion.copy(q);
    m.rotateZ(ang + (extra || 0));
    if (dy) m.translateY(dy);
    return m;
  };
  piece(blob(len * 0.62, len * 0.26, 0.14, 1), P(0x050305), 0.0);
  piece(blob(len * 0.52, len * 0.09, 0.09, 1), EYEG, 0.08);
  piece(blob(len * 0.1, len * 0.07, 0.05, 1), WHITEG, 0.13);
  piece(box(len * 1.35, len * 0.22, len * 0.4), TRAP2, 0.07, len * 0.25, side ? 0.18 * Math.sign(ang) : 0);
};
// ---- ROOTS: a bulb and seven gnarled thorny roots gripping the floor
put(root, blob(1.05, 0.72, 1.05, 2), STEM2, [0, 0.72, 0.1]);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
  const pts = curvePts([[ca * 0.65, 0.6, 0.1 + sa * 0.65], [ca * 1.3, 0.38, 0.1 + sa * 1.3], [ca * 1.9, 0.22, 0.1 + sa * 1.9], [ca * 2.4, 0.2, 0.1 + sa * 2.4], [ca * 2.6, 0.1, 0.1 + sa * 2.6]], 7);
  chain(root, pts, 0.3, 0.1, k % 2 ? STEM : STEM2, 6);
  [2, 4].forEach((i) => spike(root, [pts[i][0], pts[i][1] + 0.15, pts[i][2]], [ca * 0.3, 1, sa * 0.3], 0.3, 0.08, THORN, 4));
}
// lurking eyes in the bulb
[[-0.42, 0.95, -0.82, 0.32, -1], [0.42, 0.95, -0.82, 0.32, 1], [0, 0.62, -0.98, 0.26, 0]].forEach(([x, y, z, l, sd]) => {
  const d = V(x, y - 0.72, z - 0.1).normalize();
  glare(root, [0 + d.x * 1.02, 0.72 + d.y * 0.7, 0.1 + d.z * 1.02], [d.x, d.y * 0.6, d.z], l, sd);
});
// ---- STEM: an S-curve reared back like a striking cobra, thorns spiralling up it, a glowing vein
const stem = curvePts([[0, 1.0, 0.15], [0, 2.0, 0.75], [0, 3.1, 0.75], [0, 3.95, 0.35], [0, 4.3, 0.0]], 10);
chain(root, stem, 0.55, 0.42, STEM, 8);
for (let i = 1; i < 10; i++) {
  const a = i * 2.2, r = 0.55 - i * 0.012;
  const p = stem[i];
  spike(root, [p[0] + Math.cos(a) * r * 0.8, p[1], p[2] + Math.sin(a) * r * 0.8], [Math.cos(a), 0.45, Math.sin(a)], 0.42, 0.11, i % 2 ? THORN : STEM3, 4);
}
const vine = [];
for (let i = 0; i <= 14; i++) {
  const u = i / 14, j = Math.min(Math.floor(u * 10), 9), f = u * 10 - j;
  const p = stem[j].map((v, q) => v + (stem[j + 1][q] - v) * f), r = 0.52 - u * 0.1, a = u * Math.PI * 3.5;
  vine.push([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]);
}
chain(root, vine, 0.05, 0.04, HOT, 4);
// ---- JAGGED BASE LEAVES with glowing midribs and saw-tooth edges
const leafAt = (parent, base, a, len, tilt, mat) => {
  const d = V(Math.cos(a) * Math.cos(tilt), Math.sin(tilt), Math.sin(a) * Math.cos(tilt));
  const c = [base[0] + d.x * len * 0.55, base[1] + d.y * len * 0.55, base[2] + d.z * len * 0.55];
  const m = put(parent, blob(0.45, 0.07, len * 0.55, 1), mat, c);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  const rib = [base, [base[0] + d.x * len * 0.5, base[1] + d.y * len * 0.5 + 0.08, base[2] + d.z * len * 0.5], [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95 + 0.06, base[2] + d.z * len * 0.95]];
  chain(parent, rib, 0.045, 0.03, NECTAR, 4);
  const sd = V(-Math.sin(a), 0, Math.cos(a));
  [0.3, 0.6].forEach((u) => [-1, 1].forEach((s) => {
    const w = 0.42 * Math.sin(Math.PI * (u * 0.55 + 0.25));
    spike(parent, [base[0] + d.x * len * u + sd.x * s * w * 0.9, base[1] + d.y * len * u, base[2] + d.z * len * u + sd.z * s * w * 0.9], [sd.x * s + d.x * 0.6, 0.1, sd.z * s + d.z * 0.6], 0.3, 0.08, mat, 3);
  }));
  spike(parent, [base[0] + d.x * len * 1.05, base[1] + d.y * len * 1.05, base[2] + d.z * len * 1.05], [d.x, d.y - 0.2, d.z], 0.35, 0.1, mat, 4);
};
[[Math.PI / 2, 1.7, 0.45], [Math.PI / 2 + 1.2, 1.6, 0.55], [Math.PI / 2 - 1.2, 1.6, 0.55], [Math.PI + 0.5, 1.5, 0.5], [-0.5, 1.5, 0.5]].forEach(([a, len, t], i) => leafAt(root, [Math.cos(a) * 0.55, 1.1, 0.1 + Math.sin(a) * 0.55], a, len, t, i % 2 ? LEAF2 : LEAF));
// ---- THORNY WHIP-VINES rearing up beside the head, hooked tips (they sway)
[-1, 1].forEach((sd) => {
  const b = [sd * 0.7, 1.35, 0.1];
  const vj = joint(sd < 0 ? 'VineN' : 'VineP', b, { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4, phase: sd });
  const pts = curvePts([b, [sd * 1.7, 2.4, 0.3], [sd * 2.2, 3.6, -0.1], [sd * 2.0, 4.5, -0.8], [sd * 1.55, 4.6, -1.4], [sd * 1.35, 4.2, -1.75]], 12);
  chain(vj, pts, 0.19, 0.07, k2(sd), 6);
  for (let i = 1; i < 12; i++) {
    const r = 0.19 - 0.12 * i / 12, a = i * 2.4;
    spike(vj, pts[i], [sd * Math.cos(a), Math.sin(a) + 0.2, Math.cos(a + 1)], 0.16 + r, 0.04 + r * 0.25, i % 3 ? THORN : STEM3, 3);
  }
  const tp = pts[12];
  spike(vj, tp, [0, -1, -0.4], 0.4, 0.1, THORN, 4);
  put(vj, ball(0.11, 0), HOT, tp);
});
function k2(sd) { return STEM2; }
// ---- THE TRAP HEAD (hinged at the back). Built gaping: the upper trap tilts up, the jaw drops.
const HG = [0, 4.45, 0.0];
const head = joint('Head', HG, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const up = new T.Group(); up.userData.joint = HG; up.rotation.x = 0.32; head.add(up);
const HC = [0, 4.55, -1.45], HR = [1.45, 0.92, 1.6];
const dome = new T.SphereGeometry(1, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2);
dome.scale(HR[0], HR[1], HR[2]);
put(up, dome, TRAP, HC);
put(up, blob(HR[0] * 0.95, 0.07, HR[2] * 0.95, 1), FLESH, [HC[0], HC[1] + 0.02, HC[2]]); // fleshy roof
put(up, blob(1.0, 0.4, 0.75, 1), TRAP2, [0, 4.6, -0.25]); // the hinge
const lipU = new T.TorusGeometry(1, 0.1, 4, 30); lipU.rotateX(Math.PI / 2); lipU.scale(HR[0], 1, HR[2]);
put(up, lipU, LIP, HC);
// glowing veins on the roof of the mouth
[-0.55, 0, 0.55].forEach((x) => chain(up, [[x * 0.4, 4.52, -0.6], [x * 0.8 + 0.05, 4.52, -1.4], [x, 4.52, -2.2]], 0.045, 0.03, HOT, 4));
// fangs + lashes round the rim (front + sides)
for (let k = 0; k < 15; k++) {
  const a = Math.PI + 0.15 + (k / 14) * (Math.PI - 0.3);
  const p = [HC[0] + Math.cos(a) * HR[0] * 0.97, HC[1] - 0.02, HC[2] + Math.sin(a) * HR[2] * 0.97];
  spike(up, p, [-Math.cos(a) * 0.15, -1, -Math.sin(a) * 0.15], k % 2 ? 0.38 : 0.62, k % 2 ? 0.08 : 0.12, FANG, 4);
  spike(up, [HC[0] + Math.cos(a) * HR[0] * 1.03, HC[1] + 0.02, HC[2] + Math.sin(a) * HR[2] * 1.03], [Math.cos(a), 0.15, Math.sin(a)], 0.6, 0.06, THORN, 3);
}
// nectar strands dripping from the roof
[[-0.65, -2.35, 0.55], [-0.2, -2.6, 0.75], [0.3, -2.55, 0.65], [0.7, -2.2, 0.45]].forEach(([x, z, l]) => {
  chain(up, [[x, 4.5, z], [x * 1.02, 4.5 - l * 0.5, z - 0.03], [x, 4.5 - l, z]], 0.06, 0.035, NECTAR, 4);
  put(up, blob(0.09, 0.13, 0.09, 1), NECTAR, [x, 4.5 - l - 0.06, z]);
});
// GLARING EYES on top of the trap, thorn brows, a ridge of thorns down the back
[[0.42, 0.42, -0.8, 0.62], [0.36, 0.78, -0.52, 0.4], [0.75, 0.42, -0.5, 0.36]].forEach(([x, y, z, l]) => [-1, 1].forEach((sd) => {
  const d = V(sd * x, y, z).normalize();
  const at = [HC[0] + d.x * HR[0], HC[1] + d.y * HR[1], HC[2] + d.z * HR[2]];
  const nn = V(d.x / HR[0], d.y / HR[1], d.z / HR[2]).normalize();
  glare(up, at, [nn.x, nn.y, nn.z], l, sd);
  spike(up, [at[0] + nn.x * 0.1, at[1] + l * 0.3, at[2] + nn.z * 0.1], [sd * 0.6, 0.7, 0.7], l * 1.0, l * 0.18, THORN, 4); // thorn brow
}));
[[0, 0.98, 0.05], [0, 0.9, 0.35], [0, 0.75, 0.6]].forEach(([x, y, z], i) => {
  const d = V(x, y, z).normalize();
  spike(up, [HC[0] + d.x * HR[0], HC[1] + d.y * HR[1] - 0.05, HC[2] + d.z * HR[2]], [0, 0.8, 0.6], 0.7 - i * 0.12, 0.16, THORN, 4);
});
// ---- JAW: the lower trap, a glowing nectar pool, fangs up
const JHG = [0, 4.3, 0.0];
const jaw = joint('Jaw', JHG, { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.4, phase: Math.PI });
const lo = new T.Group(); lo.userData.joint = JHG; lo.rotation.x = -0.26; jaw.add(lo);
const JC = [0, 4.3, -1.4], JR = [1.35, 0.7, 1.5];
const bowl = new T.SphereGeometry(1, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
bowl.scale(JR[0], JR[1], JR[2]);
put(lo, bowl, TRAP2, JC);
put(lo, blob(JR[0] * 0.92, 0.16, JR[2] * 0.92, 1), NECTAR, [JC[0], JC[1] - 0.02, JC[2]]); // nectar pool
put(lo, blob(0.5, 0.12, 0.6, 1), WHITEG, [0, JC[1] + 0.04, JC[2] + 0.2]);
put(lo, blob(1.0, 0.38, 0.7, 1), TRAP2, [0, 4.15, -0.25]);
const lipL = new T.TorusGeometry(1, 0.09, 4, 30); lipL.rotateX(Math.PI / 2); lipL.scale(JR[0], 1, JR[2]);
put(lo, lipL, LIP, JC);
for (let k = 0; k < 13; k++) {
  const a = Math.PI + 0.25 + (k / 12) * (Math.PI - 0.5);
  const p = [JC[0] + Math.cos(a) * JR[0] * 0.96, JC[1] + 0.03, JC[2] + Math.sin(a) * JR[2] * 0.96];
  spike(lo, p, [-Math.cos(a) * 0.15, 1, -Math.sin(a) * 0.15], k % 2 ? 0.34 : 0.55, k % 2 ? 0.08 : 0.11, FANG, 4);
  spike(lo, [JC[0] + Math.cos(a) * JR[0] * 1.03, JC[1] - 0.02, JC[2] + Math.sin(a) * JR[2] * 1.03], [Math.cos(a), -0.2, Math.sin(a)], 0.55, 0.06, THORN, 3);
}
// ---- SPORE PODS orbiting on a turning ring
const SP = [0, 2.7, 0];
const spores = joint('Spores', SP, { type: 'move', axis: [0.15, 1, 0.1], amp: 0, speed: 0, spin: 0.8 });
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2, h = Math.sin(k * 2.1) * 0.45, r = 2.95;
  const p = [SP[0] + Math.cos(a) * r, SP[1] + h, SP[2] + Math.sin(a) * r];
  put(spores, ball(0.24 - (k % 3) * 0.04, 1), k % 2 ? NECTAR : HOT, p);
  sphereDirs(6).forEach((d) => spike(spores, [p[0] + d[0] * 0.14, p[1] + d[1] * 0.14, p[2] + d[2] * 0.14], d, 0.2, 0.05, THORN, 3));
}
const sr = new T.TorusGeometry(2.95, 0.025, 3, 48); sr.rotateX(Math.PI / 2);
put(spores, sr, NECTAR, SP);
// ---- CROWN OF THORNS spinning over the head
const HL = [0, 6.7, -1.0];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
const hr = new T.TorusGeometry(0.85, 0.07, 4, 24); hr.rotateX(Math.PI / 2);
put(halo, hr, HOT, HL);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const p = [HL[0] + Math.cos(a) * 0.85, HL[1], HL[2] + Math.sin(a) * 0.85];
  spike(halo, p, [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], k % 2 ? 0.45 : 0.75, 0.1, k % 2 ? THORN : NECTAR, 4);
  spike(halo, p, [Math.cos(a), -0.4, Math.sin(a)], 0.3, 0.07, THORN, 3);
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
