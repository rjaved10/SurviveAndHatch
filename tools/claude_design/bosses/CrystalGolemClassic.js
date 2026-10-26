// META {"name":"Crystal Golem","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#ff9ae8","bg":"#0e1430","cam":[-28,14,-38],"look":[0,11,0]}
// ==== MODEL START
// THE CRYSTAL GOLEM - the OLD Crystal guardian rebuilt (owner: "crystals guardian is a big downgrade from before" ->
// "Rebuild the old one, cooler"): a hulking dark-navy stone golem, a square head with angry glowing pink-white eyes +
// a glowing pink mouth, a crown of little cyan + pink crystals, HUGE pink/lilac crystal clusters bursting off both
// shoulders, a big glowing diamond in its chest, a pink halo ring round its head, giant cyan crystal block FISTS with
// white arrow marks. Cooler: glowing cyan crystal veins cracking through the stone, rays off the chest gem, crystal
// knuckles + forearm shards, gem-tipped crown, sparkles, eye-pop + jaw-drop take. Faces -Z, ground y = 0, ~25 tall
// (the game scales it to the old one's ~46 studs).
const STONE = S(0x2a2d48), STONE2 = S(0x353a5c), STONE3 = S(0x1f2138), CYAN = S(0x8ff0ff), CYAN2 = S(0x5fd8f0), WHITEC = S(0xf0fcff);
const PINK = S(0xff9ae8), PINK2 = S(0xf27ad8), LILAC = S(0xc890ff), LILAC2 = S(0xa86cf0);
const GEM = G(0xf4ffff), GEMC = G(0x8ff0ff), VEIN = G(0x7fe8ff), EYE = G(0xffc8f4), MOUTH = G(0xff6ad8), HALO = G(0xff8ae0), SPARK = G(0xffffff), BLK = P(0x10101e);
const HIPS = bone('Hips', null, [0, 7.0, 0]);
const LEGL = bone('LegL', 'Hips', [2.6, 7.0, 0]);
const LEGR = bone('LegR', 'Hips', [-2.6, 7.0, 0]);
const CHEST = bone('Chest', 'Hips', [0, 8.0, 0]);
const HEAD = bone('Head', 'Chest', [0, 16.6, -0.2]);
const JAW = bone('Jaw', 'Head', [0, 17.4, -1.6]);
const EYES = bone('Eyes', 'Head', [0, 19.2, -2.8]);
const LIDS = bone('Lids', 'Head', [0, 19.2, -2.8]);
const SH = {}, EL = {}, HA = {};
[['L', 1], ['R', -1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 6.4, 15.2, 0]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 8.6, 10.6, -0.4]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 9.6, 6.4, -1.4]);
});
// ---- LEGS: two thick stone blocks, dark feet, crystal shards on the shins
[[LEGL, 1], [LEGR, -1]].forEach(([L, sd]) => {
  put(L, box(3.6, 6.2, 3.8), STONE, [sd * 2.6, 3.9, 0.2]); // y 0.8..7.0
  put(L, box(4.0, 1.0, 4.6), STONE3, [sd * 2.6, 0.5, -0.1]); // the foot
  spike(L, [sd * 3.6, 3.4, -1.4], [sd * 0.6, 0.8, -0.5], 1.2, 0.35, CYAN, 4);
  put(L, box(0.3, 3.0, 0.2), VEIN, [sd * 1.9, 4.2, -1.72], [0, 0, sd * 0.3]); // a glowing crystal vein
});
// ---- the TORSO: a huge stone block, plates, glowing veins, the blazing chest DIAMOND with rays
put(CHEST, box(10.2, 8.0, 6.4), STONE, [0, 11.6, 0.2]); // y 7.6..15.6, front z -3.0
put(CHEST, box(8.6, 1.4, 6.6), STONE2, [0, 8.2, 0.2]); // the belly plate
put(CHEST, box(10.6, 1.0, 6.8), STONE2, [0, 15.5, 0.2]); // the collar ridge
[[-3.8, 11.0, 0.4], [3.6, 13.6, -0.5], [-3.2, 14.2, 0.3], [4.0, 9.6, 0.2]].forEach(([x, y, r]) => put(CHEST, box(0.3, 2.6, 0.2), VEIN, [x, y, -3.12], [0, 0, r])); // glowing veins
put(CHEST, new T.OctahedronGeometry(1.7, 0), GEM, [0, 11.9, -3.25]).scale.set(1, 1.15, 0.45); // THE DIAMOND
put(CHEST, new T.OctahedronGeometry(2.3, 0), GEMC, [0, 11.9, -3.12]).scale.set(1, 1.15, 0.25);
for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; put(CHEST, box(1.5, 0.14, 0.12), SPARK, [Math.cos(a) * 3.0, 11.9 + Math.sin(a) * 3.0, -3.18], [0, 0, a]); } // rays
// crystals poking out of its back
[[-2.4, 15.6, 3.2], [1.8, 14.2, 3.4], [0, 11.0, 3.4]].forEach(([x, y, z], i) => spike(CHEST, [x, y, z], [x * 0.1, 0.6, 1], 2.2, 0.6, i % 2 ? PINK : LILAC, 5));
// ---- the HEAD: a square stone block, angry glowing eyes under a heavy brow, a glowing pink mouth
put(HEAD, box(5.8, 5.0, 5.4), STONE2, [0, 19.0, -0.2]); // y 16.5..21.5, front z -2.9
put(HEAD, box(6.0, 0.9, 5.6), STONE3, [0, 20.4, -0.25]); // the heavy brow ridge
put(HEAD, box(4.6, 1.2, 0.2), BLK, [0, 19.25, -2.95]); // the dark band the eyes burn out of
[-1, 1].forEach((sd) => {
  put(EYES, box(1.5, 0.55, 0.45), EYE, [sd * 1.15, 19.2, -3.05], [0, 0, sd * 0.32]); // angry eyes (thick)
  put(LIDS, box(1.65, 0.75, 0.5), STONE2, [sd * 1.15, 19.2, -3.07], [0, 0, sd * 0.32]);
});
put(HEAD, box(3.2, 0.5, 0.2), MOUTH, [0, 17.9, -2.98]); // the upper lip glow
// the JAW (own bone): the chin block + a jagged glowing mouth, crystal teeth
put(JAW, box(5.2, 1.2, 4.8), STONE3, [0, 16.6, -0.4]);
put(JAW, box(3.0, 0.6, 0.2), MOUTH, [0, 17.35, -2.86]);
for (let k = 0; k < 4; k++) spike(JAW, [-1.05 + k * 0.7, 17.15, -2.95], [0, 1, 0], 0.55, 0.16, WHITEC, 4);
// the CROWN: a ring of little cyan + pink crystals round the top of its head, gem-tipped
for (let k = 0; k < 10; k++) {
  const a = k / 10 * Math.PI * 2, x = Math.cos(a) * 2.3, z = -0.2 + Math.sin(a) * 2.1;
  const h = 1.1 + ((k * 3) % 4) * 0.35 + (Math.sin(a) < 0 ? 0.3 : 0);
  put(HEAD, box(0.5, h, 0.5), k % 2 ? PINK : CYAN, [x, 21.5 + h / 2, z], [0, a, 0]);
  put(HEAD, new T.OctahedronGeometry(0.3, 0), k % 2 ? GEMC : SPARK, [x, 21.5 + h + 0.2, z]);
}
// the pink HALO, tilted round its head
put(HEAD, new T.TorusGeometry(4.8, 0.16, 6, 32), HALO, [0, 20.4, -0.2], [Math.PI / 2 - 0.28, 0.25, 0]); // (wide enough to clear his head - owner: "band lowkey going through his head")
// ---- the SHOULDERS: stone blocks bursting with HUGE pink + lilac crystal clusters (its signature)
[['L', 1], ['R', -1]].forEach(([s, sd]) => {
  put(CHEST, box(4.4, 4.2, 5.4), STONE, [sd * 6.6, 15.4, 0.2]); // the shoulder block
  put(CHEST, box(4.6, 0.6, 5.6), STONE2, [sd * 6.6, 17.6, 0.2]);
  [[0.0, 0, 5.6, 1.15, 0.15], [1.4, 0.8, 4.4, 0.95, 0.45], [-1.2, -0.6, 4.0, 0.9, -0.2], [0.8, -1.4, 3.2, 0.75, 0.7], [-0.6, 1.5, 3.0, 0.7, -0.5]].forEach(([dx, dz, h, w, tilt], i) => {
    const base = [sd * (6.6 + dx * 0.6), 17.6, 0.6 + dz];
    const dir = [sd * (0.35 + tilt * 0.4), 1, 0.25 + dz * 0.1];
    const L = Math.hypot(...dir), u = dir.map((v) => v / L);
    const c = [base[0] + u[0] * h / 2, base[1] + u[1] * h / 2, base[2] + u[2] * h / 2];
    const m = put(CHEST, box(w, h, w), [PINK, LILAC, PINK2, LILAC2, PINK][i], c);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...u));
    spike(CHEST, [base[0] + u[0] * h, base[1] + u[1] * h, base[2] + u[2] * h], u, w * 0.9, w * 0.55, [PINK, LILAC, PINK2, LILAC2, PINK][i], 4); // its point
  });
  // ---- the ARM: stone upper arm, a forearm with cyan shards, a giant cyan crystal FIST
  limb(SH[s], [sd * 6.6, 14.2, 0], [sd * 8.6, 10.6, -0.4], 1.5, 1.35, STONE3, 6);
  limb(EL[s], [sd * 8.6, 10.6, -0.4], [sd * 9.6, 7.4, -1.2], 1.35, 1.25, STONE, 6);
  [[0.4, 9.6], [-0.3, 8.6]].forEach(([dz, y]) => spike(EL[s], [sd * 9.9, y, -0.8 + dz], [sd * 1, 0.4, -0.2], 1.3, 0.35, CYAN2, 4));
  put(HA[s], box(4.0, 3.8, 4.2), CYAN, [sd * 9.8, 5.2, -1.6]); // the FIST (y 3.3..7.1)
  put(HA[s], box(4.1, 0.5, 4.3), CYAN2, [sd * 9.8, 7.0, -1.6]);
  // the white arrow mark on its front face
  const tri = put(HA[s], new T.CylinderGeometry(0.9, 0.9, 0.2, 3), WHITEC, [sd * 9.8 + 0.15, 5.1, -3.84]);
  tri.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  for (let k = 0; k < 3; k++) spike(HA[s], [sd * 9.8 + (k - 1) * 1.1, 6.6, -3.5], [0, 0.6, -1], 0.7, 0.28, GEMC, 4); // crystal knuckles
});
// sparkles drifting round it
[[-11, 18, -2], [11.5, 20, 1], [-8, 23, 2], [9, 12, -3.5], [-12.5, 10, 1.5], [6, 25, -1]].forEach(([x, y, z], i) => { const g = put(HIPS, new T.OctahedronGeometry(0.4 + (i % 2) * 0.15, 0), i % 2 ? GEMC : SPARK, [x, y, z]); g.scale.set(0.6, 1.4, 0.6); });

