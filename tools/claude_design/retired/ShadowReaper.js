// META {"name":"Shadow Reaper","rarity":"Eternal","egg":"Shadow","anim":"Cat","accent":"#5ac8ff","bg":"#06070e","cam":[0,4.6,22],"look":[0,3.6,0]}
// ==== MODEL START
// SHADOW REAPER (ETERNAL): death's own hunting beast. A long, lean panther of living shadow stalking low on four
// legs, wearing a bleached horned SKULL as a mask, its sockets burning with icy spectral-blue cat eyes and its
// jaws open on long fangs. From its shoulder blades rise two great REAPER SCYTHES of bone and black steel, curving
// up and forward over its head, their edges glowing. Its ribs show through the shadow over a burning soul core, a
// ragged mane of shadow flame runs down its spine, broken soul chains hang from its collar, its long tail ends in
// a third scythe blade, and a spectral HOURGLASS floats above its back, counting down.
const SH = S(0x15131c), SH2 = S(0x0b0a10), SH3 = S(0x24202f), SH4 = S(0x2f2a3f);
const BONE = S(0xd6d0c0), BONE2 = S(0xa49c88), BLADE = S(0x2f3440), BLADE2 = S(0x4a5060), CLAW = S(0x0a0a0e), DARK = P(0x020206);
const GB = G(0x5ac8ff), GB2 = G(0xe0f4ff), GV = G(0x3a6bff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
// a crescent scythe blade in a frame's local XY plane (edge on the inner curve), glowing edge
const crescent = (g, R, w, ang) => {
  const sh = new T.Shape();
  sh.absarc(0, 0, R, 0, ang, false);
  sh.absarc(w * 0.6, -w * 0.25, R - w, ang - 0.12, 0.05, true);
  put(g, new T.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false, curveSegments: 9 }), BLADE, [0, 0, -0.08]);
  const ed = new T.Shape();
  ed.absarc(w * 0.6, -w * 0.25, R - w + 0.12, 0.08, ang - 0.14, false);
  ed.absarc(w * 0.6, -w * 0.25, R - w, ang - 0.14, 0.08, true);
  put(g, new T.ExtrudeGeometry(ed, { depth: 0.2, bevelEnabled: false, curveSegments: 9 }), GB, [0, 0, -0.1]);
};
// a ragged shadow flame: a dark spike with a glowing blue tip
const shadowFlame = (parent, at, dir, len, rad) => {
  const d = V(...dir).normalize();
  spike(parent, at, dir, len, rad, SH3, 4);
  spike(parent, add(at, [d.x, d.y, d.z], len * 0.62), dir, len * 0.45, rad * 0.45, GV, 4);
};

// ================= BODY: long, lean, low-slung =================
put(root, blob(1.25, 1.2, 1.4, 2), SH, [0, 3.0, -1.15]); // deep chest
put(root, blob(0.95, 0.85, 1.25, 1), SH2, [0, 2.95, 0.55]); // narrow waist
put(root, blob(1.1, 1.05, 1.0, 1), SH, [0, 3.15, 1.75]); // haunches
// the exposed ribcage over a burning soul core
put(root, ball(0.55, 1), GB, [0, 2.7, -0.4]);
put(root, ball(0.3, 1), GB2, [0, 2.6, -0.85]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const z = -1.0 + k * 0.42, h = 1.0 - k * 0.08;
    chain(root, curvePts([[0, 3.85 - k * 0.04, z], [sd * 0.85, 3.55, z + 0.05], [sd * 1.05, 2.9, z + 0.1], [sd * 0.8, 2.25 + (1 - h), z + 0.12]], 4), 0.09, 0.06, BONE, 4);
  }
});
put(root, box(0.2, 0.18, 1.6), BONE2, [0, 2.0, -0.6]); // sternum
// the spine: bone vertebrae + a ragged mane of shadow flame
for (let k = 0; k < 9; k++) {
  const z = -2.1 + k * 0.52, y = 4.0 - Math.sin(k / 8 * Math.PI) * 0.2 - (k > 6 ? (k - 6) * 0.12 : 0);
  put(root, blob(0.22, 0.18, 0.2, 0), BONE, [0, y, z]);
  shadowFlame(root, [0, y + 0.05, z], [0, 1, 0.65], 1.0 - Math.abs(k - 2) * 0.07, 0.2);
  [-1, 1].forEach((sd) => { if (k % 2 === 0) shadowFlame(root, [sd * 0.35, y - 0.1, z], [sd * 0.6, 0.8, 0.7], 0.7, 0.15); });
}
// collar of black iron + broken soul chains
put(root, new T.TorusGeometry(0.95, 0.12, 4, 14), BLADE, [0, 3.45, -2.05], [Math.PI / 2 - 0.5, 0, 0]);
[-1, 1].forEach((sd) => {
  [[1.0, 3.0, -2.1], [1.15, 2.6, -2.0], [1.2, 2.2, -1.85]].forEach((p, k) => put(root, new T.TorusGeometry(0.16, 0.05, 4, 8), k === 2 ? GB : BLADE2, [sd * p[0], p[1], p[2]], [0, k % 2 ? Math.PI / 2 : 0, 0]));
});

