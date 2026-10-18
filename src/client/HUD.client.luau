--!strict
-- HUD v4: built new with the UI skill (UIKit + FLUX art), copied 1:1 from the owner's reference HUD.
-- Sizes are measured from the reference (1920x1080) and drawn on a 1280x720 canvas (x 2/3).
--   left:         Shop / Index pills (flat studded colour, white glyph, bold label, red number badge)
--   bottom-left:  speed (shoe + yellow "+") and cash, big chunky numbers, no backgrounds
--   right edge:   red Egg button (green count badge) and orange Paw button
--   bottom-right: moon + "in 1m 30s" on a fading dark band
-- Talks to ClientUI through attributes on the SurviveUI ScreenGui:
--   ToggleWindow = "<window>", OpenPanel = "<panel>", OpenStoreAt = "<section>", BadgeIndex = <number>
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local UIKit = require(ReplicatedStorage:WaitForChild("UIKit"))
local HUDArt = require(ReplicatedStorage:WaitForChild("HUDArt"))
local ShopArt = require(ReplicatedStorage:WaitForChild("ShopArt"))
local Config = require(ReplicatedStorage:WaitForChild("Config"))
local SoundFX = require(ReplicatedStorage:WaitForChild("SoundFX"))
local GameState = ReplicatedStorage:WaitForChild("GameState")
local Remotes = ReplicatedStorage:WaitForChild("Remotes")
local new = UIKit.new
local F = Config.Format

local LABEL_FONT = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy) -- "Shop", "Index" (reference: heavy, square)
local NUMBER_FONT = Font.new("rbxasset://fonts/families/Montserrat.json", Enum.FontWeight.Heavy, Enum.FontStyle.Italic) -- "264", "$1.1M", "in 1m"
local INK = UIKit.INK

local playerGui = player:WaitForChild("PlayerGui")
local main = playerGui:WaitForChild("SurviveUI") :: ScreenGui

local gui = new("ScreenGui", {
	Name = "HUD4",
	ResetOnSpawn = false,
	IgnoreGuiInset = true,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	DisplayOrder = 1,
	Parent = playerGui,
})
local root = new("Frame", { Name = "Canvas", BackgroundTransparency = 1, Parent = gui })
local scale = new("UIScale", { Parent = root })
local function rescale()
	local vp = workspace.CurrentCamera.ViewportSize
	-- the layout is 1280 x 720: it always fits the screen (phones are only ~390 tall, so they go down
	-- to ~0.55 - a 0.75 floor squeezed it into 533 and the right buttons / timers / slow mode overlapped)
	-- phones: the PC layout, just smaller (owner: mirror PC) - no floor that would push it off small screens
	local s = math.clamp(math.min(vp.X / 1280, vp.Y / 720), 0.3, 1.5)
	scale.Scale = s
	root.Size = UDim2.fromOffset(vp.X / s, vp.Y / s)
end
workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(rescale)
rescale()

local function text(props, font: Font, stroke: number)
	local t = new("TextLabel", {
		BackgroundTransparency = 1,
		FontFace = font,
		TextColor3 = UIKit.WHITE,
		TextScaled = false,
		TextXAlignment = Enum.TextXAlignment.Left,
	})
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(t :: any)[k] = v
		end
	end
	new("UIStroke", { Color = INK, Thickness = stroke, Parent = t })
	t.Parent = props.Parent
	return t
end

-- a round number badge (red "1" on Index, green "1" on the egg button)
local function numberBadge(parent: GuiObject, color: Color3, pos: UDim2)
	local dot = new("Frame", {
		Name = "Badge",
		Size = UDim2.fromOffset(21, 21),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = pos,
		BackgroundColor3 = color,
		Visible = false,
		ZIndex = 6,
		Parent = parent,
	}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), UIKit.border(UIKit.WHITE, 2) })
	local n = text({
		Size = UDim2.fromScale(1, 1),
		Text = "",
		TextSize = 15,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 6,
		Parent = dot,
	}, LABEL_FONT, 1.5)
	return function(count: number?)
		dot.Visible = (count or 0) > 0
		n.Text = tostring(count or 0)
	end
end

-- a flat studded button with the depth stack (shadow, face gradient, lift, one outline)
local function flatButton(name: string, size: UDim2, color: Color3, edge: Color3, parent: Instance, order: number?)
	local holder = new(
		"Frame",
		{ Name = name, Size = size, BackgroundTransparency = 1, LayoutOrder = order or 0, Parent = parent }
	)
	new("Frame", {
		Name = "Shadow",
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 3),
		BackgroundColor3 = UIKit.shadowOf(color),
		Parent = holder,
	}, { UIKit.corner(3), UIKit.border(edge, 3) })
	local face = new("TextButton", {
		Name = "Face",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color,
		AutoButtonColor = false,
		Text = "",
		Parent = holder,
	}, { UIKit.corner(3), UIKit.border(edge, 3), UIKit.grad(UIKit.lighten(color, 0.12), color) })
	-- stud texture: faint normally; on hover the studs fade in and the button brightens (reference)
	local studs = UIKit.studs(face, 0.82, 11)
	studs.ZIndex = 1
	studs.ImageColor3 = UIKit.darken(color, 0.18)
	local glow = new("Frame", {
		Name = "HoverGlow",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = UIKit.WHITE,
		BackgroundTransparency = 1,
		ZIndex = 1,
		Parent = face,
	}, { UIKit.corner(3) })
	face.MouseEnter:Connect(function()
		TweenService:Create(studs, TweenInfo.new(0.15), { ImageTransparency = 0.3 }):Play()
		TweenService:Create(glow, TweenInfo.new(0.15), { BackgroundTransparency = 0.82 }):Play()
	end)
	face.MouseLeave:Connect(function()
		TweenService:Create(studs, TweenInfo.new(0.2), { ImageTransparency = 0.82 }):Play()
		TweenService:Create(glow, TweenInfo.new(0.2), { BackgroundTransparency = 1 }):Play()
	end)
	-- light inner border (the reference's double edge) and the lift line along the top
	new("Frame", {
		Name = "Inner",
		Size = UDim2.new(1, -4, 1, -4),
		Position = UDim2.fromOffset(2, 2),
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = face,
	}, { UIKit.corner(2), UIKit.border(UIKit.lighten(color, 0.4), 1.5) })
	new("Frame", {
		Name = "Lift",
		Size = UDim2.new(1, -8, 0, 2),
		Position = UDim2.fromOffset(4, 3),
		BackgroundColor3 = UIKit.WHITE,
		BackgroundTransparency = 0.5,
		BorderSizePixel = 0,
		ZIndex = 2,
		Parent = face,
	})
	return holder, face
end

-- ---------------------------------------------------------------- left: Shop / Index
local menu = new("Frame", {
	Name = "Menu",
	Size = UDim2.fromOffset(122, 100),
	Position = UDim2.fromOffset(12, 283),
	BackgroundTransparency = 1,
	Parent = root,
}, { new("UIListLayout", { Padding = UDim.new(0, 13), SortOrder = Enum.SortOrder.LayoutOrder }) })
local function pill(order: number, art: string, label: string, color: Color3, edge: Color3, onClick: () -> ())
	local holder, face = flatButton(label, UDim2.fromOffset(126, 42), color, edge, menu, order)
	HUDArt.new(art, {
		Size = UDim2.fromOffset(32, 32),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0, 8, 0.5, 0),
		ZIndex = 3,
		Parent = face,
	})
	local t = text({
		Size = UDim2.new(1, -50, 1, -8),
		Position = UDim2.fromOffset(46, 4),
		Text = label,
		TextSize = #label > 5 and 20 or 25, -- (a long word like "Rebirth" is a bit smaller so it fits)
		ZIndex = 3,
		Parent = face,
	}, LABEL_FONT, 2.5)
	_ = t
	UIKit.press(face, holder, onClick)
	return holder
