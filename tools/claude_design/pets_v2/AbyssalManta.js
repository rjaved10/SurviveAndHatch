// META {"name":"Abyssal Manta","rarity":"Cosmic","egg":"Abyss","anim":"Shark","accent":"#b84dff","bg":"#07051a","cam":[12,10,-17],"look":[0,2.6,0.8]}
// ==== MODEL START
// ABYSSAL MANTA v3 (COSMIC, menacing) - BLOCK BUILT (BLOCK_GUIDE.md). A colossal void manta gliding through the dark:
// a wide stepped disc of night-indigo hide blocks whose great wing fins are stepped slabs sweeping back to a point -
// a slice of the night sky with violet / blue nebula patches, glowing galaxy arcs along the leading edge and gold
// star specks, barbs along the trailing edge. Two curled cephalic HORN LOBES of blocks hook forward round a wide
// fanged maw that glows crimson from the throat; narrow crimson slit eyes under heavy brows + pit-eyes glare from the
// head. A spiral GALAXY burns on its back over an armoured spine, a long block whip tail ends in a glowing barbed
// stinger, and caged lantern-lights of the abyss circle it.
const HIDE = S(0x1b1238), HIDE2 = S(0x120b28), HIDE3 = S(0x2a1d52), BELLY = S(0x34305a), BELLY2 = S(0x26224a);
const NEB = S(0x45206e), NEB2 = S(0x163256), HORN = S(0x0e0a1c), HORN2 = S(0x231a3e), TOOTH = S(0xd8cfe8);
const MAW = P(0x07030c);
const GV = G(0xb84dff), GS = G(0xfff0b8), GR = G(0xff2f6a), GP = G(0xff7ae0), GW = G(0xffffff);
const Y = 2.75; // body height (it hovers)
const hsh = (i) => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }; // deterministic
const bar = (parent, a, b, w, d, mat) => { // a block stretched from a to b
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
const point = (parent, at, dir, w, len, mat) => { // a slope spike at `at` aimed along dir
  const m = put(parent, slope(w, w, len), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
// ================= BODY: a wide stepped disc, belly below, raised back, armoured spine =================
put(root, box(3.2, 1.0, 4.0), HIDE, [0, Y, 0.1]);
put(root, box(2.2, 0.4, 3.0), HIDE3, [0, Y + 0.65, 0.3]);
put(root, box(2.9, 0.25, 3.6), BELLY, [0, Y - 0.6, 0.05]);
[-1, 1].forEach((sd) => { // glowing gill slits underneath (5 a side)
  for (let k = 0; k < 5; k++) put(root, box(0.45, 0.06, 0.07), GV, [sd * 0.85, Y - 0.74, -1.0 + k * 0.3]);
});
// the GALAXY on its back: a burning core, a ring, three curling arms of glowing blocks
const GCt = [0, Y + 0.92, 0.15];
put(root, box(0.45, 0.2, 0.45), GS, GCt, [0, Math.PI / 4, 0]);
for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; put(root, box(0.1, 0.06, 0.28), GV, [Math.cos(a) * 0.48, GCt[1] - 0.04, GCt[2] + Math.sin(a) * 0.48], [0, -a, 0]); }
for (let a = 0; a < 3; a++) {
  for (let i = 1; i <= 5; i++) {
    const t = i / 5, ang = a * 2.094 + t * 2.4, r = 0.5 + t * 0.6;
    put(root, box(0.16 - t * 0.06, 0.06, 0.16 - t * 0.06), a === 1 ? GP : (i === 3 ? GS : GV), [Math.cos(ang) * r, GCt[1] - 0.06, GCt[2] + Math.sin(ang) * r * 1.2], [0, -ang, 0]);
  }
}
// armoured spine plates + hooked spines running back to the tail
for (let i = 0; i < 4; i++) {
  const z = 1.25 + i * 0.36, y = Y + 0.85 - i * 0.12;
  put(root, box(0.6 - i * 0.08, 0.14, 0.32), i % 2 ? HORN2 : HORN, [0, y, z]);
  put(root, slope(0.16, 0.2, 0.45 - i * 0.06), HORN, [0, y + 0.25, z], [Math.PI / 2 - 0.5, 0, 0]);
  put(root, box(0.08, 0.05, 0.24), GV, [0, y + 0.09, z - 0.05]);
}
// ================= HEAD: wide maw, cephalic horn lobes, slit eyes =================
put(root, box(2.6, 1.1, 1.0), HIDE, [0, Y + 0.05, -2.4]);
put(root, box(1.8, 0.4, 1.0), HIDE3, [0, Y + 0.6, -2.2]); // domed brow
put(root, slope(0.3, 0.3, 0.6), HORN, [0, Y + 1.05, -2.2], [Math.PI / 2 - 0.4, 0, 0]); // brow horn
put(root, box(0.14, 0.06, 0.6), GV, [0, Y + 0.82, -2.3]);
// the maw: a wide open dark mouth, a crimson throat, fangs down from the upper lip and up from the dropped jaw
put(root, box(2.1, 0.55, 0.3), MAW, [0, Y - 0.25, -2.85]);
put(root, box(1.2, 0.3, 0.06), GR, [0, Y - 0.25, -2.98]);
put(root, box(2.3, 0.25, 0.4), HIDE2, [0, Y + 0.12, -2.98]); // upper lip
put(root, box(2.2, 0.25, 1.0), BELLY2, [0, Y - 0.65, -2.55], [-0.15, 0, 0]); // dropped lower jaw
for (let i = 0; i < 9; i++) {
  const x = -0.8 + i * 0.2;
  put(root, slope(0.1, 0.1, i % 2 ? 0.24 : 0.34), TOOTH, [x, Y - 0.12, -3.1], [-Math.PI / 2, 0, 0]);
  if (i % 2 === 0) put(root, slope(0.1, 0.1, 0.24), TOOTH, [x * 0.92, Y - 0.45, -3.0], [Math.PI / 2, 0, 0]);
}
[-1, 1].forEach((sd) => {
  // EYES: narrow crimson slits under heavy brows, a trail of pit-eyes behind
  put(root, box(0.5, 0.24, 0.08), MAW, [sd * 0.75, Y + 0.38, -2.92], [0, 0, sd * 0.3]);
  put(root, box(0.44, 0.1, 0.06), GR, [sd * 0.75, Y + 0.37, -2.97], [0, 0, sd * 0.3]);
  put(root, box(0.16, 0.05, 0.05), GW, [sd * 0.68, Y + 0.35, -3.0], [0, 0, sd * 0.3]);
  put(root, box(0.7, 0.18, 0.4), HORN, [sd * 0.78, Y + 0.58, -2.88], [0, 0, sd * 0.45]);
  [0, 1, 2].forEach((k) => put(root, box(0.06, 0.14 - k * 0.02, 0.14 - k * 0.02), k === 1 ? GP : GR, [sd * 1.31, Y + 0.3 - k * 0.05, -2.6 + k * 0.3]));
  // CEPHALIC HORN LOBES: bars curling forward + in round the maw, a glowing inner edge, a bone hook at the tip
  const hp = [[sd * 1.2, Y + 0.05, -2.6], [sd * 1.45, Y + 0.05, -3.3], [sd * 1.3, Y - 0.12, -3.9], [sd * 0.85, Y - 0.32, -4.15]];
  for (let i = 0; i < 3; i++) {
    const w = 0.6 - i * 0.12;
    bar(root, hp[i], hp[i + 1], w, w, HORN2);
    put(root, box(w + 0.06, 0.1, w + 0.06), HORN, hp[i + 1]);
    bar(root, [hp[i][0] - sd * w * 0.52, hp[i][1] + 0.05, hp[i][2]], [hp[i + 1][0] - sd * w * 0.5, hp[i + 1][1] + 0.05, hp[i + 1][2]], 0.06, 0.1, GV);
  }
  point(root, [hp[1][0] + sd * 0.3, hp[1][1] + 0.3, hp[1][2]], [sd * 0.5, 1, -0.4], 0.2, 0.5, HORN);
  point(root, [hp[3][0] - sd * 0.25, hp[3][1], hp[3][2] + 0.1], [-sd * 0.7, -0.4, 0.5], 0.16, 0.4, TOOTH);
  put(root, box(0.16, 0.16, 0.16), GR, [hp[2][0], hp[2][1] - 0.32, hp[2][2]], [Math.PI / 4, 0, Math.PI / 4]);
});
// ================= WING FINS (ripple): stepped night-sky slabs sweeping back to a point =================
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.25, Y, -0.2], { type: 'wing', sd });
  const DH = 0.11; // dihedral: the fins rise toward the tips
  const lead = (x) => -1.75 + (x - 0.9) / 5.2 * 2.5, trail = (x) => 1.95 - (x - 1.0) / 5.1 * 1.2;
  const top = (x, z, up) => [sd * x, Y + 0.17 + x * DH + (up || 0), z];
  for (let i = 0; i < 8; i++) {
    const x = 1.6 + i * 0.62, z0 = lead(x), z1 = trail(x);
    put(W, box(0.64, 0.3, z1 - z0), HIDE, [sd * x, Y + x * DH, (z0 + z1) / 2]);
    put(W, box(0.62, 0.08, (z1 - z0) * 0.94), BELLY2, [sd * x, Y - 0.17 + x * DH, (z0 + z1) / 2]);
    // glowing galaxy arc along the leading edge + an inner arc, barbs on the trailing edge
    put(W, box(0.64, 0.08, 0.14), GV, top(x, z0 + 0.12, 0.0));
    if (i < 7) put(W, box(0.64, 0.06, 0.1), GP, top(x, z0 + 0.65, 0.0));
    if (i < 7) point(W, [sd * x, Y + x * DH, z1 + 0.2], [sd * 0.25, 0, 1], 0.14, 0.4, HORN);
  }
  put(W, box(1.4, 0.7, 2.6), HIDE, [sd * 1.55, Y, 0.1]); // wing root muscle
  // nebula patches on top
  [[2.4, 0.0, 1.0, 0.9, NEB], [3.6, 0.35, 0.9, 0.6, NEB2], [4.6, 0.55, 0.6, 0.4, NEB], [2.1, 1.05, 0.6, 0.5, NEB2]].forEach(([x, z, sx, sz, mat], i) => {
    put(W, box(sx, 0.06, sz), mat, top(x, z, 0.0), [0, sd * (0.3 + i * 0.3), 0]);
  });
  // gold-white STAR SPECKS scattered over the fin (deterministic)
  let n = 0;
  for (let i = 0; n < 16 && i < 90; i++) {
    const x = 1.8 + hsh(i * 3 + (sd > 0 ? 1 : 2)) * 3.8, z = -1.3 + hsh(i * 7 + 5) * 2.9;
    if (z < lead(x) + 0.3 || z > trail(x) - 0.2) continue;
    n++;
    const s = n % 4 === 0 ? 0.16 : 0.1;
    put(W, box(s, 0.06, s), n % 5 === 0 ? GP : GS, top(x, z, 0.02), [0, Math.PI / 4, 0]);
  }
  // armour spines along the fin root
  [[1.8, -0.9], [2.4, -0.7], [3.0, -0.45]].forEach(([x, z], i) => {
    put(W, slope(0.16, 0.2, 0.45 - i * 0.08), HORN, top(x, z, 0.2 - i * 0.03), [Math.PI / 2 - 0.5, 0, sd * 0.3]);
    put(W, box(0.1, 0.06, 0.1), GR, top(x + 0.15, z + 0.25, 0.0));
  });
  point(W, [sd * 6.3, Y + 6.3 * DH, 0.7], [sd, 0, 0.35], 0.18, 0.6, GV); // glowing wing-tip barb
  bar(W, [sd * 0.9, Y - 0.35, 1.9], [sd * 1.45, Y - 0.45, 2.5], 0.3, 0.12, HIDE2); // small pelvic fins
});
// ================= TAIL (lashes): a long block whip with spines and a glowing barbed stinger =================
const tail = joint('Tail', [0, Y, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const tp = [[0, Y + 0.05, 2.1], [0, Y + 0.05, 3.4], [0, Y - 0.2, 4.6], [0, Y + 0.1, 5.7], [0, Y + 0.5, 6.5]];
for (let i = 0; i < tp.length - 1; i++) {
  const w = 0.55 - i * 0.11;
  bar(tail, tp[i], tp[i + 1], w, w, HIDE2);
  put(tail, box(w + 0.08, w + 0.08, 0.1), GV, tp[i + 1]);
  put(tail, slope(0.1, 0.12, 0.35 - i * 0.04), HORN, [tp[i + 1][0], tp[i + 1][1] + w * 0.5 + 0.12, tp[i + 1][2] - 0.25], [Math.PI / 2 - 0.5, 0, 0]);
}
const TB = tp[tp.length - 1];
point(tail, [TB[0], TB[1] + 0.25, TB[2] + 0.55], [0, 0.4, 1], 0.3, 0.85, GR); // the glowing barb
[-1, 1].forEach((sd) => point(tail, [TB[0] + sd * 0.2, TB[1], TB[2] + 0.1], [sd * 0.7, 0.2, -0.6], 0.12, 0.32, HORN)); // back-hooks
put(tail, box(0.3, 0.3, 0.3), GP, TB, [Math.PI / 4, 0, Math.PI / 4]);
// ================= ABYSS LIGHTS (orbit): caged lantern-lights with comet trails circling it =================
const OC = [0, Y + 0.5, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.5, R = 6.9;
  const p = (da) => [Math.cos(a - da) * R, OC[1] + 0.9 + Math.sin(a * 2) * 0.45, OC[2] + Math.sin(a - da) * R];
  const c = p(0);
  put(orbit, box(0.5, 0.5, 0.5), k % 2 ? GS : GV, c, [0, a, 0]);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([u, v]) => put(orbit, box(0.08, 0.8, 0.08), HORN, [c[0] + u * 0.3, c[1], c[2] + v * 0.3]));
  put(orbit, slope(0.62, 0.62, 0.35), HORN, [c[0], c[1] + 0.5, c[2]], [Math.PI / 2, a, 0]);
  put(orbit, box(0.66, 0.1, 0.66), HORN, [c[0], c[1] - 0.42, c[2]], [0, a, 0]);
  [0.09, 0.17, 0.25].forEach((da, j) => put(orbit, box(0.26 - j * 0.06, 0.26 - j * 0.06, 0.26 - j * 0.06), k % 2 ? GS : GV, p(da), [Math.PI / 4, 0, Math.PI / 4]));
}
// ================= VFX (5) =================
fx('body', [0, Y, 0.1], 'aura', { onPart: true, color: 0x7a2aff, color2: 0x12062e, rate: 4, size: [1.6, 2.6] });
fx('WingN', [-3.5, Y + 0.4, 0], 'stars', { onPart: true, color: 0xfff0b8, color2: 0xb84dff, rate: 7 });
fx('WingP', [3.5, Y + 0.4, 0], 'stars', { onPart: true, color: 0xfff0b8, color2: 0xb84dff, rate: 7 });
fx('body', [0, Y - 0.25, -3.0], 'bubbles', { color: 0xff7ab0, color2: 0xff2f6a, rate: 6, light: 6 });
fx('Tail', [TB[0], TB[1] + 0.3, TB[2] + 0.6], 'sparks', { color: 0xff2f6a, color2: 0xff7ae0, rate: 8, speed: [1.2, 2.4], light: 4 });
// ================= ITS OWN TRICKS =================
act('Void Glide', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 0.8, t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
]);
act('Abyss Breach', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Whip Sting', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.2, t1: 0.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.0, t1: 1.6 },
]);
act('Eclipse Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.4, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.1, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.1, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 5, t0: 0.4, t1: 2.2 },
]);
// ==== MODEL END
