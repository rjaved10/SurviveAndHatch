"""blender -b -P pet_render.py -- <dir with pet.obj> <out.png>
Quick shape check of an exported pet (no studs): 4 views in one image - front 3/4, side, back 3/4, top-front -
coloured by its materials (glow parts bright). For checking proportions / faces / floating bits before baking."""
import math
import os
import sys

import bpy
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
D, OUT = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=os.path.join(D, "pet.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
sc = bpy.context.scene
objs = [o for o in sc.objects if o.type == "MESH"]
for o in objs:
    for slot in o.material_slots:
        m = slot.material
        if m and m.name.startswith("G_"):
            m.diffuse_color = (min(1, m.diffuse_color[0] * 1.6), min(1, m.diffuse_color[1] * 1.6), min(1, m.diffuse_color[2] * 1.6), 1)
lo = Vector((1e9, 1e9, 1e9))
hi = -lo
for o in objs:
    for v in o.bound_box:
        w = o.matrix_world @ Vector(v)
        lo = Vector(map(min, lo, w))
        hi = Vector(map(max, hi, w))
ctr = (lo + hi) / 2
size = max(hi - lo)
# floor
bpy.ops.mesh.primitive_plane_add(size=size * 4, location=(ctr.x, ctr.y, 0))
fl = bpy.context.object
fm = bpy.data.materials.new("floor")
fm.diffuse_color = (0.55, 0.42, 0.35, 1)
fl.data.materials.append(fm)
sc.render.engine = "BLENDER_WORKBENCH"
sc.world = bpy.data.worlds.new("w")
sc.world.color = (0.32, 0.36, 0.42)
sh = sc.display.shading
sh.light = "STUDIO"
sh.color_type = "MATERIAL"
sh.show_shadows = True
sh.show_cavity = True
sh.cavity_type = "BOTH"
sc.render.resolution_x = sc.render.resolution_y = 512
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50
views = [(-35, 18), (-90, 5), (145, 18), (-20, 55)]  # (yaw from front, pitch) degrees; the pet faces -Y in Blender
tiles = []
for i, (yaw, pitch) in enumerate(views):
    r = size * 2.3
    y, p = math.radians(yaw), math.radians(pitch)
    # front = +Y (the OBJ front, -Z, imports as Blender +Y)
    pos = ctr + Vector((-math.sin(y) * math.cos(p) * r, math.cos(y) * math.cos(p) * r, math.sin(p) * r))
    cam.location = pos
    cam.rotation_euler = (ctr - pos).to_track_quat("-Z", "Y").to_euler()
    f = os.path.join(D, "_view%d.png" % i)
    sc.render.filepath = f
    bpy.ops.render.render(write_still=True)
    tiles.append(f)
# stitch 2x2
imgs = [bpy.data.images.load(t) for t in tiles]
W = 512
out = bpy.data.images.new("sheet", W * 2, W * 2)
px = [0.0] * (W * 2 * W * 2 * 4)
for k, im in enumerate(imgs):
    src = list(im.pixels)
    ox, oy = (k % 2) * W, (1 - k // 2) * W
    for row in range(W):
        s0 = row * W * 4
        d0 = ((oy + row) * W * 2 + ox) * 4
        px[d0:d0 + W * 4] = src[s0:s0 + W * 4]
out.pixels = px
out.filepath_raw = OUT
out.file_format = "PNG"
out.save()
for t in tiles:
    os.remove(t)
print("RENDERED", OUT)
