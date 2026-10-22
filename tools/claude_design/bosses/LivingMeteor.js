// META {"name":"Living Meteor","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff7a2a","bg":"#1c120e","cam":[-26,14,-30],"look":[0,9,0]}
// ==== MODEL START
// VOLCANO'S DISASTER, redesigned (owner: "every disaster ... 1000x better looking"; renamed LIVING METEOR - it is a
// meteor, not an eruption): a big craggy boulder of dark basalt, plates of rock on it with glowing LAVA cracks
// between them, two curved rock horns, an angry face - heavy rock brows, glowing slanted eyes, a wide jagged mouth
// full of fire - and a tail of FLAMES streaming out behind it. Round it (Spin): molten rocks + glowing embers.
// Faces -Z, centre y 9 (it hovers + dives in the game).
const ROCK = S(0x3a3030), ROCK2 = S(0x4a3c3a), ROCK3 = S(0x221a1a), ASH = S(0x585050), DARK = P(0x120a08), TOOTH = P(0x2a1a14);
const LAVA = G(0xff6a1a), LAVA2 = G(0xffa733), FIRE = G(0xff4a12), FIRE2 = G(0xffb52e), FIRE3 = G(0xffe36b), EYE = G(0xffd23a);
const BODY = bone('Body', null, [0, 9, 0]);
const SPIN = bone('Spin', null, [0, 9, 0]);
const C = [0, 9, 0];
// ---- the boulder: a rough core, rock plates set ON its surface all round, lava cracks in the gaps
put(BODY, blob(5.0, 4.7, 4.9, 1), ROCK3, C);
const dirs = [];
for (let i = 0; i < 26; i++) { // spread points round the sphere (golden spiral)
  const y = 1 - (i + 0.5) / 26 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]);
}
dirs.forEach((d, i) => {
  if (d[2] < -0.55 && Math.abs(d[1]) < 0.55) return; // (the front - the face goes there)
  const p = [C[0] + d[0] * 4.9, C[1] + d[1] * 4.6, C[2] + d[2] * 4.8];
  const pl = put(BODY, box(2.6 + (i % 3) * 0.4, 2.2 + (i % 2) * 0.5, 0.8), [ROCK, ROCK2, ASH][i % 3], p);
  pl.lookAt(C[0] + d[0] * 20, C[1] + d[1] * 20, C[2] + d[2] * 20); // its face points outward
  // a lava crack beside it, lying on the surface
  const q = [C[0] + d[0] * 4.75, C[1] + d[1] * 4.45, C[2] + d[2] * 4.65];
  const cr = put(BODY, box(0.5, 3.0, 0.3), i % 2 ? LAVA : LAVA2, [q[0] + d[2] * 1.5, q[1], q[2] - d[0] * 1.5]);
  cr.lookAt(C[0] + d[0] * 20, C[1] + d[1] * 20, C[2] + d[2] * 20); cr.rotateZ(0.5 + (i % 3) * 0.4);
});
// ---- the face (front, z ~ -4.8): a flat rock face-plate, brows, eyes, the fiery mouth
put(BODY, box(6.4, 5.0, 0.8), ROCK2, [0, 9.0, -4.5]); // face plate: z -4.1..-4.9
// PURE RAGE (owner: "why do all the facial expressions look the same"): huge BULGING eyes with tiny pin pupils,
// brows crushed down hard, teeth GRITTED shut in a wide clenched grimace, a glowing vein throbbing on its forehead,
// puffs of steam blasting out of its sides
const STEAM = S(0x9a8e8a), BONE = P(0xf0e6d8);
[-1, 1].forEach((sd) => {
  put(BODY, box(2.8, 0.8, 1.0), ROCK3, [sd * 1.5, 11.25, -5.3], [0, 0, sd * 0.5]); // brow crushed down
  put(BODY, box(1.9, 1.7, 0.2), DARK, [sd * 1.5, 9.95, -5.0]); // socket
  put(BODY, box(1.6, 1.4, 0.5), EYE, [sd * 1.5, 9.9, -5.15]); // the BULGING glowing eye
  put(BODY, box(0.32, 0.32, 0.1), DARK, [sd * 1.25, 9.85, -5.45]); // a tiny pin pupil (both glaring at the middle)
});
// gritted teeth: a wide clenched mouth packed with square teeth, top row meeting the bottom row
put(BODY, box(4.6, 1.8, 0.2), DARK, [0, 7.55, -5.0]); // the mouth: y 6.65..8.45
for (let k = 0; k < 6; k++) {
  put(BODY, box(0.62, 0.78, 0.3), BONE, [-1.75 + k * 0.7, 7.98, -5.2]); // top row: y 7.59..8.37
  put(BODY, box(0.62, 0.78, 0.3), BONE, [-1.75 + k * 0.7, 7.12, -5.2]); // bottom row: y 6.73..7.51
}
// the throbbing vein: a glowing zig-zag up its forehead (on the face plate, above the brows)
[[-0.6, 11.55, 0.6], [-0.15, 11.95, -0.6], [0.3, 12.35, 0.6]].forEach(([x, y, r]) => put(BODY, box(0.32, 0.65, 0.12), LAVA, [x, y, -4.96], [0, 0, r]));
// steam puffs blasting out of its sides (off the rock, not touching it)
[-1, 1].forEach((sd) => {
  [[6.2, 10.2, 1.0], [7.3, 10.9, 0.8], [8.2, 11.8, 0.6]].forEach(([x, y, r]) => put(BODY, blob(r, r * 0.8, r, 1), STEAM, [sd * x, y, -1.5]));
});

