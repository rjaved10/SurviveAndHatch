// META {"name":"Scrap Hound","rarity":"Secret","egg":"Wasteland","anim":"Dog","accent":"#ffb21a","bg":"#12100a","cam":[0,4.2,20],"look":[0,3.0,0.3]}
// ==== MODEL START
// SCRAP HOUND (SECRET): the junkyard's guard beast. A huge, mangy mutant hyena-hound - massive hunched shoulders,
// a back sloping down to low hips - with scrap bolted and welded straight into its hide: hazard-striped car
// panels, green-patina copper plates, glowing hot weld seams. Its whole snout is a rusted BEAR TRAP: two
// saw-toothed iron jaws on springs that snap shut, a molten throat behind them. One huge HEADLIGHT eye burns on
// its brow beside two small amber eyes; one ear is torn hide, the other a bent steel fin. A broken chain and
// padlock hang from its neck. On its back a crane ELECTROMAGNET hums with cyan coils, two TESLA PYLONS crackle,
// and a storm of scrap (gears, bolts, a hubcap, a wrench, nuts) whirls round the magnet. Its tail is a chain
// ending in a spiked WRECKING BALL.
const HIDE = S(0x4a4a36), HIDE2 = S(0x35362a), HIDE3 = S(0x5c5a40), MANE = S(0x26261e), BELLY = S(0x6a6248);
const HAZ = S(0xc8961e), BLK = S(0x1c1c1e), PAT = S(0x2f6a5e), PAT2 = S(0x24504a), COP = S(0x8a5428);
const STEEL = S(0x6c727a), STEEL2 = S(0x474c54), IRON = S(0x34302e), RUST = S(0x6e3a1c), CLAW = S(0x18181a), DARK = P(0x060505);
const AMB = G(0xffb21a), HOTW = G(0xfff2b0), ELEC = G(0x3ae0ff), ELEC2 = G(0xbff8ff), MOLT = G(0xff7a1a);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
const bolt = (parent, p, r) => put(parent, blob(r || 0.07, r || 0.07, r || 0.07, 0), STEEL2, p);
// a flat scrap panel lying on a surface (point + normal), with bolts in the corners
const panel = (parent, s, w, h, mat, spin) => {
  const g = new T.Group(); const q = loc(parent, s.p); g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n)); g.rotateZ(spin || 0); parent.add(g);
  const m = new T.Mesh(box(w, h, 0.12), mat); g.add(m);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const k = new T.Mesh(blob(0.06, 0.06, 0.06, 0), STEEL2); k.position.set(a * (w / 2 - 0.1), b * (h / 2 - 0.1), 0.08); g.add(k); });
  return g;
};
// a hazard-striped panel: yellow plate with black diagonal stripes
const hazard = (parent, s, w, h, spin) => {
  const g = panel(parent, s, w, h, HAZ, spin);
  for (let k = -1; k <= 1; k++) { const st = new T.Mesh(box(0.14, h * 1.1, 0.04), BLK); st.position.set(k * w * 0.3, 0, 0.07); st.rotation.z = 0.6; st.scale.y = 0.85; g.add(st); }
  return g;
};
// a glowing weld seam along points
const weld = (parent, pts) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], 0.05, 0.05, i % 2 ? AMB : MOLT, 4); };
// a chain of alternating links along points
const links = (parent, pts, r, mat) => pts.forEach((p, i) => {
  if (i === pts.length - 1) return;
  const d = V(...pts[i + 1]).sub(V(...p)).normalize();
  const m = put(parent, new T.TorusGeometry(r, r * 0.32, 4, 8), mat, p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  if (i % 2) m.rotateY(Math.PI / 2);
  m.scale.set(1, 1.5, 1);
});

// ================= BODY: big hunched shoulders, back sloping down to low hips =================
const CH = [0, 3.15, -0.85], CHR = [1.35, 1.4, 1.2];
const MID = [0, 2.65, 0.4], MIDR = [1.12, 1.05, 1.2];
const HP = [0, 2.2, 1.45], HPR = [0.95, 0.88, 0.85];
put(root, blob(CHR[0], CHR[1], CHR[2], 2), HIDE, CH);
put(root, blob(MIDR[0], MIDR[1], MIDR[2], 1), HIDE3, MID);
put(root, blob(HPR[0], HPR[1], HPR[2], 1), HIDE, HP);
put(root, blob(0.85, 0.5, 1.3, 1), BELLY, [0, 1.85, -0.1]); // belly
// a shaggy mane of ragged spikes along the neck + hump
for (let k = 0; k < 9; k++) {
  const u = k / 8;
  const p = [0, 4.45 - u * 1.7 - (u > 0.6 ? (u - 0.6) * 1.2 : 0), -1.4 + u * 2.7];
  [-1, 0, 1].forEach((s2) => spike(root, [p[0] + s2 * 0.32, p[1] - Math.abs(s2) * 0.15, p[2]], [s2 * 0.5, 1, 0.9], 0.75 - u * 0.3 - Math.abs(s2) * 0.12, 0.17, (k + s2) % 2 ? MANE : HIDE2, 4));
}
// scrap welded into the hide: hazard car panels, patina copper plates, hot weld seams
[-1, 1].forEach((sd) => {
  hazard(root, surf(MID, MIDR, [sd, 0.15, -0.1], 0.02), 1.2, 0.8, sd * 0.12);
  panel(root, surf(CH, CHR, [sd, 0.45, -0.15], 0.02), 0.95, 0.8, PAT, -sd * 0.2);
  panel(root, surf(HP, HPR, [sd, 0.25, 0.35], 0.02), 0.7, 0.6, COP, sd * 0.3);
  weld(root, [surf(CH, CHR, [sd, 0.05, 0.35], 0.03).p, surf(MID, MIDR, [sd, -0.35, -0.3], 0.03).p, surf(MID, MIDR, [sd, -0.45, 0.25], 0.03).p, surf(HP, HPR, [sd, -0.2, -0.2], 0.03).p]);
  weld(root, [surf(CH, CHR, [sd, 0.85, -0.2], 0.03).p, surf(CH, CHR, [sd * 0.8, 0.95, 0.35], 0.03).p]);
  // rebar spikes jutting from the shoulders
  [[0.75, 0.75, -0.15], [0.9, 0.55, 0.3]].forEach((d, i) => { const s = surf(CH, CHR, [sd * d[0], d[1], d[2]], -0.05); limb(root, s.p, [s.p[0] + s.n[0] * 0.9 + sd * 0.1, s.p[1] + s.n[1] * 0.9 + 0.3, s.p[2] + s.n[2] * 0.9], 0.07, 0.05, RUST, 5); });
});
panel(root, surf(HP, HPR, [0, 1, 0.3], 0.02), 0.8, 0.7, PAT2, 0.4);

// ================= BACK: crane electromagnet on a mount + two tesla pylons =================
const MG = [0, 4.95, 0.05];
limb(root, [0, 3.85, 0.25], [0, 4.6, 0.1], 0.32, 0.26, IRON, 6);
[-1, 1].forEach((sd) => limb(root, [sd * 0.75, 3.75, 0.55], [sd * 0.5, 4.65, 0.1], 0.12, 0.1, STEEL2, 5)); // struts
put(root, new T.CylinderGeometry(0.98, 0.98, 0.42, 10), IRON, MG);
put(root, new T.CylinderGeometry(1.02, 1.02, 0.1, 10), HAZ, [MG[0], MG[1] + 0.2, MG[2]]);
put(root, new T.TorusGeometry(0.98, 0.1, 4, 14), ELEC, [MG[0], MG[1] - 0.12, MG[2]], [Math.PI / 2, 0, 0]);
put(root, new T.TorusGeometry(0.55, 0.08, 4, 12), ELEC2, [MG[0], MG[1] + 0.26, MG[2]], [Math.PI / 2, 0, 0]);
put(root, new T.CylinderGeometry(0.3, 0.3, 0.2, 8), COP, [MG[0], MG[1] + 0.32, MG[2]]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; bolt(root, [MG[0] + Math.cos(a) * 0.82, MG[1] + 0.26, MG[2] + Math.sin(a) * 0.82], 0.07); }
const TES = [];
[-1, 1].forEach((sd) => {
  const b = surf(HP, HPR, [sd * 0.45, 0.85, 0.1], -0.05).p;
  const top = [b[0] + sd * 0.15, b[1] + 1.55, b[2] + 0.2];
  limb(root, b, top, 0.13, 0.08, STEEL2, 6);
  for (let k = 0; k < 4; k++) put(root, new T.TorusGeometry(0.2 - k * 0.025, 0.05, 4, 10), k % 2 ? COP : ELEC, [b[0] + sd * 0.15 * ((k + 1) / 5), b[1] + 0.3 + k * 0.3, b[2] + 0.2 * ((k + 1) / 5)], [Math.PI / 2, 0, 0]);
  put(root, ball(0.22, 1), ELEC2, top);
  put(root, new T.TorusGeometry(0.3, 0.05, 4, 10), STEEL, top, [Math.PI / 2, 0, 0]);
  TES.push(top);
});

// ================= NECK: thick, with a broken chain + padlock hanging =================
limb(root, [0, 3.5, -1.5], [0, 3.15, -2.05], 0.85, 0.72, HIDE2, 8);
const chn = curvePts([[-0.8, 3.45, -1.85], [-0.55, 2.6, -2.15], [0.0, 2.25, -2.3], [0.55, 2.6, -2.15], [0.82, 3.45, -1.85]], 10);
links(root, chn, 0.13, STEEL2);
const hang = curvePts([[0.0, 2.25, -2.3], [0.05, 1.85, -2.35], [0.1, 1.5, -2.3]], 3);
links(root, hang, 0.12, STEEL2);
put(root, box(0.42, 0.36, 0.18), COP, [0.1, 1.28, -2.3]); // padlock
put(root, new T.TorusGeometry(0.13, 0.04, 4, 8, Math.PI), STEEL, [0.1, 1.46, -2.3]);
put(root, box(0.06, 0.12, 0.05), DARK, [0.1, 1.24, -2.4]);

// ================= HEAD: low and forward; a headlight eye, two amber eyes, mismatched ears =================
const head = joint('Head', [0, 3.2, -2.0], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.5 });
const HC = [0, 3.05, -2.75], HR = [0.88, 0.78, 0.82];
put(head, blob(HR[0], HR[1], HR[2], 2), HIDE, HC);
put(head, blob(0.6, 0.42, 0.6, 1), HIDE2, [0, 2.85, -3.15]); // muzzle stub inside the trap
put(head, box(1.25, 0.28, 0.55), STEEL2, [0, 3.62, -3.1], [0.3, 0, 0]); // a bumper-bar brow bolted on
[-0.5, 0.5].forEach((x) => bolt(head, [x, 3.72, -3.38], 0.08));
// THE HEADLIGHT: big, off to one side, a chrome rim + a blazing lens
const HL = [0.32, 3.4, -3.48];
put(head, new T.CylinderGeometry(0.42, 0.48, 0.42, 10), STEEL, HL, [Math.PI / 2 - 0.15, 0, 0]);
put(head, new T.TorusGeometry(0.42, 0.07, 4, 12), STEEL, [HL[0], HL[1] - 0.03, HL[2] - 0.22], [-0.15, 0, 0]);
put(head, new T.CylinderGeometry(0.34, 0.34, 0.1, 10), AMB, [HL[0], HL[1] - 0.03, HL[2] - 0.2], [Math.PI / 2 - 0.15, 0, 0]);
put(head, new T.CylinderGeometry(0.18, 0.18, 0.1, 8), HOTW, [HL[0], HL[1] - 0.04, HL[2] - 0.25], [Math.PI / 2 - 0.15, 0, 0]);
put(head, box(0.85, 0.12, 0.3), STEEL2, [HL[0], HL[1] + 0.42, HL[2] - 0.1], [0.3, 0, 0.25]); // a hood over the lamp: it glares
// two small amber eyes (the other side + under the lamp)
const e1 = surf(HC, HR, [-0.55, 0.3, -0.8], 0.02);
styledEye('almond', head, e1.p, [-0.55, 0.2, -0.85], 0.22, 0xffb21a, IRON);
const e2 = surf(HC, HR, [0.75, -0.05, -0.65], 0.02);
styledEye('almond', head, e2.p, [0.75, 0.0, -0.7], 0.15, 0xffb21a, IRON);
// ears: a torn hide ear (N) + a bent steel fin (P)
spike(head, surf(HC, HR, [-0.6, 0.8, 0.2], -0.05).p, [-0.6, 0.8, 0.6], 0.9, 0.26, HIDE3, 4).scale.set(1, 1, 0.45);
put(head, box(0.12, 0.3, 0.2), DARK, surf(HC, HR, [-0.75, 1.1, 0.5], 0.25).p, [0.3, 0, 0.4]); // the tear
const fin = spike(head, surf(HC, HR, [0.6, 0.8, 0.2], -0.05).p, [0.7, 0.9, 0.7], 1.0, 0.3, STEEL, 4); fin.scale.set(1, 1, 0.25);
limb(head, surf(HC, HR, [0.6, 0.8, 0.2], 0.02).p, surf(HC, HR, [0.95, 1.4, 0.75], 0.02).p, 0.04, 0.03, ELEC, 3);
weld(head, [surf(HC, HR, [-0.3, 0.7, -0.4], 0.03).p, surf(HC, HR, [0.0, 0.9, -0.1], 0.03).p, surf(HC, HR, [0.25, 0.85, 0.3], 0.03).p]);
// THE BEAR TRAP, upper jaw: a saw-toothed iron half ring hinged at the sides of the head, springs on both sides
const TRAP = [0, 2.72, -3.1], TR = 0.74;
const arc = (y0, tilt, n) => { const out = []; for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; const z = -Math.sin(a) * TR; out.push([Math.cos(a) * TR, y0 - z * Math.sin(tilt), TRAP[2] + z * Math.cos(tilt)]); } return out; };
const up = arc(TRAP[1] + 0.05, 0.22, 10);
for (let i = 0; i < up.length - 1; i++) limb(head, up[i], up[i + 1], 0.12, 0.12, RUST, 5);
for (let i = 1; i < up.length - 1; i++) spike(head, up[i], [0, -1, 0.15], 0.38, 0.09, STEEL, 3);
put(head, blob(0.55, 0.12, 0.5, 1), MOLT, [0, 2.62, -3.3]); // molten throat between the jaws
put(head, ball(0.2, 1), HOTW, [0, 2.65, -3.0]);
[-1, 1].forEach((sd) => {
  put(head, new T.CylinderGeometry(0.2, 0.2, 0.3, 8), IRON, [sd * TR, TRAP[1], TRAP[2]], [0, 0, Math.PI / 2]); // hinge
  for (let k = 0; k < 3; k++) put(head, new T.TorusGeometry(0.17, 0.045, 4, 8), STEEL2, [sd * (TR + 0.05), TRAP[1] - 0.1, TRAP[2] + 0.3 + k * 0.14], [0, Math.PI / 2, 0]); // spring coils
});
// ---- JAW: the lower half of the trap (snaps)
const jaw = joint('Jaw', TRAP, { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.6 });
const lo = arc(TRAP[1] - 0.1, -0.38, 10);
for (let i = 0; i < lo.length - 1; i++) limb(jaw, lo[i], lo[i + 1], 0.12, 0.12, RUST, 5);
for (let i = 1; i < lo.length - 1; i++) spike(jaw, lo[i], [0, 1, 0.15], 0.36, 0.09, STEEL, 3);
put(jaw, blob(0.5, 0.18, 0.5, 1), HIDE2, [0, 2.4, -3.0], [-0.3, 0, 0]); // the beast's own lower lip inside
put(jaw, box(0.5, 0.06, 0.5), MOLT, [0, 2.55, -3.15], [-0.35, 0, 0]);
put(jaw, box(0.12, 0.35, 0.12), BLK, [0, 2.15, -3.6]); // the trap's trigger plate
put(jaw, blob(0.12, 0.25, 0.1, 1), AMB, [0, 1.85, -3.62]); // oil drool
put(jaw, ball(0.09, 1), MOLT, [0, 1.58, -3.62]);

