// META {"name":"Dragon Skull","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff6a2a","bg":"#1a0e0a","cam":[-56,26,-64],"look":[0,12,0]}
// ==== MODEL START
// VOLCANO LANDMARK #2: a colossal FOSSIL DRAGON SKULL half-buried in the ash, peering over the stage wall - bone-grey,
// cracked, two huge swept-back horns, a jaw of jagged teeth, LAVA glowing in its eye sockets + nostrils, lava seeping
// out of the cracks, ribs of the rest of it breaking through the ash behind. Faces -Z, ground y = 0, ~28 tall.
const BONE = S(0xc8bca8), BONE2 = S(0xa89c88), BONE3 = S(0x8a7e6a), ASH = S(0x4a3e3a), ASH2 = S(0x3a302c);
const LAVA = G(0xff6a2a), LAVA2 = G(0xffb03a), HOLE = P(0x1a0e0a);
const SK = bone('Skull', null, [0, 0, 0]);
// the ash dune it's buried in
put(SK, blob(20, 5, 16, 1), ASH, [0, 1.6, 4]);
put(SK, blob(12, 3.5, 8, 1), ASH2, [8, 2.2, -6]);
// the cranium: a long wedge of bone sloping down to the snout
put(SK, box(14, 11, 16), BONE, [0, 11, 3]); // y 5.5..16.5
put(SK, box(10, 8, 10), BONE2, [0, 9, -9]); // the snout (front z -14)
put(SK, box(15, 2.4, 17), BONE3, [0, 16.2, 3]); // the brow ridge
// eye sockets glowing with lava, nostrils
[-1, 1].forEach((sd) => {
  put(SK, box(3.6, 3.0, 0.6), HOLE, [sd * 4.2, 12.6, -5.0]);
  put(SK, ball(1.2, 2), LAVA2, [sd * 4.2, 12.6, -5.4]);
  put(SK, box(1.6, 1.2, 0.6), HOLE, [sd * 2.2, 10, -14.2]);
  put(SK, box(0.9, 0.6, 0.5), LAVA, [sd * 2.2, 10, -14.5]);
  // the horns: huge, curving back + up
  let p = [sd * 6.2, 16.5, 6];
  [[sd * 0.5, 0.9, 0.5], [sd * 0.4, 0.6, 0.9], [sd * 0.2, 0.1, 1]].forEach((d, j) => {
    const L = 6 - j, q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L];
    limb(SK, p, q, 1.8 - j * 0.5, 1.4 - j * 0.45, j % 2 ? BONE2 : BONE, 7); p = q;
  });
  spike(SK, p, [sd * 0.1, -0.2, 1], 2.4, 0.5, BONE3, 5);
});
// the jaw of jagged teeth (the lower jaw sunk in the ash)
put(SK, box(9, 2.6, 9), BONE2, [0, 5.4, -10]);
for (let k = 0; k < 7; k++) { const x = -3.6 + k * 1.2; spike(SK, [x, 6.8, -14.0], [0, 1, -0.1], 2.4 - (k % 2) * 0.8, 0.45, BONE, 4); spike(SK, [x + 0.6, 5.4, -14.0], [0, -1, 0], 1.6, 0.4, BONE, 4); }
// cracks with lava seeping out
[[2.6, 15.2, -5.1, 0.5], [-5.4, 9.6, -5.1, -0.4], [6.8, 11, 0, 0]].forEach(([x, y, z, r], i) => put(SK, box(0.5, 3.2, 0.4), LAVA, [x, y, z], [0, i === 2 ? Math.PI / 2 : 0, r]));
// ribs of the rest of it breaking through the ash behind
for (let k = 0; k < 4; k++) [-1, 1].forEach((sd) => limb(SK, [sd * 4, 2, 14 + k * 3.2], [sd * (9 - k), 9 - k * 1.2, 15 + k * 3.2], 0.9, 0.6, BONE2, 6));
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Skull: [0, 0, 0] } }, { t: 1, b: { Skull: [0, 0, 0] } }] });
// ==== MODEL END
