-- EGG SIM DATA (Lune): exports the real Config numbers the Egg Run Simulator page uses (stages, speeds, run
-- lengths, hatch times, egg weights, and what an egg pays at each weight factor) as JSON.
--   lune run tools/egg_sim_data > tools/egg_sim_data.json
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local roblox = require("@lune/roblox")
local serde = require("@lune/serde")

local env = {}
for _, k in
	{
		"Color3",
		"Vector3",
		"Vector2",
		"UDim",
		"UDim2",
		"CFrame",
		"BrickColor",
		"ColorSequence",
		"ColorSequenceKeypoint",
		"NumberRange",
		"NumberSequence",
		"NumberSequenceKeypoint",
		"Enum",
		"Font",
		"Rect",
	}
do
	env[k] = (roblox :: any)[k]
end
local Config =
	luau.load(luau.compile(fs.readFile("src/shared/Config.luau")), { debugName = "Config", environment = env })()

-- an egg's average $/s at weight factor f: its pets by chance, each at an average rarity KG roll x f
local function eggIncome(egg, f)
	local total, w = 0, 0
	for _, p in egg.Pets do
		local def = Config.GetPetDef(p.Name) or p
		local r = Config.RarityKG[def.Rarity] or Config.RarityKG.Common
		local inc = 0
		for i = 0, 19 do
			local kg = (r[1] + (r[2] - r[1]) * (i + 0.5) / 20) * f
			inc += Config.PetIncomeKG(def, 1, "", kg, 1) / 20
		end
		total += inc * (p.Chance or 0)
		w += p.Chance or 0
	end
	return w > 0 and total / w or 0
end

-- average distance from the safe line to a stage's 5 nests, in studs (measured in Studio, 2026-10-17)
local NEST_DIST = {
	Meadow = 52,
	Desert = 212,
	Frozen = 485,
	Volcano = 742,
	Storm = 1031,
	Cosmic = 1348,
	Jungle = 1697,
	Abyss = 2114,
	Candy = 2573,
	Crystal = 3111,
	Wasteland = 3735,
	Shadow = 4567,
}

local out = {
	night = Config.DayLength + Config.ResetLength,
	maxFactor = Config.EggKGMaxFactor,
	skew = Config.EggKGSkew,
	carryPenalty = Config.EggCarryPenalty,
	respawn = Config.NestRespawn,
	baseWalk = Config.BaseWalkSpeed,
	maxWalk = Config.MaxWalkSpeed,
	chasePace = Config.ChasePace,
	stages = {},
}
for i, st in Config.Stages do
	local egg = Config.Eggs[st.Egg]
	local inc, need = {}, {}
	for k = 0, 16 do
		inc[k + 1] = math.floor(eggIncome(egg, 1 + k * 0.25) * 100 + 0.5) / 100
		need[k + 1] = Config.EggSpeedNeeded(st, 1 + k * 0.25)
	end
	out.stages[i] = {
		key = st.Key,
		name = st.Name,
		speed = st.Speed,
		nests = st.Nests or 5,
		length = Config.StageLengths[st.Key],
		dist = NEST_DIST[st.Key],
		hatch = Config.HatchTime[st.Egg] or 60,
		kgBase = Config.EggKGBase(i),
		income = inc, -- $/s of the hatched pet at factor 1, 1.25 ... 5
		need = need, -- Speed needed to bring that egg home
	}
end
print(serde.encode("json", out, false))
