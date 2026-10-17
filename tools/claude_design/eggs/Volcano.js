// META {"name":"Volcano Egg","rarity":"Tier 4","egg":"Volcano","anim":"Egg","accent":"#ff6a1a","bg":"#1f0c08","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// VOLCANO EGG (tier 4): a dark basalt egg crusted with chunky rock plates, split by glowing LAVA CRACKS that leak
// light (orange with white-hot spots), a little crater on top full of glowing lava that dribbles down the shell,
// a big molten fissure on the front, and a ring of rubble round its foot. 1 gentle fx: embers rising from the crater.
// ---- egg shell helpers (same in every egg): th 0 = bottom .. PI = top, ph 0 = front (-Z), + toward +X
const EH = 3.2, EW = 1.1;
const eggR = (th) => EW * Math.sin(th) * (1 + 0.13 * Math.cos(th)); // wider low, narrower top
const eggY = (th) => (EH / 2) * (1 - Math.cos(th));
const eggShell = (n, seg, th0, th1, grow) => { // th0..th1 = only part of the shell (caps), grow = pushed out
  const pts = [], a = th0 ?? 0, b = th1 ?? Math.PI, k = grow || 0;
  for (let i = 0; i <= n; i++) { const th = a + (b - a) * i / n; const s = onEgg(th, Math.PI / 2, k).p; pts.push(new T.Vector2(Math.max(s[0], 0), s[1])); }
  return new T.LatheGeometry(pts, seg);
};
const onEgg = (th, ph, out) => { // a point on the shell (pushed out along the normal) + the normal
  const e = 0.001, dr = eggR(th + e) - eggR(th - e), dy = eggY(th + e) - eggY(th - e);
  const L = Math.hypot(dr, dy) || 1, nr = dy / L, ny = -dr / L;
  const n = V(nr * Math.sin(ph), ny, -nr * Math.cos(ph)), o = out || 0, r = eggR(th);
  return { p: [r * Math.sin(ph) + n.x * o, eggY(th) + n.y * o, -r * Math.cos(ph) + n.z * o], n };
};
const stick = (parent, geo, mat, th, ph, out, spin) => { // a piece lying flat on the shell
  const s = onEgg(th, ph, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), s.n);
  if (spin) m.rotateY(spin);
  return m;
};
// a wavy band all the way round the shell
const band = (parent, th0, amp, waves, phase, rad, mat, out, n) => {
  const N = n || 26, pts = [];
  for (let i = 0; i < N; i++) { const ph = (i / N) * Math.PI * 2; pts.push(V(...onEgg(th0 + amp * Math.sin(waves * ph + phase), ph, out).p)); }
  return put(parent, new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), N, rad, 4, true), mat);
};
// a crack line over the shell through [th, ph] points
const crackLine = (parent, pts, rad, mat, out) => {
  const P = pts.map(([th, ph]) => onEgg(th, ph, out ?? 0.01).p);
  for (let i = 0; i < P.length - 1; i++) limb(parent, P[i], P[i + 1], rad, rad * 0.8, mat, 4);
};
// ---- colours
const ROCK = S(0x2e2624), ROCK2 = S(0x3f3330), ROCK3 = S(0x1c1716), ASH = S(0x55484a);
const LAVA = G(0xff5a1a), HOT = G(0xffc23a);
// a glowing crack: orange, every 3rd segment white-hot
const lava = (pts, rad) => {
  const P = pts.map(([th, ph]) => onEgg(th, ph, 0.015).p);
  for (let i = 0; i < P.length - 1; i++) limb(root, P[i], P[i + 1], rad, rad * 0.85, i % 3 === 1 ? HOT : LAVA, 4);
};
// ---- the shell
put(root, eggShell(14, 18), ROCK);
// ---- rock crust plates (chunky, half sunk into the shell, leaving dark gaps for the lava to glow through)
[
  [1.0, 0.75, 0.3], [1.25, -0.9, 0.32], [0.85, 2.0, 0.3], [1.3, 2.7, 0.34], [0.95, -2.3, 0.3], [1.55, 1.6, 0.3],
  [1.6, -1.75, 0.3], [1.9, 0.75, 0.24], [2.0, -0.7, 0.26], [2.05, 2.4, 0.26], [2.1, -2.6, 0.24], [1.85, 3.3, 0.26],
  [2.4, 1.5, 0.2], [2.45, -1.4, 0.2], [0.6, 0.0, 0.22], [0.6, 3.14, 0.24],
].forEach(([th, ph, r], i) => {
  const m = stick(root, new T.DodecahedronGeometry(r, 0), i % 3 === 0 ? ROCK2 : i % 3 === 1 ? ROCK3 : ROCK2, th, ph, -r * 0.35, i * 0.9);
  m.scale.set(1.25, 0.55, 1.0);
});
// ---- the crater on top: a rock rim, a glowing lava pool, and lava dribbling over the lip
const TOP = eggY(Math.PI), CR = onEgg(2.92, 0, 0).p[1];
put(root, new T.TorusGeometry(0.21, 0.08, 5, 10), ROCK2, [0, CR + 0.02, 0], [Math.PI / 2, 0, 0]);
put(root, new T.CylinderGeometry(0.19, 0.19, 0.1, 10), LAVA, [0, CR + 0.04, 0]);
put(root, new T.CylinderGeometry(0.1, 0.1, 0.12, 8), HOT, [0, CR + 0.06, 0]);
[[0.2, 0.5], [2.3, 0.38], [4.1, 0.44]].forEach(([ph, L]) => {
  const a = onEgg(2.88, ph, 0.03).p, b = onEgg(2.88 - L, ph, 0.02).p;
  limb(root, a, b, 0.08, 0.055, LAVA, 5);
  put(root, ball(0.07, 1), HOT, b);
});
// ---- lava cracks running down from the crater, branching
lava([[2.85, 0.2], [2.45, 0.35], [2.25, 0.15], [2.0, 0.25], [1.8, 0.05]], 0.05);
lava([[2.85, 2.3], [2.4, 2.1], [2.15, 2.35], [1.85, 2.15], [1.6, 2.4], [1.35, 2.2], [1.1, 2.4]], 0.05);
lava([[2.85, 4.1], [2.45, 4.3], [2.2, 4.05], [1.9, 4.25], [1.6, 4.0], [1.3, 4.2]], 0.05);
lava([[1.85, 2.15], [1.75, 1.8], [1.5, 1.95]], 0.04);
lava([[1.6, 4.0], [1.45, 3.7], [1.2, 3.85]], 0.04);
lava([[0.45, 1.2], [0.7, 1.05], [0.95, 1.3], [1.2, 1.15], [1.4, 1.35]], 0.045);
lava([[0.45, -1.3], [0.7, -1.1], [0.95, -1.35], [1.15, -1.2]], 0.045);
lava([[0.5, 3.0], [0.75, 3.2], [1.0, 3.0]], 0.04);
// ---- the molten FISSURE on the front: a jagged split in the shell, white-hot down the middle
const FZ = [[2.0, 0.05], [1.85, -0.08], [1.7, 0.06], [1.55, -0.07], [1.4, 0.05], [1.25, -0.05], [1.1, 0.03]];
const FP = FZ.map(([th, ph]) => onEgg(th, ph, 0.0).p);
for (let i = 0; i < FP.length - 1; i++) {
  limb(root, FP[i], FP[i + 1], 0.11, 0.1, LAVA, 5);
  limb(root, onEgg(FZ[i][0], FZ[i][1], 0.07).p, onEgg(FZ[i + 1][0], FZ[i + 1][1], 0.07).p, 0.05, 0.05, HOT, 4);
}
// dark lips either side of the fissure (the shell broken open)
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 3; i++) {
    const m = stick(root, box(0.16, 0.1, 0.3), ROCK3, 1.3 + i * 0.3, sd * 0.2, 0.0, sd * 0.25);
    m.scale.set(1, 1, 1);
  }
});
// ---- rubble ring round the foot (rocks rest ON the floor: lowest point y >= 0)
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 + 0.2, r = k % 2 ? 0.17 : 0.22, d = 0.62 + (k % 3) * 0.05;
  put(root, new T.DodecahedronGeometry(r, 0), k % 3 === 0 ? ASH : ROCK2, [Math.sin(a) * d, r * 0.85, -Math.cos(a) * d], [k, k * 0.7, 0]).scale.set(1.2, 0.85, 1.0);
}
// a couple of glowing lava drops in the rubble
put(root, ball(0.08, 1), LAVA, [0.55, 0.06, -0.48]);
put(root, ball(0.07, 1), LAVA, [-0.62, 0.06, 0.35]);
// ---- 1 gentle fx: embers drifting up out of the crater
fx('body', [0, CR + 0.15, 0], 'embers', { rate: 6, color: 0xff7a2a, color2: 0xffd36b });
// ==== MODEL END
