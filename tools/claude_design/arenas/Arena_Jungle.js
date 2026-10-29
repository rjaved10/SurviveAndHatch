// META {"name":"Arena_Jungle","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}
// ==== MODEL START
// JUNGLE BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
ZF_PAD = 0.012; // (anti-flicker: every piece grows by a slightly different hair so flush faces never share a plane - keep this line)
// ===== THE VENOM SERPENT'S ARENA v3 - THE LOST SERPENT TEMPLE =====
// The fight floor is the TOP OF A COLOSSAL OVERGROWN OCTAGONAL ZIGGURAT rising out of a glowing toxic swamp. A GIANT
// STONE SERPENT lies coiled round the rim on the first ledge (its back a wall of carved jade scales with a glowing venom
// spine), arching up over the grand stairway (+Z) and twice more, then rearing up behind the far rim (-Z): a huge
// hooded cobra head with blazing eyes, open jaws and fangs DRIPPING VENOM, its gold-trimmed hood framing a low
// green-gold sun. Slime cascades pour down the temple's terraces from serpent spouts; braziers of toxic fire on carved
// serpent pillars; colossal buttress-rooted jungle trees with glowing vines; ruined gates, broken colonnades, giant
// glowing mushrooms + flowers; cliffs ringing the swamp with toxic waterfalls; fireflies everywhere.
// Angles (ringOf: x = cos a * r, z = sin a * r): 270 = -Z = the serpent's head (beyond the boss); 90 = +Z = the grand
// stairway; 0 / 180 = slime cascades; 45 / 135 / 225 / 315 = brazier pillars. Nothing inside r 68 sticks up above y 0.2.
// Pieces (Roblox imports at most ~20k tris per mesh; each piece here < 9k incl. its glow): Body (temple + floor + swamp),
// Serpent (the coil), Head (neck, hood, head, venom), Jungle (trees), Ruins (pillars, gates, mushrooms, flowers,
// fireflies), Cliffs (cliffs, waterfalls, the sun).
let SEC = root;
const STONE = S(0x7d8068), STONE2 = S(0x686c54), STONE3 = S(0x52563f), DARK = S(0x383b2a), SAND = S(0xb0a070), SAND2 = S(0x8e8054),
  MOSS = S(0x4f8a2a), MOSS2 = S(0x3a6c20), JADE = S(0x2f7a55), JADE2 = S(0x205c3e),
  SERP = S(0x3f6e48), SERP2 = S(0x2c5236), SERP3 = S(0x4e8458), BELLY = S(0xc0ac70), GOLD = S(0xc89a38), GOLD2 = S(0xe0b84c),
  BARK = S(0x5a3e26), BARK2 = S(0x45301c), LEAF = S(0x3c8a2a), LEAF2 = S(0x2a6a1e), LEAF3 = S(0x58a434),
  WATER = S(0x1b3628), WATER2 = S(0x24452e), ROCK = S(0x4a4e3e), ROCK2 = S(0x5c604c), ROCK3 = S(0x3a3d30),
  IVORY = S(0xe8dcbc), STEM = S(0xd2c8a2), PETAL = S(0xc8248a), PETAL2 = S(0xe0389a),
  MOUTH = P(0x5a0e1e), BLK = P(0x0c0a08), TONGUE = P(0xb81a34),
  TOX = G(0x5aff1a), TOX2 = G(0xaaff00), VEN = G(0x14ff6a), EYE = G(0xffc000), SUN = G(0xffa800), SUN2 = G(0xffd200),
  SUNC = G(0xc8f000), PINK = G(0xff22c8), ORNG = G(0xff7000), FIRE = G(0x2cff10), FLY = G(0xd8ff00);
const D2R = Math.PI / 180;
const grp = (par, p, rot) => { const g = new T.Group(); g.position.set(p[0], p[1], p[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
const pyr = (par, mat, r, h, p, down) => put(par, new T.ConeGeometry(r, h, 4), mat, p, [down ? Math.PI : 0, Math.PI / 4, 0]);
const gem = (par, mat, s, p) => put(par, box(s, s, s), mat, p, DIA);
const near = (a, b, tol) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < tol;
const pol = (deg, r, y) => [Math.cos(deg * D2R) * r, y, Math.sin(deg * D2R) * r];
// an oriented box from a to b (WORLD coords, on SEC): w = side width, h = "up" height (up = ref, default world up),
// up/side = offsets of its centre off the a-b line, ext = extra length (closes gaps on curves)
const segB = (par, mat, a, b, w, h, up, side, ext, ref) => {
  const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), f = B.clone().sub(A), L = f.length(); f.normalize();
  const r = ref ? V(ref[0], ref[1], ref[2]).normalize() : V(0, 1, 0);
  let s = new T.Vector3().crossVectors(r, f); if (s.length() < 1e-3) s = new T.Vector3().crossVectors(V(0, 0, 1), f); s.normalize();
  const u = new T.Vector3().crossVectors(f, s);
  const c = A.clone().add(B).multiplyScalar(0.5).add(u.clone().multiplyScalar(up || 0)).add(s.clone().multiplyScalar(side || 0));
  const m = put(par, box(w, h, L + (ext || 0)), mat, [c.x, c.y, c.z]);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(s, u, f));
  return m;
};
// an octagonal tier (a FACE toward +X/+Z/-X/-Z), apo = the distance to a face
const oct = (mat, apo, y0, y1) => put(SEC, new T.CylinderGeometry(apo / Math.cos(Math.PI / 8), apo / Math.cos(Math.PI / 8), y1 - y0, 8), mat, [0, (y0 + y1) / 2, 0], [0, Math.PI / 8, 0]);
// the same octagon NOTCHED for the grand stairway (|x| < hw, z > zc cut away) so the stairs run down in a clean cut
// instead of each terrace's edge sticking up through the steps and the balustrades: three convex prisms (left, right, the middle up to zc)
const octPoly = (apo) => { const R = apo / Math.cos(Math.PI / 8), p = []; for (let k = 0; k < 8; k++) { const f = Math.PI / 8 + k * Math.PI / 4; p.push([R * Math.sin(f), R * Math.cos(f)]); } return p; };
const clipPoly = (poly, nx, nz, d) => { // keep nx * x + nz * z <= d
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const A = poly[i], B = poly[(i + 1) % poly.length], da = nx * A[0] + nz * A[1] - d, db = nx * B[0] + nz * B[1] - d;
    if (da <= 0) out.push(A);
    if ((da < 0) !== (db < 0) && da !== db) { const t = da / (da - db); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
  }
  return out;
};
const prism = (mat, poly, y0, y1) => { const sh = new T.Shape(); poly.forEach((q, i) => (i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]))); const g = new T.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(Math.PI / 2); return put(SEC, g, mat, [0, y1, 0]); };
const octNotch = (mat, apo, y0, y1, hw, zc) => {
  if (zc >= apo) return oct(mat, apo, y0, y1);
  prism(mat, clipPoly(octPoly(apo), 1, 0, -hw), y0, y1);
  prism(mat, clipPoly(octPoly(apo), -1, 0, -hw), y0, y1);
  bx(SEC, mat, -hw, hw, y0, y1, -apo, zc);
};
// TIERS: [top, bottom, apothem, material]
const TIERS = [[-0.05, -6, 72, STONE2], [-6, -20, 94, STONE], [-20, -36, 116, STONE2], [-36, -54, 140, STONE3], [-54, -80, 168, STONE2]];
const SWAMP_Y = -66;

