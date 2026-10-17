// META {"name":"Abyssal Manta","rarity":"Cosmic","egg":"Abyss","anim":"Shark","accent":"#b84dff","bg":"#07051a","cam":[0,7.5,21],"look":[0,2.6,0.8]}
// ==== MODEL START
// ABYSSAL MANTA (COSMIC, menacing): a colossal void manta gliding through the dark. A wide diamond of night-indigo
// hide whose great wing fins are a slice of the night sky - violet nebula clouds, glowing galaxy arcs and gold
// star specks - edged in violet light. Two curled cephalic HORN LOBES hook forward round a wide fanged maw that
// glows crimson from the throat; narrow crimson slit eyes and rows of pit-eyes glare from the head. A spiral
// GALAXY burns on its back over an armoured spine, a long whip tail ends in a glowing barbed stinger, and
// lantern-lights of the abyss circle it.
const HIDE = S(0x1b1238), HIDE2 = S(0x120b28), HIDE3 = S(0x2a1d52), BELLY = S(0x34305a), BELLY2 = S(0x26224a);
const NEB = S(0x45206e), NEB2 = S(0x163256), HORN = S(0x0e0a1c), HORN2 = S(0x231a3e), TOOTH = S(0xd8cfe8);
const MAW = P(0x07030c);
const GV = G(0xb84dff), GS = G(0xfff0b8), GR = G(0xff2f6a), GP = G(0xff7ae0);
const Y = 2.75; // body height (it hovers)
const hsh = (i) => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }; // deterministic
// a flat fin plate from a 2D outline (x = out to the side, z = back) lying in the XZ plane, thickness th, top at y
const plate = (parent, pts, y, th, mat) => {
  const sh = new T.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  const g = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * 0.35, bevelSize: th * 0.35, bevelSegments: 1, curveSegments: 4 });
  g.rotateX(Math.PI / 2); // shape y -> world z, depth -> world -y
  return put(parent, g, mat, [0, y, 0]);
};
const quad = (a, c, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); } return o; };

// ================= BODY: a wide flat diamond disc, belly below, armoured spine =================
put(root, blob(1.75, 0.62, 2.35, 2), HIDE, [0, Y, 0.1]);
put(root, blob(1.55, 0.3, 2.05, 1), BELLY, [0, Y - 0.38, 0.05]);
put(root, blob(1.1, 0.32, 1.6, 1), HIDE3, [0, Y + 0.42, 0.35]); // raised back
// glowing gill slits underneath (5 a side)
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) limb(root, [sd * (0.55 + k * 0.03), Y - 0.62, -0.9 + k * 0.32], [sd * (0.95 + k * 0.03), Y - 0.58, -0.85 + k * 0.32], 0.05, 0.05, GV, 4);
});
// the GALAXY on its back: a burning core with three curling arms
const GC = [0, Y + 0.72, 0.15];
put(root, ball(0.3, 1), GS, GC);
put(root, new T.TorusGeometry(0.42, 0.06, 4, 14), GV, GC, [Math.PI / 2, 0, 0]);
for (let a = 0; a < 3; a++) {
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, ang = a * 2.094 + t * 2.4, r = 0.45 + t * 0.85;
    pts.push([Math.cos(ang) * r, Y + 0.68 - t * t * 0.32, 0.15 + Math.sin(ang) * r * 1.25]);
  }
  chain(root, pts, 0.08, 0.04, a === 1 ? GP : GV, 4);
  put(root, ball(0.07, 0), GS, pts[3]);
}
// armoured spine plates + hooked spines running back to the tail
for (let i = 0; i < 4; i++) {
  const z = 1.25 + i * 0.36, y = Y + 0.55 - i * 0.12;
  put(root, box(0.6 - i * 0.08, 0.14, 0.42), i % 2 ? HORN2 : HORN, [0, y, z], [-0.15, 0, 0]);
  spike(root, [0, y + 0.05, z], [0, 1, 0.9], 0.45 - i * 0.06, 0.12, HORN, 4);
  put(root, box(0.08, 0.05, 0.3), GV, [0, y + 0.09, z - 0.12]);
}

