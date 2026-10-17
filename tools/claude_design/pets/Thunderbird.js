// META {"name":"Thunderbird","rarity":"Cosmic","egg":"Storm","anim":"Bird","accent":"#fff04a","bg":"#0a0a16","cam":[0,4.2,22],"look":[0,3.8,-0.4]}
// ==== MODEL START
// THUNDERBIRD (COSMIC): a hulking storm eagle MANTLING over its prey. A heavy, hunched charcoal body planted on
// huge iron-scaled talons, its giant broad wings arched up and forward like a cloak, the primaries hanging down
// to the ground in a curtain, every feather tipped with a crackling bolt. A massive hooked gunmetal beak gaping
// on a white-hot throat, FOUR narrow lightning eyes under heavy brows, and a mohawk crest of lightning-bolt plumes.
// Above its back floats a captive BALL OF LIGHTNING caged in two crossed spinning gyro rings, and jagged
// thunderbolt shards circle it on a wide orbit.
const CH = S(0x26252f), CH2 = S(0x18171f), CH3 = S(0x34333f), SL = S(0x3d3866), SL2 = S(0x524482);
const BEAK = S(0x464b5c), BEAK2 = S(0x2c3040), IRON = S(0x55524a), IRON2 = S(0x3a3832), TAL = S(0x101015), DARK = P(0x040406);
const BOLT = G(0xfff04a), HOT = G(0xfffbe0), VIO = G(0x9a5cff);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a broad feather: a flat blob from base along dir, flat face toward upv
const feather = (parent, base, dir, len, wid, mat, upv, thick) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, thick || 0.09, len / 2, 0), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = upv ? V(upv[0], upv[1], upv[2]).normalize() : V(0, 1, 0);
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a lightning zig-zag from a to b
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.6, mat, 4);
};
// a storm feather: dark broad feather, its tip a crackling bolt
const stormFeather = (parent, base, dir, len, wid, mat, upv, side) => {
  feather(parent, base, dir, len, wid, mat, upv);
  const d = nrm(dir);
  const tip = along(base, d, len * 1.02);
  zig(parent, along(base, d, len * 0.62), tip, 3, wid * 0.35, side, BOLT, 0.06);
  return tip;
};
// ---- BODY: a heavy hunched barrel, slate breast, glowing bolt rune on the chest
const BC = [0, 3.65, 0.3];
put(root, blob(1.55, 1.75, 1.6, 2), CH, BC, [-0.42, 0, 0]);
put(root, blob(1.2, 1.25, 0.9, 1), SL, [0, 3.45, -0.75], [-0.35, 0, 0]); // slate breast
for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) { // breast feathers, scaled like armour
  const p = [k * 0.42, 4.3 - r * 0.62, -1.45 + r * 0.05 + Math.abs(k) * 0.25];
  feather(root, p, [k * 0.1, -1, -0.3], 0.85, 0.28, (k + r) % 2 ? SL2 : SL, [0, 0.3, -1]);
}
zig(root, [0.05, 4.75, -1.55], [-0.05, 2.85, -1.65], 4, 0.22, [1, 0, 0], BOLT, 0.09);
put(root, blob(1.35, 0.95, 1.2, 1), CH3, [0, 5.05, -0.15]); // hunched shoulders
[-1, 1].forEach((sd) => { // flank feathers layered like shingles, so the body is not a bare ball
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const p = [sd * (1.45 - r * 0.05), 4.6 - r * 0.75, -0.6 + k * 0.6 + r * 0.15];
    feather(root, p, [sd * 0.25, -1, 0.35], 1.0, 0.32, (k + r) % 2 ? CH3 : CH2, [sd, 0.1, 0]);
  }
});
// hackles: a ruff of spiky dark feathers round the neck
for (let k = 0; k < 9; k++) {
  const a = -0.3 + (k / 8) * (Math.PI + 0.6);
  feather(root, [Math.cos(a) * 0.85, 5.35 + Math.sin(a) * 0.15, -0.6 + Math.sin(a) * 0.55], [Math.cos(a) * 0.55, 0.15, 0.85], 1.4, 0.22, k % 2 ? CH2 : CH3, [Math.cos(a), 1, 0]);
}
// ---- TAIL: a broad fan of storm feathers
const tail = joint('Tail', [0, 2.75, 1.65], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.1 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.32, -0.42, 1];
  stormFeather(tail, [k * 0.15, 2.8, 1.6], dir, 2.6 - Math.abs(k) * 0.12, 0.36, Math.abs(k) % 2 ? CH2 : CH3, [0, 1, 0.3], [1, 0, 0]);
}
// ---- LEGS: shaggy feathered thighs, iron-scaled shanks with glowing bands, huge black talons on the ground
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.8, 2.2, 0.35], { type: 'leg', phase: sd });
  put(L, blob(0.62, 0.72, 0.68, 1), CH3, [sd * 0.85, 2.1, 0.35]);
  for (let k = 0; k < 4; k++) feather(L, [sd * (0.6 + k * 0.12), 1.75, 0.0 + k * 0.25], [sd * 0.2, -1, 0.1], 0.75, 0.2, k % 2 ? CH : CH2, [0, 0, -1]);
  limb(L, [sd * 0.88, 1.4, 0.3], [sd * 0.92, 0.32, 0.15], 0.24, 0.2, IRON, 6);
  for (let k = 0; k < 3; k++) put(L, new T.CylinderGeometry(0.27, 0.27, 0.1, 6), k === 1 ? BOLT : IRON2, [sd * 0.9, 1.15 - k * 0.3, 0.26 - k * 0.04]);
  put(L, ball(0.27, 1), IRON2, [sd * 0.92, 0.3, 0.15]);
  [-0.55, 0, 0.55].forEach((a) => { // three big forward talons + a back hook, gripping the ground
    const b = [sd * 0.92, 0.3, 0.15], ux = Math.sin(a), uz = -Math.cos(a);
    chain(L, [b, [b[0] + ux * 0.55, 0.26, b[2] + uz * 0.55], [b[0] + ux * 1.0, 0.22, b[2] + uz * 1.0]], 0.13, 0.1, IRON, 5);
    spike(L, [b[0] + ux * 1.0, 0.22, b[2] + uz * 1.0], [ux * 0.6, -0.3, uz * 0.6], 0.5, 0.1, TAL, 4);
  });
  chain(L, [[sd * 0.92, 0.3, 0.15], [sd * 0.92, 0.2, 0.65]], 0.11, 0.09, IRON, 5);
  spike(L, [sd * 0.92, 0.2, 0.65], [0, -0.6, 0.6], 0.4, 0.09, TAL, 4);
});
// ---- HEAD (thrust forward): heavy skull, massive hooked beak gaping on a white-hot throat, four lightning eyes
const head = joint('Head', [0, 5.35, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
const HC = [0, 5.75, -1.75];
put(head, blob(0.92, 0.85, 1.0, 2), CH, HC);
put(head, blob(0.75, 0.55, 0.65, 1), CH3, [0, 5.45, -2.3]); // cheeks
const bk = curvePts([[0, 5.75, -2.45], [0, 5.62, -3.25], [0, 5.15, -3.8], [0, 4.55, -3.75]], 7);
chain(head, bk, 0.52, 0.07, BEAK, 6); // the massive hooked upper beak
[-1, 1].forEach((sd) => zig(head, [sd * 0.4, 5.45, -2.6], [sd * 0.18, 4.9, -3.55], 3, 0.06, [0, 1, 0], BOLT, 0.05)); // glowing beak edges
put(head, blob(0.42, 0.14, 0.8, 1), BEAK2, [0, 4.75, -2.85], [0.45, 0, 0]); // dropped lower beak
put(head, blob(0.36, 0.14, 0.55, 1), HOT, [0, 5.05, -2.65], [0.25, 0, 0]); // white-hot throat
put(head, box(0.5, 0.06, 0.12), DARK, [0, 5.95, -3.05], [0.3, 0, 0]); // nostril ridge
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.55, 5.95, -2.45], [sd * 0.55, 0.05, -1], 0.32, 0xfff04a, CH2);
  styledEye('slit', head, [sd * 0.62, 6.32, -2.15], [sd * 0.6, 0.35, -1], 0.2, 0xfff04a, CH2); // the upper pair
  put(head, box(0.72, 0.18, 0.4), CH2, [sd * 0.55, 6.22, -2.45], [-0.2, -sd * 0.35, sd * 0.42]); // heavy brow shelf
  feather(head, [sd * 0.8, 5.6, -1.4], [sd * 0.5, -0.1, 1], 1.1, 0.24, CH3, [sd, 0.5, 0]); // swept cheek feathers
});
// the crest: lightning-bolt plumes standing up and raking back
const CREST = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const base = [k * 0.22, 6.45 - Math.abs(k) * 0.08, -1.95 + Math.abs(k) * 0.28];
  const dir = [k * 0.22, 1, 0.55 + Math.abs(k) * 0.15];
  const len = 2.3 - Math.abs(k) * 0.35;
  feather(head, base, dir, len, 0.26, k % 2 ? CH3 : CH2, [1, 0, 0], 0.07);
  const tip = along(base, nrm(dir), len * 1.05);
  zig(head, along(base, nrm(dir), len * 0.2), tip, 4, 0.15, [0, 0, 1], BOLT, 0.075);
  if (k === 0) CREST.push(tip);
});
// ---- WINGS: giant, arched up and forward like a cloak, primaries hanging down in a curtain of storm feathers
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.2, 5.0, 0.35];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 2.75, 6.9, 0.2], wr = [sd * 3.85, 6.1, -1.25];
  const out = [sd * 0.75, 0.2, -0.6]; // the wing's outer face
  chain(W, [sh, el, wr], 0.42, 0.24, CH3, 7);
  put(W, ball(0.42, 1), CH, el);
  put(W, ball(0.34, 1), CH, wr);
  spike(W, el, [sd * 0.3, 1, 0.2], 1.0, 0.18, IRON, 4); // elbow horn
  spike(W, wr, [sd * 0.4, 0.5, -1], 0.9, 0.16, IRON, 4); // wrist claw
  zig(W, [sh[0], sh[1] + 0.45, sh[2]], [el[0], el[1] + 0.45, el[2]], 4, 0.15, [0, 0, 1], BOLT, 0.07); // a bolt along the arm
  zig(W, [el[0], el[1] + 0.35, el[2]], [wr[0], wr[1] + 0.4, wr[2]], 3, 0.15, [0, 1, 0], BOLT, 0.07);
  // the cloak web
  put(W, blob(1.25, 1.55, 0.16, 1), CH2, [sd * 2.7, 5.35, 0.05], [0.25, sd * 0.6, 0]);
  // primaries: from the wrist, hanging down and forward
  for (let k = 0; k < 7; k++) {
    const a = k / 6;
    const base = [wr[0] - sd * a * 0.5, wr[1] - a * 0.2, wr[2] + a * 1.1];
    const dir = [sd * (0.35 - a * 0.15), -1, -0.35 + a * 0.3];
    const len = 4.1 - a * 0.9;
    const tip = stormFeather(W, base, dir, len, 0.64, k % 2 ? CH2 : CH, out, [0, 0, 1]);
    if (k === 0) WT[sd] = tip;
  }
  // secondaries: hanging from the upper arm
  for (let k = 0; k < 6; k++) {
    const u = (k + 0.5) / 6;
    const base = [sh[0] + (el[0] - sh[0]) * u, sh[1] + (el[1] - sh[1]) * u, sh[2] + (el[2] - sh[2]) * u + 0.15];
    stormFeather(W, base, [sd * 0.3, -1, 0.15], 2.0 + u * 1.6, 0.58, k % 2 ? CH : CH2, [sd * 0.7, 0.2, -0.7], [0, 0, 1]);
  }
  // coverts along the arm
  for (let k = 0; k < 8; k++) {
    const u = k / 7;
    const p = u < 0.5 ? [sh[0] + (el[0] - sh[0]) * u * 2, sh[1] + (el[1] - sh[1]) * u * 2, sh[2] + (el[2] - sh[2]) * u * 2] : [el[0] + (wr[0] - el[0]) * (u - 0.5) * 2, el[1] + (wr[1] - el[1]) * (u - 0.5) * 2, el[2] + (wr[2] - el[2]) * (u - 0.5) * 2];
    feather(W, [p[0], p[1] + 0.15, p[2]], [sd * 0.3, -1, 0.05], 1.3, 0.34, k % 2 ? SL : SL2, out);
  }
});
// ---- STORM CORE (spins): a captive ball of lightning above its back, caged in two crossed gyro rings
const SC = [0, 7.6, 1.0];
const core = joint('Orbit', SC, { type: 'move', axis: [0, 1, 0], spin: 1.6 });
put(core, ball(0.42, 1), HOT, SC);
const shell = new T.IcosahedronGeometry(0.62, 0);
put(core, shell, VIO, SC, [0.3, 0.2, 0]);
for (let k = 0; k < 6; k++) { // little bolts jumping off the core
  const d = sphereDirs(6)[k];
  zig(core, along(SC, d, 0.55), along(SC, d, 1.05), 2, 0.1, [d[1], d[2], d[0]], BOLT, 0.05);
}
const r1 = new T.TorusGeometry(1.35, 0.08, 4, 28); r1.rotateX(Math.PI / 2 + 0.55);
put(core, r1, BOLT, SC);
const gyro = joint('Orbit2', SC, { type: 'move', axis: [1, 0, 0], spin: -1.2 });
const r2 = new T.TorusGeometry(1.6, 0.07, 4, 30); r2.rotateY(Math.PI / 2);
put(gyro, r2, VIO, SC);
[0, Math.PI].forEach((a) => put(gyro, ball(0.18, 1), HOT, [SC[0], SC[1] + Math.cos(a) * 1.6, SC[2] + Math.sin(a) * 1.6 + 0.001]));
// ---- THUNDERBOLT SHARDS (spin): jagged bolts circling it on a wide orbit
const OC = [0, 3.6, 0.0];
const bolts = joint('Bolts', OC, { type: 'move', axis: [0, 1, 0], spin: -0.8 });
const BS = [];
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.6, R = 5.0;
  const c = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.6 : -0.3), OC[2] + Math.sin(a) * R];
  BS.push(c);
  const t = [-Math.sin(a), 0, Math.cos(a)];
  // a classic jagged thunderbolt: three flat slabs zig-zagging down, a point at the bottom
  const segs = [[[-0.35, 1.0], [0.25, 0.25]], [[0.25, 0.25], [-0.25, 0.05]], [[-0.25, 0.05], [0.3, -0.85]]];
  segs.forEach(([a0, b0], i) => {
    const A = [c[0] + t[0] * a0[0], c[1] + a0[1], c[2] + t[2] * a0[0]], B = [c[0] + t[0] * b0[0], c[1] + b0[1], c[2] + t[2] * b0[0]];
    const m = limb(bolts, A, B, i === 2 ? 0.2 : 0.17, i === 2 ? 0.02 : 0.17, BOLT, 4);
    m.scale.set(1, 1, 0.45);
  });
}
// (stand it exactly on the floor: the lowest talon touches y = 0)
root.updateMatrixWorld(true);
let DY = 1e9;
{ const v = new T.Vector3(); root.traverse((o) => { if (!o.isMesh) return; const pa = o.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); DY = Math.min(DY, v.y); } }); }
root.children.forEach((o) => { o.position.y -= DY; if (o.userData.joint) o.userData.joint = [o.userData.joint[0], o.userData.joint[1] - DY, o.userData.joint[2]]; });
const Y = (p) => [p[0], p[1] - DY, p[2]];
// ---- VFX
fx('Head', Y(CREST[0]), 'lightning', { color: 0xfff04a, color2: 0xffffff, rate: 12, light: 6 });
fx('Orbit', Y(SC), 'lightning', { color: 0xfff7a0, color2: 0x9a5cff, rate: 10, speed: [2, 4], light: 5 });
fx('body', [0, 3.6, 0.3], 'aura', { onPart: true, color: 0x6a3aff, color2: 0x14102e, rate: 4 });
fx('body', [0, 1.0, 0.3], 'smoke', { color: 0x2a2836, color2: 0x0c0c12, rate: 5, size: [0.6, 1.8], spread: 60 });
fx('Bolts', Y(BS[0]), 'sparks', { onPart: true, color: 0xfff04a, color2: 0xffffff, rate: 10 });
// ---- ITS OWN TRICKS
act('Thunderclap', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.1, t1: 1.9 },
  { p: 'Orbit', k: 'lift', a: 0.8, c: 'bump', t0: 0.8, t1: 2.2 },
]);
act('Storm Mantle', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.5, t0: 0.3, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Bolts', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Lightning Screech', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Orbit2', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Talon Strike', 1.8, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
// ==== MODEL END
