// META {"name":"Thunder Dragon","rarity":"Mythic","egg":"Thunderstorm","anim":"Dragon","accent":"#9a6bff","bg":"#0a0910","cam":[0,5.0,24],"look":[0,4.4,0.6]}
// ==== MODEL START
// THUNDER DRAGON (MYTHIC, menacing): a STORM-CLOUD SERPENT. No wings - a long graphite sky-serpent coiling
// through the air in an S, wrapped in black thunderheads, a crest of jagged fin-spines with violet-hot tips down
// its whole length and violet lightning crawling along its flanks. A long horse-like dragon skull with forked
// black antlers, narrow violet slit eyes under heavy brows, a snarling open jaw with a crackling throat, and long
// LIGHTNING WHISKERS. Four short clawed legs tucked under it, a forked tail-blade, and in front of it, its
// THUNDER PEARL: a black storm orb caged in crackling rings, spinning.
const GRA = S(0x2c2a36), GRA2 = S(0x1b1a22), GRA3 = S(0x3b3747), BELLY = S(0x6a45a6), BELLY2 = S(0x4c3080);
const CLOUD = S(0x6a6878), CLOUD2 = S(0x4e4c5c), ANT = S(0x18161d), TOOTH = S(0xd9d4e6), CLAW = S(0x0f0e13);
const DARK = P(0x060509);
const VIO = G(0x9a6bff), VIO2 = G(0xd6c2ff), WHT = G(0xf4eeff);
// a lightning zig-zag from a to b (n kinks, sideways wobble w along side)
const zig = (parent, a, b, n, w, side, mat, r) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = (i === 0 || i === n) ? 0 : (i % 2 ? 1 : -1) * w;
    pts.push([a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k]);
  }
  chain(parent, pts, r, r * 0.6, mat, 4);
};
const cloud = (parent, c, s, k0) => { // a storm-cloud puff cluster
  put(parent, blob(0.8 * s, 0.55 * s, 0.75 * s, 1), CLOUD2, c);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + k0;
    put(parent, blob(0.5 * s, 0.42 * s, 0.5 * s, 1), k % 2 ? CLOUD : CLOUD2, [c[0] + Math.cos(a) * 0.75 * s, c[1] + ((k % 3) - 1) * 0.15 * s, c[2] + Math.sin(a) * 0.7 * s]);
  }
};
// a body along a curve: tapering faceted tube + belly plates + dorsal fin spines with glowing tips
const serpent = (parent, pts, r0, r1, spines) => {
  chain(parent, pts, r0, r1, GRA, 8);
  for (let i = 1; i < pts.length - 1; i++) {
    const r = r0 + (r1 - r0) * (i / (pts.length - 1));
    put(parent, blob(r * 0.85, r * 0.45, r * 0.85, 1), i % 2 ? BELLY : BELLY2, [pts[i][0], pts[i][1] - r * 0.6, pts[i][2]]);
    if (spines && i % 1 === 0) {
      spike(parent, [pts[i][0], pts[i][1] + r * 0.75, pts[i][2]], [0, 1, 0.35], 0.4 + r * 0.9, r * 0.32, GRA2, 4);
      spike(parent, [pts[i][0], pts[i][1] + r * 0.75 + (0.4 + r * 0.9) * 0.62, pts[i][2] + (0.4 + r * 0.9) * 0.22], [0, 1, 0.35], (0.4 + r * 0.9) * 0.42, r * 0.13, VIO, 4);
    }
  }
};

// ---- BODY: the front coil (the rear coil is the Tail joint)
const SP = curvePts([[0, 5.15, -2.1], [1.15, 4.55, -1.1], [1.45, 3.25, 0.25], [0.2, 2.45, 1.3], [-1.3, 2.75, 2.2], [-1.35, 3.75, 3.15]], 12);
serpent(root, SP, 0.85, 0.58, true);
// lightning crawling along the flanks
[[2, 4], [5, 7], [8, 10]].forEach(([i0, i1], k) => {
  [-1, 1].forEach((sd) => zig(root, [SP[i0][0] + sd * 0.72, SP[i0][1], SP[i0][2]], [SP[i1][0] + sd * 0.66, SP[i1][1], SP[i1][2]], 4, 0.14, [0, 1, 0], VIO, 0.05));
});
cloud(root, [SP[3][0] + 0.2, SP[3][1] - 0.3, SP[3][2]], 1.05, 0.3); // thunderheads wrapped round the coils
cloud(root, [SP[8][0], SP[8][1] - 0.35, SP[8][2]], 1.15, 1.2);
// mane of cloud + spikes at the neck
cloud(root, [0, 5.55, -1.95], 0.85, 2.0);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) spike(root, [sd * 0.6, 5.5 - k * 0.25, -1.9 + k * 0.3], [sd * 0.8, 0.5, 0.6], 0.9 - k * 0.15, 0.16, GRA2, 4);
});

