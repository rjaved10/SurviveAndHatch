// META {"name":"Omega Dragon","rarity":"Mythic","egg":"Secret","anim":"Dragon","accent":"#1aff6a","bg":"#070c09","cam":[0,5.0,25],"look":[0,4.0,-0.6]}
// ==== MODEL START
// OMEGA DRAGON (MYTHIC, menacing): a stalking bone-sentinel dragon, low and broad, its long neck held low and
// forward like a predator about to strike. Obsidian-green hide under ivory bone armour split by toxic emerald
// cracks. A long wedge crocodile skull under a bone mask, narrow emerald slit eyes, a gaping jaw of bone fangs
// with a burning green throat, and behind the head its signature: a horseshoe OMEGA CROWN of bone horns. Wings
// that are fans of long bone blades with glowing edges, bone-greaved legs with black hooked claws, a long plated
// tail ending in a three-pronged bone spear, and a floating Omega sigil turning above its back.
const HIDE = S(0x1a2420), HIDE2 = S(0x10171a), HIDE3 = S(0x24302a), BONE = S(0xd6ccb4), BONE2 = S(0xa89c80), BONE3 = S(0x7a705a);
const OBS = S(0x18181d), CLAW = S(0x0d0d10), DARK = P(0x050806);
const GRN = G(0x1aff6a), GRN2 = G(0x9dffbf), HOT = G(0xe6ffee);
const crack = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, GRN, 4); };
// a flat blade: a 4-sided cone squashed flat, pointing along dir, its face toward upv
const blade = (parent, base, dir, len, w, th, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const geo = cone(w, len, 4); geo.rotateY(Math.PI / 4); geo.scale(1, 1, th / w);
  const m = new T.Mesh(geo, mat);
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(d, u).normalize();
  const z = new T.Vector3().crossVectors(x, d).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z));
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return m;
};

// ---- BODY: broad chest, barrel, hips - low and heavy
put(root, blob(1.5, 1.3, 1.45, 2), HIDE, [0, 3.45, -0.75]);
put(root, blob(1.3, 1.1, 1.6, 1), HIDE, [0, 3.2, 0.65]);
put(root, blob(1.2, 1.1, 1.05, 1), HIDE3, [0, 3.3, 1.75]);
put(root, blob(1.1, 0.5, 1.9, 1), HIDE2, [0, 2.3, 0.3]); // belly
for (let k = 0; k < 5; k++) put(root, box(1.3 - k * 0.06, 0.12, 0.38), BONE3, [0, 2.0 + k * 0.02, -0.9 + k * 0.55], [0.08, 0, 0]); // belly bone bands
// DORSAL BONE ARMOUR: overlapping plates down the spine, cracked with green, a bone spike from each
[[-1.3, 4.7, 1.0], [-0.5, 4.6, 0.95], [0.3, 4.35, 0.9], [1.1, 4.4, 0.85], [1.9, 4.3, 0.8]].forEach(([z, y, w], i) => {
  put(root, blob(w, 0.3, 0.55, 0), i % 2 ? BONE : BONE2, [0, y, z], [0.25, 0, 0]);
  crack(root, [[-w * 0.6, y + 0.2, z - 0.15], [0, y + 0.3, z + 0.05], [w * 0.6, y + 0.2, z - 0.1]], 0.045);
  spike(root, [0, y + 0.15, z], [0, 1, 0.55], 0.95 - i * 0.08, 0.2, BONE, 4);
  [-1, 1].forEach((sd) => spike(root, [sd * w * 0.7, y, z], [sd * 0.8, 0.8, 0.4], 0.5, 0.12, BONE2, 4));
});
// bone shoulder plates + hip plates, cracked
[-1, 1].forEach((sd) => {
  put(root, blob(0.75, 0.6, 0.85, 0), BONE, [sd * 1.35, 4.1, -0.85], [0, 0, -sd * 0.45]);
  crack(root, [[sd * 1.7, 4.4, -1.35], [sd * 1.9, 4.05, -0.9], [sd * 1.75, 3.7, -0.4]], 0.05);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.6 + k * 0.05), 4.45 - k * 0.12, -1.2 + k * 0.4], [sd * 0.75, 1, 0.2 + k * 0.1], 0.75 - k * 0.12, 0.16, BONE2, 4);
  put(root, blob(0.65, 0.55, 0.7, 0), BONE2, [sd * 1.15, 3.9, 1.8], [0, 0, -sd * 0.35]);
  spike(root, [sd * 1.45, 4.15, 1.85], [sd * 0.8, 0.9, 0.4], 0.5, 0.12, BONE3, 4);
  crack(root, [[sd * 1.3, 4.25, 1.45], [sd * 1.55, 3.85, 1.8], [sd * 1.4, 3.5, 2.1]], 0.045);
});
// the long low neck, bone plates on top
const NK = curvePts([[0, 4.0, -1.5], [0, 4.55, -2.4], [0, 4.5, -3.2]], 5);
chain(root, NK, 0.85, 0.62, HIDE3, 7);
NK.forEach((p, i) => { if (i > 0 && i < NK.length - 1) { put(root, blob(0.5, 0.18, 0.4, 0), BONE2, [p[0], p[1] + 0.6, p[2]], [0.3, 0, 0]); spike(root, [p[0], p[1] + 0.7, p[2]], [0, 1, 0.6], 0.5, 0.12, BONE, 4); } });

