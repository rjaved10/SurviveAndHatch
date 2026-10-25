// META {"name":"Shade Bat","rarity":"Mythic","egg":"Shadow","anim":"Bird","accent":"#ff1f4f","bg":"#0b0710","cam":[11,7,-18],"look":[0,4.8,0]}
// ==== MODEL START
// SHADE BAT v3 (MYTHIC) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A hovering vampire bat-fiend: a hunched
// stepped barrel of night-black fur blocks (a raised hunch, a pelvis, slope belly tufts) under an obsidian chest plate
// carved with glowing blood-red rune bars, a spiked fur collar of slopes and rune-cut stepped pauldrons. A pug-snouted
// block demon face: a jagged slope nose-leaf, a gaping dark maw with two long fang slopes and a burning red throat,
// FOUR narrow blood-red slit eyes under brow plates, and huge torn ears (stacked slopes, red inside, glowing veins).
// Enormous scalloped wings of flat membrane plates on bar fingers with crimson vein bars and hooked thumb claws,
// hooked hanging talons, a barbed block tail, and a jagged BLOOD MOON crescent of blocks spinning behind its head.
const FUR = S(0x241b30), FUR2 = S(0x16101e), FUR3 = S(0x352847), ARM = S(0x2b2633), ARM2 = S(0x1a1720);
const MEM = S(0x3a1530), MEM2 = S(0x26101f), EARIN = S(0x5c0b25), BONE = S(0xcfc3b2), CLAW = S(0x120e16);
const DARK = P(0x060407);
const RED = G(0xff1f4f), RED2 = G(0xff7a96), HOT = G(0xffd0d8);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
const bar = (parent, a, b, w, mat, h) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
const along = (a, d, s) => { const v = V(d[0], d[1], d[2]).normalize(); return [a[0] + v.x * s, a[1] + v.y * s, a[2] + v.z * s]; };
// a flat membrane plate (an extruded triangle, both faces)
const tri = (parent, a, b, c, mat, th) => {
  const t = (th || 0.08) / 2;
  const A = V(...loc(parent, a)), B = V(...loc(parent, b)), C2 = V(...loc(parent, c));
  const n = B.clone().sub(A).cross(C2.clone().sub(A)).normalize().multiplyScalar(t);
  const f = [A, B, C2].map((p) => p.clone().add(n)), k = [A, B, C2].map((p) => p.clone().sub(n));
  const pos = [];
  [f[0], f[1], f[2], k[0], k[2], k[1]].forEach((v) => pos.push(v.x, v.y, v.z));
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; [f[i], k[i], k[j], f[i], k[j], f[j]].forEach((v) => pos.push(v.x, v.y, v.z)); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
// ---- BODY: a hunched barrel of fur blocks
put(root, box(2.6, 2.6, 2.3), FUR, [0, 4.35, 0.3], [-0.25, 0, 0]);
put(root, box(2.2, 3.0, 1.9), FUR, [0, 4.35, 0.3], [-0.25, 0, 0]);
put(root, box(2.3, 1.2, 2.0), FUR3, [0, 5.4, -0.05], [-0.25, 0, 0]); // hunched shoulders
put(root, box(1.7, 1.3, 1.6), FUR2, [0, 3.05, 0.75]); // pelvis
for (let k = -2; k <= 2; k++) tip(root, [k * 0.4, 3.2, -0.45 + Math.abs(k) * 0.2], [k * 0.15, -1, -0.2], 0.7, 0.34, k % 2 ? FUR2 : FUR); // belly tufts
// obsidian chest plate, rune-carved (its own tilted frame)
const cp = new T.Group(); cp.position.set(0, 4.4, -1.15); cp.rotation.x = 0.28 - 0.25; root.add(cp);
put(cp, box(1.8, 2.0, 0.3), ARM, [0, 0, 0]);
put(cp, box(1.3, 1.5, 0.2), ARM2, [0, -0.05, -0.18]);
put(cp, box(0.1, 1.4, 0.06), RED, [0, -0.05, -0.3]);
[[0.45, 1], [-0.35, -1]].forEach(([y, s]) => [-1, 1].forEach((sd) => put(cp, box(0.55, 0.09, 0.06), RED, [sd * 0.24, y + s * sd * 0, -0.3], [0, 0, -sd * 0.45 * s])));
put(cp, box(0.3, 0.3, 0.08), HOT, [0, 0.15, -0.33], [0, 0, Math.PI / 4]); // a burning rune heart
// spiked fur collar round the neck
for (let k = 0; k < 10; k++) {
  const a = (k / 9) * Math.PI * 1.3 - Math.PI * 0.65 - Math.PI / 2;
  const dx = Math.cos(a), dz = Math.sin(a);
  tip(root, [dx * 1.0, 5.85, -0.35 + dz * 0.8], [dx, 0.55, dz * 0.6 + 0.35], 0.85, 0.38, k % 2 ? FUR2 : FUR3);
}
[[5.95, 0.6, 0.85], [5.45, 1.25, 0.75], [4.75, 1.6, 0.6], [4.05, 1.75, 0.5]].forEach(([y, z, l]) => { // back spines
  tip(root, [0, y, z], [0, 0.8, 1], l, 0.34, ARM2);
  put(root, box(0.22, 0.22, 0.22), RED, [0, y, z - 0.05], [0.785, 0, 0]);
});
[-1, 1].forEach((sd) => { // rune-cut stepped pauldrons
  put(root, box(1.1, 0.7, 1.3), ARM, [sd * 1.35, 5.35, 0.05], [0, 0, -sd * 0.45]);
  put(root, box(0.8, 0.3, 1.0), ARM, [sd * 1.25, 5.75, 0.05], [0, 0, -sd * 0.45]);
  put(root, box(1.15, 0.12, 1.35), ARM2, [sd * 1.45, 5.0, 0.05], [0, 0, -sd * 0.45]);
  tip(root, [sd * 1.5, 5.65, -0.25], [sd * 0.7, 1, -0.1], 0.7, 0.26, ARM2);
  tip(root, [sd * 1.55, 5.55, 0.35], [sd * 0.8, 0.9, 0.3], 0.55, 0.22, ARM2);
  put(root, box(0.08, 0.5, 0.08), RED, [sd * 1.73, 5.2, -0.62], [0, 0, -sd * 0.45]);
});
// ---- TAIL: a short barbed tail
const tail = joint('Tail', [0, 2.9, 1.45], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.6 });
const tp = [[0, 2.95, 1.4], [0, 2.6, 2.1], [0, 2.4, 2.8], [0, 2.55, 3.35]];
for (let i = 0; i < tp.length - 1; i++) bar(tail, tp[i], tp[i + 1], 0.48 - i * 0.1, i % 2 ? FUR : FUR2);
const TT = tp[tp.length - 1];
tip(tail, TT, [0, 0.3, 1], 0.6, 0.34, ARM2);
[-1, 1].forEach((sd) => tip(tail, [TT[0], TT[1], TT[2] - 0.1], [sd, 0.4, 0.3], 0.45, 0.2, ARM2));
put(tail, box(0.24, 0.24, 0.24), RED, TT, [0.785, 0.785, 0]);
// ---- LEGS: dangling furry thighs (inside the pelvis width), bony shins, hooked black talons
[-1, 1].forEach((sd) => {
  const x = sd * 0.5;
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 3.4, 0.75], { type: 'leg', phase: sd });
  put(L, box(0.55, 0.8, 0.6), FUR, [x, 3.0, 0.75]);
  bar(L, [x, 2.7, 0.75], [sd * 0.62, 1.9, 0.55], 0.3, BONE);
  put(L, box(0.42, 0.36, 0.42), FUR2, [sd * 0.62, 1.85, 0.55]);
  [-0.55, 0, 0.55].forEach((a) => {
    const ux = Math.sin(a) * 0.5, b = [sd * 0.62 + ux * 0.3, 1.8, 0.45];
    const m = [b[0] + ux * 0.35, 1.62, 0.1];
    bar(L, b, m, 0.12, CLAW);
    tip(L, m, [ux * 0.2, -1, 0.15], 0.38, 0.12, CLAW);
  });
});
// ---- HEAD: pug-snouted demon face, nose-leaf, gaping fanged maw, four slit eyes, huge torn ears
const head = joint('Head', [0, 5.8, -0.55], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
put(head, box(2.0, 1.75, 1.8), FUR3, [0, 6.25, -1.0]); // skull
put(head, box(1.7, 0.3, 1.5), FUR, [0, 7.2, -1.0]);
put(head, box(1.9, 0.3, 0.4), FUR, [0, 6.95, -1.8]); // brow mass
put(head, box(1.2, 0.7, 0.6), FUR2, [0, 5.95, -2.05]); // pug snout
tip(head, [0, 6.25, -2.38], [0, 1, -0.25], 0.85, 0.55, ARM2, 0.12); // the jagged nose-leaf
tip(head, [0, 6.22, -2.46], [0, 1, -0.25], 0.5, 0.3, RED, 0.06);
[-1, 1].forEach((sd) => put(head, box(0.16, 0.09, 0.08), RED, [sd * 0.22, 6.0, -2.38], [0, 0, sd * 0.5])); // glowing nostrils
put(head, box(1.2, 0.55, 0.3), DARK, [0, 5.4, -1.92]); // the open maw
put(head, box(0.7, 0.35, 0.2), RED, [0, 5.4, -1.84]); // burning throat
put(head, box(0.3, 0.18, 0.1), HOT, [0, 5.4, -1.95]);
put(head, box(1.2, 0.3, 0.9), FUR2, [0, 4.98, -1.65], [-0.3, 0, 0]); // dropped jaw
[-1, 1].forEach((sd) => {
  tip(head, [sd * 0.4, 5.65, -2.12], [sd * 0.08, -1, -0.12], 0.8, 0.18, BONE); // the two long fangs
  [0.12, 0.24].forEach((x) => tip(head, [sd * x, 5.65, -2.1], [0, -1, 0], 0.22, 0.08, BONE));
  tip(head, [sd * 0.3, 5.15, -2.12], [0, 1, -0.1], 0.32, 0.12, BONE); // lower fangs
  // FOUR eyes: big main slits + two small ones above
  slitEye(head, sd * 0.52, 6.48, -1.94, sd, 0xff1f4f, ARM, 1.0);
  slitEye(head, sd * 0.32, 6.85, -2.04, sd, 0xff1f4f, ARM2, 0.5);
  tip(head, [sd * 1.0, 5.95, -1.2], [sd, -0.3, -0.3], 0.6, 0.28, FUR2); // cheek spikes
  // HUGE torn ears: stacked slopes, red inside with a glowing vein, notch spikes
  const eg = new T.Group(); eg.position.set(...loc(head, [sd * 0.75, 7.15, -0.95])); eg.rotation.set(0, 0, -sd * 0.5); head.add(eg); // ear frame
  put(eg, box(1.0, 1.0, 0.24), FUR, [0, 0.5, 0]);
  put(eg, box(0.78, 0.8, 0.22), FUR, [0, 1.4, 0]);
  put(eg, box(0.5, 0.6, 0.2), FUR, [0, 2.05, 0]);
  tip(eg, [0, 2.3, 0], [0, 1, 0], 0.55, 0.36, FUR2, 0.18);
  put(eg, box(0.6, 1.9, 0.08), EARIN, [0, 1.15, -0.15]);
  put(eg, box(0.08, 1.6, 0.06), RED, [0, 1.15, -0.21]);
  [0.6, 1.4].forEach((y) => tip(eg, [sd * 0.45, y, 0], [sd, 0.25, 0], 0.35, 0.16, FUR2));
  tip(head, [sd * 0.55, 7.3, -1.35], [sd * 0.4, 1, 0.6], 0.6, 0.2, ARM2); // brow horns
});
// ---- WINGS: scalloped membrane plates on bar fingers, hooked thumb claws, crimson vein bars
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.3, 5.2, 0.2], { type: 'wing', sd });
  const g = new T.Group(); g.position.set(0, 0, 0); g.rotation.set(0.05, -0.3 * sd, 0.12 * sd); W.add(g); // the wing plane
  const X = (p) => [sd * p[0], p[1], p[2]];
  const S0 = X([0, 0, 0]), E = X([1.9, 1.35, 0.2]), Wr = X([3.7, 2.25, 0.35]);
  const tips = [[6.6, 2.7, 0.7], [6.4, 0.3, 0.9], [5.3, -1.7, 0.9], [3.5, -2.6, 0.7]].map(X);
  const anchor = X([0.35, -2.05, 0.25]);
  const notch = (a, b) => [(a[0] + b[0]) / 2 * 0.74 + Wr[0] * 0.26, (a[1] + b[1]) / 2 * 0.74 + Wr[1] * 0.26, (a[2] + b[2]) / 2];
  for (let i = 0; i < tips.length - 1; i++) {
    const n = notch(tips[i], tips[i + 1]);
    tri(g, Wr, tips[i], n, i % 2 ? MEM : MEM2);
    tri(g, Wr, n, tips[i + 1], i % 2 ? MEM2 : MEM);
  }
  const n4 = [(tips[3][0] + anchor[0]) / 2 + sd * 0.25, (tips[3][1] + anchor[1]) / 2 + 0.55, 0.45];
  tri(g, S0, Wr, tips[3], MEM);
  tri(g, S0, tips[3], n4, MEM2);
  tri(g, S0, n4, anchor, MEM);
  tri(g, S0, E, Wr, MEM2);
  bar(g, S0, E, 0.55, FUR2); bar(g, E, Wr, 0.42, FUR2);
  put(g, box(0.55, 0.55, 0.55), ARM, E); put(g, box(0.5, 0.5, 0.5), ARM, Wr);
  tip(g, E, [-0.2 * sd, 1, 0], 0.5, 0.22, ARM2);
  const th = [Wr, [Wr[0] + 0.1 * sd, Wr[1] + 0.6, Wr[2] - 0.2], [Wr[0] - 0.25 * sd, Wr[1] + 1.05, Wr[2] - 0.45]];
  bar(g, th[0], th[1], 0.2, CLAW); bar(g, th[1], th[2], 0.16, CLAW);
  tip(g, th[2], [-0.6 * sd, -0.2, -0.3], 0.35, 0.14, CLAW); // hooked thumb claw
  tips.forEach((t) => {
    bar(g, Wr, t, 0.18, FUR2);
    tip(g, t, [t[0] - Wr[0], t[1] - Wr[1], t[2] - Wr[2]], 0.5, 0.14, CLAW);
  });
  const vein = (pts) => [0.08, -0.08].forEach((z) => { for (let i = 0; i < pts.length - 1; i++) bar(g, X([pts[i][0], pts[i][1], pts[i][2] + z]), X([pts[i + 1][0], pts[i + 1][1], pts[i + 1][2] + z]), 0.08, RED); });
  vein([[3.9, 1.7, 0.45], [4.6, 1.0, 0.6], [5.3, 1.25, 0.7], [5.9, 0.6, 0.8]]);
  vein([[3.4, 1.0, 0.4], [3.9, 0.0, 0.55], [4.6, -0.5, 0.7], [4.7, -1.2, 0.8]]);
  vein([[1.2, 0.2, 0.2], [1.9, -0.6, 0.35], [2.6, -0.4, 0.45], [2.9, -1.4, 0.55]]);
});
// ---- THE BLOOD MOON: a jagged crescent sickle of blocks spinning behind its head
const MC = [0, 7.75, 0.75];
const moon = joint('Moon', MC, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 1.6 });
for (let i = 0; i < 9; i++) {
  const a = -0.45 + (i / 8) * (Math.PI + 0.9), s = 1 - Math.abs(i - 4) * 0.13;
  const p = [MC[0] + Math.cos(a) * 1.25, MC[1] + 0.3 + Math.sin(a) * 1.25, MC[2]];
  put(moon, box(0.62 * s + 0.1, 0.55, 0.26), ARM2, p, [0, 0, a + Math.PI / 2]);
  put(moon, box(0.4 * s + 0.08, 0.3, 0.36), RED, [MC[0] + Math.cos(a) * 1.1, MC[1] + 0.3 + Math.sin(a) * 1.1, MC[2]], [0, 0, a + Math.PI / 2]);
}
for (let k = 0; k < 7; k++) { // jagged teeth round the outer rim
  const a = -0.45 + (k / 6) * (Math.PI + 0.9);
  tip(moon, [MC[0] + Math.cos(a) * 1.45, MC[1] + 0.3 + Math.sin(a) * 1.45, MC[2]], [Math.cos(a), Math.sin(a), 0], 0.45, 0.22, ARM, 0.18);
}
put(moon, box(0.36, 0.36, 0.36), HOT, [MC[0], MC[1] + 1.95, MC[2]], [0, 0, Math.PI / 4]);
// ---- VFX
fx('body', [0, 4.4, 0.3], 'smoke', { onPart: true, rate: 6, color: 0x2a1a36, color2: 0x0a060e });
fx('body', [0, 4.6, 0.2], 'aura', { onPart: true, rate: 4, color: 0xff1f4f, color2: 0x3a0616 });
fx('Head', [0, 5.0, -2.15], 'drip', { rate: 5, color: 0xff1f4f, color2: 0x8a0018, light: 5 });
fx('Moon', [MC[0], MC[1] + 1.2, MC[2]], 'sparks', { rate: 10, color: 0xff1f4f, color2: 0xffd0d8, light: 4 });
// ---- ITS OWN TRICKS
act('Shadow Swoop', 2.0, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'body', k: 'lift', a: -0.8, c: 'bump', t0: 0.9, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0.6, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Sonic Screech', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 12, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Moon', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Cloak Of Night', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 1.1, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -1.1, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 1.6, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 1.6, t1: 2.4 },
]);
act('Blood Moon Spin', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Moon', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
