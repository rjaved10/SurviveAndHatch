"""Model skill steps 4-6 in one go, Blender background mode.

blender -b -P tools/blender_bake.py -- <in.glb> <out_dir> <name> [--studs 14] [--tex 1024] [--tris 5800]
  1. imports the TRELLIS GLB as <name>_HIGH (transforms applied, centred, bottom at z=0)
  2. optional: box-projected stud bump on every face (--studs N = studs per unit), for buildings
  3. duplicates + Decimate(collapse) to --tris triangles (hard gate: never over 6,000)
  4. smart-UV unwraps the low-poly and bakes Selected-to-Active: base colour + tangent normal map
  5. exports <name>.fbx (low-poly, -Z forward, Y up), <name>_color.png, <name>_normal.png
  6. renders 6 angles of the BAKED low-poly to <name>_angles_<view>.png for the check
Prints: RESULT <name> high=<tris> low=<tris> size=(x, y, z)
"""
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

a = sys.argv[sys.argv.index("--") + 1:]
src, out, name = a[0], a[1], a[2]
opt = {a[i]: a[i + 1] for i in range(3, len(a) - 1) if a[i].startswith("--")}
STUDS = float(opt.get("--studs", 0))
TEX = int(opt.get("--tex", 2048))
TRIS = min(6000, int(opt.get("--tris", 5800)))
TRIM = float(opt.get("--trim", 0))  # delete faces in the bottom TRIM fraction of the height (shadow plates under eggs)
CPU = "--cpu" in a
SOLID = opt.get("--solid")  # "#RRGGBB,#RRGGBB": repaint the high-poly as a 2-colour pattern instead of its texture
os.makedirs(out, exist_ok=True)
STUD_PNG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stud_height.png")

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in sc.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
if len(meshes) > 1:
    bpy.ops.object.join()
hi = bpy.context.view_layer.objects.active
for o in list(sc.objects):
    if o != hi:
        bpy.data.objects.remove(o, do_unlink=True)
hi.name = name + "_HIGH"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# centre on x/y, bottom on z=0
bm = bmesh.new()
bm.from_mesh(hi.data)
mn = Vector((min(v.co.x for v in bm.verts), min(v.co.y for v in bm.verts), min(v.co.z for v in bm.verts)))
mx = Vector((max(v.co.x for v in bm.verts), max(v.co.y for v in bm.verts), max(v.co.z for v in bm.verts)))
shift = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
for v in bm.verts:
    v.co -= shift
if TRIM > 0:
    H = mx.z - mn.z
    kill = [f for f in bm.faces if all(v.co.z < TRIM * H for v in f.verts)]
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context="VERTS")
    z0 = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= z0
bm.to_mesh(hi.data)
bm.free()


def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


hi_tris = tris(hi)

