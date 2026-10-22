-- THE STALL-RECIPE MODELS (tools/claude_design/sa_bake.py): MeshPart + SurfaceAppearance (colour + stud normal map)
-- templates in ReplicatedStorage.SHMeshes.<Group>.<Part>, made once in Studio Edit (tools/claude_design/sa_studio.py)
-- because a script can't set SurfaceAppearance maps at runtime. get() = a fresh copy, or nil (then the old runtime
-- mesh is used). Groups: Boss_<Key>, Dis_<Key>, CP_<Stage>, Pack_<tier>.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local M = {}
function M.get(group, name)
	local root = ReplicatedStorage:FindFirstChild("SHMeshes")
	local g = root and root:FindFirstChild(group)
	local p = g and g:FindFirstChild(name)
	return p and p:Clone() or nil
end
return M
