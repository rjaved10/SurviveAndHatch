// META {"name":"Arena_Volcano","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}
// ==== MODEL START
// VOLCANO BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
ZF_PAD = 0.012; // (anti-flicker: every piece grows by a slightly different hair so flush faces never share a plane - keep this line)

// ===== THE MOLTEN GUARDIAN'S ARENA v3 - THE HEART OF THE WORLD (the first boss: a giant lava dinosaur) =====
// The fight floor is a COOLED-BASALT CAP (a honeycomb of hex column tops, glowing seams round the edge, a giant
// lava-filled three-toed footprint in the middle) plugging the THROAT of an erupting volcano: basalt columns step down
// its sides, lava wells up round it and POURS OFF ITS EDGES in falls into the glowing throat, then runs down the
// cone's flanks into a LAVA OCEAN full of crust rafts and obsidian spires. Dino-head TOTEMS guard the rim.
// Round it: colossal FOSSILS half-buried in the cliffs (a T-rex skull jutting at the arena (+X), a sauropod's neck
// arching over the lava (-X), a giant ribcage rising out of the sea behind the spawn (+Z), a triceratops skull),
// a ziggurat DINO TEMPLE (-Z) whose carved T-rex head vomits lava down its stairs, a broken causeway to it, the GREAT
// VOLCANO behind it erupting a frozen block-fountain, a ring of peaks (some erupting), floating magma rocks, a huge
// RED SUN and a METEOR SHOWER frozen mid-fall.
// Angles (ringOf: x = cos a * r, z = sin a * r): 270 deg = -Z = temple / great volcano; 90 = +Z = spawn side.
// Nothing inside r 68 sticks up above y 0.3 (floor inlays only).
// Pieces (each under ~9k tris, glow included): Body (cap, rim, falls, totems, cone), Sea (ocean, crust, spires,
// floating rocks), Fossils, Temple, Peaks (ring of peaks + great volcano + fountains), Sky (sun, meteors, ash).
let SEC = root;
const BAS = S(0x2e2622), BAS2 = S(0x3e322b), BAS3 = S(0x4d3e34), BAS4 = S(0x1f1916), CRUST = S(0x261c18),
  OBSI = S(0x17121e), OBSI2 = S(0x2b2238),
  BONE = S(0xd8c6a0), BONE2 = S(0xb59f78), BONE3 = S(0x8c7656), TOOTH = S(0xeadcba),
  STONE = S(0x7c5640), STONE2 = S(0x5c3e30), STONE3 = S(0x9a6c4c), ASH = S(0x3a3234), ASH2 = S(0x4c4245), ECL = S(0x0b0706),
  LAVA = G(0xff5a0a), LAVA2 = G(0xffa010), LAVA3 = G(0xff2c08), SEA = G(0xff4808), EMB = G(0xffcc00), SUN = G(0xff2a12), RED = G(0xd8160a);