// ==== ANIMATIONS (degrees)
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [ // heavy breathing, fists flexing, head turning
  A(0, { Chest: [0, -5, 0], Head: [-2, -8, 0], ShoulderL: [4, 0, 4], ShoulderR: [4, 0, -4], Jaw: [0, 0, 0] }, { y: 0 }),
  A(1.5, { Chest: [3, 5, 0], Head: [2, 8, 0], ShoulderL: [-4, 0, 8], ShoulderR: [-4, 0, -8], Jaw: [-5, 0, 0] }, { y: 0.3 }),
] });
anim('Walk', { dur: 1.2, loop: true, keys: [ // heavy stomping
  A(0, { LegL: [-22, 0, 0], LegR: [22, 0, 0], ShoulderL: [20, 0, 4], ShoulderR: [-20, 0, -4], Chest: [0, 6, 0] }, { y: 0 }),
  A(0.3, { LegL: [0, 0, 0], LegR: [0, 0, 0], Chest: [0, 0, 0] }, { y: 0.5 }),
  A(0.6, { LegL: [22, 0, 0], LegR: [-22, 0, 0], ShoulderL: [-20, 0, 4], ShoulderR: [20, 0, -4], Chest: [0, -6, 0] }, { y: 0 }),
  A(0.9, { LegL: [0, 0, 0], LegR: [0, 0, 0], Chest: [0, 0, 0] }, { y: 0.5 }),
] });
const sleepPose = (k) => ({ Chest: [-14 + k, 0, 0], Head: [-22 + k, 0, 4], ShoulderL: [-6, 0, 2], ShoulderR: [-6, 0, -2], Jaw: [0, 0, 0] }); // slumped, chin down
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -0.6 }), A(2, sleepPose(4), { y: -0.4 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -0.6 }),
  A(0.25, mix(sleepPose(0), { Head: [16, 0, 0], Jaw: [-20, 0, 0] }), { y: 0 }, 'o'),
  A(0.8, { Chest: [6, 0, 0], Head: [6, 14, 0] }, { y: 0.3 }, 'b'),
  A(1.0, { Chest: [6, 0, 0], Head: [6, -14, 0] }),
  A(1.2, {}),
] });
// ROAR: rears back, both crystal fists raised high, jaw dropped
const roar = { Chest: [14, 0, 0], Head: [20, 0, 0], Jaw: [-30, 0, 0], ShoulderL: [-10, 0, 80], ShoulderR: [-10, 0, -80], ElbowL: [-30, 0, 0], ElbowR: [-30, 0, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.5, roar, { y: 1.0 }, 'b'),
  A(0.9, mix(roar, { Head: [24, 4, 0] }), { y: 1.2 }),
  A(1.3, mix(roar, { Head: [18, -4, 0] }), { y: 1.0 }),
  A(2.3, {}),
] });
// CHARGE: SLAMS both fists down in front of it
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { Chest: [10, 0, 0], ShoulderL: [-120, 0, 20], ShoulderR: [-120, 0, -20], Head: [6, 0, 0], Jaw: [-12, 0, 0] }, { y: 0.6 }, 'b'),
  A(0.7, { Chest: [-18, 0, 0], ShoulderL: [-50, 0, 6], ShoulderR: [-50, 0, -6], Head: [-6, 0, 0], Jaw: [-16, 0, 0] }, { f: 0.8, y: -0.2 }),
  A(1.1, { Chest: [-16, 0, 0], ShoulderL: [-46, 0, 6], ShoulderR: [-46, 0, -6], Head: [-4, 0, 0], Jaw: [-10, 0, 0] }, { f: 0.8 }),
  A(1.4, {}),
] });
// ==== THE BOSS FIGHT (BossFights / BossClient: `hit` = the moment the server's hit lands; +X shoulder = swing the arm
// forward / up in front, ShoulderL +Z / ShoulderR -Z = raise it out to the side, +X chest = lean back, -X jaw = open)
const fists = (x, z) => ({ ShoulderL: [x, 0, z], ShoulderR: [x, 0, -z] });
// CRYSTAL PRISON (hit 2.8): it points a fist at you, and slowly CLOSES its hand as the cage seals... then crushes it
const point = (k) => ({ ShoulderR: [80, 0, -10], ElbowR: [0, 0, 0], ShoulderL: [10, 0, 30], Chest: [4, -16, 0], Head: [4, -12, 0], Jaw: [-14 - 10 * k, 0, 0] });
anim('CrystalPrison', { dur: 3.2, hit: 2.8, keys: [
  A(0, {}),
  A(0.6, point(0), { y: 0.3 }, 'b'),
  A(1.6, point(1), { y: 0.4 }),
  A(2.4, mix(point(1), { ShoulderR: [86, 0, -14], Chest: [6, -18, 0] }), { y: 0.5 }),
  A(2.8, mix(point(1), { ShoulderR: [60, 0, -6], Chest: [-10, -10, 0], Jaw: [-36, 0, 0] }), { y: -0.4 }, 'i'),
  A(3.2, {}),
] });
// MIRROR SHARDS (hit 1.0): arms crossed in front, gathering... then FLUNG wide - the shards fly out
anim('MirrorShards', { dur: 1.8, hit: 1.0, keys: [
  A(0, {}),
  A(0.6, mix(fists(70, -30), { Chest: [-10, 0, 0], Head: [-6, 0, 0], Jaw: [-10, 0, 0] }), { y: -0.4 }, 'o'),
  A(0.85, mix(fists(74, -34), { Chest: [-12, 0, 0], Head: [-8, 0, 0], Jaw: [-14, 0, 0] }), { y: -0.5 }),
  A(1.0, mix(fists(20, 95), { Chest: [12, 0, 0], Head: [14, 0, 0], Jaw: [-40, 0, 0] }), { y: 0.4 }, 'i'),
  A(1.8, mix(fists(10, 40), { Chest: [4, 0, 0] })),
] });
// CRYSTAL TREMOR (hit 2.8, then DRAINED): both crystal fists raised high, glowing, charging... SMASHED into the floor -
// the red tiles shatter
const pound = mix(fists(62, 14), { Hips: [-12, 0, 0], Chest: [-22, 0, 0], Head: [-4, 0, 0], Jaw: [-30, 0, 0], LegL: [16, 0, 0], LegR: [16, 0, 0] });
anim('CrystalTremor', { dur: 3.4, hit: 2.8, keys: [
  A(0, {}),
  A(0.8, mix(fists(160, 18), { Chest: [16, 0, 0], Head: [12, 0, 0], Jaw: [-30, 0, 0] }), { y: 1.4 }, 'b'),
  A(1.6, mix(fists(166, 12), { Chest: [18, 0, 3], Head: [14, 0, 0], Jaw: [-36, 0, 0] }), { y: 1.7 }),
  A(2.4, mix(fists(170, 16), { Chest: [20, 0, -3], Head: [16, 0, 0], Jaw: [-40, 0, 0] }), { y: 1.9 }),
  A(2.8, pound, { y: -1.6, f: 0.8 }, 'i'),
  A(3.4, mix(pound, { Jaw: [-20, 0, 0] }), { y: -1.5, f: 0.8 }),
] });
// PRISM LASER (hit 1.6): it rears back, fists spread wide, chest thrust out, the gem charging... then FIRES - and holds
// the pose while the game turns it round with the sweeping beam
const beam = mix(fists(-20, 70), { Chest: [6, 0, 0], Head: [-4, 0, 0], Jaw: [-40, 0, 0], LegL: [-10, 0, 0], LegR: [10, 0, 0] });
anim('PrismLaser', { dur: 2.2, hit: 1.6, keys: [
  A(0, {}),
  A(0.5, mix(fists(-30, 60), { Chest: [18, 0, 0], Head: [16, 0, 0], Jaw: [-10, 0, 0] }), { y: 0.6, f: -0.6 }, 'o'),
  A(1.0, mix(fists(-34, 66), { Chest: [22, 0, 0], Head: [18, 0, 0], Jaw: [-6, 0, 0] }), { y: 0.8, f: -0.8 }),
  A(1.35, mix(fists(-36, 70), { Chest: [24, 3, 0], Head: [20, 0, 0], Jaw: [-4, 0, 0] }), { y: 0.9, f: -0.9 }),
  A(1.6, beam, { y: 0.2, f: 0.4 }, 'i'),
  A(2.2, mix(beam, { Chest: [8, 0, 0] }), { y: 0.3, f: 0.4 }),
] });
// STUNNED (loop): its fists are STUCK in the floor - hunched over, tugging, head lolling, sparks
const stuck = (sd) => mix(fists(58, 12), { ShoulderL: [58 + 6 * sd, 0, 12], ShoulderR: [58 - 6 * sd, 0, -12], Hips: [-12, 0, 0], Chest: [-24, 0, 4 * sd], Head: [-12, 10 * sd, 12 * sd], Jaw: [-30, 0, 0], LegL: [14, 0, 0], LegR: [14, 0, 0] });
anim('Stunned', { dur: 2.2, loop: true, keys: [
  A(0, stuck(1), { y: -1.4, f: 0.8 }),
  A(0.55, mix(stuck(0), { Chest: [-18, 0, 0], Head: [-6, 0, 0] }), { y: -1.1, f: 0.8 }),
  A(1.1, stuck(-1), { y: -1.4, f: 0.8 }),
  A(1.65, mix(stuck(0), { Chest: [-18, 0, 0], Head: [-6, 0, 0] }), { y: -1.1, f: 0.8 }),
] });
anim('Flinch', { dur: 0.45, keys: [
  A(0, {}),
  A(0.08, mix(fists(-10, 24), { Chest: [10, -8, 0], Head: [14, -10, 0], Jaw: [-24, 0, 0] }), { y: 0.2, f: -0.6 }, 'o'),
  A(0.45, {}),
] });
// DEATH: it staggers, cracks spreading, and topples backwards with a crash
anim('Death', { dur: 2.6, keys: [
  A(0, {}),
  A(0.4, mix(fists(30, 70), { Chest: [16, 0, 0], Head: [24, 0, 0], Jaw: [-44, 0, 0] }), { y: 0.6 }, 'o'),
  A(1.0, mix(fists(10, 40), { Chest: [6, 10, 8], Head: [10, 10, 10], Jaw: [-36, 0, 0], LegL: [20, 0, 0] }), { y: 0, f: -0.6 }),
  A(1.8, mix(fists(-40, 60), { Hips: [50, 0, 6], Chest: [16, 0, 0], Head: [12, 0, 0], Jaw: [-40, 0, 0], LegL: [-40, 0, 0], LegR: [-30, 0, 0] }), { y: -3, f: -2 }, 'i'),
  A(2.6, mix(fists(-50, 64), { Hips: [80, 0, 8], Chest: [10, 0, 0], Head: [6, 0, 0], Jaw: [-30, 0, 0], LegL: [-70, 0, 0], LegR: [-60, 0, 0] }), { y: -5, f: -3 }),
] });
anim('Laugh', { dur: 0.6, loop: true, keys: [
  A(0, mix(fists(20, 30), { Chest: [12, 0, 0], Head: [20, 0, 0], Jaw: [-40, 0, 0] }), { y: 0.4 }),
  A(0.3, mix(fists(30, 24), { Chest: [4, 0, 0], Head: [6, 0, 0], Jaw: [-10, 0, 0] }), { y: -0.2 }, 'o'),
] });
// ==== MODEL END
