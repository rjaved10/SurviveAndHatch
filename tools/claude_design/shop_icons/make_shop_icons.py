"""python make_shop_icons.py [write]          -> shop_icons/<Key>.js (one block-built scene per shop icon)
python make_shop_icons.py build [Key ...]  -> export + sa_bake + render (Models/ShopIcons/<Key>/icon.png)
python make_shop_icons.py upload [Key ...] -> upload each icon.png as an Image (retries on 429), icon_upload.txt
python make_shop_icons.py finish           -> src/shared/ShopIcons.luau + PassIcons/<Key>.png + mockups/shop_icons.png

SHOP ICONS (owner: game-pass + cash + speed shop icons "in the same block-built 3D style as the pets and eggs"):
every icon is a little studded-block scene (BLOCK_GUIDE.md: boxes + slopes, S studded / P plain / G glow), exported
with pet_export.js, baked with sa_bake.py (bevels + stud normal map), then photographed by shop_render.py (front 3/4,
transparent). Tiers step up clearly: cash = bills -> stack -> pile -> sack + bars -> chest -> vault, speed = one
sneaker -> a pair -> a pile -> mythic winged shoe -> chest of shoes -> speed vault. No brand shoes, no logos."""
import glob
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
CD = os.path.dirname(HERE)
PROJ = os.path.abspath(os.path.join(CD, "..", ".."))
GAME = os.path.dirname(PROJ)
MODELS = os.path.join(GAME, "Models", "ShopIcons")
PASSDIR = os.path.join(GAME, "PassIcons")
LINEUP = os.path.join(PROJ, "mockups", "shop_icons.png")
LUAU = os.path.join(PROJ, "src", "shared", "ShopIcons.luau")
BLENDER = r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
UPLOAD = os.path.join(PROJ, "tools", "roblox_upload.py")

