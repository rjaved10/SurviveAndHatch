// META {"name":"Meadow Emergence","rarity":"Site","egg":"Meadow","anim":"Site","accent":"#ffb347","bg":"#1c2414","cam":[0,7,12],"look":[0,0.6,0]}
// ==== MODEL START
// MEADOW EMERGENCE (Boulder): the meadow TORN UP from below - a crater of churned soil with a raised lip, big slabs
// of grass turf flipped up and tilted outward (green on top, dark soil underneath), snapped roots poking out of the
// crater wall with splintered ends, soil clods and grey rocks scattered round, little grass tufts + flowers left on
// the outer edge, and deep in the hole a warm AMBER glow with glowing cracks running out into the rim.
// fx: dust rising out of the hole, dust puffs at the rim, amber embers.
let _s = 11; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg || 18);
const SOIL = S(0x5a3a22), SOIL2 = S(0x3e2716), SOILD = S(0x24160d), GRASS = S(0x4fae3a), GRASS2 = S(0x3a8a2c),
  ROOT = S(0xb08a5a), ROOT2 = S(0x8a6a40), ROCK = S(0x8a8a86), ROCK2 = S(0x6a6a68), AMBER = G(0xffb347), HOT = G(0xffe08a);
// the hole: dark soil floor, amber glow pooling in the middle, a hot core
put(root, new T.CylinderGeometry(2.25, 2.25, 0.04, 20), SOILD, [0, 0.02, 0]);
put(root, new T.CylinderGeometry(1.7, 1.7, 0.03, 18), AMBER, [0, 0.05, 0]);
put(root, new T.CylinderGeometry(0.9, 0.9, 0.03, 14), HOT, [0, 0.07, 0]);
// the crater wall + raised lip of churned soil (inside slope -> lip -> fades into the meadow)
put(root, lathe([[2.15, 0.03], [2.4, 0.5], [2.8, 0.85], [3.3, 0.75], [3.9, 0.4], [4.6, 0.12], [5.0, 0.0]], 20), SOIL, [0, 0, 0]);
put(root, lathe([[2.12, 0.04], [2.3, 0.3], [2.45, 0.55]], 20), SOIL2, [0, 0, 0]); // darker inner wall band
// meadow grass skirt round the outside (the untouched meadow)
put(root, lathe([[4.2, 0.2], [4.7, 0.1], [5.1, 0.02]], 20), GRASS2, [0, 0, 0]);
// glowing cracks zig-zagging from the hole out over the lip (they hug the crater surface)
const PROF = [[2.15, 0.03], [2.4, 0.5], [2.8, 0.85], [3.3, 0.75], [3.9, 0.4], [4.6, 0.12], [5.0, 0.0]];
const surfY = (r) => { for (let i = 0; i < PROF.length - 1; i++) { const [a, ya] = PROF[i], [b, yb] = PROF[i + 1]; if (r <= b) return ya + (yb - ya) * Math.max(0, (r - a) / (b - a)); } return 0; };
for (let i = 0; i < 7; i++) {
  let a = i / 7 * Math.PI * 2 + 0.3, r = 2.1;
  const P0 = () => [Math.sin(a) * r, surfY(r) + 0.04, -Math.cos(a) * r];
  let p = P0();
  for (let k = 0; k < 4; k++) {
    r += R(0.4, 0.6); a += R(-0.12, 0.12);
    const q = P0();
    limb(root, p, q, 0.07 - k * 0.012, 0.06 - k * 0.012, AMBER, 4);
    p = q;
  }
}
// flipped turf slabs round the lip: green top, soil underside, tilted UP and OUTWARD like they were thrown open
for (let i = 0; i < 9; i++) {
  const a = i / 9 * Math.PI * 2 + R(-0.12, 0.12);
  const r = R(2.85, 3.35), w = R(0.9, 1.3), d = R(0.7, 1.0), tilt = R(0.75, 1.1);
  const g = new T.Group();
  g.position.set(Math.sin(a) * r, 0.95 + R(-0.1, 0.1), -Math.cos(a) * r);
  g.rotation.set(0, -a, 0, 'YXZ');
  root.add(g);
  const tg = new T.Group(); tg.rotation.x = -tilt; tg.rotation.z = R(-0.2, 0.2); g.add(tg);
  const top = new T.Mesh(box(w, 0.16, d), GRASS); top.position.set(0, 0.2, 0); tg.add(top);
  const bot = new T.Mesh(box(w * 0.95, 0.26, d * 0.95), SOIL2); bot.position.set(0, -0.01, 0); tg.add(bot);
  // grass blades on top of the slab
  for (let k = 0; k < 2; k++) {
    const c = new T.Mesh(cone(0.07, 0.3, 4), GRASS2); c.position.set(R(-w / 3, w / 3), 0.42, R(-d / 3, d / 3)); tg.add(c);
  }
  // dangling roots under the slab, toward the hole
  const rt = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.5, 4), ROOT2); rt.position.set(R(-0.2, 0.2), -0.3, 0.3); rt.rotation.x = 0.6; tg.add(rt);
}
// snapped roots sticking out of the crater wall, pointing into the hole, splintered tips
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + 0.2 + R(-0.1, 0.1);
  const c = (rr, y) => [Math.sin(a) * rr, y, -Math.cos(a) * rr];
  const pts = curvePts([c(2.75, 0.75), c(2.3, 0.9 + R(0, 0.3)), c(1.75, 1.0 + R(0, 0.5))], 4);
  chain(root, pts, 0.11, 0.07, i % 2 ? ROOT : ROOT2, 5);
  const tip = pts[pts.length - 1];
  [-1, 1].forEach((sd) => spike(root, tip, [Math.sin(a + sd * 0.6) * -1, 0.5, Math.cos(a + sd * 0.6)], 0.28, 0.05, ROOT, 4));
}
// soil clods scattered round (some up on the lip, some thrown out onto the meadow)
for (let i = 0; i < 16; i++) {
  const a = R(0, Math.PI * 2), r = R(3.0, 4.8), s = R(0.18, 0.38);
  const y = r < 4 ? 0.75 - (r - 3.0) * 0.4 : 0.1;
  put(root, blob(s, s * 0.8, s * 1.1, 0), i % 3 ? SOIL2 : SOIL, [Math.sin(a) * r, y + s * 0.6, -Math.cos(a) * r], [R(0, 3), R(0, 3), 0]);
}
// grey rocks (the boulder's bits): a few chunky ones on the rim, small ones out on the grass
[[0.8, 3.7, 0.55], [2.6, 4.1, 0.45], [3.9, 3.6, 0.6], [5.3, 4.2, 0.42], [1.7, 4.6, 0.3], [4.6, 4.7, 0.28], [6.0, 4.6, 0.3]].forEach(([a, r, s], i) => {
  put(root, blob(s * 1.1, s * 0.8, s, 0), i % 2 ? ROCK2 : ROCK, [Math.sin(a) * r, s * 0.75 + (r < 4 ? 0.25 : 0), -Math.cos(a) * r], [0.3, a, 0.2]);
});
// grass tufts + a few flowers on the outer meadow edge
for (let i = 0; i < 14; i++) {
  const a = i / 14 * Math.PI * 2 + 0.15, r = R(4.4, 4.9);
  const p = [Math.sin(a) * r, 0.05, -Math.cos(a) * r];
  for (let k = -1; k <= 1; k++) spike(root, [p[0] + k * 0.1, 0.05, p[2]], [k * 0.3, 1, 0], 0.4 + (k === 0 ? 0.15 : 0), 0.06, GRASS, 4);
  if (i % 3 === 0) {
    limb(root, [p[0] + 0.25, 0.05, p[2]], [p[0] + 0.25, 0.5, p[2]], 0.03, 0.03, GRASS2, 4);
    put(root, ball(0.1, 0), i % 2 ? G(0xfff07a) : S(0xff7ab0), [p[0] + 0.25, 0.55, p[2]]);
  }
}
// nothing may dip under the ground (y = 0): lift any piece that does
root.updateMatrixWorld(true);
root.children.slice().forEach((m) => { const b = new T.Box3().setFromObject(m); if (b.min.y < 0) m.position.y -= b.min.y; });
// fx
fx('body', [0, 0.2, 0], 'smoke', { color: 0x9a7a52, color2: 0x5a4430, rate: 6, size: [0.8, 2.2], speed: [0.8, 1.6] });
fx('body', [0, 0.1, 0], 'embers', { color: 0xffb347, color2: 0xffe08a, rate: 10, light: 6 });
fx('body', [0, 0.9, 0], 'smoke', { color: 0xb09670, color2: 0x7a6448, rate: 4, size: [0.5, 1.4], speed: [0.3, 0.6], spread: 180 });
// ==== MODEL END
