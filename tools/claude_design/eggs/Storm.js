// META {"name":"Storm Egg","rarity":"Tier 5","egg":"Storm","anim":"Egg","accent":"#fff27a","bg":"#10131f","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// STORM EGG (tier 5): a deep slate-blue egg wrapped in a spiral of puffy storm clouds, crowned with a thundercloud
// on top that throws out little glowing lightning bolts, split down the front by a big GLOWING LIGHTNING CRACK
// (yellow with a white-hot core, branching), with a few charged blue sparks caught in the clouds.
// 1 fx: lightning sparks crackling off the thundercloud crown.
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
const SLATE = S(0x34405e), SLATE2 = S(0x46577d), CLOUD = S(0x9aa3b8), CLOUD2 = S(0x6a7390), CLOUD3 = S(0xc3c9d6);
const BOLT = G(0xfff27a), CORE = G(0xffffff), CHARGE = G(0x7ad8ff);
// ---- the shell
put(root, eggShell(14, 18), SLATE);
// faint darker swirl bands in the shell (wind)
band(root, 1.75, 0.18, 2, 0.5, 0.05, SLATE2, 0.0, 22);
band(root, 2.3, 0.12, 2, 2.0, 0.045, SLATE2, 0.0, 20);
// ---- the spiral of storm clouds wrapping round the egg (rising 1 turn from low front-left to the back-top),
// each puff half sunk into the shell so the egg shape still reads
const PUFFS = 15;
for (let i = 0; i < PUFFS; i++) {
  const u = i / (PUFFS - 1), ph = 0.65 + u * (Math.PI * 2 - 1.3), th = 0.75 + u * 1.3; // (the clouds part round the front crack)
  const r = 0.28 - u * 0.09 + (i % 2) * 0.04;
  const s = onEgg(th, ph, r * 0.15).p;
  put(root, blob(r * 1.25, r * 0.85, r, 1), i % 3 === 0 ? CLOUD2 : CLOUD, s, [0, -ph, 0]);
  if (i % 2 === 0) { const s2 = onEgg(th + 0.12, ph + 0.18, r * 0.25).p; put(root, blob(r * 0.8, r * 0.65, r * 0.75, 1), CLOUD3, s2, [0, -ph, 0]); }
  if (i % 4 === 1) put(root, ball(0.06, 1), CHARGE, onEgg(th - 0.1, ph + 0.1, r * 0.55).p); // a charged spark caught in the cloud
}
// ---- the thundercloud crown on the top
const TOP = eggY(Math.PI);
put(root, blob(0.3, 0.22, 0.3, 1), CLOUD2, [0, TOP - 0.04, 0]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3, s = onEgg(2.72, a, 0.02).p;
  put(root, blob(0.22, 0.17, 0.2, 1), k % 2 ? CLOUD : CLOUD3, s, [0, -a, 0]);
}
put(root, blob(0.2, 0.17, 0.2, 1), CLOUD3, [0.04, TOP + 0.1, 0.03]);
// little glowing lightning bolts thrown out of the crown (zig-zags, attached at the cloud)
const bolt = (pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(root, pts[i], pts[i + 1], r, r * 0.7, BOLT, 4); };
[0.3, 2.4, 4.5].forEach((a) => {
  const s = onEgg(2.72, a, 0.15).p, d = [Math.sin(a), 0, -Math.cos(a)];
  bolt([s, [s[0] + d[0] * 0.22, s[1] + 0.12, s[2] + d[2] * 0.22], [s[0] + d[0] * 0.32, s[1] - 0.02, s[2] + d[2] * 0.32], [s[0] + d[0] * 0.52, s[1] + 0.12, s[2] + d[2] * 0.52]], 0.045);
});
// ---- THE LIGHTNING CRACK down the front: a jagged glowing split with a white-hot core + two branches
const LZ = [[2.45, 0.1], [2.25, -0.12], [2.05, 0.1], [1.85, -0.14], [1.65, 0.08], [1.45, -0.1], [1.25, 0.12], [1.05, -0.05]];
const LP = LZ.map(([th, ph]) => onEgg(th, ph, 0.0).p);
for (let i = 0; i < LP.length - 1; i++) {
  limb(root, LP[i], LP[i + 1], 0.1, 0.09, BOLT, 5);
  limb(root, onEgg(LZ[i][0], LZ[i][1], 0.07).p, onEgg(LZ[i + 1][0], LZ[i + 1][1], 0.07).p, 0.045, 0.045, CORE, 4);
}
const crk = (pts, r) => { const P = pts.map(([th, ph]) => onEgg(th, ph, 0.02).p); for (let i = 0; i < P.length - 1; i++) limb(root, P[i], P[i + 1], r, r * 0.8, BOLT, 4); };
crk([[1.85, -0.14], [1.75, -0.4], [1.6, -0.3], [1.45, -0.55]], 0.05);
crk([[1.45, -0.1], [1.35, 0.2], [1.2, 0.35], [1.05, 0.3]], 0.045);
// a smaller crack on the back so it reads from behind too
crk([[2.2, 3.0], [2.0, 3.25], [1.8, 3.05], [1.6, 3.3]], 0.05);
// dark scorched lips either side of the front crack
[-1, 1].forEach((sd) => {
  for (let i = 0; i < 4; i++) stick(root, box(0.14, 0.08, 0.26), S(0x232a3e), 1.2 + i * 0.36, sd * 0.24, 0.0, sd * 0.3);
});
// ---- 1 fx: lightning sparks crackling off the thundercloud crown
fx('body', [0, TOP + 0.2, 0], 'lightning', { rate: 6, color: 0xfff27a, color2: 0xffffff, light: 4 });
// ==== MODEL END