// ================= BODY: the floor, the temple, the swamp =================
// ---- the FLOOR (top y = 0, r 70) + flat inlays (<= 0.2 high) ----
ZF_PAD = 0; // (the floor inlays are layered by hand under the y 0.2 cap - no pad here)
disc(STONE, 70, 0, 2);
put(SEC, new T.CylinderGeometry(56, 56, 0.04, 40), STONE2, [0, 0.01, 0]);
put(SEC, new T.CylinderGeometry(47.5, 47.5, 0.04, 40), SAND2, [0, 0.025, 0]);
put(SEC, new T.CylinderGeometry(9, 9, 0.04, 20), DARK, [0, 0.04, 0]);
ringOf(36, 59, (x, z, a, i) => put(SEC, box(9.4, 0.06, 9), i % 2 ? STONE3 : SAND2, [x, 0.03, z], [0, -a, 0]));        // a ring of big flagstones
ringOf(48, 66.4, (x, z, a, i) => put(SEC, box(1.8, 0.1, 7.6), i % 3 ? JADE : GOLD, [x, 0.05, z], [0, -a, 0]));        // jade + gold border
ringOf(48, 53.2, (x, z, a, i) => put(SEC, box(1, 0.11, 6.8), TOX, [x, 0.06, z], [0, -a, 0]));                          // the venom channel
// the COILED SERPENT MOSAIC: a spiral snake inlaid in jade, head at the outer end looking at the rearing statue (-Z)
{
  const turns = 3.2 * Math.PI, r0 = 6, r1 = 44, step = 3.3;
  const rAt = (t) => r0 + (r1 - r0) * t / turns, th0 = -Math.PI / 2 - turns; // (ends at angle -pi/2 = -Z)
  let t = 0.6, n = 0, last;
  while (t < turns) {
    const r = rAt(t), th = th0 + t, x = Math.cos(th) * r, z = Math.sin(th) * r, w = 1.6 + 4.2 * Math.min(1, t / (turns * 0.55));
    put(SEC, box(w, 0.08, step + 0.5), n % 2 ? JADE : JADE2, [x, n % 2 ? 0.07 : 0.085, z], [0, -th, 0]); // (the overlapping links alternate height: no shared top)
    if (n % 2 === 0) put(SEC, box(w * 0.42, 0.06, 1.4), n % 4 ? SAND : TOX2, [x, 0.13, z], [0, -th + Math.PI / 4, 0]);
    last = [x, z, th, w]; t += step / r; n++;
  }
  const [hx, hz, hth] = last, fx = -Math.sin(hth), fz = Math.cos(hth); // (heading of the spiral at its end)
  const H = grp(SEC, [hx + fx * 5, 0, hz + fz * 5], [0, -Math.atan2(fz, fx), 0]);
  bx(H, JADE2, -3, 6, 0.04, 0.12, -6, 6); bx(H, JADE, 6, 10, 0.04, 0.12, -4.5, 4.5); bx(H, JADE2, 10, 12.5, 0.04, 0.12, -3, 3);
  [-1, 1].forEach((s) => bx(H, EYE, 4, 6.4, 0.1, 0.18, s * 2.4 - 1, s * 2.4 + 1));
  bx(H, TOX, 12.5, 17, 0.06, 0.14, -0.4, 0.4); [-1, 1].forEach((s) => put(H, box(3, 0.08, 0.7), TOX, [18, 0.1, s * 0.9], [0, s * 0.5, 0]));
  put(SEC, new T.CylinderGeometry(4.5, 4.5, 0.12, 16), TOX, [0, 0.07, 0]);
  put(SEC, new T.CylinderGeometry(2.6, 2.6, 0.1, 16), VEN, [0, 0.14, 0]);
}
// glowing VENOM CRACKS running in from the rim + moss creeping over the edge
for (let k = 0; k < 9; k++) { const a0 = (k / 9) * 6.283 + 0.25; let r = 68, a = a0; for (let j = 0; j < 3; j++) { const r2 = r - 4 - (j * 3) % 4, a2 = a + (j % 2 ? 0.07 : -0.05); const x1 = Math.cos(a) * r, z1 = Math.sin(a) * r, x2 = Math.cos(a2) * r2, z2 = Math.sin(a2) * r2; put(SEC, box(Math.hypot(x2 - x1, z2 - z1) + 0.6, 0.12, 0.7), TOX2, [(x1 + x2) / 2, 0.085, (z1 + z2) / 2], [0, -Math.atan2(z2 - z1, x2 - x1), 0]); r = r2; a = a2; } }
for (let k = 0; k < 26; k++) { const a = rnd() * 6.283, r = 60 + rnd() * 8; put(SEC, box(3 + rnd() * 5, 0.08, 2 + rnd() * 3), k % 2 ? MOSS : MOSS2, [Math.cos(a) * r, k % 2 ? 0.09 : 0.075, Math.sin(a) * r], [0, rnd() * 3, 0]); }
ZF_PAD = 0.012;

