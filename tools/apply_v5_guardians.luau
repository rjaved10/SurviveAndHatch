--!nocheck
-- GUARDIANS v5 (Edit mode): the Blender-baked creatures (tools/guardian_models.py + blender_parts_bake.py,
-- inserted as ServerStorage.ModelInbox.g5_<Stage>) become ReplicatedStorage.V17Assets.Guardians.<Stage>:
-- Root + Sleep (closed-eye slits) + Notice (big white eyes that POP) + Awake (GLOWING eyes + angry brows).
-- The old templates go to ServerStorage.Backup_Guardians_v4 first. Front faces +Z (like before).
-- _G.SH_G5 = { [Stage] = { tex = {c, n}, center = Vector3, size = Vector3, face = {y, z, w, eye = Color3, eyes = n} } }
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local CFG = _G.SH_G5
local folder = RS.V17Assets.Guardians
local bk = SS:FindFirstChild("Backup_Guardians_v4")
if not bk then
	bk = Instance.new("Folder")
	bk.Name = "Backup_Guardians_v4"
	for _, g in ipairs(folder:GetChildren()) do
		g:Clone().Parent = bk
	end
	bk.Parent = SS
end

local INK = Color3.fromRGB(20, 18, 26)
local function bar(parent, x, y, z, sx, sy, rot, color, mat, pop)
	local p = Instance.new("Part")
	p.Name = "Face"
	p.Size = Vector3.new(sx, sy, 0.2)
	p.CFrame = CFrame.new(x, y, z) * CFrame.Angles(0, 0, math.rad(rot or 0))
	p.Color = color
	p.Material = mat or Enum.Material.SmoothPlastic
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	if pop then
		p:SetAttribute("Pop", true)
	end
	p.Parent = parent
	return p
end
local function face(parent, mood, f)
	local e = f.w * 0.22
	local dx = f.w * 0.26
	local xs = { -dx, dx }
	local ys = { f.y, f.y }
	if f.eyes == 3 then -- a third eye up in the middle
		table.insert(xs, 0)
		table.insert(ys, f.y + e * 1.35)
	end
	local z0 = f.z + 0.12
	for i, x in ipairs(xs) do
		local y = ys[i]
		local k = (i == 3) and 0.8 or 1
		if mood == "sleep" then
			bar(parent, x, y, z0, e * 1.1 * k, e * 0.16, 0, INK)
		elseif mood == "notice" then
			bar(parent, x, y, z0, e * 1.1 * k, e * 1.2 * k, 0, Color3.new(1, 1, 1), nil, true)
			bar(parent, x, y, z0 + 0.07, e * 0.32 * k, e * 0.32 * k, 0, INK, nil, true)
			if i <= 2 then
				bar(parent, x, y + e * 0.95, z0 + 0.07, e * 0.95, e * 0.2, (x < 0 and 1 or -1) * 12, INK)
			end
		else
			-- awake: glowing eyes in the creature's colour, a bright core, angry brows
			local eye = bar(parent, x, y, z0, e * 1.0 * k, e * 0.78 * k, 0, f.eye, Enum.Material.Neon)
			bar(parent, x, y, z0 + 0.07, e * 0.4 * k, e * 0.4 * k, 0, Color3.new(1, 1, 1), Enum.Material.Neon)
			local l = Instance.new("PointLight")
			l.Color, l.Brightness, l.Range = f.eye, 2, 8
			l.Parent = eye
			if i <= 2 then
				bar(parent, x, y + e * 0.7, z0 + 0.14, e * 1.3, e * 0.28, (x < 0 and -1 or 1) * 22, INK)
			end
		end
	end
end

local out = {}
for stage, c in pairs(CFG) do
	local src = SS.ModelInbox:FindFirstChild("g5_" .. stage)
	local mp0 = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mp0 then
		table.insert(out, stage .. ": no mesh")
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
	local mesh = mp0:Clone()
	for _, ch in ipairs(mesh:GetChildren()) do
		ch:Destroy()
	end
	mesh.Name = "Body"
	mesh.Size = c.size
	-- the FBX arrives turned 180: unturned, its modelled front (-Z) now faces +Z
	mesh.CFrame = CFrame.new(-c.center.X, c.center.Y, -c.center.Z)
	mesh.Anchored, mesh.CanCollide, mesh.CanTouch, mesh.CanQuery = true, false, false, false
	local sa = Instance.new("SurfaceAppearance")
	sa.ColorMap, sa.NormalMap = c.tex[1], c.tex[2]
	sa.Parent = mesh
	local f = { y = c.face.y, z = -c.face.z, w = c.face.w, eye = c.face.eye, eyes = c.face.eyes }
	for _, mood in ipairs({ "sleep", "notice", "awake" }) do
		local sub = Instance.new("Model")
		sub.Name = mood == "sleep" and "Sleep" or mood == "notice" and "Notice" or "Awake"
		mesh:Clone().Parent = sub
		face(sub, mood, f)
		sub.Parent = m
	end
	m.PrimaryPart = root
	m:SetAttribute("Height", c.size.Y)
	m:SetAttribute("Radius", math.min(math.max(c.size.X, c.size.Z) / 2, 11))
	m:SetAttribute("HandBuilt", true)
	m:SetAttribute("Version", 5)
	local old = folder:FindFirstChild(stage)
	if old then
		old:Destroy()
	end
	m.Parent = folder
	table.insert(out, string.format("%s: %s, face y %.1f z %.1f", stage, tostring(c.size), f.y, f.z))
end
table.sort(out)
return table.concat(out, "\n")
