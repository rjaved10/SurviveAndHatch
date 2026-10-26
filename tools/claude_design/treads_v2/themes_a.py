"""Treadmill levels 1-13, block-built (make_treads.py): each sets the frame palette (DECK DECK2 ROLL ROLL2 BASE BODY BODY2
CAP TRIM BAR BAR2 GRIP TOW TOW2 HOUS FRAME_M) and its hooks on H. Pod outside face x = +-4.0, tower outside x = +-3.95
(z -6.7..-4.4, top cap y 7.72), header y 7.4..8.0 z -6.85..-5.05, back corners x +-3..4.1 z 6..7, back arch z 3.7..5.3."""

CAM = "[13,9,15]"
CAM2 = "[15,10,17]"
THEMES = {}

# 1 STARTER: a homemade wooden workshop machine. Plain + warm, no glow.
THEMES[1] = ("Starter", "#c9884a", "#1d1a17", CAM, r"""
const WOOD = S(0xc0874a), WOOD2 = S(0x9a6436), WOODD = S(0x6e4423), IRON = S(0x55585e), ROPE = S(0xd9b77a), PLANK = S(0xd09658);
const DECK = S(0x4a3220), DECK2 = WOODD, ROLL = WOOD2, ROLL2 = IRON, BASE = WOODD, BODY = WOOD, BODY2 = WOODD, CAP = WOOD2,
  TRIM = WOODD, BAR = WOOD2, BAR2 = WOODD, GRIP = ROPE, TOW = WOOD, TOW2 = WOOD2, HOUS = WOODD, FRAME_M = PLANK;
H.podDeco = (sd) => {
  [0.6, 0.92].forEach((y) => B(WOODD, sd * 3.95, sd * 4.0, y, y + 0.06, -4.3, 5.5)); // plank seams
  [-3.6, 1.0, 5.0].forEach((z) => { B(IRON, sd * 3.98, sd * 4.05, 0.36, 1.2, z - 0.22, z + 0.22); B(S(0x8a8d94), sd * 4.04, sd * 4.08, 0.95, 1.05, z - 0.06, z + 0.06); });
  [-3.2, 1.0, 4.8].forEach((z) => B(WOODD, sd * 2.7, sd * 3.85, 0, 0.36, z - 0.55, z + 0.55)); // chunky feet
};
H.towerTop = (sd, x, y, z) => { B(WOOD2, x - 0.5, x + 0.5, y, y + 0.22, z - 0.5, z + 0.5); B(WOODD, x - 0.28, x + 0.28, y + 0.22, y + 0.46, z - 0.28, z + 0.28); [3.6, 6.4].forEach((yy) => B(IRON, sd * 3.95, sd * 4.01, yy, yy + 0.4, -6.2, -4.9)); };
H.crest = () => {
  B(PLANK, -2.6, 2.6, 8.0, 8.85, -6.2, -5.7);
  B(WOODD, -2.7, 2.7, 7.98, 8.06, -6.25, -5.65);
  [-2.3, 2.3].forEach((x) => B(IRON, x - 0.08, x + 0.08, 8.4, 8.56, -5.74, -5.66));
};
H.back = () => SIDES.forEach((sd) => { B(WOOD2, sd * 3.0, sd * 4.0, 0, 0.7, 6.0, 6.9); B(WOODD, sd * 3.0, sd * 4.0, 0.34, 0.4, 5.98, 6.92); });
""")

# 2 BARN: a little red barn on a belt - white X braces, a shingle roof + weathervane, hay bales, a lantern
THEMES[2] = ("Barn", "#d8433a", "#1d1716", CAM, r"""
const RED = S(0xc8392f), RED2 = S(0x96281f), WHITE = S(0xf2ede2), ROOF = S(0x5a4640), ROOF2 = S(0x3a2d29), HAY = S(0xe8c25a),
  HAY2 = S(0xc99d3a), IRON = S(0x3a3330), WOOD2 = S(0x9a6436);
const DECK = S(0x4a3220), DECK2 = RED2, ROLL = WOOD2, ROLL2 = IRON, BASE = S(0x9a948a), BODY = RED, BODY2 = RED2, CAP = WHITE,
  TRIM = WHITE, BAR = WHITE, BAR2 = RED2, GRIP = RED2, TOW = RED, TOW2 = RED2, HOUS = RED2, FRAME_M = WHITE;
const LAMP = 0xffc24a;
const bale = (x, y, z, w, d) => { B(HAY, x - w / 2, x + w / 2, y, y + 0.9, z - d / 2, z + d / 2); [-0.3, 0.3].forEach((t) => B(HAY2, x + t * w - 0.07, x + t * w + 0.07, y - 0.01, y + 0.93, z - d / 2 - 0.03, z + d / 2 + 0.03)); };
const xbrace = (x, y0, y1, z0, z1) => { const w = z1 - z0, h = y1 - y0, L = Math.hypot(w, h), a = Math.atan2(h, w); [a, -a].forEach((r) => put(root, box(0.06, 0.16, L), WHITE, [x, (y0 + y1) / 2, (z0 + z1) / 2], [r, 0, 0])); };
H.podDeco = (sd) => {
  for (let z = -3.6; z < 5.2; z += 0.6) B(RED2, sd * 3.96, sd * 4.0, 0.36, 1.2, z - 0.03, z + 0.03); // board gaps
  [[-4.2, -0.6], [0.2, 3.6]].forEach(([z0, z1]) => { xbrace(sd * 4.07, 0.36, 1.2, z0, z1); B(WHITE, sd * 4.02, sd * 4.1, 0.32, 1.24, z0 - 0.08, z0 + 0.08); B(WHITE, sd * 4.02, sd * 4.1, 0.32, 1.24, z1 - 0.08, z1 + 0.08); });
  bale(sd * 3.25, 1.46, 2.4, 1.3, 1.5);
};
H.towerTop = (sd, x, y, z) => {
  xbrace(sd * 3.98, 0.9, 2.5, -6.5, -4.6);
  B(WHITE, sd * 3.94, sd * 4.0, 0.5, 7.4, -6.72, -6.6); B(WHITE, sd * 3.94, sd * 4.0, 0.5, 7.4, -4.5, -4.38);
  B(RED2, x - 0.5, x + 0.5, y, y + 0.2, z - 0.5, z + 0.5);
  if (sd > 0) { B(IRON, x - 0.06, x + 0.06, y + 0.2, y + 0.9, z - 0.06, z + 0.06); lantern(x, y + 0.9, z, IRON, LAMP); }
};
H.crest = () => {
  B(WHITE, -3.4, 3.4, 8.0, 8.3, -6.6, -5.3);
  gable(0, 8.3, -5.95, 8.6, 2.0, 1.3, ROOF, ROOF2);
  // a rooster weathervane on the ridge
  B(IRON, -0.05, 0.05, 9.7, 10.9, -6.0, -5.9);
  B(IRON, -0.6, 0.6, 10.3, 10.36, -5.98, -5.92); B(IRON, -0.03, 0.03, 10.3, 10.36, -6.55, -5.35);
  B(RED, -0.25, 0.25, 10.9, 11.3, -6.05, -5.85); B(RED, 0.15, 0.35, 11.3, 11.6, -6.02, -5.88); B(S(0xff3a2a), 0.2, 0.32, 11.6, 11.75, -6.0, -5.9);
  B(RED2, -0.45, -0.2, 11.0, 11.45, -6.03, -5.87);
};
H.back = () => SIDES.forEach((sd) => { bale(sd * 3.45, 0, 6.5, 1.4, 1.1); bale(sd * 3.45, 0.9, 6.5, 1.1, 0.9); });
""")

