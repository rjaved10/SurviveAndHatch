-- =====================================================================
--  SURVIVE & HATCH! v17 - GAME SERVER  (ServerScriptService > GameServer)
--  Saving, cash/diamonds/ranks, pets, index, daily rewards, quests, codes,
--  trails, potions, fuse, admin panel, Robux. The open-world parts (hub
--  pens, stages, nests, carrying, day/night) live in the child modules.
-- =====================================================================
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local TweenService = game:GetService("TweenService")
local Lighting = game:GetService("Lighting")
local Debris = game:GetService("Debris")

local Config = require(ReplicatedStorage:WaitForChild("Config"))
local PetModels = require(ReplicatedStorage:WaitForChild("PetModels"))
local Format = Config.Format
-- v17: flat hub on the ground, stages run out from it along -Z
local HUB_SPAWN = Vector3.new(0, 3, 14)
local lobby = workspace:WaitForChild("Hub")

Players.RespawnTime = 3
Players.CharacterAutoLoads = false -- we spawn characters ourselves, at their pen
local terrain = workspace.Terrain
-- nicer cartoon colours for the map terrain
for mat, col in pairs({
	Grass = Color3.fromRGB(104, 186, 78),
	LeafyGrass = Color3.fromRGB(70, 150, 62),
	Sand = Color3.fromRGB(236, 210, 150),
	Snow = Color3.fromRGB(238, 244, 255),
	Rock = Color3.fromRGB(128, 124, 120),
	Ground = Color3.fromRGB(128, 98, 68),
	Mud = Color3.fromRGB(110, 82, 58),
	Ice = Color3.fromRGB(170, 215, 245),
	Sandstone = Color3.fromRGB(214, 172, 112),
	Glacier = Color3.fromRGB(190, 225, 245),
	Cobblestone = Color3.fromRGB(150, 145, 140),
}) do
	pcall(function()
		terrain:SetMaterialColor(Enum.Material[mat], col)
	end)
end
pcall(function()
	terrain.Decoration = false
end) -- grass blades poke through floors and lava, keep them off

local DEFAULT_LIGHT = {
	ClockTime = 14.5,
	Brightness = 2.6,
	OutdoorAmbient = Color3.fromRGB(140, 140, 150),
	Ambient = Color3.fromRGB(70, 70, 80),
	EnvironmentDiffuseScale = 0.6,
	EnvironmentSpecularScale = 0.6,
	ExposureCompensation = 0.1,
}
local DEFAULT_ATMOS = {
	Density = 0.28,
	Offset = 0.1,
	Color = Color3.fromRGB(200, 220, 255),
	Decay = Color3.fromRGB(110, 130, 170),
	Glare = 0.4,
	Haze = 1.2,
}
for k, v in pairs(DEFAULT_LIGHT) do
	(Lighting :: any)[k] = v
end
Lighting.GlobalShadows = true
local atmosphere = Lighting:FindFirstChildOfClass("Atmosphere") or Instance.new("Atmosphere")
for k, v in pairs(DEFAULT_ATMOS) do
	(atmosphere :: any)[k] = v
end
atmosphere.Parent = Lighting
local bloom = Lighting:FindFirstChildOfClass("BloomEffect") or Instance.new("BloomEffect")
bloom.Intensity, bloom.Size, bloom.Threshold = 0.6, 28, 1.6
bloom.Parent = Lighting
local rays = Lighting:FindFirstChildOfClass("SunRaysEffect") or Instance.new("SunRaysEffect")
rays.Intensity, rays.Spread = 0.08, 0.6
rays.Parent = Lighting
local cc = Lighting:FindFirstChildOfClass("ColorCorrectionEffect") or Instance.new("ColorCorrectionEffect")
cc.Saturation, cc.Contrast, cc.Brightness = 0.12, 0.06, 0.02
cc.Parent = Lighting

local function mood(atmos, light, time)
	local info = TweenInfo.new(time or 3, Enum.EasingStyle.Sine)
	if atmos then
		TweenService:Create(atmosphere, info, atmos):Play()
	end
	if light then
		TweenService:Create(Lighting, info, light):Play()
	end
end

-- =====================================================================
-- Remotes & shared state
-- =====================================================================
local Remotes = Instance.new("Folder")
Remotes.Name = "Remotes"
local function remote(class, name)
	local r = Instance.new(class)
	r.Name = name
	r.Parent = Remotes
	return r
end
local DataEvent = remote("RemoteEvent", "DataChanged")
local NotifyEvent = remote("RemoteEvent", "Notify")
local HatchedEvent = remote("RemoteEvent", "Hatched")
local RoundEvent = remote("RemoteEvent", "RoundEvent")
local FxEvent = remote("RemoteEvent", "Fx")
local SyncEvent = remote("RemoteEvent", "RequestSync")
local EquipFn = remote("RemoteFunction", "EquipPet")
local EquipBestFn = remote("RemoteFunction", "EquipBest")
local DeletePetFn = remote("RemoteFunction", "DeletePet")
local DailyFn = remote("RemoteFunction", "ClaimDaily")
local CodeFn = remote("RemoteFunction", "RedeemCode")
local ReviveFn = remote("RemoteFunction", "UseRevive")
ReviveFn.OnServerInvoke = function() -- (old round-mode feature: nothing uses it now; answer instead of hanging)
	return false, "Revives aren't used anymore."
end
local HatchFn = remote("RemoteFunction", "HatchEgg")
local QuestFn = remote("RemoteFunction", "ClaimQuest")
remote("RemoteEvent", "Announce")
Remotes.Parent = ReplicatedStorage

local GameState = Instance.new("Folder")
GameState.Name = "GameState"
GameState:SetAttribute("Phase", "Waiting")
GameState:SetAttribute("TimeLeft", 0)
GameState:SetAttribute("Disasters", "")
GameState:SetAttribute("Alive", 0)
GameState:SetAttribute("Total", 0)
GameState:SetAttribute("NextChoice", "")
GameState:SetAttribute("MapOptions", "")
GameState:SetAttribute("Votes", "")
GameState:SetAttribute("Map", "")
GameState:SetAttribute("Hint", "")
GameState:SetAttribute("Difficulty", "")
GameState:SetAttribute("Grace", 0)
GameState.Parent = ReplicatedStorage

-- =====================================================================
-- Player data
-- =====================================================================
local store, winsStore = nil, nil
local streakStore, cashStore = nil, nil -- Hall of Fame boards
pcall(function()
	store = DataStoreService:GetDataStore("SurviveForEggs_v1")
	winsStore = DataStoreService:GetOrderedDataStore("SurviveForEggs_Wins_" .. Config.BoardVersion)
end)

local Data, Passes, LoadFailed = {}, {}, {}
local LoadedSize, LastBackup = {}, {} -- wipe guard: what the profile looked like on load; hourly backup clock
local LastHint, HatchBusy = {}, {}
local penRefreshHook = nil -- set by Hatch Town: keeps your pen in step with your pets
local addXP = nil -- rank XP (set below)
local applyTrailHook = nil

