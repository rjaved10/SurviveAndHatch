// META {"name":"Magma Slime","rarity":"Uncommon","egg":"Volcano","anim":"Slime","accent":"#ffb030","bg":"#2a1410","cam":[0,3.0,11],"look":[0,1.7,0]}
// ==== MODEL START
// MAGMA SLIME: a wide, squat, molten-orange puddle-blob wearing chunky dark basalt rock plates on its back like a
// crust, a little volcano cone on its head with a glowing lava pool bubbling in the crater, glowing lava drips
// down its front, big shiny eyes and a cheeky open grin. Low + wide where the cactus slime is tall.
const LAVA = S(0xff6a1f), LAVA2 = S(0xe24a14), GOO = S(0xff8a2e), ROCK = S(0x3d2c2c), ROCK2 = S(0x2a1e20);
const HOT = G(0xffb030);
// BODY: a wide low dome + a puddle skirt with blobs
const BC = [0, 1.1, 0.15], BR = [1.75, 1.15, 1.55];
const bg = new T.IcosahedronGeometry(1, 2);
{
  const pa = bg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < 0) { pa.setY(i, y * 0.7); pa.setX(i, pa.getX(i) * (1 + -y * 0.6)); pa.setZ(i, pa.getZ(i) * (1 + -y * 0.6)); } }
  bg.computeVertexNormals();
}
bg.scale(BR[0], BR[1], BR[2]);
put(root, bg, LAVA, [BC[0], BC[1] + 0.1, BC[2]]);
const sk = new T.TorusGeometry(1.5, 0.3, 6, 22);
sk.rotateX(Math.PI / 2);
sk.scale(1, 1, 0.9);
put(root, sk, GOO, [0, 0.3, 0.15]);
[0.3, 1.15, 2.1, 2.9, 3.7, 4.5, 5.4].forEach((a, i) => put(root, blob(0.34, 0.26, 0.3, 1), i % 2 ? LAVA2 : GOO, [Math.cos(a) * 1.72, 0.26, 0.15 + Math.sin(a) * 1.52]));
// basalt crust plates over the back (chunky, angled, sitting on the surface)
[[0.0, 0.92, 0.38, 0.6], [0.6, 0.72, 0.38, 0.45], [-0.6, 0.72, 0.38, 0.45], [0.35, 0.55, 0.78, 0.5], [-0.35, 0.55, 0.78, 0.5], [0.85, 0.35, 0.4, 0.38], [-0.85, 0.35, 0.4, 0.38], [0, 0.35, 0.93, 0.42]].forEach(([x, y, z, s], i) => {
  const d = V(x, y, z).normalize();
  const n = V(d.x / BR[0], d.y / BR[1], d.z / BR[2]).normalize();
  const p = [BC[0] + d.x * BR[0], BC[1] + 0.05 + d.y * BR[1], BC[2] + d.z * BR[2]];
  const m = put(root, blob(s, 0.2, s * 0.85, 0), i % 2 ? ROCK : ROCK2, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), n);
  m.rotateY(i * 0.9);
});
// FACE
[-1, 1].forEach((sd) => {
  eye(root, [sd * 0.55, 1.62, -1.25], [sd * 0.35, 0.15, -1], 0.36, 0x4a1408);
  const ck = put(root, flat(0.2, 0.05, 0.14, 1), P(0xffd0a0), [sd * 1.0, 1.15, -1.18]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // brows: little rock chips
  put(root, box(0.3, 0.09, 0.1), ROCK2, [sd * 0.55, 2.08, -1.12], [-0.4, 0, -sd * 0.2]);
});
// open grin (dark mouth with a glowing tongue of lava)
put(root, blob(0.3, 0.16, 0.1, 1), P(0x3a0e08), [0, 1.08, -1.42], [0.3, 0, 0]);
put(root, blob(0.16, 0.07, 0.06, 1), P(0xffa060), [0, 1.0, -1.48], [0.3, 0, 0]);
// glowing lava drips running down the front sides
[[-1.25, 1.35, -0.75], [1.3, 1.25, -0.7]].forEach(([x, y, z]) => {
  limb(root, [x, y, z], [x * 1.08, y - 0.55, z - 0.06], 0.1, 0.08, HOT, 5);
  put(root, ball(0.13, 1), HOT, [x * 1.08, y - 0.6, z - 0.06]);
});
// VOLCANO CAP (its "head": bobs and pops up for its eruption trick)
const cap = joint('Head', [0, 2.2, 0.25], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 2.0 });
const vc = new T.CylinderGeometry(0.42, 0.85, 0.75, 7, 1, true);
put(cap, vc, ROCK, [0, 2.5, 0.3]);
const vr = new T.TorusGeometry(0.44, 0.12, 4, 10);
vr.rotateX(Math.PI / 2);
put(cap, vr, ROCK2, [0, 2.86, 0.3]);
put(cap, blob(0.4, 0.1, 0.4, 1), HOT, [0, 2.82, 0.3]);
put(cap, ball(0.12, 1), HOT, [0.12, 2.95, 0.22]);
put(cap, ball(0.08, 1), HOT, [-0.12, 2.92, 0.4]);
put(cap, blob(0.86, 0.12, 0.86, 1), ROCK2, [0, 2.15, 0.3]);
// ---- ITS OWN TRICKS
act('Mini Eruption', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0, t1: 0.7 },
  { p: 'Head', k: 'lift', a: 1.0, c: 'bump', t0: 0.6, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.6, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.6, t1: 1.0 },
]);
act('Lava Melt', 2.0, [
  { p: 'body', k: 'lift', a: -0.35, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'hold', t0: 0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0.2, t1: 1.8 },
]);
act('Hot Hop', 1.4, [
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.47, t1: 0.92 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.94, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.3, c: 'wave', f: 1.1, t0: 0, t1: 1.4 },
]);
act('Sizzle Shake', 1.2, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 8, t0: 0, t1: 1.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 8, t0: 0, t1: 1.2 },
]);
// ==== MODEL END
