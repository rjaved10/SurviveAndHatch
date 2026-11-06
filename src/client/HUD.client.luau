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
	local s = UIKit.hudScaleFor(vp.X, vp.Y, UserInputService.TouchEnabled)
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
-- on a short screen (a phone, now drawn bigger) the menu moves up so it, and the Slow Mode row under it, stays
-- clear of the Admin pill + the speed / cash block at the bottom; on a PC screen it stays at 283
local function placeMenu()
	local h = root.Size.Y.Offset
	menu.Position = UDim2.fromOffset(12, h >= 650 and 283 or math.max(70, math.floor(h * 0.3)))
end
root:GetPropertyChangedSignal("Size"):Connect(placeMenu)
placeMenu()
-- 3D MODEL ICONS (owner: "replace these icons too" / "all these too", after "make them actual models of the eggs" on
-- the Index tabs): each menu button shows a small real model, standing still (owner: "keep it still"), instead of a flat picture. Eggs and
-- pets are the game's own models; the cash stack, book and gear are built here from studded-look blocks.
local EggVisual = require(ReplicatedStorage:WaitForChild("EggVisual"))
local PetModels = require(ReplicatedStorage:WaitForChild("PetModels"))
local function blockModel(parts)
	local m = Instance.new("Model")
	for _, p in ipairs(parts) do
		local b = Instance.new("Part")
		b.Anchored, b.CanCollide, b.CastShadow = true, false, false
		b.Material = p.Mat or Enum.Material.SmoothPlastic
		b.Size, b.CFrame, b.Color = p[1], p[2], p[3]
		if p.Shape then
			b.Shape = p.Shape
		end
		b.Parent = m
	end
	return m