# ---------------------------------------------------------------------------------------------------------------------
# shared JS: palettes + builders (pasted inside every icon's MODEL block so pet_export.js / overlap_check.js see it)
LIB = r"""
const PI = Math.PI;
// a plain sub-group (local coords; pet_export bakes world matrices, so groups can be moved / turned / scaled)
const grp = (par, p, r, s) => {
  const g = new T.Group();
  g.position.set(p[0], p[1], p[2]);
  if (r) g.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0);
  if (s) g.scale.setScalar(s);
  par.add(g);
  return g;
};
// scale the whole scene so its biggest side is D, standing on y = 0 (studs come out the same size on every icon)
const fit = (D) => {
  root.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(root), sz = new T.Vector3();
  b.getSize(sz);
  const k = D / Math.max(sz.x, sz.y, sz.z);
  root.scale.setScalar(k);
  root.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k);
};
const GOLD = S(0xffc22e), GOLD_L = S(0xffe27a), GOLD_D = S(0xc98410);
const BILL = S(0x52c843), BILL_D = S(0x2f8f2a), BILL_L = S(0xc8f5a8), BAND = S(0xffd23a);
const WOOD = S(0xa0602c), WOOD_D = S(0x6a3a16), STEEL = S(0xb4bfcf), STEEL_D = S(0x5c6678), STEEL_L = S(0xe6ecf4);
const DARK = S(0x262a34), INK = P(0x14161c), WHITE = S(0xffffff);
// ---- CASH ----
// a bill standing up, facing -Z: green border, dark field, pale portrait panel + corner dots (both faces)
const billUp = (par, p, r) => {
  const g = grp(par, p, r);
  put(g, box(1.7, 0.85, 0.06), BILL, [0, 0, 0]);
  [-1, 1].forEach((f) => {
    put(g, box(1.46, 0.62, 0.04), BILL_D, [0, 0, f * 0.04]);
    put(g, box(0.46, 0.46, 0.04), BILL_L, [0, 0, f * 0.07]);
    [-1, 1].forEach((sx) => put(g, box(0.18, 0.18, 0.04), BILL_L, [sx * 0.52, 0, f * 0.07]));
  });
  return g;
};
// a banded STACK of bills lying flat (h tall): layer lines on every side, a top bill, a gold paper band
const stack = (par, p, r, h) => {
  h = h || 0.6;
  const g = grp(par, p, r);
  put(g, box(1.7, h, 0.85), BILL, [0, h / 2, 0]);
  for (let y = 0.12; y < h - 0.06; y += 0.14) {
    [-1, 1].forEach((f) => {
      put(g, box(0.2, 0.035, 0.03), BILL_L, [-0.71, y, f * 0.435]); // (front/back lines stop at the band)
      put(g, box(1.04, 0.035, 0.03), BILL_L, [0.29, y, f * 0.435]);
      put(g, box(0.03, 0.035, 0.78), BILL_L, [f * 0.86, y, 0]);
    });
  }
  put(g, box(0.12, 0.04, 0.64), BILL_D, [-0.66, h + 0.015, 0]); // the top bill, either side of the band
  put(g, box(0.96, 0.04, 0.64), BILL_D, [0.24, h + 0.015, 0]);
  put(g, box(0.4, 0.04, 0.4), BILL_L, [0.32, h + 0.045, 0]);
  put(g, box(0.34, h + 0.08, 0.91), BAND, [-0.42, h / 2 + 0.02, 0]);
  return g;
};
// a gold COIN standing on its edge facing -Z (octagon: the blocky way), a raised middle + a slot, both faces
const coin = (par, p, r, s) => {
  const g = grp(par, p, r, s);
  put(g, new T.CylinderGeometry(0.42, 0.42, 0.14, 8), GOLD, [0, 0, 0], [PI / 2, 0, 0]);
  [-1, 1].forEach((f) => {
    put(g, new T.CylinderGeometry(0.29, 0.29, 0.05, 8), GOLD_L, [0, 0, f * 0.085], [PI / 2, 0, 0]);
    put(g, box(0.09, 0.3, 0.04), GOLD_D, [0, 0, f * 0.125]);
  });
  return g;
};
// a GOLD BAR (stepped ingot)
const bar = (par, p, r) => {
  const g = grp(par, p, r);
  put(g, box(1.0, 0.26, 0.5), GOLD, [0, 0.13, 0]);
  put(g, box(0.8, 0.12, 0.34), GOLD_L, [0, 0.31, 0]);
  return g;
};
// a cut GEM (girdle + crown + pavilion steps), turned 45 deg so it reads as a diamond from the front
const gem = (par, p, s, A, B, C, ry) => {
  const g = grp(par, p, [0, ry ?? PI / 4, 0], s);
  put(g, box(1.0, 0.14, 1.0), A, [0, 0, 0]);
  put(g, box(0.78, 0.2, 0.78), B, [0, 0.17, 0]);
  put(g, box(0.52, 0.1, 0.52), C, [0, 0.31, 0]);
  [[0.84, -0.17], [0.64, -0.37], [0.42, -0.57], [0.2, -0.75]].forEach(([w, y], i) => put(g, box(w, 0.2, w), i % 2 ? A : B, [0, y, 0]));
  return g;
};
// a block LIGHTNING BOLT (in the XY plane, d deep), top at +y
const bolt = (par, p, r, s, M, d) => {
  const g = grp(par, p, r, s);
  d = d || 0.2;
  put(g, box(0.42, 1.1, d), M, [0.12, 0.62, 0], [0, 0, 0.42]);
  put(g, box(0.9, 0.3, d), M, [0.02, 0.06, 0]);
  put(g, box(0.42, 1.1, d), M, [-0.12, -0.5, 0], [0, 0, 0.42]);
  return g;
};
// a little 4-point SPARKLE (glow)
const sparkle = (par, p, s, M) => {
  const g = grp(par, p, [0, 0, 0], s);
  put(g, box(0.16, 0.7, 0.16), M, [0, 0, 0]);
  put(g, box(0.7, 0.16, 0.16), M, [0, 0, 0.002]);
  return g;
};
// ---- SNEAKER (no brand: no stripes / swooshes) seen from the side, toe at -X, sides at +-Z ----
// c = { main, dark, sole, mid, tread, accent, lace, inner, bolt (a G mat or null) }, o = { wing, wingF, wingT, bigWing }
const shoe = (par, p, r, s, c, o) => {
  o = o || {};
  const g = grp(par, p, r, s);
  put(g, box(3.0, 0.12, 1.28), c.tread, [0.2, 0.06, 0]);
  put(g, box(3.0, 0.3, 1.3), c.sole, [0.2, 0.27, 0]);
  [-1, 1].forEach((f) => put(g, box(2.9, 0.09, 0.04), c.mid, [0.2, 0.36, f * 0.665]));
  put(g, box(0.4, 0.34, 1.26), c.sole, [-1.45, 0.35, 0]);
  put(g, box(0.3, 0.3, 1.2), c.sole, [-1.72, 0.48, 0]);
  [[0.55, 1.0, 1.0], [-0.1, 0.62, 0.86], [-0.65, 0.5, 0.74], [-1.1, 0.45, 0.62], [-1.5, 0.36, 0.5]].forEach(([x, w, h]) =>
    put(g, box(w, h, 1.16), c.main, [x, 0.42 + h / 2, 0]));
  put(g, box(0.5, 0.16, 1.2), c.sole, [-1.3, 0.52, 0]);
  put(g, box(0.7, 1.15, 1.2), c.dark, [1.25, 1.0, 0]);
  put(g, box(0.22, 0.5, 0.5), c.accent, [1.66, 1.6, 0]);
  put(g, box(1.2, 0.36, 1.18), c.dark, [0.95, 1.62, 0]);
  put(g, box(1.24, 0.12, 1.22), c.sole, [0.95, 1.84, 0]);
  put(g, box(0.9, 0.1, 0.8), c.inner, [0.95, 1.9, 0]);
  put(g, box(0.3, 0.7, 0.8), c.dark, [0.3, 1.72, 0], [0, 0, 0.35]);
  [[0.0, 1.35], [-0.38, 1.25], [-0.74, 1.14]].forEach(([x, y]) => put(g, box(0.16, 0.08, 1.2), c.lace, [x, y, 0]));
  if (c.bolt) [-1, 1].forEach((f) => bolt(g, [0.35, 0.92, f * 0.6], [0, 0, 0], 0.42, c.bolt, 0.08));
  if (o.wing) [-1, 1].forEach((f) => {
    const n = o.bigWing ? 6 : 4;
    for (let k = 0; k < n; k++) {
      const L = (o.bigWing ? 2.7 : 1.15) - k * (o.bigWing ? 0.32 : 0.2), y = (o.bigWing ? 2.7 : 2.0) - k * (o.bigWing ? 0.3 : 0.24);
      const a = (o.bigWing ? -0.75 : -0.55) + k * 0.14, cx = 1.7 + L / 2 - 0.15;
      const z = f * (0.66 + k * 0.035);
      put(g, box(L, o.bigWing ? 0.3 : 0.22, 0.1), o.wingF || WHITE, [cx, y, z], [0, 0, a]);
      put(g, box(o.bigWing ? 0.36 : 0.24, o.bigWing ? 0.36 : 0.27, 0.13), o.wingT || S(0x8fd0ff), [cx + (L / 2) * Math.cos(a), y + (L / 2) * Math.sin(a), z], [0, 0, a]);
    }
  });
  return g;
};
const SHOES = {
  blue: { main: S(0x2f8cff), dark: S(0x1f66d8), sole: WHITE, mid: S(0x8fd0ff), tread: S(0x3a3f4c), accent: S(0xff4a3a), lace: WHITE, inner: S(0x14285c) },
  red: { main: S(0xff3b3b), dark: S(0xc81e2c), sole: WHITE, mid: S(0xffb02e), tread: S(0x3a3f4c), accent: S(0xffd23a), lace: WHITE, inner: S(0x4a0c14) },
  green: { main: S(0x3bd25a), dark: S(0x219a3e), sole: WHITE, mid: S(0xd8ff5a), tread: S(0x3a3f4c), accent: S(0xffd23a), lace: WHITE, inner: S(0x0f3a1c) },
  yellow: { main: S(0xffd23a), dark: S(0xf09a10), sole: WHITE, mid: S(0xff6a3a), tread: S(0x3a3f4c), accent: S(0x2f8cff), lace: WHITE, inner: S(0x5a3006) },
  purple: { main: S(0xa45bff), dark: S(0x7232d8), sole: WHITE, mid: S(0xff7ae0), tread: S(0x3a3f4c), accent: S(0x3ae0ff), lace: WHITE, inner: S(0x26104a) },
  orange: { main: S(0xff8a2a), dark: S(0xe0601a), sole: WHITE, mid: S(0xffe14a), tread: S(0x3a3f4c), accent: S(0x2f8cff), lace: WHITE, inner: S(0x4a2006) },
};
// ---- CONTAINERS ----
// an open TREASURE CHEST (3.2 x 1.5 x 2.0), lid tipped back. Contents go above y ~1.3 within |x| < 1.3, |z| < 0.7
const chest = (par, p, r, s, W, WD, TR, TRL) => {
  const g = grp(par, p, r, s);
  put(g, box(3.2, 1.5, 0.2), W, [0, 0.75, -0.9]);
  put(g, box(3.2, 1.5, 0.2), W, [0, 0.75, 0.9]);
  [-1, 1].forEach((f) => put(g, box(0.2, 1.5, 1.6), W, [f * 1.5, 0.75, 0]));
  put(g, box(2.8, 0.2, 1.6), WD, [0, 0.1, 0]);
  [0.5, 1.0].forEach((y) => {
    put(g, box(2.8, 0.05, 0.03), WD, [0, y, -1.01]);
    [-1, 1].forEach((f) => put(g, box(0.03, 0.05, 1.6), WD, [f * 1.61, y, 0]));
  });
  [-1, 1].forEach((f) => {
    put(g, box(0.26, 1.5, 0.05), TR, [f * 1.45, 0.75, -1.02]);
    put(g, box(0.05, 1.5, 0.26), TR, [f * 1.62, 0.75, -0.79]);
    put(g, box(0.26, 1.5, 0.05), TR, [f * 1.45, 0.75, 1.02]);
    put(g, box(0.05, 1.5, 0.26), TR, [f * 1.62, 0.75, 0.79]);
  });
  put(g, box(2.6, 0.2, 0.05), TR, [0, 1.38, -1.02]);
  put(g, box(2.6, 0.2, 0.05), TR, [0, 0.12, -1.02]);
  put(g, box(0.5, 0.6, 0.1), TRL, [0, 1.0, -1.05]);
  put(g, box(0.1, 0.22, 0.04), INK, [0, 0.95, -1.12]);
  // the lid: hinged on the back top edge, swung open past upright
  const L = grp(g, [0, 1.5, 1.0], [-1.95, 0, 0]);
  put(L, box(3.2, 0.24, 2.0), W, [0, 0.12, -1.0]);
  put(L, box(2.9, 0.22, 1.6), W, [0, 0.35, -1.0]);
  put(L, box(2.6, 0.18, 1.1), W, [0, 0.54, -1.0]);
  put(L, box(2.9, 0.04, 1.7), WD, [0, -0.01, -1.0]);
  [-1.2, 1.2].forEach((x) => {
    put(L, box(0.26, 0.05, 1.02), TR, [x, 0.65, -1.0]);
  });
  return g;
};
// a steel VAULT, door swung open to the left (3.6 x 3.6 x 2.4), dark inside with two shelves:
// shelf tops at y = 0.35 (floor), 1.45, 2.55 inside |x| < 1.4, z in -0.9..0.9
const vault = (par, p, r, s, B, BD, BL, TRIM) => {
  const g = grp(par, p, r, s);
  put(g, box(3.6, 0.3, 2.4), BD, [0, 0.15, 0]);
  put(g, box(3.6, 0.3, 2.4), B, [0, 3.45, 0]);
  [-1, 1].forEach((f) => put(g, box(0.3, 3.0, 2.4), B, [f * 1.65, 1.8, 0]));
  put(g, box(3.0, 3.0, 0.3), DARK, [0, 1.8, 1.05]);
  put(g, box(3.0, 0.12, 2.0), BD, [0, 1.39, 0.05]);
  put(g, box(3.0, 0.12, 2.0), BD, [0, 2.49, 0.05]);
  // the front frame + rivets + feet
  put(g, box(3.6, 0.22, 0.08), BL, [0, 3.49, -1.24]);
  put(g, box(3.6, 0.22, 0.08), BL, [0, 0.11, -1.24]);
  [-1, 1].forEach((f) => {
    put(g, box(0.22, 3.16, 0.08), BL, [f * 1.69, 1.8, -1.24]);
    [0.7, 1.8, 2.9].forEach((y) => put(g, box(0.12, 0.12, 0.06), TRIM, [f * 1.69, y, -1.3]));
    put(g, box(0.5, 0.25, 0.5), BD, [f * 1.4, -0.12, -0.8]);
    put(g, box(0.5, 0.25, 0.5), BD, [f * 1.4, -0.12, 0.8]);
  });
  // the round door on its hinges (left front edge), swung ~110 deg toward the viewer's left
  const D = grp(g, [-1.8, 1.8, -1.28], [0, 1.95, 0]);
  put(D, new T.CylinderGeometry(1.45, 1.45, 0.42, 8), B, [1.55, 0, -0.21], [PI / 2, 0, PI / 8]);
  put(D, new T.CylinderGeometry(1.15, 1.15, 0.1, 8), BL, [1.55, 0, -0.46], [PI / 2, 0, PI / 8]);
  put(D, new T.CylinderGeometry(0.32, 0.32, 0.2, 8), TRIM, [1.55, 0, -0.6], [PI / 2, 0, PI / 8]);
  [0, 1, 2].forEach((k) => put(D, box(1.6, 0.14, 0.12), TRIM, [1.55, 0, -0.58], [0, 0, (k * PI) / 3]));
  [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => {
    const a = (k / 8) * PI * 2 + PI / 8;
    put(D, box(0.16, 0.16, 0.08), TRIM, [1.55 + Math.cos(a) * 1.3, Math.sin(a) * 1.3, -0.45]);
  });
  // bolts on the door's edge (they lock into the frame)
  [-0.7, 0, 0.7].forEach((y) => put(D, box(0.4, 0.22, 0.22), BL, [1.55 + 1.5, y, -0.21]));
  [-0.6, 0.6].forEach((y) => put(D, box(0.3, 0.3, 0.3), BD, [0.0, y, -0.15]));
  return g;
};
"""


