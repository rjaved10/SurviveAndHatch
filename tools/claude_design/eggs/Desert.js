// META {"name":"Desert Egg","rarity":"Tier 2","egg":"Desert","anim":"Egg","accent":"#f2b632","bg":"#2a1f12","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// DESERT EGG (tier 2): a warm sand egg wrapped in rolling dune bands (light + dark, wavy like wind-blown sand),
// a small GOLD SUN emblem on the front, and a little gold cap on top. A touch of gold, still no glow / fx.
// ---- egg shell helpers (same in every egg): th 0 = bottom .. PI = top, ph 0 = front (-Z), + toward +X
const EH = 3.2, EW = 1.1;
const eggR = (th) => EW * Math.sin(th) * (1 + 0.13 * Math.cos(th)); // wider low, narrower top
const eggY = (th) => (EH / 2) * (1 - Math.cos(th));
const eggShell = (n, seg) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const th = Math.PI * i / n; pts.push(new T.Vector2(eggR(th), eggY(th))); }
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
// a wavy band all the way round the shell (dunes): th0 height, amp + waves = how it rolls
const band = (parent, th0, amp, waves, phase, rad, mat, out, n) => {
  const N = n || 26, pts = [];
  for (let i = 0; i < N; i++) { const ph = (i / N) * Math.PI * 2; pts.push(V(...onEgg(th0 + amp * Math.sin(waves * ph + phase), ph, out).p)); }
  return put(parent, new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), N, rad, 4, true), mat);
};
// ---- colours
const SAND = S(0xe2b46a), SAND2 = S(0xc98f45), SAND3 = S(0xf2d290), GOLD = S(0xf2b632), GOLD2 = S(0xc98a1c);
// ---- the shell
put(root, eggShell(14, 18), SAND);
// ---- dune bands: dark low, light middle, dark + light high (fewer, softer rolls near the top)
band(root, 0.85, 0.1, 3, 0.0, 0.09, SAND2, 0.0);
band(root, 1.15, 0.12, 3, 1.2, 0.08, SAND3, 0.0);
band(root, 2.05, 0.1, 2, 0.6, 0.07, SAND2, 0.0);
band(root, 2.35, 0.08, 2, 2.4, 0.06, SAND3, 0.0, 22);
// sand-ripple ridges between the bands (short dashes, like wind marks)
[[1.6, 1.4], [1.62, 2.2], [1.58, -1.5], [1.65, -2.3], [1.55, 3.1], [1.72, 0.85], [1.72, -0.85]].forEach(([th, ph], i) => {
  stick(root, flat(0.22, 0.04, 0.06, 1), i % 2 ? SAND2 : SAND3, th, ph, -0.005, 1.72);
});
// ---- the GOLD SUN emblem on the front: a raised disc, a darker rim and 8 short rays
const SUN = onEgg(1.6, 0, 0);
const sunG = new T.Group();
sunG.position.set(...SUN.p);
sunG.quaternion.setFromUnitVectors(V(0, 0, 1), SUN.n);
root.add(sunG);
const sm = (geo, mat, x, y, z, rz) => { const k = new T.Mesh(geo, mat); k.position.set(x, y, z); k.rotation.z = rz || 0; sunG.add(k); return k; };
sm(new T.CylinderGeometry(0.34, 0.34, 0.1, 10), GOLD2, 0, 0, 0.02).rotation.x = Math.PI / 2;
sm(new T.CylinderGeometry(0.27, 0.27, 0.1, 10), GOLD, 0, 0, 0.06).rotation.x = Math.PI / 2;
sm(blob(0.13, 0.13, 0.06, 1), SAND3, 0, 0, 0.11);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2, L = k % 2 ? 0.14 : 0.22;
  sm(box(0.09, L, 0.07), GOLD, Math.sin(a) * (0.36 + L / 2), Math.cos(a) * (0.36 + L / 2), 0.02, -a);
}
// ---- a little gold cap on the top + a gold foot ring
const TOP = eggY(Math.PI);
put(root, flat(0.3, 0.1, 0.3, 1), GOLD, [0, TOP - 0.04, 0]);
put(root, ball(0.08, 1), GOLD2, [0, TOP + 0.08, 0]);
put(root, new T.TorusGeometry(0.55, 0.07, 4, 18), GOLD2, [0, 0.16, 0], [Math.PI / 2, 0, 0]);
// ==== MODEL END
