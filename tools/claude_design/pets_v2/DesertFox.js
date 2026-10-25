// META {"name":"Desert Fox","rarity":"Epic","egg":"Desert","anim":"Fox","accent":"#3ff5e6","bg":"#2a2014","cam":[5.5,4.2,-10],"look":[0,2.7,0.3]}
// ==== MODEL START
// DESERT FOX v3 (Epic, Desert) - BLOCK BUILT (BLOCK_GUIDE.md). A slim, leggy sand-gold fennec: chest / middle / hips
// with a darker saddle, a cream bib + belly, a neck; a skull with a darker brow, a narrow tapering cream snout (a
// slope roof + two steps), cream cheek ruffs, wide flat eyes with GLOWING turquoise irises and dark tear lines, and
// ENORMOUS stepped triangular ears (pink inside, dark tips) wearing gold cuffs hung with glowing turquoise gems.
// Desert-treasure jewellery: a gold collar set with turquoise stones and a glowing sun-disc pendant, a glowing gem
// diamond on its brow, gold anklets with glowing studs on dark socks. A huge bushy stepped tail sweeps up behind,
// ringed in glowing turquoise before its dark tip.
const SAND = S(0xe3a457), SAND2 = S(0xc4843a), SAND3 = S(0xf0bd72), CRM = S(0xf6dcae), CRM2 = S(0xe8c48c);
const DARK = S(0x6e3f20), GOLD = S(0xf2b93a), GOLD2 = S(0xc98b1e), TURQ = S(0x2fbfb0);
const WHT = P(0xffffff), BLK = P(0x24160e), MTH = P(0x3a2214), PNK = P(0xf2b8a0);
const GEM = G(0x3ff5e6), SUN = G(0xffc23a);
// BODY: chest, middle, hips, a darker saddle, cream bib + belly, a neck
put(root, box(1.15, 1.0, 0.75), SAND, [0, 1.9, -0.45]);
put(root, box(1.05, 0.9, 0.95), SAND, [0, 1.88, 0.35]);
put(root, box(1.15, 0.95, 0.65), SAND, [0, 1.9, 1.05]);
put(root, box(0.85, 0.14, 2.05), SAND2, [0, 2.38, 0.35]);
put(root, box(0.8, 0.12, 1.7), CRM, [0, 1.42, 0.3]);
put(root, box(0.8, 0.75, 0.1), CRM, [0, 1.85, -0.86]);
put(root, box(0.8, 0.75, 0.55), SAND, [0, 2.45, -0.7]); // neck
// COLLAR: gold band, turquoise stones, a gold sunburst with a glowing sun disc
put(root, box(0.9, 0.18, 0.65), GOLD, [0, 2.32, -0.72]);
[-0.28, 0, 0.28].forEach((x) => put(root, box(0.13, 0.13, 0.06), TURQ, [x, 2.32, -1.07]));
put(root, box(0.05, 0.2, 0.05), GOLD2, [0, 2.18, -0.98]);
put(root, box(0.42, 0.42, 0.06), GOLD, [0, 1.9, -0.94], [0, 0, Math.PI / 4]);
put(root, box(0.28, 0.28, 0.06), SUN, [0, 1.9, -0.98]);
// HEAD
const head = joint('Head', [0, 2.6, -0.8], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.6 });
put(head, box(1.3, 1.05, 1.05), SAND, [0, 3.1, -1.15]);
put(head, box(1.36, 0.2, 0.3), SAND2, [0, 3.55, -1.58]); // brow
put(head, box(0.2, 0.2, 0.06), GEM, [0, 3.55, -1.76], [0, 0, Math.PI / 4]); // glowing brow diamond
put(head, slope(0.5, 0.26, 0.42), SAND3, [0, 3.14, -1.86]); // snout roof
put(head, box(0.62, 0.38, 0.5), CRM, [0, 2.85, -1.9]); // muzzle
put(head, box(0.4, 0.3, 0.3), CRM2, [0, 2.86, -2.25]); // muzzle tip
put(head, box(0.24, 0.16, 0.12), BLK, [0, 2.96, -2.42]); // nose
put(head, box(0.5, 0.16, 0.45), CRM, [0, 2.62, -1.92]); // jaw
put(head, box(0.42, 0.04, 0.05), MTH, [0, 2.71, -2.18]); // firm mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.36, 0.5, 0.55), CRM, [sd * 0.62, 2.8, -1.42]); // cheek ruffs
  // wide flat eyes, glowing turquoise iris, dark pupil tucked in
  put(head, box(0.44, 0.28, 0.06), WHT, [sd * 0.36, 3.24, -1.71]);
  put(head, box(0.22, 0.24, 0.06), GEM, [sd * 0.29, 3.22, -1.745]);
  put(head, box(0.09, 0.18, 0.05), BLK, [sd * 0.26, 3.22, -1.78]);
  put(head, box(0.05, 0.05, 0.04), WHT, [sd * 0.33, 3.29, -1.8]);
  put(head, box(0.06, 0.3, 0.05), DARK, [sd * 0.44, 2.98, -1.71], [0, 0, sd * 0.4]); // dark tear lines
});
// ENORMOUS EARS (twitch): stepped blocks tapering up and out, pink inside, dark tips, gold cuff + glowing gem
[-1, 1].forEach((sd) => {
  const B = [sd * 0.42, 3.55, -1.15], th = -sd * 0.45, ex = sd * Math.sin(0.45), ey = Math.cos(0.45);
  const at = (t, dz) => [B[0] + ex * t, B[1] + ey * t, B[2] + (dz || 0)];
  const R = [0, 0, th];
  const e = joint(sd < 0 ? 'EarN' : 'EarP', B, { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.2, phase: sd });
  put(e, box(0.78, 0.6, 0.3), SAND, at(0.3), R);
  put(e, box(0.62, 0.6, 0.28), SAND, at(0.85), R);
  put(e, box(0.46, 0.5, 0.26), SAND, at(1.38), R);
  put(e, box(0.32, 0.4, 0.24), DARK, at(1.8), R);
  put(e, box(0.16, 0.26, 0.2), DARK, at(2.1), R);
  put(e, box(0.46, 0.9, 0.05), PNK, at(0.75, -0.17), R); // pink inside
  put(e, box(0.28, 0.5, 0.05), PNK, at(1.38, -0.155), R);
  put(e, box(0.84, 0.16, 0.36), GOLD, at(0.62), R); // gold cuff
  const c = at(0.62);
  put(e, box(0.05, 0.28, 0.05), GOLD2, [c[0] + sd * 0.42, c[1] - 0.22, c[2] - 0.1]);
  put(e, box(0.16, 0.16, 0.16), GEM, [c[0] + sd * 0.42, c[1] - 0.42, c[2] - 0.1], [Math.PI / 4, 0, Math.PI / 4]);
});
// LEGS: slim + springy, dark socks, gold anklets with glowing studs
[[-0.5, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * (fb === 'F' ? 0.28 : 0.42); // front legs 0.1+ inside the chest, back haunches proud of the hips
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, fb === 'F' ? 1.72 : 1.99, z], { type: 'leg', phase: sd });
    if (fb === 'F') {
      put(L, box(0.38, 0.55, 0.42), SAND, [x, 1.45, z]);
      put(L, box(0.32, 0.62, 0.32), SAND2, [x, 0.85, z]);
    } else {
      put(L, box(0.5, 0.78, 0.62), SAND, [x, 1.6, z]);
      put(L, box(0.34, 0.6, 0.34), SAND2, [x, 0.92, z + 0.06]);
    }
    put(L, box(0.35, 0.45, 0.35), DARK, [x, 0.36, z]);
    put(L, box(0.42, 0.1, 0.42), GOLD, [x, 0.6, z]);
    put(L, box(0.1, 0.08, 0.05), GEM, [x, 0.6, z - 0.235]);
    put(L, box(0.4, 0.16, 0.5), DARK, [x, 0.08, z - 0.06]);
  });
});
// TAIL: a huge bushy stepped brush curving up, a glowing turquoise ring, a dark tip
const tail = joint('Tail', [0, 2.0, 1.35], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
put(tail, box(0.45, 0.45, 0.55), SAND, [0, 2.1, 1.55], [-0.5, 0, 0]);
put(tail, box(0.7, 0.7, 0.7), SAND, [0, 2.5, 1.95], [-0.3, 0, 0]);
put(tail, box(0.88, 0.85, 0.8), SAND, [0, 3.05, 2.2], [-0.1, 0, 0]);
put(tail, box(0.6, 0.6, 0.06), CRM, [0, 3.0, 2.64], [-0.1, 0, 0]); // cream underside
put(tail, box(0.82, 0.62, 0.76), SAND3, [0, 3.62, 2.26]);
put(tail, box(0.88, 0.14, 0.82), GEM, [0, 3.95, 2.26]);
put(tail, box(0.62, 0.55, 0.6), DARK, [0, 4.24, 2.22]);
put(tail, box(0.34, 0.3, 0.34), DARK, [0, 4.6, 2.18]);
// ---- ITS OWN TRICKS
act('Sand Dive', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'hold', t0: 0.75, t1: 1.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.6, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.6, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 1.1, t1: 1.9 },
]);
act('Big Ears Listen', 2.0, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 1.0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'hold', t0: 1.0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
act('Mirage Spin', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.5 },
]);
act('Desert Howl', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.15, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.6, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.0 },
]);
// ==== MODEL END
