"""Model skill step 7: upload files to Roblox with Open Cloud (Assets API) and print the asset ids.

python tools/roblox_upload.py <file> [<file> ...]
  .fbx/.glb/.obj -> Model asset (Studio turns it into MeshParts); .png/.jpg -> Image asset
The key is read from the user environment variable ROBLOX_API_KEY and is only ever sent as the
x-api-key header to apis.roblox.com. It is never printed, logged or written anywhere.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
import uuid

# 2026-10-18: ROBLOX_API_KEY now holds the GROUP key (Brickbound Interactive) - everything is created as the
# group's, so the group-owned game can load it. (The old personal-account uploads were user 369252717.)
CREATOR_GROUP_ID = "759224582"
API = "https://apis.roblox.com/assets/v1"


def api_key():
    # (the saved user variable first: a shell opened before the key was changed still has the OLD one in its env)
    key = None
    if sys.platform == "win32":
        import winreg

        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                key = winreg.QueryValueEx(k, "ROBLOX_API_KEY")[0]
        except OSError:
            key = None
    key = key or os.environ.get("ROBLOX_API_KEY")
    if not key:
        raise SystemExit("ROBLOX_API_KEY is not set")
    return key


def call(method, url, key, body=None, ctype=None):
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("x-api-key", key)
    if ctype:
        req.add_header("Content-Type", ctype)
    try:
        return json.loads(urllib.request.urlopen(req, timeout=120).read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {url.split('?')[0]} -> HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")


def upload(path, key):
    ext = os.path.splitext(path)[1].lower()
    kind, mime = {
        ".fbx": ("Model", "model/fbx"),
        ".glb": ("Model", "model/gltf-binary"),
        ".obj": ("Model", "model/obj"),
        ".png": ("Image", "image/png"),
        ".jpg": ("Image", "image/jpeg"),
        ".mp3": ("Audio", "audio/mpeg"),
        ".ogg": ("Audio", "audio/ogg"),
    }[ext]
    name = "SH_" + os.path.splitext(os.path.basename(path))[0]
    meta = {
        "assetType": kind,
        "displayName": name[:50],
        "description": "Survive & Hatch asset",
        "creationContext": {"creator": {"groupId": CREATOR_GROUP_ID}},
    }
    b = uuid.uuid4().hex
    body = (
        f"--{b}\r\nContent-Disposition: form-data; name=\"request\"\r\nContent-Type: application/json\r\n\r\n"
        + json.dumps(meta)
        + f"\r\n--{b}\r\nContent-Disposition: form-data; name=\"fileContent\"; filename=\"{os.path.basename(path)}\"\r\n"
        f"Content-Type: {mime}\r\n\r\n"
    ).encode() + open(path, "rb").read() + f"\r\n--{b}--\r\n".encode()
    op = call("POST", API + "/assets", key, body, f"multipart/form-data; boundary={b}")
    op_id = op.get("operationId") or op.get("path", "").split("/")[-1]
    for _ in range(90):
        st = call("GET", f"{API}/operations/{op_id}", key)
        if st.get("done"):
            if "error" in st:
                raise SystemExit(f"{path}: {st['error']}")
            return kind, st["response"]["assetId"]
        time.sleep(2)
    raise SystemExit(f"{path}: timed out waiting for the upload")


if __name__ == "__main__":
    k = api_key()
    for p in sys.argv[1:]:
        kind, aid = upload(p, k)
        print(f"{os.path.basename(p)}\t{kind}\t{aid}")
