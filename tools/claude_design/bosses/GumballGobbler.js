// META {"name":"Gumball Gobbler","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff7ac8","bg":"#2a1220","cam":[-30,14,-36],"look":[0,9,0]}
// ==== MODEL START
// CANDY'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"; it was "SUGAR STORM" - renamed GUMBALL
// GOBBLER, a creature): a living GUMBALL MACHINE. A big glass GLOBE head stuffed with colourful gumballs, a shiny red
// metal body with gold trim, the dispenser chute as a mouth: a big GOOFY GRIN of gumball teeth, a coin slot, a crank
// handle on its side it winds itself up with, stubby legs. Its eyes are two gumballs pressed against the inside of the
// glass, BOGGLING (huge pupils, crossed) - a hyper sugar-rushed face. Round it (Spin): wrapped sweets, lollipops +
// gumballs orbiting. Faces -Z, ground y = 0.
const RED = S(0xe8304a), RED2 = S(0xc0213a), GOLD = S(0xffc93c), GOLD2 = S(0xe0a020), METAL = S(0xd8d8e0), DARK = P(0x2a0a14);
const GLASS = P(0xdff6ff), GLASSRIM = S(0xffffff), G1 = S(0xff4a6a), G2 = S(0x4ad1ff), G3 = S(0xffd34a), G4 = S(0x9a5cff), G5 = S(0x5ae86a), G6 = S(0xff9a3a);
const EYEW = P(0xffffff), PUP = P(0x14081a), SHINE = G(0xffffff), PINK = S(0xff7ac8), MINT = S(0x7ff0d0), STICK = S(0xfff6f0);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
// ---- legs + base: a gold-trimmed red pedestal on four stubby legs
[[-2.6, -2.0], [2.6, -2.0], [-2.6, 2.0], [2.6, 2.0]].forEach(([x, z]) => { limb(BODY, [x, 2.4, z], [x * 1.1, 0.6, z * 1.1], 0.8, 0.9, RED2, 6); put(BODY, box(1.8, 0.6, 1.8), GOLD, [x * 1.1, 0.3, z * 1.1]); });
put(BODY, new T.CylinderGeometry(4.0, 4.6, 1.0, 8), GOLD2, [0, 2.9, 0]); // the base plate (y 2.4..3.4)
// ---- the BODY: a tapered red block (front face at z -3.0), gold trim, the coin slot, the dispenser grin
put(BODY, new T.CylinderGeometry(3.4, 4.0, 5.6, 8).rotateY(Math.PI / 8), RED, [0, 6.2, 0]); // y 3.4..9.0
put(BODY, new T.CylinderGeometry(3.6, 3.6, 0.5, 8).rotateY(Math.PI / 8), GOLD, [0, 9.25, 0]); // its gold top rim (y 9.0..9.5)
const FZ = (y) => -(3.4 + (9.0 - y) / 5.6 * 0.6) * Math.cos(Math.PI / 8); // the front face's z at height y (it tapers)
put(BODY, box(1.4, 0.3, 0.2), DARK, [0, 8.3, FZ(8.3) - 0.1]); // the coin slot
put(BODY, box(2.0, 0.6, 0.2), GOLD, [0, 8.3, FZ(8.3) - 0.05]); // ...in a gold plate
// the GOOFY GRIN: the dispenser chute as a wide mouth, its "teeth" = a row of gumballs, a gold flap lower lip
put(BODY, box(4.4, 1.9, 0.3), DARK, [0, 5.6, FZ(5.6) - 0.1]);
[G1, G2, G3, G4, G5, G6].forEach((m, i) => put(BODY, ball(0.38, 1), m, [-1.75 + i * 0.7, 6.2, FZ(6.2) - 0.35])); // gumball teeth (top row)
[G3, G5, G1, G2, G4].forEach((m, i) => put(BODY, ball(0.34, 1), m, [-1.4 + i * 0.7, 5.0, FZ(5.0) - 0.35])); // ...bottom row
put(BODY, box(4.6, 0.4, 0.9), GOLD, [0, 4.5, FZ(4.5) - 0.4], [-0.35, 0, 0]); // the chute flap = its lower lip
// the CRANK on its right side: an axle, a gold arm, a red knob
put(BODY, new T.CylinderGeometry(0.4, 0.4, 0.8, 10).rotateZ(Math.PI / 2), METAL, [3.9, 6.4, 0]);
put(BODY, box(0.4, 2.4, 0.4), GOLD, [4.4, 7.2, 0]);
put(BODY, ball(0.55, 1), RED2, [4.4, 8.5, 0]);
// ---- the GLASS GLOBE head on top: a clear sphere stuffed with gumballs, a white rim, a red cap + a little topper
const GC = [0, 13.2, 0], GR = 4.2;
put(BODY, new T.TorusGeometry(3.2, 0.35, 6, 24), GLASSRIM, [0, 9.7, 0]).rotation.x = Math.PI / 2; // its collar
// the gumballs inside (packed, filling it up to the top)
let n = 0;
for (let y = -3.2; y <= 2.6; y += 1.1) for (let a = 0; a < 6.28; a += 0.75) {
  const rr = Math.sqrt(Math.max(0, (GR - 0.9) ** 2 - y * y)) * (0.55 + 0.45 * ((n * 7) % 3) / 2);
  const p = [GC[0] + Math.cos(a + y) * rr, GC[1] + y, GC[2] + Math.sin(a + y) * rr];
  if (p[2] < -1.5 && Math.abs(p[1] - 13.6) < 1.4 && Math.abs(p[0]) < 2.6) { n++; continue; } // (room for the eyes)
  put(BODY, ball(0.8, 1), [G1, G2, G3, G4, G5, G6][n % 6], p); n++;
}
// (no glass shell: the bake makes everything solid - the packed gumballs ARE the globe)