# 3 GARDEN: a garden-shed machine overgrown with hedges, flowers, sunflowers and vines. No glow.
THEMES[3] = ("Garden", "#5fbf48", "#161d16", CAM, r"""
const GRN = S(0x4f9e3c), GRN2 = S(0x3b7a2e), CREAM = S(0xefe4c4), CREAM2 = S(0xd6c9a2), LEAF = S(0x5fbf48), LEAF2 = S(0x3f9134),
  POT = S(0xc8643a), POT2 = S(0x9c4a2a), PINK = S(0xff7ab8), YEL = S(0xffd23a), SUN = S(0xffc21a), SUN2 = S(0x6a3a1a), WHT = S(0xffffff);
const DECK = S(0x3a2a1a), DECK2 = GRN2, ROLL = CREAM2, ROLL2 = GRN2, BASE = CREAM2, BODY = GRN, BODY2 = GRN2, CAP = CREAM,
  TRIM = CREAM2, BAR = CREAM, BAR2 = GRN2, GRIP = GRN2, TOW = GRN, TOW2 = GRN2, HOUS = GRN2, FRAME_M = CREAM;
const bush = (x, y, z, w, d, h, k) => {
  B(LEAF2, x - w / 2, x + w / 2, y, y + h * 0.6, z - d / 2, z + d / 2);
  B(LEAF, x - w / 2 + 0.12, x + w / 2 - 0.12, y + h * 0.6, y + h, z - d / 2 + 0.12, z + d / 2 - 0.12);
  B(LEAF, x - w / 2 - 0.08, x + w / 2 + 0.08, y + 0.15, y + h * 0.5, z - d / 2 + 0.2, z + d / 2 - 0.2);
  [[-0.3, 0.2], [0.25, -0.3], [0.05, 0.4], [-0.2, -0.45]].forEach(([a, b], i) => { if (i < k) { const fx_ = x + a * w, fz = z + b * d; B(i % 2 ? YEL : PINK, fx_ - 0.13, fx_ + 0.13, y + h - 0.05, y + h + 0.12, fz - 0.13, fz + 0.13); B(WHT, fx_ - 0.05, fx_ + 0.05, y + h + 0.1, y + h + 0.15, fz - 0.05, fz + 0.05); } });
};
const sunflower = (x, y, z, h) => {
  B(POT2, x - 0.5, x + 0.5, y, y + 0.15, z - 0.5, z + 0.5); B(POT, x - 0.42, x + 0.42, y + 0.15, y + 0.8, z - 0.42, z + 0.42); B(POT2, x - 0.48, x + 0.48, y + 0.8, y + 0.95, z - 0.48, z + 0.48);
  B(LEAF2, x - 0.07, x + 0.07, y + 0.9, y + h, z - 0.07, z + 0.07);
  [0.35, 0.65].forEach((t, i) => C(LEAF, 0.6, 0.08, 0.3, [x + (i ? 0.3 : -0.3), y + h * t, z], [0, 0, i ? -0.4 : 0.4]));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; C(SUN, 0.34, 0.34, 0.1, [x + Math.sin(a) * 0.42, y + h + 0.45 + Math.cos(a) * 0.42, z + 0.05], [0, 0, -a]); }
  B(SUN2, x - 0.28, x + 0.28, y + h + 0.17, y + h + 0.73, z - 0.03, z + 0.14);
};
H.podDeco = (sd) => {
  B(CREAM, sd * 3.95, sd * 4.01, 0.36, 0.46, -4.3, 5.55);
  bush(sd * 3.25, 1.46, -1.4, 1.2, 2.2, 0.8, 4); bush(sd * 3.25, 1.46, 2.2, 1.2, 2.4, 1.0, 3);
  [-2.5, 1.0, 4.0].forEach((z, i) => C(i % 2 ? LEAF : LEAF2, 0.1, 0.5, 0.8, [sd * 4.05, 0.85, z], [0.4, 0, 0])); // leaves on the side
};
H.towerTop = (sd, x, y, z) => {
  for (let k = 0; k < 6; k++) C(k % 2 ? LEAF : LEAF2, 0.12, 0.9, 0.36, [sd * 3.99, 1.0 + k * 1.05, -5.2 - (k % 2) * 0.9], [k % 2 ? 0.5 : -0.5, 0, 0]); // a climbing vine
  B(CREAM, x - 0.55, x + 0.55, y, y + 0.2, z - 0.55, z + 0.55);
  bush(x, y + 0.2, z, 1.0, 1.0, 0.7, 2);
};
H.crest = () => { B(CREAM, -3.6, 3.6, 8.0, 8.25, -6.6, -5.3); bush(0, 8.25, -5.95, 6.4, 1.2, 0.9, 4); bush(0, 9.15, -5.95, 2.6, 0.9, 0.6, 3); [-2.4, 2.4].forEach((x) => B(PINK, x - 0.16, x + 0.16, 9.1, 9.35, -5.4, -5.2)); };
H.back = () => SIDES.forEach((sd) => sunflower(sd * 3.45, 0, 6.5, 2.4));
""")

