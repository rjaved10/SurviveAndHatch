-- =====================================================================
--  SURVIVE & HATCH! v17 - CLIENT UI  (StarterPlayer > StarterPlayerScripts > ClientUI)
--  HUD (speed, cash, diamonds, rank), menu buttons, windows (daily, quests,
--  codes, settings, potion shop, trails, ranks, fuse, admin), notifications
--  and the egg hatching animation.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local PetModels = require(ReplicatedStorage:WaitForChild("PetModels"))
local SoundFX = require(ReplicatedStorage:WaitForChild("SoundFX"))
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local GameState = ReplicatedStorage:WaitForChild("GameState")
local F = Config.Format

local DataEvent = Remotes:WaitForChild("DataChanged") :: RemoteEvent
local NotifyEvent = Remotes:WaitForChild("Notify") :: RemoteEvent
local HatchedEvent = Remotes:WaitForChild("Hatched") :: RemoteEvent
local FxEvent = Remotes:WaitForChild("Fx") :: RemoteEvent
local SyncEvent = Remotes:WaitForChild("RequestSync") :: RemoteEvent
local EquipFn = Remotes:WaitForChild("EquipPet") :: RemoteFunction
local EquipBestFn = Remotes:WaitForChild("EquipBest") :: RemoteFunction
local DeletePetFn = Remotes:WaitForChild("DeletePet") :: RemoteFunction
local DailyFn = Remotes:WaitForChild("ClaimDaily") :: RemoteFunction
local CodeFn = Remotes:WaitForChild("RedeemCode") :: RemoteFunction
local QuestFn = Remotes:WaitForChild("ClaimQuest") :: RemoteFunction

local data = nil
local timeOffset = 0

-- =====================================================================
-- Theme & helpers
-- =====================================================================
local TITLE = Enum.Font.FredokaOne
local BODY = Enum.Font.FredokaOne
local WHITE = Color3.new(1, 1, 1)
local BLACK = Color3.new(0, 0, 0)
local PANEL = Color3.fromRGB(42, 48, 82)
local PANEL2 = Color3.fromRGB(58, 66, 104)
local INK = Color3.fromRGB(30, 27, 46)
local GOLD = Color3.fromRGB(255, 200, 50)
local GREEN = Color3.fromRGB(70, 205, 100)
local RED = Color3.fromRGB(235, 70, 70)
local BLUE = Color3.fromRGB(70, 150, 255)
local PURPLE = Color3.fromRGB(165, 95, 255)
local ORANGE = Color3.fromRGB(255, 140, 50)

-- UI v3 (example style): every FredokaOne text becomes heavy italic Montserrat
local HEAVY = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic)
local BOLD_I = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Bold, Enum.FontStyle.Italic)
local AIIcons = require(ReplicatedStorage:WaitForChild("AIIcons"))
local function new(class, props, children)
	local o = Instance.new(class)
	local parent = nil
	for k, v in pairs(props or {}) do
		if k == "Parent" then
			parent = v
		else
			(o :: any)[k] = v
		end
	end
	if
		(class == "TextLabel" or class == "TextButton" or class == "TextBox")
		and (o :: any).Font == Enum.Font.FredokaOne
	then
		(o :: any).FontFace = HEAVY
	end
	for _, c in ipairs(children or {}) do
		c.Parent = o
	end
	if parent then
		o.Parent = parent
	end
	return o
end
local function merge(a, b)
	local t = {}
	for k, v in pairs(a) do
		t[k] = v
	end
	for k, v in pairs(b or {}) do
		t[k] = v
	end
	return t
end
local function corner(r)
	return new("UICorner", { CornerRadius = UDim.new(0, r or 12) })
end
local function round()
	return new("UICorner", { CornerRadius = UDim.new(1, 0) })
end
local function stroke(c, t, transp)
	return new("UIStroke", {
		Color = c or INK,
		Thickness = t or 2,
		Transparency = transp or 0,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
	})
end
local function textStroke(t)
	return new("UIStroke", { Color = INK, Thickness = t or 1.5, Transparency = 0 })
end
local function grad(c1, c2, rot)
	return new("UIGradient", { Color = ColorSequence.new(c1, c2), Rotation = rot or 90 })
end
local function pad(t, l, r, b)
	return new("UIPadding", {
		PaddingTop = UDim.new(0, t),
		PaddingLeft = UDim.new(0, l or t),
		PaddingRight = UDim.new(0, r or l or t),
		PaddingBottom = UDim.new(0, b or t),
	})
end
local function lighten(c, a)
	return c:Lerp(WHITE, a)
end
local function darken(c, a)
	return c:Lerp(BLACK, a)
end

-- icon sprite sheet (drawn in Figma): 8 x 3 cells of 128px
local ICON_SHEET = "rbxassetid://135474814816054"
local ICON_ORDER = {
	"cart",
	"paw",
	"book",
	"gift",
	"scroll",
	"ticket",
	"gear",
	"hammer",
	"gem",
	"shoe",
	"cash",
	"moon",
	"sun",
	"egg",
	"crown",
	"robux",
	"lock",
	"trash",
	"fuse",
	"star",
	"trophy",
	"potion",
	"bolt",
	"sell",
}
local ICON = {}
for i, n in ipairs(ICON_ORDER) do
	ICON[n] = i - 1
end
local EMO = {
	["🛒"] = "cart",
	["📖"] = "book",
	["🎁"] = "gift",
	["📜"] = "scroll",
	["🎟️"] = "ticket",
	["⚙️"] = "gear",
	["🛠️"] = "hammer",
	["💰"] = "sell",
	["💵"] = "cash",
	["🧪"] = "potion",
	["🔮"] = "fuse",
	["🐾"] = "paw",
	["🏆"] = "trophy",
	["✨"] = "star",
	["⭐"] = "star",
	["🥚"] = "egg",
	["👟"] = "shoe",
	["💎"] = "gem",
	["👑"] = "crown",
	["⚡"] = "bolt",
	["🔒"] = "lock",
}
EMO["✨"] = "trail"
EMO["🏷️"] = "goldenEgg"
EMO["⚗️"] = "fuse"
EMO["🏠"] = "house"
EMO["🎵"] = "music"
EMO["🛡️"] = "shield"
EMO["🌙"] = "moon"
EMO["🗑️"] = "trash"
EMO["📣"] = "megaphone"
EMO["🎖️"] = "trophy"
EMO["🐣"] = "chick"
EMO["🍀"] = "clover"
-- old sprite names -> painted AI icons (UI v3); names without an AI icon keep the old sheet
local AI_NAME = {
	cart = "basket",
	gem = "diamond",
	sell = "priceTag",
	paw = "paw",
	book = "book",
	gift = "gift",
	scroll = "scroll",
	ticket = "ticket",
	gear = "gear",
	shoe = "shoe",
	cash = "cash",
	moon = "moon",
	egg = "egg",
	crown = "crown",
	lock = "lock",
	trash = "trash",
	fuse = "fuse",
	star = "star",
	trophy = "trophy",
	potion = "potion",
	bolt = "bolt",
}
local function icon(name, props)
	local idx = ICON[name] or ICON.star
	local o = Instance.new("ImageLabel")
	o.BackgroundTransparency = 1
	local ai = AI_NAME[name] or (AIIcons.has(name) and name)
	if ai then
		AIIcons.apply(o, ai)
	else
		o.Image = ICON_SHEET
		o.ImageRectSize = Vector2.new(128, 128)
		o.ImageRectOffset = Vector2.new((idx % 8) * 128, math.floor(idx / 8) * 128)
	end
	o.ScaleType = Enum.ScaleType.Fit
	local parent
	for k, v in pairs(props or {}) do
		if k == "Parent" then
			parent = v
		else
			(o :: any)[k] = v
		end
	end
	o.Parent = parent
	return o
end

-- a green cash bill drawn with shapes
local function coinIcon(parent, size, position, anchorPoint)
	local holder = new("Frame", {
		Name = "Cash",
		Size = size,
		Position = position or UDim2.new(),
		AnchorPoint = anchorPoint or Vector2.zero,
		BackgroundTransparency = 1,
		Parent = parent,
	}, { new("UIAspectRatioConstraint", { AspectRatio = 1 }) })
	local bill = new("Frame", {
		Size = UDim2.fromScale(0.96, 0.62),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Rotation = -12,
		BackgroundColor3 = Color3.fromRGB(70, 200, 90),
		Parent = holder,
	}, {
		new("UICorner", { CornerRadius = UDim.new(0.18, 0) }),
		stroke(Color3.fromRGB(20, 90, 35), 2.5),
		grad(WHITE, Color3.fromRGB(200, 200, 200), 90),
	})
	new("Frame", {
		Size = UDim2.fromScale(0.8, 0.7),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		Parent = bill,
	}, { new("UICorner", { CornerRadius = UDim.new(0.2, 0) }), stroke(Color3.fromRGB(190, 255, 190), 1.5, 0.3) })
	new("TextLabel", {
		Size = UDim2.fromScale(0.6, 0.9),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.52),
		BackgroundTransparency = 1,
		Text = "$",
		Font = TITLE,
		TextScaled = true,
		TextColor3 = WHITE,
		Parent = bill,
	}, { new("UIStroke", { Color = Color3.fromRGB(20, 90, 35), Thickness = 2 }) })
	return holder
end

local LABEL = { BackgroundTransparency = 1, Font = TITLE, TextColor3 = WHITE, TextScaled = true }
local function label(props, children)
	local noStroke = props.NoStroke == true
	props.NoStroke = nil
	local l = new("TextLabel", merge(LABEL, props), children)
	if not l:FindFirstChildOfClass("UIStroke") and not noStroke then
		textStroke(2).Parent = l
	end
	return l
end

-- chunky 3D button: a dark base with the coloured face sitting on top
local function button3D(props)
	local color = props.Color or BLUE
	local base = new("Frame", {
		Name = props.Name or "Button",
		Size = props.Size,
		Position = props.Position or UDim2.new(),
		AnchorPoint = props.AnchorPoint or Vector2.zero,
		BackgroundColor3 = darken(color, 0.45),
		LayoutOrder = props.LayoutOrder or 0,
		Parent = props.Parent,
		ZIndex = props.ZIndex or 1,
	}, { corner(props.Radius or 12), stroke(BLACK, 3) })
	local face = new("TextButton", {
		Name = "Face",
		Size = UDim2.new(1, -6, 1, -9),
		Position = UDim2.fromOffset(3, 3),
		BackgroundColor3 = color,
		AutoButtonColor = false,
		Text = "",
		Parent = base,
		ZIndex = props.ZIndex or 1,
	}, { corner(math.max(4, (props.Radius or 12) - 2)), grad(WHITE, Color3.fromRGB(205, 205, 205), 90) })
	-- glossy highlight across the top of the face
	new("Frame", {
		Name = "Gloss",
		Size = UDim2.new(1, -14, 0.36, 0),
		Position = UDim2.fromOffset(7, 3),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.74,
		BorderSizePixel = 0,
		Parent = face,
		ZIndex = props.ZIndex or 1,
	}, { corner(math.max(4, (props.Radius or 12) - 4)) })
	local txt = label({
		Name = "Label",
		Size = UDim2.new(1, -12, 1, -8),
		Position = UDim2.fromOffset(6, 4),
		Text = props.Text or "",
		Font = props.Font or TITLE,
		Parent = face,
		ZIndex = props.ZIndex or 1,
	})
	local scale = new("UIScale", { Parent = base })
	-- UI v3: hover grows + tilts a touch, press squashes, release bounces back
	local hovering = false
	face.MouseEnter:Connect(function()
		hovering = true
		TweenService:Create(scale, TweenInfo.new(0.16, Enum.EasingStyle.Back), { Scale = 1.07 }):Play()
		TweenService:Create(base, TweenInfo.new(0.16), { Rotation = props.NoTilt and 0 or -2 }):Play()
		SoundFX.Play("Hover")
	end)
	face.MouseLeave:Connect(function()
		hovering = false
		TweenService:Create(scale, TweenInfo.new(0.14), { Scale = 1 }):Play()
		TweenService:Create(base, TweenInfo.new(0.14), { Rotation = 0 }):Play()
	end)
	face.MouseButton1Down:Connect(function()
		face.Position = UDim2.fromOffset(3, 6)
		TweenService:Create(scale, TweenInfo.new(0.07), { Scale = 0.93 }):Play()
	end)
	face.MouseButton1Up:Connect(function()
		face.Position = UDim2.fromOffset(3, 3)
	end)
	face.Activated:Connect(function()
		face.Position = UDim2.fromOffset(3, 3)
		scale.Scale = 0.93
		TweenService:Create(scale, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = hovering and 1.07 or 1 })
			:Play()
		SoundFX.Play("Click")
		if props.OnClick then
			props.OnClick()
		end
	end)
	local api = { Base = base, Face = face, Label = txt }
	function api.SetColor(c)
		base.BackgroundColor3 = darken(c, 0.45)
		face.BackgroundColor3 = c
	end
	function api.SetText(t)
		txt.Text = t
	end
	return api
end

local function viewport(model, parent, props)
	-- light comes from behind the camera, so the side you look at is lit
	local vp = new(
		"ViewportFrame",
		merge({
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Ambient = Color3.fromRGB(200, 200, 210),
			LightColor = WHITE,
			LightDirection = Vector3.new(0.6, -1.2, 1),
			Parent = parent,
		}, props)
	)
	local cam = new("Camera", { FieldOfView = 30, Parent = vp })
	vp.CurrentCamera = cam
	model.Parent = vp
	local _, ext = model:GetBoundingBox()
	local r = math.max(ext.X, ext.Y, ext.Z)
	cam.CFrame = CFrame.lookAt(Vector3.new(-r * 1.1, r * 0.55, -r * 2.5), Vector3.zero)
	return vp, cam, model
end

local function petViewport(def, parent, props)
	return viewport(PetModels.Build(def, 1), parent, props)
end

-- =====================================================================
-- Screen setup
-- =====================================================================
local gui = new("ScreenGui", {
	Name = "SurviveUI",
	ResetOnSpawn = false,
	IgnoreGuiInset = true,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	Parent = player:WaitForChild("PlayerGui"),
})
local overlayGui = new("ScreenGui", {
	Name = "SurviveOverlay",
	ResetOnSpawn = false,
	IgnoreGuiInset = true,
	DisplayOrder = 20,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	Parent = player.PlayerGui,
})
local uiScale = new("UIScale", { Parent = gui })
local overlayScale = new("UIScale", { Parent = overlayGui })

-- ONE outline rule for every piece of text (mixed outline thickness = the AI giveaway):
-- a text outline is TEXT_STROKE_RATIO of the text's rendered height, rounded to 0.5 px.
-- Applies to all text in PlayerGui, now and later, and re-fits when the text resizes.
local TEXT_STROKE_RATIO, TEXT_STROKE_MIN, TEXT_STROKE_MAX = 0.1, 1, 6
local function textStrokeFor(height)
	return math.clamp(math.floor(height * TEXT_STROKE_RATIO * 2 + 0.5) / 2, TEXT_STROKE_MIN, TEXT_STROKE_MAX)
end
do
	local playerGui = player:WaitForChild("PlayerGui")
	local function isTextStroke(s)
		local p = s.Parent
		return s:IsA("UIStroke")
			and s.ApplyStrokeMode == Enum.ApplyStrokeMode.Contextual
			and p ~= nil
			and (p:IsA("TextLabel") or p:IsA("TextButton") or p:IsA("TextBox"))
	end
	local function fit(s)
		local h = s.Parent.TextBounds.Y
		if h >= 1 then
			local t = textStrokeFor(h)
			if s.Thickness ~= t then
				s.Thickness = t
			end
		end
	end
	local function hook(s)
		if not isTextStroke(s) or s:GetAttribute("StrokeFitted") then
			return
		end
		s:SetAttribute("StrokeFitted", true)
		fit(s)
		s.Parent:GetPropertyChangedSignal("TextBounds"):Connect(function()
			if s.Parent then
				fit(s)
			end
		end)
	end
	for _, d in ipairs(playerGui:GetDescendants()) do
		hook(d)
	end
	playerGui.DescendantAdded:Connect(function(d)
		task.defer(hook, d)
	end)
end

local function rescale()
	local vp = workspace.CurrentCamera.ViewportSize
	local s = math.clamp(math.min(vp.X / 1280, vp.Y / 760), 0.5, 1.15)
	uiScale.Scale = s
	overlayScale.Scale = s
end
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(rescale)
rescale()

-- =====================================================================
-- Toast notifications (right side)
-- =====================================================================
local toastHolder = new("Frame", {
	Size = UDim2.fromOffset(440, 300),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 92),
	BackgroundTransparency = 1,
	Parent = gui,
}, {
	new("UIListLayout", {
		Padding = UDim.new(0, 8),
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder,
	}),
})
-- kind = {text colour, sprite icon, glow colour}
local KIND = {
	info = { WHITE, "egg", Color3.fromRGB(120, 200, 255) },
	warn = { Color3.fromRGB(255, 120, 110), "bolt", Color3.fromRGB(255, 80, 80) },
	good = { Color3.fromRGB(130, 255, 150), "star", Color3.fromRGB(255, 220, 80) },
	coins = { Color3.fromRGB(130, 255, 150), "cash", Color3.fromRGB(90, 230, 120) },
	death = { Color3.fromRGB(255, 130, 130), "bolt", Color3.fromRGB(200, 60, 70) },
	legendary = { Color3.fromRGB(255, 215, 70), "crown", Color3.fromRGB(255, 190, 40) },
	mythic = { Color3.fromRGB(255, 140, 240), "gem", Color3.fromRGB(230, 70, 220) },
}
local toastN = 0
local function toast(msg, kind)
	local k = KIND[kind] or KIND.info
	toastN += 1
	local f = new("Frame", {
		Size = UDim2.fromOffset(420, 52),
		BackgroundColor3 = Color3.fromRGB(33, 38, 70),
		LayoutOrder = toastN,
		Parent = toastHolder,
	}, { corner(14), stroke(INK, 3), grad(Color3.fromRGB(255, 255, 255), Color3.fromRGB(200, 200, 215), 90) })
	-- glowing icon on the left
	new("Frame", {
		Size = UDim2.fromOffset(44, 44),
		Position = UDim2.fromOffset(6, 4),
		BackgroundColor3 = k[3],
		BackgroundTransparency = 0.55,
		Parent = f,
	}, { corner(10) })
	icon(k[2], { Size = UDim2.fromOffset(36, 36), Position = UDim2.fromOffset(10, 8), Parent = f })
	label({
		Size = UDim2.new(1, -110, 1, -16),
		Position = UDim2.fromOffset(60, 8),
		Text = msg,
		TextColor3 = k[1],
		Font = BODY,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = f,
	}, { new("UIStroke", { Color = INK, Thickness = 2 }) })
	local sc = new("UIScale", { Scale = 0.6, Parent = f })
	local gone = false
	local function close()
		if gone then
			return
		end
		gone = true
		TweenService:Create(sc, TweenInfo.new(0.2), { Scale = 0 }):Play()
		task.delay(0.22, function()
			f:Destroy()
		end)
	end
	local x = new("TextButton", {
		Size = UDim2.fromOffset(30, 30),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -10, 0.5, 0),
		BackgroundColor3 = RED,
		Text = "X",
		Font = TITLE,
		TextScaled = true,
		TextColor3 = WHITE,
		AutoButtonColor = true,
		Parent = f,
	}, { corner(8), stroke(INK, 2.5), pad(4) })
	x.Activated:Connect(close)
	TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	task.delay(4.5, close)
	local kids = {}
	for _, c in ipairs(toastHolder:GetChildren()) do
		if c:IsA("Frame") then
			table.insert(kids, c)
		end
	end
	if #kids > 4 then
		kids[1]:Destroy()
	end
	if kind == "warn" then
		SoundFX.Play("Error")
	end
	if kind == "coins" then
		SoundFX.Play("Coins")
	end
end

-- big centred hint (e.g. "Get under a roof!")
local hint = label({
	Size = UDim2.fromOffset(700, 44),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.72),
	Text = "",
	TextColor3 = Color3.fromRGB(255, 90, 90),
	Visible = false,
	Parent = gui,
})
local hintToken = 0
local function showHint(msg)
	hintToken += 1
	local my = hintToken
	hint.Text = msg
	hint.Visible = true
	hint.TextTransparency = 0
	task.delay(2.2, function()
		if my == hintToken then
			hint.Visible = false
		end
	end)
end

NotifyEvent.OnClientEvent:Connect(function(msg, kind)
	if kind == "hint" then
		showHint(msg)
	else
		toast(msg, kind)
	end
end)
-- =====================================================================
-- HUD: speed + cash (bottom-left), diamonds + rank (top-right)
-- =====================================================================
local syncHooks = {} -- run with (data, oldData) on every sync
local hud = new("Frame", {
	Name = "HUD",
	Size = UDim2.fromOffset(360, 130),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 18, 1, -14),
	BackgroundTransparency = 1,
	Parent = gui,
})
-- speed: a blue shoe + the number (how fast you can run with an egg)
local speedRow = new("Frame", { Size = UDim2.fromOffset(340, 58), BackgroundTransparency = 1, Parent = hud })
local shoe = icon("shoe", { Size = UDim2.fromOffset(58, 58), Parent = speedRow })
local speedValue = label({
	Size = UDim2.new(1, -66, 0, 52),
	Position = UDim2.fromOffset(64, 3),
	Text = "0",
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = speedRow,
}, { new("UIStroke", { Thickness = 4 }) })
-- UI v3: little "SPEED" tag over the number and a yellow "+" (opens the Speed shop) right after it
label({
	Size = UDim2.fromOffset(80, 16),
	Position = UDim2.fromOffset(68, -10),
	Text = "SPEED",
	TextColor3 = Color3.fromRGB(127, 227, 255),
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = speedRow,
})
local speedPlus = button3D({
	Name = "SpeedPlus",
	Size = UDim2.fromOffset(46, 46),
	Position = UDim2.fromOffset(200, 6),
	Color = Color3.fromRGB(255, 205, 30),
	Text = "+",
	Radius = 10,
	Parent = speedRow,
	OnClick = function()
		gui:SetAttribute("OpenStoreAt", "Speed")
	end,
})
speedValue.Size = UDim2.new(0, 0, 0, 52)
speedValue.AutomaticSize = Enum.AutomaticSize.X
speedValue.TextScaled = false
speedValue.TextSize = 48
local function placePlus()
	speedPlus.Base.Position = UDim2.fromOffset(64 + speedValue.TextBounds.X + 14, 6)
end
speedValue:GetPropertyChangedSignal("TextBounds"):Connect(placePlus)
local function setSpeed(v)
	speedValue.Text = F(v or 0)
end
player:GetAttributeChangedSignal("Speed"):Connect(function()
	setSpeed(player:GetAttribute("Speed"))
end)
setSpeed(player:GetAttribute("Speed"))
-- cash: a green bill + the amount, and income per second under it
local cashRow = new(
	"Frame",
	{ Size = UDim2.fromOffset(340, 64), Position = UDim2.fromOffset(0, 62), BackgroundTransparency = 1, Parent = hud }
)
icon("cash", { Size = UDim2.fromOffset(62, 62), Position = UDim2.fromOffset(-2, -2), Parent = cashRow })
local coinsValue = label({
	Size = UDim2.new(1, -66, 0, 48),
	Position = UDim2.fromOffset(64, 0),
	Text = "$0",
	TextXAlignment = Enum.TextXAlignment.Left,
	TextColor3 = Color3.fromRGB(110, 255, 90),
	Parent = cashRow,
}, { new("UIStroke", { Thickness = 4 }) })
local incomeValue = label({
	Size = UDim2.new(1, -66, 0, 16),
	Position = UDim2.fromOffset(66, 47),
	Text = "",
	Font = BODY,
	TextXAlignment = Enum.TextXAlignment.Left,
	TextColor3 = Color3.fromRGB(220, 240, 220),
	Parent = cashRow,
})
local function updIncome()
	local inc = player:GetAttribute("PenIncome") or 0
	incomeValue.Text = inc > 0 and ("+$" .. F(inc) .. "/s from your pets") or ""
end
player:GetAttributeChangedSignal("PenIncome"):Connect(updIncome)
updIncome()

local shownCoins = 0
local coinTween = nil
local function setCoins(v)
	if coinTween then
		coinTween:Disconnect()
	end
	local from = shownCoins
	local t0 = os.clock()
	coinTween = RunService.RenderStepped:Connect(function()
		local a = math.clamp((os.clock() - t0) / 0.6, 0, 1)
		shownCoins = from + (v - from) * (1 - (1 - a) ^ 3)
		coinsValue.Text = "$" .. F(shownCoins)
		if a >= 1 and coinTween then
			coinTween:Disconnect()
			coinTween = nil
		end
	end)
end

do
	-- top centre (the Roblox player list lives in the top-right corner)
	-- UI v3: diamonds sit on top of the speed/cash stack (bottom-left), big outlined number, no pill
	local top = new("Frame", {
		Name = "TopRight",
		Size = UDim2.fromOffset(390, 46),
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.new(0, 22, 1, -152),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			Padding = UDim.new(0, 12),
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Left,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	-- 💎 diamonds
	local dPill =
		new("Frame", { Size = UDim2.fromOffset(200, 46), BackgroundTransparency = 1, LayoutOrder = 1, Parent = top })
	icon("gem", { Size = UDim2.fromOffset(44, 44), Position = UDim2.fromOffset(2, 1), Parent = dPill })
	local dVal = label({
		Size = UDim2.new(1, -56, 0, 36),
		Position = UDim2.fromOffset(58, 5),
		Text = "0",
		TextXAlignment = Enum.TextXAlignment.Left,
		TextColor3 = Color3.fromRGB(150, 225, 255),
		Parent = dPill,
	}, { new("UIStroke", { Thickness = 3.5 }) })
	local shown = nil
	local function setD(v)
		v = tonumber(v) or 0
		if shown and v > shown then
			local sc = dPill:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = dPill })
			sc.Scale = 1.15
			TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
		shown = v
		dVal.Text = F(v)
	end
	player:GetAttributeChangedSignal("Diamonds"):Connect(function()
		setD(player:GetAttribute("Diamonds"))
	end)
	setD(player:GetAttribute("Diamonds"))
	table.insert(syncHooks, function(d)
		if d.Diamonds then
			setD(d.Diamonds)
		end
	end)
	-- rank chip (tap for the ranks list)
	local lv = new("TextButton", {
		Size = UDim2.fromOffset(200, 46),
		BackgroundColor3 = Color3.fromRGB(30, 35, 64),
		LayoutOrder = 2,
		Text = "",
		AutoButtonColor = false,
		Parent = top,
	}, { round(), stroke(INK, 4) })
	local badge = new("Frame", {
		Size = UDim2.fromOffset(44, 44),
		Position = UDim2.fromOffset(-4, -1),
		BackgroundColor3 = BLUE,
		ZIndex = 2,
		Parent = lv,
	}, { round(), stroke(BLACK, 3) })
	local num = label({
		Size = UDim2.fromScale(0.64, 0.64),
		Position = UDim2.fromScale(0.18, 0.16),
		Text = "1",
		ZIndex = 3,
		Parent = badge,
	})
	local rname = label({
		Size = UDim2.new(1, -54, 0, 20),
		Position = UDim2.fromOffset(46, 3),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = lv,
	})
	local barBack = new("Frame", {
		Size = UDim2.new(1, -58, 0, 10),
		Position = UDim2.fromOffset(46, 26),
		BackgroundColor3 = Color3.fromRGB(18, 19, 30),
		ClipsDescendants = true,
		Parent = lv,
	}, { round() })
	local fill = new(
		"Frame",
		{ Size = UDim2.fromScale(0, 1), BackgroundColor3 = WHITE, Parent = barBack },
		{ round(), grad(Color3.fromRGB(130, 225, 255), Color3.fromRGB(60, 140, 255), 0) }
	)
	local lvScale = new("UIScale", { Parent = lv })
	local lastRank = nil
	local function updLevel(xp)
		xp = tonumber(xp) or 0
		local idx, rank = Config.RankFor(xp)
		local nxt = Config.Ranks[idx + 1]
		num.Text = tostring(idx)
		badge.BackgroundColor3 = rank.Color
		rname.Text = string.upper(rank.Name)
		rname.TextColor3 = lighten(rank.Color, 0.25)
		local frac = nxt and math.clamp((xp - rank.XP) / math.max(1, nxt.XP - rank.XP), 0, 1) or 1
		TweenService:Create(fill, TweenInfo.new(0.4, Enum.EasingStyle.Quad), { Size = UDim2.fromScale(frac, 1) }):Play()
		if lastRank and idx > lastRank then
			lvScale.Scale = 1.2
			TweenService:Create(lvScale, TweenInfo.new(0.5, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
		lastRank = idx
	end
	updLevel(0)
	lastRank = nil
	table.insert(syncHooks, function(d)
		updLevel(d.XP)
	end)
	lv.Activated:Connect(function()
		gui:SetAttribute("OpenRanks", os.clock())
	end)
	lv.Visible = false -- owner: no level system for now (UI v3)
end

-- =====================================================================
-- Windows
-- =====================================================================
local windows = {}
local openWindow = nil
local refreshers = {}
local UIKit = require(ReplicatedStorage:WaitForChild("UIKit"))
UIKit.robuxArt = function(parent)
	icon("robux", { Size = UDim2.fromScale(1, 1), Parent = parent })
end
-- emoji -> painted AI art name (side tabs and title icons)
local function artFor(emoji)
	if AIIcons.has(emoji) then
		return emoji
	end
	local n = EMO[emoji]
	return n and (AI_NAME[n] or (AIIcons.has(n) and n)) or nil
end
-- UI v4 (trained on the reference game): studded coloured title bar with glass streaks,
-- sentence-case title, red square X, dark studded body, art-only side tabs on the RIGHT
local function makeWindow(title, iconEmoji, color, size)
	local f = new("Frame", {
		Name = title,
		Size = size or UDim2.fromOffset(760, 500),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.52),
		BackgroundColor3 = UIKit.BODY,
		Visible = false,
		Parent = gui,
	}, { UIKit.corner(UIKit.RADIUS + 2), UIKit.border(UIKit.INK, 4) })
	UIKit.studs(f, 0.9, 22)
	local sc = new("UIScale", { Parent = f })
	local BAR = 64
	local top =
		new("Frame", { Name = "HeadTop", Size = UDim2.new(1, 0, 0, BAR), BackgroundTransparency = 1, Parent = f })
	local bar, titleL = UIKit.titleBar(top, title, color, BAR)
	new("Frame", {
		Name = "BarEdge",
		Size = UDim2.new(1, 0, 0, 4),
		Position = UDim2.fromOffset(0, BAR),
		BackgroundColor3 = UIKit.INK,
		BorderSizePixel = 0,
		Parent = f,
	})
	-- the inset panel the content sits in
	new("Frame", {
		Name = "Inset",
		Size = UDim2.new(1, -20, 1, -BAR - 18),
		Position = UDim2.fromOffset(10, BAR + 10),
		BackgroundColor3 = UIKit.INSET,
		BackgroundTransparency = 0.15,
		Parent = f,
	}, { UIKit.corner(), UIKit.border(UIKit.INK, 2) })
	local body = new("Frame", {
		Size = UDim2.new(1, -32, 1, -BAR - 30),
		Position = UDim2.fromOffset(16, BAR + 16),
		BackgroundTransparency = 1,
		Parent = f,
	})
	-- tabs stick out of the RIGHT side of the window (art + label, no box)
	local side = new("Frame", {
		Name = "SideTabs",
		Size = UDim2.fromOffset(118, 420),
		Position = UDim2.new(1, 10, 0, BAR + 6),
		BackgroundTransparency = 1,
		Parent = f,
	}, { new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }) })
	local w = { Frame = f, Body = body, Scale = sc, Side = side, Title = titleL, Bar = bar }
	UIKit.closeButton(top, 52, function()
		if openWindow == title then
			openWindow = nil
		end
		TweenService:Create(sc, TweenInfo.new(0.14, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Scale = 0.6 })
			:Play()
		task.delay(0.14, function()
			if openWindow ~= title then
				f.Visible = false
			end
			sc.Scale = 1
		end)
	end).Holder.Position =
		UDim2.new(1, -10, 0.5, 0)
	local tabs = {}
	function w.AddTab(key, tabIcon, text, order, onClick)
		local t = UIKit.sideTab(side, artFor(tabIcon) or "star", text, order, function()
			w.SelectTab(key)
			onClick()
		end)
		tabs[key] = t
	end
	function w.SelectTab(key)
		for k, t in pairs(tabs) do
			t.Select(k == key)
		end
	end
	windows[title] = w
	return w
end

