--!nocheck
-- DISASTERS v6 (Edit mode): the scary Blender-baked disasters (tools/disaster_models.py + blender_parts_bake.py,
-- inserted as ServerStorage.ModelInbox.d6_<Stage>_Body / d6_<Stage>_Spin) become
-- ReplicatedStorage.V17Assets.Disasters.<Stage>: Root + Body (faces you) + Spin (whirls) + glowing Neon eyes.
-- Textures go on MeshPart.TextureID (SurfaceAppearance doesn't draw in an unlinked place).
-- The old templates go to ServerStorage.Backup_Disasters_v5 first. Front faces +Z (the FBX arrives turned
-- 180, so kit x/z flip).
-- _G.SH_D6 = { [Stage] = { body = {tex, center, size}, spin = {tex, center, size}, spinOffset = Vector3,
--              eyes = { {x, y, z, w, h, col = Color3} } } }
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local CFG = _G.SH_D6
local folder = RS.V17Assets.Disasters
if not SS:FindFirstChild("Backup_Disasters_v5") then
	local bk = Instance.new("Folder")
	bk.Name = "Backup_Disasters_v5"
	for _, d in ipairs(folder:GetChildren()) do
		d:Clone().Parent = bk
	end
	bk.Parent = SS
end

local function meshFrom(name)
	local src = SS.ModelInbox:FindFirstChild(name)
	local mp = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp then
		return nil
	end
	local m = mp:Clone()
	for _, ch in ipairs(m:GetChildren()) do
		ch:Destroy()
	end
	m.Anchored, m.CanCollide, m.CanTouch, m.CanQuery = true, false, false, false
	m.CastShadow = true
	m.Color = Color3.new(1, 1, 1)
	m.Material = Enum.Material.SmoothPlastic
	return m
end

local out = {}
for stage, c in pairs(CFG) do
	local body, spin = meshFrom("d6_" .. stage .. "_Body"), meshFrom("d6_" .. stage .. "_Spin")
	if not body or not spin then
		table.insert(out, stage .. ": missing mesh")
		continue
	end
	local m = Instance.new("Model")
	m.Name = stage
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.one
	root.Transparency = 1
	root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
	root.CFrame = CFrame.new()
	root.Parent = m
	body.Name = "Body"
	body.Size = c.body.size
	body.CFrame = CFrame.new(-c.body.center.X, c.body.center.Y, -c.body.center.Z)
	body.TextureID = c.body.tex
	body.Parent = m
	spin.Name = "Spin"
	spin.Size = c.spin.size
	local sc = c.spin.center + (c.spinOffset or Vector3.zero)
	spin.CFrame = CFrame.new(-sc.X, sc.Y, -sc.Z)
	spin.TextureID = c.spin.tex
	spin.Parent = m
	for _, e in ipairs(c.eyes) do
		local p = Instance.new("Part")
		p.Name = "Eye"
		p.Size = Vector3.new(e.w, e.h, 0.3)
		p.CFrame = CFrame.new(-e.x, e.y, -e.z)
		p.Color = e.col
		p.Material = Enum.Material.Neon
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		local core = p:Clone()
		core.Name = "EyeCore"
		core.Size = Vector3.new(e.w * 0.4, e.h * 0.45, 0.32)
		core.CFrame = p.CFrame * CFrame.new(0, 0, 0.05)
		core.Color = Color3.new(1, 1, 1)
		core.Parent = m
		local l = Instance.new("PointLight")
		l.Color, l.Brightness, l.Range = e.col, 3, 10
		l.Parent = p
		p.Parent = m
	end
	m.PrimaryPart = root
	local cf, ext = m:GetBoundingBox()
	m:SetAttribute("Height", cf.Position.Y + ext.Y / 2)
	m:SetAttribute("Radius", math.min(math.max(c.body.size.X, c.body.size.Z, c.spin.size.X, c.spin.size.Z) / 2, 11))
	m:SetAttribute("Version", 6)
	local old = folder:FindFirstChild(stage)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(out, string.format("%s: body %s spin %s", stage, tostring(c.body.size), tostring(c.spin.size)))
end
table.sort(out)
return table.concat(out, "\n")