# 4 SPORT: the first real gym machine - blue + white, speed slashes, chrome, FIRST GLOW (cyan lines, red tail lights)
THEMES[4] = ("Sport", "#3fc8ff", "#121722", CAM, r"""
const BLUE = S(0x2f7fe8), BLUE2 = S(0x1f56a8), NAVY = S(0x1b2440), WHITE = S(0xeef2f8), CHROME = S(0xb9c3cf), BLK = S(0x202228);
const DECK = NAVY, DECK2 = BLK, ROLL = CHROME, ROLL2 = BLK, BASE = NAVY, BODY = BLUE, BODY2 = BLUE2, CAP = WHITE,
  TRIM = BLUE2, BAR = CHROME, BAR2 = NAVY, GRIP = BLK, TOW = BLUE, TOW2 = NAVY, HOUS = NAVY, FRAME_M = WHITE;
const CY = 0x3fc8ff, TL = 0xff3a3a;
H.podDeco = (sd) => {
  [-3.0, -1.9, -0.8].forEach((z) => C(WHITE, 0.07, 1.1, 0.28, [sd * 4.04, 0.8, z], [0.55, 0, 0])); // speed slashes
  put(root, slope(1.45, 0.5, 2.4), WHITE, [sd * 3.25, 1.71, -3.2], [0, PI, 0]); // a sloped white fairing at the front
  GB(CY, sd * 4.04, sd * 4.1, 0.98, 1.08, -4.0, 5.3);
  GB(TL, sd * 3.2, sd * 3.9, 0.7, 1.05, 5.64, 5.72);
};
H.towerTop = (sd, x, y, z) => {
  B(WHITE, sd * 3.92, sd * 4.0, 0.5, 7.4, -5.9, -5.4); // racing stripe
  GB(CY, sd * 2.9, sd * 3.6, 1.0, 7.0, -4.42, -4.34);
  B(NAVY, x - 0.55, x + 0.55, y, y + 0.25, z - 0.6, z + 0.6);
  B(CHROME, x - 0.35, x + 0.35, y + 0.25, y + 0.45, z - 0.35, z + 0.35);
};
H.crest = () => {
  put(root, slope(8.2, 0.7, 1.4), BLUE, [0, 8.35, -5.7], [0, PI, 0]); // the visor cap, sloping to the front
  B(BLUE2, -4.1, 4.1, 8.0, 8.06, -6.85, -5.0);
  GB(CY, -3.6, 3.6, 8.02, 8.12, -5.05, -4.98);
  B(WHITE, -0.9, 0.9, 8.0, 8.5, -6.8, -6.3);
};
H.back = () => SIDES.forEach((sd) => { B(NAVY, sd * 3.0, sd * 4.0, 0, 0.8, 6.0, 6.9); B(WHITE, sd * 3.0, sd * 4.0, 0.8, 0.95, 6.0, 6.9); GB(TL, sd * 3.2, sd * 3.8, 0.3, 0.6, 6.88, 6.95); });
""")

# 5 ARCADE: the console is an arcade cabinet - marquee, pixel heart, joysticks + buttons, pixel lights, an invader
THEMES[5] = ("Arcade", "#2fd8c8", "#101a1f", CAM, r"""
const TEAL = S(0x22c2b4), TEAL2 = S(0x16867f), WHITE = S(0xf0f4f7), DARK = S(0x1b2230), DARK2 = S(0x283246), RED = S(0xe8303a), YELS = S(0xffd23a), BLUEB = S(0x3a7aff);
const DECK = DARK, DECK2 = DARK2, ROLL = WHITE, ROLL2 = DARK, BASE = DARK2, BODY = TEAL, BODY2 = TEAL2, CAP = WHITE,
  TRIM = TEAL2, BAR = WHITE, BAR2 = DARK2, GRIP = DARK, TOW = TEAL, TOW2 = DARK2, HOUS = DARK, FRAME_M = DARK2;
const MAG = 0xff3ad8, YEL = 0xffe23a, CYN = 0x3af0ff;
H.podDeco = (sd) => {
  for (let i = 0; i < 9; i++) { const z = -3.6 + i * 1.0; GB([MAG, YEL, CYN][i % 3], sd * 4.04, sd * 4.1, 0.95, 1.15, z - 0.12, z + 0.12); } // pixel lights
  B(DARK2, sd * 2.7, sd * 3.8, 1.46, 1.62, -0.3, 1.5); // a control panel: a joystick + three buttons
  B(DARK, sd * 3.2 - 0.05, sd * 3.2 + 0.05, 1.62, 2.1, 0.0, 0.1); B(RED, sd * 3.2 - 0.17, sd * 3.2 + 0.17, 2.05, 2.35, -0.12, 0.22);
  [[RED, 0.7], [YELS, 1.0], [BLUEB, 1.3]].forEach(([m, z]) => B(m, sd * 3.2 - 0.12, sd * 3.2 + 0.12, 1.62, 1.72, z - 0.12, z + 0.12));
};
H.towerTop = (sd, x, y, z) => {
  B(WHITE, sd * 3.92, sd * 4.0, 0.5, 7.4, -6.0, -5.1);
  [0, 1, 2].forEach((k) => B(k % 2 ? WHITE : TEAL2, x - 0.6 + k * 0.15, x + 0.6 - k * 0.15, y + k * 0.28, y + (k + 1) * 0.28, z - 0.6 + k * 0.15, z + 0.6 - k * 0.15)); // stepped pixel top
  GC(sd > 0 ? MAG : CYN, 0.3, 0.3, 0.3, [x, y + 1.0, z]);
};
H.crest = () => {
  B(DARK, -3.6, 3.6, 8.0, 9.6, -6.7, -5.2); // the MARQUEE box
  GB(YEL, -3.3, 3.3, 8.15, 9.45, -5.24, -5.18);
  // a pixel heart on the marquee
  const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  HEART.forEach((row, r) => [...row].forEach((c, k) => { if (c === 'X') GB(MAG, -0.98 + k * 0.28, -0.72 + k * 0.28, 9.3 - r * 0.2, 9.48 - r * 0.2, -5.17, -5.11); }));
  B(TEAL, -3.7, 3.7, 9.6, 9.8, -6.8, -5.1);
};
H.back = () => {
  // a pixel INVADER on the back of the cabinet (faces the hub) + a coin door
  const INV = ['..X.....X..', '...X...X...', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...'];
  INV.forEach((row, r) => [...row].forEach((c, k) => { if (c === 'X') GB(CYN, -1.65 + k * 0.3, -1.38 + k * 0.3, 6.5 - r * 0.3, 6.77 - r * 0.3, -6.86, -6.8); }));
  B(DARK2, -0.6, 0.6, 1.2, 2.0, -6.9, -6.8); B(YELS, -0.15, 0.15, 1.5, 1.75, -6.95, -6.88);
  SIDES.forEach((sd) => { B(DARK2, sd * 3.0, sd * 4.0, 0, 0.9, 6.0, 6.9); GB(sd > 0 ? MAG : CYN, sd * 3.2, sd * 3.8, 0.9, 1.05, 6.2, 6.7); });
};
""")

