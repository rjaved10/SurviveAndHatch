// META {"name":"Axolotl","rarity":"Mythic","egg":"Abyss","anim":"Slime","accent":"#ff3aa0","bg":"#08061a","cam":[8.5,5.5,-12.5],"look":[0,1.8,0.6]}
// ==== MODEL START
// AXOLOTL v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). The ABYSSAL AXOLOTL, a deep-trench horror crawling
// low: a long low abyss-black body (chest / middle / hips, a darker back, a violet belly) dotted with glowing cyan +
// pink bioluminescent blocks; bone armour plates with glowing pink cracks down its back and a spined dorsal fin
// (bone spines, dark membrane, a glowing edge). A huge flat stepped head split by a gaping MAW: a dark recess with a
// glowing cyan throat, needle fangs top and bottom; glaring glowing orb-slit eyes under heavy bone lids, a row of
// pink pit-eyes, bone brow horns and a glowing crack over the crown. Three pairs of block GILL fronds flare out like
// burning antlers, fringed with glowing pink filaments. Short splayed legs with webbed feet + black claws, a long
// stepped finned tail ending in a bone blade, and a crown of bone shards + abyss-lights spinning over it.
const SKIN = S(0x1e1530), SKIN2 = S(0x130d22), SKIN3 = S(0x2c2048), BELLY = S(0x3a2a5a), BONE = S(0x6a5f86), BONE2 = S(0x463d60);
const FANG = S(0xe8e2ff), CLAW = S(0x0c0814), FIN = S(0x3a1a4a), DARK = P(0x040208);
const PINK = G(0xff3aa0), PINK2 = G(0xffb0dc), CYAN = G(0x3affe8), CYAN2 = G(0xc8fff8);
const Q = Math.PI / 4;
// ---- BODY: long and low, belly near the ground
put(root, box(2.2, 1.5, 1.4), SKIN, [0, 1.6, -0.7]);
put(root, box(2.3, 1.55, 1.4), SKIN, [0, 1.6, 0.6]);
put(root, box(2.0, 1.35, 1.1), SKIN, [0, 1.55, 1.75]);
put(root, box(1.7, 0.14, 2.55), SKIN2, [0, 2.32, -0.08]); // darker back
put(root, box(1.8, 0.14, 3.4), BELLY, [0, 0.86, 0.5]);
// bioluminescent spots along the flanks
[-1, 1].forEach((sd) => {
  [[1.13, 1.9, -1.0, CYAN], [1.13, 1.5, -0.45, PINK], [1.18, 1.85, 0.25, PINK], [1.18, 1.4, 0.75, CYAN], [1.18, 1.95, 1.05, CYAN], [1.03, 1.7, 1.6, PINK], [1.03, 1.3, 2.0, CYAN]].forEach(([x, y, z, m], i) => {
    const s = i % 2 ? 0.14 : 0.18;
    put(root, box(0.06, s, s), m, [sd * x, y, z]);
  });
});
// BONE ARMOUR PLATES down the back with glowing cracks
[[-1.0, 1.4, 2.45], [-0.1, 1.5, 2.45], [0.8, 1.4, 2.45], [1.65, 1.2, 2.28]].forEach(([z, w, y], k) => {
  put(root, box(w, 0.2, 0.62), k % 2 ? BONE2 : BONE, [0, y, z]);
  [-1, 1].forEach((sd) => put(root, box(0.36, 0.05, 0.07), PINK, [sd * 0.38, y + 0.11, z + 0.05], [0, sd * 0.6, 0]));
});
// the spined dorsal fin: bone spines leaning back, a dark membrane, a glowing edge
[[-1.2, 0.8], [-0.65, 0.95], [-0.1, 1.0], [0.45, 0.9], [1.0, 0.8], [1.55, 0.65]].forEach(([z, len], k) => {
  const y = k === 5 ? 2.36 : 2.53;
  put(root, box(0.14, len, 0.14), BONE, [0, y + len * 0.45, z + len * 0.22], [0.45, 0, 0]);
  put(root, box(0.06, len * 0.65, 0.5), FIN, [0, y + len * 0.3, z + 0.25]);
  put(root, box(0.08, 0.08, 0.56), PINK, [0, y + len * 0.66, z + 0.3]);
});
// ---- LEGS: short, splayed, webbed clawed feet
[[-0.8, 'F'], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 1.0, 1.25, z], { type: 'leg', phase: sd });
    put(L, box(1.0, 0.55, 0.6), SKIN3, [sd * 1.35, 1.15, z], [0, 0, -sd * 0.4]);
    put(L, box(0.48, 0.85, 0.5), SKIN3, [sd * 1.82, 0.55, z - 0.1]);
    put(L, box(0.16, 0.16, 0.06), CYAN, [sd * 1.82, 0.8, z - 0.37]);
    put(L, box(0.14, 0.5, 0.14), BONE, [sd * 1.55, 1.55, z + 0.1], [0.5, 0, -sd * 0.5]); // elbow spine
    put(L, box(0.95, 0.12, 0.85), FIN, [sd * 1.95, 0.06, z - 0.35]); // web
    [-1, 0, 1].forEach((c) => put(L, slope(0.13, 0.14, 0.4), CLAW, [sd * 1.95 + c * 0.3, 0.07, z - 0.95]));
  });
});
// ---- TAIL: long, stepped, finned top + bottom, tipped with a bone blade
const tail = joint('Tail', [0, 1.6, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 1.8 });
[[1.35, 1.1, 2.75, 1.55], [0.98, 0.85, 3.65, 1.5], [0.66, 0.6, 4.5, 1.42]].forEach(([w, h, z, y], i) => {
  put(tail, box(w, h, 0.95), SKIN, [0, y, z]);
  put(tail, box(w * 0.7, 0.1, 0.9), SKIN2, [0, y + h / 2 + 0.02, z]);
  const fh = 0.75 - i * 0.12;
  put(tail, box(0.06, fh, 0.95), FIN, [0, y + h / 2 + fh / 2 - 0.05, z + 0.05]);
  put(tail, box(0.08, 0.08, 0.95), PINK, [0, y + h / 2 + fh - 0.06, z + 0.05]);
  put(tail, box(0.06, fh * 0.6, 0.9), FIN, [0, y - h / 2 - fh * 0.3 + 0.05, z + 0.05]);
  [-1, 1].forEach((sd) => put(tail, box(0.06, 0.14, 0.14), i % 2 ? PINK : CYAN, [sd * (w / 2 + 0.02), y, z]));
});
put(tail, slope(0.24, 0.55, 1.1), BONE, [0, 1.42, 5.45], [0, Math.PI, 0]);
put(tail, slope(0.14, 0.3, 0.6), BONE2, [0, 1.78, 5.05], [-0.5, Math.PI, 0]);
put(tail, slope(0.14, 0.3, 0.6), BONE2, [0, 1.06, 5.05], [0.5, Math.PI, 0]);
// ---- HEAD: huge, flat and wide; a gaping maw of needle fangs over a glowing throat; glaring eyes
const head = joint('Head', [0, 1.9, -1.45], { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 0.9 });
put(head, box(3.0, 1.1, 2.0), SKIN, [0, 2.1, -2.3]);
put(head, box(2.4, 0.36, 1.6), SKIN3, [0, 2.8, -2.2]);
put(head, box(2.7, 0.4, 1.8), BELLY, [0, 1.1, -2.35]); // lower jaw
put(head, box(2.8, 0.3, 1.0), DARK, [0, 1.42, -2.0]); // the maw recess
put(head, box(1.4, 0.2, 0.1), CYAN, [0, 1.42, -2.55]); // glowing throat
put(head, box(0.6, 0.12, 0.08), CYAN2, [0, 1.42, -2.62]);
for (let k = -6; k <= 6; k++) {
  const x = k * 0.21;
  put(head, box(0.08, k % 2 ? 0.2 : 0.3, 0.08), FANG, [x, k % 2 ? 1.47 : 1.42, -3.2 + Math.abs(k) * 0.01]);
  if (k % 2 === 0 && Math.abs(k) < 6) put(head, box(0.07, 0.2, 0.07), FANG, [x + 0.1, 1.38, -3.15]);
}
// heavy bone brow, glaring orb-slit eyes under bone lids, a row of pink pit-eyes, brow horns
put(head, box(2.7, 0.22, 0.4), BONE2, [0, 2.72, -3.12]);
[-1, 1].forEach((sd) => {
  put(head, box(0.6, 0.48, 0.08), BONE2, [sd * 1.0, 2.3, -3.32]);
  put(head, box(0.46, 0.3, 0.06), CYAN, [sd * 1.0, 2.28, -3.37], [0, 0, sd * 0.2]);
  put(head, box(0.1, 0.28, 0.05), DARK, [sd * 0.97, 2.28, -3.41]);
  put(head, box(0.06, 0.06, 0.04), CYAN2, [sd * 1.08, 2.33, -3.43]);
  put(head, box(0.72, 0.2, 0.32), BONE2, [sd * 1.0, 2.55, -3.36], [0, 0, sd * 0.3]);
  [0, 1, 2].forEach((k) => put(head, box(0.1, 0.1, 0.05), PINK, [sd * (0.18 + k * 0.17), 2.1 + k * 0.03, -3.33]));
  put(head, box(0.18, 0.6, 0.18), BONE, [sd * 1.2, 3.1, -2.7], [0.3, 0, -sd * 0.5]); // brow horns
});
[[-0.6, -2.5, 0.5], [-0.15, -2.2, -0.4], [0.3, -2.45, 0.5], [0.7, -2.1, -0.4]].forEach(([x, z, r]) => put(head, box(0.5, 0.05, 0.08), PINK, [x, 3.0, z], [0, r, 0])); // glowing crack
// ---- GILLS: three block fronds per side flaring out like burning antlers, glowing filaments
const gillTips = [];
[-1, 1].forEach((sd) => {
  const G0 = [sd * 1.25, 2.35, -1.6];
  const Gj = joint(sd < 0 ? 'GillN' : 'GillP', G0, { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.2, phase: sd });
  put(Gj, box(0.6, 0.65, 0.65), SKIN3, [sd * 1.5, 2.4, -1.6]);
  [[0.95, 0.1, 1.7], [0.3, 0.3, 1.9], [-0.3, 0.45, 1.6]].forEach(([phi, dz, len], k) => {
    const c = Math.cos(phi), s = Math.sin(phi);
    const at = (d) => [sd * (1.6 + c * d), 2.45 + s * d, -1.6 + dz * d];
    const R = [0, 0, sd * phi];
    for (let i = 1; i <= 3; i++) {
      const d = len * i / 3.2, w = 0.3 - i * 0.05;
      put(Gj, box(len / 3 + 0.12, w, w), SKIN2, at(d), R);
      [1, -1].forEach((s2) => {
        const off = V(0, s2 * (w / 2 + 0.14), 0).applyEuler(new T.Euler(0, 0, R[2]));
        const p = at(d);
        put(Gj, box(0.08, 0.28 - i * 0.03, 0.08), i % 2 ? PINK : PINK2, [p[0] + off.x, p[1] + off.y, p[2]], R);
      });
    }
    const tip = at(len * 1.1);
    put(Gj, box(0.32, 0.14, 0.14), PINK, tip, R);
    gillTips.push(tip);
  });
});
// ---- ABYSS CROWN: bone shards + glowing abyss-lights drifting round above it
const AC = [0, 4.1, -0.3];
const crown = joint('Crown', AC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.8 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2, R = 1.9;
  const p = [Math.cos(a) * R, AC[1] + (k % 2 ? 0.3 : -0.1), AC[2] + Math.sin(a) * R];
  if (k % 2) {
    put(crown, box(0.34, 0.34, 0.34), k % 4 === 1 ? CYAN : PINK, p, [Q, 0, Q]);
    put(crown, box(0.6, 0.08, 0.6), BONE2, p, [0, Q, 0]);
  } else {
    put(crown, box(0.3, 0.9, 0.3), BONE, [p[0], p[1] + 0.1, p[2]], [0, Q, 0]);
    put(crown, box(0.18, 0.35, 0.18), BONE, [p[0], p[1] + 0.7, p[2]], [0, Q, 0]);
    put(crown, box(0.2, 0.4, 0.2), BONE2, [p[0], p[1] - 0.5, p[2]], [0, Q, 0]);
  }
}
// ---- VFX
fx('body', [0, 1.8, 0.4], 'bubbles', { onPart: true, rate: 8, color: 0xbff4ff, color2: 0xffffff });
fx('GillP', gillTips[4], 'souls', { rate: 8, color: 0xff3aa0, color2: 0x8a1a6a, light: 5 });
fx('Head', [0, 1.3, -3.3], 'drip', { rate: 5, color: 0x3affe8, color2: 0x0a8a7a, light: 4 });
fx('body', [0, 1.6, 0.4], 'aura', { onPart: true, rate: 4, color: 0x8a2aff, color2: 0x12062a });
// ---- ITS OWN TRICKS
act('Abyss Maw', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.4, t1: 1.9 },
  { p: 'GillN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'GillP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Gill Flare', 2.0, [
  { p: 'GillN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'GillP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 4, t0: 0, t1: 1.8 },
  { p: 'Crown', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Crown', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 1.8 },
]);
act('Tail Lash', 1.8, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.8, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Deep Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.45, t1: 1.15 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.15 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 1.0, t1: 1.5 },
]);
// ==== MODEL END
