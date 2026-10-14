--!nocheck
-- GUARDIANS v9 (Edit mode): guardians with MOVING LIMBS. For every stage in _G.SH_GV9 (tools/make_v9_cfg.py), replace
-- the single Body mesh in Sleep / Notice / Awake of ReplicatedStorage.V17Assets.Guardians.<Stage> with one MeshPart
-- per body part (Body, Head, ArmN/ArmP, LegN/LegP, Tail...) from the grouped bake, at the same height, ground line
-- and spot. Each limb part gets Limb = "<group>" and Joint = where it turns (in its own space); the face parts are
-- tagged Limb = "Head" so they move with it. Guardians.luau (limbPose) does the moving.
-- Old templates are backed up once to ServerStorage.Backup_Guardians_v8.
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local folder = RS.V17Assets.Guardians
local backup = SS:FindFirstChild("Backup_Guardians_v8")
if not backup then
	backup = Instance.new("Folder")
	backup.Name = "Backup_Guardians_v8"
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
for stage, cfg in pairs(_G.SH_GV9) do
	local g = folder:FindFirstChild(stage)
	if not g then
		table.insert(out, stage .. ": no template")
		continue
	end
	if not backup:FindFirstChild(stage) then
		g:Clone().Parent = backup
	end
	local src = load(cfg.model)
	if not src then
		table.insert(out, stage .. ": load failed")
		continue
	end
	local meshes = {}
	for _, d in ipairs(src:GetDescendants()) do
		if d:IsA("MeshPart") then
			meshes[d.Name] = d
		end
	end
	-- the whole kit's box (x/z middle, ground .. top)
	local lo, hi = Vector3.new(math.huge, math.huge, math.huge), Vector3.new(-math.huge, -math.huge, -math.huge)
	for _, gr in pairs(cfg.groups) do
		lo = lo:Min(gr.center - gr.size / 2)
		hi = hi:Max(gr.center + gr.size / 2)
	end
	local C = (lo + hi) / 2
	for _, stateName in ipairs({ "Sleep", "Notice", "Awake" }) do
		local state = g:FindFirstChild(stateName)
		local old = state and (state:FindFirstChild("Body") or state:FindFirstChild("Body", true))
		if not old then
			continue
		end
		-- (v9 templates have several limb parts: measure the guardian's whole box)
		local bottom, H, mid, rot
		if old:GetAttribute("V9") then
			bottom, H, mid, rot =
				old:GetAttribute("Bottom"), old:GetAttribute("H"), old:GetAttribute("Mid"), old:GetAttribute("Rot")
		else
			rot = old.CFrame - old.Position
			bottom = old.Position.Y - old.Size.Y / 2
			H = old.Size.Y
			mid = old.Position
		end
		local k = H / (hi.Y - lo.Y)
		local T = CFrame.new(mid.X, bottom + H / 2, mid.Z) * rot * CFrame.Angles(0, math.pi, 0)
		local function W(p) -- kit point -> world
			return T * ((p - C) * k)
		end
		local keepAttrs = old:GetAttributes()
		local castShadow, tr = old.CastShadow, old.Transparency
		-- cfg.keep (the Shadow King): its own face + neon parts stay; they're tagged to the limb they sit in
		local kept = {}
		for _, p in ipairs(state:GetChildren()) do
			if p:IsA("BasePart") then
				if
					cfg.keep
					and p.Name ~= "Body"
					and not p:GetAttribute("Limb")
					and string.sub(p.Name, 1, 5) ~= "Limb_"
				then
					table.insert(kept, p)
				else
					p:Destroy()
				end
			end
		end
		local made = {}
		for name, gr in pairs(cfg.groups) do
			local m = meshes[name]
			if m then
				local new = m:Clone()
				for _, ch in ipairs(new:GetChildren()) do
					ch:Destroy()
				end
				new.Name = name == "Body" and "Body" or ("Limb_" .. name)
				new.Size = m.Size * k
				new.CFrame = CFrame.new(W(gr.center)) * rot
				new.TextureID = cfg.tex
				new.Color = Color3.new(1, 1, 1)
				new.Material = Enum.Material.SmoothPlastic
				new.Anchored, new.CanCollide, new.CanQuery, new.CanTouch = true, false, false, false
				new.CastShadow, new.Transparency = castShadow, tr
				if name ~= "Body" then
					new:SetAttribute("Limb", name)
					local j = cfg.joints[name]
					if j then
						new:SetAttribute("Joint", new.CFrame:PointToObjectSpace(W(j)))
					end
				else
					for a, v in pairs(keepAttrs) do
						new:SetAttribute(a, v)
					end
					new:SetAttribute("V9", true)
					new:SetAttribute("Bottom", bottom)
					new:SetAttribute("H", H)
					new:SetAttribute("Mid", mid)
					new:SetAttribute("Rot", rot)
				end
				new.Parent = state
				made[name] = new
			end
		end
		for _, p in ipairs(kept) do
			local limb = p.Name == "Face" and made.Head and "Head" or nil
			if not limb then
				for name, mp in pairs(made) do
					if name ~= "Body" then
						local lp = mp.CFrame:PointToObjectSpace(p.Position)
						local h = mp.Size / 2 * 1.05
						if math.abs(lp.X) <= h.X and math.abs(lp.Y) <= h.Y and math.abs(lp.Z) <= h.Z then
							limb = name
							break
						end
					end
				end
			end
			local j = limb and cfg.joints[limb]
			if j then
				p:SetAttribute("Limb", limb)
				p:SetAttribute("Joint", p.CFrame:PointToObjectSpace(W(j)))
			end
		end
		-- the face: anchored on the face plate, moves with the Head
		local faceCF = CFrame.new(W(cfg.anchor or Vector3.zero)) * (T - T.Position)
		local headJ = cfg.joints.Head and W(cfg.joints.Head)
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
			if headJ and made.Head then
				p:SetAttribute("Limb", "Head")
				p:SetAttribute("Joint", p.CFrame:PointToObjectSpace(headJ))
			end
			p.Parent = state
			n += 1
		end
		for _, e in ipairs(cfg.neon or {}) do
			local cf = T * CFrame.new((e.pos - C) * k) * CFrame.Angles(0, 0, math.rad(e.rz or 0))
			local p = makePart("Neon", e, cf, k, true)
			local lj = e.limb and cfg.joints[e.limb]
			if lj then -- (a glowing detail on a limb moves with it)
				p:SetAttribute("Limb", e.limb)
				p:SetAttribute("Joint", p.CFrame:PointToObjectSpace(W(lj)))
			end
			p.Transparency = math.clamp((e.tr or 0) + MOOD[stateName] * (1 - (e.tr or 0)), 0, 0.9)
			if e.light and stateName ~= "Sleep" then
				local l = Instance.new("PointLight")
				l.Color, l.Brightness, l.Range = e.col, stateName == "Awake" and 4 or 2, e.light * k
				l.Parent = p
			end
			p.Parent = state
			n += 1
		end
		local nm = 0
		for _ in pairs(made) do
			nm += 1
		end
		table.insert(out, string.format("%s.%s: %d body parts, %d face/neon", stage, stateName, nm, n))
	end
	g:SetAttribute("Version", 9)
	src:Destroy()
end
return table.concat(out, "\n")
