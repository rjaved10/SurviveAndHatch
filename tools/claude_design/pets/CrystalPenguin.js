// META {"name":"Crystal Penguin","rarity":"Legendary","egg":"Crystal","anim":"Penguin","accent":"#d06bff","bg":"#120a1e","cam":[0,4.2,16],"look":[0,3.6,0]}
// ==== MODEL START
// CRYSTAL PENGUIN (LEGENDARY): a tall, imperious EMPEROR penguin of a crystal cave. Deep violet-black back, a pale
// lavender front, a mantle of big amethyst crystals bursting from its shoulders and back, flippers edged with
// glowing crystal blades and gold bracers, a gold beak tipped with crystal, glowing magenta slit eyes, a gold
// crown of amethyst spires, a gold chain with a huge gem on its chest, gold feet with crystal claws and a crystal
// tail fan. Its extra feature: a great CROWN GEM hovering and spinning above its head.
const BACK = S(0x2a1a48), BACK2 = S(0x1c1032), BACK3 = S(0x3d2766), FRONT = S(0x9c8ad0), FRONT2 = S(0x8070b8);
const AME = S(0x8a3ad0), AME2 = S(0x6a2aa8), AME3 = S(0xb46af0), GOLD = S(0xffc23a), GOLD2 = S(0xd08e1c), DARK = P(0x0a0612);
const GPU = G(0xd06bff), GPK = G(0xff6bd8), GW = G(0xffe6ff);
const crystal = (parent, at, dir, len, r, mat) => {
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(r, len / 2, r);
  const m = new T.Mesh(g, mat);
  const d = V(...dir).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, at);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len * 0.42));
  parent.add(m);
  return m;
};
// a crystal with a glowing core peeking out of it
const gem = (parent, at, dir, len, r) => {
  crystal(parent, at, dir, len, r, AME);
  crystal(parent, at, dir, len * 1.08, r * 0.55, GPU);
};
// ---- BODY: tall, upright
const BC = [0, 2.95, 0.15];
put(root, blob(1.45, 2.2, 1.35, 2), BACK, BC);
put(root, blob(1.18, 1.85, 0.9, 2), FRONT, [0, 2.7, -0.52]); // lavender front
put(root, blob(0.95, 0.6, 0.7, 1), FRONT2, [0, 1.05, -0.4]); // lower belly
// CRYSTAL MANTLE: amethyst crystals bursting from shoulders + back
[[0, 4.35, 0.75, [0, 1, 0.55], 1.8, 0.34], [0.75, 4.15, 0.55, [0.6, 1, 0.45], 1.5, 0.3], [-0.75, 4.15, 0.55, [-0.6, 1, 0.45], 1.5, 0.3],
 [0.3, 3.6, 1.2, [0.3, 0.7, 1], 1.3, 0.28], [-0.3, 3.6, 1.2, [-0.3, 0.7, 1], 1.3, 0.28], [1.15, 3.85, 0.0, [1, 0.9, 0.1], 1.15, 0.26],
 [-1.15, 3.85, 0.0, [-1, 0.9, 0.1], 1.15, 0.26], [0, 2.9, 1.4, [0, 0.4, 1], 1.0, 0.25], [0.8, 2.6, 1.0, [0.8, 0.3, 1], 0.8, 0.2], [-0.8, 2.6, 1.0, [-0.8, 0.3, 1], 0.8, 0.2]]
  .forEach(([x, y, z, d, l, r], i) => (i < 3 || i === 7 ? gem(root, [x, y + 0.2, z + 0.2], d, l * 1.65, r * 1.35) : crystal(root, [x * 1.1, y + 0.1, z + 0.15], d, l * 1.5, r * 1.3, i % 2 ? AME2 : AME3)));
