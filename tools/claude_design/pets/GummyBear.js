// META {"name":"Gummy Bear","rarity":"Epic","egg":"Candy","anim":"Bear","accent":"#ff4fa8","bg":"#2a1626","cam":[0,3.6,14],"look":[0,2.9,0]}
// ==== MODEL START
// GUMMY BEAR (Epic, Candy): a chunky raspberry gummy bear standing tall in the classic gummy pose, glossy shine
// spots on its jelly body, a glowing candy-heart core set in its belly, glowing sour-sugar crystals crusted over
// its head and shoulders, a striped gummy-worm scarf, small ember-pink eyes deep under a heavy jelly brow (no
// cute eyes / smile - Epic), and a giant swirl lollipop staff with a glowing pink spiral.
const RASP = S(0xe8264f), RASP2 = S(0xb3173a), RASP3 = S(0xf2506e), WORM1 = S(0x4cd94a), WORM2 = S(0xff9a2a);
const STICK = S(0xfff0e0), POP = S(0xff8fc8), SHINE = P(0xffd6e0);
const CORE = G(0xff4fa8), SUGAR = G(0xfff6a0);
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
const onSurf = (parent, geo, mat, C, R, d, out) => {
  const s = surf(C, R, d, out);
  const m = put(parent, geo, mat, s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  return m;
};
const sugar = (parent, C, R, dirs, sz) => dirs.forEach((d, i) => {
  const s = surf(C, R, d, -0.02);
  const m = put(parent, box(sz, sz, sz), SUGAR, s.p);
  m.rotation.set(0.6 + i * 0.9, 0.3 + i * 1.3, 0.2 + i * 0.7);
});
// BODY: a chunky jelly pear, gloss spots, the glowing heart core in a darker window
const BC = [0, 2.0, 0.1], BR = [1.35, 1.45, 1.15];
put(root, blob(BR[0], BR[1], BR[2], 2), RASP, BC);
onSurf(root, flat(0.62, 0.12, 0.62, 1), RASP2, BC, BR, [0, -0.05, -1], -0.05); // the window
{
  const s = surf(BC, BR, [0, -0.05, -1], 0.04);
  [-1, 1].forEach((sd) => put(root, ball(0.21, 1), CORE, [s.p[0] + sd * 0.16, s.p[1] + 0.1, s.p[2]]));
  const c = put(root, cone(0.3, 0.38, 6), CORE, [s.p[0], s.p[1] - 0.17, s.p[2] + 0.02]);
  c.rotation.x = Math.PI;
}
onSurf(root, flat(0.3, 0.04, 0.16, 1), SHINE, BC, BR, [-0.55, 0.45, -0.7], -0.01).rotateY(0.6);
onSurf(root, flat(0.1, 0.04, 0.1, 1), SHINE, BC, BR, [-0.68, 0.25, -0.68], -0.01);
sugar(root, BC, BR, [[0.75, 0.75, -0.1], [0.6, 0.85, 0.35], [-0.75, 0.75, -0.05], [-0.55, 0.85, 0.4], [0.85, 0.55, 0.2], [-0.85, 0.55, 0.25]], 0.17);
// GUMMY-WORM SCARF: striped segments round the neck + a dangling worm end
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  put(root, ball(0.3, 1), k % 2 ? WORM2 : WORM1, [Math.cos(a) * 1.0, 3.25 + Math.sin(a * 2) * 0.03, 0.05 + Math.sin(a) * 0.92]);
}
{
  const wp = curvePts([[-0.6, 3.2, -0.85], [-0.75, 2.7, -1.12], [-0.7, 2.25, -1.15], [-0.85, 1.95, -1.05]], 5);
  wp.forEach((p, i) => put(root, ball(0.26 - i * 0.012, 1), i % 2 ? WORM1 : WORM2, p));
}
// LEGS: stubby gummy legs (sole at y = 0)
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [sd * 0.65, 0.95, 0.1], { type: 'leg', phase: sd });
  put(L, blob(0.55, 0.58, 0.62, 1), RASP, [sd * 0.7, 0.58, 0.0]);
  put(L, flat(0.36, 0.06, 0.42, 1), RASP2, [sd * 0.7, 0.05, -0.05]);
});
// ARMS: stubby, held out (ArmN waves, ArmP holds the lollipop)
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 1.15, 2.75, 0.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6, phase: sd });
  put(A, blob(0.42, 0.78, 0.46, 1), RASP, [sd * 1.6, 2.2, -0.15], [0.25, 0, sd * 0.55]);
  put(A, ball(0.4, 1), RASP3, [sd * 1.95, 1.75, -0.35]);
  if (sd > 0) { // the LOLLIPOP staff: a candy stick, a big swirl disc with a glowing pink spiral
    limb(A, [1.95, 1.3, -0.4], [1.95, 4.75, -0.4], 0.11, 0.11, STICK, 6);
    const LP = [1.95, 5.3, -0.4];
    const d = put(A, new T.CylinderGeometry(0.78, 0.78, 0.28, 16), POP, LP);
    d.rotation.x = Math.PI / 2;
    const sp = [];
    for (let k = 0; k <= 22; k++) { const t = k / 22, a = t * Math.PI * 4.2, r = 0.08 + t * 0.62; sp.push([LP[0] + Math.cos(a) * r, LP[1] + Math.sin(a) * r, LP[2] - 0.15]); }
    chain(A, sp, 0.07, 0.08, CORE, 4);
    const sp2 = sp.map((p) => [p[0], p[1], LP[2] + 0.15]);
    chain(A, sp2, 0.07, 0.08, CORE, 4);
    const rim = new T.TorusGeometry(0.78, 0.07, 4, 20);
    put(A, rim, RASP2, LP);
    const bow = [1.95, 4.45, -0.4];
    [-1, 1].forEach((s) => put(A, blob(0.24, 0.14, 0.08, 1), WORM1, [bow[0] + s * 0.22, bow[1], bow[2] - 0.12], [0, 0, s * 0.5]));
  }
});
// HEAD (tilts): a big round gummy head, round ears, snout, deep eyes under a heavy brow, sugar crust
const head = joint('Head', [0, 3.35, 0.0], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.4 });
const HC = [0, 4.25, -0.05], HR = [1.25, 1.1, 1.05];
put(head, blob(HR[0], HR[1], HR[2], 2), RASP, HC);
put(head, blob(0.58, 0.42, 0.42, 1), RASP3, [0, 3.92, -0.95]); // snout
put(head, blob(0.2, 0.14, 0.12, 1), P(0x5a0a1e), [0, 4.1, -1.34]); // nose
put(head, box(0.3, 0.04, 0.04), P(0x5a0a1e), [0, 3.72, -1.27]); // a flat, unimpressed mouth
[-1, 1].forEach((sd) => {
  styledEye('deep', head, [sd * 0.45, 4.48, -0.92], [sd * 0.35, 0.1, -1], 0.32, 0xff4fa8, RASP2);
  put(head, ball(0.42, 1), RASP, [sd * 0.95, 5.15, -0.05]);
  put(head, flat(0.26, 0.26, 0.08, 1), RASP2, [sd * 0.97, 5.13, -0.43]);
});
onSurf(head, flat(0.28, 0.04, 0.14, 1), SHINE, HC, HR, [-0.5, 0.55, -0.65], -0.01).rotateY(0.5);
sugar(head, HC, HR, [[0, 1, 0.1], [0.35, 0.95, -0.2], [-0.35, 0.95, -0.15], [0.2, 0.9, 0.45], [-0.25, 0.85, 0.5], [0.6, 0.7, 0.3], [-0.6, 0.72, 0.25], [0.05, 0.8, -0.55]], 0.18);
// ---- ITS OWN TRICKS
act('Jelly Wobble', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.08, c: 'wave', f: 4, t0: 0.1, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.2, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
act('Lollipop Twirl', 1.8, [
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'ArmP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 2, t0: 0.2, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.6 },
]);
act('Sugar Stomp', 1.6, [
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.7, t1: 1.4 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.2 },
]);
act('Gummy Wave', 1.9, [
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -1.6, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'ArmN', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'wave', f: 3, t0: 0.3, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'hold', t0: 0.1, t1: 1.8 },
]);
// ==== MODEL END
