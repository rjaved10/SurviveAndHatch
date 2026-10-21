--!nocheck
-- LONGER RUNS (Edit mode, DESIGN_runs_and_bosses.md "Longer stages"): stretches the stage track along Z to new
-- per-stage lengths AND moves each stage's nest cluster deep into it, so the run back to the stage's checkpoint
-- (its hub-side entrance, Z0) takes the target time at the stage's sign speed.
--   floors / walls / bounds (axis-aligned)   both ends mapped: they stretch and stay joined; anything that
--                                            would pass Roblox's 2048-stud part limit is split into pieces
--   decor, set pieces (Detail), the End      move with the stretch (spread out, nothing lost)
--   Dressing (dress_stage.luau)              destroyed: re-run dress_stage.luau at the new lengths
--   nests                                    the cluster moves together so its centre sits NestDepth[stage]
--                                            studs past the stage's new Z0; the guardian home moves with it
--   speed sign                               keeps its distance from the entrance
-- Backup first (ServerStorage.Backup_RunsRemap: Stages, MapParts, MapBounds).
-- _G.SH_RUNS = { order = {...}, old = {...}, new = {...}, nestDepth = { Desert = 378, ... } }
local SS = game:GetService("ServerStorage")
local SAFE = -22
local CFG = _G.SH_RUNS
local ORDER = CFG.order
local REBUILT = { Dressing = true }
local MAXLEN = 2000 -- (pieces stay under the 2048 limit)

local spans, byKey = {}, {}
local zo, zn = SAFE, SAFE
for i = 1, #ORDER do
	local lo, ln = CFG.old[i], CFG.new[i]
	spans[i] = { key = ORDER[i], z0o = zo, z1o = zo - lo, z0n = zn, k = ln / lo }
	byKey[ORDER[i]] = spans[i]
	zo, zn = zo - lo, zn - ln
