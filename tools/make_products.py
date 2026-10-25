"""Developer products through Open Cloud (the key in ROBLOX_API_KEY needs developer-product read + write on the game).

python tools/make_products.py list
python tools/make_products.py create "<Name>" <price> ["<description>"]   -> prints  <Name>\t<productId>
The key is only ever sent as the x-api-key header to apis.roblox.com (roblox_upload.api_key reads it).
"""
import json
import os
import sys
import urllib.error
import urllib.request
import uuid

sys.path.insert(0, os.path.dirname(__file__))
from roblox_upload import api_key  # noqa: E402

UNIVERSE = "10770594127"  # Survive & Hatch (group game)
API = f"https://apis.roblox.com/developer-products/v2/universes/{UNIVERSE}/developer-products"


def call(method, url, body=None, ctype=None):
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("x-api-key", api_key())
    if ctype:
        req.add_header("Content-Type", ctype)
    try:
        return json.loads(urllib.request.urlopen(req, timeout=60).read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {url.split('?')[0]} -> HTTP {e.code}: {e.read()[:400].decode(errors='replace')}")


def listing():
    out, cursor = [], ""
    while True:
        r = call("GET", API + "/creator?pageSize=50" + (f"&cursor={cursor}" if cursor else ""))
        out += r.get("developerProducts", [])
        cursor = r.get("nextPageCursor")
        if not cursor:
            return out


def create(name, price, desc=""):
    b = uuid.uuid4().hex
    fields = {"name": name, "description": desc or name, "price": str(price), "isForSale": "true"}
    body = "".join(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n" for k, v in fields.items())
    body = (body + f"--{b}--\r\n").encode()
    return call("POST", API, body, f"multipart/form-data; boundary={b}")


if __name__ == "__main__":
    if sys.argv[1] == "list":
        for p in listing():
            print(f"{p.get('name')}\t{p.get('productId')}\t{p.get('priceInformation') or p.get('price')}")
    elif sys.argv[1] == "create":
        r = create(sys.argv[2], int(sys.argv[3]), sys.argv[4] if len(sys.argv) > 4 else "")
        print(f"{sys.argv[2]}\t{r.get('productId')}")
