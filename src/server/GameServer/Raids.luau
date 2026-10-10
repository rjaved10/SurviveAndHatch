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
	local GameState = Ctx.GameState
	local Data = Ctx.Data
	local rng = Random.new()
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

	-- a player's hit: 10 + the square root of what their pen pets earn per second (x2)
	local function damageOf(plr)
		local d = Data[plr]
		if not d then
			return 10
		end
		local income = 0
		for _, id in ipairs(d.Equipped or {}) do
			for _, p in ipairs(d.Pets or {}) do
				if p.Id == id then
					local def = Config.GetPetDef(p.Name)
					if def then
						income += Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG or 1)
					end
					break
				end
			end
		end
		return math.floor(10 + math.sqrt(income) * 2)
	end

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
		m:ScaleTo(Config.RaidBossScale)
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
		-- a third of the way into the stage, in the middle of the lane
		return Vector3.new(0, 0, stage.Z0 - (stage.Z0 - stage.Z1) * 0.3)
	end

	-- the ground SLAM: a red ring fills in, then a shockwave throws everyone near it back
	local function slam(pos, radius)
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
			if r and (r.Position * Vector3.new(1, 0, 1) - pos * Vector3.new(1, 0, 1)).Magnitude < radius then
				Ctx.Hazards.knock(plr, pos, 75, 45)
			end
		end
	end

	local function finish(won)
		if not raid then
			return
		end
		local r = raid
		raid = nil
		GameState:SetAttribute("Raid", nil)
		GameState:SetAttribute("RaidEnds", nil)
		GameState:SetAttribute("RaidPos", nil)
		local name = Config.RaidNames[r.Stage.Key] or "The guardian"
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
			for plr, dmg in pairs(r.Dmg) do
				local d = Data[plr]
				if d and plr.Parent and dmg > 0 then
					local share = dmg / math.max(total, 1)
					local cash = math.floor(base * (0.5 + share * 2.5)) -- solo kill = 3x the egg price
					d.Coins += cash
					local key = r.Stage.Egg .. "|Storm"
					local eggs = plr == top and 2 or 1
					d.EggInv[key] = (d.EggInv[key] or 0) + eggs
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
					Ctx.sync(plr)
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
				end
			end
			tellAll("⚔️ " .. name .. " was defeated by the server! 🎉", "legendary")
			for _, plr in ipairs(Players:GetPlayers()) do
				Ctx.FxEvent:FireClient(plr, "Sound", "Survive")
			end
		else
			tellAll("💨 " .. name .. " escaped! Hit it harder next time.", "warn")
		end
		-- the boss bursts apart / flies off
		local boss = r.Boss
		if boss then
			for _, p in ipairs(boss:GetDescendants()) do
				if p:IsA("BasePart") then
					TweenService:Create(p, TweenInfo.new(0.8), { Transparency = 1 }):Play()
				end
			end
			game:GetService("Debris"):AddItem(boss, 0.9)
		end
	end

	local function start(key)
		finish(false)
		local stage = Config.StageIndex[key]
		if not stage then
			return
		end
		local pos = arenaPos(stage)
		local boss = buildBoss(stage)
		local _, ext = boss:GetBoundingBox()
		boss:PivotTo(CFrame.new(pos + Vector3.new(0, ext.Y / 2, 0)))
		boss.Parent = workspace
		-- health: about a minute of everyone hitting it (at least a solid fight for one player)
		local hp = 0
		for _, plr in ipairs(Players:GetPlayers()) do
			hp += damageOf(plr) * 4 * 45 * 0.7
		end
		hp = math.max(hp, 600 * stage.Index)
		raid = {
			Stage = stage,
			Boss = boss,
			Pos = pos,
			Lift = ext.Y / 2,
			HP = hp,
			Max = hp,
			Dmg = {},
			Ends = now() + Config.RaidLength,
			Last = {},
			NextStrike = os.clock() + 3,
			NextSlam = os.clock() + 7,
		}
		GameState:SetAttribute("Raid", key)
		GameState:SetAttribute("RaidName", Config.RaidNames[key] or "Guardian")
		GameState:SetAttribute("RaidMax", math.floor(hp))
		GameState:SetAttribute("RaidEnds", raid.Ends)
		GameState:SetAttribute("RaidPos", pos)
		setHP()
		tellAll(
			"⚔️ RAID! "
				.. (Config.RaidNames[key] or "A guardian")
				.. " is rampaging in "
				.. stage.Name
				.. "! Tap GO!",
			"warn"
		)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
		end
	end

	-- the fight: the boss bobs, glares at the nearest raider and attacks
	RunService.Heartbeat:Connect(function()
		local r = raid
		if not r then
			return
		end
		if r.HP <= 0 then
			finish(true)
			return
		end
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
				if d < Config.RaidRange * 1.6 then
					table.insert(raiders, plr)
				end
				if d < nd then
					near, nd = root, d
				end
			end
		end
		local look = near and (near.Position - r.Pos) * Vector3.new(1, 0, 1) or Vector3.new(0, 0, 1)
		if look.Magnitude < 0.1 then
			look = Vector3.new(0, 0, 1)
		end
		local yaw = math.atan2(-look.X, -look.Z) + math.pi
		r.Boss:PivotTo(
			CFrame.new(r.Pos + Vector3.new(0, r.Lift + 2 + math.sin(t * 2) * 1.5, 0)) * CFrame.Angles(0, yaw, 0)
		)
		if #raiders > 0 and t >= r.NextStrike then
			-- its disaster, aimed where someone is running
			r.NextStrike = t + math.max(0.45, 1.3 - #raiders * 0.1)
			local victim = raiders[rng:NextInteger(1, #raiders)]
			local root = rootOf(victim)
			local kind = r.Stage.Disasters[1]
			kind = (kind == "Sandstorm" or kind == "BlackHole" or kind == "Boulder") and "Meteor" or kind
			local fn = Ctx.Hazards.Kinds[kind] or Ctx.Hazards.Kinds.Meteor
			if root and fn then
				local tgt = root.Position * Vector3.new(1, 0, 1)
					+ root.AssemblyLinearVelocity * Vector3.new(1, 0, 1) * 0.9
				task.spawn(fn, r.Stage, tgt)
			end
		end
		if #raiders > 0 and t >= r.NextSlam then
			r.NextSlam = t + 8
			task.spawn(slam, r.Pos, 30)
		end
	end)

	-- tap ATTACK: returns the damage you did (or nil)
	AttackFn.OnServerInvoke = function(plr)
		local r = raid
		local root = rootOf(plr)
		if not r or not root or r.HP <= 0 then
			return nil
		end
		if (root.Position - r.Pos).Magnitude > Config.RaidRange then
			return nil
		end
		local t = os.clock()
		if r.Last[plr] and t - r.Last[plr] < 0.22 then
			return nil
		end
		r.Last[plr] = t
		local dmg = damageOf(plr)
		if rng:NextNumber() < 0.1 then
			dmg *= 2 -- critical hit!
		end
		r.HP -= dmg
		r.Dmg[plr] = (r.Dmg[plr] or 0) + dmg
		setHP()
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
		return dmg
	end

	-- GO!: hop to the arena (not while carrying an egg)
	JoinEvent.OnServerEvent:Connect(function(plr)
		local r = raid
		if not r or not plr.Character or (Ctx.isCarrying and Ctx.isCarrying(plr)) then
			return
		end
		plr.Character:PivotTo(CFrame.new(r.Pos + Vector3.new(rng:NextNumber(-12, 12), 4, 40)) * CFrame.Angles(0, 0, 0))
	end)
	Players.PlayerRemoving:Connect(function(plr)
		if raid then
			raid.Last[plr] = nil
		end
	end)

	-- the schedule
	local wake = Instance.new("BindableEvent")
	local pending
	local function waitUntil(tEnd)
		local woke = false
		local c = wake.Event:Connect(function()
			woke = true
		end)
		while not woke and now() < tEnd do
			task.wait(math.min(1, tEnd - now()))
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
	function API.isLive()
		return raid ~= nil
	end
	task.spawn(function()
		task.wait(5)
		while true do
			local key = Config.Stages[rng:NextInteger(1, #Config.Stages)].Key
			local at = now() + Config.RaidEvery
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
