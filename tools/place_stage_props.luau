--!nocheck
-- STAGE DETAIL (Edit mode): scatters a stage's baked prop kit (ServerStorage.ModelInbox.pr_<Stage>_<Prop>)
-- like the reference: big props in rows along BOTH wall tops, small props along the floor edges, the
-- running lane in the middle and the nests / guardian kept clear. Rebuilds MapParts.<Stage>.Detail.
-- _G.SH_PROPS = { Stage = "Meadow", Props = { Name = { tex = {color, normal}, size = Vector3 } },
--   Top = {"TreeTall", ...} (wall tops), Floor = {"Rock", ...} (floor edges), Seed = n }
local SS = game:GetService("ServerStorage")
local Config = require(game:GetService("ReplicatedStorage").Config)
local C = _G.SH_PROPS
local st = Config.StageIndex[C.Stage]
local rng = Random.new(C.Seed or 1)
local mp = workspace.MapParts[C.Stage]
local old = mp:FindFirstChild("Detail")
if old then
	old:Destroy()
end
local folder = Instance.new("Folder")
folder.Name = "Detail"

local rp = RaycastParams.new()
rp.FilterType = Enum.RaycastFilterType.Include
rp.FilterDescendantsInstances = { workspace.MapParts, workspace.Stages }
local function groundAt(x, z)
	local r = workspace:Raycast(Vector3.new(x, 80, z), Vector3.new(0, -120, 0), rp)
	return r and r.Position.Y
end

-- stay away from the stage's nests + guardian (and the safe line)
local keepOut = {}
local sf = workspace.Stages[C.Stage]
for _, n in ipairs(sf.Nests:GetChildren()) do
	table.insert(keepOut, { p = n:GetPivot().Position, r = 12 })
end
local gp = sf:GetAttribute("GuardianPos")
if gp then
	table.insert(keepOut, { p = gp, r = 18 })
end
local function clear(x, z)
	for _, k in ipairs(keepOut) do
		if (Vector3.new(x, 0, z) - k.p * Vector3.new(1, 0, 1)).Magnitude < k.r then
			return false
		end
	end
	return true
end

local made = 0
local function place(name, x, z, scale)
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
	m.CFrame = CFrame.new(x, y + m.Size.Y / 2 - 0.05, z) * CFrame.Angles(0, rng:NextNumber(0, math.pi * 2), 0)
	m.Anchored, m.CanCollide, m.CanQuery, m.CanTouch = true, false, false, false
	m.CastShadow = true
	local sa = Instance.new("SurfaceAppearance")
	sa.ColorMap, sa.NormalMap = def.tex[1], def.tex[2]
	sa.Parent = m
	m.Parent = folder
	made += 1
end

local z0, z1 = st.Z0 - 6, st.Z1 + 6
-- wall tops: rows of big props on both sides (two lines, staggered)
for _, side in ipairs({ -1, 1 }) do
	local z = z0 - rng:NextNumber(2, 8)
	while z > z1 do
		for lane, xoff in ipairs({ 77, 89 }) do
			local zz = z + (lane == 2 and 6 or 0) + rng:NextNumber(-2, 2)
			if zz < z0 and zz > z1 then
				local pick = C.Top[rng:NextInteger(1, #C.Top)]
				place(pick, side * (xoff + rng:NextNumber(-2, 2)), zz, rng:NextNumber(0.85, 1.2))
			end
		end
		z -= rng:NextNumber(11, 15)
	end
end
-- floor edges: a few small props hugging the walls (the middle stays clear)
for _, side in ipairs({ -1, 1 }) do
	local z = z0 - rng:NextNumber(6, 14)
	while z > z1 do
		local x = side * rng:NextNumber(60, 66)
		if clear(x, z) then
			place(C.Floor[rng:NextInteger(1, #C.Floor)], x, z, rng:NextNumber(1.4, 2.0))
		end
		z -= rng:NextNumber(16, 26)
	end
end
folder.Parent = mp
return C.Stage .. ": " .. made .. " props placed"
