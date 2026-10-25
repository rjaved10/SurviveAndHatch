// META {"name":"TabMoney","rarity":"Common","egg":"Meadow","anim":"None","accent":"#5ad24a","bg":"#1a1a24","cam":[0,1.4,-6],"look":[0,0.9,0]}
// ==== MODEL START
// SHOP SIDE TAB "Money" - BLOCK-BUILT: two stacks of green paper money, each tied with a yellow paper band
// (a "$" on it), a third stack leaning on them, and two gold coins in front.
const BILL = S(0x6fd25a), BILL2 = S(0x47a83a), EDGE = S(0xe6f5d8), BAND = S(0xffd23a), BAND2 = S(0xc99a14);
const INK = P(0x2c6b22), COIN = S(0xffcf3a), COIN_L = S(0xffe98a);
const stack = (x, y, z, n, rotY) => {
  const s = new T.Group(); s.position.set(x, y, z); s.rotation.y = rotY || 0; root.add(s);
  for (let k = 0; k < n; k++) {
    put(s, box(2.2, 0.15, 1.1), k % 2 ? BILL2 : BILL, [(k % 3 - 1) * 0.03, 0.08 + k * 0.16, 0]); // bills (tiny offsets: a messy stack)
    put(s, box(2.16, 0.04, 1.06), EDGE, [(k % 3 - 1) * 0.03, 0.12 + k * 0.16, 0]); // the paper edge line
  }
  const top = 0.16 * n;
  put(s, box(2.0, 0.04, 0.9), BILL2, [0, top + 0.01, 0]); // top bill's dark frame
  put(s, box(1.7, 0.05, 0.7), BILL, [0, top + 0.03, 0]);
  put(s, box(0.36, 0.06, 0.36), INK, [0, top + 0.05, 0], [0, Math.PI / 4, 0]); // the round portrait spot
  put(s, box(0.44, top + 0.08, 1.16), BAND, [0, top / 2 + 0.02, 0]); // the paper band
  put(s, box(0.06, 0.26, 0.04), BAND2, [0, top / 2 + 0.02, -0.6]); // "$" on the band
  put(s, box(0.22, 0.05, 0.04), BAND2, [0, top / 2 + 0.12, -0.6]);
  put(s, box(0.22, 0.05, 0.04), BAND2, [0, top / 2 - 0.08, -0.6]);
};
stack(0.45, 0, 0.5, 7, 0.08);
stack(-0.5, 0, -0.2, 5, -0.12);
// (an 8-sided coin standing up facing the viewer, a lighter raised face, a darker "$" bar)
const COIN2 = S(0xc98a10);
const coin = (x, y, z, r) => {
  put(root, new T.CylinderGeometry(0.36, 0.36, 0.14, 8), COIN, [x, y, z], [Math.PI / 2, 0, r]);
  put(root, new T.CylinderGeometry(0.26, 0.26, 0.06, 8), COIN_L, [x, y, z - 0.08], [Math.PI / 2, 0, r]);
  put(root, box(0.07, 0.3, 0.04), COIN2, [x, y, z - 0.12], [0, 0, r]);
};
coin(0.95, 0.38, -0.85, 0.2);
coin(-1.15, 0.38, -0.95, -0.25);
// ==== MODEL END
