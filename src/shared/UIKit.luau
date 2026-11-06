--!strict
-- UIKit: the Survive & Hatch window style, trained on the reference game's UI
-- (studded title bars with glass streaks, red square X, dark studded body, "-- SECTION --" headers,
-- art tiles with a gift + price button, art-only side tabs). Every builder uses the same
-- constants, so all windows match. Depth stack on every button: shadow (blue-shifted),
-- gradient on the face, lift highlight from the top, one outline thickness.
local TweenService = game:GetService("TweenService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local SoundFX = require(ReplicatedStorage:WaitForChild("SoundFX"))
local AIIcons = require(ReplicatedStorage:WaitForChild("AIIcons"))

local K = {}
-- optional: function(parent) that draws the Robux glyph filling `parent` (set by ClientUI)
K.robuxArt = nil :: ((GuiObject) -> ())?
-- optional: function(name, props) -> ImageLabel for flat glyphs ("gift", "robux"), set by the UI that loads ShopArt
K.glyph = nil :: ((string, { [string]: any }) -> ImageLabel)?
-- optional: function(img, name) -> true if it drew `name` from a newer art sheet
K.extraArt = nil :: ((ImageLabel, string) -> boolean)?

-- ---------------------------------------------------------------- the trained template
K.STUD = "rbxassetid://85966910078391" -- the map's stud overlay, reused so UI and world match
K.FONT = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Heavy) -- reference: heavy, squared
K.FONT_BOLD = Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Bold)
K.WHITE = Color3.new(1, 1, 1)
K.INK = Color3.fromRGB(20, 21, 28) -- every outline and border
K.BORDER = 3 -- every border, everywhere (px)
K.RADIUS = 6 -- windows, tiles, buttons
K.BODY = Color3.fromRGB(62, 62, 68) -- grey studded body (reference) -- window body (studded)
K.INSET = Color3.fromRGB(46, 46, 52) -- panels inside the body
K.GREEN = Color3.fromRGB(104, 236, 24) -- buy buttons, Shop title bar (bright lime)
K.SKY = Color3.fromRGB(96, 206, 246) -- Index title bar, World tab
K.RED = Color3.fromRGB(222, 18, 18) -- close X, "New!", cash price
K.GIFT = Color3.fromRGB(196, 50, 230)
K.GOLD = Color3.fromRGB(255, 222, 46) -- FEATURED header, timers on banners
K.TILE_BLUE = Color3.fromRGB(42, 170, 240)
K.TILE_GREEN = Color3.fromRGB(64, 196, 54)
K.AMOUNT_GREEN = Color3.fromRGB(104, 255, 70)

local function darken(c: Color3, a: number)
	return c:Lerp(Color3.new(0, 0, 0), a)
end
local function lighten(c: Color3, a: number)
	return c:Lerp(K.WHITE, a)
end
-- shadows are the base colour darkened AND shifted slightly blue (never flat grey/black)
function K.shadowOf(c: Color3): Color3
	local d = darken(c, 0.55)
	return Color3.new(d.R * 0.85, d.G * 0.9, math.min(1, d.B * 1.1 + 0.06))
end
K.darken, K.lighten = darken, lighten

function K.new(class: string, props: { [string]: any }?, children: { Instance }?): any
	local o = Instance.new(class)
	local parent = nil
	for k, v in pairs(props or {}) do
		if k == "Parent" then
			parent = v
		else
			(o :: any)[k] = v
		end
	end
	for _, c in ipairs(children or {}) do
		c.Parent = o
	end
	if parent then
		o.Parent = parent
	end
	return o
end
local new = K.new

function K.corner(r: number?)
	return new("UICorner", { CornerRadius = UDim.new(0, r or K.RADIUS) })
end
function K.border(c: Color3?, t: number?)
	return new(
		"UIStroke",
		{ Color = c or K.INK, Thickness = t or K.BORDER, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }
	)
end
function K.grad(top: Color3, bottom: Color3, rot: number?)
	return new("UIGradient", { Color = ColorSequence.new(top, bottom), Rotation = rot or 90 })
end
-- a gradient background layer (never put a UIGradient on a CanvasGroup: it tints every child)
function K.fill(parent: GuiObject, top: Color3, bottom: Color3)
	return new("Frame", {
		Name = "Fill",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = K.WHITE,
		BorderSizePixel = 0,
		ZIndex = 0,
		Parent = parent,
	}, { K.corner(), K.grad(top, bottom) })
