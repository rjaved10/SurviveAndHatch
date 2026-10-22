// META {"name":"Lava Rocks","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff6a2a","bg":"#1a0e0a","cam":[-22,12,-26],"look":[0,4,0]}
// ==== MODEL START
// VOLCANO EDGE PROP: a pile of jagged black basalt boulders, glowing lava cracks between them, a little lava puddle.
const R1 = S(0x2a1c18), R2 = S(0x3a2622), R3 = S(0x4a3430), LAVA = G(0xff6a2a), LAVA2 = G(0xffb03a);
const B = bone('Prop', null, [0, 0, 0]);
[[0, 3.2, 0, 4.2], [-4.6, 2.0, 1.4, 2.8], [4.2, 2.2, -0.8, 3.0], [1.4, 6.4, 0.6, 2.4], [-2.4, 1.4, -3.4, 2.0], [3, 1.2, 3.4, 1.8]].forEach(([x, y, z, r], i) => put(B, blob(r, r * 0.85, r, 0), [R1, R2, R3][i % 3], [x, y, z]));
[[-2.2, 1.4, -2.2, 0.5], [2.4, 2.0, -3.0, -0.4], [0.2, 4.6, -3.2, 0.2]].forEach(([x, y, z, r]) => put(B, box(0.5, 2.6, 0.4), LAVA, [x, y, z], [0, 0, r]));
put(B, blob(3.6, 0.3, 2.2, 1), LAVA2, [-1, 0.15, -5.4]);
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Prop: [0, 0, 0] } }, { t: 1, b: { Prop: [0, 0, 0] } }] });
// ==== MODEL END
