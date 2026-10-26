// META {"name":"Gate_Jungle","rarity":"Kit","egg":"Gate","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[60,70,-240],"look":[0,50,0]}
// ==== MODEL START
// VENOM SERPENT BOSS GATE v2 - BLOCK-BUILT (tools/claude_design/gates/make_gates.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const DOOR = joint('Door', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DW = 74, DH = 66; // the door: x -74..74, y 0..66
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };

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
// ==== MODEL END
