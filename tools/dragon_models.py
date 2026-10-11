"""EPIC DRAGON PETS built from studded blocks (baked with tools/blender_dragon_bake.py).
python tools/dragon_models.py <out_dir>  ->  dragons_kit.json  {Pet_X: {"glow": rgb, "parts": [...]}}
Roblox axes, ground y = 0, front = -Z. Every part has a group "g":
  Body | WingN | WingP | LegFN | LegFP | LegBN | LegBP  (baked, one shared texture: ClientFX flaps / walks them)
  Glow (Neon, the dragon's disaster colour, always lit)  |  StudGlow (Neon studs lit on mutated pets)
Each dragon has its OWN silhouette, not a recolour: body build, head, horns, wings, back and tail tip all differ.
"""
import json
import math
import os
import random
import sys


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


def mix(a, b, t):
    return [a[i] + (b[i] - a[i]) * t for i in range(3)]


def dark(a, t=0.35):
    return mix(a, [0.02, 0.02, 0.06], t)


def light(a, t=0.35):
    return mix(a, [1, 1, 1], t)


def add(a, b, k=1.0):
    return [a[i] + b[i] * k for i in range(3)]


def sub(a, b):
    return [a[i] - b[i] for i in range(3)]


def lerp(a, b, t):
    return [a[i] + (b[i] - a[i]) * t for i in range(3)]


def norm(v):
    m = math.sqrt(sum(x * x for x in v)) or 1
    return [x / m for x in v]


def length(v):
    return math.sqrt(sum(x * x for x in v))