// ================= HEAD: low + forward, a horned skull mask, burning eyes, open jaws =================
const HC = [0, 3.45, -3.05];
const head = joint('Head', [0, 3.6, -2.15], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.0 });
put(head, blob(0.9, 0.8, 1.0, 1), SH, add(HC, [0, 0, 0.3])); // the shadow head behind the mask
put(head, blob(0.85, 0.72, 0.62, 1), BONE, add(HC, [0, 0.15, -0.35])); // skull cranium
put(head, box(1.35, 0.25, 0.5), BONE2, add(HC, [0, 0.42, -0.72]), [0.25, 0, 0]); // heavy brow
const wedge = (sx, sy, sz, fx, fy) => {
  const g = box(sx, sy, sz), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) if (a.getZ(i) < 0) { a.setX(i, a.getX(i) * fx); a.setY(i, a.getY(i) * fy); }
  g.computeVertexNormals();
  return g;
};
put(head, wedge(0.95, 0.5, 1.2, 0.62, 0.7), BONE, add(HC, [0, -0.2, -1.05]), [0.08, 0, 0]); // skull muzzle
put(head, wedge(0.5, 0.14, 1.0, 0.6, 1), BONE2, add(HC, [0, 0.07, -1.0]), [0.12, 0, 0]); // nasal ridge
[-1, 1].forEach((sd) => put(head, box(0.1, 0.24, 0.12), DARK, add(HC, [sd * 0.09, -0.08, -1.66]), [0, 0, sd * 0.45])); // nasal slits
for (let k = -2; k <= 2; k++) spike(head, add(HC, [k * 0.12, -0.42, -1.55 + Math.abs(k) * 0.08]), [0, -1, 0], 0.18, 0.04, BONE, 3); // skull teeth
[-1, 1].forEach((sd) => {
  put(head, box(0.5, 0.36, 0.3), DARK, add(HC, [sd * 0.38, 0.18, -0.85]), [0, sd * 0.3, sd * -0.25]); // sockets
  styledEye('cat', head, add(HC, [sd * 0.38, 0.18, -0.98]), [sd * 0.3, 0.05, -1], 0.24, 0x5ac8ff, BONE2);
  put(head, box(0.12, 0.45, 0.4), BONE2, add(HC, [sd * 0.72, -0.25, -0.7]), [0, sd * 0.3, 0]); // cheekbones
  // horns: curling back + out from the skull
  const hp = curvePts([add(HC, [sd * 0.5, 0.55, -0.4]), add(HC, [sd * 1.0, 1.05, 0.0]), add(HC, [sd * 1.35, 1.05, 0.75]), add(HC, [sd * 1.25, 0.55, 1.15])], 6);
  chain(head, hp, 0.2, 0.05, BONE2, 5);
  put(head, new T.TorusGeometry(0.15, 0.035, 3, 8), GB, hp[2], [0, sd * 0.5, 0]);
  // ears: torn shadow points behind the horns
  spike(head, add(HC, [sd * 0.55, 0.6, 0.35]), [sd * 0.4, 1, 0.4], 0.75, 0.22, SH3, 4);
});
// the jaw: hanging open, a glow in the throat, long fangs top + bottom
put(head, box(0.85, 0.2, 1.1), BONE2, add(HC, [0, -0.7, -0.95]), [-0.45, 0, 0]);
put(head, box(0.65, 0.06, 0.95), GB, add(HC, [0, -0.6, -0.9]), [-0.45, 0, 0]);
put(head, blob(0.35, 0.25, 0.25, 1), GB2, add(HC, [0, -0.35, -0.5]));
[-1, 1].forEach((sd) => {
  spike(head, add(HC, [sd * 0.32, -0.42, -1.5]), [0, -1, -0.15], 0.6, 0.08, BONE, 4);
  spike(head, add(HC, [sd * 0.2, -0.42, -1.65]), [0, -1, -0.1], 0.3, 0.05, BONE, 3);
  spike(head, add(HC, [sd * 0.3, -1.05, -1.38]), [0, 1, -0.5], 0.45, 0.07, BONE, 4);
});
// a third eye of blue fire in the skull's brow
put(head, new T.OctahedronGeometry(0.15, 0), GB2, add(HC, [0, 0.5, -0.98])).scale.set(0.7, 1.4, 0.6);

