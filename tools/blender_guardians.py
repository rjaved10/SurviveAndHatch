"""Model the 6 guardians from smooth primitives (no AI): round shapes, one material per colour.
blender -b -P tools/blender_guardians.py -- <out_dir> [name ...]
Writes <out_dir>/<name>.glb (then run blender_bake.py --studs 14 on each) and faces.json with where the
separate face part goes (front of the guardian = -Y, units: model height = 1 after the bake normalises).
"""
import json
import math
import os
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT = argv[0]
ONLY = set(argv[1:])
os.makedirs(OUT, exist_ok=True)


def lin(h):
    h = h.lstrip("#")
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4
    return (f(int(h[0:2], 16)), f(int(h[2:4], 16)), f(int(h[4:6], 16)), 1)


MATS = {}


def mat(hexc):
    if hexc not in MATS:
        m = bpy.data.materials.new(hexc)
        m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Base Color"].default_value = lin(hexc)
        b.inputs["Roughness"].default_value = 0.5
        MATS[hexc] = m
    return MATS[hexc]


PARTS = []


def _finish(o, color, rot=(0, 0, 0)):
    o.rotation_euler = [math.radians(a) for a in rot]
    o.data.materials.append(mat(color))
    for p in o.data.polygons:
        p.use_smooth = True
    PARTS.append(o)
    return o


def ball(loc, scale, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1, location=loc)
    o = bpy.context.active_object
    o.scale = scale
    return _finish(o, color, rot)


def cone(loc, r1, r2, depth, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r1, radius2=r2, depth=depth, location=loc)
    return _finish(bpy.context.active_object, color, rot)


def ring(loc, major, minor, color, rot=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_segments=48, minor_segments=16, major_radius=major, minor_radius=minor, location=loc)
    o = bpy.context.active_object
    o.scale = scale
    return _finish(o, color, rot)


