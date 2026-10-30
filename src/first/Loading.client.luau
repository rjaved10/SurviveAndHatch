--!strict
-- LOADING SCREEN (ReplicatedFirst > Loading - runs before everything else; owner, 2026-10-18: "make a loading
-- screen", tester: "it lagged even on my computer when loading ... ask users for a lower quality or higher quality")
--   1. the studio logo (Brickbound Interactive), a progress bar and tips while the map, pets and eggs load
--   2. then: LOW or HIGH quality? Low sets the player's "LowGraphics" attribute (ClientFX: no shadows / post
--      effects / clouds, particles at a quarter, other players' pen pets drawn lighter)
-- (owner, 2026-10-25: "the menu ... just doesn't look good and cool" - rebuilt as Claude Design mockup C,
-- "Disaster Chase": a storm wall chases three pets along the loading bar to the SAFE ZONE flag, under a big
-- tilted SURVIVE & HATCH! logo. Mockup: https://claude.ai/artifact/4QuxxoaAY2MVmWFYD2vFhQ)
local Players = game:GetService("Players")
local ReplicatedFirst = game:GetService("ReplicatedFirst")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ContentProvider = game:GetService("ContentProvider")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local INK = Color3.fromRGB(29, 20, 48)
local BODY = Font.new("rbxasset://fonts/families/FredokaOne.json")
local HEAVY = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic)

-- art (ReplicatedFirst runs before ReplicatedStorage modules are there, so the ids live here)
local LOGO = "rbxassetid://117534673552420" -- UI/brickbound_logo.jpg
local STUD = "rbxassetid://85966910078391" -- the map's stud overlay (UIKit.STUD)
local BOLT_SHEET = "rbxassetid://70989430820166" -- AIIcons sheet 2, "bolt" = cell 12
local BOLT_OFFSET = Vector2.new(3 * 128 + 4, 128 + 4)
local STAR_SHEET = "rbxassetid://104690081173023" -- AIIcons sheet 1, "star" = cell 12 too
local STAR_OFFSET = BOLT_OFFSET
local PETS = { -- pet photos (PetIcons): the three runners, back to front
	{ id = "rbxassetid://114312080888103", size = 160, x = -540 }, -- Bunny
	{ id = "rbxassetid://87661133677677", size = 170, x = -395 }, -- Kitty
	{ id = "rbxassetid://137871085260029", size = 195, x = -235 }, -- Thunder Pup
}

local gui = Instance.new("ScreenGui")
gui.Name = "LoadingScreen"
gui.IgnoreGuiInset = true
gui.ResetOnSpawn = false
gui.DisplayOrder = 1000
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling

local function make(class: string, props: { [string]: any }, children: { Instance }?): any
	local i = Instance.new(class)
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(i :: any)[k] = v
		end
	end
	for _, c in ipairs(children or {}) do
		c.Parent = i
	end
	i.Parent = props.Parent
	return i
end
local function corner(r: number)
	return make("UICorner", { CornerRadius = UDim.new(0, r) })
end
local function border(t: number)
	return make("UIStroke", { Color = INK, Thickness = t, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end
local function vgrad(top: Color3, mid: Color3, bottom: Color3)
	return make("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, top),
			ColorSequenceKeypoint.new(0.5, mid),
			ColorSequenceKeypoint.new(1, bottom),
		}),
		Rotation = 90,
	})
end
-- body text: Fredoka, outlined at the one rule (10% of the text height) unless it sits on a white card
local function text(props: { [string]: any }, outlined: boolean?)
	local l = make("TextLabel", {
		BackgroundTransparency = 1,
		FontFace = BODY,
		TextColor3 = Color3.new(1, 1, 1),
	})
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(l :: any)[k] = v
		end
	end
	if outlined ~= false then
		make("UIStroke", { Color = INK, Thickness = math.max(2, math.floor(l.TextSize * 0.1 + 0.5)), Parent = l })
	end
	l.Parent = props.Parent
	return l