// ---- THE ZIGGURAT: octagonal terraces stepping out + down into the swamp ----
TIERS.forEach(([top, bot, apo, m], ti) => {
  const zc = 72 + 3 * (Math.floor((-1.2 - top) / 2) + 1); // (where the first step below this terrace's top starts)
  octNotch(m, apo, bot, top, 18, ti > 0 ? zc : 1e9); // (18: the stairs + their serpent balustrades)
  if (ti > 0) octNotch(ti % 2 ? SAND2 : STONE3, apo + 0.7, top - 2.4, top - 0.8, 18.3, zc - 0.3);                                         // a carved trim band
  for (let f = 0; f < 8; f++) {
    const deg = f * 45, g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);
    if (ti === 0) continue;
    const stairs = deg === 90, cas = deg === 0 || deg === 180;
    // carved serpent-eye panels on the faces + glowing gem eyes
    if (!stairs && !cas && ti >= 1 && ti <= 3) [-1, 1].forEach((sd) => { const z = sd * apo * 0.24, yc = (top + bot) / 2 - 0.6; bx(g, SAND, apo - 0.4, apo + 0.5, yc - 3.4, yc + 3.4, z - 5, z + 5); bx(g, DARK, apo + 0.4, apo + 0.8, yc - 1.6, yc + 1.6, z - 3, z + 3); gem(g, (f + ti) % 2 ? TOX : VEN, 1.8, [apo + 0.9, yc, z]); });
    // moss slumped over the lip + vines down the face
    if (!stairs) for (let v = 0; v < 3; v++) { const z = (v - 1) * apo * 0.27 + ((f * 7 + ti * 3) % 5 - 2), len = 5 + ((f + v + ti) % 4) * 3; bx(g, v % 2 ? MOSS : MOSS2, apo - 3, apo + 0.7, top - 0.4, top + 0.5, z - 4, z + 4); bx(g, LEAF2, apo + 0.3, apo + 0.9, top - len, top, z - 0.6, z + 0.6); if ((v + f) % 2) gem(g, TOX2, 1.1, [apo + 0.7, top - len - 0.6, z]); }
    if (ti === 4) for (let v = 0; v < 2; v++) { const zm = (v - 0.5) * (stairs ? 50 : 40); bx(g, MOSS2, apo - 6, apo + 1, top - 0.3, top + 0.4, zm - 7, zm + 7); } // (beside the stair's notch, not over it)
  }
});
// ---- THE GRAND STAIRWAY down the +Z face to the swamp (steep temple stairs, serpent balustrades) ----
for (let k = 0; k < 34; k++) { const z0 = 72 + k * 3, top = -1.2 - k * 2; bx(SEC, k % 2 ? STONE : STONE2, -13, 13, top - 3.2, top, z0, z0 + 3.2); bx(SEC, SAND2, -13.3, 13.3, top - 0.5, top - 0.1, z0 + 2.7, z0 + 3.3); }
segB(SEC, STONE3, [0, -5.07, 76], [0, -66.4, 168], 24, 6, -3, 0, 0); // the stair's core: a slab tilted 1.2 under the steps (a flat-topped block buried them)
[-1, 1].forEach((sd) => {
  segB(SEC, SERP, [sd * 15.5, 0.5, 72], [sd * 15.5, -66.5, 172.5], 5, 5, 0, 0, 2);
  segB(SEC, SERP2, [sd * 15.5, 0.5, 72], [sd * 15.5, -66.5, 172.5], 3, 1.2, 3, 0, 2);
  for (let k = 1; k < 10; k++) { const u = k / 10; gem(SEC, k % 2 ? TOX : VEN, 1.5, [sd * 15.5, 0.5 - 67 * u + 3.6, 72 + 100.5 * u]); }
  // a feathered-serpent HEAD at the foot of each balustrade, jaws open
  const g = grp(SEC, [sd * 15.5, -62, 176]);
  bx(g, SERP, -4.5, 4.5, -4, 4, -6, 4); bx(g, SERP2, -5.2, 5.2, 2.5, 5, -7, 3); bx(g, SERP, -3.6, 3.6, -1, 3.2, 4, 10); bx(g, SERP2, -3.4, 3.4, -5, -2, 3, 9.4);
  bx(g, MOUTH, -3, 3, -2.2, -0.8, 4, 9.6); [-1, 1].forEach((s) => { bx(g, EYE, s * 3.7 - 0.6, s * 3.7 + 0.6, 1.5, 3, 0.5, 3); pyr(g, IVORY, 0.6, 3, [s * 2.2, -2.5, 9], true); bx(g, GOLD, s * 5.6 - 0.5, s * 5.6 + 0.5, -3, 6, -6, 1); });
  bx(g, TOX, -1.2, 1.2, -2.6, -1.4, 9.8, 13);
});
// ---- the SWAMP: dark water, glowing toxic pools, lily pads, reeds ----
bx(SEC, WATER, -560, 560, SWAMP_Y - 2, SWAMP_Y, -560, 560);
for (let k = 0; k < 36; k++) {
  const a = rnd() * 6.283, r = 185 + rnd() * 160, x = Math.cos(a) * r, z = Math.sin(a) * r, s = 6 + rnd() * 16;
  put(SEC, box(s, 0.2, s * (0.6 + rnd() * 0.6)), k % 3 === 0 ? TOX : k % 3 === 1 ? WATER2 : TOX2, [x, SWAMP_Y + 0.1, z], [0, rnd() * 3, 0]);
}
for (let k = 0; k < 28; k++) { const a = rnd() * 6.283, r = 176 + rnd() * 170, x = Math.cos(a) * r, z = Math.sin(a) * r; put(SEC, box(4 + rnd() * 3, 0.3, 4 + rnd() * 3), k % 2 ? LEAF : LEAF3, [x, SWAMP_Y + 0.2, z], [0, rnd() * 3, 0]); if (k % 4 === 0) gem(SEC, k % 8 ? PINK : EYE, 1.2, [x, SWAMP_Y + 1, z]); }
for (let k = 0; k < 18; k++) { const a = rnd() * 6.283, r = 172 + rnd() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r; if (near(a / D2R, 90, 8)) continue; for (let j = 0; j < 3; j++) put(SEC, box(0.6, 6 + j * 2.5, 0.6), j % 2 ? LEAF2 : LEAF3, [x + j * 1.3 - 1.3, SWAMP_Y + 3 + j, z + (j % 2) * 1.2], [0.15 * (j - 1), 0, 0.12 * (1 - j)]); }
// ---- SLIME CASCADES at +X / -X: a serpent spout in the first terrace pours venom down every terrace ----
[0, 180].forEach((deg) => {
  const g = grp(SEC, [0, 0, 0], [0, -deg * D2R, 0]);
  // the spout: a stone serpent head pushing out of the T1 face
  bx(g, SERP2, 93, 101, -15, -7, -6, 6); bx(g, SERP, 100, 106, -13, -8, -4.5, 4.5); bx(g, SERP2, 92.5, 103, -7.5, -5.35, -6.5, 6.5);
  [-1, 1].forEach((s) => { bx(g, EYE, 99, 102, -9.4, -8, s * 4.6 - 0.5, s * 4.6 + 0.5); pyr(g, IVORY, 0.7, 3.4, [104.5, -14.4, s * 2.8], true); });
  bx(g, MOUTH, 101, 106.4, -14.2, -13, -3.4, 3.4);
  // the venom: pours out of the jaw, falls to each ledge, runs across it, over the lip, down to the swamp
  const fall = [[106, -14, -20, 116], [116, -20, -36, 140], [140, -36, -54, 168], [168, -54, SWAMP_Y, 200]];
  fall.forEach(([x0, yTop, yLedge, xEdge], k) => {
    bx(g, k % 2 ? TOX : TOX2, x0 - 0.2, x0 + 1.4, yLedge, yTop, -2.6 - k * 0.8, 2.6 + k * 0.8);              // the falling sheet
    bx(g, VEN, x0 + 0.4, x0 + 1.1, yLedge + 1, yTop - 1, -1, 1);                                             // a bright core
    if (k < 3) bx(g, TOX, x0, xEdge + 0.4, yLedge, yLedge + 0.35, -3.4 - k * 0.8, 3.4 + k * 0.8);              // running over the ledge
    else { put(g, new T.CylinderGeometry(14, 14, 0.3, 12), TOX, [x0 + 8, SWAMP_Y + 0.2, 0]); put(g, new T.CylinderGeometry(8, 8, 0.4, 12), TOX2, [x0 + 6, SWAMP_Y + 0.35, 0]); }
    gem(g, TOX2, 2, [x0 + 2.2, yLedge + 1.2, 0]); gem(g, TOX, 1.4, [x0 + 3.8, yLedge + 2.6, 2]); gem(g, TOX, 1.2, [x0 + 3, yLedge + 2, -2.6]);  // splash
  });
});

