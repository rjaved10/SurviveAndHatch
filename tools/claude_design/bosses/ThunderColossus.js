// META {"name":"Thunder Colossus","rarity":"Rare","egg":"Guardian","anim":"Boss","accent":"#ffe14a","bg":"#121626","cam":[-30,17,-40],"look":[0,10,0]}
// ==== MODEL START
// THE THUNDER COLOSSUS (Storm's guardian, redesigned - owner: "make storm 100000x cooler"): a towering titan of dark
// storm-stone and brass armour, crackling with electricity. A head crowned by its own little THUNDERCLOUD with
// lightning bolts shooting up out of it, a brass helmet brim tilted at a COCKY angle, one eye blazing and one narrowed
// in a smug squint, a jutting jaw (own bone) with a wide confident GRIN full of glowing electricity, a storm-cloud
// beard hung with sparks. Storm-cloud shoulder pauldrons dripping bolts, lightning crawling down both arms, a glowing
// electric CORE in its brass chest plate with veins of lightning spreading out, brass gauntlets topped with tesla
// coils. Eyes (POP) + Lids (asleep) are own pieces. Faces -Z, ground y = 0, ~25 tall.
const STONE = S(0x2b3463), STONE2 = S(0x1f2650), STONE3 = S(0x39448a), BRASS = S(0xffc63a), BRASS2 = S(0xe0a020); // (owner: "1000x cooler" - dark navy storm armour + gold)
const CLOUD = S(0x6e7591), CLOUD2 = S(0x8a90aa), CLOUD3 = S(0x535a74), DARK = P(0x0c0f18), WHITE = P(0xffffff);
const BOLT = G(0xffe14a), ARC = G(0x5ff2ff), CORE = G(0x9ff6ff), EYE = G(0x7ff6ff), TRIM = G(0x45e6ff);
const cylY = (r, h, seg) => new T.CylinderGeometry(r, r, h, seg || 10);
// ---- skeleton
const HIPS = bone('Hips', null, [0, 6.5, 0]);
const SPINE = bone('Spine', 'Hips', [0, 8.5, 0]);
const CHEST = bone('Chest', 'Spine', [0, 10.4, 0]);
const HEAD = bone('Head', 'Chest', [0, 16.6, -2.1]);
const JAW = bone('Jaw', 'Head', [0, 16.2, -3.6]);
const EYES = bone('Eyes', 'Head', [0, 18.5, -4.7]);
const LIDS = bone('Lids', 'Head', [0, 18.5, -4.7]);
const SH = {}, EL = {}, HA = {};
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  SH[s] = bone('Shoulder' + s, 'Chest', [sd * 6.6, 14.6, 0]);
  EL[s] = bone('Elbow' + s, 'Shoulder' + s, [sd * 7.6, 10.4, -0.4]);
  HA[s] = bone('Hand' + s, 'Elbow' + s, [sd * 7.9, 7.1, -0.8]);
});
// a lightning bolt: a zig-zag of thin glowing segments from a to b
const zig = (B, a, b, n, amp, mat, r) => {
  const pts = [a];
  for (let i = 1; i < n; i++) {
    const u = i / n, s = i % 2 ? amp : -amp;
    const side = [b[2] - a[2], 0, a[0] - b[0]]; const L = Math.hypot(side[0], side[2]) || 1;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] / L * s + (L < 1e-3 ? s : 0), a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + side[2] / L * s]);
  }
  pts.push(b);
  for (let i = 0; i < pts.length - 1; i++) limb(B, pts[i], pts[i + 1], r || 0.16, (r || 0.16) * 0.8, mat || BOLT, 4);
};

