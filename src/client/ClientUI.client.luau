-- =====================================================================
--  SURVIVE & HATCH! v17 - CLIENT UI  (StarterPlayer > StarterPlayerScripts > ClientUI)
--  HUD (speed, cash, diamonds, rank), menu buttons, windows (daily, quests,
--  codes, settings, potion shop, trails, ranks, fuse, admin), notifications
--  (egg hatching plays in the world: ClientFX "EggHatch").
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local GuiService = game:GetService("GuiService")
-- CONTROLLER: the last thing the player touched was a gamepad (hints switch to controller buttons)
local function usingPad()
	return string.sub(UserInputService:GetLastInputType().Name, 1, 7) == "Gamepad"
end
-- the button's name on THIS controller: Xbox (Y, RT, A, LB) or PlayStation (Triangle, R2, Cross, L1).
-- (Roblox reads both the same way - Triangle IS ButtonY - only the names on the hints differ)
-- (words, not symbols: the game's fonts have no triangle / cross glyphs)
local PS = { Y = "Triangle", A = "Cross", B = "Circle", X = "Square", RT = "R2", LT = "L2", RB = "R1", LB = "L1" }
local function isPlayStation()
	local ok, name = pcall(function()
		return UserInputService:GetStringForKeyCode(Enum.KeyCode.ButtonA)
	end)
	if ok and name == "ButtonCross" then
		return true
	end
	local ok2, img = pcall(function()
		return UserInputService:GetImageForKeyCode(Enum.KeyCode.ButtonA)
	end)
	return ok2
		and type(img) == "string"
		and (string.find(img, "PlayStation") or string.find(img, "PS4") or string.find(img, "PS5")) ~= nil
end
local function padKey(xbox)
	return isPlayStation() and (PS[xbox] or xbox) or xbox
end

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
local CodeFn = Remotes:WaitForChild("RedeemCode") :: RemoteFunction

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
	local busy = false -- one press at a time: a double-click can't buy/sell/fuse twice
	local function activate()
		if busy then
			return
		end
		face.Position = UDim2.fromOffset(3, 3)
		scale.Scale = 0.93
		TweenService:Create(scale, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = hovering and 1.07 or 1 })
			:Play()
		SoundFX.Play("Click")
		if props.OnClick then
			busy = true
			local t0 = os.clock()
			local ok, err = pcall(props.OnClick)
			if os.clock() - t0 < 0.3 then
				task.wait(0.3 - (os.clock() - t0))
			end
			busy = false
			if not ok then
				warn("[button] " .. tostring(err))
			end
		end
	end
	face.Activated:Connect(activate)
	-- (phones: an invisible bigger tap area behind it - the look stays the PC one, see UIKit.touchHit)
	require(ReplicatedStorage:WaitForChild("UIKit")).touchHit(base, face, activate, true)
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
	-- a pet with a PHOTO (PetIcons, tagged "Icon" by WIN.pet / petViewport / the hotbar + pets panel): the photo fills
	-- the frame instead of the live model (the model is kept, unparented, so callers can still move it about)
	local icon = model:GetAttribute("Icon")
	if icon then
		new("ImageLabel", {
			Name = "PetPhoto",
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Image = icon,
			ScaleType = Enum.ScaleType.Fit,
			Parent = vp,
		})
		return vp, cam, model
	end
	model.Parent = vp
	-- (aimed at the model's real middle, not its origin: big / off-centre models - the Index mythics - got
	-- cropped at the card edge)
	local bcf, ext = model:GetBoundingBox()
	local r = math.max(ext.X, ext.Y, ext.Z)
	local mid = bcf.Position
	cam.CFrame = CFrame.lookAt(mid + Vector3.new(-r * 1.1, r * 0.55, -r * 2.5), mid)
	return vp, cam, model
end

local PetIcons = require(ReplicatedStorage:WaitForChild("PetIcons"))
local MutSkin = require(ReplicatedStorage:WaitForChild("MutSkin"))
-- tag a pet model with its photo (if it has one): viewport() then shows the photo
local function withIcon(m, def)
	local id = def and PetIcons[def.Name]
	if id then
		m:SetAttribute("Icon", id)
	end
	return m
end
local function petViewport(def, parent, props)
	return viewport(withIcon(PetModels.Build(def, 1), def), parent, props)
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
-- the OLD HUD pieces (HUD v4 in HUD.client.luau replaced them) never show, not even for a moment:
-- they're only destroyed at the very end of this script, and a slow start (a remote still loading)
-- used to leave them on screen on top of the new HUD
local OLD_HUD = { HUD = true, TopRight = true, Menu = true, PanelButtons = true, NightTimer = true }
gui.ChildAdded:Connect(function(c)
	if OLD_HUD[c.Name] and c:IsA("GuiObject") then
		c.Visible = false
		c:GetPropertyChangedSignal("Visible"):Connect(function()
			c.Visible = false
		end)
	end
end)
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
	-- phones: the PC layout, just smaller - but measured against a smaller reference on touch screens, so a
	-- landscape phone's HUD isn't shrunk to half size (UIKit.uiScaleFor: the one formula, uicheck uses it too)
	local s = require(ReplicatedStorage:WaitForChild("UIKit")).uiScaleFor(vp.X, vp.Y, UserInputService.TouchEnabled)
	uiScale.Scale = s
	overlayScale.Scale = s
end
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(rescale)
rescale()

-- =====================================================================
-- Toast notifications (right side)
-- =====================================================================
local toastHolder = new("Frame", {
	Size = UDim2.fromOffset(700, 300),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 140),
	BackgroundTransparency = 1,
	Parent = gui,
}, {
	new("UIListLayout", {
		Padding = UDim.new(0, 6),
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
-- notifications (new look, like the announcements): bold text with a thick black outline, no card,
-- coloured by kind, they pop in under the top of the screen and fade out
local TOAST_FONT = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
local TOAST_TOP = 140
-- (an announcement line sits at the top too: toasts slide down under it while it shows)
local ANN_TOP = 95 -- (the height of the raid GO! button; during a raid it drops below the raid bar)
RunService.Heartbeat:Connect(function()
	-- the big messages at the top share one stack, so they never cover each other:
	-- "ALL EGGS RESET!" banner -> the announcement line -> toasts
	local top = gui.AbsolutePosition.Y
	-- (Absolute sizes are screen pixels, but the offsets here are before the UIScale: convert back,
	-- or on any screen smaller than 1280x760 the toasts slide up into the line above them)
	local px = math.max(uiScale.Scale, 0.01)
	local below = 0 -- (offset just under whatever is showing above)
	local banner = gui:FindFirstChild("ResetBanner")
	if banner and banner.Visible then
		below = (banner.AbsolutePosition.Y - top + banner.AbsoluteSize.Y) / px + 8
	end
	-- the HUD's raid bar (boss HP, GO!, your HP) sits at the top during a raid: stack under it
	local hud = player:FindFirstChild("PlayerGui") and player.PlayerGui:FindFirstChild("HUD4")
	local raidBar = hud and hud:FindFirstChild("RaidBar", true)
	if raidBar and raidBar:IsA("GuiObject") and raidBar.Visible then
		local bottom = raidBar.AbsolutePosition.Y + raidBar.AbsoluteSize.Y
		for _, c in ipairs(raidBar:GetChildren()) do
			if c:IsA("GuiObject") and c.Visible then
				bottom = math.max(bottom, c.AbsolutePosition.Y + c.AbsoluteSize.Y)
			end
		end
		below = math.max(below, (bottom - top) / px + 10)
	end
	-- the tutorial's banner uses the announcement's spot: an announcement goes under it
	local tutGui = player:FindFirstChild("PlayerGui") and player.PlayerGui:FindFirstChild("Tutorial")
	local tutBand = tutGui and tutGui.Enabled and tutGui:FindFirstChild("Banner")
	if tutBand and tutBand.Visible then
		below = math.max(below, (tutBand.AbsolutePosition.Y + tutBand.AbsoluteSize.Y - top) / px + 8)
	end
	local ann = gui:FindFirstChild("Announcement")
	if ann then
		local want = math.max(ANN_TOP, below)
		if ann.Position.Y.Offset ~= want then
			ann.Position = UDim2.new(0.5, 0, 0, want)
		end
		if ann.Visible then
			below = math.max(below, want + ann.AbsoluteSize.Y / px + 10)
		end
	end
	-- the "Meadow" stage card (20% down the screen): under anything above it, and the toasts under it
	local card = gui:FindFirstChild("EnteringCard")
	if card then
		local half = card.Size.Y.Offset / 2
		local want = math.max(gui.AbsoluteSize.Y / px * 0.2, below + half + 6)
		if math.abs(card.Position.Y.Offset - want) > 0.5 or card.Position.Y.Scale ~= 0 then
			card.Position = UDim2.new(0.5, 0, 0, want)
		end
		if card.Visible then
			below = math.max(below, want + half + 8)
		end
	end
	local y = math.max(TOAST_TOP, below)
	local cur = toastHolder.Position.Y.Offset
	if math.abs(cur - y) > 0.5 then
		toastHolder.Position = UDim2.new(0.5, 0, 0, cur + (y - cur) * 0.25)
	end
end)
local function toast(msg, kind)
	local k = KIND[kind] or KIND.info
	msg = tostring(msg)
	-- the same message again: bump the one already showing ("x2") instead of stacking another
	for _, c in ipairs(toastHolder:GetChildren()) do
		if
			c:IsA("TextLabel")
			and c:GetAttribute("Msg") == msg
			and c.TextTransparency < 0.5
			and os.clock() < (c:GetAttribute("Until") or 0) - 0.25 -- (not one that's already fading out)
		then
			local n = (c:GetAttribute("Count") or 1) + 1
			c:SetAttribute("Count", n)
			c:SetAttribute("Until", os.clock() + 3.6)
			c.Text = msg .. "  x" .. n
			local sc0 = c:FindFirstChildOfClass("UIScale")
			if sc0 then
				sc0.Scale = 1.15
				TweenService:Create(sc0, TweenInfo.new(0.2, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			end
			return
		end
	end
	toastN += 1
	local l = new("TextLabel", {
		Size = UDim2.new(1, 0, 0, 30),
		AutomaticSize = Enum.AutomaticSize.Y,
		BackgroundTransparency = 1,
		FontFace = TOAST_FONT,
		-- (owner 2026-10-29, on a phone: the toasts filled the middle of the screen - smaller there)
		TextSize = (UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled) and 17 or 26,
		TextWrapped = true,
		TextColor3 = k[1],
		Text = msg,
		LayoutOrder = toastN,
		Parent = toastHolder,
	})
	l:SetAttribute("Msg", msg)
	l:SetAttribute("Until", os.clock() + 3.6)
	local st = new("UIStroke", { Color = INK, Thickness = 3, Parent = l })
	local sc = new("UIScale", { Scale = 0.6, Parent = l })
	TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	task.spawn(function()
		while l.Parent and os.clock() < (l:GetAttribute("Until") or 0) do
			task.wait(0.2)
		end
		if not l.Parent then
			return
		end
		local ti = TweenInfo.new(0.5)
		TweenService:Create(l, ti, { TextTransparency = 1 }):Play()
		TweenService:Create(st, ti, { Transparency = 1 }):Play()
		task.wait(0.5)
		l:Destroy()
	end)
	local kids = {}
	for _, c in ipairs(toastHolder:GetChildren()) do
		if c:IsA("TextLabel") then
			table.insert(kids, c)
		end
	end
	table.sort(kids, function(a, b)
		return a.LayoutOrder < b.LayoutOrder
	end)
	while #kids > 3 do -- at most three at once: the oldest goes
		table.remove(kids, 1):Destroy()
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
	speedValue.Text = F(Config.ShowSpeed(v or 0, player:GetAttribute("Rebirths")))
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

-- (the old top bar - diamonds + rank chip - is gone: it never showed, and ranks are removed)

-- =====================================================================
-- Windows
-- =====================================================================
local windows = {}
local openWindow = nil
local refreshers = {}
local UIKit = require(ReplicatedStorage:WaitForChild("UIKit"))
local ShopArt = require(ReplicatedStorage:WaitForChild("ShopArt"))
local V5 = require(ReplicatedStorage:WaitForChild("ShopV5Art"))
local ShopIcons = require(ReplicatedStorage:WaitForChild("ShopIcons")) -- (block-built icons: game passes only)
UIKit.RAYS = V5.RAYS
UIKit.glyph = ShopArt.new
local HUDArt = require(ReplicatedStorage:WaitForChild("HUDArt"))
UIKit.extraArt = function(img, name)
	if ShopArt.CELLS[name] then
		ShopArt.apply(img, name)
		return true
	elseif HUDArt.CELLS[name] or HUDArt.SINGLE[name] then
		HUDArt.apply(img, name)
		return true
	end
	return false
end
UIKit.robuxArt = function(parent)
	icon("robux", { Size = UDim2.fromScale(1, 1), Parent = parent })
end
-- emoji -> painted AI art name (side tabs and title icons)
local function artFor(emoji)
	if ShopArt.CELLS[emoji] or HUDArt.CELLS[emoji] or HUDArt.SINGLE[emoji] then
		return emoji
	end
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
	}, { new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }) }) -- (6 touched on phones)
	local w = { Frame = f, Body = body, Scale = sc, Side = side, Title = titleL, Bar = bar }
	function w.Fit() -- (phones: grow the window to fill the screen; 1 on bigger screens)
		local vp = workspace.CurrentCamera.ViewportSize
		return UIKit.windowFit(vp.X, vp.Y, uiScale.Scale, f.Size.X.Offset, f.Size.Y.Offset)
	end
	local closeB
	closeB = UIKit.closeButton(top, 52, function()
		if openWindow == title then
			openWindow = nil
		end
		TweenService:Create(sc, TweenInfo.new(0.14, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Scale = 0.6 })
			:Play()
		task.delay(0.14, function()
			if openWindow ~= title then
				f.Visible = false
			end
			sc.Scale = w.Fit()
		end)
	end)
	closeB.Holder.Position = UDim2.new(1, -10, 0.5, 0)
	local tabs = {}
	function w.AddTab(key, tabIcon, text, order, onClick)
		local isImage = string.sub(tabIcon, 1, 13) == "rbxassetid://" -- (a model photo, e.g. the Gear tabs)
		local t = UIKit.sideTab(side, isImage and tabIcon or artFor(tabIcon) or "star", text, order, function()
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
		if GuiService.SelectedObject and GuiService.SelectedObject:IsDescendantOf(w.Frame) then
			GuiService.SelectedObject = nil
		end
	else
		w.Frame.Visible = true
		openWindow = name
		gui:SetAttribute("WindowOpen", name)
		-- pop in (UI v3)
		local fit = w.Fit()
		-- (phones get the exact PC window, just smaller: no bigger phone text / buttons - owner's call)
		w.Scale.Scale = 0.55 * fit
		TweenService:Create(w.Scale, TweenInfo.new(0.32, Enum.EasingStyle.Back), { Scale = fit }):Play()
		w.Frame.Position = UDim2.fromScale(0.5, 0.56)
		TweenService
			:Create(w.Frame, TweenInfo.new(0.22, Enum.EasingStyle.Quad), { Position = UDim2.fromScale(0.5, 0.52) })
			:Play()
		SoundFX.Play("WindowOpen")
		if refreshers[name] then
			refreshers[name]()
		end
		-- (controller: the first button lights up so the stick / D-pad can move around the window)
		if usingPad() then
			task.delay(0.35, function()
				if not w.Frame.Visible then
					return
				end
				local best, by
				for _, d in ipairs(w.Frame:GetDescendants()) do
					if d:IsA("GuiButton") and d.Selectable and d.Visible and d.AbsoluteSize.X > 20 then
						local y = d.AbsolutePosition.Y + d.AbsolutePosition.X * 0.001
						if (not by or y < by) and d.Name ~= "Close" and not d:FindFirstAncestor("Close") then -- (not the X)
							best, by = d, y
						end
					end
				end
				GuiService.SelectedObject = best
			end)
		end
	end
end
-- (Studio test hook: player.SH_OpenWindow:Invoke(name) opens a window like its button does - for the UI sweep)
if game:GetService("RunService"):IsStudio() then
	local bf = Instance.new("BindableFunction")
	bf.Name = "SH_OpenWindow"
	bf.OnInvoke = function(name)
		if name == nil then
			for n, w in pairs(windows) do
				if w.Frame.Visible then
					toggleWindow(n)
				end
			end
			return true
		end
		if not windows[name] then
			local list = {}
			for n in pairs(windows) do
				table.insert(list, n)
			end
			return "no window " .. tostring(name) .. "; have: " .. table.concat(list, ", ")
		end
		if not windows[name].Frame.Visible then
			toggleWindow(name)
		end
		return true
	end
	bf.Parent = Players.LocalPlayer
end
-- CONTROLLER: B closes the open window; the D-pad opens Shop (up), Index (left), Rebirth (right)
-- (only while nothing in a window is selected: then the D-pad moves the selection instead)
UserInputService.InputBegan:Connect(function(input)
	local k = input.KeyCode
	if k == Enum.KeyCode.ButtonB and openWindow then
		toggleWindow(openWindow)
	elseif not GuiService.SelectedObject and not UserInputService:GetFocusedTextBox() then
		if k == Enum.KeyCode.DPadUp then
			gui:SetAttribute("OpenStoreAt", "Featured")
		elseif k == Enum.KeyCode.DPadLeft and windows["Index"] then
			toggleWindow("Index")
		elseif k == Enum.KeyCode.DPadRight and windows["Rebirth"] then
			toggleWindow("Rebirth")
		end
	end
end)
-- HUD v4 (HUD.client.luau) opens windows through an attribute on this gui
gui:GetAttributeChangedSignal("ToggleWindow"):Connect(function()
	local n = gui:GetAttribute("ToggleWindow")
	if n then
		gui:SetAttribute("ToggleWindow", nil)
		if windows[n] then
			toggleWindow(n)
		end
	end
end)
-- ---------------------------------------------------------------
-- SETTINGS window (HUD: the ⚙️ button; owner: "this setting button menu needs a redisng" -> mockup approved): a row
-- per setting - icon, name, what it does, and an OFF / ON pill (green = on). Graphics is the old Low / High (SetGfx);
-- the rest are saved with your data (SetSetting -> the "Set_<key>" attribute, nil/true = on).
-- ---------------------------------------------------------------
do
	local SettingEvent = Remotes:WaitForChild("SetSetting", 20)
	local w = makeWindow("Settings", "⚙️", Color3.fromRGB(74, 107, 216), UDim2.fromOffset(580, 620)) -- (tall enough for all 6 rows - the last one was cut off)
	local list = new("Frame", {
		Size = UDim2.new(1, -24, 1, -16),
		Position = UDim2.fromOffset(12, 8),
		BackgroundTransparency = 1,
		Parent = w.Body,
	}, { new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }) })
	local ROWS = {
		{ "Gfx", "🖼️", "Graphics", "Low = smoother on weak phones", "Low", "High" },
		{ "Music", "🎵", "Music", "Background music", "Off", "On" },
		{ "Sfx", "🔊", "Sound effects", "Hits, steps, eggs", "Off", "On" },
		{ "PetTags", "🏷️", "Pet labels", "Rarity + cash over pets", "Off", "On" },
		{ "Shake", "📳", "Camera shake", "Shake on big hits", "Off", "On" },
		{ "OtherPets", "🐾", "Other players' pets", "Hide them for more FPS", "Hide", "Show" },
	}
	local function isOn(key)
		if key == "Gfx" then
			return player:GetAttribute("LowGraphics") ~= true
		end
		return player:GetAttribute("Set_" .. key) ~= false
	end
	local function set(key, on)
		if key == "Gfx" then
			player:SetAttribute("LowGraphics", not on)
			local ev = Remotes:FindFirstChild("SetGfx")
			if ev then
				ev:FireServer(on and "High" or "Low")
			end
		else
			player:SetAttribute("Set_" .. key, on) -- (at once here; the server saves it)
			if SettingEvent then
				SettingEvent:FireServer(key, on)
			end
		end
		SoundFX.Play("Click")
	end
	local draws = {}
	for i, r in ipairs(ROWS) do
		local key = r[1]
		local row = new("Frame", {
			Size = UDim2.new(1, 0, 0, 66),
			BackgroundColor3 = Color3.fromRGB(47, 44, 60),
			LayoutOrder = i,
			Parent = list,
		}, { UIKit.corner(12), UIKit.border(UIKit.INK, 3) })
		label({
			Size = UDim2.fromOffset(44, 44),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 12, 0.5, 0),
			Text = r[2],
			NoStroke = true,
			Parent = row,
		})
		label({
			Size = UDim2.new(1, -276, 0, 28),
			Position = UDim2.fromOffset(66, 8),
			Text = r[3],
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = row,
		})
		label({
			Size = UDim2.new(1, -276, 0, 18),
			Position = UDim2.fromOffset(66, 38),
			Text = r[4],
			Font = BODY,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = Color3.fromRGB(184, 180, 204),
			NoStroke = true,
			Parent = row,
		})
		-- the OFF / ON pill
		local pill = new("Frame", {
			Size = UDim2.fromOffset(190, 46),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -12, 0.5, 0),
			BackgroundColor3 = Color3.fromRGB(28, 26, 38),
			Parent = row,
		}, { UIKit.corner(10), UIKit.border(UIKit.INK, 3) })
		local halves = {}
		for j = 1, 2 do
			local b = new("TextButton", {
				Size = UDim2.new(0.5, 0, 1, 0),
				Position = UDim2.fromScale((j - 1) * 0.5, 0),
				BackgroundColor3 = Color3.fromRGB(28, 26, 38),
				AutoButtonColor = false,
				Text = "",
				Parent = pill,
			}, { UIKit.corner(8) })
			-- (a capped size + margin: scaled to the full half it touched the pill's edges)
			local t = label({
				Size = UDim2.new(1, -16, 1, -14),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				Text = r[4 + j],
				Parent = b,
			}, { new("UITextSizeConstraint", { MaxTextSize = 22 }) })
			b.Activated:Connect(function()
				if isOn(key) ~= (j == 2) then
					set(key, j == 2)
					draws[key]()
				end
			end)
			halves[j] = { B = b, T = t }
		end
		draws[key] = function()
			local on = isOn(key)
			for j, h in ipairs(halves) do
				local lit = (j == 2) == on
				h.B.BackgroundColor3 = lit and (j == 2 and Color3.fromRGB(63, 191, 90) or Color3.fromRGB(224, 86, 62))
					or Color3.fromRGB(28, 26, 38)
				h.T.TextColor3 = lit and Color3.new(1, 1, 1) or Color3.fromRGB(141, 137, 163)
			end
		end
		draws[key]()
		local attr = key == "Gfx" and "LowGraphics" or ("Set_" .. key)
		player:GetAttributeChangedSignal(attr):Connect(draws[key])
	end
	-- MUSIC + SOUND EFFECTS: their sound groups (SoundFX) go silent when switched off
	local SoundService = game:GetService("SoundService")
	local function applySound()
		for key, grp in pairs({ Music = "Music", Sfx = "SFX" }) do
			local g = SoundService:FindFirstChild(grp)
			if g and g:IsA("SoundGroup") then
				g.Volume = isOn(key) and 1 or 0
			end
		end
	end
	player:GetAttributeChangedSignal("Set_Music"):Connect(applySound)
	player:GetAttributeChangedSignal("Set_Sfx"):Connect(applySound)
	task.delay(2, applySound) -- (once SoundFX has made its groups)
	applySound()
end
-- ---------------------------------------------------------------
-- REBIRTH window (HUD: the purple Rebirth pill under Index)
-- ---------------------------------------------------------------
do
	-- REBIRTH v4 (owner, 2026-10-25: "same with the rebirth page and the rebirth celebration" - make it look like the
	-- rebuilt Pet Index v6): olive body, dark INK-bordered panels, a white diamond card, a green studded Rewards box,
	-- chunky UIKit buttons and rarity-style tiles; no emoji: the boosts use the HUD's own cash + speed pictures.
	-- The big picture is what the next rebirth UNLOCKS (owner: "it says unlock reborn trail and theres a egg there"):
	-- a trail's card photo, or a name tag with your name in its colours.
	-- The rebirth itself (HOLD the button, the remote, every number) is unchanged.
	local RebirthFn = Remotes:WaitForChild("Rebirth", 20)
	local TITLE_PURPLE = Color3.fromRGB(196, 66, 238) -- (the Index's title bar)
	local OLIVE = Color3.fromRGB(54, 66, 30) -- (the Index's olive)
	local PANEL = Color3.fromRGB(34, 42, 18)
	local DIAMOND = "rbxassetid://101285322894511" -- (the Index's white diamond lattice)
	local SKYC = Color3.fromRGB(40, 160, 245)
	local LIME = Color3.fromRGB(64, 196, 54)
	local YELLOW = Color3.fromRGB(255, 222, 46)
	local PURPLE_HI = Color3.fromRGB(195, 140, 255)
	local PURPLE_LO = Color3.fromRGB(122, 59, 232)
	local GREY_BTN = Color3.fromRGB(112, 116, 132)
	local INKK = UIKit.INK
	local w = makeWindow("Rebirth", "♻️", TITLE_PURPLE, UDim2.fromOffset(800, 600))
	w.Frame.BackgroundColor3 = OLIVE
	-- see-through body like the Index (owner: "make rebirth the same too"): the game shows faintly behind
	w.Frame.BackgroundTransparency = 0.18
	do
		local inset = w.Frame:FindFirstChild("Inset")
		if inset then
			inset.BackgroundColor3 = PANEL
			inset.BackgroundTransparency = 0.45
		end
	end
	local B = w.Body -- (768 x 506)
	local function pct(x)
		return math.floor((x - 1) * 100 + 0.5)
	end
	-- "Gold ♻️ name tag" -> "Gold name tag" (no emoji on the UI)
	local function clean(text)
		return (string.gsub(string.gsub(text, "♻️", ""), "%s+", " "))
	end
	local function diamonds(parent, color, transparency, z)
		return new("ImageLabel", {
			Name = "Diamonds",
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Image = DIAMOND,
			ImageColor3 = color,
			ImageTransparency = transparency,
			ScaleType = Enum.ScaleType.Tile,
			TileSize = UDim2.fromOffset(44, 44),
			ZIndex = z or 1,
			Parent = parent,
		}, { UIKit.corner() })
	end
	local function txt(props)
		local dark = props.Dark
		props.Dark = nil
		local t = UIKit.text(props)
		if dark then -- (dark words on the white card: a white outline)
			t:FindFirstChildOfClass("UIStroke").Color = WHITE
		end
		return t
	end

	-- the boost pictures: the HUD's own speed shoe + cash stack (owner: "just use this one"), so they match the HUD
	local ICONS = {
		cash = ShopArt.TABS.Money,
		shoe = "rbxassetid://74673976919823", -- (HUD.client.luau SpeedIcon)
	}
	local function icon(key, parent, props)
		local i = new("ImageLabel", {
			Name = "Icon",
			BackgroundTransparency = 1,
			Image = ICONS[key],
			ScaleType = Enum.ScaleType.Fit,
			Parent = parent,
		})
		for k, v in pairs(props) do
			(i :: any)[k] = v
		end
		return i
	end

	-- ---------------------------------------------------------------- shared pieces (window + celebration)
	-- a boost tile: rarity-style gradient + diamonds, the HUD picture on the left, "+50%" and "CASH FOREVER" beside it
	local function boostTile(parent, size, pos, color, key, sub, z)
		z = z or 1
		local t = new("Frame", {
			Name = "Boost_" .. key,
			Size = size,
			Position = pos,
			BackgroundColor3 = WHITE,
			ZIndex = z,
			Parent = parent,
		}, { UIKit.corner(), UIKit.border(INKK, 3), UIKit.grad(UIKit.lighten(color, 0.2), UIKit.darken(color, 0.25)) })
		diamonds(t, WHITE, 0.84, z)
		local h = size.Y.Offset
		icon(key, t, {
			Size = UDim2.fromOffset(h + 6, h + 6),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 2, 0.5, 0),
			ZIndex = z + 1,
		})
		local big = txt({
			Name = "Big",
			Size = UDim2.new(1, -(h + 16), 0.5, 0),
			Position = UDim2.new(0, h + 8, 0.08, 0),
			TextXAlignment = Enum.TextXAlignment.Left,
			Text = "",
			ZIndex = z + 1,
			Parent = t,
		})
		txt({
			Name = "Sub",
			Size = UDim2.new(1, -(h + 16), 0.26, 0),
			Position = UDim2.new(0, h + 10, 0.6, 0),
			TextXAlignment = Enum.TextXAlignment.Left,
			Text = sub,
			ZIndex = z + 1,
			Parent = t,
		})
		return big, t
	end
	-- what a reward looks like: a trail shows its card photo, a name tag shows YOUR name in that tag's colours
	local function trailOf(text)
		local first = string.match(text, "^(%a+)")
		for _, tr in ipairs(Config.Trails or {}) do
			if tr.Key == first and string.find(string.lower(text), "trail") then
				return tr
			end
		end
		return nil
	end
	local RAINBOW = {
		Color3.fromRGB(255, 80, 80),
		Color3.fromRGB(255, 200, 50),
		Color3.fromRGB(90, 230, 110),
		Color3.fromRGB(70, 170, 255),
		Color3.fromRGB(200, 90, 255),
	}
	local function seq(colors)
		local kp = {}
		for i, c in ipairs(colors) do
			table.insert(kp, ColorSequenceKeypoint.new((i - 1) / (#colors - 1), c))
		end
		return ColorSequence.new(kp)
	end
	local function rewardColors(text)
		local tr = trailOf(text)
		if tr then
			return { tr.C1, tr.C2 }
		end
		if string.find(string.lower(text), "rainbow") then
			return RAINBOW
		end
		return { Color3.fromRGB(255, 240, 120), Color3.fromRGB(255, 150, 20) } -- (gold)
	end
	-- the reward's picture, filling `parent`
	local function rewardArt(parent, text, z, compact)
		local tr = trailOf(text)
		if tr and tr.Image then
			return new("ImageLabel", {
				Name = "Art",
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				Image = tr.Image,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = z,
				Parent = parent,
			})
		end
		-- a name tag: a dark pill with your name in gold / rainbow
		local tag = new("Frame", {
			Name = "Art",
			-- (on a small tile it sits full width under the number badge, big enough to read on a phone)
			Size = compact and UDim2.fromScale(0.98, 0.42) or UDim2.fromScale(0.92, 0.56),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = compact and UDim2.fromScale(0.5, 0.74) or UDim2.fromScale(0.5, 0.5),
			BackgroundColor3 = Color3.fromRGB(24, 22, 34),
			BackgroundTransparency = 0.15,
			ZIndex = z,
			Parent = parent,
		}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), UIKit.border(INKK, 2) })
		local name = txt({
			Size = UDim2.new(1, -12, 0.8, 0),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Text = player.DisplayName,
			ZIndex = z + 1,
			Parent = tag,
		})
		local c = rewardColors(text)
		new("UIGradient", { Color = seq(#c > 1 and c or { c[1], c[1] }), Rotation = #c > 2 and 0 or 90, Parent = name })
		return tag
	end
	-- a reward tile: gradient + diamonds, the picture, its name, a number badge in the corner (#1 / ✔)
	local function rewardTile(parent, size, pos, rw, z)
		z = z or 1
		local c = rewardColors(rw.Text)
		local t = new("Frame", {
			Name = "Reward" .. rw.At,
			Size = size,
			Position = pos,
			BackgroundColor3 = WHITE,
			ZIndex = z,
			Parent = parent,
		}, { UIKit.corner(), UIKit.border(INKK, 3) })
		new("UIGradient", {
			Color = seq({ UIKit.darken(c[1], 0.15), UIKit.darken(c[#c], 0.35) }),
			Rotation = 90,
			Parent = t,
		})
		diamonds(t, WHITE, 0.84, z)
		local art = new("Frame", {
			Size = UDim2.new(1, -8, 1, -32),
			Position = UDim2.fromOffset(4, 4),
			BackgroundTransparency = 1,
			ZIndex = z + 1,
			Parent = t,
		})
		rewardArt(art, rw.Text, z + 1, true)
		txt({
			Name = "Name",
			Size = UDim2.new(1, -12, 0, 24),
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, -6),
			Text = string.match(clean(rw.Text), "^(%a+)") or clean(rw.Text), -- (the picture shows trail / tag)
			ZIndex = z + 2,
			Parent = t,
		})
		local badge = new("Frame", {
			Name = "Badge",
			Size = UDim2.fromOffset(36, 36),
			Position = UDim2.fromOffset(5, 5),
			BackgroundColor3 = PURPLE_LO,
			ZIndex = z + 3,
			Parent = t,
		}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), UIKit.border(INKK, 3) })
		local num = txt({
			Size = UDim2.fromScale(0.8, 0.72),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Text = tostring(rw.At),
			ZIndex = z + 4,
			Parent = badge,
		})
		return t, badge, num
	end

	-- ---------------------------------------------------------------- LEFT: the hero (the next unlock, "REBIRTH #1")
	local LEFT_W, RIGHT_W = 448, 308
	local HERO_H = 290
	local hero = new("Frame", {
		Name = "Hero",
		Size = UDim2.fromOffset(LEFT_W, HERO_H),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.35, -- (see-through, like the Index's left panel)
		ClipsDescendants = true,
		Parent = B,
	}, { UIKit.corner(), UIKit.border(INKK, 3), UIKit.grad(Color3.fromRGB(92, 40, 168), Color3.fromRGB(30, 14, 58)) })
	UIKit.studs(hero, 0.9, 22)
	local artC = UDim2.new(0.5, 0, 0, 108)
	new("Frame", { -- the soft glow behind the picture
		Size = UDim2.fromOffset(300, 300),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = artC,
		BackgroundColor3 = Color3.fromRGB(240, 215, 255),
		BackgroundTransparency = 0,
		Parent = hero,
	}, {
		new("UICorner", { CornerRadius = UDim.new(1, 0) }),
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.15),
				NumberSequenceKeypoint.new(0.45, 0.55),
				NumberSequenceKeypoint.new(1, 1),
			}),
			Rotation = 90,
		}),
	})
	local rays = UIKit.rays(hero, artC, 1.6, Color3.fromRGB(240, 220, 255), 1)
	rays.ImageTransparency = 0.7
	-- the big picture: what the next rebirth unlocks (filled in by the refresher)
	local heroArt = new("Frame", {
		Name = "HeroArt",
		Size = UDim2.fromOffset(240, 160),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = artC,
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = hero,
	})
	local heroKey
	local title = txt({
		Name = "RebirthTitle",
		Size = UDim2.fromOffset(400, 46),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 196),
		Text = "",
		TextColor3 = YELLOW,
		ZIndex = 3,
		Parent = hero,
	})
	local goldGrad = UIKit.grad(Color3.fromRGB(255, 226, 80), Color3.fromRGB(240, 150, 20))
	local unlock = new("Frame", {
		Name = "Unlock",
		Size = UDim2.fromOffset(396, 36),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 246),
		BackgroundColor3 = WHITE,
		ZIndex = 3,
		Parent = hero,
	}, { UIKit.corner(), UIKit.border(INKK, 3), goldGrad })
	diamonds(unlock, WHITE, 0.8, 3)
	local unlockText = txt({
		Size = UDim2.new(1, -20, 0, 24),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Text = "",
		ZIndex = 4,
		Parent = unlock,
	})

	-- ---------------------------------------------------------------- the speed bar
	local barBack = new("Frame", {
		Name = "SpeedBar",
		Size = UDim2.fromOffset(LEFT_W, 42),
		Position = UDim2.fromOffset(0, HERO_H + 12),
		BackgroundColor3 = Color3.fromRGB(13, 14, 20),
		BackgroundTransparency = 0.35,
		Parent = B,
	}, { UIKit.corner(), UIKit.border(INKK, 3) })
	local fill = new("Frame", {
		Size = UDim2.fromScale(0.05, 1),
		BackgroundColor3 = WHITE,
		Parent = barBack,
	}, { UIKit.corner(), UIKit.grad(PURPLE_HI, PURPLE_LO) })
	diamonds(fill, WHITE, 0.82, 1)
	local glow = new("UIStroke", {
		Color = Color3.fromRGB(220, 150, 255),
		Thickness = 3,
		Transparency = 1,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
		Parent = fill,
	})
	local barText = txt({
		Size = UDim2.new(1, -40, 0, 26),
		Position = UDim2.fromOffset(20, 8),
		Text = "",
		ZIndex = 3,
		Parent = barBack,
	})

	-- ---------------------------------------------------------------- ONE big button (still HOLD to rebirth)
	local BTN_Y = HERO_H + 62
	local hold = UIKit.button({
		Name = "HoldRebirth",
		Size = UDim2.fromOffset(LEFT_W, 58),
		Position = UDim2.fromOffset(0, BTN_Y),
		Color = PURPLE_LO,
		Text = "HOLD TO REBIRTH!",
		Studs = false,
		Parent = B,
	})
	local holdBase = hold.Holder
	diamonds(hold.Face, WHITE, 0.84, hold.Face.ZIndex)
	hold.Label.Size = UDim2.new(1, -40, 0.56, 0)
	hold.Label.Position = UDim2.new(0.5, 0, 0.44, 0)
	hold.Label.ZIndex = hold.Face.ZIndex + 1
	local holdBack = new("Frame", {
		Size = UDim2.new(1, -60, 0, 8),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -7),
		BackgroundColor3 = Color3.fromRGB(30, 14, 60),
		BackgroundTransparency = 0.2,
		ZIndex = hold.Face.ZIndex + 1,
		Parent = hold.Face,
	}, { UIKit.corner(4) })
	local holdFill = new("Frame", {
		Size = UDim2.fromScale(0, 1),
		BackgroundColor3 = WHITE,
		BorderSizePixel = 0,
		ZIndex = hold.Face.ZIndex + 2,
		Parent = holdBack,
	}, { UIKit.corner(4) })
	local function paintHold(c)
		hold.Face.BackgroundColor3 = c
		local g = hold.Face:FindFirstChildOfClass("UIGradient")
		if g then
			g.Color = ColorSequence.new(UIKit.lighten(c, 0.12), UIKit.darken(c, 0.12))
		end
		local sh = holdBase:FindFirstChild("Shadow")
		if sh then
			sh.BackgroundColor3 = UIKit.shadowOf(c)
		end
	end
	-- keep / reset: three short lines (short enough to stay readable on a phone)
	for i, l in ipairs({
		{ "KEEPS: pets, trails & passes", Color3.fromRGB(130, 240, 100) },
		{ "+ your treadmill (back to Lv 1)", Color3.fromRGB(130, 240, 100) },
		{ "RESETS: cash, speed, pen & potions", Color3.fromRGB(255, 120, 110) },
	}) do
		txt({
			Size = UDim2.fromOffset(LEFT_W, 22),
			Position = UDim2.fromOffset(0, BTN_Y + 46 + i * 24),
			Text = l[1],
			TextColor3 = l[2],
			Parent = B,
		})
	end

	-- ---------------------------------------------------------------- RIGHT: the white card (what every rebirth gives)
	local CARD_H = 238
	local card = new("Frame", {
		Name = "BoostCard",
		Size = UDim2.fromOffset(RIGHT_W, CARD_H),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.fromScale(1, 0),
		BackgroundColor3 = Color3.fromRGB(236, 236, 240),
		Parent = B,
	}, { UIKit.corner(), UIKit.border(INKK, 3), UIKit.grad(WHITE, Color3.fromRGB(205, 205, 212)) })
	diamonds(card, Color3.fromRGB(150, 150, 160), 0.55, 1)
	txt({
		Size = UDim2.new(1, -24, 0, 26),
		Position = UDim2.fromOffset(12, 8),
		Text = "Your next rebirth gives:",
		TextColor3 = Color3.fromRGB(34, 34, 40),
		Dark = true,
		ZIndex = 2,
		Parent = card,
	})
	local cashBig =
		boostTile(card, UDim2.fromOffset(RIGHT_W - 24, 90), UDim2.fromOffset(12, 42), LIME, "cash", "CASH FOREVER", 2)
	local spdBig = boostTile(
		card,
		UDim2.fromOffset(RIGHT_W - 24, 90),
		UDim2.fromOffset(12, 140),
		SKYC,
		"shoe",
		"TREADMILL SPEED",
		2
	)

	-- ---------------------------------------------------------------- RIGHT: the green Rewards box (the road)
	local road = new("Frame", {
		Name = "Rewards",
		Size = UDim2.new(0, RIGHT_W, 1, -(CARD_H + 12)),
		AnchorPoint = Vector2.new(1, 1),
		Position = UDim2.fromScale(1, 1),
		BackgroundColor3 = WHITE,
		Parent = B,
	}, {
		UIKit.corner(),
		UIKit.border(INKK, 3),
		UIKit.grad(Color3.fromRGB(44, 92, 24), Color3.fromRGB(26, 58, 14)),
	})
	UIKit.studs(road, 0.9, 20)
	txt({
		Size = UDim2.fromOffset(200, 22),
		Position = UDim2.fromOffset(12, 6),
		Text = "Rebirth rewards:",
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 2,
		Parent = road,
	})
	local chips = {}
	local TW, TH = (RIGHT_W - 32) / 2, 104
	for i, rw in ipairs(Config.Rebirth.Rewards) do
		local col, row = (i - 1) % 2, math.floor((i - 1) / 2)
		local t, badge, num = rewardTile(
			road,
			UDim2.fromOffset(TW, TH),
			UDim2.fromOffset(12 + col * (TW + 8), 36 + row * (TH + 8)),
			rw,
			2
		)
		chips[i] = { At = rw.At, Tile = t, Dot = badge, Num = num }
	end

	local HOLD = 1.1
	local holding, holdT0, firing = false, 0, false
	local function ready()
		return data and (player:GetAttribute("Speed") or data.Speed or 0) >= Config.RebirthNeed(data.Rebirths)
	end

	-- ---------------------------------------------------------------- THE REBIRTH MOMENT
	-- the same look as the window: what you unlocked pops in over turning rays, "REBIRTH #n!" stamps in, the
	-- rewards slide up as the window's own tiles (cash, speed, what it unlocked), confetti, a short camera shake
	local function celebrate(n)
		local top = new("ScreenGui", {
			Name = "RebirthCelebration",
			DisplayOrder = 200,
			IgnoreGuiInset = true,
			ResetOnSpawn = false,
			ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
			Parent = player:WaitForChild("PlayerGui"),
		})
		local layer = new("Frame", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 1,
			Parent = top,
		}, { UIKit.grad(Color3.fromRGB(92, 40, 168), Color3.fromRGB(16, 8, 32)) })
		TweenService:Create(layer, TweenInfo.new(0.25), { BackgroundTransparency = 0.06 }):Play()
		local studs = UIKit.studs(layer, 1, 28)
		TweenService:Create(studs, TweenInfo.new(0.25), { ImageTransparency = 0.9 }):Play()
		-- everything sits on one 760 x 560 stage, scaled to the screen (phones too)
		local stage = new("Frame", {
			Size = UDim2.fromOffset(760, 560),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = 1,
			ZIndex = 2, -- (over the rays)
			Parent = layer,
		})
		local vpS = workspace.CurrentCamera.ViewportSize
		new("UIScale", { Scale = math.clamp(math.min(vpS.X / 800, vpS.Y / 600), 0.4, 1.4), Parent = stage })
		local raysC = UIKit.rays(layer, UDim2.fromScale(0.5, 0.36), 1.5, Color3.fromRGB(255, 225, 140), 1)
		raysC.ImageTransparency = 1
		TweenService:Create(raysC, TweenInfo.new(0.4), { ImageTransparency = 0.45 }):Play()
		new("Frame", { -- a bright glow behind the picture (as in the window)
			Size = UDim2.fromOffset(320, 320),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 140),
			BackgroundColor3 = Color3.fromRGB(240, 215, 255),
			ZIndex = 1,
			Parent = stage,
		}, {
			new("UICorner", { CornerRadius = UDim.new(1, 0) }),
			new("UIGradient", {
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 0.15),
					NumberSequenceKeypoint.new(0.45, 0.55),
					NumberSequenceKeypoint.new(1, 1),
				}),
				Rotation = 90,
			}),
		})
		local artHolder = new("Frame", {
			Size = UDim2.fromOffset(260, 260),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 140),
			BackgroundTransparency = 1,
			ZIndex = 2,
			Parent = stage,
		})
		local epop = new("UIScale", { Scale = 0, Parent = artHolder })
		-- the big picture: what this rebirth unlocked, or (no unlock this time) the cash it multiplies
		local unlocked
		for _, rw in ipairs(Config.Rebirth.Rewards) do
			if rw.At == n then
				unlocked = rw
			end
		end
		if unlocked then
			rewardArt(artHolder, unlocked.Text, 2)
		else
			icon("cash", artHolder, { Size = UDim2.fromScale(1, 1), ZIndex = 2 })
		end
		TweenService:Create(epop, TweenInfo.new(0.5, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		local big = txt({
			Size = UDim2.fromOffset(720, 88),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 316),
			Text = "REBIRTH #" .. n .. "!",
			TextColor3 = YELLOW,
			ZIndex = 3,
			Parent = stage,
		})
		local pop = new("UIScale", { Scale = 0, Parent = big })
		task.delay(0.15, function()
			TweenService:Create(pop, TweenInfo.new(0.45, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end)
		local sub = txt({
			Size = UDim2.fromOffset(520, 30),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, 0, 0, 376),
			Text = "Everything earns more, forever",
			TextTransparency = 1,
			ZIndex = 3,
			Parent = stage,
		})
		TweenService:Create(sub, TweenInfo.new(0.4), { TextTransparency = 0 }):Play()
		-- the rewards slide up one by one: the cash + speed tiles, then what this rebirth unlocked
		local tiles = {}
		local cb, ct = boostTile(stage, UDim2.fromOffset(236, 96), UDim2.new(), LIME, "cash", "CASH FOREVER", 4)
		cb.Text = "+" .. pct(Config.RebirthCashMult(n)) .. "%"
		table.insert(tiles, ct)
		local sb, st = boostTile(stage, UDim2.fromOffset(236, 96), UDim2.new(), SKYC, "shoe", "TREADMILL SPEED", 4)
		sb.Text = "x" .. Config.RebirthSpeedMult(n) -- (REBIRTH v3: a multiplier - x5, x10, x13, x17 ...)
		table.insert(tiles, st)
		for _, rw in ipairs(Config.Rebirth.Rewards) do
			if rw.At == n then
				local rt, badge, num = rewardTile(stage, UDim2.fromOffset(150, 110), UDim2.new(), rw, 4)
				badge.BackgroundColor3 = Color3.fromRGB(60, 200, 60)
				num.Text = "✔"
				table.insert(tiles, rt)
			end
		end
		local total = 0
		for _, t in ipairs(tiles) do
			total += t.Size.X.Offset
		end
		total += (#tiles - 1) * 16
		local x = (760 - total) / 2
		for i, t in ipairs(tiles) do
			local y = 470 - t.Size.Y.Offset / 2
			t.Position = UDim2.fromOffset(x, y + 500)
			local fx = x
			task.delay(0.5 + i * 0.22, function()
				TweenService
					:Create(t, TweenInfo.new(0.45, Enum.EasingStyle.Back), { Position = UDim2.fromOffset(fx, y) })
					:Play()
				SoundFX.Play("Coins")
			end)
			x += t.Size.X.Offset + 16
		end
		-- confetti: little studded blocks in the reward colours
		local CONF = { YELLOW, LIME, SKYC, PURPLE_HI, Color3.fromRGB(255, 120, 200), WHITE }
		for i = 1, 40 do
			local cf = new("Frame", {
				Size = UDim2.fromOffset(12, 16),
				Position = UDim2.new(math.random(), 0, -0.05, 0),
				Rotation = math.random(0, 360),
				BackgroundColor3 = CONF[math.random(#CONF)],
				BorderSizePixel = 0,
				ZIndex = 1,
				Parent = layer,
			}, { UIKit.border(INKK, 2) })
			TweenService:Create(cf, TweenInfo.new(1.6 + math.random() * 1.4, Enum.EasingStyle.Quad), {
				Position = UDim2.new(cf.Position.X.Scale + (math.random() - 0.5) * 0.2, 0, 1.05, 0),
				Rotation = cf.Rotation + math.random(-360, 360),
			}):Play()
			if i % 10 == 0 then
				task.wait()
			end
		end
		SoundFX.Play("Victory")
		-- the rays turn slowly + a short camera shake
		local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
		local t0 = os.clock()
		local conn
		conn = RunService.RenderStepped:Connect(function()
			local t = os.clock() - t0
			raysC.Rotation = t * 18
			if hum then
				local k = math.max(0, 1 - t / 0.7)
				hum.CameraOffset = Vector3.new((math.random() - 0.5) * k, (math.random() - 0.5) * k, 0)
			end
		end)
		task.delay(3.8, function()
			local ti = TweenInfo.new(0.4)
			TweenService:Create(layer, ti, { BackgroundTransparency = 1 }):Play()
			for _, d in ipairs(layer:GetDescendants()) do
				if d:IsA("TextLabel") then
					TweenService:Create(d, ti, { TextTransparency = 1 }):Play()
				elseif d:IsA("ImageLabel") or d:IsA("ViewportFrame") then
					TweenService:Create(d, ti, { ImageTransparency = 1 }):Play()
				elseif d:IsA("UIStroke") then
					TweenService:Create(d, ti, { Transparency = 1 }):Play()
				end
				if d:IsA("GuiObject") and d.BackgroundTransparency < 1 then
					TweenService:Create(d, ti, { BackgroundTransparency = 1 }):Play()
				end
			end
			task.wait(0.45)
			conn:Disconnect()
			if hum then
				hum.CameraOffset = Vector3.zero
			end
			top:Destroy()
		end)
	end

	if RunService:IsStudio() then
		-- (Studio only: fire PlayerGui.SH_RebirthFX:Fire(n) to preview the moment without really rebirthing)
		local be = Instance.new("BindableEvent")
		be.Name = "SH_RebirthFX"
		be.Event:Connect(celebrate)
		be.Parent = player:WaitForChild("PlayerGui")
	end
	local function doRebirth()
		if firing then
			return
		end
		firing = true
		local before = data and data.Rebirths or 0
		local ok, msg = RebirthFn:InvokeServer()
		firing = false
		if ok then
			toggleWindow("Rebirth")
			celebrate(math.max(before + 1, player:GetAttribute("Rebirths") or 0)) -- (several at once: the new count)
		elseif msg then
			toast(msg, "warn")
		end
	end
	local function startHold()
		if not ready() then
			local need = Config.RebirthNeed(data and data.Rebirths)
			toast("You need " .. F(Config.ShowSpeed(need, data and data.Rebirths)) .. " Speed to rebirth!", "warn")
			SoundFX.Play("Error")
			-- a little "no" shake
			local p0 = holdBase.Position
			for _, dx in ipairs({ -8, 8, -5, 5, 0 }) do
				holdBase.Position = p0 + UDim2.fromOffset(dx, 0)
				task.wait(0.04)
			end
			holdBase.Position = p0
			return
		end
		holding, holdT0 = true, os.clock()
	end
	local function stopHold()
		holding = false
		holdFill.Size = UDim2.fromScale(0, 1)
	end
	local function isPress(io)
		return io.UserInputType == Enum.UserInputType.MouseButton1
			or io.UserInputType == Enum.UserInputType.Touch
			or io.KeyCode == Enum.KeyCode.ButtonA
	end
	hold.Face.InputBegan:Connect(function(io)
		if isPress(io) then
			startHold()
		end
	end)
	hold.Face.InputEnded:Connect(function(io)
		if isPress(io) then
			stopHold()
		end
	end)
	RunService.RenderStepped:Connect(function()
		if not holding then
			return
		end
		local k = math.clamp((os.clock() - holdT0) / HOLD, 0, 1)
		holdFill.Size = UDim2.fromScale(k, 1)
		holdBase.Rotation = (math.random() - 0.5) * 2 * k -- (it trembles as it charges)
		if k >= 1 then
			stopHold()
			holdBase.Rotation = 0
			task.spawn(doRebirth)
		end
	end)

	refreshers["Rebirth"] = function()
		if not data then
			return
		end
		local r = data.Rebirths or 0
		title.Text = "REBIRTH #" .. (r + 1)
		-- (what THIS rebirth adds: +50% / +25% each time)
		cashBig.Text = "+" .. (pct(Config.RebirthCashMult(r + 1)) - pct(Config.RebirthCashMult(r))) .. "%"
		spdBig.Text = "x" .. Config.RebirthSpeedMult(r + 1) -- (REBIRTH v3: your treadmill multiplier after it)
		local nextR
		for _, rw in ipairs(Config.Rebirth.Rewards) do
			if rw.At > r and (not nextR or rw.At < nextR.At) then
				nextR = rw
			end
		end
		unlockText.Text = nextR
				and (nextR.At == r + 1 and ("UNLOCKS: " .. string.upper(clean(nextR.Text))) or ("NEXT UNLOCK AT #" .. nextR.At .. ": " .. string.upper(
					clean(nextR.Text)
				)))
			or "ALL REWARDS UNLOCKED"
		local show = nextR or Config.Rebirth.Rewards[#Config.Rebirth.Rewards]
		if show and heroKey ~= show.At then
			heroKey = show.At
			heroArt:ClearAllChildren()
			rewardArt(heroArt, show.Text, 2)
		end
		for _, c in ipairs(chips) do
			local got = r >= c.At
			c.Dot.BackgroundColor3 = got and Color3.fromRGB(60, 200, 60) or PURPLE_LO
			c.Num.Text = got and "✔" or tostring(c.At)
			local s = c.Tile:FindFirstChildOfClass("UIStroke")
			if s then -- (the next one to unlock gets a white border, like the Index's picked tile)
				s.Color = (nextR and nextR.At == c.At) and WHITE or INKK
			end
		end
		local sp = player:GetAttribute("Speed") or data.Speed or 0 -- (the speed you see: pets' perks included - GameServer effSpeed)
		local need = Config.RebirthNeed(r)
		local frac = math.clamp(sp / need, 0, 1)
		fill.Size = UDim2.fromScale(math.max(frac, 0.1), 1)
		glow.Transparency = frac >= 1 and 0 or 1
		barText.Text = F(Config.ShowSpeed(sp, r)) .. " / " .. F(Config.ShowSpeed(need, r)) .. " SPEED"
		local ok = frac >= 1
		paintHold(ok and PURPLE_LO or GREY_BTN)
		-- (REBIRTH v3: from MultiAfter rebirths on, extra speed rebirths you several times at once)
		local many = Config.RebirthsAvailable(r, sp)
		hold.Label.Text = ok and (many > 1 and ("HOLD TO REBIRTH x" .. many .. "!") or "HOLD TO REBIRTH!")
			or "NEED " .. F(Config.ShowSpeed(need, r)) .. " SPEED"
	end
	task.spawn(function()
		while true do
			if w.Frame.Visible then
				refreshers["Rebirth"]()
			end
			task.wait(0.5)
		end
	end)
end

-- (the DAILY REWARDS window is gone - nothing opened it any more)

-- (the QUESTS window is gone - owner: "remove quests from the game")

-- (the Codes window - the Shop has its own Codes page -, Settings and the old hidden side menu are gone:
-- nothing opened them any more)

-- hatching plays in the world now (ClientFX "EggHatch": the egg cracks open in your pen and the pet pops out);
-- the old full-screen reveal is gone. Eggs from anywhere else just get a short message.
HatchedEvent.OnClientEvent:Connect(function(_eggKey, names, source)
	if source == "pen" or type(names) ~= "table" or #names == 0 then
		return
	end
	toast("🎉 You got " .. table.concat(names, ", ") .. "!", "good")
end)
-- =====================================================================
-- Data updates
-- =====================================================================
DataEvent.OnClientEvent:Connect(function(d)
	local old = data
	data = d
	timeOffset = d.ServerTime - os.time()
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
end); -- (";": the next statement starts with "(")

-- =====================================================================
-- ACTIVE POTIONS (owner: "potions are blocked and im not liking how it looks there" - little icons squeezed in by
-- the cash counter): a ROW per potion you're on, bottom-right, stacked just above the Night / forecast rows and in
-- their style (a see-through dark band fading in from the left): the potion's photo, its name + what it does, the
-- time left, and a bar in its colour draining as it runs out.
-- =====================================================================
(function()
	local ROW_W, ROW_H = 360, 50
	local box = new("Frame", {
		Name = "Potions",
		Size = UDim2.fromOffset(ROW_W, 4 * (ROW_H + 6)),
		AnchorPoint = Vector2.new(1, 1),
		Position = UDim2.new(1, 0, 1, -84),
		BackgroundTransparency = 1,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Vertical,
			VerticalAlignment = Enum.VerticalAlignment.Bottom,
			HorizontalAlignment = Enum.HorizontalAlignment.Right,
			Padding = UDim.new(0, 6),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local rows = {}
	for i, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		local row = new("Frame", {
			Name = key,
			Size = UDim2.fromOffset(ROW_W, ROW_H),
			BackgroundColor3 = Color3.fromRGB(20, 22, 50),
			BorderSizePixel = 0,
			LayoutOrder = i,
			Visible = false,
			Parent = box,
		}, {
			new("UIGradient", {
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 1),
					NumberSequenceKeypoint.new(0.3, 0.4),
					NumberSequenceKeypoint.new(1, 0.3),
				}),
			}),
		})
		-- the potion's photo (the block-built bottle), its emoji until there is one
		if pt.Art then
			new("ImageLabel", {
				Size = UDim2.fromOffset(ROW_H + 6, ROW_H + 6),
				AnchorPoint = Vector2.new(0, 0.5),
				Position = UDim2.new(0, 70, 0.5, -2),
				BackgroundTransparency = 1,
				Image = pt.Art,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 2,
				Parent = row,
			})
		else
			label({
				Size = UDim2.fromOffset(40, 40),
				AnchorPoint = Vector2.new(0, 0.5),
				Position = UDim2.new(0, 76, 0.5, 0),
				Text = pt.Icon,
				NoStroke = true,
				Parent = row,
			})
		end
		-- (the name + hint stop well short of the timer - owner: "its overlapping")
		local name = label({
			Size = UDim2.new(1, -228, 0, 24),
			Position = UDim2.fromOffset(134, 4),
			Text = pt.Name,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = pt.Color:Lerp(Color3.new(1, 1, 1), 0.45),
			Parent = row,
		}, { new("UIStroke", { Thickness = 2.5 }) })
		label({
			Size = UDim2.new(1, -228, 0, 16),
			Position = UDim2.fromOffset(134, 27),
			Text = pt.Desc,
			Font = BODY,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = Color3.fromRGB(225, 228, 240),
			Parent = row,
		}, { new("UIStroke", { Thickness = 1.5 }) })
		local time = label({
			Size = UDim2.fromOffset(78, 30),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -10, 0.5, -2),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Right,
			Parent = row,
		}, { new("UIStroke", { Thickness = 2.5 }) })
		-- the time bar: drains in the potion's colour
		local track = new("Frame", {
			Size = UDim2.new(1, -144, 0, 4),
			Position = UDim2.new(0, 134, 1, -6),
			BackgroundColor3 = Color3.fromRGB(10, 10, 24),
			BackgroundTransparency = 0.3,
			BorderSizePixel = 0,
			Parent = row,
		}, { round() })
		local fill = new("Frame", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = pt.Color,
			BorderSizePixel = 0,
			Parent = track,
		}, { round() })
		rows[key] = { Row = row, Time = time, Fill = fill, Name = name, Total = (pt.Minutes or 10) * 60 }
	end
	task.spawn(function()
		while box.Parent do
			local now = os.time()
			for key, r in pairs(rows) do
				local left = (data and data.Potions and data.Potions[key] or 0) - now
				r.Row.Visible = left > 0
				if left > 0 then
					r.Time.Text = string.format("%d:%02d", left // 60, left % 60)
					r.Fill.Size = UDim2.fromScale(math.clamp(left / r.Total, 0, 1), 1)
					-- (the last 30 s: the time flashes red)
					r.Time.TextColor3 = (left <= 30 and now % 2 == 0) and Color3.fromRGB(255, 90, 90)
						or Color3.new(1, 1, 1)
				end
			end
			-- just above the bottom-right rows (Night / forecast / raid timers, HUD4 > Canvas)
			local sc = math.max(uiScale.Scale, 0.01)
			local H = gui.AbsoluteSize.Y
			local bottom = H - 84 * sc
			local hud = player.PlayerGui:FindFirstChild("HUD4")
			local canvas = hud and hud:FindFirstChild("Canvas")
			if canvas and hud.Enabled and canvas.Visible then
				for _, n in ipairs({ "NightTimer", "Forecast", "RaidTimer" }) do
					local row = canvas:FindFirstChild(n)
					if row and row:IsA("GuiObject") and row.Visible then
						local y = row.AbsolutePosition.Y - gui.AbsolutePosition.Y
						if y > H * 0.5 then
							bottom = math.min(bottom, y - 6 * sc)
						end
					end
				end
			end
			local want = UDim2.new(1, 0, 0, math.floor(bottom / sc + 0.5))
			if box.Position ~= want then
				box.Position = want
			end
			task.wait(0.25)
		end
	end)
end)();

-- =====================================================================
-- POTION SHOP window (opened at the shop counter in town)
-- =====================================================================
(function()
	local PotionFn = Remotes:WaitForChild("BuyPotion", 20)
	local w = makeWindow(
		"Potion Shop",
		"🧪",
		Color3.fromRGB(155, 92, 255),
		UDim2.fromOffset(math.max(760, 235 * #Config.PotionOrder), 470)
	)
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
		Name = "Footer",
		Text = "Potions go to your hotbar - drink one when you want it!",
		Font = BODY,
		TextScaled = false,
		TextSize = 18,
		TextColor3 = Color3.fromRGB(200, 200, 220),
		NoStroke = true,
		Parent = w.Body,
	})
	local states = {}
	for i, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		local c = pt.Color
		local card = new("Frame", {
			Size = UDim2.new(1 / #Config.PotionOrder, -10, 1, -6),
			BackgroundColor3 = WHITE,
			LayoutOrder = i,
			Parent = row,
		}, { corner(16), stroke(BLACK, 3), grad(lighten(c, 0.1), darken(c, 0.25), 90) })
		-- glossy top half
		new("Frame", {
			Size = UDim2.new(1, -8, 0.45, 0),
			Position = UDim2.fromOffset(4, 4),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.82,
			Parent = card,
		}, { corner(13) })
		-- the potion's painted bottle (FLUX, Config.Potions.Art); the drawn flask + emoji if it has none
		local bottle = new("Frame", {
			Size = UDim2.fromOffset(110, 130),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 10),
			BackgroundTransparency = 1,
			Parent = card,
		})
		if pt.Art then
			new("ImageLabel", {
				Size = UDim2.fromOffset(130, 130),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 0),
				BackgroundTransparency = 1,
				Image = pt.Art,
				ScaleType = Enum.ScaleType.Fit,
				Parent = bottle,
			})
		else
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
		end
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
			TextSize = 20, -- (was 15: ~10 px on a laptop / phone)
			TextWrapped = true,
			Parent = card,
		}, { new("UIStroke", { Thickness = 1.5 }) })
		local chip = new("Frame", {
			Size = UDim2.fromOffset(100, 28),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, -53, 0, 222), -- (left half: how long it lasts; right half: the stock)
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
		local buy = button3D({
			Size = UDim2.new(1, -24, 0, 50),
			Position = UDim2.new(0, 12, 1, -62),
			Color = BLUE,
			Text = "$" .. F(pt.Cost or 0),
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
		-- server-wide stock (GameServer > Potions): "3 LEFT" / "SOLD OUT"
		local stockTag = new("Frame", {
			Size = UDim2.fromOffset(100, 28),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 53, 0, 222), -- (beside the time chip)
			BackgroundColor3 = Color3.fromRGB(40, 200, 90),
			ZIndex = 3,
			Parent = card,
		}, { corner(8), stroke(BLACK, 2.5) })
		local stockText = label({
			Size = UDim2.new(1, -8, 1, -6),
			Position = UDim2.fromOffset(4, 3),
			Text = "",
			ZIndex = 4,
			Parent = stockTag,
		})
		states[key] = { Chip = chipText, Def = pt, Buy = buy, Tag = stockTag, Stock = stockText }
	end
	local stockFolder = ReplicatedStorage:WaitForChild("PotionStock", 20)
	local footer = w.Body:FindFirstChild("Footer", true)
	-- the chip shows time left while the potion is active
	task.spawn(function()
		while true do
			if w.Frame.Visible then
				local now = os.time()
				for key, st in pairs(states) do
					local left = (data and data.Potions and data.Potions[key] or 0) - now
					st.Chip.Text = left > 0 and string.format("✅ %d:%02d left", left // 60, left % 60)
						or ("⏱ " .. st.Def.Minutes .. " min")
					-- (the price grows with your income: the server sends what it costs YOU)
					local cost = data and data.PotionCost and data.PotionCost[key] or st.Def.Cost or 0
					-- (your own stock: the restock's amount minus what YOU bought - Potions.luau)
					local left = math.max(
						0,
						(stockFolder and stockFolder:GetAttribute(key) or 0)
							- (player:GetAttribute("PotionBought_" .. key) or 0)
					)
					st.Stock.Text = left > 0 and (left .. " LEFT") or "SOLD OUT"
					st.Tag.BackgroundColor3 = left > 0 and Color3.fromRGB(40, 200, 90) or Color3.fromRGB(220, 50, 60)
					st.Buy.SetText(left > 0 and ("$" .. F(cost)) or "SOLD OUT")
					st.Buy.SetColor(left > 0 and BLUE or Color3.fromRGB(110, 115, 135))
				end
				if footer and stockFolder then
					local secs = math.max(0, (stockFolder:GetAttribute("Next") or now) - now)
					local sale = Config.PotionSalePct()
					if sale > 0 then -- (a POTION SALE: the prices above are already cut)
						local left = math.max(0, (stockFolder:GetAttribute("SaleEnds") or now) - now)
						footer.Text = string.format("🔥 %d%% OFF EVERY POTION - %ds left!", sale, left)
					else
						footer.Text = string.format(
							"🧪 Restock in %d:%02d  ·  Potions go to your hotbar - drink one when you want it!",
							secs // 60,
							secs % 60
						)
					end
				end
			end
			task.wait(0.5)
		end
	end)
end)();

-- =====================================================================
-- FREE GIFT window (the FREE! chest next to the Trails shop): like, favorite, join -> Claim 10,000 Speed
-- =====================================================================
(function()
	local ClaimFn = Remotes:WaitForChild("ClaimFreeGift", 20)
	local CYAN = Color3.fromRGB(40, 210, 240)
	local w = makeWindow("Free Gift", "🎁", CYAN, UDim2.fromOffset(820, 590)) -- (600 ran 1 px off a phone screen)
	w.Title.Text = "Free Gift!"
	local B = w.Body
	-- the bag of shoes (FLUX art)
	new("ImageLabel", {
		Size = UDim2.fromOffset(250, 250),
		Position = UDim2.fromOffset(20, -6),
		BackgroundTransparency = 1,
		Image = "rbxassetid://85116475782872",
		ScaleType = Enum.ScaleType.Fit,
		Parent = B,
	})
	local function bigText(text, y, h, c1, c2)
		local t = UIKit.text({
			Size = UDim2.new(1, -300, 0, h),
			Position = UDim2.fromOffset(290, y),
			Text = text,
			TextColor3 = Color3.new(1, 1, 1),
			Parent = B,
		})
		t:FindFirstChildOfClass("UIStroke").Thickness = 4
		new("UIGradient", { Color = ColorSequence.new(c1, c2), Rotation = 90, Parent = t })
		return t
	end
	bigText("~ LIMITED TIME! ~", 50, 50, Color3.fromRGB(255, 140, 140), Color3.fromRGB(235, 40, 50))
	local function commas(n)
		local t = tostring(math.floor(n))
		while true do
			local k
			t, k = string.gsub(t, "^(-?%d+)(%d%d%d)", "%1,%2")
			if k == 0 then
				return t
			end
		end
	end
	bigText(
		commas(Config.FreeGift.Speed) .. " SPEED!",
		106,
		70,
		Color3.fromRGB(40, 230, 255),
		Color3.fromRGB(60, 240, 130)
	)
	-- the three steps
	local CARD_W = 248
	local function card(i, title)
		local x = 4 + (i - 1) * (CARD_W + 12)
		local c = new("Frame", {
			Size = UDim2.fromOffset(CARD_W, 150),
			Position = UDim2.fromOffset(x, 244),
			BackgroundColor3 = Color3.fromRGB(28, 28, 40),
			BackgroundTransparency = 0.1,
			Parent = B,
		}, { UIKit.corner(8), UIKit.border(UIKit.INK, 3) })
		UIKit.text({
			Size = UDim2.new(1, -12, 0, 30),
			Position = UDim2.fromOffset(6, 6),
			Text = i .. ". " .. title,
			Parent = c,
		})
		local inner = new("Frame", {
			Size = UDim2.new(1, -16, 1, -48),
			Position = UDim2.fromOffset(8, 40),
			BackgroundColor3 = Color3.fromRGB(18, 18, 24),
			ClipsDescendants = true,
			Parent = c,
		}, { UIKit.corner(6), UIKit.border(Color3.fromRGB(70, 70, 90), 2) })
		return inner
	end
	local function iconStep(inner, glyph, word, color)
		UIKit.text({
			Size = UDim2.fromOffset(70, 70),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, 6),
			Text = glyph,
			TextColor3 = color,
			Parent = inner,
		})
		UIKit.text({
			Size = UDim2.new(1, 0, 0, 24),
			Position = UDim2.new(0, 0, 1, -30),
			Text = word,
			Parent = inner,
		})
		-- the red arrow pointing at it (reference): a shaft + a two-bar head, drawn from frames
		local arrow = new("Frame", {
			Size = UDim2.fromOffset(46, 46),
			Position = UDim2.new(0.5, -84, 0, 12),
			BackgroundTransparency = 1,
			Rotation = -25,
			Parent = inner,
		})
		local RED = Color3.fromRGB(235, 30, 30)
		new("Frame", {
			Size = UDim2.fromOffset(38, 7),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.fromScale(0, 0.5),
			BackgroundColor3 = RED,
			Parent = arrow,
		}, { UIKit.corner(3), new("UIStroke", { Color = UIKit.INK, Thickness = 1.5 }) })
		for _, r in ipairs({ 40, -40 }) do
			new("Frame", {
				Size = UDim2.fromOffset(18, 7),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(0, 44, 0.5, r > 0 and -5 or 5),
				Rotation = r,
				BackgroundColor3 = RED,
				Parent = arrow,
			}, { UIKit.corner(3), new("UIStroke", { Color = UIKit.INK, Thickness = 1.5 }) })
		end
		return arrow
	end
	iconStep(card(1, "Like the game!"), "👍", "Like", Color3.new(1, 1, 1))
	iconStep(card(2, "Favorite the game!"), "⭐", "Favorite", Color3.new(1, 1, 1))
	local c3 = card(3, "Join the community!")
	new("ImageLabel", {
		Size = UDim2.new(1, -8, 0, 52),
		Position = UDim2.fromOffset(4, 4),
		BackgroundTransparency = 1,
		Image = "rbxassetid://106813785937415",
		ImageRectOffset = Vector2.new(40, 0),
		ImageRectSize = Vector2.new(560, 155),
		ScaleType = Enum.ScaleType.Fit,
		Parent = c3,
	})
	local join = new("Frame", {
		Size = UDim2.new(1, -40, 0, 30),
		Position = UDim2.new(0, 30, 1, -36),
		BackgroundColor3 = Color3.fromRGB(51, 95, 255),
		Parent = c3,
	}, { UIKit.corner(6) })
	UIKit.text({
		Size = UDim2.new(1, -8, 1, -8),
		Position = UDim2.fromOffset(4, 4),
		Text = "Join Community",
		Parent = join,
	})
	local a3 = new(
		"Frame",
		{ Size = UDim2.fromOffset(30, 30), Position = UDim2.new(0, 2, 1, -36), BackgroundTransparency = 1, Parent = c3 }
	)
	UIKit.text({ Size = UDim2.fromScale(1, 1), Text = ">", TextColor3 = Color3.fromRGB(235, 30, 30), Parent = a3 })
	-- Claim!
	local claim
	local function refresh()
		local done = player:GetAttribute("FreeGiftClaimed") == true
		claim.Label.Text = done and "Claimed!" or "Claim!"
		claim.Face.BackgroundColor3 = done and Color3.fromRGB(120, 120, 130) or UIKit.GREEN
	end
	claim = UIKit.button({
		Size = UDim2.fromOffset(340, 68),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -4),
		Color = UIKit.GREEN,
		Text = "Claim!",
		Parent = B,
		OnClick = function()
			if player:GetAttribute("FreeGiftClaimed") or not ClaimFn then
				return
			end
			local ok, msg = ClaimFn:InvokeServer()
			if ok then
				SoundFX.Play("Reward")
			elseif msg then
				toast(msg, "warn")
			end
			refresh()
		end,
	})
	player:GetAttributeChangedSignal("FreeGiftClaimed"):Connect(refresh)
	refresh()
end)();
-- =====================================================================
-- TRAILS SHOP (opened at the Trail Boutique counter; owner 2026-10-25 "trails too" + "with robux prices" + a reference
-- "Trails Shop"): a light-blue title bar, tall cards side by side (3 on screen, scrolling sideways). Each card is in its
-- trail's colours with a soft burst behind the art: the name, the rarity in its colour, a big photo of a blocky runner
-- with the trail as a flowing cape (Config.Trails[].Image, tools/claude_design/trails), a see-through "+5% Speed" strip,
-- then a grey CASH button + a purple ROBUX button (owned: one wide green "Equip" / "Unequip"). Cards pop in one after
-- another, hovering grows one, the art bobs and a shine sweeps across it.
-- =====================================================================
(function()
	local TrailFn = Remotes:WaitForChild("Trail", 20)
	local SKY = Color3.fromRGB(70, 190, 245) -- (the title bar: light blue like the reference)
	local PURPLE_R = Color3.fromRGB(176, 64, 236) -- (the Robux button)
	local GREY_BTN = Color3.fromRGB(150, 155, 170) -- (the cash button)
	local CARD_W, CARD_H = 272, 404
	local ART_Y = 186
	local w = makeWindow("Trail Boutique", "✨", SKY, UDim2.fromOffset(900, 540))
	if w.Title then
		w.Title.Text = "Trails Shop"
	end
	local scroll = new("ScrollingFrame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.X,
		ScrollingDirection = Enum.ScrollingDirection.X,
		ScrollBarThickness = 6,
		ScrollBarImageColor3 = Color3.fromRGB(210, 210, 230),
		Parent = w.Body,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 14),
			VerticalAlignment = Enum.VerticalAlignment.Top,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		pad(4, 6, 6, 14),
	})
	local function owns(t)
		if not data then
			return false
		end
		if t.Rebirth and (data.Rebirths or 0) >= t.Rebirth then
			return true
		end
		return (t.Streak and (data.BestStreak or 0) >= t.Streak)
			or (data.Trails and data.Trails[t.Key]) and true
			or false
	end
	-- the card's face: the trail's own colours, light at the top (Rainbow / Legend: a rainbow)
	local function faceColours(t)
		if t.Rainbow then
			return ColorSequence.new({
				ColorSequenceKeypoint.new(0, lighten(t.C1, 0.55)),
				ColorSequenceKeypoint.new(0.35, Color3.fromRGB(255, 220, 110)),
				ColorSequenceKeypoint.new(0.7, Color3.fromRGB(110, 210, 255)),
				ColorSequenceKeypoint.new(1, darken(t.C2, 0.2)),
			})
		end
		return ColorSequence.new(lighten(t.C1, 0.45), darken(t.C2, 0.1))
	end
	local priceCache = {}
	local function livePrice(id)
		if priceCache[id] == nil then
			local ok, info = pcall(function()
				return MarketplaceService:GetProductInfo(id, Enum.InfoType.Product)
			end)
			priceCache[id] = ok and info and info.PriceInRobux or false
		end
		return priceCache[id]
	end
	local function speedText(t)
		return '<font color="#7CFF4A">+' .. math.floor((t.Speed or 0) * 100 + 0.5) .. "%</font> Speed"
	end
	local BTN_Y, BTN_H = -70, 58
	local cards = {}
	for i, t in ipairs(Config.Trails) do
		local rarity = t.Rarity or "Common"
		local rc = Config.RarityColors[rarity] or WHITE
		local main = t.C1:Lerp(t.C2, 0.5)
		local holder = new("Frame", {
			Name = t.Key,
			Size = UDim2.fromOffset(CARD_W, CARD_H), -- (the shadow hangs 5 px below it)
			BackgroundTransparency = 1,
			LayoutOrder = i,
			Parent = scroll,
		})
		local sc = new("UIScale", { Parent = holder })
		new("Frame", { -- (depth: a shadow 5 px down, the trail colour darkened + a touch blue)
			Name = "Shadow",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			Position = UDim2.fromOffset(0, 5),
			BackgroundColor3 = darken(main, 0.6):Lerp(Color3.fromRGB(20, 30, 90), 0.25),
			Parent = holder,
		}, { corner(14) })
		local card = new("Frame", {
			Name = "Card",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			BackgroundColor3 = WHITE,
			ClipsDescendants = true,
			Parent = holder,
		}, {
			corner(14),
			new("UIGradient", { Rotation = 90, Color = faceColours(t) }),
		})
		local edge = stroke(UIKit.INK, 3)
		edge.Parent = card
		UIKit.studs(card, 0.88, 18)
		local rays = UIKit.rays(card, UDim2.fromOffset(CARD_W / 2, ART_Y), 1.15, WHITE, 1)
		rays.ImageTransparency = 0.3
		new("Frame", { -- (lift: a thin highlight along the top)
			Name = "Gloss",
			Size = UDim2.new(1, -16, 0, 6),
			Position = UDim2.fromOffset(8, 4),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			ZIndex = 2,
			Parent = card,
		}, { corner(3) })
		label({
			Name = "ItemName",
			Size = UDim2.new(1, -16, 0, 38),
			Position = UDim2.fromOffset(8, 10),
			Text = t.Name .. " Trail",
			ZIndex = 5,
			Parent = card,
		})
		label({
			Name = "Rarity",
			Size = UDim2.new(1, -40, 0, 24),
			Position = UDim2.fromOffset(20, 48),
			Text = rarity,
			TextColor3 = rc,
			ZIndex = 5,
			Parent = card,
		})
		local art = new("ImageLabel", {
			Name = "Art",
			Size = UDim2.fromOffset(290, 290), -- (big, like the reference: it reaches over the speed strip)
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, ART_Y + 6),
			BackgroundTransparency = 1,
			Image = t.Image or "",
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 3,
			Parent = card,
		})
		UIKit.bob(art, 4, 2, i)
		UIKit.shine(card, 5, 4, i * 0.7)
		local strip = new("Frame", {
			Name = "Stat",
			Size = UDim2.new(1, -24, 0, 44),
			Position = UDim2.new(0, 12, 1, -124),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.5,
			ZIndex = 5,
			Parent = card,
		}, { corner(6), stroke(UIKit.INK, 2) })
		label({
			Size = UDim2.new(1, -16, 1, -10),
			Position = UDim2.fromOffset(8, 5),
			RichText = true,
			Text = speedText(t),
			ZIndex = 6,
			Parent = strip,
		})
		card.MouseEnter:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1.04 }):Play()
		end)
		card.MouseLeave:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15), { Scale = 1 }):Play()
		end)
		local c = { Holder = holder, Card = card, Edge = edge, Scale = sc, Def = t }
		local function useIt()
			if not TrailFn or not data then
				return
			end
			local had = owns(t)
			local equipped = data.Trail == t.Key
			local ok, msg = TrailFn:InvokeServer(equipped and "" or t.Key, true)
			if ok then
				SoundFX.Play(had and "Click" or "Purchase")
			end
			if msg then
				toast(msg, ok and "good" or "warn")
			end
		end
		-- owned: one wide Equip / Unequip
		c.Wide = button3D({
			Size = UDim2.new(1, -24, 0, BTN_H),
			Position = UDim2.new(0, 12, 1, BTN_Y),
			Color = GREEN,
			Text = "Equip",
			ZIndex = 6,
			NoTilt = true,
			Parent = card,
			OnClick = useIt,
		})
		-- not owned: cash (or "Rebirth N" for the rebirth trails) + Robux side by side
		c.Cash = button3D({
			Size = UDim2.new(0.54, -14, 0, BTN_H),
			Position = UDim2.new(0, 12, 1, BTN_Y),
			Color = GREY_BTN,
			Text = t.Rebirth and ("♻️ Rebirth " .. t.Rebirth) or ("$" .. F(t.Cost or 0)),
			ZIndex = 6,
			NoTilt = true,
			Parent = card,
			OnClick = useIt,
		})
		local productId = Config.Products["Trail_" .. t.Key] or 0
		c.Robux = button3D({
			Size = UDim2.new(0.46, -14, 0, BTN_H),
			Position = UDim2.new(0.54, 2, 1, BTN_Y),
			Color = PURPLE_R,
			Text = tostring(t.Robux or 0),
			ZIndex = 6,
			NoTilt = true,
			Parent = card,
			OnClick = function()
				if owns(t) then
					return
				end
				if productId == 0 then
					toast("Robux " .. t.Name .. " Trail is coming soon!", "info")
					return
				end
				MarketplaceService:PromptProductPurchase(player, productId)
			end,
		})
		-- (the Robux icon on the left of its number)
		local rIcon = new("Frame", {
			Size = UDim2.new(0, 30, 0, 30),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 6, 0.5, 0),
			BackgroundTransparency = 1,
			ZIndex = 7,
			Parent = c.Robux.Face,
		})
		UIKit.robuxArt(rIcon)
		for _, d in ipairs(rIcon:GetDescendants()) do
			if d:IsA("GuiObject") then
				d.ZIndex = 7
			end
		end
		c.Robux.Label.Size = UDim2.new(1, -44, 1, -10)
		c.Robux.Label.Position = UDim2.fromOffset(38, 5)
		if productId ~= 0 then
			task.spawn(function() -- the real Robux price from Roblox (managed pricing can change it)
				local p = livePrice(productId)
				if p then
					c.Robux.SetText(tostring(p))
				end
			end)
		end
		cards[t.Key] = c
	end
	local function refresh()
		for key, c in pairs(cards) do
			local t = c.Def
			local equipped = data and data.Trail == key
			local owned = owns(t)
			c.Edge.Color = equipped and WHITE or UIKit.INK
			c.Wide.Base.Visible = owned
			c.Cash.Base.Visible = not owned
			c.Robux.Base.Visible = not owned and (t.Robux or 0) > 0
			if equipped then
				c.Wide.SetText("Unequip")
			elseif owned then
				c.Wide.SetText("Equip")
			end
		end
	end
	refresh()
	refreshers["Trail Boutique"] = refresh
	-- cards pop in one after another each time the shop opens
	w.Frame:GetPropertyChangedSignal("Visible"):Connect(function()
		if not w.Frame.Visible then
			return
		end
		for i, t in ipairs(Config.Trails) do
			local entry = cards[t.Key]
			entry.Scale.Scale = 0.6
			task.delay(0.05 * i, function()
				TweenService:Create(entry.Scale, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			end)
		end
	end)
end)();

-- =====================================================================
-- GEAR SHOP (the booth between the Fuse Machine and SELL; owner 2026-10-25 "gear shop like this" + a reference
-- "Pickaxe Shop"): tall cards side by side, 3 on screen, scrolling sideways. Each card is its rarity's colour (light
-- at the top) with a soft burst behind the art: the name, the rarity in its colour, a BIG tilted photo with a thick dark
-- outline (Config.WeaponCardArt), a see-through "x6.5 Damage" strip, then a green CASH button + a purple ROBUX button
-- (owned: one wide "Equip" / "Equipped"). The Backpack upgrade is the first card. Cards pop in one after another,
-- hovering grows one, the art bobs and a shine sweeps across it.
-- =====================================================================
(function()
	local WeaponFn = Remotes:WaitForChild("Weapon", 20)
	local ORANGE = Color3.fromRGB(240, 110, 40)
	local PURPLE = Color3.fromRGB(176, 64, 236) -- (the Robux button)
	local GREY_BTN = Color3.fromRGB(110, 115, 135) -- (can't afford / maxed)
	local CARD_W, CARD_H = 272, 404
	local w = makeWindow("Weapon Shop", "⚔️", ORANGE, UDim2.fromOffset(900, 540))
	if w.Title then
		w.Title.Text = "Gear Shop" -- (weapons + backpack upgrades - the window's key stays "Weapon Shop")
	end
	local scroll = new("ScrollingFrame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.X,
		ScrollingDirection = Enum.ScrollingDirection.X,
		ScrollBarThickness = 6,
		ScrollBarImageColor3 = Color3.fromRGB(210, 210, 230),
		Parent = w.Body,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 14),
			VerticalAlignment = Enum.VerticalAlignment.Top,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		pad(4, 6, 6, 14),
	})
	-- TOP TIER (owner's 2nd reference, mockup OK'd 2026-10-25): a rich multi-colour face with holo stripes, and a
	-- coloured glow, a turning swirl ring and twinkling sparkles round the art, so they read as clearly more epic
	local GLOW, SWIRL, SPARKLE =
		"rbxassetid://137265256418639", "rbxassetid://114980870696449", "rbxassetid://131870061350917"
	local function seq(...)
		local k = {}
		for i, c in ipairs({ ... }) do
			table.insert(k, ColorSequenceKeypoint.new(c[1], c[2]))
		end
		return ColorSequence.new(k)
	end
	local TOP_LOOK = {
		LavaSword = {
			Grad = seq(
				{ 0, Color3.fromRGB(255, 226, 176) },
				{ 0.4, Color3.fromRGB(255, 154, 46) },
				{ 0.7, Color3.fromRGB(232, 64, 30) },
				{ 1, Color3.fromRGB(120, 24, 16) }
			),
			Glow = Color3.fromRGB(255, 150, 60),
			Spark = Color3.fromRGB(255, 225, 130),
		},
		StormAxe = {
			Grad = seq(
				{ 0, Color3.fromRGB(255, 246, 196) },
				{ 0.42, Color3.fromRGB(255, 210, 58) },
				{ 0.62, Color3.fromRGB(255, 184, 31) },
				{ 1, Color3.fromRGB(111, 207, 255) }
			),
			Glow = Color3.fromRGB(150, 225, 255),
			Spark = Color3.fromRGB(205, 240, 255),
		},
		CosmicBlade = {
			Grad = seq(
				{ 0, Color3.fromRGB(255, 224, 246) },
				{ 0.3, Color3.fromRGB(255, 134, 220) },
				{ 0.62, Color3.fromRGB(167, 123, 255) },
				{ 1, Color3.fromRGB(98, 240, 255) }
			),
			Glow = Color3.fromRGB(255, 170, 240),
			Spark = Color3.fromRGB(255, 225, 250),
		},
		VoidScythe = {
			Grad = seq(
				{ 0, Color3.fromRGB(217, 184, 255) },
				{ 0.34, Color3.fromRGB(154, 92, 240) },
				{ 0.66, Color3.fromRGB(90, 34, 192) },
				{ 1, Color3.fromRGB(36, 10, 80) }
			),
			Glow = Color3.fromRGB(200, 130, 255),
			Spark = Color3.fromRGB(240, 222, 255),
		},
	}
	local SPARK_AT = { { 0.2, 0.3, 30 }, { 0.84, 0.62, 26 }, { 0.8, 0.28, 18 }, { 0.22, 0.66, 18 } } -- (x, y, px)
	local function addTopLook(card, look, order)
		card:FindFirstChildOfClass("UIGradient").Color = look.Grad
		card:FindFirstChildOfClass("UIGradient").Rotation = 100
		-- holo stripes sliding across the face
		local holo = new("Frame", {
			Name = "Holo",
			Size = UDim2.fromScale(2, 1),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.78,
			BorderSizePixel = 0,
			ZIndex = 1,
			Parent = card,
		}, {
			new("UIGradient", {
				Rotation = 25,
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 1),
					NumberSequenceKeypoint.new(0.18, 1),
					NumberSequenceKeypoint.new(0.22, 0),
					NumberSequenceKeypoint.new(0.27, 1),
					NumberSequenceKeypoint.new(0.31, 0.3),
					NumberSequenceKeypoint.new(0.33, 1),
					NumberSequenceKeypoint.new(0.68, 1),
					NumberSequenceKeypoint.new(0.72, 0),
					NumberSequenceKeypoint.new(0.77, 1),
					NumberSequenceKeypoint.new(0.81, 0.3),
					NumberSequenceKeypoint.new(0.83, 1),
					NumberSequenceKeypoint.new(1, 1),
				}),
			}),
		})
		local glow = new("ImageLabel", {
			Name = "Glow",
			Size = UDim2.fromOffset(300, 300),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, 186),
			BackgroundTransparency = 1,
			Image = GLOW,
			ImageColor3 = look.Glow,
			ZIndex = 2,
			Parent = card,
		})
		local swirl = new("ImageLabel", {
			Name = "Swirl",
			Size = UDim2.fromOffset(330, 330),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, 186),
			BackgroundTransparency = 1,
			Image = SWIRL,
			ImageColor3 = look.Spark,
			ImageTransparency = 0.15,
			ZIndex = 2,
			Parent = card,
		})
		local sparks = {}
		for i, at in ipairs(SPARK_AT) do
			table.insert(
				sparks,
				new("ImageLabel", {
					Name = "Spark",
					Size = UDim2.fromOffset(at[3], at[3]),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.new(at[1], 0, 0, at[2] * CARD_H),
					BackgroundTransparency = 1,
					Image = SPARKLE,
					ImageColor3 = look.Spark,
					ZIndex = 4,
					Parent = card,
				})
			)
		end
		UIKit.loop(card, function(t)
			local p = t + order
			holo.Position = UDim2.fromScale(-1 + (p * 0.12) % 1, 0)
			glow.ImageTransparency = 0.15 + 0.15 * math.sin(p * 2)
			swirl.Rotation = (p * 25) % 360
			for i, sp in ipairs(sparks) do
				local u = 0.5 + 0.5 * math.sin(p * 3 + i * 1.7)
				sp.ImageTransparency = 1 - u
				sp.Rotation = u * 45
			end
		end)
	end
	-- one card: shadow + rarity-coloured face (gradient, studs, burst, gloss) + name + rarity + art + stat strip
	local function makeCard(name, order, rc, rarityText, artImage)
		local holder = new("Frame", {
			Name = name,
			Size = UDim2.fromOffset(CARD_W, CARD_H), -- (the shadow hangs 5 px below it)
			BackgroundTransparency = 1,
			LayoutOrder = order,
			Parent = scroll,
		})
		local sc = new("UIScale", { Parent = holder })
		-- (depth: a shadow 5 px down, the rarity colour darkened + a touch blue)
		new("Frame", {
			Name = "Shadow",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			Position = UDim2.fromOffset(0, 5),
			BackgroundColor3 = darken(rc, 0.6):Lerp(Color3.fromRGB(20, 30, 90), 0.25),
			Parent = holder,
		}, { corner(14) })
		local card = new("Frame", {
			Name = "Card",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			BackgroundColor3 = WHITE,
			ClipsDescendants = true,
			Parent = holder,
		}, {
			corner(14),
			new("UIGradient", {
				Rotation = 90,
				Color = ColorSequence.new(lighten(rc, 0.72), lighten(rc, 0.12)),
			}),
		})
		local edge = stroke(UIKit.INK, 3)
		edge.Parent = card
		UIKit.studs(card, 0.88, 18)
		local rays = UIKit.rays(card, UDim2.fromOffset(CARD_W / 2, 186), 1.15, WHITE, 1)
		rays.ImageTransparency = 0.3
		new("Frame", { -- (lift: a thin highlight along the top)
			Name = "Gloss",
			Size = UDim2.new(1, -16, 0, 6),
			Position = UDim2.fromOffset(8, 4),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			ZIndex = 2,
			Parent = card,
		}, { corner(3) })
		label({
			Name = "ItemName",
			Size = UDim2.new(1, -16, 0, 38),
			Position = UDim2.fromOffset(8, 10),
			Text = name,
			ZIndex = 5,
			Parent = card,
		})
		local rar = label({
			Name = "Rarity",
			Size = UDim2.new(1, -40, 0, 24),
			Position = UDim2.fromOffset(20, 48),
			Text = rarityText,
			TextColor3 = rc,
			ZIndex = 5,
			Parent = card,
		})
		local art = new("ImageLabel", {
			Name = "Art",
			Size = UDim2.fromOffset(232, 232),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, 186),
			BackgroundTransparency = 1,
			Image = artImage or "",
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 3,
			Parent = card,
		})
		UIKit.bob(art, 4, 2, order)
		UIKit.shine(card, 5, 4, order * 0.7)
		local strip = new("Frame", {
			Name = "Stat",
			Size = UDim2.new(1, -24, 0, 44),
			Position = UDim2.new(0, 12, 1, -124),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.5,
			ZIndex = 5,
			Parent = card,
		}, { corner(6), stroke(UIKit.INK, 2) })
		local stat = label({
			Size = UDim2.new(1, -16, 1, -10),
			Position = UDim2.fromOffset(8, 5),
			RichText = true,
			Text = "",
			ZIndex = 6,
			Parent = strip,
		})
		card.MouseEnter:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1.04 }):Play()
		end)
		card.MouseLeave:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15), { Scale = 1 }):Play()
		end)
		return { Holder = holder, Card = card, Edge = edge, Scale = sc, Art = art, Rarity = rar, Stat = stat }
	end
	local function statText(num, word)
		return '<font color="#36C8FF">' .. num .. "</font> " .. word
	end
	local BTN_Y, BTN_H = -70, 58
	-- 🎒 THE BACKPACK card (first): +1 egg slot per upgrade (GameServer "BuySack")
	local SackFn = Remotes:WaitForChild("BuySack", 20)
	local sack = makeCard("Backpack", 0, Color3.fromRGB(255, 165, 60), "Upgrade", nil)
	local sackCard = sack.Card
	local sackScale = sack.Scale
	local sackIcon = label({
		Size = UDim2.fromOffset(130, 130),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(CARD_W / 2, 186),
		Text = "🎒",
		NoStroke = true,
		ZIndex = 3,
		Parent = sackCard,
	})
	UIKit.bob(sackIcon, 4, 2, 0)
	local sackBtn = button3D({
		Size = UDim2.new(1, -24, 0, BTN_H),
		Position = UDim2.new(0, 12, 1, BTN_Y),
		Color = GREEN,
		Text = "",
		ZIndex = 6,
		NoTilt = true,
		Parent = sackCard,
		OnClick = function()
			if not SackFn then
				return
			end
			local ok, msg = SackFn:InvokeServer()
			SoundFX.Play(ok and "Purchase" or "Error")
			if msg then
				toast(msg, ok and "good" or "warn")
			end
		end,
	})
	-- the NEXT backpack in 3D (server builds ReplicatedStorage.Backpacks: one Model per tier), else the 🎒
	local sackVP, sackVPTier = nil, nil
	local function showSackModel(tier)
		if sackVPTier == tier then
			return
		end
		local bps = ReplicatedStorage:FindFirstChild("Backpacks")
		local src = bps and bps:FindFirstChild(tostring(tier))
		if not src then
			return
		end
		if sackVP then
			sackVP:Destroy()
		end
		sackVPTier = tier
		local mdl = src:Clone()
		local vp, cam = viewport(mdl, sackCard, {
			Size = UDim2.fromOffset(210, 210),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, 186),
			ZIndex = 3,
		})
		-- (look at the back of the bag - the side everyone sees - from up and to the side)
		local bcf, ext = mdl:GetBoundingBox()
		local r = math.max(ext.X, ext.Y, ext.Z)
		cam.CFrame = CFrame.lookAt(bcf.Position + Vector3.new(r * 1.0, r * 0.45, r * 2.3), bcf.Position)
		sackVP = vp
		UIKit.bob(vp, 4, 2, 0)
		sackIcon.Visible = false
	end
	local function refreshSack()
		local size = player:GetAttribute("SackSize") or Config.SackSize or 2
		local nextU = Config.SackUpgrades[size - (Config.SackSize or 2) + 1]
		task.spawn(showSackModel, math.min(size - (Config.SackSize or 2) + 2, #Config.SackUpgrades + 1))
		if nextU then
			sack.Rarity.Text = nextU.Name or "Upgrade"
			sack.Stat.Text = statText(tostring(nextU.Slots), "Egg Slots")
			sackBtn.SetText("$" .. F(nextU.Cost))
			sackBtn.SetColor((data and (data.Coins or 0) >= nextU.Cost) and GREEN or GREY_BTN)
		else
			sack.Rarity.Text = Config.SackUpgrades[#Config.SackUpgrades].Name or "Maxed"
			sack.Stat.Text = statText(tostring(size), "Egg Slots")
			sackBtn.SetText("MAXED")
			sackBtn.SetColor(GREY_BTN)
		end
	end
	player:GetAttributeChangedSignal("SackSize"):Connect(refreshSack)
	local function owns(t)
		return t.Cost == 0 or (data and data.Weapons and data.Weapons[t.Key]) and true or false
	end
	local cards = {}
	for i, t in ipairs(Config.Weapons) do
		local rarity = t.Rarity or "Common"
		local rc = Config.RarityColors[rarity] or WHITE
		local c = makeCard(t.Name, i, rc, rarity, (Config.WeaponCardArt and Config.WeaponCardArt[t.Key]) or t.Icon)
		if TOP_LOOK[t.Key] then
			addTopLook(c.Card, TOP_LOOK[t.Key], i)
		end
		c.Holder.Name = t.Key
		c.Stat.Text = statText("x" .. tostring(t.Damage), "Damage")
		local function useIt()
			if not WeaponFn or not data or data.Weapon == t.Key then
				return
			end
			local had = owns(t)
			local ok, msg = WeaponFn:InvokeServer(t.Key)
			if ok then
				SoundFX.Play(had and "Click" or "Purchase")
			end
			if msg then
				toast(msg, ok and "good" or "warn")
			end
		end
		-- owned: one wide Equip / Equipped
		c.Wide = button3D({
			Size = UDim2.new(1, -24, 0, BTN_H),
			Position = UDim2.new(0, 12, 1, BTN_Y),
			Color = GREEN,
			Text = "Equip",
			ZIndex = 6,
			NoTilt = true,
			Parent = c.Card,
			OnClick = useIt,
		})
		-- not owned: cash + Robux side by side
		c.Cash = button3D({
			Size = UDim2.new(0.54, -14, 0, BTN_H),
			Position = UDim2.new(0, 12, 1, BTN_Y),
			Color = GREEN,
			Text = "$" .. F(t.Cost or 0),
			ZIndex = 6,
			NoTilt = true,
			Parent = c.Card,
			OnClick = useIt,
		})
		c.Robux = button3D({
			Size = UDim2.new(0.46, -14, 0, BTN_H),
			Position = UDim2.new(0.54, 2, 1, BTN_Y),
			Color = PURPLE,
			Text = tostring(t.Robux or 0),
			ZIndex = 6,
			NoTilt = true,
			Parent = c.Card,
			OnClick = function()
				if owns(t) then
					return
				end
				local id = Config.Products["Weapon_" .. t.Key] or 0
				if id == 0 then
					toast("Robux " .. t.Name .. " is coming soon!", "info")
					return
				end
				MarketplaceService:PromptProductPurchase(player, id)
			end,
		})
		-- (the Robux icon on the left of its number)
		local rIcon = new("Frame", {
			Size = UDim2.new(0, 30, 0, 30),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 6, 0.5, 0),
			BackgroundTransparency = 1,
			ZIndex = 7,
			Parent = c.Robux.Face,
		})
		UIKit.robuxArt(rIcon)
		for _, d in ipairs(rIcon:GetDescendants()) do
			if d:IsA("GuiObject") then
				d.ZIndex = 7
			end
		end
		c.Robux.Label.Size = UDim2.new(1, -44, 1, -10)
		c.Robux.Label.Position = UDim2.fromOffset(38, 5)
		c.Def = t
		cards[t.Key] = c
	end
	local function refresh()
		refreshSack()
		for key, c in pairs(cards) do
			local t = c.Def
			local equipped = data and (data.Weapon or "Bat") == key
			local owned = owns(t)
			c.Edge.Color = equipped and WHITE or UIKit.INK
			c.Wide.Base.Visible = owned
			c.Cash.Base.Visible = not owned
			c.Robux.Base.Visible = not owned and (t.Robux or 0) > 0
			if equipped then
				c.Wide.SetText("Equipped")
				c.Wide.SetColor(GREEN)
			elseif owned then
				c.Wide.SetText("Equip")
				c.Wide.SetColor(GREEN)
			else
				c.Cash.SetColor((data and (data.Coins or 0) >= (t.Cost or 0)) and GREEN or GREY_BTN)
			end
		end
	end
	refresh()
	refreshers["Weapon Shop"] = refresh
	-- cards pop in one after another each time the shop opens
	w.Frame:GetPropertyChangedSignal("Visible"):Connect(function()
		if not w.Frame.Visible then
			return
		end
		sackScale.Scale = 0.6
		TweenService:Create(sackScale, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		for i, t in ipairs(Config.Weapons) do
			local entry = cards[t.Key]
			entry.Scale.Scale = 0.6
			task.delay(0.05 * i, function()
				TweenService:Create(entry.Scale, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			end)
		end
	end)
end)()

-- (the RANKS window is gone - ranks are removed)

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
	-- a closer camera for small cards (viewport() frames big previews with room to spare)
	function WIN.close(cam, model, k)
		local cf, ext = model:GetBoundingBox()
		local r = math.max(ext.X, ext.Y, ext.Z)
		cam.CFrame = CFrame.lookAt(cf.Position + Vector3.new(-r * 0.75, r * 0.38, -r * 1.55) * (k or 1), cf.Position)
	end
	-- the pet wearing its mutation skin (Golden / Rainbow / Void, or a mix)
	function WIN.petMut(def, mut)
		local m = WIN.pet(def)
		if mut and mut ~= "" and (Config.MutationLooks ~= false or (Config.MutSkinsOn and MutSkin.supports(m))) then
			m:SetAttribute("Icon", nil) -- (its mutation skin shows on the 3D model, not on the plain photo)
			local skins = ReplicatedStorage:FindFirstChild("PetSkins")
			local key = "Pet_" .. string.gsub(def.Name, " ", "") .. "_"
			local skin = skins
				and (
					skins:GetAttribute(key .. Config.MutKey(Config.MutList(mut)))
					or skins:GetAttribute(key .. Config.MutTop(mut))
				)
			for _, mp in ipairs(m:GetDescendants()) do
				if mp:IsA("MeshPart") and skin and string.sub(mp.Name, 1, 4) ~= "Glow" and mp.Name ~= "StudGlow" then
					mp.TextureID = skin
				end
			end
			-- block-built pets: their own texture recoloured (gold / starry void / rainbow bands - MutSkin)
			if Config.MutSkinsOn and MutSkin.supports(m) then
				MutSkin.apply(m, Config.MutTop(mut))
			end
		end
		return m
	end
	function WIN.pet(def)
		local m = withIcon(PetModels.Build(def, 1), def)
		-- (invisible helper boxes, e.g. the pen's HoverBox, would make the camera frame empty space)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Transparency >= 1 and p ~= m.PrimaryPart then
				p:Destroy()
			end
		end
		return WIN.centred(m)
	end
	-- black shape of a pet you haven't found yet
	function WIN.silhouette(def)
		local m = WIN.pet(def)
		for _, p in ipairs(m:GetDescendants()) do
			if p:IsA("BasePart") and p.Name ~= "Root" then
				p.Color = Color3.fromRGB(15, 15, 20)
				p.Material = Enum.Material.SmoothPlastic
				if p:IsA("MeshPart") then
					p.TextureID = "" -- (textured pets would stay in colour)
				end
				if string.sub(p.Name, 1, 4) == "Glow" or p.Name == "StudGlow" then
					p.Transparency = 1
				end
			elseif p:IsA("SurfaceAppearance") or p:IsA("Decal") or p:IsA("Texture") then
				p:Destroy()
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
	-- (owner: "selling is not both acending and decending" - tap the active sort again to flip it: ⬇ high first,
	-- ⬆ low first)
	local sortDesc = true
	local function pickSort(by)
		if sortBy == by then
			sortDesc = not sortDesc
		else
			sortBy, sortDesc = by, true
		end
	end
	local selected = {}
	local popIn = true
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
			pickSort("Weight")
			refresh()
		end,
	})
	vBtn = button3D({
		Size = UDim2.new(1, -16, 0, 48),
		Position = UDim2.fromOffset(8, 118), -- (room to grow into on phones)
		Color = GREEN,
		Text = "⬇ Value",
		Parent = left,
		OnClick = function()
			pickSort("Value")
			refresh()
		end,
	})
	local allBtn = button3D({
		Size = UDim2.new(1, -16, 0, 48),
		Position = UDim2.fromOffset(8, 200),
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
		Position = UDim2.fromOffset(6, 260),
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
	coinIcon(bar, UDim2.fromOffset(56, 56), UDim2.fromOffset(226, 9))
	local totalL = label({
		Size = UDim2.fromOffset(220, 46),
		Position = UDim2.fromOffset(288, 14),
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
	local selling = false -- (a double click doesn't send the sale twice)
	local function doSell()
		if selling then
			return
		end
		selling = true
		local list
		if mode == "Pets" then
			list = {}
			for _, it in ipairs(w.Items) do
				if selected[it.Key] and not it.Locked then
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
		local called, ok, msg = false, false, nil
		if SellFn then -- (if the call fails the Sell button must still unlock)
			called, ok, msg = pcall(SellFn.InvokeServer, SellFn, mode, list)
		end
		if not called then
			ok, msg = false, "Couldn't sell - try again!"
		end
		if msg then
			toast(msg, ok and "coins" or "warn")
		end
		table.clear(selected)
		selling = false
		refresh()
	end
	sellBtn.Face.Activated:Connect(function()
		if selling then
			return
		end
		local total, rare = 0, nil
		for _, it in ipairs(w.Items or {}) do
			if selected[it.Key] and not it.Locked then
				total += it.Price
				if it.Rarity and Config.RarityAtLeast(it.Rarity, "Rare") then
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
		local arrow = sortDesc and "⬇ " or "⬆ "
		wBtn.SetText((sortBy == "Weight" and arrow or "⬇ ") .. "Weight")
		vBtn.SetText((sortBy == "Value" and arrow or "⬇ ") .. "Value")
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
						Price = Config.PetSellPrice(def, p.Level, p.Mut, p.KG, p.Power),
						Inc = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG, p.Power),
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
					if Config.Eggs[egg] and Config.EggSellPrice(egg, size) > 0 then -- (not Robux/event eggs)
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
			local x, y = a.Price, b.Price
			if sortBy == "Weight" then
				x, y = a.KG, b.KG
			end
			if x == y then
				return a.Key < b.Key -- (a fixed order for ties, so flipping is a clean reverse)
			end
			if sortDesc then
				return x > y
			end
			return x < y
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
				local _, cam, mdl = viewport(
					it.Def and WIN.petMut(it.Def, it.Mut) or WIN.egg(it.Egg),
					card,
					{ Size = UDim2.fromOffset(110, 80), Position = UDim2.fromOffset(9, 16) }
				)
				WIN.close(cam, mdl)
			elseif it.Def and PetIcons[it.Def.Name] then
				-- (owner, a tester: "alot of mine dont have icons" - past the first 40 cards there was NO picture;
				-- the pet's photo is cheap, so every card gets one)
				new("ImageLabel", {
					Name = "PetPhoto",
					Size = UDim2.fromOffset(110, 80),
					Position = UDim2.fromOffset(9, 16),
					BackgroundTransparency = 1,
					Image = PetIcons[it.Def.Name],
					ScaleType = Enum.ScaleType.Fit,
					Parent = card,
				})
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
			coinIcon(priceBar, UDim2.fromOffset(28, 28), UDim2.new(0, 4, 0.5, 0), Vector2.new(0, 0.5))
			label({
				Size = UDim2.new(1, -40, 1, -8),
				Position = UDim2.fromOffset(36, 4),
				Text = "$" .. F(it.Price),
				TextColor3 = WHITE,
				Parent = priceBar,
			})
			if sel then -- a green check on the cards you picked
				local chk = new("Frame", {
					Size = UDim2.fromOffset(26, 26),
					AnchorPoint = Vector2.new(0, 1),
					Position = UDim2.new(0, 6, 1, -42), -- (bottom-left of the picture, clear of "IN PEN")
					BackgroundColor3 = GREEN,
					ZIndex = 3,
					Parent = card,
				}, { round(), stroke(BLACK, 2) })
				label({ Size = UDim2.fromScale(1, 1), Text = "✓", ZIndex = 4, Parent = chk })
			end
			if popIn then
				local sc = new("UIScale", { Scale = 0.6, Parent = card })
				task.delay(0.025 * math.min(i, 24), function()
					TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				end)
			end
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
		popIn = false
		-- (a grid cell is too narrow for the message: it sits over the grid instead)
		local oldMsg = w.Body:FindFirstChild("EmptyMsg")
		if oldMsg then
			oldMsg:Destroy()
		end
		if #items == 0 then
			label({
				Name = "EmptyMsg",
				Size = UDim2.new(1, -206, 0, 70),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.new(0.5, 90, 0.5, -37),
				Text = mode == "Pets" and "Nothing to sell here yet.\nLocked pets are kept safe."
					or "No eggs to sell yet.\nSteal some from the stages!",
				TextWrapped = true,
				ZIndex = 5,
				Parent = w.Body,
			})
		end
	end
	refreshers.Sell = refresh
	local tabs = {}
	local function selectTab(m)
		for k, t in pairs(tabs) do
			t.Edge.Color = k == m and Color3.fromRGB(110, 255, 90) or BLACK
			t.Edge.Thickness = k == m and 3 or 2
			t.Box.BackgroundColor3 = k == m and Color3.fromRGB(70, 110, 60) or Color3.fromRGB(70, 72, 84)
		end
	end
	for i, info in ipairs({ { "Pets", "Pets" }, { "Eggs", "Eggs" } }) do
		local key = info[1]
		local box = new("TextButton", {
			Name = key,
			Size = UDim2.fromOffset(118, 124),
			BackgroundColor3 = Color3.fromRGB(70, 72, 84),
			AutoButtonColor = false,
			Text = "",
			LayoutOrder = i,
			Parent = w.Side,
		}, { corner(8) })
		local edge = stroke(BLACK, 2)
		edge.Parent = box
		label({ Size = UDim2.new(1, -8, 0, 28), Position = UDim2.fromOffset(4, 4), Text = key, Parent = box })
		local _, cam, mdl = viewport(
			key == "Pets" and WIN.pet(Config.GetPetDef("Puppy")) or WIN.egg(Config.StageEggOrder[1]),
			box,
			{ Size = UDim2.new(1, -16, 1, -40), Position = UDim2.fromOffset(8, 34) }
		)
		WIN.close(cam, mdl, 1.15)
		local sc = new("UIScale", { Parent = box })
		box.MouseEnter:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1.06 }):Play()
		end)
		box.MouseLeave:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15), { Scale = 1 }):Play()
		end)
		box.Activated:Connect(function()
			SoundFX.Play("Click")
			mode = key
			table.clear(selected)
			selectTab(key)
			popIn = true
			refresh()
		end)
		tabs[key] = { Box = box, Edge = edge }
	end
	selectTab("Pets")
	w.Frame:GetPropertyChangedSignal("Visible"):Connect(function()
		if w.Frame.Visible then
			popIn = true
		end
	end)
end)();

-- =====================================================================
-- FUSION LAB (the Fuse Machine): 3 of the same pet -> 1 pet with the next mutation, as heavy as all 3.
-- Left: 3 slots on a pipe. Middle: the glowing chamber (silhouette until all 3 are in, "0/3") + FUSE.
-- Right: the mutations a fuse can add, the one this fuse gives highlighted. "+" opens the Pick a Pet window.
-- =====================================================================
(function()
	local FuseFn = Remotes:WaitForChild("Fuse", 20)
	local LAB = Color3.fromRGB(170, 70, 235)
	local w = makeWindow("Fuse", "⚗️", LAB, UDim2.fromOffset(900, 520))
	if w.Title then
		w.Title.Text = "FUSION LAB"
	end
	local SLOT_BG = Color3.fromRGB(34, 22, 52)
	local picks = { nil, nil, nil }
	local refresh, picker
	local function petById(id)
		for _, p in ipairs(data and data.Pets or {}) do
			if p.Id == id then
				return p
			end
		end
	end
	-- ---------------------------------------------------------------- left: 3 slots on a pipe
	local slots = {}
	for i = 1, 3 do
		local sf = new("Frame", {
			Size = UDim2.fromOffset(196, 128),
			Position = UDim2.fromOffset(0, (i - 1) * 140),
			BackgroundColor3 = SLOT_BG,
			Parent = w.Body,
		}, { corner(10), stroke(Color3.fromRGB(110, 80, 150), 2) })
		local holder = new("Frame", {
			Size = UDim2.new(1, -10, 1, -30),
			Position = UDim2.fromOffset(5, 4),
			BackgroundTransparency = 1,
			Parent = sf,
		})
		local name = label({
			Size = UDim2.new(1, -36, 0, 22),
			Position = UDim2.new(0, 6, 1, -26),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = sf,
		})
		local plus = button3D({
			Size = UDim2.fromOffset(84, 70),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Color = GREEN,
			Text = "+",
			Parent = sf,
			OnClick = function()
				picker(i)
			end,
		})
		local clear = button3D({
			Size = UDim2.fromOffset(40, 40), -- (30 was 15 px on a phone)
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -4, 0, 4),
			Color = RED,
			Text = "X",
			NoTilt = true,
			Parent = sf,
			OnClick = function()
				picks[i] = nil
				refresh()
			end,
		})
		slots[i] = { Frame = sf, Holder = holder, Name = name, Plus = plus, Clear = clear }
	end
	-- the pipe joining the slots to the chamber
	new("Frame", {
		Size = UDim2.fromOffset(12, 296),
		Position = UDim2.fromOffset(206, 64),
		BackgroundColor3 = Color3.fromRGB(120, 70, 190),
		Parent = w.Body,
	}, { corner(6), stroke(BLACK, 2) })
	for i = 1, 3 do
		new("Frame", {
			Size = UDim2.fromOffset(18, 10),
			Position = UDim2.fromOffset(196, 59 + (i - 1) * 140),
			BackgroundColor3 = Color3.fromRGB(120, 70, 190),
			Parent = w.Body,
		}, { stroke(BLACK, 2) })
		local bolt = new("Frame", {
			Size = UDim2.fromOffset(18, 18),
			Position = UDim2.fromOffset(203, 55 + (i - 1) * 140),
			BackgroundColor3 = Color3.fromRGB(160, 110, 230),
			Parent = w.Body,
		}, { corner(4), stroke(BLACK, 2) })
		UIKit.breathe(bolt, 0.1, 3, i)
	end
	-- ---------------------------------------------------------------- middle: the chamber
	local chamber = new("Frame", {
		Size = UDim2.fromOffset(340, 340),
		Position = UDim2.fromOffset(226, 0),
		BackgroundColor3 = WHITE,
		ClipsDescendants = true,
		Parent = w.Body,
	}, {
		corner(12),
		stroke(Color3.fromRGB(70, 40, 110), 3),
		new("UIGradient", {
			Rotation = 90,
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(60, 40, 140)),
				ColorSequenceKeypoint.new(0.55, Color3.fromRGB(200, 70, 220)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(70, 30, 120)),
			}),
		}),
	})
	local rays = UIKit.rays(chamber, UDim2.fromScale(0.5, 0.55), 1.4, Color3.fromRGB(255, 200, 255), 1)
	UIKit.loop(rays, function(t)
		rays.Rotation = t * 12
	end)
	for _, x in ipairs({ 0.06, 0.94 }) do -- neon light strips down the sides
		local strip = new("Frame", {
			Size = UDim2.fromOffset(8, 220),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(x, 0.52),
			BackgroundColor3 = Color3.fromRGB(90, 230, 255),
			BorderSizePixel = 0,
			ZIndex = 2,
			Parent = chamber,
		}, { corner(4) })
		UIKit.loop(strip, function(t)
			strip.BackgroundTransparency = 0.15 + 0.35 * (0.5 + 0.5 * math.sin(t * 3 + x * 6))
		end)
	end
	-- the glowing platform the pet stands on
	local pad0 = new("Frame", {
		Size = UDim2.fromOffset(200, 40),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 1, -64),
		BackgroundColor3 = Color3.fromRGB(255, 190, 255),
		BackgroundTransparency = 0.35,
		ZIndex = 2,
		Parent = chamber,
	}, { new("UICorner", { CornerRadius = UDim.new(0.5, 0) }), stroke(WHITE, 2, 0.3) })
	UIKit.breathe(pad0, 0.06, 2.4)
	local headline = label({
		Size = UDim2.new(1, -20, 0, 38),
		Position = UDim2.fromOffset(10, 10),
		Text = "Add 3 Pets",
		ZIndex = 4,
		Parent = chamber,
	})
	local stage = new("Frame", {
		Size = UDim2.fromOffset(220, 200),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -66),
		BackgroundTransparency = 1,
		ZIndex = 3,
		Parent = chamber,
	})
	UIKit.bob(stage, 5, 3)
	local counter = label({
		Size = UDim2.new(1, 0, 0, 30),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -10),
		Text = "0/3",
		ZIndex = 4,
		Parent = chamber,
	})
	local chamberHome = chamber.Position -- (where the shake always settles back to)
	local fusing = false
	local flash = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 1,
		ZIndex = 8,
		Parent = chamber,
	})
	local fuseBtn
	fuseBtn = button3D({
		Size = UDim2.fromOffset(300, 64),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0, 226 + 170, 0, 352),
		Color = Color3.fromRGB(110, 115, 135),
		Text = "FUSE",
		Parent = w.Body,
		OnClick = function()
			if fusing then
				return -- (a double click doesn't fuse twice or leave the chamber shaken off-centre)
			end
			local ids = {}
			for i = 1, 3 do
				if picks[i] then
					table.insert(ids, picks[i])
				end
			end
			if #ids < 3 or not FuseFn then
				toast("Add 3 of the same pet first!", "info")
				return
			end
			fusing = true
			-- the chamber shakes, then a white flash
			local home = chamberHome
			for k = 1, 8 do
				chamber.Position = home + UDim2.fromOffset(math.random(-5, 5), math.random(-4, 4))
				task.wait(0.03)
			end
			chamber.Position = home
			-- (if the call itself fails the button must still unlock, not stay "fusing" forever)
			local called, ok, msg = pcall(FuseFn.InvokeServer, FuseFn, ids)
			if not called then
				ok, msg = false, "Couldn't fuse - try again!"
			end
			flash.BackgroundTransparency = 0
			TweenService:Create(flash, TweenInfo.new(0.6), { BackgroundTransparency = 1 }):Play()
			if ok then
				picks = { nil, nil, nil }
				SoundFX.Play("RevealRare")
			elseif msg then
				toast(msg, "warn")
			end
			fusing = false
			refresh()
		end,
	})
	-- ---------------------------------------------------------------- right: the mutation list
	label({
		Size = UDim2.fromOffset(290, 32),
		Position = UDim2.fromOffset(578, 0),
		Text = "POSSIBLE MUTATIONS",
		TextColor3 = Color3.fromRGB(255, 200, 255),
		Parent = w.Body,
	})
	local rows = {}
	for i, k in ipairs(Config.MutationOrder) do
		local m = Config.Mutations[k]
		local row = new("Frame", {
			Size = UDim2.fromOffset(290, 70),
			Position = UDim2.fromOffset(578, 40 + (i - 1) * 80),
			BackgroundColor3 = WHITE,
			Parent = w.Body,
		}, {
			corner(10),
			new("UIGradient", {
				Color = ColorSequence.new(m.Color, darken(m.Color, 0.6)),
			}),
		})
		local edge = stroke(BLACK, 2)
		edge.Parent = row
		label({
			Size = UDim2.fromOffset(52, 52),
			Position = UDim2.fromOffset(8, 9),
			Text = m.Icon,
			NoStroke = true,
			Parent = row,
		})
		label({
			Size = UDim2.fromOffset(150, 30),
			Position = UDim2.fromOffset(66, 8),
			Text = m.Name,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = row,
		})
		label({
			Size = UDim2.fromOffset(150, 20),
			Position = UDim2.fromOffset(67, 40),
			Text = "x" .. m.Mult .. " Cash",
			Font = BODY,
			TextXAlignment = Enum.TextXAlignment.Left,
			TextColor3 = Color3.fromRGB(150, 255, 140),
			Parent = row,
		})
		local tag = label({
			Size = UDim2.fromOffset(80, 30),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -10, 0.5, 0),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Right,
			Parent = row,
		})
		local sc = new("UIScale", { Parent = row })
		rows[k] = { Row = row, Edge = edge, Tag = tag, Scale = sc }
	end
	local foot = label({
		Size = UDim2.fromOffset(290, 70),
		Position = UDim2.fromOffset(578, 288),
		Text = "",
		RichText = true,
		TextWrapped = true,
		Font = BODY,
		Parent = w.Body,
	})
	-- ---------------------------------------------------------------- refresh
	refresh = function()
		if not data then
			return
		end
		local first, n = nil, 0
		for i = 1, 3 do
			local p = picks[i] and petById(picks[i])
			if p and data.Locked and data.Locked[tostring(p.Id)] then
				p = nil -- locked since it was picked: locked pets can't be fused
			end
			if not p then
				picks[i] = nil
			end
			local s = slots[i]
			for _, c in ipairs(s.Holder:GetChildren()) do
				c:Destroy()
			end
			if p then
				n += 1
				first = first or p
				local def = Config.GetPetDef(p.Name)
				local _, cam, mdl = viewport(WIN.petMut(def, p.Mut), s.Holder, { Size = UDim2.fromScale(1, 1) })
				WIN.close(cam, mdl)
				local mi = Config.MutInfo(p.Mut)
				s.Name.Text = (mi and (mi.Icon .. " ") or "") .. p.Name
				s.Name.TextColor3 = Config.RarityColors[def.Rarity] or WHITE
				s.Plus.Base.Visible = false
				s.Clear.Base.Visible = true
			else
				s.Name.Text = ""
				s.Plus.Base.Visible = true
				s.Clear.Base.Visible = false
			end
		end
		for _, c in ipairs(stage:GetChildren()) do
			c:Destroy()
		end
		local nextMut = first and Config.FuseResult(first.Mut or "")
		if first then
			local def = Config.GetPetDef(first.Name)
			viewport(
				n == 3 and WIN.pet(def) or WIN.silhouette(def),
				stage,
				{ Size = UDim2.fromScale(1, 1), ZIndex = 3 }
			)
			headline.Text = n == 3 and ("Ready: " .. first.Name .. "!") or ("Add " .. (3 - n) .. " more " .. first.Name)
		else
			viewport(WIN.silhouette(Config.GetPetDef("Puppy")), stage, { Size = UDim2.fromScale(1, 1), ZIndex = 3 })
			headline.Text = "Add 3 Pets"
		end
		counter.Text = n .. "/3"
		fuseBtn.SetColor(n == 3 and GREEN or Color3.fromRGB(110, 115, 135))
		local have = first and Config.MutList(first.Mut or "") or {}
		for k, r in pairs(rows) do
			local owned = table.find(have, k) ~= nil
			local isNext = nextMut ~= nil and table.find(Config.MutList(nextMut), k) ~= nil and not owned
			r.Tag.Text = isNext and "NEXT!" or (owned and "✓" or "")
			r.Tag.TextColor3 = isNext and GOLD or Color3.fromRGB(150, 255, 140)
			r.Edge.Color = isNext and GOLD or BLACK
			r.Edge.Thickness = isNext and 3 or 2
			r.Row.BackgroundTransparency = (owned and not isNext) and 0.35 or 0
			r.Scale.Scale = isNext and 1.04 or 1
		end
		if first and not nextMut then
			foot.Text = "This pet already has <b>all 3</b> mutations!"
		elseif first then
			foot.Text = 'Fusing adds <font color="#FFD24A">'
				.. Config.MutInfo(nextMut).Name
				.. "</font>, and the new pet weighs as much as all 3!"
		else
			foot.Text =
				'Every fuse adds the <font color="#FFD24A">next mutation</font>, and the new pet weighs as much as all 3!'
		end
	end
	refreshers.Fuse = refresh
	-- ---------------------------------------------------------------- Pick a Pet
	picker = function(slot)
		local first
		for i = 1, 3 do
			if picks[i] then
				first = petById(picks[i])
				break
			end
		end
		local sortBy = "Value"
		local shade = new("TextButton", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.35,
			Text = "",
			AutoButtonColor = false,
			ZIndex = 40,
			Parent = w.Frame,
		}, { corner(16) })
		local box = new("Frame", {
			Size = UDim2.new(1, -40, 1, -30),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundColor3 = Color3.fromRGB(26, 27, 34),
			ZIndex = 41,
			Parent = shade,
		}, { corner(12), stroke(BLACK, 4) })
		local bar = new("Frame", {
			Size = UDim2.new(1, 0, 0, 60),
			BackgroundColor3 = GREEN,
			ZIndex = 42,
			Parent = box,
		}, { corner(12), grad(lighten(GREEN, 0.2), darken(GREEN, 0.15), 90) })
		label({
			Size = UDim2.new(1, -100, 1, -12),
			Position = UDim2.fromOffset(20, 6),
			Text = first and ("Pick another " .. first.Name) or "Pick a Pet",
			TextXAlignment = Enum.TextXAlignment.Left,
			ZIndex = 43,
			Parent = bar,
		})
		local function close()
			shade:Destroy()
		end
		button3D({
			Size = UDim2.fromOffset(48, 48),
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -8, 0.5, 0),
			Color = RED,
			Text = "X",
			ZIndex = 43,
			Parent = bar,
			OnClick = close,
		})
		local side = new("Frame", {
			Size = UDim2.new(0, 150, 1, -140),
			Position = UDim2.fromOffset(10, 70),
			BackgroundColor3 = Color3.fromRGB(20, 21, 27),
			ZIndex = 42,
			Parent = box,
		}, { corner(8) })
		label({
			Size = UDim2.new(1, 0, 0, 28),
			Position = UDim2.fromOffset(0, 6),
			Text = "Sort By:",
			ZIndex = 43,
			Parent = side,
		})
		local grid = new("ScrollingFrame", {
			Size = UDim2.new(1, -180, 1, -140),
			Position = UDim2.fromOffset(170, 70),
			BackgroundColor3 = Color3.fromRGB(20, 21, 27),
			BorderSizePixel = 0,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 8,
			ZIndex = 42,
			Parent = box,
		}, {
			corner(8),
			pad(8),
			new("UIGridLayout", {
				CellSize = UDim2.fromOffset(118, 132),
				CellPadding = UDim2.fromOffset(8, 8),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		})
		local hint = new("Frame", {
			Size = UDim2.new(1, -20, 0, 56),
			Position = UDim2.new(0, 10, 1, -64),
			BackgroundColor3 = Color3.fromRGB(8, 8, 12),
			ZIndex = 42,
			Parent = box,
		}, { corner(8) })
		label({
			Size = UDim2.new(1, -30, 1, -14),
			Position = UDim2.fromOffset(20, 7),
			Text = "Pick 3 of the same pet!  Locked pets are kept safe.",
			TextXAlignment = Enum.TextXAlignment.Left,
			ZIndex = 43,
			Parent = hint,
		})
		local fill
		local wB, vB
		wB = button3D({
			Size = UDim2.new(1, -16, 0, 44),
			Position = UDim2.fromOffset(8, 40),
			Color = Color3.fromRGB(110, 115, 135),
			Text = "⬇ Weight",
			ZIndex = 43,
			Parent = side,
			OnClick = function()
				sortBy = "Weight"
				fill()
			end,
		})
		vB = button3D({
			Size = UDim2.new(1, -16, 0, 44),
			Position = UDim2.fromOffset(8, 92),
			Color = GREEN,
			Text = "⬇ Value",
			ZIndex = 43,
			Parent = side,
			OnClick = function()
				sortBy = "Value"
				fill()
			end,
		})
		local used = {}
		for i = 1, 3 do
			if picks[i] then
				used[picks[i]] = true
			end
		end
		fill = function()
			wB.SetColor(sortBy == "Weight" and GREEN or Color3.fromRGB(110, 115, 135))
			vB.SetColor(sortBy == "Value" and GREEN or Color3.fromRGB(110, 115, 135))
			for _, c in ipairs(grid:GetChildren()) do
				if c:IsA("GuiObject") then
					c:Destroy()
				end
			end
			local list = {}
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
					table.insert(
						list,
						{ P = p, Def = def, Value = Config.PetSellPrice(def, p.Level, p.Mut, p.KG, p.Power) }
					)
				end
			end
			table.sort(list, function(a, b)
				if sortBy == "Weight" then
					return (a.P.KG or 1) > (b.P.KG or 1)
				end
				return a.Value > b.Value
			end)
			for i, it in ipairs(list) do
				local p, def = it.P, it.Def
				local c = new("TextButton", {
					Text = "",
					AutoButtonColor = false,
					BackgroundColor3 = Color3.fromRGB(40, 42, 54),
					ZIndex = 43,
					LayoutOrder = i,
					Parent = grid,
				}, { corner(10), stroke(Config.RarityColors[def.Rarity], 2) })
				if i <= 40 then
					local _, cam, mdl = viewport(
						WIN.petMut(def, p.Mut),
						c,
						{ Size = UDim2.fromOffset(104, 80), Position = UDim2.fromOffset(7, 18), ZIndex = 43 }
					)
					WIN.close(cam, mdl)
				end
				label({
					Size = UDim2.new(1, -8, 0, 16),
					Position = UDim2.fromOffset(4, 3),
					Text = "(" .. F(p.KG or 1) .. "Kg)",
					Font = BODY,
					TextXAlignment = Enum.TextXAlignment.Left,
					TextColor3 = Color3.fromRGB(190, 195, 210),
					ZIndex = 44,
					Parent = c,
				})
				local mi = Config.MutInfo(p.Mut)
				label({
					Size = UDim2.new(1, -6, 0, 26),
					Position = UDim2.new(0, 3, 1, -30),
					Text = (mi and (mi.Icon .. " ") or "") .. p.Name,
					ZIndex = 44,
					Parent = c,
				})
				local sc = new("UIScale", { Scale = 0.6, Parent = c })
				task.delay(0.025 * math.min(i, 20), function()
					TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				end)
				c.Activated:Connect(function()
					SoundFX.Play("Click")
					picks[slot] = p.Id
					close()
					refresh()
				end)
			end
			if #list == 0 then
				label({
					Size = UDim2.fromOffset(420, 60),
					Text = first and ("You don't have another " .. first.Name .. "!")
						or "No pets to fuse yet.\nLocked pets are kept safe.",
					Font = BODY,
					TextWrapped = true,
					ZIndex = 44,
					Parent = grid,
				})
			end
		end
		fill()
		local sc = new("UIScale", { Scale = 0.7, Parent = box })
		TweenService:Create(sc, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	end
end)();

-- =====================================================================
-- PET INDEX v6 - laid out like the reference pet game's Index (owner: "can u give me an index fully like this"):
-- purple title bar, dark olive body. LEFT: a scroll of egg sections (the stage's painted art, its pets as 4-wide
-- rarity tiles, a found bar) and a big blue "Claim!(n)" that claims every finished egg. RIGHT: the picked pet's
-- card (photo, name, rarity, $/s) and its egg's Rewards box + Claim. Normal / Limited buttons outside on the right.
-- Pet PHOTOS only (PetIcons) - a dark silhouette of the photo until found; no 3D model per tile (that lagged)
-- =====================================================================
(function()
	local ClaimFn = Remotes:WaitForChild("ClaimIndex", 20)
	local CollectionService = game:GetService("CollectionService")
	local PURPLE = Color3.fromRGB(196, 66, 238)
	-- (owner: "ours does not look like this" + the reference: a brighter olive body, a sky-blue Claim, a wider grid of
	-- square tiles, a narrower pet card column)
	local OLIVE = Color3.fromRGB(54, 66, 30)
	local PANEL = Color3.fromRGB(34, 42, 18)
	local CLAIM_BLUE = Color3.fromRGB(30, 180, 255)
	local GREY_BTN = Color3.fromRGB(150, 152, 160)
	-- painted stage scenes (tools/flux_index_art.py -> UI/index_art, uploaded with tools/roblox_upload.py)
	local ART = {
		Meadow = "rbxassetid://73642733490284",
		Desert = "rbxassetid://82120066081757",
		Frozen = "rbxassetid://80170566361153",
		Volcano = "rbxassetid://124871031254456",
		Storm = "rbxassetid://77845416766236",
		Cosmic = "rbxassetid://100751392621179",
		Jungle = "rbxassetid://94182952166314",
		Abyss = "rbxassetid://97474320321434",
		Candy = "rbxassetid://113716681311018",
		Crystal = "rbxassetid://139988594820631",
		Wasteland = "rbxassetid://89767186462429",
		Shadow = "rbxassetid://102975245082321",
		Thunderstorm = "rbxassetid://83263336075210",
		["Secret"] = "rbxassetid://88643902633742",
	}
	local DIAMOND = "rbxassetid://101285322894511" -- the white diamond lattice tile on the pet card + Claim buttons
	-- (owner: "add the index too cause i have to go into index to load the pets": the Index's pictures - its stage
	-- scenes, every pet + egg photo, the lattice - are fetched in the background a few seconds after you join, so they're
	-- there before you ever open it; its 3D pet models come from the loading screen's preload)
	task.delay(4, function()
		local ids = { DIAMOND }
		for _, id in pairs(ART) do
			table.insert(ids, id)
		end
		for _, modName in ipairs({ "PetIcons", "EggIcons" }) do
			local okM, m = pcall(require, ReplicatedStorage:WaitForChild(modName, 10))
			if okM and type(m) == "table" then
				for _, id in pairs(m) do
					table.insert(ids, id)
				end
			end
		end
		pcall(function()
			game:GetService("ContentProvider"):PreloadAsync(ids)
		end)
	end)
	local w = makeWindow("Index", "📖", PURPLE, UDim2.fromOffset(1060, 540))
	w.Frame.BackgroundColor3 = OLIVE
	-- see-through body like the reference (owner: "it has like clear backround"): the game shows faintly behind
	w.Frame.BackgroundTransparency = 0.3
	do
		local inset = w.Frame:FindFirstChild("Inset")
		if inset then
			inset.BackgroundColor3 = PANEL
			inset.BackgroundTransparency = 0.55
		end
	end
	local function hasPet(name, v)
		if not data then
			return false
		end
		if v == "Normal" then
			return data.Index and data.Index[name]
		end
		return data.IndexMut and data.IndexMut[name .. "|" .. v] or false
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
	local function claimable(key, d)
		d = d or data
		local f, t = countFound(key, "Normal")
		return Config.IndexRewards[key] ~= nil and t > 0 and f == t and not (d and d.IndexClaims and d.IndexClaims[key])
	end
	local function claimKeys()
		local list = {}
		for _, k in ipairs(Config.EggOrder) do
			if claimable(k) then
				table.insert(list, k)
			end
		end
		return list
	end
	table.insert(syncHooks, function(d)
		local n = 0
		for key in pairs(Config.IndexRewards) do
			if claimable(key, d) then
				n += 1
			end
		end
		gui:SetAttribute("BadgeIndex", n)
	end)
	local function seq(colors)
		if #colors == 1 then
			return ColorSequence.new(colors[1])
		end
		local kp = {}
		for i, c in ipairs(colors) do
			table.insert(kp, ColorSequenceKeypoint.new((i - 1) / (#colors - 1), c))
		end
		return ColorSequence.new(kp)
	end
	local function rarityColors(r)
		local g = Config.RarityGradient and Config.RarityGradient[r]
		return g and #g >= 2 and g or nil
	end
	-- the moving rarity words / tiles (owner: "wheres the animated icon thing for each"): the same rule as the pets'
	-- name tags - Legendary and up shimmer (ClientFX moves every "RarityShimmer" gradient), Omega glitches
	local SHIMMER = { Legendary = true, Mythic = true, Eternal = true, Cosmic = true, Omega = true, Secret = true }
	local function rarityGrad(r, parent, rot)
		local g = rarityColors(r)
		if not g then
			return nil
		end
		local ug = new("UIGradient")
		if r == "Secret" and #g >= 3 then -- (a hard split: the top half white, the bottom grey)
			ug.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, g[1]),
				ColorSequenceKeypoint.new(0.52, g[2]),
				ColorSequenceKeypoint.new(0.53, g[3]),
				ColorSequenceKeypoint.new(1, g[3]),
			})
			ug.Rotation = 90
		else
			ug.Color = seq(g)
			ug.Rotation = rot or (#g > 2 and 0 or 90)
		end
		if SHIMMER[r] then
			CollectionService:AddTag(ug, "RarityShimmer")
		end
		ug.Parent = parent
		return ug
	end
	local function diamonds(parent, color, transparency, z)
		return new("ImageLabel", {
			Name = "Diamonds",
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Image = DIAMOND,
			ImageColor3 = color,
			ImageTransparency = transparency,
			ScaleType = Enum.ScaleType.Tile,
			TileSize = UDim2.fromOffset(44, 44),
			ZIndex = z or 1,
			Parent = parent,
		}, { UIKit.corner() })
	end

	-- ---------------------------------------------------------------- layout (body = 928 x 486)
	local LEFT_W, RIGHT_W = 740, 276
	local CLAIM_H = 60
	local leftPanel = new("Frame", {
		Name = "IndexLeft",
		Size = UDim2.new(0, LEFT_W, 1, -(CLAIM_H + 12)),
		BackgroundColor3 = PANEL,
		BackgroundTransparency = 0.5,
		Parent = w.Body,
	}, { UIKit.corner(), UIKit.border(UIKit.INK, 3) })
	UIKit.studs(leftPanel, 0.9, 20)
	local scroller = new("ScrollingFrame", {
		Name = "IndexScroll",
		Size = UDim2.new(1, -8, 1, -12),
		Position = UDim2.fromOffset(6, 6),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollBarThickness = 8,
		ScrollBarImageColor3 = Color3.fromRGB(150, 160, 110),
		ScrollingDirection = Enum.ScrollingDirection.Y,
		Parent = leftPanel,
	}, {
		new("UIListLayout", { Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
		pad(4, 4, 12, 6),
	})
	-- one egg per page: the scroll's visible height (body 486 - Claim row 72 - scroll inset 12 - padding 10), and
	-- when the scrolling stops it settles on the nearest page
	local PAGE_H = 352 -- (body 446 - Claim row 72 - scroll inset 12 - padding 10)
	local STEP = PAGE_H + 12
	do
		local lastY, still = -1, 0
		RunService.Heartbeat:Connect(function(dt)
			if not w.Frame.Visible then
				return
			end
			local y = scroller.CanvasPosition.Y
			if math.abs(y - lastY) > 0.5 then
				lastY, still = y, 0
				return
			end
			local was = still
			still += dt
			if
				was < 0.2
				and still >= 0.2
				and not UserInputService:IsMouseButtonPressed(Enum.UserInputType.MouseButton1)
			then
				-- (CanvasPosition is in layout units; the Absolute sizes include the window's UIScale)
				local sc = scroller.AbsoluteSize.Y / (PAGE_H + 10)
				local maxY =
					math.max(0, (scroller.AbsoluteCanvasSize.Y - scroller.AbsoluteWindowSize.Y) / math.max(sc, 0.01))
				local target = math.min(math.floor(y / STEP + 0.5) * STEP, maxY)
				if math.abs(target - y) > 1 then
					TweenService:Create(scroller, TweenInfo.new(0.2, Enum.EasingStyle.Quad), {
						CanvasPosition = Vector2.new(0, target),
					}):Play()
				end
			end
		end)
	end
	local right = new("Frame", {
		Name = "IndexRight",
		Size = UDim2.new(0, RIGHT_W, 1, 0),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.fromScale(1, 0),
		BackgroundTransparency = 1,
		Parent = w.Body,
	})

	-- the picked pet's card: white diamond card, its photo in a dark frame, name / rarity / income
	local CARD_H = 262
	local card = new("Frame", {
		Name = "PetCard",
		Size = UDim2.new(1, 0, 0, CARD_H),
		BackgroundColor3 = Color3.fromRGB(236, 236, 240),
		Parent = right,
	}, { UIKit.corner(), UIKit.border(UIKit.INK, 3), UIKit.grad(WHITE, Color3.fromRGB(205, 205, 212)) })
	diamonds(card, Color3.fromRGB(150, 150, 160), 0.55, 1)
	local photoBox = new("Frame", {
		Name = "PhotoBox",
		Size = UDim2.fromOffset(204, 128),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 16),
		BackgroundColor3 = Color3.fromRGB(46, 46, 52),
		ZIndex = 2,
		Parent = card,
	}, { UIKit.corner(), UIKit.border(UIKit.INK, 3) })
	local cardName = UIKit.text({
		Name = "PetName",
		Size = UDim2.new(1, -24, 0, 38),
		Position = UDim2.fromOffset(12, 150),
		Text = "",
		ZIndex = 3,
		Parent = card,
	})
	local cardRarity = UIKit.text({
		Name = "Rarity",
		Size = UDim2.new(1, -24, 0, 36),
		Position = UDim2.fromOffset(12, 186),
		Text = "",
		ZIndex = 3,
		Parent = card,
	})
	local cardIncome = UIKit.text({
		Name = "Income",
		Size = UDim2.new(1, -24, 0, 36),
		Position = UDim2.fromOffset(12, 220),
		Text = "",
		TextColor3 = Color3.fromRGB(110, 255, 70),
		ZIndex = 3,
		Parent = card,
	})
	-- the Golden / Rainbow / Void versions you've had: little dots in the card's top-right corner
	local cardDots = new("Frame", {
		Name = "Versions",
		Size = UDim2.fromOffset(18, 70),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -8, 0, 18),
		BackgroundTransparency = 1,
		ZIndex = 3,
		Parent = card,
	}, {
		new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }),
	})

	-- the Rewards box for the picked pet's egg
	local rewards = new("Frame", {
		Name = "Rewards",
		Size = UDim2.new(1, 0, 1, -(CARD_H + 12)),
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.fromScale(0, 1),
		BackgroundColor3 = Color3.fromRGB(50, 110, 24),
		Parent = right,
	}, {
		UIKit.corner(),
		UIKit.border(UIKit.INK, 3),
		UIKit.grad(Color3.fromRGB(66, 134, 30), Color3.fromRGB(38, 88, 16)),
	})
	UIKit.studs(rewards, 0.9, 20)
	UIKit.text({
		Size = UDim2.fromOffset(120, 22),
		Position = UDim2.fromOffset(12, 6),
		Text = "Rewards:",
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 2,
		Parent = rewards,
	})
	local rewardRow = new("Frame", {
		Size = UDim2.new(1, -20, 0, 78),
		Position = UDim2.fromOffset(10, 30),
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = rewards,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			Padding = UDim.new(0, 14),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local rewardClaim -- (rebuilt when its colour changes)

	-- ---------------------------------------------------------------- the big "Claim!(n)" + its book
	local bigClaim
	local function claimAll()
		local keys = claimKeys()
		if not ClaimFn or #keys == 0 then
			toast("Find every pet in an egg to claim its reward!", "warn")
			return
		end
		task.spawn(function()
			local got = 0
			local lastMsg
			for _, k in ipairs(keys) do
				local ok, msg = ClaimFn:InvokeServer(k)
				if ok then
					got += 1
				end
				lastMsg = msg or lastMsg
			end
			if got > 0 then
				SoundFX.Play("Reward")
				toast(got > 1 and ("Claimed " .. got .. " Index rewards!") or (lastMsg or "Claimed!"), "legendary")
			elseif lastMsg then
				toast(lastMsg, "warn")
			end
		end)
	end
	bigClaim = UIKit.button({
		Name = "ClaimAll",
		Size = UDim2.new(0, LEFT_W - 40, 0, CLAIM_H - 6),
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.new(0, 40, 1, -4),
		Color = CLAIM_BLUE,
		Text = "Claim!",
		Parent = w.Body,
		OnClick = claimAll,
	})
	diamonds(bigClaim.Face, WHITE, 0.82, bigClaim.Face.ZIndex)
	bigClaim.Label.Size = UDim2.new(1, -120, 0.66, 0)
	bigClaim.Label.ZIndex = bigClaim.Face.ZIndex + 1
	-- a chunky blue book (block-built, standing still) at the Claim button's left end, like the reference
	do
		local m = Instance.new("Model")
		local function part(size, cf, col)
			new("Part", {
				Size = size,
				CFrame = cf,
				Color = col,
				Material = Enum.Material.SmoothPlastic,
				Anchored = true,
				Parent = m,
			})
		end
		local blue, dark = Color3.fromRGB(40, 140, 255), Color3.fromRGB(20, 80, 200)
		part(Vector3.new(0.22, 2.4, 1.8), CFrame.new(-0.5, 0, 0), blue) -- front cover (faces the camera)
		part(Vector3.new(0.22, 2.4, 1.8), CFrame.new(0.5, 0, 0), dark) -- back cover
		part(Vector3.new(0.8, 2.24, 1.66), CFrame.new(0, 0, 0.04), Color3.fromRGB(250, 250, 240)) -- pages
		part(Vector3.new(1.2, 2.4, 0.22), CFrame.new(0, 0, -0.84), dark) -- spine
		part(Vector3.new(0.06, 0.5, 1.1), CFrame.new(-0.63, 0.55, 0.05), Color3.fromRGB(160, 215, 255)) -- label
		part(Vector3.new(0.06, 0.12, 1.1), CFrame.new(-0.63, 0.05, 0.05), Color3.fromRGB(160, 215, 255))
		local _, cam = viewport(m, w.Body, {
			Name = "Book",
			Size = UDim2.fromOffset(92, 92),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0, 36, 1, -CLAIM_H / 2 - 6),
			Rotation = -10,
			ZIndex = 6,
		})
		cam.CFrame = CFrame.lookAt(Vector3.new(-5.2, 1.2, 2.6), Vector3.zero)
	end

	-- ---------------------------------------------------------------- Normal / Limited, outside on the right
	local group = "Normal"
	local refresh
	-- (the window + its tabs are centred together: windowFit leaves 140 px for tabs, these are 150)
	w.Side.Size = UDim2.fromOffset(150, 160)
	w.Side.Position = UDim2.new(1, 10, 0, 74)
	w.Frame.AnchorPoint = Vector2.new(0.5 + 40 / 1060, 0.5)
	-- each tab shows a real 3D egg (owner: "make them actual models of the eggs"): Meadow's egg for Normal, the
	-- Thunderstorm egg for Limited, turning slowly while the Index is open
	local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))
	local tabEggs = {}
	local tabBtns = {}
	local function selectGroup(g)
		for k, b in pairs(tabBtns) do
			local s = b.Face:FindFirstChildOfClass("UIStroke")
			if s then
				s.Color = k == g and WHITE or UIKit.INK
			end
		end
	end
	for i, t in ipairs({
		{ "Normal", Color3.fromRGB(40, 175, 245), "Meadow" },
		{ "Limited", Color3.fromRGB(255, 186, 26), "Thunderstorm" },
	}) do
		tabBtns[t[1]] = UIKit.button({
			Name = t[1],
			Size = UDim2.fromOffset(140, 58),
			Color = t[2],
			Text = t[1],
			LayoutOrder = i,
			Studs = true,
			Parent = w.Side,
			OnClick = function()
				if group ~= t[1] then
					group = t[1]
					scroller.CanvasPosition = Vector2.zero
					refresh()
				end
			end,
		})
		local b = tabBtns[t[1]]
		b.Label.Size = UDim2.new(1, -52, 0.6, 0)
		b.Label.AnchorPoint = Vector2.new(0, 0.5)
		b.Label.Position = UDim2.new(0, 48, 0.5, 0)
		local ok, egg = pcall(EggVisual.Build, t[3], "Small")
		if ok and egg then
			local cf = egg:GetBoundingBox()
			egg:PivotTo(egg:GetPivot() - cf.Position)
			local vp, cam = viewport(egg, b.Face, {
				Name = "Egg",
				Size = UDim2.fromOffset(66, 66),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.new(0, 22, 0.5, -2),
				ZIndex = b.Face.ZIndex + 1,
			})
			local _, ext = egg:GetBoundingBox()
			local r = math.max(ext.X, ext.Y, ext.Z)
			cam.CFrame = CFrame.lookAt(Vector3.new(0, r * 0.3, -r * 3.4), Vector3.zero)
			table.insert(tabEggs, { M = egg, Base = egg:GetPivot(), VP = vp, Phase = i * 1.7 })
		end
	end
	RunService.RenderStepped:Connect(function()
		if not w.Frame.Visible then
			return
		end
		local t = os.clock()
		for _, e in ipairs(tabEggs) do
			e.M:PivotTo(CFrame.Angles(0, math.sin(t * 1.2 + e.Phase) * 0.6, math.sin(t * 2 + e.Phase) * 0.08) * e.Base)
		end
	end)

	-- ---------------------------------------------------------------- picking a pet
	local selKey, selDef
	local tileStrokes = {} -- [def.Name] = the tile's border (white = picked)
	local function versionDots(def)
		for _, c in ipairs(cardDots:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		for k, v in ipairs(Config.MutationOrder) do
			local got = hasPet(def.Name, v)
			local m = Config.Mutations[v]
			local d = new("Frame", {
				Size = UDim2.fromOffset(18, 18),
				BackgroundColor3 = got and m.Color or Color3.fromRGB(120, 122, 132),
				BackgroundTransparency = got and 0 or 0.4,
				LayoutOrder = k,
				ZIndex = 3,
				Parent = cardDots,
			}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), UIKit.border(UIKit.INK, 2) })
			if got and v == "Rainbow" then
				new("UIGradient", {
					Color = seq({
						Color3.fromRGB(255, 80, 80),
						Color3.fromRGB(255, 220, 60),
						Color3.fromRGB(80, 220, 120),
						Color3.fromRGB(90, 140, 255),
					}),
					Parent = d,
				})
			end
		end
	end
	local function showRewards(key)
		for _, c in ipairs(rewardRow:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		local reward = Config.IndexRewards[key] or {}
		local function rtile(art, amount, order)
			local t = new("Frame", {
				Size = UDim2.fromOffset(84, 76),
				BackgroundColor3 = Color3.fromRGB(56, 58, 62),
				LayoutOrder = order,
				ZIndex = 2,
				Parent = rewardRow,
			}, {
				UIKit.corner(),
				UIKit.border(UIKit.INK, 3),
				UIKit.grad(Color3.fromRGB(78, 80, 86), Color3.fromRGB(44, 46, 50)),
			})
			UIKit.art(art, {
				Size = UDim2.fromOffset(60, 52),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 2),
				ZIndex = 3,
				Parent = t,
			})
			UIKit.text({
				Size = UDim2.new(1, -6, 0, 22),
				AnchorPoint = Vector2.new(0.5, 1),
				Position = UDim2.new(0.5, 0, 1, -2),
				Text = amount,
				ZIndex = 4,
				Parent = t,
			})
		end
		if reward.Speed then
			rtile("hud_speed", "+" .. F(Config.ShowSpeed(reward.Speed, player:GetAttribute("Rebirths"))), 1)
		end
		if reward.Cash then
			rtile("hud_cash", "$" .. F(reward.Cash), 2)
		end
		if rewardClaim then
			rewardClaim.Holder:Destroy()
		end
		local claimed = data and data.IndexClaims and data.IndexClaims[key]
		local can = claimable(key)
		rewardClaim = UIKit.button({
			Name = "Claim",
			Size = UDim2.new(1, -40, 0, 50),
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, -12),
			Color = can and UIKit.GREEN or GREY_BTN,
			Text = claimed and "Claimed!" or "Claim!",
			ZIndex = 2,
			Parent = rewards,
			OnClick = function()
				if not ClaimFn then
					return
				end
				if not claimable(key) then
					local f, t = countFound(key, "Normal")
					toast(claimed and "Already claimed!" or ("Find " .. (t - f) .. " more pets in this egg!"), "warn")
					return
				end
				local ok, msg = ClaimFn:InvokeServer(key)
				if msg then
					toast(msg, ok and "legendary" or "warn")
				end
				if ok then
					SoundFX.Play("Reward")
				end
			end,
		})
		diamonds(rewardClaim.Face, WHITE, 0.85, 2)
	end
	local function pick(key, def)
		if selDef and tileStrokes[selDef.Name] then
			tileStrokes[selDef.Name].Color = UIKit.INK
		end
		selKey, selDef = key, def
		if tileStrokes[def.Name] then
			tileStrokes[def.Name].Color = WHITE
		end
		local has = hasPet(def.Name, "Normal")
		for _, c in ipairs(photoBox:GetChildren()) do
			if c:IsA("ImageLabel") or c:IsA("ViewportFrame") then
				c:Destroy()
			end
		end
		local photo = PetIcons[def.Name]
		if photo then
			new("ImageLabel", {
				Name = "PetPhoto",
				Size = UDim2.new(1, -12, 1, -12),
				Position = UDim2.fromOffset(6, 6),
				BackgroundTransparency = 1,
				Image = photo,
				ImageColor3 = has and WHITE or Color3.fromRGB(14, 12, 22),
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 3,
				Parent = photoBox,
			})
		else
			viewport(has and WIN.pet(def) or WIN.silhouette(def), photoBox, { ZIndex = 3 })
		end
		cardName.Text = has and def.Name or "???"
		cardRarity.Text = def.Rarity
		local rc = Config.RarityColors[def.Rarity] or WHITE
		local rg = rarityColors(def.Rarity)
		cardRarity.TextColor3 = rg and WHITE or rc
		local old = cardRarity:FindFirstChildOfClass("UIGradient")
		if old then
			old:Destroy()
		end
		rarityGrad(def.Rarity, cardRarity)
		if def.Rarity == "Omega" then
			cardRarity:SetAttribute("Home", cardRarity.Position)
			CollectionService:AddTag(cardRarity, "RarityGlitch")
		else
			CollectionService:RemoveTag(cardRarity, "RarityGlitch")
			cardRarity.Position = UDim2.fromOffset(12, 186)
			cardRarity.TextTransparency = 0
		end
		cardIncome.Text = has and ("$" .. F(Config.PetIncome(def, 1)) .. "/s") or "???"
		versionDots(def)
		showRewards(key)
	end

	-- ---------------------------------------------------------------- one egg section
	local GRID_W = LEFT_W - 8 - 16 - 10 - 140 -- (panel - scroll inset - padding - scrollbar - art column)
	local CELL = math.floor((GRID_W - 3 * 8) / 4)
	local function eggSection(key, order)
		local egg = Config.Eggs[key]
		if not egg then
			return
		end
		local stage = Config.StageIndex[key]
		local pets = egg.Pets or {}
		local rows = math.max(1, math.ceil(#pets / 4))
		-- (owner: "u need to make it bigger so it actually fits on one page im saying the pet icons"): the tiles grow
		-- TALLER until the grid + bar fill the page (2 rows of ~101 x 158 cards; 3 rows stay about square)
		local cellH = math.max(CELL, math.floor((PAGE_H - 68 - (rows - 1) * 8) / rows))
		local gridH = rows * cellH + (rows - 1) * 8
		-- ONE PAGE per egg (owner: "one meadow page should take up the whole space i shouldn't be seeing desert
		-- peaking through"): the section is exactly the scroll's visible height, the grid + bar centred in it
		local h = math.max(PAGE_H, gridH + 10 + 58)
		local top = math.floor((h - (gridH + 10 + 56)) / 2)
		local sec = new("Frame", {
			Name = key,
			Size = UDim2.new(1, 0, 0, h),
			BackgroundTransparency = 1,
			LayoutOrder = order,
			Parent = scroller,
		})
		-- the stage's painted scene (a gradient in the egg's colour until its art is uploaded)
		local art = new("ImageLabel", {
			Name = "Art",
			Size = UDim2.new(0, 130, 1, 0),
			BackgroundColor3 = egg.Color or Color3.fromRGB(60, 120, 60),
			Image = ART[key] or "",
			ScaleType = Enum.ScaleType.Crop,
			Parent = sec,
		}, { UIKit.corner(), UIKit.border(UIKit.INK, 3) })
		if not ART[key] then
			new("UIGradient", {
				Color = ColorSequence.new(WHITE, Color3.fromRGB(70, 70, 80)),
				Rotation = 90,
				Parent = art,
			})
		end
		-- on the scene: that stage's guardian (owner: "put like the gaurdian photos and like their stage"); the
		-- limited eggs have no guardian, so their own egg stands there
		local guard = Config.GuardianIcons and Config.GuardianIcons[key]
		if guard then
			new("ImageLabel", {
				Name = "Guardian",
				Size = UDim2.new(1, 16, 0, 170),
				AnchorPoint = Vector2.new(0.5, 1),
				Position = UDim2.new(0.5, 0, 1, -6),
				BackgroundTransparency = 1,
				Image = guard,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 2,
				Parent = art,
			})
		else
			local ok, m = pcall(EggVisual.Build, key, "Small")
			if ok and m then
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
				local _, cam = viewport(m, art, {
					Name = "Egg",
					Size = UDim2.new(1, 0, 0, 150),
					AnchorPoint = Vector2.new(0.5, 1),
					Position = UDim2.new(0.5, 0, 1, -10),
					ZIndex = 2,
				})
				local _, ext = m:GetBoundingBox()
				local r = math.max(ext.X, ext.Y, ext.Z)
				cam.CFrame = CFrame.lookAt(Vector3.new(0, r * 0.3, -r * 3), Vector3.zero)
			end
		end
		UIKit.text({
			Name = "EggName",
			Size = UDim2.new(1, -10, 0, 26),
			Position = UDim2.fromOffset(5, 8),
			Text = stage and stage.Name or (egg.DisplayName or key):gsub(" Egg", ""),
			ZIndex = 2,
			Parent = art,
		})
		-- the pets: rarity-coloured tiles, 4 to a row
		local grid = new("Frame", {
			Name = "Grid",
			Size = UDim2.fromOffset(GRID_W, gridH),
			Position = UDim2.fromOffset(140, top),
			BackgroundTransparency = 1,
			Parent = sec,
		}, {
			new("UIGridLayout", {
				CellSize = UDim2.fromOffset(CELL, cellH),
				CellPadding = UDim2.fromOffset(8, 8),
				SortOrder = Enum.SortOrder.LayoutOrder,
			}),
		})
		for i, def in ipairs(pets) do
			local has = hasPet(def.Name, "Normal")
			local rc = Config.RarityColors[def.Rarity] or WHITE
			local rg = rarityColors(def.Rarity)
			local holder = new("Frame", { Name = def.Name, BackgroundTransparency = 1, LayoutOrder = i, Parent = grid })
			local tile = new("TextButton", {
				Name = "Tile",
				Size = UDim2.fromScale(1, 1),
				BackgroundColor3 = WHITE,
				AutoButtonColor = false,
				Text = "",
				Parent = holder,
			}, { UIKit.corner() })
			local stroke = UIKit.border(UIKit.INK, 3)
			stroke.Parent = tile
			tileStrokes[def.Name] = stroke
			-- face: the rarity colour, lighter at the top (the gradient rarities - Epic, Mythic... - their sweep)
			local cols = rg and table.clone(rg) or { rc:Lerp(WHITE, 0.15), rc:Lerp(Color3.new(0, 0, 0), 0.25) }
			if not has then -- (not found yet: the same colour, dimmed)
				for k, c in ipairs(cols) do
					cols[k] = c:Lerp(Color3.fromRGB(20, 20, 26), 0.3)
				end
			end
			local tg = new("UIGradient", { Color = seq(cols), Rotation = rg and 35 or 90, Parent = tile })
			if has and rg and SHIMMER[def.Rarity] then -- (found Legendary+ tiles shimmer like their name)
				CollectionService:AddTag(tg, "RarityShimmer")
			end
			UIKit.studs(tile, 0.88, 16)
			local photo = PetIcons[def.Name]
			if photo then
				new("ImageLabel", {
					Name = "PetPhoto",
					Size = UDim2.new(1, -10, 1, -18),
					Position = UDim2.fromOffset(5, 14),
					BackgroundTransparency = 1,
					Image = photo,
					-- (not found: a dark shape of the photo, in a deep shade of the rarity colour)
					ImageColor3 = has and WHITE or rc:Lerp(Color3.fromRGB(10, 10, 16), 0.72),
					ImageTransparency = has and 0 or 0.15,
					ScaleType = Enum.ScaleType.Fit,
					ZIndex = 2,
					Parent = tile,
				})
			else
				viewport(has and WIN.pet(def) or WIN.silhouette(def), tile, {
					Size = UDim2.new(1, -10, 1, -18),
					Position = UDim2.fromOffset(5, 14),
					ZIndex = 2,
				})
			end
			UIKit.text({
				Name = "PetName",
				Size = UDim2.new(1, -8, 0, 20),
				Position = UDim2.fromOffset(4, 4),
				Text = has and def.Name or "???",
				ZIndex = 3,
				Parent = tile,
			})
			-- a gold / pink / purple dot for each mutated version you've had
			local dots = new("Frame", {
				Size = UDim2.new(1, -8, 0, 12),
				Position = UDim2.new(0, 4, 1, -16),
				BackgroundTransparency = 1,
				ZIndex = 3,
				Parent = tile,
			}, {
				new("UIListLayout", {
					FillDirection = Enum.FillDirection.Horizontal,
					HorizontalAlignment = Enum.HorizontalAlignment.Right,
					Padding = UDim.new(0, 3),
				}),
			})
			for _, v in ipairs(Config.MutationOrder) do
				if hasPet(def.Name, v) then
					new("Frame", {
						Size = UDim2.fromOffset(12, 12),
						BackgroundColor3 = Config.Mutations[v].Color,
						ZIndex = 3,
						Parent = dots,
					}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), UIKit.border(UIKit.INK, 1.5) })
				end
			end
			UIKit.press(tile, holder, function()
				pick(key, def)
			end)
			UIKit.touchHit(holder, tile, function()
				pick(key, def)
			end, true)
		end
		-- found bar: green fill, "2/8", the reward gift at its right end
		local f, t = countFound(key, "Normal")
		local bar = new("Frame", {
			Name = "Found",
			Size = UDim2.fromOffset(GRID_W, 54),
			Position = UDim2.fromOffset(140, top + gridH + 10),
			BackgroundColor3 = Color3.fromRGB(64, 66, 60),
			Parent = sec,
		}, {
			UIKit.corner(),
			UIKit.border(UIKit.INK, 3),
			UIKit.grad(Color3.fromRGB(74, 76, 70), Color3.fromRGB(50, 52, 46)),
		})
		if f > 0 then
			new("Frame", {
				Name = "Fill",
				Size = UDim2.fromScale(t > 0 and f / t or 0, 1),
				BackgroundColor3 = WHITE,
				Parent = bar,
			}, { UIKit.corner(), UIKit.grad(Color3.fromRGB(200, 255, 40), Color3.fromRGB(40, 210, 40), 0) })
		end
		UIKit.text({
			Size = UDim2.new(1, -90, 0, 38),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			Text = f .. "/" .. t,
			ZIndex = 3,
			Parent = bar,
		})
		local claimed = data.IndexClaims and data.IndexClaims[key]
		local gift = UIKit.art("gift", {
			Size = UDim2.fromOffset(62, 62),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(1, -30, 0.5, -6),
			Rotation = 12,
			ZIndex = 4,
			Parent = bar,
		})
		if claimed then -- (claimed: the gift goes grey)
			gift.ImageColor3 = Color3.fromRGB(110, 110, 118)
		elseif claimable(key) then
			UIKit.bob(gift, 3, 8, order)
		end
	end

	refresh = function()
		if not data then
			return
		end
		selectGroup(group)
		local y = scroller.CanvasPosition
		for _, c in ipairs(scroller:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		table.clear(tileStrokes)
		local keys = group == "Limited" and (Config.LimitedEggOrder or {}) or Config.StageEggOrder
		for o, k in ipairs(keys) do
			eggSection(k, o)
		end
		scroller.CanvasPosition = y
		-- keep the picked pet if it's on this page, else the first pet of the first egg
		local onPage = false
		for _, k in ipairs(keys) do
			if k == selKey then
				onPage = true
			end
		end
		if not (onPage and selDef) then
			local k = keys[1]
			local egg = k and Config.Eggs[k]
			selKey, selDef = k, egg and egg.Pets and egg.Pets[1]
		end
		if selKey and selDef then
			pick(selKey, selDef)
		end
		local n = #claimKeys()
		bigClaim.Label.Text = n > 0 and ("Claim!(" .. n .. ")") or "Claim!"
	end
	w.Refresh = refresh
	refreshers.Index = refresh
	-- (only when something the Index SHOWS changed: syncs come every few seconds - Auto Collect cash - and each one
	-- rebuilt every card)
	local lastSig
	local function sig()
		local parts = {}
		for _, tbl in ipairs({ data and data.Index, data and data.IndexMut, data and data.IndexClaims }) do
			local keys = {}
			for k, v in pairs(tbl or {}) do
				if v then
					table.insert(keys, tostring(k))
				end
			end
			table.sort(keys)
			table.insert(parts, table.concat(keys, ","))
		end
		return table.concat(parts, "|") .. "|" .. tostring(player:GetAttribute("Rebirths"))
	end
	local baseRefresh = refresh
	refresh = function()
		lastSig = sig()
		baseRefresh()
	end
	w.Refresh = refresh
	refreshers.Index = refresh
	table.insert(syncHooks, function()
		if w.Frame.Visible and sig() ~= lastSig then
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
	-- section titles like the reference: "~ Featured ~" in the section's colour
	local function shopHeader(parent, text, color, order)
		local h = UIKit.sectionHeader(parent, text, color, order)
		h.Text = "~ " .. text .. " ~"
		h.Size = UDim2.new(1, 0, 0, 50)
		return h
	end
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
	-- ---------- FEATURED (v6: the reference shop's featured card - ornate gold frame round a painted scene, the
	-- chained egg, a serif gold title, the pets as PHOTO cards growing to the rare ones, a tooltip on hover) ----------
	local fp = makePage("Featured")
	shopHeader(fp, "Featured", UIKit.GOLD, 1)
	local fe = Config.Featured
	local egg = Config.Eggs[fe.Egg]
	local art = ShopArt.Featured and ShopArt.Featured[fe.Egg] or {}
	local CARD_H = 412 -- (the whole card shows on open: header + card = the window body)
	-- the gold frame (a gold rim with a dark bevel either side + a filigree piece on each corner); the card sits in it
	local frameBox = new("Frame", {
		Name = "FeaturedFrame",
		Size = UDim2.new(1, -12, 0, CARD_H),
		BackgroundTransparency = 1,
		LayoutOrder = 2,
		Parent = fp,
	})
	local rim = new("Frame", {
		Name = "GoldRim",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = UIKit.WHITE,
		ZIndex = 1,
		Parent = frameBox,
	}, { UIKit.corner(8), UIKit.border(UIKit.INK, UIKit.BORDER) })
	local rimGrad = new("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 236, 140)),
			ColorSequenceKeypoint.new(0.3, Color3.fromRGB(214, 150, 30)),
			ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 246, 190)),
			ColorSequenceKeypoint.new(0.7, Color3.fromRGB(214, 150, 30)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 220, 100)),
		}),
		Rotation = 35,
		Parent = rim,
	})
	-- (a slow glint runs round the gold)
	UIKit.loop(rim, function(t)
		rimGrad.Offset = Vector2.new(math.sin(t * 0.8) * 0.35, 0)
	end)
	local card = new("Frame", {
		Name = "FeaturedCard",
		Size = UDim2.new(1, -20, 1, -20),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundColor3 = Color3.fromRGB(30, 18, 60),
		ClipsDescendants = true,
		ZIndex = 2,
		Parent = frameBox,
	}, { UIKit.corner(4), UIKit.border(Color3.fromRGB(90, 50, 0), 2) })
	-- (the art is the top-right piece: top-right 0, bottom-right 90, bottom-left 180, top-left 270 degrees)
	for k, spot in ipairs({ { 1, 0 }, { 1, 1 }, { 0, 1 }, { 0, 0 } }) do
		local c = new("ImageLabel", {
			Name = "GoldCorner",
			Size = UDim2.fromOffset(66, 66),
			AnchorPoint = Vector2.new(spot[1], spot[2]),
			Position = UDim2.new(spot[1], spot[1] == 0 and -6 or 6, spot[2], spot[2] == 0 and -6 or 6),
			Rotation = (k - 1) * 90,
			BackgroundTransparency = 1,
			Image = ShopArt.GOLD_CORNER or "",
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 30,
			Parent = frameBox,
		})
		if not ShopArt.GOLD_CORNER then -- (no art: a gold diamond stud on the corner)
			c.Size = UDim2.fromOffset(26, 26)
			c.Rotation = 45
			c.Position = UDim2.fromScale(spot[1], spot[2])
			c.AnchorPoint = Vector2.new(0.5, 0.5)
			c.BackgroundTransparency = 0
			c.BackgroundColor3 = Color3.fromRGB(255, 214, 80)
			UIKit.border(UIKit.INK, UIKit.BORDER).Parent = c
		end
	end
	-- PAID RANDOM ITEMS restricted in this player's region (server: Windows.luau, PolicyService): the Robux
	-- egg card is covered with a notice and can't be clicked
	do
		local cover = new("TextButton", {
			Name = "RegionLock",
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = Color3.fromRGB(10, 8, 18),
			BackgroundTransparency = 0.15,
			AutoButtonColor = false,
			Text = "",
			ZIndex = 50,
			Visible = false,
			Parent = card,
		})
		label({
			Size = UDim2.new(1, -120, 1, -120),
			Position = UDim2.fromOffset(60, 60),
			Text = "🔒 Random eggs can't be bought with Robux in your region. You can still hatch every egg you steal!",
			TextWrapped = true,
			TextScaled = false,
			TextSize = 26,
			ZIndex = 51,
			Parent = cover,
		})
		local function upd()
			cover.Visible = player:GetAttribute("NoPaidRandom") == true
		end
		player:GetAttributeChangedSignal("NoPaidRandom"):Connect(upd)
		upd()
	end
	-- the painted scene (this egg's own banner, else the storm art on the shop sheet)
	local banner
	if art.Banner then
		banner = new("ImageLabel", {
			Name = "Banner",
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Image = art.Banner,
			ScaleType = Enum.ScaleType.Crop,
			ZIndex = 1,
			Parent = card,
		})
	else
		banner = ShopArt.new("banner", {
			Size = UDim2.fromScale(1, 1),
			ScaleType = Enum.ScaleType.Crop,
			ZIndex = 1,
			Parent = card,
		})
	end
	-- (a very slow drift across the scene, so the banner is never quite still)
	banner.Size = UDim2.fromScale(1.06, 1.06)
	banner.AnchorPoint = Vector2.new(0.5, 0.5)
	UIKit.loop(card, function(t)
		banner.Position = UDim2.new(0.5, math.sin(t * 0.25) * 14, 0.5, math.cos(t * 0.2) * 5)
	end)
	-- dark at the bottom so the pet cards and buttons stand out
	new("Frame", {
		Name = "Shade",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(0, 0, 0),
		BorderSizePixel = 0,
		ZIndex = 1,
		Parent = card,
	}, {
		new("UIGradient", {
			Rotation = 90,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.55),
				NumberSequenceKeypoint.new(0.3, 1),
				NumberSequenceKeypoint.new(0.62, 1),
				NumberSequenceKeypoint.new(1, 0.35),
			}),
		}),
	})
	-- lightning flash over the storm (random, every few seconds)
	local flash = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(235, 220, 255),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ZIndex = 2,
		Parent = card,
	})
	local nextFlash = 0
	UIKit.loop(card, function(t)
		if t > nextFlash then
			nextFlash = t + 2.5 + math.random() * 3
			flash.BackgroundTransparency = 0.6
			TweenService:Create(flash, TweenInfo.new(0.5), { BackgroundTransparency = 1 }):Play()
		end
	end)
	-- the egg itself, big on the left, chained, its lower half behind the first pet cards (light rays turning behind it)
	local eggRays = UIKit.rays(card, UDim2.fromOffset(124, 164), 0.85, Color3.fromRGB(255, 230, 120), 2)
	UIKit.loop(card, function(t)
		eggRays.Rotation = (t * 18) % 360
	end)
	-- (the REAL egg model, the one that sits in the nests - owner: "put the actual egg model not the fake egg"),
	-- turning slowly; the painted sheet egg only if the model can't be built
	-- (its block-built PHOTO when it has one - the same render pipeline as the pet photos, matches the Claude Design
	-- mockup - else the live model)
	local eggArt
	local EggVisualS = require(ReplicatedStorage:WaitForChild("EggVisual"))
	local okEgg, eggModel = false, nil
	-- (owner: "replace the egg image with the new egg image after the new bake": the egg's own photo from EggIcons -
	-- re-rendered from every bake - wins over the shop sheet's fixed one)
	do
		local okI, EggIcons = pcall(require, ReplicatedStorage:WaitForChild("EggIcons"))
		local id = okI and type(EggIcons) == "table" and EggIcons[fe.Egg]
		if id then
			art = table.clone(art)
			art.Egg = id
		end
	end
	if not art.Egg then
		okEgg, eggModel = pcall(EggVisualS.Build, fe.Egg, "Small")
	end
	if art.Egg then
		eggArt = new("ImageLabel", {
			Name = "Egg",
			Size = UDim2.fromOffset(250, 250),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(124, 164),
			BackgroundTransparency = 1,
			Image = art.Egg,
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 3,
			Parent = card,
		})
	elseif okEgg and eggModel then
		local bcf = eggModel:GetBoundingBox()
		eggModel:PivotTo(eggModel:GetPivot() - bcf.Position)
		local cam
		eggArt, cam = viewport(eggModel, card, {
			Name = "Egg",
			Size = UDim2.fromOffset(260, 260),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(124, 164), -- (centred on the rays: it breathes from its middle)
			Ambient = Color3.fromRGB(225, 215, 245),
			LightColor = Color3.fromRGB(255, 250, 240),
			ZIndex = 3,
		})
		local _, ext = eggModel:GetBoundingBox()
		-- (framed on its height so the whole egg shows, top to bottom, with a little room)
		local h = math.max(ext.Y, ext.X, ext.Z)
		cam.FieldOfView = 30
		local dist = h * 0.5 / math.tan(math.rad(15)) * 1.08 + ext.Z * 0.5
		cam.CFrame = CFrame.lookAt(Vector3.new(0, h * 0.12, -dist), Vector3.zero)
		local base = eggModel:GetPivot()
		UIKit.loop(card, function(t)
			eggModel:PivotTo(CFrame.Angles(0, math.sin(t * 0.7) * 0.6, 0) * base)
		end)
	else
		eggArt = ShopArt.new("egg", {
			Size = UDim2.fromOffset(240, 240),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(124, 160),
			ZIndex = 3,
			Parent = card,
		})
	end
	UIKit.bob(eggArt, 6, 4)
	UIKit.breathe(eggArt, 0.035, 2.2)
	-- "NEW!": a red tag stuck on at a tilt over the egg's top-left (reference), gently pulsing
	local newTag = new("Frame", {
		Name = "NewTag",
		Size = UDim2.fromOffset(132, 46),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(84, 41), -- (centred: it pulses from its middle)
		Rotation = -8,
		BackgroundColor3 = UIKit.WHITE,
		ZIndex = 7,
		Parent = card,
	}, {
		UIKit.corner(4),
		UIKit.border(UIKit.INK, UIKit.BORDER),
		UIKit.grad(Color3.fromRGB(255, 70, 60), Color3.fromRGB(190, 10, 20)),
	})
	new("Frame", { -- lift: a strip of light along the top
		Name = "Gloss",
		Size = UDim2.new(1, -8, 0, 4),
		Position = UDim2.fromOffset(4, 3),
		BackgroundColor3 = UIKit.WHITE,
		BackgroundTransparency = 0.55,
		BorderSizePixel = 0,
		ZIndex = 7,
		Parent = newTag,
	}, { UIKit.corner(2) })
	UIKit.text({
		Size = UDim2.fromScale(0.84, 0.66),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.52),
		Text = "NEW!",
		ZIndex = 8,
		Parent = newTag,
	})
	UIKit.breathe(newTag, 0.07, 4)
	-- the title: a fancy serif in gold (gold gradient + a glint running across it), dark brown outline
	local title = UIKit.text({
		Name = "EggTitle",
		Size = UDim2.new(1, -524, 0, 58), -- (stops short of the countdown)
		Position = UDim2.fromOffset(232, 12),
		Text = string.upper(egg and egg.DisplayName or fe.Egg),
		FontFace = Font.new("rbxasset://fonts/families/Merriweather.json", Enum.FontWeight.Heavy),
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 6,
		Parent = card,
	})
	title:FindFirstChildOfClass("UIStroke").Color = Color3.fromRGB(60, 28, 0)
	local titleGrad = new("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 214, 90)),
			ColorSequenceKeypoint.new(0.42, Color3.fromRGB(232, 160, 40)),
			ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 250, 220)),
			ColorSequenceKeypoint.new(0.58, Color3.fromRGB(232, 160, 40)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 214, 90)),
		}),
		Rotation = 10,
		Parent = title,
	})
	UIKit.loop(title, function(t)
		titleGrad.Offset = Vector2.new(((t * 0.45) % 2.4) - 1.2, 0)
	end)
	UIKit.text({
		Name = "LimitedTime",
		Size = UDim2.fromOffset(300, 32),
		Position = UDim2.fromOffset(234, 70),
		Text = "Limited Time!",
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 6,
		Parent = card,
	})
	local cd = UIKit.text({
		Name = "Countdown",
		Size = UDim2.fromOffset(226, 38),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -52, 0, 22), -- (clear of the gold corner piece)
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Right,
		ZIndex = 6,
		Parent = card,
	})
	-- the pets: PHOTO cards that grow left -> right; the rare ones (5% or less) are big, with a border in their
	-- rarity colour (gold, an animated rainbow for Mythic) and a yellow chance
	local row = new("Frame", {
		Name = "PetRow",
		Size = UDim2.new(1, -28, 0, 160),
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.new(0, 14, 1, -112), -- (a gap above the buy row for the sale sticker)
		BackgroundTransparency = 1,
		ZIndex = 8, -- (above the title texts: a card's tooltip can reach up over them)
		Parent = card,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 10),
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
		local nSmall = 0
		for _, def in ipairs(egg.Pets) do
			if def.Chance / tot > 0.05 then
				nSmall += 1
			end
		end
		local RAINBOW = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 60, 60)),
			ColorSequenceKeypoint.new(0.2, Color3.fromRGB(255, 200, 40)),
			ColorSequenceKeypoint.new(0.4, Color3.fromRGB(80, 230, 90)),
			ColorSequenceKeypoint.new(0.6, Color3.fromRGB(60, 200, 255)),
			ColorSequenceKeypoint.new(0.8, Color3.fromRGB(170, 80, 255)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 60, 60)),
		})
		local GOLDS = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 240, 150)),
			ColorSequenceKeypoint.new(0.5, Color3.fromRGB(220, 150, 20)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 230, 120)),
		})
		for i, def in ipairs(egg.Pets) do
			local share = def.Chance / tot
			local rare = share <= 0.05
			local w0 = rare and 128 or (90 + (i - 1) * 6)
			local h0 = rare and 154 or w0
			local rc = Config.RarityColors[def.Rarity] or UIKit.WHITE
			local holder = new("Frame", {
				Name = "Pet_" .. def.Name,
				Size = UDim2.fromOffset(w0, h0),
				BackgroundTransparency = 1,
				LayoutOrder = i,
				ZIndex = 5,
				Parent = row,
			})
			-- (everything that scales sits in a CENTRED body: a UIScale grows a frame from its AnchorPoint, so a
			-- top-left anchored card grew down-right on hover instead of from its middle)
			local body = new("Frame", {
				Name = "Body",
				Size = UDim2.fromScale(1, 1),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				BackgroundTransparency = 1,
				ZIndex = 5,
				Parent = holder,
			})
			-- shadow (depth stack 1) under the face
			new("Frame", {
				Name = "Shadow",
				Size = UDim2.fromScale(1, 1),
				Position = UDim2.fromOffset(0, 4),
				BackgroundColor3 = UIKit.shadowOf(rare and rc or Color3.fromRGB(40, 40, 60)),
				BackgroundTransparency = 0.2,
				ZIndex = 5,
				Parent = body,
			}, { UIKit.corner(6) })
			local face = new("Frame", {
				Name = "Face",
				Size = UDim2.fromScale(1, 1),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				BackgroundColor3 = UIKit.WHITE,
				ClipsDescendants = true,
				ZIndex = 6,
				Parent = body,
			}, { UIKit.corner(6) })
			-- dark portrait backdrop, tinted by the rarity (lighter round the pet)
			new("UIGradient", {
				Color = ColorSequence.new(rc:Lerp(Color3.new(0, 0, 0), 0.45), Color3.fromRGB(12, 10, 24)),
				Rotation = 90,
				Parent = face,
			})
			local pr = UIKit.rays(face, UDim2.fromScale(0.5, 0.5), 1.5, rc:Lerp(UIKit.WHITE, 0.5), 6)
			pr.ImageTransparency = rare and 0.35 or 0.7
			UIKit.loop(face, function(t)
				pr.Rotation = (t * (rare and 26 or 12) + i * 40) % 360
			end)
			-- the PHOTO, full-bleed (a little bigger than the card, bobbing)
			local photoId = PetIcons[def.Name]
			local photo
			if photoId then
				photo = new("ImageLabel", {
					Name = "PetPhoto",
					Size = UDim2.fromScale(1.12, 1.12 * w0 / h0),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.fromScale(0.5, 0.5),
					BackgroundTransparency = 1,
					Image = photoId,
					ScaleType = Enum.ScaleType.Fit,
					ZIndex = 7,
					Parent = face,
				})
			else
				photo = viewport(WIN.pet(def), face, { Size = UDim2.fromScale(1, 1), ZIndex = 7 })
			end
			local pHome = photo.Position
			UIKit.loop(face, function(t)
				photo.Position = pHome + UDim2.fromOffset(0, math.sin(t * 2 + i * 0.9) * 3)
			end)
			-- lift (depth stack 3): a strip of light along the top
			new("Frame", {
				Name = "Gloss",
				Size = UDim2.new(1, -10, 0, 4),
				Position = UDim2.fromOffset(5, 4),
				BackgroundColor3 = UIKit.WHITE,
				BackgroundTransparency = 0.6,
				BorderSizePixel = 0,
				ZIndex = 8,
				Parent = face,
			}, { UIKit.corner(2) })
			-- outline (depth stack 4): dark for the common ones, the rarity colour for the rare ones
			local st = new("UIStroke", {
				Color = rare and UIKit.WHITE or UIKit.INK,
				Thickness = rare and 4 or UIKit.BORDER,
				ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
				Parent = face,
			})
			if rare then
				local g = new("UIGradient", {
					Color = def.Rarity == "Legendary" and GOLDS
						or (def.Rarity == "Mythic" or share <= 0.01) and RAINBOW
						or ColorSequence.new(rc:Lerp(UIKit.WHITE, 0.4), rc),
					Rotation = 45,
					Parent = st,
				})
				UIKit.loop(face, function(t)
					g.Rotation = (t * 60 + i * 50) % 360
				end)
				UIKit.shine(face, 3.6, 9, i * 0.8)
			end
			UIKit.text({
				Name = "Chance",
				Size = UDim2.new(1, -8, 0, rare and 30 or 24),
				AnchorPoint = Vector2.new(1, 1),
				Position = UDim2.new(1, -5, 1, -3),
				Text = (math.floor(share * 1000 + 0.5) / 10) .. "%",
				TextColor3 = rare and Color3.fromRGB(255, 226, 40) or UIKit.WHITE,
				TextXAlignment = Enum.TextXAlignment.Right,
				ZIndex = 10,
				Parent = face,
			})
			-- the tooltip (hover on PC, tap on touch): the pet's name + its rarity in the rarity colour
			local tip = new("Frame", {
				Name = "Tooltip",
				Size = UDim2.fromOffset(250, 88),
				AnchorPoint = Vector2.new(0.5, 1),
				-- (its bottom sits over the top of the card, like the reference: up above it, it covered the countdown)
				Position = UDim2.new(0.5, 0, 0, 40),
				BackgroundColor3 = Color3.fromRGB(28, 28, 34),
				BackgroundTransparency = 0.06,
				Visible = false,
				ZIndex = 20,
				Parent = body,
			}, { UIKit.corner(6), UIKit.border(UIKit.INK, UIKit.BORDER) })
			new("UIGradient", {
				Color = ColorSequence.new(Color3.fromRGB(70, 70, 80), Color3.fromRGB(30, 30, 36)),
				Rotation = 90,
				Parent = tip,
			})
			UIKit.text({
				Size = UDim2.new(1, -18, 0, 36),
				Position = UDim2.fromOffset(9, 8),
				Text = def.Name,
				ZIndex = 21,
				Parent = tip,
			})
			local rt = UIKit.text({
				Size = UDim2.new(1, -18, 0, 32),
				Position = UDim2.fromOffset(9, 47),
				Text = def.Rarity,
				TextColor3 = rc,
				ZIndex = 21,
				Parent = tip,
			})
			if def.Rarity == "Mythic" then
				rt.TextColor3 = UIKit.WHITE -- (a gradient multiplies the text colour: on red it went dark)
				new("UIGradient", { Color = RAINBOW, Parent = rt })
			end
			local tipScale = new("UIScale", { Scale = 0.6, Parent = tip })
			local TIP_HOME = tip.Position
			local hit = new("TextButton", {
				Name = "Hit",
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				Text = "",
				ZIndex = 12,
				Parent = holder,
			})
			local tipOn = false
			local function showTip(on)
				if on == tipOn then
					return
				end
				tipOn = on
				holder.ZIndex = on and 9 or 5 -- (above its neighbours, so the tip isn't under the next card)
				if on then
					-- kept INSIDE the featured card (owner: the right-most card's tip was cut off by the card's edge):
					-- measured at full size, then slid sideways by however much it spills past either side
					tip.Position = TIP_HOME
					tipScale.Scale = 1
					tip.Visible = true
					local k = tip.AbsoluteSize.X / 250 -- (screen px per tooltip px)
					local left = card.AbsolutePosition.X + 12 * k
					local right = card.AbsolutePosition.X + card.AbsoluteSize.X - 12 * k
					local x0 = tip.AbsolutePosition.X
					local x1 = x0 + tip.AbsoluteSize.X
					local shift = x1 > right and (right - x1) or (x0 < left and (left - x0) or 0)
					tip.Position = TIP_HOME + UDim2.fromOffset(shift / k, 0)
					tipScale.Scale = 0.6
					TweenService:Create(tipScale, TweenInfo.new(0.16, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				else
					tip.Visible = false
				end
			end
			hit.MouseEnter:Connect(function()
				showTip(true)
			end)
			hit.MouseLeave:Connect(function()
				showTip(false)
			end)
			local tapN = 0
			UIKit.press(hit, body, function()
				-- (touch: a tap shows the tip for a moment)
				showTip(true)
				tapN += 1
				local my = tapN
				task.delay(2, function()
					if my == tapN and not UserInputService.MouseEnabled then
						showTip(false)
					end
				end)
			end)
			-- idle: each card breathes a touch, out of step with its neighbours
			if rare then
				UIKit.breathe(face, 0.03, 2.4, i)
			end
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
	-- bundles along the bottom: [gift][price] x4, biggest first; "50 Eggs" under each price
	local bRow = new("Frame", {
		Size = UDim2.new(1, -96, 0, 84), -- (between the two bottom gold corners)
		Position = UDim2.new(0, 48, 1, -88),
		BackgroundTransparency = 1,
		ZIndex = 4,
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
			Size = UDim2.fromOffset(56, 56),
			LayoutOrder = (#fe.Bundles - i) * 2 + 1,
			Parent = bRow,
			OnClick = function()
				giftPicker(i)
			end,
		})
		local holder = new("Frame", {
			Size = UDim2.new(
				1 / #fe.Bundles,
				-math.ceil((56 * #fe.Bundles + 8 * (2 * #fe.Bundles - 1)) / #fe.Bundles),
				0,
				84
			), -- (share the card width)
			BackgroundTransparency = 1,
			LayoutOrder = (#fe.Bundles - i) * 2 + 2,
			Parent = bRow,
		})
		local buy = UIKit.robuxButton({
			Size = UDim2.new(1, 0, 0, 56),
			Color = big and Color3.fromRGB(200, 20, 30) or UIKit.GREEN,
			Price = b.Price,
			TextSize = 34,
			Parent = holder,
			OnClick = function()
				local ok, msg = FeaturedFn:InvokeServer(i)
				if not ok and msg then
					toast(msg, "info")
				end
			end,
		})
		task.spawn(function() -- the real Robux price from Roblox (managed pricing can change it)
			local p = WIN.price(b.Product, false)
			if p then
				buy.SetPrice(p)
			end
		end)
		if big then
			-- a rainbow face with the colours slowly running along it (reference: the big bundle is the rainbow one)
			local old = buy.Face:FindFirstChildOfClass("UIGradient")
			if old then
				old:Destroy()
			end
			buy.Face.BackgroundColor3 = UIKit.WHITE
			local rg = new("UIGradient", {
				Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, Color3.fromRGB(230, 30, 140)),
					ColorSequenceKeypoint.new(0.2, Color3.fromRGB(240, 40, 40)),
					ColorSequenceKeypoint.new(0.4, Color3.fromRGB(255, 170, 30)),
					ColorSequenceKeypoint.new(0.6, Color3.fromRGB(240, 230, 40)),
					ColorSequenceKeypoint.new(0.8, Color3.fromRGB(70, 210, 90)),
					ColorSequenceKeypoint.new(1, Color3.fromRGB(230, 30, 140)),
				}),
				Parent = buy.Face,
			})
			UIKit.loop(buy.Face, function(t)
				rg.Offset = Vector2.new(math.sin(t * 0.9) * 0.25, 0)
			end)
			UIKit.breathe(holder, 0.05, 4)
		end
		UIKit.text({
			-- (26 tall: 20 read 11 px on a phone, under the 12 px rule)
			Size = UDim2.new(1, 0, 0, 26),
			Position = UDim2.fromOffset(0, 57),
			Text = b.Eggs .. (b.Eggs == 1 and " Egg" or " Eggs"),
			FontFace = UIKit.FONT_BOLD,
			Parent = holder,
		})
		if b.Was then
			-- the struck-out old price on a small red SALE STICKER stuck on the button's top-right corner (it shared
			-- the line under the button with "50 Eggs" and both shrank to 9-11 px on a phone)
			local was = new("Frame", {
				Name = "WasSticker",
				Size = UDim2.fromOffset(86, 28),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(1, -2, 0, -4), -- (inside the holder: a neighbour can't draw over it)
				Rotation = 6,
				BackgroundColor3 = UIKit.WHITE,
				ZIndex = 12,
				Parent = holder,
			}, {
				UIKit.corner(4),
				UIKit.border(UIKit.INK, UIKit.BORDER),
				UIKit.grad(Color3.fromRGB(255, 255, 255), Color3.fromRGB(230, 226, 236)),
			})
			local t = UIKit.text({
				Size = UDim2.new(1, -10, 1, -6),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				Text = tostring(b.Was):reverse():gsub("(%d%d%d)", "%1,"):reverse():gsub("^,", ""),
				TextColor3 = Color3.fromRGB(235, 40, 40),
				ZIndex = 13,
				Parent = was,
			})
			new("Frame", { -- the strike
				Size = UDim2.new(1, 4, 0, 3),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				Rotation = -8,
				BackgroundColor3 = Color3.fromRGB(235, 40, 40),
				BorderSizePixel = 0,
				ZIndex = 14,
				Parent = t,
			})
		end
	end
	task.spawn(function()
		while true do
			local left = math.floor((fe.Ends or 0) - workspace:GetServerTimeNow())
			if left > 0 then
				local days = left // 86400
				cd.Text = (days > 0 and (days .. "d ") or "")
					.. string.format("%dh %dm %ds", (left % 86400) // 3600, (left % 3600) // 60, left % 60)
			else
				cd.Text = "Coming back soon!"
			end
			-- (gone: no buy buttons that only answer "This egg is gone!" - a line saying it comes back instead)
			local gone = left <= 0
			if bRow.Visible == gone then
				bRow.Visible = not gone
				local soon = card:FindFirstChild("SoonLine")
				if gone and not soon then
					soon = UIKit.text({
						Name = "SoonLine",
						Size = bRow.Size,
						Position = bRow.Position,
						AnchorPoint = bRow.AnchorPoint,
						Text = "⚡ This egg is gone for now - a new one comes back soon!",
						TextColor3 = Color3.fromRGB(255, 230, 120),
						ZIndex = 4,
						Parent = card,
					})
				end
				if soon then
					soon.Visible = gone
				end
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
	shopHeader(sp, "Speed", Color3.fromRGB(70, 210, 255), 0)
	-- DOUBLE Your SPEED (the 2x speed training pass)
	local dbl = banner(sp, 1, 200)
	titleRow(dbl, 10, 40, { { "DOUBLE", UIKit.AMOUNT_GREEN }, { "Your SPEED" } })
	local pileRays = UIKit.rays(dbl, UDim2.new(0, 89, 1, -71), 1.1, Color3.fromRGB(255, 255, 200), 1)
	pileRays.ImageTransparency = 0.15
	UIKit.loop(dbl, function(t)
		pileRays.Rotation = (t * 16) % 360
	end)
	local pile =
		UIKit.art("shoePile", { Size = UDim2.fromOffset(150, 150), Position = UDim2.new(0, 14, 1, -146), Parent = dbl })
	if pile then
		UIKit.bob(pile, 6, 5)
	end
	UIKit.shine(dbl, 4, 6, 1.3)
	local dblFrom = UIKit.text({
		Size = UDim2.fromOffset(120, 96),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(0.5, -30, 0.62, 0),
		Text = "x1",
		Parent = dbl,
	})
	UIKit.nudge(UIKit.text({
		Size = UDim2.fromOffset(40, 44),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0.62, 0),
		Text = "▶",
		Parent = dbl,
	}))
	local dblTo = UIKit.text({
		Size = UDim2.fromOffset(120, 96),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0.5, 30, 0.62, 0),
		Text = "x2",
		TextColor3 = UIKit.GOLD,
		Parent = dbl,
	})
	UIKit.breathe(dblTo, 0.14, 4)
	-- the speed boosts go up and up: x1 > x2, then x2 > x4, x4 > x8 ... (same as the HUD pill)
	local dblNext = Config.SpeedBoosts[1]
	local dblBuy = UIKit.robuxButton({
		Size = UDim2.fromOffset(200, 64),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -24, 0.62, 0),
		Price = dblNext.Price,
		TextSize = 32,
		Parent = dbl,
		OnClick = function()
			if dblNext then
				promptProduct(Config.Products[dblNext.Key])
			end
		end,
	})
	local function updDbl()
		local tier = tonumber(player:GetAttribute("SpeedTier")) or 0
		local mult = tonumber(player:GetAttribute("SpeedMult")) or 1
		if tier < 1 and mult >= 2 then
			tier = 1
		end
		dblNext = Config.SpeedBoosts[tier + 1]
		-- (owner: "x11 > x8 ... this is glitched", "x40 > x16 ... shouldn't it be 56"): SpeedMult is your WHOLE boost -
		-- the pass tier x the rebirth bonus (GameServer) - so the next pass must be shown on that same scale: your
		-- boost now > your boost with the next pass (x40 > x80: it really doubles)
		local cur = Config.SpeedBoosts[tier]
		local other = mult / (cur and cur.Mult or 1) -- (everything that isn't the pass: rebirths)
		dblFrom.Text = "x" .. F(mult)
		dblTo.Text = dblNext and ("x" .. F(dblNext.Mult * other)) or "MAX"
		dblBuy.Holder.Visible = dblNext ~= nil
		if dblNext then
			dblBuy.SetPrice(dblNext.Price)
			priceLater(dblBuy, function()
				local id = Config.Products[dblNext.Key] or 0
				return id ~= 0 and WIN.price(id, false) or nil
			end)
		end
	end
	UIKit.breathe(dblBuy.Holder, 0.05, 4, 1)
	player:GetAttributeChangedSignal("SpeedTier"):Connect(updDbl)
	player:GetAttributeChangedSignal("SpeedMult"):Connect(updDbl)
	updDbl()
	-- UPGRADE TREADMILL! (cash): your treadmill now -> the next level
	local up = banner(sp, 2, 290)
	local upParts = titleRow(up, 10, 44, { { "UPGRADE" }, { "TREADMILL!" } })
	-- the rainbow on "UPGRADE" keeps flowing
	local upGrad = new("UIGradient", { Parent = upParts[1] })
	UIKit.loop(up, function(t)
		local k = {}
		for j = 0, 4 do
			k[j + 1] = ColorSequenceKeypoint.new(j / 4, Color3.fromHSV((t * 0.25 + j * 0.2) % 1, 0.75, 1))
		end
		upGrad.Color = ColorSequence.new(k)
	end)
	UIKit.shine(up, 5, 6, 2.1)
	local nowHost = new("Frame", {
		Size = UDim2.fromOffset(240, 170),
		Position = UDim2.new(0.12, 0, 0, 64),
		BackgroundTransparency = 1,
		Parent = up,
	})
	local nextRays = UIKit.rays(up, UDim2.new(0.9, -140, 0, 151), 1.1, Color3.fromRGB(255, 230, 120), 1)
	UIKit.loop(up, function(t)
		nextRays.Rotation = (t * 16) % 360
	end)
	local nextHost = new("Frame", {
		Size = UDim2.fromOffset(280, 190),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(0.9, 0, 0, 56),
		BackgroundTransparency = 1,
		Parent = up,
	})
	UIKit.nudge(UIKit.text({
		Size = UDim2.fromOffset(70, 60),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0.5, 0),
		Text = "▶",
		TextColor3 = UIKit.RED,
		Parent = up,
	}))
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
		upBuy.Label.Text = nx and ("$" .. F(Config.TreadCost(nx, player:GetAttribute("Rebirths")))) or "MAX"
		if shownLevel ~= lv then
			local a, b = treadModel(false), treadModel(true)
			if a then
				shownLevel = lv
				nowHost:ClearAllChildren()
				nextHost:ClearAllChildren()
				local vpA, camA = viewport(a, nowHost)
				camA.FieldOfView = 22
				local baseA = a:GetPivot()
				UIKit.loop(vpA, function(t)
					if a.Parent then
						a:PivotTo(CFrame.Angles(0, math.sin(t * 0.9) * 0.35, 0) * baseA)
					end
				end)
				if b and nx then
					local vpB, camB = viewport(b, nextHost)
					camB.FieldOfView = 19
					local baseB = b:GetPivot()
					UIKit.loop(vpB, function(t)
						if b.Parent then
							b:PivotTo(CFrame.Angles(0, math.sin(t * 0.9 + 1.5) * 0.35, 0) * baseB)
						end
					end)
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
	-- the cash / speed packs grow with you: their titles show what they give YOU (data.PackAmount)
	local function packTitle(card, key, fmt)
		local lbl
		for _, d in ipairs(card:GetDescendants()) do
			if d:IsA("TextLabel") and (d.Text:find("SPEED") or d.Text:sub(1, 1) == "$") then
				lbl = d
				break
			end
		end
		if not lbl then
			return
		end
		task.spawn(function()
			while lbl.Parent do
				local n = data and data.PackAmount and data.PackAmount[key]
				if n then
					lbl.Text = fmt(n)
				end
				task.wait(1)
			end
		end)
	end
	-- speed packs: 3 per row, moving art cards
	local sGrid = grid(sp, 3, 3, 270)
	for i, info in ipairs(Config.SpeedPackInfo) do
		local id = Config.Products[info.Key] or 0
		local spCard, price = UIKit.artCard({
			Name = info.Key,
			Bg = V5.bg_speed,
			Icon = V5["speed_" .. i],
			Tint = UIKit.TILE_BLUE,
			Title = "<font color='#68FF46'>+"
				.. F(Config.ShowSpeed(info.Speed, player:GetAttribute("Rebirths")))
				.. "</font> SPEED",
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
		packTitle(spCard, info.Key, function(n)
			return "<font color='#68FF46'>+" .. F(n) .. "</font> SPEED"
		end)
	end

	-- ---------- PASSES ----------
	local pp = makePage("Passes")
	shopHeader(pp, "Passes", Color3.fromRGB(200, 130, 255), 0)
	-- wide cards, 2 per row: the item on the left, title + what it does on the right
	local PASS_CARD = {
		VIP = { "VIP", "<font color='#68FF46'>2x</font> cash, +2 speed and a VIP tag!", "pass_vip", "bg_gold" },
		AutoCollect = {
			"Auto Collect",
			"Pen cash goes <font color='#68FF46'>straight</font> to you!",
			"pass_autocollect",
			"bg_money",
		},
		FastHatch = { "x2 Growth", "Eggs grow <font color='#68FF46'>x2</font> faster!", "pass_fasthatch", "bg_passes" },
	}
	local pGrid = grid(pp, 1, 2, 190)
	local nPass = 0
	for _, info in ipairs(Config.PassInfo) do
		local c = PASS_CARD[info.Key]
		if c then
			nPass += 1
			local _, price = UIKit.artCard({
				Name = info.Key,
				Wide = true,
				Bg = V5[c[4]],
				Icon = ShopIcons[info.Key] or V5[c[3]], -- (the game passes keep the block-built icons - owner)
				Tint = Color3.fromRGB(150, 80, 230),
				Title = c[1],
				Desc = c[2],
				Price = info.Price,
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
	shopHeader(mp, "Money", Color3.fromRGB(110, 255, 90), 0)
	local mGrid = grid(mp, 1, 3, 270)
	for i, info in ipairs(Config.ProductInfo) do
		local id = Config.Products[info.Key] or 0
		local cashCard, price = UIKit.artCard({
			Name = info.Key,
			Bg = V5.bg_money,
			Icon = V5["cash_" .. math.min(i, 6)],
			Tint = UIKit.TILE_GREEN,
			Title = "$" .. F(info.Base),
			Price = info.Price,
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
		packTitle(cashCard, info.Key, function(n)
			return "$" .. F(n)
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
	}, { corner(14), stroke(INK, 3) })
	-- same moving-card look as the rest of the shop: painted background, turning rays, a bobbing ticket
	local ccArt = new("CanvasGroup", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(40, 170, 190),
		ZIndex = 0,
		Parent = cc,
	}, { corner(14) })
	new("ImageLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Image = V5.bg_codes,
		ScaleType = Enum.ScaleType.Crop,
		Parent = ccArt,
	})
	local ccRays = new("ImageLabel", {
		Size = UDim2.fromOffset(260, 260),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(78, 95),
		BackgroundTransparency = 1,
		Image = V5.RAYS,
		ImageTransparency = 0.55,
		Parent = ccArt,
	})
	new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(0, 0, 0),
		BorderSizePixel = 0,
		Parent = ccArt,
	}, { new("UIGradient", { Transparency = NumberSequence.new(1, 0.5) }) })
	local ticket = new("ImageLabel", {
		Size = UDim2.fromOffset(130, 130),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromOffset(78, 95),
		BackgroundTransparency = 1,
		Image = V5.codes_ticket,
		ScaleType = Enum.ScaleType.Fit,
		Parent = cc,
	})
	RunService.RenderStepped:Connect(function()
		if cc.AbsoluteSize.X > 0 then
			local t = os.clock()
			ccRays.Rotation = (t * 14) % 360
			ticket.Position = UDim2.fromOffset(78, 95 + math.sin(t * 2.2) * 5)
			ticket.Rotation = math.sin(t * 1.4) * 5
		end
	end)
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
				SoundFX.Play("Reward")
			else
				SoundFX.Play("Error")
			end
		end,
	})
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
	w.AddTab("Featured", "tab_featured", "Featured", 1, function()
		showPage("Featured")
	end)
	w.AddTab("Speed", "hud_speed", "Speed", 2, function()
		showPage("Speed")
	end)
	w.AddTab("Money", "hud_cash", "Money", 3, function()
		showPage("Money")
	end)
	-- (the tabs show the block-built model photos, not the flat sheet art)
	for key, id in pairs(ShopArt.TABS) do
		local tab = w.Side:FindFirstChild(key)
		local img = tab and tab:FindFirstChildWhichIsA("ImageLabel", true)
		if img then
			img.Image = id
			img.ImageRectOffset = Vector2.zero
			img.ImageRectSize = Vector2.zero
			img.ScaleType = Enum.ScaleType.Fit
			img.Size = UDim2.fromOffset(88, 88) -- (the renders have room round the model: a size up to match)
			img.Position = UDim2.new(0.5, 0, 0, -18)
		end
	end
	pages.Codes.LayoutOrder = 11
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
	-- announcement (reference): one line across the top, no card -
	--   green "Name" + blue verified tick + ": message" in white, all with a thick black outline
	local ANN_FONT = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy)
	local ANN_SIZE = 34
	local ann = new("Frame", {
		Name = "Announcement",
		Size = UDim2.new(1, -40, 0, ANN_SIZE + 8),
		AutomaticSize = Enum.AutomaticSize.Y,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 150),
		BackgroundTransparency = 1,
		Visible = false,
		ZIndex = 20,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Top,
			Padding = UDim.new(0, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local function annLabel(order, color)
		local l = new("TextLabel", {
			Size = UDim2.fromOffset(0, ANN_SIZE + 8),
			AutomaticSize = Enum.AutomaticSize.X,
			BackgroundTransparency = 1,
			FontFace = ANN_FONT,
			TextSize = ANN_SIZE,
			TextColor3 = color,
			Text = "",
			LayoutOrder = order,
			ZIndex = 21,
			Parent = ann,
		})
		new("UIStroke", { Color = INK, Thickness = math.max(2, ANN_SIZE * 0.1), Parent = l })
		return l
	end
	local annFrom = annLabel(1, Color3.fromRGB(90, 240, 40))
	-- the blue verified tick (drawn, so it looks the same everywhere)
	local tickHolder = new("Frame", {
		Size = UDim2.fromOffset(ANN_SIZE, ANN_SIZE + 8),
		BackgroundTransparency = 1,
		LayoutOrder = 2,
		ZIndex = 21,
		Parent = ann,
	})
	local tick = new("Frame", {
		Size = UDim2.fromOffset(ANN_SIZE - 6, ANN_SIZE - 6),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Rotation = -8,
		BackgroundColor3 = Color3.fromRGB(10, 110, 255),
		ZIndex = 21,
		Parent = tickHolder,
	}, { corner(6), new("UIStroke", { Color = Color3.fromRGB(150, 200, 255), Thickness = 1.5 }) })
	new("Frame", { -- short arm of the tick
		Size = UDim2.new(0.34, 0, 0, 4),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.36, 0.56),
		Rotation = 45,
		BackgroundColor3 = Color3.new(1, 1, 1),
		BorderSizePixel = 0,
		ZIndex = 22,
		Parent = tick,
	}, { corner(2) })
	new("Frame", { -- long arm of the tick
		Size = UDim2.new(0.56, 0, 0, 4),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.58, 0.48),
		Rotation = -50,
		BackgroundColor3 = Color3.new(1, 1, 1),
		BorderSizePixel = 0,
		ZIndex = 22,
		Parent = tick,
	}, { corner(2) })
	local annText = annLabel(3, Color3.new(1, 1, 1))
	annText.TextWrapped = true
	annText.TextXAlignment = Enum.TextXAlignment.Left
	annText.AutomaticSize = Enum.AutomaticSize.XY
	new("UISizeConstraint", { MaxSize = Vector2.new(900, 400), Parent = annText })
	local annScale = new("UIScale", { Parent = ann })
	-- GAME EVENTS (secret eggs, giant pet eggs ...) use the STAGE BAND look instead - a see-through dark strip that
	-- fades out at both ends, big round white-to-grey lettering (owner: "those annoucements should look like this keep
	-- that only for admin annoucements"). The "Name: message" line + blue tick above is for admin announcements only.
	local evt = new("Frame", {
		Name = "EventBand",
		Size = UDim2.new(1, 0, 0, 100),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0, 205), -- (under the stage band at 110)
		BackgroundColor3 = Color3.fromRGB(16, 24, 38),
		BackgroundTransparency = 0.45,
		BorderSizePixel = 0,
		Visible = false,
		ZIndex = 20,
		Parent = gui,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.12, 0.25),
				NumberSequenceKeypoint.new(0.88, 0.25),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local EVT_FONT = Font.new("rbxasset://fonts/families/FredokaOne.json", Enum.FontWeight.Regular)
	local function evtLabel(size, y, h)
		local l = new("TextLabel", {
			Size = UDim2.new(0.86, 0, 0, h),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, y),
			BackgroundTransparency = 1,
			FontFace = EVT_FONT,
			TextScaled = true,
			TextColor3 = Color3.new(1, 1, 1),
			Text = "",
			ZIndex = 21,
			Parent = evt,
		}, {
			new("UITextSizeConstraint", { MaxTextSize = size }),
			new("UIStroke", { Color = Color3.fromRGB(38, 38, 44), Thickness = math.max(2, size * 0.08) }),
			new("UIGradient", {
				Color = ColorSequence.new(Color3.fromRGB(235, 235, 240), Color3.fromRGB(150, 150, 160)),
				Rotation = 90,
			}),
		})
		l.FontFace = EVT_FONT -- (after creation: the label helper's default italic face would win otherwise)
		return l
	end
	local evtTitle = evtLabel(46, 6, 52)
	local evtSub = evtLabel(26, 62, 30)
	local evtScale = new("UIScale", { Parent = evt })
	-- a headline that names a RARITY ("AN ETERNAL PET EGG spawned ...") is three labels in a row, the rarity word in its
	-- own moving rarity colours like the pet name tags (owner: "the messages should have its animated design like
	-- eternal"). ClientFX animates every gradient tagged RarityShimmer.
	local evtRow = new("Frame", {
		Size = UDim2.new(0.86, 0, 0, 52),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 6),
		BackgroundTransparency = 1,
		Visible = false,
		ZIndex = 21,
		Parent = evt,
	})
	local rowFit = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		AnchorPoint = Vector2.new(0.5, 0.5), -- (shrinks toward its middle)
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		Parent = evtRow,
	})
	local rowLayout = new("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		HorizontalAlignment = Enum.HorizontalAlignment.Center,
		VerticalAlignment = Enum.VerticalAlignment.Center,
		SortOrder = Enum.SortOrder.LayoutOrder,
		Padding = UDim.new(0, 12),
		Parent = rowFit,
	})
	local rowScale = new("UIScale", { Parent = rowFit })
	local function rowLabel(order)
		local l = new("TextLabel", {
			Size = UDim2.fromOffset(0, 52),
			AutomaticSize = Enum.AutomaticSize.X,
			BackgroundTransparency = 1,
			FontFace = EVT_FONT,
			TextSize = 44,
			TextColor3 = Color3.new(1, 1, 1),
			Text = "",
			LayoutOrder = order,
			ZIndex = 21,
			Parent = rowFit,
		}, { new("UIStroke", { Color = Color3.fromRGB(38, 38, 44), Thickness = 3.5 }) })
		l.FontFace = EVT_FONT
		return l
	end
	local rowPre, rowWord, rowPost = rowLabel(1), rowLabel(2), rowLabel(3)
	for _, l in ipairs({ rowPre, rowPost }) do
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(235, 235, 240), Color3.fromRGB(150, 150, 160)),
			Rotation = 90,
			Parent = l,
		})
	end
	local wordGrad
	local function setRarityWord(rarity)
		if wordGrad then
			wordGrad:Destroy()
		end
		local grad = Config.RarityGradient[rarity]
		wordGrad = Instance.new("UIGradient")
		if rarity == "Secret" then -- (a hard split: the top half white, the bottom grey)
			wordGrad.Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, grad[1]),
				ColorSequenceKeypoint.new(0.52, grad[2]),
				ColorSequenceKeypoint.new(0.53, grad[3]),
				ColorSequenceKeypoint.new(1, grad[3]),
			})
			wordGrad.Rotation = 90
		else
			local kps = {}
			for i, col in ipairs(grad) do
				table.insert(kps, ColorSequenceKeypoint.new((i - 1) / (#grad - 1), col))
			end
			wordGrad.Color = ColorSequence.new(kps)
			wordGrad.Rotation = #grad > 2 and 0 or 90
		end
		game:GetService("CollectionService"):AddTag(wordGrad, "RarityShimmer")
		wordGrad.Parent = rowWord
	end
	-- "AN ETERNAL PET EGG spawned in Shadow!" -> "AN", "ETERNAL", "PET EGG spawned in Shadow!" (or nil: no rarity word)
	local function splitRarity(str)
		for rarity in pairs(Config.RarityGradient) do
			local up = string.upper(rarity)
			local a, b = string.find(str, "%f[%w]" .. up .. "%f[%W]")
			if a then
				return rarity, string.sub(str, 1, a - 1), up, string.sub(str, b + 1)
			end
		end
		return nil
	end
	local function evtFade(t)
		evt.BackgroundTransparency = 0.45 + 0.55 * t
		for _, l in ipairs({ evtTitle, evtSub, rowPre, rowWord, rowPost }) do
			l.TextTransparency = t
			l:FindFirstChildOfClass("UIStroke").Transparency = t
		end
	end
	-- EVENT BANDS (owner 2026-10-28: "can u make that message more appealing and when 2 eggs spawn it should stack" ->
	-- "keep it like the same backround as before just text more appealing"): each game event is its own copy of the
	-- see-through stage band (dark strip fading out at both ends), stacked - the newest on top, the others slide down,
	-- each leaves after 7 s, at most 3. The TEXT: the event's icon big, the headline in chunky white with a thick ink
	-- outline and the rarity word in its own shimmering colours, the rest underneath in gold.
	local BAND_H = 62 -- (owner: "it blocks half of the screen" - was 92)
	local stack = new("Frame", {
		Name = "EventBands",
		Size = UDim2.new(1, 0, 0, 0),
		AutomaticSize = Enum.AutomaticSize.Y,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 155),
		BackgroundTransparency = 1,
		ZIndex = 20,
		Parent = gui,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Vertical,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
			Padding = UDim.new(0, 4),
		}),
	})
	-- (owner: the egg band got drawn over the stage card "Cosmic 👟 11.4B ✓") while the stage card is showing, the
	-- bands start just under where the card really ends on screen - measured, so no screen size or scale can overlap them
	task.spawn(function()
		while stack.Parent do
			local y = 155
			local stageCard = gui:FindFirstChild("EnteringCard")
			if stageCard and stageCard.Visible then
				-- (owner 2026-10-29 "the stage popup message gets overlapped by the egg spawn message": Absolute* are
				-- screen pixels but this offset is before the screen's UIScale - convert back, or on any screen under
				-- full size the bands sat up on the card)
				local us = gui:FindFirstChildOfClass("UIScale")
				local px = math.max(us and us.Scale or 1, 0.01)
				local bottom = (stageCard.AbsolutePosition.Y + stageCard.AbsoluteSize.Y - gui.AbsolutePosition.Y) / px
				y = math.max(y, math.ceil(bottom) + 8)
			end
			if stack.Position.Y.Offset ~= y then
				stack.Position = UDim2.new(0.5, 0, 0, y)
			end
			task.wait(0.1)
		end
	end)
	local cards, cardOrder = {}, 0
	local function dropCard(c)
		if c.Gone then
			return
		end
		c.Gone = true
		local i = table.find(cards, c)
		if i then
			table.remove(cards, i)
		end
		TweenService:Create(c.Group, TweenInfo.new(0.3), { GroupTransparency = 1 }):Play()
		task.delay(0.31, function()
			c.Holder:Destroy()
		end)
	end
	local function eventCard(text)
		local str = tostring(text)
		for _, c in ipairs(cards) do -- (the same news twice: once is enough)
			if c.Text == str then
				return
			end
		end
		-- "💎 A SECRET PET EGG spawned in Crystal! It hatches ..." -> icon, headline, the rest
		local icon, body = string.match(str, "^(%S+)%s+(.*)$")
		if not icon or string.find(icon, "^[%w%p]") then
			icon, body = "", str
		end
		local cut = string.find(body, "!", 1, true)
		local title = cut and string.sub(body, 1, cut) or body
		local sub = cut and (string.gsub(string.sub(body, cut + 1), "^%s+", "")) or ""
		local rarity, pre, _, post = splitRarity(title)
		cardOrder -= 1 -- (newest on top)
		local holder = new("Frame", {
			Size = UDim2.new(1, 0, 0, BAND_H),
			BackgroundTransparency = 1,
			LayoutOrder = cardOrder,
			ZIndex = 20,
			Parent = stack,
		})
		local group = new("CanvasGroup", {
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			GroupTransparency = 1,
			ZIndex = 20,
			Parent = holder,
		})
		-- the band: the same see-through dark strip as before, fading out at both ends
		new("Frame", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = Color3.fromRGB(16, 24, 38),
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			ZIndex = 20,
			Parent = group,
		}, {
			new("UIGradient", {
				Transparency = NumberSequence.new({
					NumberSequenceKeypoint.new(0, 1),
					NumberSequenceKeypoint.new(0.12, 0.25),
					NumberSequenceKeypoint.new(0.88, 0.25),
					NumberSequenceKeypoint.new(1, 1),
				}),
			}),
		})
		-- the headline row: icon + words, centred; shrinks to fit narrow screens
		local row = new("Frame", {
			Size = UDim2.new(0.7, 0, 0, 34),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, 0, 0, sub ~= "" and 3 or 14),
			BackgroundTransparency = 1,
			ZIndex = 21,
			Parent = group,
		})
		local fit = new("Frame", {
			Size = UDim2.fromScale(1, 1),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = 1,
			ZIndex = 21,
			Parent = row,
		})
		local layout = new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
			Padding = UDim.new(0, 7),
			Parent = fit,
		})
		local fitScale = new("UIScale", { Parent = fit })
		local function word(t, order, grad, size)
			if t == "" then
				return
			end
			local l = new("TextLabel", {
				Size = UDim2.fromOffset(0, 34),
				AutomaticSize = Enum.AutomaticSize.X,
				BackgroundTransparency = 1,
				FontFace = EVT_FONT,
				TextSize = size or 30,
				TextColor3 = Color3.new(1, 1, 1),
				Text = t,
				LayoutOrder = order,
				ZIndex = 22,
				Parent = fit,
			}, { new("UIStroke", { Color = INK, Thickness = 3, LineJoinMode = Enum.LineJoinMode.Round }) })
			l.FontFace = EVT_FONT
			if grad then
				grad.Parent = l
			else -- (bright white at the top, a cool light grey at the bottom: chunky + readable)
				new("UIGradient", {
					Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(205, 215, 235)),
					Rotation = 90,
					Parent = l,
				})
			end
			return l
		end
		if icon ~= "" then
			word(icon, 0, nil, 31)
		end
		if rarity then
			local g = Config.RarityGradient[rarity]
			local wg = Instance.new("UIGradient")
			if rarity == "Secret" then -- (a hard split: the top half white, the bottom grey)
				wg.Color = ColorSequence.new({
					ColorSequenceKeypoint.new(0, g[1]),
					ColorSequenceKeypoint.new(0.52, g[2]),
					ColorSequenceKeypoint.new(0.53, g[3]),
					ColorSequenceKeypoint.new(1, g[3]),
				})
				wg.Rotation = 90
			else
				local kps = {}
				for i, col in ipairs(g) do
					table.insert(kps, ColorSequenceKeypoint.new((i - 1) / math.max(1, #g - 1), col))
				end
				wg.Color = ColorSequence.new(kps)
				wg.Rotation = #g > 2 and 0 or 90
			end
			game:GetService("CollectionService"):AddTag(wg, "RarityShimmer")
			word((string.gsub(pre, "%s+$", "")), 1)
			word(string.upper(rarity), 2, wg, 34) -- (the rarity word a size bigger)
			word((string.gsub(post, "^%s+", "")), 3)
		else
			word(title, 1)
		end
		if sub ~= "" then
			local s = new("TextLabel", {
				Size = UDim2.new(0.7, 0, 0, 22),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 37),
				BackgroundTransparency = 1,
				FontFace = EVT_FONT,
				TextScaled = true,
				TextColor3 = Color3.new(1, 1, 1),
				Text = sub,
				ZIndex = 22,
				Parent = group,
			}, {
				new("UITextSizeConstraint", { MaxTextSize = 19 }),
				new("UIStroke", { Color = INK, Thickness = 2.2, LineJoinMode = Enum.LineJoinMode.Round }),
				new("UIGradient", { -- (gold, light to deep)
					Color = ColorSequence.new(Color3.fromRGB(255, 240, 150), Color3.fromRGB(255, 186, 40)),
					Rotation = 90,
				}),
			})
			s.FontFace = EVT_FONT
		end
		local c = { Holder = holder, Group = group, Text = str }
		table.insert(cards, 1, c)
		while #cards > 3 do
			dropCard(cards[#cards])
		end
		-- in: fades up while the row pops from small
		fitScale.Scale = 0.6
		TweenService:Create(group, TweenInfo.new(0.2), { GroupTransparency = 0 }):Play()
		task.defer(function()
			local need, w = layout.AbsoluteContentSize.X, row.AbsoluteSize.X
			local target = (need > w and need > 0) and (w / need) or 1
			TweenService:Create(fitScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = target }):Play()
		end)
		-- (owner 2026-10-29: "sound effect for this needs to be different": not the plain notify blip - a rare-reveal
		-- sparkle, so an egg spawning sounds like news)
		SoundFX.Play("RevealRare")
		task.delay(7, dropCard, c)
	end
	local annToken = 0
	local function annFade(t)
		evtFade(t)
		for _, l in ipairs({ annFrom, annText }) do
			l.TextTransparency = t
			l:FindFirstChildOfClass("UIStroke").Transparency = t
		end
		tick.BackgroundTransparency = t
		for _, d in ipairs(tick:GetDescendants()) do
			if d:IsA("Frame") then
				d.BackgroundTransparency = t
			elseif d:IsA("UIStroke") then
				d.Transparency = t
			end
		end
	end
	local annQueue, annBusy = {}, false
	local showAnn
	local function nextAnn()
		local a = table.remove(annQueue, 1)
		if a then
			showAnn(a[1], a[2], a[3])
		else
			annBusy = false
		end
	end
	if AnnounceEvent then
		AnnounceEvent.OnClientEvent:Connect(function(text, from, isAdmin)
			if player:GetAttribute("Match") and string.find(string.upper(tostring(text)), "SECRET EGG") then
				return
			end
			if isAdmin ~= true then -- (game events: their own stacking cards)
				eventCard(text)
				return
			end
			for _, a in ipairs(annQueue) do -- (the same news twice in a row: once is enough)
				if a[1] == text then
					return
				end
			end
			table.insert(annQueue, { text, from, isAdmin })
			if not annBusy then
				annBusy = true
				nextAnn()
			end
		end)
		showAnn = function(text, from, isAdmin)
			annToken += 1
			local my = annToken
			local admin = isAdmin == true
			if admin then
				annFrom.Text = tostring(from or "Survive & Hatch")
				tickHolder.Visible = true -- the blue tick is only for admin announcements
				annText.Text = ": " .. tostring(text)
			else
				-- the headline up to the first "!", the rest smaller underneath
				local str = tostring(text)
				local cut = string.find(str, "!", 1, true)
				evtTitle.Text = cut and string.sub(str, 1, cut) or str
				evtSub.Text = cut and (string.gsub(string.sub(str, cut + 1), "^%s+", "")) or ""
				evtSub.Visible = evtSub.Text ~= ""
				local rarity, pre, word, post = splitRarity(evtTitle.Text)
				evtRow.Visible = rarity ~= nil
				evtTitle.Visible = rarity == nil
				if rarity then
					rowPre.Text, rowWord.Text, rowPost.Text =
						(string.gsub(pre, "%s+$", "")), word, (string.gsub(post, "^%s+", ""))
					rowPre.Visible, rowPost.Visible = rowPre.Text ~= "", rowPost.Text ~= ""
					setRarityWord(rarity)
					-- shrink the row to fit the band (phones)
					rowScale.Scale = 1
					task.defer(function()
						local w, need = evtRow.AbsoluteSize.X, rowLayout.AbsoluteContentSize.X
						rowScale.Scale = (need > 0 and need > w) and (w / need) or 1
					end)
				end
			end
			annFade(0)
			ann.Visible = admin
			evt.Visible = not admin
			local sc = admin and annScale or evtScale
			sc.Scale = 0.6
			TweenService:Create(sc, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			SoundFX.Play("Notify")
			local shownAt = os.clock()
			task.spawn(function()
				-- 7s on its own; cut to 3.5s when the next one is waiting
				while os.clock() - shownAt < (#annQueue > 0 and 3.5 or 7) do
					task.wait(0.1)
				end
				if my ~= annToken then
					return
				end
				-- fade out
				for i = 1, 10 do
					if my ~= annToken then
						return
					end
					annFade(i / 10)
					task.wait(0.04)
				end
				if my == annToken then
					ann.Visible = false
					evt.Visible = false
				end
				task.wait(0.25)
				nextAnn()
			end)
		end
	end

	player:GetAttributeChangedSignal("Match"):Connect(function()
		if
			player:GetAttribute("Match")
			and string.find(string.upper(annText.Text .. " " .. evtTitle.Text), "SECRET EGG")
		then
			ann.Visible = false
			evt.Visible = false
		end
	end)

	local AdminFn = Remotes:WaitForChild("AdminCmd", 20)
	if not AdminFn then
		return
	end
	local w = makeWindow("Admin", "🛠️", RED, UDim2.fromOffset(920, 660))
	-- ADMIN v2 (owner 2026-10-22: "redo the admin panel ui its bad" - too cluttered, off-style, bad tabs; built from the
	-- approved Figma mockup "Admin v2 - Teleport tab"): a SIDEBAR of tabs on the left, ONE target card on top (who every
	-- button acts on + Find), and each tab's things grouped in CARDS with a coloured header
	local CARD_BG, CARD_EDGE = Color3.fromRGB(34, 28, 51), Color3.fromRGB(58, 49, 82)
	local DIM = Color3.fromRGB(168, 156, 200)
	local TAB_OFF = Color3.fromRGB(46, 39, 66)
	local SIDE_W = 160
	local sideBar = new("Frame", {
		Name = "Sidebar",
		Size = UDim2.new(0, SIDE_W, 1, 0),
		BackgroundTransparency = 1,
		Parent = w.Body,
	}, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		pad(0, 6, 2, 0),
	})
	local main = new("Frame", {
		Name = "Main",
		Size = UDim2.new(1, -SIDE_W - 12, 1, 0),
		Position = UDim2.fromOffset(SIDE_W + 12, 0),
		BackgroundTransparency = 1,
		Parent = w.Body,
	})
	-- ===== the TARGET card: who the buttons act on =====
	local targetCard = new("Frame", {
		Name = "TargetCard",
		Size = UDim2.new(1, -14, 0, 70), -- (lines up with the cards below it)
		BackgroundColor3 = Color3.fromRGB(44, 34, 70),
		Parent = main,
	}, { corner(16), stroke(Color3.fromRGB(106, 76, 255), 2) })
	local avatar = new("ImageLabel", {
		Name = "Avatar",
		Size = UDim2.fromOffset(46, 46),
		Position = UDim2.fromOffset(12, 12),
		BackgroundColor3 = Color3.fromRGB(255, 190, 70),
		Parent = targetCard,
	}, { round(), stroke(BLACK, 2.5) })
	local allIcon = label({
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Text = "👥",
		Visible = false,
		Parent = avatar,
	}, { new("UITextSizeConstraint", { MaxTextSize = 24 }) })
	label({
		Size = UDim2.fromOffset(160, 18),
		Position = UDim2.fromOffset(70, 8),
		Text = "TARGET",
		TextColor3 = Color3.fromRGB(184, 168, 255),
		TextXAlignment = Enum.TextXAlignment.Left,
		NoStroke = true,
		Parent = targetCard,
	}, { new("UITextSizeConstraint", { MaxTextSize = 16 }) })
	local targetLabel = label({
		Size = UDim2.new(0.42, -70, 0, 30),
		Position = UDim2.fromOffset(70, 30),
		Text = "you",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = targetCard,
	}, { new("UITextSizeConstraint", { MaxTextSize = 22 }) })
	local targetBtns = new("Frame", {
		Name = "TargetButtons",
		Size = UDim2.new(0.58, -12, 0, 46),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -10, 0.5, 0),
		BackgroundTransparency = 1,
		Parent = targetCard,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Right,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local targetName = "me"
	local nameBox -- (the type-a-name box on the Players tab)
	local function setTarget(n)
		n = (n == nil or n == "") and "me" or n
		targetName = n
		local lower = string.lower(n)
		local plr
		if lower == "me" then
			plr = player
		elseif lower ~= "all" then
			for _, p in ipairs(Players:GetPlayers()) do
				local a, b = string.lower(p.Name), string.lower(p.DisplayName)
				if
					a == lower
					or b == lower
					or string.sub(a, 1, #lower) == lower
					or string.sub(b, 1, #lower) == lower
				then
					plr = p
					break
				end
			end
		end
		allIcon.Visible = lower == "all"
		avatar.Image = ""
		if plr then
			targetLabel.Text = plr.DisplayName .. (plr == player and " (you)" or "")
			task.spawn(function()
				local ok, img = pcall(function()
					return Players:GetUserThumbnailAsync(
						plr.UserId,
						Enum.ThumbnailType.HeadShot,
						Enum.ThumbnailSize.Size100x100
					)
				end)
				if ok and targetName == n then
					avatar.Image = img
				end
			end)
		else
			targetLabel.Text = lower == "all" and "EVERYONE" or (n .. " ?")
		end
		if nameBox and nameBox.Text ~= n and lower ~= "me" and lower ~= "all" then
			nameBox.Text = n
		end
	end
	local function who()
		return targetName
	end
	local function smallBtn(text, color, width, order, fn)
		local b = button3D({
			Size = UDim2.fromOffset(width, 46),
			Color = color,
			Text = text,
			Font = BODY,
			NoTilt = true,
			LayoutOrder = order,
			Parent = targetBtns,
			OnClick = fn,
		})
		new("UITextSizeConstraint", { MaxTextSize = 18, Parent = b.Label })
		return b
	end
	local pagesHolder = new("Frame", {
		Name = "Pages",
		Size = UDim2.new(1, 0, 1, -82),
		Position = UDim2.fromOffset(0, 82),
		BackgroundTransparency = 1,
		Parent = main,
	})
	-- ===== tabs (sidebar) + pages =====
	local pages, tabs, tabColor, tabMark, tabCount = {}, {}, {}, {}, 0
	local list -- the page the cards are added to
	local function showPage(name)
		for n, pg in pairs(pages) do
			pg.Visible = n == name
			tabs[n].SetColor(n == name and tabColor[n] or TAB_OFF)
			tabMark[n].Bar.Visible = n == name
			tabMark[n].Dot.Visible = n ~= name
		end
	end
	local curPage
	local sections = {} -- { Header, Rows, Page, Text } in build order (the search walks these)
	local curSection, curCard
	local cardOrder = 0
	local function page(name, icon, color)
		curPage = name
		if not pages[name] then
			tabCount += 1
			pages[name] = new("ScrollingFrame", {
				Name = name,
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				BorderSizePixel = 0,
				CanvasSize = UDim2.new(),
				AutomaticCanvasSize = Enum.AutomaticSize.Y,
				ScrollingDirection = Enum.ScrollingDirection.Y,
				ScrollBarThickness = 8,
				Visible = false,
				Parent = pagesHolder,
			}, {
				new("UIListLayout", { Padding = UDim.new(0, 14), SortOrder = Enum.SortOrder.LayoutOrder }),
				pad(2, 2, 14, 12),
			})
			tabColor[name] = color
			local t = button3D({
				Size = UDim2.new(1, -4, 0, 54),
				Color = TAB_OFF,
				Text = icon .. "  " .. name,
				Font = BODY,
				LayoutOrder = tabCount,
				NoTilt = true,
				Radius = 14,
				Parent = sideBar,
				OnClick = function()
					showPage(name)
				end,
			})
			new("UITextSizeConstraint", { MaxTextSize = 19, Parent = t.Label })
			tabs[name] = t
			-- selected: a white bar beside it; not selected: a dot in the tab's own colour
			tabMark[name] = {
				Bar = new("Frame", {
					Size = UDim2.fromOffset(6, 34),
					AnchorPoint = Vector2.new(1, 0.5),
					Position = UDim2.new(0, -3, 0.5, 0),
					BackgroundColor3 = WHITE,
					Visible = false,
					Parent = t.Base,
				}, { corner(3) }),
				Dot = new("Frame", {
					Size = UDim2.fromOffset(9, 9),
					AnchorPoint = Vector2.new(1, 0.5),
					Position = UDim2.new(1, -8, 0.5, 0),
					BackgroundColor3 = color,
					ZIndex = 3,
					Parent = t.Base,
				}, { round() }),
			}
		end
		list = pages[name]
	end
	local CELL = UDim2.new(0.25, -8, 0, 50)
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
	-- a CARD: dark rounded panel, a coloured bar + title, an optional hint on the right; rows go inside it
	local function section(text, accent, hint)
		curCard = new("Frame", {
			Name = "Card",
			Size = UDim2.new(1, -4, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundColor3 = CARD_BG,
			LayoutOrder = nextOrder(),
			Parent = list,
		}, {
			corner(16),
			stroke(CARD_EDGE, 2),
			new("UIListLayout", { Padding = UDim.new(0, 12), SortOrder = Enum.SortOrder.LayoutOrder }),
			pad(14, 16, 16, 18),
		})
		cardOrder = 0
		local h = new("Frame", {
			Name = "Header",
			Size = UDim2.new(1, 0, 0, 28),
			BackgroundTransparency = 1,
			LayoutOrder = nextOrder(),
			Parent = curCard,
		})
		new("Frame", {
			Size = UDim2.fromOffset(6, 26),
			BackgroundColor3 = accent or GOLD,
			Parent = h,
		}, { corner(3) })
		label({
			Size = UDim2.new(hint and 0.6 or 1, -18, 1, 0),
			Position = UDim2.fromOffset(16, 0),
			Text = text,
			TextXAlignment = Enum.TextXAlignment.Left,
			Parent = h,
		}, { new("UITextSizeConstraint", { MaxTextSize = 20 }) })
		if hint then
			label({
				Size = UDim2.new(0.4, 0, 0, 22),
				AnchorPoint = Vector2.new(1, 0.5),
				Position = UDim2.new(1, 0, 0.5, 0),
				Text = hint,
				TextColor3 = DIM,
				TextXAlignment = Enum.TextXAlignment.Right,
				NoStroke = true,
				Parent = h,
			}, { new("UITextSizeConstraint", { MaxTextSize = 16 }) })
		end
		curSection = { Header = h, Rows = {}, Page = curPage, Text = string.lower(text) }
		table.insert(sections, curSection)
	end
	local function row()
		local r = new("Frame", {
			Size = UDim2.new(1, 0, 0, 0),
			AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundTransparency = 1,
			LayoutOrder = nextOrder(),
			Parent = curCard,
		}, {
			new(
				"UIGridLayout",
				{ CellSize = CELL, CellPadding = UDim2.fromOffset(10, 12), SortOrder = Enum.SortOrder.LayoutOrder }
			),
			pad(4, 0, 0, 4),
		})
		if curSection then
			table.insert(curSection.Rows, r)
		end
		return r
	end
	local keyOf = {} -- button -> what the search matches (its text, plus extras like a pet's rarity)
	local addRecent -- (below: the Recent tab)
	local function btn(parent, text, color, fn, extra)
		local b = button3D({
			Size = CELL,
			Color = color,
			Text = text,
			Font = BODY,
			Parent = parent,
			OnClick = function()
				fn()
				if addRecent then
					addRecent(text, color, fn)
				end
			end,
		})
		new("UITextSizeConstraint", { MaxTextSize = 18, Parent = b.Label })
		keyOf[b.Base] = string.lower(text .. " " .. (extra or ""))
		return b
	end
	local function box(parent, placeholder, default)
		return new("TextBox", {
			Size = CELL,
			BackgroundColor3 = Color3.fromRGB(16, 12, 24),
			Text = default or "",
			PlaceholderText = placeholder,
			ClearTextOnFocus = false,
			Font = BODY,
			TextSize = 17,
			TextColor3 = WHITE,
			PlaceholderColor3 = Color3.fromRGB(140, 130, 170),
			Parent = parent,
		}, { corner(12), stroke(Color3.fromRGB(106, 76, 255), 2) })
	end
	-- a numbered corner badge (the stage tiles)
	local function badge(b, text)
		new("Frame", {
			Name = "Badge",
			Size = UDim2.fromOffset(24, 24),
			Position = UDim2.fromOffset(6, -9),
			BackgroundColor3 = WHITE,
			ZIndex = 5,
			Parent = b.Base,
		}, {
			round(),
			stroke(BLACK, 2),
			label({
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				Text = text,
				TextColor3 = Color3.fromRGB(23, 18, 31),
				NoStroke = true,
				ZIndex = 6,
			}, { new("UITextSizeConstraint", { MaxTextSize = 13 }) }),
		})
	end
	-- an ON/OFF pill on a toggle button (shows YOUR state - the server toggles whoever is targeted)
	local function onOffPill(b, attr)
		local pill = new("Frame", {
			Name = "Pill",
			Size = UDim2.fromOffset(52, 22),
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, 9),
			BackgroundColor3 = Color3.fromRGB(23, 18, 31),
			ZIndex = 5,
			Parent = b.Base,
		}, { corner(11), stroke(BLACK, 1.5) })
		local pl = label({
			Size = UDim2.fromScale(1, 1),
			BackgroundTransparency = 1,
			Text = "OFF",
			NoStroke = true,
			ZIndex = 6,
			Parent = pill,
		}, { new("UITextSizeConstraint", { MaxTextSize = 15 }) })
		local function upd()
			local on = player:GetAttribute(attr) == true
			pill.BackgroundColor3 = on and Color3.fromRGB(184, 255, 106) or Color3.fromRGB(23, 18, 31)
			pl.Text = on and "ON" or "OFF"
			pl.TextColor3 = on and Color3.fromRGB(23, 18, 31) or DIM
		end
		player:GetAttributeChangedSignal(attr):Connect(upd)
		upd()
	end

	-- ===== target buttons =====
	smallBtn("🙋 Me", BLUE, 78, 1, function()
		setTarget("me")
	end)
	smallBtn("👥 All", ORANGE, 78, 2, function()
		setTarget("all")
	end)
	smallBtn("👆 Pick", PURPLE, 92, 3, function()
		showPage("Players")
	end)
	local search = new("TextBox", {
		Name = "Search",
		Size = UDim2.fromOffset(150, 46),
		BackgroundColor3 = Color3.fromRGB(16, 12, 24),
		Text = "",
		PlaceholderText = "🔎 Find...",
		ClearTextOnFocus = false,
		Font = BODY,
		TextSize = 16,
		TextColor3 = WHITE,
		TextXAlignment = Enum.TextXAlignment.Left,
		PlaceholderColor3 = GOLD,
		LayoutOrder = 4,
		Parent = targetBtns,
	}, { corner(12), stroke(GOLD, 2), pad(4, 10, 8, 4) })

	-- ===================== 👤 PLAYERS =====================
	page("Players", "👤", PURPLE)
	section("👥 Pick a player", PURPLE, "tap one to target them")
	local picks = row()
	picks.Name = "PlayerPicks"
	local rName = row()
	nameBox = box(rName, "or type a name...", "")
	nameBox.FocusLost:Connect(function()
		if nameBox.Text ~= "" then
			setTarget(nameBox.Text)
		end
	end)
	local function pickBtns()
		for _, c in ipairs(picks:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		for _, plr in ipairs(Players:GetPlayers()) do
			btn(picks, plr.DisplayName, PURPLE, function()
				setTarget(plr == player and "me" or plr.Name)
				toast("Target: " .. plr.DisplayName, "info")
			end)
		end
	end
	btn(rName, "🔄 Refresh", Color3.fromRGB(70, 78, 122), function()
		pickBtns()
	end)
	pickBtns()
	Players.PlayerAdded:Connect(pickBtns)
	Players.PlayerRemoving:Connect(function()
		task.defer(pickBtns)
	end)

	section("⚡ Quick toggles", GOLD, "ON / OFF shows yours")
	local rT = row()
	onOffPill(
		btn(rT, "🛡️ God Mode", BLUE, function()
			run("God", who())
		end),
		"God"
	)
	onOffPill(
		btn(rT, "🧱 Pass Borders", BLUE, function()
			run("PassBorders", who())
		end),
		"PassBorders"
	)
	onOffPill(
		btn(rT, "⏩ Instant Eggs", ORANGE, function()
			run("InstantEggs", who())
		end),
		"InstantEggs"
	)
	btn(rT, "💚 Heal", GREEN, function()
		run("Heal", who())
	end)

	section("🧭 Move them", BLUE)
	local rM = row()
	btn(rM, "➡️ Go To", PURPLE, function()
		run("Goto", who())
	end)
	btn(rM, "⬅️ Bring", PURPLE, function()
		run("Bring", who())
	end)
	btn(rM, "🏠 To Pen", ORANGE, function()
		run("ToPen", who())
	end)
	btn(rM, "🎓 Tutorial", GREEN, function()
		run("Tutorial", who())
	end)

	section("🛡️ Moderate", RED)
	local r9 = row()
	local speedBox = box(r9, "speed", "50")
	btn(r9, "👟 Set Speed", BLUE, function()
		run("Speed", who(), speedBox.Text)
	end)
	local kickArm = 0
	btn(r9, "🚫 Kick", RED, function()
		if os.clock() - kickArm > 3 then
			kickArm = os.clock()
			toast("Press Kick again within 3 seconds to confirm!", "warn")
			return
		end
		kickArm = 0
		run("Kick", who(), "Kicked by an admin")
	end)

	-- ===================== 🌍 TELEPORT =====================
	page("Teleport", "🌍", BLUE)
	-- (owner: "can u add a way to teleport stages") - each stage in its own colour, numbered
	section("🌍 Teleport to a stage", BLUE, "sends the TARGET to its start")
	local rTp = row()
	local STAGE_LOOK = {
		Meadow = { "🌼", Color3.fromRGB(92, 194, 74) },
		Desert = { "🏜️", Color3.fromRGB(227, 169, 72) },
		Frozen = { "❄️", Color3.fromRGB(88, 184, 240) },
		Volcano = { "🌋", Color3.fromRGB(255, 106, 42) },
		Storm = { "⛈️", Color3.fromRGB(78, 94, 216) },
		Cosmic = { "🌌", Color3.fromRGB(154, 90, 255) },
		Jungle = { "🌴", Color3.fromRGB(47, 162, 85) },
		Abyss = { "🌊", Color3.fromRGB(31, 134, 200) },
		Candy = { "🍬", Color3.fromRGB(255, 111, 180) },
		Crystal = { "💎", Color3.fromRGB(176, 122, 255) },
		Wasteland = { "☢️", Color3.fromRGB(140, 194, 42) },
		Shadow = { "🌑", Color3.fromRGB(106, 58, 184) },
	}
	for i, st in ipairs(Config.Stages) do
		local look = STAGE_LOOK[st.Key] or { "🗺️", PURPLE }
		badge(
			btn(rTp, look[1] .. " " .. st.Name, look[2], function()
				run("ToStage", who(), st.Key)
			end, "teleport stage"),
			tostring(i)
		)
	end
	btn(rTp, "🏠 Pens", ORANGE, function()
		run("ToPen", who())
	end, "teleport home hub")

	-- ===================== 💵 MONEY =====================
	page("Money", "💵", GREEN)
	section("💵 Cash & speed", GREEN, "type an amount, then tap")
	local r1 = row()
	local amount = box(r1, "amount", "100000")
	btn(r1, "💵 Give Cash", GREEN, function()
		run("GiveCash", who(), amount.Text)
	end)
	btn(r1, "✏️ Set Cash", ORANGE, function()
		run("SetCash", who(), amount.Text)
	end)
	btn(r1, "👟 Give Speed", Color3.fromRGB(70, 170, 255), function()
		run("GiveSpeed", who(), amount.Text)
	end)
	section("🏠 Pen level", BLUE)
	local r1b = row()
	local penBox = box(r1b, "pen level 1-" .. #Config.PenLevels, "7")
	btn(r1b, "🏠 Set Pen Lv", BLUE, function()
		run("SetPen", who(), penBox.Text)
	end)
	section("⚠️ Danger zone", RED, "tap twice to confirm")
	local r3 = row()
	local resetArm = 0
	btn(r3, "♻️ Reset Progress", RED, function()
		if os.clock() - resetArm > 3 then
			resetArm = os.clock()
			toast("Press Reset Progress again within 3 seconds to confirm!", "warn")
			return
		end
		resetArm = 0
		run("ResetData", who())
	end)

	-- ===================== 🐾 PETS =====================
	page("Pets", "🐾", Color3.fromRGB(255, 150, 60))
	section("🧬 Mutation + weight", Color3.fromRGB(255, 150, 60), "pick, then tap a pet below")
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
		local mlist = {}
		for _, k in ipairs(Config.MutationOrder) do
			if picked[k] then
				table.insert(mlist, k)
			end
		end
		petMut = Config.MutKey(mlist)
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
	btn(rpm, "MAX " .. F(Config.MaxPetKG()) .. " kg", RED, function() -- (the heaviest one hatch can give)
		kgBox.Text = tostring(Config.MaxPetKG())
	end)
	pickMut("")
	-- 🗑️ remove mode: tapping a pet below takes the target's newest one away instead of giving one
	local removeMode = false
	local removeBtn
	removeBtn = btn(rpm, "🗑️ Remove: OFF", Color3.fromRGB(70, 78, 122), function()
		removeMode = not removeMode
		removeBtn.SetText(removeMode and "🗑️ Remove: ON" or "🗑️ Remove: OFF")
		removeBtn.SetColor(removeMode and RED or Color3.fromRGB(70, 78, 122))
	end)
	section("🐾 Give a pet", Color3.fromRGB(255, 150, 60), "colour = rarity")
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
					if removeMode then
						run("RemovePet", who(), pd.Name, petMut)
					else
						run("GivePet", who(), pd.Name, petMut, kgBox.Text)
					end
				end, pd.Rarity .. " pet " .. eggKey)
			end
		end
	end

	-- ===================== 🎁 ITEMS =====================
	page("Items", "🎁", GOLD)
	section("🎁 Game passes", GOLD, "tap again to take away")
	local rp = row()
	for _, info in ipairs(Config.PassInfo) do -- only the passes still in the shop
		btn(rp, info.Icon .. " " .. info.Title, GOLD, function()
			run("GivePass", who(), info.Key)
		end)
	end
	section("🥚 Eggs", PURPLE)
	local r2 = row()
	btn(r2, "⏩ Eggs Ready Now", GREEN, function()
		run("EggsReady", who())
	end)
	for _, key in ipairs(Config.EggOrder) do
		btn(r2, "🥚 " .. Config.Eggs[key].DisplayName, PURPLE, function()
			run("GiveEgg", who(), key, 1)
		end, "give egg")
	end
	section("🧪 Potions", Color3.fromRGB(80, 220, 160))
	local rq = row()
	for _, key in ipairs(Config.PotionOrder) do
		local pt = Config.Potions[key]
		btn(rq, pt.Icon .. " " .. key, pt.Color, function()
			run("GivePotion", who(), key)
		end, "potion")
	end
	section("⚔️ Weapons", ORANGE, "the Weapon Shop's")
	local rw = row()
	for _, wp in ipairs(Config.Weapons) do
		btn(rw, wp.Name, wp.C2 or ORANGE, function()
			run("GiveWeapon", who(), wp.Key)
		end, "weapon")
	end
	btn(rw, "Reset (Bat only)", RED, function()
		run("ResetWeapons", who())
	end, "weapon")

	-- ===================== 🎉 EVENTS =====================
	page("Events", "🎉", Color3.fromRGB(255, 90, 168))
	section("📢 Announce to everyone", ORANGE)
	local r7 = row()
	r7:FindFirstChildOfClass("UIGridLayout"):Destroy()
	new("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		Padding = UDim.new(0, 10),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = r7,
	})
	local msg = new("TextBox", {
		Size = UDim2.new(0.75, -10, 0, 50),
		BackgroundColor3 = Color3.fromRGB(16, 12, 24),
		Text = "",
		PlaceholderText = "message to everyone...",
		LayoutOrder = 1,
		ClearTextOnFocus = false,
		Font = BODY,
		TextSize = 17,
		TextColor3 = WHITE,
		PlaceholderColor3 = Color3.fromRGB(140, 130, 170),
		Parent = r7,
	}, { corner(12), stroke(ORANGE, 2) })
	btn(r7, "📢 Send", ORANGE, function()
		if run("Announce", msg.Text) then
			msg.Text = ""
		end
	end).Base.LayoutOrder =
		2
	section("🥚 Event eggs", Color3.fromRGB(30, 180, 120))
	local r8 = row()
	btn(r8, "🥚 Secret Egg", Color3.fromRGB(30, 180, 120), function()
		run("SecretEgg")
	end)
	btn(r8, "💎 Secret Pet Egg", Color3.fromRGB(120, 120, 140), function()
		run("SecretPetEgg", "", "SecretPet")
	end)
	btn(r8, "🌠 Cosmic Pet Egg", Config.RarityColors.Cosmic, function()
		run("SecretPetEgg", "", "CosmicPet")
	end)
	btn(r8, "♾️ Eternal Pet Egg", Color3.fromRGB(40, 160, 150), function()
		run("SecretPetEgg", "", "EternalPet")
	end)
	for _, mk in ipairs(Config.MutationOrder) do -- a Golden / Rainbow / Void egg in the Meadow
		local mi = Config.Mutations[mk]
		btn(r8, mi.Icon .. " " .. mk .. " Egg", mi.Color, function()
			run("BiomeEgg", "Meadow", mk)
		end)
	end
	section("✨ Server boosts", GOLD)
	local r8a = row()
	btn(r8a, "🌙 Force Night", Color3.fromRGB(70, 80, 160), function()
		run("ForceNight")
	end)
	btn(r8a, "💵 2x Cash 10m", GREEN, function()
		run("CashEvent", 2, 10)
	end)
	btn(r8a, "💰 3x Cash 10m", GOLD, function()
		run("CashEvent", 3, 10)
	end)
	btn(r8a, "■ Stop Boost", RED, function()
		run("CashEvent", 1, 0)
	end)
	section("⛈️ Disaster Forecast", Color3.fromRGB(90, 100, 170), "a stage goes LIVE: non-stop disaster")
	local r8b = row()
	btn(r8b, "▶ Next Up", ORANGE, function()
		run("Forecast", "")
	end)
	for _, st in ipairs(Config.Stages) do
		local look = STAGE_LOOK[st.Key] or { "🗺️", PURPLE }
		btn(r8b, look[1] .. " " .. st.Name, darken(look[2], 0.15), function()
			run("Forecast", st.Key)
		end, "forecast")
	end
	btn(r8b, "■ End It", RED, function()
		run("ForecastStop")
	end)
	if Config.RaidsOn then -- (raids are off for now: no buttons for them)
		section("⚔️ Guardian Raid", RED, "the whole server fights a giant guardian")
		local r8c = row()
		btn(r8c, "▶ Next Up", ORANGE, function()
			run("Raid", "")
		end)
		for _, st in ipairs(Config.Stages) do
			btn(r8c, st.Name, Color3.fromRGB(170, 60, 60), function()
				run("Raid", st.Key)
			end, "raid")
		end
		btn(r8c, "■ End It", RED, function()
			run("RaidStop")
		end)
	end

	-- ===================== ⭐ RECENT =====================
	page("Recent", "⭐", Color3.fromRGB(106, 114, 144))
	section("⭐ Your last actions", GOLD, "tap to do it again")
	local recentRow = row()
	local recentEmpty = label({
		Size = UDim2.new(1, 0, 0, 40),
		Text = "Nothing yet - the buttons you tap show up here",
		TextColor3 = DIM,
		NoStroke = true,
		Parent = curCard,
		LayoutOrder = nextOrder(),
	}, { new("UITextSizeConstraint", { MaxTextSize = 16 }) })
	local recent = {}
	local function drawRecent()
		for _, c in ipairs(recentRow:GetChildren()) do
			if c:IsA("GuiObject") then
				c:Destroy()
			end
		end
		for i, r in ipairs(recent) do
			local b = button3D({
				Size = CELL,
				Color = r.Color,
				Text = r.Text,
				Font = BODY,
				LayoutOrder = i,
				Parent = recentRow,
				OnClick = function()
					r.Fn()
				end,
			})
			new("UITextSizeConstraint", { MaxTextSize = 18, Parent = b.Label })
		end
		recentEmpty.Visible = #recent == 0
	end
	addRecent = function(text, color, fn)
		for i = #recent, 1, -1 do
			if recent[i].Text == text then
				table.remove(recent, i)
			end
		end
		table.insert(recent, 1, { Text = text, Color = color, Fn = fn })
		while #recent > 8 do
			table.remove(recent)
		end
		drawRecent()
	end
	drawRecent()

	-- ===== FIND: typing in the target card's box pulls every matching button from every tab into one list =====
	local searchPage = new("ScrollingFrame", {
		Name = "Search",
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollingDirection = Enum.ScrollingDirection.Y,
		ScrollBarThickness = 8,
		Visible = false,
		Parent = pagesHolder,
	}, {
		new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
		pad(4, 4, 16, 12),
	})
	local noHits = label({
		Size = UDim2.new(1, -10, 0, 40),
		Text = "Nothing matches - try a shorter word",
		TextColor3 = DIM,
		LayoutOrder = 0,
		Visible = false,
		Parent = searchPage,
	}, { new("UITextSizeConstraint", { MaxTextSize = 18 }) })
	local home = {} -- moved card header / row -> { Parent, LayoutOrder } to put it back
	local lastPage = "Players"
	local function putBack()
		for inst, h in pairs(home) do
			inst.Parent = h.Parent
			inst.LayoutOrder = h.LayoutOrder
		end
		home = {}
		for _, sec in ipairs(sections) do
			for _, r in ipairs(sec.Rows) do
				for _, c in ipairs(r:GetChildren()) do
					if c:IsA("GuiObject") then
						c.Visible = true
					end
				end
			end
		end
	end
	local function doSearch()
		local q = string.lower((string.gsub(string.gsub(search.Text, "^%s+", ""), "%s+$", "")))
		putBack()
		if q == "" then
			searchPage.Visible = false
			showPage(lastPage)
			return
		end
		for n, pg in pairs(pages) do
			if pg.Visible then
				lastPage = n
			end
			pg.Visible = false
			tabs[n].SetColor(TAB_OFF)
			tabMark[n].Bar.Visible = false
			tabMark[n].Dot.Visible = true
		end
		searchPage.Visible = true
		searchPage.CanvasPosition = Vector2.zero
		local o, hits = 0, 0
		for _, sec in ipairs(sections) do
			if sec.Page ~= "Recent" then
				local whole = string.find(sec.Text, q, 1, true) ~= nil
				local matched = {}
				for _, r in ipairs(sec.Rows) do
					local any = false
					for _, c in ipairs(r:GetChildren()) do
						local key = keyOf[c]
						if key then
							local hit = whole or string.find(key, q, 1, true) ~= nil
							c.Visible = hit
							if hit then
								any = true
								hits += 1
							end
						end
					end
					if any then
						table.insert(matched, r)
					end
				end
				if #matched > 0 then
					-- the card's header + its matching rows, plus its rows with type-in boxes (a pet needs its
					-- mutation + KG row, cash needs its amount) shown whole
					for _, r in ipairs(sec.Rows) do
						if not table.find(matched, r) and r:FindFirstChildWhichIsA("TextBox") then
							for _, c in ipairs(r:GetChildren()) do
								if c:IsA("GuiObject") then
									c.Visible = true
								end
							end
							table.insert(matched, r)
						end
					end
					table.sort(matched, function(a, b)
						return a.LayoutOrder < b.LayoutOrder
					end)
					table.insert(matched, 1, sec.Header)
					for _, inst in ipairs(matched) do
						home[inst] = { Parent = inst.Parent, LayoutOrder = inst.LayoutOrder }
						o += 1
						inst.LayoutOrder = o
						inst.Parent = searchPage
					end
				end
			end
		end
		noHits.Visible = hits == 0
	end
	search:GetPropertyChangedSignal("Text"):Connect(doSearch)
	-- tapping a tab clears the search and opens that tab
	for n, t in pairs(tabs) do
		t.Base.InputBegan:Connect(function(io)
			if
				(io.UserInputType == Enum.UserInputType.MouseButton1 or io.UserInputType == Enum.UserInputType.Touch)
				and search.Text ~= ""
			then
				lastPage = n
				search.Text = ""
			end
		end)
	end
	setTarget("me")

	showPage("Players")
	-- (the Admin button is on the HUD above the speed counter, admins only: HUD.client.luau)
	local function upd()
		if player:GetAttribute("IsAdmin") ~= true and w.Frame.Visible then
			toggleWindow("Admin")
		end
	end
	player:GetAttributeChangedSignal("IsAdmin"):Connect(upd)
	upd()
end)()

-- the egg labels in the pens say "Tap to hatch faster!" (made by the server, which can't know your device):
-- with a mouse it says Click, like the tutorial line does
if not UserInputService.TouchEnabled or UserInputService.KeyboardEnabled then
	local function fix(d)
		if d.Name == "TapHint" and d:IsA("TextLabel") then
			d.Text = "👆 Click to hatch faster!"
		end
	end
	local pensF = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	for _, d in ipairs(pensF:GetDescendants()) do
		fix(d)
	end
	pensF.DescendantAdded:Connect(fix)
end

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
		-- (stacked right ABOVE your headshot + name sign - owner: "home and player are like overlapping in each
		-- other": both hung ~40 studs over the pen. Same anchor, lifted 1.5x its own height: the 130 px sign's top
		-- sits 65 px up, the 70 px house's bottom sits 70 px up)
		local pt = pen and pen:FindFirstChild("OwnerIconPoint", true)
		if pt then
			bb.Adornee = pt
			bb.SizeOffset = Vector2.new(0, 1.5)
			bb.Enabled = true
		elseif typeof(c) == "Vector3" then
			bb.Adornee = holder
			bb.SizeOffset = Vector2.zero
			holder.Position = c + Vector3.new(0, 82, 0) -- above even the biggest (70-stud) pets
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
	-- the stage's RECOMMENDED SPEED sign shows the speed YOU see (x StageGrow per rebirth), like the stage bar (owner:
	-- "speeds should match with the sign" - it said 100M while the bar said 12.8B)
	local function paintNeeds()
		local r = player:GetAttribute("Rebirths")
		for _, sf in ipairs(stagesF:GetChildren()) do
			local s = sf:FindFirstChild("SpeedSign")
			local need = s and s:FindFirstChild("Need", true)
			local sp = s and s:GetAttribute("Speed")
			if need and need:IsA("TextLabel") and sp then
				need.Text = F(Config.ShowSpeed(sp, r))
			end
		end
	end
	paintNeeds()
	player:GetAttributeChangedSignal("Rebirths"):Connect(paintNeeds)
	-- stage name band (reference): a see-through dark strip across the screen that fades out at both
	-- ends, the stage name in big rounded grey-white letters, then the stage's emoji
	local card = new("Frame", {
		Name = "EnteringCard",
		Size = UDim2.new(1, 0, 0, 66),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 0, 110), -- (owner: "it should be more up" - just under the stage bar)
		BackgroundColor3 = Color3.fromRGB(16, 24, 38),
		BackgroundTransparency = 0.45,
		BorderSizePixel = 0,
		Visible = false,
		Parent = gui,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.12, 0.25),
				NumberSequenceKeypoint.new(0.88, 0.25),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local row = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Parent = card,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 6),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local stageBanner = new("TextLabel", {
		Size = UDim2.fromOffset(0, 64),
		AutomaticSize = Enum.AutomaticSize.X,
		BackgroundTransparency = 1,
		Font = Enum.Font.FredokaOne,
		TextSize = 54,
		TextColor3 = Color3.new(1, 1, 1),
		Text = "",
		LayoutOrder = 1,
		Parent = row,
	}, {
		new("UIStroke", { Color = Color3.fromRGB(38, 38, 44), Thickness = 4 }),
		-- white at the top to soft grey at the bottom, like the reference lettering
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(235, 235, 240), Color3.fromRGB(150, 150, 160)),
			Rotation = 90,
		}),
	})
	local stageEmoji = new("TextLabel", {
		Size = UDim2.fromOffset(64, 64),
		BackgroundTransparency = 1,
		Font = Enum.Font.FredokaOne,
		TextSize = 52,
		Text = "",
		LayoutOrder = 2,
		Parent = row,
	})
	-- (owner: "keep this like the old just add recommended speed on the right") the stage's recommended Speed, on the
	-- right of the name: green if you have it, red if you don't
	local stageSpeed = new("TextLabel", {
		Size = UDim2.fromOffset(0, 64),
		AutomaticSize = Enum.AutomaticSize.X,
		BackgroundTransparency = 1,
		Font = Enum.Font.FredokaOne,
		TextSize = 34,
		TextColor3 = Color3.fromRGB(140, 255, 120),
		Text = "",
		LayoutOrder = 3,
		Parent = row,
	}, { new("UIStroke", { Color = Color3.fromRGB(38, 38, 44), Thickness = 3 }) })
	-- (set after creation: the label helper's default italic face would win otherwise)
	stageBanner.FontFace = Font.new("rbxasset://fonts/families/FredokaOne.json", Enum.FontWeight.Regular)
	local function cardFade(t)
		card.BackgroundTransparency = 0.45 + 0.55 * t
		stageBanner.TextTransparency = t
		stageBanner:FindFirstChildOfClass("UIStroke").Transparency = t
		stageEmoji.TextTransparency = t
		stageSpeed.TextTransparency = t
		stageSpeed:FindFirstChildOfClass("UIStroke").Transparency = t
	end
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
					stageBanner.Text = stage.Name
					stageEmoji.Text = stage.Icon
					local ok = (player:GetAttribute("Speed") or 0) >= (stage.Speed or 0)
					stageSpeed.Text = "  👟 "
						.. F(Config.ShowSpeed(stage.Speed or 0, player:GetAttribute("Rebirths")))
						.. (ok and " ✓" or " ✗")
					stageSpeed.TextColor3 = ok and Color3.fromRGB(140, 255, 120) or Color3.fromRGB(255, 110, 110)
				else
					stageBanner.Text = "Safe Zone"
					stageEmoji.Text = "🛡️"
					stageSpeed.Text = ""
				end
				card.Visible = os.clock() - (player:GetAttribute("CaughtAt") or -99) > 4
				-- fade + grow in, hold, fade out
				cardFade(1)
				local sc = row:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = row })
				sc.Scale = 0.85
				TweenService:Create(sc, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				task.spawn(function()
					for i = 9, 0, -1 do
						if my ~= token then
							return
						end
						cardFade(i / 10)
						task.wait(0.025)
					end
					task.wait(2.4)
					for i = 1, 10 do
						if my ~= token then
							return
						end
						cardFade(i / 10)
						task.wait(0.04)
					end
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
local SLOT_COLOR = Color3.fromRGB(38, 96, 210) -- hotbar slots: bright royal blue (the old slate grey looked dull)
local SLOT_PICKED = Color3.fromRGB(255, 190, 40)
-- GLASS hotbar (owner preview): see-through dark slots, no outline (owner 2026-10-18); the one you hold gets a gold edge
local HOTBAR_GLASS = true
local function glassSlot(btn)
	if not HOTBAR_GLASS then
		return
	end
	btn.Base.BackgroundTransparency = 1
	local bs = btn.Base:FindFirstChildOfClass("UIStroke")
	if bs then
		bs.Transparency = 1
	end
	local f = btn.Face
	local g = f:FindFirstChildOfClass("UIGradient")
	if g then
		g.Enabled = false
	end
	f.BackgroundColor3 = Color3.fromRGB(10, 12, 20)
	f.BackgroundTransparency = 0.45
	local edge = Instance.new("UIStroke")
	edge.Name = "GlassEdge"
	edge.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	edge.Color = SLOT_PICKED
	edge.Thickness = 3
	edge.Transparency = 1
	edge.Parent = f
	function btn.SetColor(c) -- (picked = gold edge, otherwise none)
		edge.Transparency = c == SLOT_PICKED and 0 or 1
	end
end
local selectedEgg = nil -- inventory key ("Meadow" or "Meadow|Giant") picked in the hotbar
-- PETS IN THE HOTBAR (owner: "i wanted the pets to go to the hotbar"): a hatched pet waits in a hotbar slot
-- ("#pet:<id>", one slot each) until you pick it and click your pen floor - like an egg. Sell it at the Sell Shop.
local MAX_PET_SLOTS = 4 -- (the newest ones on the hotbar; the rest wait in the ` inventory / 🐾 pets list)
local MAX_ITEM_SLOTS = 9 -- (slot 1 is the bat; keys 2-9 and 0 hold items)
local function petKeyId(k)
	return type(k) == "string" and tonumber(string.match(k, "^#pet:(%d+)$")) or nil
end
local holdSecuredEgg -- set by the hotbar: picks the egg you just brought home (it stays in your hands)
-- the picked egg is held in your hands (the server welds it: HoldEgg)
task.spawn(function()
	local HoldEvent = Remotes:WaitForChild("HoldEgg", 30)
	local sent = false
	while HoldEvent do
		task.wait(0.2)
		if selectedEgg ~= sent then
			sent = selectedEgg
			HoldEvent:FireServer(not petKeyId(selectedEgg) and selectedEgg or nil)
		end
	end
end)
local hotbarChanged = Instance.new("BindableEvent")
-- the bat slot shows once the tutorial is done (it's the bat everyone gets: GameServer > Bat)
local function batShown()
	local t = player:GetAttribute("Tutorial")
	return not (type(t) == "number" and t < 99)
end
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
	-- (an open window covers the hotbar's spot: the hotbar steps away while a window is open, so its buttons
	-- don't sit on top of the window's bottom edge)
	local function windowOpen()
		local w = openWindow and windows[openWindow]
		return w ~= nil and w.Frame.Visible
	end
	local slots = {}
	local slotName, showHeld -- (below)
	local promoted = {} -- keys picked in the ` inventory: they go to the front of the hotbar
	-- a pet still being revealed (its egg is cracking on the pen floor) waits before it shows in the hotbar /
	-- inventory (owner: "u get the pet in ur inventory before it even hatches")
	local revealUntil = {}
	local REVEAL_TIME = 3.6 -- (= the hatch animation; GameServer's "you got" note waits the same)
	local allKeys = {} -- every item you carry (the hotbar shows the first 9)
	local countOf = function(_k)
		return 0
	end
	local renderInv, toggleBatKey -- (below)
	local invOpen = false -- the big ` inventory
	local shown = {} -- inventory keys in hotbar order (slot 1, 2, 3...); potions are "#p:<key>"
	-- POTION bottles (GameServer > Potions): pick one to hold it, click / tap to drink it
	local PotionBottle = require(ReplicatedStorage:WaitForChild("PotionBottle"))
	local function heldPotion()
		local t = player.Character and player.Character:FindFirstChild("Potion")
		return t and t:GetAttribute("PotionKey")
	end
	local function potionKey(k)
		return string.match(k, "^#p:(.+)$")
	end
	-- a slot's short name ("FROZEN", "SPEED") and full name ("🥚 Frozen Egg", "👟 Speed Potion")
	local function petOf(k)
		local id = petKeyId(k)
		if not id or not data then
			return nil
		end
		for _, p in ipairs(data.Pets or {}) do
			if p.Id == id then
				return p, Config.GetPetDef(p.Name)
			end
		end
		return nil
	end
	function slotName(k, full)
		if petKeyId(k) then
			local p, def = petOf(k)
			local nm = def and def.Name or (p and p.Name) or "Pet"
			return full and ("🐾 " .. nm .. (p and p.KG and ("  " .. F(p.KG) .. " kg") or "")) or nm
		end
		local pk = potionKey(k)
		if pk then
			local pt = Config.Potions[pk]
			local nm = pt and pt.Name or pk
			return full and ((pt and pt.Icon or "🧪") .. " " .. nm)
				or (pt and pt.Short)
				or (string.gsub(nm, " Potion$", ""))
		end
		local egg, size = splitEggKey(k)
		local def = Config.Eggs[egg] or EggVisual.Extra[egg]
		local nm = def and def.DisplayName or egg
		if full then
			local sz = Config.EggSizes[size]
			return "🥚 " .. ((size ~= "Small" and sz) and (sz.Name .. " ") or "") .. nm
		end
		return (string.gsub(nm, " Egg$", ""))
	end
	-- what you just picked, in big letters above the hotbar for a moment
	local heldTag = label({
		Name = "HeldName",
		Size = UDim2.fromOffset(360, 30),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -104),
		Text = "",
		Visible = false,
		ZIndex = 5,
		Parent = gui,
	})
	local heldToken = 0
	function showHeld(text)
		local tut = player:GetAttribute("Tutorial")
		if type(tut) == "number" and tut < 99 then
			return -- (the tutorial's own line sits right there and already says what to do)
		end
		heldToken += 1
		local my = heldToken
		heldTag.Text = text
		heldTag.Visible = true
		task.delay(1.6, function()
			if my == heldToken then
				heldTag.Visible = false
			end
		end)
	end
	local function pick(k)
		local pk = potionKey(k)
		local willHold = (pk and true) or selectedEgg ~= k
		if willHold and not (pk and heldPotion() == pk) then
			showHeld(slotName(k, true))
		end
		if pk then
			if selectedEgg then -- (the egg goes away)
				selectedEgg = nil
				hotbarChanged:Fire(nil)
			end
			local ev = Remotes:FindFirstChild("HoldPotion")
			if ev then
				ev:FireServer(heldPotion() ~= pk and pk or nil)
			end
			return
		end
		selectedEgg = (selectedEgg ~= k) and k or nil
		if selectedEgg then -- (an egg in your hands: the bat goes away)
			local hum = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
			if hum then
				hum:UnequipTools()
			end
		end
		hotbarChanged:Fire(selectedEgg)
		for kk, ss in pairs(slots) do
			ss.Btn.SetColor(kk == selectedEgg and SLOT_PICKED or SLOT_COLOR)
		end
	end
	holdSecuredEgg = function(k)
		local at = table.find(promoted, k)
		if at then
			table.remove(promoted, at)
		end
		table.insert(promoted, 1, k)
		if selectedEgg ~= k then
			pick(k)
		end
	end
	-- number keys: 1 = the bat, 2-9 and 0 pick that slot (press it again to put the egg away)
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
		Enum.KeyCode.Zero,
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
				Enum.KeyCode.KeypadZero,
			}, input.KeyCode)
		if n == 1 then
			if toggleBatKey then
				toggleBatKey()
			end
		elseif n and shown[n - 1] then
			pick(shown[n - 1])
			SoundFX.Play("Click")
		end
	end)
	if RunService:IsStudio() then -- (Studio tests: player:SetAttribute("SH_Pick", n) = press that number key)
		player:GetAttributeChangedSignal("SH_Pick"):Connect(function()
			local n = player:GetAttribute("SH_Pick")
			if n and shown[n] then
				pick(shown[n])
			end
		end)
	end
	local function order(key)
		local egg, size = splitEggKey(key)
		local ei = table.find(Config.EggOrder, egg) or 50
		local si = table.find(Config.EggSizeOrder, size) or 1
		return ei * 10 + si
	end
	-- one hotbar / inventory cell: the item's picture, its name, x count and the key number
	local function buildSlot(k, parent, onClick)
		local pk = potionKey(k)
		local egg, size = splitEggKey(k)
		local b = button3D({
			Size = UDim2.fromOffset(76, 76),
			Color = SLOT_COLOR,
			Text = "",
			Parent = parent,
			Radius = 12,
			OnClick = onClick,
		})
		local art = pk and Config.Potions[pk] and Config.Potions[pk].Art
		if art then
			-- a potion: its painted bottle (FLUX, Config.Potions.Art)
			size = "Small"
			new("ImageLabel", {
				Size = UDim2.new(1, -8, 1, -20),
				Position = UDim2.fromOffset(4, 1),
				BackgroundTransparency = 1,
				Image = art,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 2,
				Parent = b.Face,
			})
		elseif petKeyId(k) then
			size = "Small"
			local p, def = petOf(k)
			if def then
				local m = withIcon(PetModels.Build(def, 1), def)
				if p and p.Mut and p.Mut ~= "" then
					m:SetAttribute("Icon", nil) -- (a mutated pet: its skin shows on the 3D model)
				end
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
				local _, vcam =
					viewport(m, b.Face, { Size = UDim2.new(1, -4, 1, -18), Position = UDim2.fromOffset(2, 0) })
				local _, pext = m:GetBoundingBox()
				local pr = math.max(pext.X, pext.Y, pext.Z)
				vcam.CFrame = CFrame.lookAt(Vector3.new(-pr * 0.75, pr * 0.3, -pr * 1.6), Vector3.zero)
			end
		else
			local preview
			if pk then
				preview = PotionBottle.Build(pk)
				preview:PivotTo(CFrame.Angles(0, 0, math.rad(-12)))
				local cf = preview:GetBoundingBox()
				preview:PivotTo(preview:GetPivot() - cf.Position)
				size = "Small"
			else
				preview = eggPreview(egg)
			end
			local _, vcam = viewport(
				preview,
				b.Face,
				{ Size = UDim2.new(1, -4, 1, -18), Position = UDim2.fromOffset(2, 0) } -- (room for the name)
			)
			-- (closer: the item fills its slot instead of a small thing in the middle)
			local _, pext = preview:GetBoundingBox()
			local pr = math.max(pext.X, pext.Y, pext.Z)
			vcam.CFrame = CFrame.lookAt(Vector3.new(-pr * 0.75, pr * 0.35, -pr * 1.7), Vector3.zero)
		end
		-- (no grey shine box behind the item: it looked like a dull grey square)
		local gloss = b.Face:FindFirstChild("Gloss")
		if gloss then
			gloss:Destroy()
		end
		glassSlot(b)
		-- its NAME along the bottom, like the BAT slot: you can see what you're holding
		local sz = Config.EggSizes[size]
		local mut = sz and sz.Mut and Config.Mutations[sz.Mut]
		label({
			Name = "SlotName",
			Size = UDim2.new(1, -6, 0, 18),
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, -1),
			Text = string.upper(slotName(k)),
			TextScaled = true,
			ZIndex = 3,
			TextColor3 = mut and mut.Color or WHITE,
			Parent = b.Face,
		})
		local count = label({
			Size = UDim2.fromOffset(36, 18),
			AnchorPoint = Vector2.new(1, 0),
			Position = UDim2.new(1, -3, 0, 2),
			Text = "x1",
			TextXAlignment = Enum.TextXAlignment.Right,
			ZIndex = 3,
			Parent = b.Face,
		})
		if size ~= "Small" and sz and not pk then
			label({
				Size = UDim2.fromOffset(56, 14),
				Position = UDim2.fromOffset(4, 21),
				Text = string.upper(sz.Name),
				TextXAlignment = Enum.TextXAlignment.Left,
				ZIndex = 3,
				TextColor3 = mut and mut.Color
					or (size == "Giant" and Color3.fromRGB(255, 130, 70) or Color3.fromRGB(120, 220, 255)),
				Parent = b.Face,
			})
		end
		-- slot number for the 1-9 keys: plain text inside the slot's top-left corner
		local badge = new("Frame", {
			Size = UDim2.fromOffset(18, 18),
			Position = UDim2.fromOffset(4, 3),
			BackgroundTransparency = 1,
			ZIndex = 4,
			Parent = b.Face,
		})
		local num = label({
			Size = UDim2.fromScale(1, 1),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Left,
			ZIndex = 5,
			Parent = badge,
		})
		return { Base = b.Base, Btn = b, Count = count, Num = num, Badge = badge }
	end
	local function render(d)
		local inv = d and d.EggInv or {}
		local pinv = d and d.PotionInv or {}
		local keys = {}
		for k, n in pairs(inv) do
			if n > 0 then
				table.insert(keys, k)
			end
		end
		table.sort(keys, function(a, b)
			return order(a) < order(b)
		end)
		for _, pk in ipairs(Config.PotionOrder) do -- (potions after the eggs)
			if (pinv[pk] or 0) > 0 then
				table.insert(keys, "#p:" .. pk)
			end
		end
		-- pets not in your pen, newest first (one slot each)
		local waiting = {}
		for _, p in ipairs(d and d.Pets or {}) do
			if not table.find(d.Equipped or {}, p.Id) and os.clock() >= (revealUntil[p.Id] or 0) then
				table.insert(waiting, p.Id)
			end
		end
		table.sort(waiting, function(a, b)
			return a > b
		end)
		local tut = player:GetAttribute("Tutorial")
		local inTut = type(tut) == "number" and tut < 99 -- (the tutorial's pet walks into the pen by itself)
		local all = table.clone(keys) -- eggs, potions, then every pet waiting outside your pen
		for i = 1, inTut and 0 or #waiting do
			table.insert(all, "#pet:" .. waiting[i])
		end
		local valid = {}
		for _, k in ipairs(all) do
			valid[k] = true
		end
		for i = #promoted, 1, -1 do
			if not valid[promoted[i]] then
				table.remove(promoted, i)
			end
		end
		-- the hotbar: what you picked from the inventory first, then eggs, potions and the newest pets
		keys = table.clone(promoted)
		local pets = 0
		for _, k in ipairs(all) do
			if not table.find(keys, k) then
				if petKeyId(k) then
					pets += 1
				end
				if not petKeyId(k) or pets <= MAX_PET_SLOTS then
					table.insert(keys, k)
				end
			end
		end
		while #keys > MAX_ITEM_SLOTS do
			table.remove(keys)
		end
		countOf = function(k)
			if petKeyId(k) then
				return valid[k] and 1 or 0
			end
			local pk = potionKey(k)
			return pk and (pinv[pk] or 0) or (inv[k] or 0)
		end
		shown = keys
		allKeys = all
		if selectedEgg and not valid[selectedEgg] then
			selectedEgg = nil
		end
		-- (a slot pushed OFF the hotbar - past the 4 pets / 9 items - goes too, not only one whose item is gone: owner
		-- "too many pets now the hotbar is bugging out" - leftover pet slots piled up with a stale "5" on them)
		for k, s in pairs(slots) do
			if countOf(k) <= 0 or not table.find(keys, k) then
				s.Base:Destroy()
				slots[k] = nil
			end
		end
		for i, k in ipairs(keys) do
			local s = slots[k]
			if not s then
				s = buildSlot(k, bar, function()
					pick(k)
				end)
				slots[k] = s
			end
			s.Base.LayoutOrder = i
			s.Num.Text = i < 9 and tostring(i + 1) or "0" -- (the bat is 1)
			s.Badge.Visible = not usingPad() -- (a controller uses LB / RB)
			s.Count.Text = "x" .. countOf(k)
			s.Count.Visible = not petKeyId(k) -- (one pet a slot: no count)
			s.Btn.SetColor(
				(k == selectedEgg or (potionKey(k) ~= nil and potionKey(k) == heldPotion())) and SLOT_PICKED
					or SLOT_COLOR
			)
		end
		bar.Visible = (#keys > 0 or batShown()) and not windowOpen()
		if renderInv then
			renderInv()
		end
	end
	table.insert(syncHooks, function(d, old)
		render(d)
	end)
	Remotes:WaitForChild("Fx").OnClientEvent:Connect(function(kind, info)
		local id = kind == "EggHatch"
			and type(info) == "table"
			and info.Owner == player.UserId
			and type(info.Info) == "table"
			and info.Info.Id
		if id then
			revealUntil[id] = os.clock() + REVEAL_TIME
			render(data)
			task.delay(REVEAL_TIME + 0.05, function()
				revealUntil[id] = nil
				render(data)
			end)
		end
	end)
	-- THE BAT: always the first slot (key 1). Out in the stages, hit someone carrying an egg to steal it
	-- (GameServer > Bat). Roblox's own backpack bar is off: this slot equips / puts away the bat.
	pcall(function()
		game:GetService("StarterGui"):SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)
	end)
	local function batTool()
		local char = player.Character
		local bp = player:FindFirstChild("Backpack")
		return (char and char:FindFirstChild("Bat")) or (bp and bp:FindFirstChild("Bat"))
	end
	local function toggleBat()
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local tool = batTool()
		if not hum or not tool then
			return
		end
		if tool.Parent == char then
			hum:UnequipTools()
		else
			if selectedEgg then
				pick(selectedEgg) -- (put the egg away first)
			end
			hum:EquipTool(tool)
			local def = Config.WeaponByKey[tool:GetAttribute("WeaponKey") or "Bat"]
			showHeld("🏏 " .. (def and def.Name or "Bat"))
		end
		SoundFX.Play("Click")
	end
	local batBtn = button3D({
		Size = UDim2.fromOffset(76, 76),
		Color = SLOT_COLOR,
		Text = "",
		Parent = bar,
		Radius = 12,
		OnClick = toggleBat,
	})
	batBtn.Base.LayoutOrder = 0
	do
		local gloss = batBtn.Face:FindFirstChild("Gloss") -- (no grey shine box behind the weapon)
		if gloss then
			gloss:Destroy()
		end
		glassSlot(batBtn)
	end
	local batName = label({
		Size = UDim2.fromOffset(70, 20),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -1),
		Text = "BAT",
		TextScaled = true,
		ZIndex = 3,
		Parent = batBtn.Face,
	})
	local batBadge = new("Frame", { -- (the key, as plain text inside the slot's top-left corner)
		Size = UDim2.fromOffset(18, 18),
		Position = UDim2.fromOffset(4, 3),
		BackgroundTransparency = 1,
		ZIndex = 4,
		Parent = batBtn.Face,
	})
	local batIcon -- (set below: Roblox's own picture of the controller's weapon button)
	local batKey = label({
		Size = UDim2.fromScale(1, 1),
		Text = "1",
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 5,
		Parent = batBadge,
	})
	batIcon = new("ImageLabel", {
		Name = "PadIcon",
		Size = UDim2.fromScale(1.25, 1.25),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		ZIndex = 6,
		Visible = false,
		Parent = batBadge,
	})
	-- your weapon itself in the slot (a copy of the real one, tilted) + its name; redrawn when you
	-- equip another one in the Item Shop
	task.spawn(function()
		local shownKey, vp
		while batBtn.Base.Parent do
			local tool = batTool()
			local key = tool and (tool:GetAttribute("WeaponKey") or "Bat")
			local def0 = key and Config.WeaponByKey[key]
			if def0 and def0.Icon and key ~= shownKey then -- (its photo)
				shownKey = key
				if vp then
					vp:Destroy()
				end
				vp = new("ImageLabel", {
					Size = UDim2.new(1, -6, 1, -16),
					Position = UDim2.fromOffset(3, 0),
					BackgroundTransparency = 1,
					Image = def0.Icon,
					ScaleType = Enum.ScaleType.Fit,
					ZIndex = 2,
					Parent = batBtn.Face,
				})
				batName.Text = string.upper(def0.Name or "Bat")
			elseif tool and tool:FindFirstChild("Handle") and key ~= shownKey then
				shownKey = key
				if vp then
					vp:Destroy()
				end
				local m = Instance.new("Model")
				for _, c in ipairs(tool:GetChildren()) do
					if c:IsA("BasePart") and c.Name ~= "Handle" then
						local cp = c:Clone()
						cp:ClearAllChildren()
						cp.CFrame = tool.Handle.CFrame:ToObjectSpace(c.CFrame)
						cp.Parent = m
					end
				end
				m:PivotTo(CFrame.Angles(0, 0, math.rad(45)) * CFrame.Angles(0, math.rad(90), 0) * m:GetPivot())
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
				local cam
				vp, cam =
					viewport(m, batBtn.Face, { Size = UDim2.new(1, -4, 1, -18), Position = UDim2.fromOffset(2, 0) })
				local _, ext = m:GetBoundingBox()
				cam.CFrame = CFrame.lookAt(Vector3.new(0, 0, -math.max(ext.X, ext.Y) * 1.75), Vector3.zero) -- (close: fills the slot)
				local def = Config.WeaponByKey[key]
				batName.Text = string.upper(def and def.Name or "Bat")
			end
			task.wait(0.5)
		end
	end)
	-- CONTROLLER: LB / RB move through the hotbar (weapon, egg 1, egg 2 ...), Y takes the weapon out / away
	local function cycle(dir)
		local list = {}
		if batBtn.Base.Visible then
			table.insert(list, "#weapon")
		end
		for _, k in ipairs(shown) do
			table.insert(list, k)
		end
		if #list == 0 then
			return
		end
		local held = player.Character and player.Character:FindFirstChild("Bat") ~= nil
		local cur = held and table.find(list, "#weapon") or (selectedEgg and table.find(list, selectedEgg)) or 0
		local nxt = cur == 0 and (dir > 0 and 1 or #list) or ((cur - 1 + dir) % #list) + 1
		local k = list[nxt]
		if k == "#weapon" then
			if not held then
				toggleBat()
			end
		elseif selectedEgg ~= k then
			pick(k)
			SoundFX.Play("Click")
		end
	end
	UserInputService.InputBegan:Connect(function(input)
		if openWindow and openWindow ~= "How It Works" then
			return
		end
		if input.KeyCode == Enum.KeyCode.ButtonR1 then
			cycle(1)
		elseif input.KeyCode == Enum.KeyCode.ButtonL1 then
			cycle(-1)
		elseif input.KeyCode == Enum.KeyCode.ButtonY and batBtn.Base.Visible then
			toggleBat()
		end
	end)
	-- the key tags on the slots follow what you're playing with (Q / 1-9 on a keyboard, Y on a controller)
	local function keyTags()
		local pad = usingPad()
		-- (a phone / tablet with no keyboard: no key tags at all - "1-0" mean nothing there)
		local touchOnly = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled and not pad
		batBadge.Visible = not touchOnly
		batKey.Text = pad and "" or "1"
		local icon = pad and UserInputService:GetImageForKeyCode(Enum.KeyCode.ButtonY) or ""
		batIcon.Image = icon
		batIcon.Visible = pad and icon ~= ""
		if pad and icon == "" then
			batKey.Text = padKey("Y") -- (no picture for this pad: its name instead)
		end
		for _, sl in pairs(slots) do
			sl.Badge.Visible = not pad and not touchOnly
		end
	end
	UserInputService.LastInputTypeChanged:Connect(keyTags)
	hotbarChanged.Event:Connect(function()
		task.defer(keyTags)
	end)
	toggleBatKey = function() -- (key 1)
		if batBtn.Base.Visible then
			toggleBat()
		end
	end
	RunService.Heartbeat:Connect(function()
		local show = batShown()
		batBtn.Base.Visible = show
		local want = (show or #shown > 0) and not windowOpen()
		if bar.Visible ~= want then
			bar.Visible = want
		end
		local held = player.Character and player.Character:FindFirstChild("Bat") ~= nil
		batBtn.SetColor(held and SLOT_PICKED or SLOT_COLOR)
		local hp = heldPotion() -- (the bottle in your hand lights up its slot)
		for k, sl in pairs(slots) do
			local pk = potionKey(k)
			if pk then
				sl.Btn.SetColor(pk == hp and SLOT_PICKED or SLOT_COLOR)
			end
		end
	end)
	-- lots of egg kinds: the bar shrinks to fit between the speed + cash block (left) and the
	-- night / forecast / raid rows (right), so it never runs under them
	local fit = new("UIScale", { Parent = bar })
	task.spawn(function()
		local hud = player:WaitForChild("PlayerGui"):WaitForChild("HUD4", 30)
		local canvas = hud and hud:WaitForChild("Canvas", 10)
		while bar.Parent do
			local W = gui.AbsoluteSize.X
			local mid = W / 2
			local left, right = 0, W
			if canvas and hud.Enabled and canvas.Visible then
				local st = canvas:FindFirstChild("Stats")
				if st and st:IsA("GuiObject") and st.Visible then
					left = st.AbsolutePosition.X + st.AbsoluteSize.X
				end
				for _, n in ipairs({ "NightTimer", "Forecast", "RaidTimer" }) do
					local row = canvas:FindFirstChild(n)
					if
						row
						and row:IsA("GuiObject")
						and row.Visible
						and row.AbsolutePosition.Y > gui.AbsoluteSize.Y * 0.5
					then -- (phones: the rows sit at the top, out of the way)
						right = math.min(right, row.AbsolutePosition.X)
					end
				end
			end
			local half = math.min(mid - left, right - mid) - 10
			local n = invOpen and 10 or (#shown + (batShown() and 1 or 0)) -- (open: all 10 slots, empty ones too)
			local need = (n * 84 - 8) * uiScale.Scale -- (76 px slots + 8 px gaps)
			fit.Scale = n > 0 and math.clamp(2 * half / math.max(need, 1), 0.5, 1) or 1
			task.wait(0.25)
		end
	end)

	-- =====================================================================
	-- THE INVENTORY (owner 2026-10-18: press ` for the big one, like Roblox's backpack): every pet, egg and
	-- item you carry in Pets / Eggs / Gear tabs. Click one: it goes on the hotbar and into your hands.
	-- While it's open the hotbar shows all 10 slots, the empty ones too.
	-- =====================================================================
	local GLASS = Color3.fromRGB(10, 12, 20)
	local invRoot = new("Frame", {
		Name = "Inventory",
		Size = UDim2.fromOffset(796, 330),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -106),
		BackgroundTransparency = 1,
		Visible = false,
		Parent = gui,
	})
	local invScale = new("UIScale", { Parent = invRoot })
	local panel = new("Frame", {
		Name = "Panel",
		Size = UDim2.new(1, -76, 1, 0),
		Position = UDim2.fromOffset(76, 0),
		BackgroundColor3 = GLASS,
		BackgroundTransparency = 0.45,
		Parent = invRoot,
	}, { corner(12) })
	local invTitle = label({
		Size = UDim2.fromOffset(300, 30),
		Position = UDim2.fromOffset(12, 8),
		Text = "All Items",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = panel,
	})
	local invSub = label({
		Size = UDim2.fromOffset(300, 20),
		Position = UDim2.fromOffset(12, 38),
		Text = "",
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = panel,
	})
	local search = new("TextBox", {
		Name = "Search",
		Size = UDim2.fromOffset(150, 30),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -12, 0, 10),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.82,
		PlaceholderText = "search",
		PlaceholderColor3 = Color3.fromRGB(200, 200, 210),
		Text = "",
		TextColor3 = WHITE,
		Font = TITLE,
		TextSize = 18,
		TextXAlignment = Enum.TextXAlignment.Left,
		ClearTextOnFocus = false,
		Parent = panel,
	}, { corner(8), new("UIPadding", { PaddingLeft = UDim.new(0, 8) }) })
	local grid = new("ScrollingFrame", {
		Name = "Grid",
		Size = UDim2.new(1, -20, 1, -72),
		Position = UDim2.fromOffset(10, 66),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		ScrollBarThickness = 6,
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		CanvasSize = UDim2.new(),
		Parent = panel,
	}, {
		new("UIGridLayout", {
			CellSize = UDim2.fromOffset(76, 76),
			CellPadding = UDim2.fromOffset(8, 8),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		new("UIPadding", { PaddingTop = UDim.new(0, 4), PaddingLeft = UDim.new(0, 2) }),
	})
	-- your weapon, tilted, for a cell / tab picture (a copy of the real tool)
	local function weaponModel()
		local tool = batTool()
		if not (tool and tool:FindFirstChild("Handle")) then
			return nil
		end
		local m = Instance.new("Model")
		for _, c in ipairs(tool:GetChildren()) do
			if c:IsA("BasePart") and c.Name ~= "Handle" then
				local cp = c:Clone()
				cp:ClearAllChildren()
				cp.CFrame = tool.Handle.CFrame:ToObjectSpace(c.CFrame)
				cp.Parent = m
			end
		end
		m:PivotTo(CFrame.Angles(0, 0, math.rad(45)) * CFrame.Angles(0, math.rad(90), 0) * m:GetPivot())
		local cf = m:GetBoundingBox()
		m:PivotTo(m:GetPivot() - cf.Position)
		return m
	end
	local function weaponView(parent, props)
		local m = weaponModel()
		if not m then
			return
		end
		local _, cam = viewport(m, parent, props)
		local _, ext = m:GetBoundingBox()
		cam.CFrame = CFrame.lookAt(Vector3.new(0, 0, -math.max(ext.X, ext.Y) * 1.75), Vector3.zero)
	end
	-- the tabs down the left side
	local TABS = {
		{ Key = "Pets", Art = "hud_pets" },
		{ Key = "Eggs", Art = "hud_eggs" },
		{ Key = "Gear" },
	}
	local tab = "Pets"
	local tabBtns = {}
	for i, t in ipairs(TABS) do
		local b = new("TextButton", {
			Name = t.Key,
			Size = UDim2.fromOffset(66, 66),
			Position = UDim2.fromOffset(0, (i - 1) * 74),
			BackgroundColor3 = GLASS,
			BackgroundTransparency = 0.45,
			AutoButtonColor = false,
			Text = "",
			Parent = invRoot,
		}, { corner(10) })
		local edge = new("UIStroke", {
			Color = WHITE,
			Thickness = 3,
			ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
			Parent = b,
		})
		label({
			Size = UDim2.new(1, -4, 0, 18),
			Position = UDim2.fromOffset(2, 3),
			Text = t.Key,
			Parent = b,
		})
		local pic = new("Frame", {
			Size = UDim2.new(1, -16, 1, -28),
			Position = UDim2.fromOffset(8, 23),
			BackgroundTransparency = 1,
			Parent = b,
		})
		if t.Art then
			local img = new("ImageLabel", {
				Size = UDim2.fromScale(1, 1),
				BackgroundTransparency = 1,
				ScaleType = Enum.ScaleType.Fit,
				Parent = pic,
			})
			HUDArt.apply(img, t.Art)
		else
			task.spawn(function() -- (the weapon arrives with your character)
				for _ = 1, 60 do
					if batTool() then
						weaponView(pic, {})
						return
					end
					task.wait(1)
				end
			end)
		end
		b.Activated:Connect(function()
			if tab ~= t.Key then
				tab = t.Key
				SoundFX.Play("Click")
				renderInv()
			end
		end)
		tabBtns[t.Key] = edge
	end
	-- the cells
	local cells = {}
	local function tabOf(k)
		if k == "#weapon" or potionKey(k) then
			return "Gear"
		end
		return petKeyId(k) and "Pets" or "Eggs"
	end
	local function choose(k)
		if k == "#weapon" then
			toggleBat()
			return
		end
		local at = table.find(promoted, k)
		if at then
			table.remove(promoted, at)
		end
		table.insert(promoted, 1, k)
		render(data)
		if selectedEgg ~= k then
			pick(k)
		end
	end
	local function weaponCell()
		local b = button3D({
			Size = UDim2.fromOffset(76, 76),
			Color = SLOT_COLOR,
			Text = "",
			Parent = grid,
			Radius = 12,
			OnClick = function()
				choose("#weapon")
			end,
		})
		local gloss = b.Face:FindFirstChild("Gloss")
		if gloss then
			gloss:Destroy()
		end
		glassSlot(b)
		weaponView(b.Face, { Size = UDim2.new(1, -4, 1, -18), Position = UDim2.fromOffset(2, 0) })
		local tool = batTool()
		local def = tool and Config.WeaponByKey[tool:GetAttribute("WeaponKey") or "Bat"]
		label({
			Name = "SlotName",
			Size = UDim2.new(1, -6, 0, 18),
			AnchorPoint = Vector2.new(0.5, 1),
			Position = UDim2.new(0.5, 0, 1, -1),
			Text = string.upper(def and def.Name or "Bat"),
			TextScaled = true,
			ZIndex = 3,
			Parent = b.Face,
		})
		return { Base = b.Base, Btn = b }
	end
	renderInv = function()
		if not invOpen then
			return
		end
		local list = {}
		if tab == "Gear" and batTool() then
			table.insert(list, "#weapon")
		end
		for _, k in ipairs(allKeys) do
			if tabOf(k) == tab then
				table.insert(list, k)
			end
		end
		local want = {}
		for _, k in ipairs(list) do
			want[k] = true
		end
		for k, c in pairs(cells) do
			if not want[k] then
				c.Base:Destroy()
				cells[k] = nil
			end
		end
		local q = string.lower(search.Text)
		for i, k in ipairs(list) do
			local c = cells[k]
			if not c then
				if k == "#weapon" then
					c = weaponCell()
				else
					c = buildSlot(k, grid, function()
						choose(k)
					end)
				end
				cells[k] = c
			end
			c.Base.LayoutOrder = i
			local name = k == "#weapon" and "bat weapon" or string.lower(slotName(k, true))
			c.Base.Visible = q == "" or string.find(name, q, 1, true) ~= nil
			if c.Badge then
				c.Badge.Visible = false
				c.Count.Text = "x" .. countOf(k)
				c.Count.Visible = not petKeyId(k)
			end
			local held = (k == "#weapon" and player.Character ~= nil and player.Character:FindFirstChild("Bat") ~= nil)
				or k == selectedEgg
				or (potionKey(k) ~= nil and potionKey(k) == heldPotion())
			c.Btn.SetColor(held and SLOT_PICKED or SLOT_COLOR)
		end
		for key, edge in pairs(tabBtns) do
			edge.Transparency = key == tab and 0 or 1
		end
		invTitle.Text = tab == "Pets" and "All Pets" or tab == "Eggs" and "All Eggs" or "All Gear"
		if tab == "Pets" then
			invSub.Text = "Pets: " .. #(data and data.Pets or {}) .. "/" .. ((data and data.MaxPets) or Config.MaxPets)
		else
			local n = 0
			for _, k in ipairs(list) do
				n += k == "#weapon" and 1 or countOf(k)
			end
			invSub.Text = (tab == "Eggs" and "Eggs: " or "Items: ") .. n
		end
	end
	search:GetPropertyChangedSignal("Text"):Connect(function()
		renderInv()
	end)
	-- empty slots on the hotbar while the inventory is open (all 10 keys, like Roblox's backpack)
	local empties = {}
	for j = 1, 10 do
		local e = new("Frame", {
			Name = "Empty",
			Size = UDim2.fromOffset(76, 76),
			BackgroundTransparency = 1,
			LayoutOrder = 1000 + j,
			Visible = false,
			Parent = bar,
		})
		new("Frame", {
			Size = UDim2.new(1, -6, 1, -9),
			Position = UDim2.fromOffset(3, 3),
			BackgroundColor3 = GLASS,
			BackgroundTransparency = 0.45,
			Parent = e,
		}, { corner(10) })
		local num = label({
			Size = UDim2.fromOffset(18, 18),
			Position = UDim2.fromOffset(7, 6),
			Text = "",
			TextXAlignment = Enum.TextXAlignment.Left,
			ZIndex = 5,
			Parent = e,
		})
		empties[j] = { Frame = e, Num = num }
	end
	local function setInv(open)
		invOpen = open
		if open then
			renderInv()
			invScale.Scale = 0.9
			TweenService:Create(invScale, TweenInfo.new(0.16, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		else
			search:ReleaseFocus()
		end
		SoundFX.Play("Click")
	end
	UserInputService.InputBegan:Connect(function(input, processed)
		if input.KeyCode == Enum.KeyCode.Backquote and not processed and not UserInputService:GetFocusedTextBox() then
			setInv(not invOpen)
		end
	end)
	if RunService:IsStudio() then -- (Studio tests: player:SetAttribute("SH_Inv", true / false))
		player:GetAttributeChangedSignal("SH_Inv"):Connect(function()
			setInv(player:GetAttribute("SH_Inv") == true)
		end)
	end
	-- phones / tablets have no ` key: a small bag button at the end of the hotbar opens it
	if UserInputService.TouchEnabled then
		local bag = button3D({
			Size = UDim2.fromOffset(56, 76),
			Color = SLOT_COLOR,
			Text = "🎒",
			Parent = bar,
			Radius = 12,
			OnClick = function()
				setInv(not invOpen)
			end,
		})
		bag.Base.LayoutOrder = 2000
		local gloss = bag.Face:FindFirstChild("Gloss")
		if gloss then
			gloss:Destroy()
		end
		glassSlot(bag)
	end
	RunService.Heartbeat:Connect(function()
		local show = invOpen and bar.Visible
		if invRoot.Visible ~= show then
			invRoot.Visible = show
		end
		local used = #shown + 1 -- (slot 1 is always the bat's key)
		for j, e in ipairs(empties) do
			local slotN = used + j
			local on = show and slotN <= 10
			e.Frame.Visible = on
			if on then
				e.Num.Text = slotN == 10 and "0" or tostring(slotN)
			end
		end
		-- (the panel sits right on top of the hotbar, which shrinks to fit on small screens)
		invRoot.Position = UDim2.new(0.5, 0, 1, -12 - 92 * fit.Scale)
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
		run.Size = UDim2.fromOffset(420, 90)
		run.Position = UDim2.new(0.5, 0, 0, 70)
		runSub.Position = UDim2.new(0.5, 0, 0, 158)
		vig.Visible, run.Visible, runSub.Visible = on, on, on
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
			-- the whole stage goes off (Hazards.storm): name the disaster
			local STORM = {
				Meadow = "🐝 BEE SWARM!",
				Desert = "🌪️ SAND TORNADO!", -- (owner: it's a tornado, not a sandstorm)
				Frozen = "🌨️ BLIZZARD SPIRIT!", -- (it is the spirit that brings the blizzard)
				Volcano = "☄️ LIVING METEOR!", -- (it is a meteor, not an eruption)
				Storm = "⛈️ THUNDERHEAD!", -- (a living storm cloud)
				Cosmic = "🕳️ THE DEVOURER!", -- (a living black hole)
				Jungle = "🌱 TOXIC FLYTRAP!", -- (a giant carnivorous plant)
				Abyss = "🌊 TSUNAMI!",
				Candy = "🍬 GUMBALL GOBBLER!", -- (a living gumball machine)
				Crystal = "🔮 LIVING GEODE!", -- (a living cracked-open geode)
				Wasteland = "☢️ SLUDGE MONSTER!", -- (a living heap of toxic goo)
				Shadow = "🌑 ECLIPSE!",
			}
			local who = st and STORM[st.Key] or "⚠️ DISASTER!"
			runSub.Text = who .. "  Dodge it and run your eggs 🏠 HOME!"
			SoundFX.Play("Countdown")
		elseif kind == "Caught" then
			player:SetAttribute("CaughtAt", os.clock()) -- the "Entering" card stays quiet while CAUGHT! shows
			setChase(false)
			showBig(
				"CAUGHT!",
				Color3.fromRGB(255, 70, 60),
				"The egg flew back to its nest! Get faster and try again 👟",
				2.6
			)
			-- (no "oof" here: it plays once, on the slap's hit - ClientFX Ragdoll / Fling. Owner: "i heard 2 oofs")
		elseif kind == "Secured" then
			local list = a or {}
			local first = list[1]
			if b or #list == 0 then -- (#list == 0: only gear boxes - the box opening shows instead)
				return -- (banked at a CHECKPOINT out in the stages: the small banked toast shows it - RUN SACK below)
			end
			if first and holdSecuredEgg then
				holdSecuredEgg(first.SizeKey == "Small" and first.EggKey or (first.EggKey .. "|" .. first.SizeKey))
			end
			local names = {}
			for _, e in ipairs(list) do
				local egg = Config.Eggs[e.EggKey]
				table.insert(
					names,
					(e.SizeKey ~= "Small" and e.SizeKey ~= e.EggKey and (string.upper(e.SizeKey) .. " ") or "") -- (not "SECRET Secret Egg")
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
-- THE RUN SACK (DESIGN_runs_and_bosses.md, Figma "Runs v2"): a slim glass strip right on top of the hotbar with the
-- eggs you carry (up to SackSize) + a flame bar; a tiny "🚩 140" chip (studs to the checkpoint) at the top; and when
-- you bank at a checkpoint a small toast: ✔ eggs +N  [🏠 Go Home] [➡️ keep going] (fades by itself)
-- =====================================================================
(function()
	local CarryEv = Remotes:WaitForChild("CarryEvent", 20)
	local HomeEv = Remotes:WaitForChild("GoHome", 20)
	if not CarryEv then
		return
	end
	local EggVis = require(ReplicatedStorage:WaitForChild("EggVisual"))
	local GLASS = Color3.fromRGB(10, 12, 20)
	local function glass(props)
		local f = new("Frame", {
			BackgroundColor3 = GLASS,
			BackgroundTransparency = 0.45,
			Visible = false,
			Parent = gui,
		}, { corner(10) })
		for k, v in pairs(props) do
			(f :: any)[k] = v
		end
		return f
	end
	local function eggIcon(parent, eggKey, sizeKey)
		local ok, m = pcall(EggVis.Build, eggKey, sizeKey or "Small")
		if not ok or not m then
			return
		end
		local cf = m:GetBoundingBox()
		m:PivotTo(m:GetPivot() - cf.Position)
		local _, cam = viewport(m, parent, { Size = UDim2.fromScale(1, 1) })
		local _, ext = m:GetBoundingBox()
		local r = math.max(ext.X, ext.Y, ext.Z)
		cam.CFrame = CFrame.lookAt(Vector3.new(-r * 0.6, r * 0.3, -r * 1.7), Vector3.zero)
	end
	-- the strip
	local strip = glass({ Name = "RunSack", Size = UDim2.fromOffset(230, 48), AnchorPoint = Vector2.new(0.5, 1) })
	local stripScale = new("UIScale", { Parent = strip })
	local slots = {}
	local function buildSlots(n)
		for _, sl in ipairs(slots) do
			sl:Destroy()
		end
		slots = {}
		for i = 1, n do
			slots[i] = new("Frame", {
				Size = UDim2.fromOffset(40, 40),
				Position = UDim2.fromOffset(4 + (i - 1) * 46, 4),
				BackgroundColor3 = WHITE,
				BackgroundTransparency = 0.96,
				Parent = strip,
			}, { corner(8) })
		end
		strip.Size = UDim2.fromOffset(4 + n * 46 + 92, 48)
	end
	buildSlots(player:GetAttribute("SackSize") or Config.SackSize or 2)
	local flame = label({
		Size = UDim2.fromOffset(22, 22),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -66, 0.5, 0),
		Text = "🔥",
		NoStroke = true,
		Parent = strip,
	})
	local heatBack = new("Frame", {
		Size = UDim2.fromOffset(58, 8),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -6, 0.5, 0),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.85,
		Parent = strip,
	}, { corner(4) })
	local heatFill = new("Frame", {
		Size = UDim2.fromScale(0, 1),
		BackgroundColor3 = WHITE,
		Parent = heatBack,
	}, { corner(4), grad(Color3.fromRGB(255, 210, 90), Color3.fromRGB(255, 74, 42), 0) })
	-- the eggs in the sack (the server tells us each take / loss)
	local carried = {}
	local function redraw()
		for i, sl in ipairs(slots) do
			sl:ClearAllChildren()
			corner(8).Parent = sl
			local e = carried[i]
			sl.BackgroundTransparency = e and 0.9 or 0.96
			if e then
				eggIcon(sl, e[1], e[2])
			end
		end
		local n, cap = #carried, math.max(1, #slots)
		TweenService:Create(heatFill, TweenInfo.new(0.25), { Size = UDim2.fromScale(math.clamp(n / cap, 0, 1), 1) })
			:Play()
		flame.TextTransparency = n > 0 and 0 or 0.6
		strip.Visible = n > 0
	end
	player:GetAttributeChangedSignal("SackSize"):Connect(function()
		buildSlots(player:GetAttribute("SackSize") or Config.SackSize or 2)
		redraw()
	end)
	-- the checkpoint chip
	local chip = glass({
		Name = "CheckpointChip",
		Size = UDim2.fromOffset(92, 30),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 66), -- (under the stage bar)
	})
	chip:FindFirstChildOfClass("UICorner").CornerRadius = UDim.new(1, 0)
	local chipText = label({
		Size = UDim2.new(1, -12, 1, -6),
		Position = UDim2.fromOffset(6, 3),
		Text = "🏠",
		TextColor3 = Color3.fromRGB(124, 240, 90),
		Parent = chip,
	})
	-- the banked toast
	local toastF = glass({ Name = "BankedToast", Size = UDim2.fromOffset(268, 56), AnchorPoint = Vector2.new(0.5, 1) })
	local toastScale = new("UIScale", { Parent = toastF })
	local toastBody = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = toastF })
	local function iconButton(x, icon, color, onClick)
		local b = new("TextButton", {
			Size = UDim2.fromOffset(48, 40),
			Position = UDim2.fromOffset(x, 8),
			BackgroundColor3 = color,
			BackgroundTransparency = 0.15,
			AutoButtonColor = true,
			Text = "",
			ZIndex = 3,
			Parent = toastF,
		}, { corner(10) })
		label({
			Size = UDim2.fromScale(0.7, 0.7),
			Position = UDim2.fromScale(0.15, 0.15),
			Text = icon,
			NoStroke = true,
			ZIndex = 4,
			Parent = b,
		})
		b.Activated:Connect(onClick)
		return b
	end
	local toastToken = 0
	local popping = false
	local function hideToast()
		toastToken += 1
		toastF.Visible = false
	end
	iconButton(154, "🏠", Color3.fromRGB(42, 134, 224), function()
		SoundFX.Play("Click")
		if HomeEv then
			HomeEv:FireServer()
		end
		hideToast()
	end)
	iconButton(210, "➡️", Color3.fromRGB(240, 122, 22), function()
		SoundFX.Play("Click")
		hideToast()
	end)
	local function showBanked(list)
		toastBody:ClearAllChildren()
		label({
			Size = UDim2.fromOffset(24, 30),
			Position = UDim2.fromOffset(10, 13),
			Text = "✔",
			TextColor3 = Color3.fromRGB(124, 240, 90),
			Parent = toastBody,
		})
		for i = 1, math.min(#list, 3) do
			local holder = new("Frame", {
				Size = UDim2.fromOffset(34, 40),
				Position = UDim2.fromOffset(34 + (i - 1) * 26, 8),
				BackgroundTransparency = 1,
				Parent = toastBody,
			})
			eggIcon(holder, list[i].EggKey, list[i].SizeKey)
		end
		label({
			Size = UDim2.fromOffset(40, 28),
			Position = UDim2.fromOffset(110, 14),
			Text = "+" .. #list,
			Parent = toastBody,
		})
		toastToken += 1
		local my = toastToken
		toastF.Visible = true
		popping = true
		toastScale.Scale = 0.7
		local tw = TweenService:Create(toastScale, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 })
		tw.Completed:Connect(function()
			popping = false
		end)
		tw:Play()
		SoundFX.Play("Reward")
		task.delay(5, function()
			if my == toastToken then
				toastF.Visible = false
			end
		end)
	end
	CarryEv.OnClientEvent:Connect(function(kind, a, b)
		if kind == "Start" then
			table.insert(carried, { a, b })
			hideToast()
		elseif kind == "LostOne" then
			table.remove(carried)
		elseif kind == "Secured" then
			if b and type(a) == "table" and #a > 0 then -- (only gear boxes: their opening shows instead)
				showBanked(a)
			end
			table.clear(carried)
		elseif kind == "Caught" or kind == "Dropped" then
			table.clear(carried)
		end
		redraw()
	end)
	redraw()
	-- keep the strip / toast sitting on the hotbar, and the chip's distance live
	RunService.RenderStepped:Connect(function()
		local bar = gui:FindFirstChild("Hotbar")
		local sc = math.max(uiScale.Scale, 0.01)
		if bar and bar:IsA("GuiObject") then
			local fit = bar:FindFirstChildOfClass("UIScale")
			local k = fit and fit.Scale or 1
			-- (centred over the slots you can see: the bar frame is wider than its centred slots - and with just
			-- the bat the strip used to hang off to one side)
			local left, right = math.huge, -math.huge
			for _, ch in ipairs(bar:GetChildren()) do
				if ch:IsA("GuiObject") and ch.Visible then
					left = math.min(left, ch.AbsolutePosition.X)
					right = math.max(right, ch.AbsolutePosition.X + ch.AbsoluteSize.X)
				end
			end
			if left == math.huge then
				left, right = bar.AbsolutePosition.X, bar.AbsolutePosition.X + bar.AbsoluteSize.X
			end
			local x = ((left + right) / 2 - gui.AbsolutePosition.X) / sc
			local y = (bar.AbsolutePosition.Y - gui.AbsolutePosition.Y) / sc - 6
			strip.Position = UDim2.fromOffset(x, y)
			toastF.Position = UDim2.fromOffset(x, y)
			stripScale.Scale = k
			if not popping then
				toastScale.Scale = k
			end
			if toastF.Visible then
				strip.Visible = false -- (one thing on the hotbar at a time)
			elseif #carried > 0 then
				strip.Visible = true
			end
		end
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local st = root and #carried > 0 and root.Position.Z < Config.SafeZoneZ and Config.StageAt(root.Position.Z)
		chip.Visible = st ~= nil and st ~= false
		if st and root then
			local dist = "🏠 " .. math.max(0, math.floor(Config.SafeZoneZ - root.Position.Z)) -- (no checkpoints: the way home)
			-- the GRAB WINDOW: seconds until the guardian comes for you (grab more eggs or run!)
			local wake = player:GetAttribute("WakeAt")
			local left = wake and math.ceil(wake - workspace:GetServerTimeNow())
			if left and left > 0 then
				chipText.Text = "⏳ " .. left .. "   " .. dist
				chipText.TextColor3 = left <= 3 and Color3.fromRGB(255, 90, 70) or Color3.fromRGB(255, 220, 90)
				chip.Size = UDim2.fromOffset(150, 30)
			else
				chipText.Text = dist
				chipText.TextColor3 = Color3.fromRGB(124, 240, 90)
				chip.Size = UDim2.fromOffset(92, 30)
			end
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
		Name = "ResetBanner",
		Size = UDim2.fromOffset(760, 90),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 130),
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
	-- (no "Night!" toast: the Day & Night announcement already says it)
end)();

-- =====================================================================
-- A PET IN YOUR HAND (owner: "when u click on ur pet on hotbar it shows up in ur hand and the size shows too
-- like how it would be in the pen"): the picked pet sits on your right hand at its REAL size - the same height its
-- KG + rarity give it in the pen (Config.PetHeight) - so you see how big it is before you place it
-- =====================================================================
(function()
	local held, heldKey
	local heldMid, heldExt = Vector3.zero, Vector3.one -- (the held pet's box: middle from its pivot, and size)
	local function drop()
		if held then
			held:Destroy()
			held, heldKey = nil, nil
		end
	end
	local function holdPet(k)
		local id = petKeyId(k)
		if not id or not data or k == heldKey then
			if not id then
				drop()
			end
			return
		end
		drop()
		local pet
		for _, p in ipairs(data.Pets or {}) do
			if p.Id == id then
				pet = p
			end
		end
		local def = pet and Config.GetPetDef(pet.Name)
		local char = player.Character
		if not def or not char then
			return
		end
		local kg = tonumber(pet.KG) or 1
		local m = PetModels.Build(def, Config.PetDisplayScale(kg, def.Rarity))
		local _, ext = m:GetBoundingBox()
		if ext.Y > 0.1 then -- (models aren't all built the same height: scale to its real one)
			pcall(function()
				m:ScaleTo(m:GetScale() * Config.PetHeight(kg, def.Rarity) / ext.Y)
			end)
		end
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("BasePart") then
				d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch, d.Massless = true, false, false, false, true
			end
		end
		-- its tag rides along (owner: "it should keep the attributes like name kg and rarity"): rarity (+ mutation)
		-- in its colour, the name, the KG - like the pen's tag
		local adornee = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
		if adornee then
			local cf, bext = m:GetBoundingBox()
			local mi = pet.Mut and Config.Mutations[pet.Mut]
			local bb = Instance.new("BillboardGui")
			bb.Name = "HeldTag"
			bb.Size = UDim2.fromOffset(160, 60)
			bb.StudsOffsetWorldSpace = Vector3.new(0, (cf.Position.Y + bext.Y / 2) - adornee.Position.Y + 1.4, 0)
			bb.LightInfluence = 0
			bb.MaxDistance = 75
			bb.Adornee = adornee
			local function line(text, y, h, color)
				local l = Instance.new("TextLabel")
				l.BackgroundTransparency = 1
				l.Size = UDim2.new(1, 0, 0, h)
				l.Position = UDim2.fromOffset(0, y)
				l.Text = text
				l.TextScaled = true
				l.Font = Enum.Font.FredokaOne
				l.TextColor3 = color
				local st = Instance.new("UIStroke")
				st.Thickness = 2
				st.Parent = l
				l.Parent = bb
			end
			line(
				mi and (mi.Icon .. " " .. string.upper(mi.Name) .. " " .. def.Rarity) or def.Rarity,
				0,
				18,
				mi and mi.Color or Config.RarityColors[def.Rarity] or WHITE
			)
			line(def.Name, 18, 21, WHITE)
			line(F(kg) .. " KG", 39, 19, Color3.fromRGB(255, 226, 120))
			bb.Parent = m
		end
		-- measured once here (not every frame), in the pet's own facing: GetBoundingBox follows the PrimaryPart's
		-- turn, so a sideways one was measured long-ways and held too far out
		m:PivotTo(CFrame.new())
		local mn, mx = Vector3.one * math.huge, -Vector3.one * math.huge
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("BasePart") and d.Transparency < 1 then
				local h = d.Size / 2
				for _, c in ipairs({
					Vector3.new(1, 1, 1),
					Vector3.new(1, 1, -1),
					Vector3.new(1, -1, 1),
					Vector3.new(1, -1, -1),
				}) do
					for _, sgn in ipairs({ 1, -1 }) do
						local w = d.CFrame * (h * c * sgn)
						mn, mx = mn:Min(w), mx:Max(w)
					end
				end
			end
		end
		if mx.X > mn.X then
			heldMid, heldExt = (mn + mx) / 2, mx - mn
		end
		m.Name = "HeldPet"
		m.Parent = char -- (inside your character: clicks on the pen floor go straight through it)
		held, heldKey = m, k
	end
	hotbarChanged.Event:Connect(function(k)
		if petKeyId(k) then
			holdPet(k)
		else
			drop()
		end
	end)
	player.CharacterAdded:Connect(function(char) -- (respawned with a pet still picked: back in your hand)
		char:WaitForChild("HumanoidRootPart", 10)
		if petKeyId(selectedEgg) then
			heldKey = nil
			holdPet(selectedEgg)
		end
	end)
	RunService.RenderStepped:Connect(function()
		if not held then
			return
		end
		local char = player.Character
		local hand = char and (char:FindFirstChild("RightHand") or char:FindFirstChild("Right Arm"))
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if not hand or not root or held.Parent ~= char or petKeyId(selectedEgg) == nil then
			drop()
			return
		end
		-- held in your arms (owner: "looks like its floating"): its body rests down on both hands, its back
		-- against your chest, facing the way you face (a giant one towers over you, like it will in the pen)
		local left = char:FindFirstChild("LeftHand") or char:FindFirstChild("Left Arm")
		local hands = left and (hand.Position + left.Position) / 2 or hand.Position
		local look = root.CFrame.LookVector
		local mid = Vector3.new(root.Position.X, hands.Y + heldExt.Y * 0.25, root.Position.Z)
			+ look * (0.25 + heldExt.Z / 2) -- (its back right against your chest)
		held:PivotTo(CFrame.new(mid) * root.CFrame.Rotation * CFrame.new(-heldMid))
	end)
end)();
-- =====================================================================
-- PLACE an egg: pick it in the hotbar, then click / tap anywhere on your pen floor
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
		local c, s =
			pen and pen:GetAttribute("Center"), pen and (pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size"))
		local sz = pen and (pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ")) or s
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not (c and s and root) then
			return false
		end
		local rel = root.Position - c
		return math.abs(rel.X) < s / 2 + 6 and math.abs(rel.Z) < sz / 2 + 6
	end
	-- THE SPOT GRID (owner: "need a better egg placement system" -> ghost preview + click): the SAME grid the server
	-- drops eggs on (GameServer PenEggs spots/freeSpot - 6 studs apart, the gate row kept clear, 5 studs from other
	-- eggs), so the preview shows EXACTLY where the egg will land
	local function freeSpots(pen)
		local c = pen:GetAttribute("Center")
		local W = pen:GetAttribute("Size")
		local D = pen:GetAttribute("SizeZ") or W
		local list = {}
		if not (c and W) then
			return list
		end
		local half, halfZ = W / 2 - 4, D / 2 - 4
		for x = -half, half, 6 do
			for z = -halfZ, halfZ - 6, 6 do
				local s = Vector3.new(x, 0, -z)
				local ok = true
				for _, e in ipairs(data and data.PenEggs or {}) do
					if e.X and (Vector3.new(e.X, 0, e.Z) - s).Magnitude < 5 then
						ok = false
						break
					end
				end
				if ok then
					table.insert(list, Vector3.new(c.X + s.X, 0, c.Z + s.Z))
				end
			end
		end
		return list
	end
	local function penFull()
		return data ~= nil and #(data.PenEggs or {}) >= Config.PenFloorSlots(data.PenLevel or 1)
	end
	-- the free spot nearest a floor point (nil = no room)
	local function snapSpot(pen, pos)
		if penFull() then
			return nil
		end
		local best, bd = nil, math.huge
		for _, s in ipairs(freeSpots(pen)) do
			local d = (Vector3.new(pos.X, 0, pos.Z) - s).Magnitude
			if d < bd then
				best, bd = s, d
			end
		end
		return best and Vector3.new(best.X, pos.Y, best.Z)
	end
	local pending = nil -- (phones: the first tap shows the ghost there, a second tap on it places it)
	local function place(worldPos)
		if not selectedEgg then
			return
		end
		local petId = petKeyId(selectedEgg)
		if petId then -- (a pet from the hotbar: into your pen)
			local ok, msg = EquipFn:InvokeServer(petId, true)
			if ok then
				SoundFX.Play("Reward")
				selectedEgg = nil
				hotbarChanged:Fire(nil)
			elseif msg then
				toast(msg, "warn")
			end
			return
		end
		local ok, msg = PlaceFn:InvokeServer(selectedEgg, worldPos)
		if ok then
			SoundFX.Play("EggTap")
		elseif msg then
			toast(msg, "warn")
		end
	end
	local hint = label({
		Size = UDim2.fromOffset(460, 26),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -178),
		Text = "",
		Font = BODY,
		Visible = false,
		Parent = gui,
	})
	local TAP_WORD = UserInputService.TouchEnabled and "Tap" or "Click"
	RunService.Heartbeat:Connect(function()
		local tut = player:GetAttribute("Tutorial")
		local inTutorial = type(tut) == "number" and tut < 99 -- (the tutorial line already says it)
		-- (hidden while a window is open: it would sit on top of the window)
		local show = selectedEgg ~= nil
			and player:GetAttribute("Chased") ~= true
			and not inTutorial
			and (openWindow == nil or openWindow == "How It Works")
		local here = show and inMyPen()
		hint.Visible = show
		local atk = player.PlayerGui:FindFirstChild("RaidAttack", true)
		local up = atk and atk:IsA("GuiObject") and atk.Visible
		hint.Position = UDim2.new(0.5, 0, 1, up and -276 or -178) -- (above the round ATTACK button)
		local what = petKeyId(selectedEgg) and "pet" or "egg"
		hint.Text = here
				and (usingPad() and ("🎮 Press " .. padKey("RT") .. " to place the " .. what .. " where you stand") or ("👆 " .. TAP_WORD .. " your pen floor to place the " .. what))
			or ("🏠 Go to your pen to place this " .. what)
	end)
	-- click (computer) or tap (phone) anywhere on YOUR pen floor: the egg goes right there.
	-- (mouse positions are viewport points, touch positions are screen points below the top bar)
	local ray = RaycastParams.new()
	ray.FilterType = Enum.RaycastFilterType.Exclude
	local function tryPlaceAt(screen: Vector2, isTouch: boolean)
		-- (a click on an open window's plain background isn't "processed": don't place through it)
		if
			not selectedEgg
			or player:GetAttribute("Chased") == true
			or (openWindow ~= nil and openWindow ~= "How It Works") -- (the small tip card doesn't block)
		then
			return
		end
		local pen = myPen()
		local c, s =
			pen and pen:GetAttribute("Center"), pen and (pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size"))
		if not (c and s) or not inMyPen() then
			return
		end
		local cam = workspace.CurrentCamera
		local r = if isTouch
			then cam:ScreenPointToRay(screen.X, screen.Y)
			else cam:ViewportPointToRay(screen.X, screen.Y)
		ray.FilterDescendantsInstances = { player.Character :: Instance, workspace:FindFirstChild("PenPets") } -- (through pets)
		local hit = workspace:Raycast(r.Origin, r.Direction * 500, ray)
		if not hit then
			return
		end
		local pos = hit.Position
		local rel = pos - c
		local sz = (pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ")) or s
		if math.abs(rel.X) < s / 2 and math.abs(rel.Z) < sz / 2 and pos.Y < 3 then
			if petKeyId(selectedEgg) then
				place(pos)
				return
			end
			local spot = snapSpot(pen, pos)
			if not spot then
				toast("Your pen floor is full! Hatch some eggs first", "warn")
				return
			end
			if isTouch then
				-- phones: tap once = the ghost shows where it goes, tap it again = placed
				if pending and (pending - spot).Magnitude < 1 then
					pending = nil
					place(spot)
				else
					pending = spot
					SoundFX.Play("Click")
				end
				return
			end
			place(spot)
		end
	end
	UserInputService.InputBegan:Connect(function(input, gp)
		if not gp and input.UserInputType == Enum.UserInputType.MouseButton1 then
			tryPlaceAt(UserInputService:GetMouseLocation(), false)
		end
	end)
	UserInputService.TouchTap:Connect(function(points, gp)
		if not gp and points[1] then
			tryPlaceAt(points[1], true)
		end
	end)
	-- CONTROLLER: RT while holding an egg in your pen = place it right where you're standing
	UserInputService.InputBegan:Connect(function(input)
		if input.KeyCode ~= Enum.KeyCode.ButtonR2 or not selectedEgg then
			return
		end
		if player:GetAttribute("Chased") == true or (openWindow ~= nil and openWindow ~= "How It Works") then
			return
		end
		local pen = myPen()
		local c, s =
			pen and pen:GetAttribute("Center"), pen and (pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size"))
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not (c and s and root) or not inMyPen() then
			return
		end
		ray.FilterDescendantsInstances = { player.Character :: Instance, workspace:FindFirstChild("PenPets") } -- (through pets)
		local at = root.Position + root.CFrame.LookVector * 3 -- (just in front of you)
		local hit = workspace:Raycast(at + Vector3.new(0, 4, 0), Vector3.new(0, -20, 0), ray)
		if not hit then
			return
		end
		local pos = hit.Position
		local rel = pos - c
		local sz = (pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ")) or s
		if math.abs(rel.X) < s / 2 and math.abs(rel.Z) < sz / 2 and pos.Y < 3 then
			place(pos)
		end
	end)
	-- PREVIEW (owner: "when placing down an egg make a preview on the ground to where to place it down"): a
	-- see-through copy of the egg + a glowing ring on your pen floor where a click would put it (a controller:
	-- right in front of you, where RT puts it). Phones tap straight away - no pointer to follow.
	local ghost, ghostKey, ghostLift = nil, nil, 0
	local ring = Instance.new("Part")
	ring.Name = "PlacePreviewRing"
	ring.Shape = Enum.PartType.Cylinder
	ring.Material = Enum.Material.Neon
	ring.Color = Color3.fromRGB(90, 255, 140)
	ring.Transparency = 0.45
	ring.Anchored, ring.CanCollide, ring.CanQuery, ring.CanTouch, ring.CastShadow = true, false, false, false, false
	local function clearGhost()
		if ghost then
			ghost:Destroy()
		end
		ghost, ghostKey = nil, nil
		ring.Parent = nil
	end
	local function buildGhost(k)
		clearGhost()
		local egg, size = splitEggKey(k)
		local ok, m = pcall(EggVisual.Build, egg, size, 0.8) -- (the size it lands at on the pen floor: PenEggs base 0.8)
		if not ok or not m then
			return
		end
		for _, d in ipairs(m:GetDescendants()) do
			if d:IsA("BasePart") then
				d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch, d.CastShadow = true, false, false, false, false
				d.Transparency = 1 - (1 - d.Transparency) * 0.45
			elseif d:IsA("Decal") or d:IsA("Texture") then
				d.Transparency = 1 - (1 - d.Transparency) * 0.45
			elseif d:IsA("ParticleEmitter") or d:IsA("Light") or d:IsA("BillboardGui") then
				d:Destroy()
			end
		end
		m:PivotTo(CFrame.new())
		local cf, ext = m:GetBoundingBox()
		ghostLift = ext.Y / 2 - cf.Position.Y -- (pivot height so its bottom sits on the floor)
		local w = math.max(ext.X, ext.Z) + 1.5
		ring.Size = Vector3.new(0.12, w, w)
		m.Name = "PlacePreview"
		m.Parent = workspace.CurrentCamera
		ghost, ghostKey = m, k
	end
	-- every FREE spot glows as a faint dot on your pen floor while you hold an egg (you see where eggs can go)
	local dots, dotsFor, dotsAt = {}, nil, 0
	local function showDots(pen)
		local n = 0
		if pen and not penFull() then
			if dotsFor == pen and os.clock() - dotsAt < 0.25 then
				return
			end
			dotsFor, dotsAt = pen, os.clock()
			local y = (pen:GetAttribute("Center") or Vector3.zero).Y
			ray.FilterDescendantsInstances = { player.Character :: Instance, workspace.CurrentCamera }
			for _, sp in ipairs(freeSpots(pen)) do
				n += 1
				local d = dots[n]
				if not d then
					d = Instance.new("Part")
					d.Name = "PlaceSpotDot"
					d.Shape = Enum.PartType.Cylinder
					d.Material = Enum.Material.Neon
					d.Color = Color3.fromRGB(255, 255, 255)
					d.Transparency = 0.6
					d.Size = Vector3.new(0.08, 1.6, 1.6)
					d.Anchored, d.CanCollide, d.CanQuery, d.CanTouch, d.CastShadow = true, false, false, false, false
					dots[n] = d
				end
				local h = workspace:Raycast(sp + Vector3.new(0, y + 6, 0), Vector3.new(0, -14, 0), ray)
				d.CFrame = CFrame.new(Vector3.new(sp.X, (h and h.Position.Y or y) + 0.06, sp.Z))
					* CFrame.Angles(0, 0, math.pi / 2)
				d.Parent = workspace.CurrentCamera
			end
		else
			dotsFor = nil
		end
		for i = n + 1, #dots do
			dots[i].Parent = nil
		end
	end
	RunService.RenderStepped:Connect(function()
		local k = selectedEgg
		-- eggs only (pets go in with one click anywhere; potions aren't placed)
		local isEgg = k ~= nil and not petKeyId(k) and not string.match(k, "^#")
		local pen = isEgg and myPen()
		if not isEgg then
			pending = nil
		end
		local c, s =
			pen and pen:GetAttribute("Center"), pen and (pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size"))
		local phone = UserInputService.TouchEnabled and not UserInputService.MouseEnabled and not usingPad()
		if
			not (c and s)
			or player:GetAttribute("Chased") == true
			or (openWindow ~= nil and openWindow ~= "How It Works")
			or not inMyPen()
		then
			if ghost then
				clearGhost()
			end
			showDots(nil)
			pending = nil
			return
		end
		showDots(pen)
		-- (owner: "placing big eggs in pen is not smooth because if pets are blocking it it wont place": the aim ray
		-- stopped on a big pet's body instead of reaching the floor - it passes through pets now)
		local skip = { player.Character :: Instance, workspace.CurrentCamera }
		local penPets = workspace:FindFirstChild("PenPets")
		if penPets then
			table.insert(skip, penPets)
		end
		ray.FilterDescendantsInstances = skip
		local hit
		if phone then
			hit = pending and { Position = pending } or nil
		elseif usingPad() then
			local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			if root then
				local at = root.Position + root.CFrame.LookVector * 3
				hit = workspace:Raycast(at + Vector3.new(0, 4, 0), Vector3.new(0, -20, 0), ray)
			end
		else
			local mp = UserInputService:GetMouseLocation()
			local r = workspace.CurrentCamera:ViewportPointToRay(mp.X, mp.Y)
			hit = workspace:Raycast(r.Origin, r.Direction * 500, ray)
		end
		local sz = (pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ")) or s
		local rel = hit and hit.Position - c
		if not (hit and math.abs(rel.X) < s / 2 and math.abs(rel.Z) < sz / 2 and hit.Position.Y < 3) then
			if ghost then
				ghost.Parent = nil
			end
			ring.Parent = nil
			return
		end
		if ghostKey ~= k then
			buildGhost(k)
		end
		if not ghost then
			return
		end
		-- snapped onto the grid spot it will really land on; no room = a red ring and no ghost
		local spot = snapSpot(pen, hit.Position)
		local pos = spot or hit.Position
		ring.Color = spot and Color3.fromRGB(90, 255, 140) or Color3.fromRGB(255, 70, 70)
		if spot then
			ghost:PivotTo(CFrame.new(pos + Vector3.new(0, ghostLift, 0)) * CFrame.Angles(0, os.clock() * 0.8, 0))
			ghost.Parent = workspace.CurrentCamera
		else
			ghost.Parent = nil
		end
		ring.CFrame = CFrame.new(pos + Vector3.new(0, 0.07, 0)) * CFrame.Angles(0, 0, math.pi / 2)
		ring.Transparency = 0.35 + 0.15 * math.sin(os.clock() * 5)
		ring.Parent = workspace.CurrentCamera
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
	-- the panels' buttons, exactly the Claude Design mockup's (owner: "button does not look like that"): a bright
	-- top-to-bottom gradient, a thick dark 3D edge under it, ink border, rounded 8, chunky rounded font with a thick
	-- outline. Hover grows, press dips. Same handles as button3D (Base, Face, Label, SetText)
	local MOCK_BTN = {
		green = { Color3.fromRGB(138, 242, 58), Color3.fromRGB(63, 184, 26), Color3.fromRGB(31, 90, 12) },
		red = { Color3.fromRGB(255, 90, 74), Color3.fromRGB(212, 32, 32), Color3.fromRGB(90, 10, 16) },
		orange = { Color3.fromRGB(255, 178, 74), Color3.fromRGB(240, 122, 30), Color3.fromRGB(106, 50, 8) },
	}
	local function kitButton(props)
		local pal = MOCK_BTN[props.Color == RED and "red" or props.Color == ORANGE and "orange" or "green"]
		local holder = new("Frame", {
			Name = props.Name or "Button",
			Size = props.Size,
			Position = props.Position or UDim2.new(),
			AnchorPoint = props.AnchorPoint or Vector2.zero,
			BackgroundTransparency = 1,
			LayoutOrder = props.LayoutOrder or 0,
			Parent = props.Parent,
		})
		local edge = math.clamp(math.floor((props.Size.Y.Offset > 0 and props.Size.Y.Offset or 40) / 10), 3, 5)
		new("Frame", { -- the dark 3D edge under the button
			Name = "Shadow",
			Size = UDim2.fromScale(1, 1),
			Position = UDim2.fromOffset(0, edge),
			BackgroundColor3 = pal[3],
			Parent = holder,
		}, { new("UICorner", { CornerRadius = UDim.new(0, 8) }), UIKit.border(UIKit.INK, 3) })
		local face = new("TextButton", {
			Name = "Face",
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = WHITE,
			AutoButtonColor = false,
			Text = "",
			Parent = holder,
		}, {
			new("UICorner", { CornerRadius = UDim.new(0, 8) }),
			UIKit.border(UIKit.INK, 3),
			new("UIGradient", { Color = ColorSequence.new(pal[1], pal[2]), Rotation = 90 }),
		})
		local lbl = new("TextLabel", {
			Name = "Label",
			Size = UDim2.new(1, -12, 0.74, 0),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = 1,
			Font = BODY, -- (FredokaOne: the mockup's round chunky letters)
			Text = props.Text or "",
			TextColor3 = WHITE,
			TextScaled = true,
			Parent = face,
		}, { new("UIStroke", { Color = UIKit.INK, Thickness = 2, LineJoinMode = Enum.LineJoinMode.Round }) })
		UIKit.press(face, holder, props.OnClick)
		UIKit.touchHit(holder, face, props.OnClick)
		return {
			Holder = holder,
			Base = holder,
			Face = face,
			Label = lbl,
			SetText = function(t)
				lbl.Text = t
			end,
		}
	end
	local PANEL_W = 380
	local openPanel = nil
	local panels = {}
	-- the panels end just ABOVE the HUD's bottom-right rows (raid / forecast / night timer), never on top
	-- of them, and get shorter on small screens instead of running off the top
	local PANEL_H = 430 -- (owner: "make it shorter so it doesn't intefer with the leaderboard" - 540 reached it)
	local panelBottom = UDim.new(0.58, PANEL_H / 2) -- (until measured)
	local PANEL_MIN_H = 400 -- (below this the panel is scaled down whole)
	local function fitPanels()
		local sc = math.max(uiScale.Scale, 0.01)
		local H = gui.AbsoluteSize.Y
		local bottom = H - 86 * sc
		local top = 70 * sc -- (room for the top bar)
		local hud = player:FindFirstChild("PlayerGui") and player.PlayerGui:FindFirstChild("HUD4")
		local canvas = hud and hud:FindFirstChild("Canvas")
		if canvas and hud.Enabled and canvas.Visible then
			for _, n in ipairs({ "NightTimer", "Forecast", "RaidTimer" }) do
				local row = canvas:FindFirstChild(n)
				if row and row:IsA("GuiObject") and row.Visible then
					local y = row.AbsolutePosition.Y - gui.AbsolutePosition.Y
					if y > H * 0.5 then
						bottom = math.min(bottom, y - 8 * sc) -- (PC: the rows are at the bottom right)
					else
						top = math.max(top, y + row.AbsoluteSize.Y + 8 * sc) -- (phones: at the top right)
					end
				end
			end
		end
		-- a short screen (a phone) keeps the whole panel and SHRINKS it to fit, instead of squashing its height
		-- (owner: the squashed Pets panel hid its list under Equip Best)
		local avail = (bottom - top) / sc
		panelBottom = UDim.new(0, bottom / sc)
		if avail >= PANEL_MIN_H then
			return math.min(avail, PANEL_H), 1
		end
		return PANEL_MIN_H, math.max(0.5, avail / PANEL_MIN_H)
	end
	local function placePanel(p)
		local h, k = fitPanels()
		p.Frame.Size = UDim2.new(0, PANEL_W, 0, h)
		p.Scale.Scale = k
		return UDim2.new(UDim.new(1, -PANEL_W * k - 96), panelBottom)
	end
	-- (owner: "pet gui and egg gui cleanup make it look 1000000x better" - Figma "Panel - My Pets / Growing Eggs"):
	-- a dark glossy body, a coloured title bar with its art in a round badge, a row under it for the count and the
	-- main button, then the list
	-- (owner: "this ui needs to better look at how the other ui's look same with the eggs"): the window look - grey
	-- studded body, a studded coloured title bar with glass streaks, a red X, the list on a dark inset panel - and its
	-- button's own 3D model in the corner (the egg / the pet, like the HUD buttons)
	local show
	local function makePanel(name, headerText, headerColor, model)
		local f = new("Frame", {
			Name = name,
			Size = UDim2.new(0, PANEL_W, 0, PANEL_H),
			AnchorPoint = Vector2.new(0, 1),
			Position = UDim2.new(UDim.new(1, 20), panelBottom),
			BackgroundColor3 = Color3.fromRGB(54, 66, 30), -- (the Index's see-through olive - Claude Design mockup)
			BackgroundTransparency = 0.22,
			Visible = false,
			Parent = gui,
		}, { UIKit.corner(UIKit.RADIUS + 2), UIKit.border(UIKit.INK, 4) })
		UIKit.studs(f, 0.9, 22)
		local BAR = 58
		local head =
			new("Frame", { Name = "HeadTop", Size = UDim2.new(1, 0, 0, BAR), BackgroundTransparency = 1, Parent = f })
		local _, title = UIKit.titleBar(head, headerText, headerColor, BAR)
		title.Position = UDim2.new(0, 66, 0.5, 0)
		new("Frame", {
			Name = "BarEdge",
			Size = UDim2.new(1, 0, 0, 4),
			Position = UDim2.fromOffset(0, BAR),
			BackgroundColor3 = UIKit.INK,
			BorderSizePixel = 0,
			Parent = f,
		})
		local ok, m = pcall(model)
		if ok and m then
			local cf, ext = m:GetBoundingBox()
			m:PivotTo(m:GetPivot() - cf.Position)
			local vp, cam = viewport(m, head, {
				Name = "Model",
				Size = UDim2.fromOffset(62, 62),
				AnchorPoint = Vector2.new(0, 0.5),
				Position = UDim2.new(0, 4, 0.5, 0),
				ZIndex = 4,
			})
			_ = vp
			cam.CFrame = CFrame.lookAt(
				Vector3.new(0.3, 0.4, -1).Unit * (ext.Magnitude / 2) / math.tan(math.rad(15)) * 0.9,
				Vector3.zero
			)
		end
		local closeB = UIKit.closeButton(head, 44, function()
			if show then
				show(name)
			end
		end)
		closeB.Holder.Position = UDim2.new(1, -8, 0.5, 0)
		-- the row under the title: a count chip on the left, the panel's main button on the right
		local sub = new("Frame", {
			Name = "SubRow",
			Size = UDim2.new(1, -20, 0, 36),
			Position = UDim2.fromOffset(10, BAR + 12),
			BackgroundTransparency = 1,
			Parent = f,
		})
		local chip = label({
			Size = UDim2.fromOffset(0, 30),
			AutomaticSize = Enum.AutomaticSize.X,
			Position = UDim2.fromOffset(0, 3),
			Text = "",
			TextSize = 16,
			TextScaled = false,
			BackgroundColor3 = Color3.fromRGB(26, 30, 14),
			BackgroundTransparency = 0.15,
			TextColor3 = Color3.fromRGB(125, 255, 122),
			Parent = sub,
		}, {
			UIKit.corner(),
			UIKit.border(UIKit.INK, 3),
			new("UIPadding", { PaddingLeft = UDim.new(0, 12), PaddingRight = UDim.new(0, 12) }),
		})
		local list = new("ScrollingFrame", {
			Size = UDim2.new(1, -16, 1, -(BAR + 60)),
			Position = UDim2.fromOffset(8, BAR + 54),
			BackgroundColor3 = Color3.fromRGB(34, 42, 18),
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			CanvasSize = UDim2.new(),
			AutomaticCanvasSize = Enum.AutomaticSize.Y,
			ScrollBarThickness = 8,
			ScrollBarImageColor3 = Color3.fromRGB(150, 155, 170),
			Parent = f,
		}, {
			new("UIListLayout", { Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }),
			pad(8, 8, 12, 8),
			UIKit.corner(),
			UIKit.border(UIKit.INK, 2),
		})
		local p = {
			Frame = f,
			Head = head,
			Title = title,
			List = list,
			Sub = sub,
			Chip = chip,
			Scale = new("UIScale", { Parent = f }),
		}
		panels[name] = p
		return p
	end
	show = function(name)
		for n, p in pairs(panels) do
			local on = (n == name) and openPanel ~= name
			if on then
				p.Frame.Visible = true
				p.ShownAt = os.clock()
				local target = placePanel(p)
				p.Frame.Position = UDim2.new(UDim.new(1, 20), panelBottom)
				TweenService:Create(p.Frame, TweenInfo.new(0.22, Enum.EasingStyle.Quad), { Position = target }):Play()
				if p.Refresh then
					p.Refresh()
				end
			elseif p.Frame.Visible then
				local f = p.Frame
				TweenService:Create(f, TweenInfo.new(0.18), { Position = UDim2.new(UDim.new(1, 20), panelBottom) })
					:Play()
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
	-- a raid / forecast row can appear while a panel is open: keep it fitted above them
	task.spawn(function()
		while true do
			task.wait(0.5)
			local p = openPanel and panels[openPanel]
			if p and p.Frame.Visible and os.clock() - (p.ShownAt or 0) > 0.3 then -- (not mid slide-in)
				p.Frame.Position = placePanel(p)
			end
		end
	end)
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
	local grow = makePanel("Growing", "Growing Eggs", Color3.fromRGB(240, 130, 50), function()
		return eggPreview("Meadow")
	end)
	-- "Place All": puts every egg waiting in your egg bag onto the pen floor so it starts growing
	-- (only shows when there IS something waiting; the count says how many)
	local placeBtn = kitButton({
		Size = UDim2.fromOffset(150, 36),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, 0, 0, 0),
		Color = ORANGE,
		Text = "Place All",
		Parent = grow.Sub,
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
	new("UITextSizeConstraint", { MaxTextSize = 18, Parent = placeBtn.Label })
	local growInfo = grow.Chip
	-- HATCH ALL (Claude Design mockup): every ready egg, one after another
	grow.List.Size = UDim2.new(1, -16, 1, -178)
	local hatching = false
	local hatchAll = kitButton({
		Size = UDim2.new(1, -20, 0, 50),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -8),
		Color = GREEN,
		Text = "Hatch All",
		Parent = grow.Frame,
		OnClick = function()
			if hatching or not (OpenFn and data) then
				return
			end
			local now = workspace:GetServerTimeNow()
			local ready = {}
			for _, e in ipairs(data.PenEggs or {}) do
				if e.Ready <= now then
					table.insert(ready, e.Id)
				end
			end
			if #ready == 0 then
				toast("No eggs are ready yet!", "warn")
				return
			end
			hatching = true
			task.spawn(function()
				for _, id in ipairs(ready) do
					local ok, msg = OpenFn:InvokeServer(id)
					if not ok and msg then
						toast(msg, "warn")
						break
					end
					task.wait(0.5)
				end
				hatching = false
			end)
		end,
	})
	-- nothing growing: a friendly empty card instead of a blank panel
	local growEmpty = label({
		Size = UDim2.new(1, -8, 0, 90),
		Text = "🥚 No eggs growing yet!\nSteal eggs from the stages and bring them home.",
		TextSize = 18,
		TextScaled = false,
		TextWrapped = true,
		TextColor3 = Color3.fromRGB(220, 224, 234),
		Font = BODY,
		NoStroke = true,
		Visible = false,
		LayoutOrder = 999,
		Parent = grow.List,
	})
	local growRows = {}
	local function growRefresh()
		if not data then
			return
		end
		local now = workspace:GetServerTimeNow()
		local fast = type(data.Potions) == "table" and (data.Potions.Hatch or 0) > now -- (Quick Hatch Potion: x2)
		local seen = {}
		for i, e in ipairs(data.PenEggs or {}) do
			seen[e.Id] = true
			local r = growRows[e.Id]
			if not r then
				-- the EGG CARD (Claude Design mockup, owner: "build it"): a grey card, the egg on a tile in its own
				-- colours with studs, its name + KG growth, an orange bar with the time left; ready = a gold card,
				-- a full green bar and a big HATCH!
				local row = new("Frame", {
					Size = UDim2.new(1, 0, 0, 78),
					BackgroundColor3 = WHITE,
					BackgroundTransparency = 0.06,
					Parent = grow.List,
				}, { UIKit.corner() })
				local rowStroke = stroke(INK, 3)
				rowStroke.Parent = row
				local rowGrad = grad(Color3.fromRGB(86, 90, 96), Color3.fromRGB(52, 54, 60), 90)
				rowGrad.Parent = row
				UIKit.studs(row, 0.92, 16)
				local ecfg = Config.Eggs[e.Egg]
				local eCol = ecfg and ecfg.Color or Color3.fromRGB(160, 200, 120)
				local burst = new("Frame", {
					Name = "EggTile",
					Size = UDim2.fromOffset(60, 60),
					Position = UDim2.fromOffset(8, 9),
					BackgroundColor3 = WHITE,
					Parent = row,
				}, { UIKit.corner(), UIKit.border(INK, 3) })
				local bg = new("UIGradient", {
					Color = ColorSequence.new(eCol:Lerp(WHITE, 0.35), eCol:Lerp(Color3.new(0, 0, 0), 0.25)),
					Rotation = 90,
					Parent = burst,
				})
				UIKit.studs(burst, 0.86, 12)
				viewport(eggPreview(e.Egg), burst, {
					Size = UDim2.new(1, -4, 1, -4),
					Position = UDim2.fromOffset(2, 2),
					ZIndex = 2,
				})
				local egg = Config.Eggs[e.Egg]
				label({
					Size = UDim2.new(1, -88, 0, 22),
					Position = UDim2.fromOffset(78, 5),
					Text = (e.Size ~= "Small" and e.Size ~= e.Egg and (string.upper(e.Size) .. " ") or "")
						.. (egg and egg.DisplayName or "Egg"),
					TextXAlignment = Enum.TextXAlignment.Left,
					Parent = row,
				})
				local growL = label({
					Size = UDim2.new(1, -88, 0, 15),
					Position = UDim2.fromOffset(78, 28),
					Text = "",
					Font = BODY,
					TextColor3 = Color3.fromRGB(200, 205, 218),
					TextXAlignment = Enum.TextXAlignment.Left,
					NoStroke = true,
					Parent = row,
				})
				local bar = new("Frame", {
					Size = UDim2.new(1, -88, 0, 22),
					Position = UDim2.fromOffset(78, 48),
					BackgroundColor3 = Color3.fromRGB(20, 22, 12),
					Parent = row,
				}, { UIKit.corner(), stroke(INK, 2) })
				local fill = new("Frame", {
					Size = UDim2.fromScale(0, 1),
					BackgroundColor3 = WHITE,
					Parent = bar,
				}, { UIKit.corner() })
				local fillGrad = grad(Color3.fromRGB(255, 227, 106), Color3.fromRGB(255, 157, 28), 90)
				fillGrad.Parent = fill
				local t = label({
					Size = UDim2.fromScale(1, 1),
					Text = "",
					TextSize = 16,
					TextScaled = false,
					ZIndex = 3,
					Parent = bar,
				})
				local open = kitButton({
					Size = UDim2.fromOffset(104, 44),
					AnchorPoint = Vector2.new(1, 0.5),
					Position = UDim2.new(1, -8, 0.5, 0),
					Color = GREEN,
					Text = "HATCH!",
					Parent = row,
					OnClick = function()
						local ok, msg = OpenFn:InvokeServer(e.Id)
						if not ok and msg then
							toast(msg, "warn")
						end
					end,
				})
				r = {
					Row = row,
					Timer = t,
					Open = open,
					Burst = burst,
					Grad = bg,
					Entry = e,
					Stroke = rowStroke,
					RowGrad = rowGrad,
					Bar = bar,
					Fill = fill,
					FillGrad = fillGrad,
					GrowL = growL,
					Total = math.max(1, (e.Total or 0) > 0 and e.Total or math.ceil(e.Ready - now)),
				}
				growRows[e.Id] = r
			end
			r.Row.LayoutOrder = i
			r.GrowL.Text = Config.EggsGrowInPen and ("📈 x" .. string.format("%.1f", e.Growth or 1) .. " KG") or ""
			local left = math.ceil(e.Ready - now)
			if left <= 0 then
				r.Timer.Text = "READY!"
				r.Open.Base.Visible = true
				r.Bar.Size = UDim2.new(1, -200, 0, 22)
				r.Fill.Size = UDim2.fromScale(1, 1)
				r.FillGrad.Color = ColorSequence.new(Color3.fromRGB(157, 255, 122), Color3.fromRGB(47, 191, 58))
				r.Stroke.Color = Color3.fromRGB(255, 210, 58)
				r.Stroke.Thickness = 3
				r.Stroke.Transparency = 0.35 - 0.35 * math.abs(math.sin(os.clock() * 2)) -- (the gold edge glows)
				r.RowGrad.Color = ColorSequence.new(Color3.fromRGB(120, 98, 30), Color3.fromRGB(66, 52, 18))
			else
				r.Timer.Text = (left >= 60 and string.format("%dm %02ds", left // 60, left % 60) or (left .. "s"))
					.. (fast and "  (x2)" or "")
				r.Open.Base.Visible = false
				r.Bar.Size = UDim2.new(1, -88, 0, 22)
				r.Fill.Size = UDim2.fromScale(math.clamp(1 - left / r.Total, 0.04, 1), 1)
				r.FillGrad.Color = ColorSequence.new(Color3.fromRGB(255, 227, 106), Color3.fromRGB(255, 157, 28))
				r.Stroke.Color = INK
				r.Stroke.Thickness = 3
				r.Stroke.Transparency = 0
				r.RowGrad.Color = ColorSequence.new(Color3.fromRGB(86, 90, 96), Color3.fromRGB(52, 54, 60))
			end
		end
		for id, r in pairs(growRows) do
			if not seen[id] then
				r.Row:Destroy()
				growRows[id] = nil
			end
		end
		local n, maxN = #(data.PenEggs or {}), Config.PenFloorSlots(data.PenLevel)
		local waiting = 0
		for _, c in pairs(data.EggInv or {}) do
			waiting += c
		end
		placeBtn.Base.Visible = waiting > 0
		-- the Big Pet Potion shows right where it matters (these eggs can hatch bigger)
		local lucky = data.Potions and (data.Potions.Luck or 0) > os.time()
		placeBtn.SetText("Place All (" .. waiting .. ")")
		growEmpty.Visible = n == 0
		local readyN = 0
		for _, e in ipairs(data.PenEggs or {}) do
			if e.Ready <= now then
				readyN += 1
			end
		end
		hatchAll.SetText(readyN > 0 and ("Hatch All (" .. readyN .. ")") or "Hatch All")
		growInfo.Text = (waiting > 0 and n >= maxN) and ("Floor full " .. n .. "/" .. maxN)
			or (n .. " / " .. maxN .. " on your floor")
		growInfo.TextColor3 = (waiting > 0 and n >= maxN) and Color3.fromRGB(255, 140, 120)
			or Color3.fromRGB(125, 255, 122)
		if lucky then
			growInfo.Text = "🐘 " .. growInfo.Text
		end
	end
	grow.Refresh = growRefresh
	-- the server takes extra time off every growing egg while the Quick Hatch Potion (x2) or night (NightGrowMult) is on
	-- (PenEggs.tick), but only sends the new times on its next full refresh: do the same here so the timers and bars
	-- run x2 with the potion (owner: "2x potion does not show in growing eggs menu")
	local lastSpeedT = workspace:GetServerTimeNow()
	local function speedUp(now)
		local dt = math.min(now - lastSpeedT, 5)
		lastSpeedT = now
		if not data or dt <= 0 then
			return
		end
		local quick = type(data.Potions) == "table" and (data.Potions.Hatch or 0) > now
		local gs = ReplicatedStorage:FindFirstChild("GameState")
		local night = gs and gs:GetAttribute("Night") == true
		local rate = (Config.OnlineHatchSpeed or 1) * (quick and 2 or 1) * (night and (Config.NightGrowMult or 1) or 1)
		if rate > 1 then
			for _, e in ipairs(data.PenEggs or {}) do
				if e.Ready and e.Ready > now then
					e.Ready = math.max(now, e.Ready - dt * (rate - 1))
				end
			end
		end
	end
	task.spawn(function()
		while true do
			task.wait(0.5)
			local ready = 0
			if data then
				local now = workspace:GetServerTimeNow()
				speedUp(now)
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
	local pets = makePanel("Pets", "My Pets", Color3.fromRGB(60, 150, 235), function()
		return WIN.pet(Config.Eggs.Meadow.Pets[1])
	end)
	-- the pets as a 2-wide grid of cards (the panel's list layout is for rows)
	pets.List:FindFirstChildOfClass("UIListLayout"):Destroy()
	new("UIGridLayout", {
		CellSize = UDim2.new(1 / 3, -6, 0, 166),
		CellPadding = UDim2.fromOffset(8, 8),
		SortOrder = Enum.SortOrder.LayoutOrder,
		Parent = pets.List,
	})
	pets.List.Size = UDim2.new(1, -16, 1, -178) -- (room for Equip Best at the bottom)
	-- no pets: one clean line across the panel (inside the grid it was squeezed into a half-width cell)
	local petsEmpty = label({
		Size = UDim2.new(1, -40, 0, 60),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 150),
		Text = "No pets yet!\nHatch eggs in your pen.",
		TextSize = 20,
		TextScaled = false,
		TextWrapped = true,
		Font = BODY,
		TextColor3 = Color3.fromRGB(220, 224, 234),
		NoStroke = true,
		Visible = false,
		Parent = pets.Frame,
	})
	local slotBtn = kitButton({
		Size = UDim2.fromOffset(170, 36),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, 0, 0, 0),
		Color = RED,
		Text = "+1 PET SLOT",
		Parent = pets.Sub,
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
	new("UITextSizeConstraint", { MaxTextSize = 17, Parent = slotBtn.Label })
	kitButton({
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
		-- (what it REALLY earns, like its pen tag: VIP, pen level, rebirths, boosts - owner: "this dont match the pet")
		local inc = Config.PetIncomeKG(def, p.Level or 1, p.Mut, p.KG, p.Power)
			* (player:GetAttribute("IncomeMult") or 1)
		-- (locked behind a stage you haven't reached since your rebirth: it earns only a share - Config.PetLockStage)
		if Config.PetLockStage(def, player:GetAttribute("Rebirths"), player:GetAttribute("AreaMax") or 1) then
			inc *= Config.PetLockShare
		end
		return inc
	end
	local CollectionService = game:GetService("CollectionService")
	local CARD_SHIMMER = { Legendary = true, Mythic = true, Eternal = true, Cosmic = true, Omega = true, Secret = true }
	local function cardSeq(colors)
		local kp = {}
		for k, c in ipairs(colors) do
			table.insert(kp, ColorSequenceKeypoint.new((k - 1) / math.max(1, #colors - 1), c))
		end
		if #kp == 1 then
			table.insert(kp, ColorSequenceKeypoint.new(1, colors[1]))
		end
		return ColorSequence.new(kp)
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
		pets.Chip.Text = #(data.Equipped or {}) .. " / " .. (data.MaxEquip or 3) .. " in pen"
		if (data.ExtraSlots or 0) >= Config.MaxExtraSlots then -- (the server's limit)
			slotBtn.SetText("MAX PET SLOTS")
		else
			slotBtn.SetText("+1 SLOT  $" .. F(Config.ExtraSlotCost(data.ExtraSlots or 0)))
		end
		local list = {}
		for _, p in ipairs(data.Pets or {}) do
			local def = Config.GetPetDef(p.Name)
			if def then
				table.insert(list, {
					P = p,
					Def = def,
					Inc = petIncome(p, def),
					On = eq[p.Id] == true,
					Tier = Config.PetTier(def) or 0, -- (0 = an event pet, never locked)
				})
			end
		end
		-- (REBIRTH v3, owner: "organization system where each few areas are set as a tier ... tier 1 pets in their
		-- inventory"): the pen's pets first, then grouped Tier 1, 2, 3, 4 (event pets first), best first in each
		table.sort(list, function(a, b)
			if a.On ~= b.On then
				return a.On
			end
			if a.Tier ~= b.Tier then
				return a.Tier < b.Tier
			end
			return a.Inc > b.Inc
		end)
		for i, e in ipairs(list) do
			if i > 60 then
				break
			end
			-- the PET CARD (Claude Design mockup, owner: "build it"), in the Index tiles' look: the whole card in its
			-- rarity's colour - the gradient rarities in their sweep, Legendary and up MOVING - studs, the pet's photo,
			-- its name on top, the rarity word in its own colours (moving for Legendary and up), income, gender + KG
			local rc = Config.RarityColors[e.Def.Rarity] or WHITE
			local rg = Config.RarityGradient and Config.RarityGradient[e.Def.Rarity]
			rg = (rg and #rg >= 2) and rg or nil
			local moving = rg ~= nil and CARD_SHIMMER[e.Def.Rarity] == true
			local row = new("Frame", {
				BackgroundColor3 = WHITE,
				LayoutOrder = i,
				Parent = pets.List,
			}, {
				UIKit.corner(),
				UIKit.border(e.On and Color3.fromRGB(125, 255, 122) or INK, 3),
			})
			if e.Tier > 0 then -- (its tier badge, top-right)
				UIKit.text({
					Size = UDim2.fromOffset(30, 18),
					AnchorPoint = Vector2.new(1, 0),
					Position = UDim2.new(1, -4, 0, 4),
					Text = "T" .. e.Tier,
					TextColor3 = WHITE,
					ZIndex = 6,
					Parent = row,
				})
			end
			local cg = new("UIGradient", {
				Color = cardSeq(rg or { rc:Lerp(WHITE, 0.15), rc:Lerp(Color3.new(0, 0, 0), 0.3) }),
				Rotation = rg and 35 or 90,
				Parent = row,
			})
			if moving then
				CollectionService:AddTag(cg, "RarityShimmer") -- (ClientFX slides every tagged gradient)
			end
			UIKit.studs(row, 0.88, 16)
			local mi = Config.MutInfo(e.P.Mut)
			UIKit.text({
				Size = UDim2.new(1, -8, 0, 17),
				Position = UDim2.fromOffset(4, 3),
				Text = e.Def.Name, -- (its mutations show as badges now, not an emoji in front of the name)
				ZIndex = 3,
				Parent = row,
			})
			local ring = new("Frame", {
				Size = UDim2.new(1, -16, 0, 66),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new(0.5, 0, 0, 21),
				BackgroundTransparency = 1,
				ZIndex = 2,
				Parent = row,
			})
			if i <= 24 or PetIcons[e.Def.Name] then -- (photos are cheap: no 24-pet cap for them)
				local m = withIcon(PetModels.Build(e.Def, 1), e.Def)
				local cf = m:GetBoundingBox()
				m:PivotTo(m:GetPivot() - cf.Position)
				viewport(m, ring, { Size = UDim2.fromScale(1, 1), ZIndex = 2 })
			else
				label({ Size = UDim2.fromScale(1, 1), Text = "🐾", NoStroke = true, Parent = ring })
			end
			-- LOCKED since your rebirth (a pet from a stage you haven't reached again): a dark veil over its photo
			-- and "🔒 Reach <stage>" - it pays only Config.PetLockShare until then
			local lockSt =
				Config.PetLockStage(e.Def, player:GetAttribute("Rebirths"), player:GetAttribute("AreaMax") or 1)
			if lockSt then
				local veil = new("Frame", {
					Name = "Locked",
					Size = UDim2.fromScale(1, 1),
					BackgroundColor3 = Color3.fromRGB(10, 10, 16),
					BackgroundTransparency = 0.45,
					ZIndex = 3,
					Parent = ring,
				}, { UIKit.corner() })
				UIKit.text({
					Size = UDim2.new(1, -6, 0, 30),
					AnchorPoint = Vector2.new(0.5, 0.5),
					Position = UDim2.fromScale(0.5, 0.5),
					Text = "🔒 Reach\n" .. lockSt.Name,
					TextColor3 = Color3.fromRGB(255, 214, 80),
					ZIndex = 4,
					Parent = veil,
				})
			end
			local rw = UIKit.text({
				Size = UDim2.new(1, -8, 0, 15),
				Position = UDim2.fromOffset(4, 88),
				Text = string.upper(e.Def.Rarity or ""),
				ZIndex = 3,
				Parent = row,
			})
			-- (the word in its rarity's own colours - a bit lighter on the gradient cards so it reads; still below
			-- Legendary - owner: "they have their own text color")
			local wc = {}
			for k, c in ipairs(rg or { rc:Lerp(WHITE, 0.6), rc }) do
				wc[k] = rg and c:Lerp(WHITE, 0.45) or c
			end
			local wg = new("UIGradient", { Color = cardSeq(wc), Rotation = (rg and #rg > 2) and 0 or 90, Parent = rw })
			if moving then
				CollectionService:AddTag(wg, "RarityShimmer")
			end
			UIKit.text({
				Size = UDim2.new(1, -8, 0, 15),
				Position = UDim2.fromOffset(4, 104),
				Text = "$" .. F(e.Inc) .. "/s",
				TextColor3 = Color3.fromRGB(141, 255, 90),
				ZIndex = 3,
				Parent = row,
			})
			UIKit.text({
				Size = UDim2.new(1, -8, 0, 13),
				Position = UDim2.fromOffset(4, 120),
				Text = (e.P.Gender == "F" and "♀ " or "♂ ") .. F(e.P.KG or 1) .. " kg",
				ZIndex = 3,
				Parent = row,
			})
			-- its MUTATIONS as badges in the photo's top-right corner (owner: "add the gold rainbow void thing for this
			-- so u know what rarity thing it is"): GOLDEN in gold, RAINBOW in running rainbow, VOID in purple; a pet
			-- with several gets one per mutation, stacked
			if mi then
				local stack = new("Frame", {
					Name = "Mutations",
					Size = UDim2.fromOffset(56, 52),
					AnchorPoint = Vector2.new(1, 0),
					Position = UDim2.new(1, -3, 0, 22),
					BackgroundTransparency = 1,
					ZIndex = 5,
					Parent = row,
				}, {
					new("UIListLayout", {
						Padding = UDim.new(0, 2),
						HorizontalAlignment = Enum.HorizontalAlignment.Right,
						SortOrder = Enum.SortOrder.LayoutOrder,
					}),
				})
				for k, key in ipairs(Config.MutList(e.P.Mut)) do
					local mdef = Config.Mutations[key]
					local badge = new("Frame", {
						Size = UDim2.fromOffset(key == "Rainbow" and 54 or 46, 15),
						BackgroundColor3 = key == "Rainbow" and WHITE or mdef.Color,
						LayoutOrder = k,
						ZIndex = 5,
						Parent = stack,
					}, { UIKit.corner(), UIKit.border(INK, 2) })
					UIKit.text({ -- (the word on a child: a gradient on the badge would tint the letters too)
						Size = UDim2.new(1, -4, 1, 0),
						Position = UDim2.fromOffset(2, 0),
						Text = string.upper(mdef.Name),
						ZIndex = 6,
						Parent = badge,
					})
					if key == "Rainbow" then
						local rg = new("UIGradient", {
							Color = cardSeq({
								Color3.fromRGB(255, 80, 80),
								Color3.fromRGB(255, 200, 60),
								Color3.fromRGB(80, 220, 120),
								Color3.fromRGB(80, 160, 255),
								Color3.fromRGB(200, 90, 255),
							}),
							Parent = badge,
						})
						CollectionService:AddTag(rg, "RarityShimmer") -- (the rainbow runs)
					end
				end
			end
			if e.On then
				local tag = UIKit.text({
					Size = UDim2.fromOffset(46, 15),
					Position = UDim2.fromOffset(3, 22), -- (in the photo's corner: on top it hid the name)
					Text = "IN PEN",
					BackgroundColor3 = Color3.fromRGB(73, 216, 52),
					BackgroundTransparency = 0,
					ZIndex = 5,
					Parent = row,
				})
				UIKit.corner().Parent = tag
				UIKit.border(INK, 2).Parent = tag
			end
			local eqBtn = kitButton({
				Size = UDim2.new(1, -12, 0, 24),
				AnchorPoint = Vector2.new(0.5, 1),
				Position = UDim2.new(0.5, 0, 1, -6),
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
			eqBtn.Label.TextScaled = false
			eqBtn.Label.TextSize = 15
		end
		petsEmpty.Visible = #list == 0
	end
	pets.Refresh = petsRefresh
	player:GetAttributeChangedSignal("IncomeMult"):Connect(function()
		if openPanel == "Pets" then
			petsRefresh()
		end
	end)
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
-- PET WOKE UP: after a rebirth, a locked pet unlocks when you reach its stage again (GameServer Pens fires PetWoke):
-- a golden sparkle burst on that pet in your pen + a chime (the pop-up toast comes from the server)
-- =====================================================================
(function()
	local ev = Remotes:WaitForChild("PetWoke", 20)
	if not ev then
		return
	end
	ev.OnClientEvent:Connect(function(names)
		SoundFX.Play("Reward")
		local want = {}
		for _, n in ipairs(names or {}) do
			want[n] = true
		end
		local myPen = workspace:FindFirstChild("Hub")
			and workspace.Hub:FindFirstChild("Pens")
			and workspace.Hub.Pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
		for _, m in ipairs(workspace:GetDescendants()) do
			if
				m:IsA("Model")
				and want[m:GetAttribute("PetName")]
				and (not myPen or m:GetAttribute("PenName") == myPen.Name)
			then
				local root = m.PrimaryPart or m:FindFirstChildWhichIsA("BasePart", true)
				if root then
					local _, ext = m:GetBoundingBox()
					local pe = new("ParticleEmitter", {
						Texture = "rbxasset://textures/particles/sparkles_main.dds",
						Color = ColorSequence.new(Color3.fromRGB(255, 230, 90), Color3.fromRGB(255, 255, 255)),
						Size = NumberSequence.new(math.clamp(ext.Magnitude * 0.08, 0.6, 4), 0),
						Lifetime = NumberRange.new(0.8, 1.4),
						Speed = NumberRange.new(6, 14),
						SpreadAngle = Vector2.new(180, 180),
						LightEmission = 1,
						Rate = 0,
						Parent = root,
					})
					pe:Emit(60)
					task.delay(2, function()
						pe:Destroy()
					end)
				end
			end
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
	-- press the Run prompt on YOUR treadmill and you start running in place (auto steps); jump and you hop off.
	local running, runTrack = false, nil
	local offHint = label({
		Name = "TreadOffHint",
		Size = UDim2.fromOffset(360, 30),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -150),
		Text = "",
		Font = BODY,
		Visible = false,
		Parent = gui,
	})
	local function hopText()
		offHint.Text = usingPad() and ("⬆️ Press " .. padKey("A") .. " to hop off")
			or UserInputService.TouchEnabled and "⬆️ Tap Jump to hop off"
			or "⬆️ Press Space to hop off"
	end
	UserInputService.LastInputTypeChanged:Connect(hopText)
	hopText()
	RunService.Heartbeat:Connect(function()
		offHint.Visible = running
	end)
	local rearmed = true -- after hopping off you must leave the belt once before it grabs you again
	local function beltOf(mill)
		if not mill or (mill.Parent and mill.Parent:GetAttribute("TreadState") ~= "Open") then
			return nil -- locked (or nobody's pen): no treadmill there yet
		end
		return mill:FindFirstChild("Belt")
	end
	local function runPose(belt, root)
		-- dead centre of the belt, facing away from the way it moves (toward the handles)
		local v = belt.AssemblyLinearVelocity * Vector3.new(1, 0, 1)
		local face = v.Magnitude > 0.1 and -v.Unit or belt.CFrame.LookVector
		local hip = root.Size.Y / 2
		local hum = root.Parent and root.Parent:FindFirstChildOfClass("Humanoid")
		if hum then
			hip += hum.HipHeight
		end
		local pos = belt.Position + Vector3.new(0, belt.Size.Y / 2 + hip, 0)
		return CFrame.lookAt(pos, pos + face)
	end
	local function startRun(belt)
		local char = player.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		local root = char and char:FindFirstChild("HumanoidRootPart")
		if running or not (hum and root and belt) then
			return
		end
		running = true
		rearmed = false
		local pose = runPose(belt, root)
		root.CFrame = pose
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
		local stepAt = 0
		-- jump = get off (the jump itself still happens)
		local jumpConn = UserInputService.JumpRequest:Connect(function()
			running = false
		end)
		local jumpConn2 = hum:GetPropertyChangedSignal("Jump"):Connect(function()
			if hum.Jump then
				running = false
			end
		end)
		while running do
			local dt = RunService.Heartbeat:Wait()
			if not (char.Parent and root.Parent and hum.Health > 0 and belt.Parent) then
				break
			end
			if (player:GetAttribute("CarryCount") or 0) > 0 then
				break
			end
			-- (2026-10-29: a boss fight started while you ran - the server lifted you into the arena and this loop
			-- snapped you straight back onto the belt, the fight screen left up over the hub. Any teleport ends the run)
			if player:GetAttribute("InBoss") or (root.Position - pose.Position).Magnitude > 12 then
				break
			end
			root.CFrame = pose
			root.AssemblyLinearVelocity = Vector3.zero
			stepAt += dt
			if stepAt >= 0.3 then
				stepAt = 0
				StepEvent:FireServer()
			end
		end
		running = false
		jumpConn:Disconnect()
		jumpConn2:Disconnect()
		if runTrack then
			runTrack:Stop(0.2)
			runTrack = nil
		end
		-- hop off backward, over the end of the belt (the way it moves)
		if hum.Parent and hum.Health > 0 and root.Parent and belt.Parent then
			local v = belt.AssemblyLinearVelocity * Vector3.new(1, 0, 1)
			local back = v.Magnitude > 0.1 and v.Unit or -belt.CFrame.LookVector
			hum.Jump = true
			root.AssemblyLinearVelocity = back * 36 + Vector3.new(0, 40, 0)
		end
	end
	-- (owner: "i feel like e or tap to use portal would be better - same for the treadmil") press E / tap the "Run"
	-- prompt on YOUR treadmill to hop on and run; jump to hop off. (Walking onto the belt no longer grabs you.)
	local prompt, promptBelt
	task.spawn(function()
		while true do
			task.wait(0.25)
			local belt = beltOf(myMill())
			if belt ~= promptBelt then
				if prompt then
					prompt:Destroy()
					prompt = nil
				end
				promptBelt = belt
				if belt then
					prompt = Instance.new("ProximityPrompt")
					prompt.Name = "RunPrompt"
					prompt.ActionText = "Run"
					prompt.ObjectText = "👟 Treadmill"
					prompt.KeyboardKeyCode = Enum.KeyCode.E
					prompt.HoldDuration = 0
					prompt.MaxActivationDistance = 12
					prompt.RequiresLineOfSight = false
					prompt.Parent = belt
					prompt.Triggered:Connect(function()
						if (player:GetAttribute("CarryCount") or 0) == 0 then
							task.spawn(startRun, belt)
						end
					end)
				end
			end
			if prompt then
				prompt.Enabled = not running and (player:GetAttribute("CarryCount") or 0) == 0
			end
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
			Text = "👟 +" .. F(Config.ShowSpeed(gain, player:GetAttribute("Rebirths"))),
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
			Size = UDim2.fromOffset(70, 84),
			StudsOffsetWorldSpace = Vector3.new(0, 4.5, 0),
			LightInfluence = 0,
			AlwaysOnTop = true,
			MaxDistance = 140,
			Enabled = false,
			ResetOnSpawn = false,
			Parent = player:WaitForChild("PlayerGui"), -- (a BillboardGui inside a ScreenGui never draws)
		})
		label(
			{ Size = UDim2.fromScale(1, 1), Text = "!", TextColor3 = Color3.fromRGB(255, 220, 60), Parent = bb },
			{ new("UIStroke", { Thickness = 4, Color = Color3.fromRGB(120, 60, 0) }) }
		)
		return bb
	end
	local treadBang, penBang = bang(), bang()
	local mySigns = {} -- [1] = treadmill sign, [2] = pen board, [3] = treadmill UNLOCK sign
	local pulseOn = {} -- same slots: true while you can afford that upgrade
	local unlockBang = bang()
	player:GetAttributeChangedSignal("Tutorial"):Connect(function()
		if data then
			for _, h in ipairs(syncHooks) do
				pcall(h, data, data)
			end
		end
	end)
	table.insert(syncHooks, function(d)
		local _, pen = myMill()
		local sign = pen and pen:FindFirstChild("TreadSign")
		local nx = Config.TreadLevels[(d.TreadLevel or 1) + 1]
		treadBang.Adornee = sign
		treadBang.Enabled = sign ~= nil
			and nx ~= nil
			and d.Coins >= Config.TreadCost(nx, player:GetAttribute("Rebirths"))
		local board = pen and pen:FindFirstChild("UpgradeBoard", true)
		local pn = Config.PenLevels[(d.PenLevel or 1) + 1]
		penBang.Adornee = board
		penBang.Enabled = board ~= nil and pn ~= nil and d.Coins >= pn.Cost
		local open = pen ~= nil and pen:GetAttribute("TreadState") == "Open"
		local unlock = pen and pen:FindFirstChild("UnlockSign")
		mySigns[1], mySigns[2], mySigns[3] = open and sign or nil, board, unlock
		pulseOn[1] = open
			and sign ~= nil
			and nx ~= nil
			and d.Coins >= Config.TreadCost(nx, player:GetAttribute("Rebirths"))
		-- (new players start with the $100: no "!" until the tutorial gets to the unlock step)
		local tut = player:GetAttribute("Tutorial")
		local unlockTime = type(tut) ~= "number" or tut >= 7
		pulseOn[3] = unlock ~= nil and unlockTime and d.Coins >= Config.TreadUnlockCost
		treadBang.Enabled = treadBang.Enabled and open
		unlockBang.Adornee = unlock
		unlockBang.Enabled = pulseOn[3] == true
		pulseOn[2] = board ~= nil and pn ~= nil and d.Coins >= pn.Cost
	end)
	-- the green price button on your treadmill screen / pen board pulses while you can afford it
	-- (on your screen only; the treadmill re-clones its SurfaceGui on refresh, so buttons are looked up live)
	local scales = {}
	local function scaleFor(btn)
		local s = scales[btn]
		if not s or not s.Parent then
			-- (scale it from its MIDDLE: a UIScale grows a frame from its anchor, and the signs' buttons were anchored
			-- at their top-left - they slid sideways when pressed. owner: "why is it like leaning to the right")
			local ap = btn.AnchorPoint
			if ap ~= Vector2.new(0.5, 0.5) then
				local p, z = btn.Position, btn.Size
				btn.Position = UDim2.new(
					p.X.Scale + z.X.Scale * (0.5 - ap.X),
					p.X.Offset + z.X.Offset * (0.5 - ap.X),
					p.Y.Scale + z.Y.Scale * (0.5 - ap.Y),
					p.Y.Offset + z.Y.Offset * (0.5 - ap.Y)
				)
				btn.AnchorPoint = Vector2.new(0.5, 0.5)
			end
			s = btn:FindFirstChild("Pulse") or Instance.new("UIScale")
			s.Name = "Pulse"
			s.Parent = btn
			scales[btn] = s
		end
		return s
	end
	local lastOn = {}
	RunService.RenderStepped:Connect(function()
		local k = 1 + 0.09 * (0.5 + 0.5 * math.sin(os.clock() * 7))
		-- the "!" above each sign bobs in time with the button
		local bob = Vector3.new(0, 4.3 + 0.45 * math.abs(math.sin(os.clock() * 3.5)), 0)
		treadBang.StudsOffsetWorldSpace, penBang.StudsOffsetWorldSpace = bob, bob
		unlockBang.StudsOffsetWorldSpace = bob
		local now = {}
		local t = os.clock()
		for i = 1, 3 do
			local sign = mySigns[i]
			-- clicked: a quick squish down and a springy pop back (ClientFX sets PressedAt)
			local pt = sign and t - (sign:GetAttribute("PressedAt") or -9) or 9
			local press = 1
			if pt < 0.12 then
				press = 1 - 0.2 * (pt / 0.12) -- squish down to 80%
			elseif pt < 0.4 then
				local u = (pt - 0.12) / 0.28
				press = 0.8 + 0.2 * u + 0.12 * math.sin(u * math.pi) -- spring back, overshooting a little
			end
			local sc = (pulseOn[i] and k or 1) * press * (sign and sign:GetAttribute("Hovered") and 1.08 or 1)
			-- (owner: "the button should be green when u can afford it": the white price panel turns green while you
			-- can buy it, back to white when you can't)
			if sign then
				local can = pulseOn[i] == true
				for _, d in ipairs(sign:GetDescendants()) do
					if d.Name == "BuyButton" and d:IsA("GuiObject") and d:GetAttribute("Affordable") ~= can then
						d:SetAttribute("Affordable", can)
						local g = d:FindFirstChildOfClass("UIGradient")
						if g then
							g.Color = can
									and ColorSequence.new(Color3.fromRGB(120, 240, 90), Color3.fromRGB(40, 170, 50))
								or ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(200, 205, 215))
						end
					end
				end
			end
			if sign and sc ~= 1 then
				for _, d in ipairs(sign:GetDescendants()) do
					if d.Name == "BuyButton" and d:IsA("GuiObject") then
						scaleFor(d).Scale = sc
						now[d] = true
					end
				end
			end
		end
		for btn in pairs(lastOn) do
			if not now[btn] and scales[btn] then
				scales[btn].Scale = 1
			end
		end
		lastOn = now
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
-- TUTORIAL (brand-new players): a banner at the top, a speech line at the bottom and white chevrons on
-- the ground pointing the way. Steps are worked out from what you're doing (so being caught or
-- rejoining just puts you back on the right step); each finished step is saved (Remotes.TutorialStep).
--   1 steal a Meadow egg  2 run it back  3 place it  4 wait  5 hatch  6 collect cash  7 unlock the
--   treadmill  8 run on it  9 done
-- =====================================================================
(function()
	local StepEvent = Remotes:WaitForChild("TutorialStep", 30)
	if not StepEvent then
		return
	end
	local function gold(t)
		return '<font color="#FFC832">' .. t .. "</font>"
	end
	local TAP = UserInputService.TouchEnabled and "Tap" or "Click"
	-- (short words a little kid can follow: one thing to do per step, the big arrow shows where)
	local STEPS = {
		{ "🥚 Grab An " .. gold("Egg") .. "!", "Follow the " .. gold("arrow") .. " to the egg!" },
		{ "🏃 Run " .. gold("Home") .. "!", "Run back to your " .. gold("pen") .. "! Don't get caught!" },
		{ "🏠 Put It " .. gold("Down") .. "!", TAP .. " the floor of your " .. gold("pen") .. "!" },
		{ "⏳ Wait For It...", "Your egg is " .. gold("hatching") .. "! " .. TAP .. " it to go faster!" },
		{ "🐣 Hatch It!", "Walk to your egg and " .. gold("hatch") .. " it!" },
		{ "💰 Get Your " .. gold("Cash") .. "!", "Step on the " .. gold("green pad") .. "!" },
		{ "👟 Get A " .. gold("Treadmill") .. "!", TAP .. " the " .. gold("sign") .. " to buy it!" },
		{
			"💨 Run On It!",
			TAP .. " " .. gold("Run") .. " at your " .. gold("treadmill") .. " to get " .. gold("faster") .. "!",
		}, -- (it has a Run prompt now)
		{ "🎉 You Did It!", "Get " .. gold("faster") .. " to steal " .. gold("better eggs") .. "!" },
	}
	local HOTBAR = {
		"👇 Pick Your " .. gold("Egg") .. "!",
		TAP .. " the " .. gold("egg") .. " at the bottom!",
	}
	-- (step 3 with the egg picked but outside your pen: its own words - it used to show step 2's "Run Home!"
	-- under a "STEP 3/8" counter)
	local INTO_PEN = {
		"🏠 Go Into Your " .. gold("Pen") .. "!",
		"Walk into your " .. gold("pen") .. ", then " .. string.lower(TAP) .. " the floor!",
	}

	-- ---------------------------------------------------------------- the UI
	local tg = new("ScreenGui", {
		Name = "Tutorial",
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		DisplayOrder = 5,
		Enabled = false,
		Parent = player:WaitForChild("PlayerGui"),
	})
	local FONT = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic)
	local band = new("Frame", {
		Name = "Banner",
		Size = UDim2.new(0.62, 0, 0, 58),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 90), -- (set every frame below: the same line as the announcements)
		BackgroundColor3 = Color3.fromRGB(16, 24, 38),
		BackgroundTransparency = 0.45,
		BorderSizePixel = 0,
		Parent = tg,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.15, 0.2),
				NumberSequenceKeypoint.new(0.85, 0.2),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local bandScale = new("UIScale", { Parent = band })
	-- "STEP 2/8" on the banner's left: kids see they're getting somewhere
	local counter = Instance.new("TextLabel")
	counter.Name = "StepCount"
	counter.Size = UDim2.new(0, 70, 1, 0)
	counter.Position = UDim2.fromScale(0, 0)
	counter.BackgroundTransparency = 1
	counter.FontFace =
		Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic)
	counter.TextColor3 = Color3.fromRGB(255, 200, 50)
	counter.TextScaled = true
	counter.Text = ""
	counter.Parent = band
	new("UITextSizeConstraint", { MaxTextSize = 22, Parent = counter })
	new("UIStroke", { Thickness = 2, Color = Color3.fromRGB(20, 20, 30), Parent = counter })
	-- the same spot as the announcement line at the top (centred on it, at this screen's UI scale)
	RunService.Heartbeat:Connect(function()
		if tg.Enabled then
			local y = math.floor((ANN_TOP + 21) * uiScale.Scale - 29 + 0.5)
			if band.Position.Y.Offset ~= y then
				band.Position = UDim2.new(0.5, 0, 0, y)
			end
		end
	end)
	local function words(props, size)
		local l = new("TextLabel", {
			BackgroundTransparency = 1,
			RichText = true,
			FontFace = FONT,
			TextColor3 = Color3.new(1, 1, 1),
			TextScaled = true,
			Text = "",
		}, {
			new("UIStroke", { Thickness = math.max(1, size * 0.1), Color = Color3.fromRGB(20, 20, 30) }),
			new("UITextSizeConstraint", { MaxTextSize = size }),
		})
		for k, v in pairs(props) do
			(l :: any)[k] = v
		end
		return l
	end
	local title = words({ Size = UDim2.fromScale(0.9, 0.8), Position = UDim2.fromScale(0.05, 0.1), Parent = band }, 36)
	local line = words({
		Size = UDim2.new(0.8, 0, 0, 34),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -108), -- just above the hotbar
		Parent = tg,
	}, 26)
	local lineScale = new("UIScale", { Parent = line })
	local hand = words({
		Size = UDim2.fromOffset(56, 56),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Text = "👆",
		Visible = false,
		Parent = tg,
	}, 52)
	hand:FindFirstChildOfClass("UIStroke"):Destroy()

	-- ---------------------------------------------------------------- chevrons on the ground
	-- flat chevron tiles lying on the floor every 4 studs, each turned to face the target, sliding toward it
	local pathFolder = new("Folder", { Name = "TutorialPath", Parent = workspace })
	local CHEV = "rbxassetid://119670491100844"
	local GAP, MAXN = 4, 22
	local tiles = {}
	for i = 1, MAXN do
		local p = new("Part", {
			Name = "Chevron",
			Size = Vector3.new(4, 0.05, 4),
			Transparency = 1,
			Anchored = true,
			CanCollide = false,
			CanQuery = false,
			CanTouch = false,
			CastShadow = false,
			Parent = pathFolder,
		})
		tiles[i] = { Part = p, Decal = new("Decal", { Texture = CHEV, Face = Enum.NormalId.Top, Parent = p }) }
	end
	local rp = RaycastParams.new()
	rp.FilterType = Enum.RaycastFilterType.Exclude
	local function groundY(p)
		rp.FilterDescendantsInstances = { player.Character :: Instance, pathFolder }
		local r = workspace:Raycast(p + Vector3.new(0, 6, 0), Vector3.new(0, -40, 0), rp)
		return (r and r.Position.Y or 0) + 0.06
	end
	-- a BIG bouncing arrow over the thing to go to (seen through walls, from anywhere)
	local arrowAt = new("Part", {
		Name = "TutorialArrow",
		Size = Vector3.new(1, 1, 1),
		Transparency = 1,
		Anchored = true,
		CanCollide = false,
		CanQuery = false,
		CanTouch = false,
		Parent = pathFolder,
	})
	local arrowGui = new("BillboardGui", {
		Size = UDim2.fromOffset(90, 90),
		AlwaysOnTop = true,
		LightInfluence = 0,
		Enabled = false,
		Parent = arrowAt,
	})
	local arrowText = Instance.new("TextLabel")
	arrowText.Size = UDim2.fromScale(1, 1)
	arrowText.BackgroundTransparency = 1
	arrowText.Text = "⬇"
	arrowText.Font = Enum.Font.FredokaOne
	arrowText.TextScaled = true
	arrowText.TextColor3 = Color3.fromRGB(255, 210, 40)
	arrowText.Parent = arrowGui
	new("UIStroke", { Thickness = 5, Color = Color3.fromRGB(20, 20, 30), Parent = arrowText })
	local function hideTiles()
		for _, t in ipairs(tiles) do
			t.Decal.Transparency = 1
		end
		arrowGui.Enabled = false
	end
	local function pointTo(target)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not (target and root) then
			hideTiles()
			return
		end
		arrowGui.Enabled = true
		arrowAt.Position = target + Vector3.new(0, 9 + math.abs(math.sin(os.clock() * 4)) * 2.5, 0)
		local from = root.Position * Vector3.new(1, 0, 1)
		local flat = target * Vector3.new(1, 0, 1) - from
		local dist = flat.Magnitude
		if dist < 7 then
			hideTiles()
			return
		end
		local dir = flat.Unit
		local slide = (os.clock() * 5) % GAP -- the whole row creeps toward the target
		for i, t in ipairs(tiles) do
			local d = 3 + (i - 1) * GAP + slide
			if d > dist - 3 then
				t.Decal.Transparency = 1
			else
				local pos = from + dir * d
				pos = Vector3.new(pos.X, groundY(pos), pos.Z)
				-- (a Top decal's image top points along the part's +Z, so the part faces away from the target)
				t.Part.CFrame = CFrame.lookAt(pos, pos - dir)
				-- fade in near you, fade out near the target
				local fade = math.max(1 - (d - 3) / 3, 1 - (dist - 3 - d) / 4, 0)
				t.Decal.Transparency = math.clamp(0.15 + fade, 0.15, 1)
			end
		end
	end

	-- ---------------------------------------------------------------- what's going on
	local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
	local function myPen()
		return pens:FindFirstChild("Pen" .. tostring(player:GetAttribute("Pen")))
	end
	local function penCenter()
		local pen = myPen()
		return pen and pen:GetAttribute("Center")
	end
	local wasInPen = false
	local function inPen()
		local pen = myPen()
		local c = pen and pen:GetAttribute("Center")
		local sx = pen and (pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size"))
		local sz = pen and ((pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ")) or sx)
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not (c and sx and root) then
			return false
		end
		local rel = root.Position - c
		local m = wasInPen and 4 or 0
		wasInPen = math.abs(rel.X) < sx / 2 + m and math.abs(rel.Z) < sz / 2 + m
		return wasInPen
	end
	local function nearestMeadowEgg()
		local stages = workspace:FindFirstChild("Stages")
		local nests = stages and stages:FindFirstChild("Meadow") and stages.Meadow:FindFirstChild("Nests")
		local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local best, bd = nil, math.huge
		-- (caught? the egg you dropped lies on the ground for a while: "grab it again quick" - point at it first)
		local dropped = workspace:FindFirstChild("DroppedEggs")
		for _, m in ipairs(dropped and dropped:GetChildren() or {}) do
			if m:IsA("Model") then
				local p = m:GetPivot().Position
				local dist = root and (p - root.Position).Magnitude or 0
				if dist < bd then
					best, bd = p, dist
				end
			end
		end
		if best then
			return best
		end
		for _, n in ipairs(nests and nests:GetChildren() or {}) do
			if n:GetAttribute("HasEgg") then
				local p = n:GetPivot().Position
				local dist = root and (p - root.Position).Magnitude or 0
				if dist < bd then
					best, bd = p, dist
				end
			end
		end
		return best
	end
	local function eggsOwned()
		local n = 0
		for _, c in pairs(data and data.EggInv or {}) do
			n += c
		end
		return n
	end
	local function readyEgg()
		local now = os.time() + timeOffset
		for _, e in ipairs(data and data.PenEggs or {}) do
			if e.Ready <= now then
				return true
			end
		end
		return false
	end
	local function treadOpen()
		local pen = myPen()
		return pen ~= nil and pen:GetAttribute("TreadState") == "Open"
	end
	local function treadmill()
		local pen = myPen()
		local tm = pen and pen:FindFirstChild("Treadmill")
		local belt = tm and tm:FindFirstChild("Belt")
		return belt and belt.Position
	end

	-- ---------------------------------------------------------------- the step machine
	local step, shown, stepStart, petsAt, speedAt = 0, nil, 0, 0, 0
	local pendingStep, pendingSince = nil, 0
	local function setStep(n)
		if n == step then
			return
		end
		step, stepStart = n, os.clock()
		petsAt = data and #data.Pets or 0
		speedAt = player:GetAttribute("Speed") or 0
		if n == 9 then
			SoundFX.Play("Victory") -- "YOU DID IT!": the tutorial is finished (one sound only)
		elseif n > 1 then
			SoundFX.Play("Step")
		end
		StepEvent:FireServer(n)
	end
	local function show(t, l)
		counter.Text = step >= 1 and step <= 8 and ("STEP " .. step .. "/8") or ""
		if shown == t then
			return
		end
		shown = t
		title.Text, line.Text = t, l
		bandScale.Scale, lineScale.Scale = 0.6, 0.6 -- pop in
		TweenService:Create(bandScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		TweenService:Create(lineScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	end
	local function hide()
		tg.Enabled = false
		hideTiles()
		hand.Visible = false
	end

	-- the bouncing hand over a thing in the world; off-screen (e.g. the treadmill sign above the top edge when
	-- you stand in your pen) it waits at the screen edge, pointing the way
	local function handAt(pos)
		if not pos then
			return
		end
		local cam = workspace.CurrentCamera
		local v, on = cam:WorldToViewportPoint(pos)
		local vp = cam.ViewportSize
		local bob = math.abs(math.sin(os.clock() * 5)) * 10
		hand.Visible = true
		if on and v.Y > 70 and v.Y < vp.Y - 40 and v.X > 40 and v.X < vp.X - 40 then
			hand.Rotation = 180 -- (pointing down at it)
			hand.Position = UDim2.fromOffset(v.X, v.Y - 8 - bob) -- (the fingertip on it, under its floating label)
		else
			local x = math.clamp(v.X, 60, vp.X - 60)
			local y = math.clamp(v.Y, 90, vp.Y - 60)
			if v.Z < 0 then -- (behind the camera: flip to the other side)
				x, y = vp.X - x, vp.Y - 60
			end
			local dir = Vector2.new(v.X - x, v.Y - y)
			hand.Rotation = dir.Magnitude > 1 and math.deg(math.atan2(dir.X, -dir.Y)) or 0
			hand.Position = UDim2.fromOffset(x, y + (dir.Y < 0 and bob or -bob))
		end
	end

	local function tick()
		local saved = player:GetAttribute("Tutorial")
		if type(saved) ~= "number" or saved >= 99 or not data then
			hide()
			step = 0 -- (an admin restart starts over)
			return
		end
		if step == 0 then
			setStep(math.clamp(saved, 1, 9))
		end
		tg.Enabled = true
		-- (being chased: the game's own big "RUN!!" + disaster warning use that top line - the banner sat right on
		-- them; the step's line at the bottom still says what to do)
		band.Visible = player:GetAttribute("Chased") ~= true
		local carrying = (player:GetAttribute("CarryCount") or 0) > 0
		local penEggs, pets = #(data.PenEggs or {}), #(data.Pets or {})
		-- where you should be, from what you're doing. A change has to hold for a moment before it shows
		-- (the egg reaches your inventory a beat after you reach safety; walking along the pen edge etc.)
		local want = step
		if step == 1 and carrying then
			want = 2
		elseif step == 2 and not carrying then
			want = (eggsOwned() > 0 or penEggs > 0) and 3 or 1 -- caught: try again
		elseif step == 3 then
			if penEggs > 0 then
				want = 4
			elseif eggsOwned() == 0 and not carrying then
				want = 1
			end
		elseif step == 4 or step == 5 then
			if penEggs == 0 then
				want = pets > petsAt and (treadOpen() and 8 or 6) or (eggsOwned() > 0 and 3 or 1)
			elseif step == 4 and readyEgg() then
				want = 5
			end
		elseif step == 6 or step == 7 then
			if treadOpen() then
				want = 8
			else
				want = (data.Coins or 0) >= Config.TreadUnlockCost and 7 or 6
			end
		elseif step == 8 and (player:GetAttribute("Speed") or 0) >= speedAt + 10 then
			want = 9
		elseif step == 9 and os.clock() - stepStart > 5 then
			StepEvent:FireServer(99)
			player:SetAttribute("Tutorial", 99) -- (the server sets the same; hide right away)
			hide()
			return
		end
		if want ~= step then
			if want ~= pendingStep then
				pendingStep, pendingSince = want, os.clock()
			elseif os.clock() - pendingSince > (want < step and 1.5 or 0.35) then
				setStep(want)
				pendingStep = nil
			end
		else
			pendingStep = nil
		end
		-- what to show + where to point
		local s = STEPS[step]
		hand.Visible = false
		if step == 1 then
			show(s[1], s[2])
			pointTo(nearestMeadowEgg())
		elseif step == 2 then
			show(s[1], s[2])
			pointTo(penCenter())
		elseif step == 3 then
			if not selectedEgg then
				show(HOTBAR[1], HOTBAR[2])
				pointTo(nil)
				local bar = gui:FindFirstChild("Hotbar")
				local slot
				for _, c in ipairs(bar and bar:GetChildren() or {}) do
					if c:IsA("GuiObject") and c.Visible and (not slot or c.LayoutOrder < slot.LayoutOrder) then
						slot = c
					end
				end
				if slot then
					hand.Visible = true
					hand.Rotation = 180
					hand.Position = UDim2.fromOffset(
						slot.AbsolutePosition.X + slot.AbsoluteSize.X / 2,
						slot.AbsolutePosition.Y - 30 - math.abs(math.sin(os.clock() * 5)) * 10
					)
				end
			elseif not inPen() then
				show(INTO_PEN[1], INTO_PEN[2])
				pointTo(penCenter())
			else
				show(s[1], s[2])
				pointTo(nil)
				local c = penCenter()
				if c then
					local v, on = workspace.CurrentCamera:WorldToViewportPoint(c)
					if on then
						hand.Visible = true
						hand.Rotation = 0
						hand.Position = UDim2.fromOffset(v.X, v.Y + 20 + math.abs(math.sin(os.clock() * 5)) * 10)
					end
				end
			end
		elseif step == 4 or step == 5 then
			show(s[1], s[2])
			pointTo(not inPen() and penCenter() or nil)
		elseif step == 6 then
			show(s[1], s[2])
			local pad = myPen() and myPen():FindFirstChild("CollectPad", true)
			pointTo(pad and pad.Position)
			handAt(pad and pad.Position)
		elseif step == 7 then
			show(s[1], s[2])
			local us = myPen() and myPen():FindFirstChild("UnlockSign")
			pointTo(us and us.Position)
			handAt(us and us.Position)
		elseif step == 8 then
			show(s[1], s[2])
			pointTo(treadmill())
			handAt(treadmill())
		else
			show(s[1], s[2])
			pointTo(nil)
		end
	end
	RunService.RenderStepped:Connect(function()
		local ok, err = pcall(tick)
		if not ok then
			warn("tutorial: " .. tostring(err))
		end
	end)
end)();

-- =====================================================================
-- PHONES: big buttons instead of the small "press E" prompts
-- (Take, Hatch!, Steal, Upgrade...) right above the hotbar
-- =====================================================================
(function()
	-- (owner: off - phones use the same prompts as PC; Roblox makes them tappable)
	if true or not UserInputService.TouchEnabled then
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

-- =====================================================================
-- HUD v4 lives in HUD.client.luau (built new with the UI skill). The old HUD pieces are removed
-- from the screen here; their code above only feeds windows/badges now.
-- =====================================================================
for _, name in ipairs({ "HUD", "TopRight", "Menu", "PanelButtons", "NightTimer" }) do
	local old = gui:FindFirstChild(name)
	if old then
		old:Destroy()
	end
end

-- =====================================================================
-- FIRST NIGHT / FIRST RAID: a one-time card explaining what's happening (saved: Data.Tips)
-- =====================================================================
(function()
	local TipEvent = Remotes:WaitForChild("TipSeen", 20)
	if not TipEvent then
		return
	end
	local w = makeWindow("How It Works", "💡", PURPLE, UDim2.fromOffset(600, 330))
	local icon = label({
		Size = UDim2.new(1, 0, 0, 56),
		Text = "",
		TextSize = 48,
		Parent = w.Body,
	})
	local head = label({
		Size = UDim2.new(1, 0, 0, 40),
		Position = UDim2.fromOffset(0, 58),
		Text = "",
		TextColor3 = GOLD,
		Parent = w.Body,
	})
	-- the body starts under the title and fills the rest of the card: long text shrinks to fit
	-- (it used to be centred, so long text grew UP over the title)
	local body = label({
		Size = UDim2.new(1, -24, 1, -110),
		Position = UDim2.fromOffset(12, 104),
		Text = "",
		Font = BODY,
		TextScaled = true,
		TextWrapped = true,
		RichText = true,
		TextYAlignment = Enum.TextYAlignment.Top,
		Parent = w.Body,
	}, { new("UITextSizeConstraint", { MaxTextSize = 22, MinTextSize = 13 }) })
	local TIPS = {
		Night = {
			"🌙",
			"Night Falls!",
			"Every egg in the stages <b>resets</b> and everyone is sent home safe.\n"
				.. "Raids and forecasts pause until morning. Sometimes a <b>SECRET EGG</b> appears!",
		},
		Raid = {
			"⚔️",
			"A Raid Has Started!",
			"Press <b>GO</b> and hit it with your weapon! More <b>speed</b> + a better <b>Weapon Shop</b> weapon = more damage. Dodge its attacks!\n"
				.. "Fighters win cash, <b>Storm eggs</b> and maybe a <b>Raid Titan</b>. Beat the <b>Shadow King</b>: <b>KINGSLAYER</b>!",
		},
	}
	local shown = {}
	local function tip(key)
		if shown[key] or not data or (data.Tips and data.Tips[key]) then
			return false
		end
		local tut = player:GetAttribute("Tutorial")
		if type(tut) == "number" and tut < 99 then
			return false -- (not on top of the tutorial; next time)
		end
		-- (once per player, saved in Data.Tips. Studio tests never save, so there it would show every
		-- time: skip it there unless the tutorial is being tested - workspace attribute StudioTutorial)
		if RunService:IsStudio() and workspace:GetAttribute("StudioTutorial") ~= true then
			return false
		end
		shown[key] = true
		TipEvent:FireServer(key)
		local t = TIPS[key]
		icon.Text, head.Text, body.Text = t[1], t[2], t[3]
		if openWindow ~= "How It Works" then
			toggleWindow("How It Works")
		end
		-- (in the middle of the screen, like every window: the raid bar now sits right at the top)
		return true
	end
	local showing = nil
	local function closeIfShowing(key)
		-- (only if it's really still on screen: toggling a hidden card would OPEN it instead)
		local w = windows["How It Works"]
		if showing == key and openWindow == "How It Works" and w and w.Frame.Visible then
			toggleWindow("How It Works")
		elseif openWindow == "How It Works" and w and not w.Frame.Visible then
			openWindow = nil
		end
		showing = nil
	end
	local function tipShown(key)
		-- (only when THIS tip actually opened: an already-seen tip mustn't take over the card)
		if tip(key) and openWindow == "How It Works" then
			showing = key
		end
	end
	-- (the card closes itself when what it explains is over)
	GameState:GetAttributeChangedSignal("Night"):Connect(function()
		if GameState:GetAttribute("Night") == true then
			tipShown("Night")
		else
			closeIfShowing("Night")
		end
	end)
	GameState:GetAttributeChangedSignal("Raid"):Connect(function()
		if GameState:GetAttribute("Raid") then
			tipShown("Raid")
		else
			closeIfShowing("Raid")
		end
	end)
end)()

-- PRELOAD EVERY UI IMAGE: Roblox only downloads an image the first time it is drawn, so shop rows further down
-- (and windows not opened yet) showed up blank until you scrolled to them. Fetch them all in the background.
do
	local CP = game:GetService("ContentProvider")
	local done = {}
	local function preload()
		local gui = Players.LocalPlayer:FindFirstChildOfClass("PlayerGui")
		if not gui then
			return
		end
		local list = {}
		for _, d in ipairs(gui:GetDescendants()) do
			if (d:IsA("ImageLabel") or d:IsA("ImageButton")) and d.Image ~= "" and not done[d.Image] then
				done[d.Image] = true
				table.insert(list, d.Image)
			end
		end
		if #list > 0 then
			pcall(function()
				CP:PreloadAsync(list)
			end)
		end
	end
	task.delay(2, preload)
	task.delay(12, preload) -- (windows that build a little later)
end

-- =====================================================================
-- THE GRAND PORTAL, ALIVE (owner: "it seems so stiff like no animations it feels like im going into a single block
-- and not a portal"): a spinning VORTEX in front of its glow - three rings turning opposite ways, spiral arms, sparks
-- swirling into a pulsing core - drawn in your own game only; and a WHOOSH (camera punch, a purple flash, rushing wind)
-- when you step in and when it sends you off. (Shared.PortalWhoosh - the portal menu above calls it.)
-- =====================================================================
do
	local flash = new("Frame", {
		Name = "PortalFlash",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(170, 110, 255),
		BackgroundTransparency = 1,
		ZIndex = 50,
		Parent = gui,
	})
	local function whoosh()
		pcall(function()
			SoundFX.Play("ChargeRush")
		end)
		local cam = workspace.CurrentCamera
		local fov = cam.FieldOfView
		TweenService:Create(
			cam,
			TweenInfo.new(0.18, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{ FieldOfView = math.min(fov + 26, 110) }
		):Play()
		task.delay(0.18, function()
			TweenService
				:Create(
					cam,
					TweenInfo.new(0.45, Enum.EasingStyle.Back, Enum.EasingDirection.Out),
					{ FieldOfView = fov }
				)
				:Play()
		end)
		flash.BackgroundTransparency = 0.25
		TweenService:Create(flash, TweenInfo.new(0.55, Enum.EasingStyle.Quad), { BackgroundTransparency = 1 }):Play()
	end
	_G.SH_PortalWhoosh = whoosh
	-- using the portal: you're PULLED into the vortex - spinning, fading into it - then set back out in front of it
	-- (the menu opens meanwhile; picking a stage sends you off from there)
	local sucking = false
	local hiddenParts = nil
	function _G.SH_PortalReveal(sent)
		local parts = hiddenParts
		if not parts then
			return
		end
		hiddenParts = nil
		pcall(function()
			require(player.PlayerScripts:WaitForChild("PlayerModule", 2)):GetControls():Enable()
		end)
		if sent then
			task.wait(0.3) -- (the server's teleport lands first: you appear AT the stage)
		end
		whoosh()
		for k = 1, 10 do
			for _, q in ipairs(parts) do
				if q.Parent then
					q.LocalTransparencyModifier = 1 - k / 10
				end
			end
			task.wait(0.03)
		end
	end
	function _G.SH_PortalSuck(centre)
		-- (camera only - moving your character fought the physics + the anti-cheat): the camera DIVES into the vortex
		-- while you fade into it, then comes back as the menu opens
		local char = player.Character
		local cam = workspace.CurrentCamera
		if sucking or not char or not centre then
			return
		end
		sucking = true
		local parts = {}
		for _, q in ipairs(char:GetDescendants()) do
			if q:IsA("BasePart") or q:IsA("Decal") then
				table.insert(parts, q)
			end
		end
		local from = cam.CFrame
		local into = CFrame.lookAt((centre * CFrame.new(0, 0, -1.5)).Position, (centre * CFrame.new(0, 0, 6)).Position)
		cam.CameraType = Enum.CameraType.Scriptable
		local t0 = os.clock()
		while os.clock() - t0 < 0.45 do
			local u = (os.clock() - t0) / 0.45
			local e = u * u
			cam.CFrame = from:Lerp(into, e) -- (straight in - owner: "why does the animation turn")
			for _, q in ipairs(parts) do
				q.LocalTransparencyModifier = e
			end
			RunService.RenderStepped:Wait()
		end
		cam.CameraType = Enum.CameraType.Custom
		-- (owner: "shouldn't i dissapear when i press e") you stay GONE - inside the portal - while you pick a stage,
		-- and can't walk off; _G.SH_PortalReveal brings you back (at the stage's nests, or out in front if you close it)
		hiddenParts = parts
		pcall(function()
			require(player.PlayerScripts:WaitForChild("PlayerModule", 2)):GetControls():Disable()
		end)
		sucking = false
	end

	task.spawn(function()
		local folder = workspace:WaitForChild("RunPortals", 60)
		local portal = folder and folder:WaitForChild("GrandPortal", 30)
		local pad = portal and portal:WaitForChild("Pad", 30)
		if not pad then
			return
		end
		-- the portal's face: in front of the pad (its look direction = out toward the hub), up at the swirl's middle
		local centre = pad.CFrame * CFrame.new(0, 2.7, -1.3)
		_G.SH_PortalCentre = centre
		local vortex = Instance.new("Model")
		vortex.Name = "PortalVortex"
		local function bit(size, color, shape)
			local p = Instance.new("Part")
			p.Size = size
			p.Color = color
			p.Material = Enum.Material.Neon
			p.Shape = shape or Enum.PartType.Block
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
			p.Parent = vortex
			return p
		end
		local RINGS = {
			{ R = 4.4, N = 18, Speed = 0.9, Color = Color3.fromRGB(150, 90, 255), S = Vector3.new(1.4, 0.45, 0.3) },
			{ R = 3.1, N = 14, Speed = -1.5, Color = Color3.fromRGB(255, 255, 255), S = Vector3.new(1.1, 0.35, 0.3) },
			{ R = 1.9, N = 10, Speed = 2.4, Color = Color3.fromRGB(255, 216, 74), S = Vector3.new(0.8, 0.3, 0.3) },
		}
		local ringBits = {}
		for ri, rg in ipairs(RINGS) do
			for k = 1, rg.N do
				table.insert(
					ringBits,
					{ P = bit(rg.S, rg.Color), Ring = rg, A = k / rg.N * math.pi * 2, Depth = -ri * 0.15 }
				)
			end
		end
		local arms = {}
		for k = 1, 6 do
			table.insert(arms, {
				P = bit(
					Vector3.new(2.2, 0.3, 0.25),
					k % 2 == 0 and Color3.fromRGB(255, 255, 255) or Color3.fromRGB(200, 150, 255)
				),
				A = k / 6 * math.pi * 2,
			})
		end
		local core = bit(Vector3.one * 1.8, Color3.fromRGB(255, 255, 255), Enum.PartType.Ball)
		local sparks = {}
		for k = 1, 14 do
			table.insert(sparks, {
				P = bit(
					Vector3.one * 0.35,
					k % 3 == 0 and Color3.fromRGB(255, 216, 74) or Color3.fromRGB(220, 190, 255)
				),
				T = math.random(),
				A = math.random() * math.pi * 2,
			})
		end
		-- (owner: "still feels like im going into a block instead of portal") the flat glow becomes a see-through VEIL,
		-- and behind it a TUNNEL: rings shrinking away into the dark round a black core - so it has depth
		local glow = portal:FindFirstChild("GlowArch")
		if glow then
			glow.LocalTransparencyModifier = 0.55
		end
		local tunnel = {}
		for d = 1, 6 do
			local r = 4.4 - d * 0.55
			local col = Color3.fromRGB(150, 90, 255):Lerp(Color3.fromRGB(30, 10, 60), d / 6)
			for k = 1, 12 do
				table.insert(tunnel, {
					P = bit(Vector3.new(1.1, 0.35, 0.3), col),
					R = r,
					A = k / 12 * math.pi * 2,
					D = d * 1.1,
					Speed = (d % 2 == 0 and 1 or -1) * (0.6 + d * 0.25),
				})
			end
		end
		local hole = bit(Vector3.new(0.4, 5.4, 5.4), Color3.fromRGB(12, 4, 24), Enum.PartType.Cylinder)
		hole.Material = Enum.Material.SmoothPlastic
		vortex.Parent = workspace
		-- the 3D CHAINS + PADLOCK it wears while it's locked (owner: "u should actually make 3d chains and lock it
		-- up" - tools/claude_design/bosses/PortalLock.js -> SHMeshTemplates.Arch_PortalLock), placed in the arch's own
		-- design space like the arch itself (RunPortals: SPOT, AS 0.8, the meshes load turned half round)
		local wasOpen = nil
		local lockBits = {}
		local okAD, ArchData = pcall(function()
			return require(ReplicatedStorage:WaitForChild("ArchData", 5))
		end)
		local lockData = okAD and ArchData and ArchData.PortalLock
		local SHM = require(ReplicatedStorage:WaitForChild("SHMeshes"))
		local LAS = 0.8
		local F = pad.CFrame * CFrame.new(0, -9, 0) * CFrame.Angles(0, math.pi, 0) -- (the arch's ground spot, turned)
		if lockData then
			for nm, c in pairs(lockData) do
				local mp = SHM.get("Arch_PortalLock", nm)
				if mp then
					mp.Size *= LAS
					mp.CFrame = F * CFrame.new(-c.X * LAS, c.Y * LAS, -c.Z * LAS)
					mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
					mp:SetAttribute("Shown", mp.Transparency)
					mp.Transparency = 1
					mp.Parent = portal
					table.insert(lockBits, mp)
				end
			end
		end
		if #lockBits == 0 then -- (no lock model in the place: two plain bars)
			for _, r in ipairs({ 0.55, -0.55 }) do
				local c = Instance.new("Part")
				c.Name = "PortalChain"
				c.Size = Vector3.new(14, 1.3, 1.3)
				c.Color = Color3.fromRGB(120, 120, 132)
				c.Material = Enum.Material.Metal
				c.Anchored, c.CanCollide, c.CanQuery, c.CanTouch = true, false, false, false
				c.CFrame = centre * CFrame.new(0, -1.5, -0.6) * CFrame.Angles(0, 0, r)
				c:SetAttribute("Shown", 0)
				c.Transparency = 1
				c.Parent = portal
				table.insert(lockBits, c)
			end
		end
		-- the sign: a dark rounded panel with a gold edge, one clear line, right under the PORTALS title
		local signAnchor = Instance.new("Part")
		signAnchor.Name = "LockSignAnchor"
		signAnchor.Size = Vector3.one
		signAnchor.Transparency = 1
		signAnchor.Anchored, signAnchor.CanCollide, signAnchor.CanQuery, signAnchor.CanTouch = true, false, false, false
		signAnchor.CFrame = pad.CFrame * CFrame.new(0, 30.5, 0) -- (clear above the crown, under the PORTALS title)
		signAnchor.Parent = portal
		local lockSign = Instance.new("BillboardGui")
		lockSign.Size = UDim2.fromScale(17, 2.6)
		lockSign.MaxDistance = 140
		lockSign.LightInfluence = 0
		lockSign.Enabled = false
		local panel = Instance.new("Frame")
		panel.Size = UDim2.fromScale(1, 1)
		panel.BackgroundColor3 = Color3.fromRGB(26, 20, 40)
		panel.BackgroundTransparency = 0.1
		local pc = Instance.new("UICorner")
		pc.CornerRadius = UDim.new(1, 0)
		pc.Parent = panel
		local pst = Instance.new("UIStroke")
		pst.Color = Color3.fromRGB(232, 184, 58)
		pst.Thickness = 3
		pst.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
		pst.Parent = panel
		local ls = Instance.new("TextLabel")
		ls.Size = UDim2.new(1, -24, 1, -8)
		ls.Position = UDim2.fromOffset(12, 4)
		ls.BackgroundTransparency = 1
		ls.Font = Enum.Font.FredokaOne
		ls.TextScaled = true
		ls.TextColor3 = Color3.new(1, 1, 1)
		local ust = Config.StageIndex[Config.PortalUnlock]
		ls.Text = "🔒 Reach the " .. (ust and ust.Name or Config.PortalUnlock) .. " to unlock"
		local lstroke = Instance.new("UIStroke")
		lstroke.Thickness = 2
		lstroke.Parent = ls
		ls.Parent = panel
		panel.Parent = lockSign
		lockSign.Parent = signAnchor
		local list, cfs = {}, {}
		RunService.RenderStepped:Connect(function()
			local cam = workspace.CurrentCamera
			if (cam.CFrame.Position - centre.Position).Magnitude > 200 then
				return
			end
			-- (locked until you reach Config.PortalUnlock: dark, chained, no vortex)
			local open = data ~= nil
				and (
					(tonumber(data.Rebirths) or 0) >= 1 or (data.Reached and data.Reached[Config.PortalUnlock] == true)
				)
			if open ~= wasOpen then
				wasOpen = open
				vortex.Parent = open and workspace or nil
				for _, c in ipairs(lockBits) do
					c.Transparency = open and 1 or (c:GetAttribute("Shown") or 0)
				end
				lockSign.Enabled = not open
				if glow then
					-- (locked: the portal is OFF - an empty stone arch; a neon tint can't dim it, so it's hidden)
					glow.LocalTransparencyModifier = open and 0.55 or 1
				end
			end
			if not open then
				return
			end
			local t = os.clock()
			table.clear(list)
			table.clear(cfs)
			for _, b in ipairs(ringBits) do
				local a = b.A + t * b.Ring.Speed
				table.insert(list, b.P)
				table.insert(
					cfs,
					centre
						* CFrame.new(math.cos(a) * b.Ring.R, math.sin(a) * b.Ring.R * 1.15, b.Depth)
						* CFrame.Angles(0, 0, a + math.pi / 2)
				)
			end
			for _, b in ipairs(arms) do
				local a = b.A - t * 1.8
				table.insert(list, b.P)
				table.insert(cfs, centre * CFrame.Angles(0, 0, a) * CFrame.new(1.6, 0, -0.5) * CFrame.Angles(0, 0, 0.7))
			end
			-- sparks spiral INTO the core, then start again at the rim
			for _, s in ipairs(sparks) do
				local u = (s.T + t * 0.45) % 1
				local r = 5.2 * (1 - u)
				local a = s.A + u * 5
				table.insert(list, s.P)
				table.insert(cfs, centre * CFrame.new(math.cos(a) * r, math.sin(a) * r * 1.15, -0.6))
			end
			for _, b in ipairs(tunnel) do
				local a = b.A + t * b.Speed
				table.insert(list, b.P)
				table.insert(
					cfs,
					centre
						* CFrame.new(math.cos(a) * b.R, math.sin(a) * b.R * 1.15, b.D)
						* CFrame.Angles(0, 0, a + math.pi / 2)
				)
			end
			table.insert(list, hole)
			table.insert(cfs, centre * CFrame.new(0, 0, 7.2) * CFrame.Angles(0, math.pi / 2, 0))
			local pulse = 1 + 0.18 * math.sin(t * 5)
			core.Size = Vector3.one * 1.8 * pulse
			table.insert(list, core)
			table.insert(cfs, centre * CFrame.new(0, 0, -0.4))
			workspace:BulkMoveTo(list, cfs, Enum.BulkMoveMode.FireCFrameChanged)
		end)
	end)
end

-- =====================================================================
-- PORTAL MENU (GameServer > RunPortals: the one Grand Portal in the hub - owner: "One big portal + menu"): walk into
-- the portal and this opens - a card for every stage, numbered + in its own colour, showing its GUARDIAN with a couple
-- of its EGGS (a live 3D view - owner: "take a image of the desert guardian and its eggs and put it onto the card and
-- the recommended speed") and its recommended 👟 Speed. A stage you've reached is lit (tap: straight to its
-- guardian's nests); one you haven't is dark with a 🔒. The server checks everything again.
-- =====================================================================
task.spawn(function()
	local PortalEvent = Remotes:WaitForChild("RunPortal", 60)
	if not PortalEvent then
		return
	end
	local LOOK = {
		Desert = { "🏜️", Color3.fromRGB(227, 169, 72) },
		Frozen = { "❄️", Color3.fromRGB(88, 184, 240) },
		Volcano = { "🌋", Color3.fromRGB(255, 106, 42) },
		Storm = { "⛈️", Color3.fromRGB(78, 94, 216) },
		Cosmic = { "🌌", Color3.fromRGB(154, 90, 255) },
		Jungle = { "🌴", Color3.fromRGB(47, 162, 85) },
		Abyss = { "🌊", Color3.fromRGB(31, 134, 200) },
		Candy = { "🍬", Color3.fromRGB(255, 111, 180) },
		Crystal = { "💎", Color3.fromRGB(176, 122, 255) },
		Wasteland = { "☢️", Color3.fromRGB(140, 194, 42) },
		Shadow = { "🌑", Color3.fromRGB(106, 58, 184) },
	}
	local LOCKED = Color3.fromRGB(60, 56, 78)
	local w = makeWindow("Portals", "🌀", PURPLE, UDim2.fromOffset(820, 600))
	label({
		Size = UDim2.new(1, 0, 0, 26),
		Text = "Tap a stage you've reached - straight to its guardian's nests!",
		TextColor3 = Color3.fromRGB(200, 190, 230),
		NoStroke = true,
		Parent = w.Body,
	}, { new("UITextSizeConstraint", { MaxTextSize = 18 }) })
	local grid = new("ScrollingFrame", {
		Name = "Cards",
		Size = UDim2.new(1, 0, 1, -34),
		Position = UDim2.fromOffset(0, 34),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.Y,
		ScrollingDirection = Enum.ScrollingDirection.Y,
		ScrollBarThickness = 8,
		Parent = w.Body,
	}, {
		new("UIGridLayout", {
			CellSize = UDim2.new(0.25, -12, 0, 158),
			CellPadding = UDim2.fromOffset(14, 18),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		pad(12, 4, 14, 8),
	})
	local cards = {}
	local sentOff = false
	for i, st in ipairs(Config.Stages) do
		local look = LOOK[st.Key]
		if look then
			local key = st.Key
			local b = button3D({
				Size = UDim2.new(0, 100, 0, 158),
				Color = look[2],
				Text = "",
				Font = BODY,
				LayoutOrder = i,
				Radius = 16,
				Parent = grid,
				OnClick = function()
					if (player:GetAttribute("Speed") or 0) < (st.Speed or 0) then
						toast(
							"🔒 You need 👟 "
								.. F(Config.ShowSpeed(st.Speed or 0, player:GetAttribute("Rebirths")))
								.. " Speed for the "
								.. (st.Name or key)
								.. "!",
							"warn"
						)
					elseif data and data.Reached and data.Reached[key] then
						sentOff = true
						PortalEvent:FireServer(key)
						toggleWindow("Portals")
					else
						toast("🔒 Reach the " .. (st.Name or key) .. " first!", "warn")
					end
				end,
			})
			local face = b.Base:FindFirstChild("Face")
			-- the 3D view: the stage's guardian + two of its eggs (filled in when the menu first opens)
			local vp = new("ViewportFrame", {
				Name = "View",
				Size = UDim2.new(1, -12, 0, 92),
				Position = UDim2.fromOffset(6, 6),
				BackgroundColor3 = Color3.fromRGB(16, 12, 26),
				BackgroundTransparency = 0.35,
				Ambient = Color3.fromRGB(200, 200, 210),
				LightColor = Color3.fromRGB(255, 255, 255),
				LightDirection = Vector3.new(-0.4, -1, -0.6),
				ZIndex = 3,
				Parent = face,
			}, { corner(12) })
			local name = label({
				Size = UDim2.new(1, -10, 0, 22),
				Position = UDim2.fromOffset(5, 100),
				Text = look[1] .. " " .. (st.Name or key),
				ZIndex = 4,
				Parent = face,
			}, { new("UITextSizeConstraint", { MaxTextSize = 19 }) })
			local spd = label({
				Size = UDim2.new(1, -10, 0, 18),
				Position = UDim2.fromOffset(5, 123),
				Text = "👟 " .. F(Config.ShowSpeed(st.Speed or 0, player:GetAttribute("Rebirths"))) .. " Speed",
				TextColor3 = Color3.fromRGB(255, 240, 180),
				ZIndex = 4,
				Parent = face,
			}, { new("UITextSizeConstraint", { MaxTextSize = 15 }) })
			-- the stage's number in a white badge on its corner
			new("Frame", {
				Name = "Badge",
				Size = UDim2.fromOffset(28, 28),
				Position = UDim2.fromOffset(6, -10),
				BackgroundColor3 = WHITE,
				ZIndex = 6,
				Parent = b.Base,
			}, {
				round(),
				stroke(BLACK, 2),
				label({
					Size = UDim2.fromScale(1, 1),
					BackgroundTransparency = 1,
					Text = tostring(i),
					TextColor3 = Color3.fromRGB(23, 18, 31),
					NoStroke = true,
					ZIndex = 7,
				}, { new("UITextSizeConstraint", { MaxTextSize = 15 }) }),
			})
			local lockL = label({
				Size = UDim2.fromOffset(40, 40),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.new(0.5, 0, 0, 52),
				Text = "🔒",
				Visible = false,
				ZIndex = 5,
				Parent = face,
			}, { new("UITextSizeConstraint", { MaxTextSize = 34 }) })
			cards[key] = { B = b, Color = look[2], View = vp, Name = name, Lock = lockL, St = st, Speed = spd }
		end
	end
	-- fill a card's 3D view: a copy of the stage's nest guardian (BossClient NestGuardians) + two of its eggs, posed on
	-- a little stage, the camera in front of it
	local function fillView(c)
		if c.Filled then
			return
		end
		-- THE PHOTO (Config.GuardianIcons): always there - the live rig's pieces stream in late (or not at all) for far
		-- stages, which left the card empty. The 3D eggs still stand in front of it.
		local photo = Config.GuardianIcons and Config.GuardianIcons[c.St.Key]
		if photo then
			c.Filled = true
			-- (BEHIND the 3D view, same box: the view's eggs draw over it - inside the view it covered them)
			new("ImageLabel", {
				Name = "GuardianPhoto",
				Size = c.View.Size,
				AnchorPoint = c.View.AnchorPoint,
				Position = c.View.Position,
				BackgroundColor3 = c.View.BackgroundColor3, -- (the view's dark backing moves onto the photo)
				BackgroundTransparency = c.View.BackgroundTransparency,
				Image = photo,
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = c.View.ZIndex,
				Parent = c.View.Parent,
			}, { corner(12) })
			c.View.BackgroundTransparency = 1
			c.View.ZIndex += 1
			local world = Instance.new("WorldModel")
			world.Parent = c.View
			local eggKey = c.St.Egg
			local h = 10
			if eggKey then
				for k, sd in ipairs({ -1, 1 }) do
					local ok, egg = pcall(function()
						return EggVisual.Build(eggKey, k == 1 and "Medium" or "Small", 1)
					end)
					if ok and egg then
						local _, es = egg:GetBoundingBox()
						egg:ScaleTo(egg:GetScale() * (h * (k == 1 and 0.3 or 0.24)) / math.max(es.Y, 0.1))
						local _, es2 = egg:GetBoundingBox()
						egg:PivotTo(CFrame.new(sd * h * 0.62, es2.Y / 2, h * 0.3) * CFrame.Angles(0, sd * 0.4, 0))
						egg.Parent = world
					end
				end
			end
			local cam = Instance.new("Camera")
			cam.FieldOfView = 40
			cam.CFrame = CFrame.lookAt(Vector3.new(0, h * 0.5, h * 2.2), Vector3.new(0, h * 0.5, 0))
			cam.Parent = c.View
			c.View.CurrentCamera = cam
			return
		end
		local ng = workspace:FindFirstChild("NestGuardians")
		local rig = ng and ng:FindFirstChild("NestGuardian_" .. c.St.Key)
		if not rig then
			return
		end
		c.Filled = true
		local world = Instance.new("WorldModel")
		world.Parent = c.View
		local copy = rig:Clone()
		for _, d in ipairs(copy:GetDescendants()) do
			if d:IsA("Script") or d:IsA("LocalScript") or d:IsA("Highlight") then
				d:Destroy()
			elseif d:IsA("BasePart") and (d.Name == "Lids" or d.Name == "Gasp") then
				d.Transparency = 1
			end
		end
		local root = copy:FindFirstChild("Root")
		if root then
			copy.PrimaryPart = root
		end
		-- (the rigs' Root looks BACKWARDS: pivot it so the guardian's face is toward +Z, where the camera goes)
		copy:PivotTo(CFrame.new())
		copy.Parent = world
		-- (frame only its VISIBLE pieces - a rig's hidden root / parked bits sit far away and pushed the camera off)
		local lo, hi = Vector3.one * math.huge, -Vector3.one * math.huge
		for _, p in ipairs(copy:GetDescendants()) do
			if p:IsA("MeshPart") and p.Transparency < 1 then
				local e = p.Size / 2
				local c0 = p.Position
				lo = lo:Min(c0 - e)
				hi = hi:Max(c0 + e)
			end
		end
		if lo.X == math.huge then
			return
		end
		copy:TranslateBy(-Vector3.new((lo.X + hi.X) / 2, lo.Y, (lo.Z + hi.Z) / 2)) -- (its feet at the origin)
		local sz = hi - lo
		local cf = CFrame.new(0, sz.Y / 2, 0)
		local h = math.max(sz.Y, 1)
		-- two of its eggs in front of it, a third its size
		local eggKey = c.St.Egg
		if eggKey then
			for k, sd in ipairs({ -1, 1 }) do
				local ok, egg = pcall(function()
					return EggVisual.Build(eggKey, k == 1 and "Medium" or "Small", 1)
				end)
				if ok and egg then
					local _, es = egg:GetBoundingBox()
					egg:ScaleTo(egg:GetScale() * (h * (k == 1 and 0.26 or 0.2)) / math.max(es.Y, 0.1))
					local _, es2 = egg:GetBoundingBox()
					egg:PivotTo(
						CFrame.new(cf.X + sd * sz.X * 0.42, cf.Y - sz.Y / 2 + es2.Y / 2, cf.Z + sz.Z * 0.45)
							* CFrame.Angles(0, sd * 0.4, 0)
					)
					egg.Parent = world
				end
			end
		end
		local cam = Instance.new("Camera")
		cam.FieldOfView = 40
		local dist = math.max(h, sz.X * 0.9) * 1.55
		local look = cf.Position + Vector3.new(0, -h * 0.05, 0)
		cam.CFrame = CFrame.lookAt(look + Vector3.new(dist * 0.25, h * 0.12, dist), look)
		cam.Parent = c.View
		c.View.CurrentCamera = cam
	end
	-- the menu closes: you come back out (at the stage you picked, or in front of the portal)
	w.Frame:GetPropertyChangedSignal("Visible"):Connect(function()
		if not w.Frame.Visible and _G.SH_PortalReveal then
			local sent = sentOff
			sentOff = false
			task.spawn(_G.SH_PortalReveal, sent)
		end
	end)
	local function refresh()
		local reached = data and data.Reached or {}
		for key, c in pairs(cards) do
			fillView(c)
			local slow = (player:GetAttribute("Speed") or 0) < (c.St.Speed or 0)
			local open = reached[key] == true and not slow -- (and fast enough - the speed gates)
			c.B.SetColor(open and c.Color or LOCKED)
			c.View.ImageColor3 = open and Color3.new(1, 1, 1) or Color3.fromRGB(105, 105, 125)
			c.Lock.Visible = not open
			if c.Speed then -- (your rebirths raise it: redrawn every time the menu refreshes)
				c.Speed.Text = "👟 "
					.. F(Config.ShowSpeed(c.St.Speed or 0, player:GetAttribute("Rebirths")))
					.. " Speed"
			end
		end
	end
	PortalEvent.OnClientEvent:Connect(function(kind)
		if kind == "Open" then
			if _G.SH_PortalWhoosh then
				_G.SH_PortalWhoosh() -- (stepping in: the whoosh)
			end
			if _G.SH_PortalSuck and _G.SH_PortalCentre then
				task.spawn(_G.SH_PortalSuck, _G.SH_PortalCentre)
				task.wait(0.4)
			end
			refresh()
			if not w.Frame.Visible then
				toggleWindow("Portals")
			end
		end
	end)
end)

-- =====================================================================
-- STAGE BAR v3 (owner: "u should add a little stage bar u can see where people are and how far they are through the
-- stage" -> v2 "still not liking it" -> "Simple slim line"): a thin clean line across the top, a small dot + number
-- at each stage, the part behind you filled in gold, and every player as a small headshot riding on it (you: a bit
-- bigger, gold ring). Positions come from the server (RunZ, twice a second - GameServer RunPortals).
-- =====================================================================
task.spawn(function()
	local stages = {}
	for _, st in ipairs(Config.Stages) do
		if st.Z0 and st.Z1 then
			table.insert(stages, st)
		end
	end
	local N = #stages
	if N == 0 then
		return
	end
	local W = 760 -- (wide enough for a stage NAME under each stretch)
	local holder = new("Frame", {
		Name = "StageBar",
		Size = UDim2.fromOffset(W, 50),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 10),
		BackgroundTransparency = 1,
		Parent = gui,
	})
	-- (owner 2026-10-29, phone screenshot: the bar ran under Roblox's menu buttons top-left. On touch screens it sits
	-- just under Roblox's top bar instead)
	if UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled then
		local GuiService = game:GetService("GuiService")
		local function place()
			local y = (GuiService.TopbarInset.Max.Y + 2) / math.max(uiScale.Scale, 0.01)
			holder.Position = UDim2.new(0.5, 0, 0, math.max(10, y))
		end
		place()
		GuiService:GetPropertyChangedSignal("TopbarInset"):Connect(place)
		uiScale:GetPropertyChangedSignal("Scale"):Connect(place)
	end
	local LINE_Y = 30
	local line = new("Frame", {
		Name = "Line",
		Size = UDim2.new(1, 0, 0, 6),
		Position = UDim2.fromOffset(0, LINE_Y),
		BackgroundColor3 = Color3.fromRGB(20, 16, 30),
		BackgroundTransparency = 0.25,
		Parent = holder,
	}, { round(), stroke(WHITE, 1.5, 0.5) })
	local fill = new("Frame", {
		Name = "Fill",
		Size = UDim2.new(0, 0, 1, 0),
		BackgroundColor3 = GOLD,
		Parent = line,
	}, { round() })
	local dots = {}
	for i = 0, N do -- a dot at every stage boundary, the stage's number under the middle of each stretch
		dots[i] = new("Frame", {
			Size = UDim2.fromOffset(8, 8),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(i / N, 0, 0, LINE_Y + 3),
			BackgroundColor3 = WHITE,
			ZIndex = 2,
			Parent = holder,
		}, { round(), stroke(BLACK, 1.5) })
		if i > 0 then
			label({ -- (owner: "put the stage name instead of 1,2,3")
				Size = UDim2.new(1 / N, -4, 0, 14),
				AnchorPoint = Vector2.new(0.5, 0),
				Position = UDim2.new((i - 0.5) / N, 0, 0, LINE_Y + 8),
				Text = string.upper(stages[i].Key),
				TextColor3 = Color3.fromRGB(230, 230, 240),
				Parent = holder,
			}, { new("UITextSizeConstraint", { MaxTextSize = 12 }) })
		end
	end
	-- where a z sits on the line (0 = the hub, 1 = Shadow's far end): each stage gets an equal share
	local function frac(z)
		if z >= stages[1].Z0 then
			return 0
		end
		for i, st in ipairs(stages) do
			if z <= st.Z0 and z >= st.Z1 then
				return (i - 1 + (st.Z0 - z) / math.max(st.Z0 - st.Z1, 1)) / N
			end
		end
		return 1
	end
	local heads = {}
	local function headFor(plr)
		if heads[plr] then
			return heads[plr]
		end
		local me = plr == player
		local size = me and 24 or 18
		local img = new("ImageLabel", {
			Name = plr.Name,
			Size = UDim2.fromOffset(size, size),
			AnchorPoint = Vector2.new(0.5, 1),
			BackgroundColor3 = Color3.fromRGB(40, 32, 60),
			ZIndex = me and 5 or 4,
			Parent = holder,
		}, { round(), stroke(me and GOLD or WHITE, me and 2.5 or 1.5) })
		task.spawn(function()
			local ok, im = pcall(function()
				return Players:GetUserThumbnailAsync(
					plr.UserId,
					Enum.ThumbnailType.HeadShot,
					Enum.ThumbnailSize.Size48x48
				)
			end)
			if ok and img.Parent then
				img.Image = im
			end
		end)
		heads[plr] = { Img = img, F = 0 }
		return heads[plr]
	end
	Players.PlayerRemoving:Connect(function(plr)
		if heads[plr] then
			heads[plr].Img:Destroy()
			heads[plr] = nil
		end
	end)
	RunService.RenderStepped:Connect(function(dt)
		-- (owner: "show it everywhere but the pen": hidden only while you're standing inside a pen)
		local me = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local inPen = false
		local pens = me and workspace:FindFirstChild("Hub") and workspace.Hub:FindFirstChild("Pens")
		for _, pen in ipairs(pens and pens:GetChildren() or {}) do
			local c = pen:GetAttribute("Center")
			local sx = pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size")
			local sz = pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ") or sx
			if c and sx then
				local rel = me.Position - c
				if math.abs(rel.X) < sx / 2 + 2 and math.abs(rel.Z) < sz / 2 + 2 then
					inPen = true
					break
				end
			end
		end
		-- (and in a boss fight: the boss's health bar sits right where the stage bar is - they overlapped)
		holder.Visible = me ~= nil and not inPen and not player:GetAttribute("InBoss")
		if not holder.Visible then
			return
		end
		local myF = 0
		for _, plr in ipairs(Players:GetPlayers()) do
			local z
			if plr == player then
				local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
				z = r and r.Position.Z -- (yours: live)
			end
			z = z or plr:GetAttribute("RunZ")
			if z then
				local h = headFor(plr)
				h.F += (frac(z) - h.F) * math.min(1, dt * 6) -- (slides, no jumps)
				h.Img.Position = UDim2.new(h.F, 0, 0, LINE_Y - 2)
				if plr == player then
					myF = h.F
				end
			end
		end
		fill.Size = UDim2.new(myF, 0, 1, 0)
		for i = 0, N do
			dots[i].BackgroundColor3 = i / N <= myF + 1e-4 and GOLD or WHITE
		end
	end)
end)

-- =====================================================================
-- SPEED GATES (owner: "u should need 900 speed to go to the next stage right untill u reach 900 u cant go in"): a
-- glowing force-field barrier across every stage's entrance (after the first), "🔒 Need 👟 900 Speed" on both sides.
-- RED + solid while you're too slow - you bump into it; GREEN + open once you have the speed. Your own game only
-- (everyone sees their own); the server catches anyone slipping past (GameServer RunPortals). Pass Borders = open.
-- =====================================================================
task.spawn(function()
	local folder = Instance.new("Folder")
	folder.Name = "SpeedGates"
	folder.Parent = workspace
	local gates = {}
	for i, st in ipairs(Config.Stages) do
		if i > 1 and st.Z0 and st.Speed then
			local wall = Instance.new("Part")
			wall.Name = "Gate_" .. st.Key
			wall.Size = Vector3.new(256, 44, 1)
			wall.CFrame = CFrame.new(0, 22, st.Z0 - 1)
			wall.Material = Enum.Material.Neon -- (owner: "make the wall more red" - the old ForceField read as "floating water")
			wall.Anchored, wall.CanQuery, wall.CanTouch, wall.CastShadow = true, false, false, false
			wall.Parent = folder
			local labels = {}
			for _, face in ipairs({ Enum.NormalId.Front, Enum.NormalId.Back }) do
				local sg = Instance.new("SurfaceGui")
				sg.Face = face
				sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
				sg.PixelsPerStud = 10
				sg.LightInfluence = 0
				sg.AlwaysOnTop = false
				local l = Instance.new("TextLabel")
				l.Size = UDim2.new(0, 900, 0, 120)
				l.AnchorPoint = Vector2.new(0.5, 0.5)
				l.Position = UDim2.fromScale(0.5, 0.62)
				l.BackgroundTransparency = 1
				l.Font = Enum.Font.FredokaOne
				l.TextScaled = true
				l.TextColor3 = Color3.new(1, 1, 1)
				l.Text = "🔒 Need 👟 " .. F(Config.ShowSpeed(st.Speed, player:GetAttribute("Rebirths"))) .. " Speed"
				local ls = Instance.new("UIStroke")
				ls.Thickness = 6
				ls.Parent = l
				l.Parent = sg
				sg.Parent = wall
				table.insert(labels, l)
			end
			gates[i] = { Wall = wall, St = st, Labels = labels, Open = nil }
		end
	end
	while true do
		local speed = player:GetAttribute("Speed") or 0
		local pass = player:GetAttribute("PassBorders") == true
		local r = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		local areaMax = player:GetAttribute("AreaMax") or 99
		for _, g in pairs(gates) do
			-- (REBIRTH v3: after a rebirth you also need a pet from the area before - the server's AreaMax)
			local needPet = speed >= g.St.Speed and g.St.Index > areaMax
			local open = pass or (speed >= g.St.Speed and g.St.Index <= areaMax)
			-- (solid only from the OUTSIDE: someone already in the stage can always run back out)
			g.Wall.CanCollide = not open and (r == nil or r.Position.Z > g.St.Z0 - 1)
			-- (redrawn when you rebirth too: its sign kept the old number - owner "I HAVE 218K SPEED AND IT SAYS I
			-- NEED 170K" - after 1 rebirth it really needs 340K)
			local rb = player:GetAttribute("Rebirths") or 0
			-- (owner 2026-10-30: "hide the need 840k speed show it after beating the volcano guardian": a stage behind
			-- a boss gate shows its speed wall only once you've beaten that boss - till then the gate says it all)
			local boss = Config.BossByGate[g.St.Key]
			local behindBoss = boss ~= nil and player:GetAttribute("Boss_" .. boss.Key) ~= true and not pass
			if open ~= g.Open or rb ~= g.Rb or behindBoss ~= g.Behind or needPet ~= g.NeedPet then
				g.Open = open
				g.Rb = rb
				g.Behind = behindBoss
				g.NeedPet = needPet
				g.Wall.Color = Color3.fromRGB(255, 30, 30)
				g.Wall.Transparency = (open or behindBoss) and 1 or 0.55 -- (owner: "if you have unlocked the speed gate it should dissapear")
				local shown = F(Config.ShowSpeed(g.St.Speed, player:GetAttribute("Rebirths")))
				for _, l in ipairs(g.Labels) do
					l.Parent.Enabled = not open and not behindBoss
					local prev = Config.Stages[g.St.Index - 1]
					l.Text = open and ("✓ 👟 " .. shown .. " Speed")
						or (needPet and prev and ("🔒 Need a " .. prev.Name .. " pet"))
						or ("🔒 Need 👟 " .. shown .. " Speed")
					l.TextColor3 = open and Color3.fromRGB(200, 255, 200) or Color3.new(1, 1, 1)
				end
			end
		end
		task.wait(0.25)
	end
end)

-- =====================================================================
-- GEAR (Config.Gear - Brian's idea, the Volcano pilot): the GEAR window (HUD "Gear" pill) = your 3 slots (Weapon /
-- Armor / Charm) on the left, the pieces you own for the picked slot on the right (Wear / Upgrade with shards), and
-- the BOX OPENING card when a banked gear box opens. (Armor + charm art = emoji placeholders until the owner OKs the
-- concepts; weapons use their Gear Shop photos.)
-- =====================================================================
task.spawn(function()
	local GearFn = Remotes:WaitForChild("Gear", 30)
	local GearEvent = Remotes:WaitForChild("GearEvent", 30)
	local EV = require(ReplicatedStorage:WaitForChild("EggVisual"))
	if not GearFn or not GearEvent then
		return
	end
	local G = Config.Gear
	local ORANGE = Color3.fromRGB(255, 120, 30)
	local SHARD = "🔶"
	local EMOJI = {
		EmberVest = "🦺",
		CinderPlate = "🛡️",
		MagmaMail = "🧥",
		InfernoArmor = "🔥",
		MagmaCrown = "👑",
		CoalCharm = "🌑", -- (🪨 / 🪶 are too new: Roblox draws an empty box)
		EmberCharm = "✨",
		PhoenixFeather = "🕊️",
		HeartOfMagma = "💖",
	}
	local state = { Items = {}, Weapon = "Bat", Armor = "", Charm = "", Shards = 0, SinceEpic = 0, SinceLeg = 0 }
	local picked = "Weapon"

	local function rarityColor(r)
		return G.RarityColor[r] or G.RarityColor.Common
	end
	local function pct(v)
		return tostring(math.floor(v * 100 + 0.5)) .. "%"
	end
	-- what a piece does, in words
	local function statText(key, plus)
		local info = Config.GearInfo(key)
		if not info then
			return ""
		end
		if info.Slot == "Weapon" then
			local dmg = (info.Weapon.Damage or 1) * Config.GearWeaponMult(plus)
			local st = Config.SwingStyles[info.Weapon.Swing or "Bat"]
			return "x"
				.. tostring(math.floor(dmg * 100 + 0.5) / 100)
				.. " dmg"
				.. (st and st.Name and (" • " .. st.Name) or "")
		elseif info.Slot == "Armor" then
			return "-" .. pct(Config.GearArmorReduce(key, plus)) .. " boss damage"
		end
		local eff, v = Config.GearCharmValue(key, plus)
		if eff == "PetDmg" then
			return "+" .. pct(v) .. " pet damage"
		elseif eff == "WeaponDmg" then
			return "+" .. pct(v) .. " weapon damage"
		elseif eff == "Heal" then
			return "+" .. tostring(math.floor(v * 10 + 0.5) / 10) .. " HP every hit"
		elseif eff == "StunDmg" then
			return "+" .. pct(v) .. " on a stunned boss"
		end
		return ""
	end
	-- the piece's picture: a weapon's photo, else its emoji
	local function art(key, parent, size)
		local wpn = Config.WeaponByKey[key]
		local wArt = wpn and ((Config.WeaponCardArt and Config.WeaponCardArt[key]) or wpn.Icon)
		if wArt then
			return new("ImageLabel", {
				Name = "Art",
				Size = size,
				BackgroundTransparency = 1,
				Image = wArt,
				ScaleType = Enum.ScaleType.Fit,
				Parent = parent,
			})
		end
		local it = G.Items[key]
		if it and it.Icon then -- (its Claude Design photo: tools/claude_design armor/charms -> icon_render)
			return new("ImageLabel", {
				Name = "Art",
				Size = size,
				BackgroundTransparency = 1,
				Image = it.Icon,
				ScaleType = Enum.ScaleType.Fit,
				Parent = parent,
			})
		end
		return label({
			Name = "Art",
			Size = size,
			Text = EMOJI[key] or "❔",
			Font = Enum.Font.GothamBold,
			NoStroke = true,
			Parent = parent,
		})
	end

	-- ===================== THE WINDOW (UI v2: the Gear Shop's look - owner: "gear ui doesn't match") ==========
	-- Side tabs on the RIGHT (Weapons / Armor / Charms, like the Index + Store), a header row (🔶 shards chip + the
	-- pity line), then a row of the Gear Shop's CARDS: shadow + rarity gradient face + studs + rays + gloss, name,
	-- rarity, the piece's photo (bobbing + a shine sweep), a dark stat strip, and the chunky buttons (Wear | ⬆ shards).
	local GREEN_BTN, GREY_BTN, ORANGE_BTN = UIKit.GREEN, Color3.fromRGB(110, 115, 135), Color3.fromRGB(255, 160, 30)
	local CARD_W, CARD_H = 250, 372
	local w = makeWindow("Gear", "⚔️", ORANGE, UDim2.fromOffset(900, 540))
	local header = new("Frame", {
		Name = "Header",
		Size = UDim2.new(1, 0, 0, 44),
		BackgroundTransparency = 1,
		Parent = w.Body,
	})
	local pityText = label({
		Name = "Pity",
		Size = UDim2.new(1, -250, 0, 26),
		Position = UDim2.fromOffset(4, 9),
		Text = "",
		TextColor3 = Color3.fromRGB(235, 235, 245),
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = header,
	})
	-- the shards chip (depth stack: shadow, gradient face, gloss, one outline)
	local chip = new("Frame", {
		Name = "Shards",
		Size = UDim2.fromOffset(230, 40),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, 0, 0, 0),
		BackgroundColor3 = darken(ORANGE, 0.55):Lerp(Color3.fromRGB(20, 30, 90), 0.25),
		Parent = header,
	}, { corner(12) })
	local chipFace = new("Frame", {
		Name = "Face",
		Size = UDim2.new(1, 0, 1, -4),
		BackgroundColor3 = WHITE,
		Parent = chip,
	}, {
		corner(12),
		stroke(UIKit.INK, 3),
		new("UIGradient", { Rotation = 90, Color = ColorSequence.new(lighten(ORANGE, 0.25), darken(ORANGE, 0.15)) }),
	})
	new("Frame", {
		Name = "Gloss",
		Size = UDim2.new(1, -14, 0, 5),
		Position = UDim2.fromOffset(7, 3),
		BackgroundColor3 = WHITE,
		BackgroundTransparency = 0.45,
		BorderSizePixel = 0,
		Parent = chipFace,
	}, { corner(3) })
	local shardText = label({
		Size = UDim2.new(1, -16, 1, -8),
		Position = UDim2.fromOffset(8, 4),
		Text = SHARD .. " 0 Shards",
		Parent = chipFace,
	})
	local scroll = new("ScrollingFrame", {
		Name = "Cards",
		Size = UDim2.new(1, 0, 1, -52),
		Position = UDim2.fromOffset(0, 52),
		BackgroundTransparency = 1,
		BorderSizePixel = 0,
		CanvasSize = UDim2.new(),
		AutomaticCanvasSize = Enum.AutomaticSize.X,
		ScrollingDirection = Enum.ScrollingDirection.X,
		ScrollBarThickness = 6,
		ScrollBarImageColor3 = Color3.fromRGB(210, 210, 230),
		Parent = w.Body,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			Padding = UDim.new(0, 14),
			VerticalAlignment = Enum.VerticalAlignment.Top,
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
		pad(4, 6, 6, 14),
	})
	local empty = label({
		Name = "Empty",
		Size = UDim2.new(1, -40, 0, 70),
		Position = UDim2.fromOffset(20, 170),
		Text = "Nothing here yet - grab the glowing Lava Gear Boxes in the Volcano nests and bank them! 📦",
		TextWrapped = true,
		TextColor3 = Color3.fromRGB(235, 235, 245),
		Visible = false,
		Parent = w.Body,
	})

	-- ONE CARD (the window's cards + the box reveal use the same one). Returns { Holder, Card, Edge, Scale }
	local function gearCard(parent, key, plus, order, scale)
		local info = Config.GearInfo(key) or { Name = tostring(key), Rarity = "Common", Slot = "" }
		local rc = rarityColor(info.Rarity)
		local holder = new("Frame", {
			Name = key,
			Size = UDim2.fromOffset(CARD_W, CARD_H + 5),
			BackgroundTransparency = 1,
			LayoutOrder = order or 0,
			Parent = parent,
		})
		local sc = new("UIScale", { Scale = scale or 1, Parent = holder })
		new("Frame", {
			Name = "Shadow",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			Position = UDim2.fromOffset(0, 5),
			BackgroundColor3 = darken(rc, 0.6):Lerp(Color3.fromRGB(20, 30, 90), 0.25),
			Parent = holder,
		}, { corner(14) })
		local card = new("Frame", {
			Name = "Card",
			Size = UDim2.fromOffset(CARD_W, CARD_H),
			BackgroundColor3 = WHITE,
			ClipsDescendants = true,
			Parent = holder,
		}, {
			corner(14),
			new("UIGradient", { Rotation = 90, Color = ColorSequence.new(lighten(rc, 0.72), lighten(rc, 0.12)) }),
		})
		local edge = stroke(UIKit.INK, 3)
		edge.Parent = card
		UIKit.studs(card, 0.88, 18)
		UIKit.rays(card, UDim2.fromOffset(CARD_W / 2, 168), 1.05, WHITE, 1).ImageTransparency = 0.3
		new("Frame", {
			Name = "Gloss",
			Size = UDim2.new(1, -16, 0, 6),
			Position = UDim2.fromOffset(8, 4),
			BackgroundColor3 = WHITE,
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			ZIndex = 2,
			Parent = card,
		}, { corner(3) })
		label({
			Name = "ItemName",
			Size = UDim2.new(1, -16, 0, 34),
			Position = UDim2.fromOffset(8, 10),
			Text = info.Name .. ((plus or 0) > 0 and (" +" .. plus) or ""),
			ZIndex = 5,
			Parent = card,
		})
		label({
			Name = "Rarity",
			Size = UDim2.new(1, -40, 0, 22),
			Position = UDim2.fromOffset(20, 44),
			Text = info.Rarity .. " " .. (info.Slot or ""),
			TextColor3 = rc,
			ZIndex = 5,
			Parent = card,
		})
		local artF = new("Frame", {
			Name = "ArtBox",
			Size = UDim2.fromOffset(196, 196),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(CARD_W / 2, 168),
			BackgroundTransparency = 1,
			ZIndex = 3,
			Parent = card,
		})
		local a = art(key, artF, UDim2.fromScale(1, 1))
		a.ZIndex = 3
		UIKit.bob(artF, 4, 2, order or 0)
		UIKit.shine(card, 5, 4, (order or 0) * 0.7)
		local strip = new("Frame", {
			Name = "Stat",
			Size = UDim2.new(1, -24, 0, 40),
			Position = UDim2.new(0, 12, 1, -116),
			BackgroundColor3 = BLACK,
			BackgroundTransparency = 0.5,
			ZIndex = 5,
			Parent = card,
		}, { corner(6), stroke(UIKit.INK, 2) })
		label({
			Size = UDim2.new(1, -16, 1, -10),
			Position = UDim2.fromOffset(8, 5),
			Text = statText(key, plus or 0),
			TextColor3 = Color3.fromRGB(120, 230, 255),
			ZIndex = 6,
			Parent = strip,
		})
		card.MouseEnter:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = (scale or 1) * 1.04 }):Play()
		end)
		card.MouseLeave:Connect(function()
			TweenService:Create(sc, TweenInfo.new(0.15), { Scale = scale or 1 }):Play()
		end)
		return { Holder = holder, Card = card, Edge = edge, Scale = sc }
	end

	local function act(action, key)
		local ok, s = pcall(function()
			return GearFn:InvokeServer(action, key)
		end)
		if ok and type(s) == "table" then
			state = s
		end
	end
	local function wornIn(slot)
		if slot == "Weapon" then
			return state.Weapon or "Bat"
		end
		local k = state[slot]
		return (k and k ~= "") and k or nil
	end

	local redraw
	-- (the tabs: model photos in one matching style - the Lava Sword, the Inferno Armor, the Heart of Magma - each with
	-- the painted icons' thick dark outline + drop shadow; Models/GearTabs, uploaded as the group)
	local TAB_ICON = {
		Weapon = "rbxassetid://120646573557358",
		Armor = "rbxassetid://117629842626677",
		Charm = "rbxassetid://123018128046028",
	}
	for i, slot in ipairs(G.Slots) do
		w.AddTab(slot, TAB_ICON[slot], slot == "Armor" and "Armor" or (slot .. "s"), i, function()
			picked = slot
			redraw()
		end)
	end
	w.SelectTab(picked)
	local BTN_Y, BTN_H = -66, 54
	redraw = function()
		shardText.Text = SHARD .. " " .. tostring(state.Shards or 0) .. " Shards"
		pityText.Text = "📦 Epic in "
			.. math.max(1, G.Pity.Epic - (state.SinceEpic or 0))
			.. " boxes  •  Legendary in "
			.. math.max(1, G.Pity.Legendary - (state.SinceLeg or 0))
		for _, ch in ipairs(scroll:GetChildren()) do
			if ch:IsA("GuiObject") then
				ch:Destroy()
			end
		end
		local list = {}
		for _, it in ipairs(state.Items or {}) do
			local info = Config.GearInfo(it.Key)
			if info and info.Slot == picked then
				table.insert(list, { Key = it.Key, Plus = it.Plus or 0, Info = info })
			end
		end
		local ORDER = { Common = 1, Rare = 2, Epic = 3, Legendary = 4, Exclusive = 5 }
		local worn = wornIn(picked)
		table.sort(list, function(a, b)
			if (a.Key == worn) ~= (b.Key == worn) then
				return a.Key == worn -- (what you wear comes first)
			end
			local ra, rb = ORDER[a.Info.Rarity] or 0, ORDER[b.Info.Rarity] or 0
			if ra ~= rb then
				return ra > rb
			end
			return a.Key < b.Key
		end)
		empty.Visible = #list == 0
		for i, it in ipairs(list) do
			local c = gearCard(scroll, it.Key, it.Plus, i)
			local isWorn = worn == it.Key
			if isWorn then
				c.Edge.Color = Color3.fromRGB(120, 255, 90) -- (the one you wear: a green edge + tag)
				c.Edge.Thickness = 4
			end
			button3D({
				Name = "Wear",
				Size = UDim2.new(0.5, -15, 0, BTN_H),
				Position = UDim2.new(0, 12, 1, BTN_Y),
				Color = isWorn and GREY_BTN or GREEN_BTN,
				Text = isWorn and (picked == "Weapon" and "In Hand" or "Worn") or "Wear",
				ZIndex = 6,
				NoTilt = true,
				Parent = c.Card,
				OnClick = function()
					if isWorn then
						if picked ~= "Weapon" then
							act("Unequip", picked)
						end
					else
						act("Equip", it.Key)
						SoundFX.Play("Reward")
					end
					redraw()
				end,
			})
			local cost = Config.GearUpgradeCost(it.Plus)
			button3D({
				Name = "Upgrade",
				Size = UDim2.new(0.5, -15, 0, BTN_H),
				Position = UDim2.new(0.5, 3, 1, BTN_Y),
				Color = (cost and (state.Shards or 0) >= cost) and ORANGE_BTN or GREY_BTN,
				Text = cost and ("⬆" .. SHARD .. cost) or "MAX",
				ZIndex = 6,
				NoTilt = true,
				Parent = c.Card,
				OnClick = function()
					if cost then
						act("Upgrade", it.Key)
						redraw()
					end
				end,
			})
		end
	end
	refreshers["Gear"] = function()
		act("Get")
		w.SelectTab(picked)
		redraw()
	end
	redraw()

	-- ===================== THE BOX OPENING =====================
	-- the box shakes harder and harder, a flash in the rarity colour, then the SAME card as the window pops in big
	local overlay = new("Frame", {
		Name = "GearBoxOpen",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(10, 6, 4),
		BackgroundTransparency = 1,
		Visible = false,
		ZIndex = 50,
		Parent = gui,
	})
	local queue, showing = {}, false
	local function showNext()
		if showing or #queue == 0 then
			return
		end
		showing = true
		local res = table.remove(queue, 1)
		local rc = rarityColor(res.Rarity)
		for _, ch in ipairs(overlay:GetChildren()) do
			ch:Destroy()
		end
		overlay.Visible = true
		overlay.BackgroundTransparency = 1
		TweenService:Create(overlay, TweenInfo.new(0.25), { BackgroundTransparency = 0.35 }):Play()
		local stage = new("Frame", {
			Size = UDim2.fromOffset(440, 560),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundTransparency = 1,
			ZIndex = 51,
			Parent = overlay,
		})
		local sc = new("UIScale", { Scale = 0.6, Parent = stage })
		TweenService:Create(sc, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		if not res.Exclusive then
			local holder = new("Frame", {
				Size = UDim2.fromOffset(300, 300),
				AnchorPoint = Vector2.new(0.5, 0.5),
				Position = UDim2.fromScale(0.5, 0.5),
				BackgroundTransparency = 1,
				ZIndex = 51,
				Parent = stage,
			})
			local vp = viewport(EV.Build(res.Box or "VolcanoBox", "Small", 1), holder, { ZIndex = 52 })
			SoundFX.Play("EggTap")
			local t0 = os.clock()
			while os.clock() - t0 < 1.4 do
				local k = (os.clock() - t0) / 1.4
				holder.Rotation = math.sin(os.clock() * (20 + 30 * k)) * (4 + 14 * k)
				holder.Size = UDim2.fromOffset(300 + 40 * k, 300 + 40 * k)
				task.wait()
			end
			vp:Destroy()
			holder:Destroy()
		end
		SoundFX.Play((res.Rarity == "Legendary" or res.Rarity == "Exclusive") and "RevealRare" or "Reward")
		local flash = new("Frame", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = rc:Lerp(WHITE, 0.4),
			BackgroundTransparency = 0.1,
			ZIndex = 60,
			Parent = overlay,
		})
		TweenService:Create(flash, TweenInfo.new(0.5), { BackgroundTransparency = 1 }):Play()
		-- the banner over the card: NEW GEAR! / DUPLICATE / BOSS EXCLUSIVE!
		label({
			Size = UDim2.new(1, 0, 0, 52),
			Position = UDim2.fromOffset(0, 0),
			Text = res.Exclusive and "🌟 BOSS EXCLUSIVE!" or (res.Dup and "DUPLICATE!" or "NEW GEAR!"),
			TextColor3 = rc:Lerp(WHITE, 0.3),
			ZIndex = 53,
			Parent = stage,
		})
		local c = gearCard(stage, res.Key, 0, 0, 1.15)
		c.Holder.AnchorPoint = Vector2.new(0.5, 0)
		c.Holder.Position = UDim2.new(0.5, 0, 0, 64)
		for _, d in ipairs(c.Holder:GetDescendants()) do
			if d:IsA("GuiObject") then
				d.ZIndex += 52
			end
		end
		c.Scale.Scale = 0.3
		TweenService:Create(c.Scale, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Scale = 1.15 }):Play()
		-- the footer on the card's button row: what happened
		local foot = new("Frame", {
			Size = UDim2.new(1, -24, 0, 54),
			Position = UDim2.new(0, 12, 1, -66),
			BackgroundColor3 = res.Dup and ORANGE_BTN or GREEN_BTN,
			ZIndex = 58,
			Parent = c.Card,
		}, { corner(12), stroke(UIKit.INK, 3) })
		label({
			Size = UDim2.new(1, -12, 1, -10),
			Position = UDim2.fromOffset(6, 5),
			Text = res.Dup and ("+" .. tostring(res.Shards) .. " " .. SHARD .. " Shards")
				or (res.Worn and "Now Worn!" or "Open Gear to wear it"),
			ZIndex = 59,
			Parent = foot,
		})
		task.wait(3.2)
		TweenService:Create(overlay, TweenInfo.new(0.25), { BackgroundTransparency = 1 }):Play()
		TweenService:Create(sc, TweenInfo.new(0.2), { Scale = 0.5 }):Play()
		task.wait(0.25)
		overlay.Visible = false
		showing = false
		showNext()
	end
	GearEvent.OnClientEvent:Connect(function(kind, a, b)
		if kind == "State" and type(a) == "table" then
			state = a
			if windows["Gear"] and windows["Gear"].Frame.Visible then
				redraw()
			end
		elseif kind == "Box" and type(a) == "table" then
			table.insert(queue, a)
			task.spawn(showNext)
		elseif kind == "Upgraded" then
			local info = Config.GearInfo(a)
			toast("⬆ " .. (info and info.Name or "Gear") .. " is now +" .. tostring(b) .. "!", "success")
			SoundFX.Play("Reward")
		end
	end)
	-- WORN CHARMS float: everyone's charm (GameServer Gear: a "CharmWeld" by their shoulder) bobs + slowly spins
	do
		local RunService = game:GetService("RunService")
		local welds = {}
		local function track(d)
			if d:IsA("Weld") and d.Name == "CharmWeld" then
				welds[d] = true
			end
		end
		workspace.DescendantAdded:Connect(track)
		for _, d in ipairs(workspace:GetDescendants()) do
			track(d)
		end
		RunService.RenderStepped:Connect(function()
			local t = os.clock()
			for wld in pairs(welds) do
				if not wld.Parent then
					welds[wld] = nil
				else
					local base = wld:GetAttribute("BaseC0")
					if typeof(base) == "CFrame" then
						wld.C0 = base * CFrame.new(0, math.sin(t * 2.2) * 0.18, 0) * CFrame.Angles(0, t * 1.4, 0)
					end
				end
			end
		end)
	end
	-- (Studio: player.SH_GearPreview:Invoke(result) shows a box card without opening one)
	if game:GetService("RunService"):IsStudio() then
		local bf = Instance.new("BindableFunction")
		bf.Name = "SH_GearPreview"
		bf.OnInvoke = function(res)
			table.insert(queue, res)
			task.spawn(showNext)
			return true
		end
		bf.Parent = Players.LocalPlayer
	end
end)
