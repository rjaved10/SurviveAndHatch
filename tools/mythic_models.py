"""NEW MYTHICS (2026-10): every stage's top pet is its own creature, built from studded blocks to its approved FLUX
concept (Models/Mythics/concepts, tools/flux_mythics.py). None of them use the dragon body: each has its own body plan.
python tools/mythic_models.py <out_dir> [Pet_X ...]  ->  mythics_kit.json
blender -b -P tools/blender_dragon_bake.py -- mythics_kit.json Pet_X <out> Pet_X
Roblox axes, ground y = 0, front = -Z.

SEPARATE BODY PARTS: besides Body / Wing* / Leg* (ClientFX flaps + walks those), each creature has its own moving
parts (Head, Tail, T1..T8 tentacles, Scythe, Halo, Aura ...). Each is its own group (= its own MeshPart) with a joint
+ motion in kit["moves"][group] = {joint, axis, amp, speed, phase, walk, spin} (radians, rad/s). Neon pieces on a
moving group go to "Glow<group>" so the glow moves with it (one Neon mesh per group, the pet's glow colour).
"""
import json
import math
import os
import sys
import zlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dragon_models import Kit, add, bez, c, dark, lerp, light, norm, stud_glow  # noqa: E402

TOOTH = c(250, 248, 235)
BLACK = c(15, 12, 20)


class MKit(Kit):
    """the dragon kit + moving groups: neon on a moving group goes to Glow<group>, joints in self.moves"""

    def __init__(self, seed):
        super().__init__(seed)
        self.moves = {}

    def add(self, pos, size, col, R, stud=True, shape="Block", g=None, neon=False):
        g = g or self.g
        if neon and g not in ("Body", "Glow", "StudGlow"):
            super().add(pos, size, col, R, stud=False, shape=shape, g="Glow" + g, neon=True)
            self.parts[-1]["mat"] = "Neon"
            return
        super().add(pos, size, col, R, stud=stud, shape=shape, g=g, neon=neon)

    def move(self, g, joint, axis, amp=0.0, speed=1.0, phase=0.0, walk=0.0, spin=0.0):
        """amp / walk in degrees (idle sway / extra swing while walking), spin in rad/s (halos, auras)"""
        self.moves[g] = dict(joint=list(joint), axis=norm(axis), amp=math.radians(amp), speed=speed, phase=phase,
                             walk=math.radians(walk), spin=spin)


def eye_front(K, p, s, glow, brow=None, angry=1):
    """a front-facing glowing eye (black socket, neon iris, slit pupil) with an angry brow over it; p = its centre"""
    x, y, z = p
    K.box((x, y, z), (1.5 * s, 1.1 * s, 0.3), BLACK, stud=False)
    K.box((x, y, z - 0.08), (1.15 * s, 0.85 * s, 0.3), glow, neon=True)
    K.box((x, y, z - 0.16), (0.28 * s, 0.75 * s, 0.3), BLACK, stud=False)
    if brow:
        sd = 1 if x > 0 else -1
        K.box((x, y + 0.75 * s, z - 0.1), (1.9 * s, 0.5 * s, 0.6), brow, tilt=sd * 16 * angry, stud=False)


def eye_side(K, p, s, glow, side):
    """a side-facing glowing eye (horse / bird / snake heads)"""
    x, y, z = p
    K.box((x, y, z), (0.3, 1.0 * s, 1.4 * s), BLACK, stud=False)
    K.box((x + side * 0.08, y, z - 0.05), (0.3, 0.8 * s, 1.1 * s), glow, neon=True)
    K.box((x + side * 0.16, y, z - 0.08), (0.3, 0.65 * s, 0.25 * s), BLACK, stud=False)


def feather_wing(K, sd, root, span, arm, cols, cover, tip=None, up=1.0, n=9, glow_tips=False):
    """a big raised bird wing: an arm reaching up and out, wide overlapping primaries fanning from hanging (inner) to
    raised (tip), a covert row + a solid panel over them. Flat in the XY plane so it reads from the front."""
    K.g = "WingN" if sd < 0 else "WingP"
    E = add(root, [sd * 3.4 * span, 3.4 * span * up, 0.8])
    W = add(E, [sd * 3.6 * span, 2.8 * span * up, 1.2])
    K.box(root, (1.8, 1.8, 2.0), arm)
    K.seg(root, E, 1.5, arm, depth=1.2)
    K.seg(E, W, 1.2, arm, depth=1.0)
    K.ball(E, 1.6, arm)

    def along(t):
        return lerp(root, E, t * 2) if t < 0.5 else lerp(E, W, t * 2 - 1)

    for i in range(n):
        t = i / (n - 1)
        b = along(0.12 + t * 0.88)
        d = norm([sd * (0.25 + 0.95 * t), -1.0 + 1.55 * t, 0.25])
        L = (3.2 + 3.4 * t) * span
        e = add(b, d, L)
        K.seg(b, e, 2.1 * span, cols[i % len(cols)], depth=0.4, n=[0, 0, 1], stud=False)
        if tip:
            K.spike(e, d, 0.9 * span, 0.9 * span, [tip], tiers=1, n=[0, 0, 1], neon=glow_tips)
        cb = add(b, [0, 0, -0.35])
        K.seg(cb, add(cb, d, L * 0.55), 2.3 * span, cover, depth=0.45, n=[0, 0, 1], stud=False)
    for t in (0.2, 0.45, 0.7):  # a solid panel under the arm so there are no gaps between feathers
        b = along(t)
        K.seg(add(b, [0, 0, -0.5]), add(b, [sd * 0.4, -2.6 * span, -0.5]), 3.2 * span, cover, depth=0.45,
              n=[0, 0, 1], stud=False)
    K.g = "Body"
    return W


def bolt(K, p, d, L, w, col, kinks=4):
    """a neon zig-zag lightning bolt from p along d"""
    d = norm(d)
    side = norm([d[1] + 0.001, -d[0], 0.0])
    q = p
    for k in range(kinks):
        nxt = add(add(q, d, L / kinks), side, (0.5 if k % 2 == 0 else -0.5) * L / kinks)
        K.seg(q, nxt, w * (1 - k * 0.12), col, depth=w * 0.6, neon=True)
        q = nxt


def shard(K, base, d, L, w, col, glow=None):
    """a crystal shard: a diamond-cut prism with a real pointed tip (the bake's Pyramid shape), the point glowing"""
    d = norm(d)
    n = [d[1] + 0.3, -d[0] + 0.3, 0.6]  # (turned so it reads as a gem, not a box)
    mid = add(base, d, L * 0.58)
    K.seg(base, mid, w, col, depth=w * 0.8, n=n, stud=False)
    K.seg(mid, add(base, d, L), w, light(col, 0.15), depth=w * 0.8, n=n, stud=False, over=1.0, shape="Pyramid")
    if glow:
        K.seg(add(base, d, L * 0.8), add(base, d, L * 1.03), w * 0.3, glow, depth=w * 0.26, n=n, over=1.0,
              shape="Pyramid", neon=True)


