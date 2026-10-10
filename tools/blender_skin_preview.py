"""Render a pet FBX with each of several textures swapped in (skin previews).
blender -b -P tools/blender_skin_preview.py -- <pet.fbx> <out_dir> <tex1.png> [tex2.png ...]
"""
import math
import os
import sys

import bpy
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
fbx, out, texs = os.path.abspath(a[0]), os.path.abspath(a[1]), [os.path.abspath(t) for t in a[2:]]
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=fbx)
objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
nodes = [n for o in objs for s in o.material_slots if s.material and s.material.use_nodes
         for n in s.material.node_tree.nodes if n.type == "TEX_IMAGE"]
sc = bpy.context.scene
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 360
w = bpy.data.worlds.new("W")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.85, 0.86, 0.9, 1)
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
cam.data.ortho_scale = ext * 1.3
sc.collection.objects.link(cam)
sc.camera = cam
v = Vector((0.55, -1, 0.45)).normalized()
cam.location = ctr + v * ext * 4
cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
for t in texs:
    img = bpy.data.images.load(t)
    for n in nodes:
        n.image = img
    sc.render.filepath = os.path.join(out, os.path.basename(t))
    bpy.ops.render.render(write_still=True)
print("PREVIEWS", len(texs))
