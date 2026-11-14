# Tadpole to Legend: LEAP v5 reel

GOAL:    a junior who has never done DSA thinks "that could be me" and opens the site before 15 Nov.
OUTPUT:  HyperFrames, 1080 x 1920, 60 fps (smoothness was the brief), Instagram Reel / WhatsApp status.
TIME:    44 s x 60 = 2640 frames. Beat grid 120 BPM = 0.5 s = 30 frames/beat, bar = 2 s. Every landing sits on a beat.

LOOK:    the site, at reel scale. Ground: water #BFE5DB, flat, with light ripple arcs #D9F1EA.
         Ink #14295A for every outline (2.6 frog units) and every word. Accent: sun #F5B51E, only as
         the wordmark's offset shadow and the date pill. Verdicts in the site's own pill colours
         (Accepted #3F9A4A, Wrong answer #E8452A).
         Display: Bagel Fat One 400, titles 104 px, line-height 1.0, tracking -1 px, 7 px sun offset shadow.
         Body: Familjen Grotesk 600/700. Pads: site lily pad (circle with a 0.32 rad notch, 5 veins),
         #3F9A4A / #2E7A38 / #58B65F. Lotus: site 6-petal bloom in the site's 5 colours. Start rock and
         the white dotted route come from the site board. Depth only from contact shadows (ink 18%).
OBJECTS: tadpole -> frog (site frog art, grown in 4 stages), 30 numbered pads, start rock with the
         Day 1 problem card (site .card / .btn.green / .v pills), lotus, splash, pad 30 with the red flag.

MOTION:  the camera is never keyframed by hand: it is the frog's path smoothed by a Gaussian
         (sigma 0.45 s, non-causal), so it leads the hops and never jerks. Zoom: piecewise targets
         smoothed the same way. Hops: sine lift (scale +32%), crouch 0.12 s (sy 0.82), land squash
         sy 0.84 with a damped spring (zeta 0.45, 9 Hz). Blooms and leg pops: spring zeta 0.5.
         Titles: land in <= 0.2 s, then dead still; exits 0.16 s blur-out. No title slides.

SHOTS (beats b, t = b x 0.5 s):
  b0-b6     frame 0 = tadpole in the water by the start rock, Day 1 card on the rock. "Day 1" on screen.
            "Never done DSA." per word. Tadpole hovers, tail wiggling, glancing at the card.
  b5-b8     tadpole leaps out, bonks Submit (button presses like the site's :active), Judging, then
            Accepted pops at b8 (pop).
  b9-b13    anticipation squash, back legs spring out at b10 (pop). "Solve one. Grow legs."
  b13-b14   first hop ever: water -> pad 1, lotus 1 blooms on b14.
  b14-b26   week 1: a hop every 2 beats, pads 2-7. "One problem a day." / "Every morning, 6:00 AM."
  b28-b34   pad 8 on b28, front legs pop. "Week 2. Harder." Gaps visibly wider. Pads 9-11.
  b35-b38   leap toward 12 falls short: Wrong answer pill, splash, ripples, held 0.75 s.
  b38-b46   surfaces, climbs onto 12 (late bloom). "Missed a day?" / "Solve it later. Still counts."
  b48-b55   pad 15, tail shrinks. "Week 3. Harder still." Hops every beat from 17.
  b56-b64   pad 22, full frog. "Week 4. Hardest." Hops every beat to 29.
  b64-b68   "Day 30." rolls 27-28-29-30. Crouch, 1.25 s leap, lands pad 30 on b68 (impact).
  b68-b72   ring of lotuses pops round pad 30, camera pulls back (0.92 -> 0.7) and lowers pad 30.
  b72-b88   end card over open water: logos pill, LEAP v5 letters hop in, site line, "Day 1 is
            15 November", URL. Frog idles on pad 30 (blinks, one happy hop). Hold >= 5 s.

BANNED:  dark void, glow/neon/particles, gradients, glass cards, everything centred (titles are
         left-aligned like the site hero), fade-and-slide-up entrances, titles moving while read,
         docked corner logo, camera keyframes with hard stops, any linear camera move,
         text under 168 px or below 1330 px, text under the right rail (x > 940).
QA:      t=0 (thumbnail reads), 4.0 (Accepted), 5.2 (legs), 18.2 (splash + pill), 21.5 (counts line),
         28.5 (full frog), 33.4 (mid leap), 34.1 (impact), 38 and 43.9 (end card).
