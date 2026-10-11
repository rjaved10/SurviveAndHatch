--!nocheck
-- DISASTERS v8 (Edit mode): for every stage in _G.SH_DV8 (tools/make_v8_cfg.py disasters), rebuild
-- ReplicatedStorage.V17Assets.Disasters.<Stage>: Root + Body (faces you) + Spin (whirls round its own centre)
-- + its custom face (Neon from stage 4 on, painted before) + Neon details on the body. The new model is scaled
-- to the OLD one's height and keeps its catch Radius, so chases play the same. Old ones are backed up once to
-- ServerStorage.Backup_Disasters_v7. Front faces +Z (the kit faces -Z: turned half round).
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local folder = RS.V17Assets.Disasters
local backup = SS:FindFirstChild("Backup_Disasters_v7")
if not backup then
	backup = Instance.new("Folder")
	backup.Name = "Backup_Disasters_v7"
	backup.Parent = SS
end

local function load(id)
	for _ = 1, 5 do
		local ok, res = pcall(function()
			return IS:LoadAsset(id)
		end)
		if ok then
			local mp = res:FindFirstChildWhichIsA("MeshPart", true)
			if mp then
				local m = mp:Clone()
				res:Destroy()
				for _, ch in ipairs(m:GetChildren()) do
					ch:Destroy()
				end
				return m
			end
		end
		task.wait(1)
	end
	return nil
end

local function makePart(name, e, cf, neon)
	local p = Instance.new("Part")
	p.Name = name
	local sz = e.size
	if e.shape == "Disc" then
		p.Shape = Enum.PartType.Cylinder
		p.Size = Vector3.new(sz.Z, sz.X, sz.Y)
		cf = cf * CFrame.Angles(0, math.pi / 2, 0)
	elseif e.shape == "Ball" then
		p.Shape = Enum.PartType.Ball
		p.Size = Vector3.new(sz.X, sz.X, sz.X)
	else
		p.Size = sz
	end
	p.CFrame = cf
	p.Color = e.col
	p.Material = neon and Enum.Material.Neon or Enum.Material.SmoothPlastic
	p.Transparency = e.tr or 0
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	if neon and e.light then
		local l = Instance.new("PointLight")
		l.Color, l.Brightness, l.Range = e.col, 3, e.light
		l.Parent = p
	end
	return p
end

local out = {}
for stage, cfg in pairs(_G.SH_DV8) do
	local old = folder:FindFirstChild(stage)
	if not old then
		table.insert(out, stage .. ": no template")
		continue
	end
	if not backup:FindFirstChild(stage) then
		old:Clone().Parent = backup
	end
	local _, oldExt = old:GetBoundingBox()
	local oldRadius = old:GetAttribute("Radius")
	local body, spin = load(cfg.body.model), load(cfg.spin.model)
	if not body or not spin then
		table.insert(out, stage .. ": load failed")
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
	-- kit (x, y, z) -> model (-x, y, -z)
	local function flip(v)
		return Vector3.new(-v.X, v.Y, -v.Z)
	end
	local FLIP = CFrame.Angles(0, math.pi, 0)
	body.Name = "Body"
	body.Size = cfg.body.size
	body.CFrame = CFrame.new(flip(cfg.body.center))
	body.TextureID = cfg.body.tex
	spin.Name = "Spin"
	spin.Size = cfg.spin.size
	spin.CFrame = CFrame.new(flip(cfg.spin.center + (cfg.spinAt or Vector3.zero)))
	spin.TextureID = cfg.spin.tex
	for _, p in ipairs({ body, spin }) do
		p.Color = Color3.new(1, 1, 1)
		p.Material = Enum.Material.SmoothPlastic
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
		p.CastShadow = true
		p.Parent = m
	end
	-- the face (x right / y up / out towards the player, around the anchor)
	local faceCF = CFrame.new(flip(cfg.anchor)) * FLIP
	for _, e in ipairs(cfg.face) do
		local cf = faceCF * CFrame.new(e.pos.X, e.pos.Y, -e.pos.Z) * CFrame.Angles(0, 0, math.rad(e.tilt or 0))
		makePart("Face", e, cf, cfg.glow).Parent = m
	end
	for _, e in ipairs(cfg.neon or {}) do
		if not e.spin then -- (neon on the whirling part would spin round itself, not round the ring: skipped)
			local cf = CFrame.new(flip(e.pos)) * FLIP * CFrame.Angles(0, 0, math.rad(e.rz or 0))
			makePart("Neon", e, cf, true).Parent = m
		end
	end
	m.PrimaryPart = root
	local _, ext = m:GetBoundingBox()
	m:ScaleTo(oldExt.Y / ext.Y)
	local cf2, ext2 = m:GetBoundingBox()
	m:SetAttribute("Height", cf2.Position.Y + ext2.Y / 2 - root.Position.Y)
	m:SetAttribute("Radius", oldRadius)
	m:SetAttribute("Version", 8)
	old:Destroy()
	m.Parent = folder
	table.insert(
		out,
		string.format(
			"%s: %.1f tall (old %.1f), radius %.1f, %d parts",
			stage,
			ext2.Y,
			oldExt.Y,
			oldRadius or -1,
			#m:GetChildren()
		)
	)
end
table.sort(out)
return table.concat(out, "\n")
