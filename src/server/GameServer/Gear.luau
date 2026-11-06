-- =====================================================================
--  GEAR  (GameServer > Gear) - Config.Gear (Brian's idea, Volcano pilot 2026-11-05)
--  A banked GEAR BOX opens here and rolls one piece for the Weapon / Armor / Charm slot. A duplicate scraps into
--  Shards; Shards upgrade a piece +1..+5. Armor cuts boss damage, a Charm gives a boss-fight bonus (BossFights asks
--  this module). Kept through rebirth (the rebirth never touches d.Gear / d.Weapons).
--  Save: d.Gear = { Own = { [key] = plus }, Armor = key|"", Charm = key|"", Shards, SinceEpic, SinceLeg, Boxes }
--  (weapons: owned = d.Weapons[key] as before; their +level is Own[key] too)
--  Client: Remotes.GearEvent ("Box", result) / ("State", state); Remotes.Gear:InvokeServer(action, key)
-- =====================================================================
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local G = Config.Gear

return function(Ctx)
	local API = {}
	local Data, notify = Ctx.Data, Ctx.notify
	local GearEvent = Ctx.remote("RemoteEvent", "GearEvent")
	local GearFn = Ctx.remote("RemoteFunction", "Gear")
	local rng = Random.new()

	local function gearOf(d)
		if type(d.Gear) ~= "table" then
			d.Gear = {}
		end
		local g = d.Gear
		g.Own = type(g.Own) == "table" and g.Own or {}
		g.Armor = type(g.Armor) == "string" and g.Armor or ""
		g.Charm = type(g.Charm) == "string" and g.Charm or ""
		g.Shards = math.max(0, math.floor(tonumber(g.Shards) or 0))
		g.SinceEpic = math.max(0, math.floor(tonumber(g.SinceEpic) or 0))
		g.SinceLeg = math.max(0, math.floor(tonumber(g.SinceLeg) or 0))
		g.Boxes = math.max(0, math.floor(tonumber(g.Boxes) or 0))
		-- (a piece you no longer own can't stay on)
		if g.Armor ~= "" and g.Own[g.Armor] == nil then
			g.Armor = ""
		end
		if g.Charm ~= "" and g.Own[g.Charm] == nil then
			g.Charm = ""
		end
		return g
	end
	local function owns(d, key)
		local info = Config.GearInfo(key)
		if not info then
			return false
		end
		if info.Slot == "Weapon" then
			return type(d.Weapons) == "table" and d.Weapons[key] == true
		end
		return gearOf(d).Own[key] ~= nil
	end
	local function plusOf(d, key)
		return math.clamp(math.floor(tonumber(gearOf(d).Own[key]) or 0), 0, G.MaxPlus)
	end
	API.plusOf = plusOf

	-- what the client shows (the Gear window)
	local function state(plr)
		local d = Data[plr]
		if not d then
			return nil
		end
		local g = gearOf(d)
		local list = {}
		for key in pairs(G.Items) do
			if g.Own[key] ~= nil then
				table.insert(list, { Key = key, Plus = plusOf(d, key) })
			end
		end
		for key, yes in pairs(type(d.Weapons) == "table" and d.Weapons or {}) do
			if yes and Config.WeaponByKey[key] then
				table.insert(list, { Key = key, Plus = plusOf(d, key) })
			end
		end
		return {
			Items = list,
			Weapon = d.Weapon or "Bat",
			Armor = g.Armor,
			Charm = g.Charm,
			Shards = g.Shards,
			SinceEpic = g.SinceEpic,
			SinceLeg = g.SinceLeg,
			Boxes = g.Boxes,
		}
	end
	API.state = state
	local function push(plr)
		local s = state(plr)
		if s then
			GearEvent:FireClient(plr, "State", s)
			plr:SetAttribute("GearShards", s.Shards)
		end
	end
	API.push = push

	-- give one piece (new = yours, auto-worn if that slot is empty; a duplicate = shards). Returns the result card
	local function grant(plr, key, rarity)
		local d = Data[plr]
		local info = Config.GearInfo(key)
		if not d or not info then
			return nil
		end
		local g = gearOf(d)
		local res = { Key = key, Rarity = rarity or info.Rarity, Slot = info.Slot, Name = info.Name }
		if owns(d, key) then
			res.Dup = true
			res.Shards = G.Scrap[res.Rarity] or G.Scrap.Common
			g.Shards += res.Shards
		else
			if info.Slot == "Weapon" then
				d.Weapons = type(d.Weapons) == "table" and d.Weapons or { Bat = true }
				d.Weapons[key] = true
			end
			g.Own[key] = g.Own[key] or 0
			if info.Slot == "Armor" and g.Armor == "" then
				g.Armor = key
				res.Worn = true
			elseif info.Slot == "Charm" and g.Charm == "" then
				g.Charm = key
				res.Worn = true
			end
		end
		return res
	end

	-- a banked box opens: roll it (pity), give it, show the opening
	function API.openBox(plr, boxKey)
		local d = Data[plr]
		if not d or not Config.isGearBox(boxKey) then
			return nil
		end
		local g = gearOf(d)
		local key, rarity = Config.GearRollBox(boxKey, rng:NextNumber(), rng:NextNumber(), g.SinceEpic, g.SinceLeg)
		g.Boxes += 1
		g.SinceLeg = rarity == "Legendary" and 0 or g.SinceLeg + 1
		g.SinceEpic = (rarity == "Epic" or rarity == "Legendary") and 0 or g.SinceEpic + 1
		local res = grant(plr, key, rarity)
		if res then
			res.Box = boxKey
			GearEvent:FireClient(plr, "Box", res)
			push(plr)
			Ctx.sync(plr) -- (a new weapon shows in the Gear Shop as owned)
		end
		return res
	end

	-- a boss win: a box (any win), + the 1% exclusive roll
	function API.bossWin(plr, bossKey)
		-- ANTI-CARRY: gear only for players at the boss stage's speed (the same check as the stage gates/portals:
		-- the raw Speed attribute vs the stage's Speed)
		local st = Config.StageIndex[bossKey]
		local need = st and st.Speed or 0
		if not Config.GearLootOK(need, plr:GetAttribute("Speed")) then
			notify(
				plr,
				"🎒 No gear this time: you need "
					.. Config.Format(Config.ShowSpeed(need, plr:GetAttribute("Rebirths")))
					.. " Speed to get gear from this boss!",
				"hint"
			)
			return
		end
		for boxKey, b in pairs(G.Boxes) do
			if b.Boss == bossKey then
				API.openBox(plr, boxKey)
			end
		end
		if rng:NextNumber() < G.ExclusiveChance then
			for key, it in pairs(G.Items) do
				if it.Boss == bossKey then
					local res = grant(plr, key, "Exclusive")
					if res then
						res.Exclusive = true
						GearEvent:FireClient(plr, "Box", res)
						push(plr)
						notify(plr, "🌟 EXCLUSIVE DROP: " .. it.Name .. "!", "success")
					end
				end
			end
		end
	end

	-- ===== what the boss fight asks =====
	function API.armorReduce(plr)
		local d = Data[plr]
		if not d then
			return 0
		end
		local g = gearOf(d)
		return g.Armor ~= "" and Config.GearArmorReduce(g.Armor, plusOf(d, g.Armor)) or 0
	end
	-- the worn armor's extra cut vs an element ("Lava"...), 0 if none
	function API.resistOf(plr, element)
		local d = Data[plr]
		if not d then
			return 0
		end
		return Config.GearResist(gearOf(d).Armor, element)
	end
	-- the whole cut on one boss hit: armor (+level) + its resist vs the attack's element, capped (Config.GearDamageCut)
	function API.damageCut(plr, element)
		local d = Data[plr]
		if not d then
			return 0
		end
		local g = gearOf(d)
		return Config.GearDamageCut(g.Armor, plusOf(d, g.Armor), element)
	end
	-- the worn charm: effect, value (nil if none)
	function API.charm(plr)
		local d = Data[plr]
		if not d then
			return nil, 0
		end
		local g = gearOf(d)
		if g.Charm == "" then
			return nil, 0
		end
		return Config.GearCharmValue(g.Charm, plusOf(d, g.Charm))
	end
	function API.weaponMult(plr)
		local d = Data[plr]
		return d and Config.GearWeaponMult(plusOf(d, d.Weapon or "Bat")) or 1
	end

	-- ===== the Gear window =====
	GearFn.OnServerInvoke = function(plr, action, key)
		local d = Data[plr]
		if not d or type(action) ~= "string" then
			return nil
		end
		local g = gearOf(d)
		if action == "Get" then
			return state(plr)
		end
		if type(key) ~= "string" then
			return state(plr)
		end
		local info = Config.GearInfo(key)
		if action == "Equip" and info and owns(d, key) then
			if info.Slot == "Armor" then
				g.Armor = key
			elseif info.Slot == "Charm" then
				g.Charm = key
			elseif info.Slot == "Weapon" then
				d.Weapon = key
				Ctx.sync(plr)
				if Ctx.Bat and Ctx.Bat.refresh then
					pcall(Ctx.Bat.refresh, plr)
				end
			end
		elseif action == "Unequip" then
			if key == "Armor" then
				g.Armor = ""
			elseif key == "Charm" then
				g.Charm = ""
			end
		elseif action == "Upgrade" and info and owns(d, key) then
			local plus = plusOf(d, key)
			local cost = Config.GearUpgradeCost(plus)
			if not cost then
				notify(plr, "That's already +" .. G.MaxPlus .. "!", "hint")
			elseif g.Shards < cost then
				notify(plr, "Not enough shards: open more boxes - duplicates turn into shards 🔶", "hint")
			else
				g.Shards -= cost
				g.Own[key] = plus + 1
				GearEvent:FireClient(plr, "Upgraded", key, plus + 1)
			end
		end
		push(plr)
		return state(plr)
	end

	-- Studio only: ServerStorage.SH_Gear:Invoke(plr, "box"|"give"|"shards", arg) for tests
	if game:GetService("RunService"):IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_Gear"
		hook.OnInvoke = function(plr, what, arg)
			if what == "box" then
				return API.openBox(plr, arg or "VolcanoBox")
			elseif what == "give" then
				local r = grant(plr, arg)
				push(plr)
				return r
			elseif what == "shards" then
				gearOf(Data[plr]).Shards += tonumber(arg) or 100
				push(plr)
			elseif what == "boss" then
				API.bossWin(plr, arg or "Volcano")
			end
			return state(plr)
		end
		hook.Parent = game:GetService("ServerStorage")
	end

	-- ===== WORN GEAR (owner: "make armour look cool"): your armor ON your character (the UpperTorso; the Magma Crown on
	-- your head) and your charm floating by your shoulder (each player's game bobs + spins it - ClientUI). Claude Design
	-- models (tools/claude_design armor/ + charms/), data in GearModels; meshes made at runtime with
	-- CreateMeshPartAsync, so nothing lives in the place file.
	local GearModels = require(script.Parent:WaitForChild("GearModels"))
	local meshCache = {} -- [mesh..tex] = template MeshPart | false
	local function meshPart(spec)
		local k = spec.Mesh .. spec.Tex
		if meshCache[k] == nil then
			local ok, mp = pcall(function()
				return game:GetService("AssetService"):CreateMeshPartAsync(Content.fromUri(spec.Mesh))
			end)
			if ok and mp then
				mp.TextureID = spec.Tex
				mp.Material = spec.Glow and Enum.Material.Neon or Enum.Material.SmoothPlastic
				mp.Color = Color3.new(1, 1, 1)
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch, mp.Massless = false, false, false, false, true
				mp.CastShadow = not spec.Glow
				meshCache[k] = mp
			else
				warn("[Gear] worn gear mesh didn't load: " .. tostring(mp))
				meshCache[k] = false
			end
		end
		return meshCache[k] or nil
	end
	local worn = {} -- [plr] = "armorKey|charmKey|character" (what's on now)
	local gen = {} -- [plr] = build number (only the newest build is put on)
	local CHARM_AT = Vector3.new(0.75, 0.55, 0.35) -- (the gap past the arm, height over the shoulder, behind)
	local function build(model, key, char)
		local def = GearModels[key]
		if not def then
			return
		end
		local torso = char:FindFirstChild("UpperTorso") or char:FindFirstChild("Torso")
		local head = char:FindFirstChild("Head")
		-- s = the scale PER AXIS (owner: "something looks wrong" - a slim avatar's torso isn't the standard 2 x 1.6 x 1,
		-- and one uniform scale by its narrowest side sank the armor into the clothes): torso armor stretches to the
		-- torso's own width / height / depth; the crown + charms scale evenly
		local anchor, s
		if def.On == "Head" then
			if not head then
				return
			end
			local k = head.Size.Y / 1.2
			s = Vector3.new(k, k, k)
			anchor = head.CFrame * CFrame.new(0, head.Size.Y / 2 - 0.22 * k, 0)
		elseif def.On == "Torso" then
			if not torso then
				return
			end
			s = torso.Size / Vector3.new(2, 1.6, 1)
			anchor = torso.CFrame
		else -- Charm
			if not torso then
				return
			end
			s = Vector3.one
			-- (owner: "charm is going into my shoulder": out PAST the arm + the armor's shoulder pad - torso half
			-- width + the arm's width + a gap - and up over the shoulder, a little behind)
			local arm = char:FindFirstChild("RightUpperArm") or char:FindFirstChild("Right Arm")
			local armW = arm and arm.Size.X or 1
			anchor = torso.CFrame
				* CFrame.new(torso.Size.X / 2 + armW + CHARM_AT.X, torso.Size.Y / 2 + CHARM_AT.Y, CHARM_AT.Z)
		end
		local part0 = def.On == "Head" and head or torso
		for _, spec in ipairs(def.Parts) do
			local t = meshPart(spec)
			if t then
				local mp = t:Clone()
				mp.Name = spec.Name
				mp.Size = spec.Size * s
				-- (the meshes load turned 180 degrees round Y - hence the half turn, like the backpacks)
				local cf = anchor * CFrame.new(spec.Centre * s) * CFrame.Angles(0, math.pi, 0)
				if def.On == "Charm" then
					-- (a Weld, not a WeldConstraint: every player's game bobs + spins it by moving C0 - ClientUI)
					local wld = Instance.new("Weld")
					wld.Name = "CharmWeld"
					wld.Part0, wld.Part1 = part0, mp
					wld.C0 = part0.CFrame:ToObjectSpace(cf)
					wld:SetAttribute("BaseC0", wld.C0)
					wld:SetAttribute("Pivot", part0.CFrame:ToObjectSpace(anchor).Position)
					wld.Parent = mp
				else
					mp.CFrame = cf
					local wc = Instance.new("WeldConstraint")
					wc.Part0, wc.Part1 = part0, mp
					wc.Parent = mp
				end
				mp.Parent = model
				if spec.Glow then
					local l = Instance.new("PointLight")
					l.Color, l.Range, l.Brightness = Color3.fromRGB(255, 120, 40), 6, 0.8
					l.Parent = mp
				end
			end
		end
	end
	local function wear(plr, force)
		local d, char = Data[plr], plr.Character
		if not d or not char then
			return
		end
		local g = gearOf(d)
		local sig = g.Armor .. "|" .. g.Charm .. "|" .. tostring(char)
		if not force and worn[plr] == sig then
			return
		end
		worn[plr] = sig
		gen[plr] = (gen[plr] or 0) + 1
		local myGen = gen[plr]
		task.spawn(function() -- (the meshes may take a moment the first time)
			local built = {}
			for _, pair in ipairs({ { "GearArmor", g.Armor }, { "GearCharm", g.Charm } }) do
				if pair[2] ~= "" and GearModels[pair[2]] then
					local m = Instance.new("Model")
					m.Name = pair[1]
					m:SetAttribute("Gear", pair[2])
					build(m, pair[2], char)
					table.insert(built, m)
				end
			end
			-- (only the NEWEST build goes on: a quick swap - a box auto-wearing a piece, then Equip - started two
			-- builds at once and the older one used to win)
			if gen[plr] ~= myGen or plr.Character ~= char then
				for _, m in ipairs(built) do
					m:Destroy()
				end
				return
			end
			for _, n in ipairs({ "GearArmor", "GearCharm" }) do
				for _, old in ipairs(char:GetChildren()) do
					if old.Name == n then
						old:Destroy()
					end
				end
			end
			for _, m in ipairs(built) do
				m.Parent = char
			end
		end)
	end
	API.wear = wear
	local basePush = push
	push = function(plr)
		basePush(plr)
		wear(plr)
	end
	API.push = push

	Players.PlayerAdded:Connect(function(plr)
		plr.CharacterAdded:Connect(function(char)
			char:WaitForChild("UpperTorso", 10)
			char:WaitForChild("Head", 10)
			task.wait(0.5)
			wear(plr, true)
		end)
		task.delay(3, function()
			if plr.Parent then
				push(plr)
			end
		end)
	end)
	Players.PlayerRemoving:Connect(function(plr)
		worn[plr] = nil
		gen[plr] = nil
	end)
	return API
end
