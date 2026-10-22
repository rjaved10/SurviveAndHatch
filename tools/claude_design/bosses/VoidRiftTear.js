// META {"name":"Void Rift","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#c77dff","bg":"#0d0a1c","cam":[-14,7,-16],"look":[0,4,0]}
// ==== MODEL START
// COSMIC'S VOID RIFT strike: a jagged TEAR in space standing over the ground - a tall zig-zag gash, its inside a starry
// void (dark violet with stars), its torn edges glowing magenta, shards of broken space floating round it. The game
// opens it (grows it from a slit) and snaps it shut. Ground y = 0, ~8 tall, faces -Z (a flat-ish slab).
const VOIDC = P(0x0c0620), EDGE = G(0xff5ad8), EDGE2 = G(0xc77dff), STARC = G(0xffffff), STAR2 = G(0x9fd8ff), SHARD = G(0xe2b8ff);
const R = bone('Rift', null, [0, 4, 0]);
// the gash: a column of slabs, each offset sideways (zig-zag), widest in the middle
const ys = [0.6, 1.8, 3.0, 4.2, 5.4, 6.6, 7.6];
ys.forEach((y, i) => {
  const w = 0.6 + Math.sin((i + 0.5) / ys.length * Math.PI) * 1.8, x = (i % 2 ? 0.5 : -0.5) * (w * 0.35);
  put(R, box(w, 1.25, 0.4), VOIDC, [x, y, 0]);
  [-1, 1].forEach((sd) => put(R, box(0.22, 1.3, 0.5), i % 2 ? EDGE : EDGE2, [x + sd * (w / 2 + 0.05), y, 0], [0, 0, sd * 0.12])); // glowing torn edges
  for (let k = 0; k < 3; k++) put(R, box(0.14, 0.14, 0.1), k % 2 ? STARC : STAR2, [x + (k - 1) * w * 0.28, y + (k % 2 ? 0.3 : -0.25), -0.26]); // stars inside
});
for (let k = 0; k < 6; k++) { // shards of broken space floating round it
  const a = k / 6 * Math.PI * 2, p = [Math.cos(a) * 2.6, 2 + (k % 3) * 2, Math.sin(a) * 1.4];
  const s = put(R, new T.OctahedronGeometry(0.35, 0), SHARD, p); s.scale.set(0.6, 1.4, 0.3); s.rotation.set(0, a, 0.5);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
