// META {"name":"Obsidian Spires","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#b06aff","bg":"#1a0e0a","cam":[-22,14,-26],"look":[0,6,0]}
// ==== MODEL START
// VOLCANO EDGE PROP: a cluster of tall glossy black OBSIDIAN spires, magma glowing at their roots, ember tips.
const OB = S(0x1a1420), OB2 = S(0x2a2234), OB3 = S(0x3a3048), LAVA = G(0xff6a2a), EMB = G(0xffb03a);
const B = bone('Prop', null, [0, 0, 0]);
[[0, 0, 12, 1.8], [-2.6, 1.2, 8, 1.4], [2.4, -1, 9.5, 1.5], [-1, -2.6, 6, 1.1], [3.6, 1.8, 5, 1.0], [-3.8, -1.4, 4.4, 0.9]].forEach(([x, z, h, w], i) => {
  spike(B, [x, 0, z], [x * 0.04, 1, z * 0.04], h, w, [OB, OB2, OB3][i % 3], 5);
  put(B, ball(0.35, 1), EMB, [x + x * 0.04 * h, h * 0.98, z + z * 0.04 * h]);
});
put(B, blob(4.6, 0.5, 4.0, 1), LAVA, [0, 0.2, 0]);
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Prop: [0, 0, 0] } }, { t: 1, b: { Prop: [0, 0, 0] } }] });
// ==== MODEL END
