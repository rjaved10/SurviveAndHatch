// META {"name":"Desert Emergence","rarity":"Site","egg":"Desert","anim":"Site","accent":"#ffc23a","bg":"#2a1e10","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// DESERT EMERGENCE (Tornado + Sandstorm): a SAND SINKHOLE - a wide funnel of sand with ridged sand streams
// spiralling inward and down into a glowing golden throat; half-buried sandstone ruins on the rim (a broken column,
// a toppled drum, carved blocks, a cracked arch stub with a glowing glyph), sun-bleached bones (a ribcage, a horned
// skull, scattered long bones) sliding in, and dune ripples round the outside.
// fx: sand smoke whirling up out of the hole, golden glitter, drifting sand at the rim.
let _s = 23; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const PROF = [[2.1, 0.03], [2.6, 0.22], [3.3, 0.55], [3.9, 0.82], [4.4, 0.55], [4.9, 0.12], [5.1, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
const at = (a, r, up) => [Math.sin(a) * r, surfY(r) + (up || 0), -Math.cos(a) * r];
const SAND = S(0xe0b268), SAND2 = S(0xc8954e), SAND3 = S(0xf0cc84), SANDD = S(0x5a3a1c), STONE = S(0xd29a5c), STONE2 = S(0xb0763e),
  BONE = S(0xf2e6c8), BONE2 = S(0xd6c49c), GOLD = G(0xffc23a), HOT = G(0xfff0a0);
// the throat: dark sand floor, golden glow, a white-hot centre
put(root, new T.CylinderGeometry(2.2, 2.2, 0.04, 20), SANDD, [0, 0.02, 0]);
put(root, new T.CylinderGeometry(1.75, 1.75, 0.03, 18), GOLD, [0, 0.05, 0]);
put(root, new T.CylinderGeometry(0.85, 0.85, 0.03, 14), HOT, [0, 0.07, 0]);
// the funnel + the dune rim
put(root, lathe(PROF, 22), SAND, [0, 0, 0]);
put(root, lathe([[2.08, 0.04], [2.35, 0.13], [2.6, 0.24]], 22), SAND2, [0, 0, 0]); // darker wet-ish lower funnel
// sand streams spiralling inward and down (the swirl), a lighter ridge on each
for (let i = 0; i < 6; i++) {
  const a0 = i / 6 * Math.PI * 2;
  const pts = [];
  for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(at(a0 + u * 1.9, 4.1 - u * 1.95, 0.05)); }
  chain(root, pts, 0.15, 0.07, i % 2 ? SAND3 : SAND2, 5);
}
// glowing seams of gold between the streams, close to the throat
for (let i = 0; i < 6; i++) {
  const a0 = i / 6 * Math.PI * 2 + 0.5;
  const pts = [];
  for (let k = 0; k <= 3; k++) { const u = k / 3; pts.push(at(a0 + u * 0.9, 3.0 - u * 0.9, 0.04)); }
  chain(root, pts, 0.06, 0.05, GOLD, 4);
}
// dune ripples on the outer skirt
for (let i = 0; i < 3; i++) {
  const r = 4.55 + i * 0.18;
  const t = new T.TorusGeometry(r, 0.05, 3, 26); t.rotateX(Math.PI / 2);
  put(root, t, i % 2 ? SAND2 : SAND3, [0, surfY(r) + 0.02, 0]);
}
// SANDSTONE RUINS half-buried on the rim
// a broken column leaning toward the hole (fluted drums + a snapped top)
{
  const a = 0.5, base = at(a, 3.9, -0.1), lean = 0.55;
  const g = new T.Group(); g.position.set(...base); g.rotation.set(0, -a, 0, 'YXZ'); root.add(g);
  const c = new T.Group(); c.rotation.x = lean; g.add(c);
  const add = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.position.y = y; c.add(m); };
  add(new T.CylinderGeometry(0.62, 0.7, 0.3, 8), STONE2, 0.15);
  add(new T.CylinderGeometry(0.48, 0.5, 1.2, 8), STONE, 0.9);
  add(new T.CylinderGeometry(0.46, 0.48, 0.9, 8), STONE, 1.95);
  add(new T.ConeGeometry(0.46, 0.5, 8), STONE2, 2.62); // jagged broken top
  for (let k = 0; k < 8; k++) { const m = new T.Mesh(box(0.06, 2.0, 0.06), STONE2); const aa = k / 8 * Math.PI * 2; m.position.set(Math.sin(aa) * 0.5, 1.4, Math.cos(aa) * 0.5); c.add(m); }
}
// a toppled column drum lying on the rim
put(root, new T.CylinderGeometry(0.5, 0.5, 1.1, 8), STONE, at(2.3, 4.15, 0.45), [0, 0, Math.PI / 2]).rotation.set(0, -2.3 + 0.4, Math.PI / 2, 'YXZ');
// carved blocks sliding in (a glowing glyph on one)
[[1.5, 3.6, 0.7, 0.5, 0.6, 0.3], [3.2, 3.5, 0.8, 0.45, 0.55, -0.4], [4.1, 4.2, 0.55, 0.4, 0.5, 0.2], [5.4, 3.3, 0.6, 0.38, 0.5, 0.5]].forEach(([a, r, w, h, d, tz], i) => {
  const m = put(root, box(w, h, d), i % 2 ? STONE2 : STONE, at(a, r, h * 0.35));
  m.rotation.set(0.25, -a, tz, 'YXZ');
  if (i === 0) { const gm = put(root, box(0.3, 0.06, 0.3), GOLD, at(a, r, h * 0.35 + h * 0.5 + 0.02)); gm.rotation.copy(m.rotation); }
});
// an arch stub: two short pillars + a cracked lintel piece, a glyph glowing on the lintel
{
  const a = 5.95, r = 4.2;
  [-1, 1].forEach((sd) => { const p = at(a + sd * 0.17, r, 0); put(root, box(0.42, 1.5, 0.42), STONE, [p[0], p[1] + 0.6, p[2]], [0, -a, sd * 0.06]); });
  const p = at(a, r, 0);
  put(root, box(1.9, 0.38, 0.5), STONE2, [p[0], p[1] + 1.48, p[2]], [0, -a, 0.12]);
  put(root, ball(0.14, 0), GOLD, [p[0] - Math.cos(a) * 0.0 + Math.sin(a) * -0.27, p[1] + 1.48, p[2] - Math.cos(a) * -0.27]);
}
// BONES: a ribcage half-swallowed by the sand, a horned skull, long bones
{
  const a = 2.0, r = 3.35, c = at(a, r, 0);
  for (let k = -2; k <= 2; k++) {
    const t = new T.TorusGeometry(0.62 - Math.abs(k) * 0.07, 0.07, 4, 10, Math.PI);
    const m = put(root, t, BONE, [c[0] + Math.cos(a) * k * 0.28, c[1] + 0.02, c[2] + Math.sin(a) * k * 0.28]);
    m.rotation.set(0, -a, 0.15, 'YXZ');
  }
  limb(root, [c[0] + Math.cos(a) * -0.8, c[1] + 0.12, c[2] + Math.sin(a) * -0.8], [c[0] + Math.cos(a) * 0.8, c[1] + 0.12, c[2] + Math.sin(a) * 0.8], 0.08, 0.08, BONE2, 5); // spine
}
{
  const a = 3.75, r = 3.0, c = at(a, r, 0);
  put(root, blob(0.38, 0.3, 0.46, 1), BONE, [c[0], c[1] + 0.22, c[2]], [0.3, -a, 0]);
  [-1, 1].forEach((sd) => {
    const side = [Math.cos(a) * sd * 0.28, 0, Math.sin(a) * sd * 0.28];
    put(root, ball(0.08, 0), P(0x2a1a0c), [c[0] + side[0] - Math.sin(a) * 0.3, c[1] + 0.3, c[2] + side[2] + Math.cos(a) * 0.3]);
    spike(root, [c[0] + side[0], c[1] + 0.38, c[2] + side[2]], [side[0] * 2, 1, side[2] * 2], 0.55, 0.08, BONE2, 5);
  });
}
[[1.0, 4.5, 0.4], [2.8, 2.7, -0.5], [4.8, 4.0, 1.1], [0.0, 2.9, 0.2]].forEach(([a, r, t]) => {
  const c = at(a, r, 0.1);
  const d = [Math.cos(a + t) * 0.5, 0, Math.sin(a + t) * 0.5];
  limb(root, [c[0] - d[0], c[1], c[2] - d[2]], [c[0] + d[0], c[1] + 0.05, c[2] + d[2]], 0.07, 0.07, BONE2, 5);
  [-1, 1].forEach((sd) => put(root, ball(0.11, 0), BONE, [c[0] + sd * d[0], c[1] + 0.03, c[2] + sd * d[2]]));
});
// rocks + sand mounds round the outside
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + 0.25, r = R(4.6, 5.0), s = R(0.2, 0.32);
  put(root, blob(s * 1.2, s * 0.7, s, 0), i % 2 ? STONE2 : SAND2, at(a, r, s * 0.4), [0.2, a, 0.1]);
}
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.2, 0], 'smoke', { color: 0xe0b268, color2: 0xa87a40, rate: 8, size: [0.8, 2.4], speed: [1.0, 2.0], spread: 25 });
fx('body', [0, 0.1, 0], 'glitter', { color: 0xffd35a, color2: 0xfff0a0, rate: 10, speed: [0.6, 1.4], spread: 40, light: 6 });
fx('body', [0, 0.9, 0], 'smoke', { color: 0xf0cc84, color2: 0xc8954e, rate: 4, size: [0.4, 1.2], speed: [0.4, 0.8], spread: 180 });
// ==== MODEL END