local function defaultData()
	return {
		Coins = 0,
		Wins = 0,
		Streak = 0,
		BestStreak = 0,
		Survived = 0,
		Hatched = 0,
		TutBank = false, -- (the tutorial's one-time cash, so it survives a rejoin)
		Pets = {},
		Equipped = {},
		NextPetId = 1,
		PurchaseLog = {},
		ReviveTokens = 0,
		DailyDay = 0,
		LastDaily = 0,
		Codes = {},
		Played = 0,
		Index = {},
		Quests = { Day = 0, List = {}, Bonus = false },
		PenLevel = 1,
		PenBank = 0,
		EggInv = {},
		XP = 0,
		Potions = {},
		PotionInv = {}, -- potion bottles in your hotbar (drink one to start it)
		Trails = {},
		Trail = "",
		Weapons = { Bat = true }, -- Item Shop: weapons you own (Config.Weapons)
		Kingslayer = false, -- helped bring down the 1B Shadow King (name tag + exclusive pet)
		Weapon = "Bat", -- the one in your hand
		LastSeen = 0,
		LastIncome = 0,
		Tutorial = 99, -- tutorial step (0..7); 99 = done. Old saves count as done; brand-new players start at 0
		Tips = {}, -- one-time explainers already seen (Night, Raid)
		AdminPasses = {},
		Diamonds = 0,
		DiffUnlocked = { Easy = true },
		-- v17
		Speed = Config.StartSpeed or 20,
		TreadLevel = 1,
		TreadV2 = true, -- (TreadLevel counts the new cheap early levels: Config.TreadLevelFromOld)
		TreadUnlocked = true, -- old saves have it; brand-new players start with it locked (false)
		FreeGiftClaimed = false, -- the free 10K speed chest (claimed once)
		SpeedTier = 0, -- speed boosts bought: 1 = x2, 2 = x4, 3 = x8 ... (Config.SpeedBoosts)
		PenEggs = {},
		NextEggId = 0,
		Locked = {},
		IndexClaims = {},
		ExtraSlots = 0,
		Rebirths = 0,
		SecretMeta = {}, -- brought-home Secret eggs waiting to hatch: their {Mut, Power}, oldest first
		PenSlotsMoved = false, -- (see loadData: old pen slots -> +1 EQUIP slots, once)
		V17 = 0,
		PlayTime = 0,
		IndexMut = {}, -- "Name|Golden" etc: mutated versions ever owned (Index v2 tabs)
		QuestTier = 0,
		QuestClaims = 0, -- quests get +50% harder/richer per claim; a bonus every 3 claims
	}
end

local function reconcile(saved)
	local d = defaultData()
	if type(saved) == "table" then
		for k, v in pairs(saved) do
			if d[k] ~= nil and type(v) == type(d[k]) then
				d[k] = v
			end
		end
	end
	-- older saves: give pets a level and fill in the index (and renamed pets get their new name)
	for _, p in ipairs(d.Pets) do
		p.Name = Config.PetRenamed[p.Name] or p.Name
		p.Level = tonumber(p.Level) or 1
		p.XP = tonumber(p.XP) or 0
		d.Index[p.Name] = true
	end
	for old, new in pairs(Config.PetRenamed) do
		if d.Index[old] then
			d.Index[new], d.Index[old] = true, nil
		end
	end
	-- saves from before the cheap early treadmill levels: keep the SAME speed per step
	if type(saved) == "table" and saved.TreadV2 == nil then
		local old = math.floor(tonumber(saved.TreadLevel) or 1)
		d.TreadLevel = Config.TreadLevelFromOld[math.clamp(old, 1, #Config.TreadLevelFromOld)]
	end
	d.TreadV2 = true
	d.DiffUnlocked.Easy = true
	if type(d.Quests.List) ~= "table" then
		d.Quests = { Day = 0, List = {}, Bonus = false }
	end
	-- players from before v17 aren't "new": no steal protection for them
	if type(saved) == "table" and saved.PlayTime == nil and ((d.Played or 0) > 3 or #d.Pets > 3) then
		d.PlayTime = 100000
	end
	-- v17 migration: every pet gets a weight (KG) for its rarity and a gender.
	-- (old eggs in EggInv simply become hotbar eggs - same keys)
	local mr = Random.new()
	for _, p in ipairs(d.Pets) do
		local def = Config.GetPetDef(p.Name)
		if type(p.KG) ~= "number" then
			local r = Config.RarityKG[def and def.Rarity or "Common"] or Config.RarityKG.Common
			p.KG = math.floor(mr:NextNumber(r[1], r[2]) * 10) / 10
		end
		if p.Gender ~= "M" and p.Gender ~= "F" then
			p.Gender = mr:NextNumber() < 0.5 and "M" or "F"
		end
	end
	return d
end

-- a new pet's weight: random for its rarity, x the egg size
local function rollKG(rarity, sizeKey)
	local r = Config.RarityKG[rarity] or Config.RarityKG.Common
	local size = Config.EggSizes[sizeKey or "Small"] or Config.EggSizes.Small
	local kg = Random.new():NextNumber(r[1], r[2]) * size.KG
	return math.floor(kg * 10) / 10
end

local function hasPass(plr, key)
	if Passes[plr] ~= nil and Passes[plr][key] == true then
		return true
	end
	local d = Data[plr]
	return d ~= nil and type(d.AdminPasses) == "table" and d.AdminPasses[key] == true
end

-- treadmill speed multiplier from the HUD speed boosts (x2, x4, x8 ...)
local function speedMult(plr)
	local d = Data[plr]
	local tier = d and math.clamp(math.floor(tonumber(d.SpeedTier) or 0), 0, #Config.SpeedBoosts) or 0
	local mult = tier > 0 and Config.SpeedBoosts[tier].Mult or 1
	return mult * Config.RebirthSpeedMult(d and d.Rebirths) -- (every rebirth: faster treadmill)
end

local function potionOn(d, key)
	return d ~= nil and type(d.Potions) == "table" and (d.Potions[key] or 0) > os.time()
end

local function maxPets(plr)
	return Config.MaxPets
end

local function findPet(d, id)
	for i, p in ipairs(d.Pets) do
		if p.Id == id then
			return p, i
		end
	end
	return nil, nil
end

-- active pets = the pen level's slots + slots you bought (+1 EQUIP)
local function maxEquip(plr)
	local d = Data[plr]
	local lv = math.clamp(d and d.PenLevel or 1, 1, #Config.PenLevels)
	return Config.PenLevels[lv].Slots + (d and d.ExtraSlots or 0)
end
-- drop equipped ids that no longer exist / are over the limit
local function cleanEquipped(plr)
	local d = Data[plr]
	if not d then
		return
	end
	local seen, list = {}, {}
	for _, id in ipairs(d.Equipped) do
		if not seen[id] and findPet(d, id) and #list < maxEquip(plr) then
			seen[id] = true
			table.insert(list, id)
		end
	end
	d.Equipped = list
end

-- the pets in your pen = your best earners, up to the pen's slot count
local function autoEquip(plr)
	local d = Data[plr]
	if not d then
		return
	end
	local list = {}
	for _, p in ipairs(d.Pets) do
		local def = Config.GetPetDef(p.Name)
		if def then
			table.insert(list, {
				Id = p.Id,
				Income = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG, p.Power),
				Boost = Config.PetStats(def, p.Level or 1).Boost,
			})
		end
	end
	table.sort(list, function(a, b)
		if a.Income ~= b.Income then
			return a.Income > b.Income
		end
		return a.Boost > b.Boost
	end)
	d.Equipped = {}
	for i = 1, math.min(maxEquip(plr), #list) do
		d.Equipped[i] = list[i].Id
	end
end

-- everything your equipped pets give you (levels make every stat stronger)
local function petStats(d)
	local s = { Boost = 0, Speed = 0, Jump = 0, Health = 0, Regen = 0, Shield = 0, Resist = {} }
	for _, id in ipairs(d.Equipped) do
		local p = findPet(d, id)
		local def = p and Config.GetPetDef(p.Name)
		if def then
			local st = Config.PetStats(def, p.Level)
			s.Boost += st.Boost
			if def.Perk and s[def.Perk] ~= nil then
				s[def.Perk] += st.PerkValue
			end
			if def.Resist then
				s.Resist[def.Resist] = (s.Resist[def.Resist] or 0) + st.ResistValue
			end
		end
	end
	s.Speed = math.min(s.Speed, Config.MaxSpeedPerk)
	for k, v in pairs(s.Resist) do
		s.Resist[k] = math.min(v, Config.MaxResist)
	end
	return s
end

-- 0..0.75: how much less damage this kind of disaster does to you
local function resistFor(stats, element)
	local r = (stats.Resist[element] or 0) + (stats.Resist.All or 0)
	return math.min(Config.MaxResist, r) / 100
end

-- +10% coins for every egg whose pets you have all found
local function indexBonus(d)
	local bonus = 0
	for _, key in ipairs(Config.EggOrder) do
		local complete = true
		for _, p in ipairs(Config.Eggs[key].Pets) do
			if not d.Index[p.Name] then
				complete = false
				break
			end
		end
		if complete then
			bonus += Config.IndexBonus
		end
	end
	return bonus
end

-- admin "2x cash" events
local ServerBoost = { Mult = 1, Until = 0 }
local function boostMult()
	return os.time() < ServerBoost.Until and ServerBoost.Mult or 1
end

local function coinMult(plr)
	local d = Data[plr]
	if not d then
		return 1
	end
	local m = 1 + (math.min(300, petStats(d).Boost) + indexBonus(d)) / 100
	if potionOn(d, "Cash") then
		m *= 2
	end
	m *= Config.RebirthCashMult(d.Rebirths) -- (every rebirth: more cash)
	if hasPass(plr, "VIP") then
		m *= 2
	end
	if plr.MembershipType == Enum.MembershipType.Premium then
		m *= Config.PremiumBonus
	end
	m *= 1 + (plr:GetAttribute("FriendBoost") or 0) / 100 -- friends in the server
	m *= boostMult()
	return m
end

-- your pets' cash per second, for potion prices (filled in once the Pens module is loaded, below)
local potionIncomeOf = function(_plr)
	return 0
end

-- walk speed: your 👟 Speed stat (treadmill) + pet perks + VIP + potion, slower while carrying a big egg
local carrySlow = {} -- [plr] = multiplier while carrying (set by the Carry module)
local TrailSpeed = {}
for _, t in ipairs(Config.Trails) do
	TrailSpeed[t.Key] = t.Speed or 0
end
-- your speed number (the 👟 on screen): treadmill speed + pet perks
local function effSpeed(plr)
	local d = Data[plr]
	if not d then
		return 0
	end
	local base = math.max(d.Speed or 0, Config.StartSpeed or 0) + petStats(d).Speed * Config.PerkSpeedPoints -- nobody is below the starting speed
	return math.floor(base)
end
-- trail / Speed Potion / VIP boost your RUN speed directly. (They used to multiply the Speed number, and
-- walk speed grows so slowly with it that x1.5 only meant +3% running - nobody could feel it.)
local function runMult(plr)
	local d = Data[plr]
	if not d then
		return 1
	end
	local m = 1 + (TrailSpeed[d.Trail or ""] or 0)
	if potionOn(d, "Speed") then
		m *= Config.SpeedPotionRun
	end
	if hasPass(plr, "VIP") then
		m *= 1.1
	end
	return m
end
local function speedFor(plr)
	local d = Data[plr]
	if not d then
		return 16
	end
	local walk = math.min(Config.WalkSpeedFor(effSpeed(plr)) * runMult(plr), Config.MaxWalkSpeed)
	-- Slow Mode (HUD toggle): only for players fast enough to be offered it
	if plr:GetAttribute("SlowMode") == true and effSpeed(plr) >= Config.SlowModeSpeed then
		walk = math.min(walk, Config.SlowModeWalk)
	end
	return walk * (carrySlow[plr] or 1)
end

local function notify(plr, msg, kind)
	NotifyEvent:FireClient(plr, msg, kind or "info")
end

local function isOwner(plr)
	if plr.UserId == game.CreatorId and game.CreatorType == Enum.CreatorType.User then
		return true
	end
	if table.find(Config.AdminIds or {}, plr.UserId) then
		return true
	end
	for _, n in ipairs(Config.AdminNames or {}) do
		if string.lower(n) == string.lower(plr.Name) then
			return true
		end
	end
	if game:GetService("RunService"):IsStudio() then
		return true
	end
	if game.CreatorType == Enum.CreatorType.Group then
		local ok, rank = pcall(plr.GetRankInGroup, plr, game.CreatorId)
		return ok and rank == 255
	end
	return false
end

local function updateTag(plr)
	local char = plr.Character
	local head = char and char:FindFirstChild("Head")
	local d = Data[plr]
	if not head or not d then
		return
	end
	local tag = head:FindFirstChild("SFETag")
	if not tag then
		tag = Instance.new("BillboardGui")
		tag.Name = "SFETag"
		tag.Size = UDim2.new(7, 0, 2.4, 0) -- in studs: same size on everyone's screen at any distance
		tag.StudsOffset = Vector3.new(0, 4.1, 0)
		tag.MaxDistance = 90
		tag.LightInfluence = 0
		tag.AlwaysOnTop = false
		local list = Instance.new("UIListLayout")
		list.HorizontalAlignment = Enum.HorizontalAlignment.Center
		list.VerticalAlignment = Enum.VerticalAlignment.Bottom
		list.SortOrder = Enum.SortOrder.LayoutOrder
		list.Parent = tag
		for i, n in ipairs({ "Owner", "Rank", "Extra" }) do
			local l = Instance.new("TextLabel")
			l.Name = n
			l.LayoutOrder = i
			l.BackgroundTransparency = 1
			l.Size = UDim2.new(1, 0, 1 / 3, 0)
			l.Font = Enum.Font.FredokaOne
			l.TextScaled = true
			l.TextStrokeTransparency = 0.15
			l.Parent = tag
		end
		tag.Parent = head
	end
	local owner = tag:FindFirstChild("Owner") :: TextLabel
	local rankL = tag:FindFirstChild("Rank") :: TextLabel
	local extra = tag:FindFirstChild("Extra") :: TextLabel
	owner.Visible = isOwner(plr)
	owner.Text = "👑 OWNER"
	owner.TextColor3 = Color3.fromRGB(255, 70, 70)
	local _, rank = Config.RankFor(d.XP)
	rankL.Text = "[" .. rank.Name .. "]"
	rankL.TextColor3 = rank.Color
	rankL.Visible = false -- owner: no rank line over heads (ranks still work in the menu)
	if d.Kingslayer then -- (beat the 1B Shadow King: a glowing purple title)
		rankL.Visible = true
		rankL.Text = "⚔️ KINGSLAYER"
		rankL.TextColor3 = Color3.fromRGB(200, 120, 255)
	end
	local bits = {}
	if hasPass(plr, "VIP") then
		table.insert(bits, "💎 VIP")
	end
	if d.Streak >= 2 then
		table.insert(bits, "🔥 " .. d.Streak)
	end
	local rb = d.Rebirths or 0
	if rb > 0 then
		table.insert(bits, 1, "♻️ " .. rb)
	end
	extra.Visible = #bits > 0
	extra.Text = table.concat(bits, "   ")
	extra.TextColor3 = rb >= 10 and Color3.fromHSV((os.clock() * 0.2) % 1, 0.7, 1) -- (10 rebirths: rainbow)
		or rb >= 3 and Color3.fromRGB(255, 205, 60) -- (3: gold)
		or hasPass(plr, "VIP") and Color3.fromRGB(110, 210, 255)
		or Color3.fromRGB(255, 150, 60)
	plr:SetAttribute("Rank", rank.Name)
end

local function applyStats(plr, heal)
	local d = Data[plr]
	local char = plr.Character
	local hum = char and char:FindFirstChildOfClass("Humanoid")
	if not d or not hum then
		return
	end
	local stats = petStats(d)
	hum.WalkSpeed = speedFor(plr)
	hum.UseJumpPower = true
	hum.JumpPower = 50 + stats.Jump
	local maxHp = 100 + stats.Health
	if hum.MaxHealth ~= maxHp then
		hum.MaxHealth = maxHp
	end
	if heal then
		hum.Health = maxHp
	end
end

-- Slow Mode toggle from the HUD (true/false); the walk-speed cap lives in speedFor
remote("RemoteEvent", "SlowMode").OnServerEvent:Connect(function(plr, on)
	plr:SetAttribute("SlowMode", on == true)
	applyStats(plr, false)
end)

-- =====================================================================
-- Daily quests
-- =====================================================================
local function questDay()
	return os.time() // 86400
end

local function ensureQuests(plr, d)
	local day = questDay()
	local valid = true
	for _, q in ipairs(d.Quests.List or {}) do
		local def = Config.Quests[q.I]
		if not def or def.Kind ~= q.Kind then
			valid = false
		end -- old v16 quests: get new ones
	end
	if valid and d.Quests.Day == day and #d.Quests.List > 0 then
		return
	end
	local r = Random.new(day * 7919 + plr.UserId % 100003)
	local pool = {}
	for i = 1, #Config.Quests do
		pool[i] = i
	end
	local list = {}
	for _ = 1, math.min(Config.QuestsPerDay, #pool) do
		local idx = table.remove(pool, r:NextInteger(1, #pool))
		local q = Config.Quests[idx]
		local tier = d.QuestTier or 0
		local target = q.Target <= 10 and math.ceil(q.Target * (1 + 0.15 * tier))
			or math.floor(q.Target * (1 + 0.5 * tier))
		local entry = { I = idx, Kind = q.Kind, Target = target, Progress = 0, Claimed = false, Tier = tier }
		if q.Kind == "SurviveDisaster" then
			entry.Key = Config.DisasterOrder[r:NextInteger(1, #Config.DisasterOrder)]
		end
		table.insert(list, entry)
	end
	d.Quests = { Day = day, List = list, Bonus = false }
end

-- QUEST TIERS: every claim makes the next quests +50% bigger (target and reward)
local function questMult(d)
	return 1 + 0.5 * (d.QuestTier or 0)
end
local function scaledTarget(d, base)
	if base <= 10 then
		return math.ceil(base * (1 + 0.15 * (d.QuestTier or 0)))
	end -- small counts (streaks, eggs) grow gently
	return math.floor(base * questMult(d))
end
local function newQuest(plr, d, avoid)
	local r = Random.new()
	local pool = {}
	for i, q in ipairs(Config.Quests) do
		if not avoid[q.Kind] then
			table.insert(pool, i)
		end
	end
	if #pool == 0 then
		for i = 1, #Config.Quests do
			pool[i] = i
		end
	end
	local idx = pool[r:NextInteger(1, #pool)]
	local q = Config.Quests[idx]
	local entry = {
		I = idx,
		Kind = q.Kind,
		Target = scaledTarget(d, q.Target),
		Progress = 0,
		Claimed = false,
		Tier = d.QuestTier or 0,
	}
	if q.Kind == "SurviveDisaster" then
		entry.Key = Config.DisasterOrder[r:NextInteger(1, #Config.DisasterOrder)]
	end
	return entry
end

local function questText(entry)
	local q = Config.Quests[entry.I]
	if not q then
		return "Quest"
	end
	if entry.Key then
		local dis = Config.Disasters[entry.Key]
		return string.format(q.Text, dis and dis.Name or entry.Key)
	end
	return string.format(q.Text, Format(entry.Target))
end

Config.QuestsOn = false -- (owner: quests are removed - no progress, no "Quest done" pop-ups)
local function questProgress(plr, kind, amount, key)
	local d = Data[plr]
	if not d or not Config.QuestsOn then
		return
	end
	ensureQuests(plr, d)
	for _, q in ipairs(d.Quests.List) do
		if q.Kind == kind and (q.Key == nil or q.Key == key) and q.Progress < q.Target then
			if kind == "Streak" then
				q.Progress = math.max(q.Progress, math.min(amount, q.Target))
			else
				q.Progress = math.min(q.Target, q.Progress + amount)
			end
			if q.Progress >= q.Target then
				NotifyEvent:FireClient(plr, "📜 Quest done: " .. questText(q) .. "! Claim it in Quests.", "good")
			end
		end
	end
end

local function questsForClient(plr, d)
	ensureQuests(plr, d)
	local list = {}
	local scale = 1 + d.Wins / 50
	for i, q in ipairs(d.Quests.List) do
		local def = Config.Quests[q.I]
		local reward = table.clone(def and def.Reward or {})
		if reward.Coins then
			reward.Coins = math.floor(reward.Coins * scale * (1 + 0.5 * (q.Tier or 0)))
		end
		list[i] =
			{ Text = questText(q), Progress = q.Progress, Target = q.Target, Claimed = q.Claimed, Reward = reward }
	end
	return {
		List = list,
		Bonus = d.Quests.Bonus,
		ResetIn = (questDay() + 1) * 86400 - os.time(),
		Tier = d.QuestTier or 0,
		Claims = d.QuestClaims or 0,
		BonusReady = (d.QuestClaims or 0) >= 3,
		BonusCoins = math.floor((Config.QuestBonus.Coins or 0) * scale * questMult(d)),
	}
end

local function sync(plr)
	local d = Data[plr]
	if not d then
		return
	end
	if (d.V17 or 0) < 1 then
		-- first time in v17: put your best pets in the pen; players who already have pets skip the tutorial
		autoEquip(plr)
		if #d.Pets > 0 then
			d.Tutorial = 99
		end
		d.V17 = 1
	end
	cleanEquipped(plr)
	-- Index v2: every mutation on an owned pet counts as found (kept even after selling it)
	for _, p in ipairs(d.Pets) do
		if p.Mut and p.Mut ~= "" then
			for _, m in ipairs(Config.MutList(p.Mut)) do
				d.IndexMut[p.Name .. "|" .. m] = true
			end
		end
	end
	local ls = plr:FindFirstChild("leaderstats")
	if ls then
		(ls:FindFirstChild("Cash") :: NumberValue).Value = math.floor(d.Coins)
		local rbv = ls:FindFirstChild("Rebirths")
		if rbv then
			rbv.Value = d.Rebirths or 0
		end
		plr:SetAttribute("Rebirths", d.Rebirths or 0)
		local sp = ls:FindFirstChild("Speed")
		if sp then
			sp.Value = math.floor(effSpeed(plr) or d.Speed or 0)
		end
	end
	local names = {}
	for _, id in ipairs(d.Equipped) do
		local p = findPet(d, id)
		if p then
			table.insert(names, p.Name)
		end
	end
	plr:SetAttribute("EquippedPets", table.concat(names, ","))
	local stats = petStats(d)
	DataEvent:FireClient(plr, {
		Tips = d.Tips,
		Coins = d.Coins,
		Wins = d.Wins,
		Streak = d.Streak,
		BestStreak = d.BestStreak,
		Survived = d.Survived,
		Pets = d.Pets,
		Equipped = d.Equipped,
		MaxEquip = maxEquip(plr),
		Boost = stats.Boost,
		Jump = stats.Jump,
		Health = stats.Health,
		Stats = stats,
		CoinMult = coinMult(plr),
		Index = d.Index,
		IndexMut = d.IndexMut,
		IndexBonus = indexBonus(d),
		Quests = questsForClient(plr, d),
		Played = d.Played,
		Passes = Passes[plr] or {},
		ReviveTokens = d.ReviveTokens,
		DailyDay = d.DailyDay,
		LastDaily = d.LastDaily,
		ServerTime = os.time(),
		PenLevel = d.PenLevel,
		EggInv = d.EggInv,
		XP = d.XP,
		Potions = d.Potions,
		Trails = d.Trails,
		Weapons = d.Weapons,
		Weapon = d.Weapon,
		Trail = d.Trail,
		MaxPets = maxPets(plr),
		Tutorial = d.Tutorial,
		Diamonds = d.Diamonds,
		DiffUnlocked = d.DiffUnlocked,
		Speed = d.Speed,
		TreadLevel = d.TreadLevel,
		Rebirths = d.Rebirths or 0,
		PackAmount = (function() -- what each cash / speed pack gives YOU right now (grows with you)
			local ips, t = potionIncomeOf(plr), {}
			for _, p in ipairs(Config.ProductInfo) do
				t[p.Key] = Config.CashPackAmount(p.Key, ips)
			end
			for _, p in ipairs(Config.SpeedPackInfo) do
				t[p.Key] = Config.SpeedPackAmount(p.Key, d.Speed or 0)
			end
			return t
		end)(),
		PotionCost = (function() -- what each potion costs YOU right now (it grows with your Speed + income)
			local ips, spd = potionIncomeOf(plr), effSpeed(plr)
			local t = {}
			for key in pairs(Config.Potions) do
				t[key] = Config.PotionCost(key, ips, spd)
			end
			return t
		end)(),
		PotionInv = d.PotionInv,
		TreadUnlocked = d.TreadUnlocked,
		PenEggs = d.PenEggs,
		Locked = d.Locked,
		IndexClaims = d.IndexClaims,
		ExtraSlots = d.ExtraSlots,
	})
	plr:SetAttribute("Cash", math.floor(d.Coins))
	plr:SetAttribute("Speed", effSpeed(plr))
	plr:SetAttribute("SpeedMult", speedMult(plr))
	plr:SetAttribute("FreeGiftClaimed", d.FreeGiftClaimed == true)
	plr:SetAttribute("SpeedTier", math.floor(tonumber(d.SpeedTier) or 0))
	plr:SetAttribute("Diamonds", math.floor(d.Diamonds or 0))
	plr:SetAttribute("Tutorial", d.Tutorial)
	if penRefreshHook then
		penRefreshHook(plr)
	end
	applyStats(plr, false)
	updateTag(plr)
end

-- one-time explainers (first night, first raid): the client says which one it showed
remote("RemoteEvent", "TipSeen").OnServerEvent:Connect(function(plr, key)
	local d = Data[plr]
	if d and (key == "Night" or key == "Raid") then
		d.Tips = d.Tips or {}
		d.Tips[key] = true
	end
end)

-- TUTORIAL: the client reports each step it finishes (only ever forward; 99 = done)
remote("RemoteEvent", "TutorialStep").OnServerEvent:Connect(function(plr, step)
	local d = Data[plr]
	step = math.floor(tonumber(step) or 0)
	if d and (tonumber(d.Tutorial) or 99) < 99 and step > d.Tutorial and step <= 99 then
		d.Tutorial = step
		plr:SetAttribute("Tutorial", step)
	end
end)

-- STUDIO SANDBOX: with workspace attribute StudioSandbox = true, a Studio play test never reads or writes
-- the real saved profile (a fresh profile every test, nothing saved). Live servers ignore it (IsStudio).
local function sandboxed()
	return game:GetService("RunService"):IsStudio() and workspace:GetAttribute("StudioSandbox") == true
end

local function loadData(plr)
	local saved, ok = nil, false
	if store and not sandboxed() then
		for _ = 1, 3 do
			ok = pcall(function()
				saved = store:GetAsync("u_" .. plr.UserId)
			end)
			if ok then
				break
			end
			task.wait(1)
		end
	end
	if not ok and not sandboxed() then
		LoadFailed[plr] = true
	end
	local d = reconcile(saved)
	-- PEN SLOTS MOVED (once per player): pen upgrades used to add pet slots (3 -> 16); now only +1 EQUIP
	-- does. Whoever upgraded before keeps every slot they had: the pen's old extra slots become +1 EQUIP slots.
	if not d.PenSlotsMoved then
		local OLD_PEN_SLOTS = { 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16 }
		local lv = math.clamp(d.PenLevel or 1, 1, #OLD_PEN_SLOTS)
		d.ExtraSlots = (d.ExtraSlots or 0) + (OLD_PEN_SLOTS[lv] - 3)
		d.PenSlotsMoved = true
	end
	LoadedSize[plr] = { Pets = #d.Pets, Coins = d.Coins or 0 }
	return d
end

-- WIPE GUARD: never overwrite a real profile with an empty one (only an admin ResetData may)
local function looksWiped(plr, d)
	if d.__ResetOK then
		return false
	end
	local was = LoadedSize[plr]
	if not was or (was.Pets < 3 and was.Coins < 10000) then
		return false
	end
	return #d.Pets == 0 and (d.Coins or 0) < 100
end

local function saveData(plr)
	local d = Data[plr]
	if not d or not store or LoadFailed[plr] or sandboxed() then
		return false
	end
	if looksWiped(plr, d) then
		warn("[Save] WIPE GUARD: refused to save an empty profile over a full one for", plr.Name, plr.UserId)
		return false
	end
	local resetOK = d.__ResetOK
	d.__ResetOK = nil -- one save only, and never stored
	for _ = 1, 3 do
		local ok = pcall(function()
			store:SetAsync("u_" .. plr.UserId, d)
		end)
		if ok then
			if resetOK then
				LoadedSize[plr] = { Pets = #d.Pets, Coins = d.Coins or 0 }
			end
			-- hourly backup copy (restore with GetAsync("u_<id>_backup") if the main key is ever damaged)
			if os.time() - (LastBackup[plr] or 0) >= 3600 then
				if pcall(function()
					store:SetAsync("u_" .. plr.UserId .. "_backup", d)
				end) then
					LastBackup[plr] = os.time()
				end
			end
			if winsStore then
				pcall(function()
					winsStore:SetAsync(tostring(plr.UserId), d.Wins)
				end)
			end
			if streakStore then
				pcall(function()
					streakStore:SetAsync(tostring(plr.UserId), math.floor(d.BestStreak))
				end)
			end
			if cashStore then
				pcall(function()
					cashStore:SetAsync(tostring(plr.UserId), math.floor(d.Coins))
				end)
			end
			return true
		end
		task.wait(1)
	end
	if resetOK then
		d.__ResetOK = true
	end -- save failed: keep the permission for the retry
	return false
end

-- =====================================================================
-- Pets & eggs
-- =====================================================================
local rng = Random.new()

local function luckPct(plr)
	local d = Data[plr]
	local lv = Config.PenLevels[math.clamp(d and d.PenLevel or 1, 1, #Config.PenLevels)]
	return lv.Luck or 0 -- (the "Luck" potion is the Big Pet Potion now: it makes pets bigger, see grantEggs)
end

local function rollMutation(plr, sizeKey)
	local size = Config.EggSizes[sizeKey or "Small"]
	local bonus = (1 + luckPct(plr) / 100) * (size and size.MutLuck or 1)
	local r = rng:NextNumber() * 100
	for i = #Config.MutationOrder, 1, -1 do
		local key = Config.MutationOrder[i]
		local c = Config.Mutations[key].Chance * bonus
		if r < c then
			-- lucky! each other mutation can stack on top (3x its normal chance)
			local list = { key }
			for _, k2 in ipairs(Config.MutationOrder) do
				if k2 ~= key and rng:NextNumber() * 100 < Config.Mutations[k2].Chance * bonus * 3 then
					table.insert(list, k2)
				end
			end
			table.sort(list, function(a, b)
				return table.find(Config.MutationOrder, a) < table.find(Config.MutationOrder, b)
			end)
			return Config.MutKey(list)
		end
		r -= c
	end
	return nil
end

local function rollPet(plr, egg, sizeKey)
	local size = Config.EggSizes[sizeKey or "Small"]
	local extraLuck = (1 + luckPct(plr) / 100) * (size and size.Luck or 1)
	local total, weights = 0, {}
	for i, p in ipairs(egg.Pets) do
		local w = p.Chance
		if Config.RarityOrder[p.Rarity] >= 3 then
			w *= extraLuck
		end
		weights[i] = w
		total += w
	end
	local r = rng:NextNumber() * total
	for i, p in ipairs(egg.Pets) do
		r -= weights[i]
		if r <= 0 then
			return p
		end
	end
	return egg.Pets[1]
end

-- gives the pets and tells the client to play the hatch animation
local giveEgg -- set below (eggs you carry; rewards earlier in this file use it too)
local function grantEggs(plr, eggKey, count, source, sizeKey, kgMult, secretMeta)
	local d = Data[plr]
	local egg = Config.Eggs[eggKey]
	if not d or not egg then
		return {}
	end
	local names, infos = {}, {}
	for _ = 1, count do
		local def = rollPet(plr, egg, sizeKey)
		if #d.Pets >= maxPets(plr) then
			local refund = math.floor(egg.Price * 0.25)
			d.Coins += refund
			notify(plr, "Pet storage full! Got $" .. Format(refund) .. " instead.", "warn")
		else
			local mut = rollMutation(plr, sizeKey)
			local eggSize = Config.EggSizes[sizeKey or "Small"]
			if eggSize and eggSize.Mut then
				mut = eggSize.Mut -- (a Golden / Rainbow / Void biome egg: its mutation is guaranteed)
			end
			local power = nil
			local meta = secretMeta -- (a pen egg brings its own; otherwise the oldest brought home)
			if not meta and eggKey == "Secret" and type(d.SecretMeta) == "table" and #d.SecretMeta > 0 then
				meta = table.remove(d.SecretMeta, 1)
			end
			if eggKey == "Secret" and meta then
				mut = meta.Mut or mut
				-- (the stage's strength, BELOW 1 too: dropping powers under 1 made every early / mid-stage secret
				-- pet endgame-strength - a Volcano secret earned 3x its due, a Meadow one ~100x)
				power = (meta.Power and meta.Power ~= 1) and meta.Power or nil
			end
			-- BIG PET POTION: a chance this one hatches bigger (x2), or HUGE (x4)
			local big = 1
			if potionOn(d, "Luck") then
				local pt, r = Config.Potions.Luck, rng:NextNumber()
				if r < (pt.HugeChance or 0) then
					big = 4
					task.delay(source == "pen" and 2.2 or 0, function() -- (after the egg bursts open)
						if plr.Parent then
							notify(plr, "🐘 HUGE PET! The Big Pet Potion made it x4 bigger!", "legendary")
						end
					end)
				elseif r < (pt.HugeChance or 0) + (pt.BigChance or 0) then
					big = 2
					task.delay(source == "pen" and 2.2 or 0, function() -- (after the egg bursts open)
						if plr.Parent then
							notify(plr, "🐘 BIG PET! The Big Pet Potion made it x2 bigger!", "good")
						end
					end)
				end
			end
			local pet = {
				Id = d.NextPetId,
				Name = def.Name,
				Level = 1,
				XP = 0,
				Mut = mut,
				KG = math.floor(rollKG(def.Rarity, sizeKey) * (kgMult or 1) * big * 10) / 10,
				Power = power,
				Gender = rng:NextNumber() < 0.5 and "M" or "F",
			}
			table.insert(infos, { KG = pet.KG, Gender = pet.Gender, Mut = mut, Power = power })
			-- a free spot in the pen? the new pet goes in (after the hatch animation)
			local petId = pet.Id
			task.delay(source == "pen" and 3.6 or 0.1, function()
				if
					plr.Parent
					and Data[plr] == d
					and findPet(d, petId)
					and not table.find(d.Equipped, petId)
					and #d.Equipped < maxEquip(plr)
				then
					table.insert(d.Equipped, petId)
					sync(plr)
				end
			end)
			if mut then
				local mi = Config.MutInfo(mut)
				local petName2 = def.Name
				task.delay(source == "shop" and 2.4 or 3.6, function()
					if plr.Parent then
						notify(
							plr,
							mi.Icon
								.. " WOW! A "
								.. string.upper(mi.Name)
								.. " "
								.. petName2
								.. "! (x"
								.. mi.Mult
								.. " cash)",
							"legendary"
						)
					end
				end)
			end
			d.NextPetId += 1
			if not d.Index[def.Name] then
				d.Index[def.Name] = true
				local petName = def.Name
				task.delay(source == "shop" and 2.6 or 4, function()
					if plr.Parent then
						notify(plr, "📖 NEW pet in your Index: " .. petName .. "!", "good")
					end
				end)
			end
			table.insert(d.Pets, pet)
		end
		d.Hatched += 1
		if addXP then
			addXP(plr, Config.RankXP.Hatch)
		end
		if source == "shop" or source == "pen" then
			questProgress(plr, "Hatch", 1)
		end
		table.insert(names, def.Name)
		if Config.RarityOrder[def.Rarity] >= 4 then
			-- (a pen hatch: told once the egg has burst open in the hatch animation, not before - it spoiled it)
			task.delay(source == "pen" and 2.2 or 0, function()
				for _, other in ipairs(Players:GetPlayers()) do
					notify(
						other,
						plr.DisplayName .. " hatched a " .. string.upper(def.Rarity) .. " " .. def.Name .. "!",
						def.Rarity == "Mythic" and "mythic" or "legendary"
					)
				end
			end)
		end
	end
	sync(plr)
	HatchedEvent:FireClient(plr, eggKey, names, source or "shop", infos)
	return names, infos
end

-- (v17: eggs come from nests in the stages, not from shops in the hub)
HatchFn.OnServerInvoke = function()
	return false, "Find eggs in the stages and bring them back to your pen!"
end

-- Pets panel: put a pet in your pen (equip) or take it out
EquipFn.OnServerInvoke = function(plr, id, on)
	local d = Data[plr]
	if not d or type(id) ~= "number" or not findPet(d, id) then
		return false
	end
	local i = table.find(d.Equipped, id)
	if on and not i then
		if #d.Equipped >= maxEquip(plr) then
			return false, "Your pen is full! Unequip a pet or buy +1 EQUIP."
		end
		table.insert(d.Equipped, id)
	elseif not on and i then
		table.remove(d.Equipped, i)
	end
	sync(plr)
	return true
end

EquipBestFn.OnServerInvoke = function(plr)
	autoEquip(plr)
	sync(plr)
	return true, "Your best pets are in your pen!"
end

-- +1 EQUIP: buy an extra active slot (gets pricier each time)
local BuySlotFn = remote("RemoteFunction", "BuySlot")
BuySlotFn.OnServerInvoke = function(plr)
	local d = Data[plr]
	if not d then
		return false
	end
	if (d.ExtraSlots or 0) >= Config.MaxExtraSlots then
		return false, "You have the most pet slots!"
	end
	local cost = Config.ExtraSlotCost(d.ExtraSlots or 0)
	if d.Coins < cost then
		return false, "You need $" .. Format(cost) .. "!"
	end
	d.Coins -= cost
	d.ExtraSlots = (d.ExtraSlots or 0) + 1
	sync(plr)
	return true, "+1 pet slot! You can now have " .. maxEquip(plr) .. " pets in your pen."
end

local DeletePetsFn = remote("RemoteFunction", "DeletePets")
DeletePetsFn.OnServerInvoke = function(plr, ids)
	local d = Data[plr]
	if not d or type(ids) ~= "table" then
		return false
	end
	local n = 0
	for _, id in ipairs(ids) do
		if type(id) == "number" and not d.Locked[tostring(id)] then -- locked pets are kept safe
			local _, i = findPet(d, id)
			if i then
				table.remove(d.Pets, i)
				local e = table.find(d.Equipped, id)
				if e then
					table.remove(d.Equipped, e)
				end
				n += 1
			end
		end
		if n >= 200 then
			break
		end
	end
	if penRefreshHook then
		penRefreshHook(plr)
	end
	applyStats(plr)
	sync(plr)
	return true, "Deleted " .. n .. " pet" .. (n == 1 and "" or "s")
end

DeletePetFn.OnServerInvoke = function(plr, id)
	local d = Data[plr]
	if not d or type(id) ~= "number" or d.Locked[tostring(id)] then
		return false
	end
	local _, i = findPet(d, id)
	if not i then
		return false
	end
	table.remove(d.Pets, i)
	local e = table.find(d.Equipped, id)
	if e then
		table.remove(d.Equipped, e)
	end
	if penRefreshHook then
		penRefreshHook(plr)
	end
	applyStats(plr)
	sync(plr)
	return true
end

-- =====================================================================
-- Daily reward & codes
-- =====================================================================
DailyFn.OnServerInvoke = function(plr)
	local d = Data[plr]
	if not d then
		return false
	end
	local now = os.time()
	if now - d.LastDaily < Config.DailyCooldown then
		return false, "Come back later for your next reward!"
	end
	if now - d.LastDaily > Config.DailyCooldown * 2.4 then
		d.DailyDay = 0
	end
	d.DailyDay += 1
	d.LastDaily = now
	local reward = Config.DailyRewards[((d.DailyDay - 1) % #Config.DailyRewards) + 1]
	local coins = math.floor(reward.Coins * (1 + d.Wins / 50))
	d.Coins += coins
	sync(plr)
	if reward.Egg then
		task.delay(0.6, function()
			giveEgg(plr, reward.Egg) -- (a real egg for your hotbar, like the reward says)
		end)
	end
	return true, "Day " .. d.DailyDay .. " reward: +$" .. Format(coins) .. (reward.Egg and " and a free egg!" or "!")
end

CodeFn.OnServerInvoke = function(plr, code)
	local d = Data[plr]
	if not d or type(code) ~= "string" then
		return false
	end
	code = string.upper((string.gsub(code, "%s", "")))
	local reward = Config.Codes[code]
	if not reward then
		return false, "That code doesn't exist."
	end
	if d.Codes[code] then
		return false, "You already used this code."
	end
	d.Codes[code] = true
	if reward.Coins then
		d.Coins += reward.Coins
	end
	sync(plr)
	if reward.Egg then
		task.delay(0.4, function()
			giveEgg(plr, reward.Egg) -- (a real egg for your hotbar, like the reward says)
		end)
	end
	local eggDef = reward.Egg and Config.Eggs[reward.Egg]
	return true,
		"Code redeemed!"
			.. (reward.Coins and (" +$" .. Format(reward.Coins)) or "")
			.. (eggDef and (" +1 " .. (eggDef.DisplayName or reward.Egg)) or "")
end

QuestFn.OnServerInvoke = function(plr, which)
	local d = Data[plr]
	if not d then
		return false
	end
	ensureQuests(plr, d)
	local scale = 1 + d.Wins / 50
	if which == "Bonus" then
		if (d.QuestClaims or 0) < 3 then
			return false, "Claim " .. (3 - (d.QuestClaims or 0)) .. " more quest(s) first!"
		end
		d.QuestClaims -= 3
		local coins = math.floor((Config.QuestBonus.Coins or 0) * scale * questMult(d))
		d.Coins += coins
		sync(plr)
		if Config.QuestBonus.Egg then
			task.delay(0.5, function()
				grantEggs(plr, Config.QuestBonus.Egg, 1, "quest")
			end)
		end
		return true, "🎉 3 quests done! +$" .. Format(coins) .. (Config.QuestBonus.Egg and " and a free egg!" or "!")
	end
	local q = d.Quests.List[tonumber(which) or 0]
	if not q then
		return false
	end
	if q.Claimed then
		return false, "Already claimed!"
	end
	if q.Progress < q.Target then
		return false, "This quest isn't finished yet."
	end
	q.Claimed = true
	local reward = (Config.Quests[q.I] or {}).Reward or {}
	local msg = "Quest reward:"
	local tierMult = 1 + 0.5 * (q.Tier or 0)
	-- next tier: this quest is replaced by a new, bigger one; every 3 claims unlock the bonus
	d.QuestTier = (d.QuestTier or 0) + 1
	d.QuestClaims = (d.QuestClaims or 0) + 1
	do
		local avoid = {}
		for _, other in ipairs(d.Quests.List) do
			avoid[other.Kind] = true
		end
		d.Quests.List[tonumber(which)] = newQuest(plr, d, avoid)
	end
	if reward.Coins then
		local coins = math.floor(reward.Coins * scale * tierMult)
		d.Coins += coins
		msg ..= " +$" .. Format(coins)
	end
	if reward.Potion and Config.Potions[reward.Potion] then
		local pt = Config.Potions[reward.Potion]
		d.PotionInv = d.PotionInv or {}
		d.PotionInv[reward.Potion] = math.min(Config.MaxPotionsHeld, (d.PotionInv[reward.Potion] or 0) + 1) -- (a bottle for your hotbar)
		msg ..= " " .. pt.Icon .. " " .. pt.Name .. "!"
	end
	sync(plr)
	if reward.Egg then
		msg ..= " a free " .. Config.Eggs[reward.Egg].DisplayName .. "!"
		task.delay(0.4, function()
			giveEgg(plr, reward.Egg) -- (a real egg for your hotbar, like the reward says)
		end)
	end
	return true, msg
end

SyncEvent.OnServerEvent:Connect(function(plr)
	sync(plr)
end)

-- =====================================================================
-- Global leaderboard board in the lobby
-- =====================================================================
local nameCache = {}
local function getName(userId)
	if nameCache[userId] then
		return nameCache[userId]
	end
	local ok, name = pcall(Players.GetNameFromUserIdAsync, Players, userId)
	nameCache[userId] = ok and name or ("Player " .. userId)
	return nameCache[userId]
end

pcall(function()
	streakStore = DataStoreService:GetOrderedDataStore("SurviveForEggs_BestStreak_" .. Config.BoardVersion)
	cashStore = DataStoreService:GetOrderedDataStore("SurviveForEggs_Cash_" .. Config.BoardVersion)
end)
local hallBoards = { Streak = {}, Cash = {} }
local function buildBoard(part, kind)
	local sg = Instance.new("SurfaceGui")
	sg.Face = Enum.NormalId.Front
	sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	sg.PixelsPerStud = 36
	sg.LightInfluence = 0
	sg.Parent = part
	local bg = Instance.new("Frame")
	bg.Size = UDim2.fromScale(1, 1)
	bg.BackgroundColor3 = Color3.fromRGB(25, 28, 45)
	bg.BorderSizePixel = 0
	bg.Parent = sg
	local grad = Instance.new("UIGradient")
	grad.Color = kind == "Streak" and ColorSequence.new(Color3.fromRGB(150, 70, 40), Color3.fromRGB(30, 22, 40))
		or ColorSequence.new(Color3.fromRGB(40, 120, 70), Color3.fromRGB(20, 30, 40))
	grad.Rotation = 90
	grad.Parent = bg
	local title = Instance.new("TextLabel")
	title.BackgroundTransparency = 1
	title.Position = UDim2.fromScale(0.04, 0.02)
	title.Size = UDim2.fromScale(0.92, 0.1)
	title.Font = Enum.Font.FredokaOne
	title.TextScaled = true
	title.Text = kind == "Streak" and "🔥 BEST STREAKS" or "💵 RICHEST"
	title.TextColor3 = kind == "Streak" and Color3.fromRGB(255, 190, 90) or Color3.fromRGB(130, 255, 150)
	title.Parent = bg
	local ts = Instance.new("UIStroke")
	ts.Thickness = 4
	ts.Parent = title
	local rows = {}
	for i = 1, 10 do
		local row = Instance.new("Frame")
		row.BackgroundColor3 = Color3.new(1, 1, 1)
		row.BackgroundTransparency = i <= 3 and 0.78 or (i % 2 == 0 and 0.94 or 0.88)
		row.Position = UDim2.fromScale(0.04, 0.14 + (i - 1) * 0.083)
		row.Size = UDim2.fromScale(0.92, 0.074)
		row.Parent = bg
		local rc = Instance.new("UICorner")
		rc.CornerRadius = UDim.new(0.3, 0)
		rc.Parent = row
		local medal = i == 1 and "🥇" or i == 2 and "🥈" or i == 3 and "🥉" or ("#" .. i)
		local rank = Instance.new("TextLabel")
		rank.BackgroundTransparency = 1
		rank.Size = UDim2.fromScale(0.16, 0.9)
		rank.Position = UDim2.fromScale(0.01, 0.05)
		rank.Font = Enum.Font.FredokaOne
		rank.TextScaled = true
		rank.Text = medal
		rank.TextColor3 = Color3.new(1, 1, 1)
		rank.Parent = row
		local nameL = Instance.new("TextLabel")
		nameL.BackgroundTransparency = 1
		nameL.Size = UDim2.fromScale(0.5, 0.8)
		nameL.Position = UDim2.fromScale(0.18, 0.1)
		nameL.Font = Enum.Font.GothamBold
		nameL.TextScaled = true
		nameL.TextXAlignment = Enum.TextXAlignment.Left
		nameL.TextColor3 = i == 1 and Color3.fromRGB(255, 215, 80)
			or i == 2 and Color3.fromRGB(225, 230, 240)
			or i == 3 and Color3.fromRGB(235, 160, 100)
			or Color3.new(1, 1, 1)
		nameL.Text = i == 1 and "Loading..." or ""
		nameL.Parent = row
		local val = Instance.new("TextLabel")
		val.BackgroundTransparency = 1
		val.Size = UDim2.fromScale(0.3, 0.8)
		val.Position = UDim2.fromScale(0.68, 0.1)
		val.Font = Enum.Font.FredokaOne
		val.TextScaled = true
		val.TextXAlignment = Enum.TextXAlignment.Right
		val.TextColor3 = kind == "Streak" and Color3.fromRGB(255, 170, 80) or Color3.fromRGB(130, 255, 150)
		val.Text = ""
		val.Parent = row
		for _, l in ipairs({ rank, nameL, val }) do
			local st = Instance.new("UIStroke")
			st.Thickness = 2
			st.Parent = l
		end
		rows[i] = { Name = nameL, Value = val, Frame = row }
	end
	table.insert(hallBoards[kind], rows)
end
-- (v17: the leaderboards live in the Leaderboards module)
-- =====================================================================
-- Hub pens (module): one pen per player, fences grow with the pen level
-- =====================================================================
local OpenWindowEvent = remote("RemoteEvent", "OpenWindow")
local Ctx = {
	Data = Data,
	Passes = Passes,
	Remotes = Remotes,
	GameState = GameState,
	notify = notify,
	sync = function(plr)
		sync(plr)
	end,
	hasPass = hasPass,
	speedMult = speedMult,
	potionOn = potionOn,
	boostMult = boostMult,
	questProgress = questProgress,
	Format = Format,
	FxEvent = FxEvent,
	OpenWindowEvent = OpenWindowEvent,
	updateTag = function(plr)
		pcall(updateTag, plr)
	end,
	remote = remote,
	HUB_SPAWN = HUB_SPAWN,
}
local PensApi = require(script:WaitForChild("Pens"))(Ctx)
Ctx.PensApi = PensApi
potionIncomeOf = PensApi.incomeOf
local Pens, PenOf = PensApi.Pens, PensApi.PenOf
local refreshPen, inOwnPen = PensApi.refreshPen, PensApi.inOwnPen
local assignPen, releasePen = PensApi.assignPen, PensApi.releasePen
local lobbySpawn = PensApi.spawnCFrame
penRefreshHook = refreshPen
Ctx.refreshPen = refreshPen
Ctx.inOwnPen = inOwnPen
Ctx.PenOf = PenOf

-- eggs you carry: saved in d.EggInv (the hotbar comes in the eggs module)
giveEgg = function(plr, eggKey)
	local d = Data[plr]
	if not d or not Config.Eggs[eggKey] then
		return
	end
	d.EggInv[eggKey] = (d.EggInv[eggKey] or 0) + 1
	sync(plr)
	notify(
		plr,
		"🥚 You got a " .. Config.Eggs[eggKey].DisplayName .. "! Place it in your pen to hatch it!",
		"legendary"
	)
end
Ctx.giveEgg = giveEgg
Ctx.grantEggs = grantEggs
-- Studio only: ServerStorage.SH_TestGrant:Invoke(player, eggKey, n) = hatch n eggs right now (the real
-- grantEggs, potions and all); returns the pet names + their {KG, Gender, Mut}
if game:GetService("RunService"):IsStudio() then
	local hook = Instance.new("BindableFunction")
	hook.Name = "SH_TestGrant"
	hook.OnInvoke = function(plr, eggKey, n)
		local names, infos = grantEggs(plr, eggKey, n or 1, "test", "Small", 1)
		return names, infos
	end
	hook.Parent = game:GetService("ServerStorage")
end
Ctx.maxPets = maxPets
Ctx.applyStats = function(plr)
	applyStats(plr, false)
end
Ctx.carrySlow = carrySlow

-- stages: nests with eggs, and each stage's disasters
local NestsApi = require(script:WaitForChild("Nests"))(Ctx)
local HazardsApi = require(script:WaitForChild("Hazards"))(Ctx)
Ctx.Nests = NestsApi
Ctx.Hazards = HazardsApi
Ctx.Guardians = require(script:WaitForChild("Guardians"))(Ctx)
Ctx.Forecast = require(script:WaitForChild("Forecast"))(Ctx)
Ctx.Raids = require(script:WaitForChild("Raids"))(Ctx)
Ctx.AntiCheat = require(script:WaitForChild("AntiCheat"))(Ctx) -- (movement cheats: speed / teleport / noclip / fly)
-- Studio only: lets a test script reach the game (e.g. trigger a steal); never set in a live server
if game:GetService("RunService"):IsStudio() then
	local hook = Instance.new("BindableFunction")
	hook.Name = "SH_TestSteal" -- ServerStorage.SH_TestSteal:Invoke(player, stageKey) = take an egg there
	hook.OnInvoke = function(plr, stageKey)
		-- (the nest nearest the player, like pressing E there)
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		local best, bd = nil, math.huge
		for _, n in ipairs(Ctx.Nests.Nests) do
			if n.Stage.Key == stageKey and not n.Taken and n.EggKey then
				local d = root and (n.Center - root.Position).Magnitude or 0
				if d < bd then
					best, bd = n, d
				end
			end
		end
		if best then
			Ctx.onTake(plr, best)
			return true
		end
		return false
	end
	hook.Parent = game:GetService("ServerStorage")
	-- ServerStorage.SH_TestHatch:Invoke(player, eggKey, sizeKey, n) = rarity + mutation counts for n rolls
	-- (nothing is given: it only rolls, to test egg luck)
	local hatch = Instance.new("BindableFunction")
	hatch.Name = "SH_TestHatch"
	hatch.OnInvoke = function(plr, eggKey, sizeKey, n)
		local egg = Config.Eggs[eggKey]
		local counts, muts = {}, 0
		for _ = 1, n do
			local def = rollPet(plr, egg, sizeKey)
			counts[def.Rarity] = (counts[def.Rarity] or 0) + 1
			if rollMutation(plr, sizeKey) then
				muts += 1
			end
		end
		counts.Mutated = muts
		return counts
	end
	hatch.Parent = game:GetService("ServerStorage")
end
Ctx.addXP = function(plr, amount)
	if addXP then
		addXP(plr, amount)
	end
end
local CarryApi = require(script:WaitForChild("Carry"))(Ctx)
Ctx.Carry = CarryApi
Ctx.Bat = require(script:WaitForChild("Bat"))(Ctx) -- (hit an egg carrier out in the stages: steal their egg)
Ctx.spawnCFrame = lobbySpawn
local DayNightApi = require(script:WaitForChild("DayNight"))(Ctx)
local PenEggsApi = require(script:WaitForChild("PenEggs"))(Ctx)
Ctx.PenEggs = PenEggsApi
Ctx.Pens = Pens
Ctx.effSpeed = effSpeed
local TreadApi = require(script:WaitForChild("Treadmill"))(Ctx)
Ctx.Treadmill = TreadApi
local StealApi = require(script:WaitForChild("Steal"))(Ctx)
require(script:WaitForChild("Leaderboards"))(Ctx)
-- a bigger pen moves its centre: redraw the eggs on the floor too
do
	local baseRefresh = refreshPen
	refreshPen = function(plr)
		local pen = PenOf[plr]
		local before = pen and pen.Depth
		baseRefresh(plr)
		if PenOf[plr] and PenOf[plr].Depth ~= before then
			PenEggsApi.refresh(plr)
		end
	end
	penRefreshHook = refreshPen
	Ctx.refreshPen = refreshPen
end

-- ---------------- RANKS (XP over your name) ----------------
addXP = function(plr, amount)
	local d = Data[plr]
	if not d or amount <= 0 then
		return
	end
	local before = Config.RankFor(d.XP)
	d.XP = (d.XP or 0) + math.floor(amount)
	local after, rank = Config.RankFor(d.XP)
	if after > before then
		-- every rank passed pays out (a big XP grant can jump more than one)
		local reward, gems = 0, 0
		for r = before + 1, after do
			reward += Config.RankReward(r)
			gems += Config.RankDiamonds(r)
		end
		d.Coins += reward
		d.Diamonds = (d.Diamonds or 0) + gems
		plr:SetAttribute("Diamonds", d.Diamonds)
		-- (owner: no RANK UP pop-ups or sound - the rank reward is just added quietly)
	end
	updateTag(plr)
end

-- ---------------- TRAILS ----------------
local trailById = {}
for _, t in ipairs(Config.Trails) do
	trailById[t.Key] = t
end
local function trailUnlocked(d, t)
	if t.Rebirth then -- (rebirth trails: only by rebirthing, never for sale)
		return (d.Rebirths or 0) >= t.Rebirth
	end
	-- old streak trails stay unlocked for players who earned them; everyone can buy them with cash
	if t.Streak and (d.BestStreak or 0) >= t.Streak then
		return true
	end
	return d.Trails[t.Key] == true
end
local function applyTrail(plr)
	local char = plr.Character
	local root = char and char:FindFirstChild("HumanoidRootPart")
	local d = Data[plr]
	if not root or not d then
		return
	end
	for _, n in ipairs({ "SFETrail", "SFETrailA0", "SFETrailA1" }) do
		local old = root:FindFirstChild(n)
		if old then
			old:Destroy()
		end
	end
	local t = trailById[d.Trail or ""]
	if not t or not trailUnlocked(d, t) then
		return
	end
	local a0, a1 = Instance.new("Attachment"), Instance.new("Attachment")
	a0.Name, a1.Name = "SFETrailA0", "SFETrailA1"
	a0.Position, a1.Position = Vector3.new(0, 0.9, 0.4), Vector3.new(0, -1.6, 0.4)
	a0.Parent, a1.Parent = root, root
	local tr = Instance.new("Trail")
	tr.Name = "SFETrail"
	tr.Attachment0, tr.Attachment1 = a0, a1
	tr.Lifetime = 0.5
	tr.LightEmission = 0.8
	tr.FaceCamera = true
	tr.Transparency = NumberSequence.new(0.1, 1)
	if t.Rainbow then
		tr.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 70, 70)),
			ColorSequenceKeypoint.new(0.25, Color3.fromRGB(255, 220, 60)),
			ColorSequenceKeypoint.new(0.5, Color3.fromRGB(80, 230, 110)),
			ColorSequenceKeypoint.new(0.75, Color3.fromRGB(80, 150, 255)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(200, 90, 255)),
		})
	else
		tr.Color = ColorSequence.new(t.C1, t.C2)
	end
	tr.Parent = root
end
applyTrailHook = applyTrail
local TrailFn = remote("RemoteFunction", "Trail")
TrailFn.OnServerInvoke = function(plr, key, buy)
	local d = Data[plr]
	if not d then
		return false
	end
	if key == "" then
		d.Trail = ""
		applyTrail(plr)
		sync(plr)
		return true, "Trail off"
	end
	local t = trailById[key]
	if not t then
		return false, "Unknown trail"
	end
	if not trailUnlocked(d, t) then
		if t.Rebirth then
			return false,
				"♻️ Rebirth " .. t.Rebirth .. " time" .. (t.Rebirth == 1 and "" or "s") .. " to unlock it!"
		end
		if not buy then
			return false, "Buy it first!"
		end
		local cost = t.Cost or 0
		if (d.Coins or 0) < cost then
			return false, "You need $" .. Format(cost) .. "!"
		end
		d.Coins -= cost
		d.Trails[t.Key] = true
	end
	d.Trail = t.Key
	applyTrail(plr)
	sync(plr)
	return true, "✨ " .. t.Name .. " trail equipped!"
end

-- ---------------- ITEM SHOP (weapons) ----------------
-- WeaponFn(key): buy it (cash) if you don't own it yet, then equip it. Raid damage + shield only.
local WeaponFn = remote("RemoteFunction", "Weapon")
WeaponFn.OnServerInvoke = function(plr, key)
	local d = Data[plr]
	local w = type(key) == "string" and Config.WeaponByKey[key]
	if not d or not w then
		return false, "Unknown item"
	end
	d.Weapons = type(d.Weapons) == "table" and d.Weapons or { Bat = true }
	local bought = false
	if not d.Weapons[w.Key] and (w.Cost or 0) > 0 then
		if (d.Coins or 0) < w.Cost then
			return false, "You need $" .. Format(w.Cost) .. "!"
		end
		d.Coins -= w.Cost
		bought = true
	end
	d.Weapons[w.Key] = true
	d.Weapon = w.Key
	sync(plr)
	if Ctx.Bat and Ctx.Bat.refresh then
		pcall(Ctx.Bat.refresh, plr)
	end
	return true, (bought and "🛒 Bought the " or "⚔️ Equipped the ") .. w.Name .. "!", bought
end

-- ---------------- REBIRTH ----------------
-- reach the Shadow stage's speed, then start over stronger: pets, eggs, trails, passes, diamonds and the
-- index stay; cash, speed, treadmill + pen levels reset; +50% cash and +25% treadmill speed per rebirth
local RebirthFn = remote("RemoteFunction", "Rebirth")
RebirthFn.OnServerInvoke = function(plr)
	local d = Data[plr]
	if not d then
		return false
	end
	local need = Config.RebirthNeed(d.Rebirths)
	if (d.Speed or 0) < need then
		return false, "You need " .. Format(need) .. " Speed to rebirth!"
	end
	if Ctx.Carry and Ctx.Carry.isCarrying and Ctx.Carry.isCarrying(plr) then
		return false, "Bring your egg home first!"
	end
	d.Rebirths = (d.Rebirths or 0) + 1
	d.Coins = 0
	d.Speed = 0
	d.TreadLevel = 1
	d.PenLevel = 1
	d.PenBank = 0
	sync(plr)
	pcall(refreshPen, plr)
	if Ctx.Treadmill and Ctx.Treadmill.refreshFor then
		pcall(Ctx.Treadmill.refreshFor, plr)
	end
	pcall(applyStats, plr, false)
	pcall(updateTag, plr)
	if plr.Character then
		plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
		plr.Character:PivotTo(lobbySpawn(plr)) -- (back home for the new run)
	end
	local r = d.Rebirths
	local unlocked
	for _, rw in ipairs(Config.Rebirth.Rewards) do
		if rw.At == r then
			unlocked = rw.Text
		end
	end
	notify(
		plr,
		"♻️ REBIRTH "
			.. r
			.. "! Now +"
			.. math.floor((Config.RebirthCashMult(r) - 1) * 100)
			.. "% cash and +"
			.. math.floor((Config.RebirthSpeedMult(r) - 1) * 100)
			.. "% speed forever!"
			.. (unlocked and ("  Unlocked: " .. unlocked .. "!") or ""),
		"legendary"
	)
	for _, other in ipairs(Players:GetPlayers()) do
		if other ~= plr then
			notify(other, "♻️ " .. plr.DisplayName .. " just rebirthed! (x" .. r .. ")", "good")
		end
	end
	FxEvent:FireClient(plr, "Sound", "RevealRare")
	return true
end

-- ---------------- POTIONS ----------------
-- (the shop's server-wide stock, potion bottles in your hotbar and drinking them: GameServer > Potions)
Ctx.effSpeed = effSpeed
Ctx.potionIncomeOf = function(plr)
	return potionIncomeOf(plr)
end
local PotionsApi = require(script:WaitForChild("Potions"))(Ctx)
Ctx.Potions = PotionsApi
-- potions turning on/off (bought, stacked, quest rewards, still running when you rejoin):
-- refresh the player's stats the moment any potion's state changes
do
	local potionWas = {}
	Players.PlayerRemoving:Connect(function(plr)
		potionWas[plr] = nil
	end)
	task.spawn(function()
		while true do
			task.wait(2)
			for _, plr in ipairs(Players:GetPlayers()) do
				local d = Data[plr]
				if d and type(d.Potions) == "table" then
					local state = ""
					for key in pairs(Config.Potions) do
						state ..= potionOn(d, key) and "1" or "0"
					end
					plr:SetAttribute("SpeedPotion", potionOn(d, "Speed") or nil) -- (everyone sees the speed trail)
					if potionWas[plr] ~= nil and potionWas[plr] ~= state then
						refreshPen(plr)
						applyStats(plr, false)
						sync(plr)
					end
					potionWas[plr] = state
				end
			end
		end
	end)
end

-- ---------------- FUSE MACHINE ----------------
local FuseFn = remote("RemoteFunction", "Fuse")
-- (old handler: Windows.luau replaces it with the Fusion Lab's 3-picked-pets version)
FuseFn.OnServerInvoke = function(plr, name, mut)
	local d = Data[plr]
	if not d or type(name) ~= "string" then
		return false
	end
	mut = (type(mut) == "string" and mut) or ""
	local nextMut = Config.FuseResult(mut)
	if not nextMut then
		return false, "This pet can't be fused any higher!"
	end
	local same = {}
	for _, pet in ipairs(d.Pets) do
		if pet.Name == name and (pet.Mut or "") == mut then
			table.insert(same, pet)
		end
	end
	if #same < 3 then
		return false, "You need 3 of the same pet to fuse!"
	end
	table.sort(same, function(a, b)
		return (a.Level or 1) > (b.Level or 1)
	end)
	local keep = same[1]
	for i = 2, 3 do
		local _, idx = findPet(d, same[i].Id)
		if idx then
			table.remove(d.Pets, idx)
		end
	end
	keep.Mut = nextMut
	questProgress(plr, "Fuse", 1)
	addXP(plr, Config.RankXP.Fuse)
	sync(plr)
	refreshPen(plr)
	local mi = Config.MutInfo(nextMut)
	notify(
		plr,
		"⚗️ FUSED! You made a "
			.. mi.Icon
			.. " "
			.. string.upper(mi.Name)
			.. " "
			.. name
			.. " (x"
			.. mi.Mult
			.. " cash)!",
		"legendary"
	)
	return true
end
for _, pen in ipairs(Pens) do
	local fm = pen.Model:FindFirstChild("FuseMachine")
	if fm then
		local pp = Instance.new("ProximityPrompt")
		pp.ActionText = "Fuse Pets"
		pp.ObjectText = "Fuse Machine"
		pp.HoldDuration = 0.2
		pp.MaxActivationDistance = 12
		pp.RequiresLineOfSight = false
		pp.Parent = fm
		pp.Triggered:Connect(function(plr)
			if pen.Owner ~= plr then
				notify(plr, "Use the Fuse Machine in your own pen!", "hint")
				return
			end
			OpenWindowEvent:FireClient(plr, "Fuse")
		end)
	end
end

-- ---------------- HUB SHOPS: stand in the glowing ring (or press E at the counter) ----------------
do
	local shops = lobby:WaitForChild("Shops")
	local function shopPrompt(part, action, object, window)
		if not part then
			return
		end
		local pp = Instance.new("ProximityPrompt")
		pp.ActionText = action
		pp.ObjectText = object
		pp.HoldDuration = 0
		pp.MaxActivationDistance = 14
		pp.RequiresLineOfSight = false
		pp.Parent = part
		pp.Triggered:Connect(function(plr)
			OpenWindowEvent:FireClient(plr, window)
		end)
	end
	local sell = shops:WaitForChild("SellStall")
	local trails = shops:WaitForChild("TrailsShop")
	local potion = shops:WaitForChild("PotionShop")
	local fuse = shops:WaitForChild("FuseMachine")
	shopPrompt(sell:FindFirstChild("SellCounter"), "Sell", "Sell Shop", "Sell")
	shopPrompt(trails:FindFirstChild("TrailCounter"), "Shop Trails", "Trails Shop", "Trail Boutique")
	shopPrompt(potion:FindFirstChild("PotionCounter"), "Shop Potions", "Potion Shop", "Potion Shop")
	-- (the Fuse Machine's collider is a big 14x8x9 box: a prompt on it only showed when you stood almost
	-- touching its front. Its prompt sits on a point at the machine's base instead, like the counters')
	do
		local col = fuse:FindFirstChild("Collider")
		if col then
			local at = Instance.new("Attachment")
			at.Name = "PromptPoint"
			at.Parent = col
			-- (in FRONT of the machine you see, on the plaza side: from there the prompt on its centre never showed)
			local vis = lobby:FindFirstChild("ShopModels") and lobby.ShopModels:FindFirstChild("FuseMachine")
			local front = col.Position + Vector3.new(0, 0, col.Size.Z / 2)
			if vis then
				local bcf, bsize = vis:GetBoundingBox()
				front = Vector3.new(bcf.X, 0, bcf.Z + bsize.Z / 2 + 1)
			end
			at.WorldPosition = Vector3.new(front.X, col.Position.Y - col.Size.Y / 2 + 2.5, front.Z)
			shopPrompt(at, "Fuse Pets", "Fuse Machine", "Fuse")
			local pp = at:FindFirstChildOfClass("ProximityPrompt")
			if pp then
				pp.MaxActivationDistance = 16
			end
		end
	end
	-- the ITEM SHOP booth (weapons; between the Fuse Machine and SELL, built in the place)
	local items = shops:FindFirstChild("ItemShop")
	shopPrompt(items and items:FindFirstChild("ItemCounter"), "Shop Items", "Item Shop", "Item Shop")
	local sign = potion:FindFirstChild("PotionSign")
	if sign then
		local sg = Instance.new("SurfaceGui")
		sg.Face = Enum.NormalId.Front
		sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
		sg.PixelsPerStud = 30
		sg.LightInfluence = 0
		sg.Parent = sign
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.Size = UDim2.fromScale(0.94, 0.8)
		l.Position = UDim2.fromScale(0.03, 0.1)
		l.Text = "🧪 POTION SHOP"
		l.TextScaled = true
		l.Font = Enum.Font.FredokaOne
		l.TextColor3 = Color3.fromRGB(255, 215, 90)
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Parent = l
		l.Parent = sg
	end
	-- floating labels over each shop (like the stall signs, but visible from far away)
	local function floatLabel(model, text, color, height)
		local cf, size = model:GetBoundingBox()
		local a = Instance.new("Attachment")
		a.Name = "LabelPoint"
		a.Parent = model.PrimaryPart or model:FindFirstChildWhichIsA("BasePart")
		a.WorldPosition = cf.Position + Vector3.new(0, size.Y / 2 + (height or 3), 0)
		local bb = Instance.new("BillboardGui")
		bb.Name = "ShopLabel"
		bb.Size = UDim2.new(22, 0, 5.5, 0)
		bb.LightInfluence = 0
		bb.MaxDistance = 260
		bb.Adornee = a
		-- reference look: heavy blocky letters, lighter at the top, thick dark outline in the same hue
		local l = Instance.new("TextLabel")
		l.Name = "Title"
		l.BackgroundTransparency = 1
		l.Size = UDim2.fromScale(1, 0.62)
		l.Text = text
		l.TextScaled = true
		l.FontFace = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
		l.TextColor3 = Color3.new(1, 1, 1)
		local grad = Instance.new("UIGradient")
		grad.Color = ColorSequence.new(color:Lerp(Color3.new(1, 1, 1), 0.35), color)
		grad.Rotation = 90
		grad.Parent = l
		local st = Instance.new("UIStroke")
		st.Thickness = 3.5
		st.Color = color:Lerp(Color3.new(0, 0, 0), 0.8)
		st.Parent = l
		l.Parent = bb
		local sub = Instance.new("TextLabel")
		sub.Name = "Sub"
		sub.BackgroundTransparency = 1
		sub.Position = UDim2.fromScale(0, 0.62)
		sub.Size = UDim2.fromScale(1, 0.38)
		sub.Text = ""
		sub.TextScaled = true
		sub.FontFace = l.FontFace
		sub.TextColor3 = Color3.new(1, 1, 1)
		local st2 = Instance.new("UIStroke")
		st2.Thickness = 3
		st2.Color = Color3.fromRGB(20, 20, 26)
		st2.Parent = sub
		sub.Parent = bb
		bb.Parent = a
		return bb
	end
	-- measure the VISIBLE model (Hub.ShopModels, rebuilt by tools/build_shops.luau) so the label clears it
	local visuals = lobby:FindFirstChild("ShopModels")
	local function seen(logic)
		local v = visuals and visuals:FindFirstChild(logic.Name)
		return v and v:FindFirstChildWhichIsA("BasePart") and v or logic
	end
	local fuseLabel = floatLabel(seen(fuse), "Fuse Machine", Color3.fromRGB(30, 150, 255), 2)
	fuseLabel.Sub.Text = "0/3"
	floatLabel(seen(sell), "SELL", Color3.fromRGB(235, 30, 30), 2)
	floatLabel(seen(trails), "TRAILS SHOP", Color3.fromRGB(250, 210, 20), 2)
	if items then
		floatLabel(seen(items), "ITEM SHOP", Color3.fromRGB(255, 130, 40), 2)
	end
	floatLabel(potion, "POTION SHOP", Color3.fromRGB(190, 120, 255), 1)
	-- FREE GIFT chest (Hub.ShopModels.FreeChest, built in the place): prompt + big green "FREE!"
	local chest = visuals and visuals:FindFirstChild("FreeChest")
	if chest then
		shopPrompt(chest:FindFirstChild("ChestBody"), "Open", "Free Gift", "Free Gift")
		floatLabel(chest, "FREE!", Color3.fromRGB(70, 230, 60), 1)
	end
end

-- ---------------- FREE GIFT (like + favorite + join the community) ----------------
-- Roblox can't tell a game whether someone liked or favourited it, so only the community join is checked.
local ClaimGiftFn = remote("RemoteFunction", "ClaimFreeGift")
local claimBusy = {}
ClaimGiftFn.OnServerInvoke = function(plr)
	local d = Data[plr]
	if not d or claimBusy[plr] then
		return false
	end
	if d.FreeGiftClaimed then
		return false, "You already claimed your free gift!"
	end
	local gid = Config.FreeGift.GroupId or 0
	if gid ~= 0 then
		claimBusy[plr] = true
		local ok, inGroup = pcall(function()
			return plr:IsInGroup(gid)
		end)
		claimBusy[plr] = nil
		if not ok then
			return false, "Couldn't check the community - try again in a moment."
		end
		if not inGroup then
			return false, "Join the Brickbound Interactive community first, then press Claim!"
		end
	end
	d.FreeGiftClaimed = true
	d.Speed = (d.Speed or 0) + Config.FreeGift.Speed
	notify(plr, "🎁 +" .. Format(Config.FreeGift.Speed) .. " Speed! Thanks for the support! 💖", "legendary")
	sync(plr)
	applyStats(plr)
	saveData(plr)
	return true
end
Players.PlayerRemoving:Connect(function(plr)
	claimBusy[plr] = nil
end)

-- ---------------- SECRET EGG EVENT ----------------
local secretEgg = nil
local function spawnSecretEgg()
	if secretEgg and secretEgg.Parent then
		return false
	end
	local a = rng:NextNumber(0, math.pi * 2)
	local r = rng:NextNumber(70, 220)
	local pos =
		Vector3.new(math.clamp(math.cos(a) * r, -200, 200), 3.5, math.clamp(math.sin(a) * r * 0.4 + 35, -40, 115))
	local hit = workspace:Raycast(pos + Vector3.new(0, 40, 0), Vector3.new(0, -80, 0))
	if hit then
		pos = hit.Position + Vector3.new(0, 3, 0)
	end
	local m = PetModels.BuildEgg(Config.Eggs.Secret, 1.4)
	m.Name = "SecretEgg"
	m:PivotTo(CFrame.new(pos))
	for _, p in ipairs(m:GetDescendants()) do
		if p:IsA("BasePart") then
			p.Anchored = true
			p.CanCollide = false
		end
	end
	local touch = Instance.new("Part")
	touch.Name = "SecretTouch"
	touch.Size = Vector3.new(6, 7, 6)
	touch.Transparency = 1
	touch.Anchored, touch.CanCollide = true, false
	touch.CFrame = CFrame.new(pos)
	touch.Parent = m
	local light = Instance.new("PointLight")
	light.Color, light.Range, light.Brightness = Color3.fromRGB(0, 255, 140), 24, 3
	light.Parent = touch
	local bb = Instance.new("BillboardGui")
	bb.Size = UDim2.fromOffset(220, 60)
	bb.StudsOffset = Vector3.new(0, 5, 0)
	bb.AlwaysOnTop = true
	bb.LightInfluence = 0
	bb.MaxDistance = 450 -- hub only: arenas are thousands of studs away
	bb.Name = "SecretEggTag"
	bb:SetAttribute("HideInMatch", true)
	m:SetAttribute("HideInMatch", true)
	local l = Instance.new("TextLabel")
	l.Size = UDim2.fromScale(1, 1)
	l.BackgroundTransparency = 1
	l.Font = Enum.Font.FredokaOne
	l.TextScaled = true
	l.Text = "🥚 SECRET EGG!"
	l.TextColor3 = Color3.fromRGB(0, 255, 150)
	local st = Instance.new("UIStroke")
	st.Thickness = 3
	st.Parent = l
	l.Parent = bb
	bb.Parent = touch
	m.Parent = workspace
	secretEgg = m
	local taken = false
	touch.Touched:Connect(function(hit2)
		local plr = Players:GetPlayerFromCharacter(hit2.Parent)
		if taken or not plr or not Data[plr] then
			return
		end
		taken = true
		m:Destroy()
		giveEgg(plr, "Secret")
		local ann = Remotes:FindFirstChild("Announce")
		if ann then
			ann:FireAllClients("🥚 " .. plr.DisplayName .. " found the SECRET EGG!", "Hatch Town")
		end
	end)
	local ann = Remotes:FindFirstChild("Announce")
	if ann then
		ann:FireAllClients("🥚✨ A SECRET EGG appeared somewhere in town! Find it first!", "Hatch Town")
	end
	task.delay(180, function()
		if m.Parent and not taken then
			m:Destroy()
		end
	end)
	return true
end
task.spawn(function()
	while true do
		task.wait(60) -- one roll a minute
		if false and #Players:GetPlayers() > 0 and rng:NextNumber() < (Config.SecretEggChance or 0.005) then
			spawnSecretEgg()
		end
	end
end)

-- ---------------- ADMIN PANEL (owners only) ----------------
do
	local RunService = game:GetService("RunService")
	local AdminFn = remote("RemoteFunction", "AdminCmd")
	local AnnounceEvent = Remotes:FindFirstChild("Announce") or remote("RemoteEvent", "Announce")
	local groupRank = {}
	local function isAdmin(plr)
		if RunService:IsStudio() then
			return true
		end
		if table.find(Config.AdminIds or {}, plr.UserId) then
			return true
		end
		for _, n in ipairs(Config.AdminNames or {}) do
			if string.lower(n) == string.lower(plr.Name) then
				return true
			end
		end
		if game.CreatorType == Enum.CreatorType.User then
			return plr.UserId == game.CreatorId
		end
		if groupRank[plr] == nil then
			local ok, rank = pcall(plr.GetRankInGroup, plr, game.CreatorId)
			groupRank[plr] = ok and rank or 0
		end
		return groupRank[plr] >= 254
	end
	local function mark(plr)
		task.spawn(function()
			plr:SetAttribute("IsAdmin", isAdmin(plr))
		end)
	end
	Players.PlayerAdded:Connect(mark)
	for _, plr in ipairs(Players:GetPlayers()) do
		mark(plr)
	end
	Players.PlayerRemoving:Connect(function(plr)
		groupRank[plr] = nil
	end)

	-- "me", "all", or (part of) a name
	local function targets(admin, who)
		who = string.lower(tostring(who or "me"))
		if who == "" or who == "me" then
			return { admin }
		end
		if who == "all" or who == "everyone" then
			return Players:GetPlayers()
		end
		local list = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			if
				string.find(string.lower(plr.Name), who, 1, true)
				or string.find(string.lower(plr.DisplayName), who, 1, true)
			then
				table.insert(list, plr)
			end
		end
		return list
	end
	local function setGod(plr, on)
		plr:SetAttribute("God", on or nil)
		local char = plr.Character
		if char then
			local ff = char:FindFirstChild("AdminShield")
			if on and not ff then
				ff = Instance.new("ForceField")
				ff.Name = "AdminShield"
				ff.Visible = false
				ff.Parent = char
			elseif not on and ff then
				ff:Destroy()
			end
		end
	end
	Players.PlayerAdded:Connect(function(plr)
		plr.CharacterAdded:Connect(function()
			if plr:GetAttribute("God") then
				task.wait(0.5)
				setGod(plr, true)
			end
		end)
	end)

	local cmds = {}
	-- Disaster Forecast: start one now (a stage key, or the next one up) / end the live one
	function cmds.Forecast(admin, stageKey)
		local key = stageKey ~= nil and stageKey ~= "" and tostring(stageKey) or nil
		if key and not Config.StageIndex[key] then
			return false, "No stage called '" .. key .. "'"
		end
		Ctx.Forecast.startNow(key)
		return true, "Forecast starting" .. (key and (" in " .. key) or "") .. "!"
	end
	-- Guardian Raid: start one now (a stage key, or the next one up) / end the live one
	function cmds.Raid(admin, stageKey)
		local key = stageKey ~= nil and stageKey ~= "" and tostring(stageKey) or nil
		if key and not Config.StageIndex[key] then
			return false, "No stage called '" .. key .. "'"
		end
		Ctx.Raids.startNow(key)
		return true, "Raid starting!"
	end
	function cmds.RaidStop()
		Ctx.Raids.stop()
		return true, "Raid ended"
	end
	function cmds.ForecastStop()
		Ctx.Forecast.stop()
		return true, "Forecast ended"
	end
	-- 🗑️ take the target's newest pet with this name (and mutation, if one is given) away
	function cmds.RemovePet(admin, who, name, mut)
		mut = (type(mut) == "string" and mut ~= "") and Config.MutKey(Config.MutList(mut)) or nil
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				for i = #d.Pets, 1, -1 do
					local p = d.Pets[i]
					if p.Name == name and (not mut or (p.Mut or "") == mut) then
						table.remove(d.Pets, i)
						local e = table.find(d.Equipped, p.Id)
						if e then
							table.remove(d.Equipped, e)
						end
						if d.Locked then
							d.Locked[tostring(p.Id)] = nil
						end
						cleanEquipped(plr)
						refreshPen(plr)
						applyStats(plr, false)
						sync(plr)
						n += 1
						break
					end
				end
			end
		end
		return n > 0,
			n > 0 and ("Removed " .. (mut and (mut .. " ") or "") .. tostring(name)) or ("They don't have " .. tostring(
				name
			))
	end
	function cmds.GivePet(admin, who, name, mut, kg)
		local def = Config.GetPetDef(tostring(name or ""))
		if not def then
			return false, "No pet called '" .. tostring(name) .. "'"
		end
		mut = Config.MutKey(Config.MutList(mut)) -- any mix of Golden / Rainbow / Void
		kg = tonumber(kg)
		if not kg or kg <= 0 then
			kg = rollKG(def.Rarity, "Small")
		end
		kg = math.clamp(math.floor(kg * 10) / 10, 0.1, Config.MaxPetKG() * 27) -- (up to a 3-step fused max pet)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				local pet = {
					Id = d.NextPetId,
					Name = def.Name,
					Level = 1,
					XP = 0,
					Mut = mut,
					KG = kg,
					Gender = rng:NextNumber() < 0.5 and "M" or "F",
				}
				d.NextPetId += 1
				d.Index[def.Name] = true
				table.insert(d.Pets, pet)
				-- straight into the pen (a full pen sends its newest pet back to storage)
				if #d.Equipped >= maxEquip(plr) then
					table.remove(d.Equipped)
				end
				table.insert(d.Equipped, 1, pet.Id)
				sync(plr)
				notify(
					plr,
					"🐾 An admin gave you "
						.. (mut ~= "" and (string.upper(mut) .. " ") or "")
						.. def.Name
						.. " ("
						.. Format(kg)
						.. " kg)!",
					"legendary"
				)
				n += 1
			end
		end
		return true,
			"Gave "
				.. (mut ~= "" and (mut .. " ") or "")
				.. def.Name
				.. " "
				.. Format(kg)
				.. " kg to "
				.. n
				.. " player(s)"
	end
	function cmds.GiveCash(admin, who, amount)
		amount = tonumber(amount) or 0
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Coins = math.max(0, d.Coins + amount)
				sync(plr)
				notify(plr, "💵 An admin gave you $" .. Format(amount) .. "!", "coins")
				n += 1
			end
		end
		return true, "Gave $" .. Format(amount) .. " to " .. n .. " player(s)"
	end
	function cmds.Tutorial(admin, who)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Tutorial = 0
				d.TreadUnlocked = false
				d.TutBank = false -- (so the restarted tutorial's first egg is quick and pays the $100 again)
				sync(plr)
				n += 1
			end
		end
		return true, "Tutorial restarted for " .. n .. " player(s)"
	end
	function cmds.ResetData(admin, who)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				local fresh = defaultData()
				for k in pairs(d) do
					d[k] = nil
				end
				for k, v in pairs(fresh) do
					d[k] = v
				end
				d.DiffUnlocked = d.DiffUnlocked or { Easy = true }
				d.__ResetOK = true -- lets the wipe guard allow this one empty save
				-- everything they had in the world goes too: eggs being carried (back to their nests),
				-- the egg in their hands, the eggs on their pen floor and the pets in their pen
				if Ctx.Carry then
					pcall(Ctx.Carry.returnEggs, plr)
				end
				local held = plr.Character and plr.Character:FindFirstChild("HeldEgg")
				if held then
					held:Destroy()
				end
				sync(plr)
				pcall(refreshPen, plr)
				if Ctx.PenEggs then
					pcall(Ctx.PenEggs.refresh, plr)
				end
				if Ctx.Treadmill and Ctx.Treadmill.refreshFor then
					pcall(Ctx.Treadmill.refreshFor, plr)
				end
				pcall(applyStats, plr, false)
				pcall(updateTag, plr)
				notify(plr, "♻️ Your progress was reset by an admin.", "warn")
				n += 1
			end
		end
		return true, "Reset progress for " .. n .. " player(s)"
	end
	function cmds.GiveDiamonds(admin, who, amount)
		amount = math.floor(tonumber(amount) or 0)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Diamonds = math.max(0, (d.Diamonds or 0) + amount)
				sync(plr)
				notify(plr, "💎 An admin gave you " .. amount .. " diamonds!", "good")
				n += 1
			end
		end
		return true, "Gave " .. amount .. " 💎 to " .. n .. " player(s)"
	end
	function cmds.SetCash(admin, who, amount)
		amount = math.max(0, tonumber(amount) or 0)
		for _, plr in ipairs(targets(admin, who)) do
			if Data[plr] then
				Data[plr].Coins = amount
				sync(plr)
			end
		end
		return true, "Cash set to $" .. Format(amount)
	end
	function cmds.GiveEgg(admin, who, eggKey, count)
		if not Config.Eggs[eggKey] then
			return false, "Unknown egg"
		end
		for _, plr in ipairs(targets(admin, who)) do
			for _ = 1, math.clamp(tonumber(count) or 1, 1, 10) do
				giveEgg(plr, eggKey)
			end
		end
		return true, "Eggs given"
	end
	function cmds.SetPen(admin, who, level)
		level = math.clamp(math.floor(tonumber(level) or 1), 1, #Config.PenLevels)
		for _, plr in ipairs(targets(admin, who)) do
			if Data[plr] then
				Data[plr].PenLevel = level
				refreshPen(plr)
				sync(plr)
			end
		end
		return true, "Pen level set to " .. level
	end
	function cmds.SetStreak(admin, who, value)
		value = math.max(0, math.floor(tonumber(value) or 0))
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Streak = value
				d.BestStreak = math.max(d.BestStreak, value)
				sync(plr)
			end
		end
		return true, "Streak set to " .. value
	end
	function cmds.GivePass(admin, who, key)
		if not Config.GamePasses[key] then
			return false, "Unknown pass"
		end
		local list = targets(admin, who)
		for _, plr in ipairs(list) do
			local d = Data[plr]
			if d then
				d.AdminPasses[key] = not d.AdminPasses[key] or nil
				sync(plr)
				refreshPen(plr)
				notify(
					plr,
					d.AdminPasses[key] and ("🎁 An admin gave you " .. key .. "!") or (key .. " removed"),
					"good"
				)
			end
		end
		return true, key .. " toggled for " .. #list .. " player(s)"
	end
	-- ⏩ every egg on the target's pen floor is ready to open right now
	function cmds.EggsReady(admin, who)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d and Ctx.PenEggs then
				for _, e in ipairs(d.PenEggs or {}) do
					e.Ready = math.min(e.Ready or 0, os.time())
					n += 1
				end
				Ctx.PenEggs.tick(plr)
				sync(plr)
			end
		end
		return true, n .. " egg(s) ready to open!"
	end
	-- ⚡ toggle: eggs the target places are ready the moment they land (not saved: this server only)
	function cmds.InstantEggs(admin, who)
		local on
		for _, plr in ipairs(targets(admin, who)) do
			on = not plr:GetAttribute("InstantEggs")
			plr:SetAttribute("InstantEggs", on or nil)
		end
		return true, "Instant eggs " .. (on and "ON" or "OFF")
	end
	function cmds.GivePotion(admin, who, key)
		local pt = Config.Potions[key]
		if not pt then
			return false, "Unknown potion"
		end
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				Ctx.Potions.give(plr, key, 1) -- (a bottle in their hotbar)
			end
		end
		return true, pt.Name .. " given"
	end
	-- ⚔️ weapons (Item Shop): give one (owned + in hand), or take them all away (back to the Bat)
	function cmds.GiveWeapon(admin, who, key)
		local w = Config.WeaponByKey[tostring(key)]
		if not w then
			return false, "Unknown weapon"
		end
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Weapons = type(d.Weapons) == "table" and d.Weapons or { Bat = true }
				d.Weapons[w.Key] = true
				d.Weapon = w.Key
				sync(plr)
				if Ctx.Bat and Ctx.Bat.refresh then
					pcall(Ctx.Bat.refresh, plr)
				end
			end
		end
		return true, w.Name .. " given"
	end
	function cmds.ResetWeapons(admin, who)
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Weapons = { Bat = true }
				d.Weapon = "Bat"
				sync(plr)
				if Ctx.Bat and Ctx.Bat.refresh then
					pcall(Ctx.Bat.refresh, plr)
				end
			end
		end
		return true, "Weapons reset (Bat only)"
	end
	function cmds.SecretEgg(admin, stageKey, mutKey)
		local key = stageKey ~= nil and stageKey ~= "" and tostring(stageKey) or nil
		local ok = DayNightApi.secretEgg(key, type(mutKey) == "string" and mutKey or nil)
		return ok, ok and "Secret egg spawned!" or "No free nest for it"
	end
	-- a Golden / Rainbow / Void biome egg in this stage (default: the Meadow, Golden)
	function cmds.BiomeEgg(admin, stageKey, mutKey)
		local key = stageKey ~= nil and stageKey ~= "" and tostring(stageKey) or "Meadow"
		local mut = type(mutKey) == "string" and Config.Mutations[mutKey] and mutKey or "Golden"
		local n = DayNightApi.biomeEggs(key, mut)
		return n > 0, n > 0 and (mut .. " egg spawned in " .. key) or "No free nest for it"
	end
	function cmds.GiveXP(admin, who, amount)
		for _, plr in ipairs(targets(admin, who)) do
			addXP(plr, tonumber(amount) or 0)
		end
		return true, "XP given"
	end
	function cmds.Players()
		local list = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			table.insert(list, plr.Name)
		end
		return true, list
	end
	function cmds.ForceNight()
		DayNightApi.forceNight()
		return true, "Night is falling - all eggs reset in 10 seconds!"
	end
	function cmds.Announce(admin, text)
		text = string.sub(tostring(text or ""), 1, 120)
		if text == "" then
			return false, "Type a message"
		end
		local ok, filtered = pcall(function()
			return game:GetService("TextService")
				:FilterStringAsync(text, admin.UserId)
				:GetNonChatStringForBroadcastAsync()
		end)
		AnnounceEvent:FireAllClients(ok and filtered or text, admin.DisplayName, true) -- true = admin: blue tick
		return true, "Announced!"
	end
	function cmds.CashEvent(admin, mult, minutes)
		mult = math.clamp(tonumber(mult) or 2, 1, 10)
		minutes = math.clamp(tonumber(minutes) or 10, 0, 120)
		ServerBoost.Mult, ServerBoost.Until = mult, os.time() + minutes * 60
		GameState:SetAttribute("CashEvent", minutes > 0 and mult or 0)
		GameState:SetAttribute("CashEventEnd", ServerBoost.Until)
		for _, plr in ipairs(Players:GetPlayers()) do
			if Data[plr] then
				refreshPen(plr)
			end
		end
		if minutes > 0 then
			AnnounceEvent:FireAllClients(
				"🎉 " .. mult .. "x CASH EVENT for " .. minutes .. " minutes!",
				admin.DisplayName
			)
		end
		task.delay(minutes * 60 + 1, function()
			if os.time() >= ServerBoost.Until then
				GameState:SetAttribute("CashEvent", 0)
				for _, plr in ipairs(Players:GetPlayers()) do
					if Data[plr] then
						refreshPen(plr)
					end
				end
			end
		end)
		return true, minutes > 0 and (mult .. "x cash for " .. minutes .. " min") or "Cash event stopped"
	end
	function cmds.God(admin, who)
		local list = targets(admin, who)
		local on = not (list[1] and list[1]:GetAttribute("God"))
		for _, plr in ipairs(list) do
			setGod(plr, on)
		end
		return true, "God mode " .. (on and "ON" or "OFF")
	end
	function cmds.Goto(admin, who)
		local t = targets(admin, who)[1]
		local a, b = admin.Character, t and t.Character
		if not a or not b or t == admin then
			return false, "Player not found"
		end
		a:PivotTo(b:GetPivot() * CFrame.new(0, 0, 4))
		return true, "Teleported to " .. t.DisplayName
	end
	function cmds.Bring(admin, who)
		local a = admin.Character
		if not a then
			return false
		end
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			if plr ~= admin and plr.Character then
				plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
				plr.Character:PivotTo(a:GetPivot() * CFrame.new(0, 0, -4))
				n += 1
			end
		end
		return true, "Brought " .. n .. " player(s)"
	end
	function cmds.Kick(admin, who, reason)
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			if plr ~= admin then
				plr:Kick(tostring(reason or "Kicked by an admin"))
				n += 1
			end
		end
		return true, "Kicked " .. n .. " player(s)"
	end
	function cmds.Heal(admin, who)
		for _, plr in ipairs(targets(admin, who)) do
			local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
			if hum then
				hum.Health = hum.MaxHealth
			end
		end
		return true, "Healed"
	end
	function cmds.Speed(admin, who, value)
		for _, plr in ipairs(targets(admin, who)) do
			local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
			if hum then
				hum.WalkSpeed = math.clamp(tonumber(value) or 16, 0, 200)
			end
		end
		return true, "Speed set (resets when you respawn)"
	end
	function cmds.GiveSpeed(admin, who, amount)
		amount = tonumber(amount) or 0
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			local d = Data[plr]
			if d then
				d.Speed = math.max(0, (d.Speed or 0) + amount)
				sync(plr)
				applyStats(plr)
				notify(plr, "👟 An admin gave you " .. Format(amount) .. " speed!", "good")
				n += 1
			end
		end
		return true, "Gave " .. Format(amount) .. " speed to " .. n .. " player(s)"
	end
	function cmds.ToPen(admin, who)
		for _, plr in ipairs(targets(admin, who)) do
			if plr.Character then
				plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
				plr.Character:PivotTo(lobbySpawn(plr))
			end
		end
		return true, "Sent to pens"
	end

	AdminFn.OnServerInvoke = function(plr, cmd, ...)
		if not isAdmin(plr) then
			return false, "Not allowed"
		end
		local fn = type(cmd) == "string" and cmds[cmd]
		if not fn then
			return false, "Unknown command"
		end
		local ok, a, b = pcall(fn, plr, ...)
		if not ok then
			warn("[Admin] " .. tostring(a))
			return false, "Error: " .. tostring(a)
		end
		return a, b
	end
end

-- ---------------- 🏠 Back to Hub button ----------------
do
	local BackFn = remote("RemoteFunction", "BackToHub")
	local last = {}
	BackFn.OnServerInvoke = function(plr)
		if (plr:GetAttribute("CarryCount") or 0) > 0 then
			return false, "Run the egg back yourself - no teleporting with an egg! 🏃"
		end
		if last[plr] and os.clock() - last[plr] < 3 then
			return false
		end
		last[plr] = os.clock()
		if plr.Character then
			plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
			plr.Character:PivotTo(lobbySpawn(plr))
		end
		return true
	end
	Players.PlayerRemoving:Connect(function(plr)
		last[plr] = nil
	end)
end

-- ---------------- sell shop, locks, index rewards, fuse v2, featured egg ----------------
local WindowsApi = require(script:WaitForChild("Windows"))(Ctx)

-- ---------------- fall off the world? pop back to the hub ----------------
task.spawn(function()
	while true do
		task.wait(0.5)
		for _, plr in ipairs(Players:GetPlayers()) do
			local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
			if root and root.Position.Y < -60 then
				plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
				plr.Character:PivotTo(lobbySpawn(plr))
				notify(plr, "Whoa! Back to the hub! 🪂", "hint")
			end
		end
	end
end)

-- =====================================================================
-- Robux
-- =====================================================================
MarketplaceService.PromptGamePassPurchaseFinished:Connect(function(plr, passId, purchased)
	if not purchased or not Passes[plr] then
		return
	end
	for key, id in pairs(Config.GamePasses) do
		if id == passId then
			Passes[plr][key] = true
			notify(plr, "Thanks for your purchase! Perk activated. ⭐", "good")
			-- (speed / carry / income perks work straight away, not after a respawn)
			refreshPen(plr)
			applyStats(plr, false)
			sync(plr)
		end
	end
end)

local ProductById, ProductBase = {}, {}
for key, id in pairs(Config.Products) do
	if id ~= 0 then
		ProductById[id] = key
	end
end
for _, info in ipairs(Config.ProductInfo) do
	ProductBase[info.Key] = info.Base
end

-- a purchase only counts as done once it's SAVED: if the save fails, Roblox asks again later
-- (the PurchaseLog stops it being given twice; Studio sandbox tests never save, so they just pass)
local function receiptSaved(plr)
	if sandboxed() or saveData(plr) then
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
	return Enum.ProductPurchaseDecision.NotProcessedYet
end
local function processReceipt(info)
	local plr = Players:GetPlayerByUserId(info.PlayerId)
	local d = plr and Data[plr]
	if not plr or not d then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	if table.find(d.PurchaseLog, info.PurchaseId) then
		return receiptSaved(plr) -- already given: just make sure it's saved
	end
	-- the weekly featured egg bundles + gifts
	local isFeatured, giftTarget = WindowsApi.receipt(plr, info.ProductId)
	if isFeatured then
		if giftTarget and giftTarget ~= plr then
			task.spawn(saveData, giftTarget) -- the gift is in their save straight away
		end
		table.insert(d.PurchaseLog, info.PurchaseId)
		while #d.PurchaseLog > 100 do
			table.remove(d.PurchaseLog, 1)
		end
		sync(plr)
		return receiptSaved(plr)
	end
	local key = ProductById[info.ProductId]
	if not key then
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	if string.sub(key, 1, 6) == "SpeedX" then
		-- a speed boost: you keep the best one you've bought (x2 -> x4 -> x8 ...)
		for i, b in ipairs(Config.SpeedBoosts) do
			if b.Key == key then
				d.SpeedTier = math.max(math.floor(tonumber(d.SpeedTier) or 0), i)
				notify(
					plr,
					"⚡ x" .. b.Mult .. " Speed! Every treadmill step counts x" .. b.Mult .. ". Thank you! 💖",
					"legendary"
				)
			end
		end
		if TreadApi and TreadApi.refreshFor then
			TreadApi.refreshFor(plr)
		end
	elseif key == "QuickHatch" then
		if Ctx.PenEggs and Ctx.PenEggs.quickHatch then
			Ctx.PenEggs.quickHatch(plr) -- (the egg you picked hatches now, or your next one will)
		end
	elseif string.sub(key, 1, 9) == "SpeedPack" then
		local amount = Config.SpeedPackAmount(key, d.Speed or 0) -- (grows with your Speed)
		d.Speed = (d.Speed or 0) + amount
		plr:SetAttribute("Speed", effSpeed(plr))
		applyStats(plr)
		notify(plr, "👟 +" .. Format(amount) .. " Speed! Thank you! 💖", "legendary")
	else
		local amount = ProductBase[key] and Config.CashPackAmount(key, potionIncomeOf(plr)) or 0 -- (grows with you)
		d.Coins += amount
		notify(plr, "+$" .. Format(amount) .. "! Thank you! 💖", "coins")
	end
	table.insert(d.PurchaseLog, info.PurchaseId)
	while #d.PurchaseLog > 100 do
		table.remove(d.PurchaseLog, 1)
	end
	sync(plr)
	return receiptSaved(plr)
end
MarketplaceService.ProcessReceipt = processReceipt
-- Studio only: ServerStorage.SH_TestReceipt:Invoke(player, productId) = run a fake purchase through the
-- real receipt code (proves each product gives what it says). Never created in live servers.
if game:GetService("RunService"):IsStudio() then
	local hook = Instance.new("BindableFunction")
	hook.Name = "SH_TestReceipt"
	hook.OnInvoke = function(plr, productId)
		if type(productId) == "string" then -- (a product key with no id yet, e.g. "QuickHatch")
			ProductById[-1] = productId
			productId = -1
		end
		return processReceipt({
			PlayerId = plr.UserId,
			ProductId = productId,
			PurchaseId = "studio-test-" .. game:GetService("HttpService"):GenerateGUID(false),
			CurrencySpent = 0,
			PlaceIdWherePurchased = game.PlaceId,
		})
	end
	hook.Parent = game:GetService("ServerStorage")
end

-- =====================================================================
-- Players
-- =====================================================================
local function onCharacter(plr, char)
	local hum = char:WaitForChild("Humanoid", 10) :: Humanoid?
	if not hum then
		return
	end
	-- no free health regen: only pets with the Regen perk heal you
	task.spawn(function()
		local regen = char:WaitForChild("Health", 5)
		if regen and regen:IsA("Script") then
			regen:Destroy()
		end
	end)
	task.defer(function()
		applyStats(plr, true)
		updateTag(plr)
		CarryApi.onCharacter(plr)
		StealApi.onCharacter(plr)
		-- you always appear at your own pen
		local root = char:WaitForChild("HumanoidRootPart", 5)
		if root then
			local acP = game:GetService("Players"):GetPlayerFromCharacter(char)
			if acP then
				acP:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3)
			end -- (anti-cheat: the game moved them)
			char:PivotTo(lobbySpawn(plr))
			FxEvent:FireClient(plr, "CamBehind") -- (the camera swings round behind you)
		end
		if applyTrailHook then
			applyTrailHook(plr)
		end
	end)
	hum.Died:Connect(function()
		task.delay(Players.RespawnTime, function()
			if plr.Parent and plr.Character == char then
				plr:LoadCharacter()
			end
		end)
	end)
end

local function onPlayerAdded(plr)
	local ls = Instance.new("Folder")
	ls.Name = "leaderstats"
	local cash = Instance.new("NumberValue")
	cash.Name = "Cash"
	cash.Parent = ls
	local speed = Instance.new("NumberValue")
	speed.Name = "Speed"
	speed.Parent = ls
	local rebirths = Instance.new("IntValue")
	rebirths.Name = "Rebirths"
	rebirths.Parent = ls
	ls.Parent = plr

	-- spawn right away (game pass checks are web calls and can take a moment)
	plr.CharacterAdded:Connect(function(char)
		onCharacter(plr, char)
	end)
	if plr.Character then
		task.spawn(onCharacter, plr, plr.Character)
	else
		task.spawn(function()
			plr:LoadCharacter()
		end)
	end
	Passes[plr] = {}
	for key, id in pairs(Config.GamePasses) do
		local owns = false
		if id ~= 0 then
			local ok, result = pcall(MarketplaceService.UserOwnsGamePassAsync, MarketplaceService, plr.UserId, id)
			owns = ok and result == true
		end
		Passes[plr][key] = owns
	end
	Data[plr] = loadData(plr)
	if not plr.Parent then
		-- they left while their save was loading: PlayerRemoving already ran, so don't keep a pen
		-- for them or autosave this copy over the progress they make in another server
		Data[plr], LoadFailed[plr], LoadedSize[plr], Passes[plr] = nil, nil, nil, nil
		return
	end
	assignPen(plr)
	-- offline earnings: your pets kept working (at half speed) while you were away
	do
		local d = Data[plr]
		if d and (d.LastSeen or 0) > 0 and (d.LastIncome or 0) > 0 then
			local lv = Config.PenLevels[math.clamp(d.PenLevel or 1, 1, #Config.PenLevels)]
			local secs = math.clamp(os.time() - d.LastSeen, 0, (lv.Offline or 2) * 3600)
			local earned = math.floor(secs * d.LastIncome * Config.OfflineRate)
			if earned > 0 then
				d.PenBank = (d.PenBank or 0) + earned
				task.delay(4, function()
					if plr.Parent then
						notify(
							plr,
							"💤 While you were away your pets made $" .. Format(earned) .. "! Collect it at your pen.",
							"legendary"
						)
					end
				end)
			end
		end
	end
	sync(plr)
	refreshPen(plr)
	PenEggsApi.refresh(plr)
	if plr.Character then
		plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
		plr.Character:PivotTo(lobbySpawn(plr))
		FxEvent:FireClient(plr, "CamBehind")
	end
	local d0 = Data[plr]
	local eggCount = 0
	if d0 then
		for _, n in pairs(d0.EggInv) do
			eggCount += n
		end
	end
	if d0 and #d0.Pets == 0 and d0.Played == 0 and eggCount == 0 and #d0.PenEggs == 0 then
		d0.Tutorial = 0 -- brand-new player: the tutorial runs (client: ClientUI TUTORIAL)
		d0.TreadUnlocked = false -- ...and buys their treadmill in it
		-- (no starting cash: the tutorial's first hatch drops the treadmill money in your cash pad,
		-- so the collect step is taught: PenEggs.open)
		-- Studio play tests start fresh every time: skip the tutorial there unless you ask for it
		-- (set workspace attribute StudioTutorial = true, or use Admin > Restart Tutorial)
		if game:GetService("RunService"):IsStudio() and workspace:GetAttribute("StudioTutorial") ~= true then
			d0.Tutorial = 99
			d0.TreadUnlocked = true
		end
		d0.V17 = 1
		sync(plr)
		-- (the character was placed before we knew this is a new player: face the stages for step 1)
		if d0.Tutorial < 99 and plr.Character then
			plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
			plr.Character:PivotTo(lobbySpawn(plr))
			FxEvent:FireClient(plr, "CamBehind")
		end
		task.delay(3, function()
			-- (v3) welcome toast removed: the tutorial welcome popup says this already
		end)
	end
	if LoadFailed[plr] then
		notify(plr, "Saving is off (Studio: Game Settings > Security > Enable Studio Access to API Services)", "warn")
	end
end

-- ---------------- friend boost: +% coins for every friend in the server
do
	local friendCache = {} -- [userIdA .. ":" .. userIdB] = true/false (smaller id first)
	local function key(a, b)
		return a.UserId < b.UserId and (a.UserId .. ":" .. b.UserId) or (b.UserId .. ":" .. a.UserId)
	end
	local function refresh()
		for _, plr in ipairs(Players:GetPlayers()) do
			local n = 0
			for _, other in ipairs(Players:GetPlayers()) do
				if other ~= plr and friendCache[key(plr, other)] then
					n += 1
				end
			end
			local boost = math.min(n, Config.FriendBoostMax) * Config.FriendBoost
			if plr:GetAttribute("FriendBoost") ~= boost then
				plr:SetAttribute("FriendBoost", boost)
				plr:SetAttribute("FriendCount", n)
				if Data[plr] then
					sync(plr)
				end
				if boost > 0 then
					notify(plr, "👥 Friend Boost: +" .. boost .. "% Cash for playing with friends!", "good")
				end
			end
		end
	end
	Players.PlayerAdded:Connect(function(plr)
		for _, other in ipairs(Players:GetPlayers()) do
			if other ~= plr then
				local ok, isFriend = pcall(plr.IsFriendsWith, plr, other.UserId)
				friendCache[key(plr, other)] = ok and isFriend or false
			end
		end
		refresh()
	end)
	Players.PlayerRemoving:Connect(function()
		task.delay(1, refresh) -- after they have actually left
	end)
end

-- Studio only: a test hook for play-testing tools (never created in live servers)
if game:GetService("RunService"):IsStudio() then
	local dbg = Instance.new("BindableFunction")
	dbg.Name = "SH_Debug"
	dbg.OnInvoke = function(cmd, ...)
		local args = { ... }
		if cmd == "take" then -- ("take", playerName, stageKey): steal an egg in that stage
			local plr = Players:FindFirstChild(args[1])
			local nests = Ctx.Nests and Ctx.Nests.Nests
			for _, n in pairs(nests or {}) do
				if n.Stage and n.Stage.Key == args[2] and n.Model and n.Model:GetAttribute("HasEgg") then
					plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
					plr.Character:PivotTo(n.Model:GetPivot() + Vector3.new(0, 4, 0))
					task.wait(0.2)
					Ctx.onTake(plr, n)
					return true
				end
			end
			return false
		elseif cmd == "front" then -- ("front", playerName): how far behind them their chase wave is (studs)
			local plr = Players:FindFirstChild(args[1])
			local r = plr and plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
			local fz = plr and Ctx.Hazards and Ctx.Hazards.frontOf and Ctx.Hazards.frontOf(plr)
			return (r and fz) and (r.Position.Z - fz) or nil
		elseif cmd == "perks" then -- ("perks", playerName): what each game pass changes, read from the real code
			local plr = Players:FindFirstChild(args[1])
			if not plr or not Data[plr] then
				return nil
			end
			local owned = {}
			for key in pairs(Config.GamePasses) do
				owned[key] = hasPass(plr, key)
			end
			return {
				Owned = owned,
				CashMult = coinMult(plr),
				RunMult = runMult(plr),
				Carry = CarryApi.capacity(plr),
				HatchSecs = PenEggsApi.growTime(plr, Config.EggOrder[1], "Small"),
			}
		elseif cmd == "data" then -- ("data", playerName, field): read one save field
			local plr = Players:FindFirstChild(args[1])
			local d = plr and Data[plr]
			return d and d[args[2]]
		elseif cmd == "guardian" then -- ("guardian", stageKey): guardian + disaster states
			local G = Ctx.Guardians
			local key = args[1]
			local g = G.Guardians[key]
			local out = { Guardian = g and g.State, Queue = g and #g.Queue or 0, Disasters = {} }
			for _, d in ipairs(G.Disasters[key] or {}) do
				table.insert(out.Disasters, { State = d.State, Target = d.Target and d.Target.Name, Pos = d.Pos })
			end
			return out
		end
	end
	dbg.Parent = game:GetService("ServerStorage")
end
Players.PlayerAdded:Connect(onPlayerAdded)
for _, p in ipairs(Players:GetPlayers()) do
	task.spawn(onPlayerAdded, p)
end

Players.PlayerRemoving:Connect(function(plr)
	pcall(releasePen, plr) -- free the pen straight away (saving can take a few seconds)
	local dd = Data[plr]
	if dd then
		dd.LastSeen = os.time()
	end
	saveData(plr)
	Data[plr], Passes[plr], LoadFailed[plr] = nil, nil, nil
	LoadedSize[plr], LastBackup[plr] = nil, nil
	LastHint[plr], HatchBusy[plr] = nil, nil
	releasePen(plr)
	-- a pen just freed up: give it to anyone who joined while every pen was taken
	for _, other in ipairs(Players:GetPlayers()) do
		if other ~= plr and Data[other] and not PenOf[other] then
			assignPen(other)
			if PenOf[other] then
				refreshPen(other)
				PenEggsApi.refresh(other) -- (draw their saved floor eggs in the new pen)
				if other.Character then
					other:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
					other.Character:PivotTo(lobbySpawn(other))
				end
			end
			break
		end
	end
end)

task.spawn(function()
	while true do
		task.wait(120)
		for plr in pairs(Data) do
			task.spawn(saveData, plr)
		end
	end
end)

game:BindToClose(function()
	local pending = 0
	for plr in pairs(Data) do
		pending += 1
		task.spawn(function()
			saveData(plr)
			pending -= 1
		end)
	end
	local start = os.clock()
	while pending > 0 and os.clock() - start < 25 do
		task.wait(0.2)
	end
end)

GameState:SetAttribute("Phase", "Lobby")
GameState:SetAttribute("TimeLeft", 0)
