"""blender -b -P shop_render.py (shop_icons copy of icon_render.py: brighter glow, GLOW env) -- <baked dir> <out.png> [size] [yaw_deg] [pitch_deg]
A clean ICON picture of a baked Claude Design model (owner: "use that photo and put it on there"): pet.fbx + its
baked tex_<Part>.png colour + nrm_<Part>.png stud normal maps (Glow parts: emissive), a 3/4 front view, soft studio
light, TRANSPARENT background, framed to fill the image. For shop cards / hotbar / HUD icons (upload as an Image)."""
import math
import os
import sys

import bpy
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
D, OUT = a[0], a[1]
SIZE = int(a[2]) if len(a) > 2 else 512
YAW = math.radians(float(a[3])) if len(a) > 3 else math.radians(150)
PITCH = math.radians(float(a[4])) if len(a) > 4 else math.radians(18)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=os.path.join(D, "pet.fbx"))
sc = bpy.context.scene
objs = [o for o in sc.objects if o.type == "MESH"]


def img(path, noncolor=False):
    if not os.path.exists(path):
        return None
    im = bpy.data.images.load(path)
    if noncolor:
        im.colorspace_settings.name = "Non-Color"
    return im


for o in objs:
    base = o.name.split(".")[0]
    m = bpy.data.materials.new("I_" + base)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = 0.7
    col = img(os.path.join(D, "tex_" + base + ".png"))
    if col:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = col
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
        if base.startswith("Glow"):
            nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
            b.inputs["Emission Strength"].default_value = float(os.environ.get("GLOW", "1.6"))
    nrm = img(os.path.join(D, "nrm_" + base + ".png"), True)
    if nrm:
        t2 = nt.nodes.new("ShaderNodeTexImage")
        t2.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(t2.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    o.data.materials.clear()
    o.data.materials.append(m)

# frame: the bounding box of everything
mn = Vector((1e9,) * 3)
mx = Vector((-1e9,) * 3)
for o in objs:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        mn = Vector(map(min, mn, w))
        mx = Vector(map(max, mx, w))
ctr = (mn + mx) / 2
rad = (mx - mn).length / 2
# the model faces -Y in Blender after the FBX import (it faced -Z in design space): look at its front 3/4
d = Vector((math.sin(YAW) * math.cos(PITCH), -math.cos(YAW) * math.cos(PITCH), math.sin(PITCH)))
cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.clip_end = max(1000.0, rad * 20) # (big things - arenas - were clipped away)
cam_data.ortho_scale = max(rad * float(os.environ.get("PAD", "1.72")), (mx - mn).z * 1.12) # (tall things - weapons - fit their full height)
cam = bpy.data.objects.new("cam", cam_data)
sc.collection.objects.link(cam)
cam.location = ctr + d * (rad * 6)
cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.camera = cam
# PLAYER'S-EYE VIEW (env PERSP="x,y,z,lx,ly,lz" in DESIGN coords - y up, the model faces -Z): a perspective camera at
# x,y,z looking at lx,ly,lz (design (x, y, z) = Blender (x, -z, y) after the FBX import) - for arenas / big scenes
if os.environ.get("PERSP"):
    v = [float(t) for t in os.environ["PERSP"].split(",")]
    cam_data.type = "PERSP"
    cam_data.lens = float(os.environ.get("LENS", "18"))
    cam.location = Vector((v[0], -v[2], v[1]))
    cam.rotation_euler = (Vector((v[3], -v[5], v[4])) - cam.location).to_track_quat("-Z", "Y").to_euler()
# lights: key from the front-left-top, fill, rim
for name, dirv, energy in (("key", (-0.6, -0.8, 0.9), 4.0), ("fill", (0.9, -0.4, 0.3), 1.5), ("rim", (0.2, 1.0, 0.6), 2.5)):
    ld = bpy.data.lights.new(name, "SUN")
    ld.energy = energy
    lo = bpy.data.objects.new(name, ld)
    sc.collection.objects.link(lo)
    lo.rotation_euler = (-Vector(dirv)).to_track_quat("-Z", "Y").to_euler()
w = bpy.data.worlds.new("w")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.55, 0.6, 0.7, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
sc.world = w
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.film_transparent = True
sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "Standard"
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("ICON", OUT)
