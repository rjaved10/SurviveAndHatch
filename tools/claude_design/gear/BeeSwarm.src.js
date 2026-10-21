// META {"name":"Bee Swarm","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ffc83c","bg":"#16202a","cam":[-26,16,-30],"look":[0,9,0],"top":0}
// ==== MODEL START
// MEADOW'S DISASTER (owner: "im not liking meadows disaster" -> "giant bee swarm"): a big ANGRY QUEEN BEE leading a
// ring of worker bees (the ring spins round her in the game - its own bone 'Spin'). Chunky stud-built bees: yellow +
// black stripes, glossy wings, a stinger out, angry slanted eyes. Faces -Z (the game turns it), hovering ~9 up.
//STUDS
const YEL = S(0xffc83c), YEL2 = S(0xf0a91e), BLK = S(0x1c1612), WING = P(0xd8f0ff), WING2 = P(0xb8dcf2);
const STING = P(0x2a2a2a), WHITE = P(0xffffff), DARK = P(0x0a0806), RED = G(0xff3b2a), GOLD = G(0xffe27a);
const Q = bone('Body', null, [0, 9, 0]);
const RING = bone('Spin', null, [0, 9, 0]);
// one bee: body (striped), head, eyes, stinger, wings, antennae, legs. c = centre, s = size, face dir = -Z
const bee = (parent, c, s, angry) => {
  const [x, y, z] = c;
  // the abdomen: three stripes, getting smaller to the back
  put(parent, box(2.4 * s, 2.2 * s, 1.0 * s), YEL, [x, y, z + 0.6 * s]);
  put(parent, box(2.5 * s, 2.3 * s, 0.7 * s), BLK, [x, y, z + 1.4 * s]);
  put(parent, box(2.2 * s, 2.0 * s, 0.8 * s), YEL, [x, y, z + 2.1 * s]);
  put(parent, box(1.8 * s, 1.6 * s, 0.6 * s), BLK, [x, y, z + 2.8 * s]);
  spike(parent, [x, y - 0.1 * s, z + 3.1 * s], [0, -0.15, 1], 1.2 * s, 0.32 * s, STING, 4); // the stinger
  // the thorax + head
  put(parent, box(2.0 * s, 1.9 * s, 1.0 * s), YEL2, [x, y + 0.1 * s, z - 0.4 * s]);
  put(parent, box(2.2 * s, 2.0 * s, 1.6 * s), BLK, [x, y + 0.3 * s, z - 1.6 * s]);
  [-1, 1].forEach((sd) => {
    // big eyes, a white glint, an angry brow
    put(parent, box(0.8 * s, 0.9 * s, 0.2 * s), angry ? RED : WHITE, [x + sd * 0.52 * s, y + 0.5 * s, z - 2.45 * s]);
    put(parent, box(0.3 * s, 0.45 * s, 0.22 * s), DARK, [x + sd * 0.42 * s, y + 0.42 * s, z - 2.52 * s]);
    put(parent, box(0.95 * s, 0.25 * s, 0.25 * s), DARK, [x + sd * 0.5 * s, y + 1.05 * s, z - 2.5 * s], [0, 0, sd * 0.45]);
    // antennae with gold tips
    limb(parent, [x + sd * 0.4 * s, y + 1.3 * s, z - 2 * s], [x + sd * 0.9 * s, y + 2.4 * s, z - 2.6 * s], 0.09 * s, 0.07 * s, BLK, 4);
    put(parent, ball(0.22 * s, 1), GOLD, [x + sd * 0.95 * s, y + 2.5 * s, z - 2.65 * s]);
    // wings: two glossy panels up and out
    put(parent, box(2.4 * s, 0.12 * s, 1.5 * s), WING, [x + sd * 1.6 * s, y + 1.5 * s, z - 0.2 * s], [0, 0, sd * 0.45]);
    put(parent, box(1.7 * s, 0.1 * s, 1.1 * s), WING2, [x + sd * 1.4 * s, y + 1.3 * s, z + 0.8 * s], [0, 0, sd * 0.3]);
    // legs
    for (let k = 0; k < 2; k++) limb(parent, [x + sd * 0.7 * s, y - 0.8 * s, z - 0.8 * s + k * 0.8 * s], [x + sd * 1.0 * s, y - 1.6 * s, z - 1.0 * s + k * 0.8 * s], 0.12 * s, 0.09 * s, BLK, 4);
  });
  // the mouth: a little snarl of white teeth
  put(parent, box(1.2 * s, 0.35 * s, 0.2 * s), DARK, [x, y - 0.25 * s, z - 2.45 * s]);
  for (let k = 0; k < 3; k++) put(parent, box(0.22 * s, 0.25 * s, 0.22 * s), WHITE, [x - 0.4 * s + k * 0.4 * s, y - 0.12 * s, z - 2.5 * s]);
};
// the queen: big, a gold crown
bee(Q, [0, 9, 0], 2.4, true);
for (let i = 0; i < 5; i++) spike(Q, [-1.6 + i * 0.8, 12.6, -3.6], [0, 1, 0.1], 1.1 - Math.abs(i - 2) * 0.2 + 0.4, 0.28, YEL2, 4);
put(Q, box(4.2, 0.6, 0.6), YEL2, [0, 12.5, -3.6]);
// the workers: six, round her in a ring (tilted), each a bit different in size
for (let i = 0; i < 6; i++) {
  const a = i / 6 * Math.PI * 2;
  const r = 9.5;
  bee(RING, [Math.cos(a) * r, 9 + Math.sin(a * 2) * 1.6, Math.sin(a) * r], 0.9 + (i % 3) * 0.12, true);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Spin: [0, 0, 0] } }, { t: 1, b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
