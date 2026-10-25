// META {"name":"Cupcake Cat","rarity":"Legendary","egg":"Candy","anim":"Cat","accent":"#ff7ad9","bg":"#2a1626","cam":[5.5,4.0,-9.5],"look":[0,2.8,0]}
// ==== MODEL START
// CUPCAKE CAT v3 (Legendary) - BLOCK BUILT (BLOCK_GUIDE.md). A chubby caramel kitty baked into a stepped, pleated
// blue cupcake wrapper (gold trim bands, glowing candy jewels), a cake rim, its back a big stepped strawberry
// frosting swirl with drips and glowing sprinkles. A big layered kitty head: darker tabby brow + stripes, a cream
// muzzle with a pink nose and a little fanged snarl (Legendary: no smile), wide flat eyes with glowing pink irises
// and slit pupils under angled brows, stepped ears with pink insides. It wears a stepped frosting hat with a gold
// tiara, a glowing heart jewel and a glowing cherry on top, a candy bead collar with a glowing bell, and a
// candy-cane block tail with a glowing heart tip.
const FUR = S(0xf0a86e), FUR2 = S(0xd4844a), CRM = S(0xfff0de), PINK = S(0xff8fc8), PINK2 = S(0xf06bb0);
const WRAP = S(0x46c3e8), WRAP2 = S(0x2a9ccc), CAKE = S(0x9a5a34), GOLD = S(0xffc83d), GOLD2 = S(0xe0a020);
const CANE = S(0xff4f7a), WHITE = S(0xfff7f2), EARP = S(0xffa3c4);
const WHT = P(0xffffff), BLK = P(0x2a0a14), MTH = P(0x3a0f1a), NOSE = P(0xff5f92), FANG = P(0xfff6ee), BEAN = P(0xffa3c4);
const SPR = [G(0xff5ad1), G(0x6af2ff), G(0xfff15a), G(0x8dff6a), G(0xb07bff)];
const IRIS = G(0xff4fa8), HEART = G(0xff3d8a), BELL = G(0xffe066), CHERRY = G(0xff2a55);
// ---- THE CUPCAKE BODY: a stepped pleated wrapper (wider at the top), gold bands, candy jewels
put(root, box(2.45, 0.7, 2.55), WRAP, [0, 0.98, 0.2]);
put(root, box(2.85, 0.7, 2.95), WRAP, [0, 1.62, 0.2]);
put(root, box(2.5, 0.12, 2.6), GOLD2, [0, 0.66, 0.2]);
put(root, box(2.98, 0.16, 3.08), GOLD, [0, 2.0, 0.2]);
for (let k = -3; k <= 3; k++) { // pleats: raised ridges on every face
  [[1.225, 1.275, 0.98], [1.425, 1.475, 1.62]].forEach(([hx, hz, y]) => {
    [-1, 1].forEach((f) => {
      put(root, box(0.12, 0.62, 0.06), WRAP2, [k * hx * 0.27, y, 0.2 + f * (hz + 0.02)]);
      put(root, box(0.06, 0.62, 0.12), WRAP2, [f * (hx + 0.02), y, 0.2 + k * hz * 0.27]);
    });
  });
}
[[-0.9, -1.31], [0.9, -1.31], [-0.9, 1.71], [0.9, 1.71]].forEach(([x, z], i) => put(root, box(0.2, 0.2, 0.08), SPR[i % 5], [x, 1.6, z], [0, 0, Math.PI / 4]));
[-1, 1].forEach((sd) => [-0.6, 0.6, 1.2].forEach((z, i) => put(root, box(0.08, 0.2, 0.2), SPR[(i + 2) % 5], [sd * 1.47, 1.6, z], [Math.PI / 4, 0, 0])));
// cake rim peeking over the wrapper
put(root, box(2.8, 0.22, 2.9), CAKE, [0, 2.18, 0.2]);
// FROSTING SWIRL: stacked shrinking layers over the back, drips over the rim, glowing sprinkles
[[2.65, 2.4, 0.42, 2.48, 0.35], [2.1, 1.9, 0.4, 2.88, 0.5], [1.55, 1.4, 0.36, 3.24, 0.6], [1.0, 0.92, 0.32, 3.56, 0.7], [0.5, 0.48, 0.3, 3.84, 0.78]].forEach(([w, d, h, y, z], i) => {
  put(root, box(w, h, d), i % 2 ? PINK2 : PINK, [0, y, z], [0, i * 0.12, 0]);
});
put(root, slope(0.3, 0.35, 0.4), PINK, [0, 4.15, 0.85], [-0.6, 0, 0]);
[[1.2, 1.4, 0.4], [0.4, 1.62, 0.5], [-0.5, 1.62, 0.35], [-1.2, 1.3, 0.45], [1.45, 0.6, 0.35], [-1.45, 0.2, 0.4], [1.45, -0.4, 0.3], [-1.45, -0.6, 0.38]].forEach(([x, z, h]) => {
  const onX = Math.abs(x) > 1.4;
  put(root, box(onX ? 0.14 : 0.32, h, onX ? 0.32 : 0.14), PINK, [x, 2.25 - h / 2, z]);
});
for (let i = 0; i < 26; i++) { // sprinkles on the frosting tops (deterministic)
  const L = i % 4, w = [2.5, 1.95, 1.4, 0.85][L] / 2, d = [2.25, 1.75, 1.25, 0.78][L] / 2, y = [2.69, 3.08, 3.42, 3.72][L];
  const a = i * 2.39996, r = 0.55 + 0.4 * ((i * 7) % 5) / 5;
  put(root, box(0.07, 0.07, 0.22), SPR[i % 5], [Math.cos(a) * w * r, y + 0.03, [0.35, 0.5, 0.6, 0.7][L] + Math.sin(a) * d * r], [0, i * 1.3, 0]);
}
// COLLAR: candy beads with a glowing gold bell
for (let k = -4; k <= 4; k++) put(root, box(0.3, 0.3, 0.3), k % 2 ? WHITE : CANE, [k * 0.28, 2.42, -1.42 + Math.abs(k) * 0.08]);
put(root, box(0.42, 0.42, 0.42), BELL, [0, 2.12, -1.55], [0, Math.PI / 4, 0]);
put(root, box(0.46, 0.06, 0.08), GOLD2, [0, 2.0, -1.84]);
// ---- HEAD (nods + tilts): skull, tabby brow, cream muzzle + chin, snarl, eyes, ears, frosting hat
const head = joint('Head', [0, 2.6, -0.85], { type: 'move', axis: [0, 0, 1], amp: 0.07, speed: 1.7 });
put(head, box(2.4, 1.7, 1.85), FUR, [0, 3.4, -1.0]);
put(head, box(2.0, 0.4, 1.6), FUR, [0, 2.45, -1.05]); // jowls
put(head, box(2.46, 0.2, 0.4), FUR2, [0, 4.0, -1.78]); // brow
[-0.3, 0, 0.3].forEach((x, i) => put(head, box(0.12, 0.38 - Math.abs(x) * 0.4, 0.06), FUR2, [x, 4.18 - (i === 1 ? 0 : 0.05), -1.95])); // forehead tabby M
put(head, box(1.25, 0.6, 0.4), CRM, [0, 2.85, -2.05]); // muzzle
put(head, box(0.9, 0.3, 0.3), CRM, [0, 2.48, -1.98]); // chin
put(head, box(0.34, 0.22, 0.14), NOSE, [0, 3.1, -2.3]);
put(head, box(0.08, 0.2, 0.05), MTH, [0, 2.9, -2.27]);
[-1, 1].forEach((sd) => {
  put(head, box(0.32, 0.05, 0.05), MTH, [sd * 0.2, 2.78, -2.27], [0, 0, sd * 0.35]); // mouth corners turned DOWN
  put(head, slope(0.08, 0.06, 0.18), FANG, [sd * 0.3, 2.66, -2.26], [-Math.PI / 2, 0, 0]); // little fang
  // wide flat eyes: glowing pink iris tucked in, a slit pupil, a shine, an angled brow
  put(head, box(0.6, 0.38, 0.06), WHT, [sd * 0.58, 3.55, -1.93]);
  put(head, box(0.3, 0.34, 0.06), IRIS, [sd * 0.44, 3.53, -1.965]);
  put(head, box(0.08, 0.32, 0.05), BLK, [sd * 0.42, 3.53, -2.0]);
  put(head, box(0.07, 0.07, 0.04), WHT, [sd * 0.5, 3.62, -2.025]);
  put(head, box(0.66, 0.12, 0.12), FUR2, [sd * 0.58, 3.82, -1.95], [0, 0, sd * 0.18]);
  // whiskers + cheek tabby stripes
  [0.07, -0.07].forEach((dy) => put(head, box(0.6, 0.03, 0.03), MTH, [sd * 0.92, 2.92 + dy, -2.2], [0, 0, sd * dy * 2]));
  [3.2, 3.42].forEach((y) => put(head, box(0.06, 0.1, 0.6), FUR2, [sd * 1.22, y, -1.2]));
  // stepped ears with pink insides, poking out from under the hat
  put(head, box(0.65, 0.4, 0.5), FUR, [sd * 0.85, 4.35, -1.0]);
  put(head, box(0.45, 0.35, 0.42), FUR, [sd * 0.95, 4.72, -1.0]);
  put(head, slope(0.3, 0.4, 0.3), FUR2, [sd * 1.0, 5.08, -1.0], [Math.PI / 2, 0, 0]);
  put(head, box(0.3, 0.55, 0.05), EARP, [sd * 0.9, 4.55, -1.28]);
});
// FROSTING HAT: cream rim, stepped strawberry swirl, sprinkles, a glowing cherry
put(head, box(1.9, 0.25, 1.6), CRM, [0, 4.36, -0.95]);
[[1.6, 1.35, 4.6], [1.2, 1.0, 4.88], [0.82, 0.7, 5.14], [0.46, 0.4, 5.36]].forEach(([w, d, y], i) => {
  put(head, box(w, 0.28, d), i % 2 ? PINK2 : PINK, [0, y, -0.95], [0, i * 0.15, 0]);
  for (let k = 0; k < 4 - i; k++) put(head, box(0.06, 0.06, 0.18), SPR[(k + i) % 5], [Math.cos(k * 1.9 + i) * w * 0.35, y + 0.15, -0.95 + Math.sin(k * 1.9 + i) * d * 0.35], [0, k + i, 0]);
});
put(head, box(0.42, 0.42, 0.42), CHERRY, [0, 5.7, -0.98]);
put(head, box(0.1, 0.1, 0.04), WHT, [-0.12, 5.82, -1.2]);
put(head, box(0.06, 0.4, 0.06), S(0x5b8a2a), [0.08, 6.05, -0.95], [0, 0, -0.35]);
// gold tiara on the hat rim + glowing heart jewel
put(head, box(1.5, 0.12, 0.1), GOLD2, [0, 4.5, -1.78]);
[-0.55, -0.27, 0, 0.27, 0.55].forEach((x) => put(head, slope(0.14, 0.08, 0.34 - Math.abs(x) * 0.25), GOLD, [x, 4.68 - Math.abs(x) * 0.1, -1.79], [Math.PI / 2, 0, 0]));
put(head, box(0.28, 0.28, 0.08), HEART, [0, 4.5, -1.86], [0, 0, Math.PI / 4]);
// ---- LEGS: chunky paws poking out under the wrapper, pink toe beans
[[-0.5, 'F'], [0.85, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const x = sd * 0.72;
    const L = joint('Leg' + fb + (sd < 0 ? 'N' : 'P'), [x, 0.85, z], { type: 'leg', phase: sd });
    put(L, box(0.6, 0.6, 0.6), FUR, [x, 0.5, z]);
    put(L, box(0.64, 0.22, 0.75), CRM, [x, 0.11, z - 0.08]);
    [-0.17, 0, 0.17].forEach((t) => put(L, box(0.12, 0.1, 0.05), BEAN, [x + t, 0.12, z - 0.47]));
  });
});
// ---- TAIL: candy-cane striped stepped blocks, curling up, glowing heart tip
const tail = joint('Tail', [0, 1.6, 1.55], { type: 'move', axis: [0, 1, 0], amp: 0.4, speed: 3.0 });
[[1.6, 1.8, -0.3], [1.85, 2.15, -0.7], [2.35, 2.4, -1.1], [2.9, 2.5, -1.5], [3.4, 2.4, -1.9], [3.7, 2.15, -2.4]].forEach(([y, z, rx], i) => {
  put(tail, box(0.42 - i * 0.02, 0.42 - i * 0.02, 0.5), i % 2 ? WHITE : CANE, [0, y, z], [rx, 0, 0]);
});
[-1, 1].forEach((sd) => put(tail, box(0.3, 0.3, 0.2), HEART, [sd * 0.13, 3.95, 1.98], [0, 0, sd * Math.PI / 4]));
put(tail, box(0.3, 0.3, 0.2), HEART, [0, 3.78, 1.98], [0, 0, Math.PI / 4]);
// ---- ITS OWN TRICKS
act('Sprinkle Shake', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 4.5, t0: 0, t1: 1.8 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: -0.25, c: 'wave', f: 4.5, t0: 0, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.7, c: 'wave', f: 5, t0: 0, t1: 1.8 },
]);
act('Cherry Pounce', 1.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'bump', t0: 0.4, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.4, t1: 1.4 },
]);
act('Cupcake Twirl', 1.5, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.5 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0, t1: 1.5 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'hold', t0: 0, t1: 1.5 },
]);
act('Paw Wave', 1.9, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.18, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'hold', t0: 0.05, t1: 1.85 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'wave', f: 3, t0: 0.4, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.22, c: 'hold', t0: 0.1, t1: 1.8 },
]);
// ==== MODEL END
