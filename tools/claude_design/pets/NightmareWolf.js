// META {"name":"Nightmare Wolf","rarity":"Secret","egg":"Shadow","anim":"Wolf","accent":"#ff1a2a","bg":"#0c0507","cam":[0,5.0,22],"look":[0,3.9,0]}
// ==== MODEL START
// NIGHTMARE WOLF (SECRET): the wolf from the bad dream. A tall, gaunt, starved wolf of ragged black fur that
// bristles into jagged shards, its spine and ribs pushing out through the hide as bone. A bleached WOLF-SKULL
// face with SIX burning blood-red eyes and a jaw gaping wide on long fangs over a glowing red throat that drips.
// Torn ears, a bristling MANE of bone spikes over its shoulders that rattles, more red eyes OPENING along its
// flanks between the ribs, broken shackles on its legs. A huge ragged tail burns at the tip, and behind it a
// BLOOD MOON - a thorn-ringed crescent - turns slowly in the dark.
const FUR = S(0x161016), FUR2 = S(0x0d090d), FUR3 = S(0x281a22), FUR4 = S(0x3a2028), BONE = S(0xd6ccba), BONE2 = S(0xa2967f);
const IRON = S(0x2e2a2e), CLAW = S(0x0a0708), DARK = P(0x050203), BLOODS = S(0x5a0a12);
const BLOOD = G(0xff1a2a), EMBER = G(0xff6a3a), PALE = G(0xffd0c0), BLOOD2 = G(0xb0000e);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
// ragged fur: a flat jagged shard lying back along the body
const shardFur = (parent, p, dir, len, wid, mat) => {
  const m = spike(parent, p, dir, len, wid, mat, 4);
  m.scale.set(1, 1, 0.45);
  return m;
};
// cover an ellipsoid in ragged fur shards streaming toward 'flow'
const furCoat = (parent, c, r, n, flow, len, skip) => {
  sphereDirs(n).forEach((d, i) => {
    if (skip && skip(d)) return;
    const s = surf(c, r, d, -0.08);
    const dir = [s.n[0] * 0.55 + flow[0], s.n[1] * 0.55 + flow[1], s.n[2] * 0.55 + flow[2]];
    shardFur(parent, s.p, dir, len * (0.8 + (i % 3) * 0.15), 0.2, i % 3 === 0 ? FUR3 : i % 3 === 1 ? FUR : FUR2);
  });
};

// ================= BODY: deep chest, starved waist, high hips =================
const CH = [0, 3.65, -0.95], CHR = [1.05, 1.25, 1.1];
const WA = [0, 3.55, 0.4], WAR = [0.72, 0.8, 1.05];
const HP = [0, 3.6, 1.5], HPR = [0.85, 0.92, 0.85];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), FUR, CH);
put(root, blob(WAR[0], WAR[1], WAR[2], 1), FUR3, WA);
put(root, blob(HPR[0], HPR[1], HPR[2], 1), FUR, HP);
furCoat(root, CH, CHR, 26, [0, -0.1, 0.9], 0.85, (d) => d[2] < -0.75);
furCoat(root, HP, HPR, 16, [0, 0.1, 0.9], 0.7, (d) => d[2] > 0.6);
// bone RIBS pushing out of the starved waist, glowing eyes opening between them
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const z = 0.0 + k * 0.32;
    const rib = curvePts([[sd * 0.12, 4.33, z - 0.05], [sd * 0.62, 4.15, z + 0.02], [sd * 0.82, 3.6, z + 0.08], [sd * 0.62, 3.0, z + 0.12]], 4);
    chain(root, rib, 0.07, 0.05, BONE, 4);
  }
  [[0.16, 3.65, 0.3], [0.48, 3.4, 0.0]].forEach(([z, y, k2], i) => {
    const e = surf(WA, WAR, [sd, (y - WA[1]) / WAR[1], (z - WA[2]) / WAR[2]], 0.04);
    styledEye('slit', root, e.p, e.n, 0.15 - i * 0.02, 0xff1a2a, FUR2);
  });
  // a third flank eye on the chest side
  const e3 = surf(CH, CHR, [sd, -0.05, 0.25], 0.03);
  styledEye('slit', root, e3.p, e3.n, 0.17, 0xff1a2a, FUR2);
});
// THE SPINE: vertebrae breaking out of the back, a bone spike on each
const spine = curvePts([[0, 4.75, -1.25], [0, 4.55, -0.2], [0, 4.4, 0.8], [0, 4.45, 1.6], [0, 4.1, 2.3]], 7);
spine.forEach((p, i) => {
  put(root, blob(0.22, 0.16, 0.2, 0), BONE2, p);
  spike(root, [p[0], p[1] + 0.08, p[2]], [0, 1, 0.45], 0.5 - Math.abs(i - 3) * 0.04, 0.11, BONE, 4);
  if (i % 2) put(root, ball(0.07, 0), BLOOD, [p[0], p[1] - 0.05, p[2] - 0.16]);
});

