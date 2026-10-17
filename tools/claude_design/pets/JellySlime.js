// META {"name":"Jelly Slime","rarity":"Mythic","egg":"Candy","anim":"Slime","accent":"#b6ff1f","bg":"#120a1a","cam":[0,3.6,16],"look":[0,2.6,0]}
// ==== MODEL START
// JELLY SLIME (MYTHIC, menacing): a gelatin devourer. A huge wobbling dome of dark grape jelly that is mostly
// MOUTH: a wide gaping maw lined with jagged rock-candy fangs, a sour-lime glowing throat and lime goo drooling
// from its lips. Its back is armoured in cracked black-cherry hard-candy plates leaking sour light, twisted
// licorice spikes burst through them, half-swallowed candy chunks are stuck in its jelly, and jelly drips sag off
// its rim. Three eye-stalks rise from the top, each ending in a glaring sour-lime orb eye under a heavy lid, and
// four spiked jawbreakers orbit it like flails.
const JEL = S(0x4c1a72), JEL2 = S(0x34104f), JEL3 = S(0x6b2a98), SHELL = S(0x5a0c26), SHELL2 = S(0x3a0718);
const LIC = S(0x1c1222), LIC2 = S(0x2e1b33), SUGAR = S(0xe7d6ee), SUGAR2 = S(0xc8a9d8), BALL = S(0x8a1260), BALL2 = S(0x2a6a18);
const DARK = P(0x070409);
const SOUR = G(0xb6ff1f), SOUR2 = G(0xeaffa0), PINK = G(0xff3ad0);
// a glowing crack running over an ellipsoid surface (centre c, radii r) through directions ds
const crack = (parent, c, r, ds, w) => {
  const pts = ds.map((d) => { const u = V(...d).normalize(); return [c[0] + u.x * (r[0] + 0.02), c[1] + u.y * (r[1] + 0.02), c[2] + u.z * (r[2] + 0.02)]; });
  chain(parent, pts, w || 0.07, w || 0.07, SOUR, 4);
};
// a point on an ellipsoid surface in direction d
const onE = (c, r, d, out) => { const u = V(...d).normalize(); const o = out || 0; return [c[0] + u.x * (r[0] + o), c[1] + u.y * (r[1] + o), c[2] + u.z * (r[2] + o)]; };

