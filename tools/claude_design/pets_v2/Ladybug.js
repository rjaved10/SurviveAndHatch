// META {"name":"Ladybug","rarity":"Common","egg":"Meadow","anim":"Rat","accent":"#7dff8a","bg":"#16241a","cam":[4.5,3.4,-8],"look":[0,1.4,0]}
// ==== MODEL START
// LADYBUG v3 (Common) - BLOCK BUILT (BLOCK_GUIDE.md). A red stepped-dome shell split into two halves (they lift as it
// walks) with a darker red rim and black spot slabs, a dark head with a darker brow cap, white head markings, wide flat
// eyes, rosy cheeks and a smile, stepped antennae with glowing green tips, six jointed block legs.
const RED = S(0xe8322f), RED2 = S(0xc4221f), RED3 = S(0xa8181a), INK = S(0x26232f), INK2 = S(0x17151d), WHITE = S(0xf4f1ea);
const WHT = P(0xffffff), BLK = P(0x0e0c12), PINK = P(0xff6f8a), MOU = P(0xff9fb0), TIP = G(0x7dff8a);
// SHELL HALVES (WingN / WingP): three stepped layers, a darker rim, spot slabs on the top + sides
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, 1.55, 0.15], { type: 'wing', sd });
  put(w, box(1.28, 0.12, 2.84), RED3, [sd * 0.68, 0.98, 0.2]); // rim
  put(w, box(1.25, 0.5, 2.8), RED, [sd * 0.67, 1.27, 0.2]);
  put(w, box(1.1, 0.42, 2.45), RED, [sd * 0.6, 1.72, 0.2]);
  put(w, box(0.85, 0.32, 1.95), RED2, [sd * 0.48, 2.07, 0.2]);
  put(w, slope(1.1, 0.42, 0.35), RED, [sd * 0.6, 1.72, -1.2]); // softens the front step
  put(w, slope(1.1, 0.42, 0.35), RED, [sd * 0.6, 1.72, 1.6], [0, Math.PI, 0]); // and the back step
  // spots
  put(w, box(0.42, 0.06, 0.42), INK2, [sd * 0.45, 2.24, -0.35]);
  put(w, box(0.36, 0.06, 0.36), INK2, [sd * 0.42, 2.24, 0.75]);
  put(w, box(0.06, 0.32, 0.42), INK2, [sd * 1.31, 1.3, -0.55]);
  put(w, box(0.06, 0.32, 0.42), INK2, [sd * 1.31, 1.3, 0.85]);
  put(w, box(0.06, 0.28, 0.38), INK2, [sd * 1.17, 1.74, 0.15]);
  put(w, box(0.38, 0.06, 0.3), INK2, [sd * 0.9, 1.95, 1.05]);
});
// underside
put(root, box(2.2, 0.5, 2.6), INK, [0, 0.85, 0.2]);
// HEAD (nods)
const head = joint('Head', [0, 1.3, -1.1], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 2.2 });
put(head, box(1.7, 1.15, 1.1), INK, [0, 1.42, -1.72]);
put(head, box(1.74, 0.22, 0.85), INK2, [0, 2.05, -1.62]); // darker cap
put(head, box(1.2, 0.3, 0.3), INK, [0, 1.0, -2.2]); // jaw / chin step
[-1, 1].forEach((sd) => {
  put(head, box(0.42, 0.08, 0.32), WHITE, [sd * 0.5, 2.18, -1.8]); // white head markings
  put(head, box(0.08, 0.26, 0.3), WHITE, [sd * 0.88, 1.98, -1.8]);
  // wide flat eyes, pupils tucked in, a shine
  put(head, box(0.52, 0.36, 0.06), WHT, [sd * 0.44, 1.56, -2.3]);
  put(head, box(0.24, 0.28, 0.06), BLK, [sd * 0.33, 1.53, -2.335]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.37, 1.6, -2.37]);
  put(head, box(0.22, 0.12, 0.05), PINK, [sd * 0.66, 1.2, -2.3]); // cheeks
});
put(head, box(0.32, 0.05, 0.05), MOU, [0, 1.12, -2.37]); // smile
[-1, 1].forEach((sd) => put(head, box(0.06, 0.1, 0.05), MOU, [sd * 0.18, 1.16, -2.37]));
// ANTENNAE (bob): two stepped sticks, glowing green tip blocks
[-1, 1].forEach((sd) => {
  const a = joint(sd < 0 ? 'AntennaN' : 'AntennaP', [sd * 0.35, 2.1, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.18, speed: 3.2, phase: sd });
  put(a, box(0.13, 0.5, 0.13), INK2, [sd * 0.35, 2.4, -2.0]);
  put(a, box(0.13, 0.5, 0.13), INK2, [sd * 0.5, 2.82, -2.08], [0.2, 0, -sd * 0.6]);
  put(a, box(0.28, 0.28, 0.28), TIP, [sd * 0.68, 3.1, -2.14], [0, Math.PI / 4, Math.PI / 4]);
});
// SIX LEGS: thigh out, shin down, a little foot
[[-0.75, 'F'], [0.25, ''], [1.15, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const L = joint(nm, [sd * 0.95, 0.9, z], { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.12 : fb === 'B' ? 0.12 : 0;
    put(L, box(0.55, 0.2, 0.22), INK2, [sd * 1.2, 0.8, z]);
    put(L, box(0.2, 0.72, 0.22), INK2, [sd * 1.42, 0.45, z + dz]);
    put(L, box(0.3, 0.12, 0.36), INK, [sd * 1.45, 0.06, z + dz * 2]);
  });
});
// ---- ITS OWN TRICKS
act('Shell Buzz', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.85, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.85, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.35, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0.4, t1: 2.0 },
  { p: 'AntennaN', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 4, t0: 0.2, t1: 2.1 },
  { p: 'AntennaP', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'wave', f: 4, t0: 0.2, t1: 2.1 },
]);
act('Happy Spin', 1.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0, t1: 1.4 },
]);
act('Antenna Wiggle', 1.6, [
  { p: 'AntennaN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'AntennaP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 1.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
