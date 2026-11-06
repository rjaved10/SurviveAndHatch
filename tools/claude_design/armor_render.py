"""blender -b -P armor_render.py -- <dir with pet.obj> <out.png> [--head]
Shape check for WEARABLE gear (tools/claude_design/armor): the exported model on a plain blocky R15-sized avatar
(UpperTorso 2 x 1.6 x 1 at the origin, like the design files), so you see how it sits on a player. Two views: front
3/4 and back 3/4. --head = the model is a hat/crown whose origin is the base, sat on top of the head."""
import math
import os
import sys

import bpy
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
D, OUT = a[0], a[1]
HEAD = "--head" in a
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=os.path.join(D, "pet.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
sc = bpy.context.scene
gear = [o for o in sc.objects if o.type == "MESH"]
for o in gear:
    if HEAD:
        o.location.z += 0.8 + 0.25 + 1.2 - 0.22  # (torso top + neck + head height - sunk a little onto the head)
    for slot in o.material_slots:
        m = slot.material
        if m and m.name.startswith("G_"):
            pass  # (glow keeps its real colour: brightening turned the orange lava pale yellow)
skin = bpy.data.materials.new("skin")
skin.diffuse_color = (0.62, 0.66, 0.72, 1)
shirt = bpy.data.materials.new("shirt")
shirt.diffuse_color = (0.25, 0.42, 0.7, 1)
pants = bpy.data.materials.new("pants")
pants.diffuse_color = (0.2, 0.22, 0.28, 1)


def cube(size, loc, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    c = bpy.context.object
    c.scale = size
    c.data.materials.append(mat)
    return c


# blocky avatar: Blender x = right, y = depth (front = +y), z = up
cube((2, 1, 1.6), (0, 0, 0), shirt)  # UpperTorso
cube((2, 1, 0.4), (0, 0, -1.0), pants)  # LowerTorso
cube((1.2, 1.2, 1.2), (0, 0, 0.8 + 0.25 + 0.6), skin)  # Head
for sx in (-1, 1):
    cube((1, 1, 2), (sx * 1.5, 0, -0.2), skin)  # arms
    cube((1, 1, 2), (sx * 0.5, 0, -2.2), pants)  # legs
sc.render.engine = "BLENDER_WORKBENCH"
sc.world = bpy.data.worlds.new("w")
sc.world.color = (0.16, 0.12, 0.13)
sh = sc.display.shading
sh.light = "STUDIO"
sh.color_type = "MATERIAL"
sh.show_shadows = True
sh.show_cavity = True
sh.cavity_type = "BOTH"
sc.render.resolution_x = sc.render.resolution_y = 600
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 50
ctr = Vector((0, 0, 1.4 if HEAD else 0.2))
r = 5.5 if HEAD else 8.5
tiles = []
for i, (yaw, pitch) in enumerate([(-35, 15), (150, 20)]):
    y, p = math.radians(yaw), math.radians(pitch)
    pos = ctr + Vector((-math.sin(y) * math.cos(p) * r, math.cos(y) * math.cos(p) * r, math.sin(p) * r))
    cam.location = pos
    cam.rotation_euler = (ctr - pos).to_track_quat("-Z", "Y").to_euler()
    f = os.path.join(D, "_aview%d.png" % i)
    sc.render.filepath = f
    bpy.ops.render.render(write_still=True)
    tiles.append(f)
W = 600
imgs = [bpy.data.images.load(t) for t in tiles]
out = bpy.data.images.new("sheet", W * 2, W)
px = [0.0] * (W * 2 * W * 4)
for k, im in enumerate(imgs):
    src = list(im.pixels)
    for row in range(W):
        px[(row * W * 2 + k * W) * 4:(row * W * 2 + k * W + W) * 4] = src[row * W * 4:(row + 1) * W * 4]
out.pixels = px
out.filepath_raw = OUT
out.file_format = "PNG"
out.save()
for t in tiles:
    os.remove(t)
print("DONE", OUT)
