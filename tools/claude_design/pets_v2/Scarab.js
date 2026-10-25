// META {"name":"Scarab","rarity":"Uncommon","egg":"Desert","anim":"Slime","accent":"#ffd34d","bg":"#2a2014","cam":[5,3.6,-8],"look":[0,1.5,0]}
// ==== MODEL START
// SCARAB v3 (Uncommon) - BLOCK BUILT (BLOCK_GUIDE.md). A chunky jewel-teal beetle: a split shell of two stepped teal
// halves (a darker rim band + a lighter top ridge, ribs), a gold sun disc with a GLOWING heart on each half; a dark
// thorax plate with a teal collar; a teal head with a golden helmet + brim and a curved stepped golden horn ending in
// a slope tip, a cream face plate with wide flat eyes, rosy cheeks and little gold mandibles; six legs with
// gold-banded thighs, dark shins and maroon feet.
const TEAL = S(0x14a39a), TEAL2 = S(0x0c7d78), TEAL3 = S(0x30c4b6), INK = S(0x1f2a33), INK2 = S(0x141b22);
const GOLD = S(0xf2b632), GOLD2 = S(0xcf8f1c), FACE = S(0xf6efe4), MAR = S(0x6a2a2a);
const WHT = P(0xffffff), BLK = P(0x14161c), CHEEK = P(0xff7a90), MOUTH = P(0x3a2a2a), SUN = G(0xffd34d);
// UNDERSIDE + thorax
put(root, box(2.1, 0.6, 2.4), INK, [0, 1.0, 0.55]);
put(root, box(1.9, 0.12, 2.2), INK2, [0, 0.72, 0.55]);
put(root, box(1.8, 0.9, 0.7), INK, [0, 1.4, -0.95]); // thorax
put(root, box(1.9, 0.2, 0.75), TEAL2, [0, 1.9, -0.95]); // teal collar plate
put(root, box(1.5, 0.12, 0.6), TEAL3, [0, 2.04, -0.95]);
// SHELL HALVES (WingN / WingP: lift open for the buzz)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, 2.0, 0.55], { type: 'wing', sd });
  // a domed half built in steps: each layer narrower + shorter, slopes rounding the shoulder
  put(w, box(1.1, 0.25, 2.6), TEAL2, [sd * 0.58, 1.2, 0.6]); // darker rim band
  put(w, box(1.05, 0.55, 2.5), TEAL, [sd * 0.56, 1.58, 0.6]); // main half
  put(w, box(0.85, 0.3, 2.25), TEAL, [sd * 0.46, 1.98, 0.6]); // stepped layer
  put(w, slope(2.25, 0.3, 0.22), TEAL, [sd * 0.99, 1.98, 0.6], [0, -sd * Math.PI / 2, 0]); // rounded shoulder
  put(w, box(0.55, 0.22, 1.9), TEAL, [sd * 0.31, 2.24, 0.6]); // top layer
  put(w, box(0.22, 0.12, 1.8), TEAL3, [sd * 0.14, 2.38, 0.6]); // light top ridge
  put(w, box(0.85, 0.55, 0.3), TEAL, [sd * 0.46, 1.5, 1.95]); // back step
  put(w, box(0.55, 0.3, 0.25), TEAL, [sd * 0.31, 1.9, 1.82]);
  put(w, box(0.85, 0.5, 0.25), TEAL, [sd * 0.46, 1.6, -0.75]); // front step
  [0.1, 1.1].forEach((z) => put(w, box(0.9, 0.06, 0.08), TEAL2, [sd * 0.5, 2.15, z])); // grooves
  // the golden sun disc: a square + a diamond, a glowing heart, little ray blocks
  put(w, box(0.08, 0.62, 0.62), GOLD, [sd * 1.1, 1.6, 0.45]);
  put(w, box(0.08, 0.6, 0.6), GOLD2, [sd * 1.09, 1.6, 0.45], [Math.PI / 4, 0, 0]);
  put(w, box(0.08, 0.32, 0.32), SUN, [sd * 1.15, 1.6, 0.45], [Math.PI / 4, 0, 0]);
  [[0, 0.48], [0, -0.48], [0.48, 0], [-0.48, 0]].forEach(([dy, dz]) => put(w, box(0.06, 0.14, 0.14), GOLD, [sd * 1.1, 1.6 + dy, 0.45 + dz]));
  put(w, box(0.5, 0.06, 0.5), GOLD, [sd * 0.5, 2.32, 0.95]); // a little gold sun on top too
  put(w, box(0.26, 0.06, 0.26), SUN, [sd * 0.5, 2.36, 0.95], [0, Math.PI / 4, 0]);
});
// HEAD (nods): teal head, golden helmet + brim, cream face plate, horn
const head = joint('Head', [0, 1.55, -1.2], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.0 });
put(head, box(1.75, 1.3, 1.1), TEAL, [0, 1.6, -1.8]);
put(head, box(1.6, 1.0, 0.1), FACE, [0, 1.5, -2.38]); // face plate
put(head, box(1.85, 0.3, 1.2), GOLD, [0, 2.3, -1.78]); // helmet, domed in steps
put(head, box(1.45, 0.25, 0.95), GOLD, [0, 2.55, -1.75]);
put(head, box(0.9, 0.18, 0.7), GOLD2, [0, 2.72, -1.75]);
put(head, box(1.9, 0.14, 0.3), GOLD2, [0, 2.12, -2.38]); // brim
[-1, 1].forEach((sd) => put(head, box(0.06, 0.3, 0.9), GOLD2, [sd * 0.94, 2.3, -1.78])); // side bands
// the horn: stepped blocks curving up + forward, then a slope tip
put(head, box(0.5, 0.5, 0.5), GOLD, [0, 2.85, -2.0]);
put(head, box(0.42, 0.5, 0.42), GOLD, [0, 3.2, -2.18], [0.3, 0, 0]);
put(head, box(0.34, 0.45, 0.34), GOLD2, [0, 3.58, -2.3], [0.15, 0, 0]);
put(head, box(0.28, 0.4, 0.28), GOLD, [0, 3.9, -2.3], [-0.3, 0, 0]);
put(head, slope(0.22, 0.35, 0.22), GOLD, [0, 4.25, -2.2], [Math.PI / 2 - 0.5, 0, 0]);
[-1, 1].forEach((sd) => {
  // wide flat eyes, pupil tucked in, shine
  put(head, box(0.52, 0.36, 0.06), WHT, [sd * 0.4, 1.7, -2.45]);
  put(head, box(0.24, 0.28, 0.06), BLK, [sd * 0.29, 1.68, -2.485]);
  put(head, box(0.08, 0.08, 0.04), WHT, [sd * 0.33, 1.76, -2.52]);
  put(head, box(0.22, 0.1, 0.05), CHEEK, [sd * 0.58, 1.35, -2.45]);
  // little gold mandibles
  put(head, box(0.2, 0.18, 0.4), GOLD2, [sd * 0.38, 1.0, -2.45]);
  put(head, slope(0.14, 0.14, 0.22), GOLD2, [sd * 0.3, 1.0, -2.75]);
});
put(head, box(0.36, 0.06, 0.05), MOUTH, [0, 1.3, -2.45]);
// SIX LEGS: gold thigh, a dark band, dark shin, maroon foot
[[-0.55, 'F'], [0.55, ''], [1.55, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const L = joint(nm, [sd * 1.0, 1.13, z], { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.25 : fb === 'B' ? 0.25 : 0;
    put(L, box(0.5, 0.36, 0.36), GOLD, [sd * 1.2, 0.95, z]);
    put(L, box(0.1, 0.4, 0.4), INK2, [sd * 1.36, 0.95, z]);
    put(L, box(0.34, 0.38, 0.34), INK, [sd * 1.5, 0.82, z]);
    put(L, box(0.3, 0.6, 0.3), INK, [sd * 1.55, 0.4, z + dz * 0.5], [dz * 0.6, 0, 0]);
    put(L, box(0.38, 0.16, 0.48), MAR, [sd * 1.57, 0.08, z + dz]);
  });
});
// ---- ITS OWN TRICKS
act('Shell Buzz', 2.2, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.8, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.8, c: 'hold', t0: 0.05, t1: 2.15 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.12, c: 'wave', f: 14, t0: 0.3, t1: 2.0 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.35, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 2, t0: 0.4, t1: 2.0 },
]);
act('Horn Toss', 1.6, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'bump', t0: 0, t1: 0.45 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.55, c: 'bump', t0: 0.45, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'bump', t0: 0.45, t1: 1.05 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.5, t1: 1.05 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.15, c: 'wave', f: 3, t0: 1.0, t1: 1.6 },
]);
act('Sun Salute', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.35, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 2.5, t0: 0.3, t1: 2.1 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 2.5, t0: 0.3, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0.2, t1: 2.2 },
]);
act('Scuttle Spin', 1.4, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 0.3, c: 'bump', t0: 0, t1: 1.4 },
]);
// ==== MODEL END
