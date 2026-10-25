// META {"name":"Cake Golem","rarity":"Secret","egg":"Candy","anim":"Titan","accent":"#ff3d5a","bg":"#1a0a08","cam":[12,8.5,-17],"look":[0,4.6,0]}
// ==== MODEL START
// CAKE GOLEM v3 (Secret) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A NIGHTMARE CAKE COLOSSUS: a hunched,
// gorilla-shouldered titan whose torso is literally stacked CAKE TIERS of burnt dark chocolate sponge, glowing molten
// jam filling between the layers, armoured in slabs of cracked blood-red frosting (drips + glowing jam cracks). A
// cracked-open JAM HEART in its chest ringed with sugar-glass shards. A low, forward-thrust block skull with a frosting
// cap, a heavy chocolate brow over narrow burning jam eyes, a split jaw full of jagged sugar-glass teeth around a
// glowing jam throat, and two huge striped CANDLE HORNS burning with real fire. Melted candles burn along its back hump,
// sugar-glass shards jut from its shoulders, and its knuckle-walking arms end in enormous MOLTEN-CHOCOLATE FISTS split
// by glowing orange cracks.
const CH = S(0x3b1d10), CH2 = S(0x26120a), CH3 = S(0x51291a), SP = S(0x5e3220); // burnt chocolate sponge
const FR = S(0x8e1f38), FR2 = S(0x6a1429), FR3 = S(0xb02a48); // blood-red frosting armour
const WAX = S(0xe9d6b8), WAX2 = S(0x7a1428), WICK = S(0x140806); // candle wax (bone + dark red stripes)
const GLASS = P(0xd6f1ff), GLASS2 = P(0xa8d8f0), DARK = P(0x0c0505);
const JAM = G(0xff1f4a), JAM2 = G(0xff5a7a), MOLT = G(0xff7a1a), FIRE = G(0xffb02e), FIRE2 = G(0xfff07a);
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: glass shards, flames, claws)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
const seg = (parent, a, b, w, h, mat) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + Math.min(w, h) * 0.5), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
const shard = (parent, p, dir, len, w, mat) => spire(parent, mat || GLASS, p, w, len, dir, 3);
// a flame: hot core block + a tall stepped tongue + a pale inner tongue
const fire = (parent, p, s) => {
  put(parent, box(s * 0.9, s * 0.9, s * 0.9), MOLT, [p[0], p[1] + s * 0.4, p[2]], [0, Math.PI / 4, 0]);
  spire(parent, FIRE, [p[0], p[1] + s * 0.6, p[2]], s * 0.8, s * 1.6, [0, 1, 0], 4);
  spire(parent, FIRE2, [p[0], p[1] + s * 0.7, p[2] - s * 0.1], s * 0.45, s * 1.1, [0.15, 1, 0.1], 3);
};
// ---- BODY: stacked cake tiers (huge back hump + shoulders, head slung low in front)
//            y0   y1    w    d    z
const TIERS = [[2.5, 3.2, 2.6, 2.1, 0.45], [3.2, 4.0, 3.4, 2.7, 0.4], [4.0, 4.9, 3.6, 2.9, 0.3], [4.9, 5.8, 4.4, 3.4, 0.15],
  [5.8, 6.6, 5.2, 3.8, -0.05], [6.6, 7.3, 5.2, 3.9, 0.0], [7.3, 7.85, 4.2, 3.2, 0.15], [7.85, 8.15, 2.6, 2.2, 0.4]];
