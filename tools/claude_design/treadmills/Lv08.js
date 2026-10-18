// META {"name":"Treadmill Lv8 Army","rarity":"Kit","egg":"Treadmill","anim":"Kit","accent":"#ff3a24","bg":"#1c2214","cam":[13,9,15],"look":[0,3.5,0]}
// ==== MODEL START
ZF_PAD = 0.012; // (anti-flicker - keep this line)
// TREADMILL LV8 ARMY: an olive-drab tank of a treadmill. The side pods are TANK TRACKS (rubber track, road wheels,
// armour fenders splashed with camo), the console is an armoured bunker with a red siren on the roof, amber
// beacons and a whip radio antenna, ammo crates + sandbags ride on the back fenders and an exhaust stack smokes.
const OLV = S(0x5f6d36), OLV2 = S(0x434d26), CAM1 = S(0x8a9a52), CAM2 = S(0x2f3520), CAM3 = S(0xa8956a),
  STEEL = S(0x5a5f64), DST = S(0x2e3135), RUB = S(0x1f2022), CRATE = S(0x8f6a38), CRATE2 = S(0x684b25),
  SAND = S(0xb8a272), STEN = S(0xe6d79a);
const GA = joint('GlowA', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // red: siren, tail lights
const GB = joint('GlowB', [0, 0, 0], { type: 'move', axis: [0, 1, 0], amp: 0, speed: 1 }); // amber: beacons, headlamps
const RED = G(0xff3424), AMB = G(0xffb02a);
const B = (mat, sx, sy, sz, p, rot, par) => put(par || root, box(sx, sy, sz), mat, p, rot);
const cylX = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateZ(Math.PI / 2); return g; };
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 10); g.rotateX(Math.PI / 2); return g; };
const cyl = (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg || 10);
const starGeo = (r, d) => { // a flat 5-point star facing +Z
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r;
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
const TILT = -0.349; /* (the live screen leans its top away from the runner, -Z) */ // the screen's 20 deg lean
const SN = [0, -Math.sin(TILT), Math.cos(TILT)]; // the screen's facing normal

// ---------- BASE: skid, deck, belt rollers ----------
B(DST, 7.8, 0.24, 13.6, [0, 0.14, 0]);
B(OLV2, 4.9, 0.56, 11.8, [0, 0.42, 0.1]);
[-5.75, 5.95].forEach((z) => put(root, cylX(0.3, 4.8), STEEL, [0, 0.46, z]));
B(STEEL, 4.9, 0.1, 11.6, [0, 0.72, 0.1]);

// ---------- TANK TRACK PODS ----------
[-1, 1].forEach((sd) => {
  const x = sd * 3.45;
  B(RUB, 1.8, 1.2, 12.0, [x, 0.84, 0.2]); // the track run
  [-5.8, 6.2].forEach((z) => put(root, cylX(0.6, 1.8, 12), RUB, [x, 0.84, z])); // rounded track ends
  for (let k = 0; k < 16; k++) B(DST, 1.84, 0.12, 0.26, [x, 1.46, -5.6 + k * 0.78]); // cleats on top
  for (let k = 0; k < 16; k++) B(DST, 1.84, 0.12, 0.26, [x, 0.22, -5.6 + k * 0.78]); // cleats under
  // road wheels on the outer face + inner hubs
  for (let k = 0; k < 6; k++) {
    const z = -4.6 + k * 1.95;
    put(root, cylX(0.5, 0.26, 10), OLV2, [x + sd * 0.98, 0.8, z]);
    put(root, cylX(0.22, 0.34, 8), STEEL, [x + sd * 1.06, 0.8, z]);
    put(root, cylX(0.08, 0.4, 6), DST, [x + sd * 1.1, 0.8, z]);
  }
  put(root, cylX(0.62, 0.3, 12), OLV, [x + sd * 0.98, 0.84, -5.8]); // drive sprocket front
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; B(OLV, 0.32, 0.2, 0.2, [x + sd * 0.98, 0.84 + Math.sin(a) * 0.66, -5.8 + Math.cos(a) * 0.66], [a, 0, 0]); }
  // armour fender over the track, with a sloped skirt on the outside
  B(OLV, 2.1, 0.22, 12.8, [x + sd * 0.1, 1.72, 0.2]);
  B(OLV, 0.18, 0.6, 12.4, [x + sd * 1.12, 1.42, 0.2], [0, 0, sd * 0.25]);
  B(OLV2, 0.24, 0.2, 12.8, [x + sd * 1.18, 1.76, 0.2]);
  [-6.0, 6.4].forEach((z) => B(OLV2, 2.1, 0.5, 0.2, [x + sd * 0.1, 1.55, z])); // mud flaps
  // camo blotches on the skirt
  [[-4.6, 1.38, 1.0, CAM1], [-2.6, 1.52, 0.8, CAM2], [-0.5, 1.36, 1.2, CAM3], [1.8, 1.5, 0.9, CAM2], [3.9, 1.38, 1.1, CAM1]].forEach(([z, y, w, m]) =>
    put(root, flat(0.08, 0.2, w * 0.6, 1), m, [x + sd * 1.21, y, z], [0, 0, sd * 0.25]));
  // camo on the fender top
  [[-3.6, 0.5, CAM2], [-1.2, 0.7, CAM1], [2.4, 0.6, CAM3]].forEach(([z, w, m]) => put(root, flat(w * 0.9, 0.06, w, 1), m, [x + sd * 0.25, 1.84, z]));
  // sandbags along the middle of the fender
  for (let k = 0; k < 4; k++) put(root, flat(0.62, 0.26, 0.4, 1), SAND, [x + sd * 0.1, 2.06, 0.6 + k * 0.82], [0, 0.15 * (k % 2 ? 1 : -1), 0]);
  for (let k = 0; k < 3; k++) put(root, flat(0.58, 0.24, 0.38, 1), SAND, [x + sd * 0.1, 2.48, 1.0 + k * 0.82], [0, 0.2 * (k % 2 ? -1 : 1), 0]);
  // ammo crates on the back corner
  B(CRATE, 1.7, 1.0, 1.5, [x + sd * 0.05, 2.33, 5.25]);
  [-0.55, 0.55].forEach((dz) => B(CRATE2, 1.74, 1.04, 0.12, [x + sd * 0.05, 2.33, 5.25 + dz]));
  B(CRATE2, 1.74, 0.12, 1.54, [x + sd * 0.05, 2.33, 5.25]);
  B(STEN, 0.04, 0.3, 0.9, [x + sd * 0.91, 2.33, 5.25]);
  B(CRATE, 1.2, 0.7, 1.0, [x - sd * 0.05, 3.18, 5.2], [0, sd * 0.3, 0]);
  B(CRATE2, 1.24, 0.1, 1.04, [x - sd * 0.05, 3.18, 5.2], [0, sd * 0.3, 0]);
  // handlebars: steel tube from the tower with a rubber grip, a strut down to the fender
  put(root, cylZ(0.14, 3.0, 8), STEEL, [sd * 3.05, 4.6, -3.4]);
  put(root, cylZ(0.22, 1.1, 8), RUB, [sd * 3.05, 4.6, -2.3]);
  put(root, new T.SphereGeometry(0.24, 8, 6), DST, [sd * 3.05, 4.6, -1.7]);
  limb(root, [sd * 3.05, 4.5, -3.2], [sd * 3.2, 1.8, -2.6], 0.12, 0.14, STEEL, 6);
});

