// META {"name":"Mirage Cobra","rarity":"Legendary","egg":"Desert","anim":"Cobra","accent":"#3ff5e6","bg":"#241c12","cam":[0,4.2,15],"look":[0,2.9,0]}
// ==== MODEL START
// MIRAGE COBRA: a golden-sand cobra coiled in two fat rings, rising up with cream belly plates to a cute mint
// face with huge amber eyes. Its royal hood (two halves that flare) is teal with a glowing turquoise mosaic and a
// gold trim, it wears a gold crown with a glowing diamond, flicks a forked tongue, and a ring of mirage gems
// orbits round its coils.
const GOLDB = S(0xf0a830), GOLDB2 = S(0xc0701a), CREAM = S(0xf7e6b0), CREAM2 = S(0xe2c27e), MINT = S(0x9ff0cf), MINT2 = S(0x77d6b2);
const TEAL = S(0x0f6f73), TRIM = S(0xffc43a), TRIM2 = S(0xd9951c), TURQ = G(0x3ff5e6), RUBY = S(0xc4283c);
const gem = (parent, at, s, mat, rot) => { // a faceted diamond
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(s * 0.75, s, s * 0.75);
  return put(parent, g, mat, at, rot);
};
// THE COILS: two fat rings + scale diamonds on top with glowing turquoise studs
const ring1 = new T.TorusGeometry(1.55, 0.58, 8, 30);
ring1.rotateX(Math.PI / 2); ring1.scale(1, 0.9, 1);
put(root, ring1, GOLDB, [0, 0.52, 0.2]);
const ring2 = new T.TorusGeometry(1.0, 0.5, 8, 26);
ring2.rotateX(Math.PI / 2); ring2.scale(1, 0.9, 1);
put(root, ring2, GOLDB, [0, 1.3, 0.2]);
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2 + 0.11;
  const m = put(root, flat(0.2, 0.06, 0.28, 1), GOLDB2, [Math.cos(a) * 1.82, 0.88, 0.2 + Math.sin(a) * 1.82], [0, -a, 0]);
  m.rotateZ(-0.6);
  if (k % 2 === 0) put(root, ball(0.1, 1), TURQ, [Math.cos(a) * 1.9, 0.9, 0.2 + Math.sin(a) * 1.9]);
}
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  put(root, flat(0.17, 0.06, 0.24, 1), GOLDB2, [Math.cos(a) * 1.2, 1.68, 0.2 + Math.sin(a) * 1.2], [0, -a, -0.45]);
}
// NECK: rising from the coils, cream belly plates down its front
const neck = curvePts([[0, 1.5, 0.25], [0, 2.5, 0.2], [0, 3.4, -0.05], [0, 4.15, -0.5]], 8);
chain(root, neck, 0.56, 0.44, GOLDB, 8);
for (let i = 1; i < neck.length - 1; i++) {
  const p = neck[i];
  put(root, flat(0.36, 0.13, 0.2, 1), i % 2 ? CREAM : CREAM2, [p[0], p[1], p[2] - 0.38 + i * 0.012], [0.25 - i * 0.07, 0, 0]);
}
// HOOD (two halves that flare): teal, gold trim, glowing mosaic tiles on the front, gold back with ruby studs
[-1, 1].forEach((sd) => {
  const h = joint(sd < 0 ? 'HoodN' : 'HoodP', [sd * 0.15, 3.9, -0.15], { type: 'move', axis: [0, 1, 0], amp: 0.05, speed: 1.4, phase: sd });
  put(h, blob(1.2, 1.8, 0.26, 2), TRIM, [sd * 0.66, 4.05, -0.05], [0, 0, sd * 0.16]);
  put(h, blob(1.07, 1.64, 0.2, 2), TEAL, [sd * 0.64, 4.05, -0.18], [0, 0, sd * 0.16]);
  // mosaic tiles (front face)
  [[0.95, 5.2], [1.35, 4.75], [1.55, 4.15], [1.45, 3.5], [1.15, 2.95], [0.75, 2.65], [1.0, 3.55], [1.15, 4.4], [0.6, 5.5], [0.45, 3.2]].forEach(([x, y], i) => {
    put(h, flat(0.19, 0.19, 0.07, 1), TURQ, [sd * x, y, -0.4], [0, 0, i * 0.7]);
  });
  // gold trim beads round the outer edge
  for (let k = 0; k < 11; k++) {
    const a = -1.35 + k * 0.29;
    put(h, ball(0.1, 1), TRIM2, [sd * (0.66 + Math.cos(a) * 1.12), 4.05 + Math.sin(a) * 1.7, -0.25]);
  }
  // the back of the hood: gold studs + a ruby
  gem(h, [sd * 0.75, 4.35, 0.25], 0.24, RUBY, [Math.PI / 2, 0, 0]);
  [[0.5, 5.3], [1.35, 4.0], [0.75, 3.1]].forEach(([x, y]) => put(h, ball(0.12, 1), TRIM2, [sd * x, y, 0.2]));
});
// HEAD (sways): a big round cute head
const head = joint('Head', [0, 4.3, -0.6], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
put(head, blob(1.1, 0.95, 1.05, 2), MINT, [0, 4.75, -0.95]);
put(head, blob(0.78, 0.5, 0.64, 2), MINT, [0, 4.5, -1.68]);
put(head, blob(0.68, 0.24, 0.55, 1), MINT2, [0, 4.15, -1.5]); // jaw
[-1, 1].forEach((sd) => put(head, blob(0.07, 0.06, 0.05, 1), P(0x2a3a34), [sd * 0.2, 4.68, -2.3]));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.55, 4.97, -1.78], [sd * 0.4, 0.08, -1], 0.44, 0x3a2404);
  const ck = put(head, flat(0.2, 0.04, 0.14, 1), P(0xff8fa0), [sd * 0.86, 4.5, -1.6]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, 0, -0.8).normalize());
});
const smile = new T.TorusGeometry(0.2, 0.04, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x2e4a40), [0, 4.35, -2.24], [0.3, 0, 0]);
// CROWN: gold cap + band, fleur crest, glowing diamond on the brow, ruby side gems
put(head, blob(1.0, 0.32, 0.95, 1), TRIM, [0, 5.6, -0.95]);
const band = new T.TorusGeometry(0.98, 0.1, 4, 20);
band.rotateX(Math.PI / 2);
put(head, band, TRIM2, [0, 5.45, -0.95]);
spike(head, [0, 5.75, -1.15], [0, 1, -0.1], 0.9, 0.22, TRIM, 6);
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.28, 5.75, -1.15], [sd * 0.55, 1, -0.1], 0.6, 0.15, TRIM, 5);
  spike(head, [sd * 0.75, 5.6, -0.85], [sd * 0.8, 0.8, 0], 0.42, 0.13, TRIM2, 5);
  gem(head, [sd * 0.9, 5.42, -1.3], 0.14, RUBY);
});
put(head, blob(0.36, 0.38, 0.14, 1), TRIM2, [0, 5.55, -1.85], [0.3, 0, 0]);
gem(head, [0, 5.56, -1.97], 0.32, TURQ, [0.3, 0, 0]);
gem(head, [0, 6.62, -1.22], 0.17, TURQ);
// TONGUE (flicks)
const tongue = joint('Tongue', [0, 4.2, -2.15], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 5 });
limb(tongue, [0, 4.22, -2.1], [0, 4.12, -2.65], 0.055, 0.045, S(0xe0405a), 5);
[-1, 1].forEach((sd) => spike(tongue, [0, 4.12, -2.65], [sd * 0.5, -0.3, -1], 0.24, 0.045, S(0xe0405a), 4));
// TAIL (swishes): slips out of the bottom coil, glowing gem tip
const tail = joint('Tail', [0.3, 0.5, 1.7], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 2 });
const tp = curvePts([[0.2, 0.5, 1.65], [0.8, 0.45, 2.35], [1.55, 0.5, 2.55], [2.05, 0.8, 2.3], [2.2, 1.15, 1.95]], 8);
chain(tail, tp, 0.46, 0.12, GOLDB, 7);
gem(tail, [2.25, 1.38, 1.9], 0.2, TURQ);
// MIRAGE GEMS: a ring of shimmering gems orbiting the coils
const halo = joint('Halo', [0, 2.2, 0.2], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
const orbit = new T.TorusGeometry(2.45, 0.045, 4, 40);
orbit.rotateX(Math.PI / 2);
put(halo, orbit, TURQ, [0, 2.2, 0.2], [0.12, 0, 0.08]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const q = V(Math.cos(a) * 2.45, 0, Math.sin(a) * 2.45).applyEuler(new T.Euler(0.12, 0, 0.08));
  const at = [q.x, 2.2 + q.y, 0.2 + q.z];
  gem(halo, at, 0.3, k % 2 ? TURQ : G(0xffd760));
  put(halo, new T.TorusGeometry(0.3, 0.05, 4, 12), TRIM, at, [0, -a, 0]);
}
// ---- ITS OWN TRICKS
act('Hood Flare', 2.4, [
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 2, t0: 0.4, t1: 2.2 },
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 8, t0: 0.6, t1: 1.6 },
]);
act('Mirage Sway', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.18, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.6 },
]);
act('Strike', 1.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.45, t1: 0.9 },
  { p: 'HoodN', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'bump', t0: 0.3, t1: 1.0 },
  { p: 'HoodP', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'bump', t0: 0.3, t1: 1.0 },
]);
act('Tongue Taste', 1.6, [
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'hold', t0: 0.8, t1: 1.6 },
]);
// ==== MODEL END
