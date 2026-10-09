--!nocheck
-- BUILD SHOPS: rebuilds the visual Sell stall, Trails stall and Fuse Machine in Workspace.Hub.ShopModels
-- to match the owner's reference (studded posts, striped awnings, glowing studded ground rings,
-- blue studded fuse machine). Run in EDIT mode: execute_luau(datamodel = Edit, code = <this file>).
-- The old models are moved to ServerStorage.ShopBackup first (nothing is deleted).
-- SUPERSEDED 2026-10-09: the shops are now FLUX/TRELLIS meshes (model-3d skill, Downloads/SurviveAndHatch_Models/Shops).
-- Re-running this replaces those meshes with the old part-built versions.
-- Only visuals change: the logic copies in Workspace.Hub.Shops (prompts, labels) are untouched.
local ServerStorage = game:GetService("ServerStorage")
local CHS = game:GetService("ChangeHistoryService")

local STUD = "rbxassetid://85966910078391" -- the map's box studs (same as floors / pens)
local PATCH = "rbxassetid://78955959291834" -- shade patches under the studs
local ALL = {
	Enum.NormalId.Top,
	Enum.NormalId.Bottom,
	Enum.NormalId.Front,
	Enum.NormalId.Back,
	Enum.NormalId.Left,
	Enum.NormalId.Right,
}

local function studs(p, faces)
	for _, face in ipairs(faces or ALL) do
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

-- a part in the model's local space (front of the shop = local -Z, the pivot's LookVector)
local function mk(model, root, name, size, localCF, color, opts)
	opts = opts or {}
	local p = Instance.new(opts.Class or "Part")
	if opts.Shape then
		p.Shape = opts.Shape
	end
	p.Name = name
	p.Size = size
	p.CFrame = root * localCF
	p.Color = color
	p.Material = opts.Material or Enum.Material.SmoothPlastic
	p.Anchored = true
	p.CanCollide = opts.Collide ~= false
	p.CanQuery = opts.Query == true
	p.CanTouch = false
	p.CastShadow = opts.Shadow ~= false
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if opts.Transparency then
		p.Transparency = opts.Transparency
	end
	if opts.Studs ~= false then
		studs(p, opts.Faces)
	end
	p.Parent = model
	return p
end

_G.__shopMk = mk

