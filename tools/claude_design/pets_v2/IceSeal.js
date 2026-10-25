// META {"name":"Ice Seal","rarity":"Legendary","egg":"Abyss","anim":"Penguin","accent":"#3ff0ff","bg":"#050c1e","cam":[8,5.2,-13],"look":[0,2.3,0.3]}
// ==== MODEL START
// ICE SEAL v3 (LEGENDARY) - BLOCK BUILT (BLOCK_GUIDE.md). A great ABYSSAL LEOPARD SEAL risen from the frozen deep,
// chest raised and head high: a stepped deep-navy hide (rear tapering to the flukes, a darker stripe down the back,
// a teal belly + chest plate), rows of glowing bio spots on its flanks, a frost-plated spine of ice blocks cracked
// with cyan light and ice spikes, ice pauldrons with silver trim, a silver collar with hanging icicles and a glowing
// gem, a silver chest sigil, a long two-step snout with a dropped jaw on slope fangs and a glowing throat, glaring
// glowing slit eyes under heavy brows, glowing whiskers, a silver ICICLE CROWN (tallest spire in front), ice-tipped
// flippers + wide flukes. Its extra feature: a tilted ring of ICE SHARDS swirling round its body.
const HIDE = S(0x1d2f66), HIDE2 = S(0x121d44), HIDE3 = S(0x2c4486), BELLY = S(0x3a8aa0), BELLY2 = S(0x2c6e86);
const ICE = S(0x7ae2ff), ICE2 = S(0x3ab0e0), SIL = S(0xc6d6e6), SIL2 = S(0x8ea4bc), FANG = P(0xeef8ff), DARK = P(0x040812);
const GL = G(0x3ff0ff), GL2 = G(0xb8fbff), GV = G(0x6a8cff);
const shard = (parent, p, len, r, mat, rot) => put(parent, box(r, len, r), mat, p, rot || [0, Math.PI / 4, 0]);
const gem = (parent, p, r, mat) => put(parent, box(r, r, r), mat, p, [Math.PI / 4, 0, Math.PI / 4]);
// a fierce eye (Legendary): a dark socket, a glowing slit + white-hot core, a heavy brow, slanting down to the middle
const fEye = (parent, x, y, z, sd, w, gmat, bmat) => {
  put(parent, box(w, w * 0.5, 0.08), DARK, [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(w * 0.85, w * 0.2, 0.06), gmat, [x, y - 0.01, z - 0.05], [0, 0, sd * 0.3]);
  put(parent, box(w * 0.35, w * 0.1, 0.05), G(0xffffff), [x - sd * w * 0.12, y - 0.04, z - 0.08], [0, 0, sd * 0.3]);
  put(parent, box(w * 1.25, w * 0.26, 0.32), bmat, [x + sd * 0.02, y + w * 0.34, z + 0.04], [0, 0, sd * 0.45]);
};
// ---- BODY: tiers stepping down from the raised chest to the tail
put(root, box(1.5, 1.0, 1.1), HIDE, [0, 0.75, 2.75]);
put(root, box(2.1, 1.4, 1.5), HIDE, [0, 1.0, 1.55]);
put(root, box(2.5, 1.8, 1.5), HIDE, [0, 1.3, 0.2]);
put(root, box(2.4, 2.2, 1.3), HIDE, [0, 2.0, -1.05]);
put(root, box(1.8, 1.0, 1.0), HIDE, [0, 3.2, -1.4]); // neck
put(root, box(2.1, 0.5, 4.2), BELLY2, [0, 0.3, 0.7]); // belly on the ground
put(root, box(1.7, 1.9, 0.1), BELLY, [0, 1.95, -1.73]); // pale chest plate
put(root, box(1.4, 0.12, 1.6), HIDE2, [0, 2.26, 0.2]); // darker stripe down the back
put(root, box(1.1, 0.12, 1.5), HIDE2, [0, 1.76, 1.55]);
// bioluminescent spots in rows along the flanks
[-1, 1].forEach((sd) => {
  [[0.8, -0.9, 1.25], [0.6, 0.3, 1.25], [1.6, 0.6, 1.05], [1.1, 1.1, 1.05], [1.6, -0.2, 1.25], [0.8, 1.9, 0.75], [2.2, -0.6, 1.2]].forEach(([y, z, x], i) => {
    put(root, box(0.06, 0.16 + (i % 2) * 0.06, 0.16 + (i % 2) * 0.06), i % 3 ? GL : GV, [sd * (x + 0.03), y, z]);
  });
});
// FROST-PLATED SPINE: ice plates with glowing cracks + ice spikes
[[-1.0, 3.2, 0.9], [-0.2, 2.42, 1.0], [0.6, 2.42, 0.9], [1.3, 1.92, 0.8], [2.1, 1.92, 0.6], [2.75, 1.42, 0.5]].forEach(([z, y, s], i) => {
  put(root, box(0.9 * s, 0.22, 0.7 * s), i % 2 ? ICE2 : ICE, [0, y, z]);
  put(root, box(0.08, 0.05, 0.6 * s), GL, [0, y + 0.13, z]);
  put(root, slope(0.22 * s, 0.4 * s, 0.75 * s), i % 2 ? GL : ICE, [0, y + 0.42 * s, z + 0.05], [Math.PI / 2 - 0.3, 0, 0]);
  [-1, 1].forEach((sd) => put(root, slope(0.14, 0.24 * s, 0.4 * s), ICE2, [sd * 0.38 * s, y + 0.22, z], [Math.PI / 2 - 0.3, 0, -sd * 0.5]));
});
// ice pauldrons with silver trim + ice crystals over the flipper roots
[-1, 1].forEach((sd) => {
  put(root, box(0.6, 0.7, 1.2), ICE2, [sd * 1.25, 2.65, -1.1]);
  put(root, box(0.66, 0.12, 1.26), SIL2, [sd * 1.27, 2.3, -1.1]);
  put(root, box(0.5, 0.2, 1.0), ICE, [sd * 1.25, 3.05, -1.1]);
  [0, 1, 2].forEach((k) => shard(root, [sd * (1.35 + k * 0.08), 3.3 - k * 0.1, -1.45 + k * 0.35], 0.7 - k * 0.15, 0.16, k % 2 ? ICE : GL, [0, Math.PI / 4, -sd * 0.45]));
});
// silver chest sigil: a frame with a glowing gem + rays
put(root, box(0.8, 0.1, 0.06), SIL, [0, 2.45, -1.8]);
put(root, box(0.8, 0.1, 0.06), SIL, [0, 1.65, -1.8]);
[-1, 1].forEach((sd) => put(root, box(0.1, 0.8, 0.06), SIL, [sd * 0.35, 2.05, -1.8]));
gem(root, [0, 2.05, -1.82], 0.3, GL2);
[-1, 1].forEach((sd) => put(root, box(0.3, 0.06, 0.05), GL, [sd * 0.62, 2.05, -1.8]));
// silver collar, a glowing gem, icicles hanging off it
put(root, box(1.95, 0.24, 1.15), SIL, [0, 3.35, -1.4]);
put(root, box(2.0, 0.08, 1.2), SIL2, [0, 3.22, -1.4]);
gem(root, [0, 3.3, -2.02], 0.3, GL);
[-0.75, -0.4, 0.4, 0.75].forEach((x) => put(root, slope(0.14, 0.14, 0.4), ICE, [x, 3.0, -1.98], [-Math.PI / 2, 0, 0]));
// ---- FRONT FLIPPERS: big, ice-tipped
[-1, 1].forEach((sd) => {
  const L = joint('LegF' + (sd < 0 ? 'N' : 'P'), [sd * 1.35, 1.9, -1.25], { type: 'leg', phase: sd });
  put(L, box(0.7, 0.9, 0.8), HIDE, [sd * 1.35, 1.45, -1.25]);
  put(L, box(0.55, 0.9, 0.6), HIDE, [sd * 1.5, 0.7, -1.45]);
  put(L, box(0.62, 0.12, 0.66), SIL, [sd * 1.5, 0.95, -1.45]); // silver bracelet
  put(L, box(1.0, 0.2, 1.4), HIDE2, [sd * 1.65, 0.12, -1.85], [0, -sd * 0.3, 0]); // the flat flipper
  [-1, 0, 1].forEach((c) => put(L, slope(0.16, 0.14, 0.4), GL2, [sd * 1.85 + c * 0.25, 0.14, -2.65 + Math.abs(c) * 0.1], [0, -sd * 0.3, 0]));
});
// ---- TAIL FLUKES
const tail = joint('Tail', [0, 0.85, 3.3], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 2.4 });
put(tail, box(1.0, 0.7, 0.8), HIDE, [0, 0.6, 3.6]);
put(tail, box(0.6, 0.45, 0.6), HIDE2, [0, 0.45, 4.2]);
[-1, 1].forEach((sd) => {
  put(tail, box(1.3, 0.2, 0.7), HIDE2, [sd * 0.65, 0.3, 4.6], [0, -sd * 0.5, 0]);
  put(tail, slope(0.18, 0.18, 0.6), GL, [sd * 1.35, 0.32, 4.95], [0, Math.PI - sd * 0.9, 0]);
  [0, 1].forEach((k) => put(tail, box(0.12, 0.06, 0.12), GL, [sd * (0.4 + k * 0.42), 0.42, 4.5 + k * 0.2], [0, Math.PI / 4, 0]));
});
// ---- HEAD: long leopard-seal skull, dropped fanged jaw, fierce eyes, icicle crown
const head = joint('Head', [0, 3.3, -1.55], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.2 });
put(head, box(1.7, 1.35, 1.5), HIDE, [0, 4.15, -1.9]);
put(head, box(1.74, 0.24, 0.4), HIDE2, [0, 4.6, -2.5]); // heavy brow ridge
put(head, box(1.1, 0.5, 0.8), HIDE3, [0, 3.9, -2.95]); // snout
put(head, box(0.8, 0.4, 0.55), HIDE3, [0, 3.88, -3.6]); // snout tip
put(head, box(0.4, 0.2, 0.14), DARK, [0, 4.05, -3.9]); // nose
put(head, box(1.0, 0.3, 1.2), BELLY2, [0, 3.2, -2.95], [-0.22, 0, 0]); // dropped jaw
put(head, box(0.8, 0.08, 1.0), GL, [0, 3.48, -2.95], [-0.1, 0, 0]); // abyss light in the mouth
put(head, box(0.7, 0.4, 0.3), GL2, [0, 3.5, -2.3]); // glowing throat
[-1, 1].forEach((sd) => {
  [0, 1, 2].forEach((k) => {
    put(head, slope(0.1, 0.1, k === 0 ? 0.36 : 0.24), FANG, [sd * (0.42 - k * 0.1), 3.5, -3.1 - k * 0.3], [-Math.PI / 2, 0, 0]); // upper fangs pointing down
    put(head, slope(0.08, 0.08, 0.2), FANG, [sd * (0.36 - k * 0.1), 3.3 - k * 0.07, -3.05 - k * 0.28], [Math.PI / 2, 0, 0]); // lower teeth
  });
  fEye(head, sd * 0.45, 4.3, -2.68, sd, 0.5, GL, HIDE2);
  [0, -0.12].forEach((dy) => put(head, box(0.8, 0.04, 0.04), GL, [sd * 0.85, 3.85 + dy, -3.35], [0, sd * 0.3, sd * dy * 2])); // glowing whiskers
  put(head, box(0.06, 0.12, 0.12), DARK, [sd * 0.86, 4.2, -1.7]); // ear hole
});
// ICICLE CROWN: a silver band, glowing ice spires, tallest in front
put(head, box(1.8, 0.22, 1.6), SIL, [0, 4.9, -1.9]);
put(head, box(1.86, 0.08, 1.66), SIL2, [0, 4.78, -1.9]);
[[0, -2.65, 1.1, GL], [-0.5, -2.65, 0.75, ICE], [0.5, -2.65, 0.75, ICE], [-0.82, -2.2, 0.6, GL], [0.82, -2.2, 0.6, GL], [-0.82, -1.6, 0.45, ICE], [0.82, -1.6, 0.45, ICE]].forEach(([x, z, h, m]) => {
  shard(head, [x, 5.0 + h / 2, z], h, 0.2, m);
  put(head, box(0.12, 0.2, 0.12), m, [x, 5.08 + h, z], [0, Math.PI / 4, 0]);
});
gem(head, [0, 4.9, -2.72], 0.24, GL2);
// ---- THE ICE RING (swirls round the body)
const RC = [0, 2.2, 0.4];
const ring = joint('IceRing', RC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.9 });
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * Math.PI * 2;
  const p = [RC[0] + Math.cos(a) * 3.1, RC[1] + Math.sin(a) * 0.7, RC[2] + Math.sin(a) * 3.0];
  shard(ring, p, 1.0 - (k % 3) * 0.2, 0.26, k % 2 ? ICE : GL, [0.3 * Math.sin(a), -a, 0.5]);
}
// ---- VFX
fx('body', [0, 2.0, 0.3], 'bubbles', { onPart: true, rate: 6, color: 0x9ff8ff, color2: 0x3ff0ff });
fx('IceRing', [RC[0] + 3.0, RC[1], RC[2]], 'glitter', { onPart: true, rate: 8, color: 0x3ff0ff, color2: 0xffffff, light: 4 });
// ---- ITS OWN TRICKS
act('Abyss Roar', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 9, t0: 0.5, t1: 2.0 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'IceRing', k: 'rot', ax: [0, 1, 0], a: Math.PI * 3, c: 'ramp', t0: 0, t1: 2.4 },
]);
act('Belly Torpedo', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 3, t0: 0.2, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Deep Snap', 1.4, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0, t1: 0.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'bump', t0: 0.55, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0.5, t1: 1.1 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0.5, t1: 1.1 },
]);
act('Flipper Slam', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 11, t0: 0.9, t1: 1.6 },
  { p: 'IceRing', k: 'lift', a: 0.8, c: 'bump', t0: 0.85, t1: 1.8 },
]);
// ==== MODEL END
