// META {"name":"Toxic Barrel","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#9dff3d","bg":"#161a0c","cam":[-8,5,-9],"look":[0,1.8,0]}
// ==== MODEL START
// WASTELAND'S ACID GEYSER strike: a dented, rusty radioactive BARREL the Sludge Monster hurls at you - it slams into
// the ground and a geyser of acid bursts out of it. Yellow paint, rust, a black hazard plate, glowing goo leaking out
// of a split in its side + pooling at its foot. Ground y = 0, ~3.6 tall.
const BARREL = S(0xd8b02a), BARREL2 = S(0xb8901a), RUST = S(0x9a5a2a), RUST2 = S(0x7a4420), DARK = P(0x14140a), RAD = G(0xd6ff5a), RAD2 = G(0x9dff3d);
const B = bone('Barrel', null, [0, 1.8, 0]);
put(B, new T.CylinderGeometry(1.4, 1.4, 3.4, 14), BARREL, [0, 1.9, 0]);
[0.6, 1.9, 3.2].forEach((y, i) => put(B, new T.TorusGeometry(1.42, 0.12, 4, 18), i === 1 ? RUST : RUST2, [0, y, 0]).rotation.x = Math.PI / 2);
put(B, new T.CylinderGeometry(1.3, 1.3, 0.12, 14), BARREL2, [0, 3.66, 0]); // the lid
put(B, box(1.4, 1.4, 0.1), DARK, [0, 2.0, -1.42]); // the hazard plate
for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.5; const s = put(B, new T.CylinderGeometry(0.0, 0.42, 0.5, 3, 1, false, a - 0.4, 0.8), RAD, [0, 2.0, -1.5]); s.rotation.x = Math.PI / 2; } // ☢ blades (glowing)
put(B, ball(0.16, 1), RAD, [0, 2.0, -1.5]);
[[0.9, 1.3, -1.0, 0.4], [-1.1, 2.6, -0.6, 0.3], [1.2, 2.8, 0.6, 0.35]].forEach(([x, y, z, r]) => put(B, ball(r, 1), RUST, [x, y, z])); // rust spots
put(B, box(0.3, 1.4, 0.2), DARK, [1.0, 2.6, -0.95], [0, 0.8, 0.2]); // a split in its side...
[[1.05, 2.0, -1.0, 0.3], [1.1, 1.4, -1.05, 0.26], [1.15, 0.7, -1.1, 0.22]].forEach(([x, y, z, r]) => put(B, ball(r, 1), RAD2, [x, y, z])); // ...goo leaking out of it
put(B, new T.CylinderGeometry(1.4, 1.6, 0.12, 14), RAD, [0.9, 0.06, -1.4]); // pooling at its foot
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
