// META {"name":"Sprinkle Unicorn","rarity":"Secret","egg":"Candy","anim":"Unicorn","accent":"#ff3ac8","bg":"#14060f","cam":[0,5.6,25],"look":[0,4.4,-0.3]}
// ==== MODEL START
// SPRINKLE UNICORN (SECRET): a candy NIGHTMARE WARHORSE. A hulking black-cherry destrier with a massive arched
// neck, a barrel chest and pillar legs ending in shaggy feathered hooves of spun black sugar. It wears broken
// BARDING of cracked cherry hard-candy, bristling with sugar-glass spikes and bleeding hot-pink and acid-mint
// syrup through every split; glowing sprinkles glint in the cracks. Its long armoured face glares with burning
// pink slit eyes under candy brow plates, mint syrup steams from its nostrils, and a huge jaw gapes on
// sugar-glass fangs round a glowing syrup throat. The horn is a twisted CANDY-CANE DRILL, flanked by two hooked
// licorice horns; a ridge of rock-candy shards runs down its mane; the tail is a licorice whip ending in a
// spiked jawbreaker, and three serrated LOLLIPOP SAWS circle it.
const HIDE = S(0x1c0812), HIDE2 = S(0x0e0408), HIDE3 = S(0x2c0c1c), SHELL = S(0x6e0a30), SHELL2 = S(0x44061e), SHELL3 = S(0x8c1040);
const MINTS = S(0x0a4a40), LIC = S(0x0c0a0c), LICR = S(0x5a0816), GLASS = S(0x7ac8d8), CANE = S(0xe8ccd8), FLOSS = S(0x241020);
const DARK = P(0x050104);
const PINK = G(0xff2ab8), PINK2 = G(0xff9ae0), MNT = G(0x3affb0), MNT2 = G(0xb8ffe4), SOUR = G(0xffe23a), BLU = G(0x3ad8ff), RED = G(0xff2a4a);
// ---- local helpers
const surf = (c, r, d, o) => {
  const u = V(d[0], d[1], d[2]).normalize();
  const k = 1 / Math.sqrt((u.x / r[0]) ** 2 + (u.y / r[1]) ** 2 + (u.z / r[2]) ** 2);
  const n = V(u.x / (r[0] * r[0]), u.y / (r[1] * r[1]), u.z / (r[2] * r[2])).normalize();
  const oo = o || 0;
  return { p: [c[0] + u.x * k + n.x * oo, c[1] + u.y * k + n.y * oo, c[2] + u.z * k + n.z * oo], n: [n.x, n.y, n.z] };
};
// a glowing syrup crack over an ellipsoid through directions (pink, white-hot, acid mint)
const crack = (parent, c, r, ds, w, mint) => {
  const pts = ds.map((d) => surf(c, r, d, 0.03).p);
  for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], w || 0.06, w || 0.06, mint ? (i % 2 ? MNT2 : MNT) : (i % 2 ? PINK2 : PINK), 4);
};
// a few glowing sprinkles (accents only, sitting in the cracks)
const SPR = [PINK, MNT, SOUR, BLU];
const sprinkle = (parent, s, i) => {
  const m = put(parent, box(0.08, 0.08, 0.28), SPR[i % 4], s.p);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), V(...s.n));
  m.rotateY(i * 1.7);
};
// a sugar-glass / rock-candy shard: faceted prism + point, optional glowing core
const rock = (parent, p, dir, len, rad, mat, core) => {
  const d = V(dir[0], dir[1], dir[2]).normalize();
  const end = [p[0] + d.x * len * 0.55, p[1] + d.y * len * 0.55, p[2] + d.z * len * 0.55];
  limb(parent, p, end, rad, rad * 0.85, mat, 4);
  spike(parent, end, dir, len * 0.45, rad * 0.85, mat, 4);
  if (core) spike(parent, [p[0] + d.x * len * 0.2, p[1] + d.y * len * 0.2, p[2] + d.z * len * 0.2], dir, len * 0.75, rad * 0.4, core, 4);
};
// a broken barding plate on an ellipsoid: a chunky cracked candy slab with a spike and a syrup seam
const plate = (parent, c, r, d, w, h, spikeLen, i) => {
  const s = surf(c, r, d, 0.0);
  const g = new T.Group(); const q = loc(parent, s.p); g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...s.n)); g.rotateZ(i * 0.7); parent.add(g);
  const sl = new T.Mesh(blob(w, h, 0.2, 0), i % 2 ? SHELL : SHELL3); g.add(sl);
  const seam = new T.Mesh(box(w * 1.4, 0.07, 0.1), i % 3 === 0 ? MNT : PINK); seam.position.z = 0.14; seam.rotation.z = 0.5; g.add(seam);
  if (spikeLen) rock(parent, [s.p[0] + s.n[0] * 0.1, s.p[1] + s.n[1] * 0.1, s.p[2] + s.n[2] * 0.1], [s.n[0], s.n[1] + 0.25, s.n[2] + 0.3], spikeLen, 0.15, GLASS, i % 2 ? PINK : MNT);
};

