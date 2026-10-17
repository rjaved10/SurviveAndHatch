// META {"name":"Sludge Serpent","rarity":"Eternal","egg":"Wasteland","anim":"Cobra","accent":"#b6ff2a","bg":"#0e0a12","cam":[0,5.6,24],"look":[0,4.2,0]}
// ==== MODEL START
// SLUDGE SERPENT (ETERNAL): the toxic god-cobra of the wasteland, risen from its own bubbling pool of sludge.
// An oily purple-black serpent in two massive coils, wrapped in rusted iron bands, acid dripping off it in
// glowing lime runs. Its HUGE HOOD is ribbed with rusted pipes and painted with three burning false-eyes per side;
// its flat viper head is crowned with rusted rebar spikes, glares with acid reptile eyes and gapes on two giant
// dripping fangs and a glowing throat, a violet forked tongue lashing out. Two smaller SLUDGE SPAWN serpents rise
// hissing from the pool at its sides, and toxic bubbles + rusted shrapnel orbit it.
const SL = S(0x2a1d36), SL2 = S(0x1a1222), SL3 = S(0x3d2a52), OCH = S(0x6b5a2a), OCH2 = S(0x4e4220);
const RUST = S(0x7a3a1c), RUST2 = S(0x4e2410), IRON = S(0x3a3d42), FANG = S(0xd8d2b8), DARK = P(0x050307);
const GL = G(0xb6ff2a), GL2 = G(0xeaffb0), GV = G(0xd65cff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// an acid drip: a glowing run down a surface + a hanging droplet
const drip = (parent, at, len) => {
  limb(parent, at, add(at, [0, -len, 0]), 0.07, 0.05, GL, 4);
  put(parent, blob(0.11, 0.16, 0.11, 0), GL, add(at, [0, -len - 0.08, 0]));
};
// a serpent tube through points with a rusted band every few knuckles
const serpent = (parent, pts, r1, r2, mat, bandEvery) => {
  chain(parent, pts, r1, r2, mat, 8);
  if (!bandEvery) return;
  for (let i = 1; i < pts.length - 1; i += bandEvery) {
    const r = r1 + (r2 - r1) * (i / (pts.length - 1));
    const m = put(parent, new T.TorusGeometry(r * 1.02, 0.09, 4, 12), RUST, pts[i]);
    const d = V(pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], pts[i + 1][2] - pts[i - 1][2]).normalize();
    m.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
};

// ================= THE SLUDGE POOL =================
put(root, blob(3.6, 0.22, 3.3, 1), SL2, [0, 0.22, 0.3]);
put(root, blob(3.0, 0.08, 2.7, 1), GL, [0, 0.36, 0.3]); // the glowing sludge surface
[[2.4, 0.06], [3.3, 0.05]].forEach(([R, th]) => put(root, new T.TorusGeometry(R, th, 3, 26), GV, [0, 0.42, 0.3], [Math.PI / 2, 0, 0]));
[[1.9, 0.2, -2.3, 0.3], [-2.3, 0.2, -1.7, 0.24], [2.7, 0.2, 1.6, 0.34], [-2.6, 0.2, 2.1, 0.28], [0.4, 0.2, 3.0, 0.22]].forEach(([x, y, z, r]) => {
  put(root, ball(r, 1), GL2, [x, 0.4, z]); // bursting bubbles
  put(root, new T.TorusGeometry(r * 1.3, 0.05, 3, 10), GL, [x, 0.42, z], [Math.PI / 2, 0, 0]);
});

// ================= THE COILS: two great rings, rusted bands, spines, acid runs =================
const ring1 = new T.TorusGeometry(2.0, 0.8, 8, 30); ring1.rotateX(Math.PI / 2); ring1.scale(1, 0.85, 1);
put(root, ring1, SL, [0, 0.9, 0.35]);
const ring2 = new T.TorusGeometry(1.35, 0.68, 8, 26); ring2.rotateX(Math.PI / 2); ring2.scale(1, 0.85, 1);
put(root, ring2, SL3, [0, 2.05, 0.35]);
[[2.0, 0.9, 0.8, 12], [1.35, 2.05, 0.68, 9]].forEach(([R, y, r, n], j) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + j * 0.3;
    const c = [Math.cos(a) * R, y, 0.35 + Math.sin(a) * R];
    if (k % 3 === 0) { // a rusted iron band round the coil
      const b = put(root, new T.TorusGeometry(r * 0.98, 0.1, 4, 12), k % 2 ? RUST : RUST2, c);
      b.quaternion.setFromUnitVectors(V(0, 0, 1), V(-Math.sin(a), 0, Math.cos(a)));
      spike(root, add(c, [0, r * 0.8, 0]), [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3], 0.55, 0.13, RUST2, 4);
    } else {
      spike(root, add(c, [0, r * 0.82, 0]), [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], 0.42, 0.13, SL2, 4);
    }
    if (k % 2 === 1) drip(root, add(c, [Math.cos(a) * r * 0.85, 0.15, Math.sin(a) * r * 0.85]), 0.45);
    if (k % 2 === 0) put(root, flat(0.22, 0.07, 0.3, 1), OCH2, add(c, [Math.cos(a) * r * 0.6, r * 0.55, Math.sin(a) * r * 0.6]), [0, -a, -0.6]);
  }
});
// ================= NECK: rising high, ochre belly plates =================
const NK = curvePts([[0, 2.5, 0.35], [0, 3.8, 0.3], [0, 5.0, 0.0], [0, 6.0, -0.55]], 8);
serpent(root, NK, 0.78, 0.6, SL, 3);
for (let i = 1; i < NK.length - 1; i++) put(root, flat(0.5, 0.15, 0.24, 1), i % 2 ? OCH : OCH2, add(NK[i], [0, 0, -0.62 + i * 0.015]), [0.25 - i * 0.05, 0, 0]);
// the back of the neck: rusted pipe vertebrae
for (let i = 1; i < NK.length; i++) spike(root, add(NK[i], [0, 0.1, 0.6]), [0, 0.4, 1], 0.5, 0.12, RUST, 4);