def box(loc, size, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.modifier_add(type="BEVEL")
    o.modifiers[-1].width = min(size) * 0.25
    o.modifiers[-1].segments = 3
    return _finish(o, color, rot)


def bolt(x, y, ztop, length, color):
    s = length / 3
    box((x, y, ztop - s * 0.5), (0.05, 0.05, s), color, (0, 25, 0))
    box((x + 0.06, y, ztop - s * 1.4), (0.05, 0.05, s), color, (0, -25, 0))
    box((x + 0.01, y, ztop - s * 2.3), (0.05, 0.05, s), color, (0, 25, 0))


# ------------------------------------------------------------------ designs (front = -Y, ground z = 0)
def meadow():
    G1, G2, G3, GR = "#8a8a92", "#6c6c74", "#a2a2aa", "#5ccc3c"
    ball((0, 0, 0.5), (0.5, 0.44, 0.45), G1)
    ball((-0.3, 0.05, 0.78), (0.18, 0.16, 0.15), G3)
    ball((0.33, 0.12, 0.33), (0.17, 0.15, 0.14), G2)
    ball((0.22, 0.2, 0.75), (0.15, 0.14, 0.13), G2)
    for s in (-1, 1):
        ball((s * 0.56, -0.04, 0.36), (0.17, 0.17, 0.16), G3)  # fists
        ball((s * 0.22, 0.0, 0.07), (0.16, 0.18, 0.08), G2)  # feet
    for i, (x, y) in enumerate([(-0.12, 0.02), (0.0, -0.04), (0.13, 0.03), (0.05, 0.1), (-0.06, 0.1)]):
        cone((x, y, 0.98 + (i % 2) * 0.02), 0.05, 0.0, 0.16 + (i % 3) * 0.04, GR)
    return {"face": (0, -0.45, 0.6), "w": 0.42}


def desert():
    S1, S2, S3 = "#ecc478", "#d6aa60", "#f5d696"
    cone((0, 0, 0.3), 0.08, 0.32, 0.6, S2)
    for i in range(4):
        ring((0, 0, 0.12 + i * 0.15), 0.12 + i * 0.07, 0.04, S1 if i % 2 else S3, rot=(8 - i * 4, 6, 0))
    ball((0, 0, 0.8), (0.34, 0.31, 0.27), S3)
    for s in (-1, 1):
        ball((s * 0.38, -0.02, 0.66), (0.09, 0.09, 0.09), S1)
    for i in range(6):
        a = i / 6 * 2 * math.pi
        ball((math.cos(a) * 0.42, math.sin(a) * 0.42, 0.15 + i * 0.1), (0.04, 0.04, 0.04), S2)
    return {"face": (0, -0.31, 0.82), "w": 0.36}


def frozen():
    W1, W2, ICE, SF = "#f2f6ff", "#d8e6f8", "#86ccff", "#ffffff"
    ball((0, 0, 0.58), (0.4, 0.36, 0.33), W1)
    ball((-0.34, 0.03, 0.52), (0.22, 0.2, 0.2), W2)
    ball((0.35, 0.04, 0.54), (0.21, 0.19, 0.2), W2)
    ball((0.0, 0.05, 0.86), (0.22, 0.2, 0.17), W1)
    cone((0, 0, 0.18), 0.06, 0.22, 0.36, ICE)
    ring((0, 0, 0.12), 0.14, 0.03, W2, rot=(6, 0, 0))
    ring((0, 0, 0.6), 0.55, 0.025, ICE, rot=(14, -8, 0))
    for i in range(6):
        a = i / 6 * 2 * math.pi + 0.4
        p = (math.cos(a) * 0.62, math.sin(a) * 0.55, 0.35 + (i % 3) * 0.2)
        box(p, (0.1, 0.02, 0.02), SF)
        box(p, (0.02, 0.02, 0.1), SF)
    return {"face": (0, -0.36, 0.6), "w": 0.4}


def volcano():
    R1, R2, LAVA, FIRE, YEL = "#3a3638", "#2c282a", "#ff7a1e", "#ff5014", "#ffd23c"
    ball((0, 0, 0.5), (0.47, 0.45, 0.45), R1)
    for (x, y, z, r) in [(-0.3, -0.28, 0.35, 0.07), (0.28, -0.3, 0.3, 0.06), (0.38, -0.05, 0.62, 0.07), (-0.4, 0.05, 0.6, 0.06), (0.05, 0.4, 0.45, 0.08), (-0.15, -0.35, 0.18, 0.05)]:
        ball((x, y, z), (r, r, r * 0.6), LAVA, rot=(math.degrees(math.atan2(y, 0.3)), 0, 0))
    for s in (-1, 1):
        ball((s * 0.2, 0.0, 0.07), (0.14, 0.16, 0.08), R2)
    cone((0, 0, 1.02), 0.17, 0.0, 0.26, FIRE)
    cone((0.03, 0, 1.12), 0.1, 0.0, 0.2, LAVA)
    cone((0.05, 0, 1.2), 0.05, 0.0, 0.12, YEL)
    for i, a in enumerate((0.6, 2.7, 4.6)):
        c = (math.cos(a) * 0.62, math.sin(a) * 0.55, 0.35 + i * 0.17)
        ball(c, (0.08, 0.08, 0.08), R2)
        cone((c[0], c[1], c[2] + 0.1), 0.07, 0.0, 0.18, FIRE)
    return {"face": (0, -0.45, 0.55), "w": 0.42}


def storm():
    C1, C2, BOLT = "#4e546a", "#3a3e50", "#ffe13c"
    ball((0, 0, 0.62), (0.42, 0.36, 0.3), C1)
    ball((-0.38, 0.03, 0.56), (0.24, 0.22, 0.22), C2)
    ball((0.38, 0.03, 0.57), (0.24, 0.22, 0.22), C2)
    ball((-0.06, 0.06, 0.88), (0.24, 0.2, 0.18), C1)
    ball((0.2, 0.06, 0.82), (0.16, 0.15, 0.14), C2)
    bolt(-0.3, -0.05, 0.36, 0.34, BOLT)
    bolt(0.08, -0.08, 0.34, 0.36, BOLT)
    bolt(0.34, 0.0, 0.36, 0.3, BOLT)
    for s in (-1, 1):
        cone((s * 0.16, 0, 1.08), 0.05, 0.0, 0.2, BOLT, rot=(0, s * -20, 0))
    return {"face": (0, -0.36, 0.64), "w": 0.4}


def cosmic():
    P1, P2, R1, R2, BLK, STAR = "#46287a", "#321c5c", "#be6eff", "#ff9632", "#050208", "#ffffff"
    ball((0, 0, 0.5), (0.46, 0.43, 0.45), P1)
    for s in (-1, 1):
        ball((s * 0.2, 0.0, 0.07), (0.14, 0.16, 0.08), P2)
    # the black hole on the belly + its glowing rim
    ball((0, -0.41, 0.36), (0.17, 0.05, 0.17), BLK)
    ring((0, -0.42, 0.36), 0.18, 0.025, R1, rot=(90, 0, 0))
    # accretion disc around the body
    ring((0, 0, 0.5), 0.6, 0.035, R1, rot=(16, 0, 0), scale=(1, 0.9, 1))
    ring((0, 0, 0.5), 0.68, 0.02, R2, rot=(16, 0, 0), scale=(1, 0.9, 1))
    for i in range(6):
        a = i / 6 * 2 * math.pi + 0.3
        ball((math.cos(a) * 0.78, math.sin(a) * 0.7, 0.2 + (i % 3) * 0.28), (0.03, 0.03, 0.03), STAR)
    return {"face": (0, -0.43, 0.72), "w": 0.36}


DESIGNS = {"meadow": meadow, "desert": desert, "frozen": frozen, "volcano": volcano, "storm": storm, "cosmic": cosmic}
faces = {}
for name, fn in DESIGNS.items():
    if ONLY and name not in ONLY:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    PARTS.clear()
    info = fn()
    for o in PARTS:
        o.select_set(True)
    bpy.context.view_layer.objects.active = PARTS[0]
    bpy.ops.object.convert(target="MESH")  # applies the bevels
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    vs = [v.co for v in o.data.vertices]
    zmin, zmax = min(v.z for v in vs), max(v.z for v in vs)
    cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2
    cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    h = zmax - zmin
    # where the front surface is at the face height (ray from in front, -Y side, toward +Y)
    from mathutils.bvhtree import BVHTree
    import bmesh as _bm
    bm = _bm.new()
    bm.from_mesh(o.data)
    tree = BVHTree.FromBMesh(bm)
    fx, _, fz = info["face"]
    hit = tree.ray_cast(Vector((fx, -10, fz)), Vector((0, 1, 0)))
    bm.free()
    front = (hit[0].y if hit[0] is not None else info["face"][1])
    faces[name] = {
        "w": info["w"] / h,
        "faceY": (fz - zmin) / h,
        "faceFront": (cy - front) / h,  # distance from the bbox centre to the front surface, in heights
        "faceX": (fx - cx) / h,
        "depth": (max(v.y for v in vs) - min(v.y for v in vs)) / h,
        "width": (max(v.x for v in vs) - min(v.x for v in vs)) / h,
    }
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + ".glb"), export_format="GLB", use_selection=True)
    print("MODEL", name, "tris", sum(len(p.vertices) - 2 for p in o.data.polygons), "height", round(h, 3))
old = {}
fp = os.path.join(OUT, "faces.json")
if os.path.exists(fp):
    old = json.load(open(fp))
old.update(faces)
json.dump(old, open(fp, "w"), indent=1)
