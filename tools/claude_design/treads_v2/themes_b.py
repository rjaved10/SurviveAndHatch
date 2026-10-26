"""Treadmill levels 14-26, block-built (make_treads.py) - the showpieces. Same frame + hooks as themes_a.py. Over the
belt (|x| < 2.4, z > -4.4) everything stays above y 8.4; wings / arches / halos may reach x +-9.5 and y ~16."""

THEMES = {}

# 14 ROYAL: a king's treadmill - gold + purple velvet, jewels in gold bezels, a gold balustrade, a jewelled crown roof
THEMES[14] = ("Royal", "#ffc93a", "#1a0a2a", "[15,10,17]", r"""
const GOLD = S(0xf5c242), GOLD2 = S(0xc9952a), GOLD3 = S(0xffe08a), PUR = S(0x6a2fa8), PUR2 = S(0x4a1e7a), VELV = S(0x8a2a9c), MARB = S(0xeee8f4);
const DECK = PUR2, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = PUR, BODY2 = PUR2, CAP = GOLD,
  TRIM = GOLD2, BAR = GOLD, BAR2 = GOLD2, GRIP = VELV, TOW = GOLD, TOW2 = GOLD2, HOUS = PUR2, FRAME_M = GOLD;
const GEM = 0xff4fd8, GEM2 = 0x6ae0ff, STAR = 0xfff2a0;
H.podDeco = (sd) => {
  [-3.0, 0.6, 4.2].forEach((z, i) => { B(GOLD, sd * 3.98, sd * 4.05, 0.55, 1.15, z - 0.4, z + 0.4); GC(i === 1 ? GEM : GEM2, 0.08, 0.32, 0.32, [sd * 4.08, 0.85, z], [PI / 4, 0, 0]); });
  // a gold BALUSTRADE along the pod: turned balusters, a handrail, orb finials, a velvet swag
  for (let z = -1.6; z <= 5.2; z += 0.6) { B(GOLD2, sd * 3.6 - 0.1, sd * 3.6 + 0.1, 1.46, 2.5, z - 0.1, z + 0.1); B(GOLD3, sd * 3.6 - 0.15, sd * 3.6 + 0.15, 1.85, 2.05, z - 0.15, z + 0.15); }
  B(GOLD, sd * 3.6 - 0.2, sd * 3.6 + 0.2, 2.5, 2.7, -1.8, 5.4);
  [-1.8, 5.4].forEach((z) => { B(GOLD2, sd * 3.6 - 0.25, sd * 3.6 + 0.25, 1.46, 2.9, z - 0.25, z + 0.25); vball(sd * 3.6, 3.15, z, 0.26, GOLD3, GOLD, 5); });
  B(VELV, sd * 3.85, sd * 3.92, 2.1, 2.45, -1.5, 5.1);
};
H.towerTop = (sd, x, y, z) => {
  [-0.45, 0, 0.45].forEach((d) => B(GOLD3, sd * 3.95, sd * 4.01, 0.8, 7.2, -5.55 + d - 0.07, -5.55 + d + 0.07)); // fluting
  B(GOLD3, x - 0.7, x + 0.7, y, y + 0.25, z - 0.7, z + 0.7);
  GC(GEM, 0.42, 0.42, 0.42, [x, y + 0.6, z], DIA);
};
H.crest = () => {
  B(PUR, -3.8, 3.8, 8.0, 8.7, -6.7, -5.2);
  B(GOLD3, -3.9, 3.9, 8.7, 8.9, -6.75, -5.15);
  for (let x = -3.2; x <= 3.21; x += 0.8) GC(Math.round(x / 0.8) % 2 ? GEM2 : GEM, 0.22, 0.22, 0.08, [x, 8.35, -5.17], [0, 0, PI / 4]);
  crown(0, 8.9, -5.95, 2.8, GOLD, GOLD2, GEM, GEM2);
  GC(STAR, 0.5, 0.5, 0.5, [0, 11.3, -5.95], DIA);
};
H.back = () => SIDES.forEach((sd) => { B(GOLD2, sd * 3.0, sd * 4.0, 0, 0.4, 6.0, 7.0); B(VELV, sd * 3.1, sd * 3.9, 0.4, 1.0, 6.1, 6.9); B(GOLD, sd * 3.05, sd * 3.95, 1.0, 1.15, 6.05, 6.95); crown(sd * 3.5, 1.15, 6.5, 0.8, GOLD, GOLD2); });
H.fx = () => fx('body', [0, 11.0, -5.95], 'glitter', { color: 0xffe08a, color2: 0xff4fd8, rate: 8 });
""")

# 15 GALAXY: a deep-space machine - nebula panels with stars, a ringed planet on the console, moons, ion thrusters
THEMES[15] = ("Galaxy", "#58f0ff", "#0c0826", "[15,10,17]", r"""
const SP = S(0x23196e), SP2 = S(0x130d3a), SP3 = S(0x3c2aa0), NEB = S(0x5a2a9a), NEB2 = S(0x2a4fb0), PLAN = S(0xe0884a), PLAN2 = S(0xb85a2e),
  MOON = S(0xc8c4d8), MOON2 = S(0x9a96b0), STL = S(0x8a8aa8);
const DECK = SP2, DECK2 = SP2, ROLL = STL, ROLL2 = SP2, BASE = SP2, BODY = SP, BODY2 = SP2, CAP = SP3,
  TRIM = SP2, BAR = STL, BAR2 = SP2, GRIP = SP2, TOW = SP, TOW2 = SP2, HOUS = SP2, FRAME_M = SP3;
const CY = 0x58f0ff, MG = 0xff4ad8, SY = 0xfff2a0, VI = 0xa66aff;
H.podDeco = (sd) => {
  [[-3.6, -1.0, NEB], [-0.6, 2.4, NEB2], [2.8, 5.2, NEB]].forEach(([z0, z1, m]) => B(m, sd * 3.98, sd * 4.04, 0.45, 1.15, z0, z1)); // nebula panels
  [[-3.0, 0.9], [-1.6, 0.6], [0.2, 1.0], [1.5, 0.6], [3.4, 0.85], [4.6, 0.55]].forEach(([z, y], i) => star4x(i % 2 ? CY : SY, sd * 4.08, y, z, 0.18));
  GB(CY, sd * 2.46, sd * 4.04, 1.46, 1.52, -4.45, -4.35);
  shard(VI, sd * 3.4, 1.46, 4.6, 1.1, 0.42, sd * -0.2); shard(VI, sd * 3.1, 1.46, 5.0, 0.7, 0.3, sd * 0.3); // violet crystals
};
H.towerTop = (sd, x, y, z) => {
  GB(CY, sd * 2.7, sd * 3.8, 6.9, 7.0, -4.42, -4.34);
  B(SP3, x - 0.5, x + 0.5, y, y + 0.2, z - 0.5, z + 0.5);
  vball(x, y + 0.75, z, 0.5, MOON, MOON2, 5); // a little moon
};
H.crest = () => { // a ringed planet riding on the console
  B(SP3, -1.4, 1.4, 8.0, 8.4, -6.5, -5.4);
  vball(0, 9.9, -5.95, 1.3, PLAN, PLAN2, 9);
  C(MOON, 4.2, 0.12, 2.6, [0, 9.9, -5.95], [0, 0, 0.3]);
  ringXY(0, 9.9, -5.95, 2.1, 14, 0.12, 0.12, MG, true);
  ringXY(0, 9.9, -5.95, 2.6, 18, 0.1, 0.1, CY, true);
};
H.back = () => SIDES.forEach((sd) => { // twin ion THRUSTERS out the back
  const x = sd * 3.45;
  B(SP2, x - 0.6, x + 0.6, 0, 0.5, 6.0, 7.0); B(STL, x - 0.5, x + 0.5, 0.5, 1.5, 6.0, 6.9);
  ringXY(x, 1.0, 6.95, 0.42, 8, 0.14, 0.12, SP3, false);
  GC(CY, 0.5, 0.5, 0.1, [x, 1.0, 6.98], [0, 0, PI / 4]);
});
H.fx = () => { fx('body', [0, 9.9, -5.95], 'stars', { color: 0xfff2a0, color2: 0x58f0ff, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 3.45, 1.0, 7.2], 'sparks', { color: 0x58f0ff, color2: 0xffffff, rate: 6 })); };
""")

