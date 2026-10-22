"""The Portal Hall arches' stage themes (used by bosses/make_arches.py). Each sculpts onto the shared frame - pillars at
x +-8.9 (4.8 wide: outer faces x +-11.3, front z -2.4), keystone top y 33.8: a BIG crown on top, things climbing the
pillars, a cluster at each foot - bold enough to read from across the plaza (owner: "this hall looks very bad tbh")."""

THEMES = {
    "desert": r"""// DESERT: a blazing sun on top, giant cacti at its feet, sand dunes on the plinths
put(ARCH, new T.CylinderGeometry(3.8, 3.8, 1.0, 20), AC2S, [0, 38.6, 0], [Math.PI / 2, 0, 0]);
put(ARCH, new T.CylinderGeometry(2.6, 2.6, 1.2, 20), ACS, [0, 38.6, -0.2], [Math.PI / 2, 0, 0]);
for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2; const b = put(ARCH, box(1.1, 2.6, 0.8), k % 2 ? ACS : AC2S, [Math.cos(t) * 5.4, 38.6 + Math.sin(t) * 5.4, 0]); b.rotation.z = t - Math.PI / 2; }
[-1, 1].forEach((sd) => { const G2 = S(0x3e9a3a), G3 = S(0x56b84a);
  limb(ARCH, [sd * 15.2, 0, -1], [sd * 15.2, 11, -1], 1.5, 1.3, G2, 8);
  limb(ARCH, [sd * 15.2, 5.5, -1], [sd * 17.6, 6.6, -1], 0.85, 0.85, G3, 6); limb(ARCH, [sd * 17.6, 6.6, -1], [sd * 17.6, 10, -1], 0.85, 0.75, G3, 6);
  limb(ARCH, [sd * 15.2, 7.5, -1], [sd * 13.2, 8.4, -1], 0.75, 0.75, G3, 6); limb(ARCH, [sd * 13.2, 8.4, -1], [sd * 13.2, 11, -1], 0.75, 0.65, G3, 6);
  put(ARCH, ball(0.7, 1), S(0xff6a9a), [sd * 15.2, 11.5, -1]);
  put(ARCH, blob(4.6, 1.4, 4.0, 1), S(0xf0d090), [sd * 10.6, 0.5, -3.0]); });""",
    "ice": r"""// FROZEN: a tall crown of ice crystals, icicles dripping off the arch, snow caps, ice clusters at its feet
for (let k = -3; k <= 3; k++) spike(ARCH, [k * 1.7, 33.6, 0], [k * 0.28, 1, 0], 8.6 - Math.abs(k) * 1.7, 1.3, k % 2 ? ACS : AC2S, 5);
for (let k = 1; k < 10; k++) { const t = Math.PI * k / 10; spike(ARCH, [Math.cos(t) * 6.4, 20.6 + Math.sin(t) * 6.4, -2.0], [0, -1, 0], 1.8 + (k % 3) * 0.9, 0.5, WH, 4); }
[-1, 1].forEach((sd) => { put(ARCH, blob(3.6, 1.2, 3.6, 1), S(0xffffff), [sd * 8.9, 21.3, 0]); put(ARCH, blob(4.4, 1.2, 4.2, 1), S(0xffffff), [sd * 10.6, 0.5, -2.6]);
  [[0, 8.0, 1.8], [1.5, 5.6, 1.3], [-1.4, 5.0, 1.2]].forEach(([dz, h, w], i) => spike(ARCH, [sd * (12.8 + Math.abs(dz) * 0.4), 0, -1 + dz], [sd * 0.4, 1, dz * 0.15], h, w, i % 2 ? AC2S : ACS, 5)); });""",
    "lava": r"""// VOLCANO: an erupting volcano on top, lava pouring down the front of the pillars, glowing rocks + flames at its feet
put(ARCH, new T.CylinderGeometry(1.8, 5.0, 5.0, 12), S(0x3a2622), [0, 36.3, 0]);
put(ARCH, new T.CylinderGeometry(1.9, 1.9, 0.4, 12), AC, [0, 38.9, 0]);
for (let k = -2; k <= 2; k++) spike(ARCH, [k * 0.8, 38.9, 0], [k * 0.35, 1, 0], 5.0 - Math.abs(k) * 1.2, 0.9, k % 2 ? AC : AC2, 5);
[-1, 1].forEach((sd) => { put(ARCH, box(1.2, 11, 0.4), AC, [sd * 8.4, 13.6, -2.5]); put(ARCH, ball(0.9, 1), AC, [sd * 8.4, 7.8, -2.5]); put(ARCH, box(0.9, 7, 0.4), AC2, [sd * 9.6, 17.4, -2.5]);
  put(ARCH, blob(3.2, 2.2, 2.8, 0), S(0x2a1c18), [sd * 13.6, 1.4, -1.6]); put(ARCH, box(2.4, 0.4, 0.3), AC, [sd * 13.6, 2.2, -4.3], [0, 0, 0.4]);
  for (let k = 0; k < 3; k++) spike(ARCH, [sd * (12.0 + k * 1.3), 0.4, -3.4 + k * 0.8], [0, 1, 0], 4.2 - k * 0.9, 0.9, k % 2 ? AC2 : AC, 5); });""",
    "storm": r"""// STORM: a big thundercloud on top, huge lightning bolts striking down beside the pillars, glowing gems
[[-3.6, 37.0, 3.0], [0, 38.4, 3.8], [3.6, 37.0, 3.0], [-1.8, 35.4, 2.8], [1.8, 35.4, 2.8], [-5.4, 35.6, 2.2], [5.4, 35.6, 2.2]].forEach(([x, y, r]) => put(ARCH, ball(r, 1), S(0x60688a), [x, y, 0]));
[-1, 1].forEach((sd) => { [[0, 1.2], [1, -1.2], [2, 1.2], [3, -1.2]].forEach(([i, dx]) => { const b = put(ARCH, box(1.3, 4.6, 0.8), i % 2 ? AC2 : AC, [sd * (14.0 + dx), 30.0 - i * 4.0, -1.0]); b.rotation.z = dx * 0.45; });
  [7.0, 11.2, 15.4].forEach((y, i) => put(ARCH, new T.OctahedronGeometry(0.9, 0), i % 2 ? AC2 : AC, [sd * 8.9, y, -2.6])); });""",
    "cosmic": r"""// COSMIC: a ringed planet on top, a moon, big stars studding the pillars, a comet streaking past
put(ARCH, ball(3.4, 2), AC2S, [0, 38.6, 0]);
put(ARCH, new T.TorusGeometry(5.6, 0.45, 6, 32), AC, [0, 38.6, 0], [Math.PI / 2 - 0.45, 0, 0.35]);
put(ARCH, ball(1.2, 2), S(0xe8e0ff), [5.6, 42.0, 0]);
[-1, 1].forEach((sd) => { [[8.9, 6], [8.9, 11], [8.9, 16]].forEach(([x, y], i) => put(ARCH, new T.OctahedronGeometry(0.9 + (i % 2) * 0.3, 0), i % 2 ? WH : AC2, [sd * x, y, -2.6]));
  [[13.4, 4, 1.0], [14.6, 12, 0.7], [13.2, 20, 0.85]].forEach(([x, y, r]) => put(ARCH, new T.OctahedronGeometry(r, 0), WH, [sd * x, y, -1])); });
spike(ARCH, [-10, 33, -1.5], [-1, 0.45, 0], 6.0, 0.8, AC2, 4); put(ARCH, ball(1.0, 1), WH, [-10, 33, -1.5]);""",
    "jungle": r"""// JUNGLE: a huge leafy crown on top, thick vines wrapping the pillars with big flowers, giant ferns at its feet
for (let k = 0; k < 9; k++) { const t = (k / 8 - 0.5) * 2.8; const b = put(ARCH, box(2.2, 6.4, 0.5), k % 2 ? S(0x3aa040) : S(0x5ac850), [Math.sin(t) * 3.4, 36.6 + Math.cos(t) * 1.6, 0]); b.rotation.z = -t; }
put(ARCH, ball(1.2, 1), S(0xff5a8a), [0, 35.6, -1.6]);
[-1, 1].forEach((sd) => { for (let k = 0; k < 8; k++) { const y = 3.4 + k * 2.2, a = k * 1.25; put(ARCH, box(0.8, 2.6, 0.8), S(0x2f8a3a), [sd * 8.9 + Math.cos(a) * 2.75, y, Math.sin(a) * 2.75], [0.4, 0, 0.5]); if (k % 2 === 0) put(ARCH, ball(0.75, 1), k % 4 ? S(0xff7ab0) : S(0xffd24a), [sd * 8.9 + Math.cos(a) * 2.95, y + 1.0, Math.sin(a) * 2.95]); }
  for (let k = 0; k < 4; k++) { const b = put(ARCH, box(1.0, 6.0, 2.4), S(0x4ab448), [sd * (13.0 + k * 1.1), 2.6, -2.2 + k * 1.4]); b.rotation.z = sd * (0.35 + k * 0.18); } });""",
    "abyss": r"""// ABYSS: a giant clam shell on top holding a glowing pearl, big coral branches up the pillars, bubbles, starfish
put(ARCH, new T.SphereGeometry(5.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), S(0xf0b8a8), [0, 34.4, 0.6], [-0.55, 0, 0]);
put(ARCH, new T.SphereGeometry(5.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), S(0xe8a090), [0, 34.0, 0.4], [Math.PI + 0.2, 0, 0]);
put(ARCH, ball(1.7, 2), WH, [0, 35.0, -1.6]);
[-1, 1].forEach((sd) => { [[0, 3.5], [0.9, 8.5], [-0.7, 13.5], [0.3, 18]].forEach(([dz, y], i) => { spike(ARCH, [sd * 11.0, y, -0.6 + dz], [sd * 1, 0.7, 0], 3.6, 0.65, i % 2 ? S(0xff7a8a) : S(0xff9a5a), 5); spike(ARCH, [sd * 12.6, y + 1.6, -0.6 + dz], [sd * 0.3, 1, 0], 1.8, 0.4, i % 2 ? S(0xff9a5a) : S(0xff7a8a), 5); });
  [[13.6, 22, 1.0], [14.8, 26, 0.7], [13.4, 30, 0.55], [15.0, 33, 0.4]].forEach(([x, y, r]) => put(ARCH, ball(r, 1), AC2, [sd * x, y, -1]));
  put(ARCH, new T.CylinderGeometry(1.4, 1.4, 0.5, 5), S(0xff8a4a), [sd * 11.4, 0.4, -3.6]); });""",
    "candy": r"""// CANDY: a giant swirl lollipop on top, candy-cane stripes on the pillars, gumdrops + a candy cane at its feet
put(ARCH, new T.CylinderGeometry(4.4, 4.4, 1.0, 28), S(0xffffff), [0, 40.2, 0], [Math.PI / 2, 0, 0]);
for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; const b = put(ARCH, box(4.0, 1.0, 1.2), k % 2 ? ACS : AC2S, [Math.cos(t) * 2.0, 40.2 + Math.sin(t) * 2.0, 0]); b.rotation.z = t + 0.6; }
put(ARCH, box(0.8, 5.0, 0.8), S(0xffffff), [0, 35.6, 0]);
[-1, 1].forEach((sd) => { for (let k = 0; k < 6; k++) put(ARCH, box(5.1, 0.9, 5.1), ACS, [sd * 8.9, 4.0 + k * 2.6, 0], [0, 0, sd * 0.25]);
  [[13.0, 0, ACS, 2.2], [15.6, 1.8, AC2S, 1.8], [13.4, 3.4, S(0xffd24a), 1.5]].forEach(([x, dz, c, r]) => put(ARCH, blob(r, r * 1.1, r, 1), c, [sd * x, r, -1.6 + dz]));
  limb(ARCH, [sd * 12.0, 0, 2.0], [sd * 12.0, 9, 2.0], 0.7, 0.7, S(0xffffff), 6); limb(ARCH, [sd * 12.0, 9, 2.0], [sd * 13.8, 10.6, 2.0], 0.7, 0.7, ACS, 6); });""",
    "crystal": r"""// CRYSTAL: big pink + lilac + cyan crystal clusters bursting off the top, the capitals + the pillars' feet
for (let k = -3; k <= 3; k++) spike(ARCH, [k * 1.7, 33.6, 0], [k * 0.28, 1, 0], 9.0 - Math.abs(k) * 1.8, 1.4, [AC2S, ACS, S(0xff9ae8)][(k + 6) % 3], 5);
[-1, 1].forEach((sd) => { [[0, 9.0, 2.0], [1.6, 6.4, 1.5], [-1.5, 5.6, 1.4], [0.6, 4.0, 1.1]].forEach(([dz, h, w], i) => spike(ARCH, [sd * (12.6 + Math.abs(dz) * 0.4), 0, -1 + dz], [sd * 0.4, 1, dz * 0.15], h, w, [ACS, AC2S, S(0xff9ae8), ACS][i], 5));
  [[0, 3.6, 1.0], [1, 2.6, 0.8]].forEach(([i, h, w]) => spike(ARCH, [sd * (10.6 + i), 20.8, -0.5 + i], [sd * 0.6, 1, 0], h, w, i ? AC2S : S(0xff9ae8), 5));
  [6, 11, 16].forEach((y, i) => put(ARCH, new T.OctahedronGeometry(0.8, 0), i % 2 ? AC2 : AC, [sd * 8.9, y, -2.6])); });""",
    "waste": r"""// WASTELAND: a big leaking toxic barrel on top, hazard stripes, glowing slime pouring down, a tyre + barrels at its feet
put(ARCH, new T.CylinderGeometry(2.8, 2.8, 5.6, 16), S(0xe0b02a), [0, 36.6, 0]);
[34.6, 38.6].forEach((y) => put(ARCH, new T.TorusGeometry(2.82, 0.2, 4, 16), S(0x7a4420), [0, y, 0], [Math.PI / 2, 0, 0]));
put(ARCH, blob(2.2, 0.8, 2.2, 1), AC, [0, 39.6, 0]);
put(ARCH, box(1.1, 4, 0.4), AC, [-1.0, 36, -2.9]); put(ARCH, ball(0.8, 1), AC, [-1.0, 33.8, -2.9]);
[-1, 1].forEach((sd) => { for (let k = 0; k < 5; k++) put(ARCH, box(5.0, 0.9, 5.0), k % 2 ? S(0x1a1a1a) : S(0xffd02a), [sd * 8.9, 3.6 + k * 1.0, 0]);
  put(ARCH, box(1.0, 8, 0.4), AC, [sd * 8.0, 19.4, -2.6]); put(ARCH, ball(0.9, 1), AC, [sd * 8.0, 15.2, -2.6]);
  put(ARCH, new T.CylinderGeometry(1.6, 1.6, 3.4, 12), S(0xc8902a), [sd * 13.6, 1.7, -1.2]); put(ARCH, ball(0.6, 1), AC, [sd * 13.6, 3.5, -1.2]); });
put(ARCH, new T.TorusGeometry(2.0, 0.8, 6, 14), S(0x2a2a2a), [-14.4, 1.8, 2.2], [1.2, 0.3, 0]);""",
    "shadow": r"""// SHADOW: a big horned skull on top with glowing eyes, black spikes up the pillars, violet flames at its feet
put(ARCH, box(5.0, 4.4, 4.4), S(0xe8e0f0), [0, 36.2, 0]);
put(ARCH, box(3.6, 1.4, 3.8), S(0xd0c8e0), [0, 33.6, -0.2]);
for (let k = 0; k < 4; k++) put(ARCH, box(0.5, 0.8, 0.2), S(0x241c34), [-1.1 + k * 0.73, 33.5, -2.15]);
[-1, 1].forEach((sd) => { put(ARCH, box(1.3, 1.1, 0.4), AC2, [sd * 1.1, 36.6, -2.25]); spike(ARCH, [sd * 2.5, 37.6, 0], [sd * 1, 0.9, 0], 4.0, 0.8, S(0x2a2238), 4);
  for (let k = 0; k < 5; k++) spike(ARCH, [sd * 11.2, 4 + k * 3.6, -0.4], [sd * 1, 0.35, 0], 2.6, 0.7, S(0x120c1c), 4);
  for (let k = 0; k < 4; k++) spike(ARCH, [sd * (12.4 + k * 1.1), 0, -2.0 + k * 1.0], [0, 1, 0], 5.0 - k * 0.9, 0.95, k % 2 ? AC : AC2, 5); });""",
    "grand": r"""// THE GRAND PORTAL (the one portal in the hub - owner: "we have super limited space in the hub"): a golden crown
// set with a gem in EVERY stage's colour, gold filigree up the pillars, a big glowing gem on each foot
const STAGE_GEMS = [0xffc85a, 0x7fd8ff, 0xff6a2a, 0xffe05a, 0xb07aff, 0x4ad36a, 0x3ab4f0, 0xff6fb4, 0xc88aff, 0x9ad23a, 0x9a4aff];
put(ARCH, new T.CylinderGeometry(5.6, 5.0, 2.0, 22), S(0xe8b83a), [0, 35.0, 0]);
for (let k = 0; k < 11; k++) { const t = k / 11 * Math.PI * 2; const p = [Math.cos(t) * 5.0, 36.4, Math.sin(t) * 5.0];
  spike(ARCH, p, [Math.cos(t) * 0.2, 1, Math.sin(t) * 0.2], 2.6 + (k % 2) * 1.2, 0.6, S(0xf2c84a), 4);
  put(ARCH, new T.OctahedronGeometry(0.7, 0), G(STAGE_GEMS[k]), [Math.cos(t) * 5.3, 35.0, Math.sin(t) * 5.3]); }
put(ARCH, new T.OctahedronGeometry(1.6, 0), WH, [0, 39.6, 0]);
[-1, 1].forEach((sd) => { for (let k = 0; k < 4; k++) put(ARCH, new T.OctahedronGeometry(0.75, 0), G(STAGE_GEMS[(k * 3 + (sd > 0 ? 1 : 0)) % 11]), [sd * 8.9, 4.6 + k * 4.0, -2.6]);
  put(ARCH, new T.TorusGeometry(1.2, 0.25, 6, 16), S(0xf2c84a), [sd * 8.9, 11.2, -2.6]);
  put(ARCH, new T.OctahedronGeometry(1.8, 0), AC2, [sd * 12.8, 2.4, -1.2]); put(ARCH, blob(2.4, 0.8, 2.4, 1), S(0xe8b83a), [sd * 12.8, 0.4, -1.2]); });""",
}