// small crystal shards scattered over the back
sphereDirs(24).forEach((d, i) => {
  if (d[2] < 0.35 || d[1] < -0.5) return;
  crystal(root, [BC[0] + d[0] * 1.35, BC[1] + d[1] * 2.05, BC[2] + d[2] * 1.25], [d[0], d[1] + 0.3, d[2]], 0.6, 0.15, i % 3 ? AME3 : GPK);
});
// gold chain + a huge chest gem
for (let k = -4; k <= 4; k++) {
  const a = k * 0.32;
  put(root, ball(0.09, 1), GOLD, [Math.sin(a) * 0.95, 4.3 - Math.cos(a) * 0.15 - (4 - Math.abs(k)) * 0.06, -0.45 - Math.cos(a) * 0.55]);
}
put(root, blob(0.42, 0.5, 0.14, 1), GOLD2, [0, 3.55, -1.32]);
put(root, new T.OctahedronGeometry(0.36, 0).scale(1, 1.3, 0.6), GPK, [0, 3.55, -1.42]);
put(root, ball(0.1, 1), GW, [0, 3.62, -1.6]);
// ---- FLIPPERS (wings): glowing crystal blade edges, gold bracers
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.3, 3.95, 0.05], { type: 'wing', sd });
  const fl = put(W, blob(0.32, 1.25, 0.7, 1), BACK2, [sd * 1.6, 2.85, 0.05], [0, 0, sd * 0.25]);
  put(W, blob(0.2, 1.05, 0.5, 1), BACK3, [sd * 1.7, 2.75, 0.05], [0, 0, sd * 0.25]);
  for (let k = 0; k < 5; k++) { // the glowing blade edge
    const t = k / 4;
    const p = [sd * (1.62 + (0.1 + t * 0.55) * 0.25 + 0.15), 3.6 - t * 2.0, 0.55 - t * 0.2];
    crystal(W, p, [sd * 0.35, -0.3, 1], 0.55 - Math.abs(t - 0.5) * 0.3, 0.1, k % 2 ? GPU : GPK);
  }
  put(W, new T.CylinderGeometry(0.4, 0.42, 0.35, 8), GOLD, [sd * 1.48, 3.55, 0.05], [0, 0, sd * 0.25]);
  put(W, new T.OctahedronGeometry(0.12, 0), GPU, [sd * 1.5, 3.55, -0.38]);
  crystal(W, [sd * 1.95, 1.75, 0.05], [sd * 0.25, -1, 0], 0.6, 0.16, AME3); // a crystal claw at the tip
});
// ---- FEET: gold, crystal claws
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 0.6, 0.75, -0.15], { type: 'leg', phase: sd });
  limb(L, [sd * 0.6, 0.85, -0.15], [sd * 0.62, 0.3, -0.25], 0.26, 0.24, GOLD2, 6);
  put(L, blob(0.42, 0.2, 0.55, 1), GOLD, [sd * 0.64, 0.2, -0.55]);
  [-1, 0, 1].forEach((c) => crystal(L, [sd * 0.64 + c * 0.24, 0.12, -0.95], [c * 0.2, -0.25, -1], 0.36, 0.08, GPU));
});
// ---- TAIL: a crystal fan
const tail = joint('Tail', [0, 1.1, 1.25], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 2.6 });
put(tail, blob(0.6, 0.35, 0.5, 1), BACK2, [0, 1.0, 1.4]);
[-2, -1, 0, 1, 2].forEach((k) => crystal(tail, [k * 0.18, 0.95, 1.6], [k * 0.4, -0.15, 1], 0.85 - Math.abs(k) * 0.12, 0.13, k % 2 ? AME2 : k === 0 ? GPU : AME3));
// ---- HEAD: gold beak, slit eyes, crown of amethyst spires
const head = joint('Head', [0, 4.7, -0.1], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.0 });
const HC = [0, 5.45, -0.2];
put(head, blob(1.05, 0.95, 1.0, 2), BACK, HC);
put(head, blob(0.75, 0.6, 0.3, 1), FRONT, [0, 5.15, -0.98]); // pale cheeks
[-1, 1].forEach((sd) => {
  put(head, blob(0.3, 0.22, 0.2, 1), GPK, [sd * 0.62, 5.0, -0.65]); // glowing cheek crest (like an emperor's ear patch)
  styledEye('slit', head, [sd * 0.45, 5.6, -0.98], [sd * 0.55, 0.05, -1], 0.33, 0xff4fd8, BACK2);
});
const bk = curvePts([[0, 5.3, -1.1], [0, 5.18, -1.65], [0, 4.98, -2.05]], 5);
chain(head, bk, 0.3, 0.08, GOLD, 6);
put(head, blob(0.22, 0.1, 0.55, 1), GOLD2, [0, 5.0, -1.5], [0.25, 0, 0]); // lower beak
put(head, box(0.5, 0.04, 0.06), DARK, [0, 5.12, -1.35], [0.2, 0, 0]);
crystal(head, bk[bk.length - 1], [0, -0.6, -1], 0.35, 0.09, GPU); // crystal beak tip
// GOLD CROWN of amethyst spires
const cb = new T.CylinderGeometry(0.75, 0.82, 0.32, 10, 1, true);
put(head, cb, GOLD, [0, 6.25, -0.2]);
const cb2 = new T.TorusGeometry(0.8, 0.07, 4, 16); cb2.rotateX(Math.PI / 2);
put(head, cb2, GOLD2, [0, 6.1, -0.2]);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2 + Math.PI / 2;
  const c = Math.cos(a), s = Math.sin(a);
  crystal(head, [c * 0.72, 6.3, -0.2 + s * 0.72], [c * 0.25, 1, s * 0.25], k === 0 ? 1.0 : 0.7, 0.15, k === 0 ? GPU : k % 2 ? AME : AME3);
  put(head, ball(0.08, 1), GPK, [c * 0.82, 6.22, -0.2 + s * 0.82]);
}
// ---- THE CROWN GEM (hovers + spins)
const CG = [0, 7.65, -0.2];
const cgem = joint('CrownGem', CG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.5 });
put(cgem, new T.OctahedronGeometry(0.42, 0).scale(1, 1.5, 1), GPK, CG);
put(cgem, new T.OctahedronGeometry(0.2, 0).scale(1, 1.5, 1), GW, CG);
const gr = put(cgem, new T.TorusGeometry(0.6, 0.06, 4, 16), GOLD, CG); gr.rotation.x = Math.PI / 2;
[0, 2.1, 4.2].forEach((a) => crystal(cgem, [CG[0] + Math.cos(a) * 0.6, CG[1] - 0.05, CG[2] + Math.sin(a) * 0.6], [Math.cos(a), 0.2, Math.sin(a)], 0.35, 0.08, AME3));
// ---- VFX
fx('body', [0, 4.6, 0.8], 'glitter', { rate: 10, color: 0xff6bd8, color2: 0xd06bff, light: 4 });
fx('CrownGem', CG, 'stars', { rate: 5, color: 0xffe6ff, color2: 0xd06bff, light: 4 });
// ---- ITS OWN TRICKS
act('Crystal Slide', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
]);
act('Gem Flare', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.1, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.1, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'CrownGem', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'CrownGem', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Shatter Stomp', 1.6, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2, t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 1.0, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 11, t0: 1.35, t1: 1.6 },
]);
act('Royal Bow', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 1.9 },
]);
// ==== MODEL END
