// META {"name":"Gate_Crystal","rarity":"Kit","egg":"Gate","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[60,70,-240],"look":[0,50,0]}
// ==== MODEL START
// CRYSTAL GOLEM BOSS GATE v2 - BLOCK-BUILT (tools/claude_design/gates/make_gates.py)
const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
const DOOR = joint('Door', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 });
const DW = 74, DH = 66; // the door: x -74..74, y 0..66
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };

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
// ==== MODEL END