// ================= MANE: a bristling crest of bone spikes + black shards over the shoulders (rattles) =================
const mane = joint('Mane', [0, 4.6, -1.0], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.2 });
for (let r = 0; r < 2; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.42;
  const p = [Math.sin(a) * (0.75 + r * 0.25), 4.65 - r * 0.35 - Math.abs(k) * 0.1, -1.45 + r * 0.45 + Math.abs(k) * 0.08];
  const d = [Math.sin(a) * 0.9, 0.85, 0.75];
  if ((k + r) % 2) spike(mane, p, d, 1.15 - Math.abs(k) * 0.1 - r * 0.15, 0.13, BONE, 4);
  else shardFur(mane, p, d, 1.3 - Math.abs(k) * 0.1 - r * 0.15, 0.26, r ? FUR3 : FUR);
}
for (let k = -1; k <= 1; k++) put(mane, ball(0.08, 0), BLOOD, [k * 0.45, 4.95 - Math.abs(k) * 0.12, -1.2]);

// ================= HEAD: a bleached wolf skull with six burning eyes =================
limb(root, [0, 4.25, -1.6], [0, 4.2, -2.2], 0.72, 0.6, FUR, 8); // neck
furCoat(root, [0, 4.0, -1.95], [0.7, 0.75, 0.55], 12, [0, -0.3, 0.6], 0.7, (d) => d[2] < -0.5);
const head = joint('Head', [0, 4.25, -2.1], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.2 });
const HC = [0, 4.2, -2.65], HR = [0.78, 0.72, 0.78];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
const SK = [0, 4.25, -3.0], SKR = [0.66, 0.6, 0.55];
put(head, blob(SKR[0], SKR[1], SKR[2], 1), BONE, SK); // the skull
limb(head, [0, 4.15, -3.25], [0, 3.95, -4.45], 0.42, 0.22, BONE, 6); // long skull snout
put(head, box(0.32, 0.1, 0.95), BONE2, [0, 4.27, -3.85], [-0.17, 0, 0]); // snout ridge
put(head, blob(0.12, 0.07, 0.08, 1), DARK, [0, 4.05, -4.6]); // nasal hole
[-1, 1].forEach((sd) => {
  put(head, box(0.08, 0.18, 0.05), DARK, [sd * 0.12, 4.02, -4.5], [0, 0, sd * 0.3]);
  // cracks in the skull leaking red light
  limb(head, [sd * 0.15, 4.75, -3.0], [sd * 0.35, 4.55, -3.25], 0.03, 0.03, BLOOD, 3);
  // SIX EYES: three pairs of burning slits stacked up the skull
  [[0.42, 0.25, -0.85, 0.24], [0.62, 0.55, -0.55, 0.18], [0.26, 0.82, -0.45, 0.14]].forEach(([x, y, z, r]) => {
    const e = surf(SK, SKR, [sd * x, y, z], 0.0);
    styledEye('slit', head, e.p, [sd * x, y * 0.5, -0.9], r, 0xff1a2a, BONE2);
  });
  // upper fangs: long and many
  for (let k = 0; k < 5; k++) spike(head, [sd * (0.3 - k * 0.03), 3.85, -3.4 - k * 0.24], [0, -1, -0.08], k === 0 ? 0.75 : 0.32, k === 0 ? 0.1 : 0.06, BONE, 4);
  // cheekbones + tall torn ears
  put(head, box(0.14, 0.3, 0.6), BONE2, [sd * 0.65, 3.95, -3.0], [0, sd * 0.25, 0]);
  const ep = surf(HC, HR, [sd * 0.55, 0.85, 0.15], -0.08).p;
  shardFur(head, ep, [sd * 0.35, 1, 0.35], 1.25, 0.32, FUR);
  shardFur(head, [ep[0] + sd * 0.12, ep[1] + 0.35, ep[2] + 0.12], [sd * 0.6, 0.8, 0.5], 0.6, 0.14, FUR3); // the torn flap
  limb(head, [ep[0], ep[1] + 0.1, ep[2] - 0.1], [ep[0] + sd * 0.3, ep[1] + 0.95, ep[2] + 0.2], 0.04, 0.03, BLOOD2, 3);
  // ragged ruff on the cheeks
  for (let k = 0; k < 3; k++) shardFur(head, surf(HC, HR, [sd, -0.3 + k * 0.35, 0.1], -0.08).p, [sd, -0.3 + k * 0.2, 0.8], 0.8, 0.22, k % 2 ? FUR3 : FUR);
});
// ---- JAW: gaping wide, long fangs, a red throat that drips
const jaw = joint('Jaw', [0, 3.8, -2.6], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.6 });
limb(jaw, [0, 3.55, -2.9], [0, 2.95, -4.1], 0.36, 0.2, BONE, 6);
put(jaw, blob(0.45, 0.25, 0.5, 1), FUR3, [0, 3.45, -2.85]);
put(jaw, box(0.5, 0.1, 1.15), BLOOD, [0, 3.45, -3.45], [-0.5, 0, 0]);
put(jaw, blob(0.36, 0.3, 0.32, 1), EMBER, [0, 3.7, -2.95]);
put(jaw, ball(0.14, 1), PALE, [0, 3.75, -3.1]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) spike(jaw, [sd * (0.24 - k * 0.03), 3.4 - k * 0.15, -3.25 - k * 0.24], [0, 1, 0.15], k === 3 ? 0.5 : 0.24, k === 3 ? 0.08 : 0.05, BONE, 4);
});
put(jaw, blob(0.1, 0.32, 0.08, 1), BLOOD, [0, 2.6, -4.05]);
put(jaw, ball(0.1, 1), BLOOD2, [0, 2.25, -4.05]);

