#!/usr/bin/env bash
# The 4 checks before Studio. Stops at the first failure.
#   bash check.sh          run the checks
#   bash check.sh --fix    format the code first, then run the checks
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.rokit/bin:$PATH"

if [[ "${1:-}" == "--fix" ]]; then
	stylua --verify src tests tools
fi

echo "1/4  rojo build"
mkdir -p build
rojo build default.project.json -o build/SurviveAndHatch.rbxl

echo "2/4  tests"
lune run tests/run

echo "3/4  lint (selene)"
[[ -f roblox.yml ]] || selene generate-roblox-std
selene --allow-warnings --display-style quiet src | tail -n 3 # fails on errors; warnings are reported only

echo "4/4  format (stylua)"
stylua --check src tests tools

echo "ALL 4 CHECKS PASSED - safe to sync to Studio (rojo serve)"
