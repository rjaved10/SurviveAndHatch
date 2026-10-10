"""Render 6 angles of a finished model (FBX + <name>_color.png + <name>_normal.png) for the check.
blender -b -P tools/blender_preview.py -- <dir> <name>   ->  <dir>/<name>_angles_<view>.png
"""
import math
import os
import sys

import bpy
from mathutils import Vector

d, name = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=os.path.join(d, name + ".fbx"))
o = next(x for x in sc.objects if x.type == "MESH")
m = bpy.data.materials.new("prev")
m.use_nodes = True
N, L = m.node_tree.nodes, m.node_tree.links
b = next(n for n in N if n.type == "BSDF_PRINCIPLED")
c = N.new("ShaderNodeTexImage")
c.image = bpy.data.images.load(os.path.join(d, name + "_color.png"))
L.new(c.outputs["Color"], b.inputs["Base Color"])
nt = N.new("ShaderNodeTexImage")
nt.image = bpy.data.images.load(os.path.join(d, name + "_normal.png"))
nt.image.colorspace_settings.name = "Non-Color"
nm = N.new("ShaderNodeNormalMap")
L.new(nt.outputs["Color"], nm.inputs["Color"])
L.new(nm.outputs[0], b.inputs["Normal"])
o.data.materials.clear()
o.data.materials.append(m)
pts = [o.matrix_world @ Vector(v) for v in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
ctr, size = (mn + mx) / 2, mx - mn
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 360
w = bpy.data.worlds.new("W")
w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.8, 0.82, 0.86, 1)
bg.inputs[1].default_value = 1.3
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
sc.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
cam.data.ortho_scale = max(size) * 1.3
sc.collection.objects.link(cam)
sc.camera = cam
VIEWS = {"front": (0, -1, 0.15), "back": (0, 1, 0.15), "left": (-1, 0, 0.15), "right": (1, 0, 0.15),
         "top": (0.001, -0.001, 1), "three_quarter": (-0.8, -1, 0.6)}
for vname, v in VIEWS.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * max(size) * 4
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(d, f"{name}_angles_{vname}.png")
    bpy.ops.render.render(write_still=True)