// ================= LEGS: long, gaunt, knobbly, broken shackles, long black claws =================
const paw = (L, x, z) => {
  put(L, blob(0.42, 0.26, 0.55, 1), FUR2, [x, 0.27, z]);
  [-1, 0, 1].forEach((c) => {
    put(L, blob(0.14, 0.15, 0.2, 1), FUR3, [x + c * 0.22, 0.18, z - 0.45]);
    spike(L, [x + c * 0.24, 0.18, z - 0.6], [c * 0.2, -0.45, -1], 0.5, 0.07, CLAW, 4);
  });
};
const shackle = (L, p, r) => {
  put(L, new T.CylinderGeometry(r, r, 0.28, 8), IRON, p);
  put(L, new T.TorusGeometry(r + 0.02, 0.04, 3, 10), BLOOD2, [p[0], p[1] + 0.15, p[2]], [Math.PI / 2, 0, 0]);
  [0, 1].forEach((k) => put(L, new T.TorusGeometry(0.1, 0.035, 3, 6), IRON, [p[0], p[1] - 0.25 - k * 0.2, p[2] + 0.05], [0, k * 1.57, 0])); // a broken chain end
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.8, 3.6, -1.0], { type: 'leg', phase: sd });
  put(F, blob(0.5, 0.85, 0.62, 1), FUR, [sd * 0.82, 3.25, -1.0]);
  shardFur(F, [sd * 1.15, 3.2, -0.95], [sd * 0.4, -0.6, 0.6], 0.8, 0.22, FUR3);
  limb(F, [sd * 0.85, 2.7, -0.95], [sd * 0.95, 1.6, -0.8], 0.36, 0.26, FUR3, 6);
  put(F, ball(0.27, 1), BONE2, [sd * 0.95, 1.6, -0.8]); // knobbly elbow bone
  limb(F, [sd * 0.95, 1.6, -0.8], [sd * 0.9, 0.35, -1.1], 0.24, 0.22, FUR, 6);
  shackle(F, [sd * 0.93, 1.0, -0.95], 0.3);
  paw(F, sd * 0.9, -1.2);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.7, 3.6, 1.55], { type: 'leg', phase: -sd });
  put(B, blob(0.55, 0.95, 0.75, 1), FUR, [sd * 0.75, 3.2, 1.55]);
  shardFur(B, [sd * 1.05, 3.0, 1.85], [sd * 0.3, -0.5, 1], 0.8, 0.22, FUR3);
  limb(B, [sd * 0.8, 2.6, 1.4], [sd * 0.9, 1.75, 1.05], 0.38, 0.26, FUR3, 6);
  put(B, ball(0.26, 1), BONE2, [sd * 0.9, 1.75, 1.05]);
  limb(B, [sd * 0.9, 1.75, 1.05], [sd * 0.88, 0.95, 1.95], 0.24, 0.2, FUR, 6);
  put(B, ball(0.22, 1), BONE2, [sd * 0.88, 0.95, 1.95]); // hock bone
  spike(B, [sd * 0.88, 1.0, 2.1], [0, 0.4, 1], 0.4, 0.08, BONE, 4);
  limb(B, [sd * 0.88, 0.95, 1.95], [sd * 0.86, 0.32, 1.6], 0.2, 0.2, FUR, 6);
  paw(B, sd * 0.86, 1.5);
});

