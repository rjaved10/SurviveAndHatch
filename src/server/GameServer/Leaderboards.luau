-- =====================================================================
--  LEADERBOARDS  (GameServer > Leaderboards)
--  Boards on the hub's front wall: Top Speed, Total Cash and Rarest
--  Pet (global, from OrderedDataStores; this server's players if the
--  DataStore isn't available), plus a "How to play" board for new kids.
-- =====================================================================
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local Data, Format = Ctx.Data, Ctx.Format
	local stores = {}
	pcall(function()
		stores.Speed = DataStoreService:GetOrderedDataStore("SurviveForEggs_Speed_" .. Config.BoardVersion)
		stores.Cash = DataStoreService:GetOrderedDataStore("SurviveForEggs_Cash_" .. Config.BoardVersion)
		stores.Rarest = DataStoreService:GetOrderedDataStore("SurviveForEggs_Rarest_" .. Config.BoardVersion)
		stores.Rebirths = DataStoreService:GetOrderedDataStore("SurviveForEggs_Rebirths_" .. Config.BoardVersion)
		stores.EggsHome = DataStoreService:GetOrderedDataStore("SurviveForEggs_EggsHome_" .. Config.BoardVersion)
		stores.Deepest = DataStoreService:GetOrderedDataStore("SurviveForEggs_Deepest_" .. Config.BoardVersion)
	end)
	local folder = workspace:WaitForChild("Hub"):WaitForChild("Boards")
	local INFO = {
		Speed = { Title = "👟 TOP SPEED", Color = Color3.fromRGB(110, 190, 255) },
		Cash = { Title = "💵 TOTAL CASH", Color = Color3.fromRGB(130, 255, 120) },
		Rarest = { Title = "⭐ RAREST PET", Color = Color3.fromRGB(255, 200, 70) },
		Rebirths = { Title = "♻️ MOST REBIRTHS", Color = Color3.fromRGB(205, 140, 255) },
		-- (replace the old Wins / Best Streak boards - owner, 2026-10-20)
		EggsHome = { Title = "🥚 MOST EGGS STOLEN", Color = Color3.fromRGB(255, 170, 90) },
		Deepest = { Title = "⬇️ DEEPEST STAGE", Color = Color3.fromRGB(120, 230, 220) },
	}
	local function label(parent, text, size, pos, color, align)
		local l = Instance.new("TextLabel")
		l.BackgroundTransparency = 1
		l.Size = size
		l.Position = pos
		l.Text = text
		l.TextScaled = true
		l.Font = Enum.Font.FredokaOne
		l.TextColor3 = color or Color3.new(1, 1, 1)
		l.TextXAlignment = align or Enum.TextXAlignment.Center
		local st = Instance.new("UIStroke")
		st.Thickness = 2.5
		st.Parent = l
		l.Parent = parent
		return l
	end
	local function gui(screen)
		local sg = Instance.new("SurfaceGui")
		sg.Face = Enum.NormalId.Front
		sg.SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud
		sg.PixelsPerStud = 25
		sg.LightInfluence = 0
		sg.Parent = screen
		return sg
	end
	-- build the rows: one top-10 list inside a column of a board's screen (x0/w = scale across the screen)
	local boards = {} -- [kind] = { rows, rows, ... } (a kind can show on more than one board)
	local function list(sg, kind, x0, w)
		local info = INFO[kind]
		label(sg, info.Title, UDim2.fromScale(w * 0.92, 0.11), UDim2.fromScale(x0 + w * 0.04, 0.02), info.Color)
		local rows = {}
		for i = 1, 10 do
			local y = 0.15 + (i - 1) * 0.083
			local medal = i == 1 and "🥇" or i == 2 and "🥈" or i == 3 and "🥉" or ("#" .. i)
			label(sg, medal, UDim2.fromScale(w * 0.12, 0.07), UDim2.fromScale(x0 + w * 0.03, y))
			local n = label(
				sg,
				"",
				UDim2.fromScale(w * 0.45, 0.065),
				UDim2.fromScale(x0 + w * 0.16, y + 0.003),
				Color3.new(1, 1, 1),
				Enum.TextXAlignment.Left
			)
			local v = label(
				sg,
				"",
				UDim2.fromScale(w * 0.36, 0.065),
				UDim2.fromScale(x0 + w * 0.61, y + 0.003),
				info.Color,
				Enum.TextXAlignment.Right
			)
			rows[i] = { Name = n, Value = v }
		end
		boards[kind] = boards[kind] or {}
		table.insert(boards[kind], rows)
	end
	for kind in pairs(INFO) do
		local m = folder:FindFirstChild("Board_" .. kind)
		if m then
			list(gui(m.Screen), kind, 0, 1)
		end
	end
	-- the studded board behind the Free Chest: Top Speed and Total Cash side by side
	local top = folder:FindFirstChild("Board_Top")
	if top then
		local sg = gui(top.Screen)
		sg.PixelsPerStud = 40
		list(sg, "Speed", 0, 0.5)
		list(sg, "Cash", 0.5, 0.5)
	end
	-- THE BIG TV (owner: "build a big tv that just rotates screen showing most cash most speed and rebirths"):
	-- Board_TV.Screen shows one top-10 at a time, sliding to the next every few seconds, dots underneath
	do
		local tv = folder:FindFirstChild("Board_TV")
		-- a CURVED TV (owner: "make it a curved tv"): the screen is N narrow panels on an arc (Screen1..N); each panel
		-- shows its own slice of one big canvas, so the slideshow reads as one curved screen. A flat Screen = 1 panel.
		local panels = {}
		if tv then
			for i = 1, 64 do
				local p = tv:FindFirstChild("Screen" .. i)
				if not p then
					break
				end
				panels[i] = p
			end
			if #panels == 0 and tv:FindFirstChild("Screen") then
				panels[1] = tv.Screen
			end
		end
		if #panels > 0 then
			local N = #panels
			local ORDER = { "Speed", "Cash", "Rebirths", "EggsHome", "Deepest" }
			local pageSets, dotSets = {}, {}
			for k, panel in ipairs(panels) do
				local sg = gui(panel)
				sg.PixelsPerStud = 40
				sg.ClipsDescendants = true
				-- the whole canvas is N panels wide; this panel sees slice k
				local canvas = Instance.new("Frame")
				canvas.Name = "Canvas"
				canvas.BackgroundTransparency = 1
				canvas.ClipsDescendants = false
				canvas.Size = UDim2.fromScale(N, 1)
				canvas.Position = UDim2.fromScale(-(k - 1), 0)
				canvas.Parent = sg
				local pages, dots = {}, {}
				for i, kind in ipairs(ORDER) do
					local pg = Instance.new("Frame")
					pg.Name = kind
					pg.BackgroundTransparency = 1
					pg.Size = UDim2.fromScale(1, 0.92)
					pg.Position = UDim2.fromScale(i == 1 and 0 or 1, 0)
					pg.Parent = canvas
					list(pg, kind, 0.06, 0.88)
					pages[i] = pg
					local dot = Instance.new("Frame")
					dot.AnchorPoint = Vector2.new(0.5, 0.5)
					dot.Position = UDim2.fromScale(0.5 + (i - (#ORDER + 1) / 2) * 0.04, 0.95)
					dot.BackgroundColor3 = INFO[kind].Color
					local c = Instance.new("UICorner")
					c.CornerRadius = UDim.new(1, 0)
					c.Parent = dot
					dot.Parent = canvas
					dots[i] = dot
				end
				pageSets[k], dotSets[k] = pages, dots
			end
			local TweenService = game:GetService("TweenService")
			local cur = 1
			local function paintDots()
				for _, dots in ipairs(dotSets) do
					for i, d in ipairs(dots) do
						d.BackgroundTransparency = i == cur and 0 or 0.65
						d.Size = i == cur and UDim2.fromScale(0.035 / 1, 0.05) or UDim2.fromScale(0.022, 0.035)
					end
				end
			end
			paintDots()
			task.spawn(function()
				while tv.Parent do
					task.wait(7)
					local nxt = cur % #ORDER + 1
					local ti = TweenInfo.new(0.6, Enum.EasingStyle.Quart, Enum.EasingDirection.Out)
					for _, pages in ipairs(pageSets) do
						pages[nxt].Position = UDim2.fromScale(1, 0)
						TweenService:Create(pages[cur], ti, { Position = UDim2.fromScale(-1, 0) }):Play()
						TweenService:Create(pages[nxt], ti, { Position = UDim2.fromScale(0, 0) }):Play()
					end
					cur = nxt
					paintDots()
				end
			end)
		end
	end
	-- the "How to play" board
	do
		local m = folder:FindFirstChild("Board_HowToPlay")
		if m then
			local sg = gui(m.Screen)
			label(
				sg,
				"📖 HOW TO PLAY",
				UDim2.fromScale(0.92, 0.11),
				UDim2.fromScale(0.04, 0.02),
				Color3.fromRGB(255, 150, 210)
			)
			local lines = {
				"1. Go into the stages - press E to TAKE an egg",
				"2. Grab up to 3 eggs ⏳ before the guardian wakes!",
				"3. More eggs = an angrier disaster 🔥",
				"4. Run through a 🚩 CHECKPOINT to bank them",
				"5. Caught = the eggs you didn't bank fly back",
				"6. Place eggs in your pen 🏠 and hatch them",
				"7. Treadmill 👟 = faster = deeper stages",
				"🌙 At night every egg resets",
			}
			for i, t in ipairs(lines) do
				label(
					sg,
					t,
					UDim2.fromScale(0.92, 0.075),
					UDim2.fromScale(0.04, 0.16 + (i - 1) * 0.1),
					Color3.new(1, 1, 1),
					Enum.TextXAlignment.Left
				)
			end
		end
	end

	local function bestScore(d)
		local best = 0
		for _, p in ipairs(d.Pets) do
			best = math.max(best, Config.RarestScore(p))
		end
		return best
	end
	local function value(kind, plr, d)
		if kind == "Speed" then
			return Ctx.effSpeed(plr)
		end
		if kind == "Cash" then
			return math.floor(d.Coins)
		end
		if kind == "Rebirths" then
			return d.Rebirths or 0
		end
		if kind == "EggsHome" then
			return d.EggsHome or 0
		end
		if kind == "Deepest" then
			return d.BestStage or 0
		end
		return bestScore(d)
	end
	local function show(kind, v)
		if kind == "Speed" then
			return Format(v)
		end
		if kind == "Cash" then
			return "$" .. Format(v)
		end
		if kind == "Rebirths" then
			return "♻️ " .. Format(v)
		end
		if kind == "EggsHome" then
			return "🥚 " .. Format(v)
		end
		if kind == "Deepest" then
			local st = Config.Stages[math.floor(v)]
			return st and st.Name or "-"
		end
		return Config.RarestName(v)
	end
	local names = {}
	local function nameOf(id)
		if names[id] then
			return names[id]
		end
		local ok, n = pcall(Players.GetNameFromUserIdAsync, Players, id)
		names[id] = ok and n or ("Player " .. id)
		return names[id]
	end
	-- write the online players' scores now and then
	task.spawn(function()
		while true do
			task.wait(90)
			-- Studio tests with the sandbox on never write the real boards (like saves)
			local sandbox = game:GetService("RunService"):IsStudio() and workspace:GetAttribute("StudioSandbox") == true
			for plr, d in pairs(sandbox and {} or Data) do
				if plr.Parent then
					for kind, store in pairs(stores) do
						if kind ~= "Cash" then -- cash is saved with the player's data already
							local v = value(kind, plr, d)
							if v > 0 then
								pcall(function()
									store:SetAsync(tostring(plr.UserId), v)
								end)
							end
						end
					end
				end
			end
		end
	end)
	-- read the top 10 every minute
	task.spawn(function()
		while true do
			for kind, sets in pairs(boards) do
				local entries = nil
				local store = stores[kind]
				if store then
					local ok, pages = pcall(function()
						return store:GetSortedAsync(false, 10)
					end)
					if ok and pages then
						entries = {}
						for _, e in ipairs(pages:GetCurrentPage()) do
							table.insert(entries, { Name = nameOf(tonumber(e.key) or 0), Value = e.value })
						end
					end
				end
				if not entries or #entries == 0 then
					entries = {}
					for plr, d in pairs(Data) do
						local v = plr.Parent and value(kind, plr, d) or 0
						if plr.Parent and (v > 0 or kind == "Speed" or kind == "Cash") then -- (no "0 rebirths / eggs" rows)
							table.insert(entries, { Name = plr.DisplayName, Value = v })
						end
					end
					table.sort(entries, function(a, b)
						return a.Value > b.Value
					end)
				end
				for _, rows in ipairs(sets) do
					for i = 1, 10 do
						local e = entries[i]
						rows[i].Name.Text = e and e.Name or (i == 1 and "Be the first!" or "")
						rows[i].Value.Text = e and show(kind, e.Value) or ""
					end
				end
			end
			task.wait(60)
		end
	end)
end
