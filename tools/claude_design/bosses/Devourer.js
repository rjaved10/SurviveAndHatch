// META {"name":"The Devourer","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#c77dff","bg":"#0d0a1c","cam":[-34,15,-40],"look":[0,11,0]}
// ==== MODEL START
// COSMIC'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"): THE DEVOURER - a living BLACK HOLE.
// A pitch-dark sphere ringed by a blazing ACCRETION DISK (orange -> magenta -> violet bands, tilted), a thin glowing
// photon ring hugging the sphere. Its face: GREEDY + HUNGRY - big gleaming eyes, a gaping swirl of a mouth with a long
// tongue licking its lips, drool of stars. Round it (Spin): debris being sucked in - asteroids, a little ringed planet,
// streaks of stars spiralling inward. Faces -Z, centre y 12.
const VOIDC = P(0x05030c), DISK1 = G(0xffb04a), DISK2 = G(0xff5ad8), DISK3 = G(0x9a5cff), PHOTON = G(0xfff3d6);
const EYEW = G(0xfff7c2), PUPIL = P(0x14031f), MOUTH = G(0x6a2bd1), TONGUE = S(0xd14fa8), STARC = G(0xffffff), STAR2 = G(0x9fd8ff);
const ROCK = S(0x5a4e72), ROCK2 = S(0x3f3557), PL = S(0x4fd1a5), RINGC = S(0xe8c37a);
const BODY = bone('Body', null, [0, 12, 0]);
const SPIN = bone('Spin', null, [0, 12, 0]);
const C = [0, 12, 0];
// ---- the event horizon: a dark sphere, the photon ring tight round it
put(BODY, ball(5.4, 3), VOIDC, C);
put(BODY, new T.TorusGeometry(5.65, 0.22, 6, 48), PHOTON, C);
// ---- the ACCRETION DISK: three glowing bands, tilted, passing behind + in front of the sphere
[[7.2, 0.7, DISK1], [8.8, 0.6, DISK2], [10.2, 0.45, DISK3]].forEach(([r, t, m]) => {
  const d = put(BODY, new T.TorusGeometry(r, t, 5, 64), m, C);
  d.rotation.set(Math.PI / 2 - 0.62, 0, 0.12); d.scale.set(1, 1, 0.35);
});
// little hot clumps in the disk
for (let k = 0; k < 16; k++) {
  const a = k / 16 * Math.PI * 2, r = 7.6 + (k % 3) * 1.1;
  const p = new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0).applyEuler(new T.Euler(Math.PI / 2 - 0.62, 0, 0.12));
  put(BODY, ball(0.32, 1), k % 2 ? DISK1 : PHOTON, [p.x, 12 + p.y, p.z]);
}
// ---- the face (on the sphere's front, r 5.4 at z ~ -5.4): greedy gleaming eyes, a swirling gaping mouth, a tongue
const S_ = (x, y, d) => { const z2 = 5.4 * 5.4 - x * x - (y - 12) ** 2; return [x, y, -Math.sqrt(Math.max(z2, 0.5)) - d]; };
[-1, 1].forEach((sd) => {
  const e = S_(sd * 1.8, 13.6, 0.0);
  const ew = put(BODY, ball(1.15, 2), EYEW, e); ew.scale.set(1, 1.15, 0.45); // big gleaming eye (sits on the surface)
  const pu = put(BODY, ball(0.55, 2), PUPIL, [e[0] + sd * 0.15, e[1] - 0.2, e[2] - 0.45]); pu.scale.set(1, 1.2, 0.4); // pupil: looking down at you
  put(BODY, ball(0.2, 1), STARC, [e[0] - sd * 0.25, e[1] + 0.45, e[2] - 0.55]); // a greedy glint
  put(BODY, box(1.6, 0.28, 0.3), DISK3, S_(sd * 1.8, 15.2, 0.08), [0, 0, sd * -0.35]); // brows arched UP (eager)
});
// the mouth: a big swirling oval of glowing violet rings sinking inward (a vortex), the dark centre
const M = S_(0, 10.0, 0.0);
[[1.9, 0.18, MOUTH], [1.35, 0.15, DISK2], [0.8, 0.12, MOUTH]].forEach(([r, t, m], i) => {
  const ring = put(BODY, new T.TorusGeometry(r, t, 5, 32), m, [M[0], M[1], M[2] + i * 0.25]); ring.scale.set(1.3, 0.85, 1);
});
// the TONGUE licking its lips: out of the mouth, curling up over the right side of its upper lip
chain(BODY, [[0.3, 9.6, M[2] - 0.2], [1.2, 9.0, M[2] - 1.0], [2.4, 9.6, M[2] - 1.2], [2.8, 10.8, M[2] - 0.8]], 0.45, 0.3, TONGUE, 6);
// drool of stars dripping off its chin
[[-0.8, 7.8], [0.6, 7.2], [-0.2, 6.4]].forEach(([x, y], i) => put(BODY, ball(0.18 - i * 0.03, 1), STAR2, [x, y, -4.2 + i * 0.3]));

// ---- SPIN: debris being sucked in - asteroids, a little ringed planet, star streaks spiralling inward
for (let k = 0; k < 7; k++) {
  const a = k / 7 * Math.PI * 2, r = 13 - (k % 3) * 1.2, y = 12 + Math.sin(a * 2) * 2.5;
  const p = [Math.cos(a) * r, y, Math.sin(a) * r];
  if (k === 3) {
    put(SPIN, ball(1.3, 2), PL, p);
    put(SPIN, new T.TorusGeometry(2.1, 0.12, 4, 24), RINGC, p).rotation.set(1.1, 0, 0.4);
  } else {
    const rk = put(SPIN, new T.IcosahedronGeometry(0.9 + (k % 2) * 0.4, 0), k % 2 ? ROCK : ROCK2, p); rk.rotation.set(k, k * 2, 0);
  }
  for (let j = 1; j <= 4; j++) { // a streak of stars trailing behind it, curving in
    const b = a - j * 0.09, rr = r + j * 0.45;
    put(SPIN, box(0.18, 0.18, 0.18), j % 2 ? STARC : STAR2, [Math.cos(b) * rr, y, Math.sin(b) * rr]);
  }
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
