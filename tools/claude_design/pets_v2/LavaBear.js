// META {"name":"Lava Bear","rarity":"Legendary","egg":"Volcano","anim":"Bear","accent":"#ff6a1a","bg":"#1c0e0a","cam":[9,6.5,-14],"look":[0,3.4,0.3]}
// ==== MODEL START
// LAVA BEAR v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A hulking volcano grizzly whose back IS a volcano: dark
// umber chest / middle / hips with a darker belly and hanging fur tufts with rust tips; a stepped rock VOLCANO on its
// back with a jagged rim, a glowing lava crater and lava rivers stepping down the cone and its flanks. A broad head
// with a heavy brow over small glowing ember eyes, a big muzzle with lower fangs over the lip, round ears, glowing brow
// scars, a cheek ruff, a gold crown with obsidian + gold spikes and molten gems. Pillar legs with gold war-bracers +
// lava gems on the front, obsidian claws. Extra feature: molten LAVA BOMBS circling above the crater.
const FUR = S(0x4a2e22), FUR2 = S(0x33201a), FUR3 = S(0x7a3a1e), MUZ = S(0x8a5a3a), MUZ2 = S(0x6a4028);
const ROCK = S(0x3a3438), ROCK2 = S(0x26222a), ROCK3 = S(0x524a4e), GOLD = S(0xf2b33a), GOLD2 = S(0xc88a1e), CLAW = S(0x141016);
const LAVA = G(0xff5a10), LAVA2 = G(0xffa62a), CORE = G(0xffe27a), DARK = P(0x0a0606), FANG = P(0xf6ead2);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: spikes, claws, fangs)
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
// ---- BODY: massive chest / middle / hips, darker belly, hanging fur tufts with rust tips
put(root, box(3.2, 2.6, 1.9), FUR, [0, 3.3, -0.8]);
put(root, box(3.0, 2.3, 1.3), FUR, [0, 3.05, 0.75]);
put(root, box(3.1, 2.4, 1.4), FUR, [0, 3.0, 1.95]);
put(root, box(2.2, 0.3, 3.8), FUR2, [0, 1.85, 0.6]);
for (let i = 3; i < 6; i++) { // (only between the legs: tufts must not fight the swinging thighs)
  const z = -1.5 + i * 0.5, len = 0.7 + (i % 3) * 0.12;
  [-1, 1].forEach((sd) => {
    const x = sd * (z < 0.15 ? 1.66 : z < 1.4 ? 1.56 : 1.61);
    put(root, box(0.24, len, 0.42), i % 2 ? FUR2 : FUR, [x, 2.3 - len / 2, z]);
    put(root, box(0.26, 0.18, 0.44), FUR3, [x, 2.3 - len - 0.05, z]);
  });
}
// ---- THE VOLCANO on its back: stepped rock cone, jagged rim, glowing crater
const VC = [0, 4.4, 0.45];
put(root, box(2.6, 0.6, 2.6), ROCK, [0, 4.5, 0.5]);
put(root, box(2.0, 0.6, 2.0), ROCK3, [0, 5.05, 0.5]);
put(root, box(1.5, 0.55, 1.5), ROCK, [0, 5.6, 0.5]);
put(root, box(1.0, 0.1, 1.0), LAVA, [0, 5.9, 0.5]);
put(root, box(0.5, 0.14, 0.5), CORE, [0, 5.92, 0.5]);
[-1, 1].forEach((sd) => {
  put(root, box(1.5, 0.32, 0.26), ROCK2, [0, 5.98, 0.5 + sd * 0.62]);
  put(root, box(0.26, 0.32, 1.5), ROCK2, [sd * 0.62, 5.98, 0.5]);
});
[[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62], [0, -0.62], [0.62, 0], [-0.62, 0.1], [0.1, 0.62]].forEach(([x, z], i) =>
  spire(root, i % 2 ? ROCK3 : ROCK2, [x, 6.1, 0.5 + z], 0.3, 0.35 + (i % 3) * 0.15, [x * 0.5, 1, z * 0.5], 2));
