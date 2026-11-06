// META {"name":"Ember Charm","rarity":"Rare","egg":"Gear","anim":"None","accent":"#ff8a2a","bg":"#1a1214","cam":[1.5,1.0,-2.6],"look":[0,0,0]}
// ==== MODEL START
// EMBER CHARM (Rare): a glowing ember crystal held in a small antique-gold cage (4 bars, a cap + a base), a loop
// on top. Floats by your shoulder. Origin = its centre, ~1.1 studs tall.
const PI = Math.PI;
const GOLD = S(0xd9962a), GOLDD = S(0x9a6414), EMB = G(0xff5a10), EMB2 = G(0xffb03a), CORE = G(0xffe9a0);
// the crystal: a stretched diamond (two cones) with a hot core
put(root, cone(0.22, 0.42, 6), EMB, [0, 0.21, 0]);
put(root, cone(0.22, 0.36, 6), EMB, [0, -0.18, 0], [PI, 0, 0]);
put(root, box(0.16, 0.3, 0.16), CORE, [0, 0.02, 0], [0, PI / 4, 0]);
put(root, box(0.08, 0.08, 0.08), EMB2, [0.16, 0.2, -0.14], [PI / 4, PI / 4, 0]);
// the cage: a hanging LANTERN - a pointed gold cap, 4 bars bowing out round the crystal, a ring + a drop at the base
put(root, cone(0.42, 0.3, 4), GOLD, [0, 0.62, 0], [0, PI / 4, 0]);
put(root, box(0.5, 0.06, 0.5), GOLDD, [0, 0.47, 0], [0, PI / 4, 0]);
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * PI * 2, sx = Math.sin(a), sz = Math.cos(a);
  chain(root, [[sx * 0.3, 0.46, sz * 0.3], [sx * 0.42, 0.05, sz * 0.42], [sx * 0.28, -0.4, sz * 0.28]], 0.04, 0.04, GOLD, 4);
}
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * PI * 2;
  put(root, box(0.24, 0.07, 0.07), GOLDD, [Math.sin(a) * 0.3, -0.42, -Math.cos(a) * 0.3], [0, -a, 0]);
}
put(root, cone(0.1, 0.2, 4), GOLDD, [0, -0.56, 0], [PI, 0, 0]);
// the hanging loop
put(root, box(0.26, 0.07, 0.07), GOLD, [0, 0.92, 0]);
[-1, 1].forEach((sx) => put(root, box(0.07, 0.16, 0.07), GOLD, [sx * 0.1, 0.84, 0]));
// ==== MODEL END
