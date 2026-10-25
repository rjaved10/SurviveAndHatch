// META {"name":"HudShop","rarity":"Common","egg":"Meadow","anim":"None","accent":"#5ad24a","bg":"#1a1a24","cam":[0,1.4,-6],"look":[0,1.0,0]}
// ==== MODEL START
// HUD SHOP ICON (owner: "this is supposed to be a shopping cart with money in it") - BLOCK-BUILT: a red shopping
// cart (open basket of bars, push handle on the right, black wheels) piled high with green cash and gold coins.
const RED = S(0xff3b3b), RED2 = S(0xc91f2a), STEEL = S(0xd6dce6), DARK = S(0x2a2d36), HUB = S(0x9aa2b0);
const BILL = S(0x6fd25a), BILL2 = S(0x47a83a), EDGE = S(0xe6f5d8), BAND = S(0xffd23a);
const COIN = S(0xffcf3a), COIN_L = S(0xffe98a), COIN2 = S(0xc98a10);
// basket: floor, then the four walls as a frame of rails + posts (gaps between, so it reads as a cart)
const X0 = -1.3, X1 = 1.1, Y0 = 0.75, Y1 = 1.95, Z = 0.8;
put(root, box(X1 - X0, 0.12, Z * 2), RED2, [(X0 + X1) / 2, Y0, 0]);
[Y0 + 0.4, Y0 + 0.8, Y1].forEach((y, k) => {
  const M = k === 2 ? RED : RED2;
  put(root, box(X1 - X0 + 0.12, 0.12, 0.12), M, [(X0 + X1) / 2, y, -Z]); // front rail
  put(root, box(X1 - X0 + 0.12, 0.12, 0.12), M, [(X0 + X1) / 2, y, Z]); // back rail
  put(root, box(0.12, 0.12, Z * 2), M, [X0, y, 0]); // side rails
  put(root, box(0.12, 0.12, Z * 2), M, [X1, y, 0]);
});
for (let i = 0; i <= 6; i++) {
  const x = X0 + ((X1 - X0) * i) / 6;
  put(root, box(0.1, Y1 - Y0, 0.1), RED, [x, (Y0 + Y1) / 2, -Z]);
  put(root, box(0.1, Y1 - Y0, 0.1), RED, [x, (Y0 + Y1) / 2, Z]);
}
[-0.4, 0, 0.4].forEach((z) => {
  put(root, box(0.1, Y1 - Y0, 0.1), RED, [X0, (Y0 + Y1) / 2, z]);
  put(root, box(0.1, Y1 - Y0, 0.1), RED, [X1, (Y0 + Y1) / 2, z]);
});
// push handle: two arms back and up from the basket, a white grip bar across
put(root, box(0.7, 0.12, 0.12), STEEL, [X1 + 0.3, Y1 + 0.18, -Z + 0.05], [0, 0, 0.5]);
put(root, box(0.7, 0.12, 0.12), STEEL, [X1 + 0.3, Y1 + 0.18, Z - 0.05], [0, 0, 0.5]);
put(root, box(0.2, 0.2, Z * 2 + 0.1), S(0xffffff), [X1 + 0.6, Y1 + 0.34, 0]);
// chassis + wheels
put(root, box(X1 - X0 - 0.2, 0.1, 0.1), STEEL, [(X0 + X1) / 2, 0.45, -Z + 0.1]);
put(root, box(X1 - X0 - 0.2, 0.1, 0.1), STEEL, [(X0 + X1) / 2, 0.45, Z - 0.1]);
[[X0 + 0.25, -Z + 0.1], [X1 - 0.25, -Z + 0.1], [X0 + 0.25, Z - 0.1], [X1 - 0.25, Z - 0.1]].forEach(([x, z]) => {
  put(root, box(0.08, 0.3, 0.08), STEEL, [x, 0.6, z]);
  put(root, new T.CylinderGeometry(0.24, 0.24, 0.18, 10), DARK, [x, 0.24, z], [Math.PI / 2, 0, 0]);
  put(root, new T.CylinderGeometry(0.1, 0.1, 0.2, 8), HUB, [x, 0.24, z], [Math.PI / 2, 0, 0]);
});
// the cash pile: bill bundles tilted every way, poking out over the rim, a band on each, coins on top
const bundle = (x, y, z, rx, ry, rz) => {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); root.add(g);
  put(g, box(1.2, 0.3, 0.6), BILL, [0, 0, 0]);
  put(g, box(1.16, 0.04, 0.56), EDGE, [0, 0.08, 0]);
  put(g, box(1.24, 0.06, 0.62), BILL2, [0, -0.14, 0]);
  put(g, box(0.26, 0.34, 0.64), BAND, [0, 0, 0]);
};
bundle(-0.7, 1.75, -0.2, 0.2, 0.3, 0.35);
bundle(0.2, 1.85, 0.25, -0.15, -0.4, -0.25);
bundle(-0.2, 2.15, -0.15, 0.3, 0.9, 0.15);
bundle(0.6, 2.05, -0.35, -0.2, 0.2, 0.5);
bundle(-0.9, 2.2, 0.3, 0.1, -0.7, -0.3);
bundle(0.0, 2.45, 0.1, -0.1, 0.4, -0.1);
const coin = (x, y, z, r) => {
  put(root, new T.CylinderGeometry(0.3, 0.3, 0.12, 8), COIN, [x, y, z], [Math.PI / 2, 0, r]);
  put(root, new T.CylinderGeometry(0.21, 0.21, 0.05, 8), COIN_L, [x, y, z - 0.07], [Math.PI / 2, 0, r]);
  put(root, box(0.06, 0.24, 0.04), COIN2, [x, y, z - 0.1], [0, 0, r]);
};
coin(-0.35, 2.6, -0.4, 0.3);
coin(0.55, 2.45, -0.75, -0.2);
coin(-1.0, 2.35, -0.6, 0.1);
// ==== MODEL END