end
-- normally: green Shop + blue Index. Standing on a treadmill: red Shop + the cyan speed boost (below).
local function openShop()
	main:SetAttribute("OpenStoreAt", "Featured")
end
local shopGreen = pill(1, "hud_shop", "Shop", Color3.fromRGB(110, 250, 20), Color3.fromRGB(25, 70, 10), openShop)
local shopRed = pill(1, "hud_shop", "Shop", Color3.fromRGB(240, 30, 30), Color3.fromRGB(70, 6, 6), openShop)
shopRed.Visible = false
local indexPill = pill(3, "hud_index", "Index", Color3.fromRGB(20, 215, 255), Color3.fromRGB(10, 40, 80), function()
	main:SetAttribute("ToggleWindow", "Index")
end)
local setIndexBadge = numberBadge(indexPill, Color3.fromRGB(240, 30, 40), UDim2.new(1, -4, 0, 2))
-- Rebirth: right under Index (purple, like the window); a red "!" when you can rebirth
local rebirthPill = pill(
	3.5,
	"hud_rebirth",
	"Rebirth",
	Color3.fromRGB(170, 80, 255),
	Color3.fromRGB(45, 15, 80),
	function()
		main:SetAttribute("ToggleWindow", "Rebirth")
	end
)
local setRebirthBadge = numberBadge(rebirthPill, Color3.fromRGB(240, 30, 40), UDim2.new(1, -4, 0, 2))
task.spawn(function()
	while rebirthPill.Parent do
		local ready = (tonumber(player:GetAttribute("Speed")) or 0)
			>= Config.RebirthNeed(player:GetAttribute("Rebirths"))
		setRebirthBadge(ready and 1 or 0)
		task.wait(1)
	end
end)
main:GetAttributeChangedSignal("BadgeIndex"):Connect(function()
	setIndexBadge(main:GetAttribute("BadgeIndex"))
end)
setIndexBadge(main:GetAttribute("BadgeIndex"))

-- Slow Mode (reference): a dark track with a green square knob + "Slow Mode", under Index.
-- Only shown once you're fast (Config.SlowModeSpeed); on = knob slides right and your walk speed is capped.
do
	local SlowEvent = Remotes:WaitForChild("SlowMode", 20) :: RemoteEvent?
	local slowRow = new("Frame", {
		Name = "SlowMode",
		Size = UDim2.fromOffset(200, 32),
		BackgroundTransparency = 1,
		LayoutOrder = 4,
		Visible = false,
		Parent = menu,
	})
	local track = new("TextButton", {
		Name = "Track",
		Size = UDim2.fromOffset(82, 32),
		BackgroundColor3 = Color3.fromRGB(46, 42, 38),
		BackgroundTransparency = 0.2,
		AutoButtonColor = false,
		Text = "",
		Parent = slowRow,
	}, { UIKit.corner(6), UIKit.border(Color3.fromRGB(28, 26, 24), 2.5) })
	local knob = new("Frame", {
		Name = "Knob",
		Size = UDim2.fromOffset(24, 24),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0, 4, 0.5, 0),
		BackgroundColor3 = Color3.fromRGB(110, 240, 20),
		ZIndex = 2,
		Parent = track,
	}, {
		UIKit.corner(4),
		UIKit.border(Color3.fromRGB(30, 60, 10), 2),
		UIKit.grad(Color3.fromRGB(150, 255, 60), Color3.fromRGB(80, 210, 10)),
	})
	text({
		Size = UDim2.fromOffset(110, 32),
		Position = UDim2.fromOffset(92, 0),
		Text = "Slow Mode",
		TextSize = 16,
		Parent = slowRow,
	}, LABEL_FONT, 2)
	local on = false
	local function draw()
		TweenService:Create(knob, TweenInfo.new(0.15, Enum.EasingStyle.Quad), {
			Position = on and UDim2.new(1, -28, 0.5, 0) or UDim2.new(0, 4, 0.5, 0),
		}):Play()
		TweenService:Create(track, TweenInfo.new(0.15), {
			BackgroundColor3 = on and Color3.fromRGB(40, 110, 20) or Color3.fromRGB(46, 42, 38),
		}):Play()
	end
	UIKit.press(track, track, function()
		on = not on
		draw()
		if SlowEvent then
			SlowEvent:FireServer(on)
		end
	end)
	local function updShow()
		local fast = (player:GetAttribute("Speed") or 0) >= Config.SlowModeSpeed
		slowRow.Visible = fast or on
		if not fast and on then
			-- dropped below the line (e.g. a potion ran out): switch it off for them
			on = false
			draw()
			if SlowEvent then
				SlowEvent:FireServer(false)
			end
		end
	end
	player:GetAttributeChangedSignal("Speed"):Connect(updShow)
	updShow()
