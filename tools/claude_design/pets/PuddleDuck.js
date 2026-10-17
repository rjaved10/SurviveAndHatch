// META {"name":"Puddle Duck","rarity":"Rare","egg":"Storm","anim":"Bird","accent":"#5fd2ff","bg":"#16202c","cam":[0,3.0,11],"look":[0,2.3,0]}
// ==== MODEL START
// PUDDLE DUCK: a round sunny duckling snug in a mustard raincoat hood (peaked top, drawstrings ending in glowing
// raindrops), big shiny eyes, rosy cheeks, an orange bill, stubby wings, orange webbed feet. Glows: the
// raindrop drawstrings and a glowing raindrop pin on its hood.
const YEL = S(0xffd43b), YEL2 = S(0xf2b51e), HOOD = S(0xe8961a), HOOD2 = S(0xc27416), BILL = S(0xff8a2a), BILL2 = S(0xe96d18);
const DROP = G(0x5fd2ff);
// BODY: a chubby egg
put(root, blob(1.3, 1.35, 1.28, 2), YEL, [0, 1.95, 0.05]);
// a perky tail flick
put(root, blob(0.34, 0.22, 0.5, 1), YEL2, [0, 2.35, 1.3], [0.7, 0, 0]);
put(root, blob(0.22, 0.16, 0.34, 1), YEL2, [0, 2.75, 1.45], [1.0, 0, 0]);
// the hood's collar wrapped round the neck
const collar = new T.TorusGeometry(0.88, 0.2, 5, 14);
collar.rotateX(Math.PI / 2 - 0.12);
put(root, collar, HOOD2, [0, 3.0, -0.05]);
// drawstrings hanging down the chest, each ending in a glowing raindrop
[-1, 1].forEach((sd) => {
  limb(root, [sd * 0.42, 2.95, -0.88], [sd * 0.44, 2.35, -1.12], 0.045, 0.04, HOOD2, 4);
  put(root, ball(0.13, 1), DROP, [sd * 0.44, 2.22, -1.16]);
  spike(root, [sd * 0.44, 2.3, -1.16], [0, 1, 0], 0.17, 0.09, DROP, 5);
});
// HEAD (bobs, with its hood)
const head = joint('Head', [0, 3.0, -0.1], { type: 'move', axis: [1, 0, 0], amp: 0.08, speed: 2.4 });
const HC = [0, 3.85, -0.2];
put(head, blob(1.12, 1.05, 1.08, 2), YEL, HC);
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.42, 3.98, -1.17], [sd * 0.38, 0.08, -1], 0.34);
  const ck = put(head, flat(0.21, 0.05, 0.15, 1), P(0xff8fa6), [sd * 0.74, 3.55, -1.03]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.7, -0.1, -0.7).normalize());
  const br = new T.TorusGeometry(0.15, 0.03, 4, 8, Math.PI * 0.8);
  br.rotateZ(Math.PI * 0.1);
  put(head, br, P(0x9a6a2a), [sd * 0.44, 4.36, -1.12], [0, 0, sd * 0.15]);
});
// bill: a wide upper bill + a smaller lower bill, two nostril dots
put(head, blob(0.5, 0.17, 0.4, 1), BILL, [0, 3.6, -1.35]);
put(head, blob(0.38, 0.1, 0.28, 1), BILL2, [0, 3.44, -1.25]);
[-1, 1].forEach((sd) => put(head, ball(0.035, 1), P(0x8a3a10), [sd * 0.12, 3.75, -1.62]));
// THE HOOD: a shell round the back + top + sides of the head, its opening facing forward, a thick rim, a peak
const hood = new T.SphereGeometry(1.32, 14, 8, 0, Math.PI * 2, 0, 2.02);
hood.rotateX(Math.PI / 2 + 0.12);
hood.scale(1.02, 1.04, 1.0);
put(head, hood, HOOD, [0, 3.88, -0.02]);
const rim = new T.TorusGeometry(1.32 * Math.sin(2.02), 0.13, 5, 18);
rim.rotateX(0.12);
put(head, rim, HOOD2, [0, 3.88 + 1.32 * Math.cos(2.02) * Math.sin(0.12) * -1, -0.02 + 1.32 * Math.cos(2.02) * Math.cos(0.12)]);
spike(head, [0, 4.92, 0.48], [0, 0.6, 0.8], 0.6, 0.38, HOOD, 6); // the pointy hood peak
// a seam over the top and a glowing raindrop pin on the side
const seam = curvePts([[0, 5.06, -0.72], [0, 5.22, -0.02], [0, 4.97, 0.68]], 6);
chain(head, seam, 0.05, 0.05, HOOD2, 4);
[-1, 1].forEach((sd) => {
  put(head, ball(0.15, 1), DROP, [sd * 1.25, 4.15, -0.3]);
  spike(head, [sd * 1.25, 4.25, -0.3], [0, 1, 0], 0.2, 0.1, DROP, 5);
});
// WINGS: stubby round wings with feather tips
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 1.15, 2.45, 0.05], { type: 'wing', sd });
  put(w, blob(0.32, 0.78, 0.6, 1), YEL, [sd * 1.35, 2.05, 0.1], [0.15, 0, sd * 0.3]);
  [-0.22, 0, 0.22].forEach((dz) => put(w, blob(0.14, 0.3, 0.13, 1), YEL2, [sd * (1.55 - Math.abs(dz) * 0.3), 1.42 + Math.abs(dz) * 0.4, 0.1 + dz], [dz, 0, sd * 0.35]));
});
// LEGS: orange legs + big webbed feet (two legs: LegN / LegP)
[-1, 1].forEach((sd) => {
  const x = sd * 0.52;
  const L = joint(sd < 0 ? 'LegN' : 'LegP', [x, 0.9, 0.1], { type: 'leg', phase: sd });
  limb(L, [x, 0.95, 0.1], [x, 0.12, 0.0], 0.15, 0.12, BILL, 6);
  put(L, ball(0.15, 1), BILL, [x, 0.12, 0.0]);
  put(L, blob(0.42, 0.08, 0.5, 1), BILL, [x, 0.08, -0.32]);
  [-1, 0, 1].forEach((k) => put(L, blob(0.13, 0.08, 0.2, 1), BILL2, [x + k * 0.28, 0.1, -0.78 + Math.abs(k) * 0.1]));
});
// ---- ITS OWN TRICKS
act('Puddle Stomp', 2.0, [
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'body', k: 'lift', a: 1.1, c: 'bump', t0: 1.2, t1: 1.95 },
  { p: 'LegN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'LegP', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.6, t1: 1.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'bump', t0: 1.2, t1: 1.95 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'bump', t0: 1.2, t1: 1.95 },
]);
act('Shake Off Rain', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'wave', f: 6, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.3, c: 'wave', f: 7, t0: 0.1, t1: 1.7 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 8, t0: 0, t1: 1.6 },
  { p: 'body', k: 'lift', a: 0.15, c: 'wave', f: 6, t0: 0, t1: 1.6 },
]);
act('Waddle Flap', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.18, c: 'wave', f: 2.5, t0: 0, t1: 1.6 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.12, c: 'wave', f: 5, t0: 0, t1: 1.6 },
]);
act('Quack!', 1.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.55, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.55, t1: 1.0 },
]);
// ==== MODEL END