// (the whole head sits further forward + lower than drawn, so it juts out from the shoulders like a hyena's)
const HDZ = -0.55, HDY = -0.2;
['Head', 'Jaw'].forEach((nm) => { const pt = parts.find((q) => q.name === nm); pt.g.position.y += HDY; pt.g.position.z += HDZ; pt.g.userData.joint[1] += HDY; pt.g.userData.joint[2] += HDZ; });
limb(root, [0, 3.2, -1.9], [0, 3.0, -2.35], 0.72, 0.62, HIDE2, 8); // a longer neck to meet it

// ================= LEGS: massive front legs, smaller back legs, rebar claws =================
const paw = (L, x, z) => {
  put(L, blob(0.55, 0.3, 0.6, 1), HIDE2, [x, 0.3, z]);
  [-1, 0, 1].forEach((c) => {
    put(L, blob(0.18, 0.18, 0.22, 1), HIDE, [x + c * 0.3, 0.2, z - 0.5]);
    limb(L, [x + c * 0.3, 0.22, z - 0.6], [x + c * 0.36, 0.06, z - 0.95], 0.08, 0.05, RUST, 4);
  });
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.15, 3.2, -1.0], { type: 'leg', phase: sd });
  put(F, blob(0.78, 1.0, 0.85, 1), HIDE, [sd * 1.2, 2.85, -0.95]);
  limb(F, [sd * 1.25, 2.4, -0.9], [sd * 1.38, 1.4, -0.95], 0.62, 0.5, HIDE3, 7);
  put(F, ball(0.5, 1), HIDE, [sd * 1.38, 1.4, -0.95]);
  limb(F, [sd * 1.38, 1.4, -0.95], [sd * 1.3, 0.35, -1.3], 0.5, 0.42, HIDE2, 7);
  put(F, new T.CylinderGeometry(0.55, 0.58, 0.55, 7), PAT, [sd * 1.34, 0.95, -1.12], [0.3, 0, 0]); // copper greave
  put(F, new T.TorusGeometry(0.57, 0.06, 4, 10), HAZ, [sd * 1.34, 1.2, -1.05], [Math.PI / 2 + 0.3, 0, 0]);
  limb(F, [sd * 1.85, 1.15, -1.0], [sd * 1.8, 0.7, -1.25], 0.05, 0.05, AMB, 4); // weld on the greave
  paw(F, sd * 1.3, -1.4);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.85, 2.3, 1.45], { type: 'leg', phase: -sd });
  put(B, blob(0.6, 0.8, 0.72, 1), HIDE, [sd * 0.9, 2.0, 1.5]);
  limb(B, [sd * 0.95, 1.6, 1.3], [sd * 1.0, 1.0, 1.85], 0.44, 0.32, HIDE3, 7);
  put(B, ball(0.32, 1), HIDE, [sd * 1.0, 1.0, 1.85]);
  limb(B, [sd * 1.0, 1.0, 1.85], [sd * 0.98, 0.35, 1.55], 0.32, 0.3, HIDE2, 7);
  hazard(B, surf([sd * 0.9, 2.0, 1.5], [0.6, 0.8, 0.72], [sd, 0.1, 0.1], 0.02), 0.6, 0.55, sd * 0.4);
  paw(B, sd * 0.98, 1.45);
});

