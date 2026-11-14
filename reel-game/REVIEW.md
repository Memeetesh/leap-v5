# Review: LEAP v5: The Game (49 s, 1080x1920, 60 fps)

## Creative calls
- An original pixel side-scroller in the site's palette. Sprites are built from shapes, snapped to the palette and outlined in ink. The font is an original 5x7 bitmap font, plus a bold LEAP logo face.
- Smooth motion: sprites keep chunky 8 px pixels but move by whole screen pixels, so motion never steps. The camera is the frog's path smoothed by a 0.4 s Gaussian.
- Everything game-like is real site data:
  - levels and thresholds (Tadpole to Pond Legend), with the frog's outfits per level (bow, shades, cape, crown);
  - points (170 a day, so level-ups fall on days 2, 6, 11 and 18);
  - badges (Week on Fire, Comeback Croak, Pad 30);
  - enemies named after the verdicts (Didn't compile, Wrong answer, Too slow);
  - 5 languages; Day 1 is 15 Nov, 6:00 AM; free.
- The boss is beaten at sunrise, a nod to the 6:00 AM unlock. The end card turns: "THE GAME IS REAL."

## Measured vs looked at
- `hyperframes check`: 0 errors.
- Looked at about 40 stills across three passes.
- 104 sound effects (CC0 / CC BY chiptune from Openverse) are placed on their actions. They were measured, not heard. There's no music bed.

## Warnings kept on purpose
- `dead_stretch` (0-45.9 s): the check only sees DOM changes. The canvas animates every frame.
- `composition_file_too_large`: the game is one canvas scene.

## Weakest shot / next
- Week 3-4 hop every beat, so popups stop after day 14 to keep it readable.
- Credits for the CC BY sounds are in assets/sfx/CREDITS.md and must go in the caption.
