--!strict
-- ShopArt: Shop/HUD art made with local FLUX (banner, egg, tag, bolt) plus flat glyphs (gift, robux).
--   ShopArt.new(name, props) -> ImageLabel     ShopArt.apply(image, name)
local ShopArt = {}
ShopArt.SHEET = "rbxassetid://78902634312134"
ShopArt.CELLS = {
	banner = { 0, 0, 1024, 512 },
	egg = { 4, 516, 248, 248 },
	gift = { 260, 516, 248, 248 },
	tab_featured = { 516, 516, 248, 248 },
	robux = { 772, 516, 248, 248 },
	bolt = { 4, 772, 248, 248 },
}

function ShopArt.apply(img: ImageLabel, name: string)
	local c = ShopArt.CELLS[name]
	assert(c, "no shop art named " .. name)
	img.Image = ShopArt.SHEET
	img.ImageRectOffset = Vector2.new(c[1], c[2])
	img.ImageRectSize = Vector2.new(c[3], c[4])
	if img.ScaleType ~= Enum.ScaleType.Crop then
		img.ScaleType = Enum.ScaleType.Fit
	end
end

function ShopArt.new(name: string, props: { [string]: any }): ImageLabel
	local img = Instance.new("ImageLabel")
	img.BackgroundTransparency = 1
	img.ScaleType = props.ScaleType or Enum.ScaleType.Fit
	ShopArt.apply(img, name)
	for k, v in pairs(props) do
		if k ~= "Parent" then
			(img :: any)[k] = v
		end
	end
	img.Parent = props.Parent
	return img
end

return ShopArt
