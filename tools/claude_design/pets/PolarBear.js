// META {"name":"Polar Bear","rarity":"Mythic","egg":"Frozen","anim":"Bear","accent":"#5ff6ff","bg":"#0a1220","cam":[0,4.4,21],"look":[0,3.0,-0.3]}
// ==== MODEL START
// POLAR BEAR (MYTHIC, menacing): the GLACIER WARBEAR. A hulking frost-blue bear, head slung low in a roar, its
// shaggy fur armoured with plates of deep glacier ice split by glowing cyan cracks. Jagged ice-crystal clusters
// burst from its shoulders and spine, a cracked ice war-helm with a central ice horn sits over small burning
// eyes, its open jaws bristle with icicle fangs around a freezing cyan throat, and its paws end in huge ice
// claws. A ring of icicle blades whirls round it like a blizzard.
const FUR = S(0x9fb2c6), FUR2 = S(0x6d8299), FUR3 = S(0xb4c4d6), ICE = S(0x2a4a7a), ICE2 = S(0x1d3358), ICE3 = S(0x3f6ea8);
const CRY = S(0x4a86c4), FANG = S(0xdff4ff), CLAW = S(0x1a2a44), DARK = P(0x050a14);
const CY = G(0x5ff6ff), CY2 = G(0xd8ffff), BLUE = G(0x2a8cff);
// point on an ellipsoid (centre c, radii r) in direction d
const on = (c, r, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
  const o = out || 0;
  return [c[0] + u.x * r[0] + n.x * o, c[1] + u.y * r[1] + n.y * o, c[2] + u.z * r[2] + n.z * o];
};
const crack = (parent, pts, w) => chain(parent, pts, w || 0.06, w || 0.06, CY, 4);
// a cluster of jagged ice crystals at p leaning along dir
const crystals = (parent, p, dir, s) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const side = new T.Vector3().crossVectors(d, V(0, 0, 1)).normalize();
  if (side.length() < 0.1) side.set(1, 0, 0);
  [[0, 1.0, 0.3], [0.45, 0.65, 0.22], [-0.45, 0.7, 0.22], [0.2, 0.5, 0.18]].forEach(([o, l, r], i) => {
    const dd = [d.x + side.x * o, d.y + side.y * o, d.z + side.z * o];
    spike(parent, p, dd, l * s * 2, r * s, i % 2 ? ICE3 : CRY, 4);
    spike(parent, p, dd, l * s * 2.1, r * s * 0.42, CY, 4);
  });
  put(parent, ball(0.3 * s, 1), BLUE, p);
};
// ---- BODY: a massive barrel with a high shoulder hump
const BC = [0, 3.0, 0.45], BR = [1.7, 1.45, 2.25];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
const HU = [0, 3.65, -0.85], HUR = [1.62, 1.3, 1.35];
put(root, blob(HUR[0], HUR[1], HUR[2], 1), FUR3, HU);
put(root, blob(1.3, 0.6, 1.9, 1), FUR2, [0, 1.85, 0.4]); // belly
// shaggy fur fringes hanging off the flanks + belly
sphereDirs(40).forEach((d, i) => {
  if (d[1] > 0.1 || d[1] < -0.75) return;
  const p = on(BC, BR, d, -0.1);
  spike(root, p, [d[0] * 0.5, -1, d[2] * 0.4], 0.6 + (i % 3) * 0.12, 0.26, i % 2 ? FUR2 : FUR, 4);
});
// GLACIER ARMOUR: ice plates over the back + hump, cracked with cyan light
[[0.55, 1.95, 1.62, 0.95, ICE], [1.75, 1.85, 1.55, 0.85, ICE2]].forEach(([z, rx, ry, rz, m]) => {
  const c = [0, 3.0, z];
  put(root, blob(rx, ry, rz, 1), m, c);
  [-1, 1].forEach((sd) => {
    crack(root, [on(c, [rx, ry, rz], [sd * 0.95, 0.1, -0.3], 0.02), on(c, [rx, ry, rz], [sd * 0.8, 0.4, 0.1], 0.02), on(c, [rx, ry, rz], [sd * 0.55, 0.7, -0.2], 0.02), on(c, [rx, ry, rz], [sd * 0.2, 0.95, 0.1], 0.02)]);
    crack(root, [on(c, [rx, ry, rz], [sd * 0.8, 0.4, 0.1], 0.02), on(c, [rx, ry, rz], [sd * 0.85, 0.3, 0.6], 0.02)], 0.045);
  });
});
[-1, 1].forEach((sd) => {
  // huge ice pauldrons with crystal clusters
  const pc = [sd * 1.55, 4.0, -1.0];
  put(root, blob(0.95, 0.7, 1.05, 0), ICE, pc, [0, 0, -sd * 0.35]);
  put(root, blob(0.95, 0.22, 1.1, 1), ICE2, [sd * 1.7, 3.5, -1.0], [0, 0, -sd * 0.45]);
  crack(root, [[sd * 2.15, 4.05, -1.6], [sd * 2.35, 3.85, -1.05], [sd * 2.2, 3.7, -0.5]], 0.05);
  crystals(root, [sd * 1.75, 4.5, -1.1], [sd * 0.7, 1, 0.1], 0.75);
  // hip plate
  put(root, blob(0.75, 0.55, 0.85, 0), ICE2, [sd * 1.5, 3.45, 1.75], [0, 0, -sd * 0.3]);
  spike(root, [sd * 1.85, 3.75, 1.8], [sd * 0.8, 1, 0.3], 0.7, 0.18, CRY, 4);
});
// crystal clusters down the spine, biggest over the hump
[[-0.85, 4.85, 0.95], [0.15, 4.4, 0.75], [1.05, 4.3, 0.6], [1.9, 4.0, 0.5]].forEach(([z, y, s]) => crystals(root, [0, y, z], [0, 1, 0.35], s));
// stubby tail
put(root, blob(0.42, 0.4, 0.4, 1), FUR3, [0, 3.35, 2.7]);
spike(root, [0, 3.4, 2.95], [0, 0.4, 1], 0.5, 0.15, CRY, 4);
// neck
put(root, blob(1.15, 1.05, 1.1, 1), FUR, [0, 3.35, -2.1]);
// ---- LEGS: thick shaggy pillars, ice greaves, wide paws with huge ice claws
[[-1.05, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.15, xf = sd * 1.38;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.45, z], { type: 'leg', phase: sd });
    put(L, blob(0.85, 0.95, 0.9, 1), FUR, [x, 2.4, z]);
    limb(L, [x, 2.1, z], [xf, 0.45, z - 0.1], 0.68, 0.6, FUR, 8);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; spike(L, [xf + Math.cos(a) * 0.55, 1.5, z - 0.1 + Math.sin(a) * 0.55], [Math.cos(a) * 0.4, -1, Math.sin(a) * 0.4], 0.55, 0.2, k % 2 ? FUR2 : FUR3, 4); }
    put(L, new T.CylinderGeometry(0.66, 0.72, 0.65, 7), ICE, [xf * 0.98, 0.95, z - 0.1]);
    crack(L, [[xf * 0.98 - 0.35, 1.25, z - 0.68], [xf * 0.98, 0.95, z - 0.75], [xf * 0.98 + 0.3, 0.68, z - 0.66]], 0.045);
    put(L, blob(0.8, 0.36, 0.88, 1), FUR2, [xf, 0.35, z - 0.25]); // paw
    [-1.5, -0.5, 0.5, 1.5].forEach((c) => spike(L, [xf + c * 0.28, 0.3, z - 0.95 + Math.abs(c) * 0.1], [c * 0.15, -0.35, -1], 0.6, 0.13, CRY, 4));
  });
});
// ---- HEAD (slung low): long bear skull, roaring open jaw with icicle fangs, ice war-helm with a horn
const head = joint('Head', [0, 3.4, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
const HC = [0, 3.25, -3.05];
put(head, blob(1.05, 0.92, 1.1, 2), FUR3, HC);
put(head, blob(0.62, 0.48, 0.8, 1), FUR, [0, 3.0, -3.95]); // long snout
put(head, blob(0.24, 0.13, 0.14, 1), DARK, [0, 3.3, -4.7], [0.3, 0, 0]); // black nose
[-1, 1].forEach((sd) => put(head, box(0.4, 0.07, 0.1), FUR2, [sd * 0.3, 3.42, -4.35], [0.3, 0, sd * 0.35])); // snarl creases
put(head, blob(0.55, 0.2, 0.75, 1), FUR2, [0, 2.15, -3.75], [-0.4, 0, 0]); // dropped jaw
put(head, box(0.8, 0.12, 0.9), CY, [0, 2.45, -3.65], [-0.25, 0, 0]); // freezing light in the jaws
put(head, blob(0.48, 0.3, 0.4, 1), CY2, [0, 2.6, -3.1]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.5 - k * 0.07), 2.65, -3.4 - k * 0.3], [0, -1, -0.1], k === 0 ? 0.6 : 0.36, k === 0 ? 0.11 : 0.07, FANG, 4);
    spike(head, [sd * (0.42 - k * 0.07), 2.15 - k * 0.15, -3.35 - k * 0.28], [0, 1, 0.1], k === 0 ? 0.48 : 0.28, 0.07, FANG, 4);
  }
  styledEye('slit', head, [sd * 0.52, 3.65, -3.85], [sd * 0.45, 0.1, -1], 0.42, 0x5ff6ff, ICE2);
  // small round ears tucked under the helm
  put(head, blob(0.28, 0.3, 0.16, 1), FUR, [sd * 0.85, 4.05, -2.65]);
  // the war-helm cheek guards
  put(head, box(0.18, 0.75, 0.95), ICE, [sd * 1.0, 3.35, -3.15], [0, sd * 0.15, sd * 0.12]);
  crack(head, [[sd * 1.1, 3.65, -3.5], [sd * 1.12, 3.35, -3.1], [sd * 1.1, 3.05, -3.4]], 0.04);
  spike(head, [sd * 1.05, 3.1, -2.8], [sd * 0.6, -0.4, 0.6], 0.5, 0.13, CRY, 4);
});
// helm dome + nose guard + the ice horn
put(head, blob(1.05, 0.5, 1.0, 1), ICE, [0, 3.95, -2.95]);
put(head, box(0.3, 0.2, 0.95), ICE2, [0, 3.62, -3.9], [-0.35, 0, 0]);
crack(head, [[-0.6, 4.3, -3.3], [-0.2, 4.4, -3.05], [0.15, 4.35, -3.4], [0.55, 4.25, -3.15]], 0.045);
const hp = curvePts([[0, 4.2, -3.25], [0, 4.85, -3.55], [0, 5.5, -3.45], [0, 5.95, -3.05]], 6);
chain(head, hp, 0.32, 0.07, CRY, 5);
spike(head, hp[hp.length - 1], [0, 0.6, 0.8], 0.4, 0.09, CY, 4);
chain(head, hp.slice(1, 6).map((p) => [p[0], p[1], p[2] - 0.18]), 0.06, 0.04, CY, 3);
// (lift the head a little so the face clears the hump)
head.children.forEach((o) => { o.position.y += 0.15; o.position.z -= 0.15; });
// ---- BLIZZARD RING: icicle blades whirling round the body
const RC = [0, 3.0, 0.3];
const ring = joint('Blizzard', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2 + 0.2, R = 3.7;
  const p = [Math.cos(a) * R, RC[1] + (k % 2 ? 0.6 : -0.1), RC[2] + Math.sin(a) * R * 1.05];
  const t = [-Math.sin(a), 0, Math.cos(a)]; // flying along the ring
  spike(ring, p, t, 1.7, 0.32, k % 2 ? CRY : ICE3, 4);
  spike(ring, p, t, 1.85, 0.12, CY, 4);
  spike(ring, p, [-t[0], 0.1, -t[2]], 0.55, 0.28, CRY, 4);
  put(ring, ball(0.24, 1), CY2, p);
}
// ---- VFX
fx('Head', [0, 2.55, -4.35], 'smoke', { rate: 7, size: [0.35, 1.3], speed: [1.2, 2.0], spread: 20, accel: [0, -0.2, 0], color: 0xd8ffff, color2: 0x6fb4ff });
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
