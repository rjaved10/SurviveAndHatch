// META {"name":"Vine Monkey","rarity":"Legendary","egg":"Jungle","anim":"Bear","accent":"#ff4fd0","bg":"#0e1a0c","cam":[0,4.4,17],"look":[0,3.2,0]}
// ==== MODEL START
// VINE MONKEY (LEGENDARY): a lean, long-armed jungle lord walking on its knuckles. Bark-brown fur with mossy green
// shoulders, living vines spiralling round its body and arms, leaves and glowing pink jungle flowers growing on
// them, carved bark pauldrons with gold studs, gold bracers, a tan face mask with a heavy brow and sharp glowing
// lime almond eyes, a crown wreath of leaves with a big glowing bloom on top. Its extra feature: a long curling
// prehensile TAIL that swings a glowing seed lantern.
const FUR = S(0x6b4a2a), FUR2 = S(0x4e341c), FUR3 = S(0x82603a), SKIN = S(0xd8a070), SKIN2 = S(0xb88050);
const MOSS = S(0x4f8a2a), MOSS2 = S(0x3a6a1e), VINE = S(0x2f6a24), LEAF = S(0x58b03a), LEAF2 = S(0x3f9028), BARK = S(0x5a3a22), BARK2 = S(0x3e2716);
const GOLD = S(0xf0b83a), GOLD2 = S(0xc88a1e), DARK = P(0x120a06), FANG = P(0xf6efe0);
const PINK = G(0xff4fd0), PINK2 = G(0xff9ae6), AMB = G(0xffb03a), LIME = G(0xb8ff4a);
const leaf = (parent, at, dir, s, mat) => {
  const d = V(...dir).normalize();
  const m = put(parent, blob(0.22 * s, 0.05 * s, 0.42 * s, 0), mat || LEAF, at);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  return m;
};
const flower = (parent, at, n, s) => { // five glowing petals round a gold core, facing n
  const N = V(...n).normalize();
  const g = new T.Group(); const q = loc(parent, at); g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), N); parent.add(g);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const p = new T.Mesh(blob(0.13 * s, 0.22 * s, 0.05 * s, 0), PINK);
    p.position.set(Math.cos(a) * 0.17 * s, Math.sin(a) * 0.17 * s, 0); p.rotation.z = a - Math.PI / 2; g.add(p);
  }
  const c = new T.Mesh(ball(0.1 * s, 1), AMB); c.position.z = 0.04 * s; g.add(c);
  return g;
};
// a vine spiralling round an axis from a to b (radius r), with leaves + flowers along it
const vineWrap = (parent, a, b, r, turns, seed, flowers) => {
  const A = V(...a), B = V(...b), ax = B.clone().sub(A), L = ax.length(); ax.normalize();
  const u = new T.Vector3().crossVectors(ax, Math.abs(ax.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize();
  const w = new T.Vector3().crossVectors(ax, u).normalize();
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, ang = t * turns * Math.PI * 2 + seed;
    const p = A.clone().add(ax.clone().multiplyScalar(t * L)).add(u.clone().multiplyScalar(Math.cos(ang) * r)).add(w.clone().multiplyScalar(Math.sin(ang) * r));
    pts.push([p.x, p.y, p.z]);
  }
  chain(parent, pts, 0.07, 0.06, VINE, 4);
  pts.forEach((p, i) => {
    if (i % 3 !== 1) return;
    const out = V(p[0] - a[0], p[1] - a[1], p[2] - a[2]).sub(ax.clone().multiplyScalar(V(p[0] - a[0], p[1] - a[1], p[2] - a[2]).dot(ax))).normalize();
    if (flowers && i % 6 === 4) flower(parent, [p[0] + out.x * 0.05, p[1] + out.y * 0.05, p[2] + out.z * 0.05], [out.x, out.y, out.z], 1);
    else leaf(parent, [p[0] + out.x * 0.12, p[1] + out.y * 0.12, p[2] + out.z * 0.12], [out.x + ax.x * 0.5, out.y + ax.y * 0.5, out.z + ax.z * 0.5], 1, i % 2 ? LEAF : LEAF2);
  });
};
// ---- BODY: front-high torso, mossy shoulders
put(root, blob(1.15, 1.2, 1.45, 2), FUR, [0, 3.1, 0.45], [-0.35, 0, 0]);
put(root, blob(1.25, 1.15, 0.95, 2), FUR, [0, 3.65, -0.6]); // chest + shoulders
put(root, blob(0.8, 0.85, 0.45, 1), SKIN2, [0, 3.35, -1.3], [-0.2, 0, 0]); // bare chest
put(root, blob(1.0, 0.85, 0.9, 1), FUR, [0, 2.65, 1.3]); // hips
put(root, blob(1.25, 0.55, 1.0, 1), MOSS, [0, 4.35, -0.35]); // moss mantle
sphereDirs(30).forEach((d, i) => { // moss tufts
  if (d[1] < 0.2) return;
  spike(root, [d[0] * 1.1, 4.35 + d[1] * 0.45, -0.35 + d[2] * 0.85], [d[0], 1, d[2]], 0.35, 0.16, i % 2 ? MOSS2 : MOSS, 4);
});
vineWrap(root, [0, 2.2, 1.9], [0, 4.0, -1.0], 1.15, 1.6, 0.3, true);
// bark pauldrons with gold studs
[-1, 1].forEach((sd) => {
  put(root, blob(0.62, 0.42, 0.7, 0), BARK, [sd * 1.2, 4.15, -0.65], [0, 0, -sd * 0.5]);
  put(root, blob(0.66, 0.15, 0.74, 1), BARK2, [sd * 1.35, 3.88, -0.65], [0, 0, -sd * 0.65]);
  [-0.3, 0, 0.3].forEach((z) => put(root, ball(0.07, 1), GOLD, [sd * 1.45, 4.25, -0.65 + z]));
  leaf(root, [sd * 1.5, 4.35, -0.9], [sd, 0.6, -0.4], 1.4, LEAF);
  flower(root, [sd * 1.55, 4.45, -0.55], [sd, 0.6, 0], 1.1);
});
// a gold torc round the neck with a lime gem
const torc = new T.TorusGeometry(0.75, 0.09, 4, 16); torc.rotateX(Math.PI / 2 - 0.5);
put(root, torc, GOLD, [0, 4.1, -0.95]);
put(root, new T.OctahedronGeometry(0.15, 0), LIME, [0, 3.72, -1.62]);
// ---- ARMS (front legs): long, knuckle-walking, vine-wrapped, gold bracers
[-1, 1].forEach((sd) => {
  const S0 = [sd * 1.15, 3.75, -0.7], E = [sd * 1.45, 2.0, -1.0], W = [sd * 1.38, 0.62, -1.3];
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', S0, { type: 'leg', phase: sd });
  put(L, blob(0.5, 0.55, 0.5, 1), FUR, S0);
  limb(L, S0, E, 0.42, 0.34, FUR, 7);
  put(L, ball(0.35, 1), FUR, E);
  limb(L, E, W, 0.36, 0.3, FUR3, 7);
  put(L, blob(0.38, 0.32, 0.42, 1), SKIN2, [W[0], 0.32, W[2] - 0.05]); // knuckle fist
  [-1, 0, 1].forEach((c) => put(L, ball(0.1, 1), SKIN, [W[0] + c * 0.17, 0.2, W[2] - 0.35]));
  const br = put(L, new T.CylinderGeometry(0.36, 0.38, 0.45, 8), GOLD2, [W[0] + (E[0] - W[0]) * 0.25, W[1] + (E[1] - W[1]) * 0.25, W[2] + (E[2] - W[2]) * 0.25]);
  br.quaternion.setFromUnitVectors(V(0, 1, 0), V(E[0] - W[0], E[1] - W[1], E[2] - W[2]).normalize());
  put(L, new T.OctahedronGeometry(0.11, 0), PINK, [W[0] + (E[0] - W[0]) * 0.25, W[1] + (E[1] - W[1]) * 0.25, W[2] + (E[2] - W[2]) * 0.25 - 0.38]);
  vineWrap(L, [S0[0], S0[1] - 0.2, S0[2]], [E[0], E[1] + 0.1, E[2]], 0.42, 1.2, sd, sd > 0);
});
// ---- HIND LEGS: crouched, grasping feet
[-1, 1].forEach((sd) => {
  const H = [sd * 0.75, 2.45, 1.35], K = [sd * 1.0, 1.45, 0.85], F = [sd * 0.92, 0.32, 1.25];
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', H, { type: 'leg', phase: -sd });
  put(L, blob(0.6, 0.7, 0.7, 1), FUR, H);
  limb(L, H, K, 0.42, 0.32, FUR, 7);
  put(L, ball(0.3, 1), FUR, K);
  limb(L, K, F, 0.3, 0.24, FUR3, 7);
  put(L, blob(0.34, 0.2, 0.62, 1), SKIN2, [F[0], 0.2, F[2] - 0.25]);
  [-1, 0, 1].forEach((c) => put(L, ball(0.09, 1), SKIN, [F[0] + c * 0.15, 0.1, F[2] - 0.82]));
  put(L, ball(0.1, 1), SKIN, [F[0] + sd * 0.3, 0.12, F[2] - 0.2]); // grasping thumb
});
// ---- TAIL: long, curling up and over, swinging a glowing seed lantern
const tail = joint('Tail', [0, 2.95, 2.05], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
const tp = curvePts([[0, 2.95, 2.05], [0, 3.4, 2.9], [0, 4.4, 3.3], [0, 5.4, 3.0], [0, 5.9, 2.3], [0, 5.6, 1.8], [0, 5.15, 1.95]], 16);
chain(tail, tp, 0.2, 0.12, FUR, 6);
vineWrap(tail, tp[1], tp[8], 0.22, 1.5, 1.2, false);
const LT = tp[tp.length - 1];
limb(tail, LT, [LT[0], LT[1] - 0.45, LT[2]], 0.04, 0.04, VINE, 4);
const LP = [LT[0], LT[1] - 0.85, LT[2]];
put(tail, blob(0.32, 0.4, 0.32, 1), AMB, LP); // the seed lantern
for (let k = 0; k < 6; k++) { // its cage of leaf ribs
  const a = (k / 6) * Math.PI * 2;
  limb(tail, [LP[0], LP[1] + 0.42, LP[2]], [LP[0] + Math.cos(a) * 0.34, LP[1], LP[2] + Math.sin(a) * 0.34], 0.035, 0.035, GOLD2, 3);
  limb(tail, [LP[0] + Math.cos(a) * 0.34, LP[1], LP[2] + Math.sin(a) * 0.34], [LP[0], LP[1] - 0.42, LP[2]], 0.035, 0.035, GOLD2, 3);
}
[0, 2.1, 4.2].forEach((a) => leaf(tail, [LP[0] + Math.cos(a) * 0.15, LP[1] + 0.45, LP[2] + Math.sin(a) * 0.15], [Math.cos(a), 0.6, Math.sin(a)], 0.9, LEAF2));
// ---- HEAD: brow ridge, tan face mask, almond eyes, leaf crown with a bloom
const head = joint('Head', [0, 4.25, -1.05], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.1 });
const HC = [0, 4.85, -1.45];
put(head, blob(0.98, 0.9, 0.88, 2), FUR, HC);
put(head, blob(0.72, 0.66, 0.32, 1), SKIN, [0, 4.72, -2.12]); // face mask
put(head, blob(0.52, 0.32, 0.3, 1), SKIN2, [0, 4.35, -2.28]); // muzzle
put(head, box(1.3, 0.24, 0.42), FUR2, [0, 5.22, -2.15], [0.15, 0, 0]); // heavy brow
[-1, 1].forEach((sd) => {
  put(head, box(0.05, 0.05, 0.04), DARK, [sd * 0.09, 4.5, -2.57]); // nostril
  spike(head, [sd * 0.2, 4.2, -2.52], [0, -1, -0.1], 0.2, 0.055, FANG, 4);
  styledEye('deep', head, [sd * 0.34, 4.92, -2.38], [sd * 0.4, 0.05, -1], 0.3, 0xb8ff4a, FUR2);
  // ears
  put(head, blob(0.3, 0.36, 0.14, 1), SKIN2, [sd * 1.0, 4.85, -1.4], [0, sd * 0.5, 0]);
  // side whiskers of fur
  spike(head, [sd * 0.85, 4.55, -1.6], [sd, -0.3, 0.3], 0.55, 0.2, FUR3, 4);
});
put(head, box(0.46, 0.05, 0.06), DARK, [0, 4.17, -2.54]); // stern mouth
// LEAF CROWN: a wreath of leaves round the head, gold band, small blooms, a big glowing bloom on top
const band = new T.TorusGeometry(0.88, 0.07, 4, 18); band.rotateX(Math.PI / 2 - 0.25);
put(head, band, GOLD, [0, 5.42, -1.5]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const c = Math.cos(a), s = Math.sin(a);
  leaf(head, [c * 0.88, 5.45 + s * 0.2, -1.5 + s * 0.88], [c, 1.2, s], 1.3, k % 2 ? LEAF : LEAF2);
}
[-0.9, 0.9].forEach((a) => flower(head, [Math.sin(a) * 0.9, 5.5, -1.5 - Math.cos(a) * 0.9], [Math.sin(a), 0.4, -Math.cos(a)], 1.1));
const BL = [0, 5.95, -1.45];
for (let k = 0; k < 6; k++) { // the big bloom: glowing petals opening upwards
  const a = (k / 6) * Math.PI * 2;
  const p = put(head, blob(0.22, 0.45, 0.07, 1), k % 2 ? PINK : PINK2, [BL[0] + Math.cos(a) * 0.3, BL[1] + 0.2, BL[2] + Math.sin(a) * 0.3]);
  p.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a) * 0.8, 1, Math.sin(a) * 0.8).normalize());
}
put(head, ball(0.2, 1), AMB, [BL[0], BL[1] + 0.15, BL[2]]);
put(head, blob(0.35, 0.18, 0.35, 1), LEAF2, [BL[0], BL[1] - 0.05, BL[2]]);
// ---- VFX
fx('Tail', LP, 'glitter', { rate: 8, color: 0xffd36b, color2: 0xb8ff4a, light: 4 });
fx('Head', [BL[0], BL[1] + 0.4, BL[2]], 'embers', { rate: 6, size: [0.14, 0], speed: [0.3, 0.7], color: 0xff9ae6, color2: 0xff4fd0 });
// ---- ITS OWN TRICKS
act('Chest Drum', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.4, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.4, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.0 },
]);
act('Lantern Twirl', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0, t1: 2.0 },
]);
act('Jungle Leap', 1.7, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0.4, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.4, t1: 1.5 },
]);
act('Vine Swing', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1, t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 2.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