// the head is built at 1.25x round its centre: a big boss skull
const HCL = V(...HC).sub(head.position);
head.children.forEach((c) => { c.position.sub(HCL).multiplyScalar(1.25).add(HCL); c.scale.multiplyScalar(1.25); });
// ================= SHOULDER SCYTHES: bone arms rising, black-steel crescents curving forward =================
const BTIP = {};
[-1, 1].forEach((sd) => {
  const J = [sd * 0.85, 3.9, -1.0];
  const sc = joint(sd < 0 ? 'ScytheN' : 'ScytheP', J, { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 0.9, phase: sd > 0 ? 0 : Math.PI });
  const AP = curvePts([J, [sd * 1.35, 4.9, -0.55], [sd * 1.6, 6.0, -0.65], [sd * 1.55, 6.75, -1.2]], 6);
  chain(sc, AP, 0.28, 0.16, BONE2, 6);
  for (let i = 1; i < AP.length - 1; i += 2) put(sc, new T.TorusGeometry(0.24, 0.05, 3, 8), i === 3 ? GB : BLADE, AP[i], [Math.PI / 2, 0, 0]);
  put(sc, blob(0.45, 0.35, 0.5, 1), SH4, J); // shoulder blade knot
  spike(sc, add(AP[3], [sd * 0.15, 0, 0]), [sd * 0.8, 0.3, 0.6], 0.55, 0.1, BONE, 4);
  const TOP = AP[AP.length - 1];
  put(sc, blob(0.24, 0.24, 0.24, 0), BLADE2, TOP);
  // the blade: a crescent sweeping forward + down from the top of the shaft
  const bf = frame(sc, TOP, [0, Math.PI / 2, 0]); // local X = world -Z (forward), local Y = up
  const bg = frame(bf, [0, 0, 0]);
  bg.position.set(0.4, -2.16, 0); // arc centre: the blade's back end sits on the shaft top
  crescent(bg, 2.2, 0.55, 1.75);
  BTIP[sd] = add(TOP, [0, -2.16, -2.6]);
});

