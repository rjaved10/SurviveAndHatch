// META {"name":"Tempest Tri-Wyrm","rarity":"Secret","egg":"Storm","anim":"Dragon","accent":"#ffe34d","bg":"#070b16","cam":[17,11,-25],"look":[0,6.2,0]}
// ==== MODEL START
// TEMPEST TRI-WYRM v2 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules) from the owner-loved Claude Design
// model (TriWyrm_Model3D.dc.html), same silhouette + scale + joint pivots (WyrmAnim.server.luau drives Head1/2/3,
// WingN/P and Tail by name round the original pivots, so they stay EXACTLY where the original has them).
// An upright storm-warrior wyrm on two digitigrade legs: a stepped armoured torso of deep storm-navy blocks (heavy hips,
// pinched waist, broad V chest, wide shoulders) over cobalt belly plates split by glowing lightning seams, a glowing
// storm-gem between dark pec plates, zig-zag lightning cracks down the flanks, spiked pauldrons, a collar of upturned
// plates. Three long block necks rise from the shoulders, each ending in a wedge-snouted head: open jaws of fangs with a
// glowing storm throat, four narrow yellow slit eyes under heavy brows, curled ram horns of ridged blocks, cheek fins and
// a spiked crest with glowing tips - the middle head tallest. Huge tattered stepped-membrane wings with finger bones,
// talons and lightning veins, a spined tail ending in a glowing lightning-bolt blade.
const SKIN = S(0x2a3550), SKIN2 = S(0x1d2539), SKIN3 = S(0x34426a), BELLY = S(0x3a5aa0), HORN = S(0x9a7550), HORN2 = S(0x6e5236);
const MEM = S(0x222c46), MEM2 = S(0x2c3a5c), CLAW = S(0xece4d2), TOOTH = P(0xf4f0e8), DARK = P(0x07080d);
const GLOW = G(0xffe34d), HOT = G(0xfff6c8);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a flat bar from a to b whose thickness t faces n (a clean basis, so bones / veins lie flat on a membrane instead of
// twisting a random way through it)
const slab = (parent, a, b, w, t, mat, ext, n) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, t, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  const z = d.clone().normalize(), N = V(...n);
  const y = N.sub(z.clone().multiplyScalar(N.dot(z))).normalize(), x = y.clone().cross(z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  return m;
};
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: spikes, horns, claws); glowing tip
const spire = (parent, mat, p, w, h, dir, n, tip) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 3;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  // (the glow tip is narrower than the top block it grows from - same width made their faces fight)
  if (tip) { const m = new T.Mesh(box(w * 0.24, h * 0.3, w * 0.24), tip); m.position.set(0, h * 0.9, 0); g.add(m); }
  return g;
};
// ---- BODY: a stepped armoured warrior torso   [centre y, height, width, front depth, back depth, mat]
const BODY = [
  [3.0, 0.75, 2.5, 0.85, 1.25, SKIN2], // under the hips
  [3.7, 0.85, 3.3, 1.1, 1.55, SKIN], // heavy hips
  [4.45, 0.8, 2.7, 0.95, 1.3, SKIN3], // pinched waist
  [5.2, 0.8, 3.2, 1.15, 1.33, SKIN], // lower ribs
  [6.05, 0.95, 4.0, 1.4, 1.28, SKIN], // broad chest
  [6.9, 0.85, 4.6, 1.43, 1.35, SKIN3], // shoulders - widest  (depths nudged: no coplanar faces between rows)
  [7.5, 0.5, 3.4, 1.1, 1.25, SKIN], // collar
  [7.9, 0.45, 2.3, 0.85, 0.95, SKIN2], // neck base
];
const at = (y) => BODY.filter((b) => Math.abs(y - b[0]) <= b[1] / 2).sort((a, b) => b[2] - a[2])[0] || BODY[0];
const backAt = (y) => at(y)[4];
BODY.forEach(([y, h, w, f, b, m]) => {
  put(root, box(w, h + 0.06, f + b), m, [0, y, (b - f) / 2]);
  if (y > 4) put(root, box(w * 0.62, h * 0.7, 0.12), SKIN2, [0, y, b + 0.03]); // the darker back saddle (not on the hips: the tail rises out there)
});
// V chest plates meeting at a ridge, a lit seam under each, the storm gem between them
[-1, 1].forEach((sd) => {
  put(root, box(1.6, 1.05, 0.3), SKIN2, [sd * 0.85, 6.3, -1.5], [0.12, -sd * 0.15, 0]);
  put(root, box(1.4, 0.2, 0.22), SKIN3, [sd * 0.85, 6.85, -1.5], [0.12, -sd * 0.15, 0]);
  put(root, box(1.3, 0.14, 0.12), GLOW, [sd * 0.85, 5.72, -1.44]);
});
put(root, box(0.95, 0.95, 0.16), SKIN2, [0, 6.45, -1.6], [0, 0, Math.PI / 4]);
put(root, box(0.62, 0.62, 0.16), GLOW, [0, 6.45, -1.7], [0, 0, Math.PI / 4]);
put(root, box(0.26, 0.26, 0.1), HOT, [0, 6.45, -1.8], [0, 0, Math.PI / 4]);
// abs: two columns of cobalt plates tapering into the waist, glowing seams between them
for (let i = 0; i < 5; i++) {
  const y = 5.4 - i * 0.5, w = 0.66 - i * 0.05, fz = -at(y)[3];
  [-1, 1].forEach((sd) => put(root, box(w, 0.4, 0.18), BELLY, [sd * (w / 2 + 0.06), y, fz - 0.05]));
  put(root, box(0.08, 0.42, 0.1), GLOW, [0, y, fz - 0.06]);
}
// rib bands round the flanks + zig-zag lightning cracks down every side block
const memZ = (x) => 0.75 - Math.tan(0.35) * (x - 1.15);
[-1, 1].forEach((sd) => {
  [[5.95, 0], [5.45, 0.1], [5.05, 0.15]].forEach(([y, dz]) => {
    const b = at(y), x = b[2] / 2 + 0.04, zc = (b[4] - b[3]) / 2 + dz, hd = (b[3] + b[4]) * 0.35;
    const zm = memZ(x);
    // (split where the wing membrane leaves the flank - it was cut straight through the band)
    const segs = y > 5.6 && zm > zc - hd && zm < zc + hd ? [[zc - hd, zm - 0.13], [zm + 0.13, zc + hd]] : [[zc - hd, zc + hd]];
    segs.forEach(([z0, z1]) => put(root, box(0.2, 0.24, z1 - z0), SKIN2, [sd * x, y, (z0 + z1) / 2]));
  });
  BODY.slice(1, 6).forEach(([y, h, w, f, b]) => {
    // (the chest + shoulder cracks sit further forward, clear of the wing membrane that leaves the flank there)
    const x = sd * (w / 2 + 0.03), zc = (b - f) / 2 + 0.35 - (y > 5.6 ? 0.5 : 0);
    const p = [[x, y + h * 0.42, zc - 0.25], [x, y + h * 0.05, zc + 0.3], [x, y - h * 0.15, zc - 0.05], [x, y - h * 0.45, zc + 0.35]];
    for (let i = 0; i < p.length - 1; i++) bar(root, p[i], p[i + 1], 0.08, 0.1, GLOW, 0.06);
  });
});
// big angular shoulder pauldrons (stepped) with a fan of spikes, glowing tips
[-1, 1].forEach((sd) => {
  put(root, box(1.5, 1.0, 1.9), SKIN2, [sd * 2.25, 7.05, 0.0], [0, 0, -sd * 0.3]);
  put(root, box(1.1, 0.4, 1.5), SKIN3, [sd * 2.4, 7.5, 0.0], [0, 0, -sd * 0.3]);
  put(root, box(1.75, 0.2, 2.05), BELLY, [sd * 2.15, 6.6, 0.0], [0, 0, -sd * 0.3]);
  for (let k = 0; k < 4; k++) spire(root, k % 2 ? SKIN : SKIN2, [sd * (2.35 + k * 0.08), 7.55 - k * 0.12, -0.6 + k * 0.4], 0.38, 1.15 - k * 0.12, [sd * 0.75, 1, 0.15 + k * 0.1], 3, k < 2 ? GLOW : null);
});
// the collar: a ring of upturned plates where the three necks rise out
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2;
  const x = Math.cos(a) * 1.3, z = Math.sin(a) * 1.0 + 0.05;
  const pl = put(root, box(0.62, 0.55, 0.16), k % 2 ? SKIN2 : BELLY, [x, 8.0, z]);
  pl.lookAt(x * 3, 7.75, z * 3);
  pl.rotateX(-0.45);
}
// back: overlapping dorsal plates down the spine, a spike on each, glow notches
for (let i = 0; i < 7; i++) {
  const y = 7.4 - i * 0.7, z = backAt(y) + 0.25; // (laid ON the saddle - was pushed through it)
  put(root, box(1.2 - i * 0.06, 0.5, 0.26), i % 2 ? SKIN3 : SKIN2, [0, y, z], [-0.35, 0, 0]);
  spire(root, i % 2 ? SKIN : SKIN2, [0, y + 0.1, z + 0.05], 0.38, 1.05 - i * 0.07, [0, 0.55, 1], 3, i < 4 ? GLOW : null);
  if (i < 6) put(root, box(0.1, 0.1, 0.3), GLOW, [0, y - 0.35, backAt(y - 0.35) + (y - 0.35 > 4 ? 0.22 : 0.12)]);
}
// a belt of heavy hip plates
[-1, 1].forEach((sd) => put(root, box(1.0, 0.7, 0.3), SKIN2, [sd * 0.8, 3.6, -1.22], [0.15, -sd * 0.3, 0]));
// ---- LEGS (on the body - the wyrm stands still): big haunch blocks PROUD of the hips, digitigrade shins,
// armoured knees + heels, big taloned feet
[-1, 1].forEach((sd) => {
  const x = sd * 1.85, xf = sd * 1.75;
  put(root, box(1.15, 1.6, 1.6), SKIN, [sd * 1.9, 3.2, 0.35]); // haunch (inner face inside the hips, outer 0.8 proud)
  put(root, box(0.9, 0.45, 1.25), SKIN2, [sd * 2.05, 3.95, 0.5]); // hip plate
  put(root, box(0.1, 0.9, 0.12), GLOW, [sd * 2.5, 3.2, 0.2]); // lightning seam on the haunch
  const kn = [sd * 1.8, 1.95, -0.4], hl = [xf, 0.9, 0.75], an = [xf, 0.45, 0.15];
  bar(root, [x, 2.9, 0.3], kn, 0.95, 0.95, SKIN, 0.4);
  put(root, box(0.75, 0.75, 0.4), SKIN2, [kn[0], kn[1] + 0.05, kn[2] - 0.4]); // knee plate
  spire(root, SKIN2, [kn[0], kn[1] + 0.1, kn[2] - 0.55], 0.3, 0.5, [0, 0.5, -1], 3);
  bar(root, kn, hl, 0.75, 0.75, SKIN3, 0.3);
  put(root, box(0.7, 0.6, 0.5), SKIN2, [hl[0], hl[1] + 0.05, hl[2] + 0.2]); // heel plate
  bar(root, hl, an, 0.65, 0.65, SKIN, 0.3);
  put(root, box(1.3, 0.5, 1.8), SKIN2, [xf, 0.25, -0.1]); // foot
  put(root, box(1.1, 0.12, 1.2), BELLY, [xf, 0.53, -0.25]);
  [-1, 0, 1].forEach((c) => {
    put(root, box(0.36, 0.38, 0.5), SKIN, [xf + c * 0.4, 0.2, -1.15]); // toes (a hair off the floor: no fighting faces with the foot)
    spire(root, CLAW, [xf + c * 0.4, 0.22, -1.38], 0.26, 0.6, [0, -0.3, -1], 3);
  });
  spire(root, CLAW, [xf, 0.3, 0.8], 0.2, 0.45, [0, -0.2, 1], 3); // dew claw
});
// ---- TAIL (lashes): stepped spined blocks dropping back from the hips, a glowing lightning-bolt blade
const tail = joint('Tail', [0, 3.4, 1.1], { type: 'move', axis: [0, 1, 0], amp: 0.18, speed: 1.6 });
const tp = [[0, 3.4, 1.3], [0, 2.6, 2.9], [0, 1.65, 4.4], [0, 1.15, 5.9], [0, 1.4, 7.2], [0, 2.05, 8.2]];
for (let i = 0; i < tp.length - 1; i++) {
  const w = 1.25 - i * 0.18;
  bar(tail, tp[i], tp[i + 1], w, w * 0.92, i % 2 ? SKIN3 : SKIN, 0.35);
  const m = [(tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2];
  bar(tail, [m[0], m[1] + w * 0.44, m[2] - 0.4], [m[0], m[1] + w * 0.44 + (tp[i + 1][1] - tp[i][1]) * 0.4, m[2] + 0.4], w * 0.55, 0.14, SKIN2, 0); // dark dorsal plate
  bar(tail, [m[0], m[1] - w * 0.44, m[2] - 0.4], [m[0], m[1] - w * 0.44 + (tp[i + 1][1] - tp[i][1]) * 0.4, m[2] + 0.4], w * 0.6, 0.14, BELLY, 0); // belly plate
  spire(tail, SKIN2, [m[0], m[1] + w * 0.45, m[2]], 0.3 - i * 0.03, 0.6 - i * 0.05, [0, 1, 0.45], 3, i % 2 ? null : GLOW);
  [-1, 1].forEach((sd) => put(tail, box(0.08, 0.12, 0.5), GLOW, [sd * (w / 2 + 0.02), m[1], m[2]]));
}
const TT = tp[tp.length - 1];
put(tail, box(0.6, 0.6, 0.6), SKIN2, TT, DIA);
const BOLT = [TT, [0, TT[1] + 1.0, TT[2] + 0.35], [0, TT[1] + 0.75, TT[2] + 0.95], [0, TT[1] + 2.0, TT[2] + 1.6]];
for (let i = 0; i < BOLT.length - 1; i++) {
  // a dark setting with the glowing bolt laid on both its faces (the glow bar was stuck through the setting)
  slab(tail, BOLT[i], BOLT[i + 1], 0.5, 0.24, SKIN2, 0.2, [1, 0, 0]);
  [-1, 1].forEach((s) => slab(tail, [s * 0.14, BOLT[i][1], BOLT[i][2]], [s * 0.14, BOLT[i + 1][1], BOLT[i + 1][2]], 0.36, 0.06, GLOW, 0.1, [1, 0, 0]));
}
[-1, 1].forEach((sd) => spire(tail, SKIN2, TT, 0.26, 0.8, [sd * 0.9, -0.2, 0.5], 3, GLOW));
// ---- THREE NECKS + DETAILED HEADS (each its own joint at its neck base, exactly the original's pivots)
const heads = [
  { name: 'Head1', base: [-0.8, 7.1, -0.2], mid: [-2.3, 9.3, -0.7], top: [-2.8, 10.7, -1.4], ph: 0, turn: 0.35, s: 1.0 },
  { name: 'Head2', base: [0, 7.5, -0.3], mid: [0.1, 10.1, -1.0], top: [0, 11.9, -1.7], ph: 2.1, turn: 0, s: 1.1 },
  { name: 'Head3', base: [0.8, 7.1, -0.2], mid: [2.3, 9.3, -0.7], top: [2.8, 10.7, -1.4], ph: 4.2, turn: -0.35, s: 1.0 },
];
const mouth = {}, crown = {};
heads.forEach((d) => {
  const J = joint(d.name, d.base, { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.3, phase: d.ph });
  const np = curvePts([d.base, d.mid, d.top], 6);
  for (let i = 0; i < np.length - 1; i++) {
    const w = 1.0 - i * 0.05;
    bar(J, np[i], np[i + 1], w, w, i % 3 === 2 ? SKIN3 : SKIN, 0.4);
  }
  const off = (p, dz) => [p[0], p[1], p[2] + dz];
  for (let i = 0; i < np.length - 1; i++) {
    const w = 1.0 - i * 0.05;
    bar(J, off(np[i], -w * 0.46), off(np[i + 1], -w * 0.46), 0.56, 0.16, BELLY, -0.12); // throat plates (gaps between)
    bar(J, off(np[i], w * 0.46), off(np[i + 1], w * 0.46), 0.5, 0.14, SKIN2, -0.1); // dark dorsal stripe
    if (i % 2 === 1) spire(J, SKIN2, off(np[i], w * 0.5), 0.3, 0.65, [0, 0.6, 1], 3, GLOW);
  }
  // the head lives in its own frame (local coords, facing -Z, turned like the original)
  const H = new T.Group();
  H.position.set(...loc(J, d.top));
  H.rotation.set(0.18, d.turn, 0);
  H.scale.setScalar(d.s);
  J.add(H);
  put(H, box(1.4, 1.1, 1.5), SKIN, [0, 0.05, 0.1]); // skull
  put(H, box(1.2, 0.16, 1.25), SKIN2, [0, 0.65, 0.15]); // skull cap
  put(H, box(0.9, 0.45, 1.3), SKIN, [0, 0.0, -0.95], [0.12, 0, 0]); // wedge snout
  put(H, box(0.66, 0.32, 0.55), SKIN3, [0, 0.04, -1.7], [0.2, 0, 0]); // snout tip
  put(H, box(0.5, 0.1, 1.1), SKIN2, [0, 0.24, -1.05], [0.14, 0, 0]); // snout ridge
  put(H, box(1.15, 0.26, 0.5), SKIN2, [0, 0.5, -0.45], [-0.15, 0, 0]); // heavy brow
  put(H, box(0.78, 0.24, 1.35), SKIN2, [0, -0.5, -0.85], [-0.35, 0, 0]); // lower jaw, dropped open
  put(H, box(0.6, 0.12, 1.1), BELLY, [0, -0.62, -0.75], [-0.35, 0, 0]); // jaw underside
  put(H, box(0.58, 0.12, 1.1), GLOW, [0, -0.28, -0.85], [-0.18, 0, 0]); // storm glow in the open mouth
  put(H, box(0.6, 0.5, 0.12), HOT, [0, -0.15, -0.3]); // burning throat
  [-1, 1].forEach((sd) => {
    put(H, box(0.16, 0.06, 0.1), DARK, [sd * 0.18, 0.3, -1.9], [0.25, 0, -sd * 0.3]); // nostril slits
    // front slit eyes (above the snout, slanting down to the middle): dark socket, glowing slit, hot core, brow
    put(H, box(0.46, 0.2, 0.08), DARK, [sd * 0.42, 0.45, -0.76], [0, 0, sd * 0.32]);
    put(H, box(0.4, 0.1, 0.06), GLOW, [sd * 0.42, 0.45, -0.81], [0, 0, sd * 0.32]);
    put(H, box(0.14, 0.06, 0.04), HOT, [sd * 0.38, 0.44, -0.85], [0, 0, sd * 0.32]);
    put(H, box(0.56, 0.14, 0.3), SKIN2, [sd * 0.42, 0.62, -0.8], [0, 0, sd * 0.42]);
    // a second, smaller pair on the skull sides
    put(H, box(0.08, 0.2, 0.42), DARK, [sd * 0.72, 0.2, -0.35], [sd * 0.3, 0, 0]);
    put(H, box(0.06, 0.08, 0.36), GLOW, [sd * 0.76, 0.2, -0.36], [sd * 0.3, 0, 0]);
    put(H, box(0.2, 0.1, 0.5), SKIN2, [sd * 0.72, 0.36, -0.35], [0, 0, -sd * 0.35]);
    // rows of fangs, top and bottom, the front pair long sabres
    for (let k = 0; k < 5; k++) {
      put(H, slope(0.09, k === 0 ? 0.42 : 0.24, 0.1), TOOTH, [sd * 0.33, -0.3 - (k === 0 ? 0.09 : 0), -1.55 + k * 0.25], [-Math.PI / 2, 0, 0]);
      put(H, slope(0.08, 0.2, 0.08), TOOTH, [sd * 0.28, -0.5 - k * 0.07, -1.35 + k * 0.22], [Math.PI / 2, 0, 0]);
    }
    // curled ram horn of ridged tapering blocks
    const hp = [];
    for (let k = 0; k <= 9; k++) {
      const a = (k / 9) * Math.PI * 1.45, rr = 0.55 - k * 0.025;
      hp.push([sd * (0.62 + k * 0.05), 0.4 + Math.sin(a) * rr, 0.3 + (1 - Math.cos(a)) * rr * 0.9 - 0.2]);
    }
    for (let k = 0; k < hp.length - 1; k++) {
      const w = 0.36 - k * 0.028;
      bar(H, hp[k], hp[k + 1], w, w, HORN, 0.08);
      if (k % 2 === 1) bar(H, hp[k], hp[k + 1], w + 0.08, w + 0.08, HORN2, -0.12); // ridge band
    }
    // cheek fins (stepped spikes swept back)
    spire(H, SKIN2, [sd * 0.62, -0.1, 0.25], 0.3, 0.8, [sd * 1, -0.2, 0.7], 3);
    spire(H, SKIN3, [sd * 0.55, -0.32, 0.1], 0.24, 0.6, [sd * 1, -0.6, 0.6], 3);
  });
  // spiked crest with glowing tips
  for (let k = 0; k < 5; k++) spire(H, k % 2 ? SKIN2 : SKIN3, [0, 0.62 - k * 0.05, -0.1 + k * 0.28], 0.3, 0.75 - k * 0.08, [0, 1, 0.8], 3, k < 3 ? GLOW : null);
  if (d.name === 'Head2') spire(H, HORN, [0, 0.3, -1.55], 0.26, 0.55, [0, 1, -0.3], 3, GLOW); // the alpha's nose horn
  root.updateMatrixWorld(true);
  const w = (v) => { const p = V(...v).applyMatrix4(H.matrixWorld); return [p.x, p.y, p.z]; };
  mouth[d.name] = w([0, -0.3, -1.4]);
  crown[d.name] = w([0, 1.3, 0.2]);
});
// ---- TATTERED STORM WINGS: stepped membrane rows between finger bones, talons, glowing lightning veins
const WS = 1.45;
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 7.3, 0.75], { type: 'wing', sd });
  const yw = new T.Group(); yw.rotation.y = sd * 0.35; W.add(yw);
  const g = new T.Group(); g.scale.x = sd; yw.add(g); // built for +X
  const Pt = (x, y) => [x * WS, y * WS, 0];
  const sh = Pt(0, 0), el = Pt(2.2, 1.7), wr = Pt(4.4, 2.9);
  const tips = [Pt(6.8, 2.7), Pt(6.3, 0.4), Pt(5.2, -1.5), Pt(3.5, -2.7), Pt(1.6, -3.0)];
  const notch = (a, b) => [(a[0] + b[0]) / 2 * 0.86, (a[1] + b[1]) / 2 * 0.86 - 0.15, 0];
  const poly = [sh, el, wr];
  tips.forEach((t, i) => { poly.push(t); if (i < tips.length - 1) poly.push(notch(t, tips[i + 1])); });
  poly.push(Pt(0.2, -1.2));
  // membrane: scanline rows of thin slabs (a stepped brick edge), two-tone bands
  const RH = 0.4;
  // the membrane starts just inside the flank / pauldron it grows from (it ran on through the body and out through
  // the pauldron, the rib band and the lightning cracks)
  const rootX = (y) => {
    const yw = 7.3 + y;
    if (yw > 6.3) return (2.9 - 1.15) / Math.cos(0.35);
    return (Math.max(at(yw - RH / 2)[2], at(yw + RH / 2)[2]) / 2 - 0.15 - 1.15) / Math.cos(0.35);
  };
  let row = 0;
  for (let y = -4.4 + RH / 2; y < 4.4; y += RH, row++) {
    const xs = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.max(xs[i], 0.3, rootX(y)), x1 = xs[i + 1];
      if (x1 - x0 > 0.2) put(g, box(x1 - x0, RH, 0.1), row % 2 ? MEM2 : MEM, [(x0 + x1) / 2, y, 0]);
    }
  }
  // arm + finger bones, knuckles, talons
  bar(g, sh, el, 0.44, 0.44, SKIN, 0.3); bar(g, el, wr, 0.38, 0.38, SKIN, 0.3);
  put(g, box(0.56, 0.56, 0.56), SKIN2, el, DIA); put(g, box(0.52, 0.52, 0.52), SKIN2, wr, DIA);
  spire(g, CLAW, wr, 0.26, 0.7, [0.2, 1, 0], 3); // wrist talon
  // finger bones: a flat bone laid on EACH face of the membrane (was one bone stuck straight through the slabs), and
  // the lightning veins are thin slabs laid on the membrane faces UNDER them (they used to cut through the bones):
  // layers: membrane |z| < 0.05, bones 0.05..0.09, veins 0.04..0.065 on the membrane, stepping UP over each bone they
  // meet (a short bridge 0.083..0.108 laid on the bone) so the lightning still reads unbroken over the bones
  const ZN = [0, 0, 1], BZ = 0.07, VZ = 0.0525, VB = 0.0955;
  tips.forEach((t) => {
    [BZ, -BZ].forEach((z) => slab(g, [wr[0], wr[1], z], [t[0], t[1], z], 0.2, 0.04, SKIN2, 0.1, ZN));
    spire(g, CLAW, t, 0.18, 0.5, [t[0] - wr[0], t[1] - wr[1], 0], 3);
  });
  // what the veins must not run into: [a, b, half width] (the thick arm bones + knuckles - the veins stop short)
  const OBST = [[sh, el, 0.22], [el, wr, 0.19], [el, el, 0.4], [wr, wr, 0.38]];
  const FING = tips.map((t) => [wr, t]);
  const dSeg = (p, [a, b]) => {
    const ab = [b[0] - a[0], b[1] - a[1]], L = ab[0] * ab[0] + ab[1] * ab[1];
    const u = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L)) : 0;
    return Math.hypot(p[0] - a[0] - ab[0] * u, p[1] - a[1] - ab[1] * u);
  };
  const vein = (pts) => { // zig-zag lightning, front + back
    for (let i = 0; i < pts.length - 1; i++) {
      const A = [pts[i][0] * WS, pts[i][1] * WS], B = [pts[i + 1][0] * WS, pts[i + 1][1] * WS];
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.ceil(L / 0.02);
      const at = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
      const low = [], high = [];
      for (let k = 0; k <= n; k++) {
        const q = at(k / n), ok = OBST.every((o) => dSeg(q, o) > o[2] + 0.12), df = Math.min(...FING.map((f) => dSeg(q, f)));
        low.push(ok && df > 0.07); // on the membrane (its ends tuck under the bone it meets)
        high.push(ok && df < 0.16); // the bridge over a bone
      }
      const runs = (flag, z0, minL, joinExt) => {
        let k0 = -1;
        for (let k = 0; k <= n + 1; k++) {
          if (k <= n && flag[k]) { if (k0 < 0) k0 = k; continue; }
          if (k0 >= 0 && (k - 1 - k0) / n * L > minL) {
            const P0 = at(k0 / n), P1 = at((k - 1) / n);
            const ext = joinExt * ((k0 === 0 ? 1 : 0) + (k - 1 === n ? 1 : 0)); // (only the zig-zag joins overlap)
            [z0, -z0].forEach((z) => slab(g, [P0[0], P0[1], z], [P1[0], P1[1], z], 0.1, 0.025, GLOW, ext, ZN));
          }
          k0 = -1;
        }
      };
      runs(low, VZ, 0.05, 0.03);
      runs(high, VB, 0.05, 0);
    }
  };
  vein([[0.9, 0.5], [1.7, 0.0], [2.4, 0.5], [3.2, -0.4], [3.9, 0.0], [5.0, -0.9]]);
  vein([[2.5, 1.7], [3.1, 1.1], [3.8, 1.5], [4.7, 0.9], [5.8, 1.4]]);
  vein([[1.2, -0.7], [1.6, -1.4], [2.3, -1.1], [2.7, -2.0]]);
  vein([[3.9, -0.1], [4.2, -0.9], [4.0, -1.3]]);
});
// ---- VFX: lightning crackling off the alpha's crest (lit), storm sparks spitting from the side jaws, a deep-blue
// storm aura round the body, yellow glints swirling off it (the original's orbiting sparks), a lit lightning blade
fx('Head2', crown.Head2, 'lightning', { color: 0xffe34d, color2: 0xffffff, rate: 12, light: 6 });
fx('Head1', mouth.Head1, 'sparks', { color: 0xffe34d, color2: 0xffffff, rate: 8 });
fx('Head3', mouth.Head3, 'sparks', { color: 0xffe34d, color2: 0xffffff, rate: 8 });
fx('body', [0, 6.45, -1.8], 'aura', { color: 0x3a5aa0, color2: 0x0d1430, rate: 4, onPart: true });
fx('body', [0, 6.0, 0.2], 'glitter', { color: 0xffe34d, color2: 0xfff3a6, rate: 10, onPart: true });
fx('Tail', BOLT[2], 'lightning', { color: 0xffe34d, color2: 0xffffff, rate: 8, light: 4 });
// ---- ITS OWN TRICKS (the showcase uses WyrmAnim.server.luau; these are for the pet in the game)
act('Thunder Roar', 2.6, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head2', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.6 },
]);
act('Tri-Snap', 2.2, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.65, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.5, t0: 0, t1: 2.2 },
]);
act('Storm Wing Beat', 3.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.75, c: 'wave', f: 1.0, t0: 0, t1: 3.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.75, c: 'wave', f: 1.0, t0: 0, t1: 3.0 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.2, t1: 2.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.2, t1: 2.8 },
]);
act('Bolt Tail Lash', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.75, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.2, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Head2', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
