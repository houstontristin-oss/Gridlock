# Gridlock | Art, sound and release decisions

Baseline **v0.1.4** · Greenfield · Last reviewed January 1, 2027

Use this checklist when planning each art session. **Live** means present in the prototype. **Draft** means playable and open to replacement. Unchecked items are future work. Check a task after seeing or hearing it in the game and add the version next to it. Keep the original file until the replacement works in all four views.

## Next art session

| Priority | Asset | Current state | Suggested export |
|---|---|---|---|
| 1 | Covered bridge, east and west camera views | Shared procedural roof and gable | 32 × 112, transparent. Start with one view and reuse it if both ends match. |
| 2 | Park | Flat procedural trees and bench. Original diamond-base PNG is archived in sprites. | 32 × 48 with transparent ground. Keep the existing paths visible. |
| 3 | Raccoon | Procedural shapes with working click sequence | 32 × 32 per pose. Keep the face near the center and feet aligned. |
| 4 | Workshop | Earlier uploaded roof outline | 32 × 48 RGBA. Export the stronger outline from Aseprite. |

Suggested sizes for new art are drafts. The current renderer draws the first three items in code. New files need wiring before they appear. The generator accepts 16 × 16, 24 × 24 or both dimensions at least 32. Keep individual prompts short.

### Paste-ready prompts

**Bridge · 32 × 112**

Draw a Vermont red covered bridge from directly above and slightly toward its entrance, with the long charcoal roof running vertically from the top edge to the bottom. Center a dark doorway beneath a red triangular gable at the bottom, with crisp pixel edges, upper-left light and a transparent background without water or roads.

**Park · 32 × 48**

Draw a tiny park with a green maple, an orange maple and a wooden bench, seen from slightly above with the front facing down. Use crisp pixel clusters, a transparent background and an open gap at bottom center for a footpath, with no platform, dirt sides or ground diamond.

**Raccoon · 32 × 32**

Draw one front-facing, curious little gray raccoon peeking over a low green bush, with a black eye mask, cream eyebrows and a striped tail to the right. Use crisp pixel art, light from the upper left and a transparent background, leaving space above its head for a leaf hat.

## Greenfield inventory

- [x] Live in v0.1.4 — cottage, market, workshop, power station and water tower. Each source is 32 × 48.
- [x] Live — maple and balsam fir, both 32 × 40. The odd first maple draft lives on as leaf.png, also 32 × 40.
- [x] Live — bridge.png, 96 × 64 for N/S, with approaches and foundation drawn in code. Scenery only.
- [x] Live — water glints, drifting leaves, smoke, park sparkle, hedges, sidewalks, card deal, placement dust and synergy highlight.
- [ ] Bridge E/W — inspect both banks at maximum zoom. Match roof colors to bridge.png. Keep ripples off the deck.
- [ ] Park — check card, preview and placed render. Confirm the south gate and neighboring sidewalks still line up.
- [ ] Raccoon — idle blink, peek, grab, hat, puff and retreat. Reuse leaf.png as a separate prop. Preserve the click target through rotation. Keep the sound optional.
- [ ] Street details — curb corners, lamp posts, fences, mailboxes, bike racks and flower boxes. Leave paths and crosswalks unobstructed.
- [ ] Road cleanup — check the grass pinholes where four road tiles form a solid square, visible in the playtest screenshots.
- [ ] Living City — four-way cars, delivery vans, stop lights, tiny pedestrian walk cycles, brake lights, shop window glow and utility outage states.
- [ ] Directional facades — test one cottage first. Q/E already turn the board. Buildings currently face the player at every bearing.

## Sound inventory

All twelve reactions below use synthesized sound in src/game/sfx.ts. No downloaded recordings are bundled. Keep the existing cues while testing replacements. The last column is a suggested search phrase or recording brief.

| Trigger | Current implementation | Sound to audition |
|---|---|---|
| Card hover | hover, rate-limited | Very soft single paper flick |
| Select or cancel | select | Dry wooden click |
| Building lands | place | Small wooden block on felt, short plop |
| Lay road | road | Muted stone tap, comfortable during long drags |
| Invalid action | invalid | Quiet hollow knock |
| Nearby synergy | synergy | Brief bright ping above the placement sound |
| Undo or demolition | undo, shared | Soft pickup tick |
| Start scan, finish review, new turn | turn, shared | Warm short cue, separate from the next card deal |
| Raccoon 1 · peek | critter(1) | Short curious chirrup |
| Raccoon 2 · grab | critter(2) | Leaf rustle and tiny squeak |
| Raccoon 3 · hat | critter(3) | Proud little trill |
| Raccoon 4 · fart | critter(4), about 340 ms | Short dry cartoon raspberry, one beat before hiding |

- [ ] Separate card shuffle, road pickup, demolition-card reveal, controlled rubble sound and turn-review cue.
- [ ] Quiet local sounds — river edge, bridge creak, rustling trees, soft tires, footsteps and shop bell. Limit simultaneous sounds and test long road drags.
- [ ] Animal reactions — use the regional list below. Keep discoveries optional, repeatable and free of score changes.
- [ ] For each new clip, log filename, creator, source URL, license, attribution, edits and game version. Verify use in game distribution, including commercial use if planned, before committing. Test mute and consistent volume.

## Regional discoveries

| Region | Tiny art and animation | Sound and repeat-click idea |
|---|---|---|
| Greenfield | Raccoon live. Later add a white-tailed deer and bald eagle. | Brush rustles, deer bounds away with a white tail flash. Eagle glides overhead. |
| Sakuragawa | Red fox, tanuki and wandering cats | Cats meow, then turn their backs. Fox ears twitch and tanuki ducks behind a sign. |
| Costa Verde | Seagulls, surfacing dolphins, fishing boat crew | Gulls squawk, dolphins splash. Repeated taps annoy the crew until they start the motor and leave. |
| Nordhaven | Arctic hare, reindeer and northern lights | Snow crunch, ear flicks and a soft snort. Let the aurora stay silent. |

## Release rules · deferred

| Decision | v0.1.4 | Full release intent |
|---|---|---|
| Buildings | Demolish refunds the building. Undo can roll back edits. | Keep unrestricted demolition for internal testing only. Building choices should matter. Limit targeted removal to an earned opportunity. |
| Targeted removal | No special piece yet | Working interpretation is a single-use demolition card for one eligible building. Confirm card versus vehicle, eligibility, acquisition and refunds before implementation. |
| Roads | Limited inventory. Demolish returns a road tile. | Give players a road-specific pickup action. Permit unlimited rearrangement of owned tiles during building. One pickup returns one tile. |
| Undo | Planning snapshots | Decide whether placements lock immediately or when the turn starts. Ensure Undo cannot bypass the chosen commitment rule. |

Future checks: hide the admin button and disable its shortcut and underlying unrestricted action in player builds. Verify repeated pickup and placement conserve the road supply, even when starting at zero spare tiles. Cancelling a targeted removal should leave both the building and reward intact. Keep these rules out of the current prototype until the release pass.
