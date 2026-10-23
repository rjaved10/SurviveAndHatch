-- =====================================================================
--  LANDMARKS  (GameServer > Landmarks)
--  Huge themed set pieces standing just OUTSIDE each stage's side walls (owner: "we need more props and designs
--  since each stage is bigger now" -> "big themed landmarks", Volcano onward): tall enough to tower over the 41-stud
--  walls, so you see them as you run without them ever being in the way. Each is a baked Claude Design model
--  (tools/claude_design/bosses/LM_*.js -> SHMeshTemplates.LM_<Name>, piece centres in LandmarkData), turned to face
--  the path. Built once at start, into each stage's MapParts.<Stage>.Decor.
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))

local WALL_X = 127 -- the stages' side walls (MapParts.<Stage>.BrickWalls)
-- { Stage, Model, Side (-1 left / +1 right as you run in), At (0 = stage front .. 1 = its far end), Scale, Out (studs
-- past the wall to its centre) }
local PLACES = {
	{ Stage = "Volcano", Model = "LM_VolcanoMountain", Side = -1, At = 0.5, Scale = 4.2, Out = 110 },
	{ Stage = "Volcano", Model = "LM_VolcanoSkull", Side = 1, At = 0.28, Scale = 3.6, Out = 75 },
	{ Stage = "Storm", Model = "LM_StormTemple", Side = 1, At = 0.4, Scale = 3.2, Out = 90 },
	{ Stage = "Storm", Model = "LM_StormTower", Side = -1, At = 0.72, Scale = 3.2, Out = 70 },
	{ Stage = "Cosmic", Model = "LM_CosmicPlanet", Side = -1, At = 0.35, Scale = 3.0, Out = 110 },
	{ Stage = "Cosmic", Model = "LM_CosmicObservatory", Side = 1, At = 0.68, Scale = 3.2, Out = 70 },
	{ Stage = "Jungle", Model = "LM_JungleTree", Side = 1, At = 0.3, Scale = 3.2, Out = 70 },
	{ Stage = "Jungle", Model = "LM_JungleTemple", Side = -1, At = 0.62, Scale = 3.8, Out = 90 },
	{ Stage = "Abyss", Model = "LM_AbyssShip", Side = -1, At = 0.38, Scale = 3.4, Out = 80 },
	{ Stage = "Abyss", Model = "LM_AbyssLighthouse", Side = 1, At = 0.66, Scale = 3.0, Out = 70 },
	{ Stage = "Candy", Model = "LM_CandyCastle", Side = 1, At = 0.45, Scale = 3.8, Out = 90 },
	{ Stage = "Candy", Model = "LM_CandyLollipops", Side = -1, At = 0.25, Scale = 3.2, Out = 70 },
	{ Stage = "Crystal", Model = "LM_CrystalSpire", Side = -1, At = 0.42, Scale = 3.0, Out = 80 },
	{ Stage = "Crystal", Model = "LM_CrystalGeode", Side = 1, At = 0.7, Scale = 3.6, Out = 80 },
	{ Stage = "Wasteland", Model = "LM_WasteTower", Side = 1, At = 0.36, Scale = 2.8, Out = 100 },
	{ Stage = "Wasteland", Model = "LM_WasteJunk", Side = -1, At = 0.6, Scale = 3.6, Out = 75 },
	{ Stage = "Shadow", Model = "LM_ShadowCastle", Side = -1, At = 0.5, Scale = 2.8, Out = 110 },
	{ Stage = "Shadow", Model = "LM_ShadowTree", Side = 1, At = 0.3, Scale = 3.2, Out = 70 },
}

