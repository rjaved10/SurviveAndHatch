// META {"name":"Blizzard Spirit","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#8fd8ff","bg":"#13202c","cam":[-28,15,-34],"look":[0,9,0]}
// ==== MODEL START
// FROZEN'S DISASTER, redesigned (owner: "every disaster ... 1000x better looking"): the BLIZZARD SPIRIT - a hooded
// wraith of ice + snow that floats in the air. A tall pointed hood of stacked ice blocks, a pitch-dark face in it
// with two glowing eyes and a jagged frost grin, a layered cloak that narrows down into a swirl of snow with icicle
// tatters hanging off each tier, two long arms ending in clawed ice hands, frost crystals on its shoulders, a glowing
// ice heart. Round it (Spin - it whirls in the game): snow clouds, ice shards, snowballs, glowing snowflakes.
// Every piece sits on / against another. Faces -Z, the body ~6..20 up.
const SNOW = S(0xf2f8ff), SNOW2 = S(0xdbe9f7), ICEB = S(0xa9d6f2), ICEB2 = S(0x7fb8e0), ICEB3 = S(0x5d93c4), CLOUD = S(0xe8f1fb), CLOUD2 = S(0xc8dbee);
const VOID = P(0x0a1220), WHITE = P(0xffffff), EYE = G(0x7ff0ff), GLOW = G(0xbff6ff), FLAKE = G(0xe8fbff), SHARD = P(0xbfe9ff);
const BODY = bone('Body', null, [0, 9, 0]);
const SPIN = bone('Spin', null, [0, 9, 0]);
// ---- the cloak: 5 tiers of 8-sided rings, narrowing downward (top y 14, bottom ~5), a tatter of icicles off each
const ring = (rTop, rBot, h, y, mat) => { const g = new T.CylinderGeometry(rTop, rBot, h, 8); g.rotateY(Math.PI / 8); return put(BODY, g, mat, [0, y, 0]); };
const tiers = [[4.6, 3.8, 2.0, 13.0, SNOW], [3.8, 3.0, 2.0, 11.0, SNOW2], [3.0, 2.2, 2.0, 9.0, ICEB], [2.2, 1.4, 2.0, 7.0, ICEB2], [1.4, 0.5, 1.6, 5.2, ICEB3]];
tiers.forEach(([rt, rb, h, y, m], i) => {
  ring(rt, rb, h, y, m);
  // icicle tatters hanging from this tier's bottom edge (between the tiers below, outside them)
  const n = 8;
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) / n * Math.PI * 2;
    const r = rb * Math.cos(Math.PI / 8) + 0.05;
    if (i < 4) spike(BODY, [Math.cos(a) * r, y - h / 2, Math.sin(a) * r], [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35], 1.4 - (k % 2) * 0.4, 0.3, i % 2 ? SHARD : ICEB, 4);
  }
});
// ---- shoulders + chest: a broad mantle on top of the cloak, crystals on the shoulders, the glowing ice heart
ring(5.0, 5.0, 1.4, 14.7, SNOW); // the mantle, round: y 14.0..15.4
ring(4.0, 4.6, 0.6, 15.7, ICEB); // y 15.4..16.0
// ragged icy TATTERS hanging off the mantle's edge all round (outside the cloak below)
for (let k = 0; k < 16; k++) {
  const a = (k + 0.5) / 16 * Math.PI * 2;
  const r = 5.0 * Math.cos(Math.PI / 8);
  spike(BODY, [Math.cos(a) * r, 14.0, Math.sin(a) * r], [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3], 2.6 + (k % 3) * 0.9, 0.55, [SNOW, SNOW2, ICEB][k % 3], 4);
}
// a swirl of snow mist round the cloak's tail
for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; put(BODY, blob(1.1, 0.7, 1.0, 1), k % 2 ? CLOUD : CLOUD2, [Math.cos(a) * 1.6, 4.2 + (k % 2) * 0.5, Math.sin(a) * 1.6]); }
[-1, 1].forEach((sd) => {
  spike(BODY, [sd * 3.6, 15.4, 0], [sd * 0.5, 1, 0.15], 2.6, 0.7, ICEB2, 5);
  spike(BODY, [sd * 3.0, 15.4, 1.6], [sd * 0.3, 1, 0.5], 1.8, 0.5, SHARD, 5);
});
put(BODY, new T.OctahedronGeometry(0.9, 0), GLOW, [0, 12.9, -4.4]).scale.set(0.9, 1.3, 0.5); // the heart, on the cloak's front
put(BODY, box(2.4, 0.5, 0.3), ICEB3, [0, 14.7, -4.77]); // a clasp on the mantle's front (its flat side: apothem 4.62)
// ---- the hood: a chunky cowl box on the mantle, a thick brim framing a big dark face opening, a floppy peak
put(BODY, box(5.6, 5.2, 5.4), SNOW, [0, 18.6, 0.3]); // y 16.0..21.2, z -2.4..3.0
put(BODY, box(6.0, 1.0, 5.8), SNOW2, [0, 21.7, 0.3]); // the hood's crown: y 21.2..22.2
put(BODY, box(3.8, 3.8, 0.2), VOID, [0, 18.3, -2.5]); // the dark face opening: y 16.4..20.2, on its front (z -2.4..-2.6)
put(BODY, box(5.8, 1.0, 1.0), ICEB2, [0, 20.7, -2.9]); // the brim: top (y 20.2..21.2, z -2.4..-3.4)
[-1, 1].forEach((sd) => put(BODY, box(0.9, 4.2, 1.0), ICEB2, [sd * 2.45, 18.1, -2.9])); // the brim's sides (x 2.0..2.9, y 16.0..20.2)
spike(BODY, [0, 20.2, -3.0], [0, -1, -0.1], 0.9, 0.35, SHARD, 4); // an icicle off the brim's middle
chain(BODY, [[0, 22.2, 0.6], [0, 23.4, 1.4], [0, 23.8, 2.8], [0, 23.0, 3.8]], 0.9, 0.3, SNOW, 5); // the floppy peak, drooping back
put(BODY, ball(0.5, 1), ICEB, [0, 22.9, 4.1]); // a frost bobble on its tip
// the face, deep in the opening: glowing slanted eyes, a jagged grin
// EERIE (owner: "why do all the facial expressions look the same"): no brows at all - two round, hollow, glowing
// eyes staring out of the dark, and a thin smile far too WIDE, full of tiny teeth, curling up at the corners
[-1, 1].forEach((sd) => {
  put(BODY, box(1.0, 1.0, 0.6), EYE, [sd * 0.85, 18.95, -2.8]); // a round-ish glowing eye (thick so it shows)
  put(BODY, box(0.6, 0.6, 0.6), EYE, [sd * 0.85, 18.95, -2.8]).rotation.z = Math.PI / 4; // its corners rounded off
});
for (let k = 0; k < 11; k++) { // the too-wide smile: tiny teeth along a curve that sweeps up at both ends
  const x = -1.6 + k * 0.32;
  spike(BODY, [x, 17.05 + x * x * 0.32, -2.65], [0, k % 2 ? 1 : -1, 0], 0.32, 0.11, WHITE, 4);
}
// ---- arms: from under the mantle, long + reaching forward, clawed ice hands
[-1, 1].forEach((sd) => {
  const sh = [sd * 4.2, 14.2, -0.4], el = [sd * 6.2, 11.4, -2.4], wr = [sd * 6.6, 10.0, -5.2];
  limb(BODY, sh, el, 0.9, 0.75, SNOW2, 6);
  put(BODY, ball(0.8, 1), ICEB, el);
  limb(BODY, el, wr, 0.75, 0.6, SNOW, 6);
  put(BODY, box(1.6, 1.0, 1.4), ICEB, [wr[0], wr[1], wr[2] - 0.5]); // the hand
  for (let k = 0; k < 3; k++) spike(BODY, [wr[0] + (k - 1) * 0.5, wr[1] - 0.2, wr[2] - 1.2], [(k - 1) * 0.3, -0.5, -1], 1.5, 0.22, SHARD, 4); // ice claws
});

