// META {"name":"Cinder Plate","rarity":"Rare","egg":"Gear","anim":"None","accent":"#ff7a1a","bg":"#1a1214","cam":[2.8,1.8,-4.8],"look":[0,0.1,0]}
// ==== MODEL START
// CINDER PLATE (Rare Volcano armor): grey basalt plates - a chest plate with ab plates under it, rounded layered
// pauldrons - with lava glowing in the seams between the plates. Origin = UpperTorso centre (2 x 1.6 x 1), front -Z.
const PI = Math.PI;
const BAS = S(0x55504c), BAS2 = S(0x403b38), DARK = S(0x221c1a), LAVA = G(0xff5a10), LAVA2 = G(0xffb03a);
// chest plate: the big plate, a raised ridge across the top, ab plates below (lava between them)
put(root, box(1.86, 0.78, 0.14), BAS, [0, 0.28, -0.57]);
put(root, box(1.96, 0.24, 0.2), BAS2, [0, 0.66, -0.6]);
put(root, box(1.7, 0.06, 0.1), LAVA, [0, -0.13, -0.6]);
[[-0.32, 1.6], [-0.56, 1.44]].forEach(([y, w], i) => {
  put(root, box(w, 0.2, 0.14), i ? BAS2 : BAS, [0, y, -0.57]);
  put(root, box(w - 0.1, 0.05, 0.1), LAVA, [0, y - 0.12, -0.6]);
});
// a centre keel down the chest
put(root, box(0.16, 0.7, 0.08), BAS2, [0, 0.3, -0.67]);
// back plate + sides
put(root, box(1.86, 1.36, 0.14), BAS2, [0, -0.08, 0.57]);
put(root, box(1.4, 0.06, 0.1), LAVA, [0, 0.1, 0.62]);
[-1, 1].forEach((sx) => put(root, box(0.12, 1.2, 1.1), BAS2, [sx * 1.03, -0.12, 0]));
// PAULDRONS: three overlapping curved slabs per shoulder, lava glowing under each edge
[-1, 1].forEach((sx) => {
  [[0.86, 0.96, 1.14, 0.0], [0.68, 0.86, 1.2, 0.32], [0.5, 0.72, 1.16, 0.62]].forEach(([y, w, d, tilt], i) => {
    put(root, box(w, 0.2, d), i % 2 ? BAS2 : BAS, [sx * (1.0 + i * 0.12), y, 0], [0, 0, -sx * tilt]);
    put(root, box(w * 0.9, 0.05, d * 0.9), LAVA, [sx * (1.0 + i * 0.12) + sx * 0.03, y - 0.12, 0], [0, 0, -sx * tilt]);
  });
  put(root, box(0.2, 0.2, 0.2), DARK, [sx * 1.0, 1.0, -0.36], [PI / 4, 0, PI / 4]); // a rivet
});
// belt with a lava buckle
put(root, box(2.16, 0.2, 1.28), DARK, [0, -0.74, 0]);
put(root, box(0.36, 0.3, 0.08), BAS, [0, -0.74, -0.66]);
put(root, box(0.2, 0.2, 0.1), LAVA2, [0, -0.74, -0.7], [0, 0, PI / 4]);
// ==== MODEL END
