// META {"name":"Ghost Lantern","rarity":"Cosmic","egg":"Shadow","anim":"Ghost","accent":"#3dffc8","bg":"#0a0814","cam":[9,6.5,-12],"look":[0,4.3,0]}
// ==== MODEL START
// GHOST LANTERN v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md). A wraith lantern-bearer floating over the ground: a
// tall hooded shroud of tattered midnight cloth built in flaring steps (a darker lower robe, torn cloth strips), its
// hem torn into ragged slope points; a spiked shoulder mantle; a big stepped HOOD with a drooping pointed peak around a
// pitch-black void face holding only two narrow angled GLOWING green eyes (a smaller violet pair below) and a jagged
// glowing MAW of bone teeth. One skeletal claw reaches out of a tattered sleeve (bone fingers with glowing tips), the
// other holds out a spiked iron LANTERN burning with green ghost-fire (a tiny skull hangs off it). Cursed iron chains
// wrap its body to a padlock; broken chains with shackles orbit it, three little ghost SKULLS circle with burning eyes,
// and a spiked violet SIGIL RING turns behind its head.
const CL = S(0x231b38), CL2 = S(0x18122a), CL3 = S(0x2e2448), CL4 = S(0x100b1e), VOID = P(0x030207);
const IRON = S(0x2c2b33), IRON2 = S(0x1b1a21), BONE = S(0xd6cdb4), BONE2 = S(0xa69c84);
const GF = G(0x3dffc8), GP = G(0xa040ff), GW = G(0xcafff0), GLASS = G(0x1a9e80);
// a block stretched from a to b (w wide in X, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// a chain link block lying along t (alternate links turned 90 degrees)
const link = (parent, p, t, k, s, mat) => {
  const m = put(parent, box(0.14 * s, 0.14 * s, 0.34 * s), mat || (k % 4 === 2 ? GF : IRON), p);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(Math.max(-1, Math.min(1, t.y))), Math.atan2(t.x, t.z), k % 2 ? Math.PI / 4 : 0);
  return m;
};
// ---- THE SHROUD: chest + a robe flaring in steps, the hem torn into ragged points
put(root, box(2.4, 2.4, 2.2), CL, [0, 4.5, 0.1]);
put(root, box(2.8, 1.0, 2.6), CL2, [0, 3.35, 0.12]);
put(root, box(3.3, 1.0, 3.0), CL4, [0, 2.45, 0.15]);
for (let k = 0; k < 12; k++) { // ragged hem points round the robe
  const a = (k / 12) * Math.PI * 2 + 0.1;
  const len = [0.75, 0.45, 0.62, 0.38][k % 4];
  const c = Math.cos(a), s = Math.sin(a);
  const r = 1.45 / Math.max(Math.abs(c), Math.abs(s)) * 1.0;
  put(root, slope(0.6, 0.25, len), k % 2 ? CL2 : CL4, [c * Math.min(r, 1.85) * 0.92, 1.95 - len * 0.1, 0.15 + s * Math.min(r, 1.85) * 0.92], [-Math.PI / 2, -a + Math.PI / 2, 0]).rotation.order = 'YXZ';
}
// torn cloth strips down the robe (darker folds)
[-1, 1].forEach((sd) => {
  [-0.7, 0.2, 0.9].forEach((z, k) => put(root, box(0.08, 2.0 - k * 0.3, 0.32), k % 2 ? CL3 : CL4, [sd * (1.22 + (2.0 - k * 0.3 > 1.8 ? 0.05 : 0)), 3.6 - k * 0.15, z]));
  put(root, box(0.3, 1.6, 0.08), CL3, [sd * 0.75, 3.3, -1.21]);
});
// spiked shoulder mantle
[-1, 1].forEach((sd) => {
  put(root, box(1.0, 0.55, 2.0), CL3, [sd * 1.0, 5.5, 0.1]);
  [[-0.55, 0.65], [0.1, 0.8], [0.7, 0.55]].forEach(([z, l]) => put(root, slope(0.22, 0.22, l), IRON2, [sd * (1.5 + l * 0.4), 5.62, z], [0.35, sd * Math.PI / 2 + Math.PI, 0]));
});
// ---- THE HOOD: a big stepped cowl around a void face, a drooping pointed peak
put(root, box(2.3, 2.0, 2.2), CL3, [0, 6.4, 0.15]);
put(root, box(1.6, 0.6, 1.6), CL3, [0, 7.5, 0.35]);
put(root, box(1.0, 0.55, 1.1), CL3, [0, 7.95, 0.75]);
put(root, box(0.6, 0.45, 0.7), CL, [0, 8.2, 1.25]);
put(root, slope(0.4, 0.35, 0.6), CL, [0, 8.15, 1.8], [Math.PI, 0, 0]);
put(root, box(2.0, 0.3, 0.3), CL, [0, 7.35, -0.95]); // the rim of the cowl round the face
[-1, 1].forEach((sd) => put(root, box(0.3, 1.9, 0.3), CL, [sd * 0.9, 6.35, -0.95]));
put(root, box(1.55, 1.75, 0.1), VOID, [0, 6.35, -0.92]);
// the face in the darkness: narrow angled glowing eyes, a jagged glowing maw
[-1, 1].forEach((sd) => {
  put(root, box(0.48, 0.1, 0.06), GF, [sd * 0.36, 6.75, -0.99], [0, 0, sd * 0.4]);
  put(root, box(0.14, 0.07, 0.05), GW, [sd * 0.27, 6.71, -1.02], [0, 0, sd * 0.4]);
  put(root, box(0.22, 0.06, 0.05), GP, [sd * 0.5, 6.5, -0.99], [0, 0, sd * 0.3]); // (a smaller second pair)
});
put(root, box(0.85, 0.24, 0.06), GF, [0, 5.95, -0.99]);
for (let k = -3; k <= 3; k++) {
  put(root, slope(0.08, 0.08, k % 2 ? 0.2 : 0.27), BONE, [k * 0.12, 6.02, -1.04], [-Math.PI / 2, 0, 0]);
  put(root, slope(0.08, 0.08, k % 2 ? 0.18 : 0.24), BONE, [k * 0.12 + 0.06, 5.87, -1.04], [Math.PI / 2, 0, 0]);
}
// ---- CURSED CHAINS wrapped round the body (iron links, a few glowing), a padlock at the front
{
  const n = 26;
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1), a = -0.6 - u * Math.PI * 1.6;
    const y = 5.1 - u * 2.2, r = (y > 3.85 ? 1.32 : y > 2.85 ? 1.55 : 1.78) * (1 + 0.25 * Math.abs(Math.sin(2 * a)));
    const p = [Math.sin(a) * r * 1.0, y, 0.1 - Math.cos(a) * r];
    const t = V(Math.cos(a), -2.2 / (Math.PI * 1.6 * r), Math.sin(a)).normalize();
    link(root, p, t, k, 1);
  }
}
put(root, box(0.45, 0.5, 0.2), IRON2, [-0.05, 3.25, -1.45]);
put(root, box(0.3, 0.08, 0.08), IRON, [-0.05, 3.62, -1.45]);
[-1, 1].forEach((sd) => put(root, box(0.08, 0.2, 0.08), IRON, [-0.05 + sd * 0.12, 3.52, -1.45]));
put(root, box(0.12, 0.16, 0.06), GF, [-0.05, 3.2, -1.57]);
// ---- TATTERED TRAIL (sways) off the back of the shroud
const tail = joint('Tail', [0, 3.2, 1.3], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.6 });
[[[0, 3.5, 1.3], [0.3, 3.0, 2.0], 1.3, 0.6], [[0.3, 3.0, 2.0], [0.9, 2.65, 2.6], 0.9, 0.45], [[0.9, 2.65, 2.6], [1.4, 2.8, 3.05], 0.5, 0.3]].forEach(([a, b, w, d], i) => {
  seg(tail, a, b, w, d, i % 2 ? CL4 : CL2);
  put(tail, slope(w * 0.5, 0.2, 0.5 - i * 0.08), CL4, [b[0], b[1] - 0.35, b[2]], [-Math.PI / 2, 0, 0]);
});
put(tail, slope(0.18, 0.18, 0.45), GP, [1.6, 2.95, 3.3], [0.3, Math.PI + 0.6, 0]);
// ---- THE REACHING CLAW (ArmN): a tattered sleeve and long bone fingers with glowing tips
const armN = joint('ArmN', [-1.25, 4.9, -0.15], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.4 });
seg(armN, [-1.3, 4.9, -0.1], [-1.8, 4.15, -1.15], 0.65, 0.65, CL);
put(armN, box(0.95, 0.65, 0.9), CL2, [-1.85, 4.05, -1.3], [-0.6, 0, -0.3]); // sleeve cuff
for (let k = 0; k < 3; k++) put(armN, slope(0.22, 0.12, 0.4), CL4, [-2.15 + k * 0.28, 3.6, -1.35], [-Math.PI / 2, 0, 0]);
put(armN, box(0.45, 0.28, 0.45), BONE2, [-1.9, 3.95, -1.65]);
for (let k = 0; k < 4; k++) {
  const x = -2.08 + k * 0.13;
  seg(armN, [x, 3.95, -1.75], [x - 0.04, 3.92, -2.15], 0.09, 0.09, BONE);
  seg(armN, [x - 0.04, 3.92, -2.15], [x, 3.55, -2.45], 0.08, 0.08, BONE);
  put(armN, box(0.08, 0.15, 0.08), GF, [x, 3.45, -2.47]);
}
seg(armN, [-1.72, 3.95, -1.7], [-1.5, 3.95, -2.05], 0.08, 0.08, BONE); // thumb claw
// ---- THE LANTERN ARM (ArmP) holding the lantern out
const armP = joint('ArmP', [1.25, 4.9, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
seg(armP, [1.3, 4.9, -0.05], [2.1, 4.45, -0.6], 0.65, 0.65, CL);
put(armP, box(0.85, 0.9, 0.85), CL2, [2.15, 4.4, -0.7]);
for (let k = 0; k < 3; k++) put(armP, slope(0.2, 0.12, 0.35), CL4, [2.2 + (k - 1) * 0.25, 3.82, -0.7], [-Math.PI / 2, 0, 0]);
put(armP, box(0.4, 0.3, 0.42), BONE2, [2.38, 4.35, -1.0]);
for (let k = 0; k < 4; k++) seg(armP, [2.28 + k * 0.05, 4.32, -1.15 + k * 0.08], [2.36 + k * 0.05, 4.1, -1.12 + k * 0.08], 0.08, 0.08, BONE);
// ---- THE GHOST-FIRE LANTERN (swings): spiked iron cage, green ghost-fire, a tiny skull
const LX = 2.38, LZ = -0.95;
const lan = joint('Lantern', [LX, 4.1, LZ], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.5 });
for (let k = 0; k < 3; k++) link(lan, [LX, 3.95 - k * 0.22, LZ], V(0, 1, 0), k, 0.9, IRON);
put(lan, box(0.9, 0.18, 0.9), IRON2, [LX, 3.2, LZ]); // stepped roof
put(lan, box(0.6, 0.18, 0.6), IRON2, [LX, 3.36, LZ]);
put(lan, box(0.32, 0.16, 0.32), IRON2, [LX, 3.5, LZ]);
put(lan, slope(0.14, 0.14, 0.3), IRON, [LX, 3.7, LZ], [Math.PI / 2, 0, 0]);
put(lan, box(1.05, 0.12, 1.05), IRON, [LX, 3.07, LZ]);
put(lan, box(0.75, 0.75, 0.75), GLASS, [LX, 2.62, LZ]); // glass lit by the ghost-fire
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dz]) => {
  put(lan, box(0.1, 0.85, 0.1), IRON, [LX + dx * 0.42, 2.62, LZ + dz * 0.42]);
  put(lan, slope(0.1, 0.1, 0.32), IRON2, [LX + dx * 0.62, 3.1, LZ + dz * 0.62], [0.3, Math.atan2(-dx, -dz), 0]).rotation.order = 'YXZ';
});
put(lan, box(1.0, 0.18, 1.0), IRON, [LX, 2.18, LZ]);
put(lan, slope(0.22, 0.22, 0.5), IRON2, [LX, 1.9, LZ], [-Math.PI / 2, 0, 0]);
put(lan, box(0.4, 0.45, 0.4), GF, [LX, 2.62, LZ], [0, Math.PI / 4, 0]); // the ghost-fire
put(lan, slope(0.3, 0.3, 0.45), GF, [LX, 3.05, LZ], [Math.PI / 2, 0, 0]);
put(lan, box(0.2, 0.2, 0.2), GW, [LX, 2.55, LZ]);
put(lan, box(0.28, 0.26, 0.26), BONE, [LX - 0.05, 2.35, LZ - 0.52]); // a tiny skull
[-1, 1].forEach((sd) => put(lan, box(0.06, 0.06, 0.04), GF, [LX - 0.05 + sd * 0.07, 2.37, LZ - 0.66]));
// ---- BROKEN CHAINS (orbit) with shackles on their ends
const chains = joint('Chains', [0, 4.2, 0.1], { type: 'move', axis: [0, 1, 0], spin: 0.55 });
[[1.0, 0.25, 5.3], [4.1, -0.3, 2.9]].forEach(([a0, tilt, y0]) => {
  const n = 9, RR = 3.2;
  for (let k = 0; k < n; k++) {
    const a = a0 + k * 0.12;
    const p = V(Math.cos(a) * RR, Math.sin(k * 0.6) * 0.12, Math.sin(a) * RR).applyAxisAngle(V(1, 0, 0), tilt);
    const t = V(-Math.sin(a), 0, Math.cos(a)).applyAxisAngle(V(1, 0, 0), tilt);
    link(chains, [p.x, y0 + p.y, 0.1 + p.z], t, k, 1.25);
  }
  const ae = a0 + n * 0.12 + 0.12;
  const pe = V(Math.cos(ae) * RR, 0, Math.sin(ae) * RR).applyAxisAngle(V(1, 0, 0), tilt);
  const sc = [pe.x, y0 + pe.y, 0.1 + pe.z];
  [[0, 0.28], [0, -0.28], [0.28, 0], [-0.28, 0]].forEach(([dx, dy]) => put(chains, box(dx ? 0.14 : 0.6, dy ? 0.14 : 0.6, 0.18), IRON2, [sc[0] + dx * Math.sin(ae), sc[1] + dy, sc[2] - dx * Math.cos(ae)], [0, -ae + Math.PI / 2, 0]));
  put(chains, slope(0.14, 0.14, 0.3), IRON, [sc[0], sc[1] + 0.48, sc[2]], [Math.PI / 2, 0, 0]);
});
// ---- GHOST SKULLS (orbit the other way) with burning eyes + ghost-flame trails
const skulls = joint('Skulls', [0, 4.4, 0.1], { type: 'move', axis: [0, 1, 0], spin: -0.45 });
[[0.5, 2.7, 6.3], [1.9, 2.9, 3.8], [3.3, 2.8, 5.2]].forEach(([a, RR, y]) => {
  const c = [Math.cos(a) * RR, y, 0.1 + Math.sin(a) * RR];
  const out = V(Math.cos(a), 0, Math.sin(a)), tng = V(-Math.sin(a), 0, Math.cos(a));
  const at = (f, u, s) => [c[0] + out.x * f + tng.x * s, c[1] + u, c[2] + out.z * f + tng.z * s];
  const ry = Math.atan2(out.x, out.z);
  put(skulls, box(0.55, 0.5, 0.55), BONE, c, [0, ry, 0]);
  put(skulls, box(0.38, 0.2, 0.32), BONE2, at(0.12, -0.32, 0), [0, ry, 0]);
  [-1, 1].forEach((sd) => put(skulls, box(0.12, 0.1, 0.06), GF, at(0.28, 0.02, sd * 0.13), [0, ry, 0]));
  put(skulls, slope(0.3, 0.3, 0.7), GP, at(-0.55, 0, 0), [0, ry, 0]);
});
// ---- SIGIL RING (spins) behind its head: a spiked ring of violet light blocks
const halo = joint('Halo', [0, 6.6, 1.3], { type: 'move', axis: [0, 0, 1], spin: 0.9 });
for (let k = 0; k < 20; k++) {
  const a = (k / 20) * Math.PI * 2;
  put(halo, box(0.44, 0.14, 0.14), GP, [Math.cos(a) * 1.45, 6.6 + Math.sin(a) * 1.45, 1.3], [0, 0, a + Math.PI / 2]);
  if (k % 2 === 0) put(halo, box(0.3, 0.08, 0.08), GF, [Math.cos(a) * 1.12, 6.6 + Math.sin(a) * 1.12, 1.3], [0, 0, a + Math.PI / 2]);
}
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2, l = k % 2 ? 0.3 : 0.55;
  seg(halo, [Math.cos(a) * 1.45, 6.6 + Math.sin(a) * 1.45, 1.3], [Math.cos(a) * (1.45 + l), 6.6 + Math.sin(a) * (1.45 + l), 1.3], 0.12, 0.12, k % 2 ? GP : IRON2);
}
// ---- VFX
fx('Lantern', [LX, 2.6, LZ], 'flame', { color: 0x3dffc8, color2: 0xb0ffe8, rate: 18, size: [0.45, 0.05], light: 8 });
fx('body', [0, 4.2, 0.1], 'souls', { onPart: true, color: 0x6affd8, color2: 0xa040ff, rate: 6 });
fx('body', [0, 2.0, 0.15], 'smoke', { color: 0x2a2040, color2: 0x0c0818, rate: 6, size: [0.6, 1.8], accel: [0, 0.2, 0] });
fx('body', [0, 4.3, 0.1], 'aura', { onPart: true, color: 0x7a2aff, color2: 0x1a0a3a, rate: 4 });
fx('Chains', [0, 4.2, 0.1], 'embers', { onPart: true, color: 0x3dffc8, color2: 0xa040ff, rate: 8 });
// ---- ITS OWN TRICKS
act('Lantern Lash', 2.0, [
  { p: 'Lantern', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 2.0 },
]);
act('Wraith Shriek', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.5, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.6, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0.3, t1: 1.6 },
  { p: 'Halo', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0.3, t1: 1.8 },
]);
act('Soul Reap', 1.6, [
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'ArmN', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.5, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'Skulls', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Phantom Phase', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Chains', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Skulls', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Lantern', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
]);
// ==== MODEL END
