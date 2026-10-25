// META {"name":"Leaf Chameleon","rarity":"Epic","egg":"Jungle","anim":"Fox","accent":"#c6ff6a","bg":"#12241a","cam":[5.5,3.4,-9],"look":[0,2.0,0.3]}
// ==== MODEL START
// LEAF CHAMELEON v3 (Epic) - BLOCK BUILT (BLOCK_GUIDE.md). A leaf-green chameleon: a tall, narrow body (chest /
// middle / hips) with a darker back, a lime belly, a ridge of leaf-spine slopes with glowing tips, glowing leaf
// veins on its flanks; a stepped tapering head with a lime jaw and a down-turned mouth line, big turret eyes
// (orange iris, slit pupil), a tall leaf casque veined with light and a yellow block flower with a glowing heart;
// elbow-out legs with split grippy feet and a tail that curls into a tight block spiral with glowing spots.
// Its sticky tongue hides in its head and whips out for its trick.
const GRN = S(0x5dbb3c), GRN2 = S(0x47a02c), LIME = S(0x9fe05e), DARK = S(0x2f7a22), PET = S(0xffcf2e), PET2 = S(0xffa51f);
const VEIN = G(0xc6ff6a), HEART = G(0xfff27a), TNG = P(0xff7a9a);
const WHT = P(0xffffff), BLK = P(0x0e1a0a), IRIS = P(0xff9a1a), MTH = P(0x123010);
// BODY: chest, middle, hips (tall + narrow), darker back, lime belly
put(root, box(1.05, 1.15, 0.85), GRN, [0, 2.0, -0.6]);
put(root, box(1.15, 1.5, 1.0), GRN, [0, 2.12, 0.3]);
put(root, box(1.0, 1.1, 0.8), GRN, [0, 1.95, 1.15]);
put(root, box(0.85, 0.16, 2.6), GRN2, [0, 2.7, 0.3]); // darker back
put(root, box(0.9, 0.16, 1.05), GRN2, [0, 2.9, 0.3]); // arched hump
put(root, box(0.8, 0.14, 2.4), LIME, [0, 1.33, 0.3]); // belly
put(root, box(0.75, 0.75, 0.1), LIME, [0, 1.85, -1.05]); // throat
// glowing leaf veins on each flank: a midrib + angled side veins
[-1, 1].forEach((sd) => {
  put(root, box(0.05, 0.08, 1.9), VEIN, [sd * 0.6, 2.1, 0.3]);
  [-0.35, 0.3, 0.95].forEach((z) => {
    put(root, box(0.05, 0.07, 0.45), VEIN, [sd * 0.6, 2.32, z + 0.12], [0.7, 0, 0]);
    put(root, box(0.05, 0.07, 0.45), VEIN, [sd * 0.6, 1.88, z + 0.12], [-0.7, 0, 0]);
  });
  // stripe bands
  put(root, box(0.05, 0.9, 0.16), DARK, [sd * 0.6, 2.05, -0.3]);
});
// a ridge of leaf spines (slopes) down the back, glowing tips
for (let i = 0; i < 7; i++) {
  const z = -0.75 + i * 0.36, h = 0.45 - Math.abs(i - 2.5) * 0.05;
  const yb = Math.abs(z - 0.3) < 0.55 ? 2.98 : 2.78;
  put(root, slope(0.14, h, 0.3), i % 2 ? DARK : GRN2, [0, yb + h / 2, z]);
  put(root, box(0.1, 0.1, 0.1), VEIN, [0, yb + 0.02 + h, z + 0.12]);
}
// HEAD (looks about): skull, stepped snout, lime jaw, turret eyes, leaf casque + flower
const head = joint('Head', [0, 2.2, -1.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 1.1 });
put(head, box(1.15, 1.05, 1.05), GRN, [0, 2.6, -1.55]);
put(head, box(0.9, 0.75, 0.5), GRN, [0, 2.52, -2.3]);
put(head, box(0.6, 0.45, 0.3), GRN, [0, 2.42, -2.68]);
put(head, slope(0.88, 0.3, 0.5), GRN2, [0, 3.0, -2.3]); // snout ridge sloping down to the tip
put(head, box(1.2, 0.18, 0.9), GRN2, [0, 3.1, -1.55]); // brow cap
put(head, box(0.95, 0.24, 1.3), LIME, [0, 2.08, -2.05]); // jaw
put(head, box(0.7, 0.06, 0.06), MTH, [0, 2.24, -2.85]); // mouth line
[-1, 1].forEach((sd) => {
  put(head, box(0.06, 0.06, 0.95), MTH, [sd * 0.46, 2.22, -2.32]); // mouth line down the sides
  put(head, box(0.06, 0.06, 0.16), MTH, [sd * 0.5, 2.17, -1.82], [0.6, 0, 0]); // turning DOWN at the corner
  put(head, box(0.07, 0.07, 0.04), MTH, [sd * 0.14, 2.55, -2.85]); // nostril
  // turret eye: a stepped green dome sticking out the side, a wide flat eye on its front
  put(head, box(0.55, 0.66, 0.66), GRN2, [sd * 0.64, 2.95, -2.02]);
  put(head, box(0.34, 0.52, 0.52), GRN, [sd * 0.92, 2.95, -2.0]);
  put(head, box(0.56, 0.4, 0.06), WHT, [sd * 0.68, 2.95, -2.37]);
  put(head, box(0.28, 0.34, 0.06), IRIS, [sd * 0.6, 2.94, -2.405]);
  put(head, box(0.08, 0.3, 0.05), BLK, [sd * 0.58, 2.94, -2.44]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.64, 3.03, -2.465]);
  put(head, box(0.62, 0.12, 0.12), DARK, [sd * 0.68, 3.2, -2.36], [0, 0, sd * 0.2]); // lid
});
// the casque: a big upright leaf raking back from the crown, a glowing midrib on both faces
put(head, box(0.18, 0.75, 0.8), GRN2, [0, 3.45, -1.35], [0.5, 0, 0]);
put(head, box(0.16, 0.6, 0.55), DARK, [0, 3.95, -1.0], [0.75, 0, 0]);
put(head, slope(0.14, 0.4, 0.4), GRN2, [0, 4.35, -0.75], [1.4, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, box(0.04, 0.06, 1.2), VEIN, [sd * 0.1, 3.7, -1.15], [-0.95, 0, 0]);
});
// the flower on the front of the casque: 4 petal blocks round a glowing heart
[[0, 0.22], [0, -0.22], [0.22, 0], [-0.22, 0]].forEach(([dx, dy], i) => put(head, box(0.24, 0.24, 0.1), i < 2 ? PET : PET2, [dx, 3.35 + dy, -1.98], [0, 0, Math.PI / 4]));
put(head, box(0.2, 0.2, 0.12), HEART, [0, 3.35, -2.05]);
// TONGUE: tucked inside the head (pointing back from the mouth); its trick swings it out in front
const tongue = joint('Tongue', [0, 2.2, -2.7], { type: 'move', axis: [1, 0, 0], amp: 0, speed: 0 });
put(tongue, box(0.14, 0.12, 1.1), TNG, [0, 2.2, -2.15]);
put(tongue, box(0.3, 0.26, 0.28), TNG, [0, 2.2, -1.62]);
// LEGS: elbow-out chameleon legs, split grippy feet
[[-0.65, 'F'], [1.1, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [sd * 0.82, 1.59, z], { type: 'leg', phase: sd });
    put(L, box(0.65, 0.34, 0.38), GRN, [sd * 0.82, 1.42, z]); // upper arm out
    put(L, box(0.4, 0.4, 0.4), GRN2, [sd * 1.15, 1.3, z]); // elbow
    put(L, box(0.28, 1.15, 0.28), GRN, [sd * 1.06, 0.68, z], [0, 0, -sd * 0.18]);
    put(L, box(0.05, 0.5, 0.18), DARK, [sd * 1.2, 0.8, z], [0, 0, -sd * 0.18]);
    // split foot: two grippy toe blocks
    put(L, box(0.36, 0.16, 0.3), GRN2, [sd * 0.95, 0.08, z - 0.22]);
    put(L, box(0.36, 0.16, 0.26), GRN2, [sd * 0.95, 0.08, z + 0.2]);
  });
});
// TAIL: sweeps back, then curls into a tight block spiral, glowing spots along it
const tail = joint('Tail', [0, 2.0, 1.55], { type: 'move', axis: [1, 0, 0], amp: 0.1, speed: 1.4 });
put(tail, box(0.7, 0.7, 0.6), GRN, [0, 2.0, 1.75]);
put(tail, box(0.55, 0.12, 0.6), GRN2, [0, 2.38, 1.75]);
const TC = [0, 1.25, 2.5];
for (let i = 0; i <= 9; i++) {
  const u = i / 9, a = Math.PI * 0.5 + u * Math.PI * 2.6, r = 0.8 * (1 - u * 0.72), s = 0.52 * (1 - u * 0.55);
  const p = [0, TC[1] + Math.sin(a) * r, TC[2] - Math.cos(a) * r];
  put(tail, box(s, s, 0.62 - u * 0.25), i % 3 === 2 ? GRN2 : GRN, p, [a - Math.PI / 2, 0, 0]);
  if (i % 3 === 1) [-1, 1].forEach((sd) => put(tail, box(0.05, s * 0.45, s * 0.45), VEIN, [sd * (s / 2 + 0.02), p[1], p[2]], [a - Math.PI / 2, 0, 0]));
}
// ---- ITS OWN TRICKS
act('Tongue Flick', 1.6, [
  { p: 'Tongue', k: 'rot', ax: [1, 0, 0], a: Math.PI, c: 'hold', t0: 0.2, t1: 1.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.08, c: 'bump', t0: 0.15, t1: 1.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.2, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.15, c: 'bump', t0: 1.1, t1: 1.6 },
]);
act('Leaf Shimmy', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.16, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.12, c: 'wave', f: 6, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 1.5, t0: 0, t1: 1.8 },
]);
act('Sneaky Sway', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.1, c: 'wave', f: 1.25, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: -0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 1.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'hold', t0: 1.2, t1: 2.2 },
]);
act('Tail Spring', 1.6, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.35, t1: 1.3 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.6, t1: 1.4 },
]);
// ==== MODEL END
