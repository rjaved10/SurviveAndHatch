"""python tools/claude_design/disaster_entry.py <Key> <Models/Disasters folder> '<mesh ids json>' "<comment>"
Writes (or replaces) that stage's entry in Guardians.luau NEW_DISASTERS from the baked model (pet.obj sizes +
centres, sa_upload.txt textures) and the mesh ids Studio read from the templates (SHMeshes.Dis_<Key>)."""
import json
import os
import re
import sys

key, folder, mesh, comment = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]), sys.argv[4]
SC = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0  # (optional: scale the whole disaster up - e.g. to an old model's size)
d = os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models", "Disasters", folder)
ren = {"GlowBody": "BodyGlow", "GlowSpin": "SpinGlow", "GlowScythe": "ScytheGlow"}
tex = {}
for line in open(os.path.join(d, "sa_upload.txt"), encoding="utf-8"):
    f = line.strip().split("\t")
    if len(f) == 3 and f[0].startswith("tex_"):
        tex[ren.get(f[0][4:-4], f[0][4:-4])] = f[2]
box, cur = {}, None
for line in open(os.path.join(d, "pet.obj"), encoding="utf-8"):
    if line.startswith("o "):
        cur = ren.get(line[2:].strip(), line[2:].strip())
        box[cur] = [[1e9] * 3, [-1e9] * 3]
    elif line.startswith("v ") and cur:
        v = [float(x) for x in line.split()[1:4]]
        for i in range(3):
            box[cur][0][i] = min(box[cur][0][i], v[i])
            box[cur][1][i] = max(box[cur][1][i], v[i])
meta = json.load(open(os.path.join(d, "boss.json"), encoding="utf-8"))
g = lambda v: "%g" % round(v, 3)
height = math_h = meta["max"][1] * SC
e = "\t\t%s = { -- %s\n\t\t\tHeight = %s,\n\t\t\tRadius = 8,\n\t\t\tParts = {\n" % (key, comment, g(height))
bones = {b["name"]: b["pos"] for b in meta["bones"]}
LIMB = {"WingL": "WingN", "WingR": "WingP", "Scythe": "Scythe", "ScytheGlow": "Scythe"} # (the queen bee's wings: limbs that buzz - Guardians limbPose)
for k in ["Body", "BodyGlow", "WingL", "WingR", "Scythe", "ScytheGlow", "Spin", "SpinGlow"]:
    if k not in box:
        continue
    lo, hi = box[k]
    e += '\t\t\t\t{\n\t\t\t\t\tName = "%s",\n\t\t\t\t\tMesh = "rbxassetid://%s",\n\t\t\t\t\tTex = "rbxassetid://%s",\n' % (k, mesh[k], tex[k])
    e += "\t\t\t\t\tSize = Vector3.new(%s),\n\t\t\t\t\tCentre = Vector3.new(%s),\n" % (
        ", ".join(g((hi[i] - lo[i]) * SC) for i in range(3)), ", ".join(g((hi[i] + lo[i]) / 2 * SC) for i in range(3)))
    if "Glow" in k:
        e += "\t\t\t\t\tGlow = true,\n"
    if k in LIMB and LIMB[k] in bones or k in LIMB and k in bones:
        j, c = bones.get(k, bones.get(LIMB[k])), [(hi[i] + lo[i]) / 2 for i in range(3)]
        # the joint in the part's own space = game coords (the meshes load turned half round: x, z flipped)
        e += '\t\t\t\t\tLimb = "%s",\n\t\t\t\t\tJoint = Vector3.new(%s),\n' % (LIMB[k], ", ".join(g(v * SC) for v in [-j[0] + c[0], j[1] - c[1], -j[2] + c[2]]))
    e += "\t\t\t\t},\n"
e += "\t\t\t},\n\t\t},\n"
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "server", "GameServer", "Guardians.luau")
s = open(p, encoding="utf-8").read()
m = re.search(r"\t\t%s = \{.*?\n\t\t\t\},\n\t\t\},\n" % key, s, re.S)
if m:
    s = s[:m.start()] + e + s[m.end():]
else:
    s = s.replace("\t}\n\tif dTemplates then", e + "\t}\n\tif dTemplates then", 1)
open(p, "w", encoding="utf-8").write(s)
print("wrote", key, "replaced" if m else "added")