// lava rivers stepping down the cone + the flanks
[-1, 1].forEach((sd) => {
  [[0.6, 0], [0.15, 1]].forEach(([z0, k]) => {
    const z = 0.5 + (k ? -0.45 : 0.1) * sd;
    put(root, box(0.06, 0.55, 0.22), LAVA, [sd * 0.78, 5.6, z]);
    put(root, box(0.26, 0.06, 0.22), LAVA, [sd * 0.88, 5.37, z]);
    put(root, box(0.06, 0.6, 0.22), LAVA, [sd * 1.03, 5.05, z]);
    put(root, box(0.3, 0.06, 0.22), LAVA, [sd * 1.15, 4.82, z]);
    put(root, box(0.06, 0.6, 0.22), LAVA, [sd * 1.33, 4.5, z]);
    put(root, box(0.2, 0.06, 0.22), LAVA, [sd * 1.42, 4.21, z]);
    put(root, box(0.06, 0.8, 0.2), LAVA, [sd * 1.53, 3.8, z]);
    put(root, box(0.1, 0.16, 0.26), LAVA2, [sd * 1.55, 3.36, z]);
  });
});
put(root, box(0.22, 0.55, 0.06), LAVA, [0.1, 5.6, 1.28]);
put(root, box(0.22, 0.6, 0.06), LAVA, [0.1, 5.05, 1.53]);
put(root, box(0.22, 0.6, 0.06), LAVA, [0.1, 4.5, 1.83]);
put(root, box(0.22, 0.9, 0.06), LAVA, [0.1, 3.75, 2.68]);
// ---- LAVA BOMBS circling above (spin): rock cubes with glowing cracks + a molten trail
const LB = [0, 6.9, 0.45];
const bomb = joint('LavaBomb', LB, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
[[0, 1.25, 0], [2.1, 1.25, 0.35], [4.2, 1.25, -0.3]].forEach(([a, r, dy], i) => {
  const p = [LB[0] + Math.cos(a) * r, LB[1] + dy, LB[2] + Math.sin(a) * r], s = 0.62 - i * 0.08;
  put(bomb, box(s, s, s), ROCK2, p, [0.4 + i, 0.3 * i, 0.2]);
  put(bomb, box(s * 1.04, 0.08, s * 0.4), LAVA, p, [0.4 + i, 0.3 * i, 0.2]);
  put(bomb, box(s * 0.4, s * 1.04, 0.08), LAVA, p, [0.4 + i, 0.3 * i, 0.2]);
  put(bomb, box(0.3, 0.3, 0.3), LAVA2, [p[0] - Math.sin(a) * 0.42, p[1] + 0.05, p[2] + Math.cos(a) * 0.42], DIA); // molten trail
  put(bomb, box(0.18, 0.18, 0.18), LAVA, [p[0] - Math.sin(a) * 0.7, p[1] + 0.1, p[2] + Math.cos(a) * 0.7], DIA);
});
// ---- LEGS: pillar legs, gold war-bracers on the front, obsidian claws
[[-1.0, 'F'], [1.8, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.15, xf = sd * 1.25;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.0, z], { type: 'leg', phase: sd });
    put(L, box(fb === 'B' ? 1.0 : 1.1, 1.3, fb === 'B' ? 1.25 : 1.1), FUR, [x, 2.35, z]); // proud of the body sides
    put(L, box(0.95, 1.6, 0.95), FUR, [xf, 1.0, z - 0.05]);
    put(L, box(1.05, 0.4, 1.2), FUR2, [xf, 0.2, z - 0.2]);
    [-0.36, -0.12, 0.12, 0.36].forEach((c) => spire(L, CLAW, [xf + c, 0.2, z - 0.72], 0.16, 0.4, [0, -0.45, -1], 3));
    if (fb === 'F') {
      put(L, box(1.05, 0.7, 1.05), GOLD2, [xf, 1.1, z - 0.05]);
      [0.78, 1.42].forEach((y) => put(L, box(1.1, 0.1, 1.1), GOLD, [xf, y, z - 0.05]));
      put(L, box(0.3, 0.3, 0.3), LAVA, [xf, 1.1, z - 0.6], DIA);
      spire(L, ROCK2, [xf + sd * 0.5, 1.15, z - 0.05], 0.24, 0.5, [sd, 0.4, 0], 3);
    }
  });
});
// ---- TAIL: a stubby shaggy tail
const tail = joint('Tail', [0, 3.2, 2.7], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.4 });
put(tail, box(0.75, 0.7, 0.6), FUR, [0, 3.25, 2.9]);
put(tail, box(0.5, 0.45, 0.35), FUR3, [0, 3.18, 3.3]);
// ---- HEAD: broad, heavy brow, deep ember eyes, crown
const head = joint('Head', [0, 3.35, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(head, box(2.4, 1.9, 1.8), FUR, [0, 3.65, -2.7]);
put(head, box(2.44, 0.45, 0.5), FUR2, [0, 4.3, -3.4]); // heavy brow
put(head, box(1.4, 0.9, 0.8), MUZ, [0, 3.1, -3.85]); // muzzle
put(head, slope(1.4, 0.3, 0.6), MUZ, [0, 3.7, -3.82]);
put(head, box(0.55, 0.35, 0.25), DARK, [0, 3.4, -4.3]); // nose
put(head, box(1.2, 0.35, 0.7), MUZ2, [0, 2.55, -3.75]); // jaw
put(head, box(1.0, 0.05, 0.06), DARK, [0, 2.74, -4.26]); // the hard mouth line
[-1, 1].forEach((sd) => {
  spire(head, FANG, [sd * 0.38, 2.68, -4.16], 0.12, 0.32, [0, 1, -0.1], 2); // lower fangs over the lip
  // small ember eyes sunk under the brow, angry brow plates
  put(head, box(0.55, 0.3, 0.06), DARK, [sd * 0.55, 3.9, -3.62]);
  put(head, box(0.26, 0.16, 0.06), LAVA, [sd * 0.5, 3.88, -3.645]);
  put(head, box(0.08, 0.08, 0.04), CORE, [sd * 0.47, 3.89, -3.67]);
  put(head, box(1.0, 0.3, 0.5), FUR2, [sd * 0.6, 4.13, -3.55], [0, 0, sd * 0.2]);
  put(head, box(0.5, 0.06, 0.06), LAVA, [sd * 0.62, 4.35, -3.81], [0, 0, -sd * 0.35]); // brow scar glow
  // round ears + gold hoops
  put(head, box(0.62, 0.58, 0.36), FUR, [sd * 1.05, 4.75, -2.4]);
  put(head, box(0.36, 0.32, 0.05), FUR3, [sd * 1.07, 4.72, -2.6]);
  put(head, box(0.08, 0.32, 0.32), GOLD, [sd * 1.38, 4.38, -2.4]);
  // shaggy cheek ruff
  [0, 1, 2].forEach((k) => put(head, box(0.45, 0.5, 0.6), k % 2 ? FUR3 : FUR2, [sd * 1.28, 3.45 - k * 0.38, -2.6 + k * 0.15]));
});
// CROWN: a gold band with obsidian + gold spikes and molten gems
put(head, box(1.9, 0.35, 1.5), GOLD, [0, 4.75, -2.65]);
put(head, box(1.96, 0.1, 1.56), GOLD2, [0, 4.6, -2.65]);
[[-0.7, -3.25], [-0.23, -3.25], [0.23, -3.25], [0.7, -3.25], [-0.8, -2.65], [0.8, -2.65], [-0.7, -2.05], [0, -2.05], [0.7, -2.05]].forEach(([x, z], i) =>
  spire(head, i % 2 ? GOLD : ROCK2, [x, 4.9, z], 0.26, i % 2 ? 0.5 : 0.75, [x * 0.25, 1, 0], 3));
[-0.55, 0.55].forEach((x) => put(head, box(0.2, 0.2, 0.1), LAVA, [x, 4.75, -3.42], [0, 0, Math.PI / 4]));
put(head, box(0.34, 0.34, 0.12), LAVA2, [0, 4.75, -3.44], [0, 0, Math.PI / 4]);
put(head, box(0.14, 0.14, 0.06), CORE, [0, 4.75, -3.52], [0, 0, Math.PI / 4]);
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
