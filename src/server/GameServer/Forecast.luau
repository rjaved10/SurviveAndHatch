-- =====================================================================
--  DISASTER FORECAST  (GameServer > Forecast)
--  One stage at a time gets a LIVE disaster: every Config.ForecastEvery seconds, for
--  Config.ForecastLength seconds, that stage's whole disaster runs non-stop (Hazards.storm)
--  and its nests hold STORM EGGS (heavier to carry, x2 rare pets, x2 mutations).
--  Players see what's coming on the HUD (GameState attributes) and get a 1-minute warning.
--    GameState: ForecastNext (stage key), ForecastAt (server time it starts),
--               Forecast (stage key while live), ForecastEnds (server time it ends)
--    workspace "Forecast" = the live stage key (Hazards keeps that stage storming)
--  API.startNow(stageKey?) starts one right away (admin panel).
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local GameState = Ctx.GameState
	local rng = Random.new()
	local now = function()
		return workspace:GetServerTimeNow()
	end

	local function tellAll(msg, kind)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.notify(plr, msg, kind)
		end
	end

	-- the stages take turns in a shuffled order (never the same one twice in a row)
	local bag, last = {}, nil
	local function nextStage()
		if #bag == 0 then
			for _, st in ipairs(Config.Stages) do
				table.insert(bag, st.Key)
			end
			for i = #bag, 2, -1 do
				local j = rng:NextInteger(1, i)
				bag[i], bag[j] = bag[j], bag[i]
			end
			if bag[#bag] == last and #bag > 1 then
				bag[1], bag[#bag] = bag[#bag], bag[1]
			end
		end
		last = table.remove(bag)
		return last
	end

	local live = nil -- the stage key that's live right now
	local wakeUp = Instance.new("BindableEvent") -- startNow interrupts the wait

	local function stop()
		if not live then
			return
		end
		local key = live
		live = nil
		workspace:SetAttribute("Forecast", nil)
		GameState:SetAttribute("Forecast", nil)
		GameState:SetAttribute("ForecastEnds", nil)
		if Ctx.Nests and Ctx.Nests.setForecast then
			Ctx.Nests.setForecast(key, false)
		end
		tellAll((Config.ForecastNames[key] or "The disaster") .. " is over. The skies clear!", "info")
	end

	local function start(key)
		stop()
		local stage = Config.StageIndex[key]
		if not stage then
			return
		end
		live = key
		workspace:SetAttribute("Forecast", key)
		GameState:SetAttribute("Forecast", key)
		GameState:SetAttribute("ForecastEnds", now() + Config.ForecastLength)
		if Ctx.Nests and Ctx.Nests.setForecast then
			Ctx.Nests.setForecast(key, true)
		end
		if Ctx.Hazards and Ctx.Hazards.storm then
			Ctx.Hazards.storm(stage)
		end
		tellAll(
			(Config.ForecastNames[key] or "A disaster")
				.. " is LIVE in "
				.. stage.Name
				.. "! ⚡ STORM EGGS: x2 rare pets, x2 mutations!",
			"warn"
		)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.FxEvent:FireClient(plr, "Sound", "Announce")
		end
	end

	-- wait until server time t (or until startNow wakes us). true = woken early
	local function waitUntil(t)
		local woke = false
		local c = wakeUp.Event:Connect(function()
			woke = true
		end)
		while not woke and now() < t do
			local dt = task.wait(math.min(1, t - now()))
			if workspace:GetAttribute("Resetting") then
				-- night: the clock stops (everyone's home behind the reset wall)
				t += dt
				if live then
					GameState:SetAttribute("ForecastEnds", (GameState:GetAttribute("ForecastEnds") or now()) + dt)
				elseif GameState:GetAttribute("ForecastAt") then
					GameState:SetAttribute("ForecastAt", GameState:GetAttribute("ForecastAt") + dt)
				end
			end
		end
		c:Disconnect()
		return woke
	end

	local pending, skip = nil, false
	function API.startNow(key)
		pending = key or GameState:GetAttribute("ForecastNext") or nextStage()
		wakeUp:Fire()
	end
	function API.stop()
		if not live then
			return
		end
		skip = true
		stop()
		wakeUp:Fire()
	end

	-- THE FORECAST BOARD: a big banner hung high over the way into the stages, facing the hub:
	-- the next disaster + the next raid, with live countdowns (red while one is LIVE)
	task.spawn(function()
		local board = Instance.new("Part")
		board.Name = "ForecastBoard"
		board.Size = Vector3.new(60, 12, 1)
		board.CFrame = CFrame.new(0, 30, Config.SafeZoneZ - 2)
		board.Color = Color3.fromRGB(24, 22, 34)
		board.Material = Enum.Material.SmoothPlastic
		board.Anchored, board.CanCollide, board.CanQuery, board.CanTouch = true, false, false, false
		board.Parent = workspace
		-- the studded, baked board model (tools/forecast_board.py): brick pillars, brick frame, grassy top.
		-- The text goes on an invisible panel over its screen (57 x 10.6, centred 30 up, faces 0.35 out)
		local model = ReplicatedStorage:FindFirstChild("V17Assets")
			and ReplicatedStorage.V17Assets:FindFirstChild("ForecastBoard")
		if model then
			local m = model:Clone()
			m.CFrame = CFrame.new(0, model.Position.Y, Config.SafeZoneZ - 2)
			m.Name = "BoardModel"
			m.Parent = board
			board.Size = Vector3.new(57, 10.6, 0.8)
			board.Transparency = 1
		end
		for _, x in ipairs(model and {} or { -28, 28 }) do
			local post = Instance.new("Part")
			post.Name = "ForecastPost"
			post.Size = Vector3.new(1.6, 30, 1.6)
			post.CFrame = CFrame.new(x, 15, Config.SafeZoneZ - 2)
			post.Color = Color3.fromRGB(60, 56, 70)
			post.Anchored, post.CanCollide, post.CanQuery, post.CanTouch = true, false, false, false -- (stands in the lane: not solid)
			post.Parent = board
		end
		local gui = Instance.new("SurfaceGui")
		gui.Face = Enum.NormalId.Back -- the hub side (+Z)
		gui.CanvasSize = Vector2.new(1000, 200)
		gui.LightInfluence = 0
		gui.Parent = board
		local function line(y, size)
			local t = Instance.new("TextLabel")
			t.Size = UDim2.new(1, -60, 0, size)
			t.Position = UDim2.fromOffset(30, y)
			t.BackgroundTransparency = 1
			t.Font = Enum.Font.FredokaOne
			t.TextScaled = true
			t.TextColor3 = Color3.new(1, 1, 1)
			t.TextStrokeTransparency = 0
			t.Parent = gui
			return t
		end
		local l1, l2 = line(14, 84), line(108, 78)
		local function mmss(sec)
			sec = math.max(0, math.floor(sec))
			return string.format("%d:%02d", sec // 60, sec % 60)
		end
		while board.Parent do
			local t = now()
			-- at night the text takes the world's light, so the board darkens with the walls next to it
			gui.LightInfluence = GameState:GetAttribute("Night") and 1 or 0
			local live = GameState:GetAttribute("Forecast")
			local nxt = GameState:GetAttribute("ForecastNext")
			if live then
				local st = Config.StageIndex[live]
				l1.Text = (Config.ForecastNames[live] or "Disaster")
					.. " LIVE in "
					.. (st and st.Name or live)
					.. "! "
					.. mmss((GameState:GetAttribute("ForecastEnds") or t) - t)
				l1.TextColor3 = Color3.fromRGB(255, 90, 70)
			elseif nxt then
				local st = Config.StageIndex[nxt]
				l1.Text = (Config.ForecastNames[nxt] or "Disaster")
					.. " ("
					.. (st and st.Name or nxt)
					.. ") in "
					.. mmss((GameState:GetAttribute("ForecastAt") or t) - t)
				l1.TextColor3 = Color3.new(1, 1, 1)
			end
			local raid = GameState:GetAttribute("Raid")
			local rn = GameState:GetAttribute("RaidNext")
			if raid then
				l2.Text = "⚔️ RAID NOW: "
					.. tostring(GameState:GetAttribute("RaidName") or raid)
					.. "! "
					.. mmss((GameState:GetAttribute("RaidEnds") or t) - t)
				l2.TextColor3 = Color3.fromRGB(255, 90, 70)
			elseif rn then
				l2.Text = "⚔️ Raid: "
					.. (Config.RaidNames[rn] or rn)
					.. " in "
					.. mmss((GameState:GetAttribute("RaidAt") or t) - t)
				l2.TextColor3 = Color3.fromRGB(255, 200, 120)
			end
			task.wait(0.5)
		end
	end)

	-- a night reset pauses every storm (and ends it): a LIVE stage gets its storm back afterwards
	task.spawn(function()
		while true do
			task.wait(1)
			local stage = live and Config.StageIndex[live]
			if
				stage
				and not workspace:GetAttribute("Resetting")
				and Ctx.Hazards
				and Ctx.Hazards.isStorming
				and not Ctx.Hazards.isStorming(stage)
			then
				pcall(Ctx.Hazards.storm, stage)
			end
		end
	end)

	local function cycle()
		-- calm: the next one is announced on the HUD
		local key = nextStage()
		local at = now() + (Config.ForecastEvery - Config.ForecastLength)
		GameState:SetAttribute("ForecastNext", key)
		GameState:SetAttribute("ForecastAt", at)
		local woke = waitUntil(at - Config.ForecastWarn)
		if not woke then
			local stage = Config.StageIndex[key]
			tellAll(
				(Config.ForecastNames[key] or "A disaster")
					.. " coming to "
					.. (stage and stage.Name or key)
					.. " in 1 minute! Storm eggs incoming!",
				"warn"
			)
			woke = waitUntil(at)
		end
		if pending then
			key, pending = pending, nil
		end
		-- live (never through a night: if night falls, the disaster ends there and then)
		while workspace:GetAttribute("Resetting") do
			task.wait(1)
		end
		start(key)
		GameState:SetAttribute("ForecastNext", nil)
		GameState:SetAttribute("ForecastAt", nil)
		do
			local ends = now() + Config.ForecastLength
			while live and now() < ends and not workspace:GetAttribute("Resetting") and not pending do
				task.wait(0.5)
			end
		end
		skip = false
		if pending then
			-- an admin started another one mid-way: go straight to it
			local k = pending
			pending = nil
			start(k)
			local ends = now() + Config.ForecastLength
			while live and now() < ends and not workspace:GetAttribute("Resetting") do
				task.wait(0.5)
			end
		end
		stop()
	end
	task.spawn(function()
		task.wait(5)
		while true do
			-- (an error in one forecast mustn't stop all of them, or leave a stage stuck LIVE)
			local ok, err = pcall(cycle)
			if not ok then
				warn("[Forecast] " .. tostring(err))
				pcall(stop)
				task.wait(5)
			end
		end
	end)

	return API
end