# ---- high-poly materials: every material gets metallic 0 (+ optional pattern, + optional stud bump)
for mat in hi.data.materials:
    if not mat or not mat.use_nodes:
        continue
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    # TRELLIS GLBs leave metallicFactor at its default of 1.0: metal has no diffuse colour, so the colour bake
    # comes out black. These are painted plastic/cartoon models.
    for l in list(nt.links):
        if l.to_socket == bsdf.inputs["Metallic"]:
            nt.links.remove(l)
    bsdf.inputs["Metallic"].default_value = 0.0
    if SOLID:
        # TRELLIS shell textures with holes (dark specks) are replaced by clean colour: the base colour everywhere,
        # and the accent where the original texture was bright and saturated (the pattern: stripes, bolts, marks)
        def rgb(h):
            h = h.lstrip("#")
            lin = lambda v: (v / 255) / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4
            return (lin(int(h[0:2], 16)), lin(int(h[2:4], 16)), lin(int(h[4:6], 16)), 1)
        cA, cB = [rgb(x) for x in SOLID.split(",")]
        src = next((l.from_socket for l in nt.links if l.to_socket == bsdf.inputs["Base Color"]), None)
        if src is None:
            continue
        # accent = yellow-ish: red AND green both clearly above blue (bolts/stripes); the blue base and the dark
        # holes both fail this test, so holes become base colour
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(src, sep.inputs[0])
        mn = nt.nodes.new("ShaderNodeMath"); mn.operation = "MINIMUM"
        nt.links.new(sep.outputs[0], mn.inputs[0]); nt.links.new(sep.outputs[1], mn.inputs[1])
        df = nt.nodes.new("ShaderNodeMath"); df.operation = "SUBTRACT"
        nt.links.new(mn.outputs[0], df.inputs[0]); nt.links.new(sep.outputs[2], df.inputs[1])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.12
        ramp.color_ramp.elements[1].position = 0.2
        nt.links.new(df.outputs[0], ramp.inputs[0])
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
        nt.links.new(ramp.outputs[0], mix.inputs["Factor"])
        mix.inputs[6].default_value = cA
        mix.inputs[7].default_value = cB
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    if STUDS > 0:
        img = bpy.data.images.load(STUD_PNG, check_existing=True)
        img.colorspace_settings.name = "Non-Color"
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (STUDS,) * 3
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        st = nt.nodes.new("ShaderNodeTexImage")
        st.image = img
        st.projection = "BOX"
        st.projection_blend = 0.15
        nt.links.new(mp.outputs[0], st.inputs[0])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.004
        nt.links.new(st.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])
        # studs also read in the colour map: darken the gaps a touch
        base_link = next((l for l in nt.links if l.to_socket == bsdf.inputs["Base Color"]), None)
        if not base_link:
            rgbn = nt.nodes.new("ShaderNodeRGB")
            rgbn.outputs[0].default_value = tuple(bsdf.inputs["Base Color"].default_value)
            base_link = nt.links.new(rgbn.outputs[0], bsdf.inputs["Base Color"])
        if base_link:
            mul = nt.nodes.new("ShaderNodeMix")
            mul.data_type = "RGBA"
            mul.blend_type = "MULTIPLY"
            mul.inputs["Factor"].default_value = 1
            sh = nt.nodes.new("ShaderNodeMath")
            sh.operation = "MULTIPLY_ADD"
            sh.inputs[1].default_value = 0.14
            sh.inputs[2].default_value = 0.86
            nt.links.new(st.outputs["Color"], sh.inputs[0])
            src_sock = base_link.from_socket
            nt.links.new(src_sock, mul.inputs[6])
            nt.links.new(sh.outputs[0], mul.inputs[7])
            nt.links.new(mul.outputs[2], bsdf.inputs["Base Color"])

# ---- low-poly
lo = hi.copy()
lo.data = hi.data.copy()
lo.name = name + "_LOW"
sc.collection.objects.link(lo)
d = lo.modifiers.new("dec", "DECIMATE")
d.decimate_type = "COLLAPSE"
d.ratio = min(1.0, TRIS / max(1, hi_tris))
d.use_collapse_triangulate = True
bpy.ops.object.select_all(action="DESELECT")
lo.select_set(True)
bpy.context.view_layer.objects.active = lo
bpy.ops.object.modifier_apply(modifier="dec")
# keep TRELLIS's own UV atlas (big clean charts): a fresh smart-UV of the decimated mesh makes thousands of
# tiny islands -> blurry texture and black seam cracks in game
if "--newuv" in a:  # hand-modelled meshes: every primitive's UVs overlap -> lay out a fresh atlas
    while lo.data.uv_layers:
        lo.data.uv_layers.remove(lo.data.uv_layers[0])
