// META {"name":"Frozen Egg","rarity":"Tier 3","egg":"Frozen","anim":"Egg","accent":"#9ff0ff","bg":"#0f1c2a","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// FROZEN EGG (tier 3): an icy-blue egg with a snow cap dripping down from the top, white frost cracks spidering
// over the shell, a frosty rim near the base with a row of icicles hanging off it, a few ice shards on the top,
// and ONE soft glow accent: a glowing ice crystal set in the front. No fx.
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
const ICE = S(0x8fd3ef), ICE2 = S(0x5fb0dc), FROST = S(0xe6f8ff), SNOW = S(0xf2fbff), DEEP = S(0x3d86bf);
const GLOW = G(0x9ff0ff);
// ---- the shell
put(root, eggShell(14, 18), ICE);
// ---- the snow cap (a thicker shell over the top) + snow drips running down from its edge
const TOP = eggY(Math.PI);
put(root, eggShell(4, 18, 2.35, Math.PI, 0.06), SNOW);
[0.0, 0.9, 1.75, 2.6, 3.5, 4.4, 5.3].forEach((ph, i) => {
  const L = [0.32, 0.2, 0.28, 0.18, 0.3, 0.22, 0.26][i];
  const a = onEgg(2.4, ph, 0.0).p, b = onEgg(2.4 - L, ph, 0.0).p;
  limb(root, a, b, 0.09, 0.065, SNOW, 5);
  put(root, ball(0.07, 1), SNOW, b);
});
// ---- frost cracks (white) spidering from the cap down the shell
crackLine(root, [[2.3, 0.2], [2.0, 0.05], [1.85, 0.3], [1.6, 0.15], [1.4, 0.4]], 0.035, FROST);
crackLine(root, [[2.0, 0.05], [1.9, -0.3], [1.7, -0.45]], 0.03, FROST);
crackLine(root, [[2.3, 2.2], [2.0, 2.4], [1.75, 2.2], [1.45, 2.5], [1.2, 2.35]], 0.035, FROST);
crackLine(root, [[2.3, -2.0], [2.05, -2.25], [1.8, -2.05], [1.55, -2.35]], 0.035, FROST);
crackLine(root, [[2.3, 3.6], [2.0, 3.4], [1.7, 3.65], [1.45, 3.45]], 0.03, FROST);
// darker frost patches deep in the ice (depth)
[[1.3, 1.1, 0.26], [1.1, -1.2, 0.24], [1.5, 2.9, 0.22], [1.0, 0.6, 0.16], [1.75, -2.8, 0.18]].forEach(([th, ph, s], i) => {
  stick(root, flat(s, 0.04, s * 0.8, 1), i % 2 ? DEEP : ICE2, th, ph, -0.01, i);
});
// ---- the frosty rim near the base + icicles hanging from it (tips stay above the floor)
const RIM = 0.95;
band(root, RIM, 0.05, 4, 0, 0.09, FROST, 0.02, 24);
for (let k = 0; k < 12; k++) {
  const ph = (k / 12) * Math.PI * 2 + 0.13, L = k % 3 === 0 ? 0.48 : k % 3 === 1 ? 0.3 : 0.38;
  const s = onEgg(RIM + 0.05 * Math.sin(4 * ph), ph, 0.07).p;
  spike(root, [s[0], s[1] + 0.04, s[2]], [0, -1, 0], L, 0.07, k % 2 ? FROST : ICE2, 5);
}
// ---- ice shards on the top (poking out of the snow)
spike(root, [0, TOP - 0.02, 0], [0, 1, 0], 0.45, 0.11, ICE2, 5);
[[0.18, -0.08, 0.5], [-0.17, 0.05, 0.4], [0.02, 0.18, 0.36]].forEach(([x, z, L]) => spike(root, [x, TOP - 0.06, z], [x * 2.5, 1, z * 2.5], L, 0.08, FROST, 5));
// ---- the ONE glow accent: a glowing ice crystal set in a frosty mount on the front
const C = onEgg(1.5, 0, 0);
const cg = new T.Group();
cg.position.set(...C.p);
cg.quaternion.setFromUnitVectors(V(0, 0, 1), C.n);
root.add(cg);
const cm = (geo, mat, x, y, z) => { const k = new T.Mesh(geo, mat); k.position.set(x, y, z); cg.add(k); return k; };
cm(new T.CylinderGeometry(0.34, 0.38, 0.1, 6), FROST, 0, 0, 0.02).rotation.x = Math.PI / 2;
cm(new T.OctahedronGeometry(0.3, 0), GLOW, 0, 0, 0.14).scale.set(0.8, 1.35, 0.6);
[-1, 1].forEach((sd) => cm(new T.OctahedronGeometry(0.1, 0), ICE2, sd * 0.32, -0.14, 0.1).scale.set(0.7, 1.3, 0.6));
// ==== MODEL END
