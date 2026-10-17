// META {"name":"Prism Phoenix","rarity":"Eternal","egg":"Crystal","anim":"Bird","accent":"#ff8a1a","bg":"#120608","cam":[0,6.0,30],"look":[0,5.6,0.4]}
// ==== MODEL START
// PRISM PHOENIX (ETERNAL): the undying firebird of the crystal caverns, reborn in living gemstone. Its body is
// faceted dark garnet crystal; every feather is a long glowing CRYSTAL SHARD burning in fire colours (ember red,
// orange, gold) with prism-bright cyan + violet tips where the light splits. Huge spread wings of shard feathers,
// a crest of burning crystals over a hooked obsidian beak and narrow gold slit eyes, a PRISM CORE blazing in its
// chest and splitting into rainbow rays, talons drawn up under it in flight, a long trailing tail of five
// crystal fire plumes, and a turning halo of prism shards. It never lands.
const GAR = S(0x5a0f1f), GAR2 = S(0x3a0812), GAR3 = S(0x7a1a2a), OBS = S(0x1a1018), OBS2 = S(0x2c1a26), GOLD = S(0xc89a3a);
const DARK = P(0x050204);
const GF1 = G(0xff3a1a), GF2 = G(0xff8a1a), GF3 = G(0xffd040), GW = G(0xfff4d0), GCY = G(0x4af0ff), GVI = G(0xc05aff);
const FIRE = [GF1, GF2, GF3];
// ---- local helpers
const add = (a, b, k) => [a[0] + b[0] * (k ?? 1), a[1] + b[1] * (k ?? 1), a[2] + b[2] * (k ?? 1)];
// a long crystal shard (stretched bipyramid) from base along dir
const shard = (parent, base, dir, len, wid, mat, twist) => {
  const d = V(...dir).normalize();
  const g = new T.OctahedronGeometry(1, 0);
  g.scale(wid, len / 2, wid * 0.5);
  g.rotateY(twist || 0);
  const m = new T.Mesh(g, mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return add(base, [d.x, d.y, d.z], len);
};
// a burning feather: a dark crystal blade with a glowing fire shard laid over it, prism tip on some
const feather = (parent, base, dir, len, wid, k) => {
  const d = V(...dir).normalize();
  const tip = shard(parent, base, dir, len, wid, FIRE[k % 3]); // the burning crystal blade
  shard(parent, base, dir, len * 0.62, wid * 0.42, k % 2 ? GAR : GAR3, 0.0); // a dark garnet spine (thicker: shows on both faces)
  if (k % 3 === 0) shard(parent, add(tip, [d.x, d.y, d.z], -len * 0.2), dir, len * 0.28, wid * 0.5, k % 2 ? GCY : GVI);
  return tip;
};

// ================= BODY: faceted garnet crystal =================
const CH = [0, 5.3, -0.3], CR = [1.3, 1.6, 1.35];
put(root, blob(CR[0], CR[1], CR[2], 1), GAR, CH); // chest
put(root, blob(1.2, 1.15, 1.35, 1), GAR2, [0, 4.4, 0.5]); // belly
// chest plumage: overlapping crystal scales pointing down
const onChest = (x, y) => { const u = 1 - (x / CR[0]) ** 2 - ((y - CH[1]) / CR[1]) ** 2; return CH[2] - CR[2] * Math.sqrt(Math.max(u, 0.02)); };
for (let r = 0; r < 5; r++) for (let k = -3; k <= 3; k++) {
  const x = k * 0.36 + (r % 2) * 0.18, y = 6.55 - r * 0.5;
  if (Math.abs(x) > 1.15 || (r > 0 && r < 3 && Math.abs(x) < 0.5)) continue; // (the prism core sits in the middle)
  const z = onChest(x, y) + 0.08;
  shard(root, [x, y, z], [x * 0.35, -1, -0.45], 0.85, 0.3, (k + r) % 2 ? GAR3 : GAR2);
  shard(root, [x, y - 0.1, z - 0.06], [x * 0.35, -1, -0.5], 0.62, 0.16, FIRE[(k + r + 6) % 3]);
}
// THE PRISM CORE: a white-hot crystal in a gold cage, splitting into rainbow rays
const CORE = [0, 5.55, -1.72];
put(root, new T.OctahedronGeometry(0.42, 0), GW, CORE, [0, 0.4, 0]).scale.set(0.8, 1.3, 0.8);
[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, y]) => spike(root, add(CORE, [x * 0.38, y * 0.5, 0.1]), [x * 0.6, y, -0.5], 0.45, 0.08, GOLD, 4)); // gold claws holding it
// the light splitting: a flat rainbow fan spreading sideways out of the crystal
[[GF1, -1.05], [GF2, -0.62], [GF3, -0.2], [GCY, 0.2], [GVI, 0.62], [GF1, 1.05]].forEach(([m, a]) => {
  shard(root, add(CORE, [Math.sin(a) * 0.3, 0.05, -0.1]), [Math.sin(a), 0.12, -0.55], 1.2, 0.07, m);
});
// neck: a curving crystal column with a ruff of fire shards
const NK = curvePts([[0, 6.4, -0.55], [0, 7.05, -0.95], [0, 7.5, -1.35]], 4);
chain(root, NK, 0.7, 0.5, GAR3, 7);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  feather(root, [Math.cos(a) * 0.72, 6.75, -0.75 + Math.sin(a) * 0.66], [Math.cos(a), -0.45, Math.sin(a) + 0.1], 1.1, 0.26, k);
}