# 6 CANDY: a sweet-shop machine - icing drips + sprinkles, gumdrops, candy-cane towers, cupcakes, a giant lollipop
THEMES[6] = ("Candy", "#ff8cc8", "#1f1520", "[13,9,15]", r"""
const PINK = S(0xff8cc8), PINK2 = S(0xe0609f), MINT = S(0x8ff0d2), MINT2 = S(0x52c9a6), CREAM = S(0xfff3e6), CHOC = S(0x6a3a22), CHOC2 = S(0x4a2614),
  RED = S(0xe8303a), WHT = S(0xffffff), CAKE = S(0xf0b860);
const DECK = CHOC2, DECK2 = CHOC, ROLL = CREAM, ROLL2 = PINK2, BASE = CHOC, BODY = PINK, BODY2 = PINK2, CAP = CREAM,
  TRIM = MINT2, BAR = WHT, BAR2 = MINT2, GRIP = MINT, TOW = MINT, TOW2 = CHOC, HOUS = CHOC2, FRAME_M = CREAM;
const CHERRY = 0xff2a4a, LOLLY = 0xff5ab8;
const SPR = [S(0xff4a4a), S(0x4ad0ff), S(0xffe23a), S(0x8a5aff), S(0x5aff8a)];
H.podDeco = (sd) => {
  for (let i = 0; i < 12; i++) { const z = -4.2 + i * 0.83, h = 0.25 + ((i * 7) % 5) * 0.09; B(CREAM, sd * 3.96, sd * 4.1, 1.22 - h, 1.3, z - 0.3, z + 0.3); } // icing drips
  for (let i = 0; i < 10; i++) { const z = -3.8 + i * 0.95, x = sd * (2.8 + ((i * 3) % 4) * 0.3); C(SPR[i % 5], 0.22, 0.08, 0.08, [x, 1.5, z], [0, (i % 3) * 0.6, 0]); } // sprinkles
  [-2.2, 0.8, 3.6].forEach((z, i) => { const m = [S(0x5aff8a), S(0xffb03a), S(0xb35aff)][i]; B(m, sd * 3.0, sd * 3.5, 1.46, 1.8, z - 0.25, z + 0.25); B(m, sd * 3.08, sd * 3.42, 1.8, 1.95, z - 0.17, z + 0.17); }); // gumdrops
};
H.towerTop = (sd, x, y, z) => {
  for (let k = 0; k < 9; k++) C(k % 2 ? WHT : S(0xff4a6a), 0.08, 0.36, 2.4, [sd * 3.99, 0.9 + k * 0.72, -5.55], [0.45, 0, 0]); // candy-cane stripes
  B(CREAM, x - 0.6, x + 0.6, y, y + 0.22, z - 0.6, z + 0.6);
  vball(x, y + 0.65, z, 0.45, PINK, WHT, 5); // a gumball
};
H.crest = () => {
  B(CHOC, -3.6, 3.6, 8.0, 8.5, -6.6, -5.3);
  for (let x = -3.0; x <= 3.01; x += 1.2) B(CHOC2, x - 0.04, x + 0.04, 8.0, 8.5, -5.33, -5.27); // chocolate-bar squares
  B(WHT, -0.1, 0.1, 8.5, 9.8, -6.0, -5.8); // the lollipop stick
  ringXY(0, 11.0, -5.9, 1.3, 14, 0.42, 0.34, PINK, false); ringXY(0, 11.0, -5.9, 0.85, 10, 0.4, 0.32, WHT, false); ringXY(0, 11.0, -5.9, 0.42, 6, 0.38, 0.3, PINK2, false);
  GC(LOLLY, 0.4, 0.4, 0.36, [0, 11.0, -5.9], [0, 0, PI / 4]);
  SIDES.forEach((sd) => { B(WHT, sd * 2.0 - 0.06, sd * 2.0 + 0.06, 8.5, 9.2, -6.0, -5.88); ringXY(sd * 2.0, 9.6, -5.94, 0.42, 8, 0.24, 0.2, sd > 0 ? MINT : PINK, false); GC(LOLLY, 0.24, 0.24, 0.22, [sd * 2.0, 9.6, -5.94], [0, 0, PI / 4]); });
};
H.back = () => SIDES.forEach((sd) => { // frosted cupcakes with glowing cherries
  const x = sd * 3.45, z = 6.5;
  B(CAKE, x - 0.55, x + 0.55, 0, 0.75, z - 0.55, z + 0.55);
  for (let k = -2; k <= 2; k++) B(S(0xd89a48), x + k * 0.22 - 0.04, x + k * 0.22 + 0.04, 0, 0.76, z - 0.57, z + 0.57);
  B(PINK, x - 0.65, x + 0.65, 0.75, 1.05, z - 0.65, z + 0.65); B(PINK, x - 0.45, x + 0.45, 1.05, 1.35, z - 0.45, z + 0.45); B(PINK2, x - 0.25, x + 0.25, 1.35, 1.55, z - 0.25, z + 0.25);
  GC(CHERRY, 0.3, 0.3, 0.3, [x, 1.75, z], DIA);
});
""")

# 7 TURBO: a carbon race machine - lime panels + shark fins, twin turbines with glowing cores, a race spoiler
THEMES[7] = ("Turbo", "#9cff2a", "#111412", CAM, r"""
const CARB = S(0x24272b), CARB2 = S(0x31353b), CARB3 = S(0x181a1d), LIME = S(0x8fe01e), LIME2 = S(0x5fa312), STEEL = S(0x9aa0a8);
const DECK = CARB3, DECK2 = CARB2, ROLL = STEEL, ROLL2 = CARB3, BASE = CARB3, BODY = CARB, BODY2 = CARB3, CAP = CARB2,
  TRIM = LIME2, BAR = STEEL, BAR2 = CARB3, GRIP = CARB3, TOW = CARB, TOW2 = CARB3, HOUS = CARB3, FRAME_M = CARB2;
const LG = 0x9cff2a, WG = 0xeaffd0;
H.podDeco = (sd) => {
  B(LIME, sd * 3.96, sd * 4.04, 0.55, 1.15, -3.9, 1.5); put(root, slope(0.08, 0.6, 1.4), LIME, [sd * 4.0, 0.85, 2.2], [0, PI, 0]);
  [-3.0, -2.4, -1.8].forEach((z) => B(CARB3, sd * 4.02, sd * 4.08, 0.7, 1.0, z - 0.18, z + 0.18)); // vents
  put(root, slope(0.2, 1.5, 2.6), LIME, [sd * 3.6, 2.21, 3.0], [0, 0, 0]); // a big shark fin, tall at the back
  put(root, slope(0.24, 0.3, 2.7), LIME2, [sd * 3.6, 1.6, 3.0]);
  GB(LG, sd * 4.04, sd * 4.1, 1.12, 1.2, -4.0, 5.2);
};
H.towerTop = (sd, x, y, z) => {
  put(root, slope(0.16, 1.2, 1.8), LIME, [sd * 3.98, 6.6, -5.6], [0, PI, 0]); // blade fins up the towers
  put(root, slope(0.16, 1.0, 1.6), LIME2, [sd * 3.98, 4.0, -5.6], [0, PI, 0]);
  B(CARB2, x - 0.55, x + 0.55, y, y + 0.22, z - 0.55, z + 0.55);
  GB(LG, sd * 2.6, sd * 3.9, 7.0, 7.12, -4.42, -4.34);
};
H.crest = () => { // a race SPOILER on two posts
  SIDES.forEach((sd) => { B(CARB3, sd * 2.6 - 0.15, sd * 2.6 + 0.15, 8.0, 9.0, -6.2, -5.7); put(root, slope(0.12, 0.9, 1.6), LIME, [sd * 4.15, 9.1, -6.0], [0, PI, 0]); });
  B(CARB, -4.2, 4.2, 9.0, 9.25, -6.6, -5.2, [-0.12, 0, 0]);
  B(LIME, -4.2, 4.2, 9.25, 9.32, -6.6, -5.9, [-0.12, 0, 0]);
  put(root, slope(2.2, 0.5, 1.6), CARB2, [0, 8.25, -6.0], [0, PI, 0]); // a hood scoop
  B(CARB3, -0.8, 0.8, 8.05, 8.4, -5.3, -5.2);
};
H.back = () => SIDES.forEach((sd) => { // twin TURBINES on the back corners, glowing cores
  const x = sd * 3.45, y = 1.2, z = 6.55;
  B(CARB3, x - 0.6, x + 0.6, 0, 0.5, z - 0.5, z + 0.5);
  ringXY(x, y, z + 0.1, 0.6, 8, 0.24, 0.9, STEEL, false);
  for (let k = 0; k < 6; k++) C(CARB2, 0.08, 0.85, 0.1, [x, y, z + 0.45], [0, 0, k * PI / 6]);
  GC(LG, 0.4, 0.4, 0.4, [x, y, z + 0.4], [0, 0, PI / 4]);
  GC(WG, 0.2, 0.2, 0.2, [x, y, z + 0.6], [0, 0, PI / 4]);
});
H.fx = () => SIDES.forEach((sd) => fx('body', [sd * 3.45, 1.2, 7.1], 'flame', { color: 0x9cff2a, color2: 0xeaffd0, rate: 10 }));
""")