# 16 LEGEND: gold + pearl + royal blue - diamond studs, HUGE layered angel wings, a crowned arch with a diamond keystone
THEMES[16] = ("Legend", "#ffd34a", "#1a1430", "[17,11,19]", r"""
const GOLD = S(0xf5c242), GOLD2 = S(0xc9952a), GOLD3 = S(0xffe08a), PEARL = S(0xf1eadb), PEARL2 = S(0xd9d2c4), RBLU = S(0x2a4ab8), RBLU2 = S(0x1c3080), WHT = S(0xffffff);
const DECK = RBLU2, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = GOLD, BODY2 = GOLD2, CAP = PEARL,
  TRIM = RBLU, BAR = GOLD3, BAR2 = GOLD2, GRIP = RBLU, TOW = PEARL, TOW2 = GOLD2, HOUS = RBLU2, FRAME_M = GOLD;
const DIA_G = 0xc8f4ff, GG = 0xffe27a;
H.podDeco = (sd) => {
  B(RBLU, sd * 3.98, sd * 4.04, 0.55, 1.1, -4.2, 5.4);
  for (let z = -3.6; z < 5.3; z += 1.2) GC(DIA_G, 0.1, 0.3, 0.3, [sd * 4.08, 0.82, z], [PI / 4, 0, 0]); // diamond studs
  B(GOLD3, sd * 3.0, sd * 3.6, 1.46, 1.7, -4.2, 5.4);
};
H.towerTop = (sd, x, y, z) => {
  B(GOLD, sd * 3.92, sd * 4.0, 0.5, 7.4, -6.0, -5.1);
  B(GOLD3, x - 0.7, x + 0.7, y, y + 0.3, z - 0.7, z + 0.7);
  GC(DIA_G, 0.5, 0.5, 0.5, [x, y + 0.7, z], DIA);
  wing(sd, sd * 3.95, 5.4, -5.7, 6.2, 7, PEARL, WHT, GG, 0.14); // HUGE angel wings: pearl primaries, white secondaries
  wing(sd, sd * 3.95, 5.0, -5.2, 3.6, 5, GOLD3, GOLD, null, 0.2); // gold coverts in front
};
H.crest = () => {
  B(RBLU, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3); B(GOLD3, -3.7, 3.7, 8.5, 8.7, -6.65, -5.25);
  crown(0, 8.7, -5.95, 2.2, GOLD, GOLD2, DIA_G, GG);
};
H.big = () => { // a crowned golden ARCH over the back of the belt, a diamond keystone
  pylons(PEARL, GOLD2, GOLD, 8.8);
  ringXY(0, 8.8, 4.5, 4.1, 9, 0.6, 1.0, GOLD, false, -PI / 2, PI / 2);
  GC(DIA_G, 0.9, 0.9, 0.9, [0, 12.95, 4.5], DIA);
  crown(0, 13.5, 4.5, 1.6, GOLD, GOLD2, GG, DIA_G);
};
H.back = () => SIDES.forEach((sd) => { B(GOLD2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); B(PEARL, sd * 3.1, sd * 3.9, 0.5, 1.1, 6.1, 6.9); });
H.fx = () => { fx('body', [0, 12.95, 4.5], 'glitter', { color: 0xffe27a, color2: 0xffffff, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 8.0, 9.5, -5.7], 'stars', { color: 0xffe27a, color2: 0xffffff, rate: 5 })); };
""")

# 17 INFERNO: obsidian split by lava seams, obsidian spikes, a horned DEMON SKULL glaring over the console, a jagged arch
THEMES[17] = ("Inferno", "#ff6a1a", "#1a0806", "[17,11,19]", r"""
const OBS = S(0x1d171f), OBS2 = S(0x2e2430), OBS3 = S(0x4a3640), ROCK = S(0x3a2622), MAGMA = S(0x7a200e), BONE = S(0xd8ccb4), BONE2 = S(0xa89a80), HORN = S(0x5a4038);
const DECK = OBS, DECK2 = ROCK, ROLL = OBS3, ROLL2 = OBS, BASE = ROCK, BODY = OBS, BODY2 = OBS2, CAP = OBS2,
  TRIM = MAGMA, BAR = OBS3, BAR2 = OBS, GRIP = OBS, TOW = OBS, TOW2 = ROCK, HOUS = OBS, FRAME_M = OBS3;
const LAVA = 0xff6a1a, LAVA2 = 0xffc23a, EYE = 0xff2a1a;
const zig = (sd, y0, z0, z1) => { let y = y0; for (let z = z0; z < z1; z += 0.6) { const ny = y0 + ((Math.round((z - z0) / 0.6)) % 2 ? 0.3 : 0); GC(LAVA, 0.07, 0.12, 0.7, [sd * 4.06, ny, z + 0.3], [ny > y ? -0.45 : 0.45, 0, 0]); y = ny; } };
H.podDeco = (sd) => {
  zig(sd, 0.7, -4.1, 5.2);
  for (let i = 0; i < 6; i++) { const z = -3.6 + i * 1.7; sshard(OBS2, sd * 3.6, 1.46, z, 1.0 + (i % 2) * 0.5, 0.36, -sd * 0.45); } // spikes leaning out
};
H.towerTop = (sd, x, y, z) => {
  GB(LAVA, sd * 3.96, sd * 4.02, 1.0, 6.8, -5.6, -5.5); GB(LAVA, sd * 3.96, sd * 4.02, 3.8, 3.9, -6.3, -4.8);
  B(OBS2, x - 0.6, x + 0.6, y, y + 0.3, z - 0.6, z + 0.6);
  sshard(OBS3, x, y + 0.3, z, 1.6, 0.4, -sd * 0.3);
};
H.crest = () => { // a horned DEMON SKULL over the console: brow, slit eyes, nose hole, fanged jaw spilling lava, ram horns
  const z0 = -6.6, z1 = -5.0;
  B(BONE, -2.0, 2.0, 8.0, 11.0, z0, z1 - 0.2);         // cranium
  B(BONE, -1.7, 1.7, 11.0, 11.6, z0 + 0.2, z1 - 0.4);
  B(BONE2, -2.1, 2.1, 9.9, 10.4, z1 - 0.3, z1);         // heavy brow
  [-1, 1].forEach((sd) => { B(OBS, sd * 1.05 - 0.5, sd * 1.05 + 0.5, 9.1, 9.85, z1 - 0.3, z1 - 0.15); GB(EYE, sd * 1.05 - 0.4, sd * 1.05 + 0.4, 9.3, 9.55, z1 - 0.18, z1 - 0.1); });
  B(OBS, -0.25, 0.25, 8.6, 9.0, z1 - 0.3, z1 - 0.15);
  B(BONE2, -1.5, 1.5, 8.0, 8.3, z1 - 0.4, z1 + 0.1);   // jaw
  for (let k = -3; k <= 3; k++) put(root, slope(0.22, 0.45, 0.14), BONE, [k * 0.42, 8.15, z1 + 0.12], [PI / 2, 0, 0]); // fangs
  GB(LAVA2, -1.2, 1.2, 8.3, 8.55, z1 - 0.3, z1 - 0.1);
  SIDES.forEach((sd) => { // ram horns curling out
    [[2.0, 10.6, 0.0], [2.7, 11.3, 0.5], [3.4, 11.6, 1.1], [4.0, 11.2, 1.9], [4.2, 10.4, 2.6]].forEach(([x, y, r], i) => C(i % 2 ? HORN : OBS3, 0.8 - i * 0.08, 0.6 - i * 0.05, 0.7 - i * 0.06, [sd * x, y, -5.8], [0, 0, -sd * r]));
    ringXY(sd * 4.2, 10.0, -5.8, 0.4, 6, 0.12, 0.12, LAVA2, true);
  });
};
H.big = () => { // a jagged obsidian arch over the back, lava seams down it
  SIDES.forEach((sd) => { B(ROCK, sd * 3.7 - 0.85, sd * 3.7 + 0.85, 0, 0.5, 3.7, 5.3); [[0.5, 3.0, 0.6], [3.0, 5.6, 0.5], [5.6, 8.8, 0.55]].forEach(([y0, y1, w], i) => B(i % 2 ? OBS2 : OBS, sd * 3.7 - w, sd * 3.7 + w, y0, y1, 4.5 - w, 4.5 + w, [0, 0.1 * sd * (i - 1), 0])); GB(LAVA, sd * 3.7 - 0.06, sd * 3.7 + 0.06, 0.6, 8.6, 3.88, 3.94); });
  B(OBS, -4.4, 4.4, 8.8, 9.6, 3.95, 5.05);
  for (let k = -3; k <= 3; k++) sshard(k % 2 ? OBS2 : OBS3, k * 1.25, 9.6, 4.5, 0.8 + (3 - Math.abs(k)) * 0.35, 0.45, k * 0.12);
  GB(LAVA, -4.3, 4.3, 8.85, 8.95, 3.9, 3.96);
};
H.back = () => SIDES.forEach((sd) => { B(ROCK, sd * 3.0, sd * 4.1, 0, 0.6, 6.0, 7.0); GB(LAVA, sd * 3.2, sd * 3.9, 0.6, 0.66, 6.2, 6.8); sshard(OBS2, sd * 3.5, 0.66, 6.5, 1.2, 0.4, -sd * 0.3); });
H.fx = () => { fx('body', [0, 8.4, -4.9], 'flame', { color: 0xff6a1a, color2: 0xffc23a, rate: 10 }); fx('body', [0, 10.2, 4.5], 'embers', { color: 0xff6a1a, color2: 0xffc23a, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 4.2, 10.0, -5.8], 'embers', { color: 0xff6a1a, color2: 0xffc23a, rate: 6 })); };
""")

