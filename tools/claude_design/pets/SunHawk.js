// META {"name":"Sun Hawk","rarity":"Legendary","egg":"Desert","anim":"Bird","accent":"#ff9a1a","bg":"#2a1c10","cam":[0,4.4,19],"look":[0,3.8,0]}
// ==== MODEL START
// SUN HAWK (LEGENDARY): a fierce desert war-hawk standing tall with its huge wings raised in a mantle. Rust and
// sand plumage with dark bars, a gold pectoral collar set with glowing turquoise jewels, gold bracers on its
// wings, a hooked dark beak with a gold cere, burning orange slit eyes under a heavy brow and a dark falcon
// "tear" stripe, a fan of banded tail feathers, yellow scaled legs with gold bands and big black talons.
// Its extra feature: a CREST of long sun plumes on the crown carrying a gold sun disc, which flares up.
const RUST = S(0xb8501c), RUST2 = S(0x8a3412), BAR = S(0x4a2010), SAND = S(0xf0c88a), SAND2 = S(0xd8a462);
const GOLD = S(0xffc23a), GOLD2 = S(0xd9951c), SCALE = S(0xe8a81c), SCALE2 = S(0xc4861a), BEAK = S(0x2a1e18), TAL = S(0x15100c);
const SUN = G(0xff9a1a), SUN2 = G(0xffd24a), TURQ = G(0x2ef0d8), DARK = P(0x120a06);
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.07, len / 2, 1), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// ---- BODY: an upright, deep-chested raptor
const BC = [0, 3.05, 0.3];
put(root, blob(1.25, 1.55, 1.3, 2), RUST, BC, [-0.38, 0, 0]);
put(root, blob(1.0, 1.2, 0.66, 2), SAND, [0, 3.2, -0.55], [-0.3, 0, 0]); // pale chest
for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { // dark chevron bars on the chest
  const y = 3.75 - r * 0.42, z = -0.98 + r * 0.06 - Math.abs(k) * -0.1 + Math.abs(k) * 0.12;
  put(root, box(0.26, 0.07, 0.08), BAR, [k * 0.3, y - Math.abs(k) * 0.07, z + Math.abs(k) * 0.08], [-0.3, -k * 0.25, -k * 0.2]);
}
// gold pectoral collar with turquoise jewels and dangling sun drops
const col = new T.TorusGeometry(0.88, 0.16, 4, 20);
col.rotateX(Math.PI / 2 - 0.35);
col.scale(1, 1, 1.05);
put(root, col, GOLD, [0, 4.15, -0.25]);
const col2 = new T.TorusGeometry(1.02, 0.08, 4, 20, Math.PI);
col2.rotateX(Math.PI / 2 - 0.35); col2.rotateY(Math.PI);
put(root, col2, GOLD2, [0, 3.95, -0.25]);
for (let k = -3; k <= 3; k++) {
  const a = k * 0.36;
  const p = [Math.sin(a) * 0.95, 3.98 + Math.abs(k) * 0.02, -0.25 - Math.cos(a) * 0.95];
  put(root, new T.OctahedronGeometry(0.13, 0), k % 2 ? SUN2 : TURQ, [p[0], p[1] + 0.12, p[2] - 0.05]);
  limb(root, p, [p[0] * 1.02, p[1] - 0.35, p[2] - 0.08], 0.03, 0.03, GOLD2, 4);
  put(root, new T.OctahedronGeometry(0.09, 0), k % 2 ? TURQ : SUN, [p[0] * 1.02, p[1] - 0.42, p[2] - 0.08]);
}
// belly + back feathers layered over the hips
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) feather(root, [sd * (0.6 + k * 0.1), 3.0 - k * 0.15, 0.2 + k * 0.35], [sd * 0.25, -1, 0.35], 1.0, 0.24, k % 2 ? RUST2 : RUST, [sd, 0, 0.3]);
});
// ---- WINGS: raised in a mantle, banded primaries with glowing sun tips, gold bracers
[-1, 1].forEach((sd) => {
  const SH = [sd * 0.95, 4.15, 0.25];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', SH, { type: 'wing', sd });
  const E = [sd * 2.15, 5.0, 0.55], WR = [sd * 3.15, 5.95, 0.7];
  chain(W, [SH, E, WR], 0.42, 0.2, RUST, 6);
  put(W, ball(0.3, 1), RUST2, E);
  // gold bracer at the wrist with a turquoise jewel
  const br = put(W, new T.CylinderGeometry(0.26, 0.3, 0.45, 8), GOLD, lerp(E, WR, 0.55));
  br.quaternion.setFromUnitVectors(V(0, 1, 0), V(WR[0] - E[0], WR[1] - E[1], WR[2] - E[2]).normalize());
  put(W, new T.OctahedronGeometry(0.16, 0), TURQ, [lerp(E, WR, 0.55)[0], lerp(E, WR, 0.55)[1], lerp(E, WR, 0.55)[2] - 0.3]);
  spike(W, WR, [sd * 0.3, 1, -0.2], 0.5, 0.12, GOLD, 4); // a gold wrist spur
  // primaries fanning off the wrist
  for (let k = 0; k < 6; k++) {
    const t = k / 5;
    const dir = [sd * (0.25 + t * 0.95), 1 - t * 1.3, 0.15];
    const len = 2.5 - t * 0.6;
    const base = lerp(WR, E, t * 0.25);
    feather(W, base, dir, len, 0.4, k % 2 ? RUST2 : RUST, [0, 0, -1]);
    const d = V(...dir).normalize();
    const tip = [base[0] + d.x * len * 0.92, base[1] + d.y * len * 0.92, base[2] + d.z * len * 0.92 - 0.06];
    feather(W, [base[0] + d.x * len * 0.45, base[1] + d.y * len * 0.45, base[2] + d.z * len * 0.45 - 0.05], dir, len * 0.18, 0.41, BAR, [0, 0, -1]); // a dark band
    put(W, ball(0.17, 1), k % 2 ? SUN2 : SUN, tip);
  }
  // a wing panel under the arm so the wing reads as one big shape
  const pc = lerp(SH, WR, 0.55);
  const pn = put(W, blob(1.75, 0.95, 0.16, 1), RUST2, [pc[0] + sd * 0.1, pc[1] - 0.75, pc[2] + 0.1]);
  pn.rotation.set(0, 0, sd * 0.68);
  // secondaries hanging from the arm
  for (let k = 0; k < 9; k++) {
    const t = k / 8;
    const base = lerp(SH, WR, 0.12 + t * 0.78);
    const len = 2.4 - Math.abs(t - 0.55) * 1.1;
    feather(W, [base[0], base[1], base[2] + 0.05], [sd * (0.3 + t * 0.45), -1, 0.3], len, 0.42, k % 2 ? RUST2 : SAND2, [0, 0, -1]);
    feather(W, [base[0], base[1] - 0.05, base[2] - 0.1], [sd * (0.3 + t * 0.45), -1, 0.25], len * 0.22, 0.43, GOLD2, [0, 0, -1]); // gold trim
    const d = V(sd * (0.3 + t * 0.45), -1, 0.3).normalize();
    if (k % 2 === 0) put(W, ball(0.1, 1), TURQ, [base[0] + d.x * len * 0.95, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95 - 0.05]);
  }
  // coverts along the top of the arm
  for (let k = 0; k < 6; k++) feather(W, lerp(SH, WR, 0.08 + k * 0.15), [sd * 0.6, -0.8, 0.3], 1.0, 0.36, k % 2 ? RUST : SAND2, [0, 0, -1]);
});
// ---- LEGS: feathered thighs, yellow scaled shanks, gold bands, black talons
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 0.55, 2.1, 0.45], { type: 'leg', phase: sd });
  put(L, blob(0.52, 0.68, 0.6, 1), RUST2, [sd * 0.6, 1.95, 0.4]);
  for (let k = 0; k < 3; k++) feather(L, [sd * (0.5 + k * 0.12), 1.7, 0.15 + k * 0.25], [sd * 0.15, -1, 0], 0.65, 0.2, k % 2 ? RUST : BAR, [0, 0, -1]);
  limb(L, [sd * 0.6, 1.45, 0.35], [sd * 0.62, 0.32, 0.18], 0.21, 0.17, SCALE, 6);
  [0.8, 1.0].forEach((y) => { const g = new T.TorusGeometry(0.22, 0.05, 4, 8); g.rotateX(Math.PI / 2); put(L, g, GOLD, [sd * 0.61, y, 0.26]); });
  put(L, ball(0.22, 1), SCALE2, [sd * 0.62, 0.28, 0.16]);
  [-0.55, 0, 0.55].forEach((a) => {
    const ux = Math.sin(a), uz = -Math.cos(a);
    const b = [sd * 0.62, 0.2, 0.16];
    const e = [b[0] + ux * 0.7, 0.13, b[2] + uz * 0.7];
    limb(L, b, e, 0.12, 0.1, SCALE, 5);
    spike(L, [e[0], 0.155, e[2]], [ux, -0.55, uz], 0.32, 0.08, TAL, 4);
  });
  limb(L, [sd * 0.62, 0.2, 0.16], [sd * 0.62, 0.13, 0.62], 0.1, 0.09, SCALE, 5);
  spike(L, [sd * 0.62, 0.145, 0.62], [0, -0.55, 1], 0.28, 0.07, TAL, 4);
});
// ---- TAIL: a fan of long banded feathers
const tail = joint('Tail', [0, 2.3, 1.2], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.6 });
for (let k = -3; k <= 3; k++) {
  const dir = [k * 0.3, -0.38, 1];
  const len = 2.6 - Math.abs(k) * 0.15;
  const base = [k * 0.1, 2.35, 1.15];
  feather(tail, base, dir, len, 0.4, Math.abs(k) % 2 ? RUST2 : RUST, [0, 1, 0.4]);
  const d = V(...dir).normalize();
  [0.45, 0.75].forEach((t) => feather(tail, [base[0] + d.x * len * t, base[1] + d.y * len * t + 0.04, base[2] + d.z * len * t], dir, len * 0.1, 0.41, BAR, [0, 1, 0.4]));
  put(tail, ball(0.1, 1), k % 2 ? SUN2 : GOLD, [base[0] + d.x * len * 0.97, base[1] + d.y * len * 0.97 + 0.05, base[2] + d.z * len * 0.97]);
}
// ---- HEAD: hooked beak, slit eyes under a heavy brow, falcon tear stripes
const head = joint('Head', [0, 4.35, -0.45], { type: 'move', axis: [0, 1, 0], amp: 0.14, speed: 0.9 });
const HC = [0, 4.95, -0.8];
put(head, blob(0.88, 0.8, 0.9, 2), RUST, HC);
put(head, blob(0.66, 0.5, 0.55, 1), SAND, [0, 4.72, -1.2]); // pale cheeks + throat
const bk = curvePts([[0, 4.92, -1.45], [0, 4.86, -1.95], [0, 4.62, -2.25], [0, 4.28, -2.15]], 6);
chain(head, bk, 0.3, 0.05, BEAK, 6);
put(head, blob(0.36, 0.26, 0.3, 1), GOLD, [0, 4.98, -1.48]); // gold cere
put(head, blob(0.24, 0.1, 0.45, 1), BEAK, [0, 4.6, -1.75], [0.25, 0, 0]); // lower beak
[-1, 1].forEach((sd) => {
  styledEye('slit', head, [sd * 0.48, 5.1, -1.42], [sd * 0.75, 0.05, -1], 0.36, 0xff9a1a, S(0x5a2410));
  limb(head, [sd * 0.5, 4.9, -1.35], [sd * 0.55, 4.35, -1.2], 0.09, 0.07, BAR, 4); // falcon tear stripe
  put(head, box(0.05, 0.05, 0.16), DARK, [sd * 0.13, 4.95, -1.7]); // nostril
  // swept-back cheek plumes
  feather(head, [sd * 0.6, 4.95, -0.7], [sd * 0.7, 0.1, 1], 0.9, 0.18, RUST2, [sd, 0.3, 0]);
});
// THE SUN CREST: long plumes from the crown carrying a gold sun disc (it flares)
const crest = joint('Crest', [0, 5.5, -0.65], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.4 });
for (let k = -2; k <= 2; k++) {
  const dir = [k * 0.3, 1, 0.75 - Math.abs(k) * 0.08];
  const len = 1.9 - Math.abs(k) * 0.25;
  const base = [k * 0.12, 5.55, -0.7];
  feather(crest, base, dir, len, 0.17, k % 2 ? RUST : RUST2, [0, 0.4, -1]);
  const d = V(...dir).normalize();
  put(crest, ball(0.12, 1), SUN, [base[0] + d.x * len, base[1] + d.y * len, base[2] + d.z * len]);
  put(crest, new T.TorusGeometry(0.11, 0.035, 4, 8), GOLD, [base[0] + d.x * len * 0.5, base[1] + d.y * len * 0.5, base[2] + d.z * len * 0.5], [0.6, 0, 0]);
}
const SD = [0, 6.55, 0.05];
const disc = put(crest, new T.TorusGeometry(0.62, 0.11, 5, 18), GOLD, SD);
disc.rotation.x = -0.55;
const dsc = put(crest, new T.CylinderGeometry(0.5, 0.5, 0.08, 14), SUN, SD);
dsc.rotation.x = Math.PI / 2 - 0.55;
put(crest, ball(0.2, 1), SUN2, [SD[0], SD[1], SD[2] - 0.08]);
for (let k = 0; k < 10; k++) { // rays round the disc
  const a = (k / 10) * Math.PI * 2;
  const r = V(Math.cos(a), Math.sin(a), 0).applyAxisAngle(V(1, 0, 0), -0.55);
  spike(crest, [SD[0] + r.x * 0.68, SD[1] + r.y * 0.68, SD[2] + r.z * 0.68], [r.x, r.y, r.z], k % 2 ? 0.3 : 0.5, 0.09, GOLD2, 4);
}
// ---- VFX
fx('Crest', [SD[0], SD[1] + 0.3, SD[2]], 'embers', { rate: 10, color: 0xff9a1a, color2: 0xffe08a, light: 5 });
fx('Tail', [0, 1.4, 3.2], 'glitter', { rate: 6, color: 0xffd24a, color2: 0x2ef0d8 });
// ---- ITS OWN TRICKS
act('Wing Mantle', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Crest', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Sun Dive', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.8, t1: 1.8 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.9, t1: 1.8 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.9, t1: 1.8 },
]);
act('Talon Strike', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'bump', t0: 0.4, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'bump', t0: 0.1, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'bump', t0: 0.1, t1: 1.2 },
]);
act('Solar Screech', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.4, t1: 1.6 },
  { p: 'Crest', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.7 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 4, t0: 0.3, t1: 1.7 },
]);
// ==== MODEL END
