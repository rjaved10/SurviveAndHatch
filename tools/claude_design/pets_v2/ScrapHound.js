// META {"name":"Scrap Hound","rarity":"Secret","egg":"Wasteland","anim":"Dog","accent":"#ffb21a","bg":"#12100a","cam":[11,6.5,-15],"look":[0,3.0,0.3]}
// ==== MODEL START
// SCRAP HOUND v3 (SECRET) - BLOCK BUILT (BLOCK_GUIDE.md, strong-pet rules). The junkyard's guard beast: a huge mangy
// mutant hyena-hound of stepped blocks - massive hunched shoulders, a back stepping down to low hips, a pale belly -
// with scrap bolted and welded into its hide: hazard-striped car panels, green-patina copper plates, glowing hot
// weld seam bars, rusty rebar. A shaggy mane of slope spikes. Its whole snout is a rusted BEAR TRAP: two saw-toothed
// iron jaws of bars (the lower one snaps) on spring coils, a molten throat behind them. One huge block HEADLIGHT eye
// burns on its brow under a steel hood beside two small amber slit eyes; one ear torn hide, the other a bent steel
// fin. A broken block chain and padlock hang from its neck. On its back a crane ELECTROMAGNET hums with cyan coil
// bands, two TESLA PYLONS crackle, and a storm of scrap (gear, hubcap, wrench, bolt, nut, hazard sign) whirls round
// the magnet. Its tail is a chain ending in a spiked WRECKING BALL.
const HIDE = S(0x4a4a36), HIDE2 = S(0x35362a), HIDE3 = S(0x5c5a40), MANE = S(0x26261e), BELLY = S(0x6a6248);
const HAZ = S(0xc8961e), BLK = S(0x1c1c1e), PAT = S(0x2f6a5e), PAT2 = S(0x24504a), COP = S(0x8a5428);
const STEEL = S(0x6c727a), STEEL2 = S(0x474c54), IRON = S(0x34302e), RUST = S(0x6e3a1c), CLAW = S(0x18181a), DARK = P(0x060505);
const AMB = G(0xffb21a), HOTW = G(0xfff2b0), ELEC = G(0x3ae0ff), ELEC2 = G(0xbff8ff), MOLT = G(0xff7a1a);
// block helpers: bar = a square block from a to b; tip = a slope spike from p pointing along dir;
// slitEye = a strong pet's narrow glowing slit under a heavy brow slab (sd = side, the slit slants down to the middle)
const bar = (parent, a, b, w, mat, h) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const m = put(parent, box(w, d.length(), h ?? w), mat, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
};
const tip = (parent, p, dir, len, w, mat, h) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const m = put(parent, slope(w, h ?? w, len), mat, [p[0] + d.x * len / 2, p[1] + d.y * len / 2, p[2] + d.z * len / 2]);
  m.quaternion.setFromUnitVectors(V(0, 0, -1), d);
  return m;
};
const slitEye = (parent, x, y, z, sd, glow, brow, s) => {
  s = s ?? 1;
  put(parent, box(0.62 * s, 0.3 * s, 0.06), P(0x0b0710), [x, y, z], [0, 0, sd * 0.3]);
  put(parent, box(0.5 * s, 0.13 * s, 0.06), G(glow), [x, y - 0.01, z - 0.035], [0, 0, sd * 0.3]);
  put(parent, box(0.2 * s, 0.07 * s, 0.05), G(0xffffff), [x - sd * 0.06 * s, y - 0.03 * s, z - 0.06], [0, 0, sd * 0.3]);
  put(parent, box(0.78 * s, 0.2 * s, 0.3), brow, [x + sd * 0.02, y + 0.22 * s, z + 0.05], [0, 0, sd * 0.42]);
};
// a flat scrap panel on a side face (x = side plane, sd = which side), bolts in the corners
const panel = (parent, x, y, z, w, h, mat, sd, spin) => {
  put(parent, box(0.1, h, w), mat, [x, y, z], [spin || 0, 0, 0]);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => put(parent, box(0.06, 0.1, 0.1), STEEL2, [x + sd * 0.07, y + b * (h / 2 - 0.12), z + a * (w / 2 - 0.12)]));
};
const hazard = (parent, x, y, z, w, h, sd) => {
  panel(parent, x, y, z, w, h, HAZ, sd);
  [-1, 0, 1].forEach((k) => put(parent, box(0.04, h * 0.9, 0.14), BLK, [x + sd * 0.06, y, z + k * w * 0.3], [0.6, 0, 0]));
};
const weld = (parent, pts) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], 0.09, i % 2 ? AMB : MOLT); };
const links = (parent, pts, r, mat) => { for (let i = 0; i < pts.length - 1; i++) { // a chain of alternating flat block links
  const m = bar(parent, pts[i], pts[i + 1], r * 1.2, mat, r * 0.4); if (i % 2) m.rotateY(Math.PI / 2);
} };
// ================= BODY: big hunched shoulders, a back stepping down to low hips =================
put(root, box(2.7, 2.6, 2.2), HIDE, [0, 3.2, -0.85]); // shoulders
put(root, box(2.3, 0.4, 1.8), HIDE, [0, 4.65, -0.85]);
put(root, box(2.2, 2.0, 1.4), HIDE3, [0, 2.75, 0.55]); // middle
put(root, box(1.9, 1.7, 1.3), HIDE, [0, 2.35, 1.6]); // low hips
put(root, box(1.7, 0.4, 2.8), BELLY, [0, 1.75, 0.0]); // belly
put(root, box(1.6, 1.4, 0.14), BELLY, [0, 2.8, -1.98]); // pale chest
for (let k = 0; k < 9; k++) { // a shaggy mane of ragged slope spikes along the neck + hump
  const u = k / 8;
  const p = [0, 4.85 - u * 1.6 - (u > 0.6 ? (u - 0.6) * 1.2 : 0), -1.5 + u * 2.7];
  [-1, 0, 1].forEach((s2) => tip(root, [p[0] + s2 * 0.38, p[1] - Math.abs(s2) * 0.15, p[2]], [s2 * 0.5, 1, 0.9], 0.75 - u * 0.3 - Math.abs(s2) * 0.12, 0.32, (k + s2) % 2 ? MANE : HIDE2));
}
[-1, 1].forEach((sd) => { // scrap welded into the hide
  hazard(root, sd * 1.16, 2.9, 0.55, 1.2, 0.85, sd);
  panel(root, sd * 1.4, 4.15, -0.9, 0.95, 0.55, PAT, sd, -sd * 0.2);
  put(root, box(0.5, 0.5, 0.1), COP, [sd * 0.55, 2.0, 2.29], [0, 0, sd * 0.3]);
  weld(root, [[sd * 1.42, 2.6, -0.2], [sd * 1.17, 2.15, 0.3], [sd * 1.17, 2.05, 0.9], [sd * 1.0, 1.9, 1.45]]);
  weld(root, [[sd * 1.0, 4.52, -1.3], [sd * 0.8, 4.52, -0.4]]);
  [[-1.3, 4.25], [-0.5, 4.1]].forEach(([z, y]) => bar(root, [sd * 1.2, y, z], [sd * 2.0, y + 0.5, z - 0.1], 0.12, RUST)); // rebar
});
put(root, box(0.8, 0.1, 0.7), PAT2, [0, 3.24, 1.6], [0, 0.4, 0]); // a plate on the hips
// ================= BACK: crane electromagnet on a mount + two tesla pylons =================
const MG = [0, 5.35, 0.05];
bar(root, [0, 4.6, 0.2], [0, 5.1, 0.1], 0.55, IRON);
[-1, 1].forEach((sd) => bar(root, [sd * 0.9, 3.75, 0.55], [sd * 0.5, 5.05, 0.1], 0.2, STEEL2)); // struts
put(root, box(1.9, 0.42, 1.9), IRON, MG);
put(root, box(1.9, 0.42, 1.9), IRON, MG, [0, Math.PI / 4, 0]);
put(root, box(1.7, 0.1, 1.7), HAZ, [MG[0], MG[1] + 0.25, MG[2]], [0, Math.PI / 8, 0]);
put(root, box(2.0, 0.14, 2.0), ELEC, [MG[0], MG[1] - 0.14, MG[2]], [0, Math.PI / 8, 0]);
put(root, box(0.9, 0.1, 0.9), ELEC2, [MG[0], MG[1] + 0.33, MG[2]], [0, Math.PI / 4, 0]);
put(root, box(0.5, 0.22, 0.5), COP, [MG[0], MG[1] + 0.4, MG[2]]);
const TES = [];
[-1, 1].forEach((sd) => {
  const b = [sd * 0.45, 3.2, 1.65], top = [b[0] + sd * 0.15, b[1] + 1.55, b[2] + 0.2];
  bar(root, b, top, 0.2, STEEL2);
  for (let k = 0; k < 4; k++) put(root, box(0.42 - k * 0.05, 0.1, 0.42 - k * 0.05), k % 2 ? COP : ELEC, [b[0] + sd * 0.15 * ((k + 1) / 5), b[1] + 0.3 + k * 0.3, b[2] + 0.2 * ((k + 1) / 5)]);
  put(root, box(0.4, 0.4, 0.4), ELEC2, top, [0.6, 0.785, 0]);
  TES.push(top);
});
// ================= NECK: thick, with a broken chain + padlock hanging =================
bar(root, [0, 3.5, -1.6], [0, 3.0, -2.6], 1.5, HIDE2);
const chn = [[-0.85, 3.45, -1.95], [-0.6, 2.65, -2.3], [0.0, 2.3, -2.45], [0.6, 2.65, -2.3], [0.85, 3.45, -1.95]];
links(root, chn, 0.22, STEEL2);
links(root, [[0, 2.3, -2.45], [0.05, 1.9, -2.5], [0.1, 1.55, -2.45]], 0.2, STEEL2);
put(root, box(0.45, 0.38, 0.2), COP, [0.1, 1.3, -2.45]); // padlock
put(root, box(0.3, 0.2, 0.06), STEEL, [0.1, 1.55, -2.45]);
put(root, box(0.07, 0.13, 0.05), DARK, [0.1, 1.26, -2.57]);
// ================= HEAD: low and forward; a headlight eye, two amber eyes, mismatched ears =================
const head = joint('Head', [0, 3.2, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.5 });
put(head, box(1.75, 1.5, 1.6), HIDE, [0, 3.1, -2.75]); // skull
put(head, box(1.45, 0.3, 1.3), HIDE2, [0, 3.95, -2.7]);
put(head, box(1.1, 0.7, 0.8), HIDE2, [0, 2.85, -3.4]); // muzzle stub inside the trap
put(head, box(1.75, 0.3, 0.5), STEEL2, [0, 3.72, -3.5], [0.3, 0, 0]); // a bumper-bar brow bolted on
[-0.6, 0.6].forEach((x) => put(head, box(0.14, 0.14, 0.1), STEEL, [x, 3.78, -3.78]));
// THE HEADLIGHT: big, off to one side, a chrome block rim + a blazing lens
const HL = [0.42, 3.35, -3.65];
put(head, box(0.85, 0.85, 0.4), STEEL, HL);
put(head, box(0.65, 0.65, 0.1), AMB, [HL[0], HL[1], HL[2] - 0.22]);
put(head, box(0.32, 0.32, 0.1), HOTW, [HL[0], HL[1], HL[2] - 0.26]);
put(head, box(1.0, 0.14, 0.45), STEEL2, [HL[0], HL[1] + 0.5, HL[2] - 0.1], [0.3, 0, 0.25]); // a hood over the lamp: it glares
slitEye(head, -0.45, 3.4, -3.58, -1, 0xffb21a, IRON, 0.8); // two small amber eyes
slitEye(head, 0.88, 2.95, -3.0, 1, 0xffb21a, IRON, 0.5);
// ears: a torn hide ear (N) + a bent steel fin (P)
tip(head, [-0.6, 3.95, -2.5], [-0.6, 0.8, 0.6], 0.95, 0.45, HIDE3, 0.16);
put(head, box(0.12, 0.3, 0.2), DARK, [-0.95, 4.35, -2.2], [0.3, 0, 0.4]);
tip(head, [0.6, 3.95, -2.5], [0.7, 0.9, 0.7], 1.05, 0.5, STEEL, 0.1);
bar(head, [0.65, 4.05, -2.5], [1.0, 4.6, -2.05], 0.07, ELEC);
weld(head, [[-0.45, 4.12, -3.0], [0.0, 4.12, -2.6], [0.4, 4.12, -2.3]]);
// THE BEAR TRAP, upper jaw: a saw-toothed rusty half ring of bars hinged at the sides, spring coils
const TRAP = [0, 2.72, -3.1], TR = 0.85;
const arc = (y0, tilt, n) => { const out = []; for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; const z = -Math.sin(a) * TR; out.push([Math.cos(a) * TR, y0 - z * Math.sin(tilt), TRAP[2] - 0.35 + z * Math.cos(tilt)]); } return out; };
const upj = arc(TRAP[1] + 0.05, 0.22, 6);
for (let i = 0; i < upj.length - 1; i++) bar(head, upj[i], upj[i + 1], 0.24, RUST);
for (let i = 1; i < upj.length - 1; i++) tip(head, upj[i], [0, -1, 0.15], 0.38, 0.16, STEEL);
put(head, box(1.0, 0.2, 0.8), MOLT, [0, 2.62, -3.45]); // molten throat between the jaws
put(head, box(0.36, 0.3, 0.2), HOTW, [0, 2.7, -3.1]);
[-1, 1].forEach((sd) => {
  put(head, box(0.3, 0.4, 0.4), IRON, [sd * TR, TRAP[1], TRAP[2] - 0.35]); // hinge
  for (let k = 0; k < 3; k++) put(head, box(0.12, 0.34, 0.1), STEEL2, [sd * (TR + 0.1), TRAP[1] - 0.1, TRAP[2] - 0.05 + k * 0.15]); // spring coils
});
// ---- JAW: the lower half of the trap (snaps)
const jaw = joint('Jaw', TRAP, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.6 });
const loj = arc(TRAP[1] - 0.1, -0.38, 6);
for (let i = 0; i < loj.length - 1; i++) bar(jaw, loj[i], loj[i + 1], 0.24, RUST);
for (let i = 1; i < loj.length - 1; i++) tip(jaw, loj[i], [0, 1, 0.15], 0.36, 0.16, STEEL);
put(jaw, box(0.9, 0.3, 0.9), HIDE2, [0, 2.4, -3.3], [-0.3, 0, 0]); // the beast's own lower lip inside
put(jaw, box(0.7, 0.07, 0.7), MOLT, [0, 2.58, -3.4], [-0.35, 0, 0]);
put(jaw, box(0.16, 0.35, 0.16), BLK, [0, 2.1, -3.95]); // the trap's trigger plate
put(jaw, box(0.16, 0.4, 0.12), AMB, [0, 1.8, -3.98]); // oil drool
put(jaw, box(0.14, 0.14, 0.14), MOLT, [0, 1.52, -3.98]);
// (the whole head sits further forward + lower than drawn, so it juts out from the shoulders like a hyena's)
const HDZ = -0.55, HDY = -0.2;
['Head', 'Jaw'].forEach((nm) => { const pt = parts.find((q) => q.name === nm); pt.g.position.y += HDY; pt.g.position.z += HDZ; pt.g.userData.joint[1] += HDY; pt.g.userData.joint[2] += HDZ; });
// ================= LEGS: massive front legs (shoulder blocks proud of the body), smaller back legs, rebar claws =================
const paw = (L, x, z) => {
  put(L, box(1.0, 0.4, 1.1), HIDE2, [x, 0.2, z]);
  [-1, 0, 1].forEach((c) => {
    put(L, box(0.26, 0.26, 0.3), HIDE, [x + c * 0.32, 0.15, z - 0.6]);
    tip(L, [x + c * 0.34, 0.1, z - 0.72], [c * 0.1, -0.4, -1], 0.36, 0.14, RUST);
  });
};
[-1, 1].forEach((sd) => {
  const fx0 = sd * 1.5;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [fx0, 3.85, -1.0], { type: 'leg', phase: sd });
  put(F, box(1.1, 1.6, 1.3), HIDE, [fx0, 3.05, -0.95]); // shoulder
  put(F, box(0.9, 1.1, 0.95), HIDE3, [fx0, 1.8, -0.95]);
  put(F, box(0.8, 1.0, 0.85), HIDE2, [fx0, 0.75, -1.15]);
  put(F, box(0.95, 0.6, 1.0), PAT, [fx0, 0.95, -1.12]); // copper greave
  put(F, box(1.0, 0.1, 1.05), HAZ, [fx0, 1.3, -1.12]);
  bar(F, [fx0 + sd * 0.49, 1.15, -0.9], [fx0 + sd * 0.49, 0.75, -1.3], 0.07, AMB); // weld on the greave
  paw(F, fx0, -1.35);
  const bx = sd * 1.05;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [bx, 2.85, 1.55], { type: 'leg', phase: -sd });
  put(B, box(0.9, 1.3, 1.2), HIDE, [bx, 2.2, 1.55]); // haunch
  bar(B, [bx, 1.6, 1.45], [bx, 1.0, 1.85], 0.62, HIDE3);
  put(B, box(0.55, 0.55, 0.55), HIDE, [bx, 1.0, 1.85]);
  bar(B, [bx, 1.0, 1.85], [bx, 0.3, 1.6], 0.5, HIDE2);
  hazard(B, bx + sd * 0.48, 2.3, 1.55, 0.65, 0.55, sd);
  paw(B, bx, 1.45);
});
// ================= TAIL: a chain ending in a spiked wrecking ball =================
const tail = joint('Tail', [0, 2.45, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
bar(tail, [0, 2.45, 2.1], [0, 2.4, 2.5], 0.5, HIDE2); // a stump of tail
put(tail, box(0.5, 0.5, 0.25), IRON, [0, 2.4, 2.6]); // shackle
links(tail, [[0, 2.4, 2.7], [0, 2.3, 3.15], [0, 2.05, 3.55], [0, 1.75, 3.9], [0, 1.45, 4.2]], 0.24, STEEL2);
const WB = [0, 0.95, 4.45];
put(tail, box(1.1, 1.1, 1.1), IRON, WB);
put(tail, box(1.25, 0.8, 0.8), IRON, WB);
put(tail, box(0.8, 0.8, 1.25), IRON, WB);
put(tail, box(1.16, 0.14, 1.16), HAZ, WB);
put(tail, box(0.3, 0.3, 0.3), STEEL2, [WB[0], WB[1] + 0.65, WB[2] - 0.1]);
[[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.7, 0.5, 0.7], [-0.7, 0.5, 0.7], [0.7, 0.5, -0.7], [-0.7, 0.5, -0.7], [0.7, -0.5, 0.7], [-0.7, -0.5, -0.7]].forEach((d, i) => {
  const u = V(...d).normalize();
  tip(tail, [WB[0] + u.x * 0.55, WB[1] + u.y * 0.55, WB[2] + u.z * 0.55], d, 0.42, 0.22, i % 2 ? STEEL : RUST);
});
weld(tail, [[WB[0] - 0.64, WB[1] + 0.1, WB[2] - 0.1], [WB[0] - 0.64, WB[1] + 0.35, WB[2] - 0.35]]);
// ================= SCRAP STORM: junk whirling round the magnet (spins) =================
const storm = joint('Storm', MG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.6 });
const SP = (a, R, dy) => [MG[0] + Math.cos(a) * R, MG[1] + dy, MG[2] + Math.sin(a) * R];
let p = SP(0.3, 2.1, 0.55); // a gear
put(storm, box(0.7, 0.7, 0.14), COP, p, [0, 0.3, 0]);
put(storm, box(0.7, 0.7, 0.14), COP, p, [0, 0.3, Math.PI / 4]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; put(storm, box(0.16, 0.16, 0.14), COP, [p[0] + Math.cos(a) * 0.47 * Math.cos(0.3), p[1] + Math.sin(a) * 0.47, p[2] - Math.cos(a) * 0.47 * Math.sin(0.3)], [0, 0.3, a]); }
put(storm, box(0.18, 0.18, 0.18), ELEC, p);
p = SP(1.55, 2.25, 0.2); // a hubcap
put(storm, box(0.8, 0.08, 0.8), STEEL, p, [0.9, 0, 0.5]);
put(storm, box(0.6, 0.1, 0.6), STEEL, p, [0.9, Math.PI / 4, 0.5]);
p = SP(2.65, 2.1, 0.65); // a wrench
put(storm, box(0.95, 0.14, 0.08), STEEL2, p, [0, 0.4, 0.6]);
put(storm, box(0.3, 0.3, 0.08), STEEL2, [p[0] + 0.38, p[1] + 0.3, p[2] - 0.15], [0, 0.4, 0.6]);
p = SP(3.75, 2.2, 0.35); // a big bolt + nut
bar(storm, p, [p[0] + 0.15, p[1] + 0.6, p[2]], 0.15, STEEL);
put(storm, box(0.34, 0.14, 0.34), STEEL2, [p[0] + 0.16, p[1] + 0.64, p[2]]);
p = SP(4.75, 2.15, 0.8);
put(storm, box(0.34, 0.34, 0.14), STEEL, p, [0.5, 0.3, Math.PI / 4]);
p = SP(5.6, 2.05, 0.15); // a scrap of hazard sign
put(storm, box(0.5, 0.5, 0.08), HAZ, p, [0.4, 0.8, 0.3]);
put(storm, box(0.14, 0.52, 0.09), BLK, p, [0.4, 0.8, 0.9]);
for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 1.0; bar(storm, [MG[0] + Math.cos(a) * 1.05, MG[1], MG[2] + Math.sin(a) * 1.05], SP(a, 1.6, 0.4), 0.06, ELEC2); } // crackle arcs
// ================= VFX =================
fx('body', TES[0], 'lightning', { color: 0x3ae0ff, color2: 0xffffff, rate: 12, light: 6 });
fx('body', TES[1], 'lightning', { color: 0x3ae0ff, color2: 0xffffff, rate: 12 });
fx('body', MG, 'sparks', { color: 0xbff8ff, color2: 0x3ae0ff, rate: 10, light: 5 });
fx('Head', [HL[0], HL[1] + HDY, HL[2] - 0.4 + HDZ], 'sparks', { color: 0xffb21a, color2: 0xfff2b0, rate: 4, speed: [0.5, 1], light: 8 });
fx('Jaw', [0, 1.5 + HDY, -3.98 + HDZ], 'drip', { color: 0xffb21a, color2: 0x5a3a10, rate: 5 });
fx('body', [0, 3.2, 0.3], 'smoke', { color: 0x3c3a32, color2: 0x141412, rate: 4, size: [0.4, 1.4] });
// ---- ITS OWN TRICKS
act('Bear Trap Snap', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.12, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 0.6 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'hold', t0: 0, t1: 0.75 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.45, c: 'bump', t0: 0.55, t1: 1.1 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.5, t1: 1.0 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'wave', f: 8, t0: 0.8, t1: 1.6 },
]);
act('Wrecking Swing', 2.0, [
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0, t1: 1.6 },
  { p: 'Tail', k: 'lift', a: 1.2, c: 'bump', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.35, c: 'wave', f: 1.2, t0: 0, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.06, c: 'wave', f: 11, t0: 1.5, t1: 2.0 },
]);
act('Magnet Storm', 2.6, [
  { p: 'Storm', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Storm', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: -0.3, c: 'hold', t0: 0, t1: 2.5 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 0.2, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.4 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.3, t1: 2.3 },
]);
act('Scrapyard Howl', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.8, c: 'hold', t0: 0.1, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.55, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 7, t0: 0.6, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.5, c: 'wave', f: 3, t0: 0, t1: 2.4 },
]);
// ==== MODEL END
