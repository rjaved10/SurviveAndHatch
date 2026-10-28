// META {"name":"Prism Phoenix","rarity":"Eternal","egg":"Crystal","anim":"Bird","accent":"#ff8a1a","bg":"#120608","cam":[16,9,-24],"look":[0,5.6,0.4]}
// ==== MODEL START
// PRISM PHOENIX v3 (ETERNAL) - BLOCK BUILT (BLOCK_GUIDE.md). The undying firebird of the crystal caverns, reborn in
// living gemstone: a stepped body of dark garnet crystal blocks with chest plumage of overlapping scale blocks; every
// feather is a long glowing CRYSTAL BLADE (a diamond-section block with a slope point) burning in fire colours (ember
// red, orange, gold) over a dark garnet spine, with prism-bright cyan + violet tips where the light splits. Huge
// spread wings of blade feathers, a crest of burning crystals over a hooked obsidian block beak, narrow gold slit
// eyes under a heavy brow, a PRISM CORE blazing in its chest in gold claws, splitting into a fan of rainbow rays,
// talons drawn up under it in flight, a long trailing tail of five crystal fire plumes, and a turning halo of prism
// shards. It never lands.
const GAR = S(0x5a0f1f), GAR2 = S(0x3a0812), GAR3 = S(0x7a1a2a), OBS = S(0x1a1018), OBS2 = S(0x2c1a26), GOLD = S(0xc89a3a);
const DARK = P(0x050204);
const GF1 = G(0xff3a1a), GF2 = G(0xff8a1a), GF3 = G(0xffd040), GW = G(0xfff4d0), GCY = G(0x4af0ff), GVI = G(0xc05aff);
const FIRE = [GF1, GF2, GF3];
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a block stretched from a to b; nr (optional) = which way its flat (d) side faces, so a fan of blades lies in one
// plane and can be layered instead of every blade twisting a random way and crossing its neighbours
const orient = (m, dv, nr) => {
  const y = dv.clone().normalize();
  if (!nr) { m.quaternion.setFromUnitVectors(V(0, 1, 0), y); return m; }
  const z = V(...nr).sub(y.clone().multiplyScalar(V(...nr).dot(y))).normalize();
  const x = y.clone().cross(z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  return m;
};
const bar = (parent, a, b, w, d, mat, nr) => {
  const dv = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dv.length(), d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  return orient(m, dv, nr);
};
const point = (parent, at, dir, w, len, mat, wd) => { // a slope spike at `at` aimed along dir (wd: its depth, = w)
  const m = put(parent, slope(w, wd ?? w, len), mat, at);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), V(dir[0], dir[1], dir[2]).normalize());
  return m;
};
// a crystal blade: a flat block from base along dir + a slope point; returns the tip
const blade = (parent, base, dir, len, wid, mat, nr) => {
  const d = V(...dir).normalize();
  const end = add(base, [d.x, d.y, d.z], len * 0.75);
  bar(parent, base, end, wid, wid * 0.4, mat, nr);
  point(parent, add(end, [d.x, d.y, d.z], len * 0.12), [d.x, d.y, d.z], wid * 0.4, len * 0.26, mat);
  return add(base, [d.x, d.y, d.z], len);
};
// a burning feather: a dark garnet quill with a glowing fire blade growing out of its end (was a fire blade with a
// thicker dark spine stuck straight THROUGH it - owner: "a lot of overlapping going on"), a prism gem set on each
// face of some. nr = the fan's face direction (one fan's feathers lie flat in one plane), lay = how far it is stacked
// along nr (neighbours sit on alternate layers, shingled, instead of cutting through each other)
const feather = (parent, base0, dir, len, wid, k, nr, lay) => {
  const d = V(...dir).normalize();
  const N = nr ? V(...nr).sub(d.clone().multiplyScalar(V(...nr).dot(d))).normalize() : V(0, 0, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d));
  const n = [N.x, N.y, N.z], D = [d.x, d.y, d.z];
  const base = add(base0, n, lay || 0);
  bar(parent, base, add(base, D, len * 0.36), wid * 1.06, wid * 0.5, k % 2 ? GAR : GAR3, n); // the dark quill
  bar(parent, add(base, D, len * 0.3), add(base, D, len * 0.78), wid, wid * 0.4, FIRE[k % 3], n); // the fire blade
  point(parent, add(base, D, len * 0.89), D, wid * 0.4, len * 0.24, FIRE[k % 3]);
  const tip = add(base, D, len);
  if (k % 3 === 0) [-1, 1].forEach((s) => {
    const g = wid * 0.3, go = wid * 0.2 + g * 0.35;
    put(parent, box(g, g, g), k % 2 ? GCY : GVI, add(add(tip, D, -len * 0.3), n, s * go), [Math.PI / 4, 0, Math.PI / 4]);
  });
  return tip;
};
// ================= BODY: stepped garnet crystal =================
put(root, box(2.5, 2.9, 2.4), GAR, [0, 5.35, -0.3]); // chest
put(root, box(2.2, 1.0, 2.0), GAR3, [0, 6.9, -0.4]); // shoulders
put(root, box(2.2, 2.0, 2.4), GAR2, [0, 4.3, 0.55]); // belly
put(root, box(1.5, 1.0, 1.6), GAR2, [0, 3.6, 0.6]);
// chest plumage: rows of overlapping scale blocks pointing down, a fire strip on each
for (let r = 0; r < 5; r++) for (let k = -3; k <= 3; k++) {
  const x = k * 0.36 + (r % 2) * 0.18, y = 6.5 - r * 0.5;
  if (Math.abs(x) > 1.1 || (r > 0 && r < 3 && Math.abs(x) < 0.55)) continue; // (the prism core sits in the middle)
  bar(root, [x, y, -1.52], [x, y - 0.6, -1.62], 0.32, 0.12, (k + r) % 2 ? GAR3 : GAR2);
  bar(root, [x, y - 0.1, -1.6], [x, y - 0.5, -1.68], 0.14, 0.06, FIRE[(k + r + 6) % 3]);
}
// THE PRISM CORE: a white-hot crystal in gold claws, splitting into rainbow rays
const CORE = [0, 5.55, -1.72];
put(root, box(0.55, 0.85, 0.55), GW, CORE, [0, Math.PI / 4, 0]);
put(root, box(0.4, 0.4, 0.4), GW, add(CORE, [0, 0.5, 0]), [Math.PI / 4, 0, Math.PI / 4]);
put(root, box(0.4, 0.4, 0.4), GW, add(CORE, [0, -0.5, 0]), [Math.PI / 4, 0, Math.PI / 4]);
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, y]) => point(root, add(CORE, [x * 0.4, y * 0.5, 0.05]), [x * 0.5, y, -0.5], 0.14, 0.45, GOLD)); // gold claws holding it
[[GF1, -1.05], [GF2, -0.62], [GF3, -0.2], [GCY, 0.2], [GVI, 0.62], [GF1, 1.05]].forEach(([m, a]) => {
  bar(root, add(CORE, [Math.sin(a) * 0.3, 0.05, -0.1]), add(CORE, [Math.sin(a) * 1.35, 0.2, -0.75]), 0.08, 0.03, m);
});
// neck: a stepped crystal column with a ruff of fire feathers
bar(root, [0, 6.6, -0.6], [0, 7.2, -1.05], 1.1, 1.1, GAR3);
bar(root, [0, 7.2, -1.05], [0, 7.6, -1.4], 0.9, 0.9, GAR3);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  feather(root, [Math.cos(a) * 0.62, 6.95, -0.8 + Math.sin(a) * 0.6], [Math.cos(a), -0.45, Math.sin(a) + 0.1], 1.1, 0.3, k);
}
// ================= HEAD: hooked obsidian beak, gold slit eyes, a burning crystal crest =================
const HC = [0, 8.0, -1.85];
const head = joint('Head', [0, 7.4, -1.3], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
put(head, box(1.4, 1.3, 1.8), GAR3, HC);
put(head, box(1.5, 0.24, 0.6), GAR2, add(HC, [0, 0.48, -0.65]), [0.2, 0, 0]); // heavy brow
put(head, box(1.0, 0.25, 1.1), GAR2, add(HC, [0, 0.72, 0.1])); // crown plate
// hooked upper beak: two stepped blocks + a slope hook, an open lower beak with fire in the gape
put(head, box(0.7, 0.55, 0.6), OBS, add(HC, [0, 0.0, -1.15]));
put(head, box(0.5, 0.45, 0.45), OBS, add(HC, [0, -0.08, -1.6]));
point(head, add(HC, [0, -0.45, -1.72]), [0, -1, -0.3], 0.4, 0.55, OBS);
put(head, box(0.45, 0.16, 0.8), OBS2, add(HC, [0, -0.5, -1.2]), [-0.25, 0, 0]);
put(head, box(0.32, 0.06, 0.6), GF2, add(HC, [0, -0.35, -1.15]), [-0.12, 0, 0]);
put(head, box(0.05, 0.04, 0.7), GF3, add(HC, [0.36, 0.1, -1.2])); // glowing beak crack
[-1, 1].forEach((sd) => {
  // narrow gold slit eyes slanting down to the middle
  put(head, box(0.5, 0.22, 0.08), DARK, add(HC, [sd * 0.45, 0.22, -0.93]), [0, 0, sd * 0.3]);
  put(head, box(0.44, 0.09, 0.06), GF3, add(HC, [sd * 0.45, 0.21, -0.98]), [0, 0, sd * 0.3]);
  put(head, box(0.16, 0.04, 0.05), GW, add(HC, [sd * 0.38, 0.19, -1.01]), [0, 0, sd * 0.3]);
  put(head, box(0.06, 0.2, 0.4), DARK, add(HC, [sd * 0.71, 0.2, -0.6])); // side slit
  blade(head, add(HC, [sd * 0.6, -0.3, 0.2]), [sd * 0.7, -0.2, 1], 1.0, 0.3, GAR3); // cheek blades
  blade(head, add(HC, [sd * 0.62, -0.15, 0.25]), [sd * 0.75, -0.1, 1], 0.7, 0.14, GF2);
});
// the crest: a fan of burning crystals sweeping up + back
let CREST = null;
[[0, 1.0, 0.25, 1.9], [0.35, 0.9, 0.45, 1.5], [-0.35, 0.9, 0.45, 1.5], [0.6, 0.6, 0.65, 1.1], [-0.6, 0.6, 0.65, 1.1], [0, 0.55, 1.0, 1.3]].forEach(([x, y, z, l], k) => {
  const tip = feather(head, add(HC, [x * 0.45, 0.8, 0.1]), [x, y, z], l, 0.3, k + 2);
  if (k === 0) CREST = tip;
});
// ================= WINGS: huge, raised, blade feathers =================
const wingTip = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.95, 5.95, 0.0], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.1, -0.25, 0.2); gm.add(g); // built for +X: raised + swept back a little
  const sh = [0, 0, 0], el = [2.3, 0.9, 0.4], wr = [4.6, 1.6, 0.55];
  bar(g, sh, el, 0.8, 0.6, GAR3);
  bar(g, el, wr, 0.6, 0.45, GAR3);
  put(g, box(0.6, 0.6, 0.6), GF3, el, [Math.PI / 4, 0, Math.PI / 4]);
  put(g, box(0.55, 0.55, 0.55), GAR, wr);
  blade(g, wr, [0.4, 1, -0.1], 1.0, 0.3, GAR); // wrist spur
  // coverts: rows of short feathers along the arm
  for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    const p = [wr[0] * u, 1.6 * Math.sin(u * Math.PI * 0.6) - r * 0.45, wr[2] * u + 0.05 + r * 0.06];
    feather(g, p, [0.3, -1, 0.35], 1.1 + r * 0.6, 0.42, k + r, [0, 0, 1], -0.56 + r * 0.25); // (in FRONT of the flight feathers, two clean rows)
  }
  // primaries: a great fan from the wrist
  for (let k = 0; k < 10; k++) {
    const a = 0.8 - k * 0.24;
    const len = 4.3 - Math.abs(k - 2) * 0.3;
    const base = [wr[0] - k * 0.14, wr[1] - k * 0.12, wr[2] + k * 0.05];
    const tip = feather(g, base, [Math.cos(a), Math.sin(a), 0.15 + k * 0.05], len, 0.55, k, [0, 0, 1], (k % 2 ? 0.17 : -0.17)); // (flat in the wing, neighbours shingled)
    if (k === 1) wingTip[sd] = tip;
  }
  // secondaries: long blades hanging off the forearm
  for (let k = 0; k < 8; k++) {
    const u = (k + 0.6) / 8.5;
    const base = [wr[0] * u * 0.95, 0.15 + 0.9 * Math.sin(u * Math.PI * 0.55), wr[2] * u + 0.2];
    feather(g, base, [0.25, -1, 0.5], 2.8 - k * 0.1, 0.5, k + 1, [0, 0, 1], (k % 2 ? 0.17 : -0.17));
  }
  g.updateMatrixWorld(true);
});
root.updateMatrixWorld(true);
const wingWorld = (sd) => {
  const W = parts.find((p) => p.name === (sd < 0 ? 'WingN' : 'WingP')).g;
  const v = V(...wingTip[sd]).applyMatrix4(W.children[0].children[0].matrixWorld);
  return [v.x, v.y, v.z];
};
// ================= TALONS: drawn up under it in flight =================
[-1, 1].forEach((sd) => {
  put(root, box(0.8, 0.9, 0.9), GAR2, [sd * 0.55, 3.5, 0.6]);
  bar(root, [sd * 0.6, 3.2, 0.65], [sd * 0.65, 2.65, 0.95], 0.34, 0.34, OBS2);
  const la = [sd * 0.6, 3.2, 0.65], lb = [sd * 0.65, 2.65, 0.95], lf = (f) => la.map((v, i) => v + (lb[i] - v) * f);
  bar(root, lf(0.3), lf(0.44), 0.44, 0.44, GF3); // a glowing band ROUND the shank (was a flat slab cutting across it)
  [-1, 0, 1].forEach((k) => {
    const b = [sd * 0.65 + k * 0.15, 2.6, 0.9];
    bar(root, b, add(b, [k * 0.08, -0.25, -0.35]), 0.12, 0.12, OBS);
    point(root, add(b, [k * 0.1, -0.45, -0.4]), [0, -1, 0.3], 0.1, 0.35, OBS);
  });
  point(root, [sd * 0.65, 2.6, 1.15], [0, -0.5, 1], 0.12, 0.45, OBS);
});
// ================= TAIL: five long crystal fire plumes =================
const tail = joint('Tail', [0, 4.25, 1.3], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.4 });
put(tail, box(1.2, 0.9, 1.3), GAR, [0, 4.2, 1.6]);
let PLUME = null;
// (the plumes are stacked in clean layers - the middle one on top, the outer ones lower - and their side feathers lie
// flat above + below their own plume, so neighbouring plumes no longer cut through each other)
[[0, 3.7], [0.45, 3.1], [-0.45, 3.1], [0.9, 2.5], [-0.9, 2.5]].forEach(([x, Ln], k) => {
  const ly = [0.18, -0.2, -0.2, -0.58, -0.58][k] * Math.min(1, 0.4 + Math.abs(x));
  const Pp = [[x * 0.3, 4.15, 1.9], [x * 0.8, 3.6 + ly, 3.0], [x * 1.3, 3.2 + ly, 4.3], [x * 1.6, 3.4 + ly, 4.3 + Ln * 0.5]];
  for (let i = 1; i < Pp.length; i++) {
    bar(tail, Pp[i - 1], Pp[i], 0.22, 0.22, GAR3);
    const d = [Pp[i][0] - Pp[i - 1][0], Pp[i][1] - Pp[i - 1][1], Pp[i][2] - Pp[i - 1][2]];
    [-1, 1].forEach((s) => feather(tail, Pp[i - 1], [d[0] + s * 0.35, d[1] - 0.2, d[2]], 1.0, 0.34, i + k + (s > 0 ? 1 : 0), [0, 1, 0], s * 0.19));
  }
  const L = Pp[3], Lp = Pp[2];
  const tip = feather(tail, L, [L[0] - Lp[0], L[1] - Lp[1] + 0.15, L[2] - Lp[2]], 2.2, 0.6, k + 1, [0, 1, 0], 0);
  if (k === 0) PLUME = tip;
});
// ================= THE PRISM HALO: a turning ring of shards round it =================
const OC = [0, 5.4, 0.2];
const OA = V(0.15, 1, -0.3).normalize();
const orbit = joint('Orbit', OC, { type: 'move', axis: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], amp: 0, speed: 0, spin: 0.8 });
const of = new T.Group(); of.position.set(0, 0, 0); of.quaternion.setFromUnitVectors(V(0, 1, 0), OA); orbit.add(of);
let SH0 = null;
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  const R = 3.3 + (k % 2) * 0.25;
  const p = [Math.cos(a) * R, (k % 3 - 1) * 0.15, Math.sin(a) * R];
  const m = [GCY, GVI, GF3, GF2, GW][k % 5];
  put(of, box(0.42, 1.3, 0.42), m, p, [0.3, a + Math.PI / 4, 0.5]);
  put(of, box(0.56, 0.12, 0.56), OBS, p, [0.3, a + Math.PI / 4, 0.5]); // a collar ROUND the shard (was twisted across it)
  if (k === 0) SH0 = p;
}
root.updateMatrixWorld(true);
const SHW = (() => { const v = V(...SH0).applyMatrix4(of.matrixWorld); return [v.x, v.y, v.z]; })();
// ================= VFX (6) =================
fx('WingN', wingWorld(-1), 'flame', { color: 0xff5a1a, color2: 0xffd040, rate: 14, size: [0.5, 0.1], spread: 25, light: 6 });
fx('WingP', wingWorld(1), 'flame', { color: 0xff5a1a, color2: 0xffd040, rate: 14, size: [0.5, 0.1], spread: 25, light: 6 });
fx('Tail', PLUME, 'embers', { onPart: true, color: 0xff6a1a, color2: 0xffe08a, rate: 14 });
fx('Head', CREST, 'flame', { color: 0xff8a1a, color2: 0xfff4d0, rate: 10, size: [0.4, 0.05], spread: 20, light: 4 });
fx('body', CORE, 'glitter', { color: 0x4af0ff, color2: 0xc05aff, rate: 12, light: 5 });
fx('Orbit', SHW, 'stars', { color: 0xfff4d0, color2: 0x4af0ff, rate: 8 });
// ================= ITS OWN TRICKS =================
act('Rebirth Flare', 3.0, [
  { p: 'body', k: 'lift', a: 1.6, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 3.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.9 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.2, t1: 2.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0.1, t1: 2.9 },
  { p: 'Orbit', k: 'rot', ax: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], a: Math.PI * 8, c: 'ramp', t0: 0, t1: 3.0 },
]);
act('Prism Dive', 2.0, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0.5, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.4, t1: 2.0 },
]);
act('Firestorm Spin', 2.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 2.0 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'wave', f: 3, t0: 0, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'wave', f: 3, t0: 0, t1: 2.2 },
  { p: 'Orbit', k: 'rot', ax: [+OA.x.toFixed(4), +OA.y.toFixed(4), +OA.z.toFixed(4)], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Sun Screech', 2.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.1, c: 'wave', f: 9, t0: 0.3, t1: 2.1 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 2.5, t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 2.5, t0: 0, t1: 2.3 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 3, t0: 0.2, t1: 2.2 },
]);
// ==== MODEL END