// ================= HEAD: wide maw, cephalic horn lobes, slit eyes =================
put(root, blob(1.3, 0.62, 0.95, 1), HIDE, [0, Y + 0.05, -1.85]); // the head front
put(root, blob(0.9, 0.3, 0.55, 1), HIDE3, [0, Y + 0.5, -1.75]); // domed brow
spike(root, [0, Y + 0.72, -1.75], [0, 0.7, 1], 0.6, 0.16, HORN, 4); // brow horn
put(root, box(0.16, 0.06, 0.6), GV, [0, Y + 0.78, -1.9], [-0.35, 0, 0]);
// the maw: a wide open dark mouth, a crimson throat, fangs down from the upper lip and up from the dropped jaw
put(root, blob(1.05, 0.34, 0.5, 1), MAW, [0, Y - 0.28, -2.48]);
put(root, blob(0.62, 0.16, 0.3, 1), GR, [0, Y - 0.3, -2.55]);
put(root, blob(1.05, 0.15, 0.5, 1), BELLY2, [0, Y - 0.62, -2.42], [-0.15, 0, 0]); // dropped lower jaw
put(root, blob(1.1, 0.14, 0.38, 1), HIDE2, [0, Y - 0.02, -2.62]); // upper lip
for (let i = 0; i < 9; i++) {
  const x = -0.8 + i * 0.2, z = -2.82 + x * x * 0.22;
  spike(root, [x, Y - 0.1, z], [0, -1, -0.2], i % 2 ? 0.26 : 0.38, 0.06, TOOTH, 4);
  if (i % 2 === 0) spike(root, [x * 0.92, Y - 0.56, z + 0.08], [0, 1, -0.15], 0.24, 0.055, TOOTH, 4);
}
[-1, 1].forEach((sd) => {
  // EYES: narrow crimson slits under heavy brows on the head's flanks, and a trail of pit-eyes behind
  styledEye('slit', root, [sd * 0.72, Y + 0.42, -2.55], [sd * 0.4, 0.35, -0.85], 0.42, 0xff2f6a, HORN);
  [0, 1, 2].forEach((k) => put(root, ball(0.1 - k * 0.015, 0), k === 1 ? GP : GR, [sd * (1.12 + k * 0.17), Y + 0.32 - k * 0.05, -2.2 + k * 0.3]));
  // CEPHALIC HORN LOBES: thick, curling forward and in round the maw, glowing inner edge, a bone hook at the tip
  const hp = curvePts([[sd * 1.05, Y + 0.05, -2.05], [sd * 1.35, Y + 0.05, -2.8], [sd * 1.22, Y - 0.12, -3.45], [sd * 0.85, Y - 0.32, -3.7], [sd * 0.6, Y - 0.38, -3.45]], 8);
  chain(root, hp, 0.4, 0.11, HORN2, 6);
  for (let i = 1; i < hp.length - 2; i++) limb(root, [hp[i][0] - sd * 0.22, hp[i][1] + 0.12, hp[i][2]], [hp[i + 1][0] - sd * 0.2, hp[i + 1][1] + 0.12, hp[i + 1][2]], 0.05, 0.05, GV, 4);
  [2, 4].forEach((i) => put(root, new T.TorusGeometry(0.3 - i * 0.03, 0.05, 4, 8), HORN, hp[i], [0.2, sd * 0.4, 0]));
  spike(root, [hp[1][0] + sd * 0.25, hp[1][1] + 0.2, hp[1][2]], [sd * 0.5, 1, -0.4], 0.55, 0.12, HORN, 4); // back-hook on the lobe
  const tp = hp[hp.length - 1];
  spike(root, tp, [-sd * 0.4, -0.5, 0.6], 0.42, 0.1, TOOTH, 4);
  put(root, ball(0.1, 1), GR, [hp[hp.length - 3][0], hp[hp.length - 3][1] - 0.15, hp[hp.length - 3][2]]);
});

