"""python split_obj.py <dir with pet.obj> [cell=64] [near=160] [min=300] [xz|xy]
GOLEM-STYLE DETAIL FOR BIG SCENES (owner: "u didn't bake it with the new method" - the Shadow arena's studs blurred
away): the golem looks crisp because it's 21 SMALL parts, each with its own full texture. A whole arena in one piece
spreads one texture over thousands of square studs. This cuts every STUDDED part's triangles that lie NEAR the fight
(within `near` studs of the centre, flat distance) into `cell`-stud grid chunks - <Part>C<i>x<j> - so each chunk gets
its own texture at sa_bake; far-off scenery stays in its original part, and so do the Glow parts (flat Neon colour, no
studs to blur). A chunk under `min` triangles goes back into its part (every chunk costs a texture).
Rewrites pet.obj in place (the original is kept as pet_whole.obj and always re-read, so it can be re-run)."""
import os
import shutil
import sys

d = sys.argv[1]
CELL = float(sys.argv[2]) if len(sys.argv) > 2 else 64.0
NEAR = float(sys.argv[3]) if len(sys.argv) > 3 else 160.0
MIN = int(sys.argv[4]) if len(sys.argv) > 4 else 300
# (xz = a floor-shaped scene, cut on a ground grid; xy = an upright one - a GATE - cut on a grid across its face)
MODE = sys.argv[5] if len(sys.argv) > 5 else "xz"
# (sa_bake bevels every studded edge - ~7-9x the triangles - and Roblox imports at most ~20k per mesh: a studded piece
# over MAXT is cut again, in halves along its longest side, until every piece is under it; glow pieces aren't bevelled)
MAXT = int(sys.argv[6]) if len(sys.argv) > 6 else 2200
src = os.path.join(d, "pet.obj")
whole = os.path.join(d, "pet_whole.obj")
if not os.path.exists(whole):
    shutil.copy(src, whole)

# (a gate's door is a few HUGE flat triangles - cutting by position can't split them: with SPLIT_SUB=<studs>, every
# studded triangle with an edge longer than that is cut in half along it, again and again, first - so big flat faces
# fall into many small chunks too, each with its own texture. Flat cuts don't get bevelled: sa_bake bevels by angle)
SUB = float(os.environ.get("SPLIT_SUB", "0"))


def subdivide(tri):
    if SUB <= 0:
        return [tri]
    P = [[float(x) for x in v] for v in tri]
    L = [sum((P[(i + 1) % 3][k] - P[i][k]) ** 2 for k in range(3)) ** 0.5 for i in range(3)]
    i = L.index(max(L))
    if L[i] <= SUB:
        return [tri]
    a, b, c = P[i], P[(i + 1) % 3], P[(i + 2) % 3]
    m = [(a[k] + b[k]) / 2 for k in range(3)]
    f = lambda v: ["%.4f" % x for x in v]
    return subdivide([f(a), f(m), f(c)]) + subdivide([f(m), f(b), f(c)])


header, verts = [], []
parts, order = {}, []
cur, mat = None, None
for line in open(whole, encoding="utf-8"):
    if line.startswith("v "):
        verts.append(line[2:].split()[:3])
    elif line.startswith("o "):
        cur = line[2:].strip()
    elif line.startswith("usemtl "):
        mat = line[7:].strip()
    elif line.startswith("f "):
        idx = [int(t.split("/")[0]) for t in line.split()[1:4]]
        tri0 = [verts[i - 1] for i in idx]
        for tri in (subdivide(tri0) if not cur.startswith("Glow") else [tri0]):
            cx = sum(float(v[0]) for v in tri) / 3
            cz = sum(float(v[2 if MODE == "xz" else 1]) for v in tri) / 3
            name = cur
            if not cur.startswith("Glow") and (cx * cx + cz * cz) ** 0.5 < NEAR:
                name = "%sC%dx%d" % (cur, int((cx + NEAR) // CELL), int((cz + NEAR) // CELL))
            if name not in parts:
                parts[name] = {"base": cur, "tris": []}
                order.append(name)
            parts[name]["tris"].append((mat, tri))
    elif line.startswith("mtllib"):
        header.append(line)

for name in list(order):
    p = parts[name]
    if name != p["base"] and len(p["tris"]) < MIN:
        base = p["base"]
        if base not in parts:
            parts[base] = {"base": base, "tris": []}
            order.append(base)
        parts[base]["tris"].extend(p["tris"])
        del parts[name]
        order.remove(name)

def centroid(tri):
    return [sum(float(v[k]) for v in tri) / 3 for k in range(3)]


AMAX = float(os.environ.get("SPLIT_AMAX", "1e12"))  # (max surface per studded chunk near the fight - off by default: big props get the tiled stud overlay instead, BossClient)
FAR = float(os.environ.get("SPLIT_FAR", "300"))  # (past this, only the triangle cap applies: far scenery)


def area(tri):
    a = [float(x) for x in tri[0]]
    b = [float(x) for x in tri[1]]
    c = [float(x) for x in tri[2]]
    u = [b[k] - a[k] for k in range(3)]
    v = [c[k] - a[k] for k in range(3)]
    cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    return 0.5 * (cr[0] ** 2 + cr[1] ** 2 + cr[2] ** 2) ** 0.5


def tooBig(tris, limit):
    if len(tris) > limit:
        return True
    if len(tris) < 96:  # (a handful of big triangles - a sea, a sky disc - can't get any denser by cutting)
        return False
    near = False
    for _, t in tris[:64]:
        c = centroid(t)
        if (c[0] ** 2 + c[2] ** 2) ** 0.5 < FAR:
            near = True
            break
    # (golem-like texel density: a chunk near the fight covers at most AMAX square studs of surface)
    return near and sum(area(t) for _, t in tris) > AMAX


def kd(name, tris, limit):
    if not tooBig(tris, limit):
        return [(name, tris)]
    cs = [centroid(t[1]) for t in tris]
    ext = [max(c[k] for c in cs) - min(c[k] for c in cs) for k in range(3)]
    ax = ext.index(max(ext))
    srt = sorted(zip(cs, tris), key=lambda ct: ct[0][ax])
    half = len(srt) // 2
    return kd(name + "a", [t for _, t in srt[:half]], limit) + kd(name + "b", [t for _, t in srt[half:]], limit)


for name in list(order):
    p = parts.get(name)
    if not p or name.startswith("Glow") or not tooBig(p["tris"], MAXT):
        continue
    pieces = kd(name, p["tris"], MAXT)
    i = order.index(name)
    order[i:i + 1] = [nm for nm, _ in pieces]
    del parts[name]
    for nm, tr in pieces:
        parts[nm] = {"base": p["base"], "tris": tr}

out = open(src, "w", encoding="utf-8", newline="\n")
out.writelines(header)
n = 0
for name in order:
    if not parts[name]["tris"]:
        continue
    out.write("o %s\n" % name)
    last = None
    for m, tri in parts[name]["tris"]:
        if m != last:
            out.write("usemtl %s\n" % m)
            last = m
        for v in tri:
            out.write("v %s %s %s\n" % tuple(v))
        out.write("f %d %d %d\n" % (n + 1, n + 2, n + 3))
        n += 3
out.close()
print("parts", len([o for o in order if parts[o]["tris"]]), " tris", n // 3)
