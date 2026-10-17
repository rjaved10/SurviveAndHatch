// META {"name":"Toxic Hydra","rarity":"Secret","egg":"Wasteland","anim":"Cobra","accent":"#8dff3a","bg":"#170f20","cam":[0,5.6,21],"look":[0,4.0,0]}
// ==== MODEL START
// TOXIC HYDRA: a three-headed sludge serpent coiled in a bubbling puddle of glowing goo. Purple scales with
// toxic-green belly plates, glowing pustules and drips, spiky dorsal fins with glowing tips, a stinger tail.
// Three heads with personalities - a grumpy one (left), the boss in the middle (third horn + gem) and a goofy
// one (right, mask on wonky, tongue out) - each a domed scaly skull with glowing spots, big curled horns, glowing
// green eyes and a wasteland GAS MASK with filter canisters, toxic goo pouring out from under it.
// Toxic bubbles drift round it.
const PUR = S(0x7a3fb4), PUR2 = S(0x58288e), PUR3 = S(0x9a5ad6), BEL = S(0x8fd63a), BEL2 = S(0x6cb52a), INK = S(0x2a1838);
const SLUDGE = S(0x3c1f58), FANG = S(0xf0ecd6), HORN = S(0x2f2240), GL = G(0x8dff3a), GL2 = G(0xd2ff5a);
// ---- THE SLUDGE PUDDLE (the floor it sits in) with glowing goo spots
put(root, blob(3.3, 0.15, 3.1, 1), SLUDGE, [0, 0.15, 0.5]);
[[2.6, 0.6, 1.0], [-2.4, 1.6, 0.8], [1.2, 3.3, 0.7], [-1.6, -1.6, 0.6], [2.2, -1.4, 0.55], [-0.6, 3.4, 0.6], [0.4, -2.3, 0.65]].forEach(([x, z, s]) => {
  put(root, flat(s * 0.6, 0.06, s * 0.45, 1), GL, [x * 0.95, 0.24, 0.5 + z * 0.8], [0, x, 0]);
});
// ---- THE COIL: one and a half turns of fat scaly body spiralling up out of the puddle
const coil = [];
for (let i = 0; i <= 26; i++) {
  const t = i / 26;
  const a = Math.PI / 2 + t * Math.PI * 3;
  const R = 2.3 - t * 1.05;
  coil.push([Math.cos(a) * R, 0.67 + t * 0.75, 0.5 + Math.sin(a) * R]);
}
for (let i = 0; i < coil.length - 1; i++) {
  const t = i / (coil.length - 1);
  const r = 0.66 - t * 0.04;
  limb(root, coil[i], coil[i + 1], r, r, i % 2 ? PUR : PUR2, 8);
  put(root, ball(r, 1), i % 2 ? PUR2 : PUR, coil[i + 1]);
  // dorsal fin on top of every other segment (glowing tip)
  if (i % 3 === 1) {
    spike(root, [coil[i][0], coil[i][1] + r * 0.8, coil[i][2]], [0, 1, 0], 0.55, 0.2, PUR3, 5);
    spike(root, [coil[i][0], coil[i][1] + r * 0.8 + 0.42, coil[i][2]], [0, 1, 0], 0.22, 0.08, GL, 4);
  }
  // pustules
  if (i % 4 === 2) put(root, ball(0.16, 1), GL2, [coil[i][0] * 1.0, coil[i][1] + r * 0.55, coil[i][2] + (coil[i][2] > 0.5 ? 0.35 : -0.35)]);
}
// ---- TORSO rising from the coil
put(root, blob(1.55, 1.35, 1.45, 2), PUR, [0, 2.15, 0.45]);
put(root, blob(1.3, 1.25, 1.2, 2), PUR, [0, 3.35, 0.15]);
put(root, blob(1.15, 0.9, 0.95, 1), PUR2, [0, 4.25, 0.05]); // shoulders where the necks rise
// belly scutes down the front (overlapping, lying on the body)
for (let k = 0; k < 7; k++) {
  const y = 4.2 - k * 0.42;
  const z = -0.82 - Math.sin(Math.min(k, 5) * 0.55) * 0.42 + (k > 4 ? 0.15 : 0);
  const m = put(root, blob(0.82 - Math.abs(k - 3) * 0.04, 0.12, 0.34, 1), k % 2 ? BEL2 : BEL, [0, y, z]);
  m.rotation.set(Math.PI / 2 - 0.2 + k * 0.05, 0, 0);
}
// scale ridges + glowing pustules on the flanks, glowing drips running down
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(root, blob(0.36, 0.14, 0.5, 1), PUR3, [sd * (1.22 - k * 0.04), 3.6 - k * 0.5, 0.45], [0.2, 0, sd * (0.9 + k * 0.08)]);
  [[1.2, 2.45, -0.3, 0.2], [1.05, 3.05, -0.55, 0.15], [1.38, 1.85, 0.55, 0.17]].forEach(([x, y, z, r]) => {
    put(root, ball(r, 1), GL2, [sd * x, y, z]);
    put(root, ball(r * 0.6, 1), GL, [sd * (x + 0.1), y + r * 1.2, z + 0.1]);
  });
  put(root, blob(0.11, 0.35, 0.11, 1), GL, [sd * 1.28, 2.9, 0.0]);
  put(root, ball(0.13, 1), GL, [sd * 1.3, 2.5, 0.0]);
});
// dorsal fins down the back (big, glowing tips)
for (let k = 0; k < 5; k++) {
  const y = 4.3 - k * 0.6, z = 1.0 + Math.sin(k * 0.7) * 0.25 + (k > 1 ? 0.3 : 0);
  spike(root, [0, y, z], [0, 0.45, 1], 0.95 - k * 0.08, 0.26, k % 2 ? PUR2 : PUR3, 5);
  spike(root, [0, y + 0.42 * (0.95 - k * 0.08) * 0.9, z + (0.95 - k * 0.08) * 0.85], [0, 0.45, 1], 0.28, 0.09, GL, 4);
}
// ---- TAIL (out of the back of the coil, a glowing toxic stinger bulb)
const tail = joint('Tail', [0, 0.62, 2.8], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.4 });
const tp = curvePts([[0, 0.62, 2.8], [0.3, 0.8, 3.6], [0.75, 1.55, 4.2], [0.95, 2.55, 4.25], [0.8, 3.25, 3.9]], 10);
chain(tail, tp, 0.62, 0.22, PUR, 7);
for (let i = 2; i < tp.length - 1; i += 2) {
  spike(tail, [tp[i][0], tp[i][1] + 0.3, tp[i][2] + 0.25], [0, 0.4, 1], 0.45, 0.13, PUR3, 4);
}
put(tail, blob(0.42, 0.55, 0.42, 1), GL2, [0.75, 3.55, 3.82]);
put(tail, new T.TorusGeometry(0.4, 0.09, 5, 10), PUR2, [0.78, 3.28, 3.86], [Math.PI / 2, 0, 0]);
spike(tail, [0.72, 3.95, 3.78], [-0.15, 1, -0.3], 0.55, 0.17, PUR2, 5);
put(tail, ball(0.11, 1), GL, [0.65, 3.15, 3.6]);
// ---- THREE HEADS on three necks (each one sways on its own; joint at the neck base)
const heads = [
  { n: 'Head1', base: [-0.75, 4.2, -0.15], mid: [-1.95, 5.3, -0.7], top: [-2.55, 6.15, -1.45], turn: 0.38, mood: 'grumpy', ph: 0 },
  { n: 'Head2', base: [0, 4.6, -0.2], mid: [0.05, 6.0, -0.8], top: [0, 7.15, -1.6], turn: 0, mood: 'boss', ph: 2.1 },
  { n: 'Head3', base: [0.75, 4.2, -0.15], mid: [1.95, 5.3, -0.7], top: [2.55, 6.15, -1.45], turn: -0.38, mood: 'goofy', ph: 4.2 },
];
heads.forEach((d) => {
  const j = joint(d.n, d.base, { type: 'move', axis: [0, 0, 1], amp: 0.07, speed: 1.3, phase: d.ph });
  const np = curvePts([d.base, d.mid, d.top], 9);
  chain(j, np, 0.58, 0.42, PUR, 8);
  // a green belly stripe down the front of the neck, a glowing toxic vein down the back, spines + pustules
  const off = (k, dz, dy) => np.map((p) => [p[0], p[1] + (dy || 0), p[2] + dz * k]);
  chain(j, off(1, -0.3, -0.05).slice(0, 9), 0.42, 0.32, BEL, 6);
  for (let i = 1; i < np.length - 1; i++) {
    put(j, new T.TorusGeometry(0.4, 0.04, 4, 10), BEL2, [np[i][0], np[i][1] - 0.05, np[i][2] - 0.3], [Math.PI / 2 - 0.5, 0, 0]);
  }
  const vn = off(1, 0.42, 0.18);
  for (let i = 0; i < vn.length - 1; i++) limb(j, vn[i], vn[i + 1], 0.08, 0.08, GL, 4);
  for (let i = 1; i < np.length - 1; i++) {
    if (i % 2 === 0) {
      spike(j, [np[i][0], np[i][1] + 0.3, np[i][2] + 0.3], [0, 0.55, 1], 0.5, 0.15, PUR3, 4);
      put(j, ball(0.1, 1), GL2, [np[i][0] + (d.turn > 0 ? 0.42 : d.turn < 0 ? -0.42 : 0.4), np[i][1], np[i][2]]);
    }
  }
  // the head itself, built in its own little frame (turned + tipped)
  const h = new T.Group();
  const q = loc(j, d.top);
  h.position.set(q[0], q[1], q[2]);
  h.rotation.set(0.1, d.turn, 0, 'YXZ');
  j.add(h);
  h.scale.setScalar(d.mood === 'boss' ? 1.3 : 1.15);
  // a domed scaly skull with glowing spots, a frill of spines at the back
  put(h, blob(0.82, 0.72, 0.88, 2), PUR, [0, 0.15, 0.0]);
  put(h, blob(0.7, 0.3, 0.5, 1), PUR2, [0, 0.45, -0.42], [0.35, 0, 0]); // heavy brow
  [[0.0, 0.86, 0.05, 0.13], [0.36, 0.72, 0.28, 0.1], [-0.36, 0.72, 0.28, 0.1], [0.2, 0.8, -0.28, 0.08], [-0.2, 0.8, -0.28, 0.08], [0.55, 0.42, 0.45, 0.09], [-0.55, 0.42, 0.45, 0.09]].forEach(([x, y, z, r]) => {
    const m = put(h, flat(r, 0.04, r, 1), GL, [x, y, z]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(x / 0.82, (y - 0.15) / 0.72, z / 0.88).normalize());
  });
  for (let k = 0; k < 5; k++) spike(h, [(k - 2) * 0.3, 0.1 - Math.abs(k - 2) * 0.12, 0.72], [(k - 2) * 0.5, 0.3, 1], 0.5, 0.13, PUR3, 4);
  // THE GAS MASK over its snout: rubber muzzle, round filter snout, two nostril holes, side canisters, a strap
  const mask = new T.Group();
  h.add(mask);
  if (d.mood === 'goofy') { mask.rotation.z = 0.22; mask.position.y = -0.06; } // (it wears it a bit wonky)
  put(mask, blob(0.62, 0.46, 0.6, 1), S(0x3b3f4a), [0, -0.2, -0.72]);
  put(mask, new T.CylinderGeometry(0.42, 0.48, 0.42, 10), S(0x2c2f38), [0, -0.22, -1.18], [Math.PI / 2, 0, 0]);
  put(mask, new T.TorusGeometry(0.42, 0.06, 4, 12), S(0x5a6070), [0, -0.22, -1.4]);
  [-1, 1].forEach((sd) => {
    put(mask, new T.CylinderGeometry(0.11, 0.11, 0.08, 8), P(0x0e0e12), [sd * 0.17, -0.2, -1.42], [Math.PI / 2, 0, 0]);
    put(mask, new T.CylinderGeometry(0.23, 0.23, 0.32, 10), S(0x2c2f38), [sd * 0.6, -0.32, -0.82], [0, 0, Math.PI / 2]);
    put(mask, new T.CylinderGeometry(0.17, 0.17, 0.34, 10), S(0x5a6070), [sd * 0.62, -0.32, -0.82], [0, 0, Math.PI / 2]);
    put(mask, box(0.1, 0.12, 0.85), S(0x2c2f38), [sd * 0.74, 0.0, -0.25], [0.25, 0, 0]); // strap
  });
  // goo pouring out from under the mask
  put(h, blob(0.42, 0.14, 0.3, 1), GL, [0, -0.62, -1.02]);
  [[-0.22, 0.35], [0.05, 0.6], [0.28, 0.28]].forEach(([x, len]) => {
    put(h, blob(0.09, len, 0.09, 1), GL, [x, -0.66 - len * 0.8, -1.05]);
    put(h, ball(0.12, 1), GL2, [x, -0.66 - len * 1.6, -1.05]);
  });
  [-1, 1].forEach((sd) => {
    // GLOWING EYES: dark socket, big toxic-green iris, dark pupil, a glint; the lid shows its mood
    const E = [sd * 0.42, 0.24, -0.66];
    const eg = new T.Group(); eg.position.set(...E); eg.quaternion.setFromUnitVectors(V(0, 0, 1), V(sd * 0.55, 0.12, -0.85).normalize()); h.add(eg);
    put(eg, blob(0.27, 0.27, 0.12, 1), P(0x140c1c), [0, 0, 0]);
    put(eg, blob(0.22, 0.22, 0.1, 1), GL, [0, 0, 0.04]);
    put(eg, blob(0.07, 0.11, 0.06, 1), P(0x0a1a05), [0, -0.01, 0.12]);
    put(eg, blob(0.06, 0.06, 0.04, 1), P(0xffffff), [0.07, 0.08, 0.14]);
    const lid = d.mood === 'grumpy' ? -sd * 0.5 : d.mood === 'goofy' ? sd * 0.3 : -sd * 0.25;
    put(h, box(0.48, 0.12, 0.26), PUR2, [sd * 0.42, 0.46 + (d.mood === 'goofy' ? 0.06 : 0), -0.66], [0.35, -sd * 0.5, lid]);
    // big curled horns, ridged
    const hp = curvePts([[sd * 0.42, 0.62, 0.05], [sd * 0.8, 1.05, 0.2], [sd * 0.95, 1.55, 0.0], [sd * 0.78, 1.85, -0.3]], 5);
    chain(h, hp, 0.2, 0.05, HORN, 5);
    for (let k = 1; k < 5; k += 2) put(h, new T.TorusGeometry(0.17 - k * 0.022, 0.03, 4, 8), PUR2, hp[k], [Math.PI / 2, 0, 0]);
  });
  if (d.mood === 'boss') { // the boss: a third horn + a glowing gem
    const hp = curvePts([[0, 0.8, -0.1], [0, 1.25, 0.05], [0, 1.6, -0.15]], 5);
    chain(h, hp, 0.15, 0.05, HORN, 5);
    put(h, blob(0.13, 0.16, 0.06, 1), GL2, [0, 0.6, -0.72], [0.4, 0, 0]);
  }
  if (d.mood === 'goofy') { // tongue sticking out from under the wonky mask
    put(h, blob(0.14, 0.05, 0.4, 1), P(0xff6fa8), [-0.25, -0.55, -1.15], [0.35, 0.4, -0.2]);
  }
});
// ---- TOXIC BUBBLES (drift round it)
const bub = joint('Bubbles', [0, 3.0, 0.4], { type: 'move', axis: [0, 1, 0], spin: 0.5 });
[[0.3, 3.4, 1.6, 0.26], [1.4, 3.6, 3.2, 0.18], [2.4, 3.3, 2.2, 0.3], [3.5, 3.5, 4.4, 0.2], [4.4, 3.4, 1.4, 0.24], [5.4, 3.6, 3.6, 0.17]].forEach(([a, R, y, r], k) => {
  const p = [Math.cos(a) * R, y, 0.4 + Math.sin(a) * R];
  put(bub, ball(r, 1), k % 2 ? GL : GL2, p);
  put(bub, ball(r * 0.45, 1), GL2, [p[0] + r * 1.1, p[1] + r * 0.9, p[2]]);
});
// ---- ITS OWN TRICKS
act('Triple Snap', 2.0, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.0, t1: 0.5 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.45, t1: 0.95 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.45, t1: 1.95 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.45, t1: 1.95 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.45, t1: 1.95 },
]);
act('Acid Roar', 2.4, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head1', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Head3', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 4, t0: 0.3, t1: 2.2 },
]);
act('Head Bonk', 1.8, [
  { p: 'Head1', k: 'rot', ax: [0, 0, 1], a: -0.42, c: 'bump', t0: 0.1, t1: 0.75 },
  { p: 'Head3', k: 'rot', ax: [0, 0, 1], a: 0.42, c: 'bump', t0: 0.1, t1: 0.75 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.35, t1: 0.8 },
  { p: 'Head2', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 3, t0: 0.8, t1: 1.8 },
  { p: 'Head1', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 4, t0: 0.8, t1: 1.8 },
  { p: 'Head3', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 4, t0: 0.8, t1: 1.8 },
]);
act('Sludge Whirl', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Bubbles', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
