// META {"name":"WeaponLavaSword","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,3.12,-9],"look":[0,3.12,0]}
// ==== MODEL START
// Lava Sword v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 6.25 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const OBS = S(0x24181a), OBS2 = S(0x3a2422), BRASS = S(0x8a4a1c), BRASS2 = S(0xb8682a), GRIP = S(0x1e1212), LAVA = G(0xff5a10), LAVA2 = G(0xffc04a), EMB = G(0xff2a0a);
// pommel: a magma gem in a brass claw
put(root, box(0.5, 0.36, 0.5), BRASS, [0, 0.18, 0]);
put(root, box(0.4, 0.4, 0.4), LAVA2, [0, 0.3, 0], DIA);
put(root, box(0.3, 1.2, 0.3), GRIP, [0, 1.0, 0]); // grip
[0.6, 0.85, 1.1, 1.35].forEach((y) => put(root, box(0.34, 0.07, 0.34), BRASS2, [0, y, 0]));
// THE GUARD: molten horns curling up off a brass bar, a lava gem in the middle, lava dripping from it
put(root, box(1.9, 0.34, 0.5), BRASS, [0, 1.8, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(0.34, 0.6, 0.4), BRASS2, [sd * 1.0, 2.05, 0], [0, 0, sd * 0.4]);
  put(root, box(0.26, 0.5, 0.3), LAVA, [sd * 1.2, 2.45, 0], [0, 0, sd * 0.7]); // horn tips, glowing
  put(root, box(0.1, 0.3, 0.1), LAVA, [sd * 0.6, 1.52, -0.1]); // drips
});
put(root, box(0.5, 0.5, 0.56), LAVA2, [0, 1.85, 0], [0, 0, Math.PI / 4]);
// THE BLADE: wide obsidian, jagged stepped edges, a branching lava vein up the middle, a flame-shaped point
put(root, box(0.9, 3.4, 0.22), OBS, [0, 3.75, 0]);
[[2.4, 0.55], [3.0, 0.6], [3.6, 0.58], [4.2, 0.55], [4.8, 0.5]].forEach(([y, x], i) =>
  [-1, 1].forEach((sd) => put(root, box(0.24, 0.32, 0.22), OBS2, [sd * x, y + (sd > 0 ? 0.15 : 0), 0], [0, 0, sd * 0.5]))); // the jagged edge teeth
put(root, box(0.68, 0.5, 0.22), OBS, [0, 5.65, 0]);
put(root, box(0.44, 0.35, 0.22), OBS, [0, 6.05, 0]);
put(root, box(0.2, 0.25, 0.22), LAVA2, [0, 6.32, 0]); // a glowing point
put(root, box(0.2, 3.9, 0.26), LAVA, [0, 4.0, 0]); // the main vein
[[2.7, 0.5], [3.5, -0.5], [4.3, 0.5], [5.0, -0.45]].forEach(([y, r]) => put(root, box(0.42, 0.07, 0.25), LAVA2, [r * 0.42, y, 0], [0, 0, r])); // branches
put(root, box(0.12, 0.12, 0.25), EMB, [0.25, 3.1, 0]);
put(root, box(0.12, 0.12, 0.25), EMB, [-0.22, 4.6, 0]);
// ==== MODEL END
