// META {"name":"Black Hole Jelly","rarity":"Cosmic","egg":"Cosmic","anim":"Kraken","accent":"#ff3ad0","bg":"#07051a","cam":[11,8,-15],"look":[0,3.8,0]}
// ==== MODEL START
// BLACK HOLE JELLY v3 (Cosmic) - BLOCK BUILT (BLOCK_GUIDE.md). An ELDRITCH VOID JELLYFISH: a pitch-dark violet bell
// stepped up from crossed blocks (round like a brick build), veined with glowing magenta + violet bars and specked
// with starlight, split at the front by a round VOID MAW: an octagon lip, a glowing ring, hooked teeth pointing into a
// black throat with a hot core, four big fangs. Nine narrow glowing slit eyes cluster round the maw under heavy brows.
// A barbed rim, glowing oral ribbons, six long barbed block tentacles ending in glowing hooks. A tilted accretion disc
// of glowing block rings tears round the bell, jagged debris + a burning comet orbit on another tilt, and a crown of
// void thorns spins overhead. It floats (lowest point above 1.2).
const BELL = S(0x24123f), BELL2 = S(0x170a2b), RIM = S(0x341a5a), TEN = S(0x2a1548), TEN2 = S(0x3a1d63), BARB = S(0x120818);
const TOOTH = S(0xd8c8e8), TOOTH2 = S(0xb8a0d0), VOID = P(0x030206);
const MAG = G(0xff3ad0), VIO = G(0x8a4bff), HOTC = G(0xffd0f4), WSTAR = G(0xfff1e0), EYEG = G(0xff5ae0);
const Q = Math.PI / 4;
const C = [0, 4.4, 0];
// a block rod from p along dir (len long, w thick)
const rod = (parent, p, dir, len, w, mat) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, box(w, len, w), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  return [p[0] + d.x * len, p[1] + d.y * len, p[2] + d.z * len];
};
// a block between two points
const seg = (parent, a, b, w, mat) => rod(parent, a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), w, mat);
// BELL: crossed-block layers stepping up into a dome, a dark underside, a rim
const LAY = [[3.85, 0.7, 3.9], [4.5, 0.6, 3.6], [5.05, 0.5, 3.0], [5.5, 0.4, 2.2], [5.82, 0.25, 1.3]];
LAY.forEach(([y, h, s], i) => {
  put(root, box(s, h, s * 0.75), i % 2 ? BELL : BELL2, [0, y, 0]);
  put(root, box(s * 0.75, h, s), BELL, [0, y, 0]);
});
put(root, box(4.1, 0.25, 3.1), RIM, [0, 3.55, 0]);
put(root, box(3.1, 0.25, 4.1), RIM, [0, 3.55, 0]);
put(root, box(3.4, 0.12, 3.4), BELL2, [0, 3.4, 0]);
// barbed rim: hooked spikes raking down and out, every other one glowing
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2 + 0.1;
  const r = 1.95 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)) * 1.0, 0.75);
  rod(root, [Math.cos(a) * Math.min(r, 2.15), 3.48, Math.sin(a) * Math.min(r, 2.15)], [Math.cos(a), -0.9, Math.sin(a)], k % 2 ? 0.55 : 0.4, 0.13, k % 2 ? BARB : MAG);
}
// glowing veins crawling down the sides + back (the front is the maw and eyes), starlight specks on top
LAY.slice(0, 4).forEach(([y, h, s], i) => {
  [-1, 1].forEach((sd) => {
    [-0.2, 0.25].forEach((zz, j) => put(root, box(0.06, h * 0.85, 0.08), (i + j) % 3 ? MAG : VIO, [sd * (s / 2 + 0.03), y, zz * s], [(i + j) % 2 ? 0.4 : -0.4, 0, 0]));
  });
  [-0.25, 0.1, 0.3].forEach((xx, j) => put(root, box(0.08, h * 0.85, 0.06), (i + j) % 2 ? MAG : VIO, [xx * s, y, s / 2 + 0.03], [0, 0, (i + j) % 2 ? 0.4 : -0.4]));
});
[[0.5, 5.96, 0.3], [-0.4, 5.96, -0.2], [0.9, 5.72, -0.6], [-0.95, 5.72, 0.5], [1.3, 5.32, 0.4], [-1.25, 5.32, -0.3], [0.2, 5.72, 0.95]].forEach(([x, y, z], i) => put(root, box(0.09, 0.05, 0.09), i % 3 ? WSTAR : MAG, [x, y, z]));
// ---- THE VOID MAW: an octagon lip, a glowing ring, teeth pointing into a black throat with a hot core
const MZ = -1.98, MY = 4.25;
[0, Q].forEach((r) => {
  put(root, box(1.55, 1.55, 0.2), RIM, [0, MY, MZ], [0, 0, r]);
  put(root, box(1.25, 1.25, 0.1), MAG, [0, MY, MZ - 0.08], [0, 0, r]);
  put(root, box(1.05, 1.05, 0.1), VOID, [0, MY, MZ - 0.12], [0, 0, r]);
});
put(root, box(0.5, 0.5, 0.06), VIO, [0, MY, MZ - 0.17], [0, 0, Q]);
put(root, box(0.3, 0.3, 0.06), HOTC, [0, MY, MZ - 0.2], [0, 0, Q]);
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  rod(root, [Math.cos(a) * 0.6, MY + Math.sin(a) * 0.6, MZ - 0.2], [-Math.cos(a + 0.35), -Math.sin(a + 0.35), -0.15], 0.3, 0.09, k % 2 ? TOOTH : TOOTH2);
}
[Math.PI / 2 - 0.4, Math.PI / 2 + 0.4, -Math.PI / 2 - 0.4, -Math.PI / 2 + 0.4].forEach((a) => rod(root, [Math.cos(a) * 0.72, MY + Math.sin(a) * 0.72, MZ - 0.22], [-Math.cos(a) * 0.25, -Math.sin(a), -0.3], 0.45, 0.12, TOOTH));
// ---- NINE EYES round the maw: dark socket, glowing slit, hot core, a heavy brow; inner ends low = a glare
const eyeSlit = (x, y, z, l) => {
  const sd = Math.sign(x), r = sd * 0.35;
  put(root, box(0.55 * l, 0.22 * l, 0.05), VOID, [x, y, z], [0, 0, r]);
  put(root, box(0.46 * l, 0.09 * l, 0.05), EYEG, [x, y, z - 0.025], [0, 0, r]);
  put(root, box(0.14 * l, 0.05 * l, 0.04), HOTC, [x - sd * 0.03, y, z - 0.045], [0, 0, r]);
  put(root, box(0.7 * l, 0.13 * l, 0.16), RIM, [x, y + 0.2 * l, z - 0.03], [0, 0, sd * 0.5]);
};
[[0, 5.08, -1.53, 0.9], [-0.55, 4.98, -1.53, 0.75], [0.55, 4.98, -1.53, 0.75], [-1.08, 4.5, -1.83, 0.75], [1.08, 4.5, -1.83, 0.75],
 [-1.18, 3.9, -1.98, 0.6], [1.18, 3.9, -1.98, 0.6], [-0.38, 5.48, -1.13, 0.5], [0.38, 5.48, -1.13, 0.5]].forEach(([x, y, z, l]) => eyeSlit(x, y, z, l));