end
local MODEL_ICONS_SHOP
local MODEL_ICONS = {
	hud_shop = function() -- a stack of cash: dark-edged bills, gold bands, a white "$" plate on top (reads on green)
		local parts = {}
		for i = 0, 2 do
			local cf = CFrame.new(i * 0.1 - 0.1, i * 0.36, 0) * CFrame.Angles(0, math.rad(i * 8 - 8), 0)
			table.insert(parts, { Vector3.new(2.3, 0.34, 1.25), cf, Color3.fromRGB(20, 90, 30) })
			table.insert(parts, { Vector3.new(2.1, 0.36, 1.05), cf, Color3.fromRGB(130, 235, 110) })
			table.insert(parts, { Vector3.new(0.36, 0.4, 1.3), cf, Color3.fromRGB(255, 205, 40) })
		end
		table.insert(parts, { Vector3.new(0.7, 0.06, 0.7), CFrame.new(0.55, 0.92, 0), Color3.fromRGB(250, 250, 240) })
		table.insert(parts, { Vector3.new(0.12, 0.08, 0.5), CFrame.new(0.55, 0.96, 0), Color3.fromRGB(20, 90, 30) })
		return blockModel(parts)
	end,
	hud_index = function() -- a fat open-ish book: purple covers, white pages, gold spine
		local purple = Color3.fromRGB(200, 70, 235)
		return blockModel({
			{ Vector3.new(1.7, 0.18, 2.2), CFrame.new(0, -0.38, 0), purple },
			{ Vector3.new(1.6, 0.58, 2.06), CFrame.new(0.04, 0, 0), Color3.fromRGB(250, 248, 236) },
			{ Vector3.new(1.7, 0.18, 2.2), CFrame.new(0, 0.38, 0), purple },
			{ Vector3.new(0.22, 0.94, 2.22), CFrame.new(-0.84, 0, 0), Color3.fromRGB(255, 205, 50) },
			{ Vector3.new(0.7, 0.04, 0.7), CFrame.new(0.1, 0.48, 0), Color3.fromRGB(255, 205, 50) },
		})
	end,
	hud_rebirth = function()
		return EggVisual.Build("Cosmic", "Small") -- (a mutation look doesn't show this small; the Cosmic egg stands out)
	end,
	hud_eggs = function()
		return EggVisual.Build("Meadow", "Small")
	end,
	hud_gear = function() -- a sword crossed over a round orange shield (the Gear window)
		local steel, gold, wood =
			Color3.fromRGB(225, 232, 245), Color3.fromRGB(255, 200, 50), Color3.fromRGB(120, 70, 30)
		local tilt = CFrame.Angles(0, 0, math.rad(-40))
		return blockModel({
			{ Vector3.new(1.9, 1.9, 0.3), CFrame.new(0.15, -0.1, 0.25), Color3.fromRGB(255, 120, 30) },
			{ Vector3.new(1.4, 1.4, 0.34), CFrame.new(0.15, -0.1, 0.25), Color3.fromRGB(200, 70, 20) },
			{ Vector3.new(0.5, 0.5, 0.4), CFrame.new(0.15, -0.1, 0.25), gold },
			{ Vector3.new(0.34, 2.3, 0.18), tilt * CFrame.new(0, 0.55, -0.1), steel },
			{ Vector3.new(1.0, 0.22, 0.26), tilt * CFrame.new(0, -0.62, -0.1), gold },
			{ Vector3.new(0.24, 0.7, 0.24), tilt * CFrame.new(0, -1.05, -0.1), wood },
		})
	end,
	hud_pets = function()
		local m = PetModels.Build(Config.Eggs.Meadow.Pets[1], 1)
		for _, p in ipairs(m:GetDescendants()) do -- (invisible helper boxes would frame empty space)
			if p:IsA("BasePart") and p.Transparency >= 1 and p ~= m.PrimaryPart then
				p:Destroy()
			end
		end
		return m
	end,
	hud_speed = function() -- a chunky blue sneaker seen side-on: thick white sole, white laces, a white wing at the heel
		local blue, white = Color3.fromRGB(40, 140, 255), Color3.fromRGB(245, 245, 250)
		return blockModel({
			{ Vector3.new(2.4, 0.36, 1.0), CFrame.new(0.05, -0.5, 0), white }, -- sole
			{ Vector3.new(1.2, 0.9, 0.96), CFrame.new(-0.55, 0.12, 0), blue }, -- heel / ankle
			{ Vector3.new(1.1, 0.55, 0.96), CFrame.new(0.55, -0.06, 0), blue }, -- toe box
			{ Vector3.new(0.5, 0.36, 0.96), CFrame.new(1.0, -0.14, 0), blue }, -- toe tip
			{ Vector3.new(0.18, 0.06, 0.7), CFrame.new(0.1, 0.24, 0), white }, -- laces
			{ Vector3.new(0.18, 0.06, 0.7), CFrame.new(0.4, 0.2, 0), white },
			{ Vector3.new(0.9, 0.18, 0.06), CFrame.new(0.05, -0.1, -0.5), Color3.fromRGB(255, 70, 70) }, -- side stripe
			{ Vector3.new(0.75, 0.22, 0.06), CFrame.new(-0.95, 0.5, -0.5) * CFrame.Angles(0, 0, math.rad(25)), white }, -- wing
			{ Vector3.new(0.6, 0.18, 0.06), CFrame.new(-1.0, 0.28, -0.5) * CFrame.Angles(0, 0, math.rad(12)), white },
			{ Vector3.new(0.45, 0.14, 0.06), CFrame.new(-1.0, 0.08, -0.5), white },
		})
	end,
	hud_cash = function()
		return MODEL_ICONS_SHOP()
	end,
	gear = function() -- a silver cog: 8 teeth round a disc, dark hub
		local steel = Color3.fromRGB(200, 205, 215)
		local parts = {
			{
				Vector3.new(0.5, 1.9, 1.9),
				CFrame.Angles(0, math.rad(90), 0) * CFrame.Angles(0, 0, 0),
				steel,
				Shape = Enum.PartType.Cylinder,
			},
			{
				Vector3.new(0.56, 0.8, 0.8),
				CFrame.Angles(0, math.rad(90), 0),
				Color3.fromRGB(60, 64, 76),
				Shape = Enum.PartType.Cylinder,
			},
		}
		for i = 0, 7 do
			local a = math.rad(i * 45)
			table.insert(parts, {
				Vector3.new(0.5, 0.5, 0.5),
				CFrame.new(math.cos(a) * 1.05, math.sin(a) * 1.05, 0) * CFrame.Angles(0, 0, a),
				steel,
			})
		end
		return blockModel(parts)
	end,
}
MODEL_ICONS_SHOP = MODEL_ICONS.hud_shop
local ICON_VIEW = {
	hud_shop = Vector3.new(0.3, 1.1, -0.8),
	hud_cash = Vector3.new(0.3, 1.1, -0.8),
	hud_index = Vector3.new(0.45, 1.2, -0.7),
	hud_speed = Vector3.new(0.08, 0.22, -1),
	gear = Vector3.new(0.15, 0.2, -1),
}
-- some buttons use a rendered photo of a block-built design instead (owner: "this is supposed to be a shopping cart
-- with money in it" - tools/claude_design/hud_icons/Shop.js)
local PHOTO_ICONS = {
	hud_shop = "rbxassetid://119864310602447",
}
local function modelIcon(face: GuiObject, key: string, props: { [string]: any }): ViewportFrame?
	local build = MODEL_ICONS[key]
	local ok, m = pcall(function()
		return build and build()
	end)
	if not ok or not m then
		return nil
	end
	-- a model with a PHOTO (EggIcons / PetIcons "Icon" attribute): the photo instead of the live model, like ClientUI
	local photo = m:GetAttribute("Icon")
	if not photo and key == "hud_pets" then
		local okP, PetIcons = pcall(require, game:GetService("ReplicatedStorage"):WaitForChild("PetIcons"))
		photo = okP and PetIcons[Config.Eggs.Meadow.Pets[1].Name] or nil
	end
	if photo then
		local img = new("ImageLabel", {
			Name = "ModelIcon",
			BackgroundTransparency = 1,
			Image = photo,
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 3,
			Parent = face,
		})
		for k, v in pairs(props) do
			pcall(function()
				(img :: any)[k] = v
			end)
		end
		m:Destroy()
		return img :: any
	end
	local vp = new("ViewportFrame", {
		Name = "ModelIcon",
		BackgroundTransparency = 1,
		Ambient = Color3.fromRGB(200, 200, 210),
		LightColor = UIKit.WHITE,
		LightDirection = Vector3.new(0.6, -1.2, 1),
		ZIndex = 3,
		Parent = face,
	})
	for k, v in pairs(props) do
		(vp :: any)[k] = v
	end
	local cf, ext = m:GetBoundingBox()
	m:PivotTo(m:GetPivot() - cf.Position)
	m.Parent = vp
	local cam = new("Camera", { FieldOfView = 30, Parent = vp })
	vp.CurrentCamera = cam
	-- framed to fill the button: the camera backs off just enough for the model's bounding sphere, from the side
	-- that shows it best (flat things like cash and the book from above, the shoe from the side)
	local dir = (ICON_VIEW[key] or Vector3.new(0.35, 0.45, -1)).Unit
	cam.CFrame = CFrame.lookAt(dir * (ext.Magnitude / 2) / math.tan(math.rad(15)) * 0.92, Vector3.zero)
	return vp
end
local function pill(order: number, art: string, label: string, color: Color3, edge: Color3, onClick: () -> ())
	local holder, face = flatButton(label, UDim2.fromOffset(126, 42), color, edge, menu, order)
	if PHOTO_ICONS[art] then -- (a block-built design photo: tools/claude_design/hud_icons)
		new("ImageLabel", {
			Name = "PhotoIcon",
			Size = UDim2.fromOffset(40, 40), -- (inside the button's edge - owner: "its lowkey going into the button")
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 4, 0.5, 0),
			BackgroundTransparency = 1,
			Image = PHOTO_ICONS[art],
			ScaleType = Enum.ScaleType.Fit,
			ZIndex = 3,
			Parent = face,
		})
	elseif
		not modelIcon(face, art, {
			Size = UDim2.fromOffset(46, 46),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 2, 0.5, 0),
		})
	then
		HUDArt.new(art, {
			Size = UDim2.fromOffset(32, 32),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 8, 0.5, 0),
			ZIndex = 3,
			Parent = face,
		})
	end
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
-- Gear (Config.Gear - the Volcano pilot): your Weapon / Armor / Charm + gear-box loot
pill(3.7, "hud_gear", "Gear", Color3.fromRGB(255, 130, 30), Color3.fromRGB(80, 30, 6), function()
	main:SetAttribute("ToggleWindow", "Gear")
end)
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
		-- (only the boosts you BOUGHT - SpeedTier: guessing from the total multiplier hid the x2 offer whenever rebirths /
		-- the base SpeedGain made it 2 or more - owner: "keep the x2 speed why is it gone now")
		local tier = tonumber(player:GetAttribute("SpeedTier")) or 0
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

