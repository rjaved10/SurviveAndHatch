"""FLUX.1-schnell through the local ComfyUI API (127.0.0.1:8188).

python tools/flux.py <out.png> "<prompt>" [seed] [width] [height]
Prints the saved path. The model files live in ComfyUI/models (unet, clip, vae).
"""
import json
import sys
import time
import urllib.request

API = "http://127.0.0.1:8188"


def post(path, data):
    req = urllib.request.Request(API + path, json.dumps(data).encode(), {"Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req).read())


def get(path):
    return urllib.request.urlopen(API + path).read()


def run(out, prompt, seed=1, w=1024, h=1024):
    g = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "flux1-schnell.safetensors", "weight_dtype": "fp8_e4m3fn"}},
        "2": {"class_type": "DualCLIPLoader", "inputs": {"clip_name1": "t5xxl_fp16.safetensors", "clip_name2": "clip_l.safetensors", "type": "flux"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["2", 0]}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": "", "clip": ["2", 0]}},
        "6": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "7": {
            "class_type": "KSampler",
            "inputs": {
                "model": ["1", 0], "positive": ["4", 0], "negative": ["5", 0], "latent_image": ["6", 0],
                "seed": seed, "steps": 4, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0,
            },
        },
        "8": {"class_type": "VAEDecode", "inputs": {"samples": ["7", 0], "vae": ["3", 0]}},
        "9": {"class_type": "SaveImage", "inputs": {"images": ["8", 0], "filename_prefix": "sh"}},
    }
    pid = post("/prompt", {"prompt": g})["prompt_id"]
    t0 = time.time()
    while True:
        hist = json.loads(get("/history/" + pid))
        if pid in hist:
            st = hist[pid].get("status", {})
            if st.get("status_str") == "error":
                raise SystemExit("ComfyUI error: " + json.dumps(st)[:800])
            imgs = hist[pid]["outputs"]["9"]["images"]
            if imgs:
                im = imgs[0]
                data = get(f"/view?filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}")
                open(out, "wb").write(data)
                print(f"{out}  ({time.time() - t0:.0f}s)")
                return
        if time.time() - t0 > 900:
            raise SystemExit("timed out")
        time.sleep(2)


if __name__ == "__main__":
    a = sys.argv
    run(a[1], a[2], int(a[3]) if len(a) > 3 else 1, int(a[4]) if len(a) > 4 else 1024, int(a[5]) if len(a) > 5 else 1024)