// ================= BODY: a warhorse's barrel - huge chest, deep girth, heavy rump =================
const BC = [0, 3.75, 0.3], BR = [1.45, 1.35, 1.95];
const CH = [0, 4.15, -1.15], CHR = [1.45, 1.55, 1.2];
const RP = [0, 3.95, 1.75], RPR = [1.38, 1.3, 1.1];
put(root, blob(BR[0], BR[1], BR[2], 2), HIDE, BC);
put(root, blob(CHR[0], CHR[1], CHR[2], 2), HIDE3, CH);
put(root, blob(RPR[0], RPR[1], RPR[2], 1), HIDE, RP);
// BARDING: broken cherry hard-candy plates over chest, flanks, back + rump, split by glowing syrup
const PLT = [[CH, CHR, [0.0, 0.1, -1], 0.75, 0.6, 0.8], [CH, CHR, [0.6, 0.2, -0.8], 0.6, 0.5, 0.65], [CH, CHR, [0.95, 0.35, -0.2], 0.6, 0.5, 0.7],
  [BC, BR, [0.95, 0.35, -0.1], 0.75, 0.55, 0.6], [BC, BR, [0.9, 0.2, 0.45], 0.7, 0.5, 0], [BC, BR, [0.55, 0.85, 0.1], 0.6, 0.5, 0.9],
  [RP, RPR, [0.85, 0.4, 0.3], 0.65, 0.55, 0.6], [RP, RPR, [0.45, 0.85, 0.2], 0.55, 0.45, 0.75], [RP, RPR, [0.3, 0.3, 0.95], 0.6, 0.5, 0]];
PLT.forEach(([c, r, d, w, h, sl], i) => {
  const sides = Math.abs(d[0]) < 0.05 ? [1] : [-1, 1];
  sides.forEach((sd) => plate(root, c, r, [sd * d[0], d[1], d[2]], w, h, sl, i));
});
// syrup cracks across the hide (pink + acid mint), sprinkles glinting in them
[-1, 1].forEach((sd) => {
  crack(root, BC, BR, [[sd, -0.3, -0.5], [sd * 0.9, 0.0, -0.2], [sd * 0.95, -0.2, 0.15], [sd * 0.8, 0.25, 0.4], [sd * 0.6, 0.6, 0.6]], 0.06, false);
  crack(root, CH, CHR, [[sd * 0.7, -0.6, -0.4], [sd * 0.85, -0.2, -0.3], [sd * 0.7, 0.2, -0.6]], 0.06, true);
  crack(root, RP, RPR, [[sd * 0.95, -0.3, 0.0], [sd * 0.8, 0.1, 0.5], [sd * 0.5, 0.05, 0.85]], 0.06, true);
  [[BC, BR, [sd * 0.92, -0.05, -0.15]], [BC, BR, [sd * 0.85, 0.2, 0.42]], [CH, CHR, [sd * 0.8, -0.2, -0.35]], [RP, RPR, [sd * 0.85, 0.05, 0.45]]].forEach(([c, r, d], i) => sprinkle(root, surf(c, r, d, 0.04), i + (sd > 0 ? 1 : 0)));
});
// a spiked candy crest down the spine
[[-0.6, 0.85], [0.1, 0.8], [0.8, 0.75], [1.5, 0.65], [2.1, 0.5]].forEach(([z, l], i) => {
  const c = z < 1.2 ? BC : RP, r = z < 1.2 ? BR : RPR;
  const s = surf(c, r, [0, 1, (z - c[2]) / r[2]], -0.08);
  rock(root, s.p, [0, 1, 0.45], l, 0.17, i % 2 ? SHELL3 : MINTS, i % 2 ? PINK : MNT);
});
// syrup drooling off the chest plate
for (let k = -1; k <= 1; k++) {
  const s = surf(CH, CHR, [k * 0.35, -0.35, -1], 0.02).p;
  put(root, blob(0.09, 0.32, 0.07, 1), k ? PINK : MNT, [s[0], s[1] - 0.25, s[2]]);
  put(root, ball(0.1, 0), k ? PINK2 : MNT2, [s[0], s[1] - 0.6, s[2]]);
}

