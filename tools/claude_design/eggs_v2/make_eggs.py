"""python make_eggs.py -> eggs_v2/<Key>.js (one per egg)
BLOCK-BUILT eggs v2 (owner: "need a egg redesign too with the new model thing" -> "MAKE THEM 10000X BETTER" -> "the end
stages need to have crazy looking eggs"): the same block style + stud bake as the pets (BLOCK_GUIDE.md). Every egg is a
stepped PLUS-section egg (the round-looking voxel slice) in THREE tones (darker low, lighter high) with a shine streak,
sitting in a themed NEST, covered in its stage's theme. The END stages (Abyss -> Shadow, Raid, Secret) go all out:
wings, tentacles, spikes, glowing cracks, floating orbiting shards and halos. Bottom at y = 0, egg ~3.2 tall.
Ship: export -> sa_bake -> upload -> egg_studio -> Studio."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

HEAD = """// META {"name":"%(key)s Egg","rarity":"Egg","egg":"%(key)s","anim":"Egg","accent":"#ffffff","bg":"#1a1a24","cam":[2.4,2.2,-6.5],"look":[0,1.6,0]}
// ==== MODEL START
// %(key)s EGG v2 - BLOCK-BUILT (tools/claude_design/eggs_v2/make_eggs.py).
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
const ring = (mat, y, n, w, h, out, mat2) => { for (let k = 0; k < n; k++) onShell(box(w, h, 0.08), k %% 2 && mat2 ? mat2 : mat, y, (k / n) * PI * 2, out); };
// the SHINE: a pale streak down the front-left
const shine = (mat) => [1.0, 1.35, 1.7, 2.05].forEach((y) => onShell(box(0.1, 0.3, 0.05), mat, y, -0.78, 0.035));
// the NEST: a flat disc + a ring of chunky tilted blocks round the bottom
const nest = (A, B) => {
  put(root, box(1.9, 0.12, 1.9), B, [0, 0.06, 0]);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * PI * 2;
    put(root, box(0.5, 0.34, 0.36), k %% 2 ? A : B, [Math.cos(a) * 1.05, 0.2, Math.sin(a) * 1.05], [0, -a, (k %% 3 - 1) * 0.15]);
  }
};
// a glowing CRACK zig-zagging round the egg at height y (it's starting to hatch)
const crack = (mat, y) => { for (let k = 0; k < 16; k++) { onShell(box(0.46, 0.11, 0.06), mat, y + (k %% 2 ? 0.09 : -0.04), (k / 16) * PI * 2, 0.03); onShell(box(0.11, 0.24, 0.06), mat, y + 0.025, (k / 16) * PI * 2 + PI / 16, 0.03); } };
// a WING off side sd (+1 right, -1 left) behind the egg: 6 stacked feather rows sweeping up + out (a solid wing
// silhouette, widest at the top), a glowing tip on each row
const wing = (sd, M1, M2, y, span, tip) => {
  for (let k = 0; k < 6; k++) {
    const len = span * (0.35 + 0.65 * (k / 5)), yy = y + BASE + k * 0.3, lift = 0.18 + k * 0.03;
    const cx = sd * (0.7 + len / 2), cy = yy + Math.sin(lift) * len / 2;
    put(root, box(len, 0.34, 0.12), k %% 2 ? M2 : M1, [cx, cy, 0.45], [0, 0, sd * lift]);
    if (tip) put(root, box(0.22, 0.22, 0.14), tip, [sd * (0.7 + len + 0.04), yy + Math.sin(lift) * len, 0.45], [0, 0, PI / 4]);
  }
};
// a solid floating RING round the egg at height y (tilted), with big gems riding it
const orbit = (mats, y, r, n, s, tilt) => {
  const N = 30;
  for (let k = 0; k < N; k++) { const a = (k / N) * PI * 2; put(root, box(r * 0.24, 0.12, 0.2), mats[0], [Math.cos(a) * r, y + BASE + Math.sin(a) * r * (tilt || 0), Math.sin(a) * r], [0, -a + PI / 2, -Math.atan(Math.cos(a) * (tilt || 0))]); }
  for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2 + 0.3; put(root, box(s, s, s), mats[1 + (k %% (mats.length - 1))], [Math.cos(a) * r, y + BASE + Math.sin(a) * r * (tilt || 0), Math.sin(a) * r], [PI / 4, a, PI / 4]); }
};
// a flat floating HALO ring above the egg
const halo = (mat, y, r, n, mat2) => { for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2; put(root, box(r * 0.62, 0.12, 0.16), k %% 2 && mat2 ? mat2 : mat, [Math.cos(a) * r, y, Math.sin(a) * r], [0, PI / 2 - a, 0]); } };
"""

EGGS = {
    # ------------------------------------------------------------------ early: clean + cute
    "Meadow": """const D = S(0xd8c48c), A = S(0xf2e2b0), L = S(0xfff3d0), GRN = S(0x8fd16a), GRN2 = S(0x6bb34a), STEM = S(0x5a9a3c), PINK = S(0xff8fb8), YEL = S(0xffd84a), WHT = S(0xffffff);