local function toggleWindow(name)
	local w = windows[name]
	for n, other in pairs(windows) do
		if n ~= name then
			other.Frame.Visible = false
		end
	end
	if w.Frame.Visible then
		w.Frame.Visible = false
		openWindow = nil
	else
		w.Frame.Visible = true
		openWindow = name
		gui:SetAttribute("WindowOpen", name)
		-- pop in (UI v3)
		w.Scale.Scale = 0.55
		TweenService:Create(w.Scale, TweenInfo.new(0.32, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		w.Frame.Position = UDim2.fromScale(0.5, 0.56)
		TweenService
			:Create(w.Frame, TweenInfo.new(0.22, Enum.EasingStyle.Quad), { Position = UDim2.fromScale(0.5, 0.52) })
			:Play()
		SoundFX.Play("WindowOpen")
		if refreshers[name] then
			refreshers[name]()
		end
	end
end

-- ---------------------------------------------------------------
-- DAILY window
-- ---------------------------------------------------------------
local dailyW = makeWindow("Daily Rewards", "🎁", Color3.fromRGB(255, 110, 160), UDim2.fromOffset(760, 360))
local dayRow = new("Frame", { Size = UDim2.new(1, 0, 0, 170), BackgroundTransparency = 1, Parent = dailyW.Body }, {
	new("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		Padding = UDim.new(0, 8),
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder,
	}),
})
local dayCards = {}
for i, r in ipairs(Config.DailyRewards) do
	local c = new(
		"Frame",
		{ Size = UDim2.fromOffset(94, 160), BackgroundColor3 = PANEL2, LayoutOrder = i, Parent = dayRow },
		{ corner(14), stroke(Color3.fromRGB(90, 95, 130), 2) }
	)
	label({ Size = UDim2.new(1, 0, 0, 26), Position = UDim2.fromOffset(0, 6), Text = "Day " .. i, Parent = c })
	if r.Egg then
		label({
			Size = UDim2.new(1, 0, 0, 50),
			Position = UDim2.fromOffset(0, 36),
			Text = "🥚",
			NoStroke = true,
			Parent = c,
		})
	else
		coinIcon(c, UDim2.fromOffset(46, 46), UDim2.new(0.5, 0, 0, 38), Vector2.new(0.5, 0))
	end
	label({
		Size = UDim2.new(1, -8, 0, 40),
		Position = UDim2.fromOffset(4, 92),
		Text = F(r.Coins) .. (r.Egg and "\n+ Egg!" or ""),
		Font = BODY,
		TextColor3 = GOLD,
		Parent = c,
	})
	dayCards[i] = c
end
local dailyStatus = label({
	Size = UDim2.new(1, 0, 0, 30),
	Position = UDim2.fromOffset(0, 180),
	Text = "",
	Font = BODY,
	Parent = dailyW.Body,
})
local dailyBtn = button3D({
	Size = UDim2.fromOffset(260, 56),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 216),
	Color = GREEN,
	Text = "🎁 CLAIM!",
	Parent = dailyW.Body,
	OnClick = function()
		local ok, msg = DailyFn:InvokeServer()
		if msg then
			toast(msg, ok and "coins" or "warn")
		end
	end,
})

local function dailyRemaining()
	if not data then
		return 0
	end
	local now = os.time() + timeOffset
	return math.max(0, data.LastDaily + Config.DailyCooldown - now)
end
local function nextDayIndex()
	if not data then
		return 1
	end
	local now = os.time() + timeOffset
	local day = data.DailyDay
	if now - data.LastDaily > Config.DailyCooldown * 2.4 then
		day = 0
	end
	return (day % #Config.DailyRewards) + 1
end
refreshers["Daily Rewards"] = function()
	local nextDay = nextDayIndex()
	local remaining = dailyRemaining()
	for i, c in ipairs(dayCards) do
		local st = c:FindFirstChildOfClass("UIStroke") :: UIStroke
		local isNext = i == nextDay
		st.Color = isNext and GOLD or Color3.fromRGB(90, 95, 130)
		st.Thickness = isNext and 4 or 2
		c.BackgroundColor3 = (i < nextDay) and darken(GREEN, 0.5) or PANEL2
	end
	if remaining > 0 then
		dailyStatus.Text =
			string.format("Next reward in %02d:%02d:%02d", remaining // 3600, (remaining % 3600) // 60, remaining % 60)
		dailyBtn.SetColor(Color3.fromRGB(110, 115, 140))
		dailyBtn.SetText("⏳ Come back later")
	else
		dailyStatus.Text = "Your Day " .. nextDay .. " reward is ready!"
		dailyBtn.SetColor(GREEN)
		dailyBtn.SetText("🎁 CLAIM!")
	end
end

-- ---------------------------------------------------------------
-- QUESTS window (inside a do-block: Roblox allows max 200 locals per scope)
-- ---------------------------------------------------------------
local QUEST_COLOR = Color3.fromRGB(60, 190, 180)
local questResetAt = 0
local questResetLabel
local claimableQuests
do
	local questsW = makeWindow("Quests", "📜", QUEST_COLOR, UDim2.fromOffset(680, 470))
	label({
		Size = UDim2.new(1, 0, 0, 26),
		Text = "Every quest you claim brings a bigger one! Claim 3 for a bonus.",
		Font = BODY,
		Parent = questsW.Body,
	})
	questResetLabel = label({
		Size = UDim2.new(1, 0, 0, 20),
		Position = UDim2.fromOffset(0, 28),
		Text = "",
		Font = BODY,
		TextColor3 = Color3.fromRGB(180, 190, 220),
		Parent = questsW.Body,
	})
	local questList = new("Frame", {
		Size = UDim2.new(1, 0, 0, 270),
		Position = UDim2.fromOffset(0, 54),
		BackgroundTransparency = 1,
		Parent = questsW.Body,
	}, { new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }) })
	local questBonusRow = new("Frame", {
		Size = UDim2.new(1, 0, 0, 56),
		Position = UDim2.new(0, 0, 1, -58),
		BackgroundColor3 = darken(GOLD, 0.6),
		Parent = questsW.Body,
	}, { corner(14), stroke(GOLD, 2.5) })
	local questBonusText = label({
		Size = UDim2.new(1, -200, 0, 30),
		Position = UDim2.fromOffset(16, 13),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = questBonusRow,
	})
	local questBonusBtn
	questBonusBtn = button3D({
		Size = UDim2.fromOffset(170, 46),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -8, 0.5, 2),
		Color = GREEN,
		Text = "Claim!",
		Parent = questBonusRow,
		OnClick = function()
			local ok, msg = QuestFn:InvokeServer("Bonus")
			if msg then
				toast(msg, ok and "coins" or "warn")
			end
		end,
	})
	local function rewardText(r)
		if r.Egg and Config.Eggs[r.Egg] then
			return "🥚 " .. Config.Eggs[r.Egg].DisplayName .. (r.EggToPen and " - hatch it in your pen!" or "")
		end
		return "💵 $" .. F(r.Coins or 0) -- the server already scaled it (wins + quest tier)
	end

	function claimableQuests()
		if not data or not data.Quests then
			return false
		end
		for _, q in ipairs(data.Quests.List) do
			if not q.Claimed and q.Progress >= q.Target then
				return true
			end
		end
		return data.Quests.BonusReady == true
	end

	refreshers.Quests = function()
		if not data or not data.Quests then
			return
		end
		for _, c in ipairs(questList:GetChildren()) do
			if c:IsA("Frame") then
				c:Destroy()
			end
		end
		local allClaimed = #data.Quests.List > 0
		for i, q in ipairs(data.Quests.List) do
			local done = q.Progress >= q.Target
			if not q.Claimed then
				allClaimed = false
			end
			local row = new(
				"Frame",
				{ Size = UDim2.new(1, 0, 0, 80), BackgroundColor3 = PANEL2, LayoutOrder = i, Parent = questList },
				{ corner(14), stroke(q.Claimed and Color3.fromRGB(90, 95, 130) or done and GREEN or QUEST_COLOR, 2.5) }
			)
			label({
				Size = UDim2.new(1, -220, 0, 28),
				Position = UDim2.fromOffset(16, 8),
				Text = (q.Claimed and "✅ " or "📜 ") .. q.Text,
				TextXAlignment = Enum.TextXAlignment.Left,
				Parent = row,
			})
			local back = new("Frame", {
				Size = UDim2.new(1, -220, 0, 22),
				Position = UDim2.fromOffset(16, 46),
				BackgroundColor3 = Color3.fromRGB(20, 20, 32),
				Parent = row,
			}, { round() })
			new("Frame", {
				Size = UDim2.fromScale(math.clamp(q.Progress / q.Target, 0, 1), 1),
				BackgroundColor3 = done and GREEN or QUEST_COLOR,
				Parent = back,
			}, { round() })
			label({
				Size = UDim2.new(1, 0, 1, -2),
				Position = UDim2.fromOffset(0, 1),
				Text = F(q.Progress) .. " / " .. F(q.Target),
				Font = BODY,
				Parent = back,
				ZIndex = 2,
			})
			label({
				Size = UDim2.fromOffset(190, 24),
				AnchorPoint = Vector2.new(1, 0),
				Position = UDim2.new(1, -12, 0, 6),
				Text = rewardText(q.Reward),
				Font = BODY,
				TextColor3 = GOLD,
				TextXAlignment = Enum.TextXAlignment.Right,
				Parent = row,
			})
			local b = button3D({
				Size = UDim2.fromOffset(170, 40),
				AnchorPoint = Vector2.new(1, 0),
				Position = UDim2.new(1, -12, 0, 34),
				Color = GREEN,
				Text = "Claim!",
				Parent = row,
				OnClick = function()
					local ok, msg = QuestFn:InvokeServer(i)
					if msg then
						toast(msg, ok and "coins" or "warn")
					end
				end,
			})
			if q.Claimed then
				b.SetColor(Color3.fromRGB(110, 115, 140))
				b.SetText("✓ Claimed")
			elseif not done then
				b.SetColor(Color3.fromRGB(110, 115, 140))
				b.SetText("In progress")
			end
		end
		local bonus = Config.QuestBonus
		local claims = math.min(data.Quests.Claims or 0, 3)
		questBonusText.Text = "🎁 Every 3 quests: +"
			.. F(data.Quests.BonusCoins or 0)
			.. " Cash"
			.. (bonus.Egg and (" + " .. Config.Eggs[bonus.Egg].DisplayName) or "")
			.. "  •  Tier "
			.. ((data.Quests.Tier or 0) + 1)
		if data.Quests.BonusReady then
			questBonusBtn.SetColor(GREEN)
			questBonusBtn.SetText("🎁 Claim!")
		else
			questBonusBtn.SetColor(Color3.fromRGB(110, 115, 140))
			questBonusBtn.SetText(claims .. " / 3")
		end
	end
end

-- ---------------------------------------------------------------
-- CODES window
-- ---------------------------------------------------------------
do
	local codesW = makeWindow("Codes", "🎟️", BLUE, UDim2.fromOffset(520, 300))
	label({ Size = UDim2.new(1, 0, 0, 28), Text = "Enter a code for free rewards!", Font = BODY, Parent = codesW.Body })
	local codeBox = new("TextBox", {
		Size = UDim2.new(1, -20, 0, 54),
		Position = UDim2.fromOffset(10, 40),
		BackgroundColor3 = Color3.fromRGB(20, 22, 38),
		Text = "",
		PlaceholderText = "Type code here...",
		Font = TITLE,
		TextScaled = true,
		TextColor3 = WHITE,
		PlaceholderColor3 = Color3.fromRGB(120, 125, 150),
		ClearTextOnFocus = false,
		Parent = codesW.Body,
	}, { corner(12), stroke(BLUE, 2), pad(8) })
	local codeResult = label({
		Size = UDim2.new(1, 0, 0, 26),
		Position = UDim2.fromOffset(0, 102),
		Text = "",
		Font = BODY,
		Parent = codesW.Body,
	})
	button3D({
		Size = UDim2.fromOffset(220, 54),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 136),
		Color = GREEN,
		Text = "Redeem",
		Parent = codesW.Body,
		OnClick = function()
			local ok, msg = CodeFn:InvokeServer(codeBox.Text)
			codeResult.Text = msg or ""
			codeResult.TextColor3 = ok and GREEN or RED
			if ok then
				SoundFX.Play("Coins")
			else
				SoundFX.Play("Error")
			end
		end,
	})
end

-- ---------------------------------------------------------------
-- SETTINGS window
-- ---------------------------------------------------------------
do
	local settingsW = makeWindow("Settings", "⚙️", Color3.fromRGB(130, 135, 170), UDim2.fromOffset(480, 330))
	local settingsList = new(
		"Frame",
		{ Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = settingsW.Body },
		{ new("UIListLayout", { Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder }) }
	)
	local function toggle(text, order, initial, onChange)
		local row = new(
			"Frame",
			{ Size = UDim2.new(1, 0, 0, 56), BackgroundColor3 = PANEL2, LayoutOrder = order, Parent = settingsList },
			{ corner(12) }
		)
		label({
			Size = UDim2.new(0.6, 0, 0, 30),
			Position = UDim2.fromOffset(16, 13),
			Text = text,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = row,
		})
		local state = initial
		local b
		b = button3D({
			Size = UDim2.fromOffset(110, 44),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -10, 0.5, 2),
			Color = state and GREEN or RED,
			Text = state and "ON" or "OFF",
			Parent = row,
			OnClick = function()
				state = not state
				b.SetColor(state and GREEN or RED)
				b.SetText(state and "ON" or "OFF")
				onChange(state)
			end,
		})
	end
	toggle("🎵 Music", 1, true, function(on)
		SoundFX.SetMusic(on)
	end)
	toggle("🔊 Sound Effects", 2, true, function(on)
		SoundFX.SetSfx(on)
	end)
	toggle("⚡ Low Graphics", 3, false, function(on)
		player:SetAttribute("LowGraphics", on)
	end)
end
-- ---------------------------------------------------------------
-- Menu: big Shop / Index buttons on the left, small squares under them
-- ---------------------------------------------------------------
-- UI v3 (example HUD): a column of wide pills, painted icon hanging off the left end, italic label
local menu = new("Frame", {
	Name = "Menu",
	Size = UDim2.fromOffset(230, 400),
	AnchorPoint = Vector2.new(0, 0.5),
	Position = UDim2.new(0, 44, 0.47, 0),
	BackgroundTransparency = 1,
	Parent = gui,
}, {
	new("UIListLayout", {
		Padding = UDim.new(0, 12),
		SortOrder = Enum.SortOrder.LayoutOrder,
		VerticalAlignment = Enum.VerticalAlignment.Center,
	}),
})
local sideMenu = menu
local comingSoon = { Store = true, Index = true, Pets = true }
local function openOrSoon(window)
	if window == "__Pets" then
		gui:SetAttribute("OpenPanel", "Pets")
		return
	end
	if windows[window] then
		toggleWindow(window)
	else
		toast("Coming in this update!", "info")
	end
end
local function menuButton(emoji, text, color, window, order)
	local pill = button3D({
		Size = UDim2.fromOffset(186, 58),
		Color = color,
		Text = "",
		Parent = menu,
		LayoutOrder = order,
		Radius = 29,
		OnClick = function()
			openOrSoon(window)
		end,
	})
	local spr = EMO[emoji]
	if spr then
		icon(spr, {
			Size = UDim2.fromOffset(72, 72),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0, 2, 0.5, -3),
			Rotation = -6,
			ZIndex = 3,
			Parent = pill.Base,
		})
	else
		label({
			Size = UDim2.fromOffset(56, 56),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0, 2, 0.5, -3),
			Text = emoji,
			NoStroke = true,
			ZIndex = 3,
			Parent = pill.Base,
		})
	end
	label({
		Size = UDim2.new(1, -56, 0, 34),
		Position = UDim2.fromOffset(42, 8),
		Text = text,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = pill.Face,
	}, { new("UIStroke", { Color = INK, Thickness = 3.5 }) })
	return pill
end
local shopMenu = menuButton("🛒", "Shop", Color3.fromRGB(47, 211, 90), "Store", 1)
menuButton("📖", "Index", Color3.fromRGB(58, 168, 255), "Index", 2)
local questMenu = menuButton("📜", "Quests", Color3.fromRGB(255, 166, 32), "Quests", 3)
local dailyMenu = shopMenu -- daily lives in the shop now: its "!" sits on the Shop button
menuButton("⚙️", "Settings", Color3.fromRGB(140, 150, 175), "Settings", 4)
local function menuBadge(btn)
	local dot = new("Frame", {
		Size = UDim2.fromOffset(30, 30),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(1, -6, 0, 4),
		BackgroundColor3 = Color3.fromRGB(255, 46, 59),
		Visible = false,
		Parent = btn.Base,
		ZIndex = 4,
	}, { round(), stroke(WHITE, 3) })
	label({
		Size = UDim2.fromScale(0.8, 0.8),
		Position = UDim2.fromScale(0.1, 0.1),
		Text = "!",
		Parent = dot,
		ZIndex = 4,
	})
	-- badges bob gently so they catch the eye
	local sc = new("UIScale", { Parent = dot })
	task.spawn(function()
		while dot.Parent do
			if dot.Visible then
				TweenService
					:Create(
						sc,
						TweenInfo.new(0.45, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
						{ Scale = 1.18 }
					)
					:Play()
				task.wait(0.5)
				TweenService
					:Create(sc, TweenInfo.new(0.45, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), { Scale = 1 })
					:Play()
			end
			task.wait(0.5)
		end
	end)
	return dot
end
local dailyDot = menuBadge(dailyMenu)
local questDot = menuBadge(questMenu)
-- "Low Graphics" checkbox under the menu (like the example's "Slow Mode" toggle)
do
	local row = new("TextButton", {
		Name = "LowGfxToggle",
		Size = UDim2.fromOffset(200, 40),
		BackgroundTransparency = 1,
		Text = "",
		LayoutOrder = 50,
		Parent = menu,
	})
	local box = new("Frame", {
		Size = UDim2.fromOffset(34, 34),
		Position = UDim2.fromOffset(4, 3),
		BackgroundColor3 = Color3.fromRGB(70, 75, 100),
		Parent = row,
	}, { corner(8), stroke(INK, 3) })
	local tick = icon(
		"check",
		{ Size = UDim2.fromOffset(32, 32), Position = UDim2.fromOffset(1, 1), Visible = false, Parent = box }
	)
	label({
		Size = UDim2.fromOffset(150, 26),
		Position = UDim2.fromOffset(46, 7),
		Text = "Low Graphics",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = row,
	}, { new("UIStroke", { Color = INK, Thickness = 2.5 }) })
	local function upd()
		local on = player:GetAttribute("LowGraphics") == true
		tick.Visible = on
		box.BackgroundColor3 = on and Color3.fromRGB(47, 211, 90) or Color3.fromRGB(70, 75, 100)
	end
	row.Activated:Connect(function()
		SoundFX.Play("Click")
		player:SetAttribute("LowGraphics", not player:GetAttribute("LowGraphics"))
	end)
	player:GetAttributeChangedSignal("LowGraphics"):Connect(upd)
	upd()
end

-- =====================================================================
-- Egg hatching animation
-- =====================================================================
local hatchQueue = {}
local hatching = false
local hatchOverlay = new("TextButton", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.fromRGB(8, 8, 20),
	BackgroundTransparency = 1,
	Text = "",
	AutoButtonColor = false,
	Visible = false,
	Parent = overlayGui,
})
-- soft spotlight behind the eggs (stacked circles fake a radial glow)
local hatchGlow = new("Frame", {
	Size = UDim2.fromOffset(820, 820),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Parent = hatchOverlay,
})
local glowRings = {}
for i = 1, 6 do
	local s = 1 - (i - 1) * 0.14
	glowRings[i] = new("Frame", {
		Size = UDim2.fromScale(s, s),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = Color3.fromRGB(120, 140, 255),
		BackgroundTransparency = 1,
		Parent = hatchGlow,
	}, { round() })
end
-- light rays that spin behind the reveal
local hatchRays = new("Frame", {
	Size = UDim2.fromOffset(1100, 1100),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Parent = hatchOverlay,
})
local rayBars = {}
for i = 1, 9 do
	local bar = new("Frame", {
		Size = UDim2.new(1, 0, 0, 70),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Rotation = i * 20,
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		Parent = hatchRays,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.35, 0.75),
				NumberSequenceKeypoint.new(0.5, 0.35),
				NumberSequenceKeypoint.new(0.65, 0.75),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	rayBars[i] = bar
end
local hatchTitle = label({
	Size = UDim2.fromOffset(760, 54),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0.08, 0),
	Text = "",
	Parent = hatchOverlay,
	ZIndex = 4,
})
local hatchHint = label({
	Size = UDim2.fromOffset(400, 24),
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -26),
	Text = "Tap to skip",
	TextColor3 = Color3.fromRGB(190, 195, 230),
	TextTransparency = 0.2,
	Parent = hatchOverlay,
	ZIndex = 4,
})
local hatchFlash = new("Frame", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = WHITE,
	BackgroundTransparency = 1,
	Parent = hatchOverlay,
	ZIndex = 8,
})
local skipClicked = false
hatchOverlay.Activated:Connect(function()
	skipClicked = true
end)

local function rarityColor(r)
	return Config.RarityColors[r] or WHITE
end
local function setRays(color, transp)
	for _, b in ipairs(rayBars) do
		b.BackgroundColor3 = color
		b.BackgroundTransparency = transp
	end
end
local function setGlow(color, strength)
	for i, g in ipairs(glowRings) do
		g.BackgroundColor3 = color
		g.BackgroundTransparency = 1 - strength * (0.1 + i * 0.07)
	end
end
-- a burst of little confetti chips flying out of a point on screen
local function confetti(parent, colors, count, power)
	for i = 1, count do
		local a = math.random() * math.pi * 2
		local d = power * (0.55 + math.random() * 0.6)
		local sz = math.random(8, 16)
		local chip = new("Frame", {
			Size = UDim2.fromOffset(sz, sz * (math.random() < 0.5 and 1 or 0.55)),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.42),
			Rotation = math.random(0, 360),
			BackgroundColor3 = colors[(i % #colors) + 1],
			BorderSizePixel = 0,
			Parent = parent,
			ZIndex = 6,
		}, { corner(3) })
		local t = 0.7 + math.random() * 0.5
		TweenService:Create(chip, TweenInfo.new(t, Enum.EasingStyle.Quad, Enum.EasingDirection.Out), {
			Position = UDim2.new(0.5, math.cos(a) * d, 0.42, math.sin(a) * d * 0.8 + 40),
			Rotation = chip.Rotation + math.random(-400, 400),
		}):Play()
		TweenService:Create(
			chip,
			TweenInfo.new(t * 0.5, Enum.EasingStyle.Linear, Enum.EasingDirection.In, 0, false, t * 0.5),
			{ BackgroundTransparency = 1 }
		):Play()
		task.delay(t + 0.05, function()
			chip:Destroy()
		end)
	end
end
-- frame the viewport camera on whatever model is in it (3/4 view from the front)
local function frameCam(cam, model, zoom)
	local cf, ext = model:GetBoundingBox()
	local r = math.max(ext.X, ext.Y, ext.Z) * (zoom or 1)
	cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(-r * 0.75, r * 0.4, -r * 2.3), cf.Position)
end
-- shell chips that burst out of the egg inside its viewport
local function shellBurst(vp, color, spots, radius)
	local chips = {}
	for i = 1, 16 do
		local p = Instance.new("WedgePart")
		p.Anchored = true
		p.CanCollide = false
		p.Size = Vector3.new(0.12, radius * (0.25 + math.random() * 0.25), radius * (0.25 + math.random() * 0.25))
		p.Color = (i % 4 == 0 and spots) or color
		p.Material = Enum.Material.SmoothPlastic
		local dir = Vector3.new(math.random() - 0.5, math.random() * 0.9 + 0.2, math.random() - 0.5).Unit
		p.CFrame = CFrame.new(dir * radius * 0.4)
			* CFrame.Angles(math.random() * 6, math.random() * 6, math.random() * 6)
		p.Parent = vp
		chips[i] = {
			p,
			dir * radius * (2.2 + math.random() * 1.6),
			Vector3.new(math.random() - 0.5, math.random() - 0.5, math.random() - 0.5) * 14,
		}
	end
	task.spawn(function()
		local t0 = os.clock()
		local last = t0
		while os.clock() - t0 < 0.9 do
			local now = os.clock()
			local dt = now - last
			last = now
			for _, c in ipairs(chips) do
				c[2] += Vector3.new(0, -radius * 9 * dt, 0)
				c[1].CFrame = (c[1].CFrame + c[2] * dt) * CFrame.Angles(c[3].X * dt, c[3].Y * dt, c[3].Z * dt)
				c[1].Transparency = math.clamp((now - t0 - 0.5) / 0.4, 0, 1)
			end
			RunService.RenderStepped:Wait()
		end
		for _, c in ipairs(chips) do
			c[1]:Destroy()
		end
	end)
end

