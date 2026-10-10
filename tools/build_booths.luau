--!nocheck
-- BUILD BOOTHS (Edit mode): Sell / Trails / Potion booths from clean studded blocks, after the FLUX designs.
-- Each booth: back wall, two side walls, a waist-high front counter, a big open window above it (room for a
-- shopkeeper inside), corner posts and a roof (striped awning or purple shingle roof).
-- Front of a booth = the pivot's -Z. Replaces Workspace.Hub.ShopModels.<SellStall|TrailsShop|PotionShop>,
-- keeping its glowing ground ring; the replaced model goes to ServerStorage.ModelBackup.
-- The Fuse Machine comes back from ServerStorage.ShopPartBuilt (the studded block version).
local SS = game:GetService("ServerStorage")
local CHS = game:GetService("ChangeHistoryService")
local STUD = "rbxassetid://85966910078391"
local PATCH = "rbxassetid://78955959291834"
local ALL = {
	Enum.NormalId.Top,
	Enum.NormalId.Bottom,
	Enum.NormalId.Front,
	Enum.NormalId.Back,
	Enum.NormalId.Left,
	Enum.NormalId.Right,
}

local function studs(p)
	for _, face in ipairs(ALL) do
		local t = Instance.new("Texture")
		t.Name = "SH_StudTex"
		t.Texture = STUD
		t.Face = face
		t.StudsPerTileU, t.StudsPerTileV = 1, 1
		t.ZIndex = 1
		t.Parent = p
		local pt = Instance.new("Texture")
		pt.Name = "SH_Patches"
		pt.Texture = PATCH
		pt.Face = face
		pt.StudsPerTileU, pt.StudsPerTileV = 64, 64
		pt.ZIndex = 0
		pt.Parent = p
	end
end

local function mk(model, root, name, size, cf, color, o)
	o = o or {}
	local p = Instance.new("Part")
	if o.Shape then
		p.Shape = o.Shape
	end
	p.Name = name
	p.Size = size
	p.CFrame = root * cf
	p.Color = color
	p.Material = o.Material or Enum.Material.SmoothPlastic
	p.Anchored = true
	p.CanCollide = o.Collide ~= false
	p.CanQuery, p.CanTouch = false, false
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if o.Transparency then
		p.Transparency = o.Transparency
	end
	if o.Studs ~= false then
		studs(p)
	end
	p.Parent = model
	return p
end

local function dark(c, k)
	return c:Lerp(Color3.new(0, 0, 0), k or 0.25)
end

-- W wide (x), D deep (z), front at -D/2
local W, D = 12, 9
local WALL_H = 8.5 -- top of the walls / bottom of the roof
local COUNTER_H = 3.4
local T = 0.8 -- wall thickness