// ---- TAIL: long, plated, ending in a three-pronged bone spear
const tail = joint('Tail', [0, 3.3, 2.5], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.3 });
const tp = curvePts([[0, 3.35, 2.45], [0, 3.0, 3.6], [0.4, 2.2, 4.7], [0.2, 1.5, 5.8], [-0.3, 1.2, 6.7]], 8);
chain(tail, tp, 0.55, 0.16, HIDE, 6);
tp.forEach((p, i) => { if (i % 2 === 1 && i < 8) { put(tail, blob(0.35 - i * 0.025, 0.14, 0.3, 0), BONE2, [p[0], p[1] + 0.45 - i * 0.03, p[2]]); spike(tail, [p[0], p[1] + 0.45 - i * 0.03, p[2]], [0, 1, 0.4], 0.45 - i * 0.03, 0.11, BONE, 4); } });
const TT = tp[tp.length - 1], TD = V(TT[0] - tp[tp.length - 2][0], TT[1] - tp[tp.length - 2][1], TT[2] - tp[tp.length - 2][2]).normalize();
put(tail, blob(0.3, 0.3, 0.3, 0), BONE2, TT);
spike(tail, TT, [TD.x, TD.y, TD.z], 1.3, 0.2, BONE, 5);
[-1, 1].forEach((sd) => spike(tail, TT, [TD.x + sd * 0.7, TD.y + 0.2, TD.z], 0.8, 0.13, BONE, 4));
limb(tail, TT, [TT[0] + TD.x * 1.0, TT[1] + TD.y * 1.0, TT[2] + TD.z * 1.0], 0.05, 0.03, GRN, 4);

// ---- LEGS: thick legs in bone greaves, wide stance, black hooked claws
[[-0.95, 'F'], [1.75, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 1.1, xf = sd * 1.4;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.85, z], { type: 'leg', phase: sd });
    put(L, blob(0.7, 0.8, 0.75, 1), HIDE3, [x, 2.75, z]);
    limb(L, [x, 2.4, z], [xf, 1.2, z + (fb === 'B' ? 0.35 : -0.15)], 0.62, 0.46, HIDE, 7);
    limb(L, [xf, 1.2, z + (fb === 'B' ? 0.35 : -0.15)], [xf, 0.35, z - 0.05], 0.46, 0.4, HIDE, 7);
    put(L, blob(0.4, 0.4, 0.4, 0), BONE2, [xf, 1.2, z + (fb === 'B' ? 0.35 : -0.15)]); // knee cap
    spike(L, [xf, 1.3, z + (fb === 'B' ? 0.6 : -0.45)], fb === 'B' ? [0, 0.4, 1] : [0, 0.4, -1], 0.5, 0.12, BONE, 4);
    put(L, new T.CylinderGeometry(0.5, 0.55, 0.55, 6), BONE, [xf, 0.75, z - 0.05]); // greave
    crack(L, [[xf, 1.0, z - 0.5], [xf + sd * 0.1, 0.75, z - 0.48], [xf, 0.5, z - 0.5]], 0.04);
    put(L, blob(0.55, 0.28, 0.65, 1), HIDE2, [xf, 0.28, z - 0.15]); // foot
    [-1, 0, 1].forEach((c) => chain(L, [[xf + c * 0.3, 0.3, z - 0.55], [xf + c * 0.36, 0.3, z - 0.85], [xf + c * 0.4, 0.05, z - 1.05]], 0.12, 0.03, CLAW, 4));
  });
});

