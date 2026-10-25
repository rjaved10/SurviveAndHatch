// META {"name":"Thunderbird","rarity":"Cosmic","egg":"Storm","anim":"Bird","accent":"#fff04a","bg":"#0a0a16","cam":[14,9,-17],"look":[0,4.2,-0.2]}
// ==== MODEL START
// THUNDERBIRD v3 (COSMIC) - BLOCK BUILT (BLOCK_GUIDE.md). A hulking storm eagle MANTLING over its prey: a heavy,
// hunched charcoal body (a barrel + hunched shoulders) shingled with rows of feather slabs, a slate breast of
// armour-like feather slabs split by a glowing zigzag bolt rune, a ruff of slope hackles; huge shaggy thighs on
// iron-scaled shanks with glowing bands and big black slope TALONS gripping the ground. Giant broad wings arched up and
// forward like a cloak, the primaries hanging to the ground in a curtain of long slabs, every feather tipped with a
// crackling bolt. A massive stepped hooked gunmetal BEAK gaping on a white-hot throat, FOUR narrow glowing lightning
// eyes under heavy brow shelves, and a crest of tall raking lightning-bolt plumes. Above its back floats a captive
// BALL OF LIGHTNING caged in two crossed spinning gyro rings of blocks, and jagged thunderbolt shards circle it.
const CH = S(0x26252f), CH2 = S(0x18171f), CH3 = S(0x34333f), SL = S(0x3d3866), SL2 = S(0x524482);
const BEAK = S(0x464b5c), BEAK2 = S(0x2c3040), IRON = S(0x55524a), IRON2 = S(0x3a3832), TAL = S(0x101015), DARK = P(0x040406);
const BOLT = G(0xfff04a), HOT = G(0xfffbe0), VIO = G(0x9a5cff);
// a block stretched from a to b (w wide in X, d deep)
const seg = (parent, a, b, w, d, mat) => {
  const dir = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, dir.length() + Math.min(w, d) * 0.5, d), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return m;
};
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
// a glowing zigzag from a to b
const zag = (parent, a, b, n, w, side, mat, t) => {
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = i === n ? 0 : (i % 2 ? 1 : -1) * w;
    const p = [a[0] + (b[0] - a[0]) * u + side[0] * k, a[1] + (b[1] - a[1]) * u + side[1] * k, a[2] + (b[2] - a[2]) * u + side[2] * k];
    seg(parent, prev, p, t, t, mat);
    prev = p;
  }
};
// a storm feather: a long dark slab (w wide in X, d deep), its tip a crackling bolt
const stormFeather = (parent, base, dir, len, w, d, mat, side) => {
  const n = nrm(dir), tip = along(base, n, len);
  seg(parent, base, along(base, n, len * 0.7), w, d, mat);
  zag(parent, along(base, n, len * 0.62), tip, 3, 0.18, side, BOLT, 0.12);
  return tip;
};
// ---- BODY: a heavy hunched barrel, hunched shoulders, a slate breast with a glowing bolt rune
put(root, box(2.6, 2.3, 2.6), CH, [0, 3.25, 0.3]);
put(root, box(2.8, 1.4, 2.4), CH3, [0, 4.95, 0.0]);
put(root, box(2.2, 0.3, 2.0), CH2, [0, 5.75, 0.3]);
for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { // breast feathers, scaled like armour
  put(root, box(0.42, 0.62, 0.12), (k + r) % 2 ? SL2 : SL, [k * 0.44, 4.55 - r * 0.6, -1.05 - r * 0.03 + (r === 0 ? 0.2 : 0)]);
}
zag(root, [0.05, 4.9, -1.22], [-0.05, 2.5, -1.22], 4, 0.25, [1, 0, 0], BOLT, 0.14);
[-1, 1].forEach((sd) => { // flank feathers in rows like shingles
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) put(root, box(0.12, 0.75, 0.6), (k + r) % 2 ? CH3 : CH2, [sd * 1.36, 4.0 - r * 0.65, -0.65 + k * 0.62 + r * 0.1]);
});
// hackles: a ruff of slope spikes round the neck
for (let k = 0; k < 9; k++) {
  const a = -0.3 + (k / 8) * (Math.PI + 0.6);
  const p = [Math.cos(a) * 1.1, 5.85 + Math.sin(a) * 0.15, -0.55 + Math.sin(a) * 0.5];
  put(root, slope(0.35, 0.3, 1.2), k % 2 ? CH2 : CH3, [p[0], p[1], p[2] + 0.4], [0.35, Math.PI + Math.cos(a) * 0.5, 0]);
}
// ---- TAIL: a broad fan of storm feathers
const tail = joint('Tail', [0, 2.75, 1.65], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 1.1 });
for (let k = -3; k <= 3; k++) stormFeather(tail, [k * 0.2, 2.8, 1.55], [k * 0.32, -0.42, 1], 2.6 - Math.abs(k) * 0.12, 0.5, 0.14, Math.abs(k) % 2 ? CH2 : CH3, [1, 0, 0]);
// ---- LEGS: shaggy feathered thighs standing proud of the body (rule 8), iron-scaled shanks with glowing bands,
// huge black slope talons on the ground
[-1, 1].forEach((sd) => {
  const x = sd * 0.9;
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', [x, 2.6, 0.35], { type: 'leg', phase: sd });
  put(L, box(1.0, 1.1, 1.15), CH3, [x, 2.05, 0.35]); // thigh: outer face 1.4, body 1.3
  for (let k = 0; k < 4; k++) put(L, box(0.22, 0.6, 0.26), k % 2 ? CH : CH2, [x + sd * 0.35 - k * sd * 0.22, 1.3, 0.0 + k * 0.22]); // feather fringe
  put(L, box(0.44, 1.25, 0.44), IRON, [x, 0.85, 0.25]);
  for (let k = 0; k < 3; k++) put(L, box(0.52, 0.1, 0.52), k === 1 ? BOLT : IRON2, [x, 1.2 - k * 0.3, 0.25]);
  put(L, box(0.6, 0.35, 0.6), IRON2, [x, 0.22, 0.15]);
  [-0.55, 0, 0.55].forEach((a) => { // three big forward talons + a back hook
    const b = [x, 0.2, 0.15], ux = Math.sin(a), uz = -Math.cos(a);
    seg(L, b, [b[0] + ux * 0.9, 0.18, b[2] + uz * 0.9], 0.24, 0.2, IRON);
    put(L, slope(0.16, 0.2, 0.45), TAL, [b[0] + ux * 1.2, 0.12, b[2] + uz * 1.2], [0.3, a, 0]).rotation.order = 'YXZ';
  });
  seg(L, [x, 0.2, 0.15], [x, 0.16, 0.65], 0.2, 0.18, IRON);
  put(L, slope(0.14, 0.18, 0.4), TAL, [x, 0.12, 0.95], [0.3, Math.PI, 0]).rotation.order = 'YXZ';
});
// ---- HEAD (thrust forward): heavy skull, massive stepped hooked beak gaping on a white-hot throat, four eyes
const head = joint('Head', [0, 5.35, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
put(head, box(1.75, 1.5, 1.8), CH, [0, 5.95, -1.75]);
put(head, box(1.85, 0.95, 1.2), CH3, [0, 5.5, -2.2]); // cheeks
put(head, box(1.2, 0.2, 1.4), CH2, [0, 6.75, -1.7]); // cap
// the massive hooked upper beak: stepped blocks curving down to a hook
const bk = [[0, 5.9, -2.6], [0, 5.75, -3.25], [0, 5.3, -3.75], [0, 4.7, -3.8]];
[[0.95, 0.8], [0.75, 0.65], [0.5, 0.45]].forEach(([w, h], i) => seg(head, bk[i], bk[i + 1], w, h, i === 2 ? BEAK2 : BEAK));
put(head, slope(0.3, 0.3, 0.4), BEAK2, [0, 4.45, -3.7], [-Math.PI / 2, 0, 0]);
[-1, 1].forEach((sd) => zag(head, [sd * 0.5, 5.55, -2.75], [sd * 0.28, 5.0, -3.55], 3, 0.06, [0, 1, 0], BOLT, 0.08)); // glowing beak edges
put(head, box(0.65, 0.25, 1.2), BEAK2, [0, 4.85, -2.95], [0.45, 0, 0]); // dropped lower beak
put(head, box(0.55, 0.22, 0.8), HOT, [0, 5.12, -2.7], [0.25, 0, 0]); // white-hot throat
put(head, box(0.5, 0.06, 0.12), DARK, [0, 6.15, -3.1], [0.3, 0, 0]); // nostril ridge
[-1, 1].forEach((sd) => {
  // four narrow glowing eyes under heavy brow shelves (a big pair, a smaller upper pair)
  put(head, box(0.55, 0.26, 0.06), DARK, [sd * 0.5, 6.05, -2.67], [0, 0, sd * 0.3]);
  put(head, box(0.46, 0.12, 0.06), BOLT, [sd * 0.5, 6.04, -2.7], [0, 0, sd * 0.3]);
  put(head, box(0.18, 0.06, 0.05), HOT, [sd * 0.5, 6.04, -2.73], [0, 0, sd * 0.3]);
  put(head, box(0.34, 0.08, 0.06), BOLT, [sd * 0.62, 6.42, -2.67], [0, 0, sd * 0.35]);
  put(head, box(0.75, 0.2, 0.45), CH2, [sd * 0.52, 6.25, -2.55], [0, 0, sd * 0.42]); // heavy brow shelf
  put(head, box(0.5, 0.16, 0.3), CH2, [sd * 0.64, 6.58, -2.55], [0, 0, sd * 0.42]);
  seg(head, [sd * 0.95, 5.7, -1.6], [sd * 1.35, 5.6, -0.6], 0.14, 0.45, CH3); // swept cheek feathers
});
// the crest: lightning-bolt plumes standing up and raking back
const CREST = [];
[-2, -1, 0, 1, 2].forEach((k) => {
  const base = [k * 0.26, 6.7 - Math.abs(k) * 0.08, -2.0 + Math.abs(k) * 0.28];
  const dir = nrm([k * 0.22, 1, 0.55 + Math.abs(k) * 0.15]);
  const len = 2.3 - Math.abs(k) * 0.35;
  seg(head, base, along(base, dir, len * 0.75), 0.14, 0.42, k % 2 ? CH3 : CH2);
  const tip = along(base, dir, len * 1.05);
  zag(head, along(base, dir, len * 0.3), tip, 4, 0.16, [0, 0, 1], BOLT, 0.12);
  if (k === 0) CREST.push(tip);
});
// ---- WINGS: giant, arched up and forward like a cloak, primaries hanging down in a curtain of storm feathers
const WT = {};
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.3, 5.0, 0.35];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  const el = [sd * 2.75, 6.9, 0.2], wr = [sd * 3.85, 6.1, -1.25];
  seg(W, sh, el, 0.8, 0.8, CH3);
  seg(W, el, wr, 0.65, 0.65, CH3);
  put(W, box(0.8, 0.8, 0.8), CH, el);
  put(W, box(0.65, 0.65, 0.65), CH, wr);
  put(W, slope(0.3, 0.3, 1.0), IRON, [el[0] + sd * 0.1, el[1] + 0.8, el[2]], [Math.PI / 2, 0, -sd * 0.3]); // elbow horn
  put(W, slope(0.28, 0.28, 0.9), IRON, [wr[0], wr[1] + 0.2, wr[2] - 0.7]); // wrist claw
  zag(W, [sh[0], sh[1] + 0.5, sh[2]], [el[0], el[1] + 0.5, el[2]], 4, 0.15, [0, 0, 1], BOLT, 0.12);
  zag(W, [el[0], el[1] + 0.4, el[2]], [wr[0], wr[1] + 0.45, wr[2]], 3, 0.15, [0, 1, 0], BOLT, 0.12);
  put(W, box(0.2, 2.6, 2.2), CH2, [sd * 2.7, 5.4, 0.0], [0.2, 0, sd * 0.25]); // the cloak web
  for (let k = 0; k < 7; k++) { // primaries: from the wrist, hanging down + forward
    const a = k / 6;
    const base = [wr[0] - sd * a * 0.5, wr[1] - a * 0.2, wr[2] + a * 1.1];
    const tip = stormFeather(W, base, [sd * (0.35 - a * 0.15), -1, -0.35 + a * 0.3], 4.1 - a * 0.9, 0.16, 0.62, k % 2 ? CH2 : CH, [0, 0, 1]);
    if (k === 0) WT[sd] = tip;
  }
  for (let k = 0; k < 6; k++) { // secondaries: hanging from the upper arm
    const u = (k + 0.5) / 6;
    const base = [sh[0] + (el[0] - sh[0]) * u, sh[1] + (el[1] - sh[1]) * u, sh[2] + (el[2] - sh[2]) * u + 0.2];
    stormFeather(W, base, [sd * 0.3, -1, 0.15], 2.0 + u * 1.6, 0.16, 0.58, k % 2 ? CH : CH2, [0, 0, 1]);
  }
  for (let k = 0; k < 8; k++) { // slate coverts along the arm
    const u = k / 7;
    const p = u < 0.5 ? along(sh, [el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]], u * 2) : along(el, [wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]], (u - 0.5) * 2);
    seg(W, [p[0] + sd * 0.25, p[1] + 0.1, p[2]], [p[0] + sd * 0.55, p[1] - 1.1, p[2] + 0.05], 0.16, 0.42, k % 2 ? SL : SL2);
  }
});
// ---- STORM CORE (spins): a captive ball of lightning above its back, caged in two crossed gyro rings of blocks
const SC = [0, 7.9, 1.0];
const core = joint('Orbit', SC, { type: 'move', axis: [0, 1, 0], spin: 1.6 });
put(core, box(0.65, 0.65, 0.65), HOT, SC, [Math.PI / 4, Math.PI / 4, 0]);
put(core, box(0.85, 0.85, 0.85), VIO, SC, [0.3, 0.2, 0.6]);
sphereDirs(6).forEach((d) => zag(core, along(SC, d, 0.6), along(SC, d, 1.1), 2, 0.1, [d[1], d[2], d[0]], BOLT, 0.09));
for (let k = 0; k < 16; k++) {
  const a = (k / 16) * Math.PI * 2;
  const v = V(Math.cos(a) * 1.35, 0, Math.sin(a) * 1.35).applyAxisAngle(V(1, 0, 0), 0.55);
  put(core, box(0.2, 0.16, 0.16), BOLT, [SC[0] + v.x, SC[1] + v.y, SC[2] + v.z], [0.55, -a, 0]);
}
const gyro = joint('Orbit2', SC, { type: 'move', axis: [1, 0, 0], spin: -1.2 });
for (let k = 0; k < 18; k++) {
  const a = (k / 18) * Math.PI * 2;
  put(gyro, box(0.14, 0.2, 0.2), VIO, [SC[0], SC[1] + Math.cos(a) * 1.6, SC[2] + Math.sin(a) * 1.6], [a, 0, 0]);
}
[0, Math.PI].forEach((a) => put(gyro, box(0.32, 0.32, 0.32), HOT, [SC[0], SC[1] + Math.cos(a) * 1.6, SC[2] + Math.sin(a) * 1.6 + 0.001], [Math.PI / 4, 0, Math.PI / 4]));
// ---- THUNDERBOLT SHARDS (spin): jagged block bolts circling it on a wide orbit
const OC = [0, 3.6, 0.0];
const bolts = joint('Bolts', OC, { type: 'move', axis: [0, 1, 0], spin: -0.8 });
const BS = [];
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.6, R = 5.0;
  const c = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.6 : -0.3), OC[2] + Math.sin(a) * R];
  BS.push(c);
  const t = [-Math.sin(a), 0, Math.cos(a)];
  const P2 = (u, y) => [c[0] + t[0] * u, c[1] + y, c[2] + t[2] * u];
  seg(bolts, P2(-0.35, 1.0), P2(0.25, 0.25), 0.3, 0.12, BOLT);
  seg(bolts, P2(0.25, 0.25), P2(-0.25, 0.05), 0.3, 0.12, BOLT);
  seg(bolts, P2(-0.25, 0.05), P2(0.15, -0.55), 0.26, 0.12, BOLT);
  seg(bolts, P2(0.15, -0.55), P2(0.3, -0.9), 0.14, 0.1, BOLT);
}
// ---- VFX
fx('Head', CREST[0], 'lightning', { color: 0xfff04a, color2: 0xffffff, rate: 12, light: 6 });
fx('Orbit', SC, 'lightning', { color: 0xfff7a0, color2: 0x9a5cff, rate: 10, speed: [2, 4], light: 5 });
fx('body', [0, 3.6, 0.3], 'aura', { onPart: true, color: 0x6a3aff, color2: 0x14102e, rate: 4 });
fx('body', [0, 1.0, 0.3], 'smoke', { color: 0x2a2836, color2: 0x0c0c12, rate: 5, size: [0.6, 1.8], spread: 60 });
fx('Bolts', BS[0], 'sparks', { onPart: true, color: 0xfff04a, color2: 0xffffff, rate: 10 });
// ---- ITS OWN TRICKS
act('Thunderclap', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 0.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'bump', t0: 0.8, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 12, t0: 1.1, t1: 1.9 },
  { p: 'Orbit', k: 'lift', a: 0.8, c: 'bump', t0: 0.8, t1: 2.2 },
]);
act('Storm Mantle', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.5, t0: 0.3, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Bolts', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Lightning Screech', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 11, t0: 0.4, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0.1, t1: 2.1 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
  { p: 'Orbit2', k: 'rot', ax: [1, 0, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Talon Strike', 1.8, [
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.3, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'wave', f: 2.5, t0: 0, t1: 1.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.2, t1: 1.8 },
]);
// ==== MODEL END