local function playHatch(eggKey, names, source, infos)
	local egg = Config.Eggs[eggKey]
	if not egg then
		return
	end
	hatchOverlay.Visible = true
	skipClicked = false
	hatchOverlay.BackgroundTransparency = 1
	hatchFlash.BackgroundTransparency = 1
	setRays(WHITE, 1)
	setGlow(Color3.fromRGB(120, 140, 255), 0)
	TweenService:Create(hatchOverlay, TweenInfo.new(0.3), { BackgroundTransparency = 0.12 }):Play()
	hatchTitle.Text = source == "daily" and "🎁 DAILY EGG!"
		or source == "code" and "🎟️ CODE EGG!"
		or source == "quest" and "📜 QUEST EGG!"
		or ("🥚 " .. egg.DisplayName)
	hatchHint.Visible = true
	local n = #names
	local big = n <= 2
	local W = big and 340 or 250
	local gap = W + 30
	local best, bestRar = 1, "Common"
	local slots = {}
	for i, name in ipairs(names) do
		local def = Config.GetPetDef(name)
		if def and (Config.RarityOrder[def.Rarity] or 1) > best then
			best, bestRar = Config.RarityOrder[def.Rarity] or 1, def.Rarity
		end
		local x = (i - (n + 1) / 2) * gap
		local slot = new("Frame", {
			Size = UDim2.fromOffset(W, W + 110),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, x, 0.5, 10),
			BackgroundTransparency = 1,
			Parent = hatchOverlay,
			ZIndex = 3,
		})
		local eggM = require(ReplicatedStorage:WaitForChild("EggVisual")).Build(eggKey, "Small")
		do
			local cf = eggM:GetBoundingBox()
			eggM:PivotTo(eggM:GetPivot() - cf.Position)
		end
		local vp, cam, eggModel = viewport(eggM, slot, { Size = UDim2.fromOffset(W, W), ZIndex = 3 })
		vp.Ambient = Color3.fromRGB(215, 215, 225)
		frameCam(cam, eggModel, 0.95)
		local nameL = label({
			Size = UDim2.new(1, 40, 0, big and 44 or 34),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, W - 6),
			Text = "",
			Visible = false,
			Parent = slot,
			ZIndex = 4,
		})
		local pill = new("Frame", {
			Size = UDim2.fromOffset(big and 150 or 120, big and 30 or 26),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, W + (big and 40 or 30)),
			BackgroundColor3 = WHITE,
			Visible = false,
			Parent = slot,
			ZIndex = 4,
		}, { round(), stroke(INK, 2.5) })
		local pillL = label({
			Size = UDim2.new(1, -12, 1, -6),
			Position = UDim2.fromOffset(6, 3),
			Text = "",
			Parent = pill,
			ZIndex = 5,
		})
		local statL = label({
			Size = UDim2.new(1, 60, 0, big and 26 or 22),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, W + (big and 76 or 62)),
			Text = "",
			Font = BODY,
			Visible = false,
			Parent = slot,
			ZIndex = 4,
		})
		local sc = new("UIScale", { Scale = 0, Parent = slot })
		TweenService:Create(sc, TweenInfo.new(0.45, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		slots[i] = {
			Slot = slot,
			Vp = vp,
			Cam = cam,
			Egg = eggModel,
			EggBase = eggModel:GetPivot(),
			Name = nameL,
			Pill = pill,
			PillL = pillL,
			Stat = statL,
			Scale = sc,
			Def = def,
			Info = infos and infos[i] or {},
		}
	end
	SoundFX.Play("Whoosh")
	task.wait(0.35)
	-- shake: faster and harder, the glow behind builds up and turns the colour of the best pet near the end
	local t0 = os.clock()
	local taps = 0
	local shakeTime = 2.3
	local bestCol = rarityColor(bestRar)
	while os.clock() - t0 < shakeTime and not skipClicked do
		local t = os.clock() - t0
		local k = t / shakeTime
		local amp = 0.06 + k * k * 0.42
		for _, s in ipairs(slots) do
			s.Egg:PivotTo(
				CFrame.Angles(0, t * 0.8, math.sin(t * (10 + k * 26)) * amp)
					* CFrame.new(0, math.abs(math.sin(t * 7)) * k * 0.15, 0)
					* s.EggBase
			)
		end
		setGlow(Color3.fromRGB(120, 140, 255):Lerp(bestCol, math.clamp((k - 0.55) / 0.45, 0, 1)), 0.25 + k * 0.75)
		if t > taps * (0.42 - k * 0.22) then
			taps += 1
			SoundFX.Play("EggTap", 0.85 + math.min(taps, 12) * 0.06)
			for _, s in ipairs(slots) do
				s.Scale.Scale = 1.07
				TweenService:Create(s.Scale, TweenInfo.new(0.16, Enum.EasingStyle.Quad), { Scale = 1 }):Play()
			end
		end
		RunService.RenderStepped:Wait()
	end
	-- crack: a last violent shiver and swell, then the shell bursts
	if not skipClicked then
		SoundFX.Play("EggCrack")
		local c0 = os.clock()
		while os.clock() - c0 < 0.28 do
			local a = (os.clock() - c0) / 0.28
			for _, s in ipairs(slots) do
				s.Egg:PivotTo(CFrame.Angles(math.random() * 0.16 - 0.08, 0, math.random() * 0.3 - 0.15) * s.EggBase)
				s.Scale.Scale = 1 + a * 0.18
			end
			RunService.RenderStepped:Wait()
		end
	end
	-- pop!
	hatchFlash.BackgroundTransparency = 0
	TweenService:Create(hatchFlash, TweenInfo.new(0.55), { BackgroundTransparency = 1 }):Play()
	hatchHint.Visible = false
	for _, s in ipairs(slots) do
		local _, ext = s.Egg:GetBoundingBox()
		local radius = math.max(ext.X, ext.Y) * 0.5
		s.Egg:Destroy()
		s.Scale.Scale = 1
		shellBurst(s.Vp, egg.Color or Color3.fromRGB(255, 244, 214), egg.Spots or WHITE, radius)
		local def = s.Def
		if def then
			local rc = rarityColor(def.Rarity)
			local m = PetModels.Build(def, 1)
			do
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
			end
			m.Parent = s.Vp
			frameCam(s.Cam, m, 1.0)
			s.Pet = m
			s.Base = m:GetPivot()
			s.Full = m:GetScale()
			pcall(function()
				m:ScaleTo(s.Full * 0.05)
			end)
			s.Name.Text = def.Name
			s.Name.TextColor3 = WHITE
			s.Name.Visible = true
			s.Pill.BackgroundColor3 = rc
			s.PillL.Text = string.upper(def.Rarity)
			s.Pill.Visible = true
			local info = s.Info or {}
			local g = info.Gender == "F" and "♀" or "♂"
			local mut = info.Mut and info.Mut ~= "" and ("✨ " .. info.Mut .. "  •  ") or ""
			s.Stat.Text = mut
				.. g
				.. " "
				.. F(info.KG or 1)
				.. " kg  •  $"
				.. F(Config.PetIncomeKG(def, 1, info.Mut, info.KG))
				.. "/s"
			s.Stat.TextColor3 = lighten(rc, 0.35)
			s.Stat.Visible = true
			s.Rc = rc
			confetti(s.Slot, { rc, lighten(rc, 0.5), WHITE, GOLD }, best >= 4 and 34 or 18, best >= 4 and 300 or 210)
		end
	end
	setRays(bestCol, 0.15)
	setGlow(bestCol, 1)
	SoundFX.Play(best >= 4 and "RevealRare" or "Reveal")
	if best >= 4 then
		hatchTitle.Text = (best >= 5 and "🌟 MYTHIC!! 🌟" or "⭐ LEGENDARY! ⭐")
	end
	skipClicked = false
	local t1 = os.clock()
	local hold = best >= 4 and 3.6 or 2.6
	while os.clock() - t1 < hold and not skipClicked do
		local t = os.clock() - t1
		hatchRays.Rotation = t * 35
		hatchGlow.Size = UDim2.fromOffset(820 + math.sin(t * 4) * 30, 820 + math.sin(t * 4) * 30)
		for i, s in ipairs(slots) do
			if s.Pet then
				-- pop in with a little overshoot, then bob and sway so you see its face
				local g = math.clamp(t / 0.4, 0, 1)
				local over = 1 + math.sin(g * math.pi) * 0.18
				local want = s.Full * (g < 1 and math.max(0.05, g * over) or 1)
				if math.abs(s.Pet:GetScale() - want) > 1e-4 then
					pcall(function()
						s.Pet:ScaleTo(want)
					end)
				end
				s.Pet:PivotTo(
					CFrame.new(0, math.sin(t * 3) * 0.12, 0) * CFrame.Angles(0, math.sin(t * 1.6) * 0.45, 0) * s.Base
				)
				if best >= 4 and t < 0.5 then
					s.Slot.Position =
						UDim2.new(s.Slot.Position.X.Scale, s.Slot.Position.X.Offset, 0.5, 10 + math.random(-6, 6))
				end
			end
		end
		if best >= 4 and math.floor(t / 0.8) ~= math.floor((t - 1 / 60) / 0.8) then
			for _, s in ipairs(slots) do
				if s.Rc then
					confetti(s.Slot, { s.Rc, GOLD, WHITE }, 10, 260)
				end
			end
		end
		RunService.RenderStepped:Wait()
	end
	for _, s in ipairs(slots) do
		TweenService:Create(s.Scale, TweenInfo.new(0.2), { Scale = 0 }):Play()
	end
	TweenService:Create(hatchOverlay, TweenInfo.new(0.25), { BackgroundTransparency = 1 }):Play()
	setRays(WHITE, 1)
	setGlow(WHITE, 0)
	task.wait(0.25)
	for _, s in ipairs(slots) do
		s.Slot:Destroy()
	end
	hatchOverlay.Visible = false
end

HatchedEvent.OnClientEvent:Connect(function(eggKey, names, source, infos)
	table.insert(hatchQueue, { eggKey, names, source, infos })
	if hatching then
		return
	end
	hatching = true
	while #hatchQueue > 0 do
		local job = table.remove(hatchQueue, 1)
		local ok, err = pcall(playHatch, job[1], job[2], job[3], job[4])
		if not ok then
			warn(err)
			hatchOverlay.Visible = false
		end
	end
	hatching = false
end)
-- =====================================================================
-- Data updates
-- =====================================================================
DataEvent.OnClientEvent:Connect(function(d)
	local old = data
	data = d
	timeOffset = d.ServerTime - os.time()
	if d.Quests then
		questResetAt = os.clock() + (d.Quests.ResetIn or 0)
	end
	setCoins(d.Coins)
	for _, h in ipairs(syncHooks) do
		local ok, err = pcall(h, d, old)
		if not ok then
			warn(err)
		end
	end
	if old and d.Coins > old.Coins + 0.5 then
		local pop = label({
			Size = UDim2.fromOffset(200, 34),
			AnchorPoint = Vector2.new(0, 1),
			Position = UDim2.new(0, 90, 1, -150),
			Text = "+$" .. F(d.Coins - old.Coins),
			TextColor3 = Color3.fromRGB(120, 255, 100),
			Parent = gui,
		})
		TweenService:Create(pop, TweenInfo.new(1), { Position = UDim2.new(0, 90, 1, -190), TextTransparency = 1 })
			:Play()
		task.delay(1, function()
			pop:Destroy()
		end)
	end
	if openWindow and refreshers[openWindow] then
		refreshers[openWindow]()
	end
end)

-- daily timer + red dots
task.spawn(function()
	while true do
		if data then
			dailyDot.Visible = dailyRemaining() <= 0
			questDot.Visible = claimableQuests()
			if openWindow == "Daily Rewards" or openWindow == "Store" then
				refreshers["Daily Rewards"]()
			end
			local left = math.max(0, math.floor(questResetAt - os.clock()))
			questResetLabel.Text =
				string.format("New quests in %02d:%02d:%02d", left // 3600, (left % 3600) // 60, left % 60)
			if left <= 0 and data.Quests and openWindow == "Quests" then
				SyncEvent:FireServer()
				questResetAt = os.clock() + 30
			end
		end
		task.wait(1)
	end
end);

-- =====================================================================
-- Potion timers (bottom right)
-- =====================================================================
(function()
	local box = new("Frame", {
		Name = "Potions",
		Size = UDim2.fromOffset(400, 44),
		AnchorPoint = Vector2.new(1, 1),
		Position = UDim2.new(1, -14, 1, -86),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Right,
			Padding = UDim.new(0, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local chips = {}
	for i, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		local f = new("Frame", {
			Size = UDim2.fromOffset(118, 42),
			BackgroundColor3 = PANEL,
			LayoutOrder = i,
			Visible = false,
			Parent = box,
		}, { round(), stroke(pt.Color, 2.5) })
		label({
			Size = UDim2.fromOffset(32, 32),
			Position = UDim2.fromOffset(6, 5),
			Text = pt.Icon,
			NoStroke = true,
			Parent = f,
		})
		local t = label({
			Size = UDim2.new(1, -44, 1, -12),
			Position = UDim2.fromOffset(40, 6),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = f,
		})
		chips[key] = { Frame = f, Text = t }
	end
	task.spawn(function()
		while true do
			local now = os.time()
			for key, c in pairs(chips) do
				local ends = data and data.Potions and data.Potions[key] or 0
				local left = ends - now
				c.Frame.Visible = left > 0
				if left > 0 then
					c.Text.Text = string.format("%d:%02d", left // 60, left % 60)
				end
			end
			task.wait(0.5)
		end
	end)
end)();

-- =====================================================================
-- POTION SHOP window (opened at the shop counter in town)
-- =====================================================================
(function()
	local PotionFn = Remotes:WaitForChild("BuyPotion", 20)
	local w = makeWindow("Potion Shop", "🧪", Color3.fromRGB(155, 92, 255), UDim2.fromOffset(760, 470))
	local row = new("Frame", { Size = UDim2.new(1, 0, 1, -30), BackgroundTransparency = 1, Parent = w.Body }, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			Padding = UDim.new(0, 14),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	label({
		Size = UDim2.new(1, 0, 0, 22),
		Position = UDim2.new(0, 0, 1, -22),
		Text = "💎 Bring eggs home from the stages for diamonds!  Buying again adds time.",
		Font = BODY,
		TextScaled = false,
		TextSize = 14,
		TextColor3 = Color3.fromRGB(200, 200, 220),
		NoStroke = true,
		Parent = w.Body,
	})
	local states = {}
	for i, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		local c = pt.Color
		local card = new(
			"Frame",
			{ Size = UDim2.new(1 / 3, -10, 1, -6), BackgroundColor3 = WHITE, LayoutOrder = i, Parent = row },
			{ corner(16), stroke(BLACK, 3), grad(lighten(c, 0.1), darken(c, 0.25), 90) }
		)
		-- glossy top half
		new("Frame", {
			Size = UDim2.new(1, -8, 0.45, 0),
			Position = UDim2.fromOffset(4, 4),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.82,
			Parent = card,
		}, { corner(13) })
		-- bottle: round flask, neck, cork, shine and the potion's icon
		local bottle = new("Frame", {
			Size = UDim2.fromOffset(110, 130),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 10),
			BackgroundTransparency = 1,
			Parent = card,
		})
		new("Frame", {
			Size = UDim2.fromOffset(26, 16),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 0),
			BackgroundColor3 = Color3.fromRGB(160, 110, 70),
			Parent = bottle,
		}, { corner(5), stroke(BLACK, 2.5) })
		new("Frame", {
			Size = UDim2.fromOffset(30, 24),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 14),
			BackgroundColor3 = Color3.fromRGB(225, 235, 245),
			Parent = bottle,
		}, { corner(4), stroke(BLACK, 2.5) })
		local flask = new("Frame", {
			Size = UDim2.fromOffset(92, 92),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 34),
			BackgroundColor3 = WHITE,
			Parent = bottle,
		}, { round(), stroke(BLACK, 3), grad(lighten(c, 0.45), darken(c, 0.15), 90) })
		new("Frame", {
			Size = UDim2.fromOffset(18, 30),
			Position = UDim2.fromOffset(16, 14),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.35,
			Rotation = 20,
			Parent = flask,
		}, { round() })
		label({
			Size = UDim2.fromOffset(46, 46),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.55, 0.58),
			Text = pt.Icon,
			NoStroke = true,
			Parent = flask,
		})
		label({
			Size = UDim2.new(1, -16, 0, 30),
			Position = UDim2.fromOffset(8, 146),
			Text = string.upper(pt.Name),
			Parent = card,
		}, { new("UIStroke", { Thickness = 3 }) })
		label({
			Size = UDim2.new(1, -20, 0, 38),
			Position = UDim2.fromOffset(10, 178),
			Text = pt.Desc,
			Font = BODY,
			TextScaled = false,
			TextSize = 15,
			TextWrapped = true,
			Parent = card,
		}, { new("UIStroke", { Thickness = 1.5 }) })
		local chip = new("Frame", {
			Size = UDim2.fromOffset(120, 28),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 222),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.55,
			Parent = card,
		}, { round() })
		local chipText = label({
			Size = UDim2.new(1, -10, 1, -6),
			Position = UDim2.fromOffset(5, 3),
			Text = "⏱ " .. pt.Minutes .. " min",
			NoStroke = true,
			Parent = chip,
		})
		button3D({
			Size = UDim2.new(1, -24, 0, 50),
			Position = UDim2.new(0, 12, 1, -62),
			Color = BLUE,
			Text = "💎 " .. F(pt.Diamonds or 0),
			Parent = card,
			OnClick = function()
				if not PotionFn then
					return
				end
				local ok, msg = PotionFn:InvokeServer(key)
				if msg then
					toast(msg, ok and "good" or "warn")
				end
			end,
		})
		states[key] = { Chip = chipText, Def = pt }
	end
	-- the chip shows time left while the potion is active
	task.spawn(function()
		while true do
			if w.Frame.Visible then
				local now = os.time()
				for key, st in pairs(states) do
					local left = (data and data.Potions and data.Potions[key] or 0) - now
					st.Chip.Text = left > 0 and string.format("✅ %d:%02d left", left // 60, left % 60)
						or ("⏱ " .. st.Def.Minutes .. " min")
				end
			end
			task.wait(0.5)
		end
	end)
end)();

-- =====================================================================
-- TRAIL BOUTIQUE window (opened at the Trail Boutique counter in town)
-- =====================================================================
(function()
	local TrailFn = Remotes:WaitForChild("Trail", 20)
	local PINK = Color3.fromRGB(255, 95, 185)
	local w = makeWindow("Trail Boutique", "✨", PINK, UDim2.fromOffset(820, 440))
	local scroll = new("ScrollingFrame", {
		Size = UDim2.new(1, 0, 1, -28),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollingDirection = Enum.ScrollingDirection.Y,
		ScrollBarThickness = 8,
		Parent = w.Body,
	}, {
		new("UIGridLayout", {
			CellSize = UDim2.fromOffset(116, 150),
			CellPadding = UDim2.fromOffset(10, 10),
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		pad(6, 4, 12, 6),
	})
	label({
		Size = UDim2.new(1, 0, 0, 22),
		Position = UDim2.new(0, 0, 1, -22),
		Text = "👟 Trails make you FASTER!  •  💎 Get diamonds from ranks and the Pet Index",
		Font = BODY,
		TextScaled = false,
		TextSize = 14,
		TextColor3 = Color3.fromRGB(200, 200, 220),
		NoStroke = true,
		Parent = w.Body,
	})
	local RAINBOW = ColorSequence.new({
		ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 80, 80)),
		ColorSequenceKeypoint.new(0.25, Color3.fromRGB(255, 220, 60)),
		ColorSequenceKeypoint.new(0.5, Color3.fromRGB(80, 255, 120)),
		ColorSequenceKeypoint.new(0.75, Color3.fromRGB(80, 160, 255)),
		ColorSequenceKeypoint.new(1, Color3.fromRGB(230, 80, 255)),
	})
	local btns = {}
	local function owns(t)
		if not data then
			return false
		end
		return (t.Streak and (data.BestStreak or 0) >= t.Streak)
			or (data.Trails and data.Trails[t.Key]) and true
			or false
	end
	for i, t in ipairs(Config.Trails) do
		local card = new(
			"Frame",
			{ BackgroundColor3 = Color3.fromRGB(50, 53, 80), LayoutOrder = i, Parent = scroll },
			{ corner(12), stroke(BLACK, 3), grad(WHITE, Color3.fromRGB(165, 165, 182), 90) }
		)
		new("Frame", {
			Size = UDim2.new(1, -16, 0, 12),
			Position = UDim2.fromOffset(8, 12),
			BackgroundColor3 = WHITE,
			Parent = card,
		}, {
			round(),
			stroke(BLACK, 1.5),
			new("UIGradient", { Color = t.Rainbow and RAINBOW or ColorSequence.new(t.C1, t.C2) }),
		})
		label({
			Size = UDim2.new(1, -16, 0, 24),
			Position = UDim2.fromOffset(8, 32),
			Text = t.Name,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = card,
		})
		label({
			Size = UDim2.new(1, -16, 0, 14),
			Position = UDim2.fromOffset(9, 58),
			Text = "👟 +" .. math.floor((t.Speed or 0) * 100 + 0.5) .. "% speed",
			Font = BODY,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = Color3.fromRGB(195, 200, 225),
			Parent = card,
		})
		local b = button3D({
			Size = UDim2.new(1, -12, 0, 46),
			Position = UDim2.new(0, 6, 1, -52),
			Color = BLUE,
			Text = "",
			Parent = card,
			OnClick = function()
				if not TrailFn or not data then
					return
				end
				local equipped = data.Trail == t.Key
				local ok, msg = TrailFn:InvokeServer(equipped and "" or t.Key, true)
				if msg then
					toast(msg, ok and "good" or "warn")
				end
			end,
		})
		btns[t.Key] = { Btn = b, Def = t }
	end
	local function refresh()
		for key, tb in pairs(btns) do
			local t = tb.Def
			if data and data.Trail == key then
				tb.Btn.SetText("EQUIPPED ✓")
				tb.Btn.SetColor(GREEN)
			elseif owns(t) then
				tb.Btn.SetText("Equip")
				tb.Btn.SetColor(BLUE)
			else
				tb.Btn.SetText("💎 " .. F(t.Diamonds or 0))
				tb.Btn.SetColor(BLUE)
			end
		end
	end
	refresh()
	refreshers["Trail Boutique"] = refresh
end)();

-- =====================================================================
-- RANKS window (tap the level bar): every rank, XP needed, rewards
-- =====================================================================
(function()
	local w = makeWindow("Ranks", "🎖️", Color3.fromRGB(80, 140, 255), UDim2.fromOffset(640, 480))
	local top = label(
		{ Size = UDim2.new(1, -10, 0, 30), Text = "", TextScaled = false, TextSize = 20, Parent = w.Body },
		{ new("UIStroke", { Thickness = 2 }) }
	)
	local list = new("ScrollingFrame", {
		Size = UDim2.new(1, 0, 1, -38),
		Position = UDim2.fromOffset(0, 38),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 8,
		Parent = w.Body,
	}, { new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }), pad(4) })
	refreshers.Ranks = function()
		for _, c in ipairs(list:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local xp = data and data.XP or 0
		local cur = Config.RankFor(xp)
		local nxt = Config.Ranks[cur + 1]
		top.Text = nxt
				and ("You have " .. F(xp) .. " XP  •  " .. F(nxt.XP - xp) .. " more XP to reach " .. nxt.Name .. "!")
			or "You reached the highest rank!"
		for i, r in ipairs(Config.Ranks) do
			local done, here = i <= cur, i == cur
			local row = new("Frame", {
				Size = UDim2.new(1, -10, 0, 54),
				BackgroundColor3 = here and Color3.fromRGB(60, 70, 120) or PANEL2,
				LayoutOrder = i,
				Parent = list,
			}, { corner(12), stroke(here and GOLD or BLACK, here and 3 or 2) })
			local b = new("Frame", {
				Size = UDim2.fromOffset(42, 42),
				Position = UDim2.fromOffset(6, 6),
				BackgroundColor3 = r.Color,
				Parent = row,
			}, { round(), stroke(BLACK, 2.5) })
			label({
				Size = UDim2.fromScale(0.7, 0.7),
				Position = UDim2.fromScale(0.15, 0.15),
				Text = tostring(i),
				Parent = b,
			}, { new("UIStroke", { Thickness = 2 }) })
			label({
				Size = UDim2.fromOffset(170, 26),
				Position = UDim2.fromOffset(58, 4),
				Text = r.Name .. (here and "  ◀ YOU" or ""),
				TextColor3 = lighten(r.Color, 0.2),
				TextXAlignment = Enum.TextXAlignment.Left,
				Parent = row,
			}, { new("UIStroke", { Thickness = 2 }) })
			label({
				Size = UDim2.fromOffset(200, 18),
				Position = UDim2.fromOffset(60, 31),
				Text = F(r.XP) .. " XP" .. (done and "  ✓" or ("  (" .. F(math.max(0, r.XP - xp)) .. " to go)")),
				Font = BODY,
				TextScaled = false,
				TextSize = 13,
				TextXAlignment = Enum.TextXAlignment.Left,
				NoStroke = true,
				TextColor3 = Color3.fromRGB(205, 210, 230),
				Parent = row,
			})
			label({
				Size = UDim2.fromOffset(230, 40),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(1, -10, 0.5, 0),
				Text = i == 1 and "Starting rank"
					or ("🎁 $" .. F(Config.RankReward(i)) .. "  +" .. Config.RankDiamonds(i) .. " 💎"),
				TextXAlignment = Enum.TextXAlignment.Right,
				TextColor3 = done and Color3.fromRGB(150, 150, 165) or GOLD,
				Parent = row,
			}, { new("UIStroke", { Thickness = 2 }) })
		end
	end
	gui:GetAttributeChangedSignal("OpenRanks"):Connect(function()
		if not (windows.Ranks and windows.Ranks.Frame.Visible) then
			toggleWindow("Ranks")
		end
	end)
end)()

-- =====================================================================
-- Shared bits for the windows below
-- =====================================================================
local WIN = {}
do
	local EggVisualW = require(ReplicatedStorage:WaitForChild("EggVisual"))
	function WIN.centred(m)
		local cf = m:GetBoundingBox()
		m:PivotTo(m:GetPivot() - cf.Position)
		return m
	end
	function WIN.egg(eggKey)
		return WIN.centred(EggVisualW.Build(eggKey, "Small"))
	end
	function WIN.pet(def)
		return WIN.centred(PetModels.Build(def, 1))
	end
	-- black shape of a pet you haven't found yet
	function WIN.silhouette(def)
		local m = WIN.pet(def)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Name ~= "Root" then
				p.Color = Color3.fromRGB(15, 15, 20)
				p.Material = Enum.Material.SmoothPlastic
			end
		end
		return m
	end
	function WIN.titleLabel(w)
		return w.Title
	end
	-- a dark studded panel
	function WIN.panel(parent, size, pos, color)
		return new("Frame", {
			Size = size,
			Position = pos or UDim2.new(),
			BackgroundColor3 = color or Color3.fromRGB(32, 34, 46),
			Parent = parent,
		}, { corner(10), stroke(BLACK, 2) })
	end
	local priceCache = {}
	function WIN.price(id, isPass)
		if not id or id == 0 then
			return nil
		end
		if priceCache[id] ~= nil then
			return priceCache[id]
		end
		local ok, info = pcall(function()
			return MarketplaceService:GetProductInfo(id, isPass and Enum.InfoType.GamePass or Enum.InfoType.Product)
		end)
		priceCache[id] = ok and info and info.PriceInRobux or false
		return priceCache[id]
	end
	function WIN.confirm(text, onYes)
		local shade = new("TextButton", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.45,
			Text = "",
			AutoButtonColor = false,
			ZIndex = 50,
			Parent = overlayGui,
		})
		local box = new("Frame", {
			Size = UDim2.fromOffset(460, 220),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundColor3 = PANEL,
			ZIndex = 51,
			Parent = shade,
		}, { corner(16), stroke(BLACK, 4) })
		label({
			Size = UDim2.new(1, -30, 0, 40),
			Position = UDim2.fromOffset(15, 14),
			Text = "Are you sure?",
			TextColor3 = GOLD,
			ZIndex = 52,
			Parent = box,
		})
		label({
			Size = UDim2.new(1, -30, 0, 70),
			Position = UDim2.fromOffset(15, 58),
			Text = text,
			Font = BODY,
			TextWrapped = true,
			ZIndex = 52,
			Parent = box,
		})
		local function close()
			shade:Destroy()
		end
		local y = button3D({
			Size = UDim2.fromOffset(170, 56),
			Position = UDim2.new(0.5, -180, 1, -72),
			Color = GREEN,
			Text = "Yes, sell",
			Parent = box,
			ZIndex = 52,
			OnClick = function()
				close()
				onYes()
			end,
		})
		local n = button3D({
			Size = UDim2.fromOffset(170, 56),
			Position = UDim2.new(0.5, 10, 1, -72),
			Color = RED,
			Text = "No",
			Parent = box,
			ZIndex = 52,
			OnClick = close,
		})
	end
end

-- =====================================================================
-- SELL SHOP (opened at the SELL stall)
-- =====================================================================
(function()
	local SellFn = Remotes:WaitForChild("Sell", 20)
	local LockFn = Remotes:WaitForChild("LockPet", 20)
	local w = makeWindow("Sell", "🐾", Color3.fromRGB(110, 220, 40), UDim2.fromOffset(780, 520))
	local title = WIN.titleLabel(w)
	local mode, sortBy = "Pets", "Value"
	local selected = {}
	-- left column: sort + select all
	local left = WIN.panel(w.Body, UDim2.new(0, 170, 1, -86), UDim2.fromOffset(0, 0))
	label({ Size = UDim2.new(1, 0, 0, 30), Position = UDim2.fromOffset(0, 6), Text = "Sort By:", Parent = left })
	local wBtn, vBtn
	local refresh
	wBtn = button3D({
		Size = UDim2.new(1, -16, 0, 48),
		Position = UDim2.fromOffset(8, 40),
		Color = Color3.fromRGB(110, 115, 135),
		Text = "⬇ Weight",
		Parent = left,
		OnClick = function()
			sortBy = "Weight"
			refresh()
		end,
	})
	vBtn = button3D({
		Size = UDim2.new(1, -16, 0, 48),
		Position = UDim2.fromOffset(8, 94),
		Color = GREEN,
		Text = "⬇ Value",
		Parent = left,
		OnClick = function()
			sortBy = "Value"
			refresh()
		end,
	})
	local allBtn = button3D({
		Size = UDim2.new(1, -16, 0, 48),
		Position = UDim2.fromOffset(8, 160),
		Color = GREEN,
		Text = "✅ Select All",
		Parent = left,
		OnClick = function()
			local all = true
			for _, it in ipairs(w.Items or {}) do
				if not it.Locked and not selected[it.Key] then
					all = false
				end
			end
			for _, it in ipairs(w.Items or {}) do
				if not it.Locked then
					selected[it.Key] = not all or nil
				end
			end
			refresh()
		end,
	})
	label({
		Size = UDim2.new(1, -12, 0, 60),
		Position = UDim2.fromOffset(6, 216),
		Text = "Tap 🔒 to lock a pet so it can't be sold.",
		Font = BODY,
		TextWrapped = true,
		TextScaled = true,
		Parent = left,
	})
	-- the grid
	local grid = new("ScrollingFrame", {
		Size = UDim2.new(1, -186, 1, -86),
		Position = UDim2.fromOffset(180, 0),
		BackgroundColor3 = Color3.fromRGB(32, 34, 46),
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 8,
		Parent = w.Body,
	}, {
		corner(10),
		pad(8),
		new("UIGridLayout", {
			CellSize = UDim2.fromOffset(128, 150),
			CellPadding = UDim2.fromOffset(8, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	-- bottom bar
	local bar = WIN.panel(w.Body, UDim2.new(1, 0, 0, 74), UDim2.new(0, 0, 1, -74), Color3.fromRGB(24, 26, 36))
	label({
		Size = UDim2.fromOffset(200, 40),
		Position = UDim2.fromOffset(16, 17),
		Text = "Total Value:",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = bar,
	})
	coinIcon(bar, UDim2.fromOffset(56, 56), UDim2.fromOffset(214, 9))
	local totalL = label({
		Size = UDim2.fromOffset(220, 46),
		Position = UDim2.fromOffset(276, 14),
		Text = "$0",
		TextXAlignment = Enum.TextXAlignment.Left,
		TextColor3 = Color3.fromRGB(130, 255, 110),
		Parent = bar,
	})
	local sellBtn = button3D({
		Size = UDim2.fromOffset(200, 56),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -10, 0.5, 2),
		Color = Color3.fromRGB(110, 115, 135),
		Text = "Sell",
		Parent = bar,
	})
	local function doSell()
		local list
		if mode == "Pets" then
			list = {}
			for _, it in ipairs(w.Items) do
				if selected[it.Key] then
					table.insert(list, it.Id)
				end
			end
		else
			list = {}
			for _, it in ipairs(w.Items) do
				if selected[it.Key] then
					list[it.InvKey] = it.Count
				end
			end
		end
		local ok, msg = SellFn:InvokeServer(mode, list)
		if msg then
			toast(msg, ok and "coins" or "warn")
		end
		table.clear(selected)
	end
	sellBtn.Face.Activated:Connect(function()
		local total, rare = 0, nil
		for _, it in ipairs(w.Items or {}) do
			if selected[it.Key] then
				total += it.Price
				if it.Rarity and Config.RarityOrder[it.Rarity] >= 3 then
					rare = rare or it.Rarity
				end
			end
		end
		if total <= 0 then
			return
		end
		if rare then
			WIN.confirm("You're selling a " .. string.upper(rare) .. " pet! Sell for $" .. F(total) .. "?", doSell)
		else
			doSell()
		end
	end)
	refresh = function()
		for _, c in ipairs(grid:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		if not data then
			return
		end
		wBtn.SetColor(sortBy == "Weight" and GREEN or Color3.fromRGB(110, 115, 135))
		vBtn.SetColor(sortBy == "Value" and GREEN or Color3.fromRGB(110, 115, 135))
		if title then
			title.Text = (mode == "Pets" and "🐾 Sell Pets" or "🥚 Sell Eggs")
		end
		local items = {}
		if mode == "Pets" then
			local eq = {}
			for _, id in ipairs(data.Equipped or {}) do
				eq[id] = true
			end
			for _, p in ipairs(data.Pets or {}) do
				local def = Config.GetPetDef(p.Name)
				if def then
					table.insert(items, {
						Key = "p" .. p.Id,
						Id = p.Id,
						Def = def,
						KG = p.KG or 1,
						Mut = p.Mut,
						Price = Config.PetSellPrice(def, p.Level, p.Mut, p.KG),
						Inc = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG),
						Rarity = def.Rarity,
						Locked = data.Locked and data.Locked[tostring(p.Id)] == true,
						InPen = eq[p.Id],
					})
				end
			end
		else
			for k, n in pairs(data.EggInv or {}) do
				if n > 0 then
					local egg, size = string.match(k, "^(.-)|(%a+)$")
					egg, size = egg or k, size or "Small"
					if Config.Eggs[egg] then
						table.insert(items, {
							Key = "e" .. k,
							InvKey = k,
							Egg = egg,
							Size = size,
							Count = n,
							KG = Config.EggSizes[size].KG,
							Price = Config.EggSellPrice(egg, size) * n,
						})
					end
				end
			end
		end
		table.sort(items, function(a, b)
			if sortBy == "Weight" then
				return a.KG > b.KG
			end
			return a.Price > b.Price
		end)
		w.Items = items
		local total = 0
		for i, it in ipairs(items) do
			if selected[it.Key] and not it.Locked then
				total += it.Price
			end
			local sel = selected[it.Key] and not it.Locked
			local card = new("TextButton", {
				Text = "",
				AutoButtonColor = false,
				BackgroundColor3 = sel and Color3.fromRGB(70, 90, 50) or Color3.fromRGB(44, 46, 60),
				LayoutOrder = i,
				Parent = grid,
			}, {
				corner(10),
				stroke(
					sel and GOLD or (it.Def and Config.RarityColors[it.Def.Rarity] or Color3.fromRGB(90, 95, 120)),
					sel and 3 or 2
				),
			})
			if i <= 40 then
				viewport(
					it.Def and WIN.pet(it.Def) or WIN.egg(it.Egg),
					card,
					{ Size = UDim2.fromOffset(110, 96), Position = UDim2.fromOffset(9, 6) }
				)
			end
			label({
				Size = UDim2.fromOffset(80, 18),
				Position = UDim2.fromOffset(6, 4),
				Text = "(" .. F(it.KG) .. "Kg)",
				Font = BODY,
				TextXAlignment = Enum.TextXAlignment.Left,
				TextColor3 = Color3.fromRGB(200, 205, 220),
				Parent = card,
			})
			if it.Def then
				label({
					Size = UDim2.new(1, -8, 0, 20),
					Position = UDim2.fromOffset(4, 84),
					Text = "$" .. F(it.Inc) .. "/s",
					TextColor3 = Color3.fromRGB(120, 255, 110),
					Parent = card,
				})
			else
				label({
					Size = UDim2.new(1, -8, 0, 20),
					Position = UDim2.fromOffset(4, 84),
					Text = (it.Size ~= "Small" and (string.upper(it.Size) .. " ") or "") .. "x" .. it.Count,
					TextColor3 = WHITE,
					Parent = card,
				})
			end
			local priceBar = new("Frame", {
				Size = UDim2.new(1, -8, 0, 34),
				Position = UDim2.new(0, 4, 1, -38),
				BackgroundColor3 = Color3.fromRGB(30, 60, 30),
				Parent = card,
			}, { corner(8) })
			label({
				Size = UDim2.new(1, -8, 1, -6),
				Position = UDim2.fromOffset(4, 3),
				Text = "$" .. F(it.Price),
				TextColor3 = WHITE,
				Parent = priceBar,
			})
			if it.InPen then
				label({
					Size = UDim2.fromOffset(60, 14),
					Position = UDim2.fromOffset(6, 22),
					Text = "IN PEN",
					Font = BODY,
					TextXAlignment = Enum.TextXAlignment.Left,
					TextColor3 = Color3.fromRGB(120, 220, 255),
					Parent = card,
				})
			end
			if it.Id then
				local lock = new("TextButton", {
					Size = UDim2.fromOffset(26, 26),
					AnchorPoint = Vector2.new(1, 0),
					Position = UDim2.new(1, -3, 0, 3),
					BackgroundColor3 = it.Locked and GOLD or Color3.fromRGB(70, 74, 92),
					Text = it.Locked and "🔒" or "🔓",
					TextScaled = true,
					Parent = card,
				}, { corner(6) })
				lock.Activated:Connect(function()
					SoundFX.Play("Click")
					selected[it.Key] = nil
					LockFn:InvokeServer(it.Id)
				end)
			end
			card.Activated:Connect(function()
				if it.Locked then
					toast("This pet is locked 🔒", "info")
					return
				end
				SoundFX.Play("Click")
				selected[it.Key] = not selected[it.Key] or nil
				refresh()
			end)
		end
		totalL.Text = "$" .. F(total)
		sellBtn.SetColor(total > 0 and GREEN or Color3.fromRGB(110, 115, 135))
		if #items == 0 then
			label({
				Size = UDim2.fromOffset(400, 40),
				Text = mode == "Pets" and "No pets to sell yet!" or "No eggs in your hotbar!",
				Font = BODY,
				Parent = grid,
			})
		end
	end
	refreshers.Sell = refresh
	w.AddTab("Eggs", "🥚", "Eggs", 1, function()
		mode = "Eggs"
		table.clear(selected)
		refresh()
	end)
	w.AddTab("Pets", "🐾", "Pets", 2, function()
		mode = "Pets"
		table.clear(selected)
		refresh()
	end)
	w.SelectTab("Pets")
end)();

-- =====================================================================
-- FUSE MACHINE: 3 of the same pet -> 1 bigger pet of the next variant
-- =====================================================================
(function()
	local FuseFn = Remotes:WaitForChild("Fuse", 20)
	local w = makeWindow("Fuse", "⚗️", Color3.fromRGB(190, 60, 255), UDim2.fromOffset(640, 560))
	do
		local t = WIN.titleLabel(w)
		if t then
			t.Text = "Fuse Machine"
		end
	end
	local picks = { nil, nil, nil }
	label({ Size = UDim2.new(1, 0, 0, 30), Text = "Bring 3 same Pets to Fuse", Parent = w.Body })
	label({
		Size = UDim2.new(1, 0, 0, 22),
		Position = UDim2.fromOffset(0, 30),
		Text = "⭐ Golden > 🌈 Rainbow > 🌌 Void  •  the new pet is as heavy as all 3!",
		Font = BODY,
		TextColor3 = Color3.fromRGB(150, 255, 120),
		Parent = w.Body,
	})
	local slotFrames = {}
	local refresh
	local picker
	for i = 1, 3 do
		local x = (i - 2) * 190
		local sf = WIN.panel(w.Body, UDim2.fromOffset(170, 120), UDim2.new(0.5, x - 85, 0, 62))
		local name =
			label({ Size = UDim2.new(1, -10, 0, 26), Position = UDim2.fromOffset(5, 6), Text = "Empty", Parent = sf })
		local holder = new("Frame", {
			Size = UDim2.new(1, -10, 0, 80),
			Position = UDim2.fromOffset(5, 34),
			BackgroundTransparency = 1,
			Parent = sf,
		})
		local plus = button3D({
			Size = UDim2.new(1, -30, 0, 56),
			Position = UDim2.fromOffset(15, 44),
			Color = GREEN,
			Text = "+",
			Parent = sf,
			OnClick = function()
				picker(i)
			end,
		})
		slotFrames[i] = { Frame = sf, Name = name, Holder = holder, Plus = plus }
		-- pipe from the slot down to the middle
		local px = 0.5 * 640 - 16 + x
		new("Frame", {
			Size = UDim2.fromOffset(18, 60),
			Position = UDim2.new(0.5, x - 9, 0, 184),
			BackgroundColor3 = Color3.fromRGB(30, 30, 34),
			Parent = w.Body,
		}, { stroke(Color3.fromRGB(110, 230, 60), 2) })
		if i ~= 2 then
			new("Frame", {
				Size = UDim2.fromOffset(math.abs(x) - 70, 18),
				Position = UDim2.new(0.5, x < 0 and (x - 9) or 70, 0, 238),
				BackgroundColor3 = Color3.fromRGB(30, 30, 34),
				Parent = w.Body,
			}, { stroke(Color3.fromRGB(110, 230, 60), 2) })
		end
	end
	local center =
		WIN.panel(w.Body, UDim2.fromOffset(150, 150), UDim2.new(0.5, -75, 0, 244), Color3.fromRGB(24, 26, 36))
	local centerHolder = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = center })
	local resultL = label({
		Size = UDim2.fromOffset(300, 24),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 398),
		Text = "",
		Font = BODY,
		Parent = w.Body,
	})
	local fuseBtn = button3D({
		Size = UDim2.fromOffset(260, 60),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, 0),
		Color = Color3.fromRGB(60, 160, 40),
		Text = "3 Pets Left",
		Parent = w.Body,
		OnClick = function()
			local ids = {}
			for i = 1, 3 do
				if picks[i] then
					table.insert(ids, picks[i])
				end
			end
			if #ids < 3 or not FuseFn then
				return
			end
			local ok, msg = FuseFn:InvokeServer(ids)
			if ok then
				picks = { nil, nil, nil }
				SoundFX.Play("RevealRare")
			elseif msg then
				toast(msg, "warn")
			end
			refresh()
		end,
	})
	-- tip card on the left side: 3 small ≈ 1 big
	local tip = WIN.panel(w.Frame, UDim2.fromOffset(250, 190), UDim2.new(0, -262, 0, 90))
	local tipRow = new("Frame", {
		Size = UDim2.new(1, -10, 0, 110),
		Position = UDim2.fromOffset(5, 8),
		BackgroundTransparency = 1,
		Parent = tip,
	})
	local tipDef = Config.GetPetDef("Puppy")
	if tipDef then
		for k = 1, 3 do
			viewport(
				WIN.pet(tipDef),
				tipRow,
				{ Size = UDim2.fromOffset(52, 52), Position = UDim2.fromOffset(4 + (k - 1) * 30, 20 + (k % 2) * 26) }
			)
		end
		label({ Size = UDim2.fromOffset(30, 40), Position = UDim2.fromOffset(120, 36), Text = "≈", Parent = tipRow })
		viewport(WIN.pet(tipDef), tipRow, { Size = UDim2.fromOffset(100, 100), Position = UDim2.fromOffset(140, 4) })
	end
	button3D({
		Size = UDim2.fromOffset(120, 44),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -10),
		Color = GREEN,
		Text = "OK!",
		Parent = tip,
		OnClick = function()
			tip.Visible = false
		end,
	})
	local function petById(id)
		for _, p in ipairs(data and data.Pets or {}) do
			if p.Id == id then
				return p
			end
		end
	end
	refresh = function()
		if not data then
			return
		end
		local first = nil
		local n = 0
		for i = 1, 3 do
			local p = picks[i] and petById(picks[i])
			if not p then
				picks[i] = nil
			end
			local s = slotFrames[i]
			for _, c in ipairs(s.Holder:GetChildren()) do
				c:Destroy()
			end
			if p then
				n += 1
				first = first or p
				local def = Config.GetPetDef(p.Name)
				s.Name.Text = p.Name
				s.Name.TextColor3 = Config.RarityColors[def.Rarity]
				viewport(WIN.pet(def), s.Holder, { Size = UDim2.fromScale(1, 1) })
				s.Plus.Base.Visible = false
				local x = new(
					"TextButton",
					{ Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Text = "", Parent = s.Holder }
				)
				x.Activated:Connect(function()
					picks[i] = nil
					refresh()
				end)
			else
				s.Name.Text = "Empty"
				s.Name.TextColor3 = WHITE
				s.Plus.Base.Visible = true
			end
		end
		for _, c in ipairs(centerHolder:GetChildren()) do
			c:Destroy()
		end
		if first then
			local def = Config.GetPetDef(first.Name)
			local nextMut = Config.FuseResult(first.Mut or "")
			viewport(n == 3 and WIN.pet(def) or WIN.silhouette(def), centerHolder, { Size = UDim2.fromScale(1, 1) })
			resultL.Text = nextMut
					and ("→ " .. Config.MutInfo(nextMut).Icon .. " " .. Config.MutInfo(nextMut).Name .. " " .. first.Name .. " (x" .. Config.MutMult(
						nextMut
					) .. " cash)")
				or "This pet has all 3 mutations (max)!"
		else
			resultL.Text = ""
		end
		local left = 3 - n
		fuseBtn.SetText(left > 0 and (left .. (left == 1 and " Pet Left" or " Pets Left")) or "FUSE!")
		fuseBtn.SetColor(left > 0 and Color3.fromRGB(60, 160, 40) or Color3.fromRGB(190, 60, 255))
	end
	refreshers.Fuse = refresh
	-- pick a pet for a slot (only the same pet as the others)
	picker = function(slot)
		local first
		for i = 1, 3 do
			if picks[i] then
				first = petById(picks[i])
				break
			end
		end
		local shade = new("TextButton", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.4,
			Text = "",
			AutoButtonColor = false,
			ZIndex = 40,
			Parent = w.Frame,
		}, { corner(16) })
		local list = new("ScrollingFrame", {
			Size = UDim2.new(1, -40, 1, -100),
			Position = UDim2.fromOffset(20, 70),
			BackgroundColor3 = PANEL2,
			BorderSizePixel = 0,
			ZIndex = 41,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 8,
			Parent = shade,
		}, {
			corner(12),
			pad(8),
			new("UIGridLayout", {
				CellSize = UDim2.fromOffset(110, 120),
				CellPadding = UDim2.fromOffset(8, 8),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		})
		label({
			Size = UDim2.new(1, -40, 0, 40),
			Position = UDim2.fromOffset(20, 20),
			Text = first and ("Pick another " .. first.Name) or "Pick a pet to fuse",
			ZIndex = 41,
			Parent = shade,
		})
		shade.Activated:Connect(function()
			shade:Destroy()
		end)
		local used = {}
		for i = 1, 3 do
			if picks[i] then
				used[picks[i]] = true
			end
		end
		local count = 0
		for _, p in ipairs(data.Pets or {}) do
			local def = Config.GetPetDef(p.Name)
			local ok = def
				and not used[p.Id]
				and Config.FuseResult(p.Mut or "")
				and not (data.Locked and data.Locked[tostring(p.Id)])
			if ok and first then
				ok = p.Name == first.Name and (p.Mut or "") == (first.Mut or "")
			end
			if ok then
				count += 1
				local c = new(
					"TextButton",
					{ Text = "", BackgroundColor3 = PANEL, ZIndex = 42, LayoutOrder = count, Parent = list },
					{ corner(10), stroke(Config.RarityColors[def.Rarity], 2) }
				)
				if count <= 40 then
					viewport(
						WIN.pet(def),
						c,
						{ Size = UDim2.fromOffset(100, 80), Position = UDim2.fromOffset(5, 4), ZIndex = 42 }
					)
				end
				local mi = Config.MutInfo(p.Mut)
				label({
					Size = UDim2.new(1, -6, 0, 30),
					Position = UDim2.new(0, 3, 1, -32),
					Text = (mi and (mi.Icon .. " ") or "") .. p.Name .. " " .. F(p.KG or 1) .. "Kg",
					ZIndex = 43,
					Parent = c,
				})
				c.Activated:Connect(function()
					picks[slot] = p.Id
					shade:Destroy()
					refresh()
				end)
			end
		end
		if count == 0 then
			label({
				Size = UDim2.fromOffset(400, 50),
				Text = first and "You don't have another one!" or "No pets that can be fused.",
				Font = BODY,
				ZIndex = 43,
				Parent = list,
			})
		end
	end
end)();

-- =====================================================================
-- PET INDEX v2 (Figma "Pet Index v2"): egg rail on the left, the egg's
-- banner + version tabs + pet cards in the middle, a showcase on the right
-- =====================================================================
(function()
	local ClaimFn = Remotes:WaitForChild("ClaimIndex", 20)
	local w = makeWindow("Index", "📖", Color3.fromRGB(40, 190, 240), UDim2.fromOffset(920, 580))
	do
		local t = WIN.titleLabel(w)
		if t then
			t.Text = "Pet Index"
		end
	end
	local DARK = Color3.fromRGB(31, 36, 66)
	local CHIP = Color3.fromRGB(44, 51, 96)
	local VARIANTS = {
		{ Key = "Normal", Text = "Normal", Color = WHITE, Bg = WHITE },
		{ Key = "Golden", Text = "✨ Golden", Color = Color3.fromRGB(255, 211, 77), Bg = Color3.fromRGB(107, 74, 0) },
		{ Key = "Void", Text = "🌑 Void", Color = Color3.fromRGB(199, 155, 255), Bg = Color3.fromRGB(43, 20, 80) },
		{
			Key = "Rainbow",
			Text = "🌈 Rainbow",
			Color = Color3.fromRGB(255, 138, 216),
			Bg = Color3.fromRGB(74, 26, 80),
		},
	}
	local PIP = { WHITE, Color3.fromRGB(255, 211, 77), Color3.fromRGB(155, 92, 255), Color3.fromRGB(255, 111, 208) }
	local eggKey, variant, sel = Config.StageEggOrder[1], "Normal", nil

	local function hasPet(name, v)
		if not data then
			return false
		end
		if v == "Normal" then
			return data.Index and data.Index[name]
		end
		return data.IndexMut and data.IndexMut[name .. "|" .. v] or false
	end
	local function skinned(def, v)
		local m = WIN.pet(def)
		if v ~= "Normal" then
			local skins = ReplicatedStorage:FindFirstChild("PetSkins")
			local skin = skins and skins:GetAttribute("Pet_" .. string.gsub(def.Name, " ", "") .. "_" .. v)
			for _, mp in ipairs(m:GetDescendants()) do
				if mp:IsA("MeshPart") and skin then
					mp.TextureID = skin
					if v == "Golden" then
						mp.Reflectance = 0.18
					end
				elseif mp:IsA("BasePart") and not skin then
					mp.Color = mp.Color:Lerp(
						v == "Golden" and GOLD
							or v == "Void" and Color3.fromRGB(40, 12, 70)
							or Color3.fromRGB(255, 120, 220),
						0.6
					)
				end
			end
		end
		return m
	end
	local function eggColors(key)
		local egg = Config.Eggs[key]
		local stage = Config.StageIndex[key]
		local a = stage and stage.Top or (egg and egg.Color) or WHITE
		local b = (egg and egg.Spots) or darken(a, 0.3)
		return a, b
	end
	local function countFound(key, v)
		local egg = Config.Eggs[key]
		local f, t = 0, 0
		for _, def in ipairs(egg and egg.Pets or {}) do
			t += 1
			if hasPet(def.Name, v) then
				f += 1
			end
		end
		return f, t
	end
	local function bar(parent, size, pos, color)
		local back = new("Frame", {
			Size = size,
			Position = pos or UDim2.new(),
			BackgroundColor3 = Color3.fromRGB(20, 24, 48),
			Parent = parent,
		}, { round() })
		local fill = new(
			"Frame",
			{ Size = UDim2.fromScale(0, 1), BackgroundColor3 = color, Parent = back },
			{ round() }
		)
		return back, fill
	end

	-- ---------- layout ----------
	local body = w.Body
	local rail = new("ScrollingFrame", {
		Name = "EggRail",
		Size = UDim2.new(0, 168, 1, 0),
		BackgroundColor3 = DARK,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 5,
		ScrollBarImageColor3 = Color3.fromRGB(120, 130, 190),
		Parent = body,
	}, {
		corner(16),
		pad(8, 7, 9, 8),
		new("UIListLayout", { Padding = UDim.new(0, 7), SortOrder = Enum.SortOrder.LayoutOrder }),
	})
	local main = new("Frame", {
		Name = "Main",
		Size = UDim2.new(1, -168 - 224 - 24, 1, 0),
		Position = UDim2.fromOffset(180, 0),
		BackgroundTransparency = 1,
		Parent = body,
	})
	local det = new("Frame", {
		Name = "Details",
		Size = UDim2.new(0, 224, 1, 0),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.fromScale(1, 0),
		BackgroundColor3 = WHITE,
		Parent = body,
	}, { corner(16), stroke(INK, 3), grad(Color3.fromRGB(46, 107, 214), Color3.fromRGB(27, 46, 106), 90) })

	-- banner
	local banner = new(
		"Frame",
		{ Name = "Banner", Size = UDim2.new(1, 0, 0, 100), BackgroundColor3 = WHITE, Parent = main },
		{ corner(16), stroke(INK, 3) }
	)
	local bannerGrad = new("UIGradient", { Rotation = 0, Parent = banner })
	local bannerTitle = label({
		Size = UDim2.new(1, -200, 0, 34),
		Position = UDim2.fromOffset(14, 14),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = banner,
	}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
	local pBack, pFill = bar(banner, UDim2.new(1, -210, 0, 24), UDim2.fromOffset(14, 58), GOLD)
	pBack.BackgroundColor3 = INK
	pBack.BackgroundTransparency = 0.45
	new(
		"UIGradient",
		{ Color = ColorSequence.new(Color3.fromRGB(255, 228, 90), Color3.fromRGB(255, 185, 40)), Parent = pFill }
	)
	local pText = label({
		Size = UDim2.new(1, 0, 1, -4),
		Position = UDim2.fromOffset(0, 2),
		Text = "",
		ZIndex = 2,
		Parent = pBack,
	})
	local rew = new("Frame", {
		Size = UDim2.fromOffset(176, 82),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -9, 0.5, 0),
		BackgroundColor3 = INK,
		BackgroundTransparency = 0.5,
		Parent = banner,
	}, { corner(12) })
	label({
		Size = UDim2.new(1, 0, 0, 14),
		Position = UDim2.fromOffset(0, 4),
		Text = "COMPLETE REWARD",
		Font = BODY,
		TextColor3 = Color3.fromRGB(201, 255, 208),
		NoStroke = true,
		Parent = rew,
	})
	local rewText =
		label({ Size = UDim2.new(1, -10, 0, 20), Position = UDim2.fromOffset(5, 19), Text = "", Parent = rew })
	local claim = button3D({
		Size = UDim2.new(1, -14, 0, 38),
		Position = UDim2.new(0, 7, 1, -42),
		Color = Color3.fromRGB(110, 115, 135),
		Text = "",
		Parent = rew,
		Radius = 10,
	})
	claim.Face.Activated:Connect(function()
		if not ClaimFn then
			return
		end
		local ok, msg = ClaimFn:InvokeServer(eggKey)
		if msg then
			toast(msg, ok and "legendary" or "warn")
		end
	end)

	-- version tabs
	local tabsRow = new("Frame", {
		Name = "VariantTabs",
		Size = UDim2.new(1, 0, 0, 44),
		Position = UDim2.fromOffset(0, 110),
		BackgroundColor3 = DARK,
		Parent = main,
	}, {
		corner(14),
		pad(5),
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 5),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local vTabs = {}
	local refresh
	for i, v in ipairs(VARIANTS) do
		local b = new("TextButton", {
			Size = UDim2.new(0.25, -4, 1, 0),
			BackgroundColor3 = v.Bg,
			AutoButtonColor = false,
			Text = "",
			LayoutOrder = i,
			Parent = tabsRow,
		}, { corner(10), stroke(INK, 2) })
		local t = label({
			Size = UDim2.new(1, -40, 1, -10),
			Position = UDim2.fromOffset(6, 5),
			Text = v.Text,
			TextXAlignment = Enum.TextXAlignment.Left,
			NoStroke = true,
			TextColor3 = v.Color,
			Parent = b,
		}, { new("UITextSizeConstraint", { MaxTextSize = 15 }) })
		local cnt = new("Frame", {
			Size = UDim2.fromOffset(32, 18),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -5, 0.5, 0),
			BackgroundColor3 = INK,
			BackgroundTransparency = 0.45,
			Parent = b,
		}, { corner(8) })
		local cl = label({
			Size = UDim2.new(1, -4, 1, -2),
			Position = UDim2.fromOffset(2, 1),
			Text = "0/5",
			Font = BODY,
			NoStroke = true,
			Parent = cnt,
		})
		b.Activated:Connect(function()
			variant = v.Key
			SoundFX.Play("Click")
			refresh()
		end)
		vTabs[v.Key] = { Btn = b, Text = t, Cnt = cl, CntBack = cnt, Def = v }
	end

	-- pet cards
	local grid = new("Frame", {
		Name = "PetGrid",
		Size = UDim2.new(1, 0, 0, 228),
		Position = UDim2.fromOffset(0, 164),
		BackgroundTransparency = 1,
		Parent = main,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 8),
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	-- tip
	local tip = new(
		"Frame",
		{ Size = UDim2.new(1, 0, 0, 0), Position = UDim2.new(0, 0, 0, 402), BackgroundColor3 = DARK, Parent = main },
		{ corner(12) }
	)
	tip.Size = UDim2.new(1, 0, 1, -402)
	local tipL = label({
		Size = UDim2.new(1, -20, 1, -10),
		Position = UDim2.fromOffset(10, 5),
		Text = "",
		Font = BODY,
		NoStroke = true,
		TextColor3 = Color3.fromRGB(201, 210, 255),
		TextXAlignment = Enum.TextXAlignment.Left,
		TextWrapped = true,
		Parent = tip,
	}, { new("UITextSizeConstraint", { MaxTextSize = 16 }) })

	-- showcase
	local show = new("Frame", {
		Size = UDim2.new(1, -16, 0, 190),
		Position = UDim2.fromOffset(8, 8),
		BackgroundTransparency = 1,
		Parent = det,
	})
	for k, d in ipairs({ 180, 140, 100 }) do
		new("Frame", {
			Size = UDim2.fromOffset(d, d),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 92),
			BackgroundColor3 = Color3.fromRGB(143, 196, 255),
			BackgroundTransparency = 0.88 - k * 0.07,
			Parent = show,
		}, { round() })
	end
	local podium = new("Frame", {
		Size = UDim2.fromOffset(150, 30),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 152),
		BackgroundColor3 = WHITE,
		Parent = show,
	}, { round(), stroke(INK, 3), grad(Color3.fromRGB(191, 224, 255), Color3.fromRGB(92, 143, 224), 90) })
	local showHolder =
		new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 2, Parent = show })
	local dName = label(
		{ Size = UDim2.new(1, -16, 0, 32), Position = UDim2.fromOffset(8, 198), Text = "", Parent = det },
		{ new("UIStroke", { Color = INK, Thickness = 3 }) }
	)
	local dPill = new("Frame", {
		Size = UDim2.fromOffset(120, 26),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 234),
		BackgroundColor3 = BLUE,
		Parent = det,
	}, { round(), stroke(INK, 2.5) })
	local dPillL =
		label({ Size = UDim2.new(1, -10, 1, -4), Position = UDim2.fromOffset(5, 2), Text = "", Parent = dPill })
	local function statRow(y, ico, name)
		local r = new("Frame", {
			Size = UDim2.new(1, -20, 0, 30),
			Position = UDim2.fromOffset(10, y),
			BackgroundColor3 = INK,
			BackgroundTransparency = 0.6,
			Parent = det,
		}, { corner(9) })
		label({
			Size = UDim2.fromOffset(24, 22),
			Position = UDim2.fromOffset(6, 4),
			Text = ico,
			NoStroke = true,
			Parent = r,
		})
		label({
			Size = UDim2.fromOffset(70, 18),
			Position = UDim2.fromOffset(34, 6),
			Text = name,
			Font = BODY,
			NoStroke = true,
			TextColor3 = Color3.fromRGB(201, 210, 255),
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = r,
		})
		return label({
			Size = UDim2.new(1, -110, 0, 20),
			Position = UDim2.new(0, 104, 0, 5),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Right,
			Parent = r,
		})
	end
	local sChance = statRow(270, "🎲", "Chance")
	local sEarn = statRow(306, "💵", "Earns")
	local sFrom = statRow(342, "🥚", "From")
	sEarn.TextColor3 = Color3.fromRGB(125, 255, 138)
	sFrom.TextColor3 = Color3.fromRGB(255, 231, 168)
	label({
		Size = UDim2.new(1, 0, 0, 14),
		Position = UDim2.fromOffset(0, 380),
		Text = "VERSIONS FOUND",
		Font = BODY,
		NoStroke = true,
		TextColor3 = Color3.fromRGB(201, 210, 255),
		Parent = det,
	})
	local verRow = new(
		"Frame",
		{ Size = UDim2.new(1, 0, 0, 40), Position = UDim2.fromOffset(0, 398), BackgroundTransparency = 1, Parent = det },
		{
			new("UIListLayout", {
				FillDirection = Enum.FillDirection.Horizontal,
				Padding = UDim.new(0, 8),
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
			}),
		}
	)
	local verDots = {}
	for i, v in ipairs(VARIANTS) do
		local d = new(
			"Frame",
			{ Size = UDim2.fromOffset(38, 38), BackgroundColor3 = PIP[i], LayoutOrder = i, Parent = verRow },
			{ round(), stroke(INK, 2.5) }
		)
		verDots[i] = {
			Frame = d,
			Label = label({
				Size = UDim2.fromScale(0.6, 0.6),
				Position = UDim2.fromScale(0.2, 0.2),
				Text = string.sub(v.Key, 1, 1),
				NoStroke = true,
				Parent = d,
			}),
			Stroke = d:FindFirstChildOfClass("UIStroke"),
		}
	end

	local function showPet(def)
		for _, c in ipairs(showHolder:GetChildren()) do
			c:Destroy()
		end
		if not def then
			return
		end
		local has = hasPet(def.Name, variant)
		local rc = Config.RarityColors[def.Rarity]
		local vp, cam, m = viewport(
			has and skinned(def, variant) or WIN.silhouette(def),
			showHolder,
			{ Size = UDim2.fromScale(1, 1), ZIndex = 2 }
		)
		do -- frame from the front so you see its face
			local cf, ext = m:GetBoundingBox()
			local r = math.max(ext.X, ext.Y, ext.Z)
			cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(-r * 0.7, r * 0.35, -r * 2.2), cf.Position)
		end
		dName.Text = has and def.Name or "???"
		dPill.BackgroundColor3 = rc
		dPillL.Text = string.upper(def.Rarity)
		sChance.Text = (def.Chance or 0) .. "%"
		local mult = variant ~= "Normal" and Config.MutMult(variant) or 1
		sEarn.Text = has and ("$" .. F(Config.PetIncome(def, 1) * mult) .. "/s") or "???"
		sFrom.Text = (Config.Eggs[def.Egg or eggKey] or Config.Eggs[eggKey]).DisplayName
		for i, v in ipairs(VARIANTS) do
			local on = hasPet(def.Name, v.Key)
			local d = verDots[i]
			d.Frame.BackgroundTransparency = on and 0 or 0.8
			d.Label.Text = on and string.sub(v.Key, 1, 1) or "?"
			d.Label.TextColor3 = on and Color3.fromRGB(42, 48, 82) or WHITE
			d.Stroke.Color = on and INK or PIP[i]
		end
	end

	local railChips = {}
	local function buildRail()
		for _, c in ipairs(rail:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		table.clear(railChips)
		local order = 0
		local function chip(key)
			order += 1
			local egg = Config.Eggs[key]
			if not egg then
				return
			end
			local stage = Config.StageIndex[key]
			local c = new("TextButton", {
				Name = key,
				Size = UDim2.new(1, 0, 0, 50),
				BackgroundColor3 = CHIP,
				AutoButtonColor = false,
				Text = "",
				LayoutOrder = order,
				Parent = rail,
			}, { corner(12), stroke(INK, 2) })
			local a, b = eggColors(key)
			new("Frame", {
				Size = UDim2.fromOffset(28, 36),
				Position = UDim2.fromOffset(7, 7),
				BackgroundColor3 = WHITE,
				Parent = c,
			}, {
				new("UICorner", { CornerRadius = UDim.new(0.5, 0) }),
				stroke(INK, 2),
				grad(lighten(a, 0.35), b, 90),
			})
			label({
				Size = UDim2.new(1, -86, 0, 20),
				Position = UDim2.fromOffset(42, 6),
				Text = stage and stage.Name or (egg.DisplayName:gsub(" Egg", "")),
				TextXAlignment = Enum.TextXAlignment.Left,
				Parent = c,
			}, { new("UITextSizeConstraint", { MaxTextSize = 17, MinTextSize = 11 }) })
			local bb, bf = bar(c, UDim2.new(1, -94, 0, 9), UDim2.fromOffset(42, 32), Color3.fromRGB(89, 224, 122))
			local cnt = label({
				Size = UDim2.fromOffset(40, 18),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(1, -6, 0.5, 0),
				Text = "",
				Font = BODY,
				TextColor3 = Color3.fromRGB(201, 210, 255),
				Parent = c,
			})
			c.Activated:Connect(function()
				eggKey = key
				sel = nil
				SoundFX.Play("Click")
				refresh()
			end)
			railChips[key] = { Btn = c, Fill = bf, Cnt = cnt, Stroke = c:FindFirstChildOfClass("UIStroke") }
		end
		for _, k in ipairs(Config.StageEggOrder) do
			chip(k)
		end
		order += 1
		label({
			Size = UDim2.new(1, 0, 0, 18),
			Text = "⭐ LIMITED",
			TextColor3 = GOLD,
			TextXAlignment = Enum.TextXAlignment.Left,
			LayoutOrder = order,
			Parent = rail,
		})
		for _, k in ipairs(Config.LimitedEggOrder) do
			chip(k)
		end
	end
	buildRail()

	refresh = function()
		if not data then
			return
		end
		local egg = Config.Eggs[eggKey]
		if not egg then
			return
		end
		local stage = Config.StageIndex[eggKey]
		-- rail
		for key, ch in pairs(railChips) do
			local f, t = countFound(key, "Normal")
			local on = key == eggKey
			local done = t > 0 and f == t
			ch.Btn.BackgroundColor3 = on and Color3.fromRGB(56, 170, 238) or CHIP
			ch.Stroke.Color = on and WHITE or INK
			ch.Stroke.Thickness = on and 3 or 2
			ch.Fill.Size = UDim2.fromScale(t > 0 and f / t or 0, 1)
			ch.Fill.BackgroundColor3 = done and GOLD or Color3.fromRGB(89, 224, 122)
			ch.Cnt.Text = done and "👑" or (f .. "/" .. t)
		end
		-- banner
		local a, b = eggColors(eggKey)
		bannerGrad.Color = ColorSequence.new(lighten(a, 0.2), darken(a, 0.25))
		bannerTitle.Text = string.upper((stage and (stage.Icon .. " ") or "⭐ ") .. egg.DisplayName)
		local f, t = countFound(eggKey, "Normal")
		pFill.Size = UDim2.fromScale(t > 0 and f / t or 0, 1)
		pText.Text = f .. " / " .. t .. " pets  •  " .. math.floor((t > 0 and f / t or 0) * 100) .. "%"
		local reward = Config.IndexRewards[eggKey] or {}
		local parts = {}
		if reward.Cash then
			table.insert(parts, "💵 $" .. F(reward.Cash))
		end
		if reward.Diamonds then
			table.insert(parts, "💎 " .. reward.Diamonds)
		end
		if reward.Speed then
			table.insert(parts, "👟 +" .. F(reward.Speed))
		end
		rewText.Text = table.concat(parts, "  ")
		local claimed = data.IndexClaims and data.IndexClaims[eggKey]
		local done = t > 0 and f == t
		claim.SetText(
			claimed and "Claimed ✓"
				or done and "🎁 CLAIM!"
				or ("🔒 " .. (t - f) .. " more pet" .. (t - f == 1 and "" or "s"))
		)
		claim.SetColor((done and not claimed) and GREEN or Color3.fromRGB(110, 115, 135))
		-- version tabs
		for _, v in ipairs(VARIANTS) do
			local tb = vTabs[v.Key]
			local vf, vt = countFound(eggKey, v.Key)
			local on = variant == v.Key
			tb.Cnt.Text = vf .. "/" .. vt
			tb.Btn.BackgroundColor3 = on and WHITE or v.Bg
			tb.Text.TextColor3 = on and Color3.fromRGB(42, 48, 82) or v.Color
			tb.Cnt.TextColor3 = on and Color3.fromRGB(42, 48, 82) or WHITE
			tb.CntBack.BackgroundTransparency = on and 0.85 or 0.45
			tb.Btn:FindFirstChildOfClass("UIStroke").Color = on and WHITE or INK
		end
		-- cards
		for _, c in ipairs(grid:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local n = #egg.Pets
		local cw = math.floor((472 - (n - 1) * 8) / math.max(n, 1)) -- Main is 472 wide
		cw = math.clamp(cw, 70, 120)
		if not sel then
			sel = egg.Pets[1]
		end
		for i, def in ipairs(egg.Pets) do
			local has = hasPet(def.Name, variant)
			local rc = Config.RarityColors[def.Rarity]
			local isSel = sel == def
			local card = new("TextButton", {
				Name = def.Name,
				Size = UDim2.fromOffset(cw, 228),
				BackgroundColor3 = WHITE,
				AutoButtonColor = false,
				Text = "",
				LayoutOrder = i,
				ClipsDescendants = true,
				Parent = grid,
			}, {
				corner(14),
				stroke(isSel and WHITE or INK, isSel and 4 or 3),
				grad(
					has and lighten(rc, 0.25) or Color3.fromRGB(58, 65, 112),
					has and darken(rc, 0.35) or Color3.fromRGB(34, 38, 74),
					90
				),
			})
			new("Frame", {
				Size = UDim2.fromOffset(cw - 6, cw - 6),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 34),
				BackgroundColor3 = WHITE,
				BackgroundTransparency = has and 0.7 or 0.94,
				Parent = card,
			}, { round() })
			new("Frame", {
				Size = UDim2.fromOffset(24, 320),
				Position = UDim2.new(1, -30, 0, -40),
				Rotation = -26,
				BackgroundColor3 = WHITE,
				BackgroundTransparency = 0.87,
				BorderSizePixel = 0,
				Parent = card,
			})
			local ch = new("Frame", {
				Size = UDim2.fromOffset(46, 18),
				Position = UDim2.fromOffset(5, 5),
				BackgroundColor3 = INK,
				BackgroundTransparency = 0.45,
				Parent = card,
			}, { corner(8) })
			label({
				Size = UDim2.new(1, -4, 1, -2),
				Position = UDim2.fromOffset(2, 1),
				Text = (def.Chance or 0) .. "%",
				Font = BODY,
				NoStroke = true,
				Parent = ch,
			})
			if not has then
				label({
					Size = UDim2.fromOffset(20, 20),
					AnchorPoint = Vector2.new(1, 0),
					Position = UDim2.new(1, -5, 0, 4),
					Text = "🔒",
					NoStroke = true,
					Parent = card,
				})
			end
			local _, ccam, cm = viewport(
				has and skinned(def, variant) or WIN.silhouette(def),
				card,
				{ Size = UDim2.fromOffset(cw + 10, cw + 10), Position = UDim2.fromOffset(-7, 26) }
			)
			do -- fill the card: front 3/4 view, close up
				local cf, ext = cm:GetBoundingBox()
				local r = math.max(ext.X, ext.Y, ext.Z)
				ccam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(-r * 0.75, r * 0.35, -r * 1.95), cf.Position)
			end
			label({
				Size = UDim2.new(1, -8, 0, 20),
				Position = UDim2.new(0, 4, 0, 136),
				Text = has and def.Name or "???",
				Parent = card,
			})
			local pips = new("Frame", {
				Size = UDim2.new(1, 0, 0, 10),
				Position = UDim2.fromOffset(0, 164),
				BackgroundTransparency = 1,
				Parent = card,
			}, {
				new("UIListLayout", {
					FillDirection = Enum.FillDirection.Horizontal,
					Padding = UDim.new(0, 4),
					HorizontalAlignment = Enum.HorizontalAlignment.Center,
				}),
			})
			for k, v in ipairs(VARIANTS) do
				new("Frame", {
					Size = UDim2.fromOffset(10, 10),
					BackgroundColor3 = PIP[k],
					BackgroundTransparency = hasPet(def.Name, v.Key) and 0 or 0.78,
					LayoutOrder = k,
					Parent = pips,
				}, { round(), stroke(INK, 1.5) })
			end
			local rib = new("Frame", {
				Size = UDim2.new(1, 0, 0, 30),
				Position = UDim2.new(0, 0, 1, -30),
				BackgroundColor3 = has and darken(rc, 0.3) or Color3.fromRGB(26, 30, 58),
				BorderSizePixel = 0,
				Parent = card,
			})
			label({
				Size = UDim2.new(1, -8, 1, -10),
				Position = UDim2.fromOffset(4, 5),
				Text = string.upper(def.Rarity),
				TextColor3 = has and WHITE or rc,
				Parent = rib,
			})
			card.Activated:Connect(function()
				sel = def
				SoundFX.Play("Click")
				refresh()
			end)
		end
		local vf, vt = countFound(eggKey, variant)
		tipL.Text = variant == "Normal"
				and "💡 Hatch eggs in your pen to discover pets. Fuse 3 of a pet to find its Golden, Void & Rainbow versions!"
			or (
				"💡 "
				.. vf
				.. "/"
				.. vt
				.. " "
				.. variant
				.. " pets found here. "
				.. variant
				.. " pets earn x"
				.. Config.MutMult(variant)
				.. " cash!"
			)
		showPet(sel)
		-- totals in the window title
		local all, got = 0, 0
		for _, k in ipairs(Config.EggOrder) do
			local ff, tt = countFound(k, "Normal")
			all += tt
			got += ff
		end
		local tl = WIN.titleLabel(w)
		if tl then
			tl.Text = "Pet Index  🏆 " .. got .. "/" .. all
		end
	end
	w.Refresh = refresh
	refreshers.Index = refresh
	table.insert(syncHooks, function()
		if w.Frame.Visible then
			refresh()
		end
	end)
