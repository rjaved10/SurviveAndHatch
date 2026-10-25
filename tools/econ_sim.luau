-- PROGRESSION SIM (Lune): a free player plays the real loop with the real Config numbers and we time each stage.
--   lune run tools/econ_sim [stageKey=mult ...]     e.g. lune run tools/econ_sim Abyss=1.8 Candy=3.5
--   (the optional args multiply that stage's pet Boosts, to try a change before writing it into Config)
-- The loop: run to the best stage you can reach, carry ONE egg home (trip time grows with depth), it hatches on
-- your pen floor (online = OnlineHatchSpeed x faster), equip your best pets (3 + bought slots), cash = pets x pen
-- level; the rest of the time you're on the treadmill (TAPS steps a second, at EFFORT efficiency). Buy the cheapest
-- upgrade you can afford (treadmill / pen / +1 pet slot). No Robux, no rebirths, no raids, no offline time.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local process = require("@lune/process")
local roblox = require("@lune/roblox")

local env = {}
for _, k in { "Color3", "Vector3", "Vector2", "UDim", "UDim2", "CFrame", "BrickColor", "ColorSequence" } do
	env[k] = (roblox :: any)[k]
end
for _, k in
	{ "ColorSequenceKeypoint", "NumberRange", "NumberSequence", "NumberSequenceKeypoint", "Enum", "Font", "Rect" }
do
	env[k] = (roblox :: any)[k]
end
local Config =
	luau.load(luau.compile(fs.readFile("src/shared/Config.luau")), { debugName = "Config", environment = env })()
local F = Config.Format

local TAPS = 3.5 -- steps a second while on the treadmill (the server allows ~3.8)
local EFFORT = 0.5 -- (half the time you're actually tapping: walking, looking around, menus)
local DT = 5
local costs = {} -- [stage] = what things cost on arrival
local TRIPS = 0.4 -- (the share of your time spent running to stages for eggs; the rest is the treadmill)

for _, a in ipairs(process.args) do
	local k, v = string.match(a, "^(%w+)=([%d%.e%+@]+)$")
	if k == "cost" then -- cost=K: every treadmill / pen / +1 slot price x K (try a price scale before writing it)
		local kk = tonumber(v)
		for _, lv in ipairs(Config.TreadLevels) do
			lv.Cost *= kk
		end
		for _, lv in ipairs(Config.PenLevels) do
			lv.Cost *= kk
		end
		local slot = Config.ExtraSlotCost
		Config.ExtraSlotCost = function(n)
			return slot(n) * kk
		end
	end
	if k == "tcost" then -- tcost=K: only the treadmill prices x K
		for _, lv in ipairs(Config.TreadLevels) do
			lv.Cost *= tonumber(v)
		end
	end
	if k == "late" then -- late=K@L: every treadmill level from L on gives K x its Step (try a late-game speed-up)
		local kk, from = string.match(a, "^late=([%d%.]+)@(%d+)$")
		for i, lv in ipairs(Config.TreadLevels) do
			if i >= tonumber(from) then
				lv.Step *= tonumber(kk)
			end
		end
	end
	local egg = k and Config.Eggs[k]
	if egg then
		for _, p in ipairs(egg.Pets) do
			p.Boost *= tonumber(v)
		end
	end
end

-- (a tiny seeded generator: Lune has no Random, and the same seed makes before/after runs comparable)
local seed = 7
local rng = {}
function rng:NextNumber()
	seed = (seed * 1103515245 + 12345) % 2147483648
	return seed / 2147483648
end
local function rollPet(egg)
	local tot = 0
	for _, p in ipairs(egg.Pets) do
		tot += p.Chance
	end
	local r = rng:NextNumber() * tot
	for _, p in ipairs(egg.Pets) do
		r -= p.Chance
		if r <= 0 then
			return p
		end
	end
	return egg.Pets[#egg.Pets]
end
local function rollMut()
	local r = rng:NextNumber() * 100
	if r < 0.4 then
		return "Void"
	elseif r < 2.4 then
		return "Rainbow"
	elseif r < 8.4 then
		return "Golden"
	end
	return ""
end

local function run(label)
	local t, cash, speed = 0, 0, 0
	local tread, pen, slots = 1, 1, 0
	local pets = {} -- incomes
	local floor = {} -- eggs hatching: { left = seconds, egg = def }
	local trip, tripEgg, tripTime = 0, nil, 0
	local arrived = {}
	local stageIdx = 1
	local income = 0
	local function recompute()
		table.sort(pets, function(a, b)
			return a > b
		end)
		local s = 0
		for i = 1, math.min(#pets, 3 + slots) do
			s += pets[i]
		end
		income = s * Config.PenLevels[pen].Mult
	end
	costs = {}
	-- (the tutorial: a treadmill + one Meadow egg)
	while t < 200 * 3600 do
		-- the deepest stage you can reach
		for i = #Config.Stages, 1, -1 do
			if speed >= Config.Stages[i].Speed then
				stageIdx = i
				break
			end
		end
		local st = Config.Stages[stageIdx]
		if not arrived[st.Key] then
			arrived[st.Key] = t
			-- what things cost when you get here, in minutes of your income (potions, the next +1 pet slot)
			local perMin = math.max(income, 1e-9) * 60
			local bits = {}
			for _, k in ipairs(Config.PotionOrder) do
				table.insert(bits, string.format("%s %.0fm", k, Config.PotionCost(k, income, speed) / perMin))
			end
			table.insert(bits, string.format("slot %.0fm", Config.ExtraSlotCost(slots) / perMin))
			local nx = Config.TreadLevels[tread + 1]
			costs[st.Key] = string.format(
				"tread Lv%d (+%s/step, next %s = %.0f min) pen Lv%d | income %s/s",
				tread,
				F(Config.TreadLevels[tread].Step * (Config.SpeedGain or 1)),
				nx and F(nx.Cost) or "-",
				nx and nx.Cost / perMin or 0,
				pen,
				F(math.floor(income))
			)
			_ = bits
		end
		if stageIdx == #Config.Stages then
			break
		end
		-- eggs hatch
		for i = #floor, 1, -1 do
			local e = floor[i]
			e.left -= DT * Config.OnlineHatchSpeed
			if e.left <= 0 then
				local p = rollPet(e.egg)
				local r = Config.RarityKG[p.Rarity] or Config.RarityKG.Common
				local kg = r[1] + rng:NextNumber() * (r[2] - r[1])
				table.insert(pets, Config.PetIncomeKG(p, 1, rollMut(), kg, 1))
				table.remove(floor, i)
				recompute()
			end
		end
		-- a trip for an egg (if the pen floor has room), else the treadmill
		if trip > 0 then
			trip -= DT
			if trip <= 0 then
				table.insert(floor, { left = Config.HatchTime[tripEgg] or 60, egg = Config.Eggs[tripEgg] })
			end
		elseif #floor < Config.PenFloorSlots(pen) and tripTime < TRIPS * t then
			trip = 30 + 8 * stageIdx
			tripTime += trip
			tripEgg = st.Egg or st.Key
		else
			speed += TAPS * EFFORT * Config.TreadLevels[tread].Step * (Config.SpeedGain or 1) * DT
		end
		cash += income * DT
		-- buy the cheapest upgrade you can afford
		while true do
			local opts = {}
			if Config.TreadLevels[tread + 1] then
				table.insert(opts, { c = Config.TreadLevels[tread + 1].Cost, k = "tread" })
			end
			if Config.PenLevels[pen + 1] then
				table.insert(opts, { c = Config.PenLevels[pen + 1].Cost, k = "pen" })
			end
			if slots < Config.MaxExtraSlots then
				table.insert(opts, { c = Config.ExtraSlotCost(slots), k = "slot" })
			end
			table.sort(opts, function(a, b)
				return a.c < b.c
			end)
			local o = opts[1]
			if not o or o.c > cash then
				break
			end
			cash -= o.c
			if o.k == "tread" then
				tread += 1
			elseif o.k == "pen" then
				pen += 1
			else
				slots += 1
			end
			recompute()
		end
		t += DT
	end
	print("== " .. label .. " ==")
	local prev = 0
	for _, st in ipairs(Config.Stages) do
		local a = arrived[st.Key]
		if a then
			print(
				string.format(
					"  %-10s %6.1f h  (+%.1f h)   %s",
					st.Key,
					a / 3600,
					(a - prev) / 3600,
					costs[st.Key] or ""
				)
			)
			prev = a
		else
			print(string.format("  %-10s not reached in 200 h", st.Key))
		end
	end
	print(
		string.format(
			"  end: treadmill Lv%d, pen Lv%d, +%d slots, income %s/s, speed %s",
			tread,
			pen,
			slots,
			F(math.floor(income)),
			F(math.floor(speed))
		)
	)
end

run(#process.args > 0 and table.concat(process.args, " ") or "current Config")
