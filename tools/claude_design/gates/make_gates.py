"""python make_gates.py -> gates/Gate_<Key>.js (one per boss)
BLOCK-BUILT BOSS GATES v2 (owner: "make the gate too ... the volcano gate has to be redone" -> v1 "dont they all look
the same?"): every gate its OWN silhouette, not one frame recoloured -
  Volcano  = a VOLCANO: rock slopes stepping up from both sides to a smoking crater peak over the door, lava falls.
  Jungle   = a jungle TEMPLE with a giant stone SERPENT coiled up the sides + arching over the top, its fanged head down.
  Crystal  = a jagged crystal CAVE MOUTH of huge shards (tallest in the middle), crystals growing out of the door.
  Shadow   = a dark gothic CASTLE gate: tall thin spires with crowns, a pointed arch, a swirling void ring on the door.
1 design unit = 1 stud, FULL SIZE (200 wide = the path), ground y = 0, the FRONT faces -Z. Two pieces: the FRAME (root
-> "Body": stays) and the DOOR (joint 'Door': the slab filling x -74..74, y 0..66 - it crumbles when you win). The
boss's own head is mounted on the door by BossClient at y ~30, centre."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

COMMON = """const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const DOOR = joint('Door', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DW = 74, DH = 66; // the door: x -74..74, y 0..66
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
"""

G = {}

# ------------------------------------------------------------------ VOLCANO: a volcano
G["Volcano"] = ("Molten Guardian", """
const ROCK = S(0x2c201c), ROCK2 = S(0x3e2c26), ROCK3 = S(0x1c1412), ASH = S(0x4a3a34), LAVA = G(0xff6a1a), LAVA2 = G(0xffc04a), CRUST = S(0x3a1a12);
// the slopes: stepped rock layers from the ground at the path edges up to a crater over the door (x 0, y ~112)
for (let i = 0; i < 9; i++) {
  const y0 = i * 12.5, half = 100 - i * 9.5; // each layer narrower
  [-1, 1].forEach((sd) => {
    const inner = i < 6 ? DW + 1 : 0; // (below the lintel the door gap stays open)
    if (half > inner) bx(root, i % 2 ? ROCK2 : ROCK, sd > 0 ? inner : -half, sd > 0 ? half : -inner, y0, y0 + 12.5, -14 + i, 14 - i);
  });
  bx(root, ROCK3, -half, half, y0 + 11.9, y0 + 12.6, -14.3 + i, -13.7 + i); // a dark ledge line
}
bx(root, ROCK2, -DW - 1, DW + 1, 66, 75, -8, 8); // the lintel over the door
bx(root, LAVA, -DW, DW, 65.2, 66.4, -8.4, 8.4);
// the crater: a rim of rocks round a lava pool, smoke-dark peak
bx(root, CRUST, -14, 14, 112, 117, -6, 6);
bx(root, LAVA, -10, 10, 115, 118, -4, 4);
bx(root, LAVA2, -5, 5, 117, 121, -2, 2);
for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; put(root, box(5, 5 + (k % 3) * 2, 5), ROCK3, [Math.cos(a) * 13, 118, Math.sin(a) * 4.5], [0, a, 0.2]); }
// LAVA FALLS: glowing rivers running down the front of the slopes in steps
[-1, 1].forEach((sd) => [[34, 104], [62, 70]].forEach(([x, top]) => {
  for (let y = top; y > 4; y -= 12.5) { const k = Math.floor((top - y) / 12.5); bx(root, k % 2 ? LAVA : LAVA2, sd * (x + k * 3) - 2, sd * (x + k * 3) + 2, y - 12.5, y, -15 + k * 0.8, -14 + k * 0.8); }
  bx(root, LAVA, sd * x - 5, sd * x + 5, 0, 1.2, -18, -12); // a pool at the foot
}));
// ash boulders at the base
[-92, -80, 80, 92].forEach((x, k) => bx(root, ASH, x - 4, x + 4, 0, 6 + k % 2 * 3, -20, -12, [0, k * 0.4, 0]));
// THE DOOR: cooled lava rock, cracked with glowing seams, a crust frame
bx(DOOR, CRUST, -DW, DW, 0, DH, -3.5, 3.5);
bx(DOOR, ROCK3, -DW + 4, DW - 4, 4, DH - 4, -4.2, -3.5);
[[-60, 50, 0.6], [-40, 20, -0.4], [-20, 44, 0.9], [22, 54, -0.7], [44, 26, 0.5], [60, 48, -0.9], [-55, 12, 0.2], [30, 12, -0.3]].forEach(([x, y, r]) => {
  put(DOOR, box(14, 1.1, 0.6), LAVA, [x, y, -4.4], [0, 0, r]);
  put(DOOR, box(7, 0.9, 0.6), LAVA2, [x + 5 * Math.cos(r), y + 5 * Math.sin(r) + 3, -4.4], [0, 0, r + 1.0]);
});
bx(DOOR, LAVA, -0.8, 0.8, 0, DH, -4, 4); // the glowing seam
""")

# ------------------------------------------------------------------ JUNGLE: a temple + a giant serpent arching over it
G["Jungle"] = ("Venom Serpent", """
const STONE = S(0x6e7a5a), STONE2 = S(0x56624a), STONE3 = S(0x3e4a36), MOSS = S(0x4c8a2c), VINE = S(0x2e7a2a),
  SNAKE = S(0x3a7a3e), SNAKE2 = S(0x2a5a2e), BELLY = S(0xc8c070), FANG = S(0xf0ead0), TOX = G(0x7aff3a), TOX2 = G(0xd2ff6a);
