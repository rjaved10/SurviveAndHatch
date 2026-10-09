"""Model skill step 4: render 6 angles of a GLB into one contact sheet (Blender, background mode).

blender -b -P tools/blender_angles.py -- <model.glb> <out_sheet.png>
Prints the triangle count and size.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
src, out = argv[0], argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)

# world bounding box of everything
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr, size = (mn + mx) / 2, mx - mn
print("TRIS", tris, "SIZE", tuple(round(v, 3) for v in size))

scene = bpy.context.scene
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = scene.render.resolution_y = 420
scene.render.film_transparent = False
world = bpy.data.worlds.new("W")
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.8, 0.82, 0.86, 1)
bg.inputs[1].default_value = 1.2
scene.world = world
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
scene.collection.objects.link(sun)

cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = max(size) * 1.35
scene.collection.objects.link(cam)
scene.camera = cam

# glTF import is Y-up converted to Blender Z-up; TRELLIS models face -Y (front)
VIEWS = {
    "front": (0, -1, 0.15),
    "back": (0, 1, 0.15),
    "left": (-1, 0, 0.15),
    "right": (1, 0, 0.15),
    "top": (0.001, -0.001, 1),
    "three_quarter": (-0.8, -1, 0.6),
}
frames = []
d = max(size) * 4
base = os.path.splitext(out)[0]
for name, v in VIEWS.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * d
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = f"{base}_{name}.png"
    bpy.ops.render.render(write_still=True)
    frames.append(scene.render.filepath)

# contact sheet 3x2 with labels drawn by PIL if available, else just the frames
try:
    from PIL import Image, ImageDraw

    ims = [Image.open(f) for f in frames]
    w, h = ims[0].size
    sheet = Image.new("RGB", (w * 3, h * 2), "white")
    for i, (im, name) in enumerate(zip(ims, VIEWS)):
        sheet.paste(im.convert("RGB"), ((i % 3) * w, (i // 3) * h))
        ImageDraw.Draw(sheet).text(((i % 3) * w + 8, (i // 3) * h + 6), name, fill=(0, 0, 0))
    sheet.save(out)
    for f in frames:
        os.remove(f)
    print("SHEET", out)
except ImportError:
    print("FRAMES", frames)