def js(key, title, body, meta=None):
    return (
        '// META {"name":"Shop%s","rarity":"Common","egg":"Meadow","anim":"None","accent":"#ffffff","bg":"#1a1a24","cam":[0,1.4,-7],"look":[0,1.2,0]}\n'
        "// ==== MODEL START\n"
        "// SHOP ICON %s - %s (GENERATED by tools/claude_design/shop_icons/make_shop_icons.py - edit there)\n" % (key, key, title)
        + LIB
        + body.strip("\n")
        + "\nfit(5);\n// ==== MODEL END\n"
    )


ICONS = {}
VIEW = {}  # key -> (yaw, pitch) for the photo


def icon(key, title, yaw=150, pitch=18):
    def deco(f):
        ICONS[key] = (title, f.__doc__)
        VIEW[key] = (yaw, pitch)
        return f
    return deco


# ---------------------------------------------------------------- GAME PASSES
@icon("VIP", "a gold crown set with a huge glowing diamond, gems on every point", 180, 20)
def _():
    r"""
const G1 = S(0x3ae0ff), G2 = S(0x1fa8e8), GG = G(0xb8f6ff), VEL = S(0x8a2be2), RUBY = S(0xff3a6a), RUBYG = G(0xff7aa0);
// crown band: 8 blocks round an octagon, a darker lower rim, a pale upper rim
const R = 1.35;
for (let k = 0; k < 8; k++) {
  const a = (k / 8) * PI * 2 + PI / 8;
  const x = Math.sin(a) * R, z = -Math.cos(a) * R;
  put(root, box(1.16, 0.9, 0.28), GOLD, [x, 0.55, z], [0, -a, 0]);
  put(root, box(1.18, 0.16, 0.32), GOLD_D, [x, 0.08, z], [0, -a, 0]);
  put(root, box(1.18, 0.12, 0.32), GOLD_L, [x, 1.04, z], [0, -a, 0]);
  // the points: a tall spire on every block, a ball-gem on top
  put(root, box(0.42, 0.5, 0.24), GOLD, [x, 1.35, z], [0, -a, 0]);
  put(root, box(0.26, 0.34, 0.2), GOLD_L, [x, 1.75, z], [0, -a, 0]);
  put(root, box(0.26, 0.26, 0.26), k % 2 ? RUBYG : GG, [x, 2.05, z], [PI / 4, -a, PI / 4]);
  // a small gem on the band (not the front one: the big diamond sits there)
  if (k !== 7 && k !== 0) put(root, box(0.3, 0.3, 0.08), k % 2 ? RUBY : G1, [Math.sin(a) * (R + 0.16), 0.56, -Math.cos(a) * (R + 0.16)], [0, -a, PI / 4]);
}
// purple velvet cap inside, a gold cross-top
put(root, box(2.0, 0.5, 2.0), VEL, [0, 1.05, 0]);
put(root, box(1.5, 0.4, 1.5), VEL, [0, 1.45, 0]);
put(root, box(0.9, 0.3, 0.9), VEL, [0, 1.78, 0]);
put(root, box(0.24, 0.7, 0.24), GOLD, [0, 2.2, 0]);
put(root, box(0.6, 0.2, 0.24), GOLD, [0, 2.3, 0]);
// THE DIAMOND (v2 - owner: the stacked gem read as a "tornado"): the classic diamond SHAPE facing you - a flat top,
// wide shoulders, a point at the bottom - built in rows across the front, light facets left, dark right, a white shine
{
  const D = grp(root, [0, 1.45, -2.2], [0.1, 0, 0], 0.95), W = G(0xffffff), C1 = S(0xa8f4ff), C2 = S(0x5ad8ff), C3 = S(0x1e9cf0), C4 = S(0x1268c8);
  // crown (3 rows, light) then pavilion (5 rows down to the point, darker), each row split light-left / dark-right
  const rows = [[1.2, 0.86, C1, C2], [1.7, 0.6, C1, C2], [2.0, 0.34, C2, C3], [1.62, 0.08, C2, C3], [1.24, -0.18, C3, C4], [0.86, -0.44, C3, C4], [0.48, -0.7, C3, C4]];
  rows.forEach(([w, y, L, Rr]) => {
    put(D, box(w / 2, 0.26, 0.5), L, [-w / 4, y, 0]);
    put(D, box(w / 2, 0.26, 0.5), Rr, [w / 4, y, 0]);
  });
  put(D, box(0.16, 0.36, 0.52), W, [-0.42, 0.72, 0], [0, 0, -0.55]);      // the shine
  put(D, box(0.1, 0.12, 0.52), W, [-0.2, 0.86, 0]);
}
sparkle(root, [1.25, 2.6, -1.4], 0.9, GG);
sparkle(root, [-1.4, 2.35, -1.2], 0.6, GG);
"""