end
-- a chunky title word: drop shadow + ink outline underneath, a gradient face on top
local function bigWord(
	parent: Instance,
	word: string,
	size: number,
	pos: Vector2,
	w: number,
	colors: { Color3 },
	rot: number
)
	local function layer(y: number, face: boolean)
		local l = make("TextLabel", {
			BackgroundTransparency = 1,
			FontFace = HEAVY,
			Text = word,
			TextScaled = true, -- (TextSize stops at 100)
			Size = UDim2.fromOffset(w, size * 1.05),
			Position = UDim2.fromOffset(pos.X, pos.Y + y),
			Rotation = rot,
			TextColor3 = face and Color3.new(1, 1, 1) or INK,
			Parent = parent,
		})
		if face then
			vgrad(colors[1], colors[2], colors[3]).Parent = l
		else
			make("UIStroke", { Color = INK, Thickness = math.floor(size * 0.1 + 0.5), Parent = l })
		end
		return l
	end
	layer(14, false)
	layer(0, false)
	layer(0, true)
end

-- the sky: storm-purple on the left into bright midday blue
local bg = make("Frame", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = gui,
}, {
	make("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(42, 20, 80)),
			ColorSequenceKeypoint.new(0.22, Color3.fromRGB(90, 42, 122)),
			ColorSequenceKeypoint.new(0.46, Color3.fromRGB(63, 163, 255)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(127, 208, 255)),
		}),
		Rotation = 10,
	}),
})
-- everything else sits in a 1920 x 1080 canvas that scales to the screen (the scenery runs past its edges)
local canvas = make("Frame", {
	Size = UDim2.fromOffset(1920, 1080),
	AnchorPoint = Vector2.new(0.5, 505 / 1080), -- (the content spans y 30..980: centre that)
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Parent = bg,
})
local fit = make("UIScale", { Parent = canvas })
local function rescale()
	local vp = (workspace.CurrentCamera and workspace.CurrentCamera.ViewportSize) or Vector2.new(1280, 720)
	-- (the content fills y 30..980, so phones in landscape - 844 x 390 - keep their text >= 12 px)
	fit.Scale = math.min(vp.X / 1920, vp.Y / 950)
end
rescale()

-- puffy clouds on the sunny side
local clouds: { { f: Frame, x: number } } = {}
local function cloud(x: number, y: number, s: number)
	local c = make("Frame", {
		Size = UDim2.fromOffset(320 * s, 110 * s),
		Position = UDim2.fromOffset(x, y),
		BackgroundTransparency = 1,
		Parent = canvas,
	})
	make("Frame", {
		Size = UDim2.fromOffset(320 * s, 70 * s),
		Position = UDim2.fromOffset(0, 40 * s),
		BackgroundColor3 = Color3.new(1, 1, 1),
		Parent = c,
	}, {
		make("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		make("UIGradient", {
			Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(215, 239, 255)),
			Rotation = 90,
		}),
	})
	for _, b in ipairs({ { 60, 0, 120 }, { 150, 14, 106 } }) do
		make("Frame", {
			Size = UDim2.fromOffset(b[3] * s, b[3] * s),
			Position = UDim2.fromOffset(b[1] * s, b[2] * s),
			BackgroundColor3 = Color3.new(1, 1, 1),
			Parent = c,
		}, { make("UICorner", { CornerRadius = UDim.new(0.5, 0) }) })
	end
	table.insert(clouds, { f = c, x = x })
end
cloud(1300, 140, 1)
cloud(1640, 300, 0.7)
cloud(980, 40, 0.55)

-- the storm wall, rumbling on the left
local storm = make("Frame", {
	Size = UDim2.fromOffset(3200, 1400),
	Position = UDim2.fromOffset(-2580, -160),
	BackgroundTransparency = 1,
	Parent = canvas,
})
make("Frame", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.new(1, 1, 1),
	BorderSizePixel = 0,
	Parent = storm,
}, {
	make("UIGradient", {
		Color = ColorSequence.new(Color3.fromRGB(20, 10, 38), Color3.fromRGB(42, 22, 72)),
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0),
			NumberSequenceKeypoint.new(0.85, 0.05),
			NumberSequenceKeypoint.new(1, 1),
		}),
	}),
})
for _, b in ipairs({
	{ 2960, 260, 240, Color3.fromRGB(75, 43, 114) },
	{ 3010, 560, 300, Color3.fromRGB(59, 31, 94) },
	{ 2900, 900, 340, Color3.fromRGB(42, 22, 72) },
	{ 3080, 400, 150, Color3.fromRGB(90, 52, 134) },
}) do
	make("Frame", {
		Size = UDim2.fromOffset(b[3], b[3]),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(b[1], b[2]),
		BackgroundColor3 = b[4],
		Parent = storm,
	}, { make("UICorner", { CornerRadius = UDim.new(0.5, 0) }) })
