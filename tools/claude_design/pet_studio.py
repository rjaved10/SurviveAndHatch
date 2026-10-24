"""python pet_studio.py <game dir with pet.json + upload.txt> [height]  -> prints a Luau script (run in Studio Edit)
Builds ReplicatedStorage.V17Assets.Pets3D.Pet_<Name> from the uploaded FBX: textures per part, Glow* parts Neon in
their colour, Root at the centre, the pet scaled to `height` studs (default 2.8, like the other pen pets), and the
data ClientFX needs: Anim (gait), MAxis/MAmp/MSpeed/MPhase/JointRel on swinging parts, OwnActs (its own tricks, the
same curves as the Claude Design board) + BodyDesignH (design units -> studs for lifts).
An older model of the same name is kept as ServerStorage.Backup_Pet_<Name>."""
import json
import os
import sys

d = sys.argv[1]
height = float(sys.argv[2]) if len(sys.argv) > 2 else 2.8
info = json.load(open(os.path.join(d, "pet.json"), encoding="utf-8"))
ids = {}
# (owner: "its just the stud texture u know how were doing models now that how i need it" - a pet re-baked with the
# STALL RECIPE (sa_bake.py: colour + stud NORMAL map, sa_upload.txt) gets a SurfaceAppearance per part, like the
# guardians; an old painted-stud pet (upload.txt) keeps its TextureID)
SA = os.path.exists(os.path.join(d, "sa_upload.txt")) and os.path.getsize(os.path.join(d, "sa_upload.txt")) > 0
for line in open(os.path.join(d, "sa_upload.txt" if SA else "upload.txt"), encoding="utf-8"):
    f = line.strip().split("\t")
    if len(f) == 3:
        ids[f[0]] = f[2]
model_id = ids["pet.fbx"]
tex = {k[4:-4]: v for k, v in ids.items() if k.startswith("tex_")}
nrm = {k[4:-4]: v for k, v in ids.items() if k.startswith("nrm_")}
name = info["meta"]["name"]
key = "Pet_" + name.replace(" ", "")
moves = {p["name"]: p for p in info["parts"] if p["motion"].get("type") == "move"}
bmin, bmax = info["bodyMin"], info["bodyMax"]


def lv(v):
    return "Vector3.new(%s)" % ", ".join("%.4f" % x for x in v)


def lstr(s):
    return "[==[" + s + "]==]"


