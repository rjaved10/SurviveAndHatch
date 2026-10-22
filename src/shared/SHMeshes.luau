-- THE STALL-RECIPE MODELS (tools/claude_design/sa_bake.py): MeshPart + SurfaceAppearance (colour + stud normal map)
-- templates in ReplicatedStorage.SHMeshTemplates.<Group>.<Part>, made once in Studio Edit (tools/claude_design/sa_studio.py)
-- because a script can't set SurfaceAppearance maps at runtime. get() = a fresh copy, or nil (then the old runtime
-- mesh is used). Groups: Boss_<Key>, Dis_<Key>, CP_<Stage>, Pack_<tier>.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local M = {}
function M.get(group, name)
	-- (the templates live in their own folder: inside this ModuleScript, Rojo wiped them - it removes unknown
	-- children of the scripts it syncs. ReplicatedStorage itself keeps unknown instances.)
	local root = ReplicatedStorage:FindFirstChild("SHMeshTemplates")
	local g = root and root:FindFirstChild(group)
	local p = g and g:FindFirstChild(name)
	return p and p:Clone() or nil
end
return M
