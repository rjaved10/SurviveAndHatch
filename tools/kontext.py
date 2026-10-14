"""FLUX.1 Kontext (dev, fp8) through the local ComfyUI API (127.0.0.1:8188): edit / restyle from REFERENCE images.
Unlike tools/flux.py (text only), this keeps the characters in your pictures (e.g. the real bacon-hair avatar and
the game's bosses rendered in Studio) and redraws them as the prompt says.

python tools/kontext.py <out.png> "<prompt>" <ref1.png> [ref2.png ...] [--seed N] [--steps 20] [--guidance 2.5]
                        [--size 1024]
Several references are each fed in as their own reference latent (the output size follows the first one, squared
to --size). Model: models/diffusion_models/flux1-dev-kontext_fp8_scaled.safetensors (+ the FLUX clip_l / t5 / ae).
"""
import json
import os
import sys
import time
import urllib.request
import uuid

API = "http://127.0.0.1:8188"


def post(path, data):
    req = urllib.request.Request(API + path, json.dumps(data).encode(), {"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req).read())


def upload(path):
    """send a reference image to ComfyUI's input folder; returns the name it was saved under"""
    b = uuid.uuid4().hex
    name = "kref_" + uuid.uuid4().hex[:8] + os.path.splitext(path)[1]
    body = (
        f"--{b}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{name}\"\r\n"
        f"Content-Type: image/png\r\n\r\n"
    ).encode() + open(path, "rb").read() + f"\r\n--{b}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n--{b}--\r\n".encode()
    req = urllib.request.Request(API + "/upload/image", body, {"Content-Type": f"multipart/form-data; boundary={b}"})
    return json.loads(urllib.request.urlopen(req).read())["name"]


def run(out, prompt, refs, seed=1, steps=20, guidance=2.5, size=1024):
    g = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "flux1-dev-kontext_fp8_scaled.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "DualCLIPLoader", "inputs": {"clip_name1": "t5xxl_fp16.safetensors", "clip_name2": "clip_l.safetensors", "type": "flux"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
    }
    cond = ["4", 0]
    first_latent = None
    for i, r in enumerate(refs):
        name = upload(r)
        n = 10 + i * 4
        g[str(n)] = {"class_type": "LoadImage", "inputs": {"image": name}}
        g[str(n + 1)] = {"class_type": "FluxKontextImageScale", "inputs": {"image": [str(n), 0]}}
        g[str(n + 2)] = {"class_type": "VAEEncode", "inputs": {"pixels": [str(n + 1), 0], "vae": ["3", 0]}}
        g[str(n + 3)] = {"class_type": "ReferenceLatent", "inputs": {"conditioning": cond, "latent": [str(n + 2), 0]}}
        cond = [str(n + 3), 0]
        first_latent = first_latent or [str(n + 2), 0]
    g["5"] = {"class_type": "FluxGuidance", "inputs": {"conditioning": cond, "guidance": guidance}}
    g["6"] = {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["4", 0]}}
    g["7"] = {"class_type": "EmptySD3LatentImage", "inputs": {"width": size, "height": size, "batch_size": 1}}
    g["8"] = {
        "class_type": "KSampler",
        "inputs": {
            "model": ["1", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
            "seed": seed, "steps": steps, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0,
        },
    }
    g["9"] = {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}}
    g["99"] = {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "kontext"}}
    t0 = time.time()
    pid = post("/prompt", {"prompt": g})["prompt_id"]
    while True:
        h = json.loads(urllib.request.urlopen(f"{API}/history/{pid}").read())
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error":
                raise SystemExit("ComfyUI error: " + json.dumps(st.get("messages", []))[:1500])
            imgs = h[pid]["outputs"]["99"]["images"]
            im = imgs[0]
            data = urllib.request.urlopen(
                f"{API}/view?filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}"
            ).read()
            open(out, "wb").write(data)
            print(f"{out}  ({time.time() - t0:.0f}s)")
            return
        time.sleep(2)


if __name__ == "__main__":
    a = sys.argv[1:]
    opts = {}
    pos = []
    i = 0
    while i < len(a):
        if a[i].startswith("--"):
            opts[a[i][2:]] = a[i + 1]
            i += 2
        else:
            pos.append(a[i])
            i += 1
    out, prompt, refs = pos[0], pos[1], pos[2:]
    run(out, prompt, refs, int(opts.get("seed", 1)), int(opts.get("steps", 20)), float(opts.get("guidance", 2.5)),
        int(opts.get("size", 1024)))