// ---- NO LEGS (owner: "looks too much like the golem"): its body rises out of a swirling VORTEX of storm cloud that
// tapers to a point just off the ground, lightning spiralling round it. A brass belt + glowing buckle where it meets.
const VORT = S(0x3b3560), VORT2 = S(0x524a80), VORT3 = S(0x6c6699);
const ring = (B, rTop, rBot, h, y, mat, rot) => { const g = new T.CylinderGeometry(rTop, rBot, h, 9); g.rotateY(rot || 0); return put(B, g, mat, [0, y, 0]); };
ring(SPINE, 4.6, 4.0, 2.6, 9.1, VORT, 0); // y 7.8..10.4 (under the chest)
put(SPINE, box(8.4, 0.8, 6.2), BRASS, [0, 10.0, 0]); // the belt, at the chest's bottom edge
put(SPINE, box(1.6, 1.0, 0.2), CORE, [0, 10.0, -3.2]); // its buckle
[[4.0, 3.2, 7.0, VORT2], [3.2, 2.4, 5.2, VORT], [2.4, 1.6, 3.4, VORT2], [1.6, 0.6, 1.8, VORT]].forEach(([rt, rb, y, m], i) =>
  ring(HIPS, rt, rb, 1.8, y, m, i * 0.35)); // the tapering vortex, each ring twisted (y ~0.9..7.9)
for (let k = 0; k < 26; k++) { // storm-cloud puffs swirling round it, bigger at the top
  const a = k * 0.85, y = 1.4 + k * 0.26, r = 0.9 + (y / 8) * 3.7;
  put(HIPS, blob(1.0 + y * 0.1, 0.75, 1.0, 1), [VORT3, VORT2, CLOUD3][k % 3], [Math.cos(a) * r, y, Math.sin(a) * r]);
}
zig(HIPS, [3.6, 7.4, -1.6], [1.0, 1.4, -0.6], 6, 0.5, BOLT, 0.18); // lightning spiralling down it
zig(HIPS, [-3.4, 7.0, 1.8], [-0.8, 1.0, 0.6], 6, 0.5, ARC, 0.14);
zig(HIPS, [0.6, 7.6, 3.4], [0.3, 1.2, 1.0], 6, 0.5, BOLT, 0.16);
zig(HIPS, [-1.2, 7.4, -3.6], [-0.4, 1.6, -1.0], 5, 0.45, ARC, 0.14);
spike(HIPS, [0, 0.9, 0], [0, -1, 0], 0.9, 0.5, BOLT, 5); // a crackle at its tip
for (let k = 0; k < 5; k++) { // shards of armour orbiting the vortex, sparks between them
  const a = k / 5 * Math.PI * 2 + 0.4, y = 3 + (k % 3) * 1.6, r = 5.6 + (k % 2) * 0.8;
  const sh = put(HIPS, new T.OctahedronGeometry(0.8, 0), STONE3, [Math.cos(a) * r, y, Math.sin(a) * r]); sh.scale.set(0.7, 1.5, 0.5); sh.rotation.set(0.4, a, 0.3);
  put(HIPS, ball(0.22, 1), ARC, [Math.cos(a + 0.35) * (r - 0.6), y + 0.6, Math.sin(a + 0.35) * (r - 0.6)]);
}

// ---- chest: a broad stone barrel, a brass chest plate on its front, the electric CORE, veins of lightning
put(CHEST, box(11.6, 5.6, 7.2), STONE, [0, 13.2, 0]); // y 10.4..16.0, z -3.6..3.6
put(CHEST, box(7.4, 4.4, 0.4), BRASS, [0, 13.2, -3.8]); // chest plate (z -3.6..-4.0)
put(CHEST, box(7.0, 0.4, 0.42), BRASS2, [0, 15.2, -3.8]); // its top rim
put(CHEST, box(2.4, 2.4, 0.2), DARK, [0, 13.2, -4.1]); // the core's socket (z -4.0..-4.2)
const core = put(CHEST, new T.OctahedronGeometry(1.0, 0), CORE, [0, 13.2, -4.4]); core.scale.set(1, 1.1, 0.4);
[[-1, 0.5], [1, -0.4], [-1, -0.6], [1, 0.6]].forEach(([sd, dy]) => zig(CHEST, [sd * 1.2, 13.2 + dy * 0.6, -4.05], [sd * 3.4, 13.2 + dy * 2.6, -4.05], 3, 0.25, ARC, 0.1)); // veins on the plate
// the V: a broad armoured yoke over the upper chest + shoulders, glowing cyan trim along its edges + the plate's
put(CHEST, box(14.2, 2.0, 7.8), STONE3, [0, 15.1, 0]); // y 14.1..16.1 (an outer shell over the chest's top)
put(CHEST, box(14.3, 0.22, 0.2), TRIM, [0, 14.15, -3.92]); // its glowing lower edge, on the front
put(CHEST, box(0.22, 4.4, 0.2), TRIM, [-3.75, 13.2, -4.02]); // the chest plate's sides
put(CHEST, box(0.22, 4.4, 0.2), TRIM, [3.75, 13.2, -4.02]);
put(CHEST, box(7.6, 0.22, 0.2), TRIM, [0, 11.0, -4.02]); // ... and its bottom
// a storm-cloud mantle on its back, behind the head
put(CHEST, blob(5.0, 1.0, 1.6, 1), CLOUD2, [0, 17.0, 2.0]);