// ================= WING FINS (ripple): night-sky fins, nebula clouds, galaxy arcs, star specks =================
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.25, Y, -0.2], { type: 'wing', sd });
  // outline: root front -> swept leading edge -> pointed tip -> curved trailing edge -> root back
  const lead = quad([0.9, -1.75], [3.3, -1.45], [6.1, 0.75], 6);
  const trail = quad([6.1, 0.75], [3.4, 0.55], [1.0, 1.95], 6);
  const out = lead.concat(trail.slice(1)).map(([x, z]) => [sd * x, z]);
  const DH = 0.11; // dihedral: the fins sweep up toward the tips
  const m = plate(W, out, Y + 0.18, 0.3, HIDE);
  m.rotation.z = sd * DH;
  const dr = (x) => Math.abs(x) * DH; // (follow the dihedral)
  plate(W, out.map(([x, z]) => [x * 0.98, z + 0.02]), Y - 0.16, 0.08, BELLY2).rotation.z = sd * DH;
  put(W, blob(1.2, 0.36, 1.5, 1), HIDE, [sd * 1.75, Y, 0.0]); // wing root muscle
  const top = (x, z) => [sd * x, Y + 0.24 + dr(x), z];
  // nebula clouds (flat patches) on top
  [[2.4, -0.2, 0.75, 0.5, NEB], [3.6, 0.2, 0.65, 0.4, NEB2], [4.6, 0.45, 0.45, 0.28, NEB], [2.0, 0.9, 0.5, 0.35, NEB2]].forEach(([x, z, rx, rz, mat], i) => {
    put(W, flat(rx, 0.06, rz, 1), mat, top(x, z), [0, sd * (0.5 + i * 0.3), 0]);
  });
  // glowing galaxy arcs sweeping out along the fin (parallel to the leading edge) + a violet edge trim
  [[0.35, GV, 0.085], [0.95, GP, 0.065]].forEach(([inset, mat, r]) => {
    const arc = quad([1.4, -1.4 + inset], [3.4, -1.0 + inset], [5.6 - inset * 1.2, 0.62], 6).map(([x, z]) => top(x, z));
    chain(W, arc, r, r * 0.6, mat, 4);
  });
  chain(W, lead.map(([x, z]) => [sd * x, Y + 0.08 + dr(x), z - 0.05]), 0.07, 0.05, GV, 4);
  // a jagged trailing edge: dark barbs pointing back
  for (let i = 1; i < trail.length - 1; i++) spike(W, [sd * trail[i][0], Y + 0.04 + dr(trail[i][0]), trail[i][1] - 0.05], [sd * 0.25, 0, 1], 0.32, 0.08, HORN, 4);
  // gold-white STAR SPECKS scattered over the fin (deterministic)
  let n = 0;
  for (let i = 0; n < 22 && i < 90; i++) {
    const x = 1.6 + hsh(i * 3 + (sd > 0 ? 1 : 2)) * 4.0, z = -1.3 + hsh(i * 7 + 5) * 2.9;
    const zl = -1.45 + (x - 0.9) / 5.2 * 2.2 + 0.25, zt = 1.95 - (x - 1.0) / 5.1 * 1.2 - 0.25; // inside the fin?
    if (z < zl || z > zt) continue;
    n++;
    const s = new T.OctahedronGeometry(n % 4 === 0 ? 0.2 : 0.12, 0);
    put(W, s, n % 5 === 0 ? GP : GS, top(x, z), [0, hsh(i) * 3, 0]);
  }
  // a row of armour spines along the fin root
  [[1.7, -0.9], [2.3, -0.75], [2.9, -0.55]].forEach(([x, z], i) => {
    spike(W, top(x, z), [sd * 0.5, 1, 0.6], 0.45 - i * 0.08, 0.13, HORN, 4);
    put(W, ball(0.07, 0), GR, top(x + 0.12, z + 0.18));
  });
  // a glowing wing-tip barb
  spike(W, [sd * 6.0, Y + 0.12 + dr(6.0), 0.7], [sd * 1, 0, 0.35], 0.55, 0.1, GV, 4);
  // small pelvic fins at the back
  limb(W, [sd * 0.9, Y - 0.35, 1.9], [sd * 1.45, Y - 0.45, 2.5], 0.22, 0.06, HIDE2, 5);
});

