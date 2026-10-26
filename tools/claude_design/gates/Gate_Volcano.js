// META {"name":"Gate_Volcano","rarity":"Kit","egg":"Gate","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[60,70,-240],"look":[0,50,0]}
// ==== MODEL START
// MOLTEN GUARDIAN BOSS GATE v2 - BLOCK-BUILT (tools/claude_design/gates/make_gates.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const DOOR = joint('Door', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DW = 74, DH = 66; // the door: x -74..74, y 0..66
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };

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
// ==== MODEL END
