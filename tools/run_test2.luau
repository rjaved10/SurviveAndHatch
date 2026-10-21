-- client test runner v2 (the run loop): run back from the nests to the stage's CHECKPOINT (its entrance, Z0) at
-- m x the stage's sign walk speed, dodging warning circles like a player would. Measures what a run feels like:
-- time to the checkpoint, the closest the chasing disaster got (studs behind you), strikes that landed near you.
return function(key, m)
	local RS = game:GetService("ReplicatedStorage")
	local RunService = game:GetService("RunService")
	local Config = require(RS.Config)
	local st = Config.StageIndex[key]
	local plr = game.Players.LocalPlayer
	local char = plr.Character
	local hum = char:FindFirstChildOfClass("Humanoid")
	local root = char.HumanoidRootPart
	local CE = RS:FindFirstChild("CarryEvent", true)
	local result
	local c1 = CE.OnClientEvent:Connect(function(k, kind)
		if k == "Caught" then
			result = result or ("CAUGHT by " .. tostring(kind))
		elseif k == "Secured" then
			result = result or "BANKED"
		end
	end)
	local ws = Config.WalkSpeedFor(st.Speed) * m
	local frozen = 0
	local c2 = RunService.RenderStepped:Connect(function(dt)
		if plr:GetAttribute("SummonFrozen") then
			frozen += dt
		else
			hum.WalkSpeed = ws
		end
	end)
	-- the chaser = any model in the stage folder that isn't the stage's own furniture
	local KNOWN =
		{ Geometry = true, Nests = true, SpeedSign = true, Guardian = true, SummonCircle = true, LavaGlow = true }
	local sf = workspace.Stages[key]
	local minGap, chaserSeen = math.huge, false
	local strikesNear, seenWarn = 0, {}
	local HW = Config.PathHalfWidth
	local startZ = root.Position.Z
	local t0 = os.clock()
	local laneX = root.Position.X * 0.5
	local dodges = 0
	local carry0 = plr:GetAttribute("CarryCount") or 0
	while not result and os.clock() - t0 < 45 do
		if (plr:GetAttribute("CarryCount") or 0) == 0 and os.clock() - t0 > 0.5 then
			task.wait(0.6)
			result = result or "BANKED"
			break
		end
		for _, x in ipairs(sf:GetChildren()) do
			if x:IsA("Model") and not KNOWN[x.Name] then
				local ok, pv = pcall(x.GetPivot, x)
				if ok then
					chaserSeen = true
					local gap = root.Position.Z - pv.Position.Z -- (it comes from deeper in the stage: -Z)
					if gap > -20 then
						minGap = math.min(minGap, math.abs(gap))
					end
				end
			end
		end
		if not plr:GetAttribute("SummonFrozen") then
			for _, w in ipairs(workspace.Hazards:GetChildren()) do
				if (w.Name == "Warning" or w.Name == "WarningFill") and w:IsA("BasePart") then
					local flat = (w.Position - root.Position) * Vector3.new(1, 0, 1)
					if flat.Magnitude < 35 and not seenWarn[w] then
						seenWarn[w] = true
						strikesNear += 1
					end
					local r = math.max(w.Size.Y, w.Size.Z) / 2 + 4
					if flat.Z > -4 and flat.Z < ws * 0.9 and math.abs(flat.X) < r then
						laneX = math.clamp(w.Position.X + (flat.X <= 0 and r + 2 or -(r + 2)), -HW + 4, HW - 4)
						dodges += 1
					end
				end
			end
			hum:MoveTo(Vector3.new(laneX, root.Position.Y, root.Position.Z + 40))
		end
		task.wait(0.05)
	end
	c1:Disconnect()
	c2:Disconnect()
	return string.format(
		"%s, %d egg(s) at %d%% sign speed: %s after %.1fs running (%.0f studs from the nests); chaser closest %s; %d strikes near you, %d dodges",
		key,
		carry0,
		math.floor(m * 100 + 0.5),
		result or "TIMEOUT",
		os.clock() - t0 - frozen,
		root.Position.Z - startZ,
		chaserSeen and (minGap < math.huge and string.format("%.0f studs", minGap) or "never behind you") or "none seen",
		strikesNear,
		dodges
	)
end