// ================= TAIL (lashes): a long whip with spines and a glowing barbed stinger =================
const tail = joint('Tail', [0, Y, 2.3], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.6 });
const tp = curvePts([[0, Y + 0.05, 2.2], [0, Y + 0.05, 3.4], [0, Y - 0.2, 4.6], [0, Y + 0.1, 5.7], [0, Y + 0.5, 6.5]], 12);
chain(tail, tp, 0.32, 0.07, HIDE2, 5);
for (let i = 2; i < 10; i += 2) spike(tail, tp[i], [0, 1, 0.8], 0.35 - i * 0.02, 0.07, HORN, 4);
[3, 6, 9].forEach((i) => put(tail, new T.TorusGeometry(0.27 - i * 0.018, 0.04, 4, 8), GV, tp[i], [0, 0, 0]));
const TB = tp[tp.length - 1];
spike(tail, TB, [0, 0.4, 1], 0.85, 0.16, GR, 5); // the glowing barb
[-1, 1].forEach((sd) => spike(tail, [TB[0], TB[1], TB[2] + 0.15], [sd * 0.7, 0.2, -0.6], 0.32, 0.07, HORN, 4)); // back-hooks
put(tail, ball(0.18, 1), GP, TB);

// ================= ABYSS LIGHTS (orbit): lantern-lights with comet trails circling it =================
const OC = [0, Y + 0.5, 0.6];
const orbit = joint('Orbit', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
let L0 = null;
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.5, R = 6.9;
  const p = (da, dr) => [Math.cos(a - da) * (R + dr), OC[1] + 0.9 + Math.sin(a * 2) * 0.45, OC[2] + Math.sin(a - da) * (R + dr)];
  const c = p(0, 0);
  if (!k) L0 = c;
  put(orbit, ball(0.38, 1), k % 2 ? GS : GV, c);
  const cage = new T.OctahedronGeometry(0.6, 0);
  put(orbit, cage, HORN, c, [0.3, a, 0.5]).scale.set(0.55, 1.25, 0.55);
  put(orbit, ball(0.15, 0), k % 2 ? GV : GP, p(-0.07, 0)); // (leading spark)
  [0.09, 0.17, 0.25].forEach((da, j) => put(orbit, ball(0.2 - j * 0.05, 0), k % 2 ? GS : GV, p(da, 0)));
}

// ================= VFX (5) =================
fx('body', [0, Y, 0.1], 'aura', { onPart: true, color: 0x7a2aff, color2: 0x12062e, rate: 4, size: [1.6, 2.6] });
fx('WingN', [-3.5, Y + 0.2, 0], 'stars', { onPart: true, color: 0xfff0b8, color2: 0xb84dff, rate: 7 });
fx('WingP', [3.5, Y + 0.2, 0], 'stars', { onPart: true, color: 0xfff0b8, color2: 0xb84dff, rate: 7 });
fx('body', [0, Y - 0.25, -2.6], 'bubbles', { color: 0xff7ab0, color2: 0xff2f6a, rate: 6, light: 6 });
fx('Tail', [TB[0], TB[1] + 0.3, TB[2] + 0.6], 'sparks', { color: 0xff2f6a, color2: 0xff7ae0, rate: 8, speed: [1.2, 2.4], light: 4 });

// ================= ITS OWN TRICKS =================
act('Void Glide', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.55, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.55, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 0.8, t0: 0, t1: 2.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.6, t0: 0, t1: 2.4 },
]);
act('Abyss Breach', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 1.3 },
  { p: 'body', k: 'lift', a: 1.8, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.2 },
]);
act('Whip Sting', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: -0.9, c: 'bump', t0: 0.2, t1: 0.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0.6, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 1.0, t1: 1.6 },
]);
act('Eclipse Rise', 2.6, [
  { p: 'body', k: 'lift', a: 1.4, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.1, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.1, t1: 2.4 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 5, t0: 0.4, t1: 2.2 },
]);
// ==== MODEL END
