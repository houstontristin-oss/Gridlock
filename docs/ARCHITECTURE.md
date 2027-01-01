# Architecture — v0.1

## Stack
TypeScript, Phaser 3.90, Vite 6, Vitest 4, and GitHub Pages via Pages Actions. No servers, account or external runtime asset requests.

## Separation of concerns
- src/core/catalog.ts: typed definitions, starting hand, plausible relationship definitions.
- src/core/city.ts: engine-independent city state and rules; coordinates, footprint validation, inventory, placement, road masks, demolition/undo, seeded draws, phase transitions and structural evaluation.
- src/game/cityScene.ts: Phaser drawing and input; terrain, roads, asset loading, depth, previews, animation, panning and zoom. Calls domain API rather than writing city cells.
- src/game/sfx.ts: original procedural Web Audio prototype effects, muted and unlocked by a user gesture.
- src/main.ts: DOM controls/cards/metrics and bridge between UI and scene.
- src/style.css: responsive UI theme, card movement, and game shell.
- tests/: engine-independent unit tests. Future browser integration tests should be introduced alongside core rules.

## Coordinates
Tile coordinate (x,y), each from 0 through 15. Row-major state uses y*size+x. Actual gameplay values are entirely independent of visual pixels. Place building using its top-left logical footprint; draw a one-tile asset at world tile bottom center. Depth sorts by tile Y. 32x48 building images are anchored (0.5,1). See ART_BLUEPRINT.md.

## Turns and mutations
Domain controls phase transitions. Only Building permits editing; undo records snapshots of state before each successful action, and resets at phase commit. Each card has a unique ID; seeded PRNG enables reproducible draws for a given sequence of turns. Simulation is a timed structural inspection of current board; there is no transport engine yet. Evaluation is derived from the core state.
Potential synergy pairs are symmetric and counted once. Road access is adjacent road only, not reachability through a road network. Do not infer utility performance from these values.

## Future boundaries
RoadGraph and pathfinder will be core modules in v0.2. Traffic simulation should run fixed time steps and emit snapshots/events; Phaser interpolates between them. Utility graphs, production and demand become separate pure systems. Seeded randomness should extend to generated maps. Versioned saved-state schema and migrations are later requirements. Avoid adding state to rendering objects.

## Asset workflow
The six supplied sprites use a per-building vertical anchor in cityScene.ts. view.ts converts map coordinates to screen-facing grid coordinates, rotates road masks and reverses the transform for picking. valley.ts draws seeded scenery to a cached surface per turn of the camera. See Greenfield-Art.md for future artwork.

## Checks and deployment
Use npm ci, npm test, npm run validate:art, npm run build. CI runs checks on main and pull requests; GitHub Pages publishing workflow deploys Vite's dist artifact only after checks succeed. Relative Vite base supports a project subpath. No direct deployment or remote repository was created from this workspace.
