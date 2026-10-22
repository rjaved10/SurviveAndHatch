// META {"name":"Living Tsunami","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#3fd6ff","bg":"#071824","cam":[-32,13,-38],"look":[0,10,0]}
// ==== MODEL START
// ABYSS'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"): a LIVING TSUNAMI - a towering wave
// that curls over the top of its own head, built of layered deep-blue -> turquoise water blocks, a foaming white crest
// spraying droplets, a glowing biolume shimmer inside. Its face: WILD JOY - huge sparkling eyes, brows flying up, a
// giant open laughing grin ("WHEEE") riding its own wave. Fish + a shark caught in the water. Round it (Spin): bubbles,
// fish + droplets swirling. Faces -Z (it rolls toward you), ground y = 0.
const DEEP = S(0x1550a8), MID = S(0x1f74c8), TURQ = S(0x2fb2e0), LIGHT = S(0x6fd8f2), FOAM = S(0xf2fbff), FOAM2 = S(0xd6eef8);
const BIO = G(0x6ff6ff), SPARK = G(0xffffff), DARK = P(0x061630), MOUTH = P(0x0c2a5a), TONGUE = S(0xe86a8a), TOOTH = P(0xffffff);
const FISH = S(0xffa63a), FISH2 = S(0xffd34a), SHARK = S(0x5f7a8c), BUB = G(0xbff6ff);
const BODY = bone('Body', null, [0, 9, 0]);
const SPIN = bone('Spin', null, [0, 9, 0]);
// ---- the wave, built in layers so its SIDE shows a real breaking wave: a long back slope rising to the crest, a
// concave (hollowed) front face, and the LIP curling forward + down over the front. front(y) = its front face's z.
const front = (y) => -3.2 + 1.6 * Math.sin(Math.min(y, 12) / 12 * Math.PI); // (hollow in the middle)
for (let i = 0; i < 10; i++) {
  const y0 = i * 1.5, y = y0 + 0.75, back = 7.5 - y * 0.42, f = front(y);
  const w = 15 - Math.max(0, i - 6) * 1.2 + Math.sin(i * 1.3) * 0.6;
  put(BODY, box(w, 1.5, back - f), i < 3 ? DEEP : i < 6 ? MID : TURQ, [Math.sin(i * 0.9) * 0.3, y, (back + f) / 2]);
}
// the LIP: slabs curling forward + over from the crest (y ~15) down in front of the face
[[15.6, -3.0, 0.0, 13], [15.4, -4.8, 0.55, 12], [14.4, -6.2, 1.1, 11], [12.9, -6.9, 1.7, 10], [11.4, -6.9, 2.3, 8.5]].forEach(([y, z, rot, w], i) => {
  const slab = put(BODY, box(w, 1.6, 2.2), [TURQ, LIGHT, TURQ, LIGHT, MID][i], [0, y, z]); slab.rotation.x = rot;
});
// foam where it hits the ground, rolling out in front
for (let k = 0; k < 7; k++) put(BODY, blob(2.4, 1.4, 1.8, 1), k % 2 ? FOAM : FOAM2, [-7 + k * 2.33, 0.9, -4.2]);
// the foam CREST along the top + spraying off the lip, droplets flying
for (let k = 0; k < 9; k++) put(BODY, blob(1.5, 1.0, 1.3, 1), k % 2 ? FOAM : FOAM2, [-6.4 + k * 1.6, 16.6 + (k % 2) * 0.5, -3.4 - (k % 3) * 0.6]);
for (let k = 0; k < 7; k++) put(BODY, blob(1.0, 0.8, 0.9, 1), FOAM2, [-5 + k * 1.7, 10.4, -7.6]); // dripping off the lip's edge
for (let k = 0; k < 12; k++) put(BODY, ball(0.3, 1), SPARK, [-6.5 + k * 1.2, 17.6 + (k * 7) % 3, -4.6 - (k % 3) * 0.8]);
// a biolume shimmer: glowing streaks running through the water
[[-5.8, 9.6], [5.6, 5.6], [-5.4, 3.2], [5.2, 10.8]].forEach(([x, y], i) => put(BODY, box(2.4, 0.22, 0.3), BIO, [x, y, front(y) - 0.15], [0, 0, i % 2 ? 0.3 : -0.3]));
// fish + a shark caught in it (on its front face)
[[-6.0, 6.0], [6.2, 8.4], [-6.4, 11.0]].forEach(([x, y], i) => {
  put(BODY, blob(0.8, 0.45, 0.25, 1), i % 2 ? FISH2 : FISH, [x, y, front(y) - 0.2]);
  spike(BODY, [x + 0.7, y, front(y) - 0.2], [1, 0, 0], 0.6, 0.35, i % 2 ? FISH2 : FISH, 3); // tail
});
spike(BODY, [5.6, 1.5, -4.0], [0, 1, 0], 1.8, 0.8, SHARK, 3); // a shark fin poking out of the foam
// ---- the FACE on the wave's front (z -0.9): wild joy
[-1, 1].forEach((sd) => {
  put(BODY, box(2.6, 2.6, 0.3), FOAM, [sd * 2.3, 7.4, front(7.4) - 0.15]); // big white eyes (on the hollow face)
  put(BODY, box(1.3, 1.5, 0.3), DARK, [sd * 2.1, 7.3, front(7.4) - 0.4]); // pupils
  put(BODY, box(0.5, 0.5, 0.2), SPARK, [sd * 2.1 + 0.35, 7.8, front(7.4) - 0.6]); // sparkles in them
  put(BODY, box(0.28, 0.28, 0.2), SPARK, [sd * 2.1 - 0.3, 6.9, front(7.4) - 0.6]);
  put(BODY, box(2.4, 0.4, 0.3), DARK, [sd * 2.3, 9.4, front(9.4) - 0.15], [0, 0, sd * -0.35]); // brows flung UP (raised outer... joy)
});
// the giant laughing grin: a wide open mouth (a dark U), white teeth along the top, a pink tongue in it
for (let k = 0; k < 9; k++) {
  const x = -3.6 + k * 0.9, y = 4.2 + (x * x) * 0.09;
  put(BODY, box(1.0, 1.9, 0.3), MOUTH, [x, y - 0.3, front(y) - 0.15]);
  if (k > 0 && k < 8) put(BODY, box(0.7, 0.5, 0.3), TOOTH, [x, y + 0.5, front(y) - 0.35]);
}
put(BODY, blob(1.8, 0.6, 0.3, 1), TONGUE, [0, 3.4, front(3.4) - 0.4]);

// ---- SPIN: bubbles, fish + droplets swirling round it
for (let k = 0; k < 8; k++) {
  const a = k / 8 * Math.PI * 2, r = 11.5, y = 6 + (k % 3) * 3;
  const c = [Math.cos(a) * r, y, Math.sin(a) * r];
  if (k % 2) { put(SPIN, blob(0.9, 0.5, 0.3, 1), k % 4 === 1 ? FISH : FISH2, c); spike(SPIN, [c[0] + 0.8, c[1], c[2]], [1, 0, 0], 0.7, 0.4, FISH, 3); }
  else { put(SPIN, ball(0.6, 1), BUB, c); put(SPIN, ball(0.3, 1), BUB, [c[0] + 0.8, c[1] + 0.9, c[2]]); }
}
for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.25; put(SPIN, ball(0.25, 1), k % 2 ? BUB : SPARK, [Math.cos(a) * 9.5, 3 + (k * 5) % 12, Math.sin(a) * 9.5]); }
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
