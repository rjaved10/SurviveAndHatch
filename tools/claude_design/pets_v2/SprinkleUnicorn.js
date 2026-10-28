// META {"name":"Sprinkle Unicorn","rarity":"Secret","egg":"Candy","anim":"Unicorn","accent":"#ff3ac8","bg":"#14060f","cam":[11,7,-16],"look":[0,4.4,-0.3]}
// ==== MODEL START
// SPRINKLE UNICORN v3 (Secret) - BLOCK BUILT (BLOCK_GUIDE.md), menacing: a candy NIGHTMARE WARHORSE. A hulking
// black-cherry block destrier (barrel chest, deep girth, heavy rump, a massive arched block neck) on pillar legs
// ending in shaggy feathered hooves of spun black sugar. It wears broken BARDING of cracked cherry hard-candy slabs,
// bristling with sugar-glass slope spikes and bleeding hot-pink and acid-mint syrup bars through every split, with
// glowing sprinkles in the cracks. Its long armoured face glares with burning pink slit eyes under candy brow
// plates, mint syrup steams from its nostrils, and a huge dropped jaw gapes on sugar-glass fangs round a glowing
// syrup throat. The horn is a twisted block CANDY-CANE DRILL flanked by two hooked licorice horns; a ridge of
// rock-candy shards runs down its mane; the tail is a twisted licorice whip ending in a spiked jawbreaker, and three
// serrated block LOLLIPOP SAWS circle it.
const HIDE = S(0x1c0812), HIDE2 = S(0x0e0408), HIDE3 = S(0x2c0c1c), SHELL = S(0x6e0a30), SHELL2 = S(0x44061e), SHELL3 = S(0x8c1040);
const MINTS = S(0x0a4a40), LIC = S(0x0c0a0c), LICR = S(0x5a0816), GLASS = S(0x7ac8d8), CANE = S(0xe8ccd8), FLOSS = S(0x241020);
const DARK = P(0x050104);
const PINK = G(0xff2ab8), PINK2 = G(0xff9ae0), MNT = G(0x3affb0), MNT2 = G(0xb8ffe4), SOUR = G(0xffe23a), BLU = G(0x3ad8ff), RED = G(0xff2a4a);
const SPR = [PINK, MNT, SOUR, BLU];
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
const bar = (parent, a, b, w, mat, h, upv) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  return aim(put(parent, box(w, h ?? w, L + Math.min(w, h ?? w) * 0.5), mat, along(a, d, 0.5)), d, upv || upOf(d));
};
// a rock-candy / sugar-glass shard: a block prism + a slope point, an optional glowing core - the core now shows as a
// glowing segment BETWEEN the prism and the point, a little narrower (was a glow rod stuck through the middle of both,
// poking out of the point's sloped face)
const rock = (parent, p, dir, len, w, mat, core) => {
  const d = nrm(dir);
  const pl = core ? 0.45 : 0.6;
  aim(put(parent, box(w, w, len * pl), mat, along(p, d, len * pl / 2)), d, upOf(d));
  spk(parent, along(p, d, len * 0.58), d, len * 0.42, w * 0.95, mat);
  if (core) aim(put(parent, box(w * 0.84, w * 0.84, len * 0.17), core, along(p, d, len * 0.515)), d, upOf(d));
};
// ================= BODY: a warhorse's barrel - huge chest, deep girth, heavy rump =================
put(root, box(2.6, 2.6, 2.0), HIDE3, [0, 4.25, -1.1]); // chest
put(root, box(2.45, 2.3, 2.5), HIDE, [0, 3.85, 0.45]); // barrel
put(root, box(2.5, 2.4, 1.8), HIDE, [0, 4.0, 2.0]); // rump
put(root, box(1.7, 0.16, 4.6), HIDE2, [0, 5.24, 0.7]); // darker back
// BARDING: broken cherry hard-candy slabs over chest, flanks, back + rump, split by glowing syrup seams
[-1, 1].forEach((sd) => {
  [[4.6, -1.3, 1.0, 1.1, 0], [3.7, 0.2, 1.1, 1.0, 1], [4.5, 0.9, 0.9, 1.2, 2], [4.3, 2.1, 1.0, 1.2, 3], [3.4, 2.3, 0.7, 0.8, 4]].forEach(([y, z, h, d, i]) => {
    const x = sd * ((z < -0.1 ? 1.37 : 1.32) + (i % 2) * 0.025); // (odd plates a hair proud: neighbours' faces fought)
    put(root, box(0.16, h, d), i % 2 ? SHELL : SHELL3, [x, y, z], [i * 0.15, 0, 0]);
    // the syrup seam, split where the shard sits (was running straight through the shard's base)
    const sa = [x + sd * 0.09, y - h * 0.4, z - d * 0.35], sb = [x + sd * 0.09, y + h * 0.35, z + d * 0.3];
    const sf = (f) => sa.map((v, j) => v + (sb[j] - v) * f);
    if (i === 4) bar(root, sa, sb, 0.07, PINK);
    else { bar(root, sa, sf(0.3), 0.07, i % 3 === 0 ? MNT : PINK); bar(root, sf(0.72), sb, 0.07, i % 3 === 0 ? MNT : PINK); }
    if (i !== 4) rock(root, [x + sd * 0.08, y + 0.1, z], [sd, 0.3, 0.3], 0.6 + (i % 2) * 0.15, 0.2, GLASS, i % 2 ? PINK : MNT);
    put(root, box(0.04, 0.08, 0.24), SPR[i % 4], [x + sd * 0.1, y - 0.25, z + 0.2], [i, 0, 0]);
  });
  // syrup cracks on the hide between the plates
  bar(root, [sd * 1.25, 3.0, -0.6], [sd * 1.25, 3.5, 0.9], 0.08, PINK);
  bar(root, [sd * 1.27, 3.0, 1.4], [sd * 1.27, 3.4, 2.7], 0.08, MNT);
});
put(root, box(1.5, 1.2, 0.16), SHELL3, [0, 4.4, -2.15]); // chest plate
bar(root, [-0.5, 4.9, -2.25], [0.4, 3.9, -2.25], 0.08, MNT);
rock(root, [0, 4.6, -2.2], [0, 0.2, -1], 0.8, 0.24, GLASS, PINK);
for (let k = -1; k <= 1; k++) { // syrup drooling off the chest plate
  put(root, box(0.14, 0.55, 0.1), k ? PINK : MNT, [k * 0.45, 3.55, -2.2]);
  put(root, box(0.2, 0.2, 0.2), k ? PINK2 : MNT2, [k * 0.45, 3.2, -2.2]);
}
[[1.0, 1.0], [1.8, 0.9]].forEach(([z, w], i) => put(root, box(w * 1.6, 0.18, 0.8), i ? SHELL : SHELL3, [0, 5.3, z])); // back + rump plates
// a spiked rock-candy crest down the spine (the first one dropped: it sat in the same spot as the mane's last shard)
[[-0.4, 0.85], [0.3, 0.8], [1.0, 0.75], [1.7, 0.65], [2.4, 0.5]].forEach(([z, l], i) => i && rock(root, [0, 5.3, z], [0, 1, 0.45], l * 1.1, 0.3, i % 2 ? SHELL3 : MINTS, i % 2 ? PINK : MNT));
// ================= NECK: a massive arched warhorse neck of stepped blocks + crinet plates =================
const NK = [[0, 4.7, -1.55], [0, 5.5, -2.15], [0, 6.0, -2.75], [0, 6.1, -3.2]];
for (let i = 0; i < NK.length - 1; i++) bar(root, NK[i], NK[i + 1], 2.0 - i * 0.25, HIDE3, 1.8 - i * 0.2);
[-1, 1].forEach((sd) => {
  put(root, box(0.16, 0.9, 1.0), SHELL, [sd * 0.98, 5.35, -2.2], [0.7, 0, 0]); // crinet plates
  bar(root, [sd * 1.08, 5.0, -2.0], [sd * 1.08, 5.6, -2.45], 0.07, PINK);
  rock(root, [sd * 1.05, 5.5, -2.1], [sd, 0.4, 0.3], 0.6, 0.18, GLASS, MNT);
});
const mane = joint('Mane', [0, 5.6, -1.8], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.8 });
const MM = [SHELL3, MINTS, SHELL, LIC], MG = [PINK, MNT, PINK2, MNT];
[[0, 6.75, -3.0], [0, 6.55, -2.55], [0, 6.2, -2.1], [0, 5.85, -1.6], [0, 5.5, -1.15], [0, 5.3, -0.6]].forEach((p, i) => {
  [-1, 0, 1].forEach((s2) => {
    const k = (i + s2 + 3) % 4;
    rock(mane, [p[0] + s2 * 0.32, p[1] - Math.abs(s2) * 0.15, p[2] + 0.1], [s2 * 0.75, 0.7, 0.9], 1.45 - Math.abs(s2) * 0.35 - i * 0.07, 0.3, MM[k], MG[k]);
  });
});
// ================= HEAD: a long armoured warhorse face, burning slit eyes, drill horn =================
const head = joint('Head', [0, 6.05, -3.15], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.0 });
put(head, box(1.6, 1.5, 1.6), HIDE3, [0, 6.05, -3.55]);
bar(head, [0, 5.85, -3.95], [0, 5.15, -5.15], 1.15, HIDE3, 1.0); // the long heavy face
// the chamfron: a cracked candy-shell face plate with a sugar-glass spike and a syrup seam
bar(head, [0, 6.55, -3.85], [0, 5.75, -5.2], 0.95, SHELL2, 0.24);
bar(head, [0, 6.25, -4.6], [0, 5.85, -5.25], 0.7, SHELL3, 0.24);
bar(head, [0.05, 6.62, -3.95], [-0.05, 5.92, -5.1], 0.08, PINK);
rock(head, [0, 6.35, -4.55], [0, 0.6, -1], 0.6, 0.18, GLASS, MNT);
put(head, box(0.9, 0.3, 0.3), HIDE2, [0, 5.0, -5.55]); // muzzle end
[-1, 1].forEach((sd) => {
  put(head, box(0.2, 0.22, 0.08), DARK, [sd * 0.27, 5.3, -5.6]); // flared nostrils
  put(head, box(0.08, 0.2, 0.06), MNT, [sd * 0.27, 5.3, -5.65], [0, 0, sd * 0.5]); // steaming acid mint
  // BURNING PINK SLIT EYES under candy brow plates
  const E = [sd * 0.7, 6.25, -4.2];
  put(head, box(0.12, 0.34, 0.65), DARK, E, [0, sd * 0.4, sd * 0.3]);
  put(head, box(0.1, 0.13, 0.55), PINK, [E[0] + sd * 0.04, E[1], E[2] - 0.02], [0, sd * 0.4, sd * 0.3]);
  put(head, box(0.08, 0.08, 0.16), PINK2, [E[0] + sd * 0.07, E[1] - 0.02, E[2] - 0.15]);
  put(head, box(0.3, 0.2, 0.85), SHELL, [sd * 0.62, 6.52, -4.15], [0, sd * 0.35, -sd * 0.35]); // brow plate
  rock(head, [sd * 0.75, 6.6, -4.0], [sd * 0.7, 0.55, 0.6], 0.6, 0.16, GLASS, null); // brow spike
  bar(head, [E[0] + sd * 0.04, E[1] - 0.2, E[2]], [E[0] + sd * 0.1, E[1] - 0.6, E[2] + 0.1], 0.06, PINK); // a syrup tear
  // upper fangs: big jagged sugar-glass
  for (let k = 0; k < 5; k++) {
    const u = k / 4;
    spk(head, [sd * (0.45 - u * 0.12), 5.0 - u * 0.5 + 0.35, -4.0 - u * 1.1], [sd * 0.08, -1, -0.15], k === 0 || k === 4 ? 0.62 : 0.4, k === 0 || k === 4 ? 0.2 : 0.14, GLASS);
  }
  // cheek guards with a spike
  put(head, box(0.16, 0.75, 0.9), SHELL, [sd * 0.85, 5.75, -3.5]);
  rock(head, [sd * 0.9, 5.7, -3.5], [sd, -0.2, 0.3], 0.5, 0.15, GLASS, PINK);
  // two hooked licorice horns curling back from the temples, red licorice collars
  const hp = [[sd * 0.5, 6.6, -3.35], [sd * 0.95, 7.05, -3.0], [sd * 1.2, 7.15, -2.4], [sd * 1.05, 6.8, -1.9], [sd * 0.85, 6.45, -1.95]];
  for (let i = 0; i < hp.length - 1; i++) {
    bar(head, hp[i], hp[i + 1], 0.38 - i * 0.07, LIC);
    if (i % 2 === 0) bar(head, along(hp[i], nrm([hp[i + 1][0] - hp[i][0], hp[i + 1][1] - hp[i][1], hp[i + 1][2] - hp[i][2]]), 0.15), along(hp[i], nrm([hp[i + 1][0] - hp[i][0], hp[i + 1][1] - hp[i][1], hp[i + 1][2] - hp[i][2]]), 0.25), 0.46 - i * 0.07, LICR);
  }
  spk(head, hp[hp.length - 1], [0, -0.6, -0.4], 0.35, 0.14, LIC);
  // ears pinned flat back
  spk(head, [sd * 0.5, 6.75, -3.1], [sd * 0.4, 0.55, 1], 0.9, 0.3, HIDE3);
});
// THE HORN: a twisted candy-cane block drill (each block turned a bit more, glowing stripes), a jagged tip
const HB = [0, 6.6, -3.95], HD = nrm([0, 0.75, -0.66]), HL = 2.6;
const hornTip = along(HB, HD, HL);
const ax1 = new T.Vector3().crossVectors(V(...HD), V(1, 0, 0)).normalize(), ax2 = new T.Vector3().crossVectors(V(...HD), ax1).normalize();
put(head, box(0.95, 0.95, 0.3), SHELL3, along(HB, HD, -0.05)).quaternion.setFromUnitVectors(V(0, 0, 1), V(...HD));
for (let k = 0; k < 8; k++) {
  const u = k / 8, w = 0.72 * (1 - u) + 0.12, tw = k * 0.45;
  const up = [ax1.x * Math.cos(tw) + ax2.x * Math.sin(tw), ax1.y * Math.cos(tw) + ax2.y * Math.sin(tw), ax1.z * Math.cos(tw) + ax2.z * Math.sin(tw)];
  aim(put(head, box(w, w, HL / 8 + 0.04), CANE, along(HB, HD, HL * (u + 0.0625))), HD, up);
  // the glowing stripe: a band ROUND the block, turned with it (was a flat glow slab cut straight through it)
  aim(put(head, box(w + 0.05, w + 0.05, HL / 8 * 0.22), k % 2 ? RED : PINK, along(HB, HD, HL * (u + 0.0625))), HD, up);
}
spk(head, along(hornTip, HD, -0.1), HD, 0.45, 0.16, PINK2);
[-1, 0, 1].forEach((s2, i) => rock(head, [s2 * 0.3, 6.8, -3.4], [s2 * 0.6, 0.65, -0.3], 0.85, 0.22, MM[i], MG[i])); // forelock
// ---- JAW: huge, dropped wide, sugar-glass fangs round a glowing syrup throat
const jaw = joint('Jaw', [0, 5.55, -3.55], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 1.4 });
bar(jaw, [0, 5.15, -3.75], [0, 4.2, -4.95], 0.95, HIDE3, 0.6);
bar(jaw, [0, 5.1, -3.9], [0, 4.45, -4.75], 0.62, PINK, 0.1); // syrup tongue / maw glow
put(jaw, box(0.75, 0.65, 0.7), MNT, [0, 5.35, -3.85]); // the acid throat
put(jaw, box(0.34, 0.34, 0.34), MNT2, [0, 5.4, -4.15]);
bar(jaw, [0, 4.55, -4.35], [0, 4.0, -5.0], 0.7, SHELL2, 0.2); // a candy chin guard
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 4; k++) {
    const u = k / 3;
    spk(jaw, [sd * (0.36 - u * 0.1), 4.98 - u * 0.62, -4.0 - u * 0.75], [sd * 0.05, 1, 0.25], k === 3 ? 0.55 : 0.36, k === 3 ? 0.18 : 0.13, GLASS);
  }
});
put(jaw, box(0.18, 0.7, 0.14), PINK, [0, 3.75, -5.0]); // syrup drool
put(jaw, box(0.24, 0.24, 0.24), PINK2, [0, 3.32, -5.0]);
// ================= LEGS: shoulder/haunch blocks proud of the body, pillar legs, feathered hooves ===============
const hoof = (L, x, z) => {
  for (let k = 0; k < 8; k++) { // feathering: a shaggy skirt of spun black sugar round the fetlock
    const a = (k / 8) * Math.PI * 2;
    spk(L, [x + Math.cos(a) * 0.4, 1.0, z + Math.sin(a) * 0.4], [Math.cos(a) * 0.55, -1, Math.sin(a) * 0.55], 0.75, 0.3, k % 2 ? FLOSS : LIC);
    if (k % 2 === 0) put(L, box(0.1, 0.1, 0.1), k % 4 ? PINK : MNT, [x + Math.cos(a) * 0.72, 0.38, z + Math.sin(a) * 0.72]);
  }
  put(L, box(1.05, 0.55, 1.1), SHELL2, [x, 0.275, z - 0.05]); // the hoof: a cracked candy cup
  put(L, box(1.1, 0.08, 1.15), PINK, [x, 0.5, z - 0.05]);
  put(L, box(0.07, 0.4, 0.07), MNT, [x + sd0(x) * 0.48, 0.25, z - 0.45]);
};
const sd0 = (x) => Math.sign(x);
[-1, 1].forEach((sd) => {
  const xf = sd * 1.25;
  const F = joint(sd < 0 ? 'LegFN' : 'LegFP', [xf, 4.3, -1.2], { type: 'leg', phase: sd });
  put(F, box(0.95, 2.0, 1.2), HIDE, [xf, 3.3, -1.2]); // shoulder (outer face 1.73, chest 1.3)
  put(F, box(0.18, 0.9, 1.0), SHELL, [xf + sd * 0.53, 3.7, -1.2]); // spiked shoulder guard
  bar(F, [xf + sd * 0.6, 3.7, -1.2], [xf + sd * 0.62, 3.25, -1.45], 0.07, PINK);
  rock(F, [xf + sd * 0.6, 3.9, -1.2], [sd, 0.4, -0.2], 0.6, 0.18, GLASS, MNT);
  put(F, box(0.85, 1.2, 0.85), HIDE3, [xf, 2.2, -1.25]);
  put(F, box(0.95, 0.65, 0.95), SHELL, [xf, 1.55, -1.28]); // candy knee guard (wraps the shin: its back face was flush)
  rock(F, [xf, 1.65, -1.75], [0, 0.3, -1], 0.5, 0.16, GLASS, PINK);
  put(F, box(0.72, 1.0, 0.72), HIDE, [xf, 0.85, -1.33]);
  hoof(F, xf, -1.35);
  const xb = sd * 1.3;
  const B = joint(sd < 0 ? 'LegBN' : 'LegBP', [xb, 4.4, 1.85], { type: 'leg', phase: -sd });
  put(B, box(1.0, 2.2, 1.5), HIDE, [xb, 3.3, 1.85]); // haunch (outer face 1.8, rump 1.25)
  bar(B, [xb + sd * 0.52, 4.0, 1.4], [xb + sd * 0.52, 3.2, 2.1], 0.07, MNT);
  bar(B, [xb + sd * 0.52, 3.2, 2.1], [xb + sd * 0.52, 2.5, 1.7], 0.07, MNT);
  put(B, box(0.85, 1.2, 0.85), HIDE3, [xb, 1.95, 2.1]);
  put(B, box(0.9, 0.6, 0.9), SHELL, [xb, 1.6, 2.2]);
  rock(B, [xb, 1.75, 2.6], [0, 0.4, 1], 0.5, 0.16, GLASS, MNT); // hock spike
  put(B, box(0.72, 1.1, 0.72), HIDE, [xb, 0.85, 1.9]);
  hoof(B, xb, 1.9);
});
// ================= TAIL: a twisted licorice whip ending in a spiked jawbreaker =================
const tail = joint('Tail', [0, 4.6, 2.9], { type: 'move', axis: [0, 1, 0], amp: 0.28, speed: 1.3 });
const tc = [[0, 4.6, 2.85], [0, 4.85, 3.45], [0, 4.5, 3.95], [0, 3.8, 4.25], [0, 3.0, 4.35], [0, 2.25, 4.2]];
[0, Math.PI].forEach((ph, j) => {
  const pts = tc.map((p, i) => [p[0] + Math.cos(ph + i * 1.1) * 0.13, p[1], p[2] + Math.sin(ph + i * 1.1) * 0.13]);
  for (let i = 0; i < pts.length - 1; i++) bar(tail, pts[i], pts[i + 1], 0.3 - i * 0.02, j ? LICR : LIC);
});
const JB = [0, 1.75, 4.15];
put(tail, box(0.95, 0.95, 0.95), SHELL2, JB, [0.4, 0.4, 0]);
put(tail, box(1.0, 0.12, 1.0), PINK, JB, [0.4, 0.4, 0]);
put(tail, box(0.12, 1.0, 1.0), MNT, JB, [0.4, 0.4, 0]);
sphereDirs(10).forEach((d) => spk(tail, along(JB, d, 0.5), d, 0.45, 0.16, GLASS));
// ================= LOLLIPOP SAWS: three serrated block lollipops circling it (spin) =================
const OC = [0, 5.0, 0.2];
const saws = joint('Saws', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 1.1 });
const SAW = [];
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2 + 0.6, R = 3.6;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.5 : -0.2), OC[2] + Math.sin(a) * R];
  SAW.push(p);
  const out = [Math.cos(a), 0, Math.sin(a)], tg = [-Math.sin(a), 0, Math.cos(a)]; // the disc faces outward
  const disc = (s, th, mat, off, spin) => {
    const m = put(saws, box(s, s, th), mat, along(p, out, off));
    m.quaternion.setFromUnitVectors(V(0, 0, 1), V(...out));
    m.rotateZ(spin);
    return m;
  };
  // (two squares = an octagon) - now stacked back to back instead of cutting through each other
  disc(1.4, 0.18, [SHELL, MINTS, SHELL3][k], -0.08, 0);
  disc(1.4, 0.2, [SHELL3, SHELL, MINTS][k], 0.1, Math.PI / 4);
  for (let s2 = 0; s2 < 7; s2++) { // the glowing swirl on both faces
    const r = 0.12 + s2 * 0.08, an = s2 * 1.3;
    [-1, 1].forEach((f) => {
      const q = [p[0] + (tg[0] * Math.cos(an)) * r, p[1] + Math.sin(an) * r, p[2] + (tg[2] * Math.cos(an)) * r];
      put(saws, box(0.14, 0.14, 0.14), [PINK, MNT, SOUR][(k + s2) % 3], along(q, out, f > 0 ? 0.24 : -0.21));
    });
  }
  for (let s2 = 0; s2 < 10; s2++) { // serrated sugar-glass teeth round the rim
    const b = (s2 / 10) * Math.PI * 2;
    const rd = [tg[0] * Math.cos(b), Math.sin(b), tg[2] * Math.cos(b)];
    const td = [rd[0] - tg[0] * Math.sin(b) * 0.6, rd[1] + Math.cos(b) * 0.6, rd[2] - tg[2] * Math.sin(b) * 0.6];
    spk(saws, along(p, rd, 0.72), td, 0.38, 0.14, GLASS);
  }
  bar(saws, p, [p[0], p[1] - 1.3, p[2]], 0.12, CANE); // the stick
}
// ================= VFX =================
fx('Head', hornTip, 'lightning', { color: 0xff2ab8, color2: 0xffe0f8, rate: 12, light: 6 });
fx('Jaw', [0, 3.3, -5.0], 'drip', { color: 0xff2ab8, color2: 0x9a0e5a, rate: 6 });
fx('body', [0, 3.8, 0.2], 'glitter', { color: 0xffe23a, color2: 0x3affb0, rate: 10, onPart: true });
fx('body', [0, 3.8, 0.2], 'aura', { color: 0xff1aa8, color2: 0x1a0410, rate: 4, onPart: true });
fx('Mane', [0, 6.6, -2.3], 'embers', { color: 0x3affb0, color2: 0xff2ab8, rate: 10, light: 4 });
fx('Saws', SAW[0], 'sparks', { color: 0xff9ae0, color2: 0xffffff, rate: 10, light: 4 });
// ---- ITS OWN TRICKS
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
