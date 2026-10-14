--!nocheck
-- UI CHECK: the 5 rules, measured at 4 REAL screen sizes. Run on the CLIENT in a play test.
-- The live UI is cloned into a test host laid out exactly like a screen of each size
-- (same UIScale formula as ClientUI), measured, then deleted. The real screen is untouched.
--   1 four real screen sizes   2 thumb-sized buttons   3 nothing touches
--   4 centred to 1.5 px         5 no tiny text, no random boxes   (+ one outline thickness)
-- Every number is labelled [live] (measured) or [guess] (a threshold); guesses listed at the end.
local Players = game:GetService("Players")
local pg = Players.LocalPlayer:WaitForChild("PlayerGui")
local UIKit = require(game:GetService("ReplicatedStorage"):WaitForChild("UIKit"))

local SIZES = {
	{ name = "PC 1920x1080", w = 1920, h = 1080, touch = false },
	{ name = "Laptop 1366x768", w = 1366, h = 768, touch = false },
	{ name = "Tablet 1180x820 (iPad Air)", w = 1180, h = 820, touch = true },
	{ name = "Phone 844x390 (iPhone 14, landscape)", w = 844, h = 390, touch = true },
}
local THUMB = 44 -- px, touch screens   [guess: Apple/Google minimum tap target 44pt]
local GAP = 4 -- px between buttons / HUD groups   [guess]
local TINY_TOUCH, TINY_PC = 12, 11 -- px rendered text height   [guess]
local NEAR = 6 -- an element 1.5..6 px off its parent's centre "looks off-centre"   [guess]
local EDGE = 6 -- px safe margin from the screen edge   [guess]

local out = {}
local function line(s, ...)
	table.insert(out, string.format(s, ...))
end
local function scaleFor(w, h, touch)
	return UIKit.uiScaleFor(w, h, touch)
end -- ClientUI.rescale

local function visibleIn(o, root)
	local p = o
	while p and p ~= root do
		if p:IsA("GuiObject") and not p.Visible then
			return false
		end
		if p:IsA("ScreenGui") and not p.Enabled then
			return false
		end
		p = p.Parent
	end
	return true
end
local function hasContent(o)
	if o:IsA("TextLabel") or o:IsA("TextButton") or o:IsA("TextBox") then
		return o.Text ~= "" and o.TextTransparency < 1
	end
	if o:IsA("ImageLabel") or o:IsA("ImageButton") then
		return o.Image ~= "" and o.ImageTransparency < 1
	end
	return o.BackgroundTransparency < 1
end
local DEPTH = { Gloss = true, Shadow = true, Lift = true, Highlight = true, Shine = true, Streak = true } -- depth-stack layers + title-bar shine streaks
local function isDepth(o)
	return DEPTH[o.Name] == true
end
local function inScroll(o, root)
	local p = o.Parent
	while p and p ~= root do
		if p:IsA("ScrollingFrame") then
			return true
		end
		p = p.Parent
	end
	return false
end
local function rectOf(o, host)
	local p, s = o.AbsolutePosition - host.AbsolutePosition, o.AbsoluteSize
	return p.X, p.Y, p.X + s.X, p.Y + s.Y
end
local function overlap(a, b, gap)
	return a[1] < b[3] + gap and b[1] < a[3] + gap and a[2] < b[4] + gap and b[2] < a[4] + gap
end
local function name(o, root)
	return (o:GetFullName():gsub("^.-" .. root.Name .. "%.", ""))
end

