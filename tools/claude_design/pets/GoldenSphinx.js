// META {"name":"Golden Sphinx","rarity":"Mythic","egg":"Desert","anim":"Cat","accent":"#2affe0","bg":"#1a1208","cam":[0,4.6,20],"look":[0,4.0,0]}
// ==== MODEL START
// GOLDEN SPHINX (MYTHIC, menacing): the tomb guardian. A burnished-gold war-lion standing tall and proud, chest
// out, wearing a striped gold-and-lapis royal headdress whose lappets frame a snarling lion face: narrow
// turquoise cat eyes under a heavy gold brow, an open jaw of ivory fangs with a turquoise curse-light throat,
// black ram horns sweeping back from the crown and a rearing cobra on its forehead. A broad jewelled collar,
// gold armour carved with glowing glyph runes, black-gold claws. Bladed falcon wings rise from its shoulders, a
// SCORPION TAIL arcs over its back with a glowing stinger, and a sun disc of blade rays spins above it.
const HIDE = S(0x93601a), HIDE2 = S(0x5e3c10), HIDE3 = S(0xa8701e), GOLD = S(0xf2c23a), GOLD2 = S(0xb8841c);
const LAP = S(0x1c2a6e), LAP2 = S(0x111a48), HORN = S(0x1c1814), CLAW = S(0x15110c), FANG = S(0xeee2c4);
const MANE = S(0x5a3410), MANE2 = S(0x3e230a), DARK = P(0x070503);
const TQ = G(0x2affe0), TQ2 = G(0xb8fff4), SUN = G(0xffc83a), SUN2 = G(0xfff0a8);
// a flat blade feather from base along dir, its flat face towards upv
const feather = (parent, base, dir, len, wid, mat, upv) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = new T.Mesh(blob(wid, 0.07, len / 2, 0), mat);
  const q = loc(parent, base);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  const u = V(upv[0], upv[1], upv[2]).normalize();
  const x = new T.Vector3().crossVectors(u, d).normalize();
  const y = new T.Vector3().crossVectors(d, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, d));
  parent.add(m);
  return m;
};
// a little glowing glyph (an eye-and-bar rune) on a surface facing n
const glyph = (parent, at, n, s) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(n[0], n[1], n[2]).normalize());
  parent.add(g);
  const m = (geo, x, y, rz) => { const k = new T.Mesh(geo, TQ); k.position.set(x, y, 0); k.rotation.z = rz || 0; g.add(k); };
  m(box(s * 0.9, s * 0.12, s * 0.1), 0, s * 0.3);
  m(box(s * 0.12, s * 0.7, s * 0.1), 0, -s * 0.1);
  m(box(s * 0.45, s * 0.12, s * 0.1), s * 0.18, -s * 0.42, 0.5);
  return g;
};
// ---- BODY: tall proud lion - deep chest raised high, lean waist, strong haunches
put(root, blob(1.15, 1.0, 1.75, 2), HIDE, [0, 2.75, 0.45]);
put(root, blob(1.25, 1.3, 1.05, 2), HIDE, [0, 3.25, -0.95]); // deep raised chest
put(root, blob(0.85, 0.45, 1.3, 1), HIDE2, [0, 1.95, 0.35]); // belly
[-1, 1].forEach((sd) => put(root, blob(0.75, 0.95, 0.95, 1), HIDE3, [sd * 0.62, 2.75, 1.45])); // haunches
// mane: a ruff of dark bronze spikes round the neck + chest
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const c = [Math.cos(a) * 0.95, 3.95 + Math.sin(a) * 0.85, -1.15];
  spike(root, c, [Math.cos(a) * 0.9, Math.sin(a) * 0.7, 0.6], 0.85, 0.3, k % 2 ? MANE : MANE2, 4);
}
// GOLD BACK ARMOUR: a saddle plate + segmented plates down the spine, carved with glowing glyphs
put(root, blob(1.25, 0.42, 1.25, 1), GOLD2, [0, 3.65, 0.35]);
put(root, blob(1.15, 0.36, 1.15, 1), GOLD, [0, 3.75, 0.35]);
[-1, 1].forEach((sd) => {
  const fl = put(root, box(0.16, 1.0, 1.9), LAP, [sd * 1.18, 3.05, 0.4], [0, 0, sd * 0.32]); // lapis skirt panels
  for (let k = 0; k < 3; k++) put(root, box(0.18, 0.12, 1.92), GOLD, [sd * (1.1 + k * 0.06), 3.45 - k * 0.38, 0.4], [0, 0, sd * 0.32]);
  glyph(root, [sd * 1.32, 3.05, 0.0], [sd, 0.25, 0], 0.5);
  glyph(root, [sd * 1.32, 3.05, 0.85], [sd, 0.25, 0], 0.5);
});
// obelisk spines down the back (gold with turquoise tips)
[[-0.15, 4.1, 0.75], [0.5, 4.05, 0.65], [1.15, 3.85, 0.55], [1.75, 3.5, 0.45]].forEach(([z, y, l]) => {
  spike(root, [0, y - 0.1, z], [0, 1, 0.35], l, 0.18, GOLD, 4);
  spike(root, [0, y - 0.1 + l * 0.75, z + l * 0.26], [0, 1, 0.35], l * 0.3, 0.08, TQ, 4);
});
// the BROAD JEWELLED COLLAR over the chest: rings of gold, lapis + turquoise beads
const collar = (y, z, rx, ry, mat, w) => {
  const pts = [];
  for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.05 + 0.9 * k / 10); pts.push([Math.cos(a) * rx, y - Math.sin(a) * ry, z - Math.sin(a) * 0.35]); }
  chain(root, pts, w, w, mat, 5);
};
collar(4.25, -1.55, 1.12, 0.65, GOLD, 0.13);
collar(4.25, -1.6, 1.22, 0.92, LAP, 0.13);
collar(4.25, -1.65, 1.3, 1.18, GOLD, 0.12);
for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + 0.8 * k / 8); put(root, ball(0.12, 1), TQ, [Math.cos(a) * 1.33, 4.25 - Math.sin(a) * 1.38, -1.68 - Math.sin(a) * 0.38]); }
// neck
limb(root, [0, 3.7, -1.2], [0, 4.55, -1.75], 0.75, 0.62, HIDE, 8);
// ---- LEGS: lion legs in gold bracers with lapis bands, huge paws with black-gold claws
[[-1.25, 'F', 1.0], [1.5, 'B', 0.95]].forEach(([z, fb, s]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.82, xf = sd * 0.92, zf = z - 0.2;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 2.55, z], { type: 'leg', phase: sd });
    if (fb === 'B') put(L, blob(0.6, 0.85, 0.8, 1), HIDE3, [x, 2.15, z + 0.1]);
    limb(L, [x, 2.55, z], [xf, 0.45, zf], 0.48 * s, 0.36 * s, HIDE, 7);
    put(L, new T.CylinderGeometry(0.43, 0.46, 0.55, 7), GOLD, [xf * 0.99, 0.95, zf + 0.04]); // bracer
    put(L, new T.CylinderGeometry(0.48, 0.48, 0.12, 7), LAP, [xf * 0.99, 1.15, zf + 0.04]);
    put(L, new T.CylinderGeometry(0.48, 0.48, 0.12, 7), LAP, [xf * 0.99, 0.75, zf + 0.04]);
    glyph(L, [xf * 0.99, 0.95, zf - 0.42], [0, 0, -1], 0.3);
    put(L, blob(0.55, 0.3, 0.7, 1), HIDE2, [xf, 0.3, zf - 0.2]); // paw
    [-1, 0, 1].forEach((c) => {
      put(L, ball(0.2, 1), HIDE3, [xf + c * 0.3, 0.22, zf - 0.72]);
      spike(L, [xf + c * 0.3, 0.22, zf - 0.85], [c * 0.15, -0.5, -1], 0.42, 0.11, CLAW, 4);
    });
  });
});
// ---- SCORPION TAIL: armoured gold segments arcing up over the back, turquoise joints, a glowing stinger
const tail = joint('Tail', [0, 2.9, 2.1], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 1.6 });
const tp = curvePts([[0, 2.9, 2.1], [0, 3.6, 3.0], [0, 5.0, 3.35], [0, 6.15, 2.7], [0, 6.55, 1.6], [0, 6.2, 0.95]], 9);
for (let i = 0; i < tp.length - 1; i++) {
  const r = 0.42 - i * 0.03;
  limb(tail, tp[i], tp[i + 1], r, r * 0.92, i % 2 ? GOLD2 : GOLD, 7);
  put(tail, ball(r * 0.82, 1), TQ, tp[i + 1]);
  const d = V(tp[i + 1][0] - tp[i][0], tp[i + 1][1] - tp[i][1], tp[i + 1][2] - tp[i][2]).normalize();
  const out = V(0, -d.z, d.y); // outward (away from the back) for spines
  if (i % 2 === 0) spike(tail, [tp[i][0], tp[i][1] + out.y * r * 0.8, tp[i][2] + out.z * r * 0.8], [0, out.y, out.z], 0.38, 0.11, HORN, 4);
}
const ST = tp[tp.length - 1];
put(tail, blob(0.42, 0.38, 0.5, 1), GOLD, [ST[0], ST[1] - 0.05, ST[2] - 0.2]); // venom bulb
put(tail, blob(0.25, 0.22, 0.3, 1), TQ, [ST[0], ST[1] - 0.18, ST[2] - 0.25]);
const sting = curvePts([[ST[0], ST[1] - 0.15, ST[2] - 0.55], [0, ST[1] - 0.35, ST[2] - 1.05], [0, ST[1] - 0.85, ST[2] - 1.25]], 4);
chain(tail, sting, 0.18, 0.04, HORN, 5);
spike(tail, sting[sting.length - 1], [0, -1, -0.25], 0.3, 0.06, TQ2, 4);
// ---- WINGS: bladed falcon wings raised up + back from the shoulders, gold with lapis tips + turquoise edges
[-1, 1].forEach((sd) => {
  const S0 = [sd * 0.95, 3.85, -0.45];
  const W = joint(sd < 0 ? 'WingN' : 'WingP', S0, { type: 'wing', sd });
  const E = [sd * 1.85, 4.85, 0.15], WR = [sd * 2.25, 6.0, 0.85];
  chain(W, [S0, E, WR], 0.36, 0.2, GOLD2, 6);
  put(W, ball(0.26, 1), GOLD, E);
  put(W, ball(0.2, 1), TQ, WR);
  const up = [sd, 0.05, -0.2];
  for (let k = 0; k < 7; k++) { // primaries: a fan of long blade feathers from the wrist
    const a = k / 6;
    const dir = [sd * (0.25 + a * 0.25), 1.0 - a * 0.85, 0.35 + a * 1.0];
    const len = 2.6 - Math.abs(a - 0.35) * 1.2;
    const base = [WR[0] - sd * a * 0.1, WR[1] - a * 0.45, WR[2] + a * 0.2];
    feather(W, base, dir, len, 0.32, k % 2 ? GOLD : GOLD2, up);
    const d = V(...dir).normalize();
    feather(W, [base[0] + d.x * len * 0.62, base[1] + d.y * len * 0.62, base[2] + d.z * len * 0.62], dir, len * 0.42, 0.3, LAP, up);
    limb(W, [base[0] + d.x * len * 0.15 + sd * 0.06, base[1] + d.y * len * 0.15, base[2] + d.z * len * 0.15], [base[0] + d.x * len * 0.95 + sd * 0.06, base[1] + d.y * len * 0.95, base[2] + d.z * len * 0.95], 0.035, 0.03, TQ, 3);
  }
  for (let k = 0; k < 5; k++) { // secondaries hanging back off the arm
    const u = (k + 0.5) / 5;
    const base = [S0[0] + (WR[0] - S0[0]) * u, S0[1] + (WR[1] - S0[1]) * u, S0[2] + (WR[2] - S0[2]) * u];
    feather(W, base, [sd * 0.15, -0.35, 1], 1.7 - u * 0.4, 0.3, k % 2 ? GOLD2 : LAP, up);
  }
});
// ---- HEAD: snarling lion face framed by a striped royal headdress, black ram horns, a rearing cobra
const head = joint('Head', [0, 4.5, -1.7], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
const HC = [0, 4.95, -2.15];
put(head, blob(0.82, 0.8, 0.85, 2), HIDE, HC);
put(head, blob(0.62, 0.38, 0.52, 1), HIDE3, [0, 4.62, -2.8]); // muzzle
put(head, blob(0.26, 0.12, 0.16, 1), DARK, [0, 4.86, -3.28], [0.3, 0, 0]); // nose
put(head, box(0.22, 0.12, 0.5), HIDE2, [0, 5.02, -3.05], [0.35, 0, 0]); // nose ridge
put(head, blob(0.48, 0.18, 0.5, 1), HIDE2, [0, 4.0, -2.75], [-0.35, 0, 0]); // dropped lower jaw
put(head, box(0.62, 0.12, 0.62), TQ, [0, 4.25, -2.75], [-0.2, 0, 0]); // curse-light in the open mouth
put(head, blob(0.32, 0.2, 0.25, 1), TQ2, [0, 4.32, -2.4]);
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.3, 4.42, -3.05], [0, -1, -0.1], 0.5, 0.09, FANG, 4); // big upper fangs
  spike(head, [sd * 0.16, 4.42, -3.2], [0, -1, -0.1], 0.25, 0.05, FANG, 4);
  spike(head, [sd * 0.25, 4.1, -3.0], [0, 1, 0], 0.28, 0.06, FANG, 4);
  styledEye('cat', head, [sd * 0.4, 5.12, -2.8], [sd * 0.5, 0.05, -1], 0.36, 0x2affe0, GOLD);
  // muzzle scowl creases
  put(head, box(0.32, 0.06, 0.08), HIDE2, [sd * 0.28, 4.98, -3.2], [0, 0, sd * 0.5]);
});
// THE HEADDRESS: a gold crown cap, striped lappets hanging either side to the chest, a braid down the back
put(head, blob(0.98, 0.5, 1.0, 1), GOLD, [0, 5.55, -2.05]);
put(head, box(1.85, 0.2, 0.25), LAP, [0, 5.38, -2.92], [0.15, 0, 0]); // brow band
put(head, box(1.95, 0.1, 0.28), GOLD, [0, 5.24, -2.9], [0.15, 0, 0]);
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 6; k++) {
    const y = 5.25 - k * 0.32, w = 0.85 + k * 0.08;
    put(head, box(0.2, 0.32, w), k % 2 ? LAP : GOLD, [sd * (0.95 + k * 0.07), y, -2.0 - k * 0.04], [0, 0, sd * 0.12]);
  }
  put(head, box(0.22, 0.14, 1.25), GOLD2, [sd * 1.36, 3.35, -2.25], [0, 0, sd * 0.12]); // lappet hem
  // swept-back black ram horns curling out of the crown
  const hp = curvePts([[sd * 0.65, 5.7, -1.85], [sd * 1.35, 6.05, -1.45], [sd * 1.75, 5.75, -0.85], [sd * 1.65, 5.2, -0.75], [sd * 1.45, 5.0, -1.25]], 7);
  chain(head, hp, 0.28, 0.08, HORN, 6);
  limb(head, [hp[1][0], hp[1][1] + 0.22, hp[1][2]], [hp[3][0], hp[3][1] + 0.12, hp[3][2]], 0.04, 0.04, TQ, 3);
});
for (let k = 0; k < 4; k++) put(head, box(1.0 - k * 0.12, 0.28, 0.3), k % 2 ? LAP : GOLD, [0, 5.15 - k * 0.3, -1.25 + k * 0.1]); // braid
// the rearing cobra on the brow: gold hood, turquoise eyes, fangs
const cb = curvePts([[0, 5.45, -2.92], [0, 5.85, -3.05], [0, 6.25, -2.95]], 4);
chain(head, cb, 0.12, 0.1, GOLD, 5);
put(head, blob(0.32, 0.36, 0.08, 1), LAP, [0, 6.15, -2.92]);
put(head, blob(0.36, 0.4, 0.06, 1), GOLD, [0, 6.15, -2.86]);
put(head, blob(0.15, 0.12, 0.2, 1), GOLD, [0, 6.42, -3.05]);
[-1, 1].forEach((sd) => put(head, box(0.06, 0.04, 0.04), TQ, [sd * 0.07, 6.46, -3.22]));
spike(head, [0, 6.36, -3.2], [0, -1, -0.4], 0.12, 0.03, FANG, 3);
// ---- THE SUN DISC: a ring of gold blade rays spinning high above, a blazing core
const SC = [0, 7.6, -0.4];
const sun = joint('Sun', SC, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 1.1 });
put(sun, new T.CylinderGeometry(0.62, 0.62, 0.22, 10), SUN, SC, [Math.PI / 2, 0, 0]);
put(sun, ball(0.32, 1), SUN2, [SC[0], SC[1], SC[2] - 0.15]);
put(sun, new T.TorusGeometry(0.8, 0.1, 4, 14), GOLD, SC);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * Math.PI * 2;
  const b = [SC[0] + Math.cos(a) * 0.85, SC[1] + Math.sin(a) * 0.85, SC[2]];
  spike(sun, b, [Math.cos(a) + Math.sin(a) * 0.35, Math.sin(a) - Math.cos(a) * 0.35, 0], 1.0, 0.2, k % 2 ? GOLD2 : GOLD, 4);
  spike(sun, b, [Math.cos(a) + Math.sin(a) * 0.35, Math.sin(a) - Math.cos(a) * 0.35, 0], 0.75, 0.08, TQ, 4);
}
// ---- VFX
fx('Sun', [SC[0], SC[1], SC[2] - 0.2], 'glitter', { rate: 12, color: 0xffc83a, color2: 0xfff0a8, light: 6 });
fx('Tail', [0, sting[sting.length - 1][1] - 0.2, sting[sting.length - 1][2] - 0.05], 'drip', { rate: 5, color: 0x2affe0, color2: 0x0aa08a, light: 4 });
fx('body', [0, 3.2, 0.3], 'embers', { onPart: true, rate: 10, color: 0x2affe0, color2: 0xb8fff4 });
fx('body', [0, 0.2, 0.2], 'smoke', { rate: 5, size: [0.5, 1.6], speed: [0.3, 0.7], color: 0xc9a46a, color2: 0x7a6040 });
// ---- ITS OWN TRICKS
act('Riddle Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'Sun', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Scorpion Sting', 1.8, [
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'bump', t0: 0.55, t1: 1.15 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 6, t0: 1.1, t1: 1.8 },
]);
act('Sun Wings', 2.4, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 2, t0: 0.3, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'wave', f: 2, t0: 0.3, t1: 2.2 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0.2, t1: 2.2 },
  { p: 'Sun', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.4 },
  { p: 'Sun', k: 'rot', ax: [0, 0, 1], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Pharaoh Pounce', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.55, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.55, t1: 1.25 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.9, t1: 1.6 },
]);
// ==== MODEL END