end
-- text: one outline rule (ClientUI fits every text outline to 10% of its height)
function K.text(props: { [string]: any })
	local t = new("TextLabel", {
		BackgroundTransparency = 1,
		FontFace = K.FONT,
		TextColor3 = K.WHITE,
		TextScaled = true,
	})
	for k, v in pairs(props) do
		if k == "Parent" then
			continue
		end
		(t :: any)[k] = v
	end
	new("UIStroke", { Color = K.INK, Thickness = 2 }).Parent = t
	t.Parent = props.Parent
	return t
end
-- the stud texture over a surface (title bars, bodies, tiles)
function K.studs(parent: Instance, transparency: number?, tile: number?)
	return new("ImageLabel", {
		Name = "Studs",
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Image = K.STUD,
		ImageTransparency = transparency or 0.82,
		ScaleType = Enum.ScaleType.Tile,
		TileSize = UDim2.fromOffset(tile or 22, tile or 22),
		ZIndex = 0,
		Parent = parent,
	}, { K.corner() })
end
function K.art(name: string, props: { [string]: any })
	local i = new("ImageLabel", { BackgroundTransparency = 1, ScaleType = Enum.ScaleType.Fit })
	-- an image id itself (a model photo - e.g. the Gear window's tabs), else the FLUX art sheets (ShopArt/HUDArt,
	-- wired in by the UI), the older AI icons last
	if string.sub(name, 1, 13) == "rbxassetid://" then
		i.Image = name
	elseif not (K.extraArt and K.extraArt(i, name)) then
		AIIcons.apply(i, name)
	end
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(i :: any)[k] = v
		end
	end
	i.Parent = props.Parent
	return i
end

-- ---------------------------------------------------------------- motion (owner rule)
-- hover grows, press dips onto the shadow, click sound
function K.press(hit: GuiButton, body: GuiObject, onClick: (() -> ())?)
	local scale = body:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = body })
	local hovering = false
	hit.MouseEnter:Connect(function()
		hovering = true
		TweenService:Create(scale, TweenInfo.new(0.15, Enum.EasingStyle.Back), { Scale = 1.06 }):Play()
		SoundFX.Play("Hover")
	end)
	hit.MouseLeave:Connect(function()
		hovering = false
		TweenService:Create(scale, TweenInfo.new(0.12), { Scale = 1 }):Play()
	end)
	hit.MouseButton1Down:Connect(function()
		TweenService:Create(scale, TweenInfo.new(0.06), { Scale = 0.93 }):Play()
	end)
	hit.Activated:Connect(function()
		scale.Scale = 0.93
		TweenService:Create(scale, TweenInfo.new(0.24, Enum.EasingStyle.Back), { Scale = hovering and 1.06 or 1 })
			:Play()
		SoundFX.Play("Click")
		if onClick then
			onClick()
		end
	end)
end

-- ---------------------------------------------------------------- buttons (full depth stack)
-- returns {Holder, Face, Label}; Face is the clickable part
function K.button(props: { [string]: any })
	local color: Color3 = props.Color or K.GREEN
	local holder = new("Frame", {
		Name = props.Name or "Button",
		Size = props.Size,
		Position = props.Position or UDim2.new(),
		AnchorPoint = props.AnchorPoint or Vector2.zero,
		BackgroundTransparency = 1,
		LayoutOrder = props.LayoutOrder or 0,
		ZIndex = props.ZIndex or 1,
		Parent = props.Parent,
	})
	-- 1 shadow: offset down, blue-shifted
	new("Frame", {
		Name = "Shadow",
		Size = UDim2.fromScale(1, 1),
		Position = UDim2.fromOffset(0, 4),
		BackgroundColor3 = K.shadowOf(color),
		ZIndex = props.ZIndex or 1,
		Parent = holder,
	}, { K.corner(props.Radius), K.border() })
	-- 2 gradient on the face
	local face = new("TextButton", {
		Name = "Face",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color,
		AutoButtonColor = false,
		Text = "",
		ZIndex = props.ZIndex or 1,
		Parent = holder,
	}, { K.corner(props.Radius), K.border(), K.grad(lighten(color, 0.12), darken(color, 0.12)) })
	if props.Studs then
		K.studs(face, 0.85, 14)
	end
	-- 3 lift from the top
	new("Frame", {
		Name = "Lift",
		Size = UDim2.new(1, -8, 0, 3),
		Position = UDim2.fromOffset(4, 3),
		BackgroundColor3 = K.WHITE,
		BackgroundTransparency = 0.55,
		BorderSizePixel = 0,
		ZIndex = props.ZIndex or 1,
		Parent = face,
	}, { K.corner(2) })
	-- 4 outline: K.border() above + the one text-outline rule
	local lbl = nil
	if props.Text then
		lbl = K.text({
			Name = "Label",
			Size = UDim2.new(1, props.IconName and -46 or -12, 0.72, 0),
			AnchorPoint = Vector2.new(props.IconName and 0 or 0.5, 0.5),
			Position = props.IconName and UDim2.new(0, 42, 0.5, 0) or UDim2.fromScale(0.5, 0.5),
			Text = props.Text,
			ZIndex = props.ZIndex or 1,
			Parent = face,
		})
	end
	if props.IconName then
		K.art(props.IconName, {
			Size = UDim2.new(0, 32, 0.8, 0),
			AnchorPoint = Vector2.new(0, 0.5),
			Position = UDim2.new(0, 6, 0.5, 0),
			ZIndex = props.ZIndex or 1,
			Parent = face,
		})
	end
	K.press(face, holder, props.OnClick)
	K.touchHit(holder, face, props.OnClick)
	return { Holder = holder, Face = face, Label = lbl }
