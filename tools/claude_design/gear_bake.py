"""blender -b -P gear_bake.py -- <dir with pet.obj>
Bakes a Claude Design GEAR model (real 3D studs, plain colours - no stud texture) into ONE texture: each material's
colour x ambient occlusion (soft shading in the gaps round the studs and under the lid), exports pet.fbx + tex_Body.png."""
import os
import sys

import bpy

_a = sys.argv[sys.argv.index("--") + 1:]
D = _a[0]
# (owner: "built by studs" - S_ materials get the raised-stud grid on every face, like the pets / guardians:
#  the stud tile box-projected in object space, STUDS per design unit; design units = studs here, so 1 stud each)
TILE = _a[1] if len(_a) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "stud_square.png")
STUDS = float(_a[2]) if len(_a) > 2 else 0.55
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=os.path.join(D, "pet.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = 64
tile = bpy.data.images.load(TILE)
tile.colorspace_settings.name = "Non-Color"
try:
    sc.cycles.device = "GPU"
except Exception:
    pass


def lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def bake_mat(src, ao_on=True):
    col = next((n.inputs["Base Color"].default_value for n in src.node_tree.nodes if n.type == "BSDF_PRINCIPLED"),
               src.diffuse_color) if src.use_nodes else src.diffuse_color
    m = bpy.data.materials.new("B_" + src.name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != "OUTPUT_MATERIAL":
            nt.nodes.remove(n)
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    rgb = nt.nodes.new("ShaderNodeRGB")
    rgb.outputs[0].default_value = (lin(col[0]), lin(col[1]), lin(col[2]), 1)
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.35
    soft = nt.nodes.new("ShaderNodeMapRange")  # (AO 0..1 -> 0.55..1: shading, never black)
    soft.inputs["To Min"].default_value = 0.55 if ao_on else 1.0
    nt.links.new(ao.outputs["AO"], soft.inputs["Value"])
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type = "RGBA"
    mul.blend_type = "MULTIPLY"
    mul.inputs["Factor"].default_value = 1
    nt.links.new(soft.outputs[0], mul.inputs[7])
    if src.name.startswith("S_") and ao_on:
        # the stud grid: colour x (stud tile x 1.6), the same shading as pet_bake.py
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (STUDS,) * 3
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        st = nt.nodes.new("ShaderNodeTexImage")
        st.image = tile
        st.projection = "BOX"
        st.projection_blend = 0.0
        st.interpolation = "Closest"
        nt.links.new(mp.outputs[0], st.inputs[0])
        k = nt.nodes.new("ShaderNodeMath")
        k.operation = "MULTIPLY"
        k.inputs[1].default_value = 2.0  # (stud_square.png: 0.5 grey = no change, lit / shadowed edges round each stud)
        nt.links.new(st.outputs["Color"], k.inputs[0])
        studded = nt.nodes.new("ShaderNodeMix")
        studded.data_type = "RGBA"
        studded.blend_type = "MULTIPLY"
        studded.inputs["Factor"].default_value = 1
        nt.links.new(rgb.outputs[0], studded.inputs[6])
        nt.links.new(k.outputs[0], studded.inputs[7])
        nt.links.new(studded.outputs[2], mul.inputs[6])
    else:
        nt.links.new(rgb.outputs[0], mul.inputs[6])
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(mul.outputs[2], em.inputs[0])
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


objs = [o for o in sc.objects if o.type == "MESH"]
for o in objs:
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    glow = o.name.startswith("Glow")  # (glow parts: flat colours, no shading - Neon in game)
    # (big pieces get a 1024 texture, small ones 512, glow 256 - a boss has ~30 pieces)
    big = o.name in ("Body", "Hips", "Spine", "Chest", "Head", "Tail1") or len(objs) <= 3
    res = 256 if glow and len(objs) > 3 else (512 if glow else (1024 if big else 512))
    img = bpy.data.images.new("T_" + o.name, res, res)
    for slot in o.material_slots:
        m = bake_mat(slot.material, not glow)
        n = m.node_tree.nodes.new("ShaderNodeTexImage")
        n.image = img
        m.node_tree.nodes.active = n
        slot.material = m
    sc.render.bake.margin = 6
    bpy.ops.object.bake(type="EMIT")
    img.filepath_raw = os.path.join(D, "tex_" + o.name + ".png")
    img.file_format = "PNG"
    img.save()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.fbx(filepath=os.path.join(D, "pet.fbx"), use_selection=True, apply_scale_options="FBX_SCALE_UNITS",
                         mesh_smooth_type="FACE", path_mode="STRIP", axis_forward="-Z", axis_up="Y")
print("DONE", [o.name for o in objs])
