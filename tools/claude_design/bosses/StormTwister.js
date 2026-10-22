// META {"name":"Storm Twister","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#5ff2ff","bg":"#121626","cam":[-30,16,-34],"look":[0,9,0]}
// ==== MODEL START
// STORM'S TWISTER STRIKE (a dark electric twister, lightning crawling up it - from the desert one's shape). Was:
// DESERT'S TORNADO STRIKE (the Sand Tornado's mini twisters - same look, no face): from SandTornado.js. Was:
// DESERT'S DISASTER, redesigned (owner: "every disaster ... 1000x better looking"; "its a tornado" - renamed SAND
// TORNADO): a fat funnel of stacked sand rings, narrow at the ground and wide at the top, with an ANGRY FACE on its
// front (glowing eyes, heavy brows, a jagged grin) - the Body. Round it, on the Spin part (it whirls in the game):
// sand bands spiralling up the funnel and the junk it has sucked up - rocks, a cactus chunk, bones, tumbleweeds,
// sand clumps. Every piece sits on / beside the funnel, nothing pokes through. Faces -Z, ground y = 0.
const SAND = S(0x3b3f73), SAND2 = S(0x2a2f55), SAND3 = S(0x6a72b0), DUST = S(0x4f5590), ROCK = S(0x2b3463), ROCK2 = S(0x39448a);
const CACT = G(0xffe14a), CACT2 = G(0x5ff2ff), BONE = G(0xffe14a), WEED = G(0x5ff2ff), WEED2 = S(0x1d2140);
const BLK = P(0x1b120a), WHITE = P(0xffffff), EYE = G(0xffd23a), SPARK = G(0x9ff6ff);
const BODY = bone('Funnel', null, [0, 9, 0]);
const SPIN = bone('Swirl', null, [0, 9, 0]);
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
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, e: 'l', b: { Swirl: [0, 0, 0] } }, { t: 0.5, e: 'l', b: { Swirl: [0, 180, 0] } }] });
// ==== MODEL END
