"""Shop v5 art -> upload-ready PNGs: icons keyed off magenta, trimmed and centred (512 px);
backgrounds resized (768 x 576). Writes into <out_dir> (served to Studio for upload_image).
python tools/prep_shop_v5.py <src_dir> <out_dir>
"""
import os
import subprocess
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
for f in sorted(os.listdir(src)):
    if not f.endswith(".png"):
        continue
    name = f[:-4]
    dst = os.path.join(out, "v5_" + name + ".png")
    if name.startswith("bg_"):
        Image.open(os.path.join(src, f)).convert("RGB").resize((768, 576), Image.LANCZOS).save(dst)
        continue
    keyed = os.path.join(out, "_k_" + f)
    subprocess.run([sys.executable, os.path.join(here, "key_magenta.py"), os.path.join(src, f), keyed], check=True)
    im = Image.open(keyed).convert("RGBA")
    bb = im.getbbox()
    im = im.crop(bb)
    w, h = im.size
    s = max(w, h)
    c = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    c.paste(im, ((s - w) // 2, (s - h) // 2))
    c.resize((512, 512), Image.LANCZOS).save(dst)
    os.remove(keyed)
    print(name, bb)
