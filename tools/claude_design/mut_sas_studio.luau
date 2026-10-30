-- Studio EDIT (MCP execute_luau / command bar): builds ReplicatedStorage.MutSAs from MutSkins.luau - for every block-built
-- pet's SurfaceAppearance, a ready copy per mutation ("<originalColorMapId>_<Mut>") with the recoloured ColorMap
-- (tools/claude_design/mut_skins.py). A game can't change a SurfaceAppearance's maps at runtime - MutSkin swaps these in.
-- Re-runnable: it only adds what's missing.
local RS = game:GetService("ReplicatedStorage")
local skins = require(RS:WaitForChild("MutSkins"))
local out = RS:FindFirstChild("MutSAs")
if not out then
	out = Instance.new("Folder")
	out.Name = "MutSAs"
	out.Parent = RS
end
local made, seen, missing = 0, 0, 0
local roots = { RS:FindFirstChild("V17Assets") and RS.V17Assets:FindFirstChild("Pets3D") }
for _, root in ipairs(roots) do
	for _, sa in ipairs(root and root:GetDescendants() or {}) do
		if sa:IsA("SurfaceAppearance") then
			local id = string.match(tostring(sa.ColorMap), "%d+")
			local s = id and skins[id]
			if s then
				seen += 1
				for _, mut in ipairs({ "Golden", "Void", "Rainbow" }) do
					local key = id .. "_" .. mut
					if s[mut] and s[mut] ~= "" and not out:FindFirstChild(key) then
						local c = sa:Clone()
						c.Name = key
						c.ColorMap = "rbxassetid://" .. s[mut]
						c.Parent = out
						made += 1
					end
				end
			elseif id then
				missing += 1
			end
		end
	end
end
return string.format(
	"MutSAs: %d new, %d pet textures with skins, %d without, %d total",
	made,
	seen,
	missing,
	#out:GetChildren()
)
