--!nocheck
-- ADD STAGES (Edit mode): builds new stages past the end of the track by cloning a template stage
-- (Stages.<T> collision + nests + speed sign, MapParts.<T> floor / brick walls / band), stretching
-- it along Z to the new length and recolouring it. Props (Detail) start empty (place_stage_props).
-- Moves the End wall and grows MapBounds.Stages to the new far end. Backup of Stages/MapParts first.
-- _G.SH_ADD = { template = "Cosmic", stages = { { Key, Index, Length, Z0, Speed,
--               Floor = {c1, c2}, Wall = {c1, c2}, Top = c } , ... } }   (Z0 = hub-side start)
local SS = game:GetService("ServerStorage")
local CFG = _G.SH_ADD
local T = CFG.template
local tStage, tMap = workspace.Stages[T], workspace.MapParts[T]
if not SS:FindFirstChild("Backup_Track_v1") then
	local bk = Instance.new("Folder")
	bk.Name = "Backup_Track_v1"
	workspace.Stages:Clone().Parent = bk
	workspace.MapParts:Clone().Parent = bk
	local mb = workspace:FindFirstChild("MapBounds", true)
	if mb then
		mb:Clone().Parent = bk
	end
	bk.Parent = SS
end
-- the template's span (from its collision geometry)
local tz0, tz1 = -1e9, 1e9
for _, p in ipairs(tStage.Geometry:GetChildren()) do
	tz0 = math.max(tz0, p.Position.Z + p.Size.Z / 2)
	tz1 = math.min(tz1, p.Position.Z - p.Size.Z / 2)
end
local tLen = tz0 - tz1

local function stretch(p, map)
	local a, b = map(p.Position.Z - p.Size.Z / 2), map(p.Position.Z + p.Size.Z / 2)
	p.Size = Vector3.new(p.Size.X, p.Size.Y, math.abs(b - a))
	p.CFrame = CFrame.new(p.Position.X, p.Position.Y, (a + b) / 2) * (p.CFrame - p.CFrame.Position)
end
local function moveModel(m, map)
	local pv = m:GetPivot()
	m:PivotTo(CFrame.new(pv.X, pv.Y, map(pv.Z)) * (pv - pv.Position))
end
local function mapV(v, map)
	return Vector3.new(v.X, v.Y, map(v.Z))
end

local out, farEnd = {}, nil
for _, s in ipairs(CFG.stages) do
	for _, f in ipairs({ workspace.Stages, workspace.MapParts }) do
		local old = f:FindFirstChild(s.Key)
		if old then
			old:Destroy()
		end
	end
	local k = s.Length / tLen
	local function map(z)
		return s.Z0 + (z - tz0) * k
	end
	-- collision + gameplay
	local st = tStage:Clone()
	st.Name = s.Key
	for _, p in ipairs(st.Geometry:GetChildren()) do
		stretch(p, map)
		p.Color = p.Name == "Floor" and s.Floor[1] or p.Name == "Wall" and s.Wall[1] or s.Top
	end
	for _, n in ipairs(st.Nests:GetChildren()) do
		moveModel(n, map)
	end
	local sign = st:FindFirstChild("SpeedSign")
	if sign then
		moveModel(sign, map)
		sign:SetAttribute("Speed", s.Speed)
		if sign:GetAttribute("OrigPos") then
			sign:SetAttribute("OrigPos", mapV(sign:GetAttribute("OrigPos"), map))
		end
	end
	st:SetAttribute("Index", s.Index)
	for _, a in ipairs({ "GuardianPos", "OrigGuardianPos" }) do
		if st:GetAttribute(a) then
			st:SetAttribute(a, mapV(st:GetAttribute(a), map))
		end
	end
	st.Parent = workspace.Stages
	-- visuals
	local mp = tMap:Clone()
	mp.Name = s.Key
	local det = mp:FindFirstChild("Detail")
	if det then
		det:ClearAllChildren()
	end
	for _, p in ipairs(mp:GetDescendants()) do
		if p:IsA("BasePart") then
			stretch(p, map)
			local par = p.Parent.Name
			if par == "Floor" then
				p.Color = s.Floor[1]
			elseif p.Name == "StageBand" then
				p.Color = s.Floor[2]
			elseif p.Name == "Wall" then
				p.Color = s.Wall[1]
			elseif p.Name == "Trim" then
				p.Color = s.Wall[2]
			elseif p.Name == "Cap" then
				p.Color = s.Top:Lerp(Color3.new(0, 0, 0), 0.12)
			end
		end
	end
	mp.Parent = workspace.MapParts
	farEnd = s.Z0 - s.Length
	table.insert(out, string.format("%s: z %.0f .. %.0f", s.Key, s.Z0, farEnd))
end
-- the template's wall ACROSS the lane (at its far end) must only exist on the very last stage:
-- remove it from every stage except the farthest one (the End wall closes the map)
do
	local last, lastZ = nil, 1e9
	for _, mpS in ipairs(workspace.MapParts:GetChildren()) do
		local f = mpS:FindFirstChild("Floor")
		local fp = f and f:FindFirstChildWhichIsA("BasePart")
		if fp and fp.Position.Z < lastZ then
			last, lastZ = mpS, fp.Position.Z
		end
	end
	for _, mpS in ipairs(workspace.MapParts:GetChildren()) do
		local bw = mpS:FindFirstChild("BrickWalls")
		local mine = mpS.Name == T
		for _, st in ipairs(CFG.stages) do
			mine = mine or mpS.Name == st.Key
		end
		if bw and mpS ~= last and mine then
			for _, p in ipairs(bw:GetChildren()) do
				if p:IsA("BasePart") and p.Size.X > 40 then
					p:Destroy()
				end
			end
		end
	end
end
-- the end wall + the map bounds follow the new far end
if farEnd then
	local endF = workspace.Stages:FindFirstChild("End")
	if endF then
		local _, z = nil, -1e9
		for _, p in ipairs(endF:GetDescendants()) do
			if p:IsA("BasePart") then
				z = math.max(z, p.Position.Z)
			end
		end
		local dz = (farEnd - 2) - z
		for _, p in ipairs(endF:GetDescendants()) do
			if p:IsA("BasePart") then
				p.CFrame = p.CFrame + Vector3.new(0, 0, dz)
			end
		end
	end
	-- the stage corridor bounds: a part can't be longer than 2048 studs, so it's split into chunks
	-- (OutOfBounds keeps players inside ANY box): Stages, Stages2, Stages3 ... from the safe line to the end
	local mb = workspace:FindFirstChild("MapBounds", true)
	local b = mb and mb:FindFirstChild("Stages")
	if b then
		for _, c in ipairs(mb:GetChildren()) do
			if c ~= b and string.sub(c.Name, 1, 6) == "Stages" then
				c:Destroy()
			end
		end
		local far = farEnd - 8
		local n, z = 0, -20
		while z > far do
			n += 1
			local z2 = math.max(far, z - 2000)
			local box = n == 1 and b or b:Clone()
			box.Name = n == 1 and "Stages" or ("Stages" .. n)
			box.Size = Vector3.new(b.Size.X, b.Size.Y, z - z2 + 4)
			box.CFrame = CFrame.new(b.Position.X, b.Position.Y, (z + z2) / 2)
			box.Parent = mb
			z = z2
		end
	end
end
return table.concat(out, "\n")
