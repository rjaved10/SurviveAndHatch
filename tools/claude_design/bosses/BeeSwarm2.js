// META {"name":"Bee Swarm","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ffc83c","bg":"#16202a","cam":[-34,22,-40],"look":[0,8,0]}
// ==== MODEL START
// MEADOW'S DISASTER, redesigned (owner: "every disaster guardian ... 1000x better looking", "same creatures, way
// better"): the QUEEN BEE - a big fuzzy queen with a jewelled crown, huge compound eyes glaring red, curled antennae,
// mandibles, a long segmented striped abdomen with a glowing stinger, six bent legs, two pairs of veined glassy wings
// on their own bones (WingL / WingR: they buzz in the game) - and her ring of eight worker bees orbiting her (Spin).
// Faces -Z, hovering ~9 up.
const YEL = S(0xffc531), YEL2 = S(0xf2a614), FUZZ = S(0xffd347), CREAM = S(0xfff1c4), BLK = S(0x221a16), BLK2 = S(0x342822);
const EYEB = P(0x6a45a8), GLINT = P(0xffffff), DARK = P(0x0b0807), WING = P(0xdff4ff), WING2 = P(0xc4e4f6), VEIN = P(0x8fb3cc);
const STING = P(0x2b2b2b), GOLD = S(0xffcf3a), RED = G(0xff3324), GEM = G(0xff4fd2), GEM2 = G(0x5fd8ff), TIP = G(0xffe27a), POLLEN = G(0xfff08a);
const cylZ = (r, len, seg) => { const g = new T.CylinderGeometry(r, r, len, seg || 12); g.rotateX(Math.PI / 2); return g; };
const Q = bone('Body', null, [0, 9, 0]);
const WL = bone('WingL', 'Body', [-1.9, 11.6, -0.4]);
const WR = bone('WingR', 'Body', [1.9, 11.6, -0.4]);
const RING = bone('Spin', null, [0, 9, 0]);

