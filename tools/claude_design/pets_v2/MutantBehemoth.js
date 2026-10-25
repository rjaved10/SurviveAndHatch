// META {"name":"Mutant Behemoth","rarity":"Secret","egg":"Wasteland","anim":"Titan","accent":"#7dff4a","bg":"#0d140c","cam":[13,8,-19],"look":[0,4.4,0]}
// ==== MODEL START
// MUTANT BEHEMOTH v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md). A hulking toxic mutant colossus: stepped tiers of
// sickly dark-teal hide (hips -> waist -> chest -> a massive hunched hump) bulging with glowing green zig-zag veins,
// buried under RUSTY SPIKED ARMOUR: giant spiked pauldrons with glowing vents, a riveted breastplate holding a
// pulsing RADIOACTIVE CORE in a diamond socket, rib plates, a belt + loin flap dripping goo, a spiked collar of
// plates behind the head. Its head hangs low between its shoulders inside a cracked GAS MASK: square glowing toxic
// goggles under angry iron brows, a grilled respirator, two rusty filter cans and broken bone tusks. Three glass
// CANISTERS of glowing ooze are racked on its back with hoses, and its huge knuckle-dragging block fists drip goo.
const HIDE = S(0x2e4a40), HIDE2 = S(0x203530), HIDE3 = S(0x3c5e50); // mutated teal-green hide
const RUST = S(0x7a3a1c), RUST2 = S(0x55260f), RUST3 = S(0x9c5228), IRON = S(0x3b3f45), IRON2 = S(0x2a2d32);
const MASK = S(0x56635f), MASK2 = S(0x3f4a47), HOSE = S(0x1d2124), BONE = S(0xd8cfb4), CLAW = S(0x2a2420);
const DARK = P(0x070908);
const TOX = G(0x6bff3a), TOX2 = G(0xc4ff5a), TOX3 = G(0x2edc4a);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const point = (parent, at, dir, w, len, mat) => { // a slope spike at `at` aimed along dir
  const m = put(parent, slope(w, w, len), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
const rspike = (parent, p, dir, len, w) => { // a rusty slope spike on an iron base block
  const d = V(...dir).normalize();
  put(parent, box(w * 1.6, w * 1.6, w * 1.6), IRON2, p).quaternion.setFromUnitVectors(V(0, 1, 0), d);
  point(parent, [p[0] + d.x * (len * 0.5 + w * 0.5), p[1] + d.y * (len * 0.5 + w * 0.5), p[2] + d.z * (len * 0.5 + w * 0.5)], dir, w * 1.3, len, RUST3);
};
const goo = (parent, p, len, w) => { // a dripping goo streak + a hanging drop
  put(parent, box(w, len, w), TOX, [p[0], p[1] - len / 2, p[2]]);
  put(parent, box(w * 1.6, w * 1.6, w * 1.6), TOX2, [p[0], p[1] - len - w * 0.6, p[2]], [Math.PI / 4, 0, Math.PI / 4]);
};
const rivet = (parent, p) => put(parent, box(0.14, 0.14, 0.1), IRON, p);
const zig = (parent, pts, w, mat) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], w, w, mat); };
// ---- BODY: a hunched hulk
put(root, box(3.0, 1.4, 2.4), HIDE, [0, 2.9, 0.35]);
put(root, box(3.6, 1.4, 3.0), HIDE, [0, 4.1, 0.25]);
put(root, box(4.6, 1.6, 3.6), HIDE, [0, 5.5, 0.0]);
put(root, box(5.0, 1.0, 3.6), HIDE3, [0, 6.6, 0.1]);
put(root, box(3.4, 0.7, 2.8), HIDE, [0, 7.4, 0.5]); // the hump
[-1, 1].forEach((sd) => { // glowing mutant veins over the flanks
  zig(root, [[sd * 2.33, 6.0, -0.6], [sd * 2.33, 5.4, 0.1], [sd * 2.33, 4.9, -0.3]], 0.1, TOX3);
  zig(root, [[sd * 2.33, 5.4, 0.1], [sd * 2.33, 5.0, 0.9]], 0.08, TOX3);
  zig(root, [[sd * 1.83, 4.6, -0.4], [sd * 1.83, 4.0, 0.3], [sd * 1.83, 3.5, -0.1]], 0.08, TOX3);
});
// RIVETED BREASTPLATE with the RADIOACTIVE CORE
put(root, box(3.6, 2.2, 0.4), RUST, [0, 5.6, -1.95]);
put(root, box(3.2, 0.4, 0.5), RUST2, [0, 6.8, -1.9]); // top trim
[-1, 1].forEach((sd) => {
  rspike(root, [sd * 1.4, 6.4, -2.2], [sd * 0.5, 0.4, -1], 0.6, 0.2);
  for (let k = 0; k < 3; k++) put(root, box(0.9, 0.16, 0.3), RUST2, [sd * 1.0, 4.5 - k * 0.32, -1.62 + k * 0.04]); // rib plates
});
[-1.5, 0, 1.5].forEach((x) => { rivet(root, [x, 6.4, -2.18]); rivet(root, [x, 4.75, -2.18]); });
const CORE = [0, 5.5, -2.3];
put(root, box(1.5, 1.5, 0.3), IRON2, CORE, [0, 0, Math.PI / 4]); // diamond socket
put(root, box(1.7, 0.14, 0.32), RUST3, [CORE[0], CORE[1], CORE[2] - 0.05], [0, 0, Math.PI / 4]);
put(root, box(1.7, 0.14, 0.32), RUST3, [CORE[0], CORE[1], CORE[2] - 0.05], [0, 0, -Math.PI / 4]);
put(root, box(0.9, 0.9, 0.5), TOX, [CORE[0], CORE[1], CORE[2] - 0.15], [0, 0, Math.PI / 4]);
put(root, box(0.45, 0.45, 0.3), TOX2, [CORE[0], CORE[1], CORE[2] - 0.45], [Math.PI / 4, 0, Math.PI / 4]);
for (let k = 0; k < 3; k++) { // a radiation trefoil cage over the core
  const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
  bar(root, [Math.cos(a) * 0.2, CORE[1] + Math.sin(a) * 0.2, CORE[2] - 0.55], [Math.cos(a) * 0.85, CORE[1] + Math.sin(a) * 0.85, CORE[2] - 0.35], 0.12, 0.12, IRON);
}
// vent lights under the core + hoses looping down to the belt
[-1, 1].forEach((sd) => {
  put(root, box(0.4, 0.4, 0.1), TOX2, [sd * 0.6, 4.75, -2.2]);
  put(root, box(0.55, 0.55, 0.08), IRON2, [sd * 0.6, 4.75, -2.16]);
  zig(root, [[sd * 1.3, 5.0, -2.2], [sd * 1.6, 4.1, -2.0], [sd * 1.0, 3.5, -1.75]], 0.24, HOSE);
  [0, 1].forEach((k) => put(root, box(0.32, 0.1, 0.32), TOX3, [sd * (1.43 + k * 0.1), 4.65 - k * 0.45, -2.12 + k * 0.1], [0, 0, sd * 0.3]));
});
// belt + a rusty plated loin flap dripping goo
put(root, box(3.15, 0.45, 2.55), IRON2, [0, 3.45, 0.35]);
put(root, box(0.6, 0.5, 0.1), RUST3, [0, 3.45, -0.98]);
put(root, box(1.2, 1.2, 0.25), RUST2, [0, 2.65, -1.0], [0.1, 0, 0]);
goo(root, [0.3, 2.05, -1.12], 0.3, 0.1);
goo(root, [-0.35, 2.15, -1.1], 0.22, 0.08);
goo(root, [0.05, 4.4, -2.45], 0.25, 0.09);
// spiked collar plates rising behind the head
[-1.6, -0.8, 0, 0.8, 1.6].forEach((x, k) => {
  put(root, box(0.85, 0.9, 0.25), k % 2 ? RUST : RUST2, [x, 7.75, -0.85 + Math.abs(x) * 0.15], [-0.4, 0, -x * 0.2]);
  if (k % 2 === 0) rspike(root, [x, 8.15, -0.7 + Math.abs(x) * 0.15], [x * 0.3, 1, 0.3], 0.85, 0.22);
});
// BACK: three glass canisters of glowing ooze in iron frames, hosed in
const canTop = [];
[[0, 6.3, 2.55, 1.6], [-1.25, 5.5, 2.3, 1.3], [1.25, 5.5, 2.3, 1.3]].forEach(([x, y, z, h], i) => {
  put(root, box(0.8, h, 0.8), TOX, [x, y, z]);
  put(root, box(0.95, h * 0.15, 0.95), IRON, [x, y + h * 0.5, z]);
  put(root, box(0.95, h * 0.15, 0.95), IRON, [x, y - h * 0.5, z]);
  [-1, 1].forEach((s2) => put(root, box(0.1, h, 0.1), IRON2, [x + s2 * 0.45, y, z - 0.45]));
  put(root, box(0.18, 0.18, 0.18), TOX2, [x + 0.15, y + 0.15, z - 0.42]); // a bubble
  const top = [x, y + h * 0.58, z];
  put(root, slope(0.35, 0.35, 0.35), RUST3, [top[0], top[1] + 0.15, top[2]], [Math.PI / 2, 0, 0]); // valve cap
  canTop.push(top);
  bar(root, [x, y - h * 0.55, z], [x * 0.9, y - h * 0.55 - 0.4, 1.85], 0.24, 0.24, HOSE); // hose into the back
  if (i === 0) [-1, 1].forEach((s2) => bar(root, [s2 * 1.6, 7.0, 1.6], [s2 * 0.35, 6.5, 2.6], 0.16, 0.16, IRON2));
});
// lower-back armour plates + spine spikes
[-1.0, 0, 1.0].forEach((x, k) => {
  put(root, box(1.0, 0.9, 0.25), k % 2 ? RUST2 : RUST, [x, 4.1, 1.85]);
  if (k % 2 === 0) rspike(root, [x, 4.2, 2.0], [x * 0.3, 0.3, 1], 0.6, 0.2);
});
[-1, 1].forEach((sd) => {
  put(root, box(0.25, 1.0, 1.1), RUST2, [sd * 2.4, 6.3, 1.0]);
  rspike(root, [sd * 2.55, 6.4, 1.0], [sd, 0.6, 0.3], 0.75, 0.22);
  // hoses from the side canisters arcing over the shoulders to the respirator
  zig(root, [[sd * 1.25, 6.25, 2.5], [sd * 1.4, 7.9, 1.6], [sd * 1.2, 7.9, 0.0], [sd * 0.95, 7.1, -1.2]], 0.24, HOSE);
});
// ---- HEAD: low between the shoulders, a cracked gas mask with goggles + respirator
const head = joint('Head', [0, 7.2, -1.4], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.6 });
const HY = 7.3, HZ = -2.1;
put(head, box(2.2, 2.0, 2.0), HIDE2, [0, HY + 0.15, HZ + 0.4]);
put(head, box(2.3, 1.9, 0.9), MASK, [0, HY + 0.15, HZ - 0.6]); // mask shell
put(head, box(2.4, 0.34, 1.6), IRON, [0, HY + 1.15, HZ - 0.1]); // head strap plate
[-1, 1].forEach((k) => rspike(head, [k * 0.5, HY + 1.4, HZ - 0.1], [k * 0.4, 1, 0.5], 0.6, 0.2));
// goggles: rusty rims, glowing toxic lenses with hot slits, angry iron brows chopped over them
[-1, 1].forEach((sd) => {
  const E = [sd * 0.55, HY + 0.38, HZ - 1.1];
  put(head, box(0.85, 0.8, 0.3), RUST2, E);
  put(head, box(0.62, 0.58, 0.1), TOX, [E[0], E[1], E[2] - 0.17]);
  put(head, box(0.42, 0.1, 0.06), TOX2, [E[0], E[1] - 0.06, E[2] - 0.23], [0, 0, sd * 0.4]);
  put(head, box(1.1, 0.4, 0.55), IRON2, [sd * 0.52, HY + 0.82, HZ - 1.15], [0.15, 0, sd * 0.45]); // angry brow
  [[-0.32, -0.32], [0.32, -0.32]].forEach(([dx, dy]) => rivet(head, [E[0] + dx, E[1] + dy, E[2] - 0.17]));
  // filter cans + a band
  const F = [sd * 0.85, HY - 0.5, HZ - 1.05];
  put(head, box(0.55, 0.55, 0.7), RUST, F, [-0.4, 0, sd * 0.5]);
  put(head, box(0.6, 0.6, 0.12), TOX3, F, [-0.4, 0, sd * 0.5]);
  put(head, box(0.38, 0.38, 0.06), DARK, [F[0] + sd * 0.14, F[1] - 0.14, F[2] - 0.34], [-0.4, 0, sd * 0.5]);
  // a broken tusk curling up past the mask
  bar(head, [sd * 0.6, HY - 0.95, HZ - 0.95], [sd * 1.1, HY - 0.85, HZ - 1.55], 0.32, 0.32, BONE);
  point(head, [sd * 1.2, HY - 0.45, HZ - 1.75], [sd * 0.2, 1, -0.3], 0.26, 0.6, BONE);
  bar(head, [sd * 0.25, HY + 0.95, HZ - 1.06], [sd * 0.5, HY + 0.7, HZ - 1.06], 0.07, 0.06, TOX); // crack leaking glow
});
// respirator: a grilled snout + chin plate
put(head, box(0.95, 0.75, 0.75), MASK2, [0, HY - 0.32, HZ - 1.25]);
for (let k = 0; k < 4; k++) put(head, box(0.72, 0.07, 0.06), DARK, [0, HY - 0.08 - k * 0.15, HZ - 1.64]);
put(head, box(1.0, 0.18, 0.4), IRON, [0, HY - 0.75, HZ - 1.4]);
// lower jaw slab under the mask, bone teeth, dripping goo
put(head, box(1.4, 0.4, 1.0), HIDE3, [0, HY - 1.0, HZ - 0.95]);
for (let k = -2; k <= 2; k++) put(head, slope(0.12, 0.12, 0.25), BONE, [k * 0.24, HY - 0.68, HZ - 1.42], [Math.PI / 2, 0, 0]);
goo(head, [0.15, HY - 1.2, HZ - 1.4], 0.25, 0.09);
// ---- ARMS: huge, knuckle-dragging, spiked pauldrons with glowing vents, rusty gauntlets, clawed block fists
const fistAt = {};
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 2.6, 6.3, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 0.8, phase: sd * 1.3 });
  put(A, box(1.8, 1.8, 1.8), HIDE, [sd * 2.95, 6.1, -0.1]);
  // pauldron
  put(A, box(2.5, 1.2, 2.5), RUST, [sd * 3.15, 7.0, -0.05], [0, 0, -sd * 0.25]);
  put(A, box(2.3, 0.3, 2.3), RUST2, [sd * 3.3, 6.35, -0.05], [0, 0, -sd * 0.4]);
  put(A, box(0.12, 0.7, 0.7), TOX, [sd * 4.42, 6.75, -0.05], [0, 0, -sd * 0.25]); // vent
  put(A, box(0.1, 0.9, 0.9), IRON2, [sd * 4.38, 6.75, -0.05], [0, 0, -sd * 0.25]);
  rspike(A, [sd * 2.8, 7.75, -0.5], [sd * 0.25, 1, -0.15], 1.3, 0.3);
  rspike(A, [sd * 3.6, 7.6, 0.4], [sd * 0.7, 1, 0.2], 1.1, 0.27);
  rspike(A, [sd * 3.6, 7.45, -0.85], [sd * 0.6, 0.7, -0.6], 0.9, 0.22);
  for (let k = 0; k < 4; k++) rivet(A, [sd * (2.4 + k * 0.4), 7.3 - k * 0.1 * (sd > 0 ? 1 : 1), -1.32]);
  // upper arm: bulging muscle, glowing veins
  bar(A, [sd * 3.05, 5.6, -0.2], [sd * 3.45, 4.15, -0.5], 1.6, 1.6, HIDE3);
  zig(A, [[sd * 3.25, 5.3, -1.02], [sd * 3.5, 4.75, -1.1], [sd * 3.42, 4.2, -1.3]], 0.08, TOX3);
  put(A, box(1.45, 1.4, 1.45), HIDE2, [sd * 3.45, 4.1, -0.55]);
  // forearm in a spiked rusty gauntlet
  bar(A, [sd * 3.45, 4.0, -0.6], [sd * 3.55, 2.35, -1.0], 1.5, 1.5, HIDE);
  put(A, box(2.0, 1.3, 2.0), RUST, [sd * 3.52, 2.95, -0.85], [-0.25, 0, 0]);
  put(A, box(2.08, 0.22, 2.08), IRON2, [sd * 3.52, 3.55, -0.7], [-0.25, 0, 0]);
  for (let k = 0; k < 3; k++) rspike(A, [sd * 4.5, 2.6 + k * 0.42, -0.85 + k * 0.14], [sd, 0.25, 0], 0.6, 0.18);
  // the fist: knuckles, iron knuckle plates, a thumb, dark claws
  const F = [sd * 3.55, 1.45, -1.25];
  fistAt[sd] = F;
  put(A, box(2.0, 1.7, 1.9), HIDE2, F);
  for (let k = 0; k < 4; k++) {
    const x = F[0] + (k - 1.5) * 0.5;
    put(A, box(0.46, 0.6, 0.55), k % 2 ? HIDE3 : HIDE, [x, F[1] + 0.02, F[2] - 1.0]);
    put(A, box(0.5, 0.3, 0.2), IRON, [x, F[1] + 0.22, F[2] - 1.3]);
    point(A, [x, F[1] + 0.22, F[2] - 1.6], [0, 0.15, -1], 0.2, 0.45, RUST3);
    point(A, [x, F[1] - 0.45, F[2] - 1.25], [0, -1, -0.3], 0.18, 0.45, CLAW);
  }
  put(A, box(0.7, 0.8, 0.75), HIDE3, [F[0] - sd * 1.05, F[1] + 0.15, F[2] - 0.45]);
  point(A, [F[0] - sd * 1.15, F[1] - 0.05, F[2] - 1.0], [-sd * 0.3, -0.4, -1], 0.18, 0.45, CLAW);
  goo(A, [F[0] + sd * 0.6, F[1] - 0.85, F[2] - 0.55], 0.15, 0.1);
});
// ---- LEGS: short, massive (thighs PROUD of the hips, pivoting from their top - BLOCK_GUIDE rule 8), rusty knee
// guards, three huge clawed toes
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.45, 3.55, 0.45], { type: 'leg', phase: sd });
  put(L, box(1.8, 1.7, 1.9), HIDE, [sd * 1.45, 2.7, 0.45]);
  put(L, box(1.5, 1.2, 1.5), HIDE3, [sd * 1.75, 1.45, 0.1]);
  put(L, box(1.0, 0.95, 0.3), RUST, [sd * 1.75, 1.45, -0.72]);
  rspike(L, [sd * 1.75, 1.5, -0.9], [sd * 0.15, 0.25, -1], 0.55, 0.18);
  put(L, box(1.8, 0.5, 2.0), HIDE2, [sd * 1.85, 0.25, -0.15]);
  [-1, 0, 1].forEach((k) => {
    put(L, box(0.46, 0.46, 0.7), HIDE3, [sd * 1.85 + k * 0.55, 0.23, -1.25]);
    point(L, [sd * 1.85 + k * 0.55, 0.18, -1.8], [0, -0.3, -1], 0.24, 0.45, CLAW);
  });
  put(L, box(0.12, 0.5, 0.12), TOX, [sd * 2.82, 0.75, 0.1]); // goo on the foot
});
// ---- VFX
fx('Head', [0.15, HY - 1.6, HZ - 1.4], 'drip', { color: 0x7dff4a, color2: 0x3dbb1f, rate: 6 });
fx('ArmP', [fistAt[1][0] + 0.6, fistAt[1][1] - 1.1, fistAt[1][2] - 0.55], 'drip', { color: 0x7dff4a, color2: 0x3dbb1f, rate: 4 });
fx('body', canTop[0], 'smoke', { color: 0x4f7a3a, color2: 0x1e2c18, rate: 5 });
fx('body', [0, 6.6, 2.4], 'souls', { color: 0x7dff4a, color2: 0x1ecf3a, rate: 7, light: 5 });
fx('body', [0, 4.8, 0.2], 'aura', { color: 0x4dff2a, color2: 0x0e4a10, rate: 4, onPart: true });
fx('body', [CORE[0], CORE[1], CORE[2] - 0.6], 'sparks', { color: 0xc4ff5a, color2: 0xffffff, rate: 10, light: 7 });
// ---- ITS OWN TRICKS (boss moves)
act('Toxic Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Behemoth Slam', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.7, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.7, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.32, c: 'bump', t0: 0.8, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 0.1, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 1.15, t1: 2.4 },
]);
act('Chest Pound', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'ArmN', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
]);
act('Mutant Charge', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.0 },
]);
// ==== MODEL END
