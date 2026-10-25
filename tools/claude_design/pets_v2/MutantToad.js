// META {"name":"Mutant Toad","rarity":"Cosmic","egg":"Wasteland","anim":"Slime","accent":"#ffb01a","bg":"#120a10","cam":[11,7,-14],"look":[0,2.2,0.3]}
// ==== MODEL START
// MUTANT TOAD v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md). A squat, bloated wasteland horror: a stepped dome body of
// bruised-purple warty hide (lower body, upper dome, crown) over a pale olive belly, studded with wart blocks and
// GLOWING acid pustules, rusted iron plates riveted into its flesh with glowing seams, a ridge of bone spikes and two
// rusted exhaust stacks smoking on its back between swollen glowing toxic sacs. A huge wide block head with SIX
// glowing reptile eyes (two big ones on bulges under heavy lids), a gaping mouth of crooked fangs round a molten acid
// throat, a fat tongue lolling out and dripping, and a bloated glowing throat sac. Thick splayed legs on proud
// shoulder / haunch blocks with clawed webbed feet. Toxic barrels and sludge blobs circle it, and a ring of mutant
// spores spins over its back.
const HIDE = S(0x3a2048), HIDE2 = S(0x26142f), HIDE3 = S(0x4c2a5c), BELLY = S(0x6a6a2c), BELLY2 = S(0x4e4e20);
const RUST = S(0x7a3e18), RUST2 = S(0x52280e), IRON = S(0x3a3a40), BONE = S(0xbfb08a), CLAW = S(0x15101a);
const MOUTH = P(0x0a0408), TOOTH = P(0xd8cfa8), TONGUE = S(0x8a2a5a);
const GA = G(0xffb01a), GM = G(0xff2aa0), GY = G(0xfff07a);
const Q = Math.PI / 4;
// a glowing pustule: a raised hide base with a glowing block on it; up = which face it sits on ('y' or +-x)
const pustule = (parent, p, s, mat, side) => {
  if (!side) {
    put(parent, box(s * 1.5, 0.12, s * 1.5), HIDE3, [p[0], p[1] + 0.04, p[2]]);
    put(parent, box(s, s * 0.7, s), mat, [p[0], p[1] + 0.12 + s * 0.3, p[2]]);
  } else {
    put(parent, box(0.12, s * 1.5, s * 1.5), HIDE3, [p[0] + side * 0.04, p[1], p[2]]);
    put(parent, box(s * 0.7, s, s), mat, [p[0] + side * (0.12 + s * 0.3), p[1], p[2]]);
  }
};
// ---- BODY: a squat, bloated stepped dome
put(root, box(3.6, 1.8, 3.4), HIDE, [0, 1.9, 0.45]);
put(root, box(3.0, 0.8, 2.8), HIDE, [0, 3.1, 0.5]);
put(root, box(2.0, 0.4, 1.8), HIDE2, [0, 3.65, 0.5]);
put(root, box(3.0, 0.3, 2.8), BELLY, [0, 0.95, 0.45]);
put(root, box(2.6, 0.9, 0.1), BELLY, [0, 1.55, -1.3]);
// warts + glowing acid pustules
[[-1.2, 3.5, 1.5, 0], [1.25, 3.5, 1.6, 1], [-0.4, 3.85, 1.2, 0], [0.6, 3.85, -0.1, 1], [-1.3, 3.5, -0.4, 1], [1.3, 3.5, -0.35, 0]].forEach(([x, y, z, m]) => pustule(root, [x, y, z], 0.24, m ? GA : GM));
[[-0.6, 3.5, 1.85], [0.5, 3.5, 1.8], [1.35, 3.5, 0.65], [-1.35, 3.5, 0.6], [0.2, 3.85, 1.1], [-0.5, 3.85, -0.2]].forEach(([x, y, z], i) => put(root, box(0.3, 0.16, 0.3), i % 2 ? HIDE3 : HIDE2, [x, y + 0.05, z]));
[-1, 1].forEach((sd) => {
  pustule(root, [sd * 1.8, 2.2, 1.4], 0.26, GM, sd);
  pustule(root, [sd * 1.8, 1.6, 0.6], 0.2, GA, sd);
  [[2.5, 0.2], [2.0, 1.9], [1.4, 1.5]].forEach(([y, z], i) => put(root, box(0.14, 0.26, 0.26), i % 2 ? HIDE3 : HIDE2, [sd * 1.82, y, z]));
});
// rusted iron plates riveted into its flesh, glowing seams
[[-1, 0.85, 0.2], [1, 0.95, 1.35]].forEach(([sd, x, z]) => {
  put(root, box(1.0, 0.14, 0.9), RUST, [sd * x, 3.53, z], [0, sd * 0.3, 0]);
  [[-0.35, -0.3], [0.35, -0.3], [-0.35, 0.3], [0.35, 0.3]].forEach(([a, b]) => {
    const c = Math.cos(sd * 0.3), s = Math.sin(sd * 0.3);
    put(root, box(0.1, 0.08, 0.1), IRON, [sd * x + a * c + b * s, 3.63, z - a * s + b * c]);
  });
  put(root, box(0.06, 0.05, 0.9), GA, [sd * x - sd * 0.58, 3.53, z], [0, sd * 0.3, 0]);
});
// spine ridge of bone spikes
[[-0.6, 0.7], [0.0, 0.85], [0.6, 0.8], [1.2, 0.65]].forEach(([z, l]) => put(root, box(0.22, l, 0.22), BONE, [0, 3.85 + l * 0.42, z + l * 0.15], [0.35, 0, 0]));
put(root, box(0.2, 0.5, 0.2), BONE, [0, 3.5, 1.95], [0.6, 0, 0]);
// two rusted exhaust stacks + swollen toxic sacs
const STACK = [];
[-1, 1].forEach((sd) => {
  put(root, box(0.5, 1.3, 0.5), RUST, [sd * 0.85, 4.0, 0.9], [0, 0, -sd * 0.25]);
  put(root, box(0.62, 0.14, 0.62), RUST2, [sd * 0.78, 3.65, 0.9], [0, 0, -sd * 0.25]);
  put(root, box(0.6, 0.12, 0.6), RUST2, [sd * 0.93, 4.25, 0.9], [0, 0, -sd * 0.25]);
  put(root, box(0.56, 0.1, 0.56), GA, [sd * 1.01, 4.64, 0.9], [0, 0, -sd * 0.25]);
  STACK.push([sd * 1.02, 4.75, 0.9]);
  put(root, box(0.95, 0.85, 0.95), HIDE3, [sd * 1.55, 3.05, -0.25]);
  put(root, box(0.62, 0.6, 0.62), GM, [sd * 1.82, 3.12, -0.25]);
});
// ---- HEAD: wide and flat, six glowing eyes, a gaping mouth, upper fangs
put(root, box(3.6, 1.2, 1.4), HIDE, [0, 2.6, -1.65]);
put(root, box(3.2, 0.26, 0.4), HIDE2, [0, 3.28, -2.1]);
put(root, box(3.0, 0.42, 1.0), MOUTH, [0, 1.78, -1.75]); // the gape
put(root, box(1.6, 0.2, 0.5), GA, [0, 1.7, -2.0]); // molten acid throat
put(root, box(0.8, 0.14, 0.2), GY, [0, 1.72, -2.22]);
for (let i = 0; i <= 10; i++) {
  const x = -1.45 + i * 0.29;
  put(root, box(0.09, i % 3 === 0 ? 0.42 : 0.26, 0.09), TOOTH, [x, i % 3 === 0 ? 1.82 : 1.89, -2.3 + (i % 2) * 0.05], [0, 0, (i % 2 ? 0.15 : -0.1)]);
}
[-1, 1].forEach((sd) => {
  // eye bulges with the big reptile eyes: dark frame, glowing iris, slit pupil, heavy lid
  put(root, box(0.95, 0.8, 0.85), HIDE3, [sd * 1.15, 3.45, -1.85]);
  put(root, box(0.66, 0.54, 0.06), MOUTH, [sd * 1.15, 3.48, -2.29]);
  put(root, box(0.54, 0.44, 0.06), GA, [sd * 1.15, 3.47, -2.32]);
  put(root, box(0.1, 0.4, 0.05), MOUTH, [sd * 1.1, 3.47, -2.36]);
  put(root, box(1.0, 0.22, 0.32), HIDE2, [sd * 1.15, 3.78, -2.2], [0, 0, sd * 0.25]);
  // small magenta eyes on the face and on the sides of the head
  put(root, box(0.36, 0.24, 0.06), MOUTH, [sd * 0.45, 2.98, -2.37]);
  put(root, box(0.28, 0.16, 0.05), GM, [sd * 0.45, 2.97, -2.4]);
  put(root, box(0.05, 0.14, 0.04), MOUTH, [sd * 0.43, 2.97, -2.43]);
  put(root, box(0.36, 0.14, 0.06), HIDE2, [sd * 0.45, 3.14, -2.38], [0, 0, sd * 0.3]);
  put(root, box(0.06, 0.24, 0.36), MOUTH, [sd * 1.82, 2.72, -2.0]);
  put(root, box(0.05, 0.16, 0.28), GM, [sd * 1.845, 2.71, -2.0]);
  put(root, box(0.06, 0.12, 0.38), HIDE2, [sd * 1.84, 2.88, -2.0], [-sd * 0.3, 0, 0]);
  [[0.75, 2.55], [1.05, 2.8], [1.4, 2.45], [0.95, 2.3]].forEach(([x, y], k) => put(root, box(0.18 + (k % 2) * 0.06, 0.18, 0.08), HIDE3, [sd * x, y, -2.37])); // face warts
  put(root, box(0.16, 0.07, 0.06), MOUTH, [sd * 0.25, 2.62, -2.37], [0, 0, sd * 0.4]); // nostrils
});
// ---- JAW (gapes): wide lower jaw, crooked lower fangs, a bloated glowing throat sac, the tongue
const jaw = joint('Jaw', [0, 1.85, -0.8], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(jaw, box(3.4, 0.45, 1.5), HIDE, [0, 1.35, -1.65]);
put(jaw, box(3.0, 0.24, 1.3), BELLY2, [0, 1.08, -1.6]);
for (let i = 0; i <= 8; i++) put(jaw, box(0.09, i % 2 ? 0.24 : 0.34, 0.09), TOOTH, [-1.2 + i * 0.3, 1.66, -2.3], [0, 0, i % 2 ? 0.12 : -0.15]);
put(jaw, box(1.5, 0.8, 1.0), HIDE3, [0, 0.72, -1.5]); // throat sac
put(jaw, box(1.1, 0.6, 0.1), GM, [0, 0.72, -2.02]);
put(jaw, box(1.2, 0.08, 0.8), HIDE2, [0, 0.98, -1.5]);
put(jaw, box(0.62, 0.2, 0.9), TONGUE, [0, 1.65, -2.45]);
put(jaw, box(0.52, 0.2, 0.5), TONGUE, [0.12, 1.48, -2.95], [0.5, 0, 0]);
put(jaw, box(0.46, 0.5, 0.26), TONGUE, [0.22, 1.12, -3.15]);
put(jaw, box(0.26, 0.2, 0.26), GA, [0.22, 0.8, -3.15]); // acid drop on the tip
// ---- LEGS: front legs splayed wide with clawed webbed hands; huge back haunches (proud of the body)
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 2.1, 2.25, -0.75], { type: 'leg', phase: sd });
  put(F, box(0.8, 0.8, 0.8), HIDE, [sd * 2.1, 1.85, -0.75]); // shoulder
  put(F, box(0.5, 0.95, 0.5), HIDE3, [sd * 2.55, 1.35, -1.0], [0, 0, sd * 0.35]);
  put(F, box(0.45, 0.85, 0.45), HIDE3, [sd * 2.7, 0.6, -1.25]);
  put(F, box(1.1, 0.16, 1.0), HIDE2, [sd * 2.7, 0.08, -1.55]); // webbed hand
  [-0.35, 0, 0.35].forEach((c) => {
    put(F, box(0.2, 0.18, 0.2), HIDE3, [sd * 2.7 + c, 0.12, -2.0]);
    put(F, slope(0.13, 0.14, 0.38), CLAW, [sd * 2.7 + c, 0.08, -2.3]);
  });
  pustule(F, [sd * 2.5, 1.85, -0.75], 0.16, GA, sd);
  put(F, box(0.16, 0.6, 0.16), BONE, [sd * 2.6, 2.2, -0.75], [0, 0, -sd * 0.7]); // elbow spike
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 2.2, 2.65, 1.35], { type: 'leg', phase: -sd });
  put(B, box(1.0, 1.6, 1.6), HIDE, [sd * 2.2, 1.85, 1.35]); // haunch
  put(B, box(0.9, 0.12, 1.4), HIDE2, [sd * 2.2, 2.69, 1.35]);
  put(B, box(0.62, 0.5, 1.4), HIDE3, [sd * 2.55, 0.33, 0.7], [0, -sd * 0.3, 0]); // folded shin
  put(B, box(0.85, 0.16, 1.0), HIDE2, [sd * 2.8, 0.08, -0.1], [0, -sd * 0.3, 0]); // long webbed foot
  [-0.45, -0.15, 0.15, 0.45].forEach((c) => {
    const a = -sd * 0.3;
    put(B, slope(0.13, 0.14, 0.4), CLAW, [sd * 2.8 + c * Math.cos(a) - 0.65 * Math.sin(a), 0.08, -0.1 - 0.65 * Math.cos(a) - c * Math.sin(a)], [0, a, 0]);
  });
  pustule(B, [sd * 2.7, 2.1, 1.1], 0.22, GM, sd);
  pustule(B, [sd * 2.7, 1.5, 1.75], 0.18, GA, sd);
});
// ---- TOXIC JUNK (orbits): rusted barrels with glowing bands + sludge blobs
const OC = [0, 2.6, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: 0.7 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.4, R = 4.1;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.7 : -0.2), OC[2] + Math.sin(a) * R];
  if (k % 2 === 0) {
    put(orbit, box(0.75, 0.95, 0.75), k % 4 ? RUST2 : RUST, p, [0.3, a, 0.4]);
    put(orbit, box(0.8, 0.12, 0.8), GA, p, [0.3, a, 0.4]);
    put(orbit, box(0.4, 0.14, 0.4), GM, [p[0], p[1] + 0.5, p[2]], [0.3, a, 0.4]);
  } else {
    put(orbit, box(0.62, 0.5, 0.6), GM, p, [0, a, 0]);
    put(orbit, box(0.24, 0.24, 0.24), GY, [p[0], p[1] + 0.3, p[2]], [Q, a, Q]);
    put(orbit, box(0.13, 0.45, 0.13), GM, [p[0], p[1] - 0.45, p[2]]);
  }
}
// ---- SPORE RING (spins) over its back
const SC = [0, 5.3, 0.5];
const halo = joint('Halo', SC, { type: 'move', axis: [0, 1, 0], spin: -1.2 });
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  put(halo, box(0.66, 0.08, 0.08), GA, [Math.cos(a) * 1.4, SC[1], SC[2] + Math.sin(a) * 1.4], [0, -a - Math.PI / 2, 0]);
}
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  const p = [Math.cos(a) * 1.4, SC[1] + (k % 2) * 0.25, SC[2] + Math.sin(a) * 1.4];
  put(halo, box(0.38, 0.38, 0.38), k % 2 ? GM : GA, p, [Q, 0, Q]);
  put(halo, box(0.06, 0.75, 0.06), GY, p, [0.5, 0, 0.5]);
  put(halo, box(0.75, 0.06, 0.06), GY, p, [0, 0.5, 0.5]);
  put(halo, box(0.06, 0.06, 0.75), GY, p, [0.5, 0.5, 0]);
}
// ---- VFX
fx('Jaw', [0.22, 0.7, -3.15], 'drip', { color: 0xffb01a, color2: 0xff6a00, rate: 6, light: 5 });
fx('body', STACK[0], 'smoke', { color: 0x5a4a3a, color2: 0x1e1814, rate: 5 });
fx('body', STACK[1], 'smoke', { color: 0x5a3a5a, color2: 0x1e1420, rate: 5 });
fx('body', [0, 3.0, 0.4], 'bubbles', { onPart: true, color: 0xff2aa0, color2: 0xffb01a, rate: 8 });
fx('body', [0, 2.2, 0.4], 'aura', { onPart: true, color: 0xffa01a, color2: 0x5a0a3a, rate: 4 });
// ---- ITS OWN TRICKS
act('Toxic Croak', 2.2, [
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.4, t1: 1.9 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.2 },
]);
act('Belly Slam', 2.0, [
  { p: 'body', k: 'lift', a: 2.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 11, t0: 1.2, t1: 2.0 },
  { p: 'Orbit', k: 'lift', a: -0.8, c: 'bump', t0: 1.1, t1: 2.0 },
]);
act('Acid Spit', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.55, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.6, t1: 1.2 },
]);
act('Mutate Frenzy', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 5, t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