end)();

-- =====================================================================
-- SHOP: Featured (weekly limited egg) / Speed / Money
-- =====================================================================
(function()
	local FeaturedFn = Remotes:WaitForChild("BuyFeatured", 20)
	local w = makeWindow("Store", "🛒", UIKit.GREEN, UDim2.fromOffset(960, 580))
	local tl = WIN.titleLabel(w)
	if tl then
		tl.Text = "Shop"
	end
	local pages = {}
	-- ONE long scrolling shop (Featured, then passes, then cash); the side tabs jump to a section
	local scroller = new("ScrollingFrame", {
		Name = "ShopScroll",
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 10,
		ScrollBarImageColor3 = Color3.fromRGB(120, 130, 190),
		ScrollingDirection = Enum.ScrollingDirection.Y,
		ElasticBehavior = Enum.ElasticBehavior.Always,
		Parent = w.Body,
	}, {
		new("UIListLayout", {
			Padding = UDim.new(0, 14),
			SortOrder = Enum.SortOrder.LayoutOrder,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
		}),
		pad(4, 4, 14, 16),
	})
	local nPages = 0
	local function makePage(name)
		nPages += 1
		local p = new("Frame", {
			Name = name,
			Size = UDim2.new(1, 0, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundTransparency = 1,
			LayoutOrder = nPages,
			Parent = scroller,
		}, {
			new("UIListLayout", {
				Padding = UDim.new(0, 10),
				SortOrder = Enum.SortOrder.LayoutOrder,
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
			}),
		})
		pages[name] = p
		return p
	end
	local function showPage(name)
		local p = pages[name]
		if not p then
			return
		end
		local y = p.AbsolutePosition.Y - scroller.AbsolutePosition.Y + scroller.CanvasPosition.Y
		local maxY = math.max(0, scroller.AbsoluteCanvasSize.Y - scroller.AbsoluteWindowSize.Y)
		TweenService:Create(
			scroller,
			TweenInfo.new(0.3, Enum.EasingStyle.Quad),
			{ CanvasPosition = Vector2.new(0, math.clamp(y, 0, maxY)) }
		):Play()
	end
	-- ---------- FEATURED (UI v4: the reference shop's banner, Survive & Hatch theme) ----------
	local fp = makePage("Featured")
	UIKit.sectionHeader(fp, "Featured", UIKit.GOLD, 1)
	local fe = Config.Featured
	local egg = Config.Eggs[fe.Egg]
	local card = new("CanvasGroup", {
		Name = "FeaturedCard",
		Size = UDim2.new(1, -12, 0, 360),
		BackgroundColor3 = Color3.fromRGB(70, 40, 140),
		LayoutOrder = 2,
		Parent = fp,
	}, {
		UIKit.corner(),
	})
	UIKit.fill(card, Color3.fromRGB(120, 80, 230), Color3.fromRGB(35, 25, 90))
	new("UIStroke", { Color = Color3.fromRGB(255, 200, 60), Thickness = 3, Parent = card })
	UIKit.studs(card, 0.88, 22)
	-- lightning streaks behind everything (the storm the guardian summons)
	for i, x in ipairs({ 0.18, 0.47, 0.81 }) do
		new("Frame", {
			Size = UDim2.fromOffset(10, 420),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(x, 0.5),
			Rotation = 18 + i * 7,
			BackgroundColor3 = Color3.fromRGB(150, 210, 255),
			BackgroundTransparency = 0.82,
			BorderSizePixel = 0,
			Parent = card,
		})
	end
	-- the guardian you steal it from, big on the left
	local assets = ReplicatedStorage:FindFirstChild("V17Assets")
	local gFolder = assets and assets:FindFirstChild("Guardians")
	local gTpl = gFolder and gFolder:FindFirstChild("Storm")
	if gTpl then
		local gm = gTpl:Clone()
		for _, d in ipairs(gm:GetDescendants()) do
			if d:IsA("BaseScript") then
				d:Destroy()
			end
		end
		viewport(gm, card, { Size = UDim2.fromOffset(230, 230), Position = UDim2.fromOffset(-10, 70), ZIndex = 1 })
	end
	local newTag = new("Frame", {
		Size = UDim2.fromOffset(118, 44),
		Position = UDim2.fromOffset(14, 14),
		BackgroundColor3 = UIKit.RED,
		Parent = card,
	}, { UIKit.corner(4), UIKit.border(UIKit.WHITE, 2) })
	UIKit.text({
		Size = UDim2.fromScale(0.86, 0.78),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Text = "New!",
		Parent = newTag,
	})
	UIKit.text({
		Size = UDim2.fromOffset(420, 50),
		Position = UDim2.fromOffset(146, 10),
		Text = string.upper(egg and egg.DisplayName or fe.Egg),
		TextColor3 = UIKit.GOLD,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = card,
	})
	UIKit.text({
		Size = UDim2.fromOffset(560, 26),
		Position = UDim2.fromOffset(148, 60),
		Text = "Limited Time! Steal it before the Storm Guardian's lightning catches you!",
		FontFace = UIKit.FONT_BOLD,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = card,
	})
	local cd = UIKit.text({
		Size = UDim2.fromOffset(250, 40),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -14, 0, 14),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Right,
		Parent = card,
	})
	-- pets and their odds; the best pet gets the big rainbow-framed tile
	local row = new("Frame", {
		Size = UDim2.new(1, -230, 0, 160),
		Position = UDim2.fromOffset(214, 84),
		BackgroundTransparency = 1,
		Parent = card,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 8),
			HorizontalAlignment = Enum.HorizontalAlignment.Right,
			VerticalAlignment = Enum.VerticalAlignment.Bottom,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	if egg then
		local tot = 0
		for _, p in ipairs(egg.Pets) do
			tot += p.Chance
		end
		for i, def in ipairs(egg.Pets) do
			local best = i == #egg.Pets
			local c = new("Frame", {
				Size = UDim2.fromOffset(best and 160 or 104, best and 186 or 124),
				BackgroundColor3 = Color3.fromRGB(28, 22, 50),
				BackgroundTransparency = 0.2,
				LayoutOrder = i,
				Parent = row,
			}, { UIKit.corner(4), UIKit.border(best and UIKit.WHITE or UIKit.INK, best and 3 or 2) })
			if best then
				new("UIGradient", {
					Color = ColorSequence.new({
						ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 90, 90)),
						ColorSequenceKeypoint.new(0.5, Color3.fromRGB(120, 255, 150)),
						ColorSequenceKeypoint.new(1, Color3.fromRGB(150, 110, 255)),
					}),
					Rotation = 45,
					Parent = c:FindFirstChildOfClass("UIStroke"),
				})
				UIKit.text({
					Size = UDim2.new(1, -6, 0, 24),
					Position = UDim2.fromOffset(3, 2),
					Text = string.upper(def.Rarity),
					TextColor3 = Color3.fromRGB(255, 225, 140),
					ZIndex = 3,
					Parent = c,
				})
			end
			viewport(
				WIN.pet(def),
				c,
				{ Size = UDim2.new(1, -6, 1, best and -26 or -6), Position = UDim2.fromOffset(3, best and 24 or 3) }
			)
			UIKit.text({
				Size = UDim2.fromOffset(70, 26),
				AnchorPoint = Vector2.new(1, 1),
				Position = UDim2.new(1, -4, 1, -2),
				Text = (math.floor(def.Chance / tot * 1000 + 0.5) / 10) .. "%",
				TextColor3 = best and UIKit.GOLD or UIKit.WHITE,
				TextXAlignment = Enum.TextXAlignment.Right,
				ZIndex = 3,
				Parent = c,
			})
		end
	end
	local function giftPicker(bi)
		local shade = new("TextButton", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.4,
			Text = "",
			AutoButtonColor = false,
			ZIndex = 40,
			Parent = w.Frame,
		}, { UIKit.corner() })
		local list = new("ScrollingFrame", {
			Size = UDim2.new(1, -60, 1, -110),
			Position = UDim2.fromOffset(30, 80),
			BackgroundColor3 = UIKit.INSET,
			BorderSizePixel = 0,
			ZIndex = 41,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 8,
			Parent = shade,
		}, { UIKit.corner(), pad(8), new("UIListLayout", { Padding = UDim.new(0, 8) }) })
		UIKit.text({
			Size = UDim2.new(1, -60, 0, 44),
			Position = UDim2.fromOffset(30, 24),
			Text = "Who gets the gift?",
			ZIndex = 41,
			Parent = shade,
		})
		shade.Activated:Connect(function()
			shade:Destroy()
		end)
		local any = false
		for _, other in ipairs(Players:GetPlayers()) do
			if other ~= player then
				any = true
				UIKit.button({
					Size = UDim2.new(1, -16, 0, 54),
					Color = UIKit.GIFT,
					Text = other.DisplayName,
					ZIndex = 42,
					Parent = list,
					OnClick = function()
						shade:Destroy()
						local ok, msg = FeaturedFn:InvokeServer(bi, other.UserId)
						if not ok and msg then
							toast(msg, "warn")
						end
					end,
				})
			end
		end
		if not any then
			UIKit.text({
				Size = UDim2.new(1, -16, 0, 50),
				Text = "Nobody else is here right now!",
				ZIndex = 42,
				Parent = list,
			})
		end
	end
	-- bundles: gift + price, biggest first (like the reference)
	local bRow = new("Frame", {
		Size = UDim2.new(1, -24, 0, 84),
		Position = UDim2.new(0, 12, 1, -92),
		BackgroundTransparency = 1,
		Parent = card,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 8),
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	for i = #fe.Bundles, 1, -1 do
		local b = fe.Bundles[i]
		local big = i == #fe.Bundles
		UIKit.giftButton({
			Size = UDim2.fromOffset(52, 52),
			LayoutOrder = (#fe.Bundles - i) * 2 + 1,
			Parent = bRow,
			OnClick = function()
				giftPicker(i)
			end,
		})
		local holder = new("Frame", {
			Size = UDim2.fromOffset(big and 178 or 148, 82),
			BackgroundTransparency = 1,
			LayoutOrder = (#fe.Bundles - i) * 2 + 2,
			Parent = bRow,
		})
		local buy = UIKit.robuxButton({
			Size = UDim2.new(1, 0, 0, 52),
			Color = big and Color3.fromRGB(230, 60, 90) or UIKit.GREEN,
			Price = b.Price,
			TextSize = 28,
			Parent = holder,
			OnClick = function()
				local ok, msg = FeaturedFn:InvokeServer(i)
				if not ok and msg then
					toast(msg, "info")
				end
			end,
		})
		if big then
			local old = buy.Face:FindFirstChildOfClass("UIGradient")
			if old then
				old:Destroy()
			end
			buy.Face.BackgroundColor3 = UIKit.WHITE
			new("UIGradient", {
				Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 80, 80)),
					ColorSequenceKeypoint.new(0.35, Color3.fromRGB(255, 200, 60)),
					ColorSequenceKeypoint.new(0.7, Color3.fromRGB(80, 220, 120)),
					ColorSequenceKeypoint.new(1, Color3.fromRGB(110, 120, 255)),
				}),
				Parent = buy.Face,
			})
		end
		UIKit.text({
			Size = UDim2.new(1, 0, 0, 24),
			Position = UDim2.fromOffset(0, 58),
			Text = b.Eggs .. (b.Eggs == 1 and " Egg" or " Eggs"),
			FontFace = UIKit.FONT_BOLD,
			Parent = holder,
		})
		if b.Was then
			local was = UIKit.text({
				Size = UDim2.new(0.7, 0, 0, 22),
				AnchorPoint = Vector2.new(0.5, 1),
				Position = UDim2.new(0.5, 0, 0, -2),
				Text = "R$ " .. b.Was,
				TextColor3 = Color3.fromRGB(255, 90, 90),
				Parent = holder,
			})
			new("Frame", {
				Size = UDim2.new(1, 0, 0, 3),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				BackgroundColor3 = Color3.fromRGB(255, 60, 60),
				BorderSizePixel = 0,
				Parent = was,
			})
		end
	end
	task.spawn(function()
		while true do
			local left = math.floor((fe.Ends or 0) - workspace:GetServerTimeNow())
			if left > 0 then
				local days = left // 86400
				cd.Text = (days > 0 and (days .. "d ") or "")
					.. string.format("%dh %02dm %02ds", (left % 86400) // 3600, (left % 3600) // 60, left % 60)
			else
				cd.Text = "Coming back soon!"
			end
			task.wait(1)
		end
	end)

	-- ---------- shared tile grid ----------
	local function grid(page, order, cols, height)
		return new("Frame", {
			Name = "TileGrid",
			Size = UDim2.new(1, -12, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundTransparency = 1,
			LayoutOrder = order,
			Parent = page,
		}, {
			new("UIGridLayout", {
				CellSize = UDim2.new(1 / cols, -12, 0, height),
				CellPadding = UDim2.fromOffset(12, 12),
				SortOrder = Enum.SortOrder.LayoutOrder,
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
			}),
		})
	end
	local function priceLater(btn, fn)
		task.spawn(function()
			local p = fn()
			if p then
				btn.SetPrice(p)
			end
		end)
	end
	local function noGift()
		toast("Gifting this is coming soon!", "info")
	end
	local function promptProduct(id)
		if (id or 0) == 0 then
			toast("Coming soon!", "info")
			return
		end
		MarketplaceService:PromptProductPurchase(player, id)
	end
	local function promptPass(key)
		local id = Config.GamePasses[key] or 0
		if id == 0 then
			toast("Coming soon!", "info")
			return
		end
		MarketplaceService:PromptGamePassPurchase(player, id)
	end
	-- a wide banner card (DOUBLE Your SPEED / UPGRADE TREADMILL!)
	local function banner(page, order, height)
		local b = new("CanvasGroup", {
			Size = UDim2.new(1, -12, 0, height),
			BackgroundColor3 = UIKit.TILE_BLUE,
			LayoutOrder = order,
			Parent = page,
		}, { UIKit.corner() })
		UIKit.fill(b, Color3.fromRGB(80, 215, 255), Color3.fromRGB(30, 140, 230))
		new("UIStroke", { Color = UIKit.INK, Thickness = UIKit.BORDER, Parent = b })
		UIKit.studs(b, 0.86, 22)
		return b
	end
	local function titleRow(parent, y, size, parts)
		local r = new("Frame", {
			Size = UDim2.new(1, 0, 0, size + 6),
			Position = UDim2.fromOffset(0, y),
			BackgroundTransparency = 1,
			Parent = parent,
		}, {
			new("UIListLayout", {
				FillDirection = Enum.FillDirection.Horizontal,
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
				Padding = UDim.new(0, 12),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		})
		local made = {}
		for i, p in ipairs(parts) do
			made[i] = UIKit.text({
				Size = UDim2.fromScale(0, 1),
				AutomaticSize = Enum.AutomaticSize.X,
				TextScaled = false,
				TextSize = size,
				Text = p[1],
				TextColor3 = p[2] or UIKit.WHITE,
				LayoutOrder = i,
				Parent = r,
			})
		end
		return made
	end

	-- ---------- SPEED ----------
	local sp = makePage("Speed")
	UIKit.sectionHeader(sp, "Speed", Color3.fromRGB(70, 210, 255), 0)
	-- DOUBLE Your SPEED (the 2x speed training pass)
	local dbl = banner(sp, 1, 200)
	titleRow(dbl, 10, 40, { { "DOUBLE", UIKit.AMOUNT_GREEN }, { "Your SPEED" } })
	UIKit.art("shoePile", { Size = UDim2.fromOffset(150, 150), Position = UDim2.new(0, 14, 1, -146), Parent = dbl })
	UIKit.text({
		Size = UDim2.fromOffset(120, 96),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(0.5, -30, 0.62, 0),
		Text = "x1",
		Parent = dbl,
	})
	UIKit.text({
		Size = UDim2.fromOffset(40, 44),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0.62, 0),
		Text = "▶",
		Parent = dbl,
	})
	UIKit.text({
		Size = UDim2.fromOffset(120, 96),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0.5, 30, 0.62, 0),
		Text = "x2",
		TextColor3 = UIKit.GOLD,
		Parent = dbl,
	})
	local dblBuy = UIKit.robuxButton({
		Size = UDim2.fromOffset(200, 64),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -24, 0.62, 0),
		Price = Config.Prices.Speed2x,
		TextSize = 32,
		Parent = dbl,
		OnClick = function()
			promptPass("Speed2x")
		end,
	})
	priceLater(dblBuy, function()
		return WIN.price(Config.GamePasses.Speed2x, true)
	end)
	-- UPGRADE TREADMILL! (cash): your treadmill now -> the next level
	local up = banner(sp, 2, 290)
	local upParts = titleRow(up, 10, 44, { { "UPGRADE" }, { "TREADMILL!" } })
	new("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 70, 200)),
			ColorSequenceKeypoint.new(0.3, Color3.fromRGB(70, 160, 255)),
			ColorSequenceKeypoint.new(0.6, Color3.fromRGB(90, 230, 90)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 120, 40)),
		}),
		Parent = upParts[1],
	})
	local nowHost = new("Frame", {
		Size = UDim2.fromOffset(240, 170),
		Position = UDim2.new(0.12, 0, 0, 64),
		BackgroundTransparency = 1,
		Parent = up,
	})
	local nextHost = new("Frame", {
		Size = UDim2.fromOffset(280, 190),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(0.9, 0, 0, 56),
		BackgroundTransparency = 1,
		Parent = up,
	})
	UIKit.text({
		Size = UDim2.fromOffset(70, 60),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0.5, 0),
		Text = "▶",
		TextColor3 = UIKit.RED,
		Parent = up,
	})
	local lvNow = UIKit.text({
		Size = UDim2.fromOffset(200, 28),
		Position = UDim2.new(0.12, 20, 1, -40),
		Text = "",
		Parent = up,
	})
	local lvNext = UIKit.text({
		Size = UDim2.fromOffset(200, 28),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(0.9, -40, 1, -40),
		Text = "",
		TextColor3 = UIKit.GOLD,
		Parent = up,
	})
	local upBuy = UIKit.button({
		Size = UDim2.fromOffset(170, 58),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -16),
		Color = UIKit.RED,
		Text = "",
		Parent = up,
		OnClick = function()
			local ev = Remotes:FindFirstChild("UpgradeTreadmill")
			if ev then
				ev:FireServer()
			end
		end,
	})
	local function treadModel(gold)
		local pen = workspace.Hub.Pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
		local src = pen and pen:FindFirstChild("Treadmill")
		if not src then
			return nil
		end
		local m = src:Clone()
		-- the viewport camera looks at the origin: centre the treadmill there, turned three-quarter
		local cf = m:GetBoundingBox()
		m:PivotTo(CFrame.Angles(0, math.rad(200), 0) * (cf:Inverse() * m:GetPivot()))
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("BaseScript") or d:IsA("ProximityPrompt") or d:IsA("BillboardGui") or d:IsA("SurfaceGui") then
				d:Destroy()
			elseif gold and d:IsA("BasePart") and d.Name ~= "Belt" and d.Name ~= "Screen" then
				-- the next level: a golden frame (MeshParts need TextureID cleared to show the colour)
				d.Color = Color3.fromRGB(255, 196, 40)
				d.Material = Enum.Material.Glass
				d.Reflectance = 0.15
				if d:IsA("MeshPart") then
					d.TextureID = ""
				end
				local sa = d:FindFirstChildOfClass("SurfaceAppearance")
				if sa then
					sa:Destroy()
				end
			end
		end
		return m
	end
	local shownLevel = nil
	local function refreshTread(d)
		local lv = (d and d.TreadLevel) or 1
		local nx = Config.TreadLevels[lv + 1]
		lvNow.Text = "Level " .. lv
		lvNext.Text = nx and ("Level " .. (lv + 1)) or "MAX"
		upBuy.Label.Text = nx and ("$" .. F(nx.Cost)) or "MAX"
		if shownLevel ~= lv then
			local a, b = treadModel(false), treadModel(true)
			if a then
				shownLevel = lv
				nowHost:ClearAllChildren()
				nextHost:ClearAllChildren()
				local _, camA = viewport(a, nowHost)
				camA.FieldOfView = 22
				if b and nx then
					local _, camB = viewport(b, nextHost)
					camB.FieldOfView = 19
				end
			end
		end
	end
	table.insert(syncHooks, function(d)
		refreshTread(d)
	end)
	task.defer(function()
		refreshTread(data)
	end)
	-- the pen is assigned after the UI is built: draw the treadmills again whenever the shop opens
	local prevRefresh = refreshers.Store
	refreshers.Store = function()
		if prevRefresh then
			prevRefresh()
		end
		shownLevel = nil
		refreshTread(data)
	end
	-- speed packs: 3 per row
	local sGrid = grid(sp, 3, 3, 250)
	for i, info in ipairs(Config.SpeedPackInfo) do
		local id = Config.Products[info.Key] or 0
		local _, price = UIKit.tile({
			Name = info.Key,
			Color = UIKit.TILE_BLUE,
			Art = info.Art,
			Amount = "+" .. F(info.Speed),
			AmountColor = i >= 4 and UIKit.GOLD or UIKit.AMOUNT_GREEN,
			Word = "SPEED",
			Price = info.Price,
			LayoutOrder = i,
			Parent = sGrid,
			OnBuy = function()
				promptProduct(id)
			end,
			OnGift = noGift,
		})
		priceLater(price, function()
			return WIN.price(id, false)
		end)
	end

	-- ---------- PASSES ----------
	local pp = makePage("Passes")
	UIKit.sectionHeader(pp, "Passes", Color3.fromRGB(200, 130, 255), 0)
	local PASS_ART = {
		VIP = "crown",
		ExtraPets = "paw",
		ExtraStorage = "house",
		AutoCollect = "magnet",
		LuckyEggs = "clover",
		Carry2 = "eggs",
		FastHatch = "hourglass",
		EggLuck = "goldenEgg",
	}
	local pGrid = grid(pp, 1, 3, 250)
	local nPass = 0
	for _, info in ipairs(Config.PassInfo) do
		if info.Key ~= "Speed2x" and PASS_ART[info.Key] then
			nPass += 1
			local _, price = UIKit.tile({
				Name = info.Key,
				Color = Color3.fromRGB(150, 80, 230),
				Art = PASS_ART[info.Key],
				Amount = info.Title,
				AmountColor = UIKit.WHITE,
				Price = Config.Prices[info.Key],
				TextSize = 22,
				LayoutOrder = nPass,
				Parent = pGrid,
				OnBuy = function()
					promptPass(info.Key)
				end,
				OnGift = noGift,
			})
			priceLater(price, function()
				return WIN.price(Config.GamePasses[info.Key], true)
			end)
		end
	end

	-- ---------- MONEY ----------
	local mp = makePage("Money")
	UIKit.sectionHeader(mp, "Money", Color3.fromRGB(110, 255, 90), 0)
	local mGrid = grid(mp, 1, 3, 250)
	local TIERS = { "billFan", "cash", "cashPile", "moneyBag", "cashChest", "vault" }
	for i, info in ipairs(Config.ProductInfo) do
		local id = Config.Products[info.Key] or 0
		local _, price = UIKit.tile({
			Name = info.Key,
			Color = UIKit.TILE_GREEN,
			Art = TIERS[math.min(i, #TIERS)],
			Amount = "$" .. F(info.Base),
			AmountColor = UIKit.WHITE,
			Price = Config.Prices[info.Key],
			LayoutOrder = i,
			Parent = mGrid,
			OnBuy = function()
				promptProduct(id)
			end,
			OnGift = noGift,
		})
		priceLater(price, function()
			return WIN.price(id, false)
		end)
	end

	-- ---------- CODES (inside the shop) ----------
	local cp = makePage("Codes")
	label({
		Size = UDim2.new(1, 0, 0, 40),
		Text = "CODES",
		TextColor3 = Color3.fromRGB(120, 200, 255),
		LayoutOrder = 0,
		Parent = cp,
	})
	local cc = new("Frame", {
		Size = UDim2.new(1, -20, 0, 190),
		BackgroundColor3 = Color3.fromRGB(150, 90, 255),
		LayoutOrder = 1,
		Parent = cp,
	}, { corner(14), stroke(INK, 3), grad(Color3.fromRGB(175, 120, 255), Color3.fromRGB(95, 55, 200), 90) })
	icon("ticket", { Size = UDim2.fromOffset(110, 110), Position = UDim2.fromOffset(18, 40), Parent = cc })
	label({
		Size = UDim2.new(1, -170, 0, 36),
		Position = UDim2.fromOffset(150, 12),
		Text = "Enter a code for free rewards!",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = cc,
	}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
	local sBox = new("TextBox", {
		Size = UDim2.new(1, -170, 0, 54),
		Position = UDim2.fromOffset(150, 56),
		BackgroundColor3 = Color3.fromRGB(32, 37, 66),
		Text = "",
		PlaceholderText = "Type code here...",
		Font = TITLE,
		TextScaled = true,
		TextColor3 = WHITE,
		PlaceholderColor3 = Color3.fromRGB(140, 145, 180),
		ClearTextOnFocus = false,
		Parent = cc,
	}, { corner(12), stroke(INK, 3), pad(8) })
	local sRes = label({
		Size = UDim2.new(1, -400, 0, 30),
		Position = UDim2.fromOffset(150, 132),
		Text = "",
		Font = BODY,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = cc,
	})
	button3D({
		Size = UDim2.fromOffset(210, 58),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -20, 0, 120),
		Color = GREEN,
		Text = "Redeem",
		Parent = cc,
		OnClick = function()
			local ok, msg = CodeFn:InvokeServer(sBox.Text)
			sRes.Text = msg or ""
			sRes.TextColor3 = ok and Color3.fromRGB(150, 255, 150) or Color3.fromRGB(255, 130, 120)
			if ok then
				SoundFX.Play("Coins")
			else
				SoundFX.Play("Error")
			end
		end,
	})
	-- ---------- DAILY (the daily-reward row moves into the shop) ----------
	local dp = makePage("Daily")
	label({
		Size = UDim2.new(1, 0, 0, 40),
		Text = "DAILY REWARDS",
		TextColor3 = Color3.fromRGB(255, 140, 200),
		LayoutOrder = 0,
		Parent = dp,
	})
	local dHost = new("Frame", {
		Size = UDim2.new(1, -20, 0, 300),
		BackgroundColor3 = Color3.fromRGB(255, 95, 185),
		LayoutOrder = 1,
		Parent = dp,
	}, { corner(14), stroke(INK, 3), grad(Color3.fromRGB(255, 130, 200), Color3.fromRGB(190, 50, 130), 90) })
	dailyW.Body.Parent = dHost
	dailyW.Body.Size = UDim2.new(1, -20, 1, -16)
	dailyW.Body.Position = UDim2.fromOffset(10, 12)
	-- open the shop straight at a section (Pets / Daily / Codes buttons elsewhere use this)
	function w.OpenAt(sec)
		if not w.Frame.Visible then
			toggleWindow("Store")
		end
		task.delay(0.05, function()
			showPage(sec)
		end)
	end
	-- HUD buttons (e.g. the speed "+") ask for a section through a gui attribute
	gui:GetAttributeChangedSignal("OpenStoreAt"):Connect(function()
		local sec = gui:GetAttribute("OpenStoreAt")
		if sec then
			gui:SetAttribute("OpenStoreAt", nil)
			w.OpenAt(sec)
		end
	end)
	local oldRefresh = refreshers.Store
	refreshers.Store = function()
		if oldRefresh then
			oldRefresh()
		end
		if refreshers["Daily Rewards"] then
			refreshers["Daily Rewards"]()
		end
	end
	w.AddTab("Featured", "priceTag", "Featured", 1, function()
		showPage("Featured")
	end)
	w.AddTab("Speed", "👟", "Speed", 2, function()
		showPage("Speed")
	end)
	w.AddTab("Passes", "💎", "Passes", 3, function()
		showPage("Passes")
	end)
	w.AddTab("Money", "💵", "Money", 4, function()
		showPage("Money")
	end)
	pages.Daily.LayoutOrder, pages.Codes.LayoutOrder = 10, 11
	-- the gold tab follows you while you scroll
	local lastTab = nil
	scroller:GetPropertyChangedSignal("CanvasPosition"):Connect(function()
		local best, bestY = "Featured", -1e9
		for n, p in pairs(pages) do
			local y = p.AbsolutePosition.Y - scroller.AbsolutePosition.Y
			if y <= 60 and y > bestY then
				best, bestY = n, y
			end
		end
		if best ~= lastTab then
			lastTab = best
			w.SelectTab(best)
		end
	end)
	w.SelectTab("Featured")
	showPage("Featured")
end)();

-- shops in the hub open their windows (SELL stall, Fuse Machine, Potion Shop, Trails)
(function()
	local OpenWindowEvent = Remotes:WaitForChild("OpenWindow", 20)
	if OpenWindowEvent then
		OpenWindowEvent.OnClientEvent:Connect(function(name)
			if windows[name] and not windows[name].Frame.Visible then
				toggleWindow(name)
			end
		end)
	end
end)();

-- =====================================================================
-- =====================================================================
-- Announcements (everyone) + ADMIN PANEL (owners only)
-- =====================================================================
(function()
	local AnnounceEvent = Remotes:WaitForChild("Announce", 20)
	-- big announcement banner: a dark card like the toasts, glowing icon on the left
	local ann = new("Frame", {
		Name = "Announcement",
		Size = UDim2.fromOffset(680, 96),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 215),
		BackgroundColor3 = Color3.fromRGB(33, 38, 70),
		Visible = false,
		Parent = gui,
		ZIndex = 20,
	}, { corner(18), stroke(INK, 4) })
	new("UIGradient", {
		Color = ColorSequence.new(Color3.fromRGB(255, 255, 255), Color3.fromRGB(200, 200, 215)),
		Rotation = 90,
		Parent = ann,
	})
	-- coloured strip along the top edge (accent follows the message)
	local annStrip = new("Frame", {
		Size = UDim2.new(1, -28, 0, 5),
		Position = UDim2.fromOffset(14, 0),
		BackgroundColor3 = GOLD,
		BorderSizePixel = 0,
		ZIndex = 21,
		Parent = ann,
	}, { corner(3) })
	local annGlow = new("Frame", {
		Size = UDim2.fromOffset(74, 74),
		Position = UDim2.fromOffset(11, 11),
		BackgroundColor3 = GOLD,
		BackgroundTransparency = 0.5,
		ZIndex = 21,
		Parent = ann,
	}, { corner(16) })
	local annIcon = icon(
		"star",
		{ Size = UDim2.fromOffset(62, 62), Position = UDim2.fromOffset(17, 17), ZIndex = 22, Parent = ann }
	)
	local annFrom = label({
		Size = UDim2.new(1, -120, 0, 22),
		Position = UDim2.fromOffset(100, 10),
		Text = "",
		Font = BODY,
		TextColor3 = GOLD,
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 21,
		Parent = ann,
	}, { new("UIStroke", { Color = INK, Thickness = 2 }) })
	local annText = label({
		Size = UDim2.new(1, -120, 0, 52),
		Position = UDim2.fromOffset(100, 34),
		Text = "",
		TextWrapped = true,
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 21,
		Parent = ann,
	}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
	-- which icon + colour fits the message
	local function annStyle(text)
		local t = string.lower(text)
		if t:find("night") then
			return "moon", Color3.fromRGB(150, 140, 255)
		end
		if t:find("morning") or t:find("sunrise") or t:find("day") then
			return "sun", Color3.fromRGB(255, 200, 60)
		end
		if t:find("egg") then
			return "egg", Color3.fromRGB(120, 230, 140)
		end
		if t:find("cash") or t:find("%$") then
			return "cash", Color3.fromRGB(120, 230, 140)
		end
		return "star", GOLD
	end
	local annScale = new("UIScale", { Parent = ann })
	local annToken = 0
	if AnnounceEvent then
		AnnounceEvent.OnClientEvent:Connect(function(text, from)
			if player:GetAttribute("Match") and string.find(string.upper(tostring(text)), "SECRET EGG") then
				return
			end
			annToken += 1
			local my = annToken
			annFrom.Text = string.upper("Announcement  ·  " .. tostring(from))
			annText.Text = tostring(text)
			local ic, col = annStyle(tostring(text))
			local idx = ICON[ic] or ICON.star
			annIcon.ImageRectOffset = Vector2.new((idx % 8) * 128, math.floor(idx / 8) * 128)
			annGlow.BackgroundColor3, annStrip.BackgroundColor3, annFrom.TextColor3 = col, col, col
			ann.Visible = true
			annScale.Scale = 0.6
			TweenService:Create(annScale, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			SoundFX.Play("Coins")
			task.delay(7, function()
				if my == annToken then
					ann.Visible = false
				end
			end)
		end)
	end

	player:GetAttributeChangedSignal("Match"):Connect(function()
		if player:GetAttribute("Match") and string.find(string.upper(annText.Text), "SECRET EGG") then
			ann.Visible = false
		end
	end)

	local AdminFn = Remotes:WaitForChild("AdminCmd", 20)
	if not AdminFn then
		return
	end
	local w = makeWindow("Admin", "🛠️", RED, UDim2.fromOffset(700, 500))
	local list = new("ScrollingFrame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollingDirection = Enum.ScrollingDirection.Y,
		ScrollBarThickness = 8,
		Parent = w.Body,
	}, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		pad(4, 4, 16, 12),
	})
	local CELL = UDim2.new(0.25, -8, 0, 44)
	local order = 0
	local function nextOrder()
		order += 1
		return order
	end
	local function run(cmd, ...)
		local ok, msg = AdminFn:InvokeServer(cmd, ...)
		toast(tostring(msg or (ok and "Done" or "Failed")), ok and "good" or "warn")
		return ok
	end
	local function section(text)
		-- header in its own row (fixed height) so it never sits on top of the buttons
		local h = new(
			"Frame",
			{ Size = UDim2.new(1, -10, 0, 34), BackgroundTransparency = 1, LayoutOrder = nextOrder(), Parent = list }
		)
		label({
			Size = UDim2.new(1, 0, 0, 24),
			Position = UDim2.fromOffset(2, 8),
			Text = text,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = GOLD,
			Parent = h,
		}, { new("UITextSizeConstraint", { MaxTextSize = 20 }) })
	end
	local function row()
		return new("Frame", {
			Size = UDim2.new(1, -10, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundTransparency = 1,
			LayoutOrder = nextOrder(),
			Parent = list,
		}, {
			new(
				"UIGridLayout",
				{ CellSize = CELL, CellPadding = UDim2.fromOffset(8, 8), SortOrder = Enum.SortOrder.LayoutOrder }
			),
		})
	end
	local function btn(parent, text, color, fn)
		local b = button3D({ Size = CELL, Color = color, Text = text, Font = BODY, Parent = parent, OnClick = fn })
		new("UITextSizeConstraint", { MaxTextSize = 18, Parent = b.Label })
		return b
	end
	local function box(parent, placeholder, default)
		return new("TextBox", {
			Size = CELL,
			BackgroundColor3 = Color3.fromRGB(22, 24, 36),
			Text = default or "",
			PlaceholderText = placeholder,
			ClearTextOnFocus = false,
			Font = BODY,
			TextSize = 16,
			TextColor3 = WHITE,
			PlaceholderColor3 = Color3.fromRGB(140, 145, 165),
			Parent = parent,
		}, { corner(10), stroke(Color3.fromRGB(90, 95, 120), 2) })
	end

	section("👤 Who?  Type a name (or me / all), or tap a player below")
	local r0 = row()
	local target = box(r0, "name / me / all", "me")
	local function who()
		return target.Text ~= "" and target.Text or "me"
	end
	btn(r0, "All Players", ORANGE, function()
		target.Text = "all"
	end)
	btn(r0, "🔄 Players", BLUE, function()
		local holder = list:FindFirstChild("PlayerPicks")
		if holder then
			for _, c in ipairs(holder:GetChildren()) do
				if c:IsA("GuiObject") then
					c:Destroy()
				end
			end
			for _, plr in ipairs(game:GetService("Players"):GetPlayers()) do
				btn(holder, plr.DisplayName, PURPLE, function()
					target.Text = plr.Name
					toast("Target: " .. plr.DisplayName, "info")
				end)
			end
		end
	end)
	local picks = row()
	picks.Name = "PlayerPicks"
	for _, plr in ipairs(game:GetService("Players"):GetPlayers()) do
		btn(picks, plr.DisplayName, PURPLE, function()
			target.Text = plr.Name
			toast("Target: " .. plr.DisplayName, "info")
		end)
	end

	section("💵 Cash, eggs, pen, streak")
	local r1 = row()
	local amount = box(r1, "amount", "100000")
	btn(r1, "Give Cash", GREEN, function()
		run("GiveCash", who(), amount.Text)
	end)
	btn(r1, "Set Cash", ORANGE, function()
		run("SetCash", who(), amount.Text)
	end)
	btn(r1, "Give 💎", Color3.fromRGB(70, 170, 255), function()
		run("GiveDiamonds", who(), amount.Text)
	end)
	local resetArm = 0
	btn(r1, "♻️ Reset Progress", RED, function()
		if os.clock() - resetArm > 3 then
			resetArm = os.clock()
			toast("Press Reset Progress again within 3 seconds to confirm!", "warn")
			return
		end
		resetArm = 0
		run("ResetData", who())
	end)
	local penBox = box(r1, "pen level 1-" .. #Config.PenLevels, "7")
	btn(r1, "Set Pen Lv", BLUE, function()
		run("SetPen", who(), penBox.Text)
	end)
	local r2 = row()
	for _, key in ipairs(Config.EggOrder) do
		btn(r2, "🥚 " .. Config.Eggs[key].DisplayName, PURPLE, function()
			run("GiveEgg", who(), key, 1)
		end)
	end
	local r2b = row()
	local streakBox = box(r2b, "streak", "10")
	btn(r2b, "Set Streak", ORANGE, function()
		run("SetStreak", who(), streakBox.Text)
	end)

	section("🐾 Give any pet (pick a mutation + KG, then tap a pet)")
	local rpm = row()
	local petMut = ""
	local mutBtns = {}
	-- tap mutations to stack them (Normal clears)
	local picked = {}
	local function pickMut(m)
		if m == "" then
			picked = {}
		else
			picked[m] = not picked[m] or nil
		end
		local list = {}
		for _, k in ipairs(Config.MutationOrder) do
			if picked[k] then
				table.insert(list, k)
			end
		end
		petMut = Config.MutKey(list)
		for k, b in pairs(mutBtns) do
			b.SetColor(((k == "" and petMut == "") or picked[k]) and GOLD or Color3.fromRGB(70, 78, 122))
		end
	end
	for _, m in ipairs({ "", "Golden", "Rainbow", "Void" }) do
		mutBtns[m] = btn(rpm, m == "" and "Normal" or m, Color3.fromRGB(70, 78, 122), function()
			pickMut(m)
		end)
	end
	local kgBox = box(rpm, "kg (blank = random)", "")
	btn(rpm, "MAX 1.2M kg", RED, function()
		kgBox.Text = "1215000"
	end)
	pickMut("")
	local rpp = row()
	local seenPet = {}
	for _, eggKey in ipairs(Config.EggOrder) do
		for _, pd in ipairs(Config.Eggs[eggKey].Pets) do
			if not seenPet[pd.Name] then
				seenPet[pd.Name] = true
				local rc = ({
					Common = Color3.fromRGB(120, 130, 150),
					Uncommon = GREEN,
					Rare = BLUE,
					Epic = PURPLE,
					Legendary = Color3.fromRGB(255, 170, 30),
					Mythic = RED,
					Secret = Color3.fromRGB(30, 30, 40),
				})[pd.Rarity] or BLUE
				btn(rpp, pd.Name, rc, function()
					run("GivePet", who(), pd.Name, petMut, kgBox.Text)
				end)
			end
		end
	end

	section("🎁 Give game passes (tap again to take away)")
	local rp = row()
	for key in pairs(Config.GamePasses) do
		btn(rp, "🎟 " .. key, GOLD, function()
			run("GivePass", who(), key)
		end)
	end
	section("🧪 Give potions, XP & events")
	local rq = row()
	for _, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		btn(rq, pt.Icon .. " " .. key, pt.Color, function()
			run("GivePotion", who(), key)
		end)
	end
	local xpBox = box(rq, "xp", "5000")
	btn(rq, "Give XP", PURPLE, function()
		run("GiveXP", who(), xpBox.Text)
	end)
	btn(rq, "🥚 Secret Egg", Color3.fromRGB(30, 180, 120), function()
		run("SecretEgg")
	end)
	btn(rq, "🌙 Force Night", Color3.fromRGB(70, 80, 160), function()
		run("ForceNight")
	end)
	btn(rq, "🎓 Replay Tutorial", Color3.fromRGB(255, 170, 40), function()
		run("Tutorial", who(), 1)
	end)
	btn(rq, "✔ Skip Tutorial", Color3.fromRGB(110, 115, 140), function()
		run("Tutorial", who(), 99)
	end)
	section("📢 Announce & events")
	local r7 = row()
	local msg = new("TextBox", {
		Size = UDim2.new(0.75, -8, 0, 44),
		BackgroundColor3 = Color3.fromRGB(22, 24, 36),
		Text = "",
		PlaceholderText = "message to everyone...",
		ClearTextOnFocus = false,
		Font = BODY,
		TextSize = 16,
		TextColor3 = WHITE,
		PlaceholderColor3 = Color3.fromRGB(140, 145, 165),
		Parent = r7,
	}, { corner(10), stroke(Color3.fromRGB(90, 95, 120), 2) })
	r7:FindFirstChildOfClass("UIGridLayout"):Destroy()
	new("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, 8), Parent = r7 })
	btn(r7, "Send", ORANGE, function()
		if run("Announce", msg.Text) then
			msg.Text = ""
		end
	end).Base.Size = CELL
	local r8 = row()
	btn(r8, "2x Cash 10m", GREEN, function()
		run("CashEvent", 2, 10)
	end)
	btn(r8, "3x Cash 10m", GOLD, function()
		run("CashEvent", 3, 10)
	end)
	btn(r8, "Stop Event", RED, function()
		run("CashEvent", 1, 0)
	end)

	section("🛡️ Players")
	local r9 = row()
	btn(r9, "God Mode", BLUE, function()
		run("God", who())
	end)
	btn(r9, "Heal", GREEN, function()
		run("Heal", who())
	end)
	btn(r9, "Go To", PURPLE, function()
		run("Goto", who())
	end)
	btn(r9, "Bring", PURPLE, function()
		run("Bring", who())
	end)
	btn(r9, "To Pen", ORANGE, function()
		run("ToPen", who())
	end)
	btn(r9, "Kick", RED, function()
		run("Kick", who(), "Kicked by an admin")
	end)
	local speedBox = box(r9, "speed", "50")
	btn(r9, "Set Speed", BLUE, function()
		run("Speed", who(), speedBox.Text)
	end)

	-- the 🛠️ button only shows up for admins
	local adminBtn = menuButton("🛠️", "Admin", Color3.fromRGB(240, 100, 80), "Admin", 6)
	local function upd()
		local on = player:GetAttribute("IsAdmin") == true
		adminBtn.Base.Visible = on
		if not on and w.Frame.Visible then
			toggleWindow("Admin")
		end
	end
	player:GetAttributeChangedSignal("IsAdmin"):Connect(upd)
	upd()
end)();

-- =====================================================================
-- 🏠 over YOUR pen (only you see it), bobbing gently
-- =====================================================================
(function()
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local bb = new("BillboardGui", {
		Name = "MyPenHouse",
		Size = UDim2.fromOffset(70, 70),
		AlwaysOnTop = true,
		LightInfluence = 0,
		MaxDistance = 1000,
		Enabled = false,
	})
	local house = label({ Size = UDim2.fromScale(1, 1), Text = "🏠", NoStroke = true, Parent = bb })
	local holder = new("Part", {
		Name = "MyPenHousePoint",
		Size = Vector3.new(1, 1, 1),
		Transparency = 1,
		Anchored = true,
		CanCollide = false,
		CanQuery = false,
		CanTouch = false,
	})
	bb.Adornee = holder
	bb.Parent = gui
	local function place()
		local pen = pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
		local c = pen and pen:GetAttribute("Center")
		if typeof(c) == "Vector3" then
			holder.Position = c + Vector3.new(0, 42, 0) -- above even the biggest pets
			holder.Parent = workspace
			bb.Enabled = true
		else
			bb.Enabled = false
		end
	end
	player:GetAttributeChangedSignal("Pen"):Connect(place)
	for _, pen in ipairs(pens:GetChildren()) do
		pen:GetAttributeChangedSignal("Center"):Connect(place)
	end
	place()
	RunService.Heartbeat:Connect(function()
		house.Position = UDim2.fromOffset(0, math.sin(os.clock() * 2.2) * 5)
	end)
end)()

-- =====================================================================
-- Stages: "⚡ X recommended" signs turn red when you're slower, and a
-- banner shows the stage name when you walk into it
-- =====================================================================
task.spawn(function()
	local stagesF = workspace:WaitForChild("Stages", 30)
	if not stagesF then
		return
	end
	local signs = {}
	for _, sf in ipairs(stagesF:GetChildren()) do
		local s = sf:FindFirstChild("SpeedSign")
		local board = s and s:FindFirstChild("Board")
		local text = board and board:FindFirstChild("Text", true)
		if board and text then
			table.insert(signs, { Need = s:GetAttribute("Speed") or 0, Board = board, Text = text, Slow = nil })
		end
	end
	-- little "Entering Meadow" pop-up card
	local card = new("Frame", {
		Name = "EnteringCard",
		Size = UDim2.fromOffset(900, 150),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		Visible = false,
		Parent = gui,
	})
	local stageBanner = label(
		{ Size = UDim2.new(1, 0, 0, 96), Text = "", Parent = card },
		{ new("UIStroke", { Color = INK, Thickness = 6 }) }
	)
	local stageSub = label(
		{ Size = UDim2.new(1, 0, 0, 36), Position = UDim2.fromOffset(0, 100), Text = "", Font = BODY, Parent = card },
		{ new("UIStroke", { Color = INK, Thickness = 3 }) }
	)
	new("UITextSizeConstraint", { MaxTextSize = 62, Parent = stageBanner })
	new("UITextSizeConstraint", { MaxTextSize = 24, Parent = stageSub })
	card.Position = UDim2.fromScale(0.5, 0.42)
	local current = nil
	local token = 0
	-- only announce NEW ground: the deepest stage reached on this trip. Walking back through a stage
	-- you already passed (or wobbling on a border) stays quiet. The trip resets after ~3 s in the safe zone.
	local furthest = 0
	local safeSince = os.clock()
	local lastSafeCard = -99
	while true do
		local speed = player:GetAttribute("Speed") or 0
		for _, s in ipairs(signs) do
			local slow = speed < s.Need
			if slow ~= s.Slow then
				s.Slow = slow
				s.Board.Color = slow and Color3.fromRGB(200, 55, 45) or Color3.fromRGB(200, 120, 55)
				s.Text.TextColor3 = slow and Color3.fromRGB(255, 225, 225) or Color3.fromRGB(255, 245, 210)
			end
		end
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local stage = root and Config.StageAt(root.Position.Z)
		-- the hub only counts as "safe" when you are really behind the safe-zone line (not when the
		-- character is missing or the stage lookup comes back empty during the guardian grab / summon)
		local inHub = root ~= nil and root.Position.Z > Config.SafeZoneZ
		if not root or (stage == nil and not inHub) then
			stage = current -- unknown position: keep the last answer, change nothing
		end
		-- while you carry an egg, are chased or the guardian has you, never announce stages
		local busy = (player:GetAttribute("CarryCount") or 0) > 0
			or player:GetAttribute("Chased") == true
			or (player:GetAttribute("SpottedCam") and true or false)
		if stage == nil and furthest > 0 and os.clock() - safeSince > 3 then
			furthest = 0
		end
		if stage ~= current then
			current = stage
			local show
			if stage then
				local idx = stage.Index or 0
				show = idx > furthest and not busy
				furthest = math.max(furthest, idx)
			else
				safeSince = os.clock()
				-- "Safe Zone" only when coming back from a stage, and not again a few seconds later
				show = furthest > 0 and os.clock() - lastSafeCard > 6
				if show then
					lastSafeCard = os.clock()
				end
			end
			if show then
				token += 1
				local my = token
				if stage then
					stageBanner.Text = "Entering " .. stage.Icon .. " " .. stage.Name
					local slow = speed < stage.Speed
					stageSub.Text = slow and ("⚡ " .. F(stage.Speed) .. " speed recommended - be careful!")
						or "Grab an egg and run back!"
					stageSub.TextColor3 = slow and Color3.fromRGB(255, 120, 110) or Color3.fromRGB(150, 255, 150)
				else
					stageBanner.Text = "Entering 🛡️ Safe Zone"
					stageSub.Text = "Disasters can't get you here"
					stageSub.TextColor3 = Color3.fromRGB(180, 220, 255)
				end
				card.Visible = os.clock() - (player:GetAttribute("CaughtAt") or -99) > 4
				local sc = card:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = card })
				sc.Scale = 0.6
				TweenService:Create(sc, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				task.delay(2.6, function()
					if my == token then
						card.Visible = false
					end
				end)
			end
		end
		task.wait(0.3)
	end
end)

-- =====================================================================
-- EGG HOTBAR (bottom centre): every egg you brought back, with xN.
-- Tap one to pick it for placing in your pen.
-- =====================================================================
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))
local selectedEgg = nil -- inventory key ("Meadow" or "Meadow|Giant") picked in the hotbar
-- the picked egg is held in your hands (the server welds it: HoldEgg)
task.spawn(function()
	local HoldEvent = Remotes:WaitForChild("HoldEgg", 30)
	local sent = false
	while HoldEvent do
		task.wait(0.2)
		if selectedEgg ~= sent then
			sent = selectedEgg
			HoldEvent:FireServer(selectedEgg)
		end
	end
end)
local hotbarChanged = Instance.new("BindableEvent")
-- an egg model centred on the origin, for ViewportFrames
local function eggPreview(eggKey)
	local m = EggVisual.Build(eggKey, "Small")
	local cf = m:GetBoundingBox()
	m:PivotTo(m:GetPivot() - cf.Position)
	return m
