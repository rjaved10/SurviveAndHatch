"""python mut_skins.py preview <Name> [<Name> ...]   -> renders Models/NewPets/v2/_mut/<Name>_<Mut>.png (for a look)
   python mut_skins.py build [<Name> ...]          -> recolours + uploads every pet's textures, writes src/shared/MutSkins.luau
MUTATION SKINS (owner 2026-10-25: "void and rainbow skins should be unique in their own way and same with gold it just
looks off"): each block-built pet part's baked colour texture (tex_<Part>.png, glow parts left alone) is recoloured:
  GOLDEN  - luminance -> a dark gold / gold / cream-gold ramp: metallic gold, shading + face kept
  VOID    - luminance -> black-purple / violet ramp, with a starfield sprinkled through it
  RAINBOW - diagonal rainbow bands over the pet's own light and shade
The game swaps them in at runtime (SurfaceAppearance.ColorMapContent - no EditableImage needed): MutSkins.luau maps
each ORIGINAL texture's asset id to its { Golden, Void, Rainbow } ids. Uploads are resumable (mut_upload.txt per pet)."""
import colorsys
import glob
import os
import re
import shutil
import subprocess
import sys
import time

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.abspath(os.path.join(HERE, "..", ".."))
V2 = os.path.join(os.path.expanduser("~"), "Desktop", "SurviveAndHatch", "Models", "NewPets", os.environ.get("MUT_PETS", "game"))  # (the golem-style re-bakes live in game/ since 2026-10-28)
BLENDER = r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
UPLOAD = os.path.join(PROJ, "tools", "roblox_upload.py")
OUT = os.path.join(PROJ, "src", "shared", "MutSkins.luau")
MUTS = ["Golden", "Void", "Rainbow"]
GOLD = np.array([[0.36, 0.17, 0.0], [1.0, 0.70, 0.10], [1.0, 0.98, 0.78]])
VOID = np.array([[0.015, 0.0, 0.05], [0.20, 0.05, 0.40], [0.78, 0.45, 1.0]])


def ramp(t, stops):
    t = t[..., None]
    lo = stops[0] + (stops[1] - stops[0]) * np.clip(t / 0.5, 0, 1)
    hi = stops[1] + (stops[2] - stops[1]) * np.clip((t - 0.5) / 0.5, 0, 1)
    return np.where(t < 0.5, lo, hi)


def recolour(src, mut):
    im = Image.open(src).convert("RGBA")
    a = np.asarray(im).astype(np.float32) / 255
    rgb, alpha = a[..., :3], a[..., 3:]
    L = 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]
    t = np.clip((L - 0.04) * 1.25, 0, 1)
    h, w = L.shape
    if mut == "Golden":
        # (contrast pushed: deep orange-gold shadows, bright cream highlights - reads as shiny metal)
        tg = np.clip((t - 0.5) * 1.35 + 0.55, 0, 1)
        out = ramp(tg, GOLD)
    elif mut == "Void":
        out = ramp(np.clip(t * 0.8, 0, 1) ** 1.2, VOID)
        rng = np.random.default_rng(1234)
        # a soft nebula: blobs of blue and magenta drifting through the dark
        yy, xx = np.mgrid[0:h, 0:w] / max(h, w)
        neb = 0.5 + 0.5 * np.sin(xx * 9.0 + np.sin(yy * 7.0) * 2.0) * np.cos(yy * 8.0 + np.cos(xx * 5.0) * 2.0)
        out = out + np.stack([neb * 0.10, neb * 0.0, neb * 0.16], -1) * (1 - t[..., None])
        stars = rng.random((h, w)) < 0.012
        s = rng.uniform(0.7, 1, (h, w))
        tint = rng.random((h, w)) < 0.4
        star = np.stack([np.where(tint, s * 0.85, s), np.where(tint, s * 0.6, s * 0.92), np.ones_like(s)], -1)
        out[stars] = star[stars]
    else:
        # RAINBOW: a bright, slightly pearly base - the game cycles it through the rainbow while it lives
        # (SurfaceAppearance.Color tints it), so a pale base takes every colour cleanly
        v = 0.55 + 0.45 * t
        out = np.stack([v, v, v], -1)
    res = np.concatenate([np.clip(out, 0, 1), alpha], -1)
    return Image.fromarray((res * 255 + 0.5).astype(np.uint8), "RGBA")


