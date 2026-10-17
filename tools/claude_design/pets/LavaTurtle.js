// META {"name":"Lava Turtle","rarity":"Epic","egg":"Volcano","anim":"Slime","accent":"#ff7a1a","bg":"#2a1410","cam":[0,3.8,13],"look":[0,2.0,0]}
// ==== MODEL START
// LAVA TURTLE: a chunky cherry-red turtle carrying a little volcano on its back: dark basalt shell plates with
// glowing lava seams between them, a rocky rim, a smoking crater with lava dripping down, glowing lava cracks on
// its legs and head, big shiny eyes and a sleepy-happy smile.
const RED = S(0xd8392f), RED2 = S(0xae2a25), ROCK = S(0x433a46), ROCK2 = S(0x302a34), BELLY = S(0x8f6a6e), NAILC = S(0x3a2228);
const LAVA = G(0xff7a1a), LAVA2 = G(0xffc23a), SMOKE = S(0xd9d4de), SMOKE2 = S(0xbfb8c6);
const SC = [0, 1.3, 0.35], SR = [1.85, 1.45, 2.0];
// BODY under the shell
put(root, blob(1.6, 0.72, 1.8, 1), RED, [0, 0.98, 0.35]);
put(root, blob(1.4, 0.48, 1.6, 1), BELLY, [0, 0.8, 0.35]);
// SHELL: a glowing lava dome under basalt plates (the gaps glow)
const dome = new T.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, 1.72);
dome.scale(SR[0] * 0.97, SR[1] * 0.97, SR[2] * 0.97);
put(root, dome, LAVA, SC);
const plate = (d, s, mat) => {
  const u = V(...d).normalize();
  const n = V(u.x / SR[0], u.y / SR[1], u.z / SR[2]).normalize();
  const p = [SC[0] + u.x * SR[0], SC[1] + u.y * SR[1], SC[2] + u.z * SR[2]];
  const m = put(root, new T.CylinderGeometry(s, s * 1.08, 0.3, 6), mat, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), n);
};
for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.52; plate([Math.cos(a) * 0.62, 0.78, Math.sin(a) * 0.62], 0.62, k % 2 ? ROCK : ROCK2); }
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.31; plate([Math.cos(a), 0.3, Math.sin(a)], 0.6, k % 2 ? ROCK2 : ROCK); }
// rocky rim round the bottom of the shell, with glowing chips
const rimY = SC[1] + SR[1] * Math.cos(1.72);
{
  const rim = new T.TorusGeometry(1, 0.2, 5, 30);
  rim.rotateX(Math.PI / 2);
  rim.scale(SR[0] * Math.sin(1.72) + 0.05, 1, SR[2] * Math.sin(1.72) + 0.05);
  put(root, rim, ROCK2, [SC[0], rimY, SC[2]]);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    put(root, ball(0.1, 1), k % 3 ? LAVA : LAVA2, [Math.cos(a) * (SR[0] * Math.sin(1.72) + 0.08), rimY - 0.02, SC[2] + Math.sin(a) * (SR[2] * Math.sin(1.72) + 0.08)]);
  }
}
// THE VOLCANO on top: a rocky cone, glowing crater, lava drips, rocks round its foot
const VT = SC[1] + SR[1];
put(root, new T.CylinderGeometry(0.5, 0.95, 0.95, 8), ROCK, [0, VT + 0.3, SC[2]]);
put(root, new T.CylinderGeometry(0.55, 0.5, 0.18, 8), ROCK2, [0, VT + 0.82, SC[2]]);
put(root, blob(0.42, 0.13, 0.42, 1), LAVA2, [0, VT + 0.9, SC[2]]);
put(root, blob(0.25, 0.1, 0.25, 1), LAVA, [0, VT + 0.97, SC[2]]);
[[0, -1], [0.85, -0.5], [-0.8, 0.6], [0.5, 0.86], [-0.9, -0.4]].forEach(([x, z], i) => {
  const u = V(x, 0, z).normalize();
  const top = [u.x * 0.5, VT + 0.78, SC[2] + u.z * 0.5];
  const bot = [u.x * (0.88 - (i % 2) * 0.1), VT + 0.1 + (i % 2) * 0.2, SC[2] + u.z * (0.88 - (i % 2) * 0.1)];
  limb(root, top, bot, 0.1, 0.13, LAVA, 5);
  put(root, ball(0.14, 1), LAVA2, bot);
});
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + 0.2;
  put(root, blob(0.2, 0.15, 0.2, 1), k % 2 ? ROCK2 : ROCK, [Math.cos(a) * 1.0, VT - 0.08, SC[2] + Math.sin(a) * 1.0], [0, a, 0.3]);
}
// SMOKE (sways): puffs rising out of the crater
const smoke = joint('Smoke', [0, VT + 0.95, SC[2]], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4 });
[[0, 1.15, 0, 0.24], [0.14, 1.45, -0.05, 0.3], [-0.06, 1.8, 0.05, 0.35], [0.12, 2.15, 0, 0.3]].forEach(([x, y, z, r], i) => put(smoke, ball(r, 1), i % 2 ? SMOKE2 : SMOKE, [x, VT + y, SC[2] + z]));
// HEAD (nods): a round red head on a chunky neck
const head = joint('Head', [0, 1.3, -1.6], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.6 });
limb(head, [0, 1.15, -1.45], [0, 1.95, -2.35], 0.56, 0.52, RED, 8);
put(head, blob(1.05, 0.92, 0.98, 2), RED, [0, 2.35, -2.75]);
put(head, blob(0.66, 0.42, 0.52, 1), RED2, [0, 1.95, -3.1]); // chin
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.55, 2.55, -3.52], [sd * 0.45, 0.1, -1], 0.38);
  const ck = put(head, flat(0.17, 0.04, 0.12, 1), P(0xff9aa6), [sd * 0.8, 2.15, -3.33]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, -0.1, -1).normalize());
  put(head, ball(0.055, 1), P(0x2a1418), [sd * 0.14, 2.4, -3.71]);
});
const smile = new T.TorusGeometry(0.22, 0.035, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x2a1418), [0, 2.17, -3.64], [0.45, 0, 0]);
// glowing lava cracks over the crown
chain(head, [[-0.4, 3.13, -2.8], [-0.14, 3.24, -2.92], [0.05, 3.24, -2.75], [0.34, 3.13, -2.9]], 0.05, 0.05, LAVA, 4);
chain(head, [[0.05, 3.24, -2.75], [0.1, 3.2, -2.42]], 0.05, 0.05, LAVA, 4);
// LEGS: thick stumpy legs with glowing cracks and dark toenails
[[-0.95, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.35;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.0, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.1, z], [x * 1.05, 0.35, z], 0.58, 0.52, RED, 8);
    put(L, blob(0.6, 0.3, 0.62, 1), RED2, [x * 1.05, 0.3, z - 0.05]);
    [-1, 0, 1].forEach((c) => put(L, blob(0.13, 0.12, 0.11, 1), NAILC, [x * 1.05 + c * 0.24, 0.12, z - 0.55 + Math.abs(c) * 0.08]));
    chain(L, [[x + sd * 0.55, 0.92, z - 0.12], [x + sd * 0.58, 0.72, z + 0.08], [x + sd * 0.6, 0.52, z - 0.06]], 0.05, 0.05, LAVA, 4);
  });
});
// TAIL (wags)
const tail = joint('Tail', [0, 0.95, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.35, speed: 3 });
spike(tail, [0, 0.95, 2.05], [0, -0.3, 1], 0.75, 0.28, RED2, 6);
// ---- ITS OWN TRICKS
act('Eruption', 2.2, [
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.4, t1: 1.6 },
  { p: 'Smoke', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 3, t0: 0.4, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.5, t1: 2.2 },
]);
act('Shell Hide', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegBN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegBP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.12, c: 'wave', f: 1, t0: 0.6, t1: 2.0 },
]);
act('Lava Hop', 1.6, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.75 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.8, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI, c: 'ramp', t0: 0, t1: 0.75 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI, c: 'ramp', t0: 0.8, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Happy Stretch', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1.2, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