// ---- WINGS: fans of long bone blades with glowing edges, half raised
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.25, 4.55, -0.55], { type: 'wing', sd });
  const gm = new T.Group(); gm.scale.x = sd; W.add(gm);
  const g = new T.Group(); g.rotation.set(0.1, -0.55, 0.2); gm.add(g); // built for +X
  const S0 = [0, 0, 0], E = [1.6, 1.4, 0.2], Wr = [3.1, 2.3, 0.4];
  limb(g, S0, E, 0.32, 0.26, HIDE3, 6); limb(g, E, Wr, 0.26, 0.2, HIDE3, 6);
  put(g, blob(0.36, 0.36, 0.36, 0), BONE, E); put(g, blob(0.32, 0.32, 0.32, 0), BONE, Wr);
  spike(g, Wr, [0.3, 1, -0.2], 0.85, 0.16, BONE, 4); // wrist horn
  spike(g, E, [-0.1, 1, -0.2], 0.55, 0.12, BONE2, 4);
  // the blade fan: long bone scimitars fanning from wrist + forearm, each with a glowing edge
  for (let k = 0; k < 7; k++) {
    const u = k / 6;
    const base = [Wr[0] * (1 - u * 0.75), Wr[1] * (1 - u * 0.7), Wr[2] * (1 - u * 0.5)];
    const a = 0.55 - u * 1.85;
    const dir = [Math.cos(a), Math.sin(a), 0.35 + u * 0.5];
    const len = 3.6 - Math.abs(u - 0.25) * 1.9;
    blade(g, base, dir, len, 0.42, 0.09, k % 2 ? BONE2 : BONE, [0, 0, 1]);
    const d = V(...dir).normalize();
    const sideV = new T.Vector3().crossVectors(d, V(0, 0, 1)).normalize(); // leading edge
    limb(g, [base[0] + d.x * len * 0.1 + sideV.x * 0.3, base[1] + d.y * len * 0.1 + sideV.y * 0.3, base[2] + d.z * len * 0.1], [base[0] + d.x * len * 0.85 + sideV.x * 0.07, base[1] + d.y * len * 0.85 + sideV.y * 0.07, base[2] + d.z * len * 0.85], 0.045, 0.03, GRN, 4);
  }
  // a dark membrane web at the root of the fan
  put(g, blob(0.9, 0.55, 0.08, 1), HIDE2, [1.6, 1.15, 0.3], [0, 0, 0.6]);
});

// ---- HEAD: long wedge skull, bone mask, slit eyes, gaping jaw, the OMEGA CROWN
const head = joint('Head', [0, 4.5, -3.2], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.9 });
put(head, blob(0.82, 0.65, 0.95, 2), HIDE3, [0, 4.75, -3.95]); // skull
put(head, blob(0.58, 0.4, 0.95, 1), HIDE, [0, 4.55, -5.0]); // long upper snout
put(head, box(0.95, 0.2, 1.7), BONE, [0, 5.12, -4.4], [-0.12, 0, 0]); // the bone mask
put(head, box(0.55, 0.16, 0.9), BONE2, [0, 4.92, -5.3], [-0.2, 0, 0]);
crack(head, [[0, 5.24, -3.7], [0.12, 5.24, -4.2], [-0.1, 5.18, -4.7], [0, 5.08, -5.2]], 0.05);
put(head, blob(0.5, 0.17, 0.95, 1), HIDE2, [0, 3.9, -4.75], [-0.28, 0, 0]); // dropped lower jaw
put(head, box(0.7, 0.14, 1.2), GRN, [0, 4.15, -4.7], [-0.16, 0, 0]); // green glow in the open maw
put(head, blob(0.45, 0.3, 0.4, 1), HOT, [0, 4.25, -4.0]); // burning throat
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 5; k++) {
    spike(head, [sd * (0.48 - k * 0.05), 4.3, -4.25 - k * 0.32], [0, -1, -0.08], k === 1 ? 0.5 : 0.3, k === 1 ? 0.09 : 0.065, BONE, 4);
    spike(head, [sd * (0.42 - k * 0.05), 4.05 - k * 0.09, -4.3 - k * 0.3], [0, 1, 0], 0.26, 0.055, BONE, 4);
  }
  put(head, box(0.16, 0.06, 0.12), GRN2, [sd * 0.2, 4.78, -5.9], [0, 0, -sd * 0.4]); // nostril slits
  styledEye('slit', head, [sd * 0.58, 4.95, -4.5], [sd * 0.7, 0.1, -0.7], 0.27, 0x1aff6a, BONE2);
  put(head, blob(0.3, 0.45, 0.6, 0), BONE2, [sd * 0.75, 4.55, -3.9], [0, 0, -sd * 0.25]); // cheek plates
  spike(head, [sd * 0.85, 4.3, -3.7], [sd, -0.3, 0.5], 0.6, 0.13, BONE, 4);
});
// THE OMEGA CROWN: a horseshoe of bone behind the head, open at the bottom, with flared feet + radiating horns
const OC = [0, 5.35, -3.35], OR = 1.25;
const arc = [];
for (let i = 0; i <= 12; i++) {
  const a = -0.85 + (i / 12) * (Math.PI + 1.7);
  arc.push([OC[0] + Math.cos(a) * OR, OC[1] + Math.sin(a) * OR, OC[2] + 0.08 * Math.sin(a)]);
}
chain(head, arc, 0.2, 0.2, BONE, 6);
for (let i = 0; i < arc.length - 1; i++) limb(head, [arc[i][0] * 0.82, OC[1] + (arc[i][1] - OC[1]) * 0.82, arc[i][2] - 0.1], [arc[i + 1][0] * 0.82, OC[1] + (arc[i + 1][1] - OC[1]) * 0.82, arc[i + 1][2] - 0.1], 0.06, 0.06, GRN, 4);
[-1, 1].forEach((sd) => { // the omega's feet
  const e = sd < 0 ? arc[arc.length - 1] : arc[0];
  limb(head, e, [e[0] + sd * 0.75, e[1] - 0.12, e[2] + 0.1], 0.2, 0.12, BONE, 6);
  spike(head, [e[0] + sd * 0.7, e[1] - 0.12, e[2] + 0.1], [sd, 0.15, 0.2], 0.45, 0.12, BONE2, 4);
});
arc.forEach((p, i) => {
  if (i % 2 || i === 0 || i === 12) return;
  const d = [p[0] - OC[0], p[1] - OC[1], 0.35];
  spike(head, p, d, 0.85 + (i === 6 ? 0.5 : 0), 0.15, i === 6 ? BONE : BONE2, 4);
});
put(head, ball(0.2, 1), HOT, [OC[0], OC[1] + OR, OC[2] - 0.15]);