// ---- horns: two curved rock horns from the top, sweeping back
[-1, 1].forEach((sd) => {
  chain(BODY, [[sd * 2.4, 13.0, -1.8], [sd * 3.4, 14.8, -1.0], [sd * 3.8, 16.2, 0.6], [sd * 3.4, 16.8, 2.0]], 0.85, 0.25, ROCK, 5);
  put(BODY, ball(0.5, 1), LAVA2, [sd * 3.42, 16.83, 2.05]); // glowing tips
});
// ---- the FIRE TAIL: tongues of flame streaming out behind (+Z) and up, layered red -> orange -> yellow
const flame = (base, dir, len, r, mat) => spike(BODY, base, dir, len, r, mat, 5);
for (let k = 0; k < 9; k++) {
  const a = k / 9 * Math.PI * 2;
  const base = [Math.cos(a) * 3.2, 9 + Math.sin(a) * 3.0, 3.9];
  flame(base, [Math.cos(a) * 0.35, Math.sin(a) * 0.35 + 0.25, 1], 5.5 + (k % 3) * 1.5, 1.2, [FIRE, FIRE2, FIRE][k % 3]);
}
flame([0, 9.5, 4.6], [0, 0.2, 1], 9.0, 2.2, FIRE2); // the big core flame
flame([0, 9.8, 4.7], [0, 0.25, 1], 6.5, 1.4, FIRE3);
[[-2.2, 12.2], [2.2, 12.2], [0, 13.2], [-1.0, 13.0], [1.0, 13.0]].forEach(([x, y], k) => flame([x, y, 2.4], [x * 0.08, 1, 0.7], 4.5 + (k % 3) * 1.5, 1.1, [FIRE2, FIRE, FIRE3][k % 3])); // a crown of fire licking up off its back

// ---- SPIN: molten rocks + embers orbiting it
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2 + 0.3, y = 6 + (k % 3) * 3;
  const p = [Math.cos(a) * 8.5, y, Math.sin(a) * 8.5];
  put(SPIN, blob(1.0, 0.85, 0.95, 0), k % 2 ? ROCK : ROCK2, p);
  put(SPIN, ball(0.35, 1), LAVA, [p[0], p[1] + 0.9, p[2]]); // glowing on top of it
}
for (let k = 0; k < 14; k++) {
  const a = k / 14 * Math.PI * 2 + 0.1, y = 4 + (k * 5) % 11;
  put(SPIN, ball(0.28, 1), k % 2 ? FIRE3 : LAVA2, [Math.cos(a) * (7 + (k % 3)), y, Math.sin(a) * (7 + (k % 3))]);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