// ---- head: a stone block jutting forward over the chest, a brass helmet brim (tilted - cocky), its thundercloud
put(HEAD, box(5.6, 4.4, 5.0), STONE3, [0, 18.4, -2.1]); // y 16.2..20.6, z -4.6..0.4
put(HEAD, box(6.2, 1.0, 1.3), BRASS, [0, 19.7, -5.2], [0, 0, 0.1]); // the brim, out over the eyes, tilted (y ~19.2..20.2)
put(HEAD, box(6.0, 0.6, 5.2), BRASS2, [0, 20.9, -2.1]); // helmet band round its top (y 20.6..21.2)
put(HEAD, box(6.3, 0.18, 0.2), TRIM, [0, 19.18, -5.88], [0, 0, 0.1]); // glowing edge under the brim
spike(HEAD, [0, 20.6, -4.7], [0, 0.6, -1], 1.6, 0.45, BRASS, 4); // a crest horn off the brim's front
[-1, 1].forEach((sd) => {
  put(HEAD, box(0.6, 2.6, 2.6), BRASS, [sd * 3.1, 18.4, -2.6]); // ear guards (x 2.8..3.4)
  put(HEAD, ball(0.4, 1), ARC, [sd * 3.5, 18.4, -2.6]); // a spark on each
});
// eyes (own bone): left one BLAZING wide, right one a smug narrow squint
put(EYES, box(1.5, 0.95, 0.2), DARK, [-1.3, 18.45, -4.7]); // socket (z -4.6..-4.8)
put(EYES, box(1.15, 0.65, 0.4), EYE, [-1.3, 18.45, -4.9]); // the blazing eye (thick so it shows)
put(EYES, box(0.3, 0.3, 0.06), WHITE, [-1.0, 18.62, -5.12]);
put(EYES, box(1.5, 0.6, 0.2), DARK, [1.3, 18.35, -4.7]);
put(EYES, box(1.15, 0.28, 0.4), EYE, [1.3, 18.35, -4.9]); // the squint
put(LIDS, box(1.5, 0.95, 0.3), STONE2, [-1.3, 18.45, -4.75]);
put(LIDS, box(1.5, 0.6, 0.3), STONE2, [1.3, 18.35, -4.75]);
[-1, 1].forEach((sd) => put(LIDS, box(1.2, 0.14, 0.06), DARK, [sd * 1.3, 18.3, -4.93]));
// its own THUNDERCLOUD crowning the head, bolts shooting up out of it
put(HEAD, blob(3.4, 1.3, 3.0, 1), CLOUD, [0, 21.9, -2.1]);
[[-2.2, 0.6], [2.3, -0.4], [0, 1.4]].forEach(([x, z]) => put(HEAD, blob(1.5, 1.0, 1.4, 1), CLOUD2, [x, 22.3, -2.1 + z]));
[[-1.6, -2.4, 0.2], [0.2, -2.6, 1.0], [1.8, -1.6, -0.6], [-0.4, -1.0, 2.2], [1.2, -0.2, 1.6]].forEach(([x, z, lean], i) =>
  zig(HEAD, [x, 22.8, z], [x + lean * 1.6, 27.0 + (i % 2) * 1.4, z - 0.6], 5, 0.45, BOLT, 0.3));
