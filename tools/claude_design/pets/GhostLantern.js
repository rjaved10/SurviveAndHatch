// META {"name":"Ghost Lantern","rarity":"Cosmic","egg":"Shadow","anim":"Ghost","accent":"#3dffc8","bg":"#0a0814","cam":[0,4.6,17],"look":[0,4.2,0]}
// ==== MODEL START
// GHOST LANTERN (COSMIC): a wraith lantern-bearer. A tall hooded shroud of tattered midnight cloth, its hem torn
// into ragged points. Inside the pointed hood: only darkness, two narrow glowing eyes and a jagged glowing maw.
// One skeletal claw reaches out, the other holds up a spiked iron lantern burning with green ghost-fire. Cursed
// chains wrap its body; broken chains with shackles orbit it, three little ghost skulls circle with burning
// eyes, and a spiked sigil ring turns behind its head.
const CL = S(0x231b38), CL2 = S(0x18122a), CL3 = S(0x2e2448), CL4 = S(0x100b1e), VOID = P(0x030207);
const IRON = S(0x2c2b33), IRON2 = S(0x1b1a21), BONE = S(0xd6cdb4), BONE2 = S(0xa69c84);
const GF = G(0x3dffc8), GP = G(0xa040ff), GW = G(0xcafff0);
// ---- THE SHROUD: chest + a flared robe, the hem torn into ragged points
put(root, blob(1.35, 1.5, 1.25, 2), CL, [0, 4.35, 0.1]);
const robe = new T.CylinderGeometry(1.3, 1.95, 2.3, 10, 1, true);
put(root, robe, CL2, [0, 3.1, 0.15]);
put(root, new T.CylinderGeometry(1.3, 1.3, 0.3, 10), CL2, [0, 4.2, 0.15]); // (closes the robe top)
for (let k = 0; k < 15; k++) {
  const a = (k / 15) * Math.PI * 2 + 0.1;
  const r = 1.85;
  const len = [0.75, 0.45, 0.62, 0.38, 0.7][k % 5];
  spike(root, [Math.cos(a) * r, 2.05, 0.15 + Math.sin(a) * r], [Math.cos(a) * 0.25, -1, Math.sin(a) * 0.25], len, 0.38, k % 2 ? CL2 : CL4, 4);
}
// torn cloth strips down the robe (darker folds)
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2;
  limb(root, [Math.cos(a) * 1.32, 4.1, 0.15 + Math.sin(a) * 1.32], [Math.cos(a) * 1.92, 2.0, 0.15 + Math.sin(a) * 1.92], 0.16, 0.22, k % 2 ? CL4 : CL3, 4);
}
// spiked shoulder mantle
[-1, 1].forEach((sd) => {
  put(root, blob(0.75, 0.42, 0.8, 1), CL3, [sd * 1.05, 4.95, 0.1], [0, 0, sd * -0.4]);
  [[-0.35, 0.65], [0.15, 0.8], [0.6, 0.55]].forEach(([z, l]) => spike(root, [sd * 1.35, 5.0, z], [sd * 1, 0.55, 0.15], l, 0.14, IRON2, 4));
});
// ---- THE HOOD: a big pointed cowl around a void face
put(root, blob(1.22, 1.2, 1.18, 2), CL3, [0, 5.75, 0.15]);
const pk = curvePts([[0, 6.6, 0.3], [0, 7.25, 0.65], [0, 7.6, 1.25], [0, 7.45, 1.75]], 5);
chain(root, pk, 0.65, 0.08, CL3, 7); // the drooping hood peak
const rim = new T.TorusGeometry(0.9, 0.2, 5, 14);
rim.scale(1, 1.18, 1);
put(root, rim, CL, [0, 5.55, -0.95], [0.18, 0, 0]);
put(root, blob(0.86, 1.02, 0.4, 1), VOID, [0, 5.55, -0.92], [0.18, 0, 0]);
// the face in the darkness: narrow angled glowing eyes, a jagged glowing maw
[-1, 1].forEach((sd) => {
  put(root, blob(0.32, 0.065, 0.08, 1), GF, [sd * 0.34, 5.85, -1.36], [0, sd * 0.2, sd * 0.45]);
  put(root, blob(0.06, 0.045, 0.04, 0), GW, [sd * 0.25, 5.81, -1.42]);
  put(root, blob(0.12, 0.035, 0.05, 0), GP, [sd * 0.5, 5.62, -1.3], [0, 0, sd * 0.3]); // (a smaller second pair)
});
put(root, blob(0.42, 0.14, 0.08, 1), GF, [0, 5.15, -1.33]);
for (let k = -3; k <= 3; k++) {
  spike(root, [k * 0.12, 5.3, -1.38], [0, -1, -0.15], k % 2 ? 0.2 : 0.27, 0.05, BONE, 3);
  spike(root, [k * 0.12 + 0.06, 5.0, -1.36], [0, 1, -0.15], k % 2 ? 0.18 : 0.24, 0.045, BONE, 3);
}
// ---- CURSED CHAINS wrapped round the body (iron links, a few glowing), a padlock at the front
const link = (parent, p, tng, k, big) => {
  const m = put(parent, new T.TorusGeometry(big ? 0.19 : 0.16, 0.055, 4, 8), k % 4 === 2 ? GF : IRON, p);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), tng);
  if (k % 2) m.rotateOnAxis(V(0, 1, 0), Math.PI / 2);
  return m;
};
const wrap = curvePts([[1.45, 4.9, -0.2], [0.6, 4.25, -1.3], [-0.6, 3.6, -1.42], [-1.6, 3.15, -0.6], [-1.75, 2.9, 0.5], [-0.8, 2.75, 1.55], [0.8, 2.6, 1.55]], 22);
wrap.forEach((p, i) => {
  const a = wrap[Math.max(0, i - 1)], b = wrap[Math.min(wrap.length - 1, i + 1)];
  link(root, p, V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), i, false);
});
put(root, box(0.42, 0.48, 0.18), IRON2, [-0.05, 3.25, -1.55]);
put(root, new T.TorusGeometry(0.15, 0.05, 4, 8, Math.PI), IRON, [-0.05, 3.5, -1.55]);
put(root, box(0.12, 0.16, 0.06), GF, [-0.05, 3.2, -1.66]);
// ---- TATTERED TRAIL (sways) off the back of the shroud
const tail = joint('Tail', [0, 3.2, 1.3], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.6 });
const tp = curvePts([[0, 3.6, 1.15], [0.3, 3.0, 2.0], [0.9, 2.65, 2.6], [1.4, 2.8, 3.05]], 8);
chain(tail, tp, 0.75, 0.12, CL2, 7);
[[3, 0.5], [5, 0.4], [7, 0.32]].forEach(([i, l]) => spike(tail, tp[i], [0.2, -1, 0.3], l, 0.2, CL4, 4));
spike(tail, tp[tp.length - 1], [0.6, 0.3, 0.8], 0.45, 0.1, GP, 4);
// ---- THE REACHING CLAW (ArmN): a tattered sleeve and long bone fingers with glowing tips
const armN = joint('ArmN', [-1.25, 4.65, -0.15], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.4 });
limb(armN, [-1.2, 4.7, -0.1], [-1.75, 4.15, -1.15], 0.32, 0.38, CL, 6);
put(armN, new T.CylinderGeometry(0.5, 0.36, 0.55, 7, 1, true), CL2, [-1.82, 4.05, -1.3], [-1.0, 0, -0.45]); // (sleeve cuff)
for (let k = 0; k < 3; k++) spike(armN, [-1.9 + k * 0.12, 3.85, -1.38], [0, -1, 0.1], 0.4, 0.12, CL4, 4);
put(armN, blob(0.22, 0.14, 0.24, 1), BONE2, [-1.9, 3.95, -1.6]);
for (let k = 0; k < 4; k++) {
  const x = -2.08 + k * 0.13;
  const f = curvePts([[x, 3.95, -1.72], [x - 0.04, 3.92, -2.15], [x - 0.02, 3.68, -2.45], [x, 3.4, -2.48]], 3);
  chain(armN, f, 0.055, 0.035, BONE, 4);
  spike(armN, f[3], [0, -1, -0.3], 0.18, 0.035, GF, 3);
}
spike(armN, [-1.72, 3.95, -1.68], [0.6, 0.0, -1], 0.35, 0.05, BONE, 3); // (thumb claw)
// ---- THE LANTERN ARM (ArmP) holding the lantern out
const armP = joint('ArmP', [1.25, 4.65, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
limb(armP, [1.2, 4.7, -0.05], [2.05, 4.45, -0.6], 0.32, 0.38, CL, 6);
put(armP, new T.CylinderGeometry(0.48, 0.36, 0.5, 7, 1, true), CL2, [2.15, 4.4, -0.7], [0, 0, 1.2]);
for (let k = 0; k < 3; k++) spike(armP, [2.2, 4.2, -0.55 - k * 0.15], [0.2, -1, 0], 0.35, 0.11, CL4, 4);
put(armP, blob(0.2, 0.16, 0.22, 1), BONE2, [2.35, 4.35, -0.9]);
for (let k = 0; k < 4; k++) chain(armP, [[2.28 + k * 0.05, 4.32, -1.05 + k * 0.06], [2.36 + k * 0.05, 4.12, -1.08 + k * 0.06], [2.36 + k * 0.05, 4.05, -0.92 + k * 0.06]], 0.05, 0.035, BONE, 4);
// ---- THE GHOST-FIRE LANTERN (swings): spiked iron cage, green ghost-fire
const LX = 2.38, LZ = -0.95;
const lan = joint('Lantern', [LX, 4.1, LZ], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.5 });
for (let k = 0; k < 3; k++) link(lan, [LX, 3.95 - k * 0.2, LZ], V(0, 1, 0), k, false);
put(lan, cone(0.5, 0.42, 6), IRON2, [LX, 3.3, LZ]); // roof
spike(lan, [LX, 3.48, LZ], [0, 1, 0], 0.25, 0.06, IRON, 4);
put(lan, new T.CylinderGeometry(0.55, 0.55, 0.12, 6), IRON, [LX, 3.08, LZ]);
put(lan, new T.CylinderGeometry(0.4, 0.44, 0.75, 6), G(0x1a9e80), [LX, 2.66, LZ]); // (glass lit by the ghost-fire)
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  limb(lan, [LX + Math.cos(a) * 0.48, 3.05, LZ + Math.sin(a) * 0.48], [LX + Math.cos(a) * 0.48, 2.25, LZ + Math.sin(a) * 0.48], 0.05, 0.05, IRON, 4);
  spike(lan, [LX + Math.cos(a) * 0.55, 3.08, LZ + Math.sin(a) * 0.55], [Math.cos(a), 0.3, Math.sin(a)], 0.3, 0.06, IRON2, 4); // roof spikes
}
put(lan, new T.CylinderGeometry(0.55, 0.45, 0.2, 6), IRON, [LX, 2.18, LZ]);
spike(lan, [LX, 2.08, LZ], [0, -1, 0], 0.5, 0.14, IRON2, 4);
// the ghost-fire: a fat flame bursting through the glass, a hot core
put(lan, blob(0.3, 0.36, 0.3, 1), GF, [LX, 2.6, LZ]);
spike(lan, [LX, 2.75, LZ], [0, 1, 0], 0.4, 0.2, GF, 5);
put(lan, ball(0.15, 1), GW, [LX, 2.52, LZ]);
// a tiny skull hanging on the lantern
put(lan, ball(0.15, 1), BONE, [LX - 0.05, 2.35, LZ - 0.52]);
[-1, 1].forEach((sd) => put(lan, ball(0.04, 0), GF, [LX - 0.05 + sd * 0.06, 2.37, LZ - 0.66]));
// ---- BROKEN CHAINS (orbit) with shackles on their ends
const chains = joint('Chains', [0, 4.2, 0.1], { type: 'move', axis: [0, 1, 0], spin: 0.55 });
[[1.0, 0.25, 5.3], [4.1, -0.3, 2.9]].forEach(([a0, tilt, y0]) => {
  const n = 9, RR = 3.2;
  for (let k = 0; k < n; k++) {
    const a = a0 + k * 0.12;
    const p = V(Math.cos(a) * RR, Math.sin(k * 0.6) * 0.12, Math.sin(a) * RR).applyAxisAngle(V(1, 0, 0), tilt);
    const t = V(-Math.sin(a), 0, Math.cos(a)).applyAxisAngle(V(1, 0, 0), tilt);
    link(chains, [p.x, y0 + p.y, 0.1 + p.z], t, k, true);
  }
  const ae = a0 + n * 0.12 + 0.1;
  const pe = V(Math.cos(ae) * RR, 0, Math.sin(ae) * RR).applyAxisAngle(V(1, 0, 0), tilt);
  put(chains, new T.TorusGeometry(0.32, 0.1, 5, 10), IRON2, [pe.x, y0 + pe.y, 0.1 + pe.z], [0, -ae, 0]);
  spike(chains, [pe.x, y0 + pe.y + 0.3, 0.1 + pe.z], [0, 1, 0], 0.25, 0.07, IRON, 4);
});
// ---- GHOST SKULLS (orbit the other way) with burning eyes
const skulls = joint('Skulls', [0, 4.4, 0.1], { type: 'move', axis: [0, 1, 0], spin: -0.45 });
[[0.5, 2.7, 6.3], [1.9, 2.9, 3.8], [3.3, 2.8, 5.2]].forEach(([a, RR, y]) => {
  const c = [Math.cos(a) * RR, y, 0.1 + Math.sin(a) * RR];
  const out = V(Math.cos(a), 0, Math.sin(a)); // (they face outward as they circle)
  const tng = V(-Math.sin(a), 0, Math.cos(a));
  const at = (f, u, s) => [c[0] + out.x * f + tng.x * s, c[1] + u, c[2] + out.z * f + tng.z * s];
  put(skulls, blob(0.3, 0.28, 0.3, 1), BONE, c);
  put(skulls, blob(0.2, 0.12, 0.18, 1), BONE2, at(0.12, -0.22, 0));
  [-1, 1].forEach((sd) => put(skulls, blob(0.07, 0.05, 0.05, 0), GF, at(0.27, 0.02, sd * 0.11)));
  spike(skulls, at(-0.25, 0, 0), [-out.x, 0.1, -out.z], 0.6, 0.18, GP, 4); // (a ghost-flame trail)
});
// ---- SIGIL RING (spins) behind its head: a spiked ring of violet light
const halo = joint('Halo', [0, 5.9, 1.15], { type: 'move', axis: [0, 0, 1], spin: 0.9 });
put(halo, new T.TorusGeometry(1.35, 0.08, 5, 28), GP, [0, 5.9, 1.15]);
put(halo, new T.TorusGeometry(1.05, 0.04, 4, 24), GF, [0, 5.9, 1.15]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  spike(halo, [Math.cos(a) * 1.35, 5.9 + Math.sin(a) * 1.35, 1.15], [Math.cos(a), Math.sin(a), 0], k % 2 ? 0.3 : 0.55, 0.1, k % 2 ? GP : IRON2, 4);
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
