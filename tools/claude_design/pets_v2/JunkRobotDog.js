// META {"name":"Junk Robot Dog","rarity":"Mythic","egg":"Wasteland","anim":"Dog","accent":"#ff2a1a","bg":"#140f0c","cam":[8,5.5,-12],"look":[0,2.6,0]}
// ==== MODEL START
// JUNK ROBOT DOG v3 (Mythic) - BLOCK BUILT (BLOCK_GUIDE.md). A SCRAP WAR-HOUND bolted together from scorched, rusted
// armour blocks: a chassis of chest / middle / hips under a darker roof plate, a steel chest plate with a diamond
// furnace grille glowing orange, bolted side panels with glowing red cracks, red vents and hazard stripes. Head low and
// forward: a rusted skull + cranial plate, a long steel snout with a nose grille and steel fangs, an angry V visor
// with glowing red slit eyes under brow plates, a big red TARGETING LENS with crosshairs + laser sight on its right,
// blade ears swept back, a dropped jaw of steel fangs over a furnace throat. A spiked collar, a block BUZZSAW spinning
// out of its spine, smoking exhaust stacks, armoured shoulder hubs on piston legs with steel talons, and a
// segmented cable tail ending in a crackling red blade.
const RUST = S(0x6e3418), RUST2 = S(0x4e2410), RUST3 = S(0x8a4420), MET = S(0x4b515c), MET2 = S(0x2c3038), DARK = S(0x141619);
const STEEL = S(0xa9b0ba), HAZ = S(0xd2a22a), RED = G(0xff2a1a), HOT = G(0xff7a1a), WHITE = G(0xffe0d0);
const Q = Math.PI / 4;
const bolt = (parent, p) => put(parent, box(0.12, 0.12, 0.12), MET2, p);
// ---- CHASSIS
put(root, box(2.1, 1.5, 1.2), RUST, [0, 2.5, -0.75]);
put(root, box(1.95, 1.35, 1.2), RUST, [0, 2.4, 0.4]);
put(root, box(2.05, 1.4, 0.9), RUST, [0, 2.35, 1.4]);
put(root, box(1.7, 0.16, 3.0), RUST2, [0, 3.12, 0.35]); // roof plate
put(root, box(1.6, 0.3, 2.6), MET2, [0, 1.7, 0.35]); // belly pan
put(root, box(1.8, 1.2, 0.2), MET, [0, 2.5, -1.4]); // chest plate
put(root, box(0.9, 0.9, 0.12), MET2, [0, 2.5, -1.54], [0, 0, Q]); // furnace
put(root, box(0.56, 0.56, 0.08), HOT, [0, 2.5, -1.6], [0, 0, Q]);
for (let k = -2; k <= 2; k++) put(root, box(0.06, 0.7, 0.06), DARK, [k * 0.15, 2.5, -1.66]);
[[-0.75, 2.95], [0.75, 2.95], [-0.75, 2.05], [0.75, 2.05]].forEach(([x, y]) => bolt(root, [x, y, -1.52]));
// bolted side panels with glowing cracks, red vents, hazard stripes, roof-edge scrap shards, exhaust stacks
[-1, 1].forEach((sd) => {
  put(root, box(0.1, 1.0, 1.05), RUST3, [sd * 1.0, 2.45, 0.4]);
  [[2.85, 0.0], [2.85, 0.8], [2.05, 0.0], [2.05, 0.8]].forEach(([y, z]) => bolt(root, [sd * 1.05, y, z]));
  [[2.75, 0.2, 0.5], [2.5, 0.42, -0.5], [2.25, 0.25, 0.6]].forEach(([y, z, r]) => put(root, box(0.05, 0.3, 0.06), RED, [sd * 1.06, y, z], [r, 0, 0]));
  for (let k = 0; k < 3; k++) put(root, box(0.05, 0.07, 0.6), RED, [sd * 0.99, 1.82 + k * 0.13, 0.4]);
  for (let k = 0; k < 4; k++) put(root, box(0.05, 0.14, 0.3), k % 2 ? DARK : HAZ, [sd * 1.05, 2.05 + k * 0.16, 1.55], [0.6, 0, 0]);
  [-0.9, -0.3, 0.3].forEach((z, i) => put(root, box(0.14, 0.5 - i * 0.06, 0.14), i % 2 ? STEEL : MET, [sd * 0.72, 3.38, z], [0.45, 0, -sd * 0.5]));
  put(root, box(0.36, 0.6, 0.36), MET, [sd * 0.62, 3.4, 1.5]);
  put(root, box(0.34, 0.6, 0.34), MET, [sd * 0.66, 3.92, 1.7], [0.35, 0, 0]);
  [3.55, 3.78].forEach((y) => put(root, box(0.42, 0.07, 0.42), DARK, [sd * 0.62, y, 1.5]));
  put(root, box(0.46, 0.26, 0.46), MET2, [sd * 0.68, 4.3, 1.86], [0.35, 0, 0]);
  put(root, box(0.3, 0.06, 0.3), HOT, [sd * 0.68, 4.43, 1.9], [0.35, 0, 0]);
});
// tail-end bumper with steel spikes
put(root, box(1.7, 0.45, 0.3), MET2, [0, 2.0, 1.95]);
[-0.55, 0, 0.55].forEach((x) => put(root, slope(0.14, 0.2, 0.35), STEEL, [x, 2.0, 2.27], [0, Math.PI, 0]));
// saw housing: a slot in the spine the blade spins out of
put(root, box(0.42, 0.3, 1.9), MET2, [0, 3.3, 0.3]);
put(root, box(0.46, 0.06, 1.9), HAZ, [0, 3.47, 0.3]);
// ---- NECK + SPIKED COLLAR
put(root, box(1.1, 0.9, 0.8), MET2, [0, 3.0, -1.5]);
put(root, box(1.4, 0.32, 1.0), DARK, [0, 3.05, -1.55]);
[-0.4, 0, 0.4].forEach((x) => put(root, slope(0.13, 0.13, 0.35), STEEL, [x, 3.05, -2.2]));
[-1, 1].forEach((sd) => [-1.8, -1.35].forEach((z) => put(root, box(0.35, 0.12, 0.12), STEEL, [sd * 0.85, 3.05, z])));
// ---- BACK BUZZSAW (spins round X)
const SW = [0, 3.5, 0.3];
const saw = joint('Saw', SW, { type: 'move', axis: [1, 0, 0], amp: 0, speed: 1, spin: 6 });
put(saw, box(0.07, 1.35, 1.35), STEEL, SW);
put(saw, box(0.07, 1.35, 1.35), STEEL, SW, [Q, 0, 0]);
put(saw, box(0.09, 0.85, 0.85), RED, SW, [Q / 2, 0, 0]);
put(saw, box(0.11, 0.6, 0.6), MET, SW, [Q / 2, 0, 0]);
put(saw, box(0.18, 0.32, 0.32), MET2, SW);
// ---- HEAD (low and forward)
const head = joint('Head', [0, 2.9, -1.75], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.2 });
put(head, box(1.5, 1.05, 1.3), RUST, [0, 3.15, -2.3]);
put(head, box(1.6, 0.2, 1.4), RUST2, [0, 3.75, -2.25]); // cranial plate
[[-0.5, -2.75], [0.5, -2.75], [-0.5, -1.75], [0.5, -1.75]].forEach(([x, z]) => bolt(head, [x, 3.86, z]));
[[-0.3, -2.5, 0.6], [-0.1, -2.15, -0.6], [-0.3, -1.85, 0.6]].forEach(([x, z, r]) => put(head, box(0.05, 0.05, 0.4), RED, [x, 3.87, z], [0, r, 0]));
// SNOUT: a long steel block, top plate, nose grille, steel fangs
put(head, box(1.0, 0.5, 1.3), MET, [0, 2.95, -3.55]);
put(head, box(1.06, 0.12, 1.2), RUST3, [0, 3.24, -3.5]);
put(head, box(0.6, 0.28, 0.16), DARK, [0, 3.0, -4.25]);
for (let k = 0; k < 3; k++) put(head, box(0.64, 0.05, 0.06), MET, [0, 2.92 + k * 0.08, -4.35]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) put(head, box(0.08, 0.26, 0.08), STEEL, [sd * 0.42, 2.62, -3.0 - k * 0.3]);
  put(head, box(0.1, 0.42, 0.1), STEEL, [sd * 0.34, 2.55, -4.1]); // big fang
  put(head, box(0.05, 0.06, 0.4), RED, [sd * 0.77, 2.95, -2.2]); // cheek vents
  put(head, box(0.05, 0.06, 0.4), RED, [sd * 0.77, 3.1, -2.2]);
});
// furnace throat
put(head, box(0.7, 0.3, 0.9), HOT, [0, 2.6, -3.0]);
put(head, box(0.4, 0.16, 0.5), WHITE, [0, 2.62, -2.85]);
// VISOR: an angry V of dark bands with red slit eyes, brow plates
[-1, 1].forEach((sd) => {
  put(head, box(0.75, 0.34, 0.12), DARK, [sd * 0.38, 3.35, -3.0], [0, 0, sd * 0.28]);
  put(head, box(0.6, 0.1, 0.06), RED, [sd * 0.38, 3.34, -3.08], [0, 0, sd * 0.28]);
  put(head, box(0.85, 0.2, 0.35), RUST2, [sd * 0.4, 3.58, -3.0], [0, 0, sd * 0.38]);
});
// TARGETING LENS (on its right, -X): a big red eye with crosshairs + a laser sight
put(head, box(0.6, 0.6, 0.25), MET2, [-0.62, 3.3, -3.05]);
put(head, box(0.5, 0.5, 0.06), STEEL, [-0.62, 3.3, -3.2], [0, 0, Q]);
put(head, box(0.42, 0.42, 0.06), RED, [-0.62, 3.3, -3.23]);
put(head, box(0.46, 0.03, 0.03), DARK, [-0.62, 3.3, -3.28]);
put(head, box(0.03, 0.46, 0.03), DARK, [-0.62, 3.3, -3.28]);
put(head, box(0.08, 0.08, 0.03), WHITE, [-0.62, 3.3, -3.3]);
put(head, box(0.12, 0.12, 0.85), MET, [-0.92, 3.68, -2.75]);
put(head, box(0.1, 0.1, 0.06), RED, [-0.92, 3.68, -3.2]);
// BLADE EARS swept back (they twitch)
[-1, 1].forEach((sd) => {
  const ep = [sd * 0.6, 3.75, -1.9];
  const ej = joint(sd < 0 ? 'EarN' : 'EarP', ep, { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 3.0, phase: sd });
  put(ej, box(0.42, 0.22, 0.4), MET2, [sd * 0.6, 3.92, -1.95]);
  put(ej, slope(0.12, 0.75, 1.1), MET, [sd * 0.64, 4.38, -1.7], [0, 0, -sd * 0.2]);
  put(ej, box(0.04, 0.04, 0.5), RED, [sd * 0.62, 4.3, -1.55], [-0.6, 0, -sd * 0.2]);
});
// ---- JAW: dropped open, steel fangs up
const jaw = joint('Jaw', [0, 2.65, -2.3], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.0 });
put(jaw, box(0.9, 0.25, 1.5), MET, [0, 2.35, -3.1], [-0.3, 0, 0]);
put(jaw, box(0.95, 0.1, 1.3), RUST2, [0, 2.19, -3.05], [-0.3, 0, 0]);
put(jaw, box(0.85, 0.3, 0.6), MET2, [0, 2.45, -2.45]);
[-1, 1].forEach((sd) => [[-2.8, 2.65], [-3.2, 2.53], [-3.6, 2.41]].forEach(([z, y]) => put(jaw, box(0.08, 0.22, 0.08), STEEL, [sd * 0.36, y, z])));
// ---- PISTON LEGS on steel talons (armoured shoulder hubs proud of the chassis)
[[-0.75, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.2;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.95, z], { type: 'leg', phase: sd });
    put(L, box(0.5, 0.9, 0.8), fb === 'F' ? RUST3 : RUST2, [x, 2.5, z]); // armoured shoulder
    put(L, box(0.14, 0.45, 0.14), STEEL, [sd * 1.38, 3.05, z], [0, 0, -sd * 0.6]);
    put(L, box(0.2, 0.6, 0.6), MET, [sd * 1.5, 2.4, z]); // hub
    put(L, box(0.08, 0.3, 0.3), RED, [sd * 1.63, 2.4, z]);
    put(L, box(0.38, 0.95, 0.38), MET, [sd * 1.25, 1.6, z - 0.05]);
    put(L, box(0.08, 0.9, 0.08), STEEL, [sd * 1.25, 1.5, z + 0.22]); // piston rod
    put(L, box(0.46, 0.3, 0.46), DARK, [sd * 1.25, 1.1, z - 0.05]); // knee
    put(L, box(0.34, 0.75, 0.34), MET2, [sd * 1.25, 0.62, z - 0.05]);
    put(L, box(0.6, 0.3, 0.55), RUST2, [sd * 1.25, 0.33, z - 0.1]); // ankle armour
    [-1, 0, 1].forEach((t) => {
      put(L, box(0.12, 0.14, 0.4), MET2, [sd * 1.25 + t * 0.2, 0.12, z - 0.5]);
      put(L, slope(0.11, 0.14, 0.26), STEEL, [sd * 1.25 + t * 0.2, 0.08, z - 0.82]);
    });
    put(L, box(0.5, 0.18, 0.35), MET2, [sd * 1.25, 0.09, z + 0.05]); // heel pad
  });
});
// ---- CABLE TAIL ending in a crackling red blade
const tail = joint('Tail', [0, 2.9, 1.85], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 3.5 });
[[3.05, 2.0, -0.6], [3.4, 2.25, -0.4], [3.82, 2.4, -0.1], [4.24, 2.42, 0.1], [4.6, 2.3, 0.4]].forEach(([y, z, r]) => {
  put(tail, box(0.24, 0.44, 0.24), DARK, [0, y, z], [r, 0, 0]);
  put(tail, box(0.34, 0.1, 0.34), MET, [0, y, z], [r, 0, 0]);
});
put(tail, box(0.26, 0.26, 0.26), RED, [0, 4.8, 2.2], [Q, 0, Q]);
put(tail, slope(0.1, 0.35, 0.9), STEEL, [0, 5.05, 1.95], [-0.4, 0, 0]);
[-1, 1].forEach((sd) => {
  put(tail, box(0.04, 0.3, 0.04), RED, [sd * 0.2, 5.0, 2.25], [0, 0, sd * 0.6]);
  put(tail, box(0.04, 0.25, 0.04), RED, [sd * 0.3, 5.25, 2.2], [0, 0, -sd * 0.5]);
});
// ---- VFX
[-1, 1].forEach((sd) => fx('body', [sd * 0.68, 4.5, 1.95], 'smoke', { color: 0x4a403a, color2: 0x1c1a1a, rate: 6, accel: [0, 0.8, 0.4] }));
fx('Saw', [0, SW[1] + 0.95, SW[2]], 'sparks', { color: 0xffa040, color2: 0xfff0b0, rate: 14, light: 5 });
fx('Tail', [0, 5.0, 2.2], 'lightning', { color: 0xff2a1a, color2: 0xffb0a0, rate: 12, light: 6 });
// ---- ITS OWN TRICKS
act('Savage Lunge', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 7, t0: 0.7, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.45, t1: 1.2 },
]);
act('Saw Rev', 2.0, [
  { p: 'Saw', k: 'rot', ax: [1, 0, 0], a: Math.PI * 14, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'Saw', k: 'lift', a: 0.3, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.3, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'EarN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'EarP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.0 },
]);
act('Overload Howl', 2.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.2, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.3, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.5, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 0.2, t1: 2.1 },
]);
act('Rampage Spin', 1.9, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.2, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 1.5, t1: 1.9 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Saw', k: 'rot', ax: [1, 0, 0], a: Math.PI * 10, c: 'ramp', t0: 0, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'hold', t0: 0.2, t1: 1.5 },
]);
// ==== MODEL END