end

-- PHONES (owner: "mirror'd pc just smaller"): a button keeps its PC look, but on a touch screen it gets an
-- invisible tap area BEHIND it that reaches K.TAP_MIN px on screen, so a thumb can hit a small button.
-- Taps on the button itself still go to the button (press dip + sound); taps just outside its edge go to
-- the tap area and do the same thing. (tools/uicheck measures buttons with this same rule: K.tapSize)
K.TAP_MIN = 44
K.TAP_GROW = 2.5 -- (at most this many times the button; it sits BEHIND buttons, so a neighbour's own face still wins)
function K.tapSize(w, h) -- on-screen size of a button's tap area (px)
	local function grow(v)
		return math.max(v, math.min(K.TAP_MIN, v * K.TAP_GROW))
	end
	return grow(w), grow(h)
end
function K.touchHit(holder: GuiObject, face: GuiObject, onClick: (() -> ())?, silent: boolean?)
	if not onClick or not game:GetService("UserInputService").TouchEnabled then
		return
	end
	local hit = new("TextButton", {
		Name = "TouchHit",
		Text = "",
		BackgroundTransparency = 1,
		AutoButtonColor = false,
		Selectable = false,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromScale(1, 1),
		ZIndex = math.max(0, face.ZIndex - 1), -- (behind the button: its own taps stay its own)
		Parent = holder,
	})
	local function fit()
		local abs = holder.AbsoluteSize
		if abs.X < 1 or abs.Y < 1 then
			return
		end
		local tw, th = K.tapSize(abs.X, abs.Y)
		-- (in the holder's own units: whatever UIScales sit above it, the extra is a share of its size)
		hit.Size = UDim2.fromScale(tw / abs.X, th / abs.Y)
	end
	fit()
	holder:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
	hit.Activated:Connect(function()
		if not silent then
			SoundFX.Play("Click")
		end
		onClick()
	end)
end

-- Robux price button: the robux glyph + number (a price is always a button)
function K.robuxButton(props: { [string]: any })
	local b = K.button({
		Size = props.Size,
		Position = props.Position,
		AnchorPoint = props.AnchorPoint,
		LayoutOrder = props.LayoutOrder,
		Color = props.Color or K.GREEN,
		Parent = props.Parent,
		OnClick = props.OnClick,
	})
	local row = new("Frame", {
		Size = UDim2.fromScale(1, 0.74),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		BackgroundTransparency = 1,
		Parent = b.Face,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 4),
		}),
	})
	-- robux hexagon drawn with shapes (white ring, like the real glyph)
	local glyph = new(
		"Frame",
		{ Size = UDim2.fromScale(0.0, 0.92), BackgroundTransparency = 1, LayoutOrder = 1, Parent = row },
		{
			new("UIAspectRatioConstraint", { AspectRatio = 1 }),
		}
	)
	glyph.Size = UDim2.new(0, 0, 0.92, 0)
	glyph.AutomaticSize = Enum.AutomaticSize.None
	if K.glyph then
		K.glyph("robux", { Size = UDim2.fromScale(1, 1), Parent = glyph })
	elseif K.robuxArt then
		K.robuxArt(glyph)
	else
		local ring = new("Frame", {
			Size = UDim2.fromScale(1, 1),
			BackgroundColor3 = K.WHITE,
			Rotation = 30,
			Parent = glyph,
		}, { K.corner(5), K.border(K.INK, 2) })
		new("Frame", {
			Size = UDim2.fromScale(0.42, 0.42),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.fromScale(0.5, 0.5),
			BackgroundColor3 = props.Color or K.GREEN,
			Parent = ring,
		}, { K.corner(2), K.border(K.INK, 1.5) })
	end
	local amount = K.text({
		Name = "Price",
		Size = UDim2.new(0, 10, 1, 0),
		AutomaticSize = Enum.AutomaticSize.X,
		Text = props.Price and tostring(props.Price) or "...",
		TextScaled = false,
		TextSize = props.TextSize or 26,
		LayoutOrder = 2,
		Parent = row,
	})
	-- keep the glyph square at the row height
	local function fit()
		local h = row.AbsoluteSize.Y * 0.92
		glyph.Size = UDim2.fromOffset(h, h)
	end
	row:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
	task.defer(fit)
	b.SetPrice = function(p)
		amount.Text = tostring(p)
	end
	return b
