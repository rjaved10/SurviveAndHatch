// META {"name":"Polar Bear","rarity":"Mythic","egg":"Frozen","anim":"Bear","accent":"#5ff6ff","bg":"#0a1220","cam":[9,6,-14],"look":[0,3.0,-0.3]}
// ==== MODEL START
// POLAR BEAR v3 (Mythic) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: the GLACIER WARBEAR. A hulking frost-blue bear
// of stepped blocks (a high shoulder hump, a barrel middle, hips), head slung low in a roar, shaggy slope fringes
// hanging off its flanks, armoured with plates of deep glacier ice split by glowing cyan crack bars. Jagged block
// ice-crystal clusters burst from its shoulders and spine, a cracked ice war-helm with a curving ice horn sits over
// narrow burning cyan slit eyes, its open jaws bristle with slope icicle fangs round a freezing cyan throat, and
// its pillar legs wear ice greaves and end in huge slope ice claws. A ring of icicle blades whirls round it.
const FUR = S(0x9fb2c6), FUR2 = S(0x6d8299), FUR3 = S(0xb4c4d6), ICE = S(0x2a4a7a), ICE2 = S(0x1d3358), ICE3 = S(0x3f6ea8);
const CRY = S(0x4a86c4), FANG = S(0xdff4ff), CLAW = S(0x1a2a44), DARK = P(0x050a14);
const CY = G(0x5ff6ff), CY2 = G(0xd8ffff), BLUE = G(0x2a8cff);
// a block ice crystal: prism + slope tip with a glowing core, tilted (rx tips it back, rz tips it toward -x)
const crys = (parent, p, h, w, rx, rz, mat) => {
  const a = box(w, h * 0.62, w); a.translate(0, h * 0.31, 0); a.rotateY(0.6); a.rotateX(rx); a.rotateZ(rz);
  const b = slope(w * 0.9, w * 0.9, h * 0.42); b.rotateX(Math.PI / 2); b.translate(0, h * 0.62 + h * 0.21, 0); b.rotateY(0.6); b.rotateX(rx); b.rotateZ(rz);
  const c = box(w * 0.4, h * 0.85, w * 0.4); c.translate(0, h * 0.42, 0); c.rotateX(rx); c.rotateZ(rz);
  put(parent, a, mat, p); put(parent, b, mat, p); put(parent, c, CY, p);
};
const cluster = (parent, p, s, lean) => { // a cluster of jagged crystals round a glowing blue heart
  put(parent, box(0.55 * s, 0.4 * s, 0.55 * s), BLUE, p, [0, 0.7, 0]);
  crys(parent, p, 2.0 * s, 0.5 * s, 0.25, -lean, CRY);
  crys(parent, [p[0] + 0.25 * s, p[1], p[2] + 0.1 * s], 1.3 * s, 0.36 * s, 0.4, -lean - 0.6, ICE3);
  crys(parent, [p[0] - 0.25 * s, p[1], p[2] - 0.1 * s], 1.4 * s, 0.36 * s, 0.1, -lean + 0.6, ICE3);
  crys(parent, [p[0], p[1], p[2] + 0.3 * s], 1.0 * s, 0.3 * s, 0.8, -lean, CRY);
};
// ---- BODY: a massive stepped barrel with a high shoulder hump, darker belly, shaggy fringes
put(root, box(3.0, 2.3, 2.4), FUR3, [0, 3.7, -0.8]); // shoulder hump
put(root, box(2.9, 2.4, 2.0), FUR, [0, 3.1, 0.7]);
put(root, box(2.7, 2.2, 1.4), FUR, [0, 3.0, 2.05]); // hips
put(root, box(2.4, 0.3, 3.4), FUR2, [0, 1.85, 0.6]); // belly
[-1, 1].forEach((sd) => [-0.6, 0.2, 1.0, 1.7].forEach((z, i) => put(root, slope(0.2, 0.4, 0.75 + (i % 2) * 0.2), i % 2 ? FUR2 : FUR, [sd * 1.5, 1.85, z], [-Math.PI / 2, 0, 0]))); // fur fringes hanging off the flanks
[-0.4, 0.4].forEach((x) => [0.0, 1.2].forEach((z) => put(root, slope(0.3, 0.3, 0.6), FUR2, [x, 1.5, z], [-Math.PI / 2, 0, 0])));
// GLACIER ARMOUR: stepped ice plates over the hump, back and hips, cracked with cyan light
put(root, box(2.5, 0.45, 2.0), ICE, [0, 5.05, -0.8]);
put(root, box(2.6, 0.4, 1.9), ICE2, [0, 4.45, 0.75]);
put(root, box(2.3, 0.4, 1.3), ICE, [0, 4.2, 2.05]);
[[5.3, -0.8, 2.0], [4.67, 0.75, 1.8], [4.42, 2.05, 1.2]].forEach(([y, z, d]) => {
  put(root, box(0.08, 0.05, d * 0.8), CY, [-0.5, y, z], [0, 0.4, 0]);
  put(root, box(0.08, 0.05, d * 0.6), CY, [0.55, y, z], [0, -0.5, 0]);
});
[-1, 1].forEach((sd) => {
  put(root, box(0.1, 1.2, 1.4), ICE2, [sd * 1.47, 3.6, 0.75]); // flank plate
  put(root, box(0.05, 0.9, 0.08), CY, [sd * 1.54, 3.6, 0.6], [0.5, 0, 0]);
  // huge stepped ice pauldrons with crystal clusters
  put(root, box(1.2, 0.8, 1.6), ICE, [sd * 1.55, 4.6, -1.0], [0, 0, -sd * 0.3]);
  put(root, box(1.2, 0.25, 1.7), ICE2, [sd * 1.85, 4.05, -1.0], [0, 0, -sd * 0.45]);
  put(root, box(0.06, 0.06, 1.2), CY, [sd * 2.18, 4.55, -1.0], [0, 0, -sd * 0.3]);
  cluster(root, [sd * 1.75, 5.0, -1.1], 0.75, sd * 0.6);
  // hip plate + spike
  put(root, box(0.9, 0.6, 1.1), ICE2, [sd * 1.35, 3.9, 2.0], [0, 0, -sd * 0.3]);
  crys(root, [sd * 1.7, 4.1, 2.0], 0.8, 0.22, 0.3, -sd * 0.7, CRY);
});
// crystal clusters down the spine, biggest over the hump
[[-0.85, 5.25, 0.95], [0.3, 4.62, 0.7], [1.3, 4.6, 0.55], [2.2, 4.35, 0.5]].forEach(([z, y, s]) => cluster(root, [0, y, z], s, 0));
// stubby tail
put(root, box(0.7, 0.65, 0.5), FUR3, [0, 3.4, 2.95]);
put(root, slope(0.3, 0.3, 0.55), CRY, [0, 3.45, 3.35], [0, Math.PI, 0]);
// neck
put(root, box(2.0, 1.8, 1.2), FUR, [0, 3.45, -2.2]);
// ---- LEGS: shoulder/haunch blocks PROUD of the body, shaggy pillars, ice greaves, wide paws, huge ice claws
[[-1.05, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.6;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 3.45, z], { type: 'leg', phase: sd });
    put(L, box(1.15, 1.4, 1.3), FUR, [x, 2.75, z]); // shoulder / haunch (outer face 2.18 out, body 1.5)
    put(L, box(0.95, 1.3, 1.0), FUR, [x + sd * 0.05, 1.45, z - 0.05]);
    put(L, slope(0.3, 0.3, 0.55), FUR2, [x + sd * 0.45, 2.0, z], [-Math.PI / 2, 0, 0]); // fringe
    put(L, box(1.08, 0.6, 1.12), ICE, [x + sd * 0.05, 1.0, z - 0.05]); // ice greave
    put(L, box(0.06, 0.45, 0.08), CY, [x + sd * 0.6, 1.0, z - 0.2], [0.4, 0, 0]);
    put(L, box(1.25, 0.45, 1.45), FUR2, [x + sd * 0.05, 0.23, z - 0.15]); // paw
    [-1.5, -0.5, 0.5, 1.5].forEach((c) => put(L, slope(0.2, 0.28, 0.6), CRY, [x + sd * 0.05 + c * 0.3, 0.16, z - 1.12]));
  });
});
// ---- HEAD (slung low): long bear skull, roaring open jaw with icicle fangs, ice war-helm with a horn
const head = joint('Head', [0, 3.4, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(head, box(2.0, 1.6, 1.7), FUR3, [0, 3.45, -3.1]);
put(head, box(1.2, 0.75, 1.15), FUR, [0, 3.2, -4.3]); // long snout
put(head, box(0.9, 0.2, 0.9), FUR3, [0, 3.62, -4.25]);
put(head, box(0.5, 0.3, 0.2), DARK, [0, 3.4, -4.9]); // black nose
[-1, 1].forEach((sd) => put(head, box(0.4, 0.07, 0.1), FUR2, [sd * 0.3, 3.73, -4.5], [0, 0, sd * 0.35])); // snarl creases
put(head, box(1.1, 0.35, 1.4), FUR2, [0, 2.3, -3.95], [-0.35, 0, 0]); // dropped jaw
put(head, box(0.85, 0.12, 1.0), CY, [0, 2.58, -3.85], [-0.25, 0, 0]); // freezing light in the jaws
put(head, box(1.0, 0.6, 0.5), CY2, [0, 2.75, -3.2]); // glowing throat
put(head, box(1.0, 0.15, 0.95), FUR2, [0, 2.8, -4.3]); // upper lip
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    put(head, slope(0.12, 0.12, k === 0 ? 0.6 : 0.35), FANG, [sd * (0.42 - k * 0.1), 2.55 - (k === 0 ? 0.15 : 0), -4.65 + k * 0.3], [-Math.PI / 2, 0, 0]);
    put(head, slope(0.1, 0.1, k === 0 ? 0.45 : 0.28), FANG, [sd * (0.4 - k * 0.1), 2.35 - k * 0.12, -4.5 + k * 0.32], [Math.PI / 2, 0, 0]);
  }
  // narrow slit eyes: dark socket, burning cyan slit, white-hot core, heavy ice brow
  put(head, box(0.62, 0.3, 0.08), DARK, [sd * 0.55, 3.75, -3.97], [0, 0, sd * 0.3]);
  put(head, box(0.52, 0.12, 0.06), CY, [sd * 0.55, 3.74, -4.02], [0, 0, sd * 0.3]);
  put(head, box(0.16, 0.08, 0.04), CY2, [sd * 0.46, 3.72, -4.06]);
  put(head, box(0.8, 0.26, 0.42), ICE2, [sd * 0.55, 4.02, -3.95], [0, 0, sd * 0.4]);
  // small round ears tucked under the helm
  put(head, box(0.42, 0.42, 0.3), FUR, [sd * 0.9, 4.4, -2.7]);
  // the war-helm cheek guards
  put(head, box(0.2, 0.95, 1.1), ICE, [sd * 1.08, 3.45, -3.2]);
  put(head, box(0.05, 0.6, 0.06), CY, [sd * 1.2, 3.45, -3.3], [0.5, 0, 0]);
  put(head, slope(0.18, 0.2, 0.55), CRY, [sd * 1.15, 3.0, -2.65], [0, sd * 0.6, 0]);
});
// helm dome + nose guard + the ice horn
put(head, box(2.1, 0.5, 1.8), ICE, [0, 4.4, -3.0]);
put(head, box(1.6, 0.3, 1.3), ICE3, [0, 4.75, -3.0]);
put(head, box(0.36, 0.25, 1.05), ICE2, [0, 3.95, -4.1], [-0.25, 0, 0]);
put(head, box(1.4, 0.05, 0.08), CY, [0, 4.66, -3.92], [0, 0, 0.2]);
[[4.95, -3.25, 0.62, 0], [5.4, -3.4, 0.5, 0.25], [5.8, -3.3, 0.4, 0.6], [6.1, -3.0, 0.3, 1.0]].forEach(([y, z, s, rx]) => {
  put(head, box(s, 0.5, s), CRY, [0, y, z], [rx, 0, 0]);
  put(head, box(s * 0.35, 0.52, s * 0.35), CY, [0, y, z - s * 0.4], [rx, 0, 0]);
});
put(head, slope(0.24, 0.24, 0.5), CRY, [0, 6.25, -2.7], [Math.PI / 2 + 1.0, 0, 0]);
// (push the head forward + up so the roaring face clears the neck and hump)
head.children.forEach((o) => { o.position.y += 0.2; o.position.z -= 0.45; });
put(root, box(1.7, 1.5, 0.8), FUR, [0, 3.55, -2.9]); // (longer neck under it)
// ---- BLIZZARD RING: icicle blades whirling round the body
const RC = [0, 3.0, 0.3];
const ring = joint('Blizzard', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 3.7;
  const p = [Math.cos(a) * R, RC[1] + (k % 2 ? 0.6 : -0.1), RC[2] + Math.sin(a) * R * 1.05];
  put(ring, slope(0.3, 0.4, 1.6), k % 2 ? CRY : ICE3, p, [0, -a + Math.PI, 0]); // flying along the ring
  put(ring, box(0.1, 0.1, 1.5), CY, p, [0, -a + Math.PI, 0]);
  put(ring, box(0.34, 0.34, 0.34), CY2, p, [Math.PI / 4, 0, Math.PI / 4]);
}
// ---- VFX
fx('Head', [0, 2.8, -5.05], 'smoke', { rate: 7, size: [0.35, 1.3], speed: [1.2, 2.0], spread: 20, accel: [0, -0.2, 0], color: 0xd8ffff, color2: 0x6fb4ff });
fx('body', [0, 3.6, 0.4], 'glitter', { onPart: true, rate: 10, color: 0xd8ffff, color2: 0x5ff6ff });
fx('body', [0, 3.0, 0.4], 'aura', { onPart: true, rate: 4, color: 0x3aa8ff, color2: 0x0a2a5a });
fx('Blizzard', [3.7, 3.0, 0.3], 'stars', { rate: 8, color: 0xffffff, color2: 0x9fe8ff, light: 5 });
// ---- ITS OWN TRICKS
act('Glacier Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Blizzard', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Blizzard', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Bear Rise', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.2, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 2, t0: 0.3, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 2, t0: 0.3, t1: 1.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.2, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 2.0, t1: 2.6 },
]);
act('Avalanche Slam', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 0.9, t1: 1.6 },
  { p: 'Blizzard', k: 'lift', a: -0.8, c: 'bump', t0: 0.8, t1: 1.8 },
]);
act('Frost Maul', 1.8, [
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.7, t1: 1.5 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.15, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