end
local function splitEggKey(key)
	local egg, size = string.match(key, "^(.-)|(%a+)$")
	return egg or key, size or "Small"
end
(function()
	local bar = new("Frame", {
		Name = "Hotbar",
		Size = UDim2.fromOffset(600, 84),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -12),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			Padding = UDim.new(0, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local slots = {}
	local shown = {} -- inventory keys in hotbar order (slot 1, 2, 3...)
	local function pick(k)
		selectedEgg = (selectedEgg ~= k) and k or nil
		hotbarChanged:Fire(selectedEgg)
		for kk, ss in pairs(slots) do
			ss.Btn.SetColor(kk == selectedEgg and Color3.fromRGB(255, 190, 40) or Color3.fromRGB(60, 64, 90))
		end
	end
	-- number keys 1-9 pick that slot (press it again to put the egg away)
	local NUM = {
		Enum.KeyCode.One,
		Enum.KeyCode.Two,
		Enum.KeyCode.Three,
		Enum.KeyCode.Four,
		Enum.KeyCode.Five,
		Enum.KeyCode.Six,
		Enum.KeyCode.Seven,
		Enum.KeyCode.Eight,
		Enum.KeyCode.Nine,
	}
	UserInputService.InputBegan:Connect(function(input, processed)
		if processed or UserInputService:GetFocusedTextBox() then
			return
		end
		local n = table.find(NUM, input.KeyCode)
			or table.find({
				Enum.KeyCode.KeypadOne,
				Enum.KeyCode.KeypadTwo,
				Enum.KeyCode.KeypadThree,
				Enum.KeyCode.KeypadFour,
				Enum.KeyCode.KeypadFive,
				Enum.KeyCode.KeypadSix,
				Enum.KeyCode.KeypadSeven,
				Enum.KeyCode.KeypadEight,
				Enum.KeyCode.KeypadNine,
			}, input.KeyCode)
		if n and shown[n] then
			pick(shown[n])
			SoundFX.Play("Click")
		end
	end)
	local function order(key)
		local egg, size = splitEggKey(key)
		local ei = table.find(Config.EggOrder, egg) or 50
		local si = table.find(Config.EggSizeOrder, size) or 1
		return ei * 10 + si
	end
	local function render(d)
		local inv = d and d.EggInv or {}
		local keys = {}
		for k, n in pairs(inv) do
			if n > 0 then
				table.insert(keys, k)
			end
		end
		table.sort(keys, function(a, b)
			return order(a) < order(b)
		end)
		shown = keys
		if selectedEgg and not table.find(keys, selectedEgg) then
			selectedEgg = nil
		end
		for k, s in pairs(slots) do
			if not inv[k] or inv[k] <= 0 then
				s.Base:Destroy()
				slots[k] = nil
			end
		end
		for i, k in ipairs(keys) do
			local s = slots[k]
			if not s then
				local egg, size = splitEggKey(k)
				local b = button3D({
					Size = UDim2.fromOffset(76, 76),
					Color = Color3.fromRGB(60, 64, 90),
					Text = "",
					Parent = bar,
					Radius = 12,
					OnClick = function()
						pick(k)
					end,
				})
				local vp = viewport(
					eggPreview(egg),
					b.Face,
					{ Size = UDim2.new(1, -6, 1, -6), Position = UDim2.fromOffset(3, 1) }
				)
				local count = label({
					Size = UDim2.fromOffset(40, 22),
					AnchorPoint = Vector2.new(1, 1),
					Position = UDim2.new(1, -2, 1, -1),
					Text = "x1",
					TextXAlignment = Enum.TextXAlignment.Right,
					ZIndex = 3,
					Parent = b.Face,
				})
				if size ~= "Small" then
					local sz = Config.EggSizes[size]
					label({
						Size = UDim2.fromOffset(56, 16),
						Position = UDim2.fromOffset(2, 2),
						Text = string.upper(sz.Name),
						TextXAlignment = Enum.TextXAlignment.Left,
						ZIndex = 3,
						TextColor3 = size == "Giant" and Color3.fromRGB(255, 130, 70) or Color3.fromRGB(120, 220, 255),
						Parent = b.Face,
					})
				end
				-- slot number badge (top-right) for the 1-9 keys
				local badge = new("Frame", {
					Size = UDim2.fromOffset(22, 22),
					AnchorPoint = Vector2.new(1, 0),
					Position = UDim2.new(1, 4, 0, -6),
					BackgroundColor3 = INK,
					ZIndex = 4,
					Parent = b.Base,
				}, { round(), stroke(WHITE, 1.5) })
				local num = label({
					Size = UDim2.fromScale(0.8, 0.8),
					Position = UDim2.fromScale(0.1, 0.1),
					Text = "",
					NoStroke = true,
					ZIndex = 5,
					Parent = badge,
				})
				s = { Base = b.Base, Btn = b, Count = count, Num = num, Badge = badge }
				slots[k] = s
			end
			s.Base.LayoutOrder = i
			s.Num.Text = tostring(i)
			s.Badge.Visible = i <= 9 and not UserInputService.TouchEnabled -- phones tap instead
			s.Count.Text = "x" .. inv[k]
			s.Btn.SetColor(k == selectedEgg and Color3.fromRGB(255, 190, 40) or Color3.fromRGB(60, 64, 90))
		end
		bar.Visible = #keys > 0
	end
	table.insert(syncHooks, function(d, old)
		render(d)
	end)
end)();

-- =====================================================================
-- CHASE: "RUN!!" banner, red edge vignette, Drop button; CAUGHT! and
-- "egg secured" messages
-- =====================================================================
(function()
	local CarryEvent = Remotes:WaitForChild("CarryEvent", 20)
	local DropEvent = Remotes:WaitForChild("DropEgg", 20)
	if not CarryEvent then
		return
	end
	-- red vignette: four soft gradient bars around the screen edges
	local vig = new("Frame", {
		Name = "Vignette",
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Visible = false,
		Parent = overlayGui,
	})
	local edges = {}
	for _, e in ipairs({
		{ UDim2.new(1, 0, 0.22, 0), UDim2.new(), 90 },
		{ UDim2.new(1, 0, 0.22, 0), UDim2.new(0, 0, 0.78, 0), -90 },
		{ UDim2.new(0.16, 0, 1, 0), UDim2.new(), 0 },
		{ UDim2.new(0.16, 0, 1, 0), UDim2.new(0.84, 0, 0, 0), 180 },
	}) do
		local f = new("Frame", {
			Size = e[1],
			Position = e[2],
			BackgroundColor3 = Color3.fromRGB(220, 0, 0),
			BorderSizePixel = 0,
			Parent = vig,
		}, { new("UIGradient", { Rotation = e[3], Transparency = NumberSequence.new(0.15, 1) }) })
		table.insert(edges, f)
	end
	local run = label({
		Name = "Run",
		Size = UDim2.fromOffset(420, 90),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 70),
		Text = "RUN!!",
		TextColor3 = Color3.fromRGB(200, 20, 20),
		Visible = false,
		Parent = gui,
	}, { new("UIStroke", { Thickness = 6, Color = Color3.fromRGB(40, 0, 0) }) })
	local runSub = label({
		Size = UDim2.fromOffset(520, 28),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 158),
		Text = "Get back to the SAFE ZONE!",
		Font = BODY,
		Visible = false,
		Parent = gui,
	})
	local runScale = new("UIScale", { Parent = run })
	local drop = button3D({
		Name = "DropButton",
		Size = UDim2.fromOffset(170, 70),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -104),
		Color = Color3.fromRGB(220, 50, 50),
		Text = "🗑️ Drop",
		Parent = gui,
		Radius = 14,
		OnClick = function()
			if DropEvent then
				DropEvent:FireServer()
			end
		end,
	})
	drop.Base.Visible = false
	local big = label({
		Size = UDim2.fromOffset(700, 120),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.36),
		Text = "",
		Visible = false,
		ZIndex = 10,
		Parent = overlayGui,
	}, { new("UIStroke", { Thickness = 7 }) })
	local bigSub = label({
		Size = UDim2.fromOffset(700, 34),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0.36, 66),
		Text = "",
		Font = BODY,
		Visible = false,
		ZIndex = 10,
		Parent = overlayGui,
	})
	local bigScale = new("UIScale", { Parent = big })
	local bigToken = 0
	local function showBig(text, color, sub, time)
		bigToken += 1
		local my = bigToken
		big.Text, big.TextColor3, big.Visible = text, color, true
		bigSub.Text, bigSub.Visible = sub or "", sub ~= nil
		bigScale.Scale = 0.4
		TweenService:Create(bigScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		task.delay(time or 2.2, function()
			if my == bigToken then
				big.Visible, bigSub.Visible = false, false
			end
		end)
	end
	local chasing = false
	local function setChase(on)
		chasing = on
		-- during the tutorial the step band sits at the top, so RUN!! drops below it (and shrinks a bit)
		local tut = data and (data.Tutorial or 99) < 99
		run.Size = tut and UDim2.fromOffset(320, 68) or UDim2.fromOffset(420, 90)
		run.Position = UDim2.new(0.5, 0, 0, tut and 136 or 70)
		runSub.Position = UDim2.new(0.5, 0, 0, tut and 204 or 158)
		vig.Visible, run.Visible, runSub.Visible, drop.Base.Visible = on, on, on, on
	end
	local function refreshChase()
		setChase(player:GetAttribute("Chased") == true and not player:GetAttribute("SpottedCam"))
	end
	player:GetAttributeChangedSignal("Chased"):Connect(function()
		if player:GetAttribute("Chased") then
			-- give the "spotted" camera zoom a moment to start before the RUN!! banner
			task.delay(0.15, refreshChase)
		else
			refreshChase()
		end
	end)
	player:GetAttributeChangedSignal("SpottedCam"):Connect(refreshChase)
	setChase(player:GetAttribute("Chased") == true)
	RunService.RenderStepped:Connect(function()
		if not chasing then
			return
		end
		local p = (math.sin(os.clock() * 7) + 1) / 2
		runScale.Scale = 1 + p * 0.12
		for _, f in ipairs(edges) do
			f.BackgroundTransparency = 0.25 + (1 - p) * 0.45
		end
	end)
	CarryEvent.OnClientEvent:Connect(function(kind, a, b, c)
		if kind == "Start" then
			local egg = Config.Eggs[a]
			local st = Config.StageIndex[c]
			local CHASER = {
				Boulder = "A giant boulder is",
				Tornado = "🌪️ A tornado is",
				Icicles = "❄️ A blizzard is",
				Meteor = "🔥 A meteor storm is",
				Lightning = "⚡ A thunderstorm is",
				BlackHole = "🌀 A black hole is",
			}
			local who = st and CHASER[st.Disasters[1]] or "A disaster is"
			runSub.Text = who .. " chasing you!  Get back to the SAFE ZONE!"
			SoundFX.Play("Countdown")
		elseif kind == "Caught" then
			player:SetAttribute("CaughtAt", os.clock()) -- the "Entering" card stays quiet while CAUGHT! shows
			setChase(false)
			showBig(
				"CAUGHT!",
				Color3.fromRGB(255, 70, 60),
				"The egg flew back to its nest. Try again - be faster! 👟",
				2.6
			)
			SoundFX.Play("Death")
		elseif kind == "Secured" then
			local list = a or {}
			local names = {}
			for _, e in ipairs(list) do
				local egg = Config.Eggs[e.EggKey]
				table.insert(
					names,
					(e.SizeKey ~= "Small" and (string.upper(e.SizeKey) .. " ") or "")
						.. (egg and egg.DisplayName or e.EggKey)
				)
			end
			showBig(
				"🛡️ SAFE!",
				Color3.fromRGB(110, 255, 120),
				table.concat(names, " + ") .. " added to your hotbar! Place it in your pen.",
				2.6
			)
		elseif kind == "Dropped" then
			toast("You dropped the egg - it flew back to its nest.", "info")
		end
	end)
end)();