// ================= THE HOOD: two huge halves, rusted pipe ribs, three burning false-eyes per side =================
[-1, 1].forEach((sd) => {
  const h = joint(sd < 0 ? 'HoodN' : 'HoodP', [sd * 0.2, 5.3, -0.2], { type: 'move', axis: [0, 1, 0], amp: 0.05, speed: 1.2, phase: sd });
  put(h, blob(1.35, 2.65, 0.32, 2), SL2, [sd * 0.85, 5.2, -0.05], [0, 0, sd * 0.12]);
  put(h, blob(1.18, 2.4, 0.24, 1), SL3, [sd * 0.8, 5.2, -0.25], [0, 0, sd * 0.12]);
  // false eyes on the front: rusted ring, glowing iris, black slit
  [[1.05, 5.75, 0.5], [0.9, 4.15, 0.36]].forEach(([x, y, r]) => {
    put(h, new T.TorusGeometry(r, 0.09, 4, 12), RUST, [sd * x, y, -0.48]);
    put(h, blob(r * 0.85, r * 0.85, 0.08, 1), GL, [sd * x, y, -0.46]);
    put(h, box(r * 0.25, r * 1.3, 0.08), DARK, [sd * x, y, -0.52]);
  });
  limb(h, [sd * 0.45, 7.3, -0.4], [sd * 1.5, 5.6, -0.4], 0.05, 0.05, GV, 4); // violet seams down the hood
  limb(h, [sd * 1.5, 5.6, -0.4], [sd * 0.75, 2.85, -0.4], 0.05, 0.05, GV, 4);
  // rusted pipe ribs radiating on the back, oozing at their ends
  for (let k = 0; k < 6; k++) {
    const a = -1.25 + k * 0.5;
    const e = [sd * (0.85 + Math.cos(a) * 1.25), 5.2 + Math.sin(a) * 2.45, 0.15];
    limb(h, [sd * 0.4, 5.3, 0.2], e, 0.13, 0.1, k % 2 ? RUST : IRON, 5);
    put(h, ball(0.14, 0), RUST2, e);
    spike(h, e, [e[0] - sd * 0.4, e[1] - 5.3, 0.2], 0.55, 0.11, RUST2, 4);
    if (k < 3) drip(h, add(e, [0, -0.1, -0.1]), 0.4);
  }
});