// ---- the jaw (own bone): jutting forward under the head, a wide confident GRIN crackling with electricity
put(JAW, box(4.8, 1.6, 1.4), STONE2, [0, 15.4, -4.3]); // y 14.6..16.2, z -3.6..-5.0
put(JAW, box(4.0, 0.8, 0.1), DARK, [0, 15.7, -5.05]); // the mouth on its front
put(JAW, box(3.6, 0.35, 0.1), BOLT, [0, 15.66, -5.12]); // electricity inside it
for (let k = 0; k < 7; k++) {
  const x = -1.65 + k * 0.55;
  put(JAW, box(0.42, 0.28, 0.12), WHITE, [x, 15.98 + x * x * 0.04, -5.14]); // top teeth, curving up at the corners
}
for (let k = 0; k < 6; k++) put(JAW, box(0.4, 0.24, 0.12), WHITE, [-1.4 + k * 0.56, 15.42, -5.14]); // bottom teeth
// a storm-cloud beard under the jaw, sparks dripping from it
[[-1.3, 0.6], [0, 0.75], [1.3, 0.6]].forEach(([x, r]) => put(JAW, blob(r, r * 0.6, r * 0.7, 1), CLOUD3, [x, 14.35, -4.5]));
[-1, 1].forEach((x) => zig(JAW, [x * 1.3, 13.9, -4.6], [x * 1.9, 12.9, -4.7], 2, 0.12, ARC, 0.07));

// glowing RUNE cracks of electricity down its stone body (on the surfaces)
[[-4.6, 15.2, -2.4, -4.0, 11.0, -3.0], [4.6, 15.4, -2.0, 4.2, 11.2, -3.0]].forEach(([x1, y1, z1, x2, y2, z2]) => zig(CHEST, [x1, y1, -3.62], [x2, y2, -3.62], 4, 0.3, ARC, 0.1));
zig(SPINE, [-3.0, 10.2, -3.02], [-2.4, 8.0, -3.02], 3, 0.25, ARC, 0.09);
zig(SPINE, [3.0, 10.2, -3.02], [2.4, 8.0, -3.02], 3, 0.25, ARC, 0.09);
// THE STORM HALO: a great ring of storm cloud floating behind its back, lightning bolts radiating out of it
const HALO = [0, 16.5, 5.4];
for (let k = 0; k < 14; k++) {
  const a = k / 14 * Math.PI * 2;
  const p = [HALO[0] + Math.cos(a) * 7.2, HALO[1] + Math.sin(a) * 7.2, HALO[2]];
  put(CHEST, blob(1.3, 1.1, 0.9, 1), k % 2 ? CLOUD : CLOUD3, p);
  if (k % 2 === 0) zig(CHEST, [HALO[0] + Math.cos(a) * 8.6, HALO[1] + Math.sin(a) * 8.6, HALO[2]], [HALO[0] + Math.cos(a) * 11.8, HALO[1] + Math.sin(a) * 11.8, HALO[2]], 3, 0.4, BOLT, 0.2);
}
put(CHEST, new T.TorusGeometry(7.2, 0.4, 6, 40), ARC, HALO); // the glowing electric ring itself
put(CHEST, new T.TorusGeometry(9.3, 0.18, 4, 40), BOLT, HALO); // a thin outer ring
put(CHEST, box(1.2, 2.2, 1.8), STONE2, [0, 15.0, 4.5]); // the brace holding it to its back (z 3.6..5.4)
put(CHEST, new T.OctahedronGeometry(1.4, 0), CORE, [0, 16.5, 5.4]).scale.set(1, 1, 0.5); // a glowing heart at its hub

