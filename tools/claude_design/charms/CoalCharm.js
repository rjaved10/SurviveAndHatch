// META {"name":"Coal Charm","rarity":"Common","egg":"Gear","anim":"None","accent":"#ff7a2a","bg":"#1a1214","cam":[1.4,0.9,-2.4],"look":[0,0,0]}
// ==== MODEL START
// COAL CHARM (Common): a chunky lump of coal with ember spots glowing through it, bound by a little iron band
// with a loop on top. Floats by your shoulder. Origin = its centre, ~1 stud.
const PI = Math.PI;
const COAL = S(0x1c1a1a), COAL2 = S(0x2a2626), IRON = S(0x5a5550), EMB = G(0xff6a1a), EMB2 = G(0xffb03a);
put(root, blob(0.42, 0.38, 0.36, 0), COAL, [0, 0, 0]);
put(root, blob(0.26, 0.24, 0.24, 0), COAL2, [0.2, 0.14, -0.12], [0.4, 0.6, 0]);
put(root, blob(0.22, 0.2, 0.22, 0), COAL2, [-0.22, -0.12, 0.1], [0.2, 0.3, 0.5]);
// ember spots
[[0.1, 0.05, -0.36, 0.11], [-0.2, 0.16, -0.27, 0.08], [0.28, -0.16, -0.22, 0.08], [-0.05, -0.24, -0.28, 0.06], [0.3, 0.1, 0.24, 0.08]].forEach(([x, y, z, s], i) => put(root, box(s, s, s), i % 2 ? EMB2 : EMB, [x, y, z], [PI / 4, PI / 4, 0]));
// two iron straps crossing over the lump (front-back + side-side loops) and a loop on top
[0, PI / 2].forEach((ry) => {
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * PI * 2, r = 0.44;
    const p = [Math.sin(a) * r, Math.cos(a) * r * 0.92, 0];
    const q = [p[0] * Math.cos(ry), p[1], -p[0] * Math.sin(ry)];
    put(root, box(0.3, 0.09, 0.12), IRON, q, [0, ry, -a]); // (along the loop: tangent)
  }
});
put(root, box(0.28, 0.08, 0.08), IRON, [0, 0.56, 0]);
[-1, 1].forEach((sx) => put(root, box(0.08, 0.16, 0.08), IRON, [sx * 0.11, 0.48, 0]));
// ==== MODEL END
