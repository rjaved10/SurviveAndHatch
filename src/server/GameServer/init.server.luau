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
bloom.Intensity, bloom.Size, bloom.Threshold = 0.3, 24, 2
bloom.Parent = Lighting
local rays = Lighting:FindFirstChildOfClass("SunRaysEffect") or Instance.new("SunRaysEffect")
rays.Intensity, rays.Spread = 0.08, 0.6
rays.Parent = Lighting
local cc = Lighting:FindFirstChildOfClass("ColorCorrectionEffect") or Instance.new("ColorCorrectionEffect")
cc.Saturation, cc.Contrast, cc.Brightness = 0.12, 0.06, 0.02
cc.Parent = Lighting
-- (owner 2026-10-25: "Bright all day" like a reference game) Roblox's own cartoon blue sky - no Sky object - with
-- the real 3D clouds (ClientFX) over it. (Was a photo-real "Realistic Clear Sky" skybox: misty and pale.)
for _, old in ipairs(Lighting:GetChildren()) do
	if old:IsA("Sky") then
		old:Destroy()
	end
end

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
local FxEvent = remote("RemoteEvent", "Fx")
local SyncEvent = remote("RemoteEvent", "RequestSync")
local SettingEvent = remote("RemoteEvent", "SetSetting") -- (⚙️ Settings: Music / Sfx / PetTags / Shake / OtherPets)
local GfxEvent = remote("RemoteEvent", "SetGfx") -- ("Low" / "High": saved, so the loading screen asks only once)
local EquipFn = remote("RemoteFunction", "EquipPet")
local EquipBestFn = remote("RemoteFunction", "EquipBest")
local DeletePetFn = remote("RemoteFunction", "DeletePet")
local CodeFn = remote("RemoteFunction", "RedeemCode")
local ReviveFn = remote("RemoteFunction", "UseRevive")
ReviveFn.OnServerInvoke = function() -- (old round-mode feature: nothing uses it now; answer instead of hanging)
	return false, "Revives aren't used anymore."
end
local HatchFn = remote("RemoteFunction", "HatchEgg")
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
GameState.Parent = ReplicatedStorage

-- =====================================================================
-- Player data
-- =====================================================================
local store = nil
local cashStore = nil -- (the TOTAL CASH board: written with each save)
pcall(function()
	store = DataStoreService:GetDataStore("SurviveForEggs_v1")
end)

local Data, Passes, LoadFailed = {}, {}, {}
local LoadedSize, LastBackup = {}, {} -- wipe guard: what the profile looked like on load; hourly backup clock
local NewProfile = {} -- [plr] = true: no save existed at all (a brand-new player -> the tutorial)
-- SESSION LOCK: a profile is only written by the server that holds it (UpdateAsync + "__Lock" = {Job, T}), so a
-- quick hop to another server can't load an old copy and later write it over the newer one
local LOCK_STALE = 300 -- seconds: a lock this old is from a server that died (autosave refreshes it every 120 s)
local LastHint, HatchBusy = {}, {}
local penRefreshHook = nil -- set by Hatch Town: keeps your pen in step with your pets
local addXP = nil -- rank XP (set below)
local applyTrailHook = nil