// ---- arms: storm-cloud pauldrons dripping bolts, lightning crawling down the arms, brass gauntlets with tesla coils
[['L', -1], ['R', 1]].forEach(([s, sd]) => {
  // HUGE spiked gold-trimmed pauldron, a little storm cloud crackling over it
  put(SH[s], box(5.0, 3.0, 5.2), STONE3, [sd * 7.4, 15.6, 0]); // y 14.1..17.1
  put(SH[s], box(5.2, 0.5, 5.4), BRASS, [sd * 7.4, 17.35, 0]); // gold rim on top
  put(SH[s], box(0.22, 3.0, 5.25), TRIM, [sd * 9.95, 15.6, 0]); // glowing outer edge
  [-1.6, 0, 1.6].forEach((z, i) => spike(SH[s], [sd * (7.6 + i * 0.3), 17.6, z], [sd * 0.45, 1, z * 0.1], 2.0 + (i === 1 ? 0.8 : 0), 0.5, BRASS2, 4));
  put(SH[s], blob(1.8, 0.9, 1.6, 1), CLOUD, [sd * 6.6, 19.6, 0.6]);
  zig(SH[s], [sd * 6.6, 18.8, 0.6], [sd * 6.9, 17.7, 0.4], 2, 0.15, BOLT, 0.1);
  [-1.2, 0.3, 1.5].forEach((z, i) => zig(SH[s], [sd * (8.6 + i * 0.1), 14.6, z], [sd * (9.2 + i * 0.1), 12.4 - i * 0.4, z], 2, 0.2, BOLT, 0.12));
  limb(SH[s], [sd * 6.9, 14.4, 0], [sd * 7.6, 10.4, -0.4], 1.6, 1.45, STONE, 6);
  zig(SH[s], [sd * 8.5, 13.6, -0.2], [sd * 9.0, 10.8, -0.4], 3, 0.25, ARC, 0.1); // crawling down the outside of the arm
  put(EL[s], ball(1.5, 1), BRASS, [sd * 7.6, 10.4, -0.4]);
  limb(EL[s], [sd * 7.6, 10.4, -0.4], [sd * 7.9, 7.1, -0.8], 1.45, 1.6, STONE3, 6);
  zig(EL[s], [sd * 9.3, 9.6, -0.5], [sd * 9.5, 7.6, -0.8], 2, 0.2, ARC, 0.1);
  // the gauntlet: a brass block, stone knuckles, a tesla coil on top with a crackling ball
  put(HA[s], box(3.8, 3.4, 3.8), BRASS, [sd * 7.9, 5.4, -0.9]); // y 3.7..7.1
  put(HA[s], box(3.85, 0.22, 3.85), TRIM, [sd * 7.9, 6.4, -0.9]); // a glowing band round it
  for (let k = 0; k < 3; k++) put(HA[s], box(1.0, 0.9, 0.4), STONE2, [sd * 7.9 + (k - 1) * 1.15, 5.0, -3.0]); // knuckles on its front
  put(HA[s], cylY(0.35, 1.4), BRASS2, [sd * 7.9 + sd * 1.1, 7.8, -0.4]); // tesla coil (y 7.1..8.5)
  [7.4, 7.9].forEach((y) => put(HA[s], cylY(0.55, 0.15), BRASS, [sd * 9.0, y, -0.4])); // its rings
  put(HA[s], ball(0.55, 1), CORE, [sd * 9.0, 9.0, -0.4]);
});

