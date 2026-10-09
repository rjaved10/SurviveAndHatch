-- AIIcons (ReplicatedStorage) : painted AI icon set (Figma AI, keyed).
-- Sheets: 1024x1024, 8 x 8 cells of 128px, each icon drawn 120px inside its cell (+4 offset).
--   AIIcons.apply(imageLabel, "shoe")  /  AIIcons.new("cash", {Size = ..., Parent = ...})
local AIIcons = {}

AIIcons.Sheets = {
	{
		Id = "rbxassetid://104690081173023",
		Order = {
			"basket",
			"book",
			"scroll",
			"gear",
			"egg",
			"pet",
			"cash",
			"diamond",
			"gift",
			"lock",
			"check",
			"star",
			"trophy",
			"potion",
			"moon",
			"moneyBag",
			"shoe",
			"clover",
			"goldenEgg",
			"chick",
			"coin",
			"ticket",
			"calendar",
			"crown",
			"hourglass",
		},
	},
	{
		Id = "rbxassetid://70989430820166",
		Order = {
			"shoes2",
			"shoePile",
			"shoeChest",
			"shoeMythic",
			"billFan",
			"cashPile",
			"cashChest",
			"vault",
			"trail",
			"fuse",
			"priceTag",
			"bolt",
			"magnet",
			"house",
			"shield",
			"trash",
			"music",
			"paw",
			"eggs",
			"thunderEgg",
			"megaphone",
			"run",
		},
	},
}
AIIcons.Sheet = AIIcons.Sheets[1].Id

local INDEX = {}
AIIcons.Names = {}
for s, sheet in ipairs(AIIcons.Sheets) do
	for i, name in ipairs(sheet.Order) do
		INDEX[name] = { s, i - 1 }
		table.insert(AIIcons.Names, name)
	end
end

function AIIcons.has(name)
	return INDEX[name] ~= nil
end

-- returns image id, rect offset, rect size
function AIIcons.rect(name)
	local e = INDEX[name] or INDEX.star
	local i = e[2]
	return AIIcons.Sheets[e[1]].Id, Vector2.new((i % 8) * 128 + 4, math.floor(i / 8) * 128 + 4), Vector2.new(120, 120)
end

function AIIcons.apply(img, name)
	local id, off, size = AIIcons.rect(name)
	img.Image = id
	img.ImageRectOffset = off
	img.ImageRectSize = size
	img.ScaleType = Enum.ScaleType.Fit
	return img
end

function AIIcons.new(name, props)
	local img = Instance.new("ImageLabel")
	img.Name = "Icon_" .. name
	img.BackgroundTransparency = 1
	AIIcons.apply(img, name)
	for k, v in pairs(props or {}) do
		img[k] = v
	end
	return img
end

return AIIcons
