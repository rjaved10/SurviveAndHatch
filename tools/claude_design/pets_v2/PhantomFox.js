// META {"name":"Phantom Fox","rarity":"Cosmic","egg":"Shadow","anim":"Fox","accent":"#5a8cff","bg":"#07060f","cam":[8,5.5,-13],"look":[0,3.3,0.4]}
// ==== MODEL START
// PHANTOM FOX v3 (Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). A lean void-black spirit fox: chest / waist
// / hips blocks with ghost-flame vein slabs along the flanks, a smoky chest ruff, a spectral MANE of fin blocks (dark +
// glowing) rising off the neck, back spikes; long jointed legs with hooked claws and ghost fire licking round the paws.
// FIVE stepped ghost tails fan up behind it, banded with ghost flame and burning out in wisps. A narrow head under a
// heavy brow: glowing angled slit eyes, a vertical THIRD EYE, a long snout with a dropped jaw, a glowing gullet and long
// fangs, tall swept ears with glowing insides and burning tips. A broken crescent halo spins over its head and a ring
// of foxfire wisps orbits it.
const VOID = S(0x15131f), VOID2 = S(0x0d0b14), VOID3 = S(0x221e33), SMOKE = S(0x2e2a46), SMOKE2 = S(0x3a3560);
const CLAW = S(0x08070c), DARK = P(0x030206), TOOTH = P(0xd6d2e6);
const GB = G(0x5a8cff), GV = G(0xc4a8ff), GW = G(0xe8e4ff);
// a FIN: a slope block standing up from its base point p toward dir (flat front, sloped back) - spikes, flames, fangs
const fin = (parent, mat, p, w, d, h, dir) => {
  const g = slope(w, d, h);
  g.rotateX(Math.PI / 2);
  g.translate(0, h / 2, 0);
  const m = put(parent, g, mat, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
const DIA = [Math.PI / 4, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: flames, horns, tips)
const spire = (parent, mat, p, w, h, dir, n) => {
  const g = new T.Group(); const q = loc(parent, p);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(dir[0], dir[1], dir[2]).normalize());
  parent.add(g);
  const k = n || 4;
  for (let i = 0; i < k; i++) {
    const m = new T.Mesh(box(w * (1 - i / k), h / k + 0.02, w * (1 - i / k)), mat);
    m.position.set(0, (i + 0.5) * h / k, 0); g.add(m);
  }
  return g;
};
// a ghost fire: a glowing diamond + a tall flame fin + two curling side fins
const ghostFire = (parent, p, s, mat) => {
  put(parent, box(0.6 * s, 0.4 * s, 0.6 * s), mat, p);
  spire(parent, mat, [p[0], p[1] + 0.15 * s, p[2]], 0.48 * s, 1.2 * s, [0, 1, 0.1], 4);
  [-1, 1].forEach((k) => spire(parent, GW, [p[0] + k * 0.24 * s, p[1] + 0.1 * s, p[2]], 0.2 * s, 0.55 * s, [k * 0.35, 1, 0], 3));
};
// ---- BODY
put(root, box(1.7, 1.7, 1.3), VOID, [0, 3.1, -0.6]);
put(root, box(1.45, 1.4, 1.2), VOID, [0, 3.05, 0.45]);
put(root, box(1.6, 1.55, 0.95), VOID3, [0, 3.1, 1.3]);
put(root, box(1.3, 0.14, 2.9), VOID2, [0, 3.98, 0.3]); // darker spine
put(root, box(1.2, 0.9, 0.5), SMOKE, [0, 2.5, -1.2]); // chest ruff
put(root, box(0.9, 0.5, 0.3), SMOKE2, [0, 2.15, -1.3]);
[-1, 1].forEach((sd) => { // ghost-flame veins
  put(root, box(0.05, 0.1, 0.8), GB, [sd * 0.88, 3.3, -0.6], [0.35, 0, 0]);
  put(root, box(0.05, 0.1, 0.9), GB, [sd * 0.755, 3.1, 0.45], [-0.3, 0, 0]);
  put(root, box(0.05, 0.1, 0.7), GB, [sd * 0.83, 3.0, 1.3], [0.3, 0, 0]);
  put(root, box(0.05, 0.08, 0.45), GV, [sd * 0.755, 2.75, 0.25], [0.8, 0, 0]);
});
// neck + the spectral mane
put(root, box(1.1, 1.2, 0.95), VOID, [0, 3.8, -1.25], [-0.5, 0, 0]);
for (let k = 0; k < 6; k++) {
  const u = k / 5, y = 3.75 + u * 0.75, z = -0.7 - u * 0.8;
  [-1, 1].forEach((sd) => {
    fin(root, k % 2 ? SMOKE : VOID3, [sd * 0.38, y, z], 0.22, 0.38, 1.0 - u * 0.3, [sd * 0.55, 1, 0.6]);
    if (k % 2 === 0) fin(root, GB, [sd * 0.5, y + 0.05, z + 0.12], 0.1, 0.2, 0.85 - u * 0.25, [sd * 0.6, 1, 0.7]);
  });
}
[[-0.1, 3.95], [0.55, 3.95], [1.2, 3.95]].forEach(([z, y], i) => fin(root, i % 2 ? SMOKE : VOID3, [0, y, z], 0.2, 0.4, 0.8 - i * 0.12, [0, 1, 0.7]));
// ---- LEGS: long, jointed, hooked claws, ghost fire round the paws
[[-0.75, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.05, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    let pz;
    if (fb === 'F') {
      put(L, box(0.64, 0.9, 0.72), VOID3, [x, 2.6, z]);
      put(L, box(0.42, 0.95, 0.42), VOID, [x, 1.75, z - 0.08]);
      put(L, box(0.36, 1.0, 0.36), VOID, [x, 0.8, z - 0.04]);
      pz = z - 0.15;
    } else {
      put(L, box(0.7, 1.1, 0.95), VOID3, [x, 2.5, z + 0.05]);
      put(L, box(0.44, 0.85, 0.44), VOID, [x, 1.6, z + 0.3]);
      put(L, box(0.36, 1.05, 0.36), VOID, [x, 0.75, z + 0.15]);
      pz = z + 0.05;
    }
    put(L, box(0.52, 0.22, 0.66), VOID2, [x, 0.11, pz]);
    [-0.15, 0, 0.15].forEach((dx) => fin(L, CLAW, [x + dx, 0.12, pz - 0.3], 0.09, 0.1, 0.3, [0, -0.35, -1]));
    [0, 1, 2].forEach((k) => { // ghost fire licking up round the ankle
      const a = (k / 3) * Math.PI * 2 + (sd > 0 ? 0.5 : 0);
      fin(L, k % 2 ? GV : GB, [x + Math.cos(a) * 0.24, 0.2, pz + 0.1 + Math.sin(a) * 0.24], 0.12, 0.14, 0.6, [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3]);
    });
  });
});
// ---- FIVE GHOST TAILS (sway): stepped blocks fanning up, glowing bands, ghost-fire tips
const tail = joint('Tail', [0, 3.2, 1.95], { type: 'move', axis: [0, 1, 0], amp: 0.18, speed: 1.1 });
put(tail, box(0.75, 0.75, 0.6), VOID3, [0, 3.25, 2.0]);
const TIPS = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const pos = (i) => [k * (0.08 + 0.3 * i), 3.35 + 0.5 * i, 2.2 + 0.32 * i - Math.max(0, i - 3) * 0.18 - Math.abs(k) * 0.05 * i];
  const prof = [0.45, 0.62, 0.76, 0.8, 0.66, 0.46];
  prof.forEach((w, i) => {
    const r = [-0.35, 0, -k * 0.2];
    put(tail, box(w, w, w), (i + k) % 2 ? VOID3 : VOID, pos(i), r);
    if (i === 2 || i === 4) put(tail, box(w + 0.05, 0.1, w + 0.05), (k % 2) ? GV : GB, pos(i), r);
  });
  const tp = pos(5.6);
  ghostFire(tail, tp, 0.8, k % 2 ? GV : GB);
  TIPS.push(tp);
});
// ---- HEAD
const head = joint('Head', [0, 4.2, -1.75], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
put(head, box(1.3, 1.1, 1.3), VOID, [0, 4.6, -2.15]);
put(head, box(1.36, 0.24, 0.4), VOID2, [0, 4.95, -2.72]); // heavy brow
put(head, box(1.6, 0.7, 0.6), SMOKE, [0, 4.3, -1.75]); // cheek ruff
put(head, box(0.7, 0.42, 0.9), VOID3, [0, 4.4, -3.2]); // long snout
put(head, slope(0.6, 0.25, 0.9), SMOKE2, [0, 4.73, -3.15]); // snout ridge
put(head, box(0.32, 0.2, 0.14), DARK, [0, 4.52, -3.7]); // nose
put(head, box(0.56, 0.2, 0.85), VOID2, [0, 3.86, -3.05], [-0.25, 0, 0]); // dropped lower jaw
put(head, box(0.42, 0.12, 0.8), GB, [0, 4.08, -3.05]); // ghost-fire gullet
[-1, 1].forEach((sd) => {
  fin(head, TOOTH, [sd * 0.22, 4.2, -3.45], 0.08, 0.08, 0.42, [0, -1, -0.1]); // long upper fangs
  fin(head, TOOTH, [sd * 0.17, 4.2, -3.62], 0.07, 0.07, 0.25, [0, -1, -0.1]);
  fin(head, TOOTH, [sd * 0.16, 3.98, -3.3], 0.07, 0.07, 0.25, [0, 1, -0.1]); // lower fangs
  put(head, box(0.28, 0.05, 0.05), DARK, [sd * 0.26, 4.5, -3.66], [0, 0, sd * 0.4]); // snarl wrinkles
  // narrow angled glowing slit eyes under angry brow plates
  put(head, box(0.56, 0.24, 0.05), DARK, [sd * 0.36, 4.7, -2.81], [0, 0, sd * 0.35]);
  put(head, box(0.44, 0.1, 0.06), GB, [sd * 0.36, 4.7, -2.83], [0, 0, sd * 0.35]);
  put(head, box(0.2, 0.05, 0.05), GW, [sd * 0.36, 4.7, -2.86], [0, 0, sd * 0.35]);
  put(head, box(0.62, 0.16, 0.22), VOID2, [sd * 0.38, 4.88, -2.86], [0, 0, sd * 0.45]);
  // tall swept ears, glowing insides, burning tips
  put(head, box(0.5, 0.5, 0.36), VOID, [sd * 0.45, 5.3, -1.95], [0, 0, -sd * 0.3]);
  const ed = V(sd * 0.38, 1, 0.42).normalize(), eb = [sd * 0.55, 5.45, -1.95];
  fin(head, VOID, eb, 0.4, 0.32, 1.1, [ed.x, ed.y, ed.z]);
  fin(head, GV, [eb[0], eb[1], eb[2] - 0.17], 0.2, 0.06, 0.8, [ed.x, ed.y, ed.z]);
  ghostFire(head, [eb[0] + ed.x * 1.0, eb[1] + ed.y * 1.0, eb[2] + ed.z * 1.0], 0.45, GB);
  fin(head, SMOKE, [sd * 0.65, 4.35, -1.95], 0.16, 0.25, 0.6, [sd * 1, -0.2, 0.6]); // cheek tufts
});
put(head, box(0.22, 0.4, 0.05), DARK, [0, 5.0, -2.94]); // the third eye: a vertical slit
put(head, box(0.08, 0.32, 0.05), GW, [0, 5.0, -2.965]);
// ---- BROKEN CRESCENT HALO (spins)
const HL = [0, 6.35, -1.8];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], spin: 1.0 });
[0, 2.09, 4.19].forEach((a0, i) => {
  for (let j = 0; j < 4; j++) {
    const a = a0 + j * 0.38;
    put(halo, box(0.42, 0.14, 0.14), (i + j) % 2 ? GV : GB, [HL[0] + Math.cos(a) * 1.0, HL[1], HL[2] + Math.sin(a) * 1.0], [0, -a - Math.PI / 2, 0]);
  }
  fin(halo, GW, [HL[0] + Math.cos(a0) * 1.0, HL[1], HL[2] + Math.sin(a0) * 1.0], 0.12, 0.12, 0.4, [0, 1, 0]);
});
// ---- FOXFIRE RING (orbits): a thin glowing ring + six ghost-fire wisps
const OC = [0, 2.2, 0.4];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], spin: -0.85 });
for (let k = 0; k < 24; k++) {
  const a = (k / 24) * Math.PI * 2;
  put(orbit, box(0.88, 0.06, 0.06), GV, [Math.cos(a) * 3.4, OC[1], OC[2] + Math.sin(a) * 3.4], [0, -a - Math.PI / 2, 0]);
}
const WISP = [];
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.3;
  const p = [Math.cos(a) * 3.4, OC[1] + (k % 2) * 0.35, OC[2] + Math.sin(a) * 3.4];
  WISP.push(p);
  ghostFire(orbit, p, 0.75, k % 2 ? GV : GB);
}
// ---- VFX
fx('Tail', TIPS[2], 'souls', { color: 0x7aa0ff, color2: 0x3a2aff, rate: 9, light: 5 });
fx('Head', [0, 4.0, -3.3], 'flame', { color: 0x5a8cff, color2: 0xc4a8ff, rate: 14, size: [0.3, 0.05], spread: 18, light: 6 });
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