// ================= TAIL: huge, ragged, burning at the tip =================
const tail = joint('Tail', [0, 4.0, 2.25], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
const tp = curvePts([[0, 4.0, 2.2], [0, 4.2, 3.0], [0, 3.8, 3.8], [0, 3.0, 4.35], [0, 2.4, 4.5]], 7);
chain(tail, tp, 0.4, 0.25, FUR, 6);
tp.forEach((p, i) => {
  if (i === 0) return;
  const r = 0.4 - 0.15 * (i / (tp.length - 1));
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + i * 0.6;
    const d = [Math.cos(a) * 0.8, Math.sin(a) * 0.6 - 0.2, 0.9];
    shardFur(tail, [p[0] + Math.cos(a) * r * 0.7, p[1] + Math.sin(a) * r * 0.7, p[2]], d, 0.7 + i * 0.03, 0.2, (k + i) % 3 === 0 ? FUR3 : FUR2);
  }
});
const TT = tp[tp.length - 1];
[[0, -1, 0.4], [0.5, -0.8, 0.4], [-0.5, -0.8, 0.4], [0, -0.7, 0.9]].forEach((d, i) => {
  spike(tail, TT, d, 0.95 - i * 0.12, 0.2, i % 2 ? EMBER : BLOOD, 4);
});
put(tail, ball(0.24, 1), PALE, TT);