// ================= SERPENT: the giant stone serpent coiled round the rim =================
SEC = joint('Serpent', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const HUMPS = [90, 210, 330];
const coilY = (deg) => HUMPS.reduce((y, h) => { const d = Math.abs(((deg - h) % 360 + 540) % 360 - 180); return y + 21 * Math.exp(-(d / 17) * (d / 17)); }, 0);
const A0 = 281, A1 = 622, NSEG = 92;
const cp = (i) => { const deg = A0 + (A1 - A0) * i / NSEG; const r = 83 + 1.6 * Math.sin(deg * D2R * 5); return pol(deg, r, coilY(deg)); };
for (let i = 0; i < NSEG; i++) {
  const a = cp(i), b = cp(i + 1), t = i / NSEG;
  const w = 3 + 10 * Math.min(1, t / 0.16), h = 2.6 + 9.4 * Math.min(1, t / 0.16);
  const deg = A0 + (A1 - A0) * (i + 0.5) / NSEG;
  segB(SEC, i % 2 ? SERP : SERP3, a, b, w + (i % 2 ? 0 : 0.2), h + (i % 2 ? 0 : 0.2), 0, 0, 1.6); // (every other link a hair fatter: the overlaps never share a face)
  segB(SEC, SERP2, a, b, w * 0.5, 1.4, h / 2 + 0.3, 0, 0.6);                                              // the spine ridge
  [-1, 1].forEach((sd) => segB(SEC, i % 2 ? BELLY : SAND, a, b, 0.7, h * 0.36, -h * 0.22, sd * (w / 2 + (i % 2 ? 0.2 : 0.32)), 0.4)); // pale lower flanks
  if (i % 2 === 0) [-1, 1].forEach((sd) => segB(SEC, SERP2, a, b, 0.5, h * 0.3, h * 0.12, sd * (w / 2 + 0.15), -1.2)); // a dark scale band
  if (i % 2 === 1 && t > 0.08) segB(SEC, i % 4 === 1 ? TOX : VEN, a, b, w * 0.26, 0.9, h / 2 + 1.1, 0, -1.6);   // the glowing venom spine
  if (i % 7 === 3 && coilY(deg) < 4) segB(SEC, i % 2 ? MOSS : MOSS2, a, b, w * 0.8, 0.8, h / 2 + 0.75, (i % 3 - 1) * 1.5, -0.8); // moss over its back
  if (i % 9 === 5 && coilY(deg) > 6) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; put(SEC, box(0.6, 7 + (i % 3) * 3, 0.6), LEAF2, [m[0], m[1] - h / 2 - 3 - (i % 3) * 1.5, m[2]]); gem(SEC, TOX2, 1, [m[0], m[1] - h / 2 - 7.2 - (i % 3) * 3, m[2]]); }
}
// the TAIL tip: a stone rattle-spike
{ const a = cp(0), b = cp(1), dx = a[0] - b[0], dz = a[2] - b[2], L = Math.hypot(dx, dz); const m = put(SEC, new T.ConeGeometry(1.6, 6, 4), SERP2, [a[0] + dx / L * 2.6, a[1], a[2] + dz / L * 2.6]); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dx / L, 0, dz / L)); }

