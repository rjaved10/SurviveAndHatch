// META {"name":"Fire Brazier","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff6a2a","bg":"#1a0e0a","cam":[-18,14,-22],"look":[0,7,0]}
// ==== MODEL START
// VOLCANO EDGE PROP: an ancient stone FIRE BRAZIER on a cracked pedestal - a big iron bowl brimming with flames,
// carved lava runes on the column, fallen stone chunks round its base.
const ST = S(0x5a3e34), ST2 = S(0x4a3028), IRON = S(0x2a2a30), FIRE = G(0xff6a2a), FIRE2 = G(0xffd86a), RUNE = G(0xff8a3a);
const B = bone('Prop', null, [0, 0, 0]);
put(B, box(5, 1.2, 5), ST2, [0, 0.6, 0]);
put(B, box(3, 7, 3), ST, [0, 4.7, 0]);
[[0, 3.4], [0, 5.6]].forEach(([x, y]) => put(B, box(1.6, 0.4, 0.2), RUNE, [x, y, -1.55]));
put(B, new T.CylinderGeometry(3.4, 1.8, 2.4, 10), IRON, [0, 9.4, 0]);
put(B, new T.CylinderGeometry(3.0, 3.0, 0.4, 10), FIRE, [0, 10.5, 0]);
for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; spike(B, [Math.cos(a) * 1.6, 10.6, Math.sin(a) * 1.6], [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], 3 + (k % 3), 0.8, k % 2 ? FIRE : FIRE2, 5); }
spike(B, [0, 10.6, 0], [0, 1, 0], 5.5, 1.1, FIRE2, 5);
[[3.4, -2.2], [-3.0, 2.6]].forEach(([x, z]) => put(B, box(1.6, 1.2, 1.4), ST2, [x, 0.6, z], [0.3, 0.5, 0.2]));
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Prop: [0, 0, 0] } }, { t: 1, b: { Prop: [0, 0, 0] } }] });
// ==== MODEL END