-- =====================================================================
-- NIGHT TIMER (bottom-right): "🌙 in 3m 51s" - at night every egg resets
-- =====================================================================
(function()
	-- UI v3 (example HUD): see-through dark band in the corner, moon + "Night in 1m 08s"
	local box = new("Frame", {
		Name = "NightTimer",
		Size = UDim2.fromOffset(410, 64),
		AnchorPoint = Vector2.new(1, 1),
		Position = UDim2.new(1, 0, 1, -10),
		BackgroundColor3 = Color3.fromRGB(20, 22, 50),
		BorderSizePixel = 0,
		Parent = gui,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.35, 0.4),
				NumberSequenceKeypoint.new(1, 0.3),
			}),
		}),
	})
	local moon = icon("moon", { Size = UDim2.fromOffset(60, 60), Position = UDim2.fromOffset(78, 0), Parent = box })
	local icon = {}
	local txt = label({
		Size = UDim2.new(1, -168, 0, 38),
		Position = UDim2.fromOffset(142, 13),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = box,
	}, { new("UIStroke", { Thickness = 3.5 }) })
	-- the moon rocks gently
	task.spawn(function()
		while box.Parent do
			TweenService
				:Create(moon, TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), { Rotation = 8 })
				:Play()
			task.wait(1.6)
			TweenService
				:Create(moon, TweenInfo.new(1.6, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), { Rotation = -8 })
				:Play()
			task.wait(1.6)
		end
	end)
	local function fmt(s)
		s = math.max(0, math.floor(s))
		if s >= 60 then
			return string.format("%dm %02ds", s // 60, s % 60)
		end
		return s .. "s"
	end
	RunService.Heartbeat:Connect(function()
		local now = workspace:GetServerTimeNow()
		if GameState:GetAttribute("Night") then
			icon.Text = "🌙"
			txt.Text = "Resetting... " .. fmt((GameState:GetAttribute("ResetEnds") or now) - now)
			txt.TextColor3 = Color3.fromRGB(160, 200, 255)
		else
			local left = (GameState:GetAttribute("DayEnds") or now) - now
			icon.Text = "🌙"
			txt.Text = "Night in " .. fmt(left)
			txt.TextColor3 = left <= 30 and Color3.fromRGB(255, 200, 90) or WHITE
		end
	end)
	-- "ALL EGGS RESET!" across the screen
	local banner = label({
		Size = UDim2.fromOffset(760, 90),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.2),
		Text = "ALL EGGS RESET!",
		TextColor3 = Color3.fromRGB(255, 240, 120),
		Visible = false,
		Parent = gui,
	}, { new("UIStroke", { Thickness = 6 }) })
	local sc = new("UIScale", { Parent = banner })
	GameState:GetAttributeChangedSignal("EggsReset"):Connect(function()
		banner.Visible = true
		sc.Scale = 0.3
		TweenService:Create(sc, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		task.delay(3, function()
			banner.Visible = false
		end)
	end)
	GameState:GetAttributeChangedSignal("Night"):Connect(function()
		if GameState:GetAttribute("Night") then
			toast("🌙 Night! New eggs are on their way...", "info")
		end
	end)
end)();

