// META {"name":"Secret Unicorn","rarity":"Mythic","egg":"Secret","anim":"Unicorn","accent":"#ff2ad4","bg":"#0c0812","cam":[0,4.6,21],"look":[0,3.8,-0.6]}
// ==== MODEL START
// SECRET UNICORN (MYTHIC, menacing): a NIGHTMARE unicorn. A void-black warhorse in spiked violet barding cut
// with hot-magenta runes, its arched neck crowned by a mane of magenta hellfire. A long armoured skull with a rune
// chanfron, narrow glowing almond eyes under iron brows, flaring glowing nostrils and a snarling jaw full of
// fangs. From its brow rises a long black spiral horn wound with a burning magenta groove and a white-hot tip.
// Spiked greaves, black hooves wreathed in magenta flame, a hellfire tail, and a ring of floating rune shards
// spinning above its back.
const VOID = S(0x1d1726), VOID2 = S(0x120e18), VOID3 = S(0x2b2238), BARD = S(0x2f2640), BARD2 = S(0x1f1a2b);
const HORN = S(0x15111c), HOOF = S(0x0c0a10), TOOTH = S(0xd8cfe0), FIRE = S(0x7a0f5e), FIRE2 = S(0x4e0a3e);
const DARK = P(0x060409);
const MAG = G(0xff2ad4), MAG2 = G(0xff9cec), HOT = G(0xffe0f8);
const rune = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, MAG, 4); };
// a hellfire tongue: a dark-magenta cone with a glowing core cone inside it
const flame = (parent, at, dir, len, rad) => {
  spike(parent, at, dir, len, rad, FIRE, 5);
  spike(parent, at, dir, len * 1.15, rad * 0.55, MAG, 4);
};

// ---- BODY: barrel, deep chest, rump
put(root, blob(1.15, 1.05, 1.85, 2), VOID, [0, 3.2, 0.25]);
put(root, blob(1.1, 1.15, 1.0, 1), VOID3, [0, 3.45, -1.2]); // chest
put(root, blob(1.1, 1.1, 1.0, 1), VOID, [0, 3.4, 1.45]); // rump
// BARDING: a spiked chest plate, a rune-cut saddle plate over the back, a rump plate
put(root, blob(1.0, 0.95, 0.4, 0), BARD, [0, 3.4, -2.0], [0.2, 0, 0]);
put(root, blob(0.7, 0.65, 0.28, 1), BARD2, [0, 3.35, -2.18], [0.2, 0, 0]);
rune(root, [[0, 3.95, -2.4], [0.15, 3.55, -2.48], [-0.15, 3.25, -2.45], [0, 2.85, -2.3]], 0.06);
[-1, 1].forEach((sd) => spike(root, [sd * 0.55, 3.6, -2.25], [sd * 0.5, 0.15, -1], 0.6, 0.15, BARD2, 4));
spike(root, [0, 3.0, -2.3], [0, -0.3, -1], 0.5, 0.14, BARD2, 4);
put(root, blob(1.25, 0.45, 1.5, 1), BARD, [0, 4.0, 0.2]);
[-1, 1].forEach((sd) => {
  put(root, blob(0.3, 0.75, 1.35, 0), BARD2, [sd * 1.1, 3.55, 0.2], [0, 0, -sd * 0.2]); // side skirts
  rune(root, [[sd * 1.36, 3.85, -0.75], [sd * 1.42, 3.45, -0.3], [sd * 1.42, 3.65, 0.25], [sd * 1.4, 3.3, 0.75], [sd * 1.34, 3.6, 1.15]], 0.05);
  put(root, blob(0.7, 0.55, 0.65, 0), BARD, [sd * 0.7, 3.95, 1.55], [0, 0, -sd * 0.3]); // rump plates
  spike(root, [sd * 0.95, 4.25, 1.6], [sd * 0.6, 1, 0.4], 0.55, 0.13, BARD2, 4);
});
// spine spikes along the saddle plate, glowing roots
[[-0.7, 0.55], [0.0, 0.65], [0.7, 0.55], [1.35, 0.45]].forEach(([z, l]) => {
  spike(root, [0, 4.35, z], [0, 1, 0.45], l, 0.15, BARD2, 4);
  put(root, ball(0.1, 1), MAG, [0, 4.4, z]);
});
// the arched neck + hellfire mane
const NK = curvePts([[0, 3.75, -1.45], [0, 4.55, -1.85], [0, 5.25, -2.2]], 4);
chain(root, NK, 0.72, 0.55, VOID3, 7);
put(root, blob(0.62, 0.5, 0.7, 0), BARD, [0, 4.55, -2.15], [0.6, 0, 0]); // crinet (neck armour)
for (let k = 0; k < 7; k++) {
  const u = k / 6;
  const p = [0, 4.25 + u * 1.15, -1.25 - u * 1.05];
  flame(root, p, [0, 1, 0.8 - u * 0.2], 1.6 - u * 0.35, 0.3);
  [-1, 1].forEach((sd) => flame(root, [sd * 0.22, p[1] - 0.1, p[2] + 0.05], [sd * 0.7, 1, 0.7], k % 2 ? 1.05 : 0.8, 0.2));
}