# 18 OCEAN KING: a sea-king's chariot - wave crests, pearls + starfish, glowing coral, webbed fins, a golden TRIDENT
THEMES[18] = ("Ocean King", "#5ff8ff", "#04223a", "[17,11,19]", r"""
const SEA = S(0x0f3a6a), SEA2 = S(0x0a2748), TEAL = S(0x1a8a9a), TEAL2 = S(0x2ab8c0), FOAM = S(0xe6f6f8), GOLD = S(0xf5c242), GOLD2 = S(0xc9952a),
  PEARL = S(0xf4f0ea), STARF = S(0xff8a3a), CORAL = S(0xff5a8a), CORAL2 = S(0xff9a4a);
const DECK = SEA2, DECK2 = SEA2, ROLL = GOLD, ROLL2 = SEA2, BASE = SEA2, BODY = SEA, BODY2 = SEA2, CAP = TEAL,
  TRIM = GOLD2, BAR = GOLD, BAR2 = SEA2, GRIP = TEAL, TOW = SEA, TOW2 = SEA2, HOUS = SEA2, FRAME_M = GOLD;
const AQ = 0x5ff8ff, CP = 0xff6ab0, CO = 0xffa24a;
const coral = (x, y, z, s) => { B(CORAL, x - 0.1 * s, x + 0.1 * s, y, y + 1.0 * s, z - 0.1 * s, z + 0.1 * s); C(CORAL2, 0.16 * s, 0.7 * s, 0.16 * s, [x - 0.25 * s, y + 0.75 * s, z], [0, 0, 0.6]); C(CORAL, 0.16 * s, 0.6 * s, 0.16 * s, [x + 0.25 * s, y + 0.9 * s, z], [0, 0, -0.6]); GC(CP, 0.22 * s, 0.22 * s, 0.22 * s, [x, y + 1.1 * s, z], DIA); GC(CO, 0.18 * s, 0.18 * s, 0.18 * s, [x - 0.5 * s, y + 1.05 * s, z], DIA); GC(CP, 0.18 * s, 0.18 * s, 0.18 * s, [x + 0.48 * s, y + 1.18 * s, z], DIA); };
H.podDeco = (sd) => {
  for (let i = 0; i < 6; i++) { const z = -3.8 + i * 1.6; put(root, slope(0.5, 0.6, 1.0), TEAL2, [sd * 3.6, 1.76, z]); C(FOAM, 0.52, 0.16, 0.3, [sd * 3.6, 2.0, z + 0.4]); } // curling wave crests
  for (let z = -3.9; z < 5.3; z += 0.5) C(PEARL, 0.1, 0.16, 0.16, [sd * 4.06, 0.55 + Math.abs(Math.sin(z)) * 0.3, z], DIA); // a pearl string
  [[-1.0, 0.9], [3.0, 0.8]].forEach(([z, y]) => { for (let k = 0; k < 5; k++) C(STARF, 0.08, 0.36, 0.12, [sd * 4.07, y + Math.cos(k * 1.257) * 0.17, z + Math.sin(k * 1.257) * 0.17], [k * 1.257, 0, 0]); });
  coral(sd * 3.3, 1.46, 0.4, 0.9);
};
H.towerTop = (sd, x, y, z) => {
  B(GOLD2, x - 0.55, x + 0.55, y, y + 0.25, z - 0.55, z + 0.55); coral(x, y + 0.25, z, 0.8);
  // great webbed FINS: gold ribs with teal webbing
  for (let i = 0; i < 5; i++) { const a = 0.2 + i * 0.28, L = 4.4 - i * 0.3, ca = Math.cos(a), sa = Math.sin(a); C(GOLD, L, 0.22, 0.24, [sd * 3.95 + sd * ca * L / 2, 5.4 + sa * L / 2, -5.55], [0, 0, sd * a]); if (i < 4) { const a2 = a + 0.14, L2 = L - 0.6; C(TEAL2, L2, 0.5, 0.1, [sd * 3.95 + sd * Math.cos(a2) * L2 / 2, 5.4 + Math.sin(a2) * L2 / 2, -5.6], [0, 0, sd * a2]); } }
};
H.crest = () => { // the king's golden TRIDENT towering behind the console + a cresting wave
  B(GOLD2, -0.22, 0.22, 7.4, 14.0, -6.6, -6.2);
  B(GOLD, -1.6, 1.6, 13.6, 14.0, -6.6, -6.2);
  [-1.4, 0, 1.4].forEach((x, i) => { B(GOLD, x - 0.2, x + 0.2, 14.0, i === 1 ? 15.6 : 15.0, -6.6, -6.2); put(root, slope(0.5, 0.7, 0.4), GOLD, [x, (i === 1 ? 15.6 : 15.0) + 0.35, -6.4], [-PI / 2, 0, 0]); });
  GC(AQ, 0.5, 0.5, 0.5, [0, 13.2, -6.4], DIA);
  B(TEAL, -3.6, 3.6, 8.0, 8.6, -6.2, -5.2); put(root, slope(7.2, 0.9, 1.0), TEAL2, [0, 9.05, -5.7]); B(FOAM, -3.6, 3.6, 9.5, 9.7, -5.6, -5.2);
};
H.back = () => SIDES.forEach((sd) => { B(SEA2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); B(PEARL, sd * 3.3, sd * 3.7, 0.5, 0.9, 6.3, 6.7); coral(sd * 3.5, 0.5, 6.2, 1.1); });
H.fx = () => { fx('body', [0, 13.2, -6.4], 'bubbles', { color: 0x5ff8ff, color2: 0xffffff, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 3.5, 1.8, 6.2], 'bubbles', { color: 0x5ff8ff, color2: 0xffffff, rate: 5 })); };
""")

