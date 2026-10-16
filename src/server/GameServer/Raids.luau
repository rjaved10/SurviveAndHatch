-- =====================================================================
--  GUARDIAN RAIDS  (GameServer > Raids)
--  Every Config.RaidEvery seconds a stage's guardian wakes up HUGE in its stage and the whole server
--  fights it together. Tap ATTACK near it (RaidAttack): your pets fire at it, stronger pets hit
--  harder. It fights back with its stage's disaster (aimed strikes) and a ground SLAM shockwave:
--  dodge them (getting knocked back costs you attack time). Beat it within Config.RaidLength:
--  everyone who did damage gets cash (bigger share = more) + a sparkling Storm egg from that stage,
--  the top damage dealer a bonus egg. Run out of time: it escapes.
--    GameState: RaidNext, RaidAt (next one) / Raid (stage key), RaidEnds, RaidHP, RaidMax, RaidName,
--               RaidPos (Vector3, the boss) while it's on
--  API.startNow(stageKey?) / API.stop() for the admin panel.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local Deaths = require(script.Parent:WaitForChild("RaidDeaths"))(Ctx) -- (each boss dies its own way)
	local Moves = require(script.Parent:WaitForChild("RaidMoves"))(Ctx) -- (each boss's own special attack)
	-- (bosses with a KIT fight with their own moveset: 3 attacks, walking, phase 2 - see RaidKits)
	local Kits = require(script.Parent:WaitForChild("RaidKits"))(Ctx, Moves.kit)
	local GameState = Ctx.GameState
	local Data = Ctx.Data
	local rng = Random.new()
	local petDamageOf
	local powerOf -- (below: one weapon hit)
	local pickStage -- (below: which stage the next raid is in)
	local limbsOf -- (below: a v9 guardian's moving body parts)
	local AttackFn = Ctx.remote("RemoteFunction", "RaidAttack")
	local JoinEvent = Ctx.remote("RemoteEvent", "RaidJoin")
	local function now()
		return workspace:GetServerTimeNow()
	end
	local function rootOf(plr)
		return plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
	end
	local function tellAll(msg, kind)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.notify(plr, msg, kind)
		end
	end

	-- a player's hit (before the weapon): SPEED x pets x rebirths. Speed + weapon carry it; pets are a bonus.
	--   speed: speed^0.42 (20 speed = x3.5, 1M = x330, 5B = x11K, 50B = x30K)
	--   pets: x1 (none equipped) .. ~x3 (top pets): 1 + log10(1 + what your equipped pets earn per second) / 3
	--   rebirths: x the rebirth cash boost (+50% each)
	-- (so 4 players at 50B speed with Void Scythes beat the 1B Shadow King in ~2.5 min even with no pets)
	local function damageOf(plr)
		local d = Data[plr]
		if not d then
			return 1
		end
		local speedMult = math.max(d.Speed or 0, 10) ^ 0.42
		return math.max(1, math.floor(speedMult * petDamageOf(plr) * Config.RebirthCashMult(d.Rebirths)))
	end
	petDamageOf = function(plr) -- (the pet bonus: x1 .. ~x3)
		local d = Data[plr]
		if not d then
			return 1
		end
		local income = 0
		for _, id in ipairs(d.Equipped or {}) do
			for _, p in ipairs(d.Pets or {}) do
				if p.Id == id then
					local def = Config.GetPetDef(p.Name)
					if def then
						income += Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG or 1, p.Power)
					end
					break
				end
			end
		end
		return 1 + math.log10(1 + income) / 3
	end

	-- WOUNDS THAT STAY (Config.RaidKeepWounds: the Shadow King): if it escapes, the damage it
	-- took stays - the next raid on it in this server starts with only the health it had left
	local carried = {} -- [stageKey] = health left
	local raid = nil -- the live raid: { Stage, Boss, Root, Pos, HP, Max, Dmg = {[plr]=n}, Ends, LastHit = {} }

	local function setHP()
		if raid then
			GameState:SetAttribute("RaidHP", math.max(0, math.floor(raid.HP)))
		end
	end

	local function buildBoss(stage)
		local tmpl = ReplicatedStorage.V17Assets.Guardians:FindFirstChild(stage.Key)
		local m
		if tmpl then
			m = tmpl:Clone()
			for _, n in ipairs({ "Sleep", "Notice" }) do
				local sub = m:FindFirstChild(n)
				if sub then
					sub:Destroy()
				end
			end
		else
			m = Instance.new("Model")
			local p = Instance.new("Part")
			p.Name = "Root"
			p.Size = Vector3.new(12, 12, 12)
			p.Shape = Enum.PartType.Ball
			p.Material = Enum.Material.Neon
			p.Color = Color3.fromRGB(200, 40, 40)
			p.Parent = m
			m.PrimaryPart = p
		end
		m.Name = "RaidBoss"
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") then
				p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch = true, false, false, false
			end
		end
		m.PrimaryPart = m.PrimaryPart or m:FindFirstChild("Root") or m:FindFirstChildWhichIsA("BasePart", true)
		m:PivotTo(CFrame.new())
		-- (some guardians are scaled up in the place - the Shadow King x5.3: keep that, don't reset it to 1)
		m:ScaleTo(m:GetScale() * Config.RaidBossScale)
		local hl = Instance.new("Highlight")
		hl.Name = "HitFlash"
		hl.FillColor = Color3.new(1, 1, 1)
		hl.FillTransparency = 1
		hl.OutlineColor = Color3.fromRGB(255, 60, 60)
		hl.OutlineTransparency = 0.2
		hl.Parent = m
		return m
	end

	local function arenaPos(stage)
		-- a third of the way into the stage (or Config.RaidArenaDepth), in the middle of the lane
		local depth = (Config.RaidArenaDepth or {})[stage.Key] or 0.3
		return Vector3.new(0, 0, stage.Z0 - (stage.Z0 - stage.Z1) * depth)
	end

	-- the ground SLAM: a red ring fills in, then a shockwave throws everyone near it back
	-- in the raid's own stage (not the safe zone, not the stage next door): only they can be attacked
	local function inRaidStage(root, stage)
		local z = root.Position.Z
		return z < Config.SafeZoneZ and z <= stage.Z0 and z >= stage.Z1
	end

	local hurtRaider -- (set below: a raider loses raid HP)

	-- boss knockbacks never throw you out the FRONT of its stage (into the stage behind or the safe zone,
	-- which takes you out of the fight - owner: fix this): near the front edge (a fling carries up to ~85
	-- studs), a push toward it turns sideways and a little back into the stage instead
	local function stageKnock(r, plr, root, from, power, up)
		local front = math.min(r.Stage.Z0, Config.SafeZoneZ)
		local push = (root.Position - from) * Vector3.new(1, 0, 1)
		if push.Z > 0 and root.Position.Z > front - 90 then
			local side = Vector3.new(push.X, 0, 0)
			if side.Magnitude < 0.5 then
				side = Vector3.new(root.Position.X >= r.Pos.X and 1 or -1, 0, 0)
			end
			local dir = (side.Unit + Vector3.new(0, 0, -0.35)).Unit
			from = root.Position - dir * 5
		end
		Ctx.Hazards.knock(plr, from, power, up)
	end
	local function slam(pos, radius, stage)
		local ring = Instance.new("Part")
		ring.Name = "Warning"
		ring.Shape = Enum.PartType.Cylinder
		ring.Size = Vector3.new(0.25, radius * 2, radius * 2)
		ring.CFrame = CFrame.new(pos + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2)
		ring.Color = Color3.fromRGB(255, 40, 40)
		ring.Material = Enum.Material.Neon
		ring.Transparency = 0.6
		ring.Anchored, ring.CanCollide, ring.CanQuery, ring.CanTouch = true, false, false, false
		ring.Parent = workspace:FindFirstChild("Hazards") or workspace
		local fill = ring:Clone()
		fill.Name = "WarningFill"
		fill.Size = Vector3.new(0.27, 1, 1)
		fill.Transparency = 0.25
		fill.Parent = ring.Parent
		TweenService
			:Create(fill, TweenInfo.new(1.6, Enum.EasingStyle.Linear), { Size = ring.Size + Vector3.new(0.02, 0, 0) })
			:Play()
		task.wait(1.6)
		ring:Destroy()
		fill:Destroy()
		local wave = Instance.new("Part")
		wave.Shape = Enum.PartType.Cylinder
		wave.Size = Vector3.new(1.5, 4, 4)
		wave.CFrame = CFrame.new(pos + Vector3.new(0, 1, 0)) * CFrame.Angles(0, 0, math.pi / 2)
		wave.Color = Color3.fromRGB(255, 120, 80)
		wave.Material = Enum.Material.Neon
		wave.Transparency = 0.3
		wave.Anchored, wave.CanCollide, wave.CanQuery, wave.CanTouch = true, false, false, false
		wave.Parent = workspace
		TweenService
			:Create(wave, TweenInfo.new(0.4), { Size = Vector3.new(1.5, radius * 2.2, radius * 2.2), Transparency = 1 })
			:Play()
		game:GetService("Debris"):AddItem(wave, 0.45)
		Ctx.FxEvent:FireAllClients("Shake", 0.8, 0.35, pos)
		for _, plr in ipairs(Players:GetPlayers()) do
			local r = rootOf(plr)
			if
				r
				and inRaidStage(r, stage) -- (the safe zone / other stages are safe from the raid)
				and (r.Position * Vector3.new(1, 0, 1) - pos * Vector3.new(1, 0, 1)).Magnitude < radius
				and not (raid and raid.Safe and raid.Safe[plr] and os.clock() < raid.Safe[plr]) -- (just arrived)
			then
				Ctx.Hazards.knock(plr, pos, 75, 45)
				if hurtRaider then
					hurtRaider(plr, Config.RaidSlamDamage)
				end
			end
		end
	end

	local function kingslayer(plr, d)
		local first = not d.Kingslayer
		d.Kingslayer = true
		local def = Config.GetPetDef(Config.KingslayerPet)
		local owns = false
		for _, p in ipairs(d.Pets or {}) do
			if p.Name == Config.KingslayerPet then
				owns = true
				break
			end
		end
		if def and not owns then
			table.insert(d.Pets, {
				Id = d.NextPetId,
				Name = def.Name,
				Level = 1,
				XP = 0,
				KG = math.floor(rng:NextNumber(500, 1500) * 10) / 10,
				Gender = rng:NextNumber() < 0.5 and "M" or "F",
			})
			d.NextPetId += 1
			d.Index[def.Name] = true
		end
		if (Config.KingslayerBadgeId or 0) ~= 0 then
			task.spawn(pcall, function()
				game:GetService("BadgeService"):AwardBadge(plr.UserId, Config.KingslayerBadgeId)
			end)
		end
		if Ctx.updateTag then
			Ctx.updateTag(plr)
		end
		if first then
			tellAll("⚔️ " .. plr.DisplayName .. " is now a KINGSLAYER!", "legendary")
		end
		Ctx.notify(
			plr,
			"👑 KINGSLAYER! " .. (owns and "" or "The exclusive Shadow King pet is yours! ") .. "(name tag unlocked)",
			"legendary"
		)
	end

	-- JOINING PAYS: everyone who hit the boss gets RaidJoinSeconds of their own pets' income, win or not
	-- (fair at every level - a newbie next to an endgame player still gets something worth having)
	local function joinPay(r)
		for plr, n in pairs(r.Hits or {}) do
			local d = Data[plr]
			if d and plr.Parent and n > 0 then
				local inc = Ctx.PensApi and Ctx.PensApi.incomeOf and Ctx.PensApi.incomeOf(plr) or 0
				local cash = math.max(100, math.floor(inc * (Config.RaidJoinSeconds or 300)))
				d.Coins += cash
				Ctx.sync(plr)
				Ctx.notify(plr, "⚔️ Thanks for fighting! +$" .. Ctx.Format(cash), "good")
			end
		end
	end

	local function finish(won, wiped)
		if not raid then
			return
		end
		local r = raid
		raid = nil
		Moves.clear() -- (its special attack's warnings / pools / bombs go too)
		for plr in pairs(r.Reg or {}) do
			if plr.Parent then
				plr:SetAttribute("RaidHP", nil)
				plr:SetAttribute("RaidHPMax", nil)
				plr:SetAttribute("RaidPower", nil)
			end
		end
		local home = Ctx.Guardians and Ctx.Guardians.Guardians and Ctx.Guardians.Guardians[r.Stage.Key]
		if home and home.Model and home.Folder then
			home.Model.Parent = home.Folder
		end
		GameState:SetAttribute("Raid", nil)
		if Ctx.Nests and Ctx.Nests.setRaid then -- (the eggs come back)
			Ctx.Nests.setRaid(r.Stage.Key, false)
		end
		GameState:SetAttribute("RaidEnds", nil)
		GameState:SetAttribute("RaidPos", nil)
		local name = Config.RaidNames[r.Stage.Key] or "The guardian"
		joinPay(r)
		local keeps = (Config.RaidKeepWounds or {})[r.Stage.Key] == true
		if won then
			carried[r.Stage.Key] = nil
		elseif keeps and r.HP > 0 and r.HP < r.Max then
			carried[r.Stage.Key] = r.HP
		end
		if won then
			-- rewards by share of the damage
			local total, top, topD = 0, nil, 0
			for plr, dmg in pairs(r.Dmg) do
				total += dmg
				if dmg > topD and plr.Parent then
					top, topD = plr, dmg
				end
			end
			local egg = Config.Eggs[r.Stage.Egg]
			local base = egg and egg.Price or 1000
			local fighters = 0
			for _, dmg in pairs(r.Dmg) do
				if dmg > 0 then
					fighters += 1
				end
			end
			local minShare = math.min(Config.RaidMinShare or 0.1, 0.5 / math.max(fighters, 1))
			for plr, dmg in pairs(r.Dmg) do
				local d = Data[plr]
				if d and plr.Parent and dmg > 0 then
					local share = dmg / math.max(total, 1)
					-- (a weaker player next to a strong one can't reach the share, but 25+ hits is a real fight)
					local fought = share >= minShare or (r.Hits[plr] or 0) >= 25
					-- cash = minutes of YOUR OWN pets' income (it was the stage egg's price: the Shadow egg made a
					-- solo kill worth $75B). Real fighters: 5 + 15 x share minutes (solo kill = 20 min); a few
					-- taps: just their share of 20 min. The Shadow King pays x3.
					local inc = Ctx.PensApi and Ctx.PensApi.incomeOf and Ctx.PensApi.incomeOf(plr) or 0
					local minutes = fought and (5 + share * 15) or share * 20
					local cash = math.max(500, math.floor(inc * 60 * minutes * (r.Stage.Key == "Shadow" and 3 or 1)))
					d.Coins += cash
					local key = r.Stage.Egg .. "|Storm"
					-- the egg is for real fighters: a few taps on someone else's kill only earns your cash share
					local earned = plr == top or fought
					local eggs = plr == top and 2 or earned and 1 or 0
					if eggs > 0 then
						d.EggInv[key] = (d.EggInv[key] or 0) + eggs
					end
					-- the raid-only pet: a chance for the top damage dealer
					local def = plr == top and Config.GetPetDef(Config.RaidPet)
					if def and rng:NextNumber() < Config.RaidPetChance then
						local pet = {
							Id = d.NextPetId,
							Name = def.Name,
							Level = 1,
							XP = 0,
							KG = math.floor(rng:NextNumber(80, 300) * 10) / 10,
							Gender = rng:NextNumber() < 0.5 and "M" or "F",
						}
						d.NextPetId += 1
						d.Index[def.Name] = true
						table.insert(d.Pets, pet)
						tellAll("👑 " .. plr.DisplayName .. " got the raid-only " .. def.Name .. "!", "legendary")
					end
					-- KINGSLAYER (the 1B Shadow King fell): every real fighter gets the title, the badge and,
					-- the first time, the exclusive Shadow King pet
					if r.Stage.Key == "Shadow" and fought then
						kingslayer(plr, d)
					end
					Ctx.sync(plr)
					if eggs > 0 then
						Ctx.notify(
							plr,
							"⚔️ "
								.. name
								.. " defeated! You did "
								.. math.floor(share * 100 + 0.5)
								.. "%: +$"
								.. Ctx.Format(cash)
								.. " and "
								.. eggs
								.. " ⚡ Storm "
								.. (egg and egg.DisplayName or "Egg")
								.. (eggs > 1 and "s" or "")
								.. (plr == top and " (TOP DAMAGE!)" or ""),
							"legendary"
						)
					else
						Ctx.notify(
							plr,
							"⚔️ "
								.. name
								.. " defeated! You did "
								.. math.floor(share * 100 + 0.5)
								.. "%: +$"
								.. Ctx.Format(cash)
								.. ". Do at least "
								.. math.ceil(minShare * 100)
								.. "% of the damage to earn the ⚡ Storm egg!",
							"info"
						)
					end
				end
			end
			tellAll("⚔️ " .. name .. " was defeated by the server! 🎉", "legendary")
			for _, plr in ipairs(Players:GetPlayers()) do
				Ctx.FxEvent:FireClient(plr, "Sound", "Victory")
			end
		elseif keeps and carried[r.Stage.Key] then
			tellAll(
				(wiped and "☠️ Every raider was defeated! " or "💨 ")
					.. name
					.. " got away with "
					.. Ctx.Format(carried[r.Stage.Key])
					.. " / "
					.. Ctx.Format(r.Max)
					.. " HP - but its wounds stay! Finish it next raid.",
				"warn"
			)
		elseif wiped then
			-- (everyone who fought is still paid for fighting - see joinPay - so only the VICTORY loot is lost)
			tellAll("☠️ Every raider was defeated! " .. name .. " wins - no victory loot this time.", "warn")
		else
			tellAll("💨 " .. name .. " escaped! Hit it harder next time.", "warn")
		end
		-- beaten: its own death (GameServer > RaidDeaths); escaped: it fades away
		local boss = r.Boss
		if boss and won then
			-- DEATH CAM: everyone who fought (and anyone watching in that stage) gets a close-up of it
			local bcf, bext = boss:GetBoundingBox()
			local len = (Deaths.Length[r.Stage.Key] or 3.5)
			for _, plr in ipairs(Players:GetPlayers()) do
				local root = rootOf(plr)
				local watching = r.Reg[plr] or (root and inRaidStage(root, r.Stage))
				if watching then
					Ctx.FxEvent:FireClient(plr, "DeathCam", bcf.Position, math.max(bext.X, bext.Y, bext.Z), len + 0.6)
				end
			end
			Deaths.play(r.Stage.Key, boss, r.Pos.Y)
		elseif boss then
			for _, p in ipairs(boss:GetDescendants()) do
				if p:IsA("BasePart") then
					TweenService:Create(p, TweenInfo.new(0.8), { Transparency = 1 }):Play()
				end
			end
			game:GetService("Debris"):AddItem(boss, 0.9)
		end
	end

	-- ---------------- RAID HP ----------------
	-- joining the raid (in its stage near the boss, GO, or attacking) gives you raid HP
	local function register(plr)
		local r = raid
		if not r or r.Reg[plr] or r.Dead[plr] then
			return
		end
		r.Reg[plr] = true
		r.PHP[plr] = Config.RaidPlayerHP
		plr:SetAttribute("RaidPower", powerOf(plr)) -- (one weapon hit: shown on your raid HP bar)
		plr:SetAttribute("RaidHPMax", Config.RaidPlayerHP)
		plr:SetAttribute("RaidHP", Config.RaidPlayerHP)
	end
	-- every raider still in the server is defeated: the boss wins, nobody gets anything
	local function checkWipe()
		local r = raid
		if not r then
			return
		end
		local any, alive = false, false
		for plr in pairs(r.Reg) do
			if plr.Parent then
				any = true
				if not r.Dead[plr] then
					alive = true
				end
			end
		end
		if any and not alive then
			finish(false, true)
		end
	end
	hurtRaider = function(plr, amount)
		local r = raid
		if not r or not r.Reg[plr] or r.Dead[plr] or plr:GetAttribute("God") then
			return -- (admin God Mode: raids can't hurt you either)
		end
		if r.Safe and r.Safe[plr] and os.clock() < r.Safe[plr] then
			return -- (just arrived with GO!)
		end
		-- your weapon's SHIELD takes part of the hit (Item Shop: Config.Weapons)
		local w = Ctx.Bat and Ctx.Bat.weaponOf and Ctx.Bat.weaponOf(plr)
		amount = math.max(1, math.floor(amount * (1 - (w and w.Shield or 0)) + 0.5))
		local hp = math.max(0, (r.PHP[plr] or Config.RaidPlayerHP) - amount)
		r.PHP[plr] = hp
		plr:SetAttribute("RaidHP", hp)
		if hp > 0 then
			return
		end
		-- DEFEATED: you go down, then you're carried back to the hub - out of this raid
		r.Dead[plr] = true
		plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 4)) -- (anti-cheat: a game force)
		Ctx.FxEvent:FireClient(plr, "Ragdoll", Vector3.new(0, 40, 30), 2.5)
		Ctx.FxEvent:FireClient(plr, "Sound", "Death")
		Ctx.notify(plr, "☠️ You were defeated! You're out of this raid.", "warn")
		task.delay(2.6, function()
			if plr.Parent and plr.Character and Ctx.spawnCFrame then
				plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
				plr.Character:PivotTo(Ctx.spawnCFrame(plr))
			end
		end)
		checkWipe()
	end
	-- the boss's disaster strikes (Hazards) cost raid HP too
	Ctx.onAnyHit = function(plr, _kind, _pos, stage)
		local r = raid
		if r and stage and stage.Key == r.Stage.Key and r.Reg[plr] then
			hurtRaider(plr, Config.RaidStrikeDamage)
		end
	end

	local function start(key)
		finish(false)
		local stage = Config.StageIndex[key]
		if not stage then
			return
		end
		local pos = arenaPos(stage)
		-- the guardian leaves its nest: it IS the raid boss now (it comes back when the raid ends)
		local home = Ctx.Guardians and Ctx.Guardians.Guardians and Ctx.Guardians.Guardians[key]
		if home and home.Model then
			home.Model.Parent = nil
		end
		local boss = buildBoss(stage)
		local _, ext = boss:GetBoundingBox()
		-- stand it on the ground: its pivot isn't at its feet, so measure where its feet end up
		boss:PivotTo(CFrame.new(pos))
		local bcf, bext = boss:GetBoundingBox()
		local feet = (bcf.Position.Y - bext.Y / 2) - pos.Y
		boss:PivotTo(CFrame.new(pos - Vector3.new(0, feet, 0)))
		boss.Parent = workspace
		-- health: about a minute of everyone hitting it (at least a solid fight for one player)
		local hp = 0
		for _, plr in ipairs(Players:GetPlayers()) do
			-- your weapon counts too, but only its square root: a better weapon still kills faster
			-- (solo: the Bat ~30 s, the best weapons ~10 s) without making the boss a 3-second pushover
			local w = Ctx.Bat and Ctx.Bat.weaponOf and Ctx.Bat.weaponOf(plr)
			local st = w and Config.SwingStyles[w.Swing or "Bat"]
			local dps = w and (w.Damage or 1) * 0.55 / math.max(0.55, st and st.Dur or 0.55) or 1 -- (vs the Bat)
			hp += damageOf(plr) * 4 * 45 * 0.7 * math.sqrt(math.max(dps, 1))
		end
		hp = math.max(hp, 600 * stage.Index, (Config.RaidMinHP or {})[stage.Key] or 0)
		local full = hp
		local wounded = carried[stage.Key]
		if wounded then -- (it comes back still hurt from last time)
			hp = math.min(wounded, full)
		end
		raid = {
			Stage = stage,
			Boss = boss,
			Pos = pos,
			Lift = -feet,
			SlamR = math.max(18, math.max(bext.X, bext.Z) * 0.65), -- the slam ring grows with the boss
			Radius = math.max(bext.X, bext.Z) / 2, -- (how far its body reaches from its middle)
			HP = hp,
			Max = full,
			Dmg = {},
			Reg = {}, -- [plr] = true: joined this raid (has raid HP)
			PHP = {}, -- [plr] = raid HP left
			Dead = {}, -- [plr] = true: defeated, out of this raid
			Ends = now() + ((Config.RaidLengthFor or {})[key] or Config.RaidLength), -- (never runs into a night: clearOfNight)
			Last = {},
			Hits = {}, -- [plr] = how many times they hit it
			NextStrike = os.clock() + 3,
			NextSlam = os.clock() + 7,
			NextRoar = os.clock() + 1.5,
			NextSpecial = os.clock() + 10, -- its own signature move (RaidMoves)
			Limbs = limbsOf(boss), -- (v9 guardians: moving head / arms / legs, see raidPose)
			Anim = nil, -- { Kind = "Throw" | "Slam" | "Roar" | "Flinch", T0, Dur }
			Yaw = 0,
		}
		GameState:SetAttribute("Raid", key)
		if Ctx.Nests and Ctx.Nests.setRaid then -- (its stage's eggs vanish until the raid is over)
			Ctx.Nests.setRaid(key, true)
		end
		GameState:SetAttribute("RaidName", Config.RaidNames[key] or "Guardian")
		GameState:SetAttribute("RaidMax", math.floor(full))
		GameState:SetAttribute("RaidEnds", raid.Ends)
		GameState:SetAttribute("RaidPos", pos)
		setHP()
		tellAll(
			"⚔️ RAID! "
				.. (Config.RaidNames[key] or "A guardian")
				.. " is rampaging in "
				.. stage.Name
				.. "! Hit GO!"
				.. (
					wounded and ("  It's still wounded: " .. Ctx.Format(hp) .. " / " .. Ctx.Format(full) .. " HP!")
					or ""
				),
			"warn"
		)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
		end
	end

	-- ===================== HOW EACH GUARDIAN FIGHTS =====================
	-- Every boss has its own moves. A move is f(k, t) for k = 0..1 through it, returning
	-- lift, pitch (+ = nose down), roll, extra yaw, forward (studs toward its target), shake.
	-- Idle = how it stands about between attacks. Throw = when it fires its disaster at someone.
	-- Slam = the big ground attack (the red ring: the crash lands at k ~ 0.8). Roar = its taunt.
	local function sn(x)
		return math.sin(x)
	end
	local function ease(k)
		return 1 - (1 - math.clamp(k, 0, 1)) ^ 3
	end
	local M = {}
	-- generic pieces
	local function stomp(height, tiltBack)
		return function(k, t)
			if k < 0.7 then
				local q = ease(k / 0.7)
				return height * q, -tiltBack * q, sn(t * 30) * 0.02 * q, 0, 0, 0
			elseif k < 0.82 then
				local q = (k - 0.7) / 0.12
				return height * (1 - q) - 2 * q, -tiltBack + (tiltBack + 0.3) * q, 0, 0, 0, 0
			end
			local q = (k - 0.82) / 0.18
			return -2 * (1 - q), 0.3 * (1 - q), 0, 0, 0, 1.2 * (1 - q)
		end
	end
	local function lunge(dist, dip)
		return function(k)
			if k < 0.45 then
				local q = ease(k / 0.45)
				return 0.8 * q, -0.25 * q, 0, 0, -3 * q, 0
			end
			local q = (k - 0.45) / 0.55
			local out = sn(q * math.pi)
			return 0.8 * (1 - q), -0.25 + (0.25 + dip) * out, 0, 0, -3 * (1 - q) + dist * out, 0
		end
	end
	local function hurl(back)
		return function(k)
			if k < 0.55 then
				local q = sn(k / 0.55 * math.pi / 2)
				return 2 * q, -back * q, 0, 0, 0, 0
			end
			local q = (k - 0.55) / 0.45
			return 2 * (1 - q), -back + (back + 0.3) * sn(q * math.pi / 2) - 0.3 * q, 0, 0, 0, 0
		end
	end
	local function spin(turns, rise)
		return function(k)
			return rise * sn(k * math.pi), 0, 0, ease(k) * turns * math.pi * 2, 0, 0.2
		end
	end
	local function roar(back, shake)
		return function(k)
			local q = sn(k * math.pi)
			return 2.5 * q, -back * q, 0, 0, 0, shake * q
		end
	end

	-- ⛰️ Stone Golem: heavy, slow. Hurls a boulder overhand, GROUND-POUNDS with both fists.
	M.Meadow = {
		Idle = function(t)
			return math.abs(sn(t * 1.6)) * 0.6, 0, sn(t * 0.8) * 0.08, 0, 0, 0
		end,
		Throw = hurl(0.55),
		Slam = stomp(10, 0.35),
		Roar = function(k, t)
			local q = sn(k * math.pi)
			return 1.5 * q, -0.2 * q, sn(t * 14) * 0.15 * q, 0, 0, 0.8 * q -- beats its chest side to side
		end,
	}
	-- 🦂 Sand Scorpion: skitters side to side, STABS with its tail, BURROWS and bursts up.
	M.Desert = {
		Idle = function(t)
			return 0, 0.05, 0, sn(t * 3) * 0.2, 0, 0
		end,
		Throw = lunge(9, 0.5),
		Slam = function(k, t)
			if k < 0.6 then
				local q = ease(k / 0.6)
				return -14 * q, 0, sn(t * 25) * 0.1, 0, 0, 0.5 -- dives under the sand
			elseif k < 0.82 then
				return -14, 0, 0, 0, 0, 0.8
			end
			local q = (k - 0.82) / 0.18
			return -14 + 20 * sn(q * math.pi / 2) - 6 * q, -0.4 * (1 - q), 0, 0, 0, 1.5 * (1 - q)
		end,
		Roar = spin(1, 3),
	}
	-- 🧊 Blizzard Yeti: pounds its chest, LEAPS and lands with both fists.
	M.Frozen = {
		Idle = function(t)
			return math.abs(sn(t * 2.2)) * 0.8, 0, sn(t * 2.2) * 0.06, 0, 0, 0
		end,
		Throw = hurl(0.4),
		Slam = function(k, t)
			if k < 0.8 then
				local q = k / 0.8
				return 18 * sn(q * math.pi * 0.95), -0.3 * q, 0, 0, 4 * q, 0 -- a huge leap toward you
			end
			local q = (k - 0.8) / 0.2
			return -2 * (1 - q), 0.35 * (1 - q), 0, 0, 4, 1.4 * (1 - q)
		end,
		Roar = function(k, t)
			local q = sn(k * math.pi)
			return 2 * q, -0.35 * q, sn(t * 18) * 0.2 * q, 0, 0, 0.6 * q
		end,
	}
	-- 🦖 Fire T-Rex: stalks, CHOMPS forward, STOMPS the ground, huge roar.
	M.Volcano = {
		Idle = function(t)
			return math.abs(sn(t * 1.4)) * 0.5, 0.05 + sn(t * 1.4) * 0.05, 0, sn(t * 0.7) * 0.25, 0, 0
		end,
		Throw = lunge(11, 0.45),
		Slam = stomp(6, 0.5),
		Roar = roar(0.6, 0.9),
	}
	-- ⚡ Thunder Colossus: drifts, SWELLS and crackles, rises then CRASHES like a thunderclap.
	M.Storm = {
		Idle = function(t)
			return 3 + sn(t * 1.2) * 1.5, 0, sn(t * 0.9) * 0.08, t * 0.3, 0, 0.1
		end,
		Throw = function(k, t)
			local q = sn(k * math.pi)
			return 3 + 3 * q, -0.15 * q, 0, 0, 0, 0.6 * q -- swells up, crackling
		end,
		Slam = stomp(16, 0.1),
		Roar = spin(1.5, 5),
	}
	-- 👁️ Void Horror: floats, spins into a vortex, swallows the light and BLASTS.
	M.Cosmic = {
		Idle = function(t)
			return 3 + sn(t * 1.5) * 1.2, 0, sn(t * 1.1) * 0.12, t * 0.6, 0, 0
		end,
		Throw = spin(1, 2),
		Slam = function(k, t)
			if k < 0.8 then
				local q = ease(k / 0.8)
				return 3 + 10 * q, 0, 0, q * q * math.pi * 6, 0, 0.3 * q -- spins up faster and faster
			end
			local q = (k - 0.8) / 0.2
			return 13 * (1 - q), 0.2 * (1 - q), 0, math.pi * 6, 0, 1.5 * (1 - q)
		end,
		Roar = roar(0.3, 0.5),
	}
	-- 🐍 Venom Serpent: hypnotic sway, lightning-fast STRIKES, coils up and crashes down.
	M.Jungle = {
		Idle = function(t)
			return 0, 0, sn(t * 2) * 0.18, sn(t * 2) * 0.35, 0, 0
		end,
		Throw = lunge(13, 0.6),
		Slam = stomp(9, 0.5),
		Roar = function(k, t)
			local q = sn(k * math.pi)
			return 3 * q, -0.5 * q, sn(t * 20) * 0.1 * q, 0, 0, 0.3 * q -- rears back hissing
		end,
	}
	-- 🐙 Kraken: heaves like the tide, slaps a tentacle, rises out of the deep and crashes like a wave.
	M.Abyss = {
		Idle = function(t)
			return 1 + sn(t * 1.1) * 1.8, sn(t * 1.1) * 0.08, sn(t * 0.7) * 0.1, 0, 0, 0
		end,
		Throw = hurl(0.35),
		Slam = function(k, t)
			if k < 0.75 then
				local q = ease(k / 0.75)
				return 14 * q, -0.4 * q, 0, 0, -2 * q, 0
			end
			local q = (k - 0.75) / 0.25
			return 14 * (1 - q) - 2, -0.4 + 0.9 * sn(q * math.pi / 2), 0, 0, -2 + 8 * q, 1.2 * (1 - q)
		end,
		Roar = roar(0.4, 0.6),
	}
	-- 🍭 Gingerbread Titan: bouncy hops, swings its candy cane, BELLY-FLOPS.
	M.Candy = {
		Idle = function(t)
			return math.abs(sn(t * 3)) * 1.5, 0, sn(t * 3) * 0.1, 0, 0, 0
		end,
		Throw = function(k)
			local q = sn(k * math.pi)
			return 1 * q, 0, -0.6 * q, -0.8 * q, 0, 0 -- a big sideways candy-cane swing
		end,
		Slam = function(k, t)
			if k < 0.78 then
				local q = k / 0.78
				return 16 * sn(q * math.pi * 0.9), -0.2 * q, 0, 0, 3 * q, 0
			end
			local q = (k - 0.78) / 0.22
			return -1, 1.35 * (1 - q * 0.4), 0, 0, 3, 1.3 * (1 - q) -- flat on its face!
		end,
		Roar = spin(1, 4),
	}
	-- 💎 Crystal Golem: humming, PUNCHES a crystal at you, spins its crystals and smashes.
	M.Crystal = {
		Idle = function(t)
			return 1.5 + sn(t * 2) * 0.6, 0, sn(t * 9) * 0.02, 0, 0, 0.05
		end,
		Throw = lunge(7, 0.3),
		Slam = function(k, t)
			if k < 0.8 then
				local q = ease(k / 0.8)
				return 1.5 + 10 * q, -0.2 * q, 0, q * math.pi * 4, 0, 0.2 * q
			end
			local q = (k - 0.8) / 0.2
			return 11.5 * (1 - q), 0.3 * (1 - q), 0, math.pi * 4, 0, 1.4 * (1 - q)
		end,
		Roar = roar(0.3, 0.4),
	}
	-- ☢️ Mutant Beast: twitches and lurches, SWIPES with its huge arm, pounds the ground in a frenzy.
	M.Wasteland = {
		Idle = function(t)
			local tw = math.noise(t * 3, 7) * 0.2
			return math.abs(sn(t * 2.5)) * 0.4, 0.1 + tw, tw, tw, 0, 0
		end,
		Throw = function(k)
			local q = sn(k * math.pi)
			return 0.5 * q, 0.15 * q, 0.4 * q, 0.9 * q, 4 * q, 0 -- a big sideways swipe
		end,
		Slam = function(k, t)
			-- three frenzied pounds, the last one lands on the ring
			local beat = (k * 3) % 1
			return 3 * sn(beat * math.pi), 0.25 * sn(beat * math.pi), 0, 0, 0, 0.8 * (1 - beat)
		end,
		Roar = roar(0.5, 1),
	}
	-- 👑 Shadow King: glides, SWOOPS at you, rises into the sky and drops like an eclipse.
	M.Shadow = {
		Idle = function(t)
			return 3 + sn(t * 1.3) * 1.5, 0.05, sn(t * 0.8) * 0.05, 0, 0, 0
		end,
		Throw = function(k)
			local q = sn(k * math.pi)
			return 3 - 3 * q, 0.4 * q, 0, 0, 14 * q, 0 -- swoops down at you and back
		end,
		Slam = stomp(20, 0.2),
		Roar = function(k, t)
			local q = sn(k * math.pi)
			return 3 + 4 * q, -0.3 * q, 0, q * math.pi * 2, 0, 0.4 * q -- rises, cape whirling
		end,
	}
	local DUR = { Throw = 0.75, Slam = 2.1, Roar = 1.2, Flinch = 0.25 }

	-- LIMBS (v9 guardians): the boss's head / arms / legs / tail / tentacles move with what it's doing
	limbsOf = function(m)
		local list = {}
		local piv = m:GetPivot()
		for _, p in ipairs(m:GetDescendants()) do
			local limb = p:IsA("BasePart") and p:GetAttribute("Limb")
			local jl = limb and p:GetAttribute("Joint")
			if limb and typeof(jl) == "Vector3" then
				local rel = piv:ToObjectSpace(p.CFrame)
				table.insert(list, { Part = p, Limb = limb, Rel = rel, J = rel * (jl * Config.RaidBossScale) })
			end
		end
		return list
	end
	local function raidPose(r, t)
		local R = math.rad
		local P = {}
		local a = r.Anim
		local kind, k = a and a.Kind, a and math.clamp((t - a.T0) / a.Dur, 0, 1) or 0
		local sway = math.sin(t * 2.2)
		-- standing: arms sway, legs stamp, head bobs, tails / tentacles writhe
		P.ArmN = CFrame.Angles(R(-20) + R(12) * sway, 0, R(-10))
		P.ArmP = CFrame.Angles(R(-20) - R(12) * sway, 0, R(10))
		P.LegN = CFrame.Angles(R(-10) * math.max(0, math.sin(t * 3)), 0, 0)
		P.LegP = CFrame.Angles(R(-10) * math.max(0, -math.sin(t * 3)), 0, 0)
		P.Head = CFrame.Angles(R(4) * math.sin(t * 3.1), R(8) * math.sin(t * 1.1), 0)
		P.Tail = CFrame.Angles(0, R(22) * math.sin(t * 3.4), 0)
		P.TentN = CFrame.Angles(R(10) * math.sin(t * 2.6), 0, R(14) * math.sin(t * 1.9))
		P.TentP = CFrame.Angles(R(10) * math.sin(t * 2.6 + 1.5), 0, -R(14) * math.sin(t * 1.9 + 1))
		if r.Walk then -- WALKING: heavy strides, arms swinging the other way
			local g = r.Gait or 0
			P.LegN = CFrame.Angles(R(30) * math.sin(g), 0, 0)
			P.LegP = CFrame.Angles(R(-30) * math.sin(g), 0, 0)
			P.ArmN = CFrame.Angles(R(-20) - R(22) * math.sin(g), 0, R(-10))
			P.ArmP = CFrame.Angles(R(-20) + R(22) * math.sin(g), 0, R(10))
		end
		if kind == "Kit" and a.Pose then -- its own move (RaidKits): only the limbs it moves
			for limb, cf in pairs(a.Pose(k, t)) do
				P[limb] = cf
			end
		elseif r.SpecialBusy and not kind then -- doing its special: arms up, shaking with power
			local sh = math.sin(t * 28) * R(4)
			P.ArmN = CFrame.Angles(R(-140) + sh, 0, R(-30))
			P.ArmP = CFrame.Angles(R(-140) - sh, 0, R(30))
			P.Head = CFrame.Angles(R(-15), 0, 0)
		elseif kind == "Throw" then -- right arm winds back, then hurls
			local q = k < 0.5 and k / 0.5 or 1 - (k - 0.5) / 0.5
			local fwd = k < 0.5 and 0 or math.sin((k - 0.5) / 0.5 * math.pi)
			P.ArmP = CFrame.Angles(R(-170) * q + R(-60) * fwd, 0, R(15))
		elseif kind == "Slam" then -- both arms high, then SMASH down
			local up = k < 0.7 and math.sin(k / 0.7 * math.pi / 2) or 1 - (k - 0.7) / 0.3 * 1.4
			P.ArmN = CFrame.Angles(R(-170) * up, 0, R(-15))
			P.ArmP = CFrame.Angles(R(-170) * up, 0, R(15))
			P.Head = CFrame.Angles(R(-20) * math.max(0, up), 0, 0)
			P.LegN = CFrame.Angles(R(-25) * math.max(0, up), 0, 0)
		elseif kind == "Roar" then -- arms flung out, head thrown back
			local q = math.sin(k * math.pi)
			P.ArmN = CFrame.Angles(R(-40) * q, 0, R(-75) * q)
			P.ArmP = CFrame.Angles(R(-40) * q, 0, R(75) * q)
			P.Head = CFrame.Angles(R(-30) * q, 0, 0)
			P.Tail = CFrame.Angles(R(-20) * q, R(30) * math.sin(t * 9), 0)
		elseif kind == "Flinch" then
			P.Head = CFrame.Angles(R(-12) * math.sin(k * math.pi), 0, 0)
		end
		return P
	end
	local function poseLimbs(r, t)
		if not r.Limbs or #r.Limbs == 0 then
			return
		end
		local piv = r.Boss:GetPivot()
		local pose = raidPose(r, t)
		local parts, cfs = {}, {}
		for _, x in ipairs(r.Limbs) do
			local turn = pose[x.Limb]
			if turn and x.Part.Parent then
				table.insert(parts, x.Part)
				table.insert(cfs, piv * (CFrame.new(x.J) * turn * CFrame.new(-x.J) * x.Rel))
			end
		end
		workspace:BulkMoveTo(parts, cfs, Enum.BulkMoveMode.FireCFrameChanged)
	end

	-- the fight: the boss glares at the nearest raider and attacks, each in its own way
	RunService.Heartbeat:Connect(function()
		local r = raid
		if not r then
			return
		end
		if r.HP <= 0 then
			finish(true)
			return
		end
		if workspace:GetAttribute("Resetting") then
			-- night: the boss waits (raiders are sent home); its clock is paused too
			local dt = now() - (r.LastNow or now())
			r.LastNow = now()
			r.Ends += dt
			GameState:SetAttribute("RaidEnds", r.Ends)
			return
		end
		r.LastNow = now()
		if now() > r.Ends then
			finish(false)
			return
		end
		local t = os.clock()
		local near, nd = nil, 1e9
		local raiders = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			local root = rootOf(plr)
			if root then
				local d = (root.Position - r.Pos).Magnitude
				-- a raider = out in the stage near the boss (never someone standing in the safe zone). Measured
				-- from its EDGE: the Shadow King is ~125 studs wide, so a fixed range from its middle left
				-- people standing right in front of it (or just knocked back) out of the fight
				local flat = ((root.Position - r.Pos) * Vector3.new(1, 0, 1)).Magnitude - (r.Radius or 0)
				if flat < Config.RaidRange * 1.6 and inRaidStage(root, r.Stage) and not r.Dead[plr] then
					table.insert(raiders, plr)
					register(plr)
				end
				if d < nd then
					near, nd = root, d
				end
			end
		end
		-- WALKING (RaidKits): it strides to its spot, facing where it's going
		if r.Walk then
			local w = r.Walk
			local k = math.clamp((t - w.T0) / math.max(w.Dur, 0.01), 0, 1)
			r.Pos = w.From:Lerp(w.To, k)
			r.Gait = (r.Gait or 0) + (1 / 60) * 7
			if k >= 1 then
				r.Walk = nil
				GameState:SetAttribute("RaidPos", r.Pos)
			elseif t - (r.PosSent or 0) > 0.25 then
				r.PosSent = t
				GameState:SetAttribute("RaidPos", r.Pos)
			end
		end
		local look = near and (near.Position - r.Pos) * Vector3.new(1, 0, 1) or Vector3.new(0, 0, 1)
		if r.FaceAt then
			look = (r.FaceAt - r.Pos) * Vector3.new(1, 0, 1)
		elseif r.Walk then
			look = (r.Walk.To - r.Walk.From) * Vector3.new(1, 0, 1)
		end
		if look.Magnitude < 0.1 then
			look = Vector3.new(0, 0, 1)
		end
		-- turn toward the nearest raider smoothly
		local want = math.atan2(-look.X, -look.Z) + math.pi
		local dyaw = (want - r.Yaw + math.pi) % (math.pi * 2) - math.pi
		r.Yaw += dyaw * 0.08
		local moves = M[r.Stage.Key] or M.Volcano
		local lift, pitch, roll, yawX, fwd, shake = moves.Idle(t)
		local a = r.Anim
		if a then
			local k = (t - a.T0) / a.Dur
			if k >= 1 then
				r.Anim = nil
			elseif a.Kind == "Flinch" then
				pitch = pitch - 0.12 * math.sin(k * math.pi)
				shake = 0.3 * (1 - k)
			elseif a.Root then -- its own move (RaidKits)
				lift, pitch, roll, yawX, fwd, shake = a.Root(k, t)
			else
				local l2, p2, r2, y2, f2, s2 = moves[a.Kind](k, t)
				lift, pitch, roll, yawX, fwd, shake = l2, p2, r2, y2, f2, s2
			end
		end
		if r.Walk and not a then -- each heavy step bobs it up and rolls it side to side
			lift += math.abs(math.sin(r.Gait or 0)) * 1.4
			roll += math.sin(r.Gait or 0) * 0.05
		end
		-- SHOVED by a hit: knocked back fast, then it leans back in (0.25 s)
		local shove = Vector3.zero
		if r.Shove then
			local k = (t - r.Shove.T0) / 0.25
			if k >= 1 then
				r.Shove = nil
			else
				local amt = k < 0.2 and k / 0.2 or 1 - (k - 0.2) / 0.8
				shove = r.Shove.Dir * r.Shove.Amt * amt
			end
		end
		local face = CFrame.Angles(0, r.Yaw, 0)
		local wob = shake > 0 and Vector3.new(math.sin(t * 61), math.sin(t * 47) * 0.4, math.cos(t * 53)) * shake
			or Vector3.zero
		r.Boss:PivotTo(
			CFrame.new(r.Pos + Vector3.new(0, r.Lift + lift, 0) + -face.LookVector * fwd + wob + shove)
				* face
				* CFrame.Angles(0, yawX, 0)
				* CFrame.Angles(pitch, 0, roll)
		)
		-- its moves (dips, tilts, slams) must never push it through the floor: lift it back up
		do
			local cf, size = r.Boss:GetBoundingBox()
			local bottom = cf.Position.Y - size.Y / 2
			if bottom < r.Pos.Y then
				r.Boss:PivotTo(r.Boss:GetPivot() + Vector3.new(0, r.Pos.Y - bottom, 0))
			end
		end
		poseLimbs(r, t)
		if Kits.has(r.Stage.Key) then
			r.KitDeps = r.KitDeps
				or {
					hurt = function(plr, dmg)
						local root = rootOf(plr)
						if raid == r and hurtRaider and root and not Kits.inSafe(root.Position) then
							hurtRaider(plr, dmg)
						end
					end,
					knock = function(plr, from, power, up)
						local root = rootOf(plr)
						if
							raid == r
							and root
							and not Kits.inSafe(root.Position)
							and not (r.Safe and r.Safe[plr] and os.clock() < r.Safe[plr])
						then
							stageKnock(r, plr, root, from, power, up)
						end
					end,
					live = function()
						return raid == r and not workspace:GetAttribute("Resetting")
					end,
					notify = Ctx.notify,
					fx = function(...)
						Ctx.FxEvent:FireAllClients(...)
					end,
					sound = function(rr, name)
						if Ctx.Hazards and Ctx.Hazards.stageSound then
							Ctx.Hazards.stageSound(rr.Stage, name)
						end
					end,
				}
			Kits.tick(r, raiders, t, r.KitDeps)
			return
		end
		if #raiders > 0 and t >= r.NextStrike then
			-- its disaster, aimed where someone is running
			r.NextStrike = t + math.max(0.45, 1.3 - #raiders * 0.1)
			local victim = raiders[rng:NextInteger(1, #raiders)]
			local root = rootOf(victim)
			-- the stage's own disaster (Meadow: boulders, Desert: tornadoes...); area-wide ones
			-- (sandstorm, black hole) can't be aimed, so it uses the stage's next one
			local kind = "Meteor"
			for _, k in ipairs(r.Stage.Disasters) do
				if k ~= "Sandstorm" and k ~= "BlackHole" and Ctx.Hazards.Kinds[k] then
					kind = k
					break
				end
			end
			local fn = Ctx.Hazards.Kinds[kind] or Ctx.Hazards.Kinds.Meteor
			if root and fn then
				if not r.Anim then
					r.Anim = { Kind = "Throw", T0 = t, Dur = DUR.Throw }
				end
				local tgt = root.Position * Vector3.new(1, 0, 1)
					+ root.AssemblyLinearVelocity * Vector3.new(1, 0, 1) * 0.9
				-- (the victim too: a raid tornado hunts THEM instead of wandering off)
				task.delay(0.35, fn, r.Stage, tgt, nil, victim) -- it lands as the boss attacks
			end
		end
		-- ITS SPECIAL MOVE (RaidMoves): every boss its own, warned on the ground first. The Shadow King uses
		-- his more often, and below half HP both of his at once
		if #raiders > 0 and t >= r.NextSpecial and not r.SpecialBusy then
			r.NextSpecial = t + (r.Stage.Key == "Shadow" and 9 or 12)
			r.NextStrike = t + 4 -- (the strikes + slam hold off while it does its move)
			r.NextSlam = math.max(r.NextSlam, t + 6)
			r.Anim = { Kind = "Roar", T0 = t, Dur = DUR.Roar }
			r.SpecialBusy = true
			local list = table.clone(raiders)
			task.spawn(function()
				Moves.run(r, list, {
					hurt = function(plr, dmg)
						if raid == r and hurtRaider then
							hurtRaider(plr, dmg)
						end
					end,
					knock = function(plr, from, power, up)
						local root = rootOf(plr)
						if raid == r and root and not (r.Safe and r.Safe[plr] and os.clock() < r.Safe[plr]) then
							stageKnock(r, plr, root, from, power, up)
						end
					end,
					live = function()
						return raid == r and not workspace:GetAttribute("Resetting")
					end,
				})
				r.SpecialBusy = nil
			end)
		end
		if #raiders > 0 and t >= r.NextSlam then
			r.NextSlam = t + 8
			r.Anim = { Kind = "Slam", T0 = t, Dur = DUR.Slam } -- (the crash lands as the ring fills)
			r.NextStrike = t + 2.4
			task.spawn(slam, r.Pos, r.SlamR, r.Stage)
		end
		if t >= r.NextRoar and not r.Anim then
			r.NextRoar = t + rng:NextNumber(5, 8)
			r.Anim = { Kind = "Roar", T0 = t, Dur = DUR.Roar }
			Ctx.FxEvent:FireAllClients("Shake", 0.4, 0.6, r.Pos)
		end
	end)

	-- tap ATTACK: returns the damage you did (or nil)
	-- HIT IT WITH YOUR BAT (GameServer > Bat calls API.batHit on every swing): stand next to the boss
	-- and swing. One bat hit = BAT_MULT x your power (a swing is slower than the old ATTACK taps).
	local BAT_MULT = 2.2
	local BAT_REACH = 8 -- studs from the boss's side
	powerOf = function(plr)
		local w = Ctx.Bat and Ctx.Bat.weaponOf and Ctx.Bat.weaponOf(plr)
		return math.floor(damageOf(plr) * BAT_MULT * (w and w.Damage or 1)) -- (x your weapon: Item Shop)
	end
	function API.batHit(plr)
		local r = raid
		local root = rootOf(plr)
		-- (the raid is paused during the night reset: the boss can't fight back, so no hits either)
		if not r or not root or r.HP <= 0 or workspace:GetAttribute("Resetting") then
			return nil
		end
		if not inRaidStage(root, r.Stage) or r.Dead[plr] then
			return nil -- (you fight it from inside its stage; defeated = out of this raid)
		end
		local bcf, ext = r.Boss:GetBoundingBox()
		local gap = ((root.Position - bcf.Position) * Vector3.new(1, 0, 1)).Magnitude - math.max(ext.X, ext.Z) / 2
		if gap > BAT_REACH then
			return nil -- (too far: walk up to it)
		end
		register(plr)
		local t = os.clock()
		local dmg = powerOf(plr)
		plr:SetAttribute("RaidPower", dmg)
		r.Hits[plr] = (r.Hits[plr] or 0) + 1
		if rng:NextNumber() < 0.1 then
			dmg *= 2 -- critical hit!
		end
		-- a boss BELOW your stage: each hit is capped at 2% of its health, so a strong player can't
		-- one-shot it before the newer players there get their hits in (it still dies in ~50 of your hits)
		local d = Data[plr]
		local mine = 1
		for i, st in ipairs(Config.Stages) do
			if (d and d.Speed or 0) >= (st.Speed or 0) then
				mine = i
			end
		end
		if mine > r.Stage.Index then
			dmg = math.min(dmg, math.max(1, math.ceil(r.Max * 0.02)))
		end
		local crit = dmg > powerOf(plr) * 1.5
		r.HP -= dmg
		r.Dmg[plr] = (r.Dmg[plr] or 0) + dmg
		setHP()
		-- HIT FEEL (owner: "hits feel like nothing"): which way the blow went and where it landed (the hitter's
		-- client flashes / shakes / sparks / bounces off it: ClientFX "RaidHit"), and the boss is SHOVED back
		local toBoss = (bcf.Position - root.Position) * Vector3.new(1, 0, 1)
		local dir = toBoss.Magnitude > 0.1 and toBoss.Unit or root.CFrame.LookVector
		local hitPos = root.Position + dir * (math.max(gap, 0) + 1.5) + Vector3.new(0, 1, 0)
		if t - (r.Shove and r.Shove.T0 or 0) > 0.12 then
			r.Shove = { Dir = dir, T0 = t, Amt = (crit and 3.2 or 1.8) * math.sqrt(math.max(1, (r.Radius or 8) / 12)) }
		end
		-- (the bounce back off the boss is a game force, not cheating)
		plr:SetAttribute("ACGrace", math.max(plr:GetAttribute("ACGrace") or 0, workspace:GetServerTimeNow() + 0.8))
		if not r.Anim then
			r.Anim = { Kind = "Flinch", T0 = t, Dur = DUR.Flinch }
		end
		local hl = r.Boss:FindFirstChild("HitFlash")
		if hl and t - (r.LastFlash or 0) > 0.15 then
			r.LastFlash = t
			hl.FillTransparency = 0.5
			task.delay(0.08, function()
				if hl.Parent then
					hl.FillTransparency = 1
				end
			end)
		end
		Ctx.FxEvent:FireClient(plr, "RaidHit", dmg, hitPos, dir, crit)
		return dmg
	end
	-- (the old ATTACK button: gone - the bat does it now)
	AttackFn.OnServerInvoke = function()
		return nil
	end

	-- GO!: hop to the arena (not while carrying an egg)
	JoinEvent.OnServerEvent:Connect(function(plr)
		local r = raid
		if not r or not plr.Character or (Ctx.isCarrying and Ctx.isCarrying(plr)) then
			return
		end
		if workspace:GetAttribute("Resetting") then
			Ctx.notify(plr, "🌙 The raid is paused for the night - GO! comes back when the eggs reset.", "hint")
			return -- (not through the night wall)
		end
		if r.Dead[plr] then
			Ctx.notify(plr, "You were defeated in this raid - wait for the next one!", "warn")
			return
		end
		register(plr)
		plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
		-- a moment to land: nothing in the raid hurts or flings you for 2.5 s after GO! (you used to land in the
		-- boss's red circles and get thrown back to the hub before you could move)
		r.Safe = r.Safe or {}
		r.Safe[plr] = os.clock() + 2.5
		plr:SetAttribute("FreedAt", os.clock() + 1.3) -- (Hazards.hitPlayer: no strike hits for 2.5 s)
		-- (in front of the boss's EDGE: a fixed 40 from its middle put you inside the 87-stud-deep Shadow King)
		-- and FACING it (you used to arrive looking back at the hub)
		local front = math.max(40, (r.Radius or 0) + 25)
		local at = r.Pos + Vector3.new(rng:NextNumber(-12, 12), 4, front)
		-- (in front of it is the safe zone when it stands near the stage's start - the Meadow golem: you landed
		-- out of the fight. Then you land beside it, inside the stage)
		if at.Z > Config.SafeZoneZ - 8 then
			local side = rng:NextNumber() < 0.5 and -1 or 1
			at = r.Pos + Vector3.new(side * ((r.Radius or 0) + 18), 4, -6)
		end
		plr.Character:PivotTo(CFrame.lookAt(at, Vector3.new(r.Pos.X, at.Y, r.Pos.Z)))
	end)
	Players.PlayerRemoving:Connect(function(plr)
		if raid then
			raid.Last[plr] = nil
			if raid.Reg[plr] then
				raid.Reg[plr], raid.PHP[plr], raid.Dead[plr] = nil, nil, nil
				checkWipe()
			end
		end
	end)

	-- Studio only: ServerStorage.SH_RaidMove:Invoke() = the live boss does its special move right now
	if RunService:IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_RaidMove"
		hook.OnInvoke = function()
			if not raid then
				return false
			end
			raid.NextSpecial = 0
			return Moves.name(raid.Stage.Key)
		end
		hook.Parent = game:GetService("ServerStorage")
		-- SH_RaidKit:Invoke("Phase2") = drop it to 45% health; :Invoke(attackName) = that attack next;
		-- :Invoke() = what it's doing ({ Phase2, Busy, Last, Attacks })
		local kitHook = Instance.new("BindableFunction")
		kitHook.Name = "SH_RaidKit"
		kitHook.OnInvoke = function(what)
			if not raid then
				return false
			end
			if what == "Phase2" then
				raid.HP = math.min(raid.HP, raid.Max * 0.45)
			elseif what then
				return Kits.force(raid, what)
			end
			return {
				Phase2 = raid.Phase2 == true,
				Busy = raid.KitBusy == true,
				Last = raid.KitLast,
				Attacks = Kits.names(raid.Stage.Key),
			}
		end
		kitHook.Parent = game:GetService("ServerStorage")
	end

	-- the schedule
	local wake = Instance.new("BindableEvent")
	local pending
	local function waitUntil(tEnd)
		local woke = false
		local c = wake.Event:Connect(function()
			woke = true
		end)
		while not woke and now() < tEnd do
			local dt = task.wait(math.min(1, tEnd - now()))
			if workspace:GetAttribute("Resetting") then -- night: the countdown stops
				tEnd += dt
				if GameState:GetAttribute("RaidAt") then
					GameState:SetAttribute("RaidAt", GameState:GetAttribute("RaidAt") + dt)
				end
			end
		end
		c:Disconnect()
		return woke
	end
	function API.startNow(key)
		if raid then
			start(key or raid.Stage.Key) -- swap straight to the new one
			return
		end
		pending = key or GameState:GetAttribute("RaidNext")
		wake:Fire()
	end
	function API.stop()
		finish(false) -- (the schedule carries on to the next one)
	end
	-- Studio only: ServerStorage.SH_TestDeath:Invoke(stageKey) = build that boss in its arena and kill it
	if RunService:IsStudio() then
		local hook = Instance.new("BindableFunction")
		hook.Name = "SH_TestDeath"
		hook.OnInvoke = function(key)
			local stage = Config.StageIndex[key]
			if not stage then
				return false
			end
			local boss = buildBoss(stage)
			local pos = arenaPos(stage)
			boss:PivotTo(CFrame.new(pos))
			local bcf, bext = boss:GetBoundingBox()
			boss:PivotTo(CFrame.new(pos - Vector3.new(0, (bcf.Position.Y - bext.Y / 2) - pos.Y, 0)))
			boss.Parent = workspace
			task.wait(0.5)
			Deaths.play(key, boss, pos.Y)
			return true
		end
		hook.Parent = game:GetService("ServerStorage")
	end
	function API.isLive()
		return raid ~= nil
	end
	-- a raid never overlaps a night: if it would still be on when the eggs reset, it starts right
	-- after that night instead (nights come every DayLength + ResetLength seconds)
	-- WHICH STAGE: the one most players in this server have reached (by speed), so raids are winnable
	-- for the people actually here; 30% of the time one random player's own stage, for variety.
	-- (the Shadow King only comes when the players here have reached the Shadow stage)
	local function stageOfPlayer(plr)
		local d = Data[plr]
		local sp = d and d.Speed or 0
		local best = 1
		for i, st in ipairs(Config.Stages) do
			if sp >= (st.Speed or 0) then
				best = i
			end
		end
		return best
	end
	function pickStage()
		local list = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			if Data[plr] then
				table.insert(list, stageOfPlayer(plr))
			end
		end
		if #list == 0 then
			return Config.Stages[rng:NextInteger(1, #Config.Stages)].Key
		end
		table.sort(list)
		local i = rng:NextNumber() < 0.3 and list[rng:NextInteger(1, #list)] or list[math.ceil(#list / 2)]
		return Config.Stages[i].Key
	end
	local function lengthOf(key)
		return (Config.RaidLengthFor or {})[key] or Config.RaidLength
	end
	local function clearOfNight(at, key)
		local nightAt = GameState:GetAttribute("DayEnds")
		if type(nightAt) ~= "number" then
			return at
		end
		local cycle = Config.DayLength + Config.ResetLength
		while nightAt + Config.ResetLength < at do
			nightAt += cycle
		end
		if at < nightAt + Config.ResetLength and at + lengthOf(key) + 5 > nightAt then -- (its own length: the Shadow King's is longer)
			return nightAt + Config.ResetLength + 3
		end
		return at
	end
	API.clearOfNight = clearOfNight

	task.spawn(function()
		task.wait(5)
		while true do
			local key = pickStage()
			local at = clearOfNight(now() + Config.RaidEvery, key)
			GameState:SetAttribute("RaidNext", key)
			GameState:SetAttribute("RaidAt", at)
			local woke = waitUntil(at - Config.RaidWarn)
			if not woke then
				tellAll(
					"⚔️ RAID in 1 minute: "
						.. (Config.RaidNames[key] or "a guardian")
						.. " is waking up in "
						.. Config.StageIndex[key].Name
						.. "!",
					"warn"
				)
				woke = waitUntil(at)
			end
			if pending then
				key, pending = pending, nil
			elseif not woke then
				-- last check (nights pause the countdown, so the start can drift): still clear of the night?
				local later = clearOfNight(now(), key)
				if later > now() + 1 then
					GameState:SetAttribute("RaidAt", later)
					waitUntil(later)
				end
			end
			GameState:SetAttribute("RaidNext", nil)
			GameState:SetAttribute("RaidAt", nil)
			start(key)
			while raid do
				task.wait(0.5)
			end
		end
	end)
	return API
end