// ================= NECK: a massive arched warhorse neck + rock-candy mane (rattles) =================
const neck = curvePts([[0, 4.7, -1.55], [0, 5.5, -2.15], [0, 6.0, -2.75], [0, 6.1, -3.2]], 6);
chain(root, neck, 1.1, 0.78, HIDE3, 8);
[-1, 1].forEach((sd) => {
  plate(root, [0, 5.4, -2.2], [1.0, 0.95, 0.85], [sd * 0.9, 0.2, -0.45], 0.6, 0.5, 0.6, 2); // crinet plates
  plate(root, [0, 5.4, -2.2], [1.0, 0.95, 0.85], [sd * 0.7, -0.4, -0.7], 0.5, 0.42, 0, 3);
});
const mane = joint('Mane', [0, 5.6, -1.8], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.8 });
const MM = [SHELL3, MINTS, SHELL, LIC];
const MG = [PINK, MNT, PINK2, MNT];
curvePts([[0, 6.75, -3.0], [0, 6.45, -2.4], [0, 5.95, -1.8], [0, 5.45, -1.25], [0, 5.25, -0.6]], 8).forEach((p, i) => {
  [-1, 0, 1].forEach((s2) => {
    const k = (i + s2 + 3) % 4;
    rock(mane, [p[0] + s2 * 0.32, p[1] + 0.05 - Math.abs(s2) * 0.15, p[2] + 0.1], [s2 * 0.75, 0.7, 0.9], 1.45 - Math.abs(s2) * 0.35 - i * 0.05, 0.19, MM[k], MG[k]);
  });
});

