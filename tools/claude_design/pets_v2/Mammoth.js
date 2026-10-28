// META {"name":"Mammoth","rarity":"Legendary","egg":"Frozen","anim":"Bear","accent":"#8feaff","bg":"#141c2a","cam":[8,6.2,-14],"look":[0,3.5,0]}
// ==== MODEL START
// MAMMOTH v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A huge shaggy chestnut mammoth: high shoulders / middle /
// hips with a hanging fringe of shaggy fur blocks, a stepped mohawk of brown blocks with white frosty tips, a big
// head with a heavy shaggy brow, small glowing ice-blue eyes sunk under it, flappy two-tone ears, a stepped curling
// block trunk with skin bands and giant ivory block tusks with gold rings + glowing gems. On its back: a royal blue
// saddle blanket with gold trim, glowing frost runes + gold tassels, a gold plinth with a cluster of glowing ice
// crystals, and a floating ice shard spinning inside a gold ring. Frost-glow toenails.
const FUR = S(0x8a4a2a), FUR2 = S(0x6b3620), FUR3 = S(0xa8623a), SKIN = S(0x7a4a36), SKIN2 = S(0x5e3828);
const TUSK = S(0xf3ecd8), TUSK2 = S(0xdcd2b8), WHITE = S(0xeef3fb), GOLD = S(0xf2b93a), GOLD2 = S(0xc98b1e);
const BLUE = S(0x2f5fae), BLUE2 = S(0x234a8a), EARIN = P(0xd98a8a), SOCK = P(0x1a0e08), SHINE = P(0xffffff);
const ICEG = G(0x8feaff), ICEG2 = G(0x5fd0ff), RUNE = G(0x7ff6ff), NAIL = G(0xc9f7ff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// an ice crystal: a square prism turned 45 deg + a diamond point on top
const xtal = (parent, at, h, w, mat) => {
  put(parent, box(w, h, w), mat, [at[0], at[1] + h / 2, at[2]], [0, Math.PI / 4, 0]);
  put(parent, box(w * 0.72, w * 0.72, w * 0.72), mat, [at[0], at[1] + h, at[2]], [Math.PI / 4, 0, Math.PI / 4]);
};
// BODY: high shoulders, middle, hips; a darker underside
put(root, box(3.5, 3.1, 1.7), FUR, [0, 3.6, -1.25]);
put(root, box(3.3, 2.7, 1.8), FUR, [0, 3.35, 0.4]);
put(root, box(3.1, 2.5, 1.6), FUR, [0, 3.25, 1.95]);
put(root, box(2.6, 0.2, 4.6), FUR2, [0, 1.95, 0.35]);
// shaggy fringe: blocks hanging off the lower edge all round, three shades
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 10; k++) {
    const z = -1.95 + k * 0.48, w = sd * (z < -0.4 ? 1.78 : z < 1.15 ? 1.68 : 1.58);
    // (every other block 0.04 further out: neighbours overlap a little and their outer faces were in one plane)
    put(root, box(0.3, 1.25 + (k % 3) * 0.15, 0.54), [FUR2, FUR3, FUR][k % 3], [w + sd * (k % 2) * 0.04, 2.35 - (k % 3) * 0.08, z]);
    // a second layer higher up (not under the saddle any more: there it was stuck through the blanket + gold hem)
    if (z + 0.2 < -0.7 || z + 0.2 > 1.5) put(root, box(0.2, 0.9, 0.4), [FUR3, FUR, FUR2][k % 3], [w * 1.02 + sd * (k % 2) * 0.04, 3.3, z + 0.2]);
  }
});
for (let k = 0; k < 6; k++) put(root, box(0.5, 1.1 + (k % 2) * 0.2, 0.3), k % 2 ? FUR2 : FUR3, [-1.25 + k * 0.5, 2.4, 2.83]); // back fringe (sunk less deep into the hips)
// mohawk: stepped brown blocks from the brow down the neck, white frosty tips
[[-2.55, 5.6, 0.75], [-2.05, 5.55, 0.7], [-1.55, 5.4, 0.62], [-1.05, 5.25, 0.52], [-0.6, 5.0, 0.42]].forEach(([z, y, h], i) => {
  put(root, box(0.55, h, 0.45), i % 2 ? FUR3 : FUR2, [0, y, z], [-0.25, 0, 0]);
  put(root, box(0.4, 0.22, 0.34), WHITE, [0, y + h / 2 + 0.06, z + 0.06], [-0.25, 0, 0]);
  if (i < 3) [-1, 1].forEach((sd) => put(root, box(0.3, h * 0.7, 0.35), FUR3, [sd * 0.38, y - 0.1, z + 0.1], [-0.25, 0, sd * 0.3]));
});
// SADDLE: royal blue blanket, gold trim, glowing frost runes, gold tassels
put(root, box(2.6, 0.3, 2.0), BLUE, [0, 4.82, 0.4]);
put(root, box(2.66, 0.1, 2.06), GOLD, [0, 4.98, 0.4]);
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 1.7, 2.0), BLUE, [sd * 1.73, 3.95, 0.4]);
  put(root, box(0.1, 1.2, 1.5), BLUE2, [sd * 1.82, 3.95, 0.4]);
  put(root, box(0.18, 0.14, 2.06), GOLD, [sd * 1.75, 3.08, 0.4]); // gold hem
  // a glowing rune: a diamond + four bars
  put(root, box(0.06, 0.32, 0.32), RUNE, [sd * 1.88, 3.95, 0.4], [Math.PI / 4, 0, 0]);
  [[0, 0.42], [0, -0.42]].forEach(([dy, dz]) => put(root, box(0.06, 0.06, 0.24), RUNE, [sd * 1.88, 3.95 + dy, 0.4 + dz]));
  [[0.42, 0], [-0.42, 0]].forEach(([dy]) => put(root, box(0.06, 0.24, 0.06), RUNE, [sd * 1.88, 3.95 + dy, 0.4]));
  [-0.55, 1.35].forEach((z) => {
    put(root, box(0.08, 0.35, 0.08), GOLD2, [sd * 1.78, 2.85, z]);
    put(root, box(0.2, 0.2, 0.2), GOLD, [sd * 1.78, 2.62, z]);
  });
});
// gold plinth + ice crystal cluster
put(root, box(1.2, 0.3, 1.2), GOLD, [0, 5.15, 0.4]);
put(root, box(0.9, 0.12, 0.9), GOLD2, [0, 5.35, 0.4]);
xtal(root, [0, 5.3, 0.4], 1.2, 0.42, ICEG);
xtal(root, [0.38, 5.3, 0.2], 0.75, 0.3, ICEG2);
xtal(root, [-0.38, 5.3, 0.2], 0.75, 0.3, ICEG2);
xtal(root, [0.25, 5.3, 0.72], 0.6, 0.26, ICEG);
xtal(root, [-0.25, 5.3, 0.72], 0.55, 0.26, ICEG);
// the floating ice shard spinning inside a gold ring
const shard = joint('Shard', [0, 7.6, 0.4], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
put(shard, box(0.42, 0.9, 0.42), ICEG, [0, 7.55, 0.4], [0, Math.PI / 4, 0]);
put(shard, box(0.32, 0.32, 0.32), ICEG, [0, 8.05, 0.4], [Math.PI / 4, 0, Math.PI / 4]);
put(shard, box(0.32, 0.32, 0.32), ICEG, [0, 7.05, 0.4], [Math.PI / 4, 0, Math.PI / 4]);
[[0, 0.65, 1.4, 0.12], [0, -0.65, 1.4, 0.12], [0.65, 0, 0.12, 1.4], [-0.65, 0, 0.12, 1.4]].forEach(([x, z, sx, sz]) => put(shard, box(sx, 0.12, sz), GOLD, [x, 7.55, 0.4 + z]));
// LEGS: thick pillars, a fur cuff, broad feet, glowing frost toenails
[[-1.2, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    // legs vs body (BLOCK_GUIDE rule 8): front pillars 0.15 inside the shoulders, back pillars proud of the hips
    const x = sd * (fb === 'F' ? 1.05 : 1.1), w = fb === 'F' ? 1.1 : 1.2;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.5, z], { type: 'leg', phase: sd });
    put(L, box(w, 2.1, w), FUR2, [x, 1.45, z]);
    put(L, box(1.36, 0.45, 1.36), FUR3, [x, 0.75, z]);
    put(L, box(1.3, 0.38, 1.3), SKIN2, [x, 0.19, z]);
    [-0.38, 0, 0.38].forEach((dx) => put(L, box(0.28, 0.24, 0.12), NAIL, [x + dx, 0.14, z - 0.66]));
  });
});
// HEAD (nods): big skull, shaggy brow, bare face, sunk glowing eyes, gold brow band + gem, tusks
const head = joint('Head', [0, 4.3, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
put(head, box(2.4, 2.2, 1.7), FUR, [0, 4.6, -2.65]);
put(head, box(2.0, 0.5, 1.4), FUR3, [0, 5.85, -2.6]); // dome
put(head, box(1.8, 1.4, 0.3), SKIN, [0, 4.35, -3.55]); // bare face
put(head, box(1.3, 0.8, 0.3), SKIN, [0, 3.6, -3.5]); // lower face
put(head, box(2.3, 0.42, 0.55), FUR2, [0, 5.15, -3.55]); // heavy shaggy brow
[-0.8, -0.3, 0.2, 0.7].forEach((x, i) => put(head, box(0.42, 0.3 + (i % 2) * 0.1, 0.3), FUR3, [x + 0.05, 5.0, -3.82])); // brow fringe
put(head, box(2.36, 0.14, 0.1), GOLD, [0, 5.42, -3.86]); // gold brow band
put(head, box(0.32, 0.32, 0.32), ICEG, [0, 5.58, -3.9], [Math.PI / 4, 0, Math.PI / 4]);
put(head, box(0.3, 0.18, 0.14), GOLD2, [0, 5.42, -3.92]); // (0.18: its top + bottom were in the band's planes)
[-1, 1].forEach((sd) => {
  put(head, box(0.62, 0.4, 0.06), SOCK, [sd * 0.5, 4.55, -3.72]); // deep eye socket
  put(head, box(0.3, 0.28, 0.06), ICEG, [sd * 0.4, 4.53, -3.755]); // glowing iris, tucked in
  put(head, box(0.08, 0.08, 0.04), SHINE, [sd * 0.45, 4.6, -3.79]);
  // tusks: down, forward, out and up, with a gold ring + gem
  const tp = [[sd * 0.6, 3.75, -3.5], [sd * 0.78, 3.05, -4.0], [sd * 1.15, 2.6, -4.55], [sd * 1.7, 2.8, -4.9], [sd * 2.0, 3.45, -4.7]];
  for (let i = 0; i < tp.length - 1; i++) bar(head, tp[i], tp[i + 1], 0.46 - i * 0.08, 0.46 - i * 0.08, i % 2 ? TUSK2 : TUSK, 0.18);
  bar(head, tp[2], [tp[2][0] + (tp[3][0] - tp[2][0]) * 0.3, tp[2][1] + (tp[3][1] - tp[2][1]) * 0.3, tp[2][2] + (tp[3][2] - tp[2][2]) * 0.3], 0.44, 0.44, GOLD, 0.05);
  put(head, box(0.2, 0.2, 0.2), ICEG, [tp[2][0] + sd * 0.1, tp[2][1] + 0.28, tp[2][2] - 0.1], [Math.PI / 4, 0, Math.PI / 4]);
});
// EARS (flap): a big skin slab swept back, pink inside, a fur fringe on top
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 1.3, 4.6, -2.3], { type: 'move', axis: [0, 1, 0], amp: 0.15, speed: 1.6, phase: sd });
  put(e, box(1.0, 1.3, 0.22), SKIN, [sd * 1.55, 4.5, -2.1], [0, -sd * 0.7, 0]);
  put(e, box(0.7, 0.5, 0.22), SKIN2, [sd * 1.62, 3.7, -2.05], [0, -sd * 0.7, 0]); // lower lobe
  put(e, box(0.6, 0.85, 0.06), EARIN, [sd * 1.6, 4.45, -2.22], [0, -sd * 0.7, 0]);
  put(e, box(1.05, 0.32, 0.32), FUR3, [sd * 1.55, 5.2, -2.1], [0, -sd * 0.7, 0]);
});
// TRUNK (sways + curls): stepped blocks, skin bands
const trunk = joint('Trunk', [0, 4.0, -3.5], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.2 });
const tk = [[0, 4.0, -3.55], [0, 3.3, -3.95], [0, 2.5, -4.1], [0, 1.85, -3.9], [0, 1.55, -3.5]];
for (let i = 0; i < tk.length - 1; i++) {
  bar(trunk, tk[i], tk[i + 1], 0.85 - i * 0.12, 0.8 - i * 0.12, SKIN, 0.2);
  bar(trunk, tk[i], tk[i + 1], 0.9 - i * 0.12, 0.85 - i * 0.12, SKIN2, -0.55);
}
put(trunk, box(0.5, 0.3, 0.45), SKIN2, [0, 1.5, -3.4]);
// TAIL (swishes)
const tail = joint('Tail', [0, 3.6, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.2 });
bar(tail, [0, 3.6, 2.6], [0, 2.7, 3.0], 0.32, 0.32, FUR2);
put(tail, box(0.5, 0.7, 0.5), FUR3, [0, 2.4, 3.05]);
put(tail, box(0.3, 0.3, 0.3), WHITE, [0, 2.0, 3.05]);
// ---- ITS OWN TRICKS
act('Trunk Trumpet', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0.15, t1: 2.25 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 6, t0: 0.6, t1: 1.9 },
  { p: 'EarN', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'EarP', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Ear Flap', 1.8, [
  { p: 'EarN', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'EarP', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.8 },
]);
act('Glacier Stomp', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.9, t1: 1.5 },
  { p: 'Shard', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.85, t1: 1.9 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.85, t1: 1.8 },
]);
act('Snow Spray', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Trunk', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'hold', t0: 0.5, t1: 2.1 },
  { p: 'Trunk', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 1.5, t0: 0.5, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 1.5, t0: 0.5, t1: 2.1 },
]);
// ==== MODEL END