// ================= HEAD: flat viper skull, rebar crown, gaping jaws, giant dripping fangs =================
const HC = [0, 6.75, -1.55];
const head = joint('Head', [0, 6.2, -0.75], { type: 'move', axis: [0, 0, 1], amp: 0.05, speed: 1.1 });
put(head, blob(1.25, 0.72, 1.35, 1), SL, HC);
put(head, blob(1.05, 0.4, 1.2, 1), SL3, add(HC, [0, 0.42, -0.15])); // flat top
put(head, blob(0.85, 0.42, 0.85, 1), SL, add(HC, [0, 0.05, -1.25])); // snout
put(head, box(1.55, 0.22, 0.45), SL2, add(HC, [0, 0.62, -0.65]), [0.15, 0, 0]); // brow bar
[-1, 1].forEach((sd) => {
  styledEye('reptile', head, add(HC, [sd * 0.78, 0.3, -0.75]), [sd * 0.6, 0.15, -0.8], 0.3, 0xb6ff2a, SL2);
  [0, 1].forEach((k) => put(head, ball(0.08, 0), GL, add(HC, [sd * (0.5 - k * 0.2), 0.6, -1.05 - k * 0.2]))); // small extra eyes
  put(head, box(0.08, 0.05, 0.22), DARK, add(HC, [sd * 0.22, 0.32, -2.05])); // nostrils
  // the rebar crown: rusted rods jutting back from the skull
  for (let k = 0; k < 3; k++) {
    const b = add(HC, [sd * (0.35 + k * 0.3), 0.6 - k * 0.05, -0.2 + k * 0.35]);
    limb(head, b, add(b, [sd * (0.3 + k * 0.15), 0.85 - k * 0.15, 0.7]), 0.08, 0.06, k % 2 ? RUST2 : RUST, 4);
    spike(head, add(b, [sd * (0.3 + k * 0.15), 0.85 - k * 0.15, 0.7]), [sd * 0.3, 0.6, 0.7], 0.3, 0.07, IRON, 4);
  }
  // the scaled cheek plates
  put(head, flat(0.4, 0.3, 0.55, 1), SL3, add(HC, [sd * 1.05, -0.15, -0.1]), [0, sd * 0.3, 0]);
});
// the open jaw + throat
const JW = add(HC, [0, -0.55, -0.85]);
put(head, box(1.3, 0.25, 1.6), SL2, add(JW, [0, -0.25, -0.25]), [-0.45, 0, 0]);
put(head, box(1.0, 0.07, 1.4), GL, add(JW, [0, -0.1, -0.25]), [-0.45, 0, 0]);
put(head, blob(0.5, 0.35, 0.4, 1), GL, add(HC, [0, -0.35, -0.55]));
put(head, blob(0.25, 0.18, 0.2, 1), GL2, add(HC, [0, -0.35, -0.75]));
[-1, 1].forEach((sd) => {
  // two giant hinged fangs, glowing venom grooves, a droplet at each tip
  const fb = add(HC, [sd * 0.5, -0.25, -1.75]);
  spike(head, fb, [sd * 0.05, -1, -0.25], 1.15, 0.16, FANG, 5);
  limb(head, add(fb, [0, -0.1, -0.12]), add(fb, [0, -0.85, -0.32]), 0.04, 0.03, GL, 3);
  put(head, blob(0.09, 0.14, 0.09, 0), GL, add(fb, [sd * 0.05, -1.2, -0.3]));
  for (let k = 0; k < 4; k++) spike(head, add(HC, [sd * (0.5 - k * 0.02), -0.25, -1.4 + k * 0.28]), [0, -1, 0], 0.22, 0.05, FANG, 3);
  spike(head, add(JW, [sd * 0.45, -0.2, -0.7]), [0, 1, -0.4], 0.35, 0.07, FANG, 4);
});
// the head is built at 1.3x scale round its centre (a boss skull)
const HCL = V(...HC).sub(head.position);
head.children.forEach((c) => { c.position.sub(HCL).multiplyScalar(1.3).add(HCL); c.scale.multiplyScalar(1.3); });
// ================= FORKED TONGUE =================
const tongue = joint('Tongue', add(HC, [0, -0.4, -1.4]), { type: 'move', axis: [1, 0, 0], amp: 0.15, speed: 5 });
const TG = curvePts([add(HC, [0, -0.4, -1.3]), add(HC, [0, -0.55, -2.1]), add(HC, [0, -0.45, -2.75])], 4);
chain(tongue, TG, 0.09, 0.06, GV, 5);
[-1, 1].forEach((sd) => spike(tongue, TG[TG.length - 1], [sd * 0.45, 0.1, -1], 0.5, 0.05, GV, 4));
const HCT = V(...HC).sub(tongue.position);
tongue.children.forEach((c) => { c.position.sub(HCT).multiplyScalar(1.3).add(HCT); c.scale.multiplyScalar(1.3); });

