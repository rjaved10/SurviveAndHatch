// META {"name":"Jade Kong","rarity":"Eternal","egg":"Jungle","anim":"Bear","accent":"#3dffa8","bg":"#08140e","cam":[0,5.4,25],"look":[0,4.2,0]}
// ==== MODEL START
// JADE KONG (ETERNAL): the ancient ape-god of the lost jungle temple. A colossal knuckle-walking ape of near-black
// fur, half turned to carved JADE: jade war-mask brow, jade breastplate and temple-stone pauldrons engraved with
// glowing glyphs and edged in old gold. Its head hangs low and forward between hulking shoulders, jaws open on
// huge fangs and a jade-fire throat; deep ember eyes under a heavy brow, a third jade eye in its forehead and a
// gold temple crown of jade spires. A ridge of glowing jade crystals grows out of its spine. Its giant forearms
// wear jade bracers with snapped shackle chains; and a ring of floating glyph tablets circles it like a shrine.
const FUR = S(0x1b221d), FUR2 = S(0x111612), FUR3 = S(0x28322b), SKIN = S(0x2b2a26), SKIN2 = S(0x1c1b18);
const JADE = S(0x1f7a55), JADE2 = S(0x155c40), JADE3 = S(0x2e9a6c), GOLD = S(0xb8862a), GOLD2 = S(0x8a5f18);
const FANG = S(0xe2dcc4), CLAW = S(0x14120f), DARK = P(0x050806);
const GJ = G(0x3dffa8), GJ2 = G(0xc8ffe6), GGOLD = G(0xffd34a);
// ---- local helpers
const frame = (parent, at, rot) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(g);
  return g;
};
// a glowing glyph line through points
const glyph = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, GJ, 4); };
// a jade crystal spire: a 6-sided prism with a pointed top and a glowing core tip
const spire = (parent, at, dir, len, rad, mat) => {
  const d = V(...dir).normalize();
  const m = new T.Mesh(new T.CylinderGeometry(rad * 0.85, rad, len * 0.65, 6), mat || JADE3);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, at);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len * 0.325));
  parent.add(m);
  const top = [at[0] + d.x * len * 0.65, at[1] + d.y * len * 0.65, at[2] + d.z * len * 0.65];
  spike(parent, top, dir, len * 0.4, rad * 0.85, mat || JADE3, 6);
  spike(parent, [top[0] - d.x * 0.05, top[1] - d.y * 0.05, top[2] - d.z * 0.05], dir, len * 0.3, rad * 0.42, GJ, 6);
};
// a fur tuft: three short spikes fanned from a point
const tuft = (parent, at, dir, len, mat) => {
  const d = V(...dir).normalize();
  [[0, 0], [0.35, 0.15], [-0.35, 0.1]].forEach(([a, b]) => spike(parent, at, [d.x + a, d.y + b, d.z + a * 0.3], len * (1 - Math.abs(a)), 0.16, mat || FUR2, 4));
};
// a gold-rimmed jade disc inlay with a glowing rune, facing n
const medal = (parent, at, n, r) => {
  const g = frame(parent, at);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...n).normalize());
  put(g, new T.CylinderGeometry(r * 1.2, r * 1.2, 0.14, 8), GOLD, [0, 0, -0.04], [Math.PI / 2, 0, 0]);
  put(g, new T.CylinderGeometry(r, r, 0.16, 8), JADE2, [0, 0, 0], [Math.PI / 2, 0, 0]);
  put(g, box(r * 0.95, r * 0.95, 0.1), GJ, [0, 0, 0.06], [0, 0, Math.PI / 4]); // a glowing eye rune
  put(g, box(r * 0.62, r * 0.62, 0.12), JADE2, [0, 0, 0.08], [0, 0, Math.PI / 4]);
  put(g, box(r * 0.3, r * 0.3, 0.14), GJ2, [0, 0, 0.1], [0, 0, Math.PI / 4]);
  return g;
};

