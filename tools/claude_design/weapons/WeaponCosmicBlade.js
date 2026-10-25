// META {"name":"WeaponCosmicBlade","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,3.45,-9],"look":[0,3.45,0]}
// ==== MODEL START
// Cosmic Blade v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, 6.9 studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const NIGHT = S(0x24195a), NIGHT2 = S(0x150e38), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20), EDGE = G(0xff9af0), STAR = G(0xffffff), ORB = G(0x9a7aff), PLANET = G(0x6ae0ff), MOON = G(0xfff2b0);
// pommel: a little planet with a ring
put(root, box(0.4, 0.4, 0.4), PLANET, [0, 0.25, 0], DIA);
put(root, box(0.7, 0.06, 0.7), GOLD, [0, 0.25, 0], [0.3, 0, 0.3]);
put(root, box(0.3, 1.25, 0.3), NIGHT2, [0, 1.05, 0]);
[0.65, 0.95, 1.25].forEach((y) => put(root, box(0.34, 0.08, 0.34), GOLD, [0, y, 0]));
// THE GUARD: a gold star with planets on its arms
put(root, box(2.3, 0.3, 0.42), GOLD, [0, 1.85, 0]);
put(root, box(0.8, 0.8, 0.44), GOLD2, [0, 1.85, 0], [0, 0, Math.PI / 4]);
put(root, box(0.42, 0.42, 0.48), ORB, [0, 1.85, 0], [0, 0, Math.PI / 4]);
[-1, 1].forEach((sd) => {
  put(root, box(0.36, 0.36, 0.36), sd > 0 ? PLANET : MOON, [sd * 1.25, 1.85, 0], DIA);
  put(root, box(0.6, 0.05, 0.6), GOLD, [sd * 1.25, 1.85, 0], [0.4, 0, 0.3]);
});
// THE BLADE: a slice of night sky - pink glowing edges, a galaxy swirl of stars, a crescent-moon tip
put(root, box(0.9, 4.0, 0.22), NIGHT, [0, 4.05, 0]);
put(root, box(0.5, 3.6, 0.24), NIGHT2, [0, 4.0, 0]); // a darker core
[-1, 1].forEach((sd) => put(root, box(0.1, 4.0, 0.26), EDGE, [sd * 0.5, 4.05, 0]));
put(root, box(0.66, 0.42, 0.22), NIGHT, [0, 6.25, 0]);
[-1, 1].forEach((sd) => put(root, box(0.1, 0.42, 0.26), EDGE, [sd * 0.37, 6.25, 0]));
// the crescent moon at the tip
put(root, box(0.5, 0.18, 0.24), MOON, [0.06, 6.62, 0], [0, 0, 0.3]);
put(root, box(0.18, 0.4, 0.24), MOON, [-0.2, 6.78, 0]);
put(root, box(0.4, 0.16, 0.24), MOON, [0.0, 6.95, 0], [0, 0, -0.3]);
// stars: a swirl up the blade (bigger ones are 4-point diamonds)
[[0.15, 2.5, 0.08], [-0.2, 2.9, 0.12], [0.22, 3.4, 0.07], [-0.1, 3.8, 0.16], [0.2, 4.3, 0.08], [-0.22, 4.7, 0.1], [0.05, 5.1, 0.14], [0.2, 5.6, 0.07], [-0.15, 5.9, 0.09]].forEach(([x, y, s]) =>
  put(root, box(s, s, 0.26), STAR, [x, y, 0], s > 0.1 ? [0, 0, Math.PI / 4] : [0, 0, 0])); 
// ==== MODEL END
