// META {"name":"Spore Shroom","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#c77dff","bg":"#0f1a10","cam":[-12,7,-14],"look":[0,3.5,0]}
// ==== MODEL START
// JUNGLE'S SPORE CLOUD strike: a big poisonous mushroom bursts up out of the ground, swells - and POPS into a spore
// cloud. A pale knobbly stem with a frilly skirt, a domed purple cap with glowing green spots + a gill frill under its
// rim, little baby shrooms round its foot. Ground y = 0, ~7 tall.
const STEM = S(0xe8e0c8), STEM2 = S(0xd2c7a8), CAP = S(0x8a3ad1), CAP2 = S(0x6a26a8), GILL = S(0xd6a3ff), SPOTG = G(0xb6ff4a), GLOWG = G(0x7dff4a);
const M = bone('Shroom', null, [0, 0, 0]);
limb(M, [0, 0, 0], [0, 4.2, 0], 1.2, 0.9, STEM, 8); // the stem
[1.4, 2.6].forEach((y) => put(M, ball(0.45, 1), STEM2, [0.95, y, -0.4])); // knobbles
put(M, new T.CylinderGeometry(1.4, 1.8, 0.5, 12), STEM2, [0, 3.0, 0]); // the frilly skirt
const cap = put(M, new T.SphereGeometry(3.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), CAP, [0, 4.2, 0]); cap.scale.set(1, 0.8, 1); // the dome (y 4.2..6.8)
put(M, new T.CylinderGeometry(3.25, 1.0, 0.6, 18), GILL, [0, 3.9, 0]); // the gill frill under its rim
put(M, new T.TorusGeometry(3.15, 0.22, 5, 28), CAP2, [0, 4.2, 0]).rotation.x = Math.PI / 2; // the rim
for (let k = 0; k < 9; k++) { // glowing spots on the dome (on its surface)
  const a = k * 2.4, el = 0.35 + (k % 3) * 0.32;
  const p = [Math.cos(a) * Math.cos(el) * 3.2, 4.2 + Math.sin(el) * 3.2 * 0.8, Math.sin(a) * Math.cos(el) * 3.2];
  const sp = put(M, ball(0.42 - (k % 3) * 0.06, 1), SPOTG, p); sp.scale.set(1, 0.5, 1);
}
[[2.2, 1.0], [-1.8, 1.6], [0.6, -2.2]].forEach(([x, z], i) => { // baby shrooms at its foot
  limb(M, [x, 0, z], [x, 0.9, z], 0.25, 0.2, STEM, 6);
  const c = put(M, new T.SphereGeometry(0.6, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? CAP2 : CAP, [x, 0.9, z]); c.scale.set(1, 0.8, 1);
  put(M, ball(0.12, 1), GLOWG, [x + 0.2, 1.35, z - 0.1]);
});
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