// the TEMPLE: two stepped pyramids flanking the door, a carved stone lintel between them
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 6; i++) { const w = 30 - i * 3.6, x = sd * 87, y = i * 11; bx(root, i % 2 ? STONE2 : STONE, x - w / 2, x + w / 2, y, y + 11, -w / 2, w / 2); bx(root, MOSS, x - w / 2 - 0.2, x + w / 2 + 0.2, y + 10.4, y + 11.3, -w / 2 - 0.2, w / 2 + 0.2); }
  [8, 30, 52].forEach((y) => { bx(root, STONE3, sd * 87 - 5, sd * 87 + 5, y, y + 7, -15.4 + y / 22, -14.6 + y / 22); bx(root, TOX, sd * 87 - 1.5, sd * 87 + 1.5, y + 2, y + 5, -15.7 + y / 22, -15.2 + y / 22); });
});
bx(root, STONE2, -DW - 1, DW + 1, 66, 76, -10, 10);
for (let x = -68; x <= 68; x += 8.5) bx(root, (Math.round(x / 8.5)) % 2 ? STONE3 : STONE, x - 3.5, x + 3.5, 68, 74, -10.6, -10);
bx(root, TOX, -DW, DW, 65.2, 66.4, -10.4, 10.4);
// THE SERPENT: its body rises out of the ground behind the left pyramid, ARCHES over the whole gate in segments, and its
// head hangs down over the middle of the door, jaws open, fangs out; the tail coils round the right pyramid
const arch = (u) => { const a = Math.PI * u; return [-98 * Math.cos(a), 30 + 74 * Math.sin(a)]; };
for (let i = 0; i <= 26; i++) {
  const u = i / 26, [x, y] = arch(u), w = 11 - Math.abs(u - 0.5) * 6;
  bx(root, i % 2 ? SNAKE : SNAKE2, x - w / 2, x + w / 2, y - w / 2, y + w / 2, 4, 4 + w);
  bx(root, BELLY, x - w * 0.35, x + w * 0.35, y - w / 2 - 0.4, y - w / 2 + 1.2, 5, 3 + w); // the pale belly underneath
  if (i % 3 === 0) bx(root, TOX, x - 1, x + 1, y + w / 2, y + w / 2 + 1.4, 6, 8); // glowing spine dots
}
// the HEAD over the door's top centre, pointing down at you
bx(root, SNAKE2, -9, 9, 92, 104, -6, 10);
bx(root, SNAKE, -8, 8, 86, 94, -10, 4); // snout
bx(root, SNAKE2, -10, 10, 102, 106, -8, 10); // brow
[-1, 1].forEach((sd) => { bx(root, TOX, sd * 5 - 2, sd * 5 + 2, 97, 100, -6.4, -5.8); bx(root, TOX2, sd * 5 - 0.8, sd * 5 + 0.8, 97.6, 99.4, -6.6, -6.3); put(root, slope(2, 6, 2), FANG, [sd * 4.5, 83, -9], [Math.PI, 0, 0]); });
bx(root, BELLY, -6, 6, 84, 86, -11, -1); // the lower jaw
bx(root, S(0xd04a5a), -1, 1, 80, 85, -12, -10); // a forked tongue
// vines everywhere
for (let k = 0; k < 14; k++) { const x = -90 + k * 14; bx(root, VINE, x - 0.6, x + 0.6, 40 + (k % 3) * 8, 66, -11, -10.4); bx(root, MOSS, x - 2, x + 2, 40 + (k % 3) * 8, 42 + (k % 3) * 8, -11.2, -10.2); }
// THE DOOR: carved stone, a serpent-scale pattern, a toxic seam
bx(DOOR, STONE, -DW, DW, 0, DH, -3.5, 3.5);
bx(DOOR, STONE2, -DW + 3, DW - 3, 4, DH - 4, -4.2, -3.5);
for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) { if ((r + c) % 2) continue; bx(DOOR, STONE3, -DW + 6 + c * 11, -DW + 13 + c * 11, 7 + r * 9.5, 13 + r * 9.5, -4.6, -4.2); }
bx(DOOR, TOX, -0.8, 0.8, 0, DH, -4, 4);
""")

# ------------------------------------------------------------------ CRYSTAL: a jagged crystal cave mouth
G["Crystal"] = ("Crystal Golem", """
const CAVE = S(0x3a3050), CAVE2 = S(0x2a2240), CAVE3 = S(0x4a3e66), AME = S(0x6a4aa8), CRY = G(0x6ae8ff), CRY2 = G(0xc08aff), CRY3 = G(0xe8f8ff);
const shard = (par, x, y, z, h, w, m, rz, ry) => { put(par, box(w, h, w), m, [x, y + h / 2, z], [0, ry || 0, rz || 0]); put(par, box(w * 0.72, w * 0.72, w * 0.72), m, [x - Math.sin(rz || 0) * h / 2, y + h * Math.cos(rz || 0), z], DIA); };
// the cave rock: rough boulder walls either side, and a rocky overhang over the door
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 7; i++) { const x = sd * (82 + (i % 2) * 6), y = i * 12, w = 30 - i * 2; bx(root, i % 2 ? CAVE2 : CAVE, x - w / 2, x + w / 2, y, y + 13, -12 + (i % 3), 12 - (i % 2) * 2, [0, i * 0.15 * sd, 0]); }
});
bx(root, CAVE3, -DW - 2, DW + 2, 66, 78, -10, 10);
bx(root, CAVE2, -60, 60, 78, 86, -8, 8);
// THE SHARDS: huge crystals bursting out round the mouth - tallest in the middle, leaning outwards, a jagged crown
[[0, 86, 34, 9, CRY, 0], [-14, 84, 26, 7, CRY2, 0.25], [14, 84, 28, 7, CRY3, -0.25], [-30, 80, 22, 6, CRY, 0.4], [30, 80, 20, 6, CRY2, -0.4],
 [-48, 76, 16, 5, CRY3, 0.55], [48, 76, 17, 5, CRY, -0.55], [-66, 72, 14, 5, CRY2, 0.7], [66, 72, 13, 5, CRY3, -0.7]].forEach(([x, y, h, w, m, rz]) => shard(root, x, y, -2, h, w, m, rz));
