"""Shared helpers for the v8 guardians + disasters: custom FACE parts and NEON parts as plain data
(the apply scripts build them in Studio). Face element positions are relative to the face anchor
(x right as you look at it, y up, out = towards the player); neon elements are in kit space.
"""


def F(shape, size, pos, col, tilt=0.0, tr=0.0, pop=False, light=None):
    return {"shape": shape, "size": list(size), "pos": list(pos), "col": list(col), "tilt": tilt, "tr": tr,
            "pop": pop, "light": light}


def N(shape, pos, size, col, rz=0.0, tr=0.0, light=None):
    return {"shape": shape, "pos": list(pos), "size": list(size), "col": list(col), "rz": rz, "tr": tr, "light": light}


def c(r, g, b):
    return [r / 255, g / 255, b / 255]


INK = c(16, 10, 20)
WHITE = c(250, 250, 250)


# ---------------------------------------------------------------- eye kits (sep = half distance between eyes)
def closed_eyes(sep, y, w, col, droop=12.0, arc=True):
    out = []
    for sd in (-1, 1):
        if arc:  # a little upside-down U: two bars meeting in the middle
            out.append(F("Block", (w * 0.55, w * 0.13, 0.1), (sd * sep - w * 0.22, y, 0.05), col, tilt=-22))
            out.append(F("Block", (w * 0.55, w * 0.13, 0.1), (sd * sep + w * 0.22, y, 0.05), col, tilt=22))
        else:
            out.append(F("Block", (w, w * 0.14, 0.1), (sd * sep, y, 0.05), col, tilt=-sd * droop))
    return out


def round_eyes(sep, y, d, white, ring, pupil, shine=True, pupil_shape="Disc", slit=False):
    out = []
    for sd in (-1, 1):
        out.append(F("Disc", (d * 1.18, d * 1.18, 0.1), (sd * sep, y, 0.04), ring, pop=True))
        out.append(F("Disc", (d, d, 0.12), (sd * sep, y, 0.08), white, pop=True))
        if slit:
            out.append(F("Block", (d * 0.16, d * 0.8, 0.14), (sd * sep, y, 0.14), pupil, pop=True))
        else:
            out.append(F(pupil_shape, (d * 0.4, d * 0.4, 0.14), (sd * sep, y, 0.14), pupil, pop=True))
        if shine:
            out.append(F("Block", (d * 0.16, d * 0.16, 0.16), (sd * sep + d * 0.18, y + d * 0.18, 0.18), WHITE, pop=True))
    return out


def angry_eyes(sep, y, w, h, col, core, tilt=18.0, light=None, slit=None):
    out = []
    for sd in (-1, 1):
        out.append(F("Block", (w, h, 0.1), (sd * sep, y, 0.05), col, tilt=sd * tilt, light=light))
        if slit:
            out.append(F("Block", (h * 0.3, h * 0.95, 0.14), (sd * sep, y, 0.12), slit, tilt=sd * tilt * 0.3))
        else:
            out.append(F("Block", (w * 0.5, h * 0.38, 0.12), (sd * (sep - w * 0.05), y - h * 0.02, 0.1), core, tilt=sd * tilt))
    return out


def brows(sep, y, w, col, tilt, thick=0.18):
    return [F("Block", (w, w * thick * 2.2, 0.12), (sd * sep, y, 0.12), col, tilt=sd * tilt) for sd in (-1, 1)]


def mouth_bar(y, w, h, col, tilt=0.0):
    return [F("Block", (w, h, 0.08), (0, y, 0.04), col, tilt=tilt)]


def mouth_o(y, d, col):
    return [F("Disc", (d, d * 1.15, 0.08), (0, y, 0.04), col)]


def teeth(y, w, n, col, h=0.3, down=True):
    out = []
    for i in range(n):
        x = -w / 2 + (i + 0.5) * w / n
        out.append(F("Block", (w / n * 0.62, h, 0.1), (x, y - (h / 2 if down else -h / 2), 0.08), col))
    return out


def zigzag(y, w, n, col, h=0.25, thick=0.12):
    out = []
    for i in range(n):
        x = -w / 2 + (i + 0.5) * w / n
        out.append(F("Block", (w / n * 1.15, thick, 0.08), (x, y, 0.06), col, tilt=35 if i % 2 else -35))
    return out