// ================= HEAD: hooked obsidian beak, gold slit eyes, a burning crystal crest =================
const HC = [0, 8.0, -1.85];
const head = joint('Head', [0, 7.4, -1.3], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 0.9 });
put(head, blob(0.75, 0.68, 1.0, 1), GAR3, HC);
put(head, box(1.3, 0.2, 0.75), GAR2, add(HC, [0, 0.42, -0.45]), [0.25, 0, 0]); // heavy brow
put(head, blob(0.55, 0.3, 0.6, 1), GAR2, add(HC, [0, 0.45, 0.1])); // crown plate
const BK = curvePts([add(HC, [0, 0.05, -0.65]), add(HC, [0, 0.0, -1.25]), add(HC, [0, -0.25, -1.65]), add(HC, [0, -0.6, -1.7])], 5);
chain(head, BK, 0.32, 0.04, OBS, 5); // hooked upper beak
put(head, blob(0.2, 0.1, 0.45, 0), OBS2, add(HC, [0, -0.32, -0.95]), [-0.25, 0, 0]); // lower beak, open
put(head, box(0.3, 0.06, 0.5), GF2, add(HC, [0, -0.22, -0.95]), [-0.12, 0, 0]); // fire in the gape
limb(head, add(HC, [0.08, 0.2, -0.75]), add(HC, [0.04, 0.1, -1.3]), 0.025, 0.02, GF3, 3); // glowing beak crack
[-1, 1].forEach((sd) => {
  styledEye('slit', head, add(HC, [sd * 0.55, 0.18, -0.66]), [sd * 0.7, 0.1, -0.7], 0.26, 0xffd040, GAR2);
  shard(head, add(HC, [sd * 0.55, -0.15, 0.1]), [sd * 0.7, -0.2, 1], 0.9, 0.16, GAR3); // cheek blades
  shard(head, add(HC, [sd * 0.5, -0.05, 0.15]), [sd * 0.75, -0.1, 1], 0.6, 0.08, GF2);
});
// the crest: a fan of burning crystals sweeping up + back
let CREST = null;
[[0, 1.0, 0.25, 1.9], [0.35, 0.9, 0.45, 1.5], [-0.35, 0.9, 0.45, 1.5], [0.6, 0.6, 0.65, 1.1], [-0.6, 0.6, 0.65, 1.1], [0, 0.55, 1.0, 1.3]].forEach(([x, y, z, l], k) => {
  const tip = feather(head, add(HC, [x * 0.45, 0.45, 0.0]), [x, y, z], l, 0.22, k + 2);
  if (k === 0) CREST = tip;
});

