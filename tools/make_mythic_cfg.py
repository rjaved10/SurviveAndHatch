"""Uploads + bake info + joints -> the Luau config for tools/apply_dragons_v8.luau (the new mythics, with moving parts).
python tools/make_mythic_cfg.py <kit.json> <bake dir> <ids.txt> <out.luau>
ids.txt lines: Pet_X <model id> <texture id>       bake dir: <bake dir>/Pet_X/Pet_X.json (per-group centres)
"""
import json
import os
import sys


def f3(v):
    return "{ %.4f, %.4f, %.4f }" % tuple(v)


def main(kit_path, bake, ids_path, out):
    kit = json.load(open(kit_path))
    lines = ["_G.SH_DRAGONS = {"]
    for line in open(ids_path):
        if not line.strip():
            continue
        name, model, tex = line.split()
        info = json.load(open(os.path.join(bake, name, name + ".json")))
        k = kit[name]
        cents = ", ".join("%s = %s" % (g, f3(v["center"])) for g, v in info.items() if not g.startswith("_"))
        mv = []
        for g, m in k.get("moves", {}).items():
            mv.append("%s = { joint = %s, axis = %s, amp = %.4f, speed = %.3f, phase = %.3f, walk = %.4f, spin = %.3f }"
                      % (g, f3(m["joint"]), f3(m["axis"]), m["amp"], m["speed"], m["phase"], m["walk"], m["spin"]))
        lines.append("\t%s = {" % name)
        lines.append("\t\tmodel = %s, tex = %s, glow = %s," % (model, tex, f3(k["glow"])))
        lines.append("\t\tcenters = { %s }," % cents)
        lines.append("\t\tmoves = {\n%s\n\t\t}," % ",\n".join("\t\t\t" + x for x in mv))
        lines.append("\t},")
    lines.append("}")
    open(out, "w").write("\n".join(lines) + "\n")
    print("wrote", out)


if __name__ == "__main__":
    main(*sys.argv[1:5])
