// META {"name":"Desert Fox","rarity":"Epic","egg":"Desert","anim":"Fox","accent":"#3ff5e6","bg":"#2a2014","cam":[0,3.4,13.5],"look":[0,2.6,0]}
// ==== MODEL START
// DESERT FOX (Epic, Desert): a slim sand-gold fennec with ENORMOUS triangular ears, a sharp narrow snout and keen
// glowing turquoise almond eyes. Desert-treasure jewellery: gold ear cuffs hung with glowing turquoise gems, a gold
// and turquoise collar carrying a glowing sun-disc pendant, a glowing diamond mark on its brow and gold anklets.
// A huge bushy tail sweeps up behind it, a dark tip ringed in glowing turquoise. (Epic: no cute eyes / smile.)
const SAND = S(0xe3a457), SAND2 = S(0xc4843a), SAND3 = S(0xf0bd72), CRM = S(0xf6dcae), CRM2 = S(0xe8c48c);
const DARK = S(0x6e3f20), NOSE = P(0x24160e), GOLD = S(0xf2b93a), GOLD2 = S(0xc98b1e), TURQ = S(0x2fbfb0);
const GEM = G(0x3ff5e6), SUN = G(0xffc23a);
// BODY: slim and leggy, cream chest
const BC = [0, 2.05, 0.3];
put(root, blob(0.85, 0.82, 1.45, 2), SAND, BC);
put(root, blob(0.66, 0.72, 0.5, 1), CRM, [0, 2.0, -0.85]);
put(root, blob(0.6, 0.35, 1.1, 1), CRM2, [0, 1.45, 0.25]);
put(root, blob(0.62, 0.7, 0.62, 1), SAND, [0, 2.55, -0.95]); // the neck
// COLLAR: gold band, turquoise stones, a glowing sun-disc pendant
{
  const c = new T.TorusGeometry(0.66, 0.1, 5, 18);
  const m = put(root, c, GOLD, [0, 2.65, -1.05]);
  m.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 0.75, -0.65).normalize());
  for (let k = 0; k < 7; k++) {
    const a = Math.PI * (0.15 + (k / 6) * 0.7);
    put(root, blob(0.1, 0.1, 0.06, 1), TURQ, [Math.cos(a) * 0.68, 2.45 - Math.sin(a) * 0.2, -1.05 - Math.sin(a) * 0.48]);
  }
  const P0 = [0, 2.08, -1.58];
  limb(root, [0, 2.38, -1.55], P0, 0.04, 0.04, GOLD2, 4);
  const disc = put(root, new T.CylinderGeometry(0.26, 0.26, 0.07, 10), SUN, P0);
  disc.rotation.x = Math.PI / 2 - 0.25;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const r = put(root, cone(0.06, 0.18, 4), GOLD, [P0[0] + Math.cos(a) * 0.34, P0[1] + Math.sin(a) * 0.34, P0[2] + 0.03]);
    r.rotation.z = a - Math.PI / 2;
  }
}
// TAIL: a huge bushy brush curving up behind, dark tip ringed in glowing turquoise
const tail = joint('Tail', [0, 2.3, 1.6], { type: 'move', axis: [0, 1, 0], amp: 0.3, speed: 2.4 });
const tp = curvePts([[0, 2.3, 1.6], [0, 2.35, 2.35], [0, 2.95, 2.95], [0, 3.85, 3.15], [0, 4.55, 2.95]], 14);
tp.forEach((p, i) => {
  const t = i / (tp.length - 1);
  const r = 0.28 + Math.sin(Math.min(t * 1.15, 1) * Math.PI * 0.85) * 0.45;
  put(tail, ball(r, 1), t > 0.84 ? DARK : SAND, p);
});
{
  const rp = tp[tp.length - 3];
  const ring = put(tail, new T.TorusGeometry(0.5, 0.07, 4, 14), GEM, rp);
  ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(tp[tp.length - 2][0] - tp[tp.length - 4][0], tp[tp.length - 2][1] - tp[tp.length - 4][1], tp[tp.length - 2][2] - tp[tp.length - 4][2]).normalize());
}
spike(tail, tp[tp.length - 1], [0, 0.6, -0.4], 0.5, 0.3, DARK, 5);
// LEGS: slim + springy, dark socks, gold anklets
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.45, 1.75, -0.75], { type: 'leg', phase: sd });
  limb(F, [sd * 0.45, 1.8, -0.75], [sd * 0.48, 0.25, -0.85], 0.3, 0.23, SAND, 6);
  limb(F, [sd * 0.48, 0.75, -0.83], [sd * 0.48, 0.2, -0.86], 0.21, 0.2, DARK, 6);
  const an = put(F, new T.TorusGeometry(0.23, 0.05, 4, 10), GOLD, [sd * 0.48, 0.65, -0.84]);
  an.rotation.x = Math.PI / 2;
  put(F, blob(0.25, 0.15, 0.36, 1), DARK, [sd * 0.48, 0.15, -1.0]);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.52, 2.0, 1.05], { type: 'leg', phase: -sd });
  put(B, blob(0.42, 0.65, 0.62, 1), SAND, [sd * 0.55, 1.8, 1.1]);
  limb(B, [sd * 0.58, 1.4, 1.35], [sd * 0.58, 0.25, 1.25], 0.3, 0.23, SAND2, 6);
  limb(B, [sd * 0.58, 0.7, 1.27], [sd * 0.58, 0.2, 1.24], 0.21, 0.2, DARK, 6);
  put(B, blob(0.25, 0.15, 0.38, 1), DARK, [sd * 0.58, 0.15, 1.08]);
});
// HEAD (tilts): narrow snout, almond glowing eyes, brow diamond, enormous ears with gold cuffs + gems
const head = joint('Head', [0, 2.8, -1.2], { type: 'move', axis: [0, 0, 1], amp: 0.08, speed: 1.6 });
const HC = [0, 3.3, -1.55];
put(head, blob(0.85, 0.74, 0.8, 2), SAND, HC);
put(head, blob(0.42, 0.32, 0.6, 1), SAND3, [0, 3.08, -2.25]); // snout
put(head, blob(0.36, 0.2, 0.5, 1), CRM, [0, 2.9, -2.2]); // cream jaw
[-1, 1].forEach((sd) => put(head, blob(0.32, 0.38, 0.4, 1), CRM, [sd * 0.5, 3.0, -1.85])); // cream cheek fluff
put(head, blob(0.14, 0.11, 0.1, 1), NOSE, [0, 3.18, -2.82]);
put(head, ball(0.035, 1), P(0xffffff), [0.04, 3.24, -2.9]);
put(head, box(0.3, 0.03, 0.04), P(0x3a2214), [0, 2.95, -2.72]); // a firm, straight mouth line
[-1, 1].forEach((sd) => {
  styledEye('almond', head, [sd * 0.36, 3.45, -2.17], [sd * 0.55, 0.12, -1], 0.27, 0x3ff5e6, DARK);
  // dark tear-line markings under the eyes
  limb(head, [sd * 0.4, 3.3, -2.25], [sd * 0.3, 3.05, -2.45], 0.035, 0.025, DARK, 4);
});
{
  const dm = put(head, new T.OctahedronGeometry(0.15, 0), GEM, [0, 3.82, -2.08]);
  dm.scale.set(0.8, 1.3, 0.4);
  dm.rotation.x = -0.6;
}
[-1, 1].forEach((sd) => {
  const e = joint(sd < 0 ? 'EarN' : 'EarP', [sd * 0.45, 3.85, -1.45], { type: 'move', axis: [0, 0, 1], amp: 0.1, speed: 2.2, phase: sd });
  const ed = V(sd * 0.55, 1, 0.12).normalize();
  const base = [sd * 0.45, 3.7, -1.45];
  const slab = (from, len, rad, depth, mat) => { // a flat triangular ear blade from 'from' along ed
    const g = cone(rad, len, 6); g.scale(1, 1, depth);
    const m = put(e, g, mat, [from[0] + ed.x * len / 2, from[1] + ed.y * len / 2, from[2] + ed.z * len / 2]);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), ed);
    return m;
  };
  slab(base, 2.3, 0.75, 0.42, SAND);
  slab([base[0] + ed.x * 0.12, base[1] + ed.y * 0.12, base[2] - 0.12], 1.6, 0.55, 0.22, P(0xf2b8a0));
  slab([base[0] + ed.x * 1.7, base[1] + ed.y * 1.7, base[2] + ed.z * 1.7], 0.62, 0.23, 0.45, DARK);
  // gold cuff + a hanging glowing turquoise gem
  const cp = [base[0] + ed.x * 0.75, base[1] + ed.y * 0.75, base[2] + ed.z * 0.75];
  const cuff = put(e, new T.TorusGeometry(0.45, 0.08, 4, 12), GOLD, cp);
  cuff.quaternion.setFromUnitVectors(V(0, 0, 1), ed);
  const gp = [cp[0] + sd * 0.48, cp[1] - 0.45, cp[2] - 0.1];
  limb(e, [cp[0] + sd * 0.45, cp[1] - 0.1, cp[2] - 0.1], gp, 0.03, 0.03, GOLD2, 4);
  const gm = put(e, new T.OctahedronGeometry(0.15, 0), GEM, [gp[0], gp[1] - 0.12, gp[2]]);
  gm.scale.set(0.8, 1.4, 0.8);
});
// ---- ITS OWN TRICKS
act('Sand Dive', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'bump', t0: 0, t1: 0.4 },
  { p: 'body', k: 'lift', a: 2.0, c: 'bump', t0: 0.3, t1: 1.3 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'hold', t0: 0.75, t1: 1.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.6, t1: 1.8 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'hold', t0: 0.6, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 5, t0: 1.1, t1: 1.9 },
]);
act('Big Ears Listen', 2.0, [
  { p: 'EarN', k: 'rot', ax: [0, 0, 1], a: 0.35, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'EarP', k: 'rot', ax: [0, 0, 1], a: -0.35, c: 'hold', t0: 1.0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'hold', t0: 0, t1: 1.0 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'hold', t0: 1.0, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.2, c: 'wave', f: 1, t0: 0, t1: 2.0 },
]);
act('Mirage Spin', 1.6, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.4 },
  { p: 'body', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 1.4 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.9, c: 'hold', t0: 0, t1: 1.5 },
]);
act('Desert Howl', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0.15, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 8, t0: 0.6, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.0 },
]);
// ==== MODEL END
