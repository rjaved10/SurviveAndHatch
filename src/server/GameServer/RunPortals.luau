-- =====================================================================
--  RUN PORTALS  (GameServer > RunPortals)
--  ONE GRAND PORTAL in the hub's shop row (owner: "we have super limited space in the hub and putting it here
--  blocks everything off" -> "One big portal + menu"): walk into it and a menu opens (ClientUI PORTAL MENU) with
--  a card for every stage - tap one you've REACHED to go straight to its guardian's nests. A stage counts as
--  reached (d.Reached[key]) once you walk into it; reached stages reset on a rebirth. No portal while carrying an
--  egg, or past a boss gate you haven't beaten. (DESIGN_runs_and_bosses.md - hub change 1.)
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))

local NEST_DROP = 70 -- studs in front of the guardian (toward the way out) a portal drops you
-- where the Grand Portal stands: in the shop row, left of the walkway out to the stages, facing into the hub
local SPOT = CFrame.lookAt(Vector3.new(-38, 0, -2), Vector3.new(-38, 0, 40))
local AS = 0.8 -- its size (the arch model is ~42 tall in design units)

return function(Ctx)
	local API = {}
	local Data, notify = Ctx.Data, Ctx.notify

	local list = {}
	for _, st in ipairs(Config.Stages) do
		if st.Z0 and st.Z0 < Config.SafeZoneZ then
			table.insert(list, st)
		end
	end
	API.Stages = list

	local remotes = ReplicatedStorage:WaitForChild("Remotes")
	local PortalEvent = remotes:FindFirstChild("RunPortal") or Instance.new("RemoteEvent")
	PortalEvent.Name = "RunPortal"
	PortalEvent.Parent = remotes

	local function carrying(plr)
		if Ctx.Carry and Ctx.Carry.isCarrying then
			return Ctx.Carry.isCarrying(plr)
		end
		return Ctx.isCarrying and Ctx.isCarrying(plr) or false
	end

	-- the portal works once you've reached Config.PortalUnlock - and STAYS open after a rebirth (owner: "make sure the
	-- teleport portal doesn't lock after rebirth cause i already passed the volcano stage": a rebirth needs you far
	-- past it, so 1+ rebirths = it's yours for good)
	function API.unlocked(plr)
		local d = Data[plr]
		return d ~= nil
			and (
				(tonumber(d.Rebirths) or 0) >= 1
				or (type(d.Reached) == "table" and d.Reached[Config.PortalUnlock] == true)
			)
	end

	-- the trip itself (every check happens here, on the server)
	local lastUse = {}
	local function travel(plr, key)
		local d = Data[plr]
		local st = type(key) == "string" and Config.StageIndex[key]
		if not d or not st or not table.find(list, st) or not plr.Character then
			return
		end
		if os.clock() - (lastUse[plr] or 0) < 1.5 then
			return
		end
		lastUse[plr] = os.clock()
		if not API.unlocked(plr) then
			return
		end
		if not (type(d.Reached) == "table" and d.Reached[st.Key]) then
			notify(
				plr,
				"🔒 Reach the " .. (st.Name or st.Key) .. " first - then the portal can take you there!",
				"hint"
			)
			return
		end
		if carrying(plr) then
			notify(plr, "🥚 Bank your egg first!", "hint")
			return
		end
		if st.Index > (plr:GetAttribute("AreaMax") or 99) and (plr:GetAttribute("Speed") or 0) >= (st.Speed or 0) then
			notify(
				plr,
				"🔒 You need a " .. Config.Stages[st.Index - 1].Name .. " pet for the " .. (st.Name or st.Key) .. "!",
				"hint"
			)
			return
		end
		if (plr:GetAttribute("Speed") or 0) < (st.Speed or 0) then
			notify(
				plr,
				"🔒 You need 👟 "
					.. Config.Format(Config.ShowSpeed(st.Speed, plr:GetAttribute("Rebirths")))
					.. " Speed for the "
					.. (st.Name or st.Key)
					.. "!",
				"hint"
			)
			return
		end
		-- (a boss gate on the way you haven't beaten yet: no portal past it)
		local lock = Ctx.BossFights and Ctx.BossFights.lockedBy(plr, st)
		if lock then
			notify(plr, "🔒 Beat the " .. lock.Name .. " first (its boss gate)!", "hint")
			return
		end
		plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 4) -- (anti-cheat: the game moved them)
		-- (owner: "u have to walk so far to the gaurdian" -> "Portals drop you at the nests"): straight to the
		-- guardian's nests - a little way in front of them, facing them - so there's no long walk in; the run
		-- back out with an egg is just as long as ever
		local g = workspace:FindFirstChild("Stages")
			and workspace.Stages:FindFirstChild(st.Key)
			and workspace.Stages[st.Key]:FindFirstChild("Guardian")
		local gp = g and g:GetAttribute("GPos")
		local spot = gp and Vector3.new(gp.X, 5, math.min(gp.Z + NEST_DROP, st.Z0 - 14))
			or Vector3.new(0, 5, st.Z0 - 14)
		plr.Character:PivotTo(CFrame.lookAt(spot, spot - Vector3.new(0, 0, 40)))
		if Ctx.FxEvent then
			Ctx.FxEvent:FireClient(plr, "Sound", "Click")
		end
	end
	PortalEvent.OnServerEvent:Connect(function(plr, key)
		travel(plr, key)
	end)
	API.travel = travel

	-- ===== the GRAND PORTAL: one big studded arch (tools/claude_design/bosses Arch_Grand: a golden crown set with
	-- a gem in every stage's colour), a glowing portal inside - walking into it opens the menu =====
	local folder = Instance.new("Folder")
	folder.Name = "RunPortals"
	local m = Instance.new("Model")
	m.Name = "GrandPortal"
	local function part(name, size, cf, color, mat, props)
		local q = Instance.new("Part")
		q.Name = name
		q.Size = size
		q.CFrame = cf
		q.Color = color
		q.Material = mat or Enum.Material.SmoothPlastic
		q.TopSurface, q.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
		q.Anchored, q.CanQuery = true, false
		for k, v in pairs(props or {}) do
			q[k] = v
		end
		q.Parent = m
		return q
	end
	local okAD, ArchData = pcall(function()
		return require(ReplicatedStorage:WaitForChild("ArchData", 5))
	end)
	local data = okAD and ArchData and (ArchData.Grand or ArchData.Cosmic)
	local group = okAD and ArchData and (ArchData.Grand and "Arch_Grand" or "Arch_Cosmic")
	local acc = Color3.fromRGB(168, 106, 255)
	local built = false
	if data then
		-- (the meshes load turned half round: front toward the frame's +Z, piece spots mirrored)
		local F = SPOT * CFrame.Angles(0, math.pi, 0)
		for name, c in pairs(data) do
			local mp = SHMeshes.get(group, name)
			if mp then
				mp.Size *= AS
				mp.CFrame = F * CFrame.new(-c.X * AS, c.Y * AS, -c.Z * AS)
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
				mp.Parent = m
				built = true
			end
		end
	end
	if not built then -- (no arch model in the place: a plain stone arch so the portal still works)
		for _, sd in ipairs({ -1, 1 }) do
			part(
				"Pillar",
				Vector3.new(4, 26, 4),
				SPOT * CFrame.new(sd * 8, 13, 0),
				Color3.fromRGB(74, 58, 122),
				Enum.Material.Slate
			)
		end
		part("Lintel", Vector3.new(20, 4, 4), SPOT * CFrame.new(0, 28, 0), Color3.fromRGB(232, 184, 58))
		part(
			"Glow",
			Vector3.new(12, 24, 0.6),
			SPOT * CFrame.new(0, 12, 0),
			acc,
			Enum.Material.Neon,
			{ CanCollide = false }
		)
	end
	-- invisible pillars to bump into, the walk-in panel, sparkles, the sign
	for _, sd in ipairs({ -1, 1 }) do
		part(
			"PillarHit",
			Vector3.new(4, 20, 4.4),
			SPOT * CFrame.new(sd * 8.9 * AS, 10, 0),
			acc,
			nil,
			{ Transparency = 1 }
		)
	end
	local pad = part("Pad", Vector3.new(10.4, 18, 2), SPOT * CFrame.new(0, 9, 0), acc, nil, {
		CanCollide = false,
		CanTouch = true,
		Transparency = 1,
	})
	local pe = Instance.new("ParticleEmitter")
	pe.Name = "Swirl"
	pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
	pe.Color = ColorSequence.new(Color3.new(1, 1, 1), acc)
	pe.LightEmission = 1
	pe.Rate = 22
	pe.Lifetime = NumberRange.new(1, 1.8)
	pe.Speed = NumberRange.new(2, 5)
	pe.RotSpeed = NumberRange.new(-180, 180)
	pe.SpreadAngle = Vector2.new(70, 70)
	pe.Size = NumberSequence.new(1.2, 0)
	pe.Parent = pad
	local bb = Instance.new("BillboardGui")
	bb.Name = "Sign"
	bb.Size = UDim2.fromScale(22, 4)
	bb.StudsOffsetWorldSpace = Vector3.new(0, 36, 0) -- (high over the crown, the lock sign fits under it)
	bb.MaxDistance = 220
	bb.LightInfluence = 0
	local l = Instance.new("TextLabel")
	l.Size = UDim2.fromScale(1, 1)
	l.BackgroundTransparency = 1
	l.Font = Enum.Font.FredokaOne
	l.TextScaled = true
	l.TextColor3 = Color3.new(1, 1, 1)
	l.Text = "🌀 PORTALS"
	local s2 = Instance.new("UIStroke")
	s2.Thickness = 4
	s2.Color = Color3.fromRGB(70, 30, 140)
	s2.Parent = l
	l.Parent = bb
	bb.Parent = pad
	-- (owner: "i feel like e or tap to use portal would be better") press E / tap to use it: the menu opens
	local pp = Instance.new("ProximityPrompt")
	pp.Name = "UsePortal"
	pp.ActionText = "Use Portal"
	pp.ObjectText = "🌀 Portals"
	pp.KeyboardKeyCode = Enum.KeyCode.E
	pp.HoldDuration = 0
	pp.MaxActivationDistance = 16
	pp.RequiresLineOfSight = false
	pp.Parent = pad
	pp.Triggered:Connect(function(plr)
		if not API.unlocked(plr) then
			local ust = Config.StageIndex[Config.PortalUnlock]
			notify(
				plr,
				"🔒 Reach the " .. (ust and ust.Name or Config.PortalUnlock) .. " to unlock the portal!",
				"hint"
			)
			return
		end
		PortalEvent:FireClient(plr, "Open")
	end)
	pad.CanTouch = false
	m.Parent = folder
	folder.Parent = workspace

	-- reaching a stage = walking into it (a little past its checkpoint gate)
	task.spawn(function()
		while true do
			task.wait(0.5)
			for _, plr in ipairs(Players:GetPlayers()) do
				local d = Data[plr]
				local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				if r then -- (the stage progress bar: where you are, for everyone's HUD - ClientUI STAGE BAR)
					plr:SetAttribute("RunZ", math.floor(r.Position.Z))
				end
				if d and r and r.Position.Z < Config.SafeZoneZ then
					d.Reached = type(d.Reached) == "table" and d.Reached or {}
					for _, st in ipairs(list) do
						if not d.Reached[st.Key] and r.Position.Z < st.Z0 - 4 then
							d.Reached[st.Key] = true
							notify(plr, "🌀 Portal unlocked: " .. (st.Name or st.Key) .. "!", "good")
							if Ctx.sync then
								Ctx.sync(plr)
							end
						end
					end
				end
			end
		end
	end)
	-- THE SPEED GATES (owner: "u should need 900 speed to go to the next stage right untill u reach 900 u cant go in"):
	-- each stage after the first is shut until your Speed reaches its number. Every player's own game draws a glowing
	-- barrier you bump into (ClientUI SPEED GATES); here the server catches anyone slipping past it - crossing INTO a
	-- stage too slow puts you back just outside. (Admins with Pass Borders go through.)
	local lastZ = {}
	task.spawn(function()
		while true do
			task.wait(0.2)
			for _, plr in ipairs(Players:GetPlayers()) do
				local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				if r and not plr:GetAttribute("PassBorders") then
					local z, was = r.Position.Z, lastZ[plr]
					lastZ[plr] = z
					if was then
						for i, st in ipairs(Config.Stages) do
							if i > 1 and st.Z0 and was >= st.Z0 - 2 and z < st.Z0 - 2 then
								-- (REBIRTH v3: a pet from the area before is needed too - AreaMax, GameServer sync)
								local petLock = (plr:GetAttribute("Speed") or 0) >= (st.Speed or 0)
									and i > (plr:GetAttribute("AreaMax") or 99)
								if (plr:GetAttribute("Speed") or 0) < (st.Speed or 0) or petLock then
									plr:SetAttribute("ACGrace", workspace:GetServerTimeNow() + 2)
									plr.Character:PivotTo(
										CFrame.lookAt(
											Vector3.new(r.Position.X, r.Position.Y + 1, st.Z0 + 8),
											Vector3.new(r.Position.X, r.Position.Y + 1, st.Z0 - 40)
										)
									)
									lastZ[plr] = st.Z0 + 8
									notify(
										plr,
										petLock
												and ("🔒 You need a " .. Config.Stages[i - 1].Name .. " pet to enter the " .. (st.Name or st.Key) .. "!")
											or (
												"🔒 You need 👟 "
												.. Config.Format(
													Config.ShowSpeed(st.Speed, plr:GetAttribute("Rebirths"))
												)
												.. " Speed to enter the "
												.. (st.Name or st.Key)
												.. "!"
											),
										"warn"
									)
								end
								break
							end
						end
					end
				end
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		lastZ[plr] = nil
		lastUse[plr] = nil
	end)
	return API
end
