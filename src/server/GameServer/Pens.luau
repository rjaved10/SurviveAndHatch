-- =====================================================================
--  PENS  (GameServer > Pens)
--  7 pens in a row at the back of the hub. Each player gets one. The
--  fence is rebuilt when the pen is upgraded, so a better pen is BIGGER.
--  Over each pen floats the owner's headshot + name.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local Data, notify, Format = Ctx.Data, Ctx.notify, Ctx.Format
	local hasPass, potionOn, boostMult = Ctx.hasPass, Ctx.potionOn, Ctx.boostMult

	local API = {}
	local Pens, PenOf = {}, {}
	API.Pens, API.PenOf = Pens, PenOf

	local WOOD = Color3.fromRGB(206, 108, 70) -- rope rail
	local POST = Color3.fromRGB(122, 56, 40) -- studded posts
	local SIGN = Color3.fromRGB(196, 100, 74) -- studded wooden sign
	local FLOOR = Color3.fromRGB(236, 112, 74) -- orange studded pen floor
	local STUD = "rbxassetid://85966910078391"
	local function studs(p, faces, tile)
		for _, face in ipairs(faces) do
			local t = Instance.new("Texture")
			t.Name = "SH_StudTex"
			t.Texture = STUD
			t.Face = face
			t.StudsPerTileU, t.StudsPerTileV = tile or 2, tile or 2
			t.ZIndex = 1
			t.Parent = p
			-- shade patches under the studs (reference look: squares in slightly different tones)
			local pt = Instance.new("Texture")
			pt.Name = "SH_Patches"
			pt.Texture = "rbxassetid://78955959291834"
			pt.Face = face
			pt.StudsPerTileU, pt.StudsPerTileV = 64, 64
			pt.ZIndex = 0
			pt.Parent = p
		end
	end
	local ALL = { Enum.NormalId.Top, Enum.NormalId.Front, Enum.NormalId.Back, Enum.NormalId.Left, Enum.NormalId.Right }
	local GATE = 10 -- gate opening in the front fence

	local function penLevel(d)
		return math.clamp(d and d.PenLevel or 1, 1, #Config.PenLevels)
	end
	-- every pen is the same WIDTH and upgrading makes it LONGER. 2x pens for giant pets (owner, 2026-10-17:
	-- "bigger pens", U-shape hub - 5 in the back, 1 each side): 88 wide, 88 deep at level 1 .. 190 at level 18
	local PEN_W = 88
	API.PEN_W = PEN_W
	local function sizeFor(lv)
		return 88 + (lv - 1) * 6
	end
	API.sizeFor = sizeFor

	local function part(name, size, cf, color, parent, mat)
		local p = Instance.new("Part")
		p.Name = name
		p.Size = size
		p.CFrame = cf
		p.Color = color
		p.Material = mat or Enum.Material.SmoothPlastic
		p.Anchored = true
		p.TopSurface = Enum.SurfaceType.Smooth
		p.BottomSurface = Enum.SurfaceType.Smooth
		p.Parent = parent
		return p
	end
	local function label(parent, text, size, pos, color, font)
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.Size = size
		l.Position = pos
		l.Text = text
		l.TextScaled = true
		l.Font = font or Enum.Font.FredokaOne
		l.TextColor3 = color or Color3.new(1, 1, 1)
		local st = Instance.new("UIStroke")
		st.Thickness = 3
		st.Parent = l
		l.Parent = parent
		return l
	end

	-- PEN THEMES (owner: "pen upgrades should include different designs based on your pen level, the higher the
	-- cooler looking" -> 6 themes, one every 3 levels, made in Claude Design: tools/claude_design/pens/ThemeN.js ->
	-- V17Assets.PenKits.ThemeN with Post / Rail / Arch / Pillar). No kit loaded = the old wooden fence.
	local THEME_FLOOR = {
		Color3.fromRGB(236, 112, 74), -- 1 Farm (orange)
		Color3.fromRGB(176, 166, 146), -- 2 Stone
		Color3.fromRGB(128, 134, 146), -- 3 Steel
		Color3.fromRGB(172, 214, 240), -- 4 Crystal
		Color3.fromRGB(46, 44, 66), -- 5 Neon
		Color3.fromRGB(132, 72, 192), -- 6 Royal
	}
	-- each theme's FLOOR, rendered FLAT (owner: "is this supposed to be grass it looks like donuts" - the baked stud
	-- bump drew rings from above) (owner 2026-10-25 pen redesign, block-built: pens_v2/make_pens.py tile() rendered top-down by
	-- tools/claude_design/tile_render.py) - an 8 x 8 stud tile repeated over the floor: Farm grass + straw (owner: "u
	-- can u put eggs on wood?"), Stone flagstones, Steel diamond plate, Crystal ice tiles, Neon grid, Royal carpet
	local THEME_FLOOR_TEX = {
		"rbxassetid://131848141269907",
		"rbxassetid://73957549464216",
		"rbxassetid://134415564366028",
		"rbxassetid://96821472320983",
		"rbxassetid://95346163160881",
		"rbxassetid://103092144887793",
	}
	local function themeOf(lv)
		return math.clamp(math.ceil(lv / 3), 1, 6)
	end
	local curKit -- (the kit the pen being built uses; set by build)
	local function kitPiece(name)
		return curKit and curKit:FindFirstChild(name)
	end
	-- one X-fence panel between two posts (a, b on the ground)
	local function fencePanel(a, b, parent)
		local mid = (a + b) / 2
		local len = (b - a).Magnitude
		if len < 0.5 then
			return
		end
		local cf = CFrame.lookAt(mid, b) -- -Z along the fence
		local rail = kitPiece("Rail")
		if rail then
			-- the kit's rail (9 long along X), stretched to this panel
			local m = rail:Clone()
			local piv = CFrame.new(mid) * (cf - cf.Position) * CFrame.Angles(0, math.pi / 2, 0)
			local k = len / 9
			local piv0 = m:GetPivot() -- (read once: moving the parts would move the pivot)
			for _, bp in ipairs(m:GetDescendants()) do
				if bp:IsA("BasePart") then
					local rel = piv0:ToObjectSpace(bp.CFrame)
					bp.Size = Vector3.new(bp.Size.X * k, bp.Size.Y, bp.Size.Z)
					bp.CFrame = piv * CFrame.new(rel.X * k, rel.Y, rel.Z) * (rel - rel.Position)
				end
			end
			m.WorldPivot = piv
			m.Parent = parent
			return
		end
		local rope = part(
			"Rope",
			Vector3.new(len, 0.9, 0.9),
			cf * CFrame.new(0, 3.5, 0) * CFrame.Angles(0, math.pi / 2, 0),
			WOOD,
			parent
		)
		rope.Shape = Enum.PartType.Cylinder
	end
	local function fencePost(pos, parent)
		local kp = kitPiece("Post")
		if kp then
			local m = kp:Clone()
			m:PivotTo(CFrame.new(pos))
			m.Parent = parent
			return
		end
		local post = part("Post", Vector3.new(1.6, 4.6, 1.6), CFrame.new(pos + Vector3.new(0, 2.3, 0)), POST, parent)
		studs(post, ALL, 1)
	end
	-- a straight fence from a to b with posts every ~9 studs (and a post at both ends)
	local function fenceLine(a, b, parent)
		local len = (b - a).Magnitude
		local n = math.max(1, math.round(len / 9))
		for i = 0, n do
			local p = a:Lerp(b, i / n)
			fencePost(p, parent)
			if i > 0 then
				fencePanel(a:Lerp(b, (i - 1) / n), p, parent)
			end
		end
		-- an invisible wall so pets/players can't squeeze through the X gaps
		local wall = part(
			"FenceBlock",
			Vector3.new(1, 5, len),
			CFrame.lookAt((a + b) / 2 + Vector3.new(0, 2.5, 0), b + Vector3.new(0, 2.5, 0)),
			POST,
			parent
		)
		wall.Transparency = 1
	end

	-- the pen's geometry for a level: floor, fence with a gate, upgrade sign, cash pad
	local function build(pen, lv)
		if pen.Built then
			pen.Built:Destroy()
		end
		local f = Instance.new("Folder")
		f.Name = "Built"
		pen.Built = f
		local W, D = PEN_W, sizeFor(lv)
		local theme = themeOf(lv)
		local kits = ReplicatedStorage:FindFirstChild("V17Assets")
			and ReplicatedStorage.V17Assets:FindFirstChild("PenKits")
		curKit = kits and kits:FindFirstChild("Theme" .. theme)
		-- pens can face any way (Facing attribute, degrees: 0 = gate faces -Z). The anchor is the
		-- middle of the FRONT edge; the pen grows away from it. We build it as if it faced -Z,
		-- then turn everything around the pen's centre at the end.
		local yaw = math.rad(pen.Model:GetAttribute("Facing") or 0)
		local F = Vector3.new(-math.sin(yaw), 0, -math.cos(yaw))
		local center0 = pen.Back - F * (D / 2)
		local back = Vector3.new(center0.X, 0, center0.Z - D / 2)
		pen.VBack = back
		local R = CFrame.new(center0) * CFrame.Angles(0, yaw, 0) * CFrame.new(-center0)
		pen.Orient = function(cf)
			return R * cf
		end
		local x0, x1 = back.X - W / 2, back.X + W / 2
		local zBack, zFront = back.Z + D, back.Z -- the anchor is the FRONT edge: pens stay close to the path and grow backwards
		local center = Vector3.new(back.X, 0, back.Z + D / 2)
		pen.Center, pen.Size, pen.Depth, pen.Front = center, W, D, zFront
		local floor = part(
			"Floor",
			Vector3.new(W, 0.2, D),
			CFrame.new(center + Vector3.new(0, 0.1, 0)),
			curKit and THEME_FLOOR[theme] or FLOOR,
			f,
			Enum.Material.Plastic
		)
		floor.CanCollide = false
		floor.CastShadow = false
		floor.Size = Vector3.new(W, 0.3, D)
		floor.CFrame = CFrame.new(center + Vector3.new(0, 0.15, 0))
		-- (Farm: the SAME grass as the hub ground round it - its own tile read as "a whole diff color from the grass
		-- outside" - owner)
		local ftex = curKit and curKit:GetAttribute("BlockKit") and theme ~= 1 and THEME_FLOOR_TEX[theme]
		if curKit and curKit:GetAttribute("BlockKit") and theme == 1 then
			floor.Color = Color3.new(0.486275, 0.847059, 0.109804) -- (= MapParts.HubMap.Floor)
		end
		if ftex then -- (the theme's own floor tile, its studs baked in)
			local t = Instance.new("Texture")
			t.Name = "ThemeFloor"
			t.Texture = ftex
			t.Face = Enum.NormalId.Top
			t.StudsPerTileU, t.StudsPerTileV = 8, 8
			t.Parent = floor
			floor.Color = Color3.new(1, 1, 1)
		else
			studs(floor, { Enum.NormalId.Top }, 1)
		end
		-- yard (pen area checks) and roam area (where pets wander)
		local yard = part("Yard", Vector3.new(W, 1, D), CFrame.new(center + Vector3.new(0, 0.5, 0)), FLOOR, f)
		yard.Transparency, yard.CanCollide, yard.CanQuery, yard.CanTouch = 1, false, false, false
		pen.Yard = yard
		local roam =
			part("RoamArea", Vector3.new(W - 7, 1, D - 9), CFrame.new(center + Vector3.new(0, 0.5, 1)), FLOOR, f)
		roam.Transparency, roam.CanCollide, roam.CanQuery, roam.CanTouch = 1, false, false, false
		-- fence: back, sides, front with a gate in the middle
		local y = 0
		fenceLine(Vector3.new(x0, y, zBack), Vector3.new(x1, y, zBack), f)
		fenceLine(Vector3.new(x0, y, zFront), Vector3.new(x0, y, zBack), f)
		fenceLine(Vector3.new(x1, y, zFront), Vector3.new(x1, y, zBack), f)
		-- the theme's gate arch over the gate, and its big pillars on the four corners. With an arch its legs ARE the
		-- gate posts: the front fence stops just outside them (owner: "overlap" - a post stood inside each leg)
		local arch, pillar = kitPiece("Arch"), kitPiece("Pillar")
		-- (from the arch's real width + a stud: side lanterns / torches on its legs stay clear - owner: "lanterns
		-- are blocked")
		local gateHalf = arch and (arch:GetExtentsSize().X / 2 + 1.2) or GATE / 2
		fenceLine(Vector3.new(x0, y, zFront), Vector3.new(back.X - gateHalf, y, zFront), f)
		fenceLine(Vector3.new(back.X + gateHalf, y, zFront), Vector3.new(x1, y, zFront), f)
		if arch then
			local m = arch:Clone()
			m:PivotTo(CFrame.new(back.X, 0, zFront))
			m.Parent = f
			-- (owner: "make sure this isn't go through able"): a solid invisible block each side of the gate - the arch
			-- leg AND the gap out to where the fence starts - so the only way in is through the opening
			for _, sd in ipairs({ -1, 1 }) do
				local inner, outer = 4.85, gateHalf + 0.6
				local wall = part(
					"GateBlock",
					Vector3.new(outer - inner, 9, 2),
					CFrame.new(back.X + sd * (inner + outer) / 2, 4.5, zFront),
					FLOOR,
					f
				)
				wall.Transparency, wall.CanQuery, wall.CanTouch = 1, false, false
			end
		end
		if pillar then
			for _, cpos in ipairs({
				Vector3.new(x0, 0, zFront),
				Vector3.new(x1, 0, zFront),
				Vector3.new(x0, 0, zBack),
				Vector3.new(x1, 0, zBack),
			}) do
				local m = pillar:Clone()
				m:PivotTo(CFrame.new(cpos))
				m.Parent = f
				local wall =
					part("PillarBlock", Vector3.new(2.6, 8, 2.6), CFrame.new(cpos + Vector3.new(0, 4, 0)), FLOOR, f)
				wall.Transparency, wall.CanQuery, wall.CanTouch = 1, false, false
			end
		end
		-- (the sign + pad frames are kit pieces too: grab them before the kit is let go)
		local signFrameKit, padFrameKit = kitPiece("SignFrame"), kitPiece("Pad")
		curKit = nil
		-- upgrade sign set into the front fence, left of the gate (faces the hub)
		local signX = back.X - GATE / 2 - math.max(5.5, (W / 2 - GATE / 2) / 2)
		-- (owner 2026-10-25, a reference sign: a NAVY studded board on one post - "Upgrade Pen", "Lv. 1 > Lv.2" in green
		-- and a white price panel - that reacts when you point at it and click it: ClientFX + ClientUI)
		local NAVY = Color3.fromRGB(28, 40, 104)
		local board = part(
			"UpgradeBoard",
			Vector3.new(8, 5, 0.8),
			CFrame.new(signX, 3.6, zFront - 1.1) * CFrame.Angles(0, math.pi, 0), -- upright (owner: was tilted back 10 deg)
			NAVY,
			f
		)
		studs(board, { Enum.NormalId.Front, Enum.NormalId.Back, Enum.NormalId.Top }, 1)
		local signFrame = signFrameKit -- (the theme's frame round the board: posts each side + a crest on top)
		if signFrame then
			local m = signFrame:Clone()
			m:PivotTo(CFrame.new(signX, 0, zFront - 1.1) * CFrame.Angles(0, math.pi, 0))
			m.Parent = f
		end
		local leg = part("SignLeg", Vector3.new(1.1, 1.2, 0.6), CFrame.new(signX, 0.6, zFront - 1.1), NAVY, f)
		studs(leg, ALL, 1)
		local sg = Instance.new("SurfaceGui")
		sg.Face = Enum.NormalId.Back
		sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
		sg.PixelsPerStud = 40
		sg.LightInfluence = 0
		sg.Parent = board
		local nextLv = Config.PenLevels[lv + 1]
		label(sg, "Upgrade Pen", UDim2.fromScale(0.9, 0.2), UDim2.fromScale(0.05, 0.04), Color3.new(1, 1, 1))
		pen.UpInfo = label(
			sg,
			nextLv and ("Lv. " .. lv .. " > Lv. " .. (lv + 1)) or ("Lv. " .. lv .. " (MAX)"),
			UDim2.fromScale(0.86, 0.2),
			UDim2.fromScale(0.07, 0.25),
			Color3.fromRGB(150, 255, 60)
		)
		-- what you GET, small under it: "+40% cash · +1 egg spot" (the pen's total cash bonus there)
		if nextLv then
			label(
				sg,
				"+" .. math.floor((nextLv.Mult - 1) * 100 + 0.5) .. "% cash · +1 egg spot",
				UDim2.fromScale(0.8, 0.1),
				UDim2.fromScale(0.1, 0.46),
				Color3.fromRGB(215, 225, 255)
			).UIStroke.Thickness =
				2
		end
		local btn = Instance.new("Frame")
		btn.Name = "BuyButton" -- pulses on the owner's screen when they can afford it; grows when pointed at (ClientUI)
		btn.Size = UDim2.fromScale(0.76, 0.32)
		-- (anchored at its MIDDLE: the press / hover / pulse scale it from its top-left corner otherwise, and it slid
		-- sideways - owner: "why is it like leaning to the right when i click on it")
		btn.AnchorPoint = Vector2.new(0.5, 0.5)
		btn.Position = UDim2.fromScale(0.5, 0.76)
		btn.BackgroundColor3 = nextLv and Color3.fromRGB(235, 238, 245) or Color3.fromRGB(120, 120, 130)
		do -- the white price panel (light top, soft grey bottom), a dark rim
			local g = Instance.new("UIGradient")
			g.Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(200, 205, 215))
			g.Rotation = 90
			g.Parent = btn
			local st = Instance.new("UIStroke")
			st.Thickness = 4
			st.Color = Color3.fromRGB(20, 24, 50)
			st.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
			st.Parent = btn
		end
		local c = Instance.new("UICorner")
		c.CornerRadius = UDim.new(0.18, 0)
		c.Parent = btn
		btn.Parent = sg
		pen.UpCost = label(
			btn,
			nextLv and ("$" .. Format(nextLv.Cost)) or "⭐ MAX",
			UDim2.fromScale(0.9, 0.8),
			UDim2.fromScale(0.05, 0.1),
			Color3.new(1, 1, 1)
		)
		local pp = Instance.new("ProximityPrompt")
		pp.ActionText = nextLv and "Upgrade Pen" or "Max Level"
		pp.ObjectText = nextLv and ("$" .. Format(nextLv.Cost)) or ""
		pp.HoldDuration = 0.4
		pp.MaxActivationDistance = 10
		pp.RequiresLineOfSight = false
		pp.Enabled = nextLv ~= nil
		-- (kept unparented: the refresh code still updates it, but players CLICK the sign instead of pressing E)
		local cd = Instance.new("ClickDetector")
		cd.MaxActivationDistance = 40
		cd.Parent = board
		cd.MouseClick:Connect(function(plr)
			API.upgrade(plr, pen)
		end)
		-- cash pad just inside the gate: step on it to collect what your pets made
		local padPos = Vector3.new(back.X + GATE / 2 + 4, 0, zFront + 4.5)
		part(
			"CollectBase",
			Vector3.new(6, 0.4, 6),
			CFrame.new(padPos + Vector3.new(0, 0.2, 0)),
			Color3.fromRGB(60, 60, 70),
			f
		)
		local pad = part(
			"CollectPad",
			Vector3.new(5, 0.5, 5),
			CFrame.new(padPos + Vector3.new(0, 0.3, 0)),
			Color3.fromRGB(80, 220, 110),
			f,
			Enum.Material.Neon
		)
		pad.CanCollide = false
		pen.CollectPad = pad
		local padFrame = padFrameKit -- (the theme's frame round the pad, low enough to walk over)
		if padFrame then
			local m = padFrame:Clone()
			m:PivotTo(CFrame.new(padPos))
			m.Parent = f
		end
		local bb = Instance.new("BillboardGui")
		bb.Size = UDim2.new(6, 0, 2.2, 0)
		bb.StudsOffset = Vector3.new(0, 2.6, 0)
		bb.MaxDistance = 36 -- (only up close: every pen's labels piled up on screen)
		bb.LightInfluence = 0
		bb.Parent = pad
		label(bb, "💰 COLLECT", UDim2.fromScale(1, 0.45), UDim2.fromScale(0, 0), Color3.fromRGB(255, 220, 90))
		pen.BankLabel =
			label(bb, "$0", UDim2.fromScale(1, 0.55), UDim2.fromScale(0, 0.45), Color3.fromRGB(120, 255, 140))
		-- you spawn just OUTSIDE your gate, looking in at your pen
		pen.Spawn = CFrame.lookAt(Vector3.new(back.X, 3, zFront - 6), Vector3.new(back.X, 3, zFront + 10))
		-- turn the whole pen to face the way it should
		if yaw ~= 0 then
			for _, d in ipairs(f:GetDescendants()) do
				if d:IsA("BasePart") then
					d.CFrame = R * d.CFrame
				end
			end
			pen.Spawn = R * pen.Spawn
		end
		pen.Model:SetAttribute("Size", W)
		pen.Model:SetAttribute("SizeX", W)
		pen.Model:SetAttribute("SizeZ", D)
		pen.Model:SetAttribute("Center", center)
		-- (Size / SizeZ are the pen's own width / length; a side pen is turned 90 degrees, so on the map its
		-- length runs along X: these are the floor's real extents along the world axes)
		local sideways = math.abs(math.sin(yaw)) > 0.5
		pen.Model:SetAttribute("WorldSizeX", sideways and D or W)
		pen.Model:SetAttribute("WorldSizeZ", sideways and W or D)
		f.Parent = pen.Model
		API.showBank(pen)
	end

	-- the owner's headshot + name, high over the pen (everyone sees it)
	local function makeOwnerIcon(pen)
		local a = Instance.new("Part")
		a.Name = "OwnerIconPoint"
		a.Size = Vector3.new(1, 1, 1)
		a.Transparency = 1
		a.Anchored, a.CanCollide, a.CanQuery, a.CanTouch = true, false, false, false
		local yaw = math.rad(pen.Model:GetAttribute("Facing") or 0)
		a.CFrame = CFrame.new(pen.Back - Vector3.new(-math.sin(yaw), 0, -math.cos(yaw)) * 44 + Vector3.new(0, 80, 0)) -- over the middle of the pen, above even the biggest (70-stud) pets
		a.Parent = pen.Model
		local bb = Instance.new("BillboardGui")
		bb.Name = "OwnerIcon"
		bb.Size = UDim2.fromOffset(120, 130)
		bb.LightInfluence = 0
		bb.AlwaysOnTop = true -- pets and their labels can never hide whose pen it is
		bb.MaxDistance = 400
		bb.Enabled = false
		bb.Parent = a
		local ring = Instance.new("Frame")
		ring.Size = UDim2.fromOffset(84, 84)
		ring.Position = UDim2.fromOffset(18, 0)
		ring.BackgroundColor3 = Color3.fromRGB(30, 30, 40)
		local rc = Instance.new("UICorner")
		rc.CornerRadius = UDim.new(1, 0)
		rc.Parent = ring
		local rs = Instance.new("UIStroke")
		rs.Thickness = 3
		rs.Color = Color3.new(1, 1, 1)
		rs.Parent = ring
		ring.Parent = bb
		local img = Instance.new("ImageLabel")
		img.BackgroundTransparency = 1
		img.Size = UDim2.fromScale(1, 1)
		local ic = Instance.new("UICorner")
		ic.CornerRadius = UDim.new(1, 0)
		ic.Parent = img
		img.Parent = ring
		local name = label(bb, "", UDim2.fromOffset(120, 30), UDim2.fromOffset(0, 92), Color3.new(1, 1, 1))
		pen.Icon, pen.IconImage, pen.IconName = bb, img, name
	end

	for _, m in ipairs(workspace:WaitForChild("Hub"):WaitForChild("Pens"):GetChildren()) do
		local anchor = m:FindFirstChild("Anchor")
		if anchor then
			local pen = {
				Index = m:GetAttribute("Index") or (#Pens + 1),
				Model = m,
				Owner = nil,
				Back = Vector3.new(anchor.Position.X, 0, anchor.Position.Z),
			}
			makeOwnerIcon(pen)
			m:SetAttribute("Owner", 0)
			m:SetAttribute("Level", 1)
			table.insert(Pens, pen)
		end
	end
	table.sort(Pens, function(a, b)
		return a.Index < b.Index
	end)

	-- the pets on show in the pen (best ones, up to the pen's slot count) and what they earn
	-- everything that multiplies your pets' cash (not the Cash Potion: that's added where it applies)
	local function incomeMult(plr, d)
		local m = Config.PenLevels[penLevel(d)].Mult
		m *= Config.RebirthCashMult(d.Rebirths) -- (every rebirth: more cash)
		if hasPass(plr, "VIP") then
			m *= 2
		end
		m *= 1 + (plr:GetAttribute("FriendBoost") or 0) / 100
		m *= boostMult()
		return m
	end
	-- the cash BOOSTS on top (VIP x2, Cash Potion, friends, cash events) - the HUD shows them as "(x2)" next to
	-- your money (owner: "shouldn't money have x2 next to it cause i have vip"); pen level / rebirths aren't boosts
	local function cashBoost(plr, d)
		local m = hasPass(plr, "VIP") and 2 or 1
		m *= 1 + (plr:GetAttribute("FriendBoost") or 0) / 100
		m *= boostMult()
		if potionOn(d, "Cash") then
			m *= 2
		end
		return m
	end
	task.spawn(function()
		while true do
			for plr, d in pairs(Data) do
				if typeof(plr) == "Instance" and plr.Parent then
					local ok, m = pcall(cashBoost, plr, d)
					if ok then
						local v = math.floor(m * 100 + 0.5) / 100
						if plr:GetAttribute("CashBoost") ~= v then
							plr:SetAttribute("CashBoost", v)
						end
					end
				end
			end
			task.wait(1)
		end
	end)
	local LockN = {} -- [plr] = how many of their pen pets are locked right now (a change redraws the pen)
	local LockedIds = {} -- [plr] = { [pet id] = name } locked right now
	local WokeEvent = Ctx.remote("RemoteEvent", "PetWoke") -- (the client sparkles the pets that woke up)
	local function penPets(plr)
		local d = Data[plr]
		if not d then
			return {}, 0
		end
		-- the pets you equipped (Pets panel) live in your pen and earn cash
		local byId = {}
		for _, p in ipairs(d.Pets) do
			byId[p.Id] = p
		end
		local shown, income = {}, 0
		-- (a pet from a stage you haven't reached again since your rebirth earns only Config.PetLockShare)
		local spd = Ctx.effSpeed and Ctx.effSpeed(plr) or 0
		local lockN = 0
		local lockedIds = {}
		for _, id in ipairs(d.Equipped) do
			local p = byId[id]
			local def = p and Config.GetPetDef(p.Name)
			if def then
				local inc = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG, p.Power)
				if Config.PetLockStage(def, d.Rebirths, plr:GetAttribute("AreaMax") or 1) then
					inc *= Config.PetLockShare
					lockN += 1
					lockedIds[id] = def.Name
				end
				table.insert(shown, { Pet = p, Def = def, Income = inc })
				income += inc
			end
		end
		LockN[plr] = lockN
		LockedIds[plr] = lockedIds
		local mult = incomeMult(plr, d) * (potionOn(d, "Cash") and 2 or 1)
		income *= mult
		plr:SetAttribute("IncomeMult", mult) -- (the My Pets cards show the same real pay as the pen tags - ClientUI)
		-- (each pet's tag shows what it REALLY earns - VIP, pen level, rebirths, boosts included. Owner: "dog gives 67
		-- im getting 624" - the tag showed its base pay)
		for _, e in ipairs(shown) do
			e.Income = math.floor(e.Income * mult + 0.5)
		end
		return shown, income
	end

	-- what your BEST n pets would earn in your pen (whether they're in it or not), without a Cash Potion: potion
	-- prices use it, so taking your pets out first doesn't make potions cheap
	function API.bestIncomeOf(plr, n)
		local d = Data[plr]
		if not d then
			return 0
		end
		local list = {}
		-- (a pet locked since your rebirth counts at its locked share - owner: "wayy to much money": right after a
		-- rebirth potions were priced on pets that only earn 15%)
		local spd = Ctx.effSpeed and Ctx.effSpeed(plr) or 0
		for _, p in ipairs(d.Pets or {}) do
			local def = Config.GetPetDef(p.Name)
			if def then
				local inc = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG, p.Power)
				if Config.PetLockStage(def, d.Rebirths, plr:GetAttribute("AreaMax") or 1) then
					inc *= Config.PetLockShare
				end
				table.insert(list, inc)
			end
		end
		table.sort(list, function(a, b)
			return a > b
		end)
		local sum = 0
		for i = 1, math.min(n or 3, #list) do
			sum += list[i]
		end
		return sum * incomeMult(plr, d)
	end

	API.penPets = penPets -- (BossFights: your best pen pets fight beside you)
	-- your pets' cash per second (without the Cash Potion's x2: potion prices are based on it)
	function API.incomeOf(plr)
		local d = Data[plr]
		local _, inc = penPets(plr)
		if d and potionOn(d, "Cash") then
			inc /= 2
		end
		return inc
	end

	function API.showBank(pen)
		local d = pen.Owner and Data[pen.Owner]
		local bank = d and math.floor(d.PenBank or 0) or 0
		if pen.BankLabel then
			pen.BankLabel.Text = "$" .. Format(bank)
		end
		pen.Model:SetAttribute("Bank", bank)
	end

	function API.refreshPen(plr)
		local pen = PenOf[plr]
		local d = Data[plr]
		if not pen or not d then
			return
		end
		local lv = penLevel(d)
		if pen.Model:GetAttribute("Level") ~= lv or not pen.Built then
			pen.Model:SetAttribute("Level", lv)
			build(pen, lv)
		end
		local shown, income = penPets(plr)
		local names = {}
		for _, e in ipairs(shown) do
			-- Name:Level:Income:Mut:KG:Gender:Id
			table.insert(
				names,
				e.Def.Name
					.. ":"
					.. (e.Pet.Level or 1)
					.. ":"
					.. e.Income
					.. ":"
					.. (e.Pet.Mut or "")
					.. ":"
					.. (e.Pet.KG or 1)
					.. ":"
					.. (e.Pet.Gender or "M")
					.. ":"
					.. e.Pet.Id
			)
		end
		pen.Model:SetAttribute("PetList", table.concat(names, ","))
		pen.Model:SetAttribute("Income", income)
		pen.Income = income
		plr:SetAttribute("PenIncome", math.floor(income))
		-- what a day away pays (the same sum as the login payout: capped at the pen level's Offline hours)
		local offHrs = Config.PenLevels[lv].Offline or 2
		plr:SetAttribute("OfflinePerDay", math.floor(API.incomeOf(plr) * Config.OfflineRate * offHrs * 3600))
	end

	function API.assignPen(plr)
		for _, pen in ipairs(Pens) do
			if not pen.Owner then
				pen.Owner = plr
				PenOf[plr] = pen
				plr:SetAttribute("Pen", pen.Index)
				pen.Model:SetAttribute("Owner", plr.UserId)
				pen.IconName.Text = plr.DisplayName
				pen.Icon.Enabled = true
				task.spawn(function()
					local ok, img = pcall(
						Players.GetUserThumbnailAsync,
						Players,
						plr.UserId,
						Enum.ThumbnailType.HeadShot,
						Enum.ThumbnailSize.Size150x150
					)
					if ok and pen.Owner == plr then
						pen.IconImage.Image = img
					end
				end)
				return pen
			end
		end
		return nil
	end

	function API.releasePen(plr)
		local pen = PenOf[plr]
		if not pen then
			return
		end
		PenOf[plr] = nil
		pen.Owner = nil
		pen.Income = 0
		pen.Model:SetAttribute("Owner", 0)
		pen.Model:SetAttribute("PetList", "")
		pen.Model:SetAttribute("Income", 0)
		pen.Model:SetAttribute("Level", 1)
		pen.Icon.Enabled = false
		pen.IconImage.Image = ""
		pen.IconName.Text = ""
		build(pen, 1)
	end

	function API.inOwnPen(plr, margin)
		local pen = PenOf[plr]
		local root = plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if not pen or not pen.Yard or not root then
			return false
		end
		local rel = pen.Yard.CFrame:PointToObjectSpace(root.Position)
		local m = margin or 3
		return math.abs(rel.X) < pen.Yard.Size.X / 2 + m
			and math.abs(rel.Z) < pen.Yard.Size.Z / 2 + m
			and math.abs(rel.Y) < 20
	end

	function API.spawnCFrame(plr)
		local pen = PenOf[plr]
		-- a pen model can override where its owner appears (SpawnPos attribute, e.g. pens on a diagonal path)
		local sp = pen and pen.Model and pen.Model:GetAttribute("SpawnPos")
		if typeof(sp) == "Vector3" then
			local c = pen.Center and Vector3.new(pen.Center.X, sp.Y, pen.Center.Z) or sp + Vector3.new(0, 0, 1)
			if pen.Orient and pen.Center then
				local rc = pen.Orient(CFrame.new(pen.Center)).Position
				c = Vector3.new(rc.X, sp.Y, rc.Z)
			end
			return CFrame.lookAt(sp, c)
		end
		-- tutorial done: you appear right in the middle of your gate, facing into your pen
		local d = Ctx.Data and Ctx.Data[plr]
		if pen and pen.Spawn and d and (tonumber(d.Tutorial) or 99) >= 99 then
			return pen.Spawn
		end
		-- still in the tutorial: just outside your gate, facing the stages (-Z) - the first step is to steal an egg
		if pen and pen.Spawn then
			local pos = pen.Spawn.Position + Vector3.new(math.random() * 3 - 1.5, 0, math.random() * 2 - 1)
			return CFrame.lookAt(pos, pos + Vector3.new(0, 0, -10))
		end
		return CFrame.new(Ctx.HUB_SPAWN)
	end

	-- upgrading: the pen gets bigger and holds more pets
	local lastUpgrade = {}
	function API.upgrade(plr, pen)
		if lastUpgrade[plr] and os.clock() - lastUpgrade[plr] < 0.5 then
			return
		end
		lastUpgrade[plr] = os.clock()
		if pen.Owner ~= plr then
			notify(plr, "That's not your pen! Yours has your picture over it.", "warn")
			return
		end
		local d = Data[plr]
		if not d then
			return
		end
		local lv = penLevel(d)
		local nextLv = Config.PenLevels[lv + 1]
		if not nextLv then
			notify(plr, "⭐ Your pen is already MAX level!", "good")
			return
		end
		if d.Coins < nextLv.Cost then
			notify(plr, "You need $" .. Format(nextLv.Cost) .. " to upgrade your pen!", "warn")
			return
		end
		d.Coins -= nextLv.Cost
		d.PenLevel = lv + 1
		Ctx.questProgress(plr, "UpgradePen", 1)
		-- (the full refresh: it also moves the eggs on the floor into the bigger layout)
		local refresh = Ctx.refreshPen or API.refreshPen
		refresh(plr)
		Ctx.sync(plr)
		notify(
			plr,
			"🏡 Pen upgraded to LEVEL "
				.. d.PenLevel
				.. "! It's bigger and your pets earn x"
				.. nextLv.Mult
				.. " cash!",
			"legendary"
		)
		Ctx.FxEvent:FireClient(plr, "Sound", "Upgrade")
	end

	-- collecting cash: step on the pad in your pen
	local lastCollect = {}
	local function collectBank(pen, plr)
		if pen.Owner ~= plr then
			return
		end
		local now = os.clock()
		if lastCollect[plr] and now - lastCollect[plr] < 0.5 then
			return
		end
		local d = Data[plr]
		local bank = d and math.floor(d.PenBank or 0) or 0
		if bank <= 0 then
			return
		end
		lastCollect[plr] = now
		d.PenBank -= bank
		d.Coins += bank
		Ctx.questProgress(plr, "EarnCoins", bank)
		Ctx.questProgress(plr, "Collect", bank)
		API.showBank(pen)
		Ctx.sync(plr)
		notify(plr, "+$" .. Format(bank) .. " collected from your pets!", "coins") -- (plays the coin sound once)
	end
	local function onPad(pen)
		local padPart = pen.CollectPad
		local plr = pen.Owner
		local root = plr and plr.Character and plr.Character:FindFirstChild("HumanoidRootPart")
		if not padPart or not padPart.Parent or not root then
			return false
		end
		local rel = root.Position - padPart.Position
		return Vector3.new(rel.X, 0, rel.Z).Magnitude < 3.6 and rel.Y > -2 and rel.Y < 7
	end
	task.spawn(function()
		while true do
			task.wait(0.2)
			for _, pen in ipairs(Pens) do
				local inside = pen.Owner ~= nil and onPad(pen)
				if inside and not pen.OnPad then
					pen.OnPad, pen.PadAt = true, os.clock()
					collectBank(pen, pen.Owner)
				elseif inside and os.clock() - (pen.PadAt or 0) > 3 then
					pen.PadAt = os.clock()
					collectBank(pen, pen.Owner)
				elseif not inside then
					pen.OnPad = false
				end
			end
		end
	end)

	-- pets earn money every second (waits on the cash pad, or goes straight to you with Auto Collect)
	task.spawn(function()
		while true do
			task.wait(1)
			for _, pen in ipairs(Pens) do
				local plr = pen.Owner
				local d = plr and Data[plr]
				if d then
					-- (kept up to date even at 0: offline earnings mustn't pay for pets you sold)
					-- (without a Cash Potion's x2: offline pay mustn't run boosted for hours)
					d.LastIncome = API.incomeOf(plr) or 0
					-- (you just reached a locked pet's stage - or rebirthed: redraw the pen so it pays the new amount)
					if pen.LockN ~= LockN[plr] then
						-- (a pet that was locked and isn't now just WOKE UP - you reached its stage: celebrate it,
						-- owner: "sure" to "a pop-up + sparkle when a locked pet unlocks again")
						local woke = {}
						for id, name in pairs(pen.LockedIds or {}) do
							if not (LockedIds[plr] or {})[id] and table.find(d.Equipped, id) then
								table.insert(woke, name)
							end
						end
						pen.LockN = LockN[plr]
						pen.LockedIds = LockedIds[plr]
						API.refreshPen(plr)
						for _, name in ipairs(woke) do
							notify(plr, "🔓 Your " .. name .. " woke up! Earning full cash again!", "legendary")
						end
						if #woke > 0 then
							WokeEvent:FireClient(plr, woke)
						end
					end
				end
				if d and pen.Income and pen.Income > 0 then
					if hasPass(plr, "AutoCollect") then
						d.Coins += pen.Income
						plr:SetAttribute("Cash", math.floor(d.Coins)) -- (the HUD's money ticks up every second)
						pen.AutoTick = (pen.AutoTick or 0) + 1
						if pen.AutoTick % 4 == 0 then
							Ctx.sync(plr)
						end
					else
						d.PenBank = (d.PenBank or 0) + pen.Income
					end
					API.showBank(pen)
				end
			end
		end
	end)

	for _, pen in ipairs(Pens) do
		build(pen, 1)
	end
	Players.PlayerRemoving:Connect(function(plr)
		lastUpgrade[plr], lastCollect[plr] = nil, nil
	end)

	return API
end
