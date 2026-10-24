// META {"name":"Fire Fox","rarity":"Epic","egg":"Volcano","anim":"Fox","accent":"#ff7a1a","bg":"#2a1410","cam":[5,3.6,-8.5],"look":[0,2.0,0.3]}
// ==== MODEL START
// FIRE FOX v3 (Epic) - BLOCK BUILT in the owner's reference style (the Puppy v3 rules: layered blocks, two-tone,
// wedges, real proportions). A scarlet fox: chest / middle / hips with a darker stripe down the back, a cream bib +
// belly, a neck; a skull with a darker brow, white cheek ruffs, a tapering cream muzzle (two steps) + jaw, wide flat
// amber eyes with slit pupils, tall stepped ears with a dark inside. Epic flair woven in: GLOWING flame ear tips, a
// glowing ember diamond on its forehead, glowing ember veins down its flanks, glowing ember toes on charcoal socks,
// and a big bushy stepped tail that bursts into glowing flame blocks (embers drifting off it).
const RED = S(0xe2461e), RED2 = S(0xb8320f), ORA = S(0xf58e3c), CRM = S(0xfff0dc), CHAR = S(0x2e1c1a);
const WHT = P(0xffffff), BLK = P(0x120a08), AMB = P(0xe86a10), DRK = P(0x5a1a0a);
const FL = G(0xff7a1a), FL2 = G(0xffd34a), EMB = G(0xff5a10);
// BODY
put(root, box(1.3, 1.15, 0.8), RED, [0, 1.4, -0.45]);
put(root, box(1.2, 1.0, 1.0), RED, [0, 1.38, 0.4]);
put(root, box(1.3, 1.1, 0.7), RED, [0, 1.4, 1.15]);
put(root, box(1.0, 0.12, 2.2), RED2, [0, 1.98, 0.35]); // darker stripe down the back
put(root, box(0.9, 0.9, 0.1), CRM, [0, 1.35, -0.88]); // bib
put(root, box(0.9, 0.12, 1.8), CRM, [0, 0.86, 0.35]); // belly
[-1, 1].forEach((sd) => [0.15, 0.6].forEach((z, i) => put(root, box(0.04, 0.1, 0.45 - i * 0.1), EMB, [sd * 0.62, 1.55 - i * 0.18, z], [sd * 0.3, 0, 0]))); // ember veins
put(root, box(0.9, 0.75, 0.6), RED, [0, 1.95, -0.7]); // neck
// HEAD
const head = joint('Head', [0, 2.05, -0.75], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.4 });
put(head, box(1.5, 1.15, 1.2), RED, [0, 2.7, -1.2]);
put(head, box(1.55, 0.2, 0.3), RED2, [0, 3.2, -1.68]); // brow
put(head, box(0.3, 0.3, 0.06), EMB, [0, 3.0, -1.83], [0, 0, Math.PI / 4]); // forehead ember diamond
put(head, box(0.75, 0.4, 0.55), CRM, [0, 2.42, -2.05]); // muzzle
put(head, box(0.5, 0.32, 0.25), CRM, [0, 2.42, -2.4]); // muzzle tip
put(head, box(0.28, 0.2, 0.14), BLK, [0, 2.55, -2.55]); // nose
put(head, box(0.6, 0.18, 0.5), CRM, [0, 2.17, -2.0]); // jaw
put(head, box(0.55, 0.04, 0.05), DRK, [0, 2.26, -2.26]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.4, 0.55, 0.6), CRM, [sd * 0.72, 2.35, -1.35]); // white cheek ruffs
  // wide flat amber eyes, slit pupils
  put(head, box(0.46, 0.3, 0.06), WHT, [sd * 0.4, 2.92, -1.83]);
  put(head, box(0.24, 0.26, 0.06), AMB, [sd * 0.34, 2.9, -1.865]);
  put(head, box(0.07, 0.22, 0.05), BLK, [sd * 0.33, 2.9, -1.9]);
  put(head, box(0.05, 0.05, 0.04), WHT, [sd * 0.38, 2.97, -1.925]);
  // tall stepped ears, dark inside, glowing flame tips
  put(head, box(0.5, 0.45, 0.32), RED, [sd * 0.5, 3.45, -0.95]);
  put(head, box(0.38, 0.4, 0.28), RED, [sd * 0.52, 3.85, -0.95]);
  put(head, box(0.28, 0.6, 0.05), CHAR, [sd * 0.5, 3.6, -1.12]);
  put(head, box(0.26, 0.32, 0.24), FL, [sd * 0.54, 4.2, -0.95]);
  put(head, box(0.14, 0.2, 0.14), FL2, [sd * 0.55, 4.45, -0.95]);
});
// LEGS: red thighs, charcoal socks + paws, glowing ember toes
[[-0.5, 'F'], [1.15, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.42;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.0, z], { type: 'leg', phase: sd });
    if (fb === 'F') put(L, box(0.45, 0.45, 0.45), RED, [x, 1.0, z]);
    else put(L, box(0.5, 0.7, 0.6), RED, [x, 1.05, z]);
    put(L, box(0.38, 0.55, 0.38), CHAR, [x, 0.45, z]);
    put(L, box(0.44, 0.18, 0.52), CHAR, [x, 0.09, z - 0.05]);
    put(L, box(0.38, 0.07, 0.05), EMB, [x, 0.1, z - 0.33]);
  });
});
// TAIL: big bushy stepped blocks with a dark band, bursting into flame blocks
const tail = joint('Tail', [0, 1.6, 1.45], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
put(tail, box(0.5, 0.5, 0.6), RED, [0, 1.8, 1.7], [-0.5, 0, 0]);
put(tail, box(0.8, 0.8, 0.75), RED, [0, 2.3, 2.15], [-0.3, 0, 0]);
put(tail, box(0.84, 0.14, 0.79), RED2, [0, 2.62, 2.22], [-0.2, 0, 0]);
put(tail, box(0.9, 0.85, 0.8), ORA, [0, 3.05, 2.3], [-0.1, 0, 0]);
put(tail, box(0.7, 0.55, 0.65), FL, [0, 3.65, 2.25]);
put(tail, box(0.42, 0.45, 0.42), FL2, [0, 4.05, 2.2]);
[-1, 1].forEach((sd) => put(tail, box(0.28, 0.4, 0.28), FL, [sd * 0.32, 3.9, 2.3], [0, 0, sd * 0.3]));
fx('Tail', [0, 4.4, 2.2], 'embers');
// ---- ITS OWN TRICKS
act('Flame Flick', 1.4, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 4, t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'hold', t0: 0, t1: 1.4 },
]);
act('Pounce', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.3, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.6, t1: 1.3 },
]);
act('Chase Tail', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 6, t0: 0, t1: 1.8 },
]);
// ==== MODEL END
