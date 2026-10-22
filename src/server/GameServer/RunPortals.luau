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
	-- THE PORTAL HALL (owner: "we need a new placement for these portals and a new look" -> the Figma mockup
	-- "Portal Hall - player view"): a horseshoe of tall stage-themed stone ARCHES round the hub plaza, facing in, the
	-- walkway from the pens out to the stages left open through the middle. Each arch: two pillars + a rounded top in its
	-- stage's stone, its theme ornament on top, its number on the keystone, its name plate, and a glowing PORTAL inside -
	-- walk into it. Locked arches go dark, chained, with a padlock (each player sees their own - ClientUI RUN PORTALS).
	local HALL = Vector3.new(0, 0, 30) -- the plaza's centre (between the shops row and the back pens)
	local RX, RZ = 90, 32 -- the horseshoe (an ellipse round it; the side pens start at x +-130)
	-- (owner: "it just took up the pens space" - the floor was 134 across and ran under the back-row pens: the pen floors
	-- start at z 93 + x +-130, their treadmills from z 74 ("its still on the treadmil"), the safe line is z -22: so the
	-- plaza floor stays inside z -13..73)
	local FLOOR_D = 86
	local GOLD = Color3.fromRGB(245, 192, 33)
	local LOOK = { -- [stage] = { stone, accent, ornament }
		Desert = { Color3.fromRGB(196, 150, 92), Color3.fromRGB(255, 200, 90), "spikes" },
		Frozen = { Color3.fromRGB(200, 228, 245), Color3.fromRGB(120, 210, 255), "crystals" },
		Volcano = { Color3.fromRGB(70, 50, 46), Color3.fromRGB(255, 110, 40), "flames" },
		Storm = { Color3.fromRGB(60, 66, 100), Color3.fromRGB(255, 220, 80), "bolts" },
		Cosmic = { Color3.fromRGB(40, 28, 70), Color3.fromRGB(170, 110, 255), "stars" },
		Jungle = { Color3.fromRGB(96, 74, 50), Color3.fromRGB(70, 200, 90), "leaves" },
		Abyss = { Color3.fromRGB(30, 70, 100), Color3.fromRGB(60, 170, 230), "bubbles" },
		Candy = { Color3.fromRGB(255, 225, 240), Color3.fromRGB(255, 110, 180), "candy" },
		Crystal = { Color3.fromRGB(44, 46, 74), Color3.fromRGB(200, 130, 255), "crystals" },
		Wasteland = { Color3.fromRGB(80, 80, 66), Color3.fromRGB(150, 210, 50), "barrels" },
		Shadow = { Color3.fromRGB(30, 24, 44), Color3.fromRGB(150, 80, 255), "spikes" },
	}
	local function part(m, name, size, cf, color, mat, props)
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
	local function sign(parent, face, text, strokeT)
		local sg = Instance.new("SurfaceGui")
		sg.Face = face
		sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
		sg.PixelsPerStud = 40
		sg.LightInfluence = 0
		local l = Instance.new("TextLabel")
		l.Size = UDim2.fromScale(1, 1)
		l.BackgroundTransparency = 1
		l.Font = Enum.Font.FredokaOne
		l.TextScaled = true
		l.TextColor3 = Color3.new(1, 1, 1)
		l.Text = text
		local s2 = Instance.new("UIStroke")
		s2.Thickness = strokeT or 4
		s2.Parent = l
		l.Parent = sg
		sg.Parent = parent
		return l
	end
	local DISC = CFrame.Angles(0, 0, math.pi / 2) -- (a flat round floor piece)
	-- the plaza: a round stone floor, a gold ring, a glowing emblem in the middle, the hall's name over it
	local plaza = Instance.new("Model")
	plaza.Name = "Plaza"
	part(
		plaza,
		"Floor",
		Vector3.new(0.4, FLOOR_D, FLOOR_D),
		CFrame.new(HALL + Vector3.new(0, 0.12, 0)) * DISC,
		Color3.fromRGB(214, 206, 190),
		Enum.Material.Slate,
		{ Shape = Enum.PartType.Cylinder }
	)
	part(
		plaza,
		"Ring",
		Vector3.new(0.5, 70, 70),
		CFrame.new(HALL + Vector3.new(0, 0.16, 0)) * DISC,
		GOLD,
		Enum.Material.Neon,
		{ Shape = Enum.PartType.Cylinder, CanCollide = false }
	)
	part(
		plaza,
		"RingIn",
		Vector3.new(0.6, 66, 66),
		CFrame.new(HALL + Vector3.new(0, 0.18, 0)) * DISC,
		Color3.fromRGB(214, 206, 190),
		Enum.Material.Slate,
		{ Shape = Enum.PartType.Cylinder, CanCollide = false }
	)
	local emb = part(
		plaza,
		"Emblem",
		Vector3.new(0.7, 16, 16),
		CFrame.new(HALL + Vector3.new(0, 0.2, 0)) * DISC,
		Color3.fromRGB(150, 100, 255),
		Enum.Material.Neon,
		{ Shape = Enum.PartType.Cylinder, CanCollide = false }
	)
	local title = Instance.new("BillboardGui")
	title.Name = "HallSign"
	title.Size = UDim2.fromScale(30, 5)
	title.MaxDistance = 260
	title.LightInfluence = 0
	local tl = Instance.new("TextLabel")
	tl.Size = UDim2.fromScale(1, 1)
	tl.BackgroundTransparency = 1
	tl.Font = Enum.Font.FredokaOne
	tl.TextScaled = true
	tl.TextColor3 = Color3.new(1, 1, 1)
	tl.Text = "🌀 PORTAL HALL"
	local ts = Instance.new("UIStroke")
	ts.Thickness = 4
	ts.Color = Color3.fromRGB(70, 30, 140)
	ts.Parent = tl
	tl.Parent = title
	-- (on its own invisible anchor high over the plaza - hung off the flat emblem disc it showed down by the floor)
	local signAnchor = part(
		plaza,
		"SignAnchor",
		Vector3.one,
		CFrame.new(HALL + Vector3.new(0, 34, 0)),
		GOLD,
		nil,
		{ Transparency = 1, CanCollide = false, CanTouch = false }
	)
	title.Parent = signAnchor
	plaza.Parent = folder

	-- the REAL 3D ARCHES (owner: "this hall looks very bad tbh" -> "Proper 3D arches"): each stage's studded, themed
	-- arch model (tools/claude_design/bosses/make_arches.py -> SHMeshTemplates.Arch_<Stage>, piece centres in ArchData),
	-- drawn at AS scale. Returns false when its meshes aren't in the place (the part-built arch is used instead).
	local SHMeshes = require(ReplicatedStorage:WaitForChild("SHMeshes"))
	local okAD, ArchData = pcall(function()
		return require(ReplicatedStorage:WaitForChild("ArchData", 5))
	end)
	ArchData = okAD and ArchData or {}
	local AS = 0.75
	local function meshArch(m, key, base)
		local d = ArchData[key]
		if not d then
			return false
		end
		-- (the meshes load turned half round: front toward the frame's +Z, piece spots mirrored)
		local F = base * CFrame.Angles(0, math.pi, 0)
		local any = false
		for name, c in pairs(d) do
			local mp = SHMeshes.get("Arch_" .. key, name)
			if mp then
				mp.Size *= AS
				mp.CFrame = F * CFrame.new(-c.X * AS, c.Y * AS, -c.Z * AS)
				mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
				mp.Parent = m
				any = true
			end
		end
		return any
	end

	-- where each arch stands: the left arc (front -> back) then the right arc (back -> front); the north + south
	-- openings stay clear for the walkway
	local spots = {}
	local nL = math.ceil(#list / 2)
	local nR = #list - nL
	for i = 1, nL do
		table.insert(spots, math.rad(250 - (i - 1) * (140 / math.max(1, nL - 1))))
	end
	for i = 1, nR do
		table.insert(spots, math.rad(65 - (i - 1) * (130 / math.max(1, nR - 1))))
	end
	local lastUse = {}
	for i, st in ipairs(list) do
		local look = LOOK[st.Key]
			or { Color3.fromRGB(120, 120, 130), (st.Floor and st.Floor[1]) or Color3.fromRGB(150, 220, 120), "spikes" }
		local stone, acc = look[1], look[2]
		local a = spots[i]
		local pos = HALL + Vector3.new(math.cos(a) * RX, 0, math.sin(a) * RZ)
		local base = CFrame.lookAt(pos, Vector3.new(HALL.X, 0, HALL.Z)) -- (faces the middle of the plaza)
		local m = Instance.new("Model")
		m.Name = "Portal_" .. st.Key
		m:SetAttribute("Stage", st.Key)
		local dark = stone:Lerp(Color3.new(0, 0, 0), 0.25)
		local pad
		if meshArch(m, st.Key, base) then
			-- the real arch: invisible pillars to bump into, an invisible walk-in panel in its portal, the sparkles,
			-- the stage number on the keystone, the chains + padlock a locked arch shows
			for _, sd in ipairs({ -1, 1 }) do
				part(
					m,
					"PillarHit",
					Vector3.new(3.8, 15, 3.8),
					base * CFrame.new(sd * 6.7, 7.5, 0),
					stone,
					nil,
					{ Transparency = 1 }
				)
			end
			pad = part(
				m,
				"Pad",
				Vector3.new(9.2, 15, 1.4),
				base * CFrame.new(0, 7.8, 0),
				acc,
				Enum.Material.Neon,
				{ CanCollide = false, CanTouch = true, Transparency = 1 }
			)
			local core = part(
				m,
				"Core",
				Vector3.new(0.4, 2, 2),
				base * CFrame.new(0, 11, 0),
				acc,
				Enum.Material.Neon,
				{ CanCollide = false, CanTouch = false, Transparency = 1 }
			)
			local pe = Instance.new("ParticleEmitter")
			pe.Name = "Swirl"
			pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			pe.Color = ColorSequence.new(Color3.new(1, 1, 1), acc)
			pe.LightEmission = 1
			pe.Rate = 16
			pe.Lifetime = NumberRange.new(1, 1.6)
			pe.Speed = NumberRange.new(2, 4)
			pe.RotSpeed = NumberRange.new(-180, 180)
			pe.SpreadAngle = Vector2.new(70, 70)
			pe.Size = NumberSequence.new(1.0, 0)
			pe.Parent = core
			local keyP = part(
				m,
				"KeyNum",
				Vector3.new(3.6, 3.6, 0.2),
				base * CFrame.new(0, 23.3, -2.15),
				stone,
				nil,
				{ CanCollide = false, Transparency = 1 }
			)
			sign(keyP, Enum.NormalId.Back, tostring(i + 1), 5).TextColor3 = Color3.fromRGB(60, 40, 10)
			local plate = part(
				m,
				"Plate",
				Vector3.new(11, 2.2, 0.5),
				base * CFrame.new(0, 1.7, -3.2),
				acc,
				nil,
				{ CanCollide = false }
			)
			sign(plate, Enum.NormalId.Back, string.upper(st.Name or st.Key), 4)
			for _, r in ipairs({ 0.5, -0.5 }) do
				part(
					m,
					"Chain",
					Vector3.new(12, 0.6, 0.6),
					base * CFrame.new(0, 8, -1.6) * CFrame.Angles(0, 0, r),
					Color3.fromRGB(140, 140, 150),
					Enum.Material.Metal,
					{ CanCollide = false, Transparency = 1 }
				)
			end
			local lockB = Instance.new("BillboardGui")
			lockB.Name = "Lock"
			lockB.Size = UDim2.fromScale(5, 5)
			lockB.MaxDistance = 160
			lockB.Enabled = false
			local ll = Instance.new("TextLabel")
			ll.Size = UDim2.fromScale(1, 1)
			ll.BackgroundTransparency = 1
			ll.TextScaled = true
			ll.Text = "🔒"
			ll.Parent = lockB
			lockB.Parent = core
		else
			-- the two pillars (a plinth, a gold band) + the rounded top made of blocks
			for _, sd in ipairs({ -1, 1 }) do
				part(
					m,
					"Pillar",
					Vector3.new(3.4, 19, 3.4),
					base * CFrame.new(sd * 7.6, 9.5, 0),
					stone,
					Enum.Material.Slate
				)
				part(
					m,
					"Plinth",
					Vector3.new(4.6, 1.6, 4.6),
					base * CFrame.new(sd * 7.6, 0.8, 0),
					dark,
					Enum.Material.Slate
				)
				part(m, "Band", Vector3.new(3.7, 0.7, 3.7), base * CFrame.new(sd * 7.6, 12, 0), GOLD)
			end
			for k = 0, 8 do
				local t = math.pi * k / 8
				part(
					m,
					"ArchTop",
					Vector3.new(3.6, 3.4, 3.4),
					base
						* CFrame.new(math.cos(t) * 7.6, 19 + math.sin(t) * 7.6, 0)
						* CFrame.Angles(0, 0, t - math.pi / 2),
					k % 2 == 0 and stone or dark,
					Enum.Material.Slate
				)
			end
			-- the keystone with the stage's number, the name plate at its foot
			local keyP =
				part(m, "Keystone", Vector3.new(4.4, 4.4, 3.8), base * CFrame.new(0, 27, 0), Color3.new(1, 1, 1))
			sign(keyP, Enum.NormalId.Back, tostring(i + 1), 6).TextColor3 = Color3.fromRGB(30, 24, 44)
			local plate = part(
				m,
				"Plate",
				Vector3.new(15, 2.6, 0.6),
				base * CFrame.new(0, 2.6, -1.4),
				acc,
				nil,
				{ CanCollide = false }
			)
			sign(plate, Enum.NormalId.Back, string.upper(st.Name or st.Key), 4)
			-- the PORTAL inside: a glowing panel with a rounded top (walk into it), a bright core, sparkles swirling off it
			pad = part(
				m,
				"Pad",
				Vector3.new(11.6, 17, 0.6),
				base * CFrame.new(0, 10.2, 0),
				acc,
				Enum.Material.Neon,
				{ CanCollide = false, CanTouch = true, Transparency = 0.15 }
			)
			part(
				m,
				"PadTop",
				Vector3.new(0.6, 11.6, 11.6),
				base * CFrame.new(0, 18.7, 0) * CFrame.Angles(0, math.pi / 2, 0),
				acc,
				Enum.Material.Neon,
				{ Shape = Enum.PartType.Cylinder, CanCollide = false, CanTouch = false, Transparency = 0.15 }
			)
			local core = part(
				m,
				"Core",
				Vector3.new(0.7, 7, 7),
				base * CFrame.new(0, 12, 0) * CFrame.Angles(0, math.pi / 2, 0),
				Color3.new(1, 1, 1),
				Enum.Material.Neon,
				{ Shape = Enum.PartType.Cylinder, CanCollide = false, CanTouch = false, Transparency = 0.25 }
			)
			local pe = Instance.new("ParticleEmitter")
			pe.Name = "Swirl"
			pe.Texture = "rbxasset://textures/particles/sparkles_main.dds"
			pe.Color = ColorSequence.new(Color3.new(1, 1, 1), acc)
			pe.LightEmission = 1
			pe.Rate = 14
			pe.Lifetime = NumberRange.new(1, 1.6)
			pe.Speed = NumberRange.new(2, 4)
			pe.RotSpeed = NumberRange.new(-180, 180)
			pe.SpreadAngle = Vector2.new(60, 60)
			pe.Size = NumberSequence.new(1.2, 0)
			pe.Parent = core
			-- the chains + padlock a locked arch shows (ClientUI shows them for you)
			for _, r in ipairs({ 0.45, -0.45 }) do
				part(
					m,
					"Chain",
					Vector3.new(15, 0.7, 0.7),
					base * CFrame.new(0, 10, -0.6) * CFrame.Angles(0, 0, r),
					Color3.fromRGB(140, 140, 150),
					Enum.Material.Metal,
					{ CanCollide = false, Transparency = 1 }
				)
			end
			local lockB = Instance.new("BillboardGui")
			lockB.Name = "Lock"
			lockB.Size = UDim2.fromScale(6, 6)
			lockB.MaxDistance = 160
			lockB.Enabled = false
			local ll = Instance.new("TextLabel")
			ll.Size = UDim2.fromScale(1, 1)
			ll.BackgroundTransparency = 1
			ll.TextScaled = true
			ll.Text = "🔒"
			ll.Parent = lockB
			lockB.Parent = core
			-- its stage's theme on top of the arch
			local orn = look[3]
			local top = base * CFrame.new(0, 29.4, 0)
			local function o(size, cf, color, mat, props)
				props = props or {}
				props.CanCollide = false
				return part(m, "Ornament", size, top * cf, color, mat, props)
			end
			if orn == "flames" then
				for k = -1, 1 do
					o(
						Vector3.new(1.6, 3.4 - math.abs(k), 1.6),
						CFrame.new(k * 1.8, 1.4, 0) * CFrame.Angles(0, math.rad(45), 0),
						k == 0 and Color3.fromRGB(255, 220, 90) or acc,
						Enum.Material.Neon
					)
				end
			elseif orn == "bubbles" or orn == "stars" then
				for k = -1, 1 do
					o(
						Vector3.one * (k == 0 and 2.5 or 1.8),
						CFrame.new(k * 2.4, k == 0 and 2.2 or 1.2, 0),
						acc,
						Enum.Material.Neon,
						{ Shape = Enum.PartType.Ball }
					)
				end
			elseif orn == "barrels" then
				o(
					Vector3.new(3, 2.4, 2.4),
					CFrame.new(0, 1.3, 0) * CFrame.Angles(0, 0, math.pi / 2),
					Color3.fromRGB(230, 190, 40),
					nil,
					{ Shape = Enum.PartType.Cylinder }
				)
				o(
					Vector3.new(0.4, 2.5, 2.5),
					CFrame.new(0, 2.6, 0) * CFrame.Angles(0, 0, math.pi / 2),
					acc,
					Enum.Material.Neon,
					{ Shape = Enum.PartType.Cylinder }
				)
			elseif orn == "candy" then
				for k = -1, 1, 2 do
					o(Vector3.new(0.9, 5, 0.9), CFrame.new(k * 2.2, 2.2, 0), Color3.new(1, 1, 1))
					o(Vector3.new(1, 1, 1), CFrame.new(k * 2.2, 2.2, 0), acc)
				end
				o(Vector3.one * 2.6, CFrame.new(0, 1.6, 0), acc, nil, { Shape = Enum.PartType.Ball })
			elseif orn == "leaves" then
				for k = -1, 1 do
					o(
						Vector3.new(4, 0.5, 2),
						CFrame.new(k * 2, 1.2, 0) * CFrame.Angles(0, 0, k * 0.5),
						acc,
						Enum.Material.Grass
					)
				end
			elseif orn == "bolts" then
				o(Vector3.new(1, 3, 0.6), CFrame.new(-0.4, 2.2, 0) * CFrame.Angles(0, 0, 0.4), acc, Enum.Material.Neon)
				o(Vector3.new(1, 3, 0.6), CFrame.new(0.4, 0.4, 0) * CFrame.Angles(0, 0, 0.4), acc, Enum.Material.Neon)
			else -- crystals / spikes: a cluster of tall points
				for k = -1, 1 do
					o(
						Vector3.new(1.4, 4.4 - math.abs(k) * 1.4, 1.4),
						CFrame.new(k * 1.9, 1.9 - math.abs(k) * 0.6, 0) * CFrame.Angles(0, math.rad(45), k * -0.35),
						acc,
						orn == "crystals" and Enum.Material.Glass or nil,
						{ Transparency = orn == "crystals" and 0.1 or 0 }
					)
				end
			end
		end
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
