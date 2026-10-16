"""Bake a Roblox part-built model into ONE mesh with baked shading (any studded booth/prop).
blender -b -P tools/blender_parts_bake.py -- <dump.json> <model key> <out_dir> <name> [--tex 2048]
<dump.json>: {key: {pivot, parts: [{shape, size, cf (12 comps, pivot space), col, tr, mat, stud, tile, live}]}}
  written by the Studio exporter (see tools/apply_baked_parts.luau for which parts are baked: solid,
  not Neon/Glass/ForceField, no SurfaceGui). Every part becomes a bevelled block / cylinder / ball in its
  colour; studded parts get the stud bump; then colour x AO + normal are baked to one atlas.
Writes <name>.fbx, <name>_color.png, <name>_normal.png, <name>.json (centre/size, pivot space) + renders.
Roblox (x, y, z) -> Blender (x, -z, y); the FBX (-Z forward, Y up) arrives turned 180 deg about Y.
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
        "Block", "Cylinder", "Ball", "Ellipsoid", "Rounded", "Facet")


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


parts = [p for p in json.load(open(DUMP))[KEY]["parts"] if baked(p)]
objs = []
for p in parts:
    sx, sy, sz = p["size"]
    c = p["cf"]
    R = Matrix(((c[3], c[4], c[5], c[0]), (c[6], c[7], c[8], c[1]), (c[9], c[10], c[11], c[2]), (0, 0, 0, 1)))
    if p["shape"] == "Block":
        bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))  # roblox local size in blender-local axes
        bev = min(0.12, min(sx, sy, sz) * 0.25)
    elif p["shape"] == "Cylinder":  # roblox cylinder: axis = local X, diameter = min(Y, Z)
        d = min(sy, sz)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=d / 2, depth=sx)
        o = bpy.context.active_object
        o.data.transform(Matrix.Rotation(math.radians(90), 4, "Y"))
        bev = min(0.08, d * 0.15, sx * 0.25)
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Ellipsoid":  # a smooth oval stretched to the part's size
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=7, radius=0.5)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = 0
        for f in o.data.polygons:
            f.use_smooth = True
    elif p["shape"] == "Facet":  # a LOW-POLY oval: big flat facets (the owner's reference pets / eggs), studded
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.5)
        o = bpy.context.active_object
        o.data.transform(Matrix.Rotation(math.radians(22.5), 4, "Z"))  # (a facet faces the front, not an edge)
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = 0
        for f in o.data.polygons:
            f.use_smooth = False
    elif p["shape"] == "Rounded":  # a block with big soft rounded edges
        bpy.ops.mesh.primitive_cube_add(size=1)
        o = bpy.context.active_object
        o.data.transform(Matrix.Diagonal((sx, sz, sy, 1)))
        bev = -min(sx, sy, sz) * 0.42  # (negative = handled below: heavy, smooth bevel)
        for f in o.data.polygons:
            f.use_smooth = True
    else:  # Ball
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=10, radius=min(sx, sy, sz) / 2)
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
    objs.append(o)

bpy.ops.object.select_all(action="DESELECT")
for o in objs:
    o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.convert(target="MESH")
bpy.ops.object.join()
o = bpy.context.active_object
o.name = NAME
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
tris = sum(len(f.vertices) - 2 for f in o.data.polygons)
BUDGET = int(opt.get("--tris", 5800))
if tris > BUDGET:  # over the triangle budget: collapse-decimate down to it (shape stays, detail is baked)
    dm = o.modifiers.new("dec", "DECIMATE")
    dm.decimate_type = "COLLAPSE"
    dm.ratio = BUDGET / tris
    dm.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier="dec")
    tris = sum(len(f.vertices) - 2 for f in o.data.polygons)
vs = [v.co for v in o.data.vertices]
mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
ctr, sz = (mn + mx) / 2, mx - mn
info = {"center": [ctr.x, ctr.z, -ctr.y], "size": [sz.x, sz.z, sz.y], "tris": tris, "parts": len(parts)}

o.data.uv_layers.new(name="UV")
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.006)
bpy.ops.uv.pack_islands(margin=0.004)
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
bpy.ops.mesh.primitive_plane_add(size=max(sz) * 4, location=(ctr.x, ctr.y, mn.z))  # contact shadow
ground = bpy.context.active_object
bk = sc.render.bake
bk.use_selected_to_active = False
bk.margin = 16
imgs = {}
for kind in ("color", "ao", "normal"):
    im = bpy.data.images.new(NAME + "_" + kind, TEX, TEX)
    if kind != "color":
        im.colorspace_settings.name = "Non-Color"
    imgs[kind] = im
for m in o.data.materials:
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.name = "BAKE_TARGET"
    m.node_tree.nodes.active = n
bpy.ops.object.select_all(action="DESELECT")
o.select_set(True)
bpy.context.view_layer.objects.active = o


def bake(kind, btype, samples):
    sc.cycles.samples = samples
    for m in o.data.materials:
        m.node_tree.nodes["BAKE_TARGET"].image = imgs[kind]
    if btype == "DIFFUSE":
        bk.use_pass_direct = False
        bk.use_pass_indirect = False
        bk.use_pass_color = True
    bpy.ops.object.bake(type=btype)


bake("color", "DIFFUSE", 4)
bake("ao", "AO", 128)
bake("normal", "NORMAL", 4)
colp = np.array(imgs["color"].pixels[:]).reshape(TEX, TEX, 4)
aop = np.array(imgs["ao"].pixels[:]).reshape(TEX, TEX, 4)[:, :, :1]
colp[:, :, :3] *= 0.35 + 0.65 * aop
imgs["color"].pixels[:] = colp.ravel()
for kind in ("color", "normal"):
    im = imgs[kind]
    im.filepath_raw = os.path.join(OUT, f"{NAME}_{kind}.png")
    im.file_format = "PNG"
    im.save()

lm = bpy.data.materials.new(NAME + "_low")
lm.use_nodes = True
N, L = lm.node_tree.nodes, lm.node_tree.links
lb = next(n for n in N if n.type == "BSDF_PRINCIPLED")
t1 = N.new("ShaderNodeTexImage")
t1.image = imgs["color"]
L.new(t1.outputs["Color"], lb.inputs["Base Color"])
t2 = N.new("ShaderNodeTexImage")
t2.image = imgs["normal"]
nm = N.new("ShaderNodeNormalMap")
L.new(t2.outputs["Color"], nm.inputs["Color"])
L.new(nm.outputs[0], lb.inputs["Normal"])
o.data.materials.clear()
o.data.materials.append(lm)
bpy.data.objects.remove(ground, do_unlink=True)
bpy.ops.object.select_all(action="DESELECT")
o.select_set(True)
bpy.context.view_layer.objects.active = o
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, NAME + ".fbx"), use_selection=True,
                         apply_scale_options="FBX_SCALE_UNITS", mesh_smooth_type="FACE", path_mode="STRIP",
                         axis_forward="-Z", axis_up="Y")
json.dump(info, open(os.path.join(OUT, NAME + ".json"), "w"), indent=1)

try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 480
w = bpy.data.worlds.new("W")
w.use_nodes = True
bgn = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bgn.inputs[0].default_value = (0.8, 0.82, 0.86, 1)
bgn.inputs[1].default_value = 1.2
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 2.5
sun.rotation_euler = (math.radians(45), 0, math.radians(30))
sc.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = max(sz) * 1.3
sc.collection.objects.link(cam)
sc.camera = cam
for vname, v in {"front3q": (-0.8, 1.0, 0.6), "back3q": (0.8, -1.0, 0.6)}.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * max(sz) * 4
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"{NAME}_{vname}.png")
    bpy.ops.render.render(write_still=True)
print("RESULT", NAME, json.dumps(info))
