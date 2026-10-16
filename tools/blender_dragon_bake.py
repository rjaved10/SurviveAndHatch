"""DRAGON PETS: bake a grouped part kit (tools/dragon_models.py) into one MeshPart per group, ONE shared texture.
blender -b -P tools/blender_dragon_bake.py -- <dragons_kit.json> <Pet_X> <out_dir> <name> [--tex 2048]
Groups Body / WingN / WingP / Leg** (+ any moving part: Head, Tail, T1 ...) are baked (colour x AO) into one atlas;
Glow / StudGlow / Glow<Part> (the glow riding on a moving part) stay plain meshes
(Neon in Roblox), each padded with 8 specks at the Body's bounding-box corners so its bounds EQUAL the Body's.
Writes <name>.fbx (one object per group), <name>_color.png, <name>.json (per-group centre/size, Roblox axes)
and preview renders. Roblox (x, y, z) -> Blender (x, -z, y).
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

a = sys.argv[sys.argv.index("--") + 1:]
DUMP, KEY, OUT, NAME = a[0], a[1], os.path.abspath(a[2]), a[3]
opt = {a[i]: a[i + 1] for i in range(4, len(a) - 1) if a[i].startswith("--")}
TEX = int(opt.get("--tex", 2048))
os.makedirs(OUT, exist_ok=True)
STUD_PNG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stud_height.png")
SKIP_MATS = {"Neon", "Glass", "ForceField"}

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
P = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # roblox -> blender


def baked(p):
    return p["tr"] < 0.5 and p["mat"] not in SKIP_MATS and "SurfaceGui" not in p["live"] and p["shape"] in (
        "Block", "Cylinder", "Ball", "Ellipsoid", "Rounded", "Pyramid", "Soft")


def srgb2lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


MATS = {}


def mat(col, stud, tile, metal):
    key = (tuple(round(c, 3) for c in col), stud, tile, metal)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new("m%d" % len(MATS))
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = 0.35 if metal else 0.55
    b.inputs["Metallic"].default_value = 0.0
    rgb = nt.nodes.new("ShaderNodeRGB")
    rgb.outputs[0].default_value = (*[srgb2lin(c) for c in col], 1)
    if stud:
        img = bpy.data.images.load(STUD_PNG, check_existing=True)
        img.colorspace_settings.name = "Non-Color"
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / max(tile, 0.5),) * 3
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        st = nt.nodes.new("ShaderNodeTexImage")
        st.image = img
        st.projection = "BOX"
        st.projection_blend = 0.1
        nt.links.new(mp.outputs[0], st.inputs[0])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.06
        nt.links.new(st.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs[0], b.inputs["Normal"])
        sh = nt.nodes.new("ShaderNodeMath")
        sh.operation = "MULTIPLY_ADD"
        sh.inputs[1].default_value = 0.16
        sh.inputs[2].default_value = 0.84
        nt.links.new(st.outputs["Color"], sh.inputs[0])
        mul = nt.nodes.new("ShaderNodeMix")
        mul.data_type = "RGBA"
        mul.blend_type = "MULTIPLY"
        mul.inputs["Factor"].default_value = 1
        nt.links.new(rgb.outputs[0], mul.inputs[6])
        nt.links.new(sh.outputs[0], mul.inputs[7])
        nt.links.new(mul.outputs[2], b.inputs["Base Color"])
    else:
        nt.links.new(rgb.outputs[0], b.inputs["Base Color"])
    MATS[key] = m
    return m


KIT = json.load(open(DUMP))[KEY]
def is_neon(g):  # Glow / StudGlow, or Glow<Part> = the glow that rides on a moving part (tools/mythic_models.py)
    return g == "StudGlow" or g.startswith("Glow")


parts = [p for p in KIT["parts"] if is_neon(p["g"]) or baked(p)]
objs = []
for p in parts:
    sx, sy, sz = p["size"]
    c = p["cf"]
    R = Matrix(((c[3], c[4], c[5], c[0]), (c[6], c[7], c[8], c[1]), (c[9], c[10], c[11], c[2]), (0, 0, 0, 1)))
    if p["shape"] == "Block":
        bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))  # roblox local size in blender-local axes
        bev = 0 if is_neon(p["g"]) else min(0.12, min(sx, sy, sz) * 0.25)
    elif p["shape"] == "Cylinder":  # roblox cylinder: axis = local X, diameter = min(Y, Z)
        d = min(sy, sz)
        bpy.ops.mesh.primitive_cylinder_add(vertices=8 if p["g"] == "StudGlow" else 14, radius=d / 2, depth=sx)
        o = bpy.context.active_object
        o.data.transform(Matrix.Rotation(math.radians(90), 4, "Y"))
        bev = 0 if is_neon(p["g"]) else min(0.08, d * 0.15, sx * 0.25)
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Ellipsoid":  # a smooth oval stretched to the part's size
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=7, radius=0.5)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = 0
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Soft":  # a proper block with gently rounded edges (torsos / legs: "Rounded" looked like a pillow)
        bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = -min(sx, sy, sz) * 0.16
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Rounded":  # a block with big soft rounded edges
        bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = -min(sx, sy, sz) * 0.42  # (negative = handled below: heavy, smooth bevel)
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Pyramid":  # a square pyramid filling the part's box, its point at local +Y (crystal tips)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=math.sqrt(0.5), radius2=0, depth=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Rotation(math.radians(45), 4, "Z"))  # (its base square lines up with the box)
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = 0
    else:  # Ball
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=7, radius=min(sx, sy, sz) / 2)
        o = bpy.context.active_object
        bev = 0
        for f in o.data.polygons:
            f.use_smooth = True
    o.matrix_world = P @ R @ P.inverted()
    if bev < 0:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = -bev
        md.segments = 2
        md.limit_method = "NONE"
        md.harden_normals = False
    elif bev > 0.01:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = bev
        md.segments = 1 if len(parts) > 40 else 2
        md.limit_method = "ANGLE"
    o.data.materials.append(mat(p["col"], p["stud"], p["tile"] or 1, p["mat"] == "Metal"))
    o["g"] = p["g"]
    objs.append(o)


groups = {}
for o in objs:
    groups.setdefault(o["g"], []).append(o)


def join(lst, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in lst:
        o.select_set(True)
    bpy.context.view_layer.objects.active = lst[0]
    bpy.ops.object.convert(target="MESH")
    if len(lst) > 1:
        bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    o.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o


def bounds(o):
    vs = [v.co for v in o.data.vertices]
    return (Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs))),
            Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs))))


def tris(o):
    return sum(len(f.vertices) - 2 for f in o.data.polygons)


BAKED = {}
# every group is baked into its own MeshPart (pets: Body / Wing* / Leg*; guardians: Body / Head / Arm* / Leg* /
# Tail ...), Body first. Glow / StudGlow stay plain Neon meshes (below).
LIMB_GROUPS = ["Body"] + sorted(g for g in groups if g != "Body" and not is_neon(g))
BODY_BUDGET = int(opt.get("--body-tris", 5800))
LIMB_BUDGET = int(opt.get("--limb-tris", 3000))
for g in LIMB_GROUPS:
    if g in groups:
        o = join(groups[g], g)
        budget = BODY_BUDGET if g == "Body" else LIMB_BUDGET
        if tris(o) > budget:
            dm = o.modifiers.new("dec", "DECIMATE")
            dm.decimate_type = "COLLAPSE"
            dm.ratio = budget / tris(o)
            dm.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier="dec")
        BAKED[g] = o
bmn, bmx = bounds(BAKED["Body"])
NEON = {}
warn = []
bpy.context.view_layer.update()
for g in sorted(g for g in groups if is_neon(g)):
    # Glow / StudGlow follow the Body's squash, so they are sized to the Body's box; Glow<Part> rides on that
    # part (ClientFX moves it with the part's joint), so it keeps its own box
    owner = BAKED["Body"] if g in ("Glow", "StudGlow") else None
    if owner is not None:
        bmn, bmx = bounds(owner)
    else:
        bmn, bmx = Vector((-1e9,) * 3), Vector((1e9,) * 3)
    keep = []
    for o in groups[g]:  # pieces poking out of the Body's box would break the Body-sized follow
        ws = [o.matrix_world @ Vector(cn) for cn in o.bound_box]
        if all(bmn.x - 0.05 <= w.x <= bmx.x + 0.05 and bmn.y - 0.05 <= w.y <= bmx.y + 0.05
               and bmn.z - 0.05 <= w.z <= bmx.z + 0.05 for w in ws):
            keep.append(o)
        else:
            warn.append(g)
            bpy.data.objects.remove(o, do_unlink=True)
    if not keep:
        continue
    if owner is None:
        NEON[g] = join(keep, g)
        continue
    for cx in (bmn.x + 0.01, bmx.x - 0.01):
        for cy in (bmn.y + 0.01, bmx.y - 0.01):
            for cz in (bmn.z + 0.01, bmx.z - 0.01):
                bpy.ops.mesh.primitive_cube_add(size=0.02, location=(cx, cy, cz))
                keep.append(bpy.context.active_object)
    NEON[g] = join(keep, g)
print("dropped (outside body box):", {g: warn.count(g) for g in set(warn)})

info = {}
for g, o in list(BAKED.items()) + list(NEON.items()):
    mn, mx = bounds(o)
    ctr, sz = (mn + mx) / 2, mx - mn
    info[g] = {"center": [ctr.x, ctr.z, -ctr.y], "size": [sz.x, sz.z, sz.y], "tris": tris(o)}
info["_glow"] = KIT.get("glow")

bobjs = list(BAKED.values())
bpy.ops.object.select_all(action="DESELECT")
for o in bobjs:
    o.select_set(True)
    o.data.uv_layers.new(name="UV")
bpy.context.view_layer.objects.active = bobjs[0]
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004)
bpy.ops.uv.pack_islands(margin=0.003)
bpy.ops.object.mode_set(mode="OBJECT")

sc.render.engine = "CYCLES"
try:
    sc.cycles.device = "GPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"
    prefs.get_devices()
    for dev in prefs.devices:
        dev.use = True
except Exception:
    pass
allmn = Vector([min(bounds(o)[0][i] for o in bobjs) for i in range(3)])
allmx = Vector([max(bounds(o)[1][i] for o in bobjs) for i in range(3)])
ctr, sz = (allmn + allmx) / 2, allmx - allmn
bpy.ops.mesh.primitive_plane_add(size=max(sz) * 4, location=(ctr.x, ctr.y, allmn.z))
ground = bpy.context.active_object
bk = sc.render.bake
bk.use_selected_to_active = False
bk.margin = 12
imgs = {}
for kind in ("color", "ao"):
    im = bpy.data.images.new(NAME + "_" + kind, TEX, TEX)
    if kind != "color":
        im.colorspace_settings.name = "Non-Color"
    imgs[kind] = im
used = set()
for o in bobjs:
    for m in o.data.materials:
        if m.name in used:
            continue
        used.add(m.name)
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "BAKE_TARGET"
        m.node_tree.nodes.active = n
for o in NEON.values():
    o.hide_render = True
bpy.ops.object.select_all(action="DESELECT")
for o in bobjs:
    o.select_set(True)
bpy.context.view_layer.objects.active = bobjs[0]


def bake(kind, btype, samples):
    sc.cycles.samples = samples
    for nm in used:
        bpy.data.materials[nm].node_tree.nodes["BAKE_TARGET"].image = imgs[kind]
    if btype == "DIFFUSE":
        bk.use_pass_direct = False
        bk.use_pass_indirect = False
        bk.use_pass_color = True
    bpy.ops.object.bake(type=btype)


bake("color", "DIFFUSE", 4)
bake("ao", "AO", 96)
colp = np.array(imgs["color"].pixels[:]).reshape(TEX, TEX, 4)
aop = np.array(imgs["ao"].pixels[:]).reshape(TEX, TEX, 4)[:, :, :1]
colp[:, :, :3] *= 0.55 + 0.45 * aop
imgs["color"].pixels[:] = colp.ravel()
im = imgs["color"]
im.filepath_raw = os.path.join(OUT, f"{NAME}_color.png")
im.file_format = "PNG"
im.save()

lm = bpy.data.materials.new(NAME + "_low")
lm.use_nodes = True
N, L = lm.node_tree.nodes, lm.node_tree.links
lb = next(n for n in N if n.type == "BSDF_PRINCIPLED")
t1 = N.new("ShaderNodeTexImage")
t1.image = imgs["color"]
L.new(t1.outputs["Color"], lb.inputs["Base Color"])
for o in bobjs:
    o.data.materials.clear()
    o.data.materials.append(lm)
glow = KIT.get("glow") or (1, 1, 1)
for g, o in NEON.items():
    nm = bpy.data.materials.new(g)
    nm.use_nodes = True
    e = next(n for n in nm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    col = [srgb2lin(x) for x in (glow if g != "StudGlow" else (1, 0.85, 0.3))]
    e.inputs["Base Color"].default_value = (*col, 1)
    e.inputs["Emission Color"].default_value = (*col, 1)
    e.inputs["Emission Strength"].default_value = 2.0
    o.data.materials.clear()
    o.data.materials.append(nm)
bpy.data.objects.remove(ground, do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
for o in list(BAKED.values()) + list(NEON.values()):
    o.select_set(True)
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, NAME + ".fbx"), use_selection=True,
                         apply_scale_options="FBX_SCALE_UNITS", mesh_smooth_type="FACE", path_mode="STRIP",
                         axis_forward="-Z", axis_up="Y")
json.dump(info, open(os.path.join(OUT, NAME + ".json"), "w"), indent=1)

# preview renders (glow on, mutation studs hidden)
for g, o in NEON.items():
    if g != "StudGlow":
        o.hide_render = False
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 520
w = bpy.data.worlds.new("W")
w.use_nodes = True
bgn = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bgn.inputs[0].default_value = (0.55, 0.62, 0.75, 1)
bgn.inputs[1].default_value = 1.0
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0
sun.rotation_euler = (math.radians(45), 0, math.radians(30))
sc.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = max(sz) * 1.15
sc.collection.objects.link(cam)
sc.camera = cam
# blender: the dragon's front (roblox -Z) = blender +Y
for vname, v in {"front3q": (-0.9, 1.0, 0.45), "side": (-1.0, 0.0, 0.15), "back3q": (0.8, -1.0, 0.6)}.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * max(sz) * 4
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"{NAME}_{vname}.png")
    bpy.ops.render.render(write_still=True)
print("RESULT", NAME, json.dumps({g: v.get("tris") for g, v in info.items() if g != "_glow"}))