// ---- BODY: the upper dome (front tipped up so the maw gapes)
const DC = [0, 3.3, 0.45], DR = [2.25, 1.7, 2.05];
put(root, blob(DR[0], DR[1], DR[2], 2), JEL, DC, [0.3, 0, 0]);
put(root, blob(1.9, 0.75, 1.6, 1), JEL3, [0, 1.85, 0.75]); // the jelly skirt joining dome + jaw at the back
// the open maw: dark cavity, glowing sour throat + tongue
put(root, blob(1.75, 0.8, 1.4, 1), DARK, [0, 2.0, -0.5]);
put(root, blob(2.05, 0.38, 1.4, 1), JEL2, [0, 2.75, -0.85]); // the upper lip
put(root, blob(0.85, 0.48, 0.3, 1), SOUR, [0, 2.0, -1.72]); // the burning sour throat
put(root, blob(0.42, 0.25, 0.2, 1), SOUR2, [0, 2.0, -1.9]);
put(root, blob(0.8, 0.18, 0.95, 1), SOUR, [0, 1.55, -1.3], [-0.15, 0, 0]); // glowing tongue
// upper fangs: jagged rock-candy shards hanging from the lip, a big pair at the corners
for (let k = -4; k <= 4; k++) {
  const a = k * 0.3, x = Math.sin(a) * 1.85, z = -Math.cos(a) * 1.25 - 0.8;
  const big = Math.abs(k) === 3;
  spike(root, [x, 2.5, z], [x * 0.05, -1, -0.12], big ? 1.05 : 0.62 + (k % 2 ? 0.14 : 0), big ? 0.2 : 0.14, k % 2 ? SUGAR2 : SUGAR, 4);
}
// candy chunks half-swallowed in the jelly (jawbreakers, a candy wedge)
[[[0.95, 0.15, 0.25], 0.3, BALL], [[-0.9, 0.35, 0.35], 0.26, BALL2], [[0.55, 0.3, 0.85], 0.22, BALL2], [[-0.6, -0.05, 0.85], 0.28, BALL]].forEach(([d, r, m]) => {
  const p = onE(DC, DR, d, -r * 0.3);
  put(root, ball(r, 1), m, p);
  put(root, new T.TorusGeometry(r * 0.95, r * 0.18, 4, 10), SUGAR2, p, [d[0], d[1], 0.3]);
});
// jelly drips sagging off the rim
[[-1.95, 0.2], [-1.7, 0.95], [1.75, 0.6], [2.0, -0.1], [-0.9, 1.75], [1.05, 1.7], [0.1, 2.0]].forEach(([x, z], i) => {
  const y = 1.6 + (i % 3) * 0.05;
  put(root, blob(0.3, 0.55, 0.3, 1), i % 2 ? JEL : JEL3, [x, y - 0.25, z]);
  put(root, ball(0.22, 1), JEL3, [x * 1.02, y - 0.75, z * 1.02]);
});
// HARD-CANDY ARMOUR: cracked black-cherry plates over the back, leaking sour light, licorice spikes through them
const plates = [[[0, 1, 0.15], 1.05], [[0.55, 0.7, 0.55], 0.85], [[-0.55, 0.7, 0.55], 0.85], [[0.75, 0.55, -0.2], 0.75], [[-0.75, 0.55, -0.2], 0.75], [[0, 0.55, 0.95], 0.85]];
plates.forEach(([d, s], i) => {
  const u = V(...d).normalize();
  const p = onE(DC, DR, d, -0.12);
  const m = put(root, blob(s, 0.24, s * 0.9, 0), i % 2 ? SHELL : SHELL2, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), u);
  crack(root, DC, DR, [[d[0] - 0.25, d[1], d[2] - 0.2], [d[0] + 0.05, d[1] + 0.05, d[2]], [d[0] + 0.2, d[1], d[2] + 0.25]], 0.06);
  // twisted licorice spike bursting through each plate
  spike(root, onE(DC, DR, d, 0.05), [u.x, u.y + 0.3, u.z], 1.0 - i * 0.05, 0.24, i % 2 ? LIC : LIC2, 5);
  put(root, new T.TorusGeometry(0.2, 0.06, 4, 8), SOUR, onE(DC, DR, d, 0.3), [Math.PI / 2 + u.z, 0, -u.x]);
});
// glowing sour cracks down the flanks
[-1, 1].forEach((sd) => {
  crack(root, DC, DR, [[sd, 0.1, -0.6], [sd, 0.3, -0.2], [sd, 0.15, 0.2], [sd, 0.4, 0.6]], 0.07);
  crack(root, DC, DR, [[sd, 0.3, -0.2], [sd * 0.8, 0.6, -0.35]], 0.05);
  // jelly horns sweeping back over the brow
  spike(root, onE(DC, DR, [sd * 0.65, 0.6, -0.55], -0.1), [sd * 0.6, 0.8, 0.5], 1.2, 0.28, LIC, 5);
  spike(root, onE(DC, DR, [sd * 0.65, 0.6, -0.55], 0.6), [sd * 0.6, 0.8, 0.5], 0.35, 0.08, SOUR, 4);
});
// brow ridge over the maw: a jagged row of hard-candy plates scowling down to the middle
[-1, 1].forEach((sd) => spike(root, onE(DC, DR, [sd * 0.3, 0.75, -0.75], -0.1), [sd * 0.25, 1, -0.9], 0.9, 0.2, LIC2, 5)); // brow horns
crack(root, DC, DR, [[0, 1, -0.45], [0.1, 0.8, -1], [-0.1, 0.55, -1], [0.06, 0.32, -1]], 0.08); // a jagged sour scar down the brow