// ---- THE SPIN PART: snow clouds, ice shards, snowballs, glowing snowflakes, whirling round the spirit
const orb = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
[[0.2, 9.5, 7], [1.8, 10.5, 13], [3.4, 9.8, 9], [5.0, 10.8, 15]].forEach(([a, r, y], i) => { // snow clouds: 3 puffs each
  const c = orb(a, r, y);
  put(SPIN, blob(1.8, 1.0, 1.4, 1), i % 2 ? CLOUD : CLOUD2, c);
  put(SPIN, blob(1.3, 0.9, 1.1, 1), CLOUD, [c[0] + Math.cos(a + 1.57) * 1.6, c[1] + 0.3, c[2] + Math.sin(a + 1.57) * 1.6]);
  put(SPIN, blob(1.2, 0.8, 1.0, 1), CLOUD2, [c[0] - Math.cos(a + 1.57) * 1.5, c[1] - 0.2, c[2] - Math.sin(a + 1.57) * 1.5]);
});
for (let k = 0; k < 6; k++) { // ice shards, tumbling
  const a = k / 6 * Math.PI * 2 + 0.6, y = 6 + (k % 3) * 4;
  const p = orb(a, 8.2, y);
  const s = put(SPIN, new T.OctahedronGeometry(0.8, 0), SHARD, p);
  s.scale.set(0.5, 1.8, 0.5); s.rotation.set(0.6 * (k % 2 ? 1 : -1), a, 0.5);
}
for (let k = 0; k < 4; k++) put(SPIN, ball(0.75, 1), SNOW, orb(k / 4 * Math.PI * 2 + 1.1, 7.0, 8 + (k % 2) * 6)); // snowballs
for (let k = 0; k < 12; k++) { // glowing snowflakes: a cross of two flat bars each
  const p = orb(k / 12 * Math.PI * 2 + 0.25, 6.2 + (k % 3) * 1.6, 5 + (k * 7) % 14);
  put(SPIN, box(1.0, 0.18, 0.18), FLAKE, p);
  put(SPIN, box(0.18, 1.0, 0.18), FLAKE, p);
}
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