# 19 CELESTIAL: a marble temple on clouds - gold trim, fluted columns, a golden SUNBURST, the HEAVEN GATE over the back
THEMES[19] = ("Celestial", "#ffe27a", "#3a5a8a", "[17,11,19]", r"""
const MAR = S(0xe9e5f0), MAR2 = S(0xcdc8dc), MAR3 = S(0xb4aec8), GOLD = S(0xf5c242), GOLD2 = S(0xc9952a), CLOUD = S(0xffffff), CLOUD2 = S(0xe4ecfa), SKY = S(0x8ac8ff);
const DECK = MAR3, DECK2 = MAR2, ROLL = GOLD, ROLL2 = MAR3, BASE = MAR2, BODY = MAR, BODY2 = MAR2, CAP = GOLD,
  TRIM = GOLD2, BAR = GOLD, BAR2 = MAR2, GRIP = MAR2, TOW = MAR, TOW2 = MAR2, HOUS = S(0x7a8ab8), FRAME_M = GOLD;
const SUN = 0xffe27a, SUN2 = 0xfff8d0, SKYG = 0x8ad8ff;
const cloud = (x, y, z, s) => { B(CLOUD2, x - 0.9 * s, x + 0.9 * s, y, y + 0.5 * s, z - 0.6 * s, z + 0.6 * s); B(CLOUD, x - 0.6 * s, x + 0.5 * s, y + 0.4 * s, y + 0.9 * s, z - 0.45 * s, z + 0.45 * s); B(CLOUD, x + 0.2 * s, x + 0.8 * s, y + 0.3 * s, y + 0.7 * s, z - 0.4 * s, z + 0.4 * s); B(CLOUD, x - 0.3 * s, x + 0.2 * s, y + 0.8 * s, y + 1.15 * s, z - 0.3 * s, z + 0.3 * s); };
H.podDeco = (sd) => {
  B(GOLD, sd * 3.98, sd * 4.04, 0.4, 0.5, -4.2, 5.4); GB(SKYG, sd * 4.02, sd * 4.08, 0.85, 0.95, -4.0, 5.2);
  [-3.6, -0.2, 3.2].forEach((z, i) => cloud(sd * 4.5, 0, z, 1.1 + (i % 2) * 0.3)); // a bank of clouds round the base
};
H.towerTop = (sd, x, y, z) => {
  [-0.45, 0, 0.45].forEach((d) => B(MAR2, sd * 3.95, sd * 4.01, 0.8, 7.2, -5.55 + d - 0.08, -5.55 + d + 0.08)); // fluted
  B(GOLD, x - 0.8, x + 0.8, y, y + 0.35, z - 0.8, z + 0.8); B(GOLD2, x - 0.6, x + 0.6, y + 0.35, y + 0.5, z - 0.6, z + 0.6);
  cloud(x, y + 0.5, z, 0.8);
};
H.crest = () => { // a golden SUNBURST with a glowing sun + halo, behind the console
  B(MAR, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3); B(GOLD, -3.7, 3.7, 8.5, 8.7, -6.65, -5.25);
  for (let i = 0; i < 16; i++) { const a = -PI / 2 + i / 15 * PI, L = i % 2 ? 2.2 : 3.2; C(i % 2 ? GOLD2 : GOLD, 0.34, L, 0.2, [Math.sin(a) * (1.4 + L / 2), 10.0 + Math.cos(a) * (1.4 + L / 2), -6.4], [0, 0, -a]); }
  vball(0, 10.0, -6.0, 1.2, GOLD, GOLD2, 7);
  GC(SUN, 1.3, 1.3, 0.3, [0, 10.0, -4.95], [0, 0, PI / 4]); GC(SUN2, 0.7, 0.7, 0.32, [0, 10.0, -4.85], [0, 0, PI / 4]);
  ringXY(0, 10.0, -6.2, 1.9, 14, 0.18, 0.18, SUN, true);
};
H.big = () => { // the HEAVEN GATE: marble pillars, a gold arch, a halo + clouds
  SIDES.forEach((sd) => { B(MAR2, sd * 3.7 - 0.85, sd * 3.7 + 0.85, 0, 0.5, 3.7, 5.3); B(MAR, sd * 3.7 - 0.6, sd * 3.7 + 0.6, 0.5, 9.0, 3.9, 5.1); [-0.3, 0.3].forEach((d) => B(MAR2, sd * 3.7 + d - 0.07, sd * 3.7 + d + 0.07, 0.6, 8.8, 3.86, 3.92)); B(GOLD, sd * 3.7 - 0.75, sd * 3.7 + 0.75, 8.6, 9.0, 3.8, 5.2); cloud(sd * 3.7, 0, 3.4, 1.0); });
  ringXY(0, 9.0, 4.5, 3.75, 11, 0.55, 0.9, GOLD, false, -PI / 2, PI / 2);
  ringXY(0, 13.6, 4.5, 1.0, 12, 0.2, 0.2, SUN, true);
  cloud(0, 12.4, 4.5, 1.2);
};
H.back = () => SIDES.forEach((sd) => cloud(sd * 3.5, 0, 6.5, 1.2));
H.fx = () => { fx('body', [0, 10.0, -4.8], 'glitter', { color: 0xffe27a, color2: 0xffffff, rate: 8 }); fx('body', [0, 13.6, 4.5], 'stars', { color: 0xfff8d0, color2: 0x8ad8ff, rate: 6 }); };
""")

# 20 VOID: torn out of the void - violet rifts, dark crystal shards, a colossal PORTAL ring over the back of the belt
THEMES[20] = ("Void", "#b05aff", "#07040e", "[18,11,20]", r"""
const VD = S(0x110b1a), VD2 = S(0x1f1430), VD3 = S(0x34204f), CRY = S(0x3c1f6e), CRY2 = S(0x5a2fa0), STEEL = S(0x3a3448);
const DECK = VD, DECK2 = VD2, ROLL = STEEL, ROLL2 = VD, BASE = VD2, BODY = VD, BODY2 = VD2, CAP = VD3,
  TRIM = VD2, BAR = STEEL, BAR2 = VD, GRIP = VD, TOW = VD, TOW2 = VD2, HOUS = VD, FRAME_M = VD3;
const VI = 0xb05aff, PK = 0xff4ad8, IN = 0x5a3aff, WH = 0xe6d4ff;
const rift = (sd, y, z0, z1) => { for (let z = z0, k = 0; z < z1; z += 0.5, k++) GC(k % 2 ? VI : PK, 0.07, 0.1, 0.62, [sd * 4.06, y + (k % 3) * 0.12, z + 0.25], [(k % 2 ? 0.4 : -0.4), 0, 0]); };
H.podDeco = (sd) => {
  rift(sd, 0.6, -4.0, 5.2);
  [[-3.0, 1.4], [0.0, 1.0], [2.6, 1.6]].forEach(([z, h], i) => { sshard(i % 2 ? CRY2 : CRY, sd * 3.4, 1.46, z, h, 0.5, -sd * 0.35); GC(VI, 0.18, 0.18, 0.18, [sd * (3.4 + Math.sin(sd * 0.35) * h), 1.46 + Math.cos(0.35) * h + 0.35, z], DIA); });
};
H.towerTop = (sd, x, y, z) => {
  GB(VI, sd * 3.96, sd * 4.02, 1.0, 7.0, -5.0, -4.9);
  B(VD3, x - 0.55, x + 0.55, y, y + 0.25, z - 0.55, z + 0.55);
  sshard(CRY2, x, y + 0.25, z, 1.8, 0.5, 0);
  [[1.0, 1.6], [-0.4, 2.6]].forEach(([dx, dy], i) => GC(i ? PK : VI, 0.36, 0.36, 0.36, [x + sd * dx, y + dy, z], DIA)); // floating shards
};
H.crest = () => {
  B(VD2, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3); GB(VI, -3.4, 3.4, 8.2, 8.3, -5.33, -5.27);
  [-1.6, 0, 1.6].forEach((x, i) => sshard(i === 1 ? CRY2 : CRY, x, 8.5, -5.95, i === 1 ? 2.2 : 1.4, 0.55, -x * 0.12));
  GC(PK, 0.4, 0.4, 0.4, [0, 11.4, -5.95], DIA);
};
H.big = () => { // the PORTAL: a black ring over the back (only its top half crosses the belt, high up), energy rings inside
  const cx = 0, cy = 6.2, z = 4.5, a0 = -0.62 * PI, a1 = 0.62 * PI;
  ringXY(cx, cy, z, 4.6, 16, 0.9, 1.2, VD3, false, a0, a1);
  ringXY(cx, cy, z, 4.0, 14, 0.22, 0.4, VI, true, a0, a1);
  ringXY(cx, cy, z, 3.65, 12, 0.16, 0.3, PK, true, -0.5 * PI, 0.5 * PI);
  ringXY(cx, cy, z, 5.15, 16, 0.14, 0.3, IN, true, a0, a1);
  SIDES.forEach((sd) => { // the ring dives into the pods
    const x = sd * 4.3; B(VD3, x - 0.55, x + 0.55, 0, 4.6, z - 0.6, z + 0.6); GB(VI, x - sd * 0.58, x - sd * 0.52, 0.6, 4.4, z - 0.15, z + 0.15);
    [[1.6, 12.0], [2.6, 10.6], [-0.6, 13.2]].forEach(([dx, y], i) => GC(i % 2 ? IN : WH, 0.4, 0.4, 0.4, [sd * (4.6 + dx), y, z + i * 0.3], DIA));
  });
};
H.back = () => SIDES.forEach((sd) => { B(VD2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); sshard(CRY, sd * 3.5, 0.5, 6.5, 1.3, 0.5, -sd * 0.25); });
H.fx = () => { fx('body', [0, 11.0, 4.5], 'souls', { color: 0xb05aff, color2: 0x5a3aff, rate: 8 }); fx('body', [0, 6.2, 4.5], 'aura', { color: 0xb05aff, color2: 0x3a0a6a, rate: 3 }); fx('body', [0, 11.4, -5.95], 'glitter', { color: 0xe6d4ff, color2: 0xff4ad8, rate: 8 }); };
""")

