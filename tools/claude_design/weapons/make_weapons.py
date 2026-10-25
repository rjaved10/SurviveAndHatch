"""python make_weapons.py -> weapons/Weapon<Key>.js (one per Config.Weapons key)
BLOCK-BUILT weapons, v2 (owner: "make them 1000x cooler"): the same block style + stud bake as the pets / potions
(BLOCK_GUIDE.md), but every one a showpiece - layered heads, jagged stepped edges, trims, gems, glowing veins / runes
/ edges, themed details - and each tier clearly cooler than the last. Each stands UPRIGHT (+Y), bottom at y = 0, the
hand at y ~ 1 (Config Grip), its height = Config Size.Y; heads / blades spread along X (the swing plane), front -Z.
Glowing parts are G blocks -> Neon in the game (the weapon's Config Fx particles ride on top)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

HEAD = """// META {"name":"Weapon%(key)s","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[4,%(cy)s,-9],"look":[0,%(cy)s,0]}
// ==== MODEL START
// %(title)s v2 - BLOCK-BUILT weapon (tools/claude_design/weapons/make_weapons.py; owner: "make them 1000x cooler"):
// upright, bottom at y = 0, the hand at y ~ 1, %(h)s studs tall, the head along X.
// (a diamond = a box turned 45 deg on two axes)
const DIA = [Math.PI / 4, 0, Math.PI / 4];
"""

# a stepped bat (5 steps of taper) with a leather-wrapped handle: shared by the 3 bats
BAT = """const bat = (h, WOOD, WOOD2, WRAP, WRAP2, KNOB) => {
  put(root, box(0.56, 0.24, 0.56), KNOB, [0, 0.12, 0]); // knob
  put(root, box(0.44, 0.1, 0.44), WRAP2, [0, 0.29, 0]);
  put(root, box(0.32, 1.8, 0.32), WRAP, [0, 1.2, 0]); // wrapped handle
  for (let i = 0; i < 6; i++) put(root, box(0.35, 0.07, 0.35), WRAP2, [0, 0.45 + i * 0.28, 0], [0, i * 0.25, 0]); // spiral wrap
  const steps = [[0.38, 2.25], [0.46, 2.6], [0.54, 2.95], [0.62, 3.3]];
  steps.forEach(([w, y]) => put(root, box(w, 0.36, w), WOOD, [0, y, 0])); // the taper, in steps
  const bl = h - 3.45;
  put(root, box(0.7, bl, 0.7), WOOD, [0, 3.45 + bl / 2, 0]); // the barrel
  [-1, 1].forEach((sd) => [0.1, -0.15].forEach((dz) => put(root, box(0.03, bl * 0.8, 0.07), WOOD2, [sd * 0.36, 3.45 + bl / 2, dz]))); // grain
  put(root, box(0.66, 0.14, 0.66), WOOD2, [0, h - 0.07, 0]); // end cap
};
"""

W = {
    "Bat": ("Bat", 4.8, BAT + """const WOOD = S(0xdcaa6a), WOOD2 = S(0xb57c40), RED = S(0xd8322a), WHITE = S(0xf4efe4), GOLD = S(0xffc93a);
bat(4.8, WOOD, WOOD2, S(0x7a4a2a), S(0x4e2e18), S(0x3a2414));
// a slugger's barrel: a red + white stripe band, a gold star burned into the front, scuff marks
put(root, box(0.74, 0.16, 0.74), RED, [0, 3.7, 0]);
put(root, box(0.74, 0.1, 0.74), WHITE, [0, 3.85, 0]);
put(root, box(0.3, 0.3, 0.06), GOLD, [0, 4.25, -0.36], [0, 0, Math.PI / 4]);
put(root, box(0.42, 0.12, 0.06), GOLD, [0, 4.25, -0.37]);
put(root, box(0.12, 0.42, 0.06), GOLD, [0, 4.25, -0.37]);
[[0.2, 4.5], [-0.18, 3.98]].forEach(([x, y]) => put(root, box(0.16, 0.04, 0.04), WOOD2, [x, y, -0.37], [0, 0, 0.5]));"""),
    "NailBat": ("Nail Bat", 5.3, BAT + """const WOOD = S(0xa87c4e), WOOD2 = S(0x7e5630), WIRE = S(0x4a4e56), NAIL = S(0x9aa0a8), RUST = S(0xa0522d), TAPE = S(0x9a1a1a), BONE = S(0xece4d0), BLOOD = G(0xff3b2a);