@icon("AutoCollect", "a red horseshoe magnet pulling a stream of cash + coins in", 150, 14)
def _():
    r"""
const RED = S(0xff3b3b), RED_D = S(0xc41e2c), RED_L = S(0xff7a6a), FIELD = G(0x7affd8);
// the MAGNET: a U from blocks (two arms + an arc of blocks), silver tips, tilted so its mouth points down-right
const M = grp(root, [-1.0, 1.6, 0], [0, 0, -1.35], 1.25);
const RA = 0.9;
for (let k = 0; k <= 6; k++) {
  const a = PI + (k / 6) * PI; // the arc along the bottom... built pointing UP (mouth up), turned by the group
  put(M, box(0.78, 0.62, 0.8), RED, [Math.cos(a) * RA, Math.sin(a) * RA + 0.05, 0], [0, 0, a + PI / 2]);
}
[-1, 1].forEach((f) => {
  put(M, box(0.8, 1.1, 0.8), RED, [f * RA, 0.6, 0]);
  put(M, box(0.82, 0.1, 0.82), RED_L, [f * RA, 0.95, 0]);
  put(M, box(0.8, 0.5, 0.8), STEEL, [f * RA, 1.42, 0]);
  put(M, box(0.6, 0.06, 0.6), STEEL_L, [f * RA, 1.69, 0]);
});
// magnetic field arcs (glow) out of the tips
[-1, 1].forEach((f) => [0, 1, 2].forEach((k) => put(M, box(0.12, 0.42, 0.12), FIELD, [f * (RA + 0.55 + k * 0.05), 1.9 + k * 0.32, 0], [0, 0, -f * (0.35 + k * 0.15)])));
// the CASH being pulled in: bills + coins flying toward the magnet, speed streaks behind them
billUp(root, [2.0, 0.9, -0.2], [0.2, -0.5, 0.35]);
billUp(root, [3.4, 0.4, 0.1], [-0.2, -0.4, -0.25]);
coin(root, [2.9, 1.8, -0.4], [0, -0.3, 0.2], 0.95);
coin(root, [4.1, 1.5, -0.1], [0, -0.4, -0.3], 0.8);
[[3.1, 2.5, 1.0], [4.5, 0.95, 0.8], [4.0, 2.25, 0.6], [2.6, -0.05, 0.7]].forEach(([x, y, L]) => put(root, box(L, 0.1, 0.1), FIELD, [x + 0.5, y, 0.3]));
"""