if not lo.data.uv_layers:
    lo.data.uv_layers.new(name="UV")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.006)
    bpy.ops.uv.pack_islands(margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")
lo_tris = tris(lo)
assert lo_tris <= 6000, f"{name}: {lo_tris} triangles is over the 6,000 budget"

# ---- bake
sc.render.engine = "CYCLES"
try:
    if CPU:
        raise RuntimeError("cpu requested")
    sc.cycles.device = "GPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "CUDA"
    prefs.get_devices()
    for dev in prefs.devices:
        dev.use = True
except Exception:
    pass
sc.cycles.samples = 4
bk = sc.render.bake
bk.use_selected_to_active = True
bk.margin = 64  # bleed colours far past every chart edge (no black at seams / mip levels)
ext = max(hi.dimensions) * float(opt.get("--cage", 0.05))
bk.cage_extrusion = ext
bk.max_ray_distance = ext * 2
col = bpy.data.images.new(name + "_color", TEX, TEX)
nrm = bpy.data.images.new(name + "_normal", TEX, TEX)
nrm.colorspace_settings.name = "Non-Color"
lm = bpy.data.materials.new(name + "_low")
lm.use_nodes = True
N, L = lm.node_tree.nodes, lm.node_tree.links
lb = next(n for n in N if n.type == "BSDF_PRINCIPLED")
tcol = N.new("ShaderNodeTexImage")
tcol.image = col
tn = N.new("ShaderNodeTexImage")
tn.image = nrm
lo.data.materials.clear()
lo.data.materials.append(lm)
bpy.ops.object.select_all(action="DESELECT")
hi.select_set(True)
lo.select_set(True)
bpy.context.view_layer.objects.active = lo
N.active = tcol
bk.use_pass_direct = False
bk.use_pass_indirect = False
bk.use_pass_color = True
bpy.ops.object.bake(type="DIFFUSE")
N.active = tn
bpy.ops.object.bake(type="NORMAL")
for img, suffix in ((col, "_color.png"), (nrm, "_normal.png")):
    img.filepath_raw = os.path.join(out, name + suffix)
    img.file_format = "PNG"
    img.save()
L.new(tcol.outputs["Color"], lb.inputs["Base Color"])
nm = N.new("ShaderNodeNormalMap")
L.new(tn.outputs["Color"], nm.inputs["Color"])
L.new(nm.outputs[0], lb.inputs["Normal"])

# ---- export the low-poly
bpy.ops.object.select_all(action="DESELECT")
lo.select_set(True)
bpy.context.view_layer.objects.active = lo
bpy.ops.export_scene.fbx(
    filepath=os.path.join(out, name + ".fbx"),
    use_selection=True,
    apply_scale_options="FBX_SCALE_UNITS",
    mesh_smooth_type="FACE",
    path_mode="STRIP",
    axis_forward="-Z",
    axis_up="Y",
)

# ---- angle renders of the baked low-poly (the check)
hi.hide_render = True
try:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
except TypeError:
    sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x = sc.render.resolution_y = 360
w = bpy.data.worlds.new("W")
w.use_nodes = True
bgn = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
bgn.inputs[0].default_value = (0.8, 0.82, 0.86, 1)
bgn.inputs[1].default_value = 1.3
sc.world = w
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3
sun.rotation_euler = (math.radians(50), 0, math.radians(30))
sc.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
cam.data.type = "ORTHO"
size = lo.dimensions
ctr = Vector((0, 0, size.z / 2))
cam.data.ortho_scale = max(size) * 1.3
sc.collection.objects.link(cam)
sc.camera = cam
VIEWS = {
    "front": (0, -1, 0.15),
    "back": (0, 1, 0.15),
    "left": (-1, 0, 0.15),
    "right": (1, 0, 0.15),
    "top": (0.001, -0.001, 1),
    "three_quarter": (-0.8, -1, 0.6),
}
for vname, v in VIEWS.items():
    v = Vector(v).normalized()
    cam.location = ctr + v * max(size) * 4
    cam.rotation_euler = (ctr - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = os.path.join(out, f"{name}_angles_{vname}.png")
    bpy.ops.render.render(write_still=True)
print(f"RESULT {name} high={hi_tris} low={lo_tris} size={tuple(round(x, 3) for x in size)}")