// ================= THE BLOOD MOON: a thorn-ringed crescent turning slowly behind its shoulders =================
const MC = [0, 6.45, -0.35];
const moon = joint('Moon', MC, { type: 'move', axis: [0, 0.18, -1], amp: 0, speed: 0, spin: 0.5 });
const ring = new T.TorusGeometry(1.4, 0.09, 4, 24); ring.rotateX(-0.18);
put(moon, ring, BLOOD2, MC);
const ring2 = new T.TorusGeometry(1.55, 0.05, 4, 24); ring2.rotateX(-0.18);
put(moon, ring2, IRON, MC);
for (let k = 0; k < 12; k++) { // thorns round the ring
  const a = (k / 12) * Math.PI * 2;
  const d = V(Math.cos(a), Math.sin(a), 0).applyAxisAngle(V(1, 0, 0), -0.18);
  spike(moon, [MC[0] + d.x * 1.5, MC[1] + d.y * 1.5, MC[2] + d.z * 1.5], [d.x, d.y, d.z], k % 2 ? 0.35 : 0.6, 0.09, k % 2 ? BONE2 : IRON, 4);
}
// the crescent: a blood-red sickle moon, fat in the middle, needle-thin horns, a dark rim behind it
const MQ = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.18);
const cp = (th, r, z) => { const v = V(Math.cos(th) * r, Math.sin(th) * r, z || 0).applyQuaternion(MQ); return [MC[0] + v.x, MC[1] + v.y, MC[2] + v.z]; };
const N = 16;
for (let i = 0; i < N; i++) {
  const t0 = i / N, t1 = (i + 1) / N;
  const th0 = Math.PI * 0.4 + t0 * Math.PI * 1.2, th1 = Math.PI * 0.4 + t1 * Math.PI * 1.2;
  const w0 = 0.04 + 0.34 * Math.sin(Math.PI * t0), w1 = 0.04 + 0.34 * Math.sin(Math.PI * t1);
  limb(moon, cp(th0, 0.98 - w0 * 0.6), cp(th1, 0.98 - w1 * 0.6), w0, w1, BLOOD, 6);
  if (i) put(moon, ball(w0, 1), BLOOD, cp(th0, 0.98 - w0 * 0.6));
  limb(moon, cp(th0, 0.98 - w0 * 0.6, 0.12), cp(th1, 0.98 - w1 * 0.6, 0.12), w0 * 1.15, w1 * 1.15, BLOODS, 6);
}
[[1.0, 0.75], [1.15, 0.6], [0.9, 0.62]].forEach(([th, r]) => put(moon, ball(0.07, 0), PALE, cp(th * Math.PI, r, -0.3))); // blood drops sparkling on the crescent

// ================= VFX =================
fx('Jaw', [0, 2.2, -4.05], 'drip', { color: 0xff1a2a, color2: 0x6a0008, rate: 6, light: 5 });
fx('Moon', [MC[0] - 0.85, MC[1] - 0.2, MC[2]], 'embers', { color: 0xff1a2a, color2: 0xff8a6a, rate: 10, light: 6 });
fx('body', [0, 3.6, 0.3], 'aura', { color: 0xc0001a, color2: 0x200006, rate: 4, onPart: true });
fx('body', [0, 3.6, 0.3], 'smoke', { color: 0x1a1014, color2: 0x050203, rate: 6, onPart: true, size: [0.5, 1.4] });
fx('Mane', [0, 5.2, -1.0], 'souls', { color: 0xff3a3a, color2: 0x6a0010, rate: 7 });
fx('Tail', TT, 'flame', { color: 0xff1a2a, color2: 0xff8a4a, rate: 14, size: [0.45, 0.05], light: 4 });

// ================= ITS OWN TRICKS =================
act('Nightmare Howl', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.22, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.95, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'hold', t0: 0.3, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 7, t0: 0.6, t1: 2.3 },
  { p: 'Moon', k: 'rot', ax: [0, 0.18, -1], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0.2, t1: 2.4 },
]);
act('Blood Moon Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.5, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.8, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'Moon', k: 'lift', a: 1.6, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Moon', k: 'rot', ax: [0, 0.18, -1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.4, t1: 2.3 },
]);
act('Dream Lunge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.5, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.3, t1: 1.8 },
]);
act('Bristle', 2.2, [
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'wave', f: 6, t0: 0, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 8, t0: 0, t1: 2.1 },
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.2 },
]);
// ==== MODEL END
