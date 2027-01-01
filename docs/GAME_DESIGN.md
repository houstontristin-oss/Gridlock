# GRIDLOCK — Game design
*Build a city. Keep it moving.*

## Identity
Original turn-based tile-and-card city-building strategy game with a living city simulation. Aim for a polished, compact browser experience that is fun even before progression rewards.

## Approved design pillars
- Zero entry friction: browser play, no account or installation.
- Immediate readable premise and expressive, satisfying placement.
- Simplicity over realism: about 25 meaningful building types, rather than exhaustive municipal systems.
- Every tile matters: limited grid, infrastructure and building-card economy.
- Emergent complexity: meaningful relationships between transportation, production, demand, utilities and satisfaction.
- Visible consequences of failures; player can recognize shortages and congestion from the city.
- Reward productive scale: expansion raises potential; efficient operation determines how much is realized.
- Noncompetitive experimentation, replayability and shareable city results.

## Turn loop
1. **Building:** choose cards, preview placement, place on legal tiles, lay road pieces, revise through removal or undo; no clock.
2. **Simulation:** observe emergent consequences of the design; later moving people, goods, water, power and actual traffic. Speed controls are planned for the full simulation.
3. **Evaluation:** feedback on performance, bottlenecks and improvements, then start the next turn and receive cards/infrastructure.

## Building cards and infrastructure
Cards represent available building pieces. Cards lift on hover, selected pieces preview their footprints, invalid positions are red, compatible nearby pieces highlight, and valid placements drop with a bounce, dust and tactile sound. Cards persist between turns in the current prototype. Roads and eventual bridges/tracks have separate finite budgets. Final acquisition, costs and tile-unlock rules are deliberately not fixed yet.

Planned catalogue (25):
- Residential: Cottage, Townhouse, Apartment
- Commercial: Corner Market, Café, Shopping Center, Office
- Industrial: Workshop, Factory, Warehouse, Logistics Center
- Utilities: Power Station, Solar Farm, Water Tower, Water Treatment Plant
- Transport: Parking Garage, Bus Stop, Train Station
- Public service: Clinic, School, Fire Station, Recycling Center
- Recreation: Park, Playground, Community Garden

Synergies must reflect plausible relationships, not arbitrary buffs. Example: an adjacent market lets residents walk; nearby parks improve livability; integrated logistics reduce unnecessary freight. The foundation only previews potential synergies between cottage/park, cottage/market and workshop/market within Manhattan distance 2. No effects are computed yet.

## Game modes and regions
**Classic** teaches the systems in predictable, forgiving scenarios. Demonstrated milestone completion unlocks **Roguelike**, where map geometry, reward choices and card draws encourage adaptation without competitive meta pressure. **Open World** is the later persistent sandbox/resource-management mode. No multiplayer in planned initial release.

Greenfield: temperate, flat, introductory. Sakuragawa: Japanese-inspired, compact, rail and terrain constrained. Costa Verde: coastal/Mediterranean-inspired with water and hills. Nordhaven: Nordic-inspired, winter and operational challenges. First prototype is Greenfield only.

## Productive scale (future)
Evaluate supported population, fulfilled employment, economic output, utility reliability, travel efficiency and resident satisfaction. Avoid pure efficiency or raw placement-count scores. Track absolute fulfilled activity alongside ratios and caps; full balancing to follow after measurable systems exist. Do not display fictitious metrics in the prototype.

## v0.1 scope — Foundation
- 16×16 square grid, top-down three-quarter sprites, camera pan/zoom.
- Cottage, Corner Market, Workshop, Power Station, Water Tower, Park.
- Seven starting cards (two cottages, one of each other asset), 24 road pieces.
- One 1×1 tile per building, one card consumed; 1 road piece per tile. Prototype decisions only.
- Automatic orthogonal road connection masks; valid/invalid placement, potential synergy highlights, bounce/dust, subtle prototype SFX and mute.
- Removal refunds the piece; undo restores planning state; disabled after turn is committed.
- Three distinct phases; prototype simulation phase runs *structural review only*. Green indicates adjacent road access, amber means missing adjacency. Evaluation shows building count, local road access and unique potential synergy pairs. Does not claim transport connectivity, population, economic or utility operation.
- On next turn, receive 3 seeded random cards and 8 roads; unused pieces persist.
- No grid expansion, persistent saves, actual traffic, utility resources, win/loss, terrain generation or progression in this milestone. Grid remains 16×16. Later tile economy and numerical balance require playtesting.
- No multiplayer, politics or complex taxation.

Success question: can a player enjoy building and revising the city for ten minutes without new unlocks? Test with real players before expanding scope.

## Roadmap
v0.2 Living City: vehicle trips, road graph, A*, intersections, pedestrian/traffic visual checks.
v0.3 Connected City: service demand, employment, utilities and measurable building synergies.
v0.4 Strategic City: resource economy, tile unlocks, classic milestones and productive-scale scoring.
v0.5 Art of Adaptation: Roguelike, rewards, generated constrained terrain.
v0.6+: regional asset packs, Open World, daily runs and share tools.

## Release decisions
Scope is a provisional prototype rather than a public-ready game. The current card/road allowance, synergy distance and free refunds are adjustable. Actual art and final sound production are deliberately deferred until the interaction is validated.