// ================= BODY: hunched knuckle-walker, chest high + forward, hips low + back =================
put(root, blob(1.6, 1.4, 1.45, 1), FUR, [0, 3.85, 1.45]); // hips
put(root, blob(1.45, 1.3, 1.35, 1), FUR2, [0, 3.9, 0.35]); // belly
put(root, blob(2.25, 1.95, 1.8, 2), FUR, [0, 5.1, -0.55]); // great chest
put(root, blob(1.85, 1.05, 1.4, 1), FUR3, [0, 6.35, 0.05]); // traps / hump
// jade breastplate: two slabs meeting at a ridge, gold trim, glowing glyph seams
[-1, 1].forEach((sd) => {
  put(root, box(1.7, 1.45, 0.38), JADE, [sd * 0.88, 5.35, -2.08], [0.28, sd * 0.38, sd * 0.12]);
  put(root, box(1.75, 0.16, 0.42), GOLD, [sd * 0.88, 4.6, -1.92], [0.28, sd * 0.38, sd * 0.12]);
  put(root, box(1.75, 0.14, 0.42), GOLD, [sd * 0.88, 6.08, -2.3], [0.28, sd * 0.38, sd * 0.12]);
  glyph(root, [[sd * 0.4, 5.75, -2.36], [sd * 0.85, 5.6, -2.33], [sd * 0.9, 5.15, -2.18], [sd * 1.35, 5.0, -2.0]], 0.055);
  glyph(root, [[sd * 0.85, 5.6, -2.33], [sd * 1.25, 5.75, -2.15]], 0.045);
  // abdominal stone plates
  for (let k = 0; k < 3; k++) put(root, box(0.7, 0.42, 0.26), k % 2 ? JADE2 : JADE, [sd * 0.42, 4.05 - k * 0.5, -1.62 + k * 0.18], [-0.2, 0, 0]);
});
for (let k = 0; k < 3; k++) put(root, box(0.08, 0.4, 0.12), GJ, [0, 4.05 - k * 0.5, -1.78 + k * 0.18]);
medal(root, [0, 5.25, -2.42], [0, 0.15, -1], 0.42); // the heart rune between the slabs
// heavy gold-and-jade bead collar hanging over the chest
for (let k = -4; k <= 4; k++) {
  const a = k * 0.32;
  const p = [Math.sin(a) * 1.75, 6.25 - Math.cos(a * 0.9) * 0.55 + Math.abs(k) * 0.05, -1.65 + (1 - Math.cos(a)) * 1.1 - 0.15];
  put(root, k % 2 ? ball(0.2, 1) : new T.OctahedronGeometry(0.24, 0), k % 2 ? GOLD : JADE3, p);
}
// TEMPLE-STONE PAULDRONS: stepped jade blocks, gold rims, spires and glyphs
[-1, 1].forEach((sd) => {
  const P0 = [sd * 2.15, 6.55, -0.55];
  put(root, box(1.55, 0.55, 1.75), JADE, P0, [0, 0, sd * -0.3]);
  put(root, box(1.25, 0.45, 1.4), JADE2, [sd * 2.05, 6.98, -0.55], [0, 0, sd * -0.3]);
  put(root, box(1.6, 0.12, 1.8), GOLD, [sd * 2.28, 6.25, -0.55], [0, 0, sd * -0.3]);
  glyph(root, [[sd * 2.55, 6.5, -1.46], [sd * 2.2, 6.62, -1.46], [sd * 1.85, 6.75, -1.46]], 0.05);
  put(root, box(0.22, 0.22, 0.1), GJ, [sd * 2.2, 6.62, -1.48], [0, 0, Math.PI / 4]);
  spire(root, [sd * 2.25, 7.15, -0.95], [sd * 0.45, 1, -0.05], 1.25, 0.24);
  spire(root, [sd * 2.45, 7.0, -0.1], [sd * 0.6, 1, 0.3], 1.0, 0.2);
  spire(root, [sd * 1.7, 7.2, -0.5], [sd * 0.2, 1, 0.1], 0.85, 0.18);
  tuft(root, [sd * 2.75, 5.9, -0.3], [sd, -0.4, 0.4], 0.9);
  tuft(root, [sd * 2.1, 4.3, 0.6], [sd, -0.6, 0.5], 0.8, FUR);
  tuft(root, [sd * 1.5, 3.3, 2.1], [sd * 0.6, -0.5, 0.8], 0.7, FUR);
});
// shaggy fur: rows of short dark spikes over the back + flanks
for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) {
  const a = k * 0.42, z = -0.2 + r * 0.75, y = 6.55 - r * 0.55 - Math.abs(k) * 0.12;
  if (Math.abs(k) < 1) continue;
  spike(root, [Math.sin(a) * (1.55 - r * 0.05), y + Math.cos(a) * 0.4, z], [Math.sin(a) * 0.8, 0.5, 0.8], 0.75, 0.2, (k + r) % 2 ? FUR2 : FUR3, 4);
}
// ancient jungle vines draped over it, jade blossoms glowing on them
const leaf = (parent, at, dir, l) => { const m = put(parent, blob(0.1, l * 0.5, 0.26, 0), JADE2, at); m.lookAt(at[0] + dir[0], at[1] + dir[1], at[2] + dir[2]); return m; };
[-1, 1].forEach((sd) => {
  const vp = curvePts([[sd * 1.3, 7.2, -0.9], [sd * 2.0, 6.9, 0.2], [sd * 2.35, 6.0, 1.0], [sd * 2.05, 5.0, 1.7], [sd * 1.75, 4.3, 2.4]], 8);
  chain(root, vp, 0.09, 0.07, S(0x2c3a1c), 4);
  vp.forEach((p, i) => { if (i % 2) leaf(root, [p[0] + sd * 0.15, p[1], p[2]], [sd, 0.2, 0.3], 0.55); });
  [2, 5].forEach((i) => { put(root, new T.OctahedronGeometry(0.2, 0), GJ, [vp[i][0] + sd * 0.12, vp[i][1], vp[i][2]]); });
});
// THE SPINE: a ridge of glowing jade crystals bursting from its back
[[-0.2, 7.25, 1.35, 0.32], [0.45, 7.05, 1.6, 0.34], [1.15, 6.55, 1.35, 0.3], [1.85, 5.75, 1.05, 0.26], [2.4, 4.95, 0.85, 0.22]].forEach(([z, y, l, r], i) => {
  spire(root, [0, y - 0.15, z], [0, 1, 0.35 + i * 0.12], l, r);
  [-1, 1].forEach((sd) => spire(root, [sd * 0.55, y - 0.3, z + 0.1], [sd * 0.55, 1, 0.45 + i * 0.1], l * 0.55, r * 0.6, JADE));
});
glyph(root, [[0, 7.15, -0.4], [0.12, 7.2, 0.4], [-0.1, 6.85, 1.1], [0.1, 6.15, 1.85], [-0.05, 5.3, 2.45]], 0.06);