end
local bolt = make("ImageLabel", {
	Size = UDim2.fromOffset(300, 300),
	Position = UDim2.fromOffset(290, 150),
	BackgroundTransparency = 1,
	Image = BOLT_SHEET,
	ImageRectOffset = BOLT_OFFSET,
	ImageRectSize = Vector2.new(120, 120),
	Rotation = 12,
	Parent = canvas,
})
local boltScale = make("UIScale", { Parent = bolt })
local flash = make("Frame", { -- the lightning lights up the storm
	Size = UDim2.fromOffset(3200, 1400),
	Position = UDim2.fromOffset(-2580, -160),
	BackgroundColor3 = Color3.fromRGB(255, 250, 200),
	BackgroundTransparency = 1,
	Parent = canvas,
}, {
	make("UIGradient", {
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.6),
			NumberSequenceKeypoint.new(0.85, 0.6),
			NumberSequenceKeypoint.new(1, 1),
		}),
	}),
})

-- the studded grass the pets run on
make("Frame", {
	Size = UDim2.fromOffset(6000, 1200),
	Position = UDim2.fromOffset(-2040, 790),
	BackgroundColor3 = Color3.fromRGB(79, 200, 69),
	Parent = canvas,
}, {
	make("UIStroke", { Color = INK, Thickness = 10 }),
	make("ImageLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Image = STUD,
		ImageTransparency = 0.35,
		ScaleType = Enum.ScaleType.Tile,
		TileSize = UDim2.fromOffset(44, 44),
	}),
})
make("Frame", { -- the storm's shadow on the grass
	Size = UDim2.fromOffset(2700, 400),
	Position = UDim2.fromOffset(-2080, 780),
	BackgroundColor3 = Color3.fromRGB(20, 10, 38),
	Parent = canvas,
}, {
	make("UIGradient", {
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.1),
			NumberSequenceKeypoint.new(0.75, 0.15),
			NumberSequenceKeypoint.new(1, 1),
		}),
	}),
})