// ================= WINGS: huge, raised, shard feathers =================
const wingTip = {};
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.95, 5.95, 0.0], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.1, -0.25, 0.2); gm.add(g); // built for +X: raised + swept back a little
  const sh = [0, 0, 0], el = [2.3, 0.9, 0.4], wr = [4.6, 1.6, 0.55];
  chain(g, [sh, el, wr], 0.45, 0.22, GAR3, 6);
  put(g, new T.OctahedronGeometry(0.35, 0), GF3, el);
  shard(g, wr, [0.4, 1, -0.1], 0.9, 0.18, GAR); // wrist spur
  // coverts: rows of short shards along the arm
  for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    const p = [wr[0] * u, 1.6 * Math.sin(u * Math.PI * 0.6) - r * 0.45, wr[2] * u + 0.05 + r * 0.06];
    feather(g, p, [0.3, -1, 0.35], 1.1 + r * 0.6, 0.4, k + r);
  }
  // primaries: a great fan from the wrist
  for (let k = 0; k < 10; k++) {
    const a = 0.8 - k * 0.24;
    const len = 4.3 - Math.abs(k - 2) * 0.3;
    const base = [wr[0] - k * 0.14, wr[1] - k * 0.12, wr[2] + k * 0.05];
    const tip = feather(g, base, [Math.cos(a), Math.sin(a), 0.15 + k * 0.05], len, 0.62, k);
    if (k === 1) wingTip[sd] = tip;
  }
  // secondaries: long blades hanging off the forearm
  for (let k = 0; k < 8; k++) {
    const u = (k + 0.6) / 8.5;
    const base = [wr[0] * u * 0.95, 0.15 + 0.9 * Math.sin(u * Math.PI * 0.55), wr[2] * u + 0.2];
    feather(g, base, [0.25, -1, 0.5], 2.8 - k * 0.1, 0.55, k + 1);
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
  put(root, blob(0.45, 0.55, 0.5, 1), GAR2, [sd * 0.55, 3.75, 0.55]);
  limb(root, [sd * 0.6, 3.5, 0.6], [sd * 0.65, 2.75, 0.95], 0.22, 0.16, OBS2, 6);
  for (let k = -1; k <= 1; k++) {
    const b = [sd * 0.65 + k * 0.13, 2.7, 0.95];
    chain(root, curvePts([b, add(b, [k * 0.12, -0.3, -0.35]), add(b, [k * 0.15, -0.65, -0.3]), add(b, [k * 0.15, -0.8, 0.0])], 3), 0.08, 0.03, OBS, 4);
  }
  shard(root, [sd * 0.65, 2.75, 1.05], [0, -0.5, 1], 0.45, 0.08, OBS);
  put(root, new T.TorusGeometry(0.2, 0.05, 4, 8), GF3, [sd * 0.63, 3.15, 0.8], [Math.PI / 2 - 0.4, 0, 0]);
});

// ================= TAIL: five long crystal fire plumes =================
const tail = joint('Tail', [0, 4.25, 1.3], { type: 'move', axis: [1, 0, 0], amp: 0.12, speed: 1.4 });
put(tail, blob(0.65, 0.5, 0.75, 1), GAR, [0, 4.2, 1.45]);
let PLUME = null;
[[0, 3.7], [0.45, 3.1], [-0.45, 3.1], [0.9, 2.5], [-0.9, 2.5]].forEach(([x, Ln], k) => {
  const P = curvePts([[x * 0.3, 4.15, 1.7], [x * 0.8, 3.6, 3.0], [x * 1.3, 3.2, 4.3], [x * 1.6, 3.4, 4.3 + Ln * 0.5]], 6);
  chain(tail, P, 0.13, 0.06, GAR3, 4);
  for (let i = 1; i < P.length; i++) {
    const d = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]];
    feather(tail, P[i - 1], [d[0] + (i % 2 ? 0.3 : -0.3), d[1] - 0.2, d[2]], 0.95, 0.34, i + k);
  }
  const L = P[P.length - 1], Pp = P[P.length - 2];
  const tip = feather(tail, L, [L[0] - Pp[0], L[1] - Pp[1] + 0.15, L[2] - Pp[2]], 2.2, 0.6, k + 1);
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
  const g = new T.OctahedronGeometry(1, 0); g.scale(0.32, 0.85, 0.32);
  const m = new T.Mesh(g, [GCY, GVI, GF3, GF2, GW][k % 5]);
  m.position.set(p[0], p[1], p[2]); m.rotation.set(0.3, a, 0.5); of.add(m);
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
