// META {"name":"Gummy Octopus","rarity":"Eternal","egg":"Candy","anim":"Kraken","accent":"#ff3ab0","bg":"#100616","cam":[0,5.2,25],"look":[0,3.6,0]}
// ==== MODEL START
// GUMMY OCTOPUS (ETERNAL): the candy kraken, ancient terror of the sugar sea. A huge blue-raspberry gummy
// octopus, its great mantle banded in hot-pink gummy, crusted with sugar crystals and crowned with glowing
// ROCK-CANDY spires, a sour-pink candy heart glowing through its back. Two heavy-lidded eyes burn pink under black
// licorice brows, four more gumdrop eyes glare above them, and below gapes a hard-candy beak ringed with sugar
// fangs. Eight striped gummy tentacles studded with glowing gumdrop suckers: two raised high to strike, the rest
// coiled and sprawling, their tips armed with candy-cane hooks. Spiked peppermint discs circle it like blades.
const GUM = S(0x1f5bd8), GUM2 = S(0x163f9e), GUM3 = S(0x2f6ff0), PINK = S(0xd8206a), PINK2 = S(0x9e1450);
const LIC = S(0x1a0d12), LIC2 = S(0x5a0f1f), SUG = S(0xd8d0e8), RED = S(0xc8142a);
const DARK = P(0x06030a);
const GP = G(0xff3ab0), GP2 = G(0xffd0ea), GC = G(0x5af0ff);
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a striped tentacle: alternating gummy colours, knuckles, gumdrop suckers on the underside, candy-cane hook tip
const tentacle = (parent, pts, r1, r2, k) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const ra = r1 + (r2 - r1) * (i / (pts.length - 1)), rb = r1 + (r2 - r1) * ((i + 1) / (pts.length - 1));
    const mat = i % 2 ? PINK : (k % 2 ? GUM : GUM3);
    limb(parent, pts[i], pts[i + 1], ra, rb, mat, 7);
    if (i > 0) put(parent, blob(ra, ra, ra, 1), mat, pts[i]);
    if (i > 0 && i % 2 === 0 && i < pts.length - 1) { // suckers on the underside
      const d = V(pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], pts[i + 1][2] - pts[i - 1][2]).normalize();
      const side = new T.Vector3().crossVectors(d, V(0, 1, 0)).normalize();
      const under = new T.Vector3().crossVectors(d, side).normalize(); // points to the inner/under side
      if (under.y > 0) under.negate();
      put(parent, ball(ra * 0.38, 1), GP, add(pts[i], [under.x, under.y, under.z], ra * 0.85));
    }
    if (i % 3 === 1) spike(parent, add(pts[i], [0, ra * 0.85, 0]), [0, 1, 0], ra * 0.9, ra * 0.25, SUG, 4); // sugar thorns
  }
  const tip = pts[pts.length - 1], pre = pts[pts.length - 2];
  const d = V(tip[0] - pre[0], tip[1] - pre[1], tip[2] - pre[2]).normalize();
  const hk = curvePts([tip, add(tip, [d.x * 0.4, d.y * 0.4 + 0.25, d.z * 0.4]), add(tip, [d.x * 0.55, d.y * 0.55 + 0.6, d.z * 0.55])], 3);
  hk.forEach((p, i) => { if (i) limb(parent, hk[i - 1], p, 0.11, 0.08, i % 2 ? RED : SUG, 5); });
  spike(parent, hk[hk.length - 1], [-d.x, 0.2, -d.z], 0.35, 0.08, RED, 4);
  return tip;
};

// ================= THE MANTLE: huge, banded, sugar-crusted =================
const MC = [0, 4.75, 1.3];
put(root, blob(1.95, 2.25, 2.05, 2), GUM, MC, [-0.6, 0, 0]);
put(root, blob(1.95, 1.55, 1.7, 2), GUM2, [0, 3.2, -0.55]); // the head under the mantle
// gummy bands round the mantle
[[-0.9, 1.8], [0.15, 1.97]].forEach(([u, r], k) => {
  const m = put(root, new T.TorusGeometry(r, 0.15, 5, 18), k % 2 ? PINK2 : PINK, [0, MC[1] + u * Math.cos(0.6), MC[2] + u * Math.sin(0.6)], [Math.PI / 2 - 0.6, 0, 0]);
  m.scale.set(1, 1.02, 1);
});
// the candy heart glowing through its back, veins spreading
put(root, ball(0.75, 1), GP, [0, 5.3, 2.75]);
put(root, ball(0.38, 1), GP2, [0, 5.35, 3.15]);
[[0.9, 6.6, 2.4], [-1.0, 6.4, 2.3], [1.4, 4.2, 2.4], [-1.3, 4.0, 2.5], [0, 7.0, 1.6]].forEach((e) => {
  chain(root, curvePts([[0, 5.3, 2.9], [(e[0]) * 0.5, (e[1] + 5.3) / 2, 2.95], e], 3), 0.07, 0.05, GP, 4);
});
// sugar crystals crusted over the mantle top
sphereDirs(40).forEach((d, i) => {
  if (d[1] < 0.15) return;
  const p = [MC[0] + d[0] * 2.0, MC[1] + d[1] * 2.35, MC[2] + d[2] * 2.1];
  if (i % 3 === 0) put(root, box(0.2, 0.2, 0.2), SUG, p, [i * 0.7, i * 1.3, 0.4]);
});
// THE ROCK-CANDY CROWN: glowing crystal spires bursting from the mantle top
let CROWN = null;
[[0, 7.3, 0.5, 1.6, 0.36], [0.95, 6.95, 0.25, 1.15, 0.28], [-0.95, 6.95, 0.25, 1.15, 0.28], [0.6, 7.0, 1.45, 1.0, 0.25], [-0.6, 7.0, 1.45, 1.0, 0.25], [1.55, 6.3, 0.0, 0.8, 0.22], [-1.55, 6.3, 0.0, 0.8, 0.22]].forEach(([x, y, z, l, r], k) => {
  const g = new T.OctahedronGeometry(1, 0); g.scale(r, l * 0.62, r);
  const m = put(root, g, k % 2 ? GP : GP2, [x, y + l * 0.3, z], [x * 0.25, k * 0.6, -x * 0.3]);
  put(root, new T.CylinderGeometry(r * 0.9, r * 1.2, 0.3, 6), PINK2, [x, y - 0.05, z]); // crystal socket
  if (k === 0) CROWN = [x, y + l * 0.7, z];
});