// ================= TAIL: a chain ending in a spiked wrecking ball =================
const tail = joint('Tail', [0, 2.45, 2.2], { type: 'move', axis: [0, 1, 0], amp: 0.25, speed: 1.3 });
limb(tail, [0, 2.45, 2.0], [0, 2.4, 2.5], 0.3, 0.2, HIDE2, 6); // a stump of tail
put(tail, new T.CylinderGeometry(0.24, 0.24, 0.25, 8), IRON, [0, 2.4, 2.55], [Math.PI / 2, 0, 0]); // shackle
const tp = curvePts([[0, 2.4, 2.65], [0, 2.3, 3.2], [0, 1.85, 3.75], [0, 1.4, 4.15]], 7);
links(tail, tp, 0.14, STEEL2);
const WB = [0, 0.85, 4.45];
put(tail, ball(0.62, 1), IRON, WB);
put(tail, new T.TorusGeometry(0.64, 0.07, 4, 12), HAZ, WB, [0.3, 0, 0]);
put(tail, new T.CylinderGeometry(0.16, 0.2, 0.3, 6), STEEL2, [WB[0], WB[1] + 0.68, WB[2] - 0.12]);
sphereDirs(10).forEach((d, i) => { if (d[1] > 0.8) return; spike(tail, [WB[0] + d[0] * 0.55, WB[1] + d[1] * 0.55, WB[2] + d[2] * 0.55], d, 0.42, 0.12, i % 2 ? STEEL : RUST, 4); });
weld(tail, [[WB[0] - 0.6, WB[1] + 0.1, WB[2] - 0.1], [WB[0] - 0.45, WB[1] + 0.35, WB[2] - 0.35], [WB[0] - 0.2, WB[1] + 0.25, WB[2] - 0.58]]);

