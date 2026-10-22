--!strict
-- LOADING SCREEN (ReplicatedFirst > Loading - runs before everything else; owner, 2026-10-18: "make a loading
-- screen", tester: "it lagged even on my computer when loading ... ask users for a lower quality or higher quality")
--   1. the studio logo (Brickbound Interactive), a progress bar and tips while the map, pets and eggs load
--   2. then: LOW or HIGH quality? Low sets the player's "LowGraphics" attribute (ClientFX: no shadows / post
--      effects / clouds, particles at a quarter, other players' pen pets drawn lighter)
local Players = game:GetService("Players")
local ReplicatedFirst = game:GetService("ReplicatedFirst")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ContentProvider = game:GetService("ContentProvider")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local player = Players.LocalPlayer
local INK = Color3.fromRGB(20, 21, 28)
local TITLE = Font.new("rbxasset://fonts/families/FredokaOne.json")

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
local function stroke(c: Color3, t: number)
	return make("UIStroke", { Color = c, Thickness = t, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end
local function text(props: { [string]: any }, outline: number?)
	local l = make("TextLabel", {
		BackgroundTransparency = 1,
		FontFace = TITLE,
		TextColor3 = Color3.new(1, 1, 1),
		TextScaled = true,
	})
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(l :: any)[k] = v
		end
	end
	make("UIStroke", { Color = INK, Thickness = outline or 3, Parent = l })
	l.Parent = props.Parent
	return l
end

local bg = make("Frame", {
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = gui,
}, {
	make("UIGradient", {
		Color = ColorSequence.new(Color3.fromRGB(46, 18, 26), Color3.fromRGB(12, 10, 16)),
		Rotation = 90,
	}),
})
-- everything sits in a 900 x 560 canvas that scales to the screen
local canvas = make("Frame", {
	Size = UDim2.fromOffset(900, 560),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	BackgroundTransparency = 1,
	Parent = bg,
})
local fit = make("UIScale", { Parent = canvas })
local function rescale()
	local vp = (workspace.CurrentCamera and workspace.CurrentCamera.ViewportSize) or Vector2.new(1280, 720)
	fit.Scale = math.min(vp.X / 960, vp.Y / 600)
end
rescale()
-- the logo, with a soft red glow behind it
local glow = make("Frame", {
	Size = UDim2.fromOffset(300, 300),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromOffset(450, 170),
	BackgroundColor3 = Color3.fromRGB(230, 40, 50),
	BackgroundTransparency = 0.7,
	Parent = canvas,
}, {
	make("UICorner", { CornerRadius = UDim.new(1, 0) }),
	make("UIGradient", {
		Transparency = NumberSequence.new({
			NumberSequenceKeypoint.new(0, 0.3),
			NumberSequenceKeypoint.new(1, 1),
		}),
		Rotation = 90,
	}),
})
-- (owner, 2026-10-22: "new logo update the loading screen" - the new Brickbound Interactive logo, uploaded as its
-- own image: UI/brickbound_logo.jpg. A rounded square - the old circle crop cut the lettering off)
local LOGO = "rbxassetid://117534673552420"
local logo = make("ImageLabel", {
	Size = UDim2.fromOffset(230, 230),
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromOffset(450, 170),
	BackgroundTransparency = 1,
	Image = LOGO,
	ScaleType = Enum.ScaleType.Fit,
	Parent = canvas,
}, {
	make("UICorner", { CornerRadius = UDim.new(0.14, 0) }),
	make("UIStroke", { Thickness = 4, Color = Color3.fromRGB(255, 255, 255), Transparency = 0.15 }),
})
local logoScale = make("UIScale", { Parent = logo })
text({
	Size = UDim2.fromOffset(700, 60),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.fromOffset(450, 296),
	Text = "SURVIVE & HATCH!",
	TextColor3 = Color3.fromRGB(255, 222, 46),
	Parent = canvas,
}, 5)
-- progress bar
local barBack = make("Frame", {
	Size = UDim2.fromOffset(520, 30),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.fromOffset(450, 380),
	BackgroundColor3 = Color3.fromRGB(30, 28, 38),
	Parent = canvas,
}, { corner(15), stroke(INK, 3) })
local barFill = make("Frame", {
	Size = UDim2.fromScale(0.03, 1),
	BackgroundColor3 = Color3.new(1, 1, 1),
	Parent = barBack,
}, {
	corner(15),
	make("UIGradient", {
		Color = ColorSequence.new(Color3.fromRGB(255, 120, 110), Color3.fromRGB(220, 30, 45)),
		Rotation = 90,
	}),
})
local status = text({
	Size = UDim2.fromOffset(520, 24),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.fromOffset(450, 418),
	Text = "Loading...",
	Parent = canvas,
}, 2)
local TIPS = {
	"Steal eggs from the stages - the disaster chases you back to the SAFE ZONE!",
	"More Speed = deeper stages = better eggs.",
	"Your pets earn cash in your pen - even while you're offline!",
	"Hit an egg thief with your bat to knock their egg loose!",
	"Rebirth for bigger cash and speed - forever.",
	"Storm eggs during a forecast give x2 rare pets!",
}
local tip = text({
	Size = UDim2.fromOffset(760, 22),
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.fromOffset(450, 470),
	Text = "💡 " .. TIPS[math.random(1, #TIPS)],
	TextColor3 = Color3.fromRGB(205, 200, 220),
	Parent = canvas,
}, 2)

gui.Parent = player:WaitForChild("PlayerGui")
task.spawn(function() -- (the logo first, so it's there from the start)
	pcall(function()
		ContentProvider:PreloadAsync({ logo })
	end)
end)
pcall(function()
	ReplicatedFirst:RemoveDefaultLoadingScreen()
end)

local alive = true
task.spawn(function() -- the logo breathes, the tips rotate
	local t0 = os.clock()
	local nextTip = os.clock() + 4
	while alive do
		local t = os.clock() - t0
		logoScale.Scale = 1 + 0.04 * math.sin(t * 2.2)
		glow.BackgroundTransparency = 0.68 + 0.1 * math.sin(t * 2.2)
		if os.clock() >= nextTip then
			nextTip = os.clock() + 4
			tip.Text = "💡 " .. TIPS[math.random(1, #TIPS)]
		end
		rescale()
		RunService.RenderStepped:Wait()
	end
end)

local shown = 0.03
local function setProgress(p: number, msg: string?)
	p = math.clamp(p, 0, 1)
	if p > shown then
		shown = p
		TweenService:Create(barFill, TweenInfo.new(0.25), { Size = UDim2.fromScale(math.max(p, 0.03), 1) }):Play()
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
local assets = ReplicatedStorage:WaitForChild("V17Assets", 20)
collect(assets and assets:FindFirstChild("Pets3D"))
collect(assets and assets:FindFirstChild("Eggs3D"))
collect(workspace:FindFirstChild("Hub"))
collect(game:GetService("Lighting"))
local CHUNK = 60
-- (in the background: one slow asset can hold a PreloadAsync batch for a long time - the screen moves on after
-- MAX_WAIT no matter what, and the rest keeps loading behind the game)
local MAX_WAIT = 25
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
end)
local t0 = os.clock()
while not finished and os.clock() - t0 < MAX_WAIT do
	setProgress(0.25 + 0.7 * done / math.max(#list, 1), "Loading pets & eggs...")
	task.wait(0.2)
end
setProgress(1, "Ready!")
task.wait(0.3)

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
end
local function qualityButton(label: string, sub: string, color: Color3, x: number)
	local b = make("TextButton", {
		Size = UDim2.fromOffset(250, 96),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromOffset(x, 400),
		BackgroundColor3 = color,
		AutoButtonColor = true,
		Text = "",
		Parent = canvas,
	}, { corner(18), stroke(INK, 4) })
	text({ Size = UDim2.new(1, -20, 0, 44), Position = UDim2.fromOffset(10, 10), Text = label, Parent = b }, 4)
	text({ Size = UDim2.new(1, -20, 0, 22), Position = UDim2.fromOffset(10, 60), Text = sub, Parent = b }, 2)
	return b
end
local picked: boolean? = nil
if saved then
	picked = saved == "Low"
end
barBack.Visible = false
tip.Visible = false
if picked == nil then
	status.Position = UDim2.fromOffset(450, 366)
	status.Text = "Pick your graphics:"
	local phone = UserInputService.TouchEnabled and not UserInputService.KeyboardEnabled
	local low = qualityButton("⚡ LOW", "Smooth on any device", Color3.fromRGB(70, 170, 90), 300)
	local high = qualityButton("✨ HIGH", "Shadows + effects", Color3.fromRGB(80, 120, 230), 600)
	text({
		Size = UDim2.fromOffset(600, 20),
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.fromOffset(450, 512),
		Text = phone and "(Low is recommended on phones)" or "(Pick Low if the game feels laggy)",
		TextColor3 = Color3.fromRGB(205, 200, 220),
		Parent = canvas,
	}, 2)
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
	if d:IsA("TextLabel") then
		TweenService:Create(d, TweenInfo.new(0.4), { TextTransparency = 1 }):Play()
	elseif d:IsA("UIStroke") then
		TweenService:Create(d, TweenInfo.new(0.4), { Transparency = 1 }):Play()
	elseif d:IsA("ImageLabel") then
		TweenService:Create(d, TweenInfo.new(0.4), { ImageTransparency = 1 }):Play()
	elseif d:IsA("GuiObject") and d.BackgroundTransparency < 1 then
		TweenService:Create(d, TweenInfo.new(0.4), { BackgroundTransparency = 1 }):Play()
	end
end
task.wait(0.45)
gui:Destroy()