nest(GRN, GRN2);
shell(D, A, L); shine(WHT);
[[0.9, 0.2, 0.46], [1.5, 1.4, 0.38], [0.8, 2.5, 0.42], [2.1, 3.5, 0.32], [1.3, 4.5, 0.4], [2.3, 5.5, 0.28], [0.6, 5.9, 0.3], [1.9, 0.9, 0.26]].forEach(([y, ph, s], i) =>
  onShell(box(s, s, 0.08), i % 2 ? GRN2 : GRN, y, ph, 0.03));
[[1.6, 2.6], [1.0, 4.0], [2.4, 0.4]].forEach(([y, ph]) => { onShell(box(0.22, 0.22, 0.06), WHT, y, ph, 0.05, PI / 4); onShell(box(0.1, 0.1, 0.06), YEL, y, ph, 0.08); });
put(root, box(0.14, 0.55, 0.14), STEM, [0, 3.6, 0]);
[-1, 1].forEach((sd) => put(root, box(0.46, 0.1, 0.26), GRN, [sd * 0.26, 3.66, 0], [0, 0, sd * 0.4]));
[0, 1, 2, 3, 4].forEach((k) => { const a = (k / 5) * PI * 2; put(root, box(0.18, 0.08, 0.12), PINK, [Math.cos(a) * 0.14, 3.92, Math.sin(a) * 0.14], [0, -a, 0.3]); });
put(root, box(0.12, 0.12, 0.12), YEL, [0, 3.95, 0]);""",
    "Desert": """const D = S(0xb08048), A = S(0xe8c27a), L = S(0xf6dca0), BAND = S(0xa86a30), RED = S(0xd8502a), CAC = S(0x5aa04a), CAC2 = S(0x4a8a3c), SUN = S(0xffb43a);
nest(S(0xd8b070), S(0xc09858));
shell(D, A, L); shine(S(0xfff0c8));
[0.85, 1.95].forEach((y) => { for (let k = 0; k < 10; k++) onShell(box(0.42, 0.12, 0.06), k % 2 ? BAND : RED, y + (k % 2) * 0.13, (k / 10) * PI * 2, 0.03); });
[[1.4, 0.4], [1.4, 1.65], [1.4, 2.9], [1.4, 4.15], [1.4, 5.4], [2.55, 1.0], [2.55, 4.1]].forEach(([y, ph]) => onShell(box(0.24, 0.24, 0.07), SUN, y, ph, 0.04, PI / 4));
put(root, box(0.32, 0.65, 0.32), CAC, [0, 3.7, 0]);
[-1, 1].forEach((sd) => { put(root, box(0.24, 0.14, 0.2), CAC2, [sd * 0.26, 3.62, 0]); put(root, box(0.18, 0.3, 0.18), CAC, [sd * 0.36, 3.8, 0]); });
put(root, box(0.2, 0.16, 0.2), S(0xff7ab8), [0, 4.08, 0]);""",
    "Frozen": """const D = S(0x8ac6ec), A = S(0xbfe8ff), L = S(0xe8f8ff), SNOW = S(0xffffff), ICE = S(0x6ab8e8), CRY = G(0x9ff0ff), CRY2 = G(0xd8fbff);
