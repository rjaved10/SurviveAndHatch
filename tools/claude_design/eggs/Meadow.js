// META {"name":"Meadow Egg","rarity":"Tier 1","egg":"Meadow","anim":"Egg","accent":"#8fd16a","bg":"#16241a","cam":[0,2.2,9],"look":[0,1.6,0]}
// ==== MODEL START
// MEADOW EGG (tier 1, the simplest): a warm cream studded egg with soft green spots of a few sizes and a tiny
// leaf sprout poking out of the very top. Clean and cute - no glow, no fx.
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
// ---- colours
const CREAM = S(0xecd9a8), CREAM2 = S(0xd9c08a), GRN = S(0x8fd16a), GRN2 = S(0x6bb34a), STEM = S(0x5a9a3c);
// ---- the shell
put(root, eggShell(14, 18), CREAM);
// a slightly darker foot ring so it sits nicely
put(root, new T.TorusGeometry(0.55, 0.07, 4, 18), CREAM2, [0, 0.16, 0], [Math.PI / 2, 0, 0]);
// ---- soft green spots (big and small, spread round the egg, symmetric-ish but not mirrored)
[
  [1.45, 0.0, 0.34], [1.05, -0.75, 0.24], [1.15, 0.85, 0.28], [1.9, -1.0, 0.22], [1.95, 0.7, 0.18],
  [2.35, 0.1, 0.2], [0.7, 0.3, 0.2], [1.5, 2.0, 0.32], [1.6, -2.1, 0.3], [2.2, 2.7, 0.24],
  [0.95, 2.9, 0.26], [2.5, -2.4, 0.16], [1.0, -1.7, 0.16], [2.55, 1.6, 0.15],
].forEach(([th, ph, s], i) => {
  stick(root, flat(s, 0.06, s * 0.9, 1), i % 3 === 2 ? GRN2 : GRN, th, ph, -0.015, i * 0.7);
});
// ---- the tiny leaf sprout on top
const TOP = eggY(Math.PI); // 3.2
limb(root, [0, TOP - 0.05, 0], [0.04, TOP + 0.32, 0.02], 0.06, 0.05, STEM, 5);
[-1, 1].forEach((sd) => {
  const lf = put(root, flat(0.3, 0.05, 0.15, 1), sd < 0 ? GRN : GRN2, [sd * 0.26 + 0.04, TOP + 0.38, 0.02]);
  lf.rotation.set(0, sd * 0.4, sd * 0.45);
});
put(root, ball(0.07, 1), GRN2, [0.04, TOP + 0.36, 0.02]);
// a little dirt-free collar of grass where the sprout pokes out
put(root, flat(0.18, 0.05, 0.18, 1), GRN2, [0, TOP - 0.02, 0]);
// ==== MODEL END
