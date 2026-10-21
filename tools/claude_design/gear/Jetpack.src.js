// META {"name":"Expedition Jetpack","rarity":"Legendary","egg":"Gear","anim":"None","accent":"#ff7a1a","bg":"#141a28","cam":[6,4,8],"look":[0,1.4,0.4],"top":2.4}
// ==== MODEL START
// TIER 4 (5 eggs): an armoured expedition jetpack - a navy hull with orange armour, a glowing cyan power core in a
// ring of studs, twin thrusters with glowing exhausts, swept fins, folded solar panels and a glowing antenna.
//STUDS
const HULL = P(0x2c3a5c), HULL2 = P(0x1e2944), ORNG = P(0xff7a1a), ORNG2 = P(0xd85a10), STEEL = P(0xb4bec8), STEEL2 = P(0x6e7a88);
const PANEL = P(0x2a5ad8), DARK = P(0x10141e);
const CORE = G(0x4af0ff), FLAME = G(0xff9a2a);
// hull
put(root, box(1.9, 2.4, 1.1), HULL, [0, 1.3, 0.58]);
put(root, box(2.0, 0.28, 1.2), HULL2, [0, 0.15, 0.58]);
put(root, box(2.0, 0.3, 1.2), ORNG, [0, 2.62, 0.58]);
studsTop([0, 2.77, 0.58], 4, 2, 0.46, ORNG);
// armour plates on the back
put(root, box(1.7, 0.5, 0.14), ORNG, [0, 2.15, 1.18]);
studsBack([0, 2.15, 1.25], 4, 1, 0.4, ORNG);
put(root, box(1.3, 0.14, 0.14), ORNG2, [0, 0.55, 1.18]);
// the glowing power core: a round window with a ring of studs
put(root, cylZ(0.62, 0.16, 20), STEEL2, [0, 1.3, 1.2]);
put(root, cylZ(0.46, 0.1, 20), CORE, [0, 1.3, 1.3]);
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; put(root, studGeo, STEEL, [Math.cos(a) * 0.55, 1.3 + Math.sin(a) * 0.55, 1.34], [Math.PI / 2, 0, 0]); }
// twin thrusters on the sides
[-1, 1].forEach((sd) => {
  const x = sd * 1.2;
  put(root, new T.CylinderGeometry(0.34, 0.34, 1.7, 14), STEEL, [x, 1.15, 0.6]);
  put(root, new T.CylinderGeometry(0.36, 0.36, 0.14, 14), ORNG, [x, 1.75, 0.6]);
  put(root, new T.CylinderGeometry(0.36, 0.36, 0.14, 14), ORNG, [x, 0.75, 0.6]);
  put(root, new T.CylinderGeometry(0.25, 0.36, 0.25, 14), STEEL2, [x, 2.12, 0.6]);
  put(root, studGeo, STEEL2, [x, 2.3, 0.6]);
  put(root, new T.CylinderGeometry(0.4, 0.28, 0.35, 14), DARK, [x, 0.12, 0.6]); // nozzle
  put(root, new T.ConeGeometry(0.26, 0.9, 12), FLAME, [x, -0.45, 0.6], [Math.PI, 0, 0]); // exhaust
  put(root, new T.ConeGeometry(0.14, 0.6, 10), CORE, [x, -0.3, 0.6], [Math.PI, 0, 0]);
  // a swept fin out the side
  put(root, box(0.1, 0.9, 0.7), ORNG, [x + sd * 0.42, 0.65, 0.6], [0, 0, sd * 0.5]);
  studsSide([x + sd * 0.34, 1.25, 0.6], sd, 2, 1, 0.38, STEEL);
  // folded solar panels angled up and out from the top, with steel ribs
  const rz = -sd * 0.55, c = [sd * 0.95, 3.25, 0.3];
  put(root, box(0.9, 1.3, 0.08), PANEL, c, [0.15, 0, rz]);
  for (let k = -1; k <= 1; k++) {
    const dx = k * 0.28 * Math.cos(rz), dy = k * 0.28 * Math.sin(rz);
    put(root, box(0.04, 1.3, 0.1), STEEL2, [c[0] + dx, c[1] + dy, c[2] + 0.01], [0.15, 0, rz]);
  }
  put(root, box(0.3, 0.3, 0.3), STEEL, [sd * 0.62, 2.85, 0.3]); // the hinge
});
// antenna with a glowing tip
put(root, new T.CylinderGeometry(0.04, 0.05, 1.2, 6), STEEL, [0.55, 3.35, 0.35]);
put(root, ball(0.12, 1), CORE, [0.55, 3.98, 0.35]);
[-0.55, 0.55].forEach((x) => put(root, box(0.3, 0.3, 0.2), DARK, [x, 2.3, 0.0]));
// ==== MODEL END