# 8 ARMY: an olive-drab tank - tank-track pods, camo, ammo crates + sandbags, a red siren + amber beacons, a radio whip
THEMES[8] = ("Army", "#ff3a24", "#1c2214", CAM, r"""
const OLV = S(0x5f6d36), OLV2 = S(0x434d26), CAM1 = S(0x8a9a52), CAM2 = S(0x2f3520), CAM3 = S(0xa8956a), TRK = S(0x26272a), TRK2 = S(0x3a3c40),
  WHL = S(0x55585e), CRATE = S(0x6a5a2e), CRATE2 = S(0x4a3e1e), SAND = S(0xc8b07a), SAND2 = S(0xa8905a);
const DECK = CAM2, DECK2 = TRK, ROLL = WHL, ROLL2 = TRK, BASE = TRK, BODY = OLV, BODY2 = OLV2, CAP = OLV2,
  TRIM = CAM2, BAR = OLV2, BAR2 = TRK, GRIP = TRK, TOW = OLV, TOW2 = OLV2, HOUS = CAM2, FRAME_M = OLV2;
const SIREN = 0xff3a24, AMB = 0xffa21a;
H.podDeco = (sd) => { // a TANK TRACK on the outside: rubber band, treads, road wheels
  B(TRK, sd * 4.0, sd * 4.5, 0, 1.3, -4.3, 5.5);
  for (let z = -4.1; z < 5.4; z += 0.45) B(TRK2, sd * 4.0, sd * 4.56, 1.22, 1.36, z - 0.12, z + 0.12);
  for (let z = -4.1; z < 5.4; z += 0.45) B(TRK2, sd * 4.0, sd * 4.56, -0.0, 0.1, z - 0.12, z + 0.12);
  [-3.2, -1.0, 1.2, 3.4].forEach((z) => { C(WHL, 0.12, 0.8, 0.8, [sd * 4.56, 0.65, z], [PI / 4, 0, 0]); B(TRK, sd * 4.6, sd * 4.66, 0.55, 0.75, z - 0.1, z + 0.1); });
  B(OLV2, sd * 3.9, sd * 4.65, 1.36, 1.52, -4.5, 5.7); // the fender
  [[-3.0, CAM1], [-0.4, CAM2], [2.4, CAM3]].forEach(([z, m]) => B(m, sd * 3.1, sd * 4.0, 1.52, 1.56, z - 0.6, z + 0.5));
};
H.towerTop = (sd, x, y, z) => {
  [[1.2, 2.2, -6.2, -5.4, CAM1], [3.4, 4.6, -5.4, -4.5, CAM2], [5.9, 6.8, -6.5, -5.7, CAM3]].forEach(([y0, y1, z0, z1, m]) => B(m, sd * 3.95, sd * 4.0, y0, y1, z0, z1));
  B(OLV2, x - 0.5, x + 0.5, y, y + 0.25, z - 0.5, z + 0.5);
  GB(AMB, x - 0.3, x + 0.3, y + 0.25, y + 0.65, z - 0.3, z + 0.3);
  B(OLV2, x - 0.36, x + 0.36, y + 0.65, y + 0.75, z - 0.36, z + 0.36);
};
H.crest = () => {
  B(OLV2, -3.4, 3.4, 8.0, 8.5, -6.7, -5.2); // the bunker roof slab
  B(CAM2, -3.5, 3.5, 8.0, 8.08, -6.75, -5.15);
  B(TRK, -0.45, 0.45, 8.5, 8.75, -6.25, -5.65); GB(SIREN, -0.35, 0.35, 8.75, 9.3, -6.15, -5.75); B(TRK, -0.4, 0.4, 9.3, 9.4, -6.2, -5.7);
  B(TRK, 2.6, 2.7, 8.5, 11.5, -6.5, -6.4); // radio whip antenna
  B(CRATE, -2.9, -1.4, 8.5, 9.1, -6.5, -5.6);
};
H.back = () => SIDES.forEach((sd) => {
  B(CRATE, sd * 2.95, sd * 4.05, 0, 0.75, 6.0, 7.0); B(CRATE2, sd * 2.9, sd * 4.1, 0.3, 0.42, 5.95, 7.05); B(S(0xd8c070), sd * 3.3, sd * 3.7, 0.5, 0.6, 7.0, 7.04);
  [[0.75, 1.05], [1.05, 1.35]].forEach(([y0, y1], i) => B(i ? SAND2 : SAND, sd * 3.0, sd * 4.0, y0, y1, 6.1 + i * 0.1, 6.9 - i * 0.1));
  if (sd > 0) { B(TRK2, 3.3, 3.7, 1.35, 2.6, 6.3, 6.7); B(TRK, 3.25, 3.75, 2.6, 2.75, 6.25, 6.75); }
});
H.fx = () => fx('body', [3.5, 2.9, 6.5], 'smoke', { rate: 4 });
""")