// ================= HEAD: a long armoured warhorse face, burning slit eyes, drill horn =================
const head = joint('Head', [0, 6.05, -3.15], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.0 });
const HC = [0, 6.05, -3.55], HR = [0.82, 0.8, 0.85];
put(head, blob(HR[0], HR[1], HR[2], 2), HIDE3, HC);
limb(head, [0, 5.85, -3.95], [0, 5.15, -5.1], 0.66, 0.48, HIDE3, 8); // the long heavy face
// the chamfron: a cracked candy-shell face plate with a sugar-glass spike and syrup seams
put(head, box(0.95, 0.24, 1.55), SHELL2, [0, 6.25, -4.45], [-0.55, 0, 0]);
put(head, box(0.7, 0.2, 0.9), SHELL3, [0, 5.92, -4.95], [-0.62, 0, 0]);
chain(head, [[0.05, 6.42, -3.9], [-0.1, 6.22, -4.3], [0.08, 6.0, -4.65], [-0.05, 5.78, -5.0]], 0.05, 0.04, PINK, 3);
rock(head, [0, 6.05, -4.75], [0, 0.6, -1], 0.6, 0.12, GLASS, MNT);
[-1, 1].forEach((sd) => {
  // flared nostrils steaming acid-mint syrup
  put(head, box(0.05, 0.18, 0.06), MNT, [sd * 0.27, 5.32, -5.36], [0.4, 0, sd * 0.5]);
  // BURNING PINK SLIT EYES under candy brow plates
  const e = surf(HC, HR, [sd * 0.62, 0.3, -0.75], 0.03);
  styledEye('slit', head, e.p, [sd * 0.7, 0.15, -0.7], 0.3, 0xff2ab8, SHELL);
  rock(head, [e.p[0] + sd * 0.15, e.p[1] + 0.28, e.p[2] + 0.1], [sd * 0.7, 0.55, 0.6], 0.55, 0.1, GLASS, null); // brow spike
  limb(head, [e.p[0] + sd * 0.04, e.p[1] - 0.18, e.p[2] - 0.02], [e.p[0] + sd * 0.12, e.p[1] - 0.6, e.p[2] + 0.1], 0.045, 0.03, PINK, 3); // a syrup tear
  // upper fangs: big jagged sugar-glass
  for (let k = 0; k < 5; k++) {
    const u = k / 4;
    const p = [sd * (0.42 - u * 0.12), 5.25 - u * 0.5, -4.0 - u * 1.0];
    spike(head, p, [sd * 0.08, -1, -0.15], k === 0 || k === 4 ? 0.62 : 0.4, k === 0 || k === 4 ? 0.12 : 0.08, GLASS, 4);
  }
  // cheek guards with spikes
  plate(head, HC, HR, [sd, -0.35, -0.2], 0.45, 0.4, 0.5, sd > 0 ? 1 : 2);
  // two hooked licorice horns curling back from the temples
  const hp = curvePts([[sd * 0.5, 6.55, -3.35], [sd * 0.95, 7.05, -3.0], [sd * 1.2, 7.15, -2.4], [sd * 1.05, 6.8, -1.9], [sd * 0.85, 6.4, -1.95]], 8);
  chain(head, hp, 0.2, 0.05, LIC, 6);
  [1, 3, 5].forEach((i) => put(head, new T.TorusGeometry(0.17 - i * 0.015, 0.04, 3, 7), LICR, hp[i], [Math.PI / 2, 0, 0]));
  // ears pinned flat back
  const ep = surf(HC, HR, [sd * 0.5, 0.8, 0.35], -0.05).p;
  const ear = spike(head, ep, [sd * 0.4, 0.55, 1], 0.9, 0.24, HIDE3, 4); ear.scale.set(1, 1, 0.5);
});
// THE HORN: a candy-cane drill, twisted with a glowing spiral, a jagged tip
const HB = [0, 6.6, -3.95], HD = V(0, 0.75, -0.66).normalize(), HL = 2.6;
const hornTip = [HB[0] + HD.x * HL, HB[1] + HD.y * HL, HB[2] + HD.z * HL];
spike(head, HB, [HD.x, HD.y, HD.z], HL, 0.4, CANE, 8);
put(head, new T.TorusGeometry(0.42, 0.1, 4, 10), SHELL3, HB).quaternion.setFromUnitVectors(V(0, 0, 1), HD);
const ax1 = new T.Vector3().crossVectors(HD, V(1, 0, 0)).normalize(), ax2 = new T.Vector3().crossVectors(HD, ax1).normalize();
[0, Math.PI].forEach((ph, j) => {
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16, r = 0.41 * (1 - u) + 0.02, a = ph + u * Math.PI * 5;
    pts.push([HB[0] + HD.x * HL * u + (ax1.x * Math.cos(a) + ax2.x * Math.sin(a)) * r, HB[1] + HD.y * HL * u + (ax1.y * Math.cos(a) + ax2.y * Math.sin(a)) * r, HB[2] + HD.z * HL * u + (ax1.z * Math.cos(a) + ax2.z * Math.sin(a)) * r]);
  }
  for (let k = 0; k < pts.length - 1; k++) limb(head, pts[k], pts[k + 1], 0.08 * (1 - k / 18), 0.08 * (1 - (k + 1) / 18), j ? RED : PINK, 3);
});
spike(head, hornTip, [HD.x, HD.y, HD.z], 0.35, 0.07, PINK2, 4);
// a forelock of rock candy shards
[-1, 0, 1].forEach((s2, i) => rock(head, [s2 * 0.3, 6.75, -3.4], [s2 * 0.6, 0.65, -0.3], 0.85, 0.13, MM[i], MG[i]));
// ---- JAW: huge, dropped wide, sugar-glass fangs round a glowing syrup throat
const jaw = joint('Jaw', [0, 5.55, -3.55], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
limb(jaw, [0, 5.15, -3.75], [0, 4.2, -4.95], 0.52, 0.36, HIDE3, 7);
put(jaw, box(0.62, 0.1, 1.2), PINK, [0, 4.98, -4.3], [-0.68, 0, 0]); // syrup tongue / maw glow
put(jaw, blob(0.42, 0.36, 0.4, 1), MNT, [0, 5.35, -3.85]); // the acid throat
put(jaw, ball(0.18, 1), MNT2, [0, 5.4, -4.05]);
put(jaw, box(0.6, 0.18, 0.7), SHELL2, [0, 4.25, -4.6], [-0.65, 0, 0]); // a candy chin guard
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const u = k / 3;
    spike(jaw, [sd * (0.36 - u * 0.1), 4.98 - u * 0.62, -4.0 - u * 0.75], [sd * 0.05, 1, 0.25], k === 3 ? 0.55 : 0.36, k === 3 ? 0.11 : 0.08, GLASS, 4);
  }
});
put(jaw, blob(0.11, 0.38, 0.09, 1), PINK, [0, 3.85, -5.0]); // syrup drool
put(jaw, ball(0.12, 1), PINK2, [0, 3.42, -5.0]);

