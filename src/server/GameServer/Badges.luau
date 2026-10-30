-- =====================================================================
--  BADGES  (GameServer > Badges) - owner: "we can make all those badges too for beating and rebirths and joining the
--  game". Awards Roblox badges from what's already tracked: joining, each boss beaten (the "Boss_<Key>" attribute
--  BossFights sets), rebirth milestones (the "Rebirths" attribute). The ids live in Config.Badges - the owner makes
--  each badge in Creator Hub and pastes its id there; a 0 / missing id is just skipped.
-- =====================================================================
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local BadgeService = game:GetService("BadgeService")
local Config = require(ReplicatedStorage:WaitForChild("Config"))

return function(_Ctx)
	local B = Config.Badges or {}
	local given = {} -- [plr] = { [id] = true } (this session: no repeat calls)
	local function award(plr, id)
		id = tonumber(id)
		if not id or id <= 0 or not plr.Parent then
			return
		end
		given[plr] = given[plr] or {}
		if given[plr][id] then
			return
		end
		given[plr][id] = true
		task.spawn(function()
			local ok, has = pcall(BadgeService.UserHasBadgeAsync, BadgeService, plr.UserId, id)
			if ok and not has then
				local ok2, err = pcall(BadgeService.AwardBadge, BadgeService, plr.UserId, id)
				if not ok2 then
					warn("[Badges] " .. tostring(err))
				end
			end
		end)
	end
	local function checkBosses(plr)
		for key, id in pairs(B.Boss or {}) do
			if plr:GetAttribute("Boss_" .. key) == true then
				award(plr, id)
			end
		end
	end
	local function checkRebirths(plr)
		local r = tonumber(plr:GetAttribute("Rebirths")) or 0
		for _, step in ipairs(B.Rebirth or {}) do
			if r >= step[1] then
				award(plr, step[2])
			end
		end
	end
	local function setup(plr)
		award(plr, B.Welcome)
		for key in pairs(B.Boss or {}) do
			plr:GetAttributeChangedSignal("Boss_" .. key):Connect(function()
				-- (owner 2026-10-29: "make it so u get the badge when the wall breaks": the win sets Boss_<Key> while
				-- you're still up in the arena - wait till you're back down in front of the gate (InBoss clears), then
				-- for the door's crumble (BossClient: turn to the gate 1.2 s, burst 1.2 s later), then the badge)
				task.spawn(function()
					local t0 = os.clock()
					while plr.Parent and plr:GetAttribute("InBoss") and os.clock() - t0 < 30 do
						task.wait(0.2)
					end
					task.wait(2.6)
					if plr.Parent then
						checkBosses(plr)
					end
				end)
			end)
		end
		plr:GetAttributeChangedSignal("Rebirths"):Connect(function()
			checkRebirths(plr)
		end)
		task.delay(5, function() -- (once their data has loaded)
			checkBosses(plr)
			checkRebirths(plr)
		end)
	end
	Players.PlayerAdded:Connect(setup)
	for _, plr in ipairs(Players:GetPlayers()) do
		task.spawn(setup, plr)
	end
	Players.PlayerRemoving:Connect(function(plr)
		given[plr] = nil
	end)
	return {}
end
