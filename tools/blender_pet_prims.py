"""Low-poly faceted pet primitives with rounded raised studs (the reference's style), 1x1x1 each.
blender -b -P tools/blender_pet_prims.py -- <out_dir>
Writes Ball, BallStud, Cyl, CylStud, Box, BoxStud, Wedge .fbx (flat-shaded, Roblox axes: built in
Roblox coords then mapped (x, y, z) -> (x, -z, y) so the -Z forward / Y up FBX export maps back).
Ball  = jittered icosphere (the chunky faceted look); Cyl = 8-sided along X (like a Roblox Cylinder);
Wedge = like a Roblox WedgePart (full bottom, back face at +Z, slope down to the front).
The *Stud versions scatter small rounded square studs over the surface, sitting on it.
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

OUT = os.path.abspath(sys.argv[sys.argv.index("--") + 1:][0])
os.makedirs(OUT, exist_ok=True)
P = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # roblox -> blender


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def base_ball(rng):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.5)
    for v in bm.verts:
        v.co *= 1 + rng.uniform(-0.05, 0.05)
    return bm


def base_cyl():
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.5, radius2=0.5, depth=1.0)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "Y"))
    return bm  # axis along Blender X = Roblox X


def base_box():
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.08, segments=1, affect="EDGES")
    return bm


def base_wedge():
    bm = bmesh.new()
    # roblox coords: bottom y=-0.5 full; back face z=+0.5 full height; slope from (y=.5,z=.5) to (y=-.5,z=-.5)
    R = [(-0.5, -0.5, -0.5), (0.5, -0.5, -0.5), (0.5, -0.5, 0.5), (-0.5, -0.5, 0.5), (-0.5, 0.5, 0.5), (0.5, 0.5, 0.5)]
    vs = [bm.verts.new(P @ Vector(r)) for r in R]
    for f in ((0, 1, 2, 3), (3, 2, 5, 4), (0, 4, 5, 1), (0, 3, 4), (1, 5, 2)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def add_studs(bm, n, size, rng, skip_axis=None):
    """rounded square studs on random faces, sitting flat on each face (raised a little)"""
    bm.faces.ensure_lookup_table()
    faces = [f for f in bm.faces if f.calc_area() > 0.004]
    if skip_axis is not None:  # no studs on the flat caps of the cylinder
        faces = [f for f in faces if abs(f.normal[skip_axis]) < 0.7]
    rng.shuffle(faces)
    stud = bmesh.new()
    bmesh.ops.create_cube(stud, size=1.0)
    bmesh.ops.bevel(stud, geom=list(stud.edges), offset=0.22, segments=2, affect="EDGES")
    placed = []
    for f in faces:
        if len(placed) >= n:
            break
        c = f.calc_center_median()
        if any((c - p).length < size * 2.2 for p in placed):
            continue
        placed.append(c.copy())
        nrm = f.normal
        rot = nrm.to_track_quat("Z", "Y").to_matrix().to_4x4()
        rot = rot @ Matrix.Rotation(rng.uniform(0, math.pi), 4, "Z")
        m = Matrix.Translation(c + nrm * size * 0.18) @ rot @ Matrix.Diagonal((size, size, size * 0.45, 1))
        tmp = stud.copy()
        bmesh.ops.transform(tmp, matrix=m, verts=tmp.verts)
        me = bpy.data.meshes.new("s")
        tmp.to_mesh(me)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
        tmp.free()
    stud.free()


def finish(bm, name):
    # fit the result to exactly 1x1x1 around the origin
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    c = Vector(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, (max(zs) + min(zs)) / 2))
    sx, sy, sz = max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs)
    for v in bm.verts:
        v.co = Vector(((v.co.x - c.x) / sx, (v.co.y - c.y) / sy, (v.co.z - c.z) / sz))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False  # flat, faceted
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.export_scene.fbx(filepath=os.path.join(OUT, name + ".fbx"), use_selection=True,
                             apply_scale_options="FBX_SCALE_UNITS", mesh_smooth_type="FACE",
                             axis_forward="-Z", axis_up="Y")
    print("PRIM", name, len(me.polygons) * 2)
    bpy.data.objects.remove(o)


for name, make, studs in (("Ball", base_ball, 0), ("BallStud", base_ball, 14), ("Cyl", base_cyl, 0),
                          ("CylStud", base_cyl, 8), ("Box", base_box, 0), ("BoxStud", base_box, 10),
                          ("Wedge", base_wedge, 0)):
    reset()
    rng = random.Random(42)
    bm = make(rng) if make is base_ball else make()
    if studs:
        add_studs(bm, studs, 0.11, rng, skip_axis=0 if make is base_cyl else None)
    finish(bm, name)