@icon("FastHatch", "a spotted egg in a nest with a stopwatch and speed lines", 150, 16)
def _():
    r"""
const EH = 3.0, EW = 1.08, LAYERS = 12, CW = 0.62;
const eggR = (th) => EW * Math.sin(th) * (1 + 0.13 * Math.cos(th));
const wAt = (y) => eggR(Math.acos(1 - 2 * Math.min(Math.max(y / EH, 0), 1)));
const PK = S(0xff6ac8), PK_D = S(0xe0409e), PK_L = S(0xffa8e0), SPOT = S(0xfff2fb), STRK = G(0xffe14a);
const BASE = 0.25;
for (let i = 0; i < LAYERS; i++) {
  const y0 = (i / LAYERS) * EH, y1 = ((i + 1) / LAYERS) * EH, ym = (y0 + y1) / 2, w = Math.max(wAt(ym), 0.16);
  const m = i < 3 ? PK_D : i > LAYERS - 4 ? PK_L : PK;
  put(root, box(w * 2, y1 - y0 + 0.02, w * 2 * CW), m, [0, ym + BASE, 0]);
  put(root, box(w * 2 * CW, y1 - y0 + 0.02, w * 2), m, [0, ym + BASE, 0]);
}
// white spots on the front face (laid on the plus-section's front slab)
[[0.0, 1.0, 0.3], [-0.35, 1.9, 0.22], [0.38, 2.35, 0.18], [0.3, 1.45, 0.16]].forEach(([x, y, s]) => {
  const w = wAt(y - BASE);
  put(root, box(s * 2, s * 2, 0.06), SPOT, [x * CW, y, -w + 0.0]);
});
// a crack across the top (it's about to hatch)
for (let k = 0; k < 5; k++) put(root, box(0.2, 0.08, 0.06), G(0xffe14a), [-0.36 + k * 0.18, 2.55 + (k % 2 ? 0.07 : -0.03), -wAt(2.55 - BASE) + 0.0]);
// nest
put(root, box(2.0, 0.14, 2.0), WOOD_D, [0, 0.07, 0]);
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * PI * 2;
  put(root, box(0.55, 0.36, 0.38), k % 2 ? WOOD : S(0xd8a24a), [Math.cos(a) * 1.15, 0.22, Math.sin(a) * 1.15], [0, -a, ((k % 3) - 1) * 0.15]);
}
// the STOPWATCH: in front-right of the egg, a chunky octagon face, gold rim, glowing hands, button on top
const W = grp(root, [1.55, 1.15, -1.0], [0, -0.35, 0.1]);
put(W, new T.CylinderGeometry(0.8, 0.8, 0.3, 8), GOLD, [0, 0, 0], [PI / 2, 0, PI / 8]);
put(W, new T.CylinderGeometry(0.64, 0.64, 0.08, 8), WHITE, [0, 0, -0.17], [PI / 2, 0, PI / 8]);
put(W, box(0.1, 0.5, 0.05), G(0xff3a6a), [0.1, 0.18, -0.24], [0, 0, -0.45]);
put(W, box(0.08, 0.34, 0.05), INK, [0, 0.13, -0.235]);
put(W, box(0.14, 0.14, 0.06), INK, [0, 0, -0.245]);
[0, 1, 2, 3].forEach((k) => {
  const a = (k / 4) * PI * 2;
  put(W, box(0.08, 0.14, 0.04), INK, [Math.sin(a) * 0.5, Math.cos(a) * 0.5, -0.23], [0, 0, -a]);
});
put(W, box(0.26, 0.2, 0.26), GOLD_D, [0, 0.88, 0]);
put(W, box(0.4, 0.14, 0.32), GOLD, [0, 1.04, 0]);
// speed lines streaming off the egg's left
[[-2.0, 1.0, 1.3], [-2.25, 1.8, 1.1], [-1.9, 2.5, 0.8]].forEach(([x, y, L]) => put(root, box(L, 0.14, 0.14), STRK, [x, y, 0.2]));
"""


# ---------------------------------------------------------------- CASH PACKS
@icon("Cash1", "Pocket: three bills fanned out like a hand of cards", 160, 12)
def _():
    r"""
billUp(root, [-0.55, 0.85, 0.12], [0, 0, 0.45]);
billUp(root, [0, 1.0, 0], [0, 0, 0]);
billUp(root, [0.55, 0.85, -0.12], [0, 0, -0.45]);
"""


@icon("Cash2", "Small: one fat banded stack of bills + a coin", 150, 22)
def _():
    r"""
stack(root, [0, 0, 0], [0, 0, 0], 0.9);
coin(root, [0.95, 0.42, -0.75], [0, -0.35, 0], 0.95);
"""


@icon("Cash3", "Big: a pile of stacks (3 + 2 + 1) with coins", 150, 22)
def _():
    r"""
[-1.8, 0, 1.8].forEach((x, i) => stack(root, [x, 0, 0], [0, 0, 0], 0.6));
[-0.9, 0.9].forEach((x) => stack(root, [x, 0.68, 0], [0, 0.0, 0], 0.6));
stack(root, [0, 1.36, 0], [0, 0.0, 0], 0.6);
coin(root, [-2.1, 1.12, -0.25], [0, -0.3, 0.15], 1.0);
coin(root, [2.15, 1.12, -0.2], [0, 0.3, -0.15], 1.0);
coin(root, [0.0, 2.5, -0.1], [0, 0.0, 0.0], 1.1);
"""


@icon("Cash4", "Mega: a bulging money sack with a $ on it, stacks + gold bars round its feet", 150, 18)
def _():
    r"""
const SK = S(0xd8b47a), SK_D = S(0xa8814a), SK_L = S(0xf0d8a8), ROPE = S(0xb0201e);
// the sack: a stepped plus-section bulb, a cinched neck, a flared top
const prof = [[0.2, 1.2], [0.5, 1.45], [0.8, 1.6], [1.1, 1.66], [1.4, 1.62], [1.7, 1.5], [2.0, 1.28], [2.3, 0.95], [2.55, 0.6]];
prof.forEach(([y, w], i) => {
  const m = i < 2 ? SK_D : i > 6 ? SK_L : SK;
  put(root, box(w * 2, 0.32, w * 2 * 0.66), m, [0, y, 0]);
  put(root, box(w * 2 * 0.66, 0.32, w * 2), m, [0, y, 0]);
});
put(root, box(0.8, 0.3, 0.8), SK_D, [0, 2.8, 0]);
put(root, box(1.0, 0.18, 1.0), ROPE, [0, 2.8, 0]);
put(root, box(1.3, 0.3, 1.0), SK_L, [0, 3.1, 0]);
put(root, box(1.6, 0.28, 0.8), SK, [0, 3.38, 0]);
put(root, box(0.5, 0.4, 0.14), ROPE, [0.55, 2.55, -0.58], [0, 0, 0.5]);
// a big $ on the front (blocks, on the front slab of the plus-section)
const zf = -1.78, DS = S(0x2f8f2a);
put(root, box(1.3, 1.75, 0.08), S(0xfff2c8), [0, 1.25, -1.7]);
[[0, 1.85], [0, 1.25], [0, 0.65]].forEach(([x, y]) => put(root, box(0.8, 0.2, 0.06), DS, [x, y, zf]));
// (the camera sees this face from -Z, so +X is the viewer's LEFT: the S's top post sits at +X)
put(root, box(0.18, 0.5, 0.06), DS, [0.31, 1.55, zf]);
put(root, box(0.18, 0.5, 0.06), DS, [-0.31, 0.95, zf]);
put(root, box(0.16, 0.3, 0.06), DS, [0, 2.07, zf]);
put(root, box(0.16, 0.3, 0.06), DS, [0, 0.43, zf]);
// round its feet: stacks + gold bars + coins
stack(root, [-2.1, 0, -0.3], [0, 0.35, 0], 0.5);
stack(root, [2.15, 0, -0.2], [0, -0.35, 0], 0.5);
stack(root, [2.15, 0.55, -0.2], [0, -0.1, 0], 0.5);
bar(root, [-1.1, 0, -1.55], [0, 0.2, 0]);
bar(root, [1.1, 0, -1.6], [0, -0.25, 0]);
bar(root, [0, 0, -1.75], [0, 0, 0]);
coin(root, [-2.2, 0.95, -0.35], [0, -0.3, 0.2], 0.95);
"""


