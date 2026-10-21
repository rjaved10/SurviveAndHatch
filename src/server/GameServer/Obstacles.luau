-- =====================================================================
--  OBSTACLES  (GameServer > Obstacles)
--  The stages' obstacles (built in the place by tools/place_obstacles.luau, under MapParts.<Stage>.Obstacles) are
--  mostly plain solid parts - walls with gaps to weave through, pillars, rubble. This module runs the one kind that
--  needs code: SLOW GROUND (quicksand, snowdrifts, mud...) - any part with a SlowMult attribute (0.55 = you walk at
--  55%) slows whoever stands on it, through the game's own speed formula (Ctx.zoneSlow -> speedFor), so nothing
--  else that re-applies your speed undoes it. (DESIGN_runs_and_bosses.md "Longer stages": route choices -
--  plow straight through the slow ground, or run round it.)
-- =====================================================================
local Players = game:GetService("Players")
local CollectionService = game:GetService("CollectionService")

return function(Ctx)
	local API = {}
	local zones = {} -- [part] = true
	local function add(p)
		if p:IsA("BasePart") and typeof(p:GetAttribute("SlowMult")) == "number" then
			zones[p] = true
		end
	end
	local maps = workspace:WaitForChild("MapParts")
	for _, d in ipairs(maps:GetDescendants()) do
		add(d)
	end
	maps.DescendantAdded:Connect(add)
	maps.DescendantRemoving:Connect(function(d)
		zones[d] = nil
	end)
	for _, p in ipairs(CollectionService:GetTagged("SlowZone")) do
		add(p)
	end

	-- the slowest zone you're standing in (axis-aligned box test on the zone's footprint, up to 5 studs above it)
	local function slowAt(pos)
		local m = 1
		for p in pairs(zones) do
			local d = p.CFrame:PointToObjectSpace(pos)
			local h = p.Size / 2
			if math.abs(d.X) <= h.X and math.abs(d.Z) <= h.Z and d.Y >= -h.Y - 1 and d.Y <= h.Y + 5 then
				m = math.min(m, p:GetAttribute("SlowMult"))
			end
		end
		return m
	end
	task.spawn(function()
		while true do
			task.wait(0.1)
			if next(zones) then
				for _, plr in ipairs(Players:GetPlayers()) do
					local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
					local m = r and slowAt(r.Position) or 1
					local was = Ctx.zoneSlow[plr] or 1
					if math.abs(m - was) > 1e-3 then
						Ctx.zoneSlow[plr] = m < 1 and m or nil
						plr:SetAttribute("SlowGround", m < 1 or nil) -- (the HUD / FX can show it)
						if Ctx.applyStats then
							Ctx.applyStats(plr)
						end
					end
				end
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		Ctx.zoneSlow[plr] = nil
	end)
	API.slowAt = slowAt
	return API
end