def tube(K, pts, w0, w1, cols, joints=True, **kw):
    """a smooth tapering tube along pts (tentacles, tails, snake bodies)"""
    n = len(pts) - 1
    for i in range(n):
        t = i / max(n - 1, 1)
        w = w0 + (w1 - w0) * t
        K.seg(pts[i], pts[i + 1], w, cols[i % len(cols)], over=1.12, stud=False, **kw)
        if joints and i:
            K.ball(pts[i], w * 1.02, cols[i % len(cols)], **kw)


def curl(p, d, r, turns, steps, up=(0, 1, 0)):
    """points curling from p, starting along d, rolling up toward `up` (tentacle / tail tips)"""
    d = norm(d)
    u = norm(up)
    out = []
    for k in range(1, steps + 1):
        a = k / steps * turns * math.tau
        rr = r * (1 - 0.45 * k / steps)
        out.append([p[i] + d[i] * math.sin(a) * rr + u[i] * (1 - math.cos(a)) * rr for i in range(3)])
    return out


def aura(K, D, y, r, n=8, size=0.9, spin=0.6, tilt=0.0):
    """a ring of glowing gems orbiting the creature (its own group, spinning slowly round the vertical)"""
    K.g = "Aura"
    for k in range(n):
        a = k / n * math.tau
        p = (math.cos(a) * r, y + math.sin(a * 2) * 0.5 + math.sin(a) * tilt, math.sin(a) * r)
        K.box(p, (size, size * 1.6, size), D["g"], tilt=45, yaw=math.degrees(a), neon=True)
    K.move("Aura", (0, y, 0), (0, 1, 0), spin=spin)
    K.g = "Body"


# ============================================================================ Desert: GOLDEN SPHINX
def golden_sphinx(K, D):
    """a seated gold lion statue: upright chest, front paws forward, a striped pharaoh headdress, raised gold wings"""
    GD, GD2, GD3, BL, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    RED = c(220, 50, 60)
    for sd in (-1, 1):  # sitting haunches + hind paws
        K.g = "LegBN" if sd < 0 else "LegBP"
        K.box((sd * 3.0, 3.2, 3.4), (3.0, 5.4, 6.0), GD, lean=-8)
        K.box((sd * 3.1, 0.8, 0.6), (2.6, 1.6, 3.6), GD2)
        for k in (-1, 0, 1):
            K.box((sd * 3.1 + k * 0.8, 0.6, -1.3), (0.7, 1.0, 0.6), GD3, stud=False)
    K.g = "Body"
    K.box((0, 4.8, 3.0), (5.2, 5.0, 6.6), GD)  # rump + belly
    K.box((0, 8.2, 0.2), (5.2, 6.0, 4.6), GD, lean=-14)  # the upright chest
    K.box((0, 8.0, -2.15), (3.6, 4.6, 0.5), GD3, lean=-14, stud=False)  # chest plate
    K.box((0, 8.6, -2.45), (1.4, 1.4, 0.3), G, tilt=45, lean=-14, neon=True)  # a glowing gem on the chest
    for sd in (-1, 1):  # front legs straight down, big paws forward
        K.g = "LegFN" if sd < 0 else "LegFP"
        K.box((sd * 1.9, 4.0, -1.6), (2.0, 6.0, 2.2), GD)
        K.box((sd * 1.9, 0.8, -2.8), (2.6, 1.6, 3.6), GD2)
        for k in (-1, 0, 1):
            K.box((sd * 1.9 + k * 0.8, 0.6, -4.7), (0.7, 1.0, 0.6), GD3, stud=False)
        K.box((sd * 1.9, 2.6, -1.6), (2.3, 0.6, 2.5), BL, stud=False)  # lapis anklet
    K.g = "Body"
    for row, col in enumerate((GD3, BL, RED, GD3)):  # the jewelled collar
        K.box((0, 10.6 - row * 0.55, -1.4 - row * 0.18), (5.6 - row * 0.5, 0.55, 2.2), col, lean=-14, stud=False)
    # ---- HEAD (its own part: it nods and turns)
    K.g = "Head"
    hy, hz = 13.8, -2.2
    K.box((0, hy, hz), (4.0, 4.0, 3.8), GD)
    K.box((0, hy - 1.3, hz - 2.2), (2.6, 1.8, 1.4), GD3)  # muzzle
    K.box((0, hy - 0.6, hz - 2.95), (1.1, 0.6, 0.3), GD2, stud=False)  # nose
    K.box((0, hy - 2.2, hz - 2.0), (2.0, 0.4, 0.8), GD2, stud=False)  # mouth line
    for sd in (-1, 1):
        eye_front(K, (sd * 0.95, hy + 0.5, hz - 1.95), 0.85, G, brow=GD2)
    K.box((0, hy + 2.3, hz + 0.3), (5.0, 1.2, 4.6), GD)  # the nemes headdress
    for k in range(4):
        K.box((0, hy + 1.0 + k * 0.45, hz - 1.93), (4.4 + k * 0.15, 0.3, 0.3), BL, stud=False)
    for sd in (-1, 1):
        K.box((sd * 2.5, hy + 0.6, hz + 0.4), (1.0, 3.6, 4.4), GD)
        for k in range(6):  # lappets falling beside the face: gold / lapis bands
            K.box((sd * 2.55, hy - 1.2 - k * 0.75, hz - 0.7), (1.3, 0.75, 1.8), GD if k % 2 else BL, stud=False)
        for k in range(4):
            K.box((sd * 2.55, hy + 2.2 - k * 0.7, hz + 0.6), (1.1, 0.35, 4.0), BL, stud=False)
    K.box((0, hy + 1.4, hz + 2.6), (4.2, 3.0, 1.2), GD)  # hood back
    K.seg((0, hy + 1.6, hz + 3.0), (0, hy - 1.6, hz + 4.0), 2.0, BL, depth=1.0)  # the braid
    K.seg((0, hy + 2.6, hz - 2.0), (0, hy + 4.4, hz - 2.4), 0.7, GD3, stud=False)  # the cobra on the brow
    K.box((0, hy + 4.6, hz - 2.45), (1.6, 1.3, 0.5), GD3, stud=False)
    K.ball((0, hy + 4.6, hz - 2.8), 0.6, G, neon=True)
    K.seg((0, hy - 2.4, hz - 2.0), (0, hy - 4.0, hz - 2.4), 0.8, BL, stud=False)  # beard
    K.box((0, hy - 4.1, hz - 2.4), (1.0, 0.5, 1.0), GD3, stud=False)
    K.move("Head", (0, 11.4, -1.4), (1, 0, 0), amp=5, speed=1.1, walk=4)
    K.g = "Body"
    for sd in (-1, 1):  # gold feathered wings, raised like the statue, glowing tips
        feather_wing(K, sd, (sd * 2.4, 10.2, 1.4), 0.95, GD2, [GD, GD3, GD], GD3, tip=G, up=1.1, glow_tips=True)
    # ---- TAIL (swishes)
    K.g = "Tail"
    pts = bez([0, 1.6, 6.2], [5.0, 0.6, 7.4], [6.2, 3.6, 4.4], 8)
    tube(K, pts, 1.2, 0.8, [GD, GD2])
    K.box(add(pts[-1], [0, 0.8, 0]), (1.6, 1.8, 1.6), BL, tilt=20)
    K.move("Tail", pts[0], (0, 1, 0), amp=16, speed=1.8)
    K.g = "Body"
    aura(K, D, 9.0, 7.5, n=6, size=1.0, spin=0.5)


