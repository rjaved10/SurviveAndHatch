"""The Bat tool's mesh: a cartoon wooden baseball bat, turned on a lathe from a smooth profile, with a
painted texture (honey wood + grain, dark knob, black grip tape wrapped on a spiral, red rings).
"C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b -P tools/blender_bat.py -- <outdir>
Writes bat.fbx + bat_color.png + renders (bat_side.png, bat_3q.png, bat_end.png). Upright: knob at the
bottom (Blender -Z), tip at the top; 4.8 units long. Low poly (< 6,000 triangles).
"""
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1]
for ob in list(bpy.data.objects):  # (the startup scene's cube, camera, light)
    bpy.data.objects.remove(ob, do_unlink=True)
os.makedirs(OUT, exist_ok=True)
L = 4.8
SEG = 28


def smooth(a, b, t):
    t = min(max((t - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


# ---- the profile: radius along the length (z from the knob's bottom to the tip)
prof = [(0.0, 0.0), (0.0, 0.2), (0.02, 0.27), (0.07, 0.3), (0.13, 0.29), (0.18, 0.24), (0.24, 0.19)]
z = 0.3
while z < 4.55:
    handle = 0.17 + 0.012 * (z - 0.3)
    r = handle + (0.44 - handle) * smooth(1.6, 3.4, z)  # long smooth taper into a fat barrel
    prof.append((z, r))
    z += 0.08 if 1.4 < z < 3.6 else 0.16
for k in range(1, 8):  # the rounded end of the barrel
    a = k / 8 * (math.pi / 2)
    prof.append((4.55 + 0.25 * math.sin(a), 0.44 * math.cos(a)))
prof.append((4.8, 0.0))

bm = bmesh.new()
uv = bm.loops.layers.uv.new()
rings = []
for zz, r in prof:
    ring = []
    for s in range(SEG + 1):  # (+1: a seam column so the texture wraps cleanly)
        a = 2 * math.pi * s / SEG
        ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), zz - L / 2)))
    rings.append(ring)
for i in range(len(rings) - 1):
    for s in range(SEG):
        f = bm.faces.new((rings[i][s], rings[i][s + 1], rings[i + 1][s + 1], rings[i + 1][s]))
        vs = [(s / SEG, prof[i][0] / L), ((s + 1) / SEG, prof[i][0] / L),
              ((s + 1) / SEG, prof[i + 1][0] / L), (s / SEG, prof[i + 1][0] / L)]
        for loop, (u, v) in zip(f.loops, vs):
            loop[uv].uv = (u, v)
bmesh.ops.remove_doubles(bm, verts=[v for r in (rings[0], rings[-1]) for v in r], dist=1e-5)
me = bpy.data.meshes.new("Bat")
bm.to_mesh(me)
bm.free()
for p in me.polygons:
    p.use_smooth = True
o = bpy.data.objects.new("Bat", me)
bpy.context.scene.collection.objects.link(o)
tris = sum(len(p.vertices) - 2 for p in me.polygons)

# ---- the texture (512 wide = around, 2048 tall = along: row 0 = the knob end)
W, H = 512, 2048
img = np.zeros((H, W, 3))
u = np.linspace(0, 1, W)[None, :].repeat(H, 0)
v = np.linspace(0, 1, H)[:, None].repeat(W, 1)
zz = v * L
rng = np.random.default_rng(7)
WOOD = np.array([226, 168, 98]) / 255
grain = (np.sin(u * 2 * math.pi * 9 + np.sin(zz * 1.7 + u * 13) * 1.4) * 0.5 + 0.5) ** 3
streak = np.repeat(rng.random((1, 64)), W // 64, 1)[:, :W] * 0.5 + 0.5
img[:] = WOOD
img *= (1 - 0.12 * grain - 0.05 * streak)[..., None]
# the barrel's end: a darker cut-wood cap with rings
cap = zz > 4.62
img[cap] = (np.array([176, 118, 62]) / 255) * (0.92 + 0.08 * np.sin((4.8 - zz[cap]) * 90))[:, None]
# the knob
img[zz < 0.26] = np.array([150, 92, 46]) / 255
# grip tape: dark, wrapped on a spiral with lighter edges
tape = (zz > 0.27) & (zz < 1.65)
spiral = ((zz * 3.2 + u) % 1.0)
edge = (spiral < 0.07)
img[tape] = np.array([38, 38, 46]) / 255
img[tape & edge] = np.array([70, 70, 82]) / 255
# red rings: where the tape ends, and a band on the barrel
for z0, z1 in ((1.65, 1.74), (3.55, 3.66), (3.72, 3.78)):
    img[(zz > z0) & (zz < z1)] = np.array([210, 40, 40]) / 255
im = bpy.data.images.new("bat_color", W, H, alpha=False)
px = np.concatenate([img, np.ones((H, W, 1))], axis=2).astype(np.float32)
im.pixels.foreach_set(px.ravel())
im.filepath_raw = os.path.join(OUT, "bat_color.png")
im.file_format = "PNG"
im.save()

mat = bpy.data.materials.new("BatMat")
mat.use_nodes = True
N = mat.node_tree.nodes
bsdf = next(n for n in N if n.type == "BSDF_PRINCIPLED")
t = N.new("ShaderNodeTexImage")
t.image = im
mat.node_tree.links.new(t.outputs["Color"], bsdf.inputs["Base Color"])
bsdf.inputs["Roughness"].default_value = 0.45
me.materials.append(mat)

bpy.ops.object.select_all(action="DESELECT")
o.select_set(True)
bpy.context.view_layer.objects.active = o
bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, "bat.fbx"), use_selection=True,
                         apply_scale_options="FBX_SCALE_UNITS", mesh_smooth_type="FACE", path_mode="STRIP",
                         axis_forward="-Z", axis_up="Y")

# ---- renders to check every angle
sc = bpy.context.scene
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = 360, 720
w = bpy.data.worlds.new("W")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.8, 0.82, 0.86, 1)
bg.inputs[1].default_value = 1.2
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(35))
sc.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = 5.4
sc.collection.objects.link(cam)
sc.camera = cam
for name, d in {"side": (1, 0, 0), "3q": (0.7, -0.7, 0.35), "back": (-1, 0.2, 0)}.items():
    d = Vector(d).normalized()
    cam.location = d * 12
    cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(OUT, f"bat_{name}.png")
    bpy.ops.render.render(write_still=True)
print("RESULT tris", tris)