// ==== ANIMATIONS (degrees): +X arm/leg = forward/up, +X chest/head = lean back/look up, -X jaw = open
const A = (t, b, r, e) => ({ t, b, r, e });
const arms = (x, z, el) => ({ ShoulderL: [x, 0, -z], ShoulderR: [x, 0, z], ElbowL: [el || 0, 0, 0], ElbowR: [el || 0, 0, 0] });
const mix = (...o) => Object.assign({}, ...o);
anim('Idle', { dur: 3, loop: true, keys: [
  A(0, mix(arms(4, 5, 10), { Chest: [-2, 0, 1], Head: [3, -6, 0], Jaw: [0, 0, 0], Hips: [0, 0, 3] })),
  A(1.5, mix(arms(-2, 7, 16), { Chest: [2, 0, -1], Head: [-1, 6, 0], Jaw: [-4, 0, 0], Spine: [1, 0, 0], Hips: [0, 0, -3] }), { y: 0.7 }), // (bobbing as it hovers)
] });
// it FLOATS: a glide, leaning into it, the vortex swaying under it, arms swinging slowly
anim('Walk', { dur: 1.6, loop: true, keys: [
  A(0, mix(arms(-14, 8, 18), { Hips: [10, 0, 6], Spine: [-6, 0, -3], Chest: [-8, -6, 2], Head: [4, 6, 0] }), { y: 0.3 }),
  A(0.8, mix(arms(-8, 12, 24), { Hips: [10, 0, -6], Spine: [-6, 0, 3], Chest: [-8, 6, -2], Head: [4, -6, 0] }), { y: 0.9 }),
] });
// SLEEP: sunk low, the vortex dwindled, arms folded across its chest, head nodded forward, breathing
const sleepPose = (k) => mix(arms(55, -30, 95), { Hips: [0, 0, 0], Chest: [-12 + k, 0, 0], Head: [-18 + k * 0.5, 5, 3], Jaw: [0, 0, 0] });
anim('Sleep', { dur: 4, loop: true, keys: [A(0, sleepPose(0), { y: -2.0 }), A(2, sleepPose(3), { y: -1.7 })] });
anim('Wake', { dur: 1.2, keys: [
  A(0, sleepPose(0), { y: -2.0 }),
  A(0.25, mix(sleepPose(0), { Head: [14, 0, 0], Jaw: [-16, 0, 0] }), { y: -1.4 }, 'o'),
  A(0.75, mix(arms(10, 10, 20), { Head: [6, 14, 0] }), { y: 0.6 }, 'b'),
  A(0.95, mix(arms(10, 10, 20), { Head: [6, -14, 0] }), { y: 0.3 }),
  A(1.2, {}),
] });
// ROAR: slams both gauntlets together, then throws its arms to the sky, jaw wide - calling the storm
const roar = mix(arms(160, 30, 10), { Chest: [16, 0, 0], Head: [24, 0, 0], Jaw: [-34, 0, 0], Spine: [6, 0, 0] });
anim('Roar', { dur: 2.3, keys: [
  A(0, {}),
  A(0.3, mix(arms(80, -25, 40), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.45, mix(arms(85, -45, 30), { Chest: [-2, 0, 0], Jaw: [-10, 0, 0] }), {}, 'i'), // CLANG
  A(0.6, mix(arms(80, -25, 40), { Chest: [-4, 0, 0] }), {}, 'o'),
  A(0.75, mix(arms(85, -45, 30), { Chest: [-2, 0, 0], Jaw: [-10, 0, 0] }), {}, 'i'), // CLANG
  A(1.05, roar, { y: 0.8 }, 'b'),
  A(1.2, mix(roar, { Head: [28, 5, 2] }), { y: 0.8 }),
  A(1.35, mix(roar, { Head: [22, -5, -2] }), { y: 0.8 }),
  A(1.5, mix(roar, { Head: [28, 5, 2] }), { y: 0.8 }),
  A(1.75, roar, { y: 0.6 }),
  A(2.3, {}),
] });
// CHARGE: thrusts a gauntlet at you, tesla coil first
anim('Charge', { dur: 1.4, keys: [
  A(0, {}),
  A(0.35, { ShoulderR: [95, 0, 6], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -22], Chest: [-6, -18, 0], Head: [-4, -10, 0], Jaw: [-8, 0, 0] }, { f: 0.4 }, 'b'),
  A(1.1, { ShoulderR: [98, 0, 4], ElbowR: [0, 0, 0], ShoulderL: [10, 0, -22], Chest: [-8, -20, 0], Head: [-6, -12, 0], Jaw: [-6, 0, 0] }, { f: 0.5 }),
  A(1.4, {}),
] });
// ==== MODEL END
