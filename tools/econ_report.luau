-- ECONOMY REPORT (Lune): reads the real Config and prints the pet-income ladder stage by stage.
--   lune run tools/econ_report
local fs = require("@lune/fs")
local luau = require("@lune/luau")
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

local function pad(s, n)
	s = tostring(s)
	return s .. string.rep(" ", math.max(0, n - #s))
end

print("== PER STAGE: what one egg pays (level 1, no mutation, lightest KG) ==")
print(
	pad("stage", 10)
		.. pad("speed", 8)
		.. pad("hatch", 7)
		.. pad("common/s", 10)
		.. pad("legend/s", 10)
		.. pad("mythic/s", 10)
		.. pad("avg/s", 9)
		.. pad("avg x prev", 11)
		.. pad("speed x prev", 13)
		.. "mythic/common"
)
local prevAvg, prevSpeed, prevMythic = nil, nil, nil
local rows = {}
for _, st in ipairs(Config.Stages) do
	local egg = Config.Eggs[st.Egg or st.Key]
	if egg then
		local byR, avg, tot = {}, 0, 0
		for _, p in ipairs(egg.Pets) do
			local inc = Config.PetIncome(p, 1, "")
			byR[p.Rarity] = inc
			avg += inc * p.Chance
			tot += p.Chance
		end
		avg /= tot
		local hatch = Config.HatchTime[st.Key] or 0
		print(
			pad(st.Key, 10)
				.. pad(F(st.Speed), 8)
				.. pad(math.floor(hatch / 60) .. "m", 7)
				.. pad(F(byR.Common or 0), 10)
				.. pad(F(byR.Legendary or 0), 10)
				.. pad(F(byR.Mythic or 0), 10)
				.. pad(F(math.floor(avg)), 9)
				.. pad(prevAvg and string.format("x%.1f", avg / prevAvg) or "-", 11)
				.. pad(prevSpeed and string.format("x%.1f", st.Speed / prevSpeed) or "-", 13)
				.. string.format("x%.0f", (byR.Mythic or 0) / math.max(1, byR.Common or 1))
		)
		table.insert(rows, { key = st.Key, avg = avg, mythic = byR.Mythic or 0, common = byR.Common or 0 })
		prevAvg, prevSpeed, prevMythic = avg, st.Speed, byR.Mythic
	end
end

print("\n== OVERLAP: a mythic from stage N vs a common from stage N+1 / N+2 ==")
for i = 1, #rows - 2 do
	local a, b, c = rows[i], rows[i + 1], rows[i + 2]
	print(
		string.format(
			"%-10s mythic %-8s = %5.1f x %s common, %5.1f x %s common",
			a.key,
			F(a.mythic),
			a.mythic / math.max(1, b.common),
			b.key,
			a.mythic / math.max(1, c.common),
			c.key
		)
	)
end

print("\n== MULTIPLIERS on top ==")
for _, m in ipairs({ "", "Golden", "Rainbow", "Void", "GoldenRainbow", "GoldenRainbowVoid" }) do
	print(string.format("  mutation %-18s x%g", m == "" and "(none)" or m, Config.MutMult(m)))
end
for _, kg in ipairs({ 80, 800, 8000, 80000, 800000 }) do
	print(string.format("  Mythic %8s kg  -> KG mult x%.1f", F(kg), Config.KGMult(kg, "Mythic")))
end
print(string.format("  max pet KG %s", F(Config.MaxPetKG())))
for _, lv in ipairs({ 1, 10, 25, 50 }) do
	print(string.format("  level %2d -> x%.1f", lv, 1 + (lv - 1) * 0.1))
end
for _, r in ipairs({ 1, 3, 10 }) do
	print(string.format("  rebirth %2d -> cash x%.1f", r, Config.RebirthCashMult(r)))
end
for i, pl in ipairs(Config.PenLevels) do
	if i == 1 or i % 3 == 0 or i == #Config.PenLevels then
		print(string.format("  pen level %2d: x%.2f cash, cost %s, slots %d", i, pl.Mult, F(pl.Cost), pl.Slots))
	end
end
print("\n== TREADMILL (cost vs step) ==")
for i, t in ipairs(Config.TreadLevels) do
	if i % 3 == 1 or i == #Config.TreadLevels then
		print(string.format("  Lv%-2d step %-8s cost %s", i, F(t.Step), F(t.Cost)))
	end
end
