// META {"name":"Sludge Serpent","rarity":"Eternal","egg":"Wasteland","anim":"Cobra","accent":"#b6ff2a","bg":"#0e0a12","cam":[11,8.0,-15],"look":[0,4.0,0]}
// ==== MODEL START
// SLUDGE SERPENT v3 (Eternal) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The toxic god-cobra of the wasteland,
// risen from its own bubbling pool of sludge (an octagon of block slabs with a glowing surface): an oily purple-black
// serpent in two great block coils wrapped in rusted iron bands with spines, ochre plates and glowing acid drips. Its
// neck rises in blocks to a HUGE stepped HOOD ribbed with rusted pipes and painted with burning false-eyes; a flat block
// viper head crowned with rusted rebar, glaring with acid reptile eyes under heavy lids, gaping on two giant dripping
// fangs and a glowing throat, a violet forked tongue lashing out. Two smaller SLUDGE SPAWN serpents rise hissing from
// the pool at its sides, a spiked rusted club ends its tail, and toxic bubbles + rusted shrapnel orbit it.
const SL = S(0x2a1d36), SL2 = S(0x1a1222), SL3 = S(0x3d2a52), OCH = S(0x6b5a2a), OCH2 = S(0x4e4220);
const RUST = S(0x7a3a1c), RUST2 = S(0x4e2410), IRON = S(0x3a3d42), FANG = S(0xd8d2b8), DARK = P(0x050307);
const GL = G(0xb6ff2a), GL2 = G(0xeaffb0), GV = G(0xd65cff);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: spines, fangs, rebar tips)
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
// a SEG: a block from a to b; a BAND: a thin square ring block across a->b at u
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const band = (parent, a, b, u, w, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, w, 0.16), mat, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// an acid drip: a glowing run + a hanging droplet block
const drip = (parent, at, len) => {
  put(parent, box(0.1, len, 0.1), GL, add(at, [0, -len / 2, 0]));
  put(parent, box(0.18, 0.22, 0.18), GL, add(at, [0, -len - 0.08, 0]));
};
// a serpent body of block segments through points (w1 -> w2) with knuckle blocks + rusted bands
const serpent = (parent, pts, w1, w2, mat, bandEvery) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const w = w1 + (w2 - w1) * (i / (pts.length - 1));
    seg(parent, pts[i], pts[i + 1], w, w, i % 2 ? SL3 : mat);
    if (bandEvery && i % bandEvery === 1) band(parent, pts[i], pts[i + 1], 0.5, w + 0.1, RUST);
  }
};
// ================= THE SLUDGE POOL =================
put(root, box(6.6, 0.36, 5.4), SL2, [0, 0.18, 0.3]);
put(root, box(5.4, 0.36, 6.6), SL2, [0, 0.18, 0.3]);
put(root, box(5.6, 0.08, 4.6), GL, [0, 0.38, 0.3]);
put(root, box(4.6, 0.08, 5.6), GL, [0, 0.38, 0.3]);
[[2.35, 0.08], [3.0, 0.06]].forEach(([R, th]) => [-1, 1].forEach((s) => {
  put(root, box(R * 2, 0.05, th), GV, [0, 0.43, 0.3 + s * R * 0.92]); // (thin lines laid on the surface, under the puddles + coils)
  put(root, box(th, 0.05, R * 1.84), GV, [s * R, 0.43, 0.3]);
}));
[[1.9, -2.3, 0.3], [-2.3, -1.7, 0.24], [2.6, 1.6, 0.34], [-2.5, 2.1, 0.28], [0.4, 3.0, 0.22]].forEach(([x, z, r]) => {
  put(root, box(r * 1.6, r * 1.4, r * 1.6), GL2, [x, 0.445 + r * 0.7, z], [0, 0.6, 0]); // bursting bubbles (sitting ON their puddle - was stuck through it)
  put(root, box(r * 2.6, 0.04, r * 2.6), GL, [x, 0.445, z], [0, 0.2, 0]);
});
// ================= THE COILS: two great rings of blocks, rusted bands, spines, ochre plates, acid drips =================
// (the coils rest ON the glowing pool surface - they were sunk straight through it - and every other block is a hair
// bigger so neighbours' tops / sides no longer fight in one plane)
[[2.0, 1.12, 1.5, 1.3, 16, SL], [1.35, 2.17, 1.3, 1.12, 12, SL3]].forEach(([R, y, w0, h0, n, mt], j) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + j * 0.3, c = [Math.cos(a) * R, y, 0.35 + Math.sin(a) * R];
    const L = 2 * Math.PI * R / n + 0.25, w = w0 + (k % 2) * 0.06, h = h0 + (k % 2) * 0.06;
    put(root, box(w, h, L), k % 2 ? mt : SL2, c, [0, -a, 0]);
    if (k % 3 === 0) {
      put(root, box(w + 0.12, h + 0.12, 0.2), k % 2 ? RUST : RUST2, c, [0, -a, 0]);
      spire(root, RUST2, add(c, [0, h / 2, 0]), 0.26, 0.6, [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3], 3);
    } else spire(root, SL2, add(c, [0, h / 2, 0]), 0.24, 0.45, [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], 3);
    if (k % 2 === 1) drip(root, add(c, [Math.cos(a) * (w / 2 + 0.03), 0.2, Math.sin(a) * (w / 2 + 0.03)]), 0.45);
    if (k % 2 === 0) put(root, box(0.42, 0.07, 0.5), OCH2, add(c, [Math.cos(a) * w * 0.3, h / 2 + 0.03, Math.sin(a) * w * 0.3]), [0, -a, 0]);
  }
});
// ================= NECK: rising high, ochre belly plates, rusted pipe vertebrae =================
const NK = [[0, 2.5, 0.35], [0, 3.8, 0.3], [0, 5.0, 0.0], [0, 6.0, -0.55]];
serpent(root, NK, 1.55, 1.25, SL, 1);
for (let i = 0; i < NK.length - 1; i++) {
  const m = add(NK[i], NK[i + 1]).map((v) => v / 2);
  seg(root, add(m, [0, -0.15, -0.68]), add(m, [0, 0.15, -0.72]), 0.85, 0.12, i % 2 ? OCH : OCH2);
}
for (let i = 1; i < NK.length; i++) spire(root, RUST, add(NK[i], [0, 0.1, 0.6]), 0.24, 0.55, [0, 0.4, 1], 3);
// ================= THE HOOD: two huge stepped halves, rusted pipe ribs, burning false-eyes =================
[-1, 1].forEach((sd) => {
  const h = joint(sd < 0 ? 'HoodN' : 'HoodP', [sd * 0.2, 5.3, -0.2], { type: 'move', axis: [0, 1, 0], amp: 0.05, speed: 1.2, phase: sd });
  for (let r = 0; r < 10; r++) {
    const y = 3.0 + r * 0.55, w = 0.4 + 1.95 * Math.sin(Math.PI * (r + 0.6) / 10.6);
    const x0 = 0.35 + (r % 2) * 0.03, dd = (r % 2) * 0.04; // (alternate rows a hair deeper: no fighting faces)
    put(h, box(w, 0.6, 0.5 + dd), r % 2 ? SL2 : SL, [sd * (x0 + w / 2), y, -0.05]);
    put(h, box(w - 0.25, 0.56, 0.1 + dd), SL3, [sd * (x0 + w / 2), y, -0.33]);
  }
  [[1.6, 5.9, 1.0], [1.3, 4.3, 0.72]].forEach(([x, y, s]) => {
    put(h, box(s, s, 0.08), RUST, [sd * x, y, -0.45]); // (false-eyes laid ON the violet seam - it ran through the frame)
    put(h, box(s * 0.78, s * 0.78, 0.08), GL, [sd * x, y, -0.48], [0, 0, Math.PI / 4]);
    put(h, box(s * 0.14, s * 0.85, 0.08), DARK, [sd * x, y, -0.52]);
  });
  seg(h, [sd * 0.5, 7.3, -0.42], [sd * 1.75, 5.6, -0.42], 0.08, 0.08, GV); // violet seams down the hood
  seg(h, [sd * 1.75, 5.6, -0.42], [sd * 0.75, 3.0, -0.42], 0.08, 0.08, GV);
  for (let k = 0; k < 6; k++) {
    const a = -1.25 + k * 0.5;
    const e = [sd * (0.85 + Math.cos(a) * 1.25), 5.2 + Math.sin(a) * 2.3, 0.25];
    seg(h, [sd * 0.45, 5.3, 0.25], e, 0.22, 0.22, k % 2 ? RUST : IRON);
    put(h, box(0.3, 0.3, 0.3), RUST2, e);
    spire(h, RUST2, e, 0.2, 0.55, [e[0] - sd * 0.4, e[1] - 5.3, 0.2], 3);
    if (k < 3) drip(h, add(e, [0, -0.15, -0.1]), 0.4);
  }
});
// ================= HEAD: flat viper skull, rebar crown, gaping jaws, giant dripping fangs =================
const HC = [0, 6.75, -1.55];
const head = joint('Head', [0, 6.2, -0.75], { type: 'move', axis: [0, 0, 1], amp: 0.05, speed: 1.1 });
put(head, box(2.4, 1.2, 2.5), SL, HC);
put(head, box(2.0, 0.4, 2.2), SL3, add(HC, [0, 0.7, -0.15])); // flat top
put(head, box(1.6, 0.8, 1.4), SL, add(HC, [0, 0.05, -1.45])); // snout
put(head, slope(1.6, 0.3, 0.9), SL3, add(HC, [0, 0.6, -1.5]));
put(head, box(2.6, 0.3, 0.5), SL2, add(HC, [0, 0.66, -1.0]), [0.15, 0, 0]); // brow bar
[-1, 1].forEach((sd) => {
  // acid reptile eyes: round glowing iris, vertical slit, heavy lid
  put(head, box(0.55, 0.48, 0.06), DARK, add(HC, [sd * 0.78, 0.25, -1.28]));
  put(head, box(0.42, 0.38, 0.07), GL, add(HC, [sd * 0.78, 0.24, -1.3]));
  put(head, box(0.08, 0.36, 0.07), DARK, add(HC, [sd * 0.78, 0.24, -1.33]));
  put(head, box(0.7, 0.22, 0.34), SL2, add(HC, [sd * 0.78, 0.52, -1.3]), [0, 0, sd * 0.3]);
  [0, 1].forEach((k) => put(head, box(0.14, 0.14, 0.14), GL, add(HC, [sd * (0.5 - k * 0.2), 0.92, -0.9 - k * 0.25]), [0, Math.PI / 4, 0]));
  put(head, box(0.1, 0.06, 0.22), DARK, add(HC, [sd * 0.25, 0.4, -2.12])); // nostrils
  for (let k = 0; k < 3; k++) { // the rebar crown
    const b = add(HC, [sd * (0.35 + k * 0.3), 0.85 - k * 0.05, -0.2 + k * 0.35]), e = add(b, [sd * (0.3 + k * 0.15), 0.85 - k * 0.15, 0.7]);
    seg(head, b, e, 0.14, 0.14, k % 2 ? RUST2 : RUST);
    spire(head, IRON, e, 0.14, 0.3, [sd * 0.3, 0.6, 0.7], 2);
  }
  put(head, box(0.4, 0.7, 1.1), SL3, add(HC, [sd * 1.2, -0.15, -0.1]), [0, sd * 0.3, 0]); // cheek plates
});
// the open jaw + throat
const JW = add(HC, [0, -0.55, -0.85]);
put(head, box(1.3, 0.25, 1.6), SL2, add(JW, [0, -0.25, -0.25]), [-0.45, 0, 0]);
put(head, box(1.0, 0.07, 1.4), GL, add(JW, [0, -0.1, -0.25]), [-0.45, 0, 0]);
put(head, box(0.9, 0.6, 0.7), GL, add(HC, [0, -0.4, -0.75]));
put(head, box(0.45, 0.3, 0.3), GL2, add(HC, [0, -0.4, -1.1]));
[-1, 1].forEach((sd) => {
  const fb = add(HC, [sd * 0.5, -0.3, -1.85]);
  spire(head, FANG, fb, 0.3, 1.15, [sd * 0.05, -1, -0.25], 4);
  seg(head, add(fb, [0, -0.1, -0.16]), add(fb, [0, -0.8, -0.34]), 0.06, 0.06, GL);
  put(head, box(0.16, 0.2, 0.16), GL, add(fb, [sd * 0.05, -1.2, -0.32]));
  for (let k = 0; k < 4; k++) spire(head, FANG, add(HC, [sd * (0.55 - k * 0.02), -0.33, -1.45 + k * 0.28]), 0.1, 0.22, [0, -1, 0], 2);
  spire(head, FANG, add(JW, [sd * 0.45, -0.2, -0.7]), 0.14, 0.35, [0, 1, -0.4], 2);
});
// the head is built at 1.3x scale round its centre (a boss skull)
const HCL = V(...HC).sub(head.position);
head.children.forEach((c) => { c.position.sub(HCL).multiplyScalar(1.3).add(HCL); c.scale.multiplyScalar(1.3); });
// ================= FORKED TONGUE =================
const tongue = joint('Tongue', add(HC, [0, -0.4, -1.4]), { type: 'move', axis: [1, 0, 0], amp: 0.15, speed: 5 });
const TG = [add(HC, [0, -0.4, -1.3]), add(HC, [0, -0.55, -2.1]), add(HC, [0, -0.45, -2.75])];
seg(tongue, TG[0], TG[1], 0.18, 0.1, GV);
seg(tongue, TG[1], TG[2], 0.14, 0.08, GV);
[-1, 1].forEach((sd) => spire(tongue, GV, TG[2], 0.1, 0.5, [sd * 0.45, 0.1, -1], 2));
const HCT = V(...HC).sub(tongue.position);
tongue.children.forEach((c) => { c.position.sub(HCT).multiplyScalar(1.3).add(HCT); c.scale.multiplyScalar(1.3); });
// ================= THE SLUDGE SPAWN: two smaller serpents rising from the pool =================
const SPAWNJ = {};
[-1, 1].forEach((sd) => {
  const base = [sd * 2.75, 0.3, -1.25];
  const sp = joint(sd < 0 ? 'SpawnN' : 'SpawnP', base, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.6, phase: sd > 0 ? 0 : Math.PI });
  const Pp = [base, [sd * 3.05, 1.5, -1.35], [sd * 2.85, 2.6, -1.75], [sd * 2.6, 3.25, -2.3]];
  serpent(sp, Pp, 0.9, 0.62, SL, 2);
  [1].forEach((i) => drip(sp, add(Pp[i], [sd * 0.44, 0, -0.1]), 0.3));
  const H = add(Pp[3], [0, 0.1, -0.35]);
  put(sp, box(1.0, 0.7, 1.2), SL3, H);
  put(sp, box(0.65, 0.12, 0.6), SL2, add(H, [0, -0.38, -0.3]), [-0.45, 0, 0]); // open jaw
  put(sp, box(0.5, 0.05, 0.5), GL, add(H, [0, -0.3, -0.3]), [-0.45, 0, 0]);
  [-1, 1].forEach((s2) => {
    put(sp, box(0.22, 0.08, 0.06), GL, add(H, [s2 * 0.26, 0.15, -0.62]), [0, 0, s2 * 0.35]); // slit eyes
    spire(sp, FANG, add(H, [s2 * 0.2, -0.3, -0.55]), 0.1, 0.32, [0, -1, -0.2], 2);
    spire(sp, RUST, add(H, [s2 * 0.25, 0.3, 0]), 0.14, 0.4, [s2 * 0.3, 0.5, 1], 2);
  });
  SPAWNJ[sd] = add(H, [0, -0.5, -0.55]);
});
// ================= TAIL: out the back of the coils, a rusted spiked club =================
const tail = joint('Tail', [1.3, 0.75, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const TP = [[1.3, 0.75, 2.2], [2.0, 0.85, 3.1], [1.6, 1.25, 4.0], [0.7, 1.75, 4.35]];
serpent(tail, TP, 1.0, 0.6, SL, 2);
const TC = TP[TP.length - 1];
put(tail, box(0.8, 0.8, 0.8), RUST, TC);
[[0, 1, 0], [0, -1, 0], [0, 0.6, 1], [0, -0.6, 1], [-1, 0.3, 0.3]].forEach((d) => spire(tail, IRON, add(TC, d, 0.35), 0.24, 0.5, d, 3));
put(tail, box(0.9, 0.9, 0.12), GL, TC, [0, Math.PI / 2, 0]);
// ================= ORBIT: toxic bubbles + rusted shrapnel =================
const OC = [0, 3.4, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.7 });
let BUB = null;
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 4.6 + (k % 2) * 0.35;
  const p = [Math.cos(a) * R, OC[1] + Math.sin(k * 2.1) * 0.8, OC[2] + Math.sin(a) * R];
  if (k === 3) BUB = p;
  if (k % 2) {
    put(orbit, box(0.6, 0.6, 0.6), GL, p, [0, a, 0.3]);
    put(orbit, box(0.3, 0.3, 0.3), GL2, add(p, [0.2, 0.2, -0.2]), DIA);
  } else {
    put(orbit, box(0.55, 0.12, 0.3), RUST, p, [0.5 * k, a, 0.7]);
    spire(orbit, RUST2, p, 0.18, 0.45, [Math.cos(a), 0.5, Math.sin(a)], 2);
  }
}
// ================= VFX (6) =================
fx('Head', add(HC, [0, -1.95, -2.4]), 'drip', { color: 0xb6ff2a, color2: 0x4a8a10, rate: 6, light: 6 });
fx('body', [0, 0.45, 0.3], 'bubbles', { onPart: true, color: 0xb6ff2a, color2: 0xeaffb0, rate: 10, size: [0.25, 0.35], light: 5 });
fx('body', [0, 0.5, 0.3], 'smoke', { color: 0x5a7a2a, color2: 0x2a1d36, rate: 5, size: [0.6, 2.0] });
fx('body', [0, 3.0, 0.3], 'aura', { onPart: true, color: 0xb63aff, color2: 0x12061a, rate: 4, size: [1.5, 2.4] });
fx('Orbit', BUB, 'glitter', { color: 0xb6ff2a, color2: 0xd65cff, rate: 10, light: 4 });
fx('SpawnP', SPAWNJ[1], 'drip', { color: 0xb6ff2a, color2: 0x4a8a10, rate: 4 });
// ================= ITS OWN TRICKS =================
act('Venom Strike', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 8, t0: 0.4, t1: 1.6 },
]);
act('Hood Flare', 2.6, [
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'HoodN', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'HoodP', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 0.8, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 7, t0: 0.4, t1: 2.3 },
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 9, t0: 0.3, t1: 2.4 },
]);
act('Sludge Surge', 2.4, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'SpawnN', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'bump', t0: 0.1, t1: 1.6 },
  { p: 'SpawnP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'bump', t0: 0.1, t1: 1.6 },
  { p: 'SpawnN', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.9, t1: 2.2 },
  { p: 'SpawnP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.9, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.2, t1: 2.2 },
]);
act('Toxic Coil', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
]);
// ==== MODEL END
