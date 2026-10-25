// META {"name":"Secret Unicorn","rarity":"Mythic","egg":"Secret","anim":"Unicorn","accent":"#ff2ad4","bg":"#0c0812","cam":[10,7,-15],"look":[0,4.2,-0.4]}
// ==== MODEL START
// SECRET UNICORN v3 (Mythic, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A NIGHTMARE unicorn: a void-black warhorse
// (chest / barrel / rump) in spiked violet barding cut with glowing magenta runes - a chest plate with forward spikes,
// a thick saddle plate with a row of spine spikes, side skirts, rump plates. Its arched stepped neck is crowned by a
// mane of magenta hellfire (dark flame blocks with glowing cores). A long armoured skull, the muzzle angled down
// under a rune chanfron, narrow glowing almond slit eyes under iron brows, glowing nostrils and a dropped, fanged jaw
// glowing inside. From its brow rises a long stepped black horn wound with a burning magenta groove and a white-hot
// tip. Spiked greaves, black hooves licked by magenta flame, a hellfire tail, and a ring of floating rune shards
// spinning above its back.
const VOID = S(0x1d1726), VOID2 = S(0x120e18), VOID3 = S(0x2b2238), BARD = S(0x2f2640), BARD2 = S(0x1f1a2b);
const HORN = S(0x15111c), HOOF = S(0x0c0a10), TOOTH = S(0xd8cfe0), FIRE = S(0x7a0f5e), DARK = P(0x060409);
const MAG = G(0xff2ad4), MAG2 = G(0xff9cec), HOT = G(0xffe0f8);
const Q = Math.PI / 4;
// a hellfire tongue: a dark-magenta block with a glowing core, centred at c, tilted by rot
const flame = (parent, c, w, h, rot) => {
  put(parent, box(w, h, w * 0.85), FIRE, c, rot);
  put(parent, box(w * 0.45, h * 1.12, w * 0.42), MAG, c, rot);
};
// ---- BODY: deep chest, barrel, rump
put(root, box(2.0, 1.9, 1.3), VOID3, [0, 3.4, -1.15]);
put(root, box(1.9, 1.7, 1.4), VOID, [0, 3.25, 0.15]);
put(root, box(2.0, 1.8, 1.2), VOID, [0, 3.35, 1.4]);
// BARDING: chest plate with spikes + a rune, saddle plate, side skirts with runes, rump plates
put(root, box(1.7, 1.4, 0.2), BARD, [0, 3.4, -1.88]);
put(root, box(1.1, 0.9, 0.1), BARD2, [0, 3.4, -2.02]);
[[3.85, 0.4], [3.55, -0.4], [3.25, 0.4], [2.95, -0.4]].forEach(([y, r]) => put(root, box(0.06, 0.34, 0.05), MAG, [0, y, -2.09], [0, 0, r]));
[-1, 1].forEach((sd) => put(root, slope(0.2, 0.2, 0.5), BARD2, [sd * 0.55, 3.75, -2.2]));
put(root, slope(0.2, 0.2, 0.45), BARD2, [0, 2.95, -2.18]);
put(root, box(1.7, 0.4, 2.8), BARD, [0, 4.25, 0.3]); // saddle plate
[-1, 1].forEach((sd) => {
  put(root, box(0.12, 1.0, 2.4), BARD2, [sd * 1.02, 3.6, 0.15]); // side skirts
  [[3.9, -0.8, 0.5], [3.6, -0.35, -0.5], [3.8, 0.15, 0.5], [3.5, 0.6, -0.5], [3.75, 1.05, 0.5]].forEach(([y, z, r]) => put(root, box(0.05, 0.36, 0.06), MAG, [sd * 1.09, y, z], [r, 0, 0]));
  put(root, box(0.8, 0.5, 0.8), BARD, [sd * 0.6, 4.35, 1.55], [0, 0, -sd * 0.3]); // rump plates
  put(root, box(0.15, 0.55, 0.15), BARD2, [sd * 0.9, 4.75, 1.6], [0.3, 0, -sd * 0.6]);
});
// spine spikes along the saddle plate, glowing roots
[[-0.7, 0.6], [0.0, 0.7], [0.7, 0.6], [1.35, 0.5]].forEach(([z, l]) => {
  put(root, box(0.17, l, 0.17), BARD2, [0, 4.45 + l * 0.42, z + l * 0.2], [0.45, 0, 0]);
  put(root, box(0.2, 0.08, 0.2), MAG, [0, 4.48, z]);
});
// the arched neck, neck armour + hellfire mane
put(root, box(1.25, 1.1, 1.05), VOID3, [0, 4.55, -1.6], [-0.4, 0, 0]);
put(root, box(1.05, 1.05, 0.95), VOID3, [0, 5.25, -2.0], [-0.3, 0, 0]);
put(root, box(0.6, 0.9, 0.12), BARD, [0, 4.7, -2.25], [-0.4, 0, 0]); // crinet
for (let k = 0; k < 6; k++) {
  const u = k / 5;
  const p = [0, 4.85 + u * 1.05, -1.0 - u * 0.95];
  flame(root, [p[0], p[1] + 0.35, p[2] + 0.25], 0.32, 1.1 - u * 0.25, [0.65, 0, 0]);
  [-1, 1].forEach((sd) => flame(root, [sd * 0.3, p[1] + 0.15, p[2] + 0.2], 0.2, 0.75, [0.6, 0, -sd * 0.5]));
}
// ---- TAIL: a sweeping tail of hellfire tongues
const tail = joint('Tail', [0, 3.85, 2.0], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.6 });
put(tail, box(0.38, 0.38, 0.6), VOID2, [0, 3.9, 2.2], [-0.3, 0, 0]);
[[3.6, 2.55, 0.6, 0.85], [3.0, 2.95, 0.35, 0.8], [2.35, 3.15, 0.1, 0.7]].forEach(([y, z, r, h]) => {
  flame(tail, [0, y, z], 0.38, h, [r, 0, 0]);
  [-1, 1].forEach((sd) => flame(tail, [sd * 0.22, y - 0.05, z + 0.05], 0.2, h * 0.75, [r, 0, -sd * 0.5]));
});
// ---- LEGS: armoured legs (inside the body width), spiked greaves, black hooves licked by flame
[[-1.2, 'F'], [1.45, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.6;
    const top = fb === 'F' ? 2.95 : 3.0;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, top, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.6, 1.0, 0.7), VOID, [x, 2.45, z]);
    else put(L, box(0.58, 1.1, 0.85), VOID, [x, 2.45, z]);
    const zs = fb === 'B' ? z + 0.12 : z;
    put(L, box(0.42, 1.2, 0.42), VOID2, [x, 1.35, zs]);
    put(L, box(0.52, 0.75, 0.52), BARD, [x, 1.05, zs]); // greave
    put(L, slope(0.14, 0.14, 0.4), BARD2, [x, 1.3, zs - 0.45]);
    put(L, box(0.3, 0.12, 0.12), BARD2, [x + sd * 0.38, 1.2, zs]);
    put(L, box(0.06, 0.5, 0.04), MAG, [x, 1.05, zs - 0.28]);
    put(L, box(0.56, 0.4, 0.6), HOOF, [x, 0.2, zs - 0.03]);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => flame(L, [x + a * 0.26, 0.5, zs + b * 0.26], 0.14, 0.45, [-b * 0.4, 0, -a * 0.4]));
  });
});
// ---- HEAD: long armoured skull, muzzle angled down, rune chanfron, slit eyes, fanged jaw, the horn
const head = joint('Head', [0, 5.1, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
put(head, box(1.2, 1.0, 1.1), VOID3, [0, 5.8, -2.7]); // skull
put(head, box(0.85, 0.75, 1.1), VOID3, [0, 5.35, -3.5], [-0.45, 0, 0]); // long muzzle, angled down
put(head, box(0.7, 0.2, 0.9), VOID2, [0, 4.75, -3.35], [-0.2, 0, 0]); // dropped lower jaw
put(head, box(0.55, 0.15, 0.75), MAG, [0, 4.98, -3.3], [-0.3, 0, 0]); // glow in the open mouth
put(head, box(0.6, 0.12, 1.25), BARD, [0, 5.74, -3.69], [-0.45, 0, 0]); // chanfron
put(head, box(0.06, 0.04, 0.9), MAG, [0, 5.8, -3.72], [-0.45, 0, 0]);
[-1, 1].forEach((sd) => {
  [0.0, 0.3, 0.5].forEach((t, i) => {
    put(head, box(0.08, i === 0 ? 0.36 : 0.24, 0.08), TOOTH, [sd * 0.3, 4.92 - 0.435 * t - 0.1, -3.34 - 0.9 * t]);
    put(head, box(0.07, 0.18, 0.07), TOOTH, [sd * 0.26, 4.9 - t * 0.08, -3.1 - 0.75 * t]);
  });
  put(head, box(0.14, 0.08, 0.06), MAG2, [sd * 0.2, 5.15, -4.03], [0, 0, sd * 0.4]); // glowing nostrils
  // narrow glowing almond slit eyes under iron brows (inner ends low)
  put(head, box(0.44, 0.22, 0.06), DARK, [sd * 0.45, 5.95, -3.28], [0, 0, sd * 0.3]);
  put(head, box(0.36, 0.11, 0.05), MAG, [sd * 0.45, 5.94, -3.31], [0, 0, sd * 0.3]);
  put(head, box(0.12, 0.05, 0.04), HOT, [sd * 0.42, 5.93, -3.34], [0, 0, sd * 0.3]);
  put(head, box(0.62, 0.16, 0.32), BARD2, [sd * 0.45, 6.16, -3.24], [0, 0, sd * 0.45]);
  put(head, box(0.22, 0.65, 0.22), VOID2, [sd * 0.42, 6.55, -2.35], [0.5, 0, -sd * 0.3]); // swept-back ears
  put(head, box(0.12, 0.4, 0.06), BARD2, [sd * 0.42, 6.55, -2.48], [0.5, 0, -sd * 0.3]);
  put(head, slope(0.14, 0.2, 0.55), BARD2, [sd * 0.66, 5.6, -2.3], [0, Math.PI, 0]); // cheek spikes
  put(head, box(0.14, 0.45, 0.14), BARD2, [sd * 0.62, 6.3, -2.85], [0.5, 0, -sd * 0.7]); // brow spurs
});
// THE HORN: stepped black blocks wound with burning magenta bands, a white-hot tip
const HB = [0, 6.25, -3.0], HA = 0.555, hd = [0, Math.cos(HA), -Math.sin(HA)];
const at = (t) => [HB[0], HB[1] + hd[1] * t, HB[2] + hd[2] * t];
put(head, box(0.62, 0.14, 0.62), BARD, at(0.05), [-HA, Q, 0]);
[[0.35, 0.42, 0.7], [1.0, 0.34, 0.7], [1.6, 0.26, 0.6], [2.12, 0.17, 0.5]].forEach(([t, w, h], k) => {
  put(head, box(w, h, w), HORN, at(t), [-HA, k * 0.4, 0]);
  put(head, box(w + 0.05, 0.06, w + 0.05), MAG, at(t + h * 0.25), [-HA, k * 0.4, k % 2 ? 0.3 : -0.3]);
});
const HT = at(2.55);
put(head, box(0.1, 0.4, 0.1), HOT, HT, [-HA, 0, 0]);
// ---- THE RUNE HALO: floating rune shards spinning above its back
const RC = [0, 6.15, 0.3];
const halo = joint('Halo', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2;
  put(halo, box(0.62, 0.07, 0.07), MAG, [Math.cos(a) * 1.5, RC[1], RC[2] + Math.sin(a) * 1.5], [0, -a - Math.PI / 2, 0]);
}
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [Math.cos(a) * 1.5, RC[1] + (k % 2 ? 0.2 : -0.1), RC[2] + Math.sin(a) * 1.5];
  put(halo, box(0.3, 0.75, 0.3), BARD2, p, [0, -a + Q, 0]);
  put(halo, box(0.16, 0.3, 0.16), BARD2, [p[0], p[1] + 0.5, p[2]], [0, -a + Q, 0]);
  put(halo, box(0.07, 0.42, 0.2), MAG2, [p[0] + Math.cos(a) * 0.17, p[1], p[2] + Math.sin(a) * 0.17], [0, -a, 0]);
}
// ---- VFX
fx('body', [0, 5.2, -1.9], 'flame', { rate: 16, size: [0.5, 0.05], color: 0xff2ad4, color2: 0xffb0f0, light: 6 });
fx('Tail', [0, 3.0, 2.95], 'flame', { rate: 12, size: [0.45, 0.05], color: 0xff2ad4, color2: 0x7a0f5e });
fx('Head', HT, 'lightning', { rate: 10, color: 0xff6ae0, color2: 0xffffff, light: 4 });
fx('body', [0, 3.2, 0.2], 'aura', { onPart: true, rate: 4, color: 0xc01aa0, color2: 0x1a0420 });
// ---- ITS OWN TRICKS
act('Nightmare Rear', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0.2, t1: 1.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0.2, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.6, t1: 2.2 },
]);
act('Horn Impale', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0, t1: 1.7 },
]);
act('Hellfire Stomp', 2.0, [
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.25, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'Halo', k: 'lift', a: -0.6, c: 'bump', t0: 0.4, t1: 1.8 },
]);
act('Void Halo', 2.4, [
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Halo', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.4, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.3 },
]);
// ==== MODEL END
