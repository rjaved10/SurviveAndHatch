--!nocheck
-- STUD LEADERBOARD (Edit mode): the Blender-baked board (tools/blender_parts_bake.py on
-- Models/Props/Leaderboard/lb_dump.json -> ServerStorage.ModelInbox.bk_Leaderboard) goes on the hub's
-- front wall behind the Free Chest as Hub.Boards.Board_Top: the baked frame + a "Screen" part that the
-- Leaderboards module fills (Top Speed left, Total Cash right). Safe to run again.
local SS = game:GetService("ServerStorage")
local COLOR, NORMAL = "rbxassetid://91410932443981", "rbxassetid://99904500729978"
local CENTER, SIZE = Vector3.new(0, 3.25, -0.2), Vector3.new(28.4, 24.7, 1.8)
local SCREEN = Vector2.new(24, 14)
-- the face behind the chest is the end of the corridor's side wall: x 70..97, facing the hub at z = -16
local x = 83.5
local WALL_Z = -16
local SCALE = 0.93 -- 28.4 wide board -> fits the 27-stud wall end
local pos = Vector3.new(x, 11, WALL_Z + 0.6) -- (board-local +Z points into the wall)
local P = CFrame.lookAt(pos, pos + Vector3.new(0, 0, 1)) -- the board's front faces into the hub

local boards = workspace.Hub:FindFirstChild("Boards") or Instance.new("Folder")
boards.Name = "Boards"
boards.Parent = workspace.Hub
local old = boards:FindFirstChild("Board_Top")
if old then
	old:Destroy()
end
local m = Instance.new("Model")
m.Name = "Board_Top"
local src = SS.ModelInbox.bk_Leaderboard:FindFirstChildWhichIsA("MeshPart", true)
local mp = src:Clone()
for _, ch in ipairs(mp:GetChildren()) do
	ch:Destroy()
end
mp.Name = "Baked"
mp.Size = SIZE
mp.CFrame = P * CFrame.new(CENTER) * CFrame.Angles(0, math.pi, 0) -- the FBX arrives turned 180
mp.Anchored, mp.CanCollide, mp.CanQuery, mp.CanTouch = true, false, false, false
local sa = Instance.new("SurfaceAppearance")
sa.ColorMap, sa.NormalMap = COLOR, NORMAL
sa.Parent = mp
mp.Parent = m
local screen = Instance.new("Part")
screen.Name = "Screen"
screen.Size = Vector3.new(SCREEN.X, SCREEN.Y, 0.2)
screen.CFrame = P * CFrame.new(0, 0, 0.1)
screen.Color = Color3.fromRGB(22, 26, 52)
screen.Material = Enum.Material.SmoothPlastic
screen.Anchored, screen.CanCollide, screen.CanQuery, screen.CanTouch = true, false, false, false
screen.Parent = m
m.PrimaryPart = screen
m:ScaleTo(SCALE) -- scales around the screen centre; keep the back against the wall
-- pivot = screen centre; the back plate sits 0.5 behind it (x SCALE): put that back flat on the wall
m:PivotTo(m:GetPivot() + Vector3.new(0, 0, WALL_Z + 0.5 * SCALE + 0.02 - m:GetPivot().Z))
m.Parent = boards
return "Board_Top at " .. tostring(pos)