nest(SNOW, S(0xd8f0ff));
shell(D, A, L); shine(SNOW);
put(root, box(1.2, 0.26, 1.2), SNOW, [0, 3.0, 0]); put(root, box(1.2, 0.26, 1.2), SNOW, [0, 3.0, 0], [0, PI / 4, 0]);
for (let k = 0; k < 8; k++) onShell(box(0.1, 0.32 + (k % 3) * 0.1, 0.1), CRY2, 2.45 - (k % 3) * 0.05, (k / 8) * PI * 2, 0.05);
[[0.9, 0.3], [1.5, 1.8], [1.0, 3.2], [1.7, 4.6], [0.8, 5.6]].forEach(([y, ph]) => {
  onShell(box(0.4, 0.07, 0.06), ICE, y, ph, 0.04); onShell(box(0.07, 0.4, 0.06), ICE, y, ph, 0.04); onShell(box(0.3, 0.07, 0.06), ICE, y, ph, 0.045, PI / 4);
});
put(root, box(0.32, 1.0, 0.32), CRY, [0, 3.55, 0]);
[[0.32, 0.45], [-0.32, -0.45]].forEach(([x, r]) => put(root, box(0.22, 0.65, 0.22), CRY2, [x, 3.4, 0], [0, 0, r]));
put(root, box(0.22, 0.6, 0.22), CRY2, [0, 3.4, 0.3], [0.45, 0, 0]);""",
    "Volcano": """const D = S(0x1e1210), A = S(0x2e1c18), L = S(0x4a2e26), ROCK = S(0x3a2a24), LAVA = G(0xff5a10), LAVA2 = G(0xffc04a), EMB = G(0xff2a0a);
nest(ROCK, S(0x241614));
shell(D, A, L); shine(S(0x6a463a));
crack(LAVA, 1.45);
[0, 2.1, 4.2].forEach((ph0) => [[0.5, 0], [0.8, 0.18], [1.1, 0.04], [2.0, 0.22], [2.35, 0.06], [2.7, 0.24]].forEach(([y, dp]) => onShell(box(0.12, 0.38, 0.06), LAVA, y, ph0 + dp, 0.03, 0.3)));
[[1.2, 1.0], [2.0, 3.1], [0.8, 5.3], [2.5, 5.0]].forEach(([y, ph]) => onShell(box(0.18, 0.18, 0.07), EMB, y, ph, 0.04, PI / 4));
for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; put(root, box(0.26, 0.26 + (k % 2) * 0.16, 0.26), ROCK, [Math.cos(a) * 0.36, 3.45, Math.sin(a) * 0.36]); }
put(root, box(0.48, 0.12, 0.48), LAVA2, [0, 3.4, 0]);
put(root, box(0.16, 0.4, 0.16), LAVA, [0, 3.65, 0]);""",
    "Storm": """const D = S(0x2a3448), A = S(0x46566e), L = S(0x6a7a94), CLOUD = S(0xe0e6f0), CLOUD2 = S(0xaab4c8), BOLT = G(0xffe14a), BOLT2 = G(0xffffff);
