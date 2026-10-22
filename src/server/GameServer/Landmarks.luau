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
	API.Built = built
	return API
end
