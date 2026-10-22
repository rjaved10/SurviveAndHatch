// META {"name":"Volcano Mountain","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#ff6a2a","bg":"#1a0e0a","cam":[-70,34,-80],"look":[0,18,0]}
// ==== MODEL START
// VOLCANO LANDMARK (owner: "we need more props and designs since each stage is bigger now" -> big landmarks, Volcano
// onward): an ERUPTING VOLCANO towering over the stage wall - a craggy dark cone of stacked rock, glowing lava rivers
// pouring down its flanks, a crater brimming with lava, fire + molten rocks bursting out of the top, cooled lava
// boulders round its foot. Faces -Z, ground y = 0, ~40 tall (scaled up in game).
const ROCK = S(0x3a2622), ROCK2 = S(0x2a1c18), ROCK3 = S(0x4a3430), ASH = S(0x5a4a44);
const LAVA = G(0xff6a2a), LAVA2 = G(0xffb03a), FIRE = G(0xffd86a);
const VOL = bone('Volcano', null, [0, 0, 0]);
// the cone: stacked, slightly twisted rock rings, rough lumps on the flanks
for (let k = 0; k < 8; k++) {
  const r0 = 24 - k * 2.7, r1 = 24 - (k + 1) * 2.7, h = 4.6;
  put(VOL, new T.CylinderGeometry(r1, r0, h, 9), k % 2 ? ROCK : ROCK2, [0, h / 2 + k * h, 0], [0, k * 0.35, 0]);
}
for (let k = 0; k < 14; k++) {
  const a = k * 2.4, y = 3 + (k % 7) * 4.6, r = 23.5 - (y / 4.6) * 2.7;
  put(VOL, blob(2.6, 2.0, 2.4, 0), k % 3 ? ROCK3 : ASH, [Math.cos(a) * r, y, Math.sin(a) * r]);
}
// the crater brimming with lava, its rim
put(VOL, new T.CylinderGeometry(4.6, 4.6, 0.6, 14), LAVA, [0, 36.6, 0]);
put(VOL, new T.TorusGeometry(5.0, 1.0, 6, 14), ROCK2, [0, 36.9, 0], [Math.PI / 2, 0, 0]);
// the ERUPTION: fire spikes + molten rocks flung out of the top
for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; spike(VOL, [Math.cos(a) * 1.8, 37, Math.sin(a) * 1.8], [Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35], 5 + (k % 3) * 2.2, 1.1, k % 2 ? LAVA : FIRE, 5); }
spike(VOL, [0, 37, 0], [0, 1, 0], 9, 1.6, LAVA2, 6);
[[-4, 46, -2], [3.6, 48, 1.4], [0.6, 50.5, -3], [-2.6, 44, 3]].forEach(([x, y, z], i) => { put(VOL, blob(1.2, 1.0, 1.1, 0), ROCK2, [x, y, z]); put(VOL, ball(0.6, 1), LAVA, [x, y - 1.1, z]); });
// LAVA RIVERS pouring down the front + sides (glowing strips following the slope)
[[0, -1], [0.9, -1], [-0.8, -0.6], [1, 0.4]].forEach(([dx, dz], i) => {
  const ang = Math.atan2(dz, dx);
  for (let k = 0; k < 7; k++) {
    const y = 35 - k * 5, r = (24 - (y / 4.6) * 2.7) + 0.4;
    const b = put(VOL, box(1.6 - k * 0.05, 5.4, 0.6), k % 2 ? LAVA : LAVA2, [Math.cos(ang) * r, y - 2.4, Math.sin(ang) * r]);
    b.rotation.set(0, -ang + Math.PI / 2, 0); b.rotateX(-0.5);
  }
});
// a lava pool + cooled boulders round its foot
put(VOL, blob(7, 0.6, 3, 1), LAVA, [0, 0.3, -24]);
[[-16, -18, 3.4], [18, -14, 3.0], [-21, 6, 2.6], [20, 10, 3.2]].forEach(([x, z, r]) => { put(VOL, blob(r, r * 0.8, r, 0), ROCK2, [x, r * 0.6, z]); put(VOL, box(r, 0.3, 0.3), LAVA, [x, r * 0.8, z - r * 0.9], [0, 0, 0.4]); });
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Volcano: [0, 0, 0] } }, { t: 1, b: { Volcano: [0, 0, 0] } }] });
// ==== MODEL END
