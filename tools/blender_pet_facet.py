"""Restyle a pet FBX like the reference: chunky low-poly FACETED shape + raised rounded square studs.
blender -b -P tools/blender_pet_facet.py -- <in.fbx> <out_dir> [--ratio 0.12] [--studs 0.11] [--density 9]
Keeps every object (Body, legs...), its name, origin and UVs, so the pet's existing colour texture still
fits: each stud copies the UV of the spot it sits on (same colour as the body under it).
Writes <out_dir>/<name>.fbx and <name>_preview.png (textured render).
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

a = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = os.path.abspath(a[0]), os.path.abspath(a[1])
opt = {a[i]: a[i + 1] for i in range(2, len(a) - 1) if a[i].startswith("--")}
RATIO = float(opt.get("--ratio", 0.12))
STUD = float(opt.get("--studs", 0.085))  # stud size as a fraction of the pet's height
DENS = float(opt.get("--density", 32))  # studs per (height^2) of surface
os.makedirs(OUT, exist_ok=True)
NAME = os.path.splitext(os.path.basename(SRC))[0]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=SRC)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
H = max((o.matrix_world @ Vector(c)).z for o in objs for c in o.bound_box) - min(
    (o.matrix_world @ Vector(c)).z for o in objs for c in o.bound_box)
rng = random.Random(7)

_imgs = {}


def texel(o, f, uv):
    """colour of the object's base-colour texture at uv (None if there's no texture)"""
    mat = o.material_slots[f.material_index].material if o.material_slots else None
    if not mat or not mat.use_nodes:
        return None
    img = next((n.image for n in mat.node_tree.nodes if n.type == "TEX_IMAGE" and n.image), None)
    if not img:
        return None
    if img.name not in _imgs:
        _imgs[img.name] = (img.size[0], img.size[1], list(img.pixels[:]))
    w, h, px = _imgs[img.name]
    x, y = int((uv.x % 1) * (w - 1)), int((uv.y % 1) * (h - 1))
    i = (y * w + x) * 4
    return px[i], px[i + 1], px[i + 2]


stud_src = bmesh.new()
bmesh.ops.create_cube(stud_src, size=1.0)
bmesh.ops.bevel(stud_src, geom=list(stud_src.edges), offset=0.16, segments=2, affect="EDGES")

for o in objs:
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    # 1) chunky low-poly: collapse-decimate, then flat shading
    tris0 = sum(len(p.vertices) - 2 for p in o.data.polygons)
    small = max(o.dimensions) < H * 0.12
    d = o.modifiers.new("dec", "DECIMATE")
    d.decimate_type = "COLLAPSE"
    d.ratio = min(1.0, max(RATIO * (2.2 if small else 1), 140 / max(tris0, 1)))
    d.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier="dec")
    for p in o.data.polygons:
        p.use_smooth = False
    # 2) studs on the bigger parts, sitting on the surface (in the object's local space)
    if small:
        continue
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uvl = bm.loops.layers.uv.active
    bm.faces.ensure_lookup_table()
    S = o.matrix_world.to_scale()
    sx, sy, sz = (abs(S.x) or 1), (abs(S.y) or 1), (abs(S.z) or 1)
    area = sum(f.calc_area() for f in bm.faces)
    n = int(DENS * area * sx * sy / (H * H) + 0.5)
    faces = [f for f in bm.faces if f.calc_area() > 0]
    weights = [f.calc_area() for f in faces]
    placed = []
    size_w = STUD * H
    tries = 0
    new_geom = []
    while len(placed) < n and tries < n * 30:
        tries += 1
        f = rng.choices(faces, weights)[0]
        # bottom-facing spots get no studs (the belly / feet), nor eyes etc. (we can't tell; keep it light)
        if f.normal.z < -0.6:
            continue
        c = f.calc_center_median()
        cw = o.matrix_world @ c
        if any((cw - p).length < size_w * 2.0 for p in placed):
            continue
        placed.append(cw)
        uv = None
        if uvl:  # the colour at the middle of the face
            uv = sum((l[uvl].uv for l in f.loops), Vector((0, 0))) / len(f.loops)
            col = texel(o, f, uv)
            lum = col and (0.3 * col[0] + 0.59 * col[1] + 0.11 * col[2])
            if col and (lum < 0.22 or min(col) > 0.93):
                continue  # eyes (dark + their white shine) / nose / mouth: no studs there
        nrm = f.normal.copy()
        rot = nrm.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(rng.uniform(0, math.pi), 4, "Z")
        # the studs are sized in world units: undo the object's scale
        # a raised rounded square: the lower half sinks into the surface, the top stands proud
        m = Matrix.Translation(c) @ Matrix.Diagonal((1 / sx, 1 / sy, 1 / sz, 1)) @ rot @ Matrix.Translation(
            (0, 0, size_w * 0.08)) @ Matrix.Diagonal((size_w, size_w, size_w * 0.45, 1))
        tmp = stud_src.copy()
        bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
        tme = bpy.data.meshes.new("s")
        tmp.to_mesh(tme)
        tmp.free()
        before = set(bm.faces)
        bm.from_mesh(tme)
        bpy.data.meshes.remove(tme)
        if uvl:
            for nf in set(bm.faces) - before:
                for l in nf.loops:
                    l[uvl].uv = uv
                nf.smooth = False
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False
    print("OBJ", o.name, "tris", sum(len(p.vertices) - 2 for p in me.polygons), "studs", len(placed))

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, NAME + ".fbx"), use_selection=True, mesh_smooth_type="FACE",
                         path_mode="COPY", embed_textures=True)

# preview render (textured, from the front three-quarter)
try:
    bpy.context.scene.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    bpy.context.scene.render.engine = "BLENDER_EEVEE"
sc = bpy.context.scene
sc.render.resolution_x = sc.render.resolution_y = 520
w = bpy.data.worlds.new("W")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.85, 0.86, 0.9, 1)
bg.inputs[1].default_value = 1.1
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
sc.collection.objects.link(sun)
pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr, ext = (mn + mx) / 2, max(mx - mn)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = ext * 1.35
sc.collection.objects.link(cam)
sc.camera = cam
for vname, v in {"front": (0.55, -1, 0.45), "back": (-0.6, 1, 0.5)}.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * ext * 4
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"{NAME}_{vname}.png")
    bpy.ops.render.render(write_still=True)
print("DONE", NAME, "height", round(H, 2))