# 21 MYTHIC: living prism crystal - lavender + gold, six-band RAINBOWS, glowing crystal clusters, prism wings, a rainbow arch
THEMES[21] = ("Mythic", "#ff6ae0", "#1a1430", "[18,11,20]", r"""
const CRY = S(0xd3d8ff), CRY2 = S(0xa9b1f0), CRY3 = S(0x7d7fd8), GOLD = S(0xffc93a), GOLD2 = S(0xd9961a);
const RB = [S(0xff4a5a), S(0xff9a3a), S(0xffe23a), S(0x5ae05a), S(0x4aa8ff), S(0xa45aff)];
const DECK = CRY3, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = CRY, BODY2 = CRY2, CAP = GOLD,
  TRIM = CRY3, BAR = GOLD, BAR2 = GOLD2, GRIP = CRY2, TOW = CRY, TOW2 = CRY2, HOUS = CRY3, FRAME_M = GOLD;
const PK = 0xff6ae0, CY = 0x6af0ff, WH = 0xfff6ff;
const cluster = (x, y, z, s) => { sshard(CRY, x, y, z, 1.3 * s, 0.46 * s); sshard(CRY2, x - 0.32 * s, y, z + 0.2 * s, 0.85 * s, 0.32 * s, 0.35); sshard(CRY, x + 0.32 * s, y, z - 0.15 * s, 0.75 * s, 0.3 * s, -0.35); GC(PK, 0.3 * s, 0.3 * s, 0.3 * s, [x, y + 1.42 * s, z], DIA); GC(CY, 0.22 * s, 0.22 * s, 0.22 * s, [x - 0.62 * s, y + 0.9 * s, z + 0.2 * s], DIA); };
H.podDeco = (sd) => {
  RB.forEach((m, i) => B(m, sd * 3.98, sd * 4.05, 1.14 - i * 0.12, 1.24 - i * 0.12, -4.2, 5.4)); // a six-band rainbow down the pod
  cluster(sd * 3.3, 1.46, -1.2, 0.9); cluster(sd * 3.3, 1.46, 2.6, 1.1);
};
H.towerTop = (sd, x, y, z) => {
  B(GOLD, x - 0.6, x + 0.6, y, y + 0.25, z - 0.6, z + 0.6); cluster(x, y + 0.25, z, 1.0);
  // CRYSTAL WINGS: five long prism shards fanning out, each tipped with glow
  for (let i = 0; i < 5; i++) { const a = 0.2 + i * 0.26, L = 5.0 - i * 0.45, ca = Math.cos(a), sa = Math.sin(a); C(i % 2 ? CRY2 : CRY, L, 0.5, 0.5, [sd * 3.95 + sd * ca * L / 2, 5.6 + sa * L / 2, -5.55], [0, 0, sd * a]); C(RB[i], L * 0.9, 0.12, 0.52, [sd * 3.95 + sd * ca * L * 0.45, 5.6 + sa * L * 0.45 + 0.22, -5.55], [0, 0, sd * a]); GC(i % 2 ? CY : PK, 0.45, 0.45, 0.45, [sd * 3.95 + sd * ca * (L + 0.1), 5.6 + sa * (L + 0.1), -5.55], DIA); }
};
H.crest = () => {
  RB.forEach((m, i) => B(m, -3.8, 3.8, 8.0 + i * 0.12, 8.12 + i * 0.12, -6.6, -5.1)); // the rainbow over the visor
  B(GOLD, -3.9, 3.9, 8.72, 8.9, -6.65, -5.05);
  crown(0, 8.9, -5.9, 2.4, GOLD, GOLD2, PK, CY);
};
H.big = () => { // a six-band RAINBOW ARCH over the back on crystal pillars
  SIDES.forEach((sd) => { B(GOLD2, sd * 4.0 - 0.8, sd * 4.0 + 0.8, 0, 0.4, 3.9, 5.1); B(CRY2, sd * 4.0 - 0.55, sd * 4.0 + 0.55, 0.4, 7.6, 4.05, 4.95); cluster(sd * 4.0, 7.6, 4.5, 0.8); });
  RB.forEach((m, i) => ringXY(0, 7.6, 4.5, 4.6 - i * 0.28, 14, 0.3, 0.8, m, false, -PI / 2, PI / 2));
  GC(WH, 0.8, 0.8, 0.8, [0, 12.8, 4.5], DIA);
};
H.back = () => SIDES.forEach((sd) => { B(GOLD2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0); cluster(sd * 3.5, 0.5, 6.5, 1.1); });
H.fx = () => { fx('body', [0, 12.8, 4.5], 'glitter', { color: 0xff6ae0, color2: 0x6af0ff, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 7.5, 9.5, -5.55], 'stars', { color: 0xfff6ff, color2: 0xff6ae0, rate: 6 })); };
""")

# 22 DRAGON: the treadmill IS a dragon - red scales + gold, claws, spines, lava vents, a horned HEAD over the console, bat wings
THEMES[22] = ("Dragon", "#ff6a1a", "#1e0a0a", "[19,12,21]", r"""
const SCL = S(0xb3202a), SCL2 = S(0x7a1219), SCL3 = S(0x3e0a0e), GOLD = S(0xffbf2e), GOLD2 = S(0xc98612), BELLY = S(0xe8b060), HORN = S(0xe8dcc0),
  MEM = S(0x5a0e14), TOOTH = S(0xfff4e0);
const DECK = SCL3, DECK2 = SCL3, ROLL = GOLD, ROLL2 = SCL3, BASE = SCL3, BODY = SCL, BODY2 = SCL2, CAP = SCL2,
  TRIM = GOLD2, BAR = GOLD, BAR2 = SCL3, GRIP = SCL3, TOW = SCL, TOW2 = SCL2, HOUS = SCL3, FRAME_M = GOLD;
const LAVA = 0xff6a1a, EYE = 0xffe23a, FIRE = 0xffb23a;
const claw = (x, z, sd, fz) => { B(SCL2, x - 0.7, x + 0.7, 0, 0.7, z - 0.7, z + 0.7); [-0.4, 0, 0.4].forEach((d) => put(root, slope(0.22, 0.4, 0.6), GOLD, [x + d, 0.2, z + fz * 0.95], fz > 0 ? [0, 0, 0] : [0, PI, 0])); };
H.podDeco = (sd) => {
  for (let i = 0; i < 9; i++) { const z = -3.9 + i * 1.05; B(i % 2 ? SCL2 : SCL, sd * 3.98, sd * 4.06, 0.45 + (i % 2) * 0.2, 1.05 + (i % 2) * 0.1, z - 0.45, z + 0.45); } // overlapping scales
  for (let i = 0; i < 7; i++) put(root, slope(0.2, 0.7 - (i % 2) * 0.2, 0.7), GOLD, [sd * 3.6, 1.8 - (i % 2) * 0.1, -3.4 + i * 1.4]); // spines
  [-2.0, 2.0].forEach((z) => GB(LAVA, sd * 2.8, sd * 3.3, 1.46, 1.52, z - 0.3, z + 0.3));
  claw(sd * 3.5, -5.6, sd, -1); claw(sd * 3.5, 6.2, sd, 1);
};
H.towerTop = (sd, x, y, z) => {
  B(SCL2, x - 0.55, x + 0.55, y, y + 0.25, z - 0.55, z + 0.55); put(root, slope(0.3, 1.0, 0.8), GOLD, [x, y + 0.75, z]);
  // BAT WINGS: gold bones + dark red membranes
  const bones = [[0.35, 5.6], [0.75, 5.0], [1.15, 4.0]];
  bones.forEach(([a, L], i) => { const ca = Math.cos(a), sa = Math.sin(a); C(GOLD2, L, 0.28, 0.28, [sd * 3.95 + sd * ca * L / 2, 6.2 + sa * L / 2, -5.8], [0, 0, sd * a]); GC(LAVA, 0.3, 0.3, 0.3, [sd * 3.95 + sd * ca * L, 6.2 + sa * L, -5.8], DIA);
    if (i < 2) { const a2 = a + 0.2, L2 = L * 0.82; C(MEM, L2, 1.2, 0.08, [sd * 3.95 + sd * Math.cos(a2) * L2 / 2, 6.2 + Math.sin(a2) * L2 / 2, -5.85], [0, 0, sd * a2]); } });
  C(MEM, 4.0, 1.0, 0.08, [sd * (3.95 + 2.0), 6.6, -5.85], [0, 0, sd * 0.2]);
};
H.crest = () => { // a horned dragon HEAD rearing up behind the console on a thick neck, glaring down at the runner
  [[8.0, 9.4, -6.6, 1.5], [9.4, 10.8, -6.4, 1.4], [10.8, 12.0, -6.0, 1.3]].forEach(([y0, y1, zc, w], i) => { B(i % 2 ? SCL2 : SCL, -w, w, y0, y1, zc - 0.8, zc + 0.8); B(BELLY, -w * 0.6, w * 0.6, y0, y1, zc + 0.78, zc + 0.86); put(root, slope(0.2, 0.6, 0.7), GOLD, [0, y1 + 0.2, zc - 0.7]); });
  const hz = -4.8, hy = 12.6; // the head (over the console end, high above the belt)
  B(SCL, -1.3, 1.3, hy - 0.8, hy + 0.7, hz - 1.6, hz + 0.6);        // skull
  B(SCL2, -1.4, 1.4, hy + 0.2, hy + 0.6, hz - 0.2, hz + 0.75);       // brow
  B(SCL, -0.9, 0.9, hy - 0.7, hy + 0.1, hz + 0.6, hz + 2.2);         // snout
  B(SCL2, -0.95, 0.95, hy - 0.1, hy + 0.15, hz + 0.6, hz + 2.1);
  B(SCL3, -0.8, 0.8, hy - 1.4, hy - 0.9, hz + 0.3, hz + 2.0);        // open jaw
  [-0.6, 0.6].forEach((x) => { put(root, slope(0.18, 0.4, 0.14), TOOTH, [x, hy - 0.88, hz + 2.0], [PI / 2, 0, 0]); B(SCL2, x - 0.12, x + 0.12, hy + 0.1, hy + 0.3, hz + 2.0, hz + 2.2); }); // fangs + nostrils
  GB(FIRE, -0.6, 0.6, hy - 0.9, hy - 0.7, hz + 0.4, hz + 1.9); // the glowing throat
  [-1, 1].forEach((sd) => { GB(EYE, sd * 0.75 - 0.35, sd * 0.75 + 0.35, hy + 0.0, hy + 0.2, hz + 0.6, hz + 0.68); // slit eyes
    [[1.0, 0.9, 0.4], [1.4, 1.4, 0.6], [1.6, 2.0, 0.8]].forEach(([dx, dy, r], i) => C(HORN, 0.4 - i * 0.08, 0.7, 0.4 - i * 0.08, [sd * dx, hy + dy, hz - 1.2 - i * 0.3], [-0.5, 0, -sd * r])); // horns sweeping back
    put(root, slope(0.12, 0.6, 0.9), GOLD, [sd * 1.35, hy - 0.2, hz - 0.4], [0, sd * PI / 2, 0]); });
};
H.back = () => { // a tail curling off the back
  [[0, 0.6, 6.9, 0.7], [0.5, 0.55, 7.6, 0.6], [1.2, 0.5, 8.1, 0.5], [2.0, 0.45, 8.3, 0.4]].forEach(([x, y, z, w], i) => { B(i % 2 ? SCL2 : SCL, x - w, x + w, 0, y + w, z - w, z + w); put(root, slope(0.15, 0.45, 0.5), GOLD, [x, y + w + 0.2, z]); });
  put(root, slope(0.5, 0.9, 1.0), GOLD, [2.6, 0.45, 8.3], [0, -PI / 2, 0]);
};
H.fx = () => { fx('body', [0, 11.6, -3.0], 'flame', { color: 0xff6a1a, color2: 0xffe23a, rate: 12 }); fx('body', [0, 12.8, -4.2], 'embers', { color: 0xff6a1a, color2: 0xffb23a, rate: 8 }); SIDES.forEach((sd) => fx('body', [sd * 8.5, 9.0, -5.8], 'embers', { color: 0xff6a1a, color2: 0xffb23a, rate: 5 })); };
""")