L = []
L.append('local IS = game:GetService("InsertService")')
L.append('local p3 = game.ReplicatedStorage.V17Assets.Pets3D')
L.append('local src = IS:LoadAsset(%s)' % model_id)
L.append('local mesh = {}')
L.append('for _, d in ipairs(src:GetDescendants()) do if d:IsA("MeshPart") then mesh[d.Name] = d end end')
L.append('local m = Instance.new("Model")')
L.append('m.Name = "%s"' % key)
L.append('local TEX = {%s}' % ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in tex.items()))
L.append('local GLOW = {%s}' % ", ".join('["%s"] = "%s"' % (k, v) for k, v in info["glow"].items()))
L.append('local NRM = {%s}' % ", ".join('["%s"] = "rbxassetid://%s"' % (k, v) for k, v in nrm.items()))
L.append('local SA = %s' % ("true" if SA else "false"))
L.append('''-- design -> loaded space, measured on the Body (it loads unrotated)
local body = mesh.Body
local dMin, dMax = %s, %s
local s0 = body.Size.Y / (dMax.Y - dMin.Y)
-- (Roblox loads the FBX turned 180 degrees: design (x, y, z) arrives at (-x, y, -z). Turn every part back round
-- the origin below, after which design v sits at off + v * s0 with no rotation.)
local R = CFrame.Angles(0, math.pi, 0)
local c = (dMin + dMax) / 2
local off = R * (body.Position - Vector3.new(-c.X, c.Y, -c.Z) * s0)
for _, part in pairs(mesh) do part.CFrame = R * part.CFrame end
local function W(v) return off + v * s0 end''' % (lv(bmin), lv(bmax)))
L.append('''local n = 0
for nm, part in pairs(mesh) do
	part.Anchored, part.CanCollide, part.CanQuery, part.CanTouch = true, false, false, false
	part.CastShadow = true
	if GLOW[nm] then
		part.Material = Enum.Material.Neon
		local h = GLOW[nm]
		part.Color = Color3.fromRGB(tonumber(h:sub(1, 2), 16), tonumber(h:sub(3, 4), 16), tonumber(h:sub(5, 6), 16))
		part.TextureID = ""
		part.CastShadow = false
	else
		part.Material = Enum.Material.SmoothPlastic
		part.Color = Color3.new(1, 1, 1)
		if SA and TEX[nm] then
			part.TextureID = ""
			local sa = Instance.new("SurfaceAppearance")
			sa.ColorMap = TEX[nm]
			if NRM[nm] then
				sa.NormalMap = NRM[nm]
			end
			sa.RoughnessMap = "rbxassetid://83260921139178" -- flat white = fully MATTE (owner: "why are the pets like glossy" - no roughness map = shiny plastic)
			sa.Parent = part
		else
			part.TextureID = TEX[nm] or ""
		end
	end
	part.Parent = m
	n += 1
end''')
for nm, p in moves.items():
    mo = p["motion"]
    ax = mo.get("axis", [1, 0, 0])
    L.append('''do
	local part = m:FindFirstChild("%s")
	if part then
		part:SetAttribute("MAxis", %s)
		part:SetAttribute("MAmp", %.4f)
		part:SetAttribute("MSpeed", %.4f)
		part:SetAttribute("MPhase", %.4f)
		part:SetAttribute("JointRel", part.CFrame:PointToObjectSpace(W(%s)) / part.Size)
	end
end''' % (nm, lv(ax), mo.get("amp", 0), mo.get("speed", 1), mo.get("phase", 0), lv(p["joint"])))
# every moving part: its design joint + how the board moves it (ClientFX animateDesign plays the same)
for p in info["parts"]:
    mo = p["motion"]
    L.append('''do
	local part = m:FindFirstChild("%s") or m:FindFirstChild("Glow%s") -- (a joint made only of glow)
	if part then
		part:SetAttribute("DJoint", %s)
		part:SetAttribute("MType", "%s")
		part:SetAttribute("MPh", %.4f)
		part:SetAttribute("MSd", %.4f)
		part:SetAttribute("MAx", %s)
		part:SetAttribute("MA", %.4f)
		part:SetAttribute("MSp", %.4f)
		part:SetAttribute("MSpin", %.4f)
	end
end''' % (p["name"], p["name"], lv(p["joint"]), mo.get("type", "move"), mo.get("phase", 0), mo.get("sd", 1), lv(mo.get("axis", [1, 0, 0])),
          mo.get("amp", 0), mo.get("speed", 1), mo.get("spin", 0)))
L.append('''local cf, size = m:GetBoundingBox()
local root = Instance.new("Part")
root.Name = "Root"
root.Size = Vector3.new(0.2, 0.2, 0.2)
root.Transparency = 1
root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
root.CFrame = CFrame.new(cf.Position)
root.Parent = m
m:SetAttribute("RootDesign", (cf.Position - off) / s0) -- (where the root sits in design units: design y = 0 is the floor)
m.PrimaryPart = root
m:PivotTo(CFrame.new())
m:ScaleTo(%.4f / size.Y)
m:SetAttribute("Anim", "%s")
m:SetAttribute("OwnActs", %s)
m:SetAttribute("BodyDesignH", %.4f)
m:SetAttribute("FX", %s)
local old = p3:FindFirstChild(m.Name)
if old then
	-- keep the ORIGINAL model as the backup (never overwrite it with a later Claude Design version)
	if game.ServerStorage:FindFirstChild("Backup_" .. m.Name) or old:GetAttribute("RootDesign") then
		old:Destroy()
	else
		old.Name = "Backup_" .. m.Name
		old.Parent = game.ServerStorage
	end
end
m.Parent = p3
src:Destroy()
local _, s2 = m:GetBoundingBox()
return m.Name .. " parts " .. n .. " size " .. tostring(s2)''' % (height, info["meta"].get("anim", "Dog"), lstr(json.dumps(info["acts"], separators=(",", ":"))), bmax[1] - bmin[1], lstr(json.dumps(info.get("fx", []), separators=(",", ":")))))
print("\n".join(L))