# 9 CHROME: a mirror-steel jet machine - a jet nacelle on each pod, blue jet cores, an aero spoiler + light bar
THEMES[9] = ("Chrome", "#3fa8ff", "#101826", CAM, r"""
const CHR = S(0xdfe5ee), CHR2 = S(0xaab4c3), CHR3 = S(0x7d8899), DARK = S(0x262c36), DARK2 = S(0x3a4250);
const DECK = DARK, DECK2 = DARK2, ROLL = CHR, ROLL2 = DARK, BASE = CHR3, BODY = CHR, BODY2 = CHR2, CAP = CHR2,
  TRIM = CHR3, BAR = CHR, BAR2 = DARK2, GRIP = DARK, TOW = CHR, TOW2 = CHR3, HOUS = DARK, FRAME_M = CHR2;
const BL = 0x3fa8ff, BW = 0xbfe8ff;
H.podDeco = (sd) => { // a chrome JET NACELLE on the pod: intake at the front, fins, a glowing nozzle at the back
  const x = sd * 3.3;
  B(CHR2, x - 0.6, x + 0.6, 1.46, 2.5, -1.5, 4.6); B(CHR, x - 0.45, x + 0.45, 1.6, 2.65, -1.4, 4.5);
  B(DARK, x - 0.62, x + 0.62, 1.55, 2.55, -1.62, -1.45); B(CHR3, x - 0.3, x + 0.3, 1.8, 2.3, -1.66, -1.6); // intake
  B(DARK2, x - 0.5, x + 0.5, 1.6, 2.4, 4.6, 5.1); GB(BL, x - 0.34, x + 0.34, 1.76, 2.24, 5.1, 5.18); GB(BW, x - 0.15, x + 0.15, 1.9, 2.1, 5.18, 5.22);
  put(root, slope(0.1, 0.9, 1.4), CHR2, [x, 3.1, 4.0]); // tail fin
  put(root, slope(0.8, 0.1, 1.2), CHR2, [x + sd * 0.8, 2.0, 4.1], [0, 0, 0]);
  GB(BL, sd * 4.04, sd * 4.1, 0.95, 1.05, -4.0, 5.2);
};
H.towerTop = (sd, x, y, z) => {
  put(root, slope(0.2, 2.2, 2.0), CHR2, [sd * 4.05, 5.4, -5.4], [0, PI, 0]); // swept blade
  B(DARK2, x - 0.55, x + 0.55, y, y + 0.2, z - 0.55, z + 0.55);
  GB(BL, sd * 2.6, sd * 3.9, 7.1, 7.2, -4.42, -4.34);
};
H.crest = () => { // an aero spoiler with a blue light bar
  put(root, slope(8.4, 0.8, 1.9), CHR, [0, 8.4, -5.95], [0, PI, 0]);
  B(CHR3, -4.2, 4.2, 8.0, 8.08, -6.9, -5.0);
  GB(BL, -3.4, 3.4, 8.15, 8.3, -5.02, -4.96);
  SIDES.forEach((sd) => put(root, slope(0.14, 1.0, 1.4), CHR2, [sd * 4.1, 8.9, -6.2], [0, PI, 0]));
};
H.back = () => SIDES.forEach((sd) => { B(CHR3, sd * 3.0, sd * 4.0, 0, 0.6, 6.0, 6.9); B(CHR, sd * 3.1, sd * 3.9, 0.6, 0.8, 6.1, 6.8); });
H.fx = () => SIDES.forEach((sd) => fx('body', [sd * 3.3, 2.0, 5.3], 'sparks', { color: 0x3fa8ff, color2: 0xbfe8ff, rate: 6 }));
""")

# 10 BLAZE: a black + orange hot rod - flame licks, chrome exhaust stacks with glowing tips, a supercharger blower
THEMES[10] = ("Blaze", "#ff7a1a", "#1c120c", CAM, r"""
const BLK = S(0x1e1c1f), BLK2 = S(0x2e2a2e), ORG = S(0xff7a1a), ORG2 = S(0xd2550c), YEL = S(0xffc928), CHR = S(0xdfe5ee), CHR2 = S(0xaab4c3);
const DECK = BLK, DECK2 = BLK2, ROLL = CHR, ROLL2 = BLK, BASE = BLK2, BODY = BLK, BODY2 = BLK2, CAP = BLK2,
  TRIM = ORG2, BAR = CHR, BAR2 = BLK2, GRIP = BLK, TOW = BLK, TOW2 = BLK2, HOUS = BLK2, FRAME_M = ORG2;
const OG = 0xff7a1a, YG = 0xffd23a;
const lick = (sd, z, y, len, m) => C(m, 0.06, 0.22, len, [sd * 4.04, y, z + len / 2], [0, 0, 0]); // a flame tongue (stepped)
H.podDeco = (sd) => {
  [[0.5, 4.4, ORG2], [0.72, 3.4, ORG], [0.94, 2.4, YEL], [0.62, 2.0, ORG], [0.84, 1.2, YEL]].forEach(([y, len, m], i) => lick(sd, -4.2 + (i > 2 ? 0.3 : 0), y, len, m));
  C(CHR2, 0.16, 0.16, 6.5, [sd * 4.12, 1.1, 2.2]); // the exhaust header pipe, running back to the stacks
  [-3.0, -2.2].forEach((z) => GB(OG, sd * 3.0, sd * 3.6, 1.46, 1.52, z - 0.25, z + 0.25)); // glowing vents
};
H.towerTop = (sd, x, y, z) => {
  [[1.0, 2.6, ORG2], [1.4, 1.8, ORG], [1.8, 1.0, YEL]].forEach(([y0, h, m]) => B(m, sd * 3.95, sd * 4.0, y0, y0 + h * 2.2, -6.2 + (y0 - 1) * 0.6, -5.8 + (y0 - 1) * 0.3)); // flames up the towers
  B(BLK2, x - 0.55, x + 0.55, y, y + 0.22, z - 0.55, z + 0.55);
};
H.crest = () => { // a supercharger BLOWER with a chrome scoop
  B(CHR2, -1.6, 1.6, 8.0, 8.3, -6.6, -5.3);
  B(BLK2, -1.3, 1.3, 8.3, 9.3, -6.5, -5.4);
  for (let k = 0; k < 5; k++) B(CHR2, -1.36, 1.36, 8.4 + k * 0.18, 8.46 + k * 0.18, -6.55, -5.35); // ribs
  B(CHR, -1.0, 1.0, 9.3, 10.1, -6.3, -5.6); B(CHR2, -1.1, 1.1, 10.1, 10.25, -6.4, -5.5);
  GB(OG, -0.8, 0.8, 9.45, 9.95, -5.62, -5.56);
  SIDES.forEach((sd) => B(CHR, sd * 2.6 - 0.4, sd * 2.6 + 0.4, 8.0, 8.4, -6.3, -5.5));
};
H.back = () => SIDES.forEach((sd) => { // three chrome STACKS on each back corner, glowing tips
  B(BLK2, sd * 3.0, sd * 4.0, 0, 0.6, 6.0, 7.0);
  [[3.2, 6.3, 3.0], [3.75, 6.3, 3.6], [3.45, 6.75, 2.6]].forEach(([x, z, h]) => { B(CHR, sd * x - 0.2, sd * x + 0.2, 0.6, h, z - 0.2, z + 0.2); B(CHR2, sd * x - 0.25, sd * x + 0.25, h - 0.15, h, z - 0.25, z + 0.25); GB(OG, sd * x - 0.15, sd * x + 0.15, h, h + 0.12, z - 0.15, z + 0.15); });
});
H.fx = () => SIDES.forEach((sd) => fx('body', [sd * 3.75, 3.8, 6.3], 'flame', { color: 0xff7a1a, color2: 0xffd23a, rate: 10 }));
""")

