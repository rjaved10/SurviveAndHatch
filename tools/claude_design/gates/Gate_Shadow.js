// META {"name":"Gate_Shadow","rarity":"Kit","egg":"Gate","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[60,70,-240],"look":[0,50,0]}
// ==== MODEL START
// SHADOW KING BOSS GATE v2 - BLOCK-BUILT (tools/claude_design/gates/make_gates.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const DOOR = joint('Door', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DW = 74, DH = 66; // the door: x -74..74, y 0..66
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };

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
// ==== MODEL END