nest(S(0x5a6478), S(0x3e4658));
shell(D, A, L); shine(S(0xb8c4d8));
[0.0, 2.1, 4.2].forEach((ph) => {
  onShell(box(0.16, 0.5, 0.06), BOLT, 2.2, ph, 0.04, 0.4);
  onShell(box(0.34, 0.14, 0.06), BOLT2, 1.92, ph + 0.05, 0.04);
  onShell(box(0.16, 0.5, 0.06), BOLT, 1.62, ph + 0.1, 0.04, 0.4);
  onShell(box(0.1, 0.24, 0.06), BOLT2, 1.32, ph + 0.15, 0.04, 0.4);
});
for (let k = 0; k < 10; k++) onShell(box(0.05, 0.3, 0.05), CLOUD2, 0.6 + (k % 3) * 0.3, 1 + k * 0.5, 0.04, 0.3);
[[0, 3.5, 0.8], [-0.4, 3.4, 0.56], [0.4, 3.4, 0.56], [0, 3.38, 0.5, 1], [0.2, 3.7, 0.5]].forEach(([x, y, w, back], i) =>
  put(root, box(w, w * 0.55, w * 0.85), i % 2 ? CLOUD2 : CLOUD, [x, y, back ? 0.3 : 0]));
put(root, box(0.12, 0.5, 0.12), BOLT2, [0.25, 3.0, -0.42], [0, 0, 0.4]);""",
    "Thunderstorm": """const D = S(0x1e1e36), A = S(0x34345a), L = S(0x4e4e7a), CLOUD = S(0x8a90a8), CLOUD2 = S(0x6a7088), BOLT = G(0xc8a0ff), BOLT2 = G(0xffffff), BOLT3 = G(0xffe14a);
nest(S(0x4a4a66), S(0x2e2e48));
shell(D, A, L); shine(S(0x9a9ac8));
crack(BOLT, 2.6);
[0.0, 1.6, 3.2, 4.8].forEach((ph) => {
  onShell(box(0.16, 0.48, 0.06), BOLT, 2.0, ph, 0.04, 0.4);
  onShell(box(0.34, 0.13, 0.06), BOLT2, 1.73, ph + 0.05, 0.04);
  onShell(box(0.16, 0.48, 0.06), BOLT, 1.46, ph + 0.1, 0.04, 0.4);
});
[[0, 3.5, 0.84], [-0.42, 3.4, 0.58], [0.42, 3.4, 0.58], [0, 3.72, 0.5]].forEach(([x, y, w], i) => put(root, box(w, w * 0.55, w * 0.85), i % 2 ? CLOUD2 : CLOUD, [x, y, 0]));
[-1, 1].forEach((sd) => put(root, box(0.12, 0.6, 0.12), BOLT3, [sd * 0.4, 2.95, -0.4], [0, 0, sd * 0.35]));""",
    "Cosmic": """const D = S(0x140e34), A = S(0x24195a), L = S(0x3a2a7a), STAR = G(0xffffff), STAR2 = G(0xffd8ff), RING = S(0xffcc4a), RING2 = S(0xd99a20), PLANET = G(0x6ae0ff), NEB = G(0xc87aff);
nest(S(0x2a2048), S(0x1a1236));
shell(D, A, L); shine(S(0x6a5ab0));
for (let k = 0; k < 34; k++) onShell(box(0.34, 0.18, 0.06), k % 4 ? NEB : STAR2, 0.3 + k * 0.08, k * 0.36, 0.035);
[[0.6, 0.3], [1.0, 1.7], [1.5, 3.0], [2.0, 0.9], [2.4, 4.1], [1.2, 5.2], [1.8, 2.3], [2.7, 5.8], [0.9, 4.4], [2.2, 2.9], [0.5, 3.6]].forEach(([y, ph], i) =>
  onShell(box(i % 3 ? 0.1 : 0.2, i % 3 ? 0.1 : 0.2, 0.07), i % 2 ? STAR : STAR2, y, ph, 0.05, i % 3 ? 0 : PI / 4));
orbit([RING, PLANET, NEB, STAR2], 1.45, 1.5, 3, 0.38, 0.22);
put(root, box(0.4, 0.4, 0.14), STAR2, [0, 3.62, 0], [0, 0, PI / 4]);
put(root, box(0.26, 0.26, 0.16), STAR, [0, 3.62, 0]);""",
    "Jungle": """const D = S(0x7a5a32), A = S(0xa8c860), L = S(0xd0e88a), LEAF = S(0x1e6a28), LEAF2 = S(0x3e9a3a), VINE = S(0x5a7a2a), PETAL = S(0xff5a8a), YEL = S(0xffd84a), FRUIT = S(0xff8a2a);
