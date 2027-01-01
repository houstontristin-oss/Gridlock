# GRIDLOCK — Art Bible v0.1
## Greenfield • top-down three-quarter pixel art

**This is the reference contract for every sprite, whether drawn in Aseprite or produced with an image model.** The current PNGs are original prototype placeholders. Replace them in place with finished art; do not change the coordinate contract.

### 1. Camera and silhouette

- Square world grid, 32 × 32 source pixels per tile. The artwork is orthographic, top-down three-quarter: world X is horizontal, world Y is vertical. No rotated diamond grid, perspective convergence, or isometric axes.
- View every building from the same fixed direction: north is toward the top of the screen; the front/south façade faces down toward the player. See the top/roof and front wall; a narrow side surface is acceptable if it doesn't rotate the footprint.
- Exterior walls and roof edges must be horizontally or vertically aligned to the grid. Pitched roofs may use stepped diagonal pixel edges.
- A one-tile building occupies exactly one 32 × 32 logical tile even if its roof rises into the tile above. All foundation buildings use one tile. Multi-tile assets will be specified separately later.
- Favor readable silhouettes, slightly exaggerated features, and two to four shade steps per material. Do not chase realistic proportions at the expense of legibility.

### 2. Pixel geometry and anchor (non-negotiable)

| Property | Value |
|---|---|
| Terrain and road tile | 32×32 px |
| One-tile building PNG | 32×48 px, transparent RGBA |
| Canvas coordinates | x = 0–31, y = 0–47; origin at upper left |
| Tile region inside building sprite | x = 0–31, y = 16–47 |
| Ground/base contact | y = 42–45; leave 2 bottom pixels transparent |
| Horizontal footprint | generally x = 3–28; never spill beyond canvas |
| Roof and tall structure region | y = 4–30, may overhang north of ground tile |
| Anchor | bottom center: (16, 48) on the canvas boundary |
| Engine sprite anchor | (0.5, 1.0); world position is tile bottom-center |
| Display | integer magnification preferred, nearest-neighbor, no interpolation |
| Sprite image state | static neutral, no UI, no text, no baked glow |

The sprite is drawn from its bottom-center, not the middle of the image. Align foundations before comparing heights. Taller buildings may reach upward, never shift their bases upward. Buildings are drawn back-to-front based on the ground tile Y coordinate.

```text
             32 px
     x=0 ┌───────────────┐ x=31
 y=0     │ TRANSPARENT   │
         │ ROOF / TOP    │          ↑ up / north
         │ / OVERHANG    │
 y=16    ├───────────────┤ ← tile region begins
         │ FACE / WALLS  │
         │ WINDOWS/DOOR  │
 y=42    │ base contact  │
 y=45    │ small shadow  │
 y=47    └───────┼───────┘
                 ▼ anchor (16,48)
            ↓ front / south
```

Do not resize a 32×48 master to fit an existing game asset. Recompose or crop it to the exact canvas with the ground properly anchored.

### 3. Greenfield palette

Use these as a shared reference family, not a restriction to only 18 colors; maintain a consistent saturation range. Sunlight comes from upper left; softer shadows fall lower/right. Shadows should be compact and pixel-clean. Avoid pure black outlines, gradients, glossy light effects, noisy texture, and anti-aliasing.

| Family | Swatches (dark → light) |
|---|---|
| Outlines / deep shadow | #394F52 · #52654F · #625749 |
| Grass and trees | #395D49 · #55845C · #90AB76 · #B3C99E |
| Warm plaster | #876F58 · #C3A17C · #E5C49A |
| Terracotta roofing | #674D49 · #934F50 · #B66C5B |
| Road / industry | #475454 · #747B78 · #A4A4A0 · #B5B0A6 |
| Shop / utility blue | #526E81 · #8CAEBA · #BCD9D9 |
| Utility highlight | #D0BD8C · #E3C16A · #F1D9AE |

Keep terrain quieter than buildings. Category colors identify building cards, not obligatory color coding on every sprite. One building should read at 32 pixels on a busy map.

### 4. Greenfield pixel art prompts

Set the generator to **32 × 48 px** for each building. Paste just the two sentences under its name. Start with the cottage. Compare the next sprite beside it at actual size before generating the rest.

#### Cottage

Draw a cream cottage with a terracotta gable roof, two teal windows and a centered oak door in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Corner Market

Draw a low mint shop with a flat teal roof, red and cream striped awning and wide front window in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Workshop

Draw a gray workshop with a sawtooth metal roof, short brick chimney and a roller door in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Power Station

Draw a squat gray power station with a flat roof, twin stacks and a yellow lightning emblem in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Water Tower

Draw a pale blue water tank with a rounded cap and crossed steel legs in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Public Park

Draw a pocket park with two leafy trees, a wooden bench and a short gravel path in crisp top-down pixel art, square to the grid with the top visible and front facing down. Use muted colors, upper-left light and a transparent background, with a centered base two pixels above the bottom.