-- ------------------------------------------------------------------ market stall (Sell / Trails)
-- W x D footprint, posts H tall at the front, roof sloping up to the back
local function stall(name, root, look)
	local m = Instance.new("Model")
	m.Name = name
	local W, D, H = 13, 9, 9.5
	local hw, hd = W / 2, D / 2
	-- 4 posts (studded), with grey joint blocks at the rail and at the top (Trails look)
	for _, sx in ipairs({ -1, 1 }) do
		for _, sz in ipairs({ -1, 1 }) do
			local h = sz < 0 and H or H + 1.2 -- back posts a little taller: the roof slopes to the front
			local x, z = sx * (hw - 0.6), sz * (hd - 0.6)
			mk(m, root, "Post", Vector3.new(1, h, 1), CFrame.new(x, h / 2, z), look.Post)
			if look.Joint then
				mk(m, root, "Joint", Vector3.new(1.4, 0.9, 1.4), CFrame.new(x, 3.2, z), look.Joint)
				mk(m, root, "Joint", Vector3.new(1.4, 0.9, 1.4), CFrame.new(x, h - 0.45, z), look.Joint)
				mk(m, root, "Foot", Vector3.new(1.4, 0.6, 1.4), CFrame.new(x, 0.3, z), look.Joint)
			end
		end
	end
	-- low rails round the front and both sides (open at the back for the shopkeeper)
	local function rail(y, thick, color)
		mk(m, root, "Rail", Vector3.new(W - 1.2, thick, 0.7), CFrame.new(0, y, -(hd - 0.6)), color)
		for _, sx in ipairs({ -1, 1 }) do
			mk(m, root, "Rail", Vector3.new(0.7, thick, D - 1.2), CFrame.new(sx * (hw - 0.6), y, 0), color)
		end
	end
	rail(3.3, 0.8, look.RailTop) -- the counter top
	rail(2.2, 0.35, look.Rail)
	rail(1.3, 0.35, look.Rail)
	-- striped awning: strips running front-to-back, sloping down to the front
	local strips = 8
	local sw = (W + 1.4) / strips
	local roofLen = D + 2.2
	local rise = 1.2
	local tilt = math.atan2(rise, D)
	for i = 1, strips do
		local x = -(W + 1.4) / 2 + (i - 0.5) * sw
		local col = (i % 2 == 1) and look.Awning or look.Awning2
		mk(
			m,
			root,
			"Awning",
			Vector3.new(sw, 0.5, roofLen),
			CFrame.new(x, H + 0.6 + rise / 2, -0.4) * CFrame.Angles(-tilt, 0, 0),
			col,
			{ Collide = false }
		)
		-- front valance: a flat band (Sell) or a scalloped edge (Trails)
		-- the roof's front edge (rotating the strip by -tilt drops its front end)
		local frontZ = -0.4 - (roofLen / 2) * math.cos(tilt)
		local frontY = H + 0.6 + rise / 2 - (roofLen / 2) * math.sin(tilt)
		if look.Scallop then
			mk(
				m,
				root,
				"Valance",
				Vector3.new(sw, 0.6, 0.35),
				CFrame.new(x, frontY - 0.3, frontZ),
				col,
				{ Collide = false }
			)
			local sc = mk(
				m,
				root,
				"Scallop",
				Vector3.new(0.35, sw * 0.98, sw * 0.98),
				CFrame.new(x, frontY - 0.6, frontZ) * CFrame.Angles(0, math.rad(90), 0),
				col,
				{ Shape = Enum.PartType.Cylinder, Collide = false, Studs = false }
			)
			sc.Name = "Scallop"
		else
			mk(
				m,
				root,
				"Valance",
				Vector3.new(sw, 1.1, 0.35),
				CFrame.new(x, frontY - 0.55, frontZ),
				col,
				{ Collide = false }
			)
		end
	end
	return m
end

-- glowing studded ring on the ground in front of a shop
local function groundRing(model, root, color, glow, radius, z)
	local disc = mk(
		model,
		root,
		"RingDisc",
		Vector3.new(0.2, radius * 2, radius * 2),
		CFrame.new(0, 0.12, z) * CFrame.Angles(0, 0, math.rad(90)),
		color,
		{ Shape = Enum.PartType.Cylinder, Collide = false, Transparency = 0.12, Shadow = false }
	)
	disc.Material = Enum.Material.SmoothPlastic
	local rim = mk(
		model,
		root,
		"RingRim",
		Vector3.new(0.16, radius * 2 + 0.9, radius * 2 + 0.9),
		CFrame.new(0, 0.1, z) * CFrame.Angles(0, 0, math.rad(90)),
		glow,
		{
			Shape = Enum.PartType.Cylinder,
			Collide = false,
			Studs = false,
			Material = Enum.Material.Neon,
			Shadow = false,
		}
	)
	rim.Transparency = 0.15
	local l = Instance.new("PointLight")
	l.Color = glow
	l.Range = radius * 1.6
	l.Brightness = 1.2
	l.Parent = disc
end

