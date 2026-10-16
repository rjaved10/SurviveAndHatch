"""EGGS v4: one egg per egg key (the prop name IS the egg key), STUDDED like the rest of the game (owner: "redo
egg designs using stud bake blender") - every baked part gets the stud texture; Neon glow parts stay plain.
build(box, spike, c, rng) -- see tools/stage_props_v3.py for the helper signatures.
Kit units: shell = Ellipsoid 6 wide x 8 tall, bottom at y = 0, centred on x/z = 0, front = -Z.
Patterns hug the shell (surf / normal below); each egg has its own big silhouette add-on.
mat="Neon" parts are not baked: they stay live glowing parts in game (<= 15 per egg).
"""
import math

CY, RX, RY = 4.0, 3.0, 4.0  # shell centre height, radius, half height


def surf(y):
    """radius of the egg shell at height y (0..8)"""
    t = (y - CY) / RY
    return RX * math.sqrt(max(0.0, 1 - t * t))


def ang(A):
    """A in degrees: 0 = front (-Z), 90 = +X (right as seen from the front... the egg's left), 180 = back"""
    return -math.pi / 2 + math.radians(A)


def normal(A, y):
    a = ang(A)
    r = surf(y)
    nr, ny = r / (RX * RX), (y - CY) / (RY * RY)
    L = math.hypot(nr, ny) or 1.0
    return (nr / L * math.cos(a), ny / L, nr / L * math.sin(a))


def pt(A, y, out=0.0):
    a = ang(A)
    r = surf(y)
    n = normal(A, y)
    return (r * math.cos(a) + n[0] * out, y + n[1] * out, r * math.sin(a) + n[2] * out)


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1], p[2] - q[2])


def add(p, q, s=1.0):
    return (p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s)


def dot(p, q):
    return p[0] * q[0] + p[1] * q[1] + p[2] * q[2]


def cross(p, q):
    return (p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0])


def unit(p):
    L = math.sqrt(dot(p, p)) or 1.0
    return (p[0] / L, p[1] / L, p[2] / L)


