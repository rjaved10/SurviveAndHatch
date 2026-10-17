// META {"name":"Junk Robot Dog","rarity":"Mythic","egg":"Wasteland","anim":"Dog","accent":"#7dff4a","bg":"#221a12","cam":[0,3.6,13],"look":[0,2.5,0]}
// ==== MODEL START
// JUNK ROBOT DOG: a scrappy little robot pup bolted together from rusty orange panels. One big glowing green
// camera-lens eye (the other one is a bolted-over patch), floppy hinged metal ears, a spiked collar with a tag,
// glowing green cracks + vents leaking energy, smoking exhaust pipes, a wind-up key spinning in its back and a
// radio-antenna tail that crackles with green lightning. Piston legs on chunky paws.
const RUST = S(0xd2702a), RUST2 = S(0xa9501c), RUST3 = S(0xe58a3a), MET = S(0x737c88), MET2 = S(0x4a515c), DARK = S(0x2b2f36);
const GOLD = S(0xf0c040), TIRE = S(0x24262b), GL = G(0x7dff4a);
const bolt = (parent, p, r) => put(parent, blob(r || 0.07, r || 0.07, r || 0.07, 0), MET2, p);
// a zig-zag glowing crack through points (all on one surface)
const crack = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.045, r || 0.045, GL, 4); };
// ---- CHASSIS
put(root, box(2.0, 1.45, 2.9), RUST, [0, 2.35, 0.3]);
put(root, box(2.16, 0.2, 2.7), RUST2, [0, 3.1, 0.3]); // roof plate
put(root, box(1.7, 0.35, 2.5), MET2, [0, 1.58, 0.3]); // belly pan
put(root, box(1.8, 1.25, 0.25), MET, [0, 2.35, -1.2]); // chest plate
// chest reactor: a round porthole with a glowing green core
put(root, new T.CylinderGeometry(0.5, 0.55, 0.16, 12), MET2, [0, 2.4, -1.36], [Math.PI / 2, 0, 0]);
put(root, new T.TorusGeometry(0.44, 0.07, 5, 14), S(0xcfd6de), [0, 2.4, -1.45]);
put(root, blob(0.36, 0.36, 0.1, 1), GL, [0, 2.4, -1.45]);
put(root, box(0.62, 0.06, 0.05), DARK, [0, 2.4, -1.55], [0, 0, 0.7]);
put(root, box(0.62, 0.06, 0.05), DARK, [0, 2.4, -1.55], [0, 0, -0.7]);
[-0.72, 0.72].forEach((x) => { bolt(root, [x, 2.85, -1.34]); bolt(root, [x, 1.9, -1.34]); });
// patchwork side panels with bolts and glowing cracks
[-1, 1].forEach((sd) => {
  [[-0.35, 2.5, 0.25, RUST3, 0.06], [0.95, 2.25, -0.08, RUST2, -0.05]].forEach(([z, y, tilt, mat, rz]) => {
    put(root, box(0.12, 1.0, 1.15), mat, [sd * 1.04, y, z], [tilt * 0.3, 0, rz * sd]);
    [[-0.4, -0.48], [0.4, -0.48], [-0.4, 0.48], [0.4, 0.48]].forEach(([dy, dz]) => bolt(root, [sd * 1.12, y + dy, z + dz], 0.06));
  });
  crack(root, [[sd * 1.12, 2.95, -0.6], [sd * 1.12, 2.6, -0.3], [sd * 1.12, 2.7, 0.0], [sd * 1.12, 2.25, 0.3], [sd * 1.12, 2.1, 0.75]]);
  crack(root, [[sd * 1.12, 2.6, 1.2], [sd * 1.12, 2.3, 1.0], [sd * 1.12, 2.0, 1.3]], 0.04);
  // a dent patch + a stencil hazard stripe on the hip
  for (let k = 0; k < 3; k++) put(root, box(0.06, 0.14, 0.42), k % 2 ? DARK : GOLD, [sd * 1.08, 1.8 + k * 0.14, 1.3], [0.5, 0, 0]);
  // exhaust pipes: bend up out of the back corners, glowing smoke puffs
  const pp = curvePts([[sd * 0.62, 2.7, 1.6], [sd * 0.7, 2.95, 1.95], [sd * 0.72, 3.55, 2.0], [sd * 0.72, 3.95, 1.92]], 5);
  chain(root, pp, 0.14, 0.14, MET, 6);
  limb(root, [sd * 0.72, 3.9, 1.92], [sd * 0.72, 4.15, 1.92], 0.2, 0.18, MET2, 7);
  put(root, ball(0.17, 1), GL, [sd * 0.72, 4.38, 1.95]);
  put(root, ball(0.12, 1), GL, [sd * 0.8, 4.62, 2.08]);
  put(root, ball(0.08, 1), GL, [sd * 0.7, 4.8, 2.2]);
});
// back hatch with rivets + the socket for the wind-up key
put(root, box(1.1, 0.12, 1.0), MET, [0, 3.25, 0.4]);
[[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]].forEach(([x, z]) => bolt(root, [x, 3.33, 0.4 + z]));
limb(root, [0, 3.2, 0.4], [0, 3.55, 0.4], 0.3, 0.3, MET2, 8);
// spiked studded tail-end bumper
put(root, box(1.6, 0.4, 0.3), MET2, [0, 1.9, 1.78]);
[-0.5, 0, 0.5].forEach((x) => bolt(root, [x, 1.9, 1.95], 0.08));
// ---- NECK + SPIKED COLLAR with a tag
limb(root, [0, 2.8, -1.0], [0, 3.55, -1.5], 0.55, 0.5, MET2, 8);
for (let k = 0; k < 4; k++) put(root, new T.TorusGeometry(0.5 - k * 0.0, 0.05, 4, 12), DARK, [0, 2.95 + k * 0.17, -1.1 - k * 0.11], [Math.PI / 2 - 0.58, 0, 0]);
const col = put(root, new T.TorusGeometry(0.66, 0.15, 6, 14), S(0x3b2c24), [0, 3.15, -1.25], [Math.PI / 2 - 0.58, 0, 0]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const d = V(Math.cos(a), 0, Math.sin(a)).applyEuler(new T.Euler(-0.58, 0, 0));
  const p = [d.x * 0.78, 3.15 + d.y * 0.78, -1.25 + d.z * 0.78];
  if (a > 1.2 && a < 1.95) continue; // (not under the chin: the tag hangs there)
  spike(root, p, [d.x, d.y, d.z], 0.32, 0.09, S(0xcfd6de), 5);
}
put(root, new T.TorusGeometry(0.09, 0.03, 4, 8), GOLD, [0, 2.6, -1.82], [0, 0, 0]);
put(root, blob(0.24, 0.24, 0.06, 1), GOLD, [0, 2.38, -1.85]);
put(root, box(0.14, 0.04, 0.03), DARK, [0, 2.4, -1.92]);
// ---- WIND-UP KEY (spins)
const key = joint('Key', [0, 3.6, 0.4], { type: 'move', axis: [0, 1, 0], spin: 2.2 });
limb(key, [0, 3.5, 0.4], [0, 4.25, 0.4], 0.11, 0.11, MET, 6);
put(key, box(0.5, 0.22, 0.22), MET2, [0, 4.3, 0.4]);
[-1, 1].forEach((sd) => {
  const lob = new T.TorusGeometry(0.36, 0.12, 5, 12);
  put(key, lob, GOLD, [sd * 0.48, 4.62, 0.4]);
  put(key, blob(0.24, 0.24, 0.06, 1), GL, [sd * 0.48, 4.62, 0.4]);
});
put(key, ball(0.16, 1), GOLD, [0, 4.45, 0.4]);
// ---- HEAD (cocks + nods)
const HP = [0, 3.55, -1.5], HSC = 1.2; // (the head is built at 1x and scaled up round the neck: big cute head)
const hs = (p) => [HP[0] + (p[0] - HP[0]) * HSC, HP[1] + (p[1] - HP[1]) * HSC, HP[2] + (p[2] - HP[2]) * HSC];
const head = joint('Head', HP, { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 2.4 });
head.scale.setScalar(HSC);
put(head, box(1.75, 1.6, 1.55), RUST, [0, 4.3, -1.85]);
put(head, box(1.85, 0.22, 1.65), RUST2, [0, 5.18, -1.82]); // dented cap plate
put(head, box(1.0, 0.12, 1.1), MET, [0.2, 5.32, -1.8], [0, 0.3, 0.05]);
[[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.78, 0.0]].forEach(([x, z]) => bolt(head, [0.2 + x, 5.4, -1.8 + z], 0.06));
// LONG BOXY SNOUT with two pipe nostrils, and a dropped jaw plate (a happy open mouth with a glowing tongue)
put(head, box(1.15, 0.62, 1.1), RUST3, [0, 3.95, -2.95]);
put(head, box(1.2, 0.1, 1.0), RUST2, [0, 4.28, -2.9]);
[-1, 1].forEach((sd) => {
  put(head, new T.CylinderGeometry(0.15, 0.15, 0.2, 8), DARK, [sd * 0.24, 4.0, -3.5], [Math.PI / 2, 0, 0]);
  put(head, new T.CylinderGeometry(0.09, 0.09, 0.22, 8), P(0x0c0d10), [sd * 0.24, 4.0, -3.53], [Math.PI / 2, 0, 0]);
});
put(head, box(0.9, 0.34, 0.9), DARK, [0, 3.55, -2.7]); // mouth inside
put(head, box(1.05, 0.16, 1.05), RUST2, [0, 3.3, -2.92], [-0.18, 0, 0]); // the jaw plate
put(head, blob(0.3, 0.07, 0.36, 1), GL, [0, 3.45, -3.05], [-0.18, 0, 0]); // glowing tongue
[-1, 1].forEach((sd) => spike(head, [sd * 0.38, 3.68, -3.38], [0, -1, 0], 0.16, 0.06, S(0xcfd6de), 4)); // two little fangs
// THE EYE: a big camera lens on the right, glowing green, with a hinged visor brow
const LX = 0.38, LY = 4.62, LZ = -2.64;
put(head, new T.CylinderGeometry(0.56, 0.6, 0.3, 12), MET2, [LX, LY, LZ + 0.08], [Math.PI / 2, 0, 0]);
put(head, new T.CylinderGeometry(0.5, 0.52, 0.3, 12), DARK, [LX, LY, LZ - 0.1], [Math.PI / 2, 0, 0]);
put(head, new T.TorusGeometry(0.5, 0.08, 5, 16), MET, [LX, LY, LZ - 0.28]);
put(head, new T.CircleGeometry(0.44, 14), P(0x10141a), [LX, LY, LZ - 0.26], [Math.PI, 0, 0]);
put(head, blob(0.34, 0.34, 0.06, 1), GL, [LX, LY - 0.03, LZ - 0.28]);
put(head, blob(0.19, 0.2, 0.05, 1), P(0x0b2a10), [LX - 0.02, LY - 0.05, LZ - 0.34]);
put(head, blob(0.09, 0.09, 0.04, 1), P(0xffffff), [LX + 0.12, LY + 0.12, LZ - 0.38]);
put(head, blob(0.05, 0.05, 0.03, 1), P(0xffffff), [LX - 0.12, LY - 0.14, LZ - 0.38]);
put(head, box(0.95, 0.16, 0.3), DARK, [LX, LY + 0.62, LZ - 0.05], [0.25, 0, -0.12]);
// the other eye: a small bolted cover with a crossed scratch, and a dim little LED
put(head, new T.CylinderGeometry(0.3, 0.3, 0.12, 10), MET, [-0.5, 4.67, -2.64], [Math.PI / 2, 0, 0]);
put(head, box(0.42, 0.06, 0.04), DARK, [-0.5, 4.67, -2.71], [0, 0, 0.7]);
put(head, box(0.42, 0.06, 0.04), DARK, [-0.5, 4.67, -2.71], [0, 0, -0.7]);
[0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 2 + 0.78; bolt(head, [-0.5 + Math.cos(a) * 0.22, 4.67 + Math.sin(a) * 0.22, -2.71], 0.045); });
put(head, ball(0.06, 1), G(0xff4a3a), [-0.5, 5.08, -2.64]);
// cheek rivets + rosy little heat vents
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) put(head, box(0.05, 0.06, 0.32), k === 1 ? P(0xff8a6a) : DARK, [sd * 0.89, 3.85 + k * 0.13, -2.2]);
  bolt(head, [sd * 0.89, 4.65, -1.3], 0.07); bolt(head, [sd * 0.89, 3.75, -1.3], 0.07);
});
crack(head, [[-0.88, 4.75, -2.3], [-0.88, 4.45, -2.0], [-0.88, 4.55, -1.7], [-0.88, 4.2, -1.4]], 0.04);
crack(head, [[0.88, 3.7, -1.6], [0.88, 3.95, -1.35], [0.88, 3.8, -1.1]], 0.04);
crack(head, [[-0.4, 5.29, -2.3], [-0.2, 5.29, -2.0], [-0.45, 5.29, -1.75], [-0.25, 5.29, -1.45]], 0.04);
// tall pointy ear plates on hinges (they flick)
const tri = new T.Shape();
tri.moveTo(-0.42, 0); tri.lineTo(0.42, 0); tri.lineTo(0.05, 1.25); tri.lineTo(-0.42, 0);
const triIn = new T.Shape();
triIn.moveTo(-0.26, 0.12); triIn.lineTo(0.26, 0.12); triIn.lineTo(0.04, 0.9); triIn.lineTo(-0.26, 0.12);
[-1, 1].forEach((sd) => {
  const ep = [sd * 0.62, 5.25, -1.45];
  const ej = joint(sd < 0 ? 'EarN' : 'EarP', hs(ep), { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 3.0, phase: sd });
  const ear = new T.Group(); // (built in 1x head coords, scaled with the head: x -> hs(x))
  ear.position.copy(V(...HP).multiplyScalar(1 - HSC)).sub(V(...hs(ep)));
  ear.scale.setScalar(HSC); ej.add(ear);
  const e1 = put(ear, new T.ExtrudeGeometry(tri, { depth: 0.14, bevelEnabled: false }), RUST, [sd * 0.62, 5.2, -1.4], [0.15, sd * 0.35, -sd * 0.28]);
  const e2 = put(ear, new T.ExtrudeGeometry(triIn, { depth: 0.06, bevelEnabled: false }), DARK, [sd * 0.62, 5.2, -1.45], [0.15, sd * 0.35, -sd * 0.28]);
  e2.translateZ(-0.03);
  put(ear, box(0.5, 0.18, 0.3), MET2, [sd * 0.62, 5.25, -1.35]); // hinge block
  bolt(ear, [sd * 0.9, 5.25, -1.35], 0.06);
  crack(ear, [[sd * 0.6, 5.4, -1.56], [sd * 0.66, 5.65, -1.56], [sd * 0.58, 5.9, -1.56]], 0.03);
});
// ---- PISTON LEGS on chunky paws
[[-0.8, 'F'], [1.3, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.8;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: sd });
    put(L, blob(0.36, 0.42, 0.46, 1), fb === 'F' ? RUST3 : RUST2, [x + sd * 0.1, 2.0, z]); // armoured shoulder/hip
    put(L, new T.CylinderGeometry(0.42, 0.46, 0.2, 12), MET, [x + sd * 0.42, 2.0, z], [0, 0, Math.PI / 2]); // hub disc
    put(L, new T.CylinderGeometry(0.26, 0.26, 0.24, 10), MET2, [x + sd * 0.46, 2.0, z], [0, 0, Math.PI / 2]);
    put(L, new T.CylinderGeometry(0.1, 0.1, 0.28, 6), RUST2, [x + sd * 0.48, 2.0, z], [0, 0, Math.PI / 2]);
    limb(L, [x + sd * 0.1, 1.8, z], [x + sd * 0.1, 0.95, z + (fb === 'B' ? 0.12 : -0.05)], 0.24, 0.2, MET, 7);
    limb(L, [x + sd * 0.32, 1.65, z + 0.2], [x + sd * 0.3, 1.0, z + 0.2], 0.05, 0.05, S(0xcfd6de), 5); // piston rod
    put(L, ball(0.24, 1), DARK, [x + sd * 0.1, 0.95, z + (fb === 'B' ? 0.12 : -0.05)]);
    limb(L, [x + sd * 0.1, 0.95, z + (fb === 'B' ? 0.12 : -0.05)], [x + sd * 0.1, 0.32, z - 0.05], 0.2, 0.18, MET2, 7);
    put(L, box(0.56, 0.3, 0.46), RUST2, [x + sd * 0.1, 0.42, z - 0.08]); // ankle armour
    [-1, 1].forEach((k) => { // split two-toe hoof
      put(L, box(0.27, 0.3, 0.72), MET2, [x + sd * 0.1 + k * 0.15, 0.15, z - 0.18]);
      put(L, box(0.27, 0.16, 0.3), MET2, [x + sd * 0.1 + k * 0.15, 0.08, z - 0.62], [0, 0, 0]);
    });
  });
});
// ---- ANTENNA TAIL (wags; crackles with green lightning)
const tail = joint('Tail', [0, 3.0, 1.75], { type: 'move', axis: [0, 0, 1], amp: 0.3, speed: 6.0 });
put(tail, blob(0.3, 0.2, 0.3, 1), MET2, [0, 3.05, 1.8]);
for (let k = 0; k < 5; k++) put(tail, new T.TorusGeometry(0.17, 0.045, 4, 10), S(0xcfd6de), [0, 3.2 + k * 0.1, 1.82 + k * 0.02], [Math.PI / 2, 0, 0]);
limb(tail, [0, 3.7, 1.92], [0, 5.0, 2.15], 0.07, 0.045, MET, 5);
limb(tail, [0, 4.35, 2.04], [0, 4.35, 2.04 + 0.01], 0.11, 0.11, MET2, 6);
put(tail, box(0.6, 0.06, 0.06), MET2, [0, 4.6, 2.08]);
put(tail, ball(0.07, 1), GL, [0.32, 4.6, 2.08]); put(tail, ball(0.07, 1), GL, [-0.32, 4.6, 2.08]);
put(tail, ball(0.22, 1), GL, [0, 5.12, 2.17]);
[-1, 1].forEach((sd) => crack(tail, [[sd * 0.18, 5.15, 2.17], [sd * 0.42, 5.3, 2.12], [sd * 0.36, 5.45, 2.2], [sd * 0.62, 5.62, 2.15]], 0.035));
// ---- ITS OWN TRICKS
act('Malfunction', 2.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.14, c: 'wave', f: 9, t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.12, c: 'wave', f: 11, t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'hold', t0: 0.1, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'wave', f: 13, t0: 0.2, t1: 2.0 },
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 2.2 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 7, t0: 0, t1: 2.2 },
  { p: 'Key', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Antenna Spin', 1.8, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.2, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.8 },
]);
act('Wind Up Zoom', 2.4, [
  { p: 'Key', k: 'rot', ax: [0, 1, 0], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.9, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.9, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 6, t0: 0.9, t1: 2.3 },
]);
act('Sit And Beg', 2.3, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.42, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.35, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.15, t1: 2.15 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.15, t1: 2.15 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 3, t0: 0.5, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'wave', f: 3, t0: 0.5, t1: 2.0 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.42, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.42, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'hold', t0: 0.3, t1: 2.1 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 5, t0: 0.2, t1: 2.2 },
]);
// ==== MODEL END