// ---- TAIL: the rear coil, up and over, ending in a forked tail-blade
const tail = joint('Tail', SP[SP.length - 1], { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.2 });
const TP = curvePts([SP[SP.length - 1], [-0.6, 4.5, 3.95], [0.6, 4.6, 4.75], [1.25, 3.85, 5.55], [0.9, 2.95, 6.3]], 9);
serpent(tail, TP, 0.58, 0.18, true);
[[2, 4], [5, 7]].forEach(([i0, i1]) => [-1, 1].forEach((sd) => zig(tail, [TP[i0][0] + sd * 0.45, TP[i0][1], TP[i0][2]], [TP[i1][0] + sd * 0.38, TP[i1][1], TP[i1][2]], 3, 0.1, [0, 1, 0], VIO, 0.04)));
const TT = TP[TP.length - 1];
cloud(tail, [TP[4][0], TP[4][1] - 0.2, TP[4][2]], 0.75, 0.6);
[-1, 1].forEach((sd) => {
  spike(tail, TT, [sd * 0.6, -0.4, 0.8], 1.1, 0.22, GRA2, 4);
  spike(tail, [TT[0], TT[1], TT[2]], [sd * 0.6, -0.4, 0.8], 0.75, 0.07, VIO, 4);
});
spike(tail, TT, [0, 0.4, 1], 0.8, 0.16, GRA2, 4);

// ---- LEGS: four short legs tucked under the coils, three hooked claws each
const legAt = [['LegFN', -1, SP[1]], ['LegFP', 1, SP[1]], ['LegBN', -1, SP[6]], ['LegBP', 1, SP[6]]];
legAt.forEach(([name, sd, p]) => {
  const hip = [p[0] + sd * 0.55, p[1] - 0.3, p[2]];
  const L = joint(name, hip, { type: 'leg', phase: sd });
  const knee = [hip[0] + sd * 0.45, hip[1] - 0.6, hip[2] - 0.3], foot = [hip[0] + sd * 0.5, hip[1] - 1.05, hip[2] - 0.05];
  put(L, blob(0.38, 0.4, 0.4, 1), GRA3, hip);
  limb(L, hip, knee, 0.27, 0.2, GRA, 6);
  limb(L, knee, foot, 0.2, 0.16, GRA, 6);
  spike(L, knee, [sd * 0.5, 0.2, 0.8], 0.4, 0.09, GRA2, 4); // elbow spur
  put(L, blob(0.24, 0.17, 0.3, 1), GRA2, foot);
  [-0.5, 0, 0.5].forEach((a) => chain(L, [foot, [foot[0] + Math.sin(a) * 0.25, foot[1] - 0.05, foot[2] - 0.3], [foot[0] + Math.sin(a) * 0.3, foot[1] - 0.28, foot[2] - 0.42]], 0.07, 0.025, CLAW, 4));
});

