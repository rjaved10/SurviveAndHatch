// META {"name":"Maelstrom","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#3fd6ff","bg":"#071824","cam":[-18,14,-20],"look":[0,0,0]}
// ==== MODEL START
// ABYSS'S WHIRLPOOL strike: a MAELSTROM opens in the floor - rings of water spiralling down into a dark glowing eye,
// foam on the rims, a shark fin + a broken barrel + planks circling it. The game spins it. Ground y = 0, ~22 across.
const W1 = S(0x1f74c8), W2 = S(0x2fb2e0), W3 = S(0x1550a8), DEEP = S(0x0a2a5a), FOAM = S(0xf2fbff), BIO = G(0x6ff6ff);
const SHARK = S(0x5f7a8c), WOOD = S(0x8a5a32), WOOD2 = S(0x6a4022), IRON = S(0x4a4a52);
const POOLB = bone('Pool', null, [0, 0, 0]);
// (all above the ground - the floor hides anything under it): a dark water disc, then rings of water stepping UP
// toward the outside, so it reads as a funnel sucking down into the glowing eye in the middle
put(POOLB, new T.CylinderGeometry(11.4, 11.4, 0.12, 32), DEEP, [0, 0.06, 0]);
[[10.4, 1.0, 1.25, W2], [8.0, 0.9, 1.0, W1], [5.8, 0.8, 0.75, W2], [3.8, 0.7, 0.5, W3], [2.2, 0.5, 0.3, W1]].forEach(([r, t, y, m], i) => {
  const ring = put(POOLB, new T.TorusGeometry(r, t, 6, 36), m, [0, y, 0]); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1, 0.45);
});
put(POOLB, new T.CylinderGeometry(1.2, 1.2, 0.2, 16), BIO, [0, 0.16, 0]); // the glowing eye at its middle
for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; put(POOLB, blob(1.0, 0.5, 0.8, 1), FOAM, [Math.cos(a) * 11.2, 1.7, Math.sin(a) * 11.2]); } // foam round the edge
for (let k = 0; k < 3; k++) { const a = k * 2.1; put(POOLB, box(2.4, 0.15, 0.3), BIO, [Math.cos(a) * 6.8, 1.15, Math.sin(a) * 6.8], [0, -a, 0]); } // glowing streaks swirling in
spike(POOLB, [7.0, 1.2, 3.0], [0, 1, 0], 2.2, 0.9, SHARK, 3); // a shark fin circling
put(POOLB, new T.CylinderGeometry(0.8, 0.9, 1.6, 10), WOOD, [-6.6, 1.6, -2.6]).rotation.z = 1.2; // a broken barrel
put(POOLB, new T.TorusGeometry(0.85, 0.08, 4, 12), IRON, [-6.6, 1.6, -2.6]).rotation.y = 0.4;
[[-2.0, -8.0, 0.4], [4.4, -6.4, -0.6]].forEach(([x, z, r]) => put(POOLB, box(2.6, 0.25, 0.6), WOOD2, [x, 1.5, z], [0, r, 0])); // planks
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
