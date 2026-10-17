"""blender -b -P pet_bake.py -- <dir with pet.obj> <stud_tile.png>
Bakes the Claude Design stud look (studs tiled at 2.4 per unit on every flat facet) into one 1024 texture per part,
gives the wing membranes thickness (Roblox draws one side only), exports wyrm.fbx (one object per part)."""
import os
import sys

import bpy

a = sys.argv[sys.argv.index("--") + 1:]
D, TILE = a[0], a[1]
STUDS = 2.4
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=os.path.join(D, "pet.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = 1
try:
    sc.cycles.device = "GPU"
except Exception:
    pass
tile = bpy.data.images.load(TILE)
tile.colorspace_settings.name = "Non-Color"


def lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def stud_mat(src):
    studded = src.name.startswith("S_")
    """emission = the part's colour x the stud shading (box projected in object space: one stud size everywhere)"""
    col = src.diffuse_color if not src.use_nodes else next(
        (n.inputs["Base Color"].default_value for n in src.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), src.diffuse_color)
    m = bpy.data.materials.new("B_" + src.name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (STUDS,) * 3
    nt.links.new(tc.outputs["Object"], mp.inputs[0])
    st = nt.nodes.new("ShaderNodeTexImage")
    st.image = tile
    st.projection = "BOX"
    st.projection_blend = 0.0
    st.interpolation = "Closest" if False else "Linear"
    nt.links.new(mp.outputs[0], st.inputs[0])
    k = nt.nodes.new("ShaderNodeMath")
    k.operation = "MULTIPLY"
    k.inputs[1].default_value = 1.6
    nt.links.new(st.outputs["Color"], k.inputs[0])
    rgb = nt.nodes.new("ShaderNodeRGB")
    # (the OBJ Kd is the page's sRGB colour; Blender reads it as-is, so convert for an sRGB bake target)
    rgb.outputs[0].default_value = (lin(col[0]), lin(col[1]), lin(col[2]), 1)
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type = "RGBA"
    mul.blend_type = "MULTIPLY"
    mul.inputs["Factor"].default_value = 1
    nt.links.new(rgb.outputs[0], mul.inputs[6])
    nt.links.new(k.outputs[0], mul.inputs[7])
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new((mul.outputs[2] if studded else rgb.outputs[0]), em.inputs[0])
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


objs = [o for o in sc.objects if o.type == "MESH"]
print("PARTS", [o.name for o in objs])
for o in objs:
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    if o.name.startswith("Glow"):
        continue
    if o.name.startswith("Wing"):
        md = o.modifiers.new("thick", "SOLIDIFY")
        md.thickness = 0.06
        md.offset = 0
        bpy.ops.object.modifier_apply(modifier="thick")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0005)  # (the OBJ has every triangle loose: weld them back into facets)
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.003, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    for f in o.data.polygons:
        f.use_smooth = False
    res = 1024 if o.name in ("Body", "Head") or o.name.startswith("Wing") else 512
    img = bpy.data.images.new("T_" + o.name, res, res)
    newm = []
    for slot in o.material_slots:
        m = stud_mat(slot.material)
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.image = img
        m.node_tree.nodes.active = n
        newm.append(m)
    for i, m in enumerate(newm):
        o.material_slots[i].material = m
    sc.render.bake.margin = 6
    bpy.ops.object.bake(type="EMIT")
    img.filepath_raw = os.path.join(D, "tex_" + o.name + ".png")
    img.file_format = "PNG"
    img.save()
    print("BAKED", o.name, len(o.data.polygons))
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.fbx(filepath=os.path.join(D, "pet.fbx"), use_selection=True, apply_scale_options="FBX_SCALE_UNITS",
                         mesh_smooth_type="FACE", path_mode="STRIP", axis_forward="-Z", axis_up="Y")
print("DONE")
