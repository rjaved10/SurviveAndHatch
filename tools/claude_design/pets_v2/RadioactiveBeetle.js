// META {"name":"Radioactive Beetle","rarity":"Cosmic","egg":"Wasteland","anim":"Slime","accent":"#8cff1a","bg":"#0e140a","cam":[9,6,-13],"look":[0,2.4,0]}
// ==== MODEL START
// RADIOACTIVE BEETLE v3 (Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: a mutant nuclear beetle. A stepped
// scorched obsidian carapace (two wing-case halves that burst open) split by glowing toxic CRACK bars, a row of
// rusted slope spikes down the seam, a jagged rusted rim of slope teeth dripping glowing ooze and a glowing
// radiation sign burned into each wing case. A low armoured block head with a serrated block rhino HORN, four
// narrow glowing eyes under a heavy brow, a glowing maw with bone teeth, and HUGE serrated block mandibles dripping
// toxic drool. Six spiked, rust-armoured legs. Two tilted electron rings of glowing bars with isotope shards orbit
// it, and a spinning crown of radiation blades hangs over its back.
const CAR = S(0x23291c), CAR2 = S(0x161a11), RUST = S(0x6e3c18), RUST2 = S(0x4a2810), INK = S(0x121410), INK2 = S(0x0b0c08);
const MET = S(0x3c4246), BONE = S(0xd8d2b0), MAW = P(0x050803);
const GT = G(0x8cff1a), GY = G(0xeaff3a);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const aim = (m, d, upv) => {
  const D = V(d[0], d[1], d[2]).normalize(), U = V(...(upv || [0, 1, 0])).normalize();
  const x = new T.Vector3().crossVectors(U, D).normalize(), y = new T.Vector3().crossVectors(D, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, D));
  return m;
};
const upOf = (d) => (Math.abs(nrm(d)[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
const spk = (parent, base, dir, len, w, mat) => { const g = slope(w, w, len); g.rotateY(Math.PI); return aim(put(parent, g, mat, along(base, nrm(dir), len / 2)), dir, upOf(dir)); };
const bar = (parent, a, b, w, mat, h) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  return aim(put(parent, box(w, h ?? w, L + w * 0.5), mat, along(a, d, 0.5)), d, upOf(d));
};
const SC = [0, 2.2, 0.35];
// ---- SHELL HALVES (WingN / WingP: they burst open for tricks): stepped carapace layers
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, SC[1] + 0.3, SC[2] + 0.6], { type: 'wing', sd });
  [[1.8, 0.7, 4.0, 0.95, 1.65], [1.7, 0.6, 3.8, 0.9, 2.3], [1.45, 0.5, 3.4, 0.78, 2.85], [1.0, 0.4, 2.6, 0.55, 3.3], [0.55, 0.25, 1.8, 0.32, 3.6]].forEach(([wx, h, d, x, y], i) => {
    put(w, box(wx, h, d), i % 2 ? CAR2 : CAR, [sd * x, y, SC[2]]);
  });
  // the seam ridge with rusted slope spikes raking back, knobbly spikes along the upper flank
  put(w, box(0.22, 0.2, 1.6), CAR2, [sd * 0.12, 3.8, SC[2]]);
  [[-0.5, 3.75], [0.05, 3.8], [0.6, 3.75], [1.2, 3.55]].forEach(([z, y], k) => spk(w, [sd * 0.12, y, SC[2] + z], [sd * 0.2, 0.6, 1], 0.8 - k * 0.08, 0.28, k % 2 ? RUST : RUST2));
  [[1.15, 3.1, -0.6], [1.15, 3.1, 0.6], [1.6, 2.6, -1.0], [1.6, 2.6, 0.2], [1.6, 2.6, 1.3]].forEach(([x, y, z]) => spk(w, [sd * x, y, SC[2] + z], [sd * 0.6, 1, 0.3], 0.42, 0.2, CAR2));
  // the rusted JAGGED RIM: a lip + slope teeth pointing out and down
  put(w, box(1.9, 0.16, 4.1), RUST2, [sd * 0.97, 1.33, SC[2]]);
  for (let k = 0; k <= 7; k++) spk(w, [sd * 1.88, 1.35, SC[2] - 1.8 + k * 0.52], [sd * 0.8, -0.9, 0], k % 2 ? 0.32 : 0.46, 0.2, k % 3 ? RUST : MET);
  [-1, 1].forEach((e) => [0.4, 1.2].forEach((x) => spk(w, [sd * x, 1.35, SC[2] + e * 2.0], [0, -0.9, e * 0.8], 0.4, 0.2, RUST)));
  // GLOWING CRACKS: jagged fissures (bars) across the side and top faces
  const cr = (pts, r) => { for (let i = 0; i < pts.length - 1; i++) bar(w, pts[i], pts[i + 1], r, GT); };
  const X1 = sd * 1.87, X2 = sd * 1.77;
  cr([[X1, 1.9, -1.4], [X1, 1.7, -1.0], [X2, 2.3, -0.75], [X2, 2.5, -0.3]], 0.09);
  cr([[X1, 1.85, 1.6], [X1, 1.6, 1.15], [X2, 2.35, 1.0], [X2, 2.15, 0.55]], 0.09);
  cr([[sd * 1.15, 3.12, -1.2], [sd * 0.9, 3.12, -0.8], [sd * 0.75, 3.52, -0.4]], 0.08);
  cr([[sd * 1.3, 3.12, 1.6], [sd * 1.0, 3.12, 1.1], [sd * 0.6, 3.52, 1.0]], 0.08);
  // the RADIATION SIGN burned into the wing case: three glowing blades round a glowing core
  const RS = [sd * 1.79, 2.3, SC[2] + 0.4];
  put(w, box(0.06, 0.55, 1.15), INK2, RS);
  put(w, box(0.06, 1.15, 0.55), INK2, RS);
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + k * (Math.PI * 2 / 3);
    put(w, slope(0.06, 0.38, 0.42), GY, [RS[0] + sd * 0.02, RS[1] + Math.sin(a) * 0.3, RS[2] + Math.cos(a) * 0.3], [a + Math.PI, 0, 0]);
  }
  put(w, box(0.08, 0.2, 0.2), GY, [RS[0] + sd * 0.03, RS[1], RS[2]]);
  // glowing ooze dripping off the rim
  [[-1.2, 0.5], [0.1, 0.65], [1.3, 0.45]].forEach(([z, len]) => {
    put(w, box(0.14, len, 0.14), GT, [sd * 1.7, 1.25 - len / 2, SC[2] + z]);
    put(w, box(0.22, 0.22, 0.22), GT, [sd * 1.7, 1.2 - len, SC[2] + z]);
  });
});
// underside + belly plates
put(root, box(3.0, 1.0, 3.7), INK, [0, 1.4, 0.4]);
for (let k = 0; k < 4; k++) put(root, box(2.3 - k * 0.2, 0.16, 0.45), k % 2 ? INK2 : MET, [0, 0.86, -0.6 + k * 0.6]);
// THORAX collar: armoured, with forward-raking slope spikes
put(root, box(2.5, 1.5, 1.4), INK, [0, 1.85, -1.6]);
put(root, box(2.7, 0.3, 1.15), RUST2, [0, 2.65, -1.6]);
[-1, 1].forEach((sd) => {
  spk(root, [sd * 1.25, 2.35, -1.6], [sd * 1, 0.5, -0.5], 0.8, 0.32, RUST);
  spk(root, [sd * 0.5, 2.75, -1.7], [sd * 0.3, 1, -0.6], 0.55, 0.24, CAR2);
  put(root, box(0.36, 0.08, 0.1), GT, [sd * 0.75, 2.5, -2.32]);
});
// ---- HEAD (nods): low and armoured, a serrated horn, four narrow glowing eyes, a glowing maw
const head = joint('Head', [0, 1.75, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.0 });
put(head, box(2.2, 1.45, 1.6), INK, [0, 1.75, -2.6]);
put(head, box(1.6, 0.6, 0.4), INK, [0, 1.45, -3.55]); // snout
put(head, box(2.3, 0.35, 1.0), CAR2, [0, 2.5, -2.75], [0.3, 0, 0]); // heavy brow slab
[-1, 1].forEach((sd) => {
  put(head, box(0.8, 0.24, 0.5), RUST2, [sd * 0.6, 2.32, -3.3], [0, 0, sd * 0.4]); // angry brow
  spk(head, [sd * 0.95, 2.5, -2.85], [sd * 1, 0.6, 0.3], 0.6, 0.24, RUST); // brow horns
  // big slit eye + a small one below it
  put(head, box(0.55, 0.2, 0.06), MAW, [sd * 0.55, 2.04, -3.42], [0, 0, sd * 0.4]);
  put(head, box(0.48, 0.1, 0.06), GT, [sd * 0.55, 2.04, -3.46], [0, 0, sd * 0.4]);
  put(head, box(0.28, 0.08, 0.06), GY, [sd * 0.85, 1.78, -3.42], [0, 0, sd * 0.3]);
  put(head, box(0.45, 0.6, 0.9), CAR2, [sd * 1.1, 1.55, -2.6]); // cheek armour
});
// glowing maw under the snout, bone teeth
put(head, box(1.1, 0.5, 0.2), MAW, [0, 1.12, -3.45]);
put(head, box(0.85, 0.3, 0.12), GT, [0, 1.1, -3.5]);
for (let k = -2; k <= 2; k++) put(head, slope(0.1, 0.1, 0.24), BONE, [k * 0.2, 1.24, -3.6], [-Math.PI / 2, 0, 0]);
// the serrated RHINO HORN with a glowing tip
const hp = [[0, 2.3, -3.0], [0, 2.95, -3.55], [0, 3.6, -3.78], [0, 4.15, -3.65], [0, 4.5, -3.35]];
for (let i = 0; i < hp.length - 1; i++) {
  bar(head, hp[i], hp[i + 1], 0.62 - i * 0.12, CAR2);
  spk(head, hp[i + 1], [0, 0.35, 1], 0.36 - i * 0.04, 0.16, RUST);
}
spk(head, hp[hp.length - 1], [0, 0.6, 0.8], 0.5, 0.2, GT);
spk(head, [0, 2.95, -3.75], [0, 0.3, -1], 0.4, 0.18, RUST); // (front prong)
// ---- MANDIBLES (pinch): huge, curved, serrated block jaws, glowing tips, dripping
[-1, 1].forEach((sd) => {
  const m = joint(sd < 0 ? 'MandN' : 'MandP', [sd * 0.6, 1.35, -3.0], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 2.4, phase: sd });
  put(m, box(0.6, 0.6, 0.6), MET, [sd * 0.6, 1.35, -3.0]);
  const mp = [[sd * 0.6, 1.35, -3.0], [sd * 1.25, 1.3, -3.55], [sd * 1.4, 1.27, -4.2], [sd * 1.25, 1.27, -4.75], [sd * 0.85, 1.3, -5.1], [sd * 0.4, 1.4, -5.2]];
  for (let i = 0; i < mp.length - 1; i++) {
    bar(m, mp[i], mp[i + 1], 0.52 - i * 0.07, INK2, 0.4 - i * 0.04);
    if (i > 0) spk(m, mp[i], [-sd * 0.9, 0.1, i < 3 ? -0.3 : 0.3], i % 2 ? 0.45 : 0.32, 0.16, BONE); // serrations (inner side)
    if (i % 2 === 1) spk(m, mp[i], [sd * 0.5, 1, 0], 0.32, 0.14, RUST); // spurs on top
  }
  spk(m, mp[mp.length - 1], [-sd * 1, 0.1, 0.4], 0.45, 0.18, GT);
  put(m, box(0.12, 0.35, 0.12), GT, [mp[3][0], mp[3][1] - 0.35, mp[3][2]]);
  put(m, box(0.2, 0.2, 0.2), GT, [mp[3][0], mp[3][1] - 0.62, mp[3][2]]);
});
// ---- SIX LEGS: spiked, rust-armoured, clawed (hips tucked inside the underside, legs under the rim)
[[-1.1, 'F'], [0.3, ''], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.15, 1.02, z];
    const L = joint(nm, hip, { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.35 : fb === 'B' ? 0.35 : 0;
    const knee = [sd * 2.45, 1.05, z + dz * 1.3], foot = [sd * 3.3, 0.18, z + dz * 2.4];
    put(L, box(0.45, 0.45, 0.45), INK, hip);
    bar(L, hip, knee, 0.36, INK2);
    put(L, box(0.5, 0.12, 0.5), RUST2, along(hip, [knee[0] - hip[0], knee[1] - hip[1], knee[2] - hip[2]], 0.6).map((v, i) => (i === 1 ? v + 0.22 : v)));
    put(L, box(0.48, 0.48, 0.48), CAR2, knee);
    spk(L, [knee[0], knee[1] + 0.2, knee[2]], [sd * 0.4, 1, 0.2], 0.55, 0.22, RUST);
    bar(L, knee, foot, 0.28, INK2);
    [0.35, 0.65].forEach((t) => spk(L, along(knee, [foot[0] - knee[0], foot[1] - knee[1], foot[2] - knee[2]], t), [sd * 1, 0.3, 0], 0.32, 0.14, RUST));
    put(L, box(0.12, 0.12, 0.12), GT, along(knee, [foot[0] - knee[0], foot[1] - knee[1], foot[2] - knee[2]], 0.5).map((v, i) => (i === 0 ? v + sd * 0.16 : v)));
    put(L, box(0.5, 0.3, 0.6), INK, foot);
    for (let k = -1; k <= 1; k++) spk(L, [foot[0] + k * 0.16, 0.12, foot[2] - 0.25], [k * 0.3, -0.25, -1], 0.32, 0.12, BONE);
  });
});
// ---- RADIATION RINGS: two tilted electron rings of glowing bars (counter-spinning) with isotope shards
const ringPts = (R, n, rot) => { const o = []; for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2; o.push(rot(V(Math.cos(a) * R, 0, Math.sin(a) * R))); } return o; };
const orb = joint('Orbit', [0, 2.4, 0.2], { type: 'move', axis: [0, 1, 0], spin: 1.3 });
const r1 = ringPts(3.15, 24, (v) => { v.applyAxisAngle(V(0, 0, 1), 0.32); return [v.x, 2.4 + v.y, 0.2 + v.z]; });
for (let k = 0; k < 24; k++) bar(orb, r1[k], r1[k + 1], 0.1, GT);
[0, 8, 16].forEach((k, j) => {
  put(orb, box(0.32, 0.95, 0.32), j === 1 ? GY : GT, r1[k], [0.3, k, 0.5]);
  put(orb, box(0.22, 0.65, 0.22), MET, r1[k], [1.4, k, -0.3]);
});
const orb2 = joint('Orbit2', [0, 2.4, 0.2], { type: 'move', axis: [0, 1, 0], spin: -0.9 });
const r2 = ringPts(3.45, 26, (v) => { v.applyAxisAngle(V(1, 0, 0), -0.42); return [v.x, 2.4 + v.y, 0.2 + v.z]; });
for (let k = 0; k < 26; k++) bar(orb2, r2[k], r2[k + 1], 0.08, GY);
[6, 13, 19].forEach((k) => put(orb2, box(0.34, 0.34, 0.34), GY, r2[k], [Math.PI / 4, 0, Math.PI / 4]));
// ---- CROWN OF RADIATION BLADES (spins) over its back
const HC = [0, 4.6, 0.3];
const halo = joint('Halo', HC, { type: 'move', axis: [0, 1, 0], spin: 1.6 });
const hr = ringPts(0.95, 12, (v) => [v.x, HC[1], HC[2] + v.z]);
for (let k = 0; k < 12; k++) bar(halo, hr[k], hr[k + 1], 0.14, GT);
for (let k = 0; k < 3; k++) { // three big trefoil blades
  const a = (k / 3) * Math.PI * 2;
  put(halo, slope(0.75, 0.08, 0.75), k % 2 ? GY : GT, [Math.cos(a) * 0.45, HC[1], HC[2] + Math.sin(a) * 0.45], [0, -a - Math.PI / 2, 0]);
}
put(halo, box(0.36, 0.16, 0.36), INK2, HC);
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2;
  spk(halo, [Math.cos(a) * 0.95, HC[1], HC[2] + Math.sin(a) * 0.95], [Math.cos(a), 0.5, Math.sin(a)], k % 3 ? 0.32 : 0.48, 0.14, k % 3 ? RUST : GY);
}
// ---- VFX
fx('MandN', [-0.4, 1.3, -5.2], 'drip', { color: 0x8cff1a, color2: 0x3dbb1f, rate: 5 });
fx('MandP', [0.4, 1.3, -5.2], 'drip', { color: 0x8cff1a, color2: 0x3dbb1f, rate: 5 });
fx('body', [0, 3.6, 0.3], 'smoke', { color: 0x4a5a2a, color2: 0x1a2010, rate: 5, size: [0.6, 1.8] });
fx('body', [0, 2.2, 0.35], 'aura', { onPart: true, color: 0x7aff1a, color2: 0x2a6a0a, rate: 4 });
fx('Head', [0, 4.75, -3.3], 'sparks', { color: 0xd8ff3a, color2: 0xffffff, rate: 10, light: 6 });
// ---- ITS OWN TRICKS
act('Mandible Crush', 1.6, [
  { p: 'MandN', k: 'rot', ax: [0, 1, 0], a: 0.55, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'MandP', k: 'rot', ax: [0, 1, 0], a: -0.55, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 8, t0: 0.2, t1: 1.4 },
]);
act('Rage Charge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.22, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 1.2, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.08, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.2, t1: 1.8 },
]);
act('Meltdown', 2.6, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.3, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.3, t1: 2.3 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit2', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.6 },
]);
act('Horn Toss', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'MandN', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0.4, t1: 1.3 },
  { p: 'MandP', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0.4, t1: 1.3 },
]);
// ==== MODEL END