end

function K.giftButton(props: { [string]: any })
	local b = K.button({
		Size = props.Size,
		Position = props.Position,
		AnchorPoint = props.AnchorPoint,
		LayoutOrder = props.LayoutOrder,
		Color = K.GIFT,
		Parent = props.Parent,
		OnClick = props.OnClick,
	})
	local mk = K.glyph or K.art
	mk("gift", {
		Size = UDim2.fromScale(0.72, 0.72),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Parent = b.Face,
	})
	return b
end

-- ---------------------------------------------------------------- window chrome
-- a coloured, studded title bar with glass streaks; sentence-case title; red square X
function K.titleBar(parent: GuiObject, title: string, color: Color3, height: number)
	local bar = new("CanvasGroup", {
		Name = "TitleBar",
		Size = UDim2.new(1, 0, 0, height),
		BackgroundColor3 = color,
		BorderSizePixel = 0,
		Parent = parent,
	}, { K.corner(K.RADIUS + 2) })
	K.fill(bar, lighten(color, 0.18), darken(color, 0.06))
	K.studs(bar, 0.8, 18)
	-- glass streaks across the right half
	for i, w in ipairs({ 54, 26, 14 }) do
		new("Frame", {
			Name = "Streak",
			Size = UDim2.fromOffset(w, height * 3),
			AnchorPoint = Vector2.new(0.5, 0.5),
			Position = UDim2.new(0.42 + i * 0.09, 0, 0.5, 0),
			Rotation = 32,
			BackgroundColor3 = K.WHITE,
			BackgroundTransparency = 0.72,
			BorderSizePixel = 0,
			Parent = bar,
		})
	end
	-- a line of shine along the top
	new("Frame", {
		Size = UDim2.new(1, 0, 0, 3),
		BackgroundColor3 = K.WHITE,
		BackgroundTransparency = 0.6,
		BorderSizePixel = 0,
		Parent = bar,
	})
	local t = K.text({
		Name = "Title",
		Size = UDim2.new(0.6, 0, 0.62, 0),
		AnchorPoint = Vector2.new(0, 0.5),
		Position = UDim2.new(0, 22, 0.5, 0),
		Text = title,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = parent,
	})
	t.ZIndex = 3
	return bar, t
end

function K.closeButton(parent: GuiObject, size: number, onClick: () -> ())
	local b = K.button({
		Name = "Close",
		Size = UDim2.fromOffset(size, size),
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -10, 0, 0),
		Color = K.RED,
		Text = "X",
		Radius = 4,
		Parent = parent,
		OnClick = onClick,
	})
	b.Holder.ZIndex = 4
	return b
end

-- "-- FEATURED --" style section header
function K.sectionHeader(parent: Instance, text: string, color: Color3, order: number)
	return K.text({
		Name = "Header",
		Size = UDim2.new(1, 0, 0, 44),
		Text = "-- " .. string.upper(text) .. " --",
		TextColor3 = color,
		LayoutOrder = order,
		Parent = parent,
	})
end