// ---- THE QUEEN
// thorax: a fuzzy gold block with a cream fur collar
put(Q, box(4.6, 4.2, 3.8), FUZZ, [0, 9.8, -0.6]);
put(Q, box(5.0, 1.0, 4.0), CREAM, [0, 11.3, -1.4]);
for (let i = 0; i < 10; i++) {
  const a = i / 10 * Math.PI * 2;
  spike(Q, [Math.cos(a) * 2.2, 10.6 + Math.sin(a * 3) * 0.3, -2.2 + Math.sin(a) * 0.3], [Math.cos(a), 0.25, -0.5], 0.9, 0.35, CREAM, 4);
}
// abdomen: five segments, gold / black, tapering backward and a little down
[[1.6, 5.4, 5.0, YEL], [2.9, 5.8, 5.3, BLK], [4.2, 5.4, 4.9, YEL2], [5.4, 4.6, 4.1, BLK], [6.5, 3.6, 3.2, YEL], [7.4, 2.4, 2.1, BLK]].forEach(([z, w, h, m], i) => {
  put(Q, box(w, h, 1.4), m, [0, 9.4 - i * 0.28, z]);
});
// the stinger: a long dark lance with a glowing tip
spike(Q, [0, 7.9, 8.1], [0, -0.25, 1], 3.0, 0.6, STING, 5);
put(Q, ball(0.32, 1), TIP, [0, 7.2, 10.9]);
// head: black, wide, with huge compound eyes
put(Q, box(4.8, 4.0, 3.2), BLK, [0, 10.4, -3.8]);
put(Q, box(4.2, 1.2, 0.6), BLK2, [0, 8.6, -5.2]);
[-1, 1].forEach((sd) => {
  // SMUG QUEEN (owner: "why do all the facial expressions look the same"): big glossy eyes, HALF-LIDDED (a gold
  // lid over each one's top half), long lashes, a white shine - she looks down her nose at you
  put(Q, box(1.6, 1.8, 0.15), EYEB, [sd * 1.2, 10.4, -5.475]); // eye: z -5.4..-5.55
  put(Q, box(0.42, 0.42, 0.06), GLINT, [sd * 1.2 + 0.35, 10.0, -5.58]); // shine, on the eye's lower half
  put(Q, box(1.7, 0.85, 0.2), YEL2, [sd * 1.2, 10.93, -5.65]); // the lazy half-lid: z -5.55..-5.75
  put(Q, box(1.7, 0.12, 0.06), DARK, [sd * 1.2, 10.5, -5.78]); // its lower edge line
  for (let k = 0; k < 3; k++) spike(Q, [sd * (0.75 + k * 0.42), 10.5, -5.78], [sd * (0.4 + k * 0.3), -0.35, -0.6], 0.55, 0.08, DARK, 3); // lashes
  // mandibles: hooked jaws under the face
  limb(Q, [sd * 0.8, 8.4, -5.3], [sd * 0.3, 7.6, -6.2], 0.28, 0.16, BLK2, 4);
  // antennae: up, out, then curling forward, gold glowing tips
  chain(Q, [[sd * 0.8, 12.3, -4.6], [sd * 1.6, 14.0, -5.4], [sd * 2.6, 14.8, -6.3], [sd * 2.9, 14.2, -6.9]], 0.16, 0.11, BLK, 4);
  put(Q, ball(0.34, 1), TIP, [sd * 2.95, 14.05, -7.0]);
  // six legs: bent, black, little cream fuzzy feet
  [-1.6, 0, 1.4].forEach((z, k) => {
    const knee = [sd * 3.4, 8.0 - k * 0.1, -0.6 + z * 0.9];
    limb(Q, [sd * 1.6, 8.4, -0.6 + z * 0.6], knee, 0.3, 0.24, BLK, 4);
    limb(Q, knee, [sd * 3.0, 5.9, -0.9 + z * 1.0], 0.24, 0.18, BLK, 4);
    put(Q, blob(0.4, 0.3, 0.45, 1), CREAM, [sd * 3.0, 5.7, -0.95 + z * 1.0]);
  });
});
// her brows: the left one ARCHED up high (unimpressed), the right one low + flat over its lid
put(Q, box(1.6, 0.3, 0.2), DARK, [-1.2, 12.05, -5.5], [0, 0, 0.22]);
put(Q, box(1.6, 0.3, 0.2), DARK, [1.2, 11.55, -5.5], [0, 0, 0.05]);
// a SMIRK: a short mouth line, its right corner tucked up, on the lower face band
put(Q, box(1.3, 0.22, 0.06), DARK, [0.25, 8.72, -5.53], [0, 0, 0.28]);
put(Q, box(0.22, 0.4, 0.06), DARK, [0.92, 8.98, -5.53], [0, 0, 0.5]); // the dimple at its up-turned corner
// the crown: a gold band with five points, gems in it
put(Q, box(3.6, 0.8, 2.4), GOLD, [0, 12.75, -3.9]);
for (let i = 0; i < 5; i++) {
  const x = -1.5 + i * 0.75;
  spike(Q, [x, 13.1, -4.9], [0, 1, 0], 1.3 - Math.abs(i - 2) * 0.25, 0.3, GOLD, 4);
}
put(Q, ball(0.38, 1), GEM, [0, 12.75, -5.15]);
put(Q, ball(0.26, 1), GEM2, [-1.2, 12.75, -5.15]);
put(Q, ball(0.26, 1), GEM2, [1.2, 12.75, -5.15]);
// ---- THE WINGS (own bones): a big forewing + a hindwing each side, glassy with dark veins
[['L', -1, WL], ['R', 1, WR]].forEach(([s, sd, W]) => {
  put(W, box(5.8, 0.14, 2.6), WING, [sd * 4.6, 13.0, 0.2], [0, sd * 0.2, sd * 0.42]);
  put(W, box(5.4, 0.18, 0.18), VEIN, [sd * 4.6, 13.08, 0.2], [0, sd * 0.2, sd * 0.42]);
  put(W, box(4.6, 0.18, 0.18), VEIN, [sd * 4.3, 12.98, 0.95], [0, sd * 0.05, sd * 0.42]);
  put(W, box(4.0, 0.12, 2.0), WING2, [sd * 3.8, 12.3, 2.1], [0, -sd * 0.25, sd * 0.3]);
  put(W, box(3.6, 0.16, 0.16), VEIN, [sd * 3.8, 12.36, 2.1], [0, -sd * 0.25, sd * 0.3]);
});

// ---- THE WORKERS: eight smaller bees orbiting her (each with wings, angry red eyes, a stinger) + pollen sparks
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
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2;
  const r = 13.5;
  // each one faces along the orbit (tangent), bobbing up and down round the ring
  worker([Math.cos(a) * r, 9 + Math.sin(a * 3) * 1.8, Math.sin(a) * r], 0.85 + (i % 3) * 0.13, -a);
  // a trail of glowing pollen behind it
  for (let k = 1; k <= 3; k++) {
    const b = a - k * 0.11;
    put(RING, ball(0.22 - k * 0.04, 1), POLLEN, [Math.cos(b) * r, 9 + Math.sin(b * 3) * 1.8 - 0.3, Math.sin(b) * r]);
  }
}

// ==== ANIMATIONS: the wings buzz (Z = flap up / down), the ring orbits
anim('Idle', { dur: 0.16, loop: true, keys: [
  { t: 0, e: 'l', b: { WingL: [0, 0, -30], WingR: [0, 0, 30] } },
  { t: 0.08, e: 'l', b: { WingL: [0, 0, 28], WingR: [0, 0, -28] } },
] });
anim('Swarm', { dur: 2.4, loop: true, keys: [
  { t: 0, e: 'l', b: { Spin: [0, 0, 0], WingL: [0, 0, -30], WingR: [0, 0, 30] } },
  { t: 1.2, e: 'l', b: { Spin: [0, 180, 0], WingL: [0, 0, 28], WingR: [0, 0, -28] }, r: { y: 0.6 } },
] });
// ==== MODEL END
