// META {"name":"Crystal Stag","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#8ff7ff","bg":"#101428","cam":[-30,14,-36],"look":[0,10,0]}
// ==== MODEL START
// THE CRYSTAL STAG (Crystal's guardian, redesigned - owner: "everything from now on 10000x cooler"; the old one was a
// golem, too much like the Meadow golem): a majestic STAG made of gemstone. A deep amethyst body faceted like a cut
// gem, a silver-white mane of crystal shards down its neck, glowing cyan veins, hooves of polished gold, and a crown
// of HUGE branching CRYSTAL ANTLERS glittering with prisms. Its face: REGAL + STERN - a long noble muzzle held high,
// narrow glowing eyes looking down at you, a small proud frown. Floating rune-rings orbit its antlers. Eyes / Lids /
// Jaw are own pieces. Faces -Z, ground y = 0, ~22 tall at the antler tips.
const AME = S(0x6a3fbf), AME2 = S(0x52309a), AME3 = S(0x8a5ce0), SIL = S(0xe6ecff), SIL2 = S(0xc8d2f0), GOLD = S(0xffc93c), GOLD2 = S(0xe0a020);
const CRY = G(0x8ff7ff), CRY2 = G(0xd6f8ff), PINKC = G(0xff9ae8), VEIN = G(0x6fe8ff), EYE = G(0xc6fbff), DARK = P(0x120a24), NOSE = S(0x2a1850);
const BODY = bone('Body', null, [0, 9, 0]);
const NECK = bone('Neck', 'Body', [0, 11, -3.4]);
const HEAD = bone('Head', 'Neck', [0, 15.6, -5.4]);
const JAW = bone('Jaw', 'Head', [0, 15.0, -6.6]);
const EYES = bone('Eyes', 'Head', [0, 16.6, -6.6]);
const LIDS = bone('Lids', 'Head', [0, 16.6, -6.6]);
const TAIL = bone('Tail', 'Body', [0, 10.4, 4.6]);
const LG = {}, KN = {};
[['FL', -1, -2.8], ['FR', 1, -2.8], ['BL', -1, 3.2], ['BR', 1, 3.2]].forEach(([n, sd, z]) => {
  LG[n] = bone('Leg' + n, 'Body', [sd * 2.0, 7.6, z]);
  KN[n] = bone('Knee' + n, 'Leg' + n, [sd * 2.1, 3.8, z + (z < 0 ? -0.3 : 0.6)]);
});
// a faceted gem chunk: an octahedron-ish shard, scaled
const gem = (B, p, s, mat, rot) => { const g = put(B, new T.OctahedronGeometry(1, 0), mat, p); g.scale.set(s[0], s[1], s[2]); if (rot) g.rotation.set(rot[0], rot[1], rot[2]); return g; };

