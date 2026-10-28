// META {"name":"Magma Rhino","rarity":"Mythic","egg":"Volcano","anim":"Bear","accent":"#ff5a10","bg":"#1a0c08","cam":[11,6.5,-15],"look":[0,3.0,-0.5]}
// ==== MODEL START
// MAGMA RHINO v3 (MYTHIC) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A hulking obsidian war-rhino, head
// slung low and forward ready to charge: a stepped basalt barrel (raised armoured shoulder hump, middle, hips, dark
// belly) under heavy obsidian armour band blocks split by glowing magma crack bars, a crest of jagged slope spikes
// with molten roots down its spine, stepped pauldrons with fans of spikes, a massive stepped obsidian horn veined
// with lava and a molten tip (+ a second horn), narrow burning slit eyes under a V of brow plates, an open snarling
// maw with a glowing throat, fang slopes and up-curving tusk bars, pillar legs in lava-slotted greaves with black
// claw slopes, a spiked magma tail club, and a crown of jagged molten rocks orbiting high above its back.
const OBS = S(0x2b2327), OBS2 = S(0x1a1518), OBS3 = S(0x3e3236), HIDE = S(0x4a2b24), HIDE2 = S(0x351e19);
const TUSK = S(0xcdb58c), TUSK2 = S(0x9a8462), CLAW = S(0x141012), DARK = P(0x0a0607);
const LAVA = G(0xff5a10), LAVA2 = G(0xffa62a), CORE = G(0xffe27a);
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
// a jagged obsidian spike with a molten root
const jag = (parent, at, dir, len, w) => {
  // (the spike grows out of the middle of its collar instead of filling it from the base: the two shared most of a
  // block; the collar starts a hair further back so their base faces no longer fight)
  const d = V(...dir).normalize(), o = (k) => [at[0] + d.x * k, at[1] + d.y * k, at[2] + d.z * k];
  tip(parent, o(len * 0.2), dir, len * 0.8, w, OBS2);
  tip(parent, o(-0.04), dir, len * 0.45, w * 1.25, OBS3);
  // the molten root: a glowing plate under the collar's base, turned with it (it was a square block the collar cut across)
  put(parent, box(w * 1.4, w * 1.4, 0.08), LAVA, o(-0.1)).quaternion.setFromUnitVectors(V(0, 0, -1), d);
};
const crackBars = (parent, pts, w) => { for (let i = 1; i < pts.length; i++) bar(parent, pts[i - 1], pts[i], w, LAVA, w * 1.6); };
// ---- BODY: a heavy barrel, raised armoured hump, armour bands cracked with magma
put(root, box(3.4, 2.6, 4.4), HIDE, [0, 2.85, 0.45]);
put(root, box(3.0, 3.0, 4.0), HIDE, [0, 2.85, 0.45]);
put(root, box(2.6, 0.5, 3.6), HIDE2, [0, 1.45, 0.4]); // dark belly
put(root, box(3.3, 2.4, 2.6), OBS3, [0, 3.65, -0.75]); // shoulder hump
put(root, box(2.8, 0.4, 2.2), OBS3, [0, 5.0, -0.75]);
[[0.6, OBS3], [1.6, OBS]].forEach(([z, M]) => { // armour bands over the back + flanks
  put(root, box(3.6, 2.4, 0.85), M, [0, 3.05, z]);
  put(root, box(3.0, 0.4, 0.85), M, [0, 4.4, z]);
});
[-1, 1].forEach((sd) => {
  // (the crack under the pauldron stops below it - its top zig ran up inside the pauldron)
  [[0.6, 1.83], [1.6, 1.83], [-0.75, 1.68]].forEach(([z, x], i) => crackBars(root, [[sd * x, 2.2, z - 0.1], [sd * x, 2.75, z + 0.2], [sd * x, 3.3, z - 0.15], [sd * x, 3.85, z + 0.12]].slice(0, i === 2 ? 3 : 4).map((p) => [p[0] + sd * 0.03, p[1] + (i === 2 ? 0.4 : 0), p[2]]), 0.09));
  // heavy stepped pauldrons, each with a fan of spikes
  put(root, box(1.0, 1.0, 1.8), OBS, [sd * 1.75, 3.7, -1.0], [0, 0, -sd * 0.3]);
  put(root, box(1.05, 0.2, 1.85), OBS2, [sd * 1.85, 3.15, -1.0], [0, 0, -sd * 0.35]);
  for (let k = 0; k < 3; k++) jag(root, [sd * (2.05 + k * 0.05), 4.1 - k * 0.1, -1.5 + k * 0.45], [sd * 0.8, 1, 0.1 + k * 0.15], 0.95 - k * 0.15, 0.32);
  put(root, box(0.9, 0.8, 1.2), OBS, [sd * 1.65, 3.5, 1.85], [0, 0, -sd * 0.3]); // hip plates
  jag(root, [sd * 1.95, 3.8, 1.9], [sd * 0.8, 1, 0.4], 0.6, 0.26);
});
// dorsal crest: jagged spikes down the spine, tallest over the hump; a side row angled outwards
[[-1.1, 5.15, 1.45], [-0.3, 5.15, 1.3], [0.55, 4.55, 1.05], [1.35, 4.55, 0.9], [2.1, 4.3, 0.7]].forEach(([z, y, l]) => jag(root, [0, y, z], [0, 1, 0.45], l, 0.5));
[-1, 1].forEach((sd) => [[-1.25, 4.95, 0.85], [-0.35, 4.95, 0.8], [0.6, 4.55, 0.7], [1.5, 4.55, 0.55]].forEach(([z, y, l]) => jag(root, [sd * 0.85, y, z], [sd * 0.75, 1, 0.35], l, 0.34)));
put(root, box(2.2, 2.0, 1.4), HIDE, [0, 3.1, -2.3]); // thick neck
// ---- TAIL (lashes): thick stepped bars, a spiked magma club
const tail = joint('Tail', [0, 3.0, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 2.0 });
const tp = [[0, 3.05, 2.5], [0, 2.75, 3.15], [0, 2.2, 3.55], [0, 1.75, 3.75]];
for (let i = 0; i < tp.length - 1; i++) bar(tail, tp[i], tp[i + 1], 0.6 - i * 0.12, HIDE);
const TC = tp[tp.length - 1];
put(tail, box(0.9, 0.8, 0.95), OBS, TC);
put(tail, box(0.94, 0.12, 0.99), LAVA, [TC[0], TC[1] + 0.1, TC[2]]);
[[0, 1, 0.3], [0.9, 0.3, 0.2], [-0.9, 0.3, 0.2], [0, 0.1, 1]].forEach((d) => tip(tail, [TC[0] + d[0] * 0.4, TC[1] + d[1] * 0.35, TC[2] + d[2] * 0.42], d, 0.5, 0.24, OBS2));
// ---- LEGS: pillar legs (their own thick blocks, proud of the body), lava-slotted greaves, black claws
[[-1.1, 'F'], [1.65, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.0, z], { type: 'leg', phase: sd });
    put(L, box(1.2, 1.5, 1.4), HIDE, [x, 2.25, z]); // thigh / shoulder (stands proud of the barrel)
    put(L, box(1.05, 1.2, 1.1), HIDE, [x, 1.15, z - 0.05]); // (shin ends inside the greave - it poked out below it)
    put(L, box(1.2, 0.9, 1.25), OBS, [x, 0.95, z - 0.05]); // greave
    put(L, box(1.3, 0.14, 1.35), OBS3, [x, 1.45, z - 0.05]);
    [-0.35, 0, 0.35].forEach((dx) => put(L, box(0.1, 0.45, 0.06), LAVA, [x + dx, 0.95, z - 0.7]));
    tip(L, [x + sd * 0.6, 1.3, z - 0.05], [sd, 0.6, -0.2], 0.45, 0.22, OBS2); // knee spike
    put(L, box(1.3, 0.4, 1.4), OBS2, [x, 0.2, z - 0.15]); // foot
    [-1, 0, 1].forEach((c) => tip(L, [x + c * 0.38, 0.18, z - 0.85], [c * 0.25, -0.3, -1], 0.42, 0.24, CLAW));
  });
});
// ---- HEAD (low and forward): skull, snout, open snarling maw, slit eyes under brow plates, horn, tusks
const head = joint('Head', [0, 3.05, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
put(head, box(2.1, 1.8, 2.0), HIDE, [0, 3.0, -3.35]); // skull
put(head, box(1.8, 1.0, 1.4), HIDE, [0, 2.8, -4.6]); // upper muzzle
put(head, box(1.3, 0.8, 0.6), HIDE2, [0, 2.75, -5.5]); // snout tip
put(head, box(1.3, 0.4, 1.6), HIDE2, [0, 1.85, -4.3], [-0.3, 0, 0]); // dropped lower jaw
put(head, box(1.5, 0.12, 1.5), LAVA, [0, 2.24, -4.25], [-0.15, 0, 0]); // molten glow in the open maw
put(head, box(1.0, 0.6, 0.6), CORE, [0, 2.3, -3.6]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) { // fangs: down from the muzzle, up from the jaw
    tip(head, [sd * (0.7 - k * 0.1), 2.3, -4.0 - k * 0.35], [0, -1, -0.1], k === 3 ? 0.55 : 0.36, k === 3 ? 0.18 : 0.13, TUSK);
    tip(head, [sd * (0.5 - k * 0.08), 2.0 - k * 0.1, -3.95 - k * 0.3], [0, 1, 0.05], 0.28, 0.12, TUSK);
  }
  // big tusks rising from the jaw corners
  const tk = [[sd * 0.65, 1.85, -4.8], [sd * 0.95, 2.25, -5.1], [sd * 1.05, 2.8, -5.2], [sd * 0.92, 3.2, -4.95]];
  for (let i = 0; i < tk.length - 1; i++) bar(head, tk[i], tk[i + 1], 0.3 - i * 0.07, TUSK);
  put(head, box(0.32, 0.12, 0.32), TUSK2, tk[1]);
  put(head, box(0.22, 0.08, 0.06), DARK, [sd * 0.32, 2.85, -5.82], [0, 0, -sd * 0.6]); // nostrils
  slitEye(head, sd * 0.62, 3.42, -4.38, sd, 0xffe27a, OBS, 1.1);
  tip(head, [sd * 1.05, 3.7, -4.1], [sd * 0.7, 0.6, 0.6], 0.6, 0.24, OBS2); // brow horn
  put(head, box(0.75, 0.26, 0.7), OBS3, [sd * 0.36, 3.95, -4.05], [-0.2, 0, sd * 0.32]); // V of forehead plates
  tip(head, [sd * 0.9, 3.6, -2.6], [sd * 0.6, 0.55, 0.8], 0.9, 0.42, OBS3); // swept-back armoured ears
  put(head, box(0.4, 1.0, 1.2), OBS, [sd * 1.1, 2.7, -3.3]); // cheek plates
  bar(head, [sd * 1.32, 3.0, -3.7], [sd * 1.32, 2.4, -3.0], 0.08, LAVA);
});
// THE HORN: massive stepped obsidian, curving up and forward, lava veins, molten tip
const HP = [[0, 3.2, -5.0], [0, 3.9, -5.5], [0, 4.8, -5.65], [0, 5.65, -5.25]];
for (let i = 0; i < HP.length - 1; i++) {
  const w = 0.95 - i * 0.25;
  bar(head, HP[i], HP[i + 1], w, OBS);
  if (i > 0) put(head, box(w + 0.08, w * 0.6, w + 0.08), OBS2, HP[i]);
  bar(head, [HP[i][0], HP[i][1], HP[i][2] - w * 0.5 - 0.04], [HP[i + 1][0], HP[i + 1][1], HP[i + 1][2] - w * 0.4 - 0.04], 0.1, LAVA, 0.08); // (laid on the horn's face, less deep)
}
const HT = HP[HP.length - 1];
tip(head, HT, [0, 0.65, 0.75], 0.5, 0.26, CORE);
put(head, box(0.3, 0.3, 0.3), LAVA2, HT);
put(head, box(1.05, 0.25, 1.05), OBS2, [0, 3.35, -5.05]).quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0.7, -0.5).normalize()); // horn root ring (turned with the horn - it sat square across it)
bar(head, [0, 3.85, -4.3], [0, 4.4, -4.4], 0.5, OBS3); // second horn behind it
tip(head, [0, 4.4, -4.4], [0, 1, 0.3], 0.4, 0.34, OBS3);
put(head, box(0.18, 0.18, 0.18), LAVA2, [0, 4.75, -4.3]);
// (the head is built at 1x and shown 1.2x so the face reads from pen distance)
const HSC = 1.2, HJ = [0, 3.05, -2.2], hs = (q) => [HJ[0] + (q[0] - HJ[0]) * HSC, HJ[1] + (q[1] - HJ[1]) * HSC, HJ[2] + (q[2] - HJ[2]) * HSC];
head.children.forEach((o) => { o.position.multiplyScalar(HSC); o.scale.multiplyScalar(HSC); });
// ---- ORBIT (spins): a crown of jagged molten rocks circling high above the back
const OC = [0, 6.1, 0.35];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.0 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.25;
  const p = [Math.cos(a) * 2.9, OC[1] + (k % 2 ? 0.35 : -0.15), OC[2] + Math.sin(a) * 2.9];
  put(orbit, box(0.75, 0.65, 0.7), OBS2, p, [k * 0.4, k * 0.7, 0.3]);
  put(orbit, box(0.79, 0.1, 0.74), LAVA, p, [k * 0.4, k * 0.7, 0.3]);
  tip(orbit, [p[0], p[1] + 0.25, p[2]], [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], 0.45, 0.24, OBS3);
  put(orbit, box(0.2, 0.2, 0.2), LAVA2, [p[0] - Math.sin(a) * 0.62, p[1] - 0.1, p[2] + Math.cos(a) * 0.62]);
}
// ---- VFX
fx('body', [0, 4.2, 0.4], 'embers', { onPart: true, rate: 14, color: 0xff5a10, color2: 0xffd36b });
fx('Head', hs([HT[0], HT[1] + 0.3, HT[2] + 0.1]), 'flame', { rate: 16, size: [0.5, 0.05], color: 0xff4a0a, color2: 0xffc23a, light: 6 });
fx('Head', hs([0, 2.85, -5.9]), 'smoke', { rate: 5, size: [0.3, 1.2], color: 0x3a3034, color2: 0x161214 });
fx('Head', hs([0, 1.9, -4.9]), 'drip', { rate: 5, size: [0.2, 0.1], color: 0xffa62a, color2: 0xff3a00, light: 4 });
// ---- ITS OWN TRICKS
act('Magma Charge', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0.8, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 1.2, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.0 },
]);
act('Volcanic Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 1.0, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.9, t1: 2.2 },
  { p: 'Orbit', k: 'lift', a: -0.6, c: 'bump', t0: 0.9, t1: 1.6 },
]);
act('Eruption Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 2.4 },
]);
act('Horn Gore', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'bump', t0: 0.45, t1: 0.95 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 2.5, t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0.45, t1: 0.95 },
]);
// ==== MODEL END