put(root, blob(1.35, 1.15, 1.2, 1), FUR3, [0, 5.95, -2.2]); // thick neck under the hump
// ================= HEAD: slung low + forward, jade war-mask, jaws open =================
const HC = [0, 5.9, -3.3];
const head = joint('Head', [0, 6.0, -2.1], { type: 'move', axis: [0, 1, 0], amp: 0.1, speed: 0.8 });
put(head, blob(1.2, 1.1, 1.1, 2), FUR, [HC[0], HC[1] + 0.25, HC[2] + 0.25]); // cranium
put(head, new T.CylinderGeometry(0.08, 0.5, 1.6, 4), FUR2, [0, HC[1] + 1.2, HC[2] + 0.45], [0.35, Math.PI / 4, 0]); // sagittal crest
put(head, blob(1.0, 0.75, 0.7, 1), SKIN, [0, HC[1] - 0.1, HC[2] - 0.55]); // face
// the jade war-mask: a heavy brow bar + cheek guards, gold edges
put(head, box(2.15, 0.42, 0.62), JADE, [0, HC[1] + 0.62, HC[2] - 0.8], [0.15, 0, 0]);
put(head, box(2.2, 0.12, 0.66), GOLD, [0, HC[1] + 0.86, HC[2] - 0.77], [0.15, 0, 0]);
[-1, 1].forEach((sd) => {
  put(head, box(0.5, 0.95, 0.5), JADE2, [sd * 0.95, HC[1] - 0.15, HC[2] - 0.55], [0, sd * 0.35, sd * 0.1]);
  put(head, box(0.08, 0.7, 0.1), GJ, [sd * 1.02, HC[1] - 0.15, HC[2] - 0.82], [0, sd * 0.35, sd * 0.1]);
  put(head, box(0.62, 0.36, 0.3), DARK, [sd * 0.46, HC[1] + 0.3, HC[2] - 1.02], [0, 0, sd * 0.25]); // sunken socket
  styledEye('deep', head, [sd * 0.46, HC[1] + 0.3, HC[2] - 1.16], [sd * 0.25, 0, -1], 0.32, 0x3dffa8, JADE2);
  put(head, blob(0.22, 0.3, 0.14, 1), FUR2, [sd * 1.25, HC[1] + 0.2, HC[2] + 0.1]); // small ears
});
// third eye: a glowing jade gem set in the mask's brow
put(head, new T.OctahedronGeometry(0.24, 0), GJ, [0, HC[1] + 0.66, HC[2] - 1.16]).scale.set(0.75, 1.3, 0.5);
put(head, new T.OctahedronGeometry(0.11, 0), GJ2, [0, HC[1] + 0.66, HC[2] - 1.24]).scale.set(0.75, 1.3, 0.5);
// muzzle + flared nostrils
put(head, blob(0.88, 0.42, 0.6, 1), SKIN, [0, HC[1] - 0.3, HC[2] - 1.15]);
[-1, 1].forEach((sd) => put(head, blob(0.15, 0.09, 0.08, 0), DARK, [sd * 0.24, HC[1] - 0.18, HC[2] - 1.72]));
// the open jaw (dropped), glowing jade throat, huge fangs
const JY = HC[1] - 0.55, JZ = HC[2] - 0.3;
put(head, box(1.5, 0.36, 1.35), SKIN2, [0, JY - 0.35, JZ - 0.65], [-0.42, 0, 0]);
put(head, box(1.15, 0.08, 1.05), GJ, [0, JY - 0.15, JZ - 0.6], [-0.42, 0, 0]);
put(head, blob(0.55, 0.38, 0.35, 1), GJ, [0, JY + 0.02, JZ - 0.2]);
put(head, blob(0.28, 0.2, 0.18, 1), GJ2, [0, JY + 0.02, JZ - 0.38]);
put(head, box(1.3, 0.14, 0.16), GOLD, [0, JY - 0.7, JZ - 1.18], [-0.42, 0, 0]); // gold chin band
[-1, 1].forEach((sd) => {
  spike(head, [sd * 0.5, JY + 0.15, HC[2] - 1.35], [sd * 0.05, -1, -0.1], 0.85, 0.15, FANG, 5); // upper canines
  spike(head, [sd * 0.22, JY + 0.12, HC[2] - 1.5], [0, -1, -0.1], 0.32, 0.07, FANG, 4);
  spike(head, [sd * 0.55, JY - 0.6, JZ - 1.15], [sd * 0.05, 1, -0.35], 0.62, 0.13, FANG, 5); // lower tusks
  spike(head, [sd * 0.28, JY - 0.52, JZ - 1.22], [0, 1, -0.3], 0.28, 0.06, FANG, 4);
});
// GOLD TEMPLE CROWN: a band with five jade spires + a sun disc
put(head, new T.CylinderGeometry(1.0, 1.08, 0.32, 10), GOLD, [0, HC[1] + 0.95, HC[2] + 0.2], [-0.2, 0, 0]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2;
  put(head, box(0.12, 0.12, 0.08), k % 2 ? GJ : GOLD2, [Math.sin(a) * 1.06, HC[1] + 0.95 + Math.cos(a) * 0.2, HC[2] + 0.2 - Math.cos(a) * 1.04]);
}
[[0, 1.6, 0.36], [0.55, 1.2, 0.26], [-0.55, 1.2, 0.26], [1.0, 0.85, 0.2], [-1.0, 0.85, 0.2]].forEach(([x, l, r]) => {
  spire(head, [x * 0.9, HC[1] + 1.05, HC[2] - 0.15 + Math.abs(x) * 0.3], [x * 0.55, 1, 0.25], l, r);
});
medal(head, [0, HC[1] + 1.0, HC[2] - 0.76], [0, 0.2, -1], 0.26);

