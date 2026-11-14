# LEAP v5: The Game (fake trailer)

GOAL:    "wait, the DSA contest is a game?" The viewer laughs at the trailer, then the last card says it's real and when it starts.
OUTPUT:  HyperFrames, 1080 x 1920, 60 fps.
TIME:    49 s x 60 = 2940 frames. Grid 120 BPM (0.5 s a beat); every hop, hit and stamp lands on a beat.

LOOK:    an original pixel side-scroller drawn in the site's palette. One canvas, sprites at 6 px per pixel,
         built from shapes then snapped to the palette with a 1 px ink (#14295A) outline. Positions are
         whole screen pixels (never snapped to the 6 px grid) so motion stays smooth at 60 fps.
         Sky #BFE5DB (day) -> #F9C9BF (dusk, week 4) -> #14295A (night, boss) -> sunrise at 6:00 AM.
         Water #17B5AB / #63D1C6 / #1C4FAA. Pads #3F9A4A / #2E7A38. Frog #8BD346 / #5FAE2E.
         Type: an original 5x7 bitmap font, drawn as squares (4-26 px). Accent sun #F5B51E only for
         LEVEL UP and the logo shadow; red #E8452A for HARDEST, Wrong answer and the boss warning.
OBJECTS: the frog (side view, dresses up per real site level: bow, shades, cape, crown), lily pads
         numbered by day, lotus coins, enemies made of the site's verdicts (Didn't compile slug,
         Wrong answer blob, Too slow flying clock), the boss = a giant Too slow clock, HIDDEN TESTS bar.
FACTS:   levels Tadpole/Froglet 300/Hopper 900/Leaper 1800/Pond Legend 3000; a day = +100 solve,
         +20 same day, +20 first try, +30 no hints = 170 (so level-ups land on days 2, 6, 11, 18);
         badges Week on Fire, Comeback Croak, Pad 30; 5 languages; Day 1 is 15 Nov, 6:00 AM; free.

MOTION:  camera = frog path smoothed by a 0.4 s Gaussian. Hops are parabolas (crouch 0.1 s, air
         0.55 s or 0.36 s). Sky colour floods 1.5 s. Wipes = 120 px ink blocks growing on a diagonal.
         Banners type on at 0.03 s a letter and leave with a 0.2 s wipe. Sprite frames swap (pixel
         animation); nothing slides after it lands.

SHOTS:   0-3.5 title screen (frame 0 = LEAP v5 THE GAME, PRESS START) -> 3.0 press, wipe
         3.8-5.4 DAY 1 card -> wipe
         5.5-13.9 week 1: pads 1-7, coins, slugs squashed, LEVEL UP FROGLET (7.5), HOPPER (11.5),
                  BADGE WEEK ON FIRE (12.5). "1 PROBLEM A DAY" / "NEW LEVEL EVERY 6:00 AM"
         14-18.7 week 2 HARDER: Wrong answer blobs leap from the water. LEAPER (17.5). Day 12 jump
                  hits a blob at 18.3, frog falls in (18.75)
         19-20.5 CONTINUE? 9, 8, YES -> respawn. "MISSED A DAY? SOLVE IT LATER. IT STILL COUNTS."
                  BADGE COMEBACK CROAK
         23.5-27.4 week 3 HARDER STILL: Too slow clocks fly through. POND LEGEND (25.5, crown)
         27.5-31.9 week 4 HARDEST: dusk, a hop every beat, "5 LANGUAGES"
         32-39   night. DAY 30 FINAL BOSS. Giant Too slow clock; frog fires 8 checkmarks on the
                 beats 34.0-37.5, HIDDEN TESTS 30/30, ACCEPTED slams at 38.0, boss bursts into lotus
                 petals, sun rises; frog lands pad 30 at 39.0
         39.5-42.7 STAGE CLEAR panel: 30/30 days, streak 30, 5100 lotus, Pond Legend, badge Pad 30
         43-49   end card: LEAP v5 / THE GAME IS REAL / facts / URL / logos / PRESS START
BANNED:  any existing game's look (no pipes, ? blocks, mushrooms, world 1-1, known sounds or tunes),
         ratings badges, gradients, glow, text under 168 px or below 1330 px, full-screen strobing
         (flashes are local to sprites only).