# ============================================================================ Frozen: FROST PHOENIX
def frost_phoenix(K, D):
    """a standing ice bird, wings spread wide and high, icicle crest, a long fan of glowing ice tail plumes"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    for sd in (-1, 1):  # two legs + three-toed talons
        K.g = "LegN" if sd < 0 else "LegP"
        K.box((sd * 1.5, 5.2, 0.4), (2.2, 2.6, 2.4), C)
        K.seg((sd * 1.5, 4.4, 0.4), (sd * 1.6, 1.0, 0.0), 0.9, Dk, stud=False)
        for k in (-1, 0, 1):
            K.spike((sd * 1.6, 0.5, 0.0), [k * 0.5 + sd * 0.1, -0.15, -1], 1.8, 0.6, [Dk, A], tiers=2)
        K.spike((sd * 1.6, 0.5, 0.2), [0, -0.15, 1], 1.0, 0.5, [Dk], tiers=1)
    K.g = "Body"
    # a big proud chest, layered ice-feather V's down the front, a glowing frost heart
    K.box((0, 8.2, 0.4), (5.4, 5.8, 4.8), C, lean=-10)
    K.box((0, 5.8, 1.0), (4.4, 2.6, 4.2), C)
    K.box((0, 10.6, 0.0), (4.4, 1.6, 4.0), C, lean=-10)
    for k in range(4):
        y = 9.8 - k * 1.2
        for sd in (-1, 1):
            K.seg((0, y - 0.6, -2.3 + k * 0.1), (sd * 2.0, y + 0.4, -2.1 + k * 0.1), 1.0, [B, A][k % 2], depth=0.35,
                  stud=False)
    K.box((0, 9.0, -2.5), (1.4, 1.4, 0.3), G, tilt=45, neon=True)
    # ---- HEAD (bobs and looks)
    K.g = "Head"
    K.box((0, 11.6, -0.5), (3.0, 2.6, 3.0), C)  # neck
    hy, hz = 13.6, -0.9
    K.box((0, hy, hz), (3.2, 3.0, 3.4), C)
    K.spike((0, hy - 0.2, hz - 1.7), [0, -0.4, -1], 2.4, 1.4, [B, A], tiers=2)  # the hooked beak
    for sd in (-1, 1):
        eye_side(K, (sd * 1.62, hy + 0.3, hz - 0.8), 1.0, G, sd)
        K.box((sd * 1.1, hy + 1.1, hz - 1.4), (1.3, 0.4, 0.9), Dk, tilt=-sd * 22, stud=False)  # angry brow
    for k in range(5):  # the icicle crest sweeping up and back, glowing tips
        x = (k - 2) * 0.55
        b = (x, hy + 1.4, hz + 0.2 + abs(x) * 0.3)
        dd = norm([x * 0.3, 1, 0.45])
        L = 3.2 - abs(x) * 0.7
        K.spike(b, dd, L, 0.7, [B, A], tiers=2)
        K.spike(add(b, dd, L), dd, 0.8, 0.45, [G], tiers=1, neon=True)
    K.move("Head", (0, 10.8, -0.4), (1, 0, 0), amp=7, speed=1.5, walk=6)
    K.g = "Body"
    for sd in (-1, 1):  # wings spread wide and high, icy primaries with glowing tips + ice shards on the edge
        W = feather_wing(K, sd, (sd * 2.4, 10.4, 0.9), 1.1, Dk, [A, B, light(A, 0.25)], C, tip=G, up=1.05, n=10,
                         glow_tips=True)
        K.g = "WingN" if sd < 0 else "WingP"
        for k in range(3):
            K.spike(add(W, [-sd * k * 1.6, -k * 1.4, -0.3]), [sd * 0.3, 1, 0], 1.6 - k * 0.2, 0.6, [B, light(A, 0.4)],
                    tiers=2)
        K.g = "Body"
    # ---- TAIL: a long fan of ice plumes with glowing spines (sways)
    K.g = "Tail"
    for k in range(5):
        x = (k - 2) * 0.6
        b = (x * 0.5, 6.2, 2.6)
        d = norm([x * 0.35, -0.42, 1])
        L = 8.8 - abs(k - 2) * 1.2
        e = add(b, d, L)
        K.seg(b, e, 1.7, [A, B][k % 2], depth=0.35, n=[0, 1, 0], stud=False)
        K.seg(add(b, d, 1.0), add(e, d, -0.4), 0.35, G, depth=0.42, n=[0, 1, 0], neon=True)
        K.spike(e, d, 1.8, 1.5, [G], tiers=1, n=[0, 1, 0], neon=True)
    K.move("Tail", (0, 6.2, 2.4), (0, 1, 0), amp=9, speed=1.2, walk=6)
    K.g = "Body"
    aura(K, D, 7.0, 6.0, n=8, size=0.8, spin=-0.7)


# ============================================================================ Storm: STORM PEGASUS
def storm_pegasus(K, D):
    """a powerful dark horse, head high, storm-cloud mane and tail, lightning running over it, raised wings"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    CL, CL2 = c(120, 130, 165), c(165, 175, 205)
    for fb, z in (("F", -3.4), ("B", 4.0)):  # four legs: thigh, slim shin, dark hoof with a glowing band
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            K.box((sd * 1.7, 6.6, z), (2.2, 3.6, 2.8 if fb == "B" else 2.4), C, lean=-10 if fb == "B" else 6)
            K.box((sd * 1.7, 3.4, z - 0.2), (1.4, 3.4, 1.5), C)
            K.box((sd * 1.7, 1.5, z - 0.3), (1.7, 0.5, 1.8), G, neon=True)
            K.box((sd * 1.7, 0.6, z - 0.4), (2.0, 1.2, 2.2), Dk)
    K.g = "Body"
    K.box((0, 8.6, 0.4), (4.6, 4.8, 8.8), C)  # barrel
    K.box((0, 9.2, -3.6), (4.8, 5.2, 2.6), C, lean=-10)  # chest
    K.box((0, 8.0, 4.4), (4.4, 4.2, 2.0), C)  # rump
    K.box((0, 6.5, 0.4), (3.8, 0.6, 7.2), Dk, stud=False)  # belly shade
    for sd in (-1, 1):  # lightning running over its body
        bolt(K, (sd * 2.35, 10.4, -2.8), [0, -0.35, 1], 7.6, 0.7, G, kinks=5)
    # ---- HEAD + NECK (tosses its head)
    K.g = "Head"
    K.seg((0, 10.2, -3.8), (0, 14.6, -6.0), 2.8, C, depth=3.4)
    hy, hz = 15.4, -7.2
    K.box((0, hy, hz), (2.6, 2.6, 3.0), C)
    K.box((0, hy - 1.2, hz - 2.2), (2.2, 2.0, 3.0), C, lean=22)
    K.box((0, hy - 2.0, hz - 3.4), (2.0, 1.2, 1.2), Dk)
    for sd in (-1, 1):
        K.box((sd * 0.6, hy - 1.9, hz - 4.0), (0.5, 0.5, 0.3), BLACK, stud=False)  # nostrils
        eye_side(K, (sd * 1.32, hy + 0.3, hz - 0.6), 0.9, G, sd)
        K.box((sd * 0.95, hy + 1.0, hz - 1.0), (1.0, 0.4, 0.9), Dk, tilt=-sd * 20, stud=False)
        K.spike((sd * 0.8, hy + 1.2, hz + 0.7), [sd * 0.2, 1, 0.2], 1.6, 0.8, [C, Dk], tiers=2)  # ears
        bolt(K, (sd * 1.45, 14.0, -5.6), [0, -1, 0.45], 4.0, 0.5, G, kinks=3)
    p = (0, hy + 1.5, hz - 0.6)  # a lightning-bolt horn
    for k, d in enumerate(([0.2, 1, -0.5], [-0.5, 0.8, -0.3], [0.4, 1, -0.4])):
        q = add(p, norm(d), 1.2 - k * 0.15)
        K.seg(p, q, 0.6 - k * 0.12, G, neon=True)
        p = q
    for k in range(6):  # the storm-cloud mane down the neck
        K.ball(lerp((0, hy + 1.4, hz + 1.4), (0, 10.6, -2.2), k / 5), 2.2 - k * 0.12, [CL, CL2][k % 2])
    K.ball((0, hy + 1.6, hz - 0.4), 1.6, CL2)
    K.move("Head", (0, 10.2, -3.6), (1, 0, 0), amp=10, speed=1.1, walk=9)
    K.g = "Body"
    # ---- TAIL: storm clouds streaming back with a bolt inside (swishes)
    K.g = "Tail"
    tp = bez([0, 9.4, 5.4], [0, 9.0, 8.6], [0, 4.0, 9.6], 6)
    for k, p in enumerate(tp):
        K.ball(p, 2.4 - k * 0.2, [CL, CL2][k % 2])
    bolt(K, (0, 8.4, 7.4), [0, -1, 0.3], 4.6, 0.55, G, kinks=3)
    K.move("Tail", tp[0], (0, 1, 0), amp=28, speed=1.9)
    K.g = "Body"
    for sd in (-1, 1):  # big feathered wings raised high, silver primaries, glowing tips
        feather_wing(K, sd, (sd * 2.0, 10.6, -1.4), 1.0, Dk, [B, CL2, B], C, tip=G, up=1.2, glow_tips=True)
    aura(K, D, 8.0, 7.0, n=6, size=0.7, spin=1.0)


