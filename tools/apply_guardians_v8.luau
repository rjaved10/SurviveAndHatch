--!nocheck
-- GUARDIANS v8 (Edit mode): for every stage in _G.SH_GV8 (tools/make_v8_cfg.py guardians), swap the Body mesh
-- in Sleep / Notice / Awake of ReplicatedStorage.V17Assets.Guardians.<Stage> (same height, same ground line,
-- same spot), then build its custom face for each state + its Neon details (glow stages only: dim asleep,
-- full when it notices you, blazing with light when awake). Guardians.luau shows one state at a time; face
-- parts with "pop" bulge out on Notice. Old templates are backed up once to ServerStorage.Backup_Guardians_v7.
-- The guardians in the stages are cloned from these templates when the game starts.
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local folder = RS.V17Assets.Guardians
local backup = SS:FindFirstChild("Backup_Guardians_v7")
if not backup then
	backup = Instance.new("Folder")
	backup.Name = "Backup_Guardians_v7"
	backup.Parent = SS
end

local function load(id)
	for _ = 1, 5 do
		local ok, res = pcall(function()
			return IS:LoadAsset(id)
		end)
		if ok then
			return res
		end
		task.wait(1)
	end
	return nil
end

-- one face / neon element -> a Part, given the frame it sits in (k = studs per kit unit)
local function makePart(name, e, cf, k, neon)
	local p = Instance.new("Part")
	p.Name = name
	local sz = e.size * k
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
	if e.pop then
		p:SetAttribute("Pop", true)
	end
	return p
end

local MOOD = { Sleep = 0.55, Notice = 0, Awake = 0 }
local out = {}
for stage, cfg in pairs(_G.SH_GV8) do
	local g = folder:FindFirstChild(stage)
	if not g then
		table.insert(out, stage .. ": no template")
		continue
	end
	if not backup:FindFirstChild(stage) then
		g:Clone().Parent = backup
	end
	local src = load(cfg.model)
	local mesh = src and src:FindFirstChildWhichIsA("MeshPart", true)
	if not mesh then
		table.insert(out, stage .. ": load failed")
		continue
	end
	for _, stateName in ipairs({ "Sleep", "Notice", "Awake" }) do
		local state = g:FindFirstChild(stateName)
		local old = state and state:FindFirstChild("Body")
		if not old then
			continue
		end
		local rot = old.CFrame - old.Position
		local bottom = old.Position.Y - old.Size.Y / 2
		local k = old.Size.Y / cfg.size.Y
		local new = mesh:Clone()
		for _, ch in ipairs(new:GetChildren()) do
			ch:Destroy()
		end
		new.Name = "Body"
		new.Size = mesh.Size * (old.Size.Y / mesh.Size.Y)
		new.CFrame = CFrame.new(old.Position.X, bottom + new.Size.Y / 2, old.Position.Z) * rot
		new.TextureID = cfg.tex
		new.Color = Color3.new(1, 1, 1)
		new.Material = Enum.Material.SmoothPlastic
		new.Anchored, new.CanCollide, new.CanQuery, new.CanTouch = true, false, false, false
		new.CastShadow = old.CastShadow
		new.Transparency = old.Transparency
		for a, v in pairs(old:GetAttributes()) do
			new:SetAttribute(a, v)
		end
		-- everything but the body goes (old eyes, old neon)
		for _, p in ipairs(state:GetChildren()) do
			if p:IsA("BasePart") then
				p:Destroy()
			end
		end
		new.Parent = state
		-- kit space -> world (the kit faces -Z, the model faces +Z: turned half round)
		local K = new.CFrame * CFrame.Angles(0, math.pi, 0) * CFrame.new(-cfg.center * k)
		-- the face: anchored on the face plate, x right / y up / out towards the player
		local faceCF = K * CFrame.new(cfg.anchor * k)
		local n = 0
		for _, e in ipairs(cfg.faces[stateName] or {}) do
			local cf = faceCF
				* CFrame.new(e.pos.X * k, e.pos.Y * k, -e.pos.Z * k)
				* CFrame.Angles(0, 0, math.rad(e.tilt or 0))
			local p = makePart("Face", e, cf, k, cfg.glow)
			if cfg.glow and e.light then
				local l = Instance.new("PointLight")
				l.Color, l.Brightness, l.Range = e.col, stateName == "Awake" and 4 or 2, e.light * k
				l.Parent = p
			end
			p.Parent = state
			n += 1
		end
		for _, e in ipairs(cfg.neon or {}) do
			local cf = K * CFrame.new(e.pos * k) * CFrame.Angles(0, 0, math.rad(e.rz or 0))
			local p = makePart("Neon", e, cf, k, true)
			p.Transparency = math.clamp((e.tr or 0) + MOOD[stateName] * (1 - (e.tr or 0)), 0, 0.9)
			if e.light and stateName ~= "Sleep" then
				local l = Instance.new("PointLight")
				l.Color, l.Brightness, l.Range = e.col, stateName == "Awake" and 4 or 2, e.light * k
				l.Parent = p
			end
			p.Parent = state
			n += 1
		end
		table.insert(out, string.format("%s.%s: %d face/neon parts", stage, stateName, n))
	end
	g:SetAttribute("Version", 8)
	src:Destroy()
end
table.sort(out)
return table.concat(out, "\n")