// glowing oral ribbons hanging in the middle
[0, 2.09, 4.19].forEach((a, k) => {
  let p = [Math.cos(a) * 0.3, 3.35, Math.sin(a) * 0.3];
  for (let i = 0; i < 4; i++) {
    const n = [Math.cos(a) * (0.3 + Math.sin(i * 1.7 + k) * 0.22), 3.35 - (i + 1) * 0.38, Math.sin(a) * (0.3 + Math.sin(i * 1.7 + k) * 0.22)];
    seg(root, p, n, 0.16 - i * 0.025, k % 2 ? MAG : VIO);
    p = n;
  }
});
// ---- TENTACLES (six, each sways): long, dark, stepped blocks, barbed, ending in a glowing hook
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  const ca = Math.cos(a), sa = Math.sin(a);
  const tn = joint('Tentacle' + (k + 1), [ca * 1.2, 3.35, sa * 1.2], { type: 'move', axis: [-sa, 0, ca], amp: 0.14, speed: 1.6, phase: k * 1.1 });
  const pts = [[1.2, 3.35], [1.6, 2.95], [1.75, 2.2], [2.2, 1.65], [2.75, 1.55], [3.0, 1.95]].map(([r, y]) => [ca * r, y, sa * r]);
  for (let i = 0; i < pts.length - 1; i++) {
    const w = 0.5 - i * 0.07;
    seg(tn, pts[i], pts[i + 1], w, i % 2 ? TEN : TEN2);
    if (i) put(tn, box(w * 1.1, w * 1.1, w * 1.1), i % 2 ? TEN2 : TEN, pts[i], [0, -a, 0]);
    // a barb raking out + up on the outside, a glowing dot at its root
    const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, (pts[i][2] + pts[i + 1][2]) / 2];
    rod(tn, [m[0] + ca * w * 0.35, m[1], m[2] + sa * w * 0.35], [ca, 0.6, sa], 0.25 + w * 0.4, 0.09, BARB);
    put(tn, box(0.1, 0.1, 0.1), MAG, [m[0] + ca * w * 0.5, m[1] - 0.12, m[2] + sa * w * 0.5]);
  }
  const tp = pts[pts.length - 1];
  put(tn, box(0.26, 0.26, 0.26), MAG, tp, [Q, -a, Q]);
  rod(tn, tp, [ca * 0.4, 1, sa * 0.4], 0.42, 0.11, MAG);
  rod(tn, tp, [-ca, 0.2, -sa], 0.34, 0.09, HOTC);
}
// ---- ACCRETION DISC (spins round the bell, tilted low at the front so the maw stays clear)
const DAX = [0.2, 1, -0.32];
const disk = joint('Disk', C, { type: 'move', axis: DAX, amp: 0, speed: 0, spin: 1.6 });
const dg = new T.Group();
dg.quaternion.setFromUnitVectors(V(0, 1, 0), V(...DAX).normalize());
disk.add(dg);
[[2.75, 0.1, VIO], [3.0, 0.16, MAG], [3.25, 0.09, HOTC], [3.5, 0.07, VIO]].forEach(([r, t, mat]) => {
  const N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    put(dg, box((2 * Math.PI * r / N) * 1.06, t, t * 1.6), mat, [Math.cos(a) * r, 0, Math.sin(a) * r], [0, -a - Math.PI / 2, 0]);
  }
});
[0.3, 1.1, 1.9, 2.6, 3.4, 4.2, 4.9, 5.7].forEach((a, i) => {
  const s = 0.22 + (i % 3) * 0.07, r = 2.9 + (i % 3) * 0.3;
  put(dg, box(s, s, s), i % 2 ? BELL2 : WSTAR, [Math.cos(a) * r, 0.12, Math.sin(a) * r], [Q, i, Q]);
});
// ---- DEBRIS: jagged void shards + a burning comet on another tilt, turning the other way
const OAX = [-0.4, 1, -0.25];
const moons = joint('Moons', C, { type: 'move', axis: OAX, amp: 0, speed: 0, spin: -0.9 });
const og = new T.Group();
og.quaternion.setFromUnitVectors(V(0, 1, 0), V(...OAX).normalize());
moons.add(og);
[[0.4, 0.42], [2.5, 0.34]].forEach(([a, s], i) => {
  const p = [Math.cos(a) * 3.9, 0, Math.sin(a) * 3.9];
  put(og, box(s * 1.2, s * 2.2, s * 1.2), BELL2, p, [0.3, Q + i, 0.4]);
  put(og, box(s * 0.7, s * 2.5, s * 0.7), i ? VIO : MAG, p, [0.3, Q + i, 0.4]);
  [0, Math.PI / 2].forEach((r) => put(og, box(s * 2.6, 0.06, 0.06), i ? MAG : VIO, p, [0, a + r, 0]));
});
{
  const a = 4.4, p = [Math.cos(a) * 3.9, 0, Math.sin(a) * 3.9];
  put(og, box(0.36, 0.36, 0.36), HOTC, p, [Q, 0, Q]);
  const back = [Math.cos(a - 0.3) * 3.9, 0, Math.sin(a - 0.3) * 3.9];
  seg(og, p, back, 0.24, MAG);
  seg(og, back, [Math.cos(a - 0.5) * 3.9, 0, Math.sin(a - 0.5) * 3.9], 0.12, VIO);
}
// ---- CROWN OF VOID THORNS spinning over the bell
const HL = [0, 6.5, 0];
const halo = joint('Halo', HL, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.4 });
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  put(halo, box(0.44, 0.12, 0.12), MAG, [Math.cos(a) * 0.9, HL[1], Math.sin(a) * 0.9], [0, -a - Math.PI / 2, 0]);
}
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2;
  const p = [Math.cos(a) * 0.9, HL[1], Math.sin(a) * 0.9];
  rod(halo, p, [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], k % 3 === 0 ? 0.8 : 0.5, 0.13, k % 3 === 0 ? VIO : BELL2);
  rod(halo, p, [Math.cos(a), -0.15, Math.sin(a)], 0.3, 0.09, BELL2);
}
// ---- VFX
fx('body', C, 'aura', { onPart: true, color: 0x7a1aff, color2: 0x12002a, rate: 4 });
fx('body', C, 'souls', { onPart: true, color: 0xff3ad0, color2: 0x5a2aff, rate: 7 });
fx('Disk', C, 'stars', { onPart: true, color: 0xffffff, color2: 0xff9ae8, rate: 10 });
fx('Halo', HL, 'lightning', { color: 0xd46bff, color2: 0xffffff, rate: 12, light: 6 });
fx('body', [0, 3.45, -2.2], 'drip', { color: 0xff3ad0, color2: 0x7a1aff, rate: 5, light: 4 });
// ---- ITS OWN TRICKS
const TN = [1, 2, 3, 4, 5, 6].map((i) => 'Tentacle' + i);
const tAx = (i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [-Math.sin(a), 0, Math.cos(a)]; };
act('Void Scream', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.9, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.6, c: 'hold', t0: 0.1, t1: 2.1 })),
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Tentacle Lash', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.2, t1: 1.2 },
  { p: 'body', k: 'lift', a: -0.3, c: 'bump', t0: 0.2, t1: 1.2 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.8, c: 'wave', f: 2.5, t0: i * 0.06, t1: 1.8 })),
]);
act('Event Horizon', 2.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 2.4 },
  { p: 'Disk', k: 'rot', ax: DAX, a: Math.PI * 8, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Moons', k: 'rot', ax: OAX, a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.7, c: 'hold', t0: 0.2, t1: 2.4 })),
]);
act('Devour', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.7 },
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: -0.7, c: 'bump', t0: 0, t1: 0.6 })),
  ...TN.map((n, i) => ({ p: n, k: 'rot', ax: tAx(i), a: 0.6, c: 'hold', t0: 0.6, t1: 1.9 })),
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 9, t0: 0.8, t1: 1.9 },
]);
// ==== MODEL END