// ================= HEAD: the rearing neck, the hood, the head, the venom =================
SEC = joint('Head', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
{
  const e = cp(NSEG), e0 = cp(NSEG - 1);
  const pts = curvePts([e0, e, [-2, 8, -100], [0, 27, -122], [0, 48, -131], [0, 70, -127]], 16);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], t = i / (pts.length - 2);
    const dy = Math.abs(b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const ref = [0, 1 - dy, -dy]; // (lying: back = up; rearing: back = -Z, belly faces the arena)
    const w = 13 + t * 10, h = 12 + t * 6;
    segB(SEC, i % 2 ? SERP : SERP3, a, b, w, h, 0, 0, 1.8, ref);
    segB(SEC, i % 2 ? BELLY : SAND, a, b, w * 0.78, 0.9, -h / 2 - 0.3, 0, -0.4, ref);                   // belly scutes
    segB(SEC, SERP2, a, b, w * 0.5, 1.4, h / 2 + 0.3, 0, 0.6, ref);
    if (i % 2) segB(SEC, TOX, a, b, w * 0.24, 0.9, h / 2 + 1.1, 0, -1.4, ref);
    if (i % 3 === 1) [-1, 1].forEach((sd) => segB(SEC, GOLD, a, b, 0.6, h * 0.9, 0, sd * (w / 2 + 0.2), -1.6, ref));
  }
  // ---- the HOOD: rows of plates, cupped forward, gold-trimmed, glowing venom marks ----
  const HS = grp(SEC, [0, 40, -128]); HS.scale.set(1.6, 1.6, 1.6); // (head + hood built at 1/1.6, scaled up round the neck)
  const hd = grp(HS, [0, 12, -3], [-0.14, 0, 0]);
  for (let y = -25, ri = 0; y <= 30; y += 3, ri++) {
    const k = (y - 4) / 31, w = Math.max(9, 36 * Math.sqrt(Math.max(0, 1 - k * k)));
    [-1, 1].forEach((sd) => {
      const g = grp(hd, [0, y, 0], [0, -sd * 0.26, 0]);
      bx(g, ri % 2 ? SERP : SERP3, 0, sd * w, -1.55, 1.55, ri % 2 ? -2.4 : -2.5, ri % 2 ? 2.4 : 2.5); // (rows alternate depth: the overlapping edges never share a face)
      bx(g, ri % 2 ? GOLD : GOLD2, sd * (w - 2.6), sd * (w + 0.5), -1.6, 1.6, ri % 2 ? -2.7 : -2.85, ri % 2 ? 2.7 : 2.85);                      // the gold rim
      bx(g, SERP2, sd * (w * 0.3), sd * (w - 2.8), -1.4, 1.4, 2.3, 2.64);                                         // dark outer face
      if (w > 14 && (y + 25) % 6 === 0) bx(g, (y + 25) % 12 ? TOX : VEN, sd * (w * 0.45), sd * (w * 0.8), -0.5, 0.5, 2.6, 3.0); // venom bands
      if ((y + 25) % 9 === 0) gem(g, TOX2, 1.6, [sd * (w + 0.8), 0, 0]);
    });
    bx(hd, ri % 2 ? BELLY : SAND, -5.5, 5.5, y - 1.5, y + 1.5, 2.3, 3.1);                                    // throat scutes
  }
  // the false-eye marks on the hood's face, glowing
  [-1, 1].forEach((sd) => { const g = grp(hd, [sd * 17, 12, 4.4], [0, -sd * 0.26, 0]); bx(g, BLK, -4.4, 4.4, -3.4, 3.4, -0.3, 0.3); bx(g, EYE, -3, 3, -2.2, 2.2, 0, 0.6); bx(g, BLK, -0.7, 0.7, -2.4, 2.4, 0.3, 0.9); });
  // vines + moss hanging off the hood
  [-30, -22, 22, 30].forEach((x, i) => { bx(hd, LEAF2, x - 0.4, x + 0.4, -36 - i * 2, -10, -1, 0); gem(hd, TOX2, 1.2, [x, -37 - i * 2, -0.5]); });
  bx(hd, MOSS, -14, -2, 33.4, 34.6, -3, 2); bx(hd, MOSS2, 4, 18, 31.4, 32.6, -3, 2);
  // ---- the HEAD, pitched down at the arena ----
  const hg = grp(HS, [0, 23, 7], [0.36, 0, 0]);
  bx(hg, SERP, -12, 12, -3, 9, -17, 6);                     // cranium
  bx(hg, SERP2, -14.5, 14.5, -7, 4, -15, 1);                // jaw muscles
  bx(hg, SERP3, -9.5, 9.5, 9, 10.8, -15, 5);                // crown plates
  bx(hg, SERP2, -2.2, 2.2, 10.8, 12.4, -16, 3); bx(hg, TOX, -0.7, 0.7, 12.4, 12.9, -14, 1.5);
  bx(hg, SERP, -9, 9, -3, 6.5, 6, 20);                      // snout
  bx(hg, SERP3, -7, 7, -2.8, 4.6, 20, 26);
  bx(hg, SERP2, -5.4, 5.4, -2.4, 3.4, 26, 28.4);
  bx(hg, SERP3, -6.5, 6.5, 6.5, 7.6, 3, 19);                // rostral plates
  [-1, 1].forEach((sd) => put(hg, box(0.5, 1.6, 0.5), SERP2, [sd * 2.8, 1.4, 28.5], [0, 0, sd * 0.6]));        // nostril slits
  bx(hg, SAND, -9.4, 9.4, -4.2, -2.6, 0, 23); bx(hg, SAND, -7.4, 7.4, -4.1, -2.5, 23, 26.4);           // lip scales
  bx(hg, MOUTH, -8, 8, -11, -3, -8, 21);                    // the gaping mouth
  bx(hg, BLK, -4.5, 4.5, -9, -4, -9.5, -7.8); gem(hg, VEN, 3, [0, -9.4, 2]); gem(hg, TOX, 2, [-3, -9.6, 8]); gem(hg, TOX2, 1.6, [3.2, -9.6, 12]); // throat + venom welling up
  [-1, 1].forEach((sd) => {
    put(hg, box(9, 3.8, 15), SERP2, [sd * 8.8, 10.6, 3], [0, 0, sd * 0.3]);                             // angry brow ridge
    put(hg, box(3, 2, 8), SERP3, [sd * 12, 12, -6], [0.5, 0, sd * 0.5]);                                // brow horn scale
    const eg = grp(hg, [sd * 9.6, 6.4, 6.3], [0, sd * 0.3, sd * 0.32]); eg.scale.set(1.6, 1.4, 1.4);
    bx(eg, BLK, -3.6, 3.6, -2, 2, -0.6, 0.4); bx(eg, EYE, -3, 3, -1.5, 1.5, 0, 0.9); bx(eg, BLK, -0.45, 0.45, -1.7, 1.7, 0.5, 1.2); bx(eg, SUN2, sd * -1.7 - 0.4, sd * -1.7 + 0.4, 0.4, 1.1, 0.6, 1.1);
    pyr(hg, IVORY, 1.7, 12, [sd * 6.2, -9, 21], true);                                                   // FANGS
    bx(hg, TOX, sd * 6.2 - 0.6, sd * 6.2 + 0.6, -16.8, -14.6, 20.4, 21.6);                              // venom bead
    for (let k = 0; k < 4; k++) pyr(hg, IVORY, 0.6, 2.6, [sd * 7.6, -4.4, 4 + k * 4.2], true);         // upper teeth
    [0, 1, 2].forEach((k) => put(hg, box(1.6, 6, 7), SERP3, [sd * (13 + k * 0.8), 2 - k * 3, -12 - k * 2], [0.6, 0, sd * 0.5]));  // cheek spikes
  });
  const jg = grp(hg, [0, -6, -11], [0.6, 0, 0]);             // the lower jaw, dropped open
  bx(jg, SERP2, -10, 10, -4.5, 0, 0, 30); bx(jg, BELLY, -8, 8, -5.1, -4.2, 2, 28); bx(jg, MOUTH, -7.6, 7.6, -0.4, 0.4, 2, 28);
  [-1, 1].forEach((sd) => { for (let k = 0; k < 5; k++) pyr(jg, IVORY, 0.55, 2.4, [sd * 7.6, 1.2, 8 + k * 4.3]); });
  const tg = grp(jg, [0, 0.6, 14], [-0.5, 0, 0]);             // the forked tongue lashing out
  bx(tg, TONGUE, -0.8, 0.8, -0.3, 0.3, 0, 18); [-1, 1].forEach((s) => put(tg, box(0.9, 0.5, 6), TONGUE, [s * 1.4, 0, 20], [0, s * 0.45, 0]));
  // ---- VENOM dripping from the fangs, in drops, down to a sizzling pool on the rim ----
  root.updateMatrixWorld(true);
  [-1, 1].forEach((sd) => {
    const tip = new T.Vector3(sd * 6.2, -17, 21); hg.localToWorld(tip);
    const x = tip.x, z = Math.min(tip.z, -Math.sqrt(Math.max(0, 70 * 70 - x * x))); // (never inside r 70)
    for (let y = tip.y - 1, k = 0; y > 2; k++) { const L = 3 + (k % 3) * 1.5; bx(SEC, k % 2 ? TOX : TOX2, x - 0.6, x + 0.6, y - L, y, z - 0.6, z + 0.6); y -= L + 2 + (k % 2) * 1.5; }
    put(SEC, new T.CylinderGeometry(3.4, 3.4, 0.4, 10), TOX, [x, 0.05, z - 3]);
    gem(SEC, TOX2, 1.4, [x + 1.6, 1.4, z - 2]); gem(SEC, VEN, 1.1, [x - 1.8, 2, z - 3.4]);
  });
}

