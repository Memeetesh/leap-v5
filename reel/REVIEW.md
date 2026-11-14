# Review: Tadpole to Legend (44 s, 1080x1920, 60 fps)

## Creative calls
- 60 fps and a camera that is never keyframed: it is the frog's path smoothed with a 0.45 s Gaussian, so it leads every hop and never stops hard. Zoom is smoothed the same way.
- Every landing sits on a 120 BPM beat (pads 2-11 every 2 beats, 17-29 every beat, pad 30 on beat 68 = 34.0 s).
- All art and UI come from the site: frog, lily pads, lotus, start rock, dotted route, pad 30 flag, the Day 1 card, Submit button and verdict pills (leap.css), the difficulty pill colours for the week labels, and the end-card line "One DSA problem a day, thirty days in a row." and chip "Day 1 is 15 November", both verbatim.
- "Harder each week" is shown, not only said: the gap between pads grows every week (360 / 430 / 480 / 530 px).
- Not built: storylines 2 (The Frog Escapes) and 3 (LEAP: The Game), kept in STORYLINES.md.

## Measured vs looked at
- `hyperframes check`: 0 errors.
- Looked at ~40 stills across three passes, plus a 12-frame strip of the big leap (32.4-34.6 s).
- Sound effects are placed so each peak lands one frame after its picture. They were measured, not heard.
- There is no music bed yet. The HeyGen catalog needs the `heygen` CLI and a sign-in, or the person can drop in their own track.

## Warnings kept on purpose
- `line_unread` on the Day 26 to 30 number roll: the roll is a slot-machine move; the read is "Day 30." and holds 1.3 s.
- `content_overlap` / `contrast` on pad numbers: these are world numbers passing under the titles, which carry a water-coloured halo.
- `composition_file_too_large` (pond.html): the pond is one continuous take, so it is kept as one scene.

## Weakest shot / next
- Weeks 3-4 (24-32 s): hops come every beat, so it is busy. If it feels rushed, make every second hop a 2-beat hop.
- The front-leg stage (14.5-24 s) reads a little flipper-like at small size.
- Add music: pick a ~120 BPM track and set its first downbeat at 0 s, and every landing will fall on its beats.
- SFX credits (CC BY) are in assets/sfx/CREDITS.md and must go in the post caption.