// ---- HEAD: long dragon skull, forked antlers, slit eyes, snarling jaw, lightning whiskers
const head = joint('Head', [0, 5.3, -2.3], { type: 'move', axis: [1, 0, 1], amp: 0.08, speed: 1.0 });
put(head, blob(0.78, 0.66, 0.9, 2), GRA3, [0, 5.75, -2.95]); // skull
put(head, blob(0.52, 0.4, 0.95, 1), GRA, [0, 5.48, -3.95]); // long snout
put(head, blob(0.48, 0.32, 0.36, 1), GRA3, [0, 5.55, -4.78]); // nose bulb
put(head, blob(0.45, 0.16, 0.85, 1), GRA2, [0, 4.85, -3.8], [-0.3, 0, 0]); // dropped jaw
put(head, box(0.62, 0.14, 1.05), VIO, [0, 5.08, -3.75], [-0.2, 0, 0]); // crackling light in the open mouth
put(head, blob(0.35, 0.24, 0.3, 1), WHT, [0, 5.15, -3.15]); // white-hot throat
put(head, box(0.5, 0.12, 1.1), GRA2, [0, 6.1, -3.6], [-0.25, 0, 0]); // brow ridge plate
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    spike(head, [sd * (0.42 - k * 0.05), 5.2, -3.45 - k * 0.32], [0, -1, -0.1], k === 0 ? 0.45 : 0.28, k === 0 ? 0.08 : 0.06, TOOTH, 4);
    spike(head, [sd * (0.36 - k * 0.05), 4.95 - k * 0.1, -3.5 - k * 0.3], [0, 1, 0], 0.22, 0.05, TOOTH, 4);
  }
  put(head, box(0.15, 0.07, 0.1), VIO2, [sd * 0.2, 5.62, -5.12], [0, 0, -sd * 0.45]); // nostrils
  styledEye('slit', head, [sd * 0.55, 5.95, -3.45], [sd * 0.7, 0.12, -0.7], 0.28, 0x9a6bff, GRA2);
  // LIGHTNING WHISKERS: long zig-zag barbels from the snout sweeping back
  zig(head, [sd * 0.42, 5.4, -4.6], [sd * 1.55, 5.0, -3.4], 4, 0.17, [0, 1, 0], VIO, 0.09);
  zig(head, [sd * 1.55, 5.0, -3.4], [sd * 2.15, 4.2, -2.3], 3, 0.17, [0, 1, 0], VIO2, 0.07);
  // cheek frills of jagged spikes
  for (let k = 0; k < 3; k++) spike(head, [sd * 0.7, 5.6 - k * 0.2, -2.6 + k * 0.15], [sd, -0.2 - k * 0.2, 0.6], 0.75 - k * 0.12, 0.13, GRA2, 4);
  // forked black antlers with glowing tines
  const ap = curvePts([[sd * 0.4, 6.25, -2.75], [sd * 0.75, 6.95, -2.35], [sd * 0.95, 7.55, -1.75], [sd * 0.9, 8.05, -1.05]], 6);
  chain(head, ap, 0.17, 0.07, ANT, 5);
  [[2, [sd * 0.6, 0.8, -0.6], 0.6], [4, [sd * 0.8, 0.7, 0.2], 0.55], [3, [-sd * 0.2, 1, -0.3], 0.45]].forEach(([i, d, l]) => {
    spike(head, ap[i], d, l, 0.07, ANT, 4);
  });
  spike(head, ap[ap.length - 1], [sd * 0.1, 0.6, 1], 0.4, 0.06, VIO, 4);
});
const antTip = [0.9, 8.4, -0.75];

// ---- THE THUNDER PEARL: a black storm orb in a cage of crackling rings, spinning in front of it
const PC = [0, 3.35, -4.15];
const pearl = joint('Pearl', PC, { type: 'move', axis: [0.25, 1, 0], amp: 0, speed: 0, spin: 2.0 });
put(pearl, ball(0.55, 2), DARK, PC);
put(pearl, ball(0.3, 1), VIO, PC);
put(pearl, new T.TorusGeometry(0.78, 0.05, 4, 18), VIO2, PC, [Math.PI / 2, 0, 0.4]);
put(pearl, new T.TorusGeometry(0.85, 0.05, 4, 18), VIO, PC, [0.6, 0.9, 0]);
put(pearl, new T.TorusGeometry(0.72, 0.045, 4, 18), WHT, PC, [-0.7, -0.6, 0]);
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2;
  zig(pearl, [PC[0] + Math.cos(a) * 0.5, PC[1] + 0.15, PC[2] + Math.sin(a) * 0.5], [PC[0] + Math.cos(a) * 1.05, PC[1] - 0.25, PC[2] + Math.sin(a) * 1.05], 3, 0.1, [0, 1, 0], VIO, 0.04);
}

// (lift the whole serpent so its lowest claw floats >= 1.2 off the floor)
const LIFT = 0.2;
root.children.forEach((o) => { if (!o.userData.joint) o.position.y += LIFT; });
parts.forEach((pt) => { pt.g.position.y += LIFT; pt.g.userData.joint = [pt.g.userData.joint[0], pt.g.userData.joint[1] + LIFT, pt.g.userData.joint[2]]; });
const up = (p) => [p[0], p[1] + LIFT, p[2]];

// ---- VFX
fx('Pearl', up(PC), 'lightning', { rate: 14, color: 0xb894ff, color2: 0xffffff, light: 6 });
fx('Head', up(antTip), 'sparks', { rate: 8, color: 0x9a6bff, color2: 0xf4eeff });
fx('body', up(SP[6]), 'smoke', { onPart: true, rate: 6, color: 0x34333c, color2: 0x15141a });
fx('body', up([0, 3.6, 0.6]), 'aura', { onPart: true, rate: 4, color: 0x7a4aff, color2: 0x14082a });

// ---- ITS OWN TRICKS
act('Storm Coil', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 2, t0: 0, t1: 2.4 },
  { p: 'Pearl', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Thunder Roar', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.09, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Pearl', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'Pearl', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 5, t0: 0.3, t1: 2.0 },
]);
act('Lightning Lunge', 1.8, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.65, t1: 1.25 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.65, t1: 1.3 },
  { p: 'body', k: 'lift', a: -0.5, c: 'bump', t0: 0.65, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.25, t1: 1.8 },
]);
act('Sky Serpent Whip', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 1.0, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 3, t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'wave', f: 1.5, t0: 0, t1: 2.0 },
]);
// ==== MODEL END
