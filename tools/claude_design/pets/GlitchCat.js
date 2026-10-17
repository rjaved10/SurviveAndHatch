// META {"name":"Glitch Cat","rarity":"Legendary","egg":"Secret","anim":"Cat","accent":"#ff2ad4","bg":"#0a0a14","cam":[0,4.0,17],"look":[0,3.0,0]}
// ==== MODEL START
// GLITCH CAT (LEGENDARY): a cat that is a corrupted video-game sprite. Built entirely from voxel blocks: a black
// body with glowing magenta + cyan pixels, slices of it torn sideways like a broken signal (RGB split), stepped
// pixel ears, mismatched glowing eyes (one cyan, one magenta), pixel fangs + whiskers, a black-and-gold pixel crown
// set with glowing gems, and a stair-stepped pixel tail. Extra features: a spinning LOADING RING of pixels above its
// head and stray pixel cubes orbiting it.
const BLK = S(0x1b1b26), BLK2 = S(0x2a2a3a), GRY = S(0x3c3c52), MAG = S(0xc81a9c), CYN = S(0x14a6b8), GOLD = S(0xffc23a), GOLD2 = S(0xcf8f1c);
const GM = G(0xff2ad4), GC = G(0x2af6ff), GW = G(0xffffff), GL = G(0x8aff3a), DARK = P(0x050508);
const bx = (parent, s, at, mat, rot) => put(parent, box(s[0], s[1], s[2]), mat, at, rot);
// glowing pixels scattered over a box face: centre c, half sizes h, the face axis + side
const pixels = (parent, c, h, axis, side, n, seed) => {
  for (let k = 0; k < n; k++) {
    const u = ((k * 7 + seed * 3) % 11) / 10 * 2 - 1, v = ((k * 5 + seed * 7) % 9) / 8 * 2 - 1;
    const p = [c[0], c[1], c[2]];
    const mat = (k + seed) % 3 === 0 ? GC : (k + seed) % 3 === 1 ? GM : BLK2;
    if (axis === 0) { p[0] += side * (h[0] + 0.01); p[1] += v * h[1] * 0.8; p[2] += u * h[2] * 0.85; bx(parent, [0.06, 0.2, 0.2], p, mat); }
    if (axis === 1) { p[1] += side * (h[1] + 0.01); p[0] += v * h[0] * 0.8; p[2] += u * h[2] * 0.85; bx(parent, [0.2, 0.06, 0.2], p, mat); }
    if (axis === 2) { p[2] += side * (h[2] + 0.01); p[0] += u * h[0] * 0.8; p[1] += v * h[1] * 0.8; bx(parent, [0.2, 0.2, 0.06], p, mat); }
  }
};
// ---- BODY: blocks
const BC = [0, 2.3, 0.4], BH = [0.95, 0.8, 1.75];
bx(root, [BH[0] * 2, BH[1] * 2, BH[2] * 2], BC, BLK);
const CC = [0, 2.55, -1.15], CH = [1.02, 0.95, 0.7];
bx(root, [CH[0] * 2, CH[1] * 2, CH[2] * 2], CC, BLK);
bx(root, [1.4, 0.3, 3.0], [0, 1.4, 0.4], BLK2); // belly step
bx(root, [1.5, 0.2, 3.2], [0, 3.15, 0.45], GRY); // back step
[-1, 1].forEach((sd) => {
  pixels(root, BC, BH, 0, sd, 9, sd > 0 ? 1 : 4);
  pixels(root, CC, CH, 0, sd, 4, sd > 0 ? 2 : 5);
});
pixels(root, BC, BH, 1, 1, 8, 3);
// GLITCH SLICES: layers of the body torn sideways (an RGB split)
bx(root, [1.95, 0.24, 2.6], [0.38, 1.9, 0.6], MAG);
bx(root, [1.95, 0.18, 2.2], [-0.42, 2.75, 0.2], CYN);
bx(root, [2.08, 0.22, 1.2], [-0.3, 2.3, -1.15], MAG);
bx(root, [1.9, 0.16, 1.4], [0.45, 2.95, 1.4], CYN);
bx(root, [0.08, 0.24, 2.6], [1.37, 1.9, 0.6], GM);
bx(root, [0.08, 0.18, 2.2], [-1.41, 2.75, 0.2], GC);
// gold collar of pixel blocks with a glowing gem
for (let k = -3; k <= 3; k++) bx(root, [0.3, 0.3, 0.3], [k * 0.3, 3.2 - Math.abs(k) * 0.05, -1.88 + Math.abs(k) * 0.08], k % 2 ? GOLD2 : GOLD);
bx(root, [0.32, 0.32, 0.12], [0, 2.85, -1.95], GM);
// ---- LEGS: block columns, pixel claws
[[-1.15, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.62;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.8, z], { type: 'leg', phase: sd });
    bx(L, [0.6, 1.7, 0.62], [x, 1.0, z], BLK);
    bx(L, [0.66, 0.3, 0.86], [x, 0.15, z - 0.12], BLK2);
    bx(L, [0.64, 0.12, 0.64], [x, 1.4, z], sd < 0 ? GM : GC); // pixel band
    [-1, 0, 1].forEach((c) => bx(L, [0.12, 0.12, 0.2], [x + c * 0.2, 0.1, z - 0.62], GW));
    if (fb === 'F') bx(L, [0.62, 0.18, 0.64], [x + sd * 0.12, 0.65, z], sd < 0 ? CYN : MAG); // a torn slice
  });
});
// ---- TAIL: stair-stepped pixels, glowing tip
const tail = joint('Tail', [0, 2.7, 2.15], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.0 });
[[0, 2.7, 2.35], [0, 3.05, 2.7], [0, 3.45, 2.95], [0.15, 3.85, 3.1], [0, 4.25, 3.1], [-0.15, 4.65, 2.95], [0, 5.0, 2.7]].forEach((p, i) => {
  bx(tail, [0.46 - i * 0.02, 0.46 - i * 0.02, 0.46 - i * 0.02], p, i === 6 ? GM : i % 3 === 2 ? GRY : BLK);
  if (i === 3) bx(tail, [0.5, 0.12, 0.5], [p[0] + 0.25, p[1] + 0.1, p[2]], GC);
});
bx(tail, [0.26, 0.26, 0.26], [0, 5.32, 2.55], GC);
// ---- HEAD: a big block head, pixel ears, mismatched eyes
const head = joint('Head', [0, 3.05, -1.5], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
const HC = [0, 3.75, -2.05];
bx(head, [2.0, 1.6, 1.6], HC, BLK);
bx(head, [1.8, 0.2, 1.4], [0, 4.6, -2.0], GRY);
bx(head, [1.0, 0.55, 0.4], [0, 3.25, -3.0], BLK2); // muzzle
bx(head, [0.3, 0.2, 0.12], [0, 3.45, -3.24], GM); // pixel nose
bx(head, [0.6, 0.06, 0.08], [0, 3.1, -3.22], DARK); // stern mouth
[-1, 1].forEach((sd) => {
  bx(head, [0.1, 0.18, 0.1], [sd * 0.2, 2.98, -3.2], GW); // pixel fangs
  styledEye('cat', head, [sd * 0.48, 3.92, -2.86], [sd * 0.25, 0, -1], 0.38, sd < 0 ? 0x2af6ff : 0xff2ad4, BLK2);
  // stepped pixel ears with glowing insides
  [[0.7, 0.42, 4.75], [0.5, 0.36, 5.1], [0.3, 0.3, 5.42]].forEach(([w, h, y], k) => {
    bx(head, [w, h, 0.42], [sd * (0.72 + k * 0.08), y, -1.9], BLK);
    if (k < 2) bx(head, [w * 0.5, h * 0.8, 0.08], [sd * (0.72 + k * 0.08), y, -2.13], sd < 0 ? GC : GM);
  });
  // pixel whiskers
  [0, 1].forEach((k) => bx(head, [0.7, 0.07, 0.07], [sd * 0.85, 3.3 - k * 0.15, -2.95], k ? GC : GM));
  // RGB-split ghost edges on the head
  [[0.55, 0.22, -1.6], [-0.2, 0.18, -2.4], [0.25, 0.12, -1.95]].forEach(([dy, h, z], k) => bx(head, [0.1, h, 0.5 + k * 0.15], [sd * 1.04, 3.75 + dy * sd, z], (k + (sd > 0 ? 1 : 0)) % 2 ? GM : GC));
  bx(head, [0.3, 0.2, 1.6], [sd * 0.95 + sd * 0.12, 4.25 - (sd > 0 ? 0.6 : 0), -2.05], sd < 0 ? CYN : MAG); // a torn slice of the head
});
// PIXEL CROWN: black + gold steps with glowing gems
bx(head, [1.0, 0.22, 1.0], [0, 4.82, -2.15], GOLD2);
[-0.4, -0.13, 0.13, 0.4].forEach((x, k) => {
  const h = k === 1 || k === 2 ? 0.6 : 0.42;
  bx(head, [0.22, h, 0.22], [x, 4.93 + h / 2, -2.55], GOLD);
  bx(head, [0.16, 0.16, 0.06], [x, 4.93 + h - 0.12, -2.7], [GC, GM, GL, GC][k]);
});
bx(head, [0.3, 0.3, 0.1], [0, 4.82, -2.62], GW);
// ---- LOADING RING above the head (spins)
const LR = [0, 6.15, -1.7];
const ring = joint('Loading', LR, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 3.2 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const s = 0.28 - k * 0.018;
  bx(ring, [s, s, s], [LR[0] + Math.cos(a) * 0.75, LR[1], LR[2] + Math.sin(a) * 0.75], k < 3 ? GC : k < 5 ? GRY : BLK2, [0, -a, 0]);
}
// ---- STRAY PIXELS orbiting (slow, the other way)
const OC = [0, 2.6, 0.3];
const px = joint('Pixels', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.8 });
[[0.3, 2.6, 1.2, 0.34, GM], [1.6, 2.4, 0.3, 0.26, BLK2], [2.5, 2.7, 1.8, 0.3, GC], [3.6, 2.5, 0.6, 0.22, GL], [4.6, 2.6, 1.4, 0.32, BLK], [5.5, 2.4, 0.0, 0.24, GM]].forEach(([a, r, dy, s, m], i) => {
  bx(px, [s, s, s], [OC[0] + Math.cos(a) * r, OC[1] + dy, OC[2] + Math.sin(a) * r], m, [i * 0.4, i * 0.7, 0]);
});
// ---- VFX
fx('body', [0, 2.5, 0.3], 'glitter', { onPart: true, rate: 10, color: 0xff2ad4, color2: 0x2af6ff });
fx('Loading', [LR[0], LR[1], LR[2]], 'sparks', { rate: 8, color: 0x2af6ff, color2: 0xffffff, light: 4 });
// ---- ITS OWN TRICKS
act('Glitch Out', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.18, c: 'wave', f: 13, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.25, c: 'wave', f: 9, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 11, t0: 0.1, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 12, t0: 0, t1: 1.6 },
]);
act('Lag Spike', 2.0, [
  { p: 'body', k: 'lift', a: 1.6, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.3, t1: 1.7 },
  { p: 'Loading', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.3, t1: 1.7 },
]);
act('Respawn', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'Pixels', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'wave', f: 8, t0: 1.2, t1: 1.8 },
]);
act('Pixel Pounce', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 1.5, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.4, t1: 1.4 },
]);
// ==== MODEL END
