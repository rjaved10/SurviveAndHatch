// META {"name":"Volcano Emergence","rarity":"Site","egg":"Volcano","anim":"Site","accent":"#ff6a1a","bg":"#1f0c08","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// VOLCANO EMERGENCE (Meteor): an ERUPTING LAVA VENT - a raised cracked basalt rim (a low cone) round a molten lava
// pool glowing orange with a white-hot heart, glowing cracks split across the rim, LAVA RIVULETS spill over four
// notches and run down the outside into little glowing pools, hexagonal basalt columns stand broken round the edge
// and charred boulders lie scattered.
// fx: embers spitting up out of the pool, dark smoke rolling up, small flames licking the lava.
let _s = 53; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const PROF = [[2.1, 0.05], [2.3, 0.6], [2.75, 1.05], [3.3, 0.95], [4.0, 0.5], [4.7, 0.15], [5.0, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
const at = (a, r, up) => [Math.sin(a) * r, surfY(r) + (up || 0), -Math.cos(a) * r];
const BAS = S(0x2e2a2c), BAS2 = S(0x1c191b), BAS3 = S(0x463e3c), ASH = S(0x5a504c), CRUST = S(0x3a1a12),
  LAVA = G(0xff6a1a), LAVA2 = G(0xff3a10), HOT = G(0xffd34a);
// the lava pool: a red-orange rim of molten rock, the orange pool, a white-hot yellow heart
put(root, new T.CylinderGeometry(2.25, 2.25, 0.05, 22), LAVA2, [0, 0.025, 0]);
put(root, new T.CylinderGeometry(1.8, 1.8, 0.04, 20), LAVA, [0, 0.06, 0]);
put(root, new T.CylinderGeometry(0.95, 0.95, 0.04, 16), HOT, [0, 0.09, 0]);
// a few thin cooling-crust plates drifting at the very edge of the pool (centre stays open)
for (let i = 0; i < 6; i++) {
  const a = i / 6 * Math.PI * 2 + 0.4, r = 1.95;
  put(root, flat(0.3, 0.05, 0.22, 0), CRUST, [Math.sin(a) * r, 0.09, -Math.cos(a) * r], [0, a, 0]);
}
// the basalt rim cone + darker scorched inner wall
put(root, lathe(PROF, 22), BAS, [0, 0, 0]);
put(root, lathe([[2.08, 0.06], [2.22, 0.4], [2.32, 0.65]], 22), BAS2, [0, 0, 0]);
put(root, lathe([[4.5, 0.2], [4.85, 0.06], [5.15, 0.0]], 22), ASH, [0, 0, 0]); // ash skirt
// glowing cracks split across the rim (zig-zag, thinning outward)
for (let i = 0; i < 9; i++) {
  let a = i / 9 * Math.PI * 2 + 0.15, r = 2.25;
  let p = at(a, r, 0.04);
  for (let k = 0; k < 4; k++) {
    r += R(0.45, 0.65); a += R(-0.16, 0.16);
    const q = at(a, r, 0.04);
    limb(root, p, q, 0.08 - k * 0.013, 0.07 - k * 0.013, k < 2 ? LAVA : LAVA2, 4);
    p = q;
  }
}
// LAVA RIVULETS: spill over 4 notches in the rim and run down the outside, ending in small glowing pools
[0.8, 2.45, 3.95, 5.5].forEach((a0, i) => {
  const pts = [];
  for (let k = 0; k <= 9; k++) { const u = k / 9; const r = 2.12 + u * 2.78; pts.push(at(a0 + Math.sin(u * 5 + i) * 0.12, r, 0.07)); }
  chain(root, pts, 0.24, 0.13, LAVA, 5);
  const e = pts[pts.length - 1];
  put(root, flat(0.42, 0.06, 0.36, 1), LAVA, [e[0], 0.06, e[2]], [0, a0, 0]);
  put(root, flat(0.22, 0.05, 0.2, 0), HOT, [e[0], 0.1, e[2]]);
  // dark crust banks along the flow
  [-1, 1].forEach((sd) => {
    const m = pts[5];
    put(root, blob(0.22, 0.14, 0.4, 0), BAS2, [m[0] + Math.cos(a0) * sd * 0.32, m[1] + 0.06, m[2] + Math.sin(a0) * sd * 0.32], [0, -a0, 0]);
  });
});
// broken hexagonal basalt columns round the edge, taller ones leaning in, glowing tops on a few
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + 0.22 + R(-0.08, 0.08);
  const r = R(3.6, 4.3), base = at(a, r, -0.15);
  [[0, 0, R(1.6, 2.6)], [0.42, 0.3, R(0.8, 1.4)], [-0.4, 0.25, R(0.6, 1.1)]].forEach(([dx, dz, h], k) => {
    const p = [base[0] + Math.cos(a) * dx + Math.sin(a) * dz, base[1], base[2] + Math.sin(a) * dx - Math.cos(a) * dz];
    const tilt = k === 0 ? 0.28 : 0.12;
    const dir = [-Math.sin(a) * tilt, 1, Math.cos(a) * tilt];
    limb(root, p, [p[0] + dir[0] * h, p[1] + h, p[2] + dir[2] * h], 0.3, 0.27, k === 0 ? BAS3 : BAS, 6);
    if (k === 0 && i % 2 === 0) put(root, new T.CylinderGeometry(0.2, 0.22, 0.08, 6), LAVA, [p[0] + dir[0] * h, p[1] + h + 0.03, p[2] + dir[2] * h]);
  });
}
// charred boulders + cinders scattered
for (let i = 0; i < 14; i++) {
  const a = R(0, Math.PI * 2), r = R(3.0, 5.0), s = R(0.18, 0.4);
  put(root, blob(s * 1.1, s * 0.8, s, 0), i % 3 ? BAS2 : BAS3, at(a, r, s * 0.45), [R(0, 2), R(0, 3), 0]);
  if (i % 4 === 0) put(root, ball(s * 0.35, 0), LAVA, at(a, r, s * 0.95));
}
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.15, 0], 'embers', { rate: 12, speed: [1.5, 3.0], spread: 30, light: 8 });
fx('body', [0, 0.5, 0], 'smoke', { color: 0x3a3236, color2: 0x1a1618, rate: 6, size: [1.0, 2.8], speed: [0.8, 1.6], spread: 25 });
fx('body', [0, 0.1, 0], 'flame', { rate: 10, size: [0.7, 0.1], spread: 40 });
// ==== MODEL END
