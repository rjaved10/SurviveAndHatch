// META {"name":"Sludge Monster","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#9dff3d","bg":"#161a0c","cam":[-30,13,-34],"look":[0,8,0]}
// ==== MODEL START
// WASTELAND'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"; it was "MELTDOWN" - renamed SLUDGE
// MONSTER, a creature): a towering heap of glowing toxic GOO oozing along, junk stuck in it - rusty barrels, a tyre, a
// fridge door, pipes - drips sliding down it, bubbles bursting on it. Its face: FIVE mismatched EYES of all sizes
// goggling every which way (dopey + wrong), a wide drooling gap of a mouth. Round it (Spin): blobs of goo + junk
// flying round it, toxic bubbles. Faces -Z, ground y = 0.
const GOO = S(0x6ad13a), GOO2 = S(0x4aa82a), GOO3 = S(0x8ae85a), DEEPG = S(0x2a6a1a), RUST = S(0x9a5a2a), RUST2 = S(0x7a4420);
const BARREL = S(0xd8b02a), METAL = S(0x7a7e84), TYRE = S(0x2a2a2a), FRIDGE = S(0xe8e8e0), RAD = G(0xd6ff5a), RAD2 = G(0x9dff3d);
const EYEW = P(0xfdfde8), PUP = P(0x14140a), MOUTH = P(0x1a2a0a), DROOL = G(0xc8ff5a), WHITE = P(0xffffff);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
// ---- the heap: lumpy goo blobs piled up, widest at the bottom (it oozes), a dark base puddle
put(BODY, new T.CylinderGeometry(8.4, 8.8, 0.5, 20), DEEPG, [0, 0.25, 0]); // the puddle it sits in
put(BODY, blob(7.2, 4.2, 6.6, 1), GOO2, [0, 3.6, 0]);
put(BODY, blob(6.0, 4.0, 5.4, 1), GOO, [0, 7.4, -0.2]);
put(BODY, blob(4.6, 3.6, 4.2, 1), GOO3, [0, 11.0, -0.4]);
put(BODY, blob(3.0, 2.4, 2.8, 1), GOO, [0.4, 13.8, -0.2]);
for (let k = 0; k < 10; k++) { // lumps oozing out of the sides
  const a = k / 10 * Math.PI * 2, y = 3 + (k % 4) * 2.4, r = 6.6 - (k % 4) * 1.2;
  if (Math.sin(a) < -0.6 && y > 4 && y < 12) continue; // (keep the face clear)
  put(BODY, blob(1.8, 1.5, 1.6, 1), [GOO, GOO2, GOO3][k % 3], [Math.cos(a) * r, y, Math.sin(a) * r]);
}
// drips sliding down it (glowing, on its surface)
[[-5.4, 6.4, -2.2], [5.2, 8.6, -1.8], [-3.6, 10.6, 2.6], [4.0, 4.2, 3.4], [1.6, 12.4, 2.8]].forEach(([x, y, z], i) => {
  const d = put(BODY, blob(0.5, 1.3, 0.5, 1), RAD, [x, y, z]); put(BODY, ball(0.38, 1), RAD2, [x, y - 1.5, z]);
});
// bubbles on its surface (half-domes)
[[3.4, 11.8, -3.0], [-4.6, 3.0, -4.6], [5.8, 5.2, 2.0], [-2.0, 13.6, 1.8]].forEach(([x, y, z], i) => put(BODY, ball(0.55 + (i % 2) * 0.3, 1), RAD, [x, y, z]));
// ---- JUNK stuck in it: rusty barrels, a tyre, a fridge door, a pipe
const barrel = (p, rot) => { const b = put(BODY, new T.CylinderGeometry(1.1, 1.1, 2.2, 12), BARREL, p); b.rotation.set(rot[0], rot[1], rot[2]);
  const r1 = put(BODY, new T.TorusGeometry(1.12, 0.1, 4, 16), RUST2, p); r1.rotation.set(rot[0] + Math.PI / 2, rot[1], rot[2]); };
