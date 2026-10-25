// META {"name":"Saturn Snail","rarity":"Legendary","egg":"Cosmic","anim":"Slime","accent":"#ffe27a","bg":"#18132e","cam":[6.5,4.6,-10.5],"look":[0,2.0,0.4]}
// ==== MODEL START
// SATURN SNAIL v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A lavender snail: a long block foot on a darker skirt,
// a slope-tapered tail, a neck rising to a big block head with a darker crown cap, cheek blocks, purple freckles, a
// firm mouth line and glaring glowing pink ORB eyes in dark frames under heavy lids (Legendary: no cute eyes). Gold
// block antennae tipped with glowing gold block stars. Its shell is a little purple PLANET of crossed blocks (stepped
// corners) with gold + purple diamond whorls round a glowing pink core on each side, glowing star crosses over the
// top and a golden crown knob with a glowing star gem. Extra moving feature: a tilted SATURN RING of gold block
// segments with a glowing cyan band turns round the shell, carrying three moons.
const BOD = S(0xb98be0), BOD2 = S(0x9c6fcf), BOD3 = S(0x86589f), SHL = S(0x7b3fc4), SHL2 = S(0x5e2aa3);
const GOLD = S(0xffc845), GOLD2 = S(0xd9952a), MOON = S(0xc9c3dc), FRM = S(0x3a1f5a);
const DRK = P(0x1a0a2a), FRK = P(0x7a4aa0), STAR = G(0xffe27a), CORE = G(0xff6fb0), RINGG = G(0x9ff0ff), EYEG = G(0xff7af0);
const Q = Math.PI / 4;
// a glowing block star facing -Z (two crossed bars + a diamond)
const blockStar = (parent, p, s) => {
  put(parent, box(0.6 * s, 0.18 * s, 0.12), STAR, p);
  put(parent, box(0.18 * s, 0.6 * s, 0.12), STAR, p);
  put(parent, box(0.34 * s, 0.34 * s, 0.14), STAR, p, [0, 0, Q]);
};
// FOOT: a long soft slug body on a darker skirt, a slope-tapered tail
put(root, box(2.0, 0.26, 4.2), BOD2, [0, 0.13, 0.3]);
put(root, box(1.7, 0.7, 3.9), BOD, [0, 0.55, 0.25]);
put(root, box(1.15, 0.5, 0.8), BOD, [0, 0.3, 2.55]);
put(root, slope(0.9, 0.36, 0.7), BOD, [0, 0.25, 3.25], [0, Math.PI, 0]);
[-1, 1].forEach((sd) => [-0.6, 0.6, 1.8].forEach((z) => put(root, box(0.05, 0.1, 0.5), BOD3, [sd * 0.87, 0.6, z])));
// neck rising to the head, a paler throat
put(root, box(1.3, 1.35, 1.0), BOD, [0, 1.3, -1.6]);
put(root, box(0.8, 1.0, 0.06), MOON, [0, 1.2, -2.12]);
// SHELL: a purple planet of crossed blocks
const SC = [0, 2.1, 0.95];
put(root, box(2.8, 2.0, 2.0), SHL, SC);
put(root, box(2.0, 2.8, 2.0), SHL, SC);
put(root, box(2.0, 2.0, 2.8), SHL2, SC);
put(root, box(2.3, 2.3, 2.3), SHL, SC);
[-1, 1].forEach((sd) => {
  // gold + purple diamond whorls round a glowing core on each side
  [[1.4, GOLD], [1.05, SHL2], [0.7, GOLD], [0.4, CORE]].forEach(([s, mat], i) => put(root, box(0.06, s, s), mat, [sd * (1.42 + i * 0.03), SC[1], SC[2]], [Q, 0, 0]));
  put(root, box(0.04, 0.1, 0.1), P(0xffffff), [sd * 1.54, SC[1] + 0.1, SC[2] - 0.08]);
});
// glowing star crosses over the top of the shell
[[0.5, -0.5, 1], [-0.55, 0.3, 0.8], [0.35, 0.65, 0.7], [-0.3, -0.75, 0.7]].forEach(([x, z, s]) => {
  put(root, box(0.36 * s, 0.05, 0.1 * s), STAR, [x, SC[1] + 1.42, SC[2] + z]);
  put(root, box(0.1 * s, 0.05, 0.36 * s), STAR, [x, SC[1] + 1.42, SC[2] + z]);
});
// golden crown knob + a glowing star gem
put(root, box(0.65, 0.2, 0.65), GOLD, [0, SC[1] + 1.48, SC[2]]);
put(root, box(0.38, 0.3, 0.38), GOLD2, [0, SC[1] + 1.7, SC[2]]);
put(root, box(0.24, 0.24, 0.24), STAR, [0, SC[1] + 1.98, SC[2]], [Q, 0, Q]);
// HEAD (sways)
const head = joint('Head', [0, 1.9, -1.85], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.3 });
put(head, box(1.7, 1.5, 1.5), BOD, [0, 2.5, -2.1]);
put(head, box(1.5, 0.14, 1.3), BOD2, [0, 3.3, -2.05]); // crown cap
put(head, box(1.3, 0.12, 0.08), BOD3, [0, 3.28, -2.78]);
put(head, box(0.4, 0.05, 0.05), DRK, [0, 2.0, -2.88]); // firm mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.35, 0.55, 0.65), BOD2, [sd * 0.88, 2.15, -2.35]); // cheek blocks
  // glaring orb eyes: dark frame, glowing iris, pupil, heavy lid
  put(head, box(0.62, 0.56, 0.08), FRM, [sd * 0.42, 2.58, -2.87]);
  put(head, box(0.46, 0.42, 0.06), EYEG, [sd * 0.42, 2.57, -2.92]);
  put(head, box(0.16, 0.18, 0.05), DRK, [sd * 0.36, 2.54, -2.96]);
  put(head, box(0.06, 0.06, 0.04), G(0xffffff), [sd * 0.4, 2.62, -2.99]);
  put(head, box(0.74, 0.2, 0.26), FRM, [sd * 0.42, 2.86, -2.9], [0, 0, sd * 0.2]);
  [[0.15, 2.2], [0.27, 2.12], [0.62, 2.22]].forEach(([x, y]) => put(head, box(0.05, 0.05, 0.04), FRK, [sd * x, y, -2.87]));
});
// ANTENNAE (bob): stepped gold blocks with glowing block-star tips
[-1, 1].forEach((sd) => {
  const a = joint(sd < 0 ? 'AntennaN' : 'AntennaP', [sd * 0.3, 3.1, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.15, speed: 2.6, phase: sd });
  put(a, box(0.16, 0.55, 0.16), GOLD2, [sd * 0.36, 3.55, -2.15], [0, 0, -sd * 0.25]);
  put(a, box(0.13, 0.5, 0.13), GOLD2, [sd * 0.53, 3.98, -2.15], [0, 0, -sd * 0.4]);
  blockStar(a, [sd * 0.66, 4.35, -2.15], 0.85);
});
// THE SATURN RING: tilted (front edge up, behind the head), gold block segments + a glowing cyan band, three moons;
// spins in its plane
const TILT = 0.35, RC = [0, 2.15, 0.95];
const ring = joint('Ring', RC, { type: 'move', axis: [0, Math.cos(TILT), Math.sin(TILT)], amp: 0, speed: 0, spin: 0.9 });
const rg = new T.Group();
rg.rotation.x = TILT;
ring.add(rg);
const N = 18;
[[1.85, 0.3, 0.1, GOLD2], [2.15, 0.36, 0.08, RINGG], [2.45, 0.3, 0.12, GOLD]].forEach(([r, w, h, mat]) => {
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    put(rg, box((2 * Math.PI * r / N) * 1.08, h, w), mat, [Math.cos(a) * r, 0, Math.sin(a) * r], [0, -a - Math.PI / 2, 0]);
  }
});
[[0.9, 0.4, MOON], [3.0, 0.3, STAR], [5.0, 0.34, CORE]].forEach(([a, s, mat]) => {
  put(rg, box(s, s, s), mat, [Math.cos(a) * 2.15, s / 2 + 0.03, Math.sin(a) * 2.15], [0, a, 0]);
});
// ---- ITS OWN TRICKS
act('Ring Spin', 2.4, [
  { p: 'Ring', k: 'rot', ax: [0, Math.cos(0.35), Math.sin(0.35)], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.2, t1: 2.2 },
]);
act('Shell Peek', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'AntennaN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'AntennaP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 2.5, t0: 1.2, t1: 2.4 },
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 4, t0: 1.2, t1: 2.4 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: -0.3, c: 'wave', f: 4, t0: 1.2, t1: 2.4 },
]);
act('Stargaze', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.2 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0, t1: 2.2 },
  { p: 'Ring', k: 'rot', ax: [0, Math.cos(0.35), Math.sin(0.35)], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Orbit Wobble', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0.9, t1: 1.8 },
  { p: 'Ring', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 2.2, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
