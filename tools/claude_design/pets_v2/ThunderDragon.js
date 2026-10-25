// META {"name":"Thunder Dragon","rarity":"Mythic","egg":"Thunderstorm","anim":"Dragon","accent":"#9a6bff","bg":"#0a0910","cam":[10,7,-12.5],"look":[0,4.2,0.8]}
// ==== MODEL START
// THUNDER DRAGON v3 (MYTHIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A STORM-CLOUD SERPENT with no wings: a long
// graphite sky-serpent of stepped blocks coiling through the air in an S (floating), a violet belly-plate stripe
// under it, wrapped in block THUNDERHEADS, a crest of jagged slope fin-spines with violet-hot tips down its whole
// length and violet LIGHTNING zigzags crawling along its flanks. A long layered dragon skull (skull, darker brow plate,
// stepped snout, nose block) with forked black block ANTLERS with glowing tips, narrow violet slit eyes under heavy
// brows, a snarling dropped jaw full of slope teeth around a white-hot crackling throat, jagged cheek frills, and long
// zigzag LIGHTNING WHISKERS. Four short clawed legs tucked under it, a forked tail-blade, and in front of it its
// THUNDER PEARL: a black storm orb caged in crackling rings of blocks, spinning.
const GRA = S(0x2c2a36), GRA2 = S(0x1b1a22), GRA3 = S(0x3b3747), BELLY = S(0x6a45a6), BELLY2 = S(0x4c3080);
const CLOUD = S(0x6a6878), CLOUD2 = S(0x4e4c5c), ANT = S(0x18161d), TOOTH = S(0xd9d4e6), CLAW = S(0x0f0e13);
const DARK = P(0x060509), VIO = G(0x9a6bff), VIO2 = G(0xd6c2ff), WHT = G(0xf4eeff);
// a block stretched from a to b (w wide in X, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
// a glowing zigzag from a to b (n kinks, sideways wobble w along side)
const zag = (parent, a, b, n, w, side, mat, t) => {
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = i === n ? 0 : (i % 2 ? 1 : -1) * w;
    const p = [a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k];
    seg(parent, prev, p, t, t, mat);
    prev = p;
  }
};
// a thunderhead: a dark core block with puffs of blocks round it
const cloud = (parent, c, s, k0) => {
  put(parent, box(1.5 * s, 0.9 * s, 1.4 * s), CLOUD2, c);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + k0;
    put(parent, box(0.85 * s, 0.7 * s, 0.85 * s), k % 2 ? CLOUD : CLOUD2, [c[0] + Math.cos(a) * 0.75 * s, c[1] + ((k % 3) - 1) * 0.18 * s, c[2] + Math.sin(a) * 0.7 * s]);
  }
};
// a block from a to b that stays UPRIGHT (yaw then pitch, no twist): w wide, h tall - for serpent bodies
const segY = (parent, a, b, w, h, mat, dy) => {
  const dx = b[0] - a[0], dyy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dyy, dz);
  const m = put(parent, box(w, h, len + Math.min(w, h) * 0.4), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (dy || 0), (a[2] + b[2]) / 2]);
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(dyy / len), Math.atan2(dx, dz), 0);
  return m;
};
// a serpent body through points: upright stepped blocks, a violet belly stripe, a darker back strip, slope spines with
// glowing tips, lightning on the flanks
const serpent = (parent, pts, r0, r1) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const r = r0 + (r1 - r0) * (i / (pts.length - 1));
    const q = pts[i], p = pts[i + 1];
    segY(parent, q, p, r * 2, r * 1.9, i % 2 ? GRA : GRA3);
    segY(parent, q, p, r * 1.4, r * 0.4, i % 2 ? BELLY : BELLY2, -r * 0.9); // belly stripe
    segY(parent, q, p, r * 1.2, r * 0.3, GRA2, r * 0.95); // darker back strip
    const dir = V(p[0] - q[0], 0, p[2] - q[2]).normalize();
    const ang = Math.atan2(dir.x, dir.z);
    const l = 0.45 + r * 0.9, m = [(q[0] + p[0]) / 2, (q[1] + p[1]) / 2, (q[2] + p[2]) / 2];
    put(parent, slope(r * 0.45, l, r * 1.1), GRA2, [m[0], m[1] + r + l * 0.4, m[2]], [Math.PI / 2 - 0.35, ang, 0]).rotation.order = 'YXZ';
    put(parent, box(r * 0.3, l * 0.3, r * 0.3), VIO, [m[0] + dir.x * 0.12, m[1] + r + l * 0.85, m[2] + dir.z * 0.12], [0, ang, 0]);
    const side = [dir.z, 0, -dir.x];
    if (i % 2 === 0) [-1, 1].forEach((sd) => zag(parent, [q[0] + side[0] * sd * r * 1.04, q[1] + 0.05, q[2] + side[2] * sd * r * 1.04], [p[0] + side[0] * sd * r * 1.04, p[1] + 0.05, p[2] + side[2] * sd * r * 1.04], 3, 0.15, [0, 1, 0], VIO, 0.09));
  }
};
// ---- BODY: the front coil (the rear coil is the Tail joint)
const SP = [[0, 5.35, -2.1], [0.8, 5.0, -1.5], [1.35, 4.3, -0.6], [1.4, 3.45, 0.3], [0.8, 2.85, 1.1], [-0.3, 2.7, 1.6], [-1.2, 3.0, 2.3], [-1.4, 3.9, 3.1]];
serpent(root, SP, 0.85, 0.6);
cloud(root, [1.5, 3.2, 0.3], 1.0, 0.3); // thunderheads wrapped round the coils
cloud(root, [-0.6, 2.4, 1.85], 1.1, 1.2);
// a mane of cloud + jagged spikes at the neck
cloud(root, [0, 5.75, -1.85], 0.8, 2.0);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 3; k++) put(root, slope(0.3, 0.3, 0.9 - k * 0.15), GRA2, [sd * (0.95 + k * 0.05), 5.5 - k * 0.25, -1.75 + k * 0.3], [0.4, -sd * Math.PI / 2 - sd * 0.6, 0]);
});
// ---- TAIL: the rear coil, up and over, ending in a forked tail-blade
const TJ = SP[SP.length - 1];
const tail = joint('Tail', TJ, { type: 'move', axis: [0, 1, 0], amp: 0.2, speed: 1.2 });
const TP = [TJ, [-0.7, 4.6, 3.9], [0.5, 4.75, 4.7], [1.2, 4.1, 5.5], [1.0, 3.2, 6.2]];
serpent(tail, TP, 0.6, 0.22);
cloud(tail, [0.6, 4.45, 4.75], 0.7, 0.6);
const TT = TP[TP.length - 1];
put(tail, box(0.45, 0.45, 0.45), GRA, TT);
[-1, 1].forEach((sd) => {
  seg(tail, TT, [TT[0] + sd * 0.6, TT[1] - 0.45, TT[2] + 0.8], 0.36, 0.2, GRA2);
  put(tail, slope(0.2, 0.12, 0.6), VIO, [TT[0] + sd * 0.85, TT[1] - 0.62, TT[2] + 1.15], [0, Math.PI + sd * 0.6, 0]);
});
seg(tail, TT, [TT[0], TT[1] + 0.35, TT[2] + 0.8], 0.25, 0.25, GRA2);
// ---- LEGS: four short legs tucked under the coils, a shoulder block proud of the body, three hooked claws each
[['LegFN', -1, SP[1]], ['LegFP', 1, SP[1]], ['LegBN', -1, SP[5]], ['LegBP', 1, SP[5]]].forEach(([name, sd, p]) => {
  const hip = [p[0] + sd * 0.95, p[1] - 0.2, p[2]];
  const L = joint(name, [hip[0], hip[1] + 0.25, hip[2]], { type: 'leg', phase: sd });
  const knee = [hip[0] + sd * 0.4, hip[1] - 0.6, hip[2] - 0.3], foot = [hip[0] + sd * 0.45, hip[1] - 1.05, hip[2] - 0.1];
  put(L, box(0.5, 0.5, 0.65), GRA3, hip); // shoulder block
  seg(L, hip, knee, 0.4, 0.4, GRA);
  seg(L, knee, foot, 0.32, 0.32, GRA);
  put(L, slope(0.14, 0.14, 0.4), GRA2, [knee[0], knee[1], knee[2] + 0.35]); // elbow spur
  put(L, box(0.45, 0.25, 0.55), GRA2, foot);
  [-0.15, 0, 0.15].forEach((dx) => put(L, slope(0.1, 0.14, 0.32), CLAW, [foot[0] + dx, foot[1] - 0.12, foot[2] - 0.4], [-0.6, 0, 0]));
});
// ---- HEAD: long layered dragon skull, forked antlers, slit eyes, snarling jaw, lightning whiskers
const head = joint('Head', [0, 5.3, -2.3], { type: 'move', axis: [1, 0, 1], amp: 0.08, speed: 1.0 });
put(head, box(1.45, 1.2, 1.5), GRA3, [0, 5.8, -2.95]); // skull
put(head, box(1.3, 0.22, 1.3), GRA2, [0, 6.45, -3.0]); // darker cap
put(head, box(1.0, 0.7, 1.3), GRA, [0, 5.55, -4.05]); // long snout
put(head, box(1.02, 0.14, 1.2), GRA2, [0, 5.95, -4.05]);
put(head, box(0.9, 0.55, 0.5), GRA3, [0, 5.55, -4.9]); // nose block
put(head, box(0.85, 0.3, 1.6), GRA2, [0, 4.85, -3.85], [-0.3, 0, 0]); // dropped jaw
put(head, box(0.7, 0.16, 1.3), VIO, [0, 5.08, -3.8], [-0.2, 0, 0]); // crackling light in the open mouth
put(head, box(0.6, 0.4, 0.4), WHT, [0, 5.2, -3.2]); // white-hot throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    put(head, slope(0.1, 0.1, k === 0 ? 0.45 : 0.28), TOOTH, [sd * (0.4 - k * 0.04), 5.08, -3.5 - k * 0.32], [-Math.PI / 2, 0, 0]);
    put(head, slope(0.08, 0.08, 0.22), TOOTH, [sd * (0.32 - k * 0.04), 5.0 - k * 0.12, -3.5 - k * 0.3], [Math.PI / 2, 0, 0]);
  }
  put(head, box(0.15, 0.08, 0.06), VIO2, [sd * 0.22, 5.65, -5.17], [0, 0, -sd * 0.45]); // nostrils
  // narrow slit eyes under a heavy angled brow (on the sides of the skull, looking forward)
  put(head, box(0.06, 0.26, 0.6), DARK, [sd * 0.74, 5.95, -3.35]);
  put(head, box(0.06, 0.12, 0.5), VIO, [sd * 0.77, 5.94, -3.37], [-sd * 0.25, 0, 0]);
  put(head, box(0.05, 0.06, 0.2), WHT, [sd * 0.8, 5.94, -3.4]);
  put(head, box(0.3, 0.2, 0.9), GRA2, [sd * 0.68, 6.2, -3.35], [sd * 0.3, 0, -sd * 0.3]);
  // LIGHTNING WHISKERS: long zigzag barbels from the snout sweeping back
  zag(head, [sd * 0.5, 5.4, -4.6], [sd * 1.55, 5.0, -3.4], 4, 0.17, [0, 1, 0], VIO, 0.12);
  zag(head, [sd * 1.55, 5.0, -3.4], [sd * 2.15, 4.2, -2.3], 3, 0.17, [0, 1, 0], VIO2, 0.1);
  // cheek frills of jagged slope spikes
  for (let k = 0; k < 3; k++) put(head, slope(0.12, 0.3, 0.75 - k * 0.12), GRA2, [sd * (0.95 + k * 0.05), 5.6 - k * 0.25, -2.4 + k * 0.15], [0, -sd * Math.PI / 2 + sd * 0.5, 0]);
  // forked black block antlers with glowing tines
  const ap = [[sd * 0.45, 6.4, -2.75], [sd * 0.75, 6.95, -2.35], [sd * 0.95, 7.55, -1.75], [sd * 0.9, 8.05, -1.05]];
  for (let i = 0; i < 3; i++) seg(head, ap[i], ap[i + 1], 0.32 - i * 0.06, 0.32 - i * 0.06, ANT);
  [[1, [sd * 0.5, 0.6, -0.5]], [2, [sd * 0.6, 0.5, 0.2]], [2, [-sd * 0.2, 0.7, -0.3]]].forEach(([i, d]) => seg(head, ap[i], [ap[i][0] + d[0], ap[i][1] + d[1], ap[i][2] + d[2]], 0.14, 0.14, ANT));
  seg(head, ap[3], [ap[3][0] + sd * 0.05, ap[3][1] + 0.25, ap[3][2] + 0.35], 0.14, 0.14, VIO);
});
const antTip = [0.95, 8.35, -0.7];
// ---- THE THUNDER PEARL: a black storm orb in cages of crackling block rings, spinning in front of it
const PC = [0, 3.55, -4.15];
const pearl = joint('Pearl', PC, { type: 'move', axis: [0.25, 1, 0], amp: 0, speed: 0, spin: 2.0 });
put(pearl, box(0.9, 0.9, 0.9), DARK, PC);
put(pearl, box(0.9, 0.9, 0.9), DARK, PC, [Math.PI / 4, Math.PI / 4, 0]);
put(pearl, box(0.5, 0.5, 0.5), VIO, PC, [0, Math.PI / 4, Math.PI / 4]);
[[0, 0, 0], [Math.PI / 2, 0.4, 0], [0.6, 0, 1.0]].forEach((rr, ri) => {
  const e = new T.Euler(rr[0], rr[1], rr[2]);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    const v = V(Math.cos(a) * (0.8 + ri * 0.06), 0, Math.sin(a) * (0.8 + ri * 0.06)).applyEuler(e);
    put(pearl, box(0.13, 0.13, 0.13), ri === 2 ? WHT : ri ? VIO2 : VIO, [PC[0] + v.x, PC[1] + v.y, PC[2] + v.z], [k, ri, 0]);
  }
});
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2 + 0.4;
  zag(pearl, [PC[0] + Math.cos(a) * 0.55, PC[1] + 0.15, PC[2] + Math.sin(a) * 0.55], [PC[0] + Math.cos(a) * 1.15, PC[1] - 0.25, PC[2] + Math.sin(a) * 1.15], 3, 0.1, [0, 1, 0], VIO, 0.07);
}
// ---- VFX
fx('Pearl', PC, 'lightning', { rate: 14, color: 0xb894ff, color2: 0xffffff, light: 6 });
fx('Head', antTip, 'sparks', { rate: 8, color: 0x9a6bff, color2: 0xf4eeff });
fx('body', SP[5], 'smoke', { onPart: true, rate: 6, color: 0x34333c, color2: 0x15141a });
fx('body', [0, 3.8, 0.6], 'aura', { onPart: true, rate: 4, color: 0x7a4aff, color2: 0x14082a });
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