const D2R = Math.PI / 180;
const grp = (par, p, rot) => { const g = new T.Group(); g.position.set(p[0], p[1], p[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
const seg = (par, mat, a, b, w, d) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
  const m = put(par, box(w, L, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx / L, dy / L, dz / L));
  return m;
};
const pyr = (par, mat, r, h, p, down) => put(par, new T.ConeGeometry(r, h, 4), mat, p, [down ? Math.PI : 0, Math.PI / 4, 0]);
const gem = (par, mat, s, p) => put(par, box(s, s, s), mat, p, DIA);
const hexc = (par, mat, r, y0, y1, x, z, ry) => put(par, new T.CylinderGeometry(r, r, y1 - y0, 6), mat, [x, (y0 + y1) / 2, z], [0, ry || 0, 0]);
const frus = (par, mat, rb, rt, y0, y1, n, x, z, ry) => put(par, new T.CylinderGeometry(rt, rb, y1 - y0, n), mat, [x, (y0 + y1) / 2, z], [0, ry || 0, 0]);
const flatDisc = (par, mat, r, y, n) => { const g = new T.CircleGeometry(r, n); g.rotateX(-Math.PI / 2); return put(par, g, mat, [0, y, 0]); };
const near = (a, b, tol) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < tol;
const polar = (deg, r, y) => [Math.cos(deg * D2R) * r, y, Math.sin(deg * D2R) * r];

// a frozen BLOCK-FOUNTAIN of lava: a gushing column + streams arcing out and falling, rock bombs among them
const fountain = (par, c, s, n, a0, hUp) => {
  for (let k = 0; k < 7; k++) { const t = k / 6, w = s * (3.2 + t * 2.2); gem(par, k % 2 ? LAVA2 : EMB, w, [c[0] + (rnd() - 0.5) * s, c[1] + t * hUp, c[2] + (rnd() - 0.5) * s]); }
  for (let j = 0; j < n; j++) {
    const ps = a0 + j / n * Math.PI * 2 + (rnd() - 0.5) * 0.4, vh = s * (3.2 + rnd() * 2.2), vy = s * (5 + rnd() * 2.5) + hUp * 0.12, g = s * 0.9;
    for (let i = 1; i < 16; i++) {
      const t = i * 0.55, y = vy * t - g * t * t / 2 + hUp * 0.7; if (y < -s * 18) break;
      const sz = s * Math.max(0.9, 2.6 - i * 0.1);
      const m = i < 4 ? EMB : i < 8 ? LAVA2 : i < 12 ? LAVA : LAVA3;
      gem(par, (i + j) % 7 === 3 ? BAS4 : m, sz, [c[0] + Math.cos(ps) * vh * t, c[1] + y, c[2] + Math.sin(ps) * vh * t]);
    }
  }
};
// a faceted MOUNTAIN: stacked frustums (same rotation so the ridges line up), strata colours; returns ridge(v, t)
const mountain = (par, x, z, y0, h, rb, n, crater, mats, ry) => {
  const L = 7, rs = [];
  for (let i = 0; i <= L; i++) { const t = i / L; rs.push(rb * (Math.pow(1 - t, 1.5) * (1 - crater) + crater) * (i > 0 && i < L ? 0.94 + rnd() * 0.1 : 1)); }
  for (let i = 0; i < L; i++) frus(par, mats[i % mats.length], rs[i], rs[i + 1], y0 + i * h / L, y0 + (i + 1) * h / L + 0.01, n, x, z, ry);
  const R = (t) => { const f = Math.min(L - 1e-6, t * L), i = Math.floor(f); return rs[i] + (rs[i + 1] - rs[i]) * (f - i); };
  return { top: [x, y0 + h, z], rt: rs[L], ridge: (v, t, out) => { const th = v / n * Math.PI * 2 + ry; const r = R(t) + (out || 0); return [x + Math.sin(th) * r, y0 + t * h, z + Math.cos(th) * r]; } };
};
// a glowing river down a mountain ridge (from t1 down to t0)
const river = (par, M, v, t1, t0, w, steps) => {
  let p = M.ridge(v, t1, w * 0.3);
  for (let i = 1; i <= steps; i++) { const t = t1 + (t0 - t1) * i / steps, q = M.ridge(v + (i % 2 ? 0.06 : -0.06), t, w * 0.3); seg(par, i % 3 === 1 ? LAVA2 : LAVA, p, q, w * (1 + i * 0.12), w * (1 + i * 0.12)); p = q; }
};

// =============================== BODY: the CAP, its rim, the falls, the totems, the cone ===============================
ZF_PAD = 0; // (the floor inlays are layered by hand - each layer's top a set height under the y 0.3 cap - so no pad here)
// -------- the floor: dark crust disc, a glowing annulus (the seams glow toward the edge), basalt hex column tops --------
put(SEC, new T.CylinderGeometry(R + 6, R + 6, 4, 48), BAS4, [0, -2, 0]);
{ const g = new T.RingGeometry(46, R + 6, 48, 1); g.rotateX(-Math.PI / 2); put(SEC, g, LAVA, [0, 0.03, 0]); }
{ const g = new T.RingGeometry(22, 30, 32, 1); g.rotateX(-Math.PI / 2); put(SEC, g, LAVA3, [0, 0.03, 0]); }
{
  const Rg = 4.9, Rt = 4.5, HEX = [BAS, BAS2, BAS, BAS3, BAS2];
  for (let q = -16; q <= 16; q++) for (let r = -16; r <= 16; r++) {
    const x = 1.5 * Rg * q, z = Math.sqrt(3) * Rg * (r + q / 2), d = Math.hypot(x, z);
    if (d > R + 4) continue;
    const g = new T.CircleGeometry(Rt - (d > 50 ? 0.25 : 0), 6); g.rotateX(-Math.PI / 2);
    put(SEC, g, HEX[(q * 3 + r * 7 + 50) % 5], [x, 0.1 + ((q + r) & 1) * 0.03, z]);
  }
}
// THE FOOTPRINT: a giant lava-filled three-toed print in the middle (heel at +Z, toes toward the temple, -Z), clawed
{
  const fy = 0.2;
  put(SEC, box(14, 0.1, 15), BAS4, [0, fy - 0.02, 7], [0, Math.PI / 4, 0]);
  put(SEC, box(11, 0.12, 12), LAVA, [0, fy, 7], [0, Math.PI / 4, 0]);
  put(SEC, box(6, 0.13, 6), LAVA2, [0, fy + 0.02, 7], [0, Math.PI / 4, 0]);
  [-34, 0, 34].forEach((deg, i) => {
    const a = deg * D2R, len = i === 1 ? 24 : 19, cx = Math.sin(a) * (len / 2 + 2), cz = -Math.cos(a) * (len / 2 + 2);
    put(SEC, box(7.5, 0.1, len + 1.5), BAS4, [cx, fy - 0.02, cz], [0, -a, 0]);
    put(SEC, box(5, 0.12, len), LAVA, [cx, fy, cz], [0, -a, 0]);
    put(SEC, box(2.2, 0.13, len * 0.7), LAVA2, [cx, fy + 0.02, cz], [0, -a, 0]);
    const tx = Math.sin(a) * (len + 4.5), tz = -Math.cos(a) * (len + 4.5);
    put(SEC, new T.CylinderGeometry(3.4, 3.4, 0.14, 3), EMB, [tx, fy + 0.03, tz], [0, -a + Math.PI / 2, 0]); // the claw
  });
}
// glowing CRACKS branching from the print out to the hot rim (tops 0.195 / 0.21 by turns, so the overlapping ends never
// share a plane; all under the footprint's 0.23 crust where they run into it)
for (let k = 0; k < 9; k++) {
  const a0 = (k / 9) * 6.283 + 0.35; let r = 24, a = a0;
  for (let j = 0; j < 5; j++) {
    const r2 = r + 6 + (j * 5) % 4, a2 = a + ((j + k) % 2 ? 0.09 : -0.08);
    const x1 = Math.cos(a) * r, z1 = Math.sin(a) * r, x2 = Math.cos(a2) * r2, z2 = Math.sin(a2) * r2, L = Math.hypot(x2 - x1, z2 - z1);
    put(SEC, box(L + 0.6, 0.1, 1 - j * 0.08), j < 2 ? LAVA3 : LAVA, [(x1 + x2) / 2, j % 2 ? 0.16 : 0.145, (z1 + z2) / 2], [0, -Math.atan2(z2 - z1, x2 - x1), 0]);
    if (j === 2) { const b = a2 + 0.25, x3 = Math.cos(b) * (r2 + 8), z3 = Math.sin(b) * (r2 + 8), L2 = Math.hypot(x3 - x2, z3 - z2); put(SEC, box(L2, 0.1, 0.7), LAVA, [(x2 + x3) / 2, 0.13, (z2 + z3) / 2], [0, -Math.atan2(z3 - z2, x3 - x2), 0]); }
    r = r2; a = a2;
  }
}
// a ring of bone TEETH (flat triangles) round the fight circle, pointing in
ringOf(36, 58.5, (x, z, a, i) => put(SEC, new T.CylinderGeometry(2.4, 2.4, 0.12, 3), i % 2 ? TOOTH : BONE2, [x, 0.22, z], [0, -a + Math.PI, 0]));
ZF_PAD = 0.012;

// -------- the RIM: basalt columns standing round the edge (outside r 68), stepping down outside; gaps for the falls ----
const FALLS = [0, 30, 90, 150, 180, 210, 270, 330];
const TOTEMS = [45, 135, 225, 315];
for (let k = 0; k < 72; k++) {
  const deg = k * 5 + 2.5; if (FALLS.some((f) => near(deg, f, 4)) || TOTEMS.some((t) => near(deg, t, 5))) continue;
  const [x, , z] = polar(deg, 72.2), top = 0.8 + ((k * 7) % 5) * 1.1 + (k % 3 === 0 ? 2.5 : 0);
  hexc(SEC, k % 3 ? BAS2 : BAS3, 3.4, -34, top, x, z, k * 0.4);
  hexc(SEC, BAS4, 2.4, top, top + 0.25, x, z, k * 0.4);
}
for (let k = 0; k < 64; k++) {
  const deg = k * 5.625 + 1; if (FALLS.some((f) => near(deg, f, 5))) continue;
  const [x, , z] = polar(deg, 78.5), top = -3 - ((k * 5) % 7) * 1.4;
  hexc(SEC, k % 2 ? BAS : BAS2, 3.6, -36, top, x, z, k * 0.7);
}
for (let k = 0; k < 40; k++) { const [x, , z] = polar(k * 9 + 4, 84); hexc(SEC, k % 2 ? BAS4 : BAS, 4, -34, -14 - (k * 3) % 8, x, z, k); }
frus(SEC, BAS4, 66, 72, -42, -4, 16, 0, 0);             // the cap's core, plugging the throat
// -------- the LAVA FALLS pouring off the cap's edge into the throat --------
FALLS.forEach((deg, fi) => {
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]), w = fi % 2 ? 6 : 9;
  bx(g, LAVA2, 68.4, 76, -1.2, 0.25, -w / 2, w / 2);                                   // welling up over the lip
  bx(g, LAVA, 75, 78, -14, 0, -w / 2 - 0.5, w / 2 + 0.5);
  bx(g, LAVA, 76.5, 80, -27, -12, -w / 2 - 1.2, w / 2 + 1.2);
  bx(g, LAVA2, 77.6, 79.2, -24, -2, -w / 4, w / 4);
  [-1, 1].forEach((sd) => bx(g, LAVA3, 76, 79.5, -20, -6, sd * (w / 2 + 0.6) - 0.6, sd * (w / 2 + 0.6) + 0.6));
  for (let s = 0; s < 6; s++) gem(g, s % 2 ? EMB : LAVA2, 2 + (s % 3), [80 + (s % 3) * 2.5, -26 + (s % 2) * 2, (s - 2.5) * 2.2]); // splash
});
// -------- the THROAT: molten lava welling round the cap, + the cone's crater lip --------
put(SEC, new T.CylinderGeometry(96, 96, 2, 32), LAVA3, [0, -28, 0]);
ringOf(18, 86, (x, z, a, i) => gem(SEC, i % 3 ? LAVA2 : EMB, 3 + (i % 3), [x, -27, z]));   // bubbling
ringOf(30, 98, (x, z, a, i) => put(SEC, box(10, 6 + (i % 3) * 3, 8), i % 2 ? BAS : BAS2, [x, -26, z], [0.2, -a, 0.15 * (i % 3 - 1)]));
// the CONE down to the ocean, lava running down its flanks
frus(SEC, BAS2, 160, 100, -62, -28, 18, 0, 0);
frus(SEC, BAS, 112, 98, -34, -26, 18, 0, 0, 0.17);
[12, 58, 118, 160, 205, 250, 290, 335].forEach((deg, i) => {
  let p = polar(deg, 100, -28);
  for (let j = 1; j <= 4; j++) { const r = 100 + j * 15, q = polar(deg + (j % 2 ? 3 : -3), r + 0.5, -28 - (r - 100) * 34 / 60 + 1.6); seg(SEC, j % 2 ? LAVA : LAVA2, p, q, 4 + j, 3); p = q; }
});
// -------- the dino-head TOTEMS round the rim (outside r 68): carved stone, glowing eyes, a fire bowl on top --------
TOTEMS.forEach((deg, ti) => {
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]), X = 75;                // local -x = toward the arena
  bx(g, BAS3, X - 6, X + 6, -6, 2, -6, 6); bx(g, BAS2, X - 5, X + 5, 2, 4, -5, 5);
  for (let t = 0; t < 3; t++) {
    const y = 4 + t * 9, w = 4.2 - t * 0.4;
    bx(g, t % 2 ? STONE2 : STONE, X - w, X + w, y, y + 8, -w, w);                    // the tier block
    bx(g, STONE3, X - w - 0.5, X + w + 0.5, y + 7, y + 8.4, -w - 0.5, w + 0.5);       // brow ledge
    bx(g, t % 2 ? STONE : STONE2, X - w - 4, X - w, y + 1, y + 5, -2.6, 2.6);         // the snout jutting in
    bx(g, ECL, X - w - 4.1, X - w - 0.1, y + 2.4, y + 3.2, -2.7, 2.7);                // the mouth line
    [-1.6, 0, 1.6].forEach((tz) => pyr(g, TOOTH, 0.6, 1.2, [X - w - 3.2, y + 2.4, tz], true));
    [-1, 1].forEach((sd) => { bx(g, LAVA2, X - w - 0.3, X - w + 0.1, y + 5.4, y + 6.4, sd * 2.6 - 0.9, sd * 2.6 + 0.9); pyr(g, BONE, 0.9, 3, [X, y + 9, sd * (w + 0.4)]); });
  }
  bx(g, BAS4, X - 4, X + 4, 31, 33, -4, 4);                                            // fire bowl
  bx(g, BAS3, X - 4.6, X + 4.6, 33, 34, -4.6, 4.6);
  gem(g, LAVA, 4.6, [X, 35.5, 0]); gem(g, LAVA2, 3, [X, 38.4, 0]); gem(g, EMB, 1.6, [X, 40.6, 0]);
  [-1, 1].forEach((sd) => { pyr(g, BONE, 1.2, 6, [X - 3, 30, sd * 4.6]).rotation.set(sd * 0.5, 0, 0.3); });
});