// ================= LEGS: pillar warhorse legs, armoured, shaggy feathered hooves of spun black sugar =================
const hoof = (L, x, z) => {
  // feathering: a shaggy skirt of spun black sugar round the fetlock, glowing pink tips
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const p = [x + Math.cos(a) * 0.42, 0.95, z + Math.sin(a) * 0.42];
    const m = spike(L, p, [Math.cos(a) * 0.55, -1, Math.sin(a) * 0.55], 0.75, 0.17, k % 2 ? FLOSS : LIC, 4); m.scale.set(1, 1, 0.55);
    if (k % 2 === 0) put(L, ball(0.06, 0), k % 4 ? PINK : MNT, [x + Math.cos(a) * 0.72, 0.36, z + Math.sin(a) * 0.72]);
  }
  put(L, new T.CylinderGeometry(0.5, 0.6, 0.55, 8), SHELL2, [x, 0.275, z]); // the hoof: a cracked candy cup
  put(L, new T.TorusGeometry(0.53, 0.06, 3, 10), PINK, [x, 0.5, z], [Math.PI / 2, 0, 0]);
  limb(L, [x + 0.45, 0.45, z - 0.25], [x + 0.55, 0.08, z - 0.3], 0.045, 0.045, MNT, 3);
};
[-1, 1].forEach((sd) => {
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 0.9, 3.9, -1.2], { type: 'leg', phase: sd });
  put(F, blob(0.78, 1.15, 0.88, 1), HIDE, [sd * 0.98, 3.35, -1.2]);
  plate(F, [sd * 0.98, 3.35, -1.2], [0.78, 1.15, 0.88], [sd, 0.3, -0.3], 0.55, 0.5, 0.55, sd > 0 ? 3 : 4); // spiked shoulder guard
  limb(F, [sd * 1.0, 2.7, -1.2], [sd * 1.05, 1.6, -1.3], 0.58, 0.44, HIDE3, 8);
  put(F, ball(0.48, 1), SHELL, [sd * 1.05, 1.6, -1.3]); // candy knee guard
  rock(F, [sd * 1.05, 1.7, -1.7], [0, 0.3, -1], 0.5, 0.1, GLASS, PINK);
  limb(F, [sd * 1.05, 1.6, -1.3], [sd * 1.02, 0.6, -1.35], 0.42, 0.4, HIDE, 8);
  hoof(F, sd * 1.02, -1.35);
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.95, 3.8, 1.75], { type: 'leg', phase: -sd });
  put(B, blob(0.85, 1.25, 1.0, 1), HIDE, [sd * 1.0, 3.4, 1.75]);
  crack(B, [sd * 1.0, 3.4, 1.75], [0.85, 1.25, 1.0], [[sd, 0.5, -0.3], [sd, 0.1, 0.2], [sd, -0.4, -0.1], [sd, -0.7, 0.3]], 0.05, true);
  limb(B, [sd * 1.02, 2.6, 1.65], [sd * 1.05, 1.65, 2.2], 0.6, 0.42, HIDE3, 8);
  put(B, ball(0.44, 1), SHELL, [sd * 1.05, 1.65, 2.2]);
  rock(B, [sd * 1.05, 1.75, 2.55], [0, 0.4, 1], 0.5, 0.1, GLASS, MNT); // hock spike
  limb(B, [sd * 1.05, 1.65, 2.2], [sd * 1.02, 0.6, 1.85], 0.4, 0.38, HIDE, 8);
  hoof(B, sd * 1.02, 1.85);
});

// ================= TAIL: a twisted licorice whip ending in a spiked jawbreaker =================
const tail = joint('Tail', [0, 4.55, 2.75], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 1.3 });
const tc = curvePts([[0, 4.55, 2.7], [0, 4.7, 3.45], [0, 3.95, 4.1], [0, 2.9, 4.35], [0, 2.0, 4.2]], 12);
[0, Math.PI].forEach((ph, j) => {
  const pts = tc.map((p, i) => [p[0] + Math.cos(ph + i * 0.9) * 0.13, p[1], p[2] + Math.sin(ph + i * 0.9) * 0.13]);
  chain(tail, pts, 0.18, 0.12, j ? LICR : LIC, 5);
});
const JB = [0, 1.65, 4.15];
put(tail, ball(0.52, 1), SHELL2, JB);
[[-0.35, 0], [0, 0.35], [0.35, 0]].forEach(([x, y], i) => put(tail, new T.TorusGeometry(0.52, 0.05, 3, 10), [PINK, MNT, PINK2][i], JB, [x * 3, y * 3, 0])); // jawbreaker stripes
sphereDirs(10).forEach((d) => spike(tail, [JB[0] + d[0] * 0.47, JB[1] + d[1] * 0.47, JB[2] + d[2] * 0.47], d, 0.45, 0.1, GLASS, 4));

