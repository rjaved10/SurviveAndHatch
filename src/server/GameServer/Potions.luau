-- =====================================================================
--  POTIONS  (GameServer > Potions)
--  * The Potion Shop restocks every few minutes (Config.PotionStock) with a random amount of each potion -
--    and that amount is EACH PLAYER'S OWN (owner 2026-10-29: "rich people could just buy out all of them and
--    then there's none left for the poor"): what you buy only comes out of your own stock.
--  * Buying a potion puts a BOTTLE in your hotbar (d.PotionInv). Pick it in the hotbar to hold it, then
--    click / tap to DRINK it: a short drink (everyone sees it), and only then does the potion start.
--  * The stock is shown to every player through ReplicatedStorage.PotionStock's attributes
--    (<key> = how many are left, Next = when it restocks, os.time()).
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage:WaitForChild("Config"))
local PotionBottle = require(ReplicatedStorage:WaitForChild("PotionBottle"))

return function(Ctx)
	local API = {}
	local Data, notify, Format = Ctx.Data, Ctx.notify, Ctx.Format
	local rng = Random.new()

	-- ---------------- the server's stock ----------------
	local stockFolder = ReplicatedStorage:FindFirstChild("PotionStock") or Instance.new("Folder")
	stockFolder.Name = "PotionStock"
	stockFolder.Parent = ReplicatedStorage
	local Stock = {}
	local Bought = {} -- [UserId][key] = bought this restock (by UserId: leaving + rejoining doesn't refill it)
	local function restock()
		Bought = {}
		for _, plr in ipairs(Players:GetPlayers()) do
			for _, key in ipairs(Config.PotionOrder) do
				plr:SetAttribute("PotionBought_" .. key, nil)
			end
		end
		for _, key in ipairs(Config.PotionOrder) do
			local r = Config.PotionStock[key] or { Min = 1, Max = 3 }
			Stock[key] = rng:NextInteger(r.Min, r.Max)
			stockFolder:SetAttribute(key, Stock[key])
		end
		stockFolder:SetAttribute("Next", os.time() + Config.PotionStock.Restock)
	end
	restock()
	task.spawn(function()
		while true do
			task.wait(1)
			if os.time() >= (stockFolder:GetAttribute("Next") or 0) then
				restock()
				for _, plr in ipairs(Players:GetPlayers()) do
					notify(plr, "🧪 The Potion Shop just restocked!", "info")
				end
			end
		end
	end)

	-- POTION SALES (Config.PotionSales): two timers - the small sales, and the rare half-price ones
	local function startSale(pct, dur)
		if Config.PotionSalePct() > 0 then
			return -- (one at a time)
		end
		stockFolder:SetAttribute("SalePct", pct)
		stockFolder:SetAttribute("SaleEnds", os.time() + dur)
		Ctx.Remotes.Announce:FireAllClients(
			(pct >= 75 and "💥 " or "🧪 ")
				.. (pct >= 75 and "MEGA POTION SALE! " or "POTION SALE! ")
				.. pct
				.. "% OFF every potion for "
				.. dur
				.. " seconds - run to the Potion Shop!",
			"Potion Sale"
		)
		for _, plr in ipairs(Players:GetPlayers()) do
			Ctx.sync(plr) -- (the new prices on every screen)
		end
		task.delay(dur + 1, function()
			for _, plr in ipairs(Players:GetPlayers()) do
				Ctx.sync(plr)
			end
		end)
	end
	API.startSale = startSale
	local S = Config.PotionSales
	task.spawn(function()
		while true do
			task.wait(rng:NextInteger(S.Small.Every[1], S.Small.Every[2]))
			if rng:NextNumber() < S.UltraChance then
				startSale(S.UltraPct, S.Small.Dur)
			else
				startSale(5 * rng:NextInteger(S.Small.Pct[1] // 5, S.Small.Pct[2] // 5), S.Small.Dur)
			end
		end
	end)
	task.spawn(function()
		while true do
			task.wait(rng:NextInteger(S.Big.Every[1], S.Big.Every[2]))
			startSale(S.Big.Pct, S.Big.Dur)
		end
	end)

	local function cost(plr, key)
		local d = Data[plr]
		return Config.PotionCost(key, Ctx.potionIncomeOf(plr), Ctx.effSpeed(plr), d and d.Coins)
	end
	API.cost = cost

	-- a bottle into your hotbar (bought, quest reward, admin)
	function API.give(plr, key, n)
		local d = Data[plr]
		if not d or not Config.Potions[key] then
			return false
		end
		d.PotionInv = d.PotionInv or {}
		d.PotionInv[key] = math.min(Config.MaxPotionsHeld, (d.PotionInv[key] or 0) + (n or 1))
		Ctx.sync(plr)
		return true
	end

	Players.PlayerAdded:Connect(function(plr) -- (back in the same restock: your buys still count)
		for key, n in pairs(Bought[plr.UserId] or {}) do
			plr:SetAttribute("PotionBought_" .. key, n)
		end
	end)
	local BuyFn = Ctx.remote("RemoteFunction", "BuyPotion")
	BuyFn.OnServerInvoke = function(plr, key)
		local d = Data[plr]
		local pt = Config.Potions[key]
		if not d or not pt then
			return false
		end
		local mine = Bought[plr.UserId] or {}
		if (Stock[key] or 0) - (mine[key] or 0) <= 0 then
			return false, "Sold out! Wait for the restock."
		end
		if ((d.PotionInv or {})[key] or 0) >= Config.MaxPotionsHeld then
			return false, "You can't hold any more " .. pt.Name .. "s!"
		end
		local price = cost(plr, key)
		if (d.Coins or 0) < price then
			return false, "You need $" .. Format(price) .. "!"
		end
		d.Coins -= price
		mine[key] = (mine[key] or 0) + 1
		Bought[plr.UserId] = mine
		plr:SetAttribute("PotionBought_" .. key, mine[key])
		API.give(plr, key, 1)
		Ctx.FxEvent:FireClient(plr, "Sound", "Purchase")
		return true, pt.Icon .. " " .. pt.Name .. " added to your hotbar! Pick it and click to drink it."
	end

	-- ---------------- holding + drinking ----------------
	local drinking = {}
	local function heldTool(plr)
		local char = plr.Character
		return char and char:FindFirstChild("Potion")
	end
	local function drop(plr)
		local t = heldTool(plr)
		if t then
			t:Destroy()
		end
		local bp = plr:FindFirstChild("Backpack")
		local old = bp and bp:FindFirstChild("Potion")
		if old then
			old:Destroy()
		end
	end

	local function drink(plr, tool)
		local d = Data[plr]
		local key = tool:GetAttribute("PotionKey")
		local pt = Config.Potions[key]
		if drinking[plr] or not d or not pt or ((d.PotionInv or {})[key] or 0) <= 0 then
			return
		end
		drinking[plr] = true
		Ctx.FxEvent:FireAllClients("BatSwing", plr, "Drink") -- (the arm brings the bottle up and tips it back)
		Ctx.FxEvent:FireClient(plr, "Sound", "Bubbles")
		task.wait(Config.PotionDrinkTime)
		drinking[plr] = nil
		-- (put away / swapped mid-drink: nothing is used up)
		if tool.Parent ~= plr.Character or ((d.PotionInv or {})[key] or 0) <= 0 then
			return
		end
		d.PotionInv[key] -= 1
		if d.PotionInv[key] <= 0 then
			d.PotionInv[key] = nil
			tool:Destroy()
		end
		d.Potions[key] = math.max(os.time(), d.Potions[key] or 0) + pt.Minutes * 60
		local left = math.ceil((d.Potions[key] - os.time()) / 60)
		notify(plr, pt.Icon .. " " .. pt.Name .. " active for " .. left .. " minutes!", "good")
		Ctx.FxEvent:FireClient(plr, "Sound", "Upgrade")
		Ctx.refreshPen(plr)
		Ctx.applyStats(plr)
		Ctx.sync(plr)
	end

	local function makeTool(plr, key)
		local pt = Config.Potions[key]
		local tool = Instance.new("Tool")
		tool.Name = "Potion"
		tool.ToolTip = pt.Name
		tool.CanBeDropped = false
		tool.RequiresHandle = true
		tool:SetAttribute("PotionKey", key)
		-- held upright in the fist, the cork at the top
		tool.GripPos = Vector3.new(0, 0.1, 0.25) -- (in the fist at the end of the arm, held round the MIDDLE of the flask)
		tool.GripForward = Vector3.new(0, 0, -1)
		tool.GripRight = Vector3.new(1, 0, 0)
		tool.GripUp = Vector3.new(0, 1, 0)
		local m = PotionBottle.Build(key)
		for _, c in ipairs(m:GetChildren()) do
			c.Parent = tool
		end
		m:Destroy()
		tool.Activated:Connect(function()
			drink(plr, tool)
		end)
		tool.Unequipped:Connect(function() -- (put away: it lives in the hotbar, not the backpack)
			task.defer(function()
				if tool.Parent ~= plr.Character then
					tool:Destroy()
				end
			end)
		end)
		return tool
	end

	-- the hotbar picked a potion (or nil = put it away)
	local HoldEvent = Ctx.remote("RemoteEvent", "HoldPotion")
	HoldEvent.OnServerEvent:Connect(function(plr, key)
		local d = Data[plr]
		local held = heldTool(plr)
		if held and key ~= nil and held:GetAttribute("PotionKey") == key then
			return
		end
		drop(plr)
		if type(key) ~= "string" or not d or ((d.PotionInv or {})[key] or 0) <= 0 then
			return
		end
		local char = plr.Character
		local hum = char and char:FindFirstChildOfClass("Humanoid")
		if not hum or hum.Health <= 0 then
			return
		end
		hum:UnequipTools() -- (the bat goes away)
		local tool = makeTool(plr, key)
		tool.Parent = plr:FindFirstChild("Backpack")
		hum:EquipTool(tool)
	end)

	Players.PlayerRemoving:Connect(function(plr)
		drinking[plr] = nil
	end)

	return API
end
