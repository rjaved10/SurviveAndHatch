// META {"name":"Magma Rhino","rarity":"Mythic","egg":"Volcano","anim":"Bear","accent":"#ff5a10","bg":"#1a0c08","cam":[0,4.6,21],"look":[0,3.0,-0.5]}
// ==== MODEL START
// MAGMA RHINO (MYTHIC, menacing): a hulking obsidian war-rhino, head slung low and forward ready to charge.
// Basalt hide under heavy obsidian armour split by glowing magma cracks, a raised shoulder hump of armour
// with fans of jagged spikes, a crest of volcanic spikes with molten roots down its spine, a massive obsidian
// horn veined with lava and a molten tip, narrow burning slit eyes under a V of brow plates, an open snarling
// maw with a glowing throat, fangs and up-curving tusks, pillar legs in lava-slotted greaves with black claws,
// a spiked magma tail club, and a crown of jagged molten rocks orbiting high above its back.
const OBS = S(0x2b2327), OBS2 = S(0x1a1518), OBS3 = S(0x3e3236), HIDE = S(0x4a2b24), HIDE2 = S(0x351e19);
const TUSK = S(0xcdb58c), TUSK2 = S(0x9a8462), CLAW = S(0x141012), DARK = P(0x0a0607);
const LAVA = G(0xff5a10), LAVA2 = G(0xffa62a), CORE = G(0xffe27a);
// a magma crack running over an ellipsoid surface (centre c, radii r) through directions ds
const crack = (parent, c, r, ds, w) => {
  const pts = ds.map((d) => { const u = V(...d).normalize(); return [c[0] + u.x * (r[0] + 0.02), c[1] + u.y * (r[1] + 0.02), c[2] + u.z * (r[2] + 0.02)]; });
  chain(parent, pts, w || 0.07, w || 0.07, LAVA, 4);
};
// a jagged obsidian spike with a molten root
const jag = (parent, at, dir, len, rad) => {
  spike(parent, at, dir, len, rad, OBS2, 4);
  spike(parent, at, dir, len * 0.45, rad * 1.18, OBS3, 4);
  put(parent, ball(rad * 0.75, 1), LAVA, at);
};
// ---- BODY: a heavy barrel with a raised armoured shoulder hump
const BC = [0, 2.85, 0.45], BR = [1.75, 1.5, 2.3];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC);
put(root, blob(1.35, 0.6, 1.9, 1), HIDE2, [0, 1.75, 0.4]); // dark belly
const HU = [0, 3.55, -0.75], HUR = [1.62, 1.3, 1.35];
put(root, blob(HUR[0], HUR[1], HUR[2], 1), OBS3, HU); // shoulder hump
// armour bands over the back + flanks, cracked with magma
const bands = [[0.5, 1.92, 1.62, 0.85], [1.75, 1.8, 1.52, 0.8]];
bands.forEach(([z, rx, ry, rz], i) => {
  const c = [0, 2.85, z];
  put(root, blob(rx, ry, rz, 1), i ? OBS : OBS3, c);
  [-1, 1].forEach((sd) => {
    crack(root, c, [rx, ry, rz], [[sd * 0.95, 0.05, -0.2], [sd * 0.85, 0.35, 0.15], [sd * 0.6, 0.6, -0.2], [sd * 0.35, 0.85, 0.1]], 0.07);
    crack(root, c, [rx, ry, rz], [[sd * 0.85, 0.35, 0.15], [sd * 0.92, 0.3, 0.55]], 0.05);
  });
});
[-1, 1].forEach((sd) => {
  crack(root, HU, HUR, [[sd * 0.9, -0.1, -0.35], [sd * 0.8, 0.35, -0.1], [sd * 0.55, 0.65, -0.35], [sd * 0.25, 0.9, -0.15]], 0.07);
  crack(root, HU, HUR, [[sd * 0.8, 0.35, -0.1], [sd * 0.8, 0.45, 0.4]], 0.055);
});
// dorsal crest: jagged spikes down the spine, tallest over the hump; a side row angled outwards
[[-1.1, 4.75, 1.45], [-0.3, 4.75, 1.3], [0.55, 4.25, 1.05], [1.35, 4.15, 0.9], [2.1, 3.85, 0.7]].forEach(([z, y, l], i) => {
  jag(root, [0, y - 0.1, z], [0, 1, 0.45 + i * 0.05], l, 0.32);
});
[-1, 1].forEach((sd) => {
  [[-1.25, 4.45, 0.85], [-0.35, 4.55, 0.8], [0.6, 4.05, 0.7], [1.5, 3.95, 0.55]].forEach(([z, y, l]) => {
    jag(root, [sd * 0.75, y - 0.2, z], [sd * 0.75, 1, 0.35], l, 0.22);
  });
  // heavy shoulder pauldrons, each with a fan of spikes
  const pc = [sd * 1.6, 3.55, -1.0];
  put(root, blob(0.8, 0.62, 0.95, 0), OBS, pc, [0, 0, -sd * 0.35]);
  put(root, blob(0.85, 0.2, 1.0, 1), OBS2, [sd * 1.68, 3.12, -1.0], [0, 0, -sd * 0.45]);
  for (let k = 0; k < 3; k++) jag(root, [sd * (1.9 + k * 0.05), 3.95 - k * 0.1, -1.5 + k * 0.45], [sd * 0.8, 1, 0.1 + k * 0.15], 0.95 - k * 0.15, 0.2);
  // hip plates
  put(root, blob(0.7, 0.55, 0.8, 0), OBS, [sd * 1.5, 3.3, 1.75], [0, 0, -sd * 0.3]);
  jag(root, [sd * 1.85, 3.6, 1.8], [sd * 0.8, 1, 0.4], 0.6, 0.16);
});
// thick neck
put(root, blob(1.15, 1.05, 1.15, 1), HIDE, [0, 3.0, -2.15]);
// ---- TAIL (lashes): thick, ends in a spiked magma club
const tail = joint('Tail', [0, 3.0, 2.6], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 2.0 });
const tp = curvePts([[0, 3.05, 2.55], [0, 2.75, 3.15], [0, 2.2, 3.55], [0, 1.75, 3.75]], 5);
chain(tail, tp, 0.3, 0.18, HIDE, 6);
const TC = tp[tp.length - 1];
put(tail, blob(0.48, 0.42, 0.5, 0), OBS, TC);
crack(tail, TC, [0.48, 0.42, 0.5], [[-1, 0.2, -0.3], [-0.4, 0.8, 0.1], [0.4, 0.8, -0.1], [1, 0.2, 0.3]], 0.05);
[[0, 1, 0.3], [0.9, 0.3, 0.2], [-0.9, 0.3, 0.2], [0, 0.1, 1]].forEach((d) => {
  const u = V(...d).normalize();
  spike(tail, [TC[0] + u.x * 0.38, TC[1] + u.y * 0.34, TC[2] + u.z * 0.4], d, 0.5, 0.14, OBS2, 4);
});
// ---- LEGS: pillar legs, lava-slotted obsidian greaves, wide stance, black claws
[[-1.1, 'F'], [1.65, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.2, xf = sd * 1.42;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.3, z], { type: 'leg', phase: sd });
    put(L, blob(0.82, 0.9, 0.85, 1), HIDE, [x, 2.25, z]); // thigh
    limb(L, [x, 2.0, z], [xf, 0.45, z - 0.05], 0.62, 0.56, HIDE, 8);
    put(L, new T.CylinderGeometry(0.68, 0.74, 0.9, 7), OBS, [xf * 0.98, 1.0, z - 0.04]);
    put(L, new T.CylinderGeometry(0.76, 0.76, 0.14, 7), OBS3, [xf * 0.97, 1.48, z - 0.03]);
    [-0.45, 0, 0.45].forEach((a) => put(L, box(0.1, 0.42, 0.06), LAVA, [xf * 0.98 + Math.sin(a) * 0.72, 1.0, z - 0.04 - Math.cos(a) * 0.72], [0, -a, 0]));
    spike(L, [xf * 0.98 + sd * 0.55, 1.35, z - 0.04], [sd, 0.6, -0.2], 0.45, 0.13, OBS2, 4); // knee spike
    put(L, blob(0.74, 0.34, 0.78, 1), OBS2, [xf, 0.34, z - 0.12]); // foot
    [-1, 0, 1].forEach((c) => spike(L, [xf + c * 0.36, 0.28, z - 0.62 + Math.abs(c) * 0.12], [c * 0.25, -0.3, -1], 0.42, 0.14, CLAW, 4));
  });
});
// ---- HEAD (low and forward): skull, snout, open snarling maw, slit eyes under brow plates, horn, tusks
const head = joint('Head', [0, 3.05, -2.2], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.3 });
const HC = [0, 2.75, -3.05], HR = [1.05, 0.95, 1.15];
put(head, blob(HR[0], HR[1], HR[2], 2), HIDE, HC);
put(head, blob(0.85, 0.55, 0.9, 1), HIDE, [0, 2.55, -4.0]); // upper muzzle
put(head, blob(0.62, 0.42, 0.45, 1), HIDE2, [0, 2.5, -4.65]); // snout tip
put(head, blob(0.62, 0.22, 0.75, 1), HIDE2, [0, 1.72, -3.8], [-0.3, 0, 0]); // dropped lower jaw
put(head, box(0.85, 0.12, 1.05), LAVA, [0, 1.97, -3.7], [-0.17, 0, 0]); // molten glow in the open maw
put(head, blob(0.55, 0.32, 0.5, 1), CORE, [0, 2.05, -3.15]); // glowing throat
// fangs: down from the upper muzzle, up from the jaw
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.6 - k * 0.07), 2.12, -3.45 - k * 0.32], [0, -1, -0.1], k === 3 ? 0.55 : 0.36, k === 3 ? 0.11 : 0.08, TUSK, 4);
    spike(head, [sd * (0.45 - k * 0.06), 1.82 - k * 0.12, -3.45 - k * 0.3], [0, 1, 0.05], 0.28, 0.07, TUSK, 4);
  }
  // big curved tusks rising from the jaw corners
  const tk = curvePts([[sd * 0.6, 1.65, -4.1], [sd * 0.9, 2.05, -4.45], [sd * 1.05, 2.6, -4.55], [sd * 0.92, 3.0, -4.3]], 5);
  chain(head, tk, 0.17, 0.05, TUSK, 6);
  put(head, new T.TorusGeometry(0.17, 0.04, 4, 8), TUSK2, tk[1], [Math.PI / 2, 0, 0]);
  // glowing nostrils
  put(head, box(0.2, 0.05, 0.1), DARK, [sd * 0.3, 2.55, -5.02], [0, 0, -sd * 0.6]);
  // EYE: dark socket, narrow burning slit (inner end low), a heavy angled brow plate over it
  put(head, box(0.66, 0.32, 0.16), DARK, [sd * 0.8, 3.15, -3.62], [0, -sd * 0.5, sd * 0.28]);
  put(head, box(0.6, 0.13, 0.12), CORE, [sd * 0.81, 3.13, -3.68], [0, -sd * 0.5, sd * 0.3]);
  put(head, box(0.9, 0.26, 0.55), OBS, [sd * 0.78, 3.42, -3.55], [-0.25, -sd * 0.5, sd * 0.45]);
  spike(head, [sd * 1.12, 3.55, -3.3], [sd * 0.7, 0.6, 0.6], 0.6, 0.14, OBS2, 4); // brow horn
  // V of forehead plates (inner ends low = scowl)
  put(head, box(0.7, 0.24, 0.65), OBS3, [sd * 0.34, 3.5, -3.45], [-0.35, 0, sd * 0.32]);
  // swept-back armoured ears
  spike(head, [sd * 0.8, 3.45, -2.4], [sd * 0.6, 0.55, 0.8], 0.9, 0.24, OBS3, 4);
  // cheek plates with cracks
  put(head, blob(0.42, 0.5, 0.6, 0), OBS, [sd * 0.98, 2.45, -2.9], [0, 0, -sd * 0.2]);
  limb(head, [sd * 1.25, 2.65, -3.15], [sd * 1.28, 2.25, -2.75], 0.045, 0.045, LAVA, 4);
});
crack(head, [0, 3.5, -3.45], [0.7, 0.24, 0.65], [[-0.7, 0.6, -0.4], [-0.25, 0.8, -0.55], [0.25, 0.8, -0.55], [0.7, 0.6, -0.4]], 0.045);
// THE HORN: massive obsidian, curving up and forward, veined with lava, molten tip
const hp = curvePts([[0, 2.9, -4.3], [0, 3.55, -4.85], [0, 4.45, -5.0], [0, 5.35, -4.6]], 8);
chain(head, hp, 0.55, 0.1, OBS, 7);
const hv = hp.map((p, i) => [p[0], p[1] + 0.02, p[2] - (0.55 - i * 0.05)]).slice(1, 7);
chain(head, hv, 0.07, 0.05, LAVA, 4);
[-1, 1].forEach((sd) => chain(head, hp.slice(1, 6).map((p, i) => [p[0] + sd * (0.44 - i * 0.07), p[1], p[2] + 0.05]), 0.05, 0.04, LAVA, 4));
const HT = hp[hp.length - 1];
spike(head, HT, [0, 0.65, 0.75], 0.45, 0.12, CORE, 5);
put(head, ball(0.16, 1), LAVA2, HT);
const hr = put(head, new T.TorusGeometry(0.55, 0.12, 4, 10), OBS2, hp[1]);
hr.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, hp[2][1] - hp[0][1], hp[2][2] - hp[0][2]).normalize());
// second horn behind it
const h2 = curvePts([[0, 3.5, -3.75], [0, 4.0, -3.95], [0, 4.4, -3.75]], 4);
chain(head, h2, 0.28, 0.06, OBS3, 6);
put(head, ball(0.09, 1), LAVA2, h2[h2.length - 1]);
// (the whole head sits a little higher + further forward than drawn, so the face clears the shoulder hump)
const HDY = 0.25, HDZ = -0.3;
head.children.forEach((o) => { o.position.y += HDY; o.position.z += HDZ; });
// ---- ORBIT (spins): a crown of jagged molten rocks circling high above the back
const OC = [0, 5.75, 0.35];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.0 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.25;
  const p = [Math.cos(a) * 2.75, OC[1] + (k % 2 ? 0.35 : -0.15), OC[2] + Math.sin(a) * 2.75];
  put(orbit, blob(0.42, 0.36, 0.4, 0), OBS2, p, [k, k * 0.7, 0]);
  crack(orbit, p, [0.42, 0.36, 0.4], [[-0.7, 0.7, -0.2], [0, 1, 0.3], [0.7, 0.6, -0.1], [0.9, -0.3, 0.3]], 0.05);
  spike(orbit, [p[0], p[1] + 0.2, p[2]], [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], 0.45, 0.13, OBS3, 4);
  put(orbit, ball(0.2, 1), LAVA, [p[0] + Math.cos(a) * 0.3, p[1] - 0.05, p[2] + Math.sin(a) * 0.3]);
  put(orbit, ball(0.1, 1), LAVA2, [p[0] - Math.sin(a) * 0.62, p[1] - 0.1, p[2] + Math.cos(a) * 0.62]);
}
// ---- VFX
fx('body', [0, 4.2, 0.4], 'embers', { onPart: true, rate: 14, color: 0xff5a10, color2: 0xffd36b });
fx('Head', [HT[0], HT[1] + 0.25 + HDY, HT[2] + 0.1 + HDZ], 'flame', { rate: 16, size: [0.5, 0.05], color: 0xff4a0a, color2: 0xffc23a, light: 6 });
fx('Head', [0, 2.7 + HDY, -5.1 + HDZ], 'smoke', { rate: 5, size: [0.3, 1.2], color: 0x3a3034, color2: 0x161214 });
fx('Head', [0, 1.75 + HDY, -4.3 + HDZ], 'drip', { rate: 5, size: [0.2, 0.1], color: 0xffa62a, color2: 0xff3a00, light: 4 });
// ---- ITS OWN TRICKS
act('Magma Charge', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0.8, t1: 1.9 },
  { p: 'body', k: 'lift', a: 0.35, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 1.2, t1: 1.7 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.0 },
]);
act('Volcanic Stomp', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 11, t0: 1.0, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.9, t1: 2.2 },
  { p: 'Orbit', k: 'lift', a: -0.6, c: 'bump', t0: 0.9, t1: 1.6 },
]);
act('Eruption Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 6, t0: 0, t1: 2.4 },
]);
act('Horn Gore', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'bump', t0: 0.45, t1: 0.95 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 2.5, t0: 0.9, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0.45, t1: 0.95 },
]);
// ==== MODEL END
