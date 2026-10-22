// META {"name":"Living Geode","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff9ae8","bg":"#101428","cam":[-30,13,-34],"look":[0,9,0]}
// ==== MODEL START
// CRYSTAL'S DISASTER, redesigned (owner: "everything from now on 10000x cooler"; it was "CRYSTAL QUAKE" - renamed
// LIVING GEODE, a creature): a huge rolling GEODE - a rough grey rock ball, cracked wide open across its front like a
// mouth, its insides a glittering cave of purple, pink + cyan crystals. Its face is a NERVOUS wreck (the only scaredy
// disaster): wobbly worried brows, big wet eyes darting sideways, a crooked shaky smile, sweat drops - it can't stop
// itself rolling. Crystals burst out of cracks all over its shell. Round it (Spin): crystal shards + sparkles. Faces -Z.
const ROCK = S(0x7a7480), ROCK2 = S(0x5f5a66), ROCK3 = S(0x9a94a0), RIM = S(0xe8e0ee), CAVE = S(0x3a1a66);
const C1 = G(0xc77dff), C2 = G(0xff9ae8), C3 = G(0x8ff7ff), C4 = G(0xffffff), EYEW = P(0xffffff), PUP = P(0x14081a), SWEAT = G(0x9fd8ff), DARK = P(0x14081a);
const BODY = bone('Body', null, [0, 8, 0]);
const SPIN = bone('Spin', null, [0, 8, 0]);
const C = [0, 8, 0], R = 7.4;
// ---- the rock SHELL: a rough ball, lumpy plates on it, crystals bursting out of cracks
const W = 1.35; // the opening's width (radians): a wedge cracked out of the front, top to bottom
put(BODY, new T.SphereGeometry(R, 20, 14, Math.PI * 1.5 + W / 2, Math.PI * 2 - W), ROCK, C); // the shell, open at the front
put(BODY, ball(R * 0.9, 1), CAVE, C); // the dark crystal cave inside it (seen through the opening)
for (let i = 0; i < 22; i++) { // lumpy rock plates all over (not on the front opening)
  const y = 1 - (i + 0.5) / 22 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  const d = [Math.cos(a) * r, y, Math.sin(a) * r];
  if (Math.atan2(-d[2], Math.abs(d[0]) + 1e-6) > Math.PI / 2 - W / 2 - 0.25 && d[2] < 0) continue; // (not over the opening)
  const p = put(BODY, blob(1.9, 1.5, 0.7, 0), i % 3 ? ROCK2 : ROCK3, [C[0] + d[0] * R, C[1] + d[1] * R, C[2] + d[2] * R]);
  p.lookAt(C[0] + d[0] * 30, C[1] + d[1] * 30, C[2] + d[2] * 30);
}
[[0.7, 0.55, 0.45], [-0.75, 0.5, 0.42], [0.2, 0.92, 0.33], [0.85, -0.2, 0.5], [-0.6, -0.4, 0.7], [0.1, 0.4, 0.92]].forEach((d, i) => { // crystal clusters out of cracks in the shell
  const L = Math.hypot(d[0], d[1], d[2]), n = [d[0] / L, d[1] / L, d[2] / L];
  [0, 0.5, -0.5].forEach((o, k) => {
    const base = [C[0] + n[0] * (R - 0.4) + o * n[2], C[1] + n[1] * (R - 0.4), C[2] + n[2] * (R - 0.4) - o * n[0]];
    spike(BODY, base, [n[0] + o * 0.4, n[1] + 0.2, n[2]], 2.4 - Math.abs(o) * 1.2, 0.6, [C1, C2, C3][(i + k) % 3], 5);
  });
});
// ---- the OPENING: crystals lining its two cracked edges, pointing inward
[-1, 1].forEach((sd) => {
  for (let k = 0; k < 7; k++) {
    const th = 0.5 + k * 0.35, ph = Math.PI / 2 - W / 2; // along the wedge's edge
    const p = [sd * R * Math.sin(th) * Math.cos(ph), 8 + R * Math.cos(th), -R * Math.sin(th) * Math.sin(ph)];
    spike(BODY, p, [-sd * 1, 0.1, -0.2], 1.4 + (k % 3) * 0.4, 0.5, [C1, C2, C3, C4][k % 4], 5);
  }
});
// ---- the NERVOUS FACE, inside the opening: big wet eyes darting sideways, wobbly worried brows, a crooked shaky grin, sweat
[-1, 1].forEach((sd) => {
  put(BODY, box(2.0, 2.2, 0.4), EYEW, [sd * 1.6, 9.4, -R * 0.9 - 0.2]); // eyes (thick)
  put(BODY, box(0.9, 1.1, 0.12), PUP, [sd * 1.6 + 0.55, 9.2, -R * 0.9 - 0.45]); // pupils darting to the side (both look right)
  put(BODY, box(0.32, 0.32, 0.08), C4, [sd * 1.6 + 0.85, 9.6, -R * 0.9 - 0.53]); // wet shine
  [0, 1].forEach((k) => put(BODY, box(0.8, 0.26, 0.2), DARK, [sd * (1.0 + k * 0.75), 11.0 + (k ? 0.25 : -0.05) * (sd > 0 ? 1 : 1), -R * 0.9 - 0.2], [0, 0, sd * (k ? -0.45 : 0.4)])); // a wobbly worried brow (up in the middle)
});
for (let k = 0; k < 6; k++) put(BODY, box(0.62, 0.22, 0.2), DARK, [-1.6 + k * 0.62, 6.4 + (k % 2 ? 0.14 : -0.14) + k * 0.05, -R * 0.9 - 0.2], [0, 0, k % 2 ? 0.4 : -0.4]); // a crooked, shaky zig-zag smile
[[3.6, 10.8], [-3.4, 11.4], [3.2, 9.0]].forEach(([x, y], i) => { const s = put(BODY, ball(0.32 - i * 0.05, 1), SWEAT, [x, y, -R * 0.9 - 0.3]); s.scale.set(0.8, 1.3, 0.6); }); // sweat drops
// ---- SPIN: crystal shards + sparkles orbiting
for (let k = 0; k < 9; k++) {
  const a = k / 9 * Math.PI * 2, r = 11, y = 5 + (k % 3) * 3;
  const g = put(SPIN, new T.OctahedronGeometry(0.8, 0), [C1, C2, C3][k % 3], [Math.cos(a) * r, y, Math.sin(a) * r]); g.scale.set(0.6, 1.6, 0.6); g.rotation.set(0.4, a, 0.3);
}
for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + 0.3; put(SPIN, box(0.3, 0.3, 0.3), C4, [Math.cos(a) * 9, 3 + (k * 5) % 11, Math.sin(a) * 9]); }
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, e: 'l', b: { Spin: [0, 0, 0] } }, { t: 1, e: 'l', b: { Spin: [0, 180, 0] } }] });
// ==== MODEL END
