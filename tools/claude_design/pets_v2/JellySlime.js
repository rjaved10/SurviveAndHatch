// META {"name":"Jelly Slime","rarity":"Mythic","egg":"Candy","anim":"Slime","accent":"#b6ff1f","bg":"#120a1a","cam":[8,6,-13],"look":[0,2.6,0]}
// ==== MODEL START
// JELLY SLIME v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A gelatin devourer: a stepped dome of dark grape
// jelly that is mostly MOUTH - a wide gaping maw lined with jagged rock-candy slope fangs, a sour-lime glowing throat
// + tongue and lime goo drooling from the lip of its block jaw. Its back is armoured in cracked black-cherry
// hard-candy plates leaking sour light, twisted licorice spikes burst through them, half-swallowed jawbreakers are
// stuck in its jelly and jelly drips sag off its rim. Three eye-stalks rise from the top, each ending in a glaring
// sour-lime eye under a heavy lid, and four spiked jawbreakers orbit it like flails.
const JEL = S(0x4c1a72), JEL2 = S(0x34104f), JEL3 = S(0x6b2a98), SHELL = S(0x5a0c26), SHELL2 = S(0x3a0718);
const LIC = S(0x1c1222), LIC2 = S(0x2e1b33), SUGAR = S(0xe7d6ee), SUGAR2 = S(0xc8a9d8), BALL = S(0x8a1260), BALL2 = S(0x2a6a18);
const DARK = P(0x070409);
const SOUR = G(0xb6ff1f), SOUR2 = G(0xeaffa0), PINK = G(0xff3ad0);
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const zig = (parent, pts, w) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], w, w, SOUR); };
// ---- BODY: the upper dome (stepped), the jelly skirt at the back joining it to the jaw
put(root, box(4.2, 1.3, 3.9), JEL, [0, 2.95, 0.45]);
put(root, box(3.6, 0.9, 3.3), JEL, [0, 4.0, 0.6]);
put(root, box(2.6, 0.6, 2.4), JEL3, [0, 4.7, 0.7]);
put(root, box(3.9, 1.2, 2.0), JEL3, [0, 1.85, 1.3]); // skirt
put(root, box(3.5, 1.0, 1.9), DARK, [0, 1.85, -0.5]); // the open maw
[-1, 1].forEach((sd) => put(root, box(0.45, 1.1, 2.0), JEL3, [sd * 1.95, 1.85, -0.45])); // cheek walls closing the maw's sides
put(root, box(1.8, 0.8, 0.15), SOUR, [0, 1.85, 0.32]); // the burning sour throat
put(root, box(0.8, 0.4, 0.1), SOUR2, [0, 1.85, 0.22]);
put(root, box(4.3, 0.4, 0.55), JEL2, [0, 2.35, -1.35]); // upper lip
// upper fangs: rock-candy slopes hanging from the lip, a big pair at the corners
for (let k = -4; k <= 4; k++) {
  const big = Math.abs(k) === 3;
  put(root, slope(big ? 0.3 : 0.22, 0.24, big ? 0.95 : 0.55 + (k % 2 ? 0.12 : 0)), k % 2 ? SUGAR2 : SUGAR, [k * 0.45, big ? 1.8 : 1.95 - (k % 2 ? 0.06 : 0), -1.45], [-Math.PI / 2, 0, 0]);
}
// candy chunks half-swallowed in the jelly
[[2.1, 3.0, 0.2, BALL], [-2.1, 3.1, 0.9, BALL2], [1.8, 4.0, 1.2, BALL2], [-1.75, 3.9, 0.0, BALL]].forEach(([x, y, z, m]) => {
  put(root, box(0.6, 0.6, 0.6), m, [x, y, z], [0.3, 0.4, 0]);
  put(root, box(0.66, 0.14, 0.66), SUGAR2, [x, y, z], [0.3, 0.4, 0]);
});
// jelly drips sagging off the rim
[[-2.0, -0.3], [-2.0, 1.4], [2.0, 0.9], [2.0, -0.6], [-1.0, 2.35], [1.1, 2.35]].forEach(([x, z], i) => {
  const L = 0.4 + (i % 3) * 0.15;
  put(root, box(0.4, L, 0.4), i % 2 ? JEL : JEL3, [x, 2.3 - L / 2 + 0.05, z]);
  put(root, box(0.28, 0.28, 0.28), JEL3, [x, 2.3 - L - 0.05, z]);
});
// HARD-CANDY ARMOUR: cracked black-cherry plates over the back, leaking sour light, licorice spikes through them
[[0, 5.05, 0.6, 1.6, 0], [1.25, 4.5, 0.3, 1.1, -0.4], [-1.25, 4.5, 0.3, 1.1, 0.4], [1.25, 4.5, 1.6, 1.1, -0.4], [-1.25, 4.5, 1.6, 1.1, 0.4], [0, 4.4, 2.2, 1.4, 0]].forEach(([x, y, z, s, rz], i) => {
  put(root, box(s, 0.24, s * 0.8), i % 2 ? SHELL : SHELL2, [x, y, z], [z > 2 ? 0.5 : 0, 0, rz]);
  put(root, box(s * 0.7, 0.06, 0.08), SOUR, [x, y + 0.13, z], [z > 2 ? 0.5 : 0, 0.5, rz]);
  // twisted licorice spike bursting through: a tall diamond block + a slope point
  const h = 1.1 - i * 0.08;
  put(root, box(0.36, h, 0.36), i % 2 ? LIC : LIC2, [x * 1.15, y + h / 2, z + (z > 2 ? 0.25 : 0)], [z > 2 ? 0.5 : 0, Math.PI / 4, rz * 1.4]);
  put(root, box(0.42, 0.1, 0.42), SOUR, [x * 1.1, y + 0.22, z], [0, Math.PI / 4, rz]);
});
// glowing sour cracks down the flanks + jelly horns sweeping back over the brow
[-1, 1].forEach((sd) => {
  zig(root, [[sd * 2.12, 3.45, -1.2], [sd * 2.12, 3.05, -0.5], [sd * 2.12, 3.3, 0.3], [sd * 2.12, 2.75, 1.0], [sd * 2.12, 3.1, 1.8]], 0.08);
  put(root, box(0.5, 0.5, 1.2), LIC, [sd * 1.5, 4.55, -0.6], [0.5, 0, -sd * 0.3]);
  put(root, slope(0.4, 0.4, 0.9), LIC, [sd * 1.75, 4.95, 0.3], [-0.5, Math.PI, -sd * 0.3]);
  put(root, box(0.16, 0.16, 0.16), SOUR, [sd * 1.85, 5.05, 0.75]);
  put(root, box(1.6, 0.3, 0.45), LIC2, [sd * 0.95, 3.75, -1.25], [0, 0, sd * 0.3]); // brow plates scowling to the middle
});
zig(root, [[0, 3.6, -1.32], [0.15, 3.2, -1.42], [-0.12, 2.85, -1.42], [0.08, 2.6, -1.62]], 0.1); // a jagged sour scar down the brow
// ---- JAW: a fat jelly lower jaw, jagged lower fangs, a glowing tongue, drooling lime goo
const jaw = joint('Jaw', [0, 1.1, 0.9], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
put(jaw, box(4.4, 1.0, 4.1), JEL2, [0, 0.6, 0.05]);
put(jaw, box(4.0, 0.24, 3.7), JEL, [0, 1.2, 0.0]);
put(jaw, box(1.5, 0.22, 1.8), SOUR, [0, 1.38, -0.5]); // glowing tongue
for (let k = -4; k <= 4; k++) {
  if (k === 0) continue;
  put(jaw, slope(0.2, 0.2, k % 2 ? 0.4 : 0.55), k % 2 ? SUGAR : SUGAR2, [k * 0.45, 1.5, -1.75], [Math.PI / 2, 0, 0]);
}
[[-0.9, 0.7], [0.55, 0.5], [1.4, 0.4]].forEach(([x, l]) => { // lime goo drooling over the lip
  put(jaw, box(0.18, l, 0.18), SOUR, [x, 1.2 - l / 2, -2.12]);
  put(jaw, box(0.26, 0.26, 0.26), SOUR, [x, 1.2 - l, -2.12]);
});
put(jaw, box(2.0, 0.3, 0.1), SHELL2, [0, 0.45, -2.06]); // candy chin plate
// ---- EYE STALKS: three, each ending in a glaring sour eye under a heavy lid
[['EyeN', -1.0, 4.25, -0.25, [-1.7, 5.55, -0.9], 0], ['EyeM', 0, 4.55, -0.3, [0, 6.15, -0.9], 1.3], ['EyeP', 1.0, 4.25, -0.25, [1.7, 5.55, -0.9], 2.6]].forEach(([name, x, y, z, tip, ph]) => {
  const E = joint(name, [x, y, z], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4, phase: ph });
  const mid = [(x + tip[0]) / 2 + x * 0.1, (y + tip[1]) / 2, (z + tip[2]) / 2 + 0.1];
  bar(E, [x, y - 0.3, z], mid, 0.5, 0.5, JEL3);
  bar(E, mid, [tip[0], tip[1] - 0.3, tip[2]], 0.4, 0.4, JEL3);
  put(E, box(0.62, 0.16, 0.62), LIC, [x, y + 0.05, z]);
  put(E, box(1.05, 0.95, 0.9), JEL2, tip);
  put(E, box(0.85, 0.5, 0.06), P(0x0b0710), [tip[0], tip[1] - 0.08, tip[2] - 0.46]);
  put(E, box(0.75, 0.26, 0.06), SOUR, [tip[0], tip[1] - 0.12, tip[2] - 0.49], [0, 0, x * 0.15]);
  put(E, box(0.1, 0.26, 0.05), DARK, [tip[0] - x * 0.06, tip[1] - 0.12, tip[2] - 0.53]);
  put(E, box(0.2, 0.08, 0.04), SOUR2, [tip[0] + x * 0.15, tip[1] - 0.14, tip[2] - 0.53]);
  put(E, box(1.15, 0.4, 0.55), SHELL2, [tip[0], tip[1] + 0.18, tip[2] - 0.33], [0.25, 0, x * 0.2]); // heavy lid
  [-1, 1].forEach((s) => put(E, slope(0.16, 0.16, 0.5), LIC, [tip[0] + s * 0.32, tip[1] + 0.7, tip[2] + 0.1], [Math.PI / 2, 0, -s * 0.4]));
});
// ---- ORBIT: four spiked jawbreakers swinging round it like flails
const OC = [0, 2.5, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
let orbP;
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
  const p = [Math.cos(a) * 3.6, OC[1] + (k % 2 ? 0.55 : -0.2), OC[2] + Math.sin(a) * 3.6];
  if (!orbP) orbP = p;
  put(orbit, box(0.8, 0.8, 0.8), k % 2 ? BALL : BALL2, p, [0, a, 0]);
  put(orbit, box(0.86, 0.16, 0.86), k % 2 ? SOUR : PINK, p, [0, a, 0]);
  put(orbit, box(0.16, 0.86, 0.86), SUGAR, p, [0, a, 0]);
  [[0, Math.PI / 2], [0, -Math.PI / 2], [0, 0], [0, Math.PI]].forEach(([rx, ry]) => {
    const d = [Math.cos(a) * 0, 0, 0];
    put(orbit, slope(0.2, 0.2, 0.4), LIC, [p[0] - Math.sin(ry + a) * 0.6 + d[0], p[1], p[2] - Math.cos(ry + a) * 0.6], [0, ry + a, 0]);
  });
  put(orbit, slope(0.2, 0.2, 0.4), LIC, [p[0], p[1] + 0.6, p[2]], [Math.PI / 2, a, 0]);
  put(orbit, slope(0.2, 0.2, 0.4), LIC, [p[0], p[1] - 0.6, p[2]], [-Math.PI / 2, a, 0]);
}
// ---- VFX
fx('Jaw', [0, 0.9, -2.15], 'drip', { rate: 6, color: 0xb6ff1f, color2: 0x4aa010, light: 5 });
fx('body', [0, 2.8, 0.3], 'bubbles', { onPart: true, rate: 7, color: 0xd8ff7a, color2: 0xb46bff });
fx('body', [0, 2.4, 0.3], 'aura', { onPart: true, rate: 4, color: 0x9a3aff, color2: 0x2a0a3a });
fx('Orbit', orbP, 'glitter', { rate: 10, color: 0xff3ad0, color2: 0xb6ff1f, light: 4 });
// ---- ITS OWN TRICKS
act('Devour', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.2, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.95, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 1.4, t1: 2.2 },
  { p: 'EyeM', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 1.2 },
]);
act('Sour Slam', 2.0, [
  { p: 'body', k: 'lift', a: 2.2, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 10, t0: 1.0, t1: 2.0 },
  { p: 'EyeN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 6, t0: 1.0, t1: 2.0 },
  { p: 'EyeP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 6, t0: 1.0, t1: 2.0 },
  { p: 'Orbit', k: 'lift', a: -0.8, c: 'bump', t0: 0.9, t1: 1.7 },
]);
act('Wobble Rage', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 5, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'wave', f: 3.5, t0: 0, t1: 1.8 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'EyeN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'EyeM', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'EyeP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
]);
act('Jawbreaker Storm', 2.4, [
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.0 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.3 },
]);
// ==== MODEL END