-- an art-only side tab (no box), label under it; selected label turns gold
function K.sideTab(parent: Instance, art: string, text: string, order: number, onClick: () -> ())
	local holder = new("TextButton", {
		Name = text,
		Size = UDim2.fromOffset(112, 88),
		BackgroundTransparency = 1,
		Text = "",
		LayoutOrder = order,
		Parent = parent,
	})
	local inner = new("Frame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Parent = holder })
	K.art(art, {
		Size = UDim2.fromOffset(62, 62),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 0),
		Parent = inner,
	})
	local l = K.text({
		Size = UDim2.new(1, 0, 0, 26),
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, 0),
		Text = text,
		Parent = inner,
	})
	K.press(holder, inner, onClick)
	return {
		Holder = holder,
		Label = l,
		Select = function(on: boolean)
			l.TextColor3 = on and K.GOLD or K.WHITE
		end,
	}
end

-- an art tile: coloured, studded, light burst, big art, amount line, gift + price
function K.tile(props: { [string]: any })
	local color: Color3 = props.Color or K.TILE_BLUE
	local tile = new("Frame", {
		Name = props.Name or "Tile",
		BackgroundColor3 = color,
		LayoutOrder = props.LayoutOrder or 0,
		Parent = props.Parent,
	}, { K.corner(), K.border(), K.grad(lighten(color, 0.1), darken(color, 0.08)) })
	K.studs(tile, 0.86, 20)
	-- light burst behind the art
	new("Frame", {
		Name = "Glow",
		Size = UDim2.fromScale(0.62, 0.62),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.36),
		BackgroundColor3 = K.WHITE,
		BackgroundTransparency = 0.72,
		Parent = tile,
	}, { new("UICorner", { CornerRadius = UDim.new(1, 0) }), new("UIAspectRatioConstraint", { AspectRatio = 1 }) })
	K.art(props.Art, {
		Size = UDim2.fromScale(0.62, 0.56),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromScale(0.5, 0.02),
		Parent = tile,
	})
	-- "+150K SPEED": amount in green, word in white
	local line = new("Frame", {
		Size = UDim2.new(1, -10, 0.15, 0),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromScale(0.5, 0.56),
		BackgroundTransparency = 1,
		Parent = tile,
	}, {
		new("UIListLayout", {
			FillDirection = Enum.FillDirection.Horizontal,
			HorizontalAlignment = Enum.HorizontalAlignment.Center,
			VerticalAlignment = Enum.VerticalAlignment.Center,
			Padding = UDim.new(0, 6),
			SortOrder = Enum.SortOrder.LayoutOrder,
		}),
	})
	local function word(t, c, o)
		K.text({
			Size = UDim2.fromScale(0, 1),
			AutomaticSize = Enum.AutomaticSize.X,
			Text = t,
			TextColor3 = c,
			TextScaled = false,
			TextSize = props.TextSize or 24,
			LayoutOrder = o,
			Parent = line,
		})
	end
	if props.Amount then
		word(props.Amount, props.AmountColor or K.AMOUNT_GREEN, 1)
	end
	if props.Word then
		word(props.Word, K.WHITE, 2)
	end
	-- gift + price
	local giftW = 0.2
	K.giftButton({
		Size = UDim2.new(giftW, -6, 0.2, 0),
		Position = UDim2.new(0, 8, 0.76, 0),
		Parent = tile,
		OnClick = props.OnGift,
	})
	local price = K.robuxButton({
		Size = UDim2.new(1 - giftW, -14, 0.2, 0),
		Position = UDim2.new(giftW, 4, 0.76, 0),
		Price = props.Price,
		Parent = tile,
		OnClick = props.OnBuy,
	})
	return tile, price
end