#### Aseprite check

Keep the 32 × 48 transparent canvas. Align ground contact to row 45 counting from zero, leaving the last two rows empty. Aim for 26 pixels of width. Remove any painted grass square under buildings and check that doors face down. For the park, keep the path within the tile. Export as RGBA PNG. The validator checks format and dimensions. Check alignment by eye.

### 5. Asset briefs (all one tile)

| File | Append this asset brief | Shape and focal point |
|---|---|---|
| cottage.png | Small detached Greenfield cottage, muted terracotta pitched roof, cream siding, front door, two dark teal windows and tiny front path. | Simple pitched/stepped roof, clear door |
| market.png | Friendly single-story neighborhood market, muted blue-green roof/fascia, striped canvas awning, shop windows and glass entrance; no sign text. | Horizontal awning, large windows |
| workshop.png | Compact industrial workshop with sawtooth metal roof, small chimney, roller garage door and a window; gentle desaturated gray-brown palette. | Sawtooth roof and roller door |
| power.png | Compact utility power building with two short chimneys, flat utility roof and small yellow lightning-shaped panel (no lettering). | Low broad mass, yellow marker |
| water.png | Blue-gray elevated water tower, rounded tank roof, narrow supports, simple diagonal bracing, roomy negative space beneath tank. | Tall tank outline |
| park.png | Pocket park with two or three stylized deciduous trees, simple bench and short warm gravel walkway. Keep all greenery within one tile. | Rounded tree clusters, open ground |

The reference board is a scale/silhouette baseline, not a finished art quality target.

### 6. Aseprite finishing workflow

1. Create a 32×48 RGB(A) sprite, 1 frame, transparent background. Enable a 32×32 custom grid with the tile band starting at y=16 or use a locked guide layer.
2. Bring the generated draft into its own reference layer. If larger than target, resize using nearest-neighbor only, then hand-clean jagged edges, mixed pixel sizes, stray semitransparent pixels and palette noise.
3. Recompose the footprint and anchor using the coordinate contract. Verify the actual occupied pixels, not the visual size in a generated preview.
4. Keep separate editable layers: roof/top, walls, detail, ground-contact/cast shadow. Hide guides and reference image during export.
5. Check the building at 100% and 300% nearest-neighbor beside existing sprites. Place it mentally next to a 32px road and taller neighbor.
6. Export single-frame transparent PNG at exact dimensions and exact lowercase filename into public/assets/sprites/. Never bake the background, card frame, labels, or selection highlight.
7. Run npm run validate:art (file format and dimensions) and npm run dev. Inspect the card and in-world placement. Do not accept a pretty sprite that is misaligned in-game.

The cards reuse building PNGs as their icons; card foreground, title, category, border, card lift and placement preview are UI. Dedicated higher-resolution card illustration is optional later and must not alter board dimensions.

### 7. Infrastructure and animation

Roads are logical grid cells, independent of building cards. For final tiles:
- 32×32 fully opaque terrain bases; road surface width and curb positions must match exactly between tiles.
- Render all 16 four-direction connection masks with bits N=1, E=2, S=4, W=8. The prototype draws connections procedurally; artwork can replace the renderer later. Tile edges must meet without seams.
- Grass variation should be low contrast; no baked intersections, vehicles, traffic lights or buildings on grass. Keep route direction markings consistent.
- Build placement animation: 10 px drop at source scale, 175 ms gentle settling, small fading dust, 300 ms, no large screen shake. Synergies briefly highlight nearby ground tiles. These are runtime effects, not part of the sprite.
- Future sprites: vehicles, pedestrians, smoke, night lighting, construction stages. They will receive their own exact anchor/size specs before production.

### 8. Future regions — same projection, new palette and silhouettes

Greenfield is the first production region. Sakuragawa (Japanese-inspired), Costa Verde (Mediterranean-inspired), and Nordhaven (Nordic-inspired) may change architectural forms, terrain constraints, and strategic infrastructure. They must retain the pixel scale, tile dimensions, anchor, lighting direction and overall readability. Keep region-specific art in separate packs later.

### 9. Audio identity

No background music is required in v0.1. Gameplay SFX should be tactile, dry, subtle, crisp, short, without distracting ambience or harsh treble. The prototype uses original procedural non-musical cues instead of final rendered audio assets. The eventual production sounds are a separate milestone after placement timing is stable.

| Cue | Direction |
|---|---|
| card hover | soft paper flick; rate-limited |
| select | light tactile click |
| building place | rounded wooden plop |
| road place | muted tap |
| invalid | quiet hollow knock |
| synergy | restrained bright acknowledgement |
| new turn | short positive transient |
| undo | soft low tick |

All effects must be mutable with a single toggle; the game must remain fully playable when audio is disabled.