-- ------------------------------------------------------------------ fuse machine
local function fuseMachine(root)
	local m = Instance.new("Model")
	m.Name = "FuseMachine"
	local S = 1.35 -- reference: the machine is bigger than the stall next to it
	local function mk(model, r, name, size, cf, color, opts)
		return _G.__shopMk(model, r, name, size * S, CFrame.new(cf.Position * S) * cf.Rotation, color, opts)
	end
	local BLUE = Color3.fromRGB(45, 95, 225)
	local DBLUE = Color3.fromRGB(52, 62, 112) -- the dome is dark navy in the reference
	local NAVY = Color3.fromRGB(64, 76, 132)
	local DARK = Color3.fromRGB(60, 64, 82)
	local DARKER = Color3.fromRGB(42, 44, 58)
	local CYAN = Color3.fromRGB(80, 220, 255)
	-- base plinth
	mk(m, root, "Base", Vector3.new(15, 1, 11), CFrame.new(0, 0.5, 0), DARKER)
	mk(m, root, "BaseTrim", Vector3.new(15.6, 0.4, 11.6), CFrame.new(0, 0.2, 0), DARK)
	-- main body
	mk(m, root, "Body", Vector3.new(9, 7, 8), CFrame.new(0, 4.5, 0.5), BLUE)
	mk(m, root, "BodyBand", Vector3.new(9.4, 0.8, 8.4), CFrame.new(0, 1.4, 0.5), DARK)
	-- blocky dome on top: stacked studded cylinders
	local radii = { 4.4, 4.0, 3.4, 2.6, 1.6 }
	for i, r in ipairs(radii) do
		mk(
			m,
			root,
			"Dome",
			Vector3.new(0.9, r * 2, r * 2),
			CFrame.new(0, 8 + (i - 0.5) * 0.9, 0.5) * CFrame.Angles(0, 0, math.rad(90)),
			i % 2 == 1 and DBLUE or NAVY,
			{ Shape = Enum.PartType.Cylinder }
		)
	end
	-- top cap with a glowing window
	mk(m, root, "Cap", Vector3.new(3.2, 1.2, 2.4), CFrame.new(0, 13, 0.5), DARK)
	mk(
		m,
		root,
		"CapLight",
		Vector3.new(2.2, 0.6, 0.2),
		CFrame.new(0, 13.1, -0.75),
		CYAN,
		{ Material = Enum.Material.Neon, Studs = false }
	)
	-- the glowing "?" panel on the front
	local frame = mk(m, root, "PanelFrame", Vector3.new(6.4, 6, 0.6), CFrame.new(0, 4.6, -3.7), DARK)
	frame.Name = "PanelFrame"
	local panel =
		mk(m, root, "Panel", Vector3.new(5.4, 5, 0.3), CFrame.new(0, 4.6, -4.05), Color3.fromRGB(245, 250, 255), {
			Studs = false, -- bright white but not Neon: Neon blooms and washes the ? out
		})
	local sg = Instance.new("SurfaceGui")
	sg.Face = Enum.NormalId.Front
	sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
	sg.PixelsPerStud = 14 -- (TextScaled tops out at 100 px: keep the canvas small so the ? fills it)
	sg.LightInfluence = 0
	sg.Parent = panel
	local q = Instance.new("TextLabel")
	q.BackgroundTransparency = 1
	q.Size = UDim2.fromScale(1, 1)
	q.Text = "?"
	q.TextScaled = true
	q.FontFace = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
	q.TextColor3 = Color3.fromRGB(40, 90, 200)
	local qs = Instance.new("UIStroke")
	qs.Color = Color3.fromRGB(20, 30, 70)
	qs.Thickness = 4
	qs.Parent = q
	q.Parent = sg
	local pl = Instance.new("PointLight")
	pl.Color = Color3.fromRGB(190, 230, 255)
	pl.Range = 12
	pl.Brightness = 2
	pl.Parent = panel
	-- tank on the right (seen from the front: local -X, the model faces -Z) with a cyan light strip
	mk(
		m,
		root,
		"Tank",
		Vector3.new(7.5, 3.2, 3.2),
		CFrame.new(-5.6, 4.75, 1) * CFrame.Angles(0, 0, math.rad(90)),
		DARK,
		{ Shape = Enum.PartType.Cylinder }
	)
	mk(m, root, "TankCap", Vector3.new(3.4, 0.6, 3.4), CFrame.new(-5.6, 8.8, 1), DARKER)
	mk(
		m,
		root,
		"TankLight",
		Vector3.new(0.4, 4.5, 0.25),
		CFrame.new(-5.6, 4.8, -0.65),
		CYAN,
		{ Material = Enum.Material.Neon, Studs = false }
	)
	-- pipe from the dome to the tank
	mk(m, root, "Pipe", Vector3.new(0.9, 0.9, 0.9), CFrame.new(-3.6, 10.6, 1), DARK)
	mk(m, root, "Pipe", Vector3.new(2.6, 0.9, 0.9), CFrame.new(-4.9, 10.6, 1), DARK)
	mk(m, root, "Pipe", Vector3.new(0.9, 1.8, 0.9), CFrame.new(-5.9, 9.6, 1), DARK)
	-- side vents on the left
	for i = 0, 2 do
		mk(m, root, "Vent", Vector3.new(0.4, 0.5, 3), CFrame.new(4.6, 3.4 + i * 1.2, 0.5), DARKER)
	end
	return m
