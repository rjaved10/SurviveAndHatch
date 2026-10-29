"""python tread_studio_sa.py <baked dir with pet.json + sa_upload.txt> <LvN>  -> prints Luau (run in Studio Edit)
(the BLOCK-BUILT treadmills, treads_v2/make_treads.py + sa_bake.py: like tread_studio.py, but each non-glow part gets a
SurfaceAppearance - colour + stud normal map + the matte roughness map)
Builds ReplicatedStorage.V17Assets.TreadKits.<LvN> from a Claude Design treadmill (treadmills/LvNN.js, TREADMILL_BRIEF.md):
one Model, every part a MeshPart (Glow* = Neon), pivot at the design origin (ground under the treadmill pivot),
1 design unit = 1 stud; FX attribute = its fx() list. Treadmill.luau clones it for that level."""
import json
import os
import sys

d, key = sys.argv[1], sys.argv[2]
info = json.load(open(os.path.join(d, "pet.json"), encoding="utf-8"))
ids = {}
for line in open(os.path.join(d, "sa_upload.txt"), encoding="utf-8"):
    f = line.strip().split("\t")
    if len(f) == 3:
        ids[f[0]] = f[2]
tex = {k[4:-4]: v for k, v in ids.items() if k.startswith("tex_")}
nrm = {k[4:-4]: v for k, v in ids.items() if k.startswith("nrm_")}
bmin, bmax = info["bodyMin"], info["bodyMax"]


def lv(v):
    return "Vector3.new(%s)" % ", ".join("%.4f" % x for x in v)


print('''local IS = game:GetService("InsertService")
local assets = game.ReplicatedStorage.V17Assets
local kits = assets:FindFirstChild("TreadKits")
if not kits then
	kits = Instance.new("Folder")
	kits.Name = "TreadKits"
	kits.Parent = assets
end
local src = IS:LoadAsset(%s)
local mesh = {}
for _, p in ipairs(src:GetDescendants()) do if p:IsA("MeshPart") then mesh[p.Name] = p end end
local TEX = {%s}
local NRM = {%s}
local GLOW = {%s}
local dMin, dMax = %s, %s
-- (the body comes in golem-style CHUNKS - each with its own texture: their joint box stands in for the one Body)
local lo, hi = Vector3.one * 1e9, -Vector3.one * 1e9
for nm, p in pairs(mesh) do
	if not GLOW[nm] then
		lo, hi = lo:Min(p.Position - p.Size / 2), hi:Max(p.Position + p.Size / 2)
	end
end
local body = { Size = hi - lo, Position = (lo + hi) / 2 }
local s0 = body.Size.Y / (dMax.Y - dMin.Y)
-- (Roblox loads the FBX turned 180 degrees round Y: turn it back, then design v sits at off + v * s0)
local R = CFrame.Angles(0, math.pi, 0)
local c = (dMin + dMax) / 2
local off = R * (body.Position - Vector3.new(-c.X, c.Y, -c.Z) * s0)
for _, p in pairs(mesh) do p.CFrame = R * p.CFrame end
local function W(v) return off + v * s0 end
local m = Instance.new("Model")
m.Name = "%s"
local n = 0
for nm, p in pairs(mesh) do
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
	if GLOW[nm] then
		local h = GLOW[nm]
		p.Material = Enum.Material.Neon
		p.Color = Color3.fromRGB(tonumber(h:sub(1, 2), 16), tonumber(h:sub(3, 4), 16), tonumber(h:sub(5, 6), 16))
		p.TextureID = ""
		p.CastShadow = false
	else
		p.Material = Enum.Material.SmoothPlastic
		p.Color = Color3.new(1, 1, 1)
		p.TextureID = ""
		local sa = Instance.new("SurfaceAppearance")
		sa.ColorMap = TEX[nm] or ""
		sa.NormalMap = NRM[nm] or ""
		sa.RoughnessMap = "rbxassetid://83260921139178" -- (matte)
		sa.Parent = p
	end
	p.Parent = m
	n += 1
end
-- (no PrimaryPart: WorldPivot = the design origin = the treadmill's ground point under its pivot)
m.WorldPivot = CFrame.new(W(Vector3.zero))
m:PivotTo(CFrame.new())
m:ScaleTo(1 / s0) -- (1 design unit = 1 stud)
local kit = m
kit:SetAttribute("FX", [==[%s]==])
kit:SetAttribute("BlockKit", true) -- (treads_v2: block-built)
local old = kits:FindFirstChild(kit.Name)
if old then old:Destroy() end
kit.Parent = kits
src:Destroy()
local _, sz = kit:GetBoundingBox()
return kit.Name .. ": " .. n .. " parts, size " .. tostring(sz)''' % (
    ids["pet.fbx"],
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in tex.items()),
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in nrm.items()),
    ", ".join('["%s"] = "%s"' % (k, v) for k, v in info["glow"].items()),
    lv(bmin), lv(bmax), key,
    json.dumps(info.get("fx", []), separators=(",", ":"))))