end
-- "x2 Speed / ONLY 3 [robux]" (reference): the speed boosts, straight from the HUD.
-- Buy x2 and the pill turns into "x4 Speed ONLY 9", then x8 ... (Config.SpeedBoosts); gone at the top one.
-- Only visible while you're standing on a treadmill.
do
	local MarketplaceService = game:GetService("MarketplaceService")
	-- reference proportions (265x80 there): wide pill, a big bolt behind the title poking out of the top,
	-- a big white title, and "ONLY 9 [robux]" sitting on the bottom edge
	local holder, face = flatButton(
		"SpeedBoost",
		UDim2.fromOffset(156, 50),
		Color3.fromRGB(20, 215, 255),
		Color3.fromRGB(8, 34, 70),
		menu,
		2
	)
	-- the FLUX bolt is tall and thin; stretched 1.45x wide it gets the reference's chunky shape
	local bolt = ShopArt.new("bolt", {
		Size = UDim2.fromOffset(96, 68),
		ScaleType = Enum.ScaleType.Stretch,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, -4, 0, 20),
		Rotation = 8,
		ZIndex = 3,
		Parent = holder,
	})
	local title = text({
		Size = UDim2.new(1, -8, 0, 32),
		Position = UDim2.fromOffset(4, 4),
		Text = "x2 Speed",
		TextSize = 29,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 5,
		Parent = holder,
	}, LABEL_FONT, 3)
	local row = new("Frame", {
		Size = UDim2.new(1, 0, 0, 20),
		Position = UDim2.new(0, 0, 1, -3),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundTransparency = 1,
		ZIndex = 5,
		Parent = holder,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 3),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local price = text({
		Size = UDim2.fromOffset(0, 20),
		AutomaticSize = Enum.AutomaticSize.X,
		Text = "ONLY 3",
		TextSize = 18,
		LayoutOrder = 1,
		ZIndex = 5,
		Parent = row,
	}, LABEL_FONT, 2.5)
	ShopArt.new("robux", { Size = UDim2.fromOffset(17, 17), LayoutOrder = 2, ZIndex = 5, Parent = row })
	local nextBoost = Config.SpeedBoosts[1]
	-- the real Robux price from Roblox (managed pricing can change it); Config's price until it loads
	local livePrice = {}
	local function priceOf(b)
		local id = Config.Products[b.Key] or 0
		if id ~= 0 and livePrice[id] == nil then
			livePrice[id] = false
			task.spawn(function()
				local ok, info = pcall(MarketplaceService.GetProductInfo, MarketplaceService, id, Enum.InfoType.Product)
				if ok and info and info.PriceInRobux then
					livePrice[id] = info.PriceInRobux
					if nextBoost == b then
						price.Text = "ONLY " .. F(info.PriceInRobux)
					end
				end
			end)
		end
		return livePrice[id] or b.Price
	end
	local function upd()
		local tier = tonumber(player:GetAttribute("SpeedTier")) or 0
		if tier < 1 and (player:GetAttribute("SpeedMult") or 1) >= 2 then
			tier = 1 -- the old 2x pass counts as x2
		end
		nextBoost = Config.SpeedBoosts[tier + 1]
		if nextBoost then
			title.Text = "x" .. nextBoost.Mult .. " Speed"
			price.Text = "ONLY " .. F(priceOf(nextBoost))
		end
	end
	player:GetAttributeChangedSignal("SpeedTier"):Connect(upd)
	player:GetAttributeChangedSignal("SpeedMult"):Connect(upd)
	upd()
	-- only shown while you stand on a treadmill (any pen's); pops in when you step on
	holder.Visible = false
	local popScale = new("UIScale", { Parent = holder })
	-- every treadmill belt (treadmill parts have CanQuery off, so a raycast can't see them: check the box)
	local belts = {}
	task.spawn(function()
		local pens = workspace:WaitForChild("Hub"):WaitForChild("Pens")
		while gui.Parent do
			local list = {}
			for _, d in ipairs(pens:GetDescendants()) do
				if
					d.Name == "Belt"
					and d:IsA("BasePart")
					and d.Parent
					and d.Parent.Name == "Treadmill"
					and d.Parent.Parent
					and d.Parent.Parent:GetAttribute("TreadState") == "Open"
				then
					table.insert(list, d)
				end
			end
			belts = list
			task.wait(5)
		end
	end)
	local offSince = 0
	local popUntil = 0
	task.spawn(function()
		while holder.Parent do
			local char = player.Character
			local hrp = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
			local on = false
			if hrp then
				for _, belt in ipairs(belts) do
					local loc = belt.CFrame:PointToObjectSpace(hrp.Position)
					if
						math.abs(loc.X) <= belt.Size.X / 2 + 0.5
						and math.abs(loc.Z) <= belt.Size.Z / 2 + 0.5
						and loc.Y > 0
						and loc.Y < belt.Size.Y / 2 + 4.5
					then
						on = true
						break
					end
				end
			end
			if on then
				offSince = os.clock()
			end
			-- a short grace so a hop on the belt doesn't make it flicker
			local onTread = os.clock() - offSince < 0.6
			local show = nextBoost ~= nil and onTread
			shopRed.Visible = onTread
			shopGreen.Visible = not onTread
			indexPill.Visible = not show
			if show and not holder.Visible then
				popUntil = os.clock() + 0.35
				popScale.Scale = 0.4
				TweenService:Create(popScale, TweenInfo.new(0.35, Enum.EasingStyle.Back), { Scale = 1 }):Play()
			end
			holder.Visible = show
			task.wait(0.1)
		end
	end)
	-- pulsating: the pill breathes in and out and the bolt wiggles, so it begs to be clicked
	RunService.RenderStepped:Connect(function()
		if not holder.Visible then
			return
		end
		local t = os.clock()
		if t > popUntil then
			popScale.Scale = 1 + 0.07 * (0.5 + 0.5 * math.sin(t * 6))
		end
		bolt.Rotation = 8 + 7 * math.sin(t * 9)
	end)
	UIKit.press(face, holder, function()
		local id = nextBoost and Config.Products[nextBoost.Key] or 0
		if id == 0 then
			main:SetAttribute("OpenStoreAt", "Speed")
			return
		end
		MarketplaceService:PromptProductPurchase(player, id)
	end)
end

-- CAUGHT OFFER (owner: "when u get flung it hides the ui and only shows the buy speed button - bigger and more
-- fancier so it feels like u want to click it", "keep it on the top"): the moment a disaster gets you, every other
-- screen UI hides and one big pulsing "+25K SPEED" card (Speed Pack 3, sized to YOUR speed) sits at the top of the
-- screen with spinning rays, a shine sweep, a wiggling bolt, the price and a draining timer. Tap it = buy;
-- "no thanks", the timer running out or a finished purchase brings the UI back.
do
	local MarketplaceService = game:GetService("MarketplaceService")
	local PACK = "SpeedPack3"
	local SHOW_FOR = 8 -- seconds
	local GOLD = Color3.fromRGB(255, 205, 40)
	local CYAN = Color3.fromRGB(20, 215, 255)
	local offerGui = new("ScreenGui", {
		Name = "CaughtOffer",
		ResetOnSpawn = false,
		IgnoreGuiInset = true,
		ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
		DisplayOrder = 60,
		Enabled = false,
		Parent = playerGui,
	})
	local canvas = new("Frame", { BackgroundTransparency = 1, Parent = offerGui })
	local cScale = new("UIScale", { Parent = canvas })
	local function fit()
		local vp = workspace.CurrentCamera.ViewportSize
		local s = math.clamp(math.min(vp.X / 1280, vp.Y / 720), 0.3, 1.5)
		cScale.Scale = s
		canvas.Size = UDim2.fromOffset(vp.X / s, vp.Y / s)
	end
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(fit)
	fit()
	-- everything sits in one box at the top that pops in
	local box = new("Frame", {
		Size = UDim2.fromOffset(460, 300),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 10),
		BackgroundTransparency = 1,
		Parent = canvas,
	})
	new("Frame", { -- dims the top of the screen so the offer pops
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(10, 10, 30),
		BorderSizePixel = 0,
		ZIndex = 0,
		Parent = canvas,
	}, {
		new("UIGradient", {
			Rotation = 90,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 0.3),
				NumberSequenceKeypoint.new(0.45, 0.65),
				NumberSequenceKeypoint.new(0.7, 1),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	local pop = new("UIScale", { Parent = box })
	local rays = UIKit.rays(box, UDim2.fromScale(0.5, 0.45), 2.2, GOLD, 1)
	rays.ImageTransparency = 0.05
	local rays2 = UIKit.rays(box, UDim2.fromScale(0.5, 0.45), 1.5, Color3.fromRGB(255, 255, 255), 1)
	rays2.ImageTransparency = 0.25
	local head = text({
		Size = UDim2.new(1, 0, 0, 52),
		Text = "TOO SLOW!",
		TextSize = 50,
		TextColor3 = Color3.fromRGB(255, 80, 70),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 6,
		Parent = box,
	}, NUMBER_FONT, 4)
	-- the card: shadow, gold edge, cyan gradient face, studs, shine
	local card = new("Frame", {
		Size = UDim2.fromOffset(420, 150),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 62),
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = box,
	})
	new("Frame", {
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 6),
		BackgroundColor3 = UIKit.shadowOf(CYAN),
		ZIndex = 2,
		Parent = card,
	}, { UIKit.corner(14), UIKit.border(INK, 4) })
	local face = new("TextButton", {
		Name = "Face",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = UIKit.WHITE,
		AutoButtonColor = false,
		Text = "",
		ClipsDescendants = true,
		ZIndex = 3,
		Parent = card,
	}, {
		UIKit.corner(14),
		UIKit.grad(Color3.fromRGB(120, 240, 255), Color3.fromRGB(20, 140, 255)),
	})
	new("UIStroke", { Color = GOLD, Thickness = 5, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Parent = face })
	local st = UIKit.studs(face, 0.8, 14)
	st.ZIndex = 3
	new("Frame", { -- the lift line along the top
		Size = UDim2.new(1, -16, 0, 10),
		Position = UDim2.fromOffset(8, 6),
		BackgroundColor3 = UIKit.WHITE,
		BackgroundTransparency = 0.6,
		ZIndex = 4,
		Parent = face,
	}, { UIKit.corner(5) })
	UIKit.shine(face, 1.8, 5)
	local glow = new("Frame", { -- gold halo that pulses round the card
		Size = UDim2.new(1, 16, 1, 16),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		ZIndex = 2,
		Parent = card,
	}, { UIKit.corner(20) })
	local glowStroke = new("UIStroke", { Color = GOLD, Thickness = 6, Transparency = 0.3, Parent = glow })
	-- "INSTANT!" ribbon on the top-right corner
	local ribbon = new("Frame", {
		Size = UDim2.fromOffset(118, 34),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(1, -18, 0, -4),
		Rotation = 12,
		BackgroundColor3 = UIKit.WHITE,
		ZIndex = 11,
		Parent = card,
	}, {
		UIKit.corner(8),
		UIKit.border(INK, 3),
		UIKit.grad(Color3.fromRGB(255, 90, 80), Color3.fromRGB(210, 30, 40)),
	})
	text({
		Size = UDim2.fromScale(1, 1),
		Text = "INSTANT!",
		TextSize = 22,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 12,
		Parent = ribbon,
	}, NUMBER_FONT, 2.5)
	-- sparkles: little white diamonds twinkling round the card
	local sparkles = {}
	for i, pos in ipairs({ { -14, 20 }, { 440, 40 }, { 120, -14 }, { 300, 158 }, { -6, 130 }, { 430, 120 } }) do
		local sp = new("Frame", {
			Size = UDim2.fromOffset(16, 16),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromOffset(pos[1], pos[2]),
			Rotation = 45,
			BackgroundColor3 = i % 2 == 0 and GOLD or UIKit.WHITE,
			BorderSizePixel = 0,
			ZIndex = 12,
			Parent = card,
		}, { UIKit.corner(3) })
		table.insert(sparkles, { F = sp, S = new("UIScale", { Parent = sp }), P = i * 1.3 })
	end
	local bolt = ShopArt.new("bolt", {
		Size = UDim2.fromOffset(150, 120),
		ScaleType = Enum.ScaleType.Stretch,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0, 34, 0, 64),
		Rotation = 10,
		ZIndex = 7,
		Parent = card,
	})
	local title = text({
		Size = UDim2.new(1, -120, 0, 58),
		Position = UDim2.fromOffset(104, 16),
		Text = "+25K SPEED",
		TextSize = 54,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 8,
		Parent = card,
	}, NUMBER_FONT, 4)
	text({
		Size = UDim2.new(1, -120, 0, 28),
		Position = UDim2.fromOffset(104, 74),
		Text = "Outrun the disaster next time!",
		TextSize = 22,
		TextColor3 = Color3.fromRGB(255, 245, 160),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 8,
		Parent = card,
	}, LABEL_FONT, 2.5)
	-- the price: a green pill hanging off the bottom edge
	local pill = new("Frame", {
		Size = UDim2.fromOffset(200, 48),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0.5, 0, 1, 2),
		BackgroundColor3 = UIKit.WHITE,
		ZIndex = 9,
		Parent = card,
	}, {
		UIKit.corner(24),
		UIKit.border(INK, 4),
		UIKit.grad(Color3.fromRGB(130, 255, 90), Color3.fromRGB(40, 190, 50)),
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 6),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local price = text({
		Size = UDim2.fromOffset(0, 40),
		AutomaticSize = Enum.AutomaticSize.X,
		Text = "BUY",
		TextSize = 30,
		LayoutOrder = 1,
		ZIndex = 10,
		Parent = pill,
	}, NUMBER_FONT, 3)
	ShopArt.new("robux", { Size = UDim2.fromOffset(30, 30), LayoutOrder = 2, ZIndex = 10, Parent = pill })
	local pillScale = new("UIScale", { Parent = pill })
	local arrows = {}
	for _, side in ipairs({ -1, 1 }) do
		local a = text({
			Size = UDim2.fromOffset(40, 44),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.5, side * 140, 1, 2),
			Text = side < 0 and ">" or "<",
			TextSize = 44,
			TextColor3 = GOLD,
			TextXAlignment = Enum.TextXAlignment.Center,
			ZIndex = 11,
			Parent = card,
		}, NUMBER_FONT, 3)
		table.insert(arrows, { L = a, Side = side })
	end
	-- the timer: a bar that drains, then the offer goes away
	local barBack = new("Frame", {
		Size = UDim2.fromOffset(300, 14),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 244),
		BackgroundColor3 = Color3.fromRGB(30, 30, 44),
		ZIndex = 6,
		Parent = box,
	}, { UIKit.corner(7), UIKit.border(INK, 3) })
	local bar = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = GOLD,
		ZIndex = 7,
		Parent = barBack,
	}, { UIKit.corner(7) })
	local skip = new("TextButton", {
		Size = UDim2.fromOffset(160, 26),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 266),
		BackgroundTransparency = 1,
		Text = "",
		ZIndex = 7,
		Parent = box,
	})
	text({
		Size = UDim2.fromScale(1, 1),
		Text = "no thanks",
		TextSize = 20,
		TextColor3 = Color3.fromRGB(220, 220, 230),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 8,
		Parent = skip,
	}, LABEL_FONT, 2)
	-- the real Robux price (managed pricing can change it)
	local livePrice
	task.spawn(function()
		local id = Config.Products[PACK] or 0
		if id ~= 0 then
			local ok, info = pcall(MarketplaceService.GetProductInfo, MarketplaceService, id, Enum.InfoType.Product)
			if ok and info and info.PriceInRobux then
				livePrice = info.PriceInRobux
			end
		end
	end)
	-- hide / bring back every other screen UI
	local hidden = {}
	local shownAt, hideAt = 0, 0
	local function close()
		if not offerGui.Enabled then
			return
		end
		offerGui.Enabled = false
		for _, g in ipairs(hidden) do
			if g.Parent then
				g.Enabled = true
			end
		end
		table.clear(hidden)
	end
	local function show()
		local tut = player:GetAttribute("Tutorial")
		if type(tut) == "number" and tut < 99 then
			return -- (not during the tutorial: a new player getting caught learns to run, not to buy)
		end
		title.Text = "+" .. F(Config.SpeedPackAmount(PACK, player:GetAttribute("Speed") or 0)) .. " SPEED"
		local base = 0
		for _, info in ipairs(Config.SpeedPackInfo) do
			if info.Key == PACK then
				base = info.Price
			end
		end
		price.Text = "ONLY " .. F(livePrice or base)
		shownAt = os.clock()
		hideAt = shownAt + SHOW_FOR
		if not offerGui.Enabled then
			for _, g in ipairs(playerGui:GetChildren()) do
				if g:IsA("ScreenGui") and g ~= offerGui and g.Enabled then
					g.Enabled = false
					table.insert(hidden, g)
				end
			end
			offerGui.Enabled = true
			pop.Scale = 0.3
			TweenService:Create(pop, TweenInfo.new(0.45, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
	end
	local CarryEvent = Remotes:WaitForChild("CarryEvent", 30)
	if CarryEvent then
		CarryEvent.OnClientEvent:Connect(function(kind)
			if kind == "Caught" then
				show() -- (the moment you get caught)
			end
		end)
	end
	player:GetAttributeChangedSignal("CaughtOfferTest"):Connect(show) -- (studio test hook)
	RunService.RenderStepped:Connect(function()
		if not offerGui.Enabled then
			return
		end
		local t = os.clock()
		if t > hideAt then
			close()
			return
		end
		bar.Size = UDim2.fromScale(math.clamp((hideAt - t) / SHOW_FOR, 0, 1), 1)
		rays.Rotation = (t * 30) % 360
		rays2.Rotation = (-t * 20) % 360
		bolt.Rotation = 10 + 9 * math.sin(t * 9)
		pillScale.Scale = 1 + 0.08 * (0.5 + 0.5 * math.sin(t * 7))
		head.Rotation = 3 * math.sin(t * 5)
		glowStroke.Transparency = 0.15 + 0.5 * (0.5 + 0.5 * math.sin(t * 6))
		glowStroke.Thickness = 5 + 4 * (0.5 + 0.5 * math.sin(t * 6))
		ribbon.Rotation = 12 + 4 * math.sin(t * 4)
		for _, sp in ipairs(sparkles) do
			local k = 0.5 + 0.5 * math.sin(t * 4 + sp.P)
			sp.S.Scale = 0.3 + 1.1 * k
			sp.F.Rotation = 45 + t * 90
		end
		for _, a in ipairs(arrows) do
			local n = math.abs(math.sin(t * 7)) * 12
			a.L.Position = UDim2.new(0.5, a.Side * (140 + 12 - n), 1, 2)
		end
		if t - shownAt > 0.45 then
			pop.Scale = 1 + 0.04 * (0.5 + 0.5 * math.sin(t * 5))
		end
	end)
	UIKit.press(face, card, function()
		local id = Config.Products[PACK] or 0
		if id == 0 then
			close()
			main:SetAttribute("OpenStoreAt", "Speed")
			return
		end
		hideAt = math.max(hideAt, os.clock() + 30) -- (keep it up while the purchase prompt is open)
		MarketplaceService:PromptProductPurchase(player, id)
	end)
	MarketplaceService.PromptProductPurchaseFinished:Connect(function(uid, pid)
		if uid == player.UserId and pid == (Config.Products[PACK] or 0) then
			close()
		end
	end)
	skip.Activated:Connect(close)
end

-- ---------------------------------------------------------------- bottom-left: speed + cash
local stats = new("Frame", {
	Name = "Stats",
	Size = UDim2.fromOffset(240, 92),
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.new(0, 8, 1, -10),
	BackgroundTransparency = 1,
	Parent = root,
})
HUDArt.new("hud_speed", { Size = UDim2.fromOffset(58, 58), Position = UDim2.fromOffset(-2, -12), Parent = stats })
local plus = new("TextButton", {
	Name = "SpeedPlus",
	Size = UDim2.fromOffset(20, 20),
	Position = UDim2.fromOffset(36, 22),
	BackgroundColor3 = Color3.fromRGB(255, 205, 30),
	Text = "",
	AutoButtonColor = false,
	ZIndex = 3,
	Parent = stats,
}, { UIKit.corner(3), UIKit.border(INK, 2) })
text({
	Size = UDim2.fromScale(1, 1),
	Text = "+",
	TextSize = 18,
	TextXAlignment = Enum.TextXAlignment.Center,
	ZIndex = 3,
	Parent = plus,
}, NUMBER_FONT, 2)
UIKit.press(plus, plus, function()
	main:SetAttribute("OpenStoreAt", "Speed")
end)
-- "19.7K (x2)": the speed number, then your boost in green once you've bought one
local speedRow = new("Frame", {
	Size = UDim2.fromOffset(300, 48),
	Position = UDim2.fromOffset(78, -4),
	BackgroundTransparency = 1,
	Parent = stats,
}, {
	new("UIListLayout", {
		FillDirection = Enum.FillDirection.Horizontal,
		VerticalAlignment = Enum.VerticalAlignment.Center,
		Padding = UDim.new(0, 10),
		SortOrder = Enum.SortOrder.LayoutOrder,
	}),
})
local speedText = text({
	Size = UDim2.fromOffset(0, 48),
	AutomaticSize = Enum.AutomaticSize.X,
	Text = "0",
	TextSize = 46,
	LayoutOrder = 1,
	Parent = speedRow,
}, NUMBER_FONT, 3)
local multText = text({
	Name = "SpeedMult",
	Size = UDim2.fromOffset(0, 48),
	AutomaticSize = Enum.AutomaticSize.X,
	Text = "(x2)",
	TextSize = 46,
	TextColor3 = Color3.fromRGB(110, 255, 40),
	LayoutOrder = 2,
	Visible = false,
	Parent = speedRow,
}, NUMBER_FONT, 3)
HUDArt.new("hud_cash", { Size = UDim2.fromOffset(66, 66), Position = UDim2.fromOffset(-6, 40), Parent = stats })
local cashText = text({
	Size = UDim2.fromOffset(200, 48),
	Position = UDim2.fromOffset(78, 50),
	Text = "$0",
	TextSize = 46,
	TextColor3 = Color3.fromRGB(110, 255, 40),
	Parent = stats,
}, NUMBER_FONT, 3)
local function pop(t: TextLabel)
	local s = t:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = t })
	s.Scale = 1.12
	TweenService:Create(s, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
end
local function updSpeed()
	speedText.Text = F(player:GetAttribute("Speed") or 0)
end
-- the green "(x2)": pops in big when you buy a boost, then breathes gently so it catches the eye
local multScale = new("UIScale", { Parent = multText })
local shownMult = 1
local popping = false
local function updMult()
	local m = tonumber(player:GetAttribute("SpeedMult")) or 1
	multText.Visible = m > 1
	multText.Text = "(x" .. m .. ")"
	if m > shownMult and shownMult > 0 then
		popping = true
		multScale.Scale = 1.8
		local tw = TweenService:Create(multScale, TweenInfo.new(0.5, Enum.EasingStyle.Back), { Scale = 1 })
		tw.Completed:Connect(function()
			popping = false
		end)
		tw:Play()
		SoundFX.Play("Coins")
	end
	shownMult = m
end
player:GetAttributeChangedSignal("SpeedMult"):Connect(updMult)
shownMult = 0 -- no pop on join
updMult()
shownMult = tonumber(player:GetAttribute("SpeedMult")) or 1
task.spawn(function()
	local t = 0
	while multText.Parent do
		t += task.wait(0.03)
		if multText.Visible and not popping then
			multScale.Scale = 1 + 0.05 * math.sin(t * 4)
		end
	end
end)
player:GetAttributeChangedSignal("Speed"):Connect(function()
	updSpeed()
	pop(speedText)
end)
updSpeed()
local shown, target = 0, 0
local function updCash()
	target = player:GetAttribute("Cash") or 0
	if target > shown then
		pop(cashText)
	end
end
player:GetAttributeChangedSignal("Cash"):Connect(updCash)
updCash()
RunService.RenderStepped:Connect(function(dt)
	if shown ~= target then
		shown += (target - shown) * math.min(1, dt * 8)
		if math.abs(target - shown) < 1 then
			shown = target
		end
		cashText.Text = "$" .. F(math.floor(shown + 0.5))
	end
end)

-- ---------------------------------------------------------------- right edge: Egg / Paw
local right = new("Frame", {
	Name = "RightButtons",
	Size = UDim2.fromOffset(52, 124),
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -9, 0, 290),
	BackgroundTransparency = 1,
	Parent = root,
}, { new("UIListLayout", { Padding = UDim.new(0, 17), SortOrder = Enum.SortOrder.LayoutOrder }) })
local function square(order: number, art: string, color: Color3, edge: Color3, panel: string)
	local holder, face = flatButton(panel, UDim2.fromOffset(50, 53), color, edge, right, order)
	HUDArt.new(art, { Size = UDim2.new(1, -12, 1, -12), Position = UDim2.fromOffset(6, 6), ZIndex = 3, Parent = face })
	UIKit.press(face, holder, function()
		main:SetAttribute("OpenPanel", panel)
	end)
	return holder
