// META {"name":"Raid Egg","rarity":"Egg","egg":"Raid","anim":"Egg","accent":"#ffffff","bg":"#1a1a24","cam":[2.4,2.2,-6.5],"look":[0,1.6,0]}
// ==== MODEL START
// Raid EGG v2 - BLOCK-BUILT (tools/claude_design/eggs_v2/make_eggs.py).
const EH = 3.2, EW = 1.12, LAYERS = 12, CW = 0.62, BASE = 0.22; // (the egg sits BASE up, in its nest)
const PI = Math.PI;
const eggR = (th) => EW * Math.sin(th) * (1 + 0.13 * Math.cos(th)); // wider low, narrower top
const thAt = (y) => Math.acos(1 - 2 * Math.min(Math.max(y / EH, 0), 1));
const wAt = (y) => eggR(thAt(y));
// THE SHELL: a PLUS-shaped cross per layer (w x CW*w + CW*w x w), shaded dark -> mid -> light up the egg
const shell = (D, A, L) => {
  for (let i = 0; i < LAYERS; i++) {
    const y0 = (i / LAYERS) * EH, y1 = ((i + 1) / LAYERS) * EH, ym = (y0 + y1) / 2;
    const w = Math.max(wAt(ym), 0.16);
    const m = i < 3 ? D : i > LAYERS - 4 ? L : A;
    put(root, box(w * 2, y1 - y0 + 0.02, w * 2 * CW), m, [0, ym + BASE, 0]);
    put(root, box(w * 2 * CW, y1 - y0 + 0.02, w * 2), m, [0, ym + BASE, 0]);
  }
};
// where the ray from the middle at egg-height y, angle ph (0 = front -Z) leaves the shell: [dist, face]
const shellT = (y, ph) => {
  const Ls = EH / LAYERS, k = Math.min(Math.max(Math.floor(y / Ls), 0), LAYERS - 1);
  const w = Math.max(wAt((k + 0.5) * Ls), 0.16);
  const dx = Math.sin(ph), dz = -Math.cos(ph), ax = Math.abs(dx) || 1e-6, az = Math.abs(dz) || 1e-6;
  const exit = (hx, hz) => (hx / ax < hz / az ? [hx / ax, "x"] : [hz / az, "z"]);
  const a = exit(w, w * CW), b = exit(w * CW, w);
  return a[0] >= b[0] ? a : b;
};
// a slab lying flat ON the shell at (y, ph), proud by `out`, spun in its own plane by `spin`
const onShell = (geo, mat, y, ph, out, spin) => {
  const [t, face] = shellT(y, ph);
  const dx = Math.sin(ph), dz = -Math.cos(ph), o = out || 0.04;
  const p = [dx * t, y + BASE, dz * t];
  let rotY;
  if (face === "x") { p[0] += Math.sign(dx) * o; rotY = Math.sign(dx) > 0 ? -PI / 2 : PI / 2; }
  else { p[2] += Math.sign(dz) * o; rotY = Math.sign(dz) < 0 ? 0 : PI; }
  return put(root, geo, mat, p, [0, rotY, spin || 0]);
};
// a SPIKE sticking straight out of the shell at (y, ph): a thick base + a thin tip
const jut = (mat, y, ph, len, s, tipMat) => {
  const [t] = shellT(y, ph);
  const dx = Math.sin(ph), dz = -Math.cos(ph);
  put(root, box(s, s, len * 0.6), mat, [dx * (t + len * 0.25), y + BASE, dz * (t + len * 0.25)], [0, PI - ph, 0]);
  put(root, box(s * 0.55, s * 0.55, len * 0.5), tipMat || mat, [dx * (t + len * 0.72), y + BASE, dz * (t + len * 0.72)], [0, PI - ph, 0]);
};
// a RING of slabs round the egg at height y
const ring = (mat, y, n, w, h, out, mat2) => { for (let k = 0; k < n; k++) onShell(box(w, h, 0.08), k % 2 && mat2 ? mat2 : mat, y, (k / n) * PI * 2, out); };
// the SHINE: a pale streak down the front-left
const shine = (mat) => [1.0, 1.35, 1.7, 2.05].forEach((y) => onShell(box(0.1, 0.3, 0.05), mat, y, -0.78, 0.035));
// the NEST: a flat disc + a ring of chunky tilted blocks round the bottom
const nest = (A, B) => {
  put(root, box(1.9, 0.12, 1.9), B, [0, 0.06, 0]);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * PI * 2;
    put(root, box(0.5, 0.34, 0.36), k % 2 ? A : B, [Math.cos(a) * 1.05, 0.2, Math.sin(a) * 1.05], [0, -a, (k % 3 - 1) * 0.15]);
  }
};
// a glowing CRACK zig-zagging round the egg at height y (it's starting to hatch)
const crack = (mat, y) => { for (let k = 0; k < 16; k++) { onShell(box(0.46, 0.11, 0.06), mat, y + (k % 2 ? 0.09 : -0.04), (k / 16) * PI * 2, 0.03); onShell(box(0.11, 0.24, 0.06), mat, y + 0.025, (k / 16) * PI * 2 + PI / 16, 0.03); } };
// a WING off side sd (+1 right, -1 left) behind the egg: 6 stacked feather rows sweeping up + out (a solid wing
// silhouette, widest at the top), a glowing tip on each row
const wing = (sd, M1, M2, y, span, tip) => {
  for (let k = 0; k < 6; k++) {
    const len = span * (0.35 + 0.65 * (k / 5)), yy = y + BASE + k * 0.3, lift = 0.18 + k * 0.03;
    const cx = sd * (0.7 + len / 2), cy = yy + Math.sin(lift) * len / 2;
    put(root, box(len, 0.34, 0.12), k % 2 ? M2 : M1, [cx, cy, 0.45], [0, 0, sd * lift]);
    if (tip) put(root, box(0.22, 0.22, 0.14), tip, [sd * (0.7 + len + 0.04), yy + Math.sin(lift) * len, 0.45], [0, 0, PI / 4]);
  }
};
// a solid floating RING round the egg at height y (tilted), with big gems riding it
const orbit = (mats, y, r, n, s, tilt) => {
  const N = 30;
  for (let k = 0; k < N; k++) { const a = (k / N) * PI * 2; put(root, box(r * 0.24, 0.12, 0.2), mats[0], [Math.cos(a) * r, y + BASE + Math.sin(a) * r * (tilt || 0), Math.sin(a) * r], [0, -a + PI / 2, -Math.atan(Math.cos(a) * (tilt || 0))]); }
  for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2 + 0.3; put(root, box(s, s, s), mats[1 + (k % (mats.length - 1))], [Math.cos(a) * r, y + BASE + Math.sin(a) * r * (tilt || 0), Math.sin(a) * r], [PI / 4, a, PI / 4]); }
};
// a flat floating HALO ring above the egg
const halo = (mat, y, r, n, mat2) => { for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2; put(root, box(r * 0.62, 0.12, 0.16), k % 2 && mat2 ? mat2 : mat, [Math.cos(a) * r, y, Math.sin(a) * r], [0, PI / 2 - a, 0]); } };
const D = S(0x5a0c0a), A = S(0xa82420), L = S(0xd8483a), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20), GEM = G(0xff4a4a), GEM2 = G(0xffd84a), GEM3 = G(0x6ae0ff), STEEL = S(0xc8d0dc), STEEL2 = S(0x8a94a4), GRIP = S(0x4a2a1a);
nest(STEEL2, S(0x5a6474));
// CROSSED SWORDS behind it
[-1, 1].forEach((sd) => {
  put(root, box(0.22, 3.4, 0.08), STEEL, [0, 2.1, 0.95], [0, 0, sd * 0.62]);
  put(root, box(0.1, 3.4, 0.09), STEEL2, [0, 2.1, 0.95], [0, 0, sd * 0.62]);
  const at = (r) => [sd * r * Math.sin(0.62), 2.1 - r * Math.cos(0.62), 0.95]; // (down the blade from its middle)
  put(root, box(0.7, 0.14, 0.14), GOLD, at(1.62), [0, 0, sd * 0.62]);
  put(root, box(0.12, 0.5, 0.12), GRIP, at(1.92), [0, 0, sd * 0.62]);
  put(root, box(0.18, 0.18, 0.18), GEM2, at(2.2), [PI / 4, 0, PI / 4]);
});
shell(D, A, L); shine(S(0xff9a8a));
// gold ARMOUR bands with steel rivets + gem studs
[0.75, 1.95].forEach((y) => { ring(GOLD, y, 10, 0.42, 0.2, 0.05, GOLD2); for (let k = 0; k < 10; k++) onShell(box(0.09, 0.09, 0.06), k % 3 ? STEEL : GEM3, y, (k / 10) * PI * 2 + 0.31, 0.1); });
// shoulder spikes
[1.0, 2.14, 4.14, 5.28].forEach((ph) => jut(STEEL2, 2.35, ph, 0.5, 0.2, STEEL));
// a big jewelled SHIELD on the front
onShell(box(0.7, 0.8, 0.1), GOLD2, 1.35, 0, 0.05);
onShell(box(0.5, 0.6, 0.1), STEEL, 1.35, 0, 0.09);
onShell(box(0.3, 0.3, 0.1), GEM, 1.35, 0, 0.13, PI / 4);
// gold wings
[-1, 1].forEach((sd) => wing(sd, GOLD, GOLD2, 1.8, 1.25, GEM2));
// a jewelled gold CROWN on top
put(root, box(0.95, 0.24, 0.95), GOLD2, [0, 3.25, 0]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; put(root, box(0.16, 0.42 + (k % 2) * 0.16, 0.16), GOLD, [Math.cos(a) * 0.38, 3.55, Math.sin(a) * 0.38]); put(root, box(0.12, 0.12, 0.12), [GEM, GEM2, GEM3][k % 3], [Math.cos(a) * 0.38, 3.82 + (k % 2) * 0.16, Math.sin(a) * 0.38], [PI / 4, 0, PI / 4]); }
put(root, box(0.3, 0.3, 0.3), GEM, [0, 3.7, 0], [PI / 4, 0, PI / 4]);
// ==== MODEL END