nest(LEAF, LEAF2);
shell(D, A, L); shine(S(0xa8e890));
for (let k = 0; k < 7; k++) onShell(box(0.56, 0.74, 0.08), k % 2 ? LEAF : LEAF2, 0.55, (k / 7) * PI * 2, 0.04);
for (let k = 0; k < 13; k++) onShell(box(0.16, 0.16, 0.07), VINE, 0.85 + k * 0.17, k * 0.55, 0.04, PI / 4);
[[1.4, 1.1], [2.0, 3.3], [1.1, 4.9]].forEach(([y, ph]) => onShell(box(0.2, 0.2, 0.12), FRUIT, y, ph, 0.07));
[0, 1, 2, 3, 4, 5].forEach((k) => { const a = (k / 6) * PI * 2; put(root, box(0.32, 0.09, 0.18), PETAL, [Math.cos(a) * 0.26, 3.5, Math.sin(a) * 0.26], [0, -a, 0.35]); });
put(root, box(0.18, 0.18, 0.18), YEL, [0, 3.56, 0]);
[-1, 1].forEach((sd) => put(root, box(0.5, 0.08, 0.24), LEAF2, [sd * 0.4, 3.36, 0.2], [0, 0, sd * 0.3]));""",
    # ------------------------------------------------------------------ END STAGES: crazy
    "Abyss": """const D = S(0x061a30), A = S(0x0e2e4e), L = S(0x1a4a7a), TENT = S(0x7a2a8a), TENT2 = S(0x9a3aa8), SUCK = S(0xffa0d8), BIO = G(0x3af0ff), BIO2 = G(0x9ff6ff), LURE = G(0xfff06a), FIN = S(0x1aa0c8), FIN2 = S(0x0e7aa0), SAND = S(0xe8d8b0);
nest(SAND, S(0xc8b890));
shell(D, A, L); shine(S(0x4a8ac8));
// a KRAKEN wrapped round it: four tentacles twisting up the sides, suckers on them, tips curling off the top
[0.5, 2.07, 3.64, 5.21].forEach((ph0, t) => {
  for (let k = 0; k < 11; k++) {
    const y = 0.25 + k * 0.25, s = 0.46 - k * 0.028;
    onShell(box(s, 0.3, 0.12), k % 2 ? TENT : TENT2, y, ph0 + k * 0.2, 0.06, 0.5);
    if (k % 2 === 0 && k < 9) onShell(box(0.1, 0.1, 0.06), SUCK, y, ph0 + k * 0.2, 0.14);
  }
  const a = ph0 + 2.2, dx = Math.sin(a), dz = -Math.cos(a);
  put(root, box(0.16, 0.36, 0.16), TENT2, [dx * 0.42, 3.55, dz * 0.42], [dz * 0.6, 0, -dx * 0.6]);
  put(root, box(0.12, 0.24, 0.12), TENT, [dx * 0.62, 3.78, dz * 0.62], [dz * 1.1, 0, -dx * 1.1]);
});
// glowing bio-lights all over
[[0.7, 1.3], [1.2, 2.9], [1.8, 4.4], [2.3, 0.2], [1.0, 5.6], [2.6, 3.4], [1.5, 0.8], [2.0, 2.2]].forEach(([y, ph], i) => onShell(box(i % 2 ? 0.1 : 0.16, i % 2 ? 0.1 : 0.16, 0.06), i % 3 ? BIO : BIO2, y, ph, 0.05, PI / 4));
// side fins
[-1, 1].forEach((sd) => wing(sd, FIN, FIN2, 1.3, 1.0, BIO));
// an ANGLER LURE on top: a bent stalk + a big glowing orb hanging out front
put(root, box(0.12, 0.6, 0.12), TENT, [0, 3.65, 0]);
put(root, box(0.12, 0.12, 0.6), TENT2, [0, 3.96, -0.26]);
put(root, box(0.1, 0.24, 0.1), TENT, [0, 3.86, -0.54]);
put(root, box(0.34, 0.34, 0.34), LURE, [0, 3.62, -0.56], [PI / 4, PI / 4, 0]);
// bubbles drifting round it
orbit([BIO2, BIO, LURE], 2.0, 1.7, 7, 0.3, 0.35);""",
    "Candy": """const D = S(0xe0508e), A = S(0xff8ec0), L = S(0xffc4e0), C1 = G(0x6ae0ff), C2 = G(0xffe14a), C3 = G(0x9aff6a), C4 = S(0xffffff), SWIRL = S(0xff2a6a), ICING = S(0xfff4fa), CANE = S(0xe8202a), CHOC = S(0x6a3a22);
