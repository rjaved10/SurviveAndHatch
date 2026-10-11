--!nocheck
-- DRAGONS v8 (Edit mode): the stud-built dragons (tools/dragon_models.py -> blender_dragon_bake.py) replace
-- ReplicatedStorage...Pets3D.Pet_X. Each new model = invisible Root + Body / WingN / WingP / Leg** MeshParts
-- (one shared texture, so ClientFX still flaps the wings and walks the legs) + Glow (Neon, always lit) +
-- StudGlow (Neon studs, lit on mutated pets). It is scaled to the OLD model's height and stood on the same
-- ground line, so pet sizes / KG scaling don't change. Old models are backed up once to
-- ServerStorage.Backup_Pets3D_v7. Safe to run again.
-- _G.SH_DRAGONS = { Pet_X = { model = <asset id>, tex = <image id>, glow = {r, g, b} }, ... }
-- _G.SH_DRAGON_SKINS = { ["Pet_X_Golden"] = <image id>, ... }  (optional: the mutation skins)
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
	local ok, src = pcall(function()
		return IS:LoadAsset(cfg.model)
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
			and p.Name ~= "Glow"
			and p.Name ~= "StudGlow"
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
	-- names follow the side they're on (N = -X) so the leg pairs walk the right way
	local probe = parts.WingN or parts.LegFN or parts.LegBN or parts.LegN
	if probe and probe.Position.X > 0 then
		if parts.WingN and parts.WingP then
			parts.WingN.Name, parts.WingP.Name = "WingP", "WingN"
		end
		for _, a in ipairs({ "LegFN", "LegBN", "LegN" }) do
			local b = string.gsub(a, "N$", "P")
			if parts[a] and parts[b] then
				parts[a].Name, parts[b].Name = b, a
			end
		end
	end
	local vis = {}
	for name, mp in pairs(parts) do
		if name ~= "Glow" and name ~= "StudGlow" then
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
		if name == "Glow" or name == "StudGlow" then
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
		if oldPart then
			for k, v in pairs(oldPart:GetAttributes()) do
				mp:SetAttribute(k, v)
			end
		end
		mp.Parent = m
	end
	for k, v in pairs(old:GetAttributes()) do
		m:SetAttribute(k, v)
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
