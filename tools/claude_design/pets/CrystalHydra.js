// META {"name":"Crystal Hydra","rarity":"Secret","egg":"Crystal","anim":"Dragon","accent":"#5ff2ff","bg":"#0a0b1c","cam":[0,5.0,26],"look":[0,3.4,0]}
// ==== MODEL START
// CRYSTAL HYDRA (SECRET): a low, prowling, four-legged serpent beast of black obsidian hide, its back erupting in
// a ridge of razor sapphire crystals with glowing cyan cores. Three long necks snake forward, each ending in an
// angular crystal-armoured head with a razor crystal crest, narrow burning gem eyes, crystal fangs and an open
// jaw glowing magenta - the middle head the biggest, wearing a crown of jagged crystal horns. Fans of crystal
// blades form its wings, crystal claws grip the ground, its serpentine tail ends in a crystal-cluster mace, and
// razor shards orbit it.
const OBS = S(0x232a52), OBS2 = S(0x151a36), OBS3 = S(0x313b70), BELLY = S(0x3a2a8a);
const CRY = S(0x4a64ff), CRY2 = S(0x8a4af0), CRY3 = S(0x3aa8f0), HORN = S(0x24357e);
const FANG = P(0xdff8ff), DARK = P(0x05060c);
const GC = G(0x5ff2ff), GM = G(0xff4ae0), GW = G(0xe6fdff), GV = G(0x9a6bff);
// a razor crystal: a 4-sided prism + sharp tip (seg 4 = faceted gem), with an optional glowing core spike
const crystal = (parent, p, dir, len, rad, mat, core) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.55, p[1] + d.y * len * 0.55, p[2] + d.z * len * 0.55];
  limb(parent, p, end, rad, rad * 0.9, mat, 4);
  spike(parent, end, dir, len * 0.45, rad * 0.9, mat, 4);
  if (core) spike(parent, [p[0] + d.x * len * 0.25, p[1] + d.y * len * 0.25, p[2] + d.z * len * 0.25], dir, len * 0.72, rad * 0.45, core, 4);
  return end;
};
// a flat crystal blade (wings): a squashed 4-sided spike + a glowing spine
const blade = (parent, p, dir, len, wid, mat, glow) => {
  const m = spike(parent, p, dir, len, wid, mat, 4);
  m.scale.set(1, 1, 0.28);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  if (glow) limb(parent, p, [p[0] + d.x * len * 0.8, p[1] + d.y * len * 0.8, p[2] + d.z * len * 0.8], 0.06, 0.03, glow, 4);
  return m;
};
// ---- BODY: a long, low, muscular serpent torso (chest forward, hips back), dark plated belly
const spine = curvePts([[0, 2.45, -2.1], [0, 2.7, -0.9], [0, 2.6, 0.6], [0, 2.4, 1.9], [0, 2.2, 2.9]], 6);
const bodyR = [1.35, 1.55, 1.6, 1.45, 1.2, 1.0, 0.85];
spine.forEach((p, i) => put(root, blob(bodyR[i] * 1.05, bodyR[i] * 0.85, 1.0, 1), i % 2 ? OBS : OBS3, p));
for (let i = 0; i < spine.length - 1; i++) limb(root, spine[i], spine[i + 1], bodyR[i] * 0.95, bodyR[i + 1] * 0.95, OBS, 8);
// belly plates
spine.forEach((p, i) => { if (i < 6) put(root, box(bodyR[i] * 1.2, 0.22, 0.75), BELLY, [p[0], p[1] - bodyR[i] * 0.78, p[2]], [0.05, 0, 0]); });
// chest: a glowing crystal heart set in a plate, crystal shards round it
put(root, blob(1.1, 0.95, 0.4, 1), OBS2, [0, 2.45, -3.2]);
put(root, new T.OctahedronGeometry(0.42, 0), GM, [0, 2.5, -3.55]);
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.3;
  crystal(root, [Math.cos(a) * 0.62, 2.5 + Math.sin(a) * 0.55, -3.4], [Math.cos(a), Math.sin(a), -0.6], 0.55, 0.11, CRY3);
}
// THE RAZOR CRYSTAL RIDGE: a dense double row of crystals erupting along the spine, biggest over the shoulders
spine.forEach((p, i) => {
  if (i === 0) return;
  const big = 1.0 - Math.abs(i - 2) * 0.16;
  const top = [p[0], p[1] + bodyR[i] * 0.78, p[2]];
  crystal(root, top, [0, 1, 0.35], 1.9 * big, 0.3 * big, i % 2 ? CRY : CRY2, GC);
  [-1, 1].forEach((sd) => {
    crystal(root, [sd * bodyR[i] * 0.45, top[1] - 0.15, p[2] + 0.25], [sd * 0.6, 1, 0.4], 1.3 * big, 0.22 * big, i % 2 ? CRY2 : CRY3, i % 2 ? GM : null);
    crystal(root, [sd * bodyR[i] * 0.85, p[1] + 0.2, p[2] - 0.2], [sd * 1, 0.55, 0.3], 0.8 * big, 0.16 * big, CRY3, null);
  });
});
// glowing cracks along the flanks
[-1, 1].forEach((sd) => {
  const c = [[sd * 1.5, 2.85, -1.4], [sd * 1.62, 2.45, -0.6], [sd * 1.55, 2.75, 0.3], [sd * 1.5, 2.35, 1.1], [sd * 1.25, 2.5, 2.0]];
  for (let i = 0; i < c.length - 1; i++) limb(root, c[i], c[i + 1], 0.06, 0.05, GC, 4);
});
// ---- LEGS: four splayed, crouching reptile legs with crystal elbow spurs + crystal claws
[['F', -1.0, 1.25], ['B', 1.85, 1.15]].forEach(([fb, z, r]) => {
  [-1, 1].forEach((sd) => {
    const hip = [sd * 1.2, 2.25, z];
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), hip, { type: 'leg', phase: fb === 'F' ? sd : -sd });
    const el = [sd * 2.75, 2.0, z + (fb === 'F' ? -0.3 : 0.35)], ft = [sd * 2.55, 0.4, z + (fb === 'F' ? -0.6 : 0.1)];
    put(L, blob(r * 0.95, r * 0.8, r * 0.95, 1), OBS3, [sd * 1.5, 2.25, z]);
    limb(L, [sd * 1.5, 2.25, z], el, 0.75, 0.6, OBS, 7);
    put(L, ball(0.62, 1), OBS2, el);
    put(L, box(0.5, 0.7, 0.9), CRY, [el[0] + sd * 0.35, el[1] + 0.1, el[2]], [0, 0, sd * 0.4]); // crystal elbow plate
    crystal(L, [el[0] + sd * 0.3, el[1] + 0.3, el[2]], [sd * 0.6, 0.8, fb === 'F' ? 0.5 : 0.8], 1.2, 0.2, CRY2, GC); // elbow spur
    limb(L, el, ft, 0.6, 0.48, OBS3, 7);
    put(L, box(1.1, 0.5, 1.35), OBS2, [ft[0], 0.25, ft[2] - 0.2]);
    for (let k = -1; k <= 1; k++) crystal(L, [ft[0] + k * 0.36, 0.2, ft[2] - 0.85], [k * 0.25, -0.12, -1], 0.75, 0.12, CRY3);
    crystal(L, [ft[0], 0.25, ft[2] + 0.45], [0, -0.1, 1], 0.45, 0.09, CRY3);
  });
});
// ---- TAIL (lashes): a long serpentine tail with crystal spines, ending in a crystal-cluster mace
const tail = joint('Tail', [0, 2.2, 3.1], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.4 });
const tp = curvePts([[0, 2.2, 3.0], [0.4, 1.7, 4.5], [1.4, 1.3, 5.8], [2.6, 1.25, 6.5], [3.6, 1.6, 6.8]], 9);
chain(tail, tp, 0.8, 0.28, OBS, 7);
for (let i = 1; i < tp.length - 1; i++) crystal(tail, [tp[i][0], tp[i][1] + 0.7 - i * 0.05, tp[i][2]], [0, 1, 0.3], 0.9 - i * 0.06, 0.17 - i * 0.008, i % 2 ? CRY : CRY2, i % 2 ? GC : null);
const TT = tp[tp.length - 1];
put(tail, new T.OctahedronGeometry(0.42, 0), CRY2, TT);
[[1, 0.3, 0], [0.3, 1, 0.2], [0.4, -0.6, 0.6], [0.6, 0.2, 1], [0.2, 0.4, -1], [0.7, -0.4, -0.5]].forEach((d, k) => crystal(tail, TT, d, 0.95, 0.17, k % 2 ? CRY : CRY3, k % 2 ? GM : GC));
// ---- THREE NECKS + HEADS (each its own joint at the neck base)
const heads = [
  { name: 'Head1', base: [-0.8, 2.85, -2.6], mid: [-2.4, 4.0, -3.6], top: [-3.0, 4.55, -4.8], turn: 0.4, s: 1.25, ph: 0 },
  { name: 'Head2', base: [0, 3.1, -2.8], mid: [0, 4.9, -3.7], top: [0, 5.7, -5.0], turn: 0, s: 1.45, ph: 2.1 },
  { name: 'Head3', base: [0.8, 2.85, -2.6], mid: [2.4, 4.0, -3.6], top: [3.0, 4.55, -4.8], turn: -0.4, s: 1.25, ph: 4.2 },
];
const mouth = {}, crown = {};
heads.forEach((d) => {
  const J = joint(d.name, d.base, { type: 'move', axis: [1, 0, 0.3], amp: 0.1, speed: 1.2, phase: d.ph });
  const np = curvePts([d.base, d.mid, d.top], 8);
  chain(J, np, 0.75, 0.55, OBS, 7);
  for (let i = 1; i < np.length - 1; i++) {
    put(J, box(0.55, 0.2, 0.3), BELLY, [np[i][0], np[i][1] - 0.45, np[i][2] - 0.1], [0.5, 0, 0]); // throat plates
    crystal(J, [np[i][0], np[i][1] + 0.4, np[i][2] + 0.15], [0, 1, 0.55], 0.75 - i * 0.03, 0.13, i % 2 ? CRY : CRY2, i % 3 === 0 ? GC : null);
  }
  // the head lives in its own little frame (local coords, facing -Z, turned by d.turn)
  const H = new T.Group();
  H.position.set(...loc(J, d.top));
  H.rotation.set(0.12, d.turn, 0);
  H.scale.setScalar(d.s);
  J.add(H);
  put(H, blob(0.78, 0.62, 0.85, 1), OBS3, [0, 0.05, 0.1]); // skull
  put(H, box(0.85, 0.42, 1.4), OBS, [0, 0.0, -1.0], [0.1, 0, 0]); // wedge snout
  put(H, box(0.66, 0.34, 0.55), OBS3, [0, 0.08, -1.78], [0.22, 0, 0]); // snout tip
  crystal(H, [0, 0.25, -1.85], [0, 1, -0.25], 0.55, 0.11, CRY3, GC); // nose horn
  put(H, box(0.75, 0.24, 1.35), OBS2, [0, -0.55, -0.85], [-0.38, 0, 0]); // lower jaw, open
  put(H, box(0.6, 0.1, 1.15), GM, [0, -0.3, -0.85], [-0.18, 0, 0]); // magenta throat glow
  put(H, box(0.5, 0.5, 0.12), GM, [0, -0.15, -0.25]);
  [-1, 1].forEach((sd) => {
    // eye: dark socket, narrow glowing cyan gem slit, a crystal brow plate jutting over it
    put(H, box(0.14, 0.26, 0.5), DARK, [sd * 0.42, 0.2, -0.5], [0, 0, sd * 0.25]);
    put(H, box(0.08, 0.13, 0.42), GC, [sd * 0.48, 0.2, -0.52], [0, 0, sd * 0.25]);
    put(H, box(0.32, 0.12, 0.62), CRY, [sd * 0.42, 0.42, -0.52], [0.1, 0, -sd * 0.45]);
    put(H, box(0.06, 0.06, 0.24), GW, [sd * 0.5, 0.22, -0.66]); // hot pupil
    // crystal fangs: top row + bottom row, two big sabres
    for (let k = 0; k < 5; k++) {
      spike(H, [sd * 0.32, -0.2, -0.45 - k * 0.28], [0, -1, -0.1], k === 0 ? 0.48 : 0.26 - k * 0.02, k === 0 ? 0.08 : 0.055, FANG, 4);
      spike(H, [sd * 0.27, -0.58 - k * 0.08, -0.5 - k * 0.25], [0, 1, 0.1], 0.2, 0.05, FANG, 4);
    }
    // swept-back cheek crystals + jaw spurs
    crystal(H, [sd * 0.62, 0.05, 0.0], [sd * 0.75, 0.25, 1], 1.05, 0.15, CRY2, GM);
    crystal(H, [sd * 0.55, -0.35, -0.2], [sd * 0.8, -0.35, 0.8], 0.7, 0.11, CRY3);
    // back-swept horns
    crystal(H, [sd * 0.45, 0.55, 0.05], [sd * 0.45, 0.65, 1], 1.35, 0.17, HORN, GC);
  });
  // RAZOR CRYSTAL CREST: blades fanning back over the skull, glowing cores
  for (let k = 0; k < 5; k++) crystal(H, [0, 0.55 - k * 0.05, -0.35 + k * 0.28], [0, 1, 0.7 + k * 0.15], 1.25 - k * 0.14, 0.18, k % 2 ? CRY2 : CRY, k < 3 ? GC : null);
  if (d.name === 'Head2') { // the alpha head: a jagged crown of extra crystal horns
    [-1, 1].forEach((sd) => {
      crystal(H, [sd * 0.3, 0.6, -0.35], [sd * 0.35, 1, 0.15], 1.3, 0.16, CRY3, GM);
      crystal(H, [sd * 0.6, 0.45, -0.1], [sd * 0.8, 1, 0.3], 1.0, 0.14, CRY, GC);
    });
  }
  root.updateMatrixWorld(true);
  const w = (v) => { const p = V(...v).applyMatrix4(H.matrixWorld); return [p.x, p.y, p.z]; };
  mouth[d.name] = w([0, -0.35, -1.6]);
  crown[d.name] = w([0, 1.3, 0.1]);
});
// ---- SHARD WINGS: a fan of huge crystal blades on each shoulder, glowing spines, a crystal shoulder knuckle
[-1, 1].forEach((sd) => {
  const sh = [sd * 1.25, 3.45, -0.6];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', sh, { type: 'wing', sd });
  put(W, new T.OctahedronGeometry(0.55, 0), CRY, sh);
  const wr = [sd * 3.0, 5.4, 0.5];
  limb(W, sh, wr, 0.38, 0.26, OBS3, 6); // wing arm
  put(W, new T.OctahedronGeometry(0.45, 0), CRY2, wr);
  for (let k = 0; k < 7; k++) {
    const t = (62 - k * 16) * Math.PI / 180;
    const dir = [sd * Math.cos(t), Math.sin(t), 0.5 + k * 0.1];
    blade(W, wr, dir, 5.6 - Math.abs(k - 1) * 0.55, 0.6 - k * 0.04, k % 2 ? CRY2 : CRY, k % 2 ? GM : GC);
  }
  for (let k = 0; k < 3; k++) blade(W, [sh[0] + sd * 0.4 * k, sh[1] + 0.3 * k, sh[2] + 0.2 * k], [sd * 0.5, -0.1 - k * 0.1, 1], 1.8 - k * 0.3, 0.3, CRY3, null); // trailing blades
});
// ---- ORBITING RAZOR SHARDS (spin)
const orbit = joint('Orbit', [0, 3.0, 0.4], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1, spin: 0.8 });
for (let k = 0; k < 5; k++) {
  const a = (k / 5) * Math.PI * 2 + 0.4, R = 4.6, y = 4.9 + (k % 2) * 0.8;
  const p = [Math.cos(a) * R, y, 0.4 + Math.sin(a) * R];
  const o = put(orbit, new T.OctahedronGeometry(0.42, 0), k % 2 ? CRY2 : CRY, p);
  o.scale.set(0.6, 1.6, 0.6);
  put(orbit, new T.OctahedronGeometry(0.18, 0), k % 2 ? GM : GC, p);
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