// ================= LEGS: long, lean, bone greaves, black hooked claws =================
const paw = (L, P, sd) => {
  put(L, blob(0.42, 0.26, 0.55, 1), SH, P);
  for (let k = -1; k <= 1; k++) spike(L, add(P, [k * 0.22, 0.02, -0.42]), [k * 0.2, -0.45, -1], 0.42, 0.09, CLAW, 4);
  spike(L, add(P, [sd * 0.4, 0.12, -0.1]), [sd * 0.6, -0.3, -0.6], 0.3, 0.07, CLAW, 4); // dew claw
};
[-1, 1].forEach((sd) => {
  // front: straight + strong
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.9, 3.0, -1.35], { type: 'leg', phase: sd });
  put(F, blob(0.55, 0.85, 0.65, 1), SH, [sd * 0.95, 2.75, -1.35]);
  limb(F, [sd * 1.0, 2.3, -1.4], [sd * 1.1, 1.15, -1.55], 0.42, 0.3, SH, 7);
  limb(F, [sd * 1.1, 1.15, -1.55], [sd * 1.12, 0.35, -1.6], 0.3, 0.26, SH2, 6);
  put(F, box(0.38, 0.95, 0.3), BONE2, [sd * 1.1, 1.1, -1.85], [0.12, 0, 0]); // bone greave
  put(F, box(0.08, 0.7, 0.1), GB, [sd * 1.1, 1.1, -2.02], [0.12, 0, 0]);
  spike(F, [sd * 1.15, 1.75, -1.6], [sd * 0.4, 0.3, 1], 0.4, 0.09, BONE, 4); // elbow spur
  paw(F, [sd * 1.12, 0.26, -1.75], sd);
  // back: digitigrade
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.9, 3.1, 1.8], { type: 'leg', phase: -sd });
  put(B, blob(0.62, 0.95, 0.85, 1), SH, [sd * 0.95, 2.85, 1.75]);
  limb(B, [sd * 1.0, 2.4, 1.65], [sd * 1.08, 1.6, 1.2], 0.45, 0.32, SH, 7);
  limb(B, [sd * 1.08, 1.6, 1.2], [sd * 1.12, 0.95, 2.25], 0.3, 0.24, SH2, 6);
  limb(B, [sd * 1.12, 0.95, 2.25], [sd * 1.12, 0.35, 1.95], 0.24, 0.24, SH2, 6);
  put(B, box(0.32, 0.25, 0.7), BONE2, [sd * 1.12, 1.0, 2.45], [-0.6, 0, 0]);
  spike(B, [sd * 1.12, 1.0, 2.45], [0, 0.3, 1], 0.45, 0.09, BONE, 4); // hock spike
  put(B, ball(0.09, 0), GB, [sd * 1.25, 1.6, 1.2]);
  paw(B, [sd * 1.12, 0.26, 1.75], sd);
});

// ================= TAIL: long and lashing, a third scythe at the end =================
const tail = joint('Tail', [0, 3.35, 2.55], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 1.5 });
const TP = curvePts([[0, 3.35, 2.55], [0, 3.9, 3.6], [0.3, 4.9, 4.3], [0.2, 5.8, 4.4], [-0.1, 6.3, 3.9]], 10);
chain(tail, TP, 0.3, 0.1, SH, 6);
for (let i = 1; i < TP.length - 1; i += 2) shadowFlame(tail, TP[i], [0, 0.3, 1], 0.55, 0.12);
const TT = TP[TP.length - 1];
put(tail, blob(0.18, 0.18, 0.18, 0), BONE2, TT);
const tb = frame(tail, TT, [0, -Math.PI / 2, 0]); // local X = world +Z (back)
const tb2 = frame(tb, [0, 0, 0]);
tb2.position.set(0.23, -1.27, 0);
crescent(tb2, 1.3, 0.4, 1.6);