end
local eggBtn = square(1, "hud_eggs", Color3.fromRGB(232, 30, 30), Color3.fromRGB(60, 8, 8), "Growing")
square(2, "hud_pets", Color3.fromRGB(246, 140, 40), Color3.fromRGB(70, 30, 6), "Pets")
local setEggBadge = numberBadge(eggBtn, Color3.fromRGB(40, 180, 40), UDim2.new(1, -2, 1, -10))
-- egg count = eggs in your hotbar + eggs growing in your pen
Remotes:WaitForChild("DataChanged").OnClientEvent:Connect(function(d)
	if type(d) ~= "table" then
		return
	end
	local n = 0
	for _, c in pairs(d.EggInv or {}) do
		n += tonumber(c) or 0
	end
	n += #(d.PenEggs or {})
	setEggBadge(n)
end)
-- step aside while a window is open (its tabs sit on the right)
task.spawn(function()
	while right.Parent do
		local open = false
		for _, c in ipairs(main:GetChildren()) do
			if c:IsA("Frame") and c.Visible and c:FindFirstChild("HeadTop") then
				open = true
				break
			end
		end
		right.Visible = not open
		task.wait(0.15)
	end
end)

-- ---------------------------------------------------------------- bottom-right: night timer
local band = new("Frame", {
	Name = "NightTimer",
	Size = UDim2.fromOffset(190, 40), -- (smaller: the egg hotbar needs the room)
	AnchorPoint = Vector2.new(1, 1),
	Position = UDim2.new(1, -6, 1, -10),
	BackgroundColor3 = Color3.fromRGB(10, 10, 16),
	BackgroundTransparency = 0.45,
	BorderSizePixel = 0,
	Parent = root,
}, {
	new("UIGradient", {
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.3, 0.4),
			NumberSequenceKeypoint.new(1, 0.25),
		}),
	}),
})
HUDArt.new("hud_moon", {
	Size = UDim2.fromOffset(30, 30),
	AnchorPoint = Vector2.new(0, 0.5),
	Position = UDim2.new(0, 10, 0.5, -1),
	Parent = band,
})
local nightText = text(
	{ Size = UDim2.fromOffset(140, 36), Position = UDim2.fromOffset(48, 3), Text = "", TextSize = 30, Parent = band },
	NUMBER_FONT,
	3
)
local function fmt(s: number)
	s = math.max(0, math.floor(s))
	if s >= 60 then
		return (s // 60) .. "m" .. (s % 60 > 0 and (" " .. (s % 60) .. "s") or "")
	end
	return s .. "s"
end
task.spawn(function()
	while band.Parent do
		local now = workspace:GetServerTimeNow()
		local ends = GameState:GetAttribute("Night") and GameState:GetAttribute("ResetEnds")
			or GameState:GetAttribute("DayEnds")
		nightText.Text = "in " .. fmt((ends or now) - now)
		task.wait(0.25)
	end
end)

-- ---------------------------------------------------------------- bottom-right: Disaster Forecast
-- (GameServer > Forecast) "⚡ Thunderstorm in 3m 12s" / red + pulsing "LIVE in Storm 4m 10s"
local fband = new("Frame", {
	Name = "Forecast",
	Size = UDim2.fromOffset(270, 34),
	AnchorPoint = Vector2.new(1, 1),
	Position = UDim2.new(1, -6, 1, -54),
	BackgroundColor3 = Color3.fromRGB(10, 10, 16),
	BackgroundTransparency = 0.45,
	BorderSizePixel = 0,
	Parent = root,
}, {
	new("UIGradient", {
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 1),
			NumberSequenceKeypoint.new(0.25, 0.4),
			NumberSequenceKeypoint.new(1, 0.25),
		}),
	}),
})
local fText = text({
	Size = UDim2.new(1, -14, 1, -6),
	Position = UDim2.fromOffset(0, 3),
	Text = "",
	TextSize = 21,
	TextXAlignment = Enum.TextXAlignment.Right,
	Parent = fband,
}, LABEL_FONT, 2.5)
local fScale = new("UIScale", { Parent = fband })
task.spawn(function()
	while fband.Parent do
		local now = workspace:GetServerTimeNow()
		local liveKey = GameState:GetAttribute("Forecast")
		local nextKey = GameState:GetAttribute("ForecastNext")
		if liveKey then
			local st = Config.StageIndex[liveKey]
			fText.Text = (Config.ForecastNames[liveKey] or "Disaster")
				.. " LIVE · "
				.. (st and st.Name or liveKey)
				.. " "
				.. fmt((GameState:GetAttribute("ForecastEnds") or now) - now)
			fText.TextColor3 = Color3.fromRGB(255, 90, 70)
			fScale.Scale = 1 + 0.04 * math.abs(math.sin(os.clock() * 4))
		elseif nextKey then
			fText.Text = (Config.ForecastNames[nextKey] or "Disaster")
				.. " in "
				.. fmt((GameState:GetAttribute("ForecastAt") or now) - now)
			fText.TextColor3 = Color3.new(1, 1, 1)
			fScale.Scale = 1
		else
			fText.Text = ""
		end
		fband.Visible = band.Visible and fText.Text ~= ""
		task.wait(liveKey and 0.05 or 0.25)
	end
end)

