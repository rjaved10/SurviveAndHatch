// META {"name":"The Reaper","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff4ad0","bg":"#100818","cam":[-28,13,-34],"look":[0,11,0]}
// ==== MODEL START
// SHADOW'S DISASTER - the OLD reaper rebuilt (owner: "the old shadow king and reaper was better looking", "rebuild it
// ... exactly like that", "same size same everything make it 10000x cooler"): a hooded skeleton reaper - black hood +
// tattered robe, a bone SKULL with glowing pink eyes + a grin of teeth, an open ribcage, bony arms + clawed hands, a
// long SCYTHE with a segmented bone-white blade, a fan of jagged dark WINGS off its back. Round it (Spin): violet orbs,
// little skulls, snatching ghost hands. Cooler: soul-fire in its eye sockets, a glowing violet heart in the ribs, runes
// burning along the blade, a chain round its waist, a violet glow under the hood + on the hem. Faces -Z, ground y = 0
// (the game floats it), ~24 tall (scaled to the old one's size in game).
const CLOAK = S(0x14101c), CLOAK2 = S(0x1e1828), CLOAK3 = S(0x0c0a12), BONE = S(0xeee8e0), BONE2 = S(0xcfc6bc), WOOD = S(0x4a2e1e), WOOD2 = S(0x6a4428);
const BLADE = S(0xe8e8ee), BLADE2 = S(0xc8c8d4), VOIDC = P(0x050308), BLK = P(0x120a10), EYE = G(0xff3a8a), EYE2 = G(0xffb0e0);
const VIO = G(0xb04aff), VIO2 = G(0xe0a8ff), PINK = G(0xff4ad0), CHAIN = S(0x5a5a66), ORB = G(0x9a3aff);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
// ---- the ROBE: long, tattered, ragged strips to the floor, a violet glow on its hem
put(BODY, new T.CylinderGeometry(2.6, 4.4, 10.0, 8), CLOAK, [0, 5.6, 0.2], [0, Math.PI / 8, 0]); // y 0.6..10.6
for (let k = 0; k < 14; k++) {
  const a = k / 14 * Math.PI * 2, L = 1.2 + (k % 3) * 0.6;
  put(BODY, box(0.9, L, 0.4), k % 2 ? CLOAK2 : CLOAK3, [Math.cos(a) * 4.3, 0.9 - L / 2 + 0.3, 0.2 + Math.sin(a) * 4.3], [0, -a + Math.PI / 2, (k % 2 ? 1 : -1) * 0.12]);
}
put(BODY, new T.CylinderGeometry(4.45, 4.5, 0.25, 8), VIO, [0, 0.9, 0.2], [0, Math.PI / 8, 0]);
[[1.8, 4.0], [-1.6, 6.4], [1.2, 8.4]].forEach(([x, y]) => put(BODY, box(0.12, 2.2, 0.3), CLOAK2, [x, y, 0.2 - (2.6 + (10.6 - y) / 10 * 1.8) * 0.92 - 0.05], [-0.18, 0, 0])); // folds
// a chain round its waist, a little skull hanging off it
for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; put(BODY, new T.TorusGeometry(0.28, 0.08, 4, 8), CHAIN, [Math.cos(a) * 2.85, 10.0 + Math.sin(a * 2) * 0.1, 0.2 + Math.sin(a) * 2.85], [0, -a + (k % 2 ? Math.PI / 2 : 0), 0]); }
// ---- the TORSO: black, an OPEN RIBCAGE on the front - spine, ribs - a glowing violet heart inside
put(BODY, box(4.4, 5.0, 2.8), CLOAK, [0, 13.1, 0.4]); // y 10.6..15.6, front z -1.0
put(BODY, box(3.4, 4.2, 0.2), VOIDC, [0, 13.1, -1.02]);
put(BODY, box(0.45, 4.2, 0.3), BONE, [0, 13.1, -1.12]); // the spine/sternum
for (let k = 0; k < 4; k++) {
  const y = 14.8 - k * 0.95, w = 1.4 - k * 0.12;
  [-1, 1].forEach((sd) => { put(BODY, box(w, 0.32, 0.3), BONE, [sd * (0.22 + w / 2), y, -1.12], [0, 0, sd * -0.25]); put(BODY, box(0.32, 0.6, 0.3), BONE2, [sd * (0.25 + w), y - 0.3, -1.1]); });
}
put(BODY, ball(0.55, 1), VIO, [0.55, 13.4, -0.85]); // the heart, glowing between the ribs
put(BODY, ball(0.3, 1), VIO2, [0.55, 13.4, -1.2]);
// ---- the HOOD + SKULL
put(BODY, box(4.4, 4.6, 4.2), CLOAK, [0, 17.6, 0.6]); // y 15.3..19.9, front z -1.5
put(BODY, box(2.2, 1.6, 2.0), CLOAK, [0, 20.4, 1.6], [0.4, 0, 0]); // the hood's peak
put(BODY, box(3.6, 3.8, 0.4), VOIDC, [0, 17.5, -1.52]); // the dark of the hood
put(BODY, box(3.2, 0.2, 0.3), VIO, [0, 19.45, -1.62]); // a violet glow round the hood's inside edge
[-1, 1].forEach((sd) => put(BODY, box(0.2, 3.6, 0.3), VIO, [sd * 1.7, 17.6, -1.62]));
// the skull: bone-white, glowing pink eyes in deep black sockets, soul-fire rising out of them, a grin of teeth
put(BODY, box(2.6, 2.4, 1.6), BONE, [0, 17.9, -1.6]); // the cranium (front z -2.4)
put(BODY, box(2.0, 0.9, 1.4), BONE2, [0, 16.3, -1.7]); // the jaw
[-1, 1].forEach((sd) => {
  put(BODY, box(0.85, 0.75, 0.2), BLK, [sd * 0.62, 18.1, -2.42]); // sockets
  put(BODY, box(0.5, 0.42, 0.42), EYE, [sd * 0.62, 18.1, -2.5]); // glowing eyes (thick)
  put(BODY, box(0.22, 0.2, 0.2), EYE2, [sd * 0.62 - 0.08, 18.18, -2.72]);
  spike(BODY, [sd * 0.72, 18.5, -2.5], [sd * 0.25, 1, -0.1], 1.0, 0.22, PINK, 4); // soul-fire licking up out of them
});
spike(BODY, [0, 17.3, -2.45], [0, 1, 0], 0.45, 0.2, BLK, 3); // the nose hole
put(BODY, box(1.9, 0.5, 0.2), BLK, [0, 16.75, -2.42]);
for (let k = 0; k < 6; k++) put(BODY, box(0.24, 0.42, 0.2), BONE, [-0.75 + k * 0.3, 16.75, -2.5]); // teeth
// ---- the ARMS: black sleeves, bone forearms, clawed bony hands
const hand = (h, sd, spread) => {
  put(BODY, box(0.8, 0.7, 0.6), BONE, h);
  for (let k = 0; k < 4; k++) { const ang = (k - 1.5) * spread; limb(BODY, [h[0] + (k - 1.5) * 0.18, h[1] + 0.2, h[2] - 0.2], [h[0] + (k - 1.5) * 0.18 + Math.sin(ang) * 1.1, h[1] + Math.cos(ang) * 1.1, h[2] - 0.7], 0.1, 0.08, BONE2, 4); }
  limb(BODY, [h[0] - sd * 0.4, h[1], h[2]], [h[0] - sd * 0.9, h[1] + 0.6, h[2] - 0.5], 0.1, 0.08, BONE2, 4); // thumb
};
[[1, [2.6, 15.0, 0.4], [4.0, 12.6, -1.4], [4.4, 12.6, -3.0]], [-1, [-2.6, 15.0, 0.4], [-4.0, 13.4, -1.2], [-4.6, 14.8, -2.6]]].forEach(([sd, sh, el, h]) => {
  limb(BODY, sh, el, 0.95, 0.85, CLOAK2, 6); // the sleeve
  put(BODY, new T.CylinderGeometry(0.9, 1.1, 0.5, 6), CLOAK3, el); // its ragged cuff
  limb(BODY, el, h, 0.22, 0.2, BONE, 4); // the bone forearm
  hand(h, sd, sd > 0 ? 0.0 : 0.25);
  put(BODY, box(1.6, 1.0, 2.0), CLOAK2, [sd * 2.6, 15.6, 0.4]); // the shoulder of the cloak
});
// ---- the SCYTHE (right hand, +X): a long dark wooden shaft with bands, a skull cap, the segmented bone-white blade
const HX = 4.4, HZ = -3.0;
const SCY = bone('Scythe', 'Body', [4.4, 12.6, -3.0]); // (its own piece: it SWINGS when the reaper slaps you)
limb(SCY, [HX, 2.4, HZ], [HX, 22.4, HZ], 0.24, 0.24, WOOD, 6);
[5.0, 9.0, 12.0, 15.8, 20.8].forEach((y) => put(SCY, box(0.62, 0.3, 0.62), y === 12.0 ? WOOD2 : CHAIN, [HX, y, HZ]));
put(SCY, box(1.0, 1.0, 1.0), BONE, [HX, 22.8, HZ]); // skull cap
put(SCY, box(0.62, 0.22, 0.1), BLK, [HX, 22.9, HZ - 0.52]);
// the blade: chunky bone-white segments sweeping out from the top + curling down, a burning pink edge + runes
let bp = [HX - 0.2, 22.2, HZ];
for (let k = 0; k < 7; k++) {
  const a = Math.PI * (0.95 - k * 0.13), L = 1.45;
  const q = [bp[0] + Math.cos(a) * L, bp[1] + Math.sin(a) * L * 0.85 + (k < 2 ? 0.5 : 0), HZ];
  const mid = [(bp[0] + q[0]) / 2, (bp[1] + q[1]) / 2, HZ], ang = Math.atan2(q[1] - bp[1], q[0] - bp[0]);
  const w = 1.25 - k * 0.12;
  put(SCY, box(L + 0.15, w, 0.35), k % 2 ? BLADE2 : BLADE, mid, [0, 0, ang]);
  put(SCY, box(L * 0.8, 0.18, 0.4), PINK, [mid[0] + Math.sin(ang) * -w * 0.35, mid[1] - Math.cos(ang) * -w * 0.35, HZ], [0, 0, ang]); // the glowing edge
  if (k % 2 === 0) put(SCY, box(0.22, 0.22, 0.42), VIO2, [mid[0], mid[1], HZ], [0, 0, ang + 0.78]); // runes
  bp = q;
}
spike(SCY, bp, [-0.5, -1, 0], 1.2, 0.4, BLADE, 4); // the tip
// ---- the WINGS: a fan of jagged dark blades off its back
for (let k = 0; k < 10; k++) {
  const sd = k < 5 ? -1 : 1, i = k % 5, a = (0.25 + i * 0.32);
  const d = [sd * Math.cos(a), Math.sin(a) * 0.9 + 0.1, 0.45];
  spike(BODY, [sd * 1.4, 15.0, 1.8], d, 6.0 + (i % 2) * 2.0 - i * 0.3, 0.9, i % 2 ? CLOAK2 : CLOAK3, 4);
  put(BODY, box(0.3, 0.3, 0.3), VIO, [sd * 1.4 + d[0] * (5.6 + (i % 2) * 2.0 - i * 0.3), 15.0 + d[1] * (5.6 + (i % 2) * 2.0 - i * 0.3), 1.8 + d[2] * (5.6 + (i % 2) * 2.0 - i * 0.3)]); // glowing tips
}
// ---- SPIN: violet orbs, little skulls, snatching ghost hands
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; put(SPIN, ball(0.7, 1), ORB, [Math.cos(a) * 10.5, 5 + (k % 3) * 3.4, Math.sin(a) * 10.5]); }
for (let k = 0; k < 5; k++) {
  const a = k / 5 * Math.PI * 2 + 0.6, c = [Math.cos(a) * 9, 7 + (k % 2) * 4, Math.sin(a) * 9];
  put(SPIN, box(1.0, 0.9, 1.0), BONE, c);
  [-1, 1].forEach((e) => put(SPIN, box(0.25, 0.22, 1.06), EYE, [c[0] + e * 0.22, c[1] + 0.1, c[2]]));
}
for (let k = 0; k < 4; k++) {
  const a = k / 4 * Math.PI * 2 + 0.2, c = [Math.cos(a) * 11.5, 3 + k * 1.5, Math.sin(a) * 11.5];
  put(SPIN, box(0.8, 0.7, 0.5), VIO2, c);
  for (let f = 0; f < 4; f++) put(SPIN, box(0.16, 0.8, 0.16), VIO, [c[0] + (f - 1.5) * 0.2, c[1] + 0.7, c[2]]);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
