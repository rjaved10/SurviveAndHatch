// META {"name":"Snap Crab","rarity":"Epic","egg":"Abyss","anim":"Slime","accent":"#2ef6ff","bg":"#06101e","cam":[0,4.0,15],"look":[0,1.6,-0.4]}
// ==== MODEL START
// SNAP CRAB (Epic, Abyss): a deep-sea crab in a wide crimson armoured shell, its rim bristling with dark spikes and
// two forward horns, rows of glowing cyan bioluminescent spots along the shell, glaring ORB eyes up on stalks, and
// one GIANT snapping crusher claw (plus a smaller one) whose inner edges glow with cyan teeth. Six pointed legs.
// The two claws are deliberately different sizes (a snapper). No cute eyes / smile (Epic).
const SH = S(0x9a1f2e), SH2 = S(0x6a1220), SH3 = S(0xb8303a), UND = S(0x3a1622), SPK = S(0x2a0a14), TIP = S(0x14060c);
const BIO = G(0x2ef6ff), BIO2 = G(0x9ffcff);
const surf = (C, R, d, out) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const n = V(u.x / R[0], u.y / R[1], u.z / R[2]).normalize();
  const p = V(C[0] + u.x * R[0], C[1] + u.y * R[1], C[2] + u.z * R[2]).add(n.clone().multiplyScalar(out || 0));
  return { p: [p.x, p.y, p.z], n: [n.x, n.y, n.z] };
};
// SHELL: wide armoured carapace, darker underside, spiky rim, two horns, glowing spot rows
const BC = [0, 1.65, 0.2], BR = [1.9, 0.85, 1.45];
put(root, blob(BR[0], BR[1], BR[2], 2), SH, BC);
put(root, blob(1.7, 0.45, 1.3, 1), UND, [0, 1.15, 0.2]);
put(root, blob(1.2, 0.35, 0.95, 1), SH3, [0, 2.3, 0.25]); // raised centre plate
[-1, 1].forEach((sd) => put(root, blob(0.6, 0.3, 0.7, 1), SH2, [sd * 1.05, 2.15, 0.45])); // side plates
for (let k = 0; k < 14; k++) { // rim spikes round the edge (not across the face)
  const a = (k / 14) * Math.PI * 2;
  if (Math.sin(a) < -0.75) continue;
  const s = surf(BC, BR, [Math.cos(a), 0.05, Math.sin(a)], -0.12);
  spike(root, s.p, [Math.cos(a), 0.4, Math.sin(a)], 0.85, 0.22, SPK, 5);
}
[-1, 1].forEach((sd) => {
  spike(root, [sd * 0.75, 2.15, -0.95], [sd * 0.35, 0.55, -1], 0.85, 0.2, SPK, 5); // forward horns
  spike(root, [sd * 0.75 + sd * 0.22, 2.48, -1.5], [sd * 0.35, 0.55, -1], 0.25, 0.08, BIO, 5);
  [[0.55, 0.85, -0.25], [0.7, 0.7, 0.2], [0.75, 0.6, 0.6], [0.5, 0.8, 0.85]].forEach((d, i) => {
    const s = surf(BC, BR, [sd * d[0], d[1], d[2]], 0.0);
    const m = put(root, flat(i % 2 ? 0.11 : 0.14, 0.05, i % 2 ? 0.11 : 0.14, 1), BIO, s.p);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  });
});
// MOUTH: plated mandibles under the front edge
[-1, 1].forEach((sd) => put(root, blob(0.32, 0.36, 0.18, 1), SH2, [sd * 0.25, 1.25, -1.3], [0, sd * 0.3, 0]));
put(root, box(0.5, 0.06, 0.06), BIO2, [0, 1.12, -1.38]);
// EYESTALKS with glaring orb eyes (sway)
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EyeN' : 'EyeP', [sd * 0.45, 2.0, -1.0], { type: 'move', axis: [0, 0, 1], amp: 0.18, speed: 1.8, phase: sd });
  limb(e, [sd * 0.45, 1.95, -1.0], [sd * 0.62, 2.9, -1.25], 0.13, 0.11, SH2, 6);
  put(e, ball(0.3, 1), SH3, [sd * 0.62, 3.0, -1.27]);
  styledEye('orb', e, [sd * 0.64, 3.0, -1.52], [sd * 0.3, 0, -1], 0.3, 0x2ef6ff, SH2);
});
// CLAWS: arm + palm + fixed finger (ClawN/ClawP), the movable pincer is its own part (PincerN/PincerP).
// The P side is the GIANT snapper, the N side a smaller picker.
[-1, 1].forEach((sd) => {
  const k = sd > 0 ? 1.0 : 0.62; // size
  const sh = [sd * 1.45, 1.45, -0.85];
  const el = [sd * (1.45 + 0.7 * k), 1.5, -0.85 - 0.55 * k];
  const wr = [sd * (1.25 + 0.6 * k), 1.6 + 0.35 * k, -0.85 - 1.2 * k];
  const C = joint(sd < 0 ? 'ClawN' : 'ClawP', sh, { type: 'move', axis: [0, 1, 0], amp: 0.08, speed: 1.2, phase: sd });
  limb(C, sh, el, 0.26 * k + 0.05, 0.24 * k + 0.05, SH2, 6);
  put(C, ball(0.27 * k + 0.05, 1), SH, el);
  limb(C, el, wr, 0.24 * k + 0.05, 0.28 * k + 0.05, SH, 6);
  spike(C, el, [sd * 0.6, 0.6, 0.3], 0.35 * k, 0.1 * k + 0.03, SPK, 4);
  const PC = [wr[0], wr[1] + 0.12 * k, wr[2] - 0.65 * k];
  put(C, blob(0.62 * k, 0.55 * k, 0.85 * k, 1), SH3, PC); // the palm
  [[0.3, 0.3], [-0.2, 0.4], [0.05, -0.1]].forEach(([dx, dz]) => spike(C, [PC[0] + sd * dx * k, PC[1] + 0.4 * k, PC[2] + dz * k], [sd * 0.3, 1, -0.2], 0.3 * k, 0.1 * k, SPK, 4));
  // fixed finger (bottom), pointing forward, glowing teeth along its top edge
  const ff = [PC[0] - sd * 0.1 * k, PC[1] - 0.25 * k, PC[2] - 0.6 * k];
  spike(C, ff, [0, -0.1, -1], 1.05 * k, 0.34 * k, SH2, 5);
  [0.2, 0.45, 0.7].forEach((t) => spike(C, [ff[0], ff[1] + 0.2 * k * (1 - t), ff[2] - t * k], [0, 1, -0.2], 0.17 * k, 0.06 * k + 0.02, BIO, 4));
  spike(C, [ff[0], ff[1], ff[2] - 0.9 * k], [0, -0.1, -1], 0.25 * k, 0.1 * k, TIP, 4);
  // movable pincer (top): hinged at the palm, snaps down
  const hp = [PC[0] - sd * 0.1 * k, PC[1] + 0.25 * k, PC[2] - 0.45 * k];
  const Pn = joint(sd < 0 ? 'PincerN' : 'PincerP', hp, { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 2.2, phase: sd });
  const pd = V(0, 0.18, -1).normalize();
  spike(Pn, hp, [pd.x, pd.y, pd.z], 1.15 * k, 0.3 * k, SH, 5);
  [0.25, 0.5, 0.75].forEach((t) => spike(Pn, [hp[0], hp[1] - 0.2 * k * (1 - t) + t * 0.18 * k, hp[2] - t * 1.0 * k], [0, -1, -0.2], 0.17 * k, 0.06 * k + 0.02, BIO, 4));
  spike(Pn, [hp[0], hp[1] + 0.12 * k, hp[2] - 1.0 * k], [0, -0.5, -1], 0.28 * k, 0.1 * k, TIP, 4);
});
// SIX POINTED LEGS (three per side), dark tips
[[-0.3, 'F'], [0.4, ''], [1.1, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.5, 1.3, z];
    const L = joint(nm, hip, { type: 'leg', phase: fb === '' ? -sd : sd });
    const kn = [sd * 2.2, 1.55, z + (fb === 'F' ? -0.2 : fb === 'B' ? 0.3 : 0.05)];
    const ft = [sd * 2.6, 0.3, z + (fb === 'F' ? -0.35 : fb === 'B' ? 0.55 : 0.1)];
    limb(L, hip, kn, 0.28, 0.24, SH2, 6);
    put(L, ball(0.25, 1), SH, kn);
    limb(L, kn, ft, 0.24, 0.12, SH, 6);
    spike(L, ft, [sd * 0.15, -1, 0], 0.3, 0.12, TIP, 4);
    spike(L, kn, [sd * 0.3, 1, 0], 0.3, 0.08, SPK, 4);
    put(L, ball(0.08, 1), BIO, [kn[0] + sd * 0.12, kn[1] + 0.12, kn[2] - 0.18]);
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
