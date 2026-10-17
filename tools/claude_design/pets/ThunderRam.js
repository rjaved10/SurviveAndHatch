// META {"name":"Thunder Ram","rarity":"Mythic","egg":"Storm","anim":"Unicorn","accent":"#fff04a","bg":"#0e1220","cam":[0,3.8,17],"look":[0,2.8,-0.4]}
// ==== MODEL START
// THUNDER RAM (MYTHIC, menacing): a war-ram of black storm-cloud wool, head lowered to charge. A long dark skull
// face with narrow crackling slit eyes under black-iron brow plates, a snarling open mouth glowing with storm light
// and jagged teeth, a ragged wool beard, sparking nostrils. Huge spiral horns of scorched dark horn, ridged and split
// by glowing lightning cracks, crackling tips. Spiked black-iron pauldrons, chest plate and greaves cracked with
// light, iron spikes jutting through the wool along its back, and its own black thundercloud turning above it,
// lashing lightning bolts down.
const WOOL = S(0x343a52), WOOL2 = S(0x272c40), WOOL3 = S(0x41496a), FACE = S(0x22242e), FACE2 = S(0x17181f);
const HORN = S(0x6a584a), HORN2 = S(0x3a2d26), IRON = S(0x2c3244), IRON2 = S(0x1a1d29), LEG = S(0x23252f), HOOF = S(0x121318);
const STORM = S(0x262a3a), STORM2 = S(0x1b1e2b), TOOTH = S(0xc9c4b0), DARK = P(0x06070c);
const BOLT = G(0xfff04a), ARC = G(0x8ff0ff), EYE = G(0xfffbd0);
// a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.6, mat, 4);
};
// BODY: a dark woolly core covered in storm-cloud puffs
const BC = [0, 2.75, 0.35], BR = [1.35, 1.12, 1.85];
put(root, blob(BR[0], BR[1], BR[2], 2), WOOL, BC);
sphereDirs(44).forEach((d, i) => {
  if (d[1] < -0.5) return;
  const p = [BC[0] + d[0] * BR[0] * 0.9, BC[1] + d[1] * BR[1] * 0.9, BC[2] + d[2] * BR[2] * 0.9];
  const r = 0.46 + ((i * 7) % 5) * 0.04;
  put(root, blob(r, r * 0.9, r, 1), i % 3 === 0 ? WOOL2 : (i % 3 === 1 ? WOOL3 : WOOL), p);
});
// lightning crackling across the wool
[[0.95, 0.5, -0.1], [-0.95, 0.5, 0.45], [0.8, 0.55, 1.1], [-0.75, 0.6, -0.55], [0.9, 0.2, 0.5], [-0.9, 0.25, 1.15]].forEach(([x, y, z]) => {
  const d = V(x, y, z).normalize();
  const a = [BC[0] + d.x * (BR[0] + 0.34), BC[1] + d.y * (BR[1] + 0.32), BC[2] + d.z * (BR[2] + 0.3)];
  zig(root, a, [a[0], a[1] - 0.6, a[2] + 0.25], 3, 0.13, [0, 0, 1], BOLT, 0.06);
});
// iron spikes jutting out through the wool along the spine, glowing tips
[[-0.5, 4.05, 0.85], [0.3, 4.1, 0.95], [1.1, 3.95, 0.8], [1.8, 3.6, 0.6]].forEach(([z, y, l], i) => {
  spike(root, [0, y - 0.15, z], [0, 1, 0.5], l, 0.22, IRON2, 4);
  spike(root, [0, y - 0.15 + l * 0.7 / 1.12, z + l * 0.35 / 1.12], [0, 1, 0.5], l * 0.28, 0.07, BOLT, 4);
  [-1, 1].forEach((sd) => spike(root, [sd * 0.55, y - 0.3, z + 0.1], [sd * 0.7, 1, 0.4], l * 0.6, 0.15, IRON, 4));
});
// neck with a ragged wool collar
limb(root, [0, 3.0, -1.0], [0, 3.45, -1.6], 0.75, 0.62, WOOL2, 8);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  spike(root, [Math.cos(a) * 0.6, 3.25 + Math.sin(a) * 0.55, -1.3], [Math.cos(a), Math.sin(a) * 0.6, 0.6], 0.6, 0.22, k % 2 ? WOOL : WOOL3, 4);
}
// short spiked tail
put(root, blob(0.36, 0.34, 0.32, 1), WOOL2, [0, 3.2, 2.3]);
spike(root, [0, 3.15, 2.5], [0, 0.3, 1], 0.55, 0.16, IRON2, 4);
// BLACK-IRON ARMOUR: spiked pauldrons + a chest plate, cracked with light
[-1, 1].forEach((sd) => {
  const pc = [sd * 1.25, 3.1, -0.85];
  put(root, blob(0.7, 0.5, 0.75, 0), IRON, pc, [0, 0, -sd * 0.55]);
  put(root, blob(0.74, 0.12, 0.8, 1), IRON2, [sd * 1.4, 2.82, -0.85], [0, 0, -sd * 0.55]);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.45 + k * 0.03), 3.4 - k * 0.06, -1.25 + k * 0.4], [sd * 0.75, 1, 0.1 + k * 0.15], 0.75 - k * 0.12, 0.17, IRON2, 4);
  zig(root, [sd * 1.62, 3.15, -1.3], [sd * 1.85, 2.75, -0.45], 4, 0.1, [0, 0, 1], BOLT, 0.05);
});
put(root, blob(0.85, 0.68, 0.3, 0), IRON, [0, 2.4, -1.6], [0.25, 0, 0]);
put(root, blob(0.6, 0.5, 0.24, 1), IRON2, [0, 2.42, -1.7], [0.25, 0, 0]);
zig(root, [0.05, 2.85, -1.92], [-0.05, 2.0, -1.8], 3, 0.16, [1, 0, 0], BOLT, 0.075);
// HEAD (lowered to charge): long dark skull, open snarling mouth glowing with storm light, slit eyes, brow plates
const head = joint('Head', [0, 3.35, -1.45], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.5 });
const HC = [0, 3.62, -2.05];
put(head, blob(0.86, 0.84, 0.92, 2), FACE, HC);
put(head, blob(0.44, 0.42, 0.95, 1), FACE, [0, 3.2, -2.85], [-0.3, 0, 0]); // long narrow muzzle
put(head, box(0.4, 0.16, 0.95), IRON, [0, 3.58, -2.8], [-0.3, 0, 0]); // iron nose guard
put(head, box(0.5, 0.18, 0.85), FACE2, [0, 2.6, -2.7], [-0.45, 0, 0]); // dropped lower jaw
put(head, box(0.44, 0.16, 0.8), ARC, [0, 2.84, -2.75], [-0.25, 0, 0]); // storm light in the open mouth
put(head, blob(0.36, 0.22, 0.32, 1), EYE, [0, 2.98, -2.3]); // glowing throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.32 - k * 0.05), 2.95 - k * 0.05, -2.6 - k * 0.3], [0, -1, -0.15], k === 2 ? 0.34 : 0.24, 0.06, TOOTH, 4);
    spike(head, [sd * (0.28 - k * 0.05), 2.7 - k * 0.13, -2.6 - k * 0.27], [0, 1, 0.1], 0.2, 0.05, TOOTH, 4);
  }
  put(head, box(0.16, 0.05, 0.1), DARK, [sd * 0.16, 3.0, -3.72], [0.3, 0, -sd * 0.5]); // flared nostril slits
  // EYE: dark socket, narrow crackling slit (inner end low), heavy iron brow plate
  put(head, box(0.54, 0.28, 0.12), DARK, [sd * 0.48, 3.8, -2.79], [0, -sd * 0.45, sd * 0.28]);
  put(head, box(0.5, 0.12, 0.08), EYE, [sd * 0.48, 3.79, -2.85], [0, -sd * 0.45, sd * 0.3]);
  put(head, box(0.72, 0.22, 0.42), IRON, [sd * 0.48, 4.02, -2.76], [-0.2, -sd * 0.45, sd * 0.45]);
  // swept-back ears under the horns
  spike(head, [sd * 0.75, 3.55, -1.75], [sd * 1, -0.3, 0.5], 0.55, 0.15, FACE2, 4);
});
// ragged beard of dark wool spikes
[[-0.18, 0.2], [0.18, -0.2], [0, 0]].forEach(([x, a]) => spike(head, [x, 2.65, -2.45], [a, -1, 0.15], 0.55, 0.13, WOOL2, 4));
// forehead: a wool tuft + a storm-iron plate with a glowing bolt rune
put(head, blob(0.5, 0.3, 0.36, 1), WOOL2, [0, 4.42, -1.75]);
put(head, blob(0.46, 0.36, 0.16, 1), IRON, [0, 4.3, -2.62], [-0.65, 0, 0]);
zig(head, [0.02, 4.5, -2.68], [-0.02, 4.1, -2.88], 3, 0.1, [1, 0, 0], BOLT, 0.055);
// THE HORNS: a shrinking spiral flaring out from the top of the head (up, back, down, forward round the cheek),
// ridged, with glowing lightning cracks, jagged spurs along the outer edge and a crackling tip
const hornTips = [];
[-1, 1].forEach((sd) => {
  const pts = [], N = 18, C = [HC[1] + 0.15, HC[2] + 0.5], a0 = -0.45, R0 = 1.1;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = a0 + t * Math.PI * 2 * 0.8, R = R0 * (1 - 0.38 * t);
    pts.push([sd * (0.42 + 1.3 * Math.sqrt(t)), C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]);
  }
  const rad = (i) => 0.46 - 0.34 * (i / N);
  chain(head, pts, 0.46, 0.12, HORN, 7);
  limb(head, [sd * 0.3, 4.05, -2.25], pts[0], 0.4, 0.46, HORN2, 7); // horn root sunk into the skull
  put(head, blob(0.46, 0.46, 0.46, 1), HORN, pts[0]);
  for (let i = 2; i < N; i += 2) {
    const d = V(pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], pts[i + 1][2] - pts[i - 1][2]).normalize();
    const rg = put(head, new T.TorusGeometry(rad(i) - 0.01, 0.05, 5, 10), HORN2, pts[i]);
    rg.quaternion.setFromUnitVectors(V(0, 0, 1), d);
  }
  // jagged spurs on the outer rim of the curl
  [4, 7, 10, 13].forEach((i) => {
    const o = V(0, pts[i][1] - C[0], pts[i][2] - C[1]).normalize();
    spike(head, [pts[i][0], pts[i][1] + o.y * rad(i) * 0.7, pts[i][2] + o.z * rad(i) * 0.7], [sd * 0.4, o.y, o.z], 0.38, 0.1, HORN2, 4);
  });
  // glowing cracks on the outer face of the horn
  [[2, 5], [6, 9], [10, 13], [14, 17]].forEach(([i0, i1]) => {
    const a = [pts[i0][0] + sd * (rad(i0) - 0.03), pts[i0][1], pts[i0][2]];
    const b = [pts[i1][0] + sd * (rad(i1) - 0.03), pts[i1][1], pts[i1][2]];
    zig(head, a, b, 3, 0.08, [0, 1, 0], BOLT, 0.055);
  });
  const tip = pts[N];
  const td = V(tip[0] - pts[N - 1][0], tip[1] - pts[N - 1][1], tip[2] - pts[N - 1][2]).normalize();
  spike(head, pts[N - 1], [td.x, td.y, td.z], 0.75, 0.15, ARC, 5); // crackling horn point
  hornTips.push([tip[0] + td.x * 0.5, tip[1] + td.y * 0.5, tip[2] + td.z * 0.5]);
});
// LEGS: dark legs with glowing cracks, spiked iron greaves, heavy hooves, a wide stance
[[-0.95, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.8, xf = sd * 0.92;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 1.75, z], { type: 'leg', phase: sd });
    limb(L, [x, 1.95, z], [xf, 0.4, z], 0.36, 0.28, LEG, 7);
    put(L, new T.CylinderGeometry(0.34, 0.38, 0.5, 6), IRON, [xf * 0.98, 0.95, z]);
    spike(L, [xf * 0.98, 1.05, z - 0.3], [0, 0.4, -1], 0.4, 0.11, IRON2, 4);
    put(L, new T.CylinderGeometry(0.34, 0.4, 0.42, 7), HOOF, [xf, 0.21, z - 0.03]);
    zig(L, [x + sd * 0.33, 1.7, z], [xf + sd * 0.3, 0.5, z], 3, 0.08, [0, 0, 1], BOLT, 0.05);
  });
});
// THE THUNDERCLOUD: a black storm cloud floating above its back, turning, lashing bolts downwards
const CL = [0, 5.25, 0.55];
const cloud = joint('Cloud', CL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
put(cloud, blob(0.7, 0.45, 0.68, 1), STORM, CL);
for (let k = 0; k < 7; k++) {
  const a = (k / 7) * Math.PI * 2;
  put(cloud, blob(0.46, 0.36, 0.44, 1), k % 2 ? STORM : STORM2, [CL[0] + Math.cos(a) * 0.7, CL[1] - 0.05 + (k % 2) * 0.12, CL[2] + Math.sin(a) * 0.7]);
}
put(cloud, blob(0.45, 0.4, 0.45, 1), STORM2, [CL[0] + 0.15, CL[1] + 0.38, CL[2] - 0.1]);
[0.5, 2.6, 4.7].forEach((a) => {
  const s = [CL[0] + Math.cos(a) * 0.6, CL[1] - 0.28, CL[2] + Math.sin(a) * 0.6];
  zig(cloud, s, [CL[0] + Math.cos(a) * 0.85, s[1] - 0.75, CL[2] + Math.sin(a) * 0.85], 4, 0.13, [Math.sin(a), 0, -Math.cos(a)], BOLT, 0.075);
});
const halo = new T.TorusGeometry(1.25, 0.045, 4, 24);
halo.rotateX(Math.PI / 2);
put(cloud, halo, ARC, [CL[0], CL[1] - 0.05, CL[2]]);
[0, 2.09, 4.19].forEach((a) => put(cloud, ball(0.12, 1), ARC, [CL[0] + Math.cos(a) * 1.25, CL[1] - 0.05, CL[2] + Math.sin(a) * 1.25]));
// (everything but the legs was drawn 0.4 higher: lower it onto the legs)
const DROP = 0.4;
root.children.forEach((o) => { if (!o.userData.joint) o.position.y -= DROP; });
parts.forEach((pt) => { if (!pt.name.startsWith('Leg')) { pt.g.position.y -= DROP; pt.g.userData.joint = [pt.g.userData.joint[0], pt.g.userData.joint[1] - DROP, pt.g.userData.joint[2]]; } });
// ---- VFX (positions in final, dropped coordinates)
hornTips.forEach((t, i) => fx('Head', [t[0], t[1] - DROP, t[2]], 'lightning', { rate: 12, color: 0xfff04a, color2: 0x9ff3ff, light: i === 0 ? 6 : undefined }));
fx('Cloud', [CL[0], CL[1] - 0.5 - DROP, CL[2]], 'sparks', { rate: 12, color: 0xfff04a, color2: 0x8ff0ff, spread: 60, speed: [1.5, 3] });
fx('body', [0, 2.5, 0.35], 'aura', { onPart: true, rate: 4, color: 0x3a6aff, color2: 0x101a4a });
// ---- ITS OWN TRICKS
act('Thunder Headbutt', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.85, t1: 1.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.65, c: 'bump', t0: 0.85, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.45, c: 'bump', t0: 0.8, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.3, t1: 2.0 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0.6, t1: 2.0 },
]);
act('Storm Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 1.05, t1: 1.95 },
  { p: 'Cloud', k: 'lift', a: -0.5, c: 'bump', t0: 0.2, t1: 2.1 },
]);
act('Call The Storm', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'Cloud', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Cloud', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.04, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
]);
act('Horn Clash', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.32, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.14, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3.5, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