def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def rot(tilt=0.0, lean=0.0, yaw=0.0):
    a, l, y = math.radians(tilt), math.radians(lean), math.radians(yaw)
    Rz = [[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]
    Rx = [[1, 0, 0], [0, math.cos(l), -math.sin(l)], [0, math.sin(l), math.cos(l)]]
    Ry = [[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]]

    def mm(A, B):
        return [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

    R = mm(Ry, mm(Rx, Rz))
    return [R[i][j] for i in range(3) for j in range(3)]


def frame(d, n=None):
    """rotation whose local Y runs along d (and local Z faces n as well as it can)"""
    y = norm(d)
    if n is None or abs(sum(y[i] * norm(n)[i] for i in range(3))) > 0.97:
        n = [0, 0, 1] if abs(y[2]) < 0.9 else [1, 0, 0]
    x = norm(cross(y, n))
    z = cross(x, y)
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]


def yawv(v, yaw):
    a = math.radians(yaw)
    return [v[0] * math.cos(a) + v[2] * math.sin(a), v[1], -v[0] * math.sin(a) + v[2] * math.cos(a)]


class Kit:
    def __init__(self, seed):
        self.parts = []
        self.g = "Body"
        self.rng = random.Random(seed)

    def add(self, pos, size, col, R, stud=True, shape="Block", g=None, neon=False):
        g = g or self.g
        if neon and g in ("Body",):
            g = "Glow"
        if neon and g == "Glow":
            stud = False
        self.parts.append({"n": "p", "g": g, "shape": shape, "size": [max(0.05, s) for s in size],
                           "cf": [*pos, *R], "col": col, "tr": 0,
                           "mat": "Neon" if g in ("Glow", "StudGlow") else "SmoothPlastic",
                           "stud": stud and shape in ("Block", "Rounded"), "tile": 1, "live": []})

    def box(self, pos, size, col, tilt=0, lean=0, yaw=0, **kw):
        self.add(list(pos), list(size), col, rot(tilt, lean, yaw), **kw)

    def ball(self, pos, d, col, **kw):
        kw.setdefault("stud", False)
        self.add(list(pos), [d, d, d], col, rot(), shape="Ball", **kw)

    def seg(self, a, b, w, col, depth=None, n=None, over=1.04, **kw):
        d = sub(b, a)
        L = length(d)
        if L < 1e-4:
            return
        ctr = lerp(a, b, 0.5)
        self.add(ctr, [w, L * over, depth if depth is not None else w], col, frame(d, n), **kw)

    def spike(self, base, d, L, w, cols, tiers=3, n=None, **kw):
        """tapered spike from base along direction d"""
        d = norm(d)
        segL = L / tiers
        for k in range(tiers):
            ww = w * (1 - k / (tiers + 0.5))
            a = add(base, d, segL * k)
            b = add(base, d, segL * (k + 1))
            kw2 = dict(kw)
            kw2.setdefault("stud", False)
            self.seg(a, b, ww, cols[k % len(cols)], n=n, **kw2)

    def chain(self, pts, wfun, cols, depth=None, **kw):
        n = len(pts) - 1
        for i in range(n):
            t = i / max(n - 1, 1)
            w = wfun(t)
            self.seg(pts[i], pts[i + 1], w, cols[i % len(cols)], depth=depth(t) if depth else None, over=1.15, **kw)
        return pts


def bez(p0, p1, p2, n):
    out = []
    for k in range(n + 1):
        t = k / n
        out.append([(1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * p1[i] + t * t * p2[i] for i in range(3)])
    return out


# ============================================================================ parts of a dragon
def torso(K, D):
    C, Dk, B = D["c"], D["d"], D["b"]
    w, h = D.get("bulk", 1.0), D.get("hunch", 0.0)
    up = D.get("upright", 0.0)
    style = D.get("torso", "std")
    if style == "serpent":  # a long S-curved body (Void)
        pts = [[math.sin(k * 0.9) * 1.6, 8.4 + up + math.sin(k * 0.6) * 0.5, -4.5 + k * 2.3] for k in range(7)]
        K.chain(pts, lambda t: 5.0 - t * 1.6, [C, Dk])
        for p in pts[:-1]:
            K.box((p[0], p[1] - 2.3, p[2]), (3.2, 0.7, 1.8), B)
        D["tail_base"] = pts[-1]
        D["neck_base"] = [0, 10.0, -4.0]
        return
    tl = -up * 12  # upright wyverns lean back
    if style == "faceted":  # Crystal: big rotated gem-cut blocks
        K.box((0, 8.8 + h, -3), (6.2 * w, 6.0, 6.2), C, tilt=8, lean=tl + 6, yaw=18)
        K.box((0, 8.3 + h * 0.5, 1.6), (6.0 * w, 5.6, 5.8), Dk, tilt=-6, lean=tl - 4, yaw=-14)
        K.box((0, 8.4, 5.6), (5.0 * w, 5.0, 4.6), C, tilt=4, yaw=20)
    else:
        K.box((0, 8.8 + h + up * 2.4, -3 + up * 1.0), (6.4 * w, 6.2, 6.2), C, lean=tl)
        K.box((0, 8.2 + h * 0.5 + up * 1.2, 1.4), (6.0 * w, 5.6, 5.6), C, lean=tl * 0.6)
        K.box((0, 8.3, 5.6), (5.4 * w, 5.0, 4.6), C)
        for s in (-1, 1):  # big shoulders
            K.box((s * 3.3 * w, 9.9 + h + up * 2.2, -3.0), (2.0, 3.4, 3.8), Dk)
    K.box((0, 11.5 + h * 0.6 + up * 1.6, -1.0), (3.4 * w, 0.8, 9.0), Dk, lean=tl * 0.5)  # back stripe
    for z in (-5.2, -3.4, -1.6, 0.2, 2.0, 3.8):  # belly plates
        K.box((0, 5.6 + max(0, -z) * 0.05 + up * (1.4 if z < 0 else 0.6), z), (3.6 * w, 0.8, 1.6), B, lean=tl)
    D["tail_base"] = [0, 8.4, 7.6]
    D["neck_base"] = [0, 10.6 + h + up * 3.6, -5.0 + up * 0.8]


def neck(K, D, x=0.0, yaw=0.0, rise=None, reach=None):
    C, Dk, B = D["c"], D["d"], D["b"]
    rise = D.get("rise", 1.0) if rise is None else rise
    reach = D.get("reach", 1.0) if reach is None else reach
    base = add(D["neck_base"], [x * 0.4, 0, 0])
    end = add(base, yawv([0, 5.4 * rise, -4.6 * reach], yaw))
    end[0] += x
    ctrl = add(base, yawv([0, 4.4 * rise, -0.6], yaw))
    ctrl[0] += x * 0.5
    n = D.get("neck_segs", 4)
    pts = bez(base, ctrl, end, n)
    wn = D.get("neck_w", 3.8)
    K.chain(pts, lambda t: wn - t * 1.0, [C, Dk] if D.get("neck_bands") else [C])
    for i in range(n):  # belly plates along the throat
        a, b = pts[i], pts[i + 1]
        m = lerp(a, b, 0.5)
        d = norm(sub(b, a))
        fwd = norm(yawv([0, 0, -1], yaw))
        off = add(m, fwd, (wn - i * 0.25) * 0.42)
        off[1] -= 0.3
        K.seg(add(off, d, -0.6), add(off, d, 0.6), wn * 0.55, B, depth=0.6, n=fwd)
    return end, pts


def back_spikes(K, D, pts, L=1.8, w=1.0, col=None, glow=False, every=1):
    col = col or D["a"]
    for i, p in enumerate(pts):
        if i % every:
            continue
        K.spike(add(p, [0, 1.6, 0.4]), [0, 1, 0.55], L, w, [col, light(col, 0.2)], tiers=2, neon=glow)


# ---------------------------------------------------------------------------- heads
def eye(K, D, T, yaw, lx, ly, lz, s=1.0, side=1):
    white, black = c(250, 250, 245), c(15, 12, 20)
    K.box(T(lx, ly, lz), (0.5, 1.3 * s, 1.9 * s), black, yaw=yaw, stud=False)
    K.box(T(lx + side * 0.16, ly, lz - 0.05 * s), (0.3, 1.0 * s, 1.5 * s), D["g"], yaw=yaw, neon=True)
    K.box(T(lx + side * 0.24, ly, lz - 0.1 * s), (0.2, 0.85 * s, 0.3 * s), black, yaw=yaw, stud=False)


def head(K, D, P, yaw=0.0, scale=1.0):
    C, Dk, B, A = D["c"], D["d"], D["b"], D["a"]
    s = scale * D.get("head_s", 1.0) * 1.2
    style = D.get("head", "wedge")

    def T(lx, ly, lz):
        v = yawv([lx * s, ly * s, lz * s], yaw)
        return add(P, v)

    def S(*v):
        return [x * s for x in v]

    def dirv(d):
        return yawv(d, yaw)

    tooth = c(250, 248, 235)
    if style == "cute":  # big round head, tiny snout, big eyes (Sugar)
        K.box(T(0, 1.2, -1.8), S(5.6, 5.0, 5.0), C, yaw=yaw)
        K.box(T(0, 3.9, -1.8), S(4.6, 0.8, 4.0), Dk, yaw=yaw)
        K.box(T(0, -0.1, -4.8), S(3.6, 2.4, 2.0), B, yaw=yaw)
        K.box(T(0, -1.0, -5.2), S(2.4, 0.4, 0.6), c(120, 30, 60), yaw=yaw, stud=False)
        for sd in (-1, 1):
            eye(K, D, T, yaw, sd * 2.75, 1.6, -3.0, 1.35 * s, sd)
            K.box(T(sd * 2.1, -0.2, -4.35), S(1.0, 0.6, 0.3), c(255, 150, 190), yaw=yaw, stud=False)  # blush
        hp = [T(-1.6, 3.8, -1.0), T(1.6, 3.8, -1.0)]
        jaw = None
    elif style == "brute":  # short, heavy, underbite tusks (Inferno / Nuclear)
        K.box(T(0, 0.8, -2.0), S(5.6, 4.2, 4.8), C, yaw=yaw)
        K.box(T(0, 3.2, -2.6), S(5.8, 1.2, 3.4), Dk, yaw=yaw, lean=-8)  # heavy brow
        K.box(T(0, 0.2, -5.0), S(4.6, 2.8, 2.8), C, yaw=yaw)
        K.box(T(0, -1.6, -4.4), S(5.0, 1.6, 4.2), Dk, yaw=yaw, lean=10)  # underbite jaw
        K.box(T(0, -0.8, -6.2), S(3.8, 0.7, 0.8), c(30, 10, 10), yaw=yaw, stud=False)
        for sd in (-1, 1):
            K.spike(T(sd * 1.9, -1.0, -6.0), dirv([sd * 0.15, 1, -0.2]), 2.0 * s, 0.8 * s, [tooth, tooth], tiers=2)
            eye(K, D, T, yaw, sd * 2.85, 1.7, -3.6, 0.85 * s, sd)
            K.box(T(sd * 1.2, 1.0, -6.45), S(0.6, 0.5, 0.3), c(20, 10, 10), yaw=yaw, stud=False)
        hp = [T(-2.4, 2.8, -1.0), T(2.4, 2.8, -1.0)]
        jaw = T(0, -1.6, -5.6)
    elif style == "serpent":  # long narrow, whisker barbels (Void)
        K.box(T(0, 0.6, -2.2), S(3.6, 3.0, 5.0), C, yaw=yaw)
        K.box(T(0, 0.0, -6.0), S(2.6, 2.0, 3.4), C, yaw=yaw)
        K.box(T(0, -1.2, -5.0), S(2.4, 0.8, 4.4), Dk, yaw=yaw, lean=8)
        for sd in (-1, 1):
            for k, ly in enumerate((1.2, 0.2)):  # FOUR eyes
                eye(K, D, T, yaw, sd * 1.85, ly, -3.0 - k * 0.6, 0.7 * s, sd)
            pts = [T(sd * 1.3, -0.2, -7.4), T(sd * 2.8, -1.2, -7.8), T(sd * 4.0, -2.6, -6.8), T(sd * 4.6, -4.0, -5.6)]
            K.chain(pts, lambda t: 0.55 - t * 0.3, [Dk, D["g"]], stud=False)
        hp = [T(-1.2, 2.0, -0.8), T(1.2, 2.0, -0.8)]
        jaw = T(0, -1.2, -6.4)
    elif style == "beak":  # bird-like (Thunder)
        K.box(T(0, 1.0, -2.0), S(4.4, 3.8, 4.4), C, yaw=yaw)
        K.spike(T(0, 0.6, -4.0), dirv([0, -0.35, -1]), 3.6 * s, 2.6 * s, [A, dark(A, 0.15), dark(A, 0.3)], tiers=3)
        K.box(T(0, 2.9, -2.8), S(4.0, 0.8, 2.2), Dk, yaw=yaw, lean=-10)
        for sd in (-1, 1):
            eye(K, D, T, yaw, sd * 2.25, 1.4, -3.0, 0.95 * s, sd)
            for k in range(3):  # feather crest
                K.spike(T(sd * 0.6, 2.6, 0.2 + k * 0.8), dirv([sd * 0.15, 0.7, 1]), (3.6 - k * 0.7) * s, 0.8 * s, [C, D["b"]], tiers=2)
        hp = [T(-1.4, 2.8, -1.4), T(1.4, 2.8, -1.4)]
        jaw = None
    elif style == "visor":  # cyber helmet (Supercharged)
        K.box(T(0, 1.0, -2.2), S(4.6, 3.6, 5.0), C, yaw=yaw)
        K.box(T(0, 0.0, -5.6), S(3.6, 2.4, 3.2), Dk, yaw=yaw, lean=6)
        K.box(T(0, -1.4, -5.0), S(3.4, 0.9, 4.0), C, yaw=yaw, lean=12)
        K.box(T(0, 1.6, -4.7), S(4.7, 0.8, 0.5), D["g"], yaw=yaw, lean=-20, neon=True)  # the visor stripe
        for sd in (-1, 1):
            K.box(T(sd * 2.36, 1.6, -3.0), S(0.25, 0.7, 3.2), D["g"], yaw=yaw, neon=True)
            K.box(T(sd * 2.0, 0.2, -6.0), S(0.3, 0.3, 2.0), D["g"], yaw=yaw, neon=True)
            K.spike(T(sd * 1.1, -0.9, -6.8), dirv([0, -1, -0.2]), 0.8 * s, 0.4 * s, [c(220, 230, 240)], tiers=1)
        hp = [T(-2.0, 2.6, -0.8), T(2.0, 2.6, -0.8)]
        jaw = T(0, -1.4, -6.0)
    elif style == "shard":  # faceted gem head (Crystal)
        K.box(T(0, 1.0, -2.2), S(4.4, 3.6, 4.6), C, yaw=yaw + 12, tilt=6)
        K.box(T(0, 0.2, -5.4), S(3.2, 2.4, 3.6), light(C, 0.15), yaw=yaw - 10, tilt=-5, lean=6)
        K.box(T(0, -1.2, -4.8), S(2.8, 0.9, 3.4), Dk, yaw=yaw, lean=12)
        for sd in (-1, 1):
            eye(K, D, T, yaw, sd * 2.2, 1.3, -3.2, 0.9 * s, sd)
        hp = [T(-1.4, 2.8, -1.4), T(1.4, 2.8, -1.4)]
        jaw = T(0, -1.2, -5.8)
    else:  # wedge (default) / frill / ice: a long open-jawed dragon skull
        K.box(T(0, 1.0, -2.0), S(4.6, 3.8, 4.6), C, yaw=yaw)
        K.box(T(0, 0.3, -5.6), S(3.4, 2.4, 3.8), C, yaw=yaw)
        K.box(T(0, 1.65, -5.2), S(2.8, 0.6, 2.8), Dk, yaw=yaw, lean=-6)
        K.box(T(0, -1.5, -4.8), S(3.0, 1.0, 4.4), Dk, yaw=yaw, lean=16)  # open lower jaw
        K.box(T(0, -0.85, -6.4), S(2.6, 0.5, 1.0), c(110, 20, 30), yaw=yaw, stud=False)  # mouth
        for sd in (-1, 1):
            K.spike(T(sd * 1.15, -0.8, -7.2), dirv([0, -1, 0]), 0.9 * s, 0.45 * s, [tooth], tiers=1)
            K.spike(T(sd * 0.5, -0.8, -7.3), dirv([0, -1, 0]), 0.6 * s, 0.35 * s, [tooth], tiers=1)
            K.box(T(sd * 2.35, 2.25, -2.9), S(1.0, 0.7, 2.8), Dk, yaw=yaw + sd * 8, tilt=-sd * 14)  # angry brow
            eye(K, D, T, yaw, sd * 2.35, 1.3, -3.0, 0.9 * s, sd)
            K.box(T(sd * 0.9, 1.1, -7.55), S(0.5, 0.4, 0.3), c(20, 10, 10), yaw=yaw, stud=False)
        hp = [T(-1.6, 2.9, -0.6), T(1.6, 2.9, -0.6)]
        jaw = T(0, -1.8, -6.0)
        if style == "frill":  # Jungle: a big fan of leaves around the head
            for k in range(9):
                a = math.radians(-100 + k * 25)
                d = dirv([math.cos(a) * 1.0, math.sin(a) * 1.0 + 0.3, 0.45])
                col = [D["a"], light(D["c"], 0.15), D["b"]][k % 3]
                K.seg(T(0, 1.2, 0.3), add(T(0, 1.2, 0.3), d, 4.6 * s), 1.8 * s, col, depth=0.4 * s, n=dirv([0, 0, 1]))
                K.spike(add(T(0, 1.2, 0.3), d, 4.4 * s), d, 1.2 * s, 0.9 * s, [D["b"]], tiers=1)
        if style == "ice":  # icicle beard
            for k in range(5):
                x = -1.2 + k * 0.6
                K.spike(T(x, -2.0, -3.4 + abs(x) * 0.4), [0, -1, 0.15], (2.2 - abs(x) * 0.6) * s, 0.55 * s,
                        [c(200, 240, 255), c(235, 250, 255)], tiers=2)
    D["horn_pts"] = hp
    D["jaw"] = jaw
    return hp, T


def horns(K, D, hp, yaw=0.0, scale=1.0):
    A, A2, G = D["a"], dark(D["a"], 0.25), D["g"]
    s = scale * D.get("head_s", 1.0) * 1.2
    style = D.get("horns", "swept")
    for i, b in enumerate(hp):
        sd = -1 if i == 0 else 1

        def dv(x, y, z):
            return yawv([x * sd, y, z], yaw)

        if style == "swept":
            K.spike(b, dv(0.35, 0.6, 1), 4.8 * s, 1.1 * s, [A, A2], tiers=4)
            K.spike(add(b, dv(0.5, -0.8, 0.4), s), dv(0.8, 0.2, 1), 2.4 * s, 0.7 * s, [A2], tiers=2)
        elif style == "ram":  # big curling ram horns
            pts = []
            for k in range(9):
                t = k / 8 * 1.6 * math.pi
                r = (2.2 - k * 0.12) * s
                pts.append(add(b, dv(0.6 * s + r * (1 - math.cos(t)) * 0.4 + k * 0.25 * s, r * math.sin(t), r * (1 - math.cos(t)) * 0.9)))
            K.chain(pts, lambda t: (1.6 - t * 1.1) * s, [A, A2])
        elif style == "zigzag":  # lightning-bolt horns
            p = b
            for k, d in enumerate(([0.4, 1, 0.5], [0.9, 0.3, 0.6], [0.2, 1, 0.6], [0.9, 0.4, 0.8])):
                q = add(p, norm(dv(*d)), (1.8 - k * 0.2) * s)
                K.seg(p, q, (0.9 - k * 0.15) * s, A if k % 2 == 0 else light(A, 0.3), stud=False)
                p = q
        elif style == "crystal":  # crown of shards
            for k in range(3):
                K.spike(add(b, dv(0.25 * k, 0, 0.5 * k), s), dv(0.25 + k * 0.25, 1, 0.3 + k * 0.3), (3.6 - k * 0.7) * s,
                        (1.1 - k * 0.2) * s, [A, light(A, 0.35)], tiers=2)
        elif style == "candycane":  # striped hooks
            pts = [add(b, dv(0.1 * k * k * 0.12, 0.85 * k if k < 4 else 3.4 - (k - 4) * 0.6, 0.15 * k + (k >= 4) * (k - 3) * 0.7), s) for k in range(7)]
            K.chain(pts, lambda t: 0.9 * s, [c(245, 245, 245), c(230, 40, 60)], stud=False)
        elif style == "crescent":  # one big moon-curve crest each side, gold
            pts = []
            for k in range(8):
                t = k / 7 * math.pi * 0.85
                pts.append(add(b, dv(0.5 + math.sin(t) * 1.2, math.sin(t) * 3.0 + k * 0.1, -math.cos(t) * 2.6 + 2.6), s))
            K.chain(pts, lambda t: (1.1 - t * 0.6) * s, [A, light(A, 0.25)])
        elif style == "crown":  # gold spiked crown + backswept horns (Omega)
            K.spike(b, dv(0.3, 0.7, 1), 4.0 * s, 1.0 * s, [A, A2], tiers=3)
        elif style == "antenna":  # Thunder: tesla rods with glowing orbs
            q = add(b, norm(dv(0.3, 1, 0.5)), 3.6 * s)
            K.seg(b, q, 0.45 * s, A, stud=False)
            K.ball(q, 1.0 * s, G, neon=True)
            K.ball(lerp(b, q, 0.55), 0.8 * s, A2)
        elif style == "blade":  # Supercharged: angular metal fins
            K.seg(b, add(b, dv(0.4, 0.9, 1.4), 3.0 * s), 1.4 * s, A, depth=0.35 * s, n=dv(1, 0, 0))
            K.seg(add(b, dv(0.0, 0.3, 0.3), s), add(b, dv(0.35, 1.0, 1.6), 2.8 * s), 0.25 * s, G, depth=0.45 * s, n=dv(1, 0, 0), neon=True)
        elif style == "thorns":  # Sand: many small thorny spikes + frill
            for k in range(4):
                K.spike(add(b, dv(0.3 * k, -0.4 * k, 0.5 * k), s), dv(0.5, 0.8 - k * 0.1, 0.6), (2.6 - k * 0.4) * s, 0.8 * s, [A, A2], tiers=2)
        elif style == "icicle":  # Ice: long swept icicle horns, many tines
            K.spike(b, dv(0.3, 0.5, 1), 5.2 * s, 1.1 * s, [A, light(A, 0.4)], tiers=4)
            K.spike(add(b, dv(0.4, 0.4, 1.4), s), dv(0.5, 1, 0.3), 2.0 * s, 0.6 * s, [light(A, 0.4)], tiers=2)
        elif style == "nub":
            K.spike(b, dv(0.2, 1, 0.4), 1.6 * s, 0.9 * s, [A, A2], tiers=2)
    if style == "crown":  # the crown band on top
        ctr = lerp(hp[0], hp[1], 0.5)
        for k in range(5):
            x = (-1.6 + k * 0.8) * s
            K.spike(add(ctr, yawv([x, -0.2 * s, -0.6 * s], yaw)), [0, 1, 0], (1.4 + (k % 2) * 1.0) * s, 0.7 * s, [D["a"], light(D["a"], 0.3)], tiers=2)
        K.ball(add(ctr, yawv([0, 0.7 * s, -1.2 * s], yaw)), 0.9 * s, D["g"], neon=True)


# ---------------------------------------------------------------------------- legs
def legs(K, D):
    C, Dk, A = D["c"], D["d"], D["a"]
    w = D.get("bulk", 1.0)
    lt = D.get("leg_t", 1.0)
    claw = D.get("claw", c(240, 236, 220))
    sets = [("B", 5.6, 3.1 * w)] if D.get("legs", 4) == 2 else [("F", -2.8, 3.3 * w), ("B", 5.6, 3.1 * w)]
    for fb, z, x0 in sets:
        for sd in (-1, 1):
            K.g = "Leg" + fb + ("N" if sd < 0 else "P")
            x = sd * x0
            big = 1.15 if fb == "B" else 1.0
            if D.get("legs", 4) == 2:
                big = 1.35
            if D.get("leg_style") == "mech":
                K.box((x, 5.0, z + 0.2), (3.0 * lt, 3.6, 3.6 * big), Dk)
                K.box((x, 2.4, z - 0.3), (1.8 * lt, 2.6, 1.8), c(150, 160, 175), stud=False)
                K.box((x + sd * 1.0 * lt, 2.6, z - 0.3), (0.2, 1.8, 0.5), D["g"], stud=False)
                K.box((x, 0.75, z - 1.0), (2.6 * lt, 1.5, 3.4), C)
            else:
                if fb == "B":  # a big muscular haunch
                    K.box((x + sd * 0.2, 5.0, z + 0.6), (3.2 * lt * big, 4.2, 4.6 * big), C, lean=-14)
                else:
                    K.box((x + sd * 0.2, 5.0, z), (2.9 * lt * big, 3.8, 3.4 * big), C, lean=10)
                K.box((x, 2.3, z - 0.3), (2.2 * lt, 2.6, 2.3 * big), Dk if D.get("leg_bands") else C)
                K.box((x, 0.7, z - 1.0), (2.9 * lt * big, 1.4, 3.5 * big), Dk)
            for k in (-1, 0, 1):
                K.spike((x + k * 0.9 * lt, 0.55, z - 2.7 * big), [0, -0.3, -1], 1.6, 0.7, [claw], tiers=2)
            if D.get("leg_spikes"):
                K.spike((x + sd * 1.2, 5.6, z + 1.4), [sd * 0.7, 0.2, 1], 1.8, 0.7, [A], tiers=2)
    K.g = "Body"


# ---------------------------------------------------------------------------- wings
def wings(K, D):
    style = D.get("wings", "bat")
    w = D.get("bulk", 1.0)
    sp = D.get("span", 1.0)
    up = D.get("upright", 0.0)
    C, Dk, A, M = D["c"], D["d"], D["a"], D.get("mem", dark(D["c"], 0.15))
    rng = K.rng
    for sd in (-1, 1):
        K.g = "WingN" if sd < 0 else "WingP"
        S = [sd * 2.9 * w, 11.4 + D.get("hunch", 0) + up * 2.6, -2.2]
        E = add(S, [sd * 4.6 * sp, 5.6 * sp, 1.6])
        W = add(E, [sd * 5.2 * sp, 2.6 * sp, 2.4 * sp])
        arm = D.get("arm", Dk)
        K.box(S, (2.2, 2.2, 2.4), arm)
        K.seg(S, E, 1.5, arm)
        K.seg(E, W, 1.2, arm)
        K.ball(E, 1.6, arm)
        thumb = add(W, [0, 0.4, -0.3])
        K.spike(thumb, [sd * 0.3, 1, -0.6], 1.6, 0.7, [D.get("claw", c(240, 236, 220))], tiers=2)
        if style in ("bat", "tattered", "frost", "flame", "cloud", "wafer", "skeletal"):
            tips = []
            nf = 4
            for i in range(nf):
                tips.append(add(W, [sd * (5.0 - i * 1.9) * sp, -(2.6 + i * 2.6) * sp, (1.4 + i * 2.6) * sp]))
            attach = [sd * 2.9 * w, 10.2 + up * 1.6, 5.2]
            edges = tips + [attach]
            for i in range(nf):
                K.seg(W, tips[i], 0.6, arm)
                if style != "skeletal":
                    K.spike(tips[i], sub(tips[i], W), 1.0, 0.55, [A], tiers=1)
            strips = 2 if style == "skeletal" else 5
            for i in range(len(edges) - 1):
                e1, e2 = sub(edges[i], W), sub(edges[i + 1], W)
                nrm = cross(e1, e2)
                width = length(sub(edges[i + 1], edges[i])) / strips * 1.6
                for k in range(strips):
                    t = (k + 0.5) / strips
                    d = lerp(e1, e2, t)
                    f = 0.97
                    if style in ("tattered", "flame"):
                        f = rng.uniform(0.72, 0.98)
                    if style == "skeletal":
                        f = 0.6
                    col = M
                    if style == "wafer":
                        col = [c(255, 170, 205), c(255, 240, 220)][k % 2]
                    elif style == "frost":
                        col = mix(M, c(220, 245, 255), (k % 2) * 0.35)
                    elif style == "flame":
                        col = mix(M, c(255, 120, 30), t * 0.3)
                    K.seg(W, add(W, d, f), width, col, depth=0.32, n=nrm, over=1.0)
                    end = add(W, d, f)
                    if style == "frost" and k % 2 == 0:
                        K.spike(end, [0, -1, 0.1], 1.6, 0.5, [c(200, 240, 255), c(240, 252, 255)], tiers=2)
                    if style == "flame":
                        K.spike(end, add(norm(d), [0, 0.8, 0]), 1.8, 0.8, [c(255, 120, 20), c(255, 210, 60)], tiers=2)
                    if style == "skeletal" and k == strips - 1:
                        K.ball(end, 0.7, D["g"])
            if style == "cloud":
                for k in range(5):
                    p = lerp(S, W, k / 4)
                    K.ball(add(p, [0, 1.0, 0.2]), 2.4 - k * 0.2, c(70, 80, 105) if k % 2 else c(95, 105, 130))
                for i in (0, 2):  # lightning bolts hanging from the fingertips
                    p = tips[i]
                    for k, d in enumerate(([0.4, -1, 0], [-0.6, -0.6, 0], [0.4, -1, 0])):
                        q = add(p, norm([d[0] * sd, d[1], d[2]]), 1.3)
                        K.seg(p, q, 0.45, c(255, 230, 70), stud=False)
                        p = q
            if style == "wafer":
                for t in tips:
                    K.ball(t, 1.0, [c(255, 80, 120), c(90, 200, 255), c(120, 230, 120), c(255, 210, 60)][tips.index(t) % 4])
        elif style == "feather":
            path = [S, E, W, add(W, [sd * 3.0 * sp, 0.4, 1.2])]
            K.seg(W, path[3], 1.0, arm)
            n = 11
            for k in range(n):
                t = k / (n - 1)
                seg_i = min(2, int(t * 3))
                p = lerp(path[seg_i], path[seg_i + 1], t * 3 - seg_i)
                L = (3.4 + t * 4.6) * sp
                dirf = norm([sd * 0.25 * t, -1, 0.75 - t * 0.2])
                col = [C, light(C, 0.15), D["b"]][k % 3]
                K.seg(add(p, [0, -0.2, 0.3]), add(p, dirf, L), 1.5, col, depth=0.35, n=[0, 0.3, 1], over=1.0)
                K.seg(add(p, dirf, L * 0.75), add(p, dirf, L * 1.02), 1.3, A, depth=0.4, n=[0, 0.3, 1], over=1.0)
                if k % 2 == 0:  # covert feathers on top
                    K.seg(add(p, [0, 0.3, 0.5]), add(p, dirf, L * 0.45), 1.6, Dk, depth=0.4, n=[0, 0.3, 1], over=1.0)
        elif style == "crystal":  # floating shards fanning off the arm
            for k in range(9):
                t = k / 8
                p = lerp(S, W, 0.3 + t * 0.7) if t < 0.7 else lerp(W, add(W, [sd * 2, 0.5, 1]), (t - 0.7) / 0.3)
                d = norm([sd * (0.6 - t * 0.5), 0.2 - t * 1.0, 0.7 + t * 0.4])
                L = 3.0 + math.sin(t * math.pi) * 4.0
                col = [A, light(A, 0.3), D["c"]][k % 3]
                K.spike(add(p, d, 0.4), d, L * sp, 1.5, [col, light(col, 0.25)], tiers=3)
        elif style == "leaf":
            for i, (d, L) in enumerate((([sd * 0.9, -0.2, 0.5], 7.0), ([sd * 0.5, -0.8, 0.7], 6.4), ([sd * 0.15, -1, 0.9], 5.6))):
                d = norm(d)
                base = W if i < 2 else E
                K.seg(base, add(base, d, L * sp), 2.8 + (2 - i) * 0.4, [D["b"], light(C, 0.1), C][i], depth=0.35, n=cross(d, [0, 0, 1]) if i == 0 else [0, 0.3, 1], over=1.0)
                K.seg(base, add(base, d, L * sp * 0.95), 0.35, dark(C, 0.3), depth=0.5, stud=False)
                K.spike(add(base, d, L * sp), d, 1.4, 1.6, [D["b"]], tiers=1)
        elif style == "tech":  # angular armour panels with glowing seams
            for i in range(4):
                tip = add(W, [sd * (4.4 - i * 1.6) * sp, -(2.2 + i * 2.4) * sp, (1.2 + i * 2.4) * sp])
                d = sub(tip, W)
                nrm = cross(d, [0, 0, 1]) if i == 0 else cross(sub(tip, W), [sd, 0, 0])
                K.seg(W, tip, 2.8, C if i % 2 == 0 else Dk, depth=0.35, n=[0, 0.3, 1], over=1.0)
                K.seg(add(W, [0, 0.05, 0.12]), add(tip, [0, 0.05, 0.12]), 0.3, D["g"], depth=0.4, n=[0, 0.3, 1], stud=False)
            K.box(add(W, [0, -0.6, 0.4]), (1.6, 1.6, 2.4), c(80, 90, 105), stud=False, shape="Cylinder", tilt=90, lean=90)
            K.box(add(W, [0, -0.6, 1.7]), (0.4, 1.3, 1.3), D["g"], stud=False, shape="Cylinder", tilt=0, yaw=90)
    K.g = "Body"


# ---------------------------------------------------------------------------- tails
def tail(K, D):
    C, Dk, A, G = D["c"], D["d"], D["a"], D["g"]
    style = D.get("tail", "spade")
    b = D["tail_base"]
    L = D.get("tail_len", 1.0)
    n = 7
    pts = []
    for k in range(n + 1):
        t = k / n
        if style == "stinger":  # scorpion curl up over the back
            a = t * math.pi * 1.05
            pts.append([0, b[1] + math.sin(a) * 7.5 * L - 1.5 * t, b[2] + 2 + math.sin(a * 0.5) * 6 * L - t * t * 6.5 * L])
        else:
            pts.append([math.sin(t * 2.6) * 2.2 * D.get("curl", 1), b[1] - 4.4 * t + 2.0 * t * t, b[2] + t * 11.5 * L])
    K.chain(pts, lambda t: 3.8 - t * 2.6, [C, Dk] if D.get("tail_bands", True) else [C])
    if D.get("back") not in ("vents", "thrusters", "moss", "gumdrops"):
        for i in range(1, n - 1):
            K.spike(add(pts[i], [0, 1.2 - i * 0.12, 0]), [0, 1, 0.5], 1.4 - i * 0.12, 0.8 - i * 0.06, [A], tiers=2,
                    neon=D.get("glow_spikes", False))
    end, prev = pts[-1], pts[-2]
    d = norm(sub(end, prev))
    if style == "spade":
        for sd in (-1, 1):
            K.seg(end, add(end, [sd * 1.8, 0.2, 1.6]), 1.0, A, depth=0.4, n=[0, 1, 0])
            K.seg(add(end, [sd * 1.8, 0.2, 1.6]), add(end, [0, 0.2, 3.4]), 1.0, A, depth=0.4, n=[0, 1, 0])
        K.box(add(end, [0, 0.2, 1.7]), (2.2, 0.4, 2.2), light(A, 0.15), yaw=45)
    elif style == "stinger":
        K.ball(end, 1.8, A)
        K.spike(add(end, [0, 0, -0.6]), [0, -0.6, -1], 2.4, 0.8, [A, G], tiers=2)
    elif style == "flame":
        K.ball(end, 1.4, c(255, 200, 60), neon=True)
        for k, (dd, Lf) in enumerate((([0, 1, 0.3], 3.4), ([0.6, 0.8, 0.2], 2.4), ([-0.6, 0.8, 0.2], 2.4), ([0, 0.7, 0.9], 2.2))):
            K.spike(end, dd, Lf, 1.4, [c(255, 90, 20), c(255, 160, 40), c(255, 230, 90)], tiers=3)
    elif style in ("crystal", "ice"):
        col1, col2 = (A, light(A, 0.35)) if style == "crystal" else (c(170, 225, 255), c(235, 250, 255))
        for dd in ([0, 0.3, 1], [0.7, 0.6, 0.6], [-0.7, 0.6, 0.6], [0, 1, 0.3], [0.3, -0.3, 1]):
            K.spike(end, dd, 2.6, 1.2, [col1, col2], tiers=2)
    elif style == "bolt":
        p = end
        for k, dd in enumerate(([1, 0.6, 0.8], [-1.2, 0.3, 0.6], [1, 0.8, 0.7], [-0.4, 0.2, 1])):
            q = add(p, norm(dd), 1.9)
            K.seg(p, q, 1.0 - k * 0.15, c(255, 225, 60), depth=0.5, n=[0, 1, 0])
            p = q
    elif style == "orb":
        K.ball(add(end, d, 0.8), 2.0, G, neon=True)
        K.box(add(end, d, 0.8), (0.4, 3.4, 3.4), A, shape="Cylinder", stud=False, yaw=40, tilt=0)
    elif style == "blade":
        K.seg(end, add(end, d, 4.2), 2.0, A, depth=0.35, n=[0, 1, 0])
        K.seg(add(end, [0, 0.2, 0]), add(end, d, 4.0), 0.3, G, depth=0.45, n=[0, 1, 0], stud=False)
    elif style == "lollipop":
        q = add(end, d, 1.6)
        K.seg(end, q, 0.4, c(250, 250, 250), stud=False)
        for k, col in enumerate((c(255, 80, 150), c(255, 255, 255), c(120, 200, 255), c(255, 220, 80))):
            K.box(add(q, [0, 0, 1.2]), (3.4 - k * 0.7, 3.4 - k * 0.7, 0.4 + k * 0.06), col, shape="Cylinder", stud=False, yaw=90)
    elif style == "mace":
        K.ball(end, 2.6, A)
        for dd in ([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0.7, 0.7, 0.4], [-0.7, 0.7, 0.4]):
            K.spike(add(end, dd, 1.0), dd, 1.4, 0.8, [D.get("claw", c(240, 236, 220))], tiers=2)
    elif style == "leaf":
        for dd, col in (([0.8, 0.4, 0.8], D["b"]), ([-0.8, 0.4, 0.8], light(C, 0.15)), ([0, 0.9, 0.6], D["a"])):
            K.seg(end, add(end, norm(dd), 3.4), 1.8, col, depth=0.35, n=[0, 1, 0])
    D["tail_pts"] = pts


# ---------------------------------------------------------------------------- back features
def back(K, D, neck_pts):
    C, Dk, A, G = D["c"], D["d"], D["a"], D["g"]
    style = D.get("back", "spikes")
    up = D.get("upright", 0.0)
    h = D.get("hunch", 0.0)
    y0 = 11.9 + h * 0.6 + up * 2.0
    spine = [[0, y0, z] for z in (-4.0, -2.0, 0.0, 2.0, 4.0, 6.0)]
    rng = K.rng
    if style == "spikes":
        back_spikes(K, D, neck_pts[1:-1], 1.6, 0.9)
        for p in spine:
            K.spike(p, [0, 1, 0.45], 2.6, 1.3, [A, light(A, 0.25)], tiers=3, neon=D.get("glow_spikes", False))
    elif style == "sail":  # Sand: a tall fin sail joined by spines
        for i, p in enumerate(spine):
            hgt = 4.6 - abs(i - 2.2) * 0.9
            K.seg(p, add(p, [0, hgt, 0.6]), 0.6, A, stud=False)
            if i < len(spine) - 1:
                q = spine[i + 1]
                K.seg(add(p, [0, hgt * 0.45, 0.9]), add(q, [0, hgt * 0.45, 0.1]), hgt * 0.95, mix(C, A, 0.5) if i % 2 else D["b"], depth=0.3, n=[1, 0, 0], over=1.0)
        back_spikes(K, D, neck_pts[1:-1], 1.4, 0.8)
    elif style == "ice":
        for i, p in enumerate(spine + neck_pts[1:-1]):
            for k in range(2):
                dd = [rng.uniform(-0.5, 0.5), 1, rng.uniform(0.0, 0.6)]
                K.spike(add(p, [rng.uniform(-0.8, 0.8), 0, 0]), dd, rng.uniform(2.0, 3.8), rng.uniform(0.9, 1.4),
                        [c(170, 225, 255), c(220, 245, 255)], tiers=2)
    elif style == "magma":
        for i, p in enumerate(spine):
            for k in range(2):
                K.box(add(p, [rng.uniform(-2.2, 2.2), rng.uniform(-0.6, 0.5), rng.uniform(-0.7, 0.7)]),
                      (rng.uniform(1.8, 2.8), rng.uniform(1.2, 2.0), rng.uniform(1.6, 2.6)), c(55, 40, 40) if k else c(80, 55, 50),
                      tilt=rng.uniform(-20, 20), lean=rng.uniform(-20, 20), yaw=rng.uniform(0, 90))
            K.box(add(p, [0, -0.3, 0]), (4.2, 0.5, 0.35), G, neon=True)
            K.spike(add(p, [0, 0.8, 0]), [0, 1, 0.4], 2.4, 1.2, [c(60, 40, 40), c(90, 50, 40)], tiers=2)
        back_spikes(K, D, neck_pts[1:-1], 1.5, 0.9, col=c(70, 50, 45))
    elif style == "crystals":
        for i, p in enumerate(spine[:-1]):
            for k in range(3):
                dd = [rng.uniform(-0.8, 0.8), 1, rng.uniform(-0.2, 0.6)]
                col = [A, light(A, 0.3), D["c"]][k]
                K.spike(add(p, [rng.uniform(-1.2, 1.2), -0.3, rng.uniform(-0.5, 0.5)]), dd, rng.uniform(2.2, 4.6), rng.uniform(1.0, 1.6), [col, light(col, 0.3)], tiers=2)
        for sd in (-1, 1):
            for k in range(2):
                K.spike([sd * 3.4, 11.2, -3.5 + k * 1.2], [sd, 0.8, 0.2], 2.6, 1.1, [A, light(A, 0.3)], tiers=2)
    elif style == "moss":
        for i, p in enumerate(spine):
            K.box(add(p, [rng.uniform(-0.8, 0.8), -0.2, 0]), (3.2, 1.0, 2.4), c(70, 150, 60), yaw=rng.uniform(-20, 20))
            if i % 2 == 0:
                fc = [c(255, 90, 140), c(255, 220, 60), c(200, 120, 255)][i // 2 % 3]
                fp = add(p, [rng.uniform(-1, 1), 0.7, 0])
                for a in range(5):
                    ang = a / 5 * math.tau
                    K.ball(add(fp, [math.cos(ang) * 0.5, 0, math.sin(ang) * 0.5]), 0.7, fc)
                K.ball(add(fp, [0, 0.15, 0]), 0.5, c(255, 240, 120))
            K.seg(add(p, [0, 0.2, 0]), add(p, [rng.choice((-1, 1)) * 1.8, 1.6, 0.6]), 1.4, c(110, 190, 70), depth=0.3, n=[0, 0.6, 1])
        back_spikes(K, D, neck_pts[1:-1], 1.2, 0.8, col=c(110, 190, 70))
    elif style == "vents":  # Nuclear: glowing fuel rods out of its back + hazard plates
        for i, p in enumerate(spine[:-1]):
            if i % 2 == 0:
                for sd in (-1, 1):
                    q = add(p, [sd * 1.4, -0.4, 0])
                    K.box(add(q, [0, 0.8, 0]), (1.8, 2.0, 1.8), c(70, 75, 80), shape="Cylinder", tilt=90, stud=False)
                    K.seg(add(q, [0, 1.6, 0]), add(q, [sd * 0.3, 4.2, 0.6]), 0.8, G, neon=True)
            else:
                K.box(add(p, [0, -0.2, 0]), (3.6, 0.6, 1.8), c(240, 200, 40))
                for k in range(3):
                    K.box(add(p, [-1.0 + k * 1.0, 0.12, 0]), (0.4, 0.5, 1.85), c(30, 30, 30), yaw=30, stud=False)
        for i in range(5):
            K.ball([rng.uniform(-3, 3), rng.uniform(7, 11), rng.uniform(-4, 5)], 0.9, G, neon=True)
        back_spikes(K, D, neck_pts[1:-1], 1.4, 0.9, col=c(90, 95, 90))
    elif style == "gumdrops":
        for i, p in enumerate(spine + neck_pts[1:-1]):
            col = [c(255, 80, 120), c(90, 200, 255), c(120, 230, 120), c(255, 210, 60), c(190, 120, 255)][i % 5]
            K.box(add(p, [0, 0.2, 0]), (1.8, 1.6, 1.8), col, shape="Rounded", stud=False)
            K.ball(add(p, [0, 1.0, 0]), 1.2, col)
        for k in range(8):  # frosting drips down the sides
            z = -4 + k * 1.3
            for sd in (-1, 1):
                K.box([sd * 3.0, 10.6 - (k % 3) * 0.5, z], (0.6, 1.4 + (k % 3) * 0.6, 0.9), c(255, 250, 250), stud=False)
    elif style == "plates":  # gold armour plates (Eclipse / Omega)
        for i, p in enumerate(spine):
            K.box(add(p, [0, -0.2, 0]), (4.2 - i * 0.2, 0.8, 1.7), A, lean=-14)
            K.spike(add(p, [0, 0.3, 0]), [0, 1, 0.5], 2.2, 1.0, [D["c"], A], tiers=2, neon=D.get("glow_spikes", False))
        back_spikes(K, D, neck_pts[1:-1], 1.4, 0.8)
    elif style == "thrusters":  # Supercharged: jet engines + neon seams
        for sd in (-1, 1):
            p = [sd * 1.8, y0 + 0.4, 3.4]
            K.box(p, (4.0, 2.0, 2.0), c(80, 90, 105), shape="Cylinder", tilt=0, yaw=90, stud=False)
            K.box(add(p, [0, 0, 2.05]), (0.2, 1.6, 1.6), G, shape="Cylinder", yaw=90, neon=True)
            K.box(add(p, [0, 1.0, 0]), (1.0, 0.4, 3.6), D["a"])
        for i, p in enumerate(spine[:3]):
            K.seg(add(p, [0, 0, -0.8]), add(p, [0, 1.8, 0.6]), 1.6, D["a"], depth=0.4, n=[1, 0, 0])
            K.box(add(p, [0, -0.15, 0]), (4.0, 0.25, 0.3), G, neon=True)
        back_spikes(K, D, neck_pts[1:-1], 1.2, 0.8, col=D["a"])
    elif style == "orbs":  # Void: floating orbs over the spine
        for i, p in enumerate(spine[:5]):
            K.spike(p, [0, 1, 0.4], 2.0, 1.0, [D["d"], A], tiers=2)
        for i in range(6):
            K.ball([rng.uniform(-3, 3), rng.uniform(13, 15), rng.uniform(-3, 5)], rng.uniform(0.7, 1.1), G, neon=True)


def extras(K, D, head_P):
    for e in D.get("extras", []):
        if e == "halo":  # Void: a ring of blocks behind the head
            ctr = add(head_P, [0, 2.2, 2.6])
            for k in range(14):
                a = k / 14 * math.tau
                K.box(add(ctr, [math.cos(a) * 3.6, math.sin(a) * 3.6, 0]), (1.0, 1.0, 0.6), D["g"] if k % 2 else D["a"],
                      tilt=math.degrees(a), neon=(k % 2 == 1), stud=False)
        if e == "sun":  # Eclipse: a black sun with a glowing gold corona behind the head
            ctr = add(head_P, [0, 2.6, 3.4])
            K.box(ctr, (0.6, 6.0, 6.0), c(10, 8, 16), shape="Cylinder", yaw=90, stud=False)
            for k in range(16):
                a = k / 16 * math.tau
                L = 1.6 if k % 2 else 2.6
                K.spike(add(ctr, [math.cos(a) * 3.0, math.sin(a) * 3.0, 0.15]), [math.cos(a), math.sin(a), 0], L, 0.8,
                        [D["g"]], tiers=1, neon=True, n=[0, 0, 1])
        if e == "stars":
            for k in range(8):
                K.ball([K.rng.uniform(-3, 3), K.rng.uniform(6, 12), K.rng.uniform(-6, 8)], 0.5, c(255, 255, 255), neon=True)
        if e == "drool":  # Nuclear: toxic drool from the jaw
            j = D.get("jaw")
            if j:
                K.box(add(j, [0.6, -1.0, -0.4]), (0.4, 1.6, 0.4), D["g"], neon=True)
                K.ball(add(j, [0.6, -2.0, -0.4]), 0.7, D["g"], neon=True)
        if e == "smoke":  # Inferno: glowing nostrils + lava cracks on the chest
            for z in (-4.3, -2.5, -0.7, 1.1, 2.9):  # a glowing lava belly between the plates
                K.box([0, 5.45 + max(0, -z) * 0.05, z], (3.0, 0.7, 0.35), D["g"], neon=True)
        if e == "storm":  # Storm/Thunder: glowing bolt marks on the chest
            for sd in (-1, 1):
                p = [sd * 1.6, 10.5, -6.15]
                for k, dd in enumerate(([0.5, -1, 0], [-0.7, -0.6, 0], [0.5, -1, 0])):
                    q = add(p, norm([dd[0] * sd, dd[1], 0]), 1.2)
                    K.seg(p, q, 0.45, D["g"], depth=0.3, neon=True)
                    p = q
        if e == "frost":  # Ice: glowing frost runes on the chest
            for k in range(3):
                K.box([-1.6 + k * 1.6, 9.2 - (k % 2) * 1.2, -6.15], (0.9, 0.9, 0.3), D["g"], tilt=45, neon=True)
        if e == "gem":  # Crystal: a big gem set in the chest
            K.box([0, 9.0, -6.2], (1.8, 1.8, 0.5), D["g"], tilt=45, neon=True)
        if e == "sand":  # Sand: glowing hieroglyph stripes
            for k in range(3):
                K.box([0, 10.6 - k * 1.2, -6.15], (3.4 - k * 0.6, 0.35, 0.3), D["g"], neon=True)
        if e == "vines":  # Jungle: glowing vines spiral round the body
            for k in range(9):
                a = k * 0.8
                K.box([math.cos(a) * 3.1, 8 + math.sin(a) * 2.6, -5 + k * 1.3], (0.4, 1.4, 0.4), D["g"], tilt=math.degrees(a), neon=True)
        if e == "candy":  # Sugar: glowing sprinkles
            for k in range(10):
                K.box([K.rng.uniform(-2.8, 2.8), K.rng.uniform(9, 11.6), K.rng.uniform(-5, 6)], (0.25, 0.25, 0.8),
                      D["g"], yaw=K.rng.uniform(0, 180), neon=True)


def stud_glow(K):
    """neon studs on the tops of the body's studded blocks (lit on mutated pets)"""
    cand = []
    for p in K.parts:
        if p["g"] != "Body" or not p["stud"] or p["shape"] != "Block":
            continue
        R = p["cf"][3:]
        if R[4] < 0.97:  # its local Y must point up
            continue
        sx, sy, sz = p["size"]
        nx, nz = int(sx), int(sz)
        for i in range(nx):
            for j in range(nz):
                lx, lz = (i + 0.5) - nx / 2, (j + 0.5) - nz / 2
                cand.append((p, lx, sy / 2, lz))
    K.rng.shuffle(cand)
    for p, lx, ly, lz in cand[:60]:
        R = p["cf"][3:]
        x0, y0, z0 = p["cf"][:3]
        wx = x0 + R[0] * lx + R[1] * (ly + 0.1) + R[2] * lz
        wy = y0 + R[3] * lx + R[4] * (ly + 0.1) + R[5] * lz
        wz = z0 + R[6] * lx + R[7] * (ly + 0.1) + R[8] * lz
        K.add([wx, wy, wz], [0.3, 0.62, 0.62], c(255, 255, 255), rot(tilt=90), shape="Cylinder", g="StudGlow", stud=False)


# ============================================================================ the dragons
DRAGONS = {
    # stage: Desert (sand storms)
    "Pet_SandDragon": dict(c=c(215, 175, 100), d=c(160, 105, 55), b=c(245, 225, 170), a=c(120, 70, 40), g=c(255, 170, 40),
                           mem=c(200, 120, 70), head="wedge", horns="thorns", wings="tattered", tail="stinger", back="sail",
                           bulk=0.85, span=1.0, leg_t=0.85, extras=["sand"], reach=1.1, tail_len=1.35),
    # Frozen (blizzard)
    "Pet_IceDragon": dict(c=c(150, 205, 245), d=c(90, 150, 210), b=c(235, 248, 255), a=c(210, 240, 255), g=c(120, 230, 255),
                          mem=c(110, 175, 230), head="ice", horns="icicle", wings="frost", tail="ice", back="ice",
                          bulk=1.2, hunch=-0.4, leg_t=1.15, rise=0.8, extras=["frost"]),
    # Storm (lightning)
    "Pet_StormDragon": dict(c=c(70, 80, 110), d=c(45, 50, 75), b=c(150, 165, 200), a=c(255, 225, 70), g=c(255, 235, 80),
                            mem=c(55, 65, 95), arm=c(40, 45, 65), head="wedge", horns="zigzag", wings="cloud", tail="bolt",
                            back="spikes", bulk=0.9, rise=1.25, reach=1.15, neck_segs=5, glow_spikes=True, extras=["storm"]),
    # Volcano (lava)
    "Pet_InfernoDragon": dict(c=c(170, 40, 30), d=c(90, 22, 20), b=c(255, 150, 60), a=c(55, 40, 40), g=c(255, 140, 30),
                              mem=c(120, 25, 20), head="brute", horns="ram", wings="flame", tail="flame", back="magma",
                              bulk=1.3, hunch=0.4, leg_t=1.3, rise=0.7, reach=0.8, leg_spikes=True, extras=["smoke"],
                              claw=c(40, 30, 30)),
    # Cosmic (black hole)
    "Pet_VoidDragon": dict(c=c(60, 30, 95), d=c(30, 14, 50), b=c(130, 80, 200), a=c(190, 120, 255), g=c(200, 90, 255),
                           mem=c(35, 15, 60), arm=c(20, 10, 35), torso="serpent", head="serpent", horns="swept",
                           wings="skeletal", tail="orb", back="orbs", bulk=0.85, legs=4, leg_t=0.8, rise=1.1,
                           extras=["halo", "stars"], tail_len=1.1),
    # Jungle (acid rain / spores)
    "Pet_JungleDragon": dict(c=c(70, 160, 70), d=c(40, 110, 50), b=c(240, 220, 90), a=c(230, 90, 60), g=c(140, 255, 90),
                             head="frill", horns="nub", wings="leaf", tail="leaf", back="moss", bulk=1.0, hunch=-0.8,
                             leg_t=1.0, rise=0.75, reach=1.2, extras=["vines"], curl=1.6),
    # Wasteland (radiation)
    "Pet_NuclearDragon": dict(c=c(85, 95, 75), d=c(55, 60, 50), b=c(170, 175, 120), a=c(200, 190, 60), g=c(150, 255, 60),
                              mem=c(70, 80, 60), arm=c(60, 62, 58), head="brute", horns="nub", wings="skeletal", tail="mace",
                              back="vents", bulk=1.2, hunch=1.2, rise=0.4, reach=1.1, leg_t=1.2, leg_bands=True,
                              extras=["drool"], claw=c(200, 190, 60)),
    # Shadow (darkness)
    "Pet_EclipseDragon": dict(c=c(30, 26, 40), d=c(16, 14, 24), b=c(80, 60, 110), a=c(240, 190, 60), g=c(255, 200, 60),
                              mem=c(40, 30, 60), arm=c(240, 190, 60), head="wedge", horns="crescent", wings="bat",
                              tail="blade", back="plates", bulk=0.9, rise=1.15, reach=1.0, extras=["sun"], span=1.1),
    # Candy
    "Pet_SugarDragon": dict(c=c(255, 160, 200), d=c(235, 110, 160), b=c(255, 245, 230), a=c(255, 255, 255), g=c(255, 120, 220),
                            mem=c(255, 190, 215), arm=c(230, 100, 150), head="cute", horns="candycane", wings="wafer",
                            tail="lollipop", back="gumdrops", bulk=1.25, head_s=1.15, rise=0.7, reach=0.6, leg_t=1.1,
                            extras=["candy"]),
    # Crystal
    "Pet_CrystalDragon": dict(c=c(90, 210, 230), d=c(60, 120, 200), b=c(200, 240, 255), a=c(190, 120, 255), g=c(140, 255, 255),
                              torso="faceted", head="shard", horns="crystal", wings="crystal", tail="crystal",
                              back="crystals", bulk=1.0, rise=1.0, extras=["gem"]),
    # top-tier mythic: THREE heads
    "Pet_OmegaDragon": dict(c=c(26, 26, 34), d=c(12, 12, 18), b=c(50, 60, 60), a=c(0, 230, 120), g=c(0, 255, 140),
                            mem=c(14, 40, 30), arm=c(0, 200, 105), head="wedge", horns="crown", wings="bat",
                            tail="mace", back="plates", bulk=1.25, span=1.15, three=True, head_s=0.85, leg_t=1.15,
                            glow_spikes=True, claw=c(0, 230, 120)),
    # Thunderstorm event: an upright wyvern with feathered wings
    "Pet_ThunderDragon": dict(c=c(60, 110, 200), d=c(35, 65, 140), b=c(255, 230, 110), a=c(255, 210, 50), g=c(120, 220, 255),
                              head="beak", horns="antenna", wings="feather", tail="orb", back="spikes", legs=2,
                              upright=1.0, bulk=0.9, span=1.1, rise=1.0, reach=0.9, extras=["storm"]),
    # Supercharged: cyber dragon
    "Pet_SuperchargedDragon": dict(c=c(60, 70, 90), d=c(30, 35, 48), b=c(140, 150, 170), a=c(170, 180, 195), g=c(60, 220, 255),
                                   head="visor", horns="blade", wings="tech", tail="blade", back="thrusters", bulk=1.1,
                                   leg_style="mech", leg_t=1.1, rise=0.9, claw=c(200, 210, 220)),
}


def build_one(key, D):
    K = Kit(hash(key) & 0xFFFF)
    D = dict(D)
    torso(K, D)
    if D.get("three"):
        heads = []
        for x, yw, rise in ((-3.4, 24, 0.85), (0, 0, 1.2), (3.4, -24, 0.85)):
            P, npts = neck(K, D, x=x, yaw=yw, rise=rise)
            hp, _ = head(K, D, P, yaw=yw)
            horns(K, D, hp, yaw=yw)
            heads.append(P)
        P = heads[1]
    else:
        P, npts = neck(K, D)
        hp, _ = head(K, D, P)
        horns(K, D, hp)
    legs(K, D)
    wings(K, D)
    tail(K, D)
    back(K, D, npts)
    extras(K, D, P)
    for p in K.parts:
        if not p["g"].startswith("Leg"):
            p["cf"][1] -= 1.3
    stud_glow(K)
    return {"glow": D["g"], "parts": K.parts}


if __name__ == "__main__":
    out = sys.argv[1]
    only = sys.argv[2:] or list(DRAGONS)
    os.makedirs(out, exist_ok=True)
    kit = {k: build_one(k, DRAGONS[k]) for k in only}
    json.dump(kit, open(os.path.join(out, "dragons_kit.json"), "w"))
    for k, v in kit.items():
        gs = {}
        for p in v["parts"]:
            gs[p["g"]] = gs.get(p["g"], 0) + 1
        print(k, len(v["parts"]), gs)