# 23 THUNDER: a storm engine - storm grey + electric yellow, lightning bolts, two TESLA COILS, a THUNDERCLOUD roof + eye
THEMES[23] = ("Thunder", "#ffe62a", "#141826", "[19,12,21]", r"""
const STM = S(0x4a5266), STM2 = S(0x2c3242), STM3 = S(0x1c202c), VOLT = S(0xffd21f), STEEL = S(0x9aa3b5), CL = S(0x6a7288), CL2 = S(0x8a92a8), CL3 = S(0x4e5468), COP = S(0xc87a3a);
const DECK = STM3, DECK2 = STM2, ROLL = STEEL, ROLL2 = STM3, BASE = STM2, BODY = STM, BODY2 = STM2, CAP = STM2,
  TRIM = VOLT, BAR = STEEL, BAR2 = STM3, GRIP = STM3, TOW = STM, TOW2 = STM2, HOUS = STM3, FRAME_M = STEEL;
const YG = 0xffe62a, VG = 0xa66aff, WG = 0xe8f4ff;
const bolt = (hex, x, y, z, s, alongX) => { const segs = [[0, 0, 0.5], [0.25, -0.45, 0.45], [-0.05, -0.9, 0.5], [0.2, -1.35, 0.4]]; segs.forEach(([dz, dy, L], i) => { if (alongX) GC(hex, L * s, 0.14 * s, 0.1, [x + dz * s, y + dy * s, z], [0, 0, i % 2 ? 0.7 : -0.7]); else GC(hex, 0.08, 0.14 * s, L * s, [x, y + dy * s, z + dz * s], [i % 2 ? 0.7 : -0.7, 0, 0]); }); };
const coil = (x, z, top) => { // a TESLA COIL: a stack of copper + steel rings, a glowing ball on top
  B(STM2, x - 0.8, x + 0.8, 0, 0.5, z - 0.8, z + 0.8);
  for (let y = 0.5; y < top - 0.6; y += 0.4) B((Math.round(y / 0.4)) % 2 ? COP : STEEL, x - 0.45, x + 0.45, y, y + 0.32, z - 0.45, z + 0.45);
  ringXY(x, top, z, 0.8, 10, 0.25, 0.35, STEEL, false); GC(WG, 0.7, 0.7, 0.7, [x, top, z], DIA); GC(YG, 0.4, 0.4, 0.4, [x, top + 0.6, z], DIA);
};
const puff = (x, y, z, w, h, d, m) => B(m, x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2);
H.podDeco = (sd) => {
  B(VOLT, sd * 3.98, sd * 4.04, 0.36, 0.46, -4.2, 5.4);
  [-2.6, 1.0, 4.2].forEach((z) => bolt(YG, sd * 4.07, 1.2, z, 0.9, false));
};
H.towerTop = (sd, x, y, z) => { bolt(YG, sd * 3.99, 6.8, -5.8, 1.6, false); B(STM2, x - 0.55, x + 0.55, y, y + 0.25, z - 0.55, z + 0.55); };
H.crest = () => { B(STM2, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3); B(VOLT, -3.7, 3.7, 8.5, 8.62, -6.65, -5.25); };
H.big = () => {
  SIDES.forEach((sd) => coil(sd * 3.9, 4.8, 9.0));
  // the THUNDERCLOUD roof over the whole machine (y >= 9.8 over the belt), its belly lit violet
  const P = [[0, 9.8, -1.0, 9.0, 1.2, 9.0, CL], [-2.4, 10.8, -2.0, 4.0, 1.4, 4.0, CL2], [2.2, 10.9, 1.6, 4.4, 1.3, 4.0, CL2], [0, 11.4, -0.2, 4.6, 1.5, 4.6, CL], [-3.4, 10.4, 2.4, 3.0, 1.2, 3.0, CL3], [3.6, 10.2, -3.0, 3.0, 1.1, 3.0, CL3], [0.6, 12.6, 0.6, 2.6, 1.0, 2.6, CL2], [-1.6, 12.2, -2.4, 2.2, 0.9, 2.2, CL]];
  P.forEach(([x, y, z, w, h, d, m]) => puff(x, y, z, w, h, d, m));
  GB(VG, -4.3, 4.3, 9.7, 9.82, -5.3, 3.3);
  GC(YG, 1.2, 1.2, 0.3, [0, 11.1, -5.55], [0, 0, PI / 4]); GC(WG, 0.6, 0.6, 0.34, [0, 11.1, -5.45], [0, 0, PI / 4]); // the EYE OF THE STORM
  [[-2.8, 9.7, -2.6], [2.6, 9.7, 1.0], [-1.0, 9.7, 3.2]].forEach(([x, y, z]) => bolt(YG, x, y, z, 1.0, true)); // bolts out of the cloud (only to y 8.4+)
};
H.back = () => SIDES.forEach((sd) => B(STM2, sd * 3.0, sd * 4.0, 0, 0.5, 6.0, 7.0));
H.fx = () => { SIDES.forEach((sd) => fx('body', [sd * 3.9, 9.6, 4.8], 'lightning', { color: 0xffe62a, color2: 0xffffff, rate: 10 })); fx('body', [0, 11.1, -5.4], 'lightning', { color: 0xa66aff, color2: 0xffffff, rate: 8 }); fx('body', [0, 12.0, 0], 'smoke', { rate: 4 }); };
""")