# ============================================================================ Jungle: JADE KONG
def jade_kong(K, D):
    """a gorilla KING: massive arms, jade armour with glowing gems + veins, a tall spiked gold crown"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    GD, RED = c(255, 205, 70), c(220, 50, 60)
    # a huge barrel chest leaning forward, short legs behind, massive arms in front (it knuckle-walks)
    K.box((0, 10.0, -1.2), (8.4, 7.4, 6.4), C, lean=-18)
    K.box((0, 8.0, 3.2), (7.0, 5.4, 5.0), C)
    K.box((0, 9.6, -4.3), (5.4, 5.0, 0.6), B, lean=-18)  # chest skin
    K.box((0, 10.4, -4.75), (2.6, 2.6, 0.4), GD, lean=-18, stud=False)  # the jewelled medallion
    K.box((0, 10.4, -4.95), (1.6, 1.6, 0.4), G, tilt=45, lean=-18, neon=True)
    for sd in (-1, 1):
        K.seg((sd * 2.6, 13.2, -3.4), (0, 11.4, -4.8), 0.4, GD, stud=False)
        bolt(K, (sd * 1.6, 9.0, -4.7), [sd * 0.4, -1, 0.2], 3.2, 0.3, G, kinks=3)  # glowing jade veins
    for sd in (-1, 1):  # big jade shoulder armour: two layered plates, a row of glowing gems, spikes
        K.box((sd * 4.8, 13.2, -2.0), (4.4, 2.6, 5.2), A, tilt=sd * 20)
        K.box((sd * 5.4, 11.8, -2.0), (3.6, 1.2, 5.4), dark(A, 0.3), tilt=sd * 20, stud=False)
        K.box((sd * 5.0, 13.4, -4.65), (3.8, 0.5, 0.3), GD, tilt=sd * 20, stud=False)
        for k in range(4):
            K.ball((sd * (3.6 + k * 0.75), 14.3 - k * 0.3, -4.6), 0.75, G, neon=True)
        for k in range(3):
            K.spike([sd * (4.4 + k * 0.9), 14.4 - k * 0.3, -1.0 + k * 0.6], [sd * 0.45, 1, 0.2], 2.8 - k * 0.4, 1.2,
                    [A, light(A, 0.3)], tiers=2)
    K.box((0, 8.6, 0.2), (8.8, 0.8, 7.0), GD)  # gold belt
    K.box((0, 8.6, -3.35), (1.4, 1.4, 0.4), G, tilt=45, neon=True)
    for sd in (-1, 1):
        K.g = "LegFN" if sd < 0 else "LegFP"  # the arms
        K.box((sd * 5.6, 10.4, -3.0), (3.4, 5.4, 3.4), C, tilt=sd * 8)
        K.box((sd * 6.0, 5.6, -4.4), (3.2, 5.0, 3.2), C)
        K.box((sd * 6.0, 6.8, -4.4), (3.6, 1.0, 3.6), A, stud=False)  # jade bracer
        K.box((sd * 6.0, 6.8, -6.25), (1.0, 0.7, 0.3), G, neon=True)
        K.box((sd * 6.0, 1.6, -5.0), (4.0, 3.2, 4.2), Dk)  # huge fists
        for k in range(3):
            K.box((sd * 6.0 + (k - 1) * 1.2, 2.6, -7.2), (1.0, 1.2, 0.6), Dk)
        K.g = "LegBN" if sd < 0 else "LegBP"  # short legs
        K.box((sd * 2.8, 3.4, 4.0), (3.2, 4.6, 3.4), C)
        K.box((sd * 2.8, 0.8, 3.4), (3.6, 1.6, 4.4), Dk)
        K.g = "Body"
    for i in range(5):  # jade spikes down its back
        K.spike([0, 13.6 - i * 1.1, -0.4 + i * 1.4], [0, 1, 0.5], 2.4, 1.2, [A, light(A, 0.3)], tiers=2)
    # ---- HEAD (looks around): heavy brow, glowing eyes, fangs, a TALL spiked crown with glowing gems
    K.g = "Head"
    x, y, z = 0, 14.0, -4.6
    K.box((x, y + 1.2, z - 1.4), (5.2, 4.8, 4.6), C)
    K.box((x, y + 2.6, z - 3.6), (5.4, 1.2, 1.4), Dk)  # the brow ridge
    K.box((x, y - 0.2, z - 3.9), (4.0, 3.0, 1.6), B)  # face
    K.box((x, y - 1.4, z - 4.4), (3.4, 1.0, 1.4), Dk, lean=10)
    for sd in (-1, 1):
        eye_front(K, (x + sd * 1.1, y + 1.5, z - 4.75), 1.0, G, brow=Dk)
        K.spike((x + sd * 1.0, y - 1.0, z - 5.0), [0, -1, -0.1], 1.3, 0.6, [TOOTH], tiers=1)
        K.box((x + sd * 2.8, y + 1.0, z - 1.2), (0.8, 1.6, 1.4), Dk)  # ears
    K.box((x, y + 3.9, z - 1.4), (5.0, 1.0, 4.2), GD)  # crown band
    K.box((x, y + 3.9, z - 3.55), (5.0, 0.4, 0.2), RED, stud=False)
    for k in range(5):
        h = (2.2, 2.8, 3.6, 2.8, 2.2)[k]
        px = x - 2.0 + k * 1.0
        K.spike((px, y + 4.3, z - 2.8), [(k - 2) * 0.12, 1, 0], h, 0.9, [GD, light(GD, 0.3)], tiers=2)
        K.ball((px, y + 4.6, z - 3.4), 0.65, G, neon=True)
    K.move("Head", (0, 14.0, -3.0), (0, 1, 0), amp=14, speed=0.6, walk=5)
    K.g = "Body"
    aura(K, D, 10.0, 8.5, n=8, size=1.0, spin=0.45)


# ============================================================================ Candy: GUMMY OCTOPUS
def gummy_octopus(K, D):
    """a fierce jelly kraken: a big glossy dome head, angry glowing eyes, a grin of sharp teeth, sprinkles,
    a spiked candy crown, four tentacles raised behind it and four curled on the ground - EIGHT moving tentacles"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    SPR = [c(255, 80, 80), c(80, 200, 255), c(255, 230, 70), c(120, 230, 120), c(255, 255, 255)]
    for k, ad in enumerate((-25, -155, -65, -115, 25, 155, 65, 115)):
        K.g = "T%d" % (k + 1)
        a = math.radians(ad)
        ca, sa = math.cos(a), math.sin(a)
        if k < 4:
            pts = bez([ca * 2.4, 4.4, sa * 2.4], [ca * 5.4, 0.9, sa * 5.4], [ca * 8.0, 1.0, sa * 8.0], 6)
            pts += curl(pts[-1], [ca, 0, sa], 1.3, 0.75, 5)
            tube(K, pts, 2.4, 0.7, [C, Dk])
        else:
            pts = bez([ca * 2.4, 7.0, sa * 2.4], [ca * 6.6, 8.0, sa * 6.6], [ca * 6.4, 14.0, sa * 6.4], 7)
            pts += curl(pts[-1], [0, 1, 0], 1.4, 0.75, 5, up=[ca, 0, sa])
            tube(K, pts, 2.2, 0.7, [C, Dk])
            K.ball(pts[-1], 0.9, G, neon=True)  # a glowing candy tip
        for j in range(2, len(pts) - 2, 2):  # suckers on the underside
            K.ball(add(pts[j], [0, -0.7, 0]), 0.6, B)
        K.move(K.g, pts[0], (-sa, 0, ca), amp=8 if k < 4 else 13, speed=1.5, phase=k * 0.8, walk=10)
    K.g = "Body"
    K.ball((0, 5.2, 0.4), 6.0, Dk)  # the body + the big dome head
    K.ball((0, 9.6, 0.8), 7.6, C)
    K.ball((0, 12.2, 1.6), 5.6, C)
    K.ball((0, 9.0, -1.8), 4.6, light(C, 0.15))  # face
    for sd in (-1, 1):  # angry eyes
        K.ball((sd * 1.5, 10.0, -3.6), 2.0, c(250, 250, 245))
        K.box((sd * 1.5, 10.0, -4.5), (1.4, 1.0, 0.3), G, neon=True)
        K.box((sd * 1.5, 10.0, -4.65), (0.4, 0.9, 0.3), BLACK, stud=False)
        K.box((sd * 1.5, 11.2, -4.2), (2.4, 0.6, 0.8), dark(C, 0.35), tilt=sd * 22, stud=False)
    K.box((0, 7.4, -3.7), (3.0, 1.6, 0.6), c(90, 15, 50), stud=False)  # the mouth + big fangs
    for k in range(4):
        x = -1.05 + k * 0.7
        K.spike((x, 8.2, -4.05), [0, -1, -0.1], 1.3 if k in (0, 3) else 1.0, 0.7, [TOOTH, TOOTH], tiers=2)
    for x in (-0.7, 0.7):
        K.spike((x, 6.6, -4.0), [0, 1, -0.1], 1.0, 0.65, [TOOTH, TOOTH], tiers=2)
    K.box((0, 15.4, 1.2), (4.4, 1.0, 4.0), A)  # the candy crown with a big centre spike + glowing gems
    for k in range(5):
        x = -1.6 + k * 0.8
        K.spike((x, 15.8, 0.0), [x * 0.15, 1, 0], 1.6 + (k == 2) * 1.6, 0.9, [A, light(A, 0.3)], tiers=2)
        K.ball((x, 15.5, -0.9), 0.5, G, neon=True)
    K.ball((0, 19.2, 0.0), 0.9, G, neon=True)
    for k in range(34):  # rainbow sprinkles all over the dome (the face kept clear)
        th, ph = K.rng.uniform(0, math.tau), K.rng.uniform(0.15, 1.25)
        p = [math.sin(ph) * math.cos(th) * 3.9, 10.2 + math.cos(ph) * 3.9, 0.8 + math.sin(ph) * math.sin(th) * 3.9]
        if p[2] < -2.2 and p[1] < 12.0:
            continue
        K.box(p, (0.3, 0.8, 0.3), SPR[k % 5], tilt=K.rng.uniform(0, 180), lean=K.rng.uniform(0, 180), stud=False)
    aura(K, D, 9.0, 9.5, n=8, size=0.9, spin=0.6)