end

-- ------------------------------------------------------------------ build
local rec = CHS:TryBeginRecording("Rebuild shops like the reference")
local hub = workspace.Hub
local models = hub.ShopModels
local backup = ServerStorage:FindFirstChild("ShopBackup") or Instance.new("Folder")
backup.Name = "ShopBackup"
backup.Parent = ServerStorage

local function floorY(pos)
	local rp = RaycastParams.new()
	rp.FilterType = Enum.RaycastFilterType.Exclude
	rp.FilterDescendantsInstances = { models, hub.Shops }
	local hit = workspace:Raycast(pos + Vector3.new(0, 30, 0), Vector3.new(0, -80, 0), rp)
	return hit and hit.Position.Y or 0.5
end

local report = {}
local function replace(name, builder)
	local old = models:FindFirstChild(name)
	-- re-running: the current model is one of ours; replace it but keep the original backup
	if old and old:GetAttribute("BuiltBy") == "build_shops" then
		local piv0 = old:GetPivot()
		old:Destroy()
		old = Instance.new("Model")
		old.Name = name
		old.WorldPivot = piv0
		old:SetAttribute("Throwaway", true)
	end
	if not old then
		table.insert(report, name .. ": missing, skipped")
		return
	end
	-- always place from the ORIGINAL model's spot (kept in the backup), so re-running doesn't drift
	local orig = backup:FindFirstChild(name)
	local piv = (orig or old):GetPivot()
	local pos = Vector3.new(piv.X, floorY(piv.Position), piv.Z)
	local root = CFrame.new(pos) * piv.Rotation
	if name ~= "FuseMachine" then
		root = root * CFrame.new(0, 0, -1.5) -- the stalls' backs sat in the front wall: step 1.5 forward
	end
	local new = builder(root)
	new.Name = name
	-- back the old one up (keep the newest backup under its own name)
	-- keep the very first original in ServerStorage.ShopBackup; anything else is ours and can go
	if not old:GetAttribute("Throwaway") and not backup:FindFirstChild(name) then
		old.Parent = backup
	else
		old:Destroy()
	end
	new:SetAttribute("BuiltBy", "build_shops")
	new.Parent = models
	new.WorldPivot = root
	local _, size = new:GetBoundingBox()
	table.insert(
		report,
		string.format("%s: rebuilt, %d parts, %.0f x %.0f x %.0f", name, #new:GetChildren(), size.X, size.Y, size.Z)
	)
end

replace("SellStall", function(root)
	local m = stall("SellStall", root, {
		Post = Color3.fromRGB(112, 90, 98),
		RailTop = Color3.fromRGB(118, 112, 126),
		Rail = Color3.fromRGB(112, 82, 74),
		Awning = Color3.fromRGB(232, 30, 34),
		Awning2 = Color3.fromRGB(246, 246, 246),
	})
	groundRing(m, root, Color3.fromRGB(50, 220, 90), Color3.fromRGB(80, 255, 130), 7.5, -7.5)
	return m
end)
replace("TrailsShop", function(root)
	local m = stall("TrailsShop", root, {
		Post = Color3.fromRGB(122, 74, 52),
		Joint = Color3.fromRGB(128, 128, 142),
		RailTop = Color3.fromRGB(128, 128, 142),
		Rail = Color3.fromRGB(122, 74, 52),
		Awning = Color3.fromRGB(250, 215, 40),
		Awning2 = Color3.fromRGB(250, 250, 240),
		Scallop = true,
	})
	groundRing(m, root, Color3.fromRGB(255, 225, 60), Color3.fromRGB(255, 240, 90), 7.5, -7.5)
	return m
end)
replace("FuseMachine", fuseMachine)

if rec then
	CHS:FinishRecording(rec, Enum.FinishRecordingOperation.Commit)
end
return table.concat(report, "\n")