nest(CHOC, S(0x8a4e2e));
shell(D, A, L); shine(C4);
// a thick white icing drip off the top
for (let k = 0; k < 14; k++) onShell(box(0.28, 0.2 + (k % 3) * 0.18, 0.09), ICING, 2.32 - (k % 3) * 0.09, (k / 14) * PI * 2, 0.045);
put(root, box(1.15, 0.22, 1.15), ICING, [0, 2.98, 0]); put(root, box(1.15, 0.22, 1.15), ICING, [0, 2.98, 0], [0, PI / 4, 0]);
// glowing sprinkles everywhere
const cols = [C1, C2, C3, C4, SWIRL];
for (let k = 0; k < 30; k++) onShell(box(0.2, 0.06, 0.06), cols[k % 5], 0.4 + ((k * 7) % 22) * 0.09, k * 1.13, 0.04, (k % 3) * 0.6);
// CANDY-CANE HORNS curling off the top (red / white striped)
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) put(root, box(0.18, 0.22, 0.18), k % 2 ? C4 : CANE, [sd * (0.38 + k * 0.05), 3.15 + k * 0.2, 0], [0, 0, -sd * 0.15]);
  put(root, box(0.18, 0.18, 0.18), CANE, [sd * 0.72, 4.12, 0]);
  put(root, box(0.18, 0.2, 0.18), C4, [sd * 0.88, 3.98, 0]);
});
// lollipops sticking out of the sides
[[1.3, 1.6, C1], [1.8, 4.2, C3], [0.9, 3.0, C2]].forEach(([y, ph, c]) => { jut(C4, y, ph, 0.7, 0.07); const [t] = shellT(y, ph); const dx = Math.sin(ph), dz = -Math.cos(ph); put(root, box(0.36, 0.36, 0.12), c, [dx * (t + 0.72), y + BASE, dz * (t + 0.72)], [0, PI - ph, PI / 4]); });
// a GIANT swirl lollipop on top + a cherry
put(root, box(0.1, 0.7, 0.1), C4, [0, 3.55, 0]);
put(root, box(0.7, 0.7, 0.14), SWIRL, [0, 4.15, 0]);
put(root, box(0.5, 0.5, 0.15), C4, [0, 4.15, 0], [0, 0, PI / 4]);
put(root, box(0.3, 0.3, 0.16), SWIRL, [0, 4.15, 0]);
put(root, box(0.14, 0.14, 0.17), C2, [0, 4.15, 0], [0, 0, PI / 4]);
put(root, box(0.26, 0.26, 0.26), S(0xd8202a), [0.32, 3.3, -0.3]);
// a floating ring of gumdrops
orbit([ICING, C1, C2, C3, SWIRL], 1.4, 1.75, 8, 0.34, 0.25);""",
    "Crystal": """const D = S(0x3a1a7a), A = S(0x6a3ab8), L = S(0x9a6ae0), GEM = G(0xd8a0ff), GEM2 = G(0x9ff6ff), GEM3 = G(0xff8af0), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20);