// ---- TAIL: a sweeping tail of hellfire tongues
const tail = joint('Tail', [0, 3.85, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.6 });
const tp = curvePts([[0, 3.85, 2.25], [0, 3.6, 2.85], [0, 2.85, 3.25], [0, 2.1, 3.35]], 4);
chain(tail, tp, 0.22, 0.12, VOID2, 6);
tp.forEach((p, i) => {
  if (!i) return;
  flame(tail, p, [0, -0.5 + i * 0.1, 1], 0.95, 0.24);
  [-1, 1].forEach((sd) => flame(tail, [p[0] + sd * 0.1, p[1], p[2]], [sd * 0.7, -0.6, 0.6], 0.75, 0.18));
});

// ---- LEGS: long armoured legs, spiked greaves, black hooves wreathed in flame
[[-1.25, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.68;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.75, z], { type: 'leg', phase: sd });
    put(L, blob(0.5, 0.7, 0.55, 1), VOID, [x, 2.65, z]);
    limb(L, [x, 2.3, z], [x, 1.3, z + (fb === 'B' ? 0.2 : 0)], 0.3, 0.22, VOID2, 7);
    limb(L, [x, 1.3, z + (fb === 'B' ? 0.2 : 0)], [x, 0.35, z], 0.22, 0.2, VOID2, 7);
    put(L, new T.CylinderGeometry(0.29, 0.33, 0.75, 6), BARD, [x, 1.0, z + 0.05]); // greave
    spike(L, [x, 1.35, z - 0.3], [0, 0.4, -1], 0.45, 0.11, BARD2, 4);
    spike(L, [x + sd * 0.28, 1.2, z], [sd, 0.3, 0], 0.32, 0.08, BARD2, 4);
    rune(L, [[x, 1.3, z - 0.32], [x, 0.75, z - 0.31]], 0.04);
    put(L, new T.CylinderGeometry(0.3, 0.38, 0.38, 7), HOOF, [x, 0.19, z]);
    for (let k = 0; k < 5; k++) { // magenta flame licking up round the hoof
      const a = (k / 5) * Math.PI * 2;
      flame(L, [x + Math.cos(a) * 0.33, 0.35, z + Math.sin(a) * 0.33], [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], 0.55, 0.12);
    }
  });
});

