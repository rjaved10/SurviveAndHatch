// META {"name":"Phoenix Feather","rarity":"Epic","egg":"Gear","anim":"None","accent":"#ffb03a","bg":"#1a1214","cam":[1.6,1.0,-2.8],"look":[0,0,0]}
// ==== MODEL START
// PHOENIX FEATHER (Epic): a big curved flame feather - a gold quill, vanes made of layered blades going red ->
// orange -> yellow -> white-hot tip, bound to a small gold ring. Floats by your shoulder. Origin = centre, ~1.4 tall.
const PI = Math.PI;
const GOLD = S(0xd9962a), RED = G(0xe8321a), ORA = G(0xff6a1a), YEL = G(0xffb03a), WHT = G(0xffe9a0);
// the quill: a gentle curve
const Q = curvePts([[0, -0.66, 0], [0.04, -0.2, 0], [0.0, 0.25, 0], [-0.1, 0.7, 0]], 8);
chain(root, Q, 0.05, 0.03, GOLD, 5);
// the vanes: TWO layers of wide flame blades swept up off both sides, colour by height (red -> white-hot)
for (let i = 1; i < Q.length - 1; i++) {
  const [x, y, z] = Q[i], t = i / (Q.length - 1);
  const mat = t < 0.3 ? RED : t < 0.55 ? ORA : t < 0.8 ? YEL : WHT;
  const len = 0.62 * Math.sin(PI * Math.min(1, t * 1.05)) + 0.08;
  [-1, 1].forEach((sx) => {
    put(root, box(len, 0.13, 0.07), mat, [x + sx * len * 0.42, y + len * 0.26, z], [0, 0, sx * 0.62]);
    put(root, box(len * 0.75, 0.1, 0.07), t < 0.5 ? ORA : YEL, [x + sx * len * 0.34, y + len * 0.12, z + 0.05], [0, 0, sx * 0.45]);
  });
}
// a flame tip
put(root, cone(0.14, 0.36, 4), WHT, [-0.14, 0.86, 0], [0, 0, 0.2]);
// the ring it hangs from + a ring at the quill's base
put(root, box(0.2, 0.06, 0.2), GOLD, [0.02, -0.7, 0], [0, PI / 4, 0]);
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * PI * 2;
  put(root, box(0.07, 0.07, 0.07), GOLD, [0.02 + Math.sin(a) * 0.12, -0.84 + Math.cos(a) * 0.12, 0]);
}
// ==== MODEL END
