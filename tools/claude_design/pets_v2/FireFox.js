// META {"name":"Fire Fox","rarity":"Epic","egg":"Volcano","anim":"Fox","accent":"#ff7a1a","bg":"#2a1410","cam":[5,3.4,-8.5],"look":[0,1.8,0.3]}
// ==== MODEL START
// FIRE FOX v2 (Epic) - BLOCK BUILT (owner's reference: boxy brick animals, studs on flat sides, square eyes). A scarlet
// block fox: a box head with a cream snout block + white cheek blocks, square amber eyes, tall block ears with GLOWING
// flame tips, a glowing ember diamond on its forehead, charcoal block socks with glowing ember toes, and a big stepped
// block tail that bursts into glowing flame blocks at the end (Epic: glow woven in).
const RED = S(0xe2461e), RED2 = S(0xc23a16), ORA = S(0xf58e3c), CRM = S(0xfff0dc), CHAR = S(0x2e1c1a);
const WHT = P(0xffffff), BLK = P(0x120a08), AMB = P(0xe86a10), FL = G(0xff7a1a), FL2 = G(0xffd34a), EMB = G(0xff5a10);
// BODY
put(root, box(1.35, 1.1, 2.1), RED, [0, 1.3, 0.35]);
put(root, box(0.95, 0.85, 0.12), CRM, [0, 1.3, -0.72]); // cream chest
put(root, box(1.0, 0.12, 1.4), CRM, [0, 0.72, 0.3]); // belly
// HEAD
const head = joint('Head', [0, 1.9, -0.5], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.4 });
put(head, box(1.6, 1.35, 1.4), RED, [0, 2.55, -0.8]);
put(head, box(0.8, 0.5, 0.65), CRM, [0, 2.15, -1.78]); // snout
put(head, box(0.32, 0.24, 0.12), BLK, [0, 2.35, -2.12]); // nose
put(head, box(0.3, 0.3, 0.06), EMB, [0, 3.0, -1.53], [0, 0, Math.PI / 4]); // forehead ember diamond
[-1, 1].forEach((sd) => {
  put(head, box(0.42, 0.55, 0.5), CRM, [sd * 0.82, 2.1, -1.1]); // cheek fluff blocks
  put(head, box(0.4, 0.42, 0.06), WHT, [sd * 0.4, 2.7, -1.53]);
  put(head, box(0.22, 0.26, 0.06), AMB, [sd * 0.34, 2.65, -1.57]);
  put(head, box(0.1, 0.18, 0.05), BLK, [sd * 0.32, 2.64, -1.61]);
  // tall block ears: red outside, charcoal inside, glowing flame tips
  const ear = [sd * 0.55, 3.55, -0.75];
  put(head, box(0.5, 0.8, 0.3), RED, ear, [0, 0, -sd * 0.18]);
  put(head, box(0.3, 0.55, 0.06), CHAR, [ear[0] - sd * 0.02, ear[1] - 0.05, ear[2] - 0.17], [0, 0, -sd * 0.18]);
  put(head, box(0.34, 0.34, 0.3), FL, [ear[0] + sd * 0.1, ear[1] + 0.55, ear[2]], [0, 0, -sd * 0.18]);
  put(head, box(0.18, 0.22, 0.2), FL2, [ear[0] + sd * 0.14, ear[1] + 0.82, ear[2]], [0, 0, -sd * 0.18]);
});
// LEGS: charcoal block socks, glowing ember toes
[[-0.35, 'F'], [1.05, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.44;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.95, z], { type: 'leg', phase: sd });
    put(L, box(0.42, 0.75, 0.42), CHAR, [x, 0.55, z]);
    put(L, box(0.46, 0.2, 0.52), CHAR, [x, 0.1, z - 0.04]);
    put(L, box(0.4, 0.08, 0.06), EMB, [x, 0.12, z - 0.31]);
  });
});
// TAIL: big stepped blocks, bigger toward the end, bursting into flame blocks
const tail = joint('Tail', [0, 1.6, 1.4], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
put(tail, box(0.55, 0.55, 0.7), RED, [0, 1.75, 1.7], [-0.5, 0, 0]);
put(tail, box(0.85, 0.85, 0.8), RED2, [0, 2.3, 2.15], [-0.3, 0, 0]);
put(tail, box(0.95, 0.95, 0.85), ORA, [0, 3.0, 2.3], [-0.1, 0, 0]);
put(tail, box(0.75, 0.6, 0.7), FL, [0, 3.65, 2.25]);
put(tail, box(0.45, 0.5, 0.45), FL2, [0, 4.1, 2.2]);
[-1, 1].forEach((sd) => put(tail, box(0.3, 0.42, 0.3), FL, [sd * 0.32, 3.95, 2.3], [0, 0, sd * 0.3]));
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
