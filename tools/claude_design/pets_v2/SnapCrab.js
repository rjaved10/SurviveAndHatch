// META {"name":"Snap Crab","rarity":"Epic","egg":"Abyss","anim":"Slime","accent":"#2ef6ff","bg":"#06101e","cam":[6,4.6,-10],"look":[0,1.6,-0.4]}
// ==== MODEL START
// SNAP CRAB v3 (Epic, Abyss) - BLOCK BUILT (BLOCK_GUIDE.md). A deep-sea crab: a wide stepped crimson carapace (dark
// underside, a raised centre plate + side plates, a lighter top tier), its rim bristling with dark slope spikes and
// two forward slope horns tipped in glow, rows of glowing cyan bio spots, glaring block eyes up on stalks (cyan iris
// + slit pupil under an angry brow), plated mandibles with a glowing mouth line, one GIANT crusher claw (P side) and a
// smaller picker (N side) whose block fingers have glowing cyan teeth, six jointed block legs with dark tips.
const SH = S(0x9a1f2e), SH2 = S(0x6a1220), SH3 = S(0xb8303a), UND = S(0x3a1622), SPK = S(0x2a0a14), TIP = S(0x14060c);
const WHT = P(0xffffff), BLK = P(0x0a0610), BIO = G(0x2ef6ff), BIO2 = G(0x9ffcff);
// a block stretched from a to b (thickness w x d)
const bar = (parent, a, b, w, d, mat) => {
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dv.normalize());
  return m;
};
// a slope spike lying flat, its point aimed along (dx, dz)
const rimSpike = (parent, p, dx, dz, s, mat) => put(parent, slope(s * 0.55, s * 0.45, s), mat, p, [0, Math.atan2(-dx, -dz), 0]);
// SHELL
put(root, box(3.0, 0.5, 2.3), UND, [0, 1.15, 0.2]);
put(root, box(3.6, 0.65, 2.8), SH, [0, 1.65, 0.2]);
put(root, box(2.8, 0.4, 2.2), SH3, [0, 2.15, 0.25]);
put(root, box(1.4, 0.3, 1.5), SH2, [0, 2.45, 0.3]); // raised centre plate
put(root, box(0.9, 0.12, 0.9), SH3, [0, 2.65, 0.3]);
[-1, 1].forEach((sd) => {
  put(root, box(0.7, 0.25, 1.5), SH2, [sd * 1.0, 2.4, 0.4]); // side plates
  put(root, box(0.08, 0.2, 2.6), SH2, [sd * 1.82, 1.65, 0.2]); // darker rim band
});
put(root, box(3.0, 0.2, 0.08), SH2, [0, 1.65, -1.22]); // front rim band
// rim spikes round the edge (not across the face)
for (let k = 0; k < 14; k++) {
  const a = (k / 14) * Math.PI * 2;
  if (Math.sin(a) < -0.7) continue;
  const cx = Math.cos(a), cz = Math.sin(a);
  rimSpike(root, [cx * 1.95, 1.75, 0.2 + cz * 1.55], cx, cz, 0.6, SPK);
}
// glowing bio spots in rows on the shell
[-1, 1].forEach((sd) => {
  [[0.55, -0.4], [0.95, 0.0], [1.0, 0.6], [0.6, 1.0]].forEach(([x, z], i) => put(root, box(i % 2 ? 0.16 : 0.2, 0.05, i % 2 ? 0.16 : 0.2), BIO, [sd * x, 2.37 + (Math.abs(x) < 0.7 ? 0.0 : -0.0), z], [0, Math.PI / 4, 0]));
  put(root, box(0.14, 0.05, 0.14), BIO2, [sd * 1.5, 1.99, 0.2], [0, Math.PI / 4, 0]);
  // forward horns: slopes aimed forward + up, glowing tips
  put(root, slope(0.3, 0.3, 0.8), SPK, [sd * 0.75, 2.2, -1.15], [-0.35, -sd * 0.25, 0]);
  put(root, box(0.12, 0.12, 0.12), BIO, [sd * 0.85, 2.15, -1.58], [Math.PI / 4, 0, Math.PI / 4]);
});
// MOUTH: plated mandibles under the front edge + a glowing line
[-1, 1].forEach((sd) => put(root, box(0.4, 0.45, 0.25), SH2, [sd * 0.25, 1.2, -1.05], [0, sd * 0.3, 0]));
put(root, box(0.6, 0.07, 0.07), BIO2, [0, 1.12, -1.2]);
// EYESTALKS with glaring block eyes
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EyeN' : 'EyeP', [sd * 0.45, 2.1, -0.85], { type: 'move', axis: [0, 0, 1], amp: 0.18, speed: 1.8, phase: sd });
  bar(e, [sd * 0.45, 2.1, -0.85], [sd * 0.6, 2.95, -1.0], 0.2, 0.2, SH2);
  put(e, box(0.75, 0.62, 0.55), SH3, [sd * 0.62, 3.15, -1.02]);
  put(e, box(0.6, 0.4, 0.06), WHT, [sd * 0.62, 3.12, -1.31]);
  put(e, box(0.3, 0.34, 0.06), BIO, [sd * 0.54, 3.1, -1.34]);
  put(e, box(0.08, 0.3, 0.05), BLK, [sd * 0.53, 3.1, -1.375]);
  put(e, box(0.8, 0.16, 0.22), SH2, [sd * 0.6, 3.42, -1.27], [0, 0, sd * 0.3]); // angry brow
});
// CLAWS: arm + palm + fixed finger (ClawN/ClawP); the movable pincer is its own part (PincerN/PincerP)
[-1, 1].forEach((sd) => {
  const k = sd > 0 ? 1.2 : 0.62;
  const sh = [sd * 1.45, 1.45, -0.85];
  const el = [sd * (1.45 + 0.7 * k), 1.5, -0.85 - 0.55 * k];
  const wr = [sd * (1.25 + 0.6 * k), 1.6 + 0.35 * k, -0.85 - 1.2 * k];
  const C = joint(sd < 0 ? 'ClawN' : 'ClawP', sh, { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 1.2, phase: sd });
  bar(C, sh, el, 0.42 * k + 0.08, 0.42 * k + 0.08, SH2);
  put(C, box(0.55 * k + 0.1, 0.55 * k + 0.1, 0.55 * k + 0.1), SH, el);
  bar(C, el, wr, 0.45 * k + 0.08, 0.45 * k + 0.08, SH);
  put(C, slope(0.18 * k, 0.3 * k, 0.4 * k), SPK, [el[0] + sd * 0.2 * k, el[1] + 0.35 * k, el[2]], [Math.PI / 2, 0, 0]);
  const PC = [wr[0], wr[1] + 0.12 * k, wr[2] - 0.65 * k];
  put(C, box(1.1 * k, 1.0 * k, 1.4 * k), SH3, PC); // the palm
  put(C, box(1.14 * k, 0.12 * k, 1.44 * k), SH2, [PC[0], PC[1] + 0.2 * k, PC[2]]); // a dark band
  [-0.25, 0.25].forEach((dz) => put(C, slope(0.2 * k, 0.35 * k, 0.3 * k), SPK, [PC[0], PC[1] + 0.65 * k, PC[2] + dz * k], [Math.PI / 2, 0, 0]));
  // fixed finger (bottom) pointing forward, glowing teeth on its top edge, dark tip
  const ff = [PC[0], PC[1] - 0.3 * k, PC[2] - 0.75 * k];
  put(C, box(0.5 * k, 0.4 * k, 0.6 * k), SH2, [ff[0], ff[1], ff[2]]);
  put(C, slope(0.5 * k, 0.4 * k, 0.6 * k), TIP, [ff[0], ff[1], ff[2] - 0.6 * k], [0, 0, 0]);
  [0.0, 0.35].forEach((t) => put(C, box(0.12 * k, 0.12 * k, 0.12 * k), BIO, [ff[0], ff[1] + 0.25 * k, ff[2] - t * k], [Math.PI / 4, 0, 0]));
  // movable pincer (top): hinged at the palm, snaps down
  const hp = [PC[0], PC[1] + 0.3 * k, PC[2] - 0.55 * k];
  const Pn = joint(sd < 0 ? 'PincerN' : 'PincerP', hp, { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 2.2, phase: sd });
  put(Pn, box(0.5 * k, 0.42 * k, 0.75 * k), SH, [hp[0], hp[1], hp[2] - 0.3 * k]);
  put(Pn, slope(0.5 * k, 0.42 * k, 0.6 * k), TIP, [hp[0], hp[1], hp[2] - 0.97 * k], [0, 0, Math.PI]);
  [0.15, 0.5].forEach((t) => put(Pn, box(0.12 * k, 0.12 * k, 0.12 * k), BIO, [hp[0], hp[1] - 0.25 * k, hp[2] - 0.2 * k - t * k], [Math.PI / 4, 0, 0]));
});
// SIX JOINTED LEGS (three per side), dark tips
[[-0.3, 'F'], [0.4, ''], [1.1, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.5, 1.3, z];
    const L = joint(nm, hip, { type: 'leg', phase: fb === '' ? -sd : sd });
    const dz = fb === 'F' ? -0.2 : fb === 'B' ? 0.3 : 0.05;
    const kn = [sd * 2.55, 1.85, z + dz];
    const ft = [sd * 3.15, 0.35, z + dz * 1.8];
    bar(L, hip, kn, 0.42, 0.42, SH2);
    put(L, box(0.48, 0.48, 0.48), SH, kn);
    bar(L, kn, ft, 0.36, 0.36, SH);
    put(L, slope(0.3, 0.3, 0.42), TIP, [ft[0] + sd * 0.05, ft[1] - 0.16, ft[2]], [-Math.PI / 2, 0, 0]);
    put(L, box(0.1, 0.1, 0.1), BIO, [kn[0] + sd * 0.18, kn[1] + 0.12, kn[2] - 0.2], [Math.PI / 4, 0, Math.PI / 4]);
    put(L, slope(0.12, 0.2, 0.25), SPK, [kn[0], kn[1] + 0.32, kn[2]], [Math.PI / 2, 0, 0]);
  });
});
// ---- ITS OWN TRICKS
act('Mega Snap', 1.6, [
  { p: 'ClawP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'PincerP', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 0.5 },
  { p: 'PincerP', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'wave', f: 5, t0: 0.5, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.25, c: 'bump', t0: 0.5, t1: 0.8 },
]);
act('Sideways Scuttle', 2.0, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegN2', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegP2', k: 'rot', ax: [0, 0, 1], a: -0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegBN', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'LegBP', k: 'rot', ax: [0, 0, 1], a: 0.45, c: 'wave', f: 4, t0: 0, t1: 2.0 },
  { p: 'EyeN', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 2, t0: 0, t1: 2.0 },
  { p: 'EyeP', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 2, t0: 0, t1: 2.0 },
]);
act('Claw Raise', 2.2, [
  { p: 'ClawN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'ClawP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'PincerN', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3, t0: 0.3, t1: 2.0 },
  { p: 'PincerP', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'wave', f: 3, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.4, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Shell Spin', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'ClawN', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0, t1: 1.5 },
  { p: 'ClawP', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0, t1: 1.5 },
]);
// ==== MODEL END