// ================= FRONT LIMBS: colossal knuckle-walking arms in jade bracers, snapped shackles =================
[-1, 1].forEach((sd) => {
  const SH = [sd * 2.1, 6.0, -0.8], EL = [sd * 2.95, 3.65, -1.25], WR = [sd * 2.85, 1.35, -1.95];
  const L = joint(sd < 0 ? 'LegFN' : 'LegFP', SH, { type: 'leg', phase: sd });
  put(L, blob(1.05, 1.15, 1.05, 1), FUR, [sd * 2.25, 5.75, -0.8]); // deltoid
  limb(L, [sd * 2.3, 5.6, -0.85], EL, 0.85, 0.7, FUR, 8);
  put(L, blob(0.72, 0.72, 0.72, 1), FUR3, EL);
  tuft(L, [EL[0] + sd * 0.3, EL[1], EL[2] + 0.5], [sd * 0.4, -0.2, 1], 0.9);
  limb(L, EL, WR, 0.82, 0.62, FUR, 8); // gorilla forearm (thick)
  // jade bracer, gold rings, glyphs
  put(L, new T.CylinderGeometry(0.75, 0.86, 1.25, 8), JADE, [sd * 2.88, 2.25, -1.68], [-0.3, 0, sd * -0.04]);
  [2.85, 1.65].forEach((y) => put(L, new T.TorusGeometry(0.8 - (2.85 - y) * 0.06, 0.09, 4, 12), GOLD, [sd * 2.88, y, -1.68 + (2.85 - y) * -0.33 + 0.2], [Math.PI / 2 - 0.3, 0, 0]));
  glyph(L, [[sd * 2.88, 2.7, -2.38], [sd * 2.88, 2.25, -2.48], [sd * 2.88, 1.85, -2.62]], 0.055);
  put(L, box(0.24, 0.24, 0.1), GJ, [sd * 3.65, 2.25, -1.6], [0, Math.PI / 2, Math.PI / 4]);
  // a snapped shackle chain: three links dangling, the last one broken open
  [[3.6, 1.95, -1.3], [3.75, 1.5, -1.15], [3.78, 1.05, -1.05]].forEach((p, k) => put(L, new T.TorusGeometry(0.2, 0.065, 4, 8), GOLD2, [sd * p[0], p[1], p[2]], [0, k % 2 ? Math.PI / 2 : 0, 0]));
  // the fist: knuckles on the ground, black nails
  const F = [sd * 2.85, 0.68, -2.05];
  put(L, blob(0.82, 0.68, 0.85, 1), SKIN, F);
  for (let k = 0; k < 4; k++) {
    const x = F[0] + sd * (-0.45 + k * 0.3), z = F[2] - 0.62;
    put(L, blob(0.2, 0.28, 0.24, 0), SKIN2, [x, 0.3, z]);
    spike(L, [x, 0.35, z - 0.16], [0, -0.25, -1], 0.3, 0.09, CLAW, 4);
  }
  put(L, blob(0.24, 0.2, 0.28, 0), SKIN2, [F[0] - sd * 0.65, 0.4, F[2] - 0.2]); // thumb
  put(L, box(1.1, 0.1, 0.12), GJ, [F[0], 0.95, F[2] - 0.7]); // glowing knuckle wrap
});