-- CAUGHT OFFER (owner: "when u get flung it hides the ui and only shows the buy speed button", "keep it on the
-- top", then "the speed pop up is annoying i just wanted u to make the button look more fancier like lightning bolts
-- in the button with animations"): the moment a disaster gets you, every other screen UI hides and only the
-- "+25K SPEED" pill (Speed Pack 3, sized to YOUR speed) shows at the top - lightning bolts strike inside it, an
-- electric edge runs round it, a big bolt wiggles off its side. Tap = buy; SHOW_FOR (3) seconds after you are caught (or a finished
-- purchase) the pill goes and the UI comes back.
do
	local MarketplaceService = game:GetService("MarketplaceService")
	local PACK = "SpeedPack2" -- (owner 2026-10-29: "can u make it speed pack 2")
	local SHOW_FOR = 3 -- seconds (owner: "end it after like 3 seconds after getting flung")
	local GOLD = Color3.fromRGB(255, 220, 50)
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
		local s = UIKit.hudScaleFor(vp.X, vp.Y, UserInputService.TouchEnabled)
		cScale.Scale = s
		canvas.Size = UDim2.fromOffset(vp.X / s, vp.Y / s)
	end
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(fit)
	fit()
	-- THE PILL (owner: "this speed button needs to be redone" -> "no like this" [the x2 Speed button] -> "but
	-- better"): the x2 Speed button's own look - flatButton, the same cyan, the same chunky white title + "ONLY N"
	-- row, the bolt poking out of its top - only bigger, with a gold edge that sweeps round it, a sparkle shine
	-- running across and a gentle pulse
	local holder, face = flatButton(
		"SpeedOffer",
		UDim2.fromOffset(250, 78),
		Color3.fromRGB(20, 215, 255),
		Color3.fromRGB(8, 34, 70),
		canvas,
		1
	)
	holder.AnchorPoint = Vector2.new(0.5, 0)
	holder.Position = UDim2.new(0.5, 0, 0, 96) -- (the canvas starts above the inset: lower, so the bolt shows)
	local pop = new("UIScale", { Parent = holder })
	local edge = new("UIStroke", { -- (owner: "no yellow outline" - kept off; the button's own dark border stays)
		Color = UIKit.WHITE,
		Thickness = 3,
		Enabled = false,
		ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
		Parent = face,
	})
	local edgeGrad = new("UIGradient", {
		Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, GOLD),
			ColorSequenceKeypoint.new(0.45, GOLD),
			ColorSequenceKeypoint.new(0.5, UIKit.WHITE),
			ColorSequenceKeypoint.new(0.55, GOLD),
			ColorSequenceKeypoint.new(1, GOLD),
		}),
		Parent = edge,
	})
	UIKit.shine(face, 1.8, 4)
	local strikes = {}
	-- FALLING BOLTS (owner: "add like little lightning bolts falling in the button animation"): small bolts drop
	-- through the button from top to bottom, staggered, fading as they fall (clipped to the face)
	face.ClipsDescendants = true
	local falling = {}
	for i = 1, 16 do -- (a bunch: 16 small bolts raining through it)
		-- (owner: "the bolts do not look like bolts" - the squashed bolt picture went blobby when this small: the
		-- lightning emoji keeps a clean zig-zag at any size)
		local img = new("TextLabel", {
			Size = UDim2.fromOffset(20 + (i % 3) * 6, 20 + (i % 3) * 6),
			AnchorPoint = Vector2.new(0.5, 0.5),
			BackgroundTransparency = 1,
			Text = "⚡",
			TextScaled = true,
			TextTransparency = 0.1,
			ZIndex = 2,
			Parent = face,
		})
		table.insert(falling, {
			I = img,
			X = ((i * 7) % 16 + 0.5) / 16,
			Off = i * 0.618,
			Spd = 0.9 + (i % 4) * 0.22,
			Rot = (i % 2 == 0) and 14 or -12,
		})
	end
	local flash = new("Frame", { Size = UDim2.fromScale(0, 0), BackgroundTransparency = 1, Parent = face })
	-- the bolt poking out of the top (like the x2 button's, bigger)
	local bigBolt = ShopArt.new("bolt", { -- (owner: "remove the big bolt" - kept hidden; only the falling bolts)
		Size = UDim2.fromOffset(70, 92),
		ScaleType = Enum.ScaleType.Stretch,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.new(0, 4, 0.5, -10),
		Rotation = -14,
		ZIndex = 8,
		Parent = holder,
	})
	local title = text({
		Size = UDim2.new(1, -12, 0, 48),
		Position = UDim2.fromOffset(6, 6),
		Text = "+25K Speed",
		TextSize = 42,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 5,
		Parent = holder,
	}, LABEL_FONT, 3.5)
	local row = new("Frame", {
		Size = UDim2.new(1, 0, 0, 26),
		Position = UDim2.new(0, 0, 1, -4),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundTransparency = 1,
		ZIndex = 5,
		Parent = holder,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 4),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local price = text({
		Size = UDim2.fromOffset(0, 26),
		AutomaticSize = Enum.AutomaticSize.X,
		Text = "ONLY 249",
		TextSize = 24,
		LayoutOrder = 1,
		ZIndex = 5,
		Parent = row,
	}, LABEL_FONT, 2.5)
	ShopArt.new("robux", { Size = UDim2.fromOffset(22, 22), LayoutOrder = 2, ZIndex = 5, Parent = row })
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
	local ROBLOX_GUIS = { TouchGui = true, Freecam = true, BubbleChat = true, Chat = true, RbxCameraUI = true }
	local shownAt, hideAt, nextStrike, strikeN = 0, 0, 0, 0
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
		title.Text = "+"
			.. F(
				Config.ShowSpeed(
					Config.SpeedPackAmount(PACK, player:GetAttribute("Speed") or 0),
					player:GetAttribute("Rebirths")
				)
			)
			.. " Speed"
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
				-- (only the game's own UI: TouchGui holds a phone's thumbstick + jump - hiding it froze phone players)
				if g:IsA("ScreenGui") and g ~= offerGui and g.Enabled and not ROBLOX_GUIS[g.Name] then
					g.Enabled = false
					table.insert(hidden, g)
				end
			end
			offerGui.Enabled = true
			pop.Scale = 0.3
			TweenService:Create(pop, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Scale = 1 }):Play()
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
		-- a new strike every ~0.35 s, cycling through the bolts (deterministic order, never two at once)
		if #strikes > 0 and t >= nextStrike then -- (the redone pill has no strike bolts: an empty list crashed every frame)
			strikeN = strikeN % #strikes + 1
			strikes[strikeN].At = t
			nextStrike = t + 0.35
			flash.BackgroundTransparency = 0.55
		end
		flash.BackgroundTransparency = math.min(1, flash.BackgroundTransparency + 0.06)
		for _, s in ipairs(strikes) do
			local age = t - s.At
			if age < 0.5 then
				-- bright pop, two quick flickers, then fade
				local flick = (age > 0.08 and age < 0.12) or (age > 0.18 and age < 0.21)
				s.I.ImageTransparency = flick and 0.7 or math.clamp(age / 0.5, 0, 1) ^ 2
				s.S.Scale = 1.25 - 0.35 * math.clamp(age / 0.15, 0, 1)
			else
				s.I.ImageTransparency = 1
			end
		end
		edgeGrad.Rotation = (t * 240) % 360
		edge.Enabled = false
		for _, f in ipairs(falling) do
			local u = ((t * f.Spd + f.Off) % 1.3) / 1.3 -- (0 = above the top, 1 = below the bottom)
			f.I.Position = UDim2.new(f.X, 0, -0.25 + u * 1.5, 0)
			f.I.Rotation = f.Rot + math.sin(t * 6 + f.Off * 9) * 6
			f.I.TextTransparency = 0.35 * u * u -- (solid most of the way, fading only near the bottom)
		end
		bigBolt.Visible = false
		if t - shownAt > 0.4 then
			pop.Scale = 1 + 0.06 * (0.5 + 0.5 * math.sin(t * 6))
		end
	end)
	UIKit.press(face, holder, function()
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
-- the speed icon: a block-built sneaker photo (tools/claude_design/hud_icons/Speed.js; owner: "i need a redesign
-- of the shoe it looks bad"), the same look as the cash stack under it
new("ImageLabel", {
	Name = "SpeedIcon",
	Size = UDim2.fromOffset(72, 72),
	Position = UDim2.fromOffset(-8, -22),
	BackgroundTransparency = 1,
	Image = "rbxassetid://74673976919823",
	ScaleType = Enum.ScaleType.Fit,
	ZIndex = 3,
	Parent = stats,
})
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
-- the cash icon: the block-built Claude Design cash stack (the Shop's Money tab photo; owner: "put this in the
-- bottom right for cash this looks better" - the cash counter, bottom-left)
new("ImageLabel", {
	Name = "CashIcon",
	-- (80 at y 33 hung off the bottom of the screen - owner: "moving off the screen"; then "move the cash down its too
	-- up": it sat on the shoe. Its picture has a clear margin, so the bottom edge can reach the screen's edge)
	Size = UDim2.fromOffset(66, 66),
	Position = UDim2.fromOffset(-4, 36),
	BackgroundTransparency = 1,
	Image = ShopArt.TABS.Money,
	ScaleType = Enum.ScaleType.Fit,
	ZIndex = 3,
	Parent = stats,
})
-- "$1.2M (x2)": your cash, then your cash BOOSTS (VIP, Cash Potion, friends, events - GameServer > Pens CashBoost)
local cashRow = new("Frame", {
	Size = UDim2.fromOffset(320, 48),
	Position = UDim2.fromOffset(78, 50),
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
local cashText = text({
	Size = UDim2.fromOffset(0, 48),
	AutomaticSize = Enum.AutomaticSize.X,
	Text = "$0",
	TextSize = 46,
	TextColor3 = Color3.fromRGB(110, 255, 40),
	LayoutOrder = 1,
	Parent = cashRow,
}, NUMBER_FONT, 3)
local cashMultText = text({
	Name = "CashMult",
	Size = UDim2.fromOffset(0, 48),
	AutomaticSize = Enum.AutomaticSize.X,
	Text = "(x2)",
	TextSize = 46,
	TextColor3 = Color3.fromRGB(255, 215, 50),
	LayoutOrder = 2,
	Visible = false,
	Parent = cashRow,
}, NUMBER_FONT, 3)
local function pop(t: TextLabel)
	local s = t:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = t })
	s.Scale = 1.12
	TweenService:Create(s, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
end
local function updSpeed()
	speedText.Text = F(Config.ShowSpeed(player:GetAttribute("Speed") or 0, player:GetAttribute("Rebirths")))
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
-- the cash boost "(x2)": pops in when it goes up, then breathes like the speed one
local cashMultScale = new("UIScale", { Parent = cashMultText })
local shownCashMult = tonumber(player:GetAttribute("CashBoost")) or 1
local function updCashMult()
	local m = tonumber(player:GetAttribute("CashBoost")) or 1
	cashMultText.Visible = m > 1.001
	cashMultText.Text = "(x" .. (m == math.floor(m) and tostring(m) or string.format("%.1f", m)) .. ")"
	if m > shownCashMult then
		cashMultScale.Scale = 1.8
		TweenService:Create(cashMultScale, TweenInfo.new(0.5, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	end
	shownCashMult = m
end
player:GetAttributeChangedSignal("CashBoost"):Connect(updCashMult)
updCashMult()
task.spawn(function()
	local t = 0
	while cashMultText.Parent do
		t += task.wait(0.03)
		if cashMultText.Visible and cashMultScale.Scale < 1.1 then
			cashMultScale.Scale = 1 + 0.05 * math.sin(t * 4 + 1)
		end
	end
end)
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
	Size = UDim2.fromOffset(52, 194),
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -9, 0, 290),
	BackgroundTransparency = 1,
	Parent = root,
}, { new("UIListLayout", { Padding = UDim.new(0, 17), SortOrder = Enum.SortOrder.LayoutOrder }) })
local function square(order: number, art: string, color: Color3, edge: Color3, panel: string)
	local holder, face = flatButton(panel, UDim2.fromOffset(50, 53), color, edge, right, order)
	if not modelIcon(face, art, { Size = UDim2.new(1, 0, 1, 0) }) then
		HUDArt.new(
			art,
			{ Size = UDim2.new(1, -12, 1, -12), Position = UDim2.fromOffset(6, 6), ZIndex = 3, Parent = face }
		)
	end
	UIKit.press(face, holder, function()
		main:SetAttribute("OpenPanel", panel)
	end)
	return holder
end
local eggBtn = square(1, "hud_eggs", Color3.fromRGB(232, 30, 30), Color3.fromRGB(60, 8, 8), "Growing")
square(2, "hud_pets", Color3.fromRGB(246, 140, 40), Color3.fromRGB(70, 30, 6), "Pets")
local setEggBadge = numberBadge(eggBtn, Color3.fromRGB(40, 180, 40), UDim2.new(1, -2, 1, -10))
-- ⚙️ SETTINGS (owner 2026-10-24: "this setting button menu needs a redisng" -> a full Settings window, ClientUI):
-- PC: under the Pets button. PHONES: it shows too now, but ABOVE the Egg / Pets buttons - under them it sat on the
-- jump button (owner: "make it so it doesn't intefer with the jump button")
do
	local phone = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
	local parent: Instance = right
	if phone then
		parent = new("Frame", {
			Name = "SettingsSlot",
			Size = UDim2.fromOffset(52, 56),
			AnchorPoint = Vector2.new(1, 1),
			Position = UDim2.new(1, -9, 0, 290 - 14),
			BackgroundTransparency = 1,
			Parent = root,
		})
	end
	local holder, face = flatButton(
		"Settings",
		UDim2.fromOffset(50, 53),
		Color3.fromRGB(128, 133, 146), -- (grey - owner: "shouldn't it be grey")
		Color3.fromRGB(34, 36, 44),
		parent,
		3
	)
	if not modelIcon(face, "gear", { Size = UDim2.new(1, 0, 1, 0) }) then
		new(
			"ImageLabel",
			{ -- (the BLOCK-BUILT gear, ink-outlined - owner: "the icon looks cheap"; tools/claude_design/potions/IconGear.js)
				Size = UDim2.new(1, -6, 1, -6),
				Position = UDim2.fromOffset(3, 3),
				BackgroundTransparency = 1,
				Image = "rbxassetid://120729028936695",
				ScaleType = Enum.ScaleType.Fit,
				ZIndex = 3,
				Parent = face,
			}
		)
	end
	_ = holder
	UIKit.press(face, holder, function()
		main:SetAttribute("ToggleWindow", "Settings")
	end)
end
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
		-- (NIGHT: pen eggs hatch 30x faster - shout it)
		if GameState:GetAttribute("Night") and (Config.NightGrowMult or 1) > 1 then
			nightText.Text = Config.NightGrowMult .. "x HATCH! " .. fmt((ends or now) - now)
		else
			nightText.Text = "in " .. fmt((ends or now) - now)
		end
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
	-- the boss bar (owner: "use figma to make the raid hud", "make it 100000x cooler" - Figma "Raid HUD - fighting"):
	-- a dark glossy panel, a red skull badge, RAID BOSS + the name, a fiery timer pill, the health bar with a white
	-- trail of the damage just done + segment ticks, 3 phase stars, and under it the TEAM SUPER meter
	local RED = Color3.fromRGB(230, 50, 44)
	local GOLDC = Color3.fromRGB(255, 210, 58)
	local bar = new("Frame", {
		Name = "RaidBar",
		Size = UDim2.fromOffset(700, 118),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 14), -- (right at the top of the screen)
		BackgroundTransparency = 1,
		Visible = false,
		Parent = root,
	})
	new("Frame", { -- shadow
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 6),
		BackgroundColor3 = Color3.fromRGB(10, 6, 18),
		Parent = bar,
	}, { UIKit.corner(20) })
	local panel = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(1, 1, 1),
		Parent = bar,
	}, {
		UIKit.corner(20),
		UIKit.border(INK, 5),
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(58, 43, 82), Color3.fromRGB(28, 20, 41)),
			Rotation = 90,
		}),
	})
	new("Frame", { -- gloss
		Size = UDim2.new(1, -20, 0, 9),
		Position = UDim2.fromOffset(10, 7),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.88,
		Parent = panel,
	}, { UIKit.corner(5) })
	local badge = new("Frame", {
		Size = UDim2.fromOffset(88, 88),
		Position = UDim2.fromOffset(-28, -16),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 4,
		Parent = bar,
	}, {
		UIKit.corner(44),
		UIKit.border(INK, 5),
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(255, 107, 94), Color3.fromRGB(168, 23, 28)),
			Rotation = 90,
		}),
	})
	text({
		Size = UDim2.fromScale(1, 1),
		Text = "💀",
		TextSize = 50,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 5,
		Parent = badge,
	}, LABEL_FONT, 0)
	local badgeScale = new("UIScale", { Parent = badge })
	text({
		Size = UDim2.fromOffset(200, 16),
		Position = UDim2.fromOffset(72, 10),
		Text = "RAID BOSS",
		TextSize = 15,
		TextColor3 = Color3.fromRGB(255, 138, 127),
		ZIndex = 3,
		Parent = bar,
	}, NUMBER_FONT, 2)
	local bName = text({
		Size = UDim2.fromOffset(470, 36),
		Position = UDim2.fromOffset(72, 24),
		Text = "",
		TextSize = 32,
		TextXAlignment = Enum.TextXAlignment.Left,
		ZIndex = 3,
		Parent = bar,
	}, NUMBER_FONT, 3.5)
	new("UITextSizeConstraint", { MaxTextSize = 32, MinTextSize = 16, Parent = bName })
	bName.TextScaled = true
	local timerPill = new("Frame", {
		Size = UDim2.fromOffset(124, 46),
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -14, 0, 14),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 3,
		Parent = bar,
	}, {
		UIKit.corner(23),
		UIKit.border(INK, 4),
		new("UIGradient", {
			Color = ColorSequence.new(Color3.fromRGB(255, 138, 94), Color3.fromRGB(212, 48, 42)),
			Rotation = 90,
		}),
	})
	local bTime = text({
		Size = UDim2.fromScale(1, 1),
		Text = "",
		TextSize = 26,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 4,
		Parent = timerPill,
	}, NUMBER_FONT, 3)
	local track = new("Frame", {
		Size = UDim2.new(1, -32, 0, 30),
		Position = UDim2.fromOffset(16, 66),
		BackgroundColor3 = Color3.fromRGB(14, 10, 22),
		ZIndex = 3,
		Parent = bar,
	}, { UIKit.corner(15), UIKit.border(INK, 4) })
	local trail = new("Frame", { -- the damage just done, catching up after a moment
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 3,
		Parent = track,
	}, { UIKit.corner(15) })
	local fill = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 4,
		Parent = track,
	}, {
		UIKit.corner(15),
		new("UIGradient", {
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 122, 107)),
				ColorSequenceKeypoint.new(0.5, RED),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(163, 22, 28)),
			}),
			Rotation = 90,
		}),
	})
	new("Frame", { -- gloss on the fill
		Size = UDim2.new(1, -8, 0.3, 0),
		Position = UDim2.fromOffset(4, 2),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.65,
		ZIndex = 5,
		Parent = fill,
	}, { UIKit.corner(5) })
	for i = 1, 9 do -- segment ticks
		new("Frame", {
			Size = UDim2.new(0, 3, 1, -6),
			Position = UDim2.new(i / 10, -1, 0, 3),
			BackgroundColor3 = Color3.fromRGB(14, 10, 22),
			BackgroundTransparency = 0.45,
			BorderSizePixel = 0,
			ZIndex = 6,
			Parent = track,
		})
	end
	local hpText = text({
		Size = UDim2.fromScale(1, 1),
		Text = "",
		TextSize = 20,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 7,
		Parent = track,
	}, NUMBER_FONT, 3)
	local stars = {}
	for i = 1, 3 do -- phase stars: lit as it drops past 75% / 50% / 25%
		stars[i] = text({
			Size = UDim2.fromOffset(30, 26),
			AnchorPoint = Vector2.new(0.5, 0),
			Position = UDim2.new(0.5, (i - 2) * 76, 0, 96),
			Text = "★",
			TextSize = 26,
			TextColor3 = Color3.fromRGB(74, 61, 99),
			TextXAlignment = Enum.TextXAlignment.Center,
			ZIndex = 4,
			Parent = bar,
		}, NUMBER_FONT, 2.5)
	end
	-- TEAM SUPER: every hit in the server fills it; full = SUPER SMASH! (GameServer > RaidJuice)
	local meter = new("Frame", {
		Name = "RaidSuperMeter",
		Size = UDim2.fromOffset(560, 46),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 1, 18),
		BackgroundTransparency = 1,
		Parent = bar,
	})
	local mTrack = new("Frame", {
		Size = UDim2.new(1, -48, 0, 26),
		Position = UDim2.fromOffset(24, 10),
		BackgroundColor3 = Color3.fromRGB(14, 10, 22),
		Parent = meter,
	}, { UIKit.corner(13), UIKit.border(INK, 4) })
	local mFill = new("Frame", {
		Size = UDim2.fromScale(0, 1),
		BackgroundColor3 = Color3.new(1, 1, 1),
		ZIndex = 2,
		Parent = mTrack,
	}, {
		UIKit.corner(13),
		new("UIGradient", {
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 246, 168)),
				ColorSequenceKeypoint.new(0.5, GOLDC),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 138, 28)),
			}),
			Rotation = 90,
		}),
	})
	local mGlow = new("UIStroke", { Color = GOLDC, Thickness = 0, Transparency = 0.2, Parent = mTrack })
	local mText = text({
		Size = UDim2.fromScale(1, 1),
		Text = "TEAM SUPER  0%",
		TextSize = 15,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 4,
		Parent = mTrack,
	}, NUMBER_FONT, 2.5)
	local mBolts = {}
	for i, side in ipairs({ 0, 1 }) do
		mBolts[i] = ShopArt.new("bolt", {
			Size = UDim2.fromOffset(30, 46),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(side, side == 0 and 12 or -12, 0.5, 0),
			Rotation = side == 0 and -10 or 10,
			ScaleType = Enum.ScaleType.Stretch,
			ZIndex = 5,
			Parent = meter,
		})
	end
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
	goHolder.Position = UDim2.new(0.5, 0, 1, 70) -- (under the TEAM SUPER meter)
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

	-- your BAT hit the boss (GameServer > Raids.batHit): the damage pops up on it - white hits, gold CRITs, big pink
	-- WEAK SPOT! hits - popping in with an overshoot and floating up
	local KINDS = {
		hit = { Size = 34, Color = Color3.fromRGB(255, 255, 255) },
		crit = {
			Size = 46,
			Color = Color3.fromRGB(255, 214, 60),
			Tag = "CRIT!",
			TagColor = Color3.fromRGB(255, 90, 79),
		},
		weak = {
			Size = 54,
			Color = Color3.fromRGB(255, 90, 216),
			Tag = "WEAK SPOT!",
			TagColor = Color3.fromRGB(255, 214, 246),
		},
	}
	local function popup(dmg, kind)
		local boss = workspace:FindFirstChild("RaidBoss")
		if not boss then
			return
		end
		local k = KINDS[kind or "hit"] or KINDS.hit
		local bb = new("BillboardGui", {
			Size = UDim2.fromOffset(260, 110),
			StudsOffsetWorldSpace = Vector3.new(math.random(-5, 5), math.random(5, 10), 0),
			AlwaysOnTop = true,
			LightInfluence = 0,
			Adornee = boss.PrimaryPart or boss:FindFirstChildWhichIsA("BasePart", true),
			Parent = playerGui,
		})
		local box = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = bb })
		local sc = new("UIScale", { Scale = 0.3, Parent = box })
		local labels = {}
		if k.Tag then
			table.insert(
				labels,
				text({
					Size = UDim2.new(1, 0, 0, 30),
					Position = UDim2.fromOffset(0, 4),
					Text = k.Tag,
					TextSize = 26,
					TextColor3 = k.TagColor,
					TextXAlignment = Enum.TextXAlignment.Center,
					Rotation = kind == "weak" and -5 or 6,
					Parent = box,
				}, NUMBER_FONT, 3)
			)
		end
		table.insert(
			labels,
			text({
				Size = UDim2.new(1, 0, 0, k.Size + 10),
				Position = UDim2.fromOffset(0, k.Tag and 30 or 30),
				Text = F(dmg),
				TextSize = k.Size,
				TextColor3 = k.Color,
				TextXAlignment = Enum.TextXAlignment.Center,
				Rotation = kind == "weak" and -5 or kind == "crit" and 6 or 0,
				Parent = box,
			}, NUMBER_FONT, math.max(3, k.Size * 0.1))
		)
		TweenService:Create(sc, TweenInfo.new(0.28, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		TweenService:Create(
			bb,
			TweenInfo.new(0.9, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
			{ StudsOffsetWorldSpace = bb.StudsOffsetWorldSpace + Vector3.new(0, 6, 0) }
		):Play()
		task.delay(0.55, function()
			for _, l in ipairs(labels) do
				TweenService:Create(l, TweenInfo.new(0.35), { TextTransparency = 1 }):Play()
				local st = l:FindFirstChildOfClass("UIStroke")
				if st then
					TweenService:Create(st, TweenInfo.new(0.35), { Transparency = 1 }):Play()
				end
			end
		end)
		task.delay(0.95, function()
			bb:Destroy()
		end)
	end
	-- COMBO: your hits in a row (each within COMBO_GAP s) - "x12 COMBO!" on a spinning burst, right side
	local COMBO_GAP = 1.6
	local combo, lastHitAt = 0, 0
	local comboBox = new("Frame", {
		Name = "RaidCombo",
		Size = UDim2.fromOffset(250, 170),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -40, 0.42, 0),
		Rotation = 10,
		BackgroundTransparency = 1,
		Visible = false,
		Parent = root,
	})
	local comboRays = UIKit.rays(comboBox, UDim2.fromScale(0.5, 0.45), 1.05, Color3.fromRGB(255, 106, 42), 1)
	comboRays.ImageTransparency = 0.15
	local comboNum = text({
		Size = UDim2.new(1, 0, 0, 90),
		Position = UDim2.fromOffset(0, 18),
		Text = "x0",
		TextSize = 80,
		TextColor3 = Color3.fromRGB(255, 227, 106),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 3,
		Parent = comboBox,
	}, NUMBER_FONT, 7)
	text({
		Size = UDim2.new(1, 0, 0, 40),
		Position = UDim2.fromOffset(0, 104),
		Text = "COMBO!",
		TextSize = 34,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 3,
		Parent = comboBox,
	}, NUMBER_FONT, 4)
	local comboScale = new("UIScale", { Parent = comboBox })
	local function addCombo()
		local t = os.clock()
		combo = (t - lastHitAt <= COMBO_GAP) and combo + 1 or 1
		lastHitAt = t
		if combo >= 3 then
			comboNum.Text = "x" .. combo
			comboBox.Visible = true
			comboScale.Scale = 1.3
			TweenService:Create(comboScale, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Scale = 1 }):Play()
		end
	end
	-- SUPER SMASH! (Figma "Raid HUD - SUPER ready"): the team meter is full - a huge glowing button, everyone taps
	-- within the window, then one giant combined hit
	local SuperEvent = Remotes:WaitForChild("RaidSuper", 30) :: RemoteEvent?
	local superHolder = new("Frame", {
		Name = "RaidSuperSmash",
		Size = UDim2.fromOffset(640, 140),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -162),
		BackgroundTransparency = 1,
		Visible = false,
		Parent = root,
	})
	local superRays = UIKit.rays(superHolder, UDim2.fromScale(0.5, 0.5), 3.2, Color3.fromRGB(255, 227, 106), 1)
	superRays.ImageTransparency = 0.25
	new("Frame", {
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 12),
		BackgroundColor3 = Color3.fromRGB(138, 58, 6),
		ZIndex = 2,
		Parent = superHolder,
	}, { UIKit.corner(34), UIKit.border(INK, 6) })
	local superFace = new("TextButton", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.new(1, 1, 1),
		AutoButtonColor = false,
		Text = "",
		ZIndex = 3,
		Parent = superHolder,
	}, {
		UIKit.corner(34),
		UIKit.border(INK, 6),
		new("UIGradient", {
			Color = ColorSequence.new({
				ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 242, 122)),
				ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 194, 28)),
				ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 122, 28)),
			}),
			Rotation = 90,
		}),
	})
	new("Frame", { -- gloss
		Size = UDim2.new(1, -40, 0, 30),
		Position = UDim2.fromOffset(20, 9),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.6,
		ZIndex = 4,
		Parent = superFace,
	}, { UIKit.corner(15) })
	UIKit.shine(superFace, 1.2, 5)
	superFace.ClipsDescendants = true
	local superTitle = text({
		Size = UDim2.new(1, -40, 0, 74),
		Position = UDim2.fromOffset(20, 14),
		Text = "SUPER SMASH!",
		TextSize = 64,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 6,
		Parent = superFace,
	}, NUMBER_FONT, 7)
	local superSub = text({
		Size = UDim2.new(1, -40, 0, 30),
		Position = UDim2.fromOffset(20, 92),
		Text = "",
		TextSize = 24,
		TextColor3 = Color3.fromRGB(122, 42, 0),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 6,
		Parent = superFace,
	}, NUMBER_FONT, 0)
	local superBolts = {}
	for i, side in ipairs({ 0, 1 }) do
		superBolts[i] = ShopArt.new("bolt", {
			Size = UDim2.fromOffset(80, 130),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(side, side == 0 and -6 or 6, 0.42, 0),
			ScaleType = Enum.ScaleType.Stretch,
			ZIndex = 8,
			Parent = superHolder,
		})
	end
	local cdBall = new("Frame", {
		Size = UDim2.fromOffset(86, 86),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(1, 46, 0.5, 0),
		BackgroundColor3 = Color3.fromRGB(28, 20, 41),
		ZIndex = 3,
		Parent = superHolder,
	}, { UIKit.corner(43), UIKit.border(GOLDC, 7) })
	local cdText = text({
		Size = UDim2.fromScale(1, 1),
		Text = "5",
		TextSize = 48,
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 4,
		Parent = cdBall,
	}, NUMBER_FONT, 4)
	local superScale = new("UIScale", { Parent = superHolder })
	local tappedFor = nil -- the window (its end time) you already tapped in
	local function superOpen()
		local ends = GameState:GetAttribute("RaidSuperEnds")
		return type(ends) == "number" and ends > workspace:GetServerTimeNow(), ends
	end
	local function tapSuper()
		local open, ends = superOpen()
		if not open or tappedFor == ends or not SuperEvent then
			return
		end
		tappedFor = ends
		SuperEvent:FireServer()
		SoundFX.Play("Click")
		superScale.Scale = 0.85
		TweenService:Create(superScale, TweenInfo.new(0.3, Enum.EasingStyle.Back), { Scale = 1 }):Play()
	end
	UIKit.press(superFace, superHolder, tapSuper)
	UserInputService.InputBegan:Connect(function(input, gp)
		if not gp and (input.KeyCode == Enum.KeyCode.F or input.KeyCode == Enum.KeyCode.ButtonX) then
			tapSuper()
		end
	end)
	-- the big TEAM SMASH! result in the middle of the screen
	local smashText = text({
		Name = "RaidTeamSmash",
		Size = UDim2.fromOffset(900, 150),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.4),
		Text = "",
		TextSize = 72,
		TextColor3 = Color3.fromRGB(255, 227, 106),
		TextXAlignment = Enum.TextXAlignment.Center,
		Visible = false,
		ZIndex = 20,
		Parent = root,
	}, NUMBER_FONT, 7)
	local smashScale = new("UIScale", { Parent = smashText })
	local flash = new("Frame", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(255, 240, 180),
		BackgroundTransparency = 1,
		ZIndex = 19,
		Parent = root,
	})
	local FxEvent = Remotes:WaitForChild("Fx", 30)
	if FxEvent then
		FxEvent.OnClientEvent:Connect(function(kind, a, b)
			if kind == "RaidHit" and type(a) == "number" then
				popup(a, b)
				addCombo()
			elseif kind == "RaidSuperHit" and type(a) == "number" then
				smashText.Text = "TEAM SMASH!  -" .. F(a) .. "\nx" .. tostring(b or 1) .. " RAIDERS"
				smashText.Visible = true
				smashText.TextTransparency = 0
				smashScale.Scale = 0.3
				TweenService:Create(smashScale, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Scale = 1 }):Play()
				flash.BackgroundTransparency = 0.3
				TweenService:Create(flash, TweenInfo.new(0.6), { BackgroundTransparency = 1 }):Play()
				task.delay(1.8, function()
					TweenService:Create(smashText, TweenInfo.new(0.4), { TextTransparency = 1 }):Play()
					task.delay(0.45, function()
						smashText.Visible = false
					end)
				end)
			end
		end)
	end
	-- animate the raid bits every frame (bolts wiggle, rays spin, the button breathes)
	local lastHp, trailBusy = nil, false
	RunService.RenderStepped:Connect(function()
		local t = os.clock()
		if comboBox.Visible then
			comboRays.Rotation = (t * 60) % 360
			if t - lastHitAt > COMBO_GAP then
				comboBox.Visible = false
				combo = 0
			end
		end
		if bar.Visible then
			for i, bo in ipairs(mBolts) do
				bo.Rotation = (i == 1 and -10 or 10) + 8 * math.sin(t * 8 + i)
			end
			badgeScale.Scale = 1 + 0.04 * math.sin(t * 4)
		end
		if superHolder.Visible then
			superRays.Rotation = (t * 40) % 360
			for i, bo in ipairs(superBolts) do
				bo.Rotation = (i == 1 and -16 or 16) + 10 * math.sin(t * 10 + i)
			end
			if superScale.Scale > 0.99 then
				superScale.Scale = 1 + 0.05 * (0.5 + 0.5 * math.sin(t * 8))
			end
		end
	end)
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
				bName.Text = string.upper(tostring(GameState:GetAttribute("RaidName") or ""))
				bTime.Text = "⏱ " .. fmt((GameState:GetAttribute("RaidEnds") or now) - now)
				local k = math.clamp(hp / max, 0, 1)
				fill.Size = UDim2.fromScale(k, 1)
				if lastHp ~= hp then
					lastHp = hp
					if not trailBusy then -- (the white trail catches up a moment after the hit)
						trailBusy = true
						task.delay(0.35, function()
							TweenService:Create(trail, TweenInfo.new(0.4), { Size = fill.Size }):Play()
							trailBusy = false
						end)
					end
				end
				if trail.Size.X.Scale < k then
					trail.Size = fill.Size
				end
				hpText.Text = math.ceil(k * 100) .. "%  ·  " .. F(hp) .. " / " .. F(max)
				for i, st in ipairs(stars) do
					st.TextColor3 = k <= 1 - i * 0.25 and GOLDC or Color3.fromRGB(74, 61, 99)
				end
				-- the team meter + SUPER SMASH
				local sp = math.clamp(tonumber(GameState:GetAttribute("RaidSuper")) or 0, 0, 1)
				local open, ends = superOpen()
				mFill.Size = UDim2.fromScale(open and 1 or sp, 1)
				mText.Text = open and "⚡ TEAM SUPER READY! ⚡" or ("TEAM SUPER  " .. math.floor(sp * 100) .. "%")
				mGlow.Thickness = open and 4 + 2 * math.sin(os.clock() * 10) or 0
				local raider = (player:GetAttribute("RaidHP") or 0) > 0
				superHolder.Visible = open and raider and band.Visible
				if open then
					local taps = GameState:GetAttribute("RaidSuperTaps") or 0
					local of = math.max(GameState:GetAttribute("RaidRaiders") or 1, taps)
					cdText.Text = tostring(math.max(0, math.ceil(ends - now)))
					if tappedFor == ends then
						superTitle.Text = "READY! ✓"
						superSub.Text = "WAITING FOR THE TEAM  ·  " .. taps .. " / " .. of
					else
						superTitle.Text = "SUPER SMASH!"
						superSub.Text = (
							UserInputService.TouchEnabled and "EVERYONE TAP NOW!" or "EVERYONE CLICK NOW! [F]"
						)
							.. "  ·  "
							.. taps
							.. " / "
							.. of
							.. " READY"
					end
				end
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
				batHint.Visible = close and band.Visible and not windowOpen and not superHolder.Visible
				local pad = string.sub(UserInputService:GetLastInputType().Name, 1, 7) == "Gamepad"
				-- (PlayStation pads name the same buttons R2 / Triangle)
				local ok, nm = pcall(function()
					return UserInputService:GetStringForKeyCode(Enum.KeyCode.ButtonA)
				end)
				local ps = ok and nm == "ButtonCross"
				batHint.Text = holding
						and (pad and ("💎 Hit the glowing crystal for x3!  (" .. (ps and "R2" or "RT") .. ")") or "💎 Smash the glowing crystal for x3 damage!")
					or (
						pad and ("🏏 Press " .. (ps and "Triangle" or "Y") .. " for your weapon and hit it!")
						or "🏏 Take out your BAT and hit it!"
					)
				goHolder.Visible = not close and not workspace:GetAttribute("Resetting") -- (paused at night)
			else
				atkHolder.Visible = false
				batHint.Visible = false
				superHolder.Visible = false
				comboBox.Visible = false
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

