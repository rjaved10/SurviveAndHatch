"""python pen_studio_sa.py <baked kit dir (sa_bake + sa_upload.txt)> <ThemeKey>  -> prints Luau (run in Studio Edit)
(the BLOCK-BUILT kits, pens_v2/make_pens.py: like pen_studio.py, but each part gets a SurfaceAppearance - colour +
stud normal map + a matte roughness map - and the kit has two more pieces: Pad (x 58) and SignFrame (x 74))
Builds ReplicatedStorage.V17Assets.PenKits.<ThemeKey> from a Claude Design pen kit (tools/claude_design/pens/*.js,
PEN_BRIEF.md): four Models - Post, Rail, Arch, Pillar - each its MeshPart (+ its Neon glow), pivot at the piece's
design origin on the ground (Post x 0, Rail x 8, Arch x 24, Pillar x 40), scaled so 1 design unit = 1 stud.
Pens.luau snaps them round a pen (the Rail is stretched along X to each fence panel's length)."""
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
local kits = assets:FindFirstChild("PenKits")
if not kits then
	kits = Instance.new("Folder")
	kits.Name = "PenKits"
	kits.Parent = assets
end
local src = IS:LoadAsset(%s)
local mesh = {}
for _, p in ipairs(src:GetDescendants()) do if p:IsA("MeshPart") then mesh[p.Name] = p end end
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
local function W(v) return off + v * s0 end
local kit = Instance.new("Folder")
kit.Name = "%s"
local PIECES = { Post = { "Body", Vector3.new(0, 0, 0) }, Rail = { "Rail", Vector3.new(8, 0, 0) },
	Arch = { "Arch", Vector3.new(24, 0, 0) }, Pillar = { "Pillar", Vector3.new(40, 0, 0) },
	Pad = { "Pad", Vector3.new(58, 0, 0) }, SignFrame = { "SignFrame", Vector3.new(74, 0, 0) } }
local made = {}
for piece, pdef in pairs(PIECES) do
	local m = Instance.new("Model")
	m.Name = piece
	for _, nm in ipairs({ pdef[1], "Glow" .. pdef[1] }) do
		local p = mesh[nm]
		if p then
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
			p.Name = (nm == pdef[1]) and "Mesh" or "Glow"
			p.Parent = m
		end
	end
	if #m:GetChildren() > 0 then
		-- (no PrimaryPart: with one set, Roblox ignores WorldPivot - the pieces landed 24 / 40 studs off)
		m.WorldPivot = CFrame.new(W(pdef[2]))
		m:PivotTo(CFrame.new())
		m:ScaleTo(1 / s0) -- (1 design unit = 1 stud)
		-- (the FBX's 180-degree turn mirrors X: re-centre each piece on its own footprint - every piece is
		-- symmetric left/right - keeping its height above the ground)
		local bcf = m:GetBoundingBox()
		m.WorldPivot = CFrame.new(bcf.X, 0, bcf.Z)
		m:PivotTo(CFrame.new())
		m.Parent = kit
		table.insert(made, piece)
	end
end
kit:SetAttribute("FX", [==[%s]==])
kit:SetAttribute("BlockKit", true) -- (Pens.luau: this kit has a themed floor texture + Pad / SignFrame)
local old = kits:FindFirstChild(kit.Name)
if old then old:Destroy() end
kit.Parent = kits
src:Destroy()
return kit.Name .. ": " .. table.concat(made, ", ")''' % (
    ids["pet.fbx"],
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in tex.items()),
    ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in nrm.items()),
    ", ".join('["%s"] = "%s"' % (k, v) for k, v in info["glow"].items()),
    lv(bmin), lv(bmax), key,
    json.dumps(info.get("fx", []), separators=(",", ":"))))
