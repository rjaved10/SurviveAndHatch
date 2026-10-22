// META {"name":"Steam Vent","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff6a2a","bg":"#1a0e0a","cam":[-20,12,-24],"look":[0,4,0]}
// ==== MODEL START
// VOLCANO EDGE PROP: a cracked lava VENT - a low rocky crater ring, a pool of bubbling magma inside, glowing fissures
// running out across the ground, little rocks round it.
const R1 = S(0x2a1c18), R2 = S(0x3a2622), LAVA = G(0xff6a2a), LAVA2 = G(0xffb03a);
const B = bone('Prop', null, [0, 0, 0]);
for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; put(B, blob(1.8, 1.5 + (k % 3) * 0.4, 1.6, 0), k % 2 ? R1 : R2, [Math.cos(a) * 3.6, 1.0, Math.sin(a) * 3.6]); }
put(B, new T.CylinderGeometry(3.0, 3.0, 0.5, 14), LAVA, [0, 0.5, 0]);
[[-0.8, 0.8, 0.9], [1.0, -0.6, 0.7], [0.2, 0.2, 1.1]].forEach(([x, z, r]) => put(B, ball(r, 1), LAVA2, [x, 0.8, z]));
for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3, L = 4 + (k % 2) * 2; put(B, box(L, 0.15, 0.4), LAVA, [Math.cos(a) * (4.4 + L / 2), 0.08, Math.sin(a) * (4.4 + L / 2)], [0, -a, 0]); }
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Prop: [0, 0, 0] } }, { t: 1, b: { Prop: [0, 0, 0] } }] });
// ==== MODEL END