// ================= SCRAP STORM: junk whirling round the magnet (spins) =================
const storm = joint('Storm', MG, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.6 });
const SP = (a, R, dy) => [MG[0] + Math.cos(a) * R, MG[1] + dy, MG[2] + Math.sin(a) * R];
// a gear
let p = SP(0.3, 2.0, 0.55);
put(storm, new T.CylinderGeometry(0.38, 0.38, 0.14, 10), COP, p, [Math.PI / 2, 0.3, 0]);
for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; put(storm, box(0.14, 0.14, 0.14), COP, [p[0] + Math.cos(a) * 0.43 * Math.cos(0.3), p[1] + Math.sin(a) * 0.43, p[2] - Math.cos(a) * 0.43 * Math.sin(0.3)]); }
put(storm, ball(0.1, 0), ELEC, [p[0], p[1], p[2]]);
// a hubcap
p = SP(1.55, 2.15, 0.2);
put(storm, new T.CylinderGeometry(0.42, 0.42, 0.08, 10), STEEL, p, [0.9, 0, 0.5]);
put(storm, new T.CylinderGeometry(0.15, 0.15, 0.12, 8), STEEL2, p, [0.9, 0, 0.5]);
// a wrench
p = SP(2.65, 2.0, 0.65);
put(storm, box(0.95, 0.12, 0.08), STEEL2, p, [0, 0.4, 0.6]);
put(storm, new T.TorusGeometry(0.16, 0.06, 4, 6, Math.PI * 1.5), STEEL2, [p[0] + 0.4, p[1] + 0.3, p[2] - 0.15], [0, 0.4, 0.6]);
// a big bolt + nuts
p = SP(3.75, 2.1, 0.35);
limb(storm, p, [p[0] + 0.15, p[1] + 0.6, p[2]], 0.08, 0.08, STEEL, 6);
put(storm, new T.CylinderGeometry(0.17, 0.17, 0.12, 6), STEEL2, [p[0] + 0.16, p[1] + 0.64, p[2]]);
p = SP(4.75, 2.05, 0.8);
put(storm, new T.TorusGeometry(0.17, 0.08, 4, 6), STEEL, p, [0.5, 0.3, 0]);
p = SP(5.6, 1.95, 0.15);
put(storm, box(0.5, 0.5, 0.08), HAZ, p, [0.4, 0.8, 0.3]); // a scrap of hazard sign
put(storm, box(0.14, 0.52, 0.09), BLK, p, [0.4, 0.8, 0.3 + 0.6]);
// crackle arcs between the scrap and the magnet
for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 1.0; const q = SP(a, 1.5, 0.4); limb(storm, [MG[0] + Math.cos(a) * 1.0, MG[1], MG[2] + Math.sin(a) * 1.0], q, 0.035, 0.02, ELEC2, 3); }

// ================= VFX =================
fx('body', TES[0], 'lightning', { color: 0x3ae0ff, color2: 0xffffff, rate: 12, light: 6 });
fx('body', TES[1], 'lightning', { color: 0x3ae0ff, color2: 0xffffff, rate: 12 });
fx('body', MG, 'sparks', { color: 0xbff8ff, color2: 0x3ae0ff, rate: 10, light: 5 });
fx('Head', [HL[0], HL[1] + HDY, HL[2] - 0.4 + HDZ], 'sparks', { color: 0xffb21a, color2: 0xfff2b0, rate: 4, speed: [0.5, 1], light: 8 });
fx('Jaw', [0, 1.5 + HDY, -3.62 + HDZ], 'drip', { color: 0xffb21a, color2: 0x5a3a10, rate: 5 });
fx('body', [0, 3.2, 0.3], 'smoke', { color: 0x3c3a32, color2: 0x141412, rate: 4, size: [0.4, 1.4] });

// ================= ITS OWN TRICKS =================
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