// ================= THE HOURGLASS: floating over its back, spectral sand running =================
const HG = [0, 6.1, 0.9];
const hg = joint('Hourglass', HG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.6 });
put(hg, new T.CylinderGeometry(0.8, 0.8, 0.16, 6), BLADE, add(HG, [0, 0.95, 0]));
put(hg, new T.CylinderGeometry(0.8, 0.8, 0.16, 6), BLADE, add(HG, [0, -0.95, 0]));
put(hg, new T.CylinderGeometry(0.62, 0.62, 0.06, 6), GB, add(HG, [0, 1.05, 0]));
put(hg, new T.CylinderGeometry(0.62, 0.62, 0.06, 6), GB, add(HG, [0, -1.05, 0]));
put(hg, new T.CylinderGeometry(0.08, 0.55, 0.85, 6), S(0x3a5a7a), add(HG, [0, 0.45, 0])); // top bulb (glass)
put(hg, new T.CylinderGeometry(0.55, 0.08, 0.85, 6), S(0x3a5a7a), add(HG, [0, -0.45, 0])); // bottom bulb
put(hg, new T.CylinderGeometry(0.06, 0.34, 0.4, 6), GB2, add(HG, [0, 0.25, 0])); // sand above
put(hg, new T.CylinderGeometry(0.46, 0.3, 0.32, 6), GB2, add(HG, [0, -0.7, 0])); // sand below
limb(hg, add(HG, [0, 0.05, 0]), add(HG, [0, -0.55, 0]), 0.03, 0.03, GB2, 3);
for (let k = 0; k < 3; k++) { // bone pillars + skull finials
  const a = (k / 3) * Math.PI * 2;
  const x = Math.cos(a) * 0.68, z = Math.sin(a) * 0.68;
  limb(hg, add(HG, [x, -0.9, z]), add(HG, [x, 0.9, z]), 0.07, 0.07, BONE2, 4);
  spike(hg, add(HG, [x, 1.0, z]), [x, 1, z], 0.35, 0.07, BONE, 4);
}

// ================= VFX (6) =================
fx('Head', add(HC, [0, 0.25, -1.25]), 'flame', { color: 0x5ac8ff, color2: 0xe0f4ff, rate: 14, size: [0.35, 0.05], spread: 25, accel: [0, 1.4, 0.4], light: 6 });
fx('body', [0, 3.2, 0.3], 'smoke', { color: 0x1a1830, color2: 0x05050a, rate: 6, size: [0.6, 1.8], onPart: true });
fx('body', [0, 3.0, 0.3], 'aura', { onPart: true, color: 0x3a8aff, color2: 0x04081a, rate: 4, size: [1.4, 2.2] });
fx('ScytheN', BTIP[-1], 'souls', { color: 0x5ac8ff, color2: 0x2a3aff, rate: 8, light: 4 });
fx('ScytheP', BTIP[1], 'souls', { color: 0x5ac8ff, color2: 0x2a3aff, rate: 8 });
fx('Hourglass', HG, 'glitter', { color: 0xe0f4ff, color2: 0x5ac8ff, rate: 10, light: 5 });

// ================= ITS OWN TRICKS =================
act('Reap', 1.8, [
  { p: 'ScytheN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ScytheP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ScytheN', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'ScytheP', k: 'rot', ax: [1, 0, 0], a: -1.0, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.7, t1: 1.6 },
]);
act('Shadow Pounce', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.35, t1: 1.4 },
  { p: 'ScytheN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.6 },
  { p: 'ScytheP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.6 },
]);
act('Soul Howl', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.08, c: 'wave', f: 9, t0: 0.4, t1: 2.3 },
  { p: 'ScytheN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'ScytheP', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 3, t0: 0.2, t1: 2.4 },
  { p: 'Hourglass', k: 'lift', a: 1.0, c: 'hold', t0: 0, t1: 2.6 },
]);
act('Time Stop', 2.6, [
  { p: 'Hourglass', k: 'rot', ax: [1, 0, 0], a: Math.PI, c: 'ramp', t0: 0, t1: 1.2 },
  { p: 'Hourglass', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'ScytheN', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'ScytheP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.03, c: 'wave', f: 14, t0: 1.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0.2, t1: 2.4 },
]);
// ==== MODEL END