-- =====================================================================
-- PLACE an egg: pick it in the hotbar, then the big Place button (or click
-- your pen floor on a computer)
-- =====================================================================
(function()
	local PlaceFn = Remotes:WaitForChild("PlaceEgg", 20)
	if not PlaceFn then
		return
	end
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local function myPen()
		return pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
	end
	local function inMyPen()
		local pen = myPen()
		local c, s = pen and pen:GetAttribute("Center"), pen and pen:GetAttribute("Size")
		local sz = pen and pen:GetAttribute("SizeZ") or s
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not (c and s and root) then
			return false
		end
		local rel = root.Position - c
		return math.abs(rel.X) < s / 2 + 6 and math.abs(rel.Z) < sz / 2 + 6
	end
	local function place(worldPos)
		if not selectedEgg then
			return
		end
		local ok, msg = PlaceFn:InvokeServer(selectedEgg, worldPos)
		if ok then
			SoundFX.Play("EggTap")
		elseif msg then
			toast(msg, "warn")
		end
	end
	local btn = button3D({
		Name = "PlaceButton",
		Size = UDim2.fromOffset(190, 70),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -104),
		Color = Color3.fromRGB(60, 200, 90),
		Text = "🥚 Place",
		Parent = gui,
		Radius = 14,
		OnClick = function()
			place(nil)
		end,
	})
	btn.Base.Visible = false
	local hint = label({
		Size = UDim2.fromOffset(460, 26),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -178),
		Text = "",
		Font = BODY,
		Visible = false,
		Parent = gui,
	})
	RunService.Heartbeat:Connect(function()
		local show = selectedEgg ~= nil and player:GetAttribute("Chased") ~= true
		local here = show and inMyPen()
		btn.Base.Visible = here == true
		hint.Visible = show and not here
		hint.Text = "🏠 Go to your pen to place this egg"
	end)
	-- computer: click on your pen floor
	local mouse = player:GetMouse()
	mouse.Button1Down:Connect(function()
		if not selectedEgg or UserInputService.TouchEnabled then
			return
		end
		local pen = myPen()
		local c, s = pen and pen:GetAttribute("Center"), pen and pen:GetAttribute("Size")
		if not (c and s) then
			return
		end
		local hit = mouse.Hit.Position
		local rel = hit - c
		local sz = pen:GetAttribute("SizeZ") or s
		if math.abs(rel.X) < s / 2 and math.abs(rel.Z) < sz / 2 and hit.Y < 3 and inMyPen() then
			place(hit)
		end
	end)
end)()

-- =====================================================================
-- SLIDE-OUT PANELS (right side): 🥚 Growing Eggs and 🐾 Pets
-- =====================================================================
local panelApi = {}
(function()
	local OpenFn = Remotes:WaitForChild("OpenEgg", 20)
	local GrowAllFn = Remotes:WaitForChild("GrowAll", 20)
	local BuySlotFn = Remotes:WaitForChild("BuySlot", 20)
	local PANEL_W = 380
	local openPanel = nil
	local panels = {}
	local function makePanel(name, headerText, headerColor)
		local f = new("Frame", {
			Name = name,
			Size = UDim2.new(0, PANEL_W, 0, 440),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(1, 20, 0.58, 0),
			BackgroundColor3 = Color3.fromRGB(245, 236, 214),
			Visible = false,
			Parent = gui,
		}, { corner(16), stroke(BLACK, 4) })
		local head = new(
			"Frame",
			{ Size = UDim2.new(1, 0, 0, 58), BackgroundColor3 = headerColor, Parent = f },
			{ corner(16), grad(lighten(headerColor, 0.25), headerColor, 90) }
		)
		new("Frame", {
			Size = UDim2.new(1, 0, 0, 16),
			Position = UDim2.new(0, 0, 1, -16),
			BackgroundColor3 = headerColor,
			BorderSizePixel = 0,
			Parent = head,
		})
		local title = label({
			Size = UDim2.new(1, -206, 0, 40),
			Position = UDim2.fromOffset(14, 9),
			Text = headerText,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = head,
		}, { new("UIStroke", { Thickness = 3 }) })
		local list = new("ScrollingFrame", {
			Size = UDim2.new(1, -16, 1, -134),
			Position = UDim2.fromOffset(8, 66),
			BackgroundTransparency = 1,
			BorderSizePixel = 0,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 8,
			Parent = f,
		}, {
			new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }),
			pad(2, 2, 10, 2),
		})
		local p = { Frame = f, Head = head, Title = title, List = list }
		panels[name] = p
		return p
	end
	local function show(name)
		for n, p in pairs(panels) do
			local on = (n == name) and openPanel ~= name
			if on then
				p.Frame.Visible = true
				p.Frame.Position = UDim2.new(1, 20, 0.58, 0)
				TweenService:Create(
					p.Frame,
					TweenInfo.new(0.22, Enum.EasingStyle.Quad),
					{ Position = UDim2.new(1, -PANEL_W - 96, 0.58, 0) }
				):Play()
				if p.Refresh then
					p.Refresh()
				end
			elseif p.Frame.Visible then
				local f = p.Frame
				TweenService:Create(f, TweenInfo.new(0.18), { Position = UDim2.new(1, 20, 0.58, 0) }):Play()
				task.delay(0.18, function()
					if openPanel ~= n then
						f.Visible = false
					end
				end)
			end
		end
		openPanel = (openPanel ~= name) and name or nil
	end
	panelApi.show = show
	-- other scripts (tutorial) can open a panel: gui:SetAttribute("OpenPanel", "Pets")
	gui:GetAttributeChangedSignal("OpenPanel"):Connect(function()
		local n = gui:GetAttribute("OpenPanel")
		if n and panels[n] then
			show(n)
		end
		gui:SetAttribute("OpenPanel", nil)
	end)
	-- the two big buttons on the right edge
	-- UI v3 (example HUD): big square painted-art buttons on the right edge, label underneath
	local side = new("Frame", {
		Name = "PanelButtons",
		Size = UDim2.fromOffset(100, 250),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -12, 0.47, 0),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			Padding = UDim.new(0, 30),
			SortOrder = Enum.SortOrder.LayoutOrder,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
		}),
	})
	-- while a window is open its tabs live on the right: the Eggs/Pets buttons step aside (like the reference)
	task.spawn(function()
		while side.Parent do
			local w = openWindow and windows[openWindow]
			side.Visible = not (w and w.Frame.Visible)
			task.wait(0.1)
		end
	end)
	local function artButton(ic, text, color, order, onClick)
		local b = button3D({
			Size = UDim2.fromOffset(94, 94),
			Color = color,
			Text = "",
			Parent = side,
			LayoutOrder = order,
			Radius = 18,
			OnClick = onClick,
		})
		icon(ic, {
			Size = UDim2.fromOffset(84, 84),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.45),
			ZIndex = 2,
			Parent = b.Face,
		})
		label({
			Size = UDim2.fromOffset(110, 26),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 1, -8),
			Text = text,
			ZIndex = 3,
			Parent = b.Base,
		}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
		return b
	end
	local eggBtn = artButton("eggs", "Eggs", Color3.fromRGB(255, 150, 40), 1, function()
		show("Growing")
	end)
	local readyDot = new("Frame", {
		Size = UDim2.fromOffset(30, 30),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(1, -4, 0, 4),
		BackgroundColor3 = Color3.fromRGB(255, 46, 59),
		Visible = false,
		ZIndex = 4,
		Parent = eggBtn.Base,
	}, { round(), stroke(WHITE, 3) })
	local readyN = label({
		Size = UDim2.fromScale(0.8, 0.8),
		Position = UDim2.fromScale(0.1, 0.1),
		Text = "0",
		ZIndex = 4,
		Parent = readyDot,
	})
	local pawBtn = artButton("pet", "Pets", Color3.fromRGB(170, 100, 255), 2, function()
		show("Pets")
	end)

	-- ---------- GROWING EGGS ----------
	local grow = makePanel("Growing", "Growing Eggs", Color3.fromRGB(205, 160, 95))
	button3D({
		Size = UDim2.fromOffset(140, 46),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -10, 0, 6),
		Color = ORANGE,
		Text = "Grow All",
		Parent = grow.Head,
		OnClick = function()
			if not GrowAllFn then
				return
			end
			local ok, msg = GrowAllFn:InvokeServer()
			if msg then
				toast(msg, ok and "good" or "warn")
			end
		end,
	})
	local growInfo = label({
		Size = UDim2.new(1, -20, 0, 22),
		Position = UDim2.new(0, 10, 1, -60),
		Text = "",
		Font = BODY,
		TextColor3 = Color3.fromRGB(110, 80, 40),
		NoStroke = true,
		Parent = grow.Frame,
	})
	local growRows = {}
	local function growRefresh()
		if not data then
			return
		end
		local now = workspace:GetServerTimeNow()
		local seen = {}
		for i, e in ipairs(data.PenEggs or {}) do
			seen[e.Id] = true
			local r = growRows[e.Id]
			if not r then
				local row = new(
					"Frame",
					{ Size = UDim2.new(1, -4, 0, 74), BackgroundColor3 = WHITE, Parent = grow.List },
					{ corner(12), stroke(Color3.fromRGB(190, 160, 110), 2) }
				)
				local burst = new("Frame", {
					Size = UDim2.fromOffset(66, 66),
					Position = UDim2.fromOffset(4, 4),
					BackgroundColor3 = Color3.fromRGB(255, 220, 90),
					BackgroundTransparency = 1,
					Parent = row,
				}, { round() })
				local bg = new("UIGradient", {
					Color = ColorSequence.new(Color3.fromRGB(255, 255, 200), Color3.fromRGB(255, 190, 40)),
					Parent = burst,
				})
				viewport(eggPreview(e.Egg), row, { Size = UDim2.fromOffset(66, 66), Position = UDim2.fromOffset(4, 4) })
				local egg = Config.Eggs[e.Egg]
				label({
					Size = UDim2.new(1, -200, 0, 26),
					Position = UDim2.fromOffset(78, 8),
					Text = (e.Size ~= "Small" and (string.upper(e.Size) .. " ") or "")
						.. (egg and egg.DisplayName or "Egg"),
					TextXAlignment = Enum.TextXAlignment.Left,
					TextColor3 = egg and egg.Spots or WHITE,
					Parent = row,
				})
				local t = label({
					Size = UDim2.new(1, -200, 0, 26),
					Position = UDim2.fromOffset(78, 38),
					Text = "",
					TextXAlignment = Enum.TextXAlignment.Left,
					Parent = row,
				})
				local open = button3D({
					Size = UDim2.fromOffset(104, 50),
					AnchorPoint = Vector2.new(1, 0.5),
					Position = UDim2.new(1, -8, 0.5, 2),
					Color = GREEN,
					Text = "Open",
					Parent = row,
					OnClick = function()
						local ok, msg = OpenFn:InvokeServer(e.Id)
						if not ok and msg then
							toast(msg, "warn")
						end
					end,
				})
				r = { Row = row, Timer = t, Open = open, Burst = burst, Grad = bg, Entry = e }
				growRows[e.Id] = r
			end
			r.Row.LayoutOrder = i
			local left = math.ceil(e.Ready - now)
			if left <= 0 then
				r.Timer.Text = "Ready!"
				r.Timer.TextColor3 = Color3.fromRGB(60, 200, 80)
				r.Open.Base.Visible = true
				r.Burst.BackgroundTransparency = 0.2
				r.Grad.Rotation = (os.clock() * 60) % 360
			else
				r.Timer.Text = left >= 60 and string.format("%dm %02ds", left // 60, left % 60) or (left .. "s")
				r.Timer.TextColor3 = Color3.fromRGB(90, 70, 40)
				r.Open.Base.Visible = false
				r.Burst.BackgroundTransparency = 1
			end
		end
		for id, r in pairs(growRows) do
			if not seen[id] then
				r.Row:Destroy()
				growRows[id] = nil
			end
		end
		local n, maxN = #(data.PenEggs or {}), 4 + math.floor((data.PenLevel or 1) / 2)
		growInfo.Text = n == 0 and "No eggs growing. Bring eggs back from the stages!"
			or (n .. " / " .. maxN .. " eggs on your pen floor")
	end
	grow.Refresh = growRefresh
	task.spawn(function()
		while true do
			task.wait(0.5)
			local ready = 0
			if data then
				local now = workspace:GetServerTimeNow()
				for _, e in ipairs(data.PenEggs or {}) do
					if e.Ready <= now then
						ready += 1
					end
				end
			end
			readyDot.Visible = ready > 0
			readyN.Text = tostring(ready)
			if openPanel == "Growing" then
				growRefresh()
			end
		end
	end)

	-- ---------- PETS ----------
	local pets = makePanel("Pets", "0/3 Active", Color3.fromRGB(70, 160, 230))
	local slotBtn = button3D({
		Size = UDim2.fromOffset(170, 46),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -10, 0, 6),
		Color = RED,
		Text = "+1 EQUIP",
		Parent = pets.Head,
		OnClick = function()
			if not BuySlotFn then
				return
			end
			local ok, msg = BuySlotFn:InvokeServer()
			if msg then
				toast(msg, ok and "good" or "warn")
			end
		end,
	})
	new("UITextSizeConstraint", { MaxTextSize = 20, Parent = slotBtn.Label })
	button3D({
		Size = UDim2.new(1, -20, 0, 50),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -8),
		Color = GREEN,
		Text = "Equip Best",
		Parent = pets.Frame,
		OnClick = function()
			local ok, msg = EquipBestFn:InvokeServer()
			if msg then
				toast(msg, "good")
			end
		end,
	})
	local function petIncome(p, def)
		return Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG)
	end
	local function petsRefresh()
		if not data then
			return
		end
		for _, c in ipairs(pets.List:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local eq = {}
		for _, id in ipairs(data.Equipped or {}) do
			eq[id] = true
		end
		pets.Title.Text = #(data.Equipped or {}) .. "/" .. (data.MaxEquip or 3) .. " Active"
		slotBtn.SetText("+1 EQUIP [$" .. F(Config.ExtraSlotCost(data.ExtraSlots or 0)) .. "]")
		local list = {}
		for _, p in ipairs(data.Pets or {}) do
			local def = Config.GetPetDef(p.Name)
			if def then
				table.insert(list, { P = p, Def = def, Inc = petIncome(p, def), On = eq[p.Id] == true })
			end
		end
		table.sort(list, function(a, b)
			if a.On ~= b.On then
				return a.On
			end
			return a.Inc > b.Inc
		end)
		for i, e in ipairs(list) do
			if i > 60 then
				break
			end
			local row = new("Frame", {
				Size = UDim2.new(1, -4, 0, 64),
				BackgroundColor3 = e.On and Color3.fromRGB(230, 255, 230) or WHITE,
				LayoutOrder = i,
				Parent = pets.List,
			}, { corner(12), stroke(Config.RarityColors[e.Def.Rarity], 2) })
			if i <= 24 then
				local m = PetModels.Build(e.Def, 1)
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
				viewport(m, row, { Size = UDim2.fromOffset(58, 58), Position = UDim2.fromOffset(3, 3) })
			else
				label({
					Size = UDim2.fromOffset(50, 50),
					Position = UDim2.fromOffset(7, 7),
					Text = "🐾",
					NoStroke = true,
					Parent = row,
				})
			end
			local mi = Config.MutInfo(e.P.Mut)
			label({
				Size = UDim2.new(1, -190, 0, 24),
				Position = UDim2.fromOffset(66, 6),
				Text = (mi and (mi.Icon .. " ") or "") .. e.Def.Name,
				TextXAlignment = Enum.TextXAlignment.Left,
				TextColor3 = Config.RarityColors[e.Def.Rarity],
				Parent = row,
			})
			label({
				Size = UDim2.new(1, -190, 0, 20),
				Position = UDim2.fromOffset(66, 34),
				Text = "($"
					.. F(e.Inc)
					.. "/s)  "
					.. (e.P.Gender == "F" and "♀" or "♂")
					.. " "
					.. F(e.P.KG or 1)
					.. "Kg",
				Font = BODY,
				TextXAlignment = Enum.TextXAlignment.Left,
				TextColor3 = Color3.fromRGB(70, 140, 70),
				NoStroke = true,
				Parent = row,
			})
			button3D({
				Size = UDim2.fromOffset(110, 46),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(1, -6, 0.5, 2),
				Color = e.On and RED or GREEN,
				Text = e.On and "Unequip" or "Equip",
				Parent = row,
				OnClick = function()
					local ok, msg = EquipFn:InvokeServer(e.P.Id, not e.On)
					if not ok and msg then
						toast(msg, "warn")
					end
				end,
			})
		end
		if #list == 0 then
			label({
				Size = UDim2.new(1, -10, 0, 60),
				Text = "No pets yet! Hatch eggs in your pen.",
				Font = BODY,
				TextColor3 = Color3.fromRGB(110, 80, 40),
				NoStroke = true,
				Parent = pets.List,
			})
		end
	end
	pets.Refresh = petsRefresh
	table.insert(syncHooks, function()
		if openPanel == "Pets" then
			petsRefresh()
		end
		if openPanel == "Growing" then
			growRefresh()
		end
	end)
end)();

-- =====================================================================
-- TREADMILL: run on YOUR treadmill -> every step pops a 👟 "+N"
-- =====================================================================
(function()
	local StepEvent = Remotes:WaitForChild("TreadStep", 20)
	if not StepEvent then
		return
	end
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	local lastFire = 0
	local function myMill()
		local pen = pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
		return pen and pen:FindFirstChild("Treadmill"), pen
	end
	-- press E at YOUR treadmill: you hop on and run in place (auto steps)
	local running, runTrack, prompt, startedAt = false, nil, nil, 0
	local controls
	task.spawn(function()
		pcall(function()
			controls = require(player:WaitForChild("PlayerScripts"):WaitForChild("PlayerModule")):GetControls()
		end)
	end)
	local stopBtn = button3D({
		Name = "TreadStop",
		Size = UDim2.fromOffset(220, 58),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -130),
		Color = RED,
		Text = "🛑 Stop Running",
		Parent = gui,
		OnClick = function()
			if running then
				running = false
			end
		end,
	})
	stopBtn.Base.Visible = false
	local function beltOf(mill)
		return mill and mill:FindFirstChild("Belt")
	end
	local function runPose(belt)
		-- face away from the way the belt moves (toward the handles)
		local v = belt.AssemblyLinearVelocity * Vector3.new(1, 0, 1)
		local face = v.Magnitude > 0.1 and -v.Unit or belt.CFrame.LookVector
		local pos = belt.Position + Vector3.new(0, belt.Size.Y / 2 + 3, 0)
		return CFrame.lookAt(pos, pos + face)
	end
	local function startRun()
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		local belt = beltOf(myMill())
		if running or not (hum and root and belt) then
			return
		end
		if (player:GetAttribute("CarryCount") or 0) > 0 then
			return
		end
		running = true
		startedAt = os.clock()
		if controls then
			controls:Disable()
		end
		root.CFrame = runPose(belt)
		local anim = char:FindFirstChild("Animate") and char.Animate:FindFirstChild("run")
		anim = anim and anim:FindFirstChildOfClass("Animation")
		local animator = hum:FindFirstChildOfClass("Animator")
		if anim and animator then
			runTrack = animator:LoadAnimation(anim)
			runTrack.Priority = Enum.AnimationPriority.Action
			runTrack.Looped = true
			runTrack:Play(0.15)
			runTrack:AdjustSpeed(1.5)
		end
		stopBtn.Base.Visible = true
		if prompt then
			prompt.Enabled = false
		end
		SoundFX.Play("Click")
		local stepAt = 0
		local jumpConn = hum.Jumping:Connect(function(on)
			if on then
				running = false
			end
		end)
		while running do
			local dt = RunService.Heartbeat:Wait()
			if not (char.Parent and root.Parent and hum.Health > 0 and belt.Parent) then
				break
			end
			root.CFrame = runPose(belt)
			root.AssemblyLinearVelocity = Vector3.zero
			stepAt += dt
			if stepAt >= 0.3 then
				stepAt = 0
				StepEvent:FireServer()
			end
		end
		running = false
		jumpConn:Disconnect()
		if runTrack then
			runTrack:Stop(0.2)
			runTrack = nil
		end
		if controls then
			controls:Enable()
		end
		stopBtn.Base.Visible = false
		if prompt then
			prompt.Enabled = true
		end
		-- step off to the side of the treadmill
		if root.Parent then
			root.CFrame = runPose(belt) * CFrame.new(5.5, 0, 0)
		end
	end
	-- the E prompt lives on your own treadmill (only you can see it)
	local function makePrompt()
		if prompt then
			prompt:Destroy()
			prompt = nil
		end
		local belt = beltOf(myMill())
		if not belt then
			return
		end
		prompt = new("ProximityPrompt", {
			Name = "RunPrompt",
			ActionText = "Run!",
			ObjectText = "👟 Treadmill",
			KeyboardKeyCode = Enum.KeyCode.E,
			HoldDuration = 0,
			MaxActivationDistance = 11,
			RequiresLineOfSight = false,
			Parent = belt,
		})
		prompt.Triggered:Connect(function()
			task.spawn(startRun)
		end)
	end
	player:GetAttributeChangedSignal("Pen"):Connect(makePrompt)
	task.spawn(makePrompt)
	UserInputService.InputBegan:Connect(function(input, gp)
		if running and not gp and input.KeyCode == Enum.KeyCode.E and os.clock() - startedAt > 0.4 then
			running = false
		end
	end)
	-- the shoe pop-up over your head
	StepEvent.OnClientEvent:Connect(function(gain)
		local head = player.Character and player.Character:FindFirstChild("Head")
		if not head then
			return
		end
		local bb = new("BillboardGui", {
			Size = UDim2.fromOffset(110, 44),
			StudsOffsetWorldSpace = Vector3.new(math.random(-15, 15) / 10, 2.5, 0),
			LightInfluence = 0,
			AlwaysOnTop = true,
			Parent = head,
		})
		local l = label({
			Size = UDim2.fromScale(1, 1),
			Text = "👟 +" .. F(gain),
			TextColor3 = Color3.fromRGB(110, 190, 255),
			Parent = bb,
		})
		TweenService
			:Create(
				bb,
				TweenInfo.new(0.8),
				{ StudsOffsetWorldSpace = bb.StudsOffsetWorldSpace + Vector3.new(0, 2.5, 0) }
			)
			:Play()
		TweenService:Create(l, TweenInfo.new(0.8), { TextTransparency = 1 }):Play()
		task.delay(0.85, function()
			bb:Destroy()
		end)
		if math.random() < 0.35 then
			SoundFX.Play("Hover")
		end
	end)
	-- belts look like they move (every treadmill, on your screen only)
	local slats = {}
	for _, pen in ipairs(pens:GetChildren()) do
		local tm = pen:WaitForChild("Treadmill", 10)
		local belt = tm and tm:FindFirstChild("Belt")
		if belt then
			for _, s in ipairs(tm:GetChildren()) do
				if s.Name == "Slat" then
					table.insert(slats, { Part = s, Belt = belt, Rel = belt.CFrame:ToObjectSpace(s.CFrame) })
				end
			end
		end
	end
	local t0 = os.clock()
	RunService.RenderStepped:Connect(function()
		local off = ((os.clock() - t0) * Config.BeltSpeed) % 10.8
		for _, s in ipairs(slats) do
			local z = ((s.Rel.Position.Z + s.Belt.Size.Z / 2 - 0.6 + off) % (s.Belt.Size.Z - 1.2))
				- s.Belt.Size.Z / 2
				+ 0.6
			s.Part.CFrame = s.Belt.CFrame * CFrame.new(s.Rel.Position.X, s.Rel.Position.Y, z)
		end
	end)
	-- "!" over your upgrade signs when you can afford the next level
	local function bang(parent)
		local bb = new("BillboardGui", {
			Size = UDim2.fromOffset(50, 60),
			StudsOffsetWorldSpace = Vector3.new(0, 4.5, 0),
			LightInfluence = 0,
			AlwaysOnTop = true,
			MaxDistance = 140,
			Enabled = false,
			Parent = gui,
		})
		label(
			{ Size = UDim2.fromScale(1, 1), Text = "!", TextColor3 = Color3.fromRGB(255, 220, 60), Parent = bb },
			{ new("UIStroke", { Thickness = 4, Color = Color3.fromRGB(120, 60, 0) }) }
		)
		return bb
	end
	local treadBang, penBang = bang(), bang()
	table.insert(syncHooks, function(d)
		local _, pen = myMill()
		local sign = pen and pen:FindFirstChild("TreadSign")
		local nx = Config.TreadLevels[(d.TreadLevel or 1) + 1]
		treadBang.Adornee = sign
		treadBang.Enabled = sign ~= nil and nx ~= nil and (d.Coins >= nx.Cost or (d.Diamonds or 0) >= nx.Gems)
		local board = pen and pen:FindFirstChild("UpgradeBoard", true)
		local pn = Config.PenLevels[(d.PenLevel or 1) + 1]
		penBang.Adornee = board
		penBang.Enabled = board ~= nil and pn ~= nil and d.Coins >= pn.Cost
	end)
end)();

-- =====================================================================
-- STEALING: hide the "Steal" prompt on your OWN eggs; new-player shield chip
-- =====================================================================
(function()
	local function watch(pp)
		if not pp:IsA("ProximityPrompt") or pp.Name ~= "StealPrompt" then
			return
		end
		local function fix()
			if pp:GetAttribute("Owner") == player.UserId and pp.Enabled then
				pp.Enabled = false
			end
		end
		pp:GetPropertyChangedSignal("Enabled"):Connect(fix)
		fix()
	end
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	pens.DescendantAdded:Connect(function(d)
		task.defer(watch, d)
	end)
	for _, d in ipairs(pens:GetDescendants()) do
		watch(d)
	end
	-- 🛡️ protection chip for new players
	local chip = new("Frame", {
		Size = UDim2.fromOffset(220, 34),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -14, 0, 168),
		BackgroundColor3 = Color3.fromRGB(40, 90, 160),
		Visible = false,
		Parent = gui,
	}, { round(), stroke(BLACK, 2) })
	local txt = label({
		Size = UDim2.new(1, -12, 1, -8),
		Position = UDim2.fromOffset(6, 4),
		Text = "",
		Font = BODY,
		Parent = chip,
	})
	local function upd()
		local left = player:GetAttribute("Protected")
		chip.Visible = false -- stealing is off for now
		if left then
			txt.Text = "🛡️ Egg shield: " .. math.ceil(left / 60) .. " min"
		end
	end
	player:GetAttributeChangedSignal("Protected"):Connect(upd)
	upd()
end)();

-- =====================================================================
-- 🏠 BACK TO HUB button (top centre)
-- =====================================================================
(function()
	do
		return
	end -- removed: no Back to Hub button (walk back past the SAFE ZONE)
	local BackFn = Remotes:WaitForChild("BackToHub", 20)
	if not BackFn then
		return
	end
	local b = button3D({
		Name = "BackToHub",
		Size = UDim2.fromOffset(190, 52),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 10),
		Color = ORANGE,
		Text = "🏠 Back to Hub",
		Parent = gui,
		Radius = 12,
		OnClick = function()
			local ok, msg = BackFn:InvokeServer()
			if not ok and msg then
				toast(msg, "hint")
			end
		end,
	})
	RunService.Heartbeat:Connect(function()
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local carrying = (player:GetAttribute("CarryCount") or 0) > 0
		b.Base.Visible = root ~= nil and not carrying and root.Position.Z < Config.SafeZoneZ -- only out in the stages
	end)
end)();