// ================= THE SLUDGE SPAWN: two smaller serpents rising from the pool =================
const SPAWNJ = {};
[-1, 1].forEach((sd) => {
  const base = [sd * 2.75, 0.3, -1.25];
  const sp = joint(sd < 0 ? 'SpawnN' : 'SpawnP', base, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.6, phase: sd > 0 ? 0 : Math.PI });
  const P = curvePts([base, [sd * 3.05, 1.5, -1.35], [sd * 2.85, 2.6, -1.75], [sd * 2.6, 3.25, -2.3]], 7);
  serpent(sp, P, 0.48, 0.32, SL, 3);
  for (let i = 1; i < P.length - 1; i += 2) drip(sp, add(P[i], [sd * 0.38, 0, -0.1]), 0.3);
  const H = add(P[P.length - 1], [0, 0.1, -0.35]);
  put(sp, blob(0.5, 0.36, 0.62, 1), SL3, H);
  put(sp, box(0.65, 0.12, 0.6), SL2, add(H, [0, -0.32, -0.25]), [-0.45, 0, 0]); // open jaw
  put(sp, box(0.5, 0.05, 0.5), GL, add(H, [0, -0.25, -0.25]), [-0.45, 0, 0]);
  [-1, 1].forEach((s2) => {
    put(sp, box(0.18, 0.07, 0.06), GL, add(H, [s2 * 0.24, 0.12, -0.55]), [0, 0, -s2 * 0.35]); // slit eyes
    spike(sp, add(H, [s2 * 0.2, -0.15, -0.55]), [0, -1, -0.2], 0.32, 0.06, FANG, 4);
    spike(sp, add(H, [s2 * 0.25, 0.3, 0]), [s2 * 0.3, 0.5, 1], 0.4, 0.07, RUST, 4);
  });
  SPAWNJ[sd] = add(H, [0, -0.5, -0.55]);
});

// ================= TAIL: out the back of the coils, a rusted spiked club =================
const tail = joint('Tail', [1.3, 0.75, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const TP = curvePts([[1.3, 0.75, 2.2], [2.0, 0.85, 3.1], [1.6, 1.25, 4.0], [0.7, 1.75, 4.35]], 7);
serpent(tail, TP, 0.5, 0.28, SL, 3);
const TC = TP[TP.length - 1];
put(tail, new T.CylinderGeometry(0.42, 0.42, 0.6, 6), RUST, TC, [0, 0, Math.PI / 2]);
[[0, 1, 0], [0, -1, 0], [0, 0.6, 1], [0, -0.6, 1], [-1, 0.3, 0.3]].forEach((d) => spike(tail, add(TC, d, 0.35), d, 0.5, 0.13, IRON, 4));
put(tail, new T.TorusGeometry(0.43, 0.06, 4, 10), GL, TC, [0, Math.PI / 2, 0]);

// ================= ORBIT: toxic bubbles + rusted shrapnel =================
const OC = [0, 3.4, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.7 });
let BUB = null;
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 4.6 + (k % 2) * 0.35;
  const p = [Math.cos(a) * R, OC[1] + Math.sin(k * 2.1) * 0.8, OC[2] + Math.sin(a) * R];
  if (k === 3) BUB = p;
  if (k % 2) {
    put(orbit, ball(0.34, 1), GL, p);
    put(orbit, ball(0.16, 1), GL2, add(p, [0.12, 0.12, -0.12]));
  } else {
    put(orbit, box(0.55, 0.12, 0.3), RUST, p, [0.5 * k, a, 0.7]);
    spike(orbit, p, [Math.cos(a), 0.5, Math.sin(a)], 0.45, 0.1, RUST2, 4);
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