# 11 RACER: a red + white race car - slick tyres under fenders, racing stripes, a chequered band, a huge rear wing
THEMES[11] = ("Racer", "#ff2a3a", "#200a0c", CAM2, r"""
const RED = S(0xe0202e), RED2 = S(0x9c1220), WHT = S(0xf4f4f4), BLK = S(0x1b1b1f), BLK2 = S(0x2c2c32), CHR = S(0xc9d0da), YEL = S(0xffd23a);
const DECK = BLK, DECK2 = BLK2, ROLL = CHR, ROLL2 = BLK, BASE = BLK2, BODY = RED, BODY2 = RED2, CAP = RED,
  TRIM = WHT, BAR = CHR, BAR2 = BLK2, GRIP = BLK, TOW = RED, TOW2 = BLK2, HOUS = BLK2, FRAME_M = WHT;
const TL = 0xff2a3a, HL = 0xfff4c0;
const tyre = (x, z) => { C(BLK, 0.9, 1.5, 1.5, [x, 0.75, z], [PI / 8, 0, 0]); C(BLK2, 0.92, 1.5, 1.5, [x, 0.75, z], [-PI / 8, 0, 0]); C(CHR, 0.96, 0.8, 0.8, [x, 0.75, z], [PI / 4, 0, 0]); C(YEL, 1.0, 0.3, 0.3, [x, 0.75, z]); };
H.podDeco = (sd) => {
  [-2.6, 3.6].forEach((z) => { tyre(sd * 4.55, z); B(RED, sd * 4.0, sd * 5.1, 1.5, 1.75, z - 1.0, z + 1.0); put(root, slope(1.1, 0.5, 0.6), RED2, [sd * 4.55, 1.5, z - 1.3], [PI, 0, 0]); put(root, slope(1.1, 0.5, 0.6), RED2, [sd * 4.55, 1.5, z + 1.3], [PI, PI, 0]); }); // tyres under fenders
  B(WHT, sd * 2.9, sd * 3.3, 1.46, 1.5, -4.45, 5.72); B(WHT, sd * 3.5, sd * 3.7, 1.46, 1.5, -4.45, 5.72); // racing stripes
  GB(TL, sd * 3.2, sd * 3.9, 0.7, 1.0, 5.64, 5.72);
};
H.towerTop = (sd, x, y, z) => {
  B(WHT, sd * 3.92, sd * 4.0, 0.5, 7.4, -6.0, -5.6);
  ringXY(sd * 3.99, 4.2, -5.55, 0.5, 8, 0.2, 0.06, WHT, false); // a number roundel (side)
  B(RED2, x - 0.55, x + 0.55, y, y + 0.22, z - 0.55, z + 0.55);
  GB(HL, sd * 2.7, sd * 3.8, 1.6, 1.9, -4.42, -4.36);
};
H.crest = () => {
  stripes(WHT, BLK, -4.0, 4.0, 8.0, 8.25, -5.12, -5.04, false, 0.4); stripes(BLK, WHT, -4.0, 4.0, 8.25, 8.5, -5.12, -5.04, false, 0.4); // chequered band
  B(RED, -3.8, 3.8, 8.0, 8.5, -6.8, -5.12);
  B(WHT, -0.5, 0.5, 8.5, 8.55, -6.8, -5.1); // the stripes run over the roof
  B(WHT, -0.9, 0.9, 8.5, 9.3, -6.2, -5.7); B(BLK, -0.12, 0.12, 8.6, 9.2, -5.71, -5.66); // number board "1"
};
H.big = () => { // a huge two-element REAR WING up on swan-neck posts over the back of the belt
  SIDES.forEach((sd) => { B(BLK2, sd * 3.4 - 0.2, sd * 3.4 + 0.2, 1.46, 9.0, 4.3, 4.7); B(BLK, sd * 3.4 - 0.25, sd * 3.4 + 0.25, 8.6, 9.6, 4.0, 4.9); put(root, slope(0.2, 1.8, 2.2), RED, [sd * 4.9, 9.9, 4.6]); B(RED, sd * 4.8, sd * 5.0, 9.0, 11.0, 3.6, 5.6); });
  B(RED, -4.8, 4.8, 9.6, 9.95, 3.7, 5.3, [0.12, 0, 0]);
  B(WHT, -4.8, 4.8, 10.3, 10.6, 4.4, 5.5, [0.25, 0, 0]);
  B(RED2, -4.8, 4.8, 9.95, 10.0, 3.7, 5.3, [0.12, 0, 0]);
};
H.back = () => SIDES.forEach((sd) => { B(BLK2, sd * 3.0, sd * 4.0, 0, 0.6, 6.0, 6.9); B(CHR, sd * 3.3, sd * 3.7, 0.25, 0.55, 6.9, 7.3); });
""")

