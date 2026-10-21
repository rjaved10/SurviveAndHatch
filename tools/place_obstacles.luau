--!nocheck
-- STAGE OBSTACLES (Edit mode) - DESIGN_runs_and_bosses.md "Longer stages: obstacles + route choices, not empty
-- corridors". Rebuilds MapParts.<Stage>.Obstacles between the stage's checkpoint gate (Z0) and its nests, so the run
-- back is a route, not a straight jog:
--   RUINS       broken wall chunks across the stage, the middle (the straight line) always open
--   SLOW GROUND a patch across the middle lane that slows you (SlowMult - GameServer Obstacles): plow straight
--               through it, or run round it on the firm ground at the sides
--   PILLARS     a row of big columns (some fallen, low enough to jump) to weave through
-- Everything is solid stud-style parts in the stage's own colours. The nests, the speed sign, the checkpoint and the
-- guardian's home stay clear. _G.SH_OBST = "<Stage>" (Desert = the pilot; the others are themed from their colours)
local STAGE = _G.SH_OBST
local RS = game:GetService("ReplicatedStorage")
local Config = require(RS.Config)
local st = Config.StageIndex[STAGE]
local mp = workspace.MapParts[STAGE]
local sf = workspace.Stages[STAGE]
local STUD = "rbxassetid://85966910078391"
local C = Color3.fromRGB
local old = mp:FindFirstChild("Obstacles")
if old then
	old:Destroy()
end
local root = Instance.new("Folder")
root.Name = "Obstacles"

-- the real stage, measured from the map (require(Config) can be a stale copy in Studio)
local Z0, Z1 = -math.huge, math.huge
local HALF = 100
for _, p in ipairs(mp.Floor:GetChildren()) do
	if p:IsA("BasePart") then
		Z0 = math.max(Z0, p.Position.Z + p.Size.Z / 2)
		Z1 = math.min(Z1, p.Position.Z - p.Size.Z / 2)
		HALF = p.Size.X / 2
	end
end
local nz = 0
local nn = 0
for _, n in ipairs(sf.Nests:GetChildren()) do
	nz += n:GetPivot().Z
	nn += 1
end
nz = nn > 0 and nz / nn or (Z0 + Z1) / 2
local NEST_DEPTH = Z0 - nz -- (obstacles live between the gate and ~45 studs short of the nests)
local INNER = HALF - 12 -- (keep off the wall foot)

local THEMES = {
	Desert = {
		Wall = C(214, 168, 96),
		Wall2 = C(190, 142, 74),
		Top = C(236, 200, 132),
		Slow = C(176, 132, 72), -- quicksand
		Slow2 = C(150, 110, 58),
		SlowMat = Enum.Material.Sand,
		SlowMult = 0.5,
		SlowName = "Quicksand",
		Pillar = C(226, 186, 116),
	},
}
-- every other stage: its slow ground (name, colour, material) + walls and pillars in the stage's own wall colours
local SLOW = {
	Meadow = { "Mud", C(110, 82, 50), Enum.Material.Mud },
	Frozen = { "Snowdrift", C(236, 244, 252), Enum.Material.Snow },
	Volcano = { "Ash", C(70, 62, 60), Enum.Material.Slate },
	Storm = { "Puddles", C(70, 96, 130), Enum.Material.Glass },
	Cosmic = { "Stardust", C(120, 80, 200), Enum.Material.Neon },
	Jungle = { "Swamp", C(76, 100, 46), Enum.Material.Mud },
	Abyss = { "Kelp", C(40, 120, 90), Enum.Material.Grass },
	Candy = { "Caramel", C(214, 140, 60), Enum.Material.Glass },
	Crystal = { "CrystalDust", C(170, 220, 255), Enum.Material.Glass },
	Wasteland = { "Sludge", C(120, 200, 40), Enum.Material.Mud },
	Shadow = { "Mire", C(40, 26, 56), Enum.Material.Slate },
}
local T = THEMES[STAGE]
if not T and SLOW[STAGE] then
	local w1 = st.Wall and st.Wall[1] or C(150, 150, 150)
	local w2 = st.Wall and st.Wall[2] or w1:Lerp(C(0, 0, 0), 0.15)
	local sl = SLOW[STAGE]
	T = {
		Wall = w1,
		Wall2 = w2,
		Top = w1:Lerp(C(255, 255, 255), 0.25),
		Slow = sl[2],
		Slow2 = sl[2]:Lerp(C(0, 0, 0), 0.2),
		SlowMat = sl[3],
		SlowMult = 0.5,
		SlowName = sl[1],
		Pillar = w1:Lerp(C(255, 255, 255), 0.12),
	}
end
assert(T, "no obstacle theme for " .. tostring(STAGE))

