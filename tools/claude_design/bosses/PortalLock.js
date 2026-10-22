// META {"name":"Portal Lock","rarity":"Common","egg":"Disaster","anim":"Boss","accent":"#e8b83a","bg":"#141020","cam":[-14,16,-34],"look":[0,14,0]}
// ==== MODEL START
// THE GRAND PORTAL'S LOCK (owner: "u should actually make 3d chains and lock it up"): two heavy chains of real
// interlocking links crossing the arch's opening in an X, bolted to both pillars, a big chunky gold PADLOCK hanging
// where they cross (steel shackle, keyhole, rivets). Same design space as the arches (bosses/make_arches.py): the
// opening is x -6.5..6.5, y 0..27, the arch's front face z -2.4 - this sits just in front of it. Faces -Z.
const STEEL = S(0x8a8c98), STEEL2 = S(0x6a6c78), DARKS = S(0x4a4c58), GOLD = S(0xe8b83a), GOLD2 = S(0xc8962a), KEY = P(0x1a1420), RIV = S(0xfff0b0);
const LOCK = bone('Lock', null, [0, 0, 0]);
// a chain of links from a to b: each link a squashed ring, every other one turned 90 degrees so they interlock
const linkChain = (a, b) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), n = Math.floor(L / 1.25);
  const ang = Math.atan2(d[1], d[0]);
  for (let k = 0; k <= n; k++) {
    const u = k / n, p = [a[0] + d[0] * u, a[1] + d[1] * u, a[2] + d[2] * u];
    const ring = put(LOCK, new T.TorusGeometry(0.72, 0.24, 6, 12), k % 2 ? STEEL : STEEL2, p);
    ring.scale.set(1.35, 0.85, 1);
    ring.rotation.set(k % 2 ? Math.PI / 2 : 0, 0, ang);
    if (k % 2) ring.rotation.order = 'ZYX';
  }
};
const Z = -3.2;
linkChain([-6.6, 3.6, Z], [6.6, 22.4, Z - 0.5]);
linkChain([6.6, 3.6, Z - 0.5], [-6.6, 22.4, Z]);
// the bolts holding the chain ends into the pillars
[[-6.9, 3.6], [6.9, 3.6], [-6.9, 22.4], [6.9, 22.4]].forEach(([x, y]) => {
  put(LOCK, new T.CylinderGeometry(0.9, 0.9, 0.9, 10), DARKS, [x, y, Z + 0.4], [Math.PI / 2, 0, 0]);
  put(LOCK, new T.CylinderGeometry(0.5, 0.5, 0.5, 6), STEEL, [x, y, Z - 0.2], [Math.PI / 2, 0, 0]);
});
// the PADLOCK where the chains cross: a chunky gold body, a steel shackle looped through the chains, a keyhole
const LY = 11.6, LZ = Z - 1.2;
put(LOCK, box(4.6, 4.0, 1.8), GOLD, [0, LY, LZ]); // the body
put(LOCK, box(4.8, 0.5, 2.0), GOLD2, [0, LY + 1.9, LZ]); // its top rim
put(LOCK, box(4.8, 0.5, 2.0), GOLD2, [0, LY - 1.9, LZ]); // its bottom rim
const sh = put(LOCK, new T.TorusGeometry(1.5, 0.42, 8, 16, Math.PI), STEEL, [0, LY + 2.1, LZ]); // the shackle (a half ring)
put(LOCK, new T.CylinderGeometry(0.42, 0.42, 0.6, 8), STEEL, [-1.5, LY + 2.1, LZ]);
put(LOCK, new T.CylinderGeometry(0.42, 0.42, 0.6, 8), STEEL, [1.5, LY + 2.1, LZ]);
put(LOCK, new T.CylinderGeometry(0.55, 0.55, 0.3, 12), KEY, [0, LY + 0.4, LZ - 0.95], [Math.PI / 2, 0, 0]); // keyhole
put(LOCK, box(0.42, 1.1, 0.3), KEY, [0, LY - 0.5, LZ - 0.95]);
[[-1.8, 1.3], [1.8, 1.3], [-1.8, -1.3], [1.8, -1.3]].forEach(([x, y]) => put(LOCK, ball(0.22, 1), RIV, [x, LY + y, LZ - 0.95])); // rivets
anim('Idle', { dur: 2, loop: true, keys: [{ t: 0, b: { Lock: [0, 0, 0] } }, { t: 1, b: { Lock: [0, 0, 0] } }] });
// ==== MODEL END