// ---- THE SIGIL: a floating omega emblem turning above its back
const SC = [0, 7.1, 0.2];
const sig = joint('Sigil', SC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.2 });
const sg = new T.TorusGeometry(0.9, 0.12, 4, 18, Math.PI * 1.55); sg.rotateZ(-Math.PI * 0.275 + Math.PI / 2 - Math.PI * 0.5);
put(sig, sg, GRN, SC, [0, 0, -0.6]);
const sg2 = new T.TorusGeometry(0.9, 0.16, 4, 18, Math.PI * 1.55); sg2.rotateZ(-Math.PI * 0.275 + Math.PI / 2 - Math.PI * 0.5);
put(sig, sg2, OBS, [SC[0], SC[1], SC[2] + 0.22], [0, 0, -0.6]);
[-1, 1].forEach((sd) => put(sig, box(0.6, 0.16, 0.16), GRN, [SC[0] + sd * 0.75, SC[1] - 0.72, SC[2]]));
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.5;
  spike(sig, [SC[0] + Math.cos(a) * 1.7, SC[1] - 0.3, SC[2] + Math.sin(a) * 1.7], [0, 1, 0], 0.8, 0.14, BONE, 4);
  put(sig, ball(0.11, 1), GRN2, [SC[0] + Math.cos(a) * 1.7, SC[1] - 0.3, SC[2] + Math.sin(a) * 1.7]);
}

// (the body was drawn too tall on its legs: lower everything but the legs so it stalks low)
const DROP = 0.6;
root.children.forEach((o) => { if (!o.userData.joint) o.position.y -= DROP; });
parts.forEach((pt) => { if (!pt.name.startsWith('Leg')) { pt.g.position.y -= DROP; pt.g.userData.joint = [pt.g.userData.joint[0], pt.g.userData.joint[1] - DROP, pt.g.userData.joint[2]]; } });

// ---- VFX (positions in final, lowered coordinates)
fx('Head', [0, 4.15 - DROP, -5.4], 'flame', { rate: 14, size: [0.45, 0.05], color: 0x1aff6a, color2: 0xc8ffd8, light: 6 });
fx('body', [0, 4.5 - DROP, 0.3], 'embers', { onPart: true, rate: 12, color: 0x1aff6a, color2: 0xb0ffc8 });
fx('Sigil', [SC[0], SC[1] - DROP, SC[2]], 'stars', { rate: 6, color: 0x9dffbf, color2: 0x1aff6a, light: 4 });
fx('body', [0, 2.6 - DROP, 0.3], 'smoke', { rate: 5, color: 0x1e2a24, color2: 0x0a0f0c });

// ---- ITS OWN TRICKS
act('Omega Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.4, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Sigil', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'Sigil', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
]);
act('Stalking Pounce', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 0.8 },
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.75, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.75, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'bump', t0: 0.8, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.55, t1: 2.0 },
]);
act('Blade Wing Spread', 2.0, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -1.0, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 1.0, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'WingN', k: 'rot', ax: [0, 1, 0], a: -0.5, c: 'hold', t0: 0.2, t1: 1.9 },
  { p: 'WingP', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'hold', t0: 0.2, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.9 },
]);
act('Spear Tail Sweep', 1.8, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'wave', f: 1.2, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.3, t1: 1.2 },
]);
// ==== MODEL END
