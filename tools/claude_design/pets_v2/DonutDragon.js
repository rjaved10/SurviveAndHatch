// META {"name":"Donut Dragon","rarity":"Mythic","egg":"Candy","anim":"Dragon","accent":"#ff2a7a","bg":"#1c0a14","cam":[11,6.5,-15],"look":[0,3.4,-0.3]}
// ==== MODEL START
// DONUT DRAGON v3 (MYTHIC) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A sugar-crazed candy beast: a stepped
// dark-chocolate body (deep chest, middle, hips) under black licorice belly plates with glowing jam seams, raspberry
// glaze slabs over its back with drip bars and glowing block sprinkles, a spine of jagged candy-glass slope shards
// glowing pink + sour-blue, an arched stepped neck, a long wedge skull of blocks with a licorice nose plate, a gaping
// maw of sugar fang slopes over a glowing jam throat, narrow sour-blue slit eyes under licorice brow plates, twisted
// red + black licorice horns of striped bars, tattered raspberry membrane wings on bar bones with jam veins,
// licorice greaves with jam slots, sugar-glass claws, a rock-candy mace on its tail, and a spiked glazed block donut
// spinning over its back like a saw.
const CHOC = S(0x4a2618), CHOC2 = S(0x2e170f), LIC = S(0x1c1219), LIC2 = S(0x2e1b28), RLIC = S(0xa0122e);
const GLZ = S(0x8e1248), GLZ2 = S(0x6a0c36), MEM = S(0x4e0c2a), MEM2 = S(0x2c0718), SUGAR = S(0xf2e6d8), DOUGH = S(0x7a4422);
const DARK = P(0x080406);
const JAM = G(0xff2a7a), JAM2 = G(0xff9ccb), SOUR = G(0x5af2ff);
const SPR = [JAM, SOUR, G(0xfff15a), G(0x9dff5a), JAM2];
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
// a wing membrane: a flat plate (fan of extruded triangles) through the outline pts
const membrane = (parent, pts, mat) => {
  const L = pts.map((p) => V(...loc(parent, p)));
  const n = new T.Vector3().crossVectors(L[1].clone().sub(L[0]), L[2].clone().sub(L[0])).normalize().multiplyScalar(0.05);
  const pos = [];
  const f = L.map((p) => p.clone().add(n)), k = L.map((p) => p.clone().sub(n));
  for (let i = 1; i < L.length - 1; i++) {
    [f[0], f[i], f[i + 1], k[0], k[i + 1], k[i]].forEach((v) => pos.push(v.x, v.y, v.z));
  }
  for (let i = 0; i < L.length; i++) { const j = (i + 1) % L.length; [f[i], k[i], k[j], f[i], k[j], f[j]].forEach((v) => pos.push(v.x, v.y, v.z)); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  parent.add(new T.Mesh(g, mat));
};
// ---- BODY: a heavy chocolate body, deep chest, licorice belly plates, raspberry glaze over the back
put(root, box(2.6, 2.4, 1.6), CHOC, [0, 3.0, -0.95]); // deep chest
put(root, box(3.1, 2.4, 1.6), CHOC, [0, 2.65, 0.4]); // middle
put(root, box(2.8, 2.2, 1.4), CHOC, [0, 2.55, 1.7]); // hips
put(root, box(2.0, 0.4, 3.4), CHOC2, [0, 1.35, 0.5]); // dark underside
for (let k = 0; k < 4; k++) { // licorice belly plates with glowing jam seams
  put(root, box(1.7 - k * 0.15, 0.4, 0.2), k % 2 ? LIC2 : LIC, [0, 3.65 - k * 0.5, -1.82]);
  put(root, box(1.5 - k * 0.15, 0.06, 0.08), JAM, [0, 3.42 - k * 0.5, -1.94]);
}
// raspberry glaze: slabs over the back, drip bars down the sides, glowing block sprinkles
put(root, box(2.7, 0.2, 1.4), GLZ, [0, 4.25, -0.95]);
put(root, box(3.2, 0.2, 1.4), GLZ, [0, 3.9, 0.4]);
put(root, box(2.9, 0.2, 1.3), GLZ, [0, 3.7, 1.7]);
[-1, 1].forEach((sd) => [[-1.3, 0.5, 1.33], [-0.6, 0.8, 1.33], [0.0, 0.6, 1.58], [0.7, 0.9, 1.58], [1.4, 0.5, 1.43], [2.05, 0.7, 1.43]].forEach(([z, l, x], i) => {
  const top = z < -0.15 ? 4.2 : z < 1.0 ? 3.85 : 3.65;
  put(root, box(0.1, l, 0.24), i % 2 ? GLZ2 : GLZ, [sd * (x + 0.02), top - l / 2, z]);
  put(root, box(0.14, 0.2, 0.3), GLZ, [sd * (x + 0.03), top - l, z]);
}));
[[-0.6, 4.37, -1.2], [0.5, 4.37, -0.7], [-0.9, 4.02, 0.2], [0.8, 4.02, 0.7], [-0.3, 4.02, 0.9], [1.1, 3.82, 1.5], [-0.7, 3.82, 2.0], [0.3, 3.82, 1.9], [0.9, 4.37, -1.3], [-1.2, 4.02, 0.6]].forEach((p, i) => {
  put(root, box(0.08, 0.08, 0.26), SPR[i % 5], p, [0, i * 0.9, 0]);
});
[-1, 1].forEach((sd) => { // licorice shoulder pauldrons with candy-glass shards
  put(root, box(0.6, 1.0, 1.3), LIC, [sd * 1.45, 3.7, -0.95]);
  put(root, box(0.64, 0.12, 1.34), RLIC, [sd * 1.47, 3.2, -0.95]);
  tip(root, [sd * 1.6, 4.1, -0.95], [sd * 0.6, 1, 0.2], 0.85, 0.3, sd < 0 ? JAM : SOUR);
  tip(root, [sd * 1.6, 4.0, -0.6], [sd * 0.9, 0.7, 0.45], 0.45, 0.2, sd < 0 ? JAM : SOUR);
});
// SPINE: jagged candy-glass shards
[[4.35, -1.2], [4.35, -0.5], [4.0, 0.2], [4.0, 0.9], [3.8, 1.6], [3.8, 2.2]].forEach(([y, z], i) => {
  const L = 1.0 - Math.abs(i - 2.5) * 0.1;
  tip(root, [0, y, z], [0, 1, 0.45], L, 0.42, i % 2 ? SOUR : JAM);
  tip(root, [0, y, z + 0.2], [0, 1, 1.0], L * 0.5, 0.26, LIC);
});
// NECK: arched stepped bars, licorice throat plates
const NP = [[0, 3.6, -1.3], [0, 4.25, -1.85], [0, 4.7, -2.15]];
bar(root, NP[0], NP[1], 1.4, CHOC); bar(root, NP[1], NP[2], 1.2, CHOC);
put(root, box(1.25, 1.25, 1.25), CHOC, NP[1]);
NP.forEach((p, i) => put(root, box(0.8, 0.26, 0.3), i % 2 ? LIC2 : LIC, [p[0], p[1] - 0.25, p[2] - 0.7], [0.6, 0, 0]));
// ---- HEAD (low + forward): wedge skull of blocks, gaping maw of sugar fangs, jam throat, slit eyes, licorice horns
const head = joint('Head', [0, 4.55, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.5 });
put(head, box(1.9, 1.5, 1.7), CHOC, [0, 5.0, -2.6]); // skull
put(head, box(1.2, 0.7, 1.4), CHOC, [0, 4.95, -3.9]); // long snout, stepping down
put(head, box(0.9, 0.55, 0.5), CHOC, [0, 4.88, -4.75]);
put(head, box(0.5, 0.2, 1.6), LIC, [0, 5.38, -3.7]); // licorice nose plate
tip(head, [0, 5.15, -4.6], [0, 1, -0.35], 0.5, 0.24, LIC2); // nose horn
put(head, box(1.0, 0.3, 1.8), CHOC2, [0, 4.0, -3.4], [-0.3, 0, 0]); // dropped lower jaw
put(head, box(0.85, 0.1, 1.5), JAM, [0, 4.3, -3.4], [-0.25, 0, 0]); // glowing jam in the open maw
put(head, box(0.8, 0.5, 0.4), JAM2, [0, 4.45, -2.9]); // glowing throat
put(head, box(2.0, 0.3, 0.6), LIC, [0, 5.62, -3.1]); // licorice brow ridge
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) { // rows of sugar fangs, top and bottom (long ones at the front)
    tip(head, [sd * (0.5 - k * 0.04), 4.58, -3.3 - k * 0.32], [0, -1, -0.1], k === 3 ? 0.5 : 0.28, k === 3 ? 0.16 : 0.11, SUGAR);
    tip(head, [sd * (0.42 - k * 0.04), 4.15 - k * 0.15, -3.25 - k * 0.28], [0, 1, 0.1], k === 2 ? 0.4 : 0.22, 0.1, SUGAR);
  }
  put(head, box(0.18, 0.07, 0.1), DARK, [sd * 0.2, 5.02, -5.02], [0, 0, -sd * 0.5]); // nostril slits
  slitEye(head, sd * 0.5, 5.32, -3.48, sd, 0x5af2ff, LIC2, 0.95);
  // twisted red + black licorice horns sweeping back, a sugar-glass point
  const hp = [[sd * 0.55, 5.7, -2.65], [sd * 0.95, 6.2, -2.25], [sd * 1.25, 6.55, -1.55], [sd * 1.3, 6.65, -0.85]];
  for (let i = 0; i < hp.length - 1; i++) {
    const w = 0.5 - i * 0.08;
    bar(head, hp[i], hp[i + 1], w, i % 2 ? LIC : RLIC);
    put(head, box(w + 0.04, w + 0.04, w + 0.04), i % 2 ? RLIC : LIC, hp[i + 1]);
  }
  tip(head, hp[3], [sd * 0.05, 0.1, 1], 0.5, 0.2, JAM);
  tip(head, [sd * 0.95, 4.75, -2.35], [sd * 1, -0.15, 0.7], 0.75, 0.36, LIC); // licorice cheek frills
  tip(head, [sd * 0.95, 4.45, -2.45], [sd * 1, -0.5, 0.6], 0.55, 0.26, LIC2);
});
[[5.75, -2.35, 0.7], [5.75, -1.95, 0.6], [5.5, -1.75, 0.5]].forEach(([y, z, l], i) => tip(head, [0, y, z], [0, 1, 0.7], l, 0.3, i % 2 ? SOUR : JAM)); // shard crest
put(head, box(1.7, 0.16, 1.4), GLZ, [0, 5.82, -2.45]); // glaze on the crown
[-0.5, 0.5].forEach((x, i) => put(head, box(0.1, 0.4, 0.2), GLZ2, [x * 1.9, 5.6, -2.0 + i * 0.4]));
// ---- WINGS (flap): bar bones, tattered raspberry membrane plates, glowing jam veins, sugar talons
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.0, 3.95, -0.55];
  const w = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const elbow = [sd * 2.2, 5.35, -0.15], wrist = [sd * 3.35, 6.35, 0.2];
  const tips = [[sd * 4.9, 5.4, 0.65], [sd * 4.5, 4.0, 1.15], [sd * 3.45, 3.2, 1.3], [sd * 2.2, 3.15, 0.9]];
  bar(w, sh, elbow, 0.42, CHOC2); bar(w, elbow, wrist, 0.34, CHOC2);
  put(w, box(0.42, 0.42, 0.42), LIC, elbow); put(w, box(0.4, 0.4, 0.4), LIC, wrist);
  tip(w, wrist, [sd * 0.2, 1, 0.1], 0.6, 0.22, SUGAR); // wrist talon
  tips.forEach((t) => {
    bar(w, wrist, t, 0.16, CHOC2);
    tip(w, t, [t[0] - wrist[0], t[1] - wrist[1], t[2] - wrist[2]], 0.35, 0.14, SUGAR);
  });
  const sc = (a, b) => [wrist[0] + ((a[0] + b[0]) / 2 - wrist[0]) * 0.72, wrist[1] + ((a[1] + b[1]) / 2 - wrist[1]) * 0.72, (a[2] + b[2]) / 2 - 0.1];
  for (let i = 0; i < 3; i++) { // membrane panels between the fingers, deep tattered notches
    const m = sc(tips[i], tips[i + 1]);
    membrane(w, [wrist, tips[i], m], i % 2 ? MEM2 : MEM);
    membrane(w, [wrist, m, tips[i + 1]], i % 2 ? MEM : MEM2);
  }
  membrane(w, [sh, elbow, wrist, tips[3], [sd * 1.25, 3.3, 0.2]], MEM);
  [tips[1], tips[2]].forEach((t) => {
    const a = wrist, m1 = [(a[0] * 2 + t[0]) / 3 + 0.15, (a[1] * 2 + t[1]) / 3 + 0.12, (a[2] * 2 + t[2]) / 3], m2 = [(a[0] + t[0] * 2) / 3 - 0.1, (a[1] + t[1] * 2) / 3, (a[2] + t[2] * 2) / 3];
    [-0.08, 0.08].forEach((dz) => { bar(w, [a[0], a[1], a[2] + dz], [m1[0], m1[1], m1[2] + dz], 0.08, JAM); bar(w, [m1[0], m1[1], m1[2] + dz], [m2[0], m2[1], m2[2] + dz], 0.07, JAM); });
  });
});
// ---- LEGS: thick chocolate thighs (proud of the body), licorice greaves with jam slots, sugar-glass claws
[[-0.95, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === "B" ? 1.75 : 1.6), big = fb === "B";
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, big ? 2.75 : 2.55, z], { type: 'leg', phase: sd });
    put(L, box(big ? 1.0 : 0.85, big ? 1.5 : 1.3, big ? 1.4 : 1.0), CHOC, [x, big ? 2.0 : 1.9, z]); // thigh / shoulder
    put(L, box(0.8, 1.0, 0.85), CHOC, [x, 0.9, z - 0.05]);
    put(L, box(0.95, 0.55, 1.0), LIC, [x, 0.85, z - 0.05]); // greave
    put(L, box(0.1, 0.32, 0.06), JAM, [x, 0.85, z - 0.58]);
    tip(L, [x + sd * 0.48, 1.0, z - 0.05], [sd, 0.5, 0.1], 0.4, 0.2, LIC2);
    put(L, box(1.0, 0.36, 1.2), CHOC2, [x, 0.18, z - 0.2]); // foot
    [-1, 0, 1].forEach((t) => tip(L, [x + t * 0.32, 0.16, z - 0.8], [t * 0.2, -0.35, -1], 0.4, 0.2, SUGAR));
  });
});
// ---- TAIL (lashes): chocolate bars, licorice bands, candy-glass shards, a rock-candy mace at the end
const tail = joint('Tail', [0, 2.4, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
const tp = [[0, 2.4, 2.2], [0, 1.65, 3.2], [0, 1.45, 4.3], [0, 1.9, 5.1], [0, 2.55, 5.3]];
for (let i = 0; i < tp.length - 1; i++) {
  const w = 1.0 - i * 0.18;
  bar(tail, tp[i], tp[i + 1], w, CHOC);
  if (i > 0) {
    put(tail, box(w + 0.1, 0.18, w + 0.1), RLIC, tp[i]);
    tip(tail, [0, tp[i][1] + w * 0.5, tp[i][2]], [0, 1, 0.35], 0.6 - i * 0.05, 0.26, i % 2 ? JAM : SOUR);
  }
}
const tt = tp[tp.length - 1];
put(tail, box(0.75, 0.7, 0.75), LIC, tt, [0.3, 0.785, 0]);
[[0, 1, -0.2], [0.9, 0.4, 0.1], [-0.9, 0.4, 0.1], [0, 0.3, 1], [0.5, -0.3, 0.6], [-0.5, -0.3, 0.6]].forEach((d, i) => {
  const u = V(...d).normalize();
  tip(tail, [tt[0] + u.x * 0.32, tt[1] + u.y * 0.3, tt[2] + u.z * 0.32], d, 0.5, 0.22, i % 2 ? SOUR : JAM);
});
// ---- THE SAW DONUT (spins fast) over its back: an octagon of dough blocks, glaze, sprinkles, candy-glass teeth
const DN = [0, 6.1, 1.35];
const donut = joint('Donut', DN, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 2.4 });
const dg = new T.Group(); dg.position.set(...loc(donut, DN)); dg.rotation.x = -0.4; donut.add(dg);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, c = [Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78];
  put(dg, box(0.75, 0.6, 0.72), DOUGH, c, [0, -a, 0]);
  put(dg, box(0.68, 0.14, 0.66), GLZ, [c[0], 0.34, c[2]], [0, -a, 0]);
  put(dg, box(0.07, 0.07, 0.24), SPR[k % 5], [c[0] * 0.95, 0.44, c[2] * 0.95], [0, a + k, 0]);
  const o = [Math.cos(a + 0.39) * 1.1, 0, Math.sin(a + 0.39) * 1.1];
  tip(dg, o, [Math.cos(a + 0.39) - Math.sin(a + 0.39) * 0.6, 0, Math.sin(a + 0.39) + Math.cos(a + 0.39) * 0.6], 0.45, 0.22, k % 2 ? JAM : SOUR, 0.2);
}
// ---- VFX
fx('Head', [0, 4.05, -3.95], 'drip', { rate: 6, size: [0.2, 0.12], color: 0xff2a7a, color2: 0xa00a40 });
fx('Head', [0, 4.45, -3.7], 'flame', { rate: 10, size: [0.4, 0.05], speed: [0.6, 1.4], color: 0xff2a7a, color2: 0xffb0d8, light: 5 });
fx('Donut', DN, 'sparks', { rate: 12, color: 0xff9ccb, color2: 0x5af2ff });
fx('body', [0, 3.0, 0.3], 'glitter', { onPart: true, rate: 10, color: 0xff9ccb, color2: 0x5af2ff });
// ---- ITS OWN TRICKS
act('Sugar Rush Dive', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 3.5, t0: 0, t1: 1.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 3.5, t0: 0, t1: 1.5 },
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0.05, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0.05, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 1.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.3, t1: 2.3 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 1.4, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 1.4, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Saw Donut Fling', 2.0, [
  { p: 'Donut', k: 'lift', a: 2.6, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Donut', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 1.4, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 1.4, t1: 2.0 },
]);
act('Candy Roar', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 9, t0: 0.4, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.75, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.75, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Donut', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.0 },
]);
act('Mace Tail Slam', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.0, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.3, c: 'bump', t0: 0, t1: 1.0 },
]);
// ==== MODEL END