-- ---------------------------------------------------------------- GUARDIAN RAIDS (GameServer > Raids)
-- bottom-right: "⚔️ Raid in 12m" / top-centre while live: the boss's health bar + timer + GO!
-- big ATTACK button (bottom-right) when you're close enough: your pets fire at it (F / tap)
do
	local AttackFn = Remotes:WaitForChild("RaidAttack", 30) :: RemoteFunction?
	local JoinEvent = Remotes:WaitForChild("RaidJoin", 30) :: RemoteEvent?
	local rband = fband:Clone()
	rband.Name = "RaidTimer"
	rband.Position = UDim2.new(1, -6, 1, -92)
	rband.Parent = root
	local rText = rband:FindFirstChildWhichIsA("TextLabel")
	-- the boss bar
	local bar = new("Frame", {
		Name = "RaidBar",
		Size = UDim2.fromOffset(460, 74),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 8), -- (right at the top of the screen)
		BackgroundColor3 = Color3.fromRGB(20, 14, 24),
		BackgroundTransparency = 0.2,
		Visible = false,
		Parent = root,
	}, { UIKit.corner(4), UIKit.border(Color3.fromRGB(255, 60, 60), 3) })
	local bName = text({
		Size = UDim2.new(1, -120, 0, 30),
		Position = UDim2.fromOffset(10, 4),
		Text = "",
		TextSize = 24,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = bar,
	}, LABEL_FONT, 2.5)
	local bTime = text({
		Size = UDim2.fromOffset(110, 30),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -10, 0, 4),
		Text = "",
		TextSize = 24,
		TextXAlignment = Enum.TextXAlignment.Right,
		Parent = bar,
	}, NUMBER_FONT, 2.5)
	local track = new("Frame", {
		Size = UDim2.new(1, -20, 0, 26),
		Position = UDim2.fromOffset(10, 40),
		BackgroundColor3 = Color3.fromRGB(50, 20, 24),
		Parent = bar,
	}, { UIKit.corner(3) })
	local fill = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(255, 255, 255),
		Parent = track,
	}, {
		UIKit.corner(3),
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(255, 70, 50), Color3.fromRGB(200, 20, 40)),
			Rotation = 90,
		}),
	})
	local hpText = text({
		Size = UDim2.fromScale(1, 1),
		Text = "",
		TextSize = 20,
		ZIndex = 3,
		Parent = track,
	}, NUMBER_FONT, 2)
	-- YOUR raid HP (once you've joined the raid): under the GO button
	local myHp = new("Frame", {
		Name = "RaidMyHP",
		Size = UDim2.fromOffset(300, 28),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -112), -- (just above the hotbar)
		BackgroundColor3 = Color3.fromRGB(30, 14, 18),
		Visible = false,
		Parent = root,
	}, { UIKit.corner(4), UIKit.border(INK, 2.5) })
	local myFill = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(255, 255, 255),
		Parent = myHp,
	}, {
		UIKit.corner(4),
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(120, 255, 90), Color3.fromRGB(40, 190, 40)),
			Rotation = 90,
		}),
	})
	local myText = text({
		Size = UDim2.fromScale(1, 1),
		Text = "",
		TextSize = 20,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 3,
		Parent = myHp,
	}, NUMBER_FONT, 2)
	local function drawMyHp()
		local hp, max = player:GetAttribute("RaidHP"), player:GetAttribute("RaidHPMax")
		myHp.Visible = hp ~= nil
		if hp then
			local k = math.clamp(hp / math.max(max or 100, 1), 0, 1)
			TweenService:Create(myFill, TweenInfo.new(0.2), { Size = UDim2.fromScale(k, 1) }):Play()
			local pw = player:GetAttribute("RaidPower")
			myText.Text = hp > 0
					and ("❤️ " .. hp .. " / " .. (max or 100) .. (pw and ("   ⚔️ " .. F(pw)) or ""))
				or "☠️ DEFEATED"
		end
	end
	player:GetAttributeChangedSignal("RaidHP"):Connect(drawMyHp)
	player:GetAttributeChangedSignal("RaidPower"):Connect(drawMyHp)
	drawMyHp()
	local goHolder, goFace =
		flatButton("RaidGo", UDim2.fromOffset(130, 40), Color3.fromRGB(60, 200, 60), Color3.fromRGB(10, 60, 10), bar)
	goHolder.AnchorPoint = Vector2.new(0.5, 0)
	goHolder.Position = UDim2.new(0.5, 0, 1, 8)
	text({
		Size = UDim2.fromScale(1, 1),
		Text = "GO! ⚔️",
		TextSize = 24,
		TextXAlignment = Enum.TextXAlignment.Center, -- (HUD text is left-aligned by default)
		ZIndex = 3,
		Parent = goFace,
	}, LABEL_FONT, 2.5)
	UIKit.press(goFace, goHolder, function()
		if JoinEvent then
			JoinEvent:FireServer()
			-- once you land, the camera looks at the boss (it used to keep facing the hub, behind you)
			task.delay(0.35, function()
				local bossAt = GameState:GetAttribute("RaidPos")
				local char = player.Character
				local root = char and char:FindFirstChild("HumanoidRootPart")
				local cam = workspace.CurrentCamera
				if typeof(bossAt) == "Vector3" and root and cam then
					local dir = (bossAt - root.Position) * Vector3.new(1, 0, 1)
					dir = dir.Magnitude > 0.1 and dir.Unit or Vector3.new(0, 0, -1)
					cam.CFrame =
						CFrame.lookAt(root.Position - dir * 16 + Vector3.new(0, 7, 0), root.Position + dir * 20)
				end
			end)
		end
	end)
	-- the ATTACK button
	local atkHolder, atkFace = flatButton(
		"RaidAttack",
		UDim2.fromOffset(150, 150),
		Color3.fromRGB(235, 50, 40),
		Color3.fromRGB(80, 6, 6),
		root
	)
	atkHolder.AnchorPoint = Vector2.new(0.5, 1)
	atkHolder.Position = UDim2.new(0.5, 0, 1, -150) -- bottom centre, above your raid HP bar (which sits on the hotbar)
	atkHolder.Visible = false
	for _, c in ipairs(atkHolder:GetDescendants()) do
		if c:IsA("UICorner") then
			c.CornerRadius = UDim.new(1, 0)
		end
	end
	-- round button: the square top highlight strip doesn't fit a circle
	local lift = atkFace:FindFirstChild("Lift")
	if lift then
		lift:Destroy()
	end
	text({
		Size = UDim2.fromScale(0.8, 0.42),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.4),
		Text = "⚔️",
		TextSize = 54,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 3,
		Parent = atkFace,
	}, LABEL_FONT, 2)
	text({
		Size = UDim2.fromScale(0.86, 0.22),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.72),
		Text = "ATTACK",
		TextSize = 26,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 3,
		Parent = atkFace,
	}, LABEL_FONT, 3)
	local atkScale = new("UIScale", { Parent = atkHolder })

	-- your BAT hit the boss (GameServer > Raids.batHit): the damage pops up on it
	local function popup(dmg)
		local boss = workspace:FindFirstChild("RaidBoss")
		if not boss then
			return
		end
		local bb = new("BillboardGui", {
			Size = UDim2.fromOffset(200, 60),
			StudsOffsetWorldSpace = Vector3.new(math.random(-4, 4), math.random(4, 9), 0),
			AlwaysOnTop = true,
			Adornee = boss.PrimaryPart or boss:FindFirstChildWhichIsA("BasePart", true),
			Parent = playerGui,
		})
		local l = text({
			Size = UDim2.fromScale(1, 1),
			Text = "-" .. F(dmg),
			TextSize = 38,
			TextXAlignment = Enum.TextXAlignment.Center,
			TextColor3 = Color3.fromRGB(255, 230, 70),
			Parent = bb,
		}, NUMBER_FONT, 3)
		TweenService
			:Create(bb, TweenInfo.new(0.7), { StudsOffsetWorldSpace = bb.StudsOffsetWorldSpace + Vector3.new(0, 5, 0) })
			:Play()
		TweenService:Create(l, TweenInfo.new(0.7), { TextTransparency = 1 }):Play()
		task.delay(0.75, function()
			bb:Destroy()
		end)
	end
	local FxEvent = Remotes:WaitForChild("Fx", 30)
	if FxEvent then
		FxEvent.OnClientEvent:Connect(function(kind, dmg)
			if kind == "RaidHit" and type(dmg) == "number" then
				popup(dmg)
			end
		end)
	end
	-- (the old round ATTACK button: never shown now - the bat does the hitting; a hint says so instead)
	local batHint = text({
		Name = "RaidBatHint",
		Size = UDim2.fromOffset(520, 40),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -150),
		Text = "",
		TextSize = 30,
		TextXAlignment = Enum.TextXAlignment.Center,
		Visible = false,
		Parent = root,
	}, LABEL_FONT, 3)
	local TAP = UserInputService.TouchEnabled and "Tap" or "Click"
	task.spawn(function()
		while rband.Parent do
			local now = workspace:GetServerTimeNow()
			local live = GameState:GetAttribute("Raid")
			local nextKey = GameState:GetAttribute("RaidNext")
			-- bottom-right countdown to the next one
			if not live and nextKey then
				rText.Text = "⚔️ Raid in " .. fmt((GameState:GetAttribute("RaidAt") or now) - now)
				rText.TextColor3 = Color3.fromRGB(255, 200, 120)
				rband.Visible = band.Visible
			else
				rband.Visible = false
			end
			-- the live fight
			bar.Visible = live ~= nil and band.Visible
			if live then
				local hp = GameState:GetAttribute("RaidHP") or 0
				local max = math.max(GameState:GetAttribute("RaidMax") or 1, 1)
				bName.Text = "RAID: " .. tostring(GameState:GetAttribute("RaidName") or "")
				bTime.Text = fmt((GameState:GetAttribute("RaidEnds") or now) - now)
				fill.Size = UDim2.fromScale(math.clamp(hp / max, 0, 1), 1)
				hpText.Text = F(hp) .. " / " .. F(max)
				local char = player.Character
				local r = char and char:FindFirstChild("HumanoidRootPart")
				local pos = GameState:GetAttribute("RaidPos")
				-- near the boss's BODY (not where it spawned): huge bosses like the Shadow King move around
				-- and are ~125 studs wide, so measure to its edge, like the bat's hit check does
				local boss = workspace:FindFirstChild("RaidBoss")
				local near = false
				if r and boss then
					local bcf, bext = boss:GetBoundingBox()
					local gap = ((r.Position - bcf.Position) * Vector3.new(1, 0, 1)).Magnitude
						- math.max(bext.X, bext.Z) / 2
					near = gap < math.max(45, bext.Y * 0.6) -- (a giant boss fills your screen from further away)
				elseif r and pos then
					near = (r.Position - pos).Magnitude < Config.RaidRange
				end
				local close = r ~= nil
					and near
					and r.Position.Z < Config.SafeZoneZ -- (in the raid's own stage: not the safe zone / next stage)
					and (function()
						local st = Config.StageAt(r.Position.Z)
						return st ~= nil and st.Key == GameState:GetAttribute("Raid")
					end)()
				-- (a window open - e.g. the "How It Works" card - goes on top: the big button steps aside)
				local windowOpen = false
				for _, c in ipairs(main:GetChildren()) do
					if c:IsA("Frame") and c.Visible and c:FindFirstChild("HeadTop") then
						windowOpen = true
						break
					end
				end
				atkHolder.Visible = false
				local holding = char ~= nil and char:FindFirstChild("Bat") ~= nil
				batHint.Visible = close and band.Visible and not windowOpen
				local pad = string.sub(UserInputService:GetLastInputType().Name, 1, 7) == "Gamepad"
				-- (PlayStation pads name the same buttons R2 / Triangle)
				local ok, nm = pcall(function()
					return UserInputService:GetStringForKeyCode(Enum.KeyCode.ButtonA)
				end)
				local ps = ok and nm == "ButtonCross"
				batHint.Text = holding
						and (pad and ("🏏 Walk up to it and press " .. (ps and "R2" or "RT") .. " to swing!") or ("🏏 Walk up to it and " .. TAP .. " to swing!"))
					or (
						pad and ("🏏 Press " .. (ps and "Triangle" or "Y") .. " for your weapon and hit it!")
						or "🏏 Take out your BAT and hit it!"
					)
				goHolder.Visible = not close and not workspace:GetAttribute("Resetting") -- (paused at night)
			else
				atkHolder.Visible = false
				batHint.Visible = false
			end
			task.wait(0.1)
		end
	end)
end

-- admins: an Admin pill right above the speed counter (same style as Shop / Index), plus F2
do
	local holder, face =
		flatButton("Admin", UDim2.fromOffset(126, 42), Color3.fromRGB(240, 70, 60), Color3.fromRGB(80, 10, 10), root)
	-- above the speed + cash block (92 tall, 10 up from the bottom). On a short screen (phone landscape) that
	-- would hit the Shop / Index menu, so it moves beside Index instead.
	local function place()
		local menuBottom = menu.Position.Y.Offset + menu.Size.Y.Offset
		if root.Size.Y.Offset - 122 - 42 < menuBottom + 8 then
			holder.AnchorPoint = Vector2.zero
			holder.Position = UDim2.fromOffset(12 + 126 + 10, menu.Position.Y.Offset + 55)
		else
			holder.AnchorPoint = Vector2.new(0, 1)
			holder.Position = UDim2.new(0, 12, 1, -122)
		end
	end
	root:GetPropertyChangedSignal("Size"):Connect(place)
	place()
	HUDArt.new("hud_admin", {
		Size = UDim2.fromOffset(32, 32),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0, 8, 0.5, 0),
		ZIndex = 3,
		Parent = face,
	})
	text({
		Size = UDim2.new(1, -46, 1, 0),
		Position = UDim2.fromOffset(46, 0),
		Text = "Admin",
		TextSize = 25,
		ZIndex = 3,
		Parent = face,
	}, LABEL_FONT, 2.5)
	UIKit.press(face, holder, function()
		main:SetAttribute("ToggleWindow", "Admin")
	end)
	local function upd()
		local t = player:GetAttribute("Tutorial")
		holder.Visible = player:GetAttribute("IsAdmin") == true and not (type(t) == "number" and t < 99)
	end
	player:GetAttributeChangedSignal("IsAdmin"):Connect(upd)
	player:GetAttributeChangedSignal("Tutorial"):Connect(upd)
	upd()
