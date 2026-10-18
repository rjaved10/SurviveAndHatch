-- =====================================================================
--  ANTI-CHEAT  (GameServer > AntiCheat)
--  The client moves its own character, so movement cheats (speed hacks, teleports, flying,
--  walking through walls) are checked HERE, on the server, from where the character really is:
--   * SPEED / TELEPORT: further than your own walk speed allows between two checks
--   * NOCLIP: passing through a stage / hub / end wall (nobody can jump them)
--   * FLY: hovering or rising well above the ground for seconds
--  A cheat move is undone (you're put back where you were) and an egg you were carrying flies
--  back to its nest. Too many in a minute = kicked (never in Studio). Admins are not checked.
--  Anything the GAME does to you is allowed: server teleports, flings, knockbacks, wind, pulls
--  set the player attribute ACGrace (server time until which moves are free), and being near a
--  disaster (tornado, black hole, wave...) skips the checks.
-- =====================================================================
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local CollectionService = game:GetService("CollectionService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local CHECK = 0.2 -- seconds between checks
local KICK_AT = 8 -- cheat moves within KICK_WINDOW seconds -> kicked
local KICK_WINDOW = 60
local HOVER_LIMIT = 2.5 -- seconds in the air without falling
local HOVER_HEIGHT = 14 -- studs above the ground that count as "in the air"

return function(Ctx)
	local API = {}
	local state = {} -- plr -> { Last = Vector3, Air = number, Strikes = {times} }

	-- the walls nobody can get through or over: stage walls, hub walls, the end wall
	local wallParams = RaycastParams.new()
	wallParams.FilterType = Enum.RaycastFilterType.Include
	local function refreshWalls()
		local list = {}
		for _, area in ipairs(workspace:WaitForChild("MapParts"):GetChildren()) do
			local bw = area:FindFirstChild("BrickWalls")
			if bw then
				table.insert(list, bw)
			end
		end
		local stagesEnd = workspace:FindFirstChild("Stages") and workspace.Stages:FindFirstChild("End")
		if stagesEnd then
			table.insert(list, stagesEnd)
		end
		local hubWalls = workspace:FindFirstChild("Hub") and workspace.Hub:FindFirstChild("Walls")
		if hubWalls then
			table.insert(list, hubWalls)
		end
		wallParams.FilterDescendantsInstances = list
	end
	refreshWalls()
	local groundParams = RaycastParams.new()
	groundParams.FilterType = Enum.RaycastFilterType.Exclude
	groundParams.RespectCanCollide = true

	local function graced(plr)
		return (plr:GetAttribute("ACGrace") or 0) > workspace:GetServerTimeNow()
	end
	local function nearDisaster(pos)
		for _, h in ipairs(CollectionService:GetTagged("Hazard")) do
			local p = h:IsA("BasePart") and h.Position or (h:IsA("Model") and h:GetPivot().Position)
			if p and (p - pos).Magnitude < 90 then
				return true
			end
		end
		return false
	end
	local function exempt(plr)
		if plr:GetAttribute("IsAdmin") and not workspace:GetAttribute("ACIncludeAdmins") then
			return true
		end
		return plr:GetAttribute("God") == true
	end

	local function strike(plr, root, kind, detail)
		local st = state[plr]
		warn(string.format("[AntiCheat] %s: %s (%s)", plr.Name, kind, detail))
		-- undo it: back to the last good spot, still
		if st.Last then
			plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 0.6) -- (our own move back is fine)
			root.AssemblyLinearVelocity = Vector3.zero
			plr.Character:PivotTo(CFrame.new(st.Last) * root.CFrame.Rotation)
		end
		-- an egg doesn't come home by cheating
		if Ctx.Carry and Ctx.Carry.isCarrying and Ctx.Carry.isCarrying(plr) then
			Ctx.Carry.returnEggs(plr)
		end
		local now = os.clock()
		table.insert(st.Strikes, now)
		while st.Strikes[1] and now - st.Strikes[1] > KICK_WINDOW do
			table.remove(st.Strikes, 1)
		end
		plr:SetAttribute("ACStrikes", #st.Strikes)
		if #st.Strikes >= KICK_AT and not RunService:IsStudio() then
			plr:Kick("Removed by the anti-cheat (impossible movement). If this was a mistake, just rejoin!")
		end
	end

	local function check(plr)
		local char = plr.Character
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local st = state[plr]
		if not (root and hum and st) or hum.Health <= 0 or root.Anchored then
			if st then
				st.Last, st.Air = nil, 0
			end
			return
		end
		local pos = root.Position
		local last = st.Last
		local now = os.clock()
		local dtReal = math.clamp(now - (st.LastT or now), CHECK, 2) -- (a server hitch makes the gap longer)
		local walk = math.max(hum.WalkSpeed, st.LastWalk or 0, 16) -- (a speed DROP - Slow Mode, caramel - takes a moment to reach you)
		st.LastT, st.LastWalk = now, hum.WalkSpeed
		if exempt(plr) or graced(plr) or nearDisaster(pos) or not last then
			st.Last, st.Air = pos, 0
			return
		end
		-- 1. speed / teleport (horizontal): your own walk speed + a belt + generous slack for lag, over the REAL time
		-- since the last check (it assumed exactly CHECK seconds: a hitch struck every fast runner)
		local dh = ((pos - last) * Vector3.new(1, 0, 1)).Magnitude
		local allowed = (walk + (Config.BeltSpeed or 16)) * dtReal * 1.6 + 8
		if dh > allowed then
			return strike(
				plr,
				root,
				"SPEED/TELEPORT",
				string.format("%.0f studs in %.1fs, max %.0f", dh, dtReal, allowed)
			)
		end
		-- 2. noclip: the straight line from there to here goes through a wall
		if dh > 0.5 then
			local mid = Vector3.new(0, 0, 0)
			local from = Vector3.new(last.X, pos.Y, last.Z) + mid
			local hit = workspace:Raycast(from, Vector3.new(pos.X - last.X, 0, pos.Z - last.Z), wallParams)
			if hit then
				return strike(plr, root, "NOCLIP", "through " .. hit.Instance:GetFullName())
			end
		end
		-- 3. fly: up in the air and not falling, for too long
		groundParams.FilterDescendantsInstances = { char }
		local ground = workspace:Raycast(pos, Vector3.new(0, -HOVER_HEIGHT, 0), groundParams)
		if not ground and root.AssemblyLinearVelocity.Y > -4 then
			st.Air += CHECK
			if st.Air > HOVER_LIMIT then
				st.Air = 0
				return strike(plr, root, "FLY", string.format("%.1fs in the air", HOVER_LIMIT))
			end
		else
			st.Air = 0
		end
		st.Last = pos
	end

	local function track(plr)
		state[plr] = { Last = nil, Air = 0, Strikes = {} }
		plr.CharacterAdded:Connect(function()
			plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 3) -- (spawning in)
			if state[plr] then
				state[plr].Last, state[plr].Air, state[plr].LastT, state[plr].LastWalk = nil, 0, nil, nil
			end
		end)
	end
	for _, plr in ipairs(Players:GetPlayers()) do
		track(plr)
	end
	Players.PlayerAdded:Connect(track)
	Players.PlayerRemoving:Connect(function(plr)
		state[plr] = nil
	end)
	task.spawn(function()
		while true do
			task.wait(CHECK)
			for _, plr in ipairs(Players:GetPlayers()) do
				local ok, err = pcall(check, plr)
				if not ok then
					warn("[AntiCheat] check failed for " .. plr.Name .. ": " .. tostring(err))
				end
			end
		end
	end)
	-- (walls get rebuilt by map tools in Studio: pick them up again now and then)
	task.spawn(function()
		while true do
			task.wait(30)
			refreshWalls()
		end
	end)
	return API
end
