-- =====================================================================
--  RUN PORTALS  (GameServer > RunPortals)
--  A row of glowing pads in the hub plaza, one per stage (Desert .. Shadow). A stage counts as REACHED
--  (d.Reached[key]) once you walk into it; its pad then takes you straight to just inside that stage.
--  Locked pads say why. Reached stages reset on a rebirth. (DESIGN_runs_and_bosses.md - hub change 1.)
--  Each player sees their own lit / locked pads (ClientFX greys the ones they haven't reached).
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

local PORTAL_Z = 45 -- (the plaza between the shops row and the back pens)
local SPACING = 20
local NEST_DROP = 70 -- studs in front of the guardian (toward the way out) a portal drops you

return function(Ctx)
	local API = {}
	local Data, notify = Ctx.Data, Ctx.notify

	local folder = Instance.new("Folder")
	folder.Name = "RunPortals"
	local list = {}
	for _, st in ipairs(Config.Stages) do
		if st.Z0 and st.Z0 < Config.SafeZoneZ then
			table.insert(list, st)
		end
	end
	local x0 = -(#list - 1) * SPACING / 2
	local lastUse = {}
	for i, st in ipairs(list) do
		local col = (st.Floor and st.Floor[1]) or Color3.fromRGB(150, 220, 120)
		local x = x0 + (i - 1) * SPACING
		local m = Instance.new("Model")
		m.Name = "Portal_" .. st.Key
		m:SetAttribute("Stage", st.Key)
		local pad = Instance.new("Part")
		pad.Name = "Pad"
		pad.Shape = Enum.PartType.Cylinder
		pad.Size = Vector3.new(1, 14, 14)
		pad.CFrame = CFrame.new(x, 0.6, PORTAL_Z) * CFrame.Angles(0, 0, math.pi / 2)
		pad.Material = Enum.Material.Neon
		pad.Color = col
		pad.Anchored, pad.CanCollide, pad.CanTouch, pad.CanQuery = true, false, true, false
		pad.Parent = m
		local beam = Instance.new("Part")
		beam.Name = "Beam"
		beam.Size = Vector3.new(4, 14, 4)
		beam.CFrame = CFrame.new(x, 7.5, PORTAL_Z)
		beam.Material = Enum.Material.Neon
		beam.Color = col
		beam.Transparency = 0.6
		beam.Anchored, beam.CanCollide, beam.CanTouch, beam.CanQuery, beam.CastShadow = true, false, false, false, false
		beam.Parent = m
		-- the name tag: a small glass pill (the HUD's look)
		local bb = Instance.new("BillboardGui")
		bb.Name = "Tag"
		bb.Size = UDim2.fromScale(12, 2.6)
		bb.StudsOffsetWorldSpace = Vector3.new(0, 9.5, 0)
		bb.MaxDistance = 140
		bb.LightInfluence = 0
		local f = Instance.new("Frame")
		f.Size = UDim2.fromScale(1, 1)
		f.BackgroundColor3 = Color3.fromRGB(10, 12, 20)
		f.BackgroundTransparency = 0.45
		local c = Instance.new("UICorner")
		c.CornerRadius = UDim.new(1, 0)
		c.Parent = f
		local l = Instance.new("TextLabel")
		l.Name = "Text"
		l.Size = UDim2.new(1, -8, 1, -4)
		l.Position = UDim2.fromOffset(4, 2)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.TextColor3 = Color3.new(1, 1, 1)
		l.Text = st.Name or st.Key
		local s = Instance.new("UIStroke")
		s.Thickness = 2
		s.Parent = l
		l.Parent = f
		f.Parent = bb
		bb.Parent = beam
		pad.Touched:Connect(function(hit)
			local plr = Players:GetPlayerFromCharacter(hit.Parent)
			local d = plr and Data[plr]
			if not d or os.clock() - (lastUse[plr] or 0) < 2 then
				return
			end
			lastUse[plr] = os.clock()
			if not (type(d.Reached) == "table" and d.Reached[st.Key]) then
				notify(
					plr,
					"🔒 Reach the " .. (st.Name or st.Key) .. " first - then this portal takes you there!",
					"hint"
				)
				return
			end
			if Ctx.isCarrying and Ctx.isCarrying(plr) then
				return
			end
			-- (a boss gate on the way you haven't beaten this rebirth: no portal past it)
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
		end)
		m.Parent = folder
	end
	folder.Parent = workspace

	-- reaching a stage = walking into it (a little past its checkpoint gate)
	task.spawn(function()
		while true do
			task.wait(0.5)
			for _, plr in ipairs(Players:GetPlayers()) do
				local d = Data[plr]
				local r = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
				if d and r and r.Position.Z < Config.SafeZoneZ then
					d.Reached = type(d.Reached) == "table" and d.Reached or {}
					for _, st in ipairs(list) do
						if not d.Reached[st.Key] and r.Position.Z < st.Z0 - 4 then
							d.Reached[st.Key] = true
							notify(plr, "🌀 Run Portal unlocked: " .. (st.Name or st.Key) .. "!", "good")
							if Ctx.sync then
								Ctx.sync(plr)
							end
						end
					end
				end
			end
		end
	end)
	Players.PlayerRemoving:Connect(function(plr)
		lastUse[plr] = nil
	end)
	return API
end
