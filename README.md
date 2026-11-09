# Survive & Hatch

A multiplayer Roblox game built around a push-your-luck loop. Players leave a safe hub and run through increasingly dangerous stages to collect eggs. Every egg they carry makes the stage's disaster more intense, and getting caught loses any eggs they haven't banked at a checkpoint. Eggs hatch into pets that help players progress, including in guardian boss fights that open the way to deeper stages.

## How a run works

1. Leave the hub and head into the stages.
2. Grab eggs along the way. You can carry several at once, up to a carry limit.
3. Each carried egg raises the "heat", making the disaster faster and more aggressive.
4. Step through a checkpoint gate to bank your eggs and reset the heat.
5. Get caught and every unbanked egg flies back to its nest.
6. Beat guardian bosses with your pets to unlock the next stages.

## Tech stack

| Tool | Used for |
|---|---|
| [Luau](https://luau.org) | Game code |
| [Rojo](https://rojo.space) | Syncing code into Roblox Studio and building the place file |
| [Lune](https://lune-org.github.io/docs) | Running tests outside Studio |
| [Selene](https://github.com/Kampfkarren/selene) | Linting |
| [StyLua](https://github.com/JohnnyMorganz/StyLua) | Formatting |
| [Rokit](https://github.com/rojo-rbx/rokit) | Pinning tool versions |

Blender and three.js scripts in `tools/` are used to produce and bake 3D models.

## Project layout

```
src/
  first/     Loading screen, runs first on the client
  client/    HUD, menus, effects and boss fight client code
  server/    Game server plus out-of-bounds and health scripts
    GameServer/   One module per system: Carry, Hazards, Guardians, BossFights,
                  Pens, Treadmill, Gear, Potions, Leaderboards, AntiCheat and more
  shared/    Config, game data and art/icon lookups used by client and server
tests/       Test runner (Lune)
tools/       Build, asset pipeline and upload scripts
check.sh     Runs every check before syncing to Studio
```

## Getting started

Install [Rokit](https://github.com/rojo-rbx/rokit), then from the repo root:

```bash
rokit install
bash check.sh
rojo serve
```

`check.sh` builds the project, runs the tests, lints and checks formatting, and stops at the first failure. `bash check.sh --fix` formats the code first. `rojo serve` syncs the code into Roblox Studio through the Rojo plugin.

## What's not in this repo

This repo holds code and tooling only. The map and the source 3D models and art are stored separately, so a build from this repo alone gives you the scripts without the game world. Art is referenced by Roblox asset ID.

The scripts that upload to Roblox read an API key from the `ROBLOX_API_KEY` environment variable. No keys are stored in the repo.

## How it was built

Built with [Claude Code](https://claude.com/claude-code) as the main coding tool. The owner designed the game, directed the implementation, tested and reviewed the results, and decided what shipped. Claude wrote much of the code under that direction.

## License

No license has been granted. The code is public to read, but all rights are reserved.
