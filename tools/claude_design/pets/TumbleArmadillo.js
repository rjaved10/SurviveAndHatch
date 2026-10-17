// META {"name":"Tumble Armadillo","rarity":"Rare","egg":"Desert","anim":"Bear","accent":"#ffb347","bg":"#2a2016","cam":[0,3.6,11],"look":[0,1.9,0]}
// ==== MODEL START
// TUMBLE ARMADILLO: a round sandy armadillo with a banded shell (glowing amber studs down its spine), a soft
// mauve face with a long pink snout, huge shiny eyes and big orange-lined ears, yellow desert flowers with
// glowing hearts on its head and shell, stubby clawed legs and a banded tail. It rolls up into a ball.
const SAND = S(0xf2a446), SAND2 = S(0xc0662a), MAUVE = S(0xc4705c), MAUVE2 = S(0x96503f), CREAM = S(0xf7d9a8);
const PINK = S(0xe8907e), CLAW = S(0xf4ead2), PETAL = S(0xffd24a), PETAL2 = S(0xffbe2e);
const AMBER = G(0xffa53d), FCORE = G(0xfff27a);
const SC = [0, 1.75, 0.35], SR = [1.5, 1.4, 1.75]; // shell centre + radii
// a desert flower: 5 petals round a glowing heart, facing n
const flower = (parent, at, n, s) => {
  const N = V(...n).normalize();
  const u = Math.abs(N.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0).cross(N).normalize();
  const v = N.clone().cross(u).normalize();
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const d = u.clone().multiplyScalar(Math.cos(a)).add(v.clone().multiplyScalar(Math.sin(a)));
    const p = V(...at).add(d.clone().multiplyScalar(0.2 * s));
    const m = put(parent, flat(0.2 * s, 0.06 * s, 0.14 * s, 1), k % 2 ? PETAL : PETAL2, [p.x, p.y, p.z]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), N);
    m.rotateY(-a);
  }
  const c = V(...at).add(N.clone().multiplyScalar(0.05 * s));
  put(parent, ball(0.11 * s, 1), FCORE, [c.x, c.y, c.z]);
};
// BODY: soft cream belly under a banded shell dome
put(root, blob(1.2, 1.08, 1.42, 2), CREAM, [0, 1.62, 0.3]);
const dome = new T.SphereGeometry(1, 14, 9, 0, Math.PI * 2, 0, 1.9);
dome.scale(SR[0], SR[1], SR[2]);
put(root, dome, SAND2, SC);
// shell bands: darker ridges arching over the dome, each with a glowing amber stud on the spine
[-1.2, -0.7, -0.2, 0.3, 0.8, 1.25].forEach((dz, i) => {
  const k = Math.sqrt(1 - (dz / SR[2]) ** 2);
  const rg = new T.TorusGeometry(1, 0.2, 4, 18, Math.PI + 0.62);
  rg.rotateZ(-0.31);
  rg.scale(SR[0] * k - 0.06, SR[1] * k - 0.06, 1.2);
  put(root, rg, SAND, [SC[0], SC[1], SC[2] + dz]);
  put(root, blob(0.14, 0.14, 0.14, 1), AMBER, [0, SC[1] + SR[1] * k + 0.14, SC[2] + dz]);
  // little side knobs on the rim
  [-1, 1].forEach((sd) => { if (i % 2 === 0) put(root, blob(0.11, 0.11, 0.11, 1), SAND2, [sd * (SR[0] * k * 0.94 + 0.04), SC[1] - 0.35, SC[2] + dz + 0.25]); });
});
// shell rim lip
const lip = new T.TorusGeometry(1, 0.09, 4, 28);
lip.rotateX(Math.PI / 2);
lip.scale(SR[0] * Math.sin(1.9), 1, SR[2] * Math.sin(1.9));
put(root, lip, SAND2, [SC[0], SC[1] + SR[1] * Math.cos(1.9), SC[2]]);
// a flower tucked on the shell (its right shoulder)
{
  const d = V(0.62, 0.62, -0.35).normalize();
  const n = V(d.x / SR[0], d.y / SR[1], d.z / SR[2]).normalize();
  flower(root, [SC[0] + d.x * SR[0] + n.x * 0.06, SC[1] + d.y * SR[1] + n.y * 0.06, SC[2] + d.z * SR[2] + n.z * 0.06], [n.x, n.y, n.z], 1.15);
}
// HEAD (nods): mauve head, cream face patch, long pink-tipped snout, flower
const head = joint('Head', [0, 2.2, -1.25], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 1.8 });
put(head, blob(0.98, 0.9, 0.9, 2), MAUVE, [0, 2.55, -1.85]);
put(head, blob(0.82, 0.62, 0.5, 2), CREAM, [0, 2.35, -2.25]);
put(head, flat(0.62, 0.16, 0.5, 1), SAND, [0, 3.38, -1.82]); // little head shield
put(head, flat(0.5, 0.1, 0.36, 1), SAND2, [0, 3.48, -1.82]);
limb(head, [0, 2.25, -2.35], [0, 2.02, -3.2], 0.44, 0.3, MAUVE, 8);
put(head, blob(0.33, 0.28, 0.2, 1), PINK, [0, 2.0, -3.25]);
[-1, 1].forEach((sd) => put(head, blob(0.06, 0.08, 0.05, 1), P(0x4a2a28), [sd * 0.12, 2.04, -3.43]));
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.42, 2.7, -2.62], [sd * 0.3, 0.1, -1], 0.4, 0x5a1e14);
  const ck = put(head, flat(0.2, 0.05, 0.14, 1), P(0xff8f86), [sd * 0.7, 2.22, -2.42]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // freckle spots
  put(head, flat(0.12, 0.04, 0.09, 1), MAUVE2, [sd * 0.82, 2.72, -2.22], [0.2, sd * 0.9, 0]);
});
const smile = new T.TorusGeometry(0.16, 0.035, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x5a2e2a), [0, 2.0, -2.8], [0.5, 0, 0]);
flower(head, [-0.45, 3.42, -2.05], [-0.35, 1, -0.45], 1.0);
// EARS (twitch): big rounded ears with orange insides
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.62, 3.15, -1.75], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.6, phase: sd });
  put(e, blob(0.5, 0.58, 0.13, 1), MAUVE, [sd * 0.98, 3.58, -1.72], [0, sd * 0.35, -sd * 0.55]);
  put(e, blob(0.36, 0.42, 0.06, 1), P(0xff8a4c), [sd * 1.0, 3.58, -1.84], [0, sd * 0.35, -sd * 0.55]);
  limb(e, [sd * 0.55, 3.1, -1.75], [sd * 0.8, 3.38, -1.73], 0.18, 0.15, MAUVE, 6);
});
// LEGS: stubby, clawed
[[-0.6, 'F'], [1.15, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.85;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.45, z], { type: 'leg', phase: sd });
    put(L, blob(0.52, 0.62, 0.62, 1), MAUVE, [x, 1.2, z]);
    limb(L, [x, 1.3, z], [x, 0.3, z - 0.05], 0.44, 0.38, MAUVE, 7);
    put(L, blob(0.44, 0.26, 0.54, 1), MAUVE2, [x, 0.26, z - 0.15]);
    [-1, 0, 1].forEach((c) => spike(L, [x + c * 0.2, 0.13, z - 0.6], [c * 0.2, -0.25, -1], 0.26, 0.08, CLAW, 5));
  });
});
// TAIL (swishes): banded, tapering to the floor
const tail = joint('Tail', [0, 1.4, 1.9], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 2.4 });
const tp = curvePts([[0, 1.4, 1.85], [0, 1.15, 2.45], [0, 0.72, 2.95], [0, 0.42, 3.3]], 6);
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.36 - i * 0.05;
  limb(tail, tp[i], tp[i + 1], r, r - 0.05, i % 2 ? SAND2 : SAND, 7);
  put(tail, ball(r - 0.02, 1), i % 2 ? SAND : SAND2, tp[i + 1]);
}
put(tail, ball(0.1, 1), AMBER, tp[tp.length - 1]);
// ---- ITS OWN TRICKS
act('Tumble Roll', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 4, c: 'ramp', t0: 0.3, t1: 2.1 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.25, t1: 2.15 },
]);
act('Ear Twitch', 1.6, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0, t1: 0.8 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.8, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'hold', t0: 0.8, t1: 1.6 },
]);
act('Dig Dig', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'wave', f: 5, t0: 0.2, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 4, t0: 0.2, t1: 1.9 },
]);
act('Happy Hop', 1.3, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 0.62 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.66, t1: 1.28 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.3 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.3 },
]);
// ==== MODEL END