// ---- HEAD: long armoured skull, rune chanfron, almond eyes, snarling fanged jaw, spiral horn
const head = joint('Head', [0, 5.1, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
put(head, blob(0.62, 0.62, 0.78, 1), VOID3, [0, 5.55, -2.6]); // skull
put(head, blob(0.46, 0.42, 0.85, 1), VOID3, [0, 5.15, -3.35], [-0.45, 0, 0]); // long muzzle, angled down
put(head, blob(0.4, 0.15, 0.7, 1), VOID2, [0, 4.6, -3.2], [-0.15, 0, 0]); // dropped lower jaw
put(head, box(0.5, 0.18, 0.75), MAG, [0, 4.82, -3.25], [-0.3, 0, 0]); // glow in the open mouth
// chanfron: an armour plate down the face with a rune
put(head, box(0.55, 0.14, 1.25), BARD, [0, 5.62, -3.25], [-0.62, 0, 0]);
rune(head, [[0, 5.95, -2.9], [0.08, 5.65, -3.3], [-0.08, 5.35, -3.65], [0, 5.12, -3.9]], 0.045);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.25 - k * 0.04), 4.95 - k * 0.12, -3.3 - k * 0.22], [0, -1, -0.2], k === 0 ? 0.42 : 0.26, 0.06, TOOTH, 4);
    spike(head, [sd * (0.22 - k * 0.04), 4.62 - k * 0.04, -3.25 - k * 0.22], [0, 1, -0.1], 0.2, 0.05, TOOTH, 4);
  }
  put(head, box(0.15, 0.07, 0.12), MAG2, [sd * 0.2, 4.95, -4.0], [0.6, 0, -sd * 0.5]); // glowing nostrils
  styledEye('almond', head, [sd * 0.52, 5.72, -2.98], [sd * 0.8, 0.05, -0.75], 0.24, 0xff2ad4, BARD2);
  spike(head, [sd * 0.4, 6.0, -2.35], [sd * 0.35, 1, 0.7], 0.8, 0.15, VOID2, 4); // swept-back ears
  spike(head, [sd * 0.45, 5.95, -2.2], [sd * 0.5, 0.6, 1], 0.6, 0.12, BARD2, 4);
  spike(head, [sd * 0.62, 5.45, -2.4], [sd, 0.1, 0.6], 0.5, 0.12, BARD2, 4); // cheek spikes
  put(head, box(0.62, 0.16, 0.36), BARD2, [sd * 0.42, 5.9, -3.02], [-0.3, -sd * 0.6, sd * 0.5]); // brow plates
  spike(head, [sd * 0.62, 5.95, -2.85], [sd * 0.7, 0.5, 0.5], 0.45, 0.1, BARD2, 4); // brow spurs
});
// THE HORN: a long black spiral horn wound with a burning groove, white-hot tip
const HB = [0, 5.95, -2.95], HD = V(0, 1, -0.62).normalize(), HL = 2.6;
spike(head, HB, [HD.x, HD.y, HD.z], HL, 0.27, HORN, 6);
put(head, new T.TorusGeometry(0.3, 0.07, 4, 10), BARD, HB, [Math.PI / 2 - 0.55, 0, 0]);
const helix = [];
for (let i = 0; i <= 22; i++) {
  const u = i / 22, a = u * Math.PI * 2 * 3.2, r = 0.27 * (1 - u) + 0.015;
  const side = V(1, 0, 0), up = new T.Vector3().crossVectors(HD, side).normalize();
  const c = V(HB[0], HB[1], HB[2]).add(HD.clone().multiplyScalar(u * HL * 0.92));
  const p = c.add(side.clone().multiplyScalar(Math.cos(a) * r)).add(up.clone().multiplyScalar(Math.sin(a) * r));
  helix.push([p.x, p.y, p.z]);
}
for (let i = 0; i < helix.length - 1; i++) limb(head, helix[i], helix[i + 1], 0.045, 0.035, MAG, 3);
const HT = [HB[0] + HD.x * HL, HB[1] + HD.y * HL, HB[2] + HD.z * HL];
spike(head, [HB[0] + HD.x * HL * 0.82, HB[1] + HD.y * HL * 0.82, HB[2] + HD.z * HL * 0.82], [HD.x, HD.y, HD.z], HL * 0.22, 0.07, HOT, 5);

// (the head is drawn small: scale it up round its joint)
const HS = 1.25, HJ = [0, 5.1, -2.2];
head.scale.setScalar(HS);
const hw = (p) => [HJ[0] + (p[0] - HJ[0]) * HS, HJ[1] + (p[1] - HJ[1]) * HS, HJ[2] + (p[2] - HJ[2]) * HS];

// ---- THE RUNE HALO: floating rune shards spinning above its back
const RC = [0, 6.15, 0.3];
const halo = joint('Halo', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
const ring = new T.TorusGeometry(1.5, 0.05, 4, 28); ring.rotateX(Math.PI / 2);
put(halo, ring, MAG, RC);
let haloP;
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const p = [RC[0] + Math.cos(a) * 1.5, RC[1] + (k % 2 ? 0.2 : -0.1), RC[2] + Math.sin(a) * 1.5];
  if (!haloP) haloP = p;
  const sh = new T.OctahedronGeometry(0.3, 0); sh.scale(0.55, 1.4, 0.55);
  put(halo, sh, BARD2, p, [0, -a, 0]);
  put(halo, box(0.07, 0.45, 0.2), MAG2, [p[0] + Math.cos(a) * 0.12, p[1], p[2] + Math.sin(a) * 0.12], [0, -a, 0]);
}

// ---- VFX
fx('body', [0, 5.0, -1.9], 'flame', { rate: 16, size: [0.5, 0.05], color: 0xff2ad4, color2: 0xffb0f0, light: 6 });
fx('Tail', tp[2], 'flame', { rate: 12, size: [0.45, 0.05], color: 0xff2ad4, color2: 0x7a0f5e });
fx('Head', hw(HT), 'lightning', { rate: 10, color: 0xff6ae0, color2: 0xffffff, light: 4 });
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