// ================= JUNGLE: colossal buttress-rooted trees with canopies + glowing vines =================
SEC = joint('Jungle', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
const tree = (x, z, h, s, y0) => {
  y0 = y0 ?? SWAMP_Y; const top = y0 + h, lean = (rnd() - 0.5) * 8, lz = (rnd() - 0.5) * 8;
  const P = [[x, y0 - 2, z], [x + lean * 0.2, y0 + h * 0.35, z + lz * 0.2], [x + lean * 0.6, y0 + h * 0.7, z + lz * 0.6], [x + lean, top, z + lz]];
  for (let i = 0; i < 3; i++) { const w = s * (11 - i * 2.4); segB(SEC, i % 2 ? BARK2 : BARK, P[i], P[i + 1], w, w, 0, 0, 2); }
  // buttress roots: tall thin fins flaring down into the swamp
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + rnd() * 0.4, c = Math.cos(a), d = Math.sin(a); segB(SEC, k % 2 ? BARK : BARK2, [x + c * s * 3, y0 + h * 0.24, z + d * s * 3], [x + c * s * 18, y0 - 1, z + d * s * 18], 2 * s, 9 * s, 0, 0, 1); }
  // branches + canopy clusters (2 shades + glowing fruit)
  const crown = (cx, cy, cz, r) => { for (let k = 0; k < 4; k++) { const w = r * (0.6 + rnd() * 0.5); put(SEC, box(w, r * 0.32, w * (0.7 + rnd() * 0.4)), k % 3 === 0 ? LEAF2 : k % 3 === 1 ? LEAF : LEAF3, [cx + (rnd() - 0.5) * r * 0.7, cy + (k % 3) * r * 0.16 - r * 0.1, cz + (rnd() - 0.5) * r * 0.7], [0, rnd() * 3, 0]); } gem(SEC, k2++ % 2 ? PINK : EYE, 1.6 * s, [cx + r * 0.3, cy - r * 0.18, cz]); };
  let k2 = 0;
  const T4 = P[3];
  crown(T4[0], T4[1] + 4 * s, T4[2], 30 * s);
  for (let b = 0; b < 4; b++) {
    const a = b / 4 * 6.283 + rnd(), L = (16 + rnd() * 10) * s, by = y0 + h * (0.62 + b * 0.08);
    const bp = [x + lean * 0.6 + Math.cos(a) * L, by + 8 * s, z + lz * 0.6 + Math.sin(a) * L];
    segB(SEC, BARK, [x + lean * 0.6, by, z + lz * 0.6], bp, 3 * s, 3 * s, 0, 0, 1);
    crown(bp[0], bp[1] + 2 * s, bp[2], 20 * s);
    // vines hanging off the branch, venom glowing at the tips
    for (let v = (b % 2); v < 1 + (b % 2); v++) { const vx = bp[0] - Math.cos(a) * (4 + v * 5) * s, vz = bp[2] - Math.sin(a) * (4 + v * 5) * s, len = (14 + ((b + v) % 3) * 8) * s; put(SEC, box(0.7 * s, len, 0.7 * s), v ? LEAF2 : MOSS2, [vx, bp[1] - len / 2 - 2 * s, vz]); gem(SEC, (b + v) % 2 ? TOX : TOX2, 1.3 * s, [vx, bp[1] - len - 2.6 * s, vz]); }
  }
};
// the two colossal trees flanking the serpent, then the ring of giants round the swamp, then trees on the terraces
tree(-150, -170, 150, 1.25); tree(150, -170, 150, 1.25);
[[200, 240], [155, 250], [125, 215], [20, 250], [60, 232], [100, 262], [-25, 240], [245, 205], [295, 212], [335, 235]].forEach(([deg, r], i) => tree(Math.cos(deg * D2R) * r, Math.sin(deg * D2R) * r, 95 + (i % 4) * 14, 0.85 + (i % 3) * 0.1));
[67.5, 112.5, 157.5, 22.5].forEach((deg, i) => { const r = 128 / Math.cos(Math.PI / 8) * 0.96; tree(Math.cos(deg * D2R) * r, Math.sin(deg * D2R) * r, 50 + (i % 2) * 10, 0.55, -36); });