// ---- the BODY: a long faceted gem torso, a silver chest, glowing veins
gem(BODY, [0, 9.2, 0.2], [3.6, 3.2, 6.0], AME);
gem(BODY, [0, 9.8, -2.6], [3.2, 2.9, 2.8], AME3); // the chest, deeper
gem(BODY, [0, 8.6, -3.6], [2.0, 2.2, 1.4], SIL); // the silver chest plate
[[-2.2, 9.6, -1.0, -2.0, 8.2, 2.4], [2.2, 9.6, -1.0, 2.0, 8.2, 2.4], [0, 11.6, 0.6, 0, 11.4, 3.6]].forEach(([x1, y1, z1, x2, y2, z2]) => limb(BODY, [x1, y1, z1], [x2, y2, z2], 0.12, 0.1, VEIN, 4));
// gems studded along its spine
[-1.6, 0.2, 2.0].forEach((z, i) => gem(BODY, [0, 11.8 - i * 0.15, z], [0.5, 1.0, 0.5], i % 2 ? CRY : PINKC));
// ---- legs: slender, faceted, gold hooves
Object.entries(LG).forEach(([n, B]) => {
  const sd = n.endsWith('L') ? -1 : 1, z = n.startsWith('F') ? -2.8 : 3.2, zk = z + (z < 0 ? -0.3 : 0.6);
  limb(B, [sd * 2.0, 8.0, z], [sd * 2.1, 3.8, zk], 0.95, 0.6, AME2, 6);
  gem(B, [sd * 2.0, 7.4, z], [1.1, 1.4, 1.1], AME); // the shoulder / haunch
  limb(KN[n], [sd * 2.1, 3.8, zk], [sd * 2.1, 0.9, z], 0.55, 0.45, AME3, 6);
  put(KN[n], new T.CylinderGeometry(0.55, 0.75, 0.9, 6), GOLD, [sd * 2.1, 0.45, z]); // the gold hoof
  put(KN[n], new T.TorusGeometry(0.6, 0.12, 4, 10), CRY, [sd * 2.1, 1.05, z]).rotation.x = Math.PI / 2; // a glowing anklet
});
// ---- the NECK: arching up + forward, a mane of silver crystal shards along its top
limb(NECK, [0, 11.0, -3.4], [0, 15.0, -5.4], 1.5, 1.1, AME, 7);
for (let k = 0; k < 6; k++) { const u = k / 5; gem(NECK, [0, 11.8 + u * 3.6, -2.4 - u * 2.2], [0.35, 1.3 - u * 0.3, 0.7], k % 2 ? SIL : SIL2, [0.5, 0, 0]); }
// ---- the HEAD: a long noble muzzle, held level, ears
gem(HEAD, [0, 16.2, -6.0], [1.6, 1.4, 1.7], AME3); // the skull
put(HEAD, box(1.8, 1.4, 2.4), AME, [0, 15.5, -7.6]); // the muzzle (z -6.4..-8.8)
put(HEAD, box(1.4, 0.6, 0.4), NOSE, [0, 15.7, -8.95]); // the nose
[-1, 1].forEach((sd) => { gem(HEAD, [sd * 1.5, 17.4, -5.6], [0.35, 1.0, 0.25], AME3, [0, 0, sd * -0.7]); }); // ears
// eyes (own bone): narrow, glowing, looking DOWN at you (regal + stern), on the sides of the head's front
[-1, 1].forEach((sd) => {
  put(EYES, box(0.9, 0.4, 0.5), EYE, [sd * 1.0, 16.55, -6.95], [0, sd * 0.4, sd * -0.12]); // (thick)
  put(EYES, box(0.25, 0.25, 0.1), DARK, [sd * 1.0, 16.45, -7.22], [0, sd * 0.4, 0]); // pupils low = looking down
  put(HEAD, box(1.1, 0.25, 0.5), AME2, [sd * 1.0, 16.9, -6.95], [0, sd * 0.4, sd * 0.25]); // stern brow ridge, slanting in
  put(LIDS, box(0.95, 0.45, 0.55), AME2, [sd * 1.0, 16.55, -6.97], [0, sd * 0.4, 0]);
});
// the JAW (own bone): the lower muzzle, a small proud frown on its front
put(JAW, box(1.5, 0.6, 2.2), AME2, [0, 14.6, -7.6]); // y 14.3..14.9 (under the muzzle)
put(JAW, box(0.9, 0.12, 0.08), DARK, [0, 14.85, -8.74], [0, 0, 0]); // the mouth line...
[-1, 1].forEach((sd) => put(JAW, box(0.3, 0.12, 0.08), DARK, [sd * 0.55, 14.75, -8.74], [0, 0, sd * 0.6])); // ...turned down at the corners
// ---- the ANTLERS: huge branching CRYSTAL antlers - each beam a column of faceted crystal chunks (cyan, pink at the
// tips) curving up, out + back, with crystal tines branching off it
[-1, 1].forEach((sd) => {
  const beam = [[sd * 0.9, 17.6, -5.8], [sd * 2.2, 19.2, -5.6], [sd * 3.4, 20.9, -5.0], [sd * 4.3, 22.6, -4.0], [sd * 4.8, 24.2, -2.8]];
  for (let i = 0; i < beam.length - 1; i++) { // a crystal chunk on every stretch of the beam
    const a = beam[i], c = beam[i + 1], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
    const g = gem(HEAD, m, [0.55 - i * 0.06, 1.25, 0.55 - i * 0.06], i % 2 ? CRY2 : CRY);
    g.lookAt(new T.Vector3(c[0], c[1], c[2]).add(new T.Vector3(0, 0, 0))); g.rotateX(Math.PI / 2);
  }
  [[1, [1.0, 1.0, -0.5], 1.9], [2, [0.8, 1.0, 0.6], 2.1], [2, [-0.2, 1.0, -0.9], 1.6], [3, [1.0, 0.9, 0.2], 1.8], [3, [-0.3, 1.0, 0.8], 1.5], [1, [0.2, 1.0, 0.9], 1.4]].forEach(([i, d, len], k) => {
    const p = beam[i];
    spike(HEAD, p, [sd * d[0], d[1], d[2]], len, 0.32, k % 2 ? PINKC : CRY, 5); // a crystal tine
  });
  gem(HEAD, beam[4], [0.55, 1.1, 0.55], PINKC); // a glowing pink gem at each tip
});
// rune rings floating round the antlers
put(HEAD, new T.TorusGeometry(5.2, 0.1, 3, 40), VEIN, [0, 22.0, -4.2]).rotation.set(1.3, 0, 0.1);
put(HEAD, new T.TorusGeometry(4.0, 0.09, 3, 36), PINKC, [0, 23.0, -4.0]).rotation.set(1.5, 0.3, -0.2);
// ---- the TAIL: a short fan of crystal shards
for (let k = 0; k < 3; k++) gem(TAIL, [(k - 1) * 0.5, 10.8 + k * 0.1, 5.2 + (k % 2) * 0.3], [0.3, 0.9, 0.5], k % 2 ? SIL : CRY2, [-0.6, 0, (k - 1) * 0.4]);