// ================= FACE: burning lidded eyes, gumdrop eyes, hard-candy beak =================
[-1, 1].forEach((sd) => {
  styledEye('reptile', root, [sd * 1.0, 3.75, -2.1], [sd * 0.45, 0.1, -1], 0.55, 0xff3ab0, LIC);
  put(root, box(1.3, 0.26, 0.45), LIC2, [sd * 1.0, 4.5, -1.95], [0.2, 0, sd * -0.35]); // licorice brow
  [[0.55, 4.75, -1.75, 0.15], [1.4, 4.45, -1.5, 0.12]].forEach(([x, y, z, r]) => { // gumdrop eyes
    put(root, blob(r * 1.4, r * 1.2, r * 0.8, 1), LIC, [sd * x, y, z + 0.05]);
    put(root, blob(r, r, r * 0.6, 1), GP, [sd * x, y, z - 0.05]);
  });
  // cheek ridges of sugar crystals
  for (let k = 0; k < 3; k++) put(root, box(0.18, 0.18, 0.18), SUG, [sd * (1.55 + k * 0.1), 3.3 - k * 0.3, -1.25 + k * 0.2], [k, k * 2, 0.5]);
});
// the beak: two hooked hard-candy halves, gaping, ringed by sugar fangs, a glowing gullet
put(root, blob(0.75, 0.5, 0.5, 1), LIC, [0, 2.45, -1.95]);
put(root, blob(0.45, 0.32, 0.3, 1), GP, [0, 2.4, -2.25]);
spike(root, [0, 2.75, -2.15], [0, -0.6, -1], 0.85, 0.36, RED, 5); // upper beak hook
spike(root, [0, 2.05, -2.15], [0, -0.2, -1], 0.6, 0.28, LIC2, 5); // lower beak
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  spike(root, [Math.cos(a) * 0.62, 2.42 + Math.sin(a) * 0.42, -2.18], [-Math.cos(a) * 0.4, -Math.sin(a) * 0.4, -1], 0.42, 0.07, k % 2 ? SUG : PINK, 4);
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
  if (k === 0 || k === 7) { // raised high, curling to strike
    pts = curvePts([P0, at(2.5, 2.4), at(3.1, 3.9), at(3.0, 5.4), at(2.4, 6.3), at(1.9, 6.1)], 10);
  } else if (k === 3 || k === 4) { // curling up behind
    pts = curvePts([P0, at(2.5, 0.62), at(3.7, 0.52), at(4.6, 1.05), at(4.8, 2.1), at(4.3, 2.6)], 10);
  } else { // sprawling on the ground, tips curled up
    const s = k === 1 || k === 6 ? 1.0 : 1.12;
    pts = curvePts([P0, at(2.4 * s, 0.64), at(3.6 * s, 0.5), at(4.6 * s, 0.4), at(5.3 * s, 0.8), at(5.2 * s, 1.35)], 10);
  }
  const tip = tentacle(J, pts, 0.6, 0.14, k);
  if (k === 0) TIP1 = tip;
  if (k === 7) TIP8 = tip;
}

// ================= PEPPERMINT BLADES: spiked candy discs circling it =================
const OC = [0, 4.2, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
let DISC = null;
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 5.4;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.9 : -0.2), OC[2] + Math.sin(a) * R];
  if (k === 0) DISC = p;
  const tilt = [Math.PI / 2, 0, -a];
  put(orbit, new T.CylinderGeometry(0.55, 0.55, 0.2, 12), SUG, p, [0, -a, Math.PI / 2]);
  for (let s = 0; s < 4; s++) { // the swirl: four red wedges
    const b = s * Math.PI / 2 + k;
    const w = put(orbit, new T.CylinderGeometry(0.56, 0.56, 0.22, 12, 1, false, b, 0.75), RED, p, [0, -a, Math.PI / 2]);
  }
  for (let s = 0; s < 6; s++) { // blade spikes round the rim
    const b = (s / 6) * Math.PI * 2;
    const dir = [-Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    spike(orbit, add(p, dir, 0.5), dir, 0.4, 0.1, PINK2, 3);
  }
  put(orbit, ball(0.12, 0), GP, p);
}

// ================= VFX (6) =================
fx('body', CROWN, 'glitter', { color: 0xff3ab0, color2: 0xffd0ea, rate: 12, spread: 180, light: 6 });
fx('body', MC, 'aura', { onPart: true, color: 0xff2aa0, color2: 0x10061a, rate: 4, size: [1.6, 2.6] });
fx('body', [0, 2.4, -2.5], 'bubbles', { color: 0xff8ad0, color2: 0xffffff, rate: 10, speed: [0.6, 1.2], accel: [0, 1.0, -0.3], light: 5 });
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