-- STORM INCOMING! badge
make("Frame", {
	Size = UDim2.fromOffset(410, 74),
	Position = UDim2.fromOffset(130, 507),
	Rotation = -6,
	BackgroundColor3 = INK,
	Parent = canvas,
}, { corner(18) })
local badge = make("Frame", { -- (rotation isn't inherited, so the face and its words are rotated siblings)
	Size = UDim2.fromOffset(410, 74),
	Position = UDim2.fromOffset(130, 500),
	Rotation = -6,
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = canvas,
}, {
	corner(18),
	border(6),
	vgrad(Color3.fromRGB(255, 110, 100), Color3.fromRGB(255, 59, 59), Color3.fromRGB(214, 30, 42)),
})
local badgeText = text({
	Size = UDim2.fromOffset(410, 74),
	Position = UDim2.fromOffset(130, 500),
	Rotation = -6,
	FontFace = HEAVY,
	Text = "STORM INCOMING!",
	TextSize = 40,
	Parent = canvas,
})
local badgeScale = make("UIScale", { Parent = badge })
local badgeTextScale = make("UIScale", { Parent = badgeText })

-- the studio logo card (top right)
make("Frame", {
	Size = UDim2.fromOffset(350, 112),
	Position = UDim2.fromOffset(1530, 38),
	BackgroundColor3 = INK,
	Parent = canvas,
}, { corner(22) })
local studio = make("Frame", {
	Size = UDim2.fromOffset(350, 112),
	Position = UDim2.fromOffset(1530, 30),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = canvas,
}, { corner(22), border(5) })
local logo = make("ImageLabel", {
	Size = UDim2.fromOffset(88, 88),
	Position = UDim2.fromOffset(12, 12),
	BackgroundTransparency = 1,
	Image = LOGO,
	ScaleType = Enum.ScaleType.Fit,
	Parent = studio,
}, { corner(16) })
text({
	Size = UDim2.fromOffset(230, 80),
	Position = UDim2.fromOffset(112, 16),
	Text = "BRICKBOUND\nINTERACTIVE",
	TextSize = 30,
	TextColor3 = INK,
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = studio,
}, false)

-- the big tilted logo (pops in)
local title = make("Frame", {
	Size = UDim2.fromOffset(1920, 1080),
	BackgroundTransparency = 1,
	Parent = canvas,
})
local titleScale = make("UIScale", { Scale = 0.3, Parent = title })
bigWord(
	title,
	"SURVIVE",
	215,
	Vector2.new(500, 60),
	1100,
	{ Color3.fromRGB(255, 208, 208), Color3.fromRGB(255, 90, 74), Color3.fromRGB(212, 24, 42) },
	-5
)
bigWord(
	title,
	"& HATCH!",
	215,
	Vector2.new(700, 228),
	1100,
	{ Color3.fromRGB(255, 248, 168), Color3.fromRGB(255, 210, 31), Color3.fromRGB(255, 154, 31) },
	-5
)

-- the tip bubble
local TIPS = {
	"Steal eggs from the stages - the disaster chases you back to the SAFE ZONE!",
	"More Speed = deeper stages = better eggs.",
	"Your pets earn cash in your pen - even while you're offline!",
	"Hit an egg thief with your bat to knock their egg loose!",
	"Rebirth for bigger cash and speed - forever.",
	"Storm eggs during a forecast give x2 rare pets!",
}
local tipShadow = make("Frame", {
	Size = UDim2.fromOffset(600, 150),
	Position = UDim2.fromOffset(1110, 468),
	BackgroundColor3 = INK,
	Parent = canvas,
}, { corner(26) })
local tipCard = make("Frame", {
	Size = UDim2.fromOffset(600, 150),
	Position = UDim2.fromOffset(1110, 460),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = canvas,
}, { corner(26), border(6) })
local tipScale = make("UIScale", { Parent = tipCard })
text({
	Size = UDim2.fromOffset(300, 30),
	Position = UDim2.fromOffset(26, 14),
	Text = "PRO TIP",
	TextSize = 30,
	TextColor3 = Color3.fromRGB(255, 106, 31),
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = tipCard,
}, false)
local tip = text({
	Size = UDim2.fromOffset(548, 92),
	Position = UDim2.fromOffset(26, 46),
	Text = TIPS[math.random(1, #TIPS)],
	TextSize = 32,
	TextWrapped = true,
	TextColor3 = INK,
	TextXAlignment = Enum.TextXAlignment.Left,
	TextYAlignment = Enum.TextYAlignment.Top,
	Parent = tipCard,
}, false)

-- the loading bar = the race track: dirt, filled with gold as it loads
local BAR_X, BAR_Y, BAR_W, BAR_H = 560, 840, 1210, 66
local INNER_W = BAR_W - 18
local track = make("Frame", {
	Size = UDim2.fromOffset(BAR_W, BAR_H + 160),
	Position = UDim2.fromOffset(BAR_X, BAR_Y - 160),
	BackgroundTransparency = 1,
	Parent = canvas,
})
make("Frame", {
	Size = UDim2.fromOffset(BAR_W, BAR_H),
	Position = UDim2.fromOffset(0, 169),
	BackgroundColor3 = Color3.fromRGB(14, 10, 26),
	Parent = track,
}, { corner(33) })
local barBack = make("Frame", {
	Size = UDim2.fromOffset(BAR_W, BAR_H),
	Position = UDim2.fromOffset(0, 160),
	BackgroundColor3 = INK,
	Parent = track,
}, { corner(33) })
local dirt = make("Frame", {
	Size = UDim2.new(1, -18, 1, -18),
	Position = UDim2.fromOffset(9, 9),
	BackgroundColor3 = Color3.fromRGB(107, 90, 58),
	ClipsDescendants = true,
	Parent = barBack,
}, { corner(24) })
make("Frame", { -- (inner shade along the top of the dirt)
	Size = UDim2.new(1, 0, 0, 8),
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.75,
	BorderSizePixel = 0,
	Parent = dirt,
})
local barFill = make("Frame", {
	Size = UDim2.fromScale(0.03, 1),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = dirt,
}, {
	corner(24),
	vgrad(Color3.fromRGB(255, 245, 138), Color3.fromRGB(255, 210, 31), Color3.fromRGB(255, 154, 31)),
	make("Frame", {
		Size = UDim2.new(1, -24, 0, 11),
		Position = UDim2.fromOffset(12, 6),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.4,
	}, { corner(6) }),
})
-- the SAFE ZONE flag at the finish
local flag = make("Frame", {
	Size = UDim2.fromOffset(150, 220),
	Position = UDim2.fromOffset(BAR_W - 60, -50),
	BackgroundTransparency = 1,
	Parent = track,
})
make("Frame", {
	Size = UDim2.fromOffset(12, 220),
	Position = UDim2.fromOffset(10, 0),
	BackgroundColor3 = INK,
	Parent = flag,
}, { corner(6) })
local flagCloth = make("TextLabel", {
	Size = UDim2.fromOffset(122, 82),
	Position = UDim2.fromOffset(22, 6),
	BackgroundColor3 = Color3.new(1, 1, 1),
	FontFace = BODY,
	Text = "SAFE\nZONE",
	TextSize = 32, -- (>= 12 px on a phone)
	TextColor3 = INK,
	Parent = flag,
}, {
	corner(14),
	border(5),
	vgrad(Color3.fromRGB(150, 255, 160), Color3.fromRGB(125, 255, 138), Color3.fromRGB(34, 192, 90)),
})
-- the three runners
local runners: { ImageLabel } = {}
for _, p in ipairs(PETS) do
	table.insert(
		runners,
		make("ImageLabel", {
			Size = UDim2.fromOffset(p.size, p.size),
			AnchorPoint = Vector2.new(0, 1),
			BackgroundTransparency = 1,
			Image = p.id,
			ScaleType = Enum.ScaleType.Fit,
			Parent = track,
		})
	)
end
local status = text({
	Size = UDim2.fromOffset(800, 46),
	Position = UDim2.fromOffset(BAR_X, BAR_Y + BAR_H + 18),
	Text = "Loading...",
	TextSize = 40,
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = canvas,
})
local pctLabel = text({
	Size = UDim2.fromOffset(300, 46),
	Position = UDim2.fromOffset(BAR_X + BAR_W - 300, BAR_Y + BAR_H + 18),
	Text = "0%",
	TextSize = 40,
	TextXAlignment = Enum.TextXAlignment.Right,
	Parent = canvas,
})

gui.Parent = player:WaitForChild("PlayerGui")
task.spawn(function() -- (the art first, so it's there from the start)
	pcall(function()
		local first: { Instance } = { logo, bolt }
		for _, r in ipairs(runners) do
			table.insert(first, r)
		end
		ContentProvider:PreloadAsync(first)
	end)
end)
pcall(function()
	ReplicatedFirst:RemoveDefaultLoadingScreen()
end)
TweenService:Create(titleScale, TweenInfo.new(0.7, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = 1 })
	:Play()

local shown = 0.03 -- where the loading really is
local cur = 0.03 -- where the bar is drawn (eases after `shown`)
local alive = true
local function newTip()
	tip.Text = TIPS[math.random(1, #TIPS)]
	tipScale.Scale = 0.85
	TweenService:Create(tipScale, TweenInfo.new(0.35, Enum.EasingStyle.Back, Enum.EasingDirection.Out), { Scale = 1 })
		:Play()
end
task.spawn(function() -- everything moves: pets run, the storm rumbles, lightning, clouds, tips rotate
	local t0 = os.clock()
	local last = t0
	local nextTip = t0 + 5
	local nextFlash = t0 + 1.5
	while alive do
		local now = os.clock()
		local t, dt = now - t0, now - last
		last = now
		cur += (shown - cur) * math.min(1, dt * 5)
		barFill.Size = UDim2.fromScale(math.max(cur, 0.03), 1)
		pctLabel.Text = math.floor(cur * 100 + 0.5) .. "%"
		local tipX = 9 + cur * INNER_W
		for i, r in ipairs(runners) do
			local hop = math.abs(math.sin(t * 8 + i * 1.1))
			r.Position = UDim2.fromOffset(tipX + PETS[i].x, 172 - hop * 22)
			r.Rotation = math.sin(t * 8 + i * 1.1) * 5
		end
		storm.Position = UDim2.fromOffset(-2580 + math.sin(t * 12) * 7 + cur * 60, -160)
		flash.Position = storm.Position
		for i, c in ipairs(clouds) do
			c.f.Position = UDim2.fromOffset(c.x + math.sin(t * 0.25 + i) * 50, c.f.Position.Y.Offset)
		end
		flagCloth.Rotation = math.sin(t * 5) * 4
		badgeScale.Scale = 1 + 0.04 * math.sin(t * 6)
		badgeTextScale.Scale = badgeScale.Scale
		if now >= nextFlash then
			nextFlash = now + 2.2 + math.random() * 1.6
			flash.BackgroundTransparency = 0
			boltScale.Scale = 1.25
			TweenService:Create(flash, TweenInfo.new(0.35), { BackgroundTransparency = 1 }):Play()
			TweenService:Create(boltScale, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
		if tipCard.Visible and now >= nextTip then
			nextTip = now + 5
			newTip()
		end
		rescale()
		RunService.RenderStepped:Wait()
	end
end)

local function setProgress(p: number, msg: string?)
	p = math.clamp(p, 0, 1)
	if p > shown then
		shown = p
	end
	if msg then
		status.Text = msg
	end
end

-- 1) the game itself
if not game:IsLoaded() then
	setProgress(0.08, "Loading the world...")
	game.Loaded:Wait()
end
setProgress(0.25, "Loading the world...")
-- 2) the big stuff: pets, eggs, the map's meshes + textures (in chunks, so the bar moves)
local list: { Instance } = {}
local function collect(root: Instance?)
	if not root then
		return
	end
	for _, d in ipairs(root:GetDescendants()) do
		if
			d:IsA("MeshPart")
			or d:IsA("SpecialMesh")
			or d:IsA("Decal")
			or d:IsA("Texture")
			or d:IsA("SurfaceAppearance")
			or d:IsA("ImageLabel")
			or d:IsA("Sky")
		then
			table.insert(list, d)
		end
	end
end
-- (owner, 2026-10-25: "why is it taking so long to load" - it waited for ~5,000 pieces, half of them every pet's
-- 3D model (2,553), and sat on the 25 s cap. Now the screen waits only for what you see at spawn - the hub, the
-- eggs and the sky - and the pets' models load behind the game afterwards)
-- (2026-10-29, owner: "can u like load everything before cause im seing alot of like white things and it takes a
-- while for it to load": white = a SurfaceAppearance / photo not downloaded yet. The screen now also waits for the
-- pen kits, every treadmill, and every pet + egg PHOTO (hotbar, shop, index); the rest - every pet model, the boss
-- gates / arenas / shrines, the guardians - loads right behind it, most-needed first)
local assets = ReplicatedStorage:WaitForChild("V17Assets", 20)
collect(assets and assets:FindFirstChild("Eggs3D"))
collect(workspace:FindFirstChild("Hub"))
collect(game:GetService("Lighting"))
collect(assets and assets:FindFirstChild("PenKits"))
-- (2026-10-29, owner on a phone: "it took 10-20 seconds to load and it was fully white for like 30 seconds" +
-- "my friends are lagging": the screen waited for EVERY treadmill (650 big textures since the golem-style re-bake)
-- and every pet model, and then pulled in all ~3,700 textures in the game - a phone's memory can't hold that. Now
-- it waits only for what's on screen (the hub with its pens + their treadmills, the pets in pens, the photos);
-- the rest streams in when it's actually needed - and on phones nothing extra is preloaded behind the game)
for _, modName in ipairs({ "PetIcons", "EggIcons" }) do -- (the photos: content ids, preloaded as strings)
	local m = ReplicatedStorage:WaitForChild(modName, 10)
	local ok, ids = pcall(require, m)
	if ok and type(ids) == "table" then
		for _, id in pairs(ids) do
			if type(id) == "string" then
				table.insert(list, id :: any)
			end
		end
	end
end
-- and the PETS (owner: "same with pets theres a white flash"): the ones in your pen first, then every pet model
collect(workspace:FindFirstChild("PenPets"))
local UIS = game:GetService("UserInputService")
local phone = UIS.TouchEnabled and not UIS.KeyboardEnabled
local CHUNK = 60
-- (in the background: one slow asset can hold a PreloadAsync batch for a long time - the screen moves on after
-- MAX_WAIT no matter what, and the rest keeps loading behind the game)
local MAX_WAIT = 20
local done = 0
local finished = false
task.spawn(function()
	for i = 1, #list, CHUNK do
		local chunk = table.move(list, i, math.min(i + CHUNK - 1, #list), 1, {})
		pcall(function()
			ContentProvider:PreloadAsync(chunk)
		end)
		done = math.min(i + CHUNK - 1, #list)
	end
	finished = true
	if phone then
		return
	end
	-- then, behind the game (computers only): every pet model, the boss gates / arenas / shrines, the guardians
	list = {}
	collect(assets and assets:FindFirstChild("Pets3D"))
	-- (not every arena / gate / treadmill any more: a boss's arena loads from its lobby card - BossClient preloadBoss)
	collect(assets and assets:FindFirstChild("Guardians"))
	for i = 1, #list, CHUNK do
		pcall(function()
			ContentProvider:PreloadAsync(table.move(list, i, math.min(i + CHUNK - 1, #list), 1, {}))
		end)
	end
end)
local t0 = os.clock()
while not finished and os.clock() - t0 < MAX_WAIT do
	setProgress(0.25 + 0.7 * done / math.max(#list, 1), "Loading pets & eggs...")
	task.wait(0.2)
end
-- (test hook: a copy with a "TestPct" attribute holds the bar there until the attribute is cleared)
while script:GetAttribute("TestPct") do
	shown = script:GetAttribute("TestPct") :: number
	task.wait(0.1)
end
setProgress(1, "SAFE! You made it!")
task.wait(0.6)

-- 3) LOW or HIGH quality (phones and touch devices default to LOW) - asked ONCE: the choice is saved with your
-- data (GameServer "SetGfx" / the GfxPref attribute) and changed later in ⚙️ Settings
local saved: string? = nil
do
	local w0 = os.clock()
	while not player:GetAttribute("GfxChecked") and os.clock() - w0 < 12 do
		task.wait(0.1)
	end
	local g = player:GetAttribute("GfxPref")
	saved = (g == "Low" or g == "High") and g or nil
	if script:GetAttribute("TestAsk") then -- (test hook: show the graphics question anyway)
		saved = nil
	end
end
-- a chunky 3D slab button (owner picked style 1 of the button mockups, 2026-10-25): a thick dark lip under a
-- gradient face with studs, a gloss strip and a shine sweep, big italic words, and a round icon badge popping out
-- of the top-left corner. Hover grows, press sinks the face onto the lip.
type Palette = { light: Color3, mid: Color3, dark: Color3, lip: Color3, badgeTop: Color3, badgeBottom: Color3 }
local LIP = 14
local function qualityButton(label: string, sub: string, pal: Palette, sheet: string, cell: Vector2, x: number)
	local holder = make("Frame", {
		Size = UDim2.fromOffset(440, 160),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromOffset(x, 500),
		BackgroundTransparency = 1,
		Parent = canvas,
	})
	local grow = make("UIScale", { Parent = holder })
	make("Frame", {
		Size = UDim2.new(1, 0, 1, -LIP),
		Position = UDim2.fromOffset(0, LIP),
		BackgroundColor3 = pal.lip,
		Parent = holder,
	}, { corner(30), border(6) })
	local b = make("TextButton", {
		Size = UDim2.new(1, 0, 1, -LIP),
		BackgroundColor3 = Color3.new(1, 1, 1),
		AutoButtonColor = false,
		Text = "",
		Parent = holder,
	}, {
		corner(30),
		border(6),
		vgrad(pal.light, pal.mid, pal.dark),
		make("ImageLabel", {
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Image = STUD,
			ImageTransparency = 0.72,
			ScaleType = Enum.ScaleType.Tile,
			TileSize = UDim2.fromOffset(30, 30),
		}, { corner(30) }),
		make("Frame", {
			Size = UDim2.new(1, -32, 0, 14),
			Position = UDim2.fromOffset(16, 8),
			BackgroundColor3 = Color3.new(1, 1, 1),
			BackgroundTransparency = 0.45,
		}, { corner(8) }),
	})
	-- the shine: a bright band in a gradient, swept across the face
	local sweep = make("UIGradient", {
		Rotation = 20,
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.42, 1),
			NumberSequenceKeypoint.new(0.5, 0.55),
			NumberSequenceKeypoint.new(0.58, 1),
			NumberSequenceKeypoint.new(1, 1),
		}),
		Offset = Vector2.new(-1, 0),
	})
	make("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.new(1, 1, 1), Parent = b }, {
		corner(30),
		sweep,
	})
	TweenService:Create(
		sweep,
		TweenInfo.new(1.1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, false, 1.3),
		{ Offset = Vector2.new(1, 0) }
	):Play()
	-- the icon badge
	make("Frame", {
		Size = UDim2.fromOffset(116, 116),
		Position = UDim2.fromOffset(-30, -19),
		BackgroundColor3 = INK,
		Parent = b,
	}, { make("UICorner", { CornerRadius = UDim.new(0.5, 0) }) })
	make("Frame", {
		Size = UDim2.fromOffset(116, 116),
		Position = UDim2.fromOffset(-30, -26),
		BackgroundColor3 = Color3.new(1, 1, 1),
		Parent = b,
	}, {
		make("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
		border(6),
		vgrad(pal.badgeTop, pal.badgeTop:Lerp(pal.badgeBottom, 0.5), pal.badgeBottom),
		make("ImageLabel", {
			Size = UDim2.fromOffset(84, 84),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = 1,
			Image = sheet,
			ImageRectOffset = cell,
			ImageRectSize = Vector2.new(120, 120),
			Rotation = -10,
		}),
	})
	-- the words: big italic name (with a drop shadow) and the line under it
	local function word(y: number, color: Color3)
		return text({
			Size = UDim2.fromOffset(310, 66),
			Position = UDim2.fromOffset(108, 14 + y),
			FontFace = HEAVY,
			Text = label,
			TextSize = 66,
			TextColor3 = color,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = b,
		})
	end
	word(6, INK)
	word(0, Color3.new(1, 1, 1))
	text({
		Size = UDim2.fromOffset(320, 32),
		Position = UDim2.fromOffset(110, 92),
		Text = sub,
		TextSize = 30,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = b,
	})
	local function sink(down: boolean)
		b.Position = UDim2.fromOffset(0, down and LIP - 4 or 0)
	end
	b.MouseEnter:Connect(function()
		TweenService:Create(grow, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1.06 }):Play()
	end)
	b.MouseLeave:Connect(function()
		TweenService:Create(grow, TweenInfo.new(0.15), { Scale = 1 }):Play()
		sink(false)
	end)
	b.MouseButton1Down:Connect(function()
		sink(true)
	end)
	b.MouseButton1Up:Connect(function()
		sink(false)
	end)
	return b
end
local picked: boolean? = nil
if saved then
	picked = saved == "Low"
end
tipCard.Visible = false
tipShadow.Visible = false
if picked == nil then
	local phone = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
	pctLabel.Visible = false -- (room for the longer line)
	status.Size = UDim2.fromOffset(BAR_W, 46)
	status.Text = phone and "SAFE! Pick your graphics (Low is best on phones)"
		or "SAFE! Pick your graphics (Low if it lags)"
	local low = qualityButton("LOW", "Smooth on any device", {
		light = Color3.fromRGB(157, 255, 122),
		mid = Color3.fromRGB(63, 208, 74),
		dark = Color3.fromRGB(34, 168, 58),
		lip = Color3.fromRGB(29, 106, 42),
		badgeTop = Color3.fromRGB(255, 245, 138),
		badgeBottom = Color3.fromRGB(255, 178, 31),
	}, BOLT_SHEET, BOLT_OFFSET, 870)
	local high = qualityButton("HIGH", "Shadows + effects", {
		light = Color3.fromRGB(231, 168, 255),
		mid = Color3.fromRGB(166, 77, 255),
		dark = Color3.fromRGB(122, 42, 224),
		lip = Color3.fromRGB(90, 29, 138),
		badgeTop = Color3.fromRGB(191, 244, 255),
		badgeBottom = Color3.fromRGB(63, 184, 255),
	}, STAR_SHEET, STAR_OFFSET, 1340)
	low.Activated:Connect(function()
		picked = true
	end)
	high.Activated:Connect(function()
		picked = false
	end)
	local waitUntil = os.clock() + 20 -- (nobody answers: phones go Low, the rest High)
	while picked == nil and os.clock() < waitUntil do
		task.wait(0.1)
	end
	if picked == nil then
		picked = phone
	end
	local remotes = ReplicatedStorage:FindFirstChild("Remotes")
	local ev = remotes and remotes:FindFirstChild("SetGfx")
	if ev and ev:IsA("RemoteEvent") then
		ev:FireServer(picked and "Low" or "High")
	end
end
player:SetAttribute("LowGraphics", picked == true)

-- 4) fade away
alive = false
for _, d in ipairs(gui:GetDescendants()) do
	if d:IsA("TextLabel") or d:IsA("TextButton") then
		TweenService:Create(d, TweenInfo.new(0.4), { TextTransparency = 1, BackgroundTransparency = 1 }):Play()
	elseif d:IsA("UIStroke") then
		TweenService:Create(d, TweenInfo.new(0.4), { Transparency = 1 }):Play()
	elseif d:IsA("ImageLabel") then
		TweenService:Create(d, TweenInfo.new(0.4), { ImageTransparency = 1, BackgroundTransparency = 1 }):Play()
	elseif d:IsA("GuiObject") and d.BackgroundTransparency < 1 then
		TweenService:Create(d, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
	end
end
TweenService:Create(bg, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
task.wait(0.45)
gui:Destroy()
