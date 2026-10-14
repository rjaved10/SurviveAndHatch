-- client test runner: run home from a stolen egg at m x the stage's recommended walk speed,
-- dodging warning circles like a player would; returns what happened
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
			result = result or "SAFE"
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
	local HW = Config.PathHalfWidth
	local startZ = root.Position.Z
	local t0 = os.clock()
	local where = startZ
	local dodges = 0
	local laneX = root.Position.X * 0.5
	while not result and os.clock() - t0 < 60 do
		where = root.Position.Z
		if (plr:GetAttribute("CarryCount") or 0) == 0 and os.clock() - t0 > 0.5 then
			task.wait(0.6) -- (a "Caught" can land just after the hands empty)
			result = result or "SAFE" -- (the egg was banked: "Secured" can arrive before this runner listens)
			break
		end
		if not plr:GetAttribute("SummonFrozen") then
			for _, w in ipairs(workspace.Hazards:GetChildren()) do
				local LINGER = {
					RadZone = 11,
					SporeCloud = 9,
					AcidPuddle = 6.5,
					Whirlpool = 13,
					Geyser = 6,
					Caramel = 9.5,
					LavaCrack = 0,
					DarkOrb = 6, -- (a drifting orb: a player sees it and steers round it)
				}
				if LINGER[w.Name] and LINGER[w.Name] > 0 and w:IsA("BasePart") then
					-- lingering hazards: a player sees them and steers round them
					local r = LINGER[w.Name] + 4
					local seg = (w.Position - root.Position) * Vector3.new(1, 0, 1)
					if seg.Z > -4 and seg.Z < ws * 0.9 and math.abs(seg.X) < r then
						laneX = math.clamp(w.Position.X + (seg.X <= 0 and r + 2 or -(r + 2)), -HW + 4, HW - 4)
						dodges += 1
					end
				end
				if (w.Name == "Warning" or w.Name == "WarningFill") and w:IsA("BasePart") then
					local r = math.max(w.Size.Y, w.Size.Z) / 2 + 4
					local seg = (w.Position - root.Position) * Vector3.new(1, 0, 1)
					if seg.Z > -4 and seg.Z < ws * 0.9 and math.abs(seg.X) < r then
						laneX = math.clamp(w.Position.X + (seg.X <= 0 and r + 2 or -(r + 2)), -HW + 4, HW - 4)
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
	local dist = math.abs(Config.SafeZoneZ - startZ)
	return string.format(
		"%s at %d%% speed: %s after %.1fs running (got %d%% of the way home, %d dodges)",
		key,
		math.floor(m * 100 + 0.5),
		result or "TIMEOUT",
		os.clock() - t0 - frozen,
		math.floor(math.clamp((where - startZ) / math.max(dist, 1), 0, 1) * 100),
		dodges
	)
end