end
UserInputService.InputBegan:Connect(function(input, gp)
	if not gp and input.KeyCode == Enum.KeyCode.F2 and player:GetAttribute("IsAdmin") == true then
		SoundFX.Play("Click")
		main:SetAttribute("ToggleWindow", "Admin")
	end
end)

-- during the tutorial the HUD stays out of the way: no Shop / Index / speed + cash / night timer
local function tutorialHide()
	local t = player:GetAttribute("Tutorial")
	local on = not (type(t) == "number" and t < 99)
	menu.Visible, stats.Visible, band.Visible = on, on, on
end
player:GetAttributeChangedSignal("Tutorial"):Connect(tutorialHide)
tutorialHide()

-- =====================================================================
-- PHONES: Roblox's jump button lives in the bottom-right corner, right where the raid / forecast /
-- night rows sit. On touch screens those rows stack at the TOP right instead (under the top bar,
-- above the egg / pet buttons) - same rows, same look, just out of the thumb's way.
-- =====================================================================
if
	UserInputService.TouchEnabled or (game:GetService("RunService"):IsStudio() and workspace:GetAttribute("FakeTouch"))
then
	task.spawn(function()
		while true do
			local s = math.max(scale.Scale, 0.01)
			local y = math.max(64 / s, 96) -- (just under Roblox's top bar)
			for _, n in ipairs({ "RaidTimer", "Forecast", "NightTimer" }) do
				local row = root:FindFirstChild(n)
				if row and row:IsA("GuiObject") and row.Visible then
					row.AnchorPoint = Vector2.new(1, 0)
					row.Position = UDim2.new(1, -6, 0, y)
					y += row.AbsoluteSize.Y / s + 4
				end
			end
			task.wait(0.5)
		end
	end)
end
