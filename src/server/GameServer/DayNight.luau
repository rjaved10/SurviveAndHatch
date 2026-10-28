-- =====================================================================
--  DAY / NIGHT  (GameServer > DayNight)
--  One clock for the whole server. When night falls:
--   1. carried eggs are kept (they go to the carrier's hotbar)
--   2. everyone out in the stages is sent back to the hub
--   3. a glowing wall blocks the path: "RESETTING EGGS... 10"
--   4. every nest gets a new egg
--   5. "ALL EGGS RESET!" and the wall drops
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local GameState = Ctx.GameState
	local HW = Config.PathHalfWidth
	local force = false

	local WALL_H = 40
	local function makeWall()
		local m = Instance.new("Model")
		m.Name = "ResetWall"
		local wall = Instance.new("Part")
		wall.Name = "Wall"
		wall.Anchored = true
		wall.CanCollide = true
		wall.Size = Vector3.new(HW * 2 + 4, WALL_H, 2)
		wall.CFrame = CFrame.new(0, WALL_H / 2, Config.SafeZoneZ - 3)
		-- SOLID (owner: "so u cant see through it"): the night reset happens out of sight. (It was ForceField,
		-- which is always see-through.)
		wall.Material = Enum.Material.SmoothPlastic
		wall.Color = Color3.fromRGB(40, 90, 170)
		wall.Transparency = 0
		wall.Parent = m
		local glow = wall:Clone()
		glow.Name = "Glow"
		glow.Material = Enum.Material.Neon
		glow.Transparency = 0.75
		glow.CanCollide = false
		glow.Size = Vector3.new(HW * 2 + 4, WALL_H, 0.6)
		glow.CFrame = wall.CFrame * CFrame.new(0, 0, -1.4) -- (just on the stage side (-Z) of the solid wall, or it's hidden)
		glow.Parent = m
		-- the hub side's text sits on its own see-through panel IN FRONT of the forecast board's
		-- pillars (they stand at the safe line, just in front of the wall, and used to cover the words)
		local front = glow:Clone()
		front.Name = "TextPanel"
		front.Transparency = 1
		front.CFrame = CFrame.new(0, WALL_H / 2, Config.SafeZoneZ + 3)
		front.Parent = m
		local labels = {}
		for _, face in ipairs({ Enum.NormalId.Front, Enum.NormalId.Back }) do
			local sg = Instance.new("SurfaceGui")
			sg.Face = face
			sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
			sg.PixelsPerStud = 12
			sg.LightInfluence = 0
			sg.AlwaysOnTop = false
			sg.Parent = face == Enum.NormalId.Back and front or glow -- (Back = the hub side, +Z)
			local l = Instance.new("TextLabel")
			l.Size = UDim2.fromScale(0.9, 0.36)
			l.AnchorPoint = Vector2.new(0, 0.5)
			l.Position = UDim2.fromScale(0.05, 0.5) -- (the middle of the wall; the forecast board in front is gone)
			l.BackgroundTransparency = 1
			l.TextScaled = true
			l.Font = Enum.Font.FredokaOne
			l.TextColor3 = Color3.new(1, 1, 1)
			l.Text = "RESETTING EGGS... 10"
			local st = Instance.new("UIStroke")
			st.Thickness = 5
			st.Color = Color3.fromRGB(20, 60, 120)
			st.Parent = l
			l.Parent = sg
			table.insert(labels, l)
		end
		m.Parent = workspace
		return m, labels
	end

	local function resetNow()
		workspace:SetAttribute("Resetting", true)
		GameState:SetAttribute("Night", true)
		if (Config.NightGrowMult or 1) > 1 then -- (night = pen eggs HATCH x30: tell everyone)
			for _, plr in ipairs(Players:GetPlayers()) do
				Ctx.notify(
					plr,
					"🌙 NIGHT! Your pen eggs hatch " .. Config.NightGrowMult .. "x faster - stay in the server!",
					"legendary"
				)
			end
		end
		GameState:SetAttribute("ResetEnds", os.time() + Config.ResetLength)
		-- 1. eggs still being carried go back to their nests (only eggs brought home count)
		if Ctx.Carry then
			Ctx.Carry.secureAll()
		end
		-- 2. everyone in the stages goes home - and STAYS home: the client moves its own character, so a
		-- client that lagged out (or pulled its internet) can snap back to where it was in the stage once it
		-- reconnects. During the reset nobody may be out there at all; for 30 s after it, a SNAP is sent home
		-- again: one jump from the safe zone to deep in a stage between two checks (0.25 s apart) that's far
		-- more than that player can run in the time (their own walk speed). Running there - however fast - is fine.
		local lastPos = {} -- plr -> where they were at the last check
		local function sweep()
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				-- (owner: "boss glitches when night time comes": a boss fight carries on through the night - its
				-- fighters aren't sent home; BossFights puts them back by the gate when it ends)
				if r and r.Position.Z < Config.SafeZoneZ and not plr:GetAttribute("InBoss") then
					plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
					plr.Character:PivotTo(Ctx.spawnCFrame(plr))
				end
				lastPos[plr] = r and r.Position or nil
			end
		end
		sweep()
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
		end
		task.spawn(function()
			local t0 = os.clock()
			local CHECK = 0.25
			while os.clock() - t0 < Config.ResetLength + 30 do
				task.wait(CHECK)
				if workspace:GetAttribute("Resetting") then
					sweep() -- nobody is out in the stages while the eggs reset
				else
					for _, plr in ipairs(Players:GetPlayers()) do
						local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
						local hum = plr.Character and plr.Character:FindFirstChildOfClass("Humanoid")
						local was = lastPos[plr]
						if r and hum and was and not plr:GetAttribute("InBoss") then
							local canRun = math.max(hum.WalkSpeed, 16) * CHECK * 2 + 30 -- (generous)
							-- (a move the GAME made - the raid GO! button, a fling - isn't a snap: it sets ACGrace)
							local gameMoved = (plr:GetAttribute("ACGrace") or 0) > workspace:GetServerTimeNow()
							local snapped = not gameMoved
								and was.Z >= Config.SafeZoneZ
								and r.Position.Z < Config.SafeZoneZ - 60
								and (r.Position - was).Magnitude > canRun
							if snapped then
								plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (anti-cheat: the game moved them)
								plr.Character:PivotTo(Ctx.spawnCFrame(plr)) -- snapped back out there: home again
							end
						end
						lastPos[plr] = r and r.Position or nil
					end
				end
			end
		end)
		-- 3. the wall with the countdown
		local wall, labels = makeWall()
		for t = Config.ResetLength, 1, -1 do
			for _, l in ipairs(labels) do
				l.Text = "RESETTING EGGS... " .. t
			end
			task.wait(1)
		end
		-- 4. eggs on pen floors grow, and new eggs everywhere
		if Ctx.PenEggs and Ctx.PenEggs.nightGrowth then
			Ctx.PenEggs.nightGrowth()
		end
		Ctx.Nests.refillAll()
		-- 5. done!
		for _, l in ipairs(labels) do
			l.Text = "ALL EGGS RESET!"
		end
		GameState:SetAttribute("EggsReset", os.clock())
		if math.random() < (Config.SecretEggNightChance or 0) then
			task.delay(1.5, API.secretEgg)
		end
		-- BIOME EGGS: a Golden / Rainbow / Void version of a stage's own egg (Config.BiomeEggs)
		task.delay(1, API.biomeEggs)
		-- SECRET PET EGG: maybe one, at a random moment of this day (not if the next night has started)
		if math.random() < (Config.SecretPetEggChance or 0) then
			local d0, d1 = Config.SecretPetDelay[1], Config.SecretPetDelay[2]
			local thisNight = GameState:GetAttribute("EggsReset")
			task.delay(d0 + math.random() * (d1 - d0), function()
				if GameState:GetAttribute("EggsReset") == thisNight and not workspace:GetAttribute("Resetting") then
					API.secretPetEgg()
				end
			end)
		end
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "NightReset")
		end
		task.wait(1)
		for _, p in ipairs(wall:GetChildren()) do
			if p:IsA("BasePart") then
				p.CanCollide = false
				TweenService
					:Create(p, TweenInfo.new(0.8), { Transparency = 1, CFrame = p.CFrame - Vector3.new(0, WALL_H, 0) })
					:Play()
			end
		end
		task.delay(0.9, function()
			wall:Destroy()
		end)
		workspace:SetAttribute("Resetting", false)
		GameState:SetAttribute("Night", false)
		GameState:SetAttribute("DayEnds", os.time() + Config.DayLength)
	end

	-- a SECRET EGG appears in one stage's nest: everyone gets the pop-up
	function API.secretEgg(stageKey, forceMut)
		local st, mut = Ctx.Nests.spawnSecret(stageKey, forceMut)
		if not st then
			return false
		end
		GameState:SetAttribute("SecretStage", st.Key)
		-- "A 🌌 VOID SECRET EGG spawned in the Volcano stage!" (its pet is guaranteed that mutation)
		local m = mut and Config.Mutations[mut]
		local what = m and (m.Icon .. " " .. string.upper(m.Name) .. " SECRET EGG") or "SECRET EGG"
		local text = "A " .. what .. " spawned in the " .. st.Name .. " stage! Steal it and survive!"
		Ctx.Remotes.Announce:FireAllClients("🥚✨ " .. text, "Secret Egg")
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
			Ctx.FxEvent:FireClient(plr, "SecretEgg", st.Key, st.Name, text)
		end
		return true
	end

	-- a GIANT PET EGG appears (Cosmic / Secret / Eternal - Crystal / Wasteland / Shadow): everyone gets the
	-- pop-up + a chat line
	function API.secretPetEgg(stageKey, sizeKey)
		local st, kind
		if Ctx.Nests.spawnSecretPet then
			st, kind = Ctx.Nests.spawnSecretPet(stageKey, sizeKey)
		end
		if not st then
			return false
		end
		local g = Config.EggSizes[kind] or Config.EggSizes.SecretPet
		local R = string.upper(g.Rarity)
		local A = string.find("AEIOU", string.sub(R, 1, 1), 1, true) and "AN " or "A " -- ("AN ETERNAL")
		local text = A
			.. R
			.. " PET EGG spawned in "
			.. st.Name
			.. "! It hatches "
			.. string.lower(A)
			.. R
			.. " pet - steal it and survive!"
		Ctx.Remotes.Announce:FireAllClients(g.Icon .. " " .. text, g.Name .. " Egg")
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
			Ctx.FxEvent:FireClient(plr, "SecretEgg", st.Key, st.Name, g.Icon .. " " .. text)
		end
		return true
	end

	function API.biomeEggs(forceStageKey, forceMut)
		local made = Ctx.Nests.spawnBiomeEggs and Ctx.Nests.spawnBiomeEggs(forceStageKey, forceMut) or {}
		for _, b in ipairs(made) do
			local mi = Config.Mutations[b.Mut]
			local text = mi.Icon
				.. " A "
				.. string.upper(mi.Name)
				.. " "
				.. string.upper(b.Stage.Name)
				.. " EGG appeared in the "
				.. b.Stage.Name
				.. "!"
			for _, plr in ipairs(Players:GetPlayers()) do
				Ctx.notify(plr, text, "legendary")
			end
		end
		return #made
	end

	function API.forceNight()
		force = true
	end

	GameState:SetAttribute("Night", false)
	GameState:SetAttribute("DayLength", Config.DayLength)
	GameState:SetAttribute("DayEnds", os.time() + Config.DayLength)
	task.spawn(function()
		while true do
			task.wait(0.25)
			if force or os.time() >= (GameState:GetAttribute("DayEnds") or 0) then
				force = false
				local ok, err = pcall(resetNow)
				if not ok then
					warn("[DayNight] " .. tostring(err))
					workspace:SetAttribute("Resetting", false)
					GameState:SetAttribute("Night", false)
					GameState:SetAttribute("DayEnds", os.time() + Config.DayLength)
					local w = workspace:FindFirstChild("ResetWall")
					if w then
						w:Destroy()
					end
				end
			end
		end
	end)

	return API
end
