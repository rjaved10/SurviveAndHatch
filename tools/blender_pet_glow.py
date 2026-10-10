"""Glowing details for a pet (they become Neon MeshParts in Roblox, on top of the Body mesh).
blender -b -P tools/blender_pet_glow.py -- <Pet_X.fbx (Pets_v5/out)> <out_dir> <Theme>
Theme = Lightning | Lava | Frost | Sand | Cosmic | None   (the pet's stage disaster)
Writes <out_dir>/<Pet_X>_glow.fbx with up to two objects, both in the Body's own space:
  Glow     = the disaster pattern drawn ON the body as raised ribbons (lightning bolts, lava cracks,
             frost crystals, sand-wind swirls, void spirals + star constellations); not for Theme None
  StudGlow = copies of ~45% of the body's studs, a touch bigger (lit up only on mutated pets)
Each gets 8 tiny specks at the Body's bounding-box corners, so its bounds EQUAL the Body's: in Roblox
it then simply takes the Body's Size and CFrame. Lines never cross the eyes (dark / white texels).
Also writes <out_dir>/<Pet_X>_glow.png (preview, glow lit up).
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

a = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT, THEME = os.path.abspath(a[0]), os.path.abspath(a[1]), a[2]
os.makedirs(OUT, exist_ok=True)
NAME = os.path.splitext(os.path.basename(SRC))[0]
rng = random.Random(hash(NAME) & 0xFFFF)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=SRC)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
body = next((o for o in objs if o.name == "Body"), None) or max(objs, key=lambda o: len(o.data.vertices))

bm = bmesh.new()
bm.from_mesh(body.data)
bm.faces.ensure_lookup_table()
lo = Vector((min(v.co[i] for v in bm.verts) for i in range(3)))
hi = Vector((max(v.co[i] for v in bm.verts) for i in range(3)))
ext = hi - lo
S = (ext.x * ext.y * ext.z) ** (1 / 3)  # size of the pet (patterns scale with it)


def find_studs():
    """the studs are separate little islands of faces in the body mesh"""
    seen, out = set(), []
    for f in bm.faces:
        if f.index in seen:
            continue
        stack, isl = [f], []
        seen.add(f.index)
        while stack:
            g = stack.pop()
            isl.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen:
                        seen.add(h.index)
                        stack.append(h)
        vs = {v for g in isl for v in g.verts}
        bl = Vector((min(v.co[i] for v in vs) for i in range(3)))
        bh = Vector((max(v.co[i] for v in vs) for i in range(3)))
        if len(isl) < 200 and max(bh - bl) < 0.2 * S:
            out.append((isl, (bl + bh) / 2))
    return out


STUDS = find_studs()
# the lines follow the smooth body UNDER the studs (walking over studs snags them)
base = bm.copy()
base.faces.ensure_lookup_table()
bmesh.ops.delete(base, geom=[base.faces[f.index] for isl, _ in STUDS for f in isl], context="FACES")
base.faces.ensure_lookup_table()
uvl = base.loops.layers.uv.active
bvh = BVHTree.FromBMesh(base)

# ---------------------------------------------------------------- colour under a point (eye check)
_imgs = {}


def texel(fi, p):
    f = base.faces[fi]
    mat = body.material_slots[f.material_index].material if body.material_slots else None
    img = mat and mat.use_nodes and next((n.image for n in mat.node_tree.nodes if n.type == "TEX_IMAGE" and n.image), None)
    if not img or not uvl:
        return None
    if img.name not in _imgs:
        _imgs[img.name] = (img.size[0], img.size[1], list(img.pixels[:]))
    w, h, px = _imgs[img.name]
    l0, l1, l2 = f.loops[0], f.loops[1], f.loops[2]
    uv = barycentric_transform(p, l0.vert.co, l1.vert.co, l2.vert.co,
                               l0[uvl].uv.to_3d(), l1[uvl].uv.to_3d(), l2[uvl].uv.to_3d())
    x, y = int((uv.x % 1) * (w - 1)), int((uv.y % 1) * (h - 1))
    i = (y * w + x) * 4
    return px[i], px[i + 1], px[i + 2]


def is_eye(fi, p):
    c = texel(fi, p)
    if not c:
        return False
    lum = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
    return lum < DARK or (min(c) > 0.93 and MED < 0.8)


def _median_lum():
    ls = []
    for f in list(base.faces)[:: max(1, len(base.faces) // 400)]:
        c = texel(f.index, f.calc_center_median())
        if c:
            ls.append(0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2])
    ls.sort()
    return ls[len(ls) // 2] if ls else 0.5


# "dark" is relative to the pet's own colours (a black void dragon is not all eyes)
DARK, MED = 0.2, 0.5
MED = _median_lum()
DARK = min(0.2, MED * 0.45)


THICK = 0.09 * min(ext)  # lines stay on the chunky body (not horns, spikes, tail tips, ears)


def thin(p, n, k=1.0):
    hit = bvh.ray_cast(p - n * 0.002 * S, -n)
    return hit[0] is None or hit[3] < THICK * k


def snap(p):
    loc, n, fi, _ = bvh.find_nearest(p)
    return loc, n, fi


def tangent(d, n):
    d = d - n * d.dot(n)
    return d.normalized() if d.length > 1e-6 else None






# ---------------------------------------------------------------- surface walks -> raised ribbons
gb = bmesh.new()  # Glow


def ribbon(pts, w, taper=1.0):
    """a raised strip along pts (sits on the surface, lifted a little so it never z-fights)"""
    if len(pts) < 2:
        return
    lift = 0.03 * S  # stands above the studs
    rows = []
    for i, (p, n) in enumerate(pts):
        a_, b_ = pts[max(i - 1, 0)][0], pts[min(i + 1, len(pts) - 1)][0]
        t = (b_ - a_).normalized()
        side = n.cross(t).normalized() * (w * (1 - (1 - taper) * i / (len(pts) - 1)) / 2)
        top, bot = p + n * lift, p - n * lift
        rows.append([gb.verts.new(top - side), gb.verts.new(top + side), gb.verts.new(bot + side), gb.verts.new(bot - side)])
    for r0, r1 in zip(rows, rows[1:]):
        for k in range(4):
            try:
                gb.faces.new((r0[k], r0[(k + 1) % 4], r1[(k + 1) % 4], r1[k]))
            except ValueError:
                pass
    for r in (rows[0], rows[-1][::-1]):
        try:
            gb.faces.new(r)
        except ValueError:
            pass


def blob(p, n, size):
    """a small raised diamond (stars, crystal centres)"""
    tmp = bmesh.new()
    bmesh.ops.create_icosphere(tmp, subdivisions=1, radius=size / 2)
    m = Matrix.Translation(p + n * size * 0.15) @ n.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, 0.55, 1))
    bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
    me = bpy.data.meshes.new("t")
    tmp.to_mesh(me)
    tmp.free()
    gb.from_mesh(me)
    bpy.data.meshes.remove(me)


# ---------------------------------------------------------------- 2D designs projected onto the body
# Each design is drawn flat (world units) for a VIEW: "L"/"R" = the two flanks (seen along X),
# "T" = the back (seen from above). Every point is shot onto the body like a sticker.
LONG = ext.y > ext.z * 1.35  # long pets (dragons, wolves): designs stay on the torso, off head and tail
U0, U1 = (0.27, 0.73) if LONG else (0.12, 0.88)
W = (U1 - U0) * ext.y  # the flank box: W (along the body) x H (height)
ZB, H = lo.z, ext.z
M = min(W, H)


def proj(view, a, b):
    """flat point (a along the body, b up/sideways) -> (point, normal) on the body, or None"""
    y = lo.y + U0 * ext.y + a
    if view == "T":
        o, d = Vector((lo.x + b, y, hi.z + ext.z)), Vector((0, 0, -1))
    else:
        sx = 1 if view == "R" else -1
        o, d = Vector((lo.x + ext.x * 0.5 + sx * ext.x * 1.5, y, ZB + b)), Vector((-sx, 0, 0))
    loc, n, fi, _ = bvh.ray_cast(o, d)
    if loc is None or n.dot(-d) < 0.2 or is_eye(fi, loc) or thin(loc, n, 0.5):
        return None
    return loc, n


def _fit_flank():
    """shrink the flank box to the band where the body is really there (torso, not horns or belly air)"""
    global ZB, H, M
    zs = []
    for i in range(12):
        for j in range(40):
            if proj("R", W * (i + 0.5) / 12, ext.z * (j + 0.5) / 40):
                zs.append(ext.z * (j + 0.5) / 40)
    if len(zs) > 20:
        zs.sort()
        z0, z1 = zs[int(len(zs) * 0.08)], zs[int(len(zs) * 0.92)]
        ZB, H = lo.z + z0, max(z1 - z0, ext.z * 0.2)
        M = min(W, H)


_fit_flank()


def draw(view, poly, w, taper=1.0):
    """a flat polyline -> raised ribbons on the body (split wherever it leaves the body)"""
    dense = []
    step = 0.012 * max(W, H)
    for (a0, b0), (a1, b1) in zip(poly, poly[1:]):
        k = max(1, int(math.hypot(a1 - a0, b1 - b0) / step))
        dense += [(a0 + (a1 - a0) * i / k, b0 + (b1 - b0) * i / k) for i in range(k)]
    dense.append(poly[-1])
    seg = []
    for a_, b_ in dense:
        r = proj(view, a_, b_)
        if r and seg and (r[0] - seg[-1][0]).length > 0.1 * S:
            if len(seg) > 1:
                ribbon(seg, w, taper)
            seg = []
        if r is None:
            if len(seg) > 1:
                ribbon(seg, w, taper)
            seg = []
            continue
        seg.append(r)
    if len(seg) > 1:
        ribbon(seg, w, taper)


def dot(view, a, b, size):
    r = proj(view, a, b)
    if r:
        blob(r[0], r[1], size)


def bolt(a0, b0, a1, b1, n, amp):
    out = []
    da, db = a1 - a0, b1 - b0
    L = math.hypot(da, db)
    pa, pb = -db / L, da / L
    for i in range(n + 1):
        t = i / n
        o = 0 if i in (0, n) else amp * (1 if i % 2 else -1) * (1 - 0.3 * t)
        out.append((a0 + da * t + pa * o, b0 + db * t + pb * o))
    return out


def crack(a, b, ang, steps, ln):
    out, branches = [(a, b)], []
    for i in range(steps):
        ang += rng.uniform(-0.6, 0.6)
        a, b = a + math.cos(ang) * ln, b + math.sin(ang) * ln
        out.append((a, b))
        if i in (2, 4) and rng.random() < 0.6:
            branches.append((a, b, ang + rng.choice((-1, 1)) * rng.uniform(0.6, 1.0)))
    return out, branches


def snowflake(view, ca, cb, r, w):
    base_ang = rng.uniform(0, math.pi / 3)
    for k in range(6):
        t = base_ang + k * math.pi / 3
        tip = (ca + math.cos(t) * r, cb + math.sin(t) * r)
        draw(view, [(ca, cb), tip], w, 0.6)
        ma, mb = ca + math.cos(t) * r * 0.55, cb + math.sin(t) * r * 0.55
        for sg in (-1, 1):
            t2 = t + sg * math.radians(45)
            draw(view, [(ma, mb), (ma + math.cos(t2) * r * 0.35, mb + math.sin(t2) * r * 0.35)], w * 0.8, 0.6)
    dot(view, ca, cb, w * 2.2)


def spiral(ca, cb, r, turns, sgn=1, phase=0.0):
    pts = []
    n = int(40 * turns)
    for i in range(n + 1):
        t = i / n
        ang = phase + sgn * t * turns * math.tau
        pts.append((ca + math.cos(ang) * r * t, cb + math.sin(ang) * r * t))
    return pts


def build_pattern():
    wl = 0.055 * S  # main line width
    for view in ("L", "R"):
        if THEME == "Lightning":
            # one big bolt slashing down the flank + a fork, like a lightning mark
            main = bolt(W * 0.12, H * 0.88, W * 0.88, H * 0.18, 5, M * 0.13)
            draw(view, main, wl * 1.3, 0.4)
            fa, fb = main[2]
            draw(view, bolt(fa, fb, fa + W * 0.22, fb - H * 0.32, 3, M * 0.06), wl * 0.7, 0.3)
        elif THEME == "Lava":
            for k in range(3):
                line, br = crack(W * (0.2 + 0.3 * k), H * 0.85, -math.pi / 2 + rng.uniform(-0.5, 0.5), 8, M * 0.09)
                draw(view, line, wl, 0.3)
                for a_, b_, ang in br:
                    draw(view, crack(a_, b_, ang, 4, M * 0.07)[0], wl * 0.6, 0.3)
        elif THEME == "Frost":
            snowflake(view, W * 0.5, H * 0.55, M * 0.3, wl * 0.6)
            snowflake(view, W * 0.15, H * 0.8, M * 0.13, wl * 0.45)
            snowflake(view, W * 0.85, H * 0.35, M * 0.13, wl * 0.45)
        elif THEME == "Sand":
            draw(view, spiral(W * 0.32, H * 0.55, M * 0.32, 2.2, -1), wl * 0.8, 0.35)
            for hb in (0.3, 0.78):  # wind lines blowing past, curling at the end
                line = [(W * (0.42 + 0.5 * t), H * hb + math.sin(t * 9) * H * 0.04) for t in [i / 24 for i in range(25)]]
                tail = spiral(line[-1][0] - M * 0.08, line[-1][1], M * 0.08, 0.8, 1, 0)
                draw(view, line + tail[::-1], wl * 0.6, 0.5)
        elif THEME == "Cosmic":
            for arm in range(2):  # a two-armed galaxy (the black hole)
                draw(view, spiral(W * 0.45, H * 0.55, M * 0.34, 1.3, 1, arm * math.pi), wl * 0.75, 0.2)
            dot(view, W * 0.45, H * 0.55, wl * 2.4)
            stars = [(W * rng.uniform(0.05, 0.95), H * rng.uniform(0.15, 0.9)) for _ in range(9)]
            for a_, b_ in stars:
                dot(view, a_, b_, rng.uniform(0.6, 1.1) * wl)
            draw(view, stars[:4], wl * 0.3)  # a constellation
    # along the back (seen from above)
    X = ext.x
    if THEME == "Lightning":
        draw("T", bolt(W * 0.05, X * 0.5, W * 0.95, X * 0.5, 6, X * 0.12), wl, 0.5)
    elif THEME == "Lava":
        draw("T", crack(W * 0.05, X * 0.5, 0, 10, W * 0.09)[0], wl * 0.9, 0.4)
    elif THEME == "Frost":
        snowflake("T", W * 0.5, X * 0.5, min(W, X) * 0.28, wl * 0.55)
    elif THEME == "Sand":
        draw("T", [(W * t, X * 0.5 + math.sin(t * 10) * X * 0.12) for t in [i / 30 for i in range(31)]], wl * 0.6)
    elif THEME == "Cosmic":
        for k in range(6):
            dot("T", W * (0.1 + 0.16 * k), X * (0.5 + rng.uniform(-0.15, 0.15)), rng.uniform(0.6, 1.0) * wl)


# ---------------------------------------------------------------- stud copies (mutation glow)
def stud_glow():
    sg = bmesh.new()
    studs = list(STUDS)
    rng.shuffle(studs)
    for isl, c in studs[: max(1, int(len(studs) * 0.45))]:
        vmap = {}
        for f in isl:
            for v in f.verts:
                if v not in vmap:
                    vmap[v] = sg.verts.new(c + (v.co - c) * 1.12)
            try:
                sg.faces.new([vmap[v] for v in f.verts])
            except ValueError:
                pass
    return sg, len(studs)


def pad(b):
    """8 tiny specks at the Body's bbox corners: the glow mesh's bounds = the Body's bounds"""
    e = 0.0006 * S
    for x in (lo.x + e, hi.x - e):
        for y in (lo.y + e, hi.y - e):
            for z in (lo.z + e, hi.z - e):
                tmp = bmesh.new()
                bmesh.ops.create_cube(tmp, size=e * 2)
                bmesh.ops.translate(tmp, verts=tmp.verts, vec=Vector((x, y, z)))
                me = bpy.data.meshes.new("t")
                tmp.to_mesh(me)
                tmp.free()
                b.from_mesh(me)
                bpy.data.meshes.remove(me)


