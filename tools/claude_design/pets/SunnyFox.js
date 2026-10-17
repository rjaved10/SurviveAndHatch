// META {"name":"Sunny Fox","rarity":"Legendary","egg":"Meadow","anim":"Fox","accent":"#ffc22a","bg":"#24180c","cam":[0,4.0,17],"look":[0,3.0,0]}
// ==== MODEL START
// SUNNY FOX (LEGENDARY): a proud, lean solar fox. Deep orange coat with dark socks and a cream chest, a ruff of
// sunflower petals round its neck, a gold sun-ray crown fanned behind its tall ears with a glowing sunstone on the
// brow, a gold breastplate with a sun jewel, gold leg cuffs, sharp amber almond eyes and a stern fanged mouth.
// Its extra feature: THREE big bushy tails that sway on their own, each tip burning as a little sun.
const FUR = S(0xf0761c), FUR2 = S(0xc4520f), FUR3 = S(0xff9a3a), CRM = S(0xffdcaa), SOCK = S(0x4a220e);
const GOLD = S(0xffc23a), GOLD2 = S(0xd9951c), PET = S(0xffb81a), PET2 = S(0xff920a), SEED = S(0x5a3212);
const SUN = G(0xffd23a), SUN2 = G(0xff8a1a), CORE = G(0xfff2a8), DARK = P(0x140a06), FANG = P(0xfff4e0);
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
// a little sun: glowing core + flame tongues
const sunTip = (parent, at, dir, s) => {
  put(parent, ball(0.36 * s, 1), SUN, at);
  put(parent, ball(0.2 * s, 1), CORE, [at[0], at[1], at[2]]);
  spike(parent, at, dir, 0.75 * s, 0.26 * s, SUN2, 5);
  [[1, 0.3], [-1, 0.3], [0.5, -0.5], [-0.5, -0.5]].forEach(([a, b]) => spike(parent, at, [dir[0] + a * 0.6, dir[1] + b * 0.4, dir[2] + b * 0.3], 0.45 * s, 0.14 * s, SUN, 4));
};
// ---- BODY: a lean, deep-chested fox
const BC = [0, 2.45, 0.35], BR = [1.05, 1.0, 1.85];
put(root, blob(BR[0], BR[1], BR[2], 2), FUR, BC);
put(root, blob(1.0, 1.08, 0.95, 2), FUR, [0, 2.75, -1.05]); // deep chest
put(root, blob(0.8, 0.85, 0.6, 1), CRM, [0, 2.4, -1.65]); // cream chest fluff
put(root, blob(0.7, 0.4, 1.4, 1), CRM, [0, 1.75, 0.1]); // cream belly
// a gold sun-disc chain down the spine
[[-0.3, 3.42], [0.45, 3.43], [1.2, 3.33], [1.85, 3.1]].forEach(([z, y], i) => {
  put(root, new T.CylinderGeometry(0.24 - i * 0.02, 0.24 - i * 0.02, 0.08, 8), GOLD, [0, y, z], [0.12 * i, 0, 0]);
  put(root, ball(0.1, 1), SUN, [0, y + 0.06, z]);
});
// gold breastplate with a sun jewel + gold trim on the shoulders
put(root, blob(0.72, 0.62, 0.22, 1), GOLD2, [0, 2.6, -2.12], [0.15, 0, 0]);
put(root, blob(0.6, 0.5, 0.18, 1), GOLD, [0, 2.62, -2.2], [0.15, 0, 0]);
put(root, ball(0.24, 1), SUN, [0, 2.66, -2.38]);
put(root, ball(0.11, 1), CORE, [0, 2.7, -2.56]);
for (let k = 0; k < 8; k++) { // sun rays engraved round the jewel
  const a = (k / 8) * Math.PI * 2;
  put(root, box(0.06, 0.2, 0.05), SUN2, [Math.cos(a) * 0.38, 2.66 + Math.sin(a) * 0.36, -2.34], [0.15, 0, a - Math.PI / 2]);
}
[-1, 1].forEach((sd) => {
  put(root, blob(0.55, 0.45, 0.7, 1), GOLD2, [sd * 0.92, 3.05, -1.0], [0, 0, -sd * 0.5]); // pauldron
  put(root, blob(0.45, 0.12, 0.6, 1), GOLD, [sd * 1.12, 2.78, -1.0], [0, 0, -sd * 0.7]);
  put(root, ball(0.13, 1), SUN, [sd * 1.08, 3.25, -1.2]);
  spike(root, [sd * 1.0, 3.35, -0.85], [sd * 0.5, 1, 0.45], 0.5, 0.13, GOLD, 4);
});
// ---- SUNFLOWER RUFF round the neck: two rings of petals + a seed rim
const RC = [0, 3.25, -1.45];
for (let ring = 0; ring < 2; ring++) {
  const n = 13;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + ring * 0.24;
    if (Math.sin(a) < -0.55) continue; // (open under the chin)
    const c = Math.cos(a), s = Math.sin(a);
    const R = 1.12 + ring * 0.2;
    const b = [RC[0] + c * R, RC[1] + s * R * 0.9, RC[2] + 0.12 + ring * 0.12];
    const m = put(root, flat(0.24, 0.07, 0.5 - ring * 0.05, 1), ring ? PET2 : PET, [b[0] + c * 0.35, b[1] + s * 0.32, b[2] + 0.1]);
    m.quaternion.setFromUnitVectors(V(0, 0, 1), V(c, s * 0.9, 0.35).normalize());
  }
}
for (let k = 0; k < 11; k++) {
  const a = (k / 11) * Math.PI * 2;
  if (Math.sin(a) < -0.6) continue;
  put(root, ball(0.19, 1), SEED, [RC[0] + Math.cos(a) * 1.0, RC[1] + Math.sin(a) * 0.9, RC[2] + 0.05]);
}
// ---- LEGS: slim, dark socks, gold cuffs, black claws
[[-1.2, 'F'], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.62;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.0, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.5, 0.75, 0.7, 1), FUR, [x * 1.05, 2.0, z]);
    else put(L, blob(0.42, 0.62, 0.5, 1), FUR, [x * 1.05, 2.05, z]);
    limb(L, [x, 1.9, z], [x * 1.08, 1.0, z - 0.02], 0.36, 0.3, FUR, 7);
    limb(L, [x * 1.08, 1.05, z - 0.02], [x * 1.1, 0.28, z - 0.05], 0.3, 0.27, SOCK, 7);
    put(L, blob(0.36, 0.22, 0.46, 1), SOCK, [x * 1.1, 0.22, z - 0.15]);
    [-1, 0, 1].forEach((c) => spike(L, [x * 1.1 + c * 0.14, 0.12, z - 0.5], [c * 0.1, -0.3, -1], 0.2, 0.05, DARK, 4));
    const cf = new T.CylinderGeometry(0.36, 0.36, 0.2, 8);
    put(L, cf, GOLD, [x * 1.08, 1.05, z - 0.02]);
    put(L, ball(0.09, 1), SUN, [x * 1.08, 1.05, z - 0.38]);
  });
});
// ---- HEAD: sharp fox head, long snout, tall ears, sun-ray crown
const head = joint('Head', [0, 3.45, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
const HC = [0, 4.15, -2.25], HR = [0.95, 0.82, 0.88];
put(head, blob(HR[0], HR[1], HR[2], 2), FUR, HC);
put(head, blob(0.48, 0.36, 0.85, 1), FUR, [0, 3.88, -3.05]); // snout
put(head, blob(0.42, 0.22, 0.75, 1), CRM, [0, 3.6, -2.98]); // cream jaw
put(head, blob(0.18, 0.13, 0.13, 1), DARK, [0, 3.98, -3.86]); // nose
put(head, box(0.5, 0.05, 0.06), DARK, [0, 3.66, -3.62]); // stern closed mouth line
[-1, 1].forEach((sd) => {
  // cream cheek tufts sweeping back
  spike(head, [sd * 0.7, 3.85, -2.5], [sd * 1, -0.35, 0.55], 0.75, 0.26, CRM, 4);
  spike(head, [sd * 0.8, 4.05, -2.3], [sd * 1, -0.1, 0.6], 0.6, 0.2, FUR3, 4);
  // little fangs over the lip
  spike(head, [sd * 0.2, 3.68, -3.55], [0, -1, -0.1], 0.2, 0.05, FANG, 4);
  // dark muzzle line from eye to nose (fox mask)
  limb(head, [sd * 0.38, 4.12, -3.0], [sd * 0.18, 3.98, -3.7], 0.05, 0.04, FUR2, 4);
  const e = surf(HC, HR, [sd * 0.5, 0.18, -1], -0.06);
  styledEye('almond', head, e.p, [e.n[0] * 0.75, e.n[1], e.n[2]], 0.34, 0xffb01a, FUR2);
  // tall ears, dark tips, gold cuffs
  const eb = [sd * 0.55, 4.75, -2.05];
  const ed = V(sd * 0.35, 1, 0.12).normalize();
  spike(head, eb, [ed.x, ed.y, ed.z], 1.35, 0.42, FUR, 4);
  spike(head, [eb[0] - sd * 0.01, eb[1] + 0.08, eb[2] - 0.12], [ed.x, ed.y, ed.z], 1.0, 0.24, CRM, 4);
  spike(head, [eb[0] + ed.x * 0.92, eb[1] + ed.y * 0.92, eb[2] + ed.z * 0.92], [ed.x, ed.y, ed.z], 0.45, 0.17, SOCK, 4);
  const cuff = put(head, new T.TorusGeometry(0.33, 0.07, 4, 10), GOLD, [eb[0] + ed.x * 0.3, eb[1] + ed.y * 0.3, eb[2] + ed.z * 0.3]);
  cuff.quaternion.setFromUnitVectors(V(0, 0, 1), V(ed.x, ed.y, ed.z));
});
// SUN-RAY CROWN: a gold band over the brow, rays fanned out behind the ears, sunstone in front
const band = new T.TorusGeometry(0.82, 0.08, 4, 18, Math.PI);
put(head, band, GOLD2, [0, 4.55, -2.3], [0.25, 0, 0]);
put(head, blob(0.3, 0.32, 0.12, 1), GOLD, [0, 4.72, -3.0], [-0.3, 0, 0]);
put(head, new T.OctahedronGeometry(0.22, 0), SUN, [0, 4.75, -3.1]);
put(head, ball(0.09, 1), CORE, [0, 4.77, -3.28]);
const CRC = [0, 4.85, -1.75];
put(head, new T.TorusGeometry(1.05, 0.09, 4, 22, Math.PI), GOLD2, CRC, [0.35, 0, 0]);
for (let k = 0; k <= 8; k++) {
  const a = (k / 8) * Math.PI;
  const c = Math.cos(a), s = Math.sin(a);
  const b = [CRC[0] + c * 1.0, CRC[1] + s * 0.94, CRC[2] + s * 0.33];
  const len = k % 2 ? 0.6 : 0.95;
  spike(head, b, [c, s * 0.94, s * 0.33], len, k % 2 ? 0.12 : 0.17, GOLD, 4);
  if (k % 2 === 0) put(head, ball(0.1, 1), SUN, [b[0] + c * 0.08, b[1] + s * 0.08, b[2]]);
}
// ---- THREE SUN TAILS (each its own sway)
[[-1, 'TailN', 0.0], [0, 'Tail', 1.1], [1, 'TailP', 2.2]].forEach(([sd, nm, ph]) => {
  const T0 = [sd * 0.28, 2.85, 2.05];
  const tl = joint(nm, T0, { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.8, phase: ph });
  const pts = curvePts([T0, [sd * 0.95, 3.25, 2.85], [sd * 1.55, 4.25, 3.25], [sd * 1.65, 5.35, 2.95]].map((p, i) => (sd === 0 ? [0, p[1] + (i ? 0.25 : 0), p[2] + (i ? 0.25 : 0)] : p)), 16);
  pts.forEach((p, i) => {
    const t = i / (pts.length - 1);
    const r = 0.3 + 0.42 * Math.sin(Math.PI * Math.min(t * 1.05, 1));
    put(tl, blob(r, r, r * 1.1, 1), t > 0.78 ? CRM : t > 0.68 ? FUR3 : FUR, p);
  });
  const tp = pts[pts.length - 1], tq = pts[pts.length - 4];
  const d = [tp[0] - tq[0], tp[1] - tq[1], tp[2] - tq[2]];
  sunTip(tl, [tp[0] + d[0] * 0.5, tp[1] + d[1] * 0.5, tp[2] + d[2] * 0.5], d, sd === 0 ? 1.1 : 0.9);
  const ring = put(tl, new T.TorusGeometry(0.42, 0.07, 4, 10), GOLD, pts[3]);
  ring.scale.setScalar(1.25);
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(pts[4][0] - pts[2][0], pts[4][1] - pts[2][1], pts[4][2] - pts[2][2]).normalize());
});
// ---- VFX (gentle: Legendary)
fx('Tail', [0, 6.25, 3.25], 'embers', { rate: 10, color: 0xffb31a, color2: 0xfff2a8, light: 4 });
fx('Head', [0, 5.5, -1.7], 'glitter', { rate: 8, color: 0xffd23a, color2: 0xffffff });
// ---- ITS OWN TRICKS
act('Solar Flare', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'TailN', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'TailP', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0.1, t1: 2.1 },
]);
act('Triple Tail Blaze', 1.8, [
  { p: 'TailN', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'TailP', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 3, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0.3, t1: 1.6 },
]);
act('Sunbeam Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.55 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0.45, t1: 1.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.45, t1: 1.45 },
]);
act('Sunrise Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.75, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 7, t0: 0.6, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0.3, t1: 2.2 },
]);
// ==== MODEL END
