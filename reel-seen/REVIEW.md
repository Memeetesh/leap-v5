# Review: "Left on seen" (leap-v5-left-on-seen.mp4)

- 25.8 s, 1080x1920, 30 fps, SFX only (no music: add a trending Instagram audio when posting). Loudness measured -17.2 LUFS, true peak -1.4 dB; not listened to.
- Creative calls: we're on the FROG's phone, so the blue ticks show *you* reading and ignoring it. Chat UI uses LEAP colours, not any real messaging app's branding. Copy says "few hours left" and "Day 1 · 15 Nov 6:00 AM"; the site itself doesn't close registration at 6 AM (worker has no cutoff).
- Checked: `hyperframes check` passes; snapshots at every beat; final frames pulled from the render.
- Kept on purpose: safe-zone warnings for the keyboard/input bar (decoration under the caption band) and the status-bar clock; `data-layout-ignore` on the first three chat items because they scroll up under the chat area's crop, which the checker can't see.
- Weakest shot: the 7.6-8.7 s punch-in on "online"; it crops bubbles mid-word and shows a clock fragment at the top. With more time: crop tighter on the header only.
