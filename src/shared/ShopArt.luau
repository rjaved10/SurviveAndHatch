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

-- the Shop's FEATURED card: each weekly egg's own painted scene (FLUX, UI/shop_featured_raw), keyed by
-- Config.Featured.Egg; an egg with no entry falls back to the sheet's storm banner
ShopArt.Featured = {
	-- (Egg = the egg's block-built photo: Models/Eggs_v2/<Key>/icon.png from icon_render.py, like the pet photos)
	Thunderstorm = { Banner = "rbxassetid://82329961255628", Egg = "rbxassetid://134973630197810" },
}
-- the ornate gold corner piece on the featured frame (FLUX, keyed: drawn as the TOP-RIGHT corner; turned 90 degrees
-- for each of the other three)
ShopArt.GOLD_CORNER = "rbxassetid://82131939375660" :: string?

-- the Shop's side-tab icons: block-built Claude Design models rendered like the pet photos
-- (tools/claude_design/shop_tabs; owner: "these icons need to be made with claude design too")
ShopArt.TABS = {
	Featured = "rbxassetid://112466108192706",
	Speed = "rbxassetid://80862310419377",
	Money = "rbxassetid://97693805242523",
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
