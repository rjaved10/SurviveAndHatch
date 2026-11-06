// META {"name":"Heart of Magma","rarity":"Legendary","egg":"Gear","anim":"None","accent":"#ff5028","bg":"#1a1214","cam":[1.7,1.1,-3.0],"look":[0,0,0]}
// ==== MODEL START
// HEART OF MAGMA (Legendary): a faceted lava heart with a white-hot core, caged by obsidian shards growing out of
// it, two antique-gold rings orbiting it at angles, embers drifting off. Floats by your shoulder. ~1.2 studs.
const PI = Math.PI;
const OBS = S(0x161011), GOLD = S(0xd9962a), GOLDD = S(0x9a6414), LAVA = G(0xff5a10), LAVA2 = G(0xffb03a), CORE = G(0xffe9a0);
// the heart: two lobes + a point (faceted blobs)
[-1, 1].forEach((sx) => put(root, blob(0.24, 0.24, 0.2, 0), LAVA, [sx * 0.17, 0.12, 0]));
put(root, cone(0.34, 0.46, 6), LAVA, [0, -0.2, 0], [PI, 0, 0]);
put(root, blob(0.16, 0.18, 0.14, 0), CORE, [0, 0.04, -0.09]);
put(root, box(0.08, 0.08, 0.08), LAVA2, [0.2, 0.22, -0.18], [PI / 4, PI / 4, 0]);
// obsidian shards growing out of it
[[0.3, 0.28, 0.0, [1, 1, 0]], [-0.32, 0.3, 0.04, [-1, 1, 0.2]], [0.0, -0.44, 0.06, [0, -1, 0.3]], [0.24, -0.12, 0.14, [1, -0.4, 0.6]], [-0.24, -0.06, -0.14, [-1, -0.3, -0.6]]]
  .forEach(([x, y, z, d]) => spike(root, [x, y, z], d, 0.28, 0.07, OBS, 4));
// two gold rings at angles round it
const ring = (r, tiltX, tiltZ, mat) => {
  const tilt = new T.Matrix4().makeRotationFromEuler(new T.Euler(tiltX, 0, tiltZ));
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * PI * 2;
    const p = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).applyMatrix4(tilt);
    // each block lies along the ring's tangent: rotY(-(a + 90deg)), then the ring's tilt
    const e = new T.Euler().setFromRotationMatrix(tilt.clone().multiply(new T.Matrix4().makeRotationY(-(a + PI / 2))));
    put(root, box(2 * r * Math.tan(PI / 18) + 0.03, 0.06, 0.08), mat, [p.x, p.y, p.z], [e.x, e.y, e.z]);
  }
};
ring(0.56, 0.5, 0.3, GOLD);
ring(0.62, -0.4, -0.5, GOLDD);
fx("Body", [0, 0.1, 0], "embers", { rate: 5 });
// ==== MODEL END
