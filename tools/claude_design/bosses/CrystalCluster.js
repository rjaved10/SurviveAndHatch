// META {"name":"Crystal Cluster","rarity":"Common","egg":"Strike","anim":"Boss","accent":"#ff9ae8","bg":"#101428","cam":[-14,8,-16],"look":[0,4,0]}
// ==== MODEL START
// CRYSTAL'S SPIKES strike: a CLUSTER of big gem crystals bursting up out of the ground - a ring of tall hexagonal
// prisms leaning outward, a giant one in the middle, chunks of broken floor tipped up round its base. Ground y = 0.
const C1 = G(0xc77dff), C2 = G(0xff9ae8), C3 = G(0x8ff7ff), C4 = G(0xffffff), ROCK = S(0x6a6470), ROCK2 = S(0x524c58);
const CL = bone('Cluster', null, [0, 0, 0]);
const prism = (base, dir, len, r, mat) => { // a hexagonal crystal: a prism + a pointed tip
  const d = new T.Vector3(dir[0], dir[1], dir[2]).normalize();
  const mid = [base[0] + d.x * len * 0.4, base[1] + d.y * len * 0.4, base[2] + d.z * len * 0.4];
  const body = put(CL, new T.CylinderGeometry(r, r, len * 0.8, 6), mat, mid);
  body.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
  spike(CL, [base[0] + d.x * len * 0.8, base[1] + d.y * len * 0.8, base[2] + d.z * len * 0.8], dir, len * 0.3, r, mat, 6);
};
prism([0, 0, 0], [0, 1, 0], 9, 1.2, C3); // the giant middle one
for (let k = 0; k < 7; k++) {
  const a = k / 7 * Math.PI * 2, r = 2.2 + (k % 2) * 0.8;
  prism([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], 4.5 + (k % 3) * 1.4, 0.6 + (k % 2) * 0.15, [C1, C2, C4][k % 3]);
}
for (let k = 0; k < 8; k++) { // broken floor chunks tipped up round it
  const a = k / 8 * Math.PI * 2 + 0.2, r = 4.6;
  const ch = put(CL, box(1.8, 0.6, 1.4), k % 2 ? ROCK : ROCK2, [Math.cos(a) * r, 0.4, Math.sin(a) * r]);
  ch.rotation.set(0, -a, 0); ch.rotateX(-0.5);
}
anim('Idle', { dur: 1, loop: true, keys: [{ t: 0, b: {} }] });
// ==== MODEL END
