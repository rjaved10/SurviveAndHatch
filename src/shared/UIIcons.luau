-- UIIcons (ReplicatedStorage) : the cartoon icon set from the Figma "Survive & Hatch UI" file.
-- One 1024x1024 sprite sheet, 8 x 8 cells of 128px (each icon drawn 120px inside its cell).
--   UIIcons.apply(imageLabel, "basket")      -> sets Image + ImageRectOffset/Size
--   UIIcons.new("star", {Size = ..., Parent = ...}) -> a ready ImageLabel
local UIIcons = {}

UIIcons.Sheet = "rbxassetid://133234066316050"
UIIcons.Rays = "rbxassetid://82577890953068" -- white sunburst (tint with ImageColor3)

local ORDER = {
	"basket",
	"star",
	"ticket",
	"cash",
	"shoe",
	"clover",
	"goldenEgg",
	"chick",
	"diamond",
	"eggs",
	"paw",
	"magnet",
	"coin",
	"bill",
	"trophy",
	"potion",
	"gift",
	"thunderEgg",
	"bolt",
	"thunderPup",
	"staticKitty",
	"cloudBunny",
	"voltWolf",
	"thunderDragon",
	"superDragon",
	"book",
	"scroll",
	"gear",
	"medal",
	"moneyBag",
	"sparkles",
	"lock",
	"check",
	"crown",
	"hourglass",
	"egg",
	"calendar",
	"music",
	"shield",
	"arrowUp",
	"house",
}
local INDEX = {}
for i, name in ipairs(ORDER) do
	INDEX[name] = i - 1
end
UIIcons.Names = ORDER

function UIIcons.rect(name)
	local i = INDEX[name] or INDEX.star
	return Vector2.new((i % 8) * 128 + 4, math.floor(i / 8) * 128 + 4), Vector2.new(120, 120)
end

function UIIcons.apply(img, name)
	local off, size = UIIcons.rect(name)
	img.Image = UIIcons.Sheet
	img.ImageRectOffset = off
	img.ImageRectSize = size
	img.ScaleType = Enum.ScaleType.Fit
	return img
end

function UIIcons.new(name, props)
	local img = Instance.new("ImageLabel")
	img.Name = "Icon_" .. name
	img.BackgroundTransparency = 1
	UIIcons.apply(img, name)
	for k, v in pairs(props or {}) do
		img[k] = v
	end
	return img
end

return UIIcons
