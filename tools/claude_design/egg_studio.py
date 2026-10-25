"""python egg_studio.py <game dir with pet.json + upload.txt> <EggKey> [height]  -> prints Luau (run in Studio Edit)
Builds ReplicatedStorage.V17Assets.Eggs3D.Egg_<EggKey> from a Claude Design egg (tools/claude_design/eggs/<Key>.js):
Shell = the textured Body mesh (EggVisual uses it as the egg), Glow = the Neon glow mesh, pivot at the bottom centre
(EggVisual.Build expects that), FX + BodyDesignH + RootDesign for EggVisual.DesignFX. The ORIGINAL egg model is kept
as ServerStorage.Backup_Egg_<EggKey> (never overwritten by a later design)."""
import json
import os
import sys

d, key = sys.argv[1], sys.argv[2]
height = float(sys.argv[3]) if len(sys.argv) > 3 else 2.7
# (also builds the disaster EMERGENCE SITES: egg_studio.py <dir> <Key> <height> EmergeSites Site_)
folder = sys.argv[4] if len(sys.argv) > 4 else "Eggs3D"
prefix = sys.argv[5] if len(sys.argv) > 5 else "Egg_"
info = json.load(open(os.path.join(d, "pet.json"), encoding="utf-8"))
ids = {}
# (BLOCK-BUILT eggs - eggs_v2 + sa_bake: sa_upload.txt has the colour + stud NORMAL maps -> a SurfaceAppearance per part)
SA = os.path.exists(os.path.join(d, "sa_upload.txt"))
for line in open(os.path.join(d, "sa_upload.txt" if SA else "upload.txt"), encoding="utf-8"):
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
local e3 = assets:FindFirstChild("%s")
if not e3 then
	e3 = Instance.new("Folder")
	e3.Name = "%s"
	e3.Parent = assets
end
local src = IS:LoadAsset(%s)
local mesh = {}
for _, d in ipairs(src:GetDescendants()) do if d:IsA("MeshPart") then mesh[d.Name] = d end end
local TEX = {%s}
local NRM = {%s}
local GLOW = {%s}
local body = mesh.Body
local dMin, dMax = %s, %s
local s0 = body.Size.Y / (dMax.Y - dMin.Y)
-- (Roblox loads the FBX turned 180 degrees round Y: turn it back, then design v sits at off + v * s0)
local R = CFrame.Angles(0, math.pi, 0)
local c = (dMin + dMax) / 2
local off = R * (body.Position - Vector3.new(-c.X, c.Y, -c.Z) * s0)
for _, p in pairs(mesh) do p.CFrame = R * p.CFrame end
local m = Instance.new("Model")
m.Name = "%s%s"
for nm, p in pairs(mesh) do
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
	if GLOW[nm] then
		local h = GLOW[nm]
		p.Name = "Glow"
		p.Material = Enum.Material.Neon
		p.Color = Color3.fromRGB(tonumber(h:sub(1, 2), 16), tonumber(h:sub(3, 4), 16), tonumber(h:sub(5, 6), 16))
		p.TextureID = ""
		p.CastShadow = false
		if NRM.Body and TEX[nm] then -- (block-built: the glow keeps ALL its colours - rainbow, pink eyes - as an
			-- EMISSIVE SurfaceAppearance; Neon paints one flat colour and ignores the texture)
			p.Material = Enum.Material.SmoothPlastic
			p.Color = Color3.new(1, 1, 1)
			local sa = Instance.new("SurfaceAppearance")
			sa.ColorMap = TEX[nm]
			pcall(function()
				sa.EmissiveMaskContent = Content.fromUri(TEX[nm])
				sa.EmissiveStrength = 3
			end)
			sa.Parent = p
		end
	else
		p.Name = (nm == "Body") and "Shell" or nm
		p.Material = Enum.Material.SmoothPlastic
		p.Color = Color3.new(1, 1, 1)
		if NRM[nm] then -- (block-built: colour + stud normal map + matte, like the pets)
			p.TextureID = ""
			local sa = Instance.new("SurfaceAppearance")
			sa.ColorMap = TEX[nm] or ""
			sa.NormalMap = NRM[nm]
			sa.RoughnessMap = "rbxassetid://83260921139178"
			sa.Parent = p
		else
			p.TextureID = TEX[nm] or ""
		end
	end
	p.Parent = m
end
m.PrimaryPart = m:FindFirstChild("Shell")
local cf, size = m:GetBoundingBox()
local bottom = Vector3.new(cf.Position.X, cf.Position.Y - size.Y / 2, cf.Position.Z)
m.WorldPivot = CFrame.new(bottom)
m:SetAttribute("RootDesign", (bottom - off) / s0)
m:PivotTo(CFrame.new())
m:ScaleTo(%.3f / size.Y)
m:SetAttribute("BodyDesignH", %.4f)
m:SetAttribute("FX", [==[%s]==])
local old = e3:FindFirstChild(m.Name)
if old then
	if game.ServerStorage:FindFirstChild("Backup_" .. m.Name) or old:GetAttribute("RootDesign") then
		old:Destroy()
	else
		old.Name = "Backup_" .. m.Name
		old.Parent = game.ServerStorage
	end
end
m.Parent = e3
src:Destroy()
local _, s2 = m:GetBoundingBox()
return m.Name .. " size " .. tostring(s2)''' % (
    folder, folder, ids["pet.fbx"],
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in tex.items()),
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in nrm.items()),
    ", ".join('["%s"] = "%s"' % (k, v) for k, v in info["glow"].items()),
    lv(bmin), lv(bmax), prefix, key, height, bmax[1] - bmin[1],
    json.dumps(info.get("fx", []), separators=(",", ":"))))