nest(S(0x5a3a98), S(0x3a1a6a));
shell(D, A, L); shine(S(0xe0c8ff));
crack(GEM2, 1.55);
crack(GEM, 0.75);
// CRYSTALS BURSTING out of the shell all round
[[0.6, 0.2, 0.7], [1.1, 1.3, 0.9], [0.7, 2.4, 0.6], [1.3, 3.5, 1.0], [0.8, 4.6, 0.7], [1.2, 5.6, 0.8], [2.0, 0.8, 0.7], [2.2, 2.9, 0.6], [1.9, 4.1, 0.75], [2.3, 5.2, 0.55]].forEach(([y, ph, l], i) => {
  jut([GEM, GEM2, GEM3][i % 3], y, ph, l, 0.34);
  jut([GEM2, GEM3, GEM][i % 3], y - 0.2, ph + 0.28, l * 0.6, 0.22);
});
// a gold crown band + a HUGE crystal crown on top
ring(GOLD, 2.6, 10, 0.4, 0.18, 0.05, GOLD2);
put(root, box(0.46, 1.5, 0.46), GEM, [0, 3.85, 0], [0, PI / 4, 0]);
[[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([x, z], i) => put(root, box(0.28, 0.95, 0.28), i % 2 ? GEM2 : GEM3, [x * 0.4, 3.55, z * 0.4], [z * 0.45, 0, -x * 0.45]));
// CRYSTAL WINGS + a floating gold ring of gems
[-1, 1].forEach((sd) => wing(sd, L, A, 1.5, 1.3, GEM2));
orbit([GOLD, GEM, GEM2, GEM3], 1.2, 1.85, 6, 0.38, 0.3);""",
    "Wasteland": """const D = S(0x3a4418), A = S(0x5a6a2a), L = S(0x7a8a3a), HAZ = S(0xffd83a), HAZ2 = S(0x2a2a1a), TOX = G(0x9aff3a), TOX2 = G(0xd8ff6a), RUST = S(0x8a4a2a), METAL = S(0x7a7e86), METAL2 = S(0x4e525a), RED = G(0xff3a2a);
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
orbit([METAL, TOX, TOX2, HAZ], 1.8, 1.8, 6, 0.34, 0.3);""",
    "Shadow": """const D = S(0x07040c), A = S(0x120a1c), L = S(0x221632), HORN = S(0x3a2a48), HORN2 = S(0x24182e), EYE = G(0xff2ab8), EYE2 = G(0xffffff), RUNE = G(0xb070ff), WING = S(0x1e1428), WING2 = S(0x34204a), SHARD = S(0x2a1a3a);
nest(S(0x2a1e38), S(0x140e1c));
shell(D, A, L); shine(S(0x3e2e58));
crack(RUNE, 1.2);
// glowing runes all over
[[0.6, 1.0], [1.5, 2.3], [2.0, 3.7], [1.3, 5.1], [2.2, 4.6], [0.7, 2.9], [0.6, 4.0]].forEach(([y, ph]) => { onShell(box(0.2, 0.2, 0.07), RUNE, y, ph, 0.04, PI / 4); onShell(box(0.08, 0.3, 0.07), RUNE, y, ph, 0.05); });
// THREE glowing eyes on the front
[-1, 1].forEach((sd) => { onShell(box(0.3, 0.13, 0.07), EYE, 1.9, sd * 0.34, 0.05, sd * 0.3); onShell(box(0.08, 0.08, 0.07), EYE2, 1.9, sd * 0.34, 0.09); });
onShell(box(0.16, 0.26, 0.07), EYE, 2.25, 0, 0.05); onShell(box(0.07, 0.1, 0.07), EYE2, 2.25, 0, 0.09);
// HUGE DEMON WINGS
[-1, 1].forEach((sd) => wing(sd, WING, WING2, 1.6, 2.0, RUNE));
// FOUR horns: two big curled ones + two small ones in front
[-1, 1].forEach((sd) => {
  put(root, box(0.26, 0.6, 0.26), HORN, [sd * 0.36, 3.45, 0.05], [0, 0, -sd * 0.5]);
  put(root, box(0.2, 0.44, 0.2), HORN2, [sd * 0.62, 3.82, 0.05], [0, 0, -sd * 0.95]);
  put(root, box(0.14, 0.3, 0.14), HORN, [sd * 0.86, 3.98, 0.05], [0, 0, -sd * 1.45]);
  put(root, box(0.1, 0.18, 0.1), RUNE, [sd * 1.02, 3.98, 0.05], [0, 0, -sd * 1.8]);
  put(root, box(0.16, 0.36, 0.16), HORN2, [sd * 0.2, 3.3, -0.36], [-0.4, 0, -sd * 0.3]);
});
// spikes down its spine
[0.6, 1.1, 1.6, 2.1, 2.6].forEach((y) => jut(HORN, y, PI, 0.5, 0.18, RUNE));
// a floating RUNE HALO + dark shards orbiting it
halo(RUNE, 4.35, 0.62, 10, EYE);
orbit([RUNE, SHARD, EYE, SHARD], 1.4, 1.9, 8, 0.32, 0.4);""",
    "Raid": """const D = S(0x5a0c0a), A = S(0xa82420), L = S(0xd8483a), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20), GEM = G(0xff4a4a), GEM2 = G(0xffd84a), GEM3 = G(0x6ae0ff), STEEL = S(0xc8d0dc), STEEL2 = S(0x8a94a4), GRIP = S(0x4a2a1a);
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
put(root, box(0.3, 0.3, 0.3), GEM, [0, 3.7, 0], [PI / 4, 0, PI / 4]);""",
    "Secret": """const D = S(0x0c0c14), A = S(0x1c1c28), L = S(0x30303e), GOLD = S(0xffcc4a), GOLD2 = S(0xd99a20), R1 = G(0xff5a5a), R2 = G(0xffd84a), R3 = G(0x6aff6a), R4 = G(0x5ab8ff), R5 = G(0xc87aff), WHT = G(0xffffff);