TIERS.forEach(([y0, y1, w, d, z], i) => put(root, box(w, y1 - y0 + 0.02, d), [CH, SP, CH, CH3, CH, SP, CH3, CH][i], [0, (y0 + y1) / 2, z]));
// glowing jam filling between the layers
[[3.55, 3.4, 2.7, 0.4], [4.75, 3.6, 2.9, 0.3], [6.05, 5.2, 3.8, -0.05]].forEach(([y, w, d, z], i) => put(root, box(w + 0.1, 0.16, d + 0.1), i === 1 ? JAM : JAM2, [0, y, z]));
// CRACKED FROSTING ARMOUR: slabs on the tier faces, drips below, glowing jam cracks across
let pk = 0;
const slab = (p, ry, w) => {
  const m = put(root, box(w, 1.0, 0.26), pk % 3 === 0 ? FR2 : pk % 3 === 1 ? FR : FR3, p, [0, ry, ((pk * 5) % 7 - 3) * 0.05]);
  const out = [Math.sin(ry) * -0.0, 0, 0];
  const dx = Math.cos(ry), dz = -Math.sin(ry); // along the slab
  put(root, box(0.2, 0.4 + (pk % 3) * 0.12, 0.2), pk % 2 ? FR : FR2, [p[0] + dx * w * 0.25 + out[0], p[1] - 0.6 - (pk % 3) * 0.06, p[2] + dz * w * 0.25], [0, ry, 0]);
  if (pk % 2 === 0) put(root, box(w * 0.7, 0.08, 0.3), JAM, [p[0], p[1] + 0.1, p[2]], [0, ry, 0.5]);
  pk++;
  return m;
};
[[4.45, 3.6, 2.9, 0.3], [5.35, 4.4, 3.4, 0.15], [6.95, 5.2, 3.9, 0.0]].forEach(([y, w, d, z], t) => {
  [-1, 1].forEach((sd) => {
    [-0.8, 0.4].forEach((zz) => slab([sd * (w / 2 + 0.1), y, z + zz * d * 0.4], Math.PI / 2, 1.0)); // flanks
    slab([sd * w * 0.25, y, z + d / 2 + 0.1], 0, 1.15); // back
    if (t < 2) slab([sd * w * (t ? 0.33 : 0.3), y, z - d / 2 - 0.1], 0, 0.95); // front (the middle row frames the heart)
  });
});
// THE JAM HEART: a cracked-open cavity in the chest with a glowing core + sugar-glass shards ringing it
const HCt = [0, 5.25, -1.6];
put(root, box(1.2, 1.2, 0.3), JAM, HCt);
put(root, box(0.6, 0.6, 0.2), FIRE2, [0, 5.3, -1.78], [0, 0, Math.PI / 4]);
[[0, 0.75, 1.7, 0.3], [0, -0.75, 1.7, 0.3], [0.75, 0, 0.3, 1.2], [-0.75, 0, 0.3, 1.2]].forEach(([x, y, w, h]) => put(root, box(w, h, 0.36), CH2, [x, 5.25 + y, -1.62]));
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  shard(root, [Math.cos(a) * 0.8, 5.25 + Math.sin(a) * 0.8, -1.7], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, -1], 0.6 + (k % 2) * 0.25, 0.24);
}
// back hump: a ridge of sugar-glass shards + melted, burning candles
for (let i = 0; i < 6; i++) {
  const y = 7.9 - i * 0.62, t = TIERS.find((q) => y >= q[0] && y <= q[1]) || TIERS[5];
  shard(root, [0, y, t[4] + t[3] / 2 - 0.05], [0, 0.7, 1], 1.1 - i * 0.08, 0.45, i % 2 ? GLASS2 : GLASS);
}
[[-0.85, 7.85, 1.3, 1.5], [0.85, 7.85, 1.3, 1.5], [-1.65, 7.3, 1.6, 1.1], [1.65, 7.3, 1.6, 1.1]].forEach(([x, y, z, h]) => {
  for (let i = 0; i < 3; i++) put(root, box(0.5, h / 3 + 0.02, 0.5), i % 2 ? WAX2 : WAX, [x, y + h * (i + 0.5) / 3, z]);
  put(root, box(0.7, 0.16, 0.7), WAX, [x, y + h, z]); // melted lip
  put(root, box(0.16, 0.5, 0.14), WAX, [x + 0.24, y + h - 0.3, z - 0.2]); // wax run
  fire(root, [x, y + h + 0.05, z], 0.34);
});
// ---- HEAD: a low, forward-thrust block skull with a split jaw, sugar-glass teeth and CANDLE HORNS
const head = joint('Head', [0, 6.9, -1.7], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.7 });
const HX = 0, HY = 6.95, HZ = -2.85;
put(head, box(2.9, 1.5, 2.6), CH3, [HX, HY + 0.15, HZ]);
put(head, box(3.1, 0.36, 2.8), FR, [HX, HY + 0.98, HZ - 0.05]); // frosting cap
[[-1.2, -1], [-0.5, -1], [0.6, -1], [1.3, -1], [-1.56, 0], [1.56, 0]].forEach(([x, f], k) => {
  const front = f < 0;
  put(head, box(front ? 0.26 : 0.12, 0.4 + (k % 3) * 0.14, front ? 0.12 : 0.3), k % 2 ? FR2 : FR, [HX + x, HY + 0.62 - (k % 3) * 0.07, front ? HZ - 1.42 : HZ - 0.5 + k * 0.1]);
});
put(head, box(1.4, 0.07, 0.1), JAM, [HX - 0.3, HY + 1.17, HZ - 0.3], [0, 0.6, 0]);
put(head, box(0.9, 0.07, 0.1), JAM, [HX + 0.5, HY + 1.17, HZ - 0.05], [0, -0.4, 0]);
// heavy jutting brow + narrow, angry, glowing jam eyes
put(head, box(2.7, 0.48, 0.8), CH2, [HX, HY + 0.45, HZ - 1.35], [0.25, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, box(1.1, 0.34, 0.6), CH2, [HX + sd * 0.65, HY + 0.36, HZ - 1.5], [0.2, 0, sd * 0.32]); // angled brow
  put(head, box(0.72, 0.32, 0.2), DARK, [HX + sd * 0.65, HY + 0.02, HZ - 1.55], [0, 0, sd * 0.25]); // socket
  put(head, box(0.6, 0.14, 0.12), JAM, [HX + sd * 0.65, HY + 0.02, HZ - 1.65], [0, 0, sd * 0.25]); // eye slit
  put(head, box(0.16, 0.12, 0.06), FIRE2, [HX + sd * 0.58, HY + 0.02, HZ - 1.72], [0, 0, sd * 0.25]); // hot pupil
});
// upper jaw: a row of jagged sugar-glass teeth hanging down
put(head, box(2.4, 0.4, 0.9), CH3, [HX, HY - 0.45, HZ - 1.2]);
for (let k = 0; k < 8; k++) {
  const x = -0.98 + k * 0.28, big = k === 1 || k === 6;
  shard(head, [HX + x, HY - 0.6, HZ - 1.5 + Math.abs(x) * 0.18], [x * 0.15, -1, -0.15], big ? 0.75 : 0.42 + (k % 2) * 0.12, big ? 0.24 : 0.16);
}
// the lower jaw hangs open, glowing jam throat behind
put(head, box(2.05, 0.42, 1.5), CH2, [HX, HY - 1.45, HZ - 1.0], [-0.3, 0, 0]);
put(head, box(1.7, 0.1, 1.25), JAM, [HX, HY - 1.2, HZ - 0.95], [-0.3, 0, 0]);
put(head, box(1.6, 0.8, 0.2), JAM2, [HX, HY - 0.8, HZ - 0.55]);
for (let k = 0; k < 7; k++) {
  const x = -0.84 + k * 0.28, big = k === 0 || k === 6;
  shard(head, [HX + x, HY - 1.3 - (0.25 - Math.abs(x) * 0.1), HZ - 1.6 + Math.abs(x) * 0.25], [x * 0.2, 1, -0.2], big ? 0.7 : 0.4, big ? 0.22 : 0.15, GLASS2);
}
[-1, 1].forEach((sd) => {
  put(head, box(0.32, 1.0, 1.1), FR2, [HX + sd * 1.3, HY - 0.65, HZ - 0.6], [0, sd * 0.25, sd * 0.1]); // cheek plates
  shard(head, [HX + sd * 1.35, HY - 1.3, HZ - 0.7], [sd * 0.8, -0.4, -0.3], 0.55, 0.22);
});
// CANDLE HORNS: huge striped candles sweeping up, out and back, melted at the tip, burning
const hornTip = {};
[-1, 1].forEach((sd) => {
  const hp = [[HX + sd * 1.0, HY + 0.95, HZ - 0.2], [HX + sd * 2.1, HY + 1.65, HZ - 0.05], [HX + sd * 2.65, HY + 2.9, HZ + 0.4], [HX + sd * 2.45, HY + 4.1, HZ + 0.8]];
  for (let i = 0; i < hp.length - 1; i++) {
    const w = 0.9 - i * 0.08;
    seg(head, hp[i], hp[i + 1], w, w, i % 2 ? WAX2 : WAX);
    put(head, box(w + 0.06, w + 0.06, w + 0.06), i % 2 ? WAX : WAX2, hp[i + 1]);
  }
  put(head, box(1.1, 1.1, 1.1), CH2, hp[0], [0, sd * 0.4, 0]); // a chocolate horn collar
  const tp = hp[hp.length - 1];
  put(head, box(0.95, 0.2, 0.95), WAX, [tp[0], tp[1] + 0.4, tp[2]]); // melted lip
  put(head, box(0.16, 0.7, 0.14), WAX, [tp[0] - sd * 0.42, tp[1], tp[2] - 0.1]); // wax drips
  put(head, box(0.14, 0.5, 0.14), WAX, [tp[0] + sd * 0.2, tp[1] + 0.05, tp[2] + 0.45]);
  put(head, box(0.07, 0.25, 0.07), WICK, [tp[0], tp[1] + 0.6, tp[2]]);
  fire(head, [tp[0], tp[1] + 0.55, tp[2]], 0.42);
  hornTip[sd] = [tp[0], tp[1] + 1.2, tp[2]];
  shard(head, [HX + sd * 0.7, HY + 1.1, HZ + 0.5], [sd * 0.4, 0.8, 0.8], 0.7, 0.26, GLASS2);
});
// ---- ARMS: huge knuckle-walking arms, frosting pauldrons with glass shards, MOLTEN-CHOCOLATE FISTS
const fistAt = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 2.55, 6.35, -0.15];
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', sh, { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 0.9, phase: sd * 1.4 });
  put(A, box(1.9, 1.9, 1.9), CH, [sd * 2.95, 6.25, -0.15]);
  put(A, box(2.4, 0.6, 2.3), FR, [sd * 3.05, 7.25, -0.1], [0, 0, sd * -0.3]);
  put(A, box(2.2, 0.35, 2.1), FR2, [sd * 3.3, 6.8, -0.1], [0, 0, sd * -0.45]);
  put(A, box(1.2, 0.08, 0.1), JAM, [sd * 2.95, 7.6, -0.4], [0, 0.5, sd * -0.3]);
  for (let k = 0; k < 4; k++) shard(A, [sd * (2.75 + k * 0.22), 7.45 - k * 0.15, -0.65 + k * 0.42], [sd * 0.55, 1, 0.1 + k * 0.15], 1.25 - k * 0.15, 0.4, k % 2 ? GLASS2 : GLASS);
  for (let k = 0; k < 4; k++) put(A, box(0.22, 0.5, 0.18), FR2, [sd * (4.05 + (k % 2) * 0.05), 6.45, -0.75 + k * 0.45]);
  seg(A, [sd * 2.95, 5.9, -0.2], [sd * 3.4, 4.25, -0.55], 1.5, 1.45, CH3); // upper arm
  put(A, box(1.35, 1.35, 1.35), CH2, [sd * 3.42, 4.2, -0.55]); // elbow
  shard(A, [sd * 3.55, 4.3, 0.05], [sd * 0.4, 0.1, 1], 0.7, 0.3, GLASS2);
  seg(A, [sd * 3.42, 4.1, -0.6], [sd * 3.5, 2.0, -1.05], 1.5, 1.5, CH); // forearm
  put(A, box(1.85, 0.7, 1.85), FR2, [sd * 3.47, 3.2, -0.83], [-0.22, 0, 0]); // bracer
  put(A, box(0.9, 0.08, 0.1), JAM, [sd * 3.47, 3.3, -1.78], [0, 0, sd * 0.4]);
  // THE MOLTEN FIST
  const F = [sd * 3.5, 1.05, -1.25];
  fistAt[sd] = F;
  put(A, box(2.2, 1.8, 2.1), CH2, F);
  for (let k = 0; k < 4; k++) put(A, box(0.5, 0.7, 0.4), CH3, [F[0] + (k - 1.5) * 0.52, F[1] + 0.1, F[2] - 1.15]); // knuckles
  put(A, box(0.6, 0.9, 0.8), CH3, [F[0] - sd * 1.15, F[1] + 0.1, F[2] - 0.45]); // thumb
  const cr = [[0.0, 0.92, -0.6], [0.35, 0.3, -1.12], [-0.1, -0.2, -1.12], [0.25, -0.7, -0.8]];
  for (let i = 0; i < cr.length - 1; i++) seg(A, [F[0] + cr[i][0], F[1] + cr[i][1], F[2] + cr[i][2]], [F[0] + cr[i + 1][0], F[1] + cr[i + 1][1], F[2] + cr[i + 1][2]], 0.13, 0.13, MOLT);
  seg(A, [F[0] + sd * 1.12, F[1] + 0.4, F[2] + 0.3], [F[0] + sd * 1.12, F[1] - 0.4, F[2] - 0.2], 0.12, 0.12, MOLT);
  put(A, box(0.25, 0.45, 0.25), MOLT, [F[0] + 0.3, F[1] - 0.95, F[2] - 0.8]); // a hanging molten drop
  for (let k = 0; k < 4; k++) shard(A, [F[0] + (k - 1.5) * 0.52, F[1] + 0.45, F[2] - 1.3], [0, 0.5, -1], 0.45, 0.2, GLASS2); // knuckle spikes
});
// ---- LEGS: short, massive, wide-set (hip blocks well proud of the bottom tier); armoured knees; glass claws
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 1.4, 3.4, 0.45], { type: 'leg', phase: sd });
  put(L, box(1.9, 1.6, 2.0), CH, [sd * 1.4, 2.6, 0.45]);
  seg(L, [sd * 1.5, 2.2, 0.4], [sd * 1.75, 1.15, 0.05], 1.5, 1.5, CH3);
  put(L, box(1.1, 0.9, 0.4), FR, [sd * 1.75, 1.45, -0.72]); // knee plate
  shard(L, [sd * 1.75, 1.5, -0.9], [sd * 0.2, 0.3, -1], 0.5, 0.24);
  put(L, box(1.4, 0.8, 1.4), CH, [sd * 1.8, 0.9, 0.1]);
  put(L, box(1.55, 0.62, 2.0), CH2, [sd * 1.8, 0.31, -0.15]);
  put(L, box(1.6, 0.2, 2.05), FR2, [sd * 1.8, 0.7, -0.15]); // frosting rim on the foot
  for (let k = -1; k <= 1; k++) shard(L, [sd * 1.8 + k * 0.45, 0.25, -1.1], [0, -0.15, -1], 0.6, 0.26);
  put(L, box(0.2, 0.45, 0.16), FR, [sd * 2.62, 0.5, -0.2]);
});
// ---- VFX
fx('Head', hornTip[-1], 'flame', { color: 0xff5a1a, color2: 0xffd34a, rate: 16, size: [0.55, 0.1], light: 6 });
fx('Head', hornTip[1], 'flame', { color: 0xff5a1a, color2: 0xffd34a, rate: 16, size: [0.55, 0.1], light: 6 });
fx('body', [0, 9.0, 1.4], 'embers', { color: 0xff6a1a, color2: 0xffd36b, rate: 14, spread: 50 });
fx('Head', [HX, HY - 1.7, HZ - 1.65], 'drip', { color: 0x6b3418, color2: 0xff7a1a, rate: 5, size: [0.22, 0.12] });
fx('body', [0, 9.4, 1.4], 'smoke', { color: 0x3a2a26, color2: 0x1a1210, rate: 4 });
fx('body', [0, 5.0, 0], 'glitter', { color: 0xd6f1ff, color2: 0xff5a7a, rate: 8, onPart: true });
// ---- ITS OWN TRICKS (boss moves)
act('Molten Ground Pound', 2.4, [
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 2.6, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 2.6, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'bump', t0: 0, t1: 0.85 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.8, t1: 1.7 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.1, t1: 1.05 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.15, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.9, t1: 1.9 },
]);
act('Candle Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Colossus Stomp', 2.2, [
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.0, t1: 1.75 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.14, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: -0.14, c: 'bump', t0: 1.0, t1: 1.75 },
  { p: 'body', k: 'lift', a: -0.15, c: 'wave', f: 4, t0: 0.6, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1, t0: 0, t1: 2.2 },
]);
act('Molten Haymaker', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.55, c: 'bump', t0: 0, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'bump', t0: 0.9, t1: 1.9 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 1.7, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'ArmP', k: 'rot', ax: [0, 1, 0], a: -1.0, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 1.7, c: 'bump', t0: 0.8, t1: 1.95 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.6 },
]);
// ==== MODEL END