local function defaultData()
	return {
		Money30 = false, -- (true once this save's cash was scaled for Config.MoneyScale = 30)
		EggsHome = 0, -- (eggs you brought home - the 🥚 MOST EGGS STOLEN board)
		BestStage = 0, -- (the deepest stage you brought an egg home from - the ⬇️ DEEPEST STAGE board)
		SackExtra = 0, -- (Gear Shop sack upgrades bought: +1 egg slot each)
		Reached = {}, -- (stages you've walked into this rebirth: their Run Portals are lit - RunPortals)
		Bosses = {}, -- (boss gates beaten, kept through rebirths: [stageKey] = true - BossFights)
		SeenCut = {}, -- (stages whose guardian summon cutscene you've watched: [stageKey] = true, kept forever - Guardians)
		BossKills = 0,
		Gfx = "", -- ("Low" / "High": picked on the loading screen or in ⚙️ Settings - asked only once)
		Settings = {}, -- (⚙️ Settings toggles: [key] = false when switched off - shown as the "Set_<key>" attribute)
		QuickHatchCredit = 0, -- (a paid Hatch Now with no egg on the floor: kept for your next egg - it used to be
		-- dropped on rejoin, because reconcile only keeps fields that are in these defaults)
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
		Gear = {}, -- gear boxes: { Own = {key = +level}, Armor, Charm, Shards, pity } (GameServer > Gear; kept through rebirth)
		Kingslayer = false, -- helped bring down the 1B Shadow King (name tag + exclusive pet)
		Weapon = "Bat", -- the one in your hand
		LastSeen = 0,
		LastIncome = 0,
		Tutorial = 99, -- tutorial step (0..7); 99 = done. Old saves count as done; brand-new players start at 0
		Tips = {}, -- one-time explainers already seen (Night, Raid)
		AdminPasses = {},
		Diamonds = 0,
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
		EggKG = {}, -- brought-home eggs' weights ("Egg|Size" -> {factor, ...}, oldest first): x pet KG on the pen floor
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
-- a hatched pet's KG BEFORE its egg's size: the middle of its rarity's range, +-10% (owner 2026-10-25: "theres also
-- another weight system overlapping that" - it used to roll anywhere in the range, up to 6x, ON TOP of the egg's own
-- size roll, so a Normal egg could hatch a giant. Now the EGG's size decides: x1 Normal .. x5 Huge - kgMult)
local function rollKG(rarity, sizeKey)
	local r = Config.RarityKG[rarity] or Config.RarityKG.Common
	local size = Config.EggSizes[sizeKey or "Small"] or Config.EggSizes.Small
	local kg = (r[1] + r[2]) / 2 * Random.new():NextNumber(0.9, 1.1) * size.KG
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
	-- (every rebirth: +SpeedPer treadmill - but each rebirth's stages are StageGrow x harder: Config.ShowSpeed)
	return mult
		* Config.RebirthSpeedMult(d and d.Rebirths)
		* (Config.SpeedGain or 1)
		/ Config.SpeedGainDiv(d and d.Rebirths)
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
-- REBIRTH v3 PET LOCK (Config.PetLockStage): a pet whose tier you haven't unlocked again since your rebirth - the
-- player's AreaMax attribute, worked out in sync - earns 0 and stays out of the pen
local function petLocked(plr, d, p)
	local def = p and Config.GetPetDef(p.Name)
	return def ~= nil and Config.PetLockStage(def, d.Rebirths, plr:GetAttribute("AreaMax") or 1) ~= nil
end
-- drop equipped ids that no longer exist / are over the limit / are locked
local function cleanEquipped(plr)
	local d = Data[plr]
	if not d then
		return
	end
	local seen, list = {}, {}
	for _, id in ipairs(d.Equipped) do
		if not seen[id] and findPet(d, id) and not petLocked(plr, d, findPet(d, id)) and #list < maxEquip(plr) then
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
		if def and not petLocked(plr, d, p) then -- (owner: "only equips tier u have unlocked")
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
local zoneSlow = {} -- [plr] = multiplier while in a stage obstacle's slow ground - quicksand, snowdrifts (Obstacles)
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
	-- in a boss arena everyone runs at the same capped pace (at 200 walk speed nothing could ever hit you)
	if plr:GetAttribute("InBoss") then
		walk = math.min(walk, Config.BossFight.Walk or 30)
	end
	return walk * (carrySlow[plr] or 1) * (zoneSlow[plr] or 1)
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
	-- (Studio: only the offline test players - a Team Test guest is NOT the owner, owner: "remove it from this guy too")
	if game:GetService("RunService"):IsStudio() and plr.UserId <= 0 then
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
		tag.StudsOffset = Vector3.new(0, 2.3, 0) -- (owner: "bring it more closer to my head")
		tag.MaxDistance = 90
		tag.LightInfluence = 0
		tag.AlwaysOnTop = false
		-- (you see your own tag too - owner 2026-10-18: "keep it on")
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
	rankL.Visible = false -- (ranks are retired: the line is only for KINGSLAYER)
	if d.Kingslayer then -- (beat the 1B Shadow King: a glowing purple title)
		rankL.Visible = true
		rankL.Text = "⚔️ KINGSLAYER"
		rankL.TextColor3 = Color3.fromRGB(200, 120, 255)
	end
	local bits = {}
	if hasPass(plr, "VIP") then
		table.insert(bits, "💎 VIP")
	end
	-- (no 🔥 streak over heads - owner 2026-10-18: "remove streaks")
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

-- (quests are removed - owner: "remove quests from the game". Other systems still call questProgress: it
-- does nothing. Saved quest data on players is left untouched.)
local function questProgress(_plr, _kind, _amount, _key) end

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
	-- REBIRTH v3: the furthest area you can enter (speed + a pet from each area before it, after a rebirth) -> the
	-- AreaMax attribute (walls, portals, pet locks). Going up after a rebirth = a tier may open: its pets go straight
	-- into your pen (owner: "auto equip best pet and auto unlock the area based off of their max area")
	do
		local homes = {}
		for _, p in ipairs(d.Pets) do
			local h = Config.PetHome[p.Name]
			if h then
				homes[h] = true
			end
		end
		local was = plr:GetAttribute("AreaMax")
		local am = Config.AreaMax(d.Rebirths, effSpeed(plr), function(key)
			return homes[key] == true
		end)
		if am ~= was then
			plr:SetAttribute("AreaMax", am)
			if was and am > was and (d.Rebirths or 0) > 0 then
				local t0, t1 = Config.StageTier(was), Config.StageTier(am)
				autoEquip(plr)
				if t1 > t0 then
					notify(
						plr,
						"🔓 TIER " .. t1 .. " UNLOCKED! Your best Tier " .. t1 .. " pets are back in your pen!",
						"legendary"
					)
				end
			end
		end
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
		(ls:FindFirstChild("Cash") :: StringValue).Value = Format(d.Coins)
		local rbv = ls:FindFirstChild("Rebirths")
		if rbv then
			rbv.Value = d.Rebirths or 0
		end
		plr:SetAttribute("Rebirths", d.Rebirths or 0)
		local sp = ls:FindFirstChild("Speed")
		if sp then
			sp.Value = Format(Config.ShowSpeed(effSpeed(plr) or d.Speed or 0, d.Rebirths)) -- (the speed you SEE)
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
		Played = d.Played,
		Passes = Passes[plr] or {},
		ReviveTokens = d.ReviveTokens,
		DailyDay = d.DailyDay,
		LastDaily = d.LastDaily,
		ServerTime = os.time(),
		PenLevel = d.PenLevel,
		EggInv = d.EggInv,
		Reached = d.Reached,
		XP = d.XP,
		Potions = d.Potions,
		Trails = d.Trails,
		Weapons = d.Weapons,
		Weapon = d.Weapon,
		Trail = d.Trail,
		MaxPets = maxPets(plr),
		Tutorial = d.Tutorial,
		Diamonds = d.Diamonds,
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
				t[key] = Config.PotionCost(key, ips, spd, d.Coins)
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
	-- (the HUD's "(x2)" = your BOOSTS - Robux + rebirths - not the base Config.SpeedGain everyone gets; owner: "why
	-- does it say x2 on the side")
	do -- (your BOOSTS: the Robux tier x the rebirth bonus - not the base SpeedGain or the rebirth difficulty)
		local tier = math.clamp(math.floor(tonumber(d.SpeedTier) or 0), 0, #Config.SpeedBoosts)
		plr:SetAttribute(
			"SpeedMult",
			(tier > 0 and Config.SpeedBoosts[tier].Mult or 1) * Config.RebirthSpeedMult(d.Rebirths)
		)
	end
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
		-- take the session lock; another server still holding it (you just hopped) gets ~15 s to let go
		local key = "u_" .. plr.UserId
		local tries = 0
		while tries < 8 and plr.Parent do
			tries += 1
			local lockedElsewhere = false
			ok = pcall(function()
				store:UpdateAsync(key, function(old)
					local lock = type(old) == "table" and old.__Lock
					if
						type(lock) == "table"
						and lock.Job ~= game.JobId
						and os.time() - (tonumber(lock.T) or 0) < LOCK_STALE
						and tries < 8
					then
						lockedElsewhere = true
						saved = old
						return nil -- (leave it: not ours yet)
					end
					saved = old
					if type(old) ~= "table" then
						return nil -- (no save yet: nothing to lock - the first save writes it)
					end
					old.__Lock = { Job = game.JobId, T = os.time() }
					return old
				end)
			end)
			if ok and not lockedElsewhere then
				break
			end
			task.wait(ok and 2 or 1)
		end
	end
	if not ok and not sandboxed() then
		LoadFailed[plr] = true
	end
	-- truly new = the store answered and there was no save at all (the old "Played == 0" check also caught
	-- veterans who had sold every pet and sent them through the tutorial again)
	NewProfile[plr] = (ok or sandboxed()) and saved == nil
	if type(saved) == "table" then
		saved.__Lock = nil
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
	-- MONEY SCALE (Config.MoneyScale): every price and income in the game went x30 on 2026-10-18 - a save from
	-- before gets its cash x30 once, so it buys exactly what it bought before
	if not d.Money30 then
		local m = Config.MoneyScale or 1
		d.Coins = (d.Coins or 0) * m
		d.PenBank = (d.PenBank or 0) * m
		d.LastIncome = (d.LastIncome or 0) * m
		d.Money30 = true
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
	-- (selling every pet and spending your cash is normal play: an empty profile also has no Index, no
	-- rebirths and the starting speed - the Index is kept when you sell, so a real player never matches)
	return #d.Pets == 0
		and (d.Coins or 0) < 100
		and next(d.Index or {}) == nil
		and (d.Rebirths or 0) == 0
		and (d.Speed or 0) <= (Config.StartSpeed or 20)
end

local function saveData(plr, leaving)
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
	d.LastSeen = os.time() -- (offline earnings count from your last save, not from an old session)
	for _ = 1, 3 do
		local stolen = false
		local ok = pcall(function()
			store:UpdateAsync("u_" .. plr.UserId, function(old)
				local lock = type(old) == "table" and old.__Lock
				if
					type(lock) == "table"
					and lock.Job ~= game.JobId
					and os.time() - (tonumber(lock.T) or 0) < LOCK_STALE
				then
					stolen = true -- (another server holds this profile now: never write over it)
					return nil
				end
				local out = table.clone(d)
				out.__Lock = (not leaving) and { Job = game.JobId, T = os.time() } or nil
				return out
			end)
		end)
		if ok and stolen then
			warn("[Save] skipped: another server holds the profile of", plr.Name)
			return false
		end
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
			-- (the old Wins / Best Streak boards are gone - nothing showed them: owner, 2026-10-20 "clean leftovers")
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
	if size and size.Rarity then
		-- (a SECRET PET egg: only that rarity's pets, by their own chances)
		local pool, sum = {}, 0
		for _, p in ipairs(egg.Pets) do
			if p.Rarity == size.Rarity then
				table.insert(pool, p)
				sum += p.Chance
			end
		end
		if #pool > 0 then
			local r = rng:NextNumber() * sum
			for _, p in ipairs(pool) do
				r -= p.Chance
				if r <= 0 then
					return p
				end
			end
			return pool[#pool]
		end
	end
	local extraLuck = (1 + luckPct(plr) / 100) * (size and size.Luck or 1)
	local total, weights = 0, {}
	for i, p in ipairs(egg.Pets) do
		local w = p.Chance
		if Config.RarityAtLeast(p.Rarity, "Rare") then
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
			-- (owner: "my friend once got a 700kg egg and it gave him 300 kg" -> "pet at least the egg"): a pet never
			-- weighs less than the egg it came out of - its stage's base egg kg x the egg's size factor (x a giant
			-- egg's own KG); rarer pets still roll heavier
			local kg = rollKG(def.Rarity, sizeKey) * (kgMult or 1)
			local st = Config.StageIndex and Config.StageIndex[eggKey]
			if st then
				local giantKG = Config.isGiantPetEgg(sizeKey) and (Config.EggSizes[sizeKey].KG or 1) or 1
				kg = math.max(kg, Config.EggKGBase(st.Index) * (kgMult or 1) * giantKG)
			end
			local pet = {
				Id = d.NextPetId,
				Name = def.Name,
				Level = 1,
				XP = 0,
				Mut = mut,
				KG = math.floor(kg * big * 10) / 10,
				Power = power,
				Gender = rng:NextNumber() < 0.5 and "M" or "F",
			}
			table.insert(infos, { KG = pet.KG, Gender = pet.Gender, Mut = mut, Power = power, Id = pet.Id })
			-- the new pet goes to your HOTBAR (owner: "i wanted the pets to go to the hotbar"), not into the pen (owner: "instead
			-- of the pet being put into ur pen ... it goes to ur inventory and u can place it in ur pen if u want or
			-- sell"). Only the tutorial still drops it straight into a free pen spot (a new player's first pet).
			local petId = pet.Id
			local petName = def.Name
			task.delay(source == "pen" and 3.6 or 0.1, function()
				if not plr.Parent or Data[plr] ~= d or not findPet(d, petId) or table.find(d.Equipped, petId) then
					return
				end
				local tut = plr:GetAttribute("Tutorial")
				if type(tut) == "number" and tut < 99 and #d.Equipped < maxEquip(plr) then
					table.insert(d.Equipped, petId)
					sync(plr)
				else
					notify(
						plr,
						"🐾 " .. petName .. " is in your hotbar! Pick it, then click your pen floor to place it.",
						"hint"
					)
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
		if source == "shop" or source == "pen" then
			questProgress(plr, "Hatch", 1)
		end
		table.insert(names, def.Name)
		if Config.RarityAtLeast(def.Rarity, "Legendary") then
			-- (a pen hatch: told once the egg has burst open in the hatch animation, not before - it spoiled it)
			task.delay(source == "pen" and 2.2 or 0, function()
				for _, other in ipairs(Players:GetPlayers()) do
					notify(
						other,
						plr.DisplayName .. " hatched a " .. string.upper(def.Rarity) .. " " .. def.Name .. "!",
						Config.RarityAtLeast(def.Rarity, "Mythic") and "mythic" or "legendary"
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
		if petLocked(plr, d, findPet(d, id)) then
			local def = Config.GetPetDef(findPet(d, id).Name)
			local st = Config.PetLockStage(def, d.Rebirths, plr:GetAttribute("AreaMax") or 1)
			return false, "🔒 Locked - reach " .. (st and st.Name or "its area") .. " again to use this pet!"
		end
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
-- (daily rewards are removed - nothing opened them any more. DailyDay / LastDaily stay in saved data.)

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

-- (quests are removed - owner: "remove quests from the game". Saved quest data is left as it is.)

local SETTING_KEYS = { Music = true, Sfx = true, PetTags = true, Shake = true, OtherPets = true }
SettingEvent.OnServerEvent:Connect(function(plr, key, on)
	local d = Data[plr]
	if d and SETTING_KEYS[key] and type(on) == "boolean" then
		d.Settings = d.Settings or {}
		d.Settings[key] = (not on) and false or nil -- (only "off" is stored: on is the default)
		plr:SetAttribute("Set_" .. key, on)
	end
end)
GfxEvent.OnServerEvent:Connect(function(plr, v)
	local d = Data[plr]
	if d and (v == "Low" or v == "High") then
		d.Gfx = v
		plr:SetAttribute("GfxPref", v)
	end
end)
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
-- what your pen ACTUALLY earns now, no Cash Potion (owner, 2026-10-18: potions felt too pricey - they were priced on
-- your best pets in or out of the pen). The stage floor in Config.PotionCost still stops "empty the pen first".
potionIncomeOf = function(plr)
	-- (owner: "HOW IS HE STILL 24k potions" - a player with $4.2T took his pets out of the pen: priced on the pen's
	-- income, potions dropped to the new-player floor. Now: what your BEST pets would earn in your pen, so an empty
	-- pen doesn't make potions cheap)
	return math.max(PensApi.incomeOf(plr), PensApi.bestIncomeOf(plr, maxEquip(plr)))
end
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
Ctx.zoneSlow = zoneSlow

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
Ctx.RunPortals = require(script:WaitForChild("RunPortals"))(Ctx) -- (hub pads to every stage you've reached)
Ctx.Obstacles = require(script:WaitForChild("Obstacles"))(Ctx) -- (stage obstacles: slow ground)
Ctx.Bat = require(script:WaitForChild("Bat"))(Ctx) -- (hit an egg carrier out in the stages: steal their egg)
Ctx.BossFights = require(script:WaitForChild("BossFights"))(Ctx) -- (boss gates + the fights)
Ctx.Gear = require(script:WaitForChild("Gear"))(Ctx) -- (gear boxes: Weapon / Armor / Charm + shards - Config.Gear)
task.spawn(function() -- (the stage landmarks: huge set pieces outside the walls - built in the background)
	Ctx.Landmarks = require(script:WaitForChild("Landmarks"))(Ctx)
	Ctx.Badges = require(script:WaitForChild("Badges"))(Ctx)
end)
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

-- ---------------- XP ----------------
-- (ranks + XP are retired - owner, 2026-10-20: "clean leftovers". Saved XP stays in old saves, nothing adds to it,
-- and the head tag isn't rebuilt on every egg any more.)
addXP = function(_plr, _amount) end

-- ---------------- TRAILS ----------------
local trailById = {}
for _, t in ipairs(Config.Trails) do
	trailById[t.Key] = t
end
local function trailUnlocked(d, t)
	if t.Rebirth and (d.Rebirths or 0) >= t.Rebirth then -- (rebirth trails: by rebirthing - or bought with Robux below)
		return true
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

-- SACK UPGRADE (the Gear Shop): the next +1 egg slot for cash
local SackFn = remote("RemoteFunction", "BuySack")
SackFn.OnServerInvoke = function(plr)
	local d = Data[plr]
	if not d then
		return false
	end
	local nextU = Config.SackUpgrades[(d.SackExtra or 0) + 1]
	if not nextU then
		return false, "🎒 You already have the biggest backpack!"
	end
	if (d.Coins or 0) < nextU.Cost then
		return false, "You need $" .. Format(nextU.Cost) .. "!"
	end
	d.Coins -= nextU.Cost
	d.SackExtra = (d.SackExtra or 0) + 1
	plr:SetAttribute("SackSize", (Config.SackSize or 2) + d.SackExtra)
	sync(plr)
	return true, "🎒 " .. (nextU.Name or "New backpack") .. "! You can carry " .. nextU.Slots .. " eggs now!"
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
	-- (owner: "tester has 14 mill speed it says 3 mill on rebirth menu": rebirth counts the SAME speed you see - your
	-- treadmill speed + your pets' Speed perks (effSpeed), not the treadmill part alone)
	if effSpeed(plr) < need then
		return false, "You need " .. Format(Config.ShowSpeed(need, d.Rebirths)) .. " Speed to rebirth!"
	end
	if Ctx.Carry and Ctx.Carry.isCarrying and Ctx.Carry.isCarrying(plr) then
		return false, "Bring your egg home first!"
	end
	-- (REBIRTH v3: from Config.Rebirth.MultiAfter rebirths on, enough speed rebirths you several times at once)
	local count = math.max(1, Config.RebirthsAvailable(d.Rebirths, effSpeed(plr)))
	local before = d.Rebirths or 0
	d.Rebirths = before + count
	-- (the stages you reached STAY on the portal through a rebirth - owner: "make sure the teleport portal doesn't lock
	-- after rebirth"; going there still needs the stage's speed again, RunPortals checks it)
	-- (bosses are beaten FOR GOOD - owner 2026-10-24: "u only have to fight bosses once if u rebirth u dont have to fight them")
	if Ctx.BossFights then
		Ctx.BossFights.syncAttrs(plr)
	end
	d.Coins = 0
	d.Speed = 0
	-- (potions: the ones you're drinking end, and every bottle goes (Config.RebirthPotionKeep) - a tester: "while I
	-- have no money I have insane amounts of potions")
	d.Potions = {}
	local keep = Config.RebirthPotionKeep or 0
	for key, n in pairs(type(d.PotionInv) == "table" and d.PotionInv or {}) do
		d.PotionInv[key] = keep > 0 and math.min(n, keep) or nil
	end
	-- (...and the unhatched eggs in your bag go too - owner: "get rid of the potions and items during rebirth")
	d.EggInv = {}
	d.EggKG = {}
	-- (your TREADMILL LEVEL resets to 1 - owner 2026-10-29: "turn on treadmil reset" after "i rebirthed at 17 and
	-- unlocked everything in seconds"; was kept since owner + friend "rebirth keep the same treadmil". The treadmill
	-- you unlocked stays unlocked)
	d.TreadLevel = 1
	d.PenLevel = 1
	d.PenBank = 0
	sync(plr) -- (your AreaMax drops back to the start: tier 2+ pets lock and leave the pen...)
	autoEquip(plr) -- (...and your best UNLOCKED pets fill it)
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
		if rw.At > before and rw.At <= r then
			unlocked = unlocked and (unlocked .. ", " .. rw.Text) or rw.Text
		end
	end
	notify(
		plr,
		"♻️ REBIRTH "
			.. r
			.. (count > 1 and (" (x" .. count .. " at once)") or "")
			.. "! Now +"
			.. math.floor((Config.RebirthCashMult(r) - 1) * 100)
			.. "% cash and x"
			.. Config.RebirthSpeedMult(r)
			.. " treadmill speed forever!"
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
remote("RemoteFunction", "Fuse")
-- (its handler is in Windows.luau: the Fusion Lab's 3-picked-pets version)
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
	shopPrompt(items and items:FindFirstChild("ItemCounter"), "Shop Gear", "Gear Shop", "Weapon Shop")
	-- (no second "POTION SHOP" on its own sign: the floating label below is the shop's one name - owner, "2 potion
	-- shop icons")
	local sign = nil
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
		floatLabel(seen(items), "GEAR SHOP", Color3.fromRGB(255, 130, 40), 2)
	end
	floatLabel(seen(potion), "POTION SHOP", Color3.fromRGB(190, 120, 255), 2) -- (from its visible model, like the others: it floated too high)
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
	notify(
		plr,
		"🎁 +"
			.. Format(Config.ShowSpeed(Config.FreeGift.Speed, plr:GetAttribute("Rebirths")))
			.. " Speed! Thanks for the support! 💖",
		"legendary"
	)
	sync(plr)
	applyStats(plr)
	saveData(plr)
	return true
end
Players.PlayerRemoving:Connect(function(plr)
	claimBusy[plr] = nil
end)

-- (the old hub SECRET EGG EVENT is gone - the night reset spawns Secret Eggs now: DayNight)
-- (the old once-a-minute hub Secret Egg roll is gone: Secret Eggs come with the night reset - DayNight)

-- ---------------- ADMIN PANEL (owners only) ----------------
do
	local RunService = game:GetService("RunService")
	local AdminFn = remote("RemoteFunction", "AdminCmd")
	local AnnounceEvent = Remotes:FindFirstChild("Announce") or remote("RemoteEvent", "Announce")
	local groupRank = {}
	local function isAdmin(plr)
		-- (Studio: only the offline test players get it free - in a Team Test the others go by the rules below)
		if RunService:IsStudio() and plr.UserId <= 0 then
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
		-- (only the group OWNER, rank 255 - owner 2026-10-18: "remove the admin panel from auto"; rank 254 "Admin" in
		-- the group no longer gets the panel automatically. Add others to Config.AdminIds.)
		return groupRank[plr] >= 255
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
		if not Config.RaidsOn then
			return false, "Raids are turned off (Config.RaidsOn)"
		end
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
	-- a GIANT pet egg (guaranteed Secret / Cosmic / Eternal pet) in Crystal / Wasteland / Shadow (or this stage)
	function cmds.SecretPetEgg(admin, stageKey, sizeKey)
		local key = stageKey ~= nil and stageKey ~= "" and tostring(stageKey) or nil
		local kind = Config.isGiantPetEgg(sizeKey) and sizeKey or "SecretPet"
		local ok = DayNightApi.secretPetEgg(key, kind)
		return ok, ok and (Config.EggSizes[kind].Name .. " egg spawned!") or "No free nest for it"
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
	-- (owner: "add a way for me to bypass these borders cause i cant even skip past the boss fight border")
	function cmds.PassBorders(admin, who)
		local list = targets(admin, who)
		local on = not (list[1] and list[1]:GetAttribute("PassBorders"))
		for _, plr in ipairs(list) do
			plr:SetAttribute("PassBorders", on or nil)
			plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3)
		end
		return true, "Pass borders " .. (on and "ON - walk through the boss doors" or "OFF")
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
	-- (owner: "can u add a way to teleport stages"): to the start of a stage, facing in - a little deeper than the
	-- portals drop you, so a boss gate you haven't beaten doesn't push you straight back out
	function cmds.ToStage(admin, who, key)
		local st = Config.StageIndex[key]
		if not st then
			return false, "No stage " .. tostring(key)
		end
		local n = 0
		for _, plr in ipairs(targets(admin, who)) do
			if plr.Character then
				plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
				plr.Character:PivotTo(CFrame.lookAt(Vector3.new(0, 5, st.Z0 - 70), Vector3.new(0, 5, st.Z0 - 120)))
				n += 1
			end
		end
		return n > 0, n > 0 and ("Sent to " .. st.Name) or "Player not found"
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
				-- (carrying? the egg goes back to its nest first - the rescue lands you in the hub, which used to
				-- bank the egg for free)
				if Ctx.Carry and Ctx.Carry.isCarrying and Ctx.Carry.isCarrying(plr) then
					Ctx.Carry.returnEggs(plr)
				end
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
	elseif string.sub(key, 1, 7) == "Weapon_" then
		-- a weapon from the Gear Shop's Robux button: yours + in your hand now (like cmds.GiveWeapon)
		local w = Config.WeaponByKey[string.sub(key, 8)]
		if w then
			d.Weapons = type(d.Weapons) == "table" and d.Weapons or { Bat = true }
			d.Weapons[w.Key] = true
			d.Weapon = w.Key
			if Ctx.Bat and Ctx.Bat.refresh then
				pcall(Ctx.Bat.refresh, plr)
			end
			notify(plr, "⚔️ The " .. w.Name .. " is yours! Thank you! 💖", "legendary")
		end
	elseif string.sub(key, 1, 6) == "Trail_" then
		-- a trail from the Trails Shop's Robux button: yours for good + equipped now
		local t = trailById[string.sub(key, 7)]
		if t then
			d.Trails[t.Key] = true
			d.Trail = t.Key
			applyTrail(plr)
			notify(plr, "✨ The " .. t.Name .. " Trail is yours! Thank you! 💖", "legendary")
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
		notify(
			plr,
			"👟 +" .. Format(Config.ShowSpeed(amount, plr:GetAttribute("Rebirths"))) .. " Speed! Thank you! 💖",
			"legendary"
		)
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
		if Ctx.BossFights then
			Ctx.BossFights.onCharacter(plr)
		end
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
	-- (text, in the game's own short format: Roblox's list stops at "B" - "17,600B" instead of "17.6T")
	local cash = Instance.new("StringValue")
	cash.Name = "Cash"
	cash.Value = "0"
	cash.Parent = ls
	local speed = Instance.new("StringValue")
	speed.Name = "Speed"
	speed.Value = "0"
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
	-- the graphics choice you made before (the loading screen skips its question when there is one)
	do
		local g = Data[plr] and Data[plr].Gfx
		plr:SetAttribute("GfxPref", (g == "Low" or g == "High") and g or nil)
		plr:SetAttribute("SackSize", (Config.SackSize or 2) + (Data[plr] and Data[plr].SackExtra or 0))
		plr:SetAttribute("GfxChecked", true)
		for key in pairs(SETTING_KEYS) do
			local st = Data[plr] and Data[plr].Settings
			plr:SetAttribute("Set_" .. key, not (type(st) == "table" and st[key] == false))
		end
	end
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
	-- (owner: "it says i already beat it but i cant go through it": the Boss_<Key> flags that open your gates were only
	-- sent 3 s after joining - before a slow save load finished - so they went out as "not beaten" and stayed that way)
	if Ctx.BossFights then
		Ctx.BossFights.syncAttrs(plr)
	end
	-- (same race for your WEAPON - owner: "it says i have a normal bat but a void scythe equipped": the tool was
	-- handed out when your character spawned, before the save loaded, so it was always the plain Bat: swap it now)
	if Ctx.Bat and Ctx.Bat.refresh then
		pcall(Ctx.Bat.refresh, plr)
	end
	-- (and your TRAIL - owner: "i put a trail on and it unequiped by itself when i joined": it was put on when your
	-- character spawned, before the save loaded, so it found no trail and skipped it)
	pcall(applyTrail, plr)
	pcall(applyStats, plr, true) -- (your walk speed / jump / name tag from the loaded save, same race)
	pcall(updateTag, plr)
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
	if d0 and NewProfile[plr] and #d0.Pets == 0 and eggCount == 0 and #d0.PenEggs == 0 then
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
		elseif cmd == "set" then -- ("set", playerName, field, value): change one save field (tests: Speed, SackExtra)
			local plr = Players:FindFirstChild(args[1])
			local d = plr and Data[plr]
			if not d then
				return false
			end
			d[args[2]] = args[3]
			if args[2] == "SackExtra" then
				plr:SetAttribute("SackSize", (Config.SackSize or 2) + (d.SackExtra or 0))
			end
			sync(plr)
			return true
		elseif cmd == "bossjoin" then -- ("bossjoin", playerName, bossKey): walk up to the boss gate and join
			local plr = Players:FindFirstChild(args[1])
			if plr and Ctx.BossFights then
				Ctx.BossFights.join(plr, args[2])
				return true
			end
			return false
		elseif cmd == "bosshp" then -- ("bosshp", playerName, fraction): set the fight's boss HP (tests: phases, the win)
			local plr = Players:FindFirstChild(args[1])
			local F = plr and Ctx.BossFights and Ctx.BossFights.fighterOf[plr]
			if F then
				F.HP = F.MaxHP * args[2]
				return true
			end
			return false
		elseif cmd == "bossforce" then -- ("bossforce", playerName, attackKey): the boss's next attack (tests)
			local plr = Players:FindFirstChild(args[1])
			local F = plr and Ctx.BossFights and Ctx.BossFights.fighterOf[plr]
			if F then
				F.Force = args[2]
				return true
			end
			return false
		elseif cmd == "data" then -- ("data", playerName, field): read one save field
			local plr = Players:FindFirstChild(args[1])
			local d = plr and Data[plr]
			return d and d[args[2]]
		elseif cmd == "sale" then -- ("sale", pct, seconds): start a potion sale now (tests)
			if Ctx.Potions and Ctx.Potions.startSale then
				Ctx.Potions.startSale(tonumber(args[1]) or 25, tonumber(args[2]) or 45)
				return true
			end
			return false
		elseif cmd == "strike" then -- ("strike", stageKey, kind, pos): one disaster strike at pos (tests: its look)
			local st = Config.StageIndex[args[1]]
			local fn = Ctx.Hazards and Ctx.Hazards.Kinds and Ctx.Hazards.Kinds[args[2]]
			if st and fn then
				task.spawn(fn, st, args[3])
				return true
			end
			return false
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
	saveData(plr, true) -- (leaving: lets go of the session lock)
	Data[plr], Passes[plr], LoadFailed[plr], NewProfile[plr] = nil, nil, nil, nil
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