// ---------- BUNKER CONSOLE ----------
B(OLV, 7.6, 2.0, 2.2, [0, 1.15, -6.7]); // nose block
B(OLV2, 7.7, 0.24, 2.3, [0, 2.2, -6.7]);
B(OLV, 7.4, 1.2, 0.3, [0, 1.0, -7.86], [-0.35, 0, 0]); // sloped glacis
B(DST, 7.6, 0.3, 0.4, [0, 0.3, -7.9]);
put(root, starGeo(0.5, 0.08), STEN, [0, 0.98, -8.07], [-0.35, 0, 0]); // white army star
[-1, 1].forEach((sd) => { // caged headlamps
  put(root, cylZ(0.34, 0.3, 10), DST, [sd * 2.6, 1.55, -7.9]);
  put(GB, cylZ(0.26, 0.12, 10), AMB, [sd * 2.6, 1.55, -8.08]);
  [-0.22, 0.22].forEach((dx) => B(STEEL, 0.06, 0.7, 0.06, [sd * 2.6 + dx, 1.55, -8.22]));
  B(STEEL, 0.7, 0.06, 0.06, [sd * 2.6, 1.55, -8.22]);
});
[-1, 1].forEach((sd) => { // towers
  B(OLV, 1.4, 6.6, 1.8, [sd * 3.4, 3.5, -5.6]);
  B(OLV2, 1.5, 0.3, 1.9, [sd * 3.4, 6.55, -5.6]);
  B(DST, 0.1, 5.4, 0.3, [sd * 4.11, 3.8, -4.85]); // edge armour strip
  [[2.8, 0.7, CAM2], [4.4, 0.55, CAM1], [5.6, 0.6, CAM3]].forEach(([y, w, m], k) => put(root, flat(0.06, w * 0.7, w, 1), m, [sd * 4.12, y, -5.6 + (k % 2 ? 0.3 : -0.25)]));
  put(root, starGeo(0.38, 0.06), STEN, [sd * 4.13, 3.6, -5.6], [0, sd * Math.PI / 2, 0]);
  // jerry can strapped to the tower side
  B(OLV2, 0.5, 1.1, 0.9, [sd * 4.37, 1.9, -5.6]);
  B(DST, 0.54, 0.08, 0.94, [sd * 4.37, 2.2, -5.6]);
  B(DST, 0.2, 0.2, 0.3, [sd * 4.37, 2.55, -5.4]);
});
B(OLV2, 2.8, 3.4, 1.2, [0, 3.6, -6.05]); // neck behind the screen
for (let k = 0; k < 5; k++) B(DST, 2.2, 0.12, 0.14, [0, 2.75 + k * 0.28, -6.68]); // vent grille on the neck back
B(OLV, 2.4, 1.5, 0.08, [0, 3.31, -6.66]);
put(root, starGeo(0.5, 0.08), STEN, [0, 4.65, -6.7]);
[-1, 1].forEach((sd) => B(STEEL, 0.3, 0.3, 0.12, [sd * 1.05, 4.65, -6.7]));
// the screen housing (armoured, steel bolted frame behind)
put(root, box(5.8, 4.0, 0.5), DST, [0, 5.27 - SN[1] * 0.05, -4.96 - SN[2] * 0.05], [TILT, 0, 0]); // housing (face just behind the live screen)
put(root, box(6.4, 4.6, 0.4), OLV, [0, 5.27 - SN[1] * 0.45, -4.96 - SN[2] * 0.45], [TILT, 0, 0]);
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { // bolts on the frame corners
  const c = [a * 3.0, 5.27 + b * 2.1 * Math.cos(TILT) - SN[1] * 0.2, -4.96 + b * 2.1 * Math.sin(TILT) - SN[2] * 0.2];
  put(root, cyl(0.14, 0.14, 0.2, 6), STEEL, [c[0], c[1], c[2] - 0.05], [Math.PI / 2 + TILT, 0, 0]);
});
// roof: armour cap, siren, beacons, radio antenna
B(OLV, 7.6, 0.9, 2.2, [0, 7.55, -5.65]);
B(OLV2, 7.8, 0.22, 2.4, [0, 8.05, -5.65]);
B(DST, 7.6, 0.3, 0.3, [0, 7.2, -4.55]);
put(root, cyl(0.6, 0.7, 0.4, 10), DST, [0, 8.36, -5.7]);
put(GA, cyl(0.45, 0.5, 0.7, 10), RED, [0, 8.9, -5.7]);
put(root, ball(0.32, 1), DST, [0, 9.3, -5.7]);
[0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 2 + 0.4; B(STEEL, 0.07, 0.75, 0.07, [Math.cos(a) * 0.55, 8.9, -5.7 + Math.sin(a) * 0.55]); });
[-1, 1].forEach((sd) => {
  put(root, cyl(0.3, 0.34, 0.3, 8), DST, [sd * 3.1, 8.3, -5.6]);
  put(GB, ball(0.3, 1), AMB, [sd * 3.1, 8.6, -5.6]);
});
put(root, cyl(0.16, 0.2, 0.4, 6), STEEL, [-2.3, 8.35, -6.2]);
limb(root, [-2.3, 8.5, -6.2], [-2.6, 12.2, -6.6], 0.06, 0.03, DST, 5); // whip antenna
put(GA, ball(0.12, 1), RED, [-2.6, 12.25, -6.6]);
// sandbag wall on the roof
for (let k = 0; k < 4; k++) put(root, flat(0.55, 0.22, 0.36, 1), SAND, [0.9 + k * 0.62 - 0.6, 8.36, -6.4], [0, 0.12 * (k % 2 ? 1 : -1), 0]);

// ---------- REAR: bumper, tow hooks, tail lights, exhaust stack ----------
B(DST, 4.9, 0.5, 0.6, [0, 0.38, 6.55]);
[-1.6, 1.6].forEach((x) => put(root, new T.TorusGeometry(0.2, 0.07, 5, 10), STEEL, [x, 0.4, 6.95], [0, 0, 0]));
[-1, 1].forEach((sd) => B(RED, 0.7, 0.26, 0.1, [sd * 3.45, 1.55, 6.5], null, GA));
put(root, cyl(0.2, 0.22, 2.6, 8), DST, [4.2, 2.6, 4.1]);
put(root, cyl(0.26, 0.22, 0.3, 8), STEEL, [4.2, 3.95, 4.1]);
fx('body', [4.2, 4.15, 4.1], 'smoke', { color: 0x5d5a50, color2: 0x2e2c28, rate: 5 });
// ==== MODEL END
