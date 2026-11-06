-- INSTALL the Lava Gear Box model (run in Studio EDIT, then Ctrl+S): V17Assets.Eggs3D.Egg_VolcanoBox
-- made by tools/claude_design/gear_boxes/VolcanoBox.js -> pet_export -> sa_bake (--tex 1024 --studs 2) -> upload.
-- Uses TextureID (SurfaceAppearance drew WHITE: Studio's texture-pack upload hit 429). The stud normal map id is kept
-- as the Shell's "NormalMap" attribute for when SA packing works again.
local IS = game:GetService("InsertService")
local assets = game.ReplicatedStorage.V17Assets
local e3 = assets:FindFirstChild("Eggs3D")
if not e3 then
	e3 = Instance.new("Folder")
	e3.Name = "Eggs3D"
	e3.Parent = assets
end
local HS = game:GetService("HttpService")
local wasHttp = HS.HttpEnabled
pcall(function()
	HS.HttpEnabled = false
end) -- (LoadAsset fails with HTTP on in Studio)
local okL, src = pcall(function()
	return IS:LoadAsset(102794892737491)
end)
pcall(function()
	HS.HttpEnabled = wasHttp
end)
if not okL then
	return "LoadAsset failed: " .. tostring(src)
end
local mesh = {}
for _, d in ipairs(src:GetDescendants()) do
	if d:IsA("MeshPart") then
		mesh[d.Name] = d
	end
end
local TEX = { ["Body"] = "rbxassetid://128879337774797", ["GlowBody"] = "rbxassetid://126791636580185" }
local NRM = { ["Body"] = "rbxassetid://77017340367951" }
local GLOW = { ["GlowBody"] = "ff5a10" }
local body = mesh.Body
local dMin, dMax = Vector3.new(-1.6925, -0.0100, -1.0750), Vector3.new(1.6925, 3.1688, 1.0427)
local s0 = body.Size.Y / (dMax.Y - dMin.Y)
-- (Roblox loads the FBX turned 180 degrees round Y: turn it back, then design v sits at off + v * s0)
local R = CFrame.Angles(0, math.pi, 0)
local c = (dMin + dMax) / 2
local off = R * (body.Position - Vector3.new(-c.X, c.Y, -c.Z) * s0)
for _, p in pairs(mesh) do
	p.CFrame = R * p.CFrame
end
local m = Instance.new("Model")
m.Name = "Egg_VolcanoBox"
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
m:ScaleTo(4.500 / size.Y)
m:SetAttribute("BodyDesignH", 3.1788)
m:SetAttribute("FX", [==[[]]==])
local old = e3:FindFirstChild(m.Name)
if old then
	if game.ServerStorage:FindFirstChild("Backup_" .. m.Name) or old:GetAttribute("RootDesign") then
		old:Destroy()
	else
		old.Name = "Backup_" .. m.Name
		old.Parent = game.ServerStorage
	end
end
for _, sa in ipairs(m:GetDescendants()) do
	if sa:IsA("SurfaceAppearance") then
		local p = sa.Parent
		if p.Name == "Shell" then
			p:SetAttribute("NormalMap", sa.NormalMap)
		end
		p.TextureID = sa.ColorMap
		sa:Destroy()
		if p.Name == "Glow" then
			p.Material = Enum.Material.Neon
			p.Color = Color3.fromRGB(255, 90, 16)
		end
	end
end
m.Parent = e3
src:Destroy()
local _, s2 = m:GetBoundingBox()
return m.Name .. " size " .. tostring(s2)
