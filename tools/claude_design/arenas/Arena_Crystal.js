// META {"name":"Arena_Crystal","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}
// ==== MODEL START
// CRYSTAL BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
ZF_PAD = 0.012; // (anti-flicker: every piece grows by a slightly different hair so flush faces never share a plane - keep this line)

// ===== THE CRYSTAL GOLEM'S ARENA v3 - THE HEART-OF-THE-WORLD GEODE CATHEDRAL =====
// The fight floor is the TABLE OF A COLOSSAL CUT GEM (a hexagonal brilliant: star-facet inlays on the table, a faceted
// crown + glowing girdle + pavilion plunging into a dark crystal LAKE), held in a giant silver RING SETTING - six claw
// prongs rise out of the lake and grip the gem's corners. Round it a CRYSTAL CATHEDRAL: twelve bundled-crystal pillars
// carrying pointed arches, ribs vaulting up to a hanging crystal chandelier. Beyond the arches the GEODE CAVERN: rock
// walls bursting with colossal crystal clusters, five CRYSTAL GOLEMS frozen half-formed in the walls, stalactites and
// stalagmites, an old MINE (a ring of cart track on trestles, carts of crystal, a miners' camp, a tunnel) and two
// CRYSTAL BRIDGES. Above the far side (-Z) floats THE HEART OF THE WORLD: a giant pulsing heart-crystal orbited by
// rings of shards, splitting a beam from the oculus into a PRISM FAN of coloured light, mirrored in the lake.
// Angles (ringOf: x = cos a * r, z = sin a * r): 270 = -Z = the Heart (framed by the grand arch); 0 = the mine tunnel
// bridge; 180 = the miners' camp bridge; golems at 20, 90, 160, 215, 325. Hex corners (prongs) at 30 + 60k.
// Nothing inside r 68 sticks up above y 0.3 (floor inlays only); the vault + chandelier are high overhead (y > 115).
// Pieces (each under 9k triangles, glow included): Body (gem, setting, lake, stalagmites), Heart, Cathedral (pillars +
// arches), Vault (ribs, chandelier, ceiling, stalactites), Walls (rock), Crystals (wall clusters), Golems, Mine.
let SEC = root;
const D2R = Math.PI / 180;
const ROCK = S(0x2a2444), ROCK2 = S(0x3a3158), ROCK3 = S(0x18142c), ROCK4 = S(0x4c4272),
  FLOOR = S(0x26245a), FLOOR2 = S(0x332e78), FLOOR3 = S(0x1e1a48), GEM = S(0x4a38aa), GEM2 = S(0x34288a),
  SETT = S(0x8a92c4), SETT2 = S(0x5c6494), LAKE = S(0x080a24),
  GOL = S(0x56628e), GOL2 = S(0x7480b0), GOL3 = S(0x3c456c),
  WOOD = S(0x5a3a26), WOOD2 = S(0x3c2618), IRON = S(0x4a4a5c), IRON2 = S(0x2e2e3a),
  SC = S(0x2c68e0), SV = S(0x6c3ed0), ST = S(0x12a49e), SM = S(0xa82aa6),
  CY = G(0x16d6ff), VI = G(0x9040ff), MA = G(0xff2ad4), BL = G(0x2d5bff), TE = G(0x12f0b4);