# 24 COSMIC THRONE: a throne of the cosmos - a starry THRONE BACK framed in gold, a blazing sun, planet pillars, an orbit ring
THEMES[24] = ("Cosmic Throne", "#9a6bff", "#0a0c26", "[19,12,21]", r"""
const SP = S(0x1b2366), SP2 = S(0x2d3a99), SP3 = S(0x10143d), GOLD = S(0xffc83a), GOLD2 = S(0xd18d14), GOLD3 = S(0xffe08a), NEB = S(0x7a2a9a), NEB2 = S(0xc04aa8),
  PL1 = S(0x4ab8ff), PL1B = S(0x2a7ad0), PL2 = S(0xe0884a), PL2B = S(0xb85a2e);
const DECK = SP3, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = SP, BODY2 = SP3, CAP = GOLD,
  TRIM = GOLD2, BAR = GOLD, BAR2 = GOLD2, GRIP = SP2, TOW = SP, TOW2 = SP3, HOUS = SP3, FRAME_M = GOLD;
const STR = 0xfff2a0, VI = 0x9a6bff, SUN = 0xffb43a, CY = 0x6ae0ff;
H.podDeco = (sd) => {
  B(GOLD, sd * 3.98, sd * 4.04, 0.36, 0.48, -4.2, 5.4);
  [-3.4, -1.2, 1.0, 3.2].forEach((z, i) => star4x(i % 2 ? CY : STR, sd * 4.08, 0.85, z, 0.24));
  GB(VI, sd * 3.84, sd * 4.08, 1.46, 1.54, -4.45, 5.72);
};
H.towerTop = (sd, x, y, z) => { // gold pillars topped with planets
  B(GOLD, x - 0.6, x + 0.6, y, y + 1.6, z - 0.6, z + 0.6); B(GOLD3, x - 0.7, x + 0.7, y + 1.6, y + 1.85, z - 0.7, z + 0.7);
  vball(x, y + 2.75, z, 0.85, sd > 0 ? PL1 : PL2, sd > 0 ? PL1B : PL2B, 7);
};
H.crest = () => { // the THRONE BACK: a tall starry panel framed in gold, a nebula, crowned by a blazing sun
  B(SP2, -2.9, 2.9, 8.0, 14.4, -6.9, -6.3);
  B(GOLD, -3.3, -2.9, 8.0, 14.6, -7.0, -6.2); B(GOLD, 2.9, 3.3, 8.0, 14.6, -7.0, -6.2); B(GOLD, -3.3, 3.3, 14.4, 14.9, -7.0, -6.2);
  put(root, slope(6.6, 1.2, 0.8), GOLD2, [0, 15.5, -6.6], [-PI / 2, 0, 0]);
  [[-1.6, 9.0, 1.8, 1.4], [0.8, 10.6, 2.4, 1.6], [-0.6, 12.4, 2.0, 1.2]].forEach(([x, y, w, h], i) => B(i % 2 ? NEB2 : NEB, x - w / 2, x + w / 2, y, y + h, -6.32, -6.26)); // nebula
  [[-2.2, 8.6], [1.8, 9.2], [-0.4, 9.9], [2.1, 11.6], [-1.9, 11.0], [0.6, 12.8], [-1.2, 13.6], [1.6, 13.9]].forEach(([x, y], i) => star4(i % 2 ? CY : STR, x, y, -6.2, i % 3 ? 0.22 : 0.34));
  B(SP3, -3.0, 3.0, 8.0, 8.4, -6.3, -5.2); B(GOLD3, -3.1, 3.1, 8.4, 8.55, -6.35, -5.15);
  vball(0, 16.4, -6.6, 0.95, GOLD, GOLD3, 7); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; GC(SUN, 0.3, 0.9, 0.2, [Math.sin(a) * 1.5, 16.4 + Math.cos(a) * 1.5, -6.6], [0, 0, -a]); } // the blazing sun
};
H.big = () => { // a tilted gold ORBIT RING round the throne, moons riding it
  const R = 6.2, cy = 11.0, cz = -5.6;
  for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, x = Math.sin(a) * R, y = cy + Math.cos(a) * R * 0.35, z = cz + Math.cos(a) * 1.8; if (y < 8.6 && z > -4.4 && Math.abs(x) < 2.6) continue; C(GOLD, 1.45, 0.22, 0.4, [x, y, z], [0, -Math.atan2(-1.8 * Math.sin(a), R * Math.cos(a)) * 0.5, Math.atan2(-0.35 * Math.sin(a), Math.cos(a))]); }
  [[0.6, CY], [2.4, VI], [4.2, STR]].forEach(([a, hex]) => { const x = Math.sin(a) * R, y = cy + Math.cos(a) * R * 0.35, z = cz + Math.cos(a) * 1.8; GC(hex, 0.7, 0.7, 0.7, [x, y + 0.4, z], DIA); });
};
H.back = () => SIDES.forEach((sd) => { B(GOLD2, sd * 3.0, sd * 4.0, 0, 0.4, 6.0, 7.0); B(SP2, sd * 3.1, sd * 3.9, 0.4, 1.1, 6.1, 6.9); vball(sd * 3.5, 1.7, 6.5, 0.55, sd > 0 ? PL2 : PL1, sd > 0 ? PL2B : PL1B, 5); });
H.fx = () => { fx('body', [0, 16.4, -6.6], 'flame', { color: 0xffb43a, color2: 0xfff2a0, rate: 10 }); fx('body', [0, 11.0, -6.2], 'stars', { color: 0xfff2a0, color2: 0x9a6bff, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 3.25, 10.5, -5.55], 'glitter', { color: 0x6ae0ff, color2: 0xffffff, rate: 6 })); };
""")

# 25 SHADOW EMPEROR: black obsidian + hot pink - a GIANT CROWNED SKULL on the console, a dark halo of blades, SHADOW HANDS
THEMES[25] = ("Shadow Emperor", "#ff3ac8", "#0c0812", "[19,12,22]", r"""
const SH = S(0x14101c), SH2 = S(0x231a30), SH3 = S(0x3b2d4e), MET = S(0x5a4870), BONE = S(0xe6dcc8), BONE2 = S(0xb9ad98), HAND = S(0x1a1424), HAND2 = S(0x2a2038);
const DECK = SH, DECK2 = SH2, ROLL = MET, ROLL2 = SH, BASE = SH2, BODY = SH, BODY2 = SH2, CAP = SH3,
  TRIM = MET, BAR = MET, BAR2 = SH, GRIP = SH, TOW = SH, TOW2 = SH2, HOUS = SH, FRAME_M = SH3;
const PK = 0xff3ac8, PK2 = 0xff9ae8, VI = 0x8a3aff;
H.podDeco = (sd) => {
  GB(PK, sd * 4.04, sd * 4.1, 0.9, 1.0, -4.0, 5.2);
  for (let i = 0; i < 6; i++) { const z = -3.6 + i * 1.7; sshard(SH3, sd * 3.6, 1.46, z, 0.9 + (i % 2) * 0.4, 0.32, -sd * 0.4); }
};
H.towerTop = (sd, x, y, z) => { GB(PK, sd * 3.96, sd * 4.02, 1.0, 7.0, -5.6, -5.5); B(SH3, x - 0.6, x + 0.6, y, y + 0.3, z - 0.6, z + 0.6); sshard(MET, x, y + 0.3, z, 1.4, 0.4, -sd * 0.2); };
H.crest = () => { // a GIANT CROWNED SKULL glaring down, jaws open on a pink glow, a spiked crown, a DARK HALO of blades
  const zf = -5.0;
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; C(i % 2 ? SH3 : MET, 0.4, 2.0, 0.2, [Math.sin(a) * 3.6, 11.2 + Math.cos(a) * 3.6, -6.8], [0, 0, -a]); } // the halo of blades
  ringXY(0, 11.2, -6.75, 2.6, 16, 0.3, 0.3, SH2, false); ringXY(0, 11.2, -6.7, 2.35, 16, 0.12, 0.12, VI, true);
  B(BONE, -2.3, 2.3, 9.4, 12.6, -6.6, zf - 0.2); B(BONE, -1.9, 1.9, 12.6, 13.2, -6.4, zf - 0.5); B(BONE2, -2.4, 2.4, 11.1, 11.6, zf - 0.4, zf); // cranium + brow
  [-1, 1].forEach((sd) => { B(SH, sd * 1.15 - 0.6, sd * 1.15 + 0.6, 10.2, 11.1, zf - 0.4, zf - 0.15); GB(PK, sd * 1.15 - 0.42, sd * 1.15 + 0.42, 10.4, 10.85, zf - 0.2, zf - 0.1); GB(PK2, sd * 1.15 - 0.16, sd * 1.15 + 0.16, 10.52, 10.72, zf - 0.12, zf - 0.06); });
  B(SH, -0.3, 0.3, 9.6, 10.1, zf - 0.4, zf - 0.15);
  B(BONE2, -1.8, 1.8, 8.0, 8.5, zf - 0.6, zf + 0.2); GB(PK, -1.4, 1.4, 8.5, 9.4, zf - 0.5, zf - 0.3); // the open jaw + its glow
  for (let k = -3; k <= 3; k++) { B(BONE, k * 0.46 - 0.17, k * 0.46 + 0.17, 9.15, 9.4, zf - 0.32, zf - 0.12); B(BONE, k * 0.46 - 0.17, k * 0.46 + 0.17, 8.5, 8.75, zf - 0.32, zf - 0.12); }
  B(SH3, -2.0, 2.0, 13.2, 13.6, -6.3, zf - 0.6); for (let k = -2; k <= 2; k++) { sshard(k % 2 ? SH3 : MET, k * 0.85, 13.6, -5.8, k === 0 ? 1.6 : 1.0, 0.36, -k * 0.12); } GC(PK, 0.45, 0.45, 0.45, [0, 14.0, -5.5], DIA); // the black spiked crown
};
H.big = () => { // two colossal SHADOW HANDS rising at the back corners, fingers curling over the belt (high up)
  SIDES.forEach((sd) => {
    const x = sd * 3.9;
    B(HAND2, x - 0.9, x + 0.9, 0, 2.0, 3.6, 5.4); B(HAND, x - 0.8, x + 0.8, 2.0, 6.5, 3.75, 5.25); B(HAND2, x - 0.85, x + 0.85, 6.5, 8.4, 3.7, 5.3); // forearm + palm
    GB(PK, x - sd * 0.82, x - sd * 0.88, 2.4, 6.2, 4.3, 4.7);
    [3.85, 4.25, 4.65, 5.05].forEach((z, i) => { const L = [1.6, 2.0, 1.9, 1.4][i]; C(HAND, 0.32, L, 0.32, [x, 8.4 + L / 2, z], [0, 0, 0]); C(HAND2, L * 0.9, 0.32, 0.32, [x - sd * L * 0.45, 8.4 + L, z], [0, 0, 0]); put(root, slope(0.3, 0.5, 0.3), SH3, [x - sd * (L * 0.9 + 0.1), 8.4 + L - 0.3, z], [PI / 2, 0, sd * PI / 2]); }); // fingers + claws
    C(HAND, 0.4, 1.4, 0.4, [x + sd * 0.5, 7.4, 3.5], [0.5, 0, sd * 0.6]); // thumb
  });
};
H.back = () => SIDES.forEach((sd) => { B(SH2, sd * 3.0, sd * 4.1, 0, 0.6, 5.9, 7.0); GB(PK, sd * 3.1, sd * 4.0, 0.6, 0.66, 6.0, 6.9); });
H.fx = () => { fx('body', [0, 10.6, -4.9], 'souls', { color: 0xff3ac8, color2: 0x8a3aff, rate: 10 }); fx('body', [0, 11.2, -6.7], 'aura', { color: 0xff3ac8, color2: 0x3a0a4a, rate: 3 }); SIDES.forEach((sd) => fx('body', [sd * 3.9, 10.4, 4.5], 'souls', { color: 0x8a3aff, color2: 0xff3ac8, rate: 6 })); };
""")