// ================= BACK LEGS: short, thick, flat-footed =================
[-1, 1].forEach((sd) => {
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 1.25, 3.45, 1.6], { type: 'leg', phase: -sd });
  put(L, blob(0.88, 1.05, 0.95, 1), FUR, [sd * 1.38, 2.95, 1.65]);
  limb(L, [sd * 1.45, 2.4, 1.5], [sd * 1.55, 1.25, 1.25], 0.68, 0.55, FUR, 7);
  limb(L, [sd * 1.55, 1.25, 1.25], [sd * 1.55, 0.45, 1.65], 0.55, 0.48, FUR2, 7);
  put(L, box(0.6, 0.4, 0.5), JADE2, [sd * 1.58, 1.3, 0.88], [0.3, 0, 0]); // jade knee guard
  put(L, box(0.62, 0.08, 0.1), GJ, [sd * 1.58, 1.3, 0.62], [0.3, 0, 0]);
  put(L, box(0.95, 0.45, 1.4), SKIN, [sd * 1.55, 0.225, 1.4]); // foot
  for (let k = -1; k <= 1; k++) spike(L, [sd * 1.55 + k * 0.3, 0.2, 0.72], [0, -0.3, -1], 0.3, 0.1, CLAW, 4);
  tuft(L, [sd * 1.95, 2.6, 1.9], [sd, -0.3, 0.6], 0.6);
});

