// META {"name":"Gummy Octopus","rarity":"Eternal","egg":"Candy","anim":"Kraken","accent":"#ff3ab0","bg":"#100616","cam":[11,8,-18],"look":[0,3.6,0]}
// ==== MODEL START
// GUMMY OCTOPUS v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md): the candy kraken, ancient terror of the sugar sea. A huge
// blue-raspberry gummy octopus: a great stepped mantle tilted back, banded in hot-pink gummy, crusted with sugar cubes
// and crowned with GLOWING rock-candy spire blocks, a sour-pink candy heart glowing through its back with glowing
// veins. Two heavy-lidded reptile eyes burn pink under black licorice brows, four gumdrop eyes glare above them, and
// below gapes a stepped hard-candy beak ringed with sugar fangs over a glowing gullet. Eight striped block tentacles
// studded with glowing gumdrop suckers + sugar thorns: two raised high to strike, the rest coiled and sprawling, their
// tips armed with candy-cane hooks. Spiked octagon peppermint discs circle it like blades.
const GUM = S(0x1f5bd8), GUM2 = S(0x163f9e), GUM3 = S(0x2f6ff0), PINK = S(0xd8206a), PINK2 = S(0x9e1450);
const LIC = S(0x1a0d12), LIC2 = S(0x5a0f1f), SUG = S(0xd8d0e8), RED = S(0xc8142a);
const DARK = P(0x06030a);
const GP = G(0xff3ab0), GP2 = G(0xffd0ea), GC = G(0x5af0ff);
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a pointed block (square bar + thinner stepped point, turned 45 deg) from p along dir
const prong = (parent, p, dir, len, w, mat, tip) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [p[0] + d.x * len * k, p[1] + d.y * len * k, p[2] + d.z * len * k];
  bar(parent, p, at(0.62), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.55), at(1), w * 0.5, w * 0.5, tip || mat, 0).rotateZ(Math.PI / 4);
};
// a striped block tentacle through control points: alternating gummy colours, glowing gumdrop suckers underneath,
// sugar thorns on top, a candy-cane hook at the tip
const tentacle = (parent, pts, r1, r2, k) => {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const w = r1 + (r2 - r1) * (i / n);
    const mat = i % 2 ? PINK : (k % 2 ? GUM : GUM3);
    bar(parent, pts[i], pts[i + 1], w * 1.7, w * 1.7, mat, w * 0.8);
    const mid = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, (pts[i][2] + pts[i + 1][2]) / 2];
    if (i > 0) put(parent, box(w * 0.7, w * 0.4, w * 0.7), GP, [mid[0], mid[1] - w * 0.88, mid[2]]); // sucker
    if (i % 2 === 1) prong(parent, [mid[0], mid[1] + w * 0.7, mid[2]], [0, 1, 0], w * 1.1, w * 0.45, SUG); // sugar thorn
  }
  const tip = pts[n], pre = pts[n - 1];
  const d = V(tip[0] - pre[0], tip[1] - pre[1], tip[2] - pre[2]).normalize();
  const h1 = add(tip, [d.x * 0.4, d.y * 0.4 + 0.3, d.z * 0.4]), h2 = add(tip, [d.x * 0.5, d.y * 0.5 + 0.75, d.z * 0.5]);
  bar(parent, tip, h1, 0.22, 0.22, RED);
  bar(parent, h1, h2, 0.2, 0.2, SUG);
  prong(parent, h2, [-d.x, 0.2, -d.z], 0.45, 0.18, RED);
  return tip;
};
// ================= THE MANTLE: huge, stepped, banded, sugar-crusted =================
const MC = [0, 4.75, 1.3];
const TL = [-0.35, 0, 0];
put(root, box(3.8, 2.0, 3.6), GUM, [0, 4.1, 1.0], TL);
put(root, box(3.4, 1.6, 3.2), GUM, [0, 5.6, 1.5], TL);
put(root, box(2.6, 1.2, 2.5), GUM3, [0, 6.7, 1.95], TL);
put(root, box(3.9, 0.32, 3.7), PINK, [0, 4.85, 1.25], TL); // gummy bands
put(root, box(3.5, 0.3, 3.3), PINK2, [0, 6.1, 1.7], TL);
put(root, box(3.8, 2.6, 3.0), GUM2, [0, 2.9, -0.55]); // the head under the mantle
put(root, box(3.4, 0.3, 2.6), GUM3, [0, 4.25, -0.75]); // brow ridge of the head
// the candy heart glowing through its back, veins spreading
put(root, box(1.2, 1.2, 0.5), GP, [0, 5.0, 2.95], TL);
put(root, box(0.6, 0.6, 0.3), GP2, [0, 5.05, 3.2], TL);
[[0.9, 6.3, 2.85], [-1.0, 6.2, 2.85], [1.5, 4.0, 2.55], [-1.4, 3.9, 2.55]].forEach((e) => bar(root, [0, 5.0, 3.12], e, 0.12, 0.12, GP, 0.05));
// sugar cubes crusted over the mantle steps
[[1.4, 5.25, -0.15], [-1.3, 5.2, -0.1], [0.6, 6.45, 0.6], [-0.7, 6.45, 0.55], [1.5, 6.45, 1.0], [-1.45, 6.5, 1.1], [0.2, 7.35, 1.4], [1.0, 5.25, 2.7], [-1.1, 5.3, 2.6]].forEach(([x, y, z], i) => put(root, box(0.26, 0.26, 0.26), SUG, [x, y, z], [i * 0.7, i * 1.3, 0.4]));
// THE ROCK-CANDY CROWN: glowing crystal spire blocks bursting from the mantle top, in pink sockets
let CROWN = null;
[[0, 7.2, 1.35, 1.8, 0.6], [0.85, 7.0, 1.2, 1.25, 0.45], [-0.85, 7.0, 1.2, 1.25, 0.45], [0.55, 6.9, 2.3, 1.1, 0.4], [-0.55, 6.9, 2.3, 1.1, 0.4], [1.5, 6.4, 0.6, 0.9, 0.36], [-1.5, 6.4, 0.6, 0.9, 0.36]].forEach(([x, y, z, l, w], k) => {
  put(root, box(w * 1.3, 0.3, w * 1.3), PINK2, [x, y, z]);
  prong(root, [x, y, z], [x * 0.3, 1, -0.1], l, w, k % 2 ? GP : GP2, k % 2 ? GP2 : GP);
  if (k === 0) CROWN = [x, y + l, z];
});
// ================= FACE: burning lidded eyes, gumdrop eyes, hard-candy beak =================
[-1, 1].forEach((sd) => {
  // reptile eye: licorice socket, a glowing pink iris, a slit pupil, a heavy lid + lower lid
  put(root, box(1.15, 0.95, 0.12), LIC, [sd * 1.0, 3.3, -2.08]);
  put(root, box(0.9, 0.72, 0.1), GP, [sd * 0.97, 3.25, -2.14]);
  put(root, box(0.14, 0.7, 0.08), DARK, [sd * 0.92, 3.25, -2.2]);
  put(root, box(0.12, 0.12, 0.06), GP2, [sd * 1.2, 3.45, -2.22]);
  put(root, box(1.3, 0.42, 0.4), LIC2, [sd * 1.0, 3.72, -2.1], [0, 0, -sd * 0.18]); // heavy upper lid
  put(root, box(1.1, 0.18, 0.3), LIC2, [sd * 1.0, 2.8, -2.08], [0, 0, sd * 0.1]); // lower lid
  put(root, box(1.4, 0.26, 0.45), LIC, [sd * 1.0, 4.08, -2.0], [0.2, 0, -sd * 0.35]); // licorice brow
  [[0.55, 4.5, -1.95, 0.32], [1.45, 4.3, -1.85, 0.26]].forEach(([x, y, z, r]) => { // gumdrop eyes
    put(root, box(r * 1.5, r * 1.3, 0.2), LIC, [sd * x, y, z]);
    put(root, box(r, r, 0.12), GP, [sd * x, y, z - 0.1]);
  });
  for (let k = 0; k < 3; k++) put(root, box(0.24, 0.24, 0.24), SUG, [sd * (1.9 + k * 0.05), 2.9 - k * 0.35, -1.4 + k * 0.2], [k, k * 2, 0.5]); // cheek sugar
});
// the beak: two hooked hard-candy halves, gaping, ringed by sugar fangs, a glowing gullet
put(root, box(1.5, 1.0, 0.4), LIC, [0, 2.0, -2.15]);
put(root, box(0.85, 0.5, 0.2), GP, [0, 2.0, -2.32]);
put(root, slope(0.7, 0.5, 0.7), RED, [0, 2.5, -2.6], [0, 0, Math.PI]); // upper beak hook, pointing down + out
put(root, box(0.5, 0.3, 0.45), RED, [0, 2.15, -2.75]);
put(root, slope(0.55, 0.3, 0.55), LIC2, [0, 1.55, -2.55]); // lower beak
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(root, box(0.12, 0.12, 0.35), k % 2 ? SUG : PINK, [Math.cos(a) * 0.62, 2.0 + Math.sin(a) * 0.42, -2.4], [Math.sin(a) * 0.4, -Math.cos(a) * 0.4, 0]);
}
// ================= EIGHT TENTACLES =================
let TIP1 = null, TIP8 = null;
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8; // k = 0 and 7 are the front pair
  const ar = k === 0 ? Math.PI / 3 : k === 7 ? -Math.PI / 3 : a; // the raised pair rise at the sides (face stays clear)
  const o = [Math.sin(ar), 0, -Math.cos(ar)], tg = [+Math.cos(ar).toFixed(4), 0, +Math.sin(ar).toFixed(4)];
  const P0 = [o[0] * 1.3, 2.15, o[2] * 1.3 + 0.1];
  const J = joint('Tentacle' + (k + 1), P0, { type: 'move', axis: tg, amp: 0.1, speed: 1.3, phase: k * 0.8 });
  const at = (r, y) => [o[0] * r, y, o[2] * r + 0.1];
  let pts;
  if (k === 0 || k === 7) pts = [P0, at(2.4, 2.3), at(3.1, 3.6), at(3.1, 5.0), at(2.6, 6.1), at(2.0, 6.2)]; // raised high to strike
  else if (k === 3 || k === 4) pts = [P0, at(2.5, 0.62), at(3.6, 0.55), at(4.5, 1.05), at(4.75, 2.0), at(4.3, 2.6)]; // curling up behind
  else { // sprawling on the ground, tips curled up
    const s = k === 1 || k === 6 ? 1.0 : 1.12;
    pts = [P0, at(2.4 * s, 0.6), at(3.6 * s, 0.48), at(4.6 * s, 0.4), at(5.3 * s, 0.75), at(5.2 * s, 1.35)];
  }
  const tip = tentacle(J, pts, 0.6, 0.18, k);
  if (k === 0) TIP1 = tip;
  if (k === 7) TIP8 = tip;
}
// ================= PEPPERMINT BLADES: spiked octagon candy discs circling it =================
const OC = [0, 4.2, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
let DISC = null;
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 5.4;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.9 : -0.2), OC[2] + Math.sin(a) * R];
  if (k === 0) DISC = p;
  const yaw = Math.PI / 2 - a; // the disc faces out from the centre
  put(orbit, box(1.0, 1.0, 0.22), SUG, p, [0, yaw, 0]);
  put(orbit, box(1.0, 1.0, 0.22), SUG, p, [0, yaw, Math.PI / 4]);
  for (let s = 0; s < 4; s++) put(orbit, box(0.5, 0.16, 0.26), RED, p, [0, yaw, s * Math.PI / 2 + k * 0.4]).translateX(0.25); // the swirl
  const right = [Math.sin(a), 0, -Math.cos(a)];
  for (let s = 0; s < 6; s++) { // blade spikes round the rim
    const b = (s / 6) * Math.PI * 2;
    const dir = [right[0] * Math.cos(b), Math.sin(b), right[2] * Math.cos(b)];
    prong(orbit, add(p, dir, 0.5), dir, 0.45, 0.16, PINK2);
  }
  put(orbit, box(0.22, 0.22, 0.3), GP, p, [0, yaw, Math.PI / 4]);
}
// ================= VFX (6) =================
fx('body', CROWN, 'glitter', { color: 0xff3ab0, color2: 0xffd0ea, rate: 12, spread: 180, light: 6 });
fx('body', MC, 'aura', { onPart: true, color: 0xff2aa0, color2: 0x10061a, rate: 4, size: [1.6, 2.6] });
fx('body', [0, 2.0, -2.5], 'bubbles', { color: 0xff8ad0, color2: 0xffffff, rate: 10, speed: [0.6, 1.2], accel: [0, 1.0, -0.3], light: 5 });
fx('Tentacle1', TIP1, 'drip', { color: 0xff3ab0, color2: 0x9e1450, rate: 5, light: 4 });
fx('Tentacle8', TIP8, 'drip', { color: 0x5af0ff, color2: 0x1f5bd8, rate: 5 });
fx('Orbit', DISC, 'stars', { color: 0xffd0ea, color2: 0xff3ab0, rate: 8 });
// ================= ITS OWN TRICKS =================
act('Tentacle Slam', 2.0, [
  { p: 'Tentacle1', k: 'rot', ax: [+Math.cos(Math.PI / 3).toFixed(4), 0, +Math.sin(Math.PI / 3).toFixed(4)], a: 0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Tentacle8', k: 'rot', ax: [+Math.cos(-Math.PI / 3).toFixed(4), 0, +Math.sin(-Math.PI / 3).toFixed(4)], a: 0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'Tentacle1', k: 'rot', ax: [+Math.cos(Math.PI / 3).toFixed(4), 0, +Math.sin(Math.PI / 3).toFixed(4)], a: -1.1, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'Tentacle8', k: 'rot', ax: [+Math.cos(-Math.PI / 3).toFixed(4), 0, +Math.sin(-Math.PI / 3).toFixed(4)], a: -1.1, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 12, t0: 1.1, t1: 2.0 },
]);
act('Kraken Rise', 3.0, [
  { p: 'body', k: 'lift', a: 1.8, c: 'hold', t0: 0, t1: 3.0 },
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
    const a = n === 1 ? Math.PI / 3 : n === 8 ? -Math.PI / 3 : ((n - 1) / 8) * Math.PI * 2 + Math.PI / 8;
    return { p: 'Tentacle' + n, k: 'rot', ax: [+Math.cos(a).toFixed(4), 0, +Math.sin(a).toFixed(4)], a: 0.3, c: 'wave', f: 2, t0: 0.2, t1: 2.9 };
  }),
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 3.0 },
]);
act('Sugar Rush', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  ...[2, 3, 4, 5, 6, 7].map((n) => {
    const a = n === 1 ? Math.PI / 3 : n === 8 ? -Math.PI / 3 : ((n - 1) / 8) * Math.PI * 2 + Math.PI / 8;
    return { p: 'Tentacle' + n, k: 'rot', ax: [+Math.cos(a).toFixed(4), 0, +Math.sin(a).toFixed(4)], a: 0.45, c: 'hold', t0: 0, t1: 2.2 };
  }),
]);
act('Syrup Crush', 2.4, [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
    const a = n === 1 ? Math.PI / 3 : n === 8 ? -Math.PI / 3 : ((n - 1) / 8) * Math.PI * 2 + Math.PI / 8;
    return { p: 'Tentacle' + n, k: 'rot', ax: [+Math.cos(a).toFixed(4), 0, +Math.sin(a).toFixed(4)], a: 0.7, c: 'bump', t0: 0.1 + (n % 4) * 0.08, t1: 1.6 };
  }),
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.4, t1: 2.3 },
]);
// ==== MODEL END
