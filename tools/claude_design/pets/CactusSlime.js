// META {"name":"Cactus Slime","rarity":"Uncommon","egg":"Desert","anim":"Slime","accent":"#ff5ab4","bg":"#2a2416","cam":[0,3.2,11],"look":[0,2.2,0]}
// ==== MODEL START
// CACTUS SLIME: a tall bouncy green gumdrop slime shaped like a little saguaro: ribbed with darker green ridges,
// dotted with tiny cream spines, two stubby cactus arms that wave, a happy face with big shiny eyes and rosy
// cheeks, a gooey drip ring round its base, and a glowing pink cactus flower on top (with a glowing bud on one arm).
const GRN = S(0x5ec24a), GRN2 = S(0x45a03a), RIB = S(0x3a8a32), GOO = S(0x7ad85e), SPN = S(0xfff3c8);
const FLW = G(0xff5ab4), FLW2 = S(0xffd34d);
// BODY: a tall gumdrop (wide base, rounded top) + a gooey base ring with drips
const BC = [0, 1.75, 0.1], BR = [1.35, 1.75, 1.3];
const bg = new T.IcosahedronGeometry(1, 2);
{ // squash the bottom half flat-ish so it sits like a slime
  const pa = bg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < 0) { pa.setY(i, y * 0.85); pa.setX(i, pa.getX(i) * (1 + -y * 0.5)); pa.setZ(i, pa.getZ(i) * (1 + -y * 0.5)); } }
  bg.computeVertexNormals();
}
bg.scale(BR[0], BR[1], BR[2]);
put(root, bg, GRN, BC);
const ring = new T.TorusGeometry(1.25, 0.28, 6, 20);
ring.rotateX(Math.PI / 2);
put(root, ring, GOO, [0, 0.32, 0.1]);
[0.4, 1.3, 2.3, 3.4, 4.4, 5.5].forEach((a) => put(root, blob(0.24, 0.32, 0.24, 1), GOO, [Math.cos(a) * 1.42, 0.32, 0.1 + Math.sin(a) * 1.38]));
// ribs: darker vertical ridges up the back and sides (not over the face)
[-2.6, -2.1, -1.6, 1.6, 2.1, 2.6, Math.PI].forEach((a) => {
  const pts = [];
  for (let k = 0; k <= 6; k++) {
    const t = -0.25 + k * 0.2, c = Math.sqrt(Math.max(0, 1 - t * t));
    pts.push([Math.sin(a) * BR[0] * c, BC[1] + t * BR[1], BC[2] - Math.cos(a) * BR[2] * c]);
  }
  chain(root, pts, 0.09, 0.07, RIB, 5);
});
// tiny spines dotted over the back half
sphereDirs(40).forEach((d, i) => {
  if (d[2] < 0.05 || d[1] < -0.2) return;
  const p = [BC[0] + d[0] * BR[0] * 0.98, BC[1] + d[1] * BR[1] * 0.98, BC[2] + d[2] * BR[2] * 0.98];
  spike(root, p, d, 0.2, 0.05, SPN, 4);
});
// FACE (it is the front of the slime; a joint so it can squish + look round)
const head = joint('Head', [0, 2.0, -0.9], { type: 'move', axis: [0, 1, 0], amp: 0.06, speed: 1.4 });
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.48, 2.25, -1.17], [sd * 0.32, 0.05, -1], 0.34, 0x1e3a14);
  const ck = put(head, flat(0.2, 0.05, 0.14, 1), P(0xff8fa8), [sd * 0.85, 1.75, -1.0]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
});
const sm = new T.TorusGeometry(0.2, 0.045, 4, 12, Math.PI);
sm.rotateZ(Math.PI);
put(head, sm, P(0x1e3a14), [0, 1.82, -1.3], [0.2, 0, 0]);
// ARMS: little saguaro arms that wave (an elbow up)
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'ArmN' : 'ArmP', [sd * 1.2, 1.7, 0.1], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 2.4, phase: sd });
  chain(A, [[sd * 1.1, 1.7, 0.1], [sd * 1.75, 1.75, 0.1], [sd * 1.85, 2.5, 0.1]], 0.3, 0.27, GRN2, 7);
  put(A, ball(0.27, 1), GRN2, [sd * 1.85, 2.5, 0.1]);
  [[1.5, 1.95], [1.85, 2.2], [2.08, 2.0]].forEach(([x, y]) => spike(A, [sd * x, y, 0.1 + (x > 2 ? 0 : 0.25)], [sd * (x > 2 ? 1 : 0.2), 0.4, x > 2 ? 0 : 1], 0.16, 0.04, SPN, 4));
  if (sd > 0) put(A, ball(0.13, 1), FLW, [1.85, 2.8, 0.1]); // a little glowing bud
});
// THE FLOWER on top (sways)
const flw = joint('Flower', [0, 3.5, 0.1], { type: 'move', axis: [0, 0, 1], amp: 0.12, speed: 1.8 });
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  const m = put(flw, blob(0.3, 0.1, 0.16, 1), FLW, [Math.cos(a) * 0.3, 3.62, 0.1 + Math.sin(a) * 0.3]);
  m.rotation.set(0, -a, 0.4);
}
put(flw, ball(0.17, 1), FLW2, [0, 3.7, 0.1]);
// ---- ITS OWN TRICKS
act('Cactus Wave', 1.6, [
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 1.25, t0: 0, t1: 1.6 },
  { p: 'Flower', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
]);
act('Big Boing', 1.4, [
  { p: 'body', k: 'lift', a: 1.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'ArmN', k: 'rot', ax: [0, 0, 1], a: -0.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'ArmP', k: 'rot', ax: [0, 0, 1], a: 0.6, c: 'bump', t0: 0.1, t1: 1.1 },
  { p: 'Flower', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.6, t1: 1.3 },
]);
act('Flower Twirl', 1.6, [
  { p: 'Flower', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.2, t1: 1.4 },
]);
act('Goo Wobble', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 2.2, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.2, c: 'wave', f: 2, t0: 0, t1: 1.6 },
]);
// ==== MODEL END