-- ---------------------------------------------------------------- shop v5: moving art cards
-- (reference: full painted background, a big glossy item in the middle, the amount underneath, a
-- green Robux button + purple gift button). Everything MOVES: the light rays turn behind the item,
-- the item bobs and tilts, and a shine sweeps across the card every few seconds.
K.RAYS = "" -- set by the UI (rotating light rays behind each item)
local cards = {}
function K.artCard(props: { [string]: any })
	local wide = props.Wide == true
	local holder = new("Frame", {
		Name = props.Name or "Card",
		BackgroundColor3 = K.INK,
		LayoutOrder = props.LayoutOrder or 0,
		Parent = props.Parent,
	}, { K.corner(10), new("UIStroke", { Color = K.INK, Thickness = K.BORDER }) })
	local canvas = new("CanvasGroup", {
		Name = "Art",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = props.Tint or K.TILE_BLUE,
		Parent = holder,
	}, { K.corner(10) })
	new("ImageLabel", {
		Name = "Bg",
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
		Image = props.Bg or "",
		ScaleType = Enum.ScaleType.Crop,
		Parent = canvas,
	})
	local iconCentre = wide and UDim2.fromScale(0.22, 0.5) or UDim2.fromScale(0.5, 0.37)
	local rays = new("ImageLabel", {
		Name = "Rays",
		Size = UDim2.fromScale(wide and 0.9 or 1.3, wide and 0.9 or 1.3),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = iconCentre,
		BackgroundTransparency = 1,
		Image = K.RAYS,
		ImageTransparency = 0.55,
		Parent = canvas,
	}, { new("UIAspectRatioConstraint", { AspectRatio = 1 }) })
	-- a soft dark band at the bottom so the white words always read
	new("Frame", {
		Name = "Shade",
		Size = UDim2.fromScale(1, wide and 1 or 0.5),
		AnchorPoint = Vector2.new(0, 1),
		Position = UDim2.fromScale(0, 1),
		BackgroundColor3 = Color3.new(0, 0, 0),
		BorderSizePixel = 0,
		Parent = canvas,
	}, {
		new("UIGradient", {
			Rotation = wide and 0 or 90,
			Transparency = NumberSequence.new(wide and 1 or 1, wide and 0.55 or 0.45),
		}),
	})
	local icon = new("ImageLabel", {
		Name = "Icon",
		Size = wide and UDim2.fromScale(0.4, 0.86) or UDim2.fromScale(0.74, 0.6),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = iconCentre,
		BackgroundTransparency = 1,
		Image = props.Icon or "",
		ScaleType = Enum.ScaleType.Fit,
		Parent = canvas,
	})
	local shine = new("Frame", {
		Name = "Shine",
		Size = UDim2.fromScale(0.35, 1.6),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(-0.4, 0.5),
		Rotation = 20,
		BackgroundColor3 = K.WHITE,
		BorderSizePixel = 0,
		Parent = canvas,
	}, {
		new("UIGradient", {
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.5, 0.65),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	-- words: "+150K SPEED" under the item (or a title + description beside it on a wide pass card)
	local title = K.text({
		Name = "Title",
		RichText = true,
		Text = props.Title or "",
		Size = wide and UDim2.fromScale(0.52, 0.24) or UDim2.fromScale(0.92, 0.15),
		Position = wide and UDim2.fromScale(0.45, 0.07) or UDim2.fromScale(0.04, 0.63),
		ZIndex = 3,
		Parent = holder,
	})
	title:FindFirstChildOfClass("UIStroke").Thickness = 3
	if props.Desc then
		K.text({
			Name = "Desc",
			RichText = true,
			Text = props.Desc,
			FontFace = Font.new(
				"rbxasset://fonts/families/GothamSSm.json",
				Enum.FontWeight.Heavy,
				Enum.FontStyle.Italic
			),
			TextWrapped = true,
			Size = UDim2.fromScale(0.52, 0.32),
			Position = UDim2.fromScale(0.45, 0.33),
			ZIndex = 3,
			Parent = holder,
		})
	end
	local by, bh = wide and 0.7 or 0.81, wide and 0.22 or 0.15
	local price = K.robuxButton({
		Size = UDim2.fromScale(wide and 0.36 or 0.66, bh),
		Position = UDim2.fromScale(wide and 0.61 or 0.05, by),
		Price = props.Price,
		Parent = holder,
		OnClick = props.OnBuy,
	})
	if props.OnGift then
		K.giftButton({
			Size = UDim2.fromScale(wide and 0.12 or 0.2, bh),
			Position = UDim2.fromScale(wide and 0.47 or 0.74, by),
			Parent = holder,
			OnClick = props.OnGift,
		})
	end
	table.insert(cards, {
		Holder = holder,
		Icon = icon,
		Rays = rays,
		Shine = shine,
		Breath = new("UIScale", { Parent = icon }),
		Home = iconCentre,
		Phase = #cards * 0.7,
	})
	return holder, price
end
-- ---------------------------------------------------------------- shop motion helpers
-- K.loop(anchor, fn): fn(t) runs every frame while anchor is on screen (its window is open)
local loops = {}
function K.loop(anchor: GuiObject, fn: (number) -> ())
	table.insert(loops, { A = anchor, F = fn })
end
local function shown(g)
	local o = g
	while o and not o:IsA("LayerCollector") do
		if o:IsA("GuiObject") and not o.Visible then
			return false
		end
		o = o.Parent
	end
	return o ~= nil and o.Enabled
end
-- rotating light rays (ImageLabel) centred at pos
function K.rays(parent: Instance, pos: UDim2, size: number, color: Color3?, z: number?)
	return new("ImageLabel", {
		Name = "Rays",
		Size = UDim2.fromScale(size, size),
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = pos,
		BackgroundTransparency = 1,
		Image = K.RAYS,
		ImageColor3 = color or K.WHITE,
		ImageTransparency = 0.45,
		ZIndex = z or 1,
		Parent = parent,
	}, { new("UIAspectRatioConstraint", { AspectRatio = 1, DominantAxis = Enum.DominantAxis.Height }) })
end
-- a soft white band that sweeps across the parent every `every` seconds (not rotated, so a
-- ClipsDescendants frame clips it; the slant comes from the gradient)
function K.shine(parent: GuiObject, every: number?, z: number?, phase: number?)
	local s = new("Frame", {
		Name = "Shine",
		Size = UDim2.fromScale(0.3, 1),
		Position = UDim2.fromScale(-0.4, 0),
		BackgroundColor3 = K.WHITE,
		BorderSizePixel = 0,
		ZIndex = z or 5,
		Parent = parent,
	}, {
		new("UIGradient", {
			Rotation = 20,
			Transparency = NumberSequence.new({
				NumberSequenceKeypoint.new(0, 1),
				NumberSequenceKeypoint.new(0.5, 0.7),
				NumberSequenceKeypoint.new(1, 1),
			}),
		}),
	})
	every = every or 4
	K.loop(parent, function(t)
		local u = ((t + (phase or 0)) % every) / 0.9
		s.Position = UDim2.fromScale(u <= 1 and (-0.4 + u * 1.5) or -0.4, 0)
	end)
	return s
end
-- a UIScale on g that breathes (amp = how much bigger at the peak)
function K.breathe(g: GuiObject, amp: number?, speed: number?, phase: number?)
	local sc = g:FindFirstChildOfClass("UIScale") or new("UIScale", { Parent = g })
	K.loop(g, function(t)
		sc.Scale = 1 + (amp or 0.05) * (0.5 + 0.5 * math.sin(t * (speed or 4) + (phase or 0)))
	end)
	return sc
end
-- slides g sideways and back (the "▶" arrows)
function K.nudge(g: GuiObject, px: number?, speed: number?)
	local home = g.Position
	K.loop(g, function(t)
		g.Position = home + UDim2.fromOffset(math.abs(math.sin(t * (speed or 4))) * (px or 8), 0)
	end)
end
-- bob + tilt (painted items, the egg)
function K.bob(g: GuiObject, px: number?, tilt: number?, phase: number?)
	local home = g.Position
	K.loop(g, function(t)
		local p = phase or 0
		g.Position = home + UDim2.fromOffset(0, math.sin(t * 2.2 + p) * (px or 6))
		g.Rotation = math.sin(t * 1.4 + p) * (tilt or 4)
	end)
end

if game:GetService("RunService"):IsClient() then
	game:GetService("RunService").RenderStepped:Connect(function()
		local t = os.clock()
		local live = {}
		for _, l in ipairs(loops) do
			local a = l.A
			if a.Parent then
				table.insert(live, l)
				local ok = live[a]
				if ok == nil then
					ok = shown(a)
					live[a] = ok
				end
				if ok then
					l.F(t)
				end
			end
		end
		loops = {}
		for _, l in ipairs(live) do
			table.insert(loops, l)
		end
		-- (shop art cards: only animate while their window is actually showing; forget destroyed ones)
		local keep = {}
		for _, c in ipairs(cards) do
			if c.Holder.Parent then
				table.insert(keep, c)
			end
		end
		cards = keep
		for _, c in ipairs(cards) do
			if c.Holder.AbsoluteSize.X > 0 and shown(c.Holder) then
				local p = c.Phase
				c.Rays.Rotation = (t * 14 + p * 40) % 360
				c.Icon.Position = c.Home + UDim2.fromOffset(0, math.sin(t * 2.2 + p) * 5)
				c.Icon.Rotation = math.sin(t * 1.4 + p) * 4
				c.Breath.Scale = 1 + 0.04 * math.sin(t * 2.2 + p + 1)
				-- shine sweeps across every 4 seconds
				local u = ((t + p) % 4) / 0.9
				c.Shine.Position = UDim2.fromScale(u <= 1 and (-0.4 + u * 1.8) or -0.4, 0.5)
			end
		end
	end)
end

-- PHONES: a window's own UIScale. The whole UI is scaled by s (ClientUI.rescale, down to 0.5 on phones), which
-- leaves windows tiny on a phone. This grows a window back up until it fills the screen (never past its
-- normal 1:1 size, so PCs/laptops stay exactly as they are). w, h = the window's size; the side tabs stick
-- out ~140px on the right.
-- THE screen scale (ClientUI.rescale and tools/uicheck use this one formula): the layout is built for
-- 1280x760. Touch screens use a smaller reference (1060x620), so a phone's buttons and text aren't
-- shrunk to half size (a landscape iPhone: 0.51 -> 0.63).
function K.uiScaleFor(vpW, vpH, touch)
	local rw, rh = 1280, 760
	if touch then
		-- (owner: "just make it bigger" - phones were drawn at 63%: buttons 11-16 px, text 5-11 px; now ~83% on a
		-- landscape iPhone 844x390)
		rw, rh = 880, 470
	end
	return math.clamp(math.min(vpW / rw, vpH / rh), 0.3, 1.15)
end

-- the HUD's own scale (HUD.client: a 1280 x 720 layout). Touch screens a third bigger than a plain fit (owner:
-- "just make it bigger" - a landscape phone was ~0.54, now ~0.72)
function K.hudScaleFor(vpW, vpH, touch)
	local rw, rh = 1280, 720
	if touch then
		rw, rh = 970, 545
	end
	return math.clamp(math.min(vpW / rw, vpH / rh), 0.3, 1.5)
end

function K.windowFit(vpW, vpH, s, w, h)
	local total = math.min(vpW * 0.9 / (w + 140), vpH * 0.86 / h)
	-- (it may SHRINK below the UI scale too: with phones drawn bigger, a 580-tall window ran off a 390-tall
	-- screen - owner: "shop takes up the whole screen", "same with rebirth")
	return math.clamp(math.min(total, 1) / s, 0.4, 2)
end

-- PHONES: no text smaller than MIN px on screen. total = the window's full scale (UI scale x window fit).
-- Fixed-size text grows to the minimum (and wraps); auto-sized text gets a minimum size.
function K.phoneText(root, total, MIN)
	MIN = MIN or 12
	local need = math.ceil(MIN / total)
	for _, t in ipairs(root:GetDescendants()) do
		if t:IsA("TextLabel") or t:IsA("TextButton") or t:IsA("TextBox") then
			if t.TextScaled then
				local c = t:FindFirstChildOfClass("UITextSizeConstraint")
				if not c then
					c = Instance.new("UITextSizeConstraint")
					c.MaxTextSize = 100
					c.Parent = t
				end
				c.MinTextSize = math.max(c.MinTextSize, math.min(need, c.MaxTextSize))
			elseif t.TextSize < need then
				t.TextSize = need
				t.TextWrapped = true
			end
		end
	end
end

-- PHONES: every K.button (a holder frame + a "Face" that fills it) at least MIN px tall on screen, so a
-- thumb can hit it. The holder grows round its own centre (square buttons, like the close X, stay square).
function K.phoneButtons(root, total, MIN)
	MIN = MIN or 44
	local faceNeed = math.ceil(MIN / total)
	for _, face in ipairs(root:GetDescendants()) do
		local h = face.Parent
		-- the FACE is what you tap, and it's smaller than its holder (the 3D lip under it):
		-- grow the holder until the face itself reaches the minimum
		local fs = face:IsA("GuiObject") and face.Size.Y
		local need = fs and fs.Scale > 0 and math.ceil((faceNeed - fs.Offset) / fs.Scale) or faceNeed
		if
			face.Name == "Face"
			and face:IsA("GuiButton")
			and h
			and h:IsA("Frame")
			and not h:GetAttribute("PhoneGrown")
			and h.Size.Y.Scale == 0
			and h.Size.Y.Offset > 0
			and h.Size.Y.Offset < need
		then
			h:SetAttribute("PhoneGrown", true)
			local oy = h.Size.Y.Offset
			local square = h.Size.X.Scale == 0 and math.abs(h.Size.X.Offset - oy) < 1
			local dy = need - oy
			local dx = square and dy or 0
			h.Size = UDim2.new(h.Size.X.Scale, h.Size.X.Offset + dx, 0, need)
			h.Position = h.Position + UDim2.fromOffset(-dx * (0.5 - h.AnchorPoint.X), -dy * (0.5 - h.AnchorPoint.Y))
		end
	end
end

return K