// ================= THE SHRINE RING: floating glyph tablets circling it =================
const OC = [0, 6.2, 0.2];
const orb = joint('Shrine', OC, { type: 'move', axis: [0, 1, 0], amp: 0, speed: 0, spin: 0.55 });
let TAB = null;
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2 + 0.5, R = 4.4;
  const p = [Math.cos(a) * R, OC[1] + (k % 2 ? 0.45 : -0.2), OC[2] + Math.sin(a) * R];
  if (k === 1) TAB = p;
  const t = frame(orb, p, [0, Math.atan2(-Math.cos(a), -Math.sin(a)), 0]);
  put(t, box(0.95, 1.35, 0.24), JADE, [0, 0, 0]);
  put(t, box(1.05, 0.12, 0.3), GOLD, [0, 0.72, 0]);
  put(t, box(1.05, 0.12, 0.3), GOLD, [0, -0.72, 0]);
  // an ape-face glyph: a staring diamond eye over a zig-zag fang mouth
  put(t, box(0.42, 0.42, 0.28), GJ, [0, 0.22, 0], [0, 0, Math.PI / 4]);
  put(t, box(0.24, 0.24, 0.3), JADE2, [0, 0.22, 0], [0, 0, Math.PI / 4]);
  [-0.24, -0.08, 0.08, 0.24].forEach((x, i) => put(t, box(0.1, 0.24, 0.28), GJ, [x, -0.32, 0], [0, 0, i % 2 ? 0.6 : -0.6]));
  spike(t, [0, 0.78, 0], [0, 1, 0], 0.45, 0.16, GOLD2, 4);
}

// ================= VFX (6) =================
const MOUTH = [0, JY - 0.1, JZ - 1.0];
fx('Head', MOUTH, 'flame', { color: 0x3dffa8, color2: 0xe6fff4, rate: 14, size: [0.45, 0.05], speed: [0.8, 1.6], spread: 20, accel: [0, 1.2, -0.4], light: 6 });
fx('body', [0, 6.4, 1.2], 'souls', { color: 0x3dffa8, color2: 0x0f6a44, rate: 10, size: [0.38, 0], spread: 40, light: 6 });
fx('body', [0, 5.0, 0.2], 'aura', { onPart: true, color: 0x2aff9a, color2: 0x04200f, rate: 4, size: [1.5, 2.4] });
fx('LegFN', [-2.85, 0.2, -2.3], 'smoke', { color: 0x4a5a46, color2: 0x1e241c, rate: 4, size: [0.5, 1.6] });
fx('LegFP', [2.85, 0.2, -2.3], 'smoke', { color: 0x4a5a46, color2: 0x1e241c, rate: 4, size: [0.5, 1.6] });
fx('Shrine', TAB, 'glitter', { color: 0xffd34a, color2: 0x3dffa8, rate: 10, spread: 180, light: 4 });

// ================= ITS OWN TRICKS =================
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