barrel([5.4, 7.6, 1.8], [0.4, 0, 1.1]);
barrel([-5.0, 9.2, 1.4], [-0.3, 0, -0.9]);
put(BODY, new T.TorusGeometry(1.3, 0.5, 6, 14), TYRE, [-4.4, 3.4, -4.6]).rotation.set(0.3, 0.6, 0.2); // a tyre
const fr = put(BODY, box(2.4, 3.6, 0.3), FRIDGE, [3.6, 12.6, 1.6]); fr.rotation.set(-0.3, 0.5, 0.4); // a fridge door
put(BODY, box(0.25, 1.2, 0.3), METAL, [4.4, 12.6, 1.0], [-0.3, 0.5, 0.4]); // its handle
limb(BODY, [-2.6, 13.4, 1.0], [-4.0, 16.0, 2.0], 0.35, 0.35, RUST, 6); // a bent pipe sticking out the top
put(BODY, new T.TorusGeometry(0.42, 0.12, 4, 10), RUST2, [-4.0, 16.0, 2.0]).rotation.x = 0.6;
// ---- the FACE (front, z ~ -5.4): FIVE mismatched eyes goggling every which way, a wide drooling mouth
const FZ = (y) => -5.6 + (y - 8) * (y - 8) * 0.035;
[[-2.6, 10.2, 1.3, [0.3, 0.2]], [1.8, 10.6, 1.0, [-0.3, -0.2]], [-0.2, 12.4, 0.7, [0.2, -0.3]], [3.4, 8.6, 0.55, [0.2, 0.3]], [-3.8, 8.0, 0.6, [-0.2, 0.1]]].forEach(([x, y, r, [px, py]]) => {
  const e = put(BODY, ball(r, 2), EYEW, [x, y, FZ(y) - r * 0.35]);
  const p = put(BODY, ball(r * 0.48, 2), PUP, [x + px * r, y + py * r, FZ(y) - r * 1.0]); p.scale.set(1, 1, 0.4); // every eye looking a different way
  put(BODY, ball(r * 0.16, 1), WHITE, [x + px * r - r * 0.2, y + py * r + r * 0.25, FZ(y) - r * 1.1]);
});
// the wide drooling gap of a mouth, goo drooling off its lip
put(BODY, box(5.2, 1.6, 0.4), MOUTH, [0, 6.2, FZ(6.2) - 0.2], [0, 0, 0.08]);
[[-1.6, 1.4], [0.4, 2.0], [1.8, 1.1]].forEach(([x, len]) => { put(BODY, box(0.5, len, 0.3), DROOL, [x, 5.4 - len / 2, FZ(5.4) - 0.3]); put(BODY, ball(0.35, 1), DROOL, [x, 5.4 - len, FZ(5.4) - 0.3]); });
// ---- SPIN: blobs of goo + bits of junk flying round it, toxic bubbles
for (let k = 0; k < 8; k++) {
  const a = k / 8 * Math.PI * 2, r = 11, y = 4 + (k % 3) * 3.4, c = [Math.cos(a) * r, y, Math.sin(a) * r];
  if (k % 3 === 0) { const b = put(SPIN, new T.CylinderGeometry(0.6, 0.6, 1.2, 10), BARREL, c); b.rotation.set(k, 0, k * 0.7); }
  else if (k % 3 === 1) put(SPIN, blob(1.0, 0.8, 0.9, 1), GOO3, c);
  else { const t = put(SPIN, new T.TorusGeometry(0.6, 0.25, 5, 10), TYRE, c); t.rotation.set(k, k, 0); }
}
for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.3; put(SPIN, ball(0.3 + (k % 3) * 0.1, 1), k % 2 ? RAD : RAD2, [Math.cos(a) * 8.5, 2 + (k * 5) % 13, Math.sin(a) * 8.5]); }
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
