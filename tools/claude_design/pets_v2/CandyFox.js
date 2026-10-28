// META {"name":"Candy Fox","rarity":"Cosmic","egg":"Candy","anim":"Fox","accent":"#ff3d8a","bg":"#140608","cam":[9,5.5,-13],"look":[0,3.0,0.3]}
// ==== MODEL START
// CANDY FOX v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A sugar-crazed demon fox, crouched low
// and wide: a dark-chocolate hide (chest hump / middle / hips in three shades) with a cherry saddle, cherry chevrons
// down its flanks and melted chocolate drips (bars ending in drops), a ridge of glowing ROCK-CANDY crystal prisms
// erupting from its spine. A broad block skull with a short brutal stepped muzzle, a dropped jaw over a molten-candy
// gullet, glowing hard-candy fang slopes, narrow burning pink slit eyes under heavy scowling brow slabs, armoured
// jowl plates with cream spikes, slope ears and two hooked CANDY-CANE HORNS of striped bars curling back. Its one huge
// tail arches over its back like a scorpion's (banded blocks, slope spikes) and ends in a spiked LOLLIPOP MACE with a
// glowing spiral. Three spinning peppermint saw blades orbit it and a ring of wrapped bonbons spins over its head.
const CHOC = S(0x3a1e16), CHOC2 = S(0x26120c), CHOC3 = S(0x4c2a1e), CHER = S(0x8a1428), CHER2 = S(0x5e0c1a);
const CREAM = S(0xe8c8a8), PINK = S(0xd84a7a), PINK2 = S(0xa82a5a), MINT = S(0x3aa88a), CLAW = S(0x1a0a0a);
const DARK = P(0x0a0304);
const GP = G(0xff3d8a), GM = G(0x3dffb4), GW = G(0xffe0f0);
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
// a rock-candy crystal prism with a glowing core poking out of its top (the core is now just its top end sunk into
// the prism - it used to run the whole length inside it, its bottom face fighting the prism's). ytop: lift the base
// along dir up onto a slab whose top is at ytop (the tip stays where it was) - they used to stab through the slabs
const crystal = (parent, p, dir, len, w, k, ytop) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const e = [p[0] + d.x * len, p[1] + d.y * len, p[2] + d.z * len];
  if (ytop != null && p[1] < ytop - 0.02) { const t = (ytop - 0.02 - p[1]) / d.y; p = [p[0] + d.x * t, p[1] + d.y * t, p[2] + d.z * t]; }
  bar(parent, p, e, w, k % 2 ? MINT : PINK);
  bar(parent, [e[0] - d.x * 0.05, e[1] - d.y * 0.05, e[2] - d.z * 0.05], [e[0] + d.x * 0.18, e[1] + d.y * 0.18, e[2] + d.z * 0.18], w * 0.5, k % 2 ? GM : GP);
  tip(parent, [e[0] + d.x * 0.15, e[1] + d.y * 0.15, e[2] + d.z * 0.15], dir, w * 0.9, w * 0.5, k % 2 ? GM : GP);
};
// ---- BODY: crouched, a big shoulder hump, low back; cherry saddle + belly
put(root, box(2.5, 1.9, 1.4), CHOC3, [0, 2.55, -0.6]); // chest
put(root, box(2.1, 0.45, 1.2), CHOC3, [0, 3.65, -0.6]); // shoulder hump
put(root, box(2.2, 1.56, 1.3), CHOC, [0, 2.42, 0.65]); // middle (bottom 0.04 up: it shared the chest's bottom face)
put(root, box(2.3, 1.6, 1.0), CHOC, [0, 2.4, 1.6]); // hips
put(root, box(1.5, 0.14, 2.3), CHER2, [0, 3.24, 1.0]); // cherry saddle
put(root, box(1.7, 0.14, 1.0), CHER2, [0, 3.9, -0.6]);
put(root, box(1.7, 0.3, 2.86), CHER, [0, 1.5, 0.48]); // cherry belly
put(root, box(1.6, 1.3, 0.12), CHER, [0, 2.3, -1.33]); // chest plate
[-1, 1].forEach((sd) => {
  // cherry chevrons down the flanks
  [0.35, 0.85, 1.45].forEach((z, i) => {
    const x = sd * (i === 2 ? 1.19 : 1.14);
    put(root, box(0.08, 0.7, 0.18), CHER2, [x, 2.5, z - 0.1], [0.45, 0, 0]);
    put(root, box(0.08, 0.7, 0.18), CHER2, [x, 2.5, z + 0.1], [-0.45, 0, 0]);
  });
  // melted chocolate: a rim along the top of the flank + drips running down
  put(root, box(0.12, 0.22, 3.1), CHOC2, [sd * 1.2, 3.1, 0.6]);
  [[-0.9, 0.48], [-0.15, 0.6], [0.55, 1.0], [1.3, 0.48]].forEach(([z, l]) => { // (the front + back drips end above the thighs, they ran down inside them)
    const x = sd * (z < -0.3 ? 1.29 : z > 1.0 ? 1.2 : 1.15);
    put(root, box(0.14, l, 0.18), CHOC2, [x, 3.1 - l / 2, z]);
    put(root, box(0.2, 0.2, 0.24), CHOC2, [x, 3.0 - l, z]);
  });
});
// glowing rock-candy crystals erupting from the spine
[[-0.9, 3.85, 1.15], [-0.3, 3.85, 1.35], [0.4, 3.3, 1.05], [1.0, 3.3, 0.9], [1.6, 3.25, 0.7]].forEach(([z, y, l], i) => {
  const yt = z < -0.1 ? 3.97 : 3.31; // on the shoulder slab / the cherry saddle
  crystal(root, [0, y - 0.1, z], [0, 1, 0.35], l, 0.36, i, yt);
  [-1, 1].forEach((sd) => crystal(root, [sd * 0.55, y - 0.15, z + 0.1], [sd * 0.7, 1, 0.3], l * 0.6, 0.24, i + 1, yt));
});
// ---- LEGS: short, thick, planted wide; cherry cuffs, black claws with glowing candy tips
[[-0.85, 'F'], [1.45, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.0;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 1.15, 2.4, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    put(L, box(0.8, 1.1, fb === 'F' ? 0.85 : 1.0), CHOC3, [sd * 1.15, 1.85, z]); // thigh / shoulder
    put(L, box(0.6, 1.1, 0.62), CHOC, [sd * 1.22, 0.85, z - 0.1]); // shin
    put(L, box(0.7, 0.18, 0.72), CHER, [sd * 1.22, 0.62, z - 0.1]); // cherry cuff
    put(L, box(0.76, 0.32, 0.9), CHOC2, [sd * 1.22, 0.16, z - 0.22]); // paw
    [-0.24, 0, 0.24].forEach((dx) => {
      tip(L, [sd * 1.22 + dx, 0.12, z - 0.62], [0, -0.15, -1], 0.4, 0.14, CLAW);
      put(L, box(0.08, 0.08, 0.08), GP, [sd * 1.22 + dx, 0.24, z - 0.6]);
    });
    if (fb === 'F') crystal(L, [sd * 1.5, 1.95, z + 0.05], [sd * 1, 0.6, 0.2], 0.5, 0.18, 1); // elbow crystal
  });
});
// ---- TAIL (sways): arched over its back like a scorpion's - banded blocks + slope spikes, a spiked lollipop mace
const tail = joint('Tail', [0, 2.75, 1.95], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 1.4 });
const TP = [[0, 2.8, 1.95], [0, 3.55, 2.7], [0, 4.5, 3.05], [0, 5.4, 2.8], [0, 5.95, 2.2]];
for (let i = 0; i < TP.length - 1; i++) {
  const w = 0.82 - i * 0.1;
  bar(tail, TP[i], TP[i + 1], w, i % 2 ? CHOC3 : CHOC);
  if (i > 0) {
    put(tail, box(w + 0.05, w + 0.05, w + 0.05), CHOC2, TP[i]);
    const d = V(TP[i + 1][0] - TP[i - 1][0], TP[i + 1][1] - TP[i - 1][1], TP[i + 1][2] - TP[i - 1][2]).normalize().multiplyScalar(0.09);
    bar(tail, [TP[i][0] - d.x, TP[i][1] - d.y, TP[i][2] - d.z], [TP[i][0] + d.x, TP[i][1] + d.y, TP[i][2] + d.z], w + 0.16, i % 2 ? PINK : CREAM); // band
    tip(tail, [0, TP[i][1] + 0.2, TP[i][2] + 0.3], [0, 0.6, 1], 0.6, 0.22, PINK2);
  }
}
const LC = [0, 6.45, 1.65], lerpT = (u) => TP[TP.length - 1].map((v, i) => v + (LC[i] - v) * u);
bar(tail, TP[TP.length - 1], lerpT(0.59), 0.36, CREAM); // the stick (ends at the mace's back, was stuck through it)
put(tail, box(2.0, 1.4, 0.36), CHER2, LC); // the mace: an octagon of blocks, rings, a glowing spiral
put(tail, box(1.4, 2.0, 0.36), CHER2, LC);
put(tail, box(1.7, 1.7, 0.3), CHER2, LC, [0, 0, Math.PI / 4]);
[-1, 1].forEach((f) => {
  const z = LC[2] + f * 0.2;
  put(tail, box(1.5, 0.12, 0.06), CREAM, [LC[0], LC[1] + 0.75, z]);
  put(tail, box(1.5, 0.12, 0.06), CREAM, [LC[0], LC[1] - 0.75, z]);
  put(tail, box(0.12, 1.5, 0.06), CREAM, [LC[0] + 0.75, LC[1], z]);
  put(tail, box(0.12, 1.5, 0.06), CREAM, [LC[0] - 0.75, LC[1], z]);
  put(tail, box(0.22, 0.22, 0.07), GP, [LC[0], LC[1], z]);
  [[0.25, 0, 0.11, 0.42], [0, 0.25, 0.5, 0.11], [-0.25, -0.05, 0.11, 0.6], [0.05, -0.35, 0.7, 0.11], [0.42, -0.05, 0.11, 0.7], [0.1, 0.45, 0.75, 0.11]].forEach(([dx, dy, w, h]) => {
    put(tail, box(w, h, 0.07), GP, [LC[0] + dx, LC[1] + dy, z]);
  });
});
for (let k = 0; k < 8; k++) { // spikes round the rim
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a);
  tip(tail, [LC[0] + dx * 0.95, LC[1] + dy * 0.95, LC[2]], [dx, dy, 0], 0.6, 0.22, k % 2 ? GM : PINK);
}
// ---- HEAD: broad skull, short brutal muzzle, dropped jaw, glowing fangs, slit eyes, jowl plates, ears, cane horns
const head = joint('Head', [0, 2.95, -1.35], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.3 });
put(head, box(1.9, 1.5, 1.6), CHOC, [0, 3.2, -2.05]); // skull
put(head, box(1.6, 0.25, 1.3), CHOC3, [0, 4.05, -2.0]);
put(head, box(1.2, 0.55, 0.8), CHOC3, [0, 3.0, -3.2]); // muzzle
put(head, box(0.9, 0.3, 0.6), CHOC3, [0, 3.35, -3.05]); // muzzle top step
put(head, box(0.32, 0.12, 0.9), CHER2, [0, 3.53, -2.95]); // snout ridge
put(head, box(0.42, 0.22, 0.14), DARK, [0, 3.12, -3.64]); // nose
put(head, box(1.0, 0.12, 0.75), GP, [0, 2.66, -3.0]); // molten-candy gullet
put(head, box(1.1, 0.28, 1.0), CHER2, [0, 2.38, -2.95], [-0.22, 0, 0]); // dropped lower jaw
[-0.42, -0.21, 0, 0.21, 0.42].forEach((x, i) => { // glowing hard-candy fangs, upper and lower
  const big = i === 0 || i === 4;
  tip(head, [x, 2.76, -3.5], [0, -1, -0.1], big ? 0.55 : 0.3, 0.12, i % 2 ? GM : GP);
  if (i % 2 === 0) tip(head, [x * 0.9, 2.42, -3.38], [0, 1, -0.15], 0.25, 0.1, GW);
});
[-1, 1].forEach((sd) => {
  slitEye(head, sd * 0.5, 3.48, -2.9, sd, 0xff3d8a, CHOC2);
  put(head, box(0.4, 0.75, 1.0), CHOC2, [sd * 1.0, 2.85, -2.2]); // armoured jowl plates
  tip(head, [sd * 1.2, 2.7, -2.2], [sd, -0.3, 0.3], 0.55, 0.22, CREAM);
  tip(head, [sd * 1.2, 3.0, -1.9], [sd, 0.1, 0.5], 0.45, 0.18, PINK2);
  // ears: stacked slopes, pink inside
  tip(head, [sd * 0.7, 3.95, -1.6], [sd * 0.5, 1, 0.3], 1.0, 0.55, CHOC3);
  tip(head, [sd * 0.7, 3.95, -1.82], [sd * 0.5, 1, 0.3], 0.7, 0.3, PINK, 0.12);
  // candy-cane horns: up out of the brow, hooking back and down (striped bars)
  const hp = [[sd * 0.45, 3.85, -2.35], [sd * 0.62, 4.6, -2.25], [sd * 0.85, 5.15, -1.75], [sd * 1.0, 5.15, -1.05], [sd * 1.0, 4.65, -0.7]];
  for (let i = 0; i < hp.length - 1; i++) {
    const w = 0.36 - i * 0.04;
    bar(head, hp[i], hp[i + 1], w, i % 2 ? CHER : CREAM);
    if (i > 0) put(head, box(w + 0.04, w + 0.04, w + 0.04), i % 2 ? CREAM : CHER, hp[i]);
  }
  tip(head, hp[hp.length - 1], [0, -1, 0.3], 0.4, 0.2, CHER);
});
[-1, 0, 1].forEach((k) => crystal(head, [k * 0.3, 4.1, -2.0 + Math.abs(k) * 0.2], [k * 0.4, 1, 0.5], 0.65 - Math.abs(k) * 0.2, 0.22, k + 1)); // crest
// ---- PEPPERMINT SAW BLADES (orbit)
const OC = [0, 2.4, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 1.1 });
const SAW = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.2, R = 3.9;
  const c = [Math.cos(a) * R, OC[1] + (k === 1 ? 0.7 : 0), OC[2] + Math.sin(a) * R];
  SAW.push(c);
  const g = new T.Group(); g.position.set(...loc(orbit, c)); g.rotation.y = -a; orbit.add(g); // the blade faces outward
  put(g, box(0.16, 1.4, 1.4), CREAM, [0, 0, 0]);
  put(g, box(0.16, 1.4, 1.4), CREAM, [0, 0, 0], [Math.PI / 4, 0, 0]);
  // red stripes: 8 rays out from the hub on each face (were 4 whole bars all crossing at the middle)
  for (let w = 0; w < 8; w++) [-1, 1].forEach((f) => { const b = w * Math.PI / 4 + 0.3; put(g, box(0.06, 0.38, 0.2), CHER, [f * 0.1, Math.cos(b) * 0.41, Math.sin(b) * 0.41], [b, 0, 0]); });
  for (let t = 0; t < 10; t++) { // saw teeth
    const b = (t / 10) * Math.PI * 2;
    tip(g, [0, Math.cos(b) * 0.82, Math.sin(b) * 0.82], [0, Math.cos(b), Math.sin(b)], 0.32, 0.12, t % 2 ? GP : GW, 0.2);
  }
  put(g, box(0.3, 0.3, 0.3), GM, [0, 0, 0], [Math.PI / 4, 0, 0]);
}
// ---- BONBON RING (spins) over its head
const BB = [0, 5.75, -1.7];
const halo = joint('Halo', BB, { type: 'move', axis: [0, 1, 0], spin: -1.4 });
for (let k = 0; k < 10; k++) {
  const a0 = (k / 10) * Math.PI * 2, a1 = ((k + 1) / 10) * Math.PI * 2;
  bar(halo, [BB[0] + Math.cos(a0) * 1.0, BB[1] - 0.24, BB[2] + Math.sin(a0) * 1.0], [BB[0] + Math.cos(a1) * 1.0, BB[1] - 0.24, BB[2] + Math.sin(a1) * 1.0], 0.1, GM); // (the hoop runs under the bonbons, was threaded through them)
}
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2;
  const p = [BB[0] + Math.cos(a) * 1.0, BB[1], BB[2] + Math.sin(a) * 1.0], t = [-Math.sin(a), 0, Math.cos(a)];
  put(halo, box(0.4, 0.4, 0.4), k % 2 ? GP : PINK, p, [0, -a, 0]);
  [-1, 1].forEach((s2) => tip(halo, [p[0] + t[0] * s2 * 0.2, p[1], p[2] + t[2] * s2 * 0.2], [-t[0] * s2, 0, -t[2] * s2].map((v) => -v), 0.3, 0.3, k % 2 ? CREAM : GM, 0.3)); // twisted wrapper ends
}
// ---- VFX
fx('Head', [0, 2.5, -3.5], 'drip', { color: 0xff3d8a, color2: 0xa0103a, rate: 6, light: 5 });
fx('Tail', LC, 'glitter', { color: 0xff7ab0, color2: 0x3dffb4, rate: 10, light: 6 });
fx('body', [0, 3.6, 0.3], 'sparks', { color: 0xff3d8a, color2: 0xffe0f0, rate: 8, speed: [1.5, 3] });
fx('body', [0, 2.4, 0.4], 'aura', { onPart: true, color: 0xff2a7a, color2: 0x3a0a1a, rate: 4 });
fx('Orbit', SAW[0], 'sparks', { onPart: true, color: 0x3dffb4, color2: 0xffffff, rate: 10 });
// ---- ITS OWN TRICKS
act('Sugar Rush', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
act('Lollipop Smash', 2.0, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -1.3, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 1.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Cavity Roar', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Horn Gore', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 1.0, t1: 1.6 },
]);
// ==== MODEL END
