// META {"name":"Sand Tornado","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ffb02e","bg":"#241a10","cam":[-30,16,-34],"look":[0,9,0]}
// ==== MODEL START
// DESERT'S DISASTER, redesigned (owner: "every disaster ... 1000x better looking"; "its a tornado" - renamed SAND
// TORNADO): a fat funnel of stacked sand rings, narrow at the ground and wide at the top, with an ANGRY FACE on its
// front (glowing eyes, heavy brows, a jagged grin) - the Body. Round it, on the Spin part (it whirls in the game):
// sand bands spiralling up the funnel and the junk it has sucked up - rocks, a cactus chunk, bones, tumbleweeds,
// sand clumps. Every piece sits on / beside the funnel, nothing pokes through. Faces -Z, ground y = 0.
const SAND = S(0xe8b864), SAND2 = S(0xd09a48), SAND3 = S(0xf5d595), DUST = S(0xc78a3c), ROCK = S(0x9a7b5c), ROCK2 = S(0x7d6248);
const CACT = S(0x4fae4a), CACT2 = S(0x3d8f3a), BONE = S(0xf3ead6), WEED = S(0xa77b45), WEED2 = S(0x8a6234);
const BLK = P(0x1b120a), WHITE = P(0xffffff), EYE = G(0xffd23a), SPARK = G(0xfff0b0);
const BODY = bone('Body', null, [0, 9, 0]);
const SPIN = bone('Spin', null, [0, 9, 0]);
// the funnel: 9 stacked 8-sided rings, each a bit wider + a lip of lighter sand on top, the band colours alternating
const RINGS = [];
// the twist: ring i sits OFF(i) studs to the side (none at the face rings 4..6, so the face sits flat)
const OFF = (i) => Math.sin(i * 1.3) * 1.1 * Math.min(1, Math.max(0, Math.abs(i - 5) - 1) / 2);
for (let i = 0; i < 9; i++) {
  const y0 = i * 2.0, r0 = 1.4 + i * 0.68, r1 = 1.4 + (i + 1) * 0.68;
  const g = new T.CylinderGeometry(r1, r0, 2.0, 8); g.rotateY(Math.PI / 8); // (a flat side faces the front)
  put(BODY, g, i % 2 ? SAND2 : SAND, [OFF(i), y0 + 1.0, 0]); // (each ring shifted sideways: it TWISTS)
  RINGS.push([y0, r0, r1]);
}
put(BODY, new T.CylinderGeometry(7.6, 7.6, 0.6, 8).rotateY(Math.PI / 8), SAND3, [OFF(8), 18.3, 0]); // the top lip (y 18.0..18.6)
put(BODY, new T.CylinderGeometry(5.6, 7.0, 0.5, 8).rotateY(Math.PI / 8), DUST, [OFF(8), 18.85, 0]);
// a dust cloud kicked up round its tip, on the ground (lumps around it, not touching the funnel)
for (let k = 0; k < 9; k++) {
  const a = k / 9 * Math.PI * 2, d = 3.0 + (k % 2) * 0.8;
  put(BODY, blob(1.3 - (k % 3) * 0.2, 0.8, 1.2, 0), k % 2 ? DUST : SAND2, [Math.cos(a) * d, 0.7, Math.sin(a) * d]);
} // a dip inside the top (y 18.6..19.1)
// THE FACE, on the funnel's front (rings 3..6, radius ~4..5.5 there - each piece set on the slanted surface)
const R = (y) => 1.4 + (y / 2.0) * 0.68; // the funnel's radius at height y
// the front side is a flat slanted panel: z = -(its apothem at y); pieces are tilted to lie on it (SLANT) and set
// dz out from it, so they sit ON the surface, not in it
const SLANT = -Math.atan(0.34 * Math.cos(Math.PI / 8));
const onFace = (x, y, dz) => [x + OFF(Math.floor(y / 2)), y, -R(y) * Math.cos(Math.PI / 8) - dz];
// CRAZED (owner: "why do all the facial expressions look the same"): wild MISMATCHED eyes - one huge + bulging,
// one tiny - with pin-prick pupils, brows flying off at crazy angles, a mouth wide open SCREAMING, tongue flapping
const TONGUE = S(0xe0607a);
put(BODY, box(2.2, 2.2, 0.3), BLK, onFace(-1.35, 11.7, 0.15), [SLANT, 0, 0]); // the big eye's socket
put(BODY, box(1.8, 1.8, 0.5), WHITE, onFace(-1.35, 11.7, 0.4), [SLANT, 0, 0]); // the big eye (bulging out)
put(BODY, box(0.4, 0.4, 0.1), BLK, onFace(-1.2, 11.55, 0.68), [SLANT, 0, 0]); // its pin-prick pupil
put(BODY, box(1.1, 1.1, 0.3), BLK, onFace(1.35, 11.4, 0.15), [SLANT, 0, 0]); // the small eye's socket
put(BODY, box(0.8, 0.8, 0.4), WHITE, onFace(1.35, 11.4, 0.35), [SLANT, 0, 0]); // the small eye
put(BODY, box(0.26, 0.26, 0.1), BLK, onFace(1.3, 11.45, 0.58), [SLANT, 0, 0]); // its pupil
put(BODY, box(1.9, 0.4, 0.4), DUST, onFace(-1.35, 13.25, 0.2), [SLANT, 0, -0.35]); // a brow shooting UP over the big eye
put(BODY, box(1.5, 0.4, 0.4), DUST, onFace(1.35, 12.3, 0.2), [SLANT, 0, -0.45]); // a brow slammed DOWN over the small one
// the SCREAM: a tall open mouth, a few teeth on its top edge, a tongue flopping out over its bottom lip
put(BODY, box(2.6, 2.3, 0.3), BLK, onFace(0.1, 8.6, 0.15), [SLANT, 0, 0.08]); // y ~7.45..9.75
for (let k = 0; k < 3; k++) spike(BODY, onFace(-0.7 + k * 0.7, 9.7, 0.36), [0, -1, 0], 0.5, 0.2, WHITE, 4);
put(BODY, box(1.3, 1.4, 0.3), TONGUE, onFace(0.35, 7.7, 0.5), [SLANT - 0.35, 0, 0.12]); // the tongue, lolling out