local function booth(name, root, s)
	local m = Instance.new("Model")
	m.Name = name
	local hw, hd = W / 2, D / 2
	-- floor plate (the shopkeeper stands on it)
	mk(m, root, "Floor", Vector3.new(W - 0.3, 0.4, D - 0.3), CFrame.new(0, 0.2, 0), s.Floor)
	-- back wall + side walls (lower band darker, like the reference)
	mk(m, root, "BackWall", Vector3.new(W, WALL_H, T), CFrame.new(0, WALL_H / 2, hd - T / 2), s.Wall)
	for _, sx in ipairs({ -1, 1 }) do
		mk(
			m,
			root,
			"SideWall",
			Vector3.new(T, WALL_H, D - T),
			CFrame.new(sx * (hw - T / 2), WALL_H / 2, -T / 2),
			s.Wall
		)
		-- low band
		mk(
			m,
			root,
			"WallBase",
			Vector3.new(T + 0.3, 1.2, D - T + 0.1),
			CFrame.new(sx * (hw - T / 2), 0.6, -T / 2),
			s.Base
		)
	end
	mk(m, root, "BackBase", Vector3.new(W + 0.4, 1.3, T + 0.4), CFrame.new(0, 0.65, hd - T / 2), s.Base)
	-- front counter (waist high) with a top that sticks out, and a panel on the front
	mk(m, root, "Counter", Vector3.new(W - 2 * T, COUNTER_H, T), CFrame.new(0, COUNTER_H / 2, -hd + T / 2), s.Wall)
	mk(
		m,
		root,
		"CounterTop",
		Vector3.new(W + 0.4, 0.6, T + 1.4),
		CFrame.new(0, COUNTER_H + 0.3, -hd + T / 2 - 0.3),
		s.Top
	)
	mk(
		m,
		root,
		"CounterPanel",
		Vector3.new(W - 2 * T - 2, COUNTER_H - 1.4, 0.3),
		CFrame.new(0, COUNTER_H / 2, -hd - 0.1),
		s.Panel or dark(s.Wall, 0.15)
	)
	-- corner posts (front pair carries the roof over the open window)
	for _, sx in ipairs({ -1, 1 }) do
		for _, sz in ipairs({ -1, 1 }) do
			mk(
				m,
				root,
				"Post",
				Vector3.new(1.4, WALL_H + 0.4, 1.4), -- sticks out 0.1 past the walls: no z-fighting
				CFrame.new(sx * (hw - 0.6), (WALL_H + 0.4) / 2, sz * (hd - 0.6)),
				s.Post
			)
			if s.Joint then
				for _, y in ipairs({ 0.4, COUNTER_H + 0.3, WALL_H - 0.05 }) do
					mk(
						m,
						root,
						"Joint",
						Vector3.new(1.7, 0.8, 1.7),
						CFrame.new(sx * (hw - 0.6), y, sz * (hd - 0.6)),
						s.Joint
					)
				end
			end
		end
	end
	-- header beam over the window
	mk(m, root, "Header", Vector3.new(W - 2 * T, 1, T), CFrame.new(0, WALL_H - 0.5, -hd + T / 2), s.Post)
	-- roof
	if s.Roof == "awning" then
		local strips = 8
		local sw = (W + 2) / strips
		local len = D + 3
		local rise = 2
		local tilt = math.atan2(rise, len)
		local cy = WALL_H + 0.6 + rise / 2
		for i = 1, strips do
			local x = -(W + 2) / 2 + (i - 0.5) * sw
			local col = (i % 2 == 1) and s.Stripe1 or s.Stripe2
			mk(
				m,
				root,
				"Awning",
				Vector3.new(sw, 0.5, len),
				CFrame.new(x, cy, -1) * CFrame.Angles(-tilt, 0, 0),
				col,
				{ Collide = false }
			)
			local fz = -1 - (len / 2) * math.cos(tilt)
			local fy = cy - (len / 2) * math.sin(tilt)
			if s.Scallop then
				mk(
					m,
					root,
					"Valance",
					Vector3.new(sw, 0.9, 0.3),
					CFrame.new(x, fy - 0.45, fz),
					col,
					{ Collide = false }
				)
				mk(
					m,
					root,
					"Scallop",
					Vector3.new(0.3, sw * 0.98, sw * 0.98),
					CFrame.new(x, fy - 0.9, fz) * CFrame.Angles(0, math.rad(90), 0),
					col,
					{ Shape = Enum.PartType.Cylinder, Collide = false, Studs = false }
				)
			else
				mk(
					m,
					root,
					"Valance",
					Vector3.new(sw, 1.3, 0.3),
					CFrame.new(x, fy - 0.65, fz),
					col,
					{ Collide = false }
				)
			end
		end
		-- roof box under the awning (the reference has a solid top)
		mk(m, root, "RoofBox", Vector3.new(W + 0.4, 0.8, D + 0.4), CFrame.new(0, WALL_H + 0.4, 0), s.Post)
	else -- stepped shingle roof (potion)
		local layers = 5
		for i = 0, layers - 1 do
			local k = 1 - i / layers
			local w, d = (W + 3) * k + 1, (D + 3) * k + 1
			mk(
				m,
				root,
				"Roof",
				Vector3.new(w, 1, d),
				CFrame.new(0, WALL_H + 0.5 + i, 0),
				i % 2 == 0 and s.Roof1 or s.Roof2
			)
		end
		mk(m, root, "RoofTrim", Vector3.new(W + 4.2, 0.4, D + 4.2), CFrame.new(0, WALL_H + 0.25, 0), s.Trim)
		mk(m, root, "RoofTip", Vector3.new(1, 1.6, 1), CFrame.new(0, WALL_H + layers + 0.8, 0), s.Trim)
	end
	-- props on the counter
	local topY = COUNTER_H + 0.6
	local cz = -hd + T / 2 - 0.2
	if s.Props == "coins" then
		for i, x in ipairs({ -3.5, -2.6, -1.8, 2.2, 3.1 }) do
			for j = 0, (i % 3) do
				mk(
					m,
					root,
					"Coin",
					Vector3.new(0.25, 1, 1),
					CFrame.new(x, topY + 0.13 + j * 0.27, cz) * CFrame.Angles(0, 0, math.rad(90)),
					Color3.fromRGB(255, 200, 40),
					{ Shape = Enum.PartType.Cylinder, Collide = false, Studs = false, Material = Enum.Material.Metal }
				)
			end
		end
	elseif s.Props == "spools" then
		local cols = { Color3.fromRGB(255, 80, 80), Color3.fromRGB(80, 200, 255), Color3.fromRGB(120, 230, 90) }
		for i, x in ipairs({ -3, 0, 3 }) do
			mk(
				m,
				root,
				"Spool",
				Vector3.new(1.4, 1.2, 1.2),
				CFrame.new(x, topY + 0.8, cz),
				cols[i],
				{ Shape = Enum.PartType.Cylinder, Collide = false, Studs = false, Material = Enum.Material.Neon }
			)
			for _, dx in ipairs({ -0.7, 0.7 }) do
				mk(
					m,
					root,
					"SpoolRim",
					Vector3.new(0.2, 1.6, 1.6),
					CFrame.new(x + dx, topY + 0.8, cz),
					Color3.fromRGB(150, 100, 60),
					{ Shape = Enum.PartType.Cylinder, Collide = false, Studs = false }
				)
			end
		end
	elseif s.Props == "potions" then
		local cols = { Color3.fromRGB(255, 70, 130), Color3.fromRGB(90, 230, 110), Color3.fromRGB(70, 160, 255) }
		for i, x in ipairs({ -3.2, 0, 3.2 }) do
			mk(m, root, "Bottle", Vector3.new(1.4, 1.4, 1.4), CFrame.new(x, topY + 0.7, cz), cols[i], {
				Shape = Enum.PartType.Ball,
				Collide = false,
				Studs = false,
				Material = Enum.Material.Glass,
				Transparency = 0.15,
			})
			mk(
				m,
				root,
				"Neck",
				Vector3.new(0.5, 0.7, 0.5),
				CFrame.new(x, topY + 1.65, cz),
				Color3.fromRGB(230, 240, 255),
				{ Collide = false, Studs = false, Material = Enum.Material.Glass, Transparency = 0.3 }
			)
			mk(
				m,
				root,
				"Cork",
				Vector3.new(0.45, 0.3, 0.45),
				CFrame.new(x, topY + 2.15, cz),
				Color3.fromRGB(160, 110, 70),
				{ Collide = false, Studs = false }
			)
		end
	end
	return m
