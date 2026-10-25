// META {"name":"Wasteland Egg","rarity":"Egg","egg":"Wasteland","anim":"Egg","accent":"#ffffff","bg":"#1a1a24","cam":[2.4,2.2,-6.5],"look":[0,1.6,0]}
// ==== MODEL START
// Wasteland EGG v2 - BLOCK-BUILT (tools/claude_design/eggs_v2/make_eggs.py).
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
const D = S(0x3a4418), A = S(0x5a6a2a), L = S(0x7a8a3a), HAZ = S(0xffd83a), HAZ2 = S(0x2a2a1a), TOX = G(0x9aff3a), TOX2 = G(0xd8ff6a), RUST = S(0x8a4a2a), METAL = S(0x7a7e86), METAL2 = S(0x4e525a), RED = G(0xff3a2a);
nest(METAL2, RUST);
shell(D, A, L); shine(S(0xc8d890));
crack(TOX, 2.35);
// bolted metal ARMOUR plates + a hazard band
[0.55, 1.95].forEach((y) => { for (let k = 0; k < 8; k++) { onShell(box(0.52, 0.42, 0.1), k % 2 ? METAL : METAL2, y, (k / 8) * PI * 2, 0.05); onShell(box(0.08, 0.08, 0.06), HAZ2, y + 0.13, (k / 8) * PI * 2 + 0.18, 0.11); } });
for (let k = 0; k < 12; k++) onShell(box(0.3, 0.26, 0.07), k % 2 ? HAZ : HAZ2, 1.25, (k / 12) * PI * 2, 0.04, 0.5);
// glowing TOXIC TUBES running up the sides
[0.8, 2.4, 4.0, 5.6].forEach((ph) => { for (let k = 0; k < 6; k++) onShell(box(0.14, 0.3, 0.14), k % 2 ? TOX : TOX2, 0.5 + k * 0.42, ph, 0.12); });
// rusty METAL SPIKES
[[1.6, 0.0], [1.6, 1.57], [1.6, 3.14], [1.6, 4.71], [2.5, 0.8], [2.5, 2.4], [2.5, 4.0], [2.5, 5.5]].forEach(([y, ph]) => jut(METAL2, y, ph, 0.6, 0.2, METAL));
// a radiation sign on the front
onShell(box(0.4, 0.4, 0.07), HAZ, 0.95, 0, 0.1, PI / 4); onShell(box(0.16, 0.16, 0.07), HAZ2, 0.95, 0, 0.14);
// a bubbling toxic top + an ANTENNA with a blinking red light
put(root, box(0.48, 0.24, 0.48), TOX, [0, 3.42, 0]);
[[0.14, 3.62], [-0.12, 3.7]].forEach(([x, y]) => put(root, box(0.16, 0.16, 0.16), TOX2, [x, y, 0.06]));
put(root, box(0.08, 1.0, 0.08), METAL, [0.3, 3.75, 0.2], [0, 0, -0.15]);
put(root, box(0.2, 0.2, 0.2), RED, [0.38, 4.28, 0.2]);
// RADIOACTIVE ORBS orbiting it
orbit([METAL, TOX, TOX2, HAZ], 1.8, 1.8, 6, 0.34, 0.3);
// ==== MODEL END
