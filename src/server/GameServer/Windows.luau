-- =====================================================================
--  WINDOWS  (GameServer > Windows)
--  Server side of the Sell Shop, pet locks, Pet Index rewards, the Fuse
--  Machine (3 same pets -> 1 bigger, rarer variant) and the Featured
--  weekly egg (Robux bundles + gifts).
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local MarketplaceService = game:GetService("MarketplaceService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(Ctx)
	local API = {}
	local Data, notify, Format = Ctx.Data, Ctx.notify, Ctx.Format
	local SellFn = Ctx.remote("RemoteFunction", "Sell")
	local LockFn = Ctx.remote("RemoteFunction", "LockPet")
	local ClaimIndexFn = Ctx.remote("RemoteFunction", "ClaimIndex")
	local FuseFn = Ctx.Remotes:WaitForChild("Fuse")
	local FeaturedFn = Ctx.remote("RemoteFunction", "BuyFeatured")

	local function findPet(d, id)
		for i, p in ipairs(d.Pets) do
			if p.Id == id then
				return p, i
			end
		end
	end
	local function unequip(d, id)
		local i = table.find(d.Equipped, id)
		if i then
			table.remove(d.Equipped, i)
		end
	end

	-- ---------------- SELL ----------------
	-- kind "Pets": list of pet ids. kind "Eggs": {[invKey] = count}
	SellFn.OnServerInvoke = function(plr, kind, list)
		local d = Data[plr]
		if not d or type(list) ~= "table" then
			return false
		end
		local total, n = 0, 0
		if kind == "Pets" then
			for _, id in ipairs(list) do
				local p, i = findPet(d, tonumber(id) or -1)
				local def = p and Config.GetPetDef(p.Name)
				if p and def and not d.Locked[tostring(p.Id)] then
					total += Config.PetSellPrice(def, p.Level, p.Mut, p.KG, p.Power)
					table.remove(d.Pets, i)
					unequip(d, p.Id)
					n += 1
				end
				if n >= 200 then
					break
				end
			end
		elseif kind == "Eggs" then
			for key, count in pairs(list) do
				count = math.floor(tonumber(count) or 0)
				local have = d.EggInv[key] or 0
				count = math.clamp(count, 0, have)
				do
					local eggK, sizeK = string.match(key, "^(.-)|(%a+)$")
					if Config.EggSellPrice(eggK or key, sizeK or "Small") <= 0 then
						count = 0 -- (Robux / event eggs can't be sold)
					end
				end
				if count > 0 then
					local egg, size = string.match(key, "^(.-)|(%a+)$")
					egg, size = egg or key, size or "Small"
					total += Config.EggSellPrice(egg, size) * count
					d.EggInv[key] = have - count
					if d.EggInv[key] <= 0 then
						d.EggInv[key] = nil
					end
					n += count
				end
			end
		else
			return false
		end
		if n == 0 then
			return false,
				kind == "Pets" and "Nothing to sell (locked pets are safe!)"
					or "Nothing to sell (limited eggs can't be sold)"
		end
		d.Coins += total
		Ctx.questProgress(plr, "EarnCoins", total)
		Ctx.questProgress(plr, "Sell", n)
		Ctx.sync(plr)
		if kind == "Pets" then -- sold pets may have been in the pen: their perks (speed, jump...) go with them
			if Ctx.refreshPen then
				Ctx.refreshPen(plr)
			end
			if Ctx.applyStats then
				Ctx.applyStats(plr)
			end
		end
		Ctx.FxEvent:FireClient(plr, "Sound", "Purchase")
		return true, "Sold " .. n .. " for $" .. Format(total) .. "!"
	end

	LockFn.OnServerInvoke = function(plr, id)
		local d = Data[plr]
		if not d or not findPet(d, tonumber(id) or -1) then
			return false
		end
		local k = tostring(id)
		d.Locked[k] = (not d.Locked[k]) or nil
		Ctx.sync(plr)
		return true, d.Locked[k] == true
	end

	-- ---------------- PET INDEX rewards ----------------
	ClaimIndexFn.OnServerInvoke = function(plr, eggKey)
		local d = Data[plr]
		local egg = d and Config.Eggs[eggKey]
		local reward = Config.IndexRewards[eggKey]
		if not egg or not reward then
			return false
		end
		if d.IndexClaims[eggKey] then
			return false, "Already claimed!"
		end
		for _, p in ipairs(egg.Pets) do
			if not d.Index[p.Name] then
				return false, "Find every pet in this egg first!"
			end
		end
		d.IndexClaims[eggKey] = true
		local bits = {}
		if reward.Cash then
			d.Coins += reward.Cash
			table.insert(bits, "$" .. Format(reward.Cash))
		end
		if reward.Diamonds then
			d.Diamonds = (d.Diamonds or 0) + reward.Diamonds
			table.insert(bits, reward.Diamonds .. " 💎")
		end
		if reward.Speed then
			d.Speed = (d.Speed or 0) + reward.Speed
			table.insert(bits, "+" .. Format(reward.Speed) .. " 👟")
		end
		Ctx.sync(plr)
		Ctx.applyStats(plr)
		Ctx.FxEvent:FireClient(plr, "Sound", "RevealRare")
		return true, "📖 Index reward: " .. table.concat(bits, " + ") .. "!"
	end

	-- ---------------- FUSE: 3 of the same pet -> 1 bigger, next variant ----------------
	FuseFn.OnServerInvoke = function(plr, ids)
		local d = Data[plr]
		if not d or type(ids) ~= "table" or #ids ~= 3 then
			return false, "Put 3 pets in the machine!"
		end
		local pets, seen = {}, {}
		for _, id in ipairs(ids) do
			id = tonumber(id)
			if not id or seen[id] then
				return false, "Pick 3 different pets!"
			end
			seen[id] = true
			local p = findPet(d, id)
			if not p then
				return false
			end
			table.insert(pets, p)
		end
		local name, mut = pets[1].Name, pets[1].Mut or ""
		for _, p in ipairs(pets) do
			if p.Name ~= name or (p.Mut or "") ~= mut then
				return false, "All 3 must be the same pet!"
			end
			if d.Locked[tostring(p.Id)] then
				return false, "One of them is locked 🔒"
			end
		end
		local nextMut = Config.FuseResult(mut)
		if not nextMut then
			return false, "This pet can't be fused any higher!"
		end
		table.sort(pets, function(a, b)
			return (a.KG or 0) > (b.KG or 0)
		end)
		local keep = pets[1]
		local kg = 0
		for _, p in ipairs(pets) do
			kg += (p.KG or 1)
		end
		for i = 2, 3 do
			local _, idx = findPet(d, pets[i].Id)
			if idx then
				table.remove(d.Pets, idx)
			end
			unequip(d, pets[i].Id)
		end
		keep.Mut = nextMut
		keep.Power = math.max(pets[1].Power or 1, pets[2].Power or 1, pets[3].Power or 1) -- (Secret pets keep their strength)
		if keep.Power == 1 then -- (below 1 is kept: an early-stage secret stays early-stage strength)
			keep.Power = nil
		end
		keep.KG = math.floor(kg * 10) / 10 -- 3 small ≈ 1 big
		keep.Level = math.max(pets[1].Level or 1, pets[2].Level or 1, pets[3].Level or 1)
		Ctx.questProgress(plr, "Fuse", 1)
		Ctx.addXP(plr, Config.RankXP.Fuse)
		-- (two pets left the pen, and the kept one changed: redraw it and redo speed/jump perks)
		if Ctx.refreshPen then
			Ctx.refreshPen(plr)
		end
		if Ctx.applyStats then
			Ctx.applyStats(plr)
		end
		Ctx.sync(plr)
		local mi = Config.MutInfo(nextMut)
		notify(
			plr,
			"⚗️ FUSED! A "
				.. mi.Icon
				.. " "
				.. string.upper(mi.Name)
				.. " "
				.. name
				.. " ("
				.. Format(keep.KG)
				.. "Kg)!",
			"legendary"
		)
		return true, keep.Id
	end

	-- ---------------- FEATURED weekly egg ----------------
	local pendingGift = {} -- [buyer] = target userId
	local function active()
		return os.time() < (Config.Featured.Ends or 0)
	end
	-- PAID RANDOM ITEMS (Roblox PolicyService.ArePaidRandomItemsRestricted): in regions where buying random
	-- items with Robux isn't allowed, the Robux egg can't be bought (the client hides it too: NoPaidRandom)
	local restricted = {} -- [plr] = true / false (looked up once per player)
	local function paidRandomRestricted(plr)
		if restricted[plr] == nil then
			local ok, info = pcall(function()
				return game:GetService("PolicyService"):GetPolicyInfoForPlayerAsync(plr)
			end)
			-- (if the lookup fails, play it safe: treat it as restricted)
			restricted[plr] = not ok or (info and info.ArePaidRandomItemsRestricted == true)
			plr:SetAttribute("NoPaidRandom", restricted[plr])
		end
		return restricted[plr]
	end
	Players.PlayerAdded:Connect(function(plr)
		task.spawn(paidRandomRestricted, plr)
	end)
	for _, plr in ipairs(Players:GetPlayers()) do
		task.spawn(paidRandomRestricted, plr)
	end
	Players.PlayerRemoving:Connect(function(plr)
		restricted[plr] = nil
	end)

	FeaturedFn.OnServerInvoke = function(plr, bundleIndex, giftTo)
		local b = Config.Featured.Bundles[tonumber(bundleIndex) or 0]
		if not b then
			return false
		end
		if paidRandomRestricted(plr) then
			return false, "Random eggs can't be bought with Robux in your region."
		end
		if not active() then
			return false, "This egg is gone! A new one comes soon."
		end
		if giftTo then
			local target = Players:GetPlayerByUserId(tonumber(giftTo) or 0)
			if not target or target == plr then
				return false, "Pick a player in this server to gift to."
			end
			if (b.GiftProduct or 0) == 0 then
				return false, "Gifting isn't set up yet!"
			end
			pendingGift[plr] = target.UserId
			MarketplaceService:PromptProductPurchase(plr, b.GiftProduct)
		else
			if (b.Product or 0) == 0 then
				return false, "Coming soon!"
			end
			MarketplaceService:PromptProductPurchase(plr, b.Product)
		end
		return true
	end

	local function giveEggs(plr, n)
		local d = Data[plr]
		if not d then
			return
		end
		local key = Config.Featured.Egg
		d.EggInv[key] = (d.EggInv[key] or 0) + n
		Ctx.sync(plr)
	end
	-- returns true if this product was a featured bundle (and grants it)
	function API.receipt(plr, productId)
		for _, b in ipairs(Config.Featured.Bundles) do
			if b.Product ~= 0 and b.Product == productId then
				giveEggs(plr, b.Eggs)
				notify(
					plr,
					"⚡ "
						.. b.Eggs
						.. " "
						.. (Config.Eggs[Config.Featured.Egg] or { DisplayName = "eggs" }).DisplayName
						.. (b.Eggs > 1 and "s" or "")
						.. " added to your hotbar! Thank you! 💖",
					"legendary"
				)
				return true
			end
			if b.GiftProduct ~= 0 and b.GiftProduct == productId then
				local target = Players:GetPlayerByUserId(pendingGift[plr] or 0)
				pendingGift[plr] = nil
				if target and Data[target] then
					giveEggs(target, b.Eggs)
					notify(
						target,
						"🎁 "
							.. plr.DisplayName
							.. " gifted you "
							.. b.Eggs
							.. " limited egg"
							.. (b.Eggs > 1 and "s" or "")
							.. "!",
						"legendary"
					)
					notify(plr, "🎁 Gift sent to " .. target.DisplayName .. "!", "good")
					return true, target -- (the caller saves them too)
				else
					giveEggs(plr, b.Eggs) -- they left: the eggs go to you instead
					notify(plr, "They left the game, so the eggs are yours! 🎁", "good")
				end
				return true
			end
		end
		return false
	end
	Players.PlayerRemoving:Connect(function(plr)
		pendingGift[plr] = nil
	end)

	return API
end
