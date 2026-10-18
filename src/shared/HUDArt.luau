--!strict
-- HUDArt: the HUD v4 icons, made with local FLUX (tools/flux_icons.py), keyed and packed into one sheet.
--   HUDArt.new(name, props) -> ImageLabel     HUDArt.apply(image, name)
local HUDArt = {}
HUDArt.SHEET = "rbxassetid://123833308534215"
HUDArt.CELLS = {
	hud_shop = { 4, 4, 248, 248 },
	hud_index = { 260, 4, 248, 248 },
	hud_pets = { 516, 4, 248, 248 },
	hud_eggs = { 772, 4, 248, 248 },
	hud_speed = { 4, 260, 248, 248 },
	hud_cash = { 260, 260, 248, 248 },
	hud_moon = { 516, 260, 248, 248 },
}

-- icons made later get their own 256 px image instead of a cell in the sheet
HUDArt.SINGLE = {
	hud_admin = "rbxassetid://105006062741611", -- crossed hammer + wrench on a gold shield
	hud_rebirth = "rbxassetid://120424810904200", -- a phoenix rising out of a purple egg (FLUX, tools/flux_icons.py)
	idx_normal = "rbxassetid://106289323475247", -- Index side tab: a plain cream spotted egg
	idx_limited = "rbxassetid://135694194503981", -- Index side tab: a purple storm egg with a crown
}

function HUDArt.apply(img: ImageLabel, name: string)
	if HUDArt.SINGLE[name] then
		img.Image = HUDArt.SINGLE[name]
		img.ImageRectOffset, img.ImageRectSize = Vector2.zero, Vector2.zero
		img.ScaleType = Enum.ScaleType.Fit
		return
	end
	local c = HUDArt.CELLS[name]
	assert(c, "no HUD art named " .. name)
	img.Image = HUDArt.SHEET
	img.ImageRectOffset = Vector2.new(c[1], c[2])
	img.ImageRectSize = Vector2.new(c[3], c[4])
	img.ScaleType = Enum.ScaleType.Fit
end

function HUDArt.new(name: string, props: { [string]: any }): ImageLabel
	local img = Instance.new("ImageLabel")
	img.BackgroundTransparency = 1
	HUDArt.apply(img, name)
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(img :: any)[k] = v
		end
	end
	img.Parent = props.Parent
	return img
end

return HUDArt