// ---- JAW: the lower jaw (a fat jelly lip), jagged lower fangs, drooling lime goo
const jaw = joint('Jaw', [0, 1.1, 0.9], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.6 });
put(jaw, blob(2.35, 0.78, 2.2, 2), JEL2, [0, 0.78, 0.0]);
put(jaw, blob(2.05, 0.2, 1.9, 1), JEL, [0, 1.3, -0.05]);
for (let k = -4; k <= 4; k++) {
  const a = k * 0.3 + 0.15, x = Math.sin(a) * 1.85, z = -Math.cos(a) * 1.85 + 0.05;
  if (Math.abs(x) > 1.95) continue;
  spike(jaw, [x, 1.25, z], [x * 0.05, 1, -0.1], k % 2 ? 0.42 : 0.55, 0.11, k % 2 ? SUGAR : SUGAR2, 4);
}
[[-0.9, -1.75, 0.9], [0.55, -1.85, 0.7], [1.3, -1.45, 0.55]].forEach(([x, z, l]) => { // lime goo drooling over the lip
  limb(jaw, [x, 1.32, z], [x * 1.02, 1.32 - l, z - 0.22], 0.12, 0.07, SOUR, 5);
  put(jaw, ball(0.15, 1), SOUR, [x * 1.02, 1.32 - l, z - 0.22]);
});
put(jaw, box(1.6, 0.08, 0.3), SHELL2, [0, 0.55, -2.1], [0.3, 0, 0]); // candy chin plate

// ---- EYE STALKS: three, each ending in a glaring sour orb eye under a heavy lid
const stalks = [['EyeN', -1.0, 4.25, -0.25, [-1.7, 5.25, -1.0], 0], ['EyeM', 0, 4.55, -0.3, [0, 5.85, -1.0], 1.3], ['EyeP', 1.0, 4.25, -0.25, [1.7, 5.25, -1.0], 2.6]];
const eyeAt = {};
stalks.forEach(([name, x, y, z, tip, ph]) => {
  const E = joint(name, [x, y, z], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.4, phase: ph });
  const pts = curvePts([[x, y - 0.3, z], [x * 1.2, y + 0.45, z - 0.15], [tip[0], tip[1] - 0.3, tip[2] + 0.25]], 4);
  chain(E, pts, 0.3, 0.2, JEL3, 6);
  put(E, new T.TorusGeometry(0.32, 0.08, 4, 10), LIC, [x, y - 0.05, z], [Math.PI / 2, 0, 0]);
  put(E, ball(0.55, 1), JEL2, tip);
  styledEye('orb', E, [tip[0] + x * 0.06, tip[1] + 0.02, tip[2] - 0.4], [x * 0.25, -0.05, -1], 0.45, 0xb6ff1f, SHELL2);
  [-1, 1].forEach((s) => spike(E, [tip[0] + s * 0.3, tip[1] + 0.35, tip[2] + 0.1], [s * 0.5, 1, 0.4], 0.4, 0.09, LIC, 4));
  eyeAt[name] = tip;
});

// ---- ORBIT: four spiked jawbreakers swinging round it like flails
const OC = [0, 2.5, 0.3];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.3 });
let orbP;
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
  const p = [Math.cos(a) * 3.35, OC[1] + (k % 2 ? 0.55 : -0.2), OC[2] + Math.sin(a) * 3.35];
  if (!orbP) orbP = p;
  put(orbit, ball(0.45, 1), k % 2 ? BALL : BALL2, p);
  put(orbit, new T.TorusGeometry(0.46, 0.07, 4, 12), k % 2 ? SOUR : PINK, p, [Math.PI / 2, 0, 0]);
  put(orbit, new T.TorusGeometry(0.46, 0.05, 4, 12), SUGAR, p, [0, a, 0]);
  sphereDirs(6).forEach((d) => spike(orbit, [p[0] + d[0] * 0.38, p[1] + d[1] * 0.38, p[2] + d[2] * 0.38], d, 0.35, 0.1, LIC, 4));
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
