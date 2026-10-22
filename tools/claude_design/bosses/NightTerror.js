// META {"name":"Night Terror","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#b06aff","bg":"#0a0614","cam":[-30,14,-36],"look":[0,10,0]}
// ==== MODEL START
// SHADOW'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"; it was "ECLIPSE" - renamed NIGHT
// TERROR, a creature): a towering hooded PHANTOM drifting over the ground, its tattered robe trailing off into wisps,
// SIX long shadow arms reaching out of it with glowing violet claws (it's what snatches you up out of the floor). Behind
// its head a BLACK ECLIPSE SUN with a blazing violet corona. Its face: pure GLEE - two curved happy-crescent eyes and an
// enormous Cheshire grin full of glowing teeth (the only giggling disaster). Round it (Spin): shadow orbs + small
// snatching hands. Faces -Z, ground y = 0 (the game floats it).
const ROBE = S(0x1c1230), ROBE2 = S(0x2a1a48), ROBE3 = S(0x140c22), ARM = S(0x22163a), ARM2 = S(0x30205a);
const VOIDC = P(0x05030a), BLACKSUN = P(0x08040e), CORONA = G(0xb06aff), CORONA2 = G(0xe0b0ff), CLAW = G(0xc060ff);
const GLEE = G(0xf0d8ff), TEETH = P(0xffffff), GUM = G(0x8a2aff), ORB = G(0x7a3aff), RUNE = G(0x9a5cff);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
// ---- the ROBE: a tall tattered cone, wisps trailing off its hem
put(BODY, new T.CylinderGeometry(2.6, 6.0, 10, 12), ROBE, [0, 7.0, 0.4]); // y 2..12
put(BODY, new T.CylinderGeometry(3.0, 3.2, 1.0, 12), ROBE2, [0, 11.4, 0.4]); // a collar band
for (let k = 0; k < 12; k++) { // the tattered hem, wisps pointing down + out
  const a = k / 12 * Math.PI * 2;
  spike(BODY, [Math.cos(a) * 5.4, 2.4, 0.4 + Math.sin(a) * 5.4], [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35], 2.2 + (k % 3) * 0.9, 0.9, k % 2 ? ROBE3 : ROBE2, 4);
}
[[-1.6, 6.2], [1.4, 8.6], [-0.4, 4.2]].forEach(([x, y]) => put(BODY, box(0.9, 0.2, 0.2), RUNE, [x, y, 0.4 - (2.6 + (12 - y) / 10 * 3.4) * 0.98])); // glowing runes on its front
// ---- the HOOD + FACE
put(BODY, blob(2.7, 2.7, 2.4, 1), ROBE2, [0, 14.4, 0.6]); // the hood (y 11.7..17.1, front z -1.8)
spike(BODY, [0, 16.6, 1.6], [0, 0.6, 1], 2.4, 0.9, ROBE2, 4); // its peak, flopping back
put(BODY, blob(2.0, 2.1, 0.5, 1), VOIDC, [0, 14.2, -1.5]); // the black inside of the hood (front z -2.0)
// gleeful crescent eyes: upside-down U arcs (^ ^), thick, glowing
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) {
    const t = (k - 2) / 2, x = sd * 0.95 + t * 0.55, y = 15.1 + (1 - t * t) * 0.35;
    put(BODY, box(0.34, 0.3, 0.4), GLEE, [x, y, -2.2], [0, 0, -t * 0.7]);
  }
});
// the CHESHIRE GRIN: a wide glowing gum curve, two rows of white teeth
for (let k = 0; k < 13; k++) {
  const t = (k - 6) / 6, x = t * 1.7, y = 13.0 + t * t * 0.9;
  put(BODY, box(0.32, 0.5, 0.3), GUM, [x, y, -2.15 + t * t * 0.15], [0, 0, t * 0.5]);
  put(BODY, box(0.2, 0.22, 0.12), TEETH, [x, y + 0.1, -2.36 + t * t * 0.15], [0, 0, t * 0.5]);
  if (k % 2 === 0) put(BODY, box(0.2, 0.22, 0.12), TEETH, [x, y - 0.12, -2.36 + t * t * 0.15], [0, 0, t * 0.5]);
}
// ---- the ECLIPSE: a black sun disc behind its head, a blazing corona ring + flares
put(BODY, new T.CylinderGeometry(4.8, 4.8, 0.4, 24), BLACKSUN, [0, 15.0, 3.6], [Math.PI / 2, 0, 0]);
put(BODY, new T.TorusGeometry(5.0, 0.35, 6, 32), CORONA, [0, 15.0, 3.7]);
for (let k = 0; k < 16; k++) {
  const a = k / 16 * Math.PI * 2;
  spike(BODY, [Math.cos(a) * 5.2, 15.0 + Math.sin(a) * 5.2, 3.8], [Math.cos(a), Math.sin(a), 0], 1.2 + (k % 2) * 1.0, 0.35, k % 2 ? CORONA2 : CORONA, 4);
}
// ---- SIX shadow ARMS reaching out of the robe, glowing claws
[[-1, 10.6, -18], [1, 10.6, 18], [-1, 8.0, -50], [1, 8.0, 50], [-1, 5.4, -90], [1, 5.4, 90]].forEach(([sd, y, deg], i) => {
  const a = deg * Math.PI / 180;
  const r0 = 2.6 + (12 - y) / 10 * 3.0;
  const s = [Math.sin(a) * r0 * 0.9, y, 0.4 - Math.cos(a) * r0 * 0.9];
  const out = [Math.sin(a), 0, -Math.cos(a)];
  const e = [s[0] + out[0] * 4.0, y + 1.6 - i * 0.2, s[2] + out[2] * 4.0];
  const h = [e[0] + out[0] * 3.0, e[1] - 1.4, e[2] + out[2] * 3.0 - 0.6];
  limb(BODY, s, e, 0.6, 0.5, i % 2 ? ARM : ARM2, 6);
  limb(BODY, e, h, 0.5, 0.45, i % 2 ? ARM2 : ARM, 6);
  put(BODY, blob(0.75, 0.55, 0.75, 1), ARM2, h);
  for (let f = -1; f <= 1; f++) spike(BODY, [h[0] + f * 0.35 * Math.cos(a), h[1] - 0.2, h[2] + f * 0.35 * Math.sin(a)], [out[0], -0.7, out[2]], 1.3, 0.16, CLAW, 4); // claws
});
// ---- SPIN: shadow orbs (black shells, violet cores) + small snatching claws
for (let k = 0; k < 6; k++) {
  const a = k / 6 * Math.PI * 2, c = [Math.cos(a) * 12, 5 + (k % 3) * 3.4, Math.sin(a) * 12];
  put(SPIN, ball(0.9, 1), ORB, c);
  put(SPIN, ball(1.2, 1), VOIDC, [c[0] + Math.cos(a) * 0.5, c[1], c[2] + Math.sin(a) * 0.5]);
}
for (let k = 0; k < 4; k++) {
  const a = k / 4 * Math.PI * 2 + 0.5, c = [Math.cos(a) * 10, 3.0 + k * 1.6, Math.sin(a) * 10];
  for (let f = -1; f <= 1; f++) spike(SPIN, [c[0] + f * 0.4, c[1], c[2]], [f * 0.25, 1, 0], 1.6, 0.2, CLAW, 4);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
