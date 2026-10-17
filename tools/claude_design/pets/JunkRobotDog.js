// META {"name":"Junk Robot Dog","rarity":"Mythic","egg":"Wasteland","anim":"Dog","accent":"#ff2a1a","bg":"#140f0c","cam":[0,3.6,13.5],"look":[0,2.4,0]}
// ==== MODEL START
// JUNK ROBOT DOG (Mythic): a SCRAP WAR-HOUND bolted together from scorched, rusted armour. Head low and forward:
// a long steel wolf snout with a dropped jaw full of steel fangs and a furnace-orange throat, an angry V visor
// with glowing red slit eyes and a big red TARGETING LENS with crosshairs on one side, blade ears swept back.
// A spiked collar, a circular BUZZSAW spinning out of its spine, smoking exhaust stacks, glowing red cracks and
// vents, piston legs on steel talons planted wide, and a segmented cable tail ending in a crackling red blade.
const RUST = S(0x6e3418), RUST2 = S(0x4e2410), RUST3 = S(0x8a4420), MET = S(0x4b515c), MET2 = S(0x2c3038), DARK = S(0x141619);
const STEEL = S(0xa9b0ba), HAZ = S(0xd2a22a), RED = G(0xff2a1a), HOT = G(0xff7a1a), WHITE = G(0xffe0d0);
const bolt = (parent, p, r) => put(parent, blob(r || 0.07, r || 0.07, r || 0.07, 0), MET2, p);
// a zig-zag glowing crack through points (all on one surface)
const crack = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.045, r || 0.045, RED, 4); };
// ---- CHASSIS (higher at the shoulders: the hound leans forward)
put(root, box(2.1, 1.55, 2.9), RUST, [0, 2.4, 0.3], [-0.06, 0, 0]);
put(root, box(2.26, 0.22, 2.7), RUST2, [0, 3.2, 0.25], [-0.06, 0, 0]); // roof plate
put(root, box(1.7, 0.35, 2.5), MET2, [0, 1.6, 0.3]); // belly pan
put(root, box(1.9, 1.35, 0.3), MET, [0, 2.45, -1.2], [-0.06, 0, 0]); // chest plate
// chest furnace: a grille with a glowing core
put(root, new T.CylinderGeometry(0.52, 0.58, 0.16, 8), MET2, [0, 2.4, -1.38], [Math.PI / 2, 0, 0]);
put(root, blob(0.4, 0.4, 0.1, 1), HOT, [0, 2.4, -1.44]);
for (let k = -2; k <= 2; k++) put(root, box(0.07, 0.8, 0.07), DARK, [k * 0.16, 2.4, -1.5]);
[-0.75, 0.75].forEach((x) => { bolt(root, [x, 2.95, -1.38]); bolt(root, [x, 1.9, -1.38]); });
// scorched side armour with bolts, glowing cracks, hazard stripes, red vents
[-1, 1].forEach((sd) => {
  [[-0.35, 2.55, 0.25, RUST3, 0.06], [0.95, 2.3, -0.08, RUST2, -0.05]].forEach(([z, y, tilt, mat, rz]) => {
    put(root, box(0.12, 1.05, 1.15), mat, [sd * 1.09, y, z], [tilt * 0.3, 0, rz * sd]);
    [[-0.42, -0.48], [0.42, -0.48], [-0.42, 0.48], [0.42, 0.48]].forEach(([dy, dz]) => bolt(root, [sd * 1.17, y + dy, z + dz], 0.06));
  });
  crack(root, [[sd * 1.17, 3.0, -0.6], [sd * 1.17, 2.65, -0.3], [sd * 1.17, 2.75, 0.0], [sd * 1.17, 2.3, 0.3], [sd * 1.17, 2.15, 0.75]]);
  crack(root, [[sd * 1.17, 2.65, 1.2], [sd * 1.17, 2.35, 1.0], [sd * 1.17, 2.05, 1.3]], 0.04);
  for (let k = 0; k < 3; k++) put(root, box(0.06, 0.07, 0.5), RED, [sd * 1.12, 1.95 + k * 0.16, 0.2]); // vents
  for (let k = 0; k < 4; k++) put(root, box(0.06, 0.14, 0.32), k % 2 ? DARK : HAZ, [sd * 1.13, 1.82 + k * 0.14, 1.35], [0.6, 0, 0]);
  // EXHAUST STACKS: thick, raking back, hot glowing mouths
  const pp = curvePts([[sd * 0.66, 2.8, 1.5], [sd * 0.76, 3.15, 1.85], [sd * 0.8, 3.8, 2.05], [sd * 0.82, 4.35, 2.25]], 5);
  chain(root, pp, 0.17, 0.17, MET, 6);
  for (let k = 1; k < 4; k++) put(root, new T.TorusGeometry(0.2, 0.04, 4, 10), DARK, pp[k + 1], [Math.PI / 2 - 0.3, 0, 0]);
  limb(root, [sd * 0.82, 4.3, 2.24], [sd * 0.84, 4.62, 2.36], 0.24, 0.27, MET2, 7);
  put(root, blob(0.2, 0.06, 0.2, 1), HOT, [sd * 0.84, 4.64, 2.37], [-0.35, 0, 0]);
  // scrap spine shards along the roof edge
  [-0.7, -0.1, 0.5].forEach((z, i) => spike(root, [sd * 0.9, 3.28 - z * 0.06, z], [sd * 0.5, 1, 0.45], 0.5 - i * 0.06, 0.13, i % 2 ? STEEL : MET, 4));
});
// tail-end bumper with spikes
put(root, box(1.7, 0.45, 0.32), MET2, [0, 1.95, 1.8]);
[-0.55, 0, 0.55].forEach((x) => spike(root, [x, 1.95, 1.95], [0, 0, 1], 0.3, 0.1, STEEL, 4));
// saw housing: a slot in the spine the blade spins out of
put(root, box(0.42, 0.35, 1.9), MET2, [0, 3.36, 0.3], [-0.06, 0, 0]);
put(root, box(0.46, 0.08, 1.9), HAZ, [0, 3.56, 0.3], [-0.06, 0, 0]);
// ---- NECK + SPIKED COLLAR
limb(root, [0, 2.85, -1.0], [0, 2.95, -1.75], 0.62, 0.58, MET2, 8);
for (let k = 0; k < 3; k++) put(root, new T.TorusGeometry(0.57, 0.05, 4, 12), DARK, [0, 2.95 + k * 0.14, -1.13 - k * 0.15], [Math.PI / 2 - 0.9, 0, 0]);
const CN = [0, 3.12, -1.38], CQ = new T.Euler(Math.PI / 2 - 0.9, 0, 0);
put(root, new T.TorusGeometry(0.72, 0.17, 6, 16), DARK, CN, [Math.PI / 2 - 0.9, 0, 0]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const d = V(Math.cos(a), Math.sin(a), 0).applyEuler(CQ);
  spike(root, [CN[0] + d.x * 0.82, CN[1] + d.y * 0.82, CN[2] + d.z * 0.82], [d.x, d.y, d.z], 0.42, 0.1, STEEL, 4);
}
// ---- BACK BUZZSAW (spins round X)
const SW = [0, 3.5, 0.3];
const saw = joint('Saw', SW, { type: 'move', axis: [1, 0, 0], amp: 0, speed: 1, spin: 6 });
put(saw, new T.CylinderGeometry(0.95, 0.95, 0.07, 18), STEEL, SW, [0, 0, Math.PI / 2]);
put(saw, new T.CylinderGeometry(0.32, 0.32, 0.16, 8), MET2, SW, [0, 0, Math.PI / 2]);
put(saw, new T.TorusGeometry(0.6, 0.035, 3, 18), RED, SW, [0, Math.PI / 2, 0]);
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  const p = [0, SW[1] + Math.cos(a) * 0.93, SW[2] + Math.sin(a) * 0.93];
  spike(saw, p, [0, Math.cos(a) - Math.sin(a) * 0.8, Math.sin(a) + Math.cos(a) * 0.8], 0.28, 0.08, STEEL, 3);
}
// ---- HEAD (low and forward): skull, long wolf snout, angry V visor, targeting lens, blade ears
const HP = [0, 3.3, -1.6];
const head = joint('Head', HP, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.2 });
put(head, box(1.55, 1.1, 1.4), RUST, [0, 3.55, -2.15]);
put(head, box(1.66, 0.22, 1.5), RUST2, [0, 4.15, -2.1], [0.08, 0, 0]); // cranial plate
[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(([x, z]) => bolt(head, [x, 4.27, -2.1 + z], 0.06));
crack(head, [[-0.35, 4.28, -2.7], [-0.15, 4.28, -2.4], [-0.4, 4.28, -2.1], [-0.2, 4.28, -1.7]], 0.04);
// SNOUT: a long steel wedge, nose plate, upper fangs
put(head, box(1.05, 0.55, 1.4), MET, [0, 3.35, -3.4], [-0.08, 0, 0]);
put(head, box(1.12, 0.14, 1.3), RUST3, [0, 3.66, -3.35], [-0.1, 0, 0]);
put(head, box(0.6, 0.3, 0.2), DARK, [0, 3.42, -4.1]);
for (let k = 0; k < 3; k++) put(head, box(0.64, 0.05, 0.06), MET, [0, 3.33 + k * 0.09, -4.21]); // nose grille
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) spike(head, [sd * (0.44 - k * 0.025), 3.1 + k * 0.03, -2.75 - k * 0.28], [0, -1, -0.05], k === 4 ? 0.42 : 0.26, 0.07, STEEL, 4);
  spike(head, [sd * 0.4, 3.12, -3.95], [0, -1, -0.1], 0.5, 0.09, STEEL, 4); // big fang
});
// glowing furnace throat
put(head, box(0.8, 0.3, 1.0), HOT, [0, 3.0, -2.7], [-0.2, 0, 0]);
put(head, box(0.5, 0.18, 0.6), WHITE, [0, 3.0, -2.5], [-0.2, 0, 0]);
// VISOR: dark band in an angry V with red slit eyes, heavy brow plates
[-1, 1].forEach((sd) => {
  put(head, box(0.78, 0.36, 0.2), DARK, [sd * 0.38, 3.88, -2.86], [0, 0, sd * 0.28]);
  put(head, box(0.62, 0.12, 0.08), RED, [sd * 0.38, 3.86, -2.97], [0, 0, sd * 0.28]);
  put(head, box(0.86, 0.2, 0.42), RUST2, [sd * 0.4, 4.1, -2.86], [-0.2, 0, sd * 0.38]); // brow
  bolt(head, [sd * 0.8, 3.55, -2.86], 0.07);
  // cheek vents
  for (let k = 0; k < 3; k++) put(head, box(0.05, 0.06, 0.4), RED, [sd * 0.79, 3.25 + k * 0.14, -2.0]);
});
// TARGETING LENS (on the right, -X): a big red eye with crosshairs + a laser sight
const LX = -0.62, LY = 3.86, LZ = -2.9;
put(head, new T.CylinderGeometry(0.36, 0.4, 0.3, 10), MET2, [LX, LY, LZ], [Math.PI / 2, 0, 0]);
put(head, new T.TorusGeometry(0.34, 0.06, 4, 12), STEEL, [LX, LY, LZ - 0.16]);
put(head, blob(0.28, 0.28, 0.05, 1), RED, [LX, LY, LZ - 0.15]);
put(head, box(0.5, 0.03, 0.03), DARK, [LX, LY, LZ - 0.2]);
put(head, box(0.03, 0.5, 0.03), DARK, [LX, LY, LZ - 0.2]);
put(head, blob(0.07, 0.07, 0.03, 1), WHITE, [LX, LY, LZ - 0.21]);
limb(head, [LX - 0.25, LY + 0.3, -2.4], [LX - 0.25, LY + 0.3, -3.25], 0.06, 0.06, MET, 6);
put(head, ball(0.06, 0), RED, [LX - 0.25, LY + 0.3, -3.28]);
// BLADE EARS swept back (they twitch)
const tri = new T.Shape();
tri.moveTo(-0.32, 0); tri.lineTo(0.32, 0); tri.lineTo(0.0, 1.35); tri.lineTo(-0.32, 0);
[-1, 1].forEach((sd) => {
  const ep = [sd * 0.6, 4.15, -1.75];
  const ej = joint(sd < 0 ? 'EarN' : 'EarP', ep, { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 3.0, phase: sd });
  put(ej, box(0.4, 0.2, 0.36), MET2, ep);
  const e1 = put(ej, new T.ExtrudeGeometry(tri, { depth: 0.12, bevelEnabled: false }), MET, [sd * 0.6, 4.18, -1.8], [1.0, -sd * 0.25, -sd * 0.2]);
  crack(ej, [[sd * 0.62, 4.35, -1.6], [sd * 0.66, 4.55, -1.32], [sd * 0.62, 4.68, -1.05]], 0.03);
});
// ---- JAW: dropped open, steel fangs up
const jaw = joint('Jaw', [0, 3.1, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.0 });
put(jaw, box(0.96, 0.3, 1.6), MET, [0, 2.78, -3.05], [-0.38, 0, 0]);
put(jaw, box(1.0, 0.12, 1.4), RUST2, [0, 2.6, -2.95], [-0.38, 0, 0]);
put(jaw, box(0.9, 0.25, 0.9), MET2, [0, 2.95, -2.4], [-0.3, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) spike(jaw, [sd * (0.38 - k * 0.03), 2.98 - k * 0.12, -2.7 - k * 0.3], [0, 1, 0.2], k === 3 ? 0.36 : 0.22, 0.065, STEEL, 4);
  bolt(jaw, [sd * 0.5, 2.95, -2.3], 0.07);
});
// the head is built high, then the whole head (jaw + ears with it) drops low and forward: a hunting stance
const HDROP = [0, -0.4, -0.15];
['Head', 'Jaw', 'EarN', 'EarP'].forEach((n) => {
  const pt = parts.find((q) => q.name === n);
  pt.g.position.add(V(...HDROP));
  pt.g.userData.joint = pt.g.userData.joint.map((v, i) => v + HDROP[i]);
});
// ---- PISTON LEGS on steel talons, planted wide
[[-0.8, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.9;
    const fx0 = x + sd * (fb === 'F' ? 0.3 : 0.18); // foot x (splayed)
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: sd });
    put(L, blob(0.42, 0.5, 0.52, 1), fb === 'F' ? RUST3 : RUST2, [x + sd * 0.12, 2.05, z]); // armoured shoulder
    spike(L, [x + sd * 0.4, 2.3, z], [sd * 0.6, 0.6, 0.4], 0.42, 0.11, STEEL, 4);
    put(L, new T.CylinderGeometry(0.4, 0.44, 0.2, 10), MET, [x + sd * 0.48, 2.0, z], [0, 0, Math.PI / 2]); // hub
    put(L, new T.CylinderGeometry(0.16, 0.16, 0.24, 6), RED, [x + sd * 0.52, 2.0, z], [0, 0, Math.PI / 2]);
    const knee = [fx0 - sd * 0.05, 0.95, z + (fb === 'B' ? 0.18 : -0.05)];
    limb(L, [x + sd * 0.12, 1.8, z], knee, 0.26, 0.21, MET, 7);
    limb(L, [x + sd * 0.36, 1.65, z + 0.2], [knee[0] + sd * 0.2, 1.0, z + 0.2], 0.05, 0.05, STEEL, 5); // piston rod
    put(L, ball(0.25, 1), DARK, knee);
    limb(L, knee, [fx0, 0.32, z - 0.1], 0.21, 0.18, MET2, 7);
    put(L, box(0.6, 0.32, 0.5), RUST2, [fx0, 0.36, z - 0.12]); // ankle armour
    [-1, 0, 1].forEach((t) => { // three steel talons
      limb(L, [fx0 + t * 0.2, 0.25, z - 0.2], [fx0 + t * 0.24, 0.2, z - 0.6], 0.1, 0.09, MET2, 5);
      spike(L, [fx0 + t * 0.24, 0.2, z - 0.6], [0, -0.75, -0.65], 0.26, 0.09, STEEL, 4);
    });
    put(L, box(0.5, 0.18, 0.35), MET2, [fx0, 0.09, z + 0.05]); // heel pad
  });
});
// ---- CABLE TAIL ending in a crackling red blade
const tail = joint('Tail', [0, 2.95, 1.75], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 3.5 });
const tp = curvePts([[0, 2.95, 1.75], [0, 3.35, 2.3], [0, 3.95, 2.6], [0, 4.55, 2.6], [0, 4.9, 2.35]], 8);
chain(tail, tp, 0.14, 0.09, DARK, 6);
for (let k = 1; k < 8; k++) put(tail, new T.TorusGeometry(0.15, 0.05, 4, 8), MET, tp[k], [Math.PI / 2 - k * 0.2, 0, 0]);
const tip = tp[8];
spike(tail, tip, [0, 0.55, -1], 0.7, 0.16, STEEL, 4);
put(tail, blob(0.18, 0.18, 0.18, 0), RED, tip);
[-1, 1].forEach((sd) => crack(tail, [[tip[0], tip[1], tip[2]], [sd * 0.25, tip[1] + 0.25, tip[2] + 0.1], [sd * 0.2, tip[1] + 0.45, tip[2] - 0.05], [sd * 0.42, tip[1] + 0.62, tip[2]]], 0.035));
// ---- VFX
[-1, 1].forEach((sd) => fx('body', [sd * 0.84, 4.7, 2.4], 'smoke', { color: 0x4a403a, color2: 0x1c1a1a, rate: 6, accel: [0, 0.8, 0.4] }));
fx('Saw', [0, SW[1] + 0.95, SW[2]], 'sparks', { color: 0xffa040, color2: 0xfff0b0, rate: 14, light: 5 });
fx('Tail', [tip[0], tip[1] + 0.2, tip[2]], 'lightning', { color: 0xff2a1a, color2: 0xffb0a0, rate: 12, light: 6 });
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