// shards jutting from the side walls + the ground in front
[-1, 1].forEach((sd) => {
  [[96, 20, 22, 6, 0.6], [92, 46, 18, 5, 0.8], [80, 0, 14, 5, 0.3], [68, 0, 9, 4, 0.15]].forEach(([x, y, h, w, rz], k) => shard(root, sd * x, y, -12 - k, h, w, k % 2 ? CRY : CRY2, -sd * rz));
});
// THE DOOR: a wall of dark amethyst with crystals growing out of it, a cyan seam
bx(DOOR, CAVE2, -DW, DW, 0, DH, -3.5, 3.5);
bx(DOOR, AME, -DW + 3, DW - 3, 3, DH - 3, -4, -3.5);
[[-58, 10, 10, 0.4], [-40, 40, 8, -0.3], [-22, 14, 12, 0.2], [24, 18, 11, -0.25], [42, 44, 9, 0.35], [60, 12, 10, -0.4], [-56, 50, 7, 0.6], [56, 54, 7, -0.6]].forEach(([x, y, h, rz], k) => {
  shard(DOOR, x, y, -6, h, 3.4, k % 3 === 0 ? CRY : k % 3 === 1 ? CRY2 : CRY3, rz, 0.3);
  shard(DOOR, x + 3, y - 2, -5, h * 0.6, 2.2, k % 2 ? CRY2 : CRY, rz + 0.4, 0.5);
});
bx(DOOR, CRY, -0.8, 0.8, 0, DH, -4, 4);
""")

# ------------------------------------------------------------------ SHADOW: a dark gothic castle gate
G["Shadow"] = ("Shadow King", """
const OBS = S(0x1c1624), OBS2 = S(0x2a2236), OBS3 = S(0x120e18), GOLD = S(0xc89a3a), GOLD2 = S(0xe8c060), RUNE = G(0xb06aff), RUNE2 = G(0xff4fd8), VOID = S(0x08060c), SOUL = G(0xe0c8ff);
const spire = (x, h, w) => { // a tall thin gothic spire: stacked, narrowing, a pointed cap and a little crown
  let y = 0;
  [[w, h * 0.4], [w * 0.82, h * 0.25], [w * 0.65, h * 0.2], [w * 0.5, h * 0.15]].forEach(([ww, hh], i) => { bx(root, i % 2 ? OBS2 : OBS, x - ww / 2, x + ww / 2, y, y + hh, -ww / 2, ww / 2); bx(root, GOLD, x - ww / 2 - 0.3, x + ww / 2 + 0.3, y + hh - 0.8, y + hh, -ww / 2 - 0.3, ww / 2 + 0.3); y += hh; });
  put(root, slope(w * 0.5, w * 1.6, w * 0.25), OBS3, [x, y + w * 0.8, -w * 0.125], []); put(root, slope(w * 0.5, w * 1.6, w * 0.25), OBS3, [x, y + w * 0.8, w * 0.125], [0, Math.PI, 0]);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; bx(root, GOLD2, x + Math.cos(a) * w * 0.3 - 0.7, x + Math.cos(a) * w * 0.3 + 0.7, y - 0.5, y + 2.5 + (k % 2) * 1.5, Math.sin(a) * w * 0.3 - 0.7, Math.sin(a) * w * 0.3 + 0.7); }
  for (let yy = 8; yy < h * 0.6; yy += 14) { put(root, box(1.2, 5, 0.6), RUNE, [x - 1.5, yy, -w / 2 - 0.3], [0, 0, 0.5]); put(root, box(1.2, 5, 0.6), RUNE, [x + 1.5, yy, -w / 2 - 0.3], [0, 0, -0.5]); }
};
[-1, 1].forEach((sd) => { spire(sd * 88, 120, 16); spire(sd * 72, 86, 10); spire(sd * 100, 70, 8); });
// the POINTED ARCH over the door: blocks stepping up to a peak, a gold trim, a big glowing gem at the top
for (let i = 0; i <= 14; i++) { const u = i / 14, x = -DW + u * DW * 2, y = 66 + (1 - Math.abs(u - 0.5) * 2) * 32; bx(root, i % 2 ? OBS2 : OBS, x - 6, x + 6, 66, y + 4, -7, 7); bx(root, GOLD, x - 6.2, x + 6.2, y + 3, y + 4.2, -7.2, 7.2); }
put(root, box(6, 6, 6), RUNE2, [0, 104, -4], DIA);
put(root, box(3.6, 3.6, 3.6), SOUL, [0, 104, -4.5], [0, Math.PI / 4, 0]);
// floating crowns round the top
[[-40, 112], [40, 112], [0, 124]].forEach(([x, y]) => { bx(root, GOLD, x - 4, x + 4, y, y + 2, -2, 2); for (let k = 0; k < 5; k++) bx(root, GOLD2, x - 4 + k * 2 - 0.5, x - 4 + k * 2 + 0.5, y + 2, y + 4 + (k % 2) * 1.5, -0.5, 0.5); });
// THE DOOR: black slabs, gold trim, a swirling VOID RING in the middle (behind the boss's face), rune lines
bx(DOOR, OBS, -DW, DW, 0, DH, -3.5, 3.5);
bx(DOOR, GOLD, -DW + 2, DW - 2, DH - 4, DH - 3, -4, -3.5);
for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = 22; put(DOOR, box(9, 2.4, 1), k % 2 ? RUNE : RUNE2, [Math.cos(a) * r, 33 + Math.sin(a) * r, -4.2], [0, 0, a + Math.PI / 2 + 0.3]); }
bx(DOOR, VOID, -17, 17, 16, 50, -4.1, -3.6);
[[-55, 1], [55, -1]].forEach(([x, s2]) => { for (let i = 0; i < 4; i++) { const y = 10 + i * 14; put(DOOR, box(1.1, 7, 0.4), RUNE, [x - 4, y, -4.4], [0, 0, 0.55 * s2]); put(DOOR, box(1.1, 7, 0.4), RUNE, [x + 4, y, -4.4], [0, 0, -0.55 * s2]); } });
bx(DOOR, RUNE2, -0.8, 0.8, 0, 14, -4, 4);
bx(DOOR, RUNE2, -0.8, 0.8, 52, DH, -4, 4);
""")

for key, (title, body) in G.items():
    head = '// META {"name":"Gate_%s","rarity":"Kit","egg":"Gate","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[60,70,-240],"look":[0,50,0]}\n// ==== MODEL START\n' % key
    head += "// %s BOSS GATE v2 - BLOCK-BUILT (tools/claude_design/gates/make_gates.py)\n" % title.upper()
    open(os.path.join(HERE, "Gate_%s.js" % key), "w", encoding="utf-8").write(head + COMMON + body + "// ==== MODEL END\n")
    print("Gate_" + key)
