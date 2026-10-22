// META {"name":"Stinger Bee","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ffc83c","bg":"#16202a","cam":[-9,6,-11],"look":[0,3,0]}
// ==== MODEL START
// MEADOW'S DISASTER, redesigned (owner: "every disaster guardian ... 1000x better looking", "same creatures, way
// better"): the QUEEN BEE - a big fuzzy queen with a jewelled crown, huge compound eyes glaring red, curled antennae,
// mandibles, a long segmented striped abdomen with a glowing stinger, six bent legs, two pairs of veined glassy wings
// on their own bones (WingL / WingR: they buzz in the game) - and her ring of eight worker bees orbiting her (Spin).
// Faces -Z, hovering ~9 up.
const YEL = S(0xffc531), YEL2 = S(0xf2a614), FUZZ = S(0xffd347), CREAM = S(0xfff1c4), BLK = S(0x221a16), BLK2 = S(0x342822);
const EYEB = P(0x2a1f3d), GLINT = P(0xffffff), DARK = P(0x0b0807), WING = P(0xdff4ff), WING2 = P(0xc4e4f6), VEIN = P(0x8fb3cc);
const STING = P(0x2b2b2b), GOLD = S(0xffcf3a), RED = G(0xff3324), GEM = G(0xff4fd2), GEM2 = G(0x5fd8ff), TIP = G(0xffe27a), POLLEN = G(0xfff08a);
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateX(Math.PI / 2); return g; };
const RING = bone('Body', null, [0, 3, 0]);
const worker = (c, s, yaw) => {
  const g = new T.Group(); const lc = loc(RING, c); g.position.set(lc[0], lc[1], lc[2]); g.rotation.y = yaw; RING.add(g);
  const P2 = (geo, mat, p, r) => put(g, geo, mat, p, r);
  P2(box(2.2 * s, 2.0 * s, 1.0 * s), FUZZ, [0, 0, -0.2 * s]);
  P2(box(2.4 * s, 2.2 * s, 0.9 * s), YEL, [0, -0.1 * s, 0.75 * s]);
  P2(box(2.3 * s, 2.1 * s, 0.7 * s), BLK, [0, -0.15 * s, 1.5 * s]);
  P2(box(1.9 * s, 1.7 * s, 0.7 * s), YEL, [0, -0.2 * s, 2.15 * s]);
  P2(box(1.3 * s, 1.2 * s, 0.6 * s), BLK, [0, -0.25 * s, 2.75 * s]);
  spike(g, [0, -0.3 * s, 3.0 * s], [0, -0.2, 1], 1.0 * s, 0.26 * s, STING, 4);
  P2(box(2.1 * s, 1.9 * s, 1.5 * s), BLK, [0, 0.2 * s, -1.4 * s]);
  [-1, 1].forEach((sd) => {
    P2(box(0.8 * s, 0.95 * s, 0.25 * s), EYEB, [sd * 0.55 * s, 0.35 * s, -2.2 * s]);
    P2(box(0.42 * s, 0.5 * s, 0.2 * s), RED, [sd * 0.5 * s, 0.3 * s, -2.35 * s]);
    P2(box(0.95 * s, 0.24 * s, 0.25 * s), DARK, [sd * 0.5 * s, 0.95 * s, -2.25 * s], [0, 0, sd * 0.45]);
    limb(g, [sd * 0.35 * s, 1.1 * s, -1.8 * s], [sd * 0.85 * s, 2.1 * s, -2.4 * s], 0.08 * s, 0.07 * s, BLK, 4);
    P2(ball(0.2 * s, 1), TIP, [sd * 0.9 * s, 2.2 * s, -2.45 * s]);
    P2(box(2.6 * s, 0.1 * s, 1.4 * s), WING, [sd * 1.7 * s, 1.35 * s, 0.1 * s], [0, sd * 0.15, sd * 0.5]);
    P2(box(1.8 * s, 0.08 * s, 1.0 * s), WING2, [sd * 1.4 * s, 1.1 * s, 1.0 * s], [0, -sd * 0.2, sd * 0.35]);
    for (let k = 0; k < 2; k++) limb(g, [sd * 0.6 * s, -0.8 * s, -0.7 * s + k * 0.8 * s], [sd * 0.95 * s, -1.6 * s, -0.9 * s + k * 0.8 * s], 0.11 * s, 0.08 * s, BLK, 4);
  });
};
worker([0, 3, 0], 1.6, 0);
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
