// META {"name":"Starter Satchel","rarity":"Common","egg":"Gear","anim":"None","accent":"#d9a86a","bg":"#1a2030","cam":[3.2,2.2,4.6],"look":[0,0.7,0.3],"top":1.25}
// ==== MODEL START
// TIER 1 (2 eggs): a small, short canvas satchel - a rounded pouch, a leather flap with one gold button stud and a
// row of studs on top. Design units = game studs; the wearer's back is at z = 0, the bag sticks out toward +z.
//STUDS
const CANV = P(0xe0b273), CANV2 = P(0xc9975a), FLAP = P(0xa8642e), STRAP = P(0x5a3418), GOLD = P(0xffc83c);
put(root, cylX(0.3, 1.4, 14), CANV2, [0, 0.32, 0.34]);
put(root, box(1.4, 0.75, 0.6), CANV, [0, 0.7, 0.34]);
put(root, box(1.46, 0.16, 0.66), FLAP, [0, 1.14, 0.34]);
studsTop([0, 1.22, 0.34], 3, 1, 0.42, FLAP);
put(root, box(1.0, 0.5, 0.1), FLAP, [0, 0.86, 0.69]);
put(root, cylZ(0.25, 0.1, 14), FLAP, [0, 0.62, 0.69]);
put(root, studGeo, GOLD, [0, 0.64, 0.78], [Math.PI / 2, 0, 0]);
// side seams + a little loop on the side
[-1, 1].forEach((sd) => put(root, box(0.06, 0.82, 0.62), CANV2, [sd * 0.71, 0.68, 0.34]));
put(root, new T.TorusGeometry(0.13, 0.04, 6, 12), STRAP, [0.75, 0.95, 0.34], [0, Math.PI / 2, 0]);
[-0.45, 0.45].forEach((x) => put(root, box(0.26, 0.24, 0.16), STRAP, [x, 1.08, 0.0]));
// ==== MODEL END