const grp = (par, p, rot) => { const g = new T.Group(); g.position.set(p[0], p[1], p[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
const seg = (par, mat, a, b, w, d) => { // a box from point a to point b
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const m = put(par, box(w, L, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx / L, dy / L, dz / L));
  return m;
};
const gem = (par, mat, s, p) => put(par, box(s, s, s), mat, p, DIA);
const near = (a, b, tol) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < tol;
const polar = (deg, r, y) => [Math.cos(deg * D2R) * r, y, Math.sin(deg * D2R) * r];
// a CRYSTAL: an open hexagonal (or n-sided) prism + a pointed tip, from p along dir
const xtal = (par, mat, p, dir, len, r, n) => {
  n = n || 6;
  const g = new T.Group(); g.position.set(p[0], p[1], p[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize()); par.add(g);
  const L1 = len * 0.72, L2 = len - L1;
  put(g, new T.CylinderGeometry(r * 0.86, r, L1, n, 1, true), mat, [0, L1 / 2, 0]);
  put(g, new T.ConeGeometry(r * 0.86, L2, n, 1, true), mat, [0, L1 + L2 / 2, 0]);
  return g;
};
// a CLUSTER: one big crystal + a spray of smaller ones leaning out round it
const cluster = (par, p, dir, s, ms, k0, nSub) => {
  const d = V(dir[0], dir[1], dir[2]).normalize(), ax = Math.abs(d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
  const u = new T.Vector3().crossVectors(d, ax).normalize(), w = new T.Vector3().crossVectors(d, u);
  xtal(par, ms[0], p, dir, s, s * 0.15, 6);
  const n = nSub ?? 5;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 6.283 + k0, lean = 0.4 + ((i + Math.floor(k0 * 3)) % 3) * 0.17;
    const o = u.clone().multiplyScalar(Math.cos(t)).add(w.clone().multiplyScalar(Math.sin(t)));
    const dd = d.clone().add(o.clone().multiplyScalar(lean));
    xtal(par, ms[(i + 1) % ms.length], [p[0] + o.x * s * 0.13, p[1] + o.y * s * 0.13, p[2] + o.z * s * 0.13], [dd.x, dd.y, dd.z], s * (0.42 + ((i * 7) % 4) * 0.1), s * 0.09, 4);
  }
};
const PAL = [[CY, SC, BL, CY], [VI, SV, MA, VI], [TE, ST, CY, TE], [MA, SM, VI, MA], [BL, SC, VI, BL], [SC, CY, ST, BL], [SV, VI, BL, MA]];
const SOL = [SC, SV, ST, SM];
const HEART = [0, 124, -205], HS = 2.0; // (the heart is drawn at 2x)

// =============================== BODY: THE CUT GEM IN ITS SETTING ===============================
// the TABLE (playable floor, top y = 0): a hexagon, corners at 30 + 60k, apothem 65.8 (covers the round r 64 floor)
ZF_PAD = 0; // (the table's inlays are layered by hand under the y 0.3 cap: lines that cross sit at different heights)
put(SEC, new T.CylinderGeometry(76, 76, 2, 6), FLOOR, [0, -1, 0]);
put(SEC, new T.CylinderGeometry(54, 54, 0.08, 6), FLOOR2, [0, 0.04, 0], [0, Math.PI / 6, 0]);   // star-cut inner table, turned 30
put(SEC, new T.CylinderGeometry(30, 30, 0.08, 6), FLOOR3, [0, 0.08, 0]);
const fline = (mat, a, b, y, w) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); put(SEC, box(L + w * 0.5, 0.1, w), mat, [(a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2], [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0]); };
for (let k = 0; k < 6; k++) {
  const ca = 30 + k * 60, ia = k * 60;                                                    // outer corner / inner (turned) corner
  fline(k % 2 ? VI : CY, polar(ia, 54, 0), polar(ca, 75, 0), 0.1, 0.9);                    // star facets
  fline(k % 2 ? CY : VI, polar(ia, 54, 0), polar(ca - 60, 75, 0), 0.115, 0.9);
  fline(BL, polar(ia, 54, 0), polar(ia + 60, 54, 0), 0.135, 0.8);                           // the inner table outline
  fline(TE, polar(ca, 30, 0), polar(ca + 60, 30, 0), 0.14, 0.7);
  fline(k % 2 ? BL : VI, polar(ca, 9, 0), polar(ca, 29, 0), 0.125, 0.6);                    // spokes to the heart emblem
  fline(VI, polar(ia, 30, 0), polar(ia, 52, 0), 0.12, 0.5);
  fline(SC, polar(ca, 75.2, 0), polar(ca + 60, 75.2, 0), 0.05, 1.6);                       // the table's bright edge
  put(SEC, box(2.6, 0.14, 2.6), k % 2 ? MA : TE, polar(ia, 54, 0.14), [0, Math.PI / 4 - ia * D2R, 0]); // jewels at the star points
  put(SEC, box(1.8, 0.16, 1.8), CY, polar(ca, 30, 0.14), [0, Math.PI / 4, 0]);
}
// the HEART-CRYSTAL emblem in the middle (a hex gem inlay + a ring of chips)
put(SEC, new T.CylinderGeometry(7, 7, 0.1, 6), MA, [0, 0.17, 0]);
put(SEC, new T.CylinderGeometry(3.6, 3.6, 0.1, 6), VI, [0, 0.24, 0], [0, Math.PI / 6, 0]);
ringOf(12, 11, (x, z, a, i) => put(SEC, box(1.4, 0.12, 2.6), i % 2 ? CY : TE, [x, 0.135, z], [0, -a, 0]));
ZF_PAD = 0.012;
// the CROWN (faceted bevel down to the girdle), the glowing GIRDLE, the PAVILION plunging into the lake
put(SEC, new T.CylinderGeometry(76, 88, 9, 6), GEM, [0, -6.5, 0]);
put(SEC, new T.CylinderGeometry(88.6, 88.6, 3.4, 6), TE, [0, -12.6, 0]);
put(SEC, new T.ConeGeometry(88, 96, 6), GEM2, [0, -14.3 - 48, 0], [Math.PI, 0, 0]);
for (let k = 0; k < 6; k++) {
  const ca = 30 + k * 60, ma = ca + 30;
  seg(SEC, CY, polar(ca, 76.3, -2), polar(ca, 88.3, -11), 0.9, 0.9);                       // crown edges
  seg(SEC, VI, polar(ca, 87.6, -14.5), polar(ca, 66, -38.6), 1, 1);                         // pavilion edges (above the water)
  seg(SEC, k % 2 ? BL : VI, polar(ma, 78.5, -3.6), polar(ma, 77.6, -10.4), 0.5, 10);       // a glowing crown facet stripe
}
// the RING SETTING: six silver claw PRONGS rising from the lake, curling over the gem's corners
for (let k = 0; k < 6; k++) {
  const ca = 30 + k * 60, g = grp(SEC, [0, 0, 0], [0, -ca * D2R, 0]);
  const P = [[118, -42], [108, -22], [99, -8], [93, 6], [86, 13], [80, 10], [78.5, 3]];
  for (let j = 0; j < P.length - 1; j++) { seg(g, j % 2 ? SETT : SETT2, [P[j][0], P[j][1], 0], [P[j + 1][0], P[j + 1][1], 0], 13 - j * 0.9, 15 - j * 1.1); }
  for (let j = 1; j < P.length - 2; j++) seg(g, j % 2 ? CY : TE, [P[j][0] + 6.4 - j * 0.4, P[j][1], 0], [P[j + 1][0] + 6 - j * 0.4, P[j + 1][1], 0], 0.6, 2.2);
  gem(g, MA, 5, [95, 9, 0]);                                                              // a jewel on each claw
  bx(g, SETT2, 104, 132, -44, -30, -14, 14);                                              // the shank meeting the band below
}
// the LAKE + the glow mirrored in it
put(SEC, new T.CylinderGeometry(300, 300, 2, 48), LAKE, [0, -41, 0]);
ringOf(40, 104, (x, z, a, i) => { if (i % 3 !== 2) put(SEC, box(1, 0.1, 9 + (i % 4) * 3), i % 2 ? CY : BL, [x, -39.9, z], [0, -a, 0]); });
ringOf(52, 128, (x, z, a, i) => { if (i % 2) put(SEC, box(0.8, 0.1, 7 + (i % 3) * 3), i % 4 === 1 ? VI : TE, [x, -39.9, z], [0, -a, 0]); });
for (let k = 0; k < 16; k++) { const z = -124 - k * 9, w = 26 - Math.abs(k - 6) * 1.6; if (w > 2) put(SEC, box(w, 0.1, 2.2), k % 3 === 0 ? CY : k % 2 ? MA : VI, [((k * 7) % 5 - 2) * 1.5, -39.85, z]); }
// STALAGMITES rising out of the lake: rock spires tipped with crystal clusters
for (let k = 0; k < 18; k++) {
  const deg = k * 20 + 7 + (k % 3) * 4; if (near(deg, 0, 8) || near(deg, 180, 8)) continue;
  const r = k % 2 ? 122 : 178, h = 26 + (k * 7) % 4 * 9, p = polar(deg, r, -40);
  put(SEC, new T.ConeGeometry(9 + (k % 3) * 2, h, 5), k % 2 ? ROCK2 : ROCK, [p[0], -40 + h / 2, p[2]], [0, k, 0]);
  cluster(SEC, [p[0], -40 + h * 0.62, p[2]], [-p[0] * 0.002, 1, -p[2] * 0.002], 18 + (k % 3) * 6, PAL[k % PAL.length], k * 0.7, 3);
}

// =============================== THE HEART OF THE WORLD (-Z, floating) ===============================
SEC = joint('Heart', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
{
  const H = grp(SEC, HEART); H.scale.set(HS, HS, HS);
  put(H, new T.ConeGeometry(13, 24, 6), MA, [0, 12, 0]);                                    // the blazing core
  put(H, new T.ConeGeometry(13, 24, 6), MA, [0, -12, 0], [Math.PI, 0, 0]);
  for (let k = 0; k < 6; k++) {                                                            // the faceted shell (gaps show the core)
    const g = grp(H, [0, 0, 0], [0, -(k * 60 + 30) * D2R, 0]);
    put(g, box(2.4, 30, 9.5), k % 2 ? CY : BL, [18, 13, 0], [0, 0, 0.55]);
    put(g, box(2.4, 30, 9.5), k % 2 ? BL : CY, [18, -13, 0], [0, 0, -0.55]);
    put(g, box(3, 3, 15), SC, [21.5, 0, 0]);                                               // the shell's girdle
  }
  xtal(H, VI, [0, 20, 0], [0, 1, 0], 34, 5, 6);                                             // spikes top + bottom
  xtal(H, VI, [0, -20, 0], [0, -1, 0], 40, 5, 6);
  // three tilted ORBIT RINGS of shards + big satellite crystals
  [[31, 22, [0.5, 0, 0.2], CY], [38, 26, [-0.35, 0.6, 0.55], VI], [45, 30, [0.15, 1.2, -0.6], TE]].forEach(([r, n, rot, m], ri) => {
    const g = grp(H, [0, 0, 0], rot);
    ringOf(n, r, (x, z, a, i) => gem(g, i % 3 === 0 ? MA : m, 2.4 + (i % 3) * 1.1, [x, 0, z]));
    ringOf(3, r, (x, z, a, i) => xtal(g, ri === 1 ? CY : VI, [x, -5, z], [-Math.sin(a), 0.25, Math.cos(a)], 14, 2.6, 6));
  });
  ringOf(32, 30, (x, z, a, i) => put(H, box(1, 0.6, 5.4), i % 2 ? MA : VI, [x, 0, z], [0, -a, 0])); // the pulse ring
  // the floating rock island under it, crystals reaching up, energy tethers
  const I = grp(SEC, [HEART[0], HEART[1] - 92, HEART[2]]); I.scale.set(1.3, 1.3, 1.3);
  bx(I, ROCK2, -22, 22, -5, 4, -18, 18); bx(I, ROCK, -15, 15, -13, -4, -13, 13);
  put(I, new T.ConeGeometry(14, 40, 5), ROCK3, [0, -32, 0], [Math.PI, 0, 0]);
  xtal(I, CY, [0, -50, 0], [0, -1, 0], 16, 3, 6);
  [[0, 0, 26, CY], [-11, 6, 18, VI], [12, -5, 20, BL], [6, 10, 14, TE], [-9, -9, 15, MA]].forEach(([x, z, s, m], i) => {
    xtal(I, m, [x, 3, z], [x * 0.02, 1, z * 0.02], s, 3.2, 6);
    if (i < 3) seg(SEC, m, [HEART[0] + x * 1.3, HEART[1] - 92 + (3 + s) * 1.3, HEART[2] + z * 1.3], [HEART[0] + x * 0.3, HEART[1] - 40, HEART[2] + z * 0.3], 0.8, 0.8);
  });
  // PRISMATIC LIGHT: a beam down from the oculus into the heart, a fan of coloured beams out the other side
  seg(SEC, CY, [0, 260, -150], [0, HEART[1] + 50, HEART[2] + 6], 3.6, 3.6);
  seg(SEC, BL, [7, 260, -150], [3, HEART[1] + 50, HEART[2] + 6], 1.6, 1.6);
  [[-150, -40, -240, TE], [-80, -40, -285, CY], [0, -40, -300, BL], [80, -40, -285, VI], [150, -40, -240, MA]].forEach(([x, y, z, m]) => {
    seg(SEC, m, [HEART[0], HEART[1] - 26, HEART[2] - 8], [x, y + 2, z], 3.8, 3.8);
    put(SEC, box(16, 0.1, 16), m, [x, -39.8, z], [0, Math.PI / 4, 0]);                      // where it strikes the lake
  });
  for (let k = 0; k < 14; k++) { const a = rnd() * 6.283, d = 105 + rnd() * 50; gem(SEC, k % 3 ? (k % 2 ? CY : VI) : MA, 1.6 + rnd() * 2.4, [HEART[0] + Math.cos(a) * d, HEART[1] + (rnd() - 0.5) * 90, HEART[2] - 20 + Math.sin(a) * d * 0.4]); }
}

// =============================== THE CRYSTAL CATHEDRAL: pillars + pointed arches ===============================
SEC = joint('Cathedral', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const PR = 100, PTOP = 116, PA = (i) => 15 + i * 30, OPEN = (i) => PA(i) === 255 || PA(i) === 285;
for (let i = 0; i < 12; i++) {
  if (OPEN(i)) continue;
  const deg = PA(i), g = grp(SEC, polar(deg, PR, 0), [0, -deg * D2R, 0]), pm = PAL[i % PAL.length];
  bx(g, ROCK2, -10, 10, -44, -32, -10, 10); bx(g, ROCK4, -8, 8, -32, -26, -8, 8);           // plinth (in the lake)
  put(g, new T.CylinderGeometry(5.5, 6.5, PTOP + 26, 6), ROCK, [0, (PTOP - 26) / 2, 0]);    // the stone core
  [[5.6, 0], [-5.6, 0], [0, 5.6], [0, -5.6]].forEach(([dx, dz], j) => xtal(g, j === 0 ? pm[0] : SOL[(i + j) % 4], [dx, -26, dz], [dx * 0.004, 1, dz * 0.004], PTOP + 18 - j * 7, 3.8, 6));
  // the collars: just wide enough to WRAP the four leaning crystals at their height (the old 8.5 ones were cut
  // through - the crystals' sides stuck out of every face): widest crystal edge in the band + 0.25
  const collar = (y) => { let m = 8.5; for (let j = 0; j < 4; j++) { const len = PTOP + 18 - j * 7, L1 = len * 0.72; [y, y + 3.4].forEach((yy) => { const t = yy + 26; if (t > len) return; const r = t < L1 ? 3.8 * (1 - 0.14 * t / L1) : 3.8 * 0.86 * (1 - (t - L1) / (len - L1)); m = Math.max(m, 5.6 + 0.0224 * t + r + 0.25); }); } return m; };
  [-6, 34, 74].forEach((y, j) => { const hw = collar(y); bx(g, j === 1 ? SETT2 : ROCK4, -hw, hw, y, y + 3.4, -hw, hw); });
  bx(g, ROCK4, -10, 10, PTOP - 6, PTOP, -10, 10); bx(g, SETT2, -12, 12, PTOP, PTOP + 3, -12, 12);
  gem(g, i % 2 ? MA : CY, 4, [-10.6, PTOP - 3, 0]);
  cluster(g, [0, PTOP + 3, 0], [0.25, 1, 0], 26 + (i % 3) * 6, pm, i, 4);                    // a crystal finial (leans outward)
}
// the pointed ARCHES between neighbouring pillars (equilateral gothic arch: each half an arc centred on the far spring)
for (let i = 0; i < 12; i++) {
  if (OPEN(i)) continue;
  const grand = PA(i) === 225, A = polar(PA(i), PR, PTOP + 3), B = polar(PA(i + (grand ? 3 : 1)), PR, PTOP + 3);
  const sp = Math.hypot(B[0] - A[0], B[2] - A[2]), ux = (B[0] - A[0]) / sp, uz = (B[2] - A[2]) / sp;
  const rise = grand ? 0.62 : 1;
  const half = (S0, S1, dirSign) => { // arc centred at S1 from S0, swinging up 60 deg
    const pts = [];
    const N = grand ? 10 : 6; pts.length = 0;
    for (let t = 0; t <= N; t++) { const th = (t / N) * Math.PI / 3; const along = sp - sp * Math.cos(th); pts.push([S0[0] + ux * dirSign * along, S0[1] + sp * Math.sin(th) * rise, S0[2] + uz * dirSign * along]); }
    for (let t = 0; t < N; t++) {
      seg(SEC, t % 2 ? ROCK2 : ROCK4, pts[t], pts[t + 1], (grand ? 8 : 5) + (t % 2 ? 0 : 0.2), (grand ? 10 : 6.5) + (t % 2 ? 0 : 0.2)); // (alternate stones a hair fatter: their overlaps never share a face)
      seg(SEC, i % 2 ? CY : VI, [pts[t][0] * 0.97, pts[t][1] - 2.8, pts[t][2] * 0.97], [pts[t + 1][0] * 0.97, pts[t + 1][1] - 2.8, pts[t + 1][2] * 0.97], 0.8, 0.8);
    }
    if (grand) for (let t = 1; t < N; t += 2) gem(SEC, t % 4 === 1 ? MA : CY, 4.6, [pts[t][0] * 0.95, pts[t][1] - 5, pts[t][2] * 0.95]);
    return pts[N];
  };
  const apex = half(A, B, 1); half(B, A, -1);
  xtal(SEC, grand ? MA : (i % 2 ? CY : VI), [apex[0], apex[1] - 1, apex[2]], [0, -1, 0], grand ? 18 : 12, grand ? 3.4 : 2.4, 6);
  gem(SEC, i % 2 ? TE : MA, grand ? 7 : 4.4, [apex[0], apex[1] + 3, apex[2]]);
}

// =============================== THE VAULT: ribs, chandelier, ceiling, stalactites ===============================
SEC = joint('Vault', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const VTOP = 196;
for (let i = 0; i < 12; i++) {
  if (OPEN(i)) continue;
  const deg = PA(i); let prev = null;
  for (let t = 0; t <= 7; t++) {
    const ph = (t / 7) * Math.PI / 2, r = PR * Math.cos(ph) + 4 * (1 - Math.cos(ph)), y = PTOP + 6 + (VTOP - PTOP - 6) * Math.sin(ph);
    const p = polar(deg, r, y);
    if (prev) { seg(SEC, t % 2 ? ROCK2 : ROCK, prev, p, 4.4, 5.6); seg(SEC, i % 2 ? BL : VI, [prev[0] * 0.985, prev[1] - 2.6, prev[2] * 0.985], [p[0] * 0.985, p[1] - 2.6, p[2] * 0.985], 0.7, 0.7); }
    if (t === 3) xtal(SEC, i % 2 ? CY : TE, [p[0], p[1] - 2, p[2]], [0, -1, 0], 10, 1.8, 4);
    prev = p;
  }
}
// the boss of the vault: a stone ring + a colossal CHANDELIER of crystals hanging point-down
put(SEC, new T.CylinderGeometry(14, 16, 8, 12), ROCK4, [0, VTOP, 0]);
put(SEC, new T.CylinderGeometry(16.5, 16.5, 2, 12), SETT2, [0, VTOP - 4, 0]);
cluster(SEC, [0, VTOP - 4, 0], [0, -1, 0], 52, [MA, VI, CY, BL, TE, VI], 0.3, 7);
ringOf(8, 26, (x, z, a, i) => xtal(SEC, i % 2 ? CY : VI, [x, VTOP - 8, z], [x * 0.01, -1, z * 0.01], 18 + (i % 3) * 6, 2.4, 4));
// the CEILING round the oculus + STALACTITES of rock tipped with crystal
ringOf(20, 190, (x, z, a, i) => { const g = grp(SEC, [0, 0, 0], [0, -a, 0]); put(g, box(80, 18, 66), i % 2 ? ROCK : ROCK3, [190, 196 + (i % 3) * 5, 0], [0, 0, -0.22]); });
for (let k = 0; k < 34; k++) {
  const deg = k * (360 / 34) + (k % 3) * 3, r = 140 + ((k * 37) % 70), len = 24 + ((k * 13) % 5) * 10, top = 186 + (r - 140) * 0.18;
  const p = polar(deg, r, top);
  put(SEC, new T.ConeGeometry(6 + (k % 3) * 2, len, 5), k % 2 ? ROCK2 : ROCK, [p[0], top - len / 2, p[2]], [Math.PI, k, 0]);
  xtal(SEC, PAL[k % PAL.length][0], [p[0], top - len * 0.75, p[2]], [0, -1, 0], len * 0.55, 2.6, 6);
}

// =============================== THE CAVERN WALLS (rock) ===============================
SEC = joint('Walls', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const WR = 226, ROCKS = [ROCK, ROCK2, ROCK3, ROCK4];
for (let i = 0; i < 40; i++) {
  const a = (i / 40) * Math.PI * 2, deg = i * 9, g = grp(SEC, [0, 0, 0], [0, -a, 0]);
  const w = 42 + (i % 3) * 8; let y = -44, ww = w;
  const H = 210 + ((i * 7) % 5) * 8;
  for (let k = 0; k < 5; k++) {
    const hh = H / 5 + (k === 0 ? 8 : 0);
    put(g, box(ww * 0.8, hh, ww), ROCKS[(i + k) % 4], [WR + 8 + k * 3 + (k % 2) * 4, y + hh / 2, ((i + k) % 3 - 1) * 4], [((i + k) % 3 - 1) * 0.08, ((i * 3 + k) % 5 - 2) * 0.12, (k % 2 ? 0.06 : -0.08)]);
    y += hh; ww *= 0.9;
  }
  // ledges + rubble at the foot
  if (i % 2) bx(g, ROCKS[(i + 2) % 4], WR - 22, WR - 2, -42, -30 + (i % 4) * 4, -12, 12, [0, (i % 3) * 0.2, 0]);
  // glowing veins down the face
  if (i % 3 === 0) seg(g, PAL[i % PAL.length][0], [WR - 9, -30, (i % 5) * 3 - 6], [WR - 9 + 4, 120, (i % 5) * 3 - 12], 1.2, 1.4);
}
// the MINE TUNNEL mouth at 0 (dark opening in a timber portal, the bridge runs into it)
{
  const g = grp(SEC, [0, 0, 0], []);
  bx(g, ROCK3, WR - 18, WR + 6, -2, 26, -14, 14);
  [-1, 1].forEach((sd) => { bx(g, WOOD, WR - 22, WR - 18, -2, 28, sd * 13 - 2, sd * 13 + 2); seg(g, WOOD2, [WR - 21, 18, sd * 13], [WR - 21, 27, sd * 6], 2, 2); put(g, box(2, 3, 2), CY, [WR - 24, 22, sd * 13], DIA); });
  bx(g, WOOD, WR - 23, WR - 17, 27, 31, -16, 16);
}

// =============================== THE WALL CRYSTALS (colossal clusters) ===============================
SEC = joint('Crystals', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const GOLEMS = [20, 90, 160, 215, 325];
for (let i = 0; i < 40; i++) {
  const deg = i * 9 + 4; if (GOLEMS.some((gd) => near(deg, gd, 9)) || near(deg, 0, 6)) continue;
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  for (let k = 0; k < 2; k++) {
    const y = k === 0 ? -6 + (i * 17) % 40 : 70 + (i * 23) % 60, r = WR - 12 - k * 4, sz = k === 0 ? 34 + (i % 4) * 8 : 26 + (i % 3) * 8;
    cluster(SEC, [c * r, y, s * r], [-c, 0.55 + k * 0.3 + (i % 3) * 0.15, -s], sz, PAL[(i + k * 3) % PAL.length], i * 0.9 + k, k === 0 ? 5 : 4);
  }
}
// colossal crystals growing out of the lake at the foot of the walls, leaning in over the water
for (let i = 0; i < 14; i++) {
  const deg = i * (360 / 14) + 12; if (GOLEMS.some((gd) => near(deg, gd, 8)) || near(deg, 0, 10) || near(deg, 180, 10)) continue;
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), r = 200;
  cluster(SEC, [c * r, -42, s * r], [-c * 0.42, 1, -s * 0.42], 90 + (i % 3) * 22, PAL[(i + 2) % PAL.length], i * 1.3, 5);
}

// =============================== THE CRYSTAL GOLEMS, frozen half-formed in the walls ===============================
SEC = joint('Golems', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
GOLEMS.forEach((deg, gi) => {
  const g = grp(SEC, polar(deg, 206, -22), [0, -deg * D2R, 0]); g.scale.set(1.45, 1.45, 1.45);
  const pm = PAL[gi % PAL.length], sd = gi % 2 ? 1 : -1;                                  // sd = the side of the formed arm
  // the hips sunk into the wall, the torso leaning out of it
  bx(g, GOL3, -6, 18, -8, 14, -20, 20);
  bx(g, GOL, -10, 12, 12, 34, -22, 22);
  bx(g, GOL, -12, 10, 32, 54, -26, 26, [0, 0, 0.06]);
  bx(g, GOL2, -14.5, -10, 26, 50, -17, 17, [0, 0, 0.06]);                                  // the chest plate
  gem(g, MA, 11, [-15, 38, 0]); gem(g, pm[0], 5, [-19, 38, 0]);                           // the heart-gem
  [[-1, 0], [1, 0], [0, -1]].forEach(([a, b]) => seg(g, pm[0], [-15.2, 38 + b * 5, a * 5], [-14.4, 38 + b * 16, a * 15], 0.8, 1.4)); // veins from it
  // shoulders + pauldron plates
  [-1, 1].forEach((s2) => { bx(g, GOL2, -9, 9, 46, 60, s2 * 26 - 9, s2 * 26 + 9); bx(g, GOL3, -10, 10, 58, 62, s2 * 26 - 10, s2 * 26 + 10); });
  // the formed arm reaching out of the wall toward the arena, its fist on a ledge
  seg(g, GOL, [-2, 52, sd * 28], [-14, 30, sd * 34], 13, 13);
  bx(g, GOL2, -20, -8, 24, 36, sd * 34 - 7, sd * 34 + 7);                                  // elbow
  seg(g, GOL, [-14, 30, sd * 34], [-26, 14, sd * 30], 12, 12);
  bx(g, GOL2, -34, -18, 2, 16, sd * 30 - 9, sd * 30 + 9);                                  // the fist
  [-5, 0, 5].forEach((fz) => bx(g, GOL3, -35, -33.4, 6, 14, sd * 30 + fz - 2, sd * 30 + fz + 2));
  bx(g, ROCK2, -40, -10, -6, 2, sd * 30 - 14, sd * 30 + 14);                               // the ledge
  seg(g, pm[1], [-20, 33, sd * 34 - 6.6], [-26, 16, sd * 30 - 8.6], 0.8, 0.8);
  // the UNFORMED arm: still rock, cracking apart, crystals bursting out of it
  [[-4, 50, 32, 14, 0.3], [-10, 38, 38, 12, -0.4], [-6, 24, 42, 13, 0.5], [2, 12, 40, 15, 0.2]].forEach(([x, y, z, s3, r], v) => put(g, box(s3, s3 * 0.9, s3), v % 2 ? ROCK : ROCK2, [x, y, -sd * z], [r, r * 2, r]));
  cluster(g, [-6, 40, -sd * 40], [-0.6, 0.8, -sd * 0.6], 22, pm, gi, 3);
  // the HEAD: a heavy brow, glowing slit eyes, a jaw; crystals growing up out of the skull
  bx(g, GOL3, -6, 6, 58, 66, -8, 8);
  bx(g, GOL, -16, 2, 62, 80, -11, 11);
  bx(g, GOL2, -19, -12, 73, 79, -12.5, 12.5, [0, 0, -0.12]);                               // brow
  bx(g, GOL2, -19, -9, 60, 67, -8, 8);                                                     // jaw
  [-1, 1].forEach((s2) => bx(g, pm[0] === MA ? TE : MA, -18.7, -16.3, 69.5, 72, s2 * 6 - 3.2, s2 * 6 + 3.2, [0, 0, -0.1]));
  bx(g, ROCK3, -16.6, -16, 67, 69.5, -9, 9);                                               // shadow under the brow
  cluster(g, [-6, 80, 0], [-0.2, 1, 0], 26, pm, gi * 2, 4);
  xtal(g, pm[1], [0, 76, 9], [0.1, 0.9, 0.5], 16, 2.6, 6); xtal(g, pm[2], [0, 76, -9], [0.1, 0.9, -0.5], 13, 2.4, 6);
  cluster(g, [4, 60, sd * 26], [0.1, 1, sd * 0.4], 20, pm, gi + 1, 3);                      // crystals from the formed shoulder
  // rock + crystal rubble where the body is still part of the wall
  for (let k = 0; k < 6; k++) put(g, box(10 + (k % 3) * 4, 8 + (k % 2) * 6, 10 + (k % 3) * 3), ROCKS[k % 4], [6 + (k % 3) * 4, -4 + (k * 13) % 30, (k - 2.5) * 9], [k * 0.3, k * 0.5, k * 0.2]);
});

// =============================== THE OLD MINE: track ring on trestles, carts, camp, CRYSTAL BRIDGES ===============================
SEC = joint('Mine', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const TR = 150, TY = -16, BREAK = (deg) => near(deg, 240, 7);
for (let k = 0; k < 120; k++) {                                                           // sleepers + rails
  const deg = k * 3; if (BREAK(deg)) continue;
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);
  bx(g, k % 2 ? WOOD : WOOD2, TR - 6.5, TR + 6.5, TY - 1.4, TY, -1.3, 1.3);
  if (k % 2 === 0) [-4, 4].forEach((o) => { const a1 = deg * D2R, a2 = (deg + 6) * D2R; if (BREAK(deg + 6)) return; seg(SEC, IRON, [Math.cos(a1) * (TR + o), TY + 0.6, Math.sin(a1) * (TR + o)], [Math.cos(a2) * (TR + o), TY + 0.6, Math.sin(a2) * (TR + o)], 1, 1.2); });
}
for (let k = 0; k < 30; k++) {                                                            // trestles down into the lake
  const deg = k * 12 + 6; if (BREAK(deg) || near(deg, 270, 4)) continue;
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);
  [-5.5, 5.5].forEach((o) => bx(g, WOOD2, TR + o - 1, TR + o + 1, -42, TY - 1.4, -1, 1));
  bx(g, WOOD, TR - 7, TR + 7, TY - 9, TY - 7, -1.2, 1.2);
  seg(g, WOOD, [TR - 5.5, -40, 0], [TR + 5.5, TY - 8, 0], 1, 1);
  if (k % 3 === 0) { bx(g, WOOD2, TR + 7, TR + 8.6, TY, TY + 12, -0.8, 0.8); bx(g, IRON2, TR + 3.6, TR + 9, TY + 12, TY + 13, -0.6, 0.6); gem(g, k % 2 ? CY : TE, 2.2, [TR + 4, TY + 10.4, 0]); } // crystal lanterns
}
// the broken span: dangling rails + a cart tipped over the edge, its crystals spilling into the lake
{
  [-4, 4].forEach((o, j) => { seg(SEC, IRON, polar(233, TR + o, TY + 0.6), polar(236 + j, TR + o + 3, TY - 14), 1, 1.2); seg(SEC, IRON, polar(247, TR + o, TY + 0.6), polar(244 - j, TR + o - 2, TY - 10), 1, 1.2); });
  const g = grp(SEC, polar(236, TR + 2, TY - 9), [0.9, -236 * D2R, 0.5]);
  bx(g, IRON2, -5, 5, -3, 3, -4, 4); bx(g, IRON, -5.4, 5.4, 2.2, 3.4, -4.4, 4.4);
  [[-2, 3, 0, CY], [2, 3, 1, VI], [0, 4, -2, MA]].forEach(([x, y, z, m]) => xtal(g, m, [x, y, z], [x * 0.2, 1, z * 0.2], 6, 1.4, 4));
  for (let k = 0; k < 6; k++) gem(SEC, k % 2 ? CY : VI, 1.6 + (k % 3), [Math.cos(238 * D2R) * (TR + (k % 3) * 3), -26 - k * 2.4, Math.sin(238 * D2R) * (TR + (k % 3) * 3) + (k % 2) * 3]);
}
// mine CARTS loaded with crystal, parked round the ring
[40, 125, 200, 300].forEach((deg, ci) => {
  const g = grp(SEC, polar(deg, TR, TY + 1.25), [0, -deg * D2R, 0]); // (wheels ON the rails, not through them)
  bx(g, IRON2, -4.6, 4.6, 1.4, 7.4, -5.6, 5.6); bx(g, IRON, -5, 5, 6.6, 7.8, -6, 6);
  bx(g, IRON, -5.2, 5.2, 3, 4.2, -5.9, 5.9);
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => bx(g, ROCK3, a * 4 - 1.4, a * 4 + 1.4, 0, 2.8, b * 3.6 - 0.8, b * 3.6 + 0.8)));
  const pm = PAL[ci % PAL.length];
  [[-2, -2], [2, 1], [0, 3], [-1, 2], [2, -3]].forEach(([x, z], j) => xtal(g, pm[j % 4], [x, 6, z], [x * 0.15, 1, z * 0.15], 7 + (j % 3) * 2, 1.5, 4));
});
// the CRYSTAL BRIDGES out from the gem's edge (0 -> the tunnel, 180 -> the miners' camp), on crystal arches
[0, 180].forEach((deg, bi) => {
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);
  for (let k = 0; k < 17; k++) {
    const x0 = 72 + k * 8.2;
    bx(g, k % 2 ? SC : ST, x0, x0 + 7.9, -2.4, -0.2, -6, 6);
    [-1, 1].forEach((sd) => { bx(g, bi ? VI : CY, x0, x0 + 7.9, -0.2, 0.6, sd * 6.2 - 0.5, sd * 6.2 + 0.5); if (k % 3 === 0) { bx(g, SV, x0 + 3, x0 + 5, 0, 5, sd * 6.2 - 1, sd * 6.2 + 1); gem(g, bi ? MA : TE, 2.4, [x0 + 4, 6.4, sd * 6.2]); } });
  }
  [100, 160].forEach((xc, j) => { for (let t = 0; t < 6; t++) { const a1 = (t / 6) * Math.PI, a2 = ((t + 1) / 6) * Math.PI; seg(g, j ? BL : SV, [xc - Math.cos(a1) * 24, -40 + Math.sin(a1) * 36, 0], [xc - Math.cos(a2) * 24, -40 + Math.sin(a2) * 36, 0], 4, 7); } });
});
// the MINERS' CAMP on a ledge at 180: a broken shack, crates, a pickaxe, scaffolding up the wall, lanterns
{
  const g = grp(SEC, [0, 0, 0], [0, Math.PI, 0]);
  bx(g, ROCK2, 196, 236, -44, -2.2, -34, 34);
  bx(g, WOOD2, 204, 222, -2.2, 12, -24, -10);                                             // the shack
  put(g, box(22, 1.4, 18), WOOD, [212, 14, -17], [0, 0, 0.35]);                            // its fallen roof
  bx(g, ROCK3, 203.8, 204.2, 0, 8, -20, -14);                                              // door
  [[200, 8, 1], [203, 10, 1.6], [200, 14, 0.8]].forEach(([x, z, s], j) => bx(g, j % 2 ? WOOD : WOOD2, x - 2.4 * s, x + 2.4 * s, -2.2, -2.2 + 4.8 * s, z - 2.4 * s, z + 2.4 * s));
  xtal(g, CY, [200, 2.6, 8], [0, 1, 0], 6, 1.4, 4); xtal(g, MA, [203, 5.8, 10], [0.2, 1, 0], 7, 1.6, 4);
  seg(g, WOOD, [208, -2, 16], [214, 8, 22], 1, 1); put(g, box(1.2, 1.4, 9), IRON, [214, 8.4, 22], [0.5, 0, 0]); // a pickaxe
  [[222, 4], [222, 26], [222, -30]].forEach(([x, z]) => { bx(g, WOOD2, x - 1, x + 1, -2.2, 46, z - 1, z + 1); });
  [10, 24, 38].forEach((y) => { bx(g, WOOD, 220, 226, y, y + 1.2, -32, 28); });
  [[198, -30], [198, 30]].forEach(([x, z], j) => { bx(g, WOOD2, x - 0.8, x + 0.8, -2.2, 10, z - 0.8, z + 0.8); bx(g, IRON2, x - 1.8, x + 1.8, 10, 11, z - 1.8, z + 1.8); gem(g, j ? TE : CY, 2.6, [x, 8.4, z]); });
}
// ==== MODEL END