@icon("Cash5", "Huge: an open treasure chest overflowing with cash, coins and gold bars", 150, 20)
def _():
    r"""
chest(root, [0, 0, 0], [0, 0, 0], 1, WOOD, WOOD_D, GOLD, GOLD_L);
// the hoard inside: a mound, then stacks + bars + coins piled on it (inside the walls, poking up out of the top)
put(root, box(2.84, 0.5, 1.64), BILL_D, [0, 1.28, 0]);
put(root, box(2.2, 0.3, 1.2), GOLD, [0, 1.6, 0.05]);
stack(root, [-0.8, 1.55, 0.2], [0.18, 0.3, 0.12], 0.45);
stack(root, [0.75, 1.6, 0.25], [-0.15, -0.35, -0.1], 0.45);
bar(root, [-0.15, 1.75, -0.35], [0, 0.2, 0.05]);
bar(root, [0.95, 1.75, -0.4], [0, -0.4, 0]);
coin(root, [-0.1, 2.45, 0.2], [0, 0, 0.1], 1.0);
coin(root, [-1.05, 2.25, -0.3], [0, -0.3, 0.25], 0.85);
coin(root, [0.9, 2.45, 0.0], [0, 0.25, -0.2], 0.85);
// spilled in front
coin(root, [-1.1, 0.12, -1.6], [PI / 2, 0, 0.3], 0.9);
bar(root, [0.95, 0, -1.6], [0, -0.3, 0]);
gem(root, [0.0, 2.7, -0.4], 0.45, S(0xff3a6a), S(0xd81e4a), G(0xff9ab8));
sparkle(root, [1.7, 3.0, -0.8], 0.8, G(0xfff2a0));
"""


@icon("Cash6", "Insane: a steel vault, door swung open, shelves packed with gold bars + cash, spilling out", 140, 16)
def _():
    r"""
vault(root, [0, 0, 0], [0, 0, 0], 1, STEEL, STEEL_D, STEEL_L, GOLD);
// inside: gold bars on the floor + the shelves, cash stacks, a glow from within
[[-0.9, 0.3], [0.2, 0.3], [-0.35, 0.6], [0.9, 0.3]].forEach(([x, y], i) => bar(root, [x, y, -0.2 + (i % 2) * 0.3], [0, 0, 0]));
[-0.85, 0.85].forEach((x) => stack(root, [x, 1.45, -0.1], [0, 0, 0], 0.55));
stack(root, [0, 2.55, -0.1], [0, 0, 0], 0.55);
[-1.0, 1.0].forEach((x) => bar(root, [x, 2.55, 0.2], [0, 0, 0]));
put(root, box(2.9, 0.08, 0.08), G(0xfff0a0), [0, 3.2, -0.9]);
// spilling out the front: stacks, bars, coins on the ground
stack(root, [0.7, 0, -2.0], [0, -0.4, 0], 0.45);
bar(root, [-0.5, 0, -1.9], [0, 0.3, 0]);
bar(root, [1.9, 0, -1.7], [0, -0.6, 0]);
coin(root, [-0.05, 0.42, -2.35], [0, 0, 0.15], 0.95);
coin(root, [1.6, 0.42, -2.4], [0, -0.3, -0.2], 0.85);
sparkle(root, [1.95, 3.9, -1.2], 0.9, G(0xfff2a0));
sparkle(root, [-0.2, 4.0, -1.0], 0.6, G(0xfff2a0));
"""


# ---------------------------------------------------------------- SPEED PACKS
@icon("SpeedPack1", "one blue sneaker with a lightning bolt", 205, 16)
def _():
    r"""
shoe(root, [0, 0, 0], [0, 0, 0], 1, Object.assign({}, SHOES.blue, { bolt: G(0xffe14a) }));
"""


@icon("SpeedPack2", "a pair: two red sneakers side by side", 215, 26)
def _():
    r"""
const C = Object.assign({}, SHOES.red, { bolt: G(0xffe14a) });
shoe(root, [1.1, 0, 0.8], [0, 0.3, 0], 1, C);
shoe(root, [-0.5, 0, -0.75], [0, 0.12, 0], 1, C);
"""


@icon("SpeedPack3", "a pile of five sneakers in every colour", 205, 16)
def _():
    r"""
const B = (k) => Object.assign({}, SHOES[k], { bolt: G(0xffe14a) });
shoe(root, [0.0, 0, -0.8], [0, 0, 0], 1, B("blue"));
shoe(root, [0.0, 0, 0.8], [0, 0, 0], 1, B("green"));
shoe(root, [0.4, 1.98, -0.75], [0, 0.18, 0], 1, B("red"));
shoe(root, [0.6, 1.98, 0.85], [0, 0.18, 0], 1, B("yellow"));
shoe(root, [0.3, 3.95, 0.05], [0, -0.35, 0], 1, B("purple"));
"""