put(BODY, new T.CylinderGeometry(2.0, 2.6, 1.0, 12), RED, [0, 16.5, 0]); // the cap, on top of the pile (y 16.0..17.0)
put(BODY, ball(0.7, 1), GOLD, [0, 17.5, 0]); // its topper
// the BOGGLING EYES: two big gumball-eyes pressed against the inside of the glass, huge crossed pupils
[-1, 1].forEach((sd) => {
  put(BODY, ball(1.15, 2), EYEW, [sd * 1.3, 13.6, -2.5]);
  const p = put(BODY, ball(0.6, 2), PUP, [sd * 1.3 - sd * 0.35, 13.4, -3.45]); p.scale.set(1, 1, 0.5); // crossed (pupils toward the middle)
  put(BODY, ball(0.18, 1), SHINE, [sd * 1.3 - sd * 0.15, 13.75, -3.62]);
});
// ---- SPIN: wrapped sweets, lollipops + gumballs orbiting it
for (let k = 0; k < 8; k++) {
  const a = k / 8 * Math.PI * 2, r = 10.5, y = 6 + (k % 3) * 3;
  const c = [Math.cos(a) * r, y, Math.sin(a) * r];
  if (k % 2) { // a lollipop
    put(SPIN, new T.CylinderGeometry(0.15, 0.15, 2.6, 6), STICK, [c[0], c[1] - 1.4, c[2]]);
    const lp = put(SPIN, new T.CylinderGeometry(1.0, 1.0, 0.35, 16), k % 4 === 1 ? PINK : MINT, c); lp.rotation.x = Math.PI / 2;
  } else { // a wrapped sweet: a ball with a twist each side
    put(SPIN, ball(0.7, 1), [G1, G3, G2, G4][k / 2 % 4], c);
    [-1, 1].forEach((sd) => { const t = put(SPIN, new T.ConeGeometry(0.5, 0.9, 5), PINK, [c[0] + sd * 1.0, c[1], c[2]]); t.rotation.z = sd * Math.PI / 2; });
  }
}
for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3; put(SPIN, ball(0.45, 1), [G1, G2, G3, G4, G5][k % 5], [Math.cos(a) * 8, 3 + (k * 5) % 12, Math.sin(a) * 8]); }
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
