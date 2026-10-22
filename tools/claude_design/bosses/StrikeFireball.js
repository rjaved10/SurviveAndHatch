// META {"name":"Fireball","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#ff7a2a","bg":"#1c120e","cam":[-12,6,-12],"look":[0,3,3]}
// ==== MODEL START
// VOLCANO'S METEOR strike (spat out of the Living Meteor): a burning chunk of basalt - rock plates with glowing lava
// cracks between them - trailing a tail of flames behind it (+Z; it flies -Z first). Centre y 3, ~3.4 across.
const ROCK = S(0x3a3030), ROCK2 = S(0x4a3c3a), ROCK3 = S(0x221a1a);
const LAVA = G(0xff6a1a), LAVA2 = G(0xffa733), FIRE = G(0xff4a12), FIRE2 = G(0xffb52e), FIRE3 = G(0xffe36b);
const BODY = bone('Fireball', null, [0, 3, 0]);
const C = [0, 3, 0];
put(BODY, blob(1.7, 1.6, 1.7, 1), ROCK3, C);
for (let i = 0; i < 12; i++) {
  const y = 1 - (i + 0.5) / 12 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  const d = [Math.cos(a) * r, y, Math.sin(a) * r];
  const pl = put(BODY, box(1.1, 0.9, 0.35), i % 2 ? ROCK : ROCK2, [C[0] + d[0] * 1.65, C[1] + d[1] * 1.55, C[2] + d[2] * 1.65]);
  pl.lookAt(C[0] + d[0] * 9, C[1] + d[1] * 9, C[2] + d[2] * 9);
  const cr = put(BODY, box(0.22, 1.1, 0.2), i % 2 ? LAVA : LAVA2, [C[0] + d[0] * 1.6 + d[2] * 0.6, C[1] + d[1] * 1.5, C[2] + d[2] * 1.6 - d[0] * 0.6]);
  cr.lookAt(C[0] + d[0] * 9, C[1] + d[1] * 9, C[2] + d[2] * 9); cr.rotateZ(0.6);
}
for (let k = 0; k < 7; k++) {
  const a = k / 7 * Math.PI * 2;
  spike(BODY, [Math.cos(a) * 1.1, 3 + Math.sin(a) * 1.0, 1.3], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1], 2.4 + (k % 3) * 0.8, 0.5, [FIRE, FIRE2, FIRE][k % 3], 5);
}
spike(BODY, [0, 3, 1.6], [0, 0, 1], 4.2, 0.95, FIRE2, 5);
spike(BODY, [0, 3, 1.7], [0, 0, 1], 3.0, 0.6, FIRE3, 5);
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
