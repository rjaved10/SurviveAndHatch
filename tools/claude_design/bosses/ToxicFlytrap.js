// META {"name":"Toxic Flytrap","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#9dff3d","bg":"#0f1a10","cam":[-30,14,-36],"look":[0,9,0]}
// ==== MODEL START
// JUNGLE'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"; it was "ACID RAIN" - renamed TOXIC
// FLYTRAP, a creature): a giant carnivorous plant that uprooted itself. A bulb of roots + leaves it scuttles on, a
// thick stem, a HUGE flytrap head - two jaws gaping wide, rows of thorny teeth, a glowing acid-green throat dripping
// acid - and a DERPY face: two googly eyes on stalks, each looking a different way, a lolling tongue. Two smaller
// snapping heads on side vines. Round it (Spin): flies buzzing round it + glowing spores drifting. Faces -Z.
const LEAF = S(0x3c9a2e), LEAF2 = S(0x2c7a22), LEAF3 = S(0x5cc23e), STEM = S(0x4a7a2a), ROOT = S(0x6b4a2a), ROOT2 = S(0x8a6238);
const JAW = S(0xc9314f), JAW2 = S(0xa52240), JAWIN = S(0xff7a9a), TOOTH = P(0xf3f0d0), ACID = G(0x9dff3d), ACID2 = G(0xd6ff5a);
const EYEW = P(0xffffff), PUP = P(0x101010), TONGUE = S(0xe0507a), FLY = P(0x1c1c22), WING = P(0xd8f0ff), SPORE = G(0xe8ff7a), SPOT = S(0xf2e34a);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
// ---- the base: a bulb of roots it scuttles on, big leaves fanning out
put(BODY, blob(3.2, 2.0, 3.0, 1), ROOT, [0, 2.2, 0.4]);
for (let k = 0; k < 7; k++) { // roots splayed out like legs
  const a = k / 7 * Math.PI * 2;
  chain(BODY, [[Math.cos(a) * 2.2, 2.0, Math.sin(a) * 2.0 + 0.4], [Math.cos(a) * 4.0, 1.4, Math.sin(a) * 3.6 + 0.4], [Math.cos(a) * 5.0, 0.2, Math.sin(a) * 4.6 + 0.4]], 0.5, 0.15, k % 2 ? ROOT : ROOT2, 5);
}
for (let k = 0; k < 6; k++) { // big leaves fanning out round the base
  const a = k / 6 * Math.PI * 2 + 0.3;
  const lf = put(BODY, blob(2.6, 0.25, 1.1, 1), k % 2 ? LEAF : LEAF2, [Math.cos(a) * 3.8, 3.4, Math.sin(a) * 3.4 + 0.4]);
  lf.rotation.set(0, -a, 0.4); lf.rotateX(0);
}
// ---- the stem: thick, curving up + forward, leaves on it
chain(BODY, [[0, 3.6, 0.4], [0, 6.4, 0.8], [0, 9.0, 0.2], [0, 10.6, -1.0]], 1.1, 0.95, STEM, 8);
[[1.3, 6.4, 0.8, 0.5], [-1.3, 8.4, 0.6, -0.5]].forEach(([x, y, z, r]) => { const lf = put(BODY, blob(1.6, 0.2, 0.7, 1), LEAF3, [x, y, z]); lf.rotation.set(0, 0, r); });
// ---- the TRAP HEAD: two clam-shell jaws hinged at the back, GAPING open in a wide V; pink insides, thorny teeth
// along both rims pointing at each other, the glowing acid throat between them
const HINGE = [0, 11.6, 0.6], R = 3.4;
const shell = (upper) => {
  const ang = upper ? 0.85 : -0.3; // how far each jaw is swung open (up / down) from flat
  const m = new T.Matrix4().makeTranslation(HINGE[0], HINGE[1], HINGE[2]).multiply(new T.Matrix4().makeRotationX(ang));
  const g = new T.SphereGeometry(R, 14, 7, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2);
  g.scale(1.1, 0.5, 1); g.translate(0, 0, -R); g.applyMatrix4(m);
  put(BODY, g, upper ? JAW : JAW2, [0, 0, 0]);
  const inside = new T.CylinderGeometry(R * 1.02, R * 1.02, 0.12, 18); inside.scale(1.08, 1, 0.98); inside.translate(0, upper ? -0.07 : 0.07, -R); inside.applyMatrix4(m);
  put(BODY, inside, JAWIN, [0, 0, 0]);
  // teeth along the rim (front half), pointing across the gap
  for (let k = 0; k < 11; k++) {
    const a = (k / 10 - 0.5) * Math.PI * 1.1;
    const rim = new T.Vector3(Math.sin(a) * R * 1.1, 0, -R - Math.cos(a) * R).applyMatrix4(m);
    const dir = new T.Vector3(0, upper ? -1 : 1, 0).applyMatrix4(new T.Matrix4().makeRotationX(ang));
    if (upper || k % 2 === 0) spike(BODY, [rim.x, rim.y, rim.z], [dir.x, dir.y, dir.z], upper ? 1.1 : 0.85, 0.22, TOOTH, 4);
  }
  // spots on its outside
  [[-1.4, 0.55], [1.2, 0.45], [0.1, 0.75]].forEach(([x, u]) => {
    const p = new T.Vector3(x, upper ? R * 0.5 * u : -R * 0.5 * u, -R * (1 - u * 0.2)).applyMatrix4(m);
    put(BODY, ball(0.36, 1), SPOT, [p.x, p.y + (upper ? 0.15 : -0.15), p.z]);
  });
};
shell(true);
shell(false);
put(BODY, ball(1.3, 1), ACID, [0, 11.9, -1.6]); // the glowing acid throat, deep in the gap
// the TONGUE lolling out over the lower lip, dripping acid
chain(BODY, [[0, 11.6, -2.0], [0.2, 11.0, -4.6], [0.6, 9.8, -6.4], [0.9, 8.8, -6.8]], 0.55, 0.35, TONGUE, 6);
[[0.9, 8.8, -6.6], [-1.6, 10.2, -5.6], [1.9, 10.0, -5.4]].forEach(([x, y, z], i) => { const d = put(BODY, ball(0.28 - i * 0.04, 1), ACID2, [x, y, z]); d.scale.set(1, 1.5, 1); }); // drips
// the DERPY face: googly eyes on stalks off the top of the upper jaw, each looking a different way
[[-1, [-0.35, 0.15]], [1, [0.3, -0.3]]].forEach(([sd, [px, py]]) => {
  const top = [sd * 1.4, 14.6, -0.2], eyeC = [sd * 2.2, 17.4, -0.6];
  chain(BODY, [top, [sd * 1.9, 16.0, -0.3], [eyeC[0], eyeC[1] - 0.8, eyeC[2]]], 0.3, 0.24, STEM, 5);
  put(BODY, ball(1.05, 2), EYEW, eyeC); // the eyeball
  const pu = put(BODY, ball(0.45, 2), PUP, [eyeC[0] + px, eyeC[1] + py, eyeC[2] - 0.9]); pu.scale.set(1, 1, 0.5); // pupils looking different ways
  put(BODY, ball(0.14, 1), EYEW, [eyeC[0] + px + 0.18, eyeC[1] + py + 0.18, eyeC[2] - 1.1]);
});
// ---- two smaller SNAPPING heads on side vines
[-1, 1].forEach((sd) => {
  const c = [sd * 5.6, 9.0, -1.0];
  chain(BODY, [[sd * 0.8, 7.0, 0.6], [sd * 3.2, 8.4, 0.8], [sd * 4.8, 8.8, -0.2], [c[0], c[1], c[2] + 0.8]], 0.4, 0.3, STEM, 6);
  const u = put(BODY, new T.SphereGeometry(1.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), JAW, [c[0], c[1] + 0.15, c[2]]); u.rotation.x = -0.6;
  const l = put(BODY, new T.SphereGeometry(1.3, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), JAW2, [c[0], c[1] - 0.15, c[2]]); l.rotation.x = 0.3;
  for (let k = 0; k < 5; k++) { const a = (k / 4 - 0.5) * 2.2; spike(BODY, [c[0] + Math.sin(a) * 1.3, c[1] + 0.5, c[2] - Math.cos(a) * 1.2], [0, -1, 0], 0.5, 0.12, TOOTH, 4); }
  put(BODY, ball(0.45, 1), ACID, [c[0], c[1], c[2] + 0.2]);
});

// ---- SPIN: flies buzzing round it (body + 2 wings), glowing spores drifting
for (let k = 0; k < 8; k++) {
  const a = k / 8 * Math.PI * 2, r = 9.5 + (k % 2) * 1.2, y = 9 + Math.sin(a * 3) * 2.2;
  const c = [Math.cos(a) * r, y, Math.sin(a) * r];
  put(SPIN, blob(0.45, 0.35, 0.6, 1), FLY, c);
  [-1, 1].forEach((sd) => put(SPIN, box(0.7, 0.06, 0.35), WING, [c[0] + sd * 0.45, c[1] + 0.3, c[2]], [0, 0, sd * 0.4]));
}
for (let k = 0; k < 12; k++) {
  const a = k / 12 * Math.PI * 2 + 0.2;
  put(SPIN, ball(0.3, 1), SPORE, [Math.cos(a) * (7 + (k % 3)), 6 + (k * 5) % 9, Math.sin(a) * (7 + (k % 3))]);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