def build(box, spike, c, rng):
    WH = c(252, 252, 255)
    BK = c(24, 22, 28)
    _box = box

    def box(n, pos, size, col, stud=True, tilt=0.0, yaw=0.0, shape="Block", lean=0.0, mat="SmoothPlastic"):
        if mat == "Neon":  # a baked copy just inside every glow part, so the egg still reads without the glow
            _box(n, pos, tuple(max(0.25, s * 0.82) for s in size), col, True, tilt, yaw, shape, lean, "SmoothPlastic")
            stud = False  # (the glow itself stays plain Neon)
        _box(n, pos, size, col, stud, tilt, yaw, shape, lean, mat)

    def put(n, pos, Y, Z, size, col, shape="Block", mat="SmoothPlastic"):
        """a part at pos with local Y ~ Y and local Z = Z (both world vectors)"""
        Z = unit(Z)
        Y = unit(sub(Y, tuple(z * dot(Y, Z) for z in Z)))
        X = cross(Y, Z)
        # R = Ry(b) Rx(l) Rz(t); columns = X, Y, Z
        sl = max(-1.0, min(1.0, -Z[1]))
        l = math.asin(sl)
        if abs(math.cos(l)) < 1e-6:
            b = 0.0
            t = math.atan2(-Y[0], X[0])
        else:
            t = math.atan2(X[1], Y[1])
            b = math.atan2(Z[0], Z[2])
        box(n, pos, size, col, True, tilt=math.degrees(t), yaw=math.degrees(b), shape=shape,
            lean=math.degrees(l), mat=mat)

    def any_perp(d):
        return cross(d, (0, 1, 0)) if abs(d[1]) < 0.9 else cross(d, (1, 0, 0))

    def patch(n, A, y, w, h, th, col, spin=0.0, out=0.0, shape="Ellipsoid", mat="SmoothPlastic"):
        """a flat piece lying on the shell: w across, h up the shell, th thick (centre at surface + out)"""
        N = normal(A, y)
        up = sub((0, 1, 0), tuple(v * N[1] for v in N))
        if dot(up, up) < 1e-6:
            up = (0, 0, -1)
        up = unit(up)
        side = cross(up, N)
        s, co = math.sin(math.radians(spin)), math.cos(math.radians(spin))
        Y = add(tuple(v * co for v in up), side, -s)
        put(n, pt(A, y, out), Y, N, (w, h, th), col, shape, mat)

    def seg(n, A0, y0, A1, y1, w, th, col, out=0.0, shape="Block", mat="SmoothPlastic", ext=None):
        """a strip on the shell from (A0, y0) to (A1, y1)"""
        p0, p1 = pt(A0, y0), pt(A1, y1)
        d = sub(p1, p0)
        L = math.sqrt(dot(d, d)) + (w * 0.5 if ext is None else ext)
        Am, ym = (A0 + A1) / 2, (y0 + y1) / 2
        put(n, pt(Am, ym, out), d, normal(Am, ym), (w, L, th), col, shape, mat)

    def path(n, pts, w, th, col, out=0.0, shape="Block", mat="SmoothPlastic", taper=1.0):
        for k in range(len(pts) - 1):
            ww = w * (1 - (1 - taper) * k / max(1, len(pts) - 2))
            seg(n, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], ww, th, col, out, shape, mat)

    def rod(n, p0, p1, w, col, shape="Block", mat="SmoothPlastic", d=None, ext=0.0):
        dd = sub(p1, p0)
        L = math.sqrt(dot(dd, dd)) + ext
        put(n, add(p0, dd, 0.5), dd, any_perp(dd), (w, L, d or w), col, shape, mat)

    def cyl(n, p0, p1, dia, col, mat="SmoothPlastic"):
        """a round bar from p0 to p1 (Cylinder: axis = local X)"""
        dd = sub(p1, p0)
        L = math.sqrt(dot(dd, dd))
        X = unit(dd)
        Y = unit(any_perp(X))
        Z = cross(X, Y)
        put(n, add(p0, dd, 0.5), Y, Z, (L, dia, dia), col, "Cylinder", mat)

    def cone(n, base, d, length, width, cols, tiers=3, shape="Block", twist=45.0, mat=None, tipmat=None):
        """a tapered spike from base along d (square tiers, diamond-turned by twist)"""
        d = unit(d)
        p = any_perp(d)
        s, co = math.sin(math.radians(twist)), math.cos(math.radians(twist))
        q = cross(d, p)
        Z = add(tuple(v * co for v in unit(p)), unit(q), s)
        seg_l = length / tiers
        for k in range(tiers):
            w = width * (1 - k / (tiers + 0.4))
            m = (tipmat if (k == tiers - 1 and tipmat) else mat) or "SmoothPlastic"
            put(n, add(base, d, seg_l * (k + 0.5)), d, Z, (w, seg_l * 1.1, w), cols[k % len(cols)], shape, m)

    def belt(n, y, h, col, out=0.12, mat="SmoothPlastic"):
        """a faceted studded band round the egg"""
        r = max(surf(y - h / 2), surf(y + h / 2), surf(min(max(y - h / 2, CY), y + h / 2)))
        w = 2 * (r + out)
        box(n, (0, y, 0), (w, h, w), col, True, shape="Facet", mat=mat)

    # each egg's glow colour: the neon crack that splits its shell (something big is about to hatch)
    GLOW = {
        "Meadow": c(255, 225, 90), "Desert": c(255, 150, 50), "Frozen": c(120, 230, 255), "Volcano": c(255, 110, 30),
        "Storm": c(255, 240, 90), "Cosmic": c(200, 120, 255), "Jungle": c(160, 255, 80), "Abyss": c(60, 230, 255),
        "Candy": c(255, 110, 210), "Crystal": c(150, 235, 255), "Wasteland": c(150, 255, 60),
        "Shadow": c(190, 80, 255), "Thunderstorm": c(255, 245, 120), "Secret": c(255, 60, 80),
    }

    def shell(n, col):
        """the egg like the owner's reference pets: one LOW-POLY faceted studded shell (Facet), plus a glowing
        crack zig-zagging down the front"""
        box(n, (0, CY, 0), (2 * RX * 1.04, 2 * RY, 2 * RX * 1.04), col, True, shape="Facet")
        g = GLOW.get(n)
        if g:
            crack = [(-14, 5.9), (8, 5.1), (-10, 4.2), (12, 3.4), (-6, 2.5)]
            path(n, crack, 0.32, 0.3, g, out=0.14, mat="Neon")

    def curve(n, pts, w, cols, shape="Block", taper=0.6, mat="SmoothPlastic"):
        """free 3D chain of bars (horns, stalks, vines in the air)"""
        for k in range(len(pts) - 1):
            ww = w * (1 - (1 - taper) * k / max(1, len(pts) - 2))
            rod(n, pts[k], pts[k + 1], ww, cols[k % len(cols)], shape, ext=ww * 0.5)

    def flower(n, centre, facing, petal_col, mid_col, petals=6, plen=1.1, pw=0.7, tilt_up=20.0):
        f = unit(facing)
        u = unit(any_perp(f))
        v = cross(f, u)
        for i in range(petals):
            a = i / petals * math.tau
            dirp = add(tuple(x * math.cos(a) for x in u), v, math.sin(a))
            dirp = unit(add(dirp, f, math.tan(math.radians(tilt_up))))
            put(n, add(centre, dirp, plen * 0.5), dirp, f, (pw, plen, 0.3), petal_col, "Ellipsoid")
        box(n, add(centre, f, 0.12), (0.8, 0.8, 0.8), mid_col, True, shape="Ball")

    def leaf(n, base, d, length, width, col, rib=None, face=None):
        d = unit(d)
        Z = unit(face) if face else unit(any_perp(d))
        put(n, add(base, d, length * 0.5), d, Z, (width, length, 0.3), col, "Ellipsoid")
        if rib:
            put(n, add(add(base, d, length * 0.45), Z, 0.08), d, Z, (0.25, length * 0.8, 0.25), rib, "Block")

    def horn(n, base, d, length, width, cols, k=4, bend=(0, 0, 0), mat="SmoothPlastic", tipmat=None):
        """a smooth tapered (optionally curved) horn: a chain of overlapping ellipsoids"""
        p = base
        dd = unit(d)
        step = length / k
        for j in range(k):
            w = width * (1 - j / (k + 0.3))
            m = (tipmat if (j == k - 1 and tipmat) else mat)
            put(n, add(p, dd, step * 0.5), dd, any_perp(dd), (w, step * 1.75, w), cols[j % len(cols)], "Ellipsoid", m)
            p = add(p, dd, step)
            dd = unit(add(dd, bend))
        return p

    def shard(n, base, d, length, width, col, tipcol=None, spin=0.0, mat="SmoothPlastic"):
        """a square crystal prism with a pyramid (cube-corner) tip"""
        d = unit(d)
        u = unit(any_perp(d))
        v = cross(d, u)
        s, co = math.sin(math.radians(spin)), math.cos(math.radians(spin))
        u, v = add(tuple(x * co for x in u), v, s), add(tuple(x * co for x in v), u, -s)
        put(n, add(base, d, length * 0.5), d, u, (width, length, width), col, "Block", mat)
        cs = width * 0.72
        r3, r6, r2 = 1 / math.sqrt(3), 1 / math.sqrt(6), 1 / math.sqrt(2)
        e2 = add(add(tuple(x * r3 for x in d), u, -r6), v, r2)
        e3 = add(add(tuple(x * r3 for x in d), u, -r6), v, -r2)
        put(n, add(base, d, length), e2, e3, (cs, cs, cs), tipcol or col, "Block", mat)

    def star4(n, A, y, s, col, mat="SmoothPlastic", out=0.05):
        for sp in (0, 90):
            patch(n, A, y, s * 0.28, s, 0.3, col, spin=sp + 45 * 0 , out=out, shape="Block", mat=mat)

    # ===================================================== MEADOW: cream egg, grass skirt, sprout + daisy
    n = "Meadow"
    shell(n, c(255, 246, 222))
    G1, G2, G3 = c(110, 200, 80), c(80, 170, 60), c(150, 220, 100)
    belt(n, 0.9, 1.0, G2, out=0.1)
    for i in range(16):  # grass blades round the bottom
        A = i / 16 * 360 + (i % 2) * 6
        hgt = 2.0 + (i % 3) * 0.55
        patch(n, A, 0.9 + hgt * 0.45, 0.95, hgt, 0.4, (G1, G3, G2)[i % 3], spin=(i % 2 - 0.5) * 16, out=0.02)
    for A, y, col in ((-25, 4.6, c(255, 214, 120)), (40, 5.9, c(180, 230, 150)), (150, 4.4, c(255, 214, 120)),
                      (215, 5.7, c(180, 230, 150)), (95, 3.8, c(255, 190, 200)), (-100, 3.9, c(255, 190, 200))):
        patch(n, A, y, 1.5, 1.5, 0.45, col)
    TOP = (0, 7.85, 0)
    cyl(n, (0, 7.5, 0), (0, 8.8, 0), 0.5, G2)
    leaf(n, (0, 8.3, 0), (1.0, 0.9, 0.25), 2.4, 1.2, G1, rib=G2, face=(-0.5, 0.6, -0.4))
    leaf(n, (0, 8.1, 0), (-1.0, 0.7, 0.2), 2.0, 1.0, G3, rib=G2, face=(0.5, 0.6, -0.4))
    flower(n, (0, 8.95, -0.05), (0, 0.75, -0.66), WH, c(255, 210, 50), petals=7, plen=1.2, pw=0.6)

    # ===================================================== DESERT: sand egg, aztec zig-zag band, saguaro cactus
    n = "Desert"
    shell(n, c(240, 206, 142))
    TC, TQ, SD = c(196, 98, 52), c(56, 170, 160), c(214, 168, 102)
    belt(n, 3.1, 0.45, TC)
    belt(n, 4.9, 0.45, TC)
    zz = [(i * 15, 3.55 if i % 2 == 0 else 4.45) for i in range(25)]
    path(n, zz, 0.45, 0.4, TQ, out=0.02)
    for i in range(12):  # little terracotta triangles under the band
        patch(n, i * 30 + 15, 2.35, 0.7, 0.7, 0.35, TC, spin=45, shape="Block", out=0.02)
    for A, y, s in ((-40, 1.4, 1.2), (60, 1.1, 1.4), (170, 1.5, 1.1), (110, 6.3, 1.0), (-130, 6.0, 1.1)):
        patch(n, A, y, s * 1.4, s, 0.4, SD)
    CG, CG2, CP = c(84, 168, 74), c(60, 136, 58), c(255, 120, 170)
    cx = 0.3
    cyl(n, (cx, 7.0, 0), (cx, 10.0, 0), 1.3, CG)
    box(n, (cx, 10.0, 0), (1.3, 1.3, 1.3), CG, True, shape="Ball")
    for sx, y0, x1, top in ((-1, 8.3, -1.6, 9.5), (1, 7.9, 2.0, 9.0)):
        cyl(n, (cx, y0, 0), (x1, y0, 0), 0.85, CG2)
        box(n, (x1, y0, 0), (0.85, 0.85, 0.85), CG2, True, shape="Ball")
        cyl(n, (x1, y0, 0), (x1, top, 0), 0.85, CG2)
        box(n, (x1, top, 0), (0.85, 0.85, 0.85), CG2, True, shape="Ball")
    for k in range(3):  # ribs
        a = math.radians(-60 + k * 60)
        box(n, (cx + math.sin(a) * 0.6, 8.5, -math.cos(a) * 0.6), (0.25, 2.6, 0.25), CG2, True, yaw=-math.degrees(a))
    for i in range(5):
        a = i / 5 * math.tau
        box(n, (cx + math.cos(a) * 0.35, 10.55, math.sin(a) * 0.35), (0.5, 0.3, 0.5), CP, True, shape="Ellipsoid")
    box(n, (cx, 10.6, 0), (0.4, 0.4, 0.4), c(255, 220, 80), True, shape="Ball")

    # ===================================================== FROZEN: ice egg, snow cap, ice-shard crown, snowflake, icicles
    n = "Frozen"
    shell(n, c(186, 226, 252))
    IC, IC2, IW = c(140, 214, 255), c(200, 240, 255), c(236, 250, 255)
    box(n, (0, 6.35, 0), (6.4, 4.2, 6.4), IW, True, shape="Ellipsoid")  # snow cap
    for i in range(9):
        A = i / 9 * 360 + 10
        L = 1.0 + (i % 3) * 0.45
        patch(n, A, 5.75 - L * 0.4, 0.85, L, 0.45, IW, out=0.04)
    for i in range(5):  # ice shard crown
        A = i / 5 * 360 + 36
        b = pt(A, 7.4, -0.2)
        N = normal(A, 7.4)
        d = add((0, 1, 0), N, 0.9)
        shard(n, b, d, 1.6 + (i % 2) * 0.7, 0.95, (IC, IC2)[i % 2], IW, spin=i * 20)
    shard(n, (0, 7.6, 0), (0.05, 1, -0.05), 2.4, 1.3, IC, IW, spin=10)
    for sp in (0, 60, 120):  # snowflake on the front
        patch(n, 0, 3.7, 0.4, 2.6, 0.4, IW, spin=sp, out=0.02, shape="Block")
    for sp in range(6):
        a = math.radians(sp * 60)
        dA, dy = math.degrees(math.sin(a) * 1.0 / 3.0), math.cos(a) * 1.0
        for s2 in (-35, 35):
            patch(n, dA, 3.7 + dy, 0.3, 0.75, 0.38, IW, spin=sp * 60 + s2, out=0.03, shape="Block")
    patch(n, 0, 3.7, 0.7, 0.7, 0.3, c(120, 230, 255), spin=45, out=0.2, shape="Block", mat="Neon")
    belt(n, 2.4, 0.5, IC2, out=0.15)
    for i in range(12):  # icicles under the frost band
        a = ang(i / 12 * 360 + 15)
        r = surf(2.4) + 0.12
        horn(n, (math.cos(a) * r, 2.35, math.sin(a) * r), (0, -1, 0), 0.9 + (i % 3) * 0.45, 0.55, [IC2, IW], k=2)
    for A, y in ((60, 2.9), (-70, 5.0), (150, 3.6), (230, 4.7)):  # little glowing frost gems
        patch(n, A, y, 0.5, 0.5, 0.3, c(150, 235, 255), spin=45, out=0.08, shape="Block", mat="Neon")

    # ===================================================== VOLCANO: basalt dragon egg, horns, crater + lava cracks
    n = "Volcano"
    shell(n, c(62, 46, 46))
    RK, RK2, LV, LV2, HN, HN2 = c(44, 34, 36), c(88, 66, 60), c(255, 120, 30), c(255, 190, 60), c(236, 220, 190), c(120, 100, 86)
    for A, y, s in ((30, 1.0, 1.6), (130, 0.9, 1.8), (220, 1.1, 1.5), (-60, 0.9, 1.4)):  # glowing-hot base patches
        patch(n, A, y, s * 1.5, s, 0.45, c(150, 52, 30))
    for i in range(8):  # crater rim
        A = i / 8 * 360
        b = pt(A, 7.1, -0.1)
        put(n, add(b, (0, 0.3, 0)), add((0, 1, 0), normal(A, 7.1), 0.8), normal(A, 7.1), (1.15, 1.0 + (i % 2) * 0.55, 0.8), (RK, RK2)[i % 2], "Rounded")
    box(n, (0, 7.75, 0), (3.0, 0.5, 3.0), LV, True, shape="Ellipsoid")
    box(n, (0, 7.85, 0), (2.4, 0.5, 2.4), LV2, True, shape="Ellipsoid", mat="Neon")
    for A, L in ((-20, 1.8), (40, 1.4), (100, 2.0), (200, 1.6), (280, 1.3)):  # lava drips
        patch(n, A, 6.9 - L * 0.4, 0.75, L, 0.4, LV, out=0.02)
    for sx in (-1, 1):  # big curved horns
        A = 90 * sx
        b = pt(A, 5.4, -0.3)
        o = unit((sx, 0, 0))
        horn(n, b, (sx, 0.3, 0.1), 4.2, 1.35, [HN2, HN2, HN, HN, HN], k=5, bend=(-sx * 0.12, 0.42, 0.04))
    cracks = [[(-30, 6.4), (-18, 5.4), (-26, 4.5), (-8, 3.4), (-16, 2.3)],
              [(-18, 5.4), (0, 5.0)],
              [(30, 6.0), (18, 4.8), (34, 3.8), (24, 2.6)],
              [(160, 6.0), (175, 4.6), (160, 3.4)]]
    nn = 0
    for cr in cracks:
        path(n, cr, 0.6, 0.35, c(110, 28, 18), out=0.0)
        for k in range(len(cr) - 1):
            seg(n, cr[k][0], cr[k][1], cr[k + 1][0], cr[k + 1][1], 0.3, 0.3, LV, out=0.12, mat="Neon")
            nn += 1
    for A, y, s in ((60, 0.4, 1.3), (-120, 0.45, 1.1), (170, 0.4, 1.2)):  # rocks at the base
        p = pt(A, 0.8, 0.3)
        box(n, (p[0], s * 0.4, p[2]), (s, s * 0.8, s * 0.9), RK2, True, tilt=15, yaw=A, shape="Rounded")

    # ===================================================== STORM: slate egg, big cloud cap, lightning bolts, rain
    n = "Storm"
    shell(n, c(98, 110, 140))
    CL, CL2, YL, RN = c(232, 236, 246), c(196, 204, 222), c(255, 222, 60), c(110, 170, 255)
    for (x, y, z, d, col) in ((0, 8.2, 0, 3.2, CL), (1.8, 7.5, -0.3, 2.6, CL), (-1.9, 7.4, 0.2, 2.6, CL2),
                              (0.4, 7.3, -1.8, 2.5, CL), (-0.5, 7.4, 1.8, 2.5, CL2), (1.3, 7.3, 1.5, 2.2, CL2),
                              (-1.4, 7.2, -1.4, 2.3, CL), (2.6, 6.9, 0.9, 1.8, CL2), (-2.5, 6.8, -0.7, 1.8, CL)):
        box(n, (x, y, z), (d, d, d), col, True, shape="Ball")
    belt(n, 0.8, 0.5, c(70, 80, 106), out=0.1)
    bolt = [(-14, 6.3), (10, 5.0), (-4, 4.6), (16, 2.9), (4, 2.6), (20, 0.9)]
    path(n, bolt, 1.0, 0.45, YL, out=0.02, taper=0.45)
    bolt2 = [(166, 6.3), (190, 4.9), (176, 4.5), (196, 2.7), (184, 2.4), (200, 1.0)]
    path(n, bolt2, 0.9, 0.45, YL, out=0.02, taper=0.45)
    for A, y in ((60, 5.5), (80, 4.0), (110, 5.0), (250, 5.4), (275, 4.1), (-60, 4.8), (130, 3.6), (230, 3.4)):
        patch(n, A, y, 0.35, 0.9, 0.35, RN, spin=-20, out=0.02, shape="Block")
    for A, y in ((-26, 3.9), (30, 4.2), (-6, 1.6), (34, 1.8)):  # sparks
        patch(n, A, y, 0.55, 0.55, 0.3, c(255, 240, 120), spin=45, out=0.1, shape="Block", mat="Neon")

    # ===================================================== COSMIC: nebula egg, chunky saturn ring, stars, star on top
    n = "Cosmic"
    shell(n, c(42, 26, 92))
    for A, y, w, h, col in ((-20, 5.2, 2.6, 1.8, c(170, 70, 200)), (20, 3.0, 2.2, 1.6, c(70, 110, 220)),
                            (120, 5.6, 2.4, 1.6, c(70, 110, 220)), (190, 3.2, 2.6, 1.8, c(170, 70, 200)),
                            (260, 5.4, 2.2, 1.5, c(110, 80, 220)), (70, 1.6, 2.4, 1.2, c(110, 80, 220))):
        patch(n, A, y, w, h, 0.45, col, spin=20)
    for i in range(10):
        A, y = rng.uniform(0, 360), rng.uniform(1.2, 7.0)
        patch(n, A, y, 0.35, 0.35, 0.3, c(240, 240, 255), out=0.05, shape="Ball")
    TIL = math.radians(16)
    for ring, (rr, w, col) in enumerate(((3.3, 0.9, c(160, 220, 255)), (4.05, 0.8, c(200, 150, 255)))):  # (hugging the shell: nothing floats - owner)
        N = 22
        for i in range(N):
            a = i / N * math.tau
            x, z = math.cos(a) * rr, math.sin(a) * rr
            y = 4.1 + x * math.sin(TIL)
            x2 = x * math.cos(TIL)
            tang = (-math.sin(a) * math.cos(TIL), math.cos(a) * 0 - math.sin(a) * 0 + (-math.sin(a)) * math.sin(TIL) * 0, math.cos(a))
            tang = (-math.sin(a) * math.cos(TIL), -math.sin(a) * math.sin(TIL), math.cos(a))
            up = (-math.sin(TIL), math.cos(TIL), 0)
            col2 = col if i % 2 else tuple(min(1.0, v * 1.12) for v in col)
            put(n, (x2, y, z), tang, up, (w, rr * math.tau / N * 1.06, 0.35), col2, "Block")
    for A, y in ((-30, 6.0), (40, 5.4), (-50, 2.6), (150, 6.0), (220, 2.4), (100, 2.8)):  # glowing stars
        star4(n, A, y, 1.2, c(255, 250, 200), mat="Neon", out=0.1)
    for sp, L in ((0, 2.8), (90, 2.8), (45, 1.5), (135, 1.5)):  # sparkle star on top
        put(n, (0, 9.1, 0), (math.sin(math.radians(sp)), math.cos(math.radians(sp)), 0), (0, 0, -1), (0.55, L, 0.5), c(255, 220, 80), "Block")
        put(n, (0, 9.1, 0), (math.sin(math.radians(sp)), math.cos(math.radians(sp)), 0), (0, 0, -1), (0.42 * 0.55 / 0.55, L * 0.55, 0.62), c(255, 245, 170), "Block")
    cyl(n, (0, 7.7, 0), (0, 8.2, 0), 0.6, c(255, 220, 80))

    # ===================================================== JUNGLE: green egg cupped by big leaves, vine, palm crown, hibiscus
    n = "Jungle"
    shell(n, c(140, 200, 70))
    LF, LF2, RIB, VN = c(30, 112, 52), c(46, 146, 62), c(150, 220, 110), c(110, 82, 40)
    for A, y in ((-30, 5.4), (50, 6.2), (150, 5.0), (230, 6.0), (100, 3.2), (-90, 3.4)):
        patch(n, A, y, 1.6, 1.1, 0.4, c(108, 170, 56), spin=30)
    for i in range(5):  # big leaves cupping the bottom
        A = i / 5 * 360 + 20
        b = pt(A, 0.9, -0.1)
        N = normal(A, 2.5)
        d = add((0, 1, 0), (N[0], 0, N[2]), 0.55)
        leaf(n, b, d, 4.0, 2.2, (LF, LF2)[i % 2], rib=RIB, face=(N[0], -0.4, N[2]))
    for i in range(4):  # palm crown on top
        a = math.radians(i * 90 + 30)
        o = (math.cos(a), 0, math.sin(a))
        b0 = (o[0] * 0.2, 7.7, o[2] * 0.2)
        d1 = unit(add(o, (0, 1.1, 0)))
        leaf(n, b0, d1, 2.0, 1.3, (LF2, LF)[i % 2], rib=RIB, face=add((0, 1, 0), o, -0.6))
        b1 = add(b0, d1, 1.8)
        leaf(n, b1, add(o, (0, -0.5, 0)), 2.4, 1.4, (LF2, LF)[i % 2], rib=RIB, face=add((0, 1, 0), o, 0.5))
    vine = [(i * 24, 1.6 + i * 0.36) for i in range(16)]
    path(n, vine, 0.45, 0.45, VN, out=0.08)
    for k in range(2, 15, 3):
        patch(n, vine[k][0] + 8, vine[k][1] + 0.4, 0.8, 1.2, 0.3, LF2, spin=-40, out=0.18)
    p = pt(-35, 4.5, 0.2)  # hibiscus on the front
    flower(n, p, normal(-35, 4.5), c(255, 70, 110), c(255, 220, 70), petals=5, plen=1.4, pw=1.0, tilt_up=10)
    for A, y in ((70, 3.0), (170, 5.4), (285, 6.6)):  # glowing berries
        patch(n, A, y, 0.6, 0.6, 0.6, c(210, 255, 90), out=0.2, shape="Ball", mat="Neon")

    # ===================================================== ABYSS: deep-sea egg, angler lure, coral, clam + pearl, bio-spots
    n = "Abyss"
    shell(n, c(26, 62, 122))
    DK, CO, CO2, CO3, BIO = c(16, 38, 84), c(255, 100, 130), c(255, 150, 80), c(230, 110, 230), c(80, 235, 255)
    belt(n, 1.0, 1.2, DK, out=0.05)
    for i in range(14):  # scale arcs
        A = i / 7 * 360 + (i // 7) * 25
        y = 5.0 if i < 7 else 6.4
        patch(n, A, y, 1.3, 0.8, 0.35, c(40, 90, 160), out=0.0)
    cyl(n, (0, 7.6, 0.6), (0, 9.4, 0.6), 0.6, DK)  # angler stalk
    curve(n, [(0, 9.4, 0.6), (0, 10.2, 0.0), (0, 10.3, -1.1), (0, 9.8, -1.9)], 0.6, [DK], taper=0.8)
    box(n, (0, 9.55, -2.05), (0.6, 0.35, 0.6), DK, True, shape="Ellipsoid")
    box(n, (0, 9.1, -2.1), (1.0, 1.0, 1.0), BIO, True, shape="Ball", mat="Neon")
    for k, (A, s) in enumerate(((-75, 1.25), (95, 1.35), (200, 1.2))):  # branching coral
        b = pt(A, 1.6, -0.3)
        o = normal(A, 1.6)
        col = (CO, CO2, CO3)[k]
        main = unit(add((0, 1, 0), (o[0], 0, o[2]), 0.7))
        top = add(b, main, 3.0 * s)
        cyl(n, b, top, 0.7 * s, col)
        box(n, top, (0.85 * s, 0.85 * s, 0.85 * s), col, True, shape="Ball")
        for side, hh in ((-1, 1.1), (1, 1.8)):
            bb = add(b, main, hh * s)
            sd = unit(add(add((0, 1.0, 0), (o[2] * side, 0, -o[0] * side), 1.0), o, 0.3))
            tp = add(bb, sd, 1.5 * s)
            cyl(n, bb, tp, 0.5 * s, col)
            box(n, tp, (0.65 * s, 0.65 * s, 0.65 * s), col, True, shape="Ball")
    cp = pt(-10, 1.0, 0.6)  # clam + pearl
    put(n, add(cp, (0, -0.35, 0)), (0, 0, -1), (0, 1, 0), (2.4, 1.8, 0.45), c(250, 210, 225), "Ellipsoid")
    put(n, add(cp, (0, 0.55, 0.35)), (0, 1, 0.3), (0, -0.3, -1), (2.4, 1.8, 0.45), c(240, 190, 210), "Ellipsoid")
    box(n, add(cp, (0, 0.1, -0.25)), (1.1, 1.1, 1.1), c(250, 248, 255), True, shape="Ball")
    for A, y in ((-50, 4.0), (30, 3.4), (60, 5.8), (-80, 6.0), (160, 3.6), (250, 4.4), (200, 6.6)):
        patch(n, A, y, 0.5, 0.5, 0.35, BIO, out=0.12, mat="Neon")

    # ===================================================== CANDY: pink egg, peppermint swirl, choc drizzle cap, cherry, lollipop
    n = "Candy"
    shell(n, c(255, 182, 216))
    SW, HP, CH, CH2 = c(255, 250, 252), c(255, 86, 150), c(112, 62, 44), c(140, 82, 56)
    for h in range(3):  # swirl stripes
        for col, off in ((SW, 0), (HP, 30)):
            pts = [(h * 120 + off + k * 22, 0.5 + k * 0.62) for k in range(10)]
            path(n, pts, 0.9, 0.38, col, out=0.0)
    box(n, (0, 6.5, 0), (6.35, 3.9, 6.35), CH, True, shape="Ellipsoid")  # chocolate cap
    for i in range(10):
        A = i / 10 * 360 + 8
        L = 0.9 + ((i * 7) % 3) * 0.5
        patch(n, A, 5.75 - L * 0.4, 0.8, L, 0.45, CH2 if i % 2 else CH, out=0.04)
    SPR = (c(255, 240, 80), c(90, 210, 255), c(140, 240, 140), SW, c(255, 120, 200))
    for i in range(14):
        A, y = i / 14 * 360 + rng.uniform(-8, 8), rng.uniform(6.4, 7.6)
        patch(n, A, y, 0.6, 0.27, 0.3, SPR[i % 5], spin=rng.uniform(0, 180), out=0.33, shape="Block")
    box(n, (0, 8.55, 0), (1.5, 1.5, 1.5), c(220, 30, 50), True, shape="Ball")  # cherry
    box(n, (-0.35, 8.95, -0.5), (0.4, 0.4, 0.4), c(255, 140, 150), True, shape="Ball")
    curve(n, [(0, 9.2, 0), (0.3, 10.0, 0.1), (0.8, 10.5, 0.3)], 0.28, [c(90, 140, 50)], taper=1.0)
    lp = pt(110, 4.6, 0.0)  # lollipop stuck in the side
    o = normal(110, 4.6)
    d = unit(add(o, (0, 0.9, 0)))
    tip = add(lp, d, 2.3)
    cyl(n, add(lp, d, -0.3), tip, 0.3, SW)
    face = unit(add((0, 0, -1), o, 0.4))
    for k, (dia, col) in enumerate(((2.6, HP), (1.9, SW), (1.25, c(120, 220, 255)), (0.6, SW))):
        X = face
        put(n, add(tip, face, -0.1 + k * 0.08), any_perp(X), cross(X, unit(any_perp(X))), (0.35, dia, dia), col, "Cylinder")
    for A, y in ((-40, 2.4), (200, 3.2)):  # sugar gems
        patch(n, A, y, 0.6, 0.6, 0.35, c(255, 150, 220), spin=45, out=0.15, shape="Block", mat="Neon")

    # ===================================================== CRYSTAL: pale gem egg, crystal clusters top + sides, gem belt
    n = "Crystal"
    shell(n, c(206, 204, 250))
    CC, CV, CP2, CWh = c(60, 214, 236), c(156, 92, 255), c(255, 104, 214), c(236, 246, 255)
    for i in range(10):  # facet plates
        A, y = i / 10 * 360 + 18, (2.4, 5.6)[i % 2]
        patch(n, A, y, 1.6, 1.8, 0.35, c(186, 190, 246), spin=45, shape="Block", out=-0.05)
    belt(n, 4.0, 0.55, c(236, 240, 255), out=0.12)
    for i in range(8):
        patch(n, i * 45 + 22, 4.0, 0.55, 0.55, 0.35, (CC, CV, CP2, CC)[i % 4], spin=45, out=0.32, shape="Block",
              mat="Neon" if i < 6 else "SmoothPlastic")

    def cluster(A, y, s, cols, k=4):
        b = pt(A, y, -0.3)
        N = normal(A, y)
        u = unit(any_perp(N))
        v = cross(N, u)
        shard(n, b, N, 2.6 * s, 1.3 * s, cols[0], CWh, spin=A)
        for j in range(k):
            a = j / k * math.tau + 0.4
            sd = add(tuple(x * math.cos(a) for x in u), v, math.sin(a))
            dd = unit(add(N, sd, 0.75))
            shard(n, add(b, sd, 0.5 * s), dd, (1.3 + (j % 2) * 0.6) * s, 0.85 * s, cols[1 + j % (len(cols) - 1)], CWh, spin=j * 25)

    cluster(0, 7.9, 1.12, [CV, CC, CP2], k=5)
    cluster(-62, 2.8, 1.0, [CC, CV, CP2], k=3)
    cluster(150, 3.0, 0.98, [CP2, CC, CV], k=3)
    cluster(75, 5.8, 0.85, [CC, CP2, CV], k=3)

    # ===================================================== WASTELAND: rusty drum egg, hazard band, trefoil, pipe, toxic goo
    n = "Wasteland"
    shell(n, c(112, 116, 74))
    HY, RS, MT, MT2, GO = c(244, 206, 50), c(156, 92, 52), c(140, 146, 150), c(96, 100, 106), c(150, 230, 50)
    for A, y, s in ((60, 6.0, 1.5), (-120, 5.6, 1.3), (140, 2.0, 1.6), (-30, 1.4, 1.2)):  # rust patches
        patch(n, A, y, s * 1.3, s, 0.4, RS, spin=25)
    belt(n, 3.7, 1.3, HY, out=0.1)
    rb = surf(3.7) + 0.1
    for i in range(14):  # black hazard stripes on the band
        a = ang(i / 14 * 360)
        put(n, (math.cos(a) * (rb + 0.02), 3.7, math.sin(a) * (rb + 0.02)), (-math.sin(a) * 0.7, 1, math.cos(a) * 0.7),
            (math.cos(a), 0, math.sin(a)), (0.55, 1.45, 0.25), BK, "Block")
    for yy in (2.95, 4.45):
        belt(n, yy, 0.3, MT2, out=0.2)
    # trefoil on the upper front
    patch(n, 0, 5.75, 2.3, 2.3, 0.4, HY, out=0.0)
    for k in range(3):
        sp = k * 120
        a = math.radians(sp)
        patch(n, math.degrees(math.sin(a) * 0.6 / 2.4), 5.75 + math.cos(a) * 0.6, 0.85, 0.7, 0.3, BK, spin=sp, out=0.18, shape="Block")
    patch(n, 0, 5.75, 0.4, 0.4, 0.3, BK, out=0.2, shape="Ball")
    # pipe out of the top with a valve and a goo drip
    cyl(n, (0.5, 7.0, 0.3), (0.5, 9.0, 0.3), 0.9, MT)
    box(n, (0.5, 9.0, 0.3), (1.0, 1.0, 1.0), MT, True, shape="Ball")
    cyl(n, (0.5, 9.0, 0.3), (2.6, 9.0, 0.3), 0.9, MT)
    box(n, (2.6, 9.0, 0.3), (1.0, 1.0, 1.0), MT, True, shape="Ball")
    cyl(n, (2.6, 9.0, 0.3), (2.6, 8.2, 0.3), 0.9, MT)
    cyl(n, (2.6, 8.35, 0.3), (2.6, 8.0, 0.3), 1.15, MT2)
    cyl(n, (0.5, 8.0, 0.3), (0.5, 8.3, 0.3), 1.3, MT2)
    cyl(n, (0.5, 8.1, -0.25), (0.5, 8.1, -0.55), 1.6, c(200, 50, 40))  # valve wheel
    box(n, (2.6, 7.55, 0.3), (0.5, 0.8, 0.5), GO, True, shape="Ellipsoid", mat="Neon")
    box(n, (0, 7.55, 0), (3.6, 1.2, 3.6), GO, True, shape="Ellipsoid")  # goo overflow
    for i in range(7):
        A = i / 7 * 360 + 30
        L = 1.0 + (i % 3) * 0.5
        patch(n, A, 6.9 - L * 0.4, 0.7, L, 0.4, GO, out=0.04)
        if i < 5:
            patch(n, A, 6.9 - L * 0.85, 0.45, 0.45, 0.4, c(190, 255, 80), out=0.15, shape="Ball", mat="Neon")
    for i in range(12):  # rivets
        A = i / 12 * 360 + 15
        patch(n, A, 2.5 if i % 2 else 4.9, 0.35, 0.35, 0.35, MT, out=0.1, shape="Ball")

    # ===================================================== SHADOW: near-black egg, bat wings, spike crown + spine, rune eye
    n = "Shadow"
    shell(n, c(36, 24, 52))
    SP, SP2, MEM, RU = c(22, 16, 30), c(60, 40, 84), c(84, 40, 120), c(200, 70, 255)
    for A, y in ((60, 2.4), (-70, 6.2), (160, 5.0), (250, 2.6)):
        patch(n, A, y, 2.0, 1.5, 0.4, c(52, 34, 74), spin=35)
    for i in range(7):  # spike crown
        A = i / 7 * 360
        b = pt(A, 6.9, -0.2)
        N = normal(A, 6.9)
        d = add((0, 1, 0), N, 0.55 + (i % 2) * 0.2)
        horn(n, b, d, 2.2 + (i % 2) * 0.9, 0.95, [SP, SP, SP2, MEM], k=4, bend=tuple(v * 0.12 for v in (N[0], 0, N[2])))
    for k, y in enumerate((5.6, 4.4, 3.2, 2.0)):  # back spine
        b = pt(180, y, -0.2)
        horn(n, b, add(normal(180, y), (0, 0.5, 0)), 1.6 - k * 0.2, 0.85, [SP, SP2], k=3)
    for sx in (-1, 1):  # bat wings
        root = pt(95 * sx, 4.9, -0.2)
        o = (sx, 0, 0)
        tips = [add(root, (sx * 1.4, 3.0, 1.5), 1), add(root, (sx * 2.1, 1.3, 1.8), 1), add(root, (sx * 1.8, -0.6, 1.5), 1)]
        for t in tips:
            rod(n, root, t, 0.35, SP, ext=0.2)
            box(n, t, (0.45, 0.45, 0.45), SP2, True, shape="Ball")
        for t0, t1 in ((tips[0], tips[1]), (tips[1], tips[2])):
            mid = tuple((root[i] + t0[i] + t1[i]) / 3 for i in range(3))
            nrm = unit(cross(sub(t0, root), sub(t1, root)))
            dd = sub(add(t0, t1), add(root, root))
            put(n, mid, dd, nrm, (1.9, 2.9, 0.25), MEM, "Ellipsoid")
        rod(n, root, add(root, (sx * 0.6, 0.2, 0.3)), 0.6, SP)
    patch(n, 0, 4.2, 2.6, 1.7, 0.5, c(236, 224, 250), out=0.0)  # the eye
    patch(n, 0, 4.2, 3.0, 0.45, 0.45, SP, out=0.12, spin=0, shape="Ellipsoid")
    patch(n, 0, 4.5, 2.9, 0.4, 0.5, SP, out=0.05, spin=0)  # brow
    patch(n, 0, 4.2, 1.3, 1.3, 0.4, c(140, 40, 200), out=0.2)
    patch(n, 0, 4.2, 1.0, 1.0, 0.3, RU, out=0.32, mat="Neon")
    patch(n, 0, 4.2, 0.3, 1.1, 0.3, SP, out=0.45, shape="Block")
    for A in (-60, 60, 135, 225):  # runes
        patch(n, A, 2.0, 0.3, 1.2, 0.3, RU, out=0.08, shape="Block", mat="Neon")
        patch(n, A, 2.1, 0.3, 0.8, 0.3, RU, spin=50, out=0.1, shape="Block", mat="Neon")

    # ===================================================== THUNDERSTORM: purple egg, cloud collar, bolt crown, bolts up/down
    n = "Thunderstorm"
    shell(n, c(92, 52, 152))
    DC, DC2, YL, YL2 = c(58, 40, 96), c(84, 64, 128), c(255, 222, 50), c(255, 245, 150)
    for i in range(11):  # storm-cloud collar
        a = ang(i / 11 * 360)
        r = surf(3.4) + 0.2
        d = 2.0 + (i % 3) * 0.35
        box(n, (math.cos(a) * r, 3.3 + (i % 2) * 0.4, math.sin(a) * r), (d, d, d), (DC, DC2, c(120, 104, 168))[i % 3], True, shape="Ball")
    nn = 0
    for k in range(3):  # bolts striking up and down
        A0 = k * 120 + 10
        up = [(A0, 4.3), (A0 + 14, 5.4), (A0 + 2, 5.8), (A0 + 18, 7.2)]
        dn = [(A0 + 30, 2.6), (A0 + 18, 1.9), (A0 + 34, 1.4), (A0 + 22, 0.4)]
        for b in (up, dn):
            path(n, b, 0.9, 0.42, YL, out=0.02, taper=0.5)
        seg(n, up[0][0], up[0][1], up[1][0], up[1][1], 0.3, 0.3, YL2, out=0.22, mat="Neon")
        seg(n, up[2][0], up[2][1], up[3][0], up[3][1], 0.3, 0.3, YL2, out=0.2, mat="Neon")
        seg(n, dn[0][0], dn[0][1], dn[1][0], dn[1][1], 0.3, 0.3, YL2, out=0.22, mat="Neon")
    for i in range(4):  # crown of jagged bolts
        a = math.radians(i * 90 + 45)
        o = (math.cos(a), 0, math.sin(a))
        b = (o[0] * 1.2, 7.4, o[2] * 1.2)
        p1 = add(add(b, o, 0.6), (0, 1.3, 0))
        p2 = add(add(p1, o, -0.3), (0, 0.4, 0))
        p3 = add(add(p2, o, 0.8), (0, 1.4, 0))
        curve(n, [b, p1, p2, p3], 0.75, [YL], taper=0.55)
        box(n, p3, (0.45, 0.45, 0.45), YL2, True, shape="Ball", mat="Neon")
    box(n, (0, 8.05, 0), (1.6, 0.9, 1.6), DC, True, shape="Ellipsoid")

    # ===================================================== SECRET: black egg, antique-gold cage ribs, crown, red gems
    n = "Secret"
    shell(n, c(22, 22, 28))
    GD, GD2, RD, RD2 = c(206, 160, 66), c(150, 112, 44), c(200, 24, 50), c(255, 60, 80)
    for i in range(6):  # gold cage ribs
        A = i * 60 + 30
        pts = [(A, y) for y in (0.35, 1.1, 2.0, 3.0, 4.0, 5.0, 6.0, 6.9, 7.45)]
        path(n, pts, 0.42, 0.4, GD, out=0.05)
        for y in (2.0, 6.0):
            patch(n, A, y, 0.6, 0.6, 0.4, GD2, spin=45, out=0.15, shape="Block")
    belt(n, 4.0, 0.7, GD, out=0.1)
    belt(n, 4.0, 0.35, GD2, out=0.22)
    for i in range(6):  # red gems between the ribs
        A = i * 60
        patch(n, A, 4.0, 0.95, 0.95, 0.45, RD, spin=45, out=0.4, shape="Block")
        patch(n, A, 4.0, 0.5, 0.5, 0.3, RD2, spin=45, out=0.6, shape="Block", mat="Neon")
    for A, y in ((0, 5.8), (0, 2.2), (180, 5.8), (180, 2.2)):  # dark gems up/down
        patch(n, A, y, 0.75, 0.75, 0.4, c(70, 20, 34), spin=45, out=0.2, shape="Block")
    cyl(n, (0, 7.2, 0), (0, 7.95, 0), 3.0, GD)  # crown
    cyl(n, (0, 7.15, 0), (0, 7.4, 0), 3.3, GD2)
    for i in range(6):
        a = math.radians(i * 60 + 30)
        b = (math.cos(a) * 1.2, 7.8, math.sin(a) * 1.2)
        shard(n, b, (math.cos(a) * 0.3, 1, math.sin(a) * 0.3), 1.0 + (i % 2) * 0.6, 0.7, GD, GD2 if i % 2 else GD, spin=i * 60)
    r3, r6, r2 = 1 / math.sqrt(3), 1 / math.sqrt(6), 1 / math.sqrt(2)
    e1, e2, e3 = (r3 * 0 + math.sqrt(2 / 3), r3, 0), (-r6, r3, r2), (-r6, r3, -r2)
    put(n, (0, 8.75, 0), e2, e3, (1.45, 1.45, 1.45), RD2, "Block", mat="Neon")

    # ===================================================== THE BEST EGGS: 10000x cooler (owner) - EACH ITS OWN
    # signature piece, ALL ATTACHED to the egg (owner: "different different", "shouldn't be stuff floating on the side")
    def wrap(n, phase, amp, col, w=0.5, th=0.4, out=0.08, mat="SmoothPlastic", steps=24):
        """a band wrapping right round the shell on a tilted great-circle (attached all the way)"""
        pts = [(k / steps * 360, CY + amp * math.sin(math.radians(k / steps * 360 + phase))) for k in range(steps + 1)]
        path(n, pts, w, th, col, out=out, mat=mat)

    # CANDY: three lollipops stuck INTO the shell + a candy-cane handle arching over the top
    n = "Candy"
    for k, (A, y, col) in enumerate(((40, 5.6, c(255, 90, 170)), (-65, 3.4, c(120, 220, 255)), (170, 4.8, c(255, 220, 80)))):
        nrm = normal(A, y)
        base = pt(A, y, -0.2)
        tip = add(base, nrm, 1.7)
        cyl(n, base, tip, 0.24, WH)  # the stick, pushed into the shell
        up = sub((0, 1, 0), tuple(v * nrm[1] for v in nrm))
        side = cross(nrm, unit(up))
        put(n, add(tip, nrm, 0.1), unit(up), side, (0.35, 1.7, 1.7), col, "Cylinder")
        put(n, add(tip, nrm, 0.28), unit(up), side, (0.2, 0.8, 0.8), WH, "Cylinder",
            mat="Neon" if k == 0 else "SmoothPlastic")
    r = surf(6.6)
    arch = [(r * math.cos(math.radians(t)), 6.6 + 3.0 * math.sin(math.radians(t)), 0) for t in range(0, 181, 12)]
    for k in range(len(arch) - 1):  # its ends sit ON the shell
        rod(n, arch[k], arch[k + 1], 0.5, c(230, 40, 60) if k % 2 else WH, ext=0.25)

    # CRYSTAL: big crystal clusters growing OUT of the shell
    n = "Crystal"
    for k, (A, y, L) in enumerate(((30, 6.2, 3.4), (-40, 5.0, 2.8), (110, 3.6, 3.0), (200, 5.6, 3.6), (260, 2.6, 2.4),
                                   (-120, 6.8, 2.6))):
        nrm = normal(A, y)
        d = unit(add(nrm, (0, 0.45, 0)))
        shard(n, pt(A, y, -0.3), d, L, 1.1, c(200, 190, 255) if k % 2 else c(160, 230, 255), c(150, 240, 255),
              spin=k * 30, mat="Neon" if k % 3 == 0 else "SmoothPlastic")

    # WASTELAND: a toxic pipe out of the top, bent over with a glowing drip + a hazard tank strapped to its side
    n = "Wasteland"
    pipe = [(0.3, 7.6, 0.2), (0.6, 9.0, 0.2), (1.9, 9.6, 0.2), (3.0, 9.0, 0.2), (3.3, 7.8, 0.2)]
    for k in range(len(pipe) - 1):
        rod(n, pipe[k], pipe[k + 1], 0.75, c(90, 96, 80), ext=0.35)
    box(n, (3.3, 7.3, 0.2), (0.6, 0.9, 0.6), c(150, 255, 60), True, shape="Ellipsoid", mat="Neon")
    tA, tY = -70, 3.6
    tc = pt(tA, tY, 0.85)  # the tank lies against the shell
    nrm = normal(tA, tY)
    put(n, tc, (0, 1, 0), unit(cross(nrm, (0, 1, 0))), (1.4, 3.0, 1.4), c(200, 170, 40), "Block")
    for y in (2.7, 4.5):  # straps round the tank onto the shell
        patch(n, tA, y, 2.4, 0.35, 0.3, c(40, 40, 40), out=0.95, shape="Block")
    patch(n, tA, tY, 0.9, 0.9, 0.3, c(150, 255, 60), spin=45, out=1.6, shape="Block", mat="Neon")

    # SHADOW: shadow claws gripping it from below + an eclipse halo mounted on its back
    n = "Shadow"
    for k in range(5):
        A = k * 72 + 20
        claw = [(A, 0.3), (A + 4, 1.4), (A + 9, 2.7), (A + 13, 3.8)]
        path(n, claw, 0.8, 0.55, c(30, 20, 46), out=0.32, taper=0.55)
        tipA, tipY = A + 15, 4.3
        shard(n, pt(tipA, tipY, 0.2), unit(add(normal(tipA, tipY), (0, 0.8, 0))), 1.0, 0.45, c(60, 30, 90), c(190, 80, 255),
              mat="Neon" if k % 2 == 0 else "SmoothPlastic")
    hc, HR = (0, 6.0, surf(6.0) + 0.1), 2.7  # the halo's centre sits on the egg's back
    for i in range(20):
        a0, a1 = i / 20 * math.tau, (i + 1) / 20 * math.tau
        p0 = (HR * math.cos(a0), hc[1] + HR * math.sin(a0), hc[2])
        p1 = (HR * math.cos(a1), hc[1] + HR * math.sin(a1), hc[2])
        d = sub(p1, p0)
        put(n, add(p0, d, 0.5), d, (0, 0, 1), (0.6, math.sqrt(dot(d, d)) * 1.08, 0.45),
            c(255, 200, 80) if i % 5 == 0 else c(26, 18, 40), "Block", mat="Neon" if i % 5 == 0 else "SmoothPlastic")

    # THUNDERSTORM: a storm cloud SITTING on top + glowing lightning running down the shell
    n = "Thunderstorm"
    for k, (x, y, z, rr) in enumerate(((0, 8.3, 0, 1.9), (-1.5, 7.8, 0.4, 1.3), (1.5, 7.9, -0.3, 1.4), (0.4, 8.0, 1.3, 1.2),
                                       (-0.6, 8.0, -1.3, 1.2))):
        box(n, (x, y, z), (rr * 2, rr * 1.4, rr * 2), c(110, 115, 150), True, shape="Ellipsoid")
    for A0 in (-25, 155):
        bolt = [(A0, 7.0), (A0 + 12, 5.8), (A0 - 6, 5.0), (A0 + 10, 3.6), (A0 - 4, 2.4)]
        path(n, bolt, 0.4, 0.3, c(255, 240, 110), out=0.18, mat="Neon")

    # SECRET: two gold bands wrapping it diagonally, gems where they cross
    n = "Secret"
    wrap(n, 0, 2.6, c(206, 160, 66), w=0.55)
    wrap(n, 180, 2.6, c(150, 112, 44), w=0.45, out=0.14)
    for A in (0, 180):
        patch(n, A, CY, 0.9, 0.9, 0.4, c(255, 60, 80), spin=45, out=0.45, shape="Block", mat="Neon")
