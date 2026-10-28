// META {"name":"Jade Kong","rarity":"Eternal","egg":"Jungle","anim":"Bear","accent":"#3dffa8","bg":"#08140e","cam":[12,8,-18],"look":[0,4.2,0]}
// ==== MODEL START
// JADE KONG v3 (Eternal) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: the ancient ape-god of the lost jungle temple. A
// colossal knuckle-walking block ape of near-black fur (a great chest, a hump, low hips), half turned to carved
// JADE: a jade war-mask brow, jade breastplate slabs and stepped temple-stone pauldrons engraved with glowing glyph
// bars and edged in old gold. Its head hangs low and forward between hulking shoulders, jaws open on huge slope fangs
// and a jade-fire throat; small ember eyes sunk under the heavy brow, a third jade eye in its forehead and a gold
// temple crown of jade crystal spires. A ridge of glowing jade crystals grows out of its spine, ancient vines with
// glowing blossoms drape it, its giant forearms wear jade bracers with snapped shackle chains, and a ring of
// floating glyph tablets circles it like a shrine.
const FUR = S(0x1b221d), FUR2 = S(0x111612), FUR3 = S(0x28322b), SKIN = S(0x2b2a26), SKIN2 = S(0x1c1b18);
const JADE = S(0x1f7a55), JADE2 = S(0x155c40), JADE3 = S(0x2e9a6c), GOLD = S(0xb8862a), GOLD2 = S(0x8a5f18);
const FANG = S(0xe2dcc4), CLAW = S(0x14120f), DARK = P(0x050806), VINE = S(0x2c3a1c);
const GJ = G(0x3dffa8), GJ2 = G(0xc8ffe6), GGOLD = G(0xffd34a);
const along = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
const nrm = (d) => { const v = V(d[0], d[1], d[2]).normalize(); return [v.x, v.y, v.z]; };
const aim = (m, d, upv) => {
  const D = V(d[0], d[1], d[2]).normalize(), U = V(...(upv || [0, 1, 0])).normalize();
  const x = new T.Vector3().crossVectors(U, D).normalize(), y = new T.Vector3().crossVectors(D, x).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, D));
  return m;
};
const upOf = (d) => (Math.abs(nrm(d)[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
const spk = (parent, base, dir, len, w, mat) => { const g = slope(w, w, len); g.rotateY(Math.PI); return aim(put(parent, g, mat, along(base, nrm(dir), len / 2)), dir, upOf(dir)); };
const bar = (parent, a, b, w, mat, h) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  return aim(put(parent, box(w, h ?? w, L + Math.min(w, h ?? w) * 0.4), mat, along(a, d, 0.5)), d, upOf(d));
};
const glyph = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) bar(parent, pts[i], pts[i + 1], r || 0.1, GJ); };
// a jade crystal spire: a block prism, a slope point and a glowing core - the core now shows as a glowing segment
// BETWEEN the prism and the point, a little narrower (was a glow rod stuck through the middle of both)
const spire = (parent, at, dir, len, w, mat) => {
  const d = nrm(dir);
  aim(put(parent, box(w, w, len * 0.46), mat || JADE3, along(at, d, len * 0.23)), d, upOf(d));
  spk(parent, along(at, d, len * 0.6), d, len * 0.4, w * 0.95, mat || JADE3);
  aim(put(parent, box(w * 0.84, w * 0.84, len * 0.18), GJ, along(at, d, len * 0.52)), d, upOf(d));
};
const tuft = (parent, at, dir, len, mat) => [[0, 0], [0.35, 0.15], [-0.35, 0.1]].forEach(([a, b]) => spk(parent, at, [dir[0] + a, dir[1] + b, dir[2] + a * 0.3], len * (1 - Math.abs(a)), 0.3, mat || FUR3));
// a gold-framed jade medal with a glowing diamond rune, on a face pointing -Z
const medal = (parent, at, r) => {
  put(parent, box(r * 2.3, r * 2.3, 0.14), GOLD, at, [0, 0, Math.PI / 4]);
  put(parent, box(r * 1.9, r * 1.9, 0.18), JADE2, along(at, [0, 0, -1], 0.03), [0, 0, Math.PI / 4]);
  put(parent, box(r * 1.0, r * 1.0, 0.2), GJ, along(at, [0, 0, -1], 0.05), [0, 0, Math.PI / 4]);
  put(parent, box(r * 0.62, r * 0.62, 0.22), JADE2, along(at, [0, 0, -1], 0.07));
  put(parent, box(r * 0.3, r * 0.3, 0.24), GJ2, along(at, [0, 0, -1], 0.09), [0, 0, Math.PI / 4]);
};
// ================= BODY: hunched knuckle-walker, chest high + forward, hips low + back =================
put(root, box(3.0, 2.4, 2.2), FUR, [0, 3.85, 1.55]); // hips
put(root, box(2.7, 2.2, 1.6), FUR2, [0, 4.05, 0.35]); // belly
put(root, box(4.2, 3.4, 3.0), FUR, [0, 5.15, -0.6]); // great chest
put(root, box(3.4, 1.2, 2.4), FUR3, [0, 7.0, 0.0]); // traps / hump
put(root, box(2.4, 2.0, 1.2), FUR3, [0, 5.95, -2.3]); // thick neck under the hump
// jade breastplate: two slabs meeting at a ridge, gold trim, glowing glyph seams
[-1, 1].forEach((sd) => {
  put(root, box(1.75, 1.6, 0.36), JADE, [sd * 0.9, 5.3, -2.22], [0.15, sd * 0.3, 0]);
  put(root, box(1.8, 0.16, 0.42), GOLD, [sd * 0.9, 4.5, -2.15], [0.15, sd * 0.3, 0]);
  put(root, box(1.8, 0.16, 0.42), GOLD, [sd * 0.9, 6.1, -2.37], [0.15, sd * 0.3, 0]);
  glyph(root, [[sd * 0.45, 5.75, -2.48], [sd * 0.85, 5.6, -2.42], [sd * 0.9, 5.15, -2.34], [sd * 1.35, 5.0, -2.12]], 0.1);
  for (let k = 0; k < 3; k++) put(root, box(0.75, 0.42, 0.26), k % 2 ? JADE2 : JADE, [sd * 0.45, 3.95 - k * 0.48, -1.95 + k * 0.4]); // abdominal stone plates
});
for (let k = 0; k < 3; k++) put(root, box(0.1, 0.4, 0.12), GJ, [0, 3.95 - k * 0.48, -2.05 + k * 0.4]);
medal(root, [0, 5.3, -2.5], 0.42); // the heart rune between the slabs
for (let k = -4; k <= 4; k++) { // heavy gold-and-jade bead collar hanging over the chest
  const a = k * 0.32, p = [Math.sin(a) * 1.75, 6.35 - Math.cos(a * 0.9) * 0.45 + Math.abs(k) * 0.05, -2.45 + (1 - Math.cos(a)) * 0.9];
  put(root, box(0.38, 0.38, 0.38), k % 2 ? GOLD : JADE3, p, k % 2 ? [0, 0, 0] : [Math.PI / 4, 0, Math.PI / 4]);
}
// TEMPLE-STONE PAULDRONS: stepped jade blocks, gold rims, spires and glyphs
[-1, 1].forEach((sd) => {
  put(root, box(1.7, 0.55, 1.9), JADE, [sd * 2.3, 6.95, -0.6], [0, 0, -sd * 0.25]);
  put(root, box(1.35, 0.45, 1.5), JADE2, [sd * 2.2, 7.38, -0.6], [0, 0, -sd * 0.25]);
  put(root, box(1.78, 0.14, 1.98), GOLD, [sd * 2.38, 6.66, -0.6], [0, 0, -sd * 0.25]);
  glyph(root, [[sd * 2.75, 6.85, -1.57], [sd * 2.35, 6.95, -1.57], [sd * 1.95, 7.08, -1.57]], 0.09);
  put(root, box(0.26, 0.26, 0.1), GJ, [sd * 2.35, 6.95, -1.6], [0, 0, Math.PI / 4]);
  spire(root, [sd * 2.3, 7.5, -1.0], [sd * 0.45, 1, -0.05], 1.3, 0.4);
  spire(root, [sd * 2.55, 7.35, -0.1], [sd * 0.6, 1, 0.3], 1.05, 0.34);
  spire(root, [sd * 1.75, 7.55, -0.5], [sd * 0.2, 1, 0.1], 0.9, 0.3);
  tuft(root, [sd * 2.05, 4.3, 0.6], [sd, -0.6, 0.5], 0.85, FUR);
  tuft(root, [sd * 1.5, 3.3, 2.3], [sd * 0.6, -0.5, 0.8], 0.75, FUR);
});
// shaggy fur: rows of short dark slope spikes over the back + flanks
for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) {
  if (Math.abs(k) < 1) continue;
  const a = k * 0.42, z = -0.1 + r * 0.75, y = 7.0 - r * 0.6 - Math.abs(k) * 0.15;
  spk(root, [Math.sin(a) * (1.6 - r * 0.05), y + Math.cos(a) * 0.3, z], [Math.sin(a) * 0.8, 0.5, 0.8], 0.8, 0.34, (k + r) % 2 ? FUR2 : FUR3);
}
// ancient jungle vines draped over it, leaf slabs + glowing jade blossoms
[-1, 1].forEach((sd) => {
  const vp = [[sd * 1.3, 7.6, -0.9], [sd * 2.05, 7.2, 0.25], [sd * 2.15, 6.0, 0.95], [sd * 1.6, 4.9, 1.7], [sd * 1.6, 4.1, 2.5]];
  for (let i = 0; i < vp.length - 1; i++) {
    bar(root, vp[i], vp[i + 1], 0.16, VINE);
    put(root, box(0.1, 0.5, 0.28), JADE2, [vp[i][0] + sd * 0.15, vp[i][1] - 0.1, vp[i][2] + 0.2], [0.3, 0, sd * 0.4]);
  }
  [1, 3].forEach((i) => put(root, box(0.3, 0.3, 0.3), GJ, [vp[i][0] + sd * 0.15, vp[i][1], vp[i][2]], [Math.PI / 4, 0, Math.PI / 4]));
});
// THE SPINE: a ridge of glowing jade crystals bursting from its back
[[-0.2, 7.55, 1.35, 0.5], [0.5, 7.5, 1.6, 0.52], [1.2, 6.95, 1.35, 0.46], [1.9, 5.1, 1.05, 0.4], [2.5, 4.9, 0.85, 0.34]].forEach(([z, y, l, w], i) => {
  spire(root, [0, y - 0.15, z], [0, 1, 0.35 + i * 0.12], l, w);
  [-1, 1].forEach((sd) => spire(root, [sd * 0.55, y - 0.3, z + 0.1], [sd * 0.55, 1, 0.45 + i * 0.1], l * 0.55, w * 0.6, JADE));
});
// ================= HEAD: slung low + forward, jade war-mask, jaws open =================
const HC = [0, 5.9, -3.3];
const head = joint('Head', [0, 6.0, -2.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
put(head, box(2.3, 2.0, 2.0), FUR, [0, 6.15, -3.05]); // cranium
put(head, slope(0.44, 0.7, 1.5), FUR2, [0, 7.4, -2.8], [0, Math.PI, 0]); // sagittal crest (0.44: its sides fought the crown spire's)
put(head, box(1.9, 1.3, 0.45), SKIN, [0, 5.82, -4.1]); // face (its underside was flush with the cranium's)
// the jade war-mask: a heavy brow bar + cheek guards, gold edges
put(head, box(2.45, 0.45, 0.7), JADE, [0, 6.5, -4.2], [0.15, 0, 0]);
put(head, box(2.5, 0.12, 0.74), GOLD, [0, 6.76, -4.17], [0.15, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, box(0.5, 1.05, 0.7), JADE2, [sd * 1.05, 5.75, -3.95], [0, sd * 0.3, 0]);
  put(head, box(0.1, 0.75, 0.1), GJ, [sd * 1.12, 5.75, -4.32], [0, sd * 0.3, 0]);
  // deep eyes: a sunken socket under the brow, a small burning jade ember, a white-hot core
  put(head, box(0.6, 0.34, 0.08), DARK, [sd * 0.48, 6.18, -4.36], [0, 0, sd * 0.22]);
  put(head, box(0.3, 0.16, 0.06), GJ, [sd * 0.48, 6.17, -4.41]);
  put(head, box(0.1, 0.08, 0.04), GJ2, [sd * 0.42, 6.17, -4.44]);
  put(head, box(0.3, 0.5, 0.3), FUR2, [sd * 1.25, 6.1, -3.0]); // small ears
});
put(head, box(0.32, 0.32, 0.12), GJ, [0, 6.55, -4.6], [0, 0, Math.PI / 4]); // third eye in the brow
put(head, box(0.15, 0.15, 0.12), GJ2, [0, 6.55, -4.66], [0, 0, Math.PI / 4]);
put(head, box(1.7, 0.75, 0.9), SKIN, [0, 5.55, -4.55]); // muzzle
put(head, box(1.3, 0.2, 0.6), SKIN2, [0, 5.95, -4.6]);
[-1, 1].forEach((sd) => put(head, box(0.28, 0.16, 0.08), DARK, [sd * 0.26, 5.75, -5.02]));
// the open jaw (dropped), glowing jade throat, huge fangs
const JY = HC[1] - 0.55, JZ = HC[2] - 0.3;
put(head, box(1.5, 0.4, 1.4), SKIN2, [0, JY - 0.35, JZ - 0.7], [-0.42, 0, 0]);
put(head, box(1.15, 0.1, 1.05), GJ, [0, JY - 0.13, JZ - 0.65], [-0.42, 0, 0]);
put(head, box(1.1, 0.7, 0.6), GJ, [0, JY + 0.02, JZ - 0.25]);
put(head, box(0.5, 0.36, 0.3), GJ2, [0, JY + 0.02, JZ - 0.5]);
put(head, box(1.35, 0.16, 0.18), GOLD, [0, JY - 0.72, JZ - 1.25], [-0.42, 0, 0]); // gold chin band
[-1, 1].forEach((sd) => {
  spk(head, [sd * 0.55, JY + 0.3, HC[2] - 1.5], [sd * 0.05, -1, -0.1], 0.9, 0.26, FANG); // upper canines
  spk(head, [sd * 0.22, JY + 0.3, HC[2] - 1.62], [0, -1, -0.1], 0.36, 0.14, FANG);
  spk(head, [sd * 0.55, JY - 0.62, JZ - 1.2], [sd * 0.05, 1, -0.35], 0.62, 0.22, FANG); // lower tusks
  spk(head, [sd * 0.25, JY - 0.55, JZ - 1.28], [0, 1, -0.3], 0.3, 0.12, FANG);
});
// GOLD TEMPLE CROWN: a band with studs, five jade spires + a sun medal
put(head, box(2.46, 0.34, 2.1), GOLD, [0, 7.0, -3.05]); // (2.46: its sides were flush with the neck's)
for (let k = 0; k < 5; k++) put(head, box(0.16, 0.16, 0.08), k % 2 ? GJ : GOLD2, [-0.9 + k * 0.45, 7.0, -4.13]);
[[0, 1.7, 0.5], [0.55, 1.25, 0.4], [-0.55, 1.25, 0.4], [1.0, 0.9, 0.32], [-1.0, 0.9, 0.32]].forEach(([x, l, w]) => spire(head, [x * 0.9, 7.12, -3.4 + Math.abs(x) * 0.3], [x * 0.55, 1, 0.25], l, w));
medal(head, [0, 7.05, -4.2], 0.24);
// ================= FRONT LIMBS: colossal knuckle-walking arms in jade bracers, snapped shackles =================
[-1, 1].forEach((sd) => {
  const SH = [sd * 2.5, 6.6, -0.8], EL = [sd * 2.95, 3.65, -1.25], WR = [sd * 2.85, 1.35, -1.95];
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', SH, { type: 'leg', phase: sd });
  put(L, box(1.3, 1.5, 1.6), FUR, [sd * 2.5, 5.85, -0.8]); // deltoid (outer face 3.15, chest 2.1)
  bar(L, [sd * 2.6, 5.4, -0.9], EL, 1.4, FUR);
  put(L, box(1.3, 1.3, 1.3), FUR3, EL);
  tuft(L, [EL[0] + sd * 0.3, EL[1], EL[2] + 0.55], [sd * 0.4, -0.2, 1], 0.9);
  // gorilla forearm (thick): two blocks running into the bracer from above + below (was one rod straight through it)
  const FA = (y) => along(EL, [WR[0] - EL[0], WR[1] - EL[1], WR[2] - EL[2]], (EL[1] - y) / (EL[1] - WR[1]));
  bar(L, EL, FA(2.55), 1.4, FUR);
  bar(L, FA(1.95), WR, 1.4, FUR);
  // jade bracer, gold bands (tilted WITH the bracer now - they were tilted the other way, cutting across it), glyphs
  bar(L, [sd * 2.9, 2.85, -1.5], [sd * 2.86, 1.65, -1.88], 1.6, JADE);
  [[2.75, -1.53], [1.75, -1.85]].forEach(([y, z]) => put(L, box(1.72, 0.16, 1.72), GOLD, [sd * 2.89, y, z], [0.31, 0, 0]));
  glyph(L, [[sd * 2.88, 2.6, -2.43], [sd * 2.88, 2.25, -2.52], [sd * 2.88, 1.95, -2.62]], 0.1); // (stops short of the gold bands)
  put(L, box(0.1, 0.3, 0.3), GJ, [sd * 3.72, 2.25, -1.68], [Math.PI / 4, 0, 0]);
  // a snapped shackle chain: three gold links dangling
  [[3.75, 1.95, -1.3], [3.85, 1.5, -1.15], [3.88, 1.05, -1.05]].forEach((p, k) => {
    put(L, box(0.1, 0.42, 0.34), GOLD2, [sd * p[0], p[1], p[2]], [0, k % 2 ? Math.PI / 2 : 0, 0]);
  });
  // the fist: knuckles on the ground, black nails, a glowing knuckle wrap
  const F = [sd * 2.85, 0.68, -2.05];
  put(L, box(1.6, 1.3, 1.7), SKIN, F);
  for (let k = 0; k < 4; k++) {
    const x = F[0] + sd * (-0.48 + k * 0.32), z = F[2] - 0.92;
    put(L, box(0.3, 0.5, 0.3), SKIN2, [x, 0.3, z]);
    spk(L, [x, 0.25, z - 0.12], [0, -0.25, -1], 0.3, 0.16, CLAW);
  }
  put(L, box(0.35, 0.35, 0.45), SKIN2, [F[0] - sd * 0.85, 0.45, F[2] - 0.2]); // thumb
  put(L, box(1.65, 0.12, 0.14), GJ, [F[0], 1.0, F[2] - 0.86]);
});
// ================= BACK LEGS: short, thick, flat-footed, haunches proud of the hips =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.6, 3.9, 1.65], { type: 'leg', phase: -sd });
  put(L, box(1.5, 1.9, 1.8), FUR, [sd * 1.6, 2.95, 1.65]); // haunch (outer face 2.35, hips 1.5)
  bar(L, [sd * 1.6, 2.2, 1.5], [sd * 1.65, 1.25, 1.25], 1.15, FUR);
  bar(L, [sd * 1.65, 1.25, 1.25], [sd * 1.65, 0.45, 1.6], 0.95, FUR2);
  put(L, box(0.8, 0.5, 0.4), JADE2, [sd * 1.65, 1.3, 0.65], [0.3, 0, 0]); // jade knee guard
  put(L, box(0.82, 0.1, 0.1), GJ, [sd * 1.65, 1.3, 0.43], [0.3, 0, 0]);
  put(L, box(1.05, 0.45, 1.5), SKIN, [sd * 1.65, 0.225, 1.4]); // foot
  for (let k = -1; k <= 1; k++) spk(L, [sd * 1.65 + k * 0.32, 0.2, 0.65], [0, -0.3, -1], 0.32, 0.16, CLAW);
  tuft(L, [sd * 2.4, 2.6, 1.9], [sd, -0.3, 0.6], 0.6);
});
// ================= THE SHRINE RING: floating glyph tablets circling it =================
const OC = [0, 6.2, -0.8]; // (centred further forward: at 0.2 the ring swept straight through the head's face)
const orb = joint('Shrine', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
let TAB = null;
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 18, R = 4.6, ry = Math.PI / 2 - a; // (turned a little: no tablet parked in front of the face)
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.45 : -0.2), OC[2] + Math.sin(a) * R];
  if (k === 1) TAB = p;
  const out = [Math.cos(a), 0, Math.sin(a)], rt = [Math.sin(a), 0, -Math.cos(a)];
  const at = (x, y, o) => [p[0] + rt[0] * x + out[0] * o, p[1] + y, p[2] + rt[2] * x + out[2] * o];
  put(orb, box(0.95, 1.35, 0.24), JADE, p, [0, ry, 0]);
  put(orb, box(1.05, 0.12, 0.3), GOLD, at(0, 0.72, 0), [0, ry, 0]);
  put(orb, box(1.05, 0.12, 0.3), GOLD, at(0, -0.72, 0), [0, ry, 0]);
  // an ape-face glyph: a staring diamond eye over a zig-zag fang mouth (both faces)
  [-1, 1].forEach((f) => {
    put(orb, box(0.42, 0.42, 0.06), GJ, at(0, 0.22, f * 0.13), [0, ry, Math.PI / 4]);
    put(orb, box(0.2, 0.2, 0.06), JADE2, at(0, 0.22, f * 0.16), [0, ry, Math.PI / 4]);
    [-0.24, -0.08, 0.08, 0.24].forEach((x, i) => put(orb, box(0.1, 0.24, 0.06), GJ, at(x, -0.32, f * 0.13), [0, ry, i % 2 ? 0.6 : -0.6]));
  });
  spk(orb, at(0, 0.78, 0), [0, 1, 0], 0.45, 0.24, GOLD2);
}
// ================= VFX (6) =================
const MOUTH = [0, JY - 0.1, JZ - 1.0];
fx('Head', MOUTH, 'flame', { color: 0x3dffa8, color2: 0xe6fff4, rate: 14, size: [0.45, 0.05], speed: [0.8, 1.6], spread: 20, accel: [0, 1.2, -0.4], light: 6 });
fx('body', [0, 6.4, 1.2], 'souls', { color: 0x3dffa8, color2: 0x0f6a44, rate: 10, size: [0.38, 0], spread: 40, light: 6 });
fx('body', [0, 5.0, 0.2], 'aura', { onPart: true, color: 0x2aff9a, color2: 0x04200f, rate: 4, size: [1.5, 2.4] });
fx('LegFN', [-2.85, 0.2, -2.3], 'smoke', { color: 0x4a5a46, color2: 0x1e241c, rate: 4, size: [0.5, 1.6] });
fx('LegFP', [2.85, 0.2, -2.3], 'smoke', { color: 0x4a5a46, color2: 0x1e241c, rate: 4, size: [0.5, 1.6] });
fx('Shrine', TAB, 'glitter', { color: 0xffd34a, color2: 0x3dffa8, rate: 10, spread: 180, light: 4 });
// ---- ITS OWN TRICKS
act('Chest Pound', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.42, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'body', k: 'lift', a: 0.9, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.9, c: 'wave', f: 3, t0: 0.3, t1: 2.4 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.9, c: 'wave', f: 3, t0: 0.3, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [0, 0, 1], a: 0.4, c: 'hold', t0: 0.2, t1: 2.5 },
  { p: 'LegFP', k: 'rot', ax: [0, 0, 1], a: -0.4, c: 'hold', t0: 0.2, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.5 },
]);
act('Jungle Quake', 2.2, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 1.4, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.6, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.14, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.0, t1: 2.1 },
  { p: 'Shrine', k: 'lift', a: 1.0, c: 'bump', t0: 0.9, t1: 2.2 },
]);
act('Ancient Roar', 2.6, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 2.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.1, t1: 2.5 },
  { p: 'Head', k: 'rot', ax: [0, 1, 0], a: 0.1, c: 'wave', f: 9, t0: 0.4, t1: 2.3 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.03, c: 'wave', f: 11, t0: 0.4, t1: 2.3 },
  { p: 'Shrine', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Titan Leap', 2.4, [
  { p: 'body', k: 'lift', a: 3.2, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0.1, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.3, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: -0.7, c: 'bump', t0: 0.15, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.6, t1: 2.3 },
  { p: 'Shrine', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.4 },
]);
// ==== MODEL END
