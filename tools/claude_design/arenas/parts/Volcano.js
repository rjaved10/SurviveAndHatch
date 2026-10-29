
const BAS = S(0x3a2a24), BAS2 = S(0x2a1e1a), BAS3 = S(0x4e3a30), ROCK = S(0x241814), LAVA = G(0xff6a1a), LAVA2 = G(0xffc04a), LAVA3 = G(0xff3a10);
// the lava SEA: a huge glowing disc way below, with darker crust rafts floating on it
disc(LAVA3, 260, -14, 2);
for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, d = 90 + rnd() * 150; bx(root, BAS2, Math.cos(a) * d - 6, Math.cos(a) * d + 6, -14, -12.6, Math.sin(a) * d - 4, Math.sin(a) * d + 4, [0, a, 0]); }
// the ISLAND: a round basalt top, a thicker body under it stepping out like a cliff
disc(BAS, R + 6, 0, 3);
disc(BAS2, R + 10, -3.05, 6);
disc(ROCK, R + 4, -9.1, 6);
// glowing lava cracks across the floor (flat, 0.1 high) - a branching star from the middle
for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3; for (let j = 0; j < 4; j++) { const d = 12 + j * 12; put(root, box(11, 0.12, 0.9), j % 2 ? LAVA : LAVA2, [Math.cos(a + j * 0.12) * d, 0.04, Math.sin(a + j * 0.12) * d], [0, -(a + j * 0.12), 0]); } }
// the jagged RIM: rocks round the edge, pointing up and out
ringOf(30, R + 7, (x, z, a, i) => put(root, slope(5, 7 + (i % 3) * 4, 5), i % 2 ? BAS3 : ROCK, [x, 2, z], [-0.25, -a + Math.PI / 2, 0]));
// VOLCANO SPIRES behind the island (out at r ~140), smoking glowing craters
[[0.6, 150, 70], [2.1, 140, 55], [3.5, 160, 85], [4.9, 145, 60]].forEach(([a, d, h]) => {
  const x = Math.cos(a) * d, z = Math.sin(a) * d;
  for (let i = 0; i < 6; i++) { const w = 46 - i * 7; bx(root, i % 2 ? BAS2 : BAS, x - w / 2, x + w / 2, -14 + i * h / 6, -14 + (i + 1) * h / 6, z - w / 2, z + w / 2, [0, a, 0]); }
  bx(root, LAVA, x - 4, x + 4, -14 + h, -12 + h, z - 4, z + 4);
  [-1, 1].forEach((sd) => bx(root, LAVA2, x + sd * 6 - 1, x + sd * 6 + 1, -14, -14 + h * 0.9, z - 1, z + 1, [0, a, sd * 0.12]));
});
// lava GEYSERS round the island (tall glowing columns out in the sea)
ringOf(6, 100, (x, z, a, i) => { bx(root, BAS2, x - 4, x + 4, -14, -10, z - 4, z + 4); bx(root, LAVA, x - 1.6, x + 1.6, -10, 6 + (i % 3) * 8, z - 1.6, z + 1.6); bx(root, LAVA2, x - 2.4, x + 2.4, 6 + (i % 3) * 8, 9 + (i % 3) * 8, z - 2.4, z + 2.4); });