@icon("SpeedPack4", "a MYTHIC winged sneaker: gold + violet, huge glowing wings, floating over a glowing ring", 205, 16)
def _():
    r"""
const C = { main: S(0x7a2cff), dark: S(0x4a14b8), sole: GOLD_L, mid: G(0x3affff), tread: GOLD_D, accent: G(0xff4ad8), lace: GOLD, inner: S(0x1a0a3a), bolt: G(0xffe14a) };
shoe(root, [0, 1.0, 0], [0, 0, -0.12], 1, C, { wing: true, bigWing: true, wingF: WHITE, wingT: G(0xffd23a) });
gem(root, [0.95, 2.35, 0], 0.32, S(0x3affff), S(0x1fa8e8), G(0xb8f6ff));
// a glowing ring under it + a gold base, sparkles round it
for (let k = 0; k < 12; k++) {
  const a = (k / 12) * PI * 2;
  put(root, box(0.62, 0.14, 0.24), k % 2 ? G(0xd28aff) : G(0x3affff), [Math.cos(a) * 2.0 + 0.2, 0.08, Math.sin(a) * 1.2], [0, -a + PI / 2, 0]);
}
sparkle(root, [-1.9, 2.4, -0.6], 0.8, G(0xfff2a0));
sparkle(root, [0.6, 3.1, -0.8], 0.6, G(0x3affff));
sparkle(root, [-2.4, 1.0, -0.3], 0.5, G(0xd28aff));
sparkle(root, [2.6, 3.4, -0.4], 0.7, G(0xfff2a0));
"""


@icon("SpeedPack5", "a treasure chest packed with sneakers (and a glowing winged one on top)", 150, 20)
def _():
    r"""
chest(root, [0, 0, 0], [0, 0, 0], 1.25, S(0x5a3ab8), S(0x3a2280), GOLD, GOLD_L);
put(root, box(3.55, 0.45, 2.04), S(0x3a2280), [0, 1.55, 0]);
const B = (k) => Object.assign({}, SHOES[k], { bolt: G(0xffe14a) });
shoe(root, [-0.55, 1.93, 0.47], [0, 0.0, 0.0], 0.6, B("red"));
shoe(root, [0.45, 1.93, -0.45], [0, 0.0, 0.0], 0.62, Object.assign({}, SHOES.blue, { bolt: G(0xffe14a), mid: G(0x3affff) }), { wing: true, wingT: G(0x3affff) });
// spilled in front
shoe(root, [1.2, 0, -2.2], [0, -0.5, 0], 0.55, B("yellow"));
shoe(root, [-1.5, 0, -2.0], [0, 0.45, 0], 0.5, B("green"));
sparkle(root, [-1.8, 3.4, -0.9], 0.8, G(0xfff2a0));
"""


@icon("SpeedPack6", "the SPEED VAULT: an electric-blue vault, lightning glowing inside, sneakers on every shelf", 140, 16)
def _():
    r"""
vault(root, [0, 0, 0], [0, 0, 0], 1, S(0x3a7cff), S(0x1e3e9a), S(0x9ad4ff), G(0x3affff));
const B = (k) => Object.assign({}, SHOES[k], { bolt: G(0xffe14a) });
shoe(root, [-0.3, 0.31, -0.15], [0, 0, 0], 0.5, B("red"));
shoe(root, [0.0, 1.46, -0.15], [0, 0, 0], 0.5, B("yellow"));
shoe(root, [0.0, 2.56, -0.15], [0, 0, 0], 0.5, Object.assign({}, SHOES.purple, { bolt: G(0xffe14a), mid: G(0x3affff) }));
bolt(root, [1.05, 0.85, -0.2], [0, 0, 0], 0.38, G(0xffe14a), 0.15);
put(root, box(2.9, 0.08, 0.08), G(0x3affff), [0, 3.2, -0.9]);
// spilling out the front: sneakers + a big bolt
shoe(root, [0.75, 0, -2.2], [0, -0.45, 0], 0.62, B("green"));
shoe(root, [-1.25, 0, -2.5], [0, 0.6, 0], 0.55, B("orange"));
bolt(root, [2.25, 3.6, -1.6], [0, -0.3, 0], 0.9, G(0xffe14a), 0.25);
sparkle(root, [-0.4, 4.1, -1.2], 0.7, G(0x9ae8ff));
"""


# ---------------------------------------------------------------- SPEED BOOST (one icon, x2..x128 overlaid)
@icon("SpeedBoost", "a glowing lightning sneaker with motion lines streaming off the heel", 200, 12)
def _():
    r"""
const C = { main: S(0x26d8ff), dark: S(0x1294d8), sole: WHITE, mid: G(0xffe14a), tread: S(0x203048), accent: G(0xffe14a), lace: S(0xfff6b0), inner: S(0x0c2a4a), bolt: G(0xffe14a) };
shoe(root, [0, 0.35, 0], [0, 0, 0.12], 1, C);
// motion lines streaming back off the heel (glow)
[[2.6, 0.75, 1.4, 0], [3.0, 1.35, 1.9, 0], [2.7, 1.95, 1.3, 0], [2.4, 2.45, 0.8, 0]].forEach(([x, y, L]) => {
  put(root, box(L, 0.16, 0.16), G(0x7af0ff), [x, y, -0.75]);
  put(root, box(L * 0.6, 0.12, 0.12), G(0xffffff), [x + L * 0.05, y, -0.9]);
});
// a big bolt over the toe + sparks
bolt(root, [-1.3, 2.6, -0.3], [0, 0, -0.15], 0.85, G(0xffe14a), 0.22);
"""


def write(keys=None):
    os.makedirs(HERE, exist_ok=True)
    for key, (title, body) in ICONS.items():
        if keys and key not in keys:
            continue
        with open(os.path.join(HERE, key + ".js"), "w", encoding="utf-8", newline="\n") as f:
            f.write(js(key, title, body))
    print("wrote", len(ICONS), "icon scenes")


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:])
    return r


def build(keys):
    for k in keys:
        d = os.path.join(MODELS, k)
        os.makedirs(d, exist_ok=True)
        src = os.path.join(HERE, k + ".js")
        r = run(["node", os.path.join(CD, "pet_export.js"), src, os.path.join(CD, "vendor", "three.r128.min.js"), d])
        if r.returncode:
            print(k, "EXPORT FAILED")
            continue
        for p in glob.glob(os.path.join(d, "tex_*.png")) + glob.glob(os.path.join(d, "nrm_*.png")):
            os.remove(p)
        run([BLENDER, "-b", "-P", os.path.join(CD, "sa_bake.py"), "--", d, "--tex", "1024", "--studs", "2"])
        yaw, pitch = VIEW[k]
        out = os.path.join(d, "icon.png")
        if os.path.exists(out):
            os.remove(out)
        run([BLENDER, "-b", "-P", os.path.join(HERE, "shop_render.py"), "--", d, out, "512", str(yaw), str(pitch)])
        iu = os.path.join(d, "icon_upload.txt")
        if os.path.exists(iu):
            os.remove(iu)  # a new photo: upload again
        print(k, "OK" if os.path.exists(out) else "RENDER FAILED")


