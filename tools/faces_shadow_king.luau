--!nocheck
-- SHADOW KING custom faces (Edit mode). Replaces the plain "Face" eye parts in Sleep / Notice / Awake of
-- ReplicatedStorage.V17Assets.Guardians.Shadow with a face drawn for this guardian (Neon parts on its void face
-- plate). Guardians.luau shows one state at a time; parts with the Pop attribute bulge out on Notice.
--   Sleep  : two dim violet ember slits, drooping (dozing) + a faint glow behind the teeth
--   Notice : huge round void-fire eyes that bulge out (white-hot core, purple ring, black pinprick pupil),
--            flames flaring up off the brows, the mouth gaping open
--   Awake  : sharp slanted magenta eyes glaring down, white-hot cores, purple ghost-fire trailing up from the
--            corners, a bright snarling mouth glow, a purple light on its face
-- Units below are the kit's (tools/shadow_king_v8.py): x right, y up, out = towards the player.
local KIT_CENTER = Vector3.new(-0.511, 14.433, 1.011)
local KIT_SIZE_Y = 30.310
local FACE = Vector3.new(0, 21.4, -2.42) -- the void face plate's front, kit space
local g = game:GetService("ReplicatedStorage").V17Assets.Guardians.Shadow

local function build(state, list)
	for _, p in ipairs(state:GetChildren()) do
		if p:IsA("BasePart") and p.Name ~= "Body" then
			p:Destroy()
		end
	end
	local body = state:FindFirstChild("Body")
	local k = body.Size.Y / KIT_SIZE_Y
	local rel = (FACE - KIT_CENTER) * k
	-- the face frame: kit -Z (front) is the model's +Z, kit +X is the model's -X
	local origin = body.CFrame:PointToWorldSpace(Vector3.new(-rel.X, rel.Y, -rel.Z))
	local frame = CFrame.new(origin) * (body.CFrame - body.Position) * CFrame.Angles(0, math.pi, 0)
	for _, d in ipairs(list) do
		local p = Instance.new("Part")
		p.Name = "Face"
		local sz = d.size * k
		if d.shape == "Disc" then
			p.Shape = Enum.PartType.Cylinder
			p.Size = Vector3.new(sz.Z, sz.X, sz.X)
		else
			p.Size = sz
		end
		local cf = frame
			* CFrame.new(d.pos.X * k, d.pos.Y * k, -d.pos.Z * k)
			* CFrame.Angles(0, 0, math.rad(d.tilt or 0))
		if d.shape == "Disc" then
			cf = cf * CFrame.Angles(0, math.pi / 2, 0)
		end
		p.CFrame = cf
		p.Color = d.col
		p.Material = Enum.Material.Neon
		p.Transparency = d.tr or 0
		p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
		if d.pop then
			p:SetAttribute("Pop", true)
		end
		if d.light then
			local l = Instance.new("PointLight")
			l.Color, l.Brightness, l.Range = d.col, 4, d.light
			l.Parent = p
		end
		p.Parent = state
	end
	return #list
end

local VIOLET = Color3.fromRGB(170, 70, 255)
local MAG = Color3.fromRGB(255, 70, 230)
local HOT = Color3.fromRGB(255, 235, 255)
local INK = Color3.fromRGB(8, 0, 16)

local sleep, notice, awake = {}, {}, {}
for _, sd in ipairs({ -1, 1 }) do
	-- asleep: drooping ember slits
	table.insert(
		sleep,
		{
			size = Vector3.new(1.4, 0.2, 0.1),
			pos = Vector3.new(sd * 0.95, 0.1, 0.06),
			tilt = -sd * 10,
			col = VIOLET,
			tr = 0.3,
		}
	)
	-- notice: bulging void-fire eyes
	table.insert(
		notice,
		{
			shape = "Disc",
			size = Vector3.new(1.35, 1.35, 0.12),
			pos = Vector3.new(sd * 0.95, 0.2, 0.06),
			col = VIOLET,
			pop = true,
		}
	)
	table.insert(
		notice,
		{
			shape = "Disc",
			size = Vector3.new(0.85, 0.85, 0.14),
			pos = Vector3.new(sd * 0.95, 0.2, 0.12),
			col = HOT,
			pop = true,
		}
	)
	table.insert(
		notice,
		{
			shape = "Disc",
			size = Vector3.new(0.22, 0.22, 0.16),
			pos = Vector3.new(sd * 0.95, 0.2, 0.2),
			col = INK,
			pop = true,
		}
	)
	for f = 0, 2 do -- brow flames flaring up and out: a fat magenta tongue with a hot core and a violet tip
		local x, y, t = sd * (0.5 + f * 0.45), 0.95 + (f == 1 and 0.2 or 0), -sd * (10 + f * 14)
		local h = 1.1 - math.abs(f - 1) * 0.25
		table.insert(
			notice,
			{ size = Vector3.new(0.36, h, 0.08), pos = Vector3.new(x, y + h / 2, 0.42), tilt = t, col = MAG }
		)
		table.insert(
			notice,
			{ size = Vector3.new(0.16, h * 0.55, 0.1), pos = Vector3.new(x, y + h * 0.32, 0.47), tilt = t, col = HOT }
		)
		table.insert(notice, {
			size = Vector3.new(0.2, h * 0.45, 0.07),
			pos = Vector3.new(x - math.sin(math.rad(t)) * h * 0.95, y + h * 1.05, 0.4),
			tilt = t * 1.4,
			col = VIOLET,
			tr = 0.2,
		})
	end
	-- awake: slanted glare, hot core, ghost-fire off the outer corners
	table.insert(
		awake,
		{
			size = Vector3.new(1.3, 0.42, 0.1),
			pos = Vector3.new(sd * 0.95, 0.15, 0.06),
			tilt = sd * 18,
			col = MAG,
			light = 14,
		}
	)
	table.insert(
		awake,
		{ size = Vector3.new(0.7, 0.16, 0.12), pos = Vector3.new(sd * 0.9, 0.14, 0.12), tilt = sd * 18, col = HOT }
	)
	for f = 0, 2 do
		table.insert(awake, {
			size = Vector3.new(0.14, 0.55 - f * 0.12, 0.08),
			pos = Vector3.new(sd * (1.55 + f * 0.12), 0.55 + f * 0.42, 0.06),
			tilt = -sd * (20 + f * 8),
			col = VIOLET,
			tr = f * 0.2,
		})
	end
end
-- mouths (behind the jaw's teeth)
table.insert(sleep, { size = Vector3.new(2.0, 0.3, 0.06), pos = Vector3.new(0, -1.45, -0.02), col = VIOLET, tr = 0.6 })
table.insert(notice, { size = Vector3.new(2.4, 0.9, 0.06), pos = Vector3.new(0, -1.55, -0.02), col = VIOLET })
table.insert(awake, { size = Vector3.new(2.4, 0.55, 0.06), pos = Vector3.new(0, -1.45, -0.02), col = MAG, light = 10 })

return string.format(
	"Sleep %d, Notice %d, Awake %d parts",
	build(g.Sleep, sleep),
	build(g.Notice, notice),
	build(g.Awake, awake)
)
