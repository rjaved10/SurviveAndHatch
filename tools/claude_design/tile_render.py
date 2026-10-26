"""blender -b -P tile_render.py -- <baked kit dir> <out.png> [size]
THE PEN FLOOR TEXTURE: from a baked pen kit (pens_v2/Theme<N>.js -> sa_bake.py), keep only its 8 x 8 stud "Tile"
piece and render it straight down, exactly framed (8 x 8 studs = the whole image), evenly lit, opaque - a seamless
tile the game repeats over the pen floor (Texture.StudsPerTileU / V = 8)."""
import math
import os
import sys

import bpy
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
D, OUT = a[0], a[1]
SIZE = int(a[2]) if len(a) > 2 else 512

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=os.path.join(D, "pet.fbx"))
sc = bpy.context.scene
keep = []
for o in list(sc.objects):
    base = o.name.split(".")[0]
    if o.type == "MESH" and base in ("Tile", "GlowTile"):
        keep.append(o)
    else:
        bpy.data.objects.remove(o, do_unlink=True)


def img(path, noncolor=False):
    if not os.path.exists(path):
        return None
    im = bpy.data.images.load(path)
    if noncolor:
        im.colorspace_settings.name = "Non-Color"
    return im


for o in keep:
    base = o.name.split(".")[0]
    m = bpy.data.materials.new("T_" + base)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = 0.8
    col = img(os.path.join(D, "tex_" + base + ".png"))
    if col:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = col
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
        if base.startswith("Glow"):
            nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
            b.inputs["Emission Strength"].default_value = 1.0
    nrm = None  # (flat: the baked stud bump drew "donuts" seen from above - the game lays its own studs on top)
    if nrm:
        t2 = nt.nodes.new("ShaderNodeTexImage")
        t2.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(t2.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    o.data.materials.clear()
    o.data.materials.append(m)

mn = Vector((1e9,) * 3)
mx = Vector((-1e9,) * 3)
for o in keep:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        mn = Vector(map(min, mn, w))
        mx = Vector(map(max, mx, w))
ctr = (mn + mx) / 2
side = max(mx.x - mn.x, mx.y - mn.y)  # (the FBX's Y is the design's Z; Blender Z is up)
cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam_data.ortho_scale = side
cam = bpy.data.objects.new("cam", cam_data)
sc.collection.objects.link(cam)
cam.location = Vector((ctr.x, ctr.y, mx.z + 20))
cam.rotation_euler = (0, 0, 0)  # looking straight down -Z
sc.camera = cam
ld = bpy.data.lights.new("sun", "SUN")
ld.energy = 3.2
lo = bpy.data.objects.new("sun", ld)
sc.collection.objects.link(lo)
lo.rotation_euler = (math.radians(25), math.radians(-15), 0)  # (a touch off straight down: the studs show)
w = bpy.data.worlds.new("w")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
sc.world = w
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.film_transparent = False
sc.render.resolution_x = sc.render.resolution_y = SIZE
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGB"
sc.view_settings.view_transform = "Standard"
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("TILE", OUT)
