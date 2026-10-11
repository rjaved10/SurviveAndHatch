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
	end)
	local folder = workspace:WaitForChild("Hub"):WaitForChild("Boards")
	local INFO = {
		Speed = { Title = "👟 TOP SPEED", Color = Color3.fromRGB(110, 190, 255) },
		Cash = { Title = "💵 TOTAL CASH", Color = Color3.fromRGB(130, 255, 120) },
		Rarest = { Title = "⭐ RAREST PET", Color = Color3.fromRGB(255, 200, 70) },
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
				"1. Walk past the SAFE ZONE into the stages",
				"2. Press E to TAKE an egg from a nest",
				"3. RUN back! The disaster chases you",
				"4. Place the egg in your pen 🏠",
				"5. Hatch it when it says Ready!",
				"6. Run on your treadmill to get faster 👟",
				"7. Faster = deeper stages = rarer pets!",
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
		return bestScore(d)
	end
	local function show(kind, v)
		if kind == "Speed" then
			return Format(v)
		end
		if kind == "Cash" then
			return "$" .. Format(v)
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
						if plr.Parent then
							table.insert(entries, { Name = plr.DisplayName, Value = value(kind, plr, d) })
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