end
local endShift = zn - zo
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
local function keepDepth(z) -- (same distance from the stage's entrance)
	for _, s in ipairs(spans) do
		if z <= s.z0o and z >= s.z1o then
			return s.z0n - (s.z0o - z)
		end
	end
	return f(z)
end

if not SS:FindFirstChild("Backup_RunsRemap") then
	local bk = Instance.new("Folder")
	bk.Name = "Backup_RunsRemap"
	for _, n in ipairs({ "Stages", "MapParts", "MapBounds" }) do
		workspace[n]:Clone().Parent = bk
	end
	bk.Parent = SS
end

local resized, moved, split = 0, 0, 0
local function structural(p)
	local cf = p.CFrame
	local axes = { { cf.RightVector, "X" }, { cf.UpVector, "Y" }, { cf.LookVector, "Z" } }
	for _, a in ipairs(axes) do
		if math.abs(a[1].Z) > 0.999 then
			local e = p.Size[a[2]]
			local za, zb = f(p.Position.Z - e / 2), f(p.Position.Z + e / 2)
			local lo, ne = math.min(za, zb), math.abs(zb - za)
			local n = math.max(1, math.ceil(ne / MAXLEN))
			local seg = ne / n
			local function setLen(q, len, zc)
				local sz = q.Size
				q.Size =
					Vector3.new(a[2] == "X" and len or sz.X, a[2] == "Y" and len or sz.Y, a[2] == "Z" and len or sz.Z)
				q.CFrame = cf + Vector3.new(0, 0, zc - cf.Z)
			end
			for i = n - 1, 1, -1 do -- (the extra pieces first: clones of the untouched part)
				local q = p:Clone()
				setLen(q, seg, lo + seg * (i + 0.5))
				q.Parent = p.Parent
				split += 1
			end
			setLen(p, seg, lo + seg * 0.5)
			resized += 1
			return
		end
	end
	p.CFrame = cf + Vector3.new(0, 0, f(cf.Z) - cf.Z) -- rotated: just move
	moved += 1
end
local function structuralAll(root)
	local list = {}
	for _, d in ipairs(root:GetDescendants()) do
		if d:IsA("BasePart") then
			table.insert(list, d)
		end
	end
	for i, d in ipairs(list) do
		structural(d)
		if i % 400 == 0 then
			task.wait()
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

local report = {}
for _, sf in ipairs(workspace.Stages:GetChildren()) do
	local sp = byKey[sf.Name]
	-- the nests + guardian home: measured BEFORE the stretch, moved after
	local nestDz
	local nests = sf:FindFirstChild("Nests")
	if sp and nests and #nests:GetChildren() > 0 then
		local c = 0
		for _, n in ipairs(nests:GetChildren()) do
			c += n:GetPivot().Z
		end
		c /= #nests:GetChildren()
		local want = CFG.nestDepth[sf.Name]
		local target = want and (sp.z0n - want) or keepDepth(c)
		nestDz = target - c
		for _, n in ipairs(nests:GetChildren()) do
			n:PivotTo(n:GetPivot() + Vector3.new(0, 0, nestDz))
		end
		table.insert(report, string.format("%s nests %.0f deep", sf.Name, sp.z0n - target))
	end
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
	local gp = sf:GetAttribute("GuardianPos")
	if gp and nestDz then
		sf:SetAttribute("GuardianPos", gp + Vector3.new(0, 0, nestDz))
		for _, n in ipairs({ "Guardian", "SummonCircle" }) do
			local g = sf:FindFirstChild(n)
			if g and g:IsA("Model") then
				g:PivotTo(g:GetPivot() + Vector3.new(0, 0, nestDz))
			elseif g and g:IsA("BasePart") then
				g.CFrame += Vector3.new(0, 0, nestDz)
			end
		end
	end
	task.wait()
end
for _, mf in ipairs(workspace.MapParts:GetChildren()) do
	if mf.Name ~= "HubMap" then
		for _, sub in ipairs(mf:GetChildren()) do
			if REBUILT[sub.Name] then
				sub:Destroy()
			elseif sub.Name == "Decor" or sub.Name == "Detail" then
				shiftThing(sub)
			else
				structuralAll(sub)
			end
		end
		task.wait()
	end
end
-- the stage bounds: rebuilt as straight boxes from the safe line to the new end (the old ones were not all
-- axis-aligned - one was turned ~18 degrees and only moved, which left two gaps OutOfBounds would wall off)
do
	local tmpl
	for _, mb in ipairs(workspace.MapBounds:GetChildren()) do
		if mb:IsA("BasePart") and mb.Name ~= "Hub" then
			tmpl = tmpl or mb:Clone()
			mb:Destroy()
		end
	end
	local zTop, zEnd = SAFE + 2, zn - 13
	local n = math.ceil((zTop - zEnd) / MAXLEN)
	local seg = (zTop - zEnd) / n
	for i = 0, n - 1 do
		local p = tmpl:Clone()
		p.Name = "Stages" .. (i + 1)
		p.Size = Vector3.new(CFG.boundsWidth or 218, tmpl.Size.Y, seg + 2)
		p.CFrame = CFrame.new(0, tmpl.Position.Y, zTop - seg * (i + 0.5))
		p.Parent = workspace.MapBounds
	end
end
-- each stage's band (the coloured start line) sits exactly on its stage's hub-side edge
for _, mf in ipairs(workspace.MapParts:GetChildren()) do
	local sp = byKey[mf.Name]
	local b = mf:FindFirstChild("StageBand")
	local fl = mf:FindFirstChild("Floor")
	fl = fl and fl:FindFirstChildWhichIsA("BasePart")
	if b and fl and sp then
		b.Size = Vector3.new(fl.Size.X, b.Size.Y, 6)
		b.CFrame = CFrame.new(fl.Position.X, b.Position.Y, sp.z0n - 3)
	end
end
return string.format(
	"resized %d (+%d split pieces), moved %d; track end %.0f -> %.0f\n%s",
	resized,
	split,
	moved,
	zo,
	zn,
	table.concat(report, "\n")
)