// =============================== SEA: the lava ocean, crust, obsidian spires, floating magma rocks ===============================
SEC = joint('Sea', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
flatDisc(SEC, SEA, 900, -60, 48);
// crust rafts + bigger crust islands (darker, the hot cracks between them)
for (let k = 0; k < 190; k++) {
  const a = rnd() * 6.283, d = 165 + Math.pow(rnd(), 0.7) * 560, s = 8 + rnd() * 26 * (d / 400);
  if (near(a / D2R, 270, 9) && d < 260) continue;
  put(SEC, box(s, 1.4, s * (0.5 + rnd() * 0.6)), k % 4 ? CRUST : BAS4, [Math.cos(a) * d, -59.6 + (k % 3) * 0.15, Math.sin(a) * d], [0, rnd() * 3, 0]);
}
for (let k = 0; k < 70; k++) {
  const a = rnd() * 6.283, d = 240 + rnd() * 520, s = 30 + rnd() * 60;
  if (near(a / D2R, 270, 14) && d < 330) continue;
  put(SEC, box(s, 1.2, s * (0.45 + rnd() * 0.4)), k % 3 ? BAS4 : CRUST, [Math.cos(a) * d, -59.1 + (k % 5) * 0.11, Math.sin(a) * d], [0, rnd() * 3, 0]);
}
ringOf(26, 178, (x, z, a, i) => put(SEC, box(34 + (i % 3) * 8, 1.6, 20 + (i % 2) * 8), i % 2 ? CRUST : BAS4, [x, -59.47 + (i % 3) * 0.13, z], [0, -a + (i % 3) * 0.3, 0])); // (tops staggered: no shared plane)
[[40, 230], [118, 205], [160, 300], [300, 240], [345, 320], [200, 360], [70, 380], [250, 420]].forEach(([deg, d], i) => {
  const [x, , z] = polar(deg, d), s = 26 + (i % 3) * 10;
  put(SEC, box(s, 5, s * 0.8), BAS, [x, -59, z], [0, deg * D2R, 0]); put(SEC, box(s * 0.6, 4, s * 0.5), BAS2, [x + 2, -55, z - 1], [0, deg * D2R + 0.4, 0]);
  put(SEC, box(s * 0.25, 2.4, s * 0.25), LAVA2, [x - s * 0.15, -56.5, z + s * 0.12], [0, 0.7, 0]);
});
// OBSIDIAN SPIRES: black glassy shards out of the lava, glowing cracks
[[22, 205, 120], [62, 250, 90], [100, 215, 70], [138, 240, 110], [196, 230, 100], [232, 210, 80], [306, 215, 95], [338, 250, 130], [80, 330, 150], [160, 340, 120], [20, 360, 140], [280, 300, 70]].forEach(([deg, d, h], i) => {
  const [x, , z] = polar(deg, d), w = 9 + h * 0.06;
  const m = put(SEC, new T.ConeGeometry(w, h, 4), i % 2 ? OBSI : OBSI2, [x, -60 + h / 2, z], [((i % 3) - 1) * 0.1, i, ((i % 2) - 0.5) * 0.14]);
  put(SEC, new T.ConeGeometry(w * 0.5, h * 0.55, 4), OBSI2, [x + w * 0.8, -60 + h * 0.27, z + 2], [0.1, i + 1, -0.3]);
  put(SEC, new T.ConeGeometry(w * 0.4, h * 0.4, 4), OBSI, [x - w * 0.7, -60 + h * 0.2, z - 2], [-0.1, i + 2, 0.32]);
  seg(SEC, LAVA, [x + w * 0.35, -58, z + w * 0.35], [x + w * 0.12, -60 + h * 0.55, z + w * 0.12], 0.9, 0.9);
  put(SEC, box(w * 2.4, 1.5, w * 2.4), LAVA2, [x, -59.2, z], [0, i, 0]);             // the hot ring at its foot
});
// FLOATING MAGMA ROCKS: chunks drifting up out of the eruption, glowing underneath, dripping
[[20, 112, 46], [62, 128, 70], [112, 120, 52], [160, 108, 84], [205, 135, 60], [250, 118, 96], [292, 130, 74], [328, 112, 104], [78, 175, 120], [190, 180, 128], [345, 190, 140]].forEach(([deg, d, y], i) => {
  const [x, , z] = polar(deg, d), s = 7 + (i % 4) * 2.4, g = grp(SEC, [x, y, z], [0.2 * (i % 3), i * 0.9, 0.15 * (i % 2)]);
  bx(g, i % 2 ? BAS : BAS2, -s, s, -s * 0.5, s * 0.6, -s * 0.8, s * 0.8);
  bx(g, BAS3, -s * 0.6, s * 0.7, s * 0.6, s * 0.95, -s * 0.5, s * 0.5);
  bx(g, BAS4, -s * 0.7, s * 0.6, -s * 1.1, -s * 0.45, -s * 0.6, s * 0.6);
  pyr(g, BAS4, s * 0.6, s * 1.6, [0, -s * 2.0, 0], true); // (hangs UNDER the glowing plate, not through it)
  bx(g, LAVA, -s * 0.5, s * 0.5, -s * 1.15, -s * 1.05, -s * 0.4, s * 0.4);            // the glowing underside
  bx(g, LAVA2, -s * 1.02, -s * 0.98, -s * 0.3, s * 0.3, -s * 0.5, s * 0.1);           // a vein
  bx(g, LAVA, s * 0.2, s * 0.6, -s * 0.2, s * 0.62, s * 0.79, s * 0.83);
  for (let k = 0; k < 3; k++) gem(g, k ? LAVA : LAVA2, 1.4 + k * 0.4, [(k - 1) * s * 0.4, -s * (2.6 + k * 0.7), 0]);
});

// =============================== FOSSILS: colossal skeletons half-buried in the cliffs ===============================
SEC = joint('Fossils', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
// a T-rex SKULL (local: snout along +x, top up +y, origin = back of the skull's base), jaw dropped by `open`
const skull = (par, s, open, eyeM) => {
  const g = par;
  bx(g, BONE, 0, 10 * s, 0, 9 * s, -4.6 * s, 4.6 * s);                                     // cranium
  bx(g, BONE2, -1 * s, 4 * s, 1 * s, 10 * s, -4 * s, 4 * s);                               // the back crest
  bx(g, BONE, 9 * s, 21 * s, 1 * s, 7.2 * s, -3.1 * s, 3.1 * s);                           // snout
  bx(g, BONE2, 9 * s, 19 * s, 6.6 * s, 7.8 * s, -2.4 * s, 2.4 * s);                        // the nasal ridge
  bx(g, BONE, 20.5 * s, 24.5 * s, 1.4 * s, 6 * s, -2.6 * s, 2.6 * s);                      // snout tip
  bx(g, BONE2, 5 * s, 11.5 * s, 8.6 * s, 10.4 * s, -4.4 * s, 4.4 * s);                     // brow
  [-1, 1].forEach((sd) => {
    bx(g, ECL, 5 * s, 9.4 * s, 4.4 * s, 8 * s, sd * 4.62 * s - 0.3, sd * 4.62 * s + 0.3);  // eye socket
    if (eyeM) gem(g, eyeM, 1.5 * s, [7.2 * s, 6.2 * s, sd * 4.2 * s]);
    bx(g, ECL, 11 * s, 16.5 * s, 3.2 * s, 6 * s, sd * 3.15 * s - 0.3, sd * 3.15 * s + 0.3); // the big skull window
    bx(g, ECL, 21.6 * s, 23.6 * s, 4.4 * s, 5.4 * s, sd * 2.62 * s - 0.25, sd * 2.62 * s + 0.25); // nostril
    bx(g, BONE2, 0, 9 * s, -1.4 * s, 1.6 * s, sd * 4.4 * s - 0.8 * s, sd * 4.4 * s + 0.8 * s); // cheek
    for (let k = 0; k < 7; k++) pyr(g, TOOTH, 0.7 * s, 2.6 * s, [11 * s + k * 1.9 * s, 0.4 * s, sd * 2.4 * s], true); // upper teeth
  });
  const j = grp(g, [1 * s, 0.6 * s, 0], [0, 0, -open]);                                    // the lower jaw, hinged
  [-1, 1].forEach((sd) => bx(j, BONE, 0, 22 * s, -3 * s, 0, sd * 2.8 * s - 0.9 * s, sd * 2.8 * s + 0.9 * s));
  bx(j, BONE2, 17 * s, 23 * s, -3.4 * s, -0.6 * s, -3.4 * s, 3.4 * s);
  bx(j, BONE2, 0, 6 * s, -4 * s, -0.4 * s, -3.6 * s, 3.6 * s);
  [-1, 1].forEach((sd) => { for (let k = 0; k < 6; k++) pyr(j, TOOTH, 0.6 * s, 2.2 * s, [9 * s + k * 2 * s, 0.6 * s, sd * 2.5 * s]); });
  return j;
};
// a spine along points: vertebrae + spines on top (size s0 -> s1)
const spine = (par, pts, s0, s1, m) => pts.forEach((p, i) => {
  const s = s0 + (s1 - s0) * i / (pts.length - 1);
  put(par, box(s * 1.3, s, s * 1.1), i % 2 ? BONE : BONE2, p, [0, 0, 0]);
  seg(par, m || BONE2, p, [p[0] - s * 0.3, p[1] + s * 1.6, p[2]], s * 0.5, s * 0.35);
  put(par, box(s * 0.4, s * 0.4, s * 2.4), BONE3, p, []);
});
// a curved rib from p, out along side (z sign), down: L long
const rib = (par, p, sd, L, w, m) => {
  const a = p, b = [p[0], p[1] + L * 0.08, p[2] + sd * L * 0.42], c = [p[0] + L * 0.06, p[1] - L * 0.45, p[2] + sd * L * 0.62], d = [p[0] + L * 0.12, p[1] - L * 0.95, p[2] + sd * L * 0.5];
  seg(par, m || BONE, a, b, w, w); seg(par, m || BONE, b, c, w, w); seg(par, m || BONE2, c, d, w * 0.85, w * 0.85);
};
// cliff island (local +x out from the arena): a crag of BASALT COLUMNS rising toward the back, a dark skirt under it
const cliff = (g, x0, x1, top, z0, z1) => {
  bx(g, BAS4, x0 + 4, x1 - 4, -62, -36, z0 + 4, z1 - 4);
  let k = 0;
  for (let x = x0 + 6; x <= x1 - 4; x += 12.5) for (let z = z0 + 6; z <= z1 - 4; z += 12.5, k++) {
    const u = (x - x0) / (x1 - x0), ox = ((k * 7) % 5 - 2) * 0.9, oz = ((k * 3) % 5 - 2) * 0.9;
    const h = top - 14 + u * 22 + ((k * 13) % 7) * 1.6 - (Math.abs((z - (z0 + z1) / 2) / (z1 - z0)) > 0.38 ? 10 : 0);
    hexc(g, [BAS, BAS2, BAS3, BAS2][k % 4], 7.2, -40, h, x + ox, z + oz, k * 0.5);
    if (k % 6 === 2) seg(g, LAVA, [x + ox - 7.2, h - 2, z + oz], [x + ox - 7.2, -40, z + oz], 1.4, 1.4);
  }
};
// (1) +X: the T-REX, its skull jutting from the cliff at the arena, jaw open, lava drooling out; spine + ribs in the rock
{
  const g = grp(SEC, [0, 0, 0], [0, 0, 0]);
  cliff(g, 104, 190, 18, -48, 52);
  const hg = grp(g, [138, 10, -4], [0, Math.PI, 0.28]);
  skull(hg, 2.5, 0.5, LAVA2);
  bx(hg, LAVA, 5, 26, -4, 0.4, -2.6, 2.6);                                                     // lava pooled in the jaw
  seg(g, LAVA, [90, -2, -4], [86, -27, -4], 3.4, 3.4); seg(g, LAVA2, [86, -27, -4], [84, -29, -4], 5, 5);
  const sp = curvePts([[140, 18, -4], [146, 26, 2], [146, 24, 10], [164, 22, 18], [182, 16, 24], [196, -6, 30], [204, -40, 30]], 15);
  spine(g, sp, 5.5, 3);
  sp.slice(3, 10).forEach((p, i) => [-1, 1].forEach((sd) => rib(g, p, sd, 30 - i * 1.6, 2.4)));
  seg(g, BONE, [150, 18, 30], [140, 4, 44], 4, 4); seg(g, BONE2, [140, 4, 44], [146, -14, 50], 3.4, 3.4);   // a leg bone in the rock
  pyr(g, BONE, 2, 7, [146, -18, 50], true);
}
// (2) -X: the SAUROPOD, its long neck rising out of the cliff, arching over the lava, head looking at the arena
{
  const g = grp(SEC, [0, 0, 0], [0, Math.PI, 0]);                                           // local +x = world -x
  cliff(g, 118, 210, 8, -56, 60);
  const nk = curvePts([[150, 10, -30], [140, 46, -24], [124, 84, -14], [106, 108, -4], [90, 112, 4], [80, 98, 10]], 20);
  nk.forEach((p, i) => {
    if (i === nk.length - 1) return;
    const s = 8 - i * 0.24, q = nk[i + 1];
    seg(g, i % 2 ? BONE : BONE2, p, q, s, s * 0.9);                                         // the centrum
    put(g, box(s * 1.25, s * 0.55, s * 1.25), BONE3, p, []);                               // the joint flange
    seg(g, BONE2, p, [p[0] + s * 0.35, p[1] + s * 1.3, p[2]], s * 0.4, s * 0.7);           // the spine on top
  });
  const hg = grp(g, [79, 92, 11], [0, Math.PI, -1.0]);                                     // the boxy head, nose down at the arena
  bx(hg, BONE, -3, 12, -4, 5, -4.6, 4.6); bx(hg, BONE2, 11, 19, -3.4, 3.4, -3.4, 3.4); bx(hg, BONE, 0, 8, 4.8, 8, -3.4, 3.4);
  [-1, 1].forEach((sd) => { bx(hg, ECL, 1, 5.5, 0, 4, sd * 4.62 - 0.3, sd * 4.62 + 0.3); gem(hg, LAVA2, 2.2, [3.2, 2, sd * 4.1]); bx(hg, ECL, 8, 11, 5, 6.6, sd * 3.42 - 0.2, sd * 3.42 + 0.2); });
  bx(hg, ECL, 5, 19.15, -3.8, -2.8, -3.6, 3.6);                                                // the mouth line
  for (let k = 0; k < 5; k++) pyr(hg, TOOTH, 0.7, 2.2, [11 + k * 1.6, -3.6, (k % 2 ? 1 : -1) * 2.4], true);
  const sp = curvePts([[150, 10, -30], [168, 14, -10], [180, 14, 14], [186, 10, 40], [190, -8, 62], [194, -40, 70]], 13);
  spine(g, sp, 7, 3.4);
  sp.slice(1, 7).forEach((p, i) => [-1, 1].forEach((sd) => { const gg = grp(g, p, [0, Math.PI / 2 - 0.35, 0]); rib(gg, [0, 0, 0], sd, 36 - i * 2, 3); }));
}
// (3) +Z (behind the spawn): a colossal RIBCAGE rising out of the lava sea like a ruined cathedral
{
  const g = grp(SEC, [0, 0, 0], [0, -90 * D2R, 0]);                                         // local +x = world +z
  const sp = []; for (let k = 0; k <= 14; k++) { const t = k / 14; sp.push([150 + Math.sin(t * Math.PI) * 10, -50 + Math.sin(t * Math.PI) * 108, -84 + t * 168]); }
  spine(g, sp, 8, 8);
  sp.slice(2, 13).forEach((p, i) => [-1, 1].forEach((sd) => {
    const L = Math.min(130, p[1] + 64), gg = grp(g, p, [0, -Math.PI / 2, 0]);
    rib(gg, [0, 0, 0], sd, L, 4.4 - (i % 2) * 0.6, i % 3 ? BONE : BONE2);
  }));
  [-1, 1].forEach((sd) => { const [x, y, z] = sp[sd < 0 ? 1 : 13]; bx(g, LAVA2, x - 10, x + 10, -60, -58.5, z - 10, z + 10); });
}
// (4) a TRICERATOPS skull on a crag (-Z left, in the player's view), frill + three horns, half sunk
{
  const [x, , z] = polar(222, 150), g = grp(SEC, [x, 0, z], [0, -Math.atan2(58 - z, -x), 0.06]); // local +x = toward the spawn (faces the player)
  bx(g, BAS2, -26, 22, -62, -6, -24, 24); bx(g, BAS3, -18, 16, -6, -1, -18, 18);
  bx(g, BONE2, -16, -12, -4, 30, -22, 22);                                                     // the frill
  bx(g, BONE, -15, -11, 24, 36, -15, 15);
  for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.6, yy = 16 + Math.cos(a) * 20, zz = Math.sin(a) * 25; pyr(g, BONE, 2.2, 6, [-14, yy, zz]).rotation.set(-a, 0, 0); }
  [-1, 1].forEach((sd) => bx(g, ECL, -11.6, -11.2, 12, 22, sd * 12 - 3, sd * 12 + 3));      // frill windows
  bx(g, BONE, -12, 6, -2, 14, -9, 9); bx(g, BONE2, 4, 16, -2, 8, -6, 6);             // face + snout
  put(g, slope(10, 8, 8), BONE2, [20, 3, 0], [0, -Math.PI / 2, 0]);                          // the beak
  [-1, 1].forEach((sd) => { seg(g, BONE, [0, 12, sd * 5], [26, 30, sd * 9], 4, 4); seg(g, TOOTH, [26, 30, sd * 9], [36, 34, sd * 10], 2.4, 2.4); bx(g, ECL, -2, 3, 6, 10, sd * 9.05 - 0.3, sd * 9.05 + 0.3); gem(g, LAVA2, 1.8, [0.5, 8, sd * 8.6]); });
  seg(g, BONE, [12, 6, 0], [20, 14, 0], 3, 3);                                                 // the nose horn
  seg(g, LAVA, [-26, -4, 0], [-30, -40, 2], 3, 3);
}

// =============================== TEMPLE: the ziggurat dino temple (-Z) and the causeway to it ===============================
SEC = joint('Temple', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
{
  const ZC = -205, TI = [[-60, -28, 56, 46], [-28, -12, 46, 38], [-12, 2, 36, 30], [2, 15, 26, 22], [15, 26, 18, 15]];
  bx(SEC, BAS, -70, 70, -62, -58, ZC - 56, ZC + 56);
  TI.forEach(([y0, y1, hx, hz], i) => {
    // the tier, NOTCHED for the grand stair (|x| < 13): its middle stops where the stair comes up through its top, so the
    // stair runs up in a clean cut instead of the tier's front corner sticking up through the steps and the lava
    const zc = Math.min(ZC + hz, ZC + 70 - 3.0 * (Math.min(y1, 21.8) + 58) / 3.8);
    if (zc >= ZC + hz) bx(SEC, i % 2 ? STONE2 : STONE, -hx, hx, y0, y1, ZC - hz, ZC + hz);
    else {
      [-1, 1].forEach((sd) => bx(SEC, i % 2 ? STONE2 : STONE, sd * 13, sd * hx, y0, y1, ZC - hz, ZC + hz));
      bx(SEC, i % 2 ? STONE2 : STONE, -13, 13, y0, y1, ZC - hz, zc);
    }
    // the lip: a band round the top edge, its top 0.12 UNDER the tier's top (a shared top plane flickered two colours)
    if (zc >= ZC + hz) bx(SEC, STONE3, -hx - 0.8, hx + 0.8, y1 - 1.7, y1 - 0.12, ZC - hz - 0.8, ZC + hz + 0.8);
    else {
      [-1, 1].forEach((sd) => bx(SEC, STONE3, sd * 13.3, sd * (hx + 0.8), y1 - 1.7, y1 - 0.12, ZC - hz - 0.8, ZC + hz + 0.8));
      bx(SEC, STONE3, -13.3, 13.3, y1 - 1.7, y1 - 0.12, ZC - hz - 0.8, zc - 0.4);
    }
    if (i > 0) [-1, 1].forEach((sd) => bx(SEC, LAVA, sd * hx - 0.4, sd * hx + 0.4, y0 + 3, y0 + 4.2, ZC - hz + 4, ZC + hz - 4)); // glowing bands
    bx(SEC, LAVA, -hx + 4, -15, y0 + 3, y0 + 4.2, ZC + hz - 0.4, ZC + hz + 0.4); bx(SEC, LAVA, 15, hx - 4, y0 + 3, y0 + 4.2, ZC + hz - 0.4, ZC + hz + 0.4);
    // dino-tooth crenels along the front lip
    for (let k = 0; k < Math.floor(hx / 6); k++) [-1, 1].forEach((sd) => { const x = sd * (16 + k * 6); if (x * sd < hx - 2) pyr(SEC, BONE2, 1.6, 3.4, [x, y1 + 1.6, ZC + hz - 1]); });
  });
  // the grand stair up the front (+Z), lava cascading down its middle
  for (let i = 0; i < 22; i++) { const y = -58 + i * 3.8, z = ZC + 70 - i * 3.0; bx(SEC, i % 2 ? STONE : STONE3, -13, 13, y - 4, y, z - 3.4, z + 0.1); }
  [-1, 1].forEach((sd) => { seg(SEC, STONE2, [sd * 14.5, -58, ZC + 72], [sd * 14.5, 26, ZC + 6], 4, 5); });
  seg(SEC, LAVA, [0, 27, ZC + 6], [0, -56, ZC + 71], 7, 2.6); seg(SEC, LAVA2, [0, 27.5, ZC + 6], [0, -55.5, ZC + 71], 2.6, 2.8);
  bx(SEC, LAVA2, -14, 14, -60, -58.6, ZC + 70, ZC + 88);
  // the SHRINE on top: a colossal carved T-rex head roaring at the arena, lava pouring from its jaws
  const H = grp(SEC, [0, 26, ZC - 6], [0, -Math.PI / 2, 0]);                                  // local +x = +Z (toward the arena)
  bx(H, STONE2, -14, 6, 0, 20, -13, 13);                                                       // the neck block
  const hg = grp(H, [-4, 12, 0], [0, 0, 0.12]);
  const S2 = 2.3;
  bx(hg, STONE, 0, 10 * S2, 0, 9 * S2, -4.6 * S2, 4.6 * S2);
  bx(hg, STONE, 9 * S2, 21 * S2, 1 * S2, 7.2 * S2, -3.2 * S2, 3.2 * S2);
  bx(hg, STONE3, 20.5 * S2, 24 * S2, 1.4 * S2, 6.2 * S2, -2.8 * S2, 2.8 * S2);
  bx(hg, STONE2, 5 * S2, 12 * S2, 8.6 * S2, 10.8 * S2, -4.8 * S2, 4.8 * S2);                   // heavy brow
  bx(hg, STONE2, 9 * S2, 20 * S2, 6.8 * S2, 8 * S2, -2.6 * S2, 2.6 * S2);
  [-1, 1].forEach((sd) => {
    bx(hg, ECL, 6 * S2, 10 * S2, 5 * S2, 8.2 * S2, sd * 4.62 * S2 - 0.3, sd * 4.62 * S2 + 0.3);
    bx(hg, LAVA2, 7 * S2, 9.6 * S2, 5.6 * S2, 7 * S2, sd * 4.62 * S2 - 0.5, sd * 4.62 * S2 + 0.5);  // burning eyes
    bx(hg, EMB, 8 * S2, 9.2 * S2, 6 * S2, 6.8 * S2, sd * 4.62 * S2 - 0.8, sd * 4.62 * S2 + 0.8); // (0.3 proud of the eye: the anti-flicker pad can't swap them)
    for (let k = 0; k < 6; k++) pyr(hg, TOOTH, 0.8 * S2, 2.8 * S2, [11 * S2 + k * 2 * S2, 0.4 * S2, sd * 2.5 * S2], true);
    [0, 1, 2, 3].forEach((k) => put(hg, slope(2.2, 3 + k, 4 + k), STONE3, [2 * S2 - k * 1.2, 9 * S2 + k * 1.6, sd * 2.4], [0, 0, 0]));
  });
  [0, 1, 2, 3, 4].forEach((k) => bx(hg, LAVA3, -2 - k * 4, 2 - k * 4, 9 * S2 + 3 - k * 2.5, 9 * S2 + 6 - k * 2.5, -1.5, 1.5)); // a glowing crest of plates down its head
  const jw = grp(hg, [1 * S2, 0.4 * S2, 0], [0, 0, -0.5]);
  bx(jw, STONE, 0, 21 * S2, -3 * S2, 0, -3.4 * S2, 3.4 * S2);
  bx(jw, LAVA, 3 * S2, 20 * S2, -0.6 * S2, 0.3, -2.4 * S2, 2.4 * S2);                           // the molten tongue
  [-1, 1].forEach((sd) => { for (let k = 0; k < 5; k++) pyr(jw, TOOTH, 0.7 * S2, 2.4 * S2, [9 * S2 + k * 2.2 * S2, 0.4 * S2, sd * 2.6 * S2]); });
  bx(H, EMB, 30, 44, -4, 10, -3.5, 3.5);                                                             // the gush out of its jaws
  // flanking braziers + raptor-claw obelisks on the top tier
  [-1, 1].forEach((sd) => {
    const x = sd * 22, z = ZC + 12;
    bx(SEC, BAS3, x - 4, x + 4, 15, 34, z - 4, z + 4); bx(SEC, STONE3, x - 5, x + 5, 34, 36, z - 5, z + 5);
    gem(SEC, LAVA, 6, [x, 39, z]); gem(SEC, LAVA2, 4, [x, 43, z]); gem(SEC, EMB, 2, [x, 46.5, z]);
    // the claw obelisks at the base corners
    [ZC + 50, ZC - 30].forEach((cz, j) => {
      const cx = sd * (j ? 58 : 50);
      bx(SEC, STONE2, cx - 5, cx + 5, -28, 14 + (j ? -8 : 0), cz - 5, cz + 5);
      const cg = grp(SEC, [cx, 14 + (j ? -8 : 0), cz], [0, 0, -sd * 0.35]);
      seg(cg, BONE, [0, 0, 0], [sd * 4, 14, 0], 6, 6); seg(cg, BONE, [sd * 4, 14, 0], [-sd * 2, 26, 0], 4.6, 4.6); seg(cg, TOOTH, [-sd * 2, 26, 0], [-sd * 9, 31, 0], 2.4, 2.4);
      bx(SEC, LAVA2, cx - 5.4, cx + 5.4, 2 + (j ? -8 : 0), 4 + (j ? -8 : 0), cz - 5.4, cz + 5.4);
    });
  });
  // ruined columns flanking the stair's foot
  [-1, 1].forEach((sd) => [0, 1, 2].forEach((k) => {
    const x = sd * (24 + k * 10), z = ZC + 66 - k * 2, h = [30, 18, 24][k] - (sd > 0 ? 6 : 0);
    hexc(SEC, k % 2 ? STONE3 : STONE, 3.4, -58, -58 + h, x, z, k);
    bx(SEC, STONE2, x - 4.4, x + 4.4, -58 + h, -55.6 + h, z - 4.4, z + 4.4);
    if (k === 1) put(SEC, box(6.6, 6.6, 16), STONE, [x + sd * 4, -55, z + 10], [0.2, 0.6, 0.1]);   // a fallen drum
  }));
}
// THE CAUSEWAY: broken stepping slabs from the cap's rim down to the temple stair (one missing, one sunk)
for (let k = 0; k < 10; k++) {
  if (k === 5) continue;
  const z = -86 - k * 7.4, y = -6 - k * 4.8 - (k >= 8 ? 1.4 : 0), sunk = k === 7; // (the last two sit lower: under the lava pouring down the stair)
  const g = grp(SEC, [0, y - (sunk ? 4 : 0), z], sunk ? [0.25, 0.2, 0.15] : [0.03 * (k % 3), 0, 0.02 * (k % 2)]);
  bx(g, k % 2 ? BAS2 : BAS3, -9, 9, -3, 0, -3.4, 3.4); bx(g, BAS4, -6, 6, -9, -3, -2.6, 2.6);
  if (k % 3 === 0) [-1, 1].forEach((sd) => { bx(g, STONE2, sd * 9 - 1.4, sd * 9 + 1.4, 0, 7, -1.4, 1.4); gem(g, LAVA2, 2.2, [sd * 9, 8.6, 0]); });
}

// =============================== PEAKS: the ring of volcano peaks + THE GREAT VOLCANO ===============================
SEC = joint('Peaks', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
{
  const PK = [[300, 360, 180, 85, 1], [330, 420, 250, 110, 1], [8, 380, 170, 90, 0], [42, 430, 230, 110, 1], [80, 360, 150, 80, 0], [118, 420, 210, 105, 1], [152, 360, 160, 80, 0], [188, 410, 240, 110, 1], [222, 370, 170, 85, 0]];
  PK.forEach(([deg, d, h, rb, erupt], i) => {
    const [x, , z] = polar(deg, d), n = 7;
    const M = mountain(SEC, x, z, -61, h, rb, n, 0.16, i % 2 ? [BAS, BAS2, BAS4, BAS2] : [BAS2, BAS, BAS3, BAS4], i * 0.7);
    put(SEC, new T.CylinderGeometry(M.rt * 0.8, M.rt * 0.8, 1.2, n), erupt ? LAVA2 : BAS4, [x, -61 + h - 0.4, z], [0, i * 0.7, 0]);
    for (let k = 0; k < 4; k++) { const p = M.ridge(k * 2, 0.35 + (k % 2) * 0.2, 1); put(SEC, box(14, 7, 12), k % 2 ? BAS3 : ASH, p, [0.1, k, 0.2]); }
    if (erupt) {
      [0, 2, 5].forEach((v, j) => river(SEC, M, v, 0.98, 0.05, 4.5, 5));
      fountain(SEC, M.top, 3.2 + (h / 250) * 1.5, 6, i, 22);
    } else { [1, 4].forEach((v) => river(SEC, M, v, 0.6, 0.05, 3, 3)); }
  });
  // THE GREAT VOLCANO behind the temple (-Z): huge, lava rivers down its face, a colossal frozen eruption
  const GX = 0, GZ = -520, GH = 300;
  const M = mountain(SEC, GX, GZ, -61, GH, 250, 10, 0.17, [BAS, BAS2, BAS4, BAS, BAS3, BAS2], 0.31);
  put(SEC, new T.CylinderGeometry(M.rt * 0.86, M.rt * 0.86, 2, 10), EMB, [GX, -61 + GH - 0.7, GZ], [0, 0.31, 0]);
  ringOf(14, M.rt * 0.96, (x, z, a, i) => put(SEC, box(16, 10 + (i % 3) * 6, 12), i % 2 ? BAS3 : BAS4, [GX + x, -61 + GH + 2, GZ + z], [0.2, -a, 0.15]));
  [9, 0, 1, 8, 3, 6].forEach((v, j) => river(SEC, M, v, 0.99, 0.02, 7 - (j % 2) * 2, 7));
  for (let k = 0; k < 12; k++) { const p = M.ridge(k % 10, 0.15 + (k * 0.07) % 0.6, 2); put(SEC, box(22, 10, 18), k % 2 ? ASH : BAS3, p, [0.15, k, 0.1]); }
  fountain(SEC, M.top, 7, 10, 0.3, 46);
  // its rivers reach the sea as glowing deltas
  [9, 0, 1].forEach((v, j) => { const p = M.ridge(v, 0, 8); bx(SEC, LAVA2, p[0] - 14, p[0] + 14, -60.2, -58.8, p[2] - 10, p[2] + 10); });
}

// =============================== SKY: the red sun, the meteor shower, the ash plume ===============================
SEC = joint('Sky', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
{
  // THE RED SUN: a burning disc (banded) facing the arena, a jagged corona
  const sx = -360, sy = 330, sz = -760, sr = 130, sg = grp(SEC, [sx, sy, sz], [0, Math.atan2(sx, sz) + Math.PI, 0]);
  put(sg, new T.CylinderGeometry(sr, sr, 4, 40), RED, [0, 0, 0], [Math.PI / 2, 0, 0]);
  put(sg, new T.CylinderGeometry(sr * 0.78, sr * 0.78, 4, 40), SUN, [0, 0, 1.5], [Math.PI / 2, 0, 0]);
  put(sg, new T.CylinderGeometry(sr * 0.5, sr * 0.5, 4, 32), LAVA, [0, 0, 3], [Math.PI / 2, 0, 0]);
  put(sg, new T.CylinderGeometry(sr * 0.25, sr * 0.25, 4, 24), LAVA2, [0, 0, 4.5], [Math.PI / 2, 0, 0]);
  ringOf(40, sr + 8, (x, y, a, i) => put(sg, box(8, 10 + (i % 3) * 14, 3), i % 2 ? SUN : LAVA, [x * (1 + (i % 3) * 0.06), y * (1 + (i % 3) * 0.06), -1], [0, 0, a + Math.PI / 2]));
  ringOf(14, sr + 44, (x, y, a, i) => put(sg, box(6, 26 + (i % 2) * 22, 3), i % 2 ? RED : LAVA3, [x, y, -2], [0, 0, a + Math.PI / 2]));
  // dark bands of ash crossing it
  [[-30, 200, 14], [12, 260, 10], [46, 170, 8]].forEach(([y, w, t], i) => put(sg, box(w, t, 3), ASH, [i * 20 - 20, y, 7], [0, 0, 0.05]));

  // THE METEOR SHOWER, frozen mid-fall: a burning rock head, a long glowing trail back up the sky
  const D = V(0.62, -0.72, 0.3).normalize();
  [[-160, 190, -330, 10], [120, 250, -380, 14], [260, 160, -200, 8], [-280, 120, -150, 9], [-60, 310, -280, 12], [220, 330, -60, 9], [-240, 260, 60, 11], [60, 170, 260, 8], [-90, 120, -460, 7], [330, 220, 150, 10], [-400, 200, -300, 9]].forEach(([x, y, z, s], i) => {
    const g = grp(SEC, [x, y, z], [i * 0.7, i * 1.3, i * 0.4]);
    bx(g, BAS4, -s, s, -s * 0.8, s * 0.8, -s * 0.9, s * 0.9); bx(g, BAS2, -s * 0.7, s * 1.1, -s * 0.5, s * 0.9, -s * 0.6, s * 0.7);
    gem(SEC, LAVA2, s * 1.1, [x + D.x * s * 0.6, y + D.y * s * 0.6, z + D.z * s * 0.6]);
    gem(SEC, EMB, s * 0.7, [x + D.x * s * 1.1, y + D.y * s * 1.1, z + D.z * s * 1.1]);
    for (let k = 1; k <= 9; k++) {
      const t = k * s * 1.25, w = s * Math.max(0.35, 1.5 - k * 0.12), jx = (k % 3 - 1) * s * 0.25;
      gem(SEC, k < 3 ? LAVA2 : k < 6 ? LAVA : k < 8 ? LAVA3 : RED, w, [x - D.x * t + jx, y - D.y * t, z - D.z * t - jx]);
    }
  });
  // the ASH PLUME over the great volcano, drifting off to the right, with lightning-hot embers in it
  for (let k = 0; k < 34; k++) { const t = k / 34, x = t * 260 + (rnd() - 0.5) * 60, y = 330 + t * 90 + (rnd() - 0.5) * 50, z = -520 - t * 60 + (rnd() - 0.5) * 50, s = 26 + rnd() * 30; put(SEC, box(s, s * 0.8, s), k % 3 ? ASH : ASH2, [x, y, z], [rnd(), rnd(), rnd()]); if (k % 4 === 0) gem(SEC, LAVA, 5, [x + s * 0.3, y - s * 0.45, z + s * 0.5]); }
}
// ==== MODEL END
