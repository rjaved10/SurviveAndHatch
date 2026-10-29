"""blender -b -P sa_bake.py -- <dir with pet.obj> [--tex 1024] [--studs 1]
THE STALL RECIPE for Claude Design models (owner: the Sell stall "looks natural", the painted-stud bake didn't):
  * every block's edges BEVELLED (light catches them)
  * the studs are a BUMP (stud_height.png, 1 per stud) baked into a NORMAL MAP - Roblox's own sun lights them live
  * the colour = the plain colour x soft ambient occlusion (no painted stud light/shadow)
Writes pet.fbx (one object per part, bevelled) + tex_<Part>.png (colour) + nrm_<Part>.png (normal) per part.
Glow<Part> objects (Neon in the game) get a flat colour only. In Roblox: MeshPart + SurfaceAppearance(ColorMap,
NormalMap) - made in Studio Edit (tools/claude_design/sa_studio.py), cloned at runtime (SHMeshes)."""
import os
import sys

import bpy
import numpy as np

a = sys.argv[sys.argv.index("--") + 1:]
D = a[0]
opt = {a[i]: a[i + 1] for i in range(1, len(a) - 1) if a[i].startswith("--")}
TEX = int(opt.get("--tex", 1024))
STUDS = float(opt.get("--studs", 1.0))
GLOWTEX = int(opt.get("--glowtex", 256))  # (a scene with many glow pieces - the Shadow arena - needs a bigger glow map)
STUD_PNG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stud_height.png")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=os.path.join(D, "pet.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
sc = bpy.context.scene
sc.render.engine = "CYCLES"
try:
    sc.cycles.device = "GPU"
except Exception:
    pass
stud_img = bpy.data.images.load(os.path.abspath(STUD_PNG))
stud_img.colorspace_settings.name = "Non-Color"


def lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def kd(src):
    if src.use_nodes:
        b = next((n for n in src.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if b:
            return b.inputs["Base Color"].default_value
    return src.diffuse_color


MATS = {}


def make_mat(src):
    """a bake material: the plain colour; S_ (studded) ones get the stud bump on the normal"""
    if src.name in MATS:
        return MATS[src.name]
    col = kd(src)
    m = bpy.data.materials.new("B_" + src.name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (lin(col[0]), lin(col[1]), lin(col[2]), 1)
    b.inputs["Roughness"].default_value = 0.55
    b.inputs["Metallic"].default_value = 0.0
    if src.name.startswith("S_"):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (STUDS,) * 3
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        st = nt.nodes.new("ShaderNodeTexImage")
        st.image = stud_img
        st.projection = "BOX"
        st.projection_blend = 0.1
        nt.links.new(mp.outputs[0], st.inputs[0])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Distance"].default_value = 0.06
        nt.links.new(st.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs[0], b.inputs["Normal"])
        # (the stall darkens the gaps between studs a touch in the colour too: x 0.84..1)
        sh = nt.nodes.new("ShaderNodeMath")
        sh.operation = "MULTIPLY_ADD"
        sh.inputs[1].default_value = 0.16
        sh.inputs[2].default_value = 0.84
        nt.links.new(st.outputs["Color"], sh.inputs[0])
        rgb = nt.nodes.new("ShaderNodeRGB")
        rgb.outputs[0].default_value = (lin(col[0]), lin(col[1]), lin(col[2]), 1)
        mul = nt.nodes.new("ShaderNodeMix")
        mul.data_type = "RGBA"
        mul.blend_type = "MULTIPLY"
        mul.inputs["Factor"].default_value = 1
        nt.links.new(rgb.outputs[0], mul.inputs[6])
        nt.links.new(sh.outputs[0], mul.inputs[7])
        nt.links.new(mul.outputs[2], b.inputs["Base Color"])
    MATS[src.name] = m
    return m


bk = sc.render.bake
bk.use_selected_to_active = False
bk.margin = 8
objs = [o for o in sc.objects if o.type == "MESH"]
print("PARTS", [o.name for o in objs])
for o in objs:
    glow = o.name.startswith("Glow")
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.object.mode_set(mode="OBJECT")
    if not glow:
        # bevel every sharp edge (the stall look) - small, 2 segments, flat-shaded
        md = o.modifiers.new("bev", "BEVEL")
        md.width = 0.07
        md.segments = 2
        md.limit_method = "ANGLE"
        md.angle_limit = 0.6
        md.harden_normals = False
        md.use_clamp_overlap = True
        bpy.ops.object.modifier_apply(modifier="bev")
    for f in o.data.polygons:
        f.use_smooth = False
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    for i, slot in enumerate(o.material_slots):
        o.material_slots[i].material = make_mat(slot.material)
    big = o.name in ("Body", "Hips", "Spine", "Chest", "Head", "Tail1", "Root", "Bag", "Spin") or len(objs) <= 3
    res = GLOWTEX if glow else (TEX if big else TEX // 2)
    imgs = {}
    for kind in (["color"] if glow else ["color", "ao", "normal"]):
        im = bpy.data.images.new("%s_%s" % (o.name, kind), res, res)
        if kind != "color":
            im.colorspace_settings.name = "Non-Color"
        imgs[kind] = im
    for m in o.data.materials:
        n = m.node_tree.nodes.get("BAKE_TARGET") or m.node_tree.nodes.new("ShaderNodeTexImage")
        n.name = "BAKE_TARGET"
        m.node_tree.nodes.active = n

    def bake(kind, btype, samples):
        sc.cycles.samples = samples
        for m in o.data.materials:
            m.node_tree.nodes["BAKE_TARGET"].image = imgs[kind]
        if btype == "DIFFUSE":
            bk.use_pass_direct = False
            bk.use_pass_indirect = False
            bk.use_pass_color = True
        bpy.ops.object.bake(type=btype)

    bake("color", "DIFFUSE", 4)
    if not glow:
        bake("ao", "AO", 64)
        bake("normal", "NORMAL", 4)
        colp = np.array(imgs["color"].pixels[:]).reshape(res, res, 4)
        aop = np.array(imgs["ao"].pixels[:]).reshape(res, res, 4)[:, :, :1]
        colp[:, :, :3] *= 0.45 + 0.55 * aop
        imgs["color"].pixels[:] = colp.ravel()
    for kind, prefix in (("color", "tex_"), ("normal", "nrm_")):
        if kind in imgs:
            im = imgs[kind]
            im.filepath_raw = os.path.join(D, prefix + o.name + ".png")
            im.file_format = "PNG"
            im.save()
    print("BAKED", o.name, sum(len(p.vertices) - 2 for p in o.data.polygons))
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.fbx(filepath=os.path.join(D, "pet.fbx"), use_selection=True, apply_scale_options="FBX_SCALE_UNITS",
                         mesh_smooth_type="FACE", path_mode="STRIP", axis_forward="-Z", axis_up="Y")
print("DONE", [o.name for o in objs])