// ==== ANIMATIONS (degrees): legs swing on X (+ = forward); Neck/Head +X = up; -X jaw = open
const A = (t, b, r, e) => ({ t, b, r, e });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, { Neck: [4, -6, 0], Head: [-2, -4, 0], Tail: [0, 10, 0] }),
  A(1.5, { Neck: [-2, 6, 0], Head: [2, 4, 0], Tail: [0, -10, 0] }, { y: 0.15 }),
] });
anim('Walk', { dur: 1.0, loop: true, keys: [ // a prancing trot: diagonal pairs
  A(0, { LegFL: [24, 0, 0], KneeFL: [-30, 0, 0], LegBR: [24, 0, 0], LegFR: [-20, 0, 0], LegBL: [-20, 0, 0], Neck: [-4, 0, 0] }, { y: 0.3 }),
  A(0.5, { LegFR: [24, 0, 0], KneeFR: [-30, 0, 0], LegBL: [24, 0, 0], LegFL: [-20, 0, 0], LegBR: [-20, 0, 0], Neck: [2, 0, 0] }, { y: 0.3 }),
] });
// SLEEP: lying down, legs folded under, neck curled round, head low
const sleepPose = (k) => ({ LegFL: [-70, 0, 0], KneeFL: [130, 0, 0], LegFR: [-70, 0, 0], KneeFR: [130, 0, 0], LegBL: [60, 0, 0], KneeBL: [-120, 0, 0], LegBR: [60, 0, 0], KneeBR: [-120, 0, 0], Neck: [-30 + k, 30, 0], Head: [-10, 10, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -5.2 }), A(2, sleepPose(3), { y: -5.0 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -5.2 }),
  A(0.25, mix(sleepPose(0), { Neck: [10, 0, 0], Head: [12, 0, 0] }), { y: -4.6 }, 'o'),
  A(0.8, { Neck: [6, 14, 0], Head: [4, 8, 0] }, { y: 0.2 }, 'b'),
  A(1.0, { Neck: [6, -14, 0], Head: [4, -8, 0] }),
  A(1.2, {}),
] });
// ROAR: REARS UP on its hind legs, forelegs pawing the air, head thrown back - a mighty bellow
const rear = { Body: [-35, 0, 0], LegFL: [60, 0, 0], KneeFL: [-80, 0, 0], LegFR: [40, 0, 0], KneeFR: [-60, 0, 0], LegBL: [30, 0, 0], LegBR: [30, 0, 0], Neck: [10, 0, 0], Head: [20, 0, 0], Jaw: [-28, 0, 0] };
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.6, rear, { y: 2.6 }, 'b'),
  A(0.8, mix(rear, { LegFL: [40, 0, 0], LegFR: [60, 0, 0] }), { y: 2.6 }),
  A(1.0, mix(rear, { LegFL: [60, 0, 0], LegFR: [40, 0, 0] }), { y: 2.6 }),
  A(1.2, mix(rear, { LegFL: [40, 0, 0], LegFR: [60, 0, 0] }), { y: 2.6 }),
  A(1.6, { Neck: [-10, 0, 0], Head: [-6, 0, 0], Jaw: [-16, 0, 0] }, { y: 0 }, 'i'), // stamps down
  A(2.3, {}),
] });
// CHARGE: head LOWERED, antlers pointed at you, a hoof scraping the ground
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { Neck: [-28, 0, 0], Head: [-10, 0, 0], LegFR: [30, 0, 0], KneeFR: [-40, 0, 0] }, { f: 0.5 }, 'b'),
  A(0.7, { Neck: [-30, 0, 0], Head: [-12, 0, 0], LegFR: [-10, 0, 0] }, { f: 0.6 }),
  A(1.1, { Neck: [-30, 0, 0], Head: [-12, 0, 0], LegFR: [30, 0, 0], KneeFR: [-40, 0, 0] }, { f: 0.6 }),
  A(1.4, {}),
] });
// ==== MODEL END