# 12 CYBER: a black neon rave rig - circuit lines, speaker stacks joined by a neon truss with an equaliser, antennas
THEMES[12] = ("Cyber", "#ff3ad8", "#0c0a16", CAM2, r"""
const BK = S(0x15131d), BK2 = S(0x262036), GRY = S(0x46405a), PAN = S(0x1f1c2a), MET = S(0x7a7590);
const DECK = BK, DECK2 = BK2, ROLL = MET, ROLL2 = BK, BASE = BK2, BODY = BK, BODY2 = BK2, CAP = BK2,
  TRIM = GRY, BAR = MET, BAR2 = BK2, GRIP = BK, TOW = BK, TOW2 = BK2, HOUS = PAN, FRAME_M = GRY;
const PK = 0xff3ad8, CY = 0x3af0ff, VI = 0x9a5aff;
const circuit = (sd, y, z0, z1, hex) => { GB(hex, sd * 4.04, sd * 4.09, y, y + 0.07, z0, z1); GB(hex, sd * 4.04, sd * 4.09, y, y + 0.3, z1 - 0.07, z1); GC(hex, 0.07, 0.16, 0.16, [sd * 4.07, y + 0.32, z1 - 0.035]); };
const speaker = (x, y, z, s, ring) => { // a woofer facing +Z
  ringXY(x, y, z, 0.42 * s, 8, 0.14 * s, 0.1, ring, true); B(GRY, x - 0.3 * s, x + 0.3 * s, y - 0.3 * s, y + 0.3 * s, z - 0.08, z + 0.02); B(BK, x - 0.12 * s, x + 0.12 * s, y - 0.12 * s, y + 0.12 * s, z, z + 0.06);
};
H.podDeco = (sd) => { circuit(sd, 0.45, -4.0, -1.5, PK); circuit(sd, 0.75, -1.2, 1.8, CY); circuit(sd, 0.5, 2.0, 5.0, PK); GB(VI, sd * 2.46, sd * 4.04, 1.46, 1.52, -4.45, -4.35); };
H.towerTop = (sd, x, y, z) => {
  GB(sd > 0 ? PK : CY, sd * 3.96, sd * 4.01, 0.8, 7.2, -6.0, -5.9); GB(sd > 0 ? PK : CY, sd * 3.96, sd * 4.01, 3.0, 3.07, -6.0, -5.0);
  B(BK2, x - 0.55, x + 0.55, y, y + 0.22, z - 0.55, z + 0.55);
  [-0.25, 0.25].forEach((d, i) => { B(MET, x + d - 0.05, x + d + 0.05, y + 0.22, y + 1.2 + i * 0.5, z - 0.05, z + 0.05); GC(i ? PK : CY, 0.14, 0.14, 0.14, [x + d, y + 1.3 + i * 0.5, z], DIA); }); // antenna spikes
};
H.crest = () => {
  put(root, slope(8.0, 0.6, 1.7), BK2, [0, 8.3, -5.95], [0, PI, 0]); // a visor roof
  GB(PK, -3.6, 3.6, 8.02, 8.1, -5.08, -5.0);
  for (let k = -3; k <= 3; k++) B(GRY, k * 0.5 - 0.1, k * 0.5 + 0.1, 0.4, 1.0, -4.55, -4.48); // a grille nose
};
H.big = () => { // SPEAKER STACKS on the back corners joined by a neon truss carrying an EQUALISER
  SIDES.forEach((sd) => {
    const x = sd * 3.7;
    B(BK2, x - 0.85, x + 0.85, 0, 9.4, 3.9, 5.4);
    [1.6, 3.6, 5.8].forEach((y, i) => speaker(x, y, 5.42, i === 1 ? 1.6 : 1.3, i % 2 ? CY : PK));
    speaker(x, 7.7, 5.42, 0.8, PK);
    B(GRY, x - 0.9, x + 0.9, 9.4, 9.6, 3.85, 5.45);
  });
  [9.6, 10.8].forEach((y) => B(GRY, -4.4, 4.4, y, y + 0.16, 4.5, 4.8));
  for (let k = 0; k < 9; k++) { const x = -3.6 + k * 0.9; C(MET, 0.08, 1.4, 0.08, [x, 10.4, 4.65], [0, 0, k % 2 ? 0.6 : -0.6]); }
  for (let k = 0; k < 7; k++) { const x = -2.7 + k * 0.9, h = [0.6, 1.1, 1.6, 2.0, 1.4, 0.9, 1.3][k]; GB(k % 2 ? CY : PK, x - 0.3, x + 0.3, 10.98, 10.98 + h, 4.55, 4.75); } // the equaliser bars
};
H.fx = () => fx('body', [0, 12.6, 4.65], 'glitter', { color: 0xff3ad8, color2: 0x3af0ff, rate: 8 });
""")

# 13 FROST: a frozen machine - snow drifts + icicles, glowing crystal clusters, CRYSTAL WINGS, a crystal spire crown
THEMES[13] = ("Frost", "#7ff0ff", "#0c1a2c", "[15,10,17]", r"""
const ICE = S(0xa8e4ff), ICE2 = S(0x6cb8ec), ICE3 = S(0x3d7fc4), SNOW = S(0xf2f8ff), STL = S(0xc8d6e6), DEEP = S(0x24477e);
const DECK = DEEP, DECK2 = ICE3, ROLL = STL, ROLL2 = ICE3, BASE = ICE3, BODY = ICE, BODY2 = ICE2, CAP = SNOW,
  TRIM = ICE2, BAR = STL, BAR2 = ICE3, GRIP = ICE3, TOW = ICE, TOW2 = ICE2, HOUS = DEEP, FRAME_M = SNOW;
const CR = 0x7ff0ff, CR2 = 0xc0f8ff;
const cluster = (x, y, z, s) => { shard(CR, x, y, z, 1.3 * s, 0.46 * s); shard(CR2, x - 0.32 * s, y, z + 0.2 * s, 0.85 * s, 0.32 * s, 0.35); shard(CR, x + 0.32 * s, y, z - 0.15 * s, 0.75 * s, 0.3 * s, -0.35); };
H.podDeco = (sd) => {
  [[-4.0, 0.2], [-1.2, 0.3], [1.6, 0.15], [4.0, 0.28]].forEach(([z, h]) => B(SNOW, sd * 2.6, sd * 4.0, 1.46, 1.46 + h, z - 0.9, z + 0.9)); // snow drifts
  for (let i = 0; i < 12; i++) { const z = -4.1 + i * 0.82, L = 0.25 + ((i * 5) % 4) * 0.12; C(ICE, 0.12, L, 0.12, [sd * 4.1, 1.22 - L / 2, z]); } // icicles
  cluster(sd * 3.4, 1.46, -0.2, 0.8);
};
H.towerTop = (sd, x, y, z) => {
  B(SNOW, x - 0.75, x + 0.75, y, y + 0.3, z - 0.8, z + 0.8);
  // CRYSTAL WINGS fanning up + out of the towers: glowing shards between pale ice ones
  for (let i = 0; i < 6; i++) { const a = 0.15 + i * 0.22, L = 4.2 - i * 0.35, ca = Math.cos(a), sa = Math.sin(a), x0 = sd * 3.95, y0 = 5.6 + i * 0.1;
    if (i % 2) C(ICE, L, 0.4, 0.4, [x0 + sd * ca * L / 2, y0 + sa * L / 2, -5.55], [0, 0, sd * a]); else GC(CR, L, 0.36, 0.36, [x0 + sd * ca * L / 2, y0 + sa * L / 2, -5.55], [0, 0, sd * a]);
    GC(CR2, 0.4, 0.4, 0.4, [x0 + sd * ca * (L + 0.1), y0 + sa * (L + 0.1), -5.55], DIA); }
  cluster(x, y + 0.3, z, 0.8);
};
H.crest = () => {
  B(SNOW, -3.6, 3.6, 8.0, 8.4, -6.7, -5.2); B(SNOW, -2.4, 2.4, 8.4, 8.7, -6.5, -5.4);
  for (let i = 0; i < 10; i++) { const x = -3.4 + i * 0.75, L = 0.2 + ((i * 3) % 4) * 0.1; C(ICE, 0.1, L, 0.1, [x, 8.0 - L / 2, -5.0]); }
  shard(CR, 0, 8.7, -5.95, 2.2, 0.7); [-1, 1].forEach((sd) => { shard(CR2, sd * 0.9, 8.7, -5.95, 1.3, 0.45, -sd * 0.25); shard(CR, sd * 1.7, 8.7, -5.95, 0.8, 0.35, -sd * 0.4); });
};
H.back = () => SIDES.forEach((sd) => { B(SNOW, sd * 2.9, sd * 4.1, 0, 0.5, 5.9, 7.0); cluster(sd * 3.5, 0.5, 6.45, 1.0); });
H.fx = () => { fx('body', [0, 11.2, -5.95], 'snow', { rate: 10 }); fx('body', [0, 3.0, 6.45], 'glitter', { color: 0x7ff0ff, color2: 0xffffff, rate: 6 }); };
""")
