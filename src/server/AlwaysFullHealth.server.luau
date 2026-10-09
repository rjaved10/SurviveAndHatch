-- Nobody takes damage in Survive & Hatch: disasters fling you and take the egg instead.
-- Any health loss (falls, physics) is topped straight back up.
local Players = game:GetService("Players")

local function onCharacter(char)
	local hum = char:WaitForChild("Humanoid", 10)
	if not hum then
		return
	end
	hum.Health = hum.MaxHealth
	hum.HealthChanged:Connect(function(h)
		if h > 0 and h < hum.MaxHealth then
			hum.Health = hum.MaxHealth
		end
	end)
end

local function onPlayer(plr)
	plr.CharacterAdded:Connect(onCharacter)
	if plr.Character then
		task.spawn(onCharacter, plr.Character)
	end
end
Players.PlayerAdded:Connect(onPlayer)
for _, p in ipairs(Players:GetPlayers()) do
	onPlayer(p)
end
