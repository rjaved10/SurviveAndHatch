-- Test runner (Lune). Run with:  lune run tests/run
-- Exits non-zero when anything fails, so the checks script stops before Studio.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local process = require("@lune/process")
local roblox = require("@lune/roblox")

local passed, failed = 0, 0
local current = "?"

local function test(name, fn)
	current = name
	local ok, err = pcall(fn)
	if ok then
		passed += 1
	else
		failed += 1
		print(("  FAIL  %s\n        %s"):format(name, tostring(err)))
	end
end

local function eq(a, b, msg)
	if a ~= b then
		error(("%s: expected %s, got %s"):format(msg or current, tostring(b), tostring(a)), 2)
	end
end

local function ok(cond, msg)
	if not cond then
		error(msg or current, 2)
	end
end

-- 1. every script compiles as Luau ----------------------------------------
local function walk(dir, out)
	for _, name in fs.readDir(dir) do
		local path = dir .. "/" .. name
		if fs.isDir(path) then
			walk(path, out)
		elseif name:match("%.luau$") then
			table.insert(out, path)
		end
	end
	return out
end

local files = walk("src", walk("tools", {}))
table.sort(files)
for _, path in files do
	test("compiles: " .. path, function()
		luau.compile(fs.readFile(path))
	end)
end
ok(#files >= 22, "expected at least 22 scripts, found " .. #files)

-- 2. Config rules -----------------------------------------------------------
-- Config only needs Roblox data types, which Lune provides.
-- (luau.load copies the environment table's keys, so list them explicitly)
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
local chunk = luau.load(luau.compile(fs.readFile("src/shared/Config.luau")), {
	debugName = "Config",
	environment = env,
})
local Config = chunk()

test("stage recommended speeds", function()
	local want = {
		Meadow = 20,
		Desert = 900,
		Frozen = 10000,
		Volcano = 40000,
		Storm = 170000,
		Cosmic = 700000,
		Jungle = 3000000,
		Abyss = 15000000,
		Candy = 100000000,
		Crystal = 700000000,
		Wasteland = 5000000000,
		Shadow = 50000000000,
	}
	eq(#Config.Stages, 12, "stage count")
	for _, st in Config.Stages do
		eq(st.Speed, want[st.Key], st.Key .. " speed")
	end
end)

test("stages run in order down -Z from the safe line", function()
	eq(Config.SafeZoneZ, -22, "SafeZoneZ")
	for i, st in Config.Stages do
		eq(st.Index, i, st.Key .. " index")
		ok(st.Z0 > st.Z1, st.Key .. " Z0 > Z1")
		if i > 1 then
			eq(st.Z0, Config.Stages[i - 1].Z1, st.Key .. " starts where the last ends")
		end
	end
	eq(Config.StageAt(0), nil, "hub is not a stage")
	eq(Config.StageAt(-30).Key, "Meadow", "just past the line is Meadow")
end)

test("run speed is capped at MaxWalkSpeed (320); disasters at ChaseMaxWalk (210)", function()
	eq(Config.MaxWalkSpeed, 320, "MaxWalkSpeed")
	eq(Config.ChaseMaxWalk, 210, "ChaseMaxWalk")
	eq(Config.WalkSpeedFor(0), Config.BaseWalkSpeed, "speed 0 walks at base")
	eq(Config.WalkSpeedFor(1e30), 320, "huge speed is capped")
	local last = 0
	for _, s in { 0, 20, 150, 700, 2500, 9000, 30000 } do
		local w = Config.WalkSpeedFor(s)
		ok(w >= last, "walk speed never goes down")
		last = w
	end
end)

test("bigger eggs never need less speed", function()
	for _, st in Config.Stages do
		local s, m, g =
			Config.SpeedNeeded(st, "Small"), Config.SpeedNeeded(st, "Medium"), Config.SpeedNeeded(st, "Giant")
		eq(s, st.Speed, st.Key .. " small egg needs the recommended speed")
		ok(m >= s and g >= m, st.Key .. (" sizes: %d / %d / %d"):format(s, m, g))
	end
end)

test("every egg can be escaped at max run speed", function()
	for _, st in Config.Stages do
		for _, size in Config.EggSizeOrder do
			local carry = Config.EggSizes[size].Carry
			ok(Config.ChaseWalk(st, carry) < Config.MaxWalkSpeed * carry, st.Key .. " " .. size .. " is escapable")
		end
	end
end)

test("mutations stack and multiply", function()
	eq(Config.MutMult(nil), 1, "no mutation")
	eq(Config.MutMult("Golden"), 2, "Golden")
	eq(
		Config.MutMult("GoldenRainbowVoid"),
		Config.MutMult("Golden") * Config.MutMult("Rainbow") * Config.MutMult("Void"),
		"all three multiply"
	)
	eq(Config.MutKey(Config.MutList("VoidGolden")), "GoldenVoid", "order is canonical")
	eq(Config.MutTop("GoldenVoid"), "Void", "top mutation decides the skin")
end)

test("fusing adds the next mutation, then stops", function()
	eq(Config.FuseResult(""), "Golden", "plain -> Golden")
	eq(Config.FuseResult("Golden"), "GoldenRainbow", "Golden -> +Rainbow")
	eq(Config.FuseResult("GoldenRainbow"), "GoldenRainbowVoid", "-> +Void")
	eq(Config.FuseResult("GoldenRainbowVoid"), nil, "maxed")
end)

test(
	"pet size: one smooth KG curve - every 5x more KG ~1.38x taller at any weight, rarity boost fades for giants",
	function()
		-- (owner, 2026-10-17: giant pets + bigger pens; 2026-10-18: "1k and 200 nearly look the same" -> one curve)
		local function studs(kg, r)
			return Config.PetDisplayScale(kg, r or "Common") * 2.8
		end
		ok(math.abs(studs(1) - 3.5) < 0.05, "1 kg is 3.5 studs (" .. studs(1) .. ")")
		for _, kg in { 2, 40, 200, 1e4, 1e6, 1e7 } do
			ok(studs(kg * 5) / studs(kg) > 1.3, "5x the KG is clearly taller at " .. kg .. " kg")
		end
		ok(math.abs(studs(6e7) - 126) < 2, "60M kg is ~126 studs (" .. studs(6e7) .. ")")
		ok(studs(1e9) > studs(1.8e8) and studs(1.8e8) > studs(6e7), "no top-out: heavier than 60M keeps growing")
		ok(studs(98, "Legendary") / studs(98) > 1.25, "a 98 kg Legendary is ~1.3x a Common of that weight")
		ok(studs(1e6, "Mythic") == studs(1e6), "giants: the rarity boost has faded out")
		for _, r in { "Common", "Legendary", "Mythic", "Omega" } do
			local last = 0
			for _, kg in { 0.5, 1, 2, 6, 36, 200, 1000, 1e4, 1e5, 1e6, 6e7, 1.8e8, 5e9 } do
				local h = studs(kg, r)
				ok(h > last, r .. ": heavier pets are always taller (" .. kg .. " kg)")
				last = h
			end
		end
	end
)

test("egg weight: rolled per nest - Normal 85% / Big 12% / Huge 3%, x1-x5 pet KG, mild carry slowdown", function()
	math.randomseed(7)
	local n, light, heavy = 20000, 0, 0
	for _ = 1, n do
		local kg, f = Config.RollEggKG(1, math.random())
		ok(f >= 1 and f <= Config.EggKGMaxFactor, "factor in x1..x5")
		ok(math.abs(kg - Config.EggKGBase(1) * f) < 0.06, "kg = stage base x factor")
		ok(f <= 1.4 or (f >= 2 and f <= 3) or f >= 4, "factor inside a tier (" .. f .. ")")
		if f <= 1.4 then
			light += 1
		elseif f >= 4 then
			heavy += 1
		end
	end
	ok(light / n > 0.83 and light / n < 0.87, "~85% Normal (" .. light / n .. ")")
	ok(heavy / n > 0.02 and heavy / n < 0.04, "~3% Huge (" .. heavy / n .. ")")
	eq(Config.EggSizeTier(1.2), "Normal", "tier names")
	eq(Config.EggSizeTier(2.5), "Big", "tier names")
	eq(Config.EggSizeTier(4.5), "Huge", "tier names")
	ok(Config.EggCarrySlow(1) == 1, "the lightest egg doesn't slow you")
	ok(math.abs(Config.EggCarrySlow(Config.EggKGMaxFactor) - 0.85) < 1e-9, "the heaviest = 15% slower")
	for i, st in Config.Stages do
		eq(Config.EggSpeedNeeded(st, 1), st.Speed, st.Key .. ": a light egg needs the sign")
		local hv = Config.EggSpeedNeeded(st, Config.EggKGMaxFactor)
		local nx = Config.Stages[i + 1]
		if i == 1 then -- (the Meadow: any egg comes home at the starting Speed - the tutorial)
			eq(hv, st.Speed, st.Key .. ": even the heaviest Meadow egg needs only the sign")
		else
			ok(
				hv > st.Speed and (not nx or hv < nx.Speed),
				st.Key .. ": the heaviest needs more, but less than the next sign"
			)
		end
	end
	local last = 0
	for i = 1, #Config.Stages do
		local b = Config.EggKGBase(i)
		ok(b > last, "deeper stages lay heavier eggs")
		last = b
	end
end)

test("too fast for a stage = you reached the next stage's sign, the same everywhere", function()
	for i, st in ipairs(Config.Stages) do
		local nxt = Config.Stages[i + 1]
		ok(not Config.OutgrewStage(st, st.Speed), st.Key .. ": the sign's own speed isn't too fast")
		if nxt then
			ok(not Config.OutgrewStage(st, nxt.Speed * 0.999), st.Key .. ": just under the next sign isn't")
			ok(Config.OutgrewStage(st, nxt.Speed), st.Key .. ": the next stage's sign is too fast")
		else
			ok(not Config.OutgrewStage(st, st.Speed * 9), st.Key .. ": the last stage: 9x its sign isn't outgrown")
			ok(Config.OutgrewStage(st, st.Speed * 10), st.Key .. ": the last stage: 10x its sign is")
		end
	end
end)

test("over-speed: 0 at the sign, 1 at the next sign, grows in between, every stage", function()
	for i, st in ipairs(Config.Stages) do
		local top = Config.Stages[i + 1] and Config.Stages[i + 1].Speed or st.Speed * 10
		eq(Config.OverSpeed(st, st.Speed), 0, st.Key .. " at the sign")
		local mid = Config.OverSpeed(st, math.sqrt(st.Speed * top))
		ok(mid > 0.4 and mid < 0.6, st.Key .. " halfway (log) ~0.5: " .. mid)
		ok(Config.OverSpeed(st, top * 100) == 1, st.Key .. " caps at 1")
	end
end)

test("under the sign: just under = caught near the end, far under = early, every stage", function()
	for i, st in ipairs(Config.Stages) do
		if i > 1 then
			local prev = Config.Stages[i - 1].Speed
			ok(Config.CatchPoint(st, st.Speed * 0.9) > 0.8, st.Key .. ": 90% of the sign is caught near the end")
			local mid = Config.CatchPoint(st, math.sqrt(st.Speed * prev))
			ok(mid > 0.45 and mid < 0.6, st.Key .. ": halfway down is caught about halfway (" .. mid .. ")")
			ok(Config.CatchPoint(st, prev) < 0.2, st.Key .. ": the last stage's sign is caught right away")
		end
	end
end)

test("speed ladder: 0 at the sign, +1 next sign, -1 previous sign; pull-away only past +1, same everywhere", function()
	for i, st in ipairs(Config.Stages) do
		eq(Config.SpeedLadder(st, st.Speed), 0, st.Key .. " at its sign")
		local nxt = Config.Stages[i + 1]
		local prev = Config.Stages[i - 1]
		if nxt then
			ok(math.abs(Config.SpeedLadder(st, nxt.Speed) - 1) < 1e-6, st.Key .. " +1 at the next sign")
			eq(Config.PullAway(st, nxt.Speed * 0.99), 0, st.Key .. " no pull-away below the next sign")
			ok(math.abs(Config.PullAway(st, nxt.Speed) - 30) < 0.01, st.Key .. " pulls away 30/s at the next sign")
		end
		if prev and prev.Speed < st.Speed then
			ok(math.abs(Config.SpeedLadder(st, prev.Speed) + 1) < 1e-6, st.Key .. " -1 at the previous sign")
		end
		ok(Config.PullAway(st, 1e15) <= 200, st.Key .. " pull-away capped")
	end
end)

test("treadmill levels: always better + pricier, old saves keep their speed per step", function()
	for i = 2, #Config.TreadLevels do
		local a, b = Config.TreadLevels[i - 1], Config.TreadLevels[i]
		ok(b.Step > a.Step, "level " .. i .. " gives more per step")
		ok(b.Cost > a.Cost, "level " .. i .. " costs more")
	end
	local oldSteps =
		{ 1, 5, 25, 120, 500, 1800, 6000, 20000, 70000, 220000, 650000, 1600000, 3500000, 7000000, 12000000 }
	for i, step in ipairs(oldSteps) do
		local nl = Config.TreadLevels[Config.TreadLevelFromOld[i]]
		-- (never LESS than before; the 2026-10-24 mid-game boost gives some old levels more)
		ok(nl and nl.Step >= step, "old level " .. i .. " keeps at least +" .. step .. " per step")
	end
end)

test("every pet definition is valid", function()
	local n = 0
	for eggKey, egg in Config.Eggs do
		for _, def in egg.Pets do
			n += 1
			ok(Config.RarityOrder[def.Rarity] ~= nil, def.Name .. " has a known rarity")
			ok(Config.GetPetDef(def.Name) ~= nil, def.Name .. " can be looked up")
			ok(Config.PetIncome(def, 1) >= 1, def.Name .. " earns money")
		end
	end
	ok(n > 0, "found pets")
end)

test("number formatting", function()
	eq(Config.Format(999), "999", "plain")
	ok(Config.Format(1500):find("K") ~= nil, "thousands use K: " .. Config.Format(1500))
	ok(Config.Format(2.5e6):find("M") ~= nil, "millions use M: " .. Config.Format(2.5e6))
end)

-- 3. UI rules ----------------------------------------------------------------
test("one text-outline rule (no mixed outline thickness)", function()
	local src = fs.readFile("src/client/ClientUI.client.luau")
	local ratio, mn, mx =
		src:match("local TEXT_STROKE_RATIO, TEXT_STROKE_MIN, TEXT_STROKE_MAX = ([%d%.]+), ([%d%.]+), ([%d%.]+)")
	ok(ratio ~= nil, "ClientUI must define TEXT_STROKE_RATIO/MIN/MAX")
	ok(src:find("playerGui.DescendantAdded:Connect", 1, true) ~= nil, "rule must also cover text created later")
	ratio, mn, mx = tonumber(ratio), tonumber(mn), tonumber(mx)
	ok(ratio >= 0.07 and ratio <= 0.14, "ratio in the readable range")
	local function strokeFor(h)
		return math.clamp(math.floor(h * ratio * 2 + 0.5) / 2, mn, mx)
	end
	for h = 10, 80 do
		local t = strokeFor(h)
		local want = math.clamp(h * ratio, mn, mx)
		ok(math.abs(t - want) <= 0.25 + 1e-9, ("text %dpx -> outline %.1f (want ~%.2f)"):format(h, t, want))
	end
end)

test("speed packs: one product each, bigger pack = more speed and a higher price", function()
	local last = 0
	local lastPrice = 0
	ok(#Config.SpeedPackInfo == 6, "6 speed tiles like the reference shop")
	for _, sp in Config.SpeedPackInfo do
		ok(Config.Products[sp.Key] ~= nil, sp.Key .. " has a product slot in Config.Products")
		ok(sp.Speed > last, sp.Key .. " gives more speed than the pack before")
		ok(sp.Price > lastPrice, sp.Key .. " costs more than the pack before")
		last, lastPrice = sp.Speed, sp.Price
	end
	-- the smallest pack must matter: at least the Desert stage's recommended speed
	ok(Config.SpeedPackInfo[1].Speed >= Config.Stages[2].Speed, "smallest pack beats the Desert recommendation")
end)

test("server grants every speed pack", function()
	local src = fs.readFile("src/server/GameServer/init.server.luau")
	ok(src:find('string.sub(key, 1, 9) == "SpeedPack"', 1, true) ~= nil, "ProcessReceipt handles SpeedPack products")
end)

test("boss fights: gates, recommended weapons, a stun move, the weapon check", function()
	local n = 0
	for key, b in pairs(Config.Bosses) do
		n += 1
		ok(Config.StageIndex[key] ~= nil, key .. " boss is a stage")
		ok(Config.StageIndex[b.Gate] ~= nil, key .. " gate stage exists")
		ok(
			b.Final or Config.StageIndex[b.Gate].Index > Config.StageIndex[key].Index,
			key .. " gate is a later stage (or it's the final boss)"
		)
		ok(Config.WeaponByKey[b.Weapon] ~= nil, key .. " has a recommended Weapon")
		ok(b.HP > 0 and b.Time > 0, key .. " has HP + Time")
		local stun = false
		for ak, a in pairs(b.Attacks) do
			ok(a.Windup and a.Windup > 0 and a.Damage and a.Phase, key .. "." .. ak .. " has Windup/Damage/Phase")
			stun = stun or a.Stun ~= nil
		end
		ok(stun, key .. " has at least one stun move (the hit window)")
		local rec, mine, pct = Config.BossWeaponCheck(key, b.Weapon)
		ok(rec ~= nil and mine == rec and pct == 100, key .. ": the recommended weapon = 100%")
	end
	ok(n >= 4, "Volcano, Jungle, Crystal + Shadow bosses")
	local _, _, pct = Config.BossWeaponCheck("Jungle", "SteelBat")
	eq(pct, 49, "Steel Bat vs the Venom Serpent (Lava Sword)")
	-- the mirror shards' bounce stays inside the arena and keeps its speed
	local V3 = (roblox :: any).Vector3
	local p0, d0 = V3.new(10, 0, 0), V3.new(1, 0, 0.3).Unit
	for dist = 0, 400, 7 do
		local q = Config.BossBounce(p0, d0, dist, 60)
		ok(q.Magnitude <= 60.01, "bounce stays inside the arena at " .. dist)
	end
	-- a later boss never has less HP than an earlier one
	ok(Config.Bosses.Jungle.HP > Config.Bosses.Volcano.HP, "the Serpent is tougher than the Guardian")
end)

test("gear: boxes, odds, pity, shards", function()
	local G = Config.Gear
	-- odds add to 100 and each box has a weapon for every rarity
	local total = 0
	for _, r in G.Rarities do
		total += r[2]
	end
	eq(total, 100, "rarity weights")
	for key, b in G.Boxes do
		ok(Config.Stages[1] ~= nil and b.Chance > 0 and b.Chance < 0.5, key .. ": a box is a minority of nests")
		for _, r in G.Rarities do
			ok(Config.WeaponByKey[b.Weapons[r[1]]] ~= nil, key .. " has a " .. r[1] .. " weapon")
		end
		-- every slot + rarity rolls something real
		for i = 0, 99 do
			for j = 0, 99, 3 do
				local item, rar, slot = Config.GearRollBox(key, i / 100, j / 100, 0, 0)
				ok(Config.GearInfo(item) ~= nil, key .. " rolled a real item")
				eq(Config.GearInfo(item).Slot, slot, "slot of " .. tostring(item))
				ok(rar ~= "Exclusive", "boxes never give the boss exclusive")
			end
		end
	end
	-- pity: the 25th box is Epic+, the 60th Legendary
	eq(Config.GearRollRarity(0, 24, 0), "Epic", "epic pity")
	eq(Config.GearRollRarity(0, 0, 59), "Legendary", "legendary pity")
	eq(Config.GearRollRarity(0, 0, 0), "Common", "no pity = the roll")
	eq(Config.GearRollRarity(0.99, 0, 0), "Legendary", "top of the roll")
	-- better rarity = better stats; +5 never passes the cap; upgrades cost more each step
	local order = { Common = 1, Rare = 2, Epic = 3, Legendary = 4, Exclusive = 5 }
	local best = {}
	for key, it in G.Items do
		if it.Slot == "Armor" then
			best[order[it.Rarity]] = it.Reduce
			ok(Config.GearArmorReduce(key, G.MaxPlus) <= G.ArmorCap, key .. " +5 under the cap")
		end
		ok(G.Scrap[it.Rarity] ~= nil, key .. " has a scrap value")
	end
	for i = 2, 5 do
		ok(best[i] > best[i - 1], "armor gets stronger with rarity")
	end
	for i = 2, #G.UpgradeCost do
		ok(G.UpgradeCost[i] > G.UpgradeCost[i - 1], "upgrades cost more each step")
	end
	eq(#G.UpgradeCost, G.MaxPlus, "one cost per +level")
	eq(Config.GearUpgradeCost(G.MaxPlus), nil, "maxed")
	-- a Legendary scraps for at least one upgrade; a Common can't buy +1 alone
	ok(G.Scrap.Legendary >= G.UpgradeCost[1] and G.Scrap.Common < G.UpgradeCost[1], "scrap vs upgrade cost")
end)

test("gear: lava resist + anti-carry loot", function()
	local G = Config.Gear
	local order = { Common = 1, Rare = 2, Epic = 3, Legendary = 4, Exclusive = 5 }
	local lava, plain = {}, {}
	for key, it in G.Items do
		if it.Slot == "Armor" and it.Stage == "Volcano" then
			ok(Config.GearResist(key, "Lava") > 0, key .. " resists lava")
			eq(Config.GearResist(key, "Ice"), 0, key .. " has no ice resist")
			lava[order[it.Rarity]] = Config.GearDamageCut(key, 0, "Lava")
			plain[order[it.Rarity]] = Config.GearDamageCut(key, 0, nil)
			ok(Config.GearDamageCut(key, G.MaxPlus, "Lava") <= G.TotalCap, key .. " +5 vs lava under the total cap")
			ok(Config.GearDamageCut(key, G.MaxPlus, nil) <= G.ArmorCap, key .. " +5 plain under the armor cap")
		end
	end
	for i = 1, 5 do
		ok(lava[i] > plain[i], "lava cut beats the plain cut at rarity " .. i)
		if i > 1 then
			ok(lava[i] > lava[i - 1], "lava cut grows with rarity at " .. i)
		end
	end
	eq(Config.GearDamageCut("", 0, "Lava"), 0, "no armor = no cut")
	-- the Volcano boss's lava moves are tagged
	local tagged = 0
	for _, a in Config.Bosses.Volcano.Attacks do
		if a.Element == "Lava" then
			tagged += 1
		end
	end
	ok(tagged >= 3, "the Molten Guardian has lava moves")
	-- anti-carry
	local need = Config.StageIndex.Volcano.Speed
	ok(Config.GearLootOK(need, need), "exactly the stage speed gets loot")
	ok(not Config.GearLootOK(need, need - 1), "under the stage speed gets none")
	ok(not Config.GearLootOK(need, nil), "no speed = no loot")
end)

test("weapon types: different, but ~the same damage per second", function()
	local base = Config.SwingDPS("Bat")
	for key, st in Config.SwingStyles do
		if not key:match("^Sp_") then
			local r = Config.SwingDPS(key) / base
			ok(r >= 0.95 and r <= 1.15, key .. " DPS within -5%..+15% of the Bat (" .. string.format("%.2f", r) .. ")")
			ok(st.Name and st.Tip, key .. " has a Name + Tip for the Gear card")
		end
	end
	ok(Config.SwingStyles.Reap.Reach > 0, "scythes reach further")
	ok(Config.SwingStyles.Chop.DmgMult > 1, "hammers hit harder")
	ok(Config.SwingStyles.Slash.Dur < Config.SwingStyles.Bat.Dur, "swords swing faster")
	for _, w in Config.Weapons do
		ok(Config.SwingStyles[w.Swing] ~= nil, w.Key .. " has a real swing type")
	end
end)

print(("tests: %d passed, %d failed"):format(passed, failed))
if failed > 0 then
	process.exit(1)
end
