// META {"name":"Lava Bear","rarity":"Legendary","egg":"Volcano","anim":"Bear","accent":"#ff6a1a","bg":"#1c0e0a","cam":[0,4.8,20],"look":[0,3.4,0]}
// ==== MODEL START
// LAVA BEAR (LEGENDARY): a hulking volcano grizzly whose back IS a volcano. Dark umber fur with ember-rust tips,
// a rocky volcanic cone rising from its shoulders with a glowing lava crater and lava rivers running down its back,
// a gold-and-obsidian crown set with molten gems, small ember eyes sunk under a heavy brow, a broad muzzle with
// fangs over the lip, gold earrings, gold war-bracers with lava gems, obsidian claws. Its extra feature: molten
// LAVA BOMBS circling above the crater.
const FUR = S(0x4a2e22), FUR2 = S(0x33201a), FUR3 = S(0x7a3a1e), MUZ = S(0x8a5a3a), MUZ2 = S(0x6a4028);
const ROCK = S(0x3a3438), ROCK2 = S(0x26222a), ROCK3 = S(0x524a4e), GOLD = S(0xf2b33a), GOLD2 = S(0xc88a1e), CLAW = S(0x141016);
const LAVA = G(0xff5a10), LAVA2 = G(0xffa62a), CORE = G(0xffe27a), DARK = P(0x0a0606), FANG = P(0xf6ead2);
// a lava river down a surface: a glowing tube through points
const river = (parent, pts, w) => chain(parent, pts, w, w * 0.6, LAVA, 4);
// ---- BODY: massive, shaggy
const BC = [0, 3.0, 0.5], BR = [1.75, 1.55, 2.25];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.6, 1.4, 1.35, 2), FUR, [0, 3.55, -0.85]); // shoulder hump
put(root, blob(1.3, 0.55, 1.8, 1), FUR2, [0, 1.85, 0.4]); // belly
// shaggy fur tufts round the flanks with ember tips
sphereDirs(70).forEach((d, i) => {
  if (d[1] > 0.35 || d[1] < -0.65 || d[2] < -0.85) return;
  const base = [BC[0] + d[0] * BR[0] * 0.95, BC[1] + d[1] * BR[1] * 0.95, BC[2] + d[2] * BR[2] * 0.95];
  const dir = V(d[0] * 0.5, -1, d[2] * 0.4).normalize();
  spike(root, base, [dir.x, dir.y, dir.z], 0.95, 0.36, i % 3 ? FUR2 : FUR3, 4);
});
// ---- THE VOLCANO on its back
const VC = [0, 4.4, 0.45];
put(root, new T.CylinderGeometry(0.75, 1.65, 2.0, 9, 2), ROCK, [VC[0], VC[1] + 0.45, VC[2]]);
put(root, new T.CylinderGeometry(0.62, 0.62, 0.12, 9), LAVA, [VC[0], VC[1] + 1.42, VC[2]]); // the crater pool
put(root, ball(0.34, 1), CORE, [VC[0], VC[1] + 1.42, VC[2]]);
for (let k = 0; k < 9; k++) { // jagged rim
  const a = (k / 9) * Math.PI * 2 + 0.2;
  const c = Math.cos(a), s = Math.sin(a);
  const b = [VC[0] + c * 0.72, VC[1] + 1.35, VC[2] + s * 0.72];
  spike(root, b, [c * 0.4, 1, s * 0.4], 0.45 + (k % 3) * 0.15, 0.2, k % 2 ? ROCK3 : ROCK2, 4);
}
// rocky lumps round the cone
[[1, 0.2, -0.3], [-1, 0.3, -0.25], [0.4, 1, -0.35], [-0.5, -1, -0.3], [0.7, -0.8, -0.3], [-0.8, 0.8, -0.3], [0.75, 0.3, 0.45], [-0.6, -0.5, 0.5], [0.1, -0.85, 0.35]].forEach(([x, z, y], i) => put(root, blob(0.5, 0.36, 0.5, 0), i % 2 ? ROCK3 : ROCK2, [VC[0] + x * (1.35 - y * 0.6), VC[1] + y, VC[2] + z * (1.35 - y * 0.6)], [i, i * 0.5, 0]));
// lava rivers spilling from the crater over the rim, down the cone and the fur
[0.6, 2.2, 3.6, 5.0].forEach((a, i) => {
  const c = Math.cos(a), s = Math.sin(a);
  river(root, [[c * 0.68, VC[1] + 1.42, VC[2] + s * 0.68], [c * 0.98, VC[1] + 0.85, VC[2] + s * 0.98], [c * 1.35, VC[1] + 0.05, VC[2] + s * 1.35], [c * 1.8, VC[1] - 0.6, VC[2] + s * 1.7], [c * 1.95, VC[1] - 1.3 - i * 0.05, VC[2] + s * 1.85]], 0.12);
  put(root, ball(0.14, 1), LAVA2, [c * 1.96, VC[1] - 1.38 - i * 0.05, VC[2] + s * 1.86]);
});
// ---- LAVA BOMBS circling above (spin)
const LB = [0, 6.9, 0.45];
const bomb = joint('LavaBomb', LB, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
[[0, 1.25, 0], [2.1, 1.25, 0.35], [4.2, 1.25, -0.3]].forEach(([a, r, dy], i) => {
  const p = [LB[0] + Math.cos(a) * r, LB[1] + dy, LB[2] + Math.sin(a) * r];
  put(bomb, blob(0.42 - i * 0.06, 0.38 - i * 0.05, 0.4 - i * 0.06, 0), ROCK2, p, [i, i * 0.7, 0]);
  [[1, 0.2, 0], [-0.5, 0.8, 0.3], [0, -0.3, 1], [-0.7, -0.2, -0.7]].forEach((d) => {
    const u = V(...d).normalize();
    put(bomb, ball(0.13, 0), LAVA, [p[0] + u.x * 0.33, p[1] + u.y * 0.3, p[2] + u.z * 0.33]);
  });
  put(bomb, ball(0.2, 1), LAVA2, [p[0] - Math.sin(a) * 0.32, p[1] + 0.1, p[2] + Math.cos(a) * 0.32]); // molten trail
  put(bomb, ball(0.12, 1), LAVA, [p[0] - Math.sin(a) * 0.58, p[1] + 0.15, p[2] + Math.cos(a) * 0.58]);
});
// ---- LEGS: pillar legs, gold war-bracers on the front, obsidian claws
[[-1.0, 'F'], [1.8, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.15, xf = sd * 1.3;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.4, z], { type: 'leg', phase: sd });
    put(L, blob(0.72, 0.95, 0.8, 1), FUR, [x * 0.98, 2.4, z]);
    limb(L, [x, 2.1, z], [xf, 0.45, z - 0.05], 0.62, 0.56, FUR, 8);
    put(L, blob(0.72, 0.36, 0.82, 1), FUR2, [xf, 0.36, z - 0.2]);
    [-1, -0.33, 0.33, 1].forEach((c) => spike(L, [xf + c * 0.42, 0.22, z - 0.85], [c * 0.2, -0.4, -1], 0.42, 0.11, CLAW, 4));
    if (fb === 'F') {
      put(L, new T.CylinderGeometry(0.66, 0.7, 0.7, 8), GOLD2, [xf * 0.98, 1.1, z - 0.04]);
      [0.78, 1.42].forEach((y) => { const g = new T.TorusGeometry(0.69, 0.07, 4, 10); g.rotateX(Math.PI / 2); put(L, g, GOLD, [xf * 0.98, y, z - 0.04]); });
      put(L, new T.OctahedronGeometry(0.2, 0), LAVA, [xf * 0.98, 1.1, z - 0.75]);
      spike(L, [xf * 0.98 + sd * 0.6, 1.2, z], [sd, 0.4, 0], 0.45, 0.13, ROCK2, 4);
    }
  });
});
// ---- TAIL: a stubby shaggy tail
const tail = joint('Tail', [0, 3.2, 2.7], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.4 });
put(tail, blob(0.42, 0.4, 0.45, 1), FUR, [0, 3.2, 2.85]);
spike(tail, [0, 3.2, 3.1], [0, -0.3, 1], 0.4, 0.22, FUR3, 4);
// ---- HEAD: broad, heavy brow, deep ember eyes, crown
const head = joint('Head', [0, 3.35, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
const HC = [0, 3.6, -2.7];
put(head, blob(1.3, 1.12, 1.12, 2), FUR, HC);
put(head, blob(0.75, 0.58, 0.7, 1), MUZ, [0, 3.15, -3.65]); // muzzle
put(head, blob(0.28, 0.2, 0.18, 1), DARK, [0, 3.4, -4.3]); // nose
put(head, blob(0.62, 0.22, 0.55, 1), MUZ2, [0, 2.72, -3.55]); // jaw
put(head, box(0.55, 0.05, 0.08), DARK, [0, 2.92, -4.1]); // the hard mouth line
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.3, 2.86, -4.0], [0, 1, -0.1], 0.32, 0.08, FANG, 4); // lower fangs over the lip
  styledEye('deep', head, [sd * 0.52, 3.9, -3.68], [sd * 0.45, 0.1, -1], 0.36, 0xff7a1a, FUR2);
  // round ears, gold hoop earrings
  put(head, blob(0.42, 0.42, 0.22, 1), FUR, [sd * 1.05, 4.55, -2.4], [0, sd * 0.4, 0]);
  put(head, blob(0.26, 0.26, 0.1, 1), FUR3, [sd * 1.07, 4.53, -2.55], [0, sd * 0.4, 0]);
  put(head, new T.TorusGeometry(0.16, 0.04, 4, 8), GOLD, [sd * 1.28, 4.15, -2.4], [0, sd * 1.2, 0]);
  // shaggy cheek ruff with ember tips
  [0, 1, 2].forEach((k) => spike(head, [sd * 1.0, 3.6 - k * 0.3, -2.55 + k * 0.12], [sd, -0.4, 0.5], 0.7, 0.28, k % 2 ? FUR3 : FUR2, 4));
  // brow scar glow
  limb(head, [sd * 0.25, 4.45, -3.6], [sd * 0.78, 4.25, -3.45], 0.04, 0.04, LAVA, 3);
});
// CROWN: a gold band with obsidian spikes and molten gems
const cb = new T.CylinderGeometry(0.85, 0.95, 0.35, 10, 1, true);
put(head, cb, GOLD, [0, 4.7, -2.6], [-0.15, 0, 0]);
const cb2 = new T.TorusGeometry(0.93, 0.07, 4, 16); cb2.rotateX(Math.PI / 2);
put(head, cb2, GOLD2, [0, 4.55, -2.62], [-0.15, 0, 0]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
  const c = Math.cos(a), s = Math.sin(a);
  const b = [c * 0.86, 4.83 - s * 0.12, -2.6 + s * 0.86];
  spike(head, b, [c * 0.2, 1, s * 0.2], k % 2 ? 0.45 : 0.75, 0.15, k % 2 ? GOLD : ROCK2, 4);
  if (k % 2 === 0) put(head, new T.OctahedronGeometry(0.13, 0), k === 4 ? CORE : LAVA, [c * 0.95, 4.67 - s * 0.12, -2.6 + s * 0.95]);
}
put(head, new T.OctahedronGeometry(0.26, 0), LAVA2, [0, 4.62, -3.72]);
// ---- VFX
fx('body', [VC[0], VC[1] + 1.55, VC[2]], 'smoke', { rate: 6, size: [0.5, 1.8], color: 0x3a3034, color2: 0x161214 });
fx('body', [VC[0], VC[1] + 1.5, VC[2]], 'embers', { rate: 14, speed: [1.2, 2.4], color: 0xff6a1a, color2: 0xffd36b, light: 6 });
// ---- ITS OWN TRICKS
act('Eruption Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 0.5, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.6, t1: 2.0 },
  { p: 'LavaBomb', k: 'lift', a: 1.2, c: 'bump', t0: 0.4, t1: 2.4 },
  { p: 'LavaBomb', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Ground Pound', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 0.9, t1: 1.6 },
  { p: 'LavaBomb', k: 'lift', a: -0.5, c: 'bump', t0: 0.85, t1: 1.6 },
]);
act('Magma Shrug', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.14, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'LavaBomb', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
act('Swipe', 1.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'bump', t0: 0.1, t1: 0.8 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'bump', t0: 0.4, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'bump', t0: 0.85, t1: 1.35 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.4 },
]);
// ==== MODEL END