def make_obj(b, name, color):
    pad(b)
    me = bpy.data.meshes.new(name)
    b.to_mesh(me)
    b.free()
    for p in me.polygons:
        p.use_smooth = False
    o = bpy.data.objects.new(name, me)
    o.matrix_world = body.matrix_world.copy()
    bpy.context.scene.collection.objects.link(o)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = (*color, 1)
    em.inputs[1].default_value = 1.5
    nt.links.new(em.outputs[0], next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL").inputs[0])
    me.materials.append(mat)
    return o


made = []
if THEME != "None":
    build_pattern()
    nglow = len(gb.faces)
    COL = {"Lightning": (1, 0.9, 0.15), "Lava": (1, 0.35, 0.02), "Frost": (0.45, 0.9, 1),
           "Sand": (1, 0.7, 0.25), "Cosmic": (0.75, 0.35, 1)}
    made.append(make_obj(gb, "Glow", COL.get(THEME, (1, 1, 1))))
else:
    nglow = 0
    gb.free()
sgb, nstuds = stud_glow()
made.append(make_obj(sgb, "StudGlow", (1.0, 0.75, 0.1)))

bpy.ops.object.select_all(action="DESELECT")
for o in made:
    o.select_set(True)
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, NAME + "_glow.fbx"), use_selection=True, mesh_smooth_type="FACE")

# preview: textured pet + the glow (stud glow hidden)
sc = bpy.context.scene
for o in made + objs:
    if o.name.startswith("StudGlow") or (o.name.startswith("Wing") and os.environ.get("GLOW_NOWINGS")):
        o.hide_render = True
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 400
w = bpy.data.worlds.new("W")
w.use_nodes = True
next(n for n in w.node_tree.nodes if n.type == "BACKGROUND").inputs[0].default_value = (0.2, 0.2, 0.26, 1)
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
sc.collection.objects.link(sun)
pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr, size = (mn + mx) / 2, max(mx - mn)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = size * 1.05
sc.collection.objects.link(cam)
sc.camera = cam
v = Vector((1, -0.45, 0.4)).normalized()  # mostly side-on: the flank design
cam.location = ctr + v * size * 4
cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.render.filepath = os.path.join(OUT, NAME + "_glow.png")
bpy.ops.render.render(write_still=True)
print("GLOW", NAME, THEME, "glowfaces", nglow, "studs", nstuds)
