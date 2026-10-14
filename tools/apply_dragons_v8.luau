--!nocheck
-- DRAGONS v8 (Edit mode): the stud-built dragons (tools/dragon_models.py -> blender_dragon_bake.py) replace
-- ReplicatedStorage...Pets3D.Pet_X. Each new model = invisible Root + Body / WingN / WingP / Leg** MeshParts
-- (one shared texture, so ClientFX still flaps the wings and walks the legs) + Glow (Neon, always lit) +
-- StudGlow (Neon studs, lit on mutated pets). It is scaled to the OLD model's height and stood on the same
-- ground line, so pet sizes / KG scaling don't change. Old models are backed up once to
-- ServerStorage.Backup_Pets3D_v7. Safe to run again.
-- _G.SH_DRAGONS = { Pet_X = { model = <asset id>, tex = <image id>, glow = {r, g, b} }, ... }
-- _G.SH_DRAGON_SKINS = { ["Pet_X_Golden"] = <image id>, ... }  (optional: the mutation skins)
-- SEPARATE BODY PARTS (tools/mythic_models.py): cfg.moves = { Head = { joint = {x, y, z}, axis = {x, y, z}, amp, speed,
-- phase, walk, spin }, ... } and cfg.centers = { Body = {x, y, z}, Head = ... } (kit space, from the bake's .json).
-- Each moving MeshPart (and its Glow<Part>) gets JointRel (joint in the part's space / its size) + MAxis (root space)
-- + MAmp / MSpeed / MPhase / MWalk / MSpin, which ClientFX turns into its own motion.
local RS, SS = game:GetService("ReplicatedStorage"), game:GetService("ServerStorage")
local IS = game:GetService("InsertService")
local P3 = RS:FindFirstChild("Pets3D", true)
local backup = SS:FindFirstChild("Backup_Pets3D_v7")
if not backup then
	backup = Instance.new("Folder")
	backup.Name = "Backup_Pets3D_v7"
	backup.Parent = SS
end

local function bbox(parts)
	local mn, mx = Vector3.new(math.huge, math.huge, math.huge), Vector3.new(-math.huge, -math.huge, -math.huge)
	for _, p in ipairs(parts) do
		local h = p.Size / 2
		for _, sx in ipairs({ -1, 1 }) do
			for _, sy in ipairs({ -1, 1 }) do
				for _, sz in ipairs({ -1, 1 }) do
					local w = p.CFrame:PointToWorldSpace(Vector3.new(h.X * sx, h.Y * sy, h.Z * sz))
					mn = mn:Min(w)
					mx = mx:Max(w)
				end
			end
		end
	end
	return mn, mx
end

local out = {}
for petName, cfg in pairs(_G.SH_DRAGONS) do
	local old = P3:FindFirstChild(petName)
	if not old then
		table.insert(out, petName .. ": not in Pets3D")
		continue
	end
	-- (cfg.src = a copy already inserted in Studio, for uploads InsertService can't load yet)
	local ok, src = pcall(function()
		return cfg.src and cfg.src:Clone() or IS:LoadAsset(cfg.model)
	end)
	if not ok then
		table.insert(out, petName .. ": load failed " .. tostring(src))
		continue
	end
	-- the old model's size + ground line
	local oldVis = {}
	for _, p in ipairs(old:GetDescendants()) do
		if
			p:IsA("BasePart")
			and p.Name ~= "Root"
			and string.sub(p.Name, 1, 4) ~= "Glow"
			and p.Name ~= "StudGlow"
			and p.Name ~= "Aura" -- (measured the same way as the new model below)
			and p.Transparency < 1
		then
			table.insert(oldVis, p)
		end
	end
	local omn, omx = bbox(oldVis)
	local oldBody = old:FindFirstChild("Body")
	local oc = oldBody and oldBody.Position or (omn + omx) / 2
	local root0 = old.PrimaryPart and old.PrimaryPart.CFrame or CFrame.new()

	local parts = {}
	for _, mp in ipairs(src:GetDescendants()) do
		if mp:IsA("MeshPart") then
			parts[mp.Name] = mp
		end
	end
	if not parts.Body then
		table.insert(out, petName .. ": no Body mesh")
		src:Destroy()
		continue
	end
	-- the FBX may arrive turned round: the front legs (or the head end of the body) must face -Z
	local flip = true -- (every FBX so far arrives turned round; the legs prove it when there are four)
	if parts.LegFN and parts.LegBN then
		flip = parts.LegFN.Position.Z > parts.LegBN.Position.Z
	elseif parts.WingN and parts.LegBN then
		flip = parts.WingN.Position.Z > parts.LegBN.Position.Z
	end
	if flip then
		for _, mp in pairs(parts) do
			mp.CFrame = CFrame.Angles(0, math.pi, 0) * mp.CFrame
		end
	end
	-- kit space -> game space: is the FBX mirrored in X / Z? (compare where each part sits next to the Body)
	local sx, sz = 1, 1
	if cfg.centers and cfg.centers.Body then
		local cb, gb = cfg.centers.Body, parts.Body.Position
		local ax, az = 0, 0
		for name, mp in pairs(parts) do
			local cc = cfg.centers[name]
			if cc then
				ax += (cc[1] - cb[1]) * (mp.Position.X - gb.X)
				az += (cc[3] - cb[3]) * (mp.Position.Z - gb.Z)
			end
		end
		sx, sz = ax < -1e-3 and -1 or 1, az < -1e-3 and -1 or 1
	end
	-- names follow the side they're on (N = -X) so the leg pairs walk the right way
	local probe = parts.WingN or parts.LegFN or parts.LegBN or parts.LegN
	if probe and probe.Position.X > 0 then
		-- (the glow riding on a wing / leg swaps with it)
		for _, a in ipairs({ "WingN", "LegFN", "LegBN", "LegN", "GlowWingN", "GlowLegFN", "GlowLegBN", "GlowLegN" }) do
			local b = string.gsub(a, "N$", "P")
			if parts[a] and parts[b] then
				parts[a].Name, parts[b].Name = b, a
			end
		end
	end
	local vis = {}
	for name, mp in pairs(parts) do
		-- (glow meshes and the orbiting aura don't count towards the creature's height)
		if string.sub(name, 1, 4) ~= "Glow" and name ~= "StudGlow" and name ~= "Aura" then
			table.insert(vis, mp)
		end
	end
	local nmn, nmx = bbox(vis)
	local scale = (omx.Y - omn.Y) / (nmx.Y - nmn.Y)
	-- new point = (p - anchor) * scale + target   (anchor: body centre XZ, feet Y)
	local anchor = Vector3.new(parts.Body.Position.X, nmn.Y, parts.Body.Position.Z)
	local target = Vector3.new(oc.X, omn.Y, oc.Z)

	local m = Instance.new("Model")
	m.Name = petName
	local root = Instance.new("Part")
	root.Name = "Root"
	root.Size = Vector3.new(0.2, 0.2, 0.2)
	root.Transparency = 1
	root.Anchored, root.CanCollide, root.CanQuery, root.CanTouch = true, false, false, false
	root.CFrame = root0
	root.Parent = m
	local glow = cfg.glow or { 1, 1, 1 }
	for name, mp0 in pairs(parts) do
		local mp = mp0:Clone()
		for _, ch in ipairs(mp:GetChildren()) do
			ch:Destroy()
		end
		local rel = mp0.CFrame - mp0.Position
		mp.Size = mp0.Size * scale
		mp.CFrame = CFrame.new((mp0.Position - anchor) * scale + target) * rel
		mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
		mp.Massless = true
		-- its own joint + motion (Glow<Part> moves with <Part>)
		local mv = cfg.moves
			and (cfg.moves[name] or (string.sub(name, 1, 4) == "Glow" and cfg.moves[string.sub(name, 5)]))
		local cc = cfg.centers and cfg.centers[name]
		if mv and cc then
			local j = mv.joint
			local off = Vector3.new(sx * (j[1] - cc[1]), j[2] - cc[2], sz * (j[3] - cc[3])) * scale
			local det = sx * sz -- (a mirror turns rotations the other way)
			local ax = Vector3.new(sx * mv.axis[1], mv.axis[2], sz * mv.axis[3]) * det
			mp:SetAttribute("JointRel", mp.CFrame:VectorToObjectSpace(off) / mp.Size)
			mp:SetAttribute("MAxis", root0:VectorToObjectSpace(ax))
			mp:SetAttribute("MAmp", mv.amp or 0)
			mp:SetAttribute("MSpeed", mv.speed or 1)
			mp:SetAttribute("MPhase", mv.phase or 0)
			mp:SetAttribute("MWalk", mv.walk or 0)
			mp:SetAttribute("MSpin", mv.spin or 0)
		end
		if string.sub(name, 1, 4) == "Glow" or name == "StudGlow" then
			mp.TextureID = ""
			mp.Material = Enum.Material.Neon
			mp.CastShadow = false
			mp.Color = name == "Glow" and Color3.new(glow[1], glow[2], glow[3]) or Color3.new(1, 1, 1)
			mp.Transparency = name == "StudGlow" and 1 or 0
		else
			mp.TextureID = "rbxassetid://" .. tostring(cfg.tex)
			mp.Color = Color3.new(1, 1, 1)
			mp.Material = Enum.Material.SmoothPlastic
			mp.CastShadow = true
		end
		local oldPart = old:FindFirstChild(name)
		-- (a new creature with moving parts only borrows the old model's SIZE: its Theme etc. belong to the old pet)
		if oldPart and not cfg.moves then
			for k, v in pairs(oldPart:GetAttributes()) do
				mp:SetAttribute(k, v)
			end
		end
		mp.Parent = m
	end
	for k, v in pairs(old:GetAttributes()) do
		-- (Anim = "Dragon" / LegsSpread on a cloned dragon would make the new creature move like a dragon)
		if not (cfg.moves and (k == "Anim" or k == "LegsSpread")) then
			m:SetAttribute(k, v)
		end
	end
	m.PrimaryPart = root
	local prev = backup:FindFirstChild(petName)
	if not prev then
		old.Parent = backup
	else
		old:Destroy()
	end
	m.Parent = P3
	src:Destroy()
	table.insert(
		out,
		string.format(
			"%s  scale %.3f  flip %s  h %.2f  parts %d",
			petName,
			scale,
			tostring(flip),
			omx.Y - omn.Y,
			#m:GetChildren()
		)
	)
end

if _G.SH_DRAGON_SKINS then
	local skins = RS:FindFirstChild("PetSkins")
	local n = 0
	for key, id in pairs(_G.SH_DRAGON_SKINS) do
		skins:SetAttribute(key, "rbxassetid://" .. tostring(id))
		n += 1
	end
	table.insert(out, n .. " skins set")
end
table.sort(out)
return table.concat(out, "\n")
