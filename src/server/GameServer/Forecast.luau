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

	-- (the big Forecast timer board over the way into the stages was removed - owner: "remove the giant
	-- billboard at the front ... the timers"; the HUD shows the same timers bottom-right)

	-- a night reset pauses every storm: a LIVE stage gets its storm back afterwards (runLive pauses its clock)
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

	-- the live disaster runs its full length. A night PAUSES it (owner: "the crystal quake event stuff is broken
	-- whenever it goes night it just ends"): its clock stops behind the reset wall, then it carries on - and the
	-- night's refill put normal eggs back in its nests, so they turn into storm eggs again
	local function runLive(stopEarly)
		local ends = now() + Config.ForecastLength
		while live and now() < ends and not (stopEarly and pending) do
			if workspace:GetAttribute("Resetting") then
				while workspace:GetAttribute("Resetting") and live do
					local t0 = now()
					task.wait(0.5)
					ends += now() - t0
					GameState:SetAttribute("ForecastEnds", ends) -- (the HUD's countdown stands still)
				end
				if live then
					if Ctx.Nests and Ctx.Nests.setForecast then
						Ctx.Nests.setForecast(live, true)
					end
				end
			end
			task.wait(0.5)
		end
	end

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
		-- (it never STARTS during a night reset: it waits for the wall to come down)
		while workspace:GetAttribute("Resetting") do
			task.wait(1)
		end
		start(key)
		GameState:SetAttribute("ForecastNext", nil)
		GameState:SetAttribute("ForecastAt", nil)
		runLive(true)
		skip = false
		if pending then
			-- an admin started another one mid-way: go straight to it
			local k = pending
			pending = nil
			start(k)
			runLive(false)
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
