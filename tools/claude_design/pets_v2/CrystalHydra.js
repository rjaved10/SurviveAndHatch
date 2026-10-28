// META {"name":"Crystal Hydra","rarity":"Secret","egg":"Crystal","anim":"Dragon","accent":"#5ff2ff","bg":"#0a0b1c","cam":[13,9,-19],"look":[0,3.4,0]}
// ==== MODEL START
// CRYSTAL HYDRA v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md): a low, prowling, four-legged serpent beast. A long stepped
// torso of black-blue obsidian hide blocks over violet belly plates, glowing cyan cracks along the flanks, a chest
// plate set with a glowing magenta crystal heart, its back erupting in a ridge of razor sapphire crystal blocks with
// glowing cores. Three long block necks snake forward, each ending in an angular crystal-armoured head: a wedge snout,
// an open jaw glowing magenta, rows of crystal fangs + two sabres, narrow burning cyan gem eyes under jutting crystal
// brows, swept-back horns and a razor crystal crest - the middle head the biggest, crowned with extra jagged horns.
// Fans of huge crystal plank blades form its wings, splayed reptile legs with crystal elbow spurs + claws, a long
// stepped tail with crystal spines ending in a crystal-cluster mace, and razor shards orbit it.
const OBS = S(0x232a52), OBS2 = S(0x151a36), OBS3 = S(0x313b70), BELLY = S(0x3a2a8a);
const CRY = S(0x4a64ff), CRY2 = S(0x8a4af0), CRY3 = S(0x3aa8f0), HORN = S(0x24357e);
const FANG = P(0xdff8ff), DARK = P(0x05060c);
const GC = G(0x5ff2ff), GM = G(0xff4ae0), GW = G(0xe6fdff), GV = G(0x9a6bff);
// a block stretched from a to b (links overlap like bricks)
const bar = (parent, a, b, w, h, mat, ext) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, h, d.length() + (ext ?? 0.15)), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize());
  return m;
};
// a razor crystal block: a diamond-section prism + a thinner stepped point (glowing if core) from p along dir
const xtal = (parent, p, dir, len, w, mat, core) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const at = (k) => [p[0] + d.x * len * k, p[1] + d.y * len * k, p[2] + d.z * len * k];
  bar(parent, p, at(0.62), w, w, mat, 0.05).rotateZ(Math.PI / 4);
  bar(parent, at(0.55), at(1), w * 0.52, w * 0.52, core || mat, 0).rotateZ(Math.PI / 4);
};
// a flat PLANK blade from base along dir, its face toward upv
const plank = (parent, base, dir, len, wid, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  const m = put(parent, box(wid, th, len), mat, [base[0] + d.x * len / 2, base[1] + d.y * len / 2, base[2] + d.z * len / 2]);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  return m;
};
const dia = (parent, p, s, mat) => put(parent, box(s, s, s), mat, p, [Math.PI / 4, 0, Math.PI / 4]);
// ---- BODY: a long, low, stepped serpent torso, violet belly plates
const SEG = [[-2.0, 2.57, 2.5, 2.06, 1.4, OBS3], [-0.8, 2.7, 3.0, 2.4, 1.5, OBS], [0.6, 2.6, 2.94, 2.3, 1.5, OBS3], [1.85, 2.4, 2.6, 2.0, 1.3, OBS], [2.85, 2.2, 2.0, 1.7, 1.0, OBS3]];
SEG.forEach(([z, y, w, h, d, m], i) => {
  put(root, box(w, h, d), m, [0, y, z]);
  put(root, box(w * 0.7, 0.16, d * 0.85), BELLY, [0, y - h / 2 - 0.05, z]);
  put(root, box(w * 0.6, 0.14, d * 0.9), OBS2, [0, y + h / 2 + 0.05, z]); // darker spine plate
});
// chest plate with a glowing crystal heart, crystal shards round it
put(root, box(2.0, 1.7, 0.3), OBS2, [0, 2.5, -2.8]);
put(root, box(0.6, 0.6, 0.6), GM, [0, 2.55, -2.95], [0, 0, Math.PI / 4]);
put(root, box(0.25, 0.25, 0.2), GW, [0, 2.55, -3.25], [0, 0, Math.PI / 4]);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.3;
  xtal(root, [Math.cos(a) * 0.65, 2.55 + Math.sin(a) * 0.55, -2.95], [Math.cos(a), Math.sin(a), -0.6], 0.6, 0.18, CRY3);
}
// THE RAZOR CRYSTAL RIDGE: a dense triple row erupting along the spine, biggest over the shoulders
SEG.forEach(([z, y, w, h], i) => {
  const big = 1.0 - Math.abs(i - 1) * 0.15;
  const top = y + h / 2;
  xtal(root, [0, top, z], [0, 1, 0.35], 2.2 * big, 0.5 * big, i % 2 ? CRY : CRY2, GC);
  [-1, 1].forEach((sd) => {
    xtal(root, [sd * w * 0.25, top - 0.05, z + 0.25], [sd * 0.6, 1, 0.4], 1.5 * big, 0.36 * big, i % 2 ? CRY2 : CRY3, i % 2 ? GM : null);
    xtal(root, [sd * w * 0.45, top - 0.4, z - 0.2], [sd * 1, 0.55, 0.3], 0.95 * big, 0.26 * big, CRY3);
  });
});
// glowing cracks along the flanks
[-1, 1].forEach((sd) => {
  const c = [[1.52, 2.95, -1.4], [1.52, 2.45, -0.6], [1.52, 2.85, 0.2], [1.52, 2.35, 0.9], [1.32, 2.55, 1.7], [1.32, 2.2, 2.3]];
  for (let i = 0; i < c.length - 1; i++) bar(root, [sd * c[i][0], c[i][1], c[i][2]], [sd * c[i + 1][0], c[i + 1][1], c[i + 1][2]], 0.06, 0.1, GC, 0.06);
});
// ---- LEGS (rule 8: a proud shoulder/hip block, the joint at its top): splayed, crouching reptile legs
[['F', -1.0], ['B', 1.85]].forEach(([fb, z]) => {
  [-1, 1].forEach((sd) => {
    const hx = sd * (fb === 'F' ? 1.75 : 1.6);
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [hx, 3.0, z], { type: 'leg', phase: fb === 'F' ? sd : -sd });
    const el = [sd * 2.75, 2.0, z + (fb === 'F' ? -0.3 : 0.35)], ft = [sd * 2.6, 0.45, z + (fb === 'F' ? -0.6 : 0.1)];
    put(L, box(1.0, 1.2, 1.36), OBS3, [hx, 2.4, z]); // (1.36 deep: at 1.3 its front + back faces fought the hips')
    bar(L, [hx, 2.3, z], el, 0.95, 0.95, OBS);
    put(L, box(1.0, 1.0, 1.0), OBS2, el);
    put(L, box(0.5, 0.8, 0.95), CRY, [el[0] + sd * 0.45, el[1] + 0.1, el[2]], [0, 0, sd * 0.4]); // crystal elbow plate
    xtal(L, [el[0] + sd * 0.45, el[1] + 0.4, el[2]], [sd * 0.6, 0.8, fb === 'F' ? 0.5 : 0.8], 1.3, 0.32, CRY2, GC); // elbow spur
    bar(L, el, ft, 0.85, 0.85, OBS3);
    put(L, box(1.15, 0.5, 1.4), OBS2, [ft[0], 0.25, ft[2] - 0.2]);
    for (let k = -1; k <= 1; k++) xtal(L, [ft[0] + k * 0.36, 0.2, ft[2] - 0.85], [k * 0.25, -0.12, -1], 0.75, 0.2, CRY3);
    xtal(L, [ft[0], 0.25, ft[2] + 0.5], [0, -0.1, 1], 0.5, 0.16, CRY3);
  });
});
// ---- TAIL (lashes): long stepped blocks with crystal spines, ending in a crystal-cluster mace
const tail = joint('Tail', [0, 2.2, 3.1], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
const tp = [[0, 2.2, 3.0], [0.4, 1.7, 4.5], [1.4, 1.3, 5.8], [2.6, 1.25, 6.5], [3.6, 1.6, 6.8]];
for (let i = 0; i < tp.length - 1; i++) {
  bar(tail, tp[i], tp[i + 1], 1.4 - i * 0.25, 1.25 - i * 0.22, i % 2 ? OBS3 : OBS, 0.4);
  const m = [(tp[i][0] + tp[i + 1][0]) / 2, (tp[i][1] + tp[i + 1][1]) / 2, (tp[i][2] + tp[i + 1][2]) / 2];
  xtal(tail, [m[0], m[1] + 0.55 - i * 0.1, m[2]], [0, 1, 0.3], 1.1 - i * 0.15, 0.32 - i * 0.04, i % 2 ? CRY : CRY2, i % 2 ? GC : null);
  put(tail, box(0.9 - i * 0.15, 0.12, 0.6), BELLY, [m[0], m[1] - 0.62 + i * 0.1, m[2]]);
}
const TT = tp[tp.length - 1];
dia(tail, TT, 0.8, CRY2);
[[1, 0.3, 0], [0.3, 1, 0.2], [0.4, -0.6, 0.6], [0.6, 0.2, 1], [0.2, 0.4, -1], [0.7, -0.4, -0.5]].forEach((d, k) => xtal(tail, TT, d, 1.05, 0.3, k % 2 ? CRY : CRY3, k % 2 ? GM : GC));
// ---- THREE NECKS + HEADS (each its own joint at the neck base)
const heads = [
  { name: 'Head1', base: [-0.8, 2.85, -2.6], mid: [-2.4, 4.0, -3.6], top: [-3.0, 4.55, -4.8], turn: 0.4, s: 1.25, ph: 0 },
  { name: 'Head2', base: [0, 3.1, -2.8], mid: [0, 4.9, -3.7], top: [0, 5.7, -5.0], turn: 0, s: 1.45, ph: 2.1 },
  { name: 'Head3', base: [0.8, 2.85, -2.6], mid: [2.4, 4.0, -3.6], top: [3.0, 4.55, -4.8], turn: -0.4, s: 1.25, ph: 4.2 },
];
const mouth = {}, crown = {};
heads.forEach((d) => {
  const J = joint(d.name, d.base, { type: 'move', axis: [1, 0, 0.3], amp: 0.1, speed: 1.2, phase: d.ph });
  bar(J, d.base, d.mid, 1.35, 1.25, OBS, 0.5);
  bar(J, d.mid, d.top, 1.15, 1.05, OBS3, 0.5);
  [[d.base, d.mid], [d.mid, d.top]].forEach(([a, b], i) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    bar(J, [m[0], m[1] - 0.45, m[2] - 0.2], [b[0], b[1] - 0.45, b[2] - 0.2], 0.7, 0.3, BELLY, -0.2); // throat plates
    xtal(J, [m[0], m[1] + 0.55, m[2] + 0.1], [0, 1, 0.55], 0.95 - i * 0.15, 0.28, i % 2 ? CRY : CRY2, GC);
    xtal(J, [b[0], b[1] + 0.5, b[2] + 0.35], [0, 1, 0.6], 0.8, 0.24, i % 2 ? CRY2 : CRY);
  });
  // the head lives in its own little frame (local coords, facing -Z, turned by d.turn)
  const H = new T.Group();
  H.position.set(...loc(J, d.top));
  H.rotation.set(0.12, d.turn, 0);
  H.scale.setScalar(d.s);
  J.add(H);
  put(H, box(1.3, 1.05, 1.5), OBS3, [0, 0.05, 0.1]); // skull
  put(H, box(1.36, 0.16, 1.2), OBS2, [0, 0.62, 0.1]); // skull plate
  put(H, box(0.9, 0.45, 1.4), OBS, [0, 0.0, -1.0], [0.1, 0, 0]); // wedge snout
  put(H, box(0.7, 0.36, 0.55), OBS3, [0, 0.08, -1.78], [0.22, 0, 0]); // snout tip
  xtal(H, [0, 0.25, -1.85], [0, 1, -0.25], 0.6, 0.18, CRY3, GC); // nose horn
  put(H, box(0.8, 0.24, 1.35), OBS2, [0, -0.6, -0.85], [-0.38, 0, 0]); // lower jaw, open
  put(H, box(0.62, 0.1, 1.15), GM, [0, -0.34, -0.85], [-0.18, 0, 0]); // magenta throat glow (a little lower: it cut into the snout)
  put(H, box(0.5, 0.5, 0.12), GM, [0, -0.15, -0.25]);
  [-1, 1].forEach((sd) => {
    // eye: dark socket, narrow glowing cyan gem slit, a hot pupil, a crystal brow plate jutting over it
    put(H, box(0.14, 0.28, 0.55), DARK, [sd * 0.62, 0.2, -0.45], [0, 0, sd * 0.25]);
    put(H, box(0.08, 0.13, 0.46), GC, [sd * 0.68, 0.2, -0.47], [0, 0, sd * 0.25]);
    put(H, box(0.06, 0.06, 0.2), GW, [sd * 0.72, 0.21, -0.6]);
    put(H, box(0.35, 0.14, 0.7), CRY, [sd * 0.6, 0.44, -0.5], [0.1, 0, -sd * 0.45]);
    // crystal fangs: top row + bottom row, the front pair big sabres
    for (let k = 0; k < 5; k++) {
      put(H, slope(0.09, k === 0 ? 0.5 : 0.24, 0.1), FANG, [sd * 0.34, -0.3 - (k === 0 ? 0.12 : 0), -1.55 + k * 0.25], [-Math.PI / 2, 0, 0]);
      put(H, slope(0.08, 0.2, 0.08), FANG, [sd * 0.3, -0.55 - k * 0.07, -1.35 + k * 0.22], [Math.PI / 2, 0, 0]);
    }
    // swept-back cheek crystals + jaw spurs, back-swept horns
    xtal(H, [sd * 0.62, 0.05, 0.1], [sd * 0.75, 0.25, 1], 1.1, 0.26, CRY2, GM);
    xtal(H, [sd * 0.45, -0.4, -0.2], [sd * 0.8, -0.35, 0.8], 0.75, 0.2, CRY3);
    xtal(H, [sd * 0.45, 0.6, 0.1], [sd * 0.45, 0.65, 1], 1.45, 0.3, HORN, GC);
  });
  // RAZOR CRYSTAL CREST: blades fanning back over the skull, glowing cores
  // (every blade rises from inside the skull plate - the back ones started under it and cut through it)
  for (let k = 0; k < 4; k++) xtal(H, [0, 0.6, -0.35 + k * 0.32], [0, 1, 0.7 + k * 0.15], 1.3 - k * 0.15, 0.3, k % 2 ? CRY2 : CRY, k < 3 ? GC : null);
  if (d.name === 'Head2') { // the alpha head: a jagged crown of extra crystal horns
    [-1, 1].forEach((sd) => {
      xtal(H, [sd * 0.32, 0.65, -0.35], [sd * 0.35, 1, 0.15], 1.35, 0.28, CRY3, GM);
      xtal(H, [sd * 0.6, 0.5, -0.1], [sd * 0.8, 1, 0.3], 1.05, 0.24, CRY, GC);
    });
  }
  root.updateMatrixWorld(true);
  const w = (v) => { const p = V(...v).applyMatrix4(H.matrixWorld); return [p.x, p.y, p.z]; };
  mouth[d.name] = w([0, -0.35, -1.6]);
  crown[d.name] = w([0, 1.3, 0.1]);
});
// ---- SHARD WINGS: a fan of huge crystal plank blades on each shoulder, glowing spines, a crystal shoulder knuckle
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.25, 3.45, -0.6];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  dia(W, sh, 0.8, CRY);
  const wr = [sd * 3.0, 5.4, 0.5];
  bar(W, sh, wr, 0.6, 0.55, OBS3);
  dia(W, wr, 0.65, CRY2);
  const up = [0, 0.2, -1];
  for (let k = 0; k < 7; k++) {
    const t = (62 - k * 16) * Math.PI / 180;
    const dir = [sd * Math.cos(t), Math.sin(t), 0.5 + k * 0.1];
    const len = 5.6 - Math.abs(k - 1) * 0.55;
    plank(W, [wr[0], wr[1], wr[2] + k * 0.03], dir, len * 0.75, 0.7 - k * 0.04, 0.14, k % 2 ? CRY2 : CRY, up);
    const d = V(...dir).normalize();
    plank(W, [wr[0] + d.x * len * 0.72, wr[1] + d.y * len * 0.72, wr[2] + d.z * len * 0.72 + k * 0.03], dir, len * 0.28, 0.36, 0.12, k % 2 ? CRY : CRY3, up); // stepped tip
    // glowing spine: laid ON the blade's face (was offset along z, half sunk through the blade at a slant)
    const nv = V(...up).sub(d.clone().multiplyScalar(V(...up).dot(d))).normalize().multiplyScalar(0.09);
    plank(W, [wr[0] + nv.x, wr[1] + nv.y, wr[2] + k * 0.03 + nv.z], dir, len * 0.8, 0.1, 0.06, k % 2 ? GM : GC, up);
  }
  for (let k = 0; k < 3; k++) plank(W, [sh[0] + sd * 0.4 * k, sh[1] + 0.3 * k, sh[2] + 0.2 * k], [sd * 0.5, -0.1 - k * 0.1, 1], 1.9 - k * 0.3, 0.4, 0.12, CRY3, [0, 1, 0]); // trailing blades
});
// ---- ORBITING RAZOR SHARDS (spin)
const orbit = joint('Orbit', [0, 3.0, 0.4], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.8 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 4.6, y = 4.9 + (k % 2) * 0.8;
  const p = [Math.cos(a) * R, y, 0.4 + Math.sin(a) * R];
  // (the glowing core shows as a short glow block at each END of the crystal, under its diamond cap - it used to be
  // one glow rod stuck straight through the crystal and both caps)
  put(orbit, box(0.4, 0.84, 0.4), k % 2 ? CRY2 : CRY, p, [0, Math.PI / 4, 0]);
  [-1, 1].forEach((s) => {
    put(orbit, box(0.22, 0.22, 0.22), k % 2 ? GM : GC, [p[0], p[1] + s * 0.48, p[2]], [0, Math.PI / 4, 0]);
    dia(orbit, [p[0], p[1] + s * 0.73, p[2]], 0.3, k % 2 ? CRY2 : CRY);
  });
}
// ---- VFX: crackling lightning off the alpha head's crown (lit), crystal sparks spitting from the side jaws,
// a violet aura round the body, glitter off every crystal, stars swirling round the tail mace
fx('Head2', crown.Head2, 'lightning', { color: 0x5ff2ff, color2: 0xffffff, rate: 12, light: 6 });
fx('Head1', mouth.Head1, 'sparks', { color: 0xff4ae0, color2: 0xffffff, rate: 8 });
fx('Head3', mouth.Head3, 'sparks', { color: 0xff4ae0, color2: 0xffffff, rate: 8 });
fx('body', [0, 3.0, 0.2], 'aura', { color: 0x7a4aff, color2: 0x1a0a5a, rate: 4, onPart: true });
fx('body', [0, 4.0, 0.2], 'glitter', { color: 0x9ff8ff, color2: 0xff9af0, rate: 12, onPart: true });
fx('Tail', TT, 'stars', { color: 0x5ff2ff, color2: 0xff4ae0, rate: 6, light: 4 });
// ---- ITS OWN TRICKS (boss moves)
act('Triple Snap', 2.2, [
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.08, c: 'wave', f: 2, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 1.5, t0: 0, t1: 2.2 },
]);
act('Crystal Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.28, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head2', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0, t1: 2.5 },
]);
act('Shard Storm', 2.4, [
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 3, t0: 0.1, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 3, t0: 0.1, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'Head1', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.5, t0: 0, t1: 2.4 },
  { p: 'Head3', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'wave', f: 1.5, t0: 0, t1: 2.4 },
]);
act('Pounce', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.22, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0.4, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.5, t1: 1.3 },
  { p: 'Head1', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'Head2', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'Head3', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'bump', t0: 1.0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.3 },
]);
// ==== MODEL END
