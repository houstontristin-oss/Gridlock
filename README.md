# GRIDLOCK

**Build a city. Keep it moving.**

I am developing Gridlock as an original turn-based city-building strategy game. I want a compact browser game where planning a city, combining buildings and solving transportation problems is enjoyable even without constant progression rewards.

## v0.1.1 — The Foundation

This is the first playable prototype. Place six original placeholder buildings using cards, connect them with road tiles, review local road access and potential synergies, and begin another turn.

The simulation phase currently performs a **structural inspection**, not real traffic, economic or utility simulation. The resources and modes described in the design document are roadmap features, not implemented gameplay.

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

## Design documents

- [Two-sentence sprite prompts](docs/Gridlock-Prompts.md)
- [Game design and roadmap](docs/GAME_DESIGN.md)
- [Art blueprint and reusable AI prompt](docs/ART_BLUEPRINT.md)
- [Greenfield visual reference](docs/GREENFIELD_REFERENCE.png)
- [Technical architecture](docs/ARCHITECTURE.md)

## GitHub Pages

The project includes CI and a Pages deployment workflow. Create an empty GitHub repository, commit/push this source, then under Settings → Pages select GitHub Actions as the source before running the deployment workflow. The initial workflow may need to be rerun once Pages is enabled. Nothing has been published yet.

## Art and audio

All bundled sprite art is original prototype art. Use the art blueprint to produce consistent Aseprite replacements, all 32×48 RGBA. Original short procedural sound effects validate placement feedback; fully authored sound assets are planned later. No music is included.
