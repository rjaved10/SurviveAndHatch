--!nocheck
-- STAGE DETAIL v2 (Edit mode): scatters a stage's baked prop kit (ServerStorage.ModelInbox.pr_<Stage>_<Prop>,
-- from tools/stage_props_v2.py) with a LAYOUT of its own, so every stage looks different. Textures go on
-- MeshPart.TextureID. The running lane (|x| < Lane), the nests and the guardian (+ a view to it) stay clear.
-- Big props also line both wall tops. Rebuilds MapParts.<Stage>.Detail.
-- _G.SH_PROPS = { Stage, Seed, Layout = "Grove" | "Reef" | "Arch" | "Scatter" | "Rows",
--   Props = { Name = { tex = "rbxassetid://..", size = Vector3 } },
--   Top = {..} (wall tops), Hero = {..} (big floor props), Small = {..} (small floor props), Lane = 22 }
local SS = game:GetService("ServerStorage")
local C = _G.SH_PROPS
local rng = Random.new(C.Seed or 1)
local mp = workspace.MapParts[C.Stage]
local old = mp:FindFirstChild("Detail")
if old then
	old:Destroy()
end
local folder = Instance.new("Folder")
folder.Name = "Detail"
local HALF = 70 -- Config.PathHalfWidth

local rp = RaycastParams.new()
rp.FilterType = Enum.RaycastFilterType.Include
rp.FilterDescendantsInstances = { workspace.MapParts, workspace.Stages }
local function groundAt(x, z)
	local r = workspace:Raycast(Vector3.new(x, 80, z), Vector3.new(0, -120, 0), rp)
	return r and r.Position.Y
end

local keepOut = {}
local sf = workspace.Stages[C.Stage]
for _, n in ipairs(sf.Nests:GetChildren()) do
	table.insert(keepOut, { p = n:GetPivot().Position, r = 12 })
end
local sign = sf:FindFirstChild("SpeedSign")
if sign then
	table.insert(keepOut, { p = sign:GetPivot().Position, r = 8 })
end
local gp = sf:GetAttribute("GuardianPos")
local guardBox = nil
if gp then
	table.insert(keepOut, { p = gp, r = 28 })
	guardBox = { x0 = math.min(0, gp.X), x1 = math.max(0, gp.X), z0 = gp.Z - 16, z1 = gp.Z + 16 }
end
local LANE = C.Lane or 22
local function clear(x, z)
	if math.abs(x) < LANE or math.abs(x) > HALF - 3 then
		return false
	end
	if guardBox and x >= guardBox.x0 - 4 and x <= guardBox.x1 + 4 and z >= guardBox.z0 and z <= guardBox.z1 then
		return false
	end
	for _, k in ipairs(keepOut) do
		if (Vector3.new(x, 0, z) - k.p * Vector3.new(1, 0, 1)).Magnitude < k.r then
			return false
		end
	end
	return true
end

local made = 0
local function place(name, x, z, scale, yaw, tilt)
	local def = C.Props[name]
	local src = SS.ModelInbox:FindFirstChild("pr_" .. C.Stage .. "_" .. name)
	src = src and src:FindFirstChildWhichIsA("MeshPart", true)
	local y = groundAt(x, z)
	if not (def and src and y) then
		return
	end
	local m = src:Clone()
	for _, ch in ipairs(m:GetChildren()) do
		ch:Destroy()
	end
	m.Name = name
	m.Size = def.size * scale
	m.TextureID = def.tex
	m.Color = Color3.new(1, 1, 1)
	m.CFrame = CFrame.new(x, y + m.Size.Y / 2 - 0.05, z)
		* CFrame.Angles(0, yaw or rng:NextNumber(0, math.pi * 2), 0)
		* CFrame.Angles(tilt or 0, 0, 0)
	m.Anchored, m.CanCollide, m.CanQuery, m.CanTouch = true, false, false, false
	m.CastShadow = true
	m.Parent = folder
	made += 1