-- PHONES: a window covers most of the screen - the HUD (menu, speed + cash, timers, Admin) steps aside while one
-- is open, instead of drawing on top of it (owner: the Shop / Rebirth windows had the HUD all over them)
if UserInputService.TouchEnabled then
	task.spawn(function()
		while root.Parent do
			local open = false
			for _, c in ipairs(main:GetChildren()) do
				if c:IsA("Frame") and c.Visible and c:FindFirstChild("HeadTop") then
					open = true
					break
				end
			end
			if root.Visible == open then
				root.Visible = not open
			end
			task.wait(0.1)
		end
	end)
end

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

-- "You earn $X/Day offline! 💤" across the top while you stand in your own pen
-- (owner: just text, nothing else; the sum is GameServer.Pens' OfflinePerDay - the same as the login payout)
do
	-- (three plain labels in a row, not one RichText label: the outline round the green <font> part smeared into a
	-- dark-green blur - owner "the text is weird and not clear")
	local label = new("Frame", {
		Name = "OfflineEarn",
		Size = UDim2.fromOffset(0, 56),
		AutomaticSize = Enum.AutomaticSize.X,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 14),
		BackgroundTransparency = 1,
		Visible = false,
		Parent = root,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			SortOrder = Enum.SortOrder.LayoutOrder,
			Padding = UDim.new(0, 0),
		}),
	})
	local function part(order, color)
		local t = text({
			Size = UDim2.fromOffset(0, 56),
			AutomaticSize = Enum.AutomaticSize.X,
			Text = "",
			TextSize = 46,
			TextColor3 = color,
			LayoutOrder = order,
			Parent = label,
		}, Font.fromEnum(Enum.Font.FredokaOne), 4) -- (owner's reference: chunky round white text, the cash in green)
		local st = t:FindFirstChildOfClass("UIStroke")
		if st then
			st.LineJoinMode = Enum.LineJoinMode.Round
		end
		return t
	end
	local pre = part(1, UIKit.WHITE)
	local cash = part(2, Color3.fromRGB(60, 255, 42))
	local post = part(3, UIKit.WHITE)
	pre.Text = "You earn"
	new("UIPadding", { PaddingRight = UDim.new(0, 12), Parent = pre }) -- (the space before the cash)
	post.Text = "/Day offline! 😈"
	local function myPen(): Model?
		local hub = workspace:FindFirstChild("Hub")
		local pens = hub and hub:FindFirstChild("Pens")
		for _, pen in ipairs(pens and pens:GetChildren() or {}) do
			if pen:IsA("Model") and pen:GetAttribute("Owner") == player.UserId then
				return pen
			end
		end
		return nil
	end
	task.spawn(function()
		while true do
			local show = false
			local perDay = player:GetAttribute("OfflinePerDay") or 0
			local char = player.Character
			local hrp = char and char:FindFirstChild("HumanoidRootPart") :: BasePart?
			local pen = hrp and perDay > 0 and myPen()
			if pen and hrp then
				-- the pen FLOOR's own edges (Pens sets Center / Size / SizeZ) - the model's box also takes in the
				-- treadmill and sign out in front of the gate (owner: "when outside pen i shouldn't see the you earn")
				local c, sx = pen:GetAttribute("Center"), pen:GetAttribute("WorldSizeX") or pen:GetAttribute("Size")
				local sz = pen:GetAttribute("WorldSizeZ") or pen:GetAttribute("SizeZ") or sx
				if typeof(c) == "Vector3" and sx then
					local rel = hrp.Position - c
					show = math.abs(rel.X) <= sx / 2 and math.abs(rel.Z) <= sz / 2
				end
			end
			if show then
				cash.Text = "$" .. F(perDay)
			end
			label.Visible = show
			task.wait(0.25)
		end
	end)
end