bat(5.3, WOOD, WOOD2, TAPE, S(0x5e0e0e), S(0x2a1810));
// BARBED WIRE wrapped round the barrel (tilted rings) with barbs
[3.7, 4.2, 4.7].forEach((y, i) => {
  [0, 1, 2, 3].forEach((k) => {
    const a = (k / 4) * Math.PI * 2;
    put(root, box(0.74, 0.05, 0.05), WIRE, [Math.cos(a) * 0.37, y + Math.sin(a) * 0.08, Math.sin(a) * 0.37], [0, -a + Math.PI / 2, 0.15 * (i % 2 ? 1 : -1)]);
    put(root, box(0.04, 0.18, 0.04), WIRE, [Math.cos(a + 0.4) * 0.4, y, Math.sin(a + 0.4) * 0.4], [0.6, 0, 0.6]);
  });
});
// big rusty nails hammered in all round, bent at the tips
[3.55, 3.95, 4.45, 4.9].forEach((y, i) => [0, 1, 2, 3, 4].forEach((k) => {
  const a = (k / 5) * Math.PI * 2 + (i % 2) * 0.6;
  const d = [Math.cos(a), 0, Math.sin(a)];
  put(root, box(0.07, 0.07, 0.55), k % 2 ? RUST : NAIL, [d[0] * 0.5, y, d[2] * 0.5], [0, -a + Math.PI / 2, 0]);
  put(root, box(0.15, 0.15, 0.05), NAIL, [d[0] * 0.37, y, d[2] * 0.37], [0, -a + Math.PI / 2, 0]);
}));
// a little bone skull tied to the handle, glowing red eyes
put(root, box(0.36, 0.32, 0.3), BONE, [0, 2.0, -0.3]);
put(root, box(0.24, 0.12, 0.24), BONE, [0, 1.8, -0.3]);
[-1, 1].forEach((sd) => put(root, box(0.08, 0.08, 0.04), BLOOD, [sd * 0.08, 2.03, -0.46]));"""),
    "SteelBat": ("Steel Bat", 5.3, BAT + """const STEEL = S(0xc8d0dc), STEEL2 = S(0x9aa4b4), CHROME = S(0xe8eef6), BLUE = S(0x2f62e0), NAVY = S(0x1c2a5a), GLOW = G(0x6ab8ff), GLOW2 = G(0xd8f0ff);
bat(5.3, STEEL, STEEL2, NAVY, BLUE, S(0x2a3448));
// chrome bands + a glowing blue power band, a lightning decal up the barrel, a riveted cap
put(root, box(0.76, 0.14, 0.76), CHROME, [0, 3.6, 0]);
put(root, box(0.74, 0.12, 0.74), GLOW, [0, 3.78, 0]);
put(root, box(0.76, 0.14, 0.76), CHROME, [0, 3.96, 0]);
put(root, box(0.12, 0.45, 0.06), GLOW2, [0.06, 4.6, -0.37], [0, 0, -0.45]);
put(root, box(0.3, 0.1, 0.06), GLOW2, [0.0, 4.36, -0.37]);
put(root, box(0.12, 0.45, 0.06), GLOW2, [-0.06, 4.12, -0.37], [0, 0, -0.45]);
put(root, box(0.72, 0.22, 0.72), STEEL2, [0, 5.19, 0]);
[0, 1, 2, 3].forEach((k) => { const a = (k / 4) * Math.PI * 2 + 0.78; put(root, box(0.1, 0.1, 0.1), CHROME, [Math.cos(a) * 0.36, 5.19, Math.sin(a) * 0.36]); });"""),
    "IceHammer": ("Ice Hammer", 7.2, """const SHAFT = S(0x3e4e6e), SHAFT2 = S(0x2a3650), WRAP = S(0xe6f4ff), ICE = S(0x9fe0ff), ICE2 = S(0x6cc6f0), ICE3 = S(0xd4f4ff), SILVER = S(0xc8d4e4), CRY = G(0xbdf3ff), CORE = G(0x5ad8ff);
