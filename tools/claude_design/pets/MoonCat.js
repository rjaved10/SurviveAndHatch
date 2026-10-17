// META {"name":"Moon Cat","rarity":"Legendary","egg":"Cosmic","anim":"Cat","accent":"#c8a8ff","bg":"#0c0c24","cam":[0,3.8,16],"look":[0,2.8,0]}
// ==== MODEL START
// MOON CAT (LEGENDARY): a sleek midnight-indigo night cat, regal and cold. Fur dusted with tiny glowing stars, a
// pale lavender chest, a short starry mantle with silver trim and a moonstone clasp, a silver tiara holding a
// glowing crescent moon on its brow, tall ears with silver cuffs and star earrings, glowing lavender cat eyes,
// silver anklets, and a long curling tail ending in a glowing crescent. Extra feature: a big CRESCENT MOON with
// two stars orbiting round it.
const FUR = S(0x2c2c70), FUR2 = S(0x1c1c4a), FUR3 = S(0x3e3f92), CHEST = S(0x8e8ad0), INNER = S(0x7a5ab8);
const CAPE = S(0x4a2290), CAPE2 = S(0x351870), SIL = S(0xc8cce0), SIL2 = S(0x9aa0bc), DARK = P(0x08081a), FANG = P(0xf0eefa);
const MOON = G(0xfff0a8), MOON2 = G(0xffe070), LAV = G(0xc8a8ff), STAR = G(0xffffff);
const crescent = (parent, at, r, tube, rot, mat) => {
  const g = new T.TorusGeometry(r, tube, 5, 16, Math.PI * 1.25);
  const m = put(parent, g, mat, at, rot);
  return m;
};
const star4 = (parent, at, s, mat) => { // a 4-point star
  [[0, 0, 0], [0, 0, Math.PI / 2]].forEach((r) => put(parent, new T.OctahedronGeometry(1, 0).scale(s * 0.35, s, s * 0.35), mat, at, r));
};
// ---- BODY: slender, low prowl
const BC = [0, 2.3, 0.35], BR = [0.98, 0.92, 1.85];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(0.98, 1.02, 0.9, 2), FUR, [0, 2.55, -1.0]); // chest
put(root, blob(0.7, 0.75, 0.5, 1), CHEST, [0, 2.3, -1.6]); // pale chest
put(root, blob(0.65, 0.35, 1.3, 1), FUR2, [0, 1.55, 0.35]); // belly
// glowing star dust in the fur
sphereDirs(40).forEach((d, i) => {
  if (d[1] < 0.05 || (i % 2)) return;
  put(root, new T.OctahedronGeometry(0.075, 0), i % 4 ? STAR : LAV, [BC[0] + d[0] * BR[0], BC[1] + d[1] * BR[1] + 0.02, BC[2] + d[2] * BR[2]]);
});
// STARRY MANTLE: a royal violet cloak over the shoulders and back, silver trim, gold stars, moonstone clasp
put(root, blob(1.12, 0.42, 1.5, 1), CAPE, [0, 3.05, -0.2], [0.08, 0, 0]);
[-1, 1].forEach((sd) => {
  const fl = put(root, blob(0.16, 0.95, 1.45, 1), CAPE2, [sd * 1.08, 2.55, -0.15], [0, 0, sd * 0.2]);
  [[2.75, -0.8], [2.25, -0.2], [2.85, 0.45], [2.15, 0.75]].forEach(([y, z]) => star4(root, [sd * (1.18 + (3.0 - y) * 0.18), y, z], 0.13, MOON));
  put(root, new T.OctahedronGeometry(0.12, 0), LAV, [sd * 0.8, 3.52, -1.32]);
});
const hem = new T.TorusGeometry(1.05, 0.07, 4, 18, Math.PI); hem.rotateX(Math.PI / 2); hem.rotateY(Math.PI);
put(root, hem, SIL, [0, 3.0, -0.6]);
put(root, ball(0.22, 1), SIL, [0, 2.95, -1.62]);
put(root, ball(0.15, 1), LAV, [0, 2.95, -1.8]);
// ---- LEGS: slim, silver anklets, soft dark paws
[[-1.1, 'F'], [1.5, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.8, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.5, 0.75, 0.68, 1), FUR, [x * 1.05, 1.85, z]);
    else put(L, blob(0.42, 0.6, 0.48, 1), FUR, [x * 1.05, 1.9, z]);
    limb(L, [x, 1.75, z], [x * 1.1, 0.3, z - 0.05], 0.3, 0.25, FUR, 7);
    put(L, blob(0.33, 0.22, 0.42, 1), FUR2, [x * 1.1, 0.22, z - 0.15]);
    const ak = new T.TorusGeometry(0.28, 0.06, 4, 10); ak.rotateX(Math.PI / 2);
    put(L, ak, SIL, [x * 1.09, 0.62, z - 0.04]);
    put(L, new T.OctahedronGeometry(0.08, 0), MOON, [x * 1.09, 0.62, z - 0.34]);
    [-1, 0, 1].forEach((c) => spike(L, [x * 1.1 + c * 0.13, 0.12, z - 0.5], [c * 0.1, -0.3, -1], 0.16, 0.045, SIL2, 4));
  });
});
// ---- TAIL: long, curling up, glowing crescent tip
const tail = joint('Tail', [0, 2.65, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 1.8 });
const tp = curvePts([[0, 2.6, 2.05], [0, 2.9, 2.85], [0, 3.8, 3.35], [0, 4.8, 3.25], [0, 5.3, 2.7], [0, 5.1, 2.25]], 14);
const tm = (i) => (i >= tp.length - 5 ? MOON : FUR); // the curled tip glows: a crescent
for (let i = 0; i < tp.length - 1; i++) limb(tail, tp[i], tp[i + 1], 0.22 - i * 0.004, 0.21 - i * 0.004, tm(i), 6);
for (let i = 1; i < tp.length - 1; i++) put(tail, ball(0.215 - i * 0.004, 1), tm(i), tp[i]);
[4, 8].forEach((i) => { const r = put(tail, new T.TorusGeometry(0.23, 0.05, 4, 10), SIL, tp[i]); r.quaternion.setFromUnitVectors(V(0, 0, 1), V(tp[i + 1][0] - tp[i - 1][0], tp[i + 1][1] - tp[i - 1][1], tp[i + 1][2] - tp[i - 1][2]).normalize()); });
spike(tail, tp[tp.length - 1], [0, -0.6, -1], 0.4, 0.17, MOON, 5); // the crescent's sharp horn
// ---- HEAD: elegant, tall ears, crescent brow
const head = joint('Head', [0, 3.0, -1.45], { type: 'move', axis: [0, 0, 1], amp: 0.06, speed: 1.3 });
const HC = [0, 3.6, -2.0], HR = [1.0, 0.86, 0.92];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
put(head, blob(0.55, 0.36, 0.42, 1), CHEST, [0, 3.18, -2.7]); // muzzle
put(head, blob(0.14, 0.1, 0.09, 1), DARK, [0, 3.36, -3.1]); // nose
put(head, box(0.32, 0.04, 0.06), DARK, [0, 3.04, -3.06]); // stern mouth line
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.13, 3.05, -3.04], [0, -1, -0.15], 0.17, 0.045, FANG, 4);
  styledEye('cat', head, [sd * 0.45, 3.72, -2.78], [sd * 0.55, 0.1, -1], 0.36, 0xc8a8ff, FUR2);
  // whiskers
  [0.05, -0.08].forEach((dy) => limb(head, [sd * 0.45, 3.2 + dy, -2.85], [sd * 1.25, 3.25 + dy * 2.2, -2.7], 0.02, 0.015, SIL2, 3));
  // tall ears with lavender insides, silver cuffs, star earrings
  const eb = [sd * 0.58, 4.2, -1.85];
  const ed = V(sd * 0.38, 1, 0.08).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 1.2, 0.42, FUR, 4);
  spike(head, [eb[0] - sd * 0.02, eb[1] + 0.08, eb[2] - 0.12], [ed.x, ed.y, ed.z], 0.85, 0.24, INNER, 4);
  const cuff = put(head, new T.TorusGeometry(0.32, 0.06, 4, 10), SIL, [eb[0] + ed.x * 0.28, eb[1] + ed.y * 0.28, eb[2]]);
  cuff.quaternion.setFromUnitVectors(V(0, 0, 1), V(ed.x, ed.y, ed.z));
  limb(head, [eb[0] + ed.x * 0.3 + sd * 0.3, eb[1] + 0.2, eb[2]], [eb[0] + ed.x * 0.3 + sd * 0.34, eb[1] - 0.25, eb[2]], 0.025, 0.025, SIL, 3);
  star4(head, [eb[0] + ed.x * 0.3 + sd * 0.34, eb[1] - 0.38, eb[2]], 0.15, LAV);
  // cheek fur tufts
  spike(head, [sd * 0.85, 3.4, -1.95], [sd, -0.4, 0.4], 0.5, 0.2, FUR3, 4);
});
// SILVER TIARA with the crescent moon
const ti = new T.TorusGeometry(0.88, 0.06, 4, 16, Math.PI); ti.rotateX(Math.PI / 2); ti.rotateY(Math.PI);
put(head, ti, SIL, [0, 4.05, -1.95], [0.2, 0, 0]);
put(head, blob(0.2, 0.22, 0.08, 1), SIL2, [0, 4.15, -2.82], [-0.3, 0, 0]);
crescent(head, [0, 4.42, -2.78], 0.3, 0.085, [-0.3, 0, -Math.PI * 0.12 + Math.PI], MOON);
put(head, new T.OctahedronGeometry(0.09, 0), LAV, [0, 4.15, -2.92]);
// ---- THE ORBITING MOON (spins round the cat)
const OC = [0, 3.4, 0.2];
const moon = joint('Moon', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.7 });
const MP = [OC[0] + 2.6, OC[1] + 1.3, OC[2]];
crescent(moon, MP, 0.62, 0.24, [0, 0, Math.PI * 0.4], MOON);
put(moon, ball(0.12, 1), MOON2, [MP[0] + 0.15, MP[1] + 0.05, MP[2]]);
const mr = put(moon, new T.TorusGeometry(0.95, 0.04, 4, 20), SIL, MP); mr.rotation.set(0.4, 0.3, 0); // a silver halo ring round the moon
star4(moon, [OC[0] - 2.4, OC[1] + 1.7, OC[2] + 0.9], 0.3, STAR);
star4(moon, [OC[0] - 1.3, OC[1] + 1.1, OC[2] - 2.3], 0.22, LAV);
// ---- VFX
fx('Moon', [MP[0], MP[1], MP[2]], 'stars', { rate: 6, color: 0xfff0a8, color2: 0xc8a8ff, light: 4 });
fx('Head', [0, 4.45, -2.85], 'glitter', { rate: 6, color: 0xc8a8ff, color2: 0xffffff });
// ---- ITS OWN TRICKS
act('Lunar Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.45, t1: 1.45 },
]);
act('Eclipse Spin', 2.0, [
  { p: 'Moon', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Moon', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.1, t1: 1.9 },
]);
act('Night Arch', 2.0, [
  { p: 'body', k: 'lift', a: 0.45, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 0.3, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 7, t0: 0.4, t1: 1.6 },
]);
act('Moonlit Stretch', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.22, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.05, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.1, t1: 2.1 },
]);
// ==== MODEL END