local function checkTree(sz, src, label)
	local s = scaleFor(sz.w, sz.h, sz.touch)
	local host = Instance.new("ScreenGui")
	host.Name = "UICheckHost"
	host.IgnoreGuiInset = true
	host.Enabled = true
	host.DisplayOrder = -1000
	local screen = Instance.new("Frame")
	screen.Name = "Screen"
	screen.BackgroundTransparency = 1
	screen.Position = UDim2.fromOffset(-20000, 0) -- off the real screen; layout is unaffected
	screen.Size = UDim2.fromOffset(sz.w / s, sz.h / s)
	screen.Parent = host
	local sc = Instance.new("UIScale")
	sc.Scale = s
	sc.Parent = screen
	for _, c in ipairs(src:GetChildren()) do
		if not c:IsA("UIScale") then
			local ok, cl = pcall(function()
				return c:Clone()
			end)
			if ok and cl then
				cl.Parent = screen
			end
		end
	end
	host.Parent = pg
	task.wait()
	task.wait()

	local res = { thumb = {}, touch = {}, offscreen = {}, centre = {}, tiny = {}, boxes = {} }
	local buttons, groups, all = {}, {}, {}
	for _, o in ipairs(screen:GetDescendants()) do
		if o:IsA("GuiObject") and visibleIn(o, screen) and o.AbsoluteSize.X > 2 and o.AbsoluteSize.Y > 2 then
			local r = { rectOf(o, screen) }
			table.insert(all, { o = o, r = r })
			if o:IsA("GuiButton") and (o.Active or o:IsA("TextButton") or o:IsA("ImageButton")) then
				table.insert(buttons, { o = o, r = r })
			end
			if o.Parent == screen and hasContent(o) or (o.Parent == screen and #o:GetChildren() > 0) then
				table.insert(groups, { o = o, r = r })
			end
		end
	end
	-- 2. thumb-sized buttons (touch screens)
	if sz.touch then
		for _, b in ipairs(buttons) do
			local w, h = b.r[3] - b.r[1], b.r[4] - b.r[2]
			-- (on touch screens every button has an invisible tap area behind it: UIKit.touchHit / tapSize)
			local tw, th = UIKit.tapSize(w, h)
			if math.min(tw, th) < THUMB then
				table.insert(res.thumb, string.format("%s %dx%d (tap area %dx%d)", name(b.o, screen), w, h, tw, th))
			end
		end
	end
	-- 3. nothing touches: buttons vs buttons (not nested), HUD groups vs groups; nothing off the screen edge
	local function touching(list, kind)
		for i = 1, #list do
			for j = i + 1, #list do
				local a, b = list[i], list[j]
				if not a.o:IsAncestorOf(b.o) and not b.o:IsAncestorOf(a.o) and overlap(a.r, b.r, GAP) then
					table.insert(res.touch, string.format("%s: %s <-> %s", kind, name(a.o, screen), name(b.o, screen)))
				end
			end
		end
	end
	touching(buttons, "buttons")
	touching(groups, "groups")
	for _, e in ipairs(all) do
		if hasContent(e.o) and not inScroll(e.o, screen) and not isDepth(e.o) then
			local r = e.r
			if r[1] < -0.5 or r[2] < -0.5 or r[3] > sz.w + 0.5 or r[4] > sz.h + 0.5 then
				table.insert(
					res.offscreen,
					string.format("%s off-screen (%d,%d)-(%d,%d)", name(e.o, screen), r[1], r[2], r[3], r[4])
				)
			elseif
				e.o.Parent == screen and (r[1] < EDGE or r[2] < EDGE or r[3] > sz.w - EDGE or r[4] > sz.h - EDGE)
			then
				table.insert(res.offscreen, string.format("%s within %dpx of the edge", name(e.o, screen), EDGE))
			end
		end
	end
	-- 4. centred to 1.5 px: anything 1.5..NEAR px off its parent's centre looks broken
	for _, e in ipairs(all) do
		local p = e.o.Parent
		if p and p:IsA("GuiObject") and hasContent(e.o) and not isDepth(e.o) then
			local pr = { rectOf(p, screen) }
			local dx = math.abs((e.r[1] + e.r[3]) / 2 - (pr[1] + pr[3]) / 2)
			local dy = math.abs((e.r[2] + e.r[4]) / 2 - (pr[2] + pr[4]) / 2)
			if dx > 1.5 and dx < NEAR then
				table.insert(res.centre, string.format("%s %.1fpx off centre (x)", name(e.o, screen), dx))
			end
			if dy > 1.5 and dy < NEAR then
				table.insert(res.centre, string.format("%s %.1fpx off centre (y)", name(e.o, screen), dy))
			end
		end
	end
	-- 5. tiny text, random boxes
	local tiny = sz.touch and TINY_TOUCH or TINY_PC
	for _, e in ipairs(all) do
		local o = e.o
		if (o:IsA("TextLabel") or o:IsA("TextButton")) and o.Text ~= "" and o.TextTransparency < 1 then
			local h = o.TextBounds.Y
			if h > 0 and h < tiny then
				table.insert(res.tiny, string.format("%q %.0fpx (%s)", o.Text:sub(1, 20), h, name(o, screen)))
			end
		elseif o.ClassName == "Frame" and o.BackgroundTransparency < 1 then
			local filled = false
			for _, d in ipairs(o:GetDescendants()) do
				if d:IsA("GuiObject") and d.Visible and hasContent(d) then
					filled = true
					break
				end
			end
			local w, h = e.r[3] - e.r[1], e.r[4] - e.r[2]
			local styled = o:FindFirstChildOfClass("UIGradient")
				or o:FindFirstChildOfClass("UICorner")
				or o:FindFirstChildOfClass("UIStroke")
			if not filled and w > 6 and h > 6 and not styled and not isDepth(o) and #o:GetChildren() == 0 then
				table.insert(res.boxes, string.format("%s %dx%d (empty box, no gradient)", name(o, screen), w, h))
			end
		end
	end
	host:Destroy()
	return res
end

local function report(sz, res, label)
	local n = #res.thumb + #res.touch + #res.offscreen + #res.centre + #res.tiny + #res.boxes
	line("  %s%s: %s", label and (label .. " @ ") or "", sz.name, n == 0 and "PASS" or (n .. " problems"))
	local function list(title, t)
		if #t > 0 then
			line("    %s (%d):", title, #t)
			for i = 1, math.min(5, #t) do
				line("      - %s", t[i])
			end
			if #t > 5 then
				line("      ... %d more", #t - 5)
			end
		end
	end
	list("2 thumb-sized buttons, under " .. THUMB .. "px", res.thumb)
	list("3 touching / overlapping (gap < " .. GAP .. "px)", res.touch)
	list("3 off-screen / edge", res.offscreen)
	list("4 not centred (1.5-" .. NEAR .. "px off)", res.centre)
	list("5 tiny text", res.tiny)
	list("5 random boxes", res.boxes)
end

line("UI CHECK [live: real UI cloned and laid out at each size with ClientUI's UIScale formula]")
local root = pg:FindFirstChild("SurviveUI")
assert(root, "SurviveUI not found (is the game running?)")
line("1. HUD, as it is now:")
for _, sz in ipairs(SIZES) do
	report(sz, checkTree(sz, root))
end

-- each window on its own: make a copy of the UI with just that window open
line("1. every window, opened one at a time:")
local wins = {}
for _, c in ipairs(root:GetChildren()) do
	if c:IsA("Frame") and not c.Visible and c.AbsoluteSize.X > 250 and c.AbsoluteSize.Y > 200 then
		table.insert(wins, c)
	end
end
for _, w in ipairs(wins) do
	local tmp = Instance.new("Folder")
	local cl = w:Clone()
	cl.Visible = true
	if cl.Position.X.Scale >= 1 or cl.Position.X.Scale + cl.Size.X.Scale <= 0 then
		-- a slide-in panel parked off-screen while closed: measure it in its open spot (right edge)
		cl.AnchorPoint = Vector2.new(1, 0.5)
		cl.Position = UDim2.new(1, -EDGE - 4, 0.5, 0)
	end
	for _, d in ipairs(cl:GetDescendants()) do
		if d:IsA("UIScale") and d.Scale < 0.99 then
			d.Scale = 1
		end
	end
	cl.Parent = tmp
	local own = cl:FindFirstChild("HeadTop") and cl:FindFirstChildOfClass("UIScale")
	for _, sz in ipairs({ SIZES[1], SIZES[4] }) do
		if own then -- (the window grows to fill a phone screen, exactly like ClientUI does)
			own.Scale = UIKit.windowFit(sz.w, sz.h, scaleFor(sz.w, sz.h, sz.touch), cl.Size.X.Offset, cl.Size.Y.Offset)
			-- (phones get the exact PC window, smaller: ClientUI no longer enlarges phone text / buttons)
		end
		report(sz, checkTree(sz, tmp), w.Name)
	end
	tmp:Destroy()
end

-- + one outline thickness (the AI giveaway): every text outline 10% of text height
local off = 0
local total = 0
for _, s in ipairs(pg:GetDescendants()) do
	if
		s:IsA("UIStroke")
		and s.ApplyStrokeMode == Enum.ApplyStrokeMode.Contextual
		and s.Parent:IsA("GuiObject")
		and s.Parent.Visible
	then
		local p = s.Parent
		if (p:IsA("TextLabel") or p:IsA("TextButton")) and p.Text ~= "" and p.TextBounds.Y > 1 then
			total += 1
			if math.abs(s.Thickness - math.clamp(p.TextBounds.Y * 0.1, 1, 6)) > 0.26 then
				off += 1
			end
		end
	end
end
line(
	"+ one outline thickness: %d/%d text outlines on the rule [live; rule from ClientUI TEXT_STROKE_RATIO]",
	total - off,
	total
)

line("")
line("GUESSES USED:")
line(
	"  1. screen sizes: PC 1920x1080, laptop 1366x768, iPad Air 1180x820, iPhone 14 landscape 844x390 (Roblox UI points)"
)
line("  2. thumb target %dpx on touch screens (Apple/Google 44pt guideline); PC buttons not size-checked", THUMB)
line(
	"  3. 'touching' = buttons or HUD groups closer than %dpx; HUD groups must keep %dpx from the screen edge",
	GAP,
	EDGE
)
line(
	"  4. 'not centred' = 1.5-%dpx away from the parent's centre (further away is treated as deliberately placed)",
	NEAR
)
line(
	"  7. depth-stack layers (Gloss/Shadow/Lift/Highlight/Shine) are offset on purpose; scrolled-away content isn't 'off-screen'; slide-in panels measured open at the right edge"
)
line(
	"  5. tiny text under %dpx (touch) / %dpx (PC); a 'random box' = a visible Frame with nothing in it and no gradient",
	TINY_TOUCH,
	TINY_PC
)
line("  6. phone notch/home-bar safe area not simulated (ScreenGuis use IgnoreGuiInset)")
return table.concat(out, "\n")
