// META {"name":"Shadow Manticore","rarity":"Eternal","egg":"Shadow","anim":"Cat","accent":"#ff2bd6","bg":"#0a0610","cam":[13,7.5,-19],"look":[0,3.8,0.3]}
// ==== MODEL START
// SHADOW MANTICORE v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The nightmare that hunts other
// nightmares: a huge muscle-heavy shadow lion of stepped blocks (raised shoulders, deep chest, tucked belly, big
// haunches), stalking head-low, magenta hellfire cracks (jagged glowing bars) through its hide and black bone slope
// spikes down its spine. Its MANE IS BLACK FLAME - two rings of stepped fire-tongue bars rising and streaming back,
// magenta cores burning inside. A snarling block face: a heavy brow, forward-hooked demon horns of bars with glowing
// bands, FOUR burning eyes (two great slits + two small ones above), jaws gaping on ROWS of fang slopes over a
// glowing throat. Huge leathery BAT WINGS (bar fingers, flat membrane plates, glowing veins), a SEGMENTED SCORPION
// TAIL of chitin blocks arcing over its back with glowing joint bands, a venom bulb and a hooked stinger, and a ring
// of poisoned quills spinning round its legs.
const SH = S(0x1c1428), SH2 = S(0x0e0a16), SH3 = S(0x2e2042), SKIN = S(0x3a1446), SKIN2 = S(0x261030);
const CHIT = S(0x130d1a), CHIT2 = S(0x2a1a34), FANG = S(0xe4d8c6), CLAW = S(0x0a0810), DARK = P(0x050307);
const MAG = G(0xff2bd6), MAG2 = G(0xffb8f2), MAG3 = G(0xa01aff);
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
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const memb = (parent, tris, mat, th) => { // flat membrane plates (extruded triangles - brick "wedge plates")
  const arr = [];
  tris.forEach((t) => {
    const p = t.map((q) => V(...loc(parent, q)));
    const n = new T.Vector3().crossVectors(p[1].clone().sub(p[0]), p[2].clone().sub(p[0])).normalize().multiplyScalar(th / 2);
    const f = p.map((q) => q.clone().add(n)), b = p.map((q) => q.clone().sub(n));
    [f[0], f[1], f[2], b[0], b[2], b[1]].forEach((v) => arr.push(v.x, v.y, v.z));
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; [f[i], b[i], b[j], f[i], b[j], f[j]].forEach((v) => arr.push(v.x, v.y, v.z)); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, mat);
  parent.add(m);
  return m;
};
// a tongue of black fire: three stepping bars rising + streaming back, a slope at the tip
const flameT = (parent, b, out, L, r, mat) => {
  const p1 = add(b, [out[0] * 0.5 * L, out[1] * 0.5 * L + 0.05 * L, 0.2 * L]);
  const p2 = add(b, [out[0] * 0.78 * L, out[1] * 0.8 * L + 0.18 * L, 0.42 * L]);
  bar(parent, b, p1, r * 1.6, mat);
  bar(parent, p1, p2, r * 1.15, mat);
  tip(parent, p2, [out[0] * 0.12, out[1] * 0.15 + 0.2, 0.2], 0.45 * L, r * 1.0, mat);
};
// ================= BODY: a heavy shadow lion, shoulders raised, chest deep =================
const BC = [0, 2.65, 0.45];
put(root, box(2.6, 2.2, 2.0), SH, [0, 3.0, -0.9]); // raised shoulders
put(root, box(2.2, 1.9, 1.6), SH, [0, 2.7, 0.6]); // middle
put(root, box(2.4, 1.9, 1.3), SH, [0, 2.75, 1.7]); // hips
put(root, box(1.9, 1.7, 0.6), SH3, [0, 2.45, -2.0]); // deep chest
put(root, box(1.5, 0.4, 2.6), SH2, [0, 1.75, 0.6]); // tucked belly
put(root, box(1.4, 0.14, 3.3), SH2, [0, 3.72, 0.6]); // dark spine stripe
put(root, box(1.8, 0.14, 1.6), SH2, [0, 4.15, -0.9]);
// hellfire cracks glowing through the hide (jagged bars on the flanks)
[-1, 1].forEach((sd) => {
  [[-0.6, 0.25, 1.33], [0.5, 0.2, 1.13], [1.6, 0.15, 1.23]].forEach(([z, w, x0], j) => {
    const pts = [[x0, 3.6, z], [x0, 3.15, z + w], [x0, 2.7, z - w * 0.5], [x0, 2.25, z + w * 0.4]].map((p) => [sd * (p[0] + 0.03), p[1], p[2]]);
    const sx = (p, i) => [p[0] + sd * (i % 2) * 0.015, p[1], p[2]]; // (alternate segments a hair further out: their faces fought)
    for (let i = 1; i < pts.length; i++) bar(root, sx(pts[i - 1], i), sx(pts[i], i), 0.07, i === 1 ? MAG2 : MAG, 0.13);
  });
  put(root, box(0.8, 0.45, 1.5), SH2, [sd * 1.15, 3.95, -0.9], [0, 0, -sd * 0.5]); // shoulder blade ridge
});
for (let k = 0; k < 6; k++) { // spine of black bone spikes, magenta at the roots
  const z = -0.3 + k * 0.42, y = 3.8;
  // (the magenta root is a plate the spike stands on - it was a small block buried in the spike's base)
  tip(root, [0, y - 0.01, z], [0, 1, 0.55], 0.7 - k * 0.05, 0.3, CLAW);
  put(root, box(0.4, 0.08, 0.4), MAG, [0, y - 0.03, z]);
}
// ================= MANE OF BLACK FLAME (its own joint, rides with the head) =================
const HP = [0, 3.1, -1.7];
const HM = { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 };
const mane = joint('Mane', HP, HM);
const MC = [0, 3.15, -1.95];
const FLM = [SH2, SKIN2, CHIT];
put(mane, box(2.5, 2.3, 1.2), SH2, [0, 3.2, -1.55]); // the dark ruff the flames grow from
[[1.0, 12, 1.35, 0.32, -2.1], [1.3, 14, 1.95, 0.4, -1.7]].forEach(([R, n, L, r, z], ring) => {
  for (let k = 0; k < n; k++) {
    const a = -2.55 + (k / (n - 1)) * 5.1 + ring * 0.12;
    const out = [Math.sin(a), Math.cos(a), 0];
    const b = [MC[0] + out[0] * R, MC[1] + out[1] * R * 0.95, z];
    const len = L * (1 - Math.abs(a) * 0.12);
    flameT(mane, b, out, len, r, FLM[(k + ring) % 3]);
    // magenta core: a thinner tongue laid in FRONT of the dark one (it was pushed half through it)
    if ((k + ring) % 2 === 0) flameT(mane, add(b, [out[0] * 0.15, out[1] * 0.15, -(r * 0.8 + r * 0.36 - 0.03)]), out, len * 0.62, r * 0.45, k % 4 ? MAG3 : MAG);
  }
});
for (let k = 0; k < 3; k++) flameT(mane, [0, 4.2 - k * 0.15, -1.0 + k * 0.45], [0, 0.4, 0], 1.5 - k * 0.2, 0.28, k % 2 ? SKIN2 : SH2); // down the neck
// ================= HEAD: low and forward, snarling, rows of fangs, four burning eyes, demon horns =================
const headJ = joint('Head', HP, HM);
const HS = 1.2, hs = (p) => [HP[0] + (p[0] - HP[0]) * HS, HP[1] + (p[1] - HP[1]) * HS, HP[2] + (p[2] - HP[2]) * HS];
const head = new T.Group(); head.userData.joint = HP; head.scale.setScalar(HS); headJ.add(head); // built at 1x, shown 1.2x
put(head, box(1.8, 1.5, 1.6), SH, [0, 3.05, -2.6]); // skull
put(head, box(1.5, 0.3, 1.3), SH3, [0, 3.9, -2.5]);
put(head, box(1.9, 0.3, 0.45), SH2, [0, 3.62, -3.25]); // heavy brow
put(head, box(1.3, 0.62, 1.0), SH, [0, 2.75, -3.6]); // muzzle
put(head, box(0.85, 0.35, 0.9), SH3, [0, 3.2, -3.5], [0.25, 0, 0]); // nose bridge
put(head, box(0.42, 0.22, 0.16), DARK, [0, 3.0, -4.12]); // nose
[0, 1, 2].forEach((k) => put(head, box(0.55 - k * 0.1, 0.06, 0.06), DARK, [0, 3.18 + k * 0.1, -3.95 + k * 0.1], [0.25, 0, 0])); // snarl wrinkles
put(head, box(1.35, 0.16, 0.9), SH2, [0, 2.42, -3.67]); // snarling upper lip (a hair forward: its face fought the muzzle's)
put(head, box(1.1, 0.26, 1.1), SH2, [0, 1.95, -3.25], [-0.45, 0, 0]); // dropped lower jaw
put(head, box(0.9, 0.1, 0.9), MAG, [0, 2.24, -3.3], [-0.25, 0, 0]); // hellfire in the open jaw
put(head, box(0.55, 0.45, 0.3), MAG2, [0, 2.35, -2.8]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) { // ROWS OF FANGS
    const t = k / 3, x = sd * (0.55 - t * 0.3), z = -3.25 - t * 0.75;
    tip(head, [x, 2.36, z], [0, -1, -0.05], 0.28, 0.1, FANG);
    tip(head, [x * 0.7, 2.36, z + 0.15], [0, -1, 0.05], 0.2, 0.08, FANG);
    tip(head, [x * 0.92, 2.0 - t * 0.3, z + 0.25], [0, 1, 0.1], 0.24, 0.09, FANG);
  }
  tip(head, [sd * 0.38, 2.4, -3.95], [0, -1, -0.12], 0.8, 0.18, FANG); // upper canine
  tip(head, [sd * 0.34, 1.75, -3.7], [0, 1, -0.2], 0.48, 0.14, FANG); // lower canine
  // eyes: two great burning slits + two small slits above them
  slitEye(head, sd * 0.5, 3.32, -3.43, sd, 0xff2bd6, SH2, 1.0);
  put(head, box(0.07, 0.2, 0.05), DARK, [sd * 0.45, 3.31, -3.53]); // cat pupil (on top of the slit, not through its hot core)
  slitEye(head, sd * 0.32, 3.95, -3.2, sd, 0xff2bd6, SH2, 0.55);
  // forward-hooked demon horns: bars with glowing bands
  const hp = [[sd * 0.55, 3.8, -2.6], [sd * 0.95, 4.45, -2.4], [sd * 1.15, 5.15, -2.5], [sd * 0.95, 5.55, -3.05], [sd * 0.7, 5.45, -3.4]];
  for (let i = 0; i < hp.length - 1; i++) {
    const w = 0.42 - i * 0.08;
    bar(head, hp[i], hp[i + 1], w, CLAW);
    // glowing band turned with the horn (it sat square and the horn cut across it)
    if (i > 0) put(head, box(w + 0.06, 0.1, w + 0.06), MAG, hp[i]).quaternion.setFromUnitVectors(V(0, 1, 0), V(hp[i + 1][0] - hp[i - 1][0], hp[i + 1][1] - hp[i - 1][1], hp[i + 1][2] - hp[i - 1][2]).normalize());
  }
  tip(head, hp[hp.length - 1], [-sd * 0.3, -0.4, -0.5], 0.35, 0.12, CLAW);
  // torn ears pinned back
  tip(head, [sd * 0.75, 3.75, -2.2], [sd * 0.6, 0.4, 1], 0.7, 0.42, SH);
  tip(head, [sd * 0.78, 3.82, -2.3], [sd * 0.6, 0.4, 1], 0.45, 0.24, SKIN, 0.12);
  // cheek spikes + a glowing whisker scar
  [[0.05, 0], [-0.25, -0.1]].forEach(([dy, dz]) => tip(head, [sd * 0.88, 2.85 + dy, -2.55 + dz], [sd, -0.2 + dy, 0.5], 0.55, 0.22, SH2));
  bar(head, [sd * 0.67, 2.82, -3.5], [sd * 0.67, 2.7, -2.95], 0.06, MAG3);
});
// ================= LEGS: thick shadow limbs, glowing bracers, black hooked claws =================
const paw = (L, at) => {
  put(L, box(0.95, 0.4, 1.0), SH2, at);
  [-1.5, -0.5, 0.5, 1.5].forEach((k) => {
    const b = add(at, [k * 0.22, 0.0, -0.5]);
    put(L, box(0.2, 0.26, 0.2), SH3, b);
    tip(L, add(b, [0, -0.02, -0.08]), [k * 0.12, -0.45, -1], 0.42, 0.13, CLAW);
  });
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.0, 3.25, -1.15], { type: 'leg', phase: sd });
  put(F, box(1.0, 1.5, 1.2), SH, [sd * 1.0, 2.5, -1.15]); // shoulder
  put(F, box(0.8, 1.1, 0.85), SH, [sd * 1.0, 1.3, -1.12]);
  put(F, box(0.7, 0.9, 0.75), SH3, [sd * 1.0, 0.65, -1.25]);
  put(F, box(0.86, 0.22, 0.91), CHIT2, [sd * 1.0, 0.85, -1.25]); // bracer (wraps the shin - was flush with its sides)
  put(F, box(0.1, 0.3, 0.06), MAG, [sd * 1.0, 0.85, -1.7]);
  tip(F, [sd * 1.4, 0.85, -1.2], [sd, 0.5, 0.35], 0.45, 0.18, CLAW);
  paw(F, [sd * 1.0, 0.2, -1.5]);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.0, 3.3, 1.7], { type: 'leg', phase: -sd });
  put(B, box(1.05, 1.7, 1.5), SH, [sd * 1.0, 2.45, 1.7]); // big haunch
  bar(B, [sd * 1.0, 1.9, 1.85], [sd * 1.0, 1.05, 2.2], 0.75, SH);
  put(B, box(0.62, 0.62, 0.62), SH3, [sd * 1.0, 1.05, 2.2]);
  bar(B, [sd * 1.0, 1.05, 2.2], [sd * 1.0, 0.35, 1.9], 0.55, SH);
  tip(B, [sd * 1.0, 1.1, 2.45], [0, 0.3, 1], 0.42, 0.18, CLAW); // hock spur
  paw(B, [sd * 1.0, 0.2, 1.65]);
});
// ================= BAT WINGS: bar arm + fingers, flat membrane plates, glowing veins =================
const WT = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.85, 3.85, -0.5], { type: 'wing', sd });
  const g = new T.Group();
  g.rotation.set(-0.1, sd * 0.4, sd * 0.45); g.scale.setScalar(1.15); // raised + swept back
  W.add(g);
  const X = (p) => [sd * p[0], p[1], p[2]];
  const sh = X([0, 0, 0]), el = X([1.5, 0.9, 0.55]), wr = X([2.8, 1.75, 0.85]);
  bar(g, sh, el, 0.45, SH);
  bar(g, el, wr, 0.32, SH);
  put(g, box(0.42, 0.42, 0.42), SH3, el);
  put(g, box(0.38, 0.38, 0.38), SH3, wr);
  tip(g, wr, X([0.2, 1, -0.6]), 0.6, 0.18, CLAW); // thumb claw
  const tips = [X([3.9, 3.6, 0.95]), X([4.9, 2.3, 1.35]), X([4.7, 0.6, 1.75]), X([3.7, -0.55, 2.0])];
  const body = X([0.15, -0.75, 1.75]);
  tips.forEach((t) => {
    const kn = [wr[0] + (t[0] - wr[0]) * 0.5, wr[1] + (t[1] - wr[1]) * 0.5 + 0.12, wr[2] + (t[2] - wr[2]) * 0.5];
    bar(g, wr, kn, 0.2, CHIT);
    bar(g, kn, t, 0.13, CHIT);
    put(g, box(0.22, 0.22, 0.22), CHIT2, kn);
    tip(g, t, [t[0] - wr[0], t[1] - wr[1], t[2] - wr[2]], 0.4, 0.12, CLAW);
    bar(g, add(wr, [0, 0, -0.12]), add(kn, [0, 0, -0.12]), 0.06, MAG);
    bar(g, add(kn, [0, 0, -0.12]), add(t, [0, 0, -0.12], 0.92), 0.05, MAG3);
  });
  const scal = (a, b, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return [m[0] + (wr[0] - m[0]) * k, m[1] + (wr[1] - m[1]) * k, m[2] + (wr[2] - m[2]) * k]; };
  for (let i = 0; i < 3; i++) {
    const m = scal(tips[i], tips[i + 1], 0.3);
    memb(g, [[wr, tips[i], m], [wr, m, tips[i + 1]]], i % 2 ? SKIN2 : SKIN, 0.08);
  }
  const mb = scal(tips[3], body, 0.2);
  memb(g, [[wr, tips[3], el], [el, tips[3], mb], [el, mb, body], [sh, el, body]], SKIN2, 0.08);
  g.updateMatrixWorld(true);
  WT[sd] = tips[1];
});
// ================= SCORPION TAIL: segmented black chitin blocks arcing over the back =================
const TB = [0, 3.0, 2.2];
const tail = joint('Tail', TB, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.3 });
const TK = [TB, [0, 3.9, 3.15], [0, 5.25, 3.4], [0, 6.4, 2.85], [0, 7.0, 1.85], [0, 6.75, 0.85]];
const tp = [];
TK.forEach((p, i) => { tp.push(p); if (i < TK.length - 1) tp.push([(p[0] + TK[i + 1][0]) / 2, (p[1] + TK[i + 1][1]) / 2, (p[2] + TK[i + 1][2]) / 2]); });
for (let i = 0; i < tp.length - 1; i++) {
  const w = 0.95 - i * 0.04;
  const d = V(tp[i + 1][0] - tp[i][0], tp[i + 1][1] - tp[i][1], tp[i + 1][2] - tp[i][2]).normalize();
  bar(tail, tp[i], tp[i + 1], w, i % 2 ? CHIT : CHIT2);
  const up = V(0, -d.z, d.y); // the outer (top) side of the arc
  const mid = [(tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2];
  bar(tail, add(mid, [up.x, up.y, up.z], w * 0.5), add(mid, [up.x, up.y, up.z], w * 0.5 + 0.14), w * 0.7, CHIT, w * 0.6); // top plate
  if (i > 0) bar(tail, add(tp[i], [d.x, d.y, d.z], -0.06), add(tp[i], [d.x, d.y, d.z], 0.06), w + 0.08, i % 2 ? MAG : CHIT2); // joint band
  if (i % 3 === 1) [-1, 1].forEach((sd) => tip(tail, add(mid, [sd * w * 0.35 + up.x * w * 0.6, up.y * w * 0.6, up.z * w * 0.6]), [sd * 0.5, up.y, up.z], 0.4, 0.14, CLAW));
}
// venom bulb + hooked stinger
const BU = [0, 6.35, 0.4];
put(tail, box(1.05, 0.95, 1.3), CHIT2, BU, [-0.6, 0, 0]);
[-1, 1].forEach((sd) => bar(tail, [sd * 0.54, 6.65, 0.7], [sd * 0.54, 6.1, 0.05], 0.08, MAG3, 0.2)); // venom glowing through the bulb
const st = [[0, 6.15, -0.1], [0, 5.9, -0.55], [0, 5.45, -0.75], [0, 5.05, -0.6]];
for (let i = 0; i < st.length - 1; i++) bar(tail, st[i], st[i + 1], 0.36 - i * 0.1, CLAW);
const ST = st[st.length - 1];
tip(tail, ST, [0, -0.5, 0.6], 0.3, 0.14, CLAW);
put(tail, box(0.18, 0.18, 0.18), MAG2, ST, [0.785, 0.785, 0]);
// ================= QUILL WARD: poisoned tail-quills circling its legs =================
const QC = [0, 1.4, 0.3];
const quills = joint('Quills', QC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
const QP = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, R = 3.7, y = QC[1] + (k % 2 ? 0.35 : -0.1);
  const p = [Math.cos(a) * R, y, QC[2] + Math.sin(a) * R];
  QP.push(p);
  const tg = [-Math.sin(a), 0.1, Math.cos(a)];
  bar(quills, add(p, tg, -0.6), add(p, tg, 0.45), 0.16, CLAW);
  tip(quills, add(p, tg, 0.45), tg, 0.45, 0.14, MAG);
  bar(quills, add(p, tg, -0.35), add(p, tg, -0.25), 0.24, MAG3);
}
// ================= VFX (6) =================
fx('Mane', MC, 'flame', { onPart: true, color: 0xff2bd6, color2: 0x3a0a4a, rate: 18, size: [0.55, 0.05], light: 6 });
fx('Tail', ST, 'drip', { color: 0xff2bd6, color2: 0x8a0a7a, rate: 5, light: 5 });
fx('Head', hs([0, 3.35, -3.5]), 'embers', { color: 0xff2bd6, color2: 0xffb8f2, rate: 10, size: [0.16, 0], light: 4 }); // burning eyes
fx('body', [0, 0.4, 0.3], 'smoke', { color: 0x1c1428, color2: 0x050307, rate: 6, size: [0.7, 2.2] }); // shadow pooling under it
fx('body', BC, 'aura', { onPart: true, color: 0xc01aff, color2: 0x12061a, rate: 4 });
fx('Quills', QP[0], 'sparks', { color: 0xff2bd6, color2: 0xffffff, rate: 8, light: 3 });
// ---- ITS OWN TRICKS
act('Nightmare Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'Mane', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
act('Stinger Strike', 1.8, [
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'bump', t0: 0.5, t1: 1.3 },
]);
act('Quill Volley', 2.2, [
  { p: 'body', k: 'lift', a: -0.2, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 9, t0: 0.2, t1: 2.0 },
  { p: 'Quills', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
act('Shadow Pounce', 2.0, [
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.65, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.65, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 2.5, t0: 0.6, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 2.5, t0: 0.6, t1: 1.8 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.7, t1: 1.6 },
]);
// ==== MODEL END