// pommel: a silver cap with an ice shard pointing down
put(root, box(0.56, 0.3, 0.56), SILVER, [0, 0.35, 0]);
put(root, slope(0.3, 0.3, 0.3), CRY, [0, 0.1, 0], [Math.PI, 0, 0]);
put(root, box(0.36, 5.1, 0.36), SHAFT, [0, 2.95, 0]); // shaft
[0.7, 1.0, 1.3, 1.6].forEach((y, i) => put(root, box(0.42, 0.12, 0.42), WRAP, [0, y, 0], [0, i * 0.3, 0])); // grip wrap
[2.6, 3.8].forEach((y) => put(root, box(0.44, 0.16, 0.44), SILVER, [0, y, 0])); // silver bands
// ice shards frozen onto the shaft
put(root, box(0.16, 0.5, 0.16), ICE3, [0.24, 3.3, 0], [0, 0, -0.5]);
put(root, box(0.14, 0.4, 0.14), ICE3, [-0.22, 4.4, 0.05], [0, 0, 0.5]);
put(root, box(0.62, 0.4, 0.62), SILVER, [0, 5.6, 0]); // collar
// THE HEAD: a huge block of glacier ice, layered, silver-banded, a glowing core gem, crystal spikes bursting out
put(root, box(3.4, 1.7, 1.5), ICE, [0, 6.35, 0]);
put(root, box(3.0, 1.9, 1.3), ICE2, [0, 6.35, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(0.6, 2.0, 1.8), ICE3, [sd * 1.85, 6.35, 0]); // the striking faces
  put(root, box(0.66, 0.2, 1.86), SILVER, [sd * 1.85, 7.3, 0]); // silver rims
  put(root, box(0.66, 0.2, 1.86), SILVER, [sd * 1.85, 5.4, 0]);
  put(root, box(0.2, 1.2, 1.1), CRY, [sd * 2.2, 6.35, 0]); // glowing face plates
  // crystal spikes: up, out and down from the ends
  put(root, box(0.3, 0.9, 0.3), CRY, [sd * 1.3, 7.55, 0], [0, 0, -sd * 0.35]);
  put(root, box(0.22, 0.6, 0.22), CRY, [sd * 0.7, 7.45, 0.3], [0.3, 0, -sd * 0.2]);
  put(root, box(0.22, 0.55, 0.22), CRY, [sd * 1.5, 5.25, 0.2], [0, 0, sd * 0.5]);
});
put(root, box(0.36, 1.1, 0.36), CRY, [0, 7.65, 0]); // the crown spike
put(root, box(0.8, 0.8, 0.3), SILVER, [0, 6.35, -0.72], [0, 0, Math.PI / 4]); // gem setting
put(root, box(0.5, 0.5, 0.36), CORE, [0, 6.35, -0.74], [0, 0, Math.PI / 4]); // the frost core
[-1, 1].forEach((sd) => put(root, box(0.9, 0.08, 0.06), CRY, [sd * 0.95, 6.35, -0.78], [0, 0, sd * 0.25])); // frost veins"""),
    "LavaSword": ("Lava Sword", 6.25, """const OBS = S(0x24181a), OBS2 = S(0x3a2422), BRASS = S(0x8a4a1c), BRASS2 = S(0xb8682a), GRIP = S(0x1e1212), LAVA = G(0xff5a10), LAVA2 = G(0xffc04a), EMB = G(0xff2a0a);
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
put(root, box(0.12, 0.12, 0.25), EMB, [-0.22, 4.6, 0]);"""),
    "StormAxe": ("Storm Axe", 6.6, """const HAFT = S(0x2e2a3a), HAFT2 = S(0x1e1a28), STEEL = S(0x5e6ca8), STEEL2 = S(0x3e4a80), GOLD = S(0xffcc4a), CLOUD = S(0x4a4e62), BOLT = G(0x9fd8ff), BOLT2 = G(0xffffff), ORB = G(0x6ab8ff);
put(root, box(0.5, 0.3, 0.5), GOLD, [0, 0.15, 0]);
put(root, box(0.3, 0.3, 0.3), ORB, [0, 0.36, 0], DIA);
put(root, box(0.34, 5.6, 0.34), HAFT, [0, 3.1, 0]); // haft
[0.7, 1.0, 1.3, 1.6].forEach((y, i) => put(root, box(0.38, 0.11, 0.38), S(0x2a3a7a), [0, y, 0], [0, i * 0.3, 0]));
// a lightning bolt spiralling up the haft
[2.2, 2.7, 3.2, 3.7, 4.2].forEach((y, i) => put(root, box(0.1, 0.4, 0.1), BOLT, [Math.cos(i * 1.6) * 0.2, y, Math.sin(i * 1.6) * 0.2], [0, 0, (i % 2 ? 0.5 : -0.5)]));
// THE HEAD: a DOUBLE axe - two broad steel blades shaped like crescents, gold trim, glowing lightning edges, a
// storm-cloud knot on top with a crackling orb
put(root, box(0.7, 1.6, 0.6), STEEL2, [0, 5.6, 0]); // socket
put(root, box(0.8, 0.2, 0.64), GOLD, [0, 6.42, 0]);
put(root, box(0.8, 0.2, 0.64), GOLD, [0, 4.78, 0]);
[-1, 1].forEach((sd) => {
  put(root, box(1.0, 1.4, 0.24), STEEL, [sd * 0.85, 5.6, 0]);
  put(root, box(0.5, 2.3, 0.24), STEEL, [sd * 1.35, 5.6, 0]);
  put(root, box(0.36, 0.5, 0.24), STEEL2, [sd * 1.45, 6.95, 0], [0, 0, -sd * 0.5]); // upper horn
  put(root, box(0.36, 0.5, 0.24), STEEL2, [sd * 1.45, 4.25, 0], [0, 0, sd * 0.5]); // lower horn
  put(root, box(0.14, 2.6, 0.3), BOLT, [sd * 1.66, 5.6, 0]); // glowing edges
  put(root, box(0.1, 1.6, 0.28), GOLD, [sd * 0.4, 5.6, 0]); // gold trim
  // a zig-zag bolt inlaid on each blade
  put(root, box(0.14, 0.5, 0.3), BOLT2, [sd * 1.0, 6.05, 0], [0, 0, 0.5]);
  put(root, box(0.32, 0.12, 0.3), BOLT2, [sd * 0.95, 5.76, 0]);
  put(root, box(0.14, 0.5, 0.3), BOLT2, [sd * 0.9, 5.47, 0], [0, 0, 0.5]);
});
// the storm-cloud knot + orb on top
[[0, 6.75, 0.6], [-0.3, 6.65, 0.44], [0.3, 6.65, 0.44]].forEach(([x, y, w]) => put(root, box(w, w * 0.7, w), CLOUD, [x, y, 0]));
put(root, box(0.42, 0.42, 0.42), ORB, [0, 7.05, 0], DIA);"""),
    "CosmicBlade": ("Cosmic Blade", 6.9, """const NIGHT = S(0x24195a), NIGHT2 = S(0x150e38), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20), EDGE = G(0xff9af0), STAR = G(0xffffff), ORB = G(0x9a7aff), PLANET = G(0x6ae0ff), MOON = G(0xfff2b0);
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
  put(root, box(s, s, 0.26), STAR, [x, y, 0], s > 0.1 ? [0, 0, Math.PI / 4] : [0, 0, 0])); """),
    "VoidScythe": ("Void Scythe", 8.0, """const STAFF = S(0x24142e), STAFF2 = S(0x140a1c), BLADE = S(0x2e2242), BLADE2 = S(0x1e1430), BONE = S(0xd8d0e0), CHAIN = S(0x4a4456), VOID = G(0xb070ff), VOID2 = G(0xe0b8ff), EYE = G(0xff3ac8);
put(root, slope(0.4, 0.5, 0.4), STAFF2, [0, 0.25, 0], [Math.PI, 0, 0]); // a spiked butt
put(root, box(0.34, 7.0, 0.34), STAFF, [0, 4.0, 0]); // the staff
[0.7, 1.0, 1.3].forEach((y) => put(root, box(0.38, 0.1, 0.38), STAFF2, [0, y, 0]));
// glowing void runes up the staff
[2.2, 3.2, 4.2, 5.2, 6.2].forEach((y, i) => put(root, box(0.2, 0.2, 0.38), i % 2 ? VOID : VOID2, [0, y, 0], [0, 0, Math.PI / 4]));
// a chain hanging from under the head
[6.9, 6.55, 6.2, 5.85].forEach((y, i) => put(root, box(0.16, 0.26, 0.06), CHAIN, [-0.3, y, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]));
// THE HEAD: a horned skull holding the blade, glowing eyes
put(root, box(0.8, 0.7, 0.7), BONE, [0, 7.55, 0]);
put(root, box(0.6, 0.25, 0.6), BONE, [0, 7.1, 0]); // jaw
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 0.14, 0.06), EYE, [sd * 0.18, 7.6, -0.36]);
  put(root, box(0.16, 0.5, 0.16), BONE, [sd * 0.38, 8.0, 0], [0, 0, -sd * 0.5]); // horns
});
put(root, box(0.3, 0.3, 0.3), VOID2, [0, 8.2, 0], DIA); // a void gem on its brow
// THE BLADE: a huge curved blade sweeping out to +X and down, layered, jagged teeth on the inner edge, a glowing
// void edge, and a smaller back blade
const segs = [[0.75, 7.6, 1.0, 0.8, 0.0], [1.6, 7.5, 0.95, 0.72, -0.15], [2.4, 7.25, 0.9, 0.64, -0.35], [3.05, 6.82, 0.82, 0.54, -0.6], [3.5, 6.25, 0.7, 0.44, -0.9], [3.7, 5.65, 0.5, 0.34, -1.2]];
segs.forEach(([x, y, w, h, r], i) => {
  put(root, box(w, h, 0.2), i % 2 ? BLADE2 : BLADE, [x, y, 0], [0, 0, r]);
  put(root, box(w, 0.12, 0.24), VOID, [x + Math.sin(r) * h * 0.45, y - Math.cos(r) * h * 0.45, 0], [0, 0, r]); // glowing edge
  if (i > 0) put(root, slope(0.2, 0.26, 0.24), BLADE2, [x + Math.sin(r) * h * 0.6, y - Math.cos(r) * h * 0.62, 0], [0, 0, r - Math.PI / 2]); // teeth
});
put(root, slope(0.2, 0.6, 0.4), VOID2, [3.75, 5.2, 0], [0, -Math.PI / 2, -1.5]); // the tip
// the back blade
put(root, box(0.7, 0.4, 0.2), BLADE, [-0.65, 7.5, 0], [0, 0, 0.3]);
put(root, box(0.6, 0.1, 0.24), VOID, [-0.7, 7.33, 0], [0, 0, 0.3]);"""),
}

for key, (title, h, body) in W.items():
    out = os.path.join(HERE, "Weapon%s.js" % key)
    open(out, "w", encoding="utf-8").write(HEAD % {"key": key, "title": title, "h": h, "cy": round(h / 2, 2)} + body + "\n// ==== MODEL END\n")
    print(out)
