--!nocheck
-- REMAP STAGE LENGTHS (Edit mode): squeezes / stretches the stage track along Z to new per-stage lengths.
-- A piecewise-linear map f(z) takes every old stage span to its new span (hub side of the safe line
-- untouched, everything past the end just shifts). Floors / walls / invisible collision (axis-aligned)
-- get BOTH ends mapped, so they resize and stay joined; decor models, nests (as a group), signs and
-- guardian homes only MOVE (no distortion). Backup of Stages/MapParts/MapBounds first.
-- _G.SH_REMAP = { old = {240,240,...} (current lengths, hub -> end), new = {160,180,...} }
local SS = game:GetService("ServerStorage")
local SAFE = -22
local CFG = _G.SH_REMAP
local ORDER = CFG.order or { "Meadow", "Desert", "Frozen", "Volcano", "Storm", "Cosmic" }
-- (built-by-script folders aren't stretched: they're destroyed here and rebuilt afterwards
--  by place_setpieces.luau / dress_stage.luau at the new lengths)
local REBUILT = { Detail = true, Dressing = true }

local spans = {}
local zo, zn = SAFE, SAFE
for i = 1, #ORDER do
	local lo, ln = CFG.old[i], CFG.new[i]
	spans[i] = { z0o = zo, z1o = zo - lo, z0n = zn, k = ln / lo }
	zo, zn = zo - lo, zn - ln
end
local endShift = zn - zo
-- gameplay spots (nests, guardian homes, signs) keep their distance from the stage's hub-side start,
-- so the Meadow guardian doesn't creep back toward the safe line (clamped inside a shorter stage)
local function keepDepth(z)
	for i, s in ipairs(spans) do
		if z <= s.z0o and z >= s.z1o then
			return s.z0n - math.min(s.z0o - z, CFG.new[i] - 12)
		end
	end
	return z
end
local function f(z)
	if z >= SAFE then
		return z
	end
	for _, s in ipairs(spans) do
		if z >= s.z1o then
			return s.z0n + (z - s.z0o) * s.k
		end
	end
	return z + endShift
end

-- backup (once)
if not SS:FindFirstChild("Backup_TrackRemap") then
	local bk = Instance.new("Folder")
	bk.Name = "Backup_TrackRemap"
	for _, n in ipairs({ "Stages", "MapParts", "MapBounds" }) do
		workspace[n]:Clone().Parent = bk
	end
	bk.Parent = SS
end

local resized, moved = 0, 0
local function structural(p)
	local cf = p.CFrame
	local axes = { { cf.RightVector, "X" }, { cf.UpVector, "Y" }, { cf.LookVector, "Z" } }
	for _, a in ipairs(axes) do
		if math.abs(a[1].Z) > 0.999 then
			local e = p.Size[a[2]]
			local za, zb = f(p.Position.Z - e / 2), f(p.Position.Z + e / 2)
			local ne = math.abs(zb - za)
			local sz = p.Size
			p.Size = Vector3.new(a[2] == "X" and ne or sz.X, a[2] == "Y" and ne or sz.Y, a[2] == "Z" and ne or sz.Z)
			p.CFrame = cf + Vector3.new(0, 0, (za + zb) / 2 - p.Position.Z)
			resized += 1
			return
		end
	end
	p.CFrame = cf + Vector3.new(0, 0, f(cf.Z) - cf.Z) -- rotated: just move
	moved += 1
end
local function structuralAll(root)
	for _, d in ipairs(root:GetDescendants()) do
		if d:IsA("BasePart") then
			structural(d)
		end
	end
end
local function shiftThing(x)
	if x:IsA("Model") then
		local pv = x:GetPivot()
		x:PivotTo(pv + Vector3.new(0, 0, f(pv.Z) - pv.Z))
		moved += 1
	elseif x:IsA("BasePart") then
		x.CFrame = x.CFrame + Vector3.new(0, 0, f(x.Position.Z) - x.Position.Z)
		moved += 1
	else
		for _, c in ipairs(x:GetChildren()) do
			shiftThing(c)
		end
	end
end

for _, sf in ipairs(workspace.Stages:GetChildren()) do
	if sf:FindFirstChild("Geometry") then
		structuralAll(sf.Geometry)
	end
	if sf:FindFirstChild("LavaGlow") then
		structuralAll(sf.LavaGlow)
	end
	if sf.Name == "End" then
		shiftThing(sf)
	end
	local sign = sf:FindFirstChild("SpeedSign")
	if sign then
		local pv = sign:GetPivot()
		sign:PivotTo(pv + Vector3.new(0, 0, keepDepth(pv.Z) - pv.Z))
	end
	local nests = sf:FindFirstChild("Nests")
	if nests and #nests:GetChildren() > 0 then
		local c = 0
		for _, n in ipairs(nests:GetChildren()) do
			c += n:GetPivot().Z
		end
		c /= #nests:GetChildren()
		local dz = keepDepth(c) - c -- the cluster moves together (spacing kept)
		for _, n in ipairs(nests:GetChildren()) do
			n:PivotTo(n:GetPivot() + Vector3.new(0, 0, dz))
		end
	end
	local gp = sf:GetAttribute("GuardianPos")
	if gp then
		sf:SetAttribute("GuardianPos", Vector3.new(gp.X, gp.Y, keepDepth(gp.Z)))
	end
	for _, n in ipairs({ "Guardian", "SummonCircle" }) do -- they live with the guardian's home
		local g = sf:FindFirstChild(n)
		if g and gp then
			local dz = keepDepth(gp.Z) - gp.Z
			if g:IsA("Model") then
				g:PivotTo(g:GetPivot() + Vector3.new(0, 0, dz))
			elseif g:IsA("BasePart") then
				g.CFrame += Vector3.new(0, 0, dz)
			end
		end
	end
end
for _, mf in ipairs(workspace.MapParts:GetChildren()) do
	if mf.Name ~= "HubMap" then
		for _, sub in ipairs(mf:GetChildren()) do
			if REBUILT[sub.Name] then
				sub:Destroy()
			elseif sub.Name == "Decor" then
				shiftThing(sub)
			else
				structuralAll(sub)
			end
		end
	end
end
for _, mb in ipairs(workspace.MapBounds:GetChildren()) do
	if mb:IsA("BasePart") and mb.Name ~= "Hub" then
		structural(mb)
		-- a part can't be longer than 2048 studs: Roblox quietly clamps it, which opens a GAP in the bounds
		-- (OutOfBounds then walls players off). Re-split the boxes by hand if this fires.
		if mb.Size.Z >= 2047.9 then
			warn("[remap] MapBounds." .. mb.Name .. " hit the 2048-stud part limit: split the bounds boxes!")
		end
	end
end
-- each stage's band (the coloured start line) sits exactly on its stage's hub-side edge
-- (stretching moved them off before: Candy's showed up as a strip inside Abyss)
for _, mf in ipairs(workspace.MapParts:GetChildren()) do
	local b, fl = mf:FindFirstChild("StageBand"), mf:FindFirstChild("Floor")
	fl = fl and fl:FindFirstChildWhichIsA("BasePart")
	if b and fl then
		b.Size = Vector3.new(fl.Size.X, b.Size.Y, 6)
		b.CFrame = CFrame.new(fl.Position.X, b.Position.Y, fl.Position.Z + fl.Size.Z / 2 - 3)
	end
end
task.wait()
return string.format("resized %d, moved %d; track end %.0f -> %.0f", resized, moved, zo, zn)
