// META {"name":"Geode Turtle","rarity":"Mythic","egg":"Crystal","anim":"Slime","accent":"#c24bff","bg":"#120c1e","cam":[8,5.5,-12.5],"look":[0,2.8,0]}
// ==== MODEL START
// GEODE TURTLE v3 (Mythic) - BLOCK BUILT (BLOCK_GUIDE.md), menacing. A crystal-armoured WAR TORTOISE: a stepped
// obsidian shell of block plates with glowing violet magma showing through every gap, glowing pink war-runes, a
// serrated rim of slope teeth, a jagged ridge of amethyst crystal spikes down its spine and a huge shard cluster
// bursting from the top. A low, wedge-shaped snapping-turtle head thrust forward: a stepped hooked beak with bone
// saw-teeth, a dropped jaw on a glowing magenta throat, narrow glowing slit eyes under heavy V brow plates, a
// crystal crest raking back. Thick armoured legs planted wide with hooked slope claws and crystal elbow spikes, a
// spiked crystal tail, and a spinning crown of jagged shards hovering over the shell.
const SKIN = S(0x35274f), SKIN2 = S(0x22183a), SCALE = S(0x47336a), BELLY = S(0x4a3260);
const OBS = S(0x1d1530), OBS2 = S(0x281d40), OBS3 = S(0x33264f), RIM = S(0x3d2c5c);
const AME = S(0x7b2fe0), AME2 = S(0x5418b0), AME3 = S(0x9a4cff);
const BEAK = S(0x241c30), BONE = S(0xbfb2c8), CLAW = S(0x15111d), DK = P(0x07050b);
const GV = G(0xb84bff), GP = G(0xff3ad0), GC = G(0xff7af0), HOT = G(0xffd8ff);
// a block crystal: a prism + a slope tip, from base p, tilted (rx tips it back, rz tips it toward -x)
const crys = (parent, p, h, w, rx, rz, mat, tipMat) => {
  const a = box(w, h * 0.62, w); a.translate(0, h * 0.31, 0); a.rotateY(0.6); a.rotateX(rx); a.rotateZ(rz);
  const b = slope(w * 0.9, w * 0.9, h * 0.42); b.rotateX(Math.PI / 2); b.translate(0, h * 0.62 + h * 0.21, 0); b.rotateY(0.6); b.rotateX(rx); b.rotateZ(rz);
  put(parent, a, mat, p);
  put(parent, b, tipMat || mat, p);
};
// ---- SHELL: stepped obsidian layers, plates over a glowing violet core (the gaps = magma cracks)
const SC = [0, 1.95, 0.35];
put(root, box(4.0, 0.45, 4.6), BELLY, [0, 0.95, 0.35]);
put(root, box(4.7, 0.42, 5.3), RIM, [0, 1.35, 0.35]);
put(root, box(4.3, 0.55, 4.9), OBS, [0, 1.8, 0.35]);
put(root, box(3.75, 0.6, 4.35), GV, [0, 2.3, 0.35]); // glowing core showing through
put(root, box(2.75, 0.55, 3.25), GV, [0, 2.85, 0.35]);
for (let ix = -1; ix <= 1; ix++) for (let iz = -2; iz <= 2; iz++) {
  if (Math.abs(ix) === 1 && Math.abs(iz) === 2) continue;
  const i = (ix + 1) * 5 + iz + 2;
  put(root, box(1.15, 0.62, 0.95), [OBS, OBS2, OBS3][i % 3], [ix * 1.24, 2.33, 0.35 + iz * 1.03]);
}
[-1, 1].forEach((sd) => [-1, 0, 1].forEach((iz) => put(root, box(0.5, 0.5, 1.0), OBS2, [sd * 1.88, 2.2, 0.35 + iz * 1.05])));
for (let ix = -1; ix <= 1; ix += 2) for (let iz = -1; iz <= 1; iz++) put(root, box(1.25, 0.55, 0.98), iz === 0 ? OBS3 : OBS, [ix * 0.66, 2.88, 0.35 + iz * 1.06]);
put(root, box(1.9, 0.4, 2.3), OBS2, [0, 3.25, 0.4]);
// glowing war-runes (crossed bars) on some plates
[[-1.24, 2.07], [1.24, -0.68], [0, -1.71], [-0.66, 1.41], [1.24, 1.38]].forEach(([x, z]) => {
  const y = Math.abs(x) > 1 || Math.abs(z) > 1.6 ? 2.66 : 3.17;
  put(root, box(0.08, 0.06, 0.5), GP, [x, y, z], [0, 0.6, 0]);
  put(root, box(0.08, 0.06, 0.5), GP, [x, y, z], [0, -0.6, 0]);
});
// serrated rim: slope saw-teeth pointing out all round (not under the neck)
for (let k = -4; k <= 4; k++) {
  [-1, 1].forEach((sd) => put(root, slope(0.36, 0.3, 0.45), k % 2 ? OBS3 : RIM, [sd * 2.55, 1.3, 0.35 + k * 0.58], [0, sd * Math.PI / 2, 0]));
  if (Math.abs(k) <= 3) put(root, slope(0.36, 0.3, 0.5), k % 2 ? OBS3 : RIM, [k * 0.56, 1.3, 3.25], [0, Math.PI, 0]);
  if (Math.abs(k) >= 2 && Math.abs(k) <= 3) put(root, slope(0.36, 0.3, 0.45), RIM, [k * 0.56, 1.3, -2.55]);
}
// BIG SHARD CLUSTER bursting from the top, raking back
const TOP = [0, 3.4, 0.45];
put(root, box(1.4, 0.4, 1.6), AME2, TOP);
crys(root, [0, 3.45, 0.5], 3.0, 0.62, 0.3, 0, AME, GP);
[[0.5, 0.0, 1.9, -0.45, 0.25], [-0.5, 0.15, 1.8, 0.45, 0.25], [0.25, -0.55, 1.5, -0.25, -0.1], [-0.3, -0.5, 1.4, 0.3, -0.05], [0.45, 0.6, 1.7, -0.4, 0.55], [-0.4, 0.65, 1.6, 0.4, 0.55], [0.75, 0.3, 1.1, -0.8, 0.4], [-0.75, 0.3, 1.1, 0.8, 0.4]].forEach(([x, z, h, rz, rx], i) => {
  crys(root, [x, 3.45, 0.45 + z], h * 1.25, 0.36, rx, rz, i % 2 ? AME : AME3, i % 3 === 0 ? GC : GP);
});
// DORSAL RIDGE: jagged crystal spikes down the spine, front and back of the cluster
[[-1.45, 1.1, 2.9], [-0.95, 1.3, 3.2], [1.75, 1.3, 3.2], [2.3, 1.05, 2.9]].forEach(([z, h, y], i) => crys(root, [0, y, z + 0.35], h * 1.2, 0.34, 0.55, 0, i % 2 ? AME2 : AME, GP));
// SIDE RIDGES: shards raking outward + back
[-1, 1].forEach((sd) => {
  [[-0.8, 1.0], [0.3, 1.15], [1.4, 0.95]].forEach(([z, h], i) => crys(root, [sd * 1.3, 3.1, 0.35 + z], h * 1.2, 0.26, 0.45, -sd * 0.6, i % 2 ? AME : AME3, i % 2 ? GC : GP));
  [[-1.0, 0.75], [0.35, 0.85], [1.6, 0.7]].forEach(([z, h], i) => crys(root, [sd * 2.05, 2.45, 0.35 + z], h, 0.2, 0.35, -sd * 1.0, i % 2 ? AME2 : AME, GP));
});
// ---- NECK (part of the body): thick, wrinkled bands, crystal spikes
put(root, box(1.45, 1.25, 1.3), SKIN, [0, 1.9, -2.1]);
[-1.9, -2.25, -2.6].forEach((z) => put(root, box(1.52, 0.12, 0.12), SKIN2, [0, 2.5, z]));
[-1, 1].forEach((sd) => {
  crys(root, [sd * 0.6, 2.4, -2.2], 0.65, 0.18, 0.5, -sd * 0.8, AME2, GP);
  crys(root, [sd * 0.75, 1.95, -1.9], 0.55, 0.16, 0.6, -sd * 1.1, AME, GP);
});
// ---- HEAD (low and forward): wedge skull, stepped hooked beak, V brows, glowing slit eyes, crystal crest
const head = joint('Head', [0, 1.95, -2.6], { type: 'move', axis: [0, 1, 0], amp: 0.06, speed: 1.2 });
put(head, box(1.95, 1.2, 1.7), SKIN, [0, 2.1, -3.4]);
put(head, box(1.7, 0.3, 1.4), SCALE, [0, 2.8, -3.35]); // armoured skull cap
[[-0.4, 0.8], [0, 1.05], [0.4, 0.8]].forEach(([x, h], i) => crys(head, [x, 2.9, -3.3], h, 0.2, 0.9, -x * 0.8, i === 1 ? AME : AME3, GP));
[-1, 1].forEach((sd) => crys(head, [sd * 0.8, 2.6, -3.1], 0.95, 0.2, 0.9, -sd * 0.8, AME2, GP));
put(head, box(1.3, 0.12, 0.1), GP, [0, 2.97, -3.85]); // glowing crack across the cap
[-1, 1].forEach((sd) => {
  // heavy brow plates (a V pointing down at the middle = a permanent scowl) + brow horn
  put(head, box(0.85, 0.28, 0.5), SKIN2, [sd * 0.45, 2.55, -4.15], [0, 0, sd * 0.32]);
  put(head, slope(0.18, 0.18, 0.5), SKIN2, [sd * 0.9, 2.82, -3.95], [-0.5, 0, -sd * 0.5]);
  // eye: dark socket, glowing slit, white-hot core
  put(head, box(0.6, 0.26, 0.08), DK, [sd * 0.5, 2.3, -4.27], [0, 0, sd * 0.25]);
  put(head, box(0.5, 0.12, 0.06), GP, [sd * 0.5, 2.3, -4.32], [0, 0, sd * 0.25]);
  put(head, box(0.14, 0.07, 0.04), HOT, [sd * 0.42, 2.28, -4.36]);
  put(head, box(0.12, 0.5, 0.6), SCALE, [sd * 1.0, 2.0, -3.6]); // cheek plates
});
// UPPER BEAK: a heavy stepped wedge ending in a vicious hook, bone saw-teeth along the edge
put(head, box(1.55, 0.5, 1.1), BEAK, [0, 2.02, -4.6]);
put(head, box(1.05, 0.42, 0.55), BEAK, [0, 1.98, -5.35]);
put(head, slope(1.1, 0.3, 0.9), BEAK, [0, 2.4, -4.95]); // beak ridge sloping down to the tip
put(head, slope(0.6, 0.35, 0.6), BEAK, [0, 1.48, -5.48], [-Math.PI / 2, 0, 0]); // the hook
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.06, 0.06), DK, [sd * 0.18, 2.12, -5.64]); // nostrils
  for (let k = 0; k < 4; k++) put(head, slope(0.1, 0.1, 0.24), BONE, [sd * (0.6 - k * 0.06), 1.66, -4.25 - k * 0.3], [-Math.PI / 2, 0, 0]);
});
// glowing throat inside the open mouth
put(head, box(1.1, 0.5, 1.1), GP, [0, 1.6, -3.85]);
put(head, box(0.7, 0.32, 0.5), GC, [0, 1.62, -4.3]);
// ---- JAW: dropped open, bone saw-teeth up, glowing tongue
const jaw = joint('Jaw', [0, 1.75, -3.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
put(jaw, box(1.4, 0.32, 1.8), BEAK, [0, 1.25, -4.1], [-0.3, 0, 0]);
put(jaw, box(1.3, 0.32, 1.1), SKIN, [0, 1.3, -3.35], [-0.2, 0, 0]);
put(jaw, slope(0.6, 0.3, 0.45), BEAK, [0, 1.22, -5.05], [Math.PI / 2 + 0.4, 0, 0]); // chin hook
put(jaw, box(0.6, 0.08, 1.1), GV, [0, 1.46, -4.0], [-0.3, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(jaw, slope(0.1, 0.1, 0.22), BONE, [sd * (0.55 - k * 0.05), 1.55 - k * 0.1, -3.7 - k * 0.3], [Math.PI / 2, 0, 0]);
});
// ---- LEGS: thick, armoured, planted wide; scale plates, crystal elbow spikes, three hooked slope claws
[[-1.35, 'F'], [1.85, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.65;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x + sd * 0.3, 1.45, z], { type: 'leg', phase: sd });
    put(L, box(1.05, 1.0, 1.05), SKIN, [x + sd * 0.3, 0.95, z]);
    put(L, box(0.95, 0.6, 0.95), SKIN, [x + sd * 0.35, 0.45, z - 0.05]);
    put(L, box(1.25, 0.32, 1.3), SKIN2, [x + sd * 0.35, 0.16, z - 0.12]);
    [0, 1].forEach((k) => put(L, box(0.1, 0.32, 0.7), SCALE, [x + sd * (0.86 - k * 0.02), 1.0 - k * 0.42, z]));
    crys(L, [x + sd * 0.8, 1.1, z + 0.1], 0.7, 0.18, 0.5, -sd * 1.0, AME, GP);
    [-1, 0, 1].forEach((t) => put(L, slope(0.22, 0.24, 0.42), CLAW, [x + sd * 0.35 + t * 0.36, 0.12, z - 0.92]));
  });
});
// ---- SPIKED CRYSTAL TAIL
const tail = joint('Tail', [0, 1.55, 2.9], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.0 });
[[1.45, 3.15, 0.85], [1.12, 3.7, 0.65], [0.85, 4.15, 0.5], [0.66, 4.5, 0.36]].forEach(([y, z, s], i) => {
  put(tail, box(s, s, 0.7), i % 2 ? SKIN2 : SKIN, [0, y, z], [0.4, 0, 0]);
  crys(tail, [0, y + s / 2 - 0.05, z], 0.6 - i * 0.08, 0.16, 0.6, 0, i % 2 ? AME : AME3, GP);
});
put(tail, slope(0.3, 0.3, 0.5), AME, [0, 0.55, 4.85], [0.4, Math.PI, 0]);
// ---- SHARD CROWN: a spinning ring of jagged shards hovering over the cluster, a dark gem at its heart
const GY = 7.4;
const gem = joint('Gem', [0, GY, 0.55], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 1.8 });
put(gem, box(0.55, 0.55, 0.55), GP, [0, GY, 0.55], [Math.PI / 4, 0, Math.PI / 4]);
put(gem, box(0.42, 0.9, 0.42), AME2, [0, GY, 0.55], [0, Math.PI / 4, 0]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 1.35, GY + (k % 2 ? 0.15 : -0.15), 0.55 + Math.sin(a) * 1.35];
  put(gem, slope(0.18, 0.3, 0.8), k % 2 ? AME3 : AME, p, [0, -a + Math.PI, 0]); // blades curving round
  put(gem, box(0.2, 0.2, 0.2), GV, p, [Math.PI / 4, 0, Math.PI / 4]);
}
// ---- VFX
fx('body', [TOP[0], TOP[1] + 1.2, TOP[2] + 0.3], 'glitter', { color: 0xe39cff, color2: 0xff4fd8, rate: 12, spread: 120 });
fx('Gem', [0, GY, 0.55], 'sparks', { color: 0xff3ad0, color2: 0xffd8ff, rate: 10, light: 6 });
fx('body', SC, 'aura', { onPart: true, color: 0x9b3cff, color2: 0x35085e, rate: 4 });
fx('Head', [0, 1.7, -4.6], 'embers', { color: 0xff3ad0, color2: 0xc24bff, rate: 12, speed: [0.8, 1.6], accel: [0, 0.6, -1.0], light: 4 });
// ---- ITS OWN TRICKS
act('Snapping Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.18, c: 'bump', t0: 0.25, t1: 1.1 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.25, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 0.55 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 6, t0: 0.55, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.25, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.25, t1: 1.0 },
]);
act('Crystal Quake', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.38, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.9, t1: 1.8 },
  { p: 'Gem', k: 'lift', a: 1.2, c: 'bump', t0: 0.8, t1: 2.0 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.8, t1: 2.0 },
]);
act('Buzzsaw Shell', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.5, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'Gem', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('War Roar', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 7, t0: 0.4, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0.2, t1: 1.8 },
]);
// ==== MODEL END
