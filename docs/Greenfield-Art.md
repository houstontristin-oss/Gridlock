# Greenfield • first art pass

Use the size field on the generator, then paste only the two sentences for the chosen asset. Keep your existing front views, including the improved workshop roof on your computer. The supplied workshop here is the earlier draft. Try a single side view first. These are future art tests, with no need to generate animations or a backdrop for 0.1.2.

## Cottage west wall · 32 × 48
Draw the straight-on left wall of a cream pixel-art cottage from slightly above, with the terracotta roof ridge running horizontally, one teal attic vent and two narrow windows. Use a dark brown outline, upper-left sunlight and a transparent background, with a centered 26-pixel-wide foundation two pixels from the bottom.

## Cottage rear · 32 × 48
Draw a cream pixel-art cottage from behind and slightly above, with a tall terracotta gable, two teal windows, a tiny back door and no front steps. Keep the roof centered, dark brown outlines, upper-left sunlight and a transparent background with two clear rows below the base.

## Cottage east wall · 32 × 48
Draw the straight-on right wall of a cream pixel-art cottage from slightly above, with a horizontal terracotta roof ridge, two teal windows and a small woodpile. Use a dark brown outline, upper-left sunlight and a transparent background, with a centered 26-pixel-wide foundation two pixels from the bottom.

## Square park · 32 × 48
Draw a pocket park from slightly above, with one lime maple, one orange maple, a wooden bench and a gravel path facing screen down. Keep the grass edges parallel to the screen in a square footprint, with dark outlines, upper-left sunlight and transparent margins.

## Sugar maple · 32 × 40
Draw one Vermont sugar maple from slightly above, with an irregular crown of russet, amber and burnt orange pixel clusters above a short forked brown trunk. Use upper-left sunlight, dark outlines and a transparent background with no ground tile or shadow.

## Balsam fir · 24 × 40
Draw a single slender Vermont balsam fir in crisp pixel art from slightly above, with layered emerald boughs and a brown trunk. Keep the lower right deep blue-green, highlight upper-left tips, and use a transparent background with no ground tile or shadow.

## Covered bridge · 96 × 64
Draw a red Vermont covered bridge running horizontally left to right, viewed from slightly above with a long charcoal roof, weathered barn-red boards and three small side openings. Keep a crisp dark outline, upper-left light and transparent background without water or terrain.

## Rocks · 24 × 16
Draw three uneven gray granite stones nestled together with tiny moss patches in crisp overhead pixel art. Use warm gray sunlit upper-left facets, cool dark undersides and a transparent background without ground.

## Camera notes
The camera rotates the logical grid in quarter turns. Trees and buildings stay upright. Current buildings use a single camera-facing sprite. For future directional variants, the screen facing equals the building's world-facing direction plus the displayed clockwise quarter turns, modulo four. Save studies separately as cottage-south.png (front), cottage-west.png, cottage-north.png and cottage-east.png. Directional loading is future work. For continuous orbit, prototype one low-poly cottage with pixel textures, nearest filtering and an orthographic camera before drawing more views. A laminated flat backdrop would fail to track the pan and orbit.

## Replacing the workshop
Export the revised draft as a 32 × 48 RGBA PNG to public/assets/sprites/workshop.png. Run npm run validate:art and inspect it in npm run dev. The standalone HTML is a snapshot and must be rebuilt to pick up replacements.

## 0.1.3 direction

Keep the four cardinal views. Use Q and E to turn, or WASD to pan. Save scenery as separate transparent props. The river and terrain come from world coordinates. Keep animated effects separate from the sprites. The park now has a temporary flat illustration, so the first three optional assets are maple, fir and covered bridge. The bridge should run along a horizontal axis. A perpendicular view can follow when the bridge is playable.

Wildlife ideas reserved for later are a white-tailed deer in Greenfield, a fox near Sakuragawa's rail line, a gull above Costa Verde's harbor and an Arctic hare in Nordhaven. These should reward curiosity without affecting city scores.
