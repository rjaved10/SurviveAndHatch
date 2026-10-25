// META {"name":"Sunny Fox","rarity":"Legendary","egg":"Meadow","anim":"Fox","accent":"#ffc22a","bg":"#24180c","cam":[6.5,5.0,-11],"look":[0,3.0,0.4]}
// ==== MODEL START
// SUNNY FOX v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A proud solar fox: deep orange chest / middle / hips with a
// darker stripe down the back, a cream bib + belly, dark socks with gold cuffs + sun gems; a gold breastplate with a
// glowing sun jewel and gold pauldrons with spikes; a SUNFLOWER RUFF of petal blocks round the neck; a fox head with a
// darker brow, a sloped snout roof, a cream jaw, little fangs, wide flat amber eyes under stern brows, cream cheek
// tufts, tall stepped ears with dark tips + gold cuffs, a gold circlet with a glowing sunstone and a fan of gold SUN
// RAYS behind the ears. Extra feature: THREE stepped bushy tails, each burning out in a glowing sun.
const FUR = S(0xf0761c), FUR2 = S(0xc4520f), FUR3 = S(0xff9a3a), CRM = S(0xffdcaa), SOCK = S(0x4a220e);
const GOLD = S(0xffc23a), GOLD2 = S(0xd9951c), PET = S(0xffb81a), PET2 = S(0xff920a), SEED = S(0x5a3212);
const SUN = G(0xffd23a), SUN2 = G(0xff8a1a), CORE = G(0xfff2a8), DARK = P(0x140a06), FANG = P(0xfff4e0), WHT = P(0xffffff), AMB = P(0xffa010);
const DIA = [0, 0, Math.PI / 4];
// a SPIRE: n stacked blocks shrinking along dir from base p (a stepped brick taper: flames, rays)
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
// ---- BODY
put(root, box(1.6, 1.45, 1.1), FUR, [0, 2.5, -0.9]);
put(root, box(1.45, 1.3, 1.3), FUR, [0, 2.5, 0.25]);
put(root, box(1.6, 1.4, 0.95), FUR, [0, 2.5, 1.3]);
put(root, box(1.1, 0.14, 3.0), FUR2, [0, 3.21, 0.25]); // darker stripe down the back
put(root, box(1.0, 0.14, 2.6), CRM, [0, 1.8, 0.25]); // belly
put(root, box(1.1, 1.1, 0.1), CRM, [0, 2.4, -1.48]); // bib
put(root, box(1.2, 0.9, 0.8), FUR, [0, 3.3, -1.35]); // neck
// gold sun discs down the spine
[[-0.3, 3.3], [0.45, 3.3], [1.2, 3.3]].forEach(([z, y], i) => {
  put(root, box(0.42 - i * 0.05, 0.08, 0.42 - i * 0.05), GOLD, [0, y, z], [0, Math.PI / 4, 0]);
  put(root, box(0.16, 0.08, 0.16), SUN, [0, y + 0.05, z], [0, Math.PI / 4, 0]);
});
// gold breastplate with a glowing sun jewel + rays
put(root, box(1.0, 0.8, 0.1), GOLD2, [0, 2.5, -1.55]);
put(root, box(0.75, 0.58, 0.08), GOLD, [0, 2.5, -1.62]);
put(root, box(0.36, 0.36, 0.1), SUN, [0, 2.5, -1.68], DIA);
put(root, box(0.14, 0.14, 0.06), CORE, [0, 2.5, -1.75], DIA);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
  put(root, box(0.06, 0.18, 0.05), SUN2, [Math.cos(a) * 0.3, 2.5 + Math.sin(a) * 0.24, -1.68], [0, 0, a - Math.PI / 2]);
}
// gold pauldrons, spikes, gems
[-1, 1].forEach((sd) => {
  put(root, box(0.5, 0.45, 1.0), GOLD2, [sd * 0.75, 3.12, -0.9]);
  put(root, box(0.12, 0.3, 1.04), GOLD, [sd * 1.0, 2.85, -0.9]);
  put(root, box(0.2, 0.2, 0.2), SUN, [sd * 0.95, 3.2, -1.4], [Math.PI / 4, 0, Math.PI / 4]);
  put(root, slope(0.22, 0.3, 0.55), GOLD, [sd * 0.85, 3.6, -0.8], [Math.PI / 2, 0, -sd * 0.3]);
});
// ---- SUNFLOWER RUFF round the neck: two rings of petal blocks + a seed rim (open under the chin)
const RC = [0, 3.4, -1.45];
[0, 1].forEach((ring) => {
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * Math.PI * 2 + ring * 0.24;
    if (Math.sin(a) < -0.55) continue;
    const R = 1.15 + ring * 0.2;
    put(root, box(0.32, 0.55, 0.1), ring ? PET2 : PET, [RC[0] + Math.cos(a) * R, RC[1] + Math.sin(a) * R * 0.9, RC[2] + 0.1 + ring * 0.1], [0, 0, a - Math.PI / 2]);
  }
});
for (let k = 0; k < 11; k++) {
  const a = (k / 11) * Math.PI * 2;
  if (Math.sin(a) < -0.6) continue;
  put(root, box(0.26, 0.26, 0.16), SEED, [RC[0] + Math.cos(a) * 0.9, RC[1] + Math.sin(a) * 0.8, RC[2] + 0.02], [0, 0, a]);
}
// ---- LEGS: thighs, shins, gold cuffs with sun gems, dark socks + paws, claws
[[-1.0, 'F'], [1.4, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.58;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 2.25 : 2.4, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.6, 0.8, 0.6), FUR, [x, 1.85, z]); // shoulder: 0.88 out, the chest is 0.8
    else put(L, box(0.65, 1.0, 0.85), FUR, [x, 1.9, z]);
    put(L, box(0.45, 0.6, 0.45), FUR, [x, 1.2, z]);
    put(L, box(0.53, 0.18, 0.53), GOLD, [x, 0.95, z]);
    put(L, box(0.13, 0.13, 0.06), SUN, [x, 0.95, z - 0.29], DIA);
    put(L, box(0.42, 0.75, 0.42), SOCK, [x, 0.5, z]);
    put(L, box(0.5, 0.2, 0.62), SOCK, [x, 0.1, z - 0.08]);
    [-0.14, 0, 0.14].forEach((dx) => put(L, slope(0.08, 0.1, 0.16), DARK, [x + dx, 0.06, z - 0.46]));
  });
});
// ---- HEAD
const head = joint('Head', [0, 3.45, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
put(head, box(1.6, 1.3, 1.4), FUR, [0, 4.2, -2.2]);
put(head, box(1.64, 0.24, 0.35), FUR2, [0, 4.66, -2.75]); // brow
put(head, box(0.85, 0.5, 0.7), FUR, [0, 3.92, -3.15]); // muzzle
put(head, slope(0.85, 0.25, 0.5), FUR, [0, 4.29, -3.1]); // snout roof
put(head, box(0.6, 0.42, 0.4), FUR, [0, 3.92, -3.62]); // muzzle tip
put(head, box(0.3, 0.2, 0.14), DARK, [0, 4.06, -3.86]); // nose
put(head, box(0.7, 0.25, 1.0), CRM, [0, 3.6, -3.2]); // cream jaw
put(head, box(0.56, 0.04, 0.05), DARK, [0, 3.73, -3.72]); // stern mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.08, 0.16, 0.06), FANG, [sd * 0.2, 3.65, -3.73]);
  put(head, box(0.06, 0.06, 0.6), FUR2, [sd * 0.4, 4.19, -3.2]); // dark mask line down the snout
  // cheek tufts sweeping back
  put(head, box(0.42, 0.6, 0.7), CRM, [sd * 0.82, 3.82, -2.5]);
  put(head, box(0.32, 0.4, 0.45), CRM, [sd * 1.08, 3.72, -2.2]);
  put(head, box(0.3, 0.3, 0.4), FUR3, [sd * 0.95, 4.2, -2.35]);
  // wide flat amber eyes, slit pupils, stern brows
  put(head, box(0.5, 0.3, 0.06), WHT, [sd * 0.44, 4.3, -2.93]);
  put(head, box(0.26, 0.27, 0.06), AMB, [sd * 0.35, 4.29, -2.965]);
  put(head, box(0.07, 0.22, 0.05), DARK, [sd * 0.34, 4.29, -2.995]);
  put(head, box(0.06, 0.06, 0.04), WHT, [sd * 0.4, 4.36, -3.02]);
  put(head, box(0.56, 0.12, 0.1), FUR2, [sd * 0.45, 4.5, -2.96], [0, 0, sd * 0.22]);
  // tall stepped ears: dark tips, cream insides, gold cuffs
  put(head, box(0.56, 0.55, 0.38), FUR, [sd * 0.55, 5.05, -2.0]);
  put(head, box(0.44, 0.5, 0.32), FUR, [sd * 0.6, 5.55, -2.0]);
  put(head, box(0.3, 0.42, 0.26), SOCK, [sd * 0.64, 5.98, -2.0]);
  put(head, box(0.3, 0.75, 0.05), CRM, [sd * 0.57, 5.3, -2.19]);
  put(head, box(0.6, 0.13, 0.42), GOLD, [sd * 0.56, 5.3, -2.0]);
});
// gold circlet + sunstone
put(head, box(1.66, 0.16, 1.46), GOLD2, [0, 4.8, -2.2]);
put(head, box(0.44, 0.44, 0.1), GOLD, [0, 4.88, -2.95], DIA);
put(head, box(0.28, 0.28, 0.12), SUN, [0, 4.88, -3.0], DIA);
put(head, box(0.11, 0.11, 0.06), CORE, [0, 4.88, -3.07], DIA);
// SUN-RAY FAN behind the ears
const CRC = [0, 4.85, -1.45];
for (let k = 0; k <= 8; k++) {
  const a = (k / 8) * Math.PI, c = Math.cos(a), s = Math.sin(a);
  put(head, box(0.3, 0.3, 0.14), GOLD2, [CRC[0] + c * 0.85, CRC[1] + s * 0.85, CRC[2]], [0, 0, a]);
  const len = k % 2 ? 0.55 : 0.9;
  put(head, box(0.16, len, 0.1), GOLD, [CRC[0] + c * (0.95 + len / 2), CRC[1] + s * (0.95 + len / 2), CRC[2]], [0, 0, a - Math.PI / 2]);
  if (k % 2 === 0) put(head, box(0.2, 0.2, 0.14), SUN, [CRC[0] + c * (1.0 + len), CRC[1] + s * (1.0 + len), CRC[2]], [0, 0, a + Math.PI / 4]);
}
// ---- THREE SUN TAILS (each its own sway): stepped bushy blocks, a gold ring, a glowing sun tip
[[-1, 'TailN', 0.0], [0, 'Tail', 1.1], [1, 'TailP', 2.2]].forEach(([sd, nm, ph]) => {
  const pos = (i) => (sd === 0 ? [0, 2.95 + 0.66 * i, 1.95 + 0.4 * i] : [sd * (0.28 + 0.3 * i), 2.9 + 0.6 * i, 1.9 + 0.28 * i]);
  const tl = joint(nm, pos(0), { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.8, phase: ph });
  const sz = [0.5, 0.72, 0.86, 0.8, 0.62], col = [FUR, FUR, FUR, FUR3, CRM];
  sz.forEach((w, i) => put(tl, box(w, w, w), col[i], pos(i), [-0.4, 0, -sd * 0.35]));
  put(tl, box(0.82, 0.14, 0.82), GOLD, pos(1), [-0.4, 0, -sd * 0.35]);
  const t = pos(4.9);
  put(tl, box(0.6, 0.6, 0.6), SUN, t, [Math.PI / 4, 0, Math.PI / 4]);
  put(tl, box(0.32, 0.32, 0.32), CORE, [t[0], t[1], t[2] - 0.2], [Math.PI / 4, 0, Math.PI / 4]);
  spire(tl, SUN2, [t[0], t[1] + 0.3, t[2]], 0.34, 0.75, [0, 1, 0.1], 3);
  [-1, 1].forEach((k) => spire(tl, SUN2, [t[0] + k * 0.25, t[1] + 0.1, t[2]], 0.22, 0.5, [k * 0.8, 1, 0], 3));
});
// ---- VFX (gentle: Legendary)
fx('Tail', [0, 6.3, 3.95], 'embers', { rate: 10, color: 0xffb31a, color2: 0xfff2a8, light: 4 });
fx('Head', [0, 5.5, -1.7], 'glitter', { rate: 8, color: 0xffd23a, color2: 0xffffff });
// ---- ITS OWN TRICKS
act('Solar Flare', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'TailN', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'TailP', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Triple Tail Blaze', 1.8, [
  { p: 'TailN', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'TailP', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.3, t1: 1.6 },
]);
act('Sunbeam Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.45, t1: 1.45 },
]);
act('Sunrise Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 7, t0: 0.6, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.3, t1: 2.2 },
]);
// ==== MODEL END