def _hsv_to_rgb(hsv):
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, tt = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    choices = [(v, tt, p), (q, v, p), (p, v, tt), (p, q, v), (tt, p, v), (v, p, q)]
    r = np.select([i == k for k in range(6)], [c[0] for c in choices])
    g = np.select([i == k for k in range(6)], [c[1] for c in choices])
    b = np.select([i == k for k in range(6)], [c[2] for c in choices])
    return np.stack([r, g, b], -1)


def parts(d):
    return sorted(p for p in glob.glob(os.path.join(d, "tex_*.png")) if not os.path.basename(p).startswith("tex_Glow"))


def preview(names):
    out = os.path.join(V2, "_mut")
    os.makedirs(out, exist_ok=True)
    for n in names:
        d = os.path.join(V2, n)
        for mut in MUTS:
            tmp = os.path.join(out, "_tmp_" + n)
            shutil.rmtree(tmp, ignore_errors=True)
            shutil.copytree(d, tmp)
            for p in parts(d):
                recolour(p, mut).save(os.path.join(tmp, os.path.basename(p)))
            png = os.path.join(out, "%s_%s.png" % (n, mut))
            subprocess.run([BLENDER, "-b", "-P", os.path.join(HERE, "icon_render.py"), "--", tmp, png, "384"], capture_output=True)
            shutil.rmtree(tmp, ignore_errors=True)
            print(n, mut, "ok" if os.path.exists(png) else "RENDER FAILED")


def upload(cwd, files, attempts=6):
    lines = []
    for i in range(attempts):
        r = subprocess.run([sys.executable, UPLOAD] + files, cwd=cwd, capture_output=True, text=True)
        lines = [l for l in r.stdout.splitlines() if l.strip()]
        if len(lines) >= len(files):
            return lines
        time.sleep(20 * (i + 1))
    return lines


def build(names):
    names = names or sorted(n for n in os.listdir(V2) if os.path.exists(os.path.join(V2, n, "sa_upload.txt")))
    table = {}
    if os.path.exists(OUT):  # keep what's done
        for orig, g, v, r in re.findall(r'\["(\d+)"\] = \{ Golden = "(\d*)", Void = "(\d*)", Rainbow = "(\d*)" \}', open(OUT, encoding="utf-8").read()):
            table[orig] = {"Golden": g, "Void": v, "Rainbow": r}
    for n in names:
        d = os.path.join(V2, n)
        orig = dict(re.findall(r"^(tex_[^\t]+)\tImage\t(\d+)", open(os.path.join(d, "sa_upload.txt"), encoding="utf-8").read(), re.M))
        md = os.path.join(d, "mut")
        os.makedirs(md, exist_ok=True)
        done = {}
        up = os.path.join(md, "mut_upload.txt")
        if os.path.exists(up):
            done = dict(re.findall(r"^([^\t]+)\tImage\t(\d+)", open(up, encoding="utf-8").read(), re.M))
        todo = []
        for p in parts(d):
            base = os.path.basename(p)
            for mut in MUTS:
                fn = "%s_%s" % (mut, base)
                if fn not in done:
                    recolour(p, mut).save(os.path.join(md, fn))
                    todo.append(fn)
        for i in range(0, len(todo), 8):  # (small batches: a 429 only costs a few)
            got = upload(md, todo[i:i + 8])
            with open(up, "a", encoding="utf-8") as f:
                for l in got:
                    f.write(l + "\n")
                    m = re.match(r"^([^\t]+)\tImage\t(\d+)", l)
                    if m:
                        done[m.group(1)] = m.group(2)
        for p in parts(d):
            base = os.path.basename(p)
            if base in orig:
                table[orig[base]] = {mut: done.get("%s_%s" % (mut, base), "") for mut in MUTS}
        print(n, "parts", len(parts(d)), "uploaded", sum(1 for k in done), flush=True)
        if not os.environ.get("MUT_NO_WRITE"):  # (parallel uploaders: only the final pass writes the table)
            write(table)
    if os.environ.get("MUT_NO_WRITE"):
        return
    write(table)
    print("WROTE", len(table))


def write(table):
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("-- GENERATED by tools/claude_design/mut_skins.py - each block-built pet texture's MUTATION versions\n")
        f.write("-- ([original ColorMap asset id] = { Golden, Void, Rainbow } asset ids). ClientFX / ClientUI swap them in.\n")
        f.write("return {\n")
        for k in sorted(table):
            v = table[k]
            f.write('\t["%s"] = { Golden = "%s", Void = "%s", Rainbow = "%s" },\n' % (k, v["Golden"], v["Void"], v["Rainbow"]))
        f.write("}\n")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "preview":
        preview(sys.argv[2:])
    elif cmd == "build":
        build(sys.argv[2:])
    else:
        print(__doc__)
