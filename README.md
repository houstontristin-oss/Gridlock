# GRIDLOCK

**Build a city. Keep it moving.**

I am developing Gridlock as an original turn-based city-building strategy game. I want a compact browser game where planning a city, combining buildings and solving transportation problems is enjoyable even without constant progression rewards.

## v0.1.4 — Greenfield wildlife

This is the first playable prototype. Place six user-supplied building designs using cards, connect them with road tiles, review local road access and potential synergies, and begin another turn.

The simulation phase currently performs a **structural inspection**, not real traffic, economic or utility simulation. The resources and modes described in the design document are roadmap features, not implemented gameplay.

Middle-drag horizontally, press Q/E or use the camera arrows to turn the view in 90° steps. The same artwork faces the player in all four views. Rotation is suspended during the structural scan. The river, falling leaves, industrial smoke and park sparkles use procedural animation. Reduced motion disables these effects. No progress persists across reloads.

## Run locally

Node.js 22 or 24 and npm:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

- Controls or ? opens the legend and pauses play. Escape cancels an active tool first, then opens the menu. Use +, − and 0 for zoom and reset.
- Select a building card and click a tile. Hover for a valid/invalid preview.
- Select Road (R) and click or drag over empty tiles.
- Demolish (X) refunds a piece; Undo (Ctrl/Cmd+Z) reverses the last edit.
- WASD/arrow keys or right mouse drag to pan; scroll or use +/- to zoom.
- Run simulation to inspect the city; begin another turn to receive new pieces.
- Sound can be toggled. The game supports pointer/touch placement; touch panning is not yet implemented.

## Verify

```bash
npm test
npm run validate:art
npm run build
npm run preview
```

After building, run `node scripts/standalone.cjs` from the repository root to create an offline HTML snapshot. This bundler expects the pinned Vite output format.

## Design documents

- [New landscape prompts and camera plan](docs/Greenfield-Art.md)

- [Two-sentence sprite prompts](docs/Gridlock-Prompts.md)
- [Game design and roadmap](docs/GAME_DESIGN.md)
- [Art blueprint and reusable AI prompt](docs/ART_BLUEPRINT.md)
- [Greenfield visual reference](docs/GREENFIELD_REFERENCE.png)
- [Technical architecture](docs/ARCHITECTURE.md)

## GitHub Pages

CI runs on pushes to main and pull requests. Pages is opt-in. Enable GitHub Actions as the Pages source, then manually run Deploy Gridlock from Actions when ready to publish.

## Art and audio

The six 32 × 48 PNGs are the supplied drafts with lossless format conversion where needed. The prototype uses procedural scenery, road markings and audio. The original reference sheet and art bible document the earlier placeholder stage.

### Neighborhood rendering
Lots share sidewalks, and a driveway reaches each directly adjacent road. These details are cosmetic. A walking path between two lots does not give both road access. Junctions only show zebra stripes toward straight road segments. The original park file is preserved. A flat pair of trees and a bench drawn in src/game/lots.ts temporarily replace its raised base in the card and on the map. The current facades face the camera while the board turns.

### Woodland details
I added two 32 × 40 tree designs, a 96 × 64 covered bridge and a small interactive raccoon. Tap the raccoon by the river multiple times within a few seconds. The sound toggle also controls its reactions. These details have no effect on roads, budgets or score. The bridge is scenery with a simplified end-on view. On a narrow screen, pan or zoom out for a better look. Run `npm run validate:art` to check all ten RGBA exports.