-- =====================================================================
-- TUTORIAL v2 (Figma "Tutorial v2"): welcome card -> 5 big step cards with
-- a world pointer -> "NICE!" between steps -> TUTORIAL COMPLETE reward card
-- =====================================================================
(function()
	local SkipFn = Remotes:WaitForChild("SkipTutorial", 20)
	local touch = UserInputService.TouchEnabled
	local STEPS = {
		{
			Icon = "🥚",
			Title = "TAKE AN EGG",
			Text = touch and "Walk past the SAFE ZONE and tap TAKE at a nest"
				or "Walk past the SAFE ZONE and press E at a nest",
			Target = "Nest",
			Tag = "PICK UP EGG",
			AI = "egg",
			C1 = Color3.fromRGB(255, 216, 77),
			C2 = Color3.fromRGB(255, 150, 20),
		},
		{
			Icon = "🏃",
			Title = "RUN BACK!",
			Text = "Reach the SAFE ZONE before the disaster gets you!",
			Target = "Safe",
			Tag = "SAFE ZONE",
			AI = "run",
			C1 = Color3.fromRGB(255, 122, 107),
			C2 = Color3.fromRGB(224, 40, 44),
		},
		{
			Icon = "🏠",
			Title = "PLACE YOUR EGG",
			Text = "Tap the egg in your hotbar, then place it in your pen",
			Target = "Pen",
			Tag = "YOUR PEN",
			AI = "house",
			C1 = Color3.fromRGB(111, 186, 255),
			C2 = Color3.fromRGB(36, 100, 220),
		},
		{
			Icon = "🐣",
			Title = "HATCH IT!",
			Text = "When your egg says READY!, hatch it",
			Target = "FloorEgg",
			Tag = "HATCH",
			AI = "chick",
			C1 = Color3.fromRGB(205, 150, 255),
			C2 = Color3.fromRGB(120, 60, 225),
		},
		{
			Icon = "👟",
			Title = "GET FASTER",
			Text = "Run on your treadmill - faster = deeper stages!",
			Target = "Treadmill",
			Tag = "TREADMILL",
			AI = "shoe",
			C1 = Color3.fromRGB(124, 240, 122),
			C2 = Color3.fromRGB(40, 180, 70),
		},
	}
	-- UI v3: dark see-through bodies like the windows
	local CARD_BG1, CARD_BG2 = Color3.fromRGB(34, 40, 74), Color3.fromRGB(18, 21, 40)
	local SOFT = Color3.fromRGB(214, 220, 255)

	-- ---------- step card (top centre), UI v3: the same see-through dark band as the night timer,
	-- fading out at both ends, painted icon + big outlined italic text, no box ----------
	local card = new("Frame", {
		Name = "Tutorial",
		Size = UDim2.fromOffset(980, 104),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 62),
		BackgroundColor3 = Color3.fromRGB(20, 22, 50),
		BorderSizePixel = 0,
		Visible = false,
		Parent = gui,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.16, 0.38),
				NumberSequenceKeypoint.new(0.84, 0.38),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local TUT_SCALE = 0.7 -- owner: smaller, so it doesn't crowd the screen
	local cardScale = new("UIScale", { Scale = TUT_SCALE, Parent = card })
	card.Position = UDim2.new(0.5, 0, 0, 52)
	-- a thin glowing line in the step colour along the bottom of the band
	local glow = new("Frame", {
		Size = UDim2.new(1, 0, 0, 4),
		Position = UDim2.new(0, 0, 1, -4),
		BackgroundColor3 = WHITE,
		BorderSizePixel = 0,
		Parent = card,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.2, 0.1),
				NumberSequenceKeypoint.new(0.8, 0.1),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local badgeIcon = new("ImageLabel", {
		Size = UDim2.fromOffset(96, 96),
		Position = UDim2.fromOffset(140, 4),
		BackgroundTransparency = 1,
		Rotation = -8,
		ZIndex = 3,
		Parent = card,
	})
	local badgeScale = new("UIScale", { Parent = badgeIcon })
	local stepL = label({
		Size = UDim2.fromOffset(240, 22),
		Position = UDim2.fromOffset(244, 8),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = card,
	}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
	local titleL = label({
		Size = UDim2.new(1, -520, 0, 42),
		Position = UDim2.fromOffset(242, 30),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = card,
	}, { new("UIStroke", { Color = INK, Thickness = 4.5 }) })
	local descL = label({
		Size = UDim2.new(1, -390, 0, 20),
		Position = UDim2.fromOffset(244, 76),
		Text = "",
		Font = BODY,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = card,
	}, { new("UIStroke", { Color = INK, Thickness = 2.5 }) })
	local dots = new("Frame", {
		Size = UDim2.fromOffset(130, 22),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -250, 0, 18),
		BackgroundTransparency = 1,
		Parent = card,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 6),
			HorizontalAlignment = Enum.HorizontalAlignment.Right,
			VerticalAlignment = Enum.VerticalAlignment.Center,
		}),
	})
	local dotF = {}
	for i = 1, #STEPS do
		dotF[i] = new("Frame", {
			Size = UDim2.fromOffset(14, 14),
			BackgroundColor3 = Color3.fromRGB(60, 66, 100),
			LayoutOrder = i,
			Parent = dots,
		}, { round(), stroke(INK, 2.5) })
	end
	local skipApi = button3D({
		Size = UDim2.fromOffset(84, 36),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -150, 0, 10),
		Color = Color3.fromRGB(120, 128, 160),
		Text = "Skip",
		Radius = 10,
		NoTilt = true,
		Parent = card,
	})
	local skipBtn = skipApi.Face
	-- the badge icon bobs so the card feels alive
	task.spawn(function()
		while card.Parent do
			if card.Visible then
				TweenService:Create(
					badgeIcon,
					TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
					{ Rotation = 4 }
				):Play()
				task.wait(0.9)
				TweenService:Create(
					badgeIcon,
					TweenInfo.new(0.9, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut),
					{ Rotation = -8 }
				):Play()
			end
			task.wait(0.9)
		end
	end)

	-- ---------- a confirm for skipping ----------
	local function skipTutorial()
		WIN.confirm("Skip the tutorial? You can still read How To Play on the Hall of Fame.", function()
			if SkipFn then
				SkipFn:FireServer()
			end
		end)
	end
	skipBtn.Activated:Connect(skipTutorial)

	-- ---------- world pointer: distance tag + chunky bouncing arrow + glowing ground ring ----------
	local marker = new("Part", {
		Name = "TutorialPoint",
		Size = Vector3.new(1, 1, 1),
		Transparency = 1,
		Anchored = true,
		CanCollide = false,
		CanQuery = false,
		CanTouch = false,
	})
	local a1 = new("Attachment", { Parent = marker })
	local bb = new("BillboardGui", {
		Size = UDim2.fromOffset(190, 170),
		AlwaysOnTop = true,
		LightInfluence = 0,
		Adornee = marker,
		Enabled = false,
		Parent = player:WaitForChild("PlayerGui"),
	})
	-- UI v3 tag: painted icon + "PICK UP EGG • 42m" on a dark pill
	local tag = new("Frame", {
		Size = UDim2.fromOffset(190, 36),
		BackgroundColor3 = Color3.fromRGB(18, 21, 40),
		BackgroundTransparency = 0.15,
		Parent = bb,
	}, { round(), stroke(INK, 3) })
	local tagIcon = new("ImageLabel", {
		Size = UDim2.fromOffset(40, 40),
		Position = UDim2.fromOffset(-6, -3),
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = tag,
	})
	local tagL = label(
		{ Size = UDim2.new(1, -46, 1, -10), Position = UDim2.fromOffset(36, 5), Text = "", Parent = tag },
		{ new("UIStroke", { Color = INK, Thickness = 2 }) }
	)
	local arrowBox = new("Frame", {
		Size = UDim2.fromOffset(80, 110),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 44),
		BackgroundTransparency = 1,
		Parent = bb,
	})
	local ARROW = Color3.fromRGB(255, 216, 77)
	new("Frame", {
		Size = UDim2.fromOffset(34, 52),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 0),
		BackgroundColor3 = ARROW,
		ZIndex = 2,
		Parent = arrowBox,
	}, { corner(6), stroke(INK, 4) })
	new("Frame", {
		Size = UDim2.fromOffset(52, 52),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0, 62),
		Rotation = 45,
		BackgroundColor3 = ARROW,
		ZIndex = 1,
		Parent = arrowBox,
	}, { corner(6), stroke(INK, 4) })
	new("Frame", {
		Size = UDim2.fromOffset(26, 30),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 28),
		BackgroundColor3 = ARROW,
		BorderSizePixel = 0,
		ZIndex = 3,
		Parent = arrowBox,
	}) -- hides the seam
	new("Frame", {
		Size = UDim2.fromOffset(9, 40),
		Position = UDim2.new(0.5, -12, 0, 6),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.5,
		BorderSizePixel = 0,
		ZIndex = 4,
		Parent = arrowBox,
	}, { corner(4) })
	local ring = new("Part", {
		Name = "TutorialRing",
		Shape = Enum.PartType.Cylinder,
		Size = Vector3.new(0.3, 10, 10),
		Color = ARROW,
		Material = Enum.Material.Neon,
		Transparency = 0.45,
		Anchored = true,
		CanCollide = false,
		CanQuery = false,
		CanTouch = false,
		CastShadow = false,
	})
	-- ---------- guide line: follows a WALKING PATH (PathfindingService), never straight through walls ----------
	local PFS = game:GetService("PathfindingService")
	local guidePath = PFS:CreatePath({ AgentRadius = 2.5, AgentHeight = 5, AgentCanJump = true, WaypointSpacing = 5 })
	local guideHolder = new("Part", {
		Name = "TutorialGuide",
		Size = Vector3.new(1, 1, 1),
		Transparency = 1,
		Anchored = true,
		CanCollide = false,
		CanQuery = false,
		CanTouch = false,
		Position = Vector3.zero,
	})
	local guideAtts, guideBeams, guideDots = {}, {}, {}
	local guidePts = nil -- world positions along the path (nil = no path found -> no line)
	local guideFrom = 1 -- how far along the path you are (only ever moves forward)
	local computing, lastCompute, lastGoal = false, 0, nil
	local LIFT = 2.6 -- the line floats about waist-high
	local function guideBeam()
		-- smooth glow, no repeating texture (a texture restarts on every segment and flickers at the joints)
		return new("Beam", {
			Color = ColorSequence.new(ARROW),
			LightEmission = 1,
			LightInfluence = 0,
			FaceCamera = true,
			Width0 = 0.75,
			Width1 = 0.75,
			Transparency = NumberSequence.new(0.18),
			Segments = 1,
			Parent = guideHolder,
		})
	end
	-- keep only the corners of the path, so a straight run is ONE clean segment
	local function simplify(pts)
		if #pts <= 2 then
			return pts
		end
		local out = { pts[1] }
		for i = 2, #pts - 1 do
			local a, b, c = out[#out], pts[i], pts[i + 1]
			local d1 = Vector3.new(b.X - a.X, 0, b.Z - a.Z)
			local d2 = Vector3.new(c.X - b.X, 0, c.Z - b.Z)
			local bend = (d1.Magnitude > 0.01 and d2.Magnitude > 0.01)
					and math.deg(math.acos(math.clamp(d1.Unit:Dot(d2.Unit), -1, 1)))
				or 0
			if bend > 10 or math.abs(b.Y - a.Y) > 1.5 then
				table.insert(out, b)
			end
		end
		table.insert(out, pts[#pts])
		return out
	end
	local function recompute(from, to)
		if computing then
			return
		end
		computing = true
		lastCompute = os.clock()
		lastGoal = to
		task.spawn(function()
			local ok = pcall(function()
				guidePath:ComputeAsync(from, to)
			end)
			if ok and guidePath.Status == Enum.PathStatus.Success then
				local pts = {}
				for _, wp in ipairs(guidePath:GetWaypoints()) do
					table.insert(pts, wp.Position)
				end
				guidePts = simplify(pts)
				guideFrom = 1
			end -- a failed re-plan keeps the old line instead of blinking off
			computing = false
		end)
	end
	-- how far you are from the remaining path (to know when to re-plan)
	local function offPath(rootPos)
		if not guidePts then
			return math.huge
		end
		local q = Vector3.new(rootPos.X, 0, rootPos.Z)
		local best = math.huge
		for i = math.max(1, guideFrom), #guidePts - 1 do
			local a = Vector3.new(guidePts[i].X, 0, guidePts[i].Z)
			local b = Vector3.new(guidePts[i + 1].X, 0, guidePts[i + 1].Z)
			local ab = b - a
			local t = ab.Magnitude > 0 and math.clamp((q - a):Dot(ab) / ab:Dot(ab), 0, 1) or 0
			best = math.min(best, (q - (a + ab * t)).Magnitude)
		end
		return best
	end
	-- draws the line from you along the remaining corners of the path
	local function drawGuide(rootPos, show)
		local list = {}
		if show and guidePts and #guidePts > 1 then
			-- step forward past corners you've reached (never backwards, so the line doesn't jump)
			local q = Vector3.new(rootPos.X, 0, rootPos.Z)
			while guideFrom < #guidePts do
				local nxt = guidePts[guideFrom + 1]
				local seg = Vector3.new(nxt.X, 0, nxt.Z) - Vector3.new(guidePts[guideFrom].X, 0, guidePts[guideFrom].Z)
				local toNext = Vector3.new(nxt.X, 0, nxt.Z) - q
				-- reached the next corner, or already past it along the segment
				if toNext.Magnitude < 3 or (seg.Magnitude > 0 and toNext:Dot(seg) < 0) then
					guideFrom += 1
				else
					break
				end
			end
			table.insert(list, Vector3.new(rootPos.X, rootPos.Y - LIFT - 0.4, rootPos.Z)) -- starts at your waist
			for i = guideFrom + 1, #guidePts do
				table.insert(list, guidePts[i])
			end
			if #list > 60 then
				for i = #list, 61, -1 do
					table.remove(list, i)
				end
			end
		end
		guideHolder.Parent = #list > 1 and workspace or nil
		for i, p in ipairs(list) do
			local a = guideAtts[i] or new("Attachment", { Parent = guideHolder })
			guideAtts[i] = a
			a.WorldPosition = p + Vector3.new(0, LIFT, 0)
		end
		-- glowing dots along the same path that draw ON TOP of everything (AlwaysOnTop billboards),
		-- so the route still shows through walls, fences and rocks (beams always get hidden by geometry)
		local n = 0
		if #list > 1 then
			local SPACING, MAXD = 2.6, 70
			local carry = 1.2 + (os.clock() * 4) % SPACING -- dots slowly march toward the goal
			for i = 1, #list - 1 do
				local a, b = list[i] + Vector3.new(0, LIFT, 0), list[i + 1] + Vector3.new(0, LIFT, 0)
				local len = (b - a).Magnitude
				local t = carry
				while t < len and n < MAXD do
					n += 1
					local d = guideDots[n]
					if not d then
						d = new("BillboardGui", {
							Size = UDim2.fromScale(0.75, 0.75),
							AlwaysOnTop = true,
							LightInfluence = 0,
							Adornee = guideHolder,
							Parent = player.PlayerGui,
						}, {
							new("Frame", {
								Size = UDim2.fromScale(1, 1),
								BackgroundColor3 = ARROW,
								BackgroundTransparency = 0.15,
							}, { round(), stroke(INK, 1.5, 0.3) }),
						})
						guideDots[n] = d
					end
					d.StudsOffsetWorldSpace = a + (b - a) * (t / len)
					d.Enabled = true
					t += SPACING
				end
				carry = t - len
			end
		end
		for i = n + 1, #guideDots do
			guideDots[i].Enabled = false
		end
		for i = 1, math.max(#guideBeams, #list - 1) do
			local b = guideBeams[i]
			if i < #list then
				b = b or guideBeam()
				guideBeams[i] = b
				b.Attachment0, b.Attachment1 = guideAtts[i], guideAtts[i + 1]
				b.Enabled = true
			elseif b then
				b.Enabled = false
			end
		end
	end
	-- the old straight beam is kept (always off) so nothing else breaks
	local beam = new("Beam", { Attachment1 = a1, Enabled = false })

	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local function myPen()
		return pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
	end
	local function target(kind)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if kind == "Nest" then
			local best, bd = nil, math.huge
			local st = workspace:FindFirstChild("Stages")
			local nests = st and st:FindFirstChild("Meadow") and st.Meadow:FindFirstChild("Nests")
			for _, n in ipairs(nests and nests:GetChildren() or {}) do
				if n:GetAttribute("HasEgg") then
					local p = n:GetPivot().Position
					local dd = root and (p - root.Position).Magnitude or -p.Z
					if dd < bd then
						best, bd = p, dd
					end
				end
			end
			return best, 6
		elseif kind == "Safe" then
			return Vector3.new(root and math.clamp(root.Position.X, -40, 40) or 0, 0.5, Config.SafeZoneZ + 4), 16
		elseif kind == "Pen" then
			local pen = myPen()
			local c = pen and pen:GetAttribute("Center")
			return c, 14
		elseif kind == "FloorEgg" then
			local pen = myPen()
			for _, m in ipairs(pen and pen:GetChildren() or {}) do
				if m.Name == "FloorEgg" then
					local a = m:FindFirstChild("EggAnchor")
					if a then
						return a.Position, 6
					end
				end
			end
			local c = pen and pen:GetAttribute("Center")
			return c, 10
		elseif kind == "Treadmill" then
			local pen = myPen()
			local t = pen and pen:FindFirstChild("Treadmill")
			local belt = t and t:FindFirstChild("Belt")
			return belt and belt.Position, 9
		end
	end

	-- ---------- overlays: welcome, NICE!, complete ----------
	local function shade()
		local s = new("TextButton", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = Color3.fromRGB(8, 8, 20),
			BackgroundTransparency = 1,
			Text = "",
			AutoButtonColor = false,
			ZIndex = 30,
			Parent = overlayGui,
		})
		TweenService:Create(s, TweenInfo.new(0.25), { BackgroundTransparency = 0.35 }):Play()
		return s
	end
	local function popIn(f)
		local sc = new("UIScale", { Scale = 0.4, Parent = f })
		TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		return sc
	end
	local function closeOverlay(s, f)
		local sc = f:FindFirstChildOfClass("UIScale")
		if sc then
			TweenService:Create(sc, TweenInfo.new(0.18), { Scale = 0 }):Play()
		end
		TweenService:Create(s, TweenInfo.new(0.2), { BackgroundTransparency = 1 }):Play()
		task.delay(0.22, function()
			s:Destroy()
		end)
	end
	local function modal(parent, w, h)
		-- UI v3: the night-timer look - dark see-through, soft fade at the left and right, no box outline
		return new("Frame", {
			Size = UDim2.fromOffset(w, h),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundColor3 = Color3.fromRGB(20, 22, 50),
			BorderSizePixel = 0,
			ZIndex = 31,
			Parent = parent,
		}, {
			corner(26),
			new("UIGradient", {
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0.7),
					NumberSequenceKeypoint.new(0.12, 0.3),
					NumberSequenceKeypoint.new(0.88, 0.3),
					NumberSequenceKeypoint.new(1, 0.7),
				}),
			}),
		})
	end

	local welcomed = false
	local function showWelcome()
		welcomed = true
		local s = shade()
		local f = modal(s, 700, 470)
		label({
			Size = UDim2.new(1, 0, 0, 24),
			Position = UDim2.fromOffset(0, 12),
			Text = "WELCOME TO",
			TextColor3 = Color3.fromRGB(255, 216, 77),
			ZIndex = 33,
			Parent = f,
		}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
		label({
			Size = UDim2.new(1, -220, 0, 54),
			Position = UDim2.fromOffset(110, 38),
			Text = "SURVIVE & HATCH!",
			ZIndex = 33,
			Parent = f,
		}, { new("UIStroke", { Color = INK, Thickness = 5 }) })
		AIIcons.new("egg", {
			Size = UDim2.fromOffset(80, 80),
			Position = UDim2.fromOffset(40, 22),
			Rotation = -12,
			ZIndex = 33,
			Parent = f,
		})
		AIIcons.new("chick", {
			Size = UDim2.fromOffset(80, 80),
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -40, 0, 22),
			Rotation = 10,
			ZIndex = 33,
			Parent = f,
		})
		local row = new("Frame", {
			Size = UDim2.new(1, -40, 0, 226),
			Position = UDim2.fromOffset(20, 116),
			BackgroundTransparency = 1,
			ZIndex = 32,
			Parent = f,
		}, {
			new("UIListLayout", {
				FillDirection = Enum.FillDirection.Horizontal,
				Padding = UDim.new(0, 16),
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
			}),
		})
		local how = {
			{
				"1",
				"egg",
				"STEAL AN EGG",
				"Run into a stage and grab an egg from a nest",
				Color3.fromRGB(122, 210, 110),
				Color3.fromRGB(47, 154, 68),
			},
			{
				"2",
				"shoe",
				"RUN BACK!",
				"A disaster chases you - reach the SAFE ZONE",
				Color3.fromRGB(255, 138, 91),
				Color3.fromRGB(217, 69, 44),
			},
			{
				"3",
				"chick",
				"HATCH PETS",
				"Hatch it in your pen and collect cash",
				Color3.fromRGB(183, 140, 255),
				Color3.fromRGB(106, 59, 208),
			},
		}
		for i, h in ipairs(how) do
			local c = new("Frame", {
				Size = UDim2.fromOffset(204, 226),
				BackgroundColor3 = WHITE,
				LayoutOrder = i,
				ZIndex = 32,
				Parent = row,
			}, { corner(22), stroke(INK, 4), grad(h[5], h[6], 90) })
			new("Frame", {
				Size = UDim2.fromOffset(120, 120),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 14),
				BackgroundColor3 = WHITE,
				BackgroundTransparency = 0.75,
				ZIndex = 33,
				Parent = c,
			}, { round() })
			AIIcons.new(h[2], {
				Size = UDim2.fromOffset(104, 104),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 22),
				ZIndex = 34,
				Parent = c,
			})
			local nb = new("Frame", {
				Size = UDim2.fromOffset(40, 40),
				Position = UDim2.fromOffset(10, 10),
				BackgroundColor3 = WHITE,
				ZIndex = 34,
				Parent = c,
			}, { round(), stroke(INK, 3) })
			label({
				Size = UDim2.fromScale(0.7, 0.7),
				Position = UDim2.fromScale(0.15, 0.15),
				Text = h[1],
				NoStroke = true,
				TextColor3 = h[6],
				ZIndex = 35,
				Parent = nb,
			})
			label({
				Size = UDim2.new(1, -14, 0, 28),
				Position = UDim2.fromOffset(7, 142),
				Text = h[3],
				ZIndex = 34,
				Parent = c,
			}, { new("UIStroke", { Color = INK, Thickness = 3 }) })
			label({
				Size = UDim2.new(1, -24, 0, 40),
				Position = UDim2.fromOffset(12, 174),
				Text = h[4],
				Font = BODY,
				NoStroke = true,
				TextWrapped = true,
				ZIndex = 34,
				Parent = c,
			})
			local sc = new("UIScale", { Scale = 0, Parent = c })
			task.delay(0.15 + i * 0.12, function()
				TweenService:Create(sc, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			end)
		end
		local go = button3D({
			Size = UDim2.fromOffset(300, 76),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 368),
			Color = Color3.fromRGB(70, 205, 100),
			Text = "LET'S GO!",
			Parent = f,
			ZIndex = 33,
			Radius = 18,
			OnClick = function()
				closeOverlay(s, f)
			end,
		})
		go.Label.ZIndex = 34
		local sk = new("TextButton", {
			Size = UDim2.fromOffset(120, 22),
			AnchorPoint = Vector2.new(1, 1),
			Position = UDim2.new(1, -20, 1, -14),
			BackgroundTransparency = 1,
			Text = "Skip tutorial",
			Font = BODY,
			TextScaled = true,
			TextColor3 = Color3.fromRGB(174, 182, 232),
			ZIndex = 33,
			Parent = f,
		})
		sk.Activated:Connect(function()
			closeOverlay(s, f)
			skipTutorial()
		end)
		popIn(f)
		SoundFX.Play("Whoosh")
	end

	local function niceBurst(color)
		local holder = new("Frame", {
			Size = UDim2.fromOffset(300, 160),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.36),
			BackgroundTransparency = 1,
			ZIndex = 30,
			Parent = overlayGui,
		})
		for k = 0, 2 do
			new("Frame", {
				Size = UDim2.fromOffset(130, 130),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				Rotation = k * 30,
				BackgroundColor3 = color,
				ZIndex = 30,
				Parent = holder,
			}, { corner(14), stroke(INK, 4) })
		end
		label({
			Size = UDim2.new(1, 0, 0, 60),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.fromScale(0, 0.5),
			Text = "✓ NICE!",
			ZIndex = 31,
			Parent = holder,
		}, { new("UIStroke", { Color = INK, Thickness = 6 }) })
		local sc = popIn(holder)
		SoundFX.Play("LevelUp")
		task.delay(1.1, function()
			TweenService:Create(sc, TweenInfo.new(0.2), { Scale = 0 }):Play()
			task.delay(0.22, function()
				holder:Destroy()
			end)
		end)
	end

	local function showComplete()
		local s = shade()
		local f = modal(s, 560, 380)
		local rays = new("Frame", {
			Size = UDim2.fromOffset(900, 900),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 90),
			BackgroundTransparency = 1,
			ZIndex = 31,
			Parent = f,
		})
		for k = 1, 7 do
			new("Frame", {
				Size = UDim2.new(1, 0, 0, 60),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				Rotation = k * (180 / 7),
				BackgroundColor3 = Color3.fromRGB(255, 216, 77),
				BackgroundTransparency = 0.9,
				BorderSizePixel = 0,
				ZIndex = 31,
				Parent = rays,
			})
		end
		AIIcons.new("trophy", {
			Size = UDim2.fromOffset(120, 120),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 18),
			ZIndex = 33,
			Parent = f,
		})
		label({
			Size = UDim2.new(1, -40, 0, 46),
			Position = UDim2.fromOffset(20, 146),
			Text = "TUTORIAL COMPLETE!",
			TextColor3 = Color3.fromRGB(255, 216, 77),
			ZIndex = 33,
			Parent = f,
		}, { new("UIStroke", { Color = INK, Thickness = 5 }) })
		label({
			Size = UDim2.new(1, -40, 0, 22),
			Position = UDim2.fromOffset(20, 198),
			Text = "You're ready to survive. Go hatch rarer pets!",
			Font = BODY,
			NoStroke = true,
			TextColor3 = SOFT,
			ZIndex = 33,
			Parent = f,
		})
		local rw = new("Frame", {
			Size = UDim2.new(1, -40, 0, 46),
			Position = UDim2.fromOffset(20, 234),
			BackgroundTransparency = 1,
			ZIndex = 32,
			Parent = f,
		}, {
			new("UIListLayout", {
				FillDirection = Enum.FillDirection.Horizontal,
				Padding = UDim.new(0, 12),
				HorizontalAlignment = Enum.HorizontalAlignment.Center,
			}),
		})
		for i, r in ipairs({
			{ "+$500", Color3.fromRGB(125, 255, 138), 170, "cash" },
			{ "Free Meadow Egg", Color3.fromRGB(255, 231, 168), 260, "egg" },
		}) do
			local p = new("Frame", {
				Size = UDim2.fromOffset(r[3], 46),
				BackgroundColor3 = INK,
				BackgroundTransparency = 0.5,
				LayoutOrder = i,
				ZIndex = 32,
				Parent = rw,
			}, { round() })
			AIIcons.new(
				r[4],
				{ Size = UDim2.fromOffset(50, 50), Position = UDim2.fromOffset(-4, -2), ZIndex = 34, Parent = p }
			)
			label({
				Size = UDim2.new(1, -60, 1, -14),
				Position = UDim2.fromOffset(50, 7),
				Text = r[1],
				TextColor3 = r[2],
				ZIndex = 33,
				Parent = p,
			})
		end
		local ok = button3D({
			Size = UDim2.fromOffset(260, 70),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 296),
			Color = Color3.fromRGB(70, 205, 100),
			Text = "AWESOME!",
			Parent = f,
			ZIndex = 33,
			Radius = 18,
			OnClick = function()
				closeOverlay(s, f)
			end,
		})
		ok.Label.ZIndex = 34
		popIn(f)
		SoundFX.Play("RevealRare")
		task.spawn(function()
			local t0 = os.clock()
			while f.Parent do
				rays.Rotation = (os.clock() - t0) * 20
				RunService.RenderStepped:Wait()
			end
		end)
	end
	player:GetAttributeChangedSignal("TutorialDone"):Connect(function()
		task.delay(0.6, showComplete)
	end)

	-- ---------- driver ----------
	local lastStep = nil
	-- the left menu (Shop / Index / Quests / Settings / Admin / Low Graphics) stays hidden during the
	-- tutorial and pops in once it's finished or skipped
	local menuScale = new("UIScale", { Parent = menu })
	menu.Visible = false
	local function setMenuShown(on)
		if menu.Visible == on then
			return
		end
		menu.Visible = on
		if on then
			menuScale.Scale = 0.3
			TweenService:Create(menuScale, TweenInfo.new(0.45, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
	end
	RunService.Heartbeat:Connect(function()
		local step = data and data.Tutorial or 99
		local s = STEPS[step]
		setMenuShown(data ~= nil and s == nil)
		-- pop-up notifications slide below the tutorial band while it is showing
		toastHolder.Position = UDim2.new(0.5, 0, 0, (s ~= nil and card.Visible) and 150 or 92)
		card.Visible = s ~= nil and openWindow == nil -- stays up while chased (RUN!! moves below it); windows hide it
		if not s then
			bb.Enabled, beam.Enabled = false, false
			ring.Parent = nil
			drawGuide(Vector3.zero, false)
			lastStep = step
			return
		end
		if step == 1 and not welcomed then
			showWelcome()
		end
		if step ~= lastStep then
			if lastStep and lastStep < step and STEPS[lastStep] then
				niceBurst(STEPS[lastStep].C1)
			end
			lastStep = step
			stepL.Text = "STEP " .. step .. " OF " .. #STEPS
			stepL.TextColor3 = s.C1
			titleL.Text = s.Title
			descL.Text = s.Text
			AIIcons.apply(badgeIcon, s.AI)
			AIIcons.apply(tagIcon, s.AI)
			glow.BackgroundColor3 = s.C1
			tagL.Text = s.Tag
			tagL.TextColor3 = s.C1
			for i, d in ipairs(dotF) do
				d.BackgroundColor3 = i <= step and s.C1 or Color3.fromRGB(60, 66, 100)
				d.Size = UDim2.fromOffset(i == step and 20 or 14, i == step and 20 or 14)
			end
			guidePts = nil
			lastCompute = 0
			cardScale.Scale = TUT_SCALE * 0.6
			TweenService:Create(cardScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = TUT_SCALE }):Play()
			badgeScale.Scale = 0.3
			TweenService:Create(badgeScale, TweenInfo.new(0.5, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
		local pos, radius = target(s.Target)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if pos and root then
			local t = os.clock()
			marker.Position = pos + Vector3.new(0, 7 + math.sin(t * 4) * 0.9, 0)
			marker.Parent = workspace
			bb.Enabled = true
			local dist = (root.Position - pos).Magnitude
			tagL.Text = s.Tag .. " • " .. math.floor(dist) .. "m"
			-- the ground ring pulses under the target
			local r = (radius or 8) * (1 + math.sin(t * 3) * 0.06)
			ring.Size = Vector3.new(0.3, r, r)
			ring.CFrame = CFrame.new(
				pos.X,
				(s.Target == "Safe" and 0.6 or (pos.Y - (s.Target == "Treadmill" and 0.5 or 0))) + 0.2,
				pos.Z
			) * CFrame.Angles(0, 0, math.rad(90))
			ring.Transparency = 0.45 + math.sin(t * 3) * 0.1
			ring.Parent = workspace
			-- walking-path guide line (re-planned every second, or right away when the goal moves)
			local goal = Vector3.new(pos.X, pos.Y, pos.Z)
			-- re-plan only when needed: no line yet, the goal moved, or you wandered off the line
			local need = guidePts == nil or (lastGoal and (lastGoal - goal).Magnitude > 4) or offPath(root.Position) > 8
			if not computing and need and os.clock() - lastCompute > 0.8 then
				recompute(root.Position, goal)
			end
			drawGuide(root.Position, dist > 14)
		else
			bb.Enabled, beam.Enabled = false, false
			ring.Parent = nil
			drawGuide(Vector3.zero, false)
		end
	end)
end)();

-- =====================================================================
-- PHONES: big buttons instead of the small "press E" prompts
-- (Take, Hatch!, Steal, Upgrade...) right above the hotbar
-- =====================================================================
(function()
	if not UserInputService.TouchEnabled then
		return
	end
	local PPS = game:GetService("ProximityPromptService")
	local holder = new("Frame", {
		Name = "BigPrompts",
		Size = UDim2.fromOffset(420, 90),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -186),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			Padding = UDim.new(0, 10),
		}),
	})
	local shown = {}
	local function colorFor(prompt)
		local a = prompt.ActionText
		if a == "Steal" then
			return RED
		end
		if a == "Take" or a == "Pick Up Egg" or a == "Hatch!" then
			return GREEN
		end
		return BLUE
	end
	PPS.PromptShown:Connect(function(prompt)
		if shown[prompt] then
			return
		end
		prompt.Style = Enum.ProximityPromptStyle.Custom
		local b = button3D({
			Size = UDim2.fromOffset(200, 82),
			Color = colorFor(prompt),
			Text = prompt.ActionText,
			Parent = holder,
			Radius = 14,
		})
		local sub = label({
			Size = UDim2.new(1, -10, 0, 18),
			Position = UDim2.new(0, 5, 1, -22),
			Text = prompt.ObjectText,
			Font = BODY,
			Parent = b.Face,
		})
		local bar = new("Frame", {
			Size = UDim2.new(0, 0, 0, 6),
			Position = UDim2.new(0, 6, 1, -8),
			BackgroundColor3 = WHITE,
			Parent = b.Face,
		}, { round() })
		local holding = false
		b.Face.InputBegan:Connect(function(input)
			if
				input.UserInputType == Enum.UserInputType.Touch
				or input.UserInputType == Enum.UserInputType.MouseButton1
			then
				holding = true
				prompt:InputHoldBegin()
				if prompt.HoldDuration > 0 then
					bar.Size = UDim2.new(0, 0, 0, 6)
					TweenService:Create(
						bar,
						TweenInfo.new(prompt.HoldDuration, Enum.EasingStyle.Linear),
						{ Size = UDim2.new(1, -12, 0, 6) }
					):Play()
				end
			end
		end)
		b.Face.InputEnded:Connect(function(input)
			if
				holding
				and (
					input.UserInputType == Enum.UserInputType.Touch
					or input.UserInputType == Enum.UserInputType.MouseButton1
				)
			then
				holding = false
				prompt:InputHoldEnd()
				bar.Size = UDim2.new(0, 0, 0, 6)
			end
		end)
		shown[prompt] = b
	end)
	PPS.PromptHidden:Connect(function(prompt)
		local b = shown[prompt]
		if b then
			b.Base:Destroy()
			shown[prompt] = nil
		end
	end)
end)()

SyncEvent:FireServer()

-- =====================================================================
-- "👟 X speed" on every nest: green when you're fast enough to outrun
-- that egg's disaster, red when you're not
-- =====================================================================
task.spawn(function()
	local stagesF = workspace:WaitForChild("Stages")
	while true do
		local mine = player:GetAttribute("Speed") or 0
		for _, sf in ipairs(stagesF:GetChildren()) do
			local nests = sf:FindFirstChild("Nests")
			if nests then
				for _, nest in ipairs(nests:GetChildren()) do
					local need = nest:GetAttribute("NeedSpeed")
					local lbl = need and nest:FindFirstChild("NeedLabel", true)
					if lbl then
						lbl.TextColor3 = mine >= need and Color3.fromRGB(120, 255, 130) or Color3.fromRGB(255, 95, 85)
					end
				end
			end
		end
		task.wait(0.5)
	end
end)