// ================= RUINS: brazier pillars, ruined gates, colonnade, mushrooms, flowers, fireflies =================
SEC = joint('Ruins', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
// four carved SERPENT PILLARS on the second terrace, a stone snake spiralling up each, toxic fire in a bowl on top
[45, 135, 225, 315].forEach((deg) => {
  const [x, , z] = pol(deg, 107, 0), y0 = -20, y1 = 34;
  bx(SEC, STONE3, x - 7, x + 7, y0, y0 + 4, z - 7, z + 7);
  bx(SEC, STONE2, x - 5, x + 5, y0 + 4, y1, z - 5, z + 5);
  [y0 + 12, y0 + 30, y1 - 4].forEach((y, i) => bx(SEC, i === 1 ? GOLD : SAND, x - 5.6, x + 5.6, y, y + 1.6, z - 5.6, z + 5.6));
  for (let k = 0; k < 30; k++) { const a = k * 0.62, yy = y0 + 6 + k * 1.55; put(SEC, box(2.8, 2.4, 3.6), k % 2 ? SERP : SERP3, [x + Math.cos(a) * 5.6, yy, z + Math.sin(a) * 5.6], [0, -a, 0]); if (k % 4 === 2) put(SEC, box(0.8, 0.8, 2), TOX, [x + Math.cos(a) * 7.1, yy, z + Math.sin(a) * 7.1], [0, -a, 0]); }
  { const a = 30 * 0.62, hx = x + Math.cos(a) * 6.4, hz = z + Math.sin(a) * 6.4; bx(SEC, SERP2, hx - 2.4, hx + 2.4, y1 - 4, y1 + 0.5, hz - 2.4, hz + 2.4); [-1, 1].forEach((s) => gem(SEC, EYE, 1, [hx + s * 1.3, y1 - 1, hz + 2.5])); }
  // the brazier bowl + flame
  bx(SEC, DARK, x - 7.5, x + 7.5, y1, y1 + 3, z - 7.5, z + 7.5); bx(SEC, GOLD2, x - 8, x + 8, y1 + 2.4, y1 + 3.6, z - 8, z + 8);
  [[11, 4, FIRE], [8, 5, FIRE], [6, 4, TOX2], [4, 4, TOX2], [2, 4, SUN2]].reduce((y, [w, h, m], i) => { put(SEC, box(w, h, w), m, [x, y + h / 2, z], [0, i * 0.5, 0]); return y + h * 0.8; }, y1 + 3);
  for (let k = 0; k < 4; k++) gem(SEC, FIRE, 1.4, [x + (k % 2 ? 3 : -3), y1 + 20 + k * 3, z + (k < 2 ? 2 : -2)]);
});
// RUINED TEMPLE GATES: one at the stairway's foot, two half-sunk in the swamp flanking the serpent
const gate = (x, z, rotY, sc, broken) => {
  const g = grp(SEC, [x, SWAMP_Y, z], [0, rotY, 0]), s = sc;
  [-1, 1].forEach((sd) => {
    if (broken && sd > 0) { bx(g, STONE2, 14 * s, 24 * s, 0, 22 * s, -5 * s, 5 * s); put(g, box(9 * s, 7 * s, 9 * s), STONE3, [30 * s, 3 * s, 4 * s], [0.4, 0.3, 0.6]); return; }
    bx(g, STONE2, sd * 14 * s, sd * 24 * s, 0, 46 * s, -5 * s, 5 * s);
    for (let k = 0; k < 4; k++) bx(g, k % 2 ? SAND : SAND2, sd * 13.5 * s, sd * 24.5 * s, (8 + k * 10) * s, (9.4 + k * 10) * s, -5.5 * s, 5.5 * s);
    for (let k = 0; k < 6; k++) gem(g, k % 2 ? TOX : VEN, 1.6 * s, [sd * 19 * s, (6 + k * 7) * s, -5.6 * s]);
    // corbel steps leaning in to the lintel
    for (let k = 0; k < 3; k++) bx(g, STONE, sd * (14 - k * 3.5) * s, sd * (24 - k * 2) * s, (46 + k * 5) * s, (51 + k * 5) * s, -4.6 * s, 4.6 * s);
  });
  if (!broken) {
    bx(g, STONE3, -8 * s, 8 * s, 61 * s, 70 * s, -5 * s, 5 * s);
    // a serpent face carved in the lintel, eyes glowing
    bx(g, SERP, -6 * s, 6 * s, 62 * s, 69 * s, -5.6 * s, -4.8 * s); [-1, 1].forEach((sd) => bx(g, EYE, (sd * 3.4 - 1.1) * s, (sd * 3.4 + 1.1) * s, 66 * s, 67.6 * s, -6 * s, -5.4 * s)); pyr(g, IVORY, 0.8 * s, 3 * s, [-2 * s, 61 * s, -5.4 * s], true); pyr(g, IVORY, 0.8 * s, 3 * s, [2 * s, 61 * s, -5.4 * s], true);
    bx(g, MOSS, -16 * s, 4 * s, 70 * s, 71.4 * s, -5 * s, 5 * s);
  }
  for (let v = 0; v < 4; v++) { const vx = (-20 + v * 12) * s, len = (10 + (v % 3) * 8) * s; bx(g, LEAF2, vx - 0.4, vx + 0.4, 60 * s - len, 60 * s, -6 * s, -5.4 * s); }
};
gate(0, 186, Math.PI, 0.62, false);
gate(-150, -235, 0.5, 0.75, true); gate(160, -240, -0.45, 0.7, false);
// a broken COLONNADE on the third terrace
ringOf(24, 128, (x, z, a, i) => {
  const deg = a / D2R; if ([90, 270, 0, 180].some((d) => near(deg, d, 14)) || i % 2 === 0) return;
  const h = 10 + ((i * 7) % 5) * 5;
  bx(SEC, STONE2, x - 3, x + 3, -36, -36 + h, z - 3, z + 3); bx(SEC, SAND, x - 3.5, x + 3.5, -36 + h * 0.5, -36 + h * 0.5 + 1, z - 3.5, z + 3.5);
  if (i % 3 === 0) put(SEC, box(6, 6, 6), STONE3, [x + 4, -33, z + 3], [0.3, a, 0.5]); else bx(SEC, MOSS, x - 3.2, x + 3.2, -36 + h, -35.4 + h, z - 3.2, z + 3.2);
});
// GIANT GLOWING MUSHROOMS (terraces + swamp)
const shroom = (x, y, z, s, m) => {
  bx(SEC, STEM, x - 1.2 * s, x + 1.2 * s, y, y + 8 * s, z - 1.2 * s, z + 1.2 * s);
  put(SEC, box(9 * s, 2 * s, 9 * s), m, [x, y + 8.6 * s, z], [0, s, 0]); put(SEC, box(6 * s, 2 * s, 6 * s), m, [x, y + 10.4 * s, z], [0, s + 0.4, 0]); put(SEC, box(2.6 * s, 1.2 * s, 2.6 * s), SUN2, [x, y + 11.8 * s, z], [0, s, 0]);
  bx(SEC, STEM, x - 4.6 * s, x + 4.6 * s, y + 7.2 * s, y + 7.7 * s, z - 4.6 * s, z + 4.6 * s);
};
[[22.5, 105, -20], [157.5, 105, -20], [202.5, 104, -20], [337.5, 104, -20], [10, 152, -54], [170, 152, -54], [250, 150, -54], [290, 150, -54], [60, 154, -54], [120, 154, -54]].forEach(([deg, r, y], i) => {
  const [x, , z] = pol(deg, r, 0), m = [PINK, TOX, ORNG][i % 3];
  shroom(x, y, z, 1.1 + (i % 3) * 0.35, m); shroom(x - 5, y, z - 3, 0.75, [TOX, ORNG, PINK][i % 3]);
});
for (let k = 0; k < 12; k++) { const a = rnd() * 6.283, r = 190 + rnd() * 110; shroom(Math.cos(a) * r, SWAMP_Y, Math.sin(a) * r, 1.6 + rnd() * 1.4, [PINK, TOX, ORNG][k % 3]); }
// GIANT FLOWERS: magenta petals round a glowing gold heart
const flower = (x, y, z, s) => { bx(SEC, LEAF2, x - 0.6 * s, x + 0.6 * s, y, y + 5 * s, z - 0.6 * s, z + 0.6 * s); for (let p = 0; p < 6; p++) { const a = p / 6 * 6.283; put(SEC, box(2.8 * s, 0.6 * s, 6 * s), p % 2 ? PETAL : PETAL2, [x + Math.cos(a) * 3.4 * s, y + 5.4 * s, z + Math.sin(a) * 3.4 * s], [0.45, Math.PI / 2 - a, 0]); } put(SEC, box(2.4 * s, 1.4 * s, 2.4 * s), EYE, [x, y + 5.8 * s, z], [0, 0.4, 0]); };
[[30, 106], [150, 106], [195, 106], [345, 106], [75, 128], [105, 128], [250, 130], [290, 130]].forEach(([deg, r], i) => { const [x, , z] = pol(deg, r, 0); flower(x, r < 110 ? -20 : -36, z, 1.2 + (i % 2) * 0.5); });
for (let k = 0; k < 14; k++) { const a = rnd() * 6.283, r = 180 + rnd() * 140; flower(Math.cos(a) * r, SWAMP_Y, Math.sin(a) * r, 1.6 + rnd()); }
// FIREFLIES
for (let k = 0; k < 110; k++) { const a = rnd() * 6.283, r = 76 + rnd() * 230, y = -50 + rnd() * 120; if (r < 100 && y > -8 && y < 30) continue; put(SEC, box(0.9, 0.9, 0.9), k % 4 ? FLY : EYE, [Math.cos(a) * r, y, Math.sin(a) * r], DIA); }

// ================= CLIFFS: jungle cliffs round the swamp, toxic waterfalls, the green-gold sun =================
SEC = joint('Cliffs', [0, 0, 0], {});
ZF_PAD = 0.03; // (far scenery, seen from 100+ studs: a bigger anti-flicker gap)
for (let k = 0; k < 30; k++) {
  const deg = k * 12 + (k % 3) * 2, a = deg * D2R, r = 380 + (k % 4) * 22, behind = near(deg, 270, 30);
  const h = behind ? 20 + (k % 3) * 12 : 70 + ((k * 37) % 5) * 22, w = 52 + (k % 3) * 14;
  const g = grp(SEC, [Math.cos(a) * r, SWAMP_Y, Math.sin(a) * r], [0, -a, 0]);
  // a mesa built of stacked, slightly twisted rock layers, stepping back as it rises
  const t1 = 0.12 * ((k % 3) - 1), t2 = -0.1 * ((k % 4) - 1.5);
  bx(g, k % 2 ? ROCK : ROCK3, -20, 34, -4, h * 0.5, -w / 2, w / 2);
  put(g, box(48, h * 0.3, w * 0.86), k % 2 ? ROCK2 : ROCK, [9, h * 0.62, w * 0.04 * ((k % 3) - 1)], [0, t1, 0.04]);
  put(g, box(40, h * 0.28, w * 0.66), k % 2 ? ROCK3 : ROCK2, [14, h * 0.86, -w * 0.05 * ((k % 3) - 1)], [0, t2, 0]);
  bx(g, ROCK3, -27, -14, -4, h * 0.3, -w * 0.4, w * 0.25);                                 // a lower shelf
  put(g, box(42, 2.4, w * 0.7), MOSS2, [14, h + 1, 0], [0, t2, 0]);                        // jungle cap
  for (let j = 0; j < 3; j++) put(g, box(20 + j * 4, 9, 20), j % 2 ? LEAF : LEAF2, [2 + j * 9, h + 5 + (j % 2) * 3, (j - 1) * w * 0.26], [0, j * 0.7, 0]);
  put(g, box(18, 6, 18), LEAF3, [-22, h * 0.3 + 3, -w * 0.1], [0, 0.5, 0]);
  for (let v = 0; v < 2; v++) bx(g, LEAF2, -20.8, -20.2, h * 0.5 - 14 - v * 8, h * 0.5, (v - 0.5) * w * 0.5 - 0.6, (v - 0.5) * w * 0.5 + 0.6);
  // TOXIC WATERFALLS on some cliffs
  if (k % 3 === 1 && !behind) {
    const zc = (k % 2 ? -1 : 1) * w * 0.15;
    bx(g, TOX, -21.6, -20.4, 0, h * 0.5 + 0.5, zc - 6, zc + 6); bx(g, TOX2, -22.4, -21.4, 2, h * 0.5, zc - 2.4, zc + 2.4);
    bx(g, TOX, -16.4, -15, h * 0.5, h * 0.76, zc - 4, zc + 4); bx(g, TOX, -21, -15, h * 0.5 - 0.6, h * 0.5 + 0.8, zc - 5, zc + 5);
    put(g, new T.CylinderGeometry(15, 15, 0.4, 12), TOX, [-30, 0.3, zc]); put(g, new T.CylinderGeometry(8, 8, 0.6, 10), TOX2, [-26, 0.6, zc]);
  }
}
// the low GREEN-GOLD SUN behind the serpent's hood, rays + a misty halo of venom-green
{
  const sz = -600, sy = 262, sr = 96;
  put(SEC, new T.CylinderGeometry(sr, sr, 3, 40), SUN, [0, sy, sz], [Math.PI / 2, 0, 0]);
  put(SEC, new T.CylinderGeometry(sr * 0.72, sr * 0.72, 3, 32), SUNC, [0, sy, sz + 2], [Math.PI / 2, 0, 0]);
  ringOf(40, sr + 9, (x, y, a, i) => put(SEC, box(15, 7, 2), i % 2 ? SUN : ORNG, [x, sy + y, sz - 1], [0, 0, a + Math.PI / 2]));       // a blazing rim
  ringOf(28, sr + 26, (x, y, a, i) => { if (i % 2) put(SEC, box(20, 5, 2), TOX2, [x, sy + y, sz - 2], [0, 0, a + Math.PI / 2]); });   // a venom-green halo
  ringOf(20, sr + 44, (x, y, a, i) => { if (i % 3 === 0) put(SEC, box(16, 3, 2), TOX, [x, sy + y, sz - 3], [0, 0, a + Math.PI / 2]); });
}
// ==== MODEL END