# 26 DIVINE - the most insane thing in the game: ivory marble + gold, THREE PAIRS of wings, a GIANT HALO, a crystal crown
THEMES[26] = ("Divine", "#ffe680", "#2a2440", "[21,13,24]", r"""
const MAR = S(0xefe8d8), MAR2 = S(0xd6cdb8), MAR3 = S(0xbfb49a), GOLD = S(0xffc93a), GOLD2 = S(0xd99a1c), GOLD3 = S(0xffe08a), WHT = S(0xffffff), CLOUD2 = S(0xe8eefa);
const RB = [S(0xff6a7a), S(0xffb04a), S(0xffe85a), S(0x7ae87a), S(0x6ab8ff), S(0xb47aff)];
const DECK = MAR3, DECK2 = GOLD2, ROLL = GOLD, ROLL2 = GOLD2, BASE = GOLD2, BODY = MAR, BODY2 = MAR2, CAP = GOLD,
  TRIM = GOLD2, BAR = GOLD, BAR2 = GOLD2, GRIP = MAR2, TOW = MAR, TOW2 = MAR2, HOUS = S(0x8a8ab0), FRAME_M = GOLD;
const HALO = 0xffe680, WG = 0xffffff, CY = 0x8af0ff, PK = 0xff8ae0;
const cloud = (x, y, z, s) => { B(CLOUD2, x - 0.9 * s, x + 0.9 * s, y, y + 0.5 * s, z - 0.6 * s, z + 0.6 * s); B(WHT, x - 0.6 * s, x + 0.5 * s, y + 0.4 * s, y + 0.9 * s, z - 0.45 * s, z + 0.45 * s); B(WHT, x + 0.2 * s, x + 0.8 * s, y + 0.3 * s, y + 0.7 * s, z - 0.4 * s, z + 0.4 * s); };
H.podDeco = (sd) => {
  RB.forEach((m, i) => B(m, sd * 3.98, sd * 4.05, 1.14 - i * 0.12, 1.24 - i * 0.12, -4.2, 5.4));
  [-3.6, -0.4, 3.0].forEach((z, i) => cloud(sd * 4.5, 0, z, 1.2 + (i % 2) * 0.3));
  [-2.4, 2.4].forEach((z) => { B(GOLD, sd * 3.25 - 0.35, sd * 3.25 + 0.35, 1.46, 2.1, z - 0.35, z + 0.35); GC(CY, 0.45, 0.45, 0.45, [sd * 3.25, 2.5, z], DIA); });
};
H.towerTop = (sd, x, y, z) => {
  B(GOLD3, x - 0.7, x + 0.7, y, y + 0.35, z - 0.7, z + 0.7); GC(WG, 0.55, 0.55, 0.55, [x, y + 0.8, z], DIA);
  // THREE PAIRS of huge feathered wings: low (rainbow-banded), mid (white + gold tips), high (gold)
  wing(sd, sd * 3.95, 3.4, -5.0, 5.0, 6, MAR, RB[(sd > 0) ? 4 : 1], PK, 0.1);
  wing(sd, sd * 3.95, 5.4, -5.6, 6.8, 7, WHT, MAR2, HALO, 0.14);
  wing(sd, sd * 3.95, 7.2, -6.2, 5.6, 6, GOLD, GOLD3, CY, 0.18);
};
H.crest = () => {
  // the GIANT HALO: a gold sunburst ring with blazing rays framing the whole console
  ringXY(0, 9.6, -7.0, 5.6, 28, 0.5, 0.4, GOLD, false);
  ringXY(0, 9.6, -6.95, 5.15, 26, 0.2, 0.3, HALO, true);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, L = i % 2 ? 1.2 : 2.2, r = 5.85 + L / 2; if (9.6 + Math.cos(a) * r < 0.5) continue; C(i % 2 ? GOLD3 : GOLD, 0.3, L, 0.2, [Math.sin(a) * r, 9.6 + Math.cos(a) * r, -7.05], [0, 0, -a]); }
  B(MAR, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3); RB.forEach((m, i) => B(m, -3.7, 3.7, 8.5 + i * 0.1, 8.6 + i * 0.1, -6.65, -5.25));
  // a crystal CROWN over the console
  B(GOLD, -1.6, 1.6, 9.1, 9.5, -6.3, -5.5);
  [-1.2, -0.6, 0, 0.6, 1.2].forEach((x, i) => { const h = [0.9, 1.4, 2.0, 1.4, 0.9][i]; GC(i % 2 ? CY : WG, 0.38, h, 0.38, [x, 9.5 + h / 2, -5.9]); GC(i % 2 ? CY : WG, 0.3, 0.3, 0.3, [x, 9.5 + h + 0.1, -5.9], DIA); });
  GC(PK, 0.6, 0.6, 0.6, [0, 12.2, -5.9], DIA);
};
H.big = () => { // a heavenly gate over the back with a rainbow + a second halo
  SIDES.forEach((sd) => { B(GOLD2, sd * 4.0 - 0.85, sd * 4.0 + 0.85, 0, 0.5, 3.7, 5.3); B(MAR, sd * 4.0 - 0.6, sd * 4.0 + 0.6, 0.5, 7.6, 3.9, 5.1); [2.4, 5.0].forEach((y) => B(GOLD, sd * 4.0 - 0.66, sd * 4.0 + 0.66, y, y + 0.22, 3.84, 5.16)); B(GOLD3, sd * 4.0 - 0.75, sd * 4.0 + 0.75, 7.6, 8.0, 3.8, 5.2); cloud(sd * 4.0, 0, 3.3, 1.1); });
  RB.forEach((m, i) => ringXY(0, 8.0, 4.5, 4.7 - i * 0.26, 14, 0.28, 0.8, m, false, -PI / 2, PI / 2));
  ringXY(0, 14.0, 4.5, 1.3, 14, 0.22, 0.22, HALO, true);
  GC(WG, 0.8, 0.8, 0.8, [0, 14.0, 4.5], DIA);
  cloud(0, 12.4, 4.5, 1.3);
};
H.back = () => SIDES.forEach((sd) => cloud(sd * 3.5, 0, 6.5, 1.3));
H.fx = () => { fx('body', [0, 9.6, -6.9], 'aura', { color: 0xffe680, color2: 0xffffff, rate: 3 }); fx('body', [0, 12.2, -5.9], 'stars', { color: 0xffe680, color2: 0xffffff, rate: 12 }); fx('body', [0, 14.0, 4.5], 'glitter', { color: 0xff8ae0, color2: 0x8af0ff, rate: 10 }); SIDES.forEach((sd) => fx('body', [sd * 9.0, 11.0, -5.6], 'stars', { color: 0xffffff, color2: 0xffe680, rate: 6 })); };
""")
