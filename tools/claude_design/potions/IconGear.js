// META {"name":"IconGear","rarity":"Common","egg":"Meadow","anim":"None","accent":"#b8bec8","bg":"#1a1a24","cam":[0,1.6,-5],"look":[0,1.6,0]}
// ==== MODEL START
// THE SETTINGS GEAR icon - BLOCK-BUILT like the pets + potions (owner: "the icon looks cheap"): a chunky steel gear
// standing up facing the front (-Z): an octagon body (two blocks, one turned 45 deg), 8 square teeth round it, a
// darker raised hub ring and a dark hole through the middle. Rendered with icon_render.py for the HUD button.
const STEEL = S(0xe8ecf2), STEEL2 = S(0xc6ccd6), HUB = S(0x8c94a4), HOLE = P(0x1a1c22);
const C = [0, 1.6, 0];
put(root, box(1.9, 1.9, 0.5), STEEL, C);
put(root, box(1.9, 1.9, 0.46), STEEL, C, [0, 0, Math.PI / 4]); // (a hair thinner: no fighting faces)
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  put(root, box(0.5, 0.5, 0.5), STEEL2, [C[0] + Math.cos(a) * 1.22, C[1] + Math.sin(a) * 1.22, C[2]], [0, 0, a]);
}
put(root, box(1.0, 1.0, 0.66), HUB, C);
put(root, box(1.0, 1.0, 0.62), HUB, C, [0, 0, Math.PI / 4]);
put(root, box(0.46, 0.46, 0.72), HOLE, C);
// ==== MODEL END