def upload(keys, attempts=6):
    for k in keys:
        d = os.path.join(MODELS, k)
        iu = os.path.join(d, "icon_upload.txt")
        if os.path.exists(iu) and re.search(r"Image\t\d+", open(iu, encoding="utf-8").read()):
            print(k, "already uploaded")
            continue
        lines = []
        for i in range(attempts):
            r = subprocess.run([sys.executable, UPLOAD, "icon.png"], cwd=d, capture_output=True, text=True)
            lines = [l for l in r.stdout.splitlines() if re.search(r"Image\t\d+", l)]
            if lines:
                break
            time.sleep(15 * (i + 1))
        open(iu, "w", encoding="utf-8").write("\n".join(lines) + "\n")
        print(k, lines[0] if lines else "UPLOAD FAILED")


ORDER = ["VIP", "AutoCollect", "FastHatch", "Cash1", "Cash2", "Cash3", "Cash4", "Cash5", "Cash6",
         "SpeedPack1", "SpeedPack2", "SpeedPack3", "SpeedPack4", "SpeedPack5", "SpeedPack6", "SpeedBoost"]
PASS_COL = {"VIP": (80, 200, 255), "AutoCollect": (90, 220, 120), "FastHatch": (255, 120, 200)}


def finish():
    from PIL import Image, ImageDraw, ImageFilter, ImageFont

    ids = {}
    for k in ORDER:
        iu = os.path.join(MODELS, k, "icon_upload.txt")
        m = re.search(r"Image\t(\d+)", open(iu, encoding="utf-8").read()) if os.path.exists(iu) else None
        if m:
            ids[k] = m.group(1)
    with open(LUAU, "w", encoding="utf-8", newline="\n") as f:
        f.write("-- GENERATED by tools/claude_design/shop_icons/make_shop_icons.py - the shop's block-built 3D icon PHOTOS\n")
        f.write("-- (game passes, cash packs, speed packs, and ONE speed-boost icon the shop overlays x2..x128 on).\n")
        f.write("-- Keys match Config.PassInfo / Config.ProductInfo / Config.SpeedPackInfo; SpeedBoost = every Config.SpeedBoosts.\n")
        f.write("return {\n")
        for k in ORDER:
            if k in ids:
                f.write('\t%s = "rbxassetid://%s",\n' % (k, ids[k]))
        f.write("}\n")
    print("ShopIcons.luau:", len(ids), "/", len(ORDER))
    # game-pass PNGs: a round coloured backdrop (Roblox crops pass icons to a circle), the art inside it
    os.makedirs(PASSDIR, exist_ok=True)
    S = 512
    for k, col in PASS_COL.items():
        im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        bg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        dr = ImageDraw.Draw(bg)
        dark = tuple(int(c * 0.45) for c in col)
        dr.ellipse((6, 6, S - 7, S - 7), fill=dark + (255,))
        for i in range(40):  # radial gradient: light middle-top -> deep edge
            t = i / 39
            r = int((S / 2 - 22) * (1 - t * 0.85))
            c = tuple(int(dark[j] + (col[j] - dark[j]) * (0.35 + 0.65 * t)) for j in range(3))
            cx, cy = S // 2, S // 2 - int(30 * t)
            dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c + (255,))
        dr.ellipse((6, 6, S - 7, S - 7), outline=(255, 255, 255, 230), width=10)
        im.alpha_composite(bg)
        art = Image.open(os.path.join(MODELS, k, "icon.png")).convert("RGBA")
        bbox = art.getbbox()
        art = art.crop(bbox)
        sc = 330 / max(art.size)
        art = art.resize((int(art.width * sc), int(art.height * sc)), Image.LANCZOS)
        sh = Image.new("RGBA", art.size, (0, 0, 0, 0))
        sh.putalpha(art.getchannel("A").point(lambda a: int(a * 0.45)))
        sh = sh.filter(ImageFilter.GaussianBlur(8))
        x, y = (S - art.width) // 2, (S - art.height) // 2 + 6
        im.alpha_composite(sh, (x + 6, y + 12))
        im.alpha_composite(art, (x, y))
        # keep it inside the circle
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
        out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        out.paste(im, (0, 0), mask)
        out.save(os.path.join(PASSDIR, k + ".png"))
    print("PassIcons ->", PASSDIR)
    # the lineup
    T = 220
    rows = [ORDER[0:3] + ["SpeedBoost"], ORDER[3:9], ORDER[9:15]]
    W = 6 * (T + 16) + 40
    H = 3 * (T + 56) + 80
    L = Image.new("RGBA", (W, H), (26, 26, 36, 255))
    d = ImageDraw.Draw(L)
    try:
        font = ImageFont.truetype("arialbd.ttf", 20)
        big = ImageFont.truetype("arialbd.ttf", 30)
    except OSError:
        font = big = ImageFont.load_default()
    d.text((20, 18), "Survive & Hatch - shop icons (block-built)", fill=(255, 255, 255), font=big)
    for ri, row in enumerate(rows):
        for ci, k in enumerate(row):
            x, y = 20 + ci * (T + 16), 70 + ri * (T + 56)
            d.rounded_rectangle((x, y, x + T, y + T), 18, fill=(44, 46, 62, 255))
            p = os.path.join(PASSDIR, k + ".png") if k in PASS_COL else os.path.join(MODELS, k, "icon.png")
            if os.path.exists(p):
                a = Image.open(p).convert("RGBA").resize((T - 12, T - 12), Image.LANCZOS)
                L.alpha_composite(a, (x + 6, y + 6))
            if k == "SpeedBoost":
                d.text((x + T - 70, y + T - 44), "x128", fill=(255, 255, 255), font=big, stroke_width=3, stroke_fill=(0, 0, 0))
            d.text((x + 4, y + T + 8), k, fill=(220, 225, 240), font=font)
    os.makedirs(os.path.dirname(LINEUP), exist_ok=True)
    L.convert("RGB").save(LINEUP)
    print("lineup ->", LINEUP)


if __name__ == "__main__":
    a = sys.argv[1:]
    cmd = a[0] if a else "write"
    keys = a[1:] or ORDER
    if cmd == "write":
        write()
    elif cmd == "build":
        write(keys)
        build(keys)
    elif cmd == "upload":
        upload(keys)
    elif cmd == "finish":
        finish()
