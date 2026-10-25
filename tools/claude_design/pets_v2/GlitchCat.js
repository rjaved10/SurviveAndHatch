// META {"name":"Glitch Cat","rarity":"Legendary","egg":"Secret","anim":"Cat","accent":"#ff2ad4","bg":"#0a0a14","cam":[6.5,4.8,-10.5],"look":[0,2.9,0.2]}
// ==== MODEL START
// GLITCH CAT v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A cat that is a corrupted video-game sprite: a black
// cat with a real cat build (chest / middle / hips, a neck, thick back thighs) - a darker saddle + crown cap, a
// grey belly + muzzle, glowing magenta + cyan PIXELS scattered over its flanks, and slices of it TORN SIDEWAYS like a
// broken signal (magenta + cyan slabs jutting out of one side, ghost edges on the other). Stepped pixel ears with
// glowing insides, MISMATCHED glowing slit eyes (one cyan, one magenta) under angled brows, pixel fangs + whiskers, a
// black-and-gold pixel crown set with glowing gems, a gold pixel collar with a gem, and a stair-stepped pixel tail
// with a glowing tip. Legendary extras: a spinning LOADING RING of pixels above its head and stray pixel cubes
// orbiting it.
const BLK = S(0x1b1b26), BLK2 = S(0x2a2a3a), BLK3 = S(0x101018), GRY = S(0x3c3c52), GRY2 = S(0x55556e);
const MAG = S(0xc81a9c), CYN = S(0x14a6b8), GOLD = S(0xffc23a), GOLD2 = S(0xcf8f1c);
const GM = G(0xff2ad4), GC = G(0x2af6ff), GW = G(0xffffff), GL = G(0x8aff3a), DARK = P(0x050508);
// glowing pixels on a flank: x = the face, a list of [y, z] spots
const pix = (parent, x, spots, k0) => spots.forEach(([y, z], k) => put(parent, box(0.06, 0.2, 0.2), (k + k0) % 3 === 0 ? GC : (k + k0) % 3 === 1 ? GM : BLK2, [x, y, z]));
// ---- BODY: chest, middle, hips; a darker saddle, a grey belly, a neck
put(root, box(1.6, 1.4, 1.0), BLK, [0, 2.15, -0.65]);
put(root, box(1.45, 1.25, 1.25), BLK, [0, 2.1, 0.45]);
put(root, box(1.6, 1.35, 0.95), BLK, [0, 2.15, 1.45]);
put(root, box(1.3, 0.16, 2.9), BLK3, [0, 2.86, 0.45]); // saddle
put(root, box(1.1, 0.14, 2.6), GRY, [0, 1.42, 0.45]); // belly
put(root, box(1.0, 1.0, 0.1), GRY, [0, 2.05, -1.18]); // bib
put(root, box(1.1, 0.9, 0.75), BLK, [0, 2.8, -1.0]); // neck
[-1, 1].forEach((sd) => {
  pix(root, sd * 0.83, [[2.3, -0.8], [1.9, -0.45], [2.5, 0.1], [2.0, 0.6], [2.4, 1.1], [1.85, 1.5], [2.55, 1.7]], sd > 0 ? 0 : 1);
  pix(root, sd * 0.76, [[2.2, 0.35]], 2);
});
[[-0.3, -0.4], [0.35, 0.3], [-0.2, 1.2], [0.3, 1.6]].forEach(([x, z], k) => put(root, box(0.2, 0.06, 0.2), k % 2 ? GM : GC, [x, 2.97, z]));
// GLITCH SLICES: layers of the body torn sideways (an RGB split)
put(root, box(1.7, 0.22, 2.6), MAG, [0.3, 1.85, 0.6]);
put(root, box(1.7, 0.16, 2.2), CYN, [-0.32, 2.55, 0.2]);
put(root, box(1.75, 0.2, 1.0), MAG, [-0.28, 2.3, -0.65]);
put(root, box(1.7, 0.14, 1.0), CYN, [0.3, 2.7, 1.45]);
put(root, box(0.06, 0.22, 2.6), GM, [1.17, 1.85, 0.6]);
put(root, box(0.06, 0.16, 2.2), GC, [-1.19, 2.55, 0.2]);
// gold pixel collar + glowing gem
put(root, box(1.2, 0.24, 0.85), GOLD2, [0, 3.0, -1.0]);
[-0.4, 0, 0.4].forEach((x, k) => put(root, box(0.26, 0.26, 0.1), k === 1 ? GOLD : GOLD2, [x, 2.85, -1.45]));
put(root, box(0.24, 0.24, 0.08), GM, [0, 2.65, -1.45], [0, 0, Math.PI / 4]);
// ---- LEGS: thigh + shin + paw, pixel bands, pixel claws
[[-0.75, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 0.45 : 0.6); // rule 8: front 0.1 inside the chest, back haunch 0.13 proud
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.67 : 1.97, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.5, 0.75, 0.5), BLK, [x, 1.3, z]);
    else put(L, box(0.66, 1.05, 0.85), BLK, [x, 1.45, z]);
    put(L, box(0.46, 0.85, 0.46), BLK2, [x, 0.55, z]);
    put(L, box(0.5, 0.12, 0.5), sd < 0 ? GC : GM, [x, 0.85, z]); // pixel band
    put(L, box(0.56, 0.2, 0.68), GRY, [x, 0.1, z - 0.08]);
    [-0.15, 0, 0.15].forEach((dx) => put(L, box(0.1, 0.1, 0.14), GW, [x + dx, 0.08, z - 0.46]));
    if (fb === 'F') put(L, box(0.5, 0.16, 0.5), sd < 0 ? CYN : MAG, [x + sd * 0.2, 0.62, z]); // a torn slice
  });
});
// ---- TAIL: stair-stepped pixels, glowing tip
const tail = joint('Tail', [0, 2.6, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.0 });
[[0, 2.6, 2.05], [0, 2.95, 2.4], [0, 3.35, 2.65], [0.12, 3.75, 2.8], [0, 4.15, 2.8], [-0.12, 4.55, 2.65], [0, 4.9, 2.4]].forEach((p, i) => {
  const s = 0.46 - i * 0.025;
  put(tail, box(s, s, s), i === 6 ? GM : i % 3 === 2 ? GRY : BLK, p);
  if (i === 3) put(tail, box(0.5, 0.12, 0.5), GC, [p[0] + 0.22, p[1] + 0.1, p[2]]);
});
put(tail, box(0.26, 0.26, 0.26), GC, [0, 5.2, 2.2]);
// ---- HEAD: skull, darker brow + cap, grey muzzle + jaw, cheeks, stepped pixel ears
const head = joint('Head', [0, 3.0, -1.1], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
put(head, box(1.95, 1.5, 1.5), BLK, [0, 3.75, -1.65]);
put(head, box(1.75, 0.18, 1.3), BLK3, [0, 4.55, -1.6]); // cap
put(head, box(2.0, 0.24, 0.35), BLK3, [0, 4.3, -2.28]); // brow
put(head, box(1.0, 0.45, 0.5), GRY, [0, 3.3, -2.55]); // muzzle
put(head, box(0.3, 0.18, 0.12), GM, [0, 3.5, -2.82]); // pixel nose
put(head, box(0.8, 0.22, 0.45), GRY2, [0, 3.0, -2.45]); // jaw
put(head, box(0.6, 0.05, 0.06), DARK, [0, 3.12, -2.81]); // stern mouth
[-1, 1].forEach((sd) => {
  put(head, box(0.1, 0.2, 0.1), GW, [sd * 0.2, 3.0, -2.72]); // pixel fangs
  put(head, box(0.45, 0.5, 0.6), BLK2, [sd * 0.82, 3.35, -2.15]); // cheeks
  // mismatched glowing slit eyes under an angled brow
  const GE = sd < 0 ? GC : GM;
  put(head, box(0.6, 0.36, 0.06), DARK, [sd * 0.46, 3.9, -2.42]);
  put(head, box(0.48, 0.26, 0.06), GE, [sd * 0.46, 3.9, -2.45]);
  put(head, box(0.08, 0.26, 0.05), DARK, [sd * 0.38, 3.9, -2.48]);
  put(head, box(0.06, 0.06, 0.04), GW, [sd * 0.56, 3.97, -2.5]);
  put(head, box(0.66, 0.14, 0.12), BLK3, [sd * 0.47, 4.13, -2.46], [0, 0, sd * 0.22]);
  // stepped pixel ears with glowing insides
  [[0.7, 0.42, 4.75], [0.5, 0.36, 5.1], [0.3, 0.3, 5.42]].forEach(([w, h, y], k) => {
    put(head, box(w, h, 0.42), BLK, [sd * (0.62 + k * 0.08), y, -1.55]);
    if (k < 2) put(head, box(w * 0.5, h * 0.8, 0.06), sd < 0 ? GC : GM, [sd * (0.62 + k * 0.08), y, -1.79]);
  });
  // pixel whiskers
  [0, 1].forEach((k) => put(head, box(0.7, 0.07, 0.07), k ? GC : GM, [sd * 0.85, 3.35 - k * 0.15, -2.62]));
  // RGB-split ghost edges + a torn slice of the head
  [[0.4, 0.22, -1.3], [-0.25, 0.18, -2.0]].forEach(([dy, h, z], k) => put(head, box(0.06, h, 0.55), (k + (sd > 0 ? 1 : 0)) % 2 ? GM : GC, [sd * 1.0, 3.75 + dy * sd, z]));
  put(head, box(0.3, 0.2, 1.5), sd < 0 ? CYN : MAG, [sd * 1.07, 4.05 - (sd > 0 ? 0.55 : 0), -1.65]);
});
// PIXEL CROWN: gold steps with glowing gems
put(head, box(1.0, 0.22, 1.0), GOLD2, [0, 4.73, -1.75]);
[-0.4, -0.13, 0.13, 0.4].forEach((x, k) => {
  const h = k === 1 || k === 2 ? 0.6 : 0.42;
  put(head, box(0.22, h, 0.22), GOLD, [x, 4.84 + h / 2, -2.1]);
  put(head, box(0.16, 0.16, 0.06), [GC, GM, GL, GC][k], [x, 4.84 + h - 0.12, -2.24]);
});
put(head, box(0.3, 0.3, 0.1), GW, [0, 4.75, -2.27]);
// ---- LOADING RING above the head (spins)
const LR = [0, 6.1, -1.5];
const ring = joint('Loading', LR, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 3.2 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const s = 0.28 - k * 0.018;
  put(ring, box(s, s, s), k < 3 ? GC : k < 5 ? GRY : BLK2, [LR[0] + Math.cos(a) * 0.75, LR[1], LR[2] + Math.sin(a) * 0.75], [0, -a, 0]);
}
// ---- STRAY PIXELS orbiting (slow, the other way)
const OC = [0, 2.6, 0.3];
const px = joint('Pixels', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: -0.8 });
[[0.3, 2.6, 1.2, 0.34, GM], [1.6, 2.4, 0.3, 0.26, BLK2], [2.5, 2.7, 1.8, 0.3, GC], [3.6, 2.5, 0.6, 0.22, GL], [4.6, 2.6, 1.4, 0.32, BLK], [5.5, 2.4, 0.0, 0.24, GM]].forEach(([a, r, dy, s, m], i) => {
  put(px, box(s, s, s), m, [OC[0] + Math.cos(a) * r, OC[1] + dy, OC[2] + Math.sin(a) * r], [i * 0.4, i * 0.7, 0]);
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