end
local function pick(list)
	return list[rng:NextInteger(1, #list)]
end

local fl = mp.Floor:FindFirstChildWhichIsA("BasePart")
local z0, z1 = fl.Position.Z + fl.Size.Z / 2 - 6, fl.Position.Z - fl.Size.Z / 2 + 6

-- wall tops: big props along both walls (every layout)
for _, side in ipairs({ -1, 1 }) do
	local z = z0 - rng:NextNumber(2, 8)
	while z > z1 do
		for lane, xoff in ipairs({ 77, 89 }) do
			local zz = z + (lane == 2 and 6 or 0) + rng:NextNumber(-2, 2)
			if zz < z0 and zz > z1 then
				place(pick(C.Top), side * (xoff + rng:NextNumber(-2, 2)), zz, rng:NextNumber(0.85, 1.2))
			end
		end
		z -= rng:NextNumber(11, 15)
	end
end

local L = C.Layout or "Rows"
if L == "Grove" then
	-- dense groves hugging the walls, alternating sides, with undergrowth round each
	local z, side = z0 - 8, 1
	while z > z1 + 6 do
		local cx = side * rng:NextNumber(HALF - 20, HALF - 10)
		for _ = 1, rng:NextInteger(2, 3) do
			local x, zz = cx + rng:NextNumber(-7, 7), z + rng:NextNumber(-7, 7)
			if clear(x, zz) then
				place(pick(C.Hero), x, zz, rng:NextNumber(0.9, 1.25))
			end
		end
		for _ = 1, rng:NextInteger(4, 7) do
			local a, r = rng:NextNumber(0, math.pi * 2), rng:NextNumber(6, 13)
			local x, zz = cx + math.cos(a) * r, z + math.sin(a) * r
			if clear(x, zz) then
				place(pick(C.Small), x, zz, rng:NextNumber(1, 1.8))
			end
		end
		side = -side
		z -= rng:NextNumber(16, 24)
	end
elseif L == "Reef" then
	-- a big hero prop with a ring of small ones around it, scattered over both sides
	local z = z0 - 10
	while z > z1 + 8 do
		for _, side in ipairs({ -1, 1 }) do
			if rng:NextNumber() < 0.8 then
				local cx, cz = side * rng:NextNumber(LANE + 10, HALF - 10), z + rng:NextNumber(-8, 8)
				if clear(cx, cz) then
					place(pick(C.Hero), cx, cz, rng:NextNumber(1, 1.4))
					for k = 1, rng:NextInteger(3, 5) do
						local a = k / 5 * math.pi * 2 + rng:NextNumber(-0.4, 0.4)
						local x, zz = cx + math.cos(a) * rng:NextNumber(5, 8), cz + math.sin(a) * rng:NextNumber(5, 8)
						if clear(x, zz) then
							place(pick(C.Small), x, zz, rng:NextNumber(0.9, 1.6))
						end
					end
				end
			end
		end
		z -= rng:NextNumber(26, 34)
	end
elseif L == "Arch" then
	-- gateways: matching hero props on both sides of the lane every ~40 studs, small props along the walls
	local z = z0 - 14
	while z > z1 + 8 do
		local name = pick(C.Hero)
		local x = LANE + rng:NextNumber(4, 8)
		if clear(x, z) and clear(-x, z) then
			place(name, x, z, 1.25, math.pi / 2)
			place(name, -x, z, 1.25, -math.pi / 2)
		end
		for _, side in ipairs({ -1, 1 }) do
			for _ = 1, 2 do
				local xx, zz = side * rng:NextNumber(HALF - 18, HALF - 5), z + rng:NextNumber(-18, 18)
				if clear(xx, zz) then
					place(pick(C.Small), xx, zz, rng:NextNumber(1, 1.7))
				end
			end
		end
		z -= rng:NextNumber(36, 44)
	end
elseif L == "Scatter" then
	-- wreckage dumped anywhere off the lane, knocked over at odd angles
	local n = math.floor((z0 - z1) / 6)
	for _ = 1, n do
		local side = rng:NextNumber() < 0.5 and -1 or 1
		local x, z = side * rng:NextNumber(LANE, HALF - 4), rng:NextNumber(z1 + 3, z0 - 3)
		if clear(x, z) then
			local hero = rng:NextNumber() < 0.35
			place(
				pick(hero and C.Hero or C.Small),
				x,
				z,
				rng:NextNumber(0.9, hero and 1.3 or 1.8),
				nil,
				rng:NextNumber(-0.18, 0.18)
			)
		end
	end
else
	-- rows: heroes along the edges, small props scattered
	for _, side in ipairs({ -1, 1 }) do
		local z = z0 - rng:NextNumber(4, 12)
		while z > z1 + 4 do
			local x = side * rng:NextNumber(HALF - 16, HALF - 8)
			if clear(x, z) then
				place(pick(C.Hero), x, z, rng:NextNumber(0.85, 1.15))
			end
			z -= rng:NextNumber(18, 30)
		end
	end
	for _ = 1, math.floor((z0 - z1) / 7) do
		local side = rng:NextNumber() < 0.5 and -1 or 1
		local x, z = side * rng:NextNumber(LANE, HALF - 4), rng:NextNumber(z1 + 3, z0 - 3)
		if clear(x, z) then
			place(pick(C.Small), x, z, rng:NextNumber(1.2, 2.2))
		end
	end
end
folder.Parent = mp
return C.Stage .. " (" .. L .. "): " .. made .. " props placed"