end

local STYLE = {
	SellStall = {
		Floor = Color3.fromRGB(100, 100, 110),
		Wall = Color3.fromRGB(132, 132, 144),
		Base = Color3.fromRGB(96, 96, 106),
		Post = Color3.fromRGB(108, 108, 120),
		Top = Color3.fromRGB(165, 105, 60),
		Roof = "awning",
		Stripe1 = Color3.fromRGB(232, 30, 34),
		Stripe2 = Color3.fromRGB(246, 246, 246),
		Props = "coins",
	},
	TrailsShop = {
		Floor = Color3.fromRGB(120, 76, 48),
		Wall = Color3.fromRGB(160, 100, 62),
		Base = Color3.fromRGB(120, 72, 44),
		Post = Color3.fromRGB(116, 70, 44),
		Joint = Color3.fromRGB(150, 150, 162),
		Top = Color3.fromRGB(150, 150, 162),
		Panel = Color3.fromRGB(136, 82, 50),
		Roof = "awning",
		Scallop = true,
		Stripe1 = Color3.fromRGB(250, 210, 30),
		Stripe2 = Color3.fromRGB(250, 250, 240),
		Props = "spools",
	},
	PotionShop = {
		Floor = Color3.fromRGB(130, 90, 190),
		Wall = Color3.fromRGB(196, 160, 240),
		Base = Color3.fromRGB(150, 110, 210),
		Post = Color3.fromRGB(116, 64, 180),
		Top = Color3.fromRGB(150, 100, 220),
		Roof = "shingle",
		Roof1 = Color3.fromRGB(140, 70, 220),
		Roof2 = Color3.fromRGB(165, 95, 240),
		Trim = Color3.fromRGB(255, 205, 60),
		Props = "potions",
	},
}

local rec = CHS:TryBeginRecording("Studded block booths")
local models = workspace.Hub.ShopModels
local bk = SS:FindFirstChild("ModelBackup") or Instance.new("Folder")
bk.Name = "ModelBackup"
bk.Parent = SS
local out = {}
for name, s in pairs(STYLE) do
	local cur = models:FindFirstChild(name)
	local root = cur and cur.WorldPivot or workspace.Hub.Shops[name]:GetPivot()
	-- floor height under the spot
	local rp = RaycastParams.new()
	rp.FilterType = Enum.RaycastFilterType.Exclude
	rp.FilterDescendantsInstances = { models, workspace.Hub.Shops }
	local hit = workspace:Raycast(root.Position + Vector3.new(0, 30, 0), Vector3.new(0, -80, 0), rp)
	root = CFrame.new(root.X, hit and hit.Position.Y or root.Y, root.Z) * root.Rotation
	local m = booth(name, root, s)
	if cur then
		for _, c in ipairs(cur:GetChildren()) do
			if c.Name == "RingDisc" or c.Name == "RingRim" then
				c:Clone().Parent = m
			end
		end
		cur.Parent = bk
	end
	m.WorldPivot = root
	m:SetAttribute("BuiltBy", "build_booths")
	m.Parent = models
	table.insert(out, name .. " built, " .. #m:GetChildren() .. " parts")
end
-- the studded Fuse Machine back from the part-built backup
local fusePB = SS:FindFirstChild("ShopPartBuilt") and SS.ShopPartBuilt:FindFirstChild("FuseMachine")
if fusePB then
	local cur = models:FindFirstChild("FuseMachine")
	if cur then
		cur.Parent = bk
	end
	local f = fusePB:Clone()
	f.Parent = models
	table.insert(out, "FuseMachine restored (studded blocks)")
end
if rec then
	CHS:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
end
return table.concat(out, "\n")