return function(Ctx)
	local API = {}
	local ok, LandmarkData = pcall(function()
		return require(ReplicatedStorage:WaitForChild("LandmarkData", 10))
	end)
	if not ok or type(LandmarkData) ~= "table" then
		return API
	end
	local maps = workspace:WaitForChild("MapParts", 30)
	local built = 0
	for _, pl in ipairs(PLACES) do
		local st = Config.StageIndex[pl.Stage]
		local data = LandmarkData[pl.Model]
		if st and data then
			local z = st.Z0 + (st.Z1 - st.Z0) * pl.At
			local pos = Vector3.new(pl.Side * (WALL_X + pl.Out), 0, z)
			-- faces the path (the meshes load turned half round: front toward the frame's +Z, piece spots mirrored)
			local F = CFrame.lookAt(pos, Vector3.new(0, 0, z)) * CFrame.Angles(0, math.pi, 0)
			local m = Instance.new("Model")
			m.Name = pl.Model
			local any = false
			for piece, c in pairs(data) do
				local mp = SHMeshes.get(pl.Model, piece)
				if mp then
					mp.Size *= pl.Scale
					mp.CFrame = F * CFrame.new(-c.X * pl.Scale, c.Y * pl.Scale, -c.Z * pl.Scale)
					mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
					mp.CastShadow = false
					mp.Parent = m
					any = true
				end
			end
			if any then
				local stageMap = maps and maps:FindFirstChild(pl.Stage)
				local decor = stageMap and stageMap:FindFirstChild("Decor")
				m.Parent = decor or workspace
				built += 1
			end
		end
	end
	-- ===== EDGE PROPS (owner: "i just want the stages to feel less empty because its so long" + "different diff layouts
	-- though cause its just gonna be repitiive"): each stage's own themed props (EP_<Stage><Name>), laid along both walls
	-- in ZONES, each zone a different arrangement (never the same twice in a row), seeded per stage so it's always the
	-- same map. Skips anything that would land on obstacles, the nests or the guardian. The middle stays open.
	local SETS = {
		Volcano = { "EP_VolcanoRocks", "EP_VolcanoSpires", "EP_VolcanoBrazier", "EP_VolcanoVent" },
		Storm = { "EP_StormCrystal", "EP_StormRod", "EP_StormRuin", "EP_StormCloud" },
		Cosmic = { "EP_CosmicMeteor", "EP_CosmicCrystal", "EP_CosmicDish", "EP_CosmicLamp" },
		Jungle = { "EP_JungleFerns", "EP_JungleMushroom", "EP_JungleTotem", "EP_JungleFlower" },
		Abyss = { "EP_AbyssCoral", "EP_AbyssAnchor", "EP_AbyssChest", "EP_AbyssKelp" },
		Candy = { "EP_CandyCane", "EP_CandyGumdrops", "EP_CandyCupcake", "EP_CandyDonut" },
		Crystal = { "EP_CrystalCluster", "EP_CrystalShards", "EP_CrystalLamp", "EP_CrystalRock" },
		Wasteland = { "EP_WasteBarrels", "EP_WasteTyres", "EP_WasteCar", "EP_WasteSign" },
		Shadow = { "EP_ShadowGraves", "EP_ShadowCrystal", "EP_ShadowLantern", "EP_ShadowBones" },
	}
	local EDGE_IN, EDGE_OUT = 84, 116 -- props stand between these |x| (the walls are at 127)
	local function placeProp(name, pos, yaw, scale, parent)
		local data = LandmarkData[name]
		if not data then
			return nil
		end
		local F = CFrame.new(pos) * CFrame.Angles(0, yaw, 0)
		local m = Instance.new("Model")
		m.Name = name
		for piece, c in pairs(data) do
			local mp = SHMeshes.get(name, piece)
			if mp then
				mp.Size *= scale
				mp.CFrame = F * CFrame.new(-c.X * scale, c.Y * scale, -c.Z * scale)
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, true, false, false
				mp.Parent = m
			end
		end
		if #m:GetChildren() == 0 then
			return nil
		end
		m.Parent = parent
		return m
	end
	local function clear(stageKey, pos, r)
		local op = OverlapParams.new()
		op.FilterType = Enum.RaycastFilterType.Include
		local list = {}
		local mp = maps and maps:FindFirstChild(stageKey)
		for _, n in ipairs({ "Obstacles", "Detail" }) do
			local f = mp and mp:FindFirstChild(n)
			if f then
				table.insert(list, f)
			end
		end
		local st = workspace:FindFirstChild("Stages") and workspace.Stages:FindFirstChild(stageKey)
		if st then -- (its nests, guardian, obstacles - not its Geometry: the floor + walls span the whole stage)
			for _, c in ipairs(st:GetChildren()) do
				if c.Name ~= "Geometry" then
					table.insert(list, c)
				end
			end
		end
		op.FilterDescendantsInstances = list
		return #workspace:GetPartBoundsInBox(
				CFrame.new(pos + Vector3.new(0, 6, 0)),
				Vector3.new(r * 2, 12, r * 2),
				op
			) == 0
	end
	local PATTERNS = { "Cluster", "Trail", "Gateway", "Hero", "Stagger", "Breather" }
	local propCount = 0
	for key, set in pairs(SETS) do
		local st = Config.StageIndex[key]
		local stageMap = maps and maps:FindFirstChild(key)
		local decor = stageMap and stageMap:FindFirstChild("Decor")
		local g = workspace:FindFirstChild("Stages")
			and workspace.Stages:FindFirstChild(key)
			and workspace.Stages[key]:FindFirstChild("Guardian")
		local gp = g and g:GetAttribute("GPos")
		if st and decor then
			local rng = Random.new(#key * 7919 + st.Index * 104729) -- (seeded: the same map every server)
			local function pick()
				return set[rng:NextInteger(1, #set)]
			end
			local function edgeX(side)
				return side * rng:NextNumber(EDGE_IN, EDGE_OUT)
			end
			local function put(name, x, z, scale)
				if gp and math.abs(z - gp.Z) < 80 then
					return -- (the nests + guardian stay clear)
				end
				local pos = Vector3.new(x, 0, z)
				if not clear(key, pos, 9 * scale) then
					return
				end
				local yaw = math.atan2(-x, 0) + rng:NextNumber(-0.6, 0.6) -- (roughly facing the path)
				if placeProp(name, pos, yaw, scale, decor) then
					propCount += 1
				end
			end
			local z = st.Z0 - 40
			local last
			while z > st.Z1 + 40 do
				local len = rng:NextNumber(55, 95)
				local pat
				repeat
					pat = PATTERNS[rng:NextInteger(1, #PATTERNS)]
				until pat ~= last
				last = pat
				local mid = z - len / 2
				local side = rng:NextInteger(0, 1) * 2 - 1
				if pat == "Cluster" then -- three props packed on one side
					local n = pick()
					put(n, edgeX(side), mid, rng:NextNumber(1.6, 2.1))
					put(pick(), side * (EDGE_IN + 6), mid - 14, rng:NextNumber(1.0, 1.3))
					put(pick(), side * (EDGE_OUT - 4), mid + 13, rng:NextNumber(1.0, 1.3))
				elseif pat == "Trail" then -- small ones zig-zagging down both walls
					for k = 0, 3 do
						put(pick(), edgeX(k % 2 == 0 and side or -side), z - k * len / 4 - 6, rng:NextNumber(0.9, 1.2))
					end
				elseif pat == "Gateway" then -- a matching big pair, one each side, like a gate you run through
					local n = pick()
					local sc = rng:NextNumber(1.8, 2.3)
					put(n, -EDGE_IN - 10, mid, sc)
					put(n, EDGE_IN + 10, mid, sc)
				elseif pat == "Hero" then -- one huge one + two little ones at its feet
					put(pick(), side * (EDGE_OUT - 6), mid, rng:NextNumber(2.4, 2.9))
					put(pick(), side * EDGE_IN, mid - 16, 0.9)
					put(pick(), side * EDGE_IN, mid + 16, 0.9)
				elseif pat == "Stagger" then -- staggered both sides, mid size
					put(pick(), edgeX(side), mid - len * 0.3, rng:NextNumber(1.3, 1.6))
					put(pick(), edgeX(-side), mid, rng:NextNumber(1.3, 1.6))
					put(pick(), edgeX(side), mid + len * 0.3, rng:NextNumber(1.3, 1.6))
				end -- (Breather: nothing - a stretch to breathe)
				z -= len
			end
		end
	end
	API.Props = propCount
	API.Built = built
	return API
end