// ================= LOLLIPOP SAWS: three serrated lollipops circling it (spin) =================
const OC = [0, 5.0, 0.2];
const saws = joint('Saws', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
const SAW = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.6, R = 3.6;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.5 : -0.2), OC[2] + Math.sin(a) * R];
  SAW.push(p);
  const out = V(Math.cos(a), 0, Math.sin(a)); // the disc faces outward
  const g = new T.Group(); g.position.set(...loc(saws, p)); g.quaternion.setFromUnitVectors(V(0, 1, 0), out); saws.add(g);
  const m = (geo, mat, x, y, z) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); g.add(q); return q; };
  m(new T.CylinderGeometry(0.7, 0.7, 0.18, 12), [SHELL, MINTS, SHELL3][k], 0, 0, 0);
  for (let s2 = 0; s2 < 10; s2++) { // the glowing swirl
    const t0 = s2 / 10, t1 = (s2 + 1) / 10, a0 = t0 * Math.PI * 3.2, a1 = t1 * Math.PI * 3.2;
    const r0 = 0.08 + t0 * 0.52, r1 = 0.08 + t1 * 0.52;
    [0.1, -0.1].forEach((y) => limb(g, [Math.cos(a0) * r0, y, Math.sin(a0) * r0], [Math.cos(a1) * r1, y, Math.sin(a1) * r1], 0.045, 0.045, [PINK, MNT, PINK2][k], 3));
  }
  for (let s2 = 0; s2 < 10; s2++) { // serrated sugar-glass teeth round the rim
    const b = (s2 / 10) * Math.PI * 2;
    const t = m(cone(0.12, 0.38, 3), GLASS, Math.cos(b) * 0.8, 0, Math.sin(b) * 0.8);
    t.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(b) - Math.sin(b) * 0.6, 0, Math.sin(b) + Math.cos(b) * 0.6).normalize());
  }
  m(new T.CylinderGeometry(0.06, 0.06, 1.0, 5), CANE, 0, -0.55, 0); // the stick
}

// ================= VFX =================
fx('Head', hornTip, 'lightning', { color: 0xff2ab8, color2: 0xffe0f8, rate: 12, light: 6 });
fx('Jaw', [0, 3.3, -5.0], 'drip', { color: 0xff2ab8, color2: 0x9a0e5a, rate: 6 });
fx('body', [0, 3.8, 0.2], 'glitter', { color: 0xffe23a, color2: 0x3affb0, rate: 10, onPart: true });
fx('body', [0, 3.8, 0.2], 'aura', { color: 0xff1aa8, color2: 0x1a0410, rate: 4, onPart: true });
fx('Mane', [0, 6.6, -2.3], 'embers', { color: 0x3affb0, color2: 0xff2ab8, rate: 10, light: 4 });
fx('Saws', SAW[0], 'sparks', { color: 0xff9ae0, color2: 0xffffff, rate: 10, light: 4 });

// ================= ITS OWN TRICKS =================
act('Rabid Rear', 2.4, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'body', k: 'lift', a: 0.6, c: 'hold', t0: 0, t1: 2.4 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -1.1, c: 'wave', f: 2.5, t0: 0.2, t1: 2.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.1, c: 'wave', f: 2.5, t0: 0.2, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0.2, t1: 2.3 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'hold', t0: 0.3, t1: 2.2 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'wave', f: 5, t0: 0.3, t1: 2.2 },
]);
act('Drill Horn Charge', 2.0, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.75, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'hold', t0: 0, t1: 1.9 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.9, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 6, t0: 0.9, t1: 1.8 },
  { p: 'Tail', k: 'rot', ax: [0, 1, 0], a: 0.6, c: 'wave', f: 4, t0: 0, t1: 2.0 },
]);
act('Sugar Shriek', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Jaw', k: 'rot', ax: [1, 0, 0], a: -0.65, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.12, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'Mane', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'hold', t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.15, c: 'hold', t0: 0, t1: 2.2 },
]);
act('Lollipop Saw Storm', 2.6, [
  { p: 'Saws', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Saws', k: 'lift', a: 1.0, c: 'bump', t0: 0, t1: 2.6 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.3, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.3, t1: 2.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.3, c: 'hold', t0: 0, t1: 2.5 },
]);
// ==== MODEL END