# ============================================================================ Crystal: PRISM TITAN
def prism_titan(K, D):
    """a hulking crystal golem: a clean faceted body, a blazing star core with glowing veins, three BIG shards fanned
    on each shoulder + three on its back (glowing tips, none crossing), crystal fists, a three-shard crown,
    prism shards orbiting well clear of it"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    K.box((0, 11.0, 0.2), (8.4, 7.2, 6.0), C, tilt=4, yaw=8)  # one faceted chest (no crossing boxes)
    K.box((0, 7.6, 0.4), (6.4, 3.6, 5.0), Dk)  # hips
    K.box((0, 11.2, -2.95), (4.8, 4.8, 0.4), Dk, tilt=45, stud=False)  # the core's setting
    K.box((0, 11.2, -3.15), (3.4, 3.4, 0.4), G, tilt=45, neon=True)  # the star core
    K.box((0, 11.2, -3.3), (2.0, 2.0, 0.4), B, tilt=45, stud=False)
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        K.spike((math.cos(a) * 1.6, 11.2 + math.sin(a) * 1.6, -3.3), [math.cos(a), math.sin(a), 0], 1.8, 0.9, [G],
                tiers=1, n=[0, 0, 1], neon=True)
    for sd in (-1, 1):
        bolt(K, (sd * 2.0, 9.4, -3.1), [sd * 0.5, -1, 0], 2.6, 0.3, G, kinks=3)  # glowing veins
    for sd in (-1, 1):  # shoulders: a crystal pauldron with three big shards fanned outward
        K.box((sd * 5.4, 13.6, 0), (4.0, 3.2, 4.4), A, tilt=sd * 16)
        for base, d, L, w, col in (([sd * 5.0, 15.0, -1.2], [sd * 0.35, 1, -0.25], 5.8, 2.2, A),
                                   ([sd * 6.6, 14.6, 0.0], [sd * 1.0, 0.7, 0.0], 4.4, 1.8, B),
                                   ([sd * 5.0, 15.0, 1.3], [sd * 0.3, 1, 0.55], 4.8, 1.8, C)):
            shard(K, base, d, L, w, col, glow=G)
    for x in (-2.2, 0.0, 2.2):  # three shards down its back
        shard(K, [x, 12.6 - abs(x) * 0.4, 3.0], [x * 0.15, 0.8, 1], 4.6 - abs(x) * 0.4, 1.9, [A, B][int(abs(x) > 0)],
              glow=G)
    for sd in (-1, 1):
        K.g = "LegFN" if sd < 0 else "LegFP"  # arms down to big crystal fists
        K.box((sd * 6.0, 9.4, -0.4), (3.0, 4.8, 3.0), C)
        K.box((sd * 6.4, 5.4, -0.8), (4.4, 4.2, 4.4), A, tilt=8)
        for k in (-1, 1):
            shard(K, [sd * 6.4 + k * 1.0, 6.4, -2.6], [k * 0.25, 0.35, -1], 2.4, 1.3, light(A, 0.35))
        K.g = "LegBN" if sd < 0 else "LegBP"
        K.box((sd * 2.4, 3.6, 0.4), (3.2, 5.2, 3.4), Dk)
        K.box((sd * 2.4, 0.8, -0.2), (3.8, 1.6, 4.6), C)
        K.g = "Body"
    # ---- HEAD (turns slowly): a crystal skull with a glowing visor + a three-shard crown
    K.g = "Head"
    K.box((0, 16.0, -0.4), (4.2, 3.6, 4.0), C, tilt=4)
    K.box((0, 16.2, -2.45), (3.4, 0.9, 0.3), G, neon=True)
    for sd in (-1, 1):
        K.box((sd * 1.0, 16.9, -2.5), (1.6, 0.5, 0.4), Dk, tilt=sd * 16, stud=False)
    for x, L in ((-1.3, 3.0), (0.0, 4.2), (1.3, 3.0)):
        shard(K, [x, 17.4, -0.4], [x * 0.35, 1, 0.1], L, 1.5, [A, B][int(x == 0)], glow=G)
    K.move("Head", (0, 14.4, -0.4), (0, 1, 0), amp=12, speed=0.5, walk=4)
    K.g = "Body"
    # ---- prism shards orbiting it, well clear of its fists
    K.g = "Aura"
    for k in range(6):
        a = k / 6 * math.tau
        p = (math.cos(a) * 11.5, 11.0 + math.sin(a * 3) * 1.0, math.sin(a) * 11.5)
        shard(K, add(p, [0, -1.4, 0]), [0, 1, 0], 2.8, 1.2, [A, B, C][k % 3], glow=G)
    K.move("Aura", (0, 11, 0), (0, 1, 0), spin=0.5)
    K.g = "Body"


# ============================================================================ Wasteland: SLUDGE SERPENT
def sludge_serpent(K, D):
    """a giant toxic cobra: a thick coil on the ground, its neck rising to strike (sways like a cobra), a wide hood
    with glowing radioactive markings, a gaping mouth with dripping fangs, a flicking tail"""
    C, Dk, B, A, G = D["c"], D["d"], D["b"], D["a"], D["g"]
    T1 = 1.7 * math.tau
    pts = []  # the coil: from the tail tip on the outside, spiralling in and up
    for k in range(26):
        th = k / 25 * T1
        r = 6.6 - 3.0 * k / 25
        pts.append([r * math.cos(th - math.pi / 2 + 0.6), 1.0 + 1.9 * k / 25, r * math.sin(th - math.pi / 2 + 0.6) + 1.4])
    for i in range(len(pts) - 1):
        K.g = "Tail" if i < 7 else "Body"  # the last stretch of the tail flicks on its own
        t = i / (len(pts) - 2)
        w = 0.6 + 2.6 * min(1.0, t * 1.6)
        K.seg(pts[i], pts[i + 1], w, [C, Dk][i % 2], over=1.15, stud=False)
        K.ball(pts[i + 1], w, [C, Dk][i % 2])
        if i % 3 == 1 and t > 0.25:
            K.box(add(pts[i], [0, w * 0.5, 0]), (w * 0.5, 0.3, w * 0.5), G, neon=True)  # glowing scale spots
    K.spike(pts[0], [pts[0][i] - pts[1][i] for i in range(3)], 1.6, 0.7, [G], tiers=1, neon=True)
    K.move("Tail", pts[7], (0, 1, 0), amp=18, speed=2.4)
    # ---- NECK + HOOD + HEAD (one part: it sways side to side, ready to strike)
    K.g = "Neck"
    neck = bez(pts[-1], [0, 8.0, 2.6], [0, 13.0, -1.2], 8)
    for i in range(len(neck) - 1):
        K.seg(neck[i], neck[i + 1], 3.0, C, over=1.15, stud=False)
        K.ball(neck[i + 1], 3.0, C)
        K.box(add(lerp(neck[i], neck[i + 1], 0.5), [0, 0, -1.45]), (1.8, 0.8, 0.3), A, stud=False)  # belly plates
    hy, hz = 12.4, -0.6
    for sd in (-1, 1):  # the hood flaring out
        for k in range(5):
            K.box((sd * (1.4 + k * 0.9), hy - k * 0.35, hz + 0.5 + k * 0.15), (1.5, 6.6 - k * 0.8, 0.8),
                  C if k % 2 else Dk, tilt=sd * (10 + k * 6))
        K.box((sd * 2.9, hy + 0.4, hz - 0.05), (1.6, 1.6, 0.3), G, neon=True)  # the hood "eye" markings
        K.box((sd * 2.9, hy + 0.4, hz - 0.12), (0.7, 0.7, 0.3), BLACK, stud=False)
        K.box((sd * 3.8, hy - 1.6, hz - 0.05), (0.6, 2.2, 0.3), G, tilt=sd * 20, neon=True)
    K.box((0, hy - 1.0, hz - 0.1), (2.2, 3.6, 0.4), A, stud=False)  # pale throat plate
    y0, z0 = 15.2, -2.2  # the head, mouth wide open
    K.box((0, y0 + 0.6, z0), (3.4, 1.6, 4.0), C)
    K.box((0, y0 + 0.4, z0 - 2.4), (2.6, 1.2, 1.6), C)
    K.box((0, y0 - 1.6, z0 - 1.2), (2.8, 0.9, 3.6), Dk, lean=-28)  # dropped lower jaw
    K.box((0, y0 - 0.5, z0 - 1.4), (2.4, 1.4, 2.6), c(140, 20, 40), stud=False)
    for sd in (-1, 1):
        eye_side(K, (sd * 1.72, y0 + 1.0, z0 - 1.0), 0.9, G, sd)
        K.box((sd * 1.2, y0 + 1.6, z0 - 1.4), (1.2, 0.4, 1.4), Dk, tilt=-sd * 20, stud=False)
        K.spike((sd * 0.9, y0 - 0.1, z0 - 2.9), [0, -1, -0.15], 1.6, 0.5, [TOOTH], tiers=2)  # fangs
        K.seg((sd * 0.9, y0 - 1.8, z0 - 3.1), (sd * 0.9, y0 - 3.0, z0 - 3.1), 0.35, G, neon=True)  # venom drip
        K.ball((sd * 0.9, y0 - 3.2, z0 - 3.1), 0.55, G, neon=True)
    K.seg((0, y0 - 0.9, z0 - 2.4), (0, y0 - 1.6, z0 - 4.4), 0.35, G, neon=True)  # forked tongue
    for sd in (-1, 1):
        K.seg((0, y0 - 1.6, z0 - 4.4), (sd * 0.4, y0 - 1.8, z0 - 5.0), 0.3, G, neon=True)
    K.move("Neck", pts[-1], (0, 0, 1), amp=7, speed=0.9, walk=5)
    K.g = "Body"
    for k in range(7):  # toxic sludge pooled round the coil
        a = k / 7 * math.tau
        K.box((math.cos(a) * 6.4, 0.15, math.sin(a) * 5.6 + 1.4), (2.0, 0.3, 1.6), G, yaw=math.degrees(a), neon=True)
    aura(K, D, 6.0, 8.5, n=7, size=0.8, spin=-0.5)


# ============================================================================ Shadow: ECLIPSE REAPER
def eclipse_reaper(K, D):
    """a floating hooded reaper: tattered cloak, burning eyes in the dark hood (turns to look), bat wings, a blazing
    eclipse ring spinning behind it, one huge scythe it swings, purple wisps orbiting"""
    C, Dk, A, G = D["c"], D["d"], D["a"], D["g"]
    BONE, PUR = c(225, 220, 205), c(70, 35, 110)
    for k, (y, w, d) in enumerate(((3.0, 7.0, 6.4), (5.6, 6.2, 5.6), (8.2, 5.6, 5.0), (10.8, 5.2, 4.6), (13.2, 5.0, 4.4))):
        K.box((0, y, 0), (w, 2.8, d), C if k % 2 == 0 else Dk)
    for k in range(10):  # tattered hem
        a = k / 10 * math.tau
        K.spike([math.cos(a) * 3.0, 1.8, math.sin(a) * 2.8], [math.cos(a) * 0.3, -1, math.sin(a) * 0.3], 2.0, 1.4, [Dk],
                tiers=2)
    for k in range(8):  # golden chains across the cloak
        a = k / 8 * math.pi
        K.box((math.cos(a) * 2.8, 9.0 + math.sin(a) * 0.6, -2.6), (0.6, 0.4, 0.3), A, stud=False)
    K.box((-3.8, 10.0, -1.0), (2.0, 5.0, 2.0), Dk, tilt=-22)  # left sleeve + open bony claw
    K.box((-4.6, 7.8, -1.8), (1.2, 1.0, 1.2), BONE, stud=False)
    for k in range(4):
        K.spike((-4.6, 7.6, -1.8), [-0.3 + (k - 1.5) * 0.25, -1, -0.6], 1.5, 0.35, [BONE], tiers=2)
    # ---- HOOD (turns to look at you): the void inside, burning eyes
    K.g = "Head"
    K.box((0, 16.2, 0.2), (5.4, 4.6, 5.2), C)
    K.box((0, 18.4, 1.0), (3.6, 1.4, 3.6), C)
    K.spike([0, 18.6, 1.8], [0, 0.4, 1], 2.0, 1.6, [C, Dk], tiers=2)
    K.box((0, 15.8, -2.3), (3.8, 3.4, 0.3), c(5, 3, 10), stud=False)
    for sd in (-1, 1):
        K.box((sd * 0.8, 16.0, -2.5), (1.1, 0.9, 0.2), G, neon=True)
        K.box((sd * 0.8, 16.6, -2.55), (1.4, 0.3, 0.2), c(5, 3, 10), tilt=sd * 18, stud=False)
    K.move("Head", (0, 14.2, 0.2), (0, 1, 0), amp=14, speed=0.5)
    # ---- SCYTHE ARM (swings the scythe): sleeve, bony hand, a huge scythe with a glowing edge
    K.g = "Scythe"
    K.box((3.8, 10.0, -1.0), (2.0, 5.0, 2.0), Dk, tilt=22)
    K.box((4.6, 7.8, -1.8), (1.2, 1.0, 1.2), BONE, stud=False)
    K.seg([4.8, 1.0, -2.0], [4.8, 21.0, -2.0], 0.8, c(70, 50, 40), stud=False)
    for y in (6.0, 12.0):
        K.box((4.8, y, -2.0), (1.0, 0.5, 1.0), A, stud=False)
    blade = bez([4.8, 20.4, -2.0], [1.0, 22.6, -2.6], [-1.6, 19.4, -4.4], 6)
    for i in range(len(blade) - 1):
        w = 2.4 * (1 - i / (len(blade) - 1)) + 0.4
        K.seg(blade[i], blade[i + 1], w, A, depth=0.35, n=[0, 1, 0.2], stud=False)
        K.seg(add(blade[i], [0, -w * 0.45, 0]), add(blade[i + 1], [0, -w * 0.45, 0]), 0.35, G, depth=0.4,
              n=[0, 1, 0.2], neon=True)
    K.move("Scythe", (3.4, 12.2, -1.0), (1, 0, 0), amp=8, speed=0.9, walk=10)
    # ---- the ECLIPSE: a black sun with a blazing ring, spinning behind its head
    K.g = "Halo"
    ctr = [0, 16.6, 3.6]
    K.box(ctr, (0.5, 7.0, 7.0), c(8, 4, 12), shape="Cylinder", yaw=90, stud=False)
    for k in range(24):
        a = k / 24 * math.tau
        K.box(add(ctr, [math.cos(a) * 4.0, math.sin(a) * 4.0, 0.1]), (1.1, 0.6 + (k % 2) * 1.1, 0.3), G, neon=True,
              tilt=math.degrees(a) + 90)
    K.move("Halo", ctr, (0, 0, 1), spin=0.8)
    K.g = "Body"
    for sd in (-1, 1):  # tattered bat wings behind the shoulders
        K.g = "WingN" if sd < 0 else "WingP"
        S = [sd * 2.4, 13.6, 2.2]
        E = add(S, [sd * 3.6, 3.4, 1.0])
        W = add(E, [sd * 3.4, 1.4, 0.8])
        K.seg(S, E, 1.0, Dk)
        K.seg(E, W, 0.8, Dk)
        K.ball(E, 1.1, Dk)
        tips = [add(W, [sd * 1.0, -2.4, 0.2]), add(W, [-sd * 1.2, -5.4, 0.2]), add(W, [-sd * 3.6, -7.0, 0.1])]
        for t in tips:
            K.seg(W, t, 0.45, Dk, stud=False)
        prev = W
        for t, base in zip(tips, (W, E, S)):  # membrane panels between the fingers
            K.seg(lerp(prev, t, 0.5), lerp(base, t, 0.15), 3.4, PUR, depth=0.25, n=[0, 0, 1], stud=False)
            prev = t
        K.seg(lerp(E, tips[2], 0.5), lerp(S, add(S, [0, -4, 0]), 0.5), 3.6, PUR, depth=0.25, n=[0, 0, 1], stud=False)
        K.g = "Body"
    K.g = "Aura"  # wisps orbiting it
    for k in range(7):
        a = k / 7 * math.tau
        p = [math.cos(a) * 5.0, 5.0 + k * 1.6, math.sin(a) * 3.6]
        K.ball(p, 1.0 - k * 0.05, G, neon=True)
        K.ball(add(p, [0.3, 0.9, 0.2]), 0.6, G, neon=True)
    K.move("Aura", (0, 10, 0), (0, 1, 0), spin=0.7)
    K.g = "Body"


MYTHICS = {
    "Pet_GoldenSphinx": (golden_sphinx, dict(c=c(240, 185, 60), d=c(185, 125, 40), b=c(255, 225, 120), a=c(35, 75, 175),
                                             g=c(60, 235, 235))),
    "Pet_FrostPhoenix": (frost_phoenix, dict(c=c(185, 225, 250), d=c(90, 150, 215), b=c(240, 250, 255),
                                             a=c(140, 205, 250), g=c(120, 230, 255))),
    "Pet_StormPegasus": (storm_pegasus, dict(c=c(40, 52, 90), d=c(24, 30, 55), b=c(215, 222, 240), a=c(255, 225, 70),
                                             g=c(255, 235, 80))),
    "Pet_JadeKong": (jade_kong, dict(c=c(40, 52, 48), d=c(24, 32, 30), b=c(80, 92, 88), a=c(40, 150, 90),
                                     g=c(90, 255, 120))),
    "Pet_GummyOctopus": (gummy_octopus, dict(c=c(240, 60, 160), d=c(170, 40, 160), b=c(255, 190, 230),
                                             a=c(255, 110, 190), g=c(255, 235, 60))),
    "Pet_PrismTitan": (prism_titan, dict(c=c(50, 110, 230), d=c(80, 45, 170), b=c(170, 230, 255), a=c(160, 90, 255),
                                         g=c(255, 70, 220))),
    "Pet_SludgeSerpent": (sludge_serpent, dict(c=c(30, 70, 45), d=c(18, 40, 28), b=c(120, 200, 90),
                                               a=c(110, 220, 70), g=c(150, 255, 60))),
    "Pet_EclipseReaper": (eclipse_reaper, dict(c=c(26, 18, 38), d=c(12, 8, 20), b=c(70, 50, 100), a=c(255, 200, 60),
                                               g=c(255, 140, 40))),
}


def build_one(key):
    fn, D = MYTHICS[key]
    K = MKit(zlib.crc32(key.encode()) & 0xFFFF)  # (a stable seed: Python's hash() changes every run)
    fn(K, dict(D))
    lo = min(p["cf"][1] - p["size"][1] / 2 for p in K.parts)  # stand on the ground
    for p in K.parts:
        p["cf"][1] -= lo
    for m in K.moves.values():
        m["joint"][1] -= lo
    stud_glow(K)
    return {"glow": D["g"], "parts": K.parts, "moves": K.moves}


if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(MYTHICS)
    os.makedirs(out, exist_ok=True)
    kit = {k: build_one(k) for k in only}
    json.dump(kit, open(os.path.join(out, "mythics_kit.json"), "w"))
    for k, v in kit.items():
        gs = {}
        for p in v["parts"]:
            gs[p["g"]] = gs.get(p["g"], 0) + 1
        print(k, len(v["parts"]), gs)
