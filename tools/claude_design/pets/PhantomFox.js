// META {"name":"Phantom Fox","rarity":"Cosmic","egg":"Shadow","anim":"Fox","accent":"#5a8cff","bg":"#07060f","cam":[0,4.0,19],"look":[0,3.4,0.4]}
// ==== MODEL START
// PHANTOM FOX (COSMIC): a lean void-black spirit fox, half in this world. Its slender body is wreathed in a
// spectral blue flame mane; FIVE long ghost tails fan up behind it, each burning out in a wisp of ghost fire.
// A narrow snarling muzzle with long fangs and a ghost-fire gullet, sharp glowing almond eyes and a vertical
// THIRD EYE on its brow, tall swept ears burning at the tips, and it treads on ghost fire. A broken crescent
// halo turns over its head and a ring of foxfire wisps circles it.
const VOID = S(0x15131f), VOID2 = S(0x0d0b14), VOID3 = S(0x221e33), SMOKE = S(0x2e2a46), SMOKE2 = S(0x3a3560);
const CLAW = S(0x08070c), DARK = P(0x030206), TOOTH = P(0xd6d2e6);
const GB = G(0x5a8cff), GV = G(0xc4a8ff), GW = G(0xe8e4ff);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// ghost fire: a glowing teardrop with a tall tongue + a curling side tongue
const ghostFire = (parent, p, dir, size, mat) => {
  const d = nrm(dir);
  put(parent, ball(size * 0.5, 1), mat || GB, p);
  spike(parent, p, d, size * 1.9, size * 0.42, mat || GB, 5);
  spike(parent, along(p, d, size * 0.4), [d[0] + 0.5, d[1], d[2] + 0.2], size * 1.0, size * 0.22, GV, 4);
  spike(parent, along(p, d, size * 0.3), [d[0] - 0.5, d[1], d[2] - 0.2], size * 0.8, size * 0.2, GV, 4);
};
// ---- BODY: lean, deep chest, tucked waist
put(root, blob(0.95, 1.0, 1.05, 2), VOID, [0, 3.05, -0.6]); // chest
put(root, blob(0.82, 0.85, 1.15, 1), VOID, [0, 3.0, 0.4]); // waist
put(root, blob(0.88, 0.88, 0.9, 1), VOID3, [0, 3.05, 1.25]); // hips
put(root, blob(0.7, 0.6, 0.6, 1), SMOKE, [0, 2.55, -1.15]); // chest ruff
// ghost-flame veins along the flanks
[-1, 1].forEach((sd) => {
  chain(root, curvePts([[sd * 0.9, 3.3, -0.9], [sd * 0.85, 3.0, -0.2], [sd * 0.83, 3.2, 0.5], [sd * 0.85, 2.9, 1.2]], 6), 0.06, 0.04, GB, 4);
  chain(root, [[sd * 0.85, 3.0, -0.2], [sd * 0.78, 2.55, 0.15]], 0.045, 0.03, GV, 4);
});
// the spectral mane: ragged flames rising off the neck + shoulders
const NB = [0, 3.55, -1.1], NT = [0, 4.35, -1.75];
limb(root, NB, NT, 0.6, 0.5, VOID, 8);
for (let k = 0; k < 7; k++) {
  const u = k / 6;
  const p = [0, 3.8 + u * 0.75 - (k > 4 ? 0.5 : 0), -1.0 - u * 0.7 + (k > 4 ? 1.1 : 0)];
  [-1, 1].forEach((sd) => {
    spike(root, [sd * 0.38, p[1], p[2]], [sd * 0.55, 1, 0.55], 1.0 - u * 0.25, 0.2, k % 2 ? SMOKE : VOID3, 4);
    if (k % 2 === 0) spike(root, [sd * 0.45, p[1] + 0.1, p[2] + 0.1], [sd * 0.55, 1, 0.65], 0.85 - u * 0.2, 0.1, GB, 4);
  });
}
[[-0.2, 3.95], [0.5, 3.8], [1.2, 3.75]].forEach(([z, y], i) => spike(root, [0, y, z], [0, 1, 0.6], 0.8 - i * 0.12, 0.17, i % 2 ? SMOKE : VOID3, 4)); // back spikes
// ---- LEGS: long and slim, ghost fire round the paws, black hooked claws
[[-0.75, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.58;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.75, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    if (fb === 'F') {
      put(L, blob(0.4, 0.62, 0.45, 1), VOID3, [x, 2.55, z]);
      chain(L, [[x, 2.6, z], [x * 1.05, 1.45, z - 0.12], [x * 1.05, 0.32, z - 0.02]], 0.3, 0.17, VOID, 6);
    } else {
      put(L, blob(0.5, 0.75, 0.62, 1), VOID3, [x, 2.55, z + 0.05]);
      chain(L, [[x, 2.4, z], [x * 1.05, 1.35, z + 0.45], [x * 1.05, 0.32, z + 0.15]], 0.32, 0.17, VOID, 6);
    }
    const pz = fb === 'F' ? z - 0.15 : z + 0.0;
    put(L, blob(0.28, 0.16, 0.38, 1), VOID2, [x * 1.05, 0.16, pz - 0.05]);
    [-0.3, 0, 0.3].forEach((a) => spike(L, [x * 1.05 + Math.sin(a) * 0.18, 0.12, pz - 0.38], [Math.sin(a) * 0.4, -0.35, -1], 0.3, 0.07, CLAW, 4));
    for (let k = 0; k < 3; k++) { // ghost fire licking up round the ankle
      const a = (k / 3) * Math.PI * 2 + (sd > 0 ? 0.5 : 0);
      spike(L, [x * 1.05 + Math.cos(a) * 0.22, 0.3, pz + Math.sin(a) * 0.22], [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3], 0.6, 0.09, k % 2 ? GV : GB, 4);
    }
  });
});
// ---- FIVE GHOST TAILS (sway): fanning up behind, burning out into wisps
const tail = joint('Tail', [0, 3.2, 1.95], { type: 'move', axis: [0, 1, 0], amp: 0.18, speed: 1.1 });
put(tail, blob(0.45, 0.42, 0.45, 1), VOID3, [0, 3.25, 2.0]);
const TIPS = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const pts = curvePts([[k * 0.1, 3.3, 2.0], [k * 0.5, 3.6, 2.85], [k * 1.1, 4.6, 3.35], [k * 1.55, 5.9, 3.2 - Math.abs(k) * 0.2]], 6);
  // a plump fox tail: thin at the root, fat brush in the middle, tapering to the flame
  const prof = [0.22, 0.32, 0.42, 0.46, 0.4, 0.28, 0.12];
  for (let i = 0; i < pts.length - 1; i++) limb(tail, pts[i], pts[i + 1], prof[i], prof[i + 1], k % 2 ? VOID3 : VOID, 7);
  for (let i = 1; i < pts.length - 1; i++) put(tail, ball(prof[i], 1), k % 2 ? VOID3 : VOID, pts[i]);
  chain(tail, pts.slice(2).map((p, i) => [p[0], p[1], p[2] + [0.42, 0.46, 0.4, 0.28, 0.12][i] * 0.95]), 0.07, 0.04, GB, 4); // a ghost-flame streak
  for (let i = 2; i < pts.length - 1; i++) [-1, 1].forEach((s2) => spike(tail, pts[i], [k * 0.3 + s2 * 0.9, 0.2, 0.5], prof[i] + 0.35, 0.14, SMOKE2, 4)); // ragged fur
  const tp = pts[pts.length - 1];
  ghostFire(tail, tp, [k * 0.25, 1, 0.1], 0.36, k % 2 ? GV : GB);
  TIPS.push(tp);
});
// ---- HEAD: narrow skull, long snarling muzzle, almond eyes, a third eye, tall burning ears
const head = joint('Head', [0, 4.2, -1.75], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
const HC = [0, 4.55, -2.15];
put(head, blob(0.7, 0.62, 0.75, 2), VOID, HC);
put(head, blob(0.42, 0.42, 0.5, 1), SMOKE, [0, 4.3, -1.7]); // cheek ruff behind
limb(head, [0, 4.42, -2.55], [0, 4.22, -3.55], 0.4, 0.15, VOID3, 7); // long muzzle
put(head, ball(0.14, 1), DARK, [0, 4.25, -3.62]); // nose
put(head, box(0.5, 0.08, 0.8), SMOKE2, [0, 4.68, -3.0], [-0.22, 0, 0]); // snout ridge
limb(head, [0, 3.95, -2.4], [0, 3.62, -3.25], 0.26, 0.1, VOID2, 6); // dropped lower jaw
put(head, blob(0.22, 0.12, 0.5, 1), GB, [0, 3.98, -2.75], [0.35, 0, 0]); // ghost-fire gullet
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.18, 4.12, -3.0], [0, -1, -0.1], 0.42, 0.06, TOOTH, 4); // long upper fangs
  spike(head, [sd * 0.16, 4.12, -3.3], [0, -1, -0.1], 0.25, 0.045, TOOTH, 3);
  spike(head, [sd * 0.12, 3.75, -3.0], [0, 1, -0.1], 0.25, 0.05, TOOTH, 3); // lower fangs
  put(head, box(0.28, 0.06, 0.06), DARK, [sd * 0.22, 4.4, -3.25], [0, 0, sd * 0.4]); // snarl wrinkles
  styledEye('slit', head, [sd * 0.38, 4.7, -2.7], [sd * 0.5, 0.15, -1], 0.24, 0x5a8cff, VOID2);
  // tall ears, swept back, glowing inner and burning tips
  const eb = [sd * 0.42, 5.0, -1.95], ed = [sd * 0.38, 1, 0.42];
  spike(head, eb, ed, 1.45, 0.36, VOID, 4);
  spike(head, [eb[0], eb[1] + 0.05, eb[2] - 0.12], ed, 1.0, 0.18, GV, 4);
  ghostFire(head, along(eb, nrm(ed), 1.35), [sd * 0.2, 1, 0.4], 0.2, GB);
  spike(head, [sd * 0.6, 4.3, -1.85], [sd * 1, -0.2, 0.6], 0.6, 0.14, SMOKE, 4); // cheek tufts
});
put(head, box(0.07, 0.34, 0.06), GW, [0, 4.98, -2.6], [-0.35, 0, 0]); // the third eye: a vertical slit
put(head, blob(0.16, 0.24, 0.06, 1), DARK, [0, 4.98, -2.56], [-0.35, 0, 0]);
// ---- BROKEN CRESCENT HALO (spins) over its head
const HL = [0, 6.35, -1.8];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], spin: 1.0 });
[0, 2.09, 4.19].forEach((a, i) => {
  const arc = new T.TorusGeometry(1.0, 0.09, 4, 10, 1.5); arc.rotateX(Math.PI / 2);
  put(halo, arc, i % 2 ? GV : GB, HL, [0, a, 0]);
  const e = [HL[0] + Math.cos(-a) * 1.0, HL[1], HL[2] + Math.sin(-a) * 1.0];
  spike(halo, e, [0, 1, 0], 0.35, 0.08, GW, 4);
});
// ---- FOXFIRE RING (orbits): six ghost-fire wisps circling it
const OC = [0, 2.2, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: -0.85 });
const og = new T.TorusGeometry(3.4, 0.04, 3, 40); og.rotateX(Math.PI / 2);
put(orbit, og, GV, OC);
const WISP = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3;
  const p = [Math.cos(a) * 3.4, OC[1] + (k % 2) * 0.35, OC[2] + Math.sin(a) * 3.4];
  WISP.push(p);
  ghostFire(orbit, p, [Math.sin(a) * 0.5, 1, -Math.cos(a) * 0.5], 0.38, k % 2 ? GV : GB);
}
// ---- VFX
fx('Tail', TIPS[2], 'souls', { color: 0x7aa0ff, color2: 0x3a2aff, rate: 9, light: 5 });
fx('Head', [0, 3.95, -3.1], 'flame', { color: 0x5a8cff, color2: 0xc4a8ff, rate: 14, size: [0.3, 0.05], spread: 18, light: 6 });
fx('body', [0, 3.0, 0.3], 'aura', { onPart: true, color: 0x4a5aff, color2: 0x120a3a, rate: 4 });
fx('body', [0, 0.4, 0.3], 'smoke', { color: 0x2a2440, color2: 0x08060e, rate: 6, size: [0.5, 1.6], spread: 70 });
fx('Orbit', WISP[0], 'souls', { onPart: true, color: 0xc4a8ff, color2: 0x5a8cff, rate: 6 });
// ---- ITS OWN TRICKS
act('Spirit Pounce', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0.5, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.5, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'bump', t0: 0.5, t1: 1.5 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 0.5, t1: 1.6 },
]);
act('Wail', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Phase Dash', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'bump', t0: 0.7, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
]);
act('Tailstorm Fury', 2.2, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 4, t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 5, t0: 0.4, t1: 1.8 },
]);
// ==== MODEL END
