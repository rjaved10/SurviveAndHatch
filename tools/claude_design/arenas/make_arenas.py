"""python make_arenas.py -> arenas/Arena_<Key>.js (one per boss)
BLOCK-BUILT BOSS ARENAS (owner: "build the arena with claude design too" + "this looks just like volcano just green"):
every arena its OWN shape + setting -
  Volcano = a ROUND basalt island in a lava sea: jagged rock rim, volcano spires behind, lava geysers.
  Jungle  = a SQUARE temple courtyard: stone tiles + moss, corner pillars with serpent statues, steps down to a swamp,
            block jungle trees, vines, glowing mushrooms.
  Crystal = a HEXAGON geode platform in a crystal cave: crystal stalactites hanging over the rim, crystal pillars,
            glowing veins in the floor, dark cave water.
  Shadow  = a broken platform FLOATING IN THE VOID: a huge glowing rune circle on the floor, broken chunks drifting
            round it, a ring of floating crowns, pillars of purple fire.
1 unit = 1 stud. The arena's centre is (0, 0, 0) and the PLAYABLE FLOOR's top is y = 0 (the server's floor is there:
everything here is looks; nothing walkable sticks up inside radius 64 except low floor detail <= 0.3 high).
Pieces: root ("Body") = floor + rim + scenery (one piece; the arena never moves)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

COMMON = """const bx = (par, mat, x0, x1, y0, y1, z0, z1, rot) => put(par, box(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot);
const DIA = [Math.PI / 4, 0, Math.PI / 4];
let _s = 5; const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646; };
const R = 64; // the playable radius (the server's invisible wall is at ~68)
// a round-ish floor: n squares turned evenly, each a hair lower so their tops never fight
const roundFloor = (mat, r, n, y, th) => { for (let i = 0; i < n; i++) put(root, box(r * 2 * 0.924, th, r * 2 * 0.924), mat, [0, y - th / 2 - i * 0.04, 0], [0, (i / n) * Math.PI / 2, 0]); };
const disc = (mat, r, y, th) => put(root, new T.CylinderGeometry(r, r, th, 64), mat, [0, y - th / 2, 0]); // (a smooth round sea / floor)
const ringOf = (n, r, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
"""

A = {}

# each arena's body lives in parts/<Key>.js (so several people can work on different arenas at once)
for _k in ("Volcano", "Jungle", "Crystal", "Shadow"):
    A[_k] = open(os.path.join(HERE, "parts", _k + ".js"), encoding="utf-8").read()

for key, body in A.items():
    head = '// META {"name":"Arena_%s","rarity":"Kit","egg":"Arena","anim":"Kit","accent":"#ffffff","bg":"#1a1a24","cam":[0,120,-220],"look":[0,0,0]}\n// ==== MODEL START\n' % key
    head += "// %s BOSS ARENA - BLOCK-BUILT (tools/claude_design/arenas/make_arenas.py)\n" % key.upper()
    open(os.path.join(HERE, "Arena_%s.js" % key), "w", encoding="utf-8").write(head + COMMON + body + "// ==== MODEL END\n")
    print("Arena_" + key)