local rng = Random.new(#STAGE * 977)
local count = 0
local function part(parent, size, cf, color, mat, o)
	o = o or {}
	local p = Instance.new("Part")
	p.Anchored = true
	p.CanCollide = o.collide ~= false
	p.CanQuery = o.collide ~= false
	p.CanTouch = false
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = mat or Enum.Material.SmoothPlastic
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if o.studs ~= false then
		for _, f in ipairs({ Enum.NormalId.Top, Enum.NormalId.Front, Enum.NormalId.Back }) do
			local t = Instance.new("Texture")
			t.Texture = STUD
			t.Face = f
			t.StudsPerTileU, t.StudsPerTileV = 1, 1
			t.Transparency = 0.55
			t.Parent = p
		end
	end
	p.Parent = parent
	count += 1
	return p
end

-- RUIN WALL at depth d: a broken wall right across, gaps at x = -62 (22 wide), 0 (12 wide), +62 (22 wide)
local function ruinWall(d)
	local f = Instance.new("Folder")
	f.Name = "RuinWall"
	local z = Z0 - d
	-- (owner OK'd "lighter": not a full wall any more - broken chunks with the straight line down the middle
	-- always open, so a hunted runner never clips a wall corner)
	local gaps = { { 0, 44 } }
	local edges = {}
	for _, e in ipairs({ { -INNER, -64 }, { -50, -26 }, { 26, 50 }, { 64, INNER } }) do
		table.insert(edges, e)
	end
	for _, e in ipairs(edges) do
		-- each wall run is built from blocks of uneven height (a ruin, not a fence)
		local a = e[1]
		while a < e[2] - 0.5 do
			local w = math.min(rng:NextNumber(6, 11), e[2] - a)
			local h = rng:NextNumber(7, 12)
			part(f, Vector3.new(w, h, 5), CFrame.new(a + w / 2, h / 2, z), rng:NextNumber() < 0.5 and T.Wall or T.Wall2)
			-- a cap stone on some blocks
			if rng:NextNumber() < 0.45 then
				part(f, Vector3.new(w + 0.6, 1, 5.6), CFrame.new(a + w / 2, h + 0.5, z), T.Top)
			end
			a += w
		end
	end
	-- rubble at the foot of the wall (low: you can run over it)
	for _ = 1, 10 do
		local rx = rng:NextNumber(-INNER, INNER)
		local ok = true
		for _, g in ipairs(gaps) do
			if math.abs(rx - g[1]) < g[2] / 2 + 3 then
				ok = false
			end
		end
		if ok then
			local s = rng:NextNumber(1.5, 3)
			part(
				f,
				Vector3.new(s * 1.4, s * 0.7, s),
				CFrame.new(rx, s * 0.35, z + (rng:NextNumber() < 0.5 and -1 or 1) * rng:NextNumber(3, 6))
					* CFrame.Angles(0, rng:NextNumber(-0.6, 0.6), 0),
				T.Wall2
			)
		end
	end
	f.Parent = root
end

-- SLOW GROUND from depth d0 to d1: a patch across the middle lane (|x| < halfW), firm ground at the sides
local function slowGround(d0, d1, halfW)
	local f = Instance.new("Folder")
	f.Name = T.SlowName
	local zc, len = Z0 - (d0 + d1) / 2, d1 - d0
	local p = part(
		f,
		Vector3.new(halfW * 2, 0.3, len),
		CFrame.new(0, 0.15, zc),
		T.Slow,
		T.SlowMat,
		{ collide = true, studs = false }
	)
	p.Name = "SlowGround"
	p:SetAttribute("SlowMult", T.SlowMult) -- (GameServer Obstacles slows anyone standing on it)
	-- ripples / darker swirls on top so it reads as "don't go here"
	for _ = 1, 14 do
		local r = rng:NextNumber(2.5, 6)
		part(
			f,
			Vector3.new(0.06, r * 2, r * 2),
			CFrame.new(rng:NextNumber(-halfW + r, halfW - r), 0.33, zc + rng:NextNumber(-len / 2 + r, len / 2 - r))
				* CFrame.Angles(0, 0, math.pi / 2),
			T.Slow2,
			T.SlowMat,
			{ collide = false, studs = false }
		).Shape =
			Enum.PartType.Cylinder
	end
	-- a raised lip round the patch (so the edge reads)
	for _, s in ipairs({ -1, 1 }) do
		part(f, Vector3.new(1.2, 0.5, len), CFrame.new(s * (halfW + 0.6), 0.25, zc), T.Wall2, nil, { collide = false })
	end
	f.Parent = root
end

-- PILLARS at depth d: big columns every ~18 studs, a few fallen ones (low, jumpable) between them
local function pillarRow(d)
	local f = Instance.new("Folder")
	f.Name = "Pillars"
	local z = Z0 - d
	local x = -INNER + 8
	local i = 0
	while x <= INNER - 8 do
		i += 1
		if rng:NextNumber() < 0.75 then
			local h = rng:NextNumber(15, 22)
			part(f, Vector3.new(7, h, 7), CFrame.new(x, h / 2, z), T.Pillar)
			part(f, Vector3.new(8.8, 1.6, 8.8), CFrame.new(x, h + 0.8, z), T.Top)
			part(f, Vector3.new(8.8, 1.6, 8.8), CFrame.new(x, 0.8, z), T.Wall2)
		else
			-- a fallen column, lying across (3 high: one jump)
			part(
				f,
				Vector3.new(14, 3, 3),
				CFrame.new(x, 1.5, z + rng:NextNumber(-3, 3)) * CFrame.Angles(0, rng:NextNumber(-0.5, 0.5), 0),
				T.Pillar
			)
		end
		x += rng:NextNumber(20, 25)
	end
	f.Parent = root
end

-- the layout: spread over the run between the gate (+40) and the nests (-45)
-- (long stages repeat the wall / slow ground / pillars set every ~400 studs)
local span = NEST_DEPTH - 85
if span > 120 then
	local sets = math.max(1, math.floor(span / 400 + 0.5))
	local each = span / sets
	for i = 0, sets - 1 do
		local a = 40 + i * each
		ruinWall(a + each * 0.15)
		slowGround(a + each * 0.34, a + each * 0.7, 46)
		pillarRow(a + each * 0.88)
	end
end
root.Parent = mp
return string.format(
	"%s obstacles: %d parts (gate z %.0f, nests %.0f deep, span %.0f)",
	STAGE,
	count,
	Z0,
	NEST_DEPTH,
	span
)