// ---- THE SPIN PART: sand bands spiralling round the funnel (each a block a little outside the surface), + junk
for (let i = 0; i < 40; i++) {
  const a = i * 0.55;
  const y = 1.5 + i * 0.42;
  const r = R(y) + 1.2;
  const b = put(SPIN, box(2.6, 0.8, 1.0), i % 3 ? SAND3 : DUST, [Math.cos(a) * r, y, Math.sin(a) * r]);
  b.rotation.y = -a + Math.PI / 2; // along the swirl
}
// junk caught in the wind, orbiting further out (none touching the funnel)
const jr = (y) => R(y) + 3.2;
const junk = (a, y, f) => f([Math.cos(a) * jr(y), y, Math.sin(a) * jr(y)], a);
junk(0.3, 6, (p) => { put(SPIN, blob(1.1, 0.9, 1.0, 0), ROCK, p); });
junk(2.2, 13, (p) => { put(SPIN, blob(1.4, 1.1, 1.2, 0), ROCK2, p); });
junk(4.4, 9, (p) => { put(SPIN, blob(0.9, 0.8, 0.9, 0), ROCK, p); });
// a cactus chunk, tumbling (a stem + one arm)
junk(1.2, 10, (p, a) => {
  const c = put(SPIN, box(1.1, 3.4, 1.1), CACT, p); c.rotation.set(0.6, a, 0.9);
  const arm = put(SPIN, box(0.8, 1.6, 0.8), CACT2, [p[0] + 0.9, p[1] + 0.8, p[2]]); arm.rotation.set(0.6, a, 0.2);
});
// two bones
junk(3.3, 15, (p, a) => { const b = put(SPIN, box(3.2, 0.5, 0.5), BONE, p); b.rotation.set(0.3, a, 0.5); put(SPIN, ball(0.5, 1), BONE, [p[0] + Math.cos(a + 1.57) * 0, p[1] + 0.25 + 0.6, p[2]]); });
junk(5.4, 4, (p, a) => { const b = put(SPIN, box(2.6, 0.45, 0.45), BONE, p); b.rotation.set(-0.4, a, -0.3); });
// tumbleweeds: loose tangles of twig sticks round a ball
[[2.8, 7], [5.9, 12.5]].forEach(([a, y]) => junk(a, y, (p) => {
  put(SPIN, ball(0.9, 1), WEED2, p);
  for (let k = 0; k < 6; k++) {
    const d = [Math.cos(k * 1.1), Math.sin(k * 1.7) * 0.8, Math.sin(k * 1.1)];
    limb(SPIN, [p[0] + d[0] * 0.5, p[1] + d[1] * 0.5, p[2] + d[2] * 0.5], [p[0] + d[0] * 1.5, p[1] + d[1] * 1.5, p[2] + d[2] * 1.5], 0.12, 0.08, WEED, 4);
  }
}));
// glowing sparks of dust
for (let i = 0; i < 10; i++) {
  const a = i * 0.83 + 0.4, y = 2 + i * 1.6;
  put(SPIN, ball(0.25, 1), SPARK, [Math.cos(a) * (R(y) + 1.9), y, Math.sin(a) * (R(y) + 1.9)]);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 0.5, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