nest(GOLD, GOLD2);
shell(D, A, L); shine(S(0x5a5a6a));
crack(WHT, 1.9);
// a RAINBOW spiral round it
const rb = [R1, R2, R3, R4, R5];
for (let k = 0; k < 40; k++) onShell(box(0.34, 0.2, 0.07), rb[Math.floor(k / 3) % 5], 0.3 + k * 0.062, k * 0.33, 0.04);
// gold question marks front + back
[[1.25, 0.0], [1.25, PI]].forEach(([y, ph]) => { onShell(box(0.34, 0.11, 0.07), GOLD, y + 0.32, ph, 0.07); onShell(box(0.11, 0.26, 0.07), GOLD, y + 0.14, ph + 0.17, 0.07); onShell(box(0.11, 0.14, 0.07), GOLD, y - 0.04, ph, 0.07); onShell(box(0.11, 0.11, 0.07), GOLD, y - 0.26, ph, 0.07); });
// BIG GOLD WINGS
[-1, 1].forEach((sd) => wing(sd, GOLD, GOLD2, 1.7, 1.9, WHT));
// a glowing rainbow gem CROWN + a floating HALO
put(root, box(0.5, 0.5, 0.5), R2, [0, 3.62, 0], [PI / 4, 0, PI / 4]);
for (let k = 0; k < 5; k++) { const a = (k / 5) * PI * 2; put(root, box(0.18, 0.18, 0.18), rb[k], [Math.cos(a) * 0.44, 3.38, Math.sin(a) * 0.44], [PI / 4, 0, PI / 4]); }
halo(WHT, 4.3, 0.6, 10, R2);
// rainbow gems orbiting it
orbit([GOLD].concat(rb), 1.5, 1.9, 10, 0.32, 0.35);""",
}

for key, body in EGGS.items():
    open(os.path.join(HERE, key + ".js"), "w", encoding="utf-8").write(HEAD % {"key": key} + body + "\n// ==== MODEL END\n")
print(len(EGGS), "eggs")
